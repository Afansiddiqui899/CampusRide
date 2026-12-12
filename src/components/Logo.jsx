export default function Logo({ light = false, compact = false }) {
  return (
    <span className={`logo${light ? ' logo-light' : ''}`}>
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="36" height="36" fill="none">
          <defs>
            <linearGradient id="cr-logo-grad" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
              <stop stopColor="#13a385" />
              <stop offset="1" stopColor="#0a5c4e" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#cr-logo-grad)" />
          <path
            d="M12 26.5c.6-4.3 3.4-7.2 3.4-10.2a4.6 4.6 0 1 1 9.2 0c0 3-2.8 5.9-3.4 10.2"
            stroke="#eafff8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="20" cy="16" r="1.9" fill="#f6a821" />
          <path d="M9 29h22" stroke="#eafff8" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="logo-text">
          Campus<span className="logo-accent">Ride</span>
        </span>
      )}
    </span>
  );
}
