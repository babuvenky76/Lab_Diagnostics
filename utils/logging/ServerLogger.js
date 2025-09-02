const fs = require('fs').promises;
const path = require('path');
const BaseLogger = require('./BaseLogger');
const { createError, errorTypes } = require('../errorHandler');

class ServerLogger extends BaseLogger {
  constructor(options = {}) {
    super(options);
    this.logsDir = options.logsDir || path.join(process.cwd(), 'logs');
    this.maxFiles = options.maxFiles || 5;
    this.maxSize = options.maxSize || 5 * 1024 * 1024; // 5MB
    this.initialize();
  }

  async initialize() {
    try {
      await fs.mkdir(this.logsDir, { recursive: true });
    } catch (err) {
      console.error('Failed to create logs directory:', err);
    }
  }

  async log(level, message, meta = {}) {
    if (!this.shouldLog(level)) return;

    const entry = this.formatMessage(level, message, {
      ...meta,
      processId: process.pid,
      hostname: require('os').hostname()
    });

    const logFile = path.join(
      this.logsDir,
      `app-${new Date().toISOString().split('T')[0]}.log`
    );

    try {
      // Always write critical errors to console
      if (level === 'ERROR') {
        console.error(entry);
      }

      await fs.appendFile(
        logFile,
        JSON.stringify(entry) + '\n',
        'utf8'
      );

      await this.rotateLogsIfNeeded(logFile);
    } catch (err) {
      console.error('Failed to write log:', err);
      throw createError(errorTypes.FILE_SYSTEM_ERROR, 'Failed to write to log file');
    }
  }

  async rotateLogsIfNeeded(currentFile) {
    try {
      const stats = await fs.stat(currentFile);
      if (stats.size >= this.maxSize) {
        const timestamp = new Date().getTime();
        const newPath = currentFile + '.' + timestamp;
        await fs.rename(currentFile, newPath);

        // Clean up old logs
        const files = await fs.readdir(this.logsDir);
        const logFiles = files
          .filter(f => f.endsWith('.log'))
          .sort((a, b) => {
            const timeA = fs.statSync(path.join(this.logsDir, a)).mtime.getTime();
            const timeB = fs.statSync(path.join(this.logsDir, b)).mtime.getTime();
            return timeA - timeB;
          });

        while (logFiles.length > this.maxFiles) {
          const oldestFile = logFiles.shift();
          await fs.unlink(path.join(this.logsDir, oldestFile));
        }
      }
    } catch (err) {
      console.error('Log rotation failed:', err);
      throw createError(errorTypes.FILE_SYSTEM_ERROR, 'Failed to rotate log files');
    }
  }

  error(message, meta = {}) {
    return this.log('ERROR', message, meta);
  }

  warn(message, meta = {}) {
    return this.log('WARN', message, meta);
  }

  info(message, meta = {}) {
    return this.log('INFO', message, meta);
  }

  debug(message, meta = {}) {
    return this.log('DEBUG', message, meta);
  }

  // Helper method for request logging
  logRequest(req, meta = {}) {
    return this.info(`${req.method} ${req.path}`, {
      ...meta,
      requestId: req.id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: req.user?.sub
    });
  }

  // Helper method for response logging
  logResponse(req, res, meta = {}) {
    const responseTime = Date.now() - req.startTime;
    return this.info(`${req.method} ${req.path} completed`, {
      ...meta,
      requestId: req.id,
      statusCode: res.statusCode,
      responseTime,
      userId: req.user?.sub
    });
  }
}

// Create singleton instance
const serverLogger = new ServerLogger();
module.exports = serverLogger;
