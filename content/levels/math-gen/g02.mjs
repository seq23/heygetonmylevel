import { NAMES, com, usd, pl } from "./lib.mjs";
const columns = (a, b) => (Math.floor(a / 10) + Math.floor(b / 10)) * 10 + ((a % 10) + (b % 10));
const COINS = [["quarter", 25, "quarters"], ["dime", 10, "dimes"], ["nickel", 5, "nickels"], ["penny", 1, "pennies"]];
const list = (xs) => (xs.length < 2 ? xs[0] : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const T = (h, m) => `${h}:${String(m).padStart(2, "0")}`;
const listEs = (xs) => (xs.length < 2 ? xs[0] : `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)}`);
// the coin names are written out in words so the Spanish adds no digits
const COINS_ES = [["moneda de veinticinco centavos", "monedas de veinticinco centavos"], ["moneda de diez centavos", "monedas de diez centavos"], ["moneda de cinco centavos", "monedas de cinco centavos"], ["moneda de un centavo", "monedas de un centavo"]];
export default [
  ["m1.s1", "Add two-digit numbers",
    "\"{a} + {b} = ?\" Typed. Picture: rods and cubes. Adult form: \"Groceries are ${a} and gas is ${b}. How much together?\"",
    "a 12..79, b 11..79; a+b is 100 or less; about 2 in 3 need a new ten.", "a+b.", "add the tens, add the ones, then join them.",
    "the new ten dropped, or 10 too many when none is needed = regrouping slip; a+b+1 or a+b-1 = fact slip in the ones; the bigger take away the smaller = subtracted",
    (r) => { const a = r.i(12, 79), b = r.i(11, 79); if (a + b > 100) return null; const re = (a % 10) + (b % 10) > 9; if (!re && r.b()) return null;
      return { v: { a, b }, q: `${a} + ${b} = ?`, ad: `Groceries are $${a} and gas is $${b}. How much together?`, a: a + b, c: columns(a, b), w: [a + b + (re ? -10 : 10), a + b + r.p([1, -1]), Math.abs(a - b)], es: `${a} + ${b} = ¿?`, esAd: `Las compras del supermercado cuestan $${a} y la gasolina cuesta $${b}. ¿Cuánto es en total?` }; }],
  ["m1.s2", "Subtract two-digit numbers",
    "\"{a} - {b} = ?\" Typed. Picture: rods and cubes. Adult form: \"You have ${a} and spend ${b}. How much is left?\"",
    "a 31..99, b 12..79; a is at least 5 more than b; about 2 in 3 need a ten broken up.", "a-b.", "count up from b: ones to the next ten, then tens, then ones.",
    "smaller digit taken from bigger digit in each column (or 10 too few when no ten is broken) = did not break up a ten; a-b+10 = broke up a ten but did not cross it off; a+b = added",
    (r) => { const a = r.i(31, 99), b = r.i(12, 79); if (a - b < 5) return null; const re = a % 10 < b % 10; if (!re && r.b()) return null; let x = b, c = 0; while (x % 10 && x < a) { x++; c++; } while (x + 10 <= a) { x += 10; c += 10; } while (x < a) { x++; c++; }
      return { v: { a, b }, q: `${a} - ${b} = ?`, ad: `You have $${a} and spend $${b}. How much is left?`, a: a - b, c, w: [re ? (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + (b % 10) - (a % 10) : a - b - 10, a - b + 10, a + b], es: `${a} - ${b} = ¿?`, esAd: `Tienes $${a} y gastas $${b}. ¿Cuánto te queda?` }; }],
  ["m1.s3", "One-step word problem within 100",
    "one of three kinds, chosen by code. join: \"{name} had {a} stickers and got {b} more.\" left: \"A box had {t} screws. {b} were used. How many are left?\" start: \"Some people were on a bus. {b} more got on. Now there are {t}. How many were on at first?\" Typed.",
    "a 12..60, b 11..39; t = a+b and t is 100 or less.", "join: a+b; left and start: t-b.", "put the answer back in the story and see that the other number comes out.",
    "the other operation = picked add or subtract from one word, not from the story; answer+10 or -10 = tens slip; b = gave a number from the story",
    (r) => { const a = r.i(12, 60), b = r.i(11, 39), t = a + b, k = r.p(["join", "left", "start"]), n = r.p(NAMES); if (t > 100) return null; const ans = k === "join" ? t : a;
      const q = { join: `${n} had ${a} stickers and got ${b} more. How many stickers now?`, left: `A box had ${t} beads. ${b} were used. How many are left?`, start: `Some children were on a bus. ${b} more got on. Now there are ${t}. How many were on at first?` }[k];
      const ad = { join: `A shop had ${a} orders in the morning and ${b} more after lunch. How many orders?`, left: `A box had ${t} screws. ${b} were used. How many are left?`, start: `Some people were on a bus. ${b} more got on. Now there are ${t}. How many were on at first?` }[k];
      const es = { join: `${n} tenía ${a} calcomanías y consiguió ${b} más. ¿Cuántas calcomanías tiene ahora?`, left: `Una caja tenía ${t} cuentas. Se usaron ${b}. ¿Cuántas cuentas quedan?`, start: `Unos niños iban en un autobús. Subieron ${b} más. Ahora hay ${t}. ¿Cuántos había al principio?` }[k];
      const esAd = { join: `Una tienda tuvo ${a} pedidos en la mañana y ${b} más después del almuerzo. ¿Cuántos pedidos tuvo en total?`, left: `Una caja tenía ${t} tornillos. Se usaron ${b}. ¿Cuántos tornillos quedan?`, start: `Unas personas iban en un autobús. Subieron ${b} más. Ahora hay ${t}. ¿Cuántas había al principio?` }[k];
      return { v: { a, b }, q, ad, es, esAd, a: ans, ok: k === "join" ? ans - b === a : ans + b === t, w: [k === "join" ? Math.abs(a - b) : t + b, ans + (r.b() ? 10 : -10), b] }; }],
  ["m2.s1", "Read and build numbers to 1,000",
    "\"{h} hundreds, {t} tens and {o} ones make what number?\" Typed. Picture: squares of 100, rods, cubes. Adult form: \"{h} hundred-dollar bills, {t} tens and {o} ones. How many dollars?\"",
    "h 1..9, t 0..9, o 1..9; about 1 in 3 has no tens.", "100*h+10*t+o.", "write h, t and o side by side as digits.",
    "the zero left out, or an extra zero put in = place-value slip; tens and ones swapped = wrong place; h+t+o = added the digits",
    (r) => { const h = r.i(1, 9), t = r.i(0, 2) ? r.i(0, 9) : 0, o = r.i(1, 9), n = 100 * h + 10 * t + o;
      return { v: { h, t, o }, q: `${pl(h, "hundred")}, ${pl(t, "ten")} and ${pl(o, "one")} make what number?`, ad: `${pl(h, "hundred-dollar bill")}, ${pl(t, "ten-dollar bill")} and ${pl(o, "one-dollar bill")}. How many dollars?`, a: n, c: Number(`${h}${t}${o}`), w: [t ? 1000 * h + 10 * t + o : 10 * h + o, 100 * h + 10 * o + t, h + t + o],
        es: `¿Qué número forman ${pl(h, "centena")}, ${pl(t, "decena")} y ${pl(o, "unidad", "unidades")}?`, esAd: `${pl(h, "billete de cien dólares", "billetes de cien dólares")}, ${pl(t, "billete de diez dólares", "billetes de diez dólares")} y ${pl(o, "billete de un dólar", "billetes de un dólar")}. ¿Cuántos dólares son?` }; }],
  ["m2.s2", "Compare three-digit numbers",
    "\"Which sign fits: {a} __ {b}?\" Choices <, >, =. Adult form: \"Rent at one place is ${a}. At another it is ${b}. Which sign fits: {a} __ {b}?\"",
    "a 100..999, b 100..999; half the pairs share the hundreds digit; about 1 in 8 pairs are equal.", "the sign that makes it true.", "compare hundreds, then tens, then ones, and stop at the first place that differs.",
    "the opposite sign (or > when equal) = turned the sign around or compared the last digits; = (or < when equal) = stopped after the first digit",
    (r) => { const a = r.i(100, 999); let b = r.b() ? r.i(100, 999) : Math.floor(a / 100) * 100 + r.i(0, 99); if (r.i(1, 8) === 1) b = a; const A = [...`${a}`], B = [...`${b}`], i = A.findIndex((x, j) => x !== B[j]), s = a < b ? "<" : a > b ? ">" : "=";
      return { v: { a, b }, q: `Which sign fits: ${a} __ ${b}?`, ad: `Rent at one place is $${a}. At another it is $${b}. Which sign fits: ${a} __ ${b}?`, a: s, c: i < 0 ? "=" : A[i] < B[i] ? "<" : ">", w: s === "=" ? [">", "<"] : [s === "<" ? ">" : "<", "="], es: `¿Qué signo va aquí: ${a} __ ${b}?`, esAd: `La renta en un lugar es de $${a}. En otro es de $${b}. ¿Qué signo va aquí: ${a} __ ${b}?` }; }],
  ["m2.s3", "Count by 5s, 10s and 100s",
    "\"What comes next: {s}, {s+k}, {s+2k}, ?\" Typed. Adult form: \"You save ${k} each week and have ${s} now. How much will you have after 3 weeks?\"",
    "k is 5, 10 or 100; s 5..600 and a multiple of 5; about half the 10s counts cross a hundred.", "s+3*k.", "jump k at a time on a number line from s, 3 jumps.",
    "last number + 1 = counted by ones; last number + the wrong jump (10 for 5, 100 for 10, 10 for 100) = used another count; last number again = did not move on",
    (r) => { const k = r.p([5, 10, 100]); const s = r.i(1, 120) * 5; if (k === 10 && r.b() && Math.floor(s / 100) === Math.floor((s + 30) / 100)) return null; let c = s; for (let i = 0; i < 3; i++) c += k; const l = s + 2 * k; if (c > 1000) return null;
      return { v: { s }, q: `What comes next: ${s}, ${s + k}, ${l}, ?`, ad: `You save $${k} each week and have $${s} now. How much will you have after 3 weeks?`, a: s + 3 * k, c, w: [l + 1, l + { 5: 10, 10: 100, 100: 10 }[k], l], es: `¿Qué número sigue en esta serie: ${s}, ${s + k}, ${l}, ___?`, esAd: `Ahorras $${k} cada semana y ahora tienes $${s}. ¿Cuánto tendrás después de 3 semanas?` }; }],
  ["m3.s1", "Count a group of coins",
    "\"How many cents: {q} quarters, {d} dimes, {n} nickels and {p} pennies?\" with the coins drawn. Kinds with none are left out. Typed. Adult form: \"You find these coins in a coat. How much is it?\"",
    "q 0..3, d 0..4, n 0..3, p 0..4; at least two kinds; total is under 200 cents.", "25q+10d+5n+p cents.", "lay the coins out from biggest to smallest and count on one coin at a time.",
    "the number of coins = counted coins, not cents; dimes counted as 5 and nickels as 10 (or 5 more when they come out the same) = mixed up dimes and nickels by size; total-10 or -5 or -1 for one coin = skipped a coin",
    (r) => { const k = [r.i(0, 3), r.i(0, 4), r.i(0, 3), r.i(0, 4)]; if (k.filter(Boolean).length < 2) return null; const a = k.reduce((s, x, i) => s + x * COINS[i][1], 0); let c = 0; const coins = k.flatMap((x, i) => Array(x).fill(COINS[i][1])); coins.forEach((x) => { c += x; }); const sw = 25 * k[0] + 5 * k[1] + 10 * k[2] + k[3];
      const txt = list(k.map((x, i) => x && pl(x, COINS[i][0], COINS[i][2])).filter(Boolean));
      const txtEs = listEs(k.map((x, i) => x && pl(x, ...COINS_ES[i])).filter(Boolean));
      return { v: { q: k[0], d: k[1], n: k[2], p: k[3] }, es: `¿Cuántos centavos hay en ${txtEs}?`, esAd: `Encuentras estas monedas en un abrigo: ${txtEs}. ¿Cuántos centavos son?`, q: `How many cents: ${txt}?`, ad: `You find these coins in a coat: ${txt}. How many cents is it?`, a, c, w: [coins.length, sw === a ? a + 5 : sw, a - coins.at(-1)] }; }],
  ["m3.s2", "Change from a dollar",
    "child: \"A sticker costs {c} cents. You pay with 1 dollar. How much change?\" Adult: \"A stamp costs {c} cents. You pay with 1 dollar. How much change?\" Typed in cents.",
    "c 12..95; about half end in 5 or 0.", "100-c cents.", "count up from c to 100 with pennies, then dimes.",
    "110-c = did not cross off the ten after breaking it up; 100-c+1 = counted the first cent; c = gave the price",
    (r) => { const c = r.b() ? r.i(3, 19) * 5 : r.i(12, 95); let x = c, n = 0; while (x % 10) { x++; n++; } while (x < 100) { x += 10; n += 10; }
      const [kid, kidEs] = r.p([["sticker", "Una calcomanía"], ["pencil", "Un lápiz"], ["toy ring", "Un anillo de juguete"]]), [big, bigEs] = r.p([["stamp", "Una estampilla"], ["roll", "Un panecillo"], ["photocopy", "Una fotocopia"]]);
      return { v: { c }, q: `A ${kid} costs ${c} cents. You pay with 1 dollar. How much change?`, ad: `A ${big} costs ${c} cents. You pay with 1 dollar. How much change?`, a: 100 - c, c: n, w: [110 - c, 101 - c, c], es: `${kidEs} cuesta ${c} centavos. Pagas con 1 dólar. ¿Cuánto cambio te dan?`, esAd: `${bigEs} cuesta ${c} centavos. Pagas con 1 dólar. ¿Cuánto cambio te dan?` }; }],
  ["m3.s3", "Time to five minutes",
    "\"What time does the clock show?\" Code draws the hands. Typed as h:mm. Adult form: \"The clock at work shows this. What time is it?\"",
    "h 1..12, m 5..55 in fives, never 30.", "h:mm.", "read it back from the hand angles: minute angle divided by 6; hour angle divided by 30, whole part (0 is 12).",
    "the number the long hand points to used as the minutes, like 3:04 for 3:20 = did not count by fives; the next hour = read the hour hand as the number it is moving to; hands swapped = read the long hand as the hour",
    (r) => { const h = r.i(1, 12), k = r.i(1, 11), m = 5 * k; if (m === 30) return null; const ha = (h % 12) * 30 + m / 2, ma = 6 * m;
      return { v: { h, m }, q: `Drawn: hour hand at ${ha} degrees, minute hand at ${ma} degrees. What time does the clock show?`, a: T(h, m), c: T(Math.floor(ha / 30) || 12, ma / 6), w: [T(h, k), T((h % 12) + 1, m), T(k, (h * 5) % 60)], es: `Drawn: la manecilla de la hora está a ${ha} grados y el minutero a ${ma} grados. ¿Qué hora marca el reloj?` }; }],
  ["m4.s1", "Measure with a ruler",
    "\"How long is the {thing}?\" Code draws it above a ruler; in half the drawings it does not start at 0. Typed, in inches or centimeters. Adult form uses a bolt, a shelf bracket or a tile.",
    "s 0..5 (start mark), n 2..12 (length).", "n.", "count the spaces between the start mark and the end mark.",
    "the end mark when it starts past 0, or n+2 when it starts at 0 = read the number at the end only, or counted from the edge of the ruler; n+1 = counted the marks, not the spaces; n-1 = started counting at 1",
    (r) => { const s = r.b() ? 0 : r.i(2, 5), n = r.i(2, 12), e = s + n, [u, uEs] = r.p([["inches", "pulgadas"], ["centimeters", "centímetros"]]); let c = 0; for (let m = s; m < e; m++) c++; const f = (x) => `Drawn: ${x} from the ${s} mark to the ${e} mark. How long is it in ${u}?`, fEs = (x) => `Drawn: ${x} va de la marca ${s} a la marca ${e}. ¿Cuánto mide en ${uEs}?`;
      const [kid, kidEs] = r.p([["a crayon", "un crayón"], ["a feather", "una pluma"], ["a key", "una llave"]]), [big, bigEs] = r.p([["a bolt", "un perno"], ["a bracket", "un soporte"], ["a tile", "una baldosa"]]);
      return { v: { s, n }, q: f(kid), ad: f(big), a: n, c, w: [s ? e : n + 2, n + 1, n - 1], es: fEs(kidEs), esAd: fEs(bigEs) }; }],
  ["m4.s2", "Read a bar graph",
    "\"How many {people} picked {choice}?\" Code draws four bars. The scale counts by {k}, and about half the bars end between two lines. Typed. Adult form: \"How many calls came in on {day}?\"",
    "k is 2 (tops may be odd, halfway between lines) or 5; bars are 3 to 20 by 2s, 5 to 30 by 5s.", "the height of the named bar.", "count grid lines up to the bar's top times k, plus half a step if it ends between lines.",
    "the number of grid lines = counted lines, not the scale; the bar next to it = read the wrong bar; the next line up or down = read the nearest number, not the top",
    (r) => { const k = r.p([2, 5]), bars = [0, 0, 0, 0].map(() => (k === 5 ? 5 * r.i(1, 6) : r.i(3, 20))), i = r.i(0, 3), top = bars[i], lines = Math.floor(top / k), half = top % k ? 1 : 0; const L = ["apples", "pears", "plums", "grapes"], D = ["Monday", "Tuesday", "Wednesday", "Thursday"], LS = ["manzanas", "peras", "ciruelas", "uvas"], DS = ["lunes", "martes", "miércoles", "jueves"];
      return { v: {}, q: `Drawn: ${L.map((x, j) => `${x} ${bars[j]}`).join(", ")}; scale counts by ${k}s. How many children picked ${L[i]}?`, ad: `Drawn: ${D.map((x, j) => `${x} ${bars[j]}`).join(", ")}; scale counts by ${k}s. How many calls came in on ${D[i]}?`, a: top, c: lines * k + half, w: [lines, bars[i ? i - 1 : 1], top + (half ? r.p([1, -1]) : k)], es: `Drawn: ${LS.map((x, j) => `${x} ${bars[j]}`).join(", ")}; cada línea de la escala vale ${k}. ¿Cuántos niños escogieron ${LS[i]}?`, esAd: `Drawn: ${DS.map((x, j) => `${x} ${bars[j]}`).join(", ")}; cada línea de la escala vale ${k}. ¿Cuántas llamadas entraron el ${DS[i]}?` }; }],
  ["m4.s3", "How many more on a graph",
    "\"How many more {children} picked {x} than {y}?\" from a bar graph drawn by code. Typed. Adult form: \"How many more calls came in on {x} than on {y}?\"",
    "a 6..20 (taller bar), b 2..15 (shorter bar); a is at least 2 more than b.", "a-b.", "count the steps from the top of the short bar to the top of the tall bar.",
    "a+b = added the bars; a = read the taller bar only; a-b+1 = counted the starting step",
    (r) => { const a = r.i(6, 20), b = r.i(2, 15); if (a - b < 2) return null; let c = 0; for (let y = b; y < a; y++) c++; const [[x, xs], [y, ys]] = r.sh([["soccer", "fútbol"], ["swimming", "natación"], ["chess", "ajedrez"], ["drawing", "dibujo"]]), [[d, ds], [e, es]] = r.sh([["Monday", "lunes"], ["Tuesday", "martes"], ["Friday", "viernes"]]);
      return { v: { a, b }, q: `Drawn: ${x} ${a}, ${y} ${b}. How many more children picked ${x} than ${y}?`, ad: `Drawn: ${d} ${a}, ${e} ${b}. How many more calls came in on ${d} than on ${e}?`, a: a - b, c, w: [a + b, a, a - b + 1], es: `Drawn: ${xs} ${a}, ${ys} ${b}. ¿Cuántos niños más escogieron ${xs} que ${ys}?`, esAd: `Drawn: ${ds} ${a}, ${es} ${b}. ¿Cuántas llamadas más entraron el ${ds} que el ${es}?` }; }],
];
