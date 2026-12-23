// Inside Reading, Writing or Math: who is learning, the level check, the result, practice and the
// Level Check that moves up. No account, no storage, no network beyond the one content file.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import { Brand } from "./FrontDoor";
import Question from "./Question";
import Piece from "./Piece";
import { useLevels } from "./LevelsContext";
import { loadSubject } from "./load.mjs";
import { mathSource, readingSource, writingSource } from "./questions.mjs";
import {
  TOP, answer, finishPiece, gradeName, nextGrade, practiceGrade, record, startCheck, startMove, stop,
  type Age, type Item, type Rec, type Run, type Subject,
} from "./engine.mjs";
import "./levels.css";

const NAMES: Record<Subject, string> = { reading: "Reading", writing: "Writing", math: "Math" };
const ABOUT: Record<Subject, string> = {
  reading: "Find a reading level with short stories and questions, then practice. Free, with no account.",
  writing: "Find a writing level with short questions, then practice and write. Free, with no account.",
  math: "Find a math level with a few questions at a time, then practice. Free, with no account.",
};
const AGE_BUTTONS: [Age, string][] = [["under13", "Under 13"], ["teen", "13 to 17"], ["adult", "18 or older"]];
const PRACTICE: Record<Subject, number> = { reading: 3, writing: 4, math: 5 };
const GRADES = Array.from({ length: TOP - 1 }, (_, i) => i + 1);
const NOT_A_GRADE = "It is not a school grade or an official test score.";

/** "4th grade level in math" and friends. */
export const levelWords = (subject: Subject, level: number) =>
  `${gradeName(level)} level in ${subject === "writing" ? "writing skills" : subject}`;

type Screen = "home" | "askGrade" | "pickGrade" | "practice" | "piece";
type Source = ReturnType<typeof readingSource> & { piece?: (grade: number, age: Age) => { prompt: string; checks: string[] } };
interface Practice { items: Item[]; i: number; right: number; chosen: number | null; again: boolean }

const build = (subject: Subject, data: unknown, age: Age): Source =>
  subject === "reading" ? readingSource(data, age) : subject === "writing" ? writingSource(data) : mathSource(data, age);

const Heading = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return <h2 tabIndex={-1} ref={ref}>{children}</h2>;
};

const Shell = ({ subject, children }: { subject: Subject; children: ReactNode }) => (
  <div className="lv">
    <SEO title={`${NAMES[subject]}: find your level and practice — HeyGetOnMyLevel`} description={ABOUT[subject]} path={`/levels/${subject}`}
      breadcrumb={[{ name: NAMES[subject], path: `/levels/${subject}` }]} />
    <div className="frame">
      <header className="top">
        <Brand />
        <Link className="back" to="/">All doors</Link>
      </header>
      <main id="main-content" className="sheet">
        <h1>{NAMES[subject]}</h1>
        {children}
      </main>
    </div>
  </div>
);

