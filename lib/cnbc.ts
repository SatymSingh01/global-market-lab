import { UNIVERSE } from "./universe";
import { num, pct } from "./parse";

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

export type Quote = {
  symbol: string;
  name: string;
  last: number | null;
  change: number | null;
  changePct: number | null;
  open: number | null;
  high: number | null;
  low: number | null;
  prev: number | null;
  volume: number | null;
  yearHigh: number | null;
  yearLow: number | null;
  yearHighDate: string | null;
  yearLowDate: string | null;
  marketStatus: string | null;
  lastTime: string | null;
  exchange: string | null;
  source: string | null;
  realTime: boolean;
  pe: number | null;
  mktCap: string | null;
};

export type Bar = { t: string; o: number; h: number; l: number; c: number };

async function getJson(url: string, timeoutMs = 18000): Promise<unknown> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

function chunk<T>(arr: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

export async function fetchQuotes(): Promise<Quote[]> {
  const symbols = UNIVERSE.map((u) => u.symbol);
  const batches = chunk(symbols, 40);
  const rows: Quote[] = [];
  for (const batch of batches) {
    const joined = batch.map((s) => encodeURIComponent(s)).join("|");
    const url =
      "https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?symbols=" +
      joined +
      "&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json&events=1";
    const data = (await getJson(url)) as {
      FormattedQuoteResult?: { FormattedQuote?: Record<string, unknown>[] };
    };
    const list = data.FormattedQuoteResult?.FormattedQuote ?? [];
    for (const q of list) {
      if (Number(q.code) !== 0) continue;
      const symbol = String(q.symbol ?? "");
      rows.push({
        symbol,
        name: String(q.name || q.shortName || symbol),
        last: num(q.last),
        change: num(q.change),
        changePct: pct(q.change_pct),
        open: num(q.open),
        high: num(q.high),
        low: num(q.low),
        prev: num(q.previous_day_closing),
        volume: num(q.volume),
        yearHigh: num(q.yrhiprice),
        yearLow: num(q.yrloprice),
        yearHighDate: q.yrhidate ? String(q.yrhidate) : null,
        yearLowDate: q.yrlodate ? String(q.yrlodate) : null,
        marketStatus: q.curmktstatus ? String(q.curmktstatus) : null,
        lastTime: q.last_time ? String(q.last_time) : q.last_timedate ? String(q.last_timedate) : null,
        exchange: q.exchange ? String(q.exchange) : null,
        source: q.source ? String(q.source) : "CNBC quote cache",
        realTime: String(q.realTime) === "true",
        pe: num(q.pe),
        mktCap: q.mktcapView ? String(q.mktcapView) : null,
      });
    }
  }
  return rows;
}

function ymd(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}${m}${day}000000`;
}

export async function fetchBars(symbol: string): Promise<Bar[]> {
  const end = new Date();
  const start = new Date(end.getTime() - 80 * 86400000);
  const url =
    "https://ts-api.cnbc.com/harmony/app/bars/" +
    encodeURIComponent(symbol) +
    `/1D/${ymd(start)}/${ymd(end)}/adjusted/EST5EDT.json`;
  const data = (await getJson(url, 12000)) as {
    barData?: { priceBars?: { tradeTime: string; open: string; high: string; low: string; close: string }[] };
  };
  const bars = data.barData?.priceBars ?? [];
  return bars
    .map((b) => ({
      t: String(b.tradeTime).slice(0, 8),
      o: num(b.open) ?? 0,
      h: num(b.high) ?? 0,
      l: num(b.low) ?? 0,
      c: num(b.close) ?? 0,
    }))
    .filter((b) => b.c > 0 && b.h > 0 && b.l > 0);
}

export async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return out;
}
