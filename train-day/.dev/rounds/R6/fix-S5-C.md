# R6 fix, slice S5, part C: Pig and Take-Away

Files edited: `games/pig.js`, `games/takeaway.js` only. Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-work/C/`
(pig.js, ta.js, stall.js, plus logs). Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-shots/C/`.

Suite: `TD_ONLY=pig,takeaway node .dev/test-all.js` ALL PASSED in Chromium and in WebKit (`TD_BROWSER=webkit`).
Play-throughs with real touch taps, no console errors in any run: Pig at 820×1180 WebKit with the guided turn, 1180×820
Chromium and WebKit (two dice, panel on), 390×844 Chromium, reduced motion at 820×1180. Take-Away: Matchsticks 820×1180
WebKit and 1180×820, Race 1180×820 with the guided turn plus the full trick and stars, Race 390×844, Nim vs iPad Expert
390×844 WebKit, Matchsticks 3 players with reduced motion. Take back was tested in every Take-Away run. Resume and the
stalled-tween end card were tested in stall.js.

## Pig

| Id | Result | Proof |
|---|---|---|
| Pig 1 [Polish] banner lags on Bank | Fixed. `doBank` sets the banner and tray colour to the next player at once. | pig-*.log "bank anim banner: Appa's turn: tap Roll / msg: Shakti banks 19 … Appa, tap Roll"; `pig-land-chromium-…-bankanim.png` |
| Pig 2 [Confusing] landscape page grows with the Thinking panel | Fixed. `.pg-main` / `.pg-side` columns in landscape ≥ 960 px: race, dice and buttons on the left; panel and turn list on the right, sticky under the header, scrolling on their own. | scrollHeight 820 = innerHeight 820 with the panel and two dice on; `pig-land-chromium-skip-Everyone50pointsshortAdvancedtwodice-rolled.png` |
| Pig 3 [Delight] draw the 6×6 grid | Done. The panel shows every way the dice can land: one die = six faces with the 1 in red; two dice = 6×6 grid, 11 red squares, double 1s dark, white squares show the sum. | same shot (two dice); `pig-ipad-webkit-guide-Everyone50pointsshort-prebank.png` (one die) |
| Pig 4 [Delight] write the turn as a sum | Done. "This turn: 3 5 6 6  3 + 5 + 6 + 6 = 20"; with two dice each throw's sum ("12 + 7 = 19"). | logs "chips before bank", prebank shot |
| End-card fallback | Done. A 2.2 s timer after the winning roll finishes any stalled motion and shows the card once (`ended` guard, cleared by Play again / leaving). | stall.js with `gsap.globalTimeline.pause()`: card 2255 ms after the tap (WebKit, in-page timing) |
| Debrief filter | Done. Questions carry `when`; "Two dice: did doubles help…" only on Advanced, "Did the Thinking panel change a choice…" only when the panel was on for someone. Passed as `opts.questions`, general ones after. | pig-rm.log (panel off: no panel question); pig-phone.log (two dice question) |

Scores (First 30 s / Intuitive / Delight / Two-sided / Visual craft / Consistency / Thinking):
9 / 9 / 8 / 8 / 8 / 8 / 9 → 9 / 9 / 9 / 8 / 9 / 8 / 9.

## Take-Away

