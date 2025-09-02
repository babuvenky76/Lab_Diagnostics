import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

const menuItems = [
  {
    icon: '📊',
    label: 'Dashboard',
    path: '/dashboard'
  },
  {
    icon: '📦',
    label: 'Packages',
    path: '/packages'
  },
  {
    icon: '📄',
    label: 'Reports',
    path: '/reports'
  },
  {
    icon: '📊',
    label: 'Comparisons',
    path: '/comparisons'
  },
  {
    icon: '📅',
    label: 'Bookings',
    path: '/bookings'
  },
  {
    icon: '👤',
    label: 'Profile',
    path: '/profile'
  },
  {
    icon: '⭐',
    label: 'Feedback',
    path: '/feedback'
  }
];

export default function SideNav({ isOpen, onClose }) {
  const router = useRouter();
  
  return (
    <>
      <div className={`sidenav ${isOpen ? 'open' : ''}`}>
        <div className="nav-header">
          <h2>Lab Diagnostics</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <nav className="nav-menu">
          {menuItems.map((item) => (
            <Link 
              href={item.path} 
              key={item.path}
              className={`nav-item ${router.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      {isOpen && <div className="sidenav-overlay" onClick={onClose} />}

      <style jsx>{`
        .sidenav {
          position: fixed;
          top: 0;
          left: 0;
          height: 100vh;
          width: 280px;
          background: var(--metal-surface);
          border-right: 1px solid var(--metal-border);
          transform: translateX(-100%);
          transition: transform 0.3s ease;
          z-index: 1000;
          display: flex;
          flex-direction: column;
        }

        .sidenav.open {
          transform: translateX(0);
        }

        .nav-header {
          padding: 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--metal-border);
        }

        .nav-header h2 {
          margin: 0;
          font-size: 1.25rem;
          background: linear-gradient(135deg, #fff, #94a3b8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .close-button {
          background: none;
          border: none;
          color: var(--metal-text);
          font-size: 1.5rem;
          cursor: pointer;
          padding: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .nav-menu {
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          color: var(--metal-text);
          text-decoration: none;
          border-radius: 0.5rem;
          transition: all 0.2s ease;
        }

        .nav-item:hover {
          background: var(--metal-hover);
        }

        .nav-item.active {
          background: var(--metal-primary);
          color: white;
        }

        .nav-icon {
          font-size: 1.25rem;
        }

        .sidenav-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          z-index: 999;
        }

        @media (min-width: 768px) {
          .sidenav {
            transform: none;
            position: sticky;
          }

          .close-button {
            display: none;
          }

          .sidenav-overlay {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
