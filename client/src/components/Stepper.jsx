const STEPS = [
  { id: 'upload',     short: 'Upload' },
  { id: 'detect',     short: 'Detect' },
  { id: 'intake',     short: 'Situation' },
  { id: 'results',    short: 'Owed' },
  { id: 'next_steps', short: 'Next steps' },
];

export default function Stepper({ current }) {
  const ci = STEPS.findIndex(s => s.id === current);
  return (
    <div className="bg-white border-b px-4 pt-3 pb-2.5" style={{ borderColor: '#E6E1DA' }}>
      <div className="flex items-start">
        {STEPS.map((step, i) => {
          const done   = i < ci;
          const active = i === ci;
          return (
            <div key={step.id} className="flex items-start flex-1 min-w-0">
              {/* Circle + label */}
              <div className="flex flex-col items-center flex-1 min-w-0 gap-1">
                <div className={`
                  w-6 h-6 rounded-full flex items-center justify-center
                  text-[11px] font-bold shrink-0 transition-colors
                  ${done   ? 'bg-trust-700 text-white'
                  : active ? 'bg-trust-700 text-white ring-4 ring-trust-100'
                           : 'bg-warm-200 text-warm-400'}`}
                  style={!done && !active ? { color: '#ADA8A0' } : undefined}
                >
                  {done ? (
                    <svg className="w-3 h-3" viewBox="0 0 12 10" fill="none">
                      <path d="M1 5l3.5 3.5L11 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : i + 1}
                </div>
                <span className={`
                  text-[10px] text-center leading-tight w-full px-0.5 truncate
                  ${active ? 'font-semibold text-trust-800'
                  : done   ? 'text-trust-600'
                           : 'text-warm-400'}`}
                  style={!done && !active ? { color: '#ADA8A0' } : undefined}
                >
                  {step.short}
                </span>
              </div>

              {/* Connector line */}
              {i < STEPS.length - 1 && (
                <div className="mt-3 h-px flex-1 mx-1 rounded-full transition-colors"
                     style={{ background: done ? '#1B4F9E' : '#E6E1DA' }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
