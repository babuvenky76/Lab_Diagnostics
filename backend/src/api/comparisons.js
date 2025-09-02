const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Report = require('../models/report');
const ReportComparison = require('../models/reportComparison');
const PDFDocument = require('pdfkit');

// Compare reports for a patient's test type
router.get('/compare/:testType', authenticateToken, async (req, res) => {
  try {
    const reports = await Report.find({
      patientId: req.user.sub,
      testType: req.params.testType
    }).sort({ testDate: 1 });

    // Extract metrics and analyze trends
    const metrics = reports.map(r => ({
      date: r.testDate,
      values: r.metrics
    }));

    // Calculate trends and changes
    const analysis = analyzeMetrics(metrics);

    // Store comparison
    const comparison = new ReportComparison({
      patientId: req.user.sub,
      testType: req.params.testType,
      reports: reports.map(r => ({
        reportId: r._id,
        date: r.testDate,
        metrics: r.metrics
      })),
      analysis
    });
    await comparison.save();

    res.json(comparison);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download comparison as PDF
router.get('/compare/:testType/pdf', authenticateToken, async (req, res) => {
  try {
    const comparison = await ReportComparison.findOne({
      patientId: req.user.sub,
      testType: req.params.testType
    }).populate('reports.reportId');

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=comparison_${req.params.testType}.pdf`);
    doc.pipe(res);

    // Add report comparison to PDF
    doc.fontSize(16).text(`Test Comparison Report: ${req.params.testType}`, { align: 'center' });
    doc.moveDown();
    
    // Add comparison data and charts
    doc.fontSize(12).text('Analysis:', { underline: true });
    doc.text(`Trend: ${comparison.analysis.trend}`);
    doc.moveDown();
    
    doc.fontSize(12).text('Significant Changes:', { underline: true });
    comparison.analysis.significantChanges.forEach(change => {
      doc.text(`${change.metric}: ${change.change} (${change.interpretation})`);
    });
    doc.moveDown();

    doc.fontSize(12).text('Recommendations:', { underline: true });
    doc.text(comparison.analysis.recommendations);
    
    doc.end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to analyze metrics
function analyzeMetrics(metrics) {
  // Example analysis logic
  const firstMetrics = metrics[0].values;
  const lastMetrics = metrics[metrics.length - 1].values;
  const changes = Object.keys(firstMetrics).map(key => ({
    metric: key,
    change: lastMetrics[key] - firstMetrics[key],
    interpretation: interpretChange(key, lastMetrics[key] - firstMetrics[key])
  }));

  return {
    trend: determineTrend(changes),
    significantChanges: changes.filter(c => Math.abs(c.change) > getThreshold(c.metric)),
    recommendations: generateRecommendations(changes)
  };
}

function interpretChange(metric, change) {
  // Implement metric-specific interpretation logic
  return change > 0 ? 'increased' : change < 0 ? 'decreased' : 'unchanged';
}

function determineTrend(changes) {
  // Implement trend analysis logic
  const significantChanges = changes.filter(c => Math.abs(c.change) > getThreshold(c.metric));
  if (significantChanges.length === 0) return 'stable';
  const improvements = significantChanges.filter(c => isImprovement(c));
  return improvements.length > significantChanges.length / 2 ? 'improving' : 'worsening';
}

function getThreshold(metric) {
  // Define metric-specific thresholds
  const thresholds = {
    hemoglobin: 1.0,
    wbc: 1000,
    rbc: 0.5,
    platelets: 50000
  };
  return thresholds[metric] || 0.1;
}

function isImprovement(change) {
  // Implement metric-specific improvement logic
  // For example, some metrics are better when higher, others when lower
  const betterWhenHigher = ['hemoglobin', 'rbc'];
  return betterWhenHigher.includes(change.metric) ? change.change > 0 : change.change < 0;
}

function generateRecommendations(changes) {
  // Implement recommendation logic based on changes
  const recommendations = [];
  changes.forEach(change => {
    if (Math.abs(change.change) > getThreshold(change.metric)) {
      recommendations.push(`Monitor ${change.metric} levels as they have ${change.interpretation}.`);
    }
  });
  return recommendations.join(' ');
}

module.exports = router;
