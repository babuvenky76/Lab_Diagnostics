const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  testName: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, enum: ['pending', 'processing', 'completed'], default: 'completed' },
  fileUrl: String,
  doctorName: String,
  date: { type: Date, required: true }, // Test date
  results: {
    type: Map,
    of: {
      value: Number,
      unit: String,
      range: String,
      status: String
    }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Report', ReportSchema);
