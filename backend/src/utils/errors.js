/**
 * Error types for consistent error handling across the application
 */
const errorTypes = {
    BAD_REQUEST: {
        code: 'bad_request',
        status: 400
    },
    UNAUTHORIZED: {
        code: 'unauthorized',
        status: 401
    },
    FORBIDDEN: {
        code: 'forbidden',
        status: 403
    },
    NOT_FOUND: {
        code: 'not_found',
        status: 404
    },
    CONFLICT: {
        code: 'conflict',
        status: 409
    },
    INTERNAL_ERROR: {
        code: 'internal_error',
        status: 500
    }
};

/**
 * Create a standardized error object
 * @param {Object} type - Error type from errorTypes
 * @param {string} message - Error message
 * @param {Object} [details] - Additional error details
 * @returns {Error} Error object with status and code
 */
function createError(type, message, details = {}) {
    const error = new Error(message);
    error.status = type.status;
    error.code = type.code;
    error.details = details;
    return error;
}

module.exports = {
    errorTypes,
    createError
};
