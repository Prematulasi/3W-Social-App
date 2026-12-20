const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { wrap, httpError, escapeRegex } = require('../utils/helpers');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
exports.usernameRe = /^[a-zA-Z0-9_]{3,20}$/;

exports.signup = wrap(async (req, res) => {
  const username = String(req.body.username || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!exports.usernameRe.test(username)) throw httpError(400, 'Username must be 3-20 characters: letters, numbers or underscores');
  if (!emailRe.test(email)) throw httpError(400, 'Enter a valid email address');
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');
  if (await User.findOne({ email })) throw httpError(409, 'An account with this email already exists');
  if (await User.findOne({ username: new RegExp(`^${escapeRegex(username)}$`, 'i') })) throw httpError(409, 'That username is taken');

  const user = await User.create({ username, email, password });
  res.status(201).json({ token: sign(user._id), user });
});

exports.login = wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) throw httpError(400, 'Email and password are required');

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw httpError(401, 'Invalid email or password');
  res.json({ token: sign(user._id), user });
});

exports.me = (req, res) => res.json({ user: req.user });
