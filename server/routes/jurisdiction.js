const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const cache = require('../cache');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM = `You are a labour-law jurisdiction expert. Analyze the provided contract fields and markers to determine the governing jurisdiction.
Return ONLY a valid JSON object:
{
  "country": "<country name>",
  "sub_jurisdiction": "mainland | free_zone | special_economic_zone | unknown",
  "confidence": <0.0–1.0>,
  "reasoning_trace": [
    "<bullet: specific evidence found → jurisdiction inference>",
    "<bullet: second evidence>",
    "..."
  ],
  "corpus_partition": "gulf_state"
}

Base your reasoning_trace on explicit evidence: currency name, employer license authority, governing-law clause text, location markers, free-zone indicators.
Each reasoning_trace bullet must name the specific evidence (e.g. "Currency: AED → United Arab Emirates").
Return JSON only — no markdown, no commentary.`;

router.post('/', async (req, res) => {
  try {
    const { extracted } = req.body;
    if (!extracted) return res.status(400).json({ error: 'extracted data required' });

    const cacheKey = { route: 'jurisdiction', extracted };
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ ...cached, _cached: true });

    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      temperature: 0.1,
      system: SYSTEM,
      messages: [{
        role: 'user',
        content: `Determine the jurisdiction from these extracted contract fields:\n${JSON.stringify(extracted, null, 2)}`
      }]
    });

    const raw = msg.content[0].text.trim().replace(/^```json\s*/i, '').replace(/\s*```$/, '');
    const result = JSON.parse(raw);
    cache.set(cacheKey, result);
    res.json(result);
  } catch (err) {
    console.error('/api/jurisdiction error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
