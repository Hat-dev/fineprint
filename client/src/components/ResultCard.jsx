import { useState } from 'react';
import { speak } from '../hooks/useSpeech';
import DeadlineCountdown from './DeadlineCountdown';
import { LANGUAGES } from '../constants/languages';

const STATUS = {
  may_qualify: { borderColor: '#166A3C', chipBg: '#D0EEE0', chipColor: '#115230' },
  likely_not:  { borderColor: '#C8BFB5', chipBg: '#EDE8E1', chipColor: '#6B6860' },
  needs_info:  { borderColor: '#C07C00', chipBg: '#FEF3D6', chipColor: '#7A4D00' },
};

function SpeakButton({ text, bcp47 }) {
  const [speaking, setSpeaking] = useState(false);
  const [noVoice, setNoVoice]   = useState(false);

  function toggle() {
    if (speaking) { window.speechSynthesis?.cancel(); setSpeaking(false); return; }
    setNoVoice(false);
    speak(
      text, bcp47, 0.9,
      () => setNoVoice(true)   // onNoVoice callback
    );
    setSpeaking(true);
    const words = text.split(' ').length;
    setTimeout(() => setSpeaking(false), (words / 2.5) * 1000 + 500);
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={toggle}
        title={speaking ? 'Stop' : 'Listen'}
        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors"
        style={{ background: speaking ? '#1B4F9E' : '#EBF2FC', color: speaking ? 'white' : '#1B4F9E' }}
      >
        {speaking ? (
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
            <rect x="3" y="3" width="10" height="10" rx="2"/>
          </svg>
        ) : (
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               strokeWidth="2" strokeLinecap="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/>
            <path d="M15.54 8.46a5 5 0 010 7.07"/>
            <path d="M19.07 4.93a10 10 0 010 14.14" opacity="0.5"/>
          </svg>
        )}
      </button>
      {noVoice && (
        <span className="text-xs text-center" style={{ color: '#ADA8A0', maxWidth: '80px' }}>
          No voice for this language
        </span>
      )}
    </div>
  );
}

export default function ResultCard({ card, lang, onCitationClick }) {
  const langObj   = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];
  const cfg       = STATUS[card.status] || STATUS.needs_info;
  const statusLabel = langObj.statusLabels?.[card.status] || card.status;

  // Translation fields — stored on card by ResultsStep
  const reasoning = card._t?.reasoning || card.plain_reasoning;
  const action    = card._t?.action    || card.action;
  const flagDesc  = card._t?.flagDesc  || card.conflict_flag?.description;
  const flagNote  = card._t?.flagNote  || card.conflict_flag?.deadline_note;

  return (
    <div className="bg-white rounded-2xl overflow-hidden"
         style={{ border: '1px solid #E6E1DA', borderLeft: `4px solid ${cfg.borderColor}`,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.07)' }}>

      {/* Header */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {/* Program name — never translated; worker must match it on the real portal */}
            <p className="font-bold text-base leading-snug" style={{ color: '#1B1F2A' }}>
              {card.program}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                    style={{ background: cfg.chipBg, color: cfg.chipColor }}>
                {statusLabel}
              </span>
              {card.deadline && <DeadlineCountdown deadline={card.deadline} />}
            </div>
          </div>
          <SpeakButton text={reasoning} bcp47={langObj.bcp47} />
        </div>
      </div>

      {/* Conflict flag */}
      {card.conflict_flag && (
        <div className="mx-5 mb-4 rounded-2xl overflow-hidden"
             style={{ border: '1.5px solid #FBCECE' }}>
          <div className="flex items-center gap-2.5 px-4 py-3" style={{ background: '#C01E1C' }}>
            <svg className="w-5 h-5 text-white shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"/>
            </svg>
            <p className="font-bold text-white text-sm">Exit reason conflict</p>
          </div>
          <div className="px-4 py-3 space-y-3" style={{ background: '#FFF4F4' }}>
            <p className="text-sm leading-relaxed" style={{ color: '#7B1413' }}>{flagDesc}</p>
            {card.conflict_flag.financial_impact_aed != null && (
              <div className="flex items-center justify-between py-2.5 px-3 rounded-xl"
                   style={{ background: '#FDE8E8', border: '1px solid #FBCECE' }}>
                <span className="text-sm font-semibold" style={{ color: '#9C1917' }}>At stake</span>
                <span className="text-lg font-bold" style={{ color: '#7B1413' }}>
                  AED {card.conflict_flag.financial_impact_aed.toLocaleString()}
                </span>
              </div>
            )}
            <p className="text-sm font-semibold" style={{ color: '#C01E1C' }}>{flagNote}</p>
          </div>
        </div>
      )}

      {/* Reasoning */}
      <div className="px-5 pb-4">
        <p className="text-base leading-relaxed" style={{ color: '#3C3F4A' }}>{reasoning}</p>
      </div>

      {/* Computed amount */}
      {card.computed_amount && (
        <div className="mx-5 mb-4 flex items-center justify-between px-4 py-3 rounded-2xl"
             style={{ background: '#EBF2FC', border: '1px solid #CFDDF8' }}>
          <span className="text-sm" style={{ color: '#2256B8' }}>Estimated amount</span>
          <span className="text-lg font-bold" style={{ color: '#0F2D5F' }}>{card.computed_amount}</span>
        </div>
      )}

      {/* Citation — official channel name kept verbatim */}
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
        {action && (
          <div className="flex items-start gap-2.5">
            <span className="font-bold mt-0.5 shrink-0" style={{ color: '#1B4F9E' }}>→</span>
            <p className="text-sm" style={{ color: '#3C3F4A' }}>{action}</p>
          </div>
        )}
      </div>
    </div>
  );
}
