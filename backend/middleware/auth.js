const jwt = require('jsonwebtoken');
const User = require('../models/User');

const tokenFrom = (req) => {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
};

exports.protect = async (req, res, next) => {
  try {
    const token = tokenFrom(req);
    if (!token) return res.status(401).json({ message: 'Please log in to continue' });
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id);
    if (!user) return res.status(401).json({ message: 'Account no longer exists' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired. Please log in again' });
  }
};

// Attaches req.user when a valid token is present, never rejects.
exports.optionalAuth = async (req, res, next) => {
  try {
    const token = tokenFrom(req);
    if (token) {
      const { id } = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(id);
    }
  } catch {}
  next();
};
