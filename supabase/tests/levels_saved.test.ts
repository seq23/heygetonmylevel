// The saved-levels tables on a real Postgres with every migration replayed: the browser's roles can
// neither read nor write them, a level never goes down, delete and the 12-month clean-up really
// remove rows, and a leader can only touch their own group.
import { assert, assertEquals, assertRejects } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { call, count, db, hash, lv } from "./levels_db.ts";

type Row = Record<string, any>; // deno-lint-ignore no-explicit-any
const LABELS = Array.from({ length: 200 }, (_, i) => `${Math.floor(i / 32)}-${i % 32}`);
const join = (pg: any, code: number, extra: Row = {}) => // deno-lint-ignore no-explicit-any
  call(pg, "levels_group_join", { p_join_hash: hash(901), p_code_hash: hash(code), p_labels: LABELS, p_age: "adult", p_levels: {}, ...extra }) as Promise<Row>;

Deno.test("the browser's roles can neither read, write nor call anything", async () => {
  const pg = await db();
  await call(pg, "levels_create", { p_code_hash: hash(1), p_label: "0-0", p_age: "under13", p_levels: {} });
  await call(pg, "levels_group_create", { p_leader_hash: hash(900), p_join_hash: hash(901), p_permission: false });
  for (const role of ["anon", "authenticated"]) {
    await pg.exec(`SET ROLE ${role}`);
    for (const sql of [
      "SELECT * FROM levels_learners",
      "SELECT * FROM levels_groups",
      "UPDATE levels_learners SET age_band = 'adult'",
      "DELETE FROM levels_learners",
      "DELETE FROM levels_groups",
      `INSERT INTO levels_learners (code_hash, label, age_band) VALUES ('${hash(2)}', '0-0', 'adult')`,
      `INSERT INTO levels_groups (leader_hash, join_hash) VALUES ('${hash(3)}', '${hash(4)}')`,
    ]) await assertRejects(() => pg.query(sql), Error, "permission denied", `${role}: ${sql}`);
    const fns = (await pg.query<{ f: string; n: number }>(
      "SELECT p.proname AS f, p.pronargs AS n FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND (p.proname LIKE 'levels\\_%' OR p.proname = 'rate_limit_refund')",
    )).rows;
    assert(fns.length >= 14, `only ${fns.length} functions found`);
    const open = (await pg.query<{ f: string }>(
      "SELECT p.proname AS f FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND (p.proname LIKE 'levels\\_%' OR p.proname = 'rate_limit_refund') AND has_function_privilege(current_user, p.oid, 'EXECUTE')",
    )).rows;
    assertEquals(open, [], `${role} may run`);
    await assertRejects(() => pg.query("SELECT levels_load($1)", [hash(1)]), Error, "permission denied");
    await assertRejects(() => pg.query("SELECT levels_group_view($1)", [hash(900)]), Error, "permission denied");
    await pg.exec("RESET ROLE");
  }
  assertEquals(await count(pg, "levels_learners"), 1);
});

Deno.test("a level never goes down, passed work is added, and unknown keys are not kept", async () => {
  const pg = await db();
  const code = hash(1);
  await call(pg, "levels_create", { p_code_hash: code, p_label: "1-2", p_age: "teen", p_levels: { en: { reading: lv(5, [4, 5]), writing: lv(null, [3]) } } });
  // the same first save again (a lost reply), then an older device with a lower level
  await call(pg, "levels_create", { p_code_hash: code, p_label: "1-2", p_age: "teen", p_levels: { en: { reading: lv(5, [4, 5]) } } });
  await call(pg, "levels_create", { p_code_hash: code, p_label: "9-9", p_age: "adult", p_levels: { en: { reading: lv(2, [2]) } } });
  const r = await call(pg, "levels_save", { p_code_hash: code, p_levels: { en: { reading: lv(null), writing: lv(null, [], [3]), art: lv(9) }, fr: { reading: lv(9) }, es: { math: lv(0) } } }) as Row;
  assertEquals(await count(pg, "levels_learners"), 1);
  assertEquals(r.label, "1-2");
  assertEquals(r.age, "teen");
  assertEquals([r.levels.en.reading.level, r.levels.en.reading.passed], [5, [2, 4, 5]]);
  assertEquals([r.levels.en.writing.level, r.levels.en.writing.passed, r.levels.en.writing.pieces], [null, [3], [3]]);
  assertEquals(r.levels.es.math.level, 0);
  assertEquals(Object.keys(r.levels), ["en", "es"]);
  assertEquals(Object.keys(r.levels.en).sort(), ["reading", "writing"]);
  // the date is of the last rise, not of the last visit
  const at = r.levels.en.reading.at;
  assert(at);
  const again = await call(pg, "levels_save", { p_code_hash: code, p_levels: { en: { reading: lv(5) } } }) as Row;
  assertEquals(again.levels.en.reading.at, at);
});

