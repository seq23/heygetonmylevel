import type { Rec, Subject } from "./engine.mjs";
import type { AgeBand, Lang, SavedLevels, Skill } from "../../supabase/functions/_shared/levels-shape.mjs";

export type All = Record<Lang, Record<Subject, Rec>>;

export interface Learner {
  label: string;
  age: AgeBand;
  levels: SavedLevels;
  group?: boolean;
}

export interface Member {
  id: string;
  label: string;
  age: AgeBand;
  levels: SavedLevels;
}

export interface Group {
  permission: boolean;
  learners: Member[];
}

export type Stop = "not_found" | "full" | "permission_needed" | "too_many" | "age" | "budget" | "rounds" | "unavailable";

export interface Feedback {
  works: { quote: string; say: string };
  fix: { quote: string; say: string };
  question: string;
}

export type Reply =
  | { ok: true; learner?: Learner; group?: Group; ready?: boolean; harm?: boolean; nothing?: boolean; feedback?: Feedback | null }
  | { ok: false; stop: Stop };

export const DEVICE_KEY: string;
export function toSaved(all: All): SavedLevels;
export function mergeSaved(all: All, saved: SavedLevels | undefined): All;
export function emptyRecords(): All;
export function hasNews(now: SavedLevels, synced: SavedLevels): boolean;
export function readReply(data: unknown, error: unknown): Reply;
export function canHelp(age: unknown): boolean;
export function storiesLink(level: number | null): string | null;
export function shownLevel(levels: SavedLevels, skill: Skill, lang: Lang): { level: number; at: string | null; from: Lang; refresh?: boolean } | null;
export function workTogether(learners: Member[], lang: Lang): { skill: Skill; from: Lang; level: number; learners: Member[] }[];
export function readDevice(storage: Storage): { code: string; label: string } | null;
export function writeDevice(storage: Storage, value: { code: string; label: string } | null): void;
