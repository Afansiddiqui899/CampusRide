export const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

export function money(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '₹0.00';
  return currency.format(number);
}

export function num(value, digits = 2) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return number.toLocaleString('en-IN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function rideDate(dateString, timeString) {
  if (!dateString || !timeString) return null;
  const parsed = new Date(`${dateString}T${timeString}:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function rideWhen(ride) {
  const when = rideDate(ride?.date, ride?.time);
  if (!when) return `${ride?.date || ''} ${ride?.time || ''}`.trim();
  return when.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function rideDay(ride) {
  const when = rideDate(ride?.date, ride?.time);
  if (!when) return ride?.date || '';
  return when.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function rideTime(ride) {
  const when = rideDate(ride?.date, ride?.time);
  if (!when) return ride?.time || '';
  return when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function isPastRide(ride) {
  const when = rideDate(ride?.date, ride?.time);
  return !when || when.getTime() <= Date.now();
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function timeAgo(iso) {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return formatDateTime(iso);
}

export function initials(name) {
  if (!name) return 'CR';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function todayInputValue() {
  const now = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}
