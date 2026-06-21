import { useState, useRef, useEffect } from 'react';
import { extractContract, getSamples } from '../services/api';
import StatusLine from './StatusLine';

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

function checkQuality(file, img) {
  if (img.naturalWidth < 400 || img.naturalHeight < 400)
    return 'Image is too small. Please retake with better lighting.';
  if (file && file.size < 20 * 1024)
    return 'File may be too low quality. Try a clearer photo.';
  return null;
}

export default function UploadStep({ onExtracted }) {
  const [preview, setPreview]         = useState(null);
  const [qualityWarn, setQualityWarn] = useState(null);
  const [status, setStatus]           = useState(null);
  const [statusDone, setStatusDone]   = useState(false);
  const [error, setError]             = useState(null);
  const [samples, setSamples]         = useState([]);
  const [activeSample, setActiveSample] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    getSamples().then(setSamples).catch(() => {});
  }, []);

  async function runExtraction(base64, mediaType, presetIntakeAnswers = null) {
    setError(null);
    setStatus('Reading your contract…');
    setStatusDone(false);
    try {
      const result = await extractContract(base64, mediaType);
      setStatus('Contract read');
      setStatusDone(true);
      // Pass preset intake answers alongside extracted data
      onExtracted(result, presetIntakeAnswers);
    } catch (e) {
      setStatus(null);
      setError(e.message);
    }
  }

  async function handleFile(file) {
    if (!file) return;
    setQualityWarn(null); setActiveSample(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    const img = new Image();
    img.onload = async () => {
      const warn = checkQuality(file, img);
      if (warn) { setQualityWarn(warn); return; }
      const reader = new FileReader();
      reader.onload = e =>
        runExtraction(e.target.result.split(',')[1], file.type || 'image/jpeg');
      reader.readAsDataURL(file);
    };
    img.src = url;
  }

  async function loadSample(sample) {
    setQualityWarn(null); setActiveSample(sample.id);
    setPreview(sample.contractFile);
    const url = sample.contractFile;
    try {
      let base64, mediaType;
      if (url.endsWith('.svg')) {
        base64 = await svgToJpeg(url);
        mediaType = 'image/jpeg';
      } else {
        const resp = await fetch(url);
        const blob = await resp.blob();
        base64 = await new Promise(res => {
          const r = new FileReader();
          r.onload = e => res(e.target.result.split(',')[1]);
          r.readAsDataURL(blob);
        });
        mediaType = blob.type || 'image/jpeg';
      }
      runExtraction(base64, mediaType, sample.intakeAnswers);
    } catch (e) {
      setError(`Could not load sample: ${e.message}`);
    }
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
        className="flex flex-col items-center justify-center gap-3 py-7 px-5 rounded-2xl cursor-pointer transition-colors"
        style={{ border: '2px dashed #BDB8B0', background: '#FAFAF7' }}
      >
        {preview ? (
          <img src={preview} alt="Contract preview"
               className="max-h-32 w-auto rounded-xl object-contain shadow-sm" />
        ) : (
          <>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                 style={{ background: '#EBF2FC' }}>
              <svg className="w-7 h-7 text-trust-700" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                <circle cx="12" cy="13" r="4"/>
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

      <StatusLine text={status} done={statusDone} />
      {error && (
        <div className="p-4 rounded-2xl text-sm" style={{ background: '#FDE8E8', color: '#9C1917' }}>{error}</div>
      )}

      {/* ── Sample picker ── */}
      {samples.length > 0 && (
        <>
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: '#E6E1DA' }} />
            <span className="text-sm" style={{ color: '#ADA8A0' }}>or try a sample story</span>
            <div className="h-px flex-1" style={{ background: '#E6E1DA' }} />
          </div>

          <div className="space-y-3">
            {samples.map(sample => (
              <button
                key={sample.id}
                onClick={() => loadSample(sample)}
                className="w-full text-left px-4 py-4 rounded-2xl transition-all active:scale-[0.98]"
                style={{
                  background: activeSample === sample.id ? '#EBF2FC' : '#FAFAF7',
                  border: `1.5px solid ${activeSample === sample.id ? '#1B4F9E' : '#E6E1DA'}`,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm" style={{ color: '#1B1F2A' }}>{sample.label}</p>
                    <p className="text-sm mt-0.5" style={{ color: '#6B6860' }}>{sample.description}</p>
                  </div>
                  {activeSample === sample.id && (
                    <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                          style={{ background: '#1B4F9E' }}>
                      <svg className="w-3 h-3 text-white" viewBox="0 0 12 10" fill="none">
                        <path d="M1 5l3.5 3.5L11 1" stroke="white" strokeWidth="1.8"
                              strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(sample.tags || []).map(tag => (
                    <span key={tag} className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: '#EDE8E1', color: '#6B6860' }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
