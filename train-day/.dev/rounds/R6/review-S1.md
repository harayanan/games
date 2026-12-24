# R6 review, slice S1: the 12 Play-together games

Mystery, Game Inventor, Robot Parent, Inventor's Pitch, Table Talk, Window Spotter, Good Guess, Name Place Animal Thing,
Secret Rule, Sketch and Guess, Seated Charades, 20 Questions. Review only; no app files were edited.

Screenshots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S1-work/shots/` (paths below are relative to it).
Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S1-work/` (`h.js` harness with real touch taps; `f1-*`, `f2-*`, `f3-*`, `x-*`).
Every game was played to its end card in WebKit at 820×1180 with the guided first turn taken, then at 1180×820 and
390×844 with the guide skipped. Take back, Play again and leave-and-resume were tried wherever the game offers them.
There were no page errors from any of the 12 game files.

## 1. Slice summary

1. The slice is in good shape on rules, pass covers and thinking prompts. Every pass cover names the receiver, waits for a tap and keeps the secret out of the DOM. Secret Rule, Mystery, 20 Questions and Good Guess score 9–10 on thinking value.
2. The weakest point is the hand-off back to the table at the end of a timed phase. Timers end almost silently (sound starts off), face one seat, and keep running under overlays. This affects 7 of the 12 games.
3. Table games have no take-back, although slips are more likely here than on a board: a wrong "Guessed by" name, a one-tap "Give up", NPAT Save, a Good Guess typo, or a Spotter stamp on the wrong card.
4. Two games leak or mis-score. Robot keeps the secret target on an open screen through the 2–6 minute writing time, and Robot's Finish declares a winner when one player has never been the Coder.
5. A flat iPad reads from one side only in all 12 games. A shared "↻ Turn" for the main card plus mirrored timer digits would close most of that gap.

**The 3 most important things to fix in the slice**

1. **Make time-up impossible to miss (C1, platform).** `TD.timer` needs a bell that is on by default and separate from game sounds, a coral card for the last 10 s, and a full-card "⏰ Time's up" wash at 0. This covers NPAT, Sketch, Charades, Pitch, Robot, Good Guess and Spotter.
2. **Add take-back and confirm to table actions (C5, platform plus 7 games).** Use `TD.confirmTap` for reveals that end a round (20 Questions Give up, Secret Rule Show the rule). Use a "Wrong name? / Fix last round" pattern for score entries (Sketch and Charades Guessed by and co-op got it, NPAT Save, Good Guess guesses, Spotter Race stamps).
3. **Robot Parent: hide the target during writing and make Finish fair.** After about 8 s, swap the target for a "Hold to peek" card back with the SVG removed from the DOM. When Coder turns are unequal, Finish offers "Play Amma's turn" or "Finish anyway (no winner)".

## 2. Scores

Lenses in order: First 30 s / Intuitive play / Delight / Two-sided and table / Visual craft / Consistency / Thinking value.

| Game | Scores | Main reason for the lowest score |
|---|---|---|
| Sketch and Guess | 8/6/7/6/7/8/8 | Guessed-by can't be corrected; timer faces one side |
| Seated Charades | 8/6/7/6/7/7/7 | Same engine as Sketch; co-op "got it" has no undo |
| 20 Questions | 9/7/8/7/8/8/9 | One-tap Give up beside Someone guessed it |
| Secret Rule | 7/5/8/7/7/7/10 | Number entry needs "Next ›" between numbers; one-tap Show the rule |
| Name Place Animal Thing | 8/7/7/6/8/8/7 | Silent time-up; Save can't be undone |
| Window Spotter | 8/7/8/6/8/7/8 | Race stamps go to the open card with no confirm |
| Good Guess | 8/8/8/6/8/8/9 | No fix for a mistyped guess; counting by memory |
| Mystery on the Night Train | 8/8/9/7/7/8/10 | End card lands on top of "Tell the story first" |
| Table Talk | 8/8/6/5/8/8/6 | One reading direction; "Guess first" has no payoff |
| Robot Parent | 7/8/6/6/7/8/9 | Target on open screen; Finish unfair with unequal turns |
| Inventor's Pitch | 8/7/7/6/7/7/8 | Pitch screen drops the problem and twist; misworded final cover |
| Game Inventor | 7/7/7/5/8/8/8 | Example answers ignore the dealt kit and goal |

Counts by severity, per-game observations (128): **Blocks 8, Confusing 36, Polish 60, Delight idea 24.**
Cross-app items (section 3): Blocks 2, Confusing 8, Polish 12, Delight idea 2, plus one device check and one "keep".

## 2a. Per-game observations

Each game section gives the lens scores with one line of why, then the observations in the form
`[Severity] Size/state — what was seen (screenshot) — why it matters — fix`.

### Sketch and Guess (`sketch`)

Lens scores: First 30 s **8** · Intuitive **6** · Delight **7** · Table **6** · Visual **7** · Consistency **8** · Thinking **8**
1. First 30 s 8: the guide offer, a named "Pass to Shakti" button and a named cover make the first turn self-running.
2. Intuitive 6: a wrong "Guessed by" tap cannot be undone, and time-up is silent and easy to miss.
3. Delight 7: the card flip and "+1 Appa / +1 Shakti" chips are good; the end has nothing to look back at.
4. Table 6: covers are clean; with the iPad flat, the timer and buttons face one side only.
5. Visual 7: clear hierarchy, but the bottom 45% of an iPad portrait screen is empty in every state.
6. Consistency 8: same covers, setup and end card as the rest; the result banner turns grey instead of a player colour.
7. Thinking 8: per-player word level, "what gave it away?" after each word.

Observations
1. [Blocks] 820 and 1180, after tapping a "✅ Guessed by" name — the result screen has only "Next turn ›"; there is no way to correct a wrong name (sketch-A820wk-13-result.png). The two name buttons sit side by side with 64 px height, and the person tapping is usually the drawer, mid-drawing. One slip gives a point to the wrong player for the rest of the game. — Fix: on the result card add a ghost button "Wrong name?" that opens the same name list; choosing another name does `scores[old]--, scores[new]++`, updates the chips and the talk line, and re-saves. Keep it until "Next turn" is tapped.
2. [Confusing] 820 playing, sound off (the app default) — when the clock reaches 0 the only signal is the card flipping and the banner text changing; the 5-second ticks and the done beep are muted (TD.timer uses TD.beep). The drawer is looking at paper and the guessers are looking at the drawing, so nobody sees time run out and guessing continues past 0. — Fix: in TD.timer, when `left <= 10` add a class to `document.body` that pulses a 10 px orange inset border around the viewport; at 0 show a full-width "Time's up: pencils down" band for 2 s. Optionally a per-timer "🔔" toggle that plays tick/done even when the app is muted.
3. [Confusing] 820 playing, iPad lying flat between players — the timer (≈60 px digits) and the "Guessed by" buttons face only the drawer's side (sketch-A820wk-10-playing.png). Guessers across the table read 0:56 upside down. — Fix: in portrait ≥600 px, use the empty lower half for a second copy of the digits and bar rotated 180° (read-only), so both edges of the table can read the time; keep the buttons on the near side.
4. [Polish] 820 all play states — content ends at y≈730 of 1180; the word on the face card is 3.2 rem in a half-width column (sketch-A820wk-07-ready-guide2.png, -10-playing.png). — Fix: in portrait ≥600 px, stack full width: card (word at 4.5 rem), then timer, then the guess buttons, which also puts the buttons nearer the bottom edge where a hand rests.
5. [Polish] 820 result — the turn banner goes grey ("Appa guessed it.") (sketch-A820wk-13-result.png). Colour carries ownership everywhere else. — Fix: `banner.set(players[gi], title)` for a guess; keep grey only for "Time's up."
6. [Polish] 820 Skip during a running clock — the cover reads "Pass to Shakti" while Shakti already holds the iPad (sketch-A820wk-14-skip-cover.png). It costs a tap and a moment of "pass to whom?" while the clock runs. — Fix: when the receiver is the current drawer, title the cover "New word for Shakti" and the button "Show me".
7. [Polish] 820 playing — Reset is hidden to stop extra time, but Pause stays and nothing tells the guessers the clock is paused. — Fix: when paused, overlay "Paused" on the back card and change the banner to "Paused: tap Resume", so a pause is visible to the table.
8. [Delight idea] End card and "👀 Look at the board first" — there is nothing to look at: the screen shows only "Appa wins!" (sketch-A820wk-17-over-peek.png), while the debrief asks "Which drawing was the cleverest?". — Fix: keep `G.log = [{w, drawer, guesser|null}]` and show it on the game-over card as chips ("boat · Shakti → Appa", "bicycle · skipped"), so each person can hold up the matching drawing from the paper. This is the table's "board".
9. [Delight idea] Result after a right guess — add one line "Hold up the drawing" above the talk prompt, so the reveal happens on paper, where the work is.
10. [Polish] 390 versus playing (WebKit) — fits without scrolling, timer and both name buttons visible (sketch-P390wk-03-playing.png). No change needed; noted so the fix in 4 is scoped to ≥600 px portrait.

