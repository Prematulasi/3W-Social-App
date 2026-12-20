const Post = require('../models/Post');
const User = require('../models/User');
const { wrap, escapeRegex, paginate } = require('../utils/helpers');

exports.posts = wrap(async (req, res) => {
  const { page, limit, skip } = paginate(req);
  const q = String(req.query.q || '').trim().slice(0, 60);
  const filter = q ? { $or: [{ text: new RegExp(escapeRegex(q), 'i') }, { username: new RegExp(escapeRegex(q), 'i') }] } : {};
  const [posts, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate(Post.POPULATE),
    Post.countDocuments(filter),
  ]);
  res.json({ posts, page, pages: Math.ceil(total / limit) || 1, total });
});

// With no query this returns the newest members.
exports.users = wrap(async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 30);
  const limit = Math.min(parseInt(req.query.limit, 10) || 8, 20);
  const filter = q ? { username: new RegExp(escapeRegex(q), 'i') } : {};
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(limit);
  const counts = await Post.aggregate([{ $match: { user: { $in: users.map((u) => u._id) } } }, { $group: { _id: '$user', n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  res.json({ users: users.map((u) => ({ ...u.toPublic(), postCount: map[String(u._id)] || 0 })) });
});
