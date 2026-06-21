export default function StatusLine({ text, done = false }) {
  if (!text) return null;
  return (
    <div className="flex items-center gap-2.5 py-2">
      {done ? (
        <span className="w-5 h-5 rounded-full bg-affirm-100 flex items-center justify-center shrink-0">
          <svg className="w-3 h-3 text-affirm-700" viewBox="0 0 12 10" fill="none">
            <path d="M1 5l3.5 3.5L11 1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      ) : (
        <span className="w-5 h-5 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4 text-trust-600 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
            <path className="opacity-90" fill="currentColor"
                  d="M4 12a8 8 0 018-8V7a5 5 0 00-5 5H4z"/>
          </svg>
        </span>
      )}
      <span className={`text-sm font-medium ${done ? 'text-affirm-700' : 'text-trust-700'}`}>
        {text}
      </span>
    </div>
  );
}
