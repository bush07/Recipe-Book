const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { USERS, SESSIONS } = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const FAILED_ATTEMPTS = {}; // username -> { count, lockUntil }

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'Username and password required.' });

  const user = USERS.find(u => u.username === username);

  // Rate limiting: lock after 5 failed attempts for 15 minutes
  const attempts = FAILED_ATTEMPTS[username] || { count: 0, lockUntil: null };
  if (attempts.lockUntil && Date.now() < attempts.lockUntil) {
    const remaining = Math.ceil((attempts.lockUntil - Date.now()) / 60000);
    return res.status(429).json({ error: `Account locked. Try again in ${remaining} minute(s).` });
  }

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    attempts.count = (attempts.count || 0) + 1;
    if (attempts.count >= 5) {
      attempts.lockUntil = Date.now() + 15 * 60 * 1000;
      attempts.count = 0;
    }
    FAILED_ATTEMPTS[username] = attempts;
    const remaining = 5 - attempts.count;
    const requireCaptcha = attempts.count >= 3;
    return res.status(401).json({
      error: 'Invalid credentials.',
      attemptsLeft: remaining,
      requireCaptcha
    });
  }

  // Successful login — reset attempts
  FAILED_ATTEMPTS[username] = { count: 0, lockUntil: null };

  const sessionId = uuidv4();
  SESSIONS[sessionId] = { userId: user.id, lastActive: Date.now() };

  res.json({
    sessionId,
    user: {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role
    }
  });
});

// POST /api/auth/logout
router.post('/logout', requireAuth, (req, res) => {
  delete SESSIONS[req.sessionId];
  res.json({ message: 'Logged out successfully.' });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  const u = req.user;
  res.json({ id: u.id, username: u.username, fullName: u.fullName, role: u.role });
});

// PUT /api/auth/change-password
router.put('/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword)
    return res.status(400).json({ error: 'Both current and new passwords required.' });
  if (!bcrypt.compareSync(currentPassword, req.user.passwordHash))
    return res.status(401).json({ error: 'Current password is incorrect.' });
  if (newPassword.length < 8)
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });

  req.user.passwordHash = bcrypt.hashSync(newPassword, 10);
  res.json({ message: 'Password changed successfully.' });
});

module.exports = router;
