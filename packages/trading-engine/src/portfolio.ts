import { cents, decimal, positive, timestamp } from './currency.js';
import type {
  Portfolio,
  Instrument,
  LedgerEntry,
  Quote,
  FxQuote,
  Valuation
} from './types.js';

export function instrumentKey(i: Instrument): string {
  if (
    !i ||
    typeof i.symbol !== 'string' ||
    !i.symbol.trim() ||
    i.symbol !== i.symbol.trim().toUpperCase() ||
    typeof i.exchange !== 'string' ||
    !i.exchange.trim() ||
    !['STOCK', 'ETF'].includes(i.kind) ||
    !['CAD', 'USD'].includes(i.currency)
  ) {
    throw new Error('Unsupported instrument');
  }

  return `${i.exchange}:${i.symbol}`;
}

export function sameInstrument(a: Instrument, b: Instrument): boolean {
  return (
    instrumentKey(a) === instrumentKey(b) &&
    a.kind === b.kind &&
    a.currency === b.currency
  );
}

export function validatePortfolio(p: Portfolio): void {
  const cash = decimal(p.cashCAD);

  if (cash.lt(0) || !cash.eq(cents(cash))) {
    throw new Error('Invalid cash balance');
  }

  const gain = decimal(p.realizedGainCAD);

  if (!gain.eq(cents(gain))) {
    throw new Error('Invalid realized gain');
  }

  const keys = new Set<string>();

  for (const pos of p.positions) {
    const key = instrumentKey(pos.instrument);
    const cost = decimal(pos.costCAD);

    if (
      keys.has(key) ||
      !Number.isSafeInteger(pos.quantity) ||
      pos.quantity <= 0 ||
      cost.lt(0) ||
      !cost.eq(cents(cost))
    ) {
      throw new Error('Invalid position');
    }

    keys.add(key);
  }
}

export function createPortfolio(now: string): {
  portfolio: Portfolio;
  ledger: LedgerEntry;
} {
  timestamp(now);

  return {
    portfolio: {
      cashCAD: '100000.00',
      positions: [],
      realizedGainCAD: '0.00'
    },
    ledger: {
      kind: 'OPENING_CAPITAL',
      cashDeltaCAD: '100000.00',
      timestamp: now
    }
  };
}

/**
 * Display valuation: supplied quotes may be stale;
 * caller labels timestamps and freshness.
 */
export function valuePortfolio(
  p: Portfolio,
  quotes: readonly Quote[],
  fx?: FxQuote
): Valuation {
  validatePortfolio(p);

  let total = decimal('0');
  let basis = decimal('0');

  for (const position of p.positions) {
    const matches = quotes.filter(q =>
      sameInstrument(q.instrument, position.instrument)
    );

    if (matches.length !== 1) {
      throw new Error('Missing or ambiguous valuation quote');
    }

    const q = matches[0];
    timestamp(q.timestamp);

    let value = positive(q.price).times(position.quantity);

    if (position.instrument.currency === 'USD') {
      if (!fx) {
        throw new Error('Missing FX quote');
      }

      timestamp(fx.timestamp);
      value = value.times(positive(fx.usdToCad));
    }

    total = total.plus(value);
    basis = basis.plus(decimal(position.costCAD));
  }

  total = decimal(cents(total));

  return {
    cashCAD: cents(decimal(p.cashCAD)),
    holdingsCAD: cents(total),
    totalCAD: cents(total.plus(decimal(p.cashCAD))),
    unrealizedGainCAD: cents(total.minus(basis))
  };
}
