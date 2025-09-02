const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Booking = require('../models/booking');
const Package = require('../models/package');

// Get bookings for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.find({ patientId: req.user.sub })
      .populate('packageId')
      .sort({ appointmentDate: -1 })
      .lean()
      .exec();
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Create a new booking
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { packageId, appointmentDate, amount, notes } = req.body;
    
    // Validate package exists
    const package = await Package.findById(packageId);
    if (!package) {
      return res.status(404).json({ error: 'Package not found' });
    }

    // Create booking
    const booking = new Booking({
      patientId: req.user.sub,
      packageId,
      appointmentDate,
      amount,
      notes
    });

    await booking.save();
    
    // Populate package details before sending response
    const populatedBooking = await Booking.findById(booking._id)
      .populate('packageId')
      .lean()
      .exec();

    res.status(201).json(populatedBooking);
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Update booking status
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, patientId: req.user.sub },
      { status },
      { new: true }
    )
      .populate('packageId')
      .lean()
      .exec();

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Error updating booking:', error);
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

module.exports = router;
