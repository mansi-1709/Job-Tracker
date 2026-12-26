import { Menu, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserInitials } from '../utils/constants';

const Navbar = ({ title, subtitle, onMenuClick, onAddClick }) => {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn mobile-only"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>
        <div>
          <h1 className="topbar-title">{title}</h1>
          {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-right">
        <button type="button" className="btn btn-primary btn-sm topbar-add-btn" onClick={onAddClick}>
          <Plus size={16} />
          <span>Add Application</span>
        </button>
        <div className="topbar-user" title={user?.email}>
          <span className="topbar-avatar" aria-hidden="true">
            {getUserInitials(user?.name)}
          </span>
          <span className="topbar-username">{user?.name}</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
