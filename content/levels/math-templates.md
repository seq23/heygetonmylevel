# Math templates (specification only)

Code makes and checks every number. No model writes or grades math. Use exact fractions, never floating point, for answers;
a second method (the Check line) must agree before a question is shown; any equal value counts as right; wrong choices come
from the named mistakes, are de-duplicated against the answer, and each records what it reveals. Typed answers are preferred.
Grades 1-4 show a picture or model drawn by code. Adults get adult settings (pay, shopping, repairs) with the same numbers.

### math.g01.m1.s1 — Add to 20
- Ask: child: "{name} has {a} shells and finds {b} more. How many now?" Adult: "There are {a} cups in the sink and {b} on the table. How many cups?" Typed. Picture: two rows of dots.
- Numbers: a 2..14, b 2..9; a+b is 20 or less. Redraw if two choices match.
- Answer: a+b.
- Check: start at a and count on 1 at a time, b times.
- Wrong: a+b-1 = counted the first number again; a+b+1 = counted one too many; the bigger take away the smaller = took away instead
### math.g01.m1.s2 — Subtract within 20
- Ask: child: "{a} birds sit on a wall. {b} fly away. How many are left?" Adult: "A pack has {a} batteries. You use {b}. How many are left?" Typed. Picture: a dots, b crossed out.
- Numbers: a 6..20, b 2..9; at least 1 is left. Redraw if two choices match.
- Answer: a-b.
- Check: start at b and count up to a.
- Wrong: a-b+1 = counted the starting number; a-b-1 = took away one too many; a+b = added instead
### math.g01.m1.s3 — Find the missing number
- Ask: "{a} + ? = {t}" or "? + {a} = {t}" Typed. Adult form: "You need {t} chairs and have {a}. How many more do you need?"
- Numbers: a 2..12, m 2..9 (the missing number); t = a+m and t is 20 or less. Redraw if two choices match.
- Answer: t-a.
- Check: try 0, 1, 2 and so on until a plus the try is t.
- Wrong: t+a = added the two numbers shown; t = copied the total; t-a+1 = counted the starting number
### math.g01.m2.s1 — How many tens and ones
- Ask: "How many tens and ones are in {n}?" Two typed boxes. Picture: rods of ten and single cubes. Adult form: "You have ${n} in ten-dollar bills and one-dollar bills, with as many tens as you can. How many of each?"
- Numbers: t 1..9, o 1..9, t is not o; n = 10*t+o. Redraw if two choices match.
- Answer: [t tens, o ones].
- Check: take 10 away from n until less than 10 is left; count the tens taken and what is left.
- Wrong: [o, t] = swapped the places; [t, n] = gave the whole number as ones; [t+o, 0] = added the digits
### math.g01.m2.s2 — Build a number from tens and ones
- Ask: "{t} tens and {o} ones make what number?" Typed. Picture: rods and cubes. Adult form: "{t} ten-dollar bills and {o} one-dollar bills. How many dollars?"
- Numbers: t 2..9, o 2..9, t is not o. Redraw if two choices match.
- Answer: 10*t+o.
- Check: count by tens t times, then by ones o times.
- Wrong: 10*o+t = swapped the places; t+o = added the digits; 100*t+o as heard, like 40 and 7 written 407 = wrote the tens and ones side by side
### math.g01.m2.s3 — Compare two numbers to 100
- Ask: "Which sign fits: {a} __ {b}?" Choices <, >, =. Picture: rods and cubes. Adult form: "One bag is ${a}. Another is ${b}. Which sign fits: {a} __ {b}?"
- Numbers: a 10..99, b 10..99; half the time the bigger number has the smaller ones digit; about 1 in 6 pairs are equal.
- Answer: the sign that makes it true.
- Check: compare the tens first, then the ones if the tens match.
- Wrong: the opposite sign (or > when equal) = turned the sign around or looked at the ones only; = (or < when equal) = did not compare
### math.g01.m3.s1 — Longer or shorter
- Ask: "Which is {longer|shorter}?" Code draws two bars, {x} {a} units long and {y} {b} units long, sometimes with the left ends not lined up. Choices: {x}, {y}, they are the same. Adult form uses a board and a shelf, or a rope and a cord, and its choices name those.
- Numbers: a 3..12, b 3..12; a is not b. Redraw if two choices match.
- Answer: longer: the bar with more units; shorter: the bar with fewer.
- Check: take one unit off both bars again and again; the bar that runs out first is shorter.
- Wrong: the other bar = mixed up longer and shorter, or looked only at one end; they are the same = did not line up the ends
### math.g01.m3.s2 — Measure with equal units
- Ask: "How many clips long is the {thing}?" Code draws the object above a row of equal clips that starts before it or runs past it. Typed. Adult form: "How many tiles long is the rug?"
- Numbers: n 3..12 (clips under the object), extra 2..4 (clips outside it).
- Answer: n.
- Check: end position take away start position, in clips.
- Wrong: n+extra = counted every clip in the row; n+1 = counted the edges, not the clips; n-1 = skipped the first clip
### math.g01.m3.s3 — How much longer
- Ask: child: "The red train is {a} blocks long. The green train is {b} blocks long. How much longer is the red train?" Adult: "One shelf is {a} feet long. The other is {b} feet. How much longer is the first?" Typed. Picture: two bars.
- Numbers: a 7..20, b 2..14; a is at least 2 more than b. Redraw if two choices match.
- Answer: a-b.
- Check: line up the bars and count the units that stick out.
- Wrong: a+b = added the lengths; a = gave the longer length; a-b+1 = counted one too many
### math.g01.m4.s1 — Name the shape
- Ask: "What is this shape?" Code draws a circle, triangle, square or rectangle at a random size and turn. Adult form: the same shape as a road sign, tile, door or clock. Choices: the four names.
- Numbers: size 2..9, turn 0..80 degrees; the long side of a rectangle is at least 1.5 times the short side, so it never looks square.
- Answer: the shape drawn.
- Check: work it out again from the drawing: no corners is a circle, 3 is a triangle, 4 with equal sides is a square, 4 with unequal sides is a rectangle.
- Wrong: square for rectangle = did not compare the side lengths, and since a square is also a rectangle, a square offers hexagon and never rectangle (others: triangle); a second shape = guessed from size or turn; a third shape = does not know the names yet
### math.g01.m4.s2 — Count sides and corners
- Ask: child: "How many {sides|corners} do {k} {shape}s have in all?" with the shapes drawn. Adult form: "{k} {shape} signs. How many corners in all?" Typed.
- Numbers: k 1..3; shape is triangle (3), square (4), rectangle (4) or hexagon (6).
- Answer: k times the number of sides.
- Check: walk round each drawn shape and add 1 at each corner.
- Wrong: one fewer = missed the last one; one more = counted the start twice; double = counted sides and corners together
### math.g01.m4.s3 — Time to the hour and half hour
- Ask: "What time does the clock show?" Code draws the hands. Choices are times. Adult form: "The bus comes at the time on this clock. What time is it?"
- Numbers: h 1..12, minutes 00 or 30. Redraw if two choices match.
- Answer: h:00 or h:30.
- Check: read it back from the hand angles: minute hand 0 or 180 degrees; hour hand angle divided by 30, whole part (0 is 12).
- Wrong: half past the next hour, or the next hour = read the hour hand as the number it is moving to; hour and minute hands swapped = read the long hand as the hour; :00 for :30 or :30 for :00 = did not look at the long hand

### math.g02.m1.s1 — Add two-digit numbers
- Ask: "{a} + {b} = ?" Typed. Picture: rods and cubes. Adult form: "Groceries are ${a} and gas is ${b}. How much together?"
- Numbers: a 12..79, b 11..79; a+b is 100 or less; about 2 in 3 need a new ten. Redraw if two choices match.
- Answer: a+b.
- Check: add the tens, add the ones, then join them.
- Wrong: the new ten dropped, or 10 too many when none is needed = regrouping slip; a+b+1 or a+b-1 = fact slip in the ones; the bigger take away the smaller = subtracted
### math.g02.m1.s2 — Subtract two-digit numbers
- Ask: "{a} - {b} = ?" Typed. Picture: rods and cubes. Adult form: "You have ${a} and spend ${b}. How much is left?"
- Numbers: a 31..99, b 12..79; a is at least 5 more than b; about 2 in 3 need a ten broken up. Redraw if two choices match.
- Answer: a-b.
- Check: count up from b: ones to the next ten, then tens, then ones.
- Wrong: smaller digit taken from bigger digit in each column (or 10 too few when no ten is broken) = did not break up a ten; a-b+10 = broke up a ten but did not cross it off; a+b = added
### math.g02.m1.s3 — One-step word problem within 100
- Ask: one of three kinds, chosen by code. join: "{name} had {a} stickers and got {b} more." left: "A box had {t} screws. {b} were used. How many are left?" start: "Some people were on a bus. {b} more got on. Now there are {t}. How many were on at first?" Typed.
- Numbers: a 12..60, b 11..39; t = a+b and t is 100 or less. Redraw if two choices match.
- Answer: join: a+b; left and start: t-b.
- Check: put the answer back in the story and see that the other number comes out.
- Wrong: the other operation = picked add or subtract from one word, not from the story; answer+10 or -10 = tens slip; b = gave a number from the story
### math.g02.m2.s1 — Read and build numbers to 1,000
- Ask: "{h} hundreds, {t} tens and {o} ones make what number?" Typed. Picture: squares of 100, rods, cubes. Adult form: "{h} hundred-dollar bills, {t} tens and {o} ones. How many dollars?"
- Numbers: h 1..9, t 0..9, o 1..9; about 1 in 3 has no tens. Redraw if two choices match.
- Answer: 100*h+10*t+o.
- Check: write h, t and o side by side as digits.
- Wrong: the zero left out, or an extra zero put in = place-value slip; tens and ones swapped = wrong place; h+t+o = added the digits
### math.g02.m2.s2 — Compare three-digit numbers
- Ask: "Which sign fits: {a} __ {b}?" Choices <, >, =. Adult form: "Rent at one place is ${a}. At another it is ${b}. Which sign fits: {a} __ {b}?"
- Numbers: a 100..999, b 100..999; half the pairs share the hundreds digit; about 1 in 8 pairs are equal.
- Answer: the sign that makes it true.
- Check: compare hundreds, then tens, then ones, and stop at the first place that differs.
- Wrong: the opposite sign (or > when equal) = turned the sign around or compared the last digits; = (or < when equal) = stopped after the first digit
### math.g02.m2.s3 — Count by 5s, 10s and 100s
- Ask: "What comes next: {s}, {s+k}, {s+2k}, ?" Typed. Adult form: "You save ${k} each week and have ${s} now. How much will you have after 3 weeks?"
- Numbers: k is 5, 10 or 100; s 5..600 and a multiple of 5; about half the 10s counts cross a hundred. Redraw if two choices match.
- Answer: s+3*k.
- Check: jump k at a time on a number line from s, 3 jumps.
- Wrong: last number + 1 = counted by ones; last number + the wrong jump (10 for 5, 100 for 10, 10 for 100) = used another count; last number again = did not move on
### math.g02.m3.s1 — Count a group of coins
- Ask: "How many cents: {q} quarters, {d} dimes, {n} nickels and {p} pennies?" with the coins drawn. Kinds with none are left out. Typed. Adult form: "You find these coins in a coat. How much is it?"
- Numbers: q 0..3, d 0..4, n 0..3, p 0..4; at least two kinds; total is under 200 cents. Redraw if two choices match.
- Answer: 25q+10d+5n+p cents.
- Check: lay the coins out from biggest to smallest and count on one coin at a time.
- Wrong: the number of coins = counted coins, not cents; dimes counted as 5 and nickels as 10 (or 5 more when they come out the same) = mixed up dimes and nickels by size; total-10 or -5 or -1 for one coin = skipped a coin
### math.g02.m3.s2 — Change from a dollar
- Ask: child: "A sticker costs {c} cents. You pay with 1 dollar. How much change?" Adult: "A stamp costs {c} cents. You pay with 1 dollar. How much change?" Typed in cents.
- Numbers: c 12..95; about half end in 5 or 0. Redraw if two choices match.
- Answer: 100-c cents.
- Check: count up from c to 100 with pennies, then dimes.
- Wrong: 110-c = did not cross off the ten after breaking it up; 100-c+1 = counted the first cent; c = gave the price
### math.g02.m3.s3 — Time to five minutes
- Ask: "What time does the clock show?" Code draws the hands. Typed as h:mm. Adult form: "The clock at work shows this. What time is it?"
- Numbers: h 1..12, m 5..55 in fives, never 30. Redraw if two choices match.
- Answer: h:mm.
- Check: read it back from the hand angles: minute angle divided by 6; hour angle divided by 30, whole part (0 is 12).
- Wrong: the number the long hand points to used as the minutes, like 3:04 for 3:20 = did not count by fives; the next hour = read the hour hand as the number it is moving to; hands swapped = read the long hand as the hour
### math.g02.m4.s1 — Measure with a ruler
- Ask: "How long is the {thing}?" Code draws it above a ruler; in half the drawings it does not start at 0. Typed, in inches or centimeters. Adult form uses a bolt, a shelf bracket or a tile.
- Numbers: s 0..5 (start mark), n 2..12 (length).
- Answer: n.
- Check: count the spaces between the start mark and the end mark.
- Wrong: the end mark when it starts past 0, or n+2 when it starts at 0 = read the number at the end only, or counted from the edge of the ruler; n+1 = counted the marks, not the spaces; n-1 = started counting at 1
### math.g02.m4.s2 — Read a bar graph
- Ask: "How many {people} picked {choice}?" Code draws four bars. The scale counts by {k}, and about half the bars end between two lines. Typed. Adult form: "How many calls came in on {day}?"
- Numbers: k is 2 (tops may be odd, halfway between lines) or 5; bars are 3 to 20 by 2s, 5 to 30 by 5s. Redraw if two choices match.
- Answer: the height of the named bar.
- Check: count grid lines up to the bar's top times k, plus half a step if it ends between lines.
- Wrong: the number of grid lines = counted lines, not the scale; the bar next to it = read the wrong bar; the next line up or down = read the nearest number, not the top
### math.g02.m4.s3 — How many more on a graph
- Ask: "How many more {children} picked {x} than {y}?" from a bar graph drawn by code. Typed. Adult form: "How many more calls came in on {x} than on {y}?"
- Numbers: a 6..20 (taller bar), b 2..15 (shorter bar); a is at least 2 more than b. Redraw if two choices match.
- Answer: a-b.
- Check: count the steps from the top of the short bar to the top of the tall bar.
- Wrong: a+b = added the bars; a = read the taller bar only; a-b+1 = counted the starting step