---

### Seated Charades (`charades`)

Same engine as Sketch (byte-identical engine section), so Sketch observations 1, 2, 3, 5, 6, 7 apply here too and are not repeated. Charades-specific ones below.

Lens scores: First 30 s **8** · Intuitive **6** · Delight **7** · Table **6** · Visual **7** · Consistency **7** · Thinking **7**
1. First 30 s 8: same clear named pass and Start the clock as Sketch.
2. Intuitive 6: co-op hides the word that was being acted when time runs out; no undo for a mis-tap.
3. Delight 7: flips and count-ups work; co-op end is abrupt.
4. Table 6: the actor's hands are busy; time-up is silent with sound off, which matters more when players must stay quiet.
5. Visual 7: landscape leaves the right column mostly empty; small grammar slips.
6. Consistency 7: co-op end card says "winner and loser".
7. Thinking 7: debrief and per-word "how else could you show it?" are good.

Observations
1. [Confusing] 820 co-op, clock reaches 0 during a word — the end screen lists only the guessed words ("cat · rowing a boat · sneeze") and never shows the word that was being acted (charades-D820wk-03-after.png). The first thing the table says at time-up is "What was it?". — Fix: keep the current item in `C.cur` when `playing(item)` runs; in `done()` flip the back card to the face and add "Last word: grapes" above the list.
2. [Blocks] 390 and 820 co-op — "✅ Appa got it" is a single big button with no undo; a tap by a guesser's elbow counts a word and moves the iPad on (charades-C390-05-playing.png). Same root as Sketch 1. — Fix: after "got it", keep a 4-second "↶ Not yet" chip on the pass cover that does `C.got--, C.words.pop()` and returns to the same word.
3. [Polish] 390 co-op, mid-count — the counter reads "1 words guessed" while the number rolls (charades-C390-06-got-mid.png): the label is built once when `C.got` was 0. — Fix: in the got-it handler, set the label text to `C.got === 1 ? 'word guessed' : 'words guessed'` before starting the count.
4. [Confusing] 820 co-op end — the Talk card says "Everyone answers, winner and loser." in a game with no winner (charades-D820wk-02-timeup.png). — Fix: see cross-app C15.
5. [Polish] 1180 playing — the timer sits under the card in the left column; the right column holds two buttons and then 450 px of empty space (charades-B1180-04-playing.png). From the opposite seat the timer is far and small. — Fix: at landscape ≥1000 px, put the timer top-right above the name buttons at 6 rem.
6. [Polish] 390 co-op playing — the page scrolls 26 px and the rule line is cut at the bottom edge (charades-C390-05-playing.png). — Fix: at ≤520 px hide the rule line under the buttons during play; it is already printed on the word card.
7. [Delight idea] Co-op end says "Play again and try to beat 3", but the next round shows no target (charades-D820wk-03-after.png). — Fix: pass the last total into `coop(players, null, best)` on Play again and show "Beat 3" under the words-guessed counter. In-session only, nothing stored across days, so no hook.
8. [Delight idea] Charades ends a word on a tap; there is no shared moment. — Fix: on a guess in versus, show the guessed word face-up with the line "Do it once more, together" so the whole table acts it at once (still seated, still silent). Costs one line of text.
9. [Polish] Resume in co-op works: reload stops the clock and Continue offers "Pass to Appa" with 4:55 left (charades-C390-10-resumed.png). The grey banner "Together: 1 word so far" could use the next actor's colour. — Fix: `head(..., players[C.di])`.

---

### 20 Questions (`twenty`)

Lens scores: First 30 s **9** · Intuitive **7** · Delight **8** · Table **7** · Visual **8** · Consistency **8** · Thinking **9**
1. First 30 s 9: mode choice, named cover, "Hide card and start", guided first answers.
2. Intuitive 7: "Give up: show it" ends a round in one tap; person mode keeps no record of the questions.
3. Delight 8: answer colour flies into its pip; in iPad mode the field fades and the found picture glows.
4. Table 7: answerer owns the buttons; the shared counter faces one side; covers are quick.
5. Visual 8: clean at all sizes; one cramped button in landscape, unnamed pictures on the phone.
6. Consistency 8: 2-player grammar slip; non-secret picker styled as a pass cover.
7. Thinking 9: "Still possible: 18 of 55", good split / lopsided verdict, and the halving puzzle at the end.

Observations
1. [Blocks] 820 and 390 person mode, playing — "Give up: show it" sits directly beside "🙋 Someone guessed it" and ends the round on one tap: the card flips face up for everyone and no points are given (twenty-A820wk-06-play4.png, twenty-P390-02-play.png). There is no confirm and no undo. — Fix: make it a two-tap control: the first tap turns the button into "Sure? Show the card" for 3 s; only the second tap calls `end(-1)`. Use the same helper for Secret Rule (see there).
2. [Polish] 390 person mode, 2 players — the banner reads "Appa ask. Shakti answers." (twenty-P390-02-play.png). — Fix: `others.length === 1 ? ' asks. ' : ' ask. '`.
3. [Confusing] 820 person mode after 10+ questions — the iPad keeps only coloured pips; which question got which answer is lost (twenty-A820wk-13-q20.png). Guessers repeat questions and the reveal's "Which question helped the most?" has nothing to look at. — Fix: hand this to paper: add to the first guided step "Guessers: write each question on paper and put ✅ or ❌ next to it", put a small number 1–20 inside each pip so the paper list and the pips line up, and add the same line to the tip rotation.
4. [Polish] 820 "🙋 Someone guessed it" — the picker uses the full-screen pass-cover style in dark teal (twenty-A820wk-10-who.png). Nothing is secret here, and the look teaches "pass the iPad". — Fix: show it as the bottom sheet this game already uses (`.tw-sheet`) titled "Who named it?", over the visible game.
5. [Confusing] iPad flat between two players, person mode — the answerer taps Yes/No on their side; the "4 of 20" counter faces the answerer, so the guessers, who need the count most, read it upside down (twenty-A820wk-06-play4.png). — Fix: duplicate the count as a small 180°-rotated "4 / 20" at the top edge of the counter card (portrait ≥600 px only).
6. [Confusing] iPad mode, own question left untyped — the trail at the end shows "2. Your own question No" (twenty-B1180-13-after.png), so "Which one cut out the most things?" cannot be answered. — Fix: when the text is empty, log a summary from the marks: "Yes for 19 (tree, cactus, banana…)", built from the `yes` list that `askOwn` already records.
7. [Polish] 1180 iPad mode — "✍️ Our own question" wraps to three lines in a half-width button while "📋 Question list" wraps to two (twenty-B1180-05-answered.png). — Fix: at that layout put the two buttons in one column, or shorten to "✍️ Own question".
8. [Polish] 390 iPad mode, marking — picture names are hidden, so marking relies on emoji alone (teapot, frying pan, torch, laptop vs phone) (twenty-C390-03-marked.png). A wrong mark gives a wrong answer. — Fix: at ≤520 px keep names at 0.6 rem with 5 columns instead of 6, or show the name in the mark count bar for the last tapped picture ("✓ teapot").
9. [Confusing] iPad mode end card — "Everyone answers, winner and loser." in a team game (end text logged for twenty-B1180). — Fix: see cross-app C15.
10. [Delight idea] iPad mode reveal — the trail lists questions but not their effect. — Fix: add the field size after each answer to the trail ("Is it an animal? No · 55 → 37"), and bold the biggest cut. This answers the reveal question with data she can check.
11. [Delight idea] Person mode reveal — "Appa guessed it in 3 questions" (twenty-A820wk-12-reveal.png). Add a line for the answerer: "Shakti, which question was hardest to answer?" (already in the debrief list; show it here at the moment it applies).
12. [Polish] Resume in person mode works and the secret stays hidden on Continue (twenty-A820wk-15-resumed.png); the round, log and pips come back. No change.

---

### Secret Rule (`secretrule`)

