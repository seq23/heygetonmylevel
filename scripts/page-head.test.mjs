// Every prerendered page, as built: title and description lengths, unique titles, image alt text,
// breadcrumbs on inner pages and a way to reach a person from the homepage. Run after the build.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const routes = JSON.parse(readFileSync("dist/prerender-routes.json", "utf8"));
const page = (route) => readFileSync(join("dist", route, "index.html"), "utf8");
// Length is counted on the text a person reads, not on its HTML escapes.
const text = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

test("titles are 30 to 65 characters and no two pages share one", () => {
  assert.ok(routes.length > 1, "no prerendered routes");
  const titles = routes.map((route) => {
    const title = text(page(route).match(/<title[^>]*>([^<]*)<\/title>/)?.[1] ?? "");
    assert.ok(title.length >= 30 && title.length <= 65, `${route}: title is ${title.length} chars`);
    return title;
  });
  assert.equal(new Set(titles).size, titles.length, "two pages share a title");
});

test("each page has one meta description of 120 to 160 characters", () => {
  for (const route of routes) {
    const found = [...page(route).matchAll(/<meta[^>]*name="description"[^>]*content="([^"]*)"/g)];
    assert.equal(found.length, 1, `${route}: ${found.length} descriptions`);
    const { length } = text(found[0][1]);
    assert.ok(length >= 120 && length <= 160, `${route}: description is ${length} chars`);
  }
});

test("every image has alt text or is marked decorative", () => {
  for (const route of routes) {
    for (const [img] of page(route).matchAll(/<img\b[^>]*>/g)) {
      assert.ok(/\salt="[^"]+"/.test(img) || /aria-hidden="true"|role="presentation"/.test(img), `${route}: ${img}`);
    }
  }
});

test("every inner page has a breadcrumb trail", () => {
  for (const route of routes.filter((r) => r !== "/")) {
    assert.ok(page(route).includes('"@type":"BreadcrumbList"'), `${route}: no BreadcrumbList`);
  }
});

test("the homepage links a way to reach a person", () => {
  assert.match(page("/"), /href="mailto:[^"]+@[^"]+"/);
});
