// The one call the browser makes for saved levels and group pages. Codes go in the request body only:
// never in an address, a log line or an error.
import { supabase } from "@/integrations/supabase/client";
import { readReply, type Reply } from "./saved.mjs";

const WAIT_MS = 20000;

export async function call(op: string, fields: Record<string, unknown>): Promise<Reply> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const late = new Promise<Reply>((done) => {
      timer = setTimeout(() => done({ ok: false, stop: "unavailable" }), WAIT_MS);
    });
    const sent = supabase.functions.invoke("levels", { body: { op, ...fields } }).then(({ data, error }) => readReply(data, error));
    return await Promise.race([sent, late]);
  } catch {
    return { ok: false, stop: "unavailable" };
  } finally {
    clearTimeout(timer);
  }
}