### math.g03.m1.s1 — Multiplication as equal groups
- Ask: "{g} bags have {e} oranges each. How many oranges?" Typed. Picture: g circles with e dots. Adult form: "{g} shelves hold {e} paint cans each. How many cans?"
- Numbers: g 2..6 (groups), e 2..9 (in each group); g is not e. Redraw if two choices match.
- Answer: g*e.
- Check: count every dot in the drawing.
- Wrong: g+e = added the two numbers; g*e-e = missed one group; g*e+1 = counting slip
### math.g03.m1.s2 — Multiplication facts to 10 by 10
- Ask: "{a} x {b} = ?" Typed. Adult form: the same fact, or "{a} hours at ${b} an hour. How much?" with b shown as 10 or more only when b is 10.
- Numbers: a 2..10, b 2..10. Redraw if two choices match.
- Answer: a*b.
- Check: b added a times.
- Wrong: a*(b+1) = one group too many; a*(b-1) = one group too few; a+b = added
### math.g03.m1.s3 — Multiplication word problem
- Ask: one of two kinds, chosen by code. groups: "{name} reads {b} pages a day for {a} days. How many pages?" rows: "A garden has {a} rows of {b} plants. How many plants?" Typed. Adult: "A pack has {b} light bulbs. You buy {a} packs. How many bulbs?" and "A lot has {a} rows of {b} parking spaces."
- Numbers: a 3..9, b 3..10; a is not b. Redraw if two choices match.
- Answer: a*b.
- Check: b added a times.
- Wrong: a+b = added the numbers in the story; a*b-b = stopped one group early; a*b+a = one extra in each group
### math.g03.m2.s1 — Share into equal groups
- Ask: "Share {t} grapes equally among {g} children. How many does each child get?" Typed. Picture: dots and g plates. Adult form: "Split {t} tiles into {g} equal stacks. How many in each stack?"
- Numbers: g 2..9 (groups), e 2..10 (in each group); t = g*e; g is not e. Redraw if two choices match.
- Answer: t divided by g.
- Check: hand out one to each group, round after round, and count the rounds.
- Wrong: t-g = subtracted; g = gave the number of groups; e+1 = lost count of the rounds
### math.g03.m2.s2 — Use a multiplication fact to divide
- Ask: "{d} x ? = {t}, so {t} ÷ {d} = ?" Typed.
- Numbers: d 2..10, q 2..10; t = d*q. Redraw if two choices match.
- Answer: q.
- Check: q added d times gives t.
- Wrong: q-1 = one group too few in the fact; q+1 = one group too many in the fact; t-d = subtracted
### math.g03.m2.s3 — Division word problem
- Ask: one of two kinds, chosen by code. each: "{t} players make {g} equal teams. How many on each team?" groups: "{t} eggs go into boxes of {g}. How many boxes?" Typed. Adult: "You drive {t} miles in {g} days, the same each day. How many miles a day?" and "{t} chairs, {g} to a table. How many tables?"
- Numbers: g 3..9, e 3..10; t = g*e; g is not e. Redraw if two choices match.
- Answer: t divided by g.
- Check: take g away from t until nothing is left and count how many times.
- Wrong: t-g = subtracted; t+g = added; e-1 = stopped one group early
### math.g03.m3.s1 — Name a fraction of a shape
- Ask: "What fraction is shaded?" Code draws a bar or circle cut into {d} equal parts with {n} shaded. Typed fraction; any equal fraction counts. Adult form: "A pan is cut into {d} equal pieces. {n} are gone. What fraction is gone?"
- Numbers: d 3..10 (parts), n 1..9 (shaded, fewer than d). Redraw if two choices match.
- Answer: n/d. Choices are shown as counted, not in lowest terms.
- Check: that fraction of the d parts gives back n parts.
- Wrong: n/(d-n) = compared shaded to not shaded; (d-n)/d = named the part not shaded; d/n = turned the fraction over
### math.g03.m3.s2 — Fraction on a number line
- Ask: "What fraction is the dot on?" Code draws 0 to 1 cut into {d} equal spaces, with a dot at mark {n}. Typed fraction; any equal fraction counts. Adult form: the same line as a fuel gauge or a measuring cup.
- Numbers: d 3..10, n 1..9, n less than d. Redraw if two choices match.
- Answer: n/d. Choices are shown as counted, not in lowest terms.
- Check: that many jumps of 1/d from 0 land on the dot, and the rest of the jumps land on 1.
- Wrong: n/(d+1) = counted the marks, not the spaces; (n+1)/d = counted 0 as the first jump; (d-n)/d = counted from the wrong end
### math.g03.m3.s3 — Compare fractions with the same bottom number
- Ask: "Which sign fits: {a}/{d} __ {b}/{d}?" Choices <, >, =. Picture: two bars. Adult form: "One tank is {a}/{d} full. Another is {b}/{d} full. Which sign fits?"
- Numbers: d 3..12, a 1..11, b 1..11; a and b less than d; about 1 in 8 pairs are equal. Redraw if two choices match.
- Answer: the sign of a compared with b.
- Check: count the shaded parts left over after pairing them one to one.
- Wrong: the opposite sign (or > when equal) = turned the sign around; = (or < when equal) = thought the same bottom number means the same size
### math.g03.m4.s1 — Find an area
- Ask: "The rectangle is {l} by {w}. How many square units cover it?" Typed. Code draws the grid, or only the side lengths. Adult form: "A floor is {l} feet by {w} feet. How many square feet of tile?"
- Numbers: l 3..10, w 2..9; l is not w. Redraw if two choices match.
- Answer: l*w square units.
- Check: count the squares row by row.
- Wrong: 2*(l+w) = found the distance around; l+w = added two sides; l*w-l = missed one row
### math.g03.m4.s2 — Find a perimeter
- Ask: "A rectangle is {l} by {w}. How far is it all the way around?" Typed. Code draws it with only two sides labelled. Adult form: "A garden is {l} feet by {w} feet. How many feet of fence go around it?"
- Numbers: l 4..20, w 2..12; l is not w. Redraw if two choices match.
- Answer: 2*(l+w).
- Check: walk the four sides and add each one.
- Wrong: l+w = added only the sides with labels; l*w = found the area; 2*l+w = missed one side
### math.g03.m4.s3 — Area or perimeter?
- Ask: one job chosen by code: cover jobs (paint a wall, lay carpet, plant grass) or around jobs (fence, edging, rope). "A {thing} is {l} feet by {w} feet. How much {material} do you need?" Typed number; then choose feet or square feet.
- Numbers: l 5..12, w 3..10; l is not w. Redraw if two choices match.
- Answer: cover: l*w square feet; around: 2*(l+w) feet.
- Check: cover: count squares row by row; around: add the four sides.
- Wrong: the other measure with its own unit = chose area for perimeter or the reverse; the right number with the wrong unit = mixed up feet and square feet; l+w with the right unit = added two sides

### math.g04.m1.s1 — Multiply up to 4 digits by 1 digit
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

