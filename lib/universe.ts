export type Group =
  | "index"
  | "us"
  | "metal"
  | "energy"
  | "commodity"
  | "global"
  | "fx";

export type Instrument = {
  symbol: string;
  name: string;
  group: Group;
  unit?: string;
};

export const UNIVERSE: Instrument[] = [
  { symbol: ".SPX", name: "S&P 500", group: "index" },
  { symbol: ".IXIC", name: "Nasdaq Composite", group: "index" },
  { symbol: ".NDX", name: "Nasdaq 100", group: "index" },
  { symbol: ".DJI", name: "Dow Jones", group: "index" },
  { symbol: ".RUT", name: "Russell 2000", group: "index" },
  { symbol: ".VIX", name: "VIX", group: "index" },

  { symbol: "AAPL", name: "Apple", group: "us" },
  { symbol: "MSFT", name: "Microsoft", group: "us" },
  { symbol: "NVDA", name: "NVIDIA", group: "us" },
  { symbol: "AMZN", name: "Amazon", group: "us" },
  { symbol: "GOOGL", name: "Alphabet", group: "us" },
  { symbol: "META", name: "Meta", group: "us" },
  { symbol: "TSLA", name: "Tesla", group: "us" },
  { symbol: "AVGO", name: "Broadcom", group: "us" },
  { symbol: "BRK.B", name: "Berkshire Hathaway", group: "us" },
  { symbol: "JPM", name: "JPMorgan", group: "us" },
  { symbol: "V", name: "Visa", group: "us" },
  { symbol: "MA", name: "Mastercard", group: "us" },
  { symbol: "UNH", name: "UnitedHealth", group: "us" },
  { symbol: "JNJ", name: "Johnson & Johnson", group: "us" },
  { symbol: "WMT", name: "Walmart", group: "us" },
  { symbol: "PG", name: "Procter & Gamble", group: "us" },
  { symbol: "HD", name: "Home Depot", group: "us" },
  { symbol: "COST", name: "Costco", group: "us" },
  { symbol: "LLY", name: "Eli Lilly", group: "us" },
  { symbol: "BAC", name: "Bank of America", group: "us" },
  { symbol: "NFLX", name: "Netflix", group: "us" },
  { symbol: "AMD", name: "AMD", group: "us" },
  { symbol: "ORCL", name: "Oracle", group: "us" },
  { symbol: "CRM", name: "Salesforce", group: "us" },
  { symbol: "ADBE", name: "Adobe", group: "us" },
  { symbol: "INTC", name: "Intel", group: "us" },
  { symbol: "CSCO", name: "Cisco", group: "us" },
  { symbol: "QCOM", name: "Qualcomm", group: "us" },
  { symbol: "MU", name: "Micron", group: "us" },
  { symbol: "AMAT", name: "Applied Materials", group: "us" },
  { symbol: "PLTR", name: "Palantir", group: "us" },
  { symbol: "UBER", name: "Uber", group: "us" },
  { symbol: "DIS", name: "Disney", group: "us" },
  { symbol: "BA", name: "Boeing", group: "us" },
  { symbol: "CAT", name: "Caterpillar", group: "us" },
  { symbol: "GE", name: "GE Aerospace", group: "us" },
  { symbol: "XOM", name: "Exxon Mobil", group: "energy" },
  { symbol: "CVX", name: "Chevron", group: "energy" },
  { symbol: "COP", name: "ConocoPhillips", group: "energy" },
  { symbol: "SLB", name: "SLB", group: "energy" },
  { symbol: "NEM", name: "Newmont", group: "metal" },
  { symbol: "FCX", name: "Freeport-McMoRan", group: "metal" },
  { symbol: "NUE", name: "Nucor", group: "metal" },
  { symbol: "GLD", name: "SPDR Gold Shares", group: "metal" },
  { symbol: "SLV", name: "iShares Silver Trust", group: "metal" },
  { symbol: "USO", name: "United States Oil Fund", group: "energy" },
  { symbol: "XLE", name: "Energy Select SPDR", group: "energy" },

  { symbol: "@GC.1", name: "Gold futures", group: "metal", unit: "USD/oz" },
  { symbol: "@SI.1", name: "Silver futures", group: "metal", unit: "USD/oz" },
  { symbol: "@HG.1", name: "Copper futures", group: "metal", unit: "USD/lb" },
  { symbol: "@PL.1", name: "Platinum futures", group: "metal", unit: "USD/oz" },
  { symbol: "@PA.1", name: "Palladium futures", group: "metal", unit: "USD/oz" },
  { symbol: "@CL.1", name: "WTI crude oil", group: "energy", unit: "USD/bbl" },
  { symbol: "@BZ.1", name: "Brent crude oil", group: "energy", unit: "USD/bbl" },
  { symbol: "@NG.1", name: "Natural gas", group: "energy", unit: "USD/MMBtu" },
  { symbol: "@HO.1", name: "Heating oil", group: "energy", unit: "USD/gal" },
  { symbol: "@RB.1", name: "RBOB gasoline", group: "energy", unit: "USD/gal" },

  { symbol: ".FTSE", name: "FTSE 100", group: "global" },
  { symbol: ".GDAXI", name: "DAX", group: "global" },
  { symbol: ".N225", name: "Nikkei 225", group: "global" },
  { symbol: ".HSI", name: "Hang Seng", group: "global" },
  { symbol: ".SSEC", name: "Shanghai Composite", group: "global" },
  { symbol: ".AXJO", name: "ASX 200", group: "global" },

  { symbol: "EUR=", name: "EUR/USD", group: "fx" },
  { symbol: "JPY=", name: "USD/JPY", group: "fx" },
  { symbol: "GBP=", name: "GBP/USD", group: "fx" },
  { symbol: "US10Y", name: "US 10-year yield", group: "fx", unit: "%" },
];

export const BY_SYMBOL = Object.fromEntries(UNIVERSE.map((x) => [x.symbol, x]));
