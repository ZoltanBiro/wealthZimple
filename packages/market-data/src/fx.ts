import type { MarketDataProvider, FxObservation } from './types.js';
export async function getExchangeRate(provider: MarketDataProvider, from: 'USD', to: 'CAD'): Promise<FxObservation> {
  if (from !== 'USD' || to !== 'CAD') throw new Error('Only USD/CAD is supported');
  return provider.getUsdToCad();
}
