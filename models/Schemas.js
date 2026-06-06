const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  avatar:   { type: String, default: '' },
  points:   { type: Number, default: 50 },
  wallet:   { type: Number, default: 0 },
}, { timestamps: true });

const CommentSchema = new mongoose.Schema({
  username:  { type: String, required: true },
  text:      { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
});

const PostSchema = new mongoose.Schema({
  username:      { type: String, required: true },
  userAvatar:    { type: String, default: '' },
  text:          { type: String, default: '' },
  image:         { type: String, default: '' },
  likes:         { type: [String], default: [] },
  likesCount:    { type: Number, default: 0 },
  comments:      { type: [CommentSchema], default: [] },
  commentsCount: { type: Number, default: 0 },
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);
const Post = mongoose.model('Post', PostSchema);

module.exports = { User, Post };
