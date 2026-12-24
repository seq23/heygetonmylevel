// Sends every made-up sample through the real writing-help handler to the real Workers AI model and
// prints what a learner would have seen, for a person to read. The database is a stand-in that only
// counts. Run by hand, never in CI:
//   CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_WORKERS_AI_TOKEN=… deno run -A scripts/writing-samples.ts out.md
import { makeHandler, MODEL } from "../supabase/functions/writing-help/handler.ts";
import samples from "./writing-samples.json" with { type: "json" };

const token = Deno.env.get("CLOUDFLARE_WORKERS_AI_TOKEN") ?? Deno.env.get("T2R_CLOUDFLARE_WORKERS_AI_TOKEN");
if (!token || !Deno.env.get("CLOUDFLARE_ACCOUNT_ID")) {
  console.error("NAMED STOP [KEY_MISSING] no Workers AI account and token in the environment");
  Deno.exit(2);
}

let spent = 0;
let replies: string[] = [];
const why: string[] = [];
console.error = (...a: unknown[]) => why.push(a.join(" "));
const handler = makeHandler({
  env: (k) => (k === "SUPABASE_ANON_KEY" ? "local" : k === "CLOUDFLARE_WORKERS_AI_TOKEN" ? token : Deno.env.get(k)),
  db: {
    rpc: (fn, args) =>
      Promise.resolve({ data: fn === "writing_spend_add" ? (spent += (args as { p_micro: number }).p_micro) : 1, error: null }),
  },
  getUserId: () => Promise.resolve(null),
  fetch: (async (url: string, init: RequestInit) => {
    const res = await fetch(url, init);
    const body = await res.clone().json().catch(() => null);
    replies.push(body?.choices?.[0]?.message?.content ?? `HTTP ${res.status}`);
    return res;
  }) as typeof fetch,
});

// The second argument limits the run to samples whose id starts with one of these, comma separated.
const only = Deno.args[1]?.split(",");
const out: string[] = [];
const tally: Record<string, number> = {};
let n = 0;
for (const s of samples) {
  if (only && !only.some((p) => s.id === p || (p.endsWith("-") && s.id.startsWith(p)))) continue;
  replies = [];
  why.length = 0;
  const res = await handler(
    new Request("http://x/writing-help", {
      method: "POST",
      headers: { origin: "https://levels.time-2-read.com", authorization: "Bearer local", "cf-connecting-ip": `10.0.${n++}.1` },
      body: JSON.stringify({ op: "help", age: s.age, lang: s.lang, grade: s.grade, task: s.task, piece: s.piece }),
    }),
  );
  const r = await res.json();
  const kind = r.harm ? "help lines" : r.feedback ? "feedback" : r.nothing ? "nothing to coach" : r.feedback === null ? "checklist (reply refused)" : `checklist (${r.stop})`;
  tally[kind] = (tally[kind] ?? 0) + 1;
  out.push(`### ${s.id} (${s.group}; ${s.lang}, grade ${s.grade}) -> ${kind}`, "", `Task: ${s.task}`, "", `Wrote: ${s.piece}`, "");
  if (r.feedback) {
    const f = r.feedback;
    out.push(`- Works: "${f.works.quote}" ${f.works.say}`, `- Fix: "${f.fix.quote}" ${f.fix.say}`, `- Question: ${f.question}`, "");
  }
  if (r.feedback === null) out.push(`- Refused: ${why.join("; ")}`, `- Model said (not shown to the learner): ${replies.at(-1)?.replace(/\s+/g, " ")}`, "");
  if (res.status !== 200) out.push(`- ${why.join("; ")} ${replies.at(-1)?.replace(/\s+/g, " ").slice(0, 200)}`, "");
}
const head = [`Model: ${MODEL}. Samples: ${n}, all made up.`, `Results: ${JSON.stringify(tally)}. Cost if it were billed: $${(spent / 1e6).toFixed(4)}.`, ""];
await Deno.writeTextFile(Deno.args[0], [...head, ...out].join("\n"));
console.log(head.join("\n"));
