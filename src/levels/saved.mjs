// The browser's half of saved levels, with no network and no screen in it, so it can be tested alone.
// A level only ever goes up here, as on the server: merging never lowers or drops one.
import { SUBJECTS, blank } from "./engine.mjs";

export const DEVICE_KEY = "levels.learner";
const LANGS = ["en", "es"];
const STOPS = ["not_found", "full", "permission_needed", "too_many", "age", "budget", "rounds"];

const union = (a, b) => [...new Set([...a, ...b])].sort((x, y) => x - y);
const higher = (a, b) => (a === null || a === undefined ? b ?? null : b === null || b === undefined ? a : Math.max(a, b));

/** What of this tab's records the server is sent: levels and met grades. Never drafts or questions. */
export function toSaved(all) {
  const out = {};
  for (const lang of LANGS) {
    for (const skill of SUBJECTS) {
      const r = all[lang][skill];
      if (r.level === null && !r.passed.length && !r.pieces.length && !r.missed) continue;
      (out[lang] ??= {})[skill] = {
        level: r.level, passed: union(r.passed, []), pieces: union(r.pieces, []),
        // Sent only once this tab or the server has said one way or the other: silence keeps the server's.
        ...(typeof r.refresh === "boolean" ? { refresh: r.refresh } : {}),
        ...(r.missed ? { missed: r.missed } : {}),
      };
    }
  }
  return out;
}

/** Bad Level Check days from this tab and the server. An empty list here means answered: it wins. */
function mergeMissed(here, there) {
  if (!here || !there) return here ?? there;
  if (here.grade !== there.grade || !here.days.length) return here;
  return { grade: here.grade, days: union(here.days, there.days).slice(-2) };
}

/** This tab's records with a saved learner's levels folded in. */
export function mergeSaved(all, saved) {
  return Object.fromEntries(LANGS.map((lang) => [lang, Object.fromEntries(SUBJECTS.map((skill) => {
    const r = all[lang][skill];
    const s = saved?.[lang]?.[skill];
    const refresh = r.refresh ?? s?.refresh;
    const missed = mergeMissed(r.missed, s?.missed);
    return [skill, s ? { ...r, level: higher(r.level, s.level), passed: union(r.passed, s.passed ?? []), pieces: union(r.pieces, s.pieces ?? []),
      ...(refresh === undefined ? {} : { refresh }), ...(missed ? { missed } : {}) } : r];
  }))]));
}

export const emptyRecords = () => Object.fromEntries(LANGS.map((lang) => [lang, Object.fromEntries(SUBJECTS.map((s) => [s, blank()]))]));

/** True when this tab holds something the server does not. */
export function hasNews(now, synced) {
  return LANGS.some((lang) => SUBJECTS.some((skill) => {
    const a = now?.[lang]?.[skill];
    if (!a) return false;
    const b = synced?.[lang]?.[skill] ?? { level: null, passed: [], pieces: [] };
    return higher(a.level, b.level) !== (b.level ?? null)
      || a.passed.some((g) => !(b.passed ?? []).includes(g))
      || a.pieces.some((g) => !(b.pieces ?? []).includes(g))
      || (a.refresh !== undefined && a.refresh !== (b.refresh ?? false))
      || (a.missed !== undefined && String(a.missed.days) !== String(b.missed?.days ?? []));
  }));
}

/**
 * One answer from the levels function. Only the server saying so counts as "not found": anything that
 * did not come back cleanly is "unavailable", so a network fault never tells someone their code is gone.
 */
export function readReply(data, error) {
  if (error) return { ok: false, stop: error.context?.status === 429 ? "too_many" : "unavailable" };
  if (data?.ok === true) return data;
  return { ok: false, stop: data?.ok === false && STOPS.includes(data.stop) ? data.stop : "unavailable" };
}

/** Writing help from AI is only for 13 and older. A missing or unknown age gets none. */
export const canHelp = (age) => age === "teen" || age === "adult";

/** The stories that fit a checked reading level. Only the number travels, after the #. */
export function storiesLink(level) {
  if (!Number.isInteger(level) || level < 0) return null;
  return `https://time-2-read.com/#level=${Math.min(13, Math.max(1, level))}`;
}

/** The level to show for one subject: the page's language, or else the other one, marked. */
export function shownLevel(levels, skill, lang) {
  for (const from of [lang, lang === "en" ? "es" : "en"]) {
    const s = levels?.[from]?.[skill];
    if (s && s.level !== null && s.level !== undefined) return { level: s.level, at: s.at ?? null, from, ...(s.refresh ? { refresh: true } : {}) };
  }
  return null;
}

/** Learners who share a level in a subject (and in the same language), in no order of merit. */
export function workTogether(learners, lang) {
  const out = [];
  for (const skill of SUBJECTS) {
    const byKey = new Map();
    for (const l of learners) {
      const s = shownLevel(l.levels, skill, lang);
      if (!s) continue;
      const key = `${s.from}:${s.level}`;
      if (!byKey.has(key)) byKey.set(key, { skill, from: s.from, level: s.level, learners: [] });
      byKey.get(key).learners.push(l);
    }
    out.push(...[...byKey.values()].filter((g) => g.learners.length > 1).sort((a, b) => a.level - b.level));
  }
  return out;
}

// The device only remembers a learner who asked it to. Storage can be missing or refused: then there
// is simply nothing remembered.
export function readDevice(storage) {
  try {
    const value = JSON.parse(storage.getItem(DEVICE_KEY));
    return typeof value?.code === "string" && typeof value?.label === "string" ? { code: value.code, label: value.label } : null;
  } catch {
    return null;
  }
}

export function writeDevice(storage, value) {
  try {
    if (value) storage.setItem(DEVICE_KEY, JSON.stringify({ code: value.code, label: value.label }));
    else storage.removeItem(DEVICE_KEY);
  } catch {
    // Nothing was remembered; the code still works when typed.
  }
}
