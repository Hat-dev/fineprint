import { useState } from 'react';
import { speak } from '../hooks/useSpeech';
import DeadlineCountdown from './DeadlineCountdown';

const STATUS = {
  may_qualify: {
    borderColor: '#166A3C',
    chipBg:      '#D0EEE0',
    chipColor:   '#115230',
    label:       'May qualify',
  },
  likely_not: {
    borderColor: '#C8BFB5',
    chipBg:      '#EDE8E1',
    chipColor:   '#6B6860',
    label:       'Likely not eligible',
  },
  needs_info: {
    borderColor: '#C07C00',
    chipBg:      '#FEF3D6',
    chipColor:   '#7A4D00',
    label:       'More information needed',
  },
};

function SpeakButton({ text, lang }) {
  const [speaking, setSpeaking] = useState(false);
  function toggle() {
    if (speaking) { window.speechSynthesis?.cancel(); setSpeaking(false); return; }
    speak(text, lang === 'hi' ? 'hi-IN' : 'en-US');
    setSpeaking(true);
    const words = text.split(' ').length;
    setTimeout(() => setSpeaking(false), (words / 2.5) * 1000 + 500);
  }
  return (
    <button
      onClick={toggle}
      title={speaking ? 'Stop' : 'Listen'}
      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors"
      style={{
        background: speaking ? '#1B4F9E' : '#EBF2FC',
        color:      speaking ? 'white'    : '#1B4F9E',
      }}
    >
      {speaking ? (
        <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
          <rect x="3" y="3" width="10" height="10" rx="2"/>
        </svg>
      ) : (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
             strokeLinecap="round">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/>
          <path d="M15.54 8.46a5 5 0 010 7.07"/>
          <path d="M19.07 4.93a10 10 0 010 14.14" opacity="0.5"/>
        </svg>
      )}
    </button>
  );
}

export default function ResultCard({ card, lang, onCitationClick }) {
  const cfg = STATUS[card.status] || STATUS.needs_info;
  const reasoningText = card._translated_reasoning || card.plain_reasoning;

  return (
    <div className="bg-white rounded-2xl overflow-hidden"
         style={{ border: '1px solid #E6E1DA', borderLeft: `4px solid ${cfg.borderColor}`,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>

      {/* ── Header ── */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="font-bold text-base leading-snug" style={{ color: '#1B1F2A' }}>
              {card.program}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <span className="chip text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{ background: cfg.chipBg, color: cfg.chipColor }}>
                {cfg.label}
              </span>
              {card.deadline && <DeadlineCountdown deadline={card.deadline} />}
            </div>
          </div>
          <SpeakButton text={reasoningText} lang={lang} />
        </div>
      </div>

      {/* ── Conflict flag — the "wow" moment ── */}
      {card.conflict_flag && (
        <div className="mx-5 mb-4 rounded-2xl overflow-hidden"
             style={{ border: '1.5px solid #FBCECE' }}>
          {/* Banner */}
          <div className="flex items-center gap-2.5 px-4 py-3"
               style={{ background: '#C01E1C' }}>
            <svg className="w-5 h-5 text-white shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"/>
            </svg>
            <p className="font-bold text-white text-sm">Exit reason conflict detected</p>
          </div>
          {/* Body */}
          <div className="px-4 py-3 space-y-3" style={{ background: '#FFF4F4' }}>
            <p className="text-sm leading-relaxed" style={{ color: '#7B1413' }}>
              {card.conflict_flag.description}
            </p>
            {card.conflict_flag.financial_impact_aed != null && (
              <div className="flex items-center justify-between py-2.5 px-3 rounded-xl"
                   style={{ background: '#FDE8E8', border: '1px solid #FBCECE' }}>
                <span className="text-sm font-semibold" style={{ color: '#9C1917' }}>At stake</span>
                <span className="text-lg font-bold" style={{ color: '#7B1413' }}>
                  AED {card.conflict_flag.financial_impact_aed.toLocaleString()}
                </span>
              </div>
            )}
            <p className="text-sm font-semibold" style={{ color: '#C01E1C' }}>
              {card.conflict_flag.deadline_note}
            </p>
          </div>
        </div>
      )}

      {/* ── Reasoning ── */}
      <div className="px-5 pb-4">
        <p className="text-base leading-relaxed" style={{ color: '#3C3F4A' }}>
          {reasoningText}
        </p>
      </div>

      {/* ── Computed amount ── */}
      {card.computed_amount && (
        <div className="mx-5 mb-4 flex items-center justify-between px-4 py-3 rounded-2xl"
             style={{ background: '#EBF2FC', border: '1px solid #CFDDF8' }}>
          <span className="text-sm" style={{ color: '#2256B8' }}>Estimated amount</span>
          <span className="text-lg font-bold" style={{ color: '#0F2D5F' }}>{card.computed_amount}</span>
        </div>
      )}

      {/* ── Footer: citation + action ── */}
      <div className="px-5 pb-5 space-y-3">
        <button
          onClick={() => onCitationClick?.(card)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-full transition-colors"
          style={{ background: '#F4F1EC', color: '#6B6860', border: '1px solid #E6E1DA' }}
        >
          <svg className="w-3 h-3" viewBox="0 0 16 16" fill="currentColor">
            <path fillRule="evenodd" d="M2 4a2 2 0 012-2h4.586A2 2 0 0110 2.586L13.414 6A2 2 0 0114 7.414V14a2 2 0 01-2 2H4a2 2 0 01-2-2V4zm5 6a1 1 0 100 2h3a1 1 0 100-2H7zm0-3a1 1 0 000 2h3a1 1 0 100-2H7z" clipRule="evenodd"/>
          </svg>
          [source] {card.citation}
        </button>
        {card.action && (
          <div className="flex items-start gap-2.5">
            <span className="text-trust-700 font-bold mt-0.5 shrink-0">→</span>
            <p className="text-sm" style={{ color: '#3C3F4A' }}>{card.action}</p>
          </div>
        )}
      </div>
    </div>
  );
}
