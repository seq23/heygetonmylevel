// A tiny valid content set for `node check.mjs --self-test`, and one mutation per rule.
const pad = (n) => String(n).padStart(2, "0");
const L = "abcdefghijkl";
const NAMES = ["cat", "dog", "hen", "pig", "fox", "cow", "ram", "owl", "bee", "ant", "elk", "yak"];

export function fixture() {
  const levels = [3, 4].map((grade) => ({
    grade,
    doors: Object.fromEntries(["reading", "writing", "math"].map((door) => [door, [1, 2, 3, 4].map((m) => ({
      id: `${door}.g${pad(grade)}.m${m}`, title: "T", titleEs: "T", instruction: "Do", instructionEs: "Haz", ifHard: "Try", ifHardEs: "Prueba",
      skills: [1, 2].map((s) => ({ id: `${door}.g${pad(grade)}.m${m}.s${s}`, can: "I can do it.", canEs: "Puedo." })),
    }))])),
  }));
  const choices = (i) => [0, 1, 2, 3].map((c) => ({ text: `choice ${c} ${i}`, textEs: `opción ${c}`, correct: c === i % 4 }));
  const passage = (grade, audience, k) => {
    const a = NAMES[k], who = audience === "child" ? "small" : "tall";
    const text = grade === 3
      ? Array.from({ length: 10 }, (_, i) => `The ${a} ${who} ran ${a} to ${who} yellow garden ${a} near ${L[i]} ${who} ${a}.`).join(" ")
      : Array.from({ length: 9 }, (_, i) => `Every ${a} ${who} carried ${a} a ${who} basket of apples ${a} to ${who} market ${a} near ${L[i]} ${who} ${a}.`).join(" ");
    return {
      id: `r.g${pad(grade)}.${audience}.p${pad(k + 1)}`, grade, audience, title: `${a} ${audience} ${grade}`, kind: "story", source: "made up", text,
      questions: [0, 1, 2].map((q) => {
        const n = k * 3 + q;
        return {
          id: `r.g${pad(grade)}.${audience}.p${pad(k + 1)}.q${q + 1}`, skill: `reading.g${pad(grade)}.m${Math.floor((n % 8) / 2) + 1}.s${(n % 2) + 1}`,
          difficulty: grade, question: `What about ${a} ${audience} ${grade} ${q}?`, questionEs: "¿Qué?", why: "Because.", whyEs: "Porque.", choices: choices(n),
        };
      }),
    };
  };
  const reading = [3, 4].map((g) => ({ grade: g, passages: ["child", "adult"].flatMap((a) => Array.from({ length: 12 }, (_, k) => passage(g, a, k))) }));
  const phonics = {
    consonants: "bcdfghjklmnpqrstvwz".split("").map((l) => ({ letters: l, say: l, tip: "t", tipEs: "t" })),
    ladder: Array.from({ length: 16 }, (_, i) => ({
      id: `ladder.${i + 1}`, title: ["Silent e", "Heart Words", "Read a Real Page"][i] ?? `Step ${i}`, titleEs: "x", instruction: "x", instructionEs: "x",
      child: i === 3 ? ["oi", "oy"] : ["a"], adult: ["b"],
    })),
  };
  const writing = {
    grades: [{
      grade: 3, planned: ["writing.g03.m3", "writing.g03.m4"],
      sentence: { module: "writing.g03.m1", items: Array.from({ length: 16 }, (_, k) => k + 1).map((i) => ({ id: `w.q${i}`, skill: "writing.g03.m1.s1", question: "q", questionEs: "q", why: "w", whyEs: "w", choices: choices(i) })) },
      composing: { module: "writing.g03.m2", checks: ["capitals", "endmarks"], prompts: ["child", "teen", "adult"].map((age) => ({ id: `w.p.${age}`, age, prompt: "Tell about a meal.", promptEs: "Habla de una comida." })) },
    }],
  };
  const math = levels.flatMap((l) => l.doors.math.flatMap((m) => m.skills)).map((s) => `### ${s.id}\n- Ask: a\n- Numbers: n\n- Answer: a\n- Check: c\n- Wrong: w\n`).join("\n");
  return { skills: { levels }, reading, phonics, writing, math };
}

