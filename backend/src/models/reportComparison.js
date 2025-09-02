const mongoose = require('mongoose');

const ReportComparisonSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  testType: { type: String, required: true },
  reports: [{
    reportId: { type: mongoose.Schema.Types.ObjectId, ref: 'Report' },
    date: Date,
    metrics: {
      // Common test metrics
      hemoglobin: Number,
      wbc: Number,
      rbc: Number,
      platelets: Number,
      // Add more test-specific metrics
    }
  }],
  analysis: {
    trend: String, // improving, worsening, stable
    significantChanges: [{
      metric: String,
      change: Number,
      interpretation: String
    }],
    recommendations: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ReportComparison', ReportComparisonSchema);
