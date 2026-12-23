// Turns the checked content files (content/levels) into one question shape:
//   { id, group, question, choices: [string], answer: index, why?, passage?, title? }
// `group` is what must not repeat: the passage for reading, the question for writing and math.
// A missing or misshapen file throws ContentError, so the screen says so instead of going blank.
import { key, rng } from "../../content/levels/math-gen/lib.mjs";

export class ContentError extends Error {}
const must = (ok, what) => { if (!ok) throw new ContentError(what); };

const fromChoices = (q) => {
  must(q && typeof q.id === "string" && typeof q.question === "string" && Array.isArray(q.choices) && q.choices.length >= 2, `question ${q?.id}`);
  const answer = q.choices.findIndex((c) => c.correct === true);
  must(answer >= 0 && q.choices.every((c) => typeof c.text === "string" && c.text), `choices of ${q.id}`);
  return { id: q.id, group: q.id, question: q.question, choices: q.choices.map((c) => c.text), answer, why: q.why };
};

/** Which written-for set a learner of this age reads at this grade. 13 and up never get the child set. */
export function audienceFor(age, grade) {
  if (grade >= 9) return "shared";
  if (grade >= 6) return age === "adult" ? "adult" : "teen";
  return age === "under13" ? "child" : "adult";
}

const shuffled = (list, random) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export function readingSource(files, age, random = Math.random) {
  must(Array.isArray(files) && files.length === 13, "reading: expected 13 grade files");
  const grades = new Map();
  for (const f of files) {
    must(f && Number.isInteger(f.grade) && Array.isArray(f.passages) && f.passages.length, `reading grade ${f?.grade}`);
    grades.set(f.grade, f.passages);
  }
  return (grade, count, used) => {
    const audience = audienceFor(age, grade);
    const fresh = shuffled((grades.get(grade) ?? []).filter((p) => p.audience === audience && !used.includes(p.id)), random);
    const items = [];
    for (const p of fresh) {
      if (items.length >= count) break;
      must(typeof p.text === "string" && p.text && Array.isArray(p.questions) && p.questions.length, `passage ${p.id}`);
      for (const q of p.questions) items.push({ ...fromChoices(q), group: p.id, passage: p.text, title: p.title });
    }
    return items.slice(0, count);
  };
}

export function writingSource(file, random = Math.random) {
  must(file && Array.isArray(file.grades) && file.grades.length === 13, "writing: expected 13 grades");
  const grades = new Map(file.grades.map((g) => {
    must(Array.isArray(g?.sentence?.items) && g.sentence.items.length, `writing grade ${g?.grade}`);
    return [g.grade, g];
  }));
  const pick = (grade, count, used) => {
    // Different skills first: take one of each skill in turn.
    const bySkill = new Map();
    for (const it of shuffled((grades.get(grade)?.sentence.items ?? []).filter((x) => !used.includes(x.id)), random)) {
      bySkill.set(it.skill, [...(bySkill.get(it.skill) ?? []), it]);
    }
    const items = [];
    while (items.length < count && [...bySkill.values()].some((v) => v.length)) {
      for (const v of bySkill.values()) if (v.length && items.length < count) items.push(fromChoices(v.shift()));
    }
    return items;
  };
  /** The one short piece to write at this grade: a prompt for this age, and the offline checks. */
  pick.piece = (grade, age) => {
    const c = grades.get(grade)?.composing;
    must(c && Array.isArray(c.prompts) && c.prompts.length && Array.isArray(c.checks), `writing prompts grade ${grade}`);
    const want = age === "under13" ? "child" : age;
    const prompt = c.prompts.find((p) => p.age === want) ?? c.prompts.find((p) => p.age === "adult") ?? c.prompts[0];
    return { prompt: prompt.prompt, checks: c.checks };
  };
  return pick;
}

const show = (v, question) => {
  if (Array.isArray(v)) return v.map((x) => show(x, question)).join(/remainder \?/.test(question) ? " remainder " : " and ");
  return key(v);
};

/** Some templates need a picture that is not drawn yet; their generators say so by starting with "Drawn:". */
const needsDrawing = (text) => text.startsWith("Drawn:");

export function mathSource(grades, age, random = Math.random) {
  must(Array.isArray(grades) && grades.length === 13 && grades.every((t) => Array.isArray(t) && t.length === 12), "math: expected 13 grades of 12 templates");
  const seeds = rng(Math.floor(random() * 2 ** 31));
  const make = (grade, t, used) => {
    for (let tries = 0; tries < 60; tries++) {
      const x = t[7](seeds);
      if (!x) continue;
      const adult = age !== "under13" && x.ad;
      const question = String(adult ? x.ad : x.q);
      if (needsDrawing(question)) return null;
      const group = `math.g${grade}.${t[0]}:${question}`;
      if (used.includes(group)) continue;
      const right = show(adult && x.ada !== undefined ? x.ada : x.a, question);
      const wrong = (adult && x.adw ? x.adw : x.w).filter((w) => w !== null).map((w) => show(w, question));
      if (!wrong.length || new Set([right, ...wrong]).size !== wrong.length + 1) continue;
      const choices = seeds.sh([right, ...wrong]);
      return { id: `${group}#${seeds.i(0, 1e9)}`, group, skill: t[0], question, choices, answer: choices.indexOf(right) };
    }
    return null;
  };
  return (grade, count, used) => {
    const templates = shuffled(grades[grade - 1] ?? [], random);
    const items = [];
    const taken = [...used];
    // Go round the templates so the questions come from different skills; a second round brings new numbers.
    for (let round = 0; round < 3 && items.length < count; round++) {
      for (const t of templates) {
        if (items.length >= count) break;
        const item = make(grade, t, taken);
        if (item) { items.push(item); taken.push(item.group); }
      }
    }
    return items;
  };
}
