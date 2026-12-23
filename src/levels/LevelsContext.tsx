// What a learner has chosen and done, held in this tab's memory only. A reload forgets it. Nothing
// here is written to storage or sent anywhere.
import { createContext, useContext, useState, type ReactNode } from "react";
import { SUBJECTS, blank, type Age, type Rec, type Subject } from "./engine.mjs";

type Records = Record<Subject, Rec>;

interface Levels {
  age: Age | null;
  setAge: (age: Age | null) => void;
  records: Records;
  update: (subject: Subject, change: (rec: Rec) => Rec) => void;
}

const fresh = () => Object.fromEntries(SUBJECTS.map((s) => [s, blank()])) as Records;

type Lang = "en" | "es";
type All = Record<Lang, Records>;

const Ctx = createContext<{ age: Age | null; setAge: Levels["setAge"]; all: All; change: (lang: Lang, subject: Subject, edit: (rec: Rec) => Rec) => void } | null>(null);

/** English and Spanish keep their own progress: a level in one language says nothing about the other. */
const clean = (): All => ({ en: fresh(), es: fresh() });

export function LevelsProvider({ children }: { children: ReactNode }) {
  const [age, setAgeState] = useState<Age | null>(null);
  const [all, setAll] = useState<All>(clean);
  const change = (lang: Lang, subject: Subject, edit: (rec: Rec) => Rec) =>
    setAll((now) => ({ ...now, [lang]: { ...now[lang], [subject]: edit(now[lang][subject]) } }));
  // A different learner starts clean.
  const setAge = (next: Age | null) => {
    if (next !== age) setAll(clean());
    setAgeState(next);
  };
  return <Ctx.Provider value={{ age, setAge, all, change }}>{children}</Ctx.Provider>;
}

export function useLevels(lang: Lang = "en"): Levels {
  const value = useContext(Ctx);
  if (!value) throw new Error("useLevels needs LevelsProvider");
  const { age, setAge, all, change } = value;
  return { age, setAge, records: all[lang], update: (subject, edit) => change(lang, subject, edit) };
}
