import { Link } from 'react-router-dom';
import { useCountUp } from '../hooks/useCountUp.js';
import Icon from './Icon.jsx';
import { PageLoader } from './Feedback.jsx';

export function StatCard({ icon, label, value, money: isMoney = false, decimals = 0, tone = 'teal', delay = 0 }) {
  const animated = useCountUp(value, 950);
  const display = isMoney
    ? `₹${animated.toLocaleString('en-IN', { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}`
    : Math.round(animated).toLocaleString('en-IN');

  return (
    <div className={`stat-card stat-${tone} fade-in`} style={{ animationDelay: `${delay}ms` }}>
      <span className="stat-icon">
        <Icon name={icon} size={22} />
      </span>
      <div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{display}</strong>
      </div>
    </div>
  );
}

export function RequireAuth({ user, loading, children }) {
  if (loading) return <PageLoader label="Checking your session…" />;
  if (!user) {
    return (
      <div className="forbidden fade-in">
        <Icon name="lock" size={40} />
        <h2>You need to sign in</h2>
        <p>This page is only available to signed-in CampusRide members.</p>
        <Link to="/login" className="btn btn-primary">
          Go to login
        </Link>
      </div>
    );
  }
  return children;
}
