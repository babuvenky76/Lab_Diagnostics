const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { authenticateToken } = require('../middleware/auth');
const Report = require('../models/report');
const path = require('path');
const logger = require('../../../utils/logging/ServerLogger');
const { createError, errorTypes, AppError } = require('../../../utils/errorHandler');

// Get all unique test types
router.get('/types', authenticateToken, async (req, res, next) => {
  try {
    logger.info('Fetching test types', { 
      userId: req.user.sub,
      requestId: req.id
    });

    // Validate database connection
    if (!mongoose.connection.readyState) {
      throw createError(
        errorTypes.DATABASE_ERROR,
        'Database connection not available'
      );
    }

    // Get distinct test names from reports collection
    const testTypes = await Report.distinct('testName');

    logger.info('Successfully fetched test types', {
      count: testTypes.length,
      requestId: req.id
    });

    res.json(testTypes);
  } catch (error) {
    logger.error('Error fetching test types', {
      error: error.message,
      stack: error.stack,
      requestId: req.id
    });
    next(error);
  }
});

// list reports for authenticated user
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    logger.info('Fetching user reports', { 
      userId: req.user.sub,
      requestId: req.id
    });

    // Validate database connection
    if (!mongoose.connection.readyState) {
      throw createError(
        errorTypes.DB_ERROR,
        'Database connection is not available'
      );
    }

    const list = await Report.find({ patientId: req.user.sub })
      .populate('bookingId')
      .sort({ testDate: -1 })
      .lean()
      .exec();

    logger.debug('Reports fetched successfully', {
      userId: req.user.sub,
      count: list.length,
      requestId: req.id
    });

    const host = process.env.APP_URL || `http://localhost:${process.env.BACKEND_PORT||4000}`;
    const out = list.map(report => ({
      id: report._id,
      testName: report.testName,
      category: report.category,
      status: report.status,
      doctorName: report.doctorName,
      date: report.testDate,
      bookingId: report.bookingId?._id,
      fileUrl: report.filePath ? `${host}/reports/${path.basename(report.filePath)}` : report.fileUrl
    }));

    // Log the response details
    logger.debug('Reports transformed for response', {
      userId: req.user.sub,
      requestId: req.id,
      reportIds: out.map(r => r.id)
    });

    res.json(out);
  } catch (error) {
    // If it's already an AppError, pass it through
    if (error instanceof AppError) {
      return next(error);
    }

    // Otherwise, create a new error
    next(createError(
      errorTypes.DB_ERROR,
      'Failed to fetch reports',
      { originalError: error.message }
    ));
  }
});

module.exports = router;
