const express = require('express');
const router = express.Router();
const Report = require('../models/report');
const { authenticateToken } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');

// Rate limiter for verification attempts
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5 // limit each IP to 5 requests per windowMs
});

// Get report by UHID and verification code
router.post('/verify', verifyLimiter, async (req, res) => {
  try {
    const { uhid, code } = req.body;
    
    // Find patient by UHID
    const patient = await Patient.findOne({ uhid });
    if (!patient) {
      return res.status(404).json({ error: 'Invalid UHID' });
    }

    // Find latest report
    const report = await Report.findOne({ patientId: patient._id })
      .sort({ testDate: -1 })
      .exec();
    
    if (!report) {
      return res.status(404).json({ error: 'No report found' });
    }

    // Verify download code
    const validCode = await bcrypt.compare(code, report.downloadCode);
    if (!validCode) {
      return res.status(401).json({ error: 'Invalid verification code' });
    }

    // Generate temporary download URL
    const downloadUrl = await generateTemporaryUrl(report.filePath);
    res.json({ downloadUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate download code for a report
router.post('/:reportId/generate-code', authenticateToken, async (req, res) => {
  try {
    const report = await Report.findOne({
      _id: req.params.reportId,
      patientId: req.user.sub
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Generate a random 6-digit code
    const code = Math.random().toString().substr(2, 6);
    report.downloadCode = await bcrypt.hash(code, 10);
    await report.save();

    res.json({ code });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to generate temporary download URL
async function generateTemporaryUrl(filePath) {
  // Implementation depends on storage solution (S3, local, etc.)
  // For local files, could be a time-limited token-based URL
  return `/api/download?file=${filePath}&token=${generateToken()}`;
}

// Helper function to generate secure token
function generateToken() {
  return require('crypto').randomBytes(32).toString('hex');
}

module.exports = router;
