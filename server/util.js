import crypto from 'crypto';

export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

export function cleanString(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

export function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return rest;
}

export function notify(db, userId, message, type = 'info') {
  db.notifications.push({
    id: crypto.randomUUID(),
    userId,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
  });
}

export function makeNotification(db, userId, message, type = 'info') {
  const notification = {
    id: crypto.randomUUID(),
    userId,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
  };
  db.notifications.push(notification);
  return notification;
}

export function pad2(value) {
  return String(value).padStart(2, '0');
}

export function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function addDaysString(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

export function rideDateTime(ride) {
  if (!ride || typeof ride.date !== 'string' || typeof ride.time !== 'string') return null;
  const parsed = new Date(`${ride.date}T${ride.time}:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function isFutureRide(ride) {
  const when = rideDateTime(ride);
  return when !== null && when.getTime() > Date.now();
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  return localDateString(date) === value;
}

export function isValidTimeString(value) {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function formatRideWhen(ride) {
  const when = rideDateTime(ride);
  if (!when) return `${ride.date} ${ride.time}`;
  return when.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function activeBookingsForRide(db, rideId) {
  return db.bookings.filter((booking) => booking.rideId === rideId && booking.status === 'active');
}

export function rideIsPast(ride) {
  const when = rideDateTime(ride);
  return when === null || when.getTime() <= Date.now();
}

export function serializeRide(db, ride) {
  const driver = db.users.find((user) => user.id === ride.driverId);
  return {
    ...ride,
    bookedSeats: ride.seats - ride.seatsAvailable,
    driver: driver
      ? { id: driver.id, fullName: driver.fullName, university: driver.university, department: driver.department }
      : { id: ride.driverId, fullName: 'Unknown driver', university: '', department: '' },
  };
}
