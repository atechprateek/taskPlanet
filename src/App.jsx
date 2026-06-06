import { useState, useEffect, useCallback } from 'react';
import './globals.css';
import Navbar       from './components/Navbar';
import CreatePost   from './components/CreatePost';
import PostCard     from './components/PostCard';
import { login, signup, getFeed } from './services/api';

const TABS = ['All Post', 'For You', 'Most Liked', 'Most Commented', 'Most Shared'];
const SORT_MAP = {
  'All Post':       'newest',
  'For You':        'newest',
  'Most Liked':     'liked',
  'Most Commented': 'commented',
  'Most Shared':    'newest',
};

const NAV_ITEMS = [
  { icon: '🏠', label: 'Home' },
  { icon: '📋', label: 'Tasks' },
  { icon: '🌐', label: 'Social', active: true },
  { icon: '🏆', label: 'Leader Board' },
  { icon: '💬', label: 'Chat' },
];

function AuthPage({ onAuth }) {
  const [mode, setMode]     = useState('login'); // 'login' | 'signup'
  const [form, setForm]     = useState({ username: '', email: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async () => {
    setError('');
    if (!form.email || !form.password) { setError('Email and password are required.'); return; }
    if (mode === 'signup' && !form.username) { setError('Username is required.'); return; }
    setLoading(true);
    try {
      const fn = mode === 'login' ? login : signup;
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : { username: form.username, email: form.email, password: form.password };
      const { data } = await fn(payload);
      localStorage.setItem('tp_token', data.token);
      localStorage.setItem('tp_user',  JSON.stringify(data.user));
      onAuth(data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter') handleSubmit(); };

  return (
    <div className="auth-page">
      <div className="auth-logo">
        <div className="auth-logo-icon">🌐</div>
        <div className="auth-logo-title">TaskPlanet</div>
        <div className="auth-logo-subtitle">Tasks & Rewards Social Network</div>
      </div>

      <div className="auth-card">
        <div className="auth-card-title">
          {mode === 'login' ? 'Welcome Back!' : 'Create Account'}
        </div>

        {error && (
          <div className="auth-error">⚠️ {error}</div>
        )}

        {mode === 'signup' && (
          <div className="auth-field">
            <label className="auth-label">Username</label>
            <input
              className="auth-input"
              placeholder="e.g. john_doe"
              value={form.username}
              onChange={set('username')}
              onKeyDown={handleKey}
              autoComplete="username"
            />
          </div>
        )}

        <div className="auth-field">
          <label className="auth-label">Email</label>
          <input
            className="auth-input"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={set('email')}
            onKeyDown={handleKey}
            autoComplete="email"
          />
        </div>

        <div className="auth-field">
          <label className="auth-label">Password</label>
          <input
            className="auth-input"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={set('password')}
            onKeyDown={handleKey}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        </div>

        <button
          className="auth-submit-btn"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Sign Up'}
        </button>

        <div className="auth-toggle">
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
          <button
            className="auth-toggle-btn"
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
          >
            {mode === 'login' ? 'Sign Up' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Feed({ user }) {
  const [posts, setPosts]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [pages, setPages]     = useState(1);
  const [activeTab, setActiveTab] = useState('All Post');
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchPosts = useCallback(async (sort, pg, append = false) => {
    try {
      const { data } = await getFeed(sort, pg);
      setPosts((prev) => append ? [...prev, ...data.posts] : data.posts);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    setPage(1);
    fetchPosts(SORT_MAP[activeTab], 1, false);
  }, [activeTab, fetchPosts]);

  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
  };

  const handleLoadMore = async () => {
    const next = page + 1;
    setLoadingMore(true);
    setPage(next);
    await fetchPosts(SORT_MAP[activeTab], next, true);
  };

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  return (
    <>
      <CreatePost user={user} onPostCreated={handlePostCreated} />

      <div className="feed-tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`feed-tab${activeTab === tab ? ' active' : ''}`}
            onClick={() => handleTabChange(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="feed-loading">
          <div className="spinner" />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Loading posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <div className="feed-empty">
          <div className="feed-empty-icon">📭</div>
          <div className="feed-empty-text">No posts yet</div>
          <div className="feed-empty-sub">Be the first to share something!</div>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <PostCard key={post._id} post={post} currentUser={user} />
          ))}

          {page < pages && (
            <button className="load-more-btn" onClick={handleLoadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading...' : 'Load More Posts'}
            </button>
          )}
        </>
      )}
    </>
  );
}

export default function App() {
  const [user, setUser]       = useState(() => {
    const saved = localStorage.getItem('tp_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeNav, setActiveNav] = useState('Social');

  const handleAuth = (u) => setUser(u);

  const handleLogout = () => {
    if (!window.confirm('Log out?')) return;
    localStorage.removeItem('tp_token');
    localStorage.removeItem('tp_user');
    setUser(null);
  };

  if (!user) return <AuthPage onAuth={handleAuth} />;

  return (
    <div className="app-wrapper">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="page-content">
        <Feed user={user} />
      </main>

      <nav className="bottom-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            className={`nav-item${activeNav === item.label ? ' active' : ''}`}
            onClick={() => setActiveNav(item.label)}
          >
            {item.label === 'Social' ? (
              <div className="nav-icon-social">{item.icon}</div>
            ) : (
              <span className="nav-icon">{item.icon}</span>
            )}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
