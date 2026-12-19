"use client";

import { useEffect, useMemo, useState } from "react";

type Row = {
  symbol: string;
  displayName: string;
  group: string;
  last: number | null;
  changePct: number | null;
  high: number | null;
  low: number | null;
  yearHigh: number | null;
  yearLow: number | null;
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
  lastTime: string | null;
  marketStatus: string | null;
  realTime: boolean;
  unit?: string;
};

type Snapshot = {
  asOf: string;
  source: string;
  note: string;
  marketStatus: string | null;
  rows: Row[];
  error?: string;
};

const TABS = [
  ["all", "All"],
  ["index", "US indices"],
  ["us", "US stocks"],
  ["metal", "Metals"],
  ["energy", "Oil & energy"],
  ["global", "World indices"],
  ["fx", "FX & rates"],
] as const;

function fmt(n: number | null, d = 2) {
  if (n == null || !Number.isFinite(n)) return "–";
  return n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
}
function fpct(n: number | null) {
  if (n == null || !Number.isFinite(n)) return "–";
  return `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;
}
function cls(n: number | null) {
  if (n == null) return "";
  return n > 0 ? "up" : n < 0 ? "down" : "";
}

export default function Page() {
  const [data, setData] = useState<Snapshot | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ k: keyof Row; dir: number }>({ k: "changePct", dir: -1 });
  const [picked, setPicked] = useState<Row | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/snapshot", { cache: "no-store" });
      const json = (await res.json()) as Snapshot;
      if (!res.ok || json.error) throw new Error(json.error || "Could not load market data");
      setData(json);
      setErr(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load market data");
    }
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, []);

  const rows = useMemo(() => {
    const all = data?.rows ?? [];
    return all.filter((r) => {
      if (tab !== "all" && r.group !== tab) return false;
      if (!q.trim()) return true;
      const s = q.trim().toLowerCase();
      return r.symbol.toLowerCase().includes(s) || r.displayName.toLowerCase().includes(s);
    });
  }, [data, tab, q]);

  const movers = rows.filter((r) => r.group !== "index" && r.group !== "global" && r.group !== "fx");
  const gainers = [...movers].filter((r) => (r.changePct ?? 0) > 0).sort((a, b) => (b.changePct ?? 0) - (a.changePct ?? 0)).slice(0, 8);
  const losers = [...movers].filter((r) => (r.changePct ?? 0) < 0).sort((a, b) => (a.changePct ?? 0) - (b.changePct ?? 0)).slice(0, 8);
  const highs = [...rows].filter((r) => r.breakingHigh20 || r.nearYearHigh).sort((a, b) => Number(b.atYearHigh) - Number(a.atYearHigh) || (b.changePct ?? 0) - (a.changePct ?? 0)).slice(0, 8);
  const lows = [...rows].filter((r) => r.breakingLow20 || r.nearYearLow).sort((a, b) => Number(b.atYearLow) - Number(a.atYearLow) || (a.changePct ?? 0) - (b.changePct ?? 0)).slice(0, 8);

  const tape = (data?.rows ?? []).filter((r) =>
    [".SPX", ".IXIC", ".DJI", ".VIX", "@GC.1", "@SI.1", "@CL.1", "@BZ.1", "@HG.1", "@NG.1"].includes(r.symbol),
  );

  const table = [...rows].sort((a, b) => {
    const av = a[sort.k];
    const bv = b[sort.k];
    if (typeof av === "string" && typeof bv === "string") return av.localeCompare(bv) * sort.dir;
    return (((av as number) ?? -Infinity) - ((bv as number) ?? -Infinity)) * sort.dir;
  });

  function clickSort(k: keyof Row) {
    setSort((s) => (s.k === k ? { k, dir: -s.dir } : { k, dir: k === "displayName" || k === "symbol" ? 1 : -1 }));
  }

  return (
    <>
      <div className="banner">
        Educational software, not investment advice. Prices come from public CNBC quote feeds onto this page so you can study the market yourself. Confirm every number with your broker before you trade.
      </div>
      <div className="wrap">
        <div className="top">
          <div>
            <h1>Global Market Lab</h1>
            <div className="sub">
              US stocks, metals, oil, commodities and world indices. See who is up, who is down, who is at a 52-week high or low, and who is breaking a recent 20-day high or low.
            </div>
          </div>
          <div className="meta">
            {data ? (
              <>
                Updated {new Date(data.asOf).toLocaleString()}
                <br />
                Market {data.marketStatus || "status n/a"} · refreshes every 20s
              </>
            ) : (
              "Loading live quotes…"
            )}
          </div>
        </div>

        {err && <div className="err">{err}</div>}

        <div className="tape">
          {tape.map((r) => (
            <div className="tick" key={r.symbol} onClick={() => setPicked(r)}>
              <div className="k">{r.displayName}</div>
              <div className="p">{fmt(r.last, r.last && r.last < 10 ? 3 : 2)}</div>
              <div className={cls(r.changePct)}>{fpct(r.changePct)}</div>
            </div>
          ))}
        </div>

        <div className="pills">
          {TABS.map(([id, label]) => (
            <button key={id} className={`pill ${tab === id ? "on" : ""}`} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
          <input className="search" placeholder="Find a name or symbol" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="grid4">
          <ListCard title="Top gainers" hint="Largest % rise in the current filter" rows={gainers} onPick={setPicked} />
          <ListCard title="Top losers" hint="Largest % drop in the current filter" rows={losers} onPick={setPicked} />
          <ListCard title="Breaking highs" hint="Above the prior 20-day high, or within 1.5% of the 52-week high" rows={highs} onPick={setPicked} flag="high" />
          <ListCard title="Breaking lows" hint="Below the prior 20-day low, or within 1.5% of the 52-week low" rows={lows} onPick={setPicked} flag="low" />
        </div>

        <div className="table-card">
          <div className="table-head">
            <strong>Full list</strong>
            <span className="muted">{table.length} names · click a row for the levels</span>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th onClick={() => clickSort("symbol")}>Symbol</th>
                  <th onClick={() => clickSort("displayName")}>Name</th>
                  <th onClick={() => clickSort("last")}>Last</th>
                  <th onClick={() => clickSort("changePct")}>Today</th>
                  <th onClick={() => clickSort("yearHigh")}>52w high</th>
                  <th onClick={() => clickSort("yearLow")}>52w low</th>
                  <th onClick={() => clickSort("strongHigh20")}>20d high</th>
                  <th onClick={() => clickSort("strongLow20")}>20d low</th>
                  <th>Flags</th>
                </tr>
              </thead>
              <tbody>
                {table.map((r) => (
                  <tr key={r.symbol} onClick={() => setPicked(r)}>
                    <td>{r.symbol}</td>
                    <td>{r.displayName}</td>
                    <td>{fmt(r.last, r.last && r.last < 10 ? 3 : 2)}</td>
                    <td className={cls(r.changePct)}>{fpct(r.changePct)}</td>
                    <td>{fmt(r.yearHigh)}</td>
                    <td>{fmt(r.yearLow)}</td>
                    <td>{fmt(r.strongHigh20)}</td>
                    <td>{fmt(r.strongLow20)}</td>
                    <td>
                      {r.atYearHigh && <span className="tag hi">52w high</span>}
                      {r.nearYearHigh && !r.atYearHigh && <span className="tag hi">near 52w high</span>}
                      {r.breakingHigh20 && <span className="tag hi">20d high break</span>}
                      {r.atYearLow && <span className="tag lo">52w low</span>}
                      {r.nearYearLow && !r.atYearLow && <span className="tag lo">near 52w low</span>}
                      {r.breakingLow20 && <span className="tag lo">20d low break</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {picked && (
          <div className="card" style={{ marginTop: 16, minHeight: 0 }}>
            <h2>
              {picked.displayName} <span className="muted">{picked.symbol}</span>
            </h2>
            <p>
              Last <b>{fmt(picked.last, picked.last && picked.last < 10 ? 3 : 2)}</b>{" "}
              <span className={cls(picked.changePct)}>{fpct(picked.changePct)}</span>
              {picked.unit ? ` · ${picked.unit}` : ""} · session high {fmt(picked.high)} / low {fmt(picked.low)}
            </p>
            <p className="muted">
              52-week high {fmt(picked.yearHigh)} ({fpct(picked.distYearHighPct)} from last) · 52-week low {fmt(picked.yearLow)} (
              {fpct(picked.distYearLowPct)} from last)
              <br />
              Recent strong high (prior 20 sessions) {fmt(picked.strongHigh20)} · recent strong low {fmt(picked.strongLow20)}
              <br />
              Quote time {picked.lastTime || "n/a"} · {picked.realTime ? "marked real-time by the feed" : "may be delayed"} · {picked.marketStatus}
            </p>
            <p className="muted">This is a study screen. It does not tell you to buy or sell. Use your own analysis.</p>
          </div>
        )}

        <div className="help">
          <b>How to read the flags.</b> A <i>recent strong high</i> is the highest daily high of the previous 20 trading days, not counting today. A <i>recent strong low</i> is the lowest daily low of those same days. “Breaking” means the last price is through that level. 52-week high and low come from the quote feed. Near means within 1.5%.
          <br />
          {data?.source}. {data?.note}
        </div>
      </div>
    </>
  );
}

function ListCard({
  title,
  hint,
  rows,
  onPick,
  flag,
}: {
  title: string;
  hint: string;
  rows: Row[];
  onPick: (r: Row) => void;
  flag?: "high" | "low";
}) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <div className="hint">{hint}</div>
      {rows.length === 0 && <div className="muted">None in this filter right now.</div>}
      {rows.map((r) => (
        <div className="row" key={r.symbol} onClick={() => onPick(r)}>
          <div>
            <div className="n">{r.displayName}</div>
            <div className="s">
              {r.symbol}
              {flag === "high" && r.breakingHigh20 ? " · broke 20d high" : ""}
              {flag === "low" && r.breakingLow20 ? " · broke 20d low" : ""}
            </div>
          </div>
          <div className="r">
            <div>{fmt(r.last, r.last && r.last < 10 ? 3 : 2)}</div>
            <div className={cls(r.changePct)}>{fpct(r.changePct)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
