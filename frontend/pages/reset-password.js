import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { withoutAuth } from '../utils/withAuth';

function ResetPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email) {
      setError('Email is required');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({ message: 'Failed to send reset link' }));
        setError(body.message || 'Failed to send reset link');
        setLoading(false);
        return;
      }
      setSent(true);
    } catch (err) {
      setError(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-bg app-fade-in" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="metal-card" style={{ width: '100%', maxWidth: 460, padding: 32 }}>
        <h1 style={{ margin: 0, fontSize: '2rem', background: 'linear-gradient(135deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Reset Password
        </h1>
        <p style={{ color: 'var(--metal-text-secondary)', marginTop: 12 }}>
          {sent ? 'Check your email for password reset instructions.' : 'Enter your email to receive a password reset link.'}
        </p>

        {!sent && (
          <form onSubmit={onSubmit} style={{ marginTop: 24 }}>
            <div>
              <label htmlFor="email" style={{ display: 'block', marginBottom: 8, color: 'var(--metal-text-primary)' }}>
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', padding: '8px 12px', borderRadius: 6, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.1)' }}
                placeholder="you@example.com"
              />
            </div>

            {error && <div style={{ color: 'var(--error-color)', marginTop: 16 }}>{error}</div>}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: 6,
                background: 'var(--primary-color)',
                color: '#fff',
                border: 'none',
                marginTop: 24,
                cursor: loading ? 'wait' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <Link href="/login" style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default withoutAuth(ResetPassword);
