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

export const runCheck = (spec, text) => {
  const [name, arg] = spec.split(/:(.*)/s);
  if (!checks[name]) throw new Error(`unknown check ${name}`);
  return checks[name](text, arg);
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
