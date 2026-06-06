import { useState, useRef } from 'react';
import { createPost } from '../services/api';

export default function CreatePost({ user, onPostCreated }) {
  const [text, setText]         = useState('');
  const [image, setImage]       = useState('');
  const [preview, setPreview]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [activeTab, setActiveTab] = useState('All Posts');
  const fileRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPreview(ev.target.result);
      setImage(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!text.trim() && !image) return;
    setLoading(true);
    try {
      const { data } = await createPost({
        text: text.trim(),
        image,
        userAvatar: user?.avatar || '',
      });
      onPostCreated(data.post);
      setText('');
      setImage('');
      setPreview('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const canPost = (text.trim() || image) && !loading;

  return (
    <div className="create-post-card">
      <div className="create-post-header">
        <span className="create-post-title">Create Post</span>
        <div className="create-post-tabs">
          {['All Posts', 'Promotions'].map((tab) => (
            <button
              key={tab}
              className={`create-tab ${activeTab === tab ? 'active' : 'inactive'}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <textarea
        className="post-input"
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
      />

      {preview && (
        <div className="image-preview-wrap">
          <img src={preview} alt="preview" />
          <button
            className="remove-img-btn"
            onClick={() => { setPreview(''); setImage(''); }}
          >
            ✕
          </button>
        </div>
      )}

      <div className="post-actions-row">
        <div className="post-action-btns">
          <button
            className="post-action-icon"
            title="Add image"
            onClick={() => fileRef.current?.click()}
          >
            📷
          </button>
          <input
            type="file"
            accept="image/*"
            ref={fileRef}
            style={{ display: 'none' }}
            onChange={handleImageChange}
          />
          <button className="post-action-icon" title="Add emoji">😊</button>
          <button className="post-action-icon" title="More options">☰</button>

          <button className="promote-btn">
            📢 Promote
          </button>
        </div>

        <button
          className="post-submit-btn"
          onClick={handleSubmit}
          disabled={!canPost}
        >
          ➤ {loading ? 'Posting...' : 'Post'}
        </button>
      </div>
    </div>
  );
}
