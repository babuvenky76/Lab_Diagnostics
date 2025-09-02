const mongoose = require('mongoose');

const RefreshTokenSchema = new mongoose.Schema({
  token: { type: String, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  expiresAt: Date,
  createdAt: { type: Date, default: Date.now }
});

// TTL index so expired tokens are removed by MongoDB
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('RefreshToken', RefreshTokenSchema);
