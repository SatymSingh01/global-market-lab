export function num(v: unknown): number | null {
  if (v == null) return null;
  const s = String(v).replace(/[%+,]/g, "").trim();
  if (!s || s === "UNCH" || s === "--") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function pct(v: unknown): number | null {
  return num(v);
}
