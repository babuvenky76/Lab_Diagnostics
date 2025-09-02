import { useState, useEffect } from 'react';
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

function ComparisonsPage() {
  const [testType, setTestType] = useState('');
  const [selectedTests, setSelectedTests] = useState({ test1: '', test2: '' });
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [testTypes, setTestTypes] = useState([]);
  const [availableTests, setAvailableTests] = useState([]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getComparisonColor = (value) => {
    if (value > 10 || value < -10) return '#ff4d4d';  // Red for big changes
    if (value > 5 || value < -5) return '#ffa64d';    // Orange for moderate changes
    return '#4dff4d';  // Green for small changes
  };

  const renderComparisonChart = () => {
    if (!comparison) return null;

    const data = Object.entries(comparison.differences).map(([param, values]) => ({
      parameter: param,
      difference: values.difference,
      percentageChange: values.percentageChange,
      test1Value: comparison.test1.results[param].value,
      test2Value: comparison.test2.results[param].value,
      unit: comparison.test1.results[param].unit
    }));

    return (
      <div className={styles.chartContainer}>
        <h3>Comparison Chart</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="parameter" />
            <YAxis />
            <Tooltip
              content={({ payload, label }) => {
                if (!payload || !payload.length) return null;
                const item = payload[0].payload;
                return (
                  <div className={styles.tooltipContent}>
                    <p><strong>{label}</strong></p>
                    <p>Test 1: {item.test1Value} {item.unit}</p>
                    <p>Test 2: {item.test2Value} {item.unit}</p>
                    <p>Change: {item.percentageChange.toFixed(2)}%</p>
                  </div>
                );
              }}
            />
            <Legend />
            <Bar
              dataKey="percentageChange"
              fill="#8884d8"
              name="% Change"
              stroke="#000"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  // Fetch available test types and results on component mount
  useEffect(() => {
    const fetchTestTypes = async () => {
      try {
        const res = await fetchWithAuth('/api/lims/tests');
        if (!res.ok) throw new Error('Failed to fetch tests');
        const data = await res.json();
        if (!data || data.length === 0) {
          setError('No test reports available');
          return;
        }
        const types = [...new Set(data.map(test => test.testType))];
        setTestTypes(types);
        setAvailableTests(data);
      } catch (error) {
        console.error('Error:', error);
        setError(error.message);
      }
    };

    fetchTestTypes();
  }, []);

  // Auto-fetch comparison when both tests are selected
  useEffect(() => {
    if (selectedTests.test1 && selectedTests.test2) {
      fetchComparison();
    }
  }, [selectedTests]);

  const fetchComparison = async () => {
    const { test1, test2 } = selectedTests;
    if (!test1 || !test2) return;
    
    setLoading(true);
    setError('');
    setComparison(null);
    
    try {
      const res = await fetchWithAuth(`/api/lims/compare?testId1=${test1}&testId2=${test2}`);
      if (!res.ok) throw new Error('Failed to fetch comparison');
      const data = await res.json();
      setComparison(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    try {
      const res = await fetchWithAuth(`/api/lims/compare/pdf?testId1=${selectedTests.test1}&testId2=${selectedTests.test2}`);
      if (!res.ok) throw new Error('Failed to generate PDF');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `comparison_${testType}_${selectedTests.test1}_${selectedTests.test2}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <DashboardLayout>
      <div className={styles.pageContainer}>
        <div className={styles.card}>
          <h1 className={styles.title}>Test Results Comparison</h1>

          {error && (
            <div className={styles.error}>
              {error}
            </div>
          )}

          {testTypes.length === 0 && !error ? (
            <div className={styles.noData}>
              <p>No test reports found in the system.</p>
              <p>Please complete some tests to enable comparison.</p>
            </div>
          ) : (
            <>
              <div className={styles.controls}>
                <div className={styles.inputGroup}>
                  <label>Select Test Type:</label>
                  <select
                    value={testType}
                    onChange={(e) => {
                      setTestType(e.target.value);
                      setSelectedTests({ test1: '', test2: '' });
                    }}
                    className={styles.select}
                  >
                    <option value="">Choose a test type...</option>
                    {testTypes.map(type => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                {testType && (
                  <div className={styles.testSelectionGrid}>
                    <div className={styles.inputGroup}>
                      <label>First Test:</label>
                      <select
                        value={selectedTests.test1}
                        onChange={(e) => setSelectedTests(prev => ({ ...prev, test1: e.target.value }))}
                        className={styles.select}
                      >
                        <option value="">Select first test...</option>
                        {availableTests
                          .filter(test => test.testType === testType)
                          .map(test => (
                            <option key={test.testId} value={test.testId}>
                              {formatDate(test.collectionDate)} - {test.testId}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className={styles.inputGroup}>
                      <label>Second Test:</label>
                      <select
                        value={selectedTests.test2}
                        onChange={(e) => setSelectedTests(prev => ({ ...prev, test2: e.target.value }))}
                        className={styles.select}
                        disabled={!selectedTests.test1}
                      >
                        <option value="">Select second test...</option>
                        {availableTests
                          .filter(test => 
                            test.testType === testType && 
                            test.testId !== selectedTests.test1
                          )
                          .map(test => (
                            <option key={test.testId} value={test.testId}>
                              {formatDate(test.collectionDate)} - {test.testId}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {loading && (
                <div className={styles.loading}>
                  Loading comparison...
                </div>
              )}

              {comparison && (
                <div className={styles.results}>
                  <h2>Comparison Results</h2>
                  <div className={styles.dates}>
                    <p>Test 1: {formatDate(comparison.test1.collectionDate)}</p>
                    <p>Test 2: {formatDate(comparison.test2.collectionDate)}</p>
                  </div>

                  {renderComparisonChart()}

                  <div className={styles.detailedResults}>
                    <h3>Detailed Comparison</h3>
                    <table className={styles.comparisonTable}>
                      <thead>
                        <tr>
                          <th>Parameter</th>
                          <th>Test 1</th>
                          <th>Test 2</th>
                          <th>Change</th>
                          <th>% Change</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(comparison.differences).map(([param, values]) => {
                          const test1Value = comparison.test1.results[param].value;
                          const test2Value = comparison.test2.results[param].value;
                          const unit = comparison.test1.results[param].unit;
                          return (
                            <tr key={param}>
                              <td>{param}</td>
                              <td>{test1Value} {unit}</td>
                              <td>{test2Value} {unit}</td>
                              <td>{values.difference.toFixed(2)} {unit}</td>
                              <td style={{ color: getComparisonColor(values.percentageChange) }}>
                                {values.percentageChange.toFixed(2)}%
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <button
                    onClick={downloadPDF}
                    className={styles.downloadButton}
                  >
                    Download PDF Report
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default withAuth(ComparisonsPage);
