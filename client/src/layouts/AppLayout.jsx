import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Logo from '../components/Logo.jsx';
import useAuth from '../hooks/useAuth.js';
import useToast from '../hooks/useToast.js';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/lost', label: 'Lost items', icon: 'lost' },
  { to: '/found', label: 'Found items', icon: 'found' },
  { to: '/report', label: 'Report an item', icon: 'plus' },
  { to: '/claims/mine', label: 'My claims', icon: 'send' },
  { to: '/claims/incoming', label: 'Incoming claims', icon: 'inbox' },
  { to: '/profile', label: 'My profile', icon: 'user' },
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('You have been logged out.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="icon-btn" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Icon name="menu" size={22} />
        </button>
        <Logo to="/dashboard" />
      </header>

      {open && <div className="sidebar-scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="sidebar-head">
          <Logo to="/dashboard" light />
          <button type="button" className="icon-btn sidebar-close" aria-label="Close menu" onClick={() => setOpen(false)}>
            <Icon name="x" size={20} />
          </button>
        </div>
        <nav aria-label="Main navigation">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className="nav-link" onClick={() => setOpen(false)}>
              <Icon name={n.icon} /> {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="user-chip">
            <span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
            <span className="user-chip-text"><strong>{user.name}</strong><small>{user.email}</small></span>
          </div>
          <button type="button" className="nav-link nav-logout" onClick={handleLogout}>
            <Icon name="logout" /> Log out
          </button>
        </div>
      </aside>

      <main className="content" id="main">
        <Outlet />
      </main>
    </div>
  );
}
