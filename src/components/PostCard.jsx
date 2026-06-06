import { useState } from 'react';
import { toggleLike } from '../services/api';
import CommentSection from './CommentSection';

function timeAgo(dateStr) {
  const diff  = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export default function PostCard({ post, currentUser }) {
  const [liked, setLiked]             = useState(post.likes?.includes(currentUser?.username));
  const [likesCount, setLikesCount]   = useState(post.likesCount || 0);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
  const [showComments, setShowComments]   = useState(false);
  const [expanded, setExpanded]           = useState(false);
  const [following, setFollowing]         = useState(false);

  const initials = (name) => (name || 'U').slice(0, 2).toUpperCase();

  const handleLike = async () => {
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikesCount((n) => (wasLiked ? n - 1 : n + 1));
    try {
      await toggleLike(post._id);
    } catch {
      setLiked(wasLiked);
      setLikesCount((n) => (wasLiked ? n + 1 : n - 1));
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: `Post by @${post.username}`, text: post.text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
  };

  const isLong = post.text && post.text.length > 180;

  return (
    <div className="post-card">
      <div className="post-card-header">
        <div className="post-author-avatar">
          {post.userAvatar
            ? <img src={post.userAvatar} alt={post.username} />
            : initials(post.username)
          }
        </div>

        <div className="post-author-info">
          <div className="post-author-name">
            {post.username}
            {post.username === 'nitin3w' && ' 👑'}
          </div>
          <div className="post-author-handle">@{post.username}</div>
          <div className="post-time">{timeAgo(post.createdAt)}</div>
        </div>

        {post.username !== currentUser?.username && (
          <button
            className={`follow-btn${following ? ' following' : ''}`}
            onClick={() => setFollowing((f) => !f)}
          >
            {following ? 'Following' : 'Follow'}
          </button>
        )}
      </div>

      <div className="post-body">
        {post.text && (
          <>
            <p className={`post-text${isLong && !expanded ? ' post-text-collapsed' : ''}`}>
              {post.text}
            </p>
            {isLong && (
              <button className="read-more-btn" onClick={() => setExpanded((e) => !e)}>
                {expanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </>
        )}

        {post.image && (
          <img
            className="post-image"
            src={post.image}
            alt="post"
            loading="lazy"
          />
        )}
      </div>

      <div className="post-footer">
        <button
          className={`post-reaction-btn${liked ? ' liked' : ''}`}
          onClick={handleLike}
        >
          <span className="react-icon">{liked ? '❤️' : '🤍'}</span>
          <span className="react-count">{likesCount}</span>
        </button>

        <button
          className="post-reaction-btn"
          onClick={() => setShowComments((s) => !s)}
        >
          <span className="react-icon">💬</span>
          <span className="react-count">{commentsCount}</span>
        </button>

        <button className="post-reaction-btn" onClick={handleShare}>
          <span className="react-icon">↗️</span>
          <span className="react-count">0</span>
        </button>
      </div>

      {showComments && (
        <CommentSection
          postId={post._id}
          comments={post.comments || []}
          currentUser={currentUser}
          onCountChange={setCommentsCount}
        />
      )}
    </div>
  );
}