Lens scores: First 30 s **7** · Intuitive **5** · Delight **8** · Table **7** · Visual **7** · Consistency **7** · Thinking **10**
1. First 30 s 7: the guide is clear, but it types the first test for her, so the hardest input is never taught.
2. Intuitive 5: one-digit numbers merge (5, 3, 1 becomes 53 and 1); "Show the rule" ends a rule in one tap.
3. Delight 8: tiles fly into the result, the badge lands, "😮 Surprise" pops; the rule card reveal reads well.
4. Table 7: person mode is good on paper; Race has no fair way to settle who said it first.
5. Visual 7: 820 clean; phone scrolls the example away; person timer shows Reset.
6. Consistency 7: timer controls differ from Sketch/Charades; Together end card says "winner and loser".
7. Thinking 10: predict-then-test, surprises, the four-set check and the Wason fun fact are the best in the slice.

Observations
1. [Blocks] 820 iPad mode, typing a test — single-digit numbers do not move to the next box: tapping 5, 3, 1 gives "53 | 1 | _" and tapping 2, 4, 6 gives "24 | 6 | _" (secretrule-A820wk-07-typed.png). The predict buttons stay disabled with no message, and on the next try my test went in as "53 · 1 · 30" instead of the intended set (secretrule-A820wk-10-tests.png). A child who sees the wrong set may not notice and then reasons from a test she did not mean. The guided turn fills in 1, 2, 3 for her, so it never shows the "Next ›" key (secretrule-A820wk-03-guide2.png). — Fix: (a) make "Next ›" a full-width key under the pad labelled "Next number ›", (b) when a box holds one digit and has focus, show "Tap Next number for a one-digit number" under the boxes, (c) change guide step 2 to ask her to type "5, Next number, 3, Next number, 1" instead of pre-filling.
2. [Blocks] 820 and 1180 iPad mode — "🔓 Show the rule" is a large yellow button beside "Check my idea" and reveals the rule on one tap, ending the puzzle (secretrule-A820wk-10-tests.png → -14-reveal.png). In Race, any player's slip ends the rule for all. — Fix: the same two-tap helper as 20 Questions 1 ("Sure? Show the rule"); in person mode apply it to "🔓 Show the rule" too.
3. [Confusing] 1180 Race — the iPad cannot tell who said the rule first, so a player says a rule aloud, someone taps Show the rule, and then the table picks a name (secretrule-B1180-06-race-reveal.png → -07-race-judged.png). A wrong spoken guess still reveals the rule to everyone. The rule book's handicap ("a grown-up must get all four right in Check my idea first") is not enforced. — Fix: in Race, make Check my idea the way to score: 4 of 4 right reveals the rule and gives the checker the point automatically ("Appa cracked it with 4 of 4"); fewer ends that player's turn without a reveal (current behaviour). Keep "Show the rule" only as the two-tap give-up for everyone.
4. [Confusing] 390 person mode — the iPad records only ✅/❌ marks, not what was tested (secretrule-C390-07-marks.png). With words and drawings as tests, the guessers need the list to reason. — Fix: change the blue "How to test" card text to "Guessers: write each test on paper under ✅ fits or ❌ doesn't fit. Shakti taps the answer here.", and number the marks in the strip (1 ✅, 2 ❌, ...) so they line up with the paper.
5. [Polish] 390 person mode — the 5-minute timer shows a Reset button (secretrule-C390-07-marks.png); Sketch and Charades hide Reset mid-turn for the reason that it hands out extra time. — Fix: add `.game-secretrule .timer .btn.ghost { display:none }`, or a TD.timer option (cross-app C3).
6. [Polish] 390 person mode — the page scrolls to 1032 px; "🙋 Someone guessed it", "Show the rule" and "Rule Maker: peek" are below the fold (secretrule-C390-09-takeback-full.png). — Fix: at ≤520 px use the timer's `small` look without buttons (digits and bar on one line) and move the 💡 tip below the action buttons.
7. [Polish] 390 iPad mode — after a test the page scrolls so the example "This set fits the rule" is off screen (secretrule-P390-04-result.png). The example is the anchor for every idea. — Fix: at ≤520 px make the example card a slim sticky strip under the header (tiles only, 40 px high).
8. [Polish] 1180 Race — the page is 14 px taller than the viewport and shifts when a result lands (secretrule-B1180-03-test-mid.png shows the scorebar cut at the top). — Fix: at heights ≤820 px reduce `.sr-pad .btn` height by 6 px or drop the "Tap three numbers" line into the box placeholder.
9. [Confusing] 1180 setup — Start is below the fold under five option rows, with no sign that more is below (secretrule-B1180-01-setup.png). — Fix: see cross-app C9.
10. [Confusing] 820 Together end card — "Everyone answers, winner and loser." (secretrule-A820wk-16-over.png). — Fix: see cross-app C15.
11. [Delight idea] Reveal — when the rule card appears, briefly glow each 😮 row in the log in turn, one per 300 ms, then ask "Which surprise taught you the most?". The question is there already; this points the eyes at the evidence.
12. [Delight idea] Person mode pick — the three idea cards with "Fits / Doesn't fit" examples are well made (secretrule-C390-03-pick.png). Add a fourth slot "Your rule about the train" with 3 examples from the trip (windows, stations, things in the carriage) so a child Rule Maker uses what is around her.

---

### Name Place Animal Thing (npat)

Lens scores: First 30 s **8** (the yellow Spin button and "Write these headings across the top of your paper" make the first move plain) ·
Intuitive **7** (the time-up moment is easy to miss; Save cannot be undone) · Delight **7** (the spin and the tile glide are good; time-up
and the result are flat) · Table **6** (the letter is the one shared thing and some letters read differently upside down; the timer ends
silently) · Craft **8** (no page scroll on iPad, targets ≥44 px, sheets line up by heading) · Consistency **8** · Thinking **7** (good
"cleverest answer" prompt; scoring by player, not by heading).

1. [Blocks] All sizes, writing time → time up — With sound at its default (off), the only signal is a 2 px coral border and a small
   "⏰ Time's up. Pencils down." banner below the timer (`npat-timeup-03-timeup.png`). — Everyone is writing on paper with their heads
   down; nobody is looking at the iPad, so the round overruns, and whoever happens to glance up decides when it ends. This is the one job
   the iPad has in this game. — Give `TD.timer` a bell that plays even when game sounds are off (see cross-app C1). On time-up, also fill
   the whole stage with the coral colour for 1.5 s and scale the digits up, so a glance from any seat catches it.
2. [Confusing] iPad flat between two people, letter screen — The letter tile is the only shared information and reads correctly only
   from one side. With Q, X, Z, Y left out, M and W are both still in the pool, and W upside down reads as M (`npat-820g-07-guide5-writing.png`
   shows W). — The far player can write a whole round on the wrong letter. — Underline the letter (as the app already does for 6/9 on
   face-to-face boards), or print a small copy of the letter rotated 180° in the tile's top corner, or add a word under it ("W as in
   Water").
3. [Confusing] Score screen, any size — "Save scores and start round 2" is always enabled. Empty squares silently count as 0, and there
   is no way back after Save (`npat-1180-06-score.png`). — One early tap by a 9-year-old wipes a sheet's points for the round, and the
   game gives no way to fix it. — If any square is empty, Save first asks "Amma's Thing is empty. Count it as 0?" Also add "Fix last
   round" on the next round screen until the next spin, which reopens the previous score sheet.
4. [Polish] Guided turn, 820 WebKit — Step 3 ("When the time is up, tap Score this round") appears right after Start and keeps the screen
   dimmed, with a "Got it" bubble, for the whole 90 s writing time (`npat-820g-07-guide5-writing.png`). — The live timer sits under a grey
   veil while people are meant to glance at it. — Make the last step a short toast that does not dim the screen, or wait to show it until
   the timer ends.
5. [Polish] Spin, 820 — While it spins, the tile is dark teal with letters at 55% white (`npat-820g-05-guide3-letter.png`, mid-spin "E").
   — The slowing flicker is the bit of suspense the table watches, and it is low contrast. — Draw the flicking letters in full white and
   change only the tile colour when it lands.
6. [Polish] 390 phone, score screen — The three sheets stack, so scoring "one heading at a time" means scrolling up and down between
   sheets (`npat-390-07-scored.png`). — The score screen's own instruction cannot be followed on the phone without a lot of scrolling. —
   Below 600 px, show one heading at a time with all players' 10/5/0 rows under it, plus Next heading.
7. [Polish] Round screen — The scorebar highlights the spinner, but nothing says that is what the highlight means
   (`npat-820g-11-round2.png`). — It reads as "Appa is winning" or "Appa's turn to write". — Add "🎲 spins" under the highlighted name,
   or drop the highlight here and rely on the "Appa: tap Spin" line.
