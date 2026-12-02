import type { MarketDataProvider, StockObservation } from './types.js';
export async function getQuote(provider: MarketDataProvider, symbol: string): Promise<StockObservation> {
  const normalized = symbol.trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9.-]{0,29}$/.test(normalized)) throw new Error('Invalid stock symbol');
  return provider.getStock(normalized);
}
