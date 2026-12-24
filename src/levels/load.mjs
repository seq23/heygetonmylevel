// One download per subject, holding every grade and every age. It is fetched when the subject is
// opened, before the learner says anything, so no request depends on age, grade or answers.
import { ContentError } from "./questions.mjs";

const files = {
  reading: () => import("./data/reading.mjs"),
  writing: () => import("./data/writing.mjs"),
  math: () => import("./data/math.mjs"),
};

/** The Spanish pages download Spanish reading and writing. Math carries both languages in one file. */
export const esFiles = {
  reading: () => import("./data/reading-es.mjs"),
  writing: () => import("./data/writing-es.mjs"),
  math: () => import("./data/math.mjs"),
};

/** The subject's content, or ContentError when the file cannot be fetched or read. */
export async function loadSubject(subject, from = files) {
  try {
    const mod = await from[subject]();
    if (!mod?.default) throw new Error("empty file");
    return mod.default;
  } catch (error) {
    throw new ContentError(`${subject}: ${error?.message ?? error}`);
  }
}
