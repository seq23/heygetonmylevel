// This site's addresses, read from config/site.json (the one place they live).
import { readFileSync } from "node:fs";

export const site = JSON.parse(readFileSync(new URL("../config/site.json", import.meta.url), "utf8"));
export const APP = site.app;
export const LEARN = site.learn;
export const hostOf = (origin) => new URL(origin).host;

// `node scripts/site.mjs app|learn` prints the host, for the shell steps in .github/.
if (process.argv[1]?.endsWith("/scripts/site.mjs")) {
  const origin = { app: APP, learn: LEARN }[process.argv[2]];
  if (!origin) { console.error("usage: site.mjs <app|learn>"); process.exit(2); }
  console.log(hostOf(origin));
}
