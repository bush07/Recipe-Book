const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { USERS, RECIPES, PENDING_RECIPES } = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// Generate default password: first 3 letters of name + DOB (YYYYMMDD) + @
function generateDefaultPassword(fullName, dob) {
  const prefix = fullName.replace(/\s/g, '').slice(0, 3);
  const dobFormatted = dob.replace(/-/g, '');
  return `${prefix}${dobFormatted}@`;
}

// GET /api/users — admin only, list all users
router.get('/', requireAdmin, (req, res) => {
  const users = USERS.map(u => ({
    id: u.id, username: u.username, fullName: u.fullName,
    dob: u.dob, role: u.role, locked: u.locked
  }));
  res.json(users);
});

// POST /api/users — admin only, register new user
router.post('/', requireAdmin, (req, res) => {
  const { username, fullName, dob, role } = req.body;
  if (!username || !fullName || !dob || !role)
    return res.status(400).json({ error: 'username, fullName, dob, and role are required.' });
  if (USERS.find(u => u.username === username))
    return res.status(409).json({ error: 'Username already exists.' });

  const defaultPassword = generateDefaultPassword(fullName, dob);
  const passwordHash = bcrypt.hashSync(defaultPassword, 10);

  const newUser = {
    id: uuidv4(), username, fullName, dob,
    passwordHash, role: role === 'admin' ? 'admin' : 'member',
    locked: false, failedAttempts: 0, lockUntil: null, favorites: []
  };
  USERS.push(newUser);

  res.status(201).json({
    message: 'User created.',
    user: { id: newUser.id, username, fullName, role: newUser.role },
    defaultPassword // In production: send via email, never expose in API response
  });
});

// PUT /api/users/:id/role — admin only
router.put('/:id/role', requireAdmin, (req, res) => {
  const { role } = req.body;
  if (!['admin', 'member'].includes(role))
    return res.status(400).json({ error: 'Role must be admin or member.' });

  const user = USERS.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  // Prevent demoting last admin
  if (user.role === 'admin' && role === 'member') {
    const adminCount = USERS.filter(u => u.role === 'admin').length;
    if (adminCount <= 1) return res.status(400).json({ error: 'Cannot demote the last admin.' });
  }

  user.role = role;
  res.json({ message: `User role updated to ${role}.` });
});

// DELETE /api/users/:id — admin only
router.delete('/:id', requireAdmin, (req, res) => {
  const idx = USERS.findIndex(u => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });

  if (USERS[idx].role === 'admin') {
    const adminCount = USERS.filter(u => u.role === 'admin').length;
    if (adminCount <= 1) return res.status(400).json({ error: 'Cannot delete the last admin.' });
  }

  USERS.splice(idx, 1);
  res.json({ message: 'User deleted.' });
});

// GET /api/users/me/favorites
router.get('/me/favorites', requireAuth, (req, res) => {
  const favIds = req.user.favorites || [];
  const favRecipes = RECIPES.filter(r => favIds.includes(r.id));
  res.json(favRecipes);
});

// POST /api/users/me/favorites/:recipeId
router.post('/me/favorites/:recipeId', requireAuth, (req, res) => {
  if (!req.user.favorites) req.user.favorites = [];
  if (!req.user.favorites.includes(req.params.recipeId)) {
    req.user.favorites.push(req.params.recipeId);
  }
  res.json({ message: 'Added to favorites.', favorites: req.user.favorites });
});

// DELETE /api/users/me/favorites/:recipeId
router.delete('/me/favorites/:recipeId', requireAuth, (req, res) => {
  req.user.favorites = (req.user.favorites || []).filter(id => id !== req.params.recipeId);
  res.json({ message: 'Removed from favorites.', favorites: req.user.favorites });
});

// GET /api/users/me/submissions
router.get('/me/submissions', requireAuth, (req, res) => {
  const approved = RECIPES.filter(r => r.submittedBy === req.user.username);
  const pending = PENDING_RECIPES.filter(r => r.submittedBy === req.user.username);
  res.json({ approved, pending });
});

// GET /api/users/admin/stats
router.get('/admin/stats', requireAdmin, (req, res) => {
  res.json({
    totalRecipes: RECIPES.filter(r => r.status === 'approved').length,
    pendingRecipes: PENDING_RECIPES.length,
    totalUsers: USERS.length,
    totalAdmins: USERS.filter(u => u.role === 'admin').length,
    totalMembers: USERS.filter(u => u.role === 'member').length,
  });
});

module.exports = router;
