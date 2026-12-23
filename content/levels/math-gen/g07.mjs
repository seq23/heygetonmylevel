import { F, add, sub, mul, div, dec, gcd, usd, par, com, pl } from "./lib.mjs";
const PI = F(314, 100);
export default [
  ["m1.s1", "Are two ratios proportional?",
    "\"Which ratio makes a proportion with {a}:{b}?\" Four choices. Adult form: \"One mix has {a} cups of plaster and {b} cups of sand. Which mix of plaster to sand has the same strength?\"",
    "p 1..9, q 2..12, not equal; a:b and the right choice c:d are p:q times two different multipliers from 2 to 8.", "c:d, the one choice whose cross products match a:b.", "divide every choice out to lowest terms; only the key gives the same ratio as a:b.",
    "c:(b + c - a) = added the same amount to both numbers; d:c = turned the ratio around; c:(d changed by 1 to 3) = did not check both numbers",
    (r) => { const p = r.i(1, 9), q = r.i(2, 12), j = r.i(2, 8), k = r.i(2, 8); if (p === q || j === k) return null; const a = p * j, b = q * j, c = p * k, d = q * k, near = d + r.nz(-3, 3), plus = b + c - a; if (near < 2 || plus < 2) return null;
      const L = (m, n) => `${m / gcd(m, n)}:${n / gcd(m, n)}`, W = [[c, plus], [d, c], [c, near]]; return { v: { p, q }, q: `Which ratio makes a proportion with ${a}:${b}?`, ad: `One mix has ${a} cups of plaster and ${b} cups of sand. Which mix of plaster to sand has the same strength?`, a: `${c}:${d}`, ok: a * d === b * c && L(a, b) === L(c, d) && W.every(([m, n]) => L(m, n) !== L(a, b)), w: W.map(([m, n]) => `${m}:${n}`) }; }],
  ["m1.s2", "Solve a proportion",
    "\"Solve: {a}/{b} = x/{d}\" Typed. Adult form: \"{a} gallons of paint cover {b} rooms. How many gallons cover {d} rooms?\"",
    "p 1..9, q 2..9, j 1..5, k 2..9; a = p*j, b = q*j, d = q*k; j is not k.", "p*k.", "cross products match: a*d = b*x.",
    "a+(d-b) = added the same amount; b*d/a when whole, or d-a = turned a ratio over or subtracted; k = gave the multiplier only",
    (r) => { const p = r.i(1, 9), q = r.i(2, 9), j = r.i(1, 5), k = r.i(2, 9); if (j === k || p === q || gcd(p, q) > 1) return null; const a = p * j, b = q * j, d = q * k, x = p * k;
      return { v: { p, q, j, k }, q: `Solve: ${a}/${b} = x/${d}`, ad: `It takes ${pl(a, "gallon")} of paint to cover ${b} rooms. How many gallons cover ${d} rooms of the same size?`, a: x, ok: a * d === b * x, w: [a + d - b, (b * d) % a ? d - a : (b * d) / a, k] }; }],
  ["m1.s3", "Use a scale",
    "\"On a map, 1 inch means {s} miles. Two towns are {m} inches apart on the map. How far apart are they really?\" About 1 in 3 go the other way: from real miles to map inches. Adult form: a floor plan where 1 inch means {s} feet.",
    "s 4..20; map inches from 1.5 to 9 in halves; the real distance is a whole number.", "inches times s, or miles divided by s.", "add s once for each whole inch, and half of s for a half inch.",
    "inches + s, or the real distance less s = added or subtracted the scale; used only the whole inches, or 1 too many = dropped or rounded the half; the scale and the inches subtracted, or miles times s = used the wrong operation",
    (r) => { const s = r.i(4, 20), h = r.i(3, 18), back = r.i(1, 3) === 1, m = F(h, 2), real = mul(m, s); if (real.d > 1) return null; let c = F(0); for (let i = 0; i < Math.floor(h / 2); i++) c = add(c, s); if (h % 2) c = add(c, F(s, 2)); const M = dec(m);
      if (back) return { v: { s }, q: `On a map, 1 inch means ${s} miles. Two towns are really ${real} miles apart. How many inches apart are they on the map?`, ad: `On a floor plan, 1 inch means ${s} feet. A hall is really ${real} feet long. How many inches long is it on the plan?`, a: dec(div(real, s)), ok: c.toString() === real.toString(), w: [real.n - s, h % 2 ? Math.floor(h / 2) : h / 2 + 1, real.n * s] };
      return { v: { s }, q: `On a map, 1 inch means ${s} miles. Two towns are ${M} inches apart on the map. How far apart are they really, in miles?`, ad: `On a floor plan, 1 inch means ${s} feet. A hall is ${M} inches long on the plan. How long is it really, in feet?`, a: real, c, w: [dec(add(m, s)), h % 2 ? Math.floor(h / 2) * s : (h / 2 + 1) * s, h === 2 * s ? null : dec(F(Math.abs(2 * s - h), 2))] }; }],
  ["m2.s1", "Percent increase or decrease",
    "\"A number goes from {old} to {new}. What is the percent change?\" Typed, with the word increase or decrease. Adult form: \"Rent goes from ${old} to ${new}. What is the percent change?\"",
    "old 40..900 and a multiple of 20; the change is 5 to 60 percent in fives, up or down.", "|new-old|/old times 100, and the direction.", "old times (100 plus or minus the answer)/100 gives new.",
    "right percent, wrong direction = subtracted the wrong way; the change in units read as a percent = did not divide; the change divided by the new number, or 10 too high when that is not whole = compared with the wrong amount",
    (r) => { const old = 20 * r.i(2, 45), p = 5 * r.i(1, 12), up = r.b(), ch = (old * p) / 100, nw = up ? old + ch : old - ch, W = up ? "increase" : "decrease"; const o = F(ch * 100, nw);
      return { v: { old }, q: `A number goes from ${old} to ${nw}. What is the percent change?`, ad: old < 300 ? `A monthly bill goes from $${old} to $${nw}. What is the percent change?` : `Rent goes from $${old} to $${nw}. What is the percent change?`, a: `${F((Math.abs(nw - old) * 100), old)}% ${W}`, ok: (old * (up ? 100 + p : 100 - p)) / 100 === nw, w: [`${p}% ${up ? "decrease" : "increase"}`, `${ch}% ${W}`, o.d === 1 ? `${o}% ${W}` : `${p + 10}% ${W}`] }; }],
  ["m2.s2", "Price after a discount and tax",
    "\"A ${p} pair of shoes is {d}% off. Sales tax is {t}%. What do you pay?\" Typed in dollars and cents. Adult form: the same with a tool, coat or phone.",
    "p 20..300 and a multiple of 20; discount from {10,20,25,30,40,50}; tax from {4,5,6,8,10}.", "p*(1-d/100)*(1+t/100).", "work out the discount in cents and take it off, then work out the tax in cents and add it.",
    "discounted price with no tax = forgot the tax; tax worked out on the full price, the same as taking off d minus t percent = mixed the two percents; the amount off alone (or the full price with tax when it is 50% off) = answered a different question",
    (r) => { const p = 20 * r.i(1, 15), d = r.p([10, 20, 25, 30, 40, 50]), t = r.p([4, 5, 6, 8, 10]), sale = p * (100 - d), tax = (sale * t) / 100; if (!Number.isInteger(tax)) return null; const a = mul(p, F(100 - d, 100), F(100 + t, 100)); const $ = (f) => usd(val100(f));
      return { v: { p }, q: `A $${p} pair of skates is ${d}% off. Sales tax is ${t}%. What do you pay?`, ad: `A $${p} tool set is ${d}% off. Sales tax is ${t}%. What do you pay?`, a: $(a), c: usd(sale + tax), w: [usd(sale), usd(sale + p * t), usd(d === 50 ? p * (100 + t) : p * d)] }; }],
  ["m2.s3", "Simple interest",
    "\"You save ${p} at {r}% simple interest a year. How much interest do you earn in {t} years, in dollars?\" Typed. Adult form: \"You borrow ${p} at {r}% simple interest a year for {t} years. How much interest do you pay, in dollars?\"",
    "p 200..5000 in hundreds, rate 2..9, t 2..6.", "p*rate*t/100.", "find one year's interest, then add it t times.",
    "one year only = left out the time; p plus the interest = gave the total, not the interest; 10 times the answer = moved the decimal point one place, not two",
    (r) => { const p = 100 * r.i(2, 50), rate = r.i(2, 9), t = r.i(2, 6), y = (p / 100) * rate; let c = 0; for (let i = 0; i < t; i++) c += y;
      return { v: { p, rate, t }, q: `You save $${com(p)} at ${rate}% simple interest a year. How much interest do you earn in ${t} years, in dollars?`, ad: `You borrow $${com(p)} at ${rate}% simple interest a year for ${t} years. How much interest do you pay, in dollars?`, a: F(p * rate * t, 100), c, w: [y, p + c, c * 10] }; }],
  ["m3.s1", "Add and subtract signed numbers",
    "\"{a} {+|-} ({b}) = ?\" Typed. At least one number is negative. Adult form: \"Your account is at {a} dollars. You put in or take out {b}. What is it now?\"",
    "a -20..20, b -15..15; neither is 0.", "the exact sum or difference.", "start at a on the number line and take |b| steps the right way.",
    "sign dropped or added = right size, wrong side of 0; the opposite operation = mixed up adding and subtracting a negative; sizes added or subtracted with no signs, or 1 step off when that is already a choice = ignored the signs, or miscounted",
    (r) => { const a = r.nz(-20, 20), b = r.nz(-15, 15), plus = r.b(); if (a > 0 && b > 0) return null; const s = plus ? a + b : a - b, o = plus ? a - b : a + b; if (!s) return null; let c = a; const st = (plus ? 1 : -1) * Math.sign(b); for (let i = 0; i < Math.abs(b); i++) c += st; const z = plus ? Math.abs(a) + Math.abs(b) : Math.abs(Math.abs(a) - Math.abs(b));
      return { v: { a, b }, q: `${a} ${plus ? "+" : "-"} ${par(b)} = ?`, ad: a < 0 && b > 0 ? `Your account is $${-a} below zero. You ${plus ? "put in" : "take out"} $${b}. What is the balance now? Use a minus sign if it is below zero.` : a < 0 && b < 0 && !plus ? `Your account shows ${a} dollars. The bank takes back a $${-b} fee it charged by mistake. What is the balance now?` : null, a: s, c, w: [-s, o, z === s || z === -s || z === o ? [s + 1, s - 1, s + 2].find((x) => x && x !== -s && x !== o) : z] }; }, { neg: true }],
  ["m3.s2", "Multiply and divide signed numbers",
    "\"{a} × {b} = ?\" or \"{c} ÷ {a} = ?\" Typed. At least one number is negative. Adult form: \"A freezer drops {a} degrees each hour. What is the change after {b} hours?\"",
    "a and b each have a size from 2 to 12.", "the product or quotient; same signs give a positive, different signs a negative.", "multiply: add b groups by hand and count the minus signs; divide: answer times the divisor gives the start number.",
    "right size, wrong sign = sign rule slip; numbers added or subtracted = wrong operation; one group off, with the right sign = fact slip",
    (r) => { const a = r.i(2, 12) * (r.b() ? 1 : -1), b = r.i(2, 12) * (r.b() ? 1 : -1), dv = r.b(); if (a > 0 && b > 0) return null; const c = a * b;
      if (dv) return { v: {}, q: `${c} ÷ ${par(a)} = ?`, ad: c < 0 && a > 0 ? `A balance changes by ${c} dollars over ${a} equal payments. What is the change for each payment?` : null, a: b, ok: b * a === c, w: [-b, c - a, b + Math.sign(b)] };
      let s = 0; for (let i = 0; i < Math.abs(a); i++) s += Math.abs(b); if ((a < 0) !== (b < 0)) s = -s;
      return { v: {}, q: `${a} × ${par(b)} = ?`, ad: a < 0 && b > 0 ? `A freezer changes by ${a} degrees each hour. What is the change after ${b} hours?` : null, a: c, c: s, w: [-c, a + b || 1, c + Math.sign(c) * Math.abs(a)] }; }, { neg: true }],
  ["m3.s3", "Order of operations with signs",
    "one of three forms, chosen by code: a + b × (c), (a - b) × c, a - b^2. \"Find the value: {expression}\" Typed. Adult wording is the same.",
    "a -12..12, b 2..9, c -9..9; no number is 0 and c is not 1 or -1; at least one is negative.", "the value, with brackets first, then powers, then × and ÷, then + and -.", "work out each part alone, then join the parts.",
    "worked left to right, or skipped the bracket = wrong order; a sign lost in the times or power step = sign slip; right size, wrong sign = sign slip at the end",
    (r) => { const a = r.nz(-12, 12), b = r.i(2, 9), c = r.nz(-9, 9), k = r.i(0, 2); if (Math.abs(c) === 1 || (a > 0 && (c > 0 || k === 2))) return null; let bc = 0; for (let i = 0; i < b; i++) bc += c; let d = 0; for (let i = 0; i < Math.abs(c); i++) d += a - b; if (c < 0) d = -d; let bb = 0; for (let i = 0; i < b; i++) bb += b;
      const v = [a + b * c, (a - b) * c, a - b ** 2][k], s = [a + bc, d, a - bb][k]; if (!v) return null; const w = [[(a + b) * c, a - b * c, -v], [a - b * c, (a + b) * c, -v], [(a - b) ** 2, a + b * b, -v]][k];
      return { v: { a, b, c }, q: `Find the value: ${[`${a} + ${b} × ${par(c)}`, `(${a} - ${b}) × ${par(c)}`, `${a} - ${b}^2`][k]}`, a: v, c: s, w }; }, { neg: true }],
  ["m4.s1", "Chance of an event",
    "\"A bag has {a} red, {b} blue and {c} green tiles. You take one without looking. What is the chance it is {color}?\" About 1 in 4 ask for \"not {color}\". Typed fraction; any equal fraction counts. Adult form: a raffle with {a} of your tickets out of the total.",
    "a 1..8, b 1..8, c 1..8.", "the count asked for over the total.", "list every tile and count the ones that fit.",
    "that color over the other colors = compared part with part; 1 over 3 (or 2 over 3 for \"not\") = thought every color is as likely; the chance of the opposite = answered the other question",
    (r) => { const a = r.i(1, 8), b = r.i(1, 8), c = r.i(1, 8), t = a + b + c, not = r.i(1, 4) === 1, n = not ? t - a : a, L = [...Array(a).fill("r"), ...Array(b).fill("b"), ...Array(c).fill("g")].filter((x) => (x === "r") !== not).length;
      return { v: { a, b, c }, q: `A bag has ${a} red, ${b} blue and ${c} green tiles. You take one without looking. What is the chance it is ${not ? "not " : ""}red?`, ad: `A drawing holds ${pl(a, "ticket")} from you, ${b} from Omar and ${c} from Rosa. One is picked at random. What is the chance ${not ? "you do not win" : "you win"}?`, a: F(n, t), c: F(L, t), w: [F(n, t - n), not ? F(2, 3) : F(1, 3), F(t - n, t)] }; }],
  ["m4.s2", "Circumference of a circle",
    "\"A circle has a {radius|diameter} of {n} cm. What is the distance around it? Use 3.14 for pi.\" Typed. Adult form: \"A round table is {n} inches across. How much trim goes around it?\"",
    "n 3..40; diameters are 10 or more.", "3.14 times the diameter (twice the radius), as a decimal.", "divide the answer by 3.14 to get back the diameter.",
    "3.14*r when given the radius, or 3.14*2*d when given the diameter = mixed up radius and diameter; the area = used the area rule; the number times 3, or 6, with no decimals = dropped the .14",
    (r) => { const dia = r.b(), n = r.i(dia ? 10 : 3, dia ? 40 : 20), d = dia ? n : 2 * n, a = mul(PI, d);
      return { v: { n }, q: `A circle has a ${dia ? "diameter" : "radius"} of ${n} cm. What is the distance around it, in cm? Use 3.14 for pi.`, ad: dia ? `A round table is ${n} inches across. How many inches of trim go around it? Use 3.14 for pi.` : `A garden pond is ${n} feet from its center to its edge. How many feet of edging go around it? Use 3.14 for pi.`, a: dec(a), ok: div(a, PI).toString() === `${d}`, w: [dec(dia ? mul(PI, 2 * n) : mul(PI, n)), dec(mul(PI, F(d, 2), F(d, 2))), 3 * d] }; }],
  ["m4.s3", "Area of a circle",
    "\"A circle has a {radius|diameter} of {n} cm. What is its area? Use 3.14 for pi.\" Typed. Adult form: \"A round patio is {n} feet across. How many square feet is it?\"",
    "the radius is 3 to 20; about half the time the diameter is given instead.", "3.14*r*r, as a decimal.", "divide the answer by 3.14, then by r, to get back r.",
    "3.14*2*r = used the circumference rule; 3.14 times the diameter squared = used the diameter as the radius; r*r with no pi = left out pi",
    (r) => { const R = r.i(3, 20), dia = r.b(), a = mul(PI, R, R), n = dia ? 2 * R : R;
      return { v: {}, q: `A circle has a ${dia ? "diameter" : "radius"} of ${n} cm. What is its area, in square cm? Use 3.14 for pi.`, ad: dia ? `A round patio is ${n} feet across. How many square feet is it? Use 3.14 for pi.` : `A sprinkler reaches ${n} feet in every direction. How many square feet does it water? Use 3.14 for pi.`, a: dec(a), ok: div(div(a, PI), R).toString() === `${R}`, w: [dec(mul(PI, 2 * R)), dec(mul(PI, 2 * R, 2 * R)), R * R] }; }],
];
function val100(f) { const x = mul(f, 100); if (x.d !== 1) throw new Error("part of a cent"); return x.n; }
