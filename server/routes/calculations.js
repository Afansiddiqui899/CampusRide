import express from 'express';
import crypto from 'crypto';
import { getDb, save } from '../db.js';
import { authRequired, optionalAuth } from '../auth.js';
import { calculate } from '../calculator.js';
import { asyncHandler } from '../util.js';

const router = express.Router();

const INPUT_KEYS = ['distance', 'mileage', 'fuelPrice', 'passengers', 'additionalExpenses', 'individualCost'];

router.post(
  '/calculate',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const body = req.body || {};

    const inputs = {};
    for (const key of INPUT_KEYS) {
      inputs[key] = body[key];
    }

    const result = await calculate(inputs);
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }

    const payload = {
      ok: true,
      engine: result.engine,
      fuelRequired: result.fuelRequired,
      fuelCost: result.fuelCost,
      totalRideCost: result.totalRideCost,
      costPerPassenger: result.costPerPassenger,
      savingsPerPassenger: result.savingsPerPassenger,
      totalGroupSavings: result.totalGroupSavings,
      saved: false,
    };

    if (req.user && body.save !== false) {
      const entry = {
        id: crypto.randomUUID(),
        userId: req.user.id,
        inputs: {
          distance: Number(inputs.distance),
          mileage: Number(inputs.mileage),
          fuelPrice: Number(inputs.fuelPrice),
          passengers: Number(inputs.passengers),
          additionalExpenses: Number(inputs.additionalExpenses),
          individualCost: Number(inputs.individualCost),
        },
        results: {
          fuelRequired: result.fuelRequired,
          fuelCost: result.fuelCost,
          totalRideCost: result.totalRideCost,
          costPerPassenger: result.costPerPassenger,
          savingsPerPassenger: result.savingsPerPassenger,
          totalGroupSavings: result.totalGroupSavings,
        },
        engine: result.engine,
        createdAt: new Date().toISOString(),
      };
      db.calculations.push(entry);
      save();
      payload.saved = true;
      payload.id = entry.id;
    }

    res.json(payload);
  })
);

router.get(
  '/calculations',
  authRequired,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const calculations = db.calculations
      .filter((entry) => entry.userId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ calculations });
  })
);

export default router;
