// One question on screen: the passage if there is one, the question, and the choices.
import { useEffect, useRef, useState } from "react";
import { readAloud } from "./speech.mjs";
import type { Item } from "./engine.mjs";
import { WORDS } from "./words.mjs";

/** A second tap of a double tap must not answer the next question. */
const SETTLE_MS = 400;

interface Props {
  item: Item;
  progress: string;
  /** Set once an answer is shown (practice). The check moves straight on. */
  chosen?: number | null;
  onChoose: (index: number) => void;
  /** Whether "Read it to me" is offered. Never on the reading check: that would test listening. */
  canRead: boolean;
  lang?: "en" | "es";
}

const Question = ({ item, progress, chosen = null, onChoose, canRead, lang = "en" }: Props) => {
  const w = WORDS[lang];
  const heading = useRef<HTMLHeadingElement>(null);
  const shownAt = useRef(0);
  const [noVoice, setNoVoice] = useState(false);
  const shown = chosen !== null;

  useEffect(() => {
    shownAt.current = performance.now();
    setNoVoice(false);
    // Screen reader and keyboard users land on the new question, not where the last button was.
    heading.current?.focus();
    return () => window.speechSynthesis?.cancel();
  }, [item.id]);

  const choose = (index: number) => {
    if (shown || performance.now() - shownAt.current < SETTLE_MS) return;
    onChoose(index);
  };

  const read = () => {
    const said = [item.passage, item.question, ...item.choices.map((c, i) => w.choiceSaid(i + 1, c))].filter(Boolean).join(" \n");
    readAloud(window, said, () => setNoVoice(true), lang);
  };

  return (
    <div className="card">
      <p className="note">{progress}</p>
      {item.passage && (
        <>
          {item.title && <p className="title">{item.title}</p>}
          <p className="pass">{item.passage}</p>
        </>
      )}
      <h2 className="ques" tabIndex={-1} ref={heading}>{item.question}</h2>
      {canRead && (
        <button type="button" className="link" onClick={read}>{w.readToMe}</button>
      )}
      {canRead && noVoice && <p className="flag" role="alert">{w.noVoice}</p>}
      <div className="stack">
        {item.choices.map((choice, i) => (
          <button
            type="button"
            key={`${item.id}:${i}`}
            className={`opt${shown ? (i === item.answer ? " yes" : i === chosen ? "" : " no") : ""}`}
            disabled={shown}
            onClick={() => choose(i)}
          >
            {choice}
            {shown && i === item.answer && <strong> {w.rightAnswer}</strong>}
            {shown && i === chosen && i !== item.answer && <strong> {w.yourPick}</strong>}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Question;
