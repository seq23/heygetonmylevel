// Pieces shared by the saved-level screens: the page shell, a code to keep, a code to type, a
// "are you sure", and the plain sentence for each way a request can stop.
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { labelName, readCode, showCode, type CodeKind, type Lang } from "../../supabase/functions/_shared/levels-shape.mjs";
import { Brand } from "./FrontDoor";
import { KEEP } from "./keepWords.mjs";
import { useSaved } from "./LevelsContext";
import { readDevice, writeDevice, type Stop } from "./saved.mjs";
import { PATHS, WORDS } from "./words.mjs";
import { call } from "./api";
import "./levels.css";

export type Keep = (typeof KEEP)["en"];

export const stopText = (k: Keep, stop: Stop, notFound: string) =>
  stop === "too_many" ? k.tooMany : stop === "not_found" ? notFound : stop === "full" ? k.full : stop === "permission_needed" ? k.permission : k.unreachable;

/** A page that is about one person or one group: it is kept out of search engines. */
export const Page = ({ lang, path, title, children }: { lang: Lang; path: "code" | "group"; title: string; children: ReactNode }) => {
  const other = lang === "en" ? "es" : "en";
  return (
    <div className="lv">
      <Helmet htmlAttributes={{ lang }}>
        <title>{`${title} — HeyGetOnMyLevel`}</title>
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <div className="frame">
        <header className="top">
          <Brand />
          <Link className="back" to={PATHS[lang].door}>{WORDS[lang].allDoors}</Link>
        </header>
        <main id="main-content" className="sheet">
          {children}
          <Link className="link no-print" to={PATHS[other][path]} lang={other} hrefLang={other}>{other === "en" ? "English" : "Español"}</Link>
        </main>
      </div>
    </div>
  );
};

export const CodeBox = ({ lang, label, code }: { lang: Lang; label: string; code: string }) => {
  const k = KEEP[lang];
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(showCode(code)).then(() => setCopied(true)).catch(() => undefined);
  return (
    <div className="codebox">
      <p className="note">{label}</p>
      <p className="code">{showCode(code)}</p>
      <button type="button" className="link" onClick={copy}>{k.copy}</button>
      {copied && <p className="note" role="status">{k.copied}</p>}
    </div>
  );
};

/** The typed code never leaves this box except in the body of the request: the input has no name. */
export const CodeForm = ({ kind, ask, short, button, busy, onCode }: {
  kind: CodeKind;
  ask: string;
  short: string;
  button: string;
  busy: boolean;
  onCode: (code: string) => void;
}) => {
  const [typed, setTyped] = useState("");
  const [bad, setBad] = useState(false);
  const send = (e: FormEvent) => {
    e.preventDefault();
    const code = readCode(typed, kind);
    setBad(!code);
    if (code) onCode(code);
  };
  return (
    <form className="stack" onSubmit={send}>
      <label className="stack">
        <span className="title">{ask}</span>
        <input className="typed" type="text" value={typed} autoComplete="off" autoCapitalize="characters" autoCorrect="off" spellCheck={false}
          maxLength={30} onChange={(e) => setTyped(e.target.value)} />
      </label>
      {bad && <p className="flag" role="alert">{short}</p>}
      <button type="submit" className="btn" disabled={busy}>{button}</button>
    </form>
  );
};

export const Sure = ({ say, yes, no, busy, onYes, onNo }: { say: string; yes: string; no: string; busy?: boolean; onYes: () => void; onNo: () => void }) => (
  <div className="card" role="alertdialog" aria-label={say}>
    <p>{say}</p>
    <button type="button" className="btn" disabled={busy} onClick={onYes}>{yes}</button>
    <button type="button" className="btn plain" onClick={onNo}>{no}</button>
  </div>
);

export const Tick = ({ checked, onChange, children }: { checked: boolean; onChange: (on: boolean) => void; children: ReactNode }) => (
  <label className="tick">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span>{children}</span>
  </label>
);

export const Remember = ({ lang }: { lang: Lang }) => {
  const k = KEEP[lang];
  const { saved, setRemember } = useSaved();
  if (!saved) return null;
  return (
    <div>
      <Tick checked={saved.remember} onChange={setRemember}>{k.remember}</Tick>
      <p className="note">{k.rememberWarn}</p>
    </div>
  );
};

/** For a device the learner asked to be remembered on. Nothing is fetched until they tap. */
export const Continue = ({ lang }: { lang: Lang }) => {
  const k = KEEP[lang];
  const { adopt } = useSaved();
  const [held, setHeld] = useState<{ code: string; label: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => setHeld(readDevice(window.localStorage)), []);

  const forget = () => {
    writeDevice(window.localStorage, null);
    setHeld(null);
    setProblem(null);
  };
  const open = async () => {
    setBusy(true);
    setProblem(null);
    const reply = await call("load", { code: held!.code });
    setBusy(false);
    if (reply.ok && reply.learner) adopt(reply.learner, held!.code, true);
    else if (reply.ok === false) setProblem(stopText(k, reply.stop, k.notFound));
  };

  if (!held) return null;
  return (
    <div className="card">
      {problem && <p className="flag" role="alert">{problem}</p>}
      <button type="button" className="btn" disabled={busy} onClick={open}>{k.continueAs(labelName(held.label, lang))}</button>
      <button type="button" className="link" onClick={forget}>{k.notMe}</button>
    </div>
  );
};
