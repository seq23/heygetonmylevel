#!/usr/bin/env node
// Proves the content files. Run: node build.mjs && node check.mjs
//   (no flag)    everything in the plan must be present; anything missing fails
//   --partial    missing parts are listed as NOT BUILT, what exists is still checked in full
//   --self-test  breaks each rule in turn and must catch every one
// Exit 0 pass, 1 fail (also on zero rows). Readability is the Flesch-Kincaid grade formula with a
// spelling-based syllable count: an estimate, not a measure of any learner.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { runCheck, samples, checks } from "./writing-checks.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const pad = (n) => String(n).padStart(2, "0");
const DOORS = ["reading", "writing", "math"];
const GRADES = Array.from({ length: 13 }, (_, i) => i + 1);
const audiences = (g) => (g <= 5 ? ["child", "adult"] : g <= 8 ? ["teen", "adult"] : ["shared"]);
const PER_SET = 12;
const TOTAL = GRADES.reduce((n, g) => n + audiences(g).length * PER_SET, 0); // 252
const WORDS = (g) => (g === 1 ? [30, 70] : g === 2 ? [50, 100] : g === 3 ? [80, 140] : g === 4 ? [100, 180] : g <= 6 ? [130, 230] : g <= 8 ? [170, 280] : [190, 360]);

