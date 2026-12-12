import bcrypt from 'bcryptjs';
import { save } from './db.js';
import { calculate } from './calculator.js';
import { addDaysString, isFutureRide } from './util.js';

const DEMO_PASSWORD = 'CampusRide@123';

const USER_SEEDS = [
  {
    id: 'seed-demo-driver',
    fullName: 'Aarav Sharma',
    email: 'demo.driver@campusride.test',
    phone: '+91 98765 43210',
    university: 'Greenfield University',
    studentId: 'CR-DRV-001',
    department: 'Computer Science',
    role: 'driver',
  },
  {
    id: 'seed-demo-passenger',
    fullName: 'Meera Patel',
    email: 'demo.passenger@campusride.test',
    phone: '+91 98765 43211',
    university: 'Greenfield University',
    studentId: 'CR-PAS-771',
    department: 'Business Administration',
    role: 'passenger',
  },
  {
    id: 'seed-rohan-driver',
    fullName: 'Rohan Gupta',
    email: 'rohan.driver@campusride.test',
    phone: '+91 98765 43212',
    university: 'Riverside Institute of Technology',
    studentId: 'RIT-ENG-204',
    department: 'Mechanical Engineering',
    role: 'driver',
  },
  {
    id: 'seed-sara-driver',
    fullName: 'Sara Khan',
    email: 'sara.driver@campusride.test',
    phone: '+91 98765 43213',
    university: 'Greenfield University',
    studentId: 'CR-ARC-118',
    department: 'Architecture',
    role: 'driver',
  },
];

const RIDE_SEEDS = [
  {
    id: 'seed-ride-1',
    driverId: 'seed-demo-driver',
    from: 'Greenfield University',
    to: 'Downtown Metro Station',
    daysFromNow: 1,
    time: '08:30',
    seats: 3,
    vehicleType: 'Car',
    registration: 'KA 01 AB 4821',
    distance: 14,
    mileage: 16,
    fuelPrice: 106,
    additionalExpenses: 60,
    description: 'Leaving from the main gate, right after the morning lecture. Small bags only please.',
  },
  {
    id: 'seed-ride-2',
    driverId: 'seed-rohan-driver',
    from: 'Riverside Hostel',
    to: 'North Campus Library',
    daysFromNow: 2,
    time: '17:15',
    seats: 2,
    vehicleType: 'Electric Vehicle',
    registration: 'KA 02 EV 1109',
    distance: 8,
    mileage: 22,
    fuelPrice: 96,
    additionalExpenses: 20,
    description: 'Quiet ride to the library for the evening study session. On time departure.',
  },
  {
    id: 'seed-ride-3',
    driverId: 'seed-demo-driver',
    from: 'City Mall',
    to: 'Greenfield University',
    daysFromNow: 3,
    time: '09:00',
    seats: 4,
    vehicleType: 'SUV',
    registration: 'KA 01 CD 7788',
    distance: 11,
    mileage: 12,
    fuelPrice: 108,
    additionalExpenses: 80,
    description: 'Weekend return trip to campus. Plenty of boot space for shopping bags.',
  },
  {
    id: 'seed-ride-4',
    driverId: 'seed-sara-driver',
    from: 'Greenfield University',
    to: 'Airport Terminal 2',
    daysFromNow: 5,
    time: '05:45',
    seats: 3,
    vehicleType: 'Van',
    registration: 'KA 03 KL 3321',
    distance: 42,
    mileage: 14,
    fuelPrice: 104,
    additionalExpenses: 250,
    description: 'Early morning airport run. Please be at the pickup point 10 minutes early.',
  },
  {
    id: 'seed-ride-5',
    driverId: 'seed-rohan-driver',
    from: 'Sports Complex',
    to: 'Riverside Hostel',
    daysFromNow: 6,
    time: '19:30',
    seats: 2,
    vehicleType: 'Car',
    registration: 'KA 02 MN 5567',
    distance: 6,
    mileage: 18,
    fuelPrice: 102,
    additionalExpenses: 0,
    description: 'After the inter-college match. Quick hop back to the hostel.',
  },
  {
    id: 'seed-ride-6',
    driverId: 'seed-demo-driver',
    from: 'North Campus Library',
    to: 'City Mall',
    daysFromNow: 8,
    time: '14:00',
    seats: 4,
    vehicleType: 'Car',
    registration: 'KA 01 AB 4821',
    distance: 9,
    mileage: 15,
    fuelPrice: 105,
    additionalExpenses: 40,
    description: 'Midday trip for lunch and shopping. Returning to campus by evening.',
  },
];

export async function seed(_db) {
  const db = _db;
  let changed = false;

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const seedUser of USER_SEEDS) {
    const exists = db.users.some((user) => user.email === seedUser.email || user.id === seedUser.id);
    if (exists) continue;
    db.users.push({
      ...seedUser,
      passwordHash,
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }

  const hasSeedRides = db.rides.some((ride) => typeof ride.id === 'string' && ride.id.startsWith('seed-ride-'));
  if (!hasSeedRides) {
    for (const rideSeed of RIDE_SEEDS) {
      const date = addDaysString(rideSeed.daysFromNow);
      const cost = await calculate({
        distance: rideSeed.distance,
        mileage: rideSeed.mileage,
        fuelPrice: rideSeed.fuelPrice,
        passengers: rideSeed.seats,
        additionalExpenses: rideSeed.additionalExpenses,
        individualCost: 0,
      });
      if (!cost.ok) continue;
      const ride = {
        id: rideSeed.id,
        driverId: rideSeed.driverId,
        from: rideSeed.from,
        to: rideSeed.to,
        date,
        time: rideSeed.time,
        seats: rideSeed.seats,
        seatsAvailable: rideSeed.seats,
        vehicleType: rideSeed.vehicleType,
        registration: rideSeed.registration,
        distance: rideSeed.distance,
        mileage: rideSeed.mileage,
        fuelPrice: rideSeed.fuelPrice,
        additionalExpenses: rideSeed.additionalExpenses,
        description: rideSeed.description,
        status: 'open',
        costPerPassenger: cost.costPerPassenger,
        engine: cost.engine,
        createdAt: new Date().toISOString(),
      };
      db.rides.push(ride);
      changed = true;
    }
  }

  if (changed) save();

  const demos = USER_SEEDS.map((user) => user.email).join(', ');
  console.log(`[seed] Ready. Demo users: ${demos}`);
  const upcoming = db.rides.filter((ride) => ride.status === 'open' && isFutureRide(ride)).length;
  console.log(`[seed] ${upcoming} upcoming open ride(s) available.`);
}