### math.g05.m1.s1 — Compare decimals
- Ask: "Which sign fits: {a} __ {b}?" Choices <, >, =. Adult form: "One bolt is {a} inches wide. Another is {b} inches wide. Which sign fits: {a} __ {b}?"
- Numbers: both numbers are under 10 with 1 to 3 decimal places and share the whole number; most pairs have different lengths; about 1 in 8 pairs are equal, like 0.5 and 0.50. Redraw if two choices match.
- Answer: the sign that makes it true.
- Check: write zeros so both have 3 places, then compare digit by digit from the left.
- Wrong: the opposite sign (or > when equal) = thought more digits means a bigger number, or turned the sign around; = (or < when equal) = stopped after the first digits that match
### math.g05.m1.s2 — Add and subtract decimals
- Ask: "{a} {+|-} {b} = ?" Typed. The two numbers have different numbers of decimal places. Adult form: "A receipt shows {x} and {y}. What is the total?" or "You have {x} and spend {y}. How much is left?" in dollars and cents.
- Numbers: a 5..60 with 1 decimal place; b is 1.01 to 9.99 with 2 decimal places; a is bigger than b. Redraw if two choices match.
- Answer: the exact sum or difference, as a decimal; the adult form in dollars and cents.
- Check: change both to hundredths, work with whole numbers, change back.
- Wrong: digits lined up on the right, not on the decimal point = place-value slip; the other operation = misread the sign; off by 1 whole = forgot to carry or borrow
### math.g05.m1.s3 — Multiply a decimal by a whole number
- Ask: "{a} x {n} = ?" Typed. Adult form: "Gas is ${a} a gallon. How much for {n} gallons?" Child: "One juice box is ${a}. How much for {n}?"
- Numbers: a is 1.15 to 4.95 with 2 decimal places, n 3..9. Redraw if two choices match.
- Answer: a*n, in dollars and cents.
- Check: a added n times, in cents.
- Wrong: decimal point one place too far right = put the point in the wrong place; whole part times n with the cents left alone = multiplied only the dollars; a+n = added
### math.g05.m2.s1 — Find a common denominator
- Ask: "What is the smallest bottom number that works for both {a}/{b} and {c}/{e}?" Typed. Adult form: "A recipe uses {a}/{b} cup and {c}/{e} cup. What is the smallest bottom number for both?"
- Numbers: b and e from {2,3,4,5,6,8,10,12}, not equal; tops 1..bottom-1. Redraw if two choices match.
- Answer: the least common multiple of b and e.
- Check: list multiples of the bigger bottom number and stop at the first one the smaller bottom number divides.
- Wrong: b+e = added the bottom numbers; b*e, or twice the answer when b*e is right = a common one, but not the smallest; the bigger of b and e, or the greatest common factor when that is right = did not check that both divide it
### math.g05.m2.s2 — Add fractions with different denominators
- Ask: "{a}/{b} + {c}/{e} = ?" Typed fraction or mixed number; any equal fraction counts. Adult form: "You sand for {a}/{b} hour and paint for {c}/{e} hour. How long in all?"
- Numbers: b and e from {2,3,4,5,6,8,10,12}, not equal; fractions in lowest terms, less than 1. Redraw if two choices match.
- Answer: (a*e+c*b)/(b*e), exact; choices over 1 are shown as mixed numbers.
- Check: change both to the least common denominator and count the parts.
- Wrong: (a+c)/(b+e) = added tops and bottoms; (a+c)/lcm = changed the bottoms but not the tops; (a+c)/(b*e) = multiplied the bottoms only
### math.g05.m2.s3 — Subtract fractions with different denominators
- Ask: "{a}/{b} - {c}/{e} = ?" Typed; any equal fraction counts. About 1 in 3 start from a mixed number. Adult form: "A board is {x} feet long. You cut off {c}/{e} foot. How much is left?"
- Numbers: b and e from {2,3,4,5,6,8,10,12}, not equal; w 0..3 whole feet in front of a/b; the first number is bigger. Redraw if two choices match.
- Answer: the exact difference; choices over 1 are shown as mixed numbers.
- Check: answer + second fraction gives the first number.
- Wrong: tops subtracted over bottoms subtracted (tops over the common denominator if that cannot be done) = subtracted straight across; the sum = added instead; the answer plus one part of the common denominator = slip changing a top
### math.g05.m3.s1 — Fraction of a whole number
- Ask: child: "{n}/{d} of the {t} players are new. How many are new?" Adult: "You have worked {n}/{d} of your {t} hours for the month. How many hours is that?" Typed.
- Numbers: d 3..8, n 2..7 (less than d), k 3..12; t = d*k. Redraw if two choices match.
- Answer: t*n/d.
- Check: split t into d equal groups and add up n of them.
- Wrong: t/d = found one part only; t-n*k = found the part left over; t/n when whole, or t-n = used the top number to divide or subtract
### math.g05.m3.s2 — Multiply two fractions
- Ask: "{a}/{b} x {c}/{e} = ?" Typed; any equal fraction counts. Picture: a square cut both ways. Adult form: "A recipe needs {a}/{b} cup of rice. You make {c}/{e} of it. How much rice?"
- Numbers: b 2..8, e 2..6; tops 1..bottom-1; lowest terms. Redraw if two choices match.
- Answer: (a*c)/(b*e).
- Check: cut a square into b by e small boxes; count the a by c boxes that are shaded both ways.
- Wrong: a*e/(b*c) = turned the second fraction over (divided); (a+c)/(b+e) = added across; a/b + c/e = added the fractions
### math.g05.m3.s3 — Will the product be bigger or smaller?
- Ask: "Without working it out: is {n} x {f} bigger than, smaller than, or equal to {n}?" Choices: bigger, smaller, equal. Adult form: "A shift pays ${n}. Today it pays {f} times that. Is it more, less or the same?" with the same choices.
- Numbers: n 6..90; f is a fraction below 1, a fraction above 1, or a form of 1 like 4/4 (about 1 in 6).
- Answer: compare f with 1.
- Check: work out n*f exactly and compare it with n.
- Wrong: bigger for smaller, smaller for bigger or equal = thinks multiplying always makes more, or compared the wrong way; equal (or bigger when equal) = did not compare the top with the bottom
### math.g05.m4.s1 — Volume of a box
- Ask: "A box is {l} by {w} by {h} units. How many unit cubes fill it?" Typed. Adult form: "A raised garden bed is {l} feet by {w} feet by {h} feet. How many cubic feet of soil fill it?"
- Numbers: l 3..10, w 2..6, h 2..5 (garden beds use h 1 to 3). Redraw if two choices match.
- Answer: l*w*h cubic units.
- Check: count the cubes in one layer, then add h layers.
- Wrong: l*w = found one layer only; l+w+h = added the sides; 2*(l*w+l*h+w*h) = found the outside area
### math.g05.m4.s2 — Read and plot points
- Ask: one of two kinds, chosen by code. read: a dot is drawn; "What are its coordinates?" plot: "Start at (0, 0). Go right {x} and up {y}. Where are you?" Typed (x, y). Adult form: a street map with numbered blocks.
- Numbers: x 0..10, y 0..10; x is not y. Redraw if two choices match.
- Answer: (x, y).
- Check: count grid lines from the dot to each axis.
- Wrong: (y, x) = swapped across and up; (x+1, y) = counted the lines, starting at 1; (x, 0), or (0, y) when y is 0 = gave one direction only
### math.g05.m4.s3 — Read a line graph
- Ask: "How much did it change from {t1} to {t2}?" or "Between which two times did it rise the most?" Code draws five points joined by lines. Adult form: water in a tank, miles driven or a phone battery. Typed, or choices of times.
- Numbers: five readings, each an even number from 10 to 90; the biggest rise is at least 4 more than the next; the change asked about is not 0. Redraw if two choices match.
- Answer: change: the difference of the two readings; most: the pair with the biggest rise.
- Check: change: add up the steps between the two times; most: sort the rises and take the top one.
- Wrong: the later reading alone (change), or a pair with a smaller rise (most) = read a height, not a change; the two readings added (change), or the biggest fall (most) = went the wrong way; the first step only or 2 too many (change), or the second biggest rise (most) = did not check every step

### math.g06.m1.s1 — Write a ratio
- Ask: "There are {a} {x} and {b} {y}. What is the ratio of {x} to {y}, in lowest terms?" About 1 in 3 ask for {x} to the total. Typed as a:b. Adult form: "A cleaner mixes {a} cups of vinegar with {b} cups of water."
- Numbers: p 1..7, q 2..9, k 2..5; a = p*k, b = q*k; p and q share no factor and are not equal. Redraw if two choices match.
- Answer: p:q (or p:p+q for the total), in lowest terms.
- Check: p and q multiplied by the same number give back the counts, and nothing bigger than 1 divides both.
- Wrong: the ratio turned round = wrong order; part to part when the total was asked, or part to total when it was not = compared with the wrong amount; the second number one too big = slip when making it smaller
### math.g06.m1.s2 — Find equal ratios
- Ask: "{p}:{q} = ?:{q*k}" Typed. Adult form: "Mix {p} cups of rice with {q} cups of water. How much rice goes with {q*k} cups of water?"
- Numbers: p 1..8, q 2..9, k 2..6; p is less than q. Redraw if two choices match.
- Answer: p*k.
- Check: cross products match: answer*q = p*(q*k).
- Wrong: p+(q*k-q) = added the same amount to both sides; k = gave the multiplier; p = left the first number alone
### math.g06.m1.s3 — Use a unit rate
- Ask: child: "A machine fills {t} bottles in {n} minutes. How many in {m} minutes at the same rate?" Adult: "{n} pounds of fish cost ${t}. How many dollars do {m} pounds cost at the same price?" Typed.
- Numbers: n 2..6, m 3..10 (not n and not a multiple of n), rate 3..12 (bottles a minute, or dollars a pound). Redraw if two choices match.
- Answer: rate*m.
- Check: scale by m/n: t*m/n.
- Wrong: t+(m-n) = added the difference; the rate alone = stopped one step early; t*m = did not divide first
### math.g06.m2.s1 — Change between percents, decimals and fractions
- Ask: one of three kinds, chosen by code: percent to decimal, decimal to percent, percent to fraction. "Write {p}% as a decimal." Typed. Adult form: "A pay stub takes out {p}% for retirement. Write {p}% as a decimal."
- Numbers: p 2..175; about 1 in 4 are under 10 and about 1 in 6 are over 100; fractions use p under 100. Redraw if two choices match.
- Answer: p/100, or 100 times the decimal.
- Check: answer times 100 (or divided by 100) gives back the number shown.
- Wrong: decimal point one place off, like 7% = 0.7 = moved one place, not two; number unchanged with the sign dropped or added = did not change its size; point moved the wrong way or one place too far = moved the wrong way
### math.g06.m2.s2 — Percent of a number
- Ask: child: "{p}% of the {t} seats are full. How many are full?" Adult: "A ${t} bill has a {p}% service charge. How much is the charge?" Typed.
- Numbers: p is a multiple of 5 from 5 to 95; t 20..400 and a multiple of 20. Redraw if two choices match.
- Answer: t*p/100.
- Check: find 10% and 5% of t and build p from them.
- Wrong: t-p = took the percent away as a number; t/p, or t*p/10 when that is not whole = divided by the percent or lost a place; t-answer = gave the other part
### math.g06.m2.s3 — Find the whole from a part and a percent
- Ask: child: "{a} students chose to walk. That is {p}% of all the students. How many students are there in all?" Adult: "You have saved ${a}. That is {p}% of your goal. What is the goal, in dollars?" Typed.
- Numbers: p from {5,10,20,25,30,40,50,60,75,80}; whole 20..400 and a multiple of 20. Redraw if two choices match.
- Answer: a*100/p.
- Check: p% of the answer gives back a.
- Wrong: p% of a, or 10 times the answer when that is not a whole number = found a percent of the part, or moved the decimal point one place; a+p = added the percent as a number; a*2, or a*10 when p is 50 = guessed a multiplier
### math.g06.m3.s1 — Negative numbers on a number line
- Ask: "What number is the dot on?" Code draws a line that counts by {s}, with 0 marked and a dot {n} marks from it. Typed. Adult form: the same line standing up as a thermometer.
- Numbers: s from {1,2,5}, n 1..8 marks, left of 0 three times in 4. Redraw if two choices match.
- Answer: -n*s to the left, n*s to the right.
- Check: add s back n times from the dot to land on 0.
- Wrong: the same distance on the other side of 0 = missed which side; n marks counted as ones (or one mark too far when s is 1) = did not use the scale; one mark closer to 0 = counted 0 as a mark
### math.g06.m3.s2 — Compare and order negative numbers
- Ask: "Put these in order, least first: {three numbers}" Choices are four orders. Adult form: "Three mornings were {a}, {b} and {c} degrees. Put them in order, coldest first."
- Numbers: each number is from -20 to 15; at least two are negative; no two are the same distance from 0. Redraw if two choices match.
- Answer: sorted from least to greatest.
- Check: each number is left of the next one: next minus this is above 0.
- Wrong: sorted by distance from 0 = ignored the minus signs; greatest first = went the wrong way; negatives in the wrong order before the rest = thought -9 is more than -4
### math.g06.m3.s3 — Distance between two numbers
- Ask: "How far apart are {a} and {b} on the number line?" Typed. Adult form: "It was {a} degrees at 6 a.m. and {b} degrees at noon. How many degrees did it rise?"
- Numbers: a -20..-1, b -15..20; b is more than a and not 0. Redraw if two choices match.
- Answer: b-a.
- Check: count steps of 1 from a up to b.
- Wrong: difference of the sizes without the signs = ignored the minus sign; the sum of the sizes when both are negative, or one more than the answer when they are not = added when both are on the same side, or counted the start; b alone without its sign = measured from 0
### math.g06.m4.s1 — Write an expression from words
- Ask: "Which expression says: {words}?" Four choices. Adult form: "Parking costs ${b} to enter plus ${m} an hour. Which expression gives the cost of n hours?"
- Numbers: m 2..9, b 2..20; m is not b; four word patterns, chosen by code. Redraw if two choices match.
- Answer: the expression that matches the words.
- Check: put 10 in for the letter and follow the words one step at a time; both give the same number.
- Wrong: the two numbers in each other's places = matched numbers to the wrong job; order turned round or a bracket missed = followed the words left to right; multiply and add mixed up = added where the words say times
### math.g06.m4.s2 — Find the value of an expression
- Ask: "Find {m}x + {b} when x = {x}." or "Find {m}(x - {b}) when x = {x}." Typed. Adult form: "Parking costs ${m} an hour plus ${b} to enter: {m}x + {b}. How much for x = {x} hours?"
- Numbers: m 2..9, x 2..12, b 1..15; in the second form x is more than b. Redraw if two choices match.
- Answer: the value.
- Check: repeat the bracket or x m times by adding, then finish.
- Wrong: digits side by side, like 3x as 35 when x = 5 = read 3x as a two-digit number; m+x+b or m+x-b = added where it should multiply; the order of steps ignored = did the wrong step first
### math.g06.m4.s3 — Solve a one-step equation
- Ask: one of four kinds, chosen by code: x + b = c, x - b = c, m x = c, x/m = c. "Solve: {equation}" Typed. Adult form: "After a ${b} coupon the bill was ${c}. What was it before?"
- Numbers: x 6..40, b 2..25, m 2..9; answers are whole numbers above 0. Redraw if two choices match.
- Answer: undo the operation on both sides.
- Check: put the answer back in the equation and both sides match.
- Wrong: did the same operation again instead of undoing it = did not use the opposite; c = gave the number on the right; one off = fact slip

