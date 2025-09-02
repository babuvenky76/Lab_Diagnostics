import React from 'react';
import { useState, useEffect } from 'react';
import { fetchWithAuth, getUser } from '../../services/auth';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { formatDate, formatDateTime } from '../../utils/date';
import { withAuth } from '../../utils/withAuth';

const Dashboard = () => {
  const [stats, setStats] = useState({
    recentReports: [],
    recentBookings: [],
    stats: {
      totalReports: 0,
      totalBookings: 0
    },
    isLoading: true,
    error: null
  });

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const user = getUser();
        if (!user) {
          throw new Error('User not authenticated');
        }
        
        const res = await fetchWithAuth('/api/dashboard');
        if (!res.ok) {
          const error = await res.json();
          throw new Error(error.message || 'Failed to fetch dashboard data');
        }
        
        const data = await res.json();
        if (!data) {
          throw new Error('No data received from server');
        }
        
        setStats(s => ({ 
          ...s, 
          ...data, 
          isLoading: false,
          error: null 
        }));
      } catch (err) {
        console.error('Dashboard error:', err);
        setStats(s => ({ 
          ...s, 
          error: err.message || 'Failed to fetch dashboard data', 
          isLoading: false 
        }));
      }
    }
    fetchDashboardData();
  }, []);

  return (
    <DashboardLayout>
      <div className="dashboard app-fade-in">
        <header className="dashboard-header metal-card" style={{ padding: '2rem' }}>
          <h1 style={{
            fontSize: '2rem',
            background: 'linear-gradient(135deg, #fff, #94a3b8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0
          }}>
            Welcome back, {getUser()?.name}
          </h1>
        </header>

        <div className="dashboard-grid">
          {/* Quick Stats */}
          <section className="metal-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem' }}>Quick Stats</h3>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-value">{stats.stats?.totalReports || 0}</span>
                <span className="stat-label">Total Reports</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{stats.stats?.totalBookings || 0}</span>
                <span className="stat-label">Total Bookings</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{stats.stats?.pendingReviews || 0}</span>
                <span className="stat-label">Pending Reviews</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">{stats.stats?.upcomingTests || 0}</span>
                <span className="stat-label">Upcoming Tests</span>
              </div>
            </div>
          </section>

          {/* Recent Reports */}
          <section className="metal-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem' }}>Recent Reports</h3>
            <div className="reports-list">
              {stats.isLoading ? (
                <div className="loading">Loading reports...</div>
              ) : stats.error ? (
                <div className="error">{stats.error}</div>
              ) : stats.recentReports?.length ? (
                stats.recentReports.map(report => (
                  <div key={report._id} className="report-item">
                    <div className="report-icon">📄</div>
                    <div className="report-info">
                      <h4>{report.testName || 'Lab Report'}</h4>
                      <span>{formatDate(report.testDate)} ({report.status})</span>
                    </div>
                    <button className="metal-button" onClick={() => window.location.href = `/reports/${report._id}`}>View</button>
                  </div>
                ))
              ) : (
                <div className="empty">No recent reports found</div>
              )}
            </div>
          </section>

          {/* Upcoming Appointments */}
          <section className="metal-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem' }}>Upcoming Appointments</h3>
            <div className="appointments-list">
              {stats.isLoading ? (
                <div className="loading">Loading appointments...</div>
              ) : stats.error ? (
                <div className="error">{stats.error}</div>
              ) : stats.recentBookings?.length ? (
                stats.recentBookings.map(booking => (
                  <div key={booking._id} className="appointment-item">
                    <div className="appointment-icon">📅</div>
                    <div className="appointment-info">
                      <h4>Lab Test Appointment</h4>
                      <span>{formatDateTime(booking.appointmentDate)}</span>
                      <span className="status-badge">{booking.status}</span>
                    </div>
                    <button className="metal-button">Details</button>
                  </div>
                ))
              ) : (
                <div className="empty">No upcoming appointments</div>
              )}
            </div>
          </section>
        </div>
      </div>

      <style jsx>{`
        .dashboard {
          min-height: 100%;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
          margin-top: 1.5rem;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 1rem;
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 1rem;
          background: var(--metal-surface);
          border-radius: 12px;
        }
        
        .status-badge {
          font-size: 0.8rem;
          padding: 0.2rem 0.5rem;
          border-radius: 1rem;
          background: rgba(255, 255, 255, 0.1);
          margin-left: 0.5rem;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 600;
          background: linear-gradient(135deg, #fff, #94a3b8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .stat-label {
          color: var(--metal-text-secondary);
          font-size: 0.875rem;
          margin-top: 0.5rem;
        }

        .reports-list,
        .appointments-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .report-item,
        .appointment-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: var(--metal-surface);
          border-radius: 12px;
          transition: transform 0.2s;
        }

        .report-item:hover,
        .appointment-item:hover {
          transform: translateY(-2px);
        }

        .report-icon,
        .appointment-icon {
          font-size: 1.5rem;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--metal-surface);
          border-radius: 10px;
        }

        .report-info,
        .appointment-info {
          flex: 1;
        }

        .report-info h4,
        .appointment-info h4 {
          margin: 0;
          font-size: 1rem;
        }

        .report-info span,
        .appointment-info span {
          font-size: 0.875rem;
          color: var(--metal-text-secondary);
        }

        .loading,
        .error,
        .empty {
          padding: 2rem;
          text-align: center;
          color: var(--metal-text-secondary);
          background: var(--metal-surface);
          border-radius: 12px;
        }

        .error {
          color: var(--metal-error);
        }

        @media (max-width: 768px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
          }
          .stats-grid {
            grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
          }
        }
      `}</style>
    </DashboardLayout>
  );
};

// Export the wrapped component
export default withAuth(Dashboard);
