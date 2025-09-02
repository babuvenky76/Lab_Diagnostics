import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Nav from '../components/Nav';
import { getUser } from '../services/auth';

function Home() {
  const router = useRouter();
  
  useEffect(() => {
    const user = getUser();
    if (user) {
      router.replace('/dashboard');
    }
  }, []);
  return (
    <div className="hero-bg app-fade-in" style={{minHeight:'100vh', display:'flex', flexDirection:'column'}}>
      <header className="metal-card" style={{background:'var(--metal-surface)', backdropFilter:'blur(12px)', position:'sticky', top:0, zIndex:10}}>
        <Nav />
      </header>

      <main className="container" style={{flex:'1 0 auto', padding:'48px 0'}}>
        <section className="stack" style={{alignItems:'flex-start'}}>
          <div style={{flex:1}}>
            <h1 style={{fontSize:'2.5rem', marginTop:0, background:'linear-gradient(135deg, #fff, #94a3b8)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'}}>
              Your Lab Reports, Reimagined
            </h1>
            <p style={{color:'var(--metal-text-secondary)', lineHeight:1.7, maxWidth:560, fontSize:'1.125rem'}}>
              Access test results, download PDFs, and manage appointments in one secure portal. Built for patients and clinicians with privacy at its core.
            </p>
            <div className="hero-cta" style={{marginTop:32, display:'flex', gap:16}}>
              <Link href="/register" legacyBehavior>
                <a className="metal-button primary" style={{textDecoration:'none'}}>
                  Create an account
                </a>
              </Link>
              <Link href="/login" legacyBehavior>
                <a className="metal-button" style={{textDecoration:'none'}}>
                  Sign in
                </a>
              </Link>
            </div>
          </div>

          <aside style={{flex:'0 0 400px'}}>
            <div className="metal-card" style={{padding:28}}>
              <h3 style={{margin:0, fontSize:'1.25rem', background:'linear-gradient(135deg, #fff, #94a3b8)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'}}>
                Smart Report Viewer
              </h3>
              <p style={{color:'var(--metal-text-secondary)', fontSize:'0.875rem', marginTop:12}}>
                Experience seamless PDF report previews with our modern interface.
              </p>
              <div style={{marginTop:24}}>
                <div style={{display:'flex', gap:12, marginBottom:12, alignItems:'center'}}>
                  <div style={{width:32, height:32, background:'var(--metal-surface)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center'}}>
                    <div style={{width:8, height:8, background:'#34d399', borderRadius:'50%'}} />
                  </div>
                  <span>Instant report access</span>
                </div>
                <div style={{display:'flex', gap:12, marginBottom:12, alignItems:'center'}}>
                  <div style={{width:32, height:32, background:'var(--metal-surface)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center'}}>
                    <div style={{width:8, height:8, background:'#60a5fa', borderRadius:'50%'}} />
                  </div>
                  <span>End-to-end encryption</span>
                </div>
                <div style={{display:'flex', gap:12, alignItems:'center'}}>
                  <div style={{width:32, height:32, background:'var(--metal-surface)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center'}}>
                    <div style={{width:8, height:8, background:'#f472b6', borderRadius:'50%'}} />
                  </div>
                  <span>Share with providers</span>
                </div>
              </div>
            </div>
          </aside>
        </section>

        <section className="metal-card" style={{marginTop:48, padding:32}}>
          <h3 style={{fontSize:'1.25rem', margin:0, marginBottom:24, background:'linear-gradient(135deg, #fff, #94a3b8)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'}}>
            How it works
          </h3>
          <div className="stack" style={{gap:32}}>
            {[
              { title: 'Register', desc: 'Create your secure account in seconds' },
              { title: 'Authenticate', desc: 'Sign in to view your dashboard' },
              { title: 'Access', desc: 'Download or share reports instantly' }
            ].map((step, i) => (
              <div key={i} style={{flex:1}}>
                <div style={{fontSize:'0.875rem', color:'var(--metal-primary)', marginBottom:8}}>Step {i + 1}</div>
                <h4 style={{margin:0, marginBottom:8}}>{step.title}</h4>
                <p style={{margin:0, color:'var(--metal-text-secondary)', fontSize:'0.875rem'}}>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="metal-card" style={{marginTop:48, padding:32}}>
          <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:16}}>
            <div style={{width:40, height:40, background:'var(--metal-surface)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center'}}>
              <div style={{width:10, height:10, background:'var(--metal-primary)', borderRadius:'50%'}} />
            </div>
            <h3 style={{margin:0, background:'linear-gradient(135deg, #fff, #94a3b8)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'}}>
              Privacy & Security
            </h3>
          </div>
          <p style={{margin:0, color:'var(--metal-text-secondary)', lineHeight:1.6}}>
            Your data security is our priority. We use industry-standard encryption, short-lived access tokens, and rotating refresh tokens to keep your information safe.
          </p>
        </section>
      </main>

      <footer style={{padding:32, textAlign:'center', color:'var(--metal-text-secondary)', borderTop:'1px solid var(--metal-border)'}}>
        © {new Date().getFullYear()} Diagnostic Lab — Designed for modern healthcare
      </footer>
    </div>
  );
}

export default Home;
