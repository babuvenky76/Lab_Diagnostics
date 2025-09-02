import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '../components/layout/DashboardLayout';
import { withAuth } from '../utils/withAuth';
import { fetchWithAuth } from '../services/auth';
import styles from '../styles/ReportsNew.module.css';

function ReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetchWithAuth('/api/reports');
        if (!response.ok) {
          throw new Error('Failed to fetch reports');
        }
        const data = await response.json();
        if (!data || data.length === 0) {
          setError('No test reports available');
          setReports([]);
          return;
        }
        setReports(data);
      } catch (error) {
        console.error('Error fetching reports:', error);
        setError(error.message);
        setReports([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReports();
  }, []);

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.testName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.bookingId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || report.category === selectedCategory;
    const matchesDate = !dateRange.start || !dateRange.end || 
                       (report.date >= dateRange.start && report.date <= dateRange.end);
    return matchesSearch && matchesCategory && matchesDate;
  });

  return (
    <DashboardLayout>
      <div className={styles.container}>
        {isLoading ? (
          <div className={styles.message}>Loading reports...</div>
        ) : error ? (
          <div className={`${styles.message} ${styles.error}`}>{error}</div>
        ) : reports.length === 0 ? (
          <div className={`${styles.message} ${styles.noData}`}>
            <h2>No Test Reports Available</h2>
            <p>Your test reports will appear here once they are ready.</p>
          </div>
        ) : (
          <>
            <div className={styles.pageHeader}>
              <h1>Laboratory Test Reports</h1>
              <p>View and download your test reports</p>
            </div>

            <div className={styles.filterSection}>
              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>
                  <i className="fas fa-search" style={{ marginRight: '0.5rem' }}></i>
                  Search Reports
                </label>
                <input
                  type="text"
                  className={styles.metalInput}
                  placeholder="Enter test name or booking ID"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>
                  <i className="fas fa-calendar" style={{ marginRight: '0.5rem' }}></i>
                  Date Range
                </label>
                <div className={styles.dateInputs}>
                  <input
                    type="date"
                    className={styles.metalInput}
                    value={dateRange.start}
                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    max={dateRange.end || undefined}
                  />
                  <span className={styles.dateSeparator}>to</span>
                  <input
                    type="date"
                    className={styles.metalInput}
                    value={dateRange.end}
                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    min={dateRange.start || undefined}
                  />
                </div>
              </div>

              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>
                  <i className="fas fa-filter" style={{ marginRight: '0.5rem' }}></i>
                  Category
                </label>
                <select
                  className={styles.metalSelect}
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Hematology">Hematology</option>
                  <option value="Biochemistry">Biochemistry</option>
                  <option value="Microbiology">Microbiology</option>
                  <option value="Immunology">Immunology</option>
                </select>
              </div>
            </div>

            <div className={styles.reportList}>
              {filteredReports.map((report, index) => (
                <div key={report._id || `report-${index}`} className={styles.reportCard}>
                  <div className={styles.reportHeader}>
                    <div className={styles.reportTitle}>
                      <h3>{report.testName}</h3>
                      <span className={styles.bookingId}>Booking ID: {report.bookingId}</span>
                    </div>
                    <span className={`${styles.statusBadge} ${styles[report.status.toLowerCase()]}`}>
                      {report.status}
                    </span>
                  </div>

                  <div className={styles.reportDetails}>
                    {[
                      { label: 'Date', value: report.date ? new Date(report.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : 'N/A' },
                      { label: 'Category', value: report.category || 'N/A' },
                      { label: 'Doctor', value: report.doctorName || 'N/A' }
                    ].map((detail, index) => (
                      <div key={`${report._id}-detail-${index}`} className={styles.detailItem}>
                        <span className={styles.detailLabel}>{detail.label}</span>
                        <span className={styles.detailValue}>{detail.value}</span>
                      </div>
                    ))}
                  </div>

                  <div className={styles.reportActions}>
                    <button 
                      className={`${styles.metalButton} ${styles.primary}`}
                      onClick={() => router.push(`/reports/${report._id}`)}
                    >
                      View Report
                    </button>
                    {report.fileUrl && (
                      <button 
                        className={styles.metalButton}
                        onClick={() => window.open(report.fileUrl, '_blank')}
                      >
                        Download PDF
                      </button>
                    )}
                    <button className={styles.metalButton}>
                      Share Report
                    </button>
                  </div>
                </div>
              ))}
              </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default withAuth(ReportsPage);