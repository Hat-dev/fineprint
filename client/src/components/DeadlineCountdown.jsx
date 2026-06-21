export default function DeadlineCountdown({ deadline, large = false }) {
  if (!deadline) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days  = Math.ceil((new Date(deadline) - today) / 86400000);

  if (days < 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full"
            style={{ background: '#FDE8E8', color: '#9C1917' }}>
        ⚠ Deadline passed
      </span>
    );
  }
  if (days === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full animate-pulse"
            style={{ background: '#C01E1C', color: 'white' }}>
        ⚠ Due today
      </span>
    );
  }

  const urgent  = days <= 7;
  const warning = days <= 21;
  const bg    = urgent ? '#FDE8E8' : warning ? '#FEF3D6' : '#EDF8F2';
  const color = urgent ? '#9C1917' : warning ? '#9C6300'  : '#166A3C';

  return (
    <span className={`inline-flex items-center gap-1 font-bold rounded-full
                      ${large ? 'text-sm px-3 py-1.5' : 'text-xs px-2.5 py-1'}`}
          style={{ background: bg, color }}>
      ⏱ {days} day{days !== 1 ? 's' : ''} left
    </span>
  );
}
