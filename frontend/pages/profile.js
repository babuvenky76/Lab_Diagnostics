import { useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { withAuth } from '../utils/withAuth';

const mockUserData = {
  name: 'John Doe',
  email: 'john.doe@example.com',
  phone: '+91 9876543210',
  gender: 'Male',
  dob: '1990-01-01',
  address: '123 Main St, Bangalore, Karnataka',
  bloodGroup: 'O+',
  emergencyContact: '+91 9876543211',
  bookingHistory: [
    {
      id: 1,
      testName: 'Complete Blood Count',
      date: '2025-08-28',
      status: 'completed',
      amount: 1999
    },
    {
      id: 2,
      testName: 'Lipid Profile',
      date: '2025-08-25',
      status: 'completed',
      amount: 2499
    }
  ]
};

function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState(mockUserData);

  const handleSave = () => {
    // TODO: API call to save user data
    setIsEditing(false);
  };

  const downloadHistory = () => {
    // TODO: Generate and download PDF
    alert('Downloading history as PDF...');
  };

  return (
    <DashboardLayout>
      <div className="profile-page app-fade-in">
        <header className="metal-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '2rem',
            background: 'linear-gradient(135deg, #fff, #94a3b8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0
          }}>
            Profile
          </h1>
          <p style={{ color: 'var(--metal-text-secondary)', marginTop: '0.5rem' }}>
            Manage your personal information and view booking history
          </p>
        </header>

        {/* Personal Information */}
        <div className="metal-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <div className="section-header">
            <h2>Personal Information</h2>
            <button
              className="metal-button"
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            >
              {isEditing ? 'Save Changes' : 'Edit Profile'}
            </button>
          </div>

          <div className="profile-grid">
            <div className="profile-field">
              <label className="metal-label">Full Name</label>
              <input
                type="text"
                className="metal-input"
                value={userData.name}
                onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                disabled={!isEditing}
              />
            </div>

            <div className="profile-field">
              <label className="metal-label">Email</label>
              <input
                type="email"
                className="metal-input"
                value={userData.email}
                onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                disabled={!isEditing}
              />
            </div>

            <div className="profile-field">
              <label className="metal-label">Phone</label>
              <input
                type="tel"
                className="metal-input"
                value={userData.phone}
                onChange={(e) => setUserData({ ...userData, phone: e.target.value })}
                disabled={!isEditing}
              />
            </div>

            <div className="profile-field">
              <label className="metal-label">Date of Birth</label>
              <input
                type="date"
                className="metal-input"
                value={userData.dob}
                onChange={(e) => setUserData({ ...userData, dob: e.target.value })}
                disabled={!isEditing}
              />
            </div>

            <div className="profile-field">
              <label className="metal-label">Gender</label>
              <select
                className="metal-select"
                value={userData.gender}
                onChange={(e) => setUserData({ ...userData, gender: e.target.value })}
                disabled={!isEditing}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="profile-field">
              <label className="metal-label">Blood Group</label>
              <input
                type="text"
                className="metal-input"
                value={userData.bloodGroup}
                onChange={(e) => setUserData({ ...userData, bloodGroup: e.target.value })}
                disabled={!isEditing}
              />
            </div>

            <div className="profile-field full-width">
              <label className="metal-label">Address</label>
              <textarea
                className="metal-input"
                value={userData.address}
                onChange={(e) => setUserData({ ...userData, address: e.target.value })}
                disabled={!isEditing}
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Booking History */}
        <div className="metal-card" style={{ padding: '1.5rem' }}>
          <div className="section-header">
            <h2>Booking History</h2>
            <button
              className="metal-button"
              onClick={downloadHistory}
            >
              Download History
            </button>
          </div>

          <div className="history-list">
            {userData.bookingHistory.map(booking => (
              <div key={booking.id} className="history-item">
                <div className="booking-info">
                  <h3>{booking.testName}</h3>
                  <span className={`status-badge ${booking.status}`}>
                    {booking.status}
                  </span>
                </div>
                <div className="booking-details">
                  <span>{new Date(booking.date).toLocaleDateString()}</span>
                  <span>₹{booking.amount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .section-header h2 {
          margin: 0;
          font-size: 1.5rem;
          background: linear-gradient(135deg, #fff, #94a3b8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .profile-grid {
          display: grid;
          gap: 1.5rem;
          grid-template-columns: 1fr;
        }

        .profile-field.full-width {
          grid-column: 1 / -1;
        }

        .metal-select {
          width: 100%;
          padding: 0.75rem;
          background: var(--metal-surface);
          border: 1px solid var(--metal-border);
          color: var(--metal-text);
          border-radius: 0.5rem;
        }

        .history-list {
          display: grid;
          gap: 1rem;
        }

        .history-item {
          padding: 1rem;
          border: 1px solid var(--metal-border);
          border-radius: 0.5rem;
          background: var(--metal-surface);
        }

        .booking-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .booking-info h3 {
          margin: 0;
          font-size: 1rem;
        }

        .booking-details {
          display: flex;
          justify-content: space-between;
          color: var(--metal-text-secondary);
          font-size: 0.875rem;
        }

        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 1rem;
          font-size: 0.75rem;
          text-transform: capitalize;
        }

        .status-badge.completed {
          background: var(--metal-success-bg);
          color: var(--metal-success);
        }

        @media (min-width: 768px) {
          .profile-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

export default withAuth(ProfilePage);