const p = (d, g = 0, i = 0) => d.reading[g].passages[i];
const q = (d) => p(d).questions[0];
export const breaks = [
  ["a set short one passage", /has 11 passages/, (d) => d.reading[0].passages.splice(0, 1)],
  ["strict mode fails on missing parts", /NOT BUILT/, () => {}],
  ["zero rows", /ZERO ROWS/, (d) => { d.skills = { levels: [] }; d.reading = []; }],
  ["duplicate id", /duplicate id/, (d) => { p(d, 0, 1).id = p(d).id; }],
  ["two right answers", /has 2 right answers/, (d) => { q(d).choices.find((c) => !c.correct).correct = true; }],
  ["no right answer", /has 0 right answers/, (d) => { q(d).choices.forEach((c) => { c.correct = false; }); }],
  ["two identical choices", /identical choices/, (d) => { q(d).choices[1].text = q(d).choices[0].text; }],
  ["three choices", /needs 4 choices/, (d) => { q(d).choices.splice(q(d).choices.findIndex((c) => !c.correct), 1); }],
  ["missing Spanish question", /missing questionEs/, (d) => { q(d).questionEs = ""; }],
  ["missing Spanish choice", /missing textEs/, (d) => { q(d).choices[0].textEs = ""; }],
  ["missing Spanish why", /missing whyEs/, (d) => { delete q(d).whyEs; }],
  ["missing Spanish skill line", /missing canEs/, (d) => { d.skills.levels[0].doors.math[0].skills[0].canEs = ""; }],
  ["missing Spanish instruction", /missing instructionEs/, (d) => { d.skills.levels[0].doors.reading[0].instructionEs = ""; }],
  ["duplicate passage", /duplicates/, (d) => { p(d, 0, 1).text = p(d).text; }],
  ["unknown skill", /is not a grade 3 reading skill/, (d) => { q(d).skill = "reading.g04.m1.s1"; }],
  ["difficulty out of range", /difficulty 9 out of range/, (d) => { q(d).difficulty = 9; }],
  ["difficulty not rising", /question difficulty does not rise/, (d) => { d.reading[0].passages.forEach((x) => x.questions.forEach((y) => { y.difficulty = 3.5; })); d.reading[1].passages.forEach((x) => x.questions.forEach((y) => { y.difficulty = 3.5; })); }],
  ["readability not rising", /readability estimate does not rise/, (d) => { d.reading[1].passages.forEach((x, i) => { x.text = d.reading[0].passages[i].text.replaceAll("garden", "meadow"); }); }],
  ["readability far from grade", /is far from grade/, (d) => { p(d).text = Array(12).fill("Internationalization responsibilities necessitate extraordinary organizational collaboration.").join(" "); }],
  ["passage far too short", /has 3 words/, (d) => { p(d).text = "A cat sat."; }],
  ["ages test different skills", /test different skills/, (d) => { p(d, 0, 12).questions[0].skill = "reading.g03.m4.s2"; }],
  ["a skill never tested", /never tests/, (d) => { d.skills.levels[0].doors.reading[0].skills.push({ id: "reading.g03.m1.s3", can: "I can x.", canEs: "x" }); }],
  ["skill line not an I can", /does not start/, (d) => { d.skills.levels[0].doors.math[0].skills[0].can = "Adds."; }],
  ["three modules", /has 3 modules/, (d) => { d.skills.levels[0].doors.math.pop(); }],
  ["ladder short", /15 steps/, (d) => { d.phonics.ladder.pop(); }],
  ["consonant with uh", /adds "uh"/, (d) => { d.phonics.consonants[2].say = "duh"; }],
  ["two vowels rule", /two-vowels/, (d) => { d.phonics.consonants[0].tip = "When two vowels go walking"; }],
  ["no adult words", /needs child words and adult words/, (d) => { d.phonics.ladder[0].adult = []; }],
  ["writing prompt asks a name", /personal information/, (d) => { d.writing.grades[0].composing.prompts[0].prompt = "Write your full name and your school."; }],
  ["unknown writing check", /unknown check/, (d) => { d.writing.grades[0].composing.checks.push("vibes"); }],
  ["writing missing an age", /no teen prompt/, (d) => { d.writing.grades[0].composing.prompts.splice(1, 1); }],
  ["writing back at eight questions", /has only 8 sentence items/, (d) => { d.writing.grades[0].sentence.items.splice(8); }],
  ["math template missing", /has no Wrong:/, (d) => { d.math = d.math.replace("\n- Wrong: w", ""); }],
];
