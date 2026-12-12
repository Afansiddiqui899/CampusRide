import express from 'express';
import { getDb, save } from '../db.js';
import { authRequired } from '../auth.js';
import { asyncHandler } from '../util.js';

const router = express.Router();

router.get(
  '/',
  authRequired,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const notifications = db.notifications
      .filter((notification) => notification.userId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({
      notifications,
      unread: notifications.filter((notification) => !notification.read).length,
    });
  })
);

router.post(
  '/read',
  authRequired,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const ids = Array.isArray(req.body?.ids) ? req.body.ids : null;

    let updated = 0;
    for (const notification of db.notifications) {
      if (notification.userId !== req.user.id || notification.read) continue;
      if (ids && !ids.includes(notification.id)) continue;
      notification.read = true;
      updated += 1;
    }
    save();

    const unread = db.notifications.filter(
      (notification) => notification.userId === req.user.id && !notification.read
    ).length;

    res.json({ ok: true, updated, unread });
  })
);

export default router;
