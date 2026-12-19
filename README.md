# Global Market Lab

A free, readable dashboard for US stocks, metals, oil, commodities, and world indices.

It pulls public quotes and daily bars from CNBC’s quote cache, then computes:

- top gainers and top losers
- 52-week highs and lows
- breaks of the prior 20-day high or low

**Educational software, not investment advice.** Confirm prices with your broker before trading.

## Run locally

```bash
cd global-lab
npm install
npm run dev
```

Open http://localhost:8820

## Data

- Quotes: CNBC public quote endpoint (includes last, % change, 52-week high/low)
- History: CNBC daily bars, used for 20-day strong highs and lows
- Futures (`@GC.1`, `@CL.1`, …) are front-month contracts, not spot prices

Yahoo Finance was rate-limited from this environment, so this app uses CNBC instead.
