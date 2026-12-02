import { Decimal } from 'decimal.js';
// Isolate precision settings from other packages. Round booked CAD amounts to cents.
export const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export function decimal(value: string) {
  if (typeof value !== 'string' || !/^-?\d+(\.\d+)?$/.test(value) || value.replace(/[-.]/g, '').length > 24) throw new Error('Invalid decimal amount');
  const d = new D(value);
  if (!d.isFinite()) throw new Error('Invalid decimal amount');
  return d;
}
export function positive(value: string) { const d = decimal(value); if (!d.gt(0)) throw new Error('Amount must be positive'); return d; }
export function cents(value: Decimal): string { return value.toFixed(2, Decimal.ROUND_HALF_UP); }
export function timestamp(value: string): number { const t = Date.parse(value); if (!Number.isFinite(t) || !/^\d{4}-\d{2}-\d{2}T.*Z$/.test(value)) throw new Error('Expected UTC timestamp'); return t; }
export function requireFresh(value: string, now: string, maxAge: number) { const age = timestamp(now) - timestamp(value); if (!Number.isSafeInteger(maxAge) || maxAge < 0 || age < 0 || age > maxAge) throw new Error('Stale or invalid quote timestamp'); }
