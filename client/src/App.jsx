import { useState } from 'react';
import PhoneFrame from './components/PhoneFrame';
import Stepper from './components/Stepper';
import UploadStep from './components/UploadStep';
import DetectStep from './components/DetectStep';
import IntakeStep from './components/IntakeStep';
import ResultsStep from './components/ResultsStep';
import NextStepsStep from './components/NextStepsStep';

export default function App() {
  const [step, setStep]           = useState('upload');
  const [lang, setLang]           = useState('en');
  const [extracted, setExtracted] = useState(null);
  const [jurisdiction, setJurisdiction] = useState(null);
  const [intake, setIntake]       = useState(null);
  const [cards, setCards]         = useState(null);

  function restart() {
    setStep('upload');
    setExtracted(null);
    setJurisdiction(null);
    setIntake(null);
    setCards(null);
  }

  return (
    <PhoneFrame>
      {/* ── App header ── */}
      <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-4"
           style={{ background: '#153E80' }}>
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
               style={{ background: 'rgba(255,255,255,0.15)' }}>
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
            </svg>
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-tight tracking-tight">Fineprint</p>
            <p className="text-xs leading-none" style={{ color: 'rgba(255,255,255,0.55)' }}>Know your rights</p>
          </div>
        </div>

        {/* Language toggle */}
        <button
          onClick={() => setLang(l => l === 'en' ? 'hi' : 'en')}
          className="flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-xl transition-colors"
          style={{ background: 'rgba(255,255,255,0.12)', color: 'white' }}
        >
          <span className="text-base">{lang === 'en' ? '🇬🇧' : '🇮🇳'}</span>
          <span>{lang === 'en' ? 'EN' : 'हि'}</span>
        </button>
      </div>

      {/* ── Stepper ── */}
      <Stepper current={step} />

      {/* ── Disclaimer banner ── */}
      <div className="px-4 py-2 text-center text-xs font-medium border-b"
           style={{ background: '#FFFBF0', color: '#9C6300', borderColor: '#FEF3D6' }}>
        Fineprint explains and flags. It never files for you.
      </div>

      {/* ── Steps ── */}
      <div className="fade-in" key={step}>
        {step === 'upload' && (
          <UploadStep onExtracted={data => { setExtracted(data); setStep('detect'); }} />
        )}
        {step === 'detect' && extracted && (
          <DetectStep extracted={extracted} onDetected={data => { setJurisdiction(data); setStep('intake'); }} />
        )}
        {step === 'intake' && extracted && jurisdiction && (
          <IntakeStep extracted={extracted} onIntakeComplete={data => { setIntake(data); setStep('results'); }} />
        )}
        {step === 'results' && extracted && intake && jurisdiction && (
          <ResultsStep
            extracted={extracted} intake={intake} jurisdiction={jurisdiction} lang={lang}
            onDone={fetchedCards => { setCards(fetchedCards); setStep('next_steps'); }}
          />
        )}
        {step === 'next_steps' && (
          <NextStepsStep cards={cards} jurisdiction={jurisdiction} onRestart={restart} />
        )}
      </div>
    </PhoneFrame>
  );
}
