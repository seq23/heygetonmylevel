// The level check and moving up, as plain functions with no browser in them (tested by
// scripts/levels-engine.test.mjs). Nothing here stores or sends anything.
//
// The method (panel, 23 Dec 2026): start two grades below the grade given (grade 4 for someone not in
// school), ask three questions, move up two, up one or down one until the grade is boxed in, then ask
// six more there; five right confirms it, otherwise try the grade below. A level never drops by itself.

export const AGES = ["under13", "teen", "adult"];
export const SUBJECTS = ["reading", "writing", "math"];
export const TOP = 13; // grade 13 is college level
export const BLOCK = 3;
export const CONFIRM = 6;
export const MOVE = 10;
const MOVE_FEWEST = 6;

export const gradeName = (g) => {
  if (g >= TOP) return "college";
  const end = g === 1 ? "st" : g === 2 ? "nd" : g === 3 ? "rd" : "th";
  return `${g}${end} grade`;
};

export const startGrade = (inGrade) => (inGrade == null ? 4 : Math.max(1, Math.min(TOP, inGrade) - 2));

const base = (mode, grade, used) => ({ mode, phase: "ask", grade, lo: 0, hi: TOP + 1, items: [], i: 0, right: 0, used, answered: 0, result: null });

/** Puts a set of questions on the state, or ends it honestly when there are not enough. */
function place(state, items, grade, fewest) {
  if (items.length < fewest) return { ...state, grade, items: [], result: { kind: "more", sofar: state.lo } };
  // `used` is kept oldest first, so its end is what the learner met last.
  const groups = [...new Set(items.map((x) => x.group))];
  const used = [...state.used.filter((g) => !groups.includes(g)), ...groups];
  return { ...state, grade, items, i: 0, right: 0, used };
}

/** Fresh questions, never asked before. */
const deal = (state, pick, grade, want, fewest) => place(state, pick(grade, want, state.used), grade, fewest);

export const startCheck = (inGrade, pick, used = []) => deal(base("check", startGrade(inGrade), used), pick, startGrade(inGrade), BLOCK, BLOCK);

/**
 * The Level Check for one grade: up to ten questions, eight in ten right moves up. Fresh ones first. A
 * small set (writing has sixteen a grade) then repeats ones asked before: first those whose answers were
 * never shown (`shown` lists the practised ones) and that were not among the last ten met, then any
 * never shown, and only then practised ones. The screen says so.
 */
export function startMove(grade, pick, used = [], shown = []) {
  let items = [];
  let repeats = false;
  const justSeen = used.slice(-MOVE);
  for (const skip of [used, [...shown, ...justSeen], shown, []]) {
    items = pick(grade, MOVE, skip);
    if (items.length >= MOVE_FEWEST) break;
    repeats = true;
  }
  return place({ ...base("move", grade, used), phase: "move", repeats }, items, grade, MOVE_FEWEST);
}

export const moveNeeds = (n) => Math.ceil(n * 0.8);

function afterBlock(state, pick) {
  const g = state.grade;
  const passed = state.right >= 2;
  const lo = passed ? Math.max(state.lo, g) : state.lo;
  const hi = passed ? state.hi : Math.min(state.hi, g);
  const s = { ...state, lo, hi };
  if (hi - lo <= 1) return deal({ ...s, phase: "confirm" }, pick, Math.max(lo, 1), CONFIRM, CONFIRM - 1);
  const step = state.right === 3 ? 2 : state.right === 2 ? 1 : -1;
  return deal(s, pick, Math.max(lo + 1, Math.min(hi - 1, g + step)), BLOCK, BLOCK);
}

function afterConfirm(state, pick) {
  // Six questions need five right; a grade with only five fresh ones needs four. One miss either way.
  if (state.right >= state.items.length - 1) return { ...state, result: { kind: "level", level: state.grade } };
  if (state.grade <= 1) return { ...state, result: { kind: "level", level: 0 } };
  return deal(state, pick, state.grade - 1, CONFIRM, CONFIRM - 1);
}

/**
 * One answer. An answer that is not for the question on screen (a double tap, a late event, a finished
 * check) changes nothing.
 */
