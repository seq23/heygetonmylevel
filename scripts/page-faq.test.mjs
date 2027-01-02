// The visible FAQs and bylines on the level doors, the curriculum bands and About. Run after the build.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ABOUT, BANDS, DOORS, answerText } from "../src/content/faqs.mjs";
import { GUIDE } from "../src/levels/guide.mjs";
import { PATHS } from "../src/levels/words.mjs";
import { stripTags } from "./learn-build.mjs";
import { levelGuide } from "./level-guide.mjs";
import { midSentenceCapitals } from "./sentence-case.mjs";

const doors = ["en", "es"].flatMap((lang) => ["reading", "writing", "math"].map((s) => [PATHS[lang][s], DOORS[lang][s].faq]));
const pages = [...doors, ["/about", ABOUT], ...Object.entries(BANDS.en).map(([slug, faq]) => [`/curriculum/${slug}`, faq])];
// The words a person sees: the prerendered root, up to the first script after it (JSON-LD sits in the head).
const text = (html) => stripTags(html.split('<div id="root">')[1].split("<script")[0])
  .replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

test("every FAQ has 3 to 6 questions with answers of 40 to 60 words, in both languages", () => {
  const all = [...pages.map(([, faq]) => faq), ...Object.values(BANDS.es)];
  assert.equal(all.length, 17);
  assert.deepEqual(Object.keys(BANDS.es), Object.keys(BANDS.en));
  for (const faq of all) {
    assert.ok(faq.length >= 3 && faq.length <= 6, `${faq[0][0]}: ${faq.length} questions`);
    for (const [question, answer] of faq) {
      const words = answerText(answer).trim().split(/\s+/).length;
      assert.ok(words >= 40 && words <= 60, `${question} has ${words} words`);
    }
  }
});

test("each built page shows its questions and answers and marks up exactly those", () => {
  for (const [path, faq] of pages) {
    const html = readFileSync(`dist${path}/index.html`, "utf8");
    const nodes = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1])).filter((n) => n["@type"] === "FAQPage");
    assert.equal(nodes.length, 1, `${path}: ${nodes.length} FAQPage`);
    assert.deepEqual(nodes[0].mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), faq.map(([q, a]) => [q, answerText(a)]), path);
    const shown = text(html);
    const parts = faq.flatMap(([q, a]) => (typeof a === "string" ? [q, a] : [q, ...a.steps, a.note]));
    for (const part of parts) assert.ok(shown.includes(part), `${path} does not show: ${part.slice(0, 50)}`);
    const listed = [...html.matchAll(/<ol\b[^>]*>([\s\S]*?)<\/ol>/g)].map((m) => [...m[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((li) => text(`<div id="root">${li[1]}`)));
    for (const [question, a] of faq) {
      if (typeof a !== "string") assert.ok(listed.some((items) => items.join("|") === a.steps.join("|")), `${path}: steps not numbered for ${question}`);
    }
    assert.match(shown, /(Written and maintained by|Escrito y mantenido por) HeyGetOnMyLevel/, `${path}: no byline`);
  }
});

test("every H2 on the level doors and curriculum bands is a question", () => {
  for (const [path] of pages.filter(([p]) => p !== "/about")) {
    const html = readFileSync(`dist${path}/index.html`, "utf8");
    const headings = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => stripTags(m[1]).trim());
    assert.ok(headings.length, `${path}: no H2`);
    assert.deepEqual(headings.filter((h) => !h.endsWith("?")), [], path);
  }
});

test("the level doors name only skill groups that are really asked", () => {
  assert.deepEqual(GUIDE, levelGuide(), "run: node scripts/level-guide.mjs");
});

test("Spanish questions and answers do not use English capital rules", () => {
  const spanish = [...Object.values(DOORS.es).flatMap((d) => [d.title, d.listTitle, d.intro, ...d.faq.flatMap(([q, a]) => [q, answerText(a)])]), ...Object.values(BANDS.es).flatMap((faq) => faq.flatMap(([q, a]) => [q, answerText(a)]))];
  const keep = /HeyGetOnMyLevel|SAT|ACT/g;
  assert.deepEqual(spanish.filter((t) => midSentenceCapitals(t.replace(keep, "x")).length), []);
});
