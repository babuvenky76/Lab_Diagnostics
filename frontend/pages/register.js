import { useState } from 'react';
import { register, login } from '../services/auth';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { withoutAuth } from '../utils/withAuth';

function Register(){
  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [phoneNumber,setPhoneNumber]=useState('');
  const [termsAccepted,setTermsAccepted]=useState(false);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const router = useRouter();


  const validate = () => {
    if (!name.trim()) return 'Name is required';
    if (!email.trim()) return 'Email is required';
    // simple email check
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return 'Enter a valid email';
    if (!phoneNumber.trim()) return 'Phone number is required';
    // simple phone number check (accepts numbers and optional + prefix)
    if (!/^\+?\d{10,}$/.test(phoneNumber)) return 'Enter a valid phone number';
    if (!termsAccepted) return 'You must accept the terms and conditions';
    if (password.length < 8) return 'Password must be at least 8 characters';
    return '';
  };

    const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate inputs
      const validationError = validate();
      if (validationError) {
        setError(validationError);
        setLoading(false);
        return;
      }

      // Register the user
      await register({
        name,
        email,
        password,
        phoneNumber,
        termsAccepted,
      });

      // After registration, log them in automatically
      await login(email, password);

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hero-bg app-fade-in" style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:24}}>
      <div className="metal-card" style={{width:'100%',maxWidth:520,padding:32}}>
        <h1 style={{margin:0,fontSize:'2rem',background:'linear-gradient(135deg, #fff, #94a3b8)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>
          Create your account
        </h1>
        <p style={{color:'var(--metal-text-secondary)',marginTop:12}}>
          Secure access for patients — start viewing your lab reports in minutes.
        </p>

        <form onSubmit={handleSubmit} style={{marginTop:32}} aria-live="polite">
          <div style={{marginBottom:20}}>
            <label className="metal-label">Full name</label>
            <input
              className="metal-input"
              value={name}
              onChange={e=>setName(e.target.value)}
              placeholder="Jane Doe"
              autoComplete="name"
            />
          </div>

          <div style={{marginBottom:20}}>
            <label className="metal-label">Email</label>
            <input
              className="metal-input"
              value={email}
              onChange={e=>setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              type="email"
            />
          </div>

          <div style={{marginBottom:20}}>
            <label className="metal-label">Phone number</label>
            <input
              className="metal-input"
              value={phoneNumber}
              onChange={e=>setPhoneNumber(e.target.value)}
              placeholder="+1234567890"
              autoComplete="tel"
              type="tel"
            />
          </div>

          <div style={{marginBottom:error ? 20 : 32}}>
            <label className="metal-label">
              Password <small style={{color:'var(--metal-text-secondary)',opacity:0.8}}>(min 8 characters)</small>
            </label>
            <input
              className="metal-input"
              value={password}
              onChange={e=>setPassword(e.target.value)}
              placeholder="••••••••"
              type="password"
              autoComplete="new-password"
            />
          </div>

          <div style={{marginBottom:error ? 20 : 32}}>
            <label className="metal-label-checkbox" style={{display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer'}}>
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={e => setTermsAccepted(e.target.checked)}
                className="metal-checkbox"
              />
              <span style={{color:'var(--metal-text-secondary)'}}>
                I accept the <Link href="/terms" style={{color: 'var(--metal-accent)'}}>terms and conditions</Link>
              </span>
            </label>
          </div>

          {error && (
            <div style={{
              marginBottom:32,
              color:'var(--metal-error)',
              background:'rgba(239,68,68,0.1)',
              padding:16,
              borderRadius:12,
              border:'1px solid rgba(239,68,68,0.2)'
            }}>
              {error}
            </div>
          )}

          <div className="stack" style={{justifyContent:'space-between',marginTop:8}}>
            <button
              type="submit"
              disabled={loading}
              className="metal-button primary"
              style={{minWidth:140}}
            >
              {loading ? 'Creating...' : 'Create account'}
            </button>
            <div style={{fontSize:'0.875rem',color:'var(--metal-text-secondary)'}}>
              Already have an account?{' '}
              <Link href="/login" legacyBehavior>
                <a style={{color:'var(--metal-primary)',textDecoration:'none'}}>Sign in</a>
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default withoutAuth(Register);
