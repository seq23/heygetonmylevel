// A real Postgres (PGlite) with every migration replayed, set up the way Supabase grants things, and
// an rpc() that calls a function the way the edge function does: as the service role.
import { PGlite } from "npm:@electric-sql/pglite@0.2.17";

const DIR = new URL("../migrations/", import.meta.url);
// Only creates pg_cron/pg_net extensions, which PGlite does not ship.
const SKIP = new Set(["20260410034342_0ec15784-6023-41be-84c3-655d0dd26317.sql"]);

export async function db(): Promise<PGlite> {
  const pg = new PGlite();
  await pg.exec(`
    CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
    GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;`);
  const files = [...Deno.readDirSync(DIR)].map((e) => e.name).filter((f) => f.endsWith(".sql")).sort();
  for (const f of files) if (!SKIP.has(f)) await pg.exec(Deno.readTextFileSync(new URL(f, DIR)));
  return pg;
}

export async function call(pg: PGlite, fn: string, args: Record<string, unknown> = {}): Promise<unknown> {
  const values: string[] = [];
  const list = Object.entries(args).map(([name, v]) => {
    if (v !== null && typeof v === "object") {
      values.push(JSON.stringify(v));
      return Array.isArray(v)
        ? `${name} => ARRAY(SELECT json_array_elements_text($${values.length}::text::json))`
        : `${name} => $${values.length}::text::jsonb`;
    }
    values.push(v as string);
    return `${name} => $${values.length}`;
  });
  await pg.exec("SET ROLE service_role");
  try {
    return (await pg.query<{ r: unknown }>(`SELECT public.${fn}(${list.join(", ")}) AS r`, values)).rows[0].r;
  } finally {
    await pg.exec("RESET ROLE");
  }
}

export const count = async (pg: PGlite, sql: string): Promise<number> => (await pg.query<{ n: number }>(`SELECT count(*)::int AS n FROM ${sql}`)).rows[0].n;

export const hash = (n: number) => n.toString(16).padStart(64, "0");
export const lv = (level: number | null, passed: number[] = [], pieces: number[] = []) => ({ level, passed, pieces });
