// What `levels` and `writing-help` share about return codes: a code is hashed and never stored, logged
// or echoed, and every guess is counted in the database BEFORE the lookup.
// @ts-types="./levels-shape.d.mts"
import type { CodeKind } from "./levels-shape.mjs";

export class Stop extends Error {
  constructor(public status: number, public stop: string) {
    super(stop);
  }
}

export const sha256 = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");

export const HOUR = 3600;
export const DAY = 86400;

export interface CodeLimits {
  wrong: { hour: number; day: number };
  perCode: Record<CodeKind, number>;
}

export const CODE_LIMITS: CodeLimits = {
  wrong: { hour: 30, day: 100 }, // wrong codes from one address
  perCode: { learner: 60, leader: 240, join: 240 }, // requests an hour with one code
};

type Rpc = (fn: string, args: Record<string, unknown>) => Promise<unknown>;

export function counters(rpc: Rpc, limits: CodeLimits) {
  /** Counts one hit; refuses when that makes more than `max` in the window. No count means no. */
  async function count(bucket: string, window: number, max: number) {
    const n = await rpc("rate_limit_hit", { p_bucket: bucket, p_window_seconds: window });
    if (typeof n !== "number") throw new Error("no count");
    if (n > max) throw new Stop(429, "too_many");
  }

  /** Runs a lookup by code, counted as a wrong guess unless the code turns out to be right. */
  async function byCode<T>(ip: string, kind: CodeKind, hash: string, look: () => Promise<T>, missed: (found: T) => boolean): Promise<T> {
    const wrong: [string, number, number][] = [
      [`levels:wrong:${ip}:h`, HOUR, limits.wrong.hour],
      [`levels:wrong:${ip}:d`, DAY, limits.wrong.day],
    ];
    for (const [bucket, window, max] of wrong) await count(bucket, window, max);
    await count(`levels:code:${hash}:h`, HOUR, limits.perCode[kind]);
    const found = await look();
    if (missed(found)) throw new Stop(200, "not_found");
    for (const [bucket, window] of wrong) await rpc("rate_limit_refund", { p_bucket: bucket, p_window_seconds: window });
    return found;
  }

  return { count, byCode };
}
