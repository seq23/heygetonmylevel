// Shared tools for the math template generators (math-gen/gNN.mjs). Exact numbers only.
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
export class Frac {
  constructor(n, d) {
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) throw new Error(`bad fraction ${n}/${d}`);
    const g = gcd(n, d) * (d < 0 ? -1 : 1);
    this.n = n / g || 0; this.d = d / g;
  }
  toString() { return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}`; }
}
export const F = (n, d = 1) => (n instanceof Frac && d === 1 ? n : new Frac(n, d));
export const add = (a, b) => { a = F(a); b = F(b); return F(a.n * b.d + b.n * a.d, a.d * b.d); };
export const neg = (a) => { a = F(a); return F(-a.n, a.d); };
export const sub = (a, b) => add(a, neg(b));
export const mul = (...xs) => xs.map((x) => F(x)).reduce((a, b) => F(a.n * b.n, a.d * b.d), F(1));
export const div = (a, b) => { b = F(b); return mul(a, F(b.d, b.n)); };
export const val = (a) => { a = F(a); return a.n / a.d; };
export const eq = (a, b) => key(a) === key(b);
export const round = (x, p = 0) => F(Math.round((x + Number.EPSILON) * 10 ** p), 10 ** p); // for measured (not exact) answers
// a decimal string when the fraction ends, a fraction otherwise
export const dec = (a, places) => {
  a = F(a); let d = a.d, k = 0;
  while (d % 10 === 0) { d /= 10; } while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
  if (d !== 1) return a.toString();
  while ((a.n * 10 ** k) % a.d) k++;
  return (a.n / a.d).toFixed(places === undefined ? k : Math.max(k, places));
};
export const usd = (cents) => `$${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
export const com = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
export const pl = (n, one, many = `${one}s`) => `${com(n)} ${n === 1 ? one : many}`;
export const sg = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`); // "+ 5" / "- 5" after another term
export const co = (n) => (n === 1 ? "" : n === -1 ? "-" : `${n}`); // coefficient in front of a letter
export const par = (n) => (n < 0 ? `(${n})` : `${n}`);
// a polynomial from high power to low: poly([1,-3,2]) = "x^2 - 3x + 2"
export const poly = (cs, v = "x") => {
  let out = "";
  cs.forEach((c, i) => {
    const p = cs.length - 1 - i;
    if (!c) return;
    const m = Math.abs(c), body = `${m === 1 && p ? "" : m}${p ? v : ""}${p > 1 ? `^${p}` : ""}`;
    out += out ? ` ${c < 0 ? "-" : "+"} ${body}` : `${c < 0 ? "-" : ""}${body}`;
  });
  return out || "0";
};
export const polyMul = (a, b) => { const o = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; };
export const at = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
export const key = (v) => {
  if (typeof v === "number") { if (!Number.isInteger(v)) throw new Error(`not exact: ${v}`); return String(v || 0); }
  if (Array.isArray(v)) return `[${v.map(key).join(", ")}]`;
  if (v instanceof Frac || typeof v === "string") return String(v);
  throw new Error(`bad value ${v}`);
};
export const rng = (seed) => {
  let s = seed >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const i = (a, b) => a + Math.floor(u() * (b - a + 1));
  const p = (xs) => xs[i(0, xs.length - 1)];
  return { i, p, b: () => u() < 0.5, nz: (a, b) => { let x; do x = i(a, b); while (!x); return x; },
    sh: (xs) => { xs = [...xs]; for (let k = xs.length - 1; k > 0; k--) { const j = i(0, k);[xs[k], xs[j]] = [xs[j], xs[k]]; } return xs; } };
};
export const NAMES = ["Mia", "Omar", "Rosa", "Theo", "Kim", "Andre", "Lena", "Sam", "Priya", "Luis"];
