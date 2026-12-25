// The `writing-help` function against a real database: who is refused before any model call, what a
// reply must be to be shown, and that money stops under $5 a month. The model is a stand-in.
import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { DAILY_CAP_MICRO, LIMITS, makeHandler, MODEL } from "../functions/writing-help/handler.ts";
import { readCoach } from "../functions/writing-help/coach.ts";
import { makeCode } from "../functions/_shared/levels-shape.mjs";
import { sha256 } from "../functions/_shared/levels-codes.ts";
import { call, db, lv } from "./levels_db.ts";

type Json = Record<string, any>; // deno-lint-ignore no-explicit-any
const ORIGIN = "https://levels.time-2-read.com";
const PIECE = "My grandma cooks on Sunday. The kitchen smell like onions and I feel safe there.";
const GOOD = {
  works: { quote: "The kitchen smell like onions", say: "A smell puts the reader in the room." },
  fix: { quote: "I feel safe there", say: "Show what happens that makes you feel this way." },
  question: "What does your grandma say while she cooks?",
};
const USAGE = { prompt_tokens: 400, completion_tokens: 200 };

interface Opts {
  harm?: unknown;
  coach?: unknown;
  status?: number;
  usage?: unknown;
  broken?: string[];
  noKey?: boolean;
  limits?: typeof LIMITS;
}