Deno.test("save cannot recreate deleted data, and delete removes the row", async () => {
  const pg = await db();
  await call(pg, "levels_create", { p_code_hash: hash(1), p_label: "0-0", p_age: "adult", p_levels: {} });
  await call(pg, "levels_create", { p_code_hash: hash(2), p_label: "0-1", p_age: "adult", p_levels: {} });
  assertEquals(await call(pg, "levels_delete", { p_code_hash: hash(1) }), true);
  assertEquals(await call(pg, "levels_save", { p_code_hash: hash(1), p_levels: { en: { math: lv(3) } } }), null);
  assertEquals(await call(pg, "levels_load", { p_code_hash: hash(1) }), null);
  assertEquals(await call(pg, "levels_delete", { p_code_hash: hash(1) }), false);
  assertEquals((await pg.query("SELECT code_hash FROM levels_learners")).rows, [{ code_hash: hash(2) }]);
});

Deno.test("a group takes under-13s only with the permission tick, and never more than 100", async () => {
  const pg = await db();
  await call(pg, "levels_group_create", { p_leader_hash: hash(900), p_join_hash: hash(901), p_permission: false });
  assertEquals(await join(pg, 1, { p_age: "under13" }), { stop: "permission_needed" });
  assertEquals(await count(pg, "levels_learners"), 0);
  // a saved under-13 cannot come in by claiming to be older
  await call(pg, "levels_create", { p_code_hash: hash(2), p_label: "0-0", p_age: "under13", p_levels: {} });
  assertEquals(await join(pg, 2, { p_age: "adult" }), { stop: "permission_needed" });
  // nor can a grown-up in the group later turn into one
  await join(pg, 3);
  assertEquals(await call(pg, "levels_set_age", { p_code_hash: hash(3), p_age: "under13" }), "permission_needed");
  assertEquals(await call(pg, "levels_group_permission", { p_leader_hash: hash(900) }), true);
  assertEquals((await join(pg, 1, { p_age: "under13" })).group, true);
  assertEquals(await call(pg, "levels_set_age", { p_code_hash: hash(3), p_age: "under13" }), "ok");
  for (let i = 4; i < 102; i++) await join(pg, i);
  assertEquals(await count(pg, "levels_learners WHERE group_id IS NOT NULL"), 100);
  assertEquals(await join(pg, 500), { stop: "full" });
  assertEquals((await join(pg, 3)).group, true); // someone already in is not turned away
  assertEquals(await count(pg, "(SELECT DISTINCT label FROM levels_learners WHERE group_id IS NOT NULL) x"), 100);
  assertEquals(await join(pg, 7, { p_join_hash: hash(900) }), { stop: "not_found" }); // the leader code is not a join code
});

