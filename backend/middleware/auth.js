const { SESSIONS, USERS } = require('../db');

function requireAuth(req, res, next) {
  // Read session ID from header only (no cookie-parser needed)
  const sessionId = req.headers['x-session-id'];
  if (!sessionId || !SESSIONS[sessionId]) {
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }
  const session = SESSIONS[sessionId];
  // Session timeout: 30 minutes of inactivity
  if (Date.now() - session.lastActive > 30 * 60 * 1000) {
    delete SESSIONS[sessionId];
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
  const user = USERS.find(u => u.id === session.userId);
  if (!user) return res.status(401).json({ error: 'User not found.' });
  session.lastActive = Date.now();
  req.user = user;
  req.sessionId = sessionId;
  next();
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    next();
  });
}

module.exports = { requireAuth, requireAdmin };
