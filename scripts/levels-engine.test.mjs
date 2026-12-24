// The level check, the question sources and read aloud, run on the real checked content.
//   node --test scripts/levels-engine.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import {
  AGES, MOVE, SUBJECTS, TOP, answer, blank, finishPiece, gradeName, moveNeeds, nextGrade, practiceGrade, record,
  startCheck, startGrade, startMove, stop,
} from "../src/levels/engine.mjs";
import { ContentError, audienceFor, mathSource, readingSource, writingSource } from "../src/levels/questions.mjs";
import { loadSubject } from "../src/levels/load.mjs";
import { deviceVoice, readAloud } from "../src/levels/speech.mjs";
import { rng } from "../content/levels/math-gen/lib.mjs";
import { runCheck } from "../content/levels/writing-checks.mjs";

const dir = new URL("../content/levels/", import.meta.url);
const json = (path) => JSON.parse(readFileSync(new URL(path, dir), "utf8"));
const reading = readdirSync(new URL("reading/", dir)).filter((f) => /^grade-\d\d\.json$/.test(f)).sort().map((f) => json(`reading/${f}`));
const writing = json("writing.json");
const math = await Promise.all(Array.from({ length: 13 }, (_, i) =>
  import(new URL(`math-gen/g${String(i + 1).padStart(2, "0")}.mjs`, dir)).then((m) => m.default)));

const seeded = (seed) => {
  const r = rng(seed);
  return () => r.i(0, 999999) / 1000000;
};
const source = (subject, age, seed = 1) =>
  subject === "reading" ? readingSource(reading, age, seeded(seed))
    : subject === "writing" ? writingSource(writing, seeded(seed)) : mathSource(math, age, seeded(seed));

/** Made-up questions: every one has choice 0 right. */
const fake = () => {
  let n = 0;
  return (grade, count) => Array.from({ length: count }, () => {
    n += 1;
    return { id: `q${n}`, group: `q${n}`, grade, question: "?", choices: ["right", "wrong"], answer: 0 };
  });
};

/** Plays a run to its end. `right(item)` says whether this learner gets it. */
function play(run, pick, right) {
  const asked = [];
  for (let steps = 0; !run.result; steps++) {
    assert.ok(steps < 200, "the check never ended");
    const item = run.items[run.i];
    asked.push({ ...item, grade: run.grade, phase: run.phase });
    run = answer(run, item.id, right(item) ? item.answer : (item.answer + 1) % item.choices.length, pick);
  }
  return { run, asked };
}

test("the check starts two grades below, or at grade 4 for someone not in school", () => {
  assert.deepEqual([null, 1, 2, 3, 4, 13].map(startGrade), [4, 1, 1, 1, 2, 11]);
  assert.equal(gradeName(1), "1st grade");
  assert.equal(gradeName(2), "2nd grade");
  assert.equal(gradeName(3), "3rd grade");
  assert.equal(gradeName(12), "12th grade");
  assert.equal(gradeName(TOP), "college");
});

test("three questions move two up, one up or one down", () => {
  const next = (right) => {
    const pick = fake();
    let run = startCheck(6, pick);
    for (let i = 0; i < 3; i++) run = answer(run, run.items[run.i].id, i < right ? 0 : 1, pick);
    return run.grade;
  };
  assert.equal(next(3), 6);
  assert.equal(next(2), 5);
  assert.equal(next(1), 3);
  assert.equal(next(0), 3);
});

test("five of six confirms the grade; four tries the grade below", () => {
  const confirmWith = (misses) => {
    const pick = fake();
    let run = startCheck(3, pick); // starts at grade 1
    let n = 0;
    while (run.phase === "ask") run = answer(run, run.items[run.i].id, run.grade <= 3 ? 0 : 1, pick);
    assert.equal(run.items.length, 6);
    const grade = run.grade;
    for (let i = 0; i < 6; i++) run = answer(run, run.items[run.i].id, n++ < misses ? 1 : 0, pick);
    return { grade, run };
  };
  const one = confirmWith(1);
  assert.deepEqual(one.run.result, { kind: "level", level: one.grade });
  const two = confirmWith(2);
  assert.equal(two.run.result, null);
  assert.equal(two.run.grade, two.grade - 1);
  assert.equal(two.run.items.length, 6);
});

