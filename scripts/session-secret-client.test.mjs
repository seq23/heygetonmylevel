// Audit row heygetonmylevel #13, the browser side: every write to a session carries the session's
// secret, and nothing writes the session tables directly (the database refuses those; see
// supabase/tests/session_secret.test.ts). A new call that forgets the secret fails here, not in a
// child's session.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SRC = new URL("../src/", import.meta.url).pathname;
function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return walk(p);
    return /\.(ts|tsx)$/.test(n) && !p.includes("/integrations/supabase/types") ? [p] : [];
  });
}
const files = walk(SRC).map((p) => ({ p, text: readFileSync(p, "utf8") }));

// The text of every call `<open>...` up to its matching close paren.
export function calls(text, open) {
  const out = [];
  for (let i = text.indexOf(open); i !== -1; i = text.indexOf(open, i + 1)) {
    let depth = 0, j = i + open.length - 1;
    for (; j < text.length; j++) {
      if (text[j] === "(") depth++;
      else if (text[j] === ")" && --depth === 0) break;
    }
    out.push(text.slice(i, j + 1));
  }
  return out;
}

const SESSION_RPCS = ["update_session", "delete_session_data", "add_response", "add_passage", "add_questions"];

test("the scan finds the calls it is meant to guard (a scan that sees nothing proves nothing)", () => {
  for (const name of SESSION_RPCS) {
    const n = files.flatMap((f) => calls(f.text, `rpc("${name}"`)).length;
    assert.ok(n >= 1, `no rpc("${name}") found in src`);
  }
  assert.ok(files.flatMap((f) => calls(f.text, 'from("sessions")')).length >= 1);
});

test("every session rpc call passes the session's secret", () => {
  for (const f of files) for (const name of SESSION_RPCS) for (const c of calls(f.text, `rpc("${name}"`)) {
    assert.match(c, /p_secret:\s*session\.secret/, `${f.p}: ${name} call without the secret:\n${c}`);
  }
});

test("nothing in src writes passages, questions or responses directly, or touches a session row except to start it", () => {
  for (const f of files) {
    for (const t of ["passages", "questions", "responses"]) {
      assert.equal(f.text.includes(`from("${t}")`), false, `${f.p} reads or writes ${t} directly`);
    }
    for (const c of calls(f.text, 'from("sessions")')) {
      assert.match(c, /^from\("sessions"\)$/, "unexpected shape");
    }
    for (const m of f.text.matchAll(/from\("sessions"\)\s*\.(\w+)/g)) {
      assert.equal(m[1], "insert", `${f.p}: from("sessions").${m[1]} (only the start of a session may touch the table)`);
    }
  }
});

test("a session is started with the hash of a secret that stays in memory", () => {
  const ctx = files.find((f) => f.p.endsWith("contexts/SessionContext.tsx")).text;
  assert.match(ctx, /from\("sessions"\)\.insert\(\{\s*id,\s*secret_hash:\s*hash\s*\}\)/);
  assert.match(ctx, /makeSessionSecret\(\)/);
  for (const f of files) {
    assert.equal(/(local|session)Storage\.\w+Item\([^)]*secret/i.test(f.text), false, `${f.p} stores the secret`);
  }
});

test("leaving the page still ends the session, with the key and the secret (not a beacon that cannot carry them)", () => {
  const ctx = files.find((f) => f.p.endsWith("contexts/SessionContext.tsx")).text;
  assert.equal(ctx.includes("sendBeacon"), false);
  const [fetchCall] = calls(ctx, "fetch(");
  assert.match(fetchCall, /keepalive:\s*true/);
  assert.match(fetchCall, /apikey/);
  assert.match(fetchCall, /p_secret/);
});
