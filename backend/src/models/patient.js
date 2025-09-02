const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ['patient','staff','admin'], default: 'patient' },
  phone: String,
  dob: Date,
  gender: String,
  address: String,
  resetToken: String,
  resetTokenExpiry: Date,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Patient', PatientSchema);
