// Audit row heygetonmylevel #13: knowing a session id must not be enough to change, add to or
// delete that session's data. Replays every migration on a real Postgres (PGlite) with Supabase's
// roles and default grants, then calls as the browser does (role anon).
import { PGlite } from "npm:@electric-sql/pglite@0.2.17";
import { assert, assertEquals, assertRejects } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { makeSessionSecret } from "../../src/lib/sessionSecret.ts";

const DIR = new URL("../migrations/", import.meta.url);
// Only creates pg_cron/pg_net extensions, which PGlite does not ship.
const SKIP = new Set(["20260410034342_0ec15784-6023-41be-84c3-655d0dd26317.sql"]);
const files = [...Deno.readDirSync(DIR)].map((e) => e.name).filter((f) => f.endsWith(".sql")).sort();

const SUPABASE_ROLES = `
  CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
  CREATE ROLE stranger NOLOGIN;
  GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role, stranger;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;`;

async function db() {
  const pg = new PGlite();
  await pg.exec(SUPABASE_ROLES);
  for (const f of files) if (!SKIP.has(f)) await pg.exec(Deno.readTextFileSync(new URL(f, DIR)));
  return pg;
}
async function asAnon<T>(pg: PGlite, fn: () => Promise<T>): Promise<T> {
  await pg.exec("SET ROLE anon");
  try { return await fn(); } finally { await pg.exec("RESET ROLE"); }
}
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (s: string) => hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
const newSecret = () => hex(crypto.getRandomValues(new Uint8Array(32)));

// Exactly what the browser's createSession does: the real client function makes the secret and hash.
async function start(pg: PGlite) {
  const id = crypto.randomUUID(), { secret, hash } = await makeSessionSecret();
  await asAnon(pg, () => pg.query("INSERT INTO sessions (id, secret_hash) VALUES ($1, $2)", [id, hash]));
  return { id, secret };
}
const code = (e: unknown) => (e as { code?: string }).code;
const exists = async (pg: PGlite, id: string) => (await pg.query("SELECT 1 FROM sessions WHERE id = $1", [id])).rows.length === 1;
const level = async (pg: PGlite, id: string) => (await pg.query<{ l: number | null }>("SELECT selected_reading_level AS l FROM sessions WHERE id = $1", [id])).rows[0]?.l;
const rpc = (pg: PGlite, sql: string, args: unknown[]) => asAnon(pg, () => pg.query(sql, args));
const upd = (pg: PGlite, id: string, secret: unknown, lvl: number | null = 5, end = false) =>
  rpc(pg, "SELECT update_session($1, $2, $3, NULL, $4)", [id, secret, lvl, end]);
const del = (pg: PGlite, id: string, secret: unknown) => rpc(pg, "SELECT delete_session_data($1, $2)", [id, secret]);
async function question(pg: PGlite, sessionId: string) {
  const p = (await pg.query<{ id: string }>("INSERT INTO passages (session_id, text, fk_grade_level) VALUES ($1, 't', 3) RETURNING id", [sessionId])).rows[0].id;
  return (await pg.query<{ id: string }>("INSERT INTO questions (passage_id, text, question_type, correct_answer, explanation) VALUES ($1, 'q', 'x', 'a', 'e') RETURNING id", [p])).rows[0].id;
}
const addResp = (pg: PGlite, id: string, secret: unknown, q: string) =>
  rpc(pg, "SELECT add_response($1, $2, $3, 'a', true)", [id, secret, q]);

Deno.test("the migration is in the replay (the test reads the real files)", () => {
  assert(files.includes("20261223120000_session_secret.sql"));
});

Deno.test("right secret works: update, record an answer, end, delete everything", async () => {
  const pg = await db();
  const { id, secret } = await start(pg);
  await upd(pg, id, secret, 7);
  assertEquals(await level(pg, id), 7);
  const q = await question(pg, id);
  await addResp(pg, id, secret, q);
  assertEquals((await pg.query("SELECT 1 FROM responses WHERE session_id = $1", [id])).rows.length, 1);
  await upd(pg, id, secret, null, true);
  await del(pg, id, secret);
  assertEquals(await exists(pg, id), false);
  assertEquals((await pg.query("SELECT 1 FROM passages WHERE session_id = $1", [id])).rows.length, 0);
});

