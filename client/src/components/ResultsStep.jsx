import { useEffect, useState } from 'react';
import { getEligibility, translateText } from '../services/api';
import ResultCard from './ResultCard';
import StatusLine from './StatusLine';

export default function ResultsStep({ extracted, intake, jurisdiction, lang, onDone }) {
  const [status, setStatus] = useState(`Checking ${jurisdiction?.country || 'your country'} rules…`);
  const [statusDone, setStatusDone] = useState(false);
  const [cards, setCards] = useState(null);
  const [error, setError] = useState(null);
  const [citationModal, setCitationModal] = useState(null);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    async function run() {
      try {
        const { cards: raw } = await getEligibility(extracted, intake, jurisdiction);
        setCards(raw);
        setStatus('Analysis complete');
        setStatusDone(true);
      } catch (e) {
        setStatus(null);
        setError(e.message);
      }
    }
    run();
  }, []);

  // Translate when language switches to non-English
  useEffect(() => {
    if (!cards || lang === 'en') return;
    async function translateCards() {
      setTranslating(true);
      const updated = await Promise.all(
        cards.map(async (card) => {
          if (card._translated_reasoning) return card;
          try {
            const langName = lang === 'hi' ? 'Hindi' : lang;
            const { translated } = await translateText(card.plain_reasoning, langName);
            return { ...card, _translated_reasoning: translated };
          } catch {
            return card;
          }
        })
      );
      setCards(updated);
      setTranslating(false);
    }
    translateCards();
  }, [lang, cards?.length]);

  const conflictCards = cards?.filter((c) => c.conflict_flag);

  return (
    <div className="p-5 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">What you may be owed</h1>
        <p className="text-gray-500 mt-1 text-base">Based on your contract, answers, and {jurisdiction?.country} law.</p>
      </div>

      <StatusLine text={status} done={statusDone} />
      {translating && <StatusLine text="Translating explanations…" done={false} />}
      {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl p-3">{error}</p>}

      {/* Conflict summary banner — the "wow" moment */}
      {conflictCards?.length > 0 && (
        <div className="bg-red-600 text-white rounded-2xl p-4 space-y-1">
          <p className="font-bold text-base">⚠️ Important conflict detected</p>
          <p className="text-sm text-red-100">
            Your termination letter says one thing. What you told us says another. This could affect how much you're owed. See the red flags below.
          </p>
        </div>
      )}

      {cards && (
        <div className="space-y-4">
          {cards.map((card, i) => (
            <ResultCard
              key={i}
              card={card}
              lang={lang}
              onCitationClick={setCitationModal}
            />
          ))}
        </div>
      )}

      {cards && (
        <>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
            <strong>Fineprint explains and flags. It never files for you.</strong> These are possibilities under the law — not legal advice. For your specific case, use free legal aid.
          </div>
          <button className="btn-primary w-full" onClick={() => onDone(cards)}>
            See your action plan →
          </button>
        </>
      )}

      {/* Citation modal */}
      {citationModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-4"
          onClick={() => setCitationModal(null)}
        >
          <div
            className="bg-white rounded-2xl p-5 max-w-sm w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-bold text-gray-900">Source</p>
              <button onClick={() => setCitationModal(null)} className="text-gray-400 text-xl leading-none">×</button>
            </div>
            <p className="font-semibold text-brand-700">{citationModal.program}</p>
            <p className="text-sm text-gray-600 font-mono bg-gray-50 rounded-lg p-3">{citationModal.citation}</p>
            <p className="text-xs text-gray-400">
              This citation points to the exact legal provision that governs your eligibility for this program.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
