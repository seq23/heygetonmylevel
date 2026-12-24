// The site moved off heygetonmylevel's own .com (lapsed 11 Dec 2026) to config/site.json's
// addresses. These fail if the dead address comes back, if a file that cannot read site.json
// drifts from it, or if a dead host could pass. CI runs them after the build, so dist/ is read too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { APP, LEARN, hostOf, site } from "./site.mjs";
import { serving, verdict } from "./host-state.mjs";
import { windowsBefore } from "./search_intelligence/lib/gsc_client.mjs";
import { build as buildLearn } from "./learn-build.mjs";
import { tmpdir } from "node:os";

const OLD = ["heygetonmylevel", "com"].join(".");
const OLD_HOST_ADDRESS = ["heygetonmylevel", "lovable", "app"].join(".");
// Dated records: what was true, and measured, on the old address.
const RECORDS = /^(data\/search_intelligence\/|data\/search-loop\/(ai-misses|search-loop-week|discovery-receipt)\.json$|docs\/(heygetonmylevel-diagnosis|PAGE_QUALITY|SITE_ADDRESS)\.md$)/;
const text = (f) => readFileSync(f, "utf8");
const walk = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => join(d.parentPath, d.name));
const naming = (files, needle) => files.filter((f) => readFileSync(f).includes(needle));

test("no live file names the dead domain", () => {
  const files = execFileSync("git", ["ls-files"], { encoding: "utf8" }).trim().split("\n").filter((f) => !RECORDS.test(f) && existsSync(f));
  assert.ok(files.length > 100, `examined ${files.length} files`);
  assert.deepEqual(naming(files, OLD), []);
});

test("pages and policies send people to the site's address, not the host's", () => {
  const files = [...walk("src"), ...walk("docs/legal"), ...walk("public"), "index.html"];
  assert.deepEqual(naming(files, OLD_HOST_ADDRESS), []);
});

