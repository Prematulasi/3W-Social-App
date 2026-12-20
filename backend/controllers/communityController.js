const Post = require('../models/Post');
const User = require('../models/User');
const { wrap, paginate } = require('../utils/helpers');

exports.overview = wrap(async (req, res) => {
  const { page, limit, skip } = paginate(req);
  const hasComments = { 'comments.0': { $exists: true } };

  const [posts, totalPosts, totalUsers, commentAgg, discussions, commentActivity, postActivity] = await Promise.all([
    Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit).populate(Post.POPULATE),
    Post.countDocuments(),
    User.countDocuments(),
    Post.aggregate([{ $group: { _id: null, comments: { $sum: { $size: '$comments' } }, likes: { $sum: { $size: '$likes' } } } }]),
    Post.aggregate([
      { $match: hasComments },
      { $addFields: { lastCommentAt: { $max: '$comments.createdAt' } } },
      { $sort: { lastCommentAt: -1 } },
      { $limit: 5 },
      { $project: { text: 1, imageUrl: 1, username: 1, commentCount: { $size: '$comments' }, lastCommentAt: 1 } },
    ]),
    Post.aggregate([
      { $match: hasComments },
      { $unwind: '$comments' },
      { $sort: { 'comments.createdAt': -1 } },
      { $limit: 8 },
      { $project: { postId: '$_id', _id: 0, type: { $literal: 'comment' }, username: '$comments.username', text: '$comments.text', createdAt: '$comments.createdAt' } },
    ]),
    Post.find().sort({ createdAt: -1 }).limit(8).select('username text imageUrl createdAt'),
  ]);

  const activity = [
    ...commentActivity,
    ...postActivity.map((p) => ({ type: 'post', postId: p._id, username: p.username, text: p.text || 'shared a photo', createdAt: p.createdAt })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  res.json({
    stats: { members: totalUsers, posts: totalPosts, comments: commentAgg[0]?.comments || 0, likes: commentAgg[0]?.likes || 0 },
    discussions,
    activity,
    posts,
    page,
    pages: Math.ceil(totalPosts / limit) || 1,
  });
});

const ranked = (field) =>
  wrap(async (req, res) => {
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 30);
    const docs = await Post.aggregate([
      { $addFields: { score: { $size: `$${field}` } } },
      { $match: { score: { $gt: 0 } } },
      { $sort: { score: -1, createdAt: -1 } },
      { $limit: limit },
    ]);
    await Post.populate(docs, Post.POPULATE);
    res.json({ posts: docs, page: 1, pages: 1 });
  });

exports.mostLiked = ranked('likes');
exports.mostCommented = ranked('comments');