const SubjectDoor = ({ subject }: { subject: Subject }) => {
  const { age, setAge, records, update } = useLevels();
  const rec = records[subject];
  const [data, setData] = useState<unknown>(null);
  const [broken, setBroken] = useState(false);
  const [screen, setScreen] = useState<Screen>("home");
  const [practice, setPractice] = useState<Practice | null>(null);

  // The whole subject comes down as soon as it is opened, so no request depends on age or answers.
  useEffect(() => {
    let on = true;
    loadSubject(subject).then((d) => on && setData(d)).catch(() => on && setBroken(true));
    return () => { on = false; };
  }, [subject]);

  const source = useMemo(() => {
    if (!data || !age) return null;
    try {
      return build(subject, data, age);
    } catch {
      return "broken" as const;
    }
  }, [data, age, subject]);

  const unopened = (
    <Shell subject={subject}>
      <div className="card" role="alert">
        <Heading>We could not open the {subject} questions.</Heading>
        <p>Check your internet. Then try again.</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>Try again</button>
      </div>
    </Shell>
  );
  if (broken || source === "broken") return unopened;

  if (!age) {
    return (
      <Shell subject={subject}>
        <h2>Who is learning?</h2>
        <div className="stack">
          {AGE_BUTTONS.map(([value, label]) => (
            <button type="button" className="btn" key={value} onClick={() => setAge(value)}>{label}</button>
          ))}
        </div>
        <p className="note">We do not ask for a name or a birthday. We do not save your answers. If you close or reload this page, it starts over.</p>
      </Shell>
    );
  }
  if (!source) {
    return (
      <Shell subject={subject}>
        <p role="status">Opening the questions.</p>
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
      ? `Level Check for ${gradeName(run.grade)}: question ${run.i + 1} of ${run.items.length}`
      : run.phase === "confirm" ? `Almost there: question ${run.i + 1} of ${run.items.length}` : `Question ${run.answered + 1}`;
    return (
      <Shell subject={subject}>
        {run.repeats && <p className="note">You have seen some of these questions before.</p>}
        <Question item={item} progress={progress} canRead={canRead && subject !== "reading"}
          onChoose={(choice) => guard(() => keep(answer(run, item.id, choice, source)))} />
        <button type="button" className="link" onClick={() => keep(stop(run))}>Stop for now</button>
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
      <Shell subject={subject}>
        <Heading>{checking ? (age === "under13" ? "What grade is your child in now?" : "What grade are you in now?") : "Pick a grade to practice"}</Heading>
        <div className="grid">
          {GRADES.map((g) => (
            <button type="button" className="btn plain" key={g} onClick={() => pickGrade(g)}>{gradeName(g).replace(" grade", "")}</button>
          ))}
          <button type="button" className="btn plain wide" onClick={() => pickGrade(TOP)}>College</button>
          {checking && <button type="button" className="btn plain wide" onClick={() => findLevel(null)}>Not in school</button>}
        </div>
        <button type="button" className="link" onClick={home}>Go back</button>
      </Shell>
    );
  }

  if (screen === "practice" && practice) {
    const { items, i, right, chosen, again } = practice;
    if (i >= items.length) {
      return (
        <Shell subject={subject}>
          <div className="card">
            <Heading>You got {right} of {items.length}.</Heading>
            <button type="button" className="btn" onClick={startPractice}>More practice</button>
            <button type="button" className="btn plain" onClick={home}>Go back</button>
          </div>
        </Shell>
      );
    }
    const item = items[i];
    return (
      <Shell subject={subject}>
        {again && <p className="note">You have seen all of these. Here they are again.</p>}
        <Question item={item} progress={`Practice: question ${i + 1} of ${items.length}`} chosen={chosen} canRead={canRead}
          onChoose={(choice) => setPractice({ ...practice, chosen: choice, right: right + (choice === item.answer ? 1 : 0) })} />
        {chosen !== null && (
          <div className="stack" aria-live="polite">
            <p className="big">{chosen === item.answer ? "That is right." : "Not this time. Look at the right answer."}</p>
            {item.why && <p className="why">{item.why}</p>}
            <button type="button" className="btn" onClick={() => setPractice({ ...practice, i: i + 1, chosen: null })}>Next</button>
          </div>
        )}
        <button type="button" className="link" onClick={home}>Stop practice</button>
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
      <Shell subject={subject}>
        <Piece prompt={task.prompt} checks={task.checks} draft={rec.draft ?? ""}
          onDraft={(draft) => update(subject, (r) => ({ ...r, draft }))}
          onDone={() => { update(subject, (r) => finishPiece({ ...r, run: null, draft: "" }, next)); home(); }} />
        <button type="button" className="link" onClick={home}>Go back</button>
      </Shell>
    );
  }

  const result = run?.result;
  const grade = practiceGrade(rec);
  const written = next !== null && rec.pieces.includes(next);
  let news: string | null = null;
  if (result?.kind === "more") {
    if (run!.mode === "move") news = run!.items.length ? "You stopped the Level Check." : "We do not have enough new questions for this Level Check yet.";
    else news = `We need a few more questions to find your level.${result.sofar ? ` So far you did well on ${gradeName(result.sofar)} questions.` : ""}`;
  } else if (result?.kind === "move") {
    const score = `You got ${result.right} of ${result.of}.`;
    if (!result.passed) news = `${score} Practice some more, then try again.`;
    else if ((rec.level ?? 0) >= result.grade) news = `${score} You met our ${gradeName(result.grade)} skills.`;
    else news = `${score} Now finish one short piece to move up.`;
  }

  return (
    <Shell subject={subject}>
      {news && <p className="flag" role="status">{news}</p>}
      {(rec.level !== null || rec.picked !== null) && (
        <div className="card">
          {rec.level !== null && rec.level > 0 && (
            <>
              <Heading key={rec.level}>Your starting point: about {levelWords(subject, rec.level)}.</Heading>
              <p className="note">This means you met our {gradeName(rec.level)} skills. {NOT_A_GRADE}</p>
            </>
          )}
          {rec.level === 0 && (
            <>
              <Heading>Let's start with 1st grade.</Heading>
              <p className="note">That is a good place to begin. {NOT_A_GRADE}</p>
            </>
          )}
          {rec.level === null && (
            <>
              <Heading>You picked {gradeName(rec.picked!)}.</Heading>
              <p className="note">We have not checked your level. {NOT_A_GRADE}</p>
            </>
          )}
          {grade !== null && <button type="button" className="btn" onClick={startPractice}>Practice {gradeName(grade)}</button>}
          {next !== null && (
            <>
              <button type="button" className="btn plain" onClick={() => levelCheck(next)}>Level Check: try {gradeName(next)}</button>
              <p className="note">
                To move up you need 8 out of every 10 right{subject === "writing" ? ", and one short piece" : ""}.
              </p>
              {subject === "writing" && (written
                ? <p className="note">Your short piece for {gradeName(next)} is done.</p>
                : <button type="button" className="btn plain" onClick={() => { leaveResult(); setScreen("piece"); }}>Write your piece for {gradeName(next)}</button>)}
            </>
          )}
        </div>
      )}
      {rec.level === null && (
        <div className="stack">
          <button type="button" className={rec.picked === null ? "btn" : "btn plain"} onClick={() => { leaveResult(); setScreen("askGrade"); }}>Find your level</button>
          <button type="button" className="btn plain" onClick={() => { leaveResult(); setScreen("pickGrade"); }}>
            {rec.picked === null ? "I know my grade, let me pick" : "Pick a different grade"}
          </button>
          <p className="note">The check asks a few questions at a time. You can stop any time.</p>
        </div>
      )}
      <button type="button" className="link" onClick={() => setAge(null)}>Change who is learning (this starts over)</button>
    </Shell>
  );
};

export default SubjectDoor;
