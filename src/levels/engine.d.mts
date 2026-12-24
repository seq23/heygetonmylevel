export type Age = "under13" | "teen" | "adult";
export type Subject = "reading" | "writing" | "math";

export interface Item {
  id: string;
  group: string;
  question: string;
  choices: string[];
  answer: number;
  why?: string;
  passage?: string;
  title?: string;
  skill?: string;
}

export type Pick = (grade: number, count: number, used: string[]) => Item[];

export type Result =
  | { kind: "level"; level: number }
  | { kind: "more"; sofar: number }
  | { kind: "move"; passed: boolean; right: number; of: number; grade: number };

export interface Run {
  mode: "check" | "move";
  phase: "ask" | "confirm" | "move";
  grade: number;
  lo: number;
  hi: number;
  items: Item[];
  i: number;
  right: number;
  used: string[];
  answered: number;
  result: Result | null;
  /** A Level Check that had to use questions asked before. */
  repeats?: boolean;
}

export interface Missed {
  grade: number;
  days: string[];
}

export interface Rec {
  /** "Time for a refresh": practice is one grade easier until it goes well. */
  refresh?: boolean;
  /** The days (up to two) a Level Check for this grade went badly. No days: answered or passed. */
  missed?: Missed;
  level: number | null;
  picked: number | null;
  passed: number[];
  pieces: number[];
  used: string[];
  /** Practised questions, whose answers were shown. */
  shown: string[];
  run: Run | null;
  /** The short piece being written, kept in memory only. */
  draft?: string;
}

export const AGES: Age[];
export const SUBJECTS: Subject[];
export const TOP: number;
export const BLOCK: number;
export const CONFIRM: number;
export const MOVE: number;
export function gradeName(grade: number): string;
export function startGrade(inGrade: number | null): number;
export function startCheck(inGrade: number | null, pick: Pick, used?: string[]): Run;
export function startMove(grade: number, pick: Pick, used?: string[], shown?: string[]): Run;
export function moveNeeds(n: number): number;
export function answer(run: Run, itemId: string, choice: number, pick: Pick): Run;
export function stop(run: Run): Run;
export function blank(): Rec;
export function record(subject: Subject, rec: Rec, run: Run, day?: string): Rec;
export function today(d?: Date): string;
export function offersEasier(rec: Rec): boolean;
export function decideEasier(rec: Rec, yes: boolean): Rec;
export function levelUp(subject: Subject, rec: Rec, grade: number): Rec;
export function finishPiece(rec: Rec, grade: number): Rec;
export function practiceGrade(rec: Rec): number | null;
export function practised(rec: Rec, right: number, of: number): Rec;
export function nextGrade(rec: Rec): number | null;
