import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { getUser, logout } from '../../services/auth';
import SideNav from './SideNav';

export default function DashboardLayout({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace('/login');
      return;
    }
    setUser(u);
  }, []);

  const handleLogout = () => {
    logout(router);
  };

  if (!user) return null;

  return (
    <div className="dashboard-layout">
      <SideNav isOpen={isOpen} onClose={() => setIsOpen(false)} />
      
      <main className="dashboard-main">
        <button 
          className="menu-button"
          onClick={() => setIsOpen(true)}
          aria-label="Toggle menu"
        >
          ☰
        </button>

        <div className="user-header">
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        </div>
        
        <div className="content">
          {children}
        </div>
      </main>

      <style jsx>{`
        .dashboard-layout {
          min-height: 100vh;
          display: flex;
        }

        .dashboard-main {
          flex: 1;
          padding: 1.5rem;
          background: var(--metal-background);
          position: relative;
        }

        .menu-button {
          position: fixed;
          top: 1rem;
          left: 1rem;
          z-index: 100;
          background: var(--metal-surface);
          border: 1px solid var(--metal-border);
          color: var(--metal-text);
          width: 40px;
          height: 40px;
          border-radius: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 1.5rem;
        }

        .user-header {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 2rem;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .user-name {
          color: var(--metal-text);
          font-weight: 500;
        }

        .logout-button {
          background: var(--metal-surface);
          border: 1px solid var(--metal-border);
          color: var(--metal-text);
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .logout-button:hover {
          background: var(--metal-hover);
        }

        .content {
          margin-top: 1rem;
        }

        @media (min-width: 768px) {
          .menu-button {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
