const { Post } = require('../models/Schemas');

exports.createPost = async (req, res) => {
  try {
    const { text, image } = req.body;
    if (!text && !image)
      return res.status(400).json({ message: 'Post must have text or an image' });

    const post = await Post.create({
      username:   req.user.username,
      userAvatar: req.body.userAvatar || '',
      text:       text || '',
      image:      image || '',
    });
    res.status(201).json({ post });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getFeed = async (req, res) => {
  try {
    const { sort = 'newest', page = 1 } = req.query;
    const limit = 10;
    const skip  = (Number(page) - 1) * limit;

    const sortMap = {
      newest:   { createdAt: -1 },
      liked:    { likesCount: -1 },
      commented:{ commentsCount: -1 },
    };
    const sortObj = sortMap[sort] || sortMap.newest;

    const [posts, total] = await Promise.all([
      Post.find().sort(sortObj).skip(skip).limit(limit).lean(),
      Post.countDocuments(),
    ]);

    res.json({ posts, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    const username = req.user.username;
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const liked = post.likes.includes(username);
    if (liked) {
      await Post.findByIdAndUpdate(id, {
        $pull: { likes: username },
        $inc:  { likesCount: -1 },
      });
    } else {
      await Post.findByIdAndUpdate(id, {
        $addToSet: { likes: username },
        $inc:      { likesCount: 1 },
      });
    }
    res.json({ liked: !liked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    if (!text || !text.trim())
      return res.status(400).json({ message: 'Comment text required' });

    const comment = { username: req.user.username, text: text.trim() };
    const post = await Post.findByIdAndUpdate(
      id,
      { $push: { comments: comment }, $inc: { commentsCount: 1 } },
      { new: true }
    );
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const newComment = post.comments[post.comments.length - 1];
    res.status(201).json({ comment: newComment, commentsCount: post.commentsCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const post = await Post.findById(id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = post.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.username !== req.user.username)
      return res.status(403).json({ message: 'Not your comment' });

    await Post.findByIdAndUpdate(id, {
      $pull: { comments: { _id: commentId } },
      $inc:  { commentsCount: -1 },
    });
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
