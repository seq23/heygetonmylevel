// The one way the browser calls the server, for saved levels, group pages and writing help. Codes go in the request body only:
// never in an address, a log line or an error.
import { supabase } from "@/integrations/supabase/client";
import { readReply, type Reply } from "./saved.mjs";

const WAIT_MS = 20000;

export async function call(op: string, fields: Record<string, unknown>, fn: "levels" | "writing-help" = "levels", wait = WAIT_MS): Promise<Reply> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const late = new Promise<Reply>((done) => {
      timer = setTimeout(() => done({ ok: false, stop: "unavailable" }), wait);
    });
    const sent = supabase.functions.invoke(fn, { body: { op, ...fields } }).then(({ data, error }) => readReply(data, error));
    return await Promise.race([sent, late]);
  } catch {
    return { ok: false, stop: "unavailable" };
  } finally {
    clearTimeout(timer);
  }
}
