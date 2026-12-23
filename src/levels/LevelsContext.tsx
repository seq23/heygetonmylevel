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

const Ctx = createContext<Levels | null>(null);

export function LevelsProvider({ children }: { children: ReactNode }) {
  const [age, setAgeState] = useState<Age | null>(null);
  const [records, setRecords] = useState<Records>(fresh);
  const update: Levels["update"] = (subject, change) => setRecords((all) => ({ ...all, [subject]: change(all[subject]) }));
  // A different learner starts clean.
  const setAge = (next: Age | null) => {
    if (next !== age) setRecords(fresh());
    setAgeState(next);
  };
  return <Ctx.Provider value={{ age, setAge, records, update }}>{children}</Ctx.Provider>;
}

export function useLevels() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useLevels needs LevelsProvider");
  return value;
}
