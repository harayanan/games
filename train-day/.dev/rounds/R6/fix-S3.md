# R6 fix, slice S3: Pallanguzhi, Oware, Tigers and Goats, Nine Men's Morris, Tablut, Surakarta, Star Halma, Lines of Action

Work was split three ways; each part's full table is below (part M = mancala, part A = Tigers/Tablut/Surakarta, part B =
Morris/Halma/LOA). Only these eight game files were edited (plus the coordinator's Morris icon ⚪ → ⭕). No shared file,
no build, no commit. Old save formats unchanged.

## Counts (all 79 review items: 69 game items + 10 cross-app)

- Game items (Confusing + Polish + Delight, 69): **64 fixed**, **2 partly fixed** (mancala phone size: badges enlarged,
  Slow/Fast not moved because the board is width-bound), **2 skipped** (Halma #8 phone zoom would hide legal side
  holes; Surakarta #3 asked to keep the display), **1 needs a shared change** (Morris #6 = C3).
- All 10 Delight ideas built (Tigers #8 without the extra edge count: the trapped count is on the upright card).
- Cross-app C1–C10: C1, C7, C8 and C5/C6 are worked around inside the eight games; all are listed for the shared fix.

## Suite

`TD_ONLY=pallanguzhi,oware,tigers,morris,tablut,surakarta,halma,loa node .dev/test-all.js`: **ALL PASSED** in Chromium
and in WebKit (`S3-work/logs/fix/suite-chromium.txt`, `suite-webkit.txt`), after every part's last edit.

## Lens scores (First 30 s / Intuitive / Delight / Two-sided / Visual / Consistency / Thinking)

| Game | Before | After |
|---|---|---|
| Pallanguzhi | 8/6/6/8/7/6/8 | 8/8/8/8/8/8/9 |
| Oware | 8/7/7/8/7/6/8 | 8/8/8/8/8/8/9 |
| Tigers and Goats | 8/7/7/6/7/7/8 | 8/8/8/8/8/8/8 |
| Nine Men's Morris | 8/7/7/7/7/6/8 | 8/8/8/8/8/7/8 |
| Tablut | 7/6/6/7/7/7/8 | 8/8/8/8/8/8/8 |
| Surakarta | 7/7/8/6/7/7/8 | 7/8/8/8/8/8/8 |
| Star Halma | 7/6/6/4/6/6/8 | 8/7/7/8/7/7/8 |
| Lines of Action | 7/7/6/8/7/6/8 | 7/8/7/8/8/7/8 |

## Shared changes for the coordinator (exact)

1. **C1 `TD.offerGuide` (core.js):** when the page has a turned far block (`.bg-far`, `.pz-far`, `.ow-far`, `.mo-far`,
   `.far`) and `innerWidth > 520`, set the card's `top` to the game board's vertical centre minus half the card height
   (`Math.max(70, …)`). All eight games do this locally today (they move the card they get back).
2. **C2 `TD.guide` (core.js, in `show()`):** `bubble.style.rotate = st.facing === 'far' ? '180deg' : ''`, then set
   `TD.guide.facing = true`. Tigers/Tablut/Surakarta already pass `facing: 'far'` and stop turning the bubble
   themselves once `TD.guide.facing` exists; Morris step 3 and the last Halma/LOA step should get `facing: 'far'`.
3. **C3 app.js:** skip the start-of-game goal card when the game was entered with Continue (it covers Morris's take
   banner, and the mancala status lines, on resume).
4. **C4 / C10:** done per game (Take back after the end in all eight; far rows keep their height; Play again first).
   A shared `TD.endBar` is optional now.
5. **C5:** all eight games now say "Finish your last game?"; other slices may differ.
6. **C6:** all eight use 💡; the mancala pair says "Count first", the board games "Show moves".
7. **C7 `TD.gameOver` (core.js):** `celebrate-emoji` = `opts.emoji || ('winner' in opts && opts.winner === null ? '🤝' : '🎉')`.
   The games swap the emoji after the call, which stays harmless.
8. **C8:** far card upright done in Tigers, Tablut, Surakarta, Morris. Amazons (other slice) still has the old card.
9. **C9:** a "Turn for the other side" button in the How to play drawer header (not done).
10. **Done for you:** Morris `icon: '⭕'`.

## Learnings (for LEARNINGS.md)

1. `classList.toggle(name, undefined)` toggles. Pass `!!expr`; this caused the mancala status flicker (brown on orange).
2. When motion is the information (sowing), reduced motion should keep stepped state changes on a plain timer and drop
   only the flying pieces; td-fx waits resolve at once under reduced motion.
3. A new tap meaning (a prediction) must not take over an old gesture: "two taps on a pit play it" still works.
4. Face to face needs every per-player control on its owner's edge, including mid-turn ones (Halma End turn, Show me),
   and one-line cards let each card sit on its owner's side for ~15 px of board.
5. Sample a DOM property in a loop to time short effects; WebKit screenshots take ~1 s under load.

---

# R6 fix, slice S3 part M: Pallanguzhi and Oware

Files edited: `games/pallanguzhi.js`, `games/oware.js` (plus the coordinator's one-line `games/morris.js` icon change
⚪ → ⭕). Save formats unchanged; old saves load (the resume runs and the staged saves below use the old format).
Scripts: `S3-work/pz/` (`pz-pace.js` relay timing with real taps and a guess, `pz-end.js` staged end + Take back after
the end, `pz-guide.js` guided turn with a guess, `ow-agree.js` agreed end + Take back, `pz-start.js` first-start card,
`pz-cls.js` the flicker tracer). Full-game logs: `S3-work/logs/fix/`. Shots: `S3-work/shots/*-pz*.png`, `*-fix.png`.

## Shared changes made in both mancala games

- **Pacing (PZ #1, top-3 #1).** Each seed gets at least 220 ms (Slow) or 120 ms (Fast). Each pick-up pauses 450 ms
  (Slow) with the pit pulsing gold and the hand pill showing "In hand: +5" before it changes to "In hand: 5". The status
  names it: "The next pit has 5. Shakti picks them up and keeps going." Laps 1 and 2 are never sped up; laps 3+ share
  what is left of an 8 s (Slow) / 4 s (Fast) cap, never faster than 0.3 of normal. Skip and tap-the-board still end the
  turn at once. Measured (WebKit iPad, load ~40): opening relay of 5 laps, 27 seeds: ~9.7 s sowing including a 0.9 s
  guess check; every pick-up visible for 0.4–0.5 s (`pz-pace.js` log in this report's run, shot
  `pallanguzhi-pz-mid45-ipad-wk-pzp.png`). Oware gets the same per-seed minimum (single lap, same cap).
- **Tappable prediction (priority 2).** With Count first on, after the first tap any other pit is her guess: it gets a
  pencil dot (`pallanguzhi-pz-guess-ipad-wk-pzp.png`). When the first lap's last seed lands, the landing pit rings green
  and the line says "✓ Shakti counted right. The last seed is on the pencil dot." (with a chime, and "Shakti counted
  right." in the next news line), or "The last seed landed 2 pits before the pencil dot. Count again next time."
  (`pallanguzhi-pz-mid25-ipad-wk-pzp.png`). Check my count also says whether the dot is right. Nothing is stored.
  "↺ Other pit" clears the choice; tapping another of her pits twice still plays it, as before.
- **Reduced motion (priority 7).** No seeds fly; the count changes and the gold outline moves pit by pit, 200 ms each,
  with the pick-up and capture pauses kept (a plain timer, since td-fx waits are instant under reduced motion). Skip
  still ends it. Measured: `pz-pace.js … reduced=1` steps 4 → 3 → 2 → 1 at ~0.2 s, then the pick-up pause.
- **Status flicker (PZ #5, OW #3): root cause found.** `classList.toggle('wait', undefined)` flips the class instead of
  clearing it, because `own` was undefined for sowing lines. Fixed with a real boolean; the mover's line now stays
  white on their colour for the whole sow (`pz-cls.js` tracer: no more `on wait`).
- **Rings (PZ #2, OW #4).** Once a pit is picked: the tappable rings and the last-turn dashed ring hide. Pallanguzhi's
  "next pit" is now a white arrow on the middle line, not a second dashed ring. Lines name the marks ("lands in the
  white ring. The next pit (white arrow) has 5"; Oware: "White rings: the pits you capture", "gold dashed ring").
- **End of game (PZ #7, #8, OW #8, C4/C10 locally).** Take back stays after the end (near row and far row); it removes
  the end card and continues from before the last move (Oware: an agreed end is undone by itself). The far edge gets
  its own turned "Play again" and "Take back", so its row keeps its height; the end row replaces the play buttons at the
  same min-height, so the board does not move (svg top 345 → 345 px iPad, 230 → 230 px landscape). The winner's store
  gets a gold rounded outline instead of the square glow mark. One end card per game after Take back and a second win.
- **Leftover seeds (PZ #8, OW #10).** Pallanguzhi: "Kept by Appa: 6" appears over that row for 1.1 s, turned to its
  owner, then the seeds fly one pit at a time (`pallanguzhi-pze-label0-land-pze.png`). Oware: every end (agreed,
  no-feed) flies the rows one pit at a time with a line saying why.
- **Phone (PZ #6, OW #7).** Count badges are 29/27 user units on narrow screens (about 14 px on screen;
  `pallanguzhi-h-mid50-phone-fix.png`).
- **Guide (PZ #10).** The count step now targets the whole board (`until: busy`), so in landscape the bubble sits above
  the board and covers no counts (`pallanguzhi-pzg-guessed-land-pzg.png`); it teaches the guess tap.
- **C1 locally:** face to face, the "First time?" card moves to the middle of the board (`oware-pzs-start-ipad-wk-pzs.png`).
- **C7 locally:** a draw/tie card shows 🤝 (swapped after `TD.gameOver`).
- **C5/C6 locally:** Oware's resume heading is "Finish your last game?"; its toggle is "💡 Count first" like
  Pallanguzhi's. Both games say "seeds" in words, with singulars ("1 seed", "picks it up").

## Pallanguzhi: 8/6/6/8/7/6/8 → 8/8/8/8/8/8/9

| # | Sev | Status | Proof |
|---|---|---|---|
| 1 relay too fast | Confusing | Fixed | `pz-pace.js` timings; `pallanguzhi-pz-mid45-ipad-wk-pzp.png` |
| 2 ring vocabulary | Confusing | Fixed (max 3 ring kinds; arrow for next pit; marks named) | `pallanguzhi-pz-guess-ipad-wk-pzp.png` |
| 3 tappable prediction | Delight | Fixed | `pallanguzhi-pz-mid25-ipad-wk-pzp.png` |
| 4 reduced motion | Confusing | Fixed | `pz-pace.js … reduced=1` |
| 5 status flicker | Polish | Fixed (boolean toggle bug) | `pz-cls.js` |
| 6 phone size | Polish | Partly: badges ~14 px. Skipped moving Slow/Fast: the board is width-bound (740×400), so freeing rows below would not enlarge it | `pallanguzhi-h-mid50-phone-fix.png` |
| 7 far row / store glow | Polish | Fixed | `pallanguzhi-pze-after-land-pze.png` |
| 8 Take back after end, leftover label | Confusing | Fixed | `pz-end.js` (all three sizes in `logs/fix/pallanguzhi-*.log`) |
| 9 First-time card | Polish | Fixed locally; C1 for the shared fix | `pallanguzhi-pzs-start-ipad-wk-pzs.png` |
| 10 guide bubble covers counts | Polish | Fixed | `pallanguzhi-pzg-guessed-land-pzg.png` |
| 11 pasu moment | Delight | Fixed: "Pasu! 4 → Appa" label for ~0.8 s with the `place` sound | relay logs ("Pasu: 4 seeds for …") |

## Oware: 8/7/7/8/7/6/8 → 8/8/8/8/8/8/9

| # | Sev | Status | Proof |
|---|---|---|---|
| 1 capture rule shown | Delight | Fixed: "3 ✓"/"2 ✓" badges in green, one after another, then the flight; news "The last seed made 2. The pit before had 2. Shakti captured 4." | `oware-pze-tick-land-pze.png` |
| 2 "0 left" pause | Confusing | Fixed: "The last seed made 5 in Appa's row: no capture. It needs 2 or 3." / "…landed in Shakti's own row: no capture." | `pz-pace.js oware` log |
| 3 flicker | Polish | Fixed | as Pallanguzhi #5 |
| 4 two dashed rings | Polish | Fixed | rules tip + preview line |
| 5 naming, seed emoji | Polish | Fixed: "💡 Count first", "seeds" in words | suite, logs |
| 6 end card reason | Polish | Fixed: "Shakti reached 25 seeds first." | `pz-end.js oware` card text |
| 7 phone | Polish | Partly, as Pallanguzhi #6 | |
| 8 Take back after end, board jump | Polish | Fixed | `oware-pze-after-ipad-wk-pze.png`, `ow-agree.js` |
| 9 First-time card | Polish | Fixed locally (C1) | `oware-pzs-start-ipad-wk-pzs.png` |
| 10 agreed end pay-off | Delight | Fixed: seeds fly one pit at a time at every end | `ow-agree.js` |

## Testing

- Full games with real taps (Fast), setup → end card → Take back after the end, with resume at move 6: Pallanguzhi at
  iPad WebKit (twice; the second after the last edit), landscape and phone; Oware at iPad WebKit, landscape and phone
  (all after the last edit). Every run reached the end card, Take back after the end and the next turn. No console errors. The bot's "no change after" lines are its taps landing during a sow (they Skip it).
- Staged: relay with a right and a wrong guess (WebKit, Chromium, reduced motion, Fast); end with leftover seeds and
  Take back (iPad WebKit, landscape); Oware capture ticks, 25-seed win, agreed end + Take back; guided turn with a guess.
- Suite: `TD_ONLY=pallanguzhi,oware` ALL PASSED in Chromium and WebKit; the slice-wide run is in the merged report.

## Learnings

1. `el.classList.toggle(name, force)` with `force === undefined` toggles. Pass `!!expr` whenever the flag can be
   undefined; this was the "flicker" both mancala reviews saw.
2. td-fx waits are instant under reduced motion. When the motion *is* the information (sowing), keep a plain timer for
   the steps and drop only the flying pieces.
3. A one-tap prediction must not take over an existing gesture: keeping "two taps on a pit play it" let the guess tap
   coexist with the old flow (and kept the test bot working).

---

# R6 fix, slice S3 part A: Tigers and Goats, Tablut, Surakarta

Files edited: `games/tigers.js`, `games/tablut.js`, `games/surakarta.js` only. Save formats unchanged (old saves load:
the resume runs below continue games saved by the same code paths). No build, no commit.

Shots are in `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S3-work/shots/` with the suffix `-fA` (or `-fArm` for
reduced motion, `-dragfA` for drags). Logs: `S3-work/logs/fA-*.log`. New scripts: `S3-work/fA-tablut-cap.js` (staged
sandwich, real taps, bracket opacity sampled over time), `fA-showme.js` (staged far-player turn, taps the far Show me),
`fA-drag.js` (CDP touch drag, status read 60 ms after an illegal drop).

## Shared shell changes made in all three games

- **Far card upright (C8 done locally).** Face to face (iPad), each player's card sits on their own side: the far
  player's card moves into the turned `.bg-far` block, the near card sits between the board and the near banner. Both
  cards are one line in face mode, so the board loses only ~15 px. On a phone (no far strip) both cards stay in the top
  row. Proof: `tigers-b-start-ipad-wk-fA.png`, `tablut-cap-700-ipad-wk-fA.png`, `surakarta-p-capsel50-ipad-wk-fA.png`.
- **Game over: Play again first.** A `.done` class re-orders the grid: the next-game block comes right after the board
  (side by side) or the near banner (face to face, landscape side panel). Show moves, New game (and Surakarta's Stop and
  count) hide once the game is over; both Take backs stay. Proof: `tigers-m-after-ipad-wk-fA.png`,
  `tablut-m-after-ipad-wk-fA.png`, `tigers-m-after-land-fA.png`, `tigers-m-after-phone-fA.png`.
- **Landscape buttons two per row:** `.bg-ctrl .btn` padding 10 px and .92 rem in the landscape side panel
  (`tigers-c-guide1-land-fA.png`: Take back + Show moves on one row).
- **Guide bubbles face the player they address (C2 worked around).** Steps for the far player carry `facing: 'far'` and
  their target function sets `style.rotate = '180deg'` on `.td-guide-bubble` unless `TD.guide.facing` is set
  (`tigers-c-guide1-land-fA.png`: "Appa, your go with the tigers" upside down for Appa).
- **"First time?" card (C1 worked around):** face to face, the game moves the card it gets from `TD.offerGuide` to the
  middle of the board (`tigers-b-start-ipad-wk-fA.png`: far buttons and banner clear).
- **Draws get 🤝 (C7 worked around):** after `TD.gameOver` for a draw the game swaps `.td-over .celebrate-emoji` text
  (`tigers-land.log` fA run: "🤝 It's a draw"; `fA-tablut-land.log`: "🤝 It's a draw 100 moves with no capture").
- **C5/C6 locally:** resume heading is "Finish your last game?"; the phone toggle reads "💡 Show moves: everyone".
- **"No capture for N moves" in ink, not red** (red now means danger to a piece), all three games.

## Tigers and Goats: 8/7/7/6/7/7/8 → 8/8/8/8/8/8/8

| Obs | Result | Proof |
|---|---|---|
| T1 Play again below the fold | Fixed: `.done` layout, Play again first, 3/5/7 under it, in-play buttons hidden | `tigers-m-after-ipad-wk-fA.png`, `-land-fA`, `-phone-fA` |
| T2 far card upside down | Fixed (far card in turned block) | `tigers-b-start-ipad-wk-fA.png` |
| T3 guide step for Appa faces Shakti | Fixed locally (bubble turned for far steps; text "Appa, your go with the tigers") + C2 | `tigers-c-guide1-land-fA.png` |
| T4 jump landing looks like a step | Fixed: landing dot ringed red, faint dotted arc from the tiger over the goat to it (bulges towards the board centre, trimmed at the rims) | `tigers-p-capsel21-ipad-wk-fA.png` |
| T5 ◽ slots | Fixed: faded 🐐 (30% opacity) for goats still to catch | `tigers-m-after-ipad-wk-fA.png` |
| T6 First-time card hides far block | Fixed locally (card over the board) + C1 | `tigers-b-start-ipad-wk-fA.png` |
| T7 🎉 on a draw | Fixed locally + C7 | `fA-tigers-land.log` |
| T8 delight: padlocks + trapped count | Fixed: padlock badge on each trapped tiger; card says "2 of 4 🐯 trapped" upright on each side. Skipped the separate board-edge count: the cards now face both players, so a third number would repeat them | `tigers-m-after-land-fA.png` |
| T9 landscape one button per row | Fixed (smaller buttons in the side panel; hidden when over) | `tigers-c-guide1-land-fA.png` |

## Tablut: 7/6/6/7/7/7/8 → 8/8/8/8/8/8/8

| Obs | Result | Proof |
|---|---|---|
| TB1 sandwich leaves no trace | Fixed: gold bracket from the mover through the caught square to the other capturer (or throne/corner), stays 800 ms after the caught piece has flown, then fades; faint red ✕ on the square until the next move; news "Appa sandwiched a defender." on both lines. Reduced motion: bracket stays until the next move | `tablut-cap-early-land-fA.png`; `fA-tablut-cap.js` output (opacity 1.00 to ~1.6 s, then 0) and the `reduced=1` run (1.00 throughout) |
| TB2 guide only walks Appa's move | Fixed: 5 steps: "Appa, you have the attackers" (turned for Appa face to face), his slide, "Shakti, your go with the defenders" with a long slide no attacker can sandwich next turn, then the corner step | `fA-tablut-land.log` guide steps 0-4 |
| TB3 Play again clipped | Fixed (`.done` layout) | `tablut-m-after-ipad-wk-fA.png` |
| TB4 corners only gold dots | Fixed: gold crown outline in each corner square (also in the rule-book small-board picture) | `tablut-cap-early-land-fA.png` |
| TB5 far card upside down | Fixed | `tablut-cap-700-ipad-wk-fA.png` |
| TB6 guide step 3 covers corners | Fixed: the last step targets one corner square and rings all four in gold while it is up (corner game); edge game points at the board | `fA-tablut-land.log`, step 4 |
| TB7 illegal-drop reason late | Fixed: a `dragend` listener on the Draggable writes the reason at once when the drop is off every legal square | `fA-drag.js tablut ipad`: "60ms after drop: … Pieces slide in a straight line over empty squares." |
| TB8 delight: gold path | Fixed: "🔎 Show me" for the defenders when the king has a clear lane (Show moves on, mover's edge only); it draws the lanes in dotted gold and the line says "The gold path is the king's way out." | `tablut-showme-after-ipad-fA.png` (far player's button) |

## Surakarta: 7/7/8/6/7/7/8 → 7/8/8/8/8/8/8

| Obs | Result | Proof |
|---|---|---|
| SK1 Show me on the wrong edge | Fixed: far controls get their own Show me; each shows only on the mover's edge | `fA-showme.js`: "Show me buttons visible: ["far"]", `surakarta-showme-before-ipad-wk-fA.png` |
| SK2 "Captured!" | Fixed: own first line, said to the reader: "Appa captured one of your pieces." / "You captured one of Shakti's pieces." Danger tip only with Show moves on, as before | `surakarta-p-capsel50-ipad-wk-fA.png`, ipad-wk log "cap sel status" |
| SK3 keep capture display | Kept | – |
| SK4 far card upside down | Fixed | `surakarta-showme-mid-ipad-wk-fA.png` |
| SK5 phone margins, seat words | Fixed: board box widened by 8 px each side on ≤520 px; "· bottom/· top" dropped on phones | `surakarta-*-phone-fA.png` |
| SK6 red 80-move warning | Fixed (ink colour) | code; `surakarta-ipad-wk` fA run end "80 moves with no capture" |
| SK7 delight: dry run of the route | Fixed: Show me sends a gold dot round each capture route once (1 s) along a faint dotted track, then the pulsing rings; a tap finishes it; reduced motion gives the rings at once | `surakarta-showme-mid-ipad-wk-fA.png`, `fA-showme.js surakarta ipad chromium reduced=1` |

## Tests run

- Full games with real taps (play.js, tag `-fA`): Tigers iPad WebKit (win, resume, Take back after end, Play again),
  landscape Chromium with the guided turn (draw, 🤝), phone Chromium reduced motion (win). Tablut iPad WebKit (king
  escape), landscape with the 5-step guide (draw), phone reduced motion (90 moves, win). Surakarta iPad WebKit (80-move
  count), landscape with guide (win), phone (win). Zero console errors in every run.
- Staged: Tablut capture (WebKit iPad, Chromium landscape, reduced motion), far-player Show me in Surakarta (WebKit,
  reduced motion) and Tablut, illegal drag in Tablut (CDP touch).
- Suite `TD_ONLY=tigers,tablut,surakarta node .dev/test-all.js` → ALL PASSED in Chromium (`logs/fA-suite.log`) and with
  `TD_BROWSER=webkit` (`logs/fA-suite-wk.log`; the first WebKit try timed out loading `#/manual` at load average 36,
  the rerun passed).

## For the coordinator (shared changes)

1. **C2 `TD.guide` step option `facing: 'far'`** (core.js `show()`): `bubble.style.rotate = st.facing === 'far' ? '180deg' : ''`,
   and set `TD.guide.facing = true` once supported. My three games already pass `facing` on every step and stop
   turning the bubble themselves as soon as `TD.guide.facing` is truthy, so there is no double turn.
2. **C1 `TD.offerGuide`**: when the page has `.bg-far` / `.pz-far` (a turned far block) and is wider than 520 px,
   centre the card over the board (`top` = board centre − card height / 2). My games do it themselves now; a shared fix
   would make that code removable.
3. **C7 `TD.gameOver`**: `celebrate-emoji` = `opts.emoji || (('winner' in opts) && opts.winner === null ? '🤝' : '🎉')`.
   My games swap the emoji after the call; harmless if core does it too.
4. **C8**: the far-card pattern (`farCard` moved into `.bg-far`, one-line cards via `.bg.face .bg-pl{display:flex;…}`,
   `.bg.face` areas `"far" "board" "info" "banner" "status" "ctrl" "over"`) is now in tigers/tablut/surakarta; Amazons
   (not in this slice) still has the old shell.
5. C3, C4, C5, C6, C9, C10 untouched in shared code (C5/C6 done locally for these three games).

## Learnings

1. GSAP Draggable runs a `vars` callback before its event listeners (`Qa()`), so a `dragend` listener sees td-fx's
   end-of-drag `onHover(null)` already applied. To know if a drop landed on a legal square from a listener, keep the
   last hover and accept it if it was cleared within the last ~60 ms (4 ms was too tight under load).
2. Screenshots in Playwright WebKit take 1 s or more on this box: time-based checks of short effects (an 800 ms
   bracket) must sample a DOM property in a loop, not rely on screenshots taken at fixed delays.
3. Face to face, moving each player's card next to their own banner costs one card row; making both cards one line
   (`display:flex` on the card) keeps the board within ~15 px of its old size.

---

# R6 fix, slice S3 part B: Nine Men's Morris, Star Halma, Lines of Action

Files edited: `games/morris.js`, `games/halma.js`, `games/loa.js` only. Halma and LOA share one copy of the board-game
shell; every shell change below was made identically in both files.

Shots are in `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S3-work/shots/` (suffix `-B`, `-B4`, `-moB`, `-loaB`,
`-hB`). Logs are in `.../S3-work/logsB/`. New test scripts: `morris-B-test.js`, `loa-B-test.js`, `halma-B-test.js`, and
`playB.js` (a copy of play.js that taps only a visible End turn, since Halma now has one per edge).

## Testing done
- Full games with real taps (playB.js / play.js): Morris at iPad WebKit, landscape and phone (all reached the end card, with Take back
  after the end, resume after move 6 and Play again). LOA at iPad WebKit (twice), landscape with the guide and phone. Halma
  2-player at iPad WebKit (win: "Longest chain: Shakti, 4 hops"), landscape with the guide and phone (both ended in a
  bot-shuffle draw, which showed the new repeat warning first). Halma 3-player ran to move 40 with no face mode.
  Zero console errors in all runs.
- Staged tests: `morrisrm.js` (take step, locks), `morris-B-test.js` (mill bar, winning take, Take back after the end with
  confirm, win again, iPad WebKit and phone with reduced motion), `loa-B-test.js` (capture news and ✕, held counts during a
  CDP touch drag, resume, Take back, iPad and phone with reduced motion), `halma-B-test.js` (far player's 2-hop chain:
  badge turned, End turn on the far edge, iPad WebKit), `halmawin.js` (old save without `n` loads, win glow, end card).
- Suite: `TD_ONLY=morris,halma,loa node .dev/test-all.js` ALL PASSED in Chromium (run after the last edit), and ALL PASSED
  with `TD_BROWSER=webkit`. The first WebKit run hit a Playwright TimeoutError while the box was loaded; the rerun passed
  with no code change.

## Nine Men's Morris
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | No lock on mill-safe pieces in the take step | Fixed. Each protected piece gets the 🔒 from the rules picture on a light disc. The line says "Pieces with a lock are in a mill, so they are safe. Tap a ringed piece." No locks when every piece is in a mill, because then any piece may be taken. | `morris-t-remove-ipad-wk-rm.png`; morrisrm.js log |
| 2 | Card dots never show taken pieces | Fixed. 9 slots: filled = to place, outline in the player's colour = on the board, grey with ✕ = taken. Text: "5 on board · 4 taken". | `morris-B-after-ipad-wk-moB.png`, `morris-m-after-ipad-wk-B.png` |
| 3 | White dot on the moved piece and on empty points | Fixed. Dashed ring on the "from" point plus a light outline in the mover's colour on the moved piece. No dot on empty points. | `morris-h-mid50-land-B.png` |
| 4 | Far card upside down, face to face | Fixed. The far player's card sits in the turned far strip, and the near card sits under the board by the near banner. Both cards are one line each, so the board loses only ~40 px. On a phone (no far strip) both cards stay in the shared row. | `morris-t-removed-ipad-wk-rm.png` |
| 5 | No Take back after the end; board jumps 58 px | Fixed. Both rows keep a Take back after the end, so the far row keeps its height and the board does not move. Play again now comes before the controls. Take back after a win restores the take step and the save. Winning again shows one card. | morris-B-test.js log: "play again box [1087,1147,1180]", "over hidden true", "card2: 1" |
| 6 | Goal card covers the take step on Continue | Needs shared change (C3) | `morris-t-remove-ipad-wk-rm.png` still shows it |
| 7 | Far line wraps to two lines | Fixed for both edges: "Your move: tap or drag one of your pieces. Can you make a row of three?" | morris-land.log m25 |
| 8 | Delight: gold bar along a new mill | Done. A thick gold bar runs under the three pieces for 0.6 s (fades with GSAP; shown and removed with no motion under reduced motion). A swing mill (same player, same line again) rings a second chime. | `morris-B-millbar-ipad-wk-moB.png` |

Lens scores before → after: 8/7/7/7/7/6/8 → 8/8/8/8/8/7/8.

## Star Halma
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | No face to face with 2 players | Fixed. `face: true`. With 2 players: far banner, far line, far Take back and Show moves, a turned copy of the score row, and End turn / Start over on the hopping player's own edge. 3 players stay side by side, as the setup note now says. | `halma-h-mid50-ipad-wk-B.png`, `halma-B-farchain-ipad-wk-hB.png` |
| 2 | Bare score numbers | Fixed: "0 of 6 home" / "0 of 10 home" (old saves without a peg count read as 10). | same shots |
| 3 | Play again cut off on iPad portrait | Fixed. After the end, Play again comes first. Show moves and New game hide; Take back stays. | `halma-u-after-ipad-wk-win.png` (Play again at y 1117–1175) |
| 4 | Win glow leaves pegs unlit | Fixed. Every peg in the target point lights, including another colour's peg that never left, and all of them light within 0.7 s (`total`), so the point is fully lit before the card. The old 0.06 s gap plus a pop per peg took ~3 s, longer than the 0.9 s card delay. | halmawin.js |
| 5 | Mid-chain line | Fixed: "2 hops so far. Tap a ring to hop again, or tap your peg to stop here." Other chain messages also say "tap your peg to stop". | halma-B-test.js log |
| 6 | Defaults to 3 players, 10 pegs | Fixed. The defaults are now 2 players and 6 pegs, used until the family picks something else. The family's own choice is still stored. I did not add "until a full game was finished" because the stored choice already covers it. | `halma-a-setup-ipad-wk-B.png` |
| 7 | Silent three-fold draw | Fixed (shell, so LOA gets it too): "This board has come up twice. Once more and it is a draw." | halma-land.log, halma-phone.log |
| 8 | Phone: tiny holes, zoom the viewBox | Skipped: the side points hold legal holes, so cropping would hide legal moves. Nearest-hole tap snapping and drag targets stay. | (none) |
| 9 | Delight: hop count and longest chain | Done. A "3 hops" pill floats by the peg from the second hop on (turned for the far player). The end card adds "Longest chain: Shakti, 4 hops." It is computed from this game's move list and nothing is stored. | halma-ipad.log END CARD; `halma-B-farchain-ipad-wk-hB.png` |

Also: the resume heading is now "Finish your last game?" (C5), the toggle is 💡 (C6), and apostrophes are straight.

Lens scores before → after: 7/6/6/4/6/6/8 → 8/7/7/8/7/7/8.

## Lines of Action
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | Win glow partial | Fixed. The group lights within 0.7 s, and the BFS starts from a winner's piece (it used to start from the last move's square, which can be the loser's). Gold links join every touching pair of the winning group for the whole end screen and survive repaints. | `loa-m-after-land-B.png` |
| 2 | Captures are silent | Fixed. News line: "Shakti captured one of your pieces." A small ✕ badge in the captured player's colour sits in the square's corner until the next move. It appears after the capture flight and is kept on resume. | `loa-B-capdone-ipad-loaB.png`; loa-B-test log "cap marks: 1", resume, Take back → 0 |
| 3 | Count circles small on a phone | Fixed. When the board is under 520 px, the count circles are about 20 px and the numbers about 13 px. | `loa-B-draghold-phone-loaBr.png` |
| 4 | Rail grain looks like ruler ticks | Fixed. Grain is drawn only on the top and bottom rails, as long lines. | any LOA shot |
| 5 | Mixed apostrophes | Fixed in halma.js and loa.js (straight, matching core's "Shakti's turn"). | grep shows no ’ |
| 6 | Delight: group chips | Done. The score row shows "2 groups" per player, and "3 → 2 groups" after a move that changed it. When a move joins two groups, gold links are drawn from the moved piece to its new neighbours until the next move. | `loa-B-capdone-ipad-loaB.png` |
| 7 | Counts vanish while dragging | Fixed. With Show moves on, the count numbers are drawn round the held piece when a drag starts. | loa-B-test "held counts: 5"; `loa-B-draghold-ipad-loaB.png` |

Layout: the score row is compact. Face to face on an upright iPad, the board is sized for both score rows. In landscape the score cells
stack and two buttons fit on a row (no page scroll: halma-land4 / loa-land4 logs "sh":0).

Lens scores before → after: 7/7/6/8/7/6/8 → 7/8/7/8/8/7/8.

## Needs shared change (coordinator)
- C1 (`TD.offerGuide`): the "First time?" card covers the far strip in face mode (Morris, Halma, LOA). Centre it over the
  board when `.mo-far`, `.far` or `.bg-far` exists.
- C2 (`TD.guide`): add a step option `facing: 'far'` that turns the bubble 180° and places it in the far half. Morris step
  3 ("Now Appa's go. Tap this empty point.") and the closing steps of Halma and LOA ("Your go, Appa.") would use it.
- C3 (app.js): skip the start-of-game goal hint when the game was entered with Continue. It covers Morris's take-step
  banners on resume.
- C7 (`TD.gameOver`): use 🤝 instead of 🎉 when `opts.winner === null` (Morris 50-move draw, Halma/LOA repetition draws).
- C9: a "Turn for the other side" button in the How to play drawer.
- C10 is no longer needed for Morris, because both rows now keep a Take back after the end.

## Learnings
1. A staggered win glow with a per-piece pop takes ~0.3 s a piece, so 10 pegs need 3 s, longer than the 0.9 s card delay.
   Use `glowLine(..., { total: 0.7 })` for groups of more than 4, and draw any "resting" win marks (links, outlines) in
   render so a repaint can't erase them.
2. Face to face needs every per-player control on its owner's edge, including ones that appear mid-turn (Halma's End turn
   during a chain). Test with a staged position where the far player is mid-action, not only at turn start.
3. Same-specificity CSS `order` rules inside a game's style block lose to later ones. Put layout overrides at the end
   of the block, and check the result in a screenshot, not by reading the CSS.
