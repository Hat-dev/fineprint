import DeadlineCountdown from './DeadlineCountdown';

function parseDeadlineDate(card) {
  if (!card.deadline) return null;
  return new Date(card.deadline);
}

export default function NextStepsStep({ cards, jurisdiction, onRestart }) {
  // Sort by deadline urgency (nulls last)
  const sorted = [...(cards || [])].sort((a, b) => {
    const da = parseDeadlineDate(a);
    const db = parseDeadlineDate(b);
    if (!da && !db) return 0;
    if (!da) return 1;
    if (!db) return -1;
    return da - db;
  });

  const actionable = sorted.filter((c) => c.status !== 'likely_not');

  return (
    <div className="p-5 space-y-5 pb-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Your action plan</h1>
        <p className="text-gray-500 mt-1 text-base">Ordered by deadline — most urgent first.</p>
      </div>

      <div className="space-y-4">
        {actionable.map((card, i) => {
          const dl = parseDeadlineDate(card);
          return (
            <div key={i} className="card space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-brand-600 uppercase tracking-wide">Step {i + 1}</span>
                  <p className="font-bold text-gray-900 text-base mt-0.5">{card.program}</p>
                </div>
                {dl && <DeadlineCountdown deadline={card.deadline} />}
              </div>

              {card.conflict_flag && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
                  <strong>⚠️ Conflict:</strong> {card.conflict_flag.description}
                  <br />{card.conflict_flag.deadline_note}
                </div>
              )}

              <div className="bg-brand-50 rounded-xl p-3">
                <p className="text-sm font-semibold text-brand-800 mb-1">Action</p>
                <p className="text-sm text-brand-700">{card.action}</p>
              </div>

              {card.computed_amount && (
                <div className="flex items-center justify-between bg-gray-50 rounded-xl px-4 py-2">
                  <span className="text-sm text-gray-500">Estimated amount</span>
                  <span className="font-bold text-gray-900">{card.computed_amount}</span>
                </div>
              )}

              <div className="text-xs text-gray-400">
                <span className="font-medium text-gray-600">Where: </span>
                {/* Corpus official channel is in jurisdiction — we surface it from the card citation */}
                {card.citation}
              </div>

              {card.deadline && (
                <p className="text-xs text-gray-500">
                  Deadline: <strong>{card.deadline}</strong>
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Free legal aid CTA */}
      <div className="bg-brand-700 text-white rounded-2xl p-5 space-y-3">
        <div className="text-2xl">⚖️</div>
        <p className="font-bold text-lg">Connect me to free legal aid</p>
        <p className="text-brand-100 text-sm">
          MOHRE provides free mediation and dispute resolution. You can also contact ILO-linked worker support centres for confidential advice.
        </p>
        <a
          href="https://mohre.gov.ae"
          target="_blank"
          rel="noopener noreferrer"
          className="block bg-white text-brand-700 font-bold text-center py-3 rounded-xl hover:bg-brand-50 transition-colors"
        >
          Open MOHRE portal →
        </a>
      </div>

      {/* Persistent disclaimer */}
      <div className="bg-gray-100 rounded-xl p-3 text-xs text-gray-500 text-center">
        Fineprint explains and flags. It never files for you.
      </div>

      <button className="btn-secondary w-full" onClick={onRestart}>
        ↩ Restart demo
      </button>
    </div>
  );
}
