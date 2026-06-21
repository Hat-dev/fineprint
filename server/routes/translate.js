const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const cache = require('../cache');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM = `You are a professional translator specialising in plain-language labour rights content for low-literacy migrant workers.
Translate the given text accurately into the target language. Rules:
- Use short, simple sentences (max 15 words each where possible)
- Use everyday vocabulary — avoid legal jargon
- Preserve all numbers, amounts, and dates exactly
- Preserve formatting like bullet points
- For Hindi: use standard Devanagari script; avoid archaic Sanskrit-heavy forms
Return ONLY the translated text — no commentary, no preamble.`;

router.post('/', async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;
    if (!text || !targetLanguage) {
      return res.status(400).json({ error: 'text and targetLanguage required' });
    }

    const cacheKey = { route: 'translate', text, targetLanguage };
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ translated: cached });

    const msg = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      temperature: 0,
      system: SYSTEM,
      messages: [{
        role: 'user',
        content: `Translate the following into ${targetLanguage}:\n\n${text}`
      }]
    });

    const translated = msg.content[0].text.trim();
    cache.set(cacheKey, translated);
    res.json({ translated });
  } catch (err) {
    console.error('/api/translate error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
