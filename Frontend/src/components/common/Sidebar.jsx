import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Utensils,
  PlusCircle,
  BookOpen,
  CalendarDays,
  Users,
  PlusSquare,
  LogOut,
  Leaf,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { toIsoDateInput } from '../../utils/nutrition';

export function Sidebar({ isOpen, onClose }) {
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const todayIso = toIsoDateInput(new Date());

  const userLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/foods', label: 'Explore Foods', icon: Utensils },
    { to: '/add-food', label: 'Add Food', icon: PlusCircle },
    { to: '/my-track', label: 'My Food Diary', icon: BookOpen },
    { to: `/daily-track/${todayIso}`, label: 'Nutrition Analytics', icon: CalendarDays },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Manage Users', icon: Users },
    { to: '/foods', label: 'Manage Foods', icon: Utensils },
    { to: '/admin/add-dish', label: 'Add New Dish', icon: PlusSquare },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-header">
          <NavLink to={isAdmin ? '/admin/dashboard' : '/dashboard'} className="brand-logo" onClick={onClose}>
            <span className="brand-mark">
              <Leaf size={20} />
            </span>
            <span>NUTRIFY</span>
          </NavLink>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">{isAdmin ? 'Admin Portal' : 'Nutrition Hub'}</div>
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-logout-btn" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
