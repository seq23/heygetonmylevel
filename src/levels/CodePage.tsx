// "Use your code": open a saved learner, see and print the three levels, join a group, change age
// group, delete the saved copy, or clear this device.
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AGE_BANDS, SKILLS, labelName, showCode, type AgeBand, type Lang } from "../../supabase/functions/_shared/levels-shape.mjs";
import { call } from "./api";
import { KEEP } from "./keepWords.mjs";
import { useSaved } from "./LevelsContext";
import { CodeBox, CodeForm, Page, Remember, Sure, Tick, stopText } from "./parts";
import { readDevice, shownLevel, storiesLink, toSaved, writeDevice } from "./saved.mjs";
import { PATHS, WORDS } from "./words.mjs";

const CodePage = ({ lang = "en" }: { lang?: Lang }) => {
  const k = KEEP[lang];
  const w = WORDS[lang];
  const { age, all, saved, gone, adopt, retry, changeAge, remove, clearDevice } = useSaved();
  const add = Boolean((useLocation().state as { add?: boolean } | null)?.add);
  const [held, setHeld] = useState<{ code: string; label: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [welcome, setWelcome] = useState(false);
  const [codeShown, setCodeShown] = useState(false);
  const [onSheet, setOnSheet] = useState(false);
  const [sure, setSure] = useState(false);
  useEffect(() => setHeld(readDevice(window.localStorage)), [saved]);

  const open = async (code: string) => {
    setBusy(true);
    setProblem(null);
    setSaid(null);
    const reply = await call("load", { code });
    setBusy(false);
    if (reply.ok && reply.learner) {
      adopt(reply.learner, code, add);
      setWelcome(true);
    } else if (reply.ok === false) setProblem(stopText(k, reply.stop, k.notFound));
  };

  if (!saved) {
    return (
      <Page lang={lang} path="code" title={k.codeTitle}>
        <h1>{k.codeTitle}</h1>
        {said && <p className="flag" role="status">{said}</p>}
        {gone && <p className="flag" role="status">{k.gone}</p>}
        {problem && <p className="flag" role="alert">{problem}</p>}
        {busy && <p role="status">{k.opening}</p>}
        {held && (
          <div className="card">
            <button type="button" className="btn" disabled={busy} onClick={() => open(held.code)}>{k.continueAs(labelName(held.label, lang))}</button>
            <button type="button" className="link" onClick={() => { writeDevice(window.localStorage, null); setHeld(null); setProblem(null); setSaid(k.cleared); }}>{k.notMe}</button>
          </div>
        )}
        <CodeForm kind="learner" ask={k.codeAsk} short={k.shortCode} button={k.open} busy={busy} onCode={open} />
        <Link className="link" to={PATHS[lang].door}>{k.door}</Link>
      </Page>
    );
  }

  const levels = toSaved(all);
  const rows = SKILLS.map((skill) => ({ skill, shown: shownLevel(levels, skill, lang) }));
  const words = (s: NonNullable<ReturnType<typeof shownLevel>>) =>
    `${s.level === 0 ? k.startFirst : w.gradeName(s.level)}${s.from === lang ? "" : ` (${k.otherLang})`}${s.refresh ? ` · ${k.refresh}` : ""}`;
  // Time-2-Read stories are English only, so only an English page, with an English level, links to them.
  const readingLevel = lang === "en" ? all.en.reading.level : null;
  const stories = storiesLink(readingLevel);
  const storiesPick = stories ? k.storiesPick(readingLevel === 0 ? k.startFirst : w.gradeName(readingLevel!)) : "";
  const name = labelName(saved.label, lang);

  const deleteCode = async () => {
    setBusy(true);
    setProblem(null);
    const reply = await remove();
    setBusy(false);
    setSure(false);
    if (reply.ok === false) setProblem(stopText(k, reply.stop, k.notFound));
    else setSaid(k.deleted);
  };
  const newAge = async (next: AgeBand) => {
    setProblem(null);
    setBusy(true);
    const reply = await changeAge(next);
    setBusy(false);
    if (reply.ok === false) setProblem(reply.stop === "permission_needed" ? k.agePermission : stopText(k, reply.stop, k.notFound));
  };

  return (
    <Page lang={lang} path="code" title={k.codeTitle}>
      <div className="screen no-print">
        <h1>{welcome ? k.welcome(name) : name}</h1>
        {problem && <p className="flag" role="alert">{problem}</p>}
        <div className="card">
          <h2>{k.levelsTitle}</h2>
          {rows.some((r) => r.shown) ? (
            <ul className="levels-list">
              {rows.map((r) => r.shown && <li key={r.skill}><b>{w.names[r.skill]}:</b> {words(r.shown)}</li>)}
            </ul>
          ) : <p>{k.noLevels}</p>}
          <p role="status" className="note">{saved.status === "saving" ? k.saving : saved.status === "failed" ? k.saveFailed : k.savedAs(name)}</p>
          {saved.status === "failed" && <button type="button" className="btn" onClick={retry}>{k.tryAgain}</button>}
          {SKILLS.map((skill) => <Link className="btn plain" key={skill} to={PATHS[lang][skill]}>{w.names[skill]}</Link>)}
          {stories && <><a className="btn plain" href={stories}>{k.stories}</a><p className="note">{storiesPick}</p></>}
        </div>
        <div className="card">
          {codeShown && <CodeBox lang={lang} label={k.yourCode} code={saved.code} />}
          <button type="button" className="btn plain" onClick={() => setCodeShown(!codeShown)}>{codeShown ? k.hideCode : k.showCode}</button>
          <Remember lang={lang} />
          <Tick checked={onSheet} onChange={setOnSheet}>{k.printWithCode}</Tick>
          <button type="button" className="btn plain" onClick={() => window.print()}>{k.printMine}</button>
          <Link className="btn plain" to={PATHS[lang].group} state={{ join: true }}>{k.joinGroup}</Link>
        </div>
        <div className="card">
          <p>{k.ageNow(w.ages[age!])}</p>
          <details>
            <summary>{k.changeAge}</summary>
            <div className="stack">
              {(AGE_BANDS as AgeBand[]).filter((a) => a !== age).map((a) => (
                <button type="button" className="btn plain" key={a} disabled={busy} onClick={() => newAge(a)}>{w.ages[a]}</button>
              ))}
            </div>
          </details>
        </div>
        <button type="button" className="btn" onClick={() => { clearDevice(); setWelcome(false); setCodeShown(false); setOnSheet(false); setSaid(k.cleared); }}>{k.clear}</button>
        {sure
          ? <Sure say={k.deleteSure} yes={k.deleteYes} no={k.keepIt} busy={busy} onYes={deleteCode} onNo={() => setSure(false)} />
          : <button type="button" className="link" onClick={() => setSure(true)}>{k.deleteCode}</button>}
      </div>
      <section className="print-only sheet-page">
        <h2>{k.sheetTitle}</h2>
        <p className="big">{name}</p>
        <table>
          <tbody>
            {rows.map((r) => (
              <tr key={r.skill}><th scope="row">{w.names[r.skill]}</th><td>{r.shown ? words(r.shown) : k.notChecked}</td></tr>
            ))}
          </tbody>
        </table>
        {stories && <p>{k.storiesAt} {stories.replace("https://", "")}. {storiesPick}</p>}
        {onSheet && <p className="code">{k.yourCode}: {showCode(saved.code)}</p>}
        {onSheet && <p>{k.writeDown}</p>}
        <p>{k.notGrade}</p>
        <p>{k.printedOn(new Date().toLocaleDateString(lang === "es" ? "es-US" : "en-US"))}</p>
      </section>
    </Page>
  );
};

export default CodePage;
