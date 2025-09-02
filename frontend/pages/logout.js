import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { logout } from '../services/auth';

export default function Logout(){
  const router = useRouter();
  useEffect(() => {
    logout(router);
  }, []);
  return <div style={{padding:24}}>Logging out...</div>
}