### math.g07.m1.s1 — Are two ratios proportional?
- Ask: "Which ratio makes a proportion with {a}:{b}?" Four choices. Adult form: "One mix has {a} cups of plaster and {b} cups of sand. Which mix of plaster to sand has the same strength?"
- Numbers: p 1..9, q 2..12, not equal; a:b and the right choice c:d are p:q times two different multipliers from 2 to 8. Redraw if two choices match.
- Answer: c:d, the one choice whose cross products match a:b.
- Check: divide every choice out to lowest terms; only the key gives the same ratio as a:b.
- Wrong: c:(b + c - a) = added the same amount to both numbers; d:c = turned the ratio around; c:(d changed by 1 to 3) = did not check both numbers
### math.g07.m1.s2 — Solve a proportion
- Ask: "Solve: {a}/{b} = x/{d}" Typed. Adult form: "{a} gallons of paint cover {b} rooms. How many gallons cover {d} rooms?"
- Numbers: p 1..9, q 2..9, j 1..5, k 2..9; a = p*j, b = q*j, d = q*k; j is not k. Redraw if two choices match.
- Answer: p*k.
- Check: cross products match: a*d = b*x.
- Wrong: a+(d-b) = added the same amount; b*d/a when whole, or d-a = turned a ratio over or subtracted; k = gave the multiplier only
### math.g07.m1.s3 — Use a scale
- Ask: "On a map, 1 inch means {s} miles. Two towns are {m} inches apart on the map. How far apart are they really?" About 1 in 3 go the other way: from real miles to map inches. Adult form: a floor plan where 1 inch means {s} feet.
- Numbers: s 4..20; map inches from 1.5 to 9 in halves; the real distance is a whole number. Redraw if two choices match.
- Answer: inches times s, or miles divided by s.
- Check: add s once for each whole inch, and half of s for a half inch.
- Wrong: inches + s, or the real distance less s = added or subtracted the scale; used only the whole inches, or 1 too many = dropped or rounded the half; the scale and the inches subtracted, or miles times s = used the wrong operation
### math.g07.m2.s1 — Percent increase or decrease
- Ask: "A number goes from {old} to {new}. What is the percent change?" Typed, with the word increase or decrease. Adult form: "Rent goes from ${old} to ${new}. What is the percent change?"
- Numbers: old 40..900 and a multiple of 20; the change is 5 to 60 percent in fives, up or down. Redraw if two choices match.
- Answer: |new-old|/old times 100, and the direction.
- Check: old times (100 plus or minus the answer)/100 gives new.
- Wrong: right percent, wrong direction = subtracted the wrong way; the change in units read as a percent = did not divide; the change divided by the new number, or 10 too high when that is not whole = compared with the wrong amount
### math.g07.m2.s2 — Price after a discount and tax
- Ask: "A ${p} pair of shoes is {d}% off. Sales tax is {t}%. What do you pay?" Typed in dollars and cents. Adult form: the same with a tool, coat or phone.
- Numbers: p 20..300 and a multiple of 20; discount from {10,20,25,30,40,50}; tax from {4,5,6,8,10}.
- Answer: p*(1-d/100)*(1+t/100).
- Check: work out the discount in cents and take it off, then work out the tax in cents and add it.
- Wrong: discounted price with no tax = forgot the tax; tax worked out on the full price, the same as taking off d minus t percent = mixed the two percents; the amount off alone (or the full price with tax when it is 50% off) = answered a different question
### math.g07.m2.s3 — Simple interest
- Ask: "You save ${p} at {r}% simple interest a year. How much interest do you earn in {t} years, in dollars?" Typed. Adult form: "You borrow ${p} at {r}% simple interest a year for {t} years. How much interest do you pay, in dollars?"
- Numbers: p 200..5000 in hundreds, rate 2..9, t 2..6.
- Answer: p*rate*t/100.
- Check: find one year's interest, then add it t times.
- Wrong: one year only = left out the time; p plus the interest = gave the total, not the interest; 10 times the answer = moved the decimal point one place, not two
### math.g07.m3.s1 — Add and subtract signed numbers
- Ask: "{a} {+|-} ({b}) = ?" Typed. At least one number is negative. Adult form: "Your account is at {a} dollars. You put in or take out {b}. What is it now?"
- Numbers: a -20..20, b -15..15; neither is 0. Redraw if two choices match.
- Answer: the exact sum or difference.
- Check: start at a on the number line and take |b| steps the right way.
- Wrong: sign dropped or added = right size, wrong side of 0; the opposite operation = mixed up adding and subtracting a negative; sizes added or subtracted with no signs, or 1 step off when that is already a choice = ignored the signs, or miscounted
### math.g07.m3.s2 — Multiply and divide signed numbers
- Ask: "{a} × {b} = ?" or "{c} ÷ {a} = ?" Typed. At least one number is negative. Adult form: "A freezer drops {a} degrees each hour. What is the change after {b} hours?"
- Numbers: a and b each have a size from 2 to 12. Redraw if two choices match.
- Answer: the product or quotient; same signs give a positive, different signs a negative.
- Check: multiply: add b groups by hand and count the minus signs; divide: answer times the divisor gives the start number.
- Wrong: right size, wrong sign = sign rule slip; numbers added or subtracted = wrong operation; one group off, with the right sign = fact slip
### math.g07.m3.s3 — Order of operations with signs
- Ask: one of three forms, chosen by code: a + b × (c), (a - b) × c, a - b^2. "Find the value: {expression}" Typed. Adult wording is the same.
- Numbers: a -12..12, b 2..9, c -9..9; no number is 0 and c is not 1 or -1; at least one is negative. Redraw if two choices match.
- Answer: the value, with brackets first, then powers, then × and ÷, then + and -.
- Check: work out each part alone, then join the parts.
- Wrong: worked left to right, or skipped the bracket = wrong order; a sign lost in the times or power step = sign slip; right size, wrong sign = sign slip at the end
### math.g07.m4.s1 — Chance of an event
- Ask: "A bag has {a} red, {b} blue and {c} green tiles. You take one without looking. What is the chance it is {color}?" About 1 in 4 ask for "not {color}". Typed fraction; any equal fraction counts. Adult form: a raffle with {a} of your tickets out of the total.
- Numbers: a 1..8, b 1..8, c 1..8. Redraw if two choices match.
- Answer: the count asked for over the total.
- Check: list every tile and count the ones that fit.
- Wrong: that color over the other colors = compared part with part; 1 over 3 (or 2 over 3 for "not") = thought every color is as likely; the chance of the opposite = answered the other question
### math.g07.m4.s2 — Circumference of a circle
- Ask: "A circle has a {radius|diameter} of {n} cm. What is the distance around it? Use 3.14 for pi." Typed. Adult form: "A round table is {n} inches across. How much trim goes around it?"
- Numbers: n 3..40; diameters are 10 or more.
- Answer: 3.14 times the diameter (twice the radius), as a decimal.
- Check: divide the answer by 3.14 to get back the diameter.
- Wrong: 3.14*r when given the radius, or 3.14*2*d when given the diameter = mixed up radius and diameter; the area = used the area rule; the number times 3, or 6, with no decimals = dropped the .14
### math.g07.m4.s3 — Area of a circle
- Ask: "A circle has a {radius|diameter} of {n} cm. What is its area? Use 3.14 for pi." Typed. Adult form: "A round patio is {n} feet across. How many square feet is it?"
- Numbers: the radius is 3 to 20; about half the time the diameter is given instead.
- Answer: 3.14*r*r, as a decimal.
- Check: divide the answer by 3.14, then by r, to get back r.
- Wrong: 3.14*2*r = used the circumference rule; 3.14 times the diameter squared = used the diameter as the radius; r*r with no pi = left out pi

