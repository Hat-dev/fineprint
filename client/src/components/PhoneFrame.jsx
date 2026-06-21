export default function PhoneFrame({ children }) {
  return (
    /* Page background — warm off-white */
    <div className="min-h-screen flex items-start md:items-center justify-center md:py-10 md:px-6"
         style={{ background: '#F4F1EC' }}>

      {/* Phone shell — charcoal bezel, desktop only */}
      <div
        className="w-full flex flex-col
                   md:w-[393px] md:rounded-[52px] md:shadow-2xl md:ring-1 md:ring-white/10"
        style={{ background: '#1C1C1E' }}
      >

        {/* Status bar — desktop only */}
        <div className="hidden md:flex items-center justify-between px-8 pt-5 pb-1 select-none">
          <span className="text-white/90 text-sm font-semibold tracking-wide">9:41</span>
          {/* Dynamic island */}
          <div className="w-[120px] h-[34px] rounded-full"
               style={{ background: '#000' }} />
          {/* System icons */}
          <div className="flex items-center gap-1.5">
            {/* Signal */}
            <svg className="w-4 h-3 text-white/85" viewBox="0 0 17 12" fill="currentColor">
              <rect x="0"  y="9" width="3" height="3" rx="0.5"/>
              <rect x="4"  y="6" width="3" height="6" rx="0.5"/>
              <rect x="8"  y="3" width="3" height="9" rx="0.5"/>
              <rect x="12" y="0" width="3" height="12" rx="0.5" opacity="0.3"/>
            </svg>
            {/* Wifi */}
            <svg className="w-4 h-3 text-white/85" viewBox="0 0 20 14" fill="none">
              <path d="M1 4.5a13 13 0 0118 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.3"/>
              <path d="M4 8a8 8 0 0112 0"     stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M7.5 11.5a4 4 0 015 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="10" cy="14" r="1.2" fill="currentColor"/>
            </svg>
            {/* Battery */}
            <svg className="w-6 h-3 text-white/85" viewBox="0 0 24 12" fill="none">
              <rect x="0.5" y="0.5" width="20" height="11" rx="2.5" stroke="currentColor" strokeWidth="1"/>
              <rect x="22" y="3.5" width="2" height="5" rx="1" fill="currentColor" opacity="0.4"/>
              <rect x="2" y="2" width="14" height="8" rx="1.5" fill="currentColor"/>
            </svg>
          </div>
        </div>

        {/* Screen */}
        <div
          className="flex-1 flex flex-col bg-white overflow-hidden
                     min-h-screen md:min-h-0 md:h-[780px]
                     md:rounded-[42px]"
        >
          <div className="flex-1 overflow-y-auto overscroll-contain">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
