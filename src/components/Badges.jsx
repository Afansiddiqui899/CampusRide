import Icon from './Icon.jsx';
import { initials } from '../utils.js';

export function EngineBadge({ engine, size = 14 }) {
  const isCpp = engine === 'cpp';
  return (
    <span className={`badge engine-badge ${isCpp ? 'engine-cpp' : 'engine-js'}`}>
      <Icon name={isCpp ? 'spark' : 'info'} size={size} />
      {isCpp ? 'C++ engine' : 'JS fallback'}
    </span>
  );
}

export function engineLabel(engine) {
  return engine === 'cpp'
    ? 'Calculated by: C++ engine'
    : 'Calculated by: JavaScript fallback (install g++ to use the C++ engine)';
}

export function StatusBadge({ status, label }) {
  const map = {
    active: { text: 'Active', tone: 'success' },
    confirmed: { text: 'Confirmed', tone: 'success' },
    open: { text: 'Open', tone: 'success' },
    cancelled: { text: 'Cancelled', tone: 'danger' },
    completed: { text: 'Completed', tone: 'info' },
    pending: { text: 'Pending', tone: 'warning' },
  };
  const config = map[status] || { text: status, tone: 'neutral' };
  return <span className={`badge badge-${config.tone}`}>{label || config.text}</span>;
}

export function UserAvatar({ name, size = 'md' }) {
  return <span className={`avatar avatar-${size}`}>{initials(name)}</span>;
}