### math.g08.m1.s1 — Slope from two points
- Ask: "What is the slope of the line through ({x1}, {y1}) and ({x2}, {y2})?" Typed; any equal fraction counts. Adult form: "A rain barrel holds {y1} gallons at hour {x1} and {y2} gallons at hour {x2}. How fast is it changing, in gallons an hour?" when the numbers are 0 or more.
- Numbers: x1 -6..6, y1 -9..9; the run is 1 to 6 and the rise is -9 to 9, not 0. Redraw if two choices match.
- Answer: (y2-y1)/(x2-x1).
- Check: start at the first point, go over by the run and up by slope times run; you land on the second point.
- Wrong: run over rise = turned the fraction over; right size, wrong sign = subtracted in a different order on top and bottom; (y1+y2)/(x1+x2), or rise plus 1 over run = added instead of subtracting, or miscounted the rise
### math.g08.m1.s2 — Where a line crosses the y axis
- Ask: "Where does this line meet the y axis: {line}?" The line is written y = mx + b or ax + by = c. Typed as a point. Adult form: "A job costs ${b} to start plus ${m} an hour: y = {m}x + {b}. At what point does its graph meet the y axis?"
- Numbers: b -9..9, not 0; the slope is -6 to 6, not 0; in the second form b is multiplied by 2 to 5. Redraw if two choices match.
- Answer: (0, b): set x = 0 and find y.
- Check: put the point back in the line; both sides match.
- Wrong: (b, 0) = put the numbers in the wrong places; (0, m), or (0, c) in the second form = took the wrong number from the line; (0, -b) = sign slip
### math.g08.m1.s3 — Write the equation of a line
- Ask: "A line has slope {m} and goes through ({x}, {y}). What is its equation?" or "A line goes through ({x}, {y}) and ({x2}, {y2})." Four choices. Adult form: "A class costs ${m} a visit plus a one-time fee. After {x} visits you have paid ${y}. Which equation gives the total y after x visits?"
- Numbers: m -5..5, not 0; b -9..9, not 0; x 1..5. Redraw if two choices match.
- Answer: y = mx + b with b = y - m*x.
- Check: both sides match at the point given and one step further along.
- Wrong: used y as b = took the point's height as the crossing; m and b in each other's places = mixed up slope and crossing; b with the wrong sign = sign slip finding b
### math.g08.m2.s1 — Solve a system by substitution
- Ask: "Solve: y = {m}x + {b} and {a}x + {c}y = {e}" Typed (x, y). No separate adult form.
- Numbers: x -5..6, y -9..12; m, a and c are small whole numbers from -4 to 5, not 0. Redraw if two choices match.
- Answer: (x, y).
- Check: put the answer in both equations; both are true.
- Wrong: (y, x) = right numbers, wrong places; x right but y with b left out = forgot to add b; x with the wrong sign, and the y that goes with it = sign slip moving a term
### math.g08.m2.s2 — Solve a system by adding or subtracting
- Ask: "Solve: {a}x + {b}y = {e} and {c}x + {d}y = {f}" Typed (x, y). Half the time one letter drops out right away; half the time one line must be multiplied first. Adult form: "{a} coffees and {b} teas cost ${e}. {c} coffees and {d} teas cost ${f}. Find the price of each."
- Numbers: x -6..8, y -6..8, neither 0; the numbers in front are from -5 to 6. Redraw if two choices match.
- Answer: (x, y).
- Check: solve again with cross multiplying (determinants) and compare.
- Wrong: (y, x) = right numbers, wrong places; y with the wrong sign = subtracted one term but not the other; x worked out by adding when it should subtract, or 1 off = combined the lines the wrong way
### math.g08.m2.s3 — Set up a system from a situation
- Ask: "{n} tickets were sold for ${t}. Adult tickets cost ${a} and child tickets cost ${c}. Which system fits, with x adult and y child tickets?" Four choices. Adult form: "You worked {n} hours at two jobs that pay ${a} and ${c} an hour and earned ${t}."
- Numbers: a 8..20, c 3..12 (less than a), x 3..30, y 3..30. Redraw if two choices match.
- Answer: x + y = n and ax + cy = t.
- Check: the real counts make both lines true.
- Wrong: n and t in each other's places = matched totals to the wrong line; prices in each other's places = matched prices to the wrong letter; one line with prices added, (a+c) = put the two prices on one letter
### math.g08.m3.s1 — Multiply and divide powers
- Ask: "Write as one power: {b}^{m} × {b}^{n}", or ÷, or ({b}^{m})^{n}. Typed or four choices. No separate adult form.
- Numbers: b 2..9, m 3..9, n 2..6; in the ÷ form m is more than n. Redraw if two choices match.
- Answer: same base; add the powers for ×, subtract for ÷, multiply for a power of a power.
- Check: write out every factor and count them.
- Wrong: did the other thing with the powers = used the wrong rule; changed the base too = multiplied or divided the bases; one off = counted a factor twice or missed one
### math.g08.m3.s2 — Zero and negative exponents
- Ask: "Find the value: {b}^{e}" or "{k} × {b}^{e}" with e zero or negative. Typed; any equal fraction or decimal counts. No separate adult form.
- Numbers: b 2..12, n 0..3 where e = -n; k 1..9 (k is 1 half the time). Redraw if two choices match.
- Answer: k/(b^n); anything but 0 to the power 0 is 1.
- Check: start at b^2 and divide by b once for each step down.
- Wrong: minus k times b^n, or 0 when n is 0 = thought a negative power makes a negative number, or that power 0 gives 0; k*b^n, or k*b when n is 0 = ignored the minus sign; 1 over b*n (or one step off) = multiplied the base by the power
### math.g08.m3.s3 — Scientific notation
- Ask: "Write {number} in scientific notation." or "Write {a} × 10^{e} as an ordinary number." Numbers bigger than 1000 or smaller than 0.1. Four choices. Adult form: "A company has {number} dollars in sales. Write it in scientific notation."
- Numbers: the front number is 1.1 to 9.9; the power is 3 to 8, or -2 to -6. Redraw if two choices match.
- Answer: a × 10^e with a from 1 up to 10.
- Check: multiply a by 10 (or divide) once for each step and get the number back.
- Wrong: power with the wrong sign = moved the point the wrong way; power one off = counted zeros, not places; front number 10 times too big with the power unchanged (or the point one more place off) = front number not between 1 and 10
### math.g08.m4.s1 — Find the long side of a right triangle
- Ask: "The short sides of a right triangle are {a} and {b}. How long is the longest side?" Typed. Adult form: "A gate is {a} inches wide and {b} inches tall. How long is a brace from corner to corner?"
- Numbers: whole-number right triangles (like 3-4-5 and 5-12-13) times 1 to 6, with no side over 100. Redraw if two choices match.
- Answer: the square root of a*a + b*b.
- Check: answer squared minus a squared leaves b squared.
- Wrong: a+b = added the sides; a*a+b*b = stopped before the square root; the longer short side plus 1, or half of a+b when they match = guessed near the longer side
### math.g08.m4.s2 — Find a missing shorter side
- Ask: "A right triangle has a longest side of {c} and one short side of {a}. How long is the other short side?" Typed. Adult form: "A {c}-foot ramp covers {a} feet of ground. How high does it reach?"
- Numbers: whole-number right triangles times 1 to 6, with no side over 100. Redraw if two choices match.
- Answer: the square root of c*c - a*a.
- Check: a squared plus answer squared gives c squared.
- Wrong: c-a = subtracted the sides; c*c-a*a = stopped before the square root; c+a = added the sides
### math.g08.m4.s3 — Use it to find a real distance
- Ask: one of two kinds: distance between two points on a grid, or the straight-line distance after two turns. "You walk {a} blocks east and {b} blocks north. How far are you from the start in a straight line?" Typed; when it is not a whole number, round to 1 decimal place.
- Numbers: a 2..20, b 2..20. Redraw if two choices match.
- Answer: the square root of a*a + b*b, to 1 decimal place.
- Check: the rounded answer squared is within half a tenth of the true square: check the tenth below and above.
- Wrong: a+b = the walk, not the straight line; the square root of the difference of the squares = subtracted; the average of the two = guessed the middle

### math.g09.m1.s1 — Solve with the letter on both sides
- Ask: "Solve: {a}x + {b} = {c}x + {d}" Typed. Real-life form: "One gym costs ${b} plus ${a} a visit. The other costs ${d} plus ${c} a visit. After how many visits do they cost the same?" when every number is above 0.
- Numbers: x -9..12, not 0; a -8..9, c -8..9, neither 0 and not equal; b -20..20, not 0. Redraw if two choices match.
- Answer: (d-b)/(a-c).
- Check: put x back in both sides; they match.
- Wrong: (d-b)/(a+c) when it can be done, or 1 off = added the x terms instead of subtracting; (d+b)/(a-c) = sign slip moving the plain number; right size, wrong sign = sign slip at the end
### math.g09.m1.s2 — Solve and graph an inequality
- Ask: "Solve: {a}x + {b} {<|>|≤|≥} {c}" Four choices, each with its graph (open or filled dot, arrow left or right). Real-life form: "You can spend up to ${c}. Entry is ${b} and rides are ${a} each. Solve for the number of rides, x."
- Numbers: a -9..9, not 0, 1 or -1; k -9..9 is where the graph starts; b -15..15, not 0. Redraw if two choices match.
- Answer: x compared with (c-b)/a; the sign turns around when a is negative.
- Check: test one number on each side of k in the first line; only the shaded side makes it true.
- Wrong: the sign the other way = forgot to turn it, or turned it for no reason; -k with the right sign = sign slip dividing; the filled and open dot mixed up = read < as ≤
### math.g09.m1.s3 — Rearrange a formula
- Ask: "Solve for {letter}: {formula}" Four choices. Real-life form: "Pay is P = {m}h + {b}, for h hours and a ${b} bonus. Solve for h."
- Numbers: m 2..15, b 1..40; four formula shapes, chosen by code: P = mh + b, P = m(h + b), P = h/m - b, P = (h - b)/m. Redraw if two choices match.
- Answer: the letter alone, undoing each step in reverse.
- Check: pick h = m*b, work out P, put it in the answer and get h back.
- Wrong: undone in the wrong order = undid the first step first; sign not changed = added when it should subtract; times and divide mixed up = did the same step again
### math.g09.m2.s1 — Value of a function
- Ask: "f(x) = {rule}. Find f({x})." Typed. The rule is a line or has x^2. No separate real-life form.
- Numbers: x -6..6, not 0 or 1; the x^2 number is -3 to 4 (0 about 1 time in 3), the x number is -7 to 7, not 0, the plain number is -10 to 10. Redraw if two choices match.
- Answer: the rule with x put in.
- Check: work from the inside out: ((a*x)+b)*x+c.
- Wrong: x^2 with the wrong sign for a negative x, or squared as 2 times x = power slip, or added when there is no x^2; f of the opposite x = lost the minus sign; the plain number left out, or added once more = missed the last step
### math.g09.m2.s2 — Is it a function?
- Ask: "Which set of pairs is a function?" or "Which set of pairs is not a function?" Four choices of four pairs each, shown as pairs, tables or dots. No separate real-life form.
- Numbers: inputs and outputs from -6 to 9; a set that is not a function has one input with two different outputs; every set repeats an output, so a repeated output gives nothing away.
- Answer: the one set where no input has two outputs (or the one set where an input does).
- Check: sort the inputs of each set and compare neighbours; only the key passes (or fails).
- Wrong: a second set = looked for repeated outputs instead of repeated inputs; a third set = missed the repeated input, or saw one that is not there; a fourth set = guessed without checking each input
### math.g09.m2.s3 — Rate of change from a table
- Ask: "x: {four values}. y: {four values}. What is the rate of change?" Typed. Real-life form: "Hours: ... Dollars: ... How many dollars an hour?"
- Numbers: the x values go up by step 2..5; the rate is -8 to 9 (not 0), or a half; the first y is -20 to 60. Redraw if two choices match.
- Answer: change in y over change in x.
- Check: every pair of rows gives the same rate.
- Wrong: the change in y alone = did not divide by the change in x; turned over = change in x over change in y; the last y over the last x = used one row only
### math.g09.m3.s1 — Factor a quadratic
- Ask: "Factor: {quadratic}" Four choices. About 1 in 4 have a number in front of x^2 to take out first. No separate real-life form.
- Numbers: p and q are -9 to 9, not 0; the number taken out is 2 to 5. Redraw if two choices match.
- Answer: k(x + p)(x + q) with p*q and p+q right.
- Check: multiply the answer back out and compare every term.
- Wrong: both signs changed = sign slip on the middle term; one sign changed = got the product's sign wrong; right product, wrong sum = did not check the middle term
### math.g09.m3.s2 — Solve a quadratic equation
- Ask: "Solve: {quadratic} = 0" or "= {number}", where one side must be made 0 first. Typed; both answers in any order. Real-life form: "A room is {n} feet longer than it is wide. Its area is {a} square feet. Its width x makes {quadratic} = 0. Find both answers to the equation."
- Numbers: s and t are the two answers, each -9 to 9 and not 0 and not equal. Redraw if two choices match.
- Answer: x = s or x = t.
- Check: put each answer in the equation; both make it true.
- Wrong: both signs changed = took the numbers from the brackets without changing sign; only one sign changed = sign slip on one answer; the sum and product as answers = read the numbers off the equation
### math.g09.m3.s3 — Find the turning point
- Ask: "Where does the graph of y = {quadratic} turn?" Typed (x, y). Half the time the rule is already written as a(x - h)^2 + k. Real-life form: "The height of a toy rocket is y = -(x - {h})^2 + {k}. Give the time and height at the top as a point."
- Numbers: h -7..7, k -12..12, neither 0; the number in front is -3 to 3, not 0. Redraw if two choices match.
- Answer: (h, k): h = -b/(2a), then put h in the rule.
- Check: the points one step left and one step right of h have the same height.
- Wrong: (-h, k) = sign slip on h; (h, plain number at x = 0) = gave the y-axis crossing height; (k, h) = right numbers, wrong places
### math.g09.m4.s1 — Mean, median and range
- Ask: "Find the {mean|median|range}: {list}" Typed. Real-life form: "Your last {n} electric bills were {list}. Find the {mean|median|range}."
- Numbers: n 5..8 numbers, each from 20 to 99; the list is not in order. Redraw if two choices match.
- Answer: mean: sum over n; median: middle of the sorted list, or halfway between the middle two; range: biggest minus smallest.
- Check: mean: the gaps above and below cancel; median: as many are above it as below; range: smallest plus the answer is the biggest.
- Wrong: one of the other two measures = mixed up the names; the middle of the list as written = did not sort first; the biggest number = used one number only
### math.g09.m4.s2 — Read a scatter plot
- Ask: "What does this scatter plot show?" Code draws 8 dots. Choices: y goes up as x goes up; y goes down as x goes up; no clear pattern. Real-life form: "x is the week and y is calls to a help desk."
- Numbers: 8 dots with x from 1 to 8 in order; up and down plots move 3 to 6 a step with a wobble of up to 3; no-pattern plots have almost no lean. Redraw if two choices match.
- Answer: the direction of the lean.
- Check: compare the average height of the left half with the right half.
- Wrong: the opposite direction = read the plot from right to left; no pattern when there is one, or a pattern when there is none = looked at a few dots, not all of them
### math.g09.m4.s3 — Estimate with a trend line
- Ask: "The trend line is y = {m}x + {b}. Estimate y when x = {x}." About 1 in 3 ask for x from y. Typed. Real-life form: "A trend line for a shop's sales, in hundreds of dollars, is y = {m}x + {b} after x weeks. Estimate y for week {x}."
- Numbers: m 2..9 or -1 to -4, b 5..60, x 2..15; the estimate is above 0. Redraw if two choices match.
- Answer: m*x + b, or (y-b)/m.
- Check: step along the line from b, m at a time, x times.
- Wrong: m+x+b, or y-b not divided = added where it should multiply, or stopped early; m*x with no b, or y/m rounded down = left out the starting number; x put in for b's place, m*b+x = mixed up the numbers

