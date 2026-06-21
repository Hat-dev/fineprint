import { useEffect, useState } from 'react';
import { detectJurisdiction } from '../services/api';
import StatusLine from './StatusLine';

const FLAG = {
  'gulf_state': '🇦🇪',
};

export default function DetectStep({ extracted, onDetected }) {
  const [status, setStatus] = useState('Checking jurisdiction…');
  const [statusDone, setStatusDone] = useState(false);
  const [jurisdiction, setJurisdiction] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function run() {
      try {
        const result = await detectJurisdiction(extracted);
        setJurisdiction(result);
        setStatus(`Jurisdiction confirmed: ${result.country}`);
        setStatusDone(true);
      } catch (e) {
        setStatus(null);
        setError(e.message);
      }
    }
    run();
  }, []);

  const flag = jurisdiction ? (FLAG[jurisdiction.corpus_partition] || '🌍') : null;

  return (
    <div className="p-5 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Detecting your country</h1>
        <p className="text-gray-500 mt-1 text-base">AI reads your contract to find which country's laws apply.</p>
      </div>

      <StatusLine text={status} done={statusDone} />
      {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl p-3">{error}</p>}

      {jurisdiction && (
        <>
          {/* Country result */}
          <div className="bg-brand-50 border border-brand-200 rounded-2xl p-5 text-center space-y-2">
            <div className="text-5xl">{flag}</div>
            <p className="text-xl font-bold text-brand-900">{jurisdiction.country}</p>
            <p className="text-sm text-brand-700 capitalize">
              {jurisdiction.sub_jurisdiction?.replace(/_/g, ' ')} •{' '}
              {Math.round((jurisdiction.confidence || 0) * 100)}% confidence
            </p>
          </div>

          {/* Reasoning trace */}
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">How AI determined this:</p>
            <div className="space-y-2">
              {(jurisdiction.reasoning_trace || []).map((bullet, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <span className="text-brand-500 font-bold mt-0.5 shrink-0">✓</span>
                  <p className="text-sm text-gray-700">{bullet}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-500">
            Rules loaded from: <strong className="text-gray-700">{jurisdiction.corpus_partition}.json</strong>
            <span className="ml-1 text-gray-400">(swap for any country)</span>
          </div>

          <button className="btn-primary w-full" onClick={() => onDetected(jurisdiction)}>
            Confirm — these are my country's rules →
          </button>
        </>
      )}
    </div>
  );
}
