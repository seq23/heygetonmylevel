// A session's secret: random, held in memory only (never localStorage). The database keeps just its
// SHA-256 hex, and every later write or delete must present the secret itself
// (migration 20261223120000_session_secret.sql). No imports: supabase/tests/session_secret.test.ts
// runs this exact function against the real migration.
const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

export async function makeSessionSecret(): Promise<{ secret: string; hash: string }> {
  const secret = hex(crypto.getRandomValues(new Uint8Array(32)));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return { secret, hash: hex(new Uint8Array(digest)) };
}