for (const subject of SUBJECTS) {
  for (const age of AGES) {
    test(`${subject}, ${age}: every answer right reaches college and every answer wrong stops at the floor`, () => {
      for (const inGrade of [null, 1, 2, 5, 8, 12, TOP]) {
        const top = play(startCheck(inGrade, source(subject, age)), source(subject, age, 2), () => true);
        assert.deepEqual(top.run.result, { kind: "level", level: TOP }, `all right from ${inGrade}`);
        const floor = play(startCheck(inGrade, source(subject, age)), source(subject, age, 2), () => false);
        assert.deepEqual(floor.run.result, { kind: "level", level: 0 }, `all wrong from ${inGrade}`);
      }
    });

    test(`${subject}, ${age}: mixed answers always end with a level and never repeat a question`, () => {
      for (let seed = 1; seed <= 60; seed++) {
        const random = seeded(seed * 77);
        const pick = source(subject, age, seed);
        const inGrade = 1 + Math.floor(random() * TOP);
        const { run, asked } = play(startCheck(inGrade, pick), pick, () => random() < 0.6);
        assert.equal(run.result.kind, "level", `seed ${seed} ran out of questions`);
        assert.equal(new Set(asked.map((x) => x.id)).size, asked.length);
        if (subject !== "reading") assert.equal(new Set(asked.map((x) => x.group)).size, asked.length);
        // A reading passage carries several questions, but it is only ever dealt once.
        const blocks = run.used;
        assert.equal(new Set(blocks).size, blocks.length, `seed ${seed} dealt one passage twice`);
      }
    });
  }
}

test("a double tap or a late tap changes nothing", () => {
  const pick = fake();
  const first = startCheck(4, pick);
  const id = first.items[0].id;
  const once = answer(first, id, 0, pick);
  assert.strictEqual(answer(once, id, 1, pick), once);
  for (const bad of [-1, 2, 0.5, "0", undefined]) assert.strictEqual(answer(once, once.items[1].id, bad, pick), once);
  const stopped = stop(once);
  assert.strictEqual(answer(stopped, stopped.items[stopped.i].id, 0, pick), stopped);
});

test("stopping early claims no level", () => {
  const pick = fake();
  const rec = record("math", blank(), stop(startCheck(4, pick)));
  assert.equal(rec.level, null);
  assert.equal(practiceGrade(rec), null);
});

test("a level only goes up", () => {
  const pick = fake();
  const five = { ...blank(), level: 5 };
  const lower = play(startCheck(3, pick), pick, () => false).run;
  assert.deepEqual(lower.result, { kind: "level", level: 0 });
  assert.equal(record("math", five, lower).level, 5);
});

test("the Level Check moves up on 8 of 10 and not on 7", () => {
  assert.equal(moveNeeds(10), 8);
  assert.equal(moveNeeds(6), 5);
  for (const [right, level] of [[8, 4], [7, 3], [10, 4], [0, 3]]) {
    const pick = fake();
    let n = 0;
    const { run } = play(startMove(4, pick), pick, () => n++ < right);
    assert.equal(record("math", { ...blank(), level: 3 }, run).level, level, `${right} of 10`);
  }
});

test("writing also needs the short piece, in either order", () => {
  const pick = fake();
  const passed = play(startMove(4, pick), pick, () => true).run;
  const waiting = record("writing", { ...blank(), level: 3 }, passed);
  assert.equal(waiting.level, 3);
  assert.equal(nextGrade(waiting), 4);
  assert.equal(finishPiece(waiting, 4).level, 4);
  const pieceFirst = finishPiece({ ...blank(), level: 3 }, 4);
  assert.equal(pieceFirst.level, 3);
  assert.equal(record("writing", pieceFirst, passed).level, 4);
});

test("at college there is no next grade", () => {
  assert.equal(nextGrade({ ...blank(), level: TOP }), null);
  assert.equal(nextGrade({ ...blank(), level: 0 }), 1);
  assert.equal(practiceGrade({ ...blank(), level: 0 }), 1);
});

