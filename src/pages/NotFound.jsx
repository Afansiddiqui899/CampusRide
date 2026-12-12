import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

export default function NotFound() {
  return (
    <div className="notfound-page">
      <div className="card notfound-card fade-in">
        <span className="forbidden-icon">
          <Icon name="route" size={30} />
        </span>
        <span className="eyebrow">404</span>
        <h1>This route does not exist</h1>
        <p>The page you were looking for has moved or never existed. Head back to campus.</p>
        <div className="notfound-actions">
          <Link to="/" className="btn btn-primary">
            Back to homepage
          </Link>
          <Link to="/dashboard" className="btn btn-outline">
            Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
