// AI writing help, for 13 and older only. It never runs by itself: the learner reads what is sent and
// presses Send. The server refuses under 13 whatever this file does; here there is no button at all.
import { useEffect, useState } from "react";
import { call } from "./api";
import { useSaved } from "./LevelsContext";
import type { Age } from "./engine.mjs";
import { canHelp, type Reply } from "./saved.mjs";
import { WORDS } from "./words.mjs";

/** The server allows the model two tries of 25 seconds each. */
const WAIT_MS = 60000;
/** The shortest piece the server reads. */
const SHORTEST = 10;
const ROUNDS = 2;

let asked: Promise<boolean> | null = null;

/** True only when this learner is 13 or older and the server says help is set up. Under 13 asks nothing. */
export function useHelpReady(age: Age): boolean {
  const [ready, setReady] = useState(false);
  const old = canHelp(age);
  useEffect(() => {
    if (!old) return;
    let on = true;
    asked ??= call("ready", {}, "writing-help").then((r) => {
      if (!r.ok) asked = null;
      return r.ok && r.ready === true;
    });
    asked.then((yes) => on && setReady(yes));
    return () => { on = false; };
  }, [old]);
  return old && ready;
}

/** Kept while the tab is open, so leaving a piece and coming back does not start the count again. */
const pieces = new Map<string, { rounds: number; harm: boolean }>();

interface Props {
  lang: "en" | "es";
  age: Age;
  grade: number;
  task: string;
  piece: string;
}

const WritingHelp = ({ lang, age, grade, task, piece }: Props) => {
  const w = WORDS[lang].help;
  const code = useSaved().saved?.code;
  const key = `${lang}|${grade}|${task}`;
  const [kept, setKept] = useState(() => pieces.get(key) ?? { rounds: 0, harm: false });
  const [step, setStep] = useState<"idle" | "notice" | "sending">("idle");
  const [reply, setReply] = useState<Reply | null>(null);

  const keep = (next: { rounds: number; harm: boolean }) => {
    pieces.set(key, next);
    setKept(next);
  };

  const send = async () => {
    setStep("sending");
    setReply(null);
    const got = await call("help", { age, lang, grade, task, piece: piece.trim(), ...(code ? { code } : {}) }, "writing-help", WAIT_MS);
    if (got.ok && got.harm) keep({ ...kept, harm: true });
    // Only help that was shown uses up a round, the same as on the server.
    else if (got.ok && got.feedback) keep({ ...kept, rounds: kept.rounds + 1 });
    setReply(got);
    setStep("idle");
  };

  if (kept.harm) {
    return (
      <div className="help harm" role="alert">
        <h3>{w.harmTitle}</h3>
        <p>{w.harmWhy}</p>
        <p><strong>{w.harmAlone}</strong></p>
        <ul>
          <li><a href="tel:911">{w.harm911}</a></li>
          <li><a href="tel:988">{w.harm988}</a></li>
          <li>{w.harmTrust}</li>
        </ul>
        <p className="note">{w.harmStory}</p>
      </div>
    );
  }

  const feedback = reply?.ok ? reply.feedback : undefined;
  let said: string | null = null;
  if (reply && reply.ok === false) said = w.stops[reply.stop];
  else if (reply?.ok && reply.nothing) said = w.nothing;
  else if (reply?.ok && !reply.feedback) said = w.rejected;
  const used = kept.rounds >= ROUNDS || (!!reply && reply.ok === false && reply.stop === "rounds");

  return (
    <div className="help" aria-live="polite">
      {feedback && (
        <>
          <h3>{w.works}</h3>
          <blockquote>{feedback.works.quote}</blockquote>
          <p>{feedback.works.say}</p>
          <h3>{w.fix}</h3>
          <blockquote>{feedback.fix.quote}</blockquote>
          <p>{feedback.fix.say}</p>
          <h3>{w.question}</h3>
          <p>{feedback.question}</p>
          <p className="note">{w.canBeWrong}</p>
        </>
      )}
      {said && <p className="note">{said}</p>}
      {used && <p className="note">{w.usedUp}</p>}
      {step === "sending" && <p role="status">{w.reading}</p>}
      {step === "notice" && (
        <div className="notice">
          <h3>{w.noticeTitle}</h3>
          {w.notice.map((line) => <p key={line}>{line}</p>)}
          <button type="button" className="btn" disabled={piece.trim().length < SHORTEST} onClick={send}>{w.send}</button>
          <button type="button" className="link" onClick={() => setStep("idle")}>{w.no}</button>
        </div>
      )}
      {step === "idle" && !used && (
        <button type="button" className="btn plain" disabled={piece.trim().length < SHORTEST}
          onClick={() => (kept.rounds || reply ? send() : setStep("notice"))}>
          {kept.rounds ? w.again : w.ask}
        </button>
      )}
    </div>
  );
};

export default WritingHelp;
