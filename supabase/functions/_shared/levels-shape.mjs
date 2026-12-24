// The shape of a saved learner, shared by the `levels` edge function and the app, so both ends agree
// on codes, labels and what may be kept. Nothing here reads or writes anything.

export const LANGS = ["en", "es"];
export const AGE_BANDS = ["under13", "teen", "adult"];
export const SKILLS = ["reading", "writing", "math"];
export const TOP_GRADE = 13;
export const GROUP_MAX = 100;

/** Codes to read off paper and type: no 0/O, 1/I/L. */
export const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const CODE_LENGTH = { learner: 16, leader: 16, join: 12 };

/** A new random code. `random` fills a byte array (crypto.getRandomValues). */
export function makeCode(kind, random = (a) => crypto.getRandomValues(a)) {
  const want = CODE_LENGTH[kind];
  const top = 256 - (256 % ALPHABET.length); // bytes above this would favour the first letters
  let out = "";
  while (out.length < want) {
    for (const b of random(new Uint8Array(want))) {
      if (b < top && out.length < want) out += ALPHABET[b % ALPHABET.length];
    }
  }
  return out;
}

/** What a person typed, as the code it means, or null. Spaces, dashes and small letters are fine. */
export function readCode(typed, kind) {
  if (typeof typed !== "string" || typed.length > 80) return null;
  const code = typed.toUpperCase().replace(/[\s\-–—]/g, "");
  if (code.length !== CODE_LENGTH[kind]) return null;
  return [...code].every((c) => ALPHABET.includes(c)) ? code : null;
}

export const showCode = (code) => code.match(/.{1,4}/g).join("-");

// A label is "a-b": word a of the first list, animal b of the second. The Spanish animals are all
// masculine, so every Spanish describing word agrees with every one of them.
export const WORDS_A = {
  en: ["Blue", "Green", "Red", "Gold", "White", "Purple", "Orange", "Silver", "Yellow", "Teal", "Happy", "Brave", "Quick", "Calm", "Bright", "Clever", "Kind", "Sunny", "Cheerful", "Gentle", "Swift", "Bold", "Lucky", "Quiet"],
  es: ["Azul", "Verde", "Rojo", "Dorado", "Blanco", "Morado", "Naranja", "Plateado", "Amarillo", "Turquesa", "Alegre", "Valiente", "Veloz", "Tranquilo", "Brillante", "Listo", "Amable", "Soleado", "Risueño", "Gentil", "Ágil", "Audaz", "Suertudo", "Callado"],
};
export const WORDS_B = {
  en: ["Fox", "Bear", "Tiger", "Lion", "Wolf", "Owl", "Hawk", "Toucan", "Dolphin", "Penguin", "Koala", "Panda", "Beaver", "Deer", "Horse", "Rabbit", "Parrot", "Swan", "Crab", "Hummingbird", "Badger", "Bison", "Camel", "Elephant", "Gecko", "Jaguar", "Lynx", "Moose", "Octopus", "Pelican", "Raccoon", "Salmon"],
  es: ["Zorro", "Oso", "Tigre", "León", "Lobo", "Búho", "Halcón", "Tucán", "Delfín", "Pingüino", "Koala", "Panda", "Castor", "Ciervo", "Caballo", "Conejo", "Loro", "Cisne", "Cangrejo", "Colibrí", "Tejón", "Bisonte", "Camello", "Elefante", "Geco", "Jaguar", "Lince", "Alce", "Pulpo", "Pelícano", "Mapache", "Salmón"],
};

export function makeLabel(random = Math.random) {
  return `${Math.floor(random() * WORDS_A.en.length)}-${Math.floor(random() * WORDS_B.en.length)}`;
}

export function isLabel(label) {
  const m = typeof label === "string" && /^(\d{1,2})-(\d{1,2})$/.exec(label);
  return !!m && Number(m[1]) < WORDS_A.en.length && Number(m[2]) < WORDS_B.en.length;
}

export function labelName(label, lang) {
  if (!isLabel(label)) return "?";
  const [a, b] = label.split("-").map(Number);
  return lang === "es" ? `${WORDS_B.es[b]} ${WORDS_A.es[a]}` : `${WORDS_A.en[a]} ${WORDS_B.en[b]}`;
}

const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const only = (v, keys) => isObject(v) && Object.keys(v).every((k) => keys.includes(k));
const grade = (g) => Number.isInteger(g) && g >= 1 && g <= TOP_GRADE;
const grades = (v) => Array.isArray(v) && v.length <= TOP_GRADE && v.every(grade);
const day = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
/** The days a Level Check went badly: a grade and at most two calendar days. */
const missed = (m) => only(m, ["grade", "days"]) && grade(m.grade) && Array.isArray(m.days) && m.days.length <= 2 && m.days.every(day);

/** True when `levels` holds levels and nothing else. Anything unknown is refused, not dropped. */
export function isLevels(levels) {
  return only(levels, LANGS) && Object.values(levels).every((subjects) =>
    only(subjects, SKILLS) && Object.values(subjects).every((s) =>
      only(s, ["level", "passed", "pieces", "refresh", "missed"]) &&
      (s.missed === undefined || missed(s.missed)) &&
      (s.refresh === undefined || typeof s.refresh === "boolean") &&
      (s.level === null || (Number.isInteger(s.level) && s.level >= 0 && s.level <= TOP_GRADE)) &&
      grades(s.passed) && grades(s.pieces)));
}
