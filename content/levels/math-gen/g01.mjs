import { NAMES } from "./lib.mjs";
const count = (n, step, from = 0) => { let x = from; for (let i = 0; i < n; i++) x += step; return x; };
const SHAPES = { circle: 0, triangle: 3, square: 4, rectangle: 4 };
const clock = (h, m) => `${h}:${m ? "30" : "00"}`;
const SHAPES_ES = { circle: "círculo", triangle: "triángulo", square: "cuadrado", rectangle: "rectángulo", hexagon: "hexágono" };
export default [
  ["m1.s1", "Add to 20",
    "child: \"{name} has {a} shells and finds {b} more. How many now?\" Adult: \"There are {a} cups in the sink and {b} on the table. How many cups?\" Typed. Picture: two rows of dots.",
    "a 2..14, b 2..9; a+b is 20 or less.", "a+b.", "start at a and count on 1 at a time, b times.",
    "a+b-1 = counted the first number again; a+b+1 = counted one too many; the bigger take away the smaller = took away instead",
    (r) => { const a = r.i(2, 14), b = r.i(2, 9), n = r.p(NAMES); if (a + b > 20) return null;
      return { v: { a, b }, q: `${n} has ${a} shells and finds ${b} more. How many now?`, ad: `There are ${a} cups in the sink and ${b} on the table. How many cups?`, a: a + b, c: count(b, 1, a), w: [a + b - 1, a + b + 1, Math.abs(a - b)], es: `${n} tiene ${a} conchas y encuentra ${b} más. ¿Cuántas conchas tiene ahora?`, esAd: `Hay ${a} tazas en el fregadero y ${b} en la mesa. ¿Cuántas tazas hay?` }; }],
  ["m1.s2", "Subtract within 20",
    "child: \"{a} birds sit on a wall. {b} fly away. How many are left?\" Adult: \"A pack has {a} batteries. You use {b}. How many are left?\" Typed. Picture: a dots, b crossed out.",
    "a 6..20, b 2..9; at least 1 is left.", "a-b.", "start at b and count up to a.",
    "a-b+1 = counted the starting number; a-b-1 = took away one too many; a+b = added instead",
    (r) => { const a = r.i(6, 20), b = r.i(2, 9); if (a - b < 1) return null; let c = 0; while (b + c < a) c++;
      return { v: { a, b }, q: `${a} birds sit on a wall. ${b} fly away. How many are left?`, ad: `A pack has ${a} batteries. You use ${b}. How many are left?`, a: a - b, c, w: [a - b + 1, a - b - 1, a + b], es: `Hay ${a} pájaros en un muro. ${b} se van volando. ¿Cuántos pájaros quedan?`, esAd: `Un paquete tiene ${a} pilas. Usas ${b}. ¿Cuántas pilas quedan?` }; }],
  ["m1.s3", "Find the missing number",
    "\"{a} + ? = {t}\" or \"? + {a} = {t}\" Typed. Adult form: \"You need {t} chairs and have {a}. How many more do you need?\"",
    "a 2..12, m 2..9 (the missing number); t = a+m and t is 20 or less.", "t-a.", "try 0, 1, 2 and so on until a plus the try is t.",
    "t+a = added the two numbers shown; t = copied the total; t-a+1 = counted the starting number",
    (r) => { const a = r.i(2, 12), m = r.i(2, 9), t = a + m; if (t > 20) return null; let c = 0; while (a + c !== t) c++;
      const q = r.b() ? `${a} + ? = ${t}` : `? + ${a} = ${t}`;
      return { v: { a, m }, q, ad: `You need ${t} chairs and have ${a}. How many more do you need?`, a: t - a, c, w: [t + a, t, m + 1], es: q.replace("?", "¿?"), esAd: `Necesitas ${t} sillas y tienes ${a}. ¿Cuántas sillas más necesitas?` }; }],
  ["m2.s1", "How many tens and ones",
    "\"How many tens and ones are in {n}?\" Two typed boxes. Picture: rods of ten and single cubes. Adult form: \"You have ${n} in ten-dollar bills and one-dollar bills, with as many tens as you can. How many of each?\"",
    "t 1..9, o 1..9, t is not o; n = 10*t+o.", "[t tens, o ones].", "take 10 away from n until less than 10 is left; count the tens taken and what is left.",
    "[o, t] = swapped the places; [t, n] = gave the whole number as ones; [t+o, 0] = added the digits",
    (r) => { const t = r.i(1, 9), o = r.i(1, 9), n = 10 * t + o; if (t === o) return null; let k = 0, m = n; while (m >= 10) { m -= 10; k++; }
      return { v: { t, o }, q: `How many tens and ones are in ${n}?`, ad: `You have $${n} in ten-dollar bills and one-dollar bills, with as many tens as you can. How many of each?`, a: [t, o], c: [k, m], w: [[o, t], [t, n], [t + o, 0]], es: `¿Cuántas decenas y cuántas unidades hay en ${n}?`, esAd: `Tienes $${n} en billetes de diez dólares y de un dólar, con todos los billetes de diez que se puedan. ¿Cuántos billetes de cada uno tienes?` }; }],
  ["m2.s2", "Build a number from tens and ones",
    "\"{t} tens and {o} ones make what number?\" Typed. Picture: rods and cubes. Adult form: \"{t} ten-dollar bills and {o} one-dollar bills. How many dollars?\"",
    "t 2..9, o 2..9, t is not o.", "10*t+o.", "count by tens t times, then by ones o times.",
    "10*o+t = swapped the places; t+o = added the digits; 100*t+o as heard, like 40 and 7 written 407 = wrote the tens and ones side by side",
    (r) => { const t = r.i(2, 9), o = r.i(2, 9); if (t === o) return null;
      return { v: { t, o }, q: `${t} tens and ${o} ones make what number?`, ad: `${t} ten-dollar bills and ${o} one-dollar bills. How many dollars?`, a: 10 * t + o, c: count(o, 1, count(t, 10)), w: [10 * o + t, t + o, 100 * t + o], es: `¿Qué número forman ${t} decenas y ${o} unidades?`, esAd: `${t} billetes de diez dólares y ${o} billetes de un dólar. ¿Cuántos dólares son?` }; }],
  ["m2.s3", "Compare two numbers to 100",
    "\"Which sign fits: {a} __ {b}?\" Choices <, >, =. Picture: rods and cubes. Adult form: \"One bag is ${a}. Another is ${b}. Which sign fits: {a} __ {b}?\"",
    "a 10..99, b 10..99; half the time the bigger number has the smaller ones digit; about 1 in 6 pairs are equal.", "the sign that makes it true.", "compare the tens first, then the ones if the tens match.",
    "the opposite sign (or > when equal) = turned the sign around or looked at the ones only; = (or < when equal) = did not compare",
    (r) => { const a = r.i(10, 99); let b = r.i(10, 99); if (r.i(1, 6) === 1) b = a; const ta = Math.floor(a / 10), tb = Math.floor(b / 10);
      const a1 = a < b ? "<" : a > b ? ">" : "=", c = ta !== tb ? (ta < tb ? "<" : ">") : a % 10 === b % 10 ? "=" : a % 10 < b % 10 ? "<" : ">";
      return { v: { a, b }, q: `Which sign fits: ${a} __ ${b}?`, ad: `One bag is $${a}. Another is $${b}. Which sign fits: ${a} __ ${b}?`, a: a1, c, w: a1 === "=" ? [">", "<"] : [a1 === "<" ? ">" : "<", "="], es: `¿Qué signo va aquí: ${a} __ ${b}?`, esAd: `Una bolsa cuesta $${a}. Otra cuesta $${b}. ¿Qué signo va aquí: ${a} __ ${b}?` }; }],
  ["m3.s1", "Longer or shorter",
    "\"Which is {longer|shorter}?\" Code draws two bars, {x} {a} units long and {y} {b} units long, sometimes with the left ends not lined up. Choices: {x}, {y}, they are the same. Adult form uses a board and a shelf, or a rope and a cord, and its choices name those.",
    "a 3..12, b 3..12; a is not b.", "longer: the bar with more units; shorter: the bar with fewer.", "take one unit off both bars again and again; the bar that runs out first is shorter.",
    "the other bar = mixed up longer and shorter, or looked only at one end; they are the same = did not line up the ends",
    (r) => { const a = r.i(3, 12), b = r.i(3, 12), long = r.b(); if (a === b) return null; const [x, y, xs, ys] = r.p([["the red ribbon", "the blue ribbon", "el listón rojo", "el listón azul"], ["the pencil", "the crayon", "el lápiz", "el crayón"]]), [p, s, ps, ss] = r.p([["the board", "the shelf", "la tabla", "la repisa"], ["the rope", "the cord", "la cuerda", "el cordón"]]);
      let i = a, j = b; while (i && j) { i--; j--; } const shorter = i === 0 ? x : y, pick = (a > b) === long ? x : y;
      return { v: { a, b }, q: `Drawn: ${x} is ${a} units and ${y} is ${b} units. Which is ${long ? "longer" : "shorter"}?`, ad: `Drawn: ${p} is ${a} units and ${s} is ${b} units. Which is ${long ? "longer" : "shorter"}?`, a: pick, c: long ? (shorter === x ? y : x) : shorter, w: [pick === x ? y : x, "they are the same"], ada: pick === x ? p : s, adw: [pick === x ? s : p, "they are the same"],
        es: `Drawn: ${xs} mide ${a} unidades y ${ys} mide ${b} unidades. ¿Cuál mide ${long ? "más" : "menos"}?`, esAd: `Drawn: ${ps} mide ${a} unidades y ${ss} mide ${b} unidades. ¿Cuál mide ${long ? "más" : "menos"}?`,
        aEs: pick === x ? xs : ys, wEs: [pick === x ? ys : xs, "miden lo mismo"], adaEs: pick === x ? ps : ss, adwEs: [pick === x ? ss : ps, "miden lo mismo"] }; }],
  ["m3.s2", "Measure with equal units",
    "\"How many clips long is the {thing}?\" Code draws the object above a row of equal clips that starts before it or runs past it. Typed. Adult form: \"How many tiles long is the rug?\"",
    "n 3..12 (clips under the object), extra 2..4 (clips outside it).", "n.", "end position take away start position, in clips.",
    "n+extra = counted every clip in the row; n+1 = counted the edges, not the clips; n-1 = skipped the first clip",
    (r) => { const n = r.i(3, 12), extra = r.i(2, 4), s = r.i(0, extra), [th, the] = r.p([["pencil", "el lápiz"], ["spoon", "la cuchara"], ["leaf", "la hoja"], ["toy bus", "el autobús de juguete"]]);
      return { v: { n, extra }, q: `Drawn: a row of ${n + extra} clips; the ${th} starts after clip ${s} and ends at clip ${s + n}. How many clips long is the ${th}?`, ad: `Drawn: a row of ${n + extra} tiles; the rug starts after tile ${s} and ends at tile ${s + n}. How many tiles long is the rug?`, a: n, c: s + n - s, w: [n + extra, n + 1, n - 1], es: `Drawn: una fila de ${n + extra} clips; ${the} empieza después del clip ${s} y termina en el clip ${s + n}. ¿Cuántos clips mide de largo ${the}?`, esAd: `Drawn: una fila de ${n + extra} baldosas; la alfombra empieza después de la baldosa ${s} y termina en la baldosa ${s + n}. ¿Cuántas baldosas mide de largo la alfombra?` }; }],
  ["m3.s3", "How much longer",
    "child: \"The red train is {a} blocks long. The green train is {b} blocks long. How much longer is the red train?\" Adult: \"One shelf is {a} feet long. The other is {b} feet. How much longer is the first?\" Typed. Picture: two bars.",
    "a 7..20, b 2..14; a is at least 2 more than b.", "a-b.", "line up the bars and count the units that stick out.",
    "a+b = added the lengths; a = gave the longer length; a-b+1 = counted one too many",
    (r) => { const a = r.i(7, 20), b = r.i(2, 14); if (a - b < 2) return null; let c = 0; for (let k = 1; k <= a; k++) if (k > b) c++;
      return { v: { a, b }, q: `The red train is ${a} blocks long. The green train is ${b} blocks long. How much longer is the red train?`, ad: `One shelf is ${a} feet long. The other is ${b} feet. How much longer is the first?`, a: a - b, c, w: [a + b, a, a - b + 1], es: `El tren rojo mide ${a} bloques de largo. El tren verde mide ${b} bloques de largo. ¿Cuántos bloques más mide el tren rojo?`, esAd: `Una repisa mide ${a} pies de largo. La otra mide ${b} pies. ¿Cuántos pies más mide la primera?` }; }],
  ["m4.s1", "Name the shape",
    "\"What is this shape?\" Code draws a circle, triangle, square or rectangle at a random size and turn. Adult form: the same shape as a road sign, tile, door or clock. Choices: the four names.",
    "size 2..9, turn 0..80 degrees; the long side of a rectangle is at least 1.5 times the short side, so it never looks square.", "the shape drawn.", "work it out again from the drawing: no corners is a circle, 3 is a triangle, 4 with equal sides is a square, 4 with unequal sides is a rectangle.",
    "square for rectangle = did not compare the side lengths, and since a square is also a rectangle, a square offers hexagon and never rectangle (others: triangle); a second shape = guessed from size or turn; a third shape = does not know the names yet",
    (r) => { const s = r.p(Object.keys(SHAPES)), size = r.i(2, 9), turn = 5 * r.i(0, 16), h = s === "rectangle" ? size + r.i(Math.max(2, Math.ceil(size / 2)), size) : size, near = { square: "hexagon", rectangle: "square", circle: "triangle", triangle: "rectangle" }[s];
      const corners = SHAPES[s], c = corners === 0 ? "circle" : corners === 3 ? "triangle" : size === h ? "square" : "rectangle", rest = Object.keys(SHAPES).filter((x) => x !== s && x !== near && !(s === "square" && x === "rectangle"));
      return { v: { size, turn }, q: `Drawn: ${corners} corners, ${size} by ${h}, turned ${turn} degrees. What is this shape?`, a: s, c, w: [near, ...rest], es: `Drawn: ${corners} esquinas, ${size} por ${h}, con un giro de ${turn} grados. ¿Qué figura es esta?`, aEs: SHAPES_ES[s], wEs: [near, ...rest].map((x) => SHAPES_ES[x]) }; }],
  ["m4.s2", "Count sides and corners",
    "child: \"How many {sides|corners} do {k} {shape}s have in all?\" with the shapes drawn. Adult form: \"{k} {shape} signs. How many corners in all?\" Typed.",
    "k 1..3; shape is triangle (3), square (4), rectangle (4) or hexagon (6).", "k times the number of sides.", "walk round each drawn shape and add 1 at each corner.",
    "one fewer = missed the last one; one more = counted the start twice; double = counted sides and corners together",
    (r) => { const k = r.i(1, 3), [s, n] = r.p([["triangle", 3], ["square", 4], ["rectangle", 4], ["hexagon", 6]]), [what, que, cuantos] = r.p([["sides", "lados", "Cuántos"], ["corners", "esquinas", "Cuántas"]]); let c = 0; for (let i = 0; i < k; i++) for (let j = 0; j < n; j++) c++;
      return { v: { k }, q: k === 1 ? `Drawn: one ${s}. How many ${what} does it have?` : `Drawn: ${k} ${s}s. How many ${what} in all?`, ad: `Drawn: ${k === 1 ? "one sign" : `${k} signs`} in the shape of a ${s}. How many ${what} ${k === 1 ? "does it have" : "in all"}?`, a: k * n, c, w: [k * n - 1, k * n + 1, 2 * k * n],
        es: k === 1 ? `Drawn: un ${SHAPES_ES[s]}. ¿${cuantos} ${que} tiene?` : `Drawn: ${k} ${SHAPES_ES[s]}s. ¿${cuantos} ${que} hay en total?`, esAd: `Drawn: ${k === 1 ? "un letrero" : `${k} letreros`} en forma de ${SHAPES_ES[s]}. ¿${cuantos} ${que} ${k === 1 ? "tiene" : "hay en total"}?` }; }, { few: 18 }],
  ["m4.s3", "Time to the hour and half hour",
    "\"What time does the clock show?\" Code draws the hands. Choices are times. Adult form: \"The bus comes at the time on this clock. What time is it?\"",
    "h 1..12, minutes 00 or 30.", "h:00 or h:30.", "read it back from the hand angles: minute hand 0 or 180 degrees; hour hand angle divided by 30, whole part (0 is 12).",
    "half past the next hour, or the next hour = read the hour hand as the number it is moving to; hour and minute hands swapped = read the long hand as the hour; :00 for :30 or :30 for :00 = did not look at the long hand",
    (r) => { const h = r.i(1, 12), m = r.b() ? 30 : 0, ha = (h % 12) * 30 + m / 2, ma = m * 6, ch = Math.floor(ha / 30) || 12, nx = (h % 12) + 1;
      return { v: { h }, q: `Drawn: hour hand at ${ha} degrees, minute hand at ${ma} degrees. What time does the clock show?`, a: clock(h, m), c: clock(ch, ma / 6), w: [clock(nx, m), m ? `6:${String((h * 5) % 60).padStart(2, "0")}` : `12:${String((h * 5) % 60).padStart(2, "0")}`, clock(h, 30 - m)], es: `Drawn: la manecilla de la hora está a ${ha} grados y el minutero a ${ma} grados. ¿Qué hora marca el reloj?` }; }, { few: 20 }],
];
