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

export function extractContract(imageBase64, mediaType = 'image/jpeg') {
  return post('/extract', { image: imageBase64, mediaType });
}

export function detectJurisdiction(extracted) {
  return post('/jurisdiction', { extracted });
}

export function processIntake(answers) {
  return post('/intake', { answers });
}

export function getEligibility(extracted, intake, jurisdiction) {
  return post('/eligibility', {
    extracted,
    intake,
    jurisdiction,
    today: new Date().toISOString().slice(0, 10),
  });
}

export function translateText(text, targetLanguage) {
  return post('/translate', { text, targetLanguage });
}
