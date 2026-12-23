// The one short piece a writing level needs. The words stay in memory: nothing saves or sends them,
// and browser spelling help is off because some of it runs on another company's computers.
import { useState } from "react";
import { runCheck } from "../../content/levels/writing-checks.mjs";

/** What each offline check looks at, in plain words. A miss says "Check this", never "wrong". */
const SAYS: Record<string, (n: string) => string> = {
  capitals: () => "Each sentence starts with a capital letter.",
  endmarks: () => "The last sentence has an end mark.",
  norepeat: () => "No word is typed twice in a row.",
  minwords: (n) => `It has ${n} words or more.`,
  minsentences: (n) => `It has ${n} sentences or more.`,
  minparagraphs: (n) => `It has ${n} parts or more. Press Enter to start a new part.`,
  maxsentencewords: (n) => `No sentence has more than ${n} words.`,
  mincommas: (n) => `It has ${n} commas or more.`,
  quote: () => "It puts someone's words inside quote marks.",
  any: (list) => `It uses one of these: ${list.split(",").map((w) => w.split("_").join(" ")).join(", ")}.`,
  letterparts: () => "It has a hello line, the letter, a goodbye line and a name on the last line.",
};
/** The piece is not finished while it is shorter than asked. The other checks are things to look at. */
const LENGTH = ["minwords", "minsentences", "minparagraphs"];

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
}

const Piece = ({ prompt, checks, draft, onDraft, onDone }: Props) => {
  const [looked, setLooked] = useState(false);
  const [ticked, setTicked] = useState(false);
  const results = checks.map((spec) => {
    const [name, arg] = parse(spec);
    return { spec, name, label: SAYS[name]?.(arg) ?? spec, ok: draft.trim().length > 0 && runCheck(spec, draft.trim()) };
  });
  const longEnough = results.every((r) => r.ok || !LENGTH.includes(r.name));

  return (
    <div className="card">
      <h2 tabIndex={-1}>Write a short piece</h2>
      <label className="ques" htmlFor="piece">{prompt}</label>
      <p className="note">Do not type your name or where you live. We do not save or send what you write.</p>
      <textarea
        id="piece"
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
      <button type="button" className="btn plain" onClick={() => setLooked(true)} disabled={!draft.trim()}>Check my writing</button>
      {looked && (
        <>
          <ul className="checks" aria-live="polite">
            {results.map((r) => (
              <li key={r.spec} className={r.ok ? undefined : "todo"}>{r.ok ? "Looks good: " : "Check this: "}{r.label}</li>
            ))}
          </ul>
          <label className="tick">
            <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} />
            <span>I read it again and checked the list.</span>
          </label>
          {!longEnough && <p className="note">Write a bit more to finish.</p>}
          <button type="button" className="btn" disabled={!ticked || !longEnough} onClick={onDone}>I am done</button>
        </>
      )}
    </div>
  );
};

export default Piece;
