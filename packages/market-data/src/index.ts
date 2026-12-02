import { YahooProvider } from './provider.js';
import { getQuote as fetchQuote } from './quotes.js';
import { getExchangeRate as fetchRate } from './fx.js';
import type { MarketDataProvider } from './types.js';
export type * from './types.js';
export { YahooProvider } from './provider.js';
export function createMarketData(provider: MarketDataProvider = new YahooProvider()) {
  return { getQuote: (symbol: string) => fetchQuote(provider, symbol), getExchangeRate: (from: 'USD', to: 'CAD') => fetchRate(provider, from, to) };
}
