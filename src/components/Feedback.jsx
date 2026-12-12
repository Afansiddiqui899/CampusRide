export function Spinner({ size = 22 }) {
  return <span className="spinner" style={{ width: size, height: size }} aria-label="Loading" />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="page-loader fade-in">
      <Spinner size={30} />
      <p>{label}</p>
    </div>
  );
}

export function InlineError({ children }) {
  if (!children) return null;
  return (
    <div className="alert alert-error" role="alert">
      <span className="alert-dot" />
      <span>{children}</span>
    </div>
  );
}

export function InlineSuccess({ children }) {
  if (!children) return null;
  return (
    <div className="alert alert-success" role="status">
      <span className="alert-dot" />
      <span>{children}</span>
    </div>
  );
}

export function EmptyState({ icon = null, title, text, action = null }) {
  return (
    <div className="empty-state fade-in">
      {icon && <div className="empty-icon">{icon}</div>}
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}
