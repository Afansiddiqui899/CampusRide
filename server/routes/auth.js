import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { getDb, save } from '../db.js';
import { signToken, authRequired } from '../auth.js';
import { asyncHandler, cleanString, EMAIL_RE, publicUser, makeNotification } from '../util.js';

const router = express.Router();

const PHONE_RE = /^[+()\d\s-]{7,20}$/;

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const db = getDb();
    const body = req.body || {};

    const fullName = cleanString(body.fullName);
    const email = cleanString(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const phone = cleanString(body.phone);
    const university = cleanString(body.university);
    const studentId = cleanString(body.studentId);
    const department = cleanString(body.department);
    const role = cleanString(body.role).toLowerCase();

    if (!fullName || !email || !password || !phone || !university || !studentId || !department || !role) {
      return res.status(400).json({ error: 'Please fill in all required fields.' });
    }
    if (fullName.length < 2 || fullName.length > 80) {
      return res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
    }
    if (!EMAIL_RE.test(email) || email.length > 120) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (password.length > 72) {
      return res.status(400).json({ error: 'Password must be at most 72 characters long.' });
    }
    if (!PHONE_RE.test(phone) || (phone.match(/\d/g) || []).length < 7) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (university.length > 100 || studentId.length > 60 || department.length > 100) {
      return res.status(400).json({ error: 'University, student ID or department is too long.' });
    }
    if (!['driver', 'passenger'].includes(role)) {
      return res.status(400).json({ error: 'Role must be either driver or passenger.' });
    }
    if (db.users.some((user) => user.email === email)) {
      return res.status(409).json({ error: 'An account with this email already exists. Try signing in instead.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = {
      id: crypto.randomUUID(),
      fullName,
      email,
      passwordHash,
      phone,
      university,
      studentId,
      department,
      role,
      createdAt: new Date().toISOString(),
    };

    db.users.push(user);
    makeNotification(db, user.id, `Welcome to CampusRide, ${fullName.split(' ')[0]}! Start by finding a ride or offering one.`, 'welcome');
    save();

    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const email = cleanString(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter your email and password.' });
    }

    const user = db.users.find((candidate) => candidate.email === email);
    if (!user) {
      return res.status(404).json({ error: 'No account was found with this email address.' });
    }

    const passwordOk = await bcrypt.compare(password, user.passwordHash);
    if (!passwordOk) {
      return res.status(401).json({ error: 'Incorrect password. Please try again.' });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  })
);

router.get('/me', authRequired, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
