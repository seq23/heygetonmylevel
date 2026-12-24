// The one short piece a writing level needs. The words stay in memory: nothing saves them,
// and browser spelling help is off because some of it runs on another company's computers. The one
// exception is writing help (WritingHelp.tsx): 13 and older, and only when they press Send.
import { useState } from "react";
import { runCheck } from "../../content/levels/writing-checks.mjs";
import type { Age } from "./engine.mjs";
import WritingHelp, { useHelpReady } from "./WritingHelp";
import { WORDS } from "./words.mjs";

/** The piece is not finished while it is shorter than asked. The other checks are things to look at. */
const LENGTH = ["minwords", "minsentences", "minparagraphs"];

/** "in_my_opinion,because" as the words a learner reads. */
const listed = (arg: string) => arg.split(",").map((word) => word.split("_").join(" ")).join(", ");

const parse = (spec: string) => {
  const at = spec.indexOf(":");
  return at < 0 ? [spec, ""] : [spec.slice(0, at), spec.slice(at + 1)];
};

interface Props {
  prompt: string;
  checks: string[];
  draft: string;
  onDraft: (text: string) => void;
  onDone: () => void;
  lang?: "en" | "es";
  age: Age;
  grade: number;
}

const Piece = ({ prompt, checks, draft, onDraft, onDone, lang = "en", age, grade }: Props) => {
  const helpReady = useHelpReady(age);
  // The code checks come first: help is offered only after they have been looked at once.
  const [checked, setChecked] = useState(false);
  const w = WORDS[lang];
  const [looked, setLooked] = useState(false);
  const [ticked, setTicked] = useState(false);
  const results = checks.map((spec) => {
    const [name, arg] = parse(spec);
    return { spec, name, label: w.says[name]?.(name === "any" ? listed(arg) : arg) ?? spec, ok: draft.trim().length > 0 && runCheck(spec, draft.trim(), lang) };
  });
  const longEnough = results.every((r) => r.ok || !LENGTH.includes(r.name));

  return (
    <div className="card">
      <h2 tabIndex={-1}>{w.writeShort}</h2>
      <label className="ques" htmlFor="piece">{prompt}</label>
      <p className="note">{helpReady ? w.noNameHelp : w.noName}</p>
      <textarea
        id="piece"
        lang={lang}
        value={draft}
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        data-gramm="false"
        onChange={(e) => {
          onDraft(e.target.value);
          setLooked(false);
          setTicked(false);
        }}
      />
      <button type="button" className="btn plain" onClick={() => { setLooked(true); setChecked(true); }} disabled={!draft.trim()}>{w.checkWriting}</button>
      {looked && (
        <>
          <ul className="checks" aria-live="polite">
            {results.map((r) => (
              <li key={r.spec} className={r.ok ? undefined : "todo"}>{r.ok ? w.looksGood : w.checkThis}{r.label}</li>
            ))}
          </ul>
          <label className="tick">
            <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} />
            <span>{w.readAgain}</span>
          </label>
          {!longEnough && <p className="note">{w.writeMore}</p>}
          <button type="button" className="btn" disabled={!ticked || !longEnough} onClick={onDone}>{w.done}</button>
        </>
      )}
      {helpReady && checked && <WritingHelp key={`${grade}|${prompt}`} lang={lang} age={age} grade={grade} task={prompt} piece={draft} />}
    </div>
  );
};

export default Piece;
