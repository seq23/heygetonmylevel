// AI writing help for learners 13 and over. Pure: all I/O is injected.
//
// The order is the safety case, and every step ends the request when it cannot be done:
//   1. origin, caller and size;                     2. an age band of teen or adult (never missing, never under 13);
//   3. with a code, the SAVED profile is 13 or over; 4. the daily limits;
//   5. money reserved for the worst a call can cost; 6. a read for harm or danger;
//   7. only then the coach, whose reply is checked before it is shown.
// The learner's writing is never logged, stored or counted. Workers AI only.
import { corsFor, clientIp, identify, json, originRefused, type GuardDeps } from "../_shared/guard.ts";
// @ts-types="../_shared/levels-shape.d.mts"
import { readCode } from "../_shared/levels-shape.mjs";
import { CODE_LIMITS, counters, DAY, HOUR, sha256, Stop } from "../_shared/levels-codes.ts";
import { coachSystem, coachUser, HARM_SYSTEM, harmUser, type Lang, readCoach, readHarm } from "./coach.ts";

export const MODEL = "@cf/openai/gpt-oss-120b";

/** Millionths of a dollar. 31 days of the daily cap is 4,960,000: under $5.00 in any month. */
export const DAILY_CAP_MICRO = 160_000;
/** Cloudflare's price for MODEL, millionths of a dollar per token ($0.35 and $0.75 per million). */
const PRICE = { in: 0.35, out: 0.75 };
/** Added to the request's bytes (a token is at least one byte) for the model's own chat wrapping. */
const WRAP_TOKENS = 600;

export const LIMITS = {
  ...CODE_LIMITS,
  requests: { hour: 120, day: 400 }, // every call from one address
  perCode: { ...CODE_LIMITS.perCode },
  help: { code: 10, group: 80, address: 30, addressAll: 200 }, // a day
  rounds: 2, // times a saved learner can ask about one task in a day
};

const PIECE_MIN = 10;
const PIECE_MAX = 4000;
const TASK_MAX = 400;
const BODY_MAX = 20_000;
const HARM_TOKENS = 700;
const COACH_TOKENS = 3000;
const TIMEOUT_MS = 25_000;

const FIELDS: Record<string, string[]> = {
  ready: [],
  help: ["age", "lang", "grade", "task", "piece", "code"],
};

type Args = Record<string, unknown>;
export interface Deps extends GuardDeps {
  fetch: typeof fetch;
}