8. [Polish] Final table, 820 — The end table and the card are fine, but there is a large empty area under them, and "One more round" sits
   beside Play again with equal weight (`npat-820g-13-over-board.png`). — "One more round" looks like a way to keep going, which pulls
   against the natural end. — Move "One more round" under the table as a small ghost link.
9. [Delight idea] Score screen — The "💬 name the cleverest answer someone else wrote" prompt is good, but nothing records it. — Add one
   ⭐ per player per round ("Give a star to the cleverest word"). Show the stars in the final table next to the points, without counting
   them in the score. This gives the debrief question "most surprising answer" something to point at.
10. [Delight idea] Time-up — The tile could flip to "✏️ Pencils down" for a second, then back to the letter, with a soft chime. This makes
    a clear moment for the table without adding noise.

---

### Window Spotter (spotter), Team and Race

Lens scores: First 30 s **8** (the setup is clear; the guide explains lines and challenges) · Intuitive **7** (unfamiliar items have no
"what to look for"; in Race, a tap lands on whichever card is open) · Delight **8** (stamps fly from the name, lines light up, Wonder
questions send eyes outside) · Table **6** (the card reads one way on a flat iPad; the challenge clock ends silently) · Craft **8** (no
scroll on iPad; phone labels too small) · Consistency **7** (the Team end card says "winner and loser") · Thinking **8** (range guesses,
"which finishes a line?" for the wild stamp).

1. [Confusing] All sizes, card — Some squares are hard to picture before you have seen one: "Phosphate train" shows a grey rock 🪨,
   "Green-tiled roof" a green square 🟩, "Stork's nest" a log (`spotter-team-820g-03-guide-2.png`, `spotter-team-390-06-line.png`). The
   explanation (the Wonder) appears only after the square is stamped. — Shakti cannot look for a thing she cannot picture, and asking an
   adult takes the game away from her. — Add a short `look` line to each item ("Long open wagons of grey-white rock") and show it in the
   "Who spotted?" sheet. Also show it on a long press of any square.
