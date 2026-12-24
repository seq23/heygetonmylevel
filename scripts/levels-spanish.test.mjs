// Spanish writing checks: correct Spanish is never marked wrong, and each check goes red on a real mistake.
import assert from "node:assert/strict";
import test from "node:test";
import { runCheck } from "../content/levels/writing-checks.mjs";
import { rng } from "../content/levels/math-gen/lib.mjs";
import math from "../src/levels/data/math.mjs";
import { mathSource } from "../src/levels/questions.mjs";
import { deviceVoice } from "../src/levels/speech.mjs";
import { KEEP } from "../src/levels/keepWords.mjs";
import { FRONT, PATHS, WORDS } from "../src/levels/words.mjs";
import { midSentenceCapitals } from "./sentence-case.mjs";

const run = (spec, text) => runCheck(spec, text, "es");

const CORRECT = [
  "El autobús llega a las seis.",
  "¿Dónde está mi mochila?",
  "¡Qué frío hace hoy!",
  "El lunes empiezo las clases de inglés y en mayo termino.",
  "Ángela come piña. Óscar bebe agua.",
  "Él es el niño que vive en la esquina.",
  "Hola, Ana. ¿Cómo estás? Yo estoy muy bien.",
  "La Sra. Muñoz habló con el Dr. Peña ayer.",
  "Compré pan, leche, huevos, etc. para la semana.",
  "Llegamos a las 3 p. m. y salimos tarde.",
  "Hay frutas, p. ej. mangos y peras.",
  "—¿Vienes conmigo? —preguntó Luis.",
  "—¡Espera! —gritó su hermana—. Ya voy.",
  "Pensé que... tal vez no vendría.",
  "¡¿Qué hiciste?!",
  "Si llueve, ¿qué hacemos?",
  "Ella dijo: «Nos vemos el sábado».",
  "Vino vino de España y todos brindaron.",
  "No sé para qué sirve; para para que lo veas.",
  "Como como poco, me canso.",
  "En 2025 aprendí a nadar. 30 personas me vieron.",
  "¿Quién viene? Nadie. ¿Seguro? Sí.",
  "El pingüino y la cigüeña viven en el zoológico.",
  "Mañana, si hace sol, iremos al parque…",
];

test("correct Spanish passes capitals, opening marks, end marks and repeated words", () => {
  assert.ok(CORRECT.length >= 20);
  for (const text of CORRECT) {
    for (const spec of ["capitals", "openmarks", "endmarks", "norepeat"]) assert.equal(run(spec, text), true, `${spec} marked correct Spanish wrong: ${text}`);
  }
});

test("correct Spanish letters pass the letter parts and end marks", () => {
  for (const text of [
    "Querida abuela:\nTe escribo desde la escuela.\nUn abrazo,\nSofía",
    "Estimado señor Peña:\nQuisiera pedir el viernes libre.\nAtentamente,\nMarta Núñez",
    "Hola, Luis:\nEl sábado hay fiesta en mi casa. ¿Puedes venir?\nSaludos,\nAndrés",
    "Buenos días, señora Ruiz:\nGracias por su ayuda con el horario.\nAtentamente.\nLena",
    "A quien corresponda:\nLa luz de la calle no funciona desde el lunes.\nSin otro particular, le saluda atentamente.\nUn vecino",
  ]) {
    assert.equal(run("letterparts", text), true, text);
    assert.equal(run("endmarks", text), true, text);
    assert.equal(run("capitals", text), true, text);
  }
});

test("letters laid out the ways Spanish writers lay them out pass", () => {
  for (const text of [
    "¡Hola, abuela!\nHoy vi un pato en el parque.\nTe quiero mucho,\nSofía",
    "Mamá:\nYa hice la tarea.\nTu hija,\nAna",
    "Houston, 3 de mayo\nQuerido tío Juan:\nGracias por los libros.\nCon mucho cariño,\nLuis",
    "Querida Marta:\nMañana llego a las tres.\nNos vemos pronto,\nJosé\nP. D. Lleva el pan.",
    "Estimada maestra Ruiz:\nMi hijo no puede ir el lunes.\nMuchas gracias,\nLa señora Peña",
    "Querida abuela:\nLlego el sábado por la tarde.\nHasta el sábado,\nAndrés",
  ]) {
    assert.equal(run("letterparts", text), true, text);
  }
});

test("a quoted question or shout does not end the sentence around it", () => {
  for (const text of ["Ana gritó «¡Corre!» y salió.", "El niño preguntó «¿ya?» con calma.", "¡Hola, ¿cómo estás?!"]) {
    for (const spec of ["capitals", "openmarks", "endmarks"]) assert.equal(run(spec, text), true, `${spec}: ${text}`);
  }
});

test("counting, linking words and quotes read Spanish", () => {
  assert.equal(run("minwords:5", "El niño comió una piña."), true);
  assert.equal(run("minsentences:2", "¿Llueve? Sí, mucho."), true);
  assert.equal(run("minsentences:1", "La Sra. Ruiz llegó."), true);
  assert.equal(run("minsentences:2", "La Sra. Ruiz llegó."), false, "a title does not end a sentence");
  assert.equal(run("maxsentencewords:5", "El sol salió. La niña corrió."), true);
  assert.equal(run("any:porque,por_ejemplo", "Salí porque llovía."), true);
  assert.equal(run("any:despues,ademas", "Después cené. Además, leí."), true);
  assert.equal(run("any:también", "Tambien fui."), true, "a missing accent still shows the linking word was used");
  assert.equal(run("quote", "—Hola —dijo Ana."), true);
  assert.equal(run("quote", "Dijo: «Espera»."), true);
});