### math.g10.m1.s1 — Angles made by parallel lines
- Ask: "Two parallel lines are cut by a third line. One angle is {a} degrees. How big is {the matching corner angle | the angle across, between the lines | the angle on the same side, between the lines | the angle next to it on the same line}?" Code draws it and marks both angles. Typed. Real-life form: a handrail crossing two level steps.
- Numbers: a 25..155, not 85 to 95; four positions, chosen by code. Redraw if two choices match.
- Answer: a when the angles match (corresponding, alternate interior); 180-a when they make a straight angle.
- Check: all eight angles are a or 180-a; the marked one is wide or narrow like the drawing.
- Wrong: the other of a and 180-a = mixed up equal pairs and pairs that add to 180; 90-a, or a-90 when a is over 90 = used a right angle; 360-a = used a full turn
### math.g10.m1.s2 — Angle sum of a triangle
- Ask: one of three kinds, chosen by code: two angles given; a triangle with two equal sides and its top angle given; an outside angle from the two far angles. Typed. Real-life form: a roof truss with two equal sides.
- Numbers: a 20..100, b 15..100, adding to less than 170; the top angle is even. Redraw if two choices match.
- Answer: third angle: 180-a-b; each base angle: (180-a)/2; outside angle: a+b.
- Check: the three inside angles add to 180.
- Wrong: stopped one step early, or added instead of subtracting from 180 = missed a step; used 360 = used the sum for four sides; used 90 or gave the angle shown = used a right triangle or copied a number
### math.g10.m1.s3 — Choose the reason for a step
- Ask: "{given facts with numbers}. So {step}. Which reason makes this true?" Four choices of reasons. Code draws the figure. No separate real-life form.
- Numbers: a 25..85; six kinds of step, chosen by code.
- Answer: the one rule that gives the step from the facts.
- Check: each kind of step has one rule in a fixed table, and the step's numbers are worked out by that rule and checked.
- Wrong: another rule about two angles = picked a rule that sounds close; the rule for the wrong figure = did not match the facts; the step turned round = used what it is trying to show
### math.g10.m2.s1 — Find the scale factor
- Ask: "Shape A has sides {a} and {b}. The matching sides of shape B are {c} and {d}. What number multiplies A to get B?" Typed; about half are less than 1. Real-life form: a photo {a} by {b} inches printed at {c} by {d}.
- Numbers: a and b are 4 to 30; the factor is a whole number or a simple fraction from 1/4 to 5. Redraw if two choices match.
- Answer: c/a, which is the same as d/b.
- Check: a and b times the factor give c and d.
- Wrong: turned over = went from B to A; c-a (as a size) = subtracted the sides; the factor times itself = used area
### math.g10.m2.s2 — Missing side of similar shapes
- Ask: "Triangle A has sides {a} and {b}. In a similar triangle B, the side that matches {a} is {c}. What matches {b}?" Typed. Real-life form: "A {a}-foot post casts a {b}-foot shadow. A tree casts a {d}-foot shadow at the same time. How tall is the tree?"
- Numbers: a 3..12, b 3..15; the factor is a whole number 2 to 6 or a number and a half. Redraw if two choices match.
- Answer: b*c/a.
- Check: cross products match: a*answer = b*c.
- Wrong: b+(c-a) = added the difference; a*c/b, or the factor when that is not a whole or half number = matched the wrong sides; b divided by the factor = scaled the wrong way
### math.g10.m2.s3 — How area changes with scale
- Ask: "A shape has an area of {s} square cm. Every side is multiplied by {k}. What is the new area?" Typed. Real-life form: "A garden uses {s} pounds of seed. A garden with sides {k} times as long uses how many?"
- Numbers: s 4..60; k from {2,3,4,5,10} or 1/2 (then s is a multiple of 4). Redraw if two choices match.
- Answer: s*k*k.
- Check: a rectangle of s by 1 becomes s*k by k; multiply its new sides.
- Wrong: s*k = multiplied the area once only; s*2*k = multiplied by the scale and by 2; s*k*k*k = used the volume rule
### math.g10.m3.s1 — Sine, cosine and tangent as ratios
- Ask: "A right triangle has short sides {a} and {b} and a longest side of {c}. Angle P is across from the side of {a}. What is {sin P | cos P | tan P}?" Code draws it. Typed fraction; any equal fraction counts. No separate real-life form.
- Numbers: whole-number right triangles (like 3-4-5) times 1 to 5.
- Answer: sin = a/c, cos = b/c, tan = a/b.
- Check: sin squared plus cos squared is 1, and tan is sin divided by cos.
- Wrong: the ratio for the other angle = mixed up the side across and the side next to it; a different one of the three ratios = mixed up the names; the ratio turned over = put the longest side (or side next to it) on top
### math.g10.m3.s2 — Find a side with trig
- Ask: "In a right triangle, one angle is {A} degrees and {the longest side | the side next to the angle} is {s}. How long is {the side across | the side next to it}?" Calculator allowed. Typed, to 1 decimal place. Real-life form: a ladder of {s} feet leaning at {A} degrees; a tree seen from {s} feet away.
- Numbers: A 20..75, not 45; s 5..60. Redraw if two choices match.
- Answer: s*sin A, s*cos A or s*tan A, to 1 decimal place.
- Check: find the third side with the other ratio; the three sides fit a*a + b*b = c*c within rounding.
- Wrong: used a different ratio = mixed up sine and cosine; divided instead of multiplied = put the unknown side on the bottom; used the third ratio = mixed up tangent with sine or cosine
### math.g10.m3.s3 — Find an angle with trig
- Ask: "In a right triangle, the side across from angle P is {a} and {the longest side | the side next to P} is {b}. How big is angle P?" Calculator allowed. Typed, to the nearest degree. Real-life form: a ramp that rises {a} feet over {b} feet.
- Numbers: a 1..20, b 3..40; the angle is 3 to 87 degrees. Redraw if two choices match.
- Answer: the angle whose sine (or tangent) is a/b, to the nearest degree.
- Check: try every whole degree; the answer's ratio is the closest to a/b, checked half a degree each way.
- Wrong: the other small angle, 90 minus the answer = found the angle at the other end; the angle from a different ratio = used tangent for sine, or sine for tangent; a/b times 100 read as degrees = did not use the inverse key
### math.g10.m4.s1 — Arc length and sector area
- Ask: "A circle has a radius of {r} cm. A slice has an angle of {d} degrees. Find its {arc length | area}. Leave pi in the answer." Typed as a number times pi. Real-life form: a sprinkler that turns through {d} degrees and reaches {r} feet.
- Numbers: rad 2..24; d from {30,45,60,90,120,135,150,180,240,270}; the answer has at most 2 decimal places. Redraw if two choices match.
- Answer: arc: d/360 of 2*r*pi; area: d/360 of r*r*pi.
- Check: find the piece for 15 degrees and add it d/15 times.
- Wrong: the other measure = mixed up arc length and area; the whole circle = forgot the fraction; half or double the answer = used the radius for the diameter, or the other way round
### math.g10.m4.s2 — Volume of a cylinder
- Ask: "A cylinder has a {radius|diameter} of {n} and a height of {h}. What is its volume? Leave pi in the answer." Typed. Real-life form: a round water tank or a paint can.
- Numbers: the radius is 2 to 12; h 3..20. Redraw if two choices match.
- Answer: r*r*h*pi.
- Check: one layer 1 unit high has volume r*r*pi; stack h of them.
- Wrong: 2*r*h = used the circumference, not the area of the base; the diameter squared times h, or half-size when the radius is given = mixed up radius and diameter; r*h*h = squared the height instead
### math.g10.m4.s3 — Volume of a cone or sphere
- Ask: "A {cone with radius {r} and height {h} | sphere with radius {r}}. What is its volume? Leave pi in the answer." Typed. Real-life form: a pile of sand shaped like a cone; a round tank.
- Numbers: the radius is 2 to 12; h 3..18; the answer is a whole number of pi. Redraw if two choices match.
- Answer: cone: r*r*h/3 pi; sphere: 4*r*r*r/3 pi.
- Check: cone: three of them fill the cylinder; sphere: it fills two thirds of the cylinder around it, which is r wide each way and 2r tall.
- Wrong: no division by 3 = left out the third; halved a cone, or left the 4 out for a sphere = used the wrong fraction; 2*r*h/3 for a cone, or 4*r*r for a sphere = used a length or surface rule

