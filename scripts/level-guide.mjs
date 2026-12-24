// Writes src/levels/guide.mjs: what each grade is really asked behind each level door, by skill group.
//   node scripts/level-guide.mjs
// The list in content/levels/skills.json is the plan; a group is named here only when the door has
// questions or a writing task for it (scripts/page-faq.test.mjs rebuilds this and compares).
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { rng } from "../content/levels/math-gen/lib.mjs";
import math from "../src/levels/data/math.mjs";

const json = (path) => JSON.parse(readFileSync(path, "utf8"));

export function levelGuide() {
  const { levels } = json("content/levels/skills.json");
  const writing = new Map(json("content/levels/writing.json").grades.map((g) => [g.grade, [g.sentence.module, g.composing.module]]));
  const draws = rng(7);
  /** A math template that needs a picture is never asked. */
  const asked = (templates, skill) => {
    const template = templates.find((t) => skill.id.endsWith(`.${t[0]}`));
    for (let tries = 0; template && tries < 60; tries++) {
      const x = template[7](draws);
      if (x) return !String(x.q).startsWith("Drawn:");
    }
    return false;
  };
  const used = {
    reading: () => true,
    writing: (m, grade) => writing.get(grade).includes(m.id),
    math: (m, grade) => m.skills.some((skill) => asked(math[grade - 1], skill)),
  };
  return Object.fromEntries(Object.entries(used).map(([subject, keep]) => [subject, Object.fromEntries(
    [["en", "title"], ["es", "titleEs"]].map(([lang, key]) => [lang, levels.map((l) => l.doors[subject].filter((m) => keep(m, l.grade)).map((m) => m[key]))]),
  )]));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync("src/levels/guide.mjs", `// Made by scripts/level-guide.mjs. Do not edit by hand.
// Skill groups asked at each grade, 1st grade first and college last.
export const GUIDE = ${JSON.stringify(levelGuide())};
`);
}
