const express = require('express');
const router = express.Router();
const Feedback = require('../models/feedback');
const { authenticateToken } = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const { sendEmail } = require('../../../utils/notifications');

// Create feedback
router.post('/', authenticateToken, async (req, res) => {
  try {
    const feedback = new Feedback({
      ...req.body,
      patientId: req.user.sub
    });
    await feedback.save();

    // Notify admins
    const admins = await User.find({ role: 'admin' });
    await Promise.all(admins.map(admin => 
      sendEmail(admin.email, 'New Feedback Submitted', `New feedback received from ${req.user.name}`)
    ));

    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all approved feedback (public)
router.get('/testimonials', async (req, res) => {
  try {
    const feedback = await Feedback.find({ status: 'approved' })
      .populate('patientId', 'name')
      .lean()
      .exec();
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin: Update feedback status
router.patch('/:id/status', authenticateToken, authorize(['admin']), async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
