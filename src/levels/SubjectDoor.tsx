// Inside Reading, Writing or Math: who is learning, the level check, the result, practice and the
// Level Check that moves up. No account, no storage, no network beyond the one content file.
// The same screens in English and Spanish; the address says which (see words.mjs PATHS).
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import Faq, { faqSchema } from "@/components/Faq";
import PageByline from "@/components/PageByline";
import { DOORS } from "@/content/faqs.mjs";
import { GUIDE } from "./guide.mjs";
import { Brand } from "./FrontDoor";
import Question from "./Question";
import Piece from "./Piece";
import { useLevels } from "./LevelsContext";
import { esFiles, loadSubject } from "./load.mjs";
import { mathSource, readingSource, writingSource } from "./questions.mjs";
import {
  TOP, answer, decideEasier, finishPiece, nextGrade, offersEasier, practiceGrade, practised, record, startCheck, startMove, stop,
  type Age, type Item, type Rec, type Run, type Subject,
} from "./engine.mjs";
import { KEEP } from "./keepWords.mjs";
import { Continue } from "./parts";
import SaveCard from "./SaveCard";
import { storiesLink } from "./saved.mjs";
import { PATHS, WORDS } from "./words.mjs";
import "./levels.css";

export type Lang = "en" | "es";

const AGES: Age[] = ["under13", "teen", "adult"];
const PRACTICE: Record<Subject, number> = { reading: 3, writing: 4, math: 5 };
const GRADES = Array.from({ length: TOP - 1 }, (_, i) => i + 1);

type Screen = "home" | "askGrade" | "pickGrade" | "practice" | "piece";
type Source = ReturnType<typeof readingSource> & { piece?: (grade: number, age: Age) => { prompt: string; checks: string[] } };
interface Practice { items: Item[]; i: number; right: number; chosen: number | null; again: boolean }

const build = (subject: Subject, data: unknown, age: Age, lang: Lang): Source =>
  subject === "reading" ? readingSource(data, age) : subject === "writing" ? writingSource(data) : mathSource(data, age, Math.random, lang);

const Heading = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return <h2 tabIndex={-1} ref={ref}>{children}</h2>;
};

const REVIEWED = "2026-12-24";

/** What a visitor reads under the first step: what each grade is asked, common questions, who made it. */
const About = ({ subject, lang }: { subject: Subject; lang: Lang }) => {
  const w = WORDS[lang];
  const door = DOORS[lang][subject];
  return (
    <>
      <section className="card">
        <h2>{door.listTitle}</h2>
        <p>{door.intro}</p>
        <ul>
          {GUIDE[subject][lang].map((groups, i) => (
            <li key={i}><strong>{i + 1 === TOP ? w.college : w.gradeName(i + 1)}:</strong> {groups.join(", ")}</li>
          ))}
        </ul>
      </section>
      <Faq className="card" title={door.title} items={door.faq} />
      <PageByline lang={lang} linked={false} reviewed={REVIEWED} />
      <Link className="link" to="/about">{lang === "es" ? "Quiénes somos (en inglés)" : "About us"}</Link>
    </>
  );
};

const Shell = ({ subject, lang, about = false, children }: { subject: Subject; lang: Lang; about?: boolean; children: ReactNode }) => {
  const w = WORDS[lang];
  return (
    <div className="lv">
      <SEO lang={lang} alternates={{ en: PATHS.en[subject], es: PATHS.es[subject] }}
        title={w.pageTitle(w.names[subject])} description={w.about[subject]} path={PATHS[lang][subject]}
        breadcrumb={[{ name: w.names[subject], path: PATHS[lang][subject] }]}
        {...(about ? { reviewed: REVIEWED, schema: [faqSchema(DOORS[lang][subject].faq)] } : {})} />
      <div className="frame">
        <header className="top">
          <Brand />
          <Link className="back" to={PATHS[lang].door}>{w.allDoors}</Link>
        </header>
        <main id="main-content" className="sheet">
          <h1>{w.names[subject]}</h1>
          {children}
          {about && <About subject={subject} lang={lang} />}
        </main>
      </div>
    </div>
  );
};

