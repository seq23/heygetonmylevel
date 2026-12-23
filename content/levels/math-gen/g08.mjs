import { F, add, sub, mul, div, dec, com, pl, poly } from "./lib.mjs";
const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
const line = (m, b) => { m = F(m); const s = m.d > 1 ? (m.n < 0 ? `-(${-m.n}/${m.d})x` : `(${m})x`) : m.n === 0 ? "" : poly([m.n, 0]); return `y = ${s}${s ? (b ? ` ${b < 0 ? "-" : "+"} ${Math.abs(b)}` : "") : b}`; };
const pt = (x, y) => `(${x}, ${y})`;
const lin = (a, b, e) => { const t = (n, v) => `${Math.abs(n) === 1 ? "" : Math.abs(n)}${v}`; return `${a < 0 ? "-" : ""}${t(a, "x")} ${b < 0 ? "-" : "+"} ${t(b, "y")} = ${e}`; };
export default [
  ["m1.s1", "Slope from two points",
    "\"What is the slope of the line through ({x1}, {y1}) and ({x2}, {y2})?\" Typed; any equal fraction counts. Adult form: \"A rain barrel holds {y1} gallons at hour {x1} and {y2} gallons at hour {x2}. How fast is it changing, in gallons an hour?\" when the numbers are 0 or more.",
    "x1 -6..6, y1 -9..9; the run is 1 to 6 and the rise is -9 to 9, not 0.", "(y2-y1)/(x2-x1).", "start at the first point, go over by the run and up by slope times run; you land on the second point.",
    "run over rise = turned the fraction over; right size, wrong sign = subtracted in a different order on top and bottom; (y1+y2)/(x1+x2), or rise plus 1 over run = added instead of subtracting, or miscounted the rise",
    (r) => { const x1 = r.i(-6, 6), y1 = r.i(-9, 9), run = r.i(1, 6), rise = r.nz(-9, 9), x2 = x1 + run, y2 = y1 + rise, m = F(rise, run), s = x1 + x2;
      return { v: { x1, y1 }, q: `What is the slope of the line through ${pt(x1, y1)} and ${pt(x2, y2)}?`, ad: x1 >= 0 && y1 >= 0 && y2 >= 0 ? `A rain barrel holds ${pl(y1, "gallon")} at hour ${x1} and ${pl(y2, "gallon")} at hour ${x2}. How fast is it changing, in gallons an hour? Use a minus sign if it is going down.` : null, a: m, ok: add(y1, mul(m, run)).toString() === `${y2}`, w: [F(run, rise), F(-rise, run), s && ![F(run, rise), F(-rise, run), m].some((z) => `${z}` === `${F(y1 + y2, s)}`) ? F(y1 + y2, s) : F(rise + Math.sign(rise), run)] }; }, { neg: true }],
  ["m1.s2", "Where a line crosses the y axis",
    "\"Where does this line meet the y axis: {line}?\" The line is written y = mx + b or ax + by = c. Typed as a point. Adult form: \"A job costs ${b} to start plus ${m} an hour: y = {m}x + {b}. At what point does its graph meet the y axis?\"",
    "b -9..9, not 0; the slope is -6 to 6, not 0; in the second form b is multiplied by 2 to 5.", "(0, b): set x = 0 and find y.", "put the point back in the line; both sides match.",
    "(b, 0) = put the numbers in the wrong places; (0, m), or (0, c) in the second form = took the wrong number from the line; (0, -b) = sign slip",
    (r) => { const b = r.nz(-9, 9), m = r.nz(-6, 6), k = r.i(2, 5), st = r.b(); if (Math.abs(b) === Math.abs(m)) return null;
      if (st) return { v: { b }, q: `Where does this line meet the y axis: ${lin(m, k, k * b)}?`, a: pt(0, b), ok: m * 0 + k * b === k * b && F(k * b, k).n === b, w: [pt(b, 0), pt(0, k * b), pt(0, -b)] };
      return { v: { b }, q: `Where does this line meet the y axis: ${line(m, b)}?`, ad: m > 0 && b > 0 ? `A job costs $${b} to start plus $${m} an hour: ${line(m, b)}. At what point does its graph meet the y axis?` : null, a: pt(0, b), ok: m * 0 + b === b, w: [pt(b, 0), pt(0, m), pt(0, -b)] }; }, { neg: true }],
  ["m1.s3", "Write the equation of a line",
    "\"A line has slope {m} and goes through ({x}, {y}). What is its equation?\" or \"A line goes through ({x}, {y}) and ({x2}, {y2}).\" Four choices. Adult form: \"A class costs ${m} a visit plus a one-time fee. After {x} visits you have paid ${y}. Which equation gives the total y after x visits?\"",
    "m -5..5, not 0; b -9..9, not 0; x 1..5.", "y = mx + b with b = y - m*x.", "both sides match at the point given and one step further along.",
    "used y as b = took the point's height as the crossing; m and b in each other's places = mixed up slope and crossing; b with the wrong sign = sign slip finding b",
    (r) => { const m = r.nz(-5, 5), b = r.nz(-9, 9), x = r.i(1, 5), y = m * x + b, two = r.b(), x2 = x + r.i(1, 3), y2 = m * x2 + b; if (!y) return null; const M = F(y2 - y, x2 - x), B = sub(y, mul(M, x)), Z = r.i(15, 60), J = r.i(2, 9) * 5;
      return { v: { m, b, x }, q: two ? `A line goes through ${pt(x, y)} and ${pt(x2, y2)}. What is its equation?` : `A line has slope ${m} and goes through ${pt(x, y)}. What is its equation?`, ad: m > 0 && b > 0 && !two ? `A class costs $${m} a visit plus a one-time fee. After ${x === 1 ? "1 visit" : `${x} visits`} you have paid $${y}. Which equation gives the total y after x visits?` : null, a: line(m, b), c: line(M, B.n), w: [line(m, y), line(b, m), line(m, -b)] }; }, { neg: true }],
  ["m2.s1", "Solve a system by substitution",
    "\"Solve: y = {m}x + {b} and {a}x + {c}y = {e}\" Typed (x, y). No separate adult form.",
    "x -5..6, y -9..12; m, a and c are small whole numbers from -4 to 5, not 0.", "(x, y).", "put the answer in both equations; both are true.",
    "(y, x) = right numbers, wrong places; x right but y with b left out = forgot to add b; x with the wrong sign, and the y that goes with it = sign slip moving a term",
    (r) => { const x = r.i(-5, 6), m = r.nz(-3, 4), b = r.nz(-9, 9), y = m * x + b, a = r.nz(-4, 5), c = r.i(1, 4), e = a * x + c * y; if (y < -9 || y > 12 || a + c * m === 0 || !x) return null; const X = F(e - c * b, a + c * m), Y = add(mul(m, X), b);
      return { v: { x, y }, q: `Solve: ${line(m, b)} and ${lin(a, c, e)}`, a: pt(x, y), c: pt(X, Y), w: [pt(y, x), pt(x, m * x), pt(-x, -m * x + b)] }; }, { neg: true }],
  ["m2.s2", "Solve a system by adding or subtracting",
    "\"Solve: {a}x + {b}y = {e} and {c}x + {d}y = {f}\" Typed (x, y). Half the time one letter drops out right away; half the time one line must be multiplied first. Adult form: \"{a} coffees and {b} teas cost ${e}. {c} coffees and {d} teas cost ${f}. Find the price of each.\"",
    "x -6..8, y -6..8, neither 0; the numbers in front are from -5 to 6.", "(x, y).", "solve again with cross multiplying (determinants) and compare.",
    "(y, x) = right numbers, wrong places; y with the wrong sign = subtracted one term but not the other; x worked out by adding when it should subtract, or 1 off = combined the lines the wrong way",
    (r) => { const x = r.nz(-6, 8), y = r.nz(-6, 8), a = r.i(1, 6), b = r.nz(-5, 5), easy = r.b(), c = r.nz(-4, 6), d = easy ? -b : r.nz(-5, 5), D = a * d - b * c; if (!D || x === y || (!easy && Math.abs(b) === Math.abs(d))) return null; const e = a * x + b * y, f = c * x + d * y; const X = F(e * d - b * f, D), Y = F(a * f - e * c, D);
      return { v: { x, y }, q: `Solve: ${lin(a, b, e)} and ${lin(c, d, f)}`, ad: x > 0 && y > 0 && b > 0 && c > 0 && d > 0 ? `${a} coffee${a > 1 ? "s" : ""} and ${b} tea${b > 1 ? "s" : ""} cost $${e}. ${c} coffee${c > 1 ? "s" : ""} and ${d} tea${d > 1 ? "s" : ""} cost $${f}. Find the price of each as (coffee, tea).` : null, a: pt(x, y), c: pt(X, Y), w: [pt(y, x), pt(x, -y), pt(x + 1, y)] }; }, { neg: true }],
  ["m2.s3", "Set up a system from a situation",
    "\"{n} tickets were sold for ${t}. Adult tickets cost ${a} and child tickets cost ${c}. Which system fits, with x adult and y child tickets?\" Four choices. Adult form: \"You worked {n} hours at two jobs that pay ${a} and ${c} an hour and earned ${t}.\"",
    "a 8..20, c 3..12 (less than a), x 3..30, y 3..30.", "x + y = n and ax + cy = t.", "the real counts make both lines true.",
    "n and t in each other's places = matched totals to the wrong line; prices in each other's places = matched prices to the wrong letter; one line with prices added, (a+c) = put the two prices on one letter",
    (r) => { const a = r.i(8, 20), c = r.i(3, 12), x = r.i(3, 30), y = r.i(3, 30); if (c >= a || x === y) return null; const n = x + y, t = a * x + c * y, S = (p, q) => `${p} and ${q}`, ok = [[x + y, n], [a * x + c * y, t]].every(([p, q]) => p === q) && c * x + a * y !== t && x + y !== t;
      return { v: { a, c, x, y }, q: `${n} tickets were sold for $${t}. Adult tickets cost $${a} and child tickets cost $${c}. Which system fits, with x adult and y child tickets?`, ad: `You worked ${n} hours at two jobs and earned $${t}. Job x pays $${a} an hour and job y pays $${c} an hour. Which system fits, with x and y as the hours at each?`, a: S(`x + y = ${n}`, `${a}x + ${c}y = ${t}`), ok, w: [S(`x + y = ${t}`, `${a}x + ${c}y = ${n}`), S(`x + y = ${n}`, `${c}x + ${a}y = ${t}`), S(`x + y = ${n}`, `${a + c}x = ${t}`)] }; }],
  ["m3.s1", "Multiply and divide powers",
    "\"Write as one power: {b}^{m} × {b}^{n}\", or ÷, or ({b}^{m})^{n}. Typed or four choices. No separate adult form.",
    "b 2..9, m 3..9, n 2..6; in the ÷ form m is more than n.", "same base; add the powers for ×, subtract for ÷, multiply for a power of a power.", "write out every factor and count them.",
    "did the other thing with the powers = used the wrong rule; changed the base too = multiplied or divided the bases; one off = counted a factor twice or missed one",
    (r) => { const b = r.i(2, 9), m = r.i(3, 9), n = r.i(2, 6), k = r.i(0, 2); if (k === 1 && m - n < 2) return null; const e = [m + n, m - n, m * n][k], P = (x, y) => `${x}^${y}`; let c = 0; if (k === 0) c = [...Array(m), ...Array(n)].length; if (k === 1) { const L = Array(m).fill(b); for (let i = 0; i < n; i++) L.pop(); c = L.length; } if (k === 2) for (let i = 0; i < n; i++) c += m;
      return { v: { b, m, n }, q: `Write as one power: ${[`${b}^${m} × ${b}^${n}`, `${b}^${m} ÷ ${b}^${n}`, `(${b}^${m})^${n}`][k]}`, a: P(b, e), c: P(b, c), w: [P(b, [m * n, m + n, m + n][k]), k === 1 ? P(1, e) : P(b * b, e), P(b, e + 1)] }; }],
  ["m3.s2", "Zero and negative exponents",
    "\"Find the value: {b}^{e}\" or \"{k} × {b}^{e}\" with e zero or negative. Typed; any equal fraction or decimal counts. No separate adult form.",
    "b 2..12, n 0..3 where e = -n; k 1..9 (k is 1 half the time).", "k/(b^n); anything but 0 to the power 0 is 1.", "start at b^2 and divide by b once for each step down.",
    "minus k times b^n, or 0 when n is 0 = thought a negative power makes a negative number, or that power 0 gives 0; k*b^n, or k*b when n is 0 = ignored the minus sign; 1 over b*n (or one step off) = multiplied the base by the power",
    (r) => { const b = r.i(2, 12), n = r.i(0, 3), k = r.b() ? 1 : r.i(2, 9); if (b > 5 && n === 3) return null; let c = F(k * b * b); for (let i = 0; i < n + 2; i++) c = div(c, b); const p = b ** n;
      const w3 = n === 0 ? F(k, b) : n === 1 ? F(k, b * b) : F(k, b * n);
      return { v: { b, n, k }, q: `Find the value: ${k > 1 ? `${k} × ` : ""}${b}^${-n || 0}`, a: F(k, p), c, w: [n ? -k * p : 0, n ? k * p : k * b, w3] }; }, { neg: true }],
  ["m3.s3", "Scientific notation",
    "\"Write {number} in scientific notation.\" or \"Write {a} × 10^{e} as an ordinary number.\" Numbers bigger than 1000 or smaller than 0.1. Four choices. Adult form: \"A company has {number} dollars in sales. Write it in scientific notation.\"",
    "the front number is 1.1 to 9.9; the power is 3 to 8, or -2 to -6.", "a × 10^e with a from 1 up to 10.", "multiply a by 10 (or divide) once for each step and get the number back.",
    "power with the wrong sign = moved the point the wrong way; power one off = counted zeros, not places; front number 10 times too big with the power unchanged (or the point one more place off) = front number not between 1 and 10",
    (r) => { const f = r.i(11, 99), e = r.b() ? r.i(3, 8) : -r.i(2, 6), o = r.b(); if (f % 10 === 0) return null; const S = (e2, f2 = f) => `${dec(F(f2, 10))} × 10^${e2}`, big = (e2) => { let v = F(f, 10); for (let i = 0; i < Math.abs(e2); i++) v = e2 > 0 ? mul(v, 10) : div(v, 10); return v; }, O = (e2) => { if (e2 >= 1) return com(big(e2).n); if (e2 === 0) return dec(F(f, 10)); return `0.${"0".repeat(-e2 - 1)}${f}`; };
      const back = e > 0 ? big(e).n === f * 10 ** (e - 1) : big(e).toString() === F(f, 10 ** (1 - e)).toString();
      if (o) return { v: {}, q: `Write ${O(e)} in scientific notation.`, ad: e > 3 ? `A city spends $${O(e)} on roads. Write that number in scientific notation.` : null, a: S(e), ok: back, w: [S(-e), S(e > 0 ? e - 1 : e + 1), S(e, f * 10)] };
      return { v: {}, q: `Write ${S(e)} as an ordinary number.`, a: O(e), ok: back, w: [O(-e), O(e > 0 ? e + 1 : e - 1), O(e > 0 ? e + 2 : e - 2)] }; }, { long: true }],
  ["m4.s1", "Find the long side of a right triangle",
    "\"The short sides of a right triangle are {a} and {b}. How long is the longest side?\" Typed. Adult form: \"A gate is {a} inches wide and {b} inches tall. How long is a brace from corner to corner?\"",
    "whole-number right triangles (like 3-4-5 and 5-12-13) times 1 to 6, with no side over 100.", "the square root of a*a + b*b.", "answer squared minus a squared leaves b squared.",
    "a+b = added the sides; a*a+b*b = stopped before the square root; the longer short side plus 1, or half of a+b when they match = guessed near the longer side",
    (r) => { const [x, y, z] = r.p(TRI), k = r.i(1, 6), s = r.b(), a = k * (s ? x : y), b = k * (s ? y : x), h = k * z; if (h > 100) return null; const m = Math.max(a, b); return { v: {}, q: `The short sides of a right triangle are ${a} and ${b}. How long is the longest side?`, ad: `A gate is ${a} inches wide and ${b} inches tall. How long is a brace from corner to corner, in inches?`, a: Math.round(Math.sqrt(a * a + b * b)), ok: h * h - a * a === b * b && Math.round(Math.sqrt(a * a + b * b)) === h, w: [a + b, a * a + b * b, m + 1 === h ? F(a + b, 2) : m + 1] }; }],
  ["m4.s2", "Find a missing shorter side",
    "\"A right triangle has a longest side of {c} and one short side of {a}. How long is the other short side?\" Typed. Adult form: \"A {c}-foot ramp covers {a} feet of ground. How high does it reach?\"",
    "whole-number right triangles times 1 to 6, with no side over 100.", "the square root of c*c - a*a.", "a squared plus answer squared gives c squared.",
    "c-a = subtracted the sides; c*c-a*a = stopped before the square root; c+a = added the sides",
    (r) => { const [x, y, z] = r.p(TRI), k = r.i(1, 6), s = r.b(), a = k * (s ? x : y), b = k * (s ? y : x), c = k * z; if (c > 100) return null; return { v: {}, q: `A right triangle has a longest side of ${c} and one short side of ${a}. How long is the other short side?`, ad: `A ${c}-foot wire runs from the top of a pole to a stake ${a} feet from its base. How tall is the pole, in feet?`, a: b, ok: a * a + b * b === c * c, w: [c - a, c * c - a * a, c + a] }; }],
  ["m4.s3", "Use it to find a real distance",
    "one of two kinds: distance between two points on a grid, or the straight-line distance after two turns. \"You walk {a} blocks east and {b} blocks north. How far are you from the start in a straight line?\" Typed; when it is not a whole number, round to 1 decimal place.",
    "a 2..20, b 2..20.", "the square root of a*a + b*b, to 1 decimal place.", "the rounded answer squared is within half a tenth of the true square: check the tenth below and above.",
    "a+b = the walk, not the straight line; the square root of the difference of the squares = subtracted; the average of the two = guessed the middle",
    (r) => { const a = r.i(2, 20), b = r.i(2, 20), t = a * a + b * b; if (a === b) return null; const R = (n) => F(Math.round(Math.sqrt(n) * 10), 10); let k = 0; while ((2 * k + 1) ** 2 <= 400 * t) k++; const x = r.i(-5, 5), y = r.i(-5, 5), dd = Math.abs(a * a - b * b);
      const f = (q) => `${q} Round to 1 decimal place if you need to.`; return { v: { a, b }, q: r.b() ? f(`How far apart are ${pt(x, y)} and ${pt(x + a, y + b)}?`) : f(`You walk ${a} blocks east and ${b} blocks north. How many blocks are you from the start in a straight line?`), ad: f(`You drive ${a} miles east, then ${b} miles north. How many miles are you from the start in a straight line?`), a: dec(R(t)), c: dec(F(k, 10)), w: [`${a + b}`, dec(R(dd)), dec(F(a + b, 2))] }; }],
];
