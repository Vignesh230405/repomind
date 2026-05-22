const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Attach this to any route that requires login
const requireAuth = async (req, res, next) => {
  try {
    // Read the JWT from the httpOnly cookie
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Verify the token signature and expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch the full user from MongoDB
    const user = await User.findById(decoded.id).select('-__v');

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // Attach user to request so route handlers can use it
    req.user = user;
    next();
  } catch (error) {
    // Token expired or tampered with
    res.clearCookie('token');
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

module.exports = requireAuth;