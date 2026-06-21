import { useState } from 'react';
import { processIntake } from '../services/api';
import VoiceInput from './VoiceInput';
import StatusLine from './StatusLine';

const QUESTIONS = [
  {
    id: 'fee',
    question: 'Did you pay anyone a fee to get this job?',
    hint: 'e.g. paid an agent, broker, or recruiter',
  },
  {
    id: 'salary',
    question: 'Was your salary paid into a bank account, or in cash?',
    hint: 'e.g. bank transfer, WPS, or cash in hand',
  },
  {
    id: 'exit',
    question: 'Did you resign, or were you let go?',
    hint: 'Use your own words — every detail matters',
  },
];

export default function IntakeStep({ extracted, presetAnswers, onIntakeComplete }) {
  const [step, setStep]       = useState(0);
  // Pre-fill from sample picker if provided; still fully editable
  const [answers, setAnswers] = useState(presetAnswers || ['', '', '']);
  const [status, setStatus] = useState(null);
  const [statusDone, setStatusDone] = useState(false);
  const [error, setError]   = useState(null);

  const q = QUESTIONS[step];
  const current = answers[step];

  function setAnswer(val) {
    setAnswers(prev => { const next = [...prev]; next[step] = val; return next; });
  }

  async function handleNext() {
    if (step < QUESTIONS.length - 1) { setStep(s => s + 1); return; }
    setStatus('Understanding your situation…');
    setStatusDone(false); setError(null);
    try {
      const result = await processIntake(answers);
      setStatus('Got it'); setStatusDone(true);
      setTimeout(() => onIntakeComplete(result), 600);
    } catch (e) {
      setStatus(null); setError(e.message);
    }
  }

  const isLast = step === QUESTIONS.length - 1;

  return (
    <div className="p-5 space-y-5">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#1B1F2A' }}>Your situation</h1>
        <p className="mt-1 text-base" style={{ color: '#6B6860' }}>
          Speak or type — your own words, no legal knowledge needed.
        </p>
      </div>

      {/* Pre-filled note */}
      {presetAnswers && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm"
             style={{ background: '#EBF2FC', border: '1px solid #CFDDF8' }}>
          <span>ℹ️</span>
          <span style={{ color: '#1B4F9E' }}>
            Answers pre-filled from the sample. Change any answer that doesn't match your situation.
          </span>
        </div>
      )}

      {/* Contract summary reminder */}
      <div className="card">
        <p className="field-label mb-2">From your contract</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {extracted.basic_salary?.value && (
            <span className="text-sm" style={{ color: '#1B1F2A' }}>
              <span style={{ color: '#6B6860' }}>Salary</span>{' '}
              <strong>{extracted.basic_salary.currency} {extracted.basic_salary.value}/mo</strong>
            </span>
          )}
          {extracted.start_date?.value && (
            <span className="text-sm" style={{ color: '#1B1F2A' }}>
              <span style={{ color: '#6B6860' }}>Started</span>{' '}
              <strong>{extracted.start_date.value}</strong>
            </span>
          )}
          {extracted.exit_reason_stated_in_letter?.value && (
            <span className="text-sm" style={{ color: '#1B1F2A' }}>
              <span style={{ color: '#6B6860' }}>Letter says</span>{' '}
              <em>"{extracted.exit_reason_stated_in_letter.value}"</em>
            </span>
          )}
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-2">
        {QUESTIONS.map((_, i) => (
          <div key={i} className="h-1.5 flex-1 rounded-full transition-colors"
               style={{ background: i < step ? '#1B4F9E' : i === step ? '#6E9AE9' : '#E6E1DA' }} />
        ))}
      </div>

      {/* Question card */}
      <div className="card space-y-4">
        <div>
          <p className="field-label mb-2" style={{ color: '#2256B8' }}>
            Question {step + 1} of {QUESTIONS.length}
          </p>
          <p className="text-xl font-bold leading-snug" style={{ color: '#1B1F2A' }}>
            {q.question}
          </p>
          <p className="text-sm mt-1" style={{ color: '#9C9890' }}>{q.hint}</p>
        </div>
        <VoiceInput
          value={current}
          onChange={setAnswer}
          placeholder={`Speak or type… (${q.hint})`}
        />
      </div>

      {/* Previous answers */}
      {step > 0 && (
        <div className="space-y-2">
          <p className="field-label">Previous answers</p>
          {QUESTIONS.slice(0, step).map((prev, i) => (
            <div key={i} className="px-4 py-3 rounded-2xl" style={{ background: '#F4F1EC' }}>
              <p className="text-xs mb-0.5" style={{ color: '#9C9890' }}>{prev.question}</p>
              <p className="text-sm font-medium" style={{ color: '#1B1F2A' }}>"{answers[i]}"</p>
            </div>
          ))}
        </div>
      )}

      <StatusLine text={status} done={statusDone} />
      {error && (
        <div className="p-4 rounded-2xl text-sm" style={{ background: '#FDE8E8', color: '#9C1917' }}>{error}</div>
      )}

      <button className="btn-primary" onClick={handleNext} disabled={!current.trim()}>
        {isLast ? 'Analyse my eligibility →' : `Next question →`}
      </button>
    </div>
  );
}
