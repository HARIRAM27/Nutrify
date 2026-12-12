import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Calendar, Bell, Leaf } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { formatReadableDate } from '../../utils/nutrition';
import ThemeToggle from './ThemeToggle';

export function Navbar() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [showNotif, setShowNotif] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (trimmed) {
      navigate(`/foods?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/foods');
    }
  };

  const initials = (user?.name || user?.email || 'N').slice(0, 1).toUpperCase();

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <Link
          to={isAdmin ? '/admin/dashboard' : '/dashboard'}
          className="brand-logo"
          style={{ flexShrink: 0 }}
        >
          <span className="brand-mark">
            <Leaf size={18} />
          </span>
          <span className="navbar-brand-text">NUTRIFY</span>
        </Link>

        <form className="navbar-search-form" onSubmit={handleSearchSubmit}>
          <Search size={16} className="navbar-search-icon" />
          <input
            type="search"
            className="navbar-search-input"
            placeholder="Search foods (e.g., Paneer, Oats, Apple)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search foods"
          />
        </form>
      </div>

      <div className="navbar-right">
        <div className="navbar-date-pill" title="Current date">
          <Calendar size={15} />
          <span>{formatReadableDate(new Date())}</span>
        </div>

        <ThemeToggle />

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="navbar-icon-btn"
            onClick={() => setShowNotif((prev) => !prev)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="notification-dot" />
          </button>

          {showNotif && (
            <div className="notification-popover">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <strong style={{ fontSize: '0.9rem' }}>Daily Reminder</strong>
                <button
                  type="button"
                  onClick={() => setShowNotif(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-primary)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Close
                </button>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-muted)' }}>
                {isAdmin
                  ? 'Keep the Nutrify food catalog up to date with accurate macro & micronutrient values.'
                  : 'Log your meals consistently to track calories, protein, carbs, and fats accurately.'}
              </p>
            </div>
          )}
        </div>

        <div className="user-pill">
          <div className="user-avatar">{initials}</div>
          <div className="user-pill-info">
            <span className="user-pill-name">{user?.name || 'Member'}</span>
            <span className="user-pill-role">{user?.role || 'user'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