Deno.test("a held id with no, wrong, short or borrowed secret changes, adds and deletes nothing", async () => {
  const pg = await db();
  const victim = await start(pg), other = await start(pg);
  const q = await question(pg, victim.id);
  const hash = await sha(victim.secret);
  const bad: unknown[] = [null, "", "x", victim.secret.slice(0, 31), victim.secret + "0", other.secret, hash, victim.secret.toUpperCase()];
  for (const b of bad) {
    for (const call of [() => upd(pg, victim.id, b), () => del(pg, victim.id, b), () => addResp(pg, victim.id, b, q)]) {
      assertEquals(code(await assertRejects(call)), "42501", `secret ${String(b).slice(0, 12)}`);
    }
  }
  assertEquals(await level(pg, victim.id), null);
  assertEquals(await exists(pg, victim.id), true);
  assertEquals((await pg.query("SELECT 1 FROM responses WHERE session_id = $1", [victim.id])).rows.length, 0);
});

const addPassage = (pg: PGlite, id: string, secret: unknown, pid = crypto.randomUUID()) =>
  rpc(pg, "SELECT add_passage($1, $2, $3, 'text', 4, NULL)", [id, secret, pid]);
const addQs = (pg: PGlite, id: string, secret: unknown, pid: string, qs: unknown = [{ id: crypto.randomUUID(), text: "q", question_type: "x", correct_answer: "a", explanation: "e" }]) =>
  rpc(pg, "SELECT add_questions($1, $2, $3, $4::jsonb)", [id, secret, pid, JSON.stringify(qs)]);
const count = async (pg: PGlite, table: string) => (await pg.query<{ n: number }>(`SELECT count(*)::int AS n FROM ${table}`)).rows[0].n;

Deno.test("add_passage and add_questions: the right secret stores them; a wrong or missing one stores nothing", async () => {
  const pg = await db();
  const { id, secret } = await start(pg), stranger = await start(pg);
  const pid = crypto.randomUUID();
  await addPassage(pg, id, secret, pid);
  await addQs(pg, id, secret, pid);
  assertEquals([await count(pg, "passages"), await count(pg, "questions")], [1, 1]);
  for (const b of [null, "", "x", stranger.secret]) {
    assertEquals(code(await assertRejects(() => addPassage(pg, id, b))), "42501");
    assertEquals(code(await assertRejects(() => addQs(pg, id, b, pid))), "42501");
  }
  assertEquals([await count(pg, "passages"), await count(pg, "questions")], [1, 1]);
});

Deno.test("add_questions cannot attach to another session's passage, and a passage id cannot overwrite a row", async () => {
  const pg = await db();
  const a = await start(pg), b = await start(pg);
  const pa = crypto.randomUUID();
  await addPassage(pg, a.id, a.secret, pa);
  // b holds its own valid secret but names a's passage: nothing is added to a's passage
  await addQs(pg, b.id, b.secret, pa);
  assertEquals(await count(pg, "questions"), 0);
  // b reusing a's passage id is refused by the primary key, and a's passage is untouched
  await assertRejects(() => addPassage(pg, b.id, b.secret, pa));
  assertEquals((await pg.query<{ s: string }>("SELECT session_id AS s FROM passages WHERE id = $1", [pa])).rows[0].s, a.id);
  // too many questions are refused
  await assertRejects(() => addQs(pg, a.id, a.secret, pa, Array.from({ length: 51 }, () => ({ id: crypto.randomUUID(), text: "q", question_type: "x", correct_answer: "a", explanation: "e" }))));
  assertEquals(await count(pg, "questions"), 0);
});

Deno.test("an id that does not exist is refused the same way (it does not say which ids exist)", async () => {
  const pg = await db();
  const ghost = crypto.randomUUID();
  assertEquals(code(await assertRejects(() => upd(pg, ghost, newSecret()))), "42501");
  assertEquals(code(await assertRejects(() => del(pg, ghost, newSecret()))), "42501");
});

Deno.test("a session from before this change (no stored hash) cannot be changed or deleted by anyone holding its id", async () => {
  const pg = await db();
  const id = crypto.randomUUID();
  await pg.query("INSERT INTO sessions (id) VALUES ($1)", [id]); // as an old browser did
  for (const s of [null, "", newSecret(), await sha("")]) {
    assertEquals(code(await assertRejects(() => upd(pg, id, s))), "42501");
    assertEquals(code(await assertRejects(() => del(pg, id, s))), "42501");
  }
  assertEquals(await exists(pg, id), true);
});

