import { cents, decimal, positive, requireFresh, timestamp } from './currency.js';
import { allocateCostCAD } from './accounting.js';
import { instrumentKey, sameInstrument, validatePortfolio } from './portfolio.js';
import type { Portfolio, Order, ExecutionContext, TradeResult, Position } from './types.js';
export function executeTrade(p: Portfolio, order: Order, ctx: ExecutionContext): TradeResult {
  validatePortfolio(p); instrumentKey(order.instrument); timestamp(ctx.now);
  if (order.side !== 'BUY' && order.side !== 'SELL') throw new Error('Invalid order side');
  if (!Number.isSafeInteger(order.quantity) || order.quantity <= 0) throw new Error('Quantity must be a positive whole share count');
  if (ctx.regularSessionOpen !== true) throw new Error('Market session closed');
  if (!sameInstrument(order.instrument, ctx.quote.instrument)) throw new Error('Quote instrument mismatch');
  requireFresh(ctx.quote.timestamp, ctx.now, ctx.maxQuoteAgeMs);
  const native = positive(ctx.quote.price).times(order.quantity);
  let converted = native; let rate: string | null = null; let fxTime: string | null = null;
  if (order.instrument.currency === 'USD') {
    if (!ctx.fx) throw new Error('Missing FX quote');
    requireFresh(ctx.fx.timestamp, ctx.now, ctx.maxFxAgeMs);
    rate = ctx.fx.usdToCad; fxTime = ctx.fx.timestamp; converted = native.times(positive(rate));
  }
  const gross = decimal(cents(converted));
  if (!gross.gt(0)) throw new Error('Trade amount rounds to zero CAD');
  const cash = decimal(p.cashCAD); let gain = decimal('0');
  const key = instrumentKey(order.instrument);
  const existing = p.positions.find(pos => instrumentKey(pos.instrument) === key);
  if (existing && !sameInstrument(existing.instrument, order.instrument)) throw new Error('Position instrument mismatch');
  let next: Position | undefined;
  if (order.side === 'BUY') {
    if (cash.lt(gross)) throw new Error('Insufficient cash');
    const quantity = (existing?.quantity ?? 0) + order.quantity;
    if (!Number.isSafeInteger(quantity)) throw new Error('Position quantity overflow');
    next = { instrument: { ...order.instrument }, quantity, costCAD: cents(decimal(existing?.costCAD ?? '0').plus(gross)) };
  } else {
    if (!existing || existing.quantity < order.quantity) throw new Error('Insufficient holdings');
    const allocated = decimal(allocateCostCAD(existing, order.quantity));
    gain = gross.minus(allocated);
    if (existing.quantity > order.quantity) next = { instrument: { ...existing.instrument }, quantity: existing.quantity - order.quantity, costCAD: cents(decimal(existing.costCAD).minus(allocated)) };
  }
  const delta = order.side === 'BUY' ? gross.negated() : gross;
  const positions = p.positions.filter(pos => instrumentKey(pos.instrument) !== key).map(pos => ({ ...pos, instrument: { ...pos.instrument } }));
  if (next) positions.push(next);
  const portfolio: Portfolio = { cashCAD: cents(cash.plus(delta)), positions, realizedGainCAD: cents(decimal(p.realizedGainCAD).plus(gain)) };
  validatePortfolio(portfolio);
  return { portfolio, execution: { order: { ...order, instrument: { ...order.instrument } }, price: ctx.quote.price, nativeGross: native.toFixed(), usdToCad: rate, grossCAD: cents(gross), quoteTimestamp: ctx.quote.timestamp, fxTimestamp: fxTime, timestamp: ctx.now, realizedGainCAD: cents(gain) }, ledger: { kind: order.side, cashDeltaCAD: cents(delta), timestamp: ctx.now } };
}
