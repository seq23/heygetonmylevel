#!/usr/bin/env node
// The only door a model call may go through in this repo's own automation.
//
// Owner policy, 11 Oct 2026: "nothing should be paid". Which models run is the
// model plan (boss-os src/shared/models/chains.json, her yes 4 Dec 2026), read by
// the shared free reader (search-loop/free-reader): kind 4 (public_bulk), its $0
// lanes only, first to last. This file lists no models of its own. It refuses to
// load unless config/llm_routing.json keeps max_cost_usd 0, no paid fallback and
// no model list. When no free model answers it returns the reader's named stop
// (nothing generated). A non-zero cost, or an answer from a model off the plan,
// throws PaidCostError and fails the run loudly.
//
// Scope: scripts and workflows in this repository. The HeyGetOnMyLevel app's own
// inference in supabase/functions/generate-reading is a separate lane, funded by the Lovable project credit
// and recorded in config/product_inference.json; it does not come through here.
//
// CLI:
//   node scripts/llm/free_router.mjs --check          the plan reads and kind 4's OpenRouter models are still $0
//   node scripts/llm/free_router.mjs --check --ping   ...and one free model answers a marked TEST prompt
// Every CLI run prints exactly one `LLM_ROUTER_RECEIPT {...}` line.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { freeRead, checkFree, PaidCostError } from 'search-loop/free-reader';

export { PaidCostError };
export const PLAN_KIND = 4;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CONFIG_PATH = path.join(ROOT, 'config', 'llm_routing.json');

export function readConfig(file = CONFIG_PATH) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

// Every reason the routing config is not a $0-only policy. Empty means it is.
export function policyErrors(c) {
  const e = [];
  if (!c || typeof c !== 'object') return ['config/llm_routing.json is missing or not an object'];
  if (c.policy?.max_cost_usd !== 0) e.push(`policy.max_cost_usd must be exactly 0 (found ${JSON.stringify(c.policy?.max_cost_usd)})`);
  if (c.policy?.paid_fallback !== false) e.push('policy.paid_fallback must be false');
  if (c.policy?.read_by !== 'scripts/llm/free_router.mjs') e.push('policy.read_by must name this router');
  // A model list here would be a second source of truth beside the plan: refused.
  if ('models' in c) e.push('config lists models: the model plan (boss-os chains.json) is the only model list; remove "models"');
  return e;
}

export function loadPolicy(config = readConfig()) {
  const errors = policyErrors(config);
  if (errors.length) {
    const err = new Error(`llm routing policy refused: ${errors.join('; ')}`);
    err.code = 'POLICY_REFUSED';
    throw err;
  }
  return { kind: PLAN_KIND, config };
}

/**
 * Ask the model plan's kind 4, $0 lanes only. Returns
 * `{ ok: true, model, lane, text, attempts }`, or `{ ok: false, stop, named_stop, attempts }`
 * when no free model answered (nothing generated). Throws PaidCostError on any
 * reported cost or an answer from a model off the plan. Never reaches for a paid model.
 */
export async function ask(prompt, { maxTokens = 700, config, env = process.env, fetchImpl = globalThis.fetch, plan, read = freeRead } = {}) {
  loadPolicy(config ?? readConfig());
  const r = await read({ kind: PLAN_KIND, prompt, maxTokens, env, fetchImpl, plan });
  if (!r?.ok) {
    const stop = r?.stop || 'NO_FREE_MODEL';
    return { ok: false, stop, named_stop: `${stop}: ${r?.reason || 'the free reader returned no answer'}; nothing generated.`, attempts: r?.attempts || [] };
  }
  return { ok: true, model: r.model, lane: r.lane, text: r.text, attempts: r.attempts || [] };
}

// Keyless: the plan reads, kind 4 is known, and every OpenRouter model it runs is
// still listed at $0. A model that now costs money, or a plan or price list that
// cannot be read, is FAIL; nothing here ever counts as free by default.
export async function checkLivePricing({ fetchImpl = globalThis.fetch, ping = false, env = process.env, check = checkFree } = {}) {
  let r;
  try { r = await check({ kind: PLAN_KIND, ping, env, fetchImpl }); } catch (err) { return { ok: false, problems: [String(err?.message || err)], notes: [] }; }
  return { ok: r?.ok === true, problems: r?.problems || ['checkFree returned nothing'], notes: r?.notes || [], receipt: r?.receipt };
}

// ─── CLI: --check (plan + live pricing), --ping (one real free call) ──────────

async function main(argv) {
  const receipt = { at: new Date().toISOString(), config: 'config/llm_routing.json', models_from: `model plan kind ${PLAN_KIND}` };
  try { loadPolicy(); receipt.policy = 'OK max_cost_usd=0'; }
  catch (err) { console.log(`LLM_ROUTER_RECEIPT ${JSON.stringify({ ...receipt, state: 'POLICY_REFUSED', why: err.message })}`); return 1; }
  const live = await checkLivePricing();
  receipt.lanes = live.receipt?.lanes;
  receipt.live_pricing = live.ok ? 'every OpenRouter model of the kind is still $0' : live.problems.join('; ');
  if (!live.ok) { console.log(`LLM_ROUTER_RECEIPT ${JSON.stringify({ ...receipt, state: 'PRICING_CHANGED' })}`); return 1; }
  if (!argv.includes('--ping')) { console.log(`LLM_ROUTER_RECEIPT ${JSON.stringify({ ...receipt, state: 'OK' })}`); return 0; }
  const r = await ask('TEST router health ping (an automated check, not a real request). Reply with the single word: ready', { maxTokens: 64 });
  // A missing key or every lane out is a named stop and exit 0 (as before); a paid
  // cost throws above and an unreadable plan or price list exits 1.
  if (!r.ok) { console.log(`LLM_ROUTER_RECEIPT ${JSON.stringify({ ...receipt, state: 'NAMED_STOP', named_stop: r.named_stop })}`); return 0; }
  console.log(`LLM_ROUTER_RECEIPT ${JSON.stringify({ ...receipt, state: 'OK', ping_lane: r.lane, ping_model: r.model, ping: r.text.trim().slice(0, 40), cost: 0 })}`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (err) => { console.error(`free-router failed: ${err.stack || err}`); process.exit(1); });
}
