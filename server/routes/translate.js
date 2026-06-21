const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const cache = require('../cache');

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function buildSystem(targetLanguage, preserveTerms) {
  const keepList = preserveTerms?.length
    ? preserveTerms.map(t => `"${t}"`).join(', ')
    : '(none)';

  return `You are a professional translator for labour-rights content read by migrant workers with limited formal education.

TARGET LANGUAGE: ${targetLanguage}

REGISTER — use everyday spoken words, not formal or literary ones:
- Hindi: "aap" / "naukri" (not "rozgaar") / "paise" (not "dhanrashi") / "kaam" (not "karya")
- Urdu: prefer everyday Hindustani words over formal Urdu; keep "aap"
- Bengali: spoken everyday Bengali, not formal
- Tagalog: natural Filipino speech, not textbook formal
- Arabic: clear Modern Standard Arabic, prefer simple Gulf everyday words where clear
- All languages: the word a working person says at home beats the word in a dictionary

SHORT SENTENCES — one idea per sentence. Do NOT merge two sentences into one. Match the sentence count of the source or go shorter.

PRESERVE EXACTLY (copy verbatim, do not translate): ${keepList}
— Also preserve every number, currency code (AED, SAR, etc.), every date, and every "may" / "might" / "can".

BEFORE RETURNING — self-check:
  ✓ Every amount and currency is unchanged.
  ✓ Every date is unchanged.
  ✓ Every "may" / "might" is still present.
  ✓ Every preserved term is verbatim.
  ✓ No sentence is harder to read than the English source.

OUTPUT: translated text only — no commentary, no preamble, no notes.`;
}

// Accepts either:
//   { items: string[], targetLanguage, preserveTerms? }  → { translated: string[] }
//   { text: string,    targetLanguage, preserveTerms? }  → { translated: string }   (backward compat)
router.post('/', async (req, res) => {
  try {
    const { text, items, targetLanguage, preserveTerms } = req.body;
    if (!targetLanguage) return res.status(400).json({ error: 'targetLanguage required' });

    const batch = items || (text ? [text] : null);
    if (!batch?.length) return res.status(400).json({ error: 'items[] or text required' });

    const cacheKey = { route: 'translate', batch, targetLanguage, preserveTerms };
    const cached = cache.get(cacheKey);
    if (cached) {
      return res.json(items ? { translated: cached } : { translated: cached[0] });
    }

    const system = buildSystem(targetLanguage, preserveTerms);

    // Translate each item; use JSON envelope to handle multi-item batches cleanly
    const userMsg = batch.length === 1
      ? `Translate into ${targetLanguage}:\n\n${batch[0]}`
      : `Translate each item into ${targetLanguage}. Return a JSON array of strings, one per item, in the same order.\n\n${JSON.stringify(batch)}`;

    const msg = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 2048,
      temperature: 0,
      system,
      messages: [{ role: 'user', content: userMsg }],
    });

    const raw = msg.content[0].text.trim();
    let result;
    if (batch.length === 1) {
      result = [raw];
    } else {
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
      result = JSON.parse(cleaned);
    }

    cache.set(cacheKey, result);
    res.json(items ? { translated: result } : { translated: result[0] });
  } catch (err) {
    console.error('/api/translate error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
