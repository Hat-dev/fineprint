import DeadlineCountdown from './DeadlineCountdown';

function parseDate(card) {
  return card.deadline ? new Date(card.deadline) : null;
}

export default function NextStepsStep({ cards, jurisdiction, onRestart }) {
  const actionable = [...(cards || [])]
    .filter(c => c.status !== 'likely_not')
    .sort((a, b) => {
      const da = parseDate(a), db = parseDate(b);
      if (!da && !db) return 0;
      if (!da) return 1; if (!db) return -1;
      return da - db;
    });

  return (
    <div className="p-5 space-y-5 pb-10">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#1B1F2A' }}>Your action plan</h1>
        <p className="mt-1 text-base" style={{ color: '#6B6860' }}>
          Most urgent first. Act before deadlines pass.
        </p>
      </div>

      {/* Step cards */}
      {actionable.map((card, i) => (
        <div key={i} className="card space-y-4">
          {/* Step header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                   style={{ background: '#EBF2FC', color: '#1B4F9E' }}>
                {i + 1}
              </div>
              <p className="font-bold" style={{ color: '#1B1F2A' }}>{card.program}</p>
            </div>
            {card.deadline && <DeadlineCountdown deadline={card.deadline} large />}
          </div>

          {/* Conflict flag */}
          {card.conflict_flag && (
            <div className="rounded-2xl p-4 space-y-1"
                 style={{ background: '#FFF4F4', border: '1.5px solid #FBCECE' }}>
              <p className="text-sm font-bold" style={{ color: '#C01E1C' }}>
                ⚠ {card.conflict_flag.description}
              </p>
              <p className="text-sm" style={{ color: '#7B1413' }}>
                {card.conflict_flag.deadline_note}
              </p>
            </div>
          )}

          {/* Action box */}
          <div className="px-4 py-3 rounded-2xl" style={{ background: '#EBF2FC' }}>
            <p className="field-label mb-1" style={{ color: '#2256B8' }}>What to do</p>
            <p className="text-sm" style={{ color: '#0F2D5F' }}>{card.action}</p>
          </div>

          {/* Amount */}
          {card.computed_amount && (
            <div className="flex items-center justify-between px-4 py-3 rounded-2xl"
                 style={{ background: '#F4F1EC', border: '1px solid #E6E1DA' }}>
              <span className="text-sm" style={{ color: '#6B6860' }}>Estimated amount</span>
              <span className="font-bold text-lg" style={{ color: '#1B1F2A' }}>
                {card.computed_amount}
              </span>
            </div>
          )}

          {/* Citation */}
          <p className="text-xs" style={{ color: '#ADA8A0' }}>
            <span style={{ color: '#6B6860', fontWeight: 600 }}>Source: </span>{card.citation}
          </p>
          {card.deadline && (
            <p className="text-xs" style={{ color: '#ADA8A0' }}>
              Deadline: <strong style={{ color: '#6B6860' }}>{card.deadline}</strong>
            </p>
          )}
        </div>
      ))}

      {/* Free legal aid CTA */}
      <div className="rounded-3xl overflow-hidden" style={{ background: '#153E80' }}>
        <div className="px-6 py-5 space-y-3">
          <div className="text-3xl">⚖️</div>
          <p className="font-bold text-xl text-white">Connect to free legal aid</p>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.72)' }}>
            MOHRE provides free mediation and dispute resolution.
            ILO-linked support centres offer confidential advice in multiple languages.
          </p>
          <a
            href="https://mohre.gov.ae"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between px-5 py-3.5 rounded-2xl font-semibold text-base"
            style={{ background: 'white', color: '#153E80' }}
          >
            Open MOHRE portal
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="text-center text-xs py-3" style={{ color: '#ADA8A0' }}>
        Fineprint explains and flags. It never files for you.
      </div>

      {/* Restart */}
      <button className="btn-secondary" onClick={onRestart}>
        ↩ Restart demo
      </button>
    </div>
  );
}
