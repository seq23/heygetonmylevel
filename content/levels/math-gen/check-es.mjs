// Checks the Spanish that each math generator returns beside its English: it is there, it holds the same
// numbers, and answers made of words have Spanish forms. It cannot judge the Spanish itself.
//   node content/levels/math-gen/check-es.mjs            all grades
//   node content/levels/math-gen/check-es.mjs g01 g07    only these
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { key, rng } from "./lib.mjs";

const dir = dirname(fileURLToPath(import.meta.url));
export const GRADES = Array.from({ length: 13 }, (_, i) => `g${String(i + 1).padStart(2, "0")}`);
const numbers = (s) => (String(s).match(/\d+(?:[.,]\d+)*/g) ?? []).sort().join(" ");
// Words left in an answer that are the same in both languages.
const hasWords = (v) => /[A-Za-z]{3,}/.test([v].flat().map(key).join(" ").replace(/\b(sin|cos|tan|log|sqrt)\b/g, ""));
const ENGLISH = /(^|[^\p{L}])(the|how|many|much|what|which|is|are|of|and|you|your|with|does)([^\p{L}]|$)/iu;

/** One drawn question. Returns what is wrong with its Spanish. */
export function problems(x) {
  const out = [];
  if (String(x.q).startsWith("Drawn:")) return out;
  for (const [en, es, name] of [[x.q, x.es, "es"], [x.ad, x.esAd, "esAd"]]) {
    if (en === undefined || en === null || en === "") continue;
    if (typeof es !== "string" || !es.trim()) { out.push(`${name} is missing: ${en}`); continue; }
    if (numbers(en) !== numbers(es)) out.push(`${name} has other numbers: ${en} // ${es}`);
    if (ENGLISH.test(es)) out.push(`${name} has English left in: ${es}`);
    if (/remainder \?/.test(en) && !/residuo/.test(es)) out.push(`${name} must ask for the "residuo": ${es}`);
    if (/[a-záéíóúüñ]{2,}\s+\?/i.test(es)) out.push(`${name} has a space before "?": ${es}`);
    // A "?" that stands alone is the missing number and takes no "¿"; "¿?" there looks broken to a child.
    if (/¿\s*\?/.test(es)) out.push(`${name} shows "¿?" for a missing number, use a plain "?": ${es}`);
    if (/\?\s*\?/.test(es)) out.push(`${name} has two question marks together: ${es}`);
    const asked = es.replace(/(^|[\s=:/($])\?(?![\p{L}\d])/gu, "$1");
    if ((asked.match(/\?/g) ?? []).length > (asked.match(/¿/g) ?? []).length) out.push(`${name} has a ? without ¿: ${es}`);
  }
  for (const [en, es, name] of [[x.a, x.aEs, "aEs"], [x.ada, x.adaEs, "adaEs"]]) {
    if (en === undefined) continue;
    if (hasWords(en) && es === undefined) out.push(`${name} is missing for answer ${[en].flat().map(key).join(" | ")}`);
    else if (es !== undefined && numbers([en].flat().map(key)) !== numbers([es].flat().map(key))) out.push(`${name} has other numbers: ${es}`);
  }
  for (const [en, es, name] of [[x.w, x.wEs, "wEs"], [x.adw, x.adwEs, "adwEs"]]) {
    if (!en) continue;
    if (es !== undefined && es.length !== en.length) { out.push(`${name} is not as long as ${name.slice(0, -2)}`); continue; }
    en.forEach((w, i) => {
      if (w === null) return;
      if (hasWords(w) && (es?.[i] ?? null) === null) out.push(`${name} is missing for wrong answer ${[w].flat().map(key).join(" | ")}`);
      else if (es && numbers([w].flat().map(key)) !== numbers([es[i]].flat().map(key))) out.push(`${name} has other numbers: ${es[i]}`);
    });
  }
  // two choices must not read the same in Spanish when they differ in English (a draw whose English
  // choices repeat is one the app already skips)
  const shown = (list) => list.map((v) => [v].flat().map(key).join(" | "));
  for (const [a, aEs, w, wEs] of [[x.a, x.aEs, x.w, x.wEs], [x.ada, x.adaEs, x.adw, x.adwEs]]) {
    if (a === undefined || !w) continue;
    const en = shown([a, ...w.filter((y) => y !== null)]);
    const es = shown([aEs ?? a, ...w.map((y, i) => (y === null ? null : wEs?.[i] ?? y)).filter((y) => y !== null)]);
    if (new Set(en).size === en.length && new Set(es).size !== es.length) out.push(`two choices read the same: ${es.join(" / ")}`);
  }
  return out;
}

export async function run(grades, { n = 200 } = {}) {
  const errors = [], samples = [];
  let templates = 0;
  for (const g of grades) {
    const list = (await import(pathToFileURL(join(dir, `${g}.mjs`)).href)).default;
    for (const t of list) {
      templates++;
      const id = `math.${g}.${t[0]}`, r = rng(Number(g.slice(1)) * 1000 + t[0].charCodeAt(1) * 31 + t[0].charCodeAt(4) * 7);
      let made = 0;
      for (let draws = 0; made < n && draws < n * 40; draws++) {
        const x = t[7](r);
        if (!x) continue;
        made++;
        if (made <= 3) samples.push(`${id}\n  ${x.es ?? "(no Spanish)"}${x.esAd ? `\n  ${x.esAd}` : ""}\n  ${[x.aEs ?? x.a, ...(x.wEs ?? x.w)].filter((v) => v !== null).map((v) => [v].flat().map(key).join(" | ")).join("  /  ")}`);
        const bad = problems(x);
        if (bad.length) { errors.push(`${id} ${bad[0]}`); break; }
      }
      if (!made) errors.push(`${id} drew nothing`);
    }
  }
  return { errors, samples, templates };
}

/** A good draw, then each mistake put into it and the words the check must answer with. */
const GOOD = { q: "3 cats and 4 dogs. How many pets?", es: "Hay 3 gatos y 4 perros. ¿Cuántas mascotas hay?", a: "7 pets", aEs: "7 mascotas", w: ["1 pet", null, "12"], wEs: ["1 mascota", null, "12"] };
export const BROKEN = [
  ["no Spanish question", "es is missing", { es: undefined }],
  ["other numbers", "has other numbers", { es: "Hay 3 gatos y 5 perros. ¿Cuántas mascotas hay?" }],
  ["English left in", "English left in", { es: "Hay 3 gatos and 4 perros. ¿Cuántas mascotas hay?" }],
  ["no opening mark", "without ¿", { es: "Hay 3 gatos y 4 perros. Cuántas mascotas hay?" }],
  ["an upside down mark for a missing number", "missing number", { es: "3 gatos + ¿? = 4 perros" }],
  ["two question marks together", "two question marks", { es: "¿Cuánto es 3 gatos y 4 perros y ??" }],
  ["a space before the mark", "space before", { es: "Hay 3 gatos y 4 perros. ¿Cuántas mascotas hay ?" }],
  ["an answer in words left in English", "aEs is missing", { aEs: undefined }],
  ["a wrong answer in words left in English", "wEs is missing", { wEs: [null, null, "12"] }],
  ["two choices that read the same", "read the same", { wEs: ["7 mascotas", null, "12"], w: ["1 pet", null, "12"] }],
];

/** A plain "?" standing for a missing number is good Spanish math and takes no "¿". */
const GAPS = ["? + 3 = 7", "7 x 8 = ?", "1/2 = ?/12", "2:9 = ?:45", "Hay 63° y ?°. ¿Cuánto mide el otro?"];

export function selfTest() {
  for (const es of [GOOD.es, ...GAPS]) {
    const bad = problems(es === GOOD.es ? GOOD : { q: es, es });
    if (bad.length) return [`a good draw is refused: ${bad[0]}`];
  }
  return BROKEN.flatMap(([name, words, change]) =>
    problems({ ...GOOD, ...change }).some((e) => e.includes(words)) ? [] : [`not caught: ${name}`]);
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--self-test")) {
  const missed = selfTest();
  for (const m of missed) console.log(`FAIL ${m}`);
  console.log(`self-test ${missed.length ? "FAIL" : "PASS"}: ${BROKEN.length} broken draws`);
  process.exit(missed.length ? 1 : 0);
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const asked = process.argv.slice(2).filter((a) => /^g\d\d$/.test(a));
  const r = await run(asked.length ? asked : GRADES);
  if (process.argv.includes("--samples")) console.log(r.samples.join("\n"));
  for (const e of r.errors.slice(0, 30)) console.log(`FAIL ${e}`);
  console.log(`${r.errors.length ? "FAIL" : "PASS"} Spanish math: ${r.templates} templates, ${r.errors.length} with problems`);
  process.exit(r.errors.length ? 1 : 0);
}
