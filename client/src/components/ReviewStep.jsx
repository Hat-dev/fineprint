import { useEffect, useState } from 'react';
import { detectJurisdiction } from '../services/api';
import StatusLine from './StatusLine';

const SUB_JURISDICTIONS = [
  { value: 'mainland',              label: 'Mainland' },
  { value: 'free_zone',             label: 'Free Zone' },
  { value: 'special_economic_zone', label: 'Special Economic Zone' },
  { value: 'unknown',               label: 'Unknown / Not stated' },
];

const CONTRACT_TYPES = [
  'Limited Duration', 'Unlimited Duration', 'Domestic Work Agreement',
  'Part-time', 'Temporary', 'Other',
];

function EditField({ label, lowConf, children }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <label className="field-label">{label}</label>
        {lowConf && (
          <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full"
                style={{ background: '#FEF3D6', color: '#9C6300' }}>
            {Math.round(lowConf * 100)}% sure — please check
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

const inputCls = (highlighted) =>
  `w-full px-4 py-3 rounded-xl text-base bg-white focus:outline-none transition-colors`;
const inputStyle = (highlighted) => ({
  border: `1.5px solid ${highlighted ? '#FDD896' : '#E6E1DA'}`,
  background: highlighted ? '#FFFBF0' : 'white',
});

export default function ReviewStep({ extracted, onReviewed }) {
  // ── editable extracted fields ──
  const [salary, setSalary]       = useState(extracted.basic_salary?.value?.toString() || '');
  const [currency, setCurrency]   = useState(extracted.basic_salary?.currency || 'AED');
  const [startDate, setStartDate] = useState(extracted.start_date?.value || '');
  const [contractType, setContractType] = useState(extracted.contract_type?.value || '');
  const [noticePeriod, setNoticePeriod] = useState(extracted.notice_period?.value || '');
  const [exitReason, setExitReason]     = useState(extracted.exit_reason_stated_in_letter?.value || '');
  const [jMarkers, setJMarkers]   = useState(
    Array.isArray(extracted.jurisdiction_markers?.value)
      ? extracted.jurisdiction_markers.value.join(', ')
      : (extracted.jurisdiction_markers?.value || '')
  );

  // ── jurisdiction (auto-detected, editable) ──
  const [country, setCountry]     = useState('');
  const [subJuris, setSubJuris]   = useState('mainland');
  const [corpus, setCorpus]       = useState('gulf_state');
  const [jurisStatus, setJurisStatus]   = useState('Detecting jurisdiction…');
  const [jurisStatusDone, setJurisStatusDone] = useState(false);
  const [jurisError, setJurisError] = useState(null);

  useEffect(() => {
    detectJurisdiction(extracted)
      .then(result => {
        setCountry(result.country || '');
        setSubJuris(result.sub_jurisdiction || 'mainland');
        setCorpus(result.corpus_partition || 'gulf_state');
        setJurisStatus(`Detected: ${result.country}`);
        setJurisStatusDone(true);
      })
      .catch(e => { setJurisStatus(null); setJurisError(e.message); });
  }, []);

  // Is a field low-confidence?
  function conf(field) {
    const v = extracted[field];
    return v?.confidence < 0.7 ? v.confidence : null;
  }

  function handleContinue() {
    // Build updated extracted object from edits
    const editedExtracted = {
      ...extracted,
      basic_salary: {
        value: parseFloat(salary) || null,
        currency,
        confidence: 1,
      },
      start_date: { value: startDate || null, confidence: 1 },
      contract_type: { value: contractType || null, confidence: 1 },
      notice_period: { value: noticePeriod || null, confidence: 1 },
      exit_reason_stated_in_letter: { value: exitReason || null, confidence: 1 },
      jurisdiction_markers: {
        value: jMarkers.split(',').map(s => s.trim()).filter(Boolean),
        confidence: 1,
      },
    };

    // Build updated jurisdiction object
    const editedJurisdiction = {
      country,
      sub_jurisdiction: subJuris,
      corpus_partition: corpus,
      confidence: 1,
      reasoning_trace: [`User-confirmed jurisdiction: ${country} (${subJuris})`],
      _user_edited: true,
    };

    onReviewed(editedExtracted, editedJurisdiction);
  }

  const canContinue = salary.trim() && startDate && country;

  return (
    <div className="p-5 space-y-6 pb-8">
      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#1B1F2A' }}>Check your details</h1>
        <p className="mt-1.5 text-base leading-relaxed" style={{ color: '#6B6860' }}>
          Check this is right before we look up your rights.
          You know your situation best — correct anything that looks wrong.
        </p>
      </div>

      {/* Extracted fields */}
      <div className="card space-y-5">
        <p className="text-sm font-bold" style={{ color: '#1B1F2A' }}>From your contract</p>

        {/* Salary + currency */}
        <div className="flex gap-3">
          <div className="flex-1">
            <EditField label="Basic salary (per month)" lowConf={conf('basic_salary')}>
              <input type="number" min="0" value={salary} onChange={e => setSalary(e.target.value)}
                     className={inputCls()} style={inputStyle(conf('basic_salary'))} placeholder="e.g. 2000"/>
            </EditField>
          </div>
          <div style={{ width: '90px' }}>
            <EditField label="Currency">
              <input type="text" value={currency} onChange={e => setCurrency(e.target.value)}
                     className={inputCls()} style={inputStyle(false)} placeholder="AED"/>
            </EditField>
          </div>
        </div>

        {/* Start date */}
        <EditField label="Start date" lowConf={conf('start_date')}>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                 className={inputCls()} style={inputStyle(conf('start_date'))}/>
        </EditField>

        {/* Contract type */}
        <EditField label="Contract type" lowConf={conf('contract_type')}>
          <select value={contractType} onChange={e => setContractType(e.target.value)}
                  className={inputCls()} style={{ ...inputStyle(conf('contract_type')), appearance: 'auto' }}>
            <option value="">— Select —</option>
            {CONTRACT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            {contractType && !CONTRACT_TYPES.includes(contractType) && (
              <option value={contractType}>{contractType}</option>
            )}
          </select>
        </EditField>

        {/* Notice period */}
        <EditField label="Notice period" lowConf={conf('notice_period')}>
          <input type="text" value={noticePeriod} onChange={e => setNoticePeriod(e.target.value)}
                 className={inputCls()} style={inputStyle(conf('notice_period'))} placeholder="e.g. 30 days"/>
        </EditField>

        {/* Exit reason in letter */}
        <EditField label="Exit reason stated in letter" lowConf={conf('exit_reason_stated_in_letter')}>
          <input type="text" value={exitReason} onChange={e => setExitReason(e.target.value)}
                 className={inputCls()} style={inputStyle(conf('exit_reason_stated_in_letter'))}
                 placeholder="e.g. Voluntary Resignation"/>
        </EditField>

        {/* Jurisdiction markers (read-mostly, editable for edge cases) */}
        <EditField label="Country/law markers found in document">
          <input type="text" value={jMarkers} onChange={e => setJMarkers(e.target.value)}
                 className={inputCls()} style={inputStyle(false)}
                 placeholder="e.g. AED, UAE Labour Law, Dubai"/>
          <p className="text-xs mt-1" style={{ color: '#ADA8A0' }}>
            Comma-separated. Used for jurisdiction detection.
          </p>
        </EditField>
      </div>

      {/* Jurisdiction */}
      <div className="card space-y-5">
        <div>
          <p className="text-sm font-bold" style={{ color: '#1B1F2A' }}>Which country's rules to use</p>
          <p className="text-sm mt-0.5" style={{ color: '#6B6860' }}>
            AI detected this from your document. Change it if wrong.
          </p>
        </div>

        <StatusLine text={jurisStatus} done={jurisStatusDone} />
        {jurisError && (
          <p className="text-sm p-3 rounded-xl" style={{ background: '#FDE8E8', color: '#9C1917' }}>
            Could not detect — please fill in manually: {jurisError}
          </p>
        )}

        <EditField label="Country">
          <input type="text" value={country} onChange={e => setCountry(e.target.value)}
                 className={inputCls()} style={inputStyle(!country)} placeholder="e.g. United Arab Emirates"/>
        </EditField>

        <EditField label="Employment area">
          <select value={subJuris} onChange={e => setSubJuris(e.target.value)}
                  className={inputCls()} style={{ ...inputStyle(false), appearance: 'auto' }}>
            {SUB_JURISDICTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </EditField>

        <div className="flex items-center gap-2 text-xs px-1" style={{ color: '#ADA8A0' }}>
          <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="currentColor">
            <path fillRule="evenodd" d="M2 4a2 2 0 012-2h4.586A2 2 0 0110 2.586L13.414 6A2 2 0 0114 7.414V14a2 2 0 01-2 2H4a2 2 0 01-2-2V4zm5 6a1 1 0 100 2h3a1 1 0 100-2H7zm0-3a1 1 0 000 2h3a1 1 0 100-2H7z" clipRule="evenodd"/>
          </svg>
          Rules loaded from: <strong className="ml-0.5" style={{ color: '#6B6860' }}>{corpus}.json</strong>
        </div>
      </div>

      {!canContinue && (
        <p className="text-sm text-center" style={{ color: '#9C9890' }}>
          Fill in salary, start date, and country to continue.
        </p>
      )}

      <button className="btn-primary" onClick={handleContinue} disabled={!canContinue}>
        This is right — check my rights →
      </button>
    </div>
  );
}
