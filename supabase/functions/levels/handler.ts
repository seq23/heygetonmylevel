// Saved levels and group pages: the only way in or out of levels_learners and levels_groups.
// Every caller is treated as lying. A code is hashed here and never stored, logged or echoed; a wrong
// code and an unknown code get the same answer; guesses are counted in the database BEFORE the
// lookup, and when that count cannot be read nothing is looked up. Pure: all I/O is injected.
import { corsFor, clientIp, identify, json, originRefused, type GuardDeps } from "../_shared/guard.ts";
// @ts-types="../_shared/levels-shape.d.mts"
import { AGE_BANDS, isLabel, isLevels, makeLabel, readCode, type CodeKind } from "../_shared/levels-shape.mjs";

export const LIMITS = {
  requests: { hour: 600, day: 3000, globalDay: 20000 },
  wrong: { hour: 30, day: 100 }, // wrong codes from one address
  perCode: { learner: 60, leader: 240, join: 240 }, // requests an hour with one code
  newRows: { hour: 150, globalDay: 2000 }, // learners saved for the first time
  newGroups: { day: 20 },
};
const BODY_MAX = 8192;
const HOUR = 3600;
const DAY = 86400;

const FIELDS: Record<string, string[]> = {
  create: ["code", "label", "age", "levels"],
  save: ["code", "levels"],
  load: ["code"],
  delete: ["code"],
  age: ["code", "age"],
  group_create: ["leader", "join", "adult", "leads", "permission"],
  group_view: ["leader"],
  group_permission: ["leader", "permission"],
  group_new_join: ["leader", "join"],
  group_join: ["join", "code", "label", "age", "levels"],
  group_new_code: ["leader", "learner", "code"],
  group_remove: ["leader", "learner"],
  group_delete: ["leader"],
};

type Args = Record<string, unknown>;

class Stop extends Error {
  constructor(public status: number, public stop: string) {
    super(stop);
  }
}

