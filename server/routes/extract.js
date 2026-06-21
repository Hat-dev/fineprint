const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const cache = require('../cache');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM = `You are extracting key fields from an employment contract or termination letter image.
Return ONLY a valid JSON object with these exact fields and confidence scores (0.0–1.0 each):
{
  "basic_salary": { "value": <number or null>, "currency": "<string>", "confidence": <0-1> },
  "start_date": { "value": "<ISO date YYYY-MM-DD or null>", "confidence": <0-1> },
  "contract_type": { "value": "<string or null>", "confidence": <0-1> },
  "notice_period": { "value": "<string or null>", "confidence": <0-1> },
  "exit_reason_stated_in_letter": { "value": "<string or null>", "confidence": <0-1> },
  "jurisdiction_markers": { "value": ["<array of strings — currency, country, license authority, governing law>"], "confidence": <0-1> },
  "raw_text_excerpt": "<first 600 characters of text visible in the document>"
}

Be precise. If a field is not visible in the document, set value to null and confidence to 0.
Return JSON only — no markdown, no commentary.`;

router.post('/', async (req, res) => {
  try {
    const { image, mediaType = 'image/jpeg' } = req.body;
    if (!image) return res.status(400).json({ error: 'image (base64) required' });

    const cached = cache.get({ image });
    if (cached) return res.json({ ...cached, _cached: true });

    const msg = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      temperature: 0,
      system: SYSTEM,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: image }
          },
          { type: 'text', text: 'Extract all key fields from this employment contract / termination letter.' }
        ]
      }]
    });

    const raw = msg.content[0].text.trim().replace(/^```json\s*/i, '').replace(/\s*```$/,'');
    const result = JSON.parse(raw);
    cache.set({ image }, result);
    res.json(result);
  } catch (err) {
    console.error('/api/extract error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
