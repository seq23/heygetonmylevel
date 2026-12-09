#!/usr/bin/env node
/**
 * Search Readiness i3 and i10: the zero-paid rule, enforced where it works.
 *
 * "A rule no code reads is a wish." This is the test that reads it:
 *   1. config/llm_routing.json is a $0-only policy with no model list of its own (the free
 *      router's own policyErrors()); models come only from the model plan (boss-os chains.json).
 *   2. docs/cost/zero-paid-llm.md exists and still says "nothing paid".
 *   3. CLAUDE.md still says "nothing paid", so the next agent in the repo meets the rule first.
 *   4. No provider endpoint is called from code that is neither the free router nor a lane
 *      recorded in config/product_inference.json. A new paid call site cannot appear unrecorded.
 *   5. The one model plan: search-loop's model-call-check finds no model id or provider call
 *      outside model-plan.allow.json (each exception listed there with its group and reason).
 *
 *   node scripts/check-llm-routing.mjs
 *   node scripts/check-llm-routing.mjs --self-test
 *
 * --self-test also walks the REAL router and shared reader (search-loop/free-reader) with a stub
 * plan and a stubbed provider: no network, every named stop and every paid-cost refusal.
 *
 * Rule 0: it exits 1 having scanned zero files, so it cannot pass while reading nothing.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { readConfig, policyErrors, CONFIG_PATH, ask, checkLivePricing, PaidCostError, PLAN_KIND } from "./llm/free_router.mjs";
import { resetFreeReader } from "search-loop/free-reader";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOC = "docs/cost/zero-paid-llm.md";
const PRODUCT = "config/product_inference.json";
const ROUTER = "scripts/llm/free_router.mjs";
const SCAN_ROOTS = ["scripts", "src", "supabase", ".github/workflows"];
const CODE = /\.(m?[jt]sx?|py|ya?ml|md)$/;
/** Files allowed to name a provider endpoint: the router, the two manifests, this check, the doc. */
const ALLOWED = new Set([ROUTER, CONFIG_PATH.replace(`${ROOT}/`, ""), PRODUCT, "scripts/check-llm-routing.mjs", DOC]);

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

function filesUnder(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  for (const d of fs.readdirSync(abs, { withFileTypes: true })) {
    const next = path.join(rel, d.name);
    if (d.name === "node_modules" || d.name === "dist" || d.name.startsWith(".")) continue;
    if (d.isDirectory()) out.push(...filesUnder(next));
    else if (CODE.test(d.name)) out.push(next);
  }
  return out;
}

/** Every provider endpoint named in a file that is not allowed to name one, with its lane if recorded. */
export function unrecordedEndpoints(files, markers, recorded, readFile = read) {
  const out = [];
  for (const rel of files) {
    if (ALLOWED.has(rel)) continue;
    const text = readFile(rel);
    for (const marker of markers) {
      if (!new RegExp(marker).test(text)) continue;
      const bare = marker.replace(/\\/g, "").replace(/\/api$/, "").replace(/\/\*.*$/, "");
      if (recorded.some((e) => e.includes(bare) || bare.includes(e))) continue;
      out.push(`${rel} calls ${bare}, which is in neither ${ROUTER} nor ${PRODUCT}`);
    }
  }
  return out;
}

/** The router on the real shared reader: a stub plan, a stubbed provider, no network. Returns failures. */
export async function routerCases() {
  const FREE = "test/free-model:free";
  const plan = {
    version: 1, cooldownMinutes: 1, geminiKeyPool: ["ZP_TEST_GEMINI_KEY"],
    models: { gemini_free: ["gemini-test"], openrouter_free: [FREE], workers_ai: "@cf/test" },
    lanes: { gemini_free: { pay: "free" }, openrouter_free: { pay: "free" }, claude_api: { pay: "capped" } },
    kinds: { 4: { name: "public_bulk", order: [{ lane: "gemini_free" }, { lane: "openrouter_free" }, { lane: "claude_api" }] } },
  };
  const env = { OPENROUTER_API_KEY: "k" };
  const config = readConfig();
  const resp = (status, body) => async () => ({ ok: status < 300, status, headers: new Headers(), json: async () => body, text: async () => JSON.stringify(body) });
  const run = async (o) => { resetFreeReader(); return ask("TEST prompt", { config, plan, env, ...o }); };
  const throwsPaid = async (o) => { try { await run(o); return false; } catch (e) { return e instanceof PaidCostError; } };
  const out = [];
  const check = (what, ok) => { console.log(`${ok ? "ok  " : "FAIL"} ${what}`); if (!ok) out.push(what); };

  const calls = [];
  const r1 = await run({ fetchImpl: async (url) => { calls.push(String(url)); return { ok: false, status: 503, headers: new Headers(), json: async () => ({ error: { message: "down" } }), text: async () => "{}" }; } });
  check(`every $0 lane down ends in NO_FREE_MODEL, nothing generated (got ${r1.stop})`, r1.ok === false && r1.stop === "NO_FREE_MODEL" && !("text" in r1));
  check("only the plan's $0 lane was called", calls.length > 0 && calls.every((u) => u.includes("openrouter.ai")));
  let fetched = false;
  const nokey = await run({ env: {}, fetchImpl: async () => { fetched = true; return {}; } });
  check(`no key ends in FREE_MODEL_KEY_MISSING with no network call (got ${nokey.stop}, fetched=${fetched})`, nokey.ok === false && nokey.stop === "FREE_MODEL_KEY_MISSING" && !fetched);
  resetFreeReader({ plan: true });
  const noplan = await ask("TEST prompt", { config, env, fetchImpl: async () => { throw new Error("offline"); } });
  check(`an unreadable model plan ends in MODEL_PLAN_UNREADABLE (got ${noplan.stop})`, noplan.ok === false && noplan.stop === "MODEL_PLAN_UNREADABLE");
  check("a reported cost throws PaidCostError", await throwsPaid({ fetchImpl: resp(200, { model: FREE, choices: [{ message: { content: "hi" } }], usage: { cost: 0.0003 } }) }));
  check("an answer from a model off the plan throws PaidCostError", await throwsPaid({ fetchImpl: resp(200, { model: "openai/gpt-4o-mini", choices: [{ message: { content: "hi" } }], usage: { cost: 0 } }) }));
  const ok = await run({ fetchImpl: resp(200, { model: FREE, choices: [{ message: { content: "hi" } }], usage: { cost: 0 } }) });
  check("a $0 answer from the plan comes back OK", ok.ok === true && ok.model === FREE && ok.lane === "openrouter_free" && ok.text === "hi");
  const priced = await checkLivePricing({ check: async () => { throw new Error("offline"); } });
  check("an unreadable pricing check is FAIL, never free", priced.ok === false && priced.problems.length > 0);
  let refused = false;
  try { await ask("TEST prompt", { config: { ...config, models: [{ id: "openai/gpt-4o-mini" }] }, plan, env, fetchImpl: async () => { throw new Error("must not be called"); } }); } catch (e) { refused = e.code === "POLICY_REFUSED"; }
  check("a config with its own model list is refused before any call", refused);
  return out;
}

