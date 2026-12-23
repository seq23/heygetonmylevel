// Grade 4's template words (titles, Ask, Numbers, Answer, Check, Wrong), read by g04.mjs.
export default `### math.g04.m1.s1 — Multiply up to 4 digits by 1 digit
- Ask: "{a} x {b} = ?" Typed. Adult form: "{b} boxes hold {a} {items} each. How many in all?"
- Numbers: a 123..4999, b 3..9; at least one column must regroup; a has no more than one 0.
- Answer: a*b (integer).
- Check: sum of (each place value of a) * b equals a*b.
- Wrong: carries dropped (digit-by-digit products, ones digits only) = forgot to regroup; a+b = added instead; (a*b)-10*b or +10*b = slip in the tens place.
### math.g04.m1.s2 — Multiply 2 digits by 2 digits
- Ask: "{a} x {b} = ?" Typed.
- Numbers: a 12..99, b 12..99; neither ends in 0.
- Answer: a*b.
- Check: (a_tens*10+a_ones) split four ways: sum of the four partial products equals a*b.
- Wrong: tens*tens + ones*ones only = skipped the two middle parts; second row not shifted (a*b_ones + a*b_tens) = place-value slip; a+b = added instead.
### math.g04.m1.s3 — Multiplication word problem
- Ask: child: "{n} bookcases hold {a} books each. {c} more books are on the cart. How many books are there in all?" Adult: "A shift packs {a} boxes an hour for {n} hours, then {c} more. How many boxes?"
- Numbers: a 12..240, n 3..9, c 5..99 and c != n.
- Answer: a*n+c.
- Check: repeated addition of a, n times, then c.
- Wrong: a*n = ignored the second step; a*(n+c) = added before multiplying; a+n+c = added everything.
### math.g04.m2.s1 — Divide up to 4 digits by 1 digit, no remainder
- Ask: "{a} ÷ {d} = ?" Typed.
- Numbers: d 3..9, quotient q 24..999; a = d*q and a <= 9999. Include some q with a 0 in the middle.
- Answer: q.
- Check: q*d equals a, and repeated subtraction of d*powers of ten reaches 0.
- Wrong: quotient with its 0 digit removed (302 -> 32), left out when q has no 0 in the middle = lost a zero; a-d = subtracted; q+1 or q-1 = last-digit fact slip.
### math.g04.m2.s2 — Find the quotient and remainder
- Ask: "{a} ÷ {d} = ? remainder ?" Two typed boxes.
- Numbers: d 3..9, q 12..400, r 1..d-1, and r is never half of d; a = d*q+r.
- Answer: quotient q, remainder r.
- Check: q*d+r equals a and 0 <= r < d.
- Wrong: (q-1, r+d) = remainder not smaller than the divisor; (q, d-r) = subtracted the wrong way; (q, none) = dropped the remainder.
### math.g04.m2.s3 — What the remainder means
- Ask: one of three kinds, chosen by code: need ("{a} people, vans hold {d}. How many vans?"), full ("{a} muffins, {d} in each box. How many full boxes?"), left ("{a} muffins, {d} in each box. How many muffins are left over?").
- Numbers: d 4..9, q 3..30, r 1..d-1; a = d*q+r; for left, q and r are different.
- Answer: need = q+1; full = q; left = r.
- Check: need: (answer-1)*d < a <= answer*d; full: answer*d <= a < (answer+1)*d; left: a - d*q = answer.
- Wrong: need -> q = left people behind; full -> q+1 = counted a part box; left -> q = gave the quotient; any -> a-d = subtracted once.
### math.g04.m3.s1 — Equal fractions
- Ask: "{n}/{d} = ?/{d*k}" Typed. Picture: two bars of equal length, the first shaded n of d.
- Numbers: d 2..8, n 1..d-1, k 2..6; d*k <= 24; n and k are different.
- Answer: n*k.
- Check: n*(d*k) equals d*(answer) (cross products).
- Wrong: n+(d*k-d) = added the same amount to top and bottom; n = copied the top; k, left out when n is 1 because it is then the right answer = gave the multiplier.
### math.g04.m3.s2 — Compare two fractions
- Ask: "Which sign fits: {a}/{b} __ {c}/{e}?" Choices <, >, =. Picture: two bars.
- Numbers: b and e are different, from {2,3,4,5,6,8,10,12}; numerators 1..den-1; about 1 in 5 pairs equal.
- Answer: sign of a*e - c*b.
- Check: convert both to the common denominator lcm(b,e) and compare tops.
- Wrong: the opposite sign (or > when equal) = compared only the tops or only the bottoms; = (or < when equal) = saw the same gap between top and bottom, or did not make the bottoms match.
### math.g04.m3.s3 — Add and subtract with the same bottom number
- Ask: "{a}/{d} {+|-} {b}/{d} = ?" Typed fraction; any equal fraction counts.
- Numbers: d 3..12; a,b 1..d-1; sum may pass 1 (mixed number accepted); subtraction needs a > b.
- Answer: (a±b)/d as an exact fraction.
- Check: count d-ths on an integer line: start a, step b, then divide by d; exact rational compare.
- Wrong: (a+b)/(2d), addition only = added the bottoms too; (a-b)/d for addition, left out unless a > b, or (a+b)/d for subtraction = used the wrong operation; (a±b) alone = dropped the bottom number. Choices are shown as counted, not in lowest terms.
### math.g04.m4.s1 — Acute, right or obtuse
- Ask: "What kind of angle is this?" Code draws it at a random turn. Choices acute, right, obtuse, straight.
- Numbers: acute 20..75, right 90, obtuse 105..160, straight 180 degrees.
- Answer: class from the degree used to draw.
- Check: recompute the angle from the two drawn ray vectors (dot product) and classify again.
- Wrong: obtuse (acute when the angle is obtuse) = mixed up the names; right (acute when the angle is right) = guessed without checking the corner; the name that is left = does not know the names yet. Acute and obtuse stay 15 degrees clear of a right angle.
### math.g04.m4.s2 — Find the missing angle
- Ask: "A right angle (or straight line) is split into {a}° and ?°" with a drawing. Typed.
- Numbers: whole T in {90,180}; a 10..T-10, a != T/2.
- Answer: T-a.
- Check: a+answer equals T.
- Wrong: (T==90?180:90)-a, left out when it is 0 or less = used the other total; T+a = added; 360-a = used a full turn.
### math.g04.m4.s3 — Change a bigger unit to a smaller one
- Ask: "{n} {big} = ? {small}". Adult form: a recipe, a delivery or a shift length.
- Numbers: pairs hour/minute 60, minute/second 60, meter/centimeter 100, kilometer/meter 1000, foot/inch 12, yard/foot 3, pound/ounce 16; n 2..12.
- Answer: n*factor.
- Check: answer/factor equals n and factor comes from one constant table with its own test.
- Wrong: n+factor = added; factor/n, only when it is whole = divided; n*100, or n*10 where factor is 100 = assumed every unit uses 100.
`;
