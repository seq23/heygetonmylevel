// Checks the Spanish level content (content/levels/es): shape, sizes, one right answer, Spanish
// punctuation. It cannot judge the Spanish itself; a separate language pass does that.
//   node content/levels/check-es.mjs            everything must be there
//   node content/levels/check-es.mjs --partial  only what is written so far
//   node content/levels/check-es.mjs --self-test  each mistake put into the real content is caught
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runCheck } from "./writing-checks.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const pad = (n) => String(n).padStart(2, "0");
const GRADES = Array.from({ length: 13 }, (_, i) => i + 1);
export const audiences = (g) => (g <= 5 ? ["child", "adult"] : g <= 8 ? ["teen", "adult"] : ["shared"]);
export const PER_SET = 12;
export const ITEMS = 16;
export const WORDS = (g) => (g === 1 ? [25, 70] : g === 2 ? [45, 100] : g === 3 ? [75, 140] : g === 4 ? [95, 180] : g <= 6 ? [125, 230] : g <= 8 ? [165, 280] : [185, 360]);
const PERSONAL = /\b(tu|su) (dirección|teléfono|apellido|escuela|correo|contraseña|nombre completo)\b/i;
const ENGLISH = /(^|[^\p{L}])(the|and|is|are|with|you|your|what|which)([^\p{L}]|$)/iu;
// A question word after ¿ always carries its accent.
const NO_ACCENT = /¿\s*(que|como|donde|cuando|quien|quienes|cual|cuales|cuanto|cuantos|cuantas)\s/i;
const OFTEN_MISSED = /(^|[^\p{L}])(tambien|despues|aqui|asi|numero|cancion|nino|nina|ninos|manana|dia|arbol|facil|dificil|ingles|espanol)([^\p{L}]|$)/iu;

