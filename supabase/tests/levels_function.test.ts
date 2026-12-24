// The `levels` function end to end against a real database: every caller is treated as lying.
import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { LIMITS, makeHandler } from "../functions/levels/handler.ts";
import { makeCode } from "../functions/_shared/levels-shape.mjs";
import { call, count, db, lv } from "./levels_db.ts";

type Json = Record<string, any>; // deno-lint-ignore no-explicit-any
const ORIGIN = "https://levels.time-2-read.com";

async function server(broken: string[] = []) {
  const pg = await db();
  const asked: string[] = [];
  const handler = makeHandler({
    env: (k) => (k === "SUPABASE_ANON_KEY" ? "anon-key" : undefined),
    db: {
      rpc: async (fn, args) => {
        asked.push(fn);
        if (broken.includes(fn)) return { data: null, error: { message: "down" } };
        return { data: await call(pg, fn, args), error: null };
      },
    },
    getUserId: async () => null,
  });
  const post = async (body: unknown, headers: Json = {}) => {
    const res = await handler(new Request("http://x/levels", {
      method: "POST",
      headers: { origin: ORIGIN, authorization: "Bearer anon-key", "cf-connecting-ip": "10.0.0.1", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }));
    return { status: res.status, body: await res.json() as Json };
  };
  return { pg, post, asked };
}

const learner = (code = makeCode("learner")) => ({ op: "create", code, label: "3-7", age: "under13", levels: { en: { reading: lv(2, [2]) } } });

Deno.test("save, come back with the code as typed, delete: the row is gone", async () => {
  const { pg, post } = await server();
  const first = learner();
  assertEquals((await post(first)).body, { ok: true });
  assertEquals((await post(first)).body, { ok: true }); // a retry after a lost reply
  assertEquals(await count(pg, "levels_learners"), 1);
  const typed = ` ${first.code.slice(0, 4)}-${first.code.slice(4, 8).toLowerCase()} ${first.code.slice(8)} `;
  const back = (await post({ op: "load", code: typed })).body;
  assertEquals([back.ok, back.learner.label, back.learner.age, back.learner.levels.en.reading.level], [true, "3-7", "under13", 2]);
  const stored = (await pg.query("SELECT * FROM levels_learners")).rows as Json[];
  assert(!JSON.stringify(stored).includes(first.code), "the code itself is stored");
  assertEquals((await post({ op: "delete", code: first.code })).body, { ok: true });
  assertEquals(await count(pg, "levels_learners"), 0);
  assertEquals((await post({ op: "load", code: first.code })).body, { ok: false, stop: "not_found" });
  assertEquals((await post({ op: "save", code: first.code, levels: {} })).body, { ok: false, stop: "not_found" });
  assertEquals(await count(pg, "levels_learners"), 0);
});

Deno.test("guessing is stopped: 30 wrong codes an hour from one address, right codes do not count", async () => {
  const { post, asked } = await server();
  const mine = learner();
  await post(mine);
  for (let i = 0; i < 40; i++) assertEquals((await post({ op: "load", code: mine.code })).status, 200, `right code ${i}`);
  for (let i = 0; i < LIMITS.wrong.hour; i++) assertEquals((await post({ op: "load", code: makeCode("learner") })).body.stop, "not_found", `wrong ${i}`);
  const before = asked.filter((f) => f === "levels_load").length;
  const blocked = await post({ op: "load", code: makeCode("learner") });
  assertEquals([blocked.status, blocked.body.stop], [429, "too_many"]);
  assertEquals((await post({ op: "load", code: mine.code })).status, 429);
  assertEquals((await post({ op: "group_view", leader: makeCode("leader") })).status, 429);
  assertEquals(asked.filter((f) => f === "levels_load").length, before, "a blocked address was still looked up");
  assertEquals((await post({ op: "load", code: mine.code }, { "cf-connecting-ip": "10.0.0.2" })).status, 200);
});

Deno.test("one code is limited however many addresses ask", async () => {
  const { post } = await server();
  const mine = learner();
  await post(mine);
  for (let i = 0; i < LIMITS.perCode.learner; i++) assertEquals((await post({ op: "load", code: mine.code }, { "cf-connecting-ip": `10.1.${i}.1` })).status, 200);
  assertEquals((await post({ op: "load", code: mine.code }, { "cf-connecting-ip": "10.2.0.1" })).status, 429);
});

Deno.test("when the counter cannot be read nothing is looked up, and it never says 'not found'", async () => {
  for (const broken of ["rate_limit_hit", "levels_load"]) {
    const { post, asked } = await server([broken]);
    const res = await post({ op: "load", code: makeCode("learner") });
    assertEquals([res.status, res.body], [503, { ok: false, stop: "unavailable" }], broken);
    if (broken === "rate_limit_hit") assert(!asked.includes("levels_load"));
  }
});

Deno.test("a lying caller is refused: other site, no key, bad or extra fields, levels out of range", async () => {
  const { pg, post } = await server();
  assertEquals((await post(learner(), { origin: "https://evil.example" })).status, 403);
  assertEquals((await post(learner(), { authorization: "Bearer nope" })).status, 401);
  const bad: Json[] = [
    { ...learner(), levels: { en: { reading: lv(14) } } },
    { ...learner(), levels: { en: { reading: lv(-1) } } },
    { ...learner(), levels: { en: { reading: { ...lv(1), answers: ["x"] } } } },
    { ...learner(), levels: { en: { reading: lv(1, [99]) } } },
    { ...learner(), name: "Sam" },
    { ...learner(), age: "child" },
    { ...learner(), label: "Sam Smith" },
    { ...learner(), label: "99-99" },
    { ...learner(), code: "ABCD" },
    { op: "group_create", leader: makeCode("leader"), join: makeCode("join"), adult: false, leads: true, permission: true },
    { op: "group_create", leader: makeCode("leader"), join: makeCode("join"), adult: true, permission: true },
    { op: "group_join", join: makeCode("leader"), code: makeCode("learner"), label: "0-0", age: "adult", levels: {} },
    { op: "group_remove", leader: makeCode("leader"), learner: "1 or 1=1" },
    { op: "drop" },
    { op: "toString" },
  ];
  for (const body of bad) assertEquals((await post(body)).body, { ok: false, stop: "bad_request" }, JSON.stringify(body));
  assertEquals((await post("{")).status, 400);
  assertEquals((await post(`{"op":"load","code":"${"A".repeat(9000)}"}`)).status, 400);
  assertEquals(await count(pg, "levels_learners"), 0);
  assertEquals(await count(pg, "levels_groups"), 0);
});

Deno.test("a group: create, join, view, new code, delete", async () => {
  const { pg, post } = await server();
  const leader = makeCode("leader"), join = makeCode("join"), code = makeCode("learner");
  assertEquals((await post({ op: "group_create", leader, join, adult: true, leads: true, permission: false })).body, { ok: true });
  const child = { op: "group_join", join, code, label: "1-1", age: "under13", levels: {} };
  assertEquals((await post(child)).body, { ok: false, stop: "permission_needed" });
  assertEquals((await post({ op: "group_permission", leader, permission: true })).body, { ok: true });
  assertEquals((await post(child)).body.learner.group, true);
  assertEquals((await post({ op: "group_view", leader: join + "2345" })).body.stop, "not_found");
  const view = (await post({ op: "group_view", leader })).body.group;
  const next = makeCode("learner");
  assertEquals((await post({ op: "group_new_code", leader, learner: view.learners[0].id, code: next })).body, { ok: true });
  assertEquals((await post({ op: "load", code })).body.stop, "not_found");
  assertEquals((await post({ op: "load", code: next })).body.ok, true);
  const fresh = makeCode("join");
  assertEquals((await post({ op: "group_new_join", leader: makeCode("leader"), join: fresh })).body, { ok: false, stop: "not_found" });
  assertEquals((await post({ op: "group_new_join", leader, join: fresh })).body, { ok: true });
  const late = { op: "group_join", code: makeCode("learner"), label: "2-3", age: "adult", levels: {} };
  assertEquals((await post({ ...late, join })).body, { ok: false, stop: "not_found" });
  assertEquals((await post({ ...late, join: fresh })).body.ok, true);
  assertEquals((await post({ op: "group_delete", leader })).body, { ok: true });
  assertEquals(await count(pg, "levels_learners"), 0);
  assertEquals(await count(pg, "levels_groups"), 0);
});

Deno.test("no code reaches the log, even when the database fails", async () => {
  const lines: string[] = [];
  const real = console.error;
  console.error = (...a: unknown[]) => void lines.push(a.join(" "));
  try {
    const { post } = await server(["levels_create"]);
    const body = learner();
    assertEquals((await post(body)).status, 503);
    assertEquals(lines.length, 1);
    assert(!lines[0].includes(body.code) && !lines[0].includes(body.label), lines[0]);
  } finally {
    console.error = real;
  }
});
