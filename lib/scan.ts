import { BY_SYMBOL, type Group } from "./universe";
import { fetchBars, fetchQuotes, mapPool, type Bar, type Quote } from "./cnbc";

export type Row = Quote & {
  group: Group;
  displayName: string;
  unit?: string;
  distYearHighPct: number | null;
  distYearLowPct: number | null;
  nearYearHigh: boolean;
  nearYearLow: boolean;
  atYearHigh: boolean;
  atYearLow: boolean;
  strongHigh20: number | null;
  strongLow20: number | null;
  breakingHigh20: boolean;
  breakingLow20: boolean;
  lookbackDays: number;
};

export type Snapshot = {
  asOf: string;
  source: string;
  note: string;
  marketStatus: string | null;
  rows: Row[];
};

const LOOKBACK = 20;
const NEAR_PCT = 1.5;

let quoteCache: { at: number; quotes: Quote[] } | null = null;
let barCache: { at: number; bars: Record<string, Bar[]> } | null = null;

function distPct(last: number | null, level: number | null): number | null {
  if (last == null || level == null || level === 0) return null;
  return ((last / level) - 1) * 100;
}

function levels(bars: Bar[], last: number | null) {
  if (bars.length < 8) {
    return { strongHigh20: null, strongLow20: null, breakingHigh20: false, breakingLow20: false, lookbackDays: 0 };
  }
  const today = bars[bars.length - 1];
  const prior = bars.slice(0, -1).slice(-LOOKBACK);
  if (prior.length < 8) {
    return { strongHigh20: null, strongLow20: null, breakingHigh20: false, breakingLow20: false, lookbackDays: prior.length };
  }
  const strongHigh20 = Math.max(...prior.map((b) => b.h));
  const strongLow20 = Math.min(...prior.map((b) => b.l));
  const px = last ?? today.c;
  return {
    strongHigh20,
    strongLow20,
    breakingHigh20: px > strongHigh20,
    breakingLow20: px < strongLow20,
    lookbackDays: prior.length,
  };
}

export async function buildSnapshot(): Promise<Snapshot> {
  const now = Date.now();
  if (!quoteCache || now - quoteCache.at > 12_000) {
    quoteCache = { at: now, quotes: await fetchQuotes() };
  }
  if (!barCache || now - barCache.at > 5 * 60_000) {
    const symbols = quoteCache.quotes.map((q) => q.symbol);
    const pairs = await mapPool(symbols, 10, async (symbol) => {
      try {
        return [symbol, await fetchBars(symbol)] as const;
      } catch {
        return [symbol, [] as Bar[]] as const;
      }
    });
    barCache = { at: Date.now(), bars: Object.fromEntries(pairs) };
  }

  const rows: Row[] = quoteCache.quotes.map((q) => {
    const meta = BY_SYMBOL[q.symbol];
    const lv = levels(barCache!.bars[q.symbol] || [], q.last);
    const distYearHighPct = distPct(q.last, q.yearHigh);
    const distYearLowPct = distPct(q.last, q.yearLow);
    const atYearHigh = q.last != null && q.yearHigh != null && q.last >= q.yearHigh * 0.999;
    const atYearLow = q.last != null && q.yearLow != null && q.last <= q.yearLow * 1.001;
    return {
      ...q,
      group: meta?.group ?? "us",
      displayName: meta?.name ?? q.name,
      unit: meta?.unit,
      distYearHighPct,
      distYearLowPct,
      nearYearHigh: distYearHighPct != null && distYearHighPct >= -NEAR_PCT,
      nearYearLow: distYearLowPct != null && distYearLowPct <= NEAR_PCT,
      atYearHigh,
      atYearLow,
      ...lv,
    };
  });

  const us = rows.find((r) => r.group === "us" && r.marketStatus);
  const status = us?.marketStatus ?? rows.find((r) => r.marketStatus)?.marketStatus ?? null;
  return {
    asOf: new Date().toISOString(),
    source: "CNBC public quote cache and daily bars (exchange last sale where marked real-time)",
    note: "Educational screen only. Not investment advice. Futures are front-month contracts, not spot. Always confirm prices with your broker before trading.",
    marketStatus: status,
    rows,
  };
}
