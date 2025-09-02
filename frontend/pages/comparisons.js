import React, { useState, useEffect } from 'react';
import { withAuth } from '../utils/withAuth';
import DashboardLayout from '../components/layout/DashboardLayout';
import { fetchWithAuth } from '../services/auth';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import styles from '../styles/Comparisons.module.css';

const ComparisonsPage = () => {
  const [testType, setTestType] = useState('');
  const [selectedTests, setSelectedTests] = useState({ test1: '', test2: '' });
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [availableTests, setAvailableTests] = useState([]);
  const [testTypes, setTestTypes] = useState([]);

  useEffect(() => {
    fetchTestTypes();
  }, []);

  useEffect(() => {
    if (testType) {
      fetchAvailableTests();
    }
  }, [testType]);

  useEffect(() => {
    if (selectedTests.test1 && selectedTests.test2) {
      fetchComparison();
    }
  }, [selectedTests]);

  const fetchTestTypes = async () => {
    try {
      setError('');
      const response = await fetchWithAuth('/api/reports/types');
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setTestTypes(data);
        } else {
          setTestTypes([]);
          setError('No test types available. Please add some test reports first.');
        }
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch test types');
      }
    } catch (err) {
      console.error('Error fetching test types:', err);
      setTestTypes([]);
      setError(err.message || 'Error fetching test types. Please try again later.');
    }
  };

  const fetchAvailableTests = async () => {
    if (!testType) return;
    
    try {
      const response = await fetchWithAuth(`/api/reports/available/${testType}`);
      if (response.ok) {
        const data = await response.json();
        setAvailableTests(data);
      } else {
        throw new Error('Failed to fetch available tests');
      }
    } catch (err) {
      setError('Error fetching available tests: ' + err.message);
    }
  };

  const fetchComparison = async () => {
    if (!selectedTests.test1 || !selectedTests.test2) return;

    setLoading(true);
    setError('');
    
    try {
      const response = await fetchWithAuth('/api/comparisons/compare', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          test1: selectedTests.test1,
          test2: selectedTests.test2,
          type: testType
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch comparison');
      }

      const data = await response.json();
      setComparison(data);
    } catch (err) {
      setError('Error fetching comparison: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getComparisonColor = (difference) => {
    if (difference > 10) return '#ff4444';  // red for significant increase
    if (difference < -10) return '#44ff44'; // green for significant decrease
    return '#ffff44';                       // yellow for small changes
  };

  const handleTestSelect = (testId, selectType) => {
    setSelectedTests(prev => ({
      ...prev,
      [selectType]: testId
    }));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <DashboardLayout>
      <div className={styles.container}>
        <h1>Compare Test Results</h1>

        <div className={styles.selectionArea}>
          <div className={styles.testTypeSelection}>
            <label>Select Test Type:</label>
            <select 
              value={testType} 
              onChange={(e) => setTestType(e.target.value)}
              className={styles.select}
            >
              <option value="">Select a test type</option>
              {testTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {testType && (
            <div className={styles.testSelection}>
              <div className={styles.testSelect}>
                <label>Test 1:</label>
                <select
                  value={selectedTests.test1}
                  onChange={(e) => handleTestSelect(e.target.value, 'test1')}
                  className={styles.select}
                >
                  <option value="">Select first test</option>
                  {availableTests.map(test => (
                    <option key={test._id} value={test._id}>
                      {formatDate(test.date)} - {test.patientName}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.testSelect}>
                <label>Test 2:</label>
                <select
                  value={selectedTests.test2}
                  onChange={(e) => handleTestSelect(e.target.value, 'test2')}
                  className={styles.select}
                >
                  <option value="">Select second test</option>
                  {availableTests.map(test => (
                    <option key={test._id} value={test._id}>
                      {formatDate(test.date)} - {test.patientName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {error && <div className={styles.error}>{error}</div>}
        {loading && <div className={styles.loading}>Loading comparison...</div>}

        {comparison && !loading && (
          <div className={styles.results}>
            <h2>Comparison Results</h2>
            
            <div className={styles.chartContainer}>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={comparison.data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="test1Value" name="Test 1" fill="#8884d8" />
                  <Bar dataKey="test2Value" name="Test 2" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className={styles.table}>
              <h3>Detailed Results</h3>
              <table>
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Test 1 Value</th>
                    <th>Test 2 Value</th>
                    <th>Difference</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.data.map((item, index) => (
                    <tr key={index}>
                      <td>{item.name}</td>
                      <td>{item.test1Value}</td>
                      <td>{item.test2Value}</td>
                      <td style={{ backgroundColor: getComparisonColor(item.difference) }}>
                        {item.difference > 0 ? '+' : ''}{item.difference}%
                      </td>
                      <td>{item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }

        th, td {
          padding: 12px;
          text-align: left;
          border: 1px solid #ddd;
        }

        th {
          background-color: #f5f5f5;
        }

        tr:nth-child(even) {
          background-color: #f9f9f9;
        }

        tr:hover {
          background-color: #f5f5f5;
        }
      `}</style>
    </DashboardLayout>
  );
};

export default withAuth(ComparisonsPage);