test("a grade without six questions says so and does not move anyone", () => {
  const run = startMove(1, (grade, count) => fake()(grade, Math.min(count, 5)));
  assert.equal(run.result.kind, "more");
  assert.equal(run.items.length, 0);
});

test("a Level Check uses fresh questions, then unanswered ones, then practised ones, and says when they repeat", () => {
  const all = writing.grades[0].sentence.items.map((x) => x.id);
  const fresh = startMove(1, source("writing", "adult"));
  assert.equal(fresh.repeats, false);
  const shown = all.slice(0, 2);
  const asked = startMove(1, source("writing", "adult"), all, shown);
  assert.equal(asked.repeats, true);
  assert.equal(asked.items.length, MOVE);
  assert.ok(asked.items.every((x) => !shown.includes(x.group)));
  // With hardly any unpractised ones left, the practised ones come back.
  const practised = startMove(1, source("writing", "adult"), all, all.slice(0, 12));
  assert.equal(practised.items.length, MOVE);
  assert.equal(practised.repeats, true);
});

const writingBoth = { en: writing, es: json("es/writing.json") };
const spanishReading = readdirSync(new URL("es/reading/", dir)).filter((f) => /^grade-\d\d\.json$/.test(f)).sort().map((f) => json(`es/reading/${f}`));

test("Spanish reading: a learner part-way through the first eight passages, or done with all of them, carries on with new ones", () => {
  for (let grade = 1; grade <= TOP; grade++) {
    for (const age of AGES) {
      const audience = audienceFor(age, grade);
      const set = spanishReading[grade - 1].passages.filter((p) => p.audience === audience);
      const first = Array.from({ length: 8 }, (_, i) => `es.r.g${String(grade).padStart(2, "0")}.${audience}.p0${i + 1}`);
      assert.ok(first.every((id) => set.some((p) => p.id === id)), `grade ${grade} ${audience}: an old passage is gone`);
      for (const used of [first.slice(0, 3), first]) {
        const pick = readingSource(spanishReading, age, seeded(grade));
        const items = pick(grade, 3, used);
        assert.equal(items.length, 3, `grade ${grade} ${audience}: nothing new after ${used.length}`);
        assert.ok(items.every((x) => !used.includes(x.group)));
        const check = startMove(grade, pick, used, used);
        assert.equal(check.repeats, false, `grade ${grade} ${audience}: the Level Check repeats after ${used.length}`);
        assert.ok(check.items.length >= 6 && check.items.every((x) => !used.includes(x.group)));
      }
    }
  }
});

/** One Level Check answered wrong all the way, and what the learner's record holds after it. */
function missedCheck(rec, grade, pick) {
  const started = startMove(grade, pick, rec.used, rec.shown);
  const { run } = play(started, pick, () => false);
  return { rec: record("writing", rec, run), groups: started.items.map((x) => x.group), repeats: started.repeats };
}

for (const [lang, file] of Object.entries(writingBoth)) {
  test(`${lang} writing: a level repeated meets new sentence questions, then not the ones just seen`, () => {
    for (let grade = 1; grade <= 13; grade++) {
      for (let seed = 1; seed <= 20; seed++) {
        const pick = writingSource(file, seeded(seed));
        const first = missedCheck(blank(), grade, pick);
        const second = missedCheck(first.rec, grade, pick);
        assert.equal(second.repeats, false, `grade ${grade} seed ${seed}: the second check repeats`);
        assert.ok(second.groups.length >= 6);
        assert.ok(second.groups.every((g) => !first.groups.includes(g)), `grade ${grade} seed ${seed}: asked again`);
        // Every question has now been seen.
        const third = missedCheck(second.rec, grade, pick);
        assert.equal(third.repeats, true);
        assert.ok(third.groups.length >= 6);
        assert.ok(third.groups.every((g) => !second.groups.includes(g)), `grade ${grade} seed ${seed}: just seen`);
        const fourth = missedCheck(third.rec, grade, pick);
        assert.ok(fourth.groups.length >= 6);
        assert.ok(fourth.groups.every((g) => !third.groups.includes(g)), `grade ${grade} seed ${seed}: just seen (fourth)`);
      }
    }
  });
}

