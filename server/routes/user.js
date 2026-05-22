const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');

// GET /api/me — returns the logged-in user's profile
// Protected: requireAuth runs first, attaches req.user
router.get('/me', requireAuth, (req, res) => {
  res.json({
    id: req.user._id,
    username: req.user.username,
    displayName: req.user.displayName,
    avatar: req.user.avatar,
    email: req.user.email,
  });
});

module.exports = router;