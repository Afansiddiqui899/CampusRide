import express from 'express';
import crypto from 'crypto';
import { getDb, save } from '../db.js';
import { authRequired, roleRequired } from '../auth.js';
import { calculate } from '../calculator.js';
import {
  asyncHandler,
  cleanString,
  activeBookingsForRide,
  formatRideWhen,
  isFutureRide,
  isValidDateString,
  isValidTimeString,
  makeNotification,
  publicUser,
  rideDateTime,
  serializeRide,
} from '../util.js';

const router = express.Router();

const MAX_SEATS = 8;

function parseRideFields(body) {
  return {
    from: cleanString(body.from),
    to: cleanString(body.to),
    date: cleanString(body.date),
    time: cleanString(body.time),
    vehicleType: cleanString(body.vehicleType),
    registration: cleanString(body.registration),
    description: cleanString(body.description),
    seats: Number(body.seats),
    distance: Number(body.distance),
    mileage: Number(body.mileage),
    fuelPrice: Number(body.fuelPrice),
    additionalExpenses: Number(body.additionalExpenses),
  };
}

function validateRide(fields) {
  const { from, to, date, time, vehicleType, seats, distance, mileage, fuelPrice, additionalExpenses } = fields;

  if (!from || !to) return 'Please enter both the starting point and the destination.';
  if (from.length > 100 || to.length > 100) return 'Starting point and destination must be at most 100 characters.';
  if (from.toLowerCase() === to.toLowerCase()) return 'The starting point and destination must be different.';
  if (!isValidDateString(date)) return 'Please choose a valid ride date.';
  if (!isValidTimeString(time)) return 'Please choose a valid departure time.';
  if (!isFutureRide({ date, time })) return 'The ride date and time must be in the future.';
  if (!vehicleType) return 'Please choose a vehicle type.';
  if (vehicleType.length > 40) return 'Vehicle type is too long.';
  if (fields.registration.length > 24) return 'Vehicle registration is too long.';
  if (fields.description.length > 500) return 'Description must be at most 500 characters.';

  if (!Number.isFinite(seats) || !Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
    return `Seats must be a whole number between 1 and ${MAX_SEATS}.`;
  }
  if (!Number.isFinite(distance) || distance <= 0 || distance > 5000) {
    return 'Distance must be a number between 1 and 5000 km.';
  }
  if (!Number.isFinite(mileage) || mileage <= 0 || mileage > 100) {
    return 'Mileage must be a number between 0.1 and 100 km per litre.';
  }
  if (!Number.isFinite(fuelPrice) || fuelPrice < 0 || fuelPrice > 10000) {
    return 'Fuel price must be a number between 0 and 10000.';
  }
  if (!Number.isFinite(additionalExpenses) || additionalExpenses < 0 || additionalExpenses > 100000) {
    return 'Additional expenses must be a number between 0 and 100000.';
  }
  return null;
}

async function estimateCost(fields) {
  const result = await calculate({
    distance: fields.distance,
    mileage: fields.mileage,
    fuelPrice: fields.fuelPrice,
    passengers: fields.seats,
    additionalExpenses: fields.additionalExpenses,
    individualCost: 0,
  });
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, costPerPassenger: result.costPerPassenger, engine: result.engine };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const db = getDb();
    const { from, to, date, seats, minPrice, maxPrice, vehicleType } = req.query;

    if (date !== undefined && date !== '' && !isValidDateString(String(date))) {
      return res.status(400).json({ error: 'Please use a valid date filter (YYYY-MM-DD).' });
    }
    if (seats !== undefined && seats !== '' && (!Number.isInteger(Number(seats)) || Number(seats) < 1)) {
      return res.status(400).json({ error: 'The seats filter must be a whole number of at least 1.' });
    }
    if (minPrice !== undefined && minPrice !== '' && !Number.isFinite(Number(minPrice))) {
      return res.status(400).json({ error: 'The minimum price filter must be a number.' });
    }
    if (maxPrice !== undefined && maxPrice !== '' && !Number.isFinite(Number(maxPrice))) {
      return res.status(400).json({ error: 'The maximum price filter must be a number.' });
    }

    const fromQuery = cleanString(String(from || '')).toLowerCase();
    const toQuery = cleanString(String(to || '')).toLowerCase();
    const vehicleQuery = cleanString(String(vehicleType || '')).toLowerCase();
    const min = minPrice === undefined || minPrice === '' ? null : Number(minPrice);
    const max = maxPrice === undefined || maxPrice === '' ? null : Number(maxPrice);
    const seatsNeeded = seats === undefined || seats === '' ? 0 : Number(seats);

    const rides = db.rides
      .filter((ride) => ride.status === 'open' && ride.seatsAvailable > 0 && isFutureRide(ride))
      .filter((ride) => (fromQuery ? ride.from.toLowerCase().includes(fromQuery) : true))
      .filter((ride) => (toQuery ? ride.to.toLowerCase().includes(toQuery) : true))
      .filter((ride) => (date ? ride.date === String(date) : true))
      .filter((ride) => ride.seatsAvailable >= seatsNeeded)
      .filter((ride) => (min === null ? true : ride.costPerPassenger >= min))
      .filter((ride) => (max === null ? true : ride.costPerPassenger <= max))
      .filter((ride) => (vehicleQuery ? ride.vehicleType.toLowerCase() === vehicleQuery : true))
      .sort((a, b) => {
        const da = rideDateTime(a)?.getTime() || 0;
        const dbb = rideDateTime(b)?.getTime() || 0;
        return da - dbb;
      })
      .map((ride) => serializeRide(db, ride));

    res.json({ rides, count: rides.length });
  })
);

