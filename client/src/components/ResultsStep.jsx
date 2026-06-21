import { useEffect, useState } from 'react';
import { getEligibility, translateText } from '../services/api';
import ResultCard from './ResultCard';
import StatusLine from './StatusLine';

export default function ResultsStep({ extracted, intake, jurisdiction, lang, onDone }) {
  const [status, setStatus]         = useState(`Checking ${jurisdiction?.country || 'your country'} rules…`);
  const [statusDone, setStatusDone] = useState(false);
  const [cards, setCards]           = useState(null);
  const [error, setError]           = useState(null);
  const [citationModal, setCitationModal] = useState(null);
  const [translating, setTranslating]     = useState(false);

  useEffect(() => {
    getEligibility(extracted, intake, jurisdiction)
      .then(({ cards: raw }) => {
        setCards(raw);
        setStatus('Analysis complete');
        setStatusDone(true);
      })
      .catch(e => { setStatus(null); setError(e.message); });
  }, []);

  useEffect(() => {
    if (!cards || lang === 'en') return;
    setTranslating(true);
    Promise.all(
      cards.map(async card => {
        if (card._translated_reasoning) return card;
        try {
          const langName = lang === 'hi' ? 'Hindi' : lang;
          const { translated } = await translateText(card.plain_reasoning, langName);
          return { ...card, _translated_reasoning: translated };
        } catch { return card; }
      })
    ).then(updated => { setCards(updated); setTranslating(false); });
  }, [lang, cards?.length]);

  const conflictCards = cards?.filter(c => c.conflict_flag);

  return (
    <div className="p-5 space-y-5">
      {/* Heading */}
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

      {/* Conflict summary — prominent banner */}
      {conflictCards?.length > 0 && (
        <div className="rounded-2xl px-5 py-4 space-y-1.5"
             style={{ background: '#9C1917', border: '1px solid #7B1413' }}>
          <p className="font-bold text-white text-base">⚠ Important conflict detected</p>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.8)' }}>
            Your termination letter says one thing. What you told us says another.
            This changes how much you may be owed. See the flagged card below.
          </p>
        </div>
      )}

      {/* Result cards */}
      {cards && (
        <div className="space-y-4">
          {cards.map((card, i) => (
            <ResultCard key={i} card={card} lang={lang} onCitationClick={setCitationModal} />
          ))}
        </div>
      )}

      {cards && (
        <>
          {/* Disclaimer */}
          <div className="flex items-start gap-3 px-4 py-3 rounded-2xl"
               style={{ background: '#FEF3D6', border: '1px solid #FDD896' }}>
            <span className="text-base shrink-0">ℹ️</span>
            <p className="text-sm" style={{ color: '#7A4D00' }}>
              <strong>Fineprint explains and flags. It never files for you.</strong>{' '}
              These are possibilities under the law — not legal advice. Get free legal aid for your specific case.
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
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl"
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
              This is the exact legal provision governing eligibility for this program.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
