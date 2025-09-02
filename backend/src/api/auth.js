const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Patient = require('../models/patient');
const RefreshToken = require('../models/refreshToken');
const crypto = require('crypto');
const { authenticateToken } = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validateTokenRouter = require('./auth/validate-token');

// register
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'missing_fields' });
  try {
    const hashed = await bcrypt.hash(password, 10);
  const p = new Patient({ name, email, password: hashed });
    await p.save();
    res.status(201).json({ id: p._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await Patient.findOne({ email }).exec();
  if (!user) return res.status(401).json({ error: 'invalid_credentials' });
  const ok = await bcrypt.compare(password, user.password || '');
  if (!ok) return res.status(401).json({ error: 'invalid_credentials' });
  const accessToken = jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET || 'dev', { expiresIn: '15m' });
  const refresh = crypto.randomBytes(40).toString('hex');
  const rt = new RefreshToken({ token: refresh, userId: user._id, expiresAt: new Date(Date.now() + 7*24*3600*1000) });
  await rt.save();
  res.json({ accessToken, refreshToken: refresh });
});

// Mount validate-token router
router.use('/validate-token', validateTokenRouter);

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    if (!req.user || !req.user.sub) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const user = await Patient.findById(req.user.sub)
      .select('-password')  // Exclude password
      .lean()
      .exec();
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ 
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Error in /me endpoint:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// refresh token
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  const rec = await RefreshToken.findOne({ token: refreshToken }).exec();
  if (!rec) return res.status(401).json({ error: 'invalid_refresh' });
  if (rec.expiresAt < new Date()) {
    await RefreshToken.deleteOne({ _id: rec._id }).exec();
    return res.status(401).json({ error: 'expired_refresh' });
  }
  const user = await Patient.findById(rec.userId).exec();
  if (!user) return res.status(401).json({ error: 'invalid_refresh' });
  // rotate refresh token: delete old and issue new
  await RefreshToken.deleteOne({ _id: rec._id }).exec();
  const newRefresh = crypto.randomBytes(40).toString('hex');
  const newRec = new RefreshToken({ token: newRefresh, userId: user._id, expiresAt: new Date(Date.now() + 7*24*3600*1000) });
  await newRec.save();
  const accessToken = jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET || 'dev', { expiresIn: '15m' });
  res.json({ accessToken, refreshToken: newRefresh });
});

// logout (revoke refresh)
router.post('/logout', async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) await RefreshToken.deleteOne({ token: refreshToken }).exec();
  res.json({ ok: true });
});



module.exports = router;
