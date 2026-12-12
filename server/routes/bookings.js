import express from 'express';
import crypto from 'crypto';
import { getDb, save } from '../db.js';
import { authRequired, roleRequired } from '../auth.js';
import {
  asyncHandler,
  formatRideWhen,
  isFutureRide,
  makeNotification,
  serializeRide,
} from '../util.js';

const router = express.Router();

function serializeBooking(db, booking) {
  const ride = db.rides.find((candidate) => candidate.id === booking.rideId);
  return {
    ...booking,
    ride: ride ? serializeRide(db, ride) : null,
  };
}

router.post(
  '/',
  authRequired,
  roleRequired('passenger'),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const rideId = typeof body.rideId === 'string' ? body.rideId : '';
    const seats = Number(body.seats);

    if (!rideId) return res.status(400).json({ error: 'Please choose a ride to book.' });
    if (!Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({ error: 'Please choose a whole number of seats (at least 1).' });
    }

    // Everything below runs synchronously, so seat updates are atomic.
    const ride = db.rides.find((candidate) => candidate.id === rideId);
    if (!ride) return res.status(404).json({ error: 'Ride not found. It may have been removed.' });
    if (ride.driverId === req.user.id) {
      return res.status(400).json({ error: 'You cannot book your own ride.' });
    }
    if (ride.status !== 'open') {
      return res.status(400).json({ error: 'This ride is no longer available.' });
    }
    if (!isFutureRide(ride)) {
      return res.status(400).json({ error: 'This ride has already departed.' });
    }
    const existing = db.bookings.find(
      (booking) =>
        booking.rideId === ride.id &&
        booking.passengerId === req.user.id &&
        booking.status === 'active'
    );
    if (existing) {
      return res.status(409).json({ error: 'You already have an active booking for this ride.' });
    }
    if (seats > ride.seatsAvailable) {
      return res.status(400).json({
        error: `Only ${ride.seatsAvailable} seat(s) are still available on this ride.`,
      });
    }

    const totalCost = Number((seats * ride.costPerPassenger).toFixed(2));
    const booking = {
      id: crypto.randomUUID(),
      rideId: ride.id,
      passengerId: req.user.id,
      seats,
      totalCost,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    ride.seatsAvailable -= seats;
    db.bookings.push(booking);

    makeNotification(
      db,
      ride.driverId,
      `${req.user.fullName} booked ${seats} seat(s) on your ride ${ride.from} → ${ride.to} (${formatRideWhen(ride)}).`,
      'booking'
    );
    makeNotification(
      db,
      req.user.id,
      `Booking confirmed: ${seats} seat(s) on ${ride.from} → ${ride.to} (${formatRideWhen(ride)}) for a total of ₹${totalCost.toFixed(2)}.`,
      'booking'
    );
    save();

    res.status(201).json({ booking: serializeBooking(db, booking), ride: serializeRide(db, ride) });
  })
);

router.get(
  '/mine',
  authRequired,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const bookings = db.bookings
      .filter((booking) => booking.passengerId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((booking) => serializeBooking(db, booking));
    res.json({ bookings });
  })
);

router.post(
  '/:id/cancel',
  authRequired,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const booking = db.bookings.find((candidate) => candidate.id === req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });
    if (booking.passengerId !== req.user.id) {
      return res.status(403).json({ error: 'You can only cancel your own bookings.' });
    }
    if (booking.status !== 'active') {
      return res.status(400).json({ error: 'Only active bookings can be cancelled.' });
    }

    const ride = db.rides.find((candidate) => candidate.id === booking.rideId);
    if (ride && !isFutureRide(ride)) {
      return res.status(400).json({ error: 'This ride has already departed, so the booking cannot be cancelled.' });
    }

    booking.status = 'cancelled';
    booking.cancelledAt = new Date().toISOString();

    if (ride) {
      ride.seatsAvailable = Math.min(ride.seats, ride.seatsAvailable + booking.seats);
      makeNotification(
        db,
        ride.driverId,
        `${req.user.fullName} cancelled a booking of ${booking.seats} seat(s) on your ride ${ride.from} → ${ride.to} (${formatRideWhen(ride)}).`,
        'warning'
      );
    }
    makeNotification(db, req.user.id, 'Your booking was cancelled and the seats were released.', 'warning');
    save();

    res.json({ ok: true, booking: serializeBooking(db, booking) });
  })
);

export default router;
