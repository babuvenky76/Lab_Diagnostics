const app = require('./app');
const logger = require('../../utils/logging/ServerLogger');
const { validatePort } = require('../../utils/portValidator');

async function startServer() {
    try {
        const port = process.env.BACKEND_PORT || 4000;
        
        // Validate backend port
        await validatePort({
            port: parseInt(port, 10),
            name: 'Backend'
        });

        // Start server after validation
        const server = app.listen(port, () => {
            logger.info(`Backend server started successfully on port ${port}`);
        });

        // Handle server errors
        server.on('error', (err) => {
            logger.error('Server error:', err);
            process.exit(1);
        });

        // Handle graceful shutdown
        process.on('SIGTERM', () => {
            logger.info('SIGTERM received. Shutting down gracefully...');
            server.close(() => {
                logger.info('Server closed');
                process.exit(0);
            });
        });

    } catch (err) {
        logger.error('Failed to start server:', err);
        process.exit(1);
    }
}

startServer();
