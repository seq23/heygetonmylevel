// What a learner has chosen and done, held in this tab's memory. A reload forgets it, and nothing is
// stored or sent until the learner asks to save. After that, this file keeps the saved copy up to
// date and holds the code; the device remembers the code only if the learner ticks that.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { makeCode, makeLabel, type AgeBand } from "../../supabase/functions/_shared/levels-shape.mjs";
import { call } from "./api";
import type { Age, Rec, Subject } from "./engine.mjs";
import { emptyRecords, hasNews, mergeSaved, readDevice, toSaved, writeDevice, type All, type Learner, type Reply } from "./saved.mjs";

type Lang = "en" | "es";

export interface Saved {
  code: string;
  label: string;
  remember: boolean;
  /** What the server is known to hold. */
  synced: Learner["levels"];
  status: "idle" | "saving" | "failed";
}

interface Store {
  age: Age | null;
  setAge: (age: Age | null) => void;
  all: All;
  change: (lang: Lang, subject: Subject, edit: (rec: Rec) => Rec) => void;
  saved: Saved | null;
  /** The code stopped working while this tab held it. */
  gone: boolean;
  /** The learner said "Not now" to saving. */
  declined: boolean;
  decline: () => void;
  saveNew: () => Promise<Reply>;
  /** Takes on a learner the server just returned. `add` keeps what this tab already found. */
  adopt: (learner: Learner, code: string, add: boolean) => void;
  retry: () => void;
  setRemember: (on: boolean) => void;
  changeAge: (age: AgeBand) => Promise<Reply>;
  /** Deletes the saved copy on the server, then forgets the code. */
  remove: () => Promise<Reply>;
  /** Clears this device and this tab. The saved copy stays on the server. */
  clearDevice: () => void;
}

const Ctx = createContext<Store | null>(null);

export function LevelsProvider({ children }: { children: ReactNode }) {
  const [age, setAgeState] = useState<Age | null>(null);
  // English and Spanish keep their own progress: a level in one language says nothing about the other.
  const [all, setAll] = useState<All>(emptyRecords);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [gone, setGone] = useState(false);
  const [declined, setDeclined] = useState(false);
  // A retry after a lost reply must send the same code, or the first one is left behind.
  const pending = useRef<{ code: string; label: string } | null>(null);
  const holding = useRef<string | null>(null);
  holding.current = saved?.code ?? null;

  const change = (lang: Lang, subject: Subject, edit: (rec: Rec) => Rec) =>
    setAll((now) => ({ ...now, [lang]: { ...now[lang], [subject]: edit(now[lang][subject]) } }));

  // A different learner starts clean, and the last learner's code is dropped with their levels.
  const setAge = (next: Age | null) => {
    if (next !== age) {
      setAll(emptyRecords());
      setSaved(null);
      setGone(false);
      setDeclined(false);
      pending.current = null;
    }
    setAgeState(next);
  };

  useEffect(() => {
    if (!saved || saved.status !== "idle") return;
    const now = toSaved(all);
    if (!hasNews(now, saved.synced)) return;
    const { code } = saved;
    setSaved({ ...saved, status: "saving" });
    call("save", { code, levels: now }).then((reply) => {
      // The learner may have changed while this was on its way: then the answer is not theirs.
      if (holding.current !== code) return;
      if (reply.ok && reply.learner) {
        const levels = reply.learner.levels;
        setAll((records) => mergeSaved(records, levels));
        setSaved((held) => held && { ...held, synced: levels, status: "idle" });
      } else if (reply.ok === false && reply.stop === "not_found") {
        writeDevice(window.localStorage, null);
        setGone(true);
        setSaved(null);
      } else {
        setSaved((held) => held && { ...held, status: "failed" });
      }
    });
  }, [all, saved]);

  const saveNew = async () => {
    pending.current ??= { code: makeCode("learner"), label: makeLabel() };
    const { code, label } = pending.current;
    const reply = await call("create", { code, label, age, levels: toSaved(all) });
    if (reply.ok) {
      pending.current = null;
      setGone(false);
      // synced starts empty, so the save above runs once and reads back what the server really holds.
      setSaved({ code, label, remember: false, synced: {}, status: "idle" });
    }
    return reply;
  };

  const adopt = (learner: Learner, code: string, add: boolean) => {
    const keep = add && age === learner.age;
    setAll((now) => mergeSaved(keep ? now : emptyRecords(), learner.levels));
    setAgeState(learner.age);
    setGone(false);
    const remember = readDevice(window.localStorage)?.code === code;
    setSaved({ code, label: learner.label, remember, synced: learner.levels, status: "idle" });
  };

  const retry = () => setSaved((held) => (held ? { ...held, status: "idle" } : held));

  const setRemember = (on: boolean) => {
    if (!saved) return;
    writeDevice(window.localStorage, on ? saved : null);
    setSaved({ ...saved, remember: on });
  };

  const changeAge = async (next: AgeBand) => {
    if (!saved) return { ok: false, stop: "unavailable" } as Reply;
    const reply = await call("age", { code: saved.code, age: next });
    if (reply.ok) setAgeState(next);
    return reply;
  };

  const forget = () => {
    writeDevice(window.localStorage, null);
    setSaved(null);
    pending.current = null;
  };

  const remove = async () => {
    if (!saved) return { ok: false, stop: "unavailable" } as Reply;
    const reply = await call("delete", { code: saved.code });
    // Already gone counts as deleted: a retry after a lost reply must not look like a failure.
    if (reply.ok || (reply.ok === false && reply.stop === "not_found")) {
      forget();
      setDeclined(true);
      return { ok: true } as Reply;
    }
    return reply;
  };

  const clearDevice = () => {
    forget();
    setAll(emptyRecords());
    setAgeState(null);
    setGone(false);
    setDeclined(false);
  };

  const decline = () => setDeclined(true);

  return (
    <Ctx.Provider value={{ age, setAge, all, change, saved, gone, declined, decline, saveNew, adopt, retry, setRemember, changeAge, remove, clearDevice }}>
      {children}
    </Ctx.Provider>
  );
}

export function useSaved() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useLevels needs LevelsProvider");
  return value;
}

export function useLevels(lang: Lang = "en") {
  const { age, setAge, all, change } = useSaved();
  return { age, setAge, records: all[lang], update: (subject: Subject, edit: (rec: Rec) => Rec) => change(lang, subject, edit) };
}
