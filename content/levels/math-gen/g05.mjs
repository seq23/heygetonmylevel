import { F, add, sub, mul, div, dec, lcm, gcd, usd, val } from "./lib.mjs";
const DEN = [2, 3, 4, 5, 6, 8, 10, 12];
const mixed = (f) => (f.d === 1 || f.n < f.d ? `${f}` : `${Math.floor(f.n / f.d)} ${f.n % f.d}/${f.d}`);
const SIZE_ES = { bigger: "mayor", smaller: "menor", equal: "igual" };
export default [
  ["m1.s1", "Compare decimals",
    "\"Which sign fits: {a} __ {b}?\" Choices <, >, =. Adult form: \"One bolt is {a} inches wide. Another is {b} inches wide. Which sign fits: {a} __ {b}?\"",
    "both numbers are under 10 with 1 to 3 decimal places and share the whole number; most pairs have different lengths; about 1 in 8 pairs are equal, like 0.5 and 0.50.", "the sign that makes it true.", "write zeros so both have 3 places, then compare digit by digit from the left.",
    "the opposite sign (or > when equal) = thought more digits means a bigger number, or turned the sign around; = (or < when equal) = stopped after the first digits that match",
    (r) => { const w = r.i(0, 9), pa = r.i(1, 3), pb = r.i(1, 3); let na = r.i(1, 10 ** pa - 1), nb = r.i(1, 10 ** pb - 1); const same = r.i(1, 8) === 1; if (same && pa >= pb) return null; if (same) nb = na * 10 ** (pb - pa);
      const S = (n, p) => `${w}.${String(n).padStart(p, "0")}`, A = S(na, pa), B = S(nb, pb), d = sub(F(na, 10 ** pa), F(nb, 10 ** pb)).n, s = d < 0 ? "<" : d > 0 ? ">" : "=", x = A.padEnd(5, "0"), y = B.padEnd(5, "0");
      return { v: {}, q: `Which sign fits: ${A} __ ${B}?`, ad: w ? `One pipe is ${A} inches wide. Another is ${B} inches wide. Which sign fits: ${A} __ ${B}?` : null, a: s, c: x === y ? "=" : x < y ? "<" : ">", w: s === "=" ? [">", "<"] : [s === "<" ? ">" : "<", "="], es: `¿Qué signo va aquí: ${A} __ ${B}?`, esAd: w ? `Un tubo mide ${A} pulgadas de ancho. Otro mide ${B} pulgadas de ancho. ¿Qué signo va aquí: ${A} __ ${B}?` : null }; }],
  ["m1.s2", "Add and subtract decimals",
    "\"{a} {+|-} {b} = ?\" Typed. The two numbers have different numbers of decimal places. Adult form: \"A receipt shows {x} and {y}. What is the total?\" or \"You have {x} and spend {y}. How much is left?\" in dollars and cents.",
    "a 5..60 with 1 decimal place; b is 1.01 to 9.99 with 2 decimal places; a is bigger than b.", "the exact sum or difference, as a decimal; the adult form in dollars and cents.", "change both to hundredths, work with whole numbers, change back.",
    "digits lined up on the right, not on the decimal point = place-value slip; the other operation = misread the sign; off by 1 whole = forgot to carry or borrow",
    (r) => { const t = r.i(50, 600), h = r.i(101, 999), plus = r.b(); if (!(t % 10) || !(h % 10) || t * 10 - h < 100) return null; const a = F(t, 10), b = F(h, 100), ans = plus ? add(a, b) : sub(a, b), H = plus ? t * 10 + h : t * 10 - h;
      const W = [plus ? t + h : Math.abs(t - h), plus ? t * 10 - h : t * 10 + h, H + (plus ? -100 : 100)];
      return { v: { a: t / 10 }, q: `${dec(a)} ${plus ? "+" : "-"} ${dec(b)} = ?`, ad: plus ? `A receipt shows ${usd(t * 10)} and ${usd(h)}. What is the total?` : `You have ${usd(t * 10)} and spend ${usd(h)}. How much is left?`, a: dec(ans), c: dec(F(H, 100)), w: W.map((x) => dec(F(x, 100))), ada: usd(H), adw: W.map(usd), es: `${dec(a)} ${plus ? "+" : "-"} ${dec(b)} = ¿?`, esAd: plus ? `Un recibo muestra ${usd(t * 10)} y ${usd(h)}. ¿Cuál es el total?` : `Tienes ${usd(t * 10)} y gastas ${usd(h)}. ¿Cuánto te queda?` }; }],
  ["m1.s3", "Multiply a decimal by a whole number",
    "\"{a} x {n} = ?\" Typed. Adult form: \"Gas is ${a} a gallon. How much for {n} gallons?\" Child: \"One juice box is ${a}. How much for {n}?\"",
    "a is 1.15 to 4.95 with 2 decimal places, n 3..9.", "a*n, in dollars and cents.", "a added n times, in cents.",
    "decimal point one place too far right = put the point in the wrong place; whole part times n with the cents left alone = multiplied only the dollars; a+n = added",
    (r) => { const c = r.i(115, 495), n = r.i(3, 9); if (c % 100 === 0) return null; let s = 0; for (let i = 0; i < n; i++) s += c;
      return { v: { n }, q: `One juice box is ${usd(c)}. How much for ${n}?`, ad: `Paint thinner is ${usd(c)} a pint. How much for ${n} pints?`, a: usd(c * n), c: usd(s), w: [usd(c * n * 10), usd(Math.floor(c / 100) * n * 100 + (c % 100)), usd(c + 100 * n)], es: `Una cajita de jugo cuesta ${usd(c)}. ¿Cuánto cuestan ${n}?`, esAd: `El diluyente de pintura cuesta ${usd(c)} la pinta. ¿Cuánto cuestan ${n} pintas?` }; }],
  ["m2.s1", "Find a common denominator",
    "\"What is the smallest bottom number that works for both {a}/{b} and {c}/{e}?\" Typed. Adult form: \"A recipe uses {a}/{b} cup and {c}/{e} cup. What is the smallest bottom number for both?\"",
    "b and e from {2,3,4,5,6,8,10,12}, not equal; tops 1..bottom-1.", "the least common multiple of b and e.", "list multiples of the bigger bottom number and stop at the first one the smaller bottom number divides.",
    "b+e = added the bottom numbers; b*e, or twice the answer when b*e is right = a common one, but not the smallest; the bigger of b and e, or the greatest common factor when that is right = did not check that both divide it",
    (r) => { const b = r.p(DEN), e = r.p(DEN); if (b === e) return null; const a = r.i(1, b - 1), c = r.i(1, e - 1), L = lcm(b, e), M = Math.max(b, e); let k = M; while (k % Math.min(b, e)) k += M; if (gcd(a, b) > 1 || gcd(c, e) > 1) return null;
      return { v: {}, q: `What is the smallest bottom number that works for both ${a}/${b} and ${c}/${e}?`, ad: `A recipe uses ${a}/${b} cup of milk and ${c}/${e} cup of oil. What is the smallest bottom number that works for both?`, a: L, c: k, w: [b + e, b * e === L ? 2 * L : b * e, M === L ? gcd(b, e) : M], es: `¿Cuál es el denominador más pequeño que sirve para ${a}/${b} y también para ${c}/${e}?`, esAd: `Una receta lleva ${a}/${b} de taza de leche y ${c}/${e} de taza de aceite. ¿Cuál es el denominador más pequeño que sirve para las dos fracciones?` }; }],
  ["m2.s2", "Add fractions with different denominators",
    "\"{a}/{b} + {c}/{e} = ?\" Typed fraction or mixed number; any equal fraction counts. Adult form: \"You sand for {a}/{b} hour and paint for {c}/{e} hour. How long in all?\"",
    "b and e from {2,3,4,5,6,8,10,12}, not equal; fractions in lowest terms, less than 1.", "(a*e+c*b)/(b*e), exact; choices over 1 are shown as mixed numbers.", "change both to the least common denominator and count the parts.",
    "(a+c)/(b+e) = added tops and bottoms; (a+c)/lcm = changed the bottoms but not the tops; (a+c)/(b*e) = multiplied the bottoms only",
    (r) => { const b = r.p(DEN), e = r.p(DEN), a = r.i(1, b - 1), c = r.i(1, e - 1); if (b === e || gcd(a, b) > 1 || gcd(c, e) > 1) return null; const L = lcm(b, e);
      const es = `${a}/${b} + ${c}/${e} = ¿?`, esAd = `Lijas durante ${a}/${b} de hora y pintas durante ${c}/${e} de hora. ¿Cuánto tiempo es en total, en horas?`;
      if (b * e === L) return { es, esAd, v: {}, q: `${a}/${b} + ${c}/${e} = ?`, ad: `You sand for ${a}/${b} hour and paint for ${c}/${e} hour. How long in all, in hours?`, a: mixed(add(F(a, b), F(c, e))), c: mixed(F(a * (L / b) + c * (L / e), L)), w: [mixed(F(a + c, b + e)), mixed(F(a + c, L)), null] };
      return { es, esAd, v: {}, q: `${a}/${b} + ${c}/${e} = ?`, ad: `You sand for ${a}/${b} hour and paint for ${c}/${e} hour. How long in all, in hours?`, a: mixed(add(F(a, b), F(c, e))), c: mixed(F(a * (L / b) + c * (L / e), L)), w: [mixed(F(a + c, b + e)), mixed(F(a + c, L)), mixed(F(a + c, b * e))] }; }],
  ["m2.s3", "Subtract fractions with different denominators",
    "\"{a}/{b} - {c}/{e} = ?\" Typed; any equal fraction counts. About 1 in 3 start from a mixed number. Adult form: \"A board is {x} feet long. You cut off {c}/{e} foot. How much is left?\"",
    "b and e from {2,3,4,5,6,8,10,12}, not equal; w 0..3 whole feet in front of a/b; the first number is bigger.", "the exact difference; choices over 1 are shown as mixed numbers.", "answer + second fraction gives the first number.",
    "tops subtracted over bottoms subtracted (tops over the common denominator if that cannot be done) = subtracted straight across; the sum = added instead; the answer plus one part of the common denominator = slip changing a top",
    (r) => { const b = r.p(DEN), e = r.p(DEN), a = r.i(1, b - 1), c = r.i(1, e - 1), w = r.i(0, 2) ? 0 : r.i(1, 3); if (b === e || gcd(a, b) > 1 || gcd(c, e) > 1) return null; const x = add(w, F(a, b)), y = F(c, e), d = sub(x, y), L = lcm(b, e); if (d.n <= 0) return null;
      const across = (a - c) * (b - e) > 0 ? add(w, F(a - c, b - e)) : F(Math.abs(w * b + a - c), L); if (across.n <= 0) return null;
      return { v: { w }, q: `${mixed(x)} - ${c}/${e} = ?`, ad: `A board is ${w ? mixed(x) + " feet" : `${a}/${b} foot`} long. You cut off ${c}/${e} foot. How much is left, in feet?`, a: mixed(d), ok: add(d, y).toString() === x.toString(), w: [mixed(across), mixed(add(x, y)), mixed(add(d, F(1, L)))], es: `${mixed(x)} - ${c}/${e} = ¿?`, esAd: `Una tabla mide ${w ? mixed(x) + " pies" : `${a}/${b} de pie`} de largo. Cortas ${c}/${e} de pie. ¿Cuánto queda, en pies?` }; }],
  ["m3.s1", "Fraction of a whole number",
    "child: \"{n}/{d} of the {t} players are new. How many are new?\" Adult: \"You have worked {n}/{d} of your {t} hours for the month. How many hours is that?\" Typed.",
    "d 3..8, n 2..7 (less than d), k 3..12; t = d*k.", "t*n/d.", "split t into d equal groups and add up n of them.",
    "t/d = found one part only; t-n*k = found the part left over; t/n when whole, or t-n = used the top number to divide or subtract",
    (r) => { const d = r.i(3, 8), n = r.i(2, 7), k = r.i(3, 12), t = d * k; if (n >= d || gcd(n, d) > 1) return null; let c = 0; for (let i = 0; i < n; i++) c += t / d;
      return { v: { d, n, k }, q: `${n}/${d} of the ${t} players are new. How many are new?`, ad: `You have worked ${n}/${d} of your ${t} hours for the month. How many hours is that?`, a: (t * n) / d, c, w: [k, t - n * k, t % n ? t - n : t / n], es: `${n}/${d} de los ${t} jugadores son nuevos. ¿Cuántos jugadores son nuevos?`, esAd: `Has trabajado ${n}/${d} de tus ${t} horas del mes. ¿Cuántas horas son?` }; }],
  ["m3.s2", "Multiply two fractions",
    "\"{a}/{b} x {c}/{e} = ?\" Typed; any equal fraction counts. Picture: a square cut both ways. Adult form: \"A recipe needs {a}/{b} cup of rice. You make {c}/{e} of it. How much rice?\"",
    "b 2..8, e 2..6; tops 1..bottom-1; lowest terms.", "(a*c)/(b*e).", "cut a square into b by e small boxes; count the a by c boxes that are shaded both ways.",
    "a*e/(b*c) = turned the second fraction over (divided); (a+c)/(b+e) = added across; a/b + c/e = added the fractions",
    (r) => { const b = r.i(2, 8), e = r.i(2, 6), a = r.i(1, b - 1), c = r.i(1, e - 1); if (gcd(a, b) > 1 || gcd(c, e) > 1) return null; let hit = 0, all = 0; for (let i = 0; i < b; i++) for (let j = 0; j < e; j++) { all++; if (i < a && j < c) hit++; }
      return { v: { b, e }, q: `${a}/${b} x ${c}/${e} = ?`, ad: `A recipe needs ${a}/${b} cup of rice. You make ${c}/${e} of the recipe. How much rice, in cups?`, a: mul(F(a, b), F(c, e)), c: F(hit, all), w: [div(F(a, b), F(c, e)), F(a + c, b + e), add(F(a, b), F(c, e))], es: `${a}/${b} x ${c}/${e} = ¿?`, esAd: `Una receta lleva ${a}/${b} de taza de arroz. Preparas ${c}/${e} de la receta. ¿Cuánto arroz necesitas, en tazas?` }; }],
  ["m3.s3", "Will the product be bigger or smaller?",
    "\"Without working it out: is {n} x {f} bigger than, smaller than, or equal to {n}?\" Choices: bigger, smaller, equal. Adult form: \"A shift pays ${n}. Today it pays {f} times that. Is it more, less or the same?\" with the same choices.",
    "n 6..90; f is a fraction below 1, a fraction above 1, or a form of 1 like 4/4 (about 1 in 6).", "compare f with 1.", "work out n*f exactly and compare it with n.",
    "bigger for smaller, smaller for bigger or equal = thinks multiplying always makes more, or compared the wrong way; equal (or bigger when equal) = did not compare the top with the bottom",
    (r) => { const n = r.i(6, 90), d = r.i(2, 9), t = r.i(1, 6) === 1 ? d : r.i(1, 2 * d); const a = t > d ? "bigger" : t < d ? "smaller" : "equal", p = sub(mul(n, F(t, d)), n).n;
      return { v: { n }, q: `Without working it out: is ${n} x ${t}/${d} bigger than, smaller than, or equal to ${n}?`, ad: `A shift pays $${n}. Today it pays ${t}/${d} times that. Is today's pay bigger, smaller or equal?`, a, c: p > 0 ? "bigger" : p < 0 ? "smaller" : "equal", w: a === "equal" ? ["smaller", "bigger"] : [a === "bigger" ? "smaller" : "bigger", "equal"],
        es: `Sin hacer la cuenta: ¿${n} x ${t}/${d} es mayor, menor o igual que ${n}?`, esAd: `Un turno paga $${n}. Hoy paga ${t}/${d} veces esa cantidad. ¿El pago de hoy es mayor, menor o igual?`,
        aEs: SIZE_ES[a], wEs: (a === "equal" ? ["smaller", "bigger"] : [a === "bigger" ? "smaller" : "bigger", "equal"]).map((x) => SIZE_ES[x]) }; }],
  ["m4.s1", "Volume of a box",
    "\"A box is {l} by {w} by {h} units. How many unit cubes fill it?\" Typed. Adult form: \"A raised garden bed is {l} feet by {w} feet by {h} feet. How many cubic feet of soil fill it?\"",
    "l 3..10, w 2..6, h 2..5 (garden beds use h 1 to 3).", "l*w*h cubic units.", "count the cubes in one layer, then add h layers.",
    "l*w = found one layer only; l+w+h = added the sides; 2*(l*w+l*h+w*h) = found the outside area",
    (r) => { const l = r.i(3, 10), w = r.i(2, 6), h = r.i(2, 5); let c = 0; for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) c += l;
      return { v: { l, w, h }, q: `A box is ${l} by ${w} by ${h} units. How many unit cubes fill it?`, ad: h > 3 ? `A storage bin is ${l} feet by ${w} feet by ${h} feet. How many cubic feet does it hold?` : `A raised garden bed is ${l} feet by ${w} feet by ${h} feet. How many cubic feet of soil fill it?`, a: l * w * h, c, w: [l * w, l + w + h, 2 * (l * w + l * h + w * h)], es: `Una caja mide ${l} por ${w} por ${h} unidades. ¿Cuántos cubos de una unidad se necesitan para llenarla?`, esAd: h > 3 ? `Un contenedor mide ${l} pies por ${w} pies por ${h} pies. ¿Cuántos pies cúbicos le caben?` : `Una jardinera elevada mide ${l} pies por ${w} pies por ${h} pies. ¿Cuántos pies cúbicos de tierra se necesitan para llenarla?` }; }],
  ["m4.s2", "Read and plot points",
    "one of two kinds, chosen by code. read: a dot is drawn; \"What are its coordinates?\" plot: \"Start at (0, 0). Go right {x} and up {y}. Where are you?\" Typed (x, y). Adult form: a street map with numbered blocks.",
    "x 0..10, y 0..10; x is not y.", "(x, y).", "count grid lines from the dot to each axis.",
    "(y, x) = swapped across and up; (x+1, y) = counted the lines, starting at 1; (x, 0), or (0, y) when y is 0 = gave one direction only",
    (r) => { const x = r.i(0, 10), y = r.i(0, 10); if (x === y) return null; let i = 0, j = 0; while (i < x) i++; while (j < y) j++; const P = (a, b) => `(${a}, ${b})`;
      const drawn = r.b(), es = drawn ? `Drawn: un punto ${x} a la derecha y ${y} hacia arriba desde (0, 0). ¿Cuáles son sus coordenadas?` : `Empieza en (0, 0). Avanza ${x} a la derecha y ${y} hacia arriba. ¿En qué punto estás?`;
      const esAd = `En un mapa de calles empiezas en (0, 0), caminas ${x} ${x === 1 ? "cuadra" : "cuadras"} al este y ${y} ${y === 1 ? "cuadra" : "cuadras"} al norte. ¿En qué punto estás?`;
      return { v: { x, y }, es, esAd, q: drawn ? `Drawn: a dot ${x} right and ${y} up from (0, 0). What are its coordinates?` : `Start at (0, 0). Go right ${x} and up ${y}. Where are you?`, ad: `On a street map you start at (0, 0), walk ${x} blocks east and ${y} blocks north. What point are you at?`.replace(/\b1 blocks/g, "1 block"), a: P(x, y), c: P(i, j), w: [P(y, x), P(x + 1, y), y ? (x ? P(x, 0) : P(1, y + 1)) : P(0, x + 1)] }; }],
  ["m4.s3", "Read a line graph",
    "\"How much did it change from {t1} to {t2}?\" or \"Between which two times did it rise the most?\" Code draws five points joined by lines. Adult form: water in a tank, miles driven or a phone battery. Typed, or choices of times.",
    "five readings, each an even number from 10 to 90; the biggest rise is at least 4 more than the next; the change asked about is not 0.", "change: the difference of the two readings; most: the pair with the biggest rise.", "change: add up the steps between the two times; most: sort the rises and take the top one.",
    "the later reading alone (change), or a pair with a smaller rise (most) = read a height, not a change; the two readings added (change), or the biggest fall (most) = went the wrong way; the first step only or 2 too many (change), or the second biggest rise (most) = did not check every step",
    (r) => { const y = [0, 0, 0, 0, 0].map(() => 2 * r.i(5, 45)), T = ["8:00", "9:00", "10:00", "11:00", "12:00"], st = y.slice(1).map((x, i) => x - y[i]), P = (i) => `${T[i]} to ${T[i + 1]}`, PE = (i) => `de ${T[i]} a ${T[i + 1]}`, show = T.map((t, i) => `${t} ${y[i]}`).join(", ");
      if (r.b()) { const i = r.i(0, 2), j = r.i(i + 2, 4), a = Math.abs(y[j] - y[i]); if (!a) return null; const f = (u) => `Drawn: ${show}. By how ${u} from ${T[i]} to ${T[j]}?`, s1 = Math.abs(st[i]);
        const g = (u) => `Drawn: ${show}. ¿En ${u} de ${T[i]} a ${T[j]}?`;
        return { v: {}, es: g("cuántas personas cambió el público"), esAd: g("cuántos galones cambió el tanque"), q: f("many people did the crowd change"), ad: f("many gallons did the tank change"), a, c: Math.abs(st.slice(i, j).reduce((s, x) => s + x, 0)), w: [y[j], y[i] + y[j], s1 && s1 !== a ? s1 : a + 2] }; }
      const o = [0, 1, 2, 3].sort((a, b) => st[b] - st[a]); if (st[o[0]] <= 0 || st[o[0]] - st[o[1]] < 4 || st[o[3]] >= 0) return null; let b = 0; st.forEach((x, i) => { if (x > st[b]) b = i; });
      const rest = [o[1], o[2]]; const f = (u) => `Drawn: ${show}. Between which two times did ${u} rise the most?`;
      const g = (u) => `Drawn: ${show}. ¿Entre qué dos horas subió más ${u}?`;
      return { v: {}, q: f("the crowd"), ad: f("the water in the tank"), a: P(o[0]), c: P(b), w: [P(rest[1]), P(o[3]), P(rest[0])], es: g("el número de personas"), esAd: g("el agua del tanque"), aEs: PE(o[0]), wEs: [PE(rest[1]), PE(o[3]), PE(rest[0])] }; }],
];
