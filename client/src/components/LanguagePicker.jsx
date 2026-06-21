import { useState } from 'react';
import { LANGUAGES } from '../constants/languages';

export default function LanguagePicker({ currentCode, onChange }) {
  const [open, setOpen] = useState(false);
  const current = LANGUAGES.find(l => l.code === currentCode) || LANGUAGES[0];

  function select(lang) {
    onChange(lang.code);
    setOpen(false);
  }

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-xl transition-colors"
        style={{ background: 'rgba(255,255,255,0.12)', color: 'white' }}
        aria-label="Change language"
      >
        <span className="text-base">{current.flag}</span>
        <span className="hidden xs:inline">{current.code.toUpperCase()}</span>
        <svg className="w-3 h-3 opacity-70" viewBox="0 0 12 8" fill="none">
          <path d="M1 1l5 5 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </button>

      {/* Modal overlay */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.5)' }}
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white w-full max-w-sm rounded-t-3xl md:rounded-3xl shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <p className="font-bold text-base" style={{ color: '#1B1F2A' }}>Choose language</p>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-lg"
                style={{ background: '#F4F1EC', color: '#6B6860' }}
              >×</button>
            </div>

            {/* Language grid */}
            <div className="grid grid-cols-2 gap-2 px-4 pb-6">
              {LANGUAGES.map(lang => {
                const active = lang.code === currentCode;
                return (
                  <button
                    key={lang.code}
                    onClick={() => select(lang)}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all active:scale-95"
                    style={{
                      background: active ? '#EBF2FC' : '#FAFAF7',
                      border: `1.5px solid ${active ? '#1B4F9E' : '#E6E1DA'}`,
                    }}
                  >
                    <span className="text-xl shrink-0">{lang.flag}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold leading-tight" style={{ color: active ? '#1B4F9E' : '#1B1F2A' }}>
                        {lang.name}
                      </p>
                      <p className="text-xs leading-tight mt-0.5" style={{ color: '#9C9890' }}>
                        {lang.nativeName}
                      </p>
                    </div>
                    {active && (
                      <svg className="w-4 h-4 shrink-0 ml-auto text-trust-700" viewBox="0 0 16 16" fill="currentColor">
                        <path fillRule="evenodd" d="M13.707 4.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-3-3a1 1 0 111.414-1.414L6 10.586l6.293-6.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Note about TTS */}
            <div className="px-5 pb-5 text-xs text-center" style={{ color: '#ADA8A0' }}>
              Translations and voice reading use AI. Quality may vary by language.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
