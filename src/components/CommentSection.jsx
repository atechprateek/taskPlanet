import { useState } from 'react';
import { addComment, deleteComment } from '../services/api';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export default function CommentSection({ postId, comments: initialComments, currentUser, onCountChange }) {
  const [comments, setComments] = useState(initialComments || []);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);

  const initials = (name) => (name || 'U').slice(0, 2).toUpperCase();

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    try {
      const { data } = await addComment(postId, trimmed);
      setComments((prev) => [...prev, data.comment]);
      onCountChange(data.commentsCount);
      setInput('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await deleteComment(postId, commentId);
      const updated = comments.filter((c) => c._id !== commentId);
      setComments(updated);
      onCountChange(updated.length);
    } catch (err) {
      console.error(err);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="comments-section">
      <div className="comment-input-row">
        <div className="comment-avatar">
          {initials(currentUser?.username)}
        </div>
        <div className="comment-input-wrap">
          <input
            className="comment-input"
            placeholder="Write a comment..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={500}
          />
          <button
            className="comment-send-btn"
            onClick={handleSend}
            disabled={!input.trim() || loading}
          >
          </button>
        </div>
      </div>
      {comments.length > 0 && (
        <div className="comments-list">
          {comments.map((c) => (
            <div key={c._id} className="comment-item">
              <div className="comment-avatar" style={{ width: 28, height: 28, fontSize: '0.65rem' }}>
                {initials(c.username)}
              </div>
              <div className="comment-bubble">
                <div className="comment-username">@{c.username}</div>
                <div className="comment-text">{c.text}</div>
                <div className="comment-time">{timeAgo(c.createdAt)}</div>
                {c.username === currentUser?.username && (
                  <button
                    className="comment-delete-btn"
                    onClick={() => handleDelete(c._id)}
                    title="Delete"
                  >
                    🗑
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
