import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <aside className="auth-panel">
        <div className="auth-panel-inner">
          <Link to="/" className="auth-logo">
            <Logo light />
          </Link>

          <div className="auth-panel-copy">
            <span className="eyebrow eyebrow-light">CampusRide community</span>
            <h2>
              Share the ride.
              <br />
              Split the cost.
              <br />
              <span className="auth-highlight">Keep campus moving.</span>
            </h2>
            <p>
              One free student account connects you to rides across campus, transparent cost sharing and a
              calculation engine that shows exactly where every rupee goes.
            </p>
            <ul className="auth-benefits">
              <li>
                <Icon name="check" size={16} /> Verified campus members
              </li>
              <li>
                <Icon name="check" size={16} /> Transparent cost sharing
              </li>
              <li>
                <Icon name="check" size={16} /> No setup, no cloud accounts
              </li>
            </ul>
          </div>

          <svg className="auth-art" viewBox="0 0 420 200" fill="none" aria-hidden="true">
            <path
              d="M20 170C90 150 70 90 140 80s80 40 150 10 60-55 110-60"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="2.5"
              strokeDasharray="7 8"
            />
            <circle cx="20" cy="170" r="7" fill="#f6a821" />
            <circle cx="400" cy="30" r="7" fill="#9df0d8" />
            <g transform="translate(158 48)">
              <rect x="0" y="0" width="96" height="44" rx="14" fill="rgba(255,255,255,0.14)" />
              <path
                d="M14 32h66M22 32l6-12h26l10 12"
                stroke="#eafff8"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="30" cy="34" r="4.5" fill="#9df0d8" />
              <circle cx="66" cy="34" r="4.5" fill="#9df0d8" />
            </g>
          </svg>

          <Link to="/" className="auth-back">
            <Icon name="arrowRight" size={16} /> Back to homepage
          </Link>
        </div>
      </aside>

      <main className="auth-form-side">
        <div className="auth-card fade-in">
          <div className="auth-card-head">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {children}
          {footer && <div className="auth-footer">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
