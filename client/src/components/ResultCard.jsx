import { useState } from 'react';
import { speak } from '../hooks/useSpeech';
import DeadlineCountdown from './DeadlineCountdown';

const STATUS_CONFIG = {
  may_qualify: { bg: 'bg-green-50', border: 'border-green-400', badge: 'bg-green-100 text-green-800', label: 'May qualify' },
  likely_not:  { bg: 'bg-gray-50',  border: 'border-gray-300',  badge: 'bg-gray-100 text-gray-600',   label: 'Likely not eligible' },
  needs_info:  { bg: 'bg-amber-50', border: 'border-amber-400', badge: 'bg-amber-100 text-amber-800', label: 'More info needed' },
};

export default function ResultCard({ card, lang, onCitationClick }) {
  const [speaking, setSpeaking] = useState(false);
  const cfg = STATUS_CONFIG[card.status] || STATUS_CONFIG.needs_info;
  const speakLang = lang === 'hi' ? 'hi-IN' : 'en-US';

  function handleSpeak() {
    if (speaking) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
    } else {
      const text = card._translated_reasoning || card.plain_reasoning;
      speak(text, speakLang);
      setSpeaking(true);
      // Reset after estimated reading time
      const words = text.split(' ').length;
      setTimeout(() => setSpeaking(false), (words / 2.5) * 1000 + 500);
    }
  }

  return (
    <div className={`rounded-2xl border-l-4 ${cfg.border} ${cfg.bg} p-4 space-y-3`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-900 text-base leading-tight">{card.program}</p>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
              {cfg.label}
            </span>
            {card.deadline && <DeadlineCountdown deadline={card.deadline} />}
          </div>
        </div>
        <button
          onClick={handleSpeak}
          className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-colors
            ${speaking ? 'bg-brand-600 text-white' : 'bg-brand-100 text-brand-700 hover:bg-brand-200'}`}
          title={speaking ? 'Stop' : 'Listen'}
        >
          {speaking ? (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="2"/>
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11 5L6 9H2v6h4l5 4V5z"/>
              <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
            </svg>
          )}
        </button>
      </div>

      {/* Conflict flag — the "wow" moment */}
      {card.conflict_flag && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-red-600 text-lg">⚠️</span>
            <p className="font-bold text-red-800 text-sm">Exit reason conflict</p>
          </div>
          <p className="text-sm text-red-700">{card.conflict_flag.description}</p>
          {card.conflict_flag.financial_impact_aed && (
            <p className="text-sm font-semibold text-red-800">
              At stake: AED {card.conflict_flag.financial_impact_aed.toLocaleString()}
            </p>
          )}
          <p className="text-sm text-red-600 font-medium">{card.conflict_flag.deadline_note}</p>
        </div>
      )}

      {/* Reasoning */}
      <p className="text-gray-700 text-base leading-relaxed">
        {card._translated_reasoning || card.plain_reasoning}
      </p>

      {/* Amount */}
      {card.computed_amount && (
        <div className="bg-white rounded-xl border border-gray-200 px-4 py-2 flex items-center justify-between">
          <span className="text-sm text-gray-500">Estimated amount</span>
          <span className="font-bold text-gray-900 text-base">{card.computed_amount}</span>
        </div>
      )}

      {/* Citation chip */}
      <button
        onClick={() => onCitationClick?.(card)}
        className="inline-flex items-center gap-1.5 text-xs text-brand-700 font-medium bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-full transition-colors"
      >
        <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd"/>
        </svg>
        [source] {card.citation}
      </button>

      {/* Action */}
      {card.action && (
        <div className="flex items-start gap-2 pt-1">
          <span className="text-brand-600 mt-0.5">→</span>
          <p className="text-sm text-gray-600">{card.action}</p>
        </div>
      )}
    </div>
  );
}