async function selfTest() {
  const markers = ["api\\.openai\\.com", "ai\\.gateway\\.lovable\\.dev"];
  const recorded = ["ai.gateway.lovable.dev"];
  const cases = [
    ["a recorded endpoint in an unlisted file passes", { "src/x.ts": "fetch('https://ai.gateway.lovable.dev/v1')" }, 0],
    ["an unrecorded endpoint is caught", { "src/x.ts": "fetch('https://api.openai.com/v1')" }, 1],
    ["a file with no endpoint passes", { "src/x.ts": "const a = 1" }, 0],
    ["the router itself is not scanned", { [ROUTER]: "fetch('https://api.openai.com/v1')" }, 0],
  ];
  let bad = 0;
  for (const [what, tree, want] of cases) {
    const got = unrecordedEndpoints(Object.keys(tree), markers, recorded, (f) => tree[f]).length;
    const ok = want === 0 ? got === 0 : got >= 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${what} (${got} finding${got === 1 ? "" : "s"})`);
    if (!ok) bad += 1;
  }
  const broken = policyErrors({ ...readConfig(), policy: { ...readConfig().policy, max_cost_usd: 0.01 } });
  const listed = policyErrors({ ...readConfig(), models: [{ id: "anthropic/claude-opus-4", pricing: { prompt: "15", completion: "75" }, context_length: 200000 }] });
  for (const [what, errs] of [["a non-zero max_cost_usd is refused", broken], ["a model list coming back into the config is refused", listed]]) {
    const ok = errs.length >= 1;
    console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
    if (!ok) bad += 1;
  }
  bad += (await routerCases()).length;
  if (bad) { console.error(`check-llm-routing --self-test: ${bad} case(s) failed`); process.exit(1); }
  console.log("check-llm-routing --self-test: every case behaved");
}

async function main() {
  if (process.argv.includes("--self-test")) return selfTest();
  const errors = [];
  const config = readConfig();
  errors.push(...policyErrors(config).map((e) => `config/llm_routing.json: ${e}`));

  if (!exists(DOC)) errors.push(`${DOC} is missing (the rule has nowhere to live)`);
  else if (!/nothing paid/i.test(read(DOC))) errors.push(`${DOC} no longer says "nothing paid"`);
  if (!/nothing paid/i.test(read("CLAUDE.md"))) errors.push('CLAUDE.md no longer says "nothing paid"');
  if (!exists(PRODUCT)) errors.push(`${PRODUCT} is missing (the product lane must stay recorded)`);

  const markers = config.provider_endpoint_markers ?? [];
  if (!markers.length) errors.push("config/llm_routing.json lists no provider_endpoint_markers, so nothing can be scanned for");
  const recorded = (JSON.parse(read(PRODUCT)).paid_lanes ?? []).flatMap((l) => l.provider_endpoints ?? []);
  const files = SCAN_ROOTS.flatMap(filesUnder);
  if (!files.length || !markers.length) {
    console.error(`check-llm-routing scanned nothing (${files.length} files, ${markers.length} markers)`);
    process.exit(1);
  }
  errors.push(...unrecordedEndpoints(files, markers, recorded));

  // 5. The one model plan. A check that cannot run is a failure, never a pass.
  const plan = spawnSync(process.execPath, [path.join(ROOT, "node_modules/search-loop/bin/model-call-check.mjs"), "--root", ROOT], { encoding: "utf8" });
  if (plan.status !== 0) {
    const lines = `${plan.stdout ?? ""}${plan.stderr ?? ""}`.split("\n").filter((l) => /^[A-Z_]+ |FAIL/.test(l));
    errors.push(...(lines.length ? lines : [`model-call-check did not run (exit ${plan.status}, ${plan.error?.message ?? "no output"})`]).map((l) => `model plan: ${l}`));
  } else console.log(plan.stdout.trim());

  if (errors.length) {
    for (const e of errors) console.error(`FAIL ${e}`);
    console.error(`check-llm-routing: ${errors.length} problem(s)`);
    process.exit(1);
  }
  console.log(`check-llm-routing OK: models from the model plan (kind ${PLAN_KIND}), max_cost_usd 0, ${files.length} files scanned for ${markers.length} provider endpoints, ${recorded.length} recorded product endpoint(s)`);
}

main().catch((err) => { console.error(`check-llm-routing failed: ${err.stack || err}`); process.exit(1); });
