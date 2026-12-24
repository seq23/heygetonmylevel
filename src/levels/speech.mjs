// Read aloud with the device's own voice only. A network voice would send the words (which depend on
// the learner's grade) to another company, so it counts as no voice at all.

/** The device voices we like best, per language. */
const LIKED = { en: /samantha|karen/i, es: /paulina|monica|mónica/i };

export function deviceVoice(synth, lang = "en") {
  const voices = synth?.getVoices?.() ?? [];
  const local = voices.filter((v) => v.localService === true && new RegExp(`^${lang}([-_]|$)`, "i").test(v.lang));
  return local.find((v) => LIKED[lang].test(v.name)) ?? local[0] ?? null;
}

/** Speaks the text; calls onFail when this device cannot. */
export function readAloud(win, text, onFail, lang = "en") {
  const synth = win?.speechSynthesis;
  const voice = deviceVoice(synth, lang);
  if (!synth || !voice || !win.SpeechSynthesisUtterance) return onFail();
  try {
    synth.cancel();
    const u = new win.SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.85;
    // "canceled" and "interrupted" are our own stop, not a broken voice.
    u.onerror = (e) => { if (e?.error !== "canceled" && e?.error !== "interrupted") onFail(); };
    synth.speak(u);
  } catch {
    onFail();
  }
}
