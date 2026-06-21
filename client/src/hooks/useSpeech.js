// Production uses Whisper-large-v3 server-side STT; browser Web Speech API is the MVP stand-in.
import { useState, useRef, useEffect } from 'react';

const SpeechRecognition =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

export function useSpeechRecognition(lang = 'en-US') {
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [supported] = useState(!!SpeechRecognition);
  const recRef = useRef(null);

  useEffect(() => () => recRef.current?.stop(), []);

  function startListening() {
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (e) => {
      const text = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join('');
      setTranscript(text);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.start();
    recRef.current = rec;
    setListening(true);
  }

  function stopListening() {
    recRef.current?.stop();
    setListening(false);
  }

  function reset() {
    setTranscript('');
  }

  return { transcript, setTranscript, listening, supported, startListening, stopListening, reset };
}

export function speak(text, lang = 'en-US', rate = 0.9) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = lang;
  utt.rate = rate;
  window.speechSynthesis.speak(utt);
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel();
}