test("when fewer than six questions are fresh, the Level Check still asks every one of them", () => {
  const all = writing.grades[0].sentence.items.map((x) => x.id);
  for (let left = 1; left <= 5; left++) {
    for (let seed = 1; seed <= 40; seed++) {
      const fresh = all.slice(0, left);
      const run = startMove(1, source("writing", "adult", seed), all.slice(left), []);
      const groups = run.items.map((x) => x.group);
      assert.ok(groups.length >= 6);
      assert.ok(fresh.every((g) => groups.includes(g)), `${left} fresh, seed ${seed}`);
    }
  }
});

test("what was met last is kept last, so a repeat counts as just seen", () => {
  const rec = { ...blank(), used: ["q1", "q2", "q3"] };
  const pick = () => Array.from({ length: 6 }, (_, i) => ({ id: `q${i + 1}`, group: `q${i + 1}`, question: "?", choices: ["a", "b"], answer: 0 }));
  const run = startMove(1, (grade, count, skip) => (skip.length ? [] : pick()), rec.used, []);
  assert.deepEqual(run.used, ["q1", "q2", "q3", "q4", "q5", "q6"]);
  // The record takes the order only from a finished check.
  const { run: later } = play(startMove(1, () => pick(), ["q9", "q1", "q8"], []), () => pick(), () => false);
  assert.deepEqual(record("writing", { ...blank(), used: ["q9", "q1", "q8"] }, later).used, ["q9", "q8", "q1", "q2", "q3", "q4", "q5", "q6"]);
});

for (const subject of SUBJECTS) {
  test(`${subject}: the Level Check can always be given after a finished level check`, () => {
    for (const age of AGES) {
      for (let seed = 1; seed <= 40; seed++) {
        const pick = source(subject, age, seed);
        const truth = seed % 14;
        let run = startCheck(1 + (seed % 13), pick);
        while (!run.result) {
          const item = run.items[run.i];
          run = answer(run, item.id, run.grade <= truth ? item.answer : (item.answer + 1) % item.choices.length, pick);
        }
        const rec = record(subject, blank(), run);
        const next = nextGrade(rec);
        if (next !== null) assert.ok(startMove(next, pick, rec.used, rec.shown).items.length >= 6, `${subject} ${age} grade ${next}`);
      }
    }
  });
}

test("13 and up never read the set written for children", () => {
  for (let grade = 1; grade <= TOP; grade++) {
    for (const age of ["teen", "adult"]) assert.notEqual(audienceFor(age, grade), "child", `${age} at ${grade}`);
    assert.notEqual(audienceFor("under13", grade), "adult", `under13 at ${grade}`);
  }
});

test("a missing or broken content file is an error the screen can show, never an empty check", async () => {
  for (const bad of [undefined, null, [], {}, reading.slice(0, 12)]) assert.throws(() => readingSource(bad, "adult"), ContentError);
  for (const bad of [undefined, {}, { grades: [] }]) assert.throws(() => writingSource(bad), ContentError);
  for (const bad of [undefined, [], math.slice(1)]) assert.throws(() => mathSource(bad, "adult"), ContentError);
  const noAnswer = structuredClone(reading);
  for (const p of noAnswer[1].passages) for (const q of p.questions) for (const c of q.choices) c.correct = false;
  assert.throws(() => readingSource(noAnswer, "adult")(2, 3, []), ContentError);
  await assert.rejects(loadSubject("math", { math: () => Promise.reject(new Error("offline")) }), ContentError);
  await assert.rejects(loadSubject("math", { math: () => Promise.resolve({}) }), ContentError);
  assert.equal(await loadSubject("math", { math: () => Promise.resolve({ default: math }) }), math);
});

const speaking = (voices, speak = () => {}) => {
  const said = [];
  return {
    said,
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    speechSynthesis: { getVoices: () => voices, cancel() {}, speak: (u) => { said.push(u); speak(u); } },
  };
};
const local = { name: "Samantha", lang: "en-US", localService: true };
const network = { name: "Cloud English", lang: "en-US", localService: false };

