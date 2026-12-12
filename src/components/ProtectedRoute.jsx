import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PageLoader } from './Feedback.jsx';
import Icon from './Icon.jsx';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="app-loading">
        <PageLoader label="Checking your session…" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

export function RoleRoute({ role, children }) {
  const { user } = useAuth();
  if (user && user.role !== role) {
    return (
      <div className="card forbidden-card fade-in">
        <span className="forbidden-icon">
          <Icon name="lock" size={30} />
        </span>
        <h2>{role === 'driver' ? 'Driver accounts only' : 'Passenger accounts only'}</h2>
        <p>
          You are signed in as a {user.role}. {role === 'driver'
            ? 'Rides can only be offered by driver accounts.'
            : 'Bookings can only be managed by passenger accounts.'}
        </p>
        <div className="forbidden-actions">
          <Link to="/dashboard" className="btn btn-primary">
            Back to dashboard
          </Link>
          <Link to="/find-ride" className="btn btn-outline">
            Browse rides
          </Link>
        </div>
      </div>
    );
  }
  return children;
}
