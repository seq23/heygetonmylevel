// The legal pages carry a fixed date. A date worked out when the page opens claims a change
// that never happened, so it must be typed by whoever changes the words.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = (name) => readFileSync(new URL(`../src/pages/${name}.tsx`, import.meta.url), "utf8");

for (const [name, date] of [
  ["Terms", /Last updated:\s*[A-Z][a-z]+ \d{1,2}, \d{4}/],
  ["Privacy", /Last updated:\s*[A-Z][a-z]+ \d{1,2}, \d{4}/],
  ["PrivacyEs", /Última actualización:\s*\d{1,2} de [a-z]+ de \d{4}/],
]) {
  test(`${name} shows a fixed last-updated date`, () => {
    assert.match(page(name), date);
    assert.doesNotMatch(page(name), /new Date\(|Date\.now\(/);
  });
}

test("both privacy pages say what happens with the microphone", () => {
  assert.match(page("Privacy"), /<strong>Microphone:/);
  assert.match(page("PrivacyEs"), /<strong>Micrófono:/);
});
