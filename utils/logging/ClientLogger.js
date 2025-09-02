const BaseLogger = require('./BaseLogger');

class ClientLogger extends BaseLogger {
  constructor(options = {}) {
    super(options);
    this.maxStorageSize = options.maxStorageSize || 5 * 1024 * 1024; // 5MB
    this.storageKey = 'app_logs';
    this.initialize();
  }

  initialize() {
    if (typeof window !== 'undefined') {
      // Clean up old logs if size exceeds limit
      this.cleanupOldLogs();
    }
  }

  cleanupOldLogs() {
    try {
      const logs = this.getLogs();
      const logsSize = new Blob([JSON.stringify(logs)]).size;
      
      if (logsSize > this.maxStorageSize) {
        // Remove oldest logs until size is under limit
        while (logs.length > 0 && new Blob([JSON.stringify(logs)]).size > this.maxStorageSize) {
          logs.shift();
        }
        localStorage.setItem(this.storageKey, JSON.stringify(logs));
      }
    } catch (err) {
      console.error('Failed to cleanup logs:', err);
    }
  }

  getLogs() {
    try {
      const logs = localStorage.getItem(this.storageKey);
      return logs ? JSON.parse(logs) : [];
    } catch (err) {
      console.error('Failed to get logs:', err);
      return [];
    }
  }

  async log(level, message, meta = {}) {
    if (!this.shouldLog(level)) return;

    const entry = this.formatMessage(level, message, {
      ...meta,
      userAgent: navigator.userAgent,
      url: window.location.href
    });

    // Always log errors to console
    if (level === 'ERROR') {
      console.error(entry);
    }

    try {
      const logs = this.getLogs();
      logs.push(entry);
      localStorage.setItem(this.storageKey, JSON.stringify(logs));
      
      // Send critical logs to server
      if (level === 'ERROR') {
        await this.sendToServer(entry);
      }
    } catch (err) {
      console.error('Failed to save log:', err);
    }
  }

  async sendToServer(entry) {
    try {
      await fetch('/api/client-logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entry),
      });
    } catch (err) {
      console.error('Failed to send log to server:', err);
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

  // Helper for component errors
  logComponentError(error, componentInfo) {
    return this.error('Component Error', {
      error: error.message,
      stack: error.stack,
      component: componentInfo
    });
  }

  // Helper for API calls
  logApiCall(method, url, meta = {}) {
    return this.debug(`API ${method}`, {
      url,
      ...meta
    });
  }
}

// Create singleton instance
let clientLogger;
if (typeof window !== 'undefined') {
  clientLogger = new ClientLogger();
}

module.exports = clientLogger;
