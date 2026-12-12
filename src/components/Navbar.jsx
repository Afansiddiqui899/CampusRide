import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const LINKS = [
  ['Home', '#home'],
  ['About', '#about'],
  ['How It Works', '#how'],
  ['Find Rides', '#find'],
  ['Features', '#features'],
  ['Contact', '#contact'],
];

export default function Navbar() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-nav${scrolled ? ' scrolled' : ''}${open ? ' nav-open' : ''}`}>
      <div className="container nav-inner">
        <Link to="/" className="nav-logo" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm nav-auth-btn">
              Dashboard <Icon name="arrowRight" size={15} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm nav-auth-btn">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm nav-auth-btn">
                Sign Up
              </Link>
            </>
          )}
          <button
            type="button"
            className="nav-toggle"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      <div className={`nav-drawer${open ? ' open' : ''}`}>
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <div className="nav-drawer-actions">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary" onClick={() => setOpen(false)}>
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline" onClick={() => setOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setOpen(false)}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
