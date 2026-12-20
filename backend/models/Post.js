const mongoose = require('mongoose');
const { Schema } = mongoose;

const likeSchema = new Schema(
  { user: { type: Schema.Types.ObjectId, ref: 'User', required: true }, username: { type: String, required: true } },
  { _id: false }
);

const commentSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 300 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    username: { type: String, required: true },
    text: { type: String, trim: true, maxlength: 1000, default: '' },
    imageUrl: { type: String, default: '' },
    likes: [likeSchema],
    comments: [commentSchema],
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });

const Post = mongoose.model('Post', postSchema);
Post.POPULATE = [
  { path: 'user', select: 'username profileImage' },
  { path: 'comments.user', select: 'username profileImage' },
];

module.exports = Post;
