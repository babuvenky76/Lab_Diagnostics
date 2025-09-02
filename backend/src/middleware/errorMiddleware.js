const logger = require('../../../utils/logging/ServerLogger');
const { v4: uuidv4 } = require('uuid');

// Request ID middleware
function requestId(req, res, next) {
  req.id = uuidv4();
  req.startTime = Date.now();
  next();
}

// Request logging middleware
function requestLogger(req, res, next) {
  logger.logRequest(req);
  
  // Log response when finished
  res.on('finish', () => {
    logger.logResponse(req, res);
  });
  
  next();
}

// Error handling middleware
function errorHandler(err, req, res, next) {
  // Get status from error or default to 500
  const status = err.status || 500;
  const code = status === 401 ? 'unauthorized' :
               status === 403 ? 'forbidden' :
               status === 404 ? 'not_found' :
               'internal_error';

  // Log error with request context
  logger.error(err.message, {
    code,
    path: req.path,
    method: req.method,
    requestId: req.id
  });

  // Send error response
  return res.status(status).json({
    status: 'error',
    code,
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack
    })
  });

  // Don't expose error details in production
  const message = process.env.NODE_ENV === 'production'
    ? 'An unexpected error occurred. Our team has been notified.'
    : err.message;

  res.status(500).json({
    status: 'error',
    code: 'internal_error',
    message
  });
}

module.exports = {
  requestId,
  requestLogger,
  errorHandler
};