export function syllables(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 1;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|[^laeiouytd]ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  return (w.match(/[aeiouy]{1,2}/g) ?? [""]).length;
}
export function readability(text) {
  // table rows (they carry " - " columns) are not prose, so they are left out of the estimate
  const prose = text.split("\n").filter((l) => !/ - .* - | \| /.test(l));
  const sents = prose.flatMap((l) => l.split(/(?<=[.!?])["'”’]?\s+/)).filter((s) => /[A-Za-z]/.test(s));
  const words = prose.join(" ").match(/[A-Za-z0-9'’-]+/g) ?? [];
  if (!sents.length || !words.length) return null;
  const syl = words.reduce((n, w) => n + syllables(w), 0);
  return +(0.39 * (words.length / sents.length) + 11.8 * (syl / words.length) - 15.59).toFixed(1);
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const grams = (s) => { const w = norm(s).split(" "); return new Set(w.slice(0, -4).map((_, i) => w.slice(i, i + 5).join(" "))); };
// Backstop only; every prompt is also read by eye. A learner is never asked to identify themselves.
const PERSONAL = /\b(your (full |real |first |last )?(name|address|phone|school|birthday|password|secret)|where (do )?you live|tu (nombre|dirección|escuela|teléfono|secreto))\b/i;

export function check(data, { partial = false } = {}) {
  const errors = [], warns = [], missing = [], counts = {};
  const err = (m) => errors.push(m);
  const ids = new Set();
  const id = (x) => { if (!x) err("a row has no id"); else if (ids.has(x)) err(`duplicate id ${x}`); else ids.add(x); };
  const need = (obj, keys, where) => keys.forEach((k) => { if (!String(obj?.[k] ?? "").trim()) err(`missing ${k} at ${where}`); });
  const oneRight = (q) => {
    if (q.choices?.length !== 4) err(`${q.id} needs 4 choices, has ${q.choices?.length}`);
    const right = (q.choices ?? []).filter((c) => c.correct === true).length;
    if (right !== 1) err(`${q.id} has ${right} right answers`);
    const texts = (q.choices ?? []).map((c) => c.text.trim()); // case and marks matter in writing items
    if (new Set(texts).size !== texts.length) err(`${q.id} has two identical choices`);
  };

  // skills
  const skills = new Map(); // id -> skill
  const modules = new Set();
  for (const lv of data.skills?.levels ?? []) {
    for (const door of DOORS) {
      const mods = lv.doors?.[door] ?? [];
      if (mods.length !== 4) err(`grade ${lv.grade} ${door} has ${mods.length} modules, needs 4`);
      for (const m of mods) {
        id(m.id); modules.add(m.id);
        need(m, ["title", "titleEs", "instruction", "instructionEs", "ifHard", "ifHardEs"], m.id);
        if ((m.skills?.length ?? 0) < 2) err(`${m.id} has fewer than 2 skills`);
        for (const s of m.skills ?? []) {
          id(s.id); skills.set(s.id, s);
          need(s, ["can", "canEs"], s.id);
          if (!/^I can /.test(s.can ?? "")) err(`${s.id} does not start "I can"`);
        }
      }
    }
  }
  counts.levels = data.skills?.levels?.length ?? 0;
  counts.modules = modules.size;
  counts.skills = skills.size;
  if (counts.levels !== 13) missing.push(`skills: ${counts.levels} of 13 levels`);

  // reading
  const passages = data.reading.flatMap((f) => f.passages);
  counts.passages = passages.length;
  counts.questions = 0;
  const seenText = [], titles = new Set(), stems = new Map();
  const fk = {}, diff = {}, position = [0, 0, 0, 0];
  let longest = 0, readSoft = 0;
  for (const p of passages) {
    id(p.id);
    need(p, ["title", "kind", "source", "text"], p.id);
    if (!audiences(p.grade).includes(p.audience)) err(`${p.id} audience ${p.audience} does not belong to grade ${p.grade}`);
    if (titles.has(norm(p.title ?? ""))) err(`${p.id} repeats a title: ${p.title}`);
    titles.add(norm(p.title ?? ""));
    const g = grams(p.text ?? "");
    for (const o of seenText) {
      const shared = [...g].filter((x) => o.g.has(x)).length;
      if (norm(p.text) === o.n || shared / Math.max(1, Math.min(g.size, o.g.size)) > 0.25) err(`${p.id} duplicates ${o.id}`);
    }
    seenText.push({ id: p.id, g, n: norm(p.text ?? "") });
    const words = (p.text ?? "").match(/[A-Za-z0-9'’-]+/g)?.length ?? 0;
    const [lo, hi] = WORDS(p.grade);
    if (words < lo * 0.75 || words > hi * 1.25) err(`${p.id} has ${words} words, grade ${p.grade} range ${lo}-${hi}`);
    else if (words < lo || words > hi) warns.push(`${p.id} length ${words} outside ${lo}-${hi}`);
    const r = readability(p.text ?? "");
    if (r === null) err(`${p.id} has no readable prose`);
    else {
      if (r < p.grade - 3 || r > p.grade + 3.5) err(`${p.id} readability estimate ${r} is far from grade ${p.grade}`);
      else if (Math.abs(r - p.grade) > 2) readSoft++;
      (fk[p.audience === "child" || p.audience === "teen" ? "young" : "adult"] ??= {});
      for (const track of p.audience === "shared" ? ["young", "adult"] : [p.audience === "adult" ? "adult" : "young"]) {
        ((fk[track] ??= {})[p.grade] ??= []).push(r);
      }
    }
    if ((p.questions?.length ?? 0) !== 3) err(`${p.id} has ${p.questions?.length} questions, needs 3`);
    for (const q of p.questions ?? []) {
      counts.questions++;
      id(q.id); oneRight(q);
      need(q, ["question", "questionEs", "why", "whyEs"], q.id);
      for (const c of q.choices ?? []) need(c, ["text", "textEs"], q.id);
      if (!skills.has(q.skill) || !q.skill.startsWith(`reading.g${pad(p.grade)}.`)) err(`${q.id} skill ${q.skill} is not a grade ${p.grade} reading skill`);
      if (typeof q.difficulty !== "number" || q.difficulty < p.grade - 0.5 || q.difficulty > p.grade + 0.5) err(`${q.id} difficulty ${q.difficulty} out of range`);
      (diff[p.grade] ??= []).push(q.difficulty);
      const stem = `${norm(q.question ?? "")}|${norm(q.choices?.find((c) => c.correct)?.text ?? "")}`;
      if (stems.has(stem)) err(`${q.id} repeats a question of ${stems.get(stem)}`);
      stems.set(stem, q.id);
      const at = (q.choices ?? []).findIndex((c) => c.correct);
      if (at >= 0 && at < 4) position[at]++;
      const right = q.choices?.[at]?.text.length ?? 0;
      if (q.choices?.every((c, i) => i === at || c.text.length < right)) longest++;
    }
  }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const rising = (byGrade, label) => {
    const gs = Object.keys(byGrade).map(Number).sort((a, b) => a - b);
    for (let i = 1; i < gs.length; i++) {
      if (mean(byGrade[gs[i]]) <= mean(byGrade[gs[i - 1]])) err(`${label} does not rise from grade ${gs[i - 1]} (${mean(byGrade[gs[i - 1]]).toFixed(1)}) to ${gs[i]} (${mean(byGrade[gs[i]]).toFixed(1)})`);
    }
  };
  for (const [track, byGrade] of Object.entries(fk)) rising(byGrade, `${track} readability estimate`);
  rising(diff, "question difficulty");
  counts.readabilityByGrade = Object.fromEntries(Object.entries(fk).map(([t, b]) => [t, Object.fromEntries(Object.entries(b).map(([g, a]) => [g, +mean(a).toFixed(1)]))]));
  counts.answerPosition = position.join("/");
  if (readSoft) warns.push(`${readSoft} passages sit more than 2 grades from their readability estimate (inside the hard limit)`);
  if (counts.questions && longest / counts.questions > 0.4) warns.push(`right answer is the longest choice in ${longest} of ${counts.questions}: a test-wise reader could guess`);

  const sets = {};
  for (const p of passages) sets[`g${pad(p.grade)}-${p.audience}`] = (sets[`g${pad(p.grade)}-${p.audience}`] ?? 0) + 1;
  counts.sets = Object.keys(sets).length;
  for (const g of GRADES) for (const a of audiences(g)) {
    const n = sets[`g${pad(g)}-${a}`] ?? 0;
    if (n === 0) missing.push(`reading g${pad(g)}-${a}: not written`);
    else if (n !== PER_SET) err(`set g${pad(g)}-${a} has ${n} passages, needs ${PER_SET}`);
  }
  // every skill of a written grade is tested, and both ages of a grade test the same skills in the same order
  for (const g of GRADES) {
    const of = (a) => passages.filter((p) => p.grade === g && p.audience === a);
    const [a, b] = audiences(g);
    for (const aud of audiences(g)) {
      if (of(aud).length !== PER_SET) continue;
      const tested = new Set(of(aud).flatMap((p) => p.questions.map((q) => q.skill)));
      for (const s of skills.keys()) if (s.startsWith(`reading.g${pad(g)}.`) && !tested.has(s)) err(`set g${pad(g)}-${aud} never tests ${s}`);
    }
    if (b && of(a).length === PER_SET && of(b).length === PER_SET) {
      of(a).forEach((p, i) => {
        const x = p.questions.map((q) => q.skill).join(), y = of(b)[i].questions.map((q) => q.skill).join();
        if (x !== y) err(`g${pad(g)} passage ${i + 1}: ${a} and ${b} test different skills`);
      });
    }
  }

  // phonics
  const ph = data.phonics;
  if (!ph) missing.push("phonics.json: not written");
  else {
    if (ph.ladder?.length !== 16) err(`ladder has ${ph.ladder?.length} steps, needs 16`);
    for (const s of ph.ladder ?? []) {
      id(s.id);
      need(s, ["title", "titleEs", "instruction", "instructionEs"], s.id);
      if (!s.child?.length || !s.adult?.length) err(`${s.id} needs child words and adult words`);
    }
    counts.ladderSteps = ph.ladder?.length ?? 0;
    for (const c of ph.consonants ?? []) {
      need(c, ["letters", "say", "tip", "tipEs"], `consonant ${c.letters}`);
      if (/uh/i.test(c.say)) err(`consonant ${c.letters} sound "${c.say}" adds "uh"`);
    }
    counts.consonants = ph.consonants?.length ?? 0;
    if (counts.consonants < 19) err(`phonics has ${counts.consonants} consonants`);
    const all = JSON.stringify(ph);
    if (/two vowels (go )?(a-?)?walk/i.test(all)) err("phonics still teaches the two-vowels-walking rule");
    for (const t of ["Silent e", "Heart Words", "Read a Real Page"]) if (!ph.ladder?.some((s) => s.title.includes(t))) err(`ladder is missing ${t}`);
    if (!/"oi"/.test(all) || !/"oy"/.test(all)) err("phonics is missing oi/oy");
  }

  // writing
  const wr = data.writing;
  if (!wr) missing.push("writing.json: not written");
  else {
    let items = 0, prompts = 0;
    for (const g of wr.grades) {
      if (!g.sentence || !g.composing) { err(`writing grade ${g.grade} needs a sentence and a composing module`); continue; }
      if (g.planned?.length !== 2) err(`writing grade ${g.grade} must mark 2 modules planned`);
      for (const m of [g.sentence.module, g.composing.module]) if (!modules.has(m)) err(`writing module ${m} is not in skills.json`);
      if (g.sentence.items.length < 16) err(`writing grade ${g.grade} has only ${g.sentence.items.length} sentence items`);
      for (const q of g.sentence.items) {
        items++; id(q.id); oneRight(q);
        need(q, ["question", "questionEs", "why", "whyEs"], q.id);
        if (!q.skill.startsWith(`${g.sentence.module}.`) || !skills.has(q.skill)) err(`${q.id} skill ${q.skill} is not in ${g.sentence.module}`);
      }
      if (!g.composing.checks.length) err(`writing grade ${g.grade} has no code checks`);
      for (const c of g.composing.checks) { try { runCheck(c, "A test."); } catch (e) { err(`writing grade ${g.grade}: ${e.message}`); } }
      for (const age of ["child", "teen", "adult"]) if (!g.composing.prompts.some((p) => p.age === age)) err(`writing grade ${g.grade} has no ${age} prompt`);
      for (const p of g.composing.prompts) {
        prompts++; id(p.id);
        need(p, ["prompt", "promptEs"], p.id);
        if (PERSONAL.test(p.prompt) || PERSONAL.test(p.promptEs)) err(`${p.id} asks for personal information`);
      }
    }
    counts.writingGrades = wr.grades.length; counts.writingItems = items; counts.writingPrompts = prompts;
    if (wr.grades.length !== 13) missing.push(`writing: ${wr.grades.length} of 13 grades`);
  }

  // math specifications
  const md = data.math;
  const mathSkills = [...skills.keys()].filter((s) => s.startsWith("math."));
  if (md === null) missing.push("math-templates.md: not written");
  else {
    const blocks = new Map();
    for (const b of md.split(/^### /m).slice(1)) {
      const sid = b.split(/\s/)[0];
      if (blocks.has(sid)) err(`duplicate template ${sid}`);
      blocks.set(sid, b);
    }
    let done = 0;
    for (const s of mathSkills) {
      const b = blocks.get(s);
      if (!b) { missing.push(`math template ${s}`); continue; }
      done++;
      for (const f of ["Ask:", "Numbers:", "Answer:", "Check:", "Wrong:"]) if (!b.includes(`\n- ${f}`)) err(`template ${s} has no ${f}`);
    }
    for (const s of blocks.keys()) if (!skills.has(s)) err(`template ${s} is not a skill`);
    counts.mathTemplates = done;
  }

  if (!counts.skills && !counts.passages) err("ZERO ROWS: nothing to check");
  if (!partial && missing.length) err(`NOT BUILT: ${missing.length} parts missing (first: ${missing[0]})`);
  return { errors, warns, missing, counts };
}

function load() {
  const j = (f) => (existsSync(join(root, f)) ? JSON.parse(readFileSync(join(root, f), "utf8")) : null);
  const dir = join(root, "reading");
  return {
    skills: j("skills.json"),
    reading: existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => j(`reading/${f}`)) : [],
    phonics: j("phonics.json"),
    writing: j("writing.json"),
    math: existsSync(join(root, "math-templates.md")) ? readFileSync(join(root, "math-templates.md"), "utf8") : null,
  };
}

async function selfTest() {
  const { fixture, breaks } = await import("./check-fixture.mjs");
  let bad = 0;
  const base = check(fixture(), { partial: true });
  if (base.errors.length) { console.log("self-test: clean fixture FAILED:", base.errors.slice(0, 5)); return 1; }
  for (const [name, expect, mutate] of breaks) {
    const d = fixture();
    mutate(d);
    const r = check(d, { partial: name !== "strict mode fails on missing parts" });
    const caught = r.errors.some((e) => expect.test(e));
    if (!caught) bad++;
    console.log(`${caught ? "caught " : "MISSED "} ${name}`);
  }
  for (const spec of Object.keys(samples)) {
    const [yes, no] = samples[spec];
    const ok = runCheck(spec, yes) === true && runCheck(spec, no) === false;
    if (!ok) bad++;
    console.log(`${ok ? "caught " : "MISSED "} writing check ${spec}`);
  }
  const untested = Object.keys(checks).filter((c) => !Object.keys(samples).some((s) => s.split(":")[0] === c));
  if (untested.length) { bad++; console.log(`MISSED  no sample for ${untested}`); }
  console.log(bad ? `self-test FAIL: ${bad}` : `self-test PASS: ${breaks.length} broken rules and ${Object.keys(samples).length} writing checks`);
  return bad ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--self-test")) process.exit(await selfTest());
  const r = check(load(), { partial: process.argv.includes("--partial") });
  console.log("counts", JSON.stringify(r.counts));
  console.log(`planned passages ${TOTAL}, written ${r.counts.passages}`);
  if (r.missing.length) console.log(`NOT BUILT (${r.missing.length}):`, r.missing.slice(0, 40).join("; "));
  for (const w of r.warns.slice(0, 25)) console.log("warn", w);
  if (r.warns.length > 25) console.log(`warn ... ${r.warns.length - 25} more`);
  for (const e of r.errors.slice(0, 40)) console.log("FAIL", e);
  console.log(r.errors.length ? `FAIL (${r.errors.length})` : r.missing.length ? "PASS for what is built (partial)" : "PASS");
  process.exit(r.errors.length ? 1 : 0);
}
