# Round 6 review, slice S5: the 10 maths games

Games: Product Four, Factor Grab, Fifteen, Target Number, Maths Showdown, Digit Dash, Pig, Take-Away, Grid Hunt, Number Line.
Screenshots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S5-shots/` (file names below). Scripts: `.../R6/S5-work/`.
Method: every game played to its end card with real touch taps at 820×1180, 1180×820 and 390×844. Each game got the guided first
turn once (iPad portrait) and was skipped once. WebKit was used on iPad portrait or phone for every game. I also checked Take back,
Play again, leave and Continue, face to face (Factor Grab, Fifteen), vs iPad (Factor Grab, Fifteen, Nim) and every level option.
No console errors in any run.

Test caveat: in headless WebKit on this server, GSAP runs at about half speed (a 0.9 s tween took 1.77 s, `TD.fx.wait(900)` took 4.7 s).
Factor Grab's end card had not appeared 5 s after the win in WebKit, but appeared on time in Chromium. I treat this as the test
environment, not the iPad, but the end card should not depend on a tween finishing (see cross-app item 9).

## 1. Slice summary

The maths games are in good shape. Every move is checked, legal moves are shown, and nine of the ten games have a guided first turn
that works. The strongest maths is in Digit Dash's "best you could have done" rows, Pig's race track and thinking panel, Take-Away's
"totals each player said" with clues, Number Line's star-and-gap reveal and Fifteen's Secret replay. Two weaknesses remain. First,
several payoff moments still show the maths only as a small grey sentence. Second, some games give a 9-year-old no fair chance against
a parent or the iPad: Fifteen's iPad never makes a mistake, and Factor Grab and Fifteen have no handicap.

**The 3 most important fixes in this slice**
1. **Fair terms for Shakti.** On Medium, Fifteen's iPad plays perfectly (`aiMedium` is a full minimax) and there is no Beginner
   level, so a child can at best draw. Factor Grab and Fifteen have no handicap at all. Grid Hunt's handicap works only if the adult
   remembers it, because nothing in the app enforces it. Add an iPad level (as Take-Away has) and name-tied head starts.
2. **Show the payoff maths on the board, not in a grey line.** This applies to Fifteen's winning sum, Target's distances,
   Matchsticks (no stick count at all), Showdown's method (shown before anyone has explained theirs), and Number Line fractions
   (no equal parts drawn).
3. **Make the words match the game being played.** Talk-about-it questions do not match the settings (Grid Hunt "Hiders…" when the
   iPad hid the treasure, Number Line "negative numbers" on Medium, Take-Away race questions after Nim, Showdown "second chance"
   with second chances off). Fifteen's first hint is one muddled sentence. Product Four's handicap says "Player 2", not a name.

## 2. Per game

Lens order: First 30 s / Intuitive / Delight / Two-sided / Visual craft / Consistency / Thinking value.

### Product Four: 8 / 8 / 7 / 6 / 7 / 8 / 9
First 30 s 8: guided turn is clear. Intuitive 8: dots and reason lines prevent errors. Delight 7: slide and claim feel good, but the
claim hides the sum. Two-sided 6: the board reads one way only, which is accepted under the 18/81 rule. Craft 7: marker z-index bug,
small landscape strip. Consistency 8. Thinking 9: every move is a multiplication.

1. [Polish] iPad portrait, end card: the gold and blue markers float on top of the green end card (`pf-ipad-webkit-win-glow.png`).
   The cause is in `TD.fx.drag`: GSAP Draggable's `zIndexBoost` raises any marker that is pressed to z-index 1000 and never
   lowers it (measured: 3 before, 1000 after one tap on a marker). It looks broken at the moment of celebration. Fix in `td-fx.js`:
   `zIndexBoost: false`; set `el.style.zIndex = 50` in onDragStart and clear it in onRelease, onDragEnd and the cancel path
   (cross-app item 1).
2. [Confusing] All sizes, after Claim: the sentence "Gold to 8: 8 × 7 = 56" disappears. The status goes back to "Tap above a number
   to move gold…", and the other player sees only a white ring on the new chip (`pf-ipad-webkit-mid.png`). The multiplication is the
   point of the game, and the opponent should be able to check it. Fix: keep a last-move line above the strip in the mover's colour,
   "Shakti: 8 × 7 = 56", until the next claim.
3. [Delight idea] Drag: while a marker is dragged, the square it would claim lights up, but no sum appears (`pf-drag-mid.png`).
   Fix: in `onHover`, write the live sentence "7 × 4 = 28" into the `.pf-note` line. The code already has `mv` at that point.
4. [Polish] Mid-claim (1180×820): for about 0.4 s after Claim, the target square is blank. The number is hidden while its chip
   waits to land, and the banner has already switched to the next player (`pf-land-chromium-midanim.png`). Fix: leave the square's
   number visible under the waiting chip, and switch the banner when the chip lands.
5. [Polish] End board: the loser's chips stay bright orange, while the winner's chips outside the line dim to an olive green that no
   longer matches Appa's teal (`pf-ipad-webkit-after.png`). Fix: dim every chip outside the line the same way (opacity 0.45 on both
   colours) so ownership colours still read.
6. [Confusing] Setup: the handicap option is "Player 2 needs five" (`productfour-setup-ipad.png`). Shakti does not think of herself
   as "player 1" or "player 2", and the handicap belongs to a person. Fix: build the labels from the typed names: "Four for both /
   Appa needs five / Shakti needs five", as Number Line's spot-on zone does.
7. [Polish] 1180×820: the strip slots are 35 px wide and the tracks measure 35×48 px, under 44 px, while the board cells are
   90 px (`pf-land-chromium-preview.png`). Fix: drop the cell size to about 80 px so the side panel gets 9 slots of at least 46 px,
   or move the strip under the board in landscape (6 × 90 px of board width fits 9 slots of 58 px).
8. [Confusing] Guided turn step 4: the bubble covers the blue marker under the 4 and the preview sentence (`pf-ipad-webkit-g3.png`),
   so she cannot see where blue went. Fix: for this step, place the bubble above the strip, or point at the strip and the Claim
   button together.
9. [Confusing] Advanced, first screen: the goal card sits over strip numbers −6 to 4 (`adv-productfour.png`), the exact place of
   the first tap ("Tap any number in the strip"). The card lets taps through, but she cannot see what she is tapping. (Cross-app
   item 2.)
10. [Delight idea] End summary: the Talk-about-it card asks "Which times-table facts did you use most today?", but the app already
    knows the answer. Fix: add one line under "Four in a row": "Facts used: Shakti 3×4, 6×7, 9×5 … Appa 2×6, 8×7 …".

### Factor Grab: 8 / 8 / 7 / 6 / 8 / 7 / 8
First 30 s 8. Intuitive 8: the preview "Shakti takes 9. Appa gets 1 + 3 = 4" is clear. Delight 7: tiles fly to the scores. Two-sided
6: two-digit numbers read reversed from the far side. Craft 8. Consistency 7: the dot colour clashes with a player colour. Thinking 8.

1. [Confusing] Face to face (820×1180): the far player sees two-digit numbers upside down, so 16 reads as 91, 18 as 81, 19 as 61
   and 12 as 21. Only 6 and 9 are underlined (`fg-ipad-chromium-skip-face-mid.png`). If Shakti sits at the far side, she may take
   "91". Fix: in face mode, underline every tile number (a bar under each number shows which way is down). Better: turn all tile
   labels 180° to face the player whose turn it is, with a 0.3 s rotation when the turn changes.
2. [Confusing] Dots: the "can take" mark is an 8 px dot in teal, which is Appa's colour, in the corner of each tile
   (`fg-ipad-webkit-guide-g1.png`, `adv-factorgrab.png`). It reads as "Appa's", and it is too small to see across a table. Fix: a
   neutral 12–14 px dot (white with a dark ring), or a soft outline on tiles that can be taken.
3. [Confusing, fair terms] Setup has no handicap. A parent who knows to take the big primes early will win most even games. Fix:
   add "Head start: Nobody / Shakti / Appa", tied to a name. The named player takes two numbers on their first turn (or their first
   take gives nothing away). Show it on the end screen.
4. [Confusing] Advanced, first screen: the goal card covers the turn banner and the status line "tap a number"
   (`adv-factorgrab.png`). (Cross-app item 2.)
5. [Delight idea] End: the Talk-about-it card asks "Which move gave away the most points?", but the summary lists only totals
   (`fg-ipad-webkit-guide-end.png`). Fix: add a short turn-by-turn list, "Shakti took 18 → Appa got 1 + 2 + 3 + 6 + 9 = 21 (−3)".
   Highlight the biggest give-away only after a "Which one?" tap.
6. [Delight idea] Preview: add the net to the existing sentence, "Shakti +12, Appa +12: even". A small balance icon tipping toward
   the bigger side would make the trade visible without telling her what to do.
7. [Polish] Phone vs iPad, end: Play again is below the fold under the summary (`fg-phone-chromium-skip-ai-after.png`). Fix: put the
   summary card under the buttons on phones.

### Fifteen: 8 / 8 / 6 / 7 / 7 / 7 / 9
First 30 s 8. Intuitive 8. Delight 6: the win shows as a small grey sum, and the Secret is the real payoff. Two-sided 7. Craft 7:
the 5+4 tile layout has a hole. Consistency 7. Thinking 9: the Secret replay on the Lo Shu square is excellent.

1. [Confusing] Hint step 1 runs two questions into one sentence: "Can you make 15 with this pick? Add 2 of Shakti's numbers. What
   does Shakti need? Tap Show me to check." (shown on Appa's turn, `ff-ipad-chromium-guide-hint1.png`). Fix: two numbered lines:
   "1. Can you make 15 now? Add two of your numbers. 2. What does Shakti need to make 15? Add two of hers. Then tap Show me."
2. [Confusing, fair terms] Vs iPad on Medium: the iPad plays perfectly (`aiMedium` searches the full game tree), so a child can at
   best draw, every game. Take-Away offers "iPad level: Beginner / Expert" and Fifteen should too. Beginner would play the perfect
   move two times in three and otherwise a random legal move, but always take a win in one move.
3. [Delight idea] Win: the winning sum "1 + 5 + 9 = 15" is an 18 px grey line, and the three tiles turn plain yellow, losing the
   winner's colour (`ff-ipad-chromium-guide-after.png`). Fix: show the sum at 40 px or more in the winner's colour between the board
   and the buttons, and give the gold tiles a ring in the winner's colour. Ideally the three tiles fly into the sentence
   "1 + 5 + 9 = 15".
4. [Confusing] Hint 2: the "!" block ring is red-orange, almost the same colour as Shakti's tiles. "Red ring: Shakti needs 7" puts
   a ring the colour of Shakti's tiles round a number she does not own (`ff-ipad-chromium-guide-hint2.png`). Fix: a dashed dark
   ring with "!" for blocks, with the words "Dashed ring: Shakti needs 7".
5. [Polish] iPad portrait: 9 tiles laid out 5 + 4, with an empty wooden slot (`ff-ipad-chromium-guide-hint1.png`). It looks
   unfinished, and it does not look like a number line. Fix: one row of 9 on the iPad (about 84 px tiles in portrait); keep 5 + 4 on
   phones.
6. [Polish] Face to face, end: there are large empty bands above and below a small board, and the far copy of "1 + 5 + 9 = 15" is
   small grey text (`ff-ipad-webkit-skip-face-mid.png`). Fix: in face mode, size the tiles to the free height and put the winning
   sum inside each player's panel.
7. [Delight idea] After Secret: offer "Next game: show the numbers as the magic square" (2 7 6 / 9 5 1 / 4 3 8), so she can test
   her discovery by playing it as tic-tac-toe. This follows principle 5 (test the guess).

### Target Number: 7 / 8 / 6 / 8 / 7 / 7 / 9
First 30 s 7: two guides and a pencils-down step. Intuitive 8: the paper metaphor on the pad works. Delight 6: the reveal is a list
of words. Two-sided 8: no secrets. Craft 7. Consistency 7. Thinking 9: real arithmetic on paper, checked by the solver.

1. [Confusing] Re-entry: after 60–120 s on paper, every player taps each step again on the pad (`tg-ipad-chromium-guide-pad.png`).
   With 3 players and 2–4 steps each, that is 20–40 taps per round, and the reveal waits for all of it. After hours of travel this
   is the dull part. Fix: open the pad on "Type my number" (big keypad). Ask for steps only when the typed number equals the target
   ("Show your steps to score 10"), which the code already requires for exact answers.
2. [Polish] "Pencils down" is a whole card with one button (`tg-ipad-chromium-guide-pencils.png`). Fix: "We're all done" opens the
   first player's pad straight away, with the banner "Shakti: show your number".
3. [Delight idea] Reveal: "227 away", "10 away" are words only (`tg-ipad-chromium-guide-reveal1.png`). Fix: under the target, add a
   short number strip with the target as a gold star, each player's number as a coloured pin and a gap line. Reuse Number Line's
   reveal, and clamp far-off numbers at the strip end with an arrow and the number.
4. [Polish] Reveal: each player's working shows as small grey text joined by semicolons, "10 × 25 = 250; 250 + 4 = 254". Fix: show
   the steps as lines in the paper style (18 px), at least for the round's closest player.
5. [Confusing] 1180×820: the three result cards push Show a way and Next round below the fold (`tg-land-chromium-skip-reveal1.png`).
   Fix: in landscape, place the result cards side by side (3 columns), or put the target and tiles on the left and the results on
   the right.
6. [Delight idea] Show a way: the solver already holds other answers. Add "Another way" (up to 3), so the table can compare methods.
   This fits the "Did anyone find a different one?" line already on screen.
7. [Polish] Setup: "Show me how" sits inside the card above Start (`target-setup-ipad.png`). In Product Four, Factor Grab, Fifteen
   and Pig it sits under the card. Pick one place (cross-app item 6).

### Maths Showdown: 8 / 8 / 6 / 7 / 7 / 8 / 8
First 30 s 8. Intuitive 8: a big keypad and clear second chances. Delight 6: the result is a text card. Two-sided 7. Craft 7: half
of the iPad screen is empty on results. Consistency 8. Thinking 8: per-player levels, and a Medium player may try Advanced second
chances. Both are fair to a child.

1. [Confusing] Result card: the "How to work it out" method appears at the same moment as "How did you work it out? Tell the
   others" (`sd-ipad-chromium-guide-stealres.png`). The answer to the question is already on screen before she speaks. This goes
   against principles 3 and 5. Fix: show only "Tell the others how you did it" and a "Compare with the iPad's way" button that
   reveals the method.
2. [Delight idea] Method: the method is one line of text. Draw it for the commonest Grade 4 topics. Times as an area model (65 × 7 →
   60×7 | 5×7 rectangles with 420 + 35), fractions of an amount as a bar in equal parts, percent as a 10-part strip. Start with the
   Times template.
3. [Polish] iPad portrait results: text is 15–18 px, and the bottom half of the screen is empty (`sd-ipad-chromium-guide-res1.png`).
   Fix: answer at 40 px, method at 20 px.
4. [Polish] Fraction answers: the question shows stacked fractions, but the answer box shows "3/4" with a slash
   (`sd-ipad-webkit-skip-q1.png`). Fix: once "/" is typed, draw the answer stacked as well.
5. [Polish] End: "Appa: 0 points. ✅ 0 of 3 right" (`sd-ipad-webkit-skip-after.png`). A tick next to zero reads as success. Fix:
   drop the ✅ when the count is 0.
6. [Confusing] Talk about it: "Who took a second chance?" is in the question pool even when Second chances is Off. Fix: filter it
   out when `g.steal === false` (cross-app item 3).
7. [Polish] Resume: leaving during the first question and coming back shows plain setup, with no Continue card (resume test). Fix:
   save `g` when Start is tapped, not only after the first answer.

### Digit Dash: 8 / 8 / 7 / 7 / 8 / 7 / 9
First 30 s 8. Intuitive 8. Delight 7: the spin and the flying digit are good. Two-sided 7. Craft 8. Consistency 7. Thinking 9: the
"best you could have done" rows are the best maths feedback in the slice.

1. [Confusing] Secrecy: other players' rows show dots, and the guide says "Only the player placing sees their own boxes", but the
   spun digit visibly flies into the chosen box (`dd-ipad-chromium-guide-fly.png`). The next player can watch and copy an adult's
   choice. Fix: for every row, fly the digit to the player's name chip and pop a dot into the box. Only the placer's own row (while
   it is their turn) shows the digit.
2. [Delight idea] Place value: Medium boxes have no column names. Fix: tiny "Th H T O" labels above Medium number boxes and on the
   result rows, so "the 8 belongs in the thousands" is visible. This is Grade 4 place value exactly.
3. [Confusing, fair terms] Scoring: only the best answer each round scores (2 points). Against two adults, a child often ends a
   round with 0 (`dd-ipad-chromium-guide-result3.png`). The 3-point head start helps once. Fix: with 3 players, score 2 / 1 / 0
   by rank, plus the ⭐ bonus.
4. [Polish] End card for a 3-way tie: "A tie: Shakti and Appa and Amma". Fix: "A tie: Shakti, Appa and Amma" (cross-app item 11).
5. [Polish] On paper, 1180×820: the iPad's only job is to show the digit to the table, but the digit tile is about 80 px in a mostly
   empty screen (`dd-land-chromium-skip-Onpaper-spun.png`). Fix: in paper mode, show the digit at 200 px or more, and add a second
   copy turned 180° for the far side of the table.
6. [Confusing] Phone: the goal card covers the game's own goal panel and repeats it in different words ("Put spun digits… best
   number" over "Biggest number: make the biggest 4-digit number") (`dd-phone-webkit-skip-On-spun.png`). (Cross-app item 2.)
7. [Delight idea] Result rows: add the gap to the best ("8416, 225 less than the best"), as Close to 500 already does with "away".

### Pig: 9 / 9 / 8 / 8 / 8 / 8 / 9
The strongest game in the slice. The race track with the dotted ghost of the turn total, red 1s, the bank chip flying to the score,
"How everyone played" and the thinking panel all work.

1. [Polish] Bank, about 1.4 s: the banner still says "Appa: roll again, or bank 16" while the status line already says "Appa banks
   16 … Amma, tap Roll" (`pig-ipad-chromium-guide-50pointsshort-bankanim.png`). Fix: set the banner to the next player when Bank
   is tapped.
2. [Confusing] 1180×820 with the thinking panel on: the page grows to 1478 px. Once it scrolls, the scores and the race track leave
   the screen (`pig-land-think.png`). Fix: in landscape, put the thinking panel in a right-hand column beside the felt.
3. [Delight idea] Thinking panel: "11 in 36" is text. Draw the 6×6 grid of two-dice results with the 11 cells that contain a 1
   shaded (one die: six faces with the 1 in red). Then the fraction can be counted, which suits Grade 4 better than a percent.
4. [Delight idea] "This turn: 5 5 6" chips: write them as a sum, "5 + 5 + 6 = 16", next to the turn total, so the running addition
   is visible.

### Take-Away: 8 / 9 / 7 / 8 / 8 / 7 / 9
First 30 s 8. Intuitive 9: Race's numbered board with the 🚂 is very clear. Delight 7. Two-sided 8. Craft 8. Consistency 7: setup
order and resume words differ. Thinking 9: "totals each player said" plus stepped clues is a model for the other games.

1. [Confusing] Setup, iPad portrait: this is the only game whose setup starts with game options, with "Who's playing?" second, and
   Start is below the fold (`takeaway-setup-ipad.png`). Fix: put Start at the end of the first card, or make it sticky at the
   bottom.
2. [Confusing] Setup: it defaults to 3 players, although the text below says "The tricks are made for 2 players"
   (`takeaway-setup-ipad.png`). Fix: default to 2 players for this game.
3. [Confusing] Matchsticks: no count of sticks left appears anywhere (`ta-land-chromium-skip-Matchsticks-mid.png`). Race shows the
   total and Nim shows a count under each row. To find the trick (leave 1, 5, 9, 13, 17) she must count up to 20 sticks every turn.
   Fix: a large "17 left" number at the tray edge.
4. [Delight idea] Matchsticks end: the tray is empty, so "Look at the board first" shows nothing (`ta-land-chromium-skip-Matchsticks-clue.png`).
   Fix: at the end, redraw all 20 sticks coloured by who took them, grouped in rounds. When the winner used the trick, each round of
   two turns adds to 4, and the groups show it.
5. [Delight idea] Race, after clue 3 or "Show me the whole trick": mark the key totals (1, 5, 9, 13, 17, 21) on the board with a
   small star for the next game, so she can test the trick on the board. Only on request.
6. [Confusing] Talk about it after Nim: "Does the trick change if the biggest step is 5 instead of 3?" and "What was the total
   then?" fit Race and Matchsticks, not Nim. Fix: keep a separate question list for each mode (cross-app item 3).
7. [Polish] Resume card: "Continue your game? … 1 moves so far." Every other game says "Finish your last game?". Fix: the same
   words everywhere, and the plural helper (cross-app item 5).

### Grid Hunt: 8 / 8 / 7 / 7 / 7 / 7 / 9
First 30 s 8. Intuitive 8: the crosshair lines to the axes teach coordinates well. Delight 7. Two-sided 7. Craft 7. Consistency 7.
Thinking 9: distance diamonds plus "places that fit every clue" make taxicab distance visible.

1. [Confusing] Talk about it in "The iPad hides" mode: "Hiders: was your hiding place a good one?" appeared after a game in which
   nobody hid anything. Fix: use that question only when `G.mode === 'player'`.
2. [Confusing] Goal card: "Find the hidden treasure on the map in as few guesses as you can". In iPad mode the winner is whoever
   digs on the treasure, not who uses fewest guesses. The card also covers the clue line on iPad portrait (`gh-ipad-top.png`). Fix:
   per mode, "Be the one who digs on the treasure" / "Hide it well; find theirs in few digs", and see cross-app item 2.
3. [Polish] The compass rose is drawn over playable points around (9, 9)–(10, 10). A treasure found at (10, 9) overlaps it, and the
   money-bag icon is clipped by the frame (`gh-ipad-chromium-guide-found6.png`). Fix: move the compass into the frame margin, and
   let the found-treasure icon draw over the frame.
4. [Confusing, fair terms] The handicap ("the grown-up skips their first turn on each treasure") exists only in the rule book; the
   app does not enforce it. Fix: a setup option, "Head start: Nobody / Shakti", tied to the name. That player digs twice before
   anyone else on each treasure, and the end screen says so.
5. [Polish] iPad portrait: the page is 45 px taller than the screen. When it scrolls, the scorebar slides under the header and the
   scores disappear (`gh-ipad-chromium-guide-dug3.png`). Fix: size the map to fit the viewport with the controls (about 680 px
   instead of 720), or move the guesses list behind a "Guesses" toggle.
6. [Delight idea] Found: for one second, redraw every clue's diamond (or circle) so they visibly cross at the treasure, with the
   line "Every clue meets here". That is the payoff of the logic.

### Number Line: 8 / 8 / 7 / 8 / 8 / 8 / 8
First 30 s 8. Intuitive 8: tap, drag, ◀ ▶ and Lock all work. Delight 7: the star and the gap lines are good. Two-sided 8: the pass
covers are clear. Craft 8. Consistency 8. Thinking 8: the per-player spot-on zone is a good handicap.

1. [Confusing] Talk about it on Medium: "Did anyone use a trick for negative numbers?" appeared, but Medium has no negative numbers.
   Fix: filter by level (cross-app item 3).
2. [Confusing] 1180×820: the result list pushes Next round below the fold (`nl-land-chromium-skip-reveal1.png`). Fix: in landscape,
   put the result rows in a column beside the explanation, or shorten the rows to one line each.
3. [Delight idea] Fractions on reveal: when the number is 3/4, divide the ruler into 4 equal parts and shade 3 of them for a moment
   (`nl-ipad-chromium-guide-reveal3.png`). This shows why the star is where it is, in Grade 4 terms.
4. [Polish] Advanced: "1 2/3 = 5/3 ≈ 1.667 ≈ 166.7%" (`nl-phone-webkit-skip-AdvancedShakti-reveal1.png`). A percent above 100 does
   not help on a 0–2 line. Fix: "1 2/3 is 5/6 of the way along this line" (the same phrasing as "30 is 3% of the way").
5. [Polish] Marks always show as decimals ("marked about 0.59") even when the target is a fraction. Fix: show marks in the target's
   form, or both: "about 0.59 (a bit more than 1/2)".
6. [Polish] The "FIND THIS NUMBER" tag has a hollow circle on the left that looks like a radio button
   (`nl-ipad-chromium-guide-number1.png`). A child may tap it. Fix: fill it as a punched hole with a short string, or remove it.

## 3. Cross-app observations (for the platform fixer)

1. **`TD.fx.drag` z-index** (td-fx.js, `zIndexBoost: !isSvg(el)`): any HTML piece that is pressed stays at z-index 1000+. That is
   above the end card (100), pass covers (100), the guide (110) and the update bar (95). It is visible in Product Four. Sea Battle's
   tray buttons are rebuilt on repaint, so the risk there is low. Check every drag game where a pressed HTML piece survives a pass
   cover, because that would leak a secret. Fix: `zIndexBoost: false`; set a temporary z-index of 50 during the drag and clear it on
   release or cancel.
2. **The goal card covers the first control or the game's own instructions:** the Product Four strip, Factor Grab's banner and
   status, Digit Dash's goal panel on phone, Grid Hunt's clue line. It lets taps through, but the child cannot see what she is
   tapping. Fix: skip the card when the game shows its own goal element (`.dd-goal`, `.ff-goal`), and in `place()` count buttons
   and `.turn`/status lines as "board", so the card avoids them.
3. **Talk-about-it questions need settings filters.** `TD.gameOver` already accepts `opts.questions`. Allow debrief entries of the
   form `{ q, when: (settings) => bool }` and have games pass their settings. Cases found: Grid Hunt (iPad mode), Number Line
   (Medium), Take-Away (Nim), Showdown (second chances off).
4. **End card emoji:** 🎉 shows when the iPad wins and when everybody ties. Principle 7 asks that a loss be named kindly. Fix: 🤝
   for a tie; for an iPad win, 🧩 with the game's "each loss shows a bit more of the trick" line as the title.
5. **Plural helper:** "1 moves so far" (Product Four, Factor Grab, Take-Away) and "1 numbers taken" (Fifteen). Add `TD.plural(n, 'move')`.
6. **"👀 Show me how" sits in three different places:** under the card (Product Four, Factor Grab, Fifteen, Pig), inside the card
   above Start with a caption (Target, Digit Dash, Grid Hunt, Number Line), and on a second screen (Showdown). Pick one.
7. **Resume wording:** "Finish your last game?" everywhere except Take-Away's "Continue your game?".
8. **Landscape result screens taller than 820 px** (Target, Number Line, Pig with the thinking panel). A shared two-column result
   layout for `.wide` would fix all three.
9. **The end card waits on a GSAP tween** (`TD.fx.wait(900).then(card)`). If animation frames are throttled (Low Power Mode, a
   half-hidden tab), the card comes late; in headless WebKit it took over 5 s. Fix: race the tween against a `setTimeout` of the
   same length.
10. **Header:** the iPad says "How to play" but the phone says "Rules". The phone back button is a bare "‹", and 🧢 has no label or
    tooltip. A child does not know what the cap does. Fix: label it "🧢 Think" on the iPad.
11. **Name lists:** "A tie: Shakti and Appa and Amma". Add `TD.names.join(['Shakti','Appa','Amma'])` → "Shakti, Appa and Amma".
12. **Fair terms across the app:** head starts exist in five forms (Product Four "Player 2 needs five", Digit Dash "Head start for
    player 1", Number Line spot-on by name, Target harder target, rule-book-only in Grid Hunt). One shared setup control,
    `TD.headStart(names)`, which always shows names and is never seat-based, would make these consistent.

## Counts

Blocks 0 · Confusing 28 · Polish 23 · Delight ideas 17 (68 game observations), plus 12 cross-app items.