### math.g11.m1.s1 — Add, subtract and multiply polynomials
- Ask: one of three kinds, chosen by code: ({p}) + ({q}), ({p}) - ({q}), ({x number}x + {n})({quadratic}). Typed in order from the highest power. No separate real-life form.
- Numbers: p and q are quadratics with numbers from -7 to 9; the times form uses x + n with n from -6 to 6, not 0. Redraw if two choices match.
- Answer: the exact polynomial.
- Check: both sides give the same value at x = 0, 1, 2 and -3.
- Wrong: the sign of the last term or terms not changed = subtracted or multiplied only the first term; first and last terms only = left out the cross terms (or took one term the wrong way); one middle number off = slip combining like terms
### math.g11.m1.s2 — Factor a polynomial
- Ask: "Factor completely: {polynomial}" Four choices. Three kinds: a quadratic with a number in front, a difference of squares, and a cubic with x to take out first. No separate real-life form.
- Numbers: a is 2 to 5, and the plain numbers in the brackets are -7 to 7, not 0; squares use 2 to 9. Redraw if two choices match.
- Answer: the product of the factors, none of which can be factored again.
- Check: multiply the factors back and compare at x = 0, 1, 2 and -3.
- Wrong: signs changed in both brackets, or the square of one bracket = sign slip; the plain numbers in each other's places, or both signs plus = got the middle term wrong; not finished, or one sign changed = stopped early or missed the sign of the last term
### math.g11.m1.s3 — Find the zeros from factors
- Ask: "Where is {factored polynomial} equal to 0?" Typed, all answers in any order. No separate real-life form.
- Numbers: two or three factors like (ax + b) with a from 1 to 4 and b from -9 to 9; about 1 in 3 have a plain x as a factor. Redraw if two choices match.
- Answer: each factor set to 0 and solved.
- Check: each answer makes the product 0.
- Wrong: every sign changed = took the numbers without changing sign; the number in front ignored, or one answer left out = did not divide; the zero from a plain x left out, or one sign changed = missed a factor or a sign
### math.g11.m2.s1 — Model growth and decay
- Ask: "{P} grows by {r}% each year. How much is there after {t} years?" or "loses {r}%". Calculator allowed. Typed, to the nearest whole number. Real-life form: savings, a town's size, or a car that loses value.
- Numbers: P is 1,000 to 40,000 in thousands; rate 2..20; t 2..8. Redraw if two choices match.
- Answer: P*(1 plus or minus r/100)^t, to the nearest whole number.
- Check: work it out one year at a time in exact fractions, then round.
- Wrong: P plus or minus P*r*t/100 = used simple growth, the same amount each year; the other direction = grew when it should shrink, or the other way round; one year too many = counted the start as a year
### math.g11.m2.s2 — Find a logarithm
- Ask: "Find log base {b} of {n}." Typed. About 1 in 4 use a fraction like 1/8, and a few use 1. No separate real-life form.
- Numbers: b 2..12, power -3..6; n is the base to that power, at most 10,000. Redraw if two choices match.
- Answer: the power that turns b into n.
- Check: multiply 1 by b (or divide it) that many times and get n.
- Wrong: n divided by b = divided instead of finding the power; power one off, too high = counted 1 as a step; right size, wrong sign, or b itself when the power is 0 = mixed up a big number and a fraction
### math.g11.m2.s3 — Solve an exponential equation
- Ask: "Solve: {b}^({m}x + {c}) = {n}" or "Solve: {k} × {b}^x = {n}". Typed. Real-life form: "A photo is shared by {k} people and the number doubles each day. After how many days have {n} people seen it?"
- Numbers: b 2..6, x -3..6, m from 1 to 3, c from -5 to 5; n is at most 20,000. Redraw if two choices match.
- Answer: write both sides with the same base, then match the powers.
- Check: put the answer back and work out the left side.
- Wrong: the power itself (or one step short) = stopped before solving for x; divided n by the base = treated the power as multiplying; sign of c not changed, or one off = sign slip moving c
### math.g11.m3.s1 — Simplify a rational expression
- Ask: "Simplify: ({quadratic})/({quadratic})" Four choices. Each answer also says which x is not allowed. No separate real-life form.
- Numbers: the bracket numbers are -8 to 8, not 0 and all different; one bracket is on both top and bottom. Redraw if two choices match.
- Answer: factor both, cancel the shared bracket, keep both values that make the first bottom 0.
- Check: both forms give the same value at three allowed numbers.
- Wrong: one value left out = forgot the canceled bracket still limits x; top and bottom swapped = turned it over; canceled the x^2 and x terms = canceled parts that are added, not multiplied
### math.g11.m3.s2 — Add and multiply rational expressions
- Ask: "Write as one fraction: {a}/(x + {p}) + {b}/(x + {q})" or "({a}/(x + {p})) × ((x + {p})/{b})". Four choices; every x that makes a bottom 0 is left out. No separate real-life form.
- Numbers: a 1..9, b 1..9; p and q are -7 to 7, not equal, and at most one is 0. Redraw if two choices match.
- Answer: add: (a(x+q) + b(x+p)) over (x+p)(x+q); multiply: tops times tops, bottoms times bottoms, then cancel.
- Check: both forms give the same value at three allowed numbers.
- Wrong: added or multiplied the tops over the bottoms added = added straight across; tops not changed for the new bottom (or the numbers turned over) = changed the bottom only; the plain number on top wrong (or nothing canceled right) = multiplied only the first term
### math.g11.m3.s3 — Solve a rational equation
- Ask: "Solve: x/(x - {p}) = {q}/(x - {p}) + {k}" Typed, or "no solution". About 1 in 3 give a number that makes a bottom 0 and must be thrown out. No separate real-life form.
- Numbers: p 1..9, q -9..12, k 2..6; the answer is a whole number.
- Answer: multiply by x - p, solve, then throw out x = p.
- Check: put the answer in both sides; when the answer is p the bottom is 0, so there is no solution.
- Wrong: x = p kept, or "no solution" when there is one = did not check the bottom, or threw out a good answer; q + k for x = did not multiply k by the bottom; right size, wrong sign (or 0) = sign slip
### math.g11.m4.s1 — Term of an arithmetic sequence
- Ask: "A pattern starts {a}, {a+d}, {a+2d}. What is term {n}?" Typed. Real-life form: "Row 1 of a theater has {a} seats. Each row has {d} more. How many seats are in row {n}?"
- Numbers: a -20..40, d -9..12, not 0; n 8..40. Redraw if two choices match.
- Answer: a + (n-1)*d.
- Check: start at a and add d, n-1 times.
- Wrong: a + n*d = added one step too many; n*d = left out the start; (a+d)*(n-1), or a + (n-2)*d = mixed up the start and the step, or stopped a step early
### math.g11.m4.s2 — Term of a geometric sequence
- Ask: "A pattern starts {a}, {ar}, {ar^2}. What is term {n}?" Typed. Real-life form: "A team of {a} doubles in size each month. How many people are there in month {n}?"
- Numbers: a 1..12, ratio -3..5 (not 0, 1 or -1) or 1/2; n 4..9; the answer is a whole number of at most 100,000. Redraw if two choices match.
- Answer: a*ratio^(n-1).
- Check: start at a and multiply by the ratio, n-1 times.
- Wrong: one step too many = used the power n; a plus steps of the first jump = added the same amount each time; a*ratio*(n-1) = multiplied by the number of steps
### math.g11.m4.s3 — Sum of a finite series
- Ask: "Add the first {n} terms: {a} + {b} + {c} + ..." Two kinds: the same amount added each time, or multiplied each time. Typed. Real-life form: "You save ${a} the first week and ${d} more each week. How much have you saved after {n} weeks?"
- Numbers: adding kind: a 1..20, d 1..9, n 8..30; multiplying kind: first term 1 to 6, ratio 2 or 3, 5 to 9 terms.
- Answer: adding: n*(first + last)/2; multiplying: first*(ratio^n - 1)/(ratio - 1).
- Check: add every term one at a time.
- Wrong: the last term alone = found a term, not the sum; n times the last term, or no division = forgot to halve (or divide); one term too few = stopped a term early

### math.g12.m1.s1 — Change between degrees and radians
- Ask: "Write {d} degrees in radians" or "Write {k}pi/{m} radians in degrees." Typed; answers in radians keep pi. No separate real-life form.
- Numbers: d is a multiple of 15 from 15 to 360. Redraw if two choices match.
- Answer: degrees to radians: d/180 times pi; radians to degrees: the number in front of pi times 180.
- Check: count steps of 15 degrees; each is pi/12.
- Wrong: used 360 instead of 180 = mixed up a half turn and a full turn; used 90 = mixed up a half turn and a quarter turn; turned the fraction over, or took it away from a full turn = wrong way round
### math.g12.m1.s2 — Sine and cosine of common angles
- Ask: "What is the exact value of {sin | cos}({angle})?" Four choices with fractions and square roots. The angle is shown in degrees or in radians. No separate real-life form.
- Numbers: multiples of 30 and 45 degrees from 0 to 360.
- Answer: from the 30-60-90 and 45-45-90 triangles, with the sign for that quarter of the circle.
- Check: the decimal from a calculator matches the exact value.
- Wrong: sine and cosine mixed up = used the wrong side; right size, wrong sign = used the wrong quarter of the circle; another common value = mixed up 30, 45 and 60 degrees
### math.g12.m1.s3 — Amplitude and period of a wave
- Ask: "y = {A} {sin | cos}({B}x) + {C}. What is its {amplitude | period | highest value}?" Typed; the period keeps pi. Real-life form: "The water at a dock is {C} + {A} sin(30t) feet deep, t in hours, with the angle in degrees. What is the deepest it gets?"
- Numbers: A 2..9, B 1..8, C 10..25. Redraw if two choices match.
- Answer: amplitude A; period 2 pi/B; highest value C + A.
- Check: the wave goes from C - A to C + A, and Bx covers one full turn of 2 pi.
- Wrong: period: 2 pi times B, or B itself = multiplied by B or read it as the period; or for height, the full height 2A or the middle line C = read the wrong number; pi/B, or A + B, or C + A + B = used half a turn, or added B in
### math.g12.m2.s1 — Add and scale vectors
- Ask: "u = ({a}, {b}) and v = ({c}, {d}). What is {k}u {+ or -} v?" Typed as a pair. Real-life form: two moves on a map, one after the other.
- Numbers: a, b, c and d are -9 to 9; k 2..5.
- Answer: (k*a plus or minus c, k*b plus or minus d).
- Check: take the steps one at a time and see where you end.
- Wrong: only the first number multiplied by k = did not multiply the second; k times the whole sum = multiplied both vectors; the other sign = added for subtracted, or the other way round
### math.g12.m2.s2 — Length of a vector
- Ask: "How long is the vector ({a}, {b})?" Four choices; a square root is left in its simplest form. Real-life form: "You walk {a} blocks east and {b} blocks north. How far are you from the start in a straight line?"
- Numbers: a and b are -12 to 12, not 0. Redraw if two choices match.
- Answer: the square root of a*a + b*b.
- Check: the length squared equals the vector's dot product with itself.
- Wrong: a and b added as sizes = added the sides; a*a + b*b = did not take the root; the root of the difference of the squares (or of the sizes added) = used the wrong sum
### math.g12.m2.s3 — Dot product
- Ask: "u = ({a}, {b}) and v = ({c}, {d}). What is the dot product of u and v?" About 1 in 4 ask: "What value of x puts ({a}, {b}) at a right angle to (x, {d})?" Typed. No separate real-life form.
- Numbers: a, b, c and d are -9 to 9, not 0; x is a whole number. Redraw if two choices match.
- Answer: a*c + b*d; at a right angle the dot product is 0.
- Check: the length of u + v squared, less the squares of the two lengths, is twice the dot product.
- Wrong: sign of the second part (or of x) changed = sign slip; all four added, or b*d alone = did not multiply pairs; a*d + b*c, or one more = matched the wrong parts
### math.g12.m3.s1 — Chance of two events together
- Ask: one of two kinds: two draws from a bag, with or without putting the first back; or "{p}% do A, {q}% do B, {s}% do both. What percent do at least one?" Typed. Real-life form: people who use two services in a town.
- Numbers: red 3..9 and blue 3..9; percents 20 to 70 and an overlap 5 to 20. Redraw if two choices match.
- Answer: both red: first chance times second chance; at least one: p + q - s.
- Check: list every ordered pair of draws and count; or split 100 people into three groups.
- Wrong: the other bag rule, or p + q with no overlap taken off = forgot what changes, or counted people twice; the two chances added, or the overlap taken off twice = added for multiplied, or subtracted twice; one draw only, or p times q = used one step, or multiplied the percents
### math.g12.m3.s2 — Conditional probability
- Ask: "{table of two groups by yes and no}. One person is picked from {group}. What is the chance the answer is yes?" or from the people who said yes. Typed. Code draws the table. Real-life form: a health test with true and false alarms.
- Numbers: each of the four counts is 4 to 40. Redraw if two choices match.
- Answer: the count for both, over the total of the group named first.
- Check: the chance of both divided by the chance of the group.
- Wrong: divided by everyone = ignored what is already known; the condition turned round = used the other total; the "no" part = answered the opposite
### math.g12.m3.s3 — Count arrangements and choices
- Ask: "How many ways can {k} of {n} people {be given first, second, ... place | be picked for a team}?" Typed. Real-life form: job shifts, committees, codes.
- Numbers: n 5..12, k 2..4. Redraw if two choices match.
- Answer: order matters: n times (n-1), k numbers in all; order does not matter: that divided by k!.
- Check: code lists every way and counts them.
- Wrong: the other kind = did not ask if order matters; n to the power k = let the same person be used twice; n times k = multiplied the two numbers
### math.g12.m4.s1 — Standard deviation
- Ask: "Find the standard deviation of {five numbers}. They are the whole group." Calculator allowed. Typed, to 1 decimal place. Real-life form: minutes to get to work on five days.
- Numbers: five numbers from 2 to 60 with a whole-number mean. Redraw if two choices match.
- Answer: root of the average squared distance from the mean, to 1 decimal place.
- Check: average of the squares, less the square of the mean, then the root.
- Wrong: the average squared distance = did not take the root; the average distance from the mean = did not square; the range = used highest minus lowest
### math.g12.m4.s2 — Find and use a z-score
- Ask: "Scores have a mean of {m} and a standard deviation of {s}. What is the z-score of {x}?" or "Which score has a z-score of {z}?" Typed. Real-life form: a baby's weight or a delivery time against the usual.
- Numbers: m 40..120, s 4..15; x is 5 or more; z is a multiple of 0.5 from -3 to 3, not 0. Redraw if two choices match.
- Answer: z = (x - m)/s; x = m + z*s.
- Check: start at the mean and step s at a time until you reach x.
- Wrong: wrong side of the mean = sign turned round; did not divide by s, or added z and not z*s = left out the standard deviation; x/s, or z*s alone = left out the mean
### math.g12.m4.s3 — Margin of error
- Ask: "A poll of {n} people finds {p}% say yes. The margin of error is about 1 divided by the square root of n. {What is it, as a percent? | What range is the true percent likely in?}" Typed or four choices. Real-life form: a town survey.
- Numbers: n from {100, 400, 625, 1600, 2500}; p 20..80.
- Answer: margin: 100 divided by the root of n; range: p less the margin to p plus the margin.
- Check: the margin times the root of n is 100 percent, and the middle of the range is p.
- Wrong: margin 100/n times 100, or a range that goes up only = did not take the root, or went one way; the root of n as a percent, or a range twice as wide = turned it over, or doubled it; half the margin, or a range half as wide = cut it in half