export function makeHandler(deps: Deps, limits = LIMITS) {
  async function rpc(fn: string, args: Args): Promise<unknown> {
    if (!deps.db) throw new Error("no database");
    const { data, error } = await deps.db.rpc(fn, args);
    if (error) throw new Error(`${fn} failed`);
    return data;
  }
  const { count, byCode } = counters(rpc, limits);

  const keys = () => {
    const account = deps.env("CLOUDFLARE_ACCOUNT_ID");
    const token = deps.env("CLOUDFLARE_WORKERS_AI_TOKEN");
    return account && token ? { account, token } : null;
  };

  async function spend(micro: number): Promise<number> {
    const total = await rpc("writing_spend_add", { p_micro: micro });
    if (typeof total !== "number") throw new Error("no total");
    return total;
  }

  /** One model call, paid for before it is made. Throws rather than return anything it is unsure of. */
  async function ask(key: { account: string; token: string }, system: string, user: string, maxTokens: number, effort: "low" | "medium"): Promise<unknown> {
    const body = JSON.stringify({
      model: MODEL,
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
      max_tokens: maxTokens,
      reasoning_effort: effort,
      temperature: 0.2,
    });
    const most = Math.ceil((new TextEncoder().encode(body).length + WRAP_TOKENS) * PRICE.in + maxTokens * PRICE.out);
    if (await spend(most) > DAILY_CAP_MICRO) {
      await spend(-most);
      throw new Stop(200, "budget");
    }
    // From here the money stays reserved unless the reply says what was really used.
    const res = await deps.fetch(`https://api.cloudflare.com/client/v4/accounts/${key.account}/ai/v1/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key.token}`, "Content-Type": "application/json" },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`model ${res.status}`);
    const reply = await res.json();
    const used = reply?.usage;
    if (Number.isInteger(used?.prompt_tokens) && Number.isInteger(used?.completion_tokens)) {
      const real = Math.ceil(used.prompt_tokens * PRICE.in + used.completion_tokens * PRICE.out);
      await spend(real - most).catch(() => console.error("writing-help: spend not settled, the reserve stays"));
    }
    return reply?.choices?.[0]?.message?.content;
  }

  async function help(body: Args, ip: string): Promise<Args> {
    const bad = () => new Stop(400, "bad_request");
    // Age first: nothing else happens for an under-13 or an unsaid age. No database, no model.
    if (body.age !== "teen" && body.age !== "adult") throw new Stop(200, "age");
    if (body.lang !== "en" && body.lang !== "es") throw bad();
    const lang = body.lang as Lang;
    const grade = body.grade;
    if (typeof grade !== "number" || !Number.isInteger(grade) || grade < 1 || grade > 13) throw bad();
    const task = typeof body.task === "string" ? body.task.trim() : "";
    const piece = typeof body.piece === "string" ? body.piece.trim() : "";
    if (!task || task.length > TASK_MAX || piece.length < PIECE_MIN || piece.length > PIECE_MAX) throw bad();
    let hash: string | null = null;
    if (body.code !== undefined) {
      const code = readCode(body.code, "learner");
      if (!code) throw bad();
      hash = await sha256(code);
    }
    const key = keys();
    if (!key) throw new Error("no model key");

    let group: string | null = null;
    if (hash) {
      const who = await byCode(ip, "learner", hash, () => rpc("levels_writing_who", { p_code_hash: hash }) as Promise<Args | null>, (w) => !w);
      // The saved profile outranks what the request says: a band that is not teen or adult is refused.
      if (who!.age !== "teen" && who!.age !== "adult") throw new Stop(200, "age");
      group = typeof who!.group === "string" ? who!.group : null;
    }

    await count(`writing:ip:${ip}:d`, DAY, limits.help.addressAll);
    if (hash) await count(`writing:code:${hash}:d`, DAY, limits.help.code);
    if (group) await count(`writing:group:${group}:d`, DAY, limits.help.group);
    else await count(`writing:address:${ip}:d`, DAY, limits.help.address);
    // Two rounds a piece: the task names the piece, so nothing of the writing is kept to count it.
    const round = hash ? `writing:piece:${hash}:${await sha256(`${lang}|${grade}|${task}`)}:d` : null;
    if (round) {
      const n = await rpc("rate_limit_hit", { p_bucket: round, p_window_seconds: DAY });
      if (typeof n !== "number") throw new Error("no count");
      if (n > limits.rounds) throw new Stop(200, "rounds");
    }

    let shown = false;
    try {
      const danger = readHarm(await ask(key, HARM_SYSTEM, harmUser(piece), HARM_TOKENS, "low"));
      if (danger === null) throw new Error("harm read unclear");
      if (danger) return { harm: true };
      // The coach thinks harder than the danger read: at low effort it named rules the writing already followed.
      const verdict = readCoach(await ask(key, coachSystem(lang, grade), coachUser(task, piece), COACH_TOKENS, "medium"), piece);
      if (verdict.kind === "nothing") return { nothing: true };
      if (verdict.kind === "refused") {
        console.error(`writing-help: reply refused (${verdict.why})`);
        return { feedback: null };
      }
      shown = true;
      return { feedback: verdict.feedback };
    } finally {
      // A round is used up only when help was really shown.
      if (round && !shown) await rpc("rate_limit_refund", { p_bucket: round, p_window_seconds: DAY }).catch(() => {});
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
      // Whether writing help can run at all, so the page shows no button that cannot work.
      if (op === "ready") return json(req, 200, { ok: true, ready: !!keys() && !!deps.db });
      const ip = clientIp(req);
      await count(`writing:all:${ip}:h`, HOUR, limits.requests.hour);
      await count(`writing:all:${ip}:d`, DAY, limits.requests.day);
      return json(req, 200, { ok: true, ...(await help(body, ip)) });
    } catch (e) {
      if (e instanceof Stop) return json(req, e.status, { ok: false, stop: e.stop });
      // Our own words only: never the request (it holds writing and a code) or a model's reply.
      const why = e instanceof Error && /^(no |model \d|harm read|[a-z_]+ failed$)/.test(e.message) ? e.message : e instanceof Error ? e.name : "failed";
      console.error(`writing-help ${op}: ${why}`);
      return json(req, 503, { ok: false, stop: "unavailable" });
    }
  };
}
