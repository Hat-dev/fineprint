const express = require('express');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');
const cache = require('../cache');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM = `You are a labour-rights eligibility analyst. You must evaluate a worker's eligibility for each program in the provided rules corpus.

STRICT RULES — follow exactly:
1. Status must be exactly one of: "may_qualify", "likely_not", "needs_info". Never say "you qualify" or "you are eligible".
2. For EVERY sentence in plain_reasoning, cite exactly one rule by its corpus id. If you cannot cite a corpus rule, write "seek free legal advice" instead of an ungrounded claim.
3. Apply worker_type_exclusions strictly. If the worker type is excluded from a program, status is "likely_not".
4. CONFLICT DETECTION (critical): If exit_reason_stated_in_letter and worker_describes_exit_as clearly differ (e.g. letter says "resignation" but worker says "they told me to stop coming in"), you MUST set conflict_flag with {description, financial_impact_aed, deadline_note}. The financial impact should be the amount the worker could lose if the conflict is not resolved.
5. Write every sentence in plain_reasoning as SHORT and SIMPLE as possible — max 15 words — so it holds up across languages in TTS.
6. Compute financial amounts precisely from the provided salary and service data.
7. Order result cards by deadline urgency (shortest deadline first, null deadline last).
8. Severance reduction rule: if worker resigned AND service_years < 3, multiply by 1/3; if resigned AND 3 ≤ years < 5, multiply by 2/3. But if there is a conflict (letter says resigned, worker says dismissed), note BOTH scenarios.
9. Return a JSON array only — no markdown, no text before or after.

Return format — JSON array:
[
  {
    "program": "<program name>",
    "status": "may_qualify | likely_not | needs_info",
    "plain_reasoning": "<short simple sentences, each citing a rule id>",
    "citation": "<primary rule citation>",
    "computed_amount": "<string like 'AED 4,200 (63 working days basic pay)' or null>",
    "conflict_flag": null | {
      "description": "<what the conflict is>",
      "financial_impact_aed": <number or null>,
      "deadline_note": "<how many days and what date>"
    },
    "action": "<specific next step for the worker>",
    "deadline": "<ISO date YYYY-MM-DD or null>"
  }
]`;

router.post('/', async (req, res) => {
  try {
    const { extracted, intake, jurisdiction, today } = req.body;
    if (!extracted || !intake || !jurisdiction) {
      return res.status(400).json({ error: 'extracted, intake, and jurisdiction are required' });
    }

    const cacheKey = { route: 'eligibility', extracted, intake, jurisdiction };
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ cards: cached, _cached: true });

    const corpus = require(`../corpus/${jurisdiction.corpus_partition}.json`);

    // Compute approximate service years for the prompt
    const startDate = extracted.start_date?.value;
    const referenceDate = today || new Date().toISOString().slice(0, 10);
    let serviceYears = null;
    if (startDate) {
      const start = new Date(startDate);
      const end = new Date(referenceDate);
      serviceYears = parseFloat(((end - start) / (365.25 * 24 * 3600 * 1000)).toFixed(2));
    }

    const userMsg = `TODAY'S DATE: ${referenceDate}

EXTRACTED CONTRACT FACTS:
${JSON.stringify(extracted, null, 2)}

COMPUTED SERVICE YEARS: ${serviceYears ?? 'unknown'}

INTAKE FACTS (worker's own account):
${JSON.stringify(intake, null, 2)}

JURISDICTION: ${JSON.stringify(jurisdiction, null, 2)}

RULES CORPUS — cite only from these programs:
${JSON.stringify(corpus.programs, null, 2)}

Evaluate all programs. Detect any conflict between exit_reason_stated_in_letter and worker_describes_exit_as.
Compute all financial amounts. Return the JSON card array.`;

    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      temperature: 0.1,
      system: SYSTEM,
      messages: [{ role: 'user', content: userMsg }]
    });

    const raw = msg.content[0].text.trim().replace(/^```json\s*/i, '').replace(/\s*```$/, '');
    const cards = JSON.parse(raw);
    cache.set(cacheKey, cards);
    res.json({ cards });
  } catch (err) {
    console.error('/api/eligibility error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
