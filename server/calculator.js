import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const binaryPath = path.join(
  __dirname,
  '..',
  'cpp',
  'bin',
  process.platform === 'win32' ? 'calculator.exe' : 'calculator'
);

const FIELD_LABELS = [
  'Distance',
  'Mileage',
  'Fuel price',
  'Passengers',
  'Additional expenses',
  'Individual cost',
];

export function binaryExists() {
  return fs.existsSync(binaryPath);
}

function toNumber(value) {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return NaN;
}

function round(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function jsCalculate(input = {}) {
  const raw = [
    input.distance,
    input.mileage,
    input.fuelPrice,
    input.passengers,
    input.additionalExpenses,
    input.individualCost,
  ];

  const values = [];
  for (let i = 0; i < raw.length; i += 1) {
    const value = toNumber(raw[i]);
    if (!Number.isFinite(value)) {
      return { ok: false, error: `${FIELD_LABELS[i]} must be a valid number.` };
    }
    values.push(value);
  }

  const [distance, mileage, fuelPrice, passengers, additionalExpenses, individualCost] = values;

  if (distance <= 0) return { ok: false, error: 'Distance must be greater than 0.' };
  if (mileage <= 0) return { ok: false, error: 'Mileage must be greater than 0.' };
  if (fuelPrice < 0) return { ok: false, error: 'Fuel price must be 0 or greater.' };
  if (additionalExpenses < 0) return { ok: false, error: 'Additional expenses must be 0 or greater.' };
  if (individualCost < 0) return { ok: false, error: 'Individual cost must be 0 or greater.' };
  if (passengers < 1 || !Number.isInteger(passengers)) {
    return { ok: false, error: 'Passengers must be a whole number of at least 1.' };
  }

  const fuelRequired = distance / mileage;
  const fuelCost = fuelRequired * fuelPrice;
  const totalRideCost = fuelCost + additionalExpenses;
  const costPerPassenger = totalRideCost / passengers;
  const savingsPerPassenger = individualCost - costPerPassenger;
  const totalGroupSavings = savingsPerPassenger * passengers;

  if (
    !Number.isFinite(fuelRequired) ||
    !Number.isFinite(fuelCost) ||
    !Number.isFinite(totalRideCost) ||
    !Number.isFinite(costPerPassenger) ||
    !Number.isFinite(savingsPerPassenger) ||
    !Number.isFinite(totalGroupSavings)
  ) {
    return { ok: false, error: 'Calculation produced a non-finite value. Please check the inputs.' };
  }

  return {
    ok: true,
    fuelRequired: round(fuelRequired, 4),
    fuelCost: round(fuelCost, 2),
    totalRideCost: round(totalRideCost, 2),
    costPerPassenger: round(costPerPassenger, 2),
    savingsPerPassenger: round(savingsPerPassenger, 2),
    totalGroupSavings: round(totalGroupSavings, 2),
  };
}

function argsFromInput(input) {
  return ['distance', 'mileage', 'fuelPrice', 'passengers', 'additionalExpenses', 'individualCost'].map(
    (key) => {
      const value = input?.[key];
      if (value === undefined || value === null) return '';
      return String(value);
    }
  );
}

function runBinary(args) {
  return new Promise((resolve) => {
    execFile(
      binaryPath,
      args,
      { timeout: 5000, windowsHide: true, maxBuffer: 1024 * 1024 },
      (error, stdout) => {
        if (error) {
          resolve(null);
          return;
        }
        resolve(String(stdout || '').trim());
      }
    );
  });
}

/**
 * Runs the C++ engine when the binary exists. Falls back to the JavaScript
 * implementation (with engine = "javascript-fallback") otherwise.
 */
export async function calculate(input = {}) {
  if (binaryExists()) {
    const output = await runBinary(argsFromInput(input));
    if (output) {
      const line = output.split(/\r?\n/).map((l) => l.trim()).find((l) => l.startsWith('{'));
      if (line) {
        try {
          const parsed = JSON.parse(line);
          if (parsed && typeof parsed.ok === 'boolean') {
            return { ...parsed, engine: 'cpp' };
          }
        } catch {
          // Fall through to the JavaScript engine.
        }
      }
    }
  }

  const result = jsCalculate(input);
  return { ...result, engine: 'javascript-fallback' };
}