router.get(
  '/mine',
  authRequired,
  roleRequired('driver'),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const rides = db.rides
      .filter((ride) => ride.driverId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((ride) => {
        const serialized = serializeRide(db, ride);
        serialized.activeBookings = activeBookingsForRide(db, ride.id).length;
        return serialized;
      });
    res.json({ rides });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const db = getDb();
    const ride = db.rides.find((candidate) => candidate.id === req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found. It may have been removed.' });
    res.json({ ride: serializeRide(db, ride) });
  })
);

router.get(
  '/:id/passengers',
  authRequired,
  roleRequired('driver'),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const ride = db.rides.find((candidate) => candidate.id === req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found.' });
    if (ride.driverId !== req.user.id) {
      return res.status(403).json({ error: 'Only the driver of this ride can view its passengers.' });
    }

    const passengers = activeBookingsForRide(db, ride.id).map((booking) => {
      const passenger = db.users.find((user) => user.id === booking.passengerId);
      return {
        bookingId: booking.id,
        seats: booking.seats,
        bookedAt: booking.createdAt,
        passenger: passenger
          ? {
              fullName: passenger.fullName,
              email: passenger.email,
              phone: passenger.phone,
              university: passenger.university,
              department: passenger.department,
            }
          : null,
      };
    });

    res.json({ ride: serializeRide(db, ride), passengers });
  })
);

router.post(
  '/',
  authRequired,
  roleRequired('driver'),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const fields = parseRideFields(req.body || {});
    const problem = validateRide(fields);
    if (problem) return res.status(400).json({ error: problem });

    const cost = await estimateCost(fields);
    if (!cost.ok) return res.status(400).json({ error: cost.error });

    const ride = {
      id: crypto.randomUUID(),
      driverId: req.user.id,
      from: fields.from,
      to: fields.to,
      date: fields.date,
      time: fields.time,
      seats: fields.seats,
      seatsAvailable: fields.seats,
      vehicleType: fields.vehicleType,
      registration: fields.registration,
      distance: fields.distance,
      mileage: fields.mileage,
      fuelPrice: fields.fuelPrice,
      additionalExpenses: fields.additionalExpenses,
      description: fields.description,
      status: 'open',
      costPerPassenger: cost.costPerPassenger,
      engine: cost.engine,
      createdAt: new Date().toISOString(),
    };

    db.rides.push(ride);
    makeNotification(
      db,
      req.user.id,
      `Your ride ${fields.from} → ${fields.to} on ${formatRideWhen(fields)} is now live with ${fields.seats} seat(s).`,
      'ride'
    );
    save();

    res.status(201).json({ ride: serializeRide(db, ride) });
  })
);

router.put(
  '/:id',
  authRequired,
  roleRequired('driver'),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const ride = db.rides.find((candidate) => candidate.id === req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found.' });
    if (ride.driverId !== req.user.id) {
      return res.status(403).json({ error: 'You can only edit rides that you created.' });
    }
    if (ride.status !== 'open') {
      return res.status(400).json({ error: 'Only open rides can be edited.' });
    }
    if (!isFutureRide(ride)) {
      return res.status(400).json({ error: 'Past rides cannot be edited.' });
    }

    const fields = parseRideFields({ ...ride, ...(req.body || {}) });
    const problem = validateRide(fields);
    if (problem) return res.status(400).json({ error: problem });

    const activeBookings = activeBookingsForRide(db, ride.id);
    const bookedSeats = activeBookings.reduce((sum, booking) => sum + booking.seats, 0);
    if (fields.seats < bookedSeats) {
      return res.status(400).json({
        error: `You already have ${bookedSeats} seat(s) booked, so seats cannot be lower than ${bookedSeats}.`,
      });
    }

    const cost = await estimateCost(fields);
    if (!cost.ok) return res.status(400).json({ error: cost.error });

    Object.assign(ride, {
      from: fields.from,
      to: fields.to,
      date: fields.date,
      time: fields.time,
      seats: fields.seats,
      seatsAvailable: fields.seats - bookedSeats,
      vehicleType: fields.vehicleType,
      registration: fields.registration,
      distance: fields.distance,
      mileage: fields.mileage,
      fuelPrice: fields.fuelPrice,
      additionalExpenses: fields.additionalExpenses,
      description: fields.description,
      costPerPassenger: cost.costPerPassenger,
      engine: cost.engine,
    });

    save();
    res.json({ ride: serializeRide(db, ride) });
  })
);

router.delete(
  '/:id',
  authRequired,
  roleRequired('driver'),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const ride = db.rides.find((candidate) => candidate.id === req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found.' });
    if (ride.driverId !== req.user.id) {
      return res.status(403).json({ error: 'You can only cancel rides that you created.' });
    }
    if (ride.status !== 'open') {
      return res.status(400).json({ error: 'This ride is already cancelled.' });
    }
    if (!isFutureRide(ride)) {
      return res.status(400).json({ error: 'Past rides can no longer be cancelled.' });
    }

    ride.status = 'cancelled';
    ride.cancelledAt = new Date().toISOString();

    const activeBookings = activeBookingsForRide(db, ride.id);
    for (const booking of activeBookings) {
      booking.status = 'cancelled';
      booking.cancelledAt = ride.cancelledAt;
      makeNotification(
        db,
        booking.passengerId,
        `The driver cancelled the ride ${ride.from} → ${ride.to} (${formatRideWhen(ride)}). Your booking was cancelled automatically.`,
        'warning'
      );
    }
    save();
    res.json({ ok: true, message: 'Ride cancelled.' });
  })
);

export default router;