Deno.test("a session cannot be started without a proper hash, or already ended", async () => {
  const pg = await db();
  for (const [sql, args] of [
    ["INSERT INTO sessions (id) VALUES ($1)", [crypto.randomUUID()]],
    ["INSERT INTO sessions (id, secret_hash) VALUES ($1, 'abc')", [crypto.randomUUID()]],
    ["INSERT INTO sessions (id, secret_hash) VALUES ($1, $2)", [crypto.randomUUID(), "G".repeat(64)]],
    ["INSERT INTO sessions (id, secret_hash, end_time) VALUES ($1, $2, now())", [crypto.randomUUID(), "a".repeat(64)]],
  ] as [string, unknown[]][]) {
    assertEquals(code(await assertRejects(() => rpc(pg, sql, args))), "42501", sql);
  }
  assertEquals((await pg.query("SELECT count(*)::int AS n FROM sessions")).rows[0], { n: 0 });
});

Deno.test("the old id-only calls no longer exist, and the tables take no direct browser writes or reads", async () => {
  const pg = await db();
  const { id } = await start(pg);
  const q = await question(pg, id);
  await assertRejects(() => rpc(pg, "SELECT delete_session_data($1)", [id]));
  await assertRejects(() => rpc(pg, "SELECT update_session($1, 5, NULL, false)", [id]));
  assertEquals(code(await assertRejects(() => rpc(pg, "INSERT INTO responses (question_id, session_id, user_answer, is_correct) VALUES ($1, $2, 'a', true)", [q, id]))), "42501");
  assertEquals(code(await assertRejects(() => rpc(pg, "INSERT INTO passages (session_id, text, fk_grade_level) VALUES ($1, 't', 3)", [id]))), "42501");
  assertEquals(code(await assertRejects(() => rpc(pg, "INSERT INTO questions (passage_id, text, question_type, correct_answer, explanation) VALUES (gen_random_uuid(), 'q', 'x', 'a', 'e')", []))), "42501");
  // delete / update / read on the table are denied or touch nothing
  await rpc(pg, "DELETE FROM sessions WHERE id = $1", [id]);
  await rpc(pg, "UPDATE sessions SET selected_reading_level = 9 WHERE id = $1", [id]);
  assertEquals(await exists(pg, id), true);
  assertEquals(await level(pg, id), null);
  assertEquals((await rpc(pg, "SELECT secret_hash FROM sessions", [])).rows.length, 0); // the hash is not readable
});

Deno.test("only the intended roles can run the functions; the secret check itself is server-side only", async () => {
  const pg = await db();
  const can = async (r: string, f: string) => (await pg.query<{ ok: boolean }>("SELECT has_function_privilege($1, $2, 'EXECUTE') AS ok", [r, f])).rows[0].ok;
  for (const f of ["public.update_session(uuid,text,integer,boolean,boolean)", "public.delete_session_data(uuid,text)", "public.add_response(uuid,text,uuid,text,boolean)"]) {
    for (const r of ["anon", "authenticated", "service_role"]) assert(await can(r, f), `${r} lost ${f}`);
    assertEquals(await can("stranger", f), false, `PUBLIC holds ${f}`);
  }
  assertEquals(await can("anon", "public.session_secret_ok(uuid,text)"), false);
});

Deno.test("the migration adds a column and changes no existing row", async () => {
  const pg = new PGlite();
  await pg.exec(SUPABASE_ROLES);
  const at = files.indexOf("20261223120000_session_secret.sql");
  for (const f of files.slice(0, at)) if (!SKIP.has(f)) await pg.exec(Deno.readTextFileSync(new URL(f, DIR)));
  await pg.exec(`INSERT INTO sessions (id, start_time, selected_reading_level, assessment_taken) VALUES
    ('00000000-0000-4000-8000-000000000001', now() - interval '3 days', 4, true),
    ('00000000-0000-4000-8000-000000000002', now(), NULL, NULL)`);
  const snap = async () => JSON.stringify((await pg.query("SELECT id, start_time, end_time, selected_reading_level, assessment_taken, created_at FROM sessions ORDER BY id")).rows);
  const before = await snap();
  await pg.exec(Deno.readTextFileSync(new URL(files[at], DIR)));
  assertEquals(await snap(), before);
});
