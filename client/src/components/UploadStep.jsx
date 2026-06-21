import { useState, useRef } from 'react';
import { extractContract } from '../services/api';
import StatusLine from './StatusLine';

function checkQuality(file, img) {
  if (img.naturalWidth < 400 || img.naturalHeight < 400) {
    return 'Image is too small. Please take a clearer photo.';
  }
  if (file.size < 20 * 1024) {
    return 'Image may be too low quality. Try a clearer photo.';
  }
  return null;
}

async function svgToJpeg(svgUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 794;
      canvas.height = img.naturalHeight || 1123;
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

export default function UploadStep({ onExtracted }) {
  const [preview, setPreview] = useState(null);
  const [qualityWarning, setQualityWarning] = useState(null);
  const [status, setStatus] = useState(null);
  const [statusDone, setStatusDone] = useState(false);
  const [error, setError] = useState(null);
  const [lowConfidence, setLowConfidence] = useState([]);
  const [extracted, setExtracted] = useState(null);
  const [confirmed, setConfirmed] = useState({});
  const fileRef = useRef();

  async function runExtraction(base64, mediaType = 'image/jpeg') {
    setError(null);
    setStatus('Reading your contract with AI…');
    setStatusDone(false);
    try {
      const result = await extractContract(base64, mediaType);
      setStatus('Contract read successfully');
      setStatusDone(true);

      // Find low-confidence fields to surface
      const lowConf = Object.entries(result)
        .filter(([k, v]) => k !== 'raw_text_excerpt' && v?.confidence < 0.7 && v?.value !== null)
        .map(([k, v]) => ({ field: k, ...v }));
      setLowConfidence(lowConf);
      setExtracted(result);
    } catch (e) {
      setStatus(null);
      setError(`Could not read contract: ${e.message}`);
    }
  }

  async function handleFile(file) {
    if (!file) return;
    setQualityWarning(null);
    setExtracted(null);
    setLowConfidence([]);
    const url = URL.createObjectURL(file);
    setPreview(url);

    const img = new Image();
    img.onload = async () => {
      const warn = checkQuality(file, img);
      if (warn) { setQualityWarning(warn); return; }
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target.result.split(',')[1];
        const mt = file.type || 'image/jpeg';
        runExtraction(base64, mt);
      };
      reader.readAsDataURL(file);
    };
    img.src = url;
  }

  async function loadSample() {
    setQualityWarning(null);
    setExtracted(null);
    setLowConfidence([]);
    setPreview('/sample_contract.svg');
    try {
      const base64 = await svgToJpeg('/sample_contract.svg');
      runExtraction(base64, 'image/jpeg');
    } catch {
      // Fallback: send SVG directly
      const resp = await fetch('/sample_contract.svg');
      const text = await resp.text();
      const base64 = btoa(unescape(encodeURIComponent(text)));
      runExtraction(base64, 'image/svg+xml');
    }
  }

  function handleConfirmAndContinue() {
    const merged = { ...extracted };
    // Apply any user corrections to low-confidence fields
    Object.entries(confirmed).forEach(([field, value]) => {
      if (merged[field]) merged[field] = { ...merged[field], value, confidence: 1 };
    });
    onExtracted(merged);
  }

  const readyToContinue = extracted && !error;

  return (
    <div className="p-5 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Upload your contract</h1>
        <p className="text-gray-500 mt-1 text-base">Take a photo of your employment contract or termination letter.</p>
      </div>

      {/* Upload area */}
      <div
        onClick={() => fileRef.current?.click()}
        className="border-2 border-dashed border-brand-300 rounded-2xl p-6 text-center cursor-pointer hover:bg-brand-50 transition-colors"
      >
        {preview ? (
          <img src={preview} alt="Contract preview" className="max-h-40 mx-auto rounded-lg object-contain" />
        ) : (
          <>
            <div className="w-14 h-14 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-7 h-7 text-brand-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
            </div>
            <p className="font-semibold text-gray-700">Tap to take a photo or choose a file</p>
            <p className="text-sm text-gray-400 mt-1">JPG, PNG, PDF — good lighting, held flat</p>
          </>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />

      {qualityWarning && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-800 text-sm font-medium">
          ⚠️ {qualityWarning}
          <button className="underline ml-2 text-amber-700" onClick={() => { setQualityWarning(null); fileRef.current?.click(); }}>Try again</button>
        </div>
      )}

      {/* OR sample */}
      <div className="flex items-center gap-3">
        <div className="h-px bg-gray-200 flex-1" />
        <span className="text-sm text-gray-400">or</span>
        <div className="h-px bg-gray-200 flex-1" />
      </div>
      <button className="btn-secondary w-full" onClick={loadSample}>
        Use sample contract for demo
      </button>

      <StatusLine text={status} done={statusDone} />
      {error && <p className="text-red-600 text-sm bg-red-50 rounded-xl p-3">{error}</p>}

      {/* Low-confidence field confirmations */}
      {lowConfidence.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-700">
            Please confirm these fields — AI wasn't fully sure:
          </p>
          {lowConfidence.map(({ field, value, confidence }) => (
            <div key={field} className="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <label className="block text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">
                {field.replace(/_/g, ' ')} — {Math.round(confidence * 100)}% confident
              </label>
              <input
                className="w-full border border-amber-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-brand-500"
                defaultValue={typeof value === 'object' ? JSON.stringify(value) : value}
                onChange={(e) => setConfirmed((c) => ({ ...c, [field]: e.target.value }))}
              />
            </div>
          ))}
        </div>
      )}

      {/* Extracted summary */}
      {extracted && !error && (
        <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
          <p className="font-semibold text-gray-700 text-base">Extracted facts</p>
          {[
            ['Basic salary', extracted.basic_salary?.value ? `${extracted.basic_salary.currency} ${extracted.basic_salary.value}` : '—'],
            ['Start date', extracted.start_date?.value || '—'],
            ['Contract type', extracted.contract_type?.value || '—'],
            ['Notice period', extracted.notice_period?.value || '—'],
            ['Exit reason in letter', extracted.exit_reason_stated_in_letter?.value || '—'],
          ].map(([label, val]) => (
            <div key={label} className="flex justify-between gap-2">
              <span className="text-gray-500">{label}</span>
              <span className="font-medium text-gray-800 text-right">{val}</span>
            </div>
          ))}
        </div>
      )}

      {readyToContinue && (
        <button className="btn-primary w-full" onClick={handleConfirmAndContinue}>
          Looks right — continue →
        </button>
      )}
    </div>
  );
}