| Id | Result | Proof |
|---|---|---|
| TA 1 [Confusing] setup order, Start below the fold | Fixed. The game settings now sit inside the player card (`extra`): Who's playing, then Pick a game, then Start, as in the other games. Start is sticky at the bottom of the screen while the card is taller than it. | Start at y 1030–1090 of 1180 (iPad portrait), 748–808 of 820 (landscape), 772–832 of 844 (phone); `ta-ipad-webkit-skip-Matchsticks-00-setup.png` |
| TA 2 [Confusing] defaults to 3 players | Fixed. First visit defaults to 2 (`count:takeaway` seeded to 2 only when unset, so a saved 3 stays). | setup log `count: 2` |
| TA 3 [Confusing] no stick count | Fixed. A 64 px "N left" number at the right edge of the tray, behind a dashed divider. It changes when the taken sticks land. | `ta-land-chromium-skip-Matchsticks-mid.png`, `ta-ipad-webkit-skip-Matchsticks-tbfail.png` (13 left) |
| TA 4 [Delight] Matchsticks end redraw | Done. At the end the tray shows every stick coloured by who took it, one group per round with its sum ("3 + 1 = 4"). With 2 players a round ends on the winner's move, so the trick shows as rounds of 4. "Look at the board first" now has something to look at. | `ta-ipad-webkit-skip-Matchsticks-after.png` |
| TA 5 [Delight] Race stars on request | Done. Under "The whole trick" (Race only): "⭐ Mark the key numbers on the board" / "Take the ⭐ off". Stored per goal and step; the board repaints at once and keeps the stars next game. | log "stars on board: 1,5,9,13,17,21"; `ta-land-chromium-guide-Raceto21-stars-next.png` |
| TA 6 [Confusing] Race questions after Nim | Fixed. Per-mode question list with `when` (key numbers for Race/Matchsticks, "two rows the same size" for Nim, "1 to 4 sticks" for Matchsticks, step-specific Race question, iPad and 3-player questions only then). | ta-nim-phone.log, ta-sticks-reduced log, ta-race logs |
| TA 7 [Polish] resume wording | Fixed. "Finish your last game?" and a local plural helper ("1 move so far"). | stall.js "Finish your last game? / Race to 21: Shakti vs Appa, 7 moves so far." |
| Found: Take back missed in WebKit | Fixed. A Take back tap landing just as a move finished went to a button that the repaint had replaced. The tool buttons are now made once and updated, so the tap reaches the same element. | WebKit Matchsticks log: before the change "no Yes button", after "take back: … 12 left => … 15 left" |
| End-card fallback | Done. A 1.3 s timer per move calls `settle()` if the move's motion has not finished; the card follows 0.9 s later. | stall.js frozen GSAP: card 2471 ms after the tap (WebKit, in-page) |

Scores: 8 / 9 / 7 / 8 / 8 / 7 / 9 → 9 / 9 / 8 / 8 / 8 / 8 / 9.

## Counts
11 review items. All 7 Confusing and Polish items are fixed and all 4 Delight ideas (Pig 3 and 4, TA 4 and 5) are done.
None was skipped, and none needs a shared change: the four below are clean-ups for code I worked around in the game files.
Also done: 2 end-card fallbacks, 2 debrief filters, and the Take back race found during testing.

## Shared changes (for the coordinator; worked around locally)
1. `TD.gameOver`: accept debrief entries `{ q, when(settings) }` and an `opts.settings` object, then filter before the
   shuffle. Pig and Take-Away now build `opts.questions` themselves (own filtered questions shuffled, then
   `TD.shuffle(TD.DEBRIEF)`). That keeps the registry `debrief` as plain strings for the suite.
2. `TD.playerSetup`: an `opts.defaultCount`. Take-Away seeds `td:count:takeaway = 2` when it is unset.
3. `TD.plural(n, word)`: Take-Away has a local `plural`.
4. End card emoji (cross-app 4): Take-Away vs the iPad still shows 🎉 when the iPad wins; this needs `opts.emoji` in `TD.gameOver`.

## Learnings
- Buttons that get rebuilt on every repaint lose taps that land while an animation finishes (seen in WebKit, where GSAP
  runs slower). Make tool buttons once and update `disabled` and text in place.
- To test the end-card fallback, freeze the animations (`gsap.globalTimeline.pause()`) and time from pointerdown to
  the card with in-page `performance.now()`. Wall-clock timing in headless WebKit adds 1–2 s of driver latency.
- For a landscape side panel, use `position: sticky` under the header with `max-height: calc(100dvh - header - margins)`
  and its own scroll. The left column then never moves, whatever the panel holds.
