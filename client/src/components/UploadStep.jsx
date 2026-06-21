import { useState, useRef } from 'react';
import { extractContract } from '../services/api';
import StatusLine from './StatusLine';

function checkQuality(file, img) {
  if (img.naturalWidth < 400 || img.naturalHeight < 400)
    return 'Image is too small or blurry. Please retake with better lighting.';
  if (file && file.size < 20 * 1024)
    return 'File may be too low quality. Try a clearer photo.';
  return null;
}

async function svgToJpeg(svgUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width  = img.naturalWidth  || 794;
      canvas.height = img.naturalHeight || 1200;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.92).split(',')[1]);
    };
    img.onerror = reject;
    img.src = svgUrl;
  });
}

function FactRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5"
         style={{ borderBottom: '1px solid #F0EDE8' }}>
      <span className="text-sm shrink-0" style={{ color: '#6B6860' }}>{label}</span>
      <span className="text-sm font-semibold text-right" style={{ color: '#1B1F2A' }}>{value}</span>
    </div>
  );
}

export default function UploadStep({ onExtracted }) {
  const [preview, setPreview]             = useState(null);
  const [qualityWarn, setQualityWarn]     = useState(null);
  const [status, setStatus]               = useState(null);
  const [statusDone, setStatusDone]       = useState(false);
  const [error, setError]                 = useState(null);
  const [extracted, setExtracted]         = useState(null);
  const [lowConf, setLowConf]             = useState([]);
  const [confirmed, setConfirmed]         = useState({});
  const fileRef = useRef();

  async function runExtraction(base64, mediaType = 'image/jpeg') {
    setError(null);
    setStatus('Reading your contract…');
    setStatusDone(false);
    try {
      const result = await extractContract(base64, mediaType);
      setStatus('Contract read successfully');
      setStatusDone(true);
      const low = Object.entries(result)
        .filter(([k, v]) => k !== 'raw_text_excerpt' && v?.confidence < 0.7 && v?.value !== null)
        .map(([k, v]) => ({ field: k, ...v }));
      setLowConf(low);
      setExtracted(result);
    } catch (e) {
      setStatus(null);
      setError(e.message);
    }
  }

  async function handleFile(file) {
    if (!file) return;
    setQualityWarn(null); setExtracted(null); setLowConf([]);
    const url = URL.createObjectURL(file);
    setPreview(url);
    const img = new Image();
    img.onload = async () => {
      const warn = checkQuality(file, img);
      if (warn) { setQualityWarn(warn); return; }
      const reader = new FileReader();
      reader.onload = e => runExtraction(e.target.result.split(',')[1], file.type || 'image/jpeg');
      reader.readAsDataURL(file);
    };
    img.src = url;
  }

  async function loadSample() {
    setQualityWarn(null); setExtracted(null); setLowConf([]);
    setPreview('/sample_contract.svg');
    try {
      const base64 = await svgToJpeg('/sample_contract.svg');
      runExtraction(base64, 'image/jpeg');
    } catch {
      const resp = await fetch('/sample_contract.svg');
      const text = await resp.text();
      runExtraction(btoa(unescape(encodeURIComponent(text))), 'image/svg+xml');
    }
  }

  function handleContinue() {
    const merged = { ...extracted };
    Object.entries(confirmed).forEach(([field, value]) => {
      if (merged[field]) merged[field] = { ...merged[field], value, confidence: 1 };
    });
    onExtracted(merged);
  }

  return (
    <div className="p-5 space-y-5">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#1B1F2A' }}>Upload your contract</h1>
        <p className="mt-1 text-base" style={{ color: '#6B6860' }}>
          Photo of your employment contract or termination letter.
        </p>
      </div>

      {/* Upload zone */}
      <div
        onClick={() => fileRef.current?.click()}
        className="flex flex-col items-center justify-center gap-3 py-8 px-5
                   rounded-2xl cursor-pointer transition-colors"
        style={{ border: '2px dashed #BDB8B0', background: preview ? '#FAFAF7' : '#FAFAF7' }}
      >
        {preview ? (
          <img src={preview} alt="Contract preview"
               className="max-h-36 w-auto rounded-xl object-contain shadow-sm" />
        ) : (
          <>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                 style={{ background: '#EBF2FC' }}>
              <svg className="w-7 h-7 text-trust-700" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <rect x="3" y="3" width="18" height="18" rx="3"/>
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/>
                <path d="M21 15l-5-5L5 21"/>
              </svg>
            </div>
            <div className="text-center">
              <p className="font-semibold" style={{ color: '#1B1F2A' }}>Tap to take a photo or choose file</p>
              <p className="text-sm mt-0.5" style={{ color: '#9C9890' }}>JPG · PNG · PDF — good lighting, held flat</p>
            </div>
          </>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*,application/pdf"
             className="hidden" onChange={e => handleFile(e.target.files[0])} />

      {qualityWarn && (
        <div className="flex items-start gap-3 p-4 rounded-2xl"
             style={{ background: '#FEF3D6', border: '1px solid #FDD896' }}>
          <span className="text-lg shrink-0">⚠️</span>
          <div>
            <p className="text-sm font-semibold" style={{ color: '#7A4D00' }}>{qualityWarn}</p>
            <button className="text-sm underline mt-1" style={{ color: '#9C6300' }}
                    onClick={() => { setQualityWarn(null); fileRef.current?.click(); }}>
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1" style={{ background: '#E6E1DA' }} />
        <span className="text-sm" style={{ color: '#ADA8A0' }}>or</span>
        <div className="h-px flex-1" style={{ background: '#E6E1DA' }} />
      </div>

      {/* Sample contract */}
      <button onClick={loadSample} className="btn-secondary">
        Use sample contract for demo
      </button>

      {/* Status + error */}
      <StatusLine text={status} done={statusDone} />
      {error && (
        <div className="p-4 rounded-2xl text-sm" style={{ background: '#FDE8E8', color: '#9C1917' }}>
          {error}
        </div>
      )}

      {/* Low-confidence confirmations */}
      {lowConf.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold" style={{ color: '#1B1F2A' }}>
            Please confirm — AI wasn't fully certain:
          </p>
          {lowConf.map(({ field, value, confidence }) => (
            <div key={field} className="p-4 rounded-2xl space-y-2"
                 style={{ background: '#FEF3D6', border: '1px solid #FDD896' }}>
              <p className="field-label" style={{ color: '#9C6300' }}>
                {field.replace(/_/g, ' ')} — {Math.round(confidence * 100)}% confident
              </p>
              <input
                className="w-full px-3 py-2 rounded-xl text-sm bg-white focus:outline-none"
                style={{ border: '1.5px solid #FDD896' }}
                defaultValue={typeof value === 'object' ? JSON.stringify(value) : value}
                onChange={e => setConfirmed(c => ({ ...c, [field]: e.target.value }))}
              />
            </div>
          ))}
        </div>
      )}

      {/* Extracted facts */}
      {extracted && !error && (
        <div className="card space-y-0">
          <p className="text-sm font-bold mb-1" style={{ color: '#1B1F2A' }}>Extracted from document</p>
          {[
            ['Basic salary',          extracted.basic_salary?.value
                                        ? `${extracted.basic_salary.currency} ${extracted.basic_salary.value}/month`
                                        : '—'],
            ['Start date',            extracted.start_date?.value || '—'],
            ['Contract type',         extracted.contract_type?.value || '—'],
            ['Notice period',         extracted.notice_period?.value || '—'],
            ['Exit reason in letter', extracted.exit_reason_stated_in_letter?.value || '—'],
          ].map(([label, val]) => <FactRow key={label} label={label} value={val} />)}
        </div>
      )}

      {extracted && !error && (
        <button className="btn-primary" onClick={handleContinue}>
          Looks right — continue →
        </button>
      )}
    </div>
  );
}
