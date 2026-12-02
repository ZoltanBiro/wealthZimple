export type Currency = 'CAD' | 'USD';
export type Exchange = 'NYSE' | 'NASDAQ' | 'TSX' | 'TSXV';
export interface Instrument { readonly symbol: string; readonly exchange: Exchange; readonly currency: Currency; readonly kind: 'STOCK' | 'ETF' }
export interface Quote { readonly instrument: Instrument; readonly price: string; readonly timestamp: string }
export interface FxQuote { readonly usdToCad: string; readonly timestamp: string }
export interface StockObservation extends Quote { readonly receivedAt: string; readonly marketState: string | null; readonly delayMinutes: number | null }
export interface FxObservation extends FxQuote { readonly receivedAt: string; readonly delayMinutes: number | null }
export interface MarketDataProvider { getStock(symbol: string): Promise<StockObservation>; getUsdToCad(): Promise<FxObservation> }
