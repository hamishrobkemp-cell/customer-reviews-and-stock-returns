export const JIN_PAPER =
  "https://onlinelibrary.wiley.com/doi/10.1111/jbfa.12680";
export type Stock = {
  t: string;
  rank: number;
  delta: number;
  band: "top" | "bottom" | "middle";
  n: number;
  beat: boolean;
};
export type Period = {
  month: string;
  q: string;
  start: string;
  end: string;
  held: boolean;
  top: number;
  bottom: number;
  sp: number;
  all: number;
  high: number;
  low: number;
  stars: number;
  lex: number;
  stocks: Stock[];
};
export type Track =
  "top" | "bottom" | "sp" | "all" | "high" | "low" | "stars" | "lex";
export type Results = {
  rows: Period[];
  skipped: string[];
  alpha: { months: number; alpha: number } | null;
  equalAlpha: { months: number; alpha: number } | null;
};
export type Replay = {
  t: string;
  q: string;
  origin: string;
  n: number;
  prior: number;
  before: number;
  after: number;
  starsBefore: number;
  starsAfter: number;
  dates: string[];
  values: number[][];
};
type RiskPair = { lo: number; hi: number; rho: number };
type Diagnostic = {
  n: number;
  held: boolean;
  start: string;
  base: RiskPair;
  growth: RiskPair;
  tone: RiskPair;
  partial: number;
};
type Comparison = { eval: number; mae: { past: number; language: number } };
export type Release = {
  diagnostics: {
    rows: Diagnostic[];
    labels: number;
    raw: number;
    rank: number;
    comparisons: { risk: Comparison; sales: Comparison; full: Comparison };
  };
  influence: Record<string, number>;
  language: {
    n: number;
    train: number;
    audit: number;
    validation: number;
    nb: number;
    lex: number;
  };
  universe: Record<string, { name: string; stage: number }>;
  study: Results;
  clothing: Results | null;
  scores: { mae: number[]; n: number; wins: number }[];
  cases: string[];
  replays: Record<string, Replay>;
};
export type Projection = { date: string; price: number; returns: number[] };
export type Forecasts = Record<string, Projection>;
export const fmt = (v: number, p = 2) => Math.abs(v).toFixed(p);
export const sign = (v: number, p = 2) =>
  (v < 0 ? "−" : v > 0 ? "+" : "") + fmt(v, p);
export const percent = (v: number, p = 2) => sign(v, p) + "%";
export const usd = (v: number) => (v < 0 ? "−" : "") + "$" + fmt(v);
export const n = (v: number) => v.toLocaleString("en-US");
export const day = (key: string, short = false) =>
  new Date(key + "T00:00:00Z")
    .toLocaleDateString("en-US", {
      month: "short",
      day: short ? undefined : "numeric",
      year: short ? "2-digit" : "numeric",
      timeZone: "UTC",
    })
    .replace(/ (\d\d)$/, " ’$1");
export const avg = (rows: Period[], k: Track) =>
  rows.reduce((s, r) => s + r[k], 0) / rows.length;
export const compound = (rows: Period[], k: Track) =>
  rows.reduce((a, r) => [...a, a[a.length - 1] * (1 + r[k] / 100)], [100]);
export const marks = [
  "No change",
  "Price history",
  "Add stars & volume",
  "Add review language",
];
export const cssColor = (v: number) => (v > 0 ? "pos" : v < 0 ? "neg" : "");