const SubjectDoor = ({ subject, lang = "en" }: { subject: Subject; lang?: Lang }) => {
  const w = WORDS[lang];
  const { age, setAge, records, update } = useLevels(lang);
  const rec = records[subject];
  const [data, setData] = useState<unknown>(null);
  const [broken, setBroken] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  const [practice, setPractice] = useState<Practice | null>(null);

  // The whole subject comes down as soon as it is opened, so no request depends on age or answers.
  useEffect(() => {
    let on = true;
    loadSubject(subject, lang === "es" ? esFiles : undefined).then((d) => on && setData(d)).catch(() => on && setBroken(true));
    return () => { on = false; };
  }, [subject, lang]);

  const source = useMemo(() => {
    if (!data || !age) return null;
    try {
      return build(subject, data, age, lang);
    } catch {
      return "broken" as const;
    }
  }, [data, age, subject, lang]);

  const unopened = (
    <Shell subject={subject} lang={lang}>
      <div className="card" role="alert">
        <Heading>{w.couldNotOpen[subject]}</Heading>
        <p>{w.checkNet}</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>{w.tryAgain}</button>
      </div>
    </Shell>
  );
  if (broken || source === "broken") return unopened;

  if (!age) {
    return (
      <Shell subject={subject} lang={lang} about>
        <Continue lang={lang} />
        <h2>{w.who}</h2>
        <div className="stack">
          {AGES.map((value) => (
            <button type="button" className="btn" key={value} onClick={() => setAge(value)}>{w.ages[value]}</button>
          ))}
        </div>
        <p className="note">{w.noSave}</p>
      </Shell>
    );
  }
  if (!source) {
    return (
      <Shell subject={subject} lang={lang}>
        <p role="status">{w.opening}</p>
      </Shell>
    );
  }

  /** Any step that reads content: a bad file says so instead of leaving a blank page. */
  const guard = (step: () => void) => {
    try {
      step();
    } catch {
      setBroken(true);
    }
  };
  const keep = (run: Run) => update(subject, (r: Rec) => record(subject, r, run));
  const home = () => { setScreen("home"); setPractice(null); };
  const leaveResult = () => update(subject, (r) => ({ ...r, run: null }));

  const findLevel = (inGrade: number | null) => guard(() => { keep(startCheck(inGrade, source, rec.used)); setScreen("home"); });
  const levelCheck = (grade: number) => guard(() => keep(startMove(grade, source, rec.used, rec.shown)));
  const startPractice = () => guard(() => {
    const grade = practiceGrade(rec)!;
    let items = source(grade, PRACTICE[subject], rec.used);
    const again = !items.length;
    if (again) items = source(grade, PRACTICE[subject], []);
    if (!items.length) throw new Error("no questions");
    const groups = items.map((x) => x.group);
    update(subject, (r) => ({ ...r, run: null, used: [...new Set([...r.used, ...groups])], shown: [...new Set([...r.shown, ...groups])] }));
    setPractice({ items, i: 0, right: 0, chosen: null, again });
    setScreen("practice");
  });
  const canRead = age === "under13";

  const run = rec.run;
  if (run && !run.result) {
    const item = run.items[run.i];
    const progress = run.mode === "move"
      ? w.moveProgress(run.grade, run.i + 1, run.items.length)
      : run.phase === "confirm" ? w.almost(run.i + 1, run.items.length) : w.questionN(run.answered + 1);
    return (
      <Shell subject={subject} lang={lang}>
        {run.repeats && <p className="note">{w.seenSome}</p>}
        <Question lang={lang} item={item} progress={progress} canRead={canRead && subject !== "reading"}
          onChoose={(choice) => guard(() => keep(answer(run, item.id, choice, source)))} />
        <button type="button" className="link" onClick={() => keep(stop(run))}>{w.stopNow}</button>
      </Shell>
    );
  }

  if (screen === "askGrade" || screen === "pickGrade") {
    const checking = screen === "askGrade";
    const pickGrade = (grade: number) => {
      if (checking) return findLevel(grade);
      update(subject, (r) => ({ ...r, run: null, picked: grade }));
      home();
    };
    return (
      <Shell subject={subject} lang={lang}>
        <Heading>{checking ? w.askGrade(age === "under13") : w.pickToPractice}</Heading>
        <div className="grid">
          {GRADES.map((g) => (
            <button type="button" className="btn plain" key={g} onClick={() => pickGrade(g)}>{w.gradeButton(g)}</button>
          ))}
          <button type="button" className="btn plain wide" onClick={() => pickGrade(TOP)}>{w.college}</button>
          {checking && <button type="button" className="btn plain wide" onClick={() => findLevel(null)}>{w.notInSchool(age === "under13")}</button>}
        </div>
        <button type="button" className="link" onClick={home}>{w.goBack}</button>
      </Shell>
    );
  }

  if (screen === "practice" && practice) {
    const { items, i, right, chosen, again } = practice;
    if (i >= items.length) {
      return (
        <Shell subject={subject} lang={lang}>
          <div className="card">
            <Heading>{w.youGot(right, items.length)}</Heading>
            <button type="button" className="btn" onClick={startPractice}>{w.morePractice}</button>
            <button type="button" className="btn plain" onClick={home}>{w.goBack}</button>
          </div>
        </Shell>
      );
    }
    const item = items[i];
    return (
      <Shell subject={subject} lang={lang}>
        {again && <p className="note">{w.seenAll}</p>}
        <Question lang={lang} item={item} progress={w.practiceProgress(i + 1, items.length)} chosen={chosen} canRead={canRead}
          onChoose={(choice) => setPractice({ ...practice, chosen: choice, right: right + (choice === item.answer ? 1 : 0) })} />
        {chosen !== null && (
          <div className="stack" aria-live="polite">
            <p className="big">{chosen === item.answer ? w.isRight : w.notThisTime}</p>
            {item.why && <p className="why">{item.why}</p>}
            <button type="button" className="btn" onClick={() => {
              if (i + 1 === items.length) update(subject, (r) => practised(r, right, items.length));
              setPractice({ ...practice, i: i + 1, chosen: null });
            }}>{w.next}</button>
          </div>
        )}
        <button type="button" className="link" onClick={home}>{w.stopPractice}</button>
      </Shell>
    );
  }

  const next = nextGrade(rec);

  if (screen === "piece" && next && source.piece) {
    let task: { prompt: string; checks: string[] };
    try {
      task = source.piece(next, age);
    } catch {
      return unopened;
    }
    return (
      <Shell subject={subject} lang={lang}>
        <Piece lang={lang} age={age} grade={next} prompt={task.prompt} checks={task.checks} draft={rec.draft ?? ""}
          onDraft={(draft) => update(subject, (r) => ({ ...r, draft }))}
          onDone={() => { update(subject, (r) => finishPiece({ ...r, run: null, draft: "" }, next)); home(); }} />
        <button type="button" className="link" onClick={home}>{w.goBack}</button>
      </Shell>
    );
  }

  const result = run?.result;
  const grade = practiceGrade(rec);
  const written = next !== null && rec.pieces.includes(next);
  let news: string | null = null;
  if (result?.kind === "more") {
    if (run!.mode === "move") news = run!.items.length ? w.moveStopped : w.moveNoNew;
    else news = w.needMore(result.sofar);
  } else if (result?.kind === "move") {
    const score = w.youGot(result.right, result.of);
    if (!result.passed) news = `${score} ${w.tryMore}`;
    else if ((rec.level ?? 0) >= result.grade) news = `${score} ${w.youMet(result.grade)}`;
    else news = `${score} ${w.nowPiece}`;
  }

  return (
    <Shell subject={subject} lang={lang}>
      {news && <p className="flag" role="status">{news}</p>}
      {(rec.level !== null || rec.picked !== null) && (
        <div className="card">
          {rec.level !== null && rec.level > 0 && (
            <>
              <Heading key={rec.level}>{w.startingPoint(subject, rec.level)}</Heading>
              <p className="note">{w.meansMet(rec.level)} {w.notAGrade}</p>
            </>
          )}
          {rec.level === 0 && (
            <>
              <Heading>{w.startFirst}</Heading>
              <p className="note">{w.goodPlace} {w.notAGrade}</p>
            </>
          )}
          {rec.level === null && (
            <>
              <Heading>{w.youPicked(rec.picked!)}</Heading>
              <p className="note">{w.notChecked} {w.notAGrade}</p>
            </>
          )}
          {rec.refresh && <p className="note">{w.refresh}</p>}
          {offersEasier(rec) && (
            <div className="stack">
              <p className="note">{w.easierOffer}</p>
              <button type="button" className="btn plain" onClick={() => update(subject, (r) => decideEasier(r, true))}>{w.easierYes}</button>
              <button type="button" className="btn plain" onClick={() => update(subject, (r) => decideEasier(r, false))}>{w.easierNo}</button>
            </div>
          )}
          {grade !== null && <button type="button" className="btn" onClick={startPractice}>{w.practiceGrade(grade)}</button>}
          {next !== null && (
            <>
              <button type="button" className="btn plain" onClick={() => levelCheck(next)}>{w.levelCheck(next)}</button>
              <p className="note">{w.toMoveUp(subject === "writing")}</p>
              {subject === "writing" && (written
                ? <p className="note">{w.pieceDone(next)}</p>
                : <button type="button" className="btn plain" onClick={() => { leaveResult(); setScreen("piece"); }}>{w.writeFor(next)}</button>)}
            </>
          )}
          {subject === "reading" && lang === "en" && storiesLink(rec.level) && (
            <>
              <a className="btn plain" href={storiesLink(rec.level)!}>{KEEP[lang].stories}</a>
              <p className="note">{KEEP[lang].storiesPick(rec.level === 0 ? KEEP[lang].startFirst : w.gradeName(rec.level!))}</p>
            </>
          )}
        </div>
      )}
      {rec.level !== null && <SaveCard lang={lang} />}
      {rec.level === null && (
        <div className="stack">
          <button type="button" className={rec.picked === null ? "btn" : "btn plain"} onClick={() => { leaveResult(); setScreen("askGrade"); }}>{w.findLevel}</button>
          <button type="button" className="btn plain" onClick={() => { leaveResult(); setScreen("pickGrade"); }}>
            {rec.picked === null ? w.iKnow : w.pickDifferent}
          </button>
          <p className="note">{w.checkAsks}</p>
        </div>
      )}
      <button type="button" className="link" onClick={() => setAge(null)}>{w.changeWho}</button>
    </Shell>
  );
};

export default SubjectDoor;
