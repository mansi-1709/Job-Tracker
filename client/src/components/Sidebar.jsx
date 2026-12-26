import { NavLink } from 'react-router-dom';
import {
  Briefcase,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Plus,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserInitials } from '../utils/constants';

const Sidebar = ({ isOpen, onClose, onAddClick }) => {
  const { user, logout } = useAuth();

  const handleAdd = () => {
    onClose();
    if (onAddClick) onAddClick();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <NavLink to="/dashboard" className="brand" onClick={onClose}>
            <span className="brand-mark" aria-hidden="true">
              <Briefcase size={18} />
            </span>
            <span className="brand-text">JobTrack</span>
          </NavLink>
          <button
            type="button"
            className="icon-btn mobile-only"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-cta">
          <button type="button" className="btn btn-primary btn-full" onClick={handleAdd}>
            <Plus size={18} />
            <span>Add Application</span>
          </button>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            onClick={onClose}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/applications"
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            onClick={onClose}
          >
            <ListChecks size={18} />
            <span>Applications</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar" aria-hidden="true">
              {getUserInitials(user?.name)}
            </div>
            <div className="user-meta">
              <div className="user-name" title={user?.name}>
                {user?.name || 'User'}
              </div>
              <div className="user-email" title={user?.email}>
                {user?.email || ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-full logout-btn"
            onClick={logout}
          >
            <LogOut size={16} />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
