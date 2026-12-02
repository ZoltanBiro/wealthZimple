import assert from 'node:assert/strict';
import { normalizeStock, normalizeFx } from '../dist/provider.js';
import { createMarketData } from '../dist/index.js';

const now = '2026-12-02T15:00:00.000Z';

const raw = {
  symbol: 'AAPL',
  exchange: 'NMS',
  currency: 'USD',
  quoteType: 'EQUITY',
  regularMarketPrice: 250,
  regularMarketTime: new Date(now),
  marketState: 'REGULAR',
  exchangeDataDelayedBy: 15
};

const stock = normalizeStock(raw, 'AAPL', now);

assert.equal(stock.price, '250');
assert.equal(stock.instrument.exchange, 'NMS');
assert.equal(stock.timestamp, now);
assert.equal(stock.delayMinutes, 15);

assert.equal(
  normalizeStock(
    {
      ...raw,
      symbol: 'RY.TO',
      exchange: 'TOR',
      currency: 'CAD'
    },
    'RY.TO',
    now
  ).instrument.currency,
  'CAD'
);

for (const patch of [
  { exchange: '' },
  { currency: 'EUR' },
  { quoteType: 'OPTION' },
  { regularMarketPrice: 0 },
  { regularMarketTime: undefined },
  { symbol: 'MSFT' }
]) {
  assert.throws(() =>
    normalizeStock({ ...raw, ...patch }, 'AAPL', now)
  );
}

const fxRaw = {
  ...raw,
  symbol: 'CAD=X',
  currency: 'CAD',
  quoteType: 'CURRENCY',
  regularMarketPrice: 1.4
};

const fx = normalizeFx(fxRaw, now);

assert.equal(fx.usdToCad, '1.4');

assert.throws(() =>
  normalizeFx({ ...fxRaw, currency: 'USD' }, now)
);

const data = createMarketData({
  async getStock(s) {
    assert.equal(s, 'AAPL');
    return stock;
  },

  async getUsdToCad() {
    return fx;
  }
});

assert.deepEqual(await data.getQuote(' aapl '), stock);
assert.deepEqual(await data.getExchangeRate('USD', 'CAD'), fx);
await assert.rejects(data.getQuote('bad symbol'));

console.log('Market data scenarios passed');
