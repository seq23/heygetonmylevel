// Grade 4 is hand written: the words live in g04.words.mjs; this file proves them and draws the numbers.
import md from "./g04.words.mjs";
import { F, lcm } from "./lib.mjs";
const DEN = [2, 3, 4, 5, 6, 8, 10, 12];
const digits = (a) => String(a).split("").map((x, i, all) => x * 10 ** (all.length - 1 - i));
const times = (a, n, from = 0) => { let s = from; for (let i = 0; i < n; i++) s += a; return s; };
const divide = (a, d) => { let q = 0; for (let p = 1000; p >= 1; p /= 10) while (a >= d * p) { a -= d * p; q += p; } return [q, a]; };
const UNITS = [["hour", "minute", 60, "horas", "minutos"], ["minute", "second", 60, "minutos", "segundos"], ["meter", "centimeter", 100, "metros", "centímetros"], ["kilometer", "meter", 1000, "kilómetros", "metros"], ["foot", "inch", 12, "pies", "pulgadas"], ["yard", "foot", 3, "yardas", "pies"], ["pound", "ounce", 16, "libras", "onzas"]];
const ANGLES_ES = { acute: "agudo", right: "recto", obtuse: "obtuso", straight: "llano" };
const many = (u) => ({ foot: "feet", inch: "inches" })[u] ?? `${u}s`;
const GEN = {
  "m1.s1": (r) => { const a = r.i(123, 4999), b = r.i(3, 9), D = String(a).split("").map(Number); if (D.filter((x) => !x).length > 1 || D.every((x) => x * b < 10)) return null;
    return { v: { a, b }, q: `${a} x ${b} = ?`, ad: `${b} boxes hold ${a} screws each. How many in all?`, a: a * b, c: digits(a).reduce((s, x) => s + x * b, 0), w: [+D.map((x) => (x * b) % 10).join(""), a + b, a * b + r.p([-10, 10]) * b], es: `${a} x ${b} = ¿?`, esAd: `${b} cajas tienen ${a} tornillos cada una. ¿Cuántos tornillos hay en total?` }; },
  "m1.s2": (r) => { const a = r.i(12, 99), b = r.i(12, 99); if (a % 10 === 0 || b % 10 === 0) return null; const [p, q] = digits(a), [s, t] = digits(b);
    return { v: { a, b }, q: `${a} x ${b} = ?`, a: a * b, c: p * s + p * t + q * s + q * t, w: [p * s + q * t, a * t + a * (s / 10), a + b], es: `${a} x ${b} = ¿?` }; },
  "m1.s3": (r) => { const a = r.i(12, 240), n = r.i(3, 9), c = r.i(5, 99); if (c === n) return null;
    return { v: { a, n, c }, q: `${n} bookcases hold ${a} books each. ${c} more books are on the cart. How many books are there in all?`, ad: `A shift packs ${a} boxes an hour for ${n} hours, then ${c} more. How many boxes?`, a: a * n + c, c: times(a, n, c), w: [a * n, a * (n + c), a + n + c], es: `${n} libreros tienen ${a} libros cada uno. Hay ${c} libros más en el carrito. ¿Cuántos libros hay en total?`, esAd: `Un turno empaca ${a} cajas por hora durante ${n} horas y después ${c} cajas más. ¿Cuántas cajas son?` }; },
  "m2.s1": (r) => { const d = r.i(3, 9), q = r.i(24, 999), a = d * q, z = String(q); return { v: { d, q }, q: `${a} ÷ ${d} = ?`, a: q, ok: divide(a, d).join() === `${q},0`, w: [/^\d0\d$/.test(z) ? +z.replace("0", "") : null, a - d, q + r.p([-1, 1])], es: `${a} ÷ ${d} = ¿?` }; },
  "m2.s2": (r) => { const d = r.i(3, 9), q = r.i(12, 400), m = r.i(1, d - 1), a = d * q + m, S = (x, y) => `${x} remainder ${y}`, SE = (x, y) => `${x} residuo ${y}`; if (2 * m === d) return null;
    return { v: { d, q }, q: `${a} ÷ ${d} = ? remainder ?`, a: S(q, m), c: S(...divide(a, d)), w: [S(q - 1, m + d), S(q, d - m), `${q}`], es: `¿Cuánto es ${a} ÷ ${d} y cuál es el residuo?`, aEs: SE(q, m), wEs: [SE(q - 1, m + d), SE(q, d - m), `${q}`] }; },
  "m2.s3": (r) => { const d = r.i(4, 9), q = r.i(3, 30), m = r.i(1, d - 1), a = d * q + m, k = r.p(["need", "full", "left"]); if (k === "left" && q === m) return null;
    let c = 0; if (k === "need") while (c * d < a) c++; else if (k === "full") while ((c + 1) * d <= a) c++; else for (c = a; c >= d;) c -= d;
    return { v: { d, q }, q: k === "need" ? `${a} people are going. Each van holds ${d}. How many vans do they need?` : `${a} muffins, ${d} in each box. How many ${k === "full" ? "full boxes" : "muffins are left over"}?`,
      es: k === "need" ? `Van a ir ${a} personas. En cada camioneta caben ${d}. ¿Cuántas camionetas necesitan?` : `Hay ${a} panquecitos y se ponen ${d} en cada caja. ${k === "full" ? "¿Cuántas cajas se llenan por completo?" : "¿Cuántos panquecitos sobran?"}`,
      a: { need: q + 1, full: q, left: m }[k], c, w: [k === "need" ? q : null, k === "full" ? q + 1 : null, k === "left" ? q : null, a - d] }; },
  "m3.s1": (r) => { const d = r.i(2, 8), n = r.i(1, d - 1), k = r.i(2, 6); if (d * k > 24 || n === k) return null; return { v: { d, k }, q: `${n}/${d} = ?/${d * k}`, es: `${n}/${d} = ¿?/${d * k}`, a: n * k, c: Array.from({ length: d * k }, (_, i) => i).find((x) => F(x, d * k).toString() === F(n, d).toString()), w: [n + d * k - d, n, n === 1 ? null : k] }; },
  "m3.s2": (r) => { const b = r.p(DEN), e = r.p(DEN), a = r.i(1, b - 1), c = r.i(1, e - 1), x = a * e - c * b; if (b === e || (x && r.i(1, 5) === 1) || (!x && r.b() && r.b())) return null;
    const L = lcm(b, e), p = a * (L / b), q = c * (L / e), s = x < 0 ? "<" : x > 0 ? ">" : "="; return { v: {}, q: `Which sign fits: ${a}/${b} __ ${c}/${e}?`, es: `¿Qué signo va aquí: ${a}/${b} __ ${c}/${e}?`, a: s, c: p < q ? "<" : p > q ? ">" : "=", w: s === "=" ? [">", "<"] : [s === "<" ? ">" : "<", "="] }; },
  "m3.s3": (r) => { const d = r.i(3, 12), a = r.i(1, d - 1), b = r.i(1, d - 1), plus = r.b(); if (!plus && a <= b) return null; const t = plus ? a + b : a - b; let at = a; for (let i = 0; i < b; i++) at += plus ? 1 : -1;
    return { v: { d }, q: `${a}/${d} ${plus ? "+" : "-"} ${b}/${d} = ?`, es: `${a}/${d} ${plus ? "+" : "-"} ${b}/${d} = ¿?`, a: `${t}/${d}`, ok: at === t && F(t, d).toString() === F(at, d).toString() && t !== t * d, w: [plus ? `${t}/${2 * d}` : null, plus ? (a > b ? `${a - b}/${d}` : null) : `${a + b}/${d}`, `${t}`] }; },
  "m4.s1": (r) => { const s = r.p(["acute", "right", "obtuse", "straight"]), g = { acute: r.i(20, 75), right: 90, obtuse: r.i(105, 160), straight: 180 }[s], turn = r.i(0, 359), R = (x) => [Math.cos((x * Math.PI) / 180), Math.sin((x * Math.PI) / 180)], [x, y] = R(turn), [z, w] = R(turn + g);
    const m = Math.round((Math.acos(Math.max(-1, Math.min(1, x * z + y * w))) * 180) / Math.PI), W = [s === "obtuse" ? "acute" : "obtuse", s === "right" ? "acute" : "right"];
    const last = ["acute", "right", "obtuse", "straight"].find((k) => k !== s && !W.includes(k));
    return { v: s === "acute" ? { acute: g } : s === "obtuse" ? { obtuse: g } : {}, q: `Drawn: ${g} degrees, turned ${turn}. What kind of angle is this?`, a: s, c: m === 180 ? "straight" : m > 90 ? "obtuse" : m === 90 ? "right" : "acute", w: [...W, last], es: `Drawn: ${g} grados, con un giro de ${turn}. ¿Qué tipo de ángulo es este?`, aEs: ANGLES_ES[s], wEs: [...W, last].map((k) => ANGLES_ES[k]) }; },
  "m4.s2": (r) => { const T = r.p([90, 180]), a = r.i(10, T - 10), o = (T === 90 ? 180 : 90) - a; if (2 * a === T) return null; return { v: {}, q: `A ${T === 90 ? "right angle" : "straight line"} is split into ${a}° and ?°. What is the missing angle?`, es: `${T === 90 ? "Un ángulo recto está dividido" : "Una línea recta está dividida"} en ${a}° y ¿?°. ¿Cuánto mide el ángulo que falta?`, a: T - a, c: (() => { let x = 0; while (a + x < T) x++; return x; })(), w: [o > 0 ? o : null, T + a, 360 - a] }; },
  "m4.s3": (r) => { const [big, small, f, bigEs, smallEs] = r.p(UNITS), n = r.i(2, 12); return { v: { n }, es: `${n} ${bigEs} = ¿? ${smallEs}`, q: `${n} ${many(big)} = ? ${many(small)}`, a: n * f, c: times(f, n), w: [n + f, f % n ? null : f / n, n * (f === 100 ? 10 : 100)] }; },
};
export default md.split(/^### math\.g04\./m).slice(1).map((b) => {
  const [head, ...rest] = b.trim().split("\n"), [skill, title] = head.split(" — "), line = (k) => rest.find((x) => x.startsWith(`- ${k}: `)).slice(k.length + 4);
  return [skill, title, line("Ask"), line("Numbers"), line("Answer"), line("Check"), line("Wrong"), GEN[skill]];
});
