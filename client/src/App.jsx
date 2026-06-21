import { useState } from 'react';
import { getLang } from './constants/languages';
import PhoneFrame from './components/PhoneFrame';
import Stepper from './components/Stepper';
import LanguagePicker from './components/LanguagePicker';
import UploadStep from './components/UploadStep';
import ReviewStep from './components/ReviewStep';
import IntakeStep from './components/IntakeStep';
import ResultsStep from './components/ResultsStep';
import NextStepsStep from './components/NextStepsStep';

export default function App() {
  const [step, setStep]                   = useState('upload');
  const [lang, setLang]                   = useState('en');
  const [extracted, setExtracted]         = useState(null);
  const [presetAnswers, setPresetAnswers] = useState(null); // from sample picker
  const [jurisdiction, setJurisdiction]   = useState(null);
  const [intake, setIntake]               = useState(null);
  const [cards, setCards]                 = useState(null);

  function restart() {
    setStep('upload');
    setExtracted(null);
    setPresetAnswers(null);
    setJurisdiction(null);
    setIntake(null);
    setCards(null);
  }

  const langObj = getLang(lang);
  const isRtl   = langObj?.rtl ?? false;

  return (
    <PhoneFrame>
      {/* ── App header ── */}
      <div className="sticky top-0 z-20 flex items-center justify-between px-5 py-4"
           style={{ background: '#153E80' }}
           dir="ltr">   {/* header always LTR */}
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
        <LanguagePicker currentCode={lang} onChange={setLang} />
      </div>

      {/* ── Stepper ── */}
      <Stepper current={step} />

      {/* ── Disclaimer ── */}
      <div className="px-4 py-2 text-center text-xs font-medium border-b"
           style={{ background: '#FFFBF0', color: '#9C6300', borderColor: '#FEF3D6' }}>
        Fineprint explains and flags. It never files for you.
      </div>

      {/* ── Step content — RTL wrapper for Arabic & Urdu ── */}
      <div className="fade-in" key={step} dir={isRtl ? 'rtl' : 'ltr'}>
        {step === 'upload' && (
          <UploadStep
            onExtracted={(data, sampleAnswers) => {
              setExtracted(data);
              setPresetAnswers(sampleAnswers || null);
              setStep('review');
            }}
          />
        )}
        {step === 'review' && extracted && (
          <ReviewStep
            extracted={extracted}
            onReviewed={(editedExtracted, editedJurisdiction) => {
              setExtracted(editedExtracted);
              setJurisdiction(editedJurisdiction);
              setStep('intake');
            }}
          />
        )}
        {step === 'intake' && extracted && jurisdiction && (
          <IntakeStep
            extracted={extracted}
            presetAnswers={presetAnswers}
            onIntakeComplete={data => { setIntake(data); setStep('results'); }}
          />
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
