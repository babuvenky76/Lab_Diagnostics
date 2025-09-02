const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const logger = require('../../utils/logging/ServerLogger');
const { requestId, requestLogger, errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables from root .env
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

// Initialize express app
const app = express();

// CORS configuration
const frontendPort = process.env.FRONTEND_PORT || 3000;
const allowedOrigin = `http://localhost:${frontendPort}`;
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Basic middleware
app.use(express.json());
app.use(requestId);
app.use(requestLogger);

// MongoDB connection
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/diagnosticlab';
mongoose.connect(mongoUri)
.then(() => {
  logger.info('MongoDB connected successfully', { uri: mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@') });
})
.catch(err => {
  logger.error('MongoDB connection failed', { 
    error: err.message,
    code: err.code,
    uri: mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')
  });
  const error = new Error('Failed to connect to database');
  error.status = 500;
  throw error;
});

// api routes
const healthRouter = require('./api/health');
const authRouter = require('./api/auth');
const passwordResetRouter = require('./api/password-reset');
const bookingsRouter = require('./api/bookings');
const dashboardRouter = require('./api/dashboard');
const adminRouter = require('./api/admin');
const reportsRouter = require('./api/reports');
const limsRouter = require('./api/lims');
const feedbackRouter = require('./api/feedback');
const quickDownloadRouter = require('./api/quickDownload');
const comparisonsRouter = require('./api/comparisons');
const packagesRouter = require('./api/packages');

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:3000');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length, X-Requested-With');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Public routes (no auth required)
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/password-reset', passwordResetRouter);

// Protected routes (auth required)
const { authenticateToken } = require('./middleware/auth');
app.use('/api/dashboard', authenticateToken, dashboardRouter);
app.use('/api/bookings', authenticateToken, bookingsRouter);
app.use('/api/admin', authenticateToken, adminRouter);
app.use('/api/reports', authenticateToken, reportsRouter);
app.use('/api/lims', authenticateToken, limsRouter);
app.use('/api/feedback', authenticateToken, feedbackRouter);
app.use('/api/quick-download', authenticateToken, quickDownloadRouter);
app.use('/api/comparisons', authenticateToken, comparisonsRouter);
app.use('/api/packages', authenticateToken, packagesRouter);

// serve local reports folder
app.use('/reports', express.static(path.join(__dirname, '..', 'reports')));

// start background jobs
try {
	const { startScheduler } = require('./jobs/scheduler');
	startScheduler();
} catch (err) {
  logger.error('Scheduler failed to start', { error: err.message });
}

// 404 handler
app.use((req, res) => {
  logger.warn('Route not found', { 
    path: req.path, 
    method: req.method,
    requestId: req.id
  });
  res.status(404).json({ 
    status: 'error',
    code: 'not_found',
    message: 'The requested resource was not found'
  });
});

// Global error handler
app.use(errorHandler);

// Graceful shutdown handler
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Starting graceful shutdown...');
  
  // Close MongoDB connection
  mongoose.connection.close(false).then(() => {
    logger.info('MongoDB connection closed.');
    process.exit(0);
  }).catch(err => {
    logger.error('Error during MongoDB connection closure', { error: err.message });
    process.exit(1);
  });
});

module.exports = app;
