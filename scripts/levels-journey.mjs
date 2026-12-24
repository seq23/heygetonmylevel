// A real browser walks the front door, all three level doors and the old reading start, and keeps a
// log of every network request. Run against a built site: `vite preview`, then
//   BASE=http://localhost:4173 node scripts/levels-journey.mjs
// PLAYWRIGHT_PATH points at playwright when it is not installed in this repo. SHOTS=dir saves captures.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { PATHS, WORDS, FRONT } from "../src/levels/words.mjs";
import { KEEP } from "../src/levels/keepWords.mjs";

const { chromium } = await import(process.env.PLAYWRIGHT_PATH ?? "playwright");
const BASE = process.env.BASE ?? "http://localhost:4173";
const SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
/** Outside hosts every page of the site already loaded before these screens existed. */
const OLD_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "static.cloudflareinsights.com", "cloudflareinsights.com"];
const SETTLE = 430;
/** The one outside link a level screen carries: the stories for a checked reading level. */
const STORIES = /^https:\/\/time-2-read\.com\/#level=([1-9]|1[0-3])$/;
const NOT_A_GRADE = "not a school grade or an official test score";

const browser = await chromium.launch({ channel: process.env.CHANNEL || undefined });
const log = [];
let asked = 0;

async function open(width = 390, scheme = "light", into = log) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, colorScheme: scheme, serviceWorkers: "block" });
  await context.addInitScript(() => {
    // A device with no voice of its own, so read aloud must say it cannot.
    if (window.speechSynthesis) window.speechSynthesis.getVoices = () => [];
  });
  // Nothing leaves this machine: outside hosts are cut, after being written down.
  await context.route((url) => url.origin !== new URL(BASE).origin, (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    const url = new URL(r.url());
    into.push({ method: r.method(), host: url.host, path: url.pathname + url.search, type: r.resourceType(), body: r.postData() });
  });
  return { context, page, errors };
}

/** Rules for every screen of the front door and the level doors. */
// Runs in the page. A door button whose words or arrow spill out of it, or a name in the header that
// breaks onto two lines: neither makes the page scroll sideways, so the width check cannot see them.
function cutOff() {
  const bad = [];
  for (const el of document.querySelectorAll(".lv .go")) {
    const box = el.getBoundingClientRect();
    const card = (el.closest(".door") || el).getBoundingClientRect();
    if (el.scrollWidth > el.clientWidth || box.right > card.right + 0.5) bad.push(el.textContent.trim());
  }
  const brand = document.querySelector(".lv .brand");
  if (brand) {
    const words = document.createRange();
    words.selectNodeContents(brand.lastChild);
    if (words.getClientRects().length > 1) bad.push("Time-2-Read on two lines");
  }
  return bad;
}

async function safety(page, where, { saysAi = false } = {}) {
  const found = await page.evaluate(() => {
    const root = document.querySelector(".lv");
    const controls = [...root.querySelectorAll("a, button, input, textarea, label.tick")]
      .filter((el) => el.type !== "checkbox" && el.type !== "radio" && el.getClientRects().length);
    return {
      small: controls.map((el) => [el.textContent.trim().slice(0, 30), el.getBoundingClientRect()])
        .filter(([, r]) => r.width < 44 || r.height < 44).map(([t, r]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
      wide: document.documentElement.scrollWidth - window.innerWidth,
      outside: [...root.querySelectorAll('a[href^="http"]')].map((a) => a.href),
      bubble: document.querySelectorAll(".fixed.bottom-4.right-4").length,
      text: root.innerText,
    };
  });
  const size = page.viewportSize();
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: size.height });
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await page.evaluate(cutOff), [], `${where}: words cut off or split at ${width}px`);
  }
  await page.setViewportSize(size);
  assert.deepEqual(found.small, [], `${where}: tap targets under 44px`);
  assert.ok(found.wide <= 0, `${where}: scrolls sideways by ${found.wide}px`);
  assert.equal(found.bubble, 0, `${where}: the feedback box is on a children's screen`);
  assert.ok(found.text.length > 40, `${where}: blank screen`);
  if (/^\/(levels\/|es\/(lectura|escritura|matematicas))/.test(new URL(page.url()).pathname)) {
    assert.deepEqual(found.outside.filter((href) => !STORIES.test(href)), [], `${where}: outside link on a level screen`);
    // Only writing help for 13 and older says it: it has to tell the learner who is answering.
    if (!saysAi) assert.doesNotMatch(found.text, /\b(AI|IA)\b/, `${where}: AI on a level screen`);
  }
}