2. [Confusing] Race mode, any size — Tapping a square stamps it on whichever card is open, with no check and no "who spotted?" sheet
   (`spotter-race-1180-09-challenge-count.png`, the card is Shakti's). — When Appa spots a camel while Shakti's card is showing, it lands
   on Shakti's card. In a race this causes a fair-play argument. — In Race, open the same bottom sheet as Team mode: "Stamp Camel on
   Shakti's card?", with the owner's name in their colour, "Someone else saw it too ✓" and Cancel.
3. [Confusing] Race challenge, 1180 — During the 15-minute count, "Who guessed closest?" and the name buttons show from the first
   second. The guesses live only on paper ("Write the guesses down so nobody can change theirs") (`spotter-race-1180-09-challenge-count.png`).
   — The table has to remember the guesses, do the comparison itself and then pick, while the iPad shows a choice that is not yet due.
   Good Guess already does this job properly. — Reuse Good Guess's per-player number boxes for the guesses. Hide the picker until time
   is up or "We have counted" is tapped. Then type the real count and let the iPad name the closest (ties allowed).
4. [Polish] Team mode end card, 390 — The card says "Everyone answers, winner and loser." in a co-op mode with no winner
   (`spotter-team-390-16-over-full.png`; text logged). — It is a small wrong note at the moment of a shared success. — In `TD.gameOver`,
   when `winner` is not in opts, use "Everyone answers." (see cross-app C15).
5. [Polish] All sizes, stamped squares — The ✓ stamp is a large ring over the picture and half the label (`spotter-team-820g-07-line.png`).
   After a few hours the card is a grid of rings, and you cannot read back what you found. — The debrief asks "What was the hardest square
   to find?", so the card should still read well at the end. — Shrink the stamp to a 40% badge in the top-left corner and tint the square
   in the spotter's colour (the tint is already there). Keep the label fully visible.
6. [Polish] Wild-stamp mode, 1180 — The squares that can take the wild stamp get only a thin gold border; the instruction lives in the
   status line (`spotter-race-1180-12-wild-mode-later.png`). — The choice ("Which is hardest to see? Which finishes a line?") is the
   thinking moment, and the board does not make it stand out. — Dim the stamped squares to 50% and give the empty ones a slow gold pulse.
   Mark any square that would finish a line with a small "→ line" tag only after a second tap on "Show me", so the hint stays behind a tap.
7. [Polish] 820 WebKit, entering wild mode — In a mid-transition frame, the Wonder card overlaps the button row while the status line
   grows to two lines (`spotter-team-820g-12-wild-mode.png`). — The Cancel wild stamp button moves under the finger. — Reserve two lines
   of height for `.sp-status` (the rule from LEARNINGS round 0) so the side column does not reflow.
8. [Polish] 390 phone, card — Square labels are about 10 px ("Three-wheeled motorbike", "Someone riding a donkey")
   (`spotter-team-390-06-line.png`). — They are hard to read at arm's length on a moving train. — Set a minimum label size of 12 px with
   two lines allowed, and shrink the emoji instead.
9. [Polish] iPad flat on the table — The card faces one side only. In Race, each player keeps turning the iPad to read their own card. —
   Add a small "↻ Face me" button on the ticket header that turns the card 180° (it can be stored per card owner, as face-to-face games
   store the far seat by name).
10. [Polish] 1180, first screen — The goal card covers the Race tabs and the status line until the first touch
    (`spotter-race-1180-02-card.png`). — The tabs are the first thing to learn in Race. — Place the goal card over the grid's centre, or
    below the tabs.
11. [Delight idea] Make it yours — Let Shakti replace one square per card with her own item (type a word, pick one of 12 emoji). Her
    square gets a dotted border. This follows principle 6, and the debrief question "What did you spot that was not on any card?" feeds
    the next card.
12. [Delight idea] Finish for today — Before the end card, show the stamped squares in the order they were found, as a short strip with
    times ("10:42 Camel · 11:05 Stork"). This gives the "turning point" talk a real timeline. The data needs only a timestamp per mark.

---

### Good Guess (goodguess)

Lens scores: First 30 s **8** (the reader's name, the question card and the "write on paper first" line are clear) · Intuitive **8** (a
typo cannot be fixed after the reveal; the stretched scale can mislead) · Delight **8** (the answer flip, dots arriving on the line, the
ring on the closest guess, How and Wonder cards) · Table **6** (the question reads one way; counting rounds end silently) · Craft **8**
(no scroll on iPad portrait; phone hides the main button) · Consistency **8** · Thinking **9** ("How could you work it out?", the "Stuck?"
thinking question, the 25% handicap).

1. [Confusing] Reveal, any size — Nothing lets you correct a guess once "Show the answer" is tapped. A slip such as 4500 for 450 scores
   0 and stays (`goodguess-820g-04-typed.png` → `goodguess-820g-07-reveal-full-0.png`). — Guesses are copied from paper by three people
   taking turns at one keyboard, so slips will happen, and the loser feels cheated by the device. — On the reveal, add "✏️ Fix a guess",
   which goes back to the input screen with the values kept. Allow it only while the guess on paper matches (an honour rule; say so in
   one line).
2. [Polish] Input boxes — Big numbers show as raw digits ("4500"), with no grouping while typing (`goodguess-820g-04-typed.png`). — A
   9-year-old typing 1000000 miscounts zeros; the result card formats "4,500" only after the reveal. — Under each box, echo the parsed
   value with thousands separators and the unit ("= 45,000 km") as soon as it parses.
3. [Polish] Reveal with the guided turn, 820 WebKit — The guide's first reveal step starts while the result cards are still sliding over
   the number line, so the highlighted ring frames a half-built picture (`goodguess-820g-05-reveal-mid-0.png`). — The step says "The star
   is the answer", but the star and answer box are not on screen yet. — Start `tour.part('gg-reveal')` after the reveal promise resolves
   (the answer flip and the dots landing).
4. [Polish] Number line, "Stretched scale" — The dots are spread out for legibility, not to scale. In Q2 the star 7.32 sits beside
   Shakti's 24, and Appa's 600 is halfway (`goodguess-820g-10-reveal-full-1.png`). — A child reads distance on a line as distance in
   number, and the note in small grey text is easy to miss. — Draw a "≈" break mark on the line between dots that are not to scale, and
   print each dot's value under the name.
5. [Confusing] "Check it yourselves", any size — During a 30–180 s count ("How many birds in the next 2 minutes?"), the iPad shows a timer
   but no counter; the table counts in their heads, out loud (`goodguess-check-390-04-counting.png`). — Three people counting different
   birds argue about the number, and the real count gets typed from memory. — Show a large "+1" button (and a small −1) during the timer.
   Whoever holds the iPad taps once per item called out, and the total fills "Real number". This is the device doing what paper does badly.
6. [Confusing] Counting time-up — The count ends silently with sound off (same root cause as NPAT 1). Everyone is looking out of the
   window. — See cross-app C1.
7. [Polish] 390 phone, question screen — The three guess boxes stack at about 110 px each, and "Show the answer" falls below the fold
   (`goodguess-check-390-01-q.png`). — With the keyboard up, the button is two scrolls away. — At ≤420 px, put the three boxes in one row
   (each fits 6 digits at 1.6 rem), or make the button sticky above the keyboard.
8. [Polish] Question screen, flat iPad — "Shakti reads it out" is small grey text at the top right (`goodguess-820g-04-typed.png`). — The
   reader is the hand-off; the person across the table cannot see whose turn it is to read. — Put the reader's name on the question card's
   banner in their colour ("📣 Shakti reads"), large enough to read upside down.
9. [Delight idea] End screen — The final card lists only totals (`goodguess-820g-13-over-board.png`). — The debrief asks "Which answer
   surprised you most?", and by then nobody remembers the questions. — Add a short recap: each question with its answer, and the closest
   guess in that player's colour. Also name the "closest guess of the game" by percentage error, which rewards good estimating more than
   speed.
10. [Delight idea] After each reveal — The "How could you work it out?" card is shown at once. — Principle 3 says questions first. — Show
    the "How did you guess?" prompt for each player first, and reveal the worked method behind "Show the method".

---

### Mystery on the Night Train (mystery)

Lens scores: First 30 s **8** (the title card's five steps and "Start the case"; the guide points at reader labels and clue cards) ·
Intuitive **8** (clear puzzle feedback; answers protected by "Grown-up check") · Delight **9** (clue cards flip, pictures fly to the Clues
tab, the cipher wheel, the SOLVED stamp, "Tell the story first") · Table **7** (reading aloud works on a flat iPad; the ending clashes
with the end card) · Craft **7** (cramped clue grid in portrait, single long column in landscape, tiny map on the phone) · Consistency
**8** · Thinking **10** (timeline, suspect table, hunches, the accusation explained by clues).

1. [Confusing] Accusation solved, 820 — The end card (Talk about it: "Open your secret hunches…") opens at the same moment as the "🗣️ Tell
   the story first" panel, and covers it (`mystery-820g-23-end-card.png` timing; end-card text logged; `mystery-820g-24-ending.png` after
   Done). — Round 2 moved the climax back to the table ("tell the story first"). The end card's two questions now compete with the six
   story prompts, and Done looks like the end. — Call `TD.gameOver` after "Check our story ›" (or when they leave the explanation), not
   after the accusation.
2. [Polish] Wrong accusation, 820 — The feedback says "3 of your 4 answers match the clues" and names the wrong question with its reason
   (`mystery-820g-21-acc-wrong.png`). — With six suspects, the table can walk through the names and read each reason instead of going
   back to the notebook. LEARNINGS round 1 warns against "3 of 5 right". — On the first wrong try, say only "One of your answers does not
   match the clues. Check each one against your notebook." Name the question on the second try, and the reason on the third.
3. [Polish] 820 portrait, clue grid — In three columns the clue heads wrap names over three lines ("Mr / Hart / on keys"), and "TAP TO LOOK"
   breaks into three lines (`mystery-820g-03-guide1.png`). — The cards look broken at the first glance at chapter 1. — Use two columns
   below 900 px, or replace "TAP TO LOOK" with a small ↻ icon.
4. [Polish] 820 portrait, chapter 1 — The chapter is about 3,400 px long. Once the sixth clue opens, nothing points to the puzzle at the
   bottom (`mystery-820g-08-ch1-all.png`). — After 10 minutes of reading, "what now?" is a natural pause. — When the last clue of a
   chapter opens, change the count line to "6 of 6 found · the puzzle is below ↓" and make it a tap target that scrolls to `.md-pz`.
5. [Polish] 1180 landscape — It is one long text column, and the map puzzle leaves half the width empty (`mystery-1180-03-map-puzzle.png`).
   — Landscape puts the puzzle far from the clues it depends on. — At ≥1000 px, use two columns: story and clues on the left, notebook
   and puzzle in a sticky right column.
6. [Polish] 390 phone, map puzzle — The compartment map text is about 8 px, and the "Ivy" buttons are 39×44 (`mystery-390-03-map-puzzle.png`;
   audit logged five 39 px targets). — The phone is the backup device. — Set a minimum width of 48 px on `.md-opt`, and let the map scroll
   sideways at its normal size.
7. [Polish] Reader labels — The parts say "Reader: Shakti" or "Reader: a parent" (`mystery-820g-03-guide1.png`). — "A parent" leaves the
   two adults to sort it out each time. — Alternate the saved second and third names (Appa, Amma), as the reader labels already do for
   the child.
8. [Delight idea] Cipher wheel — The inner ring turns only with ◀ Turn and Turn ▶ (`mystery-820g-15-wheel.png`). — Children try to spin
   a wheel with a finger. — Add a pointer drag on the inner ring that snaps to the nearest letter (keep the buttons for accessibility),
   with a wood-click per letter.
9. [Delight idea] Chapter end — The SOLVED stamp and the "Chapter 2 ▶" button are good (`mystery-820g-12-p1-solved.png`). — The hunch
   prompts (write a suspect, fold it) are a strong table moment, but they sit in body text. — Show the hunch as its own card after
   SOLVED, with a "We've folded our hunches" button before the next chapter opens. This adds one tap and gives a clear moment to look up.

---

### Table Talk (talk)

Lens scores: First 30 s **8** (one Start, a big card, a clear Next) · Intuitive **8** (says who answers first, but the line sits outside the card) · Delight **6** (the card slide is nice; "Guess first" has no payoff moment) · Table **5** (one reading direction; the person across reads upside down) · Visual **8** (clean, large type, 44 px chips) · Consistency **8** · Thinking **6** (Dig deeper and Guess first help; nothing builds on earlier answers).

1. [Confusing] 820 WebKit, first card with the guide. The guide says "The name above it says who answers first." The first card was "Ask a parent", so the line above it read "🗣️ Shakti asks the grown-ups" and named nobody who answers. The guide's ring covers only the card, so the line it refers to is dimmed (`talk-820wk-03-guide-g0.png`). This is why it matters: the first instruction she reads contradicts the screen. Fix: draw the first card of a session from the non-parent categories. Include `.talk-first` in step 1's target (target a wrapper around `firstEl` and `deckEl`).
2. [Confusing] All sizes, play screen. The "Guess first" / "Just talk" toggle and Dig deeper sit below the card, and the who-answers-first line sits above it in small text (`talk-820wk-08-guessfirst.png`). With the iPad flat, the person reading the card has to look at three places. Fix: move "Shakti answers first" into the card's coloured band, in the player's colour, replacing the category label. Put the category in small type on the right.
3. [Confusing] Ask-a-parent cards always name `players[0]` as the asker ("Shakti asks the grown-ups"). If the names are typed in another order (Appa first), Appa "asks the grown-ups". Fix: let setup mark the child (a "👧 asks the parents" toggle on one name row), or name the person in seat 0 "the youngest" and say so on setup.
4. [Polish] 820 and 390, the first card with the guide offer up. The "First time? Want a quick guided turn?" card covers the category chips and the who-answers line (`talk-820wk-02-first-offer.png`). At 390 the goal card covers them too (`talk-390-02-play.png`). Fix: place the offer card at the bottom of the screen for this game, or at the bottom on every game when the top 200 px holds content (cross-app).
5. [Polish] 820 portrait, the play screen. The card is about 470 px tall and the bottom 200 px of the screen is empty, while the Favourites fold and the two end buttons are crowded (`talk-820wk-04-guide-g1.png`). Fix: on screens 1000 px or taller, cap the card at 420 px. Move "We're done talking" to the header row, next to Change players.
6. [Confusing] Guess first mode. The sub-line says "Who was closest?" but nothing records it, so the mode ends with no moment where the closest guess counts (`talk-820wk-08-guessfirst.png`). Fix: in Guess-first mode, show a row of name chips under the card labelled "Closest guess:". One tap gives a small heart beside that name, and the end card lists "Best guessers: Amma 3, Shakti 2". The rule book's debrief already asks "Who guessed best?".
7. [Polish] Leave and resume (1180, 390). A reload returns to setup and drops the current card and who-answers-next. The deck position is kept (`talk-1180-04-reload.png`). This is minor because nothing is scored. Fix: store `{cat, first, current q}` in `talk:state` and reopen on that card.
8. [Delight idea] Table, iPad flat. Add a "↻ Turn to Appa" button on the card that rotates the card 180° (CSS transform on `.tk-qcard`) so the person across can read it. It resets on Next. This copies the reference app's "each half faces its own player" at almost no cost.
9. [Delight idea] End card. "You talked about 3 questions" is flat. List the hearted questions from this session ("You saved: …") so the family sees what they liked. That ties the favourites feature to the end without adding a hook.
10. [Polish] 390, the play screen. "Next question" wraps to two lines in a 60 px button, and "We're done talking" is below the fold, which is acceptable on a phone (`talk-390-02-play.png`). Fix: label it "Next" on narrow screens (`@media (max-width:420px)`).

### Robot Parent (robot)

Lens scores: First 30 s **7** (setup has 3 segmented choices before Start; the guide is clear) · Intuitive **8** (each screen says who does what; the bug hunt is well structured) · Delight **6** (the stars land, but the run phase gives the table nothing to react to) · Table **6** (the pass cover is right; the secret stays on an open screen) · Visual **7** (the hunt chips are uneven; long pages in landscape and on phone) · Consistency **8** · Thinking **9** (bug kinds, first-wrong-line and REPEAT prompts teach real debugging).

1. [Blocks] 820 and 1180, the secret target screen. The target stays on screen for the whole writing time, 2 to 6 minutes (`robot-820wk-11-secret-full.png`). The Coder has to write on paper, so in practice the iPad goes down on the table, where the Robots can see the target. This leaks the secret the game depends on. Fix: after 8 seconds, or on a "Hide it" tap, swap the target for a card-back reading "🙈 Target hidden · Hold to peek". Show the target only while the card is pressed, using pointerdown/up, and remove the target SVG from the DOM while it is hidden. Keep the timer visible.
2. [Blocks] Score card, then Finish. With 3 players, Finish after 2 challenges declared "Shakti wins! Shakti 3 ⭐ · Appa 2 ⭐ · Amma 0 ⭐". Amma never had a turn as Coder, and the result went into the "Today" tally (`robot-820wk-21-score.png`, end text in the run log). This misleads the result and is unfair to whoever has not coded. Fix: when Coder turns are unequal, Finish shows "Amma hasn't been the Coder yet. One more challenge each?" with "Play Amma's turn" (primary) and "Finish anyway". With "Finish anyway", compare stars per challenge played.
3. [Confusing] Secret target, Draw level. The target picture has a grid but no start dot, no facing arrow and no scale (`robot-820wk-08-guide2-g1.png`). The rule book's own diagram has "start, facing up" and the Robot rules say "start in the middle, pointing up". A 9-year-old Coder needs the start point to write the first line. Fix: draw a red start dot with an up arrow at the centre of every Draw/Loops target SVG. Add "1 square = 1 cm" under the grid so the cm commands map to the picture.
4. [Confusing] The writing timer ends silently, because sound is off by default. Only the border turns coral (core.js timer `.over`). The Coder is heads-down on paper and will not see it. Fix (cross-app): when a table timer reaches 0, flash the whole timer card in the player colour three times and show "⏰ Time's up: pens down" in 2rem text for at least 5 s, whether sound is on or off.
5. [Confusing] 1180 landscape and 390, the secret screen. The target fills the first screen. The timer and "My program is ready" are below the fold: page height 1607 px at 820 px viewport height, 2176 px on phone (`robot-1180-03-secret.png`, `robot-390-03-secret.png`). The Coder cannot see the clock and the target together. Fix: in landscape use the `.td-lay` two-column pattern, with the target on the left and the timer, Ready button and thinking cap on the right. Keep the command reference fold below.
6. [Polish] Roles screen with the guide offer. The offer card covers the roles row ("Shakti: Coder / Appa: Robot"), which is the element step 1 of the guide points at (`robot-820wk-03-roles-offer.png`). Same platform fix as Talk #4.
7. [Polish] Pass cover. After Shakti taps "Show the Coder the target", the cover says "Pass to Shakti / I'm Shakti, show me" (`robot-820wk-06-pass-cover.png`). It works, but the Coder is usually already holding the iPad. Fix: change the cover line to "Robots, look away now." and the button to "I'm Shakti, show me the target". Keep the cover, because Robots may be looking.
8. [Polish] 820, the bug-hunt chips. The 5 chips have uneven widths, and after a tap "Wrong number ×1" wraps "×1" onto its own line (`robot-820wk-19-hunt-marked.png`). Fix: use `grid-template-columns: 1fr 1fr` with equal heights, and put the count in a right-aligned badge (`<span class="rb-n">×1</span>`).
9. [Polish] Run screen. The page is a robot picture, a static rules list and one button (`robot-820wk-12-run.png`). The Robots read from paper, which is correct, but the screen offers the table nothing. Fix: see Delight #11. Also add the step "Coder: turn the iPad face down until the Robots finish".
10. [Polish] Leave mid-challenge, then return. Robot keeps only completed rounds, so leaving during writing loses the target and the timer. The returning screen is setup with "Carry on" (`robot-1180-06-resume.png`). Fix: save `G.cur = {challenge, phase, timerEnd}` and reopen at that phase. The target screen must reopen behind the pass cover.
11. [Delight idea] Run screen. Add a large "🤖 Does not compute" button that plays a short robot buzz (sound on) and makes the robot drawing shake its head with `TD.fx.shake`. The Robots tap it when a line makes no sense. It gives the device a role at the table moment and acts out a rule that is already in the game.
12. [Delight idea] Stars screen. Show the Robot's work next to the target: a prompt "Hold the drawing up next to the iPad" over the target thumbnail on the stars screen (`robot-820wk-16-stars.png` currently shows stars only). The comparison is the laugh moment, and the target has already gone by then.

### Inventor's Pitch (pitch)

Lens scores: First 30 s **8** (Turn over the card is obvious; the guide is short) · Intuitive **7** (the pitch screen loses the problem and twist; the last cover is misworded) · Delight **7** (card flip, medals landing, Build on it) · Table **6** (secret ballots work; timers and text face one way) · Visual **7** (rows overflow mid-animation; a leftover glow box) · Consistency **7** (one timer starts itself, the other needs a tap) · Thinking **8** (the twist, listener questions and Build on it are good prompts).

1. [Confusing] Pitch screen. The problem and the twist are not on screen while each person pitches. The listener question "How does it follow the twist?" appears without the twist (`pitch-820wk-10-pitch1.png`). Listeners cannot hold the pitcher to the brief. Fix: put `miniProblem(problem)` (problem plus twist) at the top of `pitchTurn`, as on the Sketch and Awards screens.
2. [Confusing] The last cover after secret votes reads "🙈 Pass the iPad / All the votes are in. Put the iPad where everyone can see it. / Show me", on a dark grey background (`pitch-820wk-14-allin-cover.png`). The see-no-evil monkey and "Pass" tell everyone to look away at the moment they should gather round. Fix: give `TD.passTo` a reveal variant: emoji 🏅, title "All the votes are in", line "Put the iPad in the middle", button "Show the awards", background `--sun`.
3. [Confusing] The sketch timer (3, 5 or 8 min) ends silently because sound is off by default. Only the border colour changes (`pitch-820wk-08-sketch.png`), and everyone is heads-down drawing. Same cross-app fix as Robot #4.
4. [Polish] Consistency between timers. The sketch timer starts by itself, but the one-minute pitch timer waits for a Start tap (`pitch-820wk-10-pitch1.png` shows "1:00 Start"). The pitcher is holding a sketch. Fix: start the minute when the pitch screen opens. Rename the primary button "Shakti starts" if you want a tap, but do not make both timers behave differently with no visible reason.
5. [Polish] 820, the awards reveal. The five rows land one at a time. After about 1.8 s only 2 rows had landed, and the "Cleverest" row was still sliding in past the card's right edge (`pitch-820wk-17-results-full.png`). Fix: clip the card (`overflow: hidden` on `.card` during the sequence) and cap the reveal at 1.5 s in total, which fits the R4 "total time budget" rule.
6. [Polish] Final points after Finish. The glow outline stays as a box around "Appa" only, not around the row, and looks like a focus ring (`pitch-820wk-20-after-over.png`). Fix: pass the `<tr>` to `glowLine` instead of `.pitch-who`, or remove the outline when the end card closes.
7. [Confusing] With 3 players, an award tied 1–1–1 gives "Everyone tied, 1 each: no medal". Under the vote rule this happens for about 1 award in 4, so roughly every round has one empty row (`pitch-820wk-17-results-full.png`). It reads as a failure. Fix: on a full tie, give the medal to all tied inventors ("Shared"), or show the row as "🤝 Shared by everyone" in neutral colour instead of muted "no medal".
8. [Polish] Leave and resume. Carry on starts a new problem. The problem and twist being sketched when they left are lost (`pitch-1180-07-resume.png`), and sketches on paper then don't match the card. Fix: save `G.cur = {problem, twist, phase}` when sketching starts and reopen the sketch screen with the timer at the stored end time.
9. [Polish] Ballot, 3 players. Voters see names only ("Appa / Amma"), not which invention was whose (`pitch-820wk-13-ballot-full.png`). The sketches are on the table, so it works. Fix: in each pitch screen, an optional one-line "Invention name" field (placeholder "Soap Glove") shown on the ballot as "Appa · Soap Glove".
10. [Delight idea] Pitch screen, iPad flat. Show the one-minute digits twice: normal for the pitcher and rotated 180° above for the listeners across (two `.timer-digits` spans, the top one `transform: rotate(180deg)`). The table can watch the clock from both sides.
11. [Delight idea] Awards. Before "Show the awards", ask the table "Who do you think won Funniest?" and wait for one tap, then reveal. This is the R2 "prediction before effect" pattern, and it gives the reveal a moment.

### Game Inventor (inventor)

Lens scores: First 30 s **7** (the 5-step plan and Start are clear; Deal is the second tap) · Intuitive **7** (blanks guide the form, but the example doesn't match the dealt kit) · Delight **7** (kit flip, saved rule card with art) · Table **5** (all typing on one iPad; nothing faces across) · Visual **8** (clean step strip; truncated placeholders on phone) · Consistency **8** · Thinking **8** (playtest, then "what went wrong", then one fix: a real design loop).

Does the blanks flow get a 9-year-old to a playable game? Mostly. The step strip, the required rules 1 to 3, the one-tap problem list and the idea-to-try are the right scaffolding. Two gaps remain. The worked example placeholders do not change with the dealt kit, so she gets a card-game example for a "Spot it first" goal. And the fix she makes never reaches the saved rules. With an adult nearby it works. Alone, she will copy the grey example or get stuck on rule 2 for non-turn goals.

1. [Confusing] Step 3, Write 3 rules. The grey examples are always "Station Swap" (cards, take/throw, three of a kind, train stops). In one run the kit was "Coins and a deck of cards / Spot it first / Each player has a secret goal" (`inventor-820wk-13-rules-nope.png`). In another it was "Only the cards from ace to five / Collect one of each / You must use the number 7" (`inventor-390-02-rules-typing.png`). The example then contradicts the chosen goal and twist, and a child either copies it or freezes. Fix: add `ex: {start, turn, win}` to each goal option and `ex` to each twist option in `KIT`. Use them as placeholders: for "Spot it first" use "you shout 'Spot!' first when two cards match"; for "use the number 7" use "you must add up to 7 to take cards".
2. [Confusing] Step 5, Fix one thing. "We changed this rule" is free text that goes only into the Designer's note. The saved card still shows the original rules (`inventor-820wk-17-fix.png` → `inventor-820wk-21-read-full.png`). She fixed "took too long", but the saved game still takes too long. Fix: on step 5, show rules 1 to 3 as editable fields under the idea-to-try, with the field the problem relates to opened first (long/short → rule 3; nochoice/luck → rule 2). Keep "We changed…" as an optional note.
3. [Confusing] Step 3, rule 2 says "On your turn, you". The goal list includes non-turn goals such as "Spot it first" (`inventor-820wk-13-rules-nope.png`), and a 9-year-old will not see how to fill "on your turn" for a speed game. Fix: in a goal's `ex`, allow the label to change ("When a card is turned over, you") and use it as the field label.
4. [Confusing] Typing on the iPad. Four sentences on an on-screen keyboard is slow for a 9-year-old, and only one person can type. Meanwhile the principles say the making happens on paper (`inventor-390-02-rules-typing.png`; the keyboard covers half the iPad). Fix: add a "✏️ We wrote it on paper" toggle on step 3. It makes rules 1 to 3 optional (name still required) and the saved card says "Rules: on paper". This also lets two people write at the same time.
5. [Polish] Saved card. The chosen Goal ("Spot it first") and the dealt twist name ("Each player has a secret goal") do not appear on the saved card. Only her typed text does (`inventor-820wk-21-read-full.png`). Fix: show the kit chips (materials, goal, twist, theme) as a row under the title on `readView`.
6. [Polish] Saved card. "👥 3 players" is always 3, because `players: String(TD.names().length || 3)` and `TD.names()` always returns 3. It also says "A game by Shakti" for a game the family made together. Fix: add a "2 players / 3 players" seg on step 3 (stored in the draft). Set `by` to the names of the people playing ("Shakti, Appa and Amma"), or let the child edit it.
7. [Polish] Home vs step 1. The home fan shows four cards (Materials, Goal, Twist, Theme), but Deal turns over three, because Goal is step 2 (`inventor-820wk-01-home.png` vs `inventor-820wk-07-kit-dealt.png`). Fix: show three cards in the fan plus a separate goal flag, or deal four cards with the Goal card reading "Pick it next".
8. [Polish] 390, step 3. The single-line inputs cut off the example: "you hold three cards with the same r" (`inventor-390-02-rules-typing.png`). Fix: make "start" and "win" two-row textareas below 520 px wide, as "turn" already is.
9. [Polish] Theme. The theme card is dealt and re-dealable but never asked for again: there is no blank, and it is not on the saved card. Fix: add an optional "In our game, the coins are…" blank when a theme is on (for example "dragon eggs") and show it on the card.
10. [Delight idea] Saved card. Add a "Print-style" view: the card at full width, larger type, rotated to face the person across. The family can then play their game with the iPad lying flat as the rule sheet, which is what step 4 asks them to do.
11. [Delight idea] Step 4, Play it once. Add a small "tally" helper (2 or 3 counters in player colours, tap +/−) that is optional and disappears on step 5. New games usually need a score, and the device keeping score is one of the jobs the principles give it.

---


## 3. Cross-app observations (for the platform fixer)

Merged from the three game reviews and the slice lead's own pass over the shared chrome. Shot paths are relative to
`/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S1-work/shots/`. Ordered by how many of the 12 games each one touches.

### Timers (TD.timer)

C1. [Blocks in NPAT; Confusing elsewhere] Timed table games: NPAT, Sketch, Charades, Pitch, Robot, Good Guess counting, Spotter challenge — when the timer ends, the only signals are a thin coral border, the digits reading 0:00 and a banner change. Sound starts off (`TD.muted()` defaults to true), so a muted app ends a round in silence (npat-timeup-03-timeup.png, sketch-A820wk-10-playing.png). In every one of these games the players are looking at paper, at each other or out of the window at that moment, so the round runs on past its end and nobody knows who stopped on time. Fix in `TD.timer`:
   - give the timer its own "🔔 Bell" toggle beside Start, on by default and separate from game sounds, that plays one soft `done` chime;
   - for the last 10 s, turn the whole timer card coral, not only the digits;
   - at 0, show a 1.5 s full-card colour wash and a "⏰ Time's up" line at 2rem or larger, held for 5 s;
   - add an optional `opts.doneText` ("Pens down", "Pitch over").

C2. [Polish] Flat iPad, any timed table game — the digits face one seat only. Add `TD.timer({ mirror: true })`, which draws a second, read-only copy of the digits turned 180° along the far edge of the timer card. Use the same helper (`TD.facing(el)`: a rotated duplicate of a short label) for the NPAT letter, the 20 Questions count and the Good Guess question banner.

C3. [Polish] The timer controls differ by game. Sketch and Charades hide Reset with CSS, Secret Rule person mode shows it, one Pitch timer starts itself and the other needs a tap. Add `TD.timer({ controls: 'pause' | 'all' | 'none', autostart })` and set it per game, so the same job looks the same everywhere.

C4. [Polish] The 🧢 Thinking cap, How to play and `TD.guide` open full-screen over a running clock, and the clock keeps running underneath. `TD.timer` has no pause hook (core.js:221–262), and `TD.guide` dims the screen while the NPAT timer runs (x-rules-390-02-coach.png). Principle 9 says a timer must be visible to everyone; here the drawer loses seconds they cannot see. Fix:
   - keep a small registry of running timers in `TD.timer`;
   - pause them while `.rules-panel` or the coach overlay is open, and show "Clock paused" on the panel;
   - let guide steps take `{ dim: false }`, and leave the screen undimmed while any `.timer` is running.

### Taking back table actions

C5. [Blocks] Several one-tap actions cannot be undone or have no confirm:
   - Sketch and Charades "Guessed by" a name, and co-op "got it";
   - 20 Questions "Give up: show it", placed beside "Someone guessed it";
   - Secret Rule "Show the rule" in every mode;
   - NPAT Save;
   - the Good Guess reveal;
   - stamping in Spotter Race.

   Board games all have Take back; table games, where a slip is more likely (the drawer taps mid-drawing), have none. Add two shared helpers:
   - `TD.confirmTap(button, 'Sure? Show it')`: the first tap swaps the label for 3 s and the second tap acts. Use it for reveals that end a round.
   - A "Fix last round" / "Wrong name?" pattern that keeps the previous state until the next round starts. Use it for score entries.

### First screens

C6. [Confusing] 820×1180, first play screen of any game with no board — the "First time? Want a quick guided turn?" card, and the Goal card after Skip, are both pinned under the header. They cover the scorebar and the whole turn banner ("Shakti holds the card"), while the lower 800 px of the screen are empty (x-chrome-820-02-twenty-after-start.png, x-flow-820-01-after-skip.png). The same card covers the first row that guide step 1 then points at (Robot roles row, Talk categories). The turn banner is the line that tells the table who acts first. Fix:
   - in `goalHint.place()`, when `boardRect()` finds nothing, put the card in the largest empty band below the game root's last child, not at `top0`;
   - move `.td-guide-offer` (style.css:426, fixed at `top: 74px`) to the bottom of the viewport.

C7. [Confusing] All sizes, setup — the first screen after the home tile is "Who's playing?" plus options, with no line saying what the game is. The goal appears only after Start (x-chrome-820-01-twenty-setup.png). Shakti picks cards, rounds and who holds the secret before she is told the aim. Fix: put `goalOf(g)` as one line under the setup title (`TD.playerSetup` can take `opts.goal`), styled like `p.goal` in the rule book. Add "You need: a pencil and paper each" from `g.needs`.

C8. [Polish] First game of a pass-and-play game — the sequence is Start → guide offer → Skip → Goal card → "Pass to Shakti" → pass cover → "I'm Shakti, show me": five screens before anyone sees a card (x-flow-820-01..03). After hours of travel this is where a 9-year-old asks "when do we play?". Fix: with C7 in place, drop the post-Start Goal card when the guide offer was shown.

C9. [Polish] 1180×820 — the setup Start button is below the fold when a game has four or more option rows (Secret Rule). Fix: lay the setup card out in two columns in landscape (names left, options right), or pin Start to the bottom of the viewport.

### Pass covers and reveals

C10. Pass covers pass every check in all 12 games: they name the receiver, wait for "I'm X, show me", keep the secret out of the DOM behind them, and take one tap. Keep them.

C11. [Polish] Pass-and-play games (20 Questions, Sketch, Charades, Pitch, Secret Rule, Robot) — each hand-off takes two taps: the game's own "Pass to Shakti" panel ("Everyone else, look away"), then the cover. The screen before the cover shows no secret (x-flow-820-01-after-skip.png, x-flow-820-02-pass-cover.png). Fix: where nothing remains for the current player to read, call `TD.passTo` directly and drop the extra panel.

C12. [Polish] 820×1180, pass cover — the receiver's name is 32 px, and the line to everyone else ("Only you look at the card.") is about 17 px (x-flow-820-02-pass-cover.png). On a flat iPad the table reads the colour, then the name. Fix:
   - set `.pass-cover h2` to `clamp(2.4rem, 7vw, 3.5rem)` and the `p` to 1.25rem;
   - add a small "Wrong person? Go back" link, so a mis-pass does not force the wrong person to see the secret.

C13. [Confusing] `TD.passTo` is also used for non-secret moments. `TD.passTo(null, …)` shows 🙈 "Pass the iPad" on grey when everyone should gather round (Pitch awards). The "Who guessed it?" pickers in 20 Questions and Secret Rule use the pass-cover look. Fix:
   - add `TD.reveal(title, line, button)` with 👀 or 🏅, the sun colour and no "pass" wording;
   - give in-game choices a bottom-sheet look;
   - keep the pass-cover look for "hand the iPad over" only.

C14. [Check on device] Playwright WebKit shows the front of face-down flip cards, mirrored, even with minimal standard markup (f3-bf-webkit.png, pitch-820wk-02-round-offer.png). This is most likely the test engine, but check it once on the real iPad. Either way, do not put a secret (a Sketch or Charades word) into the DOM of a face-down front; fill it in at the flip midpoint, as Pitch's `card.set` already allows. Headless WebKit also started the Spotter sheet and end-card animations 1–2 s late; check that on the iPad too.

### End card (TD.gameOver)

C15. [Confusing] Co-op modes get the versus wording "Everyone answers, winner and loser." This happens in Sketch and Charades with 2 players, 20 Questions iPad mode, Secret Rule Together and Spotter Team, because `TD.gameOver` reads only `g.coop`. Fix in core.js: `const coop = g.coop || opts.coop || !('winner' in opts);`, and use it for both the line and the generic-question filter.

C16. [Confusing] The link under Done says "👀 Look at the board first", but table games have no board (x-end2-820-02-end.png; in Sketch the page behind it is nearly empty). Fix: take the label from `g.kind`: "Look at the board first" for board games, "Look back at the game" for table games. Allow `opts.peekLabel`.

C17. [Confusing] The end card's only button is Done. Play again is on the game page under the card, in a different place in each game (x-end2-820-04-after-close.png). The reference app keeps Play again on the result screen next to the tally. Fix: accept `opts.again` in `TD.gameOver` and, when it is set, render "Play again" beside Done (keep Done first in the DOM).

C18. [Polish] 🎉 shows for every ending, including "Thanks for talking" and a lost co-op round (x-end2-820-02-end.png). Principle 7 asks for losses to be named kindly. Fix: add `opts.emoji`. Default to 🎉 only for a winner or a co-op success; use 💬 for Talk and 🤝 for a co-op "next time".

C19. [Polish] Result banners turn grey (`banner.set(null, …)`) when a point is scored, in Sketch, Charades, 20 Questions and Secret Rule. Fix: use the scorer's colour, and keep grey for "no points".

### Header, rule book, home

C20. [Confusing] The 🧢 button has no text label at any size, unlike "How to play" beside it (x-chrome-820-01-twenty-setup.png), and nobody will find the coaching questions. Fix: show "🧢 Think" at 700 px and wider (same `lbl-long` pattern); keep the icon alone on phones.

C21. [Confusing] How to play has no "Show me how" button. After the first game, the guided turn can only be reached from setup (x-rules-820-01-rules.png). Research section B puts [Show me] [Play] at the end of the rule book, and Shakti opens the rules mid-game. Fix: when the game registered a guide, end the panel with "👀 Show me how", which closes the panel and runs the guide.

C22. [Polish] Home, 820 and 1180 — the first tile starts at y≈660, under four lines of intro, the offline pill, the plan, a tab row and two chip rows (home-820-01-home.png, home-1180-01-home.png). "Play together" appears as a tab, a chip and a section title, and again as a badge on every tile inside that section. Fix:
   - drop the per-tile kind badge when the tiles are already grouped under that heading;
   - show the chip row only when "All" is selected.

C23. [Delight idea] Home tiles for table games — show `g.needs` as a third meta item ("✏️ paper"). Getting pencils out is the first hand-off to the table, and today it is written only inside How to play.

### Layout and resume

C24. [Polish] 820×1180, table game pages — content sits in the top third. On the 20 Questions first screen the last element ends at y≈370 of 1180 (x-flow-820-01-after-skip.png). On a flat iPad, the card or question is what the whole table looks at. Fix: scale the main card or question with `clamp()` on viewport height, or centre the play area when it is shorter than half the viewport.

C25. [Delight idea] Flat iPad between two people — none of the 12 table games can turn shared text toward the far side (the Talk card, the Good Guess question, the Spotter card, Pitch's problem card, Inventor's saved card). Fix: add a "↻ Turn" button on the shared card that rotates that card 180° (not the page), remembered per game. Together with C2, this gives table games the cheap half of face to face.

C26. [Polish] Robot and Pitch save only completed rounds, and Talk saves nothing. Leaving with "‹ Games" during a timed phase loses the secret, the problem and the clock. Fix: add a shared `TD.phaseSave(id, { phase, data, timerEnd })` that games call at each phase change and that resume reads back.
