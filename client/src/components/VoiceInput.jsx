import { useSpeechRecognition } from '../hooks/useSpeech';

export default function VoiceInput({ value, onChange, lang = 'en-US', placeholder = 'Type or speak your answer…' }) {
  const { transcript, setTranscript, listening, supported, startListening, stopListening } = useSpeechRecognition(lang);

  // Keep transcript in sync with parent
  if (transcript && transcript !== value) {
    onChange(transcript);
  }

  function handleMic() {
    if (listening) {
      stopListening();
    } else {
      setTranscript('');
      onChange('');
      startListening();
    }
  }

  return (
    <div className="relative">
      <textarea
        className="w-full border-2 border-gray-200 rounded-xl p-4 pr-14 text-base resize-none focus:outline-none focus:border-brand-500 transition-colors min-h-[80px]"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
      />
      {supported && (
        <button
          type="button"
          onClick={handleMic}
          className={`absolute right-3 top-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors shadow
            ${listening ? 'bg-red-500 text-white relative' : 'bg-brand-100 text-brand-700 hover:bg-brand-200'}`}
          title={listening ? 'Stop recording' : 'Speak your answer'}
        >
          {listening && <span className="listening-pulse" />}
          {listening ? (
            <svg className="w-4 h-4 relative z-10" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="2"/>
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
              <path d="M19 10v2a7 7 0 01-14 0v-2H3v2a9 9 0 008 8.94V23h2v-2.06A9 9 0 0021 12v-2h-2z"/>
            </svg>
          )}
        </button>
      )}
      {listening && (
        <div className="absolute bottom-3 left-4 text-xs text-red-500 font-medium animate-pulse">
          Listening…
        </div>
      )}
    </div>
  );
}