Deno.test("joining, removing and deleting a group delete only what the group saved", async () => {
  const pg = await db();
  await call(pg, "levels_group_create", { p_leader_hash: hash(900), p_join_hash: hash(901), p_permission: true });
  await call(pg, "levels_group_create", { p_leader_hash: hash(800), p_join_hash: hash(801), p_permission: true });
  await call(pg, "levels_create", { p_code_hash: hash(1), p_label: "0-0", p_age: "adult", p_levels: { en: { math: lv(4) } } });
  await join(pg, 1); // brought their own code
  await join(pg, 2); // saved by joining
  await join(pg, 3);
  await join(pg, 4, { p_join_hash: hash(801) }); // another group
  const view = await call(pg, "levels_group_view", { p_leader_hash: hash(900) }) as Row;
  assertEquals(view.learners.length, 3);
  assertEquals(Object.keys(view.learners[0]).sort(), ["age", "id", "label", "levels"]);
  const other = ((await call(pg, "levels_group_view", { p_leader_hash: hash(800) })) as Row).learners[0].id;
  // one leader cannot touch another group's learner
  assertEquals(await call(pg, "levels_group_remove", { p_leader_hash: hash(900), p_learner: other }), false);
  assertEquals(await call(pg, "levels_group_new_code", { p_leader_hash: hash(900), p_learner: other, p_code_hash: hash(77) }), false);
  assertEquals(await count(pg, "levels_learners"), 4);
  // a new code: the old one is dead, the new one opens the same levels
  const id = (await pg.query<{ id: string }>("SELECT id FROM levels_learners WHERE code_hash = $1", [hash(2)])).rows[0].id;
  assertEquals(await call(pg, "levels_group_new_code", { p_leader_hash: hash(900), p_learner: id, p_code_hash: hash(22) }), true);
  assertEquals(await call(pg, "levels_load", { p_code_hash: hash(2) }), null);
  assert(await call(pg, "levels_load", { p_code_hash: hash(22) }));
  assertEquals(await call(pg, "levels_group_remove", { p_leader_hash: hash(900), p_learner: id }), true);
  assertEquals(await count(pg, "levels_learners"), 3);
  assertEquals(await call(pg, "levels_group_delete", { p_leader_hash: hash(900) }), true);
  const left = (await pg.query<{ code_hash: string; group_id: string | null }>("SELECT code_hash, group_id FROM levels_learners ORDER BY code_hash")).rows;
  assertEquals(left.map((r) => r.code_hash), [hash(1), hash(4)]);
  assertEquals(left[0].group_id, null);
  assert(left[1].group_id);
  assertEquals(await count(pg, "levels_groups"), 1);
  assertEquals(await call(pg, "levels_group_view", { p_leader_hash: hash(900) }), null);
});

Deno.test("the clean-up removes only what has not been used for 12 months", async () => {
  const pg = await db();
  await call(pg, "levels_group_create", { p_leader_hash: hash(900), p_join_hash: hash(901), p_permission: true });
  await call(pg, "levels_group_create", { p_leader_hash: hash(800), p_join_hash: hash(801), p_permission: true });
  await join(pg, 1);
  for (const [n, age] of [[2, "13 months"], [3, "11 months"], [4, "0 days"]] as [number, string][]) {
    await call(pg, "levels_create", { p_code_hash: hash(n), p_label: "0-0", p_age: "adult", p_levels: {} });
    await pg.query("UPDATE levels_learners SET last_used_at = now() - $2::interval WHERE code_hash = $1", [hash(n), age]);
  }
  // an old-looking group with a learner still in use stays; an old empty one goes
  await pg.exec("UPDATE levels_groups SET last_used_at = now() - interval '2 years'");
  assertEquals(await call(pg, "levels_purge_unused", { p_limit: 0 }), 0);
  assertEquals(await call(pg, "levels_purge_unused"), 2);
  assertEquals((await pg.query<{ c: string }>("SELECT code_hash AS c FROM levels_learners ORDER BY 1")).rows.map((r) => r.c), [hash(1), hash(3), hash(4)]);
  assertEquals((await pg.query<{ c: string }>("SELECT leader_hash AS c FROM levels_groups")).rows, [{ c: hash(900) }]);
});
