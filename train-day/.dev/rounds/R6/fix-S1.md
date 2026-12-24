# R6 fix, slice S1: the 12 Play-together games

Games: Mystery, Game Inventor, Robot Parent, Inventor's Pitch, Table Talk, Window Spotter, Good Guess, Name Place
Animal Thing, Secret Rule, Sketch and Guess, Seated Charades, 20 Questions. The work ran as four parallel parts on
separate files (A: sketch, charades, twenty; B: secretrule, npat, goodguess; C: robot, pitch, inventor; D: mystery,
talk, spotter). Only those 12 game files were edited. No build, no commit, no edits to core.js, app.js, style.css or td-fx.*.
The Sketch/Charades engine section is still byte-identical in both files (diff checked after all parts finished).

Scripts and screenshots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S1-work/` (`fixA-*` to `fixD-*`;
shots in `S1-work/shots/fixA-*` to `fixD-*`). Paths in the tables are relative to those folders.

## Summary

- 126 observations: **107 fixed, 1 partly fixed (robot 7), 16 need a shared change, 2 needed no change, 0 skipped**
  (one sub-line of robot 9, "turn the iPad face down during the run", was dropped: the run screen holds no secret and
  the new "Does not compute" button needs it face up).
- All 8 Blocks are fixed: Robot target leak, Robot Finish mis-score, Sketch/Charades "Guessed by" correction, Charades
  co-op "got it" undo, 20 Questions Give up confirm, Secret Rule Show the rule confirm, Secret Rule number entry, and
  NPAT's silent time-up has its game-side cue (tile flips to "Pencils down") with the audible end left to C1.
- 23 of 24 Delight ideas are in; Pitch 10 (mirrored digits) waits on `TD.timer({ mirror })`.
- Timer items C1 (silent end) and C4 (running under overlays) were not worked around in any game. The games already
  pass the options they want (`doneText`, `mirror`, `controls`, `coop`, `peekLabel`) so they take effect when core.js
  supports them.
- No secret is in the DOM of a face-down card: Sketch, Charades and Pitch build the face at the flip midpoint;
  every part-A run asserts `main` holds no secret word while face down (C14). Parts B and D have no face-down secrets.

Tests: real-touch runs at 820×1180, 1180×820 and 390×844, reduced motion, resume after leaving, Take back where the
game has it, and iPad portrait (plus other sizes) in WebKit. No page errors in any run. Suite over all 12 ids
(`TD_ONLY=mystery,inventor,robot,pitch,talk,spotter,goodguess,npat,secretrule,sketch,charades,twenty`):
Chromium ALL PASSED (`S1-work/fixS1-suite.log`); WebKit (`TD_BROWSER=webkit`) ALL PASSED (`S1-work/fixS1-suite-wk.log`).

## Local versions in use until the platform fixer's shared helpers land (coordinator request)

| Local version | Where | Swap for |
|---|---|---|
| `confirmTap(btn, sure, act, ms = 3000)`, class `tw-armed` | `games/twenty.js` (Give up) | `TD.confirmTap` |
| `confirmTap(btn, sure, act, ms = 3000)`, class `armed` | `games/secretrule.js` `mount()`; used in iPad and person "Show the rule" | `TD.confirmTap`; drop `.btn.armed` game CSS |
| Inline conditional confirm on Save (arms only when a square is empty, names it, 4 s) | `games/npat.js` `scoreScreen()` | `TD.confirmTap(btn, sure, act, { ms: 4000, when: () => label or false })` |
| Game CSS hiding Reset (`.sr-ptimer .btn.ghost`, Sketch/Charades Reset rule) | secretrule, sketch, charades | `TD.timer({ controls: 'pause' })` |
| Parsing `.timer-digits` to save time left | robot, pitch, charades co-op | `el.left()` |
| Local "All the votes are in" sun card | `games/pitch.js` | `TD.reveal` (C13) |
| Game-side "↻ Turn" card rotation | talk (`.tk-turned`), spotter (`.sp-ticket.faced`), inventor saved card | shared C25 helper |
| Play again on each game's own page card | all 12 | `TD.gameOver({ again })`, not wired yet |

NPAT icon changed from 🔤 to 📝 in `TD.register` and on NPAT's own final card (coordinator request).

## Shared changes needed (exact)

1. **C1, `TD.timer` time-up.** A bell that plays `done` with the raw beep even when `TD.muted()` is true, with its own
   🔔 toggle on the timer, on by default. The whole `.timer` card coral for the last 10 s. At 0, a 1.5 s card-wide wash
   and a "⏰ Time's up" line at ≥2 rem held ≥5 s, text from `opts.doneText`. Texts the games pass or want: Sketch
   "Pencils down", Charades "Stop acting", NPAT "Pencils down", Good Guess count "Stop counting", Secret Rule person
   "Time's up: one last guess each", Robot "Pens down", Pitch sketch "Pencils down", Pitch minute "Pitch over".
2. **C4, pause under overlays.** A registry of running timers, paused while `.rules-panel`, the 🧢 coach panel or
   `TD.guide` is open, and resumed after. Fire `opts.onPause()` / `opts.onResume()` whenever the timer stops or restarts
   for any reason other than reaching 0 (Sketch/Charades show "⏸ Paused" from these). Opt-out `opts.wall: true` for
   counts out of the window that must keep running (Spotter challenge, Good Guess "check it").
3. **Read-back.** `el.left()` (seconds left) and `opts.total` so a timer rebuilt with `seconds: left` draws its bar
   against the full time (Robot, Pitch, Charades co-op resume).
4. **C2, `opts.mirror`.** A read-only copy of digits and bar turned 180° on the far edge, iPad portrait ≥600 px. Wanted
   by Sketch, Charades (both pass `mirror: true`), Pitch minute, NPAT, Good Guess count.
5. **C3, `opts.controls: 'pause' | 'all' | 'none'` and `opts.autostart`.** Sketch, Charades, Secret Rule person: `'pause'`.
6. **Wall-clock timers.** Spotter's challenge clock is a saved end time, not a `TD.timer`. Needs either
   `TD.timer({ endsAt, onDone, controls: 'none', doneText })` or `TD.timeUp(el, { text })` that rings the C1 bell and
   does the wash.
7. **`TD.confirmTap(btn, sure, act, { ms = 3000, when })`** plus a shared `.btn.armed` style (see table above).
8. **`TD.passTo(player, message, { button })`** so Robot's cover reads "I'm Shakti, show me the target" (robot 7).
9. **C13 `TD.reveal(title, line, button)`** for non-secret "gather round" moments (Pitch awards).
10. **`TD.gameOver`:** C15 `const coop = g.coop || opts.coop || !('winner' in opts)` (co-op Sketch/Charades, 20 Questions
    iPad mode, Secret Rule Together pass `coop: true`; Spotter Team omits `winner`); C16 `opts.peekLabel` (Sketch,
    Charades, 20 Questions pass labels; Talk and Mystery have no board); `opts.again`.
11. **C6** guide offer and goal card placement: they cover Robot's roles row, Talk's category chips, Spotter's Race tabs.
12. **C9** setup layout: Secret Rule Race setup is 1128 px tall at 1180×820, Start below the fold. A two-column options
    block inside the 520 px card wrapped every segment button, so this needs the shared setup layout.
13. **C25** shared "↻ Turn" helper. app.js `faceToFace()` treats any element turned 180° as face to face, so turned
    cards (Talk, Spotter, Inventor) should carry a marker that goalHint ignores.

## Lens scores, before → after

Lenses: First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking.

| Game | Before | After | Held back by |
|---|---|---|---|
| Sketch and Guess | 8/6/7/6/7/8/8 | 8/8/8/7/8/8/8 | C1, C2 |
| Seated Charades | 8/6/7/6/7/7/7 | 8/8/8/7/8/7/7 | C1, C2, C15 |
| 20 Questions | 9/7/8/7/8/8/9 | 9/9/9/8/8/8/9 | C24 empty lower half in person mode |
| Secret Rule | 7/5/8/7/7/7/10 | 8/8/9/8/8/8/10 | C9, C15 |
| Name Place Animal Thing | 8/7/7/6/8/8/7 | 8/8/8/7/8/8/8 | C1, C2 |
| Good Guess | 8/8/8/6/8/8/9 | 9/9/9/7/8/8/9 | C1, C2 |
| Mystery on the Night Train | 8/8/9/7/7/8/10 | 8/9/9/8/8/8/10 | C16 |
| Table Talk | 8/8/6/5/8/8/6 | 9/9/7/7/8/8/7 | C6 |
| Window Spotter | 8/7/8/6/8/7/8 | 8/8/9/7/8/7/9 | C1, C6, C15 |
| Robot Parent | 7/8/6/6/7/8/9 | 7/9/8/8/8/8/9 | C1, C6 |
| Inventor's Pitch | 8/7/7/6/7/7/8 | 8/8/8/7/8/8/8 | C1, C2 |
| Game Inventor | 7/7/7/5/8/8/8 | 8/8/8/7/8/8/9 | — |

Slice average: Intuitive 7.0 → 8.4, Table 6.1 → 7.3, Delight 7.3 → 8.3.

## Learnings

1. Put an undo where the slip is noticed. A co-op "got it" slip is seen on the next pass cover, so "Not yet" goes on
   that cover; a wrong "Guessed by" is seen on the result card, so "Wrong name?" stays there until Next turn. Rebuild the
   corrected result from the same function as the original so the two cannot drift.
2. A secret the holder must keep checking works as "hold to peek" with the DOM emptied on release, and a card back of
   the same height so the controls below don't move. Number boxes that take one or two digits need an explicit "Next
   number" key and a hint that names the ambiguity; auto-advance cannot tell 5 from 53.
3. Rotating a tall card 180° with a CSS transition passes 90°, where it is wider than a phone; mobile browsers zoom the
   page out and stay zoomed. Turn instantly with a fade, or clip the parent. Relatedly, entrance animations that start
   off to the side read as sideways scroll when the suite samples layout on a loaded machine: clip the game root on x.
   Under parallel load, WebKit page loads hit the suite's 30 s timeout; rerun when load drops before reading it as a failure.

---

# Per-part observation tables


## R6 fix, S1 part A: Sketch and Guess, Seated Charades, 20 Questions

Files edited: `games/sketch.js`, `games/charades.js`, `games/twenty.js` only. The Sketch/Charades engine section
(`// ---------- engine ----------` to the end) is still byte-identical in both files.
Scripts: `S1-work/fixA-sk.js <id> <size> <engine> [reduced]`, `S1-work/fixA-tw.js <size> <engine> [reduced]`.
Shots: `S1-work/shots/fixA-*.png`. Suite: `TD_ONLY=sketch,charades,twenty` ALL PASSED in Chromium and with `TD_BROWSER=webkit` (log `S1-work/fixA-suite-wk.log`).

