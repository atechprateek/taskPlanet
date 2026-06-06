require('dotenv').config();
const express   = require('express');
const mongoose  = require('mongoose');
const cors      = require('cors');
const auth      = require('./middleware/auth');
const authCtrl  = require('./controllers/authController');
const postCtrl  = require('./controllers/postController');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json({ limit: '10mb' }));

// Auth routes
app.post('/api/auth/signup', authCtrl.signup);
app.post('/api/auth/login',  authCtrl.login);
app.get( '/api/auth/me',     auth, authCtrl.getMe);

// Post routes
app.post('/api/posts',                        auth, postCtrl.createPost);
app.get( '/api/posts',                        auth, postCtrl.getFeed);
app.post('/api/posts/:id/like',               auth, postCtrl.toggleLike);
app.post('/api/posts/:id/comments',           auth, postCtrl.addComment);
app.delete('/api/posts/:id/comments/:commentId', auth, postCtrl.deleteComment);

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
