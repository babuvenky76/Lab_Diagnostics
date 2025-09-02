const jwt = require('jsonwebtoken');
const { createError, errorTypes } = require('../../../utils/errorHandler');
const logger = require('../../../utils/logging/ServerLogger');

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    logger.warn('Missing authorization header', { requestId: req.id });
    return next(createError(errorTypes.UNAUTHORIZED, 'Authentication required'));
  }

  const [type, token] = authHeader.split(' ');
  
  if (type !== 'Bearer' || !token) {
    logger.warn('Invalid authorization header format', { requestId: req.id });
    return next(createError(errorTypes.UNAUTHORIZED, 'Invalid authorization format'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev');
    req.user = {
      sub: payload.sub,  // Always use sub for user ID
      email: payload.email,
      name: payload.name,
      role: payload.role
    };
    logger.debug('Token verified successfully', { 
      userId: req.user.id,
      requestId: req.id
    });
    next();
  } catch (err) {
    logger.warn('Invalid token', { 
      error: err.message,
      requestId: req.id
    });
    throw createError(errorTypes.UNAUTHORIZED, 'Invalid token');
  }
}

module.exports = {
  authenticateToken
};
