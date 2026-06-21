const BASE = '/api';

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const extractContract   = (image, mediaType = 'image/jpeg') =>
  post('/extract', { image, mediaType });

export const detectJurisdiction = (extracted) =>
  post('/jurisdiction', { extracted });

export const processIntake = (answers) =>
  post('/intake', { answers });

export const getEligibility = (extracted, intake, jurisdiction) =>
  post('/eligibility', {
    extracted, intake, jurisdiction,
    today: new Date().toISOString().slice(0, 10),
  });

// Translate a single string → { translated: string }
export const translateText = (text, targetLanguage, preserveTerms = []) =>
  post('/translate', { text, targetLanguage, preserveTerms });

// Translate multiple strings in one call → { translated: string[] }
export const translateBatch = (items, targetLanguage, preserveTerms = []) =>
  post('/translate', { items, targetLanguage, preserveTerms });

export const getSamples = () => get('/samples');
