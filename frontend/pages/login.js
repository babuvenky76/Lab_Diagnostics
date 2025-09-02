import { useState } from 'react';
import { login } from '../services/auth';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { withoutAuth } from '../utils/withAuth';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Form validation
    if (!email && !password) {
      setError('Please enter your email and password');
      return;
    }
    if (!email) {
      setError('Please enter your email');
      return;
    }
    if (!password) {
      setError('Please enter your password');
      return;
    }
    
    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    
    try {
      await login(email, password);
      router.replace('/dashboard');
    } catch (err) {
      // Handle different types of errors
      if (err.response?.status === 401) {
        setError('Invalid email or password');
      } else if (err.response?.status === 403) {
        setError('Your account has been locked. Please contact support.');
      } else if (err.message === 'Network Error') {
        setError('Unable to connect to the server. Please check your internet connection.');
      } else {
        setError(err.message || 'An error occurred while signing in. Please try again.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="hero-bg app-fade-in" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="metal-card" style={{ width: '100%', maxWidth: 460, padding: 32 }}>
        <h1 style={{ margin: 0, fontSize: '2rem', background: 'linear-gradient(135deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Welcome back
        </h1>
        
        <p style={{ color: 'var(--metal-text-secondary)', marginTop: 12 }}>
          Sign in to access your lab reports and manage appointments.
        </p>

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
              autoComplete="email"
            />
          </div>

          <div style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <label htmlFor="password" style={{ color: 'var(--metal-text-primary)' }}>
                Password
              </label>
              <Link href="/reset-password" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontSize: '0.9em' }}>
                Forgot Password?
              </Link>
            </div>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', borderRadius: 6, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.1)' }}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div style={{ color: 'var(--error-color)', marginTop: 16, background: 'rgba(239,68,68,0.1)', padding: 16, borderRadius: 12, border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </div>
          )}

                    <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: 'var(--primary-color)',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              marginBottom: '10px'
            }}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <span style={{ color: 'var(--metal-text-secondary)' }}>New here? </span>
          <Link href="/register" style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default withoutAuth(Login);
