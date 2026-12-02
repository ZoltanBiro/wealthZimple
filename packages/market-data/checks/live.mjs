import { createMarketData } from '../dist/index.js';
const data = createMarketData();
const symbols = process.argv.slice(2); if (!symbols.length) symbols.push('AAPL','RY.TO','SPY');
const jobs = [...symbols.map(s=>[s,()=>data.getQuote(s)]), ['USD/CAD',()=>data.getExchangeRate('USD','CAD')]];
for (const [label, run] of jobs) {
  try { const q = await run(); console.log(label, JSON.stringify({...q, ageSeconds:(Date.now()-Date.parse(q.timestamp))/1000},null,2)); }
  catch (error) { console.error(label, error instanceof Error ? error.message : String(error)); process.exitCode=1; }
}
