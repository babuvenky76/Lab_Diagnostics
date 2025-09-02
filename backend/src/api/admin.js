const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const Patient = require('../models/patient');

// Admin-only: list users
router.get('/users', authenticateToken, authorize(['admin']), async (req, res) => {
  const users = await Patient.find().select('-password').lean().exec();
  res.json(users);
});

module.exports = router;
