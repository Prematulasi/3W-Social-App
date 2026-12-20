const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const { wrap, httpError, escapeRegex, paginate } = require('../utils/helpers');
const { uploadImage } = require('../utils/cloudinary');
const { usernameRe } = require('./authController');

exports.getUser = wrap(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw httpError(404, 'User not found');
  const user = await User.findById(id);
  if (!user) throw httpError(404, 'User not found');

  const { page, limit, skip } = paginate(req);
  const [posts, totalPosts, likeAgg] = await Promise.all([
    Post.find({ user: id }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate(Post.POPULATE),
    Post.countDocuments({ user: id }),
    Post.aggregate([{ $match: { user: user._id } }, { $group: { _id: null, likes: { $sum: { $size: '$likes' } } } }]),
  ]);

  const isOwner = !!req.user && String(req.user._id) === id;
  res.json({
    user: user.toPublic(isOwner),
    stats: { totalPosts, totalLikes: likeAgg[0]?.likes || 0 },
    posts,
    page,
    pages: Math.ceil(totalPosts / limit) || 1,
  });
});

exports.updateProfile = wrap(async (req, res) => {
  const user = req.user;
  let renamed = false;

  if (req.body.username !== undefined) {
    const username = String(req.body.username).trim();
    if (!usernameRe.test(username)) throw httpError(400, 'Username must be 3-20 characters: letters, numbers or underscores');
    if (username !== user.username) {
      const taken = await User.findOne({ _id: { $ne: user._id }, username: new RegExp(`^${escapeRegex(username)}$`, 'i') });
      if (taken) throw httpError(409, 'That username is taken');
      user.username = username;
      renamed = true;
    }
  }
  if (req.file) user.profileImage = await uploadImage(req.file.buffer, 'orbit-social/avatars', { width: 400, height: 400, crop: 'fill', gravity: 'face' });

  await user.save();

  // Keep denormalised usernames in posts, likes and comments consistent.
  if (renamed) {
    const opts = { timestamps: false };
    await Promise.all([
      Post.updateMany({ user: user._id }, { $set: { username: user.username } }, opts),
      Post.updateMany({ 'likes.user': user._id }, { $set: { 'likes.$[l].username': user.username } }, { ...opts, arrayFilters: [{ 'l.user': user._id }] }),
      Post.updateMany({ 'comments.user': user._id }, { $set: { 'comments.$[c].username': user.username } }, { ...opts, arrayFilters: [{ 'c.user': user._id }] }),
    ]);
  }
  res.json({ user });
});