const sha256 = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function makeHandler(deps: GuardDeps, limits = LIMITS) {
  async function rpc(fn: string, args: Args): Promise<unknown> {
    if (!deps.db) throw new Error("no database");
    const { data, error } = await deps.db.rpc(fn, args);
    if (error) throw new Error(`${fn} failed`);
    return data;
  }

  /** Counts one hit; refuses when that makes more than `max` in the window. */
  async function count(bucket: string, window: number, max: number) {
    const n = await rpc("rate_limit_hit", { p_bucket: bucket, p_window_seconds: window });
    if (typeof n !== "number") throw new Error("no count");
    if (n > max) throw new Stop(429, "too_many");
  }

  /** Runs a lookup by code, counted as a wrong guess unless the code turns out to be right. */
  async function byCode<T>(ip: string, kind: CodeKind, hash: string, look: () => Promise<T>, missed: (found: T) => boolean): Promise<T> {
    const wrong: [string, number, number][] = [
      [`levels:wrong:${ip}:h`, HOUR, limits.wrong.hour],
      [`levels:wrong:${ip}:d`, DAY, limits.wrong.day],
    ];
    for (const [bucket, window, max] of wrong) await count(bucket, window, max);
    await count(`levels:code:${hash}:h`, HOUR, limits.perCode[kind]);
    const found = await look();
    if (missed(found)) throw new Stop(200, "not_found");
    for (const [bucket, window] of wrong) await rpc("rate_limit_refund", { p_bucket: bucket, p_window_seconds: window });
    return found;
  }

  async function newRow(ip: string) {
    await count(`levels:new:${ip}:h`, HOUR, limits.newRows.hour);
    await count("levels:new:global:d", DAY, limits.newRows.globalDay);
  }

  async function run(op: string, body: Args, ip: string): Promise<Args> {
    const bad = () => new Stop(400, "bad_request");
    const hashOf = async (value: unknown, kind: CodeKind) => {
      const code = readCode(value, kind);
      if (!code) throw bad();
      return sha256(code);
    };
    const age = () => {
      if (!AGE_BANDS.includes(body.age as never)) throw bad();
      return body.age as string;
    };
    const levels = () => {
      if (!isLevels(body.levels)) throw bad();
      return body.levels;
    };
    const label = () => {
      if (!isLabel(body.label)) throw bad();
      return body.label as string;
    };
    const learner = () => {
      if (typeof body.learner !== "string" || !UUID.test(body.learner)) throw bad();
      return body.learner;
    };
    const no = (found: unknown) => found !== true;
    const none = (found: unknown) => found === null || found === undefined;

    switch (op) {
      case "create": {
        const args = { p_code_hash: await hashOf(body.code, "learner"), p_label: label(), p_age: age(), p_levels: levels() };
        await newRow(ip);
        await rpc("levels_create", args);
        return {};
      }
      case "save": {
        const hash = await hashOf(body.code, "learner");
        const args = { p_code_hash: hash, p_levels: levels() };
        return { learner: await byCode(ip, "learner", hash, () => rpc("levels_save", args), none) };
      }
      case "load": {
        const hash = await hashOf(body.code, "learner");
        return { learner: await byCode(ip, "learner", hash, () => rpc("levels_load", { p_code_hash: hash }), none) };
      }
      case "delete": {
        const hash = await hashOf(body.code, "learner");
        await byCode(ip, "learner", hash, () => rpc("levels_delete", { p_code_hash: hash }), no);
        return {};
      }
      case "age": {
        const hash = await hashOf(body.code, "learner");
        const args = { p_code_hash: hash, p_age: age() };
        const said = await byCode(ip, "learner", hash, () => rpc("levels_set_age", args), (s) => s === "not_found");
        if (said !== "ok") throw new Stop(200, String(said));
        return {};
      }
      case "group_create": {
        if (body.adult !== true || body.leads !== true || typeof body.permission !== "boolean") throw bad();
        const args = { p_leader_hash: await hashOf(body.leader, "leader"), p_join_hash: await hashOf(body.join, "join"), p_permission: body.permission };
        await count(`levels:groups:${ip}:d`, DAY, limits.newGroups.day);
        await rpc("levels_group_create", args);
        return {};
      }
      case "group_view": {
        const hash = await hashOf(body.leader, "leader");
        return { group: await byCode(ip, "leader", hash, () => rpc("levels_group_view", { p_leader_hash: hash }), none) };
      }
      case "group_permission": {
        if (body.permission !== true) throw bad();
        const hash = await hashOf(body.leader, "leader");
        await byCode(ip, "leader", hash, () => rpc("levels_group_permission", { p_leader_hash: hash }), no);
        return {};
      }
      case "group_new_join": {
        const hash = await hashOf(body.leader, "leader");
        const args = { p_leader_hash: hash, p_join_hash: await hashOf(body.join, "join") };
        await byCode(ip, "leader", hash, () => rpc("levels_group_new_join", args), no);
        return {};
      }
      case "group_join": {
        const hash = await hashOf(body.join, "join");
        const own = label();
        const spare = Array.from({ length: 250 }, () => makeLabel());
        const args = { p_join_hash: hash, p_code_hash: await hashOf(body.code, "learner"), p_labels: [own, ...spare], p_age: age(), p_levels: levels() };
        await newRow(ip);
        const said = await byCode(ip, "join", hash, () => rpc("levels_group_join", args) as Promise<Args>, (s) => s?.stop === "not_found");
        if (typeof said?.stop === "string") throw new Stop(200, said.stop);
        return { learner: said };
      }
      case "group_new_code": {
        const hash = await hashOf(body.leader, "leader");
        const args = { p_leader_hash: hash, p_learner: learner(), p_code_hash: await hashOf(body.code, "learner") };
        await byCode(ip, "leader", hash, () => rpc("levels_group_new_code", args), no);
        return {};
      }
      case "group_remove": {
        const hash = await hashOf(body.leader, "leader");
        const args = { p_leader_hash: hash, p_learner: learner() };
        await byCode(ip, "leader", hash, () => rpc("levels_group_remove", args), no);
        return {};
      }
      case "group_delete": {
        const hash = await hashOf(body.leader, "leader");
        await byCode(ip, "leader", hash, () => rpc("levels_group_delete", { p_leader_hash: hash }), no);
        return {};
      }
      default:
        throw bad();
    }
  }

  return async (req: Request): Promise<Response> => {
    const refused = originRefused(req);
    if (refused) return refused;
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsFor(req) });
    if (req.method !== "POST") return json(req, 405, { ok: false, stop: "bad_request" });
    const caller = await identify(req, deps);
    if (caller instanceof Response) return caller;
    let op = "";
    try {
      const text = await req.text();
      if (text.length > BODY_MAX) throw new Stop(400, "bad_request");
      let body: Args;
      try {
        body = JSON.parse(text);
      } catch {
        throw new Stop(400, "bad_request");
      }
      op = typeof body?.op === "string" ? body.op : "";
      const fields = Object.hasOwn(FIELDS, op) ? FIELDS[op] : null;
      if (!fields || Object.keys(body).some((k) => k !== "op" && !fields.includes(k))) throw new Stop(400, "bad_request");
      const ip = clientIp(req);
      await count(`levels:all:${ip}:h`, HOUR, limits.requests.hour);
      await count(`levels:all:${ip}:d`, DAY, limits.requests.day);
      await count("levels:all:global:d", DAY, limits.requests.globalDay);
      return json(req, 200, { ok: true, ...(await run(op, body, ip)) });
    } catch (e) {
      if (e instanceof Stop) return json(req, e.status, { ok: false, stop: e.stop });
      // the operation and our own message only: never the request, which holds codes
      console.error(`levels ${op}: ${e instanceof Error ? e.message : "failed"}`);
      return json(req, 503, { ok: false, stop: "unavailable" });
    }
  };
}
