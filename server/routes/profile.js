import express from 'express';
import { getDb, save } from '../db.js';
import { authRequired } from '../auth.js';
import { asyncHandler, cleanString, EMAIL_RE, publicUser } from '../util.js';

const router = express.Router();

const PHONE_RE = /^[+()\d\s-]{7,20}$/;

router.get(
  '/',
  authRequired,
  asyncHandler(async (req, res) => {
    res.json({ user: publicUser(req.user) });
  })
);

router.put(
  '/',
  authRequired,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const user = req.user;

    const fullName = body.fullName === undefined ? user.fullName : cleanString(body.fullName);
    const email = body.email === undefined ? user.email : cleanString(body.email).toLowerCase();
    const phone = body.phone === undefined ? user.phone : cleanString(body.phone);
    const university = body.university === undefined ? user.university : cleanString(body.university);
    const studentId = body.studentId === undefined ? user.studentId : cleanString(body.studentId);
    const department = body.department === undefined ? user.department : cleanString(body.department);

    if (fullName.length < 2 || fullName.length > 80) {
      return res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
    }
    if (!EMAIL_RE.test(email) || email.length > 120) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!PHONE_RE.test(phone) || (phone.match(/\d/g) || []).length < 7) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (!university || !studentId || !department) {
      return res.status(400).json({ error: 'University, student ID and department cannot be empty.' });
    }
    if (university.length > 100 || studentId.length > 60 || department.length > 100) {
      return res.status(400).json({ error: 'University, student ID or department is too long.' });
    }
    if (db.users.some((candidate) => candidate.id !== user.id && candidate.email === email)) {
      return res.status(409).json({ error: 'Another account already uses this email address.' });
    }

    Object.assign(user, { fullName, email, phone, university, studentId, department });
    save();

    res.json({ user: publicUser(user) });
  })
);

export default router;
