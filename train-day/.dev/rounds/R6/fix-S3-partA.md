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