export function answer(state, itemId, choice, pick) {
  const item = state.items[state.i];
  if (state.result || !item || item.id !== itemId || !Number.isInteger(choice) || choice < 0 || choice >= item.choices.length) return state;
  const s = { ...state, i: state.i + 1, right: state.right + (choice === item.answer ? 1 : 0), answered: state.answered + 1 };
  if (s.i < s.items.length) return s;
  if (s.phase === "ask") return afterBlock(s, pick);
  if (s.phase === "confirm") return afterConfirm(s, pick);
  return { ...s, result: { kind: "move", passed: s.right >= moveNeeds(s.items.length), right: s.right, of: s.items.length, grade: s.grade } };
}

/** Stopping early keeps what is known and claims no level. */
export const stop = (state) => (state.result ? state : { ...state, result: { kind: "more", sofar: state.lo } });

/* ---------- what one learner has done in one subject, kept in memory only ---------- */

export const blank = () => ({ level: null, picked: null, passed: [], pieces: [], used: [], shown: [], run: null });

/** The learner's own calendar day, so "two different days" means their days. */
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Takes a finished check or Level Check into the record. The level only ever goes up. */
export function record(subject, rec, run, day = today()) {
  if (!run.result) return { ...rec, run };
  const r = run.result;
  let next = { ...rec, run, used: [...rec.used.filter((g) => !run.used.includes(g)), ...run.used] };
  if (r.kind === "level") next.level = Math.max(rec.level ?? 0, r.level);
  if (r.kind === "move" && r.passed) next = levelUp(subject, { ...next, passed: [...next.passed, r.grade] }, r.grade);
  // A passed Level Check, or a level that rose, ends the refresh mark.
  const better = (r.kind === "move" && r.passed) || (next.level ?? 0) > (rec.level ?? 0);
  if (rec.refresh && better) next.refresh = false;
  if (rec.missed?.days.length && better) next.missed = { grade: rec.missed.grade, days: [] };
  // A Level Check went badly: under half right. The days are kept, never the answers.
  if (r.kind === "move" && r.right * 2 < r.of) {
    const days = rec.missed?.grade === r.grade ? rec.missed.days : [];
    if (!days.includes(day)) next.missed = { grade: r.grade, days: [...days, day].slice(-2) };
  }
  return next;
}

/** Writing also needs one finished piece at that grade; reading and math need only the questions. */
export function levelUp(subject, rec, grade) {
  const ready = rec.passed.includes(grade) && (subject !== "writing" || rec.pieces.includes(grade));
  return ready ? { ...rec, level: Math.max(rec.level ?? 0, grade) } : rec;
}

export const finishPiece = (rec, grade) => levelUp("writing", { ...rec, pieces: [...new Set([...rec.pieces, grade])] }, grade);

/** The grade to practise at. */
export const practiceGrade = (rec) => (rec.level != null ? Math.max(1, rec.level - (rec.refresh ? 1 : 0)) : rec.picked);

/** A finished practice round: under half right marks "time for a refresh", 8 of 10 clears it.
 * The level never moves here, and a round under four questions says too little either way. */
export function practised(rec, right, of) {
  // Level 1 has nothing easier to practise, so it is never marked.
  if (!(rec.level >= 2) || of < 4) return rec;
  if (right * 2 < of) return { ...rec, refresh: true };
  if (rec.refresh && right * 5 >= of * 4) return { ...rec, refresh: false };
  return rec;
}

/** True after two Level Checks for the next grade went badly on two different days, while there is
 * still a grade easier to work at. */
export function offersEasier(rec) {
  const m = rec.missed;
  if (!m || m.days.length < 2 || m.grade !== nextGrade(rec)) return false;
  return rec.level != null ? rec.level >= 2 && !rec.refresh : rec.picked > 1;
}

/** The learner's or teacher's answer to that offer. A checked level never moves: practice goes one
 * grade easier. With no checked level, the grade they picked moves down one. */
export function decideEasier(rec, yes) {
  const answered = { ...rec, run: null, missed: { grade: rec.missed.grade, days: [] } };
  if (!yes) return answered;
  return rec.level != null ? { ...answered, refresh: true } : { ...answered, picked: rec.picked - 1 };
}

/** The grade the next Level Check is for, or null at the top. */
export function nextGrade(rec) {
  if (rec.level != null) return rec.level >= TOP ? null : rec.level + 1;
  return rec.picked;
}
