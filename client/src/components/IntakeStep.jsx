import { useState } from 'react';
import { processIntake } from '../services/api';
import VoiceInput from './VoiceInput';
import StatusLine from './StatusLine';

const QUESTIONS = [
  {
    id: 'fee',
    question: 'Did you pay anyone a fee to get this job?',
    hint: 'e.g. paid an agent, broker, or recruiter',
    voicePrompt: 'Did you pay anyone a fee to get this job?',
  },
  {
    id: 'salary',
    question: 'Was your salary paid into a bank account, or in cash?',
    hint: 'e.g. bank transfer, WPS, or cash in hand',
    voicePrompt: 'Was your salary paid into a bank account or in cash?',
  },
  {
    id: 'exit',
    question: 'Did you resign, or were you let go?',
    hint: 'Use your own words — every detail helps',
    voicePrompt: 'Did you resign or were you let go? Tell us what happened.',
  },
];

export default function IntakeStep({ extracted, onIntakeComplete }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(['', '', '']);
  const [status, setStatus] = useState(null);
  const [statusDone, setStatusDone] = useState(false);
  const [error, setError] = useState(null);

  const q = QUESTIONS[step];
  const currentAnswer = answers[step];

  function setAnswer(val) {
    setAnswers((prev) => { const next = [...prev]; next[step] = val; return next; });
  }

  async function handleNext() {
    if (step < QUESTIONS.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    // All 3 answered — process
    setStatus('Understanding your situation…');
    setStatusDone(false);
    setError(null);
    try {
      const result = await processIntake(answers);
      setStatus('Got it');
      setStatusDone(true);
      setTimeout(() => onIntakeComplete(result, answers), 600);
    } catch (e) {
      setStatus(null);
      setError(e.message);
    }
  }

  const isLast = step === QUESTIONS.length - 1;
  const canContinue = currentAnswer.trim().length > 0;

  return (
    <div className="p-5 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Your situation</h1>
        <p className="text-gray-500 mt-1 text-base">Answer in your own words — voice or text.</p>
      </div>

      {/* Extracted summary reminder */}
      <div className="bg-gray-50 rounded-xl p-3 text-sm">
        <p className="text-gray-500 font-medium mb-1">From your contract:</p>
        <div className="flex flex-wrap gap-3">
          {extracted.basic_salary?.value && (
            <span className="text-gray-700">
              💰 {extracted.basic_salary.currency} {extracted.basic_salary.value}/mo
            </span>
          )}
          {extracted.start_date?.value && (
            <span className="text-gray-700">📅 Started {extracted.start_date.value}</span>
          )}
          {extracted.exit_reason_stated_in_letter?.value && (
            <span className="text-gray-700">📄 Letter says: <em>"{extracted.exit_reason_stated_in_letter.value}"</em></span>
          )}
        </div>
      </div>

      {/* Question progress */}
      <div className="flex gap-1">
        {QUESTIONS.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-brand-500' : i === step ? 'bg-brand-300' : 'bg-gray-200'}`} />
        ))}
      </div>

      {/* Current question */}
      <div className="card space-y-3">
        <p className="text-xs font-semibold text-brand-600 uppercase tracking-wide">
          Question {step + 1} of {QUESTIONS.length}
        </p>
        <p className="text-lg font-bold text-gray-900 leading-snug">{q.question}</p>
        <p className="text-sm text-gray-400">{q.hint}</p>
        <VoiceInput
          value={currentAnswer}
          onChange={setAnswer}
          placeholder={`Speak or type… (${q.hint})`}
        />
      </div>

      {/* Previous answers (collapsed) */}
      {step > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Previous answers</p>
          {QUESTIONS.slice(0, step).map((prev, i) => (
            <div key={i} className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-400 mb-0.5">{prev.question}</p>
              <p className="text-sm text-gray-700 italic">"{answers[i]}"</p>
            </div>
          ))}
        </div>
      )}

      <StatusLine text={status} done={statusDone} />
      {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl p-3">{error}</p>}

      <button className="btn-primary w-full" onClick={handleNext} disabled={!canContinue}>
        {isLast ? 'Analyse my eligibility →' : `Next question (${step + 2}/${QUESTIONS.length}) →`}
      </button>
    </div>
  );
}
