#!/usr/bin/env node
/**
 * Is this site's address serving this repo's site yet? The workflows that read the live site
 * ask this first, so a site that is not up is never read as a pass.
 *
 *   node scripts/host-state.mjs <app|learn>
 *
 * Writes live=true|false to $GITHUB_OUTPUT. "Serving" means the IndexNow key file in this repo
 * comes back from the host, byte for byte, with no redirect.
 *   live                          -> exit 0, live=true: the checks run and are held hard
 *   not live, up to move_deadline -> exit 0, live=false, NAMED STOP [SITE_NOT_LIVE]: the checks
 *                                    are skipped, not passed (the address is still being set up)
 *   not live, after it            -> exit 1 [SITE_DOWN]
 */
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { site } from "./site.mjs";

const KEY = "06acc33193fad58e3b116f69d73bb6c6";

/** Any error, redirect or wrong body is "not live": never a pass. */
export async function serving(origin, fetchImpl = fetch) {
  const url = `${origin}/${KEY}.txt`;
  try {
    const res = await fetchImpl(url, { redirect: "manual", signal: AbortSignal.timeout(20_000) });
    if (res.status !== 200) return { live: false, why: `${url} answered ${res.status}` };
    if ((await res.text()).trim() !== KEY) return { live: false, why: `${url} does not serve this repo's key` };
    return { live: true, why: `${url} serves this repo's key` };
  } catch (error) {
    return { live: false, why: `${url} could not be read (${error?.cause?.code ?? error?.message ?? error})` };
  }
}

/** The deadline day itself is still inside the move; the day after is a failure. */
export function verdict({ live, why }, deadline, today) {
  if (live) return { live: true, exit: 0, line: `live: ${why}` };
  if (today <= deadline) return { live: false, exit: 0, line: `NAMED STOP [SITE_NOT_LIVE] ${why}. Nothing was checked. From the day after ${deadline} this is a failure. Steps: docs/SITE_ADDRESS.md` };
  return { live: false, exit: 1, line: `[SITE_DOWN] ${why}, and the move deadline ${deadline} has passed` };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const origin = { app: site.app, learn: site.learn }[process.argv[2]];
  if (!origin) { console.error("usage: host-state.mjs <app|learn>"); process.exit(2); }
  const v = verdict(await serving(origin), site.move_deadline, new Date().toISOString().slice(0, 10));
  console.log(v.exit ? `::error::${v.line}` : v.live ? v.line : `::warning::${v.line}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `live=${v.live}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${v.line}\n`);
  process.exit(v.exit);
}
