// A page that calls navigate() while it renders and returns null shows a blank screen when it is opened or refreshed
// directly: React Router ignores navigate() on the first render (found live on /select-level, 14 Dec 2026).
// Pages redirect with <Navigate to="/" replace />.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const PAGES = new URL("../src/pages/", import.meta.url);
const blank = (src) => /navigate\([^;]*\);\s*return null;/.test(src);

test("the check sees the fault it guards", () => {
  assert.ok(blank('if (!session) {\n navigate("/");\n return null;\n}'));
});

test("no page redirects by navigating during render", () => {
  const files = readdirSync(PAGES).filter((f) => f.endsWith(".tsx"));
  assert.ok(files.length >= 10, "read the pages folder");
  assert.deepEqual(files.filter((f) => blank(readFileSync(new URL(f, PAGES), "utf8"))), []);
});
