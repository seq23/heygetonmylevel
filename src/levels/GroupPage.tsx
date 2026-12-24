// Group pages: an adult makes a group and keeps two codes; learners join with one; the leader opens one
// page of made-up names and levels with the other. The leader's codes are held by this screen only.
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { SKILLS, labelName, makeCode, makeLabel, showCode, type Lang } from "../../supabase/functions/_shared/levels-shape.mjs";
import { call } from "./api";
import { AGES } from "./engine.mjs";
import { KEEP } from "./keepWords.mjs";
import { useSaved } from "./LevelsContext";
import { CodeBox, CodeForm, Page, Remember, Sure, Tick, stopText } from "./parts";
import { shownLevel, toSaved, workTogether, type Group, type Member, type Reply } from "./saved.mjs";
import { WORDS } from "./words.mjs";

type View = "home" | "make" | "made" | "leader" | "open" | "join" | "joined";
type Sheet = { what: "group" | "learners" | "join"; n: number };
type Ask = { kind: "remove"; who: Member } | { kind: "delete" } | null;

const GroupPage = ({ lang = "en" }: { lang?: Lang }) => {
  const k = KEEP[lang];
  const w = WORDS[lang];
  const { age, setAge, all, saved, adopt } = useSaved();
  const wantsJoin = Boolean((useLocation().state as { join?: boolean } | null)?.join);
  const [view, setView] = useState<View>(wantsJoin ? "join" : "home");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [adult, setAdult] = useState(false);
  const [leads, setLeads] = useState(false);
  const [under, setUnder] = useState<boolean | null>(null);
  const [codes, setCodes] = useState<{ leader: string; join: string | null } | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [ask, setAsk] = useState<Ask>(null);
  const [issued, setIssued] = useState<{ id: string; code: string } | null>(null);
  const [newMember, setNewMember] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  // Kept so a retry after a lost reply sends the same codes again.
  const making = useRef<{ leader: string; join: string } | null>(null);
  const joining = useRef<{ code: string; label: string } | null>(null);

  useEffect(() => {
    if (sheet) window.print();
  }, [sheet]);

  const go = (next: View) => {
    setView(next);
    setProblem(null);
    setSaid(null);
    setAsk(null);
  };
  const send = async (op: string, fields: Record<string, unknown>, notFound: string): Promise<Reply> => {
    setBusy(true);
    setProblem(null);
    setSaid(null);
    const reply = await call(op, fields);
    setBusy(false);
    if (reply.ok === false) setProblem(stopText(k, reply.stop, notFound));
    return reply;
  };
  const close = () => {
    setCodes(null);
    setGroup(null);
    setIssued(null);
    setSheet(null);
    go("home");
  };

  const openGroup = async (leader: string) => {
    const reply = await send("group_view", { leader }, k.leaderNotFound);
    if (reply.ok && reply.group) {
      setCodes((c) => (c?.leader === leader ? c : { leader, join: null }));
      setGroup(reply.group);
      go("open");
    }
  };

  const make = async () => {
    making.current ??= { leader: makeCode("leader"), join: makeCode("join") };
    const { leader, join } = making.current;
    const reply = await send("group_create", { leader, join, adult: true, leads: true, permission: under === true }, k.unreachable);
    if (reply.ok) {
      making.current = null;
      setCodes({ leader, join });
      setAdult(false);
      setLeads(false);
      setUnder(null);
      go("made");
    }
  };

  const join = async (joinCode: string) => {
    const mine = saved ? { code: saved.code, label: saved.label } : (joining.current ??= { code: makeCode("learner"), label: makeLabel() });
    const reply = await send("group_join", { join: joinCode, code: mine.code, label: mine.label, age, levels: toSaved(all) }, k.joinNotFound);
    if (reply.ok && reply.learner) {
      joining.current = null;
      setNewMember(!saved);
      adopt(reply.learner, mine.code, true);
      go("joined");
    }
  };

  /** A leader action, then the page read again so it shows what the server now holds. */
  const act = async (op: string, fields: Record<string, unknown>, after?: () => void) => {
    const reply = await send(op, { leader: codes!.leader, ...fields }, k.leaderNotFound);
    setAsk(null);
    if (!reply.ok) return;
    after?.();
    const again = await call("group_view", { leader: codes!.leader });
    if (again.ok && again.group) setGroup(again.group);
    else setProblem(k.unreachable);
  };

  const dropGroup = async () => {
    const reply = await send("group_delete", { leader: codes!.leader }, k.leaderNotFound);
    setAsk(null);
    if (reply.ok || (reply.ok === false && reply.stop === "not_found")) {
      close();
      setSaid(k.groupDeleted);
    }
  };

  const date = (at: string) => new Date(at).toLocaleDateString(lang === "es" ? "es-US" : "en-US", { month: "short", day: "numeric", year: "numeric" });
  const today = () => new Date().toLocaleDateString(lang === "es" ? "es-US" : "en-US");
  const members = [...(group?.learners ?? [])].sort((a, b) => labelName(a.label, lang).localeCompare(labelName(b.label, lang), lang));
  const together = workTogether(members, lang);
  const levelText = (m: Member, skill: (typeof SKILLS)[number]) => {
    const s = shownLevel(m.levels, skill, lang);
    if (!s) return <span>{k.notChecked}</span>;
    return (
      <span>
        {s.level === 0 ? k.startFirst : w.gradeName(s.level)}
        {s.from === lang ? "" : ` (${k.otherLang})`}
        {s.at && <small> {k.checked(date(s.at))}</small>}
        {s.refresh && <small> · {k.refresh}</small>}
      </span>
    );
  };
  const togetherList = together.length ? (
    <ul className="levels-list">
      {together.map((g) => (
        <li key={`${g.skill}${g.from}${g.level}`}>
          {k.togetherLine(w.names[g.skill], `${g.level === 0 ? k.startFirst : w.gradeName(g.level)}${g.from === lang ? "" : ` (${k.otherLang})`}`, g.learners.map((m) => labelName(m.label, lang)).join(", "))}
        </li>
      ))}
    </ul>
  ) : <p>{k.noTogether}</p>;

  const flags = (
    <>
      {said && <p className="flag" role="status">{said}</p>}
      {problem && <p className="flag" role="alert">{problem}</p>}
    </>
  );
  const back = <button type="button" className="link" onClick={close}>{k.back}</button>;
  const print = (what: Sheet["what"]) => setSheet({ what, n: Date.now() });

  let body;
  if (view === "home") {
    body = (
      <>
        <h1>{k.groupTitle}</h1>
        {flags}
        <p>{k.groupSay}</p>
        <button type="button" className="btn" onClick={() => go("leader")}>{k.haveLeader}</button>
        <button type="button" className="btn plain" onClick={() => go("make")}>{k.makeGroup}</button>
        <button type="button" className="btn plain" onClick={() => go("join")}>{k.joinGroup}</button>
      </>
    );
  } else if (view === "make") {
    body = (
      <>
        <h1>{k.makeGroup}</h1>
        {flags}
        <Tick checked={adult} onChange={setAdult}>{k.adultTick}</Tick>
        <Tick checked={leads} onChange={setLeads}>{k.leadsTick}</Tick>
        <fieldset className="stack">
          <legend className="title">{k.underAsk}</legend>
          <label className="tick"><input type="radio" name="under" checked={under === false} onChange={() => setUnder(false)} /><span>{k.underNo}</span></label>
          <label className="tick"><input type="radio" name="under" checked={under === true} onChange={() => setUnder(true)} /><span>{k.underYes}</span></label>
        </fieldset>
        <p className="note">{k.underNote}</p>
        <button type="button" className="btn" disabled={busy || !adult || !leads || under === null} onClick={make}>{busy ? k.making : k.make}</button>
        {back}
      </>
    );
  } else if (view === "made" && codes) {
    body = (
      <>
        <h1>{k.groupTitle}</h1>
        {flags}
        <p className="flag">{k.keepBoth}</p>
        <div className="card"><CodeBox lang={lang} label={k.leaderCode} code={codes.leader} /></div>
        <div className="card">
          <CodeBox lang={lang} label={k.joinCode} code={codes.join!} />
          <button type="button" className="btn plain" onClick={() => print("join")}>{k.printJoin}</button>
        </div>
        <button type="button" className="btn" disabled={busy} onClick={() => openGroup(codes.leader)}>{k.openGroup}</button>
        {back}
      </>
    );
  } else if (view === "leader") {
    body = (
      <>
        <h1>{k.groupTitle}</h1>
        {flags}
        {busy && <p role="status">{k.loading}</p>}
        <CodeForm kind="leader" ask={k.leaderAsk} short={k.shortLeader} button={k.show} busy={busy} onCode={openGroup} />
        {back}
      </>
    );
  } else if (view === "open" && group && codes) {
    body = (
      <>
        <h1>{k.groupTitle}</h1>
        {flags}
        {!group.permission && (
          <div className="card">
            <p>{k.permissionOff}</p>
            <button type="button" className="btn plain" disabled={busy} onClick={() => act("group_permission", { permission: true })}>{k.permissionGive}</button>
          </div>
        )}
        {members.length === 0 && <p>{k.empty}</p>}
        {members.map((m) => (
          <div className="card" key={m.id}>
            <h2>{labelName(m.label, lang)}</h2>
            <ul className="levels-list">
              {SKILLS.map((skill) => <li key={skill}><b>{w.names[skill]}:</b> {levelText(m, skill)}</li>)}
            </ul>
            {issued?.id === m.id && (
              <div role="status">
                <p>{k.newCodeFor(labelName(m.label, lang))}</p>
                <CodeBox lang={lang} label={k.yourCode} code={issued.code} />
              </div>
            )}
            {ask?.kind === "remove" && ask.who.id === m.id ? (
              <Sure say={k.removeSure(labelName(m.label, lang))} yes={k.removeYes} no={k.keepIt} busy={busy}
                onYes={() => act("group_remove", { learner: m.id })} onNo={() => setAsk(null)} />
            ) : (
              <div className="row">
                <button type="button" className="link" disabled={busy} onClick={() => { const code = makeCode("learner"); act("group_new_code", { learner: m.id, code }, () => setIssued({ id: m.id, code })); }}>{k.newCode}</button>
                <button type="button" className="link" onClick={() => setAsk({ kind: "remove", who: m })}>{k.remove}</button>
              </div>
            )}
          </div>
        ))}
        {members.length > 0 && (
          <>
            <div className="card">
              <h2>{k.together}</h2>
              {togetherList}
            </div>
            <button type="button" className="btn" onClick={() => print("group")}>{k.printGroup}</button>
            <button type="button" className="btn plain" onClick={() => print("learners")}>{k.printLearners}</button>
          </>
        )}
        {codes.join ? (
          <div className="card">
            <CodeBox lang={lang} label={k.joinCode} code={codes.join} />
            <button type="button" className="btn plain" onClick={() => print("join")}>{k.printJoin}</button>
          </div>
        ) : null}
        <button type="button" className="btn plain" disabled={busy} onClick={() => { const join = makeCode("join"); act("group_new_join", { join }, () => { setCodes({ leader: codes.leader, join }); setSaid(k.newJoinSay); }); }}>{k.newJoin}</button>
        <button type="button" className="btn plain" onClick={close}>{k.closeGroup}</button>
        {ask?.kind === "delete"
          ? <Sure say={k.deleteGroupSure} yes={k.deleteYes} no={k.keepIt} busy={busy} onYes={dropGroup} onNo={() => setAsk(null)} />
          : <button type="button" className="link" onClick={() => setAsk({ kind: "delete" })}>{k.deleteGroup}</button>}
      </>
    );
  } else if (view === "join") {
    body = (
      <>
        <h1>{k.joinGroup}</h1>
        {flags}
        <p>{k.joinSay}</p>
        {!age ? (
          <>
            <h2>{w.who}</h2>
            <div className="stack">
              {AGES.map((value) => <button type="button" className="btn plain" key={value} onClick={() => setAge(value)}>{w.ages[value]}</button>)}
            </div>
          </>
        ) : (
          <>
            {busy && <p role="status">{k.joining}</p>}
            <CodeForm kind="join" ask={k.joinAsk} short={k.shortJoin} button={k.join} busy={busy} onCode={join} />
          </>
        )}
        {back}
      </>
    );
  } else if (view === "joined" && saved) {
    body = (
      <>
        <h1>{k.joinGroup}</h1>
        {flags}
        <p className="big" role="status">{k.joined(labelName(saved.label, lang))}</p>
        {newMember && (
          <div className="card">
            <CodeBox lang={lang} label={k.yourCode} code={saved.code} />
            <p className="note">{k.writeDown}</p>
            <Remember lang={lang} />
          </div>
        )}
        {back}
      </>
    );
  } else {
    body = <>{flags}{back}</>;
  }

  return (
    <Page lang={lang} path="group" title={k.groupTitle}>
      <div className="screen no-print">{body}</div>
      {/* Print sheets. The leader code is never on one. */}
      <div className="print-only">
        {sheet?.what === "join" && codes?.join && (
          <section className="sheet-page">
            <h2>{k.joinSheet}</h2>
            <p>{k.joinSheetSay}</p>
            <p className="code">{showCode(codes.join)}</p>
          </section>
        )}
        {sheet?.what === "group" && (
          <section className="sheet-page">
            <h2>{k.groupSheet}</h2>
            <table>
              <thead>
                <tr><th scope="col">{k.learner}</th>{SKILLS.map((s) => <th scope="col" key={s}>{w.names[s]}</th>)}</tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id}><th scope="row">{labelName(m.label, lang)}</th>{SKILLS.map((s) => <td key={s}>{levelText(m, s)}</td>)}</tr>
                ))}
              </tbody>
            </table>
            <h3>{k.together}</h3>
            {togetherList}
            <p>{k.notGrade}</p>
            <p>{k.printedOn(today())}</p>
          </section>
        )}
        {sheet?.what === "learners" && members.map((m) => (
          <section className="sheet-page" key={m.id}>
            <h2>{k.sheetTitle}</h2>
            <p className="big">{labelName(m.label, lang)}</p>
            <table>
              <tbody>
                {SKILLS.map((s) => <tr key={s}><th scope="row">{w.names[s]}</th><td>{levelText(m, s)}</td></tr>)}
              </tbody>
            </table>
            <p>{k.notGrade}</p>
            <p>{k.printedOn(today())}</p>
          </section>
        ))}
      </div>
    </Page>
  );
};

export default GroupPage;
