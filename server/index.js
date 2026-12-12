import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadDb } from './db.js';
import { seed } from './seed.js';
import authRoutes from './routes/auth.js';
import rideRoutes from './routes/rides.js';
import bookingRoutes from './routes/bookings.js';
import calculationRoutes from './routes/calculations.js';
import notificationRoutes from './routes/notifications.js';
import profileRoutes from './routes/profile.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;

const app = express();
app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, name: 'CampusRide API', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api', calculationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/profile', profileRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
    return res.status(400).json({ error: 'The request body contains invalid JSON.' });
  }
  console.error('[server] Unexpected error:', err && err.message ? err.message : err);
  res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
});

async function start() {
  const db = loadDb();
  await seed(db);
  app.listen(PORT, () => {
    console.log(`[server] CampusRide API listening on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('[server] Failed to start:', error);
  process.exitCode = 1;
});
