export default function Tracker({ tracking }) {
  if (!tracking) return null;
  if (tracking.cancelled) {
    return <p className="banner">This order was cancelled.</p>;
  }
  return (
    <div className="tracker">
      {tracking.steps.map((s) => (
        <div key={s.key} className={'tstep' + (s.done ? ' done' : '') + (s.current ? ' current' : '')}>
          <i />
          <span>{s.label}</span>
        </div>
      ))}
      {tracking.tracking_id && <p className="note">AWB / tracking: {tracking.tracking_id}</p>}
      {tracking.tracking_note && <p className="note">{tracking.tracking_note}</p>}
    </div>
  );
}
