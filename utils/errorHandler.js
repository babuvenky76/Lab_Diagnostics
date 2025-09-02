class AppError extends Error {
  constructor(message, statusCode, errorCode) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const errorTypes = {
  // Database errors
  DB_ERROR: 'db_error',
  
  // Authentication/Authorization
  AUTH_ERROR: 'auth_error',
  TOKEN_ERROR: 'token_error',
  
  // Input validation
  VALIDATION_ERROR: 'validation_error',
  
  // Network/API
  NETWORK_ERROR: 'network_error',
  API_ERROR: 'api_error',
  
  // Resources
  RESOURCE_ERROR: 'resource_error',
  NOT_FOUND: 'not_found',
  
  // Business logic
  LIMS_ERROR: 'lims_error',
  BOOKING_ERROR: 'booking_error',
  REPORT_ERROR: 'report_error',
  
  // File operations
  FILE_SYSTEM_ERROR: 'fs_error',
  PDF_ERROR: 'pdf_error',
  UPLOAD_ERROR: 'upload_error',
  
  // External services
  PAYMENT_ERROR: 'payment_error',
  EMAIL_ERROR: 'email_error',
  SMS_ERROR: 'sms_error',
  
  // Client-side specific
  RENDER_ERROR: 'render_error',
  STATE_ERROR: 'state_error',
  FORM_ERROR: 'form_error',
  
  // Generic
  UNKNOWN_ERROR: 'unknown_error'
};

// Create specific error instances with user-friendly messages
const createError = (type, message, details = {}) => {
  const userMessages = {
    [errorTypes.DB_ERROR]: 'Unable to process your request due to a database error',
    [errorTypes.AUTH_ERROR]: 'Authentication failed. Please check your credentials',
    [errorTypes.TOKEN_ERROR]: 'Invalid or expired token. Please log in again',
    [errorTypes.VALIDATION_ERROR]: 'Please check your input and try again',
    [errorTypes.NETWORK_ERROR]: 'Network connection error. Please try again',
    [errorTypes.API_ERROR]: 'API request failed',
    [errorTypes.RESOURCE_ERROR]: 'The requested resource was not found',
    [errorTypes.NOT_FOUND]: 'The requested item could not be found',
    [errorTypes.LIMS_ERROR]: 'Unable to fetch lab results at this time',
    [errorTypes.BOOKING_ERROR]: 'Unable to process booking request',
    [errorTypes.REPORT_ERROR]: 'Error processing medical report',
    [errorTypes.FILE_SYSTEM_ERROR]: 'Unable to process file operation',
    [errorTypes.PDF_ERROR]: 'Unable to generate report PDF',
    [errorTypes.UPLOAD_ERROR]: 'File upload failed',
    [errorTypes.PAYMENT_ERROR]: 'Payment processing failed',
    [errorTypes.EMAIL_ERROR]: 'Unable to send email notification',
    [errorTypes.SMS_ERROR]: 'Unable to send SMS notification',
    [errorTypes.RENDER_ERROR]: 'Error displaying content',
    [errorTypes.STATE_ERROR]: 'Application state error',
    [errorTypes.FORM_ERROR]: 'Form submission error',
    [errorTypes.UNKNOWN_ERROR]: 'An unexpected error occurred'
  };

  const statusCodes = {
    [errorTypes.DB_ERROR]: 500,
    [errorTypes.AUTH_ERROR]: 401,
    [errorTypes.VALIDATION_ERROR]: 400,
    [errorTypes.NETWORK_ERROR]: 503,
    [errorTypes.RESOURCE_ERROR]: 404,
    [errorTypes.LIMS_ERROR]: 502,
    [errorTypes.FILE_SYSTEM_ERROR]: 500,
    [errorTypes.PDF_GENERATION_ERROR]: 500,
    [errorTypes.PAYMENT_ERROR]: 402,
    [errorTypes.EMAIL_ERROR]: 500,
    [errorTypes.SMS_ERROR]: 500,
    [errorTypes.API_ERROR]: 500
  };

  const userMessage = message || userMessages[type] || 'An unexpected error occurred';
  const statusCode = statusCodes[type] || 500;

  const error = new AppError(userMessage, statusCode, type);
  error.details = details;
  return error;
};

module.exports = { AppError, errorTypes, createError };