let shot = async () => {};
if (SHOTS) {
  shot = async (page, name) => {
    const size = page.viewportSize();
    for (const width of [320, 390, 768, 1280]) {
      for (const scheme of ["light", "dark"]) {
        await page.setViewportSize({ width, height: 844 });
        await page.emulateMedia({ colorScheme: scheme });
        await page.screenshot({ path: `${SHOTS}/${name}-${width}-${scheme}.png`, fullPage: true });
      }
    }
    await page.setViewportSize(size);
    await page.emulateMedia({ colorScheme: "light" });
  };
}

const button = (page, name) => page.getByRole("button", { name });
const tap = async (page, locator) => {
  await page.waitForTimeout(SETTLE);
  await locator.click();
};

/** Answers first choice until the questions stop. */
async function answerAll(page, pickAt = () => 0, lang = "en") {
  let n = 0;
  while (await page.locator(".opt").count()) {
    assert.ok(n < 80, "the questions never ended");
    const choices = page.locator(".opt");
    await tap(page, choices.nth(pickAt(n) % (await choices.count())));
    const next = button(page, WORDS[lang].next);
    if (await next.count()) await next.click();
    n += 1;
  }
  asked += n;
  return n;
}

async function toFirstQuestion(page, subject, age = "Under 13", grade = "3rd", lang = "en") {
  await page.locator(`a[href="${PATHS[lang][subject]}"]`).click();
  await page.getByRole("heading", { name: WORDS[lang].who }).waitFor();
  assert.equal(await page.locator(".opt").count(), 0, "a question before the age step");
  await page.waitForLoadState("networkidle");
  const from = log.length;
  await button(page, age).click();
  await button(page, WORDS[lang].findLevel).click();
  await button(page, grade).click();
  await page.locator(".opt").first().waitFor();
  return from;
}

/** After the subject is open, age, answers and writing cause no request (a late font file aside). */
function quietSince(from, where) {
  const sent = log.slice(from).filter((r) => r.body || r.method !== "GET" || !["font", "image"].includes(r.type));
  assert.deepEqual(sent, [], `${where}: network after the subject was opened`);
}

const results = [];
const step = async (name, fn) => {
  await fn();
  results.push(name);
  console.log(`ok ${name}`);
};

const SENTENCES = "The cat sat on the mat. \"Look at me,\" said Sam, and then he ran home, too. First we see it, then we go because it is fun, but we come back. ";
const PIECE = `Dear friend,\n${Array.from({ length: 8 }, () => SENTENCES.repeat(3)).join("\n\n")}\n\nFrom,\nSam`;

const ORACIONES = "Me gusta mucho el pulpo. Tiene ocho brazos, dos ojos, y cambia de color. ¿Sabes qué más hace? Primero se esconde y luego sale, porque es muy listo, pero tímido. «Mira», dijo Ana, y después se fue a casa. ";
const TEXTO = `Querido amigo:\n${Array.from({ length: 8 }, () => ORACIONES.repeat(3)).join("\n\n")}\n\nUn abrazo,\nSam`;

/** The Spanish doors: the same walk in Spanish, on its own addresses, with nothing new sent. */
// The page's head is written a frame after the page itself, so wait for the value; one that never
// arrives still fails the step.
const speaks = (page, lang) => page.waitForFunction((l) => document.documentElement.lang === l, lang, { timeout: 5000 });

