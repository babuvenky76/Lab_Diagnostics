const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Patient = require('../models/patient');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { sendEmail } = require('../../../utils/notifications');
const { createError, errorTypes } = require('../../../utils/errorHandler');

// Request password reset
router.post('/request-reset', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw createError(errorTypes.VALIDATION_ERROR, 'Email is required');
    }

    const patient = await Patient.findOne({ email }).exec();
    if (!patient) {
      // Don't reveal that the user doesn't exist
      res.json({ status: 'success', message: 'If your email is registered, you will receive password reset instructions.' });
      return;
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    // Save reset token to user
    patient.resetToken = resetToken;
    patient.resetTokenExpiry = resetTokenExpiry;
    await patient.save();

    // Send reset email
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    await sendEmail(
      email,
      'Password Reset Request',
      `Click the following link to reset your password: ${resetUrl}\n\nThis link will expire in 1 hour.`
    );

    res.json({
      status: 'success',
      message: 'If your email is registered, you will receive password reset instructions.'
    });
  } catch (err) {
    next(err);
  }
});

// Reset password with token
router.post('/reset', async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      throw createError(errorTypes.VALIDATION_ERROR, 'Token and new password are required');
    }

    const patient = await Patient.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: new Date() }
    }).exec();

    if (!patient) {
      throw createError(errorTypes.VALIDATION_ERROR, 'Invalid or expired reset token');
    }

    // Hash new password and clear reset token
    const hashedPassword = await bcrypt.hash(password, 10);
    patient.password = hashedPassword;
    patient.resetToken = undefined;
    patient.resetTokenExpiry = undefined;
    await patient.save();

    // Send confirmation email
    await sendEmail(
      patient.email,
      'Password Reset Successful',
      'Your password has been successfully reset. If you did not make this change, please contact support immediately.'
    );

    res.json({
      status: 'success',
      message: 'Password has been reset successfully'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
