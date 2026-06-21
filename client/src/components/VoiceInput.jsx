import { useSpeechRecognition } from '../hooks/useSpeech';

export default function VoiceInput({ value, onChange, lang = 'en-US', placeholder = 'Speak or type your answer…' }) {
  const { transcript, setTranscript, listening, supported, startListening, stopListening }
    = useSpeechRecognition(lang);

  // Sync transcript → parent
  if (transcript && transcript !== value) onChange(transcript);

  function handleMic() {
    if (listening) { stopListening(); }
    else           { setTranscript(''); onChange(''); startListening(); }
  }

  return (
    <div className="space-y-2">
      {/* Text area */}
      <div className="relative">
        <textarea
          className="w-full px-4 py-3.5 rounded-2xl text-base resize-none focus:outline-none transition-colors"
          style={{
            border: `2px solid ${listening ? '#1B4F9E' : '#E6E1DA'}`,
            background: '#FAFAF7',
            minHeight: '88px',
            lineHeight: '1.6',
          }}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={3}
        />
        {listening && (
          <span className="absolute bottom-3 left-4 text-xs font-semibold animate-pulse"
                style={{ color: '#C01E1C' }}>
            Listening…
          </span>
        )}
      </div>

      {/* Mic button — only shown if browser supports it */}
      {supported && (
        <button
          type="button"
          onClick={handleMic}
          className="flex items-center gap-2.5 px-5 rounded-2xl font-semibold text-sm transition-all active:scale-95"
          style={{
            height: '48px',
            background: listening ? '#C01E1C' : '#EBF2FC',
            color:      listening ? 'white'    : '#1B4F9E',
            border:     listening ? 'none'     : '2px solid #A1BEF2',
          }}
        >
          <span className="relative">
            {listening && <span className="listening-ring" />}
            {listening ? (
              <svg className="w-4 h-4 relative z-10" viewBox="0 0 16 16" fill="currentColor">
                <rect x="3" y="3" width="10" height="10" rx="2"/>
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
                <path d="M19 10v2a7 7 0 01-14 0v-2H3v2a9 9 0 008 8.94V23h2v-2.06A9 9 0 0021 12v-2h-2z"/>
              </svg>
            )}
          </span>
          {listening ? 'Stop recording' : '🎤  Speak your answer'}
        </button>
      )}
    </div>
  );
}
