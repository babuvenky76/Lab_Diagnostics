const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  services: [{ type: String }], // e.g., ['blood-test', 'x-ray', etc.]
  staffRating: { type: Number, min: 1, max: 5 },
  waitTime: { type: Number }, // in minutes
  wouldRecommend: { type: Boolean },
  anonymous: { type: Boolean, default: false }
}, {
  timestamps: true
});

module.exports = mongoose.model('Feedback', FeedbackSchema);
