// Production uses Whisper-large-v3 server-side STT; browser Web Speech API is the MVP stand-in.
import { useState, useRef, useEffect } from 'react';

const SpeechRecognition =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

// --- Voice matching ---
// Returns the best available SpeechSynthesisVoice for a BCP47 tag, or null.
export function getBestVoice(bcp47) {
  if (!window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const lang    = bcp47.toLowerCase();
  const prefix  = lang.split('-')[0];
  return (
    voices.find(v => v.lang.toLowerCase() === lang)          // exact
    || voices.find(v => v.lang.toLowerCase().startsWith(lang.replace('-', '_'))) // dash vs underscore
    || voices.find(v => v.lang.toLowerCase().startsWith(prefix)) // prefix only
    || null
  );
}

// Speak text. onNoVoice() is called (instead of speaking) when no matching voice is found.
export function speak(text, bcp47 = 'en-US', rate = 0.9, onNoVoice = null) {
  if (!window.speechSynthesis || !text) return;
  window.speechSynthesis.cancel();

  // Voices may not be loaded yet on first call — try again after load
  function trySpeak() {
    const voice = getBestVoice(bcp47);
    if (!voice && bcp47 !== 'en-US') {
      if (onNoVoice) { onNoVoice(); return; }
      // Fall back to default voice
    }
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang  = bcp47;
    utt.rate  = rate;
    if (voice) utt.voice = voice;
    window.speechSynthesis.speak(utt);
  }

  if (window.speechSynthesis.getVoices().length) {
    trySpeak();
  } else {
    window.speechSynthesis.addEventListener('voiceschanged', trySpeak, { once: true });
  }
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel();
}

// --- Speech recognition hook ---
export function useSpeechRecognition(lang = 'en-US') {
  const [transcript, setTranscript] = useState('');
  const [listening, setListening]   = useState(false);
  const [supported]                 = useState(!!SpeechRecognition);
  const recRef = useRef(null);

  useEffect(() => () => recRef.current?.stop(), []);

  function startListening() {
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = e => {
      const text = Array.from(e.results).map(r => r[0].transcript).join('');
      setTranscript(text);
    };
    rec.onend   = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
    recRef.current = rec;
    setListening(true);
  }

  function stopListening() {
    recRef.current?.stop();
    setListening(false);
  }

  return { transcript, setTranscript, listening, supported, startListening, stopListening };
}
