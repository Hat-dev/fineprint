const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const cache = require('../cache');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM = `You are extracting structured facts from a worker's spoken answers to three employment intake questions.
The three questions were:
1. "Did you pay anyone a fee to get this job?"
2. "Was your salary paid into a bank account, or in cash?"
3. "Did you resign, or were you let go?"

Return ONLY a valid JSON object:
{
  "paid_recruitment_fee": <true | false>,
  "salary_paid_via_bank": <true | false>,
  "worker_describes_exit_as": "<brief direct description in the worker's own terms — preserve nuance>"
}

Interpretation rules:
- For question 1: any payment to an agent, recruiter, or broker = true
- For question 2: bank/WPS/transfer = true; cash in hand = false; ambiguous = default true
- For question 3: preserve the worker's own language — if they say "they stopped calling me", "they told me to leave", "I had no choice", that is constructive dismissal and should be captured verbatim
- Interpret charitably and accurately. Preserve nuance that could affect eligibility.
Return JSON only — no markdown, no commentary.`;

router.post('/', async (req, res) => {
  try {
    const { answers } = req.body;
    if (!answers || !Array.isArray(answers) || answers.length < 3) {
      return res.status(400).json({ error: 'answers array with 3 items required' });
    }

    const cacheKey = { route: 'intake', answers };
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ ...cached, _cached: true });

    const userMsg = [
      `Answer to Q1 (recruitment fee?): "${answers[0]}"`,
      `Answer to Q2 (salary via bank?): "${answers[1]}"`,
      `Answer to Q3 (resign or let go?): "${answers[2]}"`,
    ].join('\n');

    const msg = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 512,
      temperature: 0,
      system: SYSTEM,
      messages: [{ role: 'user', content: userMsg }]
    });

    const raw = msg.content[0].text.trim().replace(/^```json\s*/i, '').replace(/\s*```$/, '');
    const result = JSON.parse(raw);
    cache.set(cacheKey, result);
    res.json(result);
  } catch (err) {
    console.error('/api/intake error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
