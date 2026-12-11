export function Loader({ text = 'Loading data...' }) {
  return (
    <div className="loader-wrap" role="status" aria-live="polite">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  );
}

export function CardSkeleton({ count = 4 }) {
  return (
    <div className="foods-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="skeleton" style={{ height: 180, borderRadius: 0 }} />
          <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="skeleton" style={{ height: 20, width: '70%' }} />
            <div className="skeleton" style={{ height: 14, width: '45%' }} />
            <div className="skeleton" style={{ height: 48, width: '100%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default Loader;
