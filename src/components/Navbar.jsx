import { useState } from 'react';

export default function Navbar({ user, onLogout }) {
  const [search, setSearch] = useState('');

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : 'U';

  const points = user?.points ?? 50;
  const wallet = user?.wallet ?? 0;

  return (
    <>
      <header className="header">
        <span className="header-title">Social</span>

        <div className="header-badge">
          <span className="star">⭐</span>
          <span>{points}</span>
        </div>

        <div className="header-wallet">
          ₹{wallet.toFixed(2)}
        </div>

        <button className="header-icon-btn" title="Notifications">
          🔔
          <span className="notif-dot" />
        </button>

        <div
          className="header-avatar"
          title={user?.username}
          onClick={onLogout}
          style={{ position: 'relative' }}
        >
          {user?.avatar
            ? <img src={user.avatar} alt={user.username} />
            : initials
          }
        </div>
      </header>

      <div className="search-bar-row" style={{ marginTop: 'var(--header-h)' }}>
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search promotions, users, posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="header-icon-btn">🌙</button>
        <div className="header-avatar" style={{ width: 34, height: 34, fontSize: '0.78rem' }}>
          {initials}
        </div>
      </div>
    </>
  );
}
