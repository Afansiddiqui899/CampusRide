import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import jwt from 'jsonwebtoken';
import { dataDir, getDb } from './db.js';

const secretFile = path.join(dataDir, 'secret.txt');

function loadSecret() {
  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(secretFile)) {
    fs.writeFileSync(secretFile, crypto.randomBytes(48).toString('hex'), 'utf8');
  }
  let secret = fs.readFileSync(secretFile, 'utf8').trim();
  if (!secret) {
    secret = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(secretFile, secret, 'utf8');
  }
  return secret;
}

const JWT_SECRET = loadSecret();

export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

function readToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function authRequired(req, res, next) {
  const payload = readToken(req);
  if (!payload) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  const user = getDb().users.find((u) => u.id === payload.id);
  if (!user) {
    return res.status(401).json({ error: 'Your session is no longer valid. Please sign in again.' });
  }
  req.user = user;
  next();
}

export function optionalAuth(req, res, next) {
  const payload = readToken(req);
  if (payload) {
    const user = getDb().users.find((u) => u.id === payload.id);
    if (user) req.user = user;
  }
  next();
}

export function roleRequired(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Please sign in to continue.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    next();
  };
}
