import { NAMES, F } from "./lib.mjs";
const rep = (n, x) => { let s = 0; for (let i = 0; i < n; i++) s += x; return s; };
export default [
  ["m1.s1", "Multiplication as equal groups",
    "\"{g} bags have {e} oranges each. How many oranges?\" Typed. Picture: g circles with e dots. Adult form: \"{g} shelves hold {e} paint cans each. How many cans?\"",
    "g 2..6 (groups), e 2..9 (in each group); g is not e.", "g*e.", "count every dot in the drawing.",
    "g+e = added the two numbers; g*e-e = missed one group; g*e+1 = counting slip",
    (r) => { const g = r.i(2, 6), e = r.i(2, 9); if (g === e) return null; let c = 0; for (let i = 0; i < g; i++) for (let j = 0; j < e; j++) c++;
      return { v: { g, e }, q: `${g} bags have ${e} oranges each. How many oranges?`, ad: `${g} shelves hold ${e} paint cans each. How many cans?`, a: g * e, c, w: [g + e, g * e - e, g * e + 1], es: `${g} bolsas tienen ${e} naranjas cada una. ¿Cuántas naranjas hay?`, esAd: `${g} repisas tienen ${e} latas de pintura cada una. ¿Cuántas latas hay?` }; }],
  ["m1.s2", "Multiplication facts to 10 by 10",
    "\"{a} x {b} = ?\" Typed. Adult form: the same fact, or \"{a} hours at ${b} an hour. How much?\" with b shown as 10 or more only when b is 10.",
    "a 2..10, b 2..10.", "a*b.", "b added a times.",
    "a*(b+1) = one group too many; a*(b-1) = one group too few; a+b = added",
    (r) => { const a = r.i(2, 10), b = r.i(2, 10); return { v: { a, b }, q: `${a} x ${b} = ?`, a: a * b, c: rep(a, b), w: [a * (b + 1), a * (b - 1), a + b], es: `${a} x ${b} = ¿?` }; }],
  ["m1.s3", "Multiplication word problem",
    "one of two kinds, chosen by code. groups: \"{name} reads {b} pages a day for {a} days. How many pages?\" rows: \"A garden has {a} rows of {b} plants. How many plants?\" Typed. Adult: \"A pack has {b} light bulbs. You buy {a} packs. How many bulbs?\" and \"A lot has {a} rows of {b} parking spaces.\"",
    "a 3..9, b 3..10; a is not b.", "a*b.", "b added a times.",
    "a+b = added the numbers in the story; a*b-b = stopped one group early; a*b+a = one extra in each group",
    (r) => { const a = r.i(3, 9), b = r.i(3, 10), k = r.b(), n = r.p(NAMES); if (a === b) return null;
      return { v: { a, b }, q: k ? `${n} reads ${b} pages a day for ${a} days. How many pages?` : `A garden has ${a} rows of ${b} plants. How many plants?`, ad: k ? `A pack has ${b} light bulbs. You buy ${a} packs. How many bulbs?` : `A lot has ${a} rows of ${b} parking spaces. How many spaces?`, a: a * b, c: rep(a, b), w: [a + b, a * b - b, a * b + a], es: k ? `${n} lee ${b} páginas al día durante ${a} días. ¿Cuántas páginas lee?` : `Un jardín tiene ${a} hileras de ${b} plantas. ¿Cuántas plantas hay?`, esAd: k ? `Un paquete tiene ${b} focos. Compras ${a} paquetes. ¿Cuántos focos son?` : `Un estacionamiento tiene ${a} filas de ${b} espacios. ¿Cuántos espacios hay?` }; }],
  ["m2.s1", "Share into equal groups",
    "\"Share {t} grapes equally among {g} children. How many does each child get?\" Typed. Picture: dots and g plates. Adult form: \"Split {t} tiles into {g} equal stacks. How many in each stack?\"",
    "g 2..9 (groups), e 2..10 (in each group); t = g*e; g is not e.", "t divided by g.", "hand out one to each group, round after round, and count the rounds.",
    "t-g = subtracted; g = gave the number of groups; e+1 = lost count of the rounds",
    (r) => { const g = r.i(2, 9), e = r.i(2, 10), t = g * e; if (g === e) return null; let left = t, c = 0; while (left) { left -= g; c++; }
      return { v: { g, e }, q: `Share ${t} grapes equally among ${g} children. How many does each child get?`, ad: `Split ${t} tiles into ${g} equal stacks. How many in each stack?`, a: t / g, c, w: [t - g, g, e + 1], es: `Reparte ${t} uvas en partes iguales entre ${g} niños. ¿Cuántas uvas le tocan a cada niño?`, esAd: `Divide ${t} baldosas en ${g} montones iguales. ¿Cuántas baldosas hay en cada montón?` }; }],
  ["m2.s2", "Use a multiplication fact to divide",
    "\"{d} x ? = {t}, so {t} ÷ {d} = ?\" Typed.",
    "d 2..10, q 2..10; t = d*q.", "q.", "q added d times gives t.",
    "q-1 = one group too few in the fact; q+1 = one group too many in the fact; t-d = subtracted",
    (r) => { const d = r.i(2, 10), q = r.i(2, 10), t = d * q; return { v: { d, q }, q: `${d} x ? = ${t}, so ${t} ÷ ${d} = ?`, a: t / d, ok: rep(d, t / d) === t, w: [q - 1, q + 1, t - d], es: `${d} x ¿? = ${t}, entonces ${t} ÷ ${d} = ¿?` }; }],
  ["m2.s3", "Division word problem",
    "one of two kinds, chosen by code. each: \"{t} players make {g} equal teams. How many on each team?\" groups: \"{t} eggs go into boxes of {g}. How many boxes?\" Typed. Adult: \"You drive {t} miles in {g} days, the same each day. How many miles a day?\" and \"{t} chairs, {g} to a table. How many tables?\"",
    "g 3..9, e 3..10; t = g*e; g is not e.", "t divided by g.", "take g away from t until nothing is left and count how many times.",
    "t-g = subtracted; t+g = added; e-1 = stopped one group early",
    (r) => { const g = r.i(3, 9), e = r.i(3, 10), t = g * e, k = r.b(); if (g === e) return null; let x = t, c = 0; while (x) { x -= g; c++; }
      return { v: { g, e }, q: k ? `${t} players make ${g} equal teams. How many on each team?` : `${t} eggs go into boxes of ${g}. How many boxes?`, ad: k ? `You drive ${t} miles in ${g} days, the same each day. How many miles a day?` : `${t} chairs, ${g} to a table. How many tables?`, a: t / g, c, w: [t - g, t + g, e - 1], es: k ? `${t} jugadores forman ${g} equipos iguales. ¿Cuántos jugadores hay en cada equipo?` : `Se ponen ${t} huevos en cajas de ${g}. ¿Cuántas cajas se llenan?`, esAd: k ? `Manejas ${t} millas en ${g} días, la misma distancia cada día. ¿Cuántas millas manejas al día?` : `Hay ${t} sillas y van ${g} en cada mesa. ¿Cuántas mesas se necesitan?` }; }],
  ["m3.s1", "Name a fraction of a shape",
    "\"What fraction is shaded?\" Code draws a bar or circle cut into {d} equal parts with {n} shaded. Typed fraction; any equal fraction counts. Adult form: \"A pan is cut into {d} equal pieces. {n} are gone. What fraction is gone?\"",
    "d 3..10 (parts), n 1..9 (shaded, fewer than d).", "n/d. Choices are shown as counted, not in lowest terms.", "that fraction of the d parts gives back n parts.",
    "n/(d-n) = compared shaded to not shaded; (d-n)/d = named the part not shaded; d/n = turned the fraction over",
    (r) => { const d = r.i(3, 10), n = r.i(1, 9); if (n >= d) return null; const a = F(n, d);
      return { v: { d, n }, q: `Drawn: a bar cut into ${d} equal parts, ${n} shaded. What fraction is shaded?`, ad: `A pan of cornbread is cut into ${d} equal pieces. ${n === 1 ? "One is" : `${n} are`} gone. What fraction is gone?`, a: `${n}/${d}`, ok: a.n * d === n * a.d, w: [`${n}/${d - n}`, `${d - n}/${d}`, `${d}/${n}`], es: `Drawn: una barra cortada en ${d} partes iguales, ${n} ${n === 1 ? "sombreada" : "sombreadas"}. ¿Qué fracción está sombreada?`, esAd: `Un pan de maíz está cortado en ${d} pedazos iguales. ${n === 1 ? "Ya se comieron un pedazo. ¿Qué fracción del pan se comieron?" : `Ya se comieron ${n} pedazos. ¿Qué fracción del pan se comieron?`}` }; }],
  ["m3.s2", "Fraction on a number line",
    "\"What fraction is the dot on?\" Code draws 0 to 1 cut into {d} equal spaces, with a dot at mark {n}. Typed fraction; any equal fraction counts. Adult form: the same line as a fuel gauge or a measuring cup.",
    "d 3..10, n 1..9, n less than d.", "n/d. Choices are shown as counted, not in lowest terms.", "that many jumps of 1/d from 0 land on the dot, and the rest of the jumps land on 1.",
    "n/(d+1) = counted the marks, not the spaces; (n+1)/d = counted 0 as the first jump; (d-n)/d = counted from the wrong end",
    (r) => { const d = r.i(3, 10), n = r.i(1, 9); if (n >= d) return null; let left = 0; for (let k = n; k < d; k++) left++; return { v: { d, n }, q: `Drawn: 0 to 1 cut into ${d} equal spaces, dot at mark ${n} after 0. What fraction is the dot on?`, a: `${n}/${d}`, c: `${d - left}/${d}`, w: [`${n}/${d + 1}`, `${n + 1}/${d}`, `${d - n}/${d}`], es: `Drawn: de 0 a 1 cortado en ${d} espacios iguales, con un punto en la marca ${n} después del 0. ¿En qué fracción está el punto?` }; }],
  ["m3.s3", "Compare fractions with the same bottom number",
    "\"Which sign fits: {a}/{d} __ {b}/{d}?\" Choices <, >, =. Picture: two bars. Adult form: \"One tank is {a}/{d} full. Another is {b}/{d} full. Which sign fits?\"",
    "d 3..12, a 1..11, b 1..11; a and b less than d; about 1 in 8 pairs are equal.", "the sign of a compared with b.", "count the shaded parts left over after pairing them one to one.",
    "the opposite sign (or > when equal) = turned the sign around; = (or < when equal) = thought the same bottom number means the same size",
    (r) => { const d = r.i(3, 12), a = r.i(1, 11); let b = r.i(1, 11); if (r.i(1, 8) === 1) b = a; if (a >= d || b >= d) return null; let i = a, j = b; while (i && j) { i--; j--; } const s = a < b ? "<" : a > b ? ">" : "=";
      return { v: { d, a, b }, q: `Which sign fits: ${a}/${d} __ ${b}/${d}?`, ad: `One tank is ${a}/${d} full. Another is ${b}/${d} full. Which sign fits: ${a}/${d} __ ${b}/${d}?`, a: s, c: i ? ">" : j ? "<" : "=", w: s === "=" ? [">", "<"] : [s === "<" ? ">" : "<", "="], es: `¿Qué signo va aquí: ${a}/${d} __ ${b}/${d}?`, esAd: `Un tanque está lleno hasta ${a}/${d}. Otro está lleno hasta ${b}/${d}. ¿Qué signo va aquí: ${a}/${d} __ ${b}/${d}?` }; }],
  ["m4.s1", "Find an area",
    "\"The rectangle is {l} by {w}. How many square units cover it?\" Typed. Code draws the grid, or only the side lengths. Adult form: \"A floor is {l} feet by {w} feet. How many square feet of tile?\"",
    "l 3..10, w 2..9; l is not w.", "l*w square units.", "count the squares row by row.",
    "2*(l+w) = found the distance around; l+w = added two sides; l*w-l = missed one row",
    (r) => { const l = r.i(3, 10), w = r.i(2, 9); if (l === w) return null; let c = 0; for (let i = 0; i < w; i++) c += l;
      return { v: { l, w }, q: `A rectangle is ${l} units by ${w} units. How many square units cover it?`, ad: `A floor is ${l} feet by ${w} feet. How many square feet of tile cover it?`, a: l * w, c, w: [2 * (l + w), l + w, l * w - l], es: `Un rectángulo mide ${l} unidades por ${w} unidades. ¿Cuántas unidades cuadradas lo cubren?`, esAd: `Un piso mide ${l} pies por ${w} pies. ¿Cuántos pies cuadrados de loseta se necesitan para cubrirlo?` }; }],
  ["m4.s2", "Find a perimeter",
    "\"A rectangle is {l} by {w}. How far is it all the way around?\" Typed. Code draws it with only two sides labelled. Adult form: \"A garden is {l} feet by {w} feet. How many feet of fence go around it?\"",
    "l 4..20, w 2..12; l is not w.", "2*(l+w).", "walk the four sides and add each one.",
    "l+w = added only the sides with labels; l*w = found the area; 2*l+w = missed one side",
    (r) => { const l = r.i(4, 20), w = r.i(2, 12); if (l === w) return null;
      return { v: { l, w }, q: `A rectangle is ${l} units by ${w} units. How far is it all the way around?`, ad: `A garden is ${l} feet by ${w} feet. How many feet of fence go around it?`, a: 2 * (l + w), c: [l, w, l, w].reduce((s, x) => s + x), w: [l + w, l * w, 2 * l + w], es: `Un rectángulo mide ${l} unidades por ${w} unidades. ¿Cuánto mide todo su contorno?`, esAd: `Un jardín mide ${l} pies por ${w} pies. ¿Cuántos pies de cerca se necesitan para rodearlo?` }; }],
  ["m4.s3", "Area or perimeter?",
    "one job chosen by code: cover jobs (paint a wall, lay carpet, plant grass) or around jobs (fence, edging, rope). \"A {thing} is {l} feet by {w} feet. How much {material} do you need?\" Typed number; then choose feet or square feet.",
    "l 5..12, w 3..10; l is not w.", "cover: l*w square feet; around: 2*(l+w) feet.", "cover: count squares row by row; around: add the four sides.",
    "the other measure with its own unit = chose area for perimeter or the reverse; the right number with the wrong unit = mixed up feet and square feet; l+w with the right unit = added two sides",
    (r) => { const l = r.i(5, 12), w = r.i(3, 10), k = r.b(); if (l === w || l * w === 2 * (l + w)) return null; const U = ["feet", "square feet"], p = `${2 * (l + w)} feet`, s = `${l * w} square feet`;
      const [th, m, thEs, mEs] = k ? r.p([["wall", "paint covers it", "Una pared", "¿Cuánta pintura se necesita para cubrirla?"], ["room", "carpet covers it", "Un cuarto", "¿Cuánta alfombra se necesita para cubrirlo?"], ["yard", "grass covers it", "Un patio", "¿Cuánto césped se necesita para cubrirlo?"]]) : r.p([["yard", "fence goes around it", "Un patio", "¿Cuánta cerca se necesita para rodearlo?"], ["garden", "edging goes around it", "Un jardín", "¿Cuánto borde se necesita para rodearlo?"], ["tent", "rope goes around it", "Una carpa", "¿Cuánta cuerda se necesita para rodearla?"]]);
      const UE = ["pies", "pies cuadrados"], pe = `${2 * (l + w)} pies`, se = `${l * w} pies cuadrados`;
      const c = k ? `${rep(w, l)} square feet` : `${l + w + l + w} feet`;
      return { v: { l, w }, q: `A ${th} is ${l} feet by ${w} feet. How much ${m}?`, a: k ? s : p, c, w: [k ? p : s, k ? `${l * w} feet` : `${2 * (l + w)} square feet`, `${l + w} ${U[k ? 1 : 0]}`],
        es: `${thEs} mide ${l} pies por ${w} pies. ${mEs}`, aEs: k ? se : pe, wEs: [k ? pe : se, k ? `${l * w} pies` : `${2 * (l + w)} pies cuadrados`, `${l + w} ${UE[k ? 1 : 0]}`] }; }],
];
