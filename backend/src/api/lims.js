const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// Mock database for test results
const mockTestResults = {
  'CBC-001': {
    testId: 'CBC-001',
    patientId: 'P-1001',
    testType: 'CBC',
    collectionDate: '2025-08-28',
    results: {
      wbc: { value: 7.5, unit: 'K/µL', referenceRange: '4.5-11.0' },
      rbc: { value: 5.0, unit: 'M/µL', referenceRange: '4.5-5.9' },
      hemoglobin: { value: 14.2, unit: 'g/dL', referenceRange: '13.5-17.5' },
      hematocrit: { value: 42, unit: '%', referenceRange: '41-53' },
      platelets: { value: 250, unit: 'K/µL', referenceRange: '150-450' }
    },
    status: 'completed',
    reportUrl: '/reports/pdf/cbc_john_doe_20250828.pdf'
  },
  'LIP-001': {
    testId: 'LIP-001',
    patientId: 'P-1001',
    testType: 'LIPID',
    collectionDate: '2025-08-28',
    results: {
      totalCholesterol: { value: 180, unit: 'mg/dL', referenceRange: '<200' },
      triglycerides: { value: 150, unit: 'mg/dL', referenceRange: '<150' },
      hdl: { value: 45, unit: 'mg/dL', referenceRange: '>40' },
      ldl: { value: 105, unit: 'mg/dL', referenceRange: '<100' }
    },
    status: 'completed',
    reportUrl: '/reports/pdf/lipid_john_doe_20250828.pdf'
  }
};

// GET /api/lims/tests
// Returns list of all tests
router.get('/tests', (req, res) => {
  const tests = Object.values(mockTestResults);
  res.json(tests);
});

// GET /api/lims/tests/:testId
// Returns specific test results
router.get('/tests/:testId', (req, res) => {
  const testId = req.params.testId;
  const test = mockTestResults[testId];
  
  if (!test) {
    return res.status(404).json({
      error: 'Test not found',
      message: `No test found with ID ${testId}`
    });
  }
  
  res.json(test);
});

// GET /api/lims/patients/:patientId/tests
// Returns all tests for a specific patient
router.get('/patients/:patientId/tests', (req, res) => {
  const patientId = req.params.patientId;
  const patientTests = Object.values(mockTestResults)
    .filter(test => test.patientId === patientId);
    
  if (patientTests.length === 0) {
    return res.status(404).json({
      error: 'No tests found',
      message: `No tests found for patient ${patientId}`
    });
  }
  
  res.json(patientTests);
});

// GET /api/lims/compare
// Compare two test results
router.get('/compare', (req, res) => {
  const { testId1, testId2 } = req.query;
  
  if (!testId1 || !testId2) {
    return res.status(400).json({
      error: 'Missing parameters',
      message: 'Both testId1 and testId2 are required'
    });
  }
  
  const test1 = mockTestResults[testId1];
  const test2 = mockTestResults[testId2];
  
  if (!test1 || !test2) {
    return res.status(404).json({
      error: 'Test not found',
      message: 'One or both test IDs are invalid'
    });
  }
  
  if (test1.testType !== test2.testType) {
    return res.status(400).json({
      error: 'Incompatible tests',
      message: 'Cannot compare tests of different types'
    });
  }
  
  // Create comparison object
  const comparison = {
    testType: test1.testType,
    test1: {
      testId: test1.testId,
      collectionDate: test1.collectionDate,
      results: test1.results
    },
    test2: {
      testId: test2.testId,
      collectionDate: test2.collectionDate,
      results: test2.results
    },
    differences: {}
  };
  
  // Calculate differences for each parameter
  Object.keys(test1.results).forEach(param => {
    const val1 = test1.results[param].value;
    const val2 = test2.results[param].value;
    comparison.differences[param] = {
      difference: val2 - val1,
      percentageChange: ((val2 - val1) / val1) * 100
    };
  });
  
  res.json(comparison);
});

// GET /api/lims/mock (Legacy endpoint)
router.get('/mock', (req, res) => {
  const base = `${req.protocol}://${req.get('host')}`;
  const reportsDir = path.join(__dirname, '..', '..', 'backend', 'reports', 'mock');
  const altReportsDir = path.join(__dirname, '..', 'reports', 'mock');
  const dir = fs.existsSync(reportsDir) ? reportsDir : altReportsDir;
  
  if (!fs.existsSync(dir)) {
    return res.json([
      {
        bookingId: 'B-1001',
        patientId: 'P-1001',
        fileUrl: `${base}/reports/mock/sample.pdf`
      }
    ]);
  }
  
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.pdf'));
  const items = files.map(f => ({ 
    bookingId: `B-${f}`, 
    patientId: `P-${f}`, 
    fileUrl: `${base}/reports/mock/${f}` 
  }));
  
  res.json(items);
});

module.exports = router;
