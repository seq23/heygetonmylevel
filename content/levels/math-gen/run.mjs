#!/usr/bin/env node
// Makes and proves the math templates. Source: math-gen/gNN.mjs. Writes src/math/gNN.md and math-gen/samples.txt.
//   node math-gen/run.mjs             every grade, 400 random instances of each template
//   node math-gen/run.mjs 5 6         those grades only
//   node math-gen/run.mjs --self-test breaks each rule in turn and must catch every one
// A template: T(skill, title, ask, numbers, answer, check, wrong, gen, options). gen(r) returns
//   { v: named numbers, q: question, ad: adult wording (optional), a: answer, c: answer by a second method (or ok: true/false), w: wrong answers in the order of the Wrong line (null = does not apply) }
//   ada, adw: the adult key and adult wrong answers, needed when the choices name things from the child wording
//   or null to redraw. Options: neg (negative choices allowed), long (long decimals are the point, like 0.00004), few (fewer distinct questions allowed).
// After a pass, src/math/gNN.md is written; a failing grade is not written. g04.md is hand written, so g04.mjs (if present) only proves it.
import { writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { rng, key, Frac } from "./lib.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const N = 400;
const pad = (n) => String(n).padStart(2, "0");
const isNeg = (v) => (Array.isArray(v) ? v.some(isNeg) : v instanceof Frac ? v.n < 0 : typeof v === "number" && v < 0);
// choices that use a word from the child question that the adult question never says
const strayWords = (x, choices) => !x.ad ? [] : [...new Set(choices.join(" ").toLowerCase().match(/[a-z]{4,}/g) ?? [])].filter((w) => x.q.toLowerCase().includes(w) && !x.ad.toLowerCase().includes(w));
const badText = (s, long) => ((!long && /\.\d{5,}/.test(s)) || /undefined|NaN|\[object|null|Infinity|\+ -|- -|\{|\}/.test(s) ? "broken text" : /(^|[^\d.,/$:-])1 (?!(is|as|has|less|plus|minus|times|does|this|pass)\b)[a-z]+s\b/.test(s) ? "1 with a plural" : /\ba [aeio]/i.test(s.replace(/\ba (one|once|unit)/gi, "")) ? "a before a vowel" : null);

export function prove(g, t, n = N) {
  const errs = [], [skill, , ask, numbers, , , wrong, gen, opt = {}] = t;
  const id = `math.g${pad(g)}.${skill}`, r = rng(g * 1000 + skill.charCodeAt(1) * 31 + skill.charCodeAt(4) * 7);
  const err = (m) => { if (errs.length < 3) errs.push(`${id} ${m}`); };
  const parts = wrong.split("; ").length, seen = new Set(), range = {}, samples = [];
  const neg = opt.neg ?? false;
  let made = 0, draws = 0, minWrong = 9;
  while (made < n) {
    if (++draws > n * 40) { err(`only ${made} good instances in ${draws} draws`); break; }
    let x; try { x = gen(r); } catch (e) { err(`threw ${e.message}`); break; }
    if (!x) continue;
    let ka, kc, w;
    try { ka = key(x.a); kc = x.ok === undefined ? key(x.c) : null; w = x.w.filter((y) => y !== null); w.forEach(key); } catch (e) { err(e.message); break; }
    if (x.w.length !== parts) { err(`gives ${x.w.length} wrong answers, the Wrong line names ${parts}`); break; }
    if (x.ok === undefined ? ka !== kc : x.ok !== true) err(`key ${ka} but the second method gives ${kc ?? "false"}: ${x.q}`);
    const kw = w.map(key);
    if (new Set([ka, ...kw]).size !== kw.length + 1) continue;         // two choices match: redraw
    if (!neg && isNeg(x.a)) err(`negative answer ${ka}: ${x.q}`);
    if (!neg && w.some(isNeg)) continue;                                // a negative choice would give itself away: redraw
    minWrong = Math.min(minWrong, kw.length);
    const adk = x.ada === undefined ? [ka, ...kw] : [x.ada, ...x.adw].map(key), stray = strayWords(x, adk);
    if (stray.length) err(`adult choices say "${stray.join(", ")}", the adult question does not: ${x.ad}`);
    if (new Set(adk).size !== kw.length + 1) err(`adult choices do not line up with the child ones: ${adk.join(" | ")}`);
    for (const s of [x.q, x.ad].filter(Boolean)) { const b = badText(s, opt.long); if (b) err(`${b}: ${s}`); }
    for (const s of [ka, ...kw]) if (/undefined|NaN|\+ -|- -/.test(s)) err(`broken choice ${s}`);
    for (const [k, y] of Object.entries(x.v ?? {})) { const z = (range[k] ??= [y, y]); z[0] = Math.min(z[0], y); z[1] = Math.max(z[1], y); }
    made++; seen.add(x.q); if (samples.length < 2 && (made === 1 || made === 150)) samples.push(`${id}\n  Q ${x.q}${x.ad ? `\n  ADULT ${x.ad}` : ""}\n  KEY ${ka}   WRONG ${kw.join(" | ")}${x.ada === undefined ? "" : `\n  ADULT KEY ${adk[0]}   WRONG ${adk.slice(1).join(" | ")}`}`);
  }
  // the ranges the Numbers line promises are the ranges the code draws
  for (const [, k, lo, hi] of numbers.matchAll(/\b([a-zA-Z]\w*) (-?\d+)\.\.(-?\d+)/g)) {
    if (!range[k]) { err(`Numbers names ${k} ${lo}..${hi}, the code does not report it`); continue; }
    if (range[k][0] < +lo || range[k][1] > +hi) err(`${k} drawn ${range[k].join("..")}, Numbers says ${lo}..${hi}`);
    if (range[k][1] - range[k][0] < 0.6 * (hi - lo)) err(`${k} drawn only ${range[k].join("..")} of ${lo}..${hi}`);
  }
  if (minWrong < 1) err("no wrong answers");
  if (seen.size < (opt.few ?? 25)) err(`only ${seen.size} different questions`);
  return { id, errs, made, draws, distinct: seen.size, minWrong, samples };
}

if (process.argv.includes("--self-test")) {
  const base = (over, numbers = "a 2..90.") => ["m1.s1", "t", "a", numbers, "x", "x", "one; two", (r) => { const a = r.i(2, 90); return { v: { a }, q: `${a} + 1 = ?`, a: a + 1, c: 1 + a, w: [a, a + 2], ...over(a) }; }];
  const cases = { "good template passes": [base(() => ({})), 0], "wrong key": [base((a) => ({ a: a + 3 })), 1], "second method says no": [base(() => ({ ok: false })), 1],
    "choices always match": [base((a) => ({ w: [a, a] })), 1], "wrong equals answer": [base((a) => ({ w: [a, a + 1] })), 1], "negative answer": [base((a) => ({ a: -a, c: -a })), 1],
    "float answer": [base((a) => ({ a: a + 0.5, c: a + 0.5 })), 1], "broken text": [base(() => ({ q: "undefined apples" })), 1], "one with a plural": [base(() => ({ q: "I have 1 apples" })), 1],
    "range not as stated": [base(() => ({}), "a 2..50."), 1], "range barely used": [base(() => ({}), "a 2..900."), 1], "missing mistake": [base((a) => ({ w: [a] })), 1], "adult choices from the child wording": [base((a) => ({ q: `pencil ${a} or crayon?`, ad: `rope ${a} or cord?`, a: "the pencil", c: "the pencil", w: ["the crayon", "the same"] })), 1],
    "adult choices of its own": [base((a) => ({ q: `pencil ${a} or crayon?`, ad: `rope ${a} or cord?`, a: "the pencil", c: "the pencil", w: ["the crayon", "the same"], ada: "the rope", adw: ["the cord", "the same"] })), 0],
    "same question every time": [base(() => ({ q: "same" })), 1] };
  let bad = 0;
  for (const [name, [t, want]] of Object.entries(cases)) { const ok = (prove(1, t).errs.length > 0) === !!want; if (!ok) bad++; console.log(ok ? "ok    " : "MISSED", name); }
  console.log(bad ? `self-test FAIL ${bad}` : `self-test PASS: ${Object.keys(cases).length} cases`); process.exit(bad ? 1 : 0);
}

const want = process.argv.slice(2).map(Number).filter(Boolean);
let bad = 0, total = 0; const all = [];
for (let g = 1; g <= 13; g++) {
  const f = join(here, `g${pad(g)}.mjs`);
  if (!existsSync(f) || (want.length && !want.includes(g))) continue;
  const { default: ts } = await import(f);
  const rs = ts.map((t) => prove(g, t)), errs = rs.flatMap((x) => x.errs);
  total += rs.length; all.push(...rs.flatMap((x) => x.samples));
  errs.forEach((e) => console.log("FAIL", e));
  const slow = rs.filter((x) => x.draws > x.made * 3).map((x) => `${x.id} ${x.draws}`), thin = rs.filter((x) => x.minWrong < 2).map((x) => x.id);
  console.log(`grade ${g}: ${rs.length} templates, ${rs.reduce((s, x) => s + x.made, 0)} instances, ${errs.length} problems${slow.length ? `; many redraws: ${slow.join(", ")}` : ""}${thin.length ? `; can have 1 wrong choice: ${thin.join(", ")}` : ""}`);
  if (errs.length || rs.length !== 12) { bad++; continue; }
  if (g === 4) continue;
  if (process.argv.includes("--write")) writeFileSync(join(here, `../src/math/g${pad(g)}.md`), ts.map(([s, title, ask, numbers, answer, check, wrong], i) =>
    `### math.g${pad(g)}.${s} — ${title}\n- Ask: ${ask}\n- Numbers: ${numbers}${rs[i].draws > rs[i].made ? " Redraw if two choices match." : ""}\n- Answer: ${answer}\n- Check: ${check}\n- Wrong: ${wrong}\n`).join(""));
}
if (process.argv.includes("--write")) writeFileSync(join(here, "samples.txt"), all.join("\n") + "\n");
console.log(bad || !total ? `FAIL (${bad} grades)` : `PASS ${total} templates`);
process.exit(bad || !total ? 1 : 0);