export function check({ reading, writing }, { partial = false } = {}) {
  const errors = [], missing = [];
  const err = (m) => errors.push(m);
  const ids = new Set();
  const newId = (id, pattern) => {
    if (typeof id !== "string" || !pattern.test(id)) err(`bad id ${id}`);
    if (ids.has(id)) err(`id used twice: ${id}`);
    ids.add(id);
  };
  const spanish = (text, where) => {
    if (typeof text !== "string" || !text.trim()) return err(`${where} is empty`);
    if (!runCheck("openmarks", text, "es")) err(`${where}: a ? or ! has no ¿ or ¡: ${text.slice(0, 80)}`);
    if (NO_ACCENT.test(text)) err(`${where}: question word without its accent: ${text.slice(0, 80)}`);
  };
  const prose = (text, where) => {
    spanish(text, where);
    if (ENGLISH.test(text ?? "")) err(`${where}: English left in: ${String(text).slice(0, 80)}`);
    if (OFTEN_MISSED.test(text ?? "")) err(`${where}: accent or ñ missing: ${String(text).match(OFTEN_MISSED)[2]}`);
  };
  const question = (q, where, positions, { grammar = false } = {}) => {
    // A grammar question may quote a wrong form on purpose, so only its own sentence is checked for marks.
    if (grammar) { if (!q.question?.trim()) err(`${where} has no question`); } else prose(q.question, `${where} question`);
    prose(grammar ? q.why?.replace(/[«“"][^»”"]*[»”"]/g, "…") : q.why, `${where} why`);
    const c = q.choices ?? [];
    if (c.length !== 4) err(`${where}: ${c.length} choices, not 4`);
    if (c.filter((x) => x.correct === true).length !== 1) err(`${where}: not exactly one right answer`);
    if (new Set(c.map((x) => x.text)).size !== c.length) err(`${where}: two choices are the same`);
    if (c.some((x) => typeof x.text !== "string" || !x.text.trim())) err(`${where}: an empty choice`);
    const at = c.findIndex((x) => x.correct === true);
    if (at >= 0) positions[at] = (positions[at] ?? 0) + 1;
  };
  const balanced = (positions, where) => {
    const total = positions.reduce((n, x) => n + (x ?? 0), 0);
    if (total >= 20 && [0, 1, 2, 3].some((i) => (positions[i] ?? 0) < total * 0.15 || (positions[i] ?? 0) > total * 0.35)) {
      err(`${where}: the right answer is not spread over the four places (${[0, 1, 2, 3].map((i) => positions[i] ?? 0).join("/")})`);
    }
  };

  for (const g of GRADES) {
    const file = reading[g - 1];
    if (!file) { missing.push(`reading grade ${g}`); continue; }
    if (file.grade !== g) err(`reading file ${g} says grade ${file.grade}`);
    const positions = [];
    for (const a of audiences(g)) {
      const set = (file.passages ?? []).filter((p) => p.audience === a);
      if (set.length !== PER_SET) err(`reading grade ${g} ${a}: ${set.length} passages, not ${PER_SET}`);
      for (const p of set) {
        newId(p.id, new RegExp(`^es\\.r\\.g${pad(g)}\\.${a}\\.p\\d\\d$`));
        for (const k of ["title", "kind", "source"]) if (!p[k]) err(`${p.id} has no ${k}`);
        prose(p.text, `${p.id} text`);
        const n = (p.text?.match(/[\p{L}\p{N}'’-]+/gu) ?? []).length, [lo, hi] = WORDS(g);
        if (n < lo || n > hi) err(`${p.id}: ${n} words, grade ${g} wants ${lo} to ${hi}`);
        if (p.questions?.length !== 3) err(`${p.id}: ${p.questions?.length} questions, not 3`);
        for (const q of p.questions ?? []) { newId(q.id, new RegExp(`^${p.id?.replaceAll(".", "\\.")}\\.q\\d$`)); question(q, q.id, positions); }
      }
    }
    if ((file.passages ?? []).some((p) => !audiences(g).includes(p.audience))) err(`reading grade ${g}: a passage for the wrong audience`);
    balanced(positions, `reading grade ${g}`);
  }

  if (!writing) missing.push("writing.json");
  else {
    const positions = [];
    for (const g of GRADES) {
      const w = writing.grades?.find((x) => x.grade === g);
      if (!w) { missing.push(`writing grade ${g}`); continue; }
      const items = w.sentence?.items ?? [];
      if (items.length !== ITEMS) err(`writing grade ${g}: ${items.length} items, not ${ITEMS}`);
      for (const q of items) { newId(q.id, new RegExp(`^es\\.w\\.g${pad(g)}\\.q\\d\\d$`)); question(q, q.id, positions, { grammar: true }); }
      const c = w.composing;
      if (!c?.checks?.includes("capitals") || !c.checks.includes("endmarks") || !c.checks.includes("openmarks")) err(`writing grade ${g}: checks must include capitals, endmarks and openmarks`);
      for (const s of c?.checks ?? []) { try { runCheck(s, "Una prueba.", "es"); } catch (e) { err(`writing grade ${g}: ${e.message}`); } }
      for (const age of g <= 5 ? ["child", "adult"] : g <= 8 ? ["teen", "adult"] : []) {
        if (!c?.prompts?.some((p) => p.age === age)) err(`writing grade ${g}: no prompt for ${age}`);
      }
      if (!c?.prompts?.length) err(`writing grade ${g}: no prompts`);
      for (const p of c?.prompts ?? []) {
        newId(p.id, new RegExp(`^es\\.w\\.g${pad(g)}\\.p\\d\\d$`));
        prose(p.prompt, p.id);
        if (PERSONAL.test(p.prompt ?? "")) err(`${p.id} asks for personal information`);
      }
    }
    balanced(positions, "writing");
  }
  if (!partial && missing.length) errors.push(...missing.map((m) => `not written: ${m}`));
  return { errors, missing, ids: ids.size };
}

export function load(dir = join(root, "es")) {
  const json = (f) => (existsSync(join(dir, f)) ? JSON.parse(readFileSync(join(dir, f), "utf8")) : null);
  return { reading: GRADES.map((g) => json(`reading/grade-${pad(g)}.json`)), writing: json("writing.json") };
}

/** Each mistake, put into a copy of the real content, and the words the check must answer with. */
export const BROKEN = [
  ["a question with no opening mark", "has no ¿", (d) => { d.reading[2].passages[0].questions[0].question = "Dónde está la niña?"; }],
  ["a question word without its accent", "without its accent", (d) => { d.reading[2].passages[0].questions[0].question = "¿Donde está la niña?"; }],
  ["a word with no ñ", "accent or ñ missing", (d) => { d.reading[0].passages[0].text += " El nino ríe."; }],
  ["English left in", "English left in", (d) => { d.reading[3].passages[0].text += " The dog is big."; }],
  ["two right answers", "not exactly one right answer", (d) => { d.reading[4].passages[0].questions[0].choices.forEach((c) => { c.correct = true; }); }],
  ["a passage gone", "passages, not", (d) => { d.reading[5].passages.shift(); }],
  ["a set back at eight passages", "8 passages, not 12", (d) => { d.reading[0].passages = d.reading[0].passages.filter((p) => !(p.audience === "child" && Number(p.id.slice(-2)) > 8)); }],
  ["a writing grade back at eight questions", "8 items, not 16", (d) => { d.writing.grades[0].sentence.items.splice(8); }],
  ["a passage far too short", "words, grade", (d) => { d.reading[8].passages[0].text = "Es corto."; }],
  ["a writing grade gone", "not written: writing grade 7", (d) => { d.writing.grades = d.writing.grades.filter((g) => g.grade !== 7); }],
  ["a prompt that asks for an address", "personal information", (d) => { d.writing.grades[2].composing.prompts[0].prompt = "Escribe tu dirección."; }],
];

export function selfTest() {
  const real = load();
  if (check(real).errors.length) return ["the real content does not pass, so nothing can be proven"];
  return BROKEN.flatMap(([name, words, breakIt]) => {
    const copy = structuredClone(real);
    breakIt(copy);
    return check(copy).errors.some((e) => e.includes(words)) ? [] : [`not caught: ${name}`];
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--self-test")) {
  const missed = selfTest();
  for (const m of missed) console.log(`FAIL ${m}`);
  console.log(`self-test ${missed.length ? "FAIL" : "PASS"}: ${BROKEN.length} broken samples`);
  process.exit(missed.length ? 1 : 0);
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = check(load(), { partial: process.argv.includes("--partial") });
  for (const e of r.errors.slice(0, 40)) console.log(`FAIL ${e}`);
  console.log(`${r.errors.length ? "FAIL" : "PASS"} Spanish content: ${r.errors.length} errors, ${r.ids} ids, ${r.missing.length} parts not written`);
  process.exit(r.errors.length ? 1 : 0);
}
