const logger = require('./logging/ServerLogger');
const net = require('net');
require('dotenv').config();

// Get ports from environment variables with defaults
const FRONTEND_PORT = parseInt(process.env.FRONTEND_PORT || '3000', 10);
const BACKEND_PORT = parseInt(process.env.BACKEND_PORT || '4000', 10);

/**
 * Check if a port is available
 * @param {number} port - The port to check
 * @returns {Promise<{isAvailable: boolean, message: string}>}
 */
async function checkPort(port) {
    return new Promise((resolve) => {
        const server = net.createServer();
        
        server.once('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                const message = [
                    `Port ${port} is currently in use by another application.`,
                    '',
                    'This application requires specific ports:',
                    `- Frontend: ${FRONTEND_PORT}`,
                    `- Backend: ${BACKEND_PORT}`,
                    '',
                    'To resolve this issue:',
                    '1. Wait a few minutes and try again (the port might be released)',
                    '2. If the issue persists:',
                    '   - Close any other development servers you have running',
                    '   - Check for other Node.js or React applications',
                    '   - Look for any Docker containers using this port',
                    '   - Try restarting your terminal/IDE',
                    '',
                    'Note: Port numbers are configured in the .env file.',
                    'Please ensure the required ports are available.'
                ].join('\n');
                
                resolve({ isAvailable: false, message });
            }
        });
        
        server.once('listening', () => {
            server.close();
            resolve({ 
                isAvailable: true, 
                message: `Port ${port} is available`
            });
        });
        
        server.listen(port);
    });
}

/**
 * Validate port configuration
 * @param {Object} options - Validation options
 * @param {number} options.port - The port to validate
 * @param {string} options.name - Name of the service (e.g., 'Frontend', 'Backend')
 * @returns {Promise<{isValid: boolean, message: string}>}
 */
async function validatePort(options) {
    const { port, name } = options;
    const requiredPort = name.toLowerCase() === 'frontend' ? FRONTEND_PORT : BACKEND_PORT;

    // Check if port matches required port
    if (port !== requiredPort) {
        const message = [
            `${name} must use port ${requiredPort}.`,
            'This application requires specific ports:',
            `- Frontend: ${FRONTEND_PORT}`,
            `- Backend: ${BACKEND_PORT}`,
            '',
            'These ports are configured in the .env file.'
        ].join('\n');
        logger.error(message);
        return { isValid: false, message };
    }

    // Check port availability
    const { isAvailable, message } = await checkPort(port);
    if (!isAvailable) {
        logger.error(message);
        return { isValid: false, message };
    }

    return { 
        isValid: true, 
        message: `${name} port ${port} is valid and available`
    };
}

module.exports = {
    validatePort,
    checkPort
};
