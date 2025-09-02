const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

router.post('/', (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            const error = new Error('No token provided');
            error.status = 401;
            throw error;
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            const error = new Error('Invalid token format');
            error.status = 401;
            throw error;
        }

        // Verify token with strict options
        jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256'], // Explicitly specify algorithm
            ignoreExpiration: false, // Force expiration check
            ignoreNotBefore: false, // Force NBF check if present
        });

        res.status(200).json({ valid: true });
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            const err = new Error('Invalid or expired token');
            err.status = 401;
            next(err);
            return;
        }
        next(error);
    }
});

module.exports = router;
