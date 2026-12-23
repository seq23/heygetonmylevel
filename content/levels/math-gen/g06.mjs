import { F, add, sub, mul, div, dec, gcd, usd, par, sg, com } from "./lib.mjs";
export default [
  ["m1.s1", "Write a ratio",
    "\"There are {a} {x} and {b} {y}. What is the ratio of {x} to {y}, in lowest terms?\" About 1 in 3 ask for {x} to the total. Typed as a:b. Adult form: \"A cleaner mixes {a} cups of vinegar with {b} cups of water.\"",
    "p 1..7, q 2..9, k 2..5; a = p*k, b = q*k; p and q share no factor and are not equal.", "p:q (or p:p+q for the total), in lowest terms.", "p and q multiplied by the same number give back the counts, and nothing bigger than 1 divides both.",
    "the ratio turned round = wrong order; part to part when the total was asked, or part to total when it was not = compared with the wrong amount; the second number one too big = slip when making it smaller",
    (r) => { const p = r.i(1, 7), q = r.i(2, 9), k = r.i(2, 5), tot = r.i(1, 3) === 1; if (p === q || gcd(p, q) > 1) return null; const a = p * k, b = q * k, R = (x, y) => `${x / gcd(x, y)}:${y / gcd(x, y)}`, ans = tot ? R(a, a + b) : R(a, b), [m, n] = ans.split(":").map(Number);
      return { v: { p, q, k }, q: `There are ${a} red beads and ${b} blue beads. What is the ratio of red beads to ${tot ? "all beads" : "blue beads"}, in lowest terms?`, ad: `A cleaner mixes ${a} cups of vinegar with ${b} cups of water. What is the ratio of vinegar to ${tot ? "the whole mix" : "water"}, in lowest terms?`, a: ans, ok: m * (tot ? a + b : b) === n * a && gcd(m, n) === 1, w: [`${n}:${m}`, tot ? R(a, b) : R(a, a + b), `${m}:${n + 1}`] }; }],
  ["m1.s2", "Find equal ratios",
    "\"{p}:{q} = ?:{q*k}\" Typed. Adult form: \"Mix {p} cups of rice with {q} cups of water. How much rice goes with {q*k} cups of water?\"",
    "p 1..8, q 2..9, k 2..6; p is less than q.", "p*k.", "cross products match: answer*q = p*(q*k).",
    "p+(q*k-q) = added the same amount to both sides; k = gave the multiplier; p = left the first number alone",
    (r) => { const p = r.i(1, 8), q = r.i(2, 9), k = r.i(2, 6); if (p >= q) return null; const a = p * k;
      return { v: { p, q, k }, q: `${p}:${q} = ?:${q * k}`, ad: `A recipe uses ${p === 1 ? "1 cup" : `${p} cups`} of rice for ${q} cups of water. How many cups of rice go with ${q * k} cups of water?`, a, ok: a * q === p * q * k, w: [p + q * k - q, k, p] }; }],
  ["m1.s3", "Use a unit rate",
    "child: \"A machine fills {t} bottles in {n} minutes. How many in {m} minutes at the same rate?\" Adult: \"{n} pounds of fish cost ${t}. How many dollars do {m} pounds cost at the same price?\" Typed.",
    "n 2..6, m 3..10 (not n and not a multiple of n), rate 3..12 (bottles a minute, or dollars a pound).", "rate*m.", "scale by m/n: t*m/n.",
    "t+(m-n) = added the difference; the rate alone = stopped one step early; t*m = did not divide first",
    (r) => { const n = r.i(2, 6), m = r.i(3, 10), rate = r.i(3, 12); if (m % n === 0) return null; const t = rate * n; return { v: { n, m, rate }, q: `A machine fills ${t} bottles in ${n} minutes. How many does it fill in ${m} minutes at the same rate?`, a: rate * m, c: div(t * m, n), w: [t + m - n, rate, t * m], ad: `${n} pounds of fish cost $${t}. How many dollars do ${m} pounds cost at the same price?` }; }],
  ["m2.s1", "Change between percents, decimals and fractions",
    "one of three kinds, chosen by code: percent to decimal, decimal to percent, percent to fraction. \"Write {p}% as a decimal.\" Typed. Adult form: \"A pay stub takes out {p}% for retirement. Write {p}% as a decimal.\"",
    "p 2..175; about 1 in 4 are under 10 and about 1 in 6 are over 100; fractions use p under 100.", "p/100, or 100 times the decimal.", "answer times 100 (or divided by 100) gives back the number shown.",
    "decimal point one place off, like 7% = 0.7 = moved one place, not two; number unchanged with the sign dropped or added = did not change its size; point moved the wrong way or one place too far = moved the wrong way",
    (r) => { const k = r.i(1, 12), p = k <= 3 ? r.i(2, 9) : k <= 5 ? r.i(101, 175) : r.i(10, 99), kind = r.p(["pd", "dp", "pf"]); if (kind === "pf" && p >= 100) return null; const d = F(p, 100);
      if (kind === "dp") return { v: { p }, q: `Write ${dec(d, 2)} as a percent.`, ad: `A form shows a rate of ${dec(d, 2)}. Write it as a percent.`, a: `${p}%`, ok: F(p, 100).toString() === d.toString(), w: [`${dec(F(p, 10))}%`, `${dec(d)}%`, `${p * 10}%`] };
      return { v: { p }, q: `Write ${p}% as a ${kind === "pd" ? "decimal" : "fraction"}.`, ad: `${p > 100 ? `Sales are ${p}% of last year's.` : p > 30 ? `A crew has finished ${p}% of a job.` : `A pay stub takes out ${p}% for retirement.`} Write ${p}% as a ${kind === "pd" ? "decimal" : "fraction"}.`, a: d, ok: mul(d, 100).toString() === `${p}`, w: [F(p, 10), F(p), F(p, 1000)] }; }],
  ["m2.s2", "Percent of a number",
    "child: \"{p}% of the {t} seats are full. How many are full?\" Adult: \"A ${t} bill has a {p}% service charge. How much is the charge?\" Typed.",
    "p is a multiple of 5 from 5 to 95; t 20..400 and a multiple of 20.", "t*p/100.", "find 10% and 5% of t and build p from them.",
    "t-p = took the percent away as a number; t/p, or t*p/10 when that is not whole = divided by the percent or lost a place; t-answer = gave the other part",
    (r) => { const p = 5 * r.i(1, 19), t = 20 * r.i(1, 20), five = F(t, 20); if (p === 50) return null; let c = F(0); for (let i = 0; i < p / 5; i++) c = add(c, five);
      return { v: { t }, q: `${p}% of the ${t} seats are full. How many are full?`, ad: p > 30 ? `You have paid off ${p}% of a $${t} loan. How much have you paid?` : `A $${t} bill has a ${p}% service charge. How much is the charge?`, a: mul(t, F(p, 100)), c, w: [t - p, t % p ? F(t * p, 10) : t / p, sub(t, mul(t, F(p, 100)))] }; }],
  ["m2.s3", "Find the whole from a part and a percent",
    "child: \"{a} students chose to walk. That is {p}% of all the students. How many students are there in all?\" Adult: \"You have saved ${a}. That is {p}% of your goal. What is the goal, in dollars?\" Typed.",
    "p from {5,10,20,25,30,40,50,60,75,80}; whole 20..400 and a multiple of 20.", "a*100/p.", "p% of the answer gives back a.",
    "p% of a, or 10 times the answer when that is not a whole number = found a percent of the part, or moved the decimal point one place; a+p = added the percent as a number; a*2, or a*10 when p is 50 = guessed a multiplier",
    (r) => { const p = r.p([5, 10, 20, 25, 30, 40, 50, 60, 75, 80]), whole = 20 * r.i(1, 20), a = (whole * p) / 100; if (a < 3) return null;
      return { v: { whole }, q: `${a} students chose to walk. That is ${p}% of all the students. How many students are there in all?`, ad: `You have saved $${a}. That is ${p}% of your goal. What is the goal, in dollars?`, a: F(a * 100, p), ok: mul(F(a * 100, p), F(p, 100)).toString() === `${a}`, w: [(a * p) % 100 ? whole * 10 : (a * p) / 100, a + p, p === 50 ? a * 10 : a * 2] }; }],
  ["m3.s1", "Negative numbers on a number line",
    "\"What number is the dot on?\" Code draws a line that counts by {s}, with 0 marked and a dot {n} marks from it. Typed. Adult form: the same line standing up as a thermometer.",
    "s from {1,2,5}, n 1..8 marks, left of 0 three times in 4.", "-n*s to the left, n*s to the right.", "add s back n times from the dot to land on 0.",
    "the same distance on the other side of 0 = missed which side; n marks counted as ones (or one mark too far when s is 1) = did not use the scale; one mark closer to 0 = counted 0 as a mark",
    (r) => { const s = r.p([1, 2, 5]), n = r.i(1, 8), S = r.i(1, 4) === 1 ? 1 : -1, a = S * n * s; let x = a; for (let i = 0; i < n; i++) x -= S * s;
      return { v: { n }, q: `Drawn: a number line that counts by ${s}. A dot is ${n === 1 ? "1 mark" : `${n} marks`} to the ${S < 0 ? "left" : "right"} of 0. What number is the dot on?`, ad: `Drawn: a thermometer that counts by ${s}. The level is ${n === 1 ? "1 mark" : `${n} marks`} ${S < 0 ? "below" : "above"} 0. What is the temperature?`, a, ok: x === 0, w: [-a, S * (s === 1 ? n + 1 : n), S * (n - 1) * s] }; }, { neg: true }],
  ["m3.s2", "Compare and order negative numbers",
    "\"Put these in order, least first: {three numbers}\" Choices are four orders. Adult form: \"Three mornings were {a}, {b} and {c} degrees. Put them in order, coldest first.\"",
    "each number is from -20 to 15; at least two are negative; no two are the same distance from 0.", "sorted from least to greatest.", "each number is left of the next one: next minus this is above 0.",
    "sorted by distance from 0 = ignored the minus signs; greatest first = went the wrong way; negatives in the wrong order before the rest = thought -9 is more than -4",
    (r) => { const x = [r.i(-20, -1), r.i(-20, -1), r.i(-20, 15)]; if (new Set(x.map(Math.abs)).size < 3 || x[2] === 0) return null; const y = r.sh(x), s = [...x].sort((a, b) => a - b), J = (z) => z.join(", "), sorted = J(y) === J(s), n = s.filter((v) => v < 0), p = s.filter((v) => v > 0);
      if (sorted) return null; const ab = [...x].sort((a, b) => Math.abs(a) - Math.abs(b)), w3 = [...n].reverse().concat(p), rv = [...s].reverse();
      return { v: {}, q: `Put these in order, least first: ${J(y)}`, ad: `Three mornings were ${y[0]}, ${y[1]} and ${y[2]} degrees. Put them in order, coldest first.`, a: J(s), ok: s[1] - s[0] > 0 && s[2] - s[1] > 0, w: [J(ab), J(rv) === J(ab) ? J([s[1], s[0], s[2]]) : J(rv), J(w3) === J(ab) || J(w3) === J(rv) ? J([s[0], s[2], s[1]]) : J(w3)] }; }, { neg: true }],
  ["m3.s3", "Distance between two numbers",
    "\"How far apart are {a} and {b} on the number line?\" Typed. Adult form: \"It was {a} degrees at 6 a.m. and {b} degrees at noon. How many degrees did it rise?\"",
    "a -20..-1, b -15..20; b is more than a and not 0.", "b-a.", "count steps of 1 from a up to b.",
    "difference of the sizes without the signs = ignored the minus sign; the sum of the sizes when both are negative, or one more than the answer when they are not = added when both are on the same side, or counted the start; b alone without its sign = measured from 0",
    (r) => { const a = r.i(-20, -1), b = r.i(-15, 20); if (b <= a || !b) return null; let c = 0; for (let x = a; x < b; x++) c++;
      return { v: { a, b }, q: `How far apart are ${a} and ${b} on the number line?`, ad: `It was ${a} degrees at 6 a.m. and ${b} degrees at noon. How many degrees did it rise?`.replace(/(^|[^\d-])(-?1) degrees/g, "$1$2 degree"), a: b - a, c, w: [b < 0 ? b - a + 1 : Math.abs(Math.abs(a) - b), b < 0 ? -a - b : b - a + 1, Math.abs(b)] }; }],
  ["m4.s1", "Write an expression from words",
    "\"Which expression says: {words}?\" Four choices. Adult form: \"Parking costs ${b} to enter plus ${m} an hour. Which expression gives the cost of n hours?\"",
    "m 2..9, b 2..20; m is not b; four word patterns, chosen by code.", "the expression that matches the words.", "put 10 in for the letter and follow the words one step at a time; both give the same number.",
    "the two numbers in each other's places = matched numbers to the wrong job; order turned round or a bracket missed = followed the words left to right; multiply and add mixed up = added where the words say times",
    (r) => { const m = r.i(2, 9), b = r.i(2, 20); if (m === b) return null; const k = r.i(0, 3), n = 10;
      const P = [
        [`${b} more than ${m} times a number n`, `${m}n + ${b}`, m * n + b, [`${b}n + ${m}`, `${m}(n + ${b})`, `${m} + n + ${b}`]],
        [`${b} less than ${m} times a number n`, `${m}n - ${b}`, m * n - b, [`${b}n - ${m}`, `${b} - ${m}n`, `${m} + n - ${b}`]],
        [`${m} times the sum of a number n and ${b}`, `${m}(n + ${b})`, m * (n + b), [`${b}(n + ${m})`, `${m}n + ${b}`, `${m} + n + ${b}`]],
        [`a number n divided by ${m}, plus ${b}`, `n/${m} + ${b}`, null, [`n/${b} + ${m}`, `${m}/n + ${b}`, `${m}n + ${b}`]]][k];
      const ev = k === 0 ? (() => { let s = 0; for (let i = 0; i < m; i++) s += n; return s + b; })() : k === 1 ? (() => { let s = 0; for (let i = 0; i < m; i++) s += n; return s - b; })() : k === 2 ? (() => { let s = 0; for (let i = 0; i < m; i++) s += n + b; return s; })() : null;
      return { v: { m, b }, q: `Which expression says: ${P[0]}?`, ad: k === 0 ? `Parking costs $${b} to enter plus $${m} an hour. Which expression gives the cost of n hours?` : null, a: P[1], ok: P[2] === ev, w: P[3] }; }],
  ["m4.s2", "Find the value of an expression",
    "\"Find {m}x + {b} when x = {x}.\" or \"Find {m}(x - {b}) when x = {x}.\" Typed. Adult form: \"Parking costs ${m} an hour plus ${b} to enter: {m}x + {b}. How much for x = {x} hours?\"",
    "m 2..9, x 2..12, b 1..15; in the second form x is more than b.", "the value.", "repeat the bracket or x m times by adding, then finish.",
    "digits side by side, like 3x as 35 when x = 5 = read 3x as a two-digit number; m+x+b or m+x-b = added where it should multiply; the order of steps ignored = did the wrong step first",
    (r) => { const m = r.i(2, 9), x = r.i(2, 12), b = r.i(1, 15), k = r.b(); if (!k && x <= b) return null; let c = 0; for (let i = 0; i < m; i++) c += k ? x : x - b; if (k) c += b;
      return { v: { m, x, b }, q: k ? `Find ${m}x + ${b} when x = ${x}.` : `Find ${m}(x - ${b}) when x = ${x}.`, ad: k ? `Parking costs $${m} an hour plus $${b} to enter: ${m}x + ${b}. How much is it for x = ${x} hours?` : null, a: k ? m * x + b : m * (x - b), c, w: k ? [Number(`${m}${x}`) + b, m + x + b, m * (x + b)] : [Number(`${m}${x - b}`), m + x - b, Math.abs(m * x - b)] }; }],
  ["m4.s3", "Solve a one-step equation",
    "one of four kinds, chosen by code: x + b = c, x - b = c, m x = c, x/m = c. \"Solve: {equation}\" Typed. Adult form: \"After a ${b} coupon the bill was ${c}. What was it before?\"",
    "x 6..40, b 2..25, m 2..9; answers are whole numbers above 0.", "undo the operation on both sides.", "put the answer back in the equation and both sides match.",
    "did the same operation again instead of undoing it = did not use the opposite; c = gave the number on the right; one off = fact slip",
    (r) => { const x = r.i(6, 40), b = r.i(2, 25), m = r.i(2, 9), k = r.i(0, 3); if (k === 3 && x % m) return null; const c = [x + b, x - b, m * x, x / m][k]; if (c < 1) return null; const again = [c + b, c - b, c * m, c / m][k];
      const f = [`x + ${b} = ${c}`, `x - ${b} = ${c}`, `${m}x = ${c}`, `x/${m} = ${c}`][k], ad = [`You add $${b} to your savings and now have $${c}. How much did you have before?`, `After a $${b} coupon the bill was $${c}. What was it before?`, `${m} equal payments add up to $${c}. How much is each payment?`, `A bill split ${m} ways is $${c} each. How much is the bill?`][k], ans = [c - b, c + b, c / m, c * m][k];
      return { v: { x, b, m }, q: `Solve: ${f}`, ad, a: ans, ok: [ans + b, ans - b, ans * m, ans / m][k] === c, w: [again > 0 ? F(Math.round(again * m), m) : ans + 2, c, ans + r.p([1, -1])] }; }],
];
