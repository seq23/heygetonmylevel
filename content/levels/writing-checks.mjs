// The only writing checks that may be listed in src/writing.txt (K lines). Each is plain string work,
// free and offline. They find things to look at; they never grade, and the screen says "check this".
const sentences = (t) => t.split(/(?<=[.!?])["'”’)]?\s+/).map((s) => s.trim()).filter(Boolean);
const words = (t) => t.match(/[A-Za-zÀ-ÿ0-9'’-]+/g) ?? [];
const paragraphs = (t) => t.split(/\n+/).map((p) => p.trim()).filter(Boolean);
const has = (t, list) => list.some((w) => new RegExp(`(^|[^A-Za-z])${w}([^A-Za-z]|$)`, "i").test(t));

// A letter's sign-off ("From," then a name, or "Love, Sam") is not a sentence and needs no end mark.
const beforeSignOff = (t) => {
  const lines = paragraphs(t);
  const short = (l = "") => words(l).length <= 4 && !/[.!?]["'”’)]?$/.test(l);
  const closing = (l) => /^(sincerely|thank you|thanks|regards|best|from|love|your)\b/i.test(l);
  const [above = "", last = ""] = lines.slice(-2);
  let drop = 0;
  if (short(last) && closing(last) && last.includes(",")) drop = 1;
  else if (short(last) && short(above) && (above.endsWith(",") || closing(above))) drop = 2;
  return drop && lines.length > drop ? lines.slice(0, -drop).join("\n") : t;
};

export const checks = {
  // every sentence starts with a capital letter or a number
  capitals: (t) => sentences(t).length > 0 && sentences(t).every((s) => /^["'“‘(]?[A-Z0-9]/.test(s)),
  // the last sentence has an end mark
  endmarks: (t) => /[.!?]["'”’)]?\s*$/.test(beforeSignOff(t)),
  // the same word typed twice in a row
  norepeat: (t) => !/\b([A-Za-z]+)\s+\1\b/i.test(t),
  // at least N words / sentences / paragraphs
  minwords: (t, n) => words(t).length >= +n,
  minsentences: (t, n) => sentences(t).length >= +n,
  minparagraphs: (t, n) => paragraphs(t).length >= +n,
  // no sentence longer than N words
  maxsentencewords: (t, n) => sentences(t).every((s) => words(s).length <= +n),
  // at least N commas
  mincommas: (t, n) => (t.match(/,/g) ?? []).length >= +n,
  // a quotation with a matching pair of double quote marks
  quote: (t) => /"[^"]+"|“[^”]+”/.test(t),
  // uses at least one of a list, written as any:because,since
  any: (t, list) => has(t, list.split(",").map((w) => w.replaceAll("_", " "))),
  // opens with a greeting line and ends with a closing line
  letterparts: (t) => {
    const p = paragraphs(t);
    return p.length >= 3 && /^(dear|hello|hi|good (morning|afternoon))\b.*[,:]$/i.test(p[0]) &&
      /^(sincerely|thank you|thanks|regards|best|from|your)\b/i.test(p[p.length - 2] ?? "");
  },
};

// ---- Spanish. Same names, Spanish rules: any letter may carry an accent, ñ is a letter, questions and
// exclamations open with ¿ ¡, days/months/languages stay lower case (only a sentence start is checked).
const esWords = (t) => t.match(/[\p{L}\p{N}'’-]+/gu) ?? [];
// Titles that never end a sentence, and short forms that end one only when a capital follows.
const ES_TITLE = /(^|[^\p{L}])(Sr|Sra|Srta|Dr|Dra|Lic|Prof|p|ej|EE)\.$/u;
const ES_SHORT = /(\.\.\.|…|(^|[^\p{L}])(etc|aprox|núm|pág|Ud|Uds|a\.\s?m|p\.\s?m|UU)\.)["'”’»)]*$/iu;
const esSentences = (t) => {
  const out = [];
  for (const line of paragraphs(t)) {
    const parts = line.split(/(?<=[.!?…]["'”’»)]*)\s+/).map((s) => s.trim()).filter(Boolean);
    const start = out.length;
    for (const part of parts) {
      const prev = out.length > start ? out[out.length - 1] : "";
      const goesOn = /^[^\p{Lu}\p{Ll}\p{N}]*[\p{Ll}\p{N}]/u.test(part);
      // "—¿Vienes? —preguntó Ana." the narrator's tag after a dash belongs to the line before it.
      const tag = prev && /^[—–-]\s*\p{Ll}/u.test(part) && /[—–-]/.test(prev);
      if (prev && (ES_TITLE.test(prev) || tag || (goesOn && ES_SHORT.test(prev)))) out[out.length - 1] = `${prev} ${part}`;
      else out.push(part);
    }
  }
  return out;
};
const ES_CLOSING = /^(atentamente|muy atentamente|saludos|un saludo|un cordial saludo|reciba un cordial saludo|un abrazo|abrazos|un fuerte abrazo|con cariño|cariños|con afecto|afectuosamente|besos|gracias|muchas gracias|mil gracias|cordialmente|sinceramente|hasta pronto|hasta luego|nos vemos|con respeto|respetuosamente|tu amig[oa]|su amig[oa]|quedo atent[oa]|sin otro particular|le saluda)(?![\p{L}])/iu;
const ES_GREETING = /^(muy\s+)?(querid[oa]s?|estimad[oa]s?|apreciad[oa]s?|hola|buenos días|buenas (tardes|noches)|a quien corresponda|señora?|señorita|sra?\.)(?![\p{L}])[^\n]*[:,]$/iu;
const esBeforeSignOff = (t) => {
  const lines = paragraphs(t);
  const closing = (l) => ES_CLOSING.test(l);
  const short = (l = "") => (closing(l) ? esWords(l).length <= 8 : esWords(l).length <= 5 && !/[.!?…]["'”’»)]*$/.test(l));
  const [above = "", last = ""] = lines.slice(-2);
  let drop = 0;
  if (short(last) && closing(last) && /[,.]/.test(last)) drop = 1;
  else if (short(last) && short(above) && (above.endsWith(",") || closing(above))) drop = 2;
  return drop && lines.length > drop ? lines.slice(0, -drop).join("\n") : t;
};
// Accents do not decide whether a linking word was used; ñ stays its own letter.
const bare = (s) => s.normalize("NFD").replace(/[\u0301\u0308]/g, "").normalize("NFC");

export const spanishChecks = {
  ...checks,
  capitals: (t) => {
    const all = esSentences(t);
    return all.length > 0 && all.every((s) => /^[¿¡«“"'‘(\[—–\-\s]*[\p{Lu}\p{N}]/u.test(s));
  },
  // every ? and ! has its opening ¿ or ¡, and every opening one is closed. ¡Qué dices? is allowed.
  openmarks: (t) => {
    let open = 0;
    for (const [run] of t.replace(/\([?!]\)/g, "").matchAll(/[¿¡]+|[?!]+/g)) {
      if (/[¿¡]/.test(run)) open++;
      else if (open-- === 0) return false;
    }
    return open === 0;
  },
  endmarks: (t) => /[.!?…]["'”’»)]*\s*$/.test(esBeforeSignOff(t)),
  // only words that are never right twice: "para para", "como como" and "vino vino" can be correct Spanish
  norepeat: (t) => !/(?<![\p{L}\p{N}])(el|los|las|unos|unas|de|del|al|en|con|por|mi|su|tu|y|o)\s+\1(?![\p{L}\p{N}])/iu.test(t),
  minwords: (t, n) => esWords(t).length >= +n,
  minsentences: (t, n) => esSentences(t).length >= +n,
  maxsentencewords: (t, n) => esSentences(t).every((s) => esWords(s).length <= +n),
  // quote marks of any style, or a line of dialogue that opens with a dash
  quote: (t) => /"[^"]+"|“[^”]+”|«[^»]+»|(^|:)\s*[—–-]\s*[¿¡]?\p{L}/mu.test(t),
  any: (t, list) => list.split(",").some((w) => new RegExp(`(^|[^\\p{L}])${bare(w.replaceAll("_", " "))}([^\\p{L}]|$)`, "iu").test(bare(t))),
  letterparts: (t) => {
    const p = paragraphs(t);
    const closes = (l = "") => ES_CLOSING.test(l) && esWords(l).length <= 8;
    return p.length >= 3 && ES_GREETING.test(p[0]) && (closes(p[p.length - 2]) || closes(p[p.length - 1]));
  },
};

export const runCheck = (spec, text, lang = "en") => {
  const [name, arg] = spec.split(/:(.*)/s);
  const set = lang === "es" ? spanishChecks : checks;
  if (!set[name]) throw new Error(`unknown check ${name}`);
  return set[name](lang === "es" ? text.normalize("NFC") : text, arg);
};

// One text that passes and one that fails, for check.mjs --self-test.
export const samples = {
  capitals: ["The bus is late.", "the bus is late."],
  endmarks: ["The bus is late.", "The bus is late"],
  norepeat: ["The bus is late.", "The the bus is late."],
  "minwords:4": ["The bus is late.", "Bus late."],
  "minsentences:2": ["It rained. We stayed.", "It rained."],
  "minparagraphs:2": ["One.\n\nTwo.", "One. Two."],
  "maxsentencewords:5": ["The bus is late.", "The bus is very late again today."],
  "mincommas:1": ["Yes, it is.", "Yes it is."],
  quote: ['She said, "Wait here."', "She said to wait."],
  "any:because,for_example": ["We left because it rained.", "We left."],
  letterparts: ["Dear Manager,\nI need Friday off.\nThank you,\nA worker", "I need Friday off."],
};
