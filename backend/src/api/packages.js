const express = require('express');
const router = express.Router();
const Package = require('../models/package');
const logger = require('../../../utils/logging/ServerLogger');
const { createError, errorTypes } = require('../../../utils/errorHandler');

// Get all packages
router.get('/', async (req, res, next) => {
  try {
    const packages = await Package.find()
      .select('-__v')
      .lean()
      .exec();
    
    res.json({
      status: 'success',
      data: packages
    });
  } catch (error) {
    logger.error('Failed to fetch packages', {
      error: error.message,
      requestId: req.id
    });
    next(createError(errorTypes.DB_ERROR, 'Failed to fetch packages'));
  }
});

// Get package by ID
router.get('/:id', async (req, res, next) => {
  try {
    const package = await Package.findById(req.params.id)
      .select('-__v')
      .lean()
      .exec();
    
    if (!package) {
      throw createError(errorTypes.NOT_FOUND, 'Package not found');
    }
    
    res.json({
      status: 'success',
      data: package
    });
  } catch (error) {
    logger.error('Failed to fetch package by ID', {
      error: error.message,
      packageId: req.params.id,
      requestId: req.id
    });
    next(error.type ? error : createError(errorTypes.DB_ERROR, 'Failed to fetch package'));
  }
});

module.exports = router;
