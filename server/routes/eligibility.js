const express = require('express');
const path    = require('path');
const Anthropic = require('@anthropic-ai/sdk');
const cache   = require('../cache');

const router   = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM = `You are a labour-rights eligibility analyst. Evaluate the worker's eligibility for each program in the provided rules corpus.

── STRICT RULES ──
1. Status must be exactly one of: "may_qualify" | "likely_not" | "needs_info". Never say "you qualify" or "you are eligible". Always say "you may qualify" or "you might be eligible".
2. For every sentence in plain_reasoning, cite at least one corpus rule id. If you cannot cite a rule from the corpus, write "please get free legal advice" — never an ungrounded claim.
3. Apply worker_type_exclusions strictly. If the worker type is excluded, status = "likely_not".
4. CONFLICT DETECTION (critical): If exit_reason_stated_in_letter and worker_describes_exit_as clearly differ (e.g. letter says "resignation" but worker says "they told me to stop coming in"), you MUST set conflict_flag with {description, financial_impact_aed, deadline_note}. financial_impact_aed = the money the worker loses if the conflict is not resolved.
5. Compute all financial amounts precisely. Show the working in plain_reasoning.
6. Order cards by deadline urgency: shortest deadline first, null deadline last.
7. Severance reduction: if resigned AND service_years < 3, multiply by 1/3; if resigned AND 3 ≤ years < 5, multiply by 2/3. If there is a conflict (letter says resigned, worker says dismissed), show BOTH amounts in plain_reasoning.

── PLAIN LANGUAGE RULES (apply to every sentence in plain_reasoning and action) ──
- Target reading level: CEFR A2–B1 (5th–6th grade).
- One idea per sentence. Under 15 words per sentence.
- Everyday words only. Replace jargon:
    DON'T → DO
    "wage protection violation" → "your salary was paid the wrong way"
    "limitation period" → "deadline to make a claim"
    "statutory entitlement" → "right under the law"
    "pursuant to" → "under" or "because of"
    "remuneration" → "pay" or "salary"
    "termination without cause" → "let go for no reason"
    "labour jurisprudence" → (avoid entirely)
- Active voice, second person ("you", "your").
- Lead with: what you may get → what to do → by when.
- One clear next action per card (the action field).
- Hard things said simply are still hard — keep urgency, remove jargon.
  BAD: "You paid a recruitment fee, constituting a potential wage protection violation."
  GOOD: "You paid money to get this job. The law here does not allow that. You can make a free complaint."
- Citations appear as a separate citation field — do NOT embed [rule_id] tags inside plain_reasoning text. Clean prose only.

── RETURN FORMAT ──
Return a JSON array only — no markdown, no text before or after:
[
  {
    "program": "<official program name — keep exact>",
    "status": "may_qualify | likely_not | needs_info",
    "plain_reasoning": "<short plain sentences — no inline citation tags, no jargon>",
    "citation": "<primary rule citation — keep verbatim from corpus>",
    "computed_amount": "<e.g. AED 4,200 (63 working days basic pay)> or null",
    "conflict_flag": null | {
      "description": "<plain short sentence — what the conflict is>",
      "financial_impact_aed": <number | null>,
      "deadline_note": "<plain short sentence — how many days and what date>"
    },
    "action": "<one clear action — plain everyday words, under 15 words>",
    "deadline": "<ISO date YYYY-MM-DD or null>"
  }
]`;

router.post('/', async (req, res) => {
  try {
    const { extracted, intake, jurisdiction, today } = req.body;
    if (!extracted || !intake || !jurisdiction)
      return res.status(400).json({ error: 'extracted, intake, and jurisdiction are required' });

    const cacheKey = { route: 'eligibility', extracted, intake, jurisdiction };
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ cards: cached, _cached: true });

    const corpus = require(`../corpus/${jurisdiction.corpus_partition}.json`);

    const startDate = extracted.start_date?.value;
    const refDate   = today || new Date().toISOString().slice(0, 10);
    let serviceYears = null;
    if (startDate) {
      const ms = new Date(refDate) - new Date(startDate);
      serviceYears = parseFloat((ms / (365.25 * 86400000)).toFixed(2));
    }

    const userMsg = `TODAY: ${refDate}

EXTRACTED CONTRACT FACTS:
${JSON.stringify(extracted, null, 2)}

COMPUTED SERVICE YEARS: ${serviceYears ?? 'unknown'}

INTAKE FACTS (worker's own account):
${JSON.stringify(intake, null, 2)}

JURISDICTION:
${JSON.stringify(jurisdiction, null, 2)}

RULES CORPUS — cite only from these programs:
${JSON.stringify(corpus.programs, null, 2)}

Evaluate all programs. Detect any conflict between exit_reason_stated_in_letter and worker_describes_exit_as. Compute all financial amounts. Apply plain language rules. Return the JSON card array.`;

    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      temperature: 0.1,
      system: SYSTEM,
      messages: [{ role: 'user', content: userMsg }],
    });

    const raw = msg.content[0].text.trim()
      .replace(/^```json\s*/i, '').replace(/\s*```$/, '');
    const cards = JSON.parse(raw);
    cache.set(cacheKey, cards);
    res.json({ cards });
  } catch (err) {
    console.error('/api/eligibility error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
