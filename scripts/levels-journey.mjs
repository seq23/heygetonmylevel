// A real browser walks the front door, all three level doors and the old reading start, and keeps a
// log of every network request. Run against a built site: `vite preview`, then
//   BASE=http://localhost:4173 node scripts/levels-journey.mjs
// PLAYWRIGHT_PATH points at playwright when it is not installed in this repo. SHOTS=dir saves captures.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";

const { chromium } = await import(process.env.PLAYWRIGHT_PATH ?? "playwright");
const BASE = process.env.BASE ?? "http://localhost:4173";
const SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
/** Outside hosts every page of the site already loaded before these screens existed. */
const OLD_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "static.cloudflareinsights.com", "cloudflareinsights.com"];
const SETTLE = 430;
const NOT_A_GRADE = "not a school grade or an official test score";

const browser = await chromium.launch();
const log = [];
let asked = 0;

async function open(width = 390, scheme = "light") {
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
    log.push({ method: r.method(), host: url.host, path: url.pathname + url.search, type: r.resourceType(), body: r.postData() });
  });
  return { context, page, errors };
}

/** Rules for every screen of the front door and the level doors. */
async function safety(page, where) {
  const found = await page.evaluate(() => {
    const root = document.querySelector(".lv");
    const controls = [...root.querySelectorAll("a, button, input, textarea, label.tick")]
      .filter((el) => el.type !== "checkbox" && el.getClientRects().length);
    return {
      small: controls.map((el) => [el.textContent.trim().slice(0, 30), el.getBoundingClientRect()])
        .filter(([, r]) => r.width < 44 || r.height < 44).map(([t, r]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
      wide: document.documentElement.scrollWidth - window.innerWidth,
      outside: [...root.querySelectorAll('a[href^="http"]')].map((a) => a.href),
      bubble: document.querySelectorAll(".fixed.bottom-4.right-4").length,
      text: root.innerText,
    };
  });
  assert.deepEqual(found.small, [], `${where}: tap targets under 44px`);
  assert.ok(found.wide <= 0, `${where}: scrolls sideways by ${found.wide}px`);
  assert.equal(found.bubble, 0, `${where}: the feedback box is on a children's screen`);
  assert.ok(found.text.length > 40, `${where}: blank screen`);
  if (new URL(page.url()).pathname.startsWith("/levels/")) {
    assert.deepEqual(found.outside, [], `${where}: outside link on a level screen`);
    assert.doesNotMatch(found.text, /\bAI\b/, `${where}: AI on a level screen`);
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
async function answerAll(page, pickAt = () => 0) {
  let n = 0;
  while (await page.locator(".opt").count()) {
    assert.ok(n < 80, "the questions never ended");
    const choices = page.locator(".opt");
    await tap(page, choices.nth(pickAt(n) % (await choices.count())));
    const next = button(page, "Next");
    if (await next.count()) await next.click();
    n += 1;
  }
  asked += n;
  return n;
}

async function toFirstQuestion(page, subject, age = "Under 13", grade = "3rd") {
  await page.locator(`a[href="/levels/${subject}"]`).click();
  await page.getByRole("heading", { name: "Who is learning?" }).waitFor();
  assert.equal(await page.locator(".opt").count(), 0, "a question before the age step");
  await page.waitForLoadState("networkidle");
  const from = log.length;
  await button(page, age).click();
  await button(page, "Find your level").click();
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

try {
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
console.log(`PASS ${results.length} steps, ${asked} answers, ${log.length} requests to ${hosts.join(" ")}`);