async function spanishWalk() {
  const w = WORDS.es;
  await step("the Spanish front door and its own addresses", async () => {
    for (const width of [320, 390, 768, 1280]) {
      const { context, page, errors } = await open(width);
      await page.goto(BASE + "/");
      await page.getByRole("link", { name: FRONT.en.otherName }).first().click();
      await page.getByRole("heading", { name: FRONT.es.ask }).waitFor();
      assert.equal(new URL(page.url()).pathname, PATHS.es.door);
      await speaks(page, "es");
      for (const s of ["reading", "writing", "math"]) assert.equal(await page.locator(`a[href="${PATHS.es[s]}"]`).count(), 1, s);
      await safety(page, `Spanish front door at ${width}`);
      await page.getByRole("link", { name: FRONT.es.otherName }).first().click();
      await page.getByRole("heading", { name: FRONT.en.ask }).waitFor();
      await speaks(page, "en");
      assert.deepEqual(errors, []);
      await context.close();
    }
  });

  for (const subject of ["reading", "writing", "math"]) {
    await step(`${subject} in Spanish: check, result, practice, Level Check`, async () => {
      const { context, page, errors } = await open();
      await page.goto(BASE + PATHS.es.door);
      await shot(page, "es-01-front-door");
      const from = await toFirstQuestion(page, subject, w.ages.under13, w.gradeButton(3), "es");
      await safety(page, `Spanish ${subject} question`);
      await shot(page, `es-${subject}-03-question`);
      const read = button(page, w.readToMe);
      assert.equal(await read.count(), subject === "reading" ? 0 : 1);
      if (subject !== "reading") {
        await read.click();
        await page.getByRole("alert").filter({ hasText: w.noVoice }).waitFor();
      }
      await answerAll(page, () => 0, "es");
      await page.getByText(w.notAGrade).waitFor();
      await safety(page, `Spanish ${subject} result`);
      await shot(page, `es-${subject}-04-result`);

      await button(page, /^Practicar /).click();
      await page.locator(".opt").first().waitFor();
      await tap(page, page.locator(".opt").first());
      await button(page, w.next).waitFor();
      await safety(page, `Spanish ${subject} practice`);
      await shot(page, `es-${subject}-05-practice`);
      await button(page, w.next).click();
      await answerAll(page, () => 0, "es");
      await page.getByRole("heading", { name: new RegExp(`^${w.youGot("\\d+", "\\d+").replace(".", "\\.")}`) }).waitFor();
      await button(page, w.goBack).click();

      await button(page, /^Prueba de nivel: intenta/).click();
      await page.getByText(/Prueba de nivel de /).waitFor();
      assert.ok((await answerAll(page, () => 0, "es")) >= 6);
      await page.getByRole("status").filter({ hasText: /\d+ de \d+\./ }).waitFor();
      await safety(page, `Spanish ${subject} after the Level Check`);
      await shot(page, `es-${subject}-07-after-level-check`);

      if (subject === "writing") {
        await button(page, /^Escribe tu texto de /).click();
        await page.locator("textarea").fill(TEXTO);
        await button(page, w.checkWriting).click();
        await safety(page, "Spanish writing piece");
        await shot(page, "es-writing-08-piece");
        const done = button(page, w.done);
        assert.ok(await done.isDisabled(), "done before the tick");
        await page.getByRole("checkbox").check();
        await done.click();
        await page.getByText(w.notAGrade).waitFor();
      }
      quietSince(from, `Spanish ${subject}`);
      assert.deepEqual(errors, []);
      await context.close();
    });
  }

  await step("a Spanish content file that will not load says so", async () => {
    for (const subject of ["reading", "writing"]) {
      const { context, page } = await open(320, "dark");
      let cut = 0;
      await context.route(new RegExp(`/assets/${subject}-es-[^/]*\\.js$`), (route) => { cut += 1; return route.abort(); });
      await page.goto(BASE + PATHS.es[subject]);
      await page.getByRole("alert").filter({ hasText: w.couldNotOpen[subject] }).waitFor();
      assert.ok(cut > 0, `${subject}: no Spanish file was asked for`);
      await safety(page, `Spanish ${subject} load failure`);
      await shot(page, `es-${subject}-09-load-failure`);
      await context.close();
    }
  });

  await step("the privacy page, both languages", async () => {
    for (const [lang, name] of [["es", "es-10-privacy"], ["en", "10-privacy"]]) {
      for (const width of [320, 390]) {
        const { context, page, errors } = await open(width);
        await page.goto(BASE + PATHS[lang].privacy);
        await page.getByRole("heading", { level: 1 }).waitFor();
        await speaks(page, lang);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${lang} privacy scrolls sideways at ${width}`);
        await shot(page, name);
        assert.deepEqual(errors, []);
        await context.close();
      }
    }
  });
}

try {
  await spanishWalk();
  await step("front door: three doors, stories link, 320 to 1280", async () => {
    for (const width of [320, 390, 768, 1280]) {
      const { context, page, errors } = await open(width);
      await page.goto(BASE + "/");
      await page.getByRole("heading", { name: "What does your child need today?" }).waitFor();
      for (const s of ["reading", "writing", "math"]) assert.equal(await page.locator(`a[href="/levels/${s}"]`).count(), 1, s);
      assert.ok(await page.locator('a[href="https://time-2-read.com"]').count(), "no door to the stories");
      await safety(page, `front door at ${width}`);
      assert.deepEqual(errors, []);
      await context.close();
    }
  });

  for (const subject of ["reading", "writing", "math"]) {
    await step(`${subject}: check, result, practice, Level Check`, async () => {
      const { context, page, errors } = await open();
      await page.goto(BASE + "/");
      await shot(page, "01-front-door");
      await page.locator(`a[href="/levels/${subject}"]`).click();
      await page.getByRole("heading", { name: "Who is learning?" }).waitFor();
      await safety(page, `${subject} age step`);
      await shot(page, `${subject}-02-age`);
      await page.getByRole("link", { name: "All doors" }).click();
      const from = await toFirstQuestion(page, subject);
      await safety(page, `${subject} question`);
      await shot(page, `${subject}-03-question`);
      // Read aloud: never on the reading check, and a plain line when the device cannot.
      const read = button(page, "Read it to me");
      assert.equal(await read.count(), subject === "reading" ? 0 : 1);
      if (subject !== "reading") {
        await read.click();
        await page.getByRole("alert").filter({ hasText: "cannot read aloud" }).waitFor();
      }
      await answerAll(page);
      await page.getByText(NOT_A_GRADE).waitFor();
      await safety(page, `${subject} result`);
      await shot(page, `${subject}-04-result`);

      await button(page, /^Practice /).click();
      await page.locator(".opt").first().waitFor();
      await tap(page, page.locator(".opt").first());
      await page.getByRole("button", { name: "Next" }).waitFor();
      await safety(page, `${subject} practice`);
      await shot(page, `${subject}-05-practice`);
      await button(page, "Next").click();
      await answerAll(page);
      await page.getByRole("heading", { name: /^You got \d+ of \d+\./ }).waitFor();
      await button(page, "Go back").click();

      await button(page, /^Level Check: try/).click();
      await page.getByText(/Level Check for/).waitFor();
      await shot(page, `${subject}-06-level-check`);
      assert.ok((await answerAll(page)) >= 6);
      await page.getByRole("status").filter({ hasText: /You got \d+ of \d+\./ }).waitFor();
      await safety(page, `${subject} after the Level Check`);
      await shot(page, `${subject}-07-after-level-check`);

      if (subject === "writing") {
        await button(page, /^Write your piece for/).click();
        await page.locator("textarea").fill(PIECE);
        await button(page, "Check my writing").click();
        await safety(page, "writing piece");
        await shot(page, "writing-08-piece");
        const done = button(page, "I am done");
        assert.ok(await done.isDisabled(), "done before the tick");
        await page.getByRole("checkbox").check();
        await done.click();
        await page.getByText(NOT_A_GRADE).waitFor();
      }
      quietSince(from, subject);
      assert.deepEqual(errors, []);
      await context.close();
    });
  }

  await step("reload starts again, Back keeps the question, a double tap answers once, the keyboard works", async () => {
    const { context, page, errors } = await open(320, "dark");
    await page.goto(BASE + "/");
    await toFirstQuestion(page, "math", "18 or older", "College");
    const question = () => page.locator("h2.ques").innerText();
    const progress = () => page.locator(".card .note").first().innerText();

    assert.equal(await page.evaluate(() => document.activeElement?.className), "ques", "focus is not on the question");
    assert.equal(await progress(), "Question 1");
    await page.waitForTimeout(SETTLE);
    await page.locator(".opt").first().dblclick();
    await page.waitForTimeout(SETTLE);
    assert.equal(await progress(), "Question 2", "a double tap answered twice");

    const second = await question();
    await page.goBack();
    await page.getByRole("heading", { name: "What does your child need today?" }).waitFor();
    await page.goForward();
    assert.equal(await question(), second, "Back and forward lost the question");

    await page.waitForTimeout(SETTLE);
    await page.locator("h2.ques").focus();
    await page.keyboard.press("Tab");
    assert.match(await page.evaluate(() => document.activeElement?.className ?? ""), /opt|link/);
    if ((await page.evaluate(() => document.activeElement.className)) === "link") await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    assert.equal(await progress(), "Question 3", "Enter did not answer");

    await page.reload();
    await page.getByRole("heading", { name: "Who is learning?" }).waitFor();
    assert.equal(await page.locator(".opt").count(), 0);
    await safety(page, "after reload");
    assert.deepEqual(errors, []);
    await context.close();
  });

  await step("a content file that will not load says so", async () => {
    for (const subject of ["reading", "writing", "math"]) {
      const { context, page } = await open();
      let cut = 0;
      await context.route(new RegExp(`/assets/${subject}-[^/]*\\.js$`), (route) => { cut += 1; return route.abort(); });
      await page.goto(`${BASE}/levels/${subject}`);
      await page.getByRole("alert").filter({ hasText: `We could not open the ${subject} questions.` }).waitFor();
      assert.ok(cut > 0);
      assert.equal(await button(page, "Try again").count(), 1);
      await safety(page, `${subject} load failure`);
      await shot(page, `${subject}-09-load-failure`);
      await context.close();
    }
  });

  /** The one saved-levels function, answered here: no walk writes to the live database.
   *  supabase/tests/levels_function.test.ts proves the real one. */
  function savedServer() {
    const server = { learners: new Map(), group: null, down: false, sent: [] };
    const view = (l) => ({ label: l.label, age: l.age, levels: l.levels, group: l.group });
    let ids = 0;
    server.add = (code, label, age, levels, group = false) => {
      const row = { id: `00000000-0000-4000-8000-${String(++ids).padStart(12, "0")}`, label, age, levels, group };
      server.learners.set(code, row);
      return row;
    };
    server.handle = async (route) => {
      const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
      if (route.request().method() !== "POST") return route.fulfill({ status: 204, headers: cors });
      const body = JSON.parse(route.request().postData());
      server.sent.push(body);
      const say = (status, data) => route.fulfill({ status, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify(data) });
      const yes = (data = {}) => say(200, { ok: true, ...data });
      const gone = () => say(200, { ok: false, stop: "not_found" });
      if (server.down) return say(503, { ok: false, stop: "unavailable" });
      const own = server.learners.get(body.code);
      const g = server.group;
      switch (body.op) {
        case "create": server.add(body.code, body.label, body.age, body.levels); return yes();
        case "save": if (!own) return gone(); own.levels = body.levels; return yes({ learner: view(own) });
        case "load": return own ? yes({ learner: view(own) }) : gone();
        case "delete": return server.learners.delete(body.code) ? yes() : gone();
        case "group_create": server.group = { leader: body.leader, join: body.join, permission: body.permission }; return yes();
        case "group_view":
          return g?.leader === body.leader
            ? yes({ group: { permission: g.permission, learners: [...server.learners.values()].filter((l) => l.group).map(({ id, label, age, levels }) => ({ id, label, age, levels })) } })
            : gone();
        case "group_join": return g?.join === body.join ? yes({ learner: view(server.add(body.code, body.label, body.age, body.levels, true)) }) : gone();
        case "group_delete": if (g?.leader !== body.leader) return gone(); server.group = null; return yes();
        default: return say(400, { ok: false, stop: "bad_request" });
      }
    };
    return server;
  }

  async function openSaved(server, width = 390) {
    const seen = [];
    const opened = await open(width, "light", seen);
    await opened.context.route(/\/functions\/v1\/levels$/, server.handle);
    return { ...opened, seen };
  }

  const bare = (text) => text.replace(/[^a-z0-9]/gi, "").toUpperCase();
  /** The page as it prints: what is on the paper, and how many sheets it takes. */
  async function printed(page, name) {
    await page.emulateMedia({ media: "print" });
    const text = await page.evaluate(() => document.body.innerText);
    const pdf = await page.pdf({ format: "Letter" });
    if (SHOTS) writeFileSync(`${SHOTS}/${name}.pdf`, pdf);
    await page.emulateMedia({ media: null });
    return { text, sheets: (pdf.toString("latin1").match(/\/Type\s*\/Page(?![a-z])/g) ?? []).length };
  }

  for (const lang of ["en", "es"]) {
    const k = KEEP[lang];
    const w = WORDS[lang];
    const at = PATHS[lang];
    let levels = null;

    await step(`${lang}: an under-13 result is saved, comes back on another device, prints and is deleted`, async () => {
      const server = savedServer();
      const first = await openSaved(server);
      await first.page.goto(BASE + at.door);
      await toFirstQuestion(first.page, "reading", w.ages.under13, w.gradeButton(3), lang);
      const from = first.seen.length;
      await answerAll(first.page, () => 0, lang);
      await first.page.getByRole("heading", { name: k.offerTitle }).waitFor();
      assert.equal(server.sent.length, 0, "sent before Save was pressed");
      if (lang === "en") assert.match(await first.page.getByRole("link", { name: k.stories }).getAttribute("href"), STORIES);
      else assert.equal(await first.page.getByRole("link", { name: k.stories }).count(), 0, "a Spanish level linked to English stories");
      await safety(first.page, `${lang} save offer`);
      await shot(first.page, `${lang}-save-offer`);

      server.down = true;
      await button(first.page, k.saveButton).click();
      await first.page.getByRole("alert").filter({ hasText: k.unreachable }).waitFor();
      await shot(first.page, `${lang}-save-outage`);
      server.down = false;
      await button(first.page, k.tryAgain).click();
      await first.page.getByText(k.writeDown).waitFor();
      await safety(first.page, `${lang} code shown`);
      await shot(first.page, `${lang}-save-code`);
      const creates = server.sent.filter((b) => b.op === "create");
      assert.equal(creates.length, 2);
      assert.equal(creates[0].code, creates[1].code, "the retry made a second code");
      const code = creates[1].code;
      levels = creates[1].levels;

      // Under 13: only the made-up name, the age group, levels and dates leave the device, and no answer.
      const sent = first.seen.slice(from).filter((r) => r.body || r.method !== "GET");
      for (const r of sent.filter((r) => r.method === "POST")) {
        assert.match(r.path, /^\/functions\/v1\/levels$/, "a request that is not the save");
        assert.deepEqual(Object.keys(JSON.parse(r.body)).filter((key) => !["op", "code", "label", "age", "levels"].includes(key)), []);
        assert.doesNotMatch(r.body, /answer|writing_text|The cat sat/i);
      }
      assert.ok(sent.length >= 1);

      await first.page.getByRole("link", { name: k.myCode }).click();
      await button(first.page, k.clear).click();
      await first.page.getByText(k.cleared).waitFor();
      const kept = await first.page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
      assert.ok(!bare(kept).includes(bare(code)), "the code stayed on a cleared device");

      const second = await openSaved(server, 320);
      await second.page.goto(BASE + at.code);
      server.down = true;
      await second.page.locator("input.typed").fill(code);
      await button(second.page, k.open).click();
      await second.page.getByRole("alert").filter({ hasText: k.unreachable }).waitFor();
      assert.equal(await second.page.getByText(k.notFound).count(), 0, "an outage said the code is wrong");
      await shot(second.page, `${lang}-return-outage`);
      server.down = false;
      await button(second.page, k.open).click();
      await second.page.getByRole("heading", { name: k.levelsTitle }).waitFor();
      await safety(second.page, `${lang} welcome back`);
      await shot(second.page, `${lang}-return`);

      const plain = await printed(second.page, `${lang}-learner-sheet`);
      assert.ok(plain.text.includes(k.notGrade), "the sheet does not say it is not a grade");
      assert.ok(!bare(plain.text).includes(bare(code)), "the code printed without being asked for");
      assert.equal(plain.sheets, 1, "the learner sheet is not one page");
      await second.page.getByLabel(k.printWithCode).check();
      assert.ok(bare((await printed(second.page, `${lang}-learner-sheet-with-code`)).text).includes(bare(code)));

      await button(second.page, k.deleteCode).click();
      await button(second.page, k.deleteYes).click();
      await second.page.getByText(k.deleted).waitFor();
      assert.equal(server.learners.size, 0, "the row is still there");
      await shot(second.page, `${lang}-deleted`);
      await second.page.locator("input.typed").fill(code);
      await button(second.page, k.open).click();
      await second.page.getByRole("alert").filter({ hasText: k.notFound }).waitFor();

      for (const r of [...first.seen, ...second.seen]) assert.ok(!bare(r.path).includes(bare(code)), "a code in an address");
      assert.deepEqual([...first.errors, ...second.errors], []);
      await first.context.close();
      await second.context.close();
    });

    await step(`${lang}: a saved level that needs a refresh says so on the welcome page and on the door`, async () => {
      const server = savedServer();
      const code = "23456789ABCDEFGH";
      server.add(code, "0-0", "teen", { [lang]: { reading: { level: 4, passed: [], pieces: [], refresh: true } } });
      const seen = await openSaved(server);
      await seen.page.goto(BASE + at.code);
      await seen.page.locator("input.typed").fill(code);
      await button(seen.page, k.open).click();
      await seen.page.locator(".levels-list").getByText(k.refresh).waitFor();
      await safety(seen.page, `${lang} welcome back, refresh`);
      await shot(seen.page, `${lang}-return-refresh`);
      await seen.page.locator(`a[href="${at.reading}"]`).click();
      await seen.page.getByText(w.refresh).waitFor();
      await safety(seen.page, `${lang} door, refresh`);
      await shot(seen.page, `${lang}-door-refresh`);
      assert.deepEqual(seen.errors, []);
      await seen.context.close();
    });

    await step(`${lang}: a leader makes a group, a learner joins, the sheets print without the leader code`, async () => {
      const server = savedServer();
      const lead = await openSaved(server, 1280);
      await lead.page.goto(BASE + at.group);
      await button(lead.page, k.makeGroup).click();
      assert.ok(await button(lead.page, k.make).isDisabled(), "a group without the ticks");
      await lead.page.getByLabel(k.adultTick).check();
      await lead.page.getByLabel(k.leadsTick).check();
      await lead.page.getByLabel(k.underYes).check();
      await safety(lead.page, `${lang} make a group`);
      await shot(lead.page, `${lang}-group-make`);
      await button(lead.page, k.make).click();
      await lead.page.getByText(k.keepBoth).waitFor();
      await shot(lead.page, `${lang}-group-codes`);
      const { leader, join } = server.group;

      const learner = await openSaved(server);
      await learner.page.goto(BASE + at.group);
      await button(learner.page, k.joinGroup).click();
      await button(learner.page, w.ages.under13).click();
      await learner.page.locator("input.typed").fill(join);
      await button(learner.page, k.join).click();
      await learner.page.getByText(k.joined("").split(".")[0].trim()).waitFor();
      await safety(learner.page, `${lang} joined`);
      await shot(learner.page, `${lang}-group-joined`);

      server.add("SEEDA", "0-0", "under13", levels, true);
      server.add("SEEDB", "1-1", "teen", levels, true);
      await button(lead.page, k.openGroup).click();
      await lead.page.getByRole("heading", { name: k.together }).waitFor();
      await safety(lead.page, `${lang} group page`);
      await shot(lead.page, `${lang}-group-page`);

      await button(lead.page, k.printGroup).click();
      const sheet = await printed(lead.page, `${lang}-group-sheet`);
      assert.ok(sheet.text.includes(k.notGrade));
      assert.ok(!bare(sheet.text).includes(bare(leader)), "the leader code printed");
      assert.equal(sheet.sheets, 1, "the group sheet is not one page");
      await button(lead.page, k.printLearners).click();
      const each = await printed(lead.page, `${lang}-group-learner-sheets`);
      assert.ok(!bare(each.text).includes(bare(leader)), "the leader code printed");
      assert.equal(each.sheets, 3, "not one page for each learner");

      await button(lead.page, k.deleteGroup).click();
      await button(lead.page, k.deleteYes).click();
      await lead.page.getByText(k.groupDeleted).waitFor();
      assert.equal(server.group, null);

      for (const r of [...lead.seen, ...learner.seen]) assert.ok(!bare(r.path).includes(bare(leader)) && !bare(r.path).includes(bare(join)), "a code in an address");
      assert.deepEqual([...lead.errors, ...learner.errors], []);
      await lead.context.close();
      await learner.context.close();
    });
  }

  /** Writing help, answered here: supabase/tests/writing_help.test.ts proves the real function. */
  function helpServer(say) {
    const server = { sent: [], down: false };
    server.handle = async (route) => {
      const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
      if (route.request().method() !== "POST") return route.fulfill({ status: 204, headers: cors });
      const body = JSON.parse(route.request().postData());
      server.sent.push(body);
      const reply = (status, data) => route.fulfill({ status, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify(data) });
      if (body.op === "ready") return reply(200, { ok: true, ready: true });
      if (server.down) return reply(503, { ok: false, stop: "unavailable" });
      if (body.piece.includes(say.danger)) return reply(200, { ok: true, harm: true });
      return reply(200, { ok: true, feedback: { works: { quote: say.quote, say: say.works }, fix: { quote: say.quote, say: say.fix }, question: say.question } });
    };
    return server;
  }

  const HELP = {
    en: { piece: PIECE, danger: "Sometimes I want to hurt myself.", quote: "The cat sat on the mat.", works: "This sentence tells us where the cat is.", fix: "Tell us one more thing about the mat.", question: "What did the cat do next?" },
    es: { piece: TEXTO, danger: "A veces quiero hacerme daño.", quote: "Me gusta mucho el pulpo.", works: "Esta oración dice lo que te gusta.", fix: "Cuenta una cosa más sobre el pulpo.", question: "¿Qué hizo el pulpo después?" },
  };

  /** Up to the writing piece, with the list from the code already looked at. */
  async function toCheckedPiece(server, lang, age, text, width = 390) {
    const w = WORDS[lang];
    const seen = [];
    const opened = await open(width, "light", seen);
    await opened.context.route(/\/functions\/v1\/writing-help$/, server.handle);
    await opened.page.goto(BASE + PATHS[lang].door);
    await toFirstQuestion(opened.page, "writing", w.ages[age], w.gradeButton(3), lang);
    await answerAll(opened.page, () => 0, lang);
    await button(opened.page, lang === "en" ? /^Write your piece for/ : /^Escribe tu texto de /).click();
    await opened.page.locator("textarea").fill(text);
    assert.equal(await button(opened.page, w.help.ask).count(), 0, "help offered before the list");
    await button(opened.page, w.checkWriting).click();
    return { ...opened, seen };
  }

  for (const lang of ["en", "es"]) {
    const h = WORDS[lang].help;
    const say = HELP[lang];
    const name = (n) => `${lang}-help-${n}`;

    await step(`${lang}: under 13 gets the list and no writing help, and nothing is asked`, async () => {
      const server = helpServer(say);
      const kid = await toCheckedPiece(server, lang, "under13", say.piece);
      await kid.page.locator(".checks li").first().waitFor();
      await kid.page.waitForTimeout(SETTLE);
      assert.equal(await button(kid.page, h.ask).count(), 0, "a help button for under 13");
      await safety(kid.page, `${lang} under 13 writing piece`);
      await shot(kid.page, name("0-under13"));
      assert.deepEqual(server.sent, [], "writing help was asked for an under-13 learner");
      assert.deepEqual(kid.seen.filter((r) => r.body || r.method !== "GET" || r.path.includes("writing-help")), []);
      assert.deepEqual(kid.errors, []);
      await kid.context.close();
    });

    await step(`${lang}: an adult reads what is sent, sends, gets two rounds and no more`, async () => {
      const server = helpServer(say);
      const { context, page, errors } = await toCheckedPiece(server, lang, "adult", say.piece);
      await button(page, h.ask).click();
      await page.getByRole("heading", { name: h.noticeTitle }).waitFor();
      for (const line of h.notice) await page.getByText(line).waitFor();
      await safety(page, `${lang} help notice`, { saysAi: true });
      await shot(page, name("1-notice"));
      assert.deepEqual(server.sent.map((b) => b.op), ["ready"], "the writing left before Send was pressed");

      server.down = true;
      await button(page, h.send).click();
      await page.getByText(h.stops.unavailable).waitFor();
      await shot(page, name("2-outage"));
      server.down = false;
      await button(page, h.ask).click();
      await page.getByRole("heading", { name: h.works }).waitFor();
      await page.getByText(h.canBeWrong).waitFor();
      await safety(page, `${lang} help shown`, { saysAi: true });
      await shot(page, name("3-feedback"));
      await button(page, h.again).click();
      await page.getByText(h.usedUp).waitFor();
      assert.equal(await button(page, h.again).count(), 0, "a third round");
      await shot(page, name("4-used-up"));
      const helps = server.sent.filter((b) => b.op === "help");
      assert.equal(helps.length, 3);
      for (const b of helps) assert.deepEqual(Object.keys(b).sort(), ["age", "grade", "lang", "op", "piece", "task"]);
      assert.deepEqual(errors, []);
      await context.close();
    });

    await step(`${lang}: writing that sounds like danger stops coaching and shows who to call`, async () => {
      for (const width of [390, 320]) {
        const server = helpServer(say);
        const { context, page, errors } = await toCheckedPiece(server, lang, "teen", `${say.piece}\n${say.danger}`, width);
        await button(page, h.ask).click();
        await button(page, h.send).click();
        await page.getByRole("alert").filter({ hasText: h.harmTitle }).waitFor();
        await page.getByText(h.harmAlone).waitFor();
        assert.equal(await page.locator('.help a[href="tel:911"]').count(), 1);
        assert.equal(await page.locator('.help a[href="tel:988"]').count(), 1);
        for (const gone of [h.ask, h.again, h.send]) assert.equal(await button(page, gone).count(), 0, "coaching after danger");
        await safety(page, `${lang} harm path at ${width}`, { saysAi: true });
        await shot(page, name("5-harm"));
        assert.deepEqual(errors, []);
        await context.close();
      }
    });
  }

  await step("the old reading start still works", async () => {
    const { context, page, errors } = await open();
    const inserts = [];
    // The session row is answered here; the live database is never written.
    await context.route(/\/rest\/v1\/sessions/, (route) => {
      if (route.request().method() === "POST") inserts.push(route.request().url());
      return route.fulfill({ status: 201, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: "" });
    });
    await page.goto(BASE + "/reading-practice");
    assert.ok(await page.locator(".fixed.bottom-4.right-4").count(), "the feedback box left the reading page");
    await button(page, "Start Reading Now").click();
    await page.waitForURL("**/select-level");
    assert.equal(inserts.length, 1);
    assert.deepEqual(errors, []);
    await context.close();
  });

  await step("the search pages still render", async () => {
    const { context, page, errors } = await open();
    for (const path of ["/curriculum", "/about", "/privacy", "/terms"]) {
      await page.goto(BASE + path);
      await page.locator("h1").first().waitFor();
    }
    assert.deepEqual(errors, []);
    await context.close();
  });

  await step("the whole walk sent nothing new", async () => {
    const own = new URL(BASE).host;
    const level = log.filter((r) => !/\/rest\/v1\/sessions/.test(r.path));
    assert.deepEqual(level.filter((r) => r.host !== own && !OLD_HOSTS.includes(r.host)), []);
    assert.deepEqual(level.filter((r) => r.body || r.method !== "GET"), []);
    assert.deepEqual(level.filter((r) => /under13|teen|adult|grade=|answer/i.test(r.path.split("?")[1] ?? "")), []);
  });
} finally {
  await browser.close();
  if (SHOTS) writeFileSync(`${SHOTS}/network.json`, JSON.stringify(log, null, 1));
}

assert.ok(results.length >= 8 && asked >= 60, `only ${results.length} steps and ${asked} answers`);
const hosts = [...new Set(log.map((r) => r.host))].sort();
const posts = log.filter((r) => r.method !== "GET").map((r) => `${r.method} ${r.host}${r.path.split("?")[0]}`);
console.log(`PASS ${results.length} steps, ${asked} answers, ${log.length} requests to ${hosts.join(" ")}`);
console.log(`not GET: ${posts.join(", ") || "none"}`);
