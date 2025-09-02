import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { getUser, validateToken } from '../services/auth';

// HOC to protect routes that require authentication
export function withAuth(WrappedComponent) {
  return function ProtectedRoute(props) {
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [isValidating, setIsValidating] = useState(true);
    
    useEffect(() => {
      let mounted = true;
      
      const validateAuth = async () => {
        try {
          const user = getUser();
          if (!user) {
            if (mounted) {
              setIsValidating(false);
              router.replace('/login');
            }
            return;
          }

          // Validate token on each route change
          const isValid = await validateToken();
          if (!isValid) {
            if (mounted) {
              setIsValidating(false);
              router.replace('/login');
            }
            return;
          }

          if (mounted) {
            setIsAuthorized(true);
            setIsValidating(false);
          }
        } catch (error) {
          console.error('Auth validation error:', error);
          if (mounted) {
            setIsValidating(false);
            router.replace('/login');
          }
        }
      };

      validateAuth();
      
      return () => {
        mounted = false;
      };
    }, []); // Only run on mount

    // Show loading state while validating
    if (isValidating) {
      return (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '100vh',
          background: 'var(--metal-background)'
        }}>
          <div style={{ color: 'var(--metal-text)' }}>Loading...</div>
        </div>
      );
    }

    // Only render component if authorized
    return isAuthorized ? <WrappedComponent {...props} /> : null;
  };
}

// HOC to redirect authenticated users away from auth pages (login/register)
export function withoutAuth(WrappedComponent) {
  return function PublicRoute(props) {
    const router = useRouter();
    
    useEffect(() => {
      const user = getUser();
      if (user) {
        router.replace('/dashboard');
      }
    }, []);

    return <WrappedComponent {...props} />;
  };
}
