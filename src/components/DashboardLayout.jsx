import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { PageLoader } from '../components/Feedback.jsx';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icon.jsx';
import { initials } from '../utils.js';
import { api } from '../services/api.js';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/find-ride': 'Find a Ride',
  '/offer-ride': 'Offer a Ride',
  '/my-rides': 'My Rides',
  '/my-bookings': 'My Bookings',
  '/calculator': 'Cost Calculator',
  '/results': 'Calculation Results',
  '/notifications': 'Notifications',
  '/profile': 'My Profile',
};

export default function DashboardLayout() {
  const { user, loading, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const isDriver = user?.role === 'driver';

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    const reload = () => {
      api
        .get('/notifications')
        .then((data) => {
          if (!cancelled) setUnread(data.unread);
        })
        .catch(() => {});
    };
    reload();
    window.addEventListener('campusride:notifications', reload);
    return () => {
      cancelled = true;
      window.removeEventListener('campusride:notifications', reload);
    };
  }, [pathname, user]);

  if (loading) {
    return (
      <div className="app-loading">
        <PageLoader label="Loading your dashboard…" />
      </div>
    );
  }

  const mainItems = [
    { to: '/dashboard', label: 'Dashboard', icon: 'home' },
    { to: '/find-ride', label: 'Find a Ride', icon: 'search' },
    ...(isDriver
      ? [
          { to: '/offer-ride', label: 'Offer a Ride', icon: 'plus' },
          { to: '/my-rides', label: 'My Rides', icon: 'car' },
        ]
      : [{ to: '/my-bookings', label: 'My Bookings', icon: 'ticket' }]),
    { to: '/calculator', label: 'Cost Calculator', icon: 'calculator' },
    { to: '/results', label: 'Calculation Results', icon: 'chart' },
  ];

  const accountItems = [
    { to: '/notifications', label: 'Notifications', icon: 'bell' },
    { to: '/profile', label: 'My Profile', icon: 'user' },
  ];

  const handleLogout = () => {
    logout();
    toast('You have been logged out. See you soon!', 'info');
    navigate('/');
  };

  const title = TITLES[pathname] || 'Dashboard';

  return (
    <div className="app-shell">
      <aside className={`sidebar${open ? ' sidebar-open' : ''}`}>
        <Link to="/dashboard" className="sidebar-logo" onClick={() => setOpen(false)}>
          <Logo light />
        </Link>

        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          <p className="sidebar-section">Menu</p>
          {mainItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`sidebar-link${pathname === item.to ? ' active' : ''}`}
              onClick={() => setOpen(false)}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
            </Link>
          ))}
          <p className="sidebar-section">Account</p>
          {accountItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`sidebar-link${pathname === item.to ? ' active' : ''}`}
              onClick={() => setOpen(false)}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.to === '/notifications' && unread > 0 && <em className="sidebar-count">{unread}</em>}
            </Link>
          ))}
        </nav>

        <div className="sidebar-user">
          <span className="sidebar-avatar">{initials(user.fullName)}</span>
          <div>
            <strong>{user.fullName}</strong>
            <span>{user.role === 'driver' ? 'Driver account' : 'Passenger account'}</span>
          </div>
          <button type="button" className="sidebar-logout" onClick={handleLogout} title="Log out" aria-label="Log out">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>

      {open && <div className="sidebar-scrim" onClick={() => setOpen(false)} role="presentation" />}

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn topbar-menu"
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
          >
            <Icon name="menu" size={22} />
          </button>
          <div className="topbar-title">
            <span className="eyebrow">CampusRide workspace</span>
            <h1>{title}</h1>
          </div>
          <div className="topbar-actions">
            <Link
              to="/notifications"
              className="icon-btn bell-btn"
              aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
            >
              <Icon name="bell" size={20} />
              {unread > 0 && <span className="bell-dot">{unread > 9 ? '9+' : unread}</span>}
            </Link>
            <Link to="/profile" className="user-chip">
              <span className="avatar avatar-sm">{initials(user.fullName)}</span>
              <span className="user-chip-name">
                <strong>{user.fullName.split(' ')[0]}</strong>
                <em>{user.role}</em>
              </span>
            </Link>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>

        <footer className="app-footer">
          <Logo compact />
          <span>© {new Date().getFullYear()} CampusRide · Shared rides, lighter costs.</span>
        </footer>
      </div>
    </div>
  );
}
