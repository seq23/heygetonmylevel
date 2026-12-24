// Under a checked level: the offer to save it, and after that what is saved. "Not now" loses nothing;
// the level stays on the screen and the offer shrinks to one link.
import { useState } from "react";
import { Link } from "react-router-dom";
import { labelName, type Lang } from "../../supabase/functions/_shared/levels-shape.mjs";
import { KEEP } from "./keepWords.mjs";
import { useSaved } from "./LevelsContext";
import { CodeBox, Remember, stopText } from "./parts";
import { PATHS } from "./words.mjs";

const SaveCard = ({ lang }: { lang: Lang }) => {
  const k = KEEP[lang];
  const { saved, gone, declined, decline, saveNew, retry } = useSaved();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [fresh, setFresh] = useState(false);

  const save = async () => {
    setBusy(true);
    setProblem(null);
    const reply = await saveNew();
    setBusy(false);
    if (reply.ok === false) setProblem(stopText(k, reply.stop, k.unreachable));
    else setFresh(true);
  };

  if (saved) {
    return (
      <div className="card">
        {fresh ? (
          <>
            <p>{k.yourName(labelName(saved.label, lang))}</p>
            <CodeBox lang={lang} label={k.yourCode} code={saved.code} />
            <p className="note">{k.writeDown}</p>
            <Remember lang={lang} />
          </>
        ) : null}
        <p role="status">
          {saved.status === "saving" ? k.saving : saved.status === "failed" ? k.saveFailed : k.savedAs(labelName(saved.label, lang))}
        </p>
        {saved.status === "failed" && <button type="button" className="btn" onClick={retry}>{k.tryAgain}</button>}
        {fresh && <button type="button" className="btn plain" onClick={() => setFresh(false)}>{k.done}</button>}
        <Link className="link" to={PATHS[lang].code}>{k.myCode}</Link>
      </div>
    );
  }

  const failed = problem && <p className="flag" role="alert">{problem}</p>;
  return (
    <>
      {gone && <p className="flag" role="status">{k.gone}</p>}
      {declined ? (
        <>
          {failed}
          <button type="button" className="link" disabled={busy} onClick={save}>{k.saveLater}</button>
        </>
      ) : (
        <div className="card">
          <h2>{k.offerTitle}</h2>
          <p className="note">{k.offerSay}</p>
          {failed}
          <button type="button" className="btn" disabled={busy} onClick={save}>{busy ? k.saving : problem ? k.tryAgain : k.saveButton}</button>
          <button type="button" className="btn plain" onClick={decline}>{k.notNow}</button>
          <Link className="link" to={PATHS[lang].code} state={{ add: true }}>{k.haveCode}</Link>
        </div>
      )}
    </>
  );
};

export default SaveCard;
