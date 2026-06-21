import { useEffect, useState } from 'react';
import { getEligibility, translateBatch } from '../services/api';
import { getLang } from '../constants/languages';
import ResultCard from './ResultCard';
import StatusLine from './StatusLine';

// Official names that must stay verbatim in any translation
const ALWAYS_PRESERVE = ['ILOE', 'MOHRE', 'WPS', 'Wage Protection System'];

function collectTranslatables(card) {
  // Returns array of texts to translate for this card (in fixed order)
  return [
    card.plain_reasoning,
    card.action || '',
    card.conflict_flag?.description || '',
    card.conflict_flag?.deadline_note || '',
  ];
}

function applyTranslations(card, translated) {
  return {
    ...card,
    _t: {
      reasoning: translated[0] || card.plain_reasoning,
      action:    translated[1] || card.action,
      flagDesc:  translated[2] || card.conflict_flag?.description,
      flagNote:  translated[3] || card.conflict_flag?.deadline_note,
    },
  };
}

export default function ResultsStep({ extracted, intake, jurisdiction, lang, onDone }) {
  const [status, setStatus]               = useState(`Checking ${jurisdiction?.country || 'your country'} rules…`);
  const [statusDone, setStatusDone]       = useState(false);
  const [cards, setCards]                 = useState(null);
  const [error, setError]                 = useState(null);
  const [translating, setTranslating]     = useState(false);
  const [citationModal, setCitationModal] = useState(null);

  // Fetch eligibility on mount
  useEffect(() => {
    getEligibility(extracted, intake, jurisdiction)
      .then(({ cards: raw }) => {
        setCards(raw);
        setStatus('Analysis complete');
        setStatusDone(true);
      })
      .catch(e => { setStatus(null); setError(e.message); });
  }, []);

  // Translate when language changes to non-English
  useEffect(() => {
    if (!cards || lang === 'en') return;
    const langObj = getLang(lang);
    if (!langObj || langObj.code === 'en') return;

    setTranslating(true);
    const needsTranslation = cards.filter(c => !c[`_t_${lang}`]);
    if (!needsTranslation.length) { setTranslating(false); return; }

    // Collect all texts for all cards into one batch call
    const preserveTerms = [
      ...ALWAYS_PRESERVE,
      ...cards.map(c => c.program),  // keep official program names verbatim
    ].filter(Boolean);

    const allItems = needsTranslation.flatMap(collectTranslatables);

    translateBatch(allItems, langObj.apiName, preserveTerms)
      .then(({ translated }) => {
        let idx = 0;
        const updated = cards.map(card => {
          if (card[`_t_${lang}`]) return card; // already done
          const chunk = translated.slice(idx, idx + 4);
          idx += 4;
          return {
            ...applyTranslations(card, chunk),
            [`_t_${lang}`]: true,
          };
        });
        setCards(updated);
        setTranslating(false);
      })
      .catch(() => setTranslating(false));
  }, [lang, cards?.length]);

  // When language switches back to English, clear _t so English text shows
  useEffect(() => {
    if (!cards || lang !== 'en') return;
    setCards(prev => prev?.map(c => ({ ...c, _t: null })));
  }, [lang]);

  const conflictCards = cards?.filter(c => c.conflict_flag);

  return (
    <div className="p-5 space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#1B1F2A' }}>What you may be owed</h1>
        <p className="mt-1 text-base" style={{ color: '#6B6860' }}>
          Based on your contract, your answers, and {jurisdiction?.country} law.
        </p>
      </div>

      <StatusLine text={status} done={statusDone} />
      {translating && <StatusLine text="Translating explanations…" done={false} />}
      {error && (
        <div className="p-4 rounded-2xl text-sm" style={{ background: '#FDE8E8', color: '#9C1917' }}>{error}</div>
      )}

      {/* Conflict summary banner */}
      {conflictCards?.length > 0 && (
        <div className="rounded-2xl px-5 py-4 space-y-1.5" style={{ background: '#9C1917' }}>
          <p className="font-bold text-white text-base">⚠ Important conflict detected</p>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.8)' }}>
            Your termination letter says one thing. What you told us says another.
            This changes how much you may be owed. See the flagged card below.
          </p>
        </div>
      )}

      {cards && (
        <div className="space-y-4">
          {cards.map((card, i) => (
            <ResultCard key={i} card={card} lang={lang} onCitationClick={setCitationModal} />
          ))}
        </div>
      )}

      {cards && (
        <>
          <div className="flex items-start gap-3 px-4 py-3 rounded-2xl"
               style={{ background: '#FEF3D6', border: '1px solid #FDD896' }}>
            <span className="text-base shrink-0">ℹ️</span>
            <p className="text-sm" style={{ color: '#7A4D00' }}>
              <strong>Fineprint explains and flags. It never files for you.</strong>{' '}
              These are possibilities under the law — not legal advice.
            </p>
          </div>
          <button className="btn-primary" onClick={() => onDone(cards)}>
            See your action plan →
          </button>
        </>
      )}

      {/* Citation modal */}
      {citationModal && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4"
             style={{ background: 'rgba(0,0,0,0.45)' }}
             onClick={() => setCitationModal(null)}>
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4"
               onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <p className="font-bold" style={{ color: '#1B1F2A' }}>Legal source</p>
              <button onClick={() => setCitationModal(null)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
                      style={{ background: '#F4F1EC', color: '#6B6860' }}>×</button>
            </div>
            <p className="font-semibold text-sm" style={{ color: '#1B4F9E' }}>{citationModal.program}</p>
            <p className="text-sm font-mono p-3 rounded-xl leading-relaxed"
               style={{ background: '#F4F1EC', color: '#3C3F4A' }}>
              {citationModal.citation}
            </p>
            <p className="text-xs" style={{ color: '#ADA8A0' }}>
              The exact legal provision governing eligibility for this program.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