Runs with real taps: Sketch 820 Chromium, 390 Chromium reduced motion, 1180 WebKit; Charades 1180 and 390 Chromium,
820 WebKit; 20 Questions 820, 1180, 390 Chromium and 820 WebKit with reduced motion (log `S1-work/fixA-wk.log`; its one FAIL line was the test matching the word "tap" inside "tap to peek", since fixed in the script). Every run covers versus and co-op
(or person and iPad mode), resume from a save, and checks `main` holds no secret word while the card is face down.
No page errors in any run. No page scroll at 820×1180, 1180×820 or 390×844 on the play screens (audit lines in the logs).

### Observation table

| Id | Result | Proof |
|---|---|---|
| sketch 1 [Blocks] Guessed-by can't be corrected | Fixed. Result card has "Wrong name?" (after a tap) until Next turn: pick the right guesser or "Nobody"; "Someone did guess it?" undoes a Nobody. Scores move (old −1, new +1; Nobody takes both points back), chips, talk line and banner repaint, the save is rewritten. | fixA-sk: scores [1,1,0] → [1,0,1] → [0,0,0] → [1,1,0], saved scores match; `fixA-sketch-820c-04-fix-open.png` |
| sketch 2 [Confusing] silent time-up | Needs shared change (C1). The game now passes `doneText: 'Pencils down'` (Charades: 'Stop acting') to TD.timer. | — |
| sketch 3 [Confusing] timer faces one side | Needs shared change (C2). The game passes `mirror: true`; the portrait layout leaves ~300 px free under the buttons for it. | `fixA-sketch-820c-01-playing.png` |
| sketch 4 [Polish] iPad portrait half empty | Fixed. Portrait ≥600 px: one full-width column (card, clock at 5 rem, buttons), word at 4.5 rem. | `fixA-sketch-820c-01-playing.png`, `-04-fix-open.png` |
| sketch 5 [Polish] grey result banner | Fixed. Banner in the guesser's colour; grey only for no points. Game-over banner in the winner's colour. | fixA-sk "banner in guesser colour" |
| sketch 6 [Polish] Skip cover says "Pass to Shakti" | Fixed. Local cover "New word for Shakti / Everyone else, look away / Show me" (versus and co-op). | fixA-sk "skip cover" |
| sketch 7 [Polish] pause invisible | Fixed. Paused clock shows "⏸ Paused" over the card and "Paused: tap Resume" in the banner; Resume restores both. Also hooked to `onPause/onResume` for when TD.timer pauses itself (C4). | `fixA-sketch-820c-02-paused.png` |
| sketch 8 [Delight] nothing to look back at | Done. Every word is logged (`log` in the save; old saves start empty) and listed on the game-over card as chips "crab · Shakti → Appa", "whale · Shakti · skipped", "… · time's up". | `fixA-sketch-820c-07-over-card.png` |
| sketch 9 [Delight] hold up the drawing | Done: "Hold up the drawing so everyone can see it." on a right guess. | `-04-fix-open.png` |
| sketch 10 [Polish] 390 fits | No change needed; portrait rule scoped to ≥600 px. | 390 audits scrollH 844 |
| charades 1 [Confusing] co-op hides the last word | Fixed. At time-up the card that was in play turns over ("The last word was…" → face) and the end card says "Last word: grapes"; also in the end-card sub line. | fixA-sk "last word shown", `fixA-sketch-coop-820c-04-coop-done.png` |
| charades 2 [Blocks] co-op "got it" has no undo | Fixed. The next player's cover carries "↶ Not yet: Shakti is still acting"; it takes the word back (count −1, same actor) and turns the same word face down again with the clock still running. | fixA-sk "not-yet on cover", "count back to 0", "same drawer", "card face down again"; `fixA-sketch-coop-820c-02-coop-cover.png` |
| charades 3 [Polish] "1 words guessed" | Fixed (label updated before the count rolls). | fixA-sk "label singular" |
| charades 4 [Confusing] "winner and loser" in co-op | Needs shared change (C15). Game passes `coop: true` to TD.gameOver. | end-card text in run log |
| charades 5 [Polish] 1180 timer far and small | Fixed. Landscape ≥1000 px: card left (full height), clock top-right at 6 rem, buttons under it. | `fixA-charades-1180c-01-playing.png` |
| charades 6 [Polish] 390 co-op scrolls 26 px | Fixed. Rule line under the buttons hidden ≤520 px (it is on the word card). | 390 coop audit scrollH 844 |
| charades 7 [Delight] "Beat 3" not shown | Done. Play again passes the total; start card says "Last time: 3. Can you beat it?", counter shows "Beat 3" / "You beat 3", end card compares. In-game only (kept in the running save, nothing across days). | fixA-sk "beat target on play again" |
| charades 8 [Delight] shared moment | Done: "Now everyone acts it once more, all together. Stay seated, no sounds." on a right guess. | — |
| charades 9 [Polish] grey resume banner | Fixed. Co-op banners use the next actor's colour. | fixA-sk "resume banner colour" |
| twenty 1 [Blocks] one-tap Give up | Fixed. Local `confirmTap(btn, sure, act, ms = 3000)`: first tap turns the button coral "Sure? Show the card" for 3 s, second tap ends the round; it reverts after 3 s. | fixA-tw "armed label", "round not ended", "label restored", "ends after second tap"; `fixA-twenty-820c-02-armed.png` |
| twenty 2 [Polish] "Appa ask" | Fixed ("Appa asks. Shakti answers."). | fixA-tw "grammar" |
| twenty 3 [Confusing] questions not recorded | Fixed. Guide step tells guessers to write each question and ✅/❌ on paper; pips carry numbers 1–20 to match the list; same line added to the tip rotation and the rule-book tips. | fixA-tw "pips numbered" |
| twenty 4 [Polish] picker looks like a pass cover | Fixed. "🙋 Who named it?" bottom sheet over the visible game. | `fixA-twenty-820c-04-who-sheet.png` |
| twenty 5 [Confusing] count faces the answerer | Fixed. iPad portrait shows "4 of 20 questions" turned 180° at the top of the counter card. | `fixA-twenty-820c-02-armed.png` |
| twenty 6 [Confusing] untyped own question | Fixed. Logged as "Own question: Yes for 4 (tree, cactus, apple…)" (plus Sometimes if any). | fixA-tw trail line |
| twenty 7 [Polish] 1180 three-line button | Fixed. iPad landscape stacks the three team buttons, one line each. | `fixA-twenty-ipad-1180c-01-ipad-start.png` |
| twenty 8 [Polish] 390 marking by emoji only | Fixed. Phone mark bar names the last picture tapped ("🍎 apple: ✅ Yes"). | `fixA-twenty-ipad-390c-02-marking.png` |
| twenty 9 [Confusing] "winner and loser" | Needs shared change (C15); game passes `coop: true`. | — |
| twenty 10 [Delight] trail without effect | Done. Trail shows "Is it an animal? No · 51 → 33 (biggest cut)", biggest cut in bold. Old saves without sizes show the plain line. | fixA-tw "trail shows field sizes", "biggest cut bold" |
| twenty 11 [Delight] answerer question | Done: "Shakti, which question was hardest to answer?" on the reveal. | fixA-tw "answerer question" |
| twenty 12 resume works | No change; re-checked (secret hidden, log and pips back). | fixA-tw "secret hidden after resume" |
| C14 secret in face-down DOM | Checked: face cards are built detached and inserted only at the flip midpoint; asserted in every run. | fixA-sk / fixA-tw "not in DOM" |
| C19 grey banners | Fixed game-side in Sketch, Charades and 20 Questions person reveal (scorer's colour). | — |

Counts: Blocks 3/3 fixed; Confusing 8 fixed, 3 need shared changes (sketch 2, charades 4, twenty 9) plus sketch 3 (shared, passes the option); Polish 13 fixed (2 "no change" confirmed); Delight 6/6 done.

### Shared changes needed (for the coordinator / platform fixer)

TD.timer (core.js):
1. **C1 bell and wash.** A timer bell that plays `done` even when `TD.muted()` is true (its own toggle, default on); the whole `.timer` card coral for the last 10 s; at 0 a 1.5 s card-wide colour wash and a "⏰ Time's up" line (≥2 rem) held ≥5 s, text from `opts.doneText` (Sketch passes 'Pencils down', Charades 'Stop acting').
2. **C2 `opts.mirror`.** A read-only copy of digits and bar turned 180° on the far edge of the card, iPad portrait ≥600 px only. Sketch and Charades pass `mirror: true`.
3. **C3 `opts.controls`.** `'pause'` hides Reset (Sketch/Charades pass it; their CSS still hides Reset until then).
4. **C4 pause under overlays,** with `opts.onPause()` / `opts.onResume()` callbacks fired whenever the timer stops or restarts for any reason other than reaching 0 (the games show "Paused" on the card from these; today they listen for taps on the timer instead).
5. **`el.left()`** returning seconds left, so co-op stops parsing `.timer-digits` for its save.

TD.gameOver (core.js): read `opts.coop` (C15; co-op Sketch/Charades and 20 Questions iPad mode pass `coop: true`) and `opts.peekLabel` (C16; these games pass "👀 Look back at the words" / "👀 Look back at our questions").

TD.confirmTap (C5): if added, `twenty.js`'s local `confirmTap(btn, sure, act, ms = 3000)` can be replaced one-for-one; it adds class `tw-armed`.

### Scores (First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking)

| Game | Before | After | Still weak |
|---|---|---|---|
| Sketch and Guess | 8/6/7/6/7/8/8 | 8/8/8/7/8/8/8 | Silent time-up and one-sided digits until C1/C2 land |
| Seated Charades | 8/6/7/6/7/7/7 | 8/8/8/7/8/7/7 | Same; co-op end-card wording until C15 |
| 20 Questions | 9/7/8/7/8/8/9 | 9/9/9/8/8/8/9 | Person-mode iPad portrait still has an empty lower half (C24) |

### Learnings
1. An undo for a table action must sit where the slip is noticed. A co-op "got it" slip is noticed on the next pass cover, so "Not yet" belongs on that cover, not on the screen that has already gone.
2. When a correction re-scores, rebuild the result panel from one function (`resultSide(di, item, gi, tapped)`) and roll the scores from the old values. A second code path for the corrected state would drift from the first.
3. Headless WebKit runs the flip, count and pause of a co-op "got it" in more than 1.5 s where Chromium takes under 1 s. Wait for the next element (`locator.waitFor`) in tests, never a fixed delay.

## R6 fix, S1 part B: Secret Rule, Name Place Animal Thing, Good Guess

Files edited: `games/secretrule.js`, `games/npat.js`, `games/goodguess.js` only.
Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S1-work/fixB-sr.js`, `fixB-np.js`, `fixB-np-dbg.js`, `fixB-gg.js`,
`fixB-misc.js`, `fixB-sr-meas.js`, `fixB-old.js` (old saves). Shots: `.../R6/S1-work/shots/fixB-*`.
Suite: `TD_ONLY=secretrule,npat,goodguess` ALL PASSED in Chromium and in WebKit (`fixB-suite.log`, `fixB-suite-wk.log`).
No page errors in any run. Sizes: 820×1180 WebKit with the guide, 1180×820 and 390×844 Chromium, 390 with reduced motion.

Counts: 30 observations. Fixed 26, needs shared change 4 (secretrule 9, secretrule 10, npat 1, goodguess 6). Skipped 0.

### Observation table

| Id | Status | Proof |
|---|---|---|
| secretrule 1 (Blocks, number entry) | Fixed. Full-width "Next number ›" key under the pad (0 now spans two keys); the line above the boxes says "Just 5? Tap Next number. For 53, tap 3." while a box could still take a digit; the predict label says "Fill all three boxes" until full. Guide step 2 now asks her to type 5, Next number, 3, Next number, 1 (waits on state with `until`), step 3 asks for the prediction. No auto-advance (two-digit numbers). | fixB-sr A log: `hint after 5`, `slots 5 3 1`, guide 2→3→4; `fixB-sr-A820wk-01-typed-5.png`, `-02-guide3.png` |
| secretrule 2 (Blocks, one-tap Show the rule) | Fixed in every mode with local `confirmTap(btn, sure, act, ms = 3000)`: first tap shows "Sure? Tap again to show it" (Race: "Sure? Nobody scores") in a dark armed style, 3 s then the label returns. Person mode too. The 4-of-4 "Show the rule" after a passed check stays one tap (earned). | A log: `after 1 tap revealed? 0`, `after timeout label 🔓 Show the rule`; C log `one tap 0`; `fixB-sr-A820wk-04-armed.png` |
| secretrule 3 (Race scoring) | Fixed. Race scores only through Check my idea: a pass reveals with "Show the rule and score" and gives the checker the point ("Shakti cracked it with 3 of 4 right. +1 point."), banner in her colour. Show the rule is the two-tap give-up, no point. The rule book's handicap is now enforced: a "Head start" setup row (Race only, stored by seat like Good Guess's Wider target): that player's check passes with 3 of 4. Old Race saves that were revealed but not judged keep the old name picker. | B log `check done … Head start: 3 right is enough`, `judged … +1 point`, `scores Shakti 1`; `fixB-sr-B1180-04-race-scored.png`; fixB-old log |
| secretrule 4 | Fixed. "Guessers: … Write each test on paper under ✅ fits or ❌ doesn't fit. Shakti taps the answer here." Marks are numbered (1✅ 2❌ 3✅). Rule book steps say to write tests on paper. | C log `strip 1✅ 2❌ 3✅`; `fixB-sr-C390-02-marks.png` |
| secretrule 5 | Fixed with game CSS (`.sr-ptimer .btn.ghost { display:none }`). | C log `reset visible 0` |
| secretrule 6 | Fixed. At ≤520 px the person timer is one line (digits and bar, no buttons; it starts on the first mark), the tip moved below the action buttons, tally buttons 92 px. Page 1032 → 905 px; tally, Take back, clock, Someone guessed it, Show the rule and Peek are all above the fold (only the tip is below). | `fixB-sr-C390-02-marks.png`, C audit |
| secretrule 7 | Fixed. At ≤520 px the example becomes a 44 px sticky strip under the header (tiles only); the column wrappers use `display:contents` so it sticks for the whole page. | D log `clue rect [64,44]` after scrolling to the bottom; `fixB-sr-D390-01-scrolled.png` |
| secretrule 8 | Fixed. Landscape compaction (slots, pad gaps, clue, predict height) keeps all keys ≥44 px with the new Next key and hint line. 1180 Race page = 820 px. | fixB-sr-meas log `820`; `fixB-sr-B1180-02-race-tests.png` (before the last trim) |
| secretrule 9 (setup Start below fold) | Needs shared change (C9). A two-column options grid inside the 520 px setup card made every seg wrap; reverted. Race setup is 1128 px tall at 1180×820 with the new Head start row. | fixB-sr B log `setup audit` |
| secretrule 10 (Together end card wording) | Needs shared change (C15). Together already omits `winner`; it now also passes `coop: true`, so either form of the C15 fix covers it. | A log `over … winner and loser` (until C15 lands) |
| secretrule 11 (Delight) | Fixed. On the reveal, every 😮 row in the log lights up gold in turn (`glowLine`, 0.3 s each, stays lit); the line under the rule says "They light up in the log. Which surprise taught you the most?" | A log `glow 3 sur 3`; `fixB-sr-A820wk-06-reveal.png` |
| secretrule 12 (Delight) | Fixed. New "🚆 On this train" idea type (8 rules: carriage, window, metal, station names, packing, sounds, green outside, things you can open); the pick screen deals three of the old kinds plus one train card. | C log `ideas … / 🚆 ON THIS TRAIN`; `fixB-sr-C390-01-pick.png` |
| secretrule (C13, C19 game side) | Fixed. "Who guessed it?" is now a bottom sheet over the visible game ("🙋 Who named it?"), not a pass cover. Result banners use the scorer's colour (Race point, person-mode guesser). | `fixB-sr-C390-03-who-sheet.png`; B log `banner Shakti cracked it` |
| npat 1 (Blocks, silent time-up) | Needs shared change (C1). Game side: the letter tile turns over to a coral "✏️ Pencils down" card for 2.2 s with a chime (see npat 10). | `fixB-npdbg-01-down.png` |
| npat 2 | Fixed. A small copy of the letter turned 180° sits in the tile's corner (playing-card style), and M and W are underlined in both copies. | fixB-misc log `np-l np-ul`, `fixB-misc-npM-01-W.png` |
| npat 3 | Fixed. Save with an empty square first turns dark and says "Amma's Thing is empty. Tap again to count it as 0." (4 s). After Save, the next round's spin screen shows "✏️ Fix last round (I)" until Spin: it subtracts the round, reopens the same sheet with every square and star kept. History now stores per-square points (old saves without them show no Fix button). The last round of a game cannot be reopened after the end card (it would count the win in Today's tally twice); the empty-square check still guards it. | np logs `save first tap …`, `fixed back … pending [[10,5,0,10],…]`, `fix gone after spin 0`; fixB-old `np old: fix btn 0` |
| npat 4 | Fixed. The guide ends at Start ("When the time is up, the letter turns over"); its last step runs from the timer's onDone without dimming the writing time. Tapping Score early skips straight to the score-screen steps (`tour.jump`). | A log `guide during writing? 0`, then `Time is up. Read your words out loud…` |
| npat 5 | Fixed. The tile loses the dim `.q` colour when the spin starts: the flicking letters are full white. | logs `spin color rgb(255, 255, 255)`; `fixB-np-B1180-01-spin-mid.png` |
| npat 6 | Fixed. Below 600 px the score screen shows one heading at a time with everyone's 10/5/0 row and running total under it, plus Back / Next heading. Tablet keeps the three sheets. | `fixB-np-C390-04-save-armed.png` |
| npat 7 | Fixed. No scorebar highlight on the round screen; "Appa: tap Spin for a letter" names the spinner. | logs `scorebar active 0` |
| npat 8 | Fixed. "+ One more round" is a small ghost button under Play again / Change settings. | final log text |
| npat 9 (Delight) | Fixed. Under the "name the cleverest answer" line, a ☆/⭐ chip per player; stars are saved per round and shown as a "⭐ clever" row in the final table, with "They do not add to the points." | final log `⭐ clever · ⭐ ·` |
| npat 10 (Delight) | Fixed (see npat 1): tile flip to "✏️ Pencils down", then back to the letter. Instant with reduced motion. | `fixB-npdbg-01-down.png`; C390 log `down card ✏️ Pencils down` |
| goodguess 1 | Fixed. "✏️ Fix a typing slip" under Next question, with "Only if the iPad shows a different number from the one on paper." It takes the points back, returns to the same question with every box filled (and the counted number for check questions), and re-scores. | gg logs `fix: scores [0,5,0] -> [0,2,0] \| values 4500,45,1200000`, `after fix … 450` |
| goodguess 2 | Fixed. Under each box: "= 4,500 metres" once the number has 4+ digits or was typed with commas/decimals; years are left alone. | logs `echo = 4,500 metres \| metres \| = 1,200,000 metres`; `fixB-gg-C390-01-typed.png` |
| goodguess 3 | Fixed. `tour.part('gg-reveal')` starts after the reveal sequence resolves. | A log `guide on reveal The star is the answer…` with finished picture: `fixB-gg-A820wk-03-reveal-full.png` |
| goodguess 4 | Fixed. Each label reads "Shakti 4,500"; on a stretched scale "≈" breaks sit between neighbouring marks and the note says "≈ means not to scale". Labels near an edge anchor inward. | logs `line labels ⭐ 45 \| Appa 45 \| Shakti 4,500 \| … \| ≈` |
| goodguess 5 | Fixed. Count questions (timer or plain count) show a big +1 and small −1 tally that fills "Real number"; typing still works. On an iPad the clock and tally sit side by side so "Show who was closest" stays on screen (1180: 820 px). | logs `real after taps 3`; fixB-misc `audit … 820`; `fixB-misc-gg1180-01-count.png` |
| goodguess 6 | Needs shared change (C1). | – |
| goodguess 7 | Fixed. At ≤520 px the three boxes sit in one row (1.45 rem digits). 390 question screen fits without scrolling, Show the answer visible. | C log `audit {"scrollH":844,…}` |
| goodguess 8 | Fixed. "📣 Shakti reads" pill in her colour on the question card's band (1.15 rem); guide step 1 points at the card. | logs `band 🐘 ANIMALS 📣 Shakti reads` |
| goodguess 9 (Delight) | Fixed. End card: "🎯 Closest guess of the game: Appa, 45 for 45 handshakes (exactly right)" (by % off, years skipped, shown only within 50%), plus a fold "📋 Look back at the questions" listing each question, its answer and the closest guess in the player's colour. Log is stored in the save; old saves without it show nothing extra. | A log `final … Closest guess of the game…`; fixB-old |
| goodguess 10 (Delight) | Fixed. After a reveal the card asks "🗣️ How did you guess?" first; the worked method is behind "🧮 Show the method". | logs `method shown …` |

### Lens scores (First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking)

| Game | Before | After |
|---|---|---|
| Secret Rule | 7/5/8/7/7/7/10 | 8/8/9/8/8/8/10 |
| Name Place Animal Thing | 8/7/7/6/8/8/7 | 8/8/8/7/8/8/8 |
| Good Guess | 8/8/8/6/8/8/9 | 9/9/9/7/8/8/9 |

Table stays at 7 for NPAT and Good Guess until C1 (audible, full-card time-up) and C2 (mirrored digits) land.

### Shared changes needed (for the coordinator)

1. **C1, TD.timer time-up** (NPAT 1, Good Guess 6, Secret Rule person clock): a bell that plays even when game sounds are muted (own toggle, on by default, one soft `done` chime); whole timer card coral for the last 10 s; at 0 a 1.5 s card wash plus "⏰ Time's up" at ≥2 rem held 5 s; `opts.doneText`. These games would pass: NPAT `doneText: 'Pencils down'`, Good Guess count `doneText: 'Stop counting'`, Secret Rule person `doneText: "Time's up: one last guess each"`. NPAT's tile flip stays as the game's own cue.
2. **C4, pause under overlays**: TD.timer registry that pauses while How to play / 🧢 / a guide is open. NPAT's guide no longer runs during writing, but the rules panel and 🧢 can still open over all three clocks.
3. **C3, `TD.timer({ controls })`**: Secret Rule person mode wants `controls: 'pause'` (Reset hidden today with game CSS `.sr-ptimer .btn.ghost`), and on phones no buttons (game CSS hides `.row` at ≤520 px).
4. **TD.confirmTap**: Secret Rule uses local `confirmTap(btn, sure, act, ms = 3000)` (first tap: label → `sure`, class `armed`, tick; second tap within ms acts; timeout restores). NPAT Save needs a conditional form: `TD.confirmTap(btn, sure, act, { ms: 4000, when: () => text|false })` so it arms only when a square is empty and can put the empty square's name in the label. A shared `.btn.armed` style (dark ink fill) would replace the two game copies.
5. **C15**: `TD.gameOver` should treat `opts.coop` (Secret Rule Together passes `coop: true`) or a missing `winner` as co-op ("Everyone answers.").
6. **C9**: Secret Rule setup in Race at 1180×820 is 1128 px tall; Start needs to be pinned or the card laid out in two columns by the shared setup (a two-column options block inside the 520 px card wraps every segment button).
7. **C2**: mirrored digits for the NPAT writing clock and the Good Guess count clock.

### Learnings

1. Number boxes that take one or two digits need an explicit commit key and a hint that names the ambiguity at the moment it exists ("Just 5? Tap Next number. For 53, tap 3."); auto-advance cannot tell 5 from 53, and a guide that pre-fills the first test never teaches the key.
2. A guide step that would sit over a long timed phase belongs in the timer's onDone, with a `jump` for the family that moves on early; dimming the clock for 90 s breaks "timers visible to everyone".
3. `position: sticky` only sticks inside its parent; to keep one card of a two-column layout pinned on a phone, give the column wrappers `display: contents` at that width so the whole layout becomes the containing block. Separately: with several suites running in parallel, WebKit page loads hit the 30 s goto timeout; rerun when load drops rather than reading it as a failure.

### Coordinator requests (after the main pass)

- NPAT icon changed from 🔤 to 📝 in `TD.register` (and the same emoji on NPAT's own final card, so the game shows one icon).
- The platform fixer is building a shared `TD.confirmTap`, a `TD.timer` upgrade (audible end, last-10 s colour, pause under overlays) and a `TD.gameOver` `again` callback. Local versions kept until those land, and where to swap them:
  - `games/secretrule.js`: local `confirmTap(btn, sure, act, ms = 3000)` defined in `mount()` next to `SAVE`; used for iPad-mode "Show the rule" in `draw()` and person-mode "Show the rule" in `play()`. Swap the definition for `TD.confirmTap` and delete the `.btn.armed` rule in the game CSS if the shared one styles it.
  - `games/npat.js`: inline conditional confirm in `scoreScreen()` (`saveBtn.onclick`, `armed`/`disarm`, label names the empty square, 4 s); swap for `TD.confirmTap` once it can arm only when a condition returns a label (`when`), and delete `.game-npat .btn.armed`.
  - `games/secretrule.js` person clock: game CSS `.sr-ptimer .btn.ghost { display:none }` and the ≤520 px one-line clock stand in for `TD.timer({ controls })`.
  - `games/npat.js` `pencilsDown()` (tile flip on time-up) stays as the game's own cue after the TD.timer upgrade; no per-game workaround for the audible end or pause was added in any of the three games.
  - `TD.gameOver` `again`: not used yet. Each game's Play again is still on its own page card (Secret Rule `overButtons`, NPAT `finish()`, Good Guess `finish()`); pass `again: () => start(rotated players)` there when the callback exists.

## R6 fix, S1 part C: Robot Parent, Inventor's Pitch, Game Inventor

Files edited: `games/robot.js`, `games/pitch.js`, `games/inventor.js` only. No build, no commit.
Scripts: `S1-work/fixC-robot.js` (args: size engine [r]), `fixC-robot-fin.js`, `fixC-pitch.js` (size engine [r] players),
`fixC-pitch-guide.js`, `fixC-inv.js`, `fixC-inv-ow.js`. Shots: `S1-work/shots/fixC-*`.
Runs: Robot 820 Chromium with guide, 1180 WebKit, 390 Chromium, 820 WebKit reduced motion; Pitch 820 Chromium,
390 Chromium (2 players), 1180 WebKit, 820 WebKit reduced motion, 820 guide; Inventor 820 Chromium, 390 Chromium,
1180 WebKit, 820 WebKit reduced motion. All with real touch taps, leave-and-resume, no page errors.
Suite `TD_ONLY=robot,pitch,inventor`: ALL PASSED in Chromium and in WebKit (`TD_BROWSER=webkit`; log `S1-work/fixC-suite-wk.log`; the first WebKit attempt timed out loading `#/manual` at load average 50, and the re-run passed).

### Observation table

| Id | Result | Proof |
|---|---|---|
| robot 1 (target leaks) | Fixed. Target shows 8 s (paused while the guide talks about it), or until "🙈 Hide it". Then a card back "Target hidden · Press and hold to peek"; the target is drawn only while pressed (pointerdown, released on window pointerup/cancel/blur, keyboard Space/Enter). Hidden = no SVG, moves or fold steps in the DOM. The back keeps the target's height so the timer doesn't jump. Rule book step 1 says so. | log "after 8s: svg in DOM? false", "peek while held: true", "after release hidden: true" at all sizes; `fixC-robot-820ch-07-secret-hidden.png`, `-08-peek.png` |
| robot 2 (Finish mis-scores) | Fixed. Unequal Coder turns: Finish opens "⚖️ One more turn first?" with "Play Amma's turn" (primary, sets the Coder) and "Finish anyway". Finish anyway: if someone never coded, no winner (tally gets none); otherwise stars per challenge decide. Rule book: "Everyone has the same number of turns as Coder." | `fixC-robot-820ch-14-uneven.png`; fixC-robot-fin log: "Shakti wins! Stars per challenge: Shakti 2.5 (5 ⭐ in 2 challenges) · Appa 2 (2 ⭐ in 1 challenge)"; no-turn case "No winner this time. Amma did not get a turn as Coder." |
| robot 3 (no start point, no scale) | Fixed. Red start dot + up arrow at the centre of every Draw/Loops target, key line "● Start in the middle, facing up. 1 square = 1 cm." Three notes corrected to match the grid (smiley 7 cm, staircase steps 2 cm, triangle 7 cm). | `fixC-robot-820ch-06-secret-shown.png`, `fixC-robot-1180we-01-secret-shown.png` |
| robot 4 (silent time-up) | Needs shared change (C1) | see list below |
| robot 5 (timer below the fold) | Fixed. Grid areas: landscape target left, timer + Ready + thinking cap right; phone puts the timer above the target. | `fixC-robot-1180we-01-secret-shown.png`, `fixC-robot-390ch-01-secret-shown.png` |
| robot 6 (guide offer covers roles row) | Needs shared change (C6) | |
| robot 7 (pass cover wording) | Partly fixed: line is now "Robots, look away now. Only Shakti sees the target." The button text needs a TD.passTo option. | log "cover … Robots, look away now." |
| robot 8 (uneven bug chips) | Fixed: two equal columns, equal row heights, count in a right-aligned coral badge; same badge on the score card. | `fixC-robot-820ch-12-hunt.png`, `-14-uneven.png` |
| robot 9 (run screen offers nothing) | Fixed through robot 11. Skipped the "turn the iPad face down" line: the run screen holds no secret, and the new button needs it face up. | `fixC-robot-390ch-06-run.png` |
| robot 10 (leave mid-challenge loses it) | Fixed. `G.cur = {phase write/run/compare, name, lvl, st, left}`; time left saved every 2 s and on unmount. Carry on reopens the phase; the target reopens behind the pass cover, with the clock at the saved time (paused). Old saves (no cur) load as before. | log "resume cover? 1 svg under cover false", "left before 3:48 after resume 3:48", reload during run reopens "Run 1" |
| robot 11 (Delight: Does not compute) | Fixed: "🤖 Does not compute" button on the run screen: soft "nope" sound (sound on), the robot shakes its head, a counter "×2". | `fixC-robot-390ch-06-run.png` |
| robot 12 (Delight: compare on stars screen) | Fixed: target thumbnail with "Hold the Robot's work up next to the iPad. What is the funniest difference? What made it happen?" | `fixC-robot-820ch-13-stars.png` |
| pitch 1 (pitch screen lacks problem and twist) | Fixed: `miniProblem` (problem + twist) heads every pitch screen. | `fixC-pitch-820ch3-02-pitch1.png` |
| pitch 2 (last cover says "Pass", 🙈, grey) | Fixed game-locally: an in-page sun-coloured "🏅 All the votes are in / Put the iPad in the middle" card with "Show the awards". No pass cover (nothing is secret once the last ballot closes). Shared TD.reveal still wanted for consistency. | `fixC-pitch-820ch3-04-allin.png` |
| pitch 3 (silent sketch time-up) | Needs shared change (C1) | |
| pitch 4 (one timer autostarts, the other not) | Fixed: the one-minute pitch clock starts with the screen. | log "pitch timer 0:59" right after the screen opens |
| pitch 5 (awards rows overflow, slow) | Fixed: rows start 0.18 s apart and overlap (≈1.2 s for five), the card clips while they slide, then the points count. | `fixC-pitch-820ch3-05-results-mid.png` |
| pitch 6 (leftover glow box) | Fixed: the whole winning row glows, and the glow is cleared when the end card closes. | log "glow left? 0" |
| pitch 7 (1-1-1 tie reads as failure) | Fixed: "🤝 Shared by everyone, 1 vote each" in a neutral pill; rule book and example updated. The no-medal rule is kept. | `fixC-pitch-820ch3-06-results.png` |
| pitch 8 (resume loses the round) | Fixed: `G.cur = {phase sketch/pitch/vote, problem, twist, k, inv, left}`; Carry on reopens the sketch with the time left (waits for Start), or the pitch, or restarts the ballots. | log "sketch left before 2:58 after 2:58", same problem shown |
| pitch 9 (ballot shows names only) | Fixed: optional "Invention name" field on each pitch screen; ballot buttons read "Appa · Soap Glove" (2-player text too). | `fixC-pitch-820ch3-02-pitch1.png`, `-03-ballot.png` |
| pitch 10 (Delight: mirrored digits) | Needs shared change (C2, `TD.timer({ mirror: true })`) | |
| pitch 11 (Delight: guess before awards) | Fixed: on the all-in card, "Before you look: who won Funniest?" with one tap per name (or skip); after the rows land, "Your guess for Funniest: Appa. Right." / "It went to Amma. What made that one funnier?" / "Everyone shared it this time." | `-04-allin.png`, results log |
| pitch C14 | Fixed: the face-down problem card holds no text; the problem is written on at the flip. | log "face-down text: (empty)" |
| inventor 1 (examples ignore the kit) | Fixed: examples for all 30 goals (rules 1–3) and all 45 twists (twist line), used as placeholders in steps 3 and 5. Script check: every goal and twist has one. | log placeholders for "Spot it first" / "Count in twos" |
| inventor 2 (fix never reaches the card) | Fixed: step 5 shows the rule the problem points to as an editable field (long/short/ties → rule 3, nochoice/luck/runaway/confusing → rule 2, none → twist), the other rules in a fold; "what did you change" is an optional note. | `fixC-inv-820ch-06-fix.png`; saved card shows the step-5 rule |
| inventor 3 ("On your turn" for non-turn goals) | Fixed: per-goal label, e.g. "2. When a new card is turned over, you"; saved text uses it. | `fixC-inv-820ch-03-rules-paper.png` |
| inventor 4 (typing four sentences) | Fixed: "✏️ We wrote the rules on paper" makes rules 1–3 optional (name still needed); blank rules save as "On paper." and the card shows "📝 Rules: on paper". | `-03-rules-paper.png`, `-08-read-turned.png` |
| inventor 5 (kit missing from saved card) | Fixed: goal, twist and theme chips under the title (old saves without a kit show none). | `-08-read-turned.png` |
| inventor 6 (always 3 players; "by Shakti") | Fixed: 2/3 players on step 3; "Made by" field on step 5, default "Shakti and Appa" from the names. | read log "A game by Shakti and Appa … 👥 2 players" |
| inventor 7 (fan of 4 vs deal of 3) | Fixed: home fan shows the three dealt cards plus a dashed "🏁 GOAL · you pick it" flag. | `fixC-inv-820ch-01-home.png` |
| inventor 8 (phone inputs cut off) | Fixed: rules 1 and 3 are two-row text boxes at every size. | `fixC-inv-390ch-*` |
| inventor 9 (theme unused) | Fixed: optional "in our space game, the coins are…" blank; shown on the step 4 card, the saved card ("The story"), share text and the edit form. | read log "Space: the coins are moon rocks." |
| inventor 10 (Delight: print-style view) | Fixed: "🔍 Big rule sheet" (larger type) and "↻ Turn to face across" (rotates the card 180°; no rotating animation, see learning 1). | `fixC-inv-820ch-08-read-turned.png` |
| inventor 11 (Delight: tally helper) | Fixed: optional "🔢 Keep score here" fold on step 4, counters in player colours with + / − / Clear, kept in the draft, gone on step 5. | `fixC-inv-820ch-05-play-tally.png` |

Counts: 34 observations. Fixed 29, partly fixed 1 (robot 7), needs shared change 4 (robot 4, robot 6, pitch 3, pitch 10), skipped 0
(one sub-line of robot 9 skipped, reason above). Plus C14 for Pitch.

### Lens scores (First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking)

| Game | Before | After |
|---|---|---|
| Robot Parent | 7/8/6/6/7/8/9 | 7/9/8/8/8/8/9 (First 30 s waits on C6) |
| Inventor's Pitch | 8/7/7/6/7/7/8 | 8/8/8/7/8/8/8 (Table waits on C1 and C2) |
| Game Inventor | 7/7/7/5/8/8/8 | 8/8/8/7/8/8/9 |

### Shared changes needed (for the platform fixer)

1. `TD.timer` (C1): a bell that plays at 0 whether or not game sound is on (call the raw beep, not `TD.beep`), with a 🔔 toggle on the timer, on by default; whole card coral for the last 10 s; at 0 a 1.5 s card wash and a "⏰ Time's up" line ≥ 2 rem held 5 s; `opts.doneText`. Robot uses it for "Write the program" (doneText "Pens down"), Pitch for "Sketch time" ("Pencils down") and "One minute" ("Pitch over").
2. `TD.timer` (C4): a registry of running timers, paused while `.rules-panel`, the 🧢 coach panel or `TD.guide` is open. Robot and Pitch call no pause of their own.
3. `TD.timer` read-back: add `el.left()` (seconds left) and `opts.total` (so a resumed timer created with `seconds: left` draws its bar against the full time). Robot and Pitch parse `.timer-digits` today to save time left; they would switch to `el.left()`.
4. `TD.timer({ mirror: true })` (C2) for Pitch's one-minute clock, and `controls`/`autostart` (C3) to replace per-game choices.
5. `TD.passTo(player, message, { button })` so Robot's cover can say "I'm Shakti, show me the target" (robot 7).
6. `TD.reveal(title, line, button)` (C13); Pitch's game-local all-in card can move to it.
7. C6 guide-offer placement (robot 6: the offer card covers the roles row that guide step 1 points at).

### Learnings

1. A CSS transition that rotates a tall card 180° passes 90°, where the card is wider than a phone; mobile browsers then zoom the whole page out and stay zoomed (seen as `innerWidth` 639 at 390). Turn it instantly and fade instead, or clip the parent.
2. A secret the holder must keep consulting works as "hold to peek" with the DOM emptied when released; the card back must keep the target's height so the timer and buttons under it don't move when it hides.
3. Mid-phase resume needs only a phase record plus time left: save the time every 2 s and on cleanup, reopen behind the same pass cover, and leave the clock paused after a break.

## R6 fix, S1 part D: Mystery on the Night Train, Table Talk, Window Spotter

Files edited: `games/mystery.js`, `games/talk.js`, `games/spotter.js` only. Scripts: `S1-work/fixD-*.js`;
shots: `S1-work/shots/fixD-*` (paths below are relative to `S1-work/shots/`).

### Observation table

| Obs | Result | Proof |
|---|---|---|
| mystery 1 end card over "Tell the story first" | Fixed. `TD.gameOver` no longer fires on the right accusation. The ending shows "Tell the story first", then "How the clues fit", the ending and the case file, then a **✓ Close the case** button that opens the end card. | fixD-myst.js log: `over null` after accusation, `over after story? 0`, end card only after Close (fixD-myst-1180-26-closed.png, 820wk too) |
| mystery 2 "3 of 4 answers match" | Fixed. Try 1: "One of your answers does not match the clues. Check each one against your notebook." Try 2 names the question. Try 3 gives the reason. Tries saved (`st.accTries`). | log `acc fb try 1/2/3` (820wk, 1180) |
| mystery 3 cramped 3-col clue grid at 820 | Fixed. 2 columns between 521 and 900 px. | fixD-myst-820wkg-03-guide1.png |
| mystery 4 nothing points to the puzzle | Fixed. When the last clue opens, the count line becomes a button "6 of 6 found · go to the puzzle ↓" that scrolls to the puzzle (scroll-margin clears the sticky header). | fixD-myst-1180-06-went-to-puzzle.png, fixD-myst-390r-01-map-puzzle.png |
| mystery 5 landscape one long column | Fixed. ≥1000 px: story and clues left; notebook and puzzle in a sticky right column. | fixD-myst-1180-06, -16 |
| mystery 6 phone map 8 px text, 39 px buttons | Fixed. `.md-opt` min-width 48 px; map preview scrolls sideways at 560 px. | audit `small: []`; map scroll [560, 316]; fixD-myst-390r-01 |
| mystery 7 "Reader: a parent" | Fixed. Parent parts alternate the saved second and third names (Appa, Amma). | fixD-myst-820wkg-03-guide1.png ("READER: APPA", "READER: AMMA") |
| mystery 8 (delight) wheel drag | Fixed. Pointer drag on the inner ring follows the finger, clicks once per letter, snaps on release; buttons kept. Rule book mentions it. | log `wheel drag … D means D -> D means A` (3 steps clockwise), fixD-myst-1180-12-wheel-drag.png |
| mystery 9 (delight) hunch card | Fixed. After SOLVED in chapters 2 and 3, a "🤫 Secret hunch" card with **✓ We have folded our hunches**; the next-chapter button appears after it. Old saves: counts as folded once the next puzzle is solved. | fixD-myst-1180-16-p2-solved.png; log `hunch fold btn 1`, old-save `ch2 fold 1` |
| talk 1 guide line contradicts first card | Fixed. First card of a Mix session is never an Ask-a-parent card; the name now sits on the card, so step 1's ring covers it ("The name on the card says who answers first"). | fixD-talk-820wk guide log |
| talk 2 three places to look | Fixed. "Shakti answers first" is a pill in the card's band in her colour; category label small beneath. | fixD-talk-820wk-07-next.png |
| talk 3 asker always seat 0 | Fixed. Asker = stored name, else a player called Shakti, else seat 1. Tapping the name on the card changes who asks (stored by name). Setup says so. | log `asker changed … Appa asks`; fixD-talk-390r-02-parents.png |
| talk 4 guide offer covers chips | Needs shared change (C6). Game side: the who-answers line moved into the card, so the offer no longer covers it. | — |
| talk 5 card size, end buttons crowded | Fixed. Card min-height capped at min(38vh, 420 px); Change players and We're done talking moved to a top row. | fixD-talk-820wk-07-next.png |
| talk 6 Guess first has no payoff | Fixed. In Guess first, name chips "Closest guess:" under the card (one per card, movable, counts per name); end card lists "Best guessers: Amma 1, Shakti 1". | log `best after/moved`, `over …Best guessers…` |
| talk 7 resume drops the card | Fixed. `talk:state` stores players, category, who answers, card, counts, hearts; setup shows "Carry on talking? Continue". Cleared on Done and on a new Start. | log `resumed band … Appa asks … q What was your favourite trip as a child?` |
| talk 8 (delight) ↻ Turn | Fixed game-side: "↻ Turn card" rotates the deck 180°, resets on Next. Shared C25 still wanted. | fixD-talk-820wk-06-turned.png, log `turned after next? false` |
| talk 9 (delight) end recap | Fixed. End card: "You saved: “…”" (this session's hearts, first 3 + count). | log `over` |
| talk 10 "Next question" wraps at 390 | Fixed. "Next" below 420 px. | fixD-talk-390r-02-parents.png |
| spotter 1 can't picture items | Fixed. `LOOK` lines for 37 hard squares (by label, so saved cards get them), shown in the stamp sheet and on a 0.55 s hold of any square (hold never stamps). Guide step and rules mention the hold. | log `hold sheet … A big round heap of sticks…`, `stamped after hold? 0`; fixD-spot-race-1180-02-hold.png |
| spotter 2 Race stamps land on the open card | Fixed. Race tap opens "Stamp "Camel" on Shakti's card?" (owner name in colour), "✓ Yes, Shakti saw it", "It was Appa: stamp Appa's card" for other cards holding the same empty square, Cancel. | log `sheet … Stamp "Stork's nest" on Shakti’s card?`, `it-was -> tab Amma`; fixD-spot-race-1180-03-who-sheet.png |
| spotter 3 challenge guesses on paper | Fixed. Race: one number box per player; Team: Lowest/Highest with the 2×+1 rule checked live ("Too wide. With 5 as the lowest…"). Lock is disabled until filled. Count phase shows locked guesses; real-count box appears at time-up, on "We have counted", or at once for untimed challenges; the iPad names the closest (ties share) or says inside/outside. Old saved challenges keep the old picker. | logs `after check Real count: 8. Closest: Appa (9).`, `Inside your range of 5 to 11`; fixD-spot-old.js; shots -07-guesses, -09-count |
| spotter 4 Team end "winner and loser" | Needs shared change (C15). | log `over … winner and loser` (Team) |
| spotter 5 stamp hides the card | Fixed. Stamp is a 40 % corner badge; label and picture stay readable; square keeps the spotter's tint. | fixD-spot-team-820wkg-11-wild-mode.png |
| spotter 6 wild choice not visible | Fixed. Wild mode dims stamped squares to 45 %, empty ones get a slow gold pulse (static ring with reduced motion); "Which finish a line?" button then tags squares that would finish a line "→ line". | fixD-spot-team-820wkg-11 |
| spotter 7 status reflow in wild mode | Fixed. `.sp-status` reserves two lines. Also the Wonder card no longer slides up from below on every repaint (it overlapped the buttons in WebKit); it fades in only for a new stamp. | fixD-spot-team-820wkg-09-count.png (before) vs later runs |
| spotter 8 10 px phone labels | Fixed. ≤520 px: labels min 11.5 px, wrap anywhere, emoji 28 %. (12 px does not fit "Three-wheeled" in a 5×5 cell at 390.) | fixD-spot-race-390r-11-faced.png |
| spotter 9 card reads one way | Fixed game-side: "↻ Turn" on the ticket header turns the card 180°, stored per card owner by name (`st.face`). Survives reload. | log `resumed faced 1`; fixD-spot-race-390r-11 |
| spotter 10 goal card over Race tabs | Needs shared change (C6, goalHint placement). | — |
| spotter 11 (delight) own square | Fixed. "✏️ Add your own square" (one per card): tap an empty square, type a word, pick one of 12 pictures; dotted border; its own Wonder question. | log `own cells 1 own btn left 0`, survives reload; -12-own-sheet.png |
| spotter 12 (delight) day timeline | Fixed. Stamps record a time (`card.times`); the Finish sheet shows "Your day: what was the turning point?" with each stamp in order ("10:23 🏭 Factory chimney"). Older stamps have no time and are left out. | log `finish sheet … Your day …` |
| C1 silent time-up (Spotter count) | Needs shared change, see below. | — |
| C14 secrets in face-down DOM | Nothing to change: none of these three games has hidden information on a face-down card. | — |

Counts (part D): 31 observations. Fixed 27 (incl. 5 delight), Needs shared change 4 (talk 4, spotter 4, spotter 10, C1 for spotter), Skipped 0.

### Scores (First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking)

- Mystery: 8/8/9/7/7/8/10 → 8/9/9/8/8/8/10
- Table Talk: 8/8/6/5/8/8/6 → 9/9/7/7/8/8/7
- Window Spotter: 8/7/8/6/8/7/8 → 8/8/9/7/8/7/9 (Table and Consistency wait on C1/C6/C15)

### Shared changes needed

1. **C1, for a clock that is not a `TD.timer`.** Spotter's challenge clock is wall-clock (`c.end` saved, so a 15-minute count survives leaving the game). It needs either
   - `TD.timer({ endsAt: msEpoch, onDone, controls: 'none', doneText: 'Stop counting' })`, which counts to an absolute end time and rebuilds after a reload; or
   - `TD.timeUp(el, { text })`: plays the timer bell even when game sounds are muted (the C1 "🔔 Bell" setting), washes `el` coral for 1.5 s and shows the text at ≥2 rem.
   Today it calls `TD.beep('done')` once (silent by default).
2. **C4 pause hook must be opt-out.** If `TD.timer` pauses under rules/coach overlays, an out-of-the-window count (Spotter, Good Guess "check it") must not pause: add `opts.wall: true`.
3. **C6** guide offer and goal card placement: they cover Talk's category chips and Spotter's Race tabs.
4. **C15** Spotter Team calls `TD.gameOver` without `winner`; `const coop = g.coop || opts.coop || !('winner' in opts)` fixes its "winner and loser" line.
5. **C16** "Look at the board first" reads oddly in Talk and Mystery (no board).
6. **C25** a shared "↻ Turn": Talk (`.talk-deck.tk-turned`) and Spotter (`.sp-ticket.faced`, per owner) now do it game-side; swap to the helper if one lands. Note: app.js `faceToFace()` treats any element rotated 180° as face to face, so a turned Spotter card makes a goal hint (if still up) draw a second copy. Harmless today; the helper should mark turned cards so goalHint ignores them.

### Tests

- Real-tap scripts: `fixD-talk.js` (820 WebKit with guide, 1180, 390 reduced motion, 820), `fixD-spot.js` (820 WebKit Team with guide; 1180 Race; 390 Race reduced motion), `fixD-spotold.js` (old save with a challenge in the old format), `fixD-myst.js` (820 WebKit with guide, 1180 Chromium: all chapters, wheel drag, hunch, three wrong accusations, story, Close the case), `fixD-myst390.js` (390 reduced motion, old save without `folded`, map puzzle). Resume: Talk Continue, Spotter reload (own square and turned card kept), Mystery reload into chapter. No page errors.
- Suite `TD_ONLY=mystery,talk,spotter`: Chromium ALL PASSED; `TD_BROWSER=webkit` ALL PASSED (log `S1-work/fixD-suite-wk.log`). Two earlier WebKit runs failed on load only (load average ~40): `#/manual` took 24 s to load (30 s limit) and the Spotter `#rules-btn` click took 3.6–4.9 s (5 s limit). The same clicks took 0.3–1.5 s once load dropped, and HEAD's spotter.js was just as slow under that load. One Chromium run failed once with "talk: ipad scrolls sideways by 22px": the card's deal animation starts 40 px to the right and a loaded machine sampled it at frame 0. Fixed with `overflow-x: clip` on `.game-talk`.

### Learnings

1. A CSS entrance animation on an element rebuilt by every repaint (Spotter's Wonder card used the sheet's translateY(100%) slide) replays on each tap and overlaps whatever sits below it. Animate only when the content is new.
2. Suites sample layout ~350 ms after Start; an entrance animation that starts off-screen to the side can read as sideways scroll under load. Clip the game root on x, or start entrances inside the box.
3. A hold-to-peek on a tappable square needs a "pressed" flag reset on every pointerdown, and the peek sheet must ignore the backdrop tap that comes from the finger lifting (WebKit sends the click to whatever is under the finger).
