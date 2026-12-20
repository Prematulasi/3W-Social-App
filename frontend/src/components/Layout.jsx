import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Compass, Home, LogOut, User, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Logo from './Logo.jsx';
import Avatar from './Avatar.jsx';

const items = [
  { to: '/feed', label: 'Feed', icon: Home },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/profile', label: 'Profile', icon: User, end: true },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    toast.success('You have been logged out');
    navigate('/login');
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <Logo />
        <nav aria-label="Main">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
          <button className="nav-link" onClick={onLogout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </nav>
        <div className="me">
          <Avatar user={user} size={38} />
          <div>
            <strong>{user.username}</strong>
            <small>{user.email}</small>
          </div>
        </div>
      </aside>

      <header className="topbar">
        <Logo size={28} />
        <Avatar user={user} size={32} />
      </header>

      <main className="main">
        <Outlet />
      </main>

      <nav className="bottombar" aria-label="Main">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
            <Icon size={22} />
            <span>{label}</span>
          </NavLink>
        ))}
        <button className="tab" onClick={onLogout}>
          <LogOut size={22} />
          <span>Logout</span>
        </button>
      </nav>
    </div>
  );
}
