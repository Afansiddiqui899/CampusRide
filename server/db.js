import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const dataDir = process.env.CAMPUSRIDE_DATA_DIR
  ? path.resolve(process.env.CAMPUSRIDE_DATA_DIR)
  : path.join(__dirname, 'data');

export const dbFile = path.join(dataDir, 'db.json');

const EMPTY_DB = () => ({
  users: [],
  rides: [],
  bookings: [],
  calculations: [],
  notifications: [],
});

let db = null;

function ensureDb() {
  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dbFile)) {
    db = EMPTY_DB();
    save();
    return;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    db = EMPTY_DB();
    if (parsed && typeof parsed === 'object') {
      for (const key of Object.keys(db)) {
        if (Array.isArray(parsed[key])) db[key] = parsed[key];
      }
    }
  } catch (error) {
    const backup = `${dbFile}.corrupt-${Date.now()}`;
    try {
      fs.renameSync(dbFile, backup);
      console.warn(`[db] The database file was unreadable. It was backed up to ${path.basename(backup)} and a fresh database was created.`);
    } catch {
      console.warn('[db] The database file was unreadable and could not be backed up; a fresh database was created in memory.');
    }
    db = EMPTY_DB();
    save();
  }
}

export function getDb() {
  if (!db) ensureDb();
  return db;
}

export function save() {
  if (!db) return;
  fs.mkdirSync(dataDir, { recursive: true });
  const tmp = `${dbFile}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, dbFile);
}

export function loadDb() {
  ensureDb();
  return db;
}