test("each Spanish check is red on a real mistake", () => {
  const wrong = [
    ["capitals", "el autobús llega tarde."],
    ["capitals", "Hoy llueve. mañana no."],
    ["capitals", "¿dónde estás?"],
    ["openmarks", "Dónde está mi mochila?"],
    ["openmarks", "Qué frío hace!"],
    ["openmarks", "¿Vienes mañana."],
    ["openmarks", "¿Vienes? O no?"],
    ["endmarks", "El autobús llega tarde"],
    ["norepeat", "Fui a la casa de de mi tía."],
    ["norepeat", "El el perro corre."],
    ["minwords:5", "Niña feliz."],
    ["minsentences:2", "Llovió mucho."],
    ["minparagraphs:2", "Uno. Dos."],
    ["maxsentencewords:5", "La niña pequeña corrió muy rápido hacia su casa."],
    ["mincommas:1", "Sí claro."],
    ["quote", "Dijo que esperara."],
    ["any:porque,además", "Salí temprano."],
    ["any:porque", "Vi un porquerizo."],
    ["letterparts", "Necesito el viernes libre."],
    ["letterparts", "Querida abuela:\nTe escribo hoy.\nMe voy a dormir."],
    ["letterparts", "Te escribo hoy.\nOtra línea.\nAtentamente,"],
    ["letterparts", "Querida abuela:\nHoy llueve.\nTe quiero contar algo."],
    ["letterparts", "Ayer fui al parque con mi perro y jugamos toda la tarde.\nHola, Ana:\nTe escribo.\nUn abrazo,\nLuis"],
  ];
  for (const [spec, text] of wrong) assert.equal(run(spec, text), false, `${spec} let a mistake through: ${text}`);
});

test("English checks are unchanged and do not know the Spanish-only one", () => {
  assert.equal(runCheck("capitals", "Él llegó."), false);
  assert.throws(() => runCheck("openmarks", "Why?"), /unknown check/);
  assert.throws(() => run("nope", "x"), /unknown check/);
});

/** Every key path of a word table, so one language can never miss a string the other has. */
const paths = (o, at = "") => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === "object" && !Array.isArray(v) ? paths(v, `${at}${k}.`) : [`${at}${k}:${typeof v}`]).sort();

test("Spanish has every screen string English has, and no page address is shared", () => {
  assert.deepEqual(paths(WORDS.es), paths(WORDS.en));
  assert.deepEqual(paths(FRONT.es), paths(FRONT.en));
  assert.deepEqual(paths(KEEP.es), paths(KEEP.en));
  assert.deepEqual(Object.keys(PATHS.es), Object.keys(PATHS.en));
  assert.equal(new Set([...Object.values(PATHS.en), ...Object.values(PATHS.es)]).size, 14);
});

/** Every string a table can put on a screen; a function is called with sample values. */
const strings = (v) => {
  if (typeof v === "string") return [v];
  if (typeof v === "function") {
    const said = [["math", 3], [3, 4, 5], [13, 1], [true, 2]].flatMap((args) => { try { return [v(...args)]; } catch { return []; } });
    assert.ok(said.length, `no sample call works for ${v}`);
    return said.flatMap(strings);
  }
  return v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];
};

test("Spanish screen strings do not use English capital rules", () => {
  const shown = [...strings(WORDS.es), ...strings(FRONT.es), ...strings(KEEP.es)];
  assert.ok(shown.length > 80, `only ${shown.length} strings read`);
  // Product and company names, button names and the Enter key keep their capitals.
  const keep = /HeyGetOnMyLevel|Time-2-Read|Cloudflare|Revisar mi texto|\bEnviar\b|\bIA\b|Enter|English/g;
  const bad = shown.filter((t) => typeof t === "string" && midSentenceCapitals(t.replace(keep, "x")).length);
  assert.deepEqual(bad, []);
});

test("Spanish math is the same draw as English, asked in Spanish", () => {
  const seeded = (seed) => { const r = rng(seed); return () => r.i(0, 999999) / 1000000; };
  let spanish = 0;
  let remainders = 0;
  for (let grade = 1; grade <= 13; grade++) {
    for (const age of ["under13", "adult"]) {
      for (let seed = 1; seed <= 6; seed++) {
        const en = mathSource(math, age, seeded(seed))(grade, 12, []);
        const es = mathSource(math, age, seeded(seed), "es")(grade, 12, []);
        assert.deepEqual(es.map((i) => [i.group, i.answer, i.choices.length]), en.map((i) => [i.group, i.answer, i.choices.length]), `grade ${grade}`);
        for (const [n, item] of es.entries()) {
          if (item.question !== en[n].question) spanish += 1;
          assert.doesNotMatch(item.choices.join(" | "), /\bremainder\b|\band\b/, item.group);
          if (item.choices.some((c) => c.includes(" residuo "))) remainders += 1;
        }
      }
    }
  }
  assert.ok(spanish > 1000, `only ${spanish} questions were in Spanish`);
  assert.ok(remainders > 0, "no remainder answer was drawn");
});

test("Spanish is read only by a Spanish voice on the device", () => {
  const voice = (lang, localService = true) => ({ name: lang, lang, localService });
  const synth = (voices) => ({ getVoices: () => voices });
  assert.equal(deviceVoice(synth([voice("en-US"), voice("es-MX")]), "es").lang, "es-MX");
  assert.equal(deviceVoice(synth([voice("en-US")]), "es"), null);
  assert.equal(deviceVoice(synth([voice("es-ES", false)]), "es"), null);
  assert.equal(deviceVoice(synth([voice("es-MX"), voice("en-GB")])).lang, "en-GB");
});