test("the built site names only the new address: canonical, sitemap, robots, share image", () => {
  assert.ok(existsSync("dist/index.html"), "run `bun run build` first: this test reads dist/");
  const files = walk("dist");
  assert.deepEqual(naming(files, OLD), []);
  const routes = JSON.parse(text("dist/prerender-routes.json"));
  assert.ok(routes.length >= 10, `${routes.length} routes`);
  for (const r of routes) {
    const html = text(r === "/" ? "dist/index.html" : `dist${r}/index.html`);
    const canonical = html.match(/<link[^>]+rel="canonical"[^>]*>/)?.[0].match(/href="([^"]+)"/)?.[1];
    assert.equal(canonical, `${APP}${r}`, `canonical of ${r}`);
    assert.ok(html.match(/property="og:image" content="([^"]+)"|content="([^"]+)"[^>]*property="og:image"/)?.[0].includes(`${APP}/`), `og:image of ${r}`);
  }
  const locs = [...text("dist/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, routes.map((r) => `${APP}${r}`));
  assert.ok(text("dist/robots.txt").includes(`Sitemap: ${APP}/sitemap.xml`));
});

test("the built reading guides name only the new addresses", () => {
  const { out, urls } = buildLearn({ out: mkdtempSync(join(tmpdir(), "learn-")) });
  assert.ok(urls.length >= 6, `${urls.length} urls`);
  assert.deepEqual(naming(walk(out), OLD), []);
  for (const u of urls) assert.ok(u.loc.startsWith(`${LEARN}/questions/`), u.loc);
  assert.ok(text(join(out, "robots.txt")).includes(`Sitemap: ${LEARN}/sitemap.xml`));
  // A redirect to a full address is how two hosts end up pointing at each other.
  const rules = text(join(out, "_redirects")).trim().split("\n").map((l) => l.split(" "));
  assert.ok(rules.length > 1);
  for (const [from, to] of rules) { assert.ok(to.startsWith("/questions/"), `${from} -> ${to}`); assert.notEqual(from, to); }
  const sources = new Set(rules.map(([from]) => from));
  for (const [from, to] of rules) assert.ok(!sources.has(to), `${from} -> ${to} is redirected again`);
});

test("files that cannot read config/site.json agree with it", () => {
  const entity = JSON.parse(text("entity.json"));
  assert.equal(entity.url, APP);
  assert.deepEqual(entity.own_hosts, [hostOf(APP)]);
  const loop = JSON.parse(text("search-loop.config.json"));
  assert.equal(loop.base_url, LEARN);
  assert.equal(loop.site, hostOf(LEARN));
  assert.equal(loop.publisher.url, APP);
  assert.equal(loop.gsc.site_url, `${LEARN}/`);
  assert.ok(loop.indexnow.key_location.startsWith(`${LEARN}/`));
  assert.ok(text("index.html").includes(`<meta property="og:url" content="${APP}/" />`));
});

test("the installed app and its service worker carry no fixed address", () => {
  const manifest = JSON.parse(text("public/manifest.json"));
  assert.equal(manifest.start_url, "/");
  for (const f of ["public/manifest.json", "public/sw.js"]) assert.ok(!/https?:\/\//.test(text(f)), f);
});

test("every contact address on the site is the privacy mailbox", () => {
  const files = [...walk("src"), ...walk("docs/legal"), "index.html"].filter((f) => /\.(tsx?|md|html)$/.test(f));
  const found = files.flatMap((f) => [...text(f).matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.(?:com|app|org|net)\b/g)].map((m) => m[0]));
  assert.ok(found.length > 5, `found ${found.length}`);
  assert.deepEqual([...new Set(found)], [site.contact]);
});

test("a host that is down, redirects, or serves something else is never live", async () => {
  const key = readdirSync("public").find((f) => /^[0-9a-f]{32}\.txt$/.test(f)).slice(0, -4);
  const answer = (status, body = "") => async () => new Response(status === 301 ? null : body, { status });
  assert.equal((await serving(APP, answer(200, key))).live, true);
  for (const bad of [answer(301), answer(500, key), answer(404), answer(200, "<html></html>"), answer(200, ""), async () => { throw new Error("ENOTFOUND"); }]) {
    assert.equal((await serving(APP, bad)).live, false);
  }
  const down = { live: false, why: "x" };
  assert.deepEqual([verdict(down, "2026-12-20", "2026-12-20").exit, verdict(down, "2026-12-20", "2026-12-20").live], [0, false]);
  assert.match(verdict(down, "2026-12-20", "2026-12-20").line, /NAMED STOP \[SITE_NOT_LIVE\]/);
  assert.equal(verdict(down, "2026-12-20", "2026-12-21").exit, 1);
  assert.equal(verdict({ live: true, why: "x" }, "2026-12-20", "2027-01-01").exit, 0);
});

test("every workflow that reads the live site waits for it to be live", () => {
  for (const [f, job] of [["post-deploy-live-check", "live"], ["indexnow-after-deploy", "submit"], ["search-console-daily", "collect"], ["weekly-outcome-report", "report"]]) {
    const yml = text(`.github/workflows/${f}.yml`);
    assert.match(yml, /run: node scripts\/host-state\.mjs app/, f);
    assert.match(yml, new RegExp(`\\n  ${job}:\\n    needs: host\\n    if: needs\\.host\\.outputs\\.live == 'true'\\n`), f);
  }
});

test("a week measured on the old address is kept under its own name, and only this address's same week is replaced", () => {
  const hist = { property: "old", windows: [{ end_date: "d1" }, { property: "new", end_date: "d1" }, { property: "new", end_date: "d0" }] };
  assert.deepEqual(windowsBefore(hist, "d1", "new"), [{ property: "old", end_date: "d1" }, { property: "new", end_date: "d0" }]);
  assert.deepEqual(windowsBefore({}, "d1", "new"), []);
});

test("no privacy wording promises a deletion the code cannot make, and the policy date is fixed", () => {
  const pages = ["src/pages/Privacy.tsx", "src/pages/PrivacyEs.tsx"];
  const copies = [...pages, "docs/legal/PRIVACY_POLICY.md", "docs/legal/TERMS_OF_SERVICE.md", "src/pages/Terms.tsx", "src/contexts/LanguageContext.tsx", "public/llms.txt"];
  const promise = /no pide tu nombre|no pedimos tu nombre|automatically deleted|does not ask for your name|not ask for your name or|no name or email asked|se borran? automáticamente|ephemeral|zero-PII|has been cleared|han sido eliminados/i;
  assert.deepEqual(copies.filter((f) => promise.test(text(f))), []);
  assert.deepEqual(pages.filter((f) => text(f).includes("new Date(")), []);
});
