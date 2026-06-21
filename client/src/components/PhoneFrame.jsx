export default function PhoneFrame({ children }) {
  return (
    <div className="min-h-screen bg-slate-200 flex items-start md:items-center justify-center md:py-8 md:px-4">
      {/* Desktop: phone chrome */}
      <div className="w-full md:w-[393px] md:rounded-[50px] md:bg-[#1a1a1a] md:shadow-2xl md:p-3 md:ring-1 md:ring-white/10">
        {/* Status bar (desktop only) */}
        <div className="hidden md:flex items-center justify-between px-6 py-2 text-white">
          <span className="text-xs font-semibold tracking-wide">9:41</span>
          <div className="w-28 h-7 bg-[#1a1a1a] rounded-full border border-white/10" />
          <div className="flex items-center gap-1 text-white/80">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M1.5 8.5a13 13 0 0121 0M5.5 12.5a9 9 0 0113 0M9.5 16.5a5 5 0 015 0M12 20h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
            </svg>
            <svg className="w-5 h-3" viewBox="0 0 20 12" fill="currentColor">
              <rect x="0" y="2" width="15" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M16 4.5v3a1.5 1.5 0 000-3z"/>
              <rect x="1.5" y="3.5" width="10" height="5" rx="1" fill="currentColor"/>
            </svg>
          </div>
        </div>
        {/* Screen */}
        <div className="bg-white md:rounded-[38px] overflow-hidden md:h-[780px] flex flex-col min-h-screen md:min-h-0">
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
