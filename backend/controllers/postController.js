const mongoose = require('mongoose');
const Post = require('../models/Post');
const { wrap, httpError, paginate } = require('../utils/helpers');
const { uploadImage } = require('../utils/cloudinary');

const load = (id) => Post.findById(id).populate(Post.POPULATE);
const checkId = (id) => { if (!mongoose.isValidObjectId(id)) throw httpError(404, 'Post not found'); };

exports.list = wrap(async (req, res) => {
  const { page, limit, skip } = paginate(req);
  const [posts, total] = await Promise.all([
    Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit).populate(Post.POPULATE),
    Post.countDocuments(),
  ]);
  res.json({ posts, page, pages: Math.ceil(total / limit) || 1, total });
});

exports.create = wrap(async (req, res) => {
  const text = String(req.body.text || '').trim();
  if (text.length > 1000) throw httpError(400, 'Post text cannot exceed 1000 characters');
  if (!text && !req.file) throw httpError(400, 'Write something or add an image before publishing');

  const imageUrl = req.file ? await uploadImage(req.file.buffer, 'orbit-social/posts') : '';
  const post = await Post.create({ user: req.user._id, username: req.user.username, text, imageUrl });
  await post.populate(Post.POPULATE);
  res.status(201).json({ post });
});

exports.getOne = wrap(async (req, res) => {
  checkId(req.params.id);
  const post = await load(req.params.id);
  if (!post) throw httpError(404, 'Post not found');
  res.json({ post });
});

// Toggle like. Atomic conditions guarantee one like per user even under concurrent requests.
exports.toggleLike = wrap(async (req, res) => {
  checkId(req.params.id);
  const { id } = req.params;
  const uid = req.user._id;
  const alreadyLiked = await Post.exists({ _id: id, 'likes.user': uid });

  if (alreadyLiked) await Post.updateOne({ _id: id }, { $pull: { likes: { user: uid } } }, { timestamps: false });
  else await Post.updateOne({ _id: id, 'likes.user': { $ne: uid } }, { $push: { likes: { user: uid, username: req.user.username } } }, { timestamps: false });

  const post = await load(id);
  if (!post) throw httpError(404, 'Post not found');
  res.json({ post, liked: !alreadyLiked });
});

exports.comment = wrap(async (req, res) => {
  checkId(req.params.id);
  const text = String(req.body.text || '').trim();
  if (!text) throw httpError(400, 'Comment cannot be empty');
  if (text.length > 300) throw httpError(400, 'Comment cannot exceed 300 characters');

  const result = await Post.updateOne(
    { _id: req.params.id },
    { $push: { comments: { user: req.user._id, username: req.user.username, text } } },
    { timestamps: false }
  );
  if (!result.matchedCount) throw httpError(404, 'Post not found');
  res.status(201).json({ post: await load(req.params.id) });
});

exports.remove = wrap(async (req, res) => {
  checkId(req.params.id);
  const post = await Post.findById(req.params.id);
  if (!post) throw httpError(404, 'Post not found');
  if (String(post.user) !== String(req.user._id)) throw httpError(403, 'You can only delete your own posts');
  await post.deleteOne();
  res.json({ message: 'Post deleted', id: post._id });
});
