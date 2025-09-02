import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { withAuth } from '../../utils/withAuth';
import { fetchWithAuth } from '../../services/auth';
import styles from '../../styles/Packages.module.css';

function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await fetchWithAuth('/api/packages');
        if (!response.ok) {
          throw new Error('Failed to fetch packages');
        }
        const { status, data } = await response.json();
        
        if (status !== 'success' || !data || data.length === 0) {
          setError('No health packages available at the moment');
          setPackages([]);
          setCategories(['All']);
          setPriceRange([0, 10000]);
          return;
        }
        
        setPackages(data);
        
        // Extract unique categories from the packages
        const uniqueCategories = ['All', ...new Set(data.map(pkg => pkg.category))];
        setCategories(uniqueCategories);
        
        // Update price range based on actual package prices
        const prices = data.map(pkg => pkg.price);
        setPriceRange([0, Math.max(...prices, 10000)]);
      } catch (error) {
        console.error('Error fetching packages:', error);
        setError(error.message);
        setPackages([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = pkg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pkg.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || pkg.category === selectedCategory;
    const matchesPrice = pkg.price >= priceRange[0] && pkg.price <= priceRange[1];
    return matchesSearch && matchesCategory && matchesPrice;
  });

  return (
    <DashboardLayout>
      <div className="packages-page app-fade-in">
        <header className="metal-card" style={{padding: '2rem', marginBottom: '2rem'}}>
          <h1 style={{
            fontSize: '2rem',
            background: 'linear-gradient(135deg, #fff, #94a3b8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0
          }}>
            Health Packages
          </h1>
          <p style={{color: 'var(--metal-text-secondary)', marginTop: '0.5rem'}}>
            Find and book your health checkup package
          </p>
        </header>

        {/* Search and Filters */}
        <div className="metal-card" style={{padding: '1.5rem', marginBottom: '2rem'}}>
          <div className={styles.filtersGrid}>
            <div className={styles.searchBox}>
              <label className={styles.metalLabel}>Search Packages</label>
              <input
                type="text"
                className={styles.metalInput}
                placeholder="Search by name or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className={styles.categoryFilter}>
              <label className={styles.metalLabel}>Category</label>
              <select
                className={styles.pillSelect}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '2rem',
                  border: '1px solid var(--metal-border)',
                  background: 'var(--metal-background-light)',
                  color: 'var(--metal-text-primary)',
                  cursor: 'pointer',
                  appearance: 'none',
                  backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e")',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 1rem center',
                  backgroundSize: '1em',
                  paddingRight: '2.5rem',
                  minWidth: '150px'
                }}
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="price-filter">
              <label className="metal-label">Price Range</label>
              <div className="price-inputs">
                <input
                  type="range"
                  min="0"
                  max="10000"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                  className="metal-range"
                />
                <span style={{color: 'var(--metal-text-secondary)'}}>
                  ₹{priceRange[0]} - ₹{priceRange[1]}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Packages Grid */}
        <div className="packages-grid">
          {filteredPackages.map((pkg) => (
            <div key={pkg._id || pkg.id} className="package-card metal-card">
              <div className="package-header">
                <h3>{pkg.name}</h3>
                <span className="package-price">₹{pkg.price}</span>
              </div>
              <p className="package-description">{pkg.description}</p>
              <div className="package-meta">
                <span key={`${pkg._id}-duration`} className="meta-item">
                  <span className="meta-icon">⏱</span> {pkg.duration}
                </span>
                <span key={`${pkg._id}-category`} className="meta-item">
                  <span className="meta-icon">📋</span> {pkg.category}
                </span>
              </div>
              <div className="package-prep">
                <strong>Preparation:</strong>
                <p>{pkg.preparation}</p>
              </div>
              <button className="metal-button primary book-button">
                Book Now
              </button>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .filters-grid {
          display: grid;
          gap: 1.5rem;
          grid-template-columns: 1fr;
        }

        .category-buttons {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
          margin-top: 0.5rem;
        }

        .category-buttons button {
          font-size: 0.875rem;
          padding: 0.5rem 1rem;
        }

        .metal-range {
          width: 100%;
          margin-top: 0.5rem;
          background: var(--metal-surface);
          height: 4px;
          border-radius: 2px;
          -webkit-appearance: none;
        }

        .metal-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: var(--metal-primary);
          cursor: pointer;
          border: 2px solid var(--metal-border);
        }

        .packages-grid {
          display: grid;
          gap: 1.5rem;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        }

        .package-card {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .package-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
        }

        .package-header h3 {
          margin: 0;
          font-size: 1.25rem;
          background: linear-gradient(135deg, #fff, #94a3b8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .package-price {
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--metal-primary);
        }

        .package-description {
          color: var(--metal-text-secondary);
          margin: 0;
        }

        .package-meta {
          display: flex;
          gap: 1rem;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: var(--metal-text-secondary);
        }

        .package-prep {
          font-size: 0.875rem;
          padding-top: 1rem;
          border-top: 1px solid var(--metal-border);
        }

        .package-prep strong {
          color: var(--metal-text);
        }

        .package-prep p {
          margin: 0.5rem 0 0;
          color: var(--metal-text-secondary);
        }

        .book-button {
          margin-top: auto;
        }

        @media (min-width: 768px) {
          .filters-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (min-width: 1024px) {
          .filters-grid {
            grid-template-columns: 2fr 2fr 1fr;
          }
        }
      `}</style>
    </DashboardLayout>
  );
}

export default withAuth(PackagesPage);
