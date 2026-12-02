import YahooFinance from 'yahoo-finance2';
import type { Exchange, StockObservation, FxObservation, MarketDataProvider } from './types.js';
const exchanges: Readonly<Record<string, Exchange>> = { NYQ: 'NYSE', NMS: 'NASDAQ', NGM: 'NASDAQ', NCM: 'NASDAQ', TOR: 'TSX', VAN: 'TSXV' };
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid provider response');
  return value as Record<string, unknown>;
}
function positive(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new Error('Missing or invalid price');
  return String(value);
}
function timestamp(value: unknown): string {
  if (!(value instanceof Date) || !Number.isFinite(value.getTime())) throw new Error('Missing or invalid provider timestamp');
  return value.toISOString();
}
function delay(q: Record<string, unknown>): number | null {
  const n = q.exchangeDataDelayedBy;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null;
}
export function normalizeStock(raw: unknown, requested: string, receivedAt: string): StockObservation {
  const q = record(raw);
  if (q.symbol !== requested) throw new Error('Provider symbol mismatch');
  const exchange = typeof q.exchange === 'string' && Object.hasOwn(exchanges, q.exchange) ? exchanges[q.exchange] : undefined;
  if (!exchange) throw new Error('Unsupported exchange');
  const currency = exchange === 'TSX' || exchange === 'TSXV' ? 'CAD' : 'USD';
  if (q.currency !== currency) throw new Error('Unexpected listing currency');
  if (q.quoteType !== 'EQUITY' && q.quoteType !== 'ETF') throw new Error('Unsupported instrument type');
  return { instrument: { symbol: requested, exchange, currency, kind: q.quoteType === 'ETF' ? 'ETF' : 'STOCK' }, price: positive(q.regularMarketPrice), timestamp: timestamp(q.regularMarketTime), receivedAt, marketState: typeof q.marketState === 'string' ? q.marketState : null, delayMinutes: delay(q) };
}
export function normalizeFx(raw: unknown, receivedAt: string): FxObservation {
  const q = record(raw);
  if (q.symbol !== 'CAD=X' || q.currency !== 'CAD' || q.quoteType !== 'CURRENCY') throw new Error('Unexpected USD/CAD quote identity');
  return { usdToCad: positive(q.regularMarketPrice), timestamp: timestamp(q.regularMarketTime), receivedAt, delayMinutes: delay(q) };
}
export class YahooProvider implements MarketDataProvider {
  private readonly client = new YahooFinance();
  async getStock(symbol: string): Promise<StockObservation> {
    const raw = await this.client.quote(symbol);
    return normalizeStock(raw, symbol, new Date().toISOString());
  }
  async getUsdToCad(): Promise<FxObservation> {
    const raw = await this.client.quote('CAD=X');
    return normalizeFx(raw, new Date().toISOString());
  }
}
