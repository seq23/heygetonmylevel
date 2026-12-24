// The browser's half of saved levels: what is sent, what comes back, and what a fault is allowed to say.
import assert from "node:assert/strict";
import test from "node:test";
import {
  canHelp, emptyRecords, hasNews, mergeSaved, readDevice, readReply, shownLevel, storiesLink, toSaved, workTogether, writeDevice,
} from "../src/levels/saved.mjs";
import { blank, decideEasier, offersEasier, practiceGrade, practised, record } from "../src/levels/engine.mjs";
import { isLevels } from "../supabase/functions/_shared/levels-shape.mjs";

const lv = (level, passed = [], pieces = []) => ({ level, passed, pieces });

test("only levels and met grades are sent: never a draft, a question or an answer", () => {
  const all = emptyRecords();
  Object.assign(all.en.writing, { level: 3, passed: [3], pieces: [4], draft: "My dog ran.", picked: 5, seen: ["q1"] });
  assert.deepEqual(toSaved(all), { en: { writing: { level: 3, passed: [3], pieces: [4] } } });
  assert.deepEqual(toSaved(emptyRecords()), {});
});

test("a saved level never lowers what is on the screen, and a lower one here never lowers the saved one", () => {
  const all = emptyRecords();
  Object.assign(all.en.reading, { level: 6, passed: [6] });
  const down = mergeSaved(all, { en: { reading: lv(2, [2]) } });
  assert.equal(down.en.reading.level, 6);
  assert.deepEqual(down.en.reading.passed, [2, 6]);
  const up = mergeSaved(all, { en: { reading: lv(8, [8]) }, es: { math: lv(0) } });
  assert.equal(up.en.reading.level, 8);
  assert.equal(up.es.math.level, 0);
  assert.equal(mergeSaved(all, {}).en.reading.level, 6);
});

test("something new is what the server does not hold yet", () => {
  const synced = { en: { math: lv(3, [3]) } };
  assert.equal(hasNews({ en: { math: lv(3, [3]) } }, synced), false);
  assert.equal(hasNews({ en: { math: lv(2) } }, synced), false, "a lower level is not news");
  assert.equal(hasNews({ en: { math: lv(4, [3]) } }, synced), true);
  assert.equal(hasNews({ en: { math: lv(3, [3, 4]) } }, synced), true);
  assert.equal(hasNews({ en: { writing: lv(null, [], [2]) } }, synced), true);
  assert.equal(hasNews({ en: { math: lv(0) } }, {}), true, "start-first is a level too");
  assert.equal(hasNews({}, synced), false);
});

test("only the server can say a code is not found", () => {
  assert.deepEqual(readReply(null, new Error("offline")), { ok: false, stop: "unavailable" });
  assert.deepEqual(readReply(null, { context: { status: 429 } }), { ok: false, stop: "too_many" });
  assert.deepEqual(readReply(null, { context: { status: 404 } }), { ok: false, stop: "unavailable" });
  for (const odd of [null, undefined, "", "<html>", {}, { ok: false }, { ok: false, stop: "bad_request" }]) {
    assert.deepEqual(readReply(odd, null), { ok: false, stop: "unavailable" }, JSON.stringify(odd));
  }
  assert.deepEqual(readReply({ ok: false, stop: "not_found" }, null), { ok: false, stop: "not_found" });
  assert.deepEqual(readReply({ ok: true, learner: { label: "1-1" } }, null).ok, true);
});

test("the stories link carries the level number after the # and nothing else", () => {
  assert.equal(storiesLink(4), "https://time-2-read.com/#level=4");
  assert.equal(storiesLink(0), "https://time-2-read.com/#level=1");
  assert.equal(storiesLink(13), "https://time-2-read.com/#level=13");
  assert.equal(storiesLink(40), "https://time-2-read.com/#level=13");
  for (const none of [null, undefined, -1, 2.5, "4"]) assert.equal(storiesLink(none), null, String(none));
});

test("work together: same subject, same level, same language; nobody is ranked or left out by order", () => {
  const who = (label, levels) => ({ label, levels });
  const a = who("a", { en: { reading: lv(3), math: lv(5) } });
  const b = who("b", { en: { reading: lv(3), math: lv(2) } });
  const c = who("c", { es: { reading: lv(3) } });
  const d = who("d", {});
  const groups = workTogether([a, b, c, d], "en");
  assert.deepEqual(groups.map((g) => [g.skill, g.from, g.level, g.learners.map((l) => l.label)]), [["reading", "en", 3, ["a", "b"]]]);
  assert.deepEqual(shownLevel(c.levels, "reading", "en"), { level: 3, at: null, from: "es" });
  assert.equal(shownLevel(d.levels, "reading", "en"), null);
  assert.deepEqual(workTogether([], "en"), []);
});

test("the device keeps a code only as asked, and a refused or broken store keeps nothing", () => {
  const items = new Map();
  const store = { getItem: (k) => items.get(k) ?? null, setItem: (k, v) => items.set(k, v), removeItem: (k) => items.delete(k) };
  writeDevice(store, { code: "ABC", label: "1-1", extra: "no" });
  assert.deepEqual(readDevice(store), { code: "ABC", label: "1-1" });
  assert.deepEqual([...items.values()], ['{"code":"ABC","label":"1-1"}']);
  writeDevice(store, null);
  assert.equal(items.size, 0);
  const shut = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); }, removeItem: () => { throw new Error("blocked"); } };
  assert.equal(readDevice(shut), null);
  writeDevice(shut, { code: "ABC", label: "1-1" });
  assert.equal(readDevice({ getItem: () => "not json" }), null);
});

