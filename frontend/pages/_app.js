import { useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import '../styles/global.css';
import '../styles/packages.css';
import { getUser } from '../services/auth';
import ErrorBoundary from '../components/ErrorBoundary';

export default function App({ Component, pageProps }) {
  const router = useRouter();
  
  useEffect(()=>{
    // simple intro animation: add class to body
    document.body.classList.add('app-fade-in');
    // route guard: redirect logged-in users away from auth pages
    const user = getUser();
    const path = router.pathname;
    
    if (user && (path === '/login' || path === '/register')) {
      router.replace('/dashboard');
    }

    return () => {
      document.body.classList.remove('app-fade-in');
    };
  }, [router.pathname]);

  return (
    <>
      <Head>
        <title>Diagnostic Lab Patient Portal</title>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <ErrorBoundary>
        <Component {...pageProps} />
      </ErrorBoundary>
    </>
  );
}
