import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="auth-main">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🔥</div>
        <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 32 }}>404</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 24 }}>
          This page got burned. Let's get you back.
        </p>
        <Link to="/" className="btn btn-primary">Back to Home →</Link>
      </div>
    </main>
  )
}
