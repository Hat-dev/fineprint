const STEPS = [
  { id: 'upload', label: 'Upload' },
  { id: 'detect', label: 'Detect' },
  { id: 'intake', label: 'Your situation' },
  { id: 'results', label: "What you're owed" },
  { id: 'next_steps', label: 'Next steps' },
];

export default function Stepper({ current }) {
  const currentIdx = STEPS.findIndex((s) => s.id === current);
  return (
    <div className="px-4 py-3 bg-white border-b border-gray-100">
      <div className="flex items-center gap-0">
        {STEPS.map((step, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          return (
            <div key={step.id} className="flex items-center flex-1 min-w-0">
              <div className="flex flex-col items-center flex-1 min-w-0">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors
                    ${done ? 'bg-brand-600 text-white' : active ? 'bg-brand-700 text-white ring-2 ring-brand-200' : 'bg-gray-200 text-gray-400'}`}
                >
                  {done ? (
                    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <span className={`text-[10px] mt-1 text-center leading-tight truncate w-full px-0.5
                  ${active ? 'text-brand-700 font-semibold' : done ? 'text-brand-600' : 'text-gray-400'}`}>
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`h-0.5 flex-1 mx-1 rounded transition-colors ${done ? 'bg-brand-500' : 'bg-gray-200'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
