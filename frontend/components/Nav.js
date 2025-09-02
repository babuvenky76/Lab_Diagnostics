import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { getUser, logout } from '../services/auth';

export default function Nav(){
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  
  useEffect(() => {
    const currentUser = getUser();
    setUser(currentUser);
  }, []);

  const handleLogout = () => {
    logout(router);
    setUser(null);
  };

  const NavLink = ({ href, children, onClick }) => (
    <Link href={href} legacyBehavior>
      <a 
        onClick={onClick}
        style={{
          color: router.pathname === href ? '#033' : undefined, 
          textDecoration: router.pathname === href ? 'underline' : 'none',
          cursor: 'pointer'
        }}
      >
        {children}
      </a>
    </Link>
  );

  return (
    <nav style={{padding:'12px 0', borderBottom:'1px solid rgba(14,20,27,0.06)'}} className="container">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',alignItems:'center',gap:16}}>
          <Link href="/" legacyBehavior><a className="site-title" style={{fontWeight:700,fontSize:20}}>Diagnostic Lab</a></Link>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:16}}>
          <div style={{display:'none'}} className="mobile-toggle" onClick={()=>setOpen(!open)}>≡</div>
          <div style={{display:'flex',gap:12}}>
            {!user ? (
              <>
                <NavLink href="/register">Register</NavLink>
                <NavLink href="/login">Login</NavLink>
              </>
            ) : (
              <>
                <NavLink href="/dashboard">Dashboard</NavLink>
                <NavLink href="/bookings">Bookings</NavLink>
                <NavLink href="/reports">Reports</NavLink>
                <NavLink href="/profile">{user.name || 'Profile'}</NavLink>
                <NavLink href="#" onClick={handleLogout}>Logout</NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
