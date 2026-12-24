// The old-session clean-up is built OFF: applying it deletes nothing, a plain call only counts,
// and the browser can never run it. Replays every migration on a real Postgres (PGlite).
import { PGlite } from "npm:@electric-sql/pglite@0.2.17";
import { assert, assertEquals, assertRejects } from "https://deno.land/std@0.224.0/assert/mod.ts";

const DIR = new URL("../migrations/", import.meta.url);
const FILE = "20261224000000_purge_old_sessions.sql";
// Only creates pg_cron/pg_net extensions, which PGlite does not ship.
const SKIP = new Set(["20260410034342_0ec15784-6023-41be-84c3-655d0dd26317.sql"]);
const files = [...Deno.readDirSync(DIR)].map((e) => e.name).filter((f) => f.endsWith(".sql")).sort();
const read = (f: string) => Deno.readTextFileSync(new URL(f, DIR));

// name, started, passage added, answer added (days ago). The first four are in use or recent.
const ROWS: [string, number, number, number][] = [
  ["new", 0, 0, 0],
  ["6 days", 6, 6, 6],
  ["open tab, new passage", 30, 1, 30],
  ["open tab, new answer", 30, 30, 1],
  ["8 days", 8, 8, 8],
  ["90 days", 90, 90, 90],
];
const KEPT = ROWS.slice(0, 4).map((r) => r[0]).sort();
const ALL = ROWS.map((r) => r[0]).sort();

// Every migration before the clean-up, then the rows, then the clean-up migration itself: the
// order the live database will see.
async function db() {
  const pg = new PGlite();
  await pg.exec(`
    CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
    GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;`);
  for (const f of files) if (f < FILE && !SKIP.has(f)) await pg.exec(read(f));
  for (const [name, started, passage, answer] of ROWS) {
    const [s, p, q] = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
    await pg.query("INSERT INTO sessions (id, start_time) VALUES ($1, now() - make_interval(days => $2))", [s, started]);
    await pg.query("INSERT INTO passages (id, session_id, text, fk_grade_level, created_at) VALUES ($1, $2, $3, 3, now() - make_interval(days => $4))", [p, s, name, passage]);
    await pg.query("INSERT INTO questions (id, passage_id, text, question_type, correct_answer, explanation) VALUES ($1, $2, 'q', 'x', 'a', 'e')", [q, p]);
    await pg.query("INSERT INTO responses (question_id, session_id, user_answer, is_correct, created_at) VALUES ($1, $2, 'a', true, now() - make_interval(days => $3))", [q, s, answer]);
  }
  // a session that never got a passage
  await pg.query("INSERT INTO sessions (start_time) VALUES (now() - interval '20 days')");
  await pg.exec(read(FILE));
  return pg;
}
const names = async (pg: PGlite) =>
  (await pg.query<{ t: string }>("SELECT p.text AS t FROM sessions s JOIN passages p ON p.session_id = s.id")).rows.map((r) => r.t).sort();
const n = async (pg: PGlite, sql: string) => (await pg.query<{ n: number }>(sql)).rows[0].n;
const rows = (pg: PGlite, t: string) => n(pg, `SELECT count(*)::int AS n FROM ${t}`);

Deno.test("applying it deletes nothing, and a plain call only counts", async () => {
  const pg = await db();
  assertEquals(await rows(pg, "sessions"), 7);
  for (const call of ["", "NULL", "false", "false, 1"]) assertEquals(await n(pg, `SELECT purge_old_sessions(${call}) AS n`), 3, call);
  assertEquals(await rows(pg, "sessions"), 7);
  assertEquals(await names(pg), ALL);
});

Deno.test("told to delete, it removes only old idle sessions and everything under them", async () => {
  const pg = await db();
  assertEquals(await n(pg, "SELECT purge_old_sessions(true) AS n"), 3);
  assertEquals(await names(pg), KEPT);
  for (const t of ["sessions", "passages", "questions", "responses"]) assertEquals(await rows(pg, t), 4, t);
  assertEquals(await n(pg, "SELECT purge_old_sessions(true) AS n"), 0);
});

Deno.test("a run is bounded and takes the oldest first; a zero, negative or missing limit deletes nothing", async () => {
  const pg = await db();
  for (const bad of ["0", "-5", "NULL"]) assertEquals(await n(pg, `SELECT purge_old_sessions(true, ${bad}) AS n`), 0, bad);
  assertEquals(await rows(pg, "sessions"), 7);
  assertEquals(await n(pg, "SELECT purge_old_sessions(true, 1) AS n"), 1);
  assertEquals(await names(pg), ALL.filter((x) => x !== "90 days"));
});

Deno.test("the browser cannot run it, even to count", async () => {
  const pg = await db();
  for (const role of ["anon", "authenticated"]) {
    await pg.exec(`SET ROLE ${role}`);
    for (const call of ["purge_old_sessions()", "purge_old_sessions(true)"]) {
      const e = await assertRejects(() => pg.query(`SELECT ${call}`));
      assertEquals((e as { code?: string }).code, "42501", `${role} ${call}`);
    }
    await pg.exec("RESET ROLE");
  }
  assertEquals(await rows(pg, "sessions"), 7);
});

Deno.test("it is off: no other migration, edge function or app file names it, and it schedules nothing", () => {
  const root = new URL("../../", import.meta.url);
  const hits: string[] = [];
  let seen = 0;
  const walk = (dir: URL) => {
    for (const e of Deno.readDirSync(dir)) {
      const u = new URL(e.name + (e.isDirectory ? "/" : ""), dir);
      if (e.isDirectory) walk(u);
      // The Supabase type file is generated from the live database: it lists every function there, and calls none.
      else if (/\.(sql|tsx?|m?js)$/.test(e.name) && e.name !== FILE && !u.pathname.endsWith("/integrations/supabase/types.ts")) {
        seen++;
        if (Deno.readTextFileSync(u).includes("purge_old_sessions")) hits.push(u.pathname);
      }
    }
  };
  for (const d of ["src/", "supabase/functions/", "supabase/migrations/"]) walk(new URL(d, root));
  assert(seen > 50, `only ${seen} files read`);
  assertEquals(hits, []);
  assert(!read(FILE).includes("cron.schedule"));
});
