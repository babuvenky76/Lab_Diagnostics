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
