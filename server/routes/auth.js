const express = require('express');
const router = express.Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');

// ── Step 1: Redirect user to GitHub login page ──
router.get('/github', passport.authenticate('github', {
  scope: ['user:email', 'repo'],
  session: false, // we use JWT, not sessions
}));

// ── Step 2: GitHub redirects back here after login ──
router.get(
  '/github/callback',
  passport.authenticate('github', {
    session: false,
    failureRedirect: `${process.env.CLIENT_URL}/login?error=auth_failed`,
  }),
  (req, res) => {
    // Sign a JWT with the user's MongoDB _id
    const token = jwt.sign(
      { id: req.user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' } // token valid for 7 days
    );

    // Send JWT as a secure httpOnly cookie
    // httpOnly = JS on the frontend cannot read it (XSS protection)
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    });

    // Redirect to the dashboard after successful login
    res.redirect(`${process.env.CLIENT_URL}/dashboard`);
  }
);

// ── Logout: clear the cookie ──
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;