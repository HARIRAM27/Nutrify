import { Link } from 'react-router-dom';
import { Home, Compass } from 'lucide-react';

export function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div className="card" style={{ maxWidth: 460, textAlign: 'center', padding: 36 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            background: 'var(--color-accent)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
          }}
        >
          <Compass size={30} />
        </div>
        <h1 style={{ fontSize: '2.2rem', marginBottom: 8 }}>404</h1>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 10 }}>Page Not Found</h2>
        <p style={{ color: 'var(--color-muted)', marginBottom: 24 }}>
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          <Home size={17} />
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
