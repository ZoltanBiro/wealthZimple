import { decimal, cents } from './currency.js';
import type { Position } from './types.js';
/** Retain total CAD cost, rather than a rounded per-share average. */
export function averageCostCAD(position: Position): string {
  if (!Number.isSafeInteger(position.quantity) || position.quantity <= 0) throw new Error('Invalid position quantity');
  return decimal(position.costCAD).div(position.quantity).toFixed(8);
}
export function allocateCostCAD(position: Position, quantity: number): string {
  if (!Number.isSafeInteger(quantity) || quantity <= 0 || quantity > position.quantity) throw new Error('Invalid sale quantity');
  return quantity === position.quantity ? cents(decimal(position.costCAD)) : cents(decimal(position.costCAD).times(quantity).div(position.quantity));
}