test("read aloud uses only a voice that stays on the device", () => {
  assert.equal(deviceVoice({ getVoices: () => [network, local] }), local);
  assert.equal(deviceVoice({ getVoices: () => [network] }), null);
  for (const win of [{}, speaking([]), speaking([network])]) {
    let failed = 0;
    readAloud(win, "words", () => failed++);
    assert.equal(failed, 1);
    assert.equal(win.said?.length ?? 0, 0);
  }
});

test("a voice that breaks says so; our own stop does not", () => {
  let failed = 0;
  const win = speaking([local]);
  readAloud(win, "words", () => failed++);
  assert.equal(win.said[0].voice, local);
  win.said[0].onerror({ error: "interrupted" });
  assert.equal(failed, 0);
  win.said[0].onerror({ error: "synthesis-failed" });
  assert.equal(failed, 1);
  readAloud(speaking([local], () => { throw new Error("no"); }), "words", () => failed++);
  assert.equal(failed, 2);
});

test("one door out of the level screens: saved levels go through api.ts, and nothing else stores or sends", () => {
  const src = new URL("../src/levels/", import.meta.url);
  const files = readdirSync(src, { recursive: true }).filter((f) => /\.(mjs|tsx|ts)$/.test(f) && !f.endsWith(".d.mts"));
  assert.ok(files.length >= 10, `only ${files.length} files read`);
  const callers = [];
  for (const file of files) {
    const code = readFileSync(new URL(file, src), "utf8");
    if (/from "\.\/api"/.test(code)) callers.push(file);
    assert.doesNotMatch(code, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|sessionStorage|indexedDB|document\.cookie/i, file);
    // The device's store is only ever handed to the two helpers that keep a code when the learner asks.
    assert.doesNotMatch(code.replace(/(readDevice|writeDevice)\(window\.localStorage\b/g, "$1("), /localStorage/, file);
    if (file !== "api.ts") assert.doesNotMatch(code, /@\/integrations|supabase\.|supabase-js|createClient|functions\.invoke/i, file);
    else {
      assert.deepEqual(code.match(/invoke\([^,)]*/g), ["invoke(fn"], file);
      // The door opens on two functions and no others.
      assert.match(code, /\bfn: "levels" \| "writing-help" = "levels"/, file);
    }
  }
  // The screens with answers on them cannot reach the server. The one screen with writing on it that
  // can is the writing help, asked for by name and only from a writing piece.
  assert.deepEqual(callers.sort(), ["CodePage.tsx", "GroupPage.tsx", "LevelsContext.tsx", "WritingHelp.tsx", "parts.tsx"]);
  assert.deepEqual(files.filter((f) => /from "\.\/WritingHelp"/.test(readFileSync(new URL(f, src), "utf8"))), ["Piece.tsx"]);
  const help = readFileSync(new URL("WritingHelp.tsx", src), "utf8");
  assert.deepEqual([...help.matchAll(/\bcall\("(\w+)", [^\n]*?, "([\w-]+)"/g)].map((m) => `${m[1]} ${m[2]}`), ["ready writing-help", "help writing-help"]);
  assert.match(help, /canHelp\(age\)/);
});

test("a letter's sign-off is not the last sentence, and a missing end mark above it is still found", () => {
  const ends = (t) => runCheck("endmarks", t);
  assert.equal(ends("Dear Sam,\nCome to my house.\nFrom,\nAna"), true);
  assert.equal(ends("Dear Sam,\nCome to my house.\n\nYour friend,\nAna Lee"), true);
  assert.equal(ends("Dear Sam,\nCome to my house.\nLove, Ana"), true);
  assert.equal(ends("Dear Sam,\nCome to my house.\nThank you\nAna"), true);
  assert.equal(ends("Dear Sam,\nCome to my house\nFrom,\nAna"), false);
  assert.equal(ends("Dear Sam,\nCome to my house\nLove, Ana"), false);
  assert.equal(ends("I like red, blue"), false);
  assert.equal(ends("From,\nAna"), false);
});
