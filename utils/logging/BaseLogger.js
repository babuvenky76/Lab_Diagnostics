const { errorTypes } = require('../errorHandler');

class BaseLogger {
  constructor(options = {}) {
    this.logLevels = {
      ERROR: 0,
      WARN: 1,
      INFO: 2,
      DEBUG: 3
    };
    this.currentLevel = this.getLogLevelFromEnv();
  }

  getLogLevelFromEnv() {
    const level = (process.env.LOG_LEVEL || 'INFO').toUpperCase();
    return this.logLevels[level] || this.logLevels.INFO;
  }

  formatMessage(level, message, meta = {}) {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...meta,
      environment: process.env.NODE_ENV
    };
  }

  shouldLog(level) {
    return this.logLevels[level] <= this.currentLevel;
  }

  error(message, meta = {}) {
    throw new Error('Logger must implement error method');
  }

  warn(message, meta = {}) {
    throw new Error('Logger must implement warn method');
  }

  info(message, meta = {}) {
    throw new Error('Logger must implement info method');
  }

  debug(message, meta = {}) {
    throw new Error('Logger must implement debug method');
  }
}

module.exports = BaseLogger;
