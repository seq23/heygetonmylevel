export type CodeKind = "learner" | "leader" | "join";
export type Lang = "en" | "es";
export type AgeBand = "under13" | "teen" | "adult";
export type Skill = "reading" | "writing" | "math";

export interface SavedSkill {
  level: number | null;
  passed: number[];
  pieces: number[];
  /** "Time for a refresh": practice is one grade easier. The level itself does not move. */
  refresh?: boolean;
  /** When the level last rose (set by the server). */
  at?: string | null;
}
export type SavedLevels = Partial<Record<Lang, Partial<Record<Skill, SavedSkill>>>>;

export const LANGS: Lang[];
export const AGE_BANDS: AgeBand[];
export const SKILLS: Skill[];
export const TOP_GRADE: number;
export const GROUP_MAX: number;
export const ALPHABET: string;
export const CODE_LENGTH: Record<CodeKind, number>;
export function makeCode(kind: CodeKind, random?: (a: Uint8Array) => Uint8Array): string;
export function readCode(typed: unknown, kind: CodeKind): string | null;
export function showCode(code: string): string;
export const WORDS_A: Record<Lang, string[]>;
export const WORDS_B: Record<Lang, string[]>;
export function makeLabel(random?: () => number): string;
export function isLabel(label: unknown): boolean;
export function labelName(label: string, lang: Lang): string;
export function isLevels(levels: unknown): boolean;