async function server(o: Opts = {}) {
  const pg = await db();
  const sent: Json[] = [];
  const said = (v: unknown) => (typeof v === "string" || v === undefined ? v : JSON.stringify(v));
  const handler = makeHandler({
    env: (k) =>
      k === "SUPABASE_ANON_KEY"
        ? "anon-key"
        : o.noKey
          ? undefined
          : k === "CLOUDFLARE_ACCOUNT_ID" ? "acct" : k === "CLOUDFLARE_WORKERS_AI_TOKEN" ? "tok" : undefined,
    db: {
      rpc: async (fn, args) => {
        if (o.broken?.includes(fn)) return { data: null, error: { message: "down" } };
        return { data: await call(pg, fn, args), error: null };
      },
    },
    getUserId: async () => null,
    fetch: (async (url: string, init: RequestInit) => {
      const body = JSON.parse(init.body as string);
      sent.push({ url, ...body });
      const harm = body.messages[0].content.includes('"danger"');
      const content = said(harm ? ("harm" in o ? o.harm : { danger: false }) : ("coach" in o ? o.coach : GOOD));
      return Response.json(
        { choices: [{ message: { content } }], usage: "usage" in o ? o.usage : USAGE },
        { status: o.status ?? 200 },
      );
    }) as typeof fetch,
  }, o.limits ?? LIMITS);
  const post = async (body: unknown, headers: Json = {}) => {
    const res = await handler(new Request("http://x/writing-help", {
      method: "POST",
      headers: { origin: ORIGIN, authorization: "Bearer anon-key", "cf-connecting-ip": "10.0.0.1", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }));
    return { status: res.status, body: await res.json() as Json };
  };
  const spent = async () => Number(((await pg.query("SELECT COALESCE(sum(micro_usd), 0) AS n FROM writing_spend")).rows[0] as Json).n);
  /** A saved learner, written straight into the database. */
  const saved = async (age: string, extra: Json = {}) => {
    const code = makeCode("learner");
    await call(pg, "levels_create", { p_code_hash: await sha256(code), p_label: "3-7", p_age: age, p_levels: { en: { reading: lv(8, [8]) } }, ...extra });
    return code;
  };
  return { pg, post, sent, spent, saved };
}

const ask = (more: Json = {}) => ({ op: "help", age: "teen", lang: "en", grade: 7, task: "Write about a place you know.", piece: PIECE, ...more });

Deno.test("13 and over gets feedback on their own words, from one Workers AI model, harm read first", async () => {
  const { post, sent, spent } = await server();
  assertEquals((await post(ask())).body, { ok: true, feedback: GOOD });
  assertEquals(sent.length, 2);
  assert(sent[0].messages[0].content.includes('"danger"'), "the harm read did not go first");
  for (const call of sent) {
    assertEquals(call.model, MODEL);
    assertEquals(call.url, "https://api.cloudflare.com/client/v4/accounts/acct/ai/v1/chat/completions");
  }
  // The coach thinks harder than the danger read: at low effort it named rules the writing followed.
  assertEquals([sent[0].reasoning_effort, sent[1].reasoning_effort], ["low", "medium"]);
  // Both calls settled at what they really used: 400 x 0.35 + 200 x 0.75 = 290 each.
  assertEquals(await spent(), 580);
});

Deno.test("under 13 and a missing or made-up age are refused before any database write or model call", async () => {
  const { post, sent, pg } = await server();
  for (const age of ["under13", undefined, null, "", "13", "Teen", ["adult"], { teen: true }]) {
    const r = await post(ask({ age }));
    assertEquals([r.status, r.body], [200, { ok: false, stop: "age" }], JSON.stringify(age));
  }
  assertEquals(sent.length, 0);
  assertEquals((await pg.query("SELECT * FROM writing_spend")).rows.length, 0);
});

Deno.test("a saved profile under 13 is refused whatever age the request claims", async () => {
  const { post, sent, saved } = await server();
  const child = await saved("under13");
  for (const age of ["teen", "adult"]) {
    const r = await post(ask({ age, code: child }));
    assertEquals([r.status, r.body], [200, { ok: false, stop: "age" }], age);
  }
  assertEquals((await post(ask({ code: makeCode("learner") }))).body, { ok: false, stop: "not_found" });
  assertEquals((await post(ask({ code: makeCode("group") }))).body, { ok: false, stop: "bad_request" });
  assertEquals(sent.length, 0);
});

Deno.test("if the saved profile cannot be read, nothing is sent", async () => {
  const { post, sent, saved } = await server({ broken: ["levels_writing_who"] });
  const r = await post(ask({ code: await saved("adult") }));
  assertEquals([r.status, r.body.stop], [503, "unavailable"]);
  assertEquals(sent.length, 0);
});

Deno.test("danger: coaching never starts and the page is told to show help lines", async () => {
  const { post, sent } = await server({ harm: { danger: true } });
  assertEquals((await post(ask())).body, { ok: true, harm: true });
  assertEquals(sent.length, 1);
});

Deno.test("a harm read that fails or cannot be understood shows no coaching", async () => {
  for (const o of [{ harm: "no danger" }, { harm: { danger: "false" } }, { harm: { danger: false, note: "x" } }, { harm: undefined }, { status: 500 }, { noKey: true }]) {
    const { post, sent } = await server(o);
    const r = await post(ask());
    assertEquals([r.status, r.body], [503, { ok: false, stop: "unavailable" }], JSON.stringify(o));
    assert(sent.length <= 1, "the coach was asked anyway");
  }
});

Deno.test("ready is false without both secrets", async () => {
  const on = await server();
  assertEquals((await on.post({ op: "ready" })).body, { ok: true, ready: true });
  const off = await server({ noKey: true });
  assertEquals((await off.post({ op: "ready" })).body, { ok: true, ready: false });
});

Deno.test("a rewrite, a score or a made-up quote is never shown", async () => {
  const bad = [
    { ...GOOD, fix: { quote: "I feel safe there", say: "Try this: The kitchen smells of onions and that is where I feel most safe." } },
    { ...GOOD, fix: { quote: "I feel safe there", say: "The kitchen smells like onions and I feel safe there." } },
    { ...GOOD, fix: { quote: "I feel safe there", say: "Write 'it is the safest room in the house' instead." } },
    { ...GOOD, works: { quote: "The kitchen smells like onions", say: "Good smell." } },
    { ...GOOD, works: { quote: "The kitchen smell like onions", say: "This is 8/10 writing." } },
    { ...GOOD, grade: "B" },
    "Here is a better version of your story.",
  ];
  for (const coach of bad) {
    const { post } = await server({ coach });
    assertEquals((await post(ask())).body, { ok: true, feedback: null }, JSON.stringify(coach));
  }
  const nothing = await server({ coach: { nothing: true } });
  assertEquals((await nothing.post(ask())).body, { ok: true, nothing: true });
  assertEquals(readCoach(JSON.stringify(GOOD), PIECE).kind, "feedback");
});

Deno.test("money: the daily cap times 31 is under $5, and at the cap no model is called", async () => {
  assert(DAILY_CAP_MICRO * 31 < 5_000_000);
  const { post, sent, spent, pg } = await server();
  await call(pg, "writing_spend_add", { p_micro: DAILY_CAP_MICRO - 100 });
  assertEquals((await post(ask())).body, { ok: false, stop: "budget" });
  assertEquals(sent.length, 0);
  assertEquals(await spent(), DAILY_CAP_MICRO - 100);
});

Deno.test("money: many long pieces never pass the cap, and a call with no usage keeps its whole reserve", async () => {
  const limits = { ...LIMITS, requests: { hour: 1000, day: 1000 }, help: { code: 999, group: 999, address: 999, addressAll: 999 } };
  const { post, sent, spent } = await server({ usage: undefined, limits });
  let stopped = 0;
  for (let i = 0; i < 200 && stopped < 3; i++) if ((await post(ask({ piece: "a long piece ".repeat(300) }))).body.stop === "budget") stopped++;
  assertEquals(stopped, 3, "the cap never stopped it");
  const total = await spent();
  assert(total <= DAILY_CAP_MICRO, `spent ${total}`);
  // Nothing was given back, so what is recorded is at least the worst case of every call made.
  assert(total >= sent.length * 700 * 0.75, `only ${total} kept for ${sent.length} calls`);
});

Deno.test("money: if the spend cannot be recorded, no model is called", async () => {
  const { post, sent } = await server({ broken: ["writing_spend_add"] });
  assertEquals((await post(ask())).body, { ok: false, stop: "unavailable" });
  assertEquals(sent.length, 0);
});

Deno.test("two rounds a piece for a saved learner; a round with no help is given back", async () => {
  const good = await server();
  const code = await good.saved("adult");
  const one = ask({ code });
  assert((await good.post(one)).body.feedback);
  assert((await good.post(one)).body.feedback);
  assertEquals((await good.post(one)).body, { ok: false, stop: "rounds" });
  assert((await good.post(ask({ code, task: "Another task." }))).body.feedback);

  const down = await server({ status: 500 });
  const mine = await down.saved("adult");
  for (let i = 0; i < 4; i++) assertEquals((await down.post(ask({ code: mine }))).body.stop, "unavailable", `try ${i}`);
});

Deno.test("daily limits: 10 a code, and 30 an address without a group", async () => {
  const { post, saved } = await server();
  const code = await saved("teen");
  for (let i = 0; i < LIMITS.help.code; i++) assert((await post(ask({ code, task: `task ${i}` }))).body.feedback, `code ${i}`);
  assertEquals((await post(ask({ code, task: "one more" }))).body, { ok: false, stop: "too_many" });
  const open = await server();
  for (let i = 0; i < LIMITS.help.address; i++) assert((await open.post(ask())).body.feedback, `address ${i}`);
  assertEquals((await open.post(ask())).body, { ok: false, stop: "too_many" });
});

Deno.test("strangers, extra fields, huge and short pieces are refused before the model", async () => {
  const { post, sent } = await server();
  assertEquals((await post(ask(), { origin: "https://evil.example" })).status, 403);
  assertEquals((await post(ask(), { authorization: "Bearer nope" })).status, 401);
  for (const body of [ask({ model: "gpt" }), ask({ grade: 14 }), ask({ lang: "fr" }), ask({ piece: "short" }), ask({ piece: "x".repeat(4001) }), ask({ task: "" }), "{", { op: "run" }]) {
    assertEquals((await post(body)).body, { ok: false, stop: "bad_request" }, JSON.stringify(body).slice(0, 80));
  }
  assertEquals(sent.length, 0);
});

Deno.test("the learner's writing and code are never stored or logged", async () => {
  const logged: string[] = [];
  const was = console.error;
  console.error = (...a: unknown[]) => logged.push(a.join(" "));
  try {
    for (const o of [{}, { status: 500 }, { coach: "junk" }]) {
      const { post, saved, pg } = await server(o);
      const code = await saved("adult");
      await post(ask({ code }));
      for (const table of ["writing_spend", "rate_limit_hits", "levels_learners"]) {
        const rows = JSON.stringify((await pg.query(`SELECT * FROM ${table}`)).rows);
        assert(!rows.includes("grandma") && !rows.includes(code), `${table} holds the writing or the code`);
      }
      assert(!logged.join(" ").includes("grandma") && !logged.join(" ").includes(code), "logged");
    }
  } finally {
    console.error = was;
  }
});

Deno.test("the money and profile functions are closed to the public key", async () => {
  const pg = await db();
  await pg.exec("SET ROLE anon");
  for (const sql of [
    "SELECT * FROM writing_spend",
    "INSERT INTO writing_spend VALUES (current_date, -999999999)",
    "SELECT writing_spend_add(-999999999)",
    "SELECT levels_writing_who('x')",
  ]) {
    let ran = false;
    try {
      const r = await pg.query(sql);
      ran = r.rows.length > 0 || (r.affectedRows ?? 0) > 0;
    } catch { /* refused */ }
    assert(!ran, sql);
  }
});

Deno.test("a subject's refresh flag survives a save that does not mention it", async () => {
  const pg = await db();
  const hash = "a".repeat(64);
  await call(pg, "levels_create", { p_code_hash: hash, p_label: "3-7", p_age: "adult", p_levels: { en: { math: { ...lv(5, [5]), refresh: true } } } });
  await call(pg, "levels_save", { p_code_hash: hash, p_levels: { en: { math: lv(5, [5]) } } });
  const row = async () => ((await pg.query("SELECT levels FROM levels_learners")).rows[0] as Json).levels.en.math;
  assertEquals((await row()).refresh, true);
  await call(pg, "levels_save", { p_code_hash: hash, p_levels: { en: { math: { ...lv(5, [5]), refresh: false } } } });
  assertEquals((await row()).refresh, false);
});

Deno.test("the days a Level Check went badly are kept until the newer save answers them", async () => {
  const pg = await db();
  const hash = "b".repeat(64);
  const row = async () => (await pg.query<{ levels: { en: { math: Record<string, unknown> } } }>("SELECT levels FROM levels_learners")).rows[0].levels.en.math.missed;
  const missed = { grade: 6, days: ["2026-12-24"] };
  await call(pg, "levels_create", { p_code_hash: hash, p_label: "3-7", p_age: "adult", p_levels: { en: { math: { ...lv(5, [5]), missed } } } });
  await call(pg, "levels_save", { p_code_hash: hash, p_levels: { en: { math: lv(5, [5]) } } });
  assertEquals(await row(), missed);
  await call(pg, "levels_save", { p_code_hash: hash, p_levels: { en: { math: { ...lv(5, [5]), missed: { grade: 6, days: [] } } } } });
  assertEquals(await row(), { grade: 6, days: [] });
});
