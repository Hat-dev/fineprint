import { useEffect, useState } from 'react';
import { detectJurisdiction } from '../services/api';
import StatusLine from './StatusLine';

const CORPUS_FLAG = { gulf_state: '🇦🇪' };

function EvidenceBullet({ text }) {
  return (
    <div className="flex items-start gap-3 py-3" style={{ borderBottom: '1px solid #F0EDE8' }}>
      <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
            style={{ background: '#D0EEE0' }}>
        <svg className="w-3 h-3 text-affirm-700" viewBox="0 0 12 10" fill="none">
          <path d="M1 5l3.5 3.5L11 1" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </span>
      <p className="text-sm leading-relaxed" style={{ color: '#1B1F2A' }}>{text}</p>
    </div>
  );
}

export default function DetectStep({ extracted, onDetected }) {
  const [status, setStatus]       = useState('Analysing jurisdiction markers…');
  const [statusDone, setStatusDone] = useState(false);
  const [jurisdiction, setJurisdiction] = useState(null);
  const [error, setError]         = useState(null);

  useEffect(() => {
    detectJurisdiction(extracted)
      .then(result => {
        setJurisdiction(result);
        setStatus(`Confirmed: ${result.country}`);
        setStatusDone(true);
      })
      .catch(e => { setStatus(null); setError(e.message); });
  }, []);

  const flag = jurisdiction ? (CORPUS_FLAG[jurisdiction.corpus_partition] || '🌍') : null;
  const pct  = jurisdiction ? Math.round((jurisdiction.confidence || 0) * 100) : 0;

  return (
    <div className="p-5 space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#1B1F2A' }}>Detecting your country</h1>
        <p className="mt-1 text-base" style={{ color: '#6B6860' }}>
          AI reads your contract to find which laws apply.
        </p>
      </div>

      <StatusLine text={status} done={statusDone} />
      {error && (
        <div className="p-4 rounded-2xl text-sm" style={{ background: '#FDE8E8', color: '#9C1917' }}>{error}</div>
      )}

      {jurisdiction && (
        <>
          {/* Country result card */}
          <div className="rounded-2xl p-6 text-center space-y-2"
               style={{ background: '#EBF2FC', border: '1px solid #A1BEF2' }}>
            <div className="text-5xl">{flag}</div>
            <p className="text-xl font-bold" style={{ color: '#0F2D5F' }}>{jurisdiction.country}</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-sm" style={{ color: '#2256B8' }}>
                {jurisdiction.sub_jurisdiction?.replace(/_/g, ' ')}
              </span>
              <span className="text-sm font-bold px-2.5 py-0.5 rounded-full"
                    style={{ background: '#1B4F9E', color: 'white' }}>
                {pct}% confidence
              </span>
            </div>
          </div>

          {/* Reasoning trace */}
          <div className="card">
            <p className="text-sm font-bold mb-1" style={{ color: '#1B1F2A' }}>
              How AI determined this
            </p>
            <div>
              {(jurisdiction.reasoning_trace || []).map((bullet, i) => (
                <EvidenceBullet key={i} text={bullet} />
              ))}
            </div>
          </div>

          {/* Corpus note */}
          <div className="flex items-center gap-2 px-1 text-xs" style={{ color: '#ADA8A0' }}>
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="currentColor">
              <path fillRule="evenodd" d="M2 4a2 2 0 012-2h5.586A2 2 0 0111 2.586L13.414 5A2 2 0 0114 6.414V14a2 2 0 01-2 2H4a2 2 0 01-2-2V4zm5 5a1 1 0 100 2h3a1 1 0 100-2H7zm0-3a1 1 0 000 2h3a1 1 0 100-2H7z" clipRule="evenodd"/>
            </svg>
            Rules from <strong className="text-warm-400 mx-0.5">{jurisdiction.corpus_partition}.json</strong>
            — swap file to cover any country
          </div>

          <button className="btn-primary" onClick={() => onDetected(jurisdiction)}>
            Confirm — these are my country's rules →
          </button>
        </>
      )}
    </div>
  );
}
