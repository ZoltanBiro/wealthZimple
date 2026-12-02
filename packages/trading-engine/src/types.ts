export type Currency = 'CAD' | 'USD';
export type Exchange = 'NYSE' | 'NASDAQ' | 'TSX' | 'TSXV';
export type Side = 'BUY' | 'SELL';
/** Decimal amounts cross the public boundary as base-10 strings. */
export type Amount = string;
export interface Instrument { readonly symbol: string; readonly exchange: Exchange; readonly currency: Currency; readonly kind: 'STOCK' | 'ETF' }
export interface Position { readonly instrument: Instrument; readonly quantity: number; readonly costCAD: Amount }
export interface Portfolio { readonly cashCAD: Amount; readonly positions: readonly Position[]; readonly realizedGainCAD: Amount }
export interface Order { readonly instrument: Instrument; readonly side: Side; readonly quantity: number }
export interface Quote { readonly instrument: Instrument; readonly price: Amount; readonly timestamp: string }
export interface FxQuote { readonly usdToCad: Amount; readonly timestamp: string }
/** Eligibility is supplied by the application/market-data adapter, not inferred by the engine. */
export interface ExecutionContext { readonly quote: Quote; readonly fx?: FxQuote; readonly now: string; readonly regularSessionOpen: boolean; readonly maxQuoteAgeMs: number; readonly maxFxAgeMs: number }
export interface LedgerEntry { readonly kind: 'OPENING_CAPITAL' | 'BUY' | 'SELL'; readonly cashDeltaCAD: Amount; readonly timestamp: string }
export interface Execution { readonly order: Order; readonly price: Amount; readonly nativeGross: Amount; readonly usdToCad: Amount | null; readonly grossCAD: Amount; readonly quoteTimestamp: string; readonly fxTimestamp: string | null; readonly timestamp: string; readonly realizedGainCAD: Amount }
export interface TradeResult { readonly portfolio: Portfolio; readonly execution: Execution; readonly ledger: LedgerEntry }
export interface Valuation { readonly cashCAD: Amount; readonly holdingsCAD: Amount; readonly totalCAD: Amount; readonly unrealizedGainCAD: Amount }
