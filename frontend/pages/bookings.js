import { useState, useEffect } from 'react';
import { fetchWithAuth } from '../services/auth';
import DashboardLayout from '../components/layout/DashboardLayout';
import { withAuth } from '../utils/withAuth';
import styles from '../styles/Bookings.module.css';

function BookingsPage() {
  const [packages, setPackages] = useState([]);
  const [selectedPackage, setSelectedPackage] = useState('');
  const [appointmentDate, setAppointmentDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch packages
        const packagesRes = await fetchWithAuth('/api/packages');
        if (!packagesRes.ok) throw new Error('Failed to fetch packages');
        const packagesData = await packagesRes.json();
        if (!Array.isArray(packagesData.data)) {
          throw new Error('Invalid packages data received');
        }
        setPackages(packagesData.data);

        // Fetch existing bookings
        const bookingsRes = await fetchWithAuth('/api/bookings');
        if (!bookingsRes.ok) throw new Error('Failed to fetch bookings');
        const bookingsData = await bookingsRes.json();
        setBookings(bookingsData);
      } catch (error) {
        console.error('Error:', error);
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!selectedPackage || !appointmentDate) {
        throw new Error('Please fill in all required fields');
      }

      const selectedPkg = packages.find(p => p._id === selectedPackage);
      const booking = {
        packageId: selectedPackage,
        appointmentDate: new Date(appointmentDate).toISOString(),
        amount: selectedPkg.price,
        notes
      };

      const res = await fetchWithAuth('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking)
      });

      if (!res.ok) throw new Error('Failed to create booking');
      
      const newBooking = await res.json();
      setBookings([...bookings, newBooking]);
      
      // Reset form
      setSelectedPackage('');
      setAppointmentDate('');
      setNotes('');
    } catch (error) {
      console.error('Error creating booking:', error);
      setError(error.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="bookings-page app-fade-in">
        <div className="metal-card" style={{padding: '2rem', marginBottom: '2rem'}}>
          <h1 style={{
            fontSize: '2rem',
            marginBottom: '2rem'
          }}>Book a Test Package</h1>
          
          {error && (
            <div className="error-message" style={{color: 'red', marginBottom: '1rem'}}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="package">Select Package:</label>
              <select
                id="package"
                value={selectedPackage}
                onChange={(e) => setSelectedPackage(e.target.value)}
                required
              >
                <option value="">Choose a package...</option>
                {packages.map(pkg => (
                  <option key={pkg._id} value={pkg._id}>
                    {pkg.name} - ₹{pkg.price}
                  </option>
                ))}
              </select>
            </div>

            <div className={`form-group ${styles.dateTimeGroup}`}>
              <label htmlFor="date">Appointment Date & Time:</label>
              <div className={styles.dateTimePicker}>
                <input
                  id="date"
                  type="date"
                  value={appointmentDate.split('T')[0] || ''}
                  onChange={(e) => {
                    const newDate = e.target.value;
                    const currentTime = appointmentDate.split('T')[1] || '09:00';
                    setAppointmentDate(`${newDate}T${currentTime}`);
                  }}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  className={styles.dateInput}
                />
                <select
                  id="time"
                  value={appointmentDate.split('T')[1] || '09:00'}
                  onChange={(e) => {
                    const currentDate = appointmentDate.split('T')[0] || new Date().toISOString().split('T')[0];
                    setAppointmentDate(`${currentDate}T${e.target.value}`);
                  }}
                  required
                  className={styles.timeInput}
                >
                  {Array.from({ length: 20 }, (_, i) => {
                    const hour = Math.floor(i / 2) + 9; // Start from 9 AM
                    const minute = (i % 2) * 30; // 30-minute intervals
                    const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
                    return (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="notes">Additional Notes:</label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special requirements or conditions..."
              />
            </div>

            <button type="submit" className="primary-button">
              Book Appointment
            </button>
          </form>
        </div>

        <div className="metal-card" style={{padding: '2rem'}}>
          <h2 style={{marginBottom: '1rem'}}>Your Bookings</h2>
          {isLoading ? (
            <p>Loading bookings...</p>
          ) : bookings.length > 0 ? (
            <div className="bookings-list">
              {bookings.map(booking => (
                <div key={booking._id} className="booking-item metal-card" style={{padding: '1rem', marginBottom: '1rem'}}>
                  <h3>{booking.packageId.name}</h3>
                  <p>Date: {new Date(booking.appointmentDate).toLocaleString()}</p>
                  <p>Status: <span className={`status-${booking.status}`}>{booking.status}</span></p>
                  <p>Payment: <span className={`payment-${booking.paymentStatus}`}>{booking.paymentStatus}</span></p>
                  {booking.notes && <p>Notes: {booking.notes}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p>No bookings found</p>
          )}
        </div>
      </div>

      <style jsx>{`
        .form-group {
          margin-bottom: 1.5rem;
        }
        
        label {
          display: block;
          margin-bottom: 0.5rem;
        }
        
        select, input, textarea {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #ccc;
          border-radius: 4px;
        }
        
        textarea {
          height: 100px;
        }
        
        .status-pending { color: #f59e0b; }
        .status-confirmed { color: #10b981; }
        .status-cancelled { color: #ef4444; }
        .status-completed { color: #3b82f6; }
        
        .payment-pending { color: #f59e0b; }
        .payment-paid { color: #10b981; }
        .payment-refunded { color: #6b7280; }
      `}</style>
    </DashboardLayout>
  );
}

export default withAuth(BookingsPage);