test("time for a refresh: a poor round marks it, practice eases a grade, a good round clears it, the level never moves", () => {
  const rec = { ...blank(), level: 4 };
  const marked = practised(rec, 1, 5);
  assert.deepEqual([marked.refresh, marked.level, practiceGrade(marked)], [true, 4, 3]);
  assert.equal(practised(rec, 3, 5), rec, "half right or better marks nothing");
  assert.equal(practised(rec, 0, 3), rec, "three questions say too little");
  assert.equal(practised({ ...blank(), level: 1 }, 0, 5).refresh, undefined, "nothing easier than grade 1");
  assert.equal(practised(marked, 3, 5).refresh, true, "not yet going well");
  assert.deepEqual([practised(marked, 4, 5).refresh, practiceGrade(practised(marked, 4, 5))], [false, 4]);
});

test("time for a refresh: a passed Level Check clears it", () => {
  const rec = { ...blank(), level: 4, refresh: true };
  const passed = record("math", rec, { result: { kind: "move", passed: true, right: 9, of: 10, grade: 5 }, used: [], shown: [] });
  assert.deepEqual([passed.level, passed.refresh], [5, false]);
  const failed = record("math", rec, { result: { kind: "move", passed: false, right: 3, of: 10, grade: 5 }, used: [], shown: [] });
  assert.deepEqual([failed.level, failed.refresh], [4, true]);
});

test("time for a refresh: the mark is sent, merged and shown, and silence keeps the saved one", () => {
  const all = emptyRecords();
  all.en.math = { ...all.en.math, level: 4, refresh: true };
  const sent = toSaved(all);
  assert.equal(sent.en.math.refresh, true);
  assert.equal(shownLevel(sent, "math", "en").refresh, true);
  assert.ok(hasNews(sent, { en: { math: { level: 4, passed: [], pieces: [] } } }), "a new mark is news");
  assert.ok(hasNews({ en: { math: { level: 4, passed: [], pieces: [], refresh: false } } }, sent), "a cleared mark is news");
  const back = mergeSaved(emptyRecords(), sent);
  assert.equal(back.en.math.refresh, true);
  const quiet = emptyRecords();
  quiet.en.math = { ...quiet.en.math, level: 4 };
  assert.equal("refresh" in toSaved(quiet).en.math, false);
});

const check = (grade, right, of = 10) => ({ used: [], result: { kind: "move", passed: right >= 8, right, of, grade } });

test("two Level Checks that went badly on different days offer one grade easier, and only then", () => {
  const one = record("math", { ...blank(), level: 4 }, check(5, 3), "2026-12-24");
  assert.equal(offersEasier(one), false, "one bad day");
  assert.equal(offersEasier(record("math", one, check(5, 2), "2026-12-24")), false, "the same day twice");
  assert.equal(offersEasier(record("math", one, check(5, 6), "2026-12-27")), false, "six of ten is not badly");
  const two = record("math", one, check(5, 4), "2026-12-27");
  assert.equal(offersEasier(two), true);
  assert.deepEqual([two.level, practiceGrade(two)], [4, 4], "nothing changes until someone decides");
  const yes = decideEasier(two, true);
  assert.deepEqual([yes.level, yes.refresh, practiceGrade(yes), offersEasier(yes)], [4, true, 3, false]);
  const no = decideEasier(two, false);
  assert.deepEqual([no.refresh, practiceGrade(no), offersEasier(no)], [undefined, 4, false]);
  assert.equal(offersEasier(record("math", two, check(5, 9), "2026-12-28")), false, "a pass ends it");
});

test("with no checked level the picked grade moves down, and grade 1 is never offered", () => {
  const miss = (picked) => record("math", record("math", { ...blank(), picked }, check(picked, 1), "2026-12-24"), check(picked, 1), "2026-12-25");
  assert.equal(decideEasier(miss(3), true).picked, 2);
  assert.equal(offersEasier(miss(1)), false);
});

test("the bad days are saved, merged across visits, and an answered offer stays answered", () => {
  const all = emptyRecords();
  all.en.math = record("math", { ...all.en.math, picked: 3 }, check(3, 1), "2026-12-24");
  const sent = toSaved(all);
  assert.deepEqual(sent.en.math.missed, { grade: 3, days: ["2026-12-24"] });
  assert.equal(isLevels(sent), true, "the server takes it");
  assert.equal(isLevels({ en: { math: { ...sent.en.math, missed: { grade: 3, days: ["wrote this"] } } } }), false, "a date and nothing else");

  const next = emptyRecords();
  next.en.math = record("math", { ...next.en.math, picked: 3 }, check(3, 1), "2026-12-27");
  const back = mergeSaved(next, sent);
  assert.equal(offersEasier(back.en.math), true, "the first day came back from the server");
  const answered = { en: { ...back.en, math: decideEasier(back.en.math, false) }, es: back.es };
  assert.ok(hasNews(answered, sent), "the answer is news");
  assert.deepEqual(mergeSaved(answered, sent).en.math.missed.days, [], "an old save does not ask again");
});

test("writing help is for teen and adult only: under 13, no age and a made-up age get no button", () => {
  assert.deepEqual(["teen", "adult"].map(canHelp), [true, true]);
  assert.deepEqual(["under13", "", "child", undefined, null].map(canHelp), [false, false, false, false, false]);
});
