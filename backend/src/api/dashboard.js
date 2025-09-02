const express = require('express');
const router = express.Router();
const Report = require('../models/report');
const Booking = require('../models/booking');
const logger = require('../../../utils/logging/ServerLogger');

// GET /api/dashboard
router.get('/', async (req, res, next) => {
  try {
    if (!req.user || !req.user.sub) {
      logger.warn('Dashboard access attempted without user ID', { requestId: req.id });
      return res.status(401).json({ error: 'User not authenticated' });
    }

    logger.info('Fetching dashboard data', { userId: req.user.sub, requestId: req.id });
    
    // Get dashboard statistics
    const [recentReports, recentBookings, totalReports, totalBookings, pendingReviews, upcomingTests] = await Promise.all([
      Report.find({ 
          patientId: req.user.sub // Using the properly set user ID from auth middleware
        })
        .sort({ date: -1, createdAt: -1 })
        .limit(5)
        .lean()
        .then(reports => (reports || []).map(report => {
          // Safely extract the results map
          let resultsObj = {};
          if (report.results && typeof report.results.entries === 'function') {
            try {
              resultsObj = Object.fromEntries(report.results.entries());
            } catch (e) {
              logger.warn('Failed to convert results map', {
                reportId: report._id,
                error: e.message
              });
            }
          }

          return {
            _id: report._id?.toString(),
            testName: report.testName || '',
            category: report.category || '',
            status: report.status || 'pending',
            doctorName: report.doctorName || '',
            testDate: report.date instanceof Date ? report.date.toISOString() : null,
            createdAt: report.createdAt instanceof Date ? report.createdAt.toISOString() : null,
            fileUrl: report.fileUrl || '',
            results: resultsObj
          };
        })),
      Booking.find({ 
        patientId: req.user.sub,  // Using the properly set user ID from auth middleware
        appointmentDate: { $gte: new Date() }  // Only future appointments
      })
        .sort({ appointmentDate: 1 })  // Sort by appointment date ascending
        .limit(5)
        .lean()
        .then(bookings => (bookings || []).map(booking => ({
          _id: booking._id?.toString(),
          patientId: booking.patientId?.toString(),
          packageId: booking.packageId?.toString(),
          appointmentDate: booking.appointmentDate instanceof Date ? booking.appointmentDate.toISOString() : null,
          status: booking.status || 'pending',
          paymentStatus: booking.paymentStatus || 'pending',
          amount: booking.amount || 0,
          notes: booking.notes || '',
          createdAt: booking.createdAt instanceof Date ? booking.createdAt.toISOString() : null
        }))),
      Report.countDocuments({ patientId: req.user.sub }).exec(),
      Booking.countDocuments({ patientId: req.user.sub }).exec(),
      Report.countDocuments({ 
        patientId: req.user.sub,
        status: 'completed',
        reviewed: false
      }).exec(),
      Booking.countDocuments({ 
        patientId: req.user.sub,
        appointmentDate: { $gte: new Date() },
        status: 'confirmed'
      }).exec()
    ]);

    res.json({
      recentReports,
      recentBookings,
      stats: {
        totalReports,
        totalBookings,
        pendingReviews,
        upcomingTests
      }
    });
  } catch (err) {
    logger.error('Dashboard fetch failed', { 
      error: err.message,
      userId: req.user?.sub,
      requestId: req.id,
      stack: err.stack,
      code: err.code,
      name: err.name
    });
    
    // Handle specific Mongoose/MongoDB errors
    if (err.name === 'CastError') {
      return res.status(400).json({
        error: 'Invalid ID format',
        details: err.message
      });
    }
    
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation error',
        details: err.message
      });
    }

    if (err.name === 'MongoError' || err.name === 'MongoServerError') {
      return res.status(500).json({
        error: 'Database error',
        message: 'A database error occurred'
      });
    }
    
    // Generic error handler
    res.status(500).json({
      error: 'Internal server error',
      message: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
      ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
    });
  }
});

module.exports = router;
