import { useState } from 'react';
import PhoneFrame from './components/PhoneFrame';
import Stepper from './components/Stepper';
import UploadStep from './components/UploadStep';
import DetectStep from './components/DetectStep';
import IntakeStep from './components/IntakeStep';
import ResultsStep from './components/ResultsStep';
import NextStepsStep from './components/NextStepsStep';

const STEPS = ['upload', 'detect', 'intake', 'results', 'next_steps'];

export default function App() {
  const [step, setStep] = useState('upload');
  const [lang, setLang] = useState('en');
  const [extracted, setExtracted] = useState(null);
  const [jurisdiction, setJurisdiction] = useState(null);
  const [intake, setIntake] = useState(null);
  const [cards, setCards] = useState(null);

  function restart() {
    setStep('upload');
    setExtracted(null);
    setJurisdiction(null);
    setIntake(null);
    setCards(null);
    window.scrollTo(0, 0);
  }

  function onExtracted(data) {
    setExtracted(data);
    setStep('detect');
  }

  function onDetected(data) {
    setJurisdiction(data);
    setStep('intake');
  }

  function onIntakeComplete(data) {
    setIntake(data);
    setStep('results');
  }

  function onResultsDone(cardData) {
    setCards(cardData);
    setStep('next_steps');
  }

  return (
    <PhoneFrame>
      {/* App header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-brand-700 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
            </svg>
          </div>
          <span className="font-bold text-gray-900 text-lg tracking-tight">Fineprint</span>
        </div>
        {/* Language toggle */}
        <button
          onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
          className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full text-sm font-semibold text-gray-700 transition-colors"
        >
          <span>{lang === 'en' ? '🇬🇧' : '🇮🇳'}</span>
          <span>{lang === 'en' ? 'EN' : 'हिंदी'}</span>
        </button>
      </div>

      <Stepper current={step} />

      {/* Persistent disclaimer banner */}
      <div className="bg-amber-50 border-b border-amber-100 px-5 py-2 text-xs text-amber-700 text-center font-medium">
        Fineprint explains and flags. It never files for you.
      </div>

      {/* Step views */}
      {step === 'upload' && (
        <UploadStep onExtracted={onExtracted} />
      )}
      {step === 'detect' && extracted && (
        <DetectStep extracted={extracted} onDetected={onDetected} />
      )}
      {step === 'intake' && extracted && jurisdiction && (
        <IntakeStep extracted={extracted} onIntakeComplete={onIntakeComplete} />
      )}
      {step === 'results' && extracted && intake && jurisdiction && (
        <ResultsStep
          extracted={extracted}
          intake={intake}
          jurisdiction={jurisdiction}
          lang={lang}
          onDone={(fetchedCards) => {
            setCards(fetchedCards);
            setStep('next_steps');
          }}
        />
      )}
      {step === 'next_steps' && (
        <NextStepsStep cards={cards} jurisdiction={jurisdiction} onRestart={restart} />
      )}
    </PhoneFrame>
  );
}