### math.g13.m1.s1 — Absolute value and radical equations
- Ask: "Solve: |{a}x + {b}| = {c}" or "Solve: root({a}x + {b}) = x + {d}". Typed, all answers in any order. The root kind often gives one answer that must be thrown out. No separate real-life form.
- Numbers: a 1..5, b from -12 to 20, c from 1 to 25; all answers are whole numbers. Redraw if two choices match.
- Answer: absolute value: solve for c and for -c; root: square both sides, solve, and test each.
- Check: put each whole number from -80 to 80 in the equation.
- Wrong: only one of the two answers, or both when one fails = missed the second case, or did not test; signs changed = sign slip; the false answer alone, or one answer moved by 1 = kept the wrong one, or a slip in the last step
### math.g13.m1.s2 — The quadratic formula
- Ask: "Solve: {a}x^2 + {b}x + {c} = 0. Leave roots in the answer." Four choices, in simplest form. About half have answers with i. No separate real-life form.
- Numbers: a is 1 to 3, b is -8 to 8 (not 0), c is -9 to 13; no whole-number factors. Redraw if two choices match.
- Answer: (-b plus or minus root(b*b - 4ac))/(2a), simplified.
- Check: work out both answers as decimals (with i when needed) and put them back in; the result is 0 within rounding.
- Wrong: b not changed to its opposite = sign slip on -b; b*b + 4ac under the root = sign slip under the root; divided by a, not 2a = left out the 2
### math.g13.m1.s3 — Solve a nonlinear inequality
- Ask: "Which values of x make {quadratic} {less than | greater than} 0?" or the same with (x + p)/(x + q). Four choices. No separate real-life form.
- Numbers: the two turning points are whole numbers from -9 to 9 and differ by at least 2. Redraw if two choices match.
- Answer: between the two points when the product or fraction is negative; outside them when it is positive.
- Check: test every half step from -12 to 12.
- Wrong: the other region = did not test a value; signs of the points changed = took the numbers without changing sign; one side only = solved it like an equation with one answer
### math.g13.m2.s1 — Compose two functions
- Ask: "f(x) = {a}x + {b} and g(x) = x^2 + {c}. What is f(g({n}))?" or g(f({n})), or the rule for f(g(x)). Typed. Real-life form: a store takes ${b} off, then {p}% off what is left.
- Numbers: a 2..6, b from -9 to 9 (not 0), c from -9 to 9 (not 0), n -5..5. Redraw if two choices match.
- Answer: work out the inside function first, then put it in the outside one.
- Check: find the rule for the whole thing and work it out at n.
- Wrong: the other order = started with the outside function; the two results multiplied = read it as times; the two results added = read it as plus
### math.g13.m2.s2 — Find an inverse function
- Ask: "f(x) = {a}x + {b}. What is its inverse?", the same for (x + {b})/{a} and x^3 + {b}. Four choices. Real-life form: a taxi costs {b} dollars plus {a} a mile; which rule gives the miles from the cost?
- Numbers: a 2..9, b from -12 to 12 (not 0).
- Answer: undo the steps in the opposite order.
- Check: f(inverse(x)) = x at three numbers.
- Wrong: steps undone in the first order, not the last = undid them in the wrong order; the sign not changed = did not undo the adding; 1 over the function = mixed up the inverse and one over it
### math.g13.m2.s3 — Domain and shifts
- Ask: "Which x can go into root({a}x + {b})?", "Which x can not go into 1/((x + {p})(x + {q}))?", or "The graph of y = x^2 moves {h} {left|right} and {k} {up|down}. What is the new rule?" Four choices. No separate real-life form.
- Numbers: a 1..5, b a multiple of a; moves of 1 to 9. Redraw if two choices match.
- Answer: root: the inside is 0 or more; fraction: the bottom is not 0; right by h is x - h, up by k is + k.
- Check: test whole numbers from -30 to 30; a moved graph has its lowest point at (h, k).
- Wrong: sign of the number (or of the sideways move) not changed = moved or solved the wrong way; at most for at least, only one value, or the up and down move turned round = turned a sign round; more than 0 only, both signs mixed, or the two moves swapped = one part wrong
### math.g13.m3.s1 — Expected value
- Ask: "A game pays ${x}, ${y} or $0 with chances {p}%, {q}% and the rest. What is the average pay per game over many games?" About half also have a cost to play. Typed. Real-life form: the average yearly repair cost, with and without a service plan.
- Numbers: x 20..200 and y 5..50, in fives; p 5..20 and q 10..50, in fives; a cost of $1 to $20. Redraw if two choices match.
- Answer: each pay times its chance, added, less any cost.
- Check: play 100 games in exactly those shares, add up, and divide by 100.
- Wrong: cost left out, or the two pays just added when there is no cost = missed a step; the pays averaged = ignored the chances; only the big pay counted = left out the other pay
### math.g13.m3.s2 — Shares in the normal model
- Ask: "{Things} follow a normal model with a mean of {m} and a standard deviation of {s}. About what percent are {between | above | below} {numbers}?" Uses 68, 95 and 99.7. Typed. Real-life form: how long a light bulb lasts.
- Numbers: m 50..200, s 3..15; ends are 1, 2 or 3 standard deviations from the mean.
- Answer: 68, 95 or 99.7 for both sides; half of what is left for one end.
- Check: add the shares of the six bands: 2.35, 13.5, 34, 34, 13.5, 2.35, with 0.15 at each end.
- Wrong: the next share in the list = counted the wrong number of standard deviations; not halved, or halved when both sides are wanted = mixed up one side and both; what is left over = answered the opposite
### math.g13.m3.s3 — A simple confidence interval
- Ask: "A sample of {n} has a mean of {m}. The standard deviation is {s}. Give a 95% confidence interval; use 2 standard errors." Four choices. Real-life form: the average wait at a clinic.
- Numbers: n from {16, 25, 36, 64, 100, 400}; m 20..150; s 2..20. Redraw if two choices match.
- Answer: m plus or minus 2*s divided by the root of n.
- Check: the middle is m, and the width times the root of n is 4*s.
- Wrong: used s itself, not divided by the root of n = left out the sample size; used 1 standard error = left out the 2; divided by n, not its root = did not take the root
### math.g13.m4.s1 — Average rate of change
- Ask: "f(x) = {quadratic}. What is its average rate of change from x = {p} to x = {q}?" Typed. Real-life form: "A car is {f(t)} feet from the start after t seconds. What is its average speed from {p} to {q} seconds?"
- Numbers: a from -4 to 5 (not 0), b from -9 to 9, c from -9 to 9; p -4..5, q is 1 to 6 more. Redraw if two choices match.
- Answer: (f(q) - f(p))/(q - p).
- Check: for a quadratic it is a*(p + q) + b.
- Wrong: not divided = found the change only; the wrong sign = subtracted in a different order on top and bottom; f at the middle, or the average of the two values = averaged the heights, not the change
### math.g13.m4.s2 — The difference quotient
- Ask: "f(x) = {quadratic}. Simplify (f(x + h) - f(x))/h." Four choices. No separate real-life form.
- Numbers: a from -5 to 6 (not 0), b from -9 to 9 (not 0), c from -9 to 9.
- Answer: 2ax + ah + b.
- Check: both sides give the same value at three pairs of x and h.
- Wrong: the ah part left out = did not multiply out (x + h)^2 fully; ax for 2ax = left out the 2 in the middle term; the plain number c kept = did not subtract it away
### math.g13.m4.s3 — Estimate a limit from values
- Ask: "f(x) = {fraction that is 0/0 at x = {p}}. Table: f at {p} - 0.1, {p} - 0.01, {p} + 0.01 and {p} + 0.1. What does f(x) get close to as x gets close to {p}?" Typed. No separate real-life form.
- Numbers: p -6..8, q from -9 to 9; a 1..4; the limit is a whole number, not 0. Redraw if two choices match.
- Answer: a*(p + q), the value the table closes in on from both sides.
- Check: cancel the shared bracket and put in p; the two nearest table values average to it.
- Wrong: "no limit" = thought a gap in the graph means no limit; 0 = put p in the top only; the table value farthest away on one side, or a whole number next to the limit = did not follow the table all the way
