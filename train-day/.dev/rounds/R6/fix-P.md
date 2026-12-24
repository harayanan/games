# Round 6 fix, slice P: the platform (core.js, app.js, style.css, td-fx.js, .dev/test-all.js)

Files changed: `core.js` (605 → ~1,480 lines), `app.js`, `style.css` (round-6 block appended plus about 20 in-place
edits), `td-fx.js`, `.dev/test-all.js`. Not changed: `td-fx.css`, `icons.js` and `index.html` (none needed). No
`games/*.js` was edited. `build.mjs` was not run, and nothing was committed.

Proof scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/P-fix/` (`blocks.js`, `face.js`, `smoke.js`,
`misc.js`, `lib.js`). Screenshots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/P-fix/shots/`. Suite logs:
`P-fix/suite2.log` (Chromium) and `P-fix/suite-webkit.log` (WebKit).

## Counts

| | Observations | Fixed | Skipped | Needs a game change |
|---|---|---|---|---|
| review-P (A–M) | 75 | 64 | 4 | 7 |
| Cross-app items from S1–S6 and the fixers' requests (merged, deduplicated) | 78 | 69 | 6 | 3 |

Both blocks are fixed: H1 (pass-cover double tap) and F1 (stray first move from the goal card).

## Proof of the blocks (real touch taps, `blocks.js`)

Chromium 820×1180, Chromium 390×844 and WebKit 820×1180 all print the same 8 PASS lines:
- **Pass cover (H1):** a tap 120 ms after the cover opens does nothing. A tap after 600 ms opens it. A script's
  `el.click()` opens it at once, so the games' own code still works.
- **Goal card (F1):** the card says "It goes away when you play". A tap on the card leaves Drop Four at "Shakti's
  turn", drops no disc and closes the card.

## review-P observations

| # | Sev | Status | What changed / proof |
|---|---|---|---|
| A1 | Confusing | Fixed | Home and rule book keep their scroll, and the tile of the last game is outlined for 1.8 s. misc.js: scrollY 5000 → 5000 with `morris` marked (WebKit 820), the same at 390 and 1180. |
| A2 | Confusing | Fixed | kindLabel reads "On the iPad" ("One team on the iPad" for co-op). |
| A3 | Polish | Fixed | No h1 in the hero, which now leads with one line. In landscape (height ≤ 900) the second hero paragraph is hidden, and the pill sits on the start-here line (`ch1180-home`). |
| A4 | Polish | Fixed | A "Jump to:" label. Jump chips show only with the filter "All". |
| A5 | Polish | Fixed | The hero h1 is gone. |
| A6 | Polish | Fixed | On home, the header's How to play button becomes "📖 Rule book". |
| A7 | Polish | Fixed | Plan and start-here links have 44 px hit areas, and fold summaries are 44 px tall. |
| A8 | Polish | Fixed | When installed (standalone), the fold reads "📲 Saved on this iPad ✓", drops the install steps and explains the long-press reload. |
| A9 / A11 | Polish / Delight | Fixed | A "🚆 We have left" button shows clock times and highlights the current row. It is stored in sessionStorage with the date (`misc-ch390-plan`). |
| A10 | Polish | Fixed | When a service-worker controller exists, the pill is green at once; the background check still runs. |
| A12 | Delight | Fixed | On the phone, a mask fade at the filter row's right edge. |
| B1 / B2 | Confusing / Polish | Fixed | Lucide `back` and `coach` icons, with "Games" and "Think" labels on wider screens. |
| B3 | Confusing | Fixed | On the phone the title drops its emoji, clamps to two lines, and uses `g.shortTitle` when a game sets it. |
| B4 / J3 | Confusing | Fixed | Turning sound on plays a chime inside the tap, which also unlocks audio on iOS. |
| B5 | Polish | Fixed | 🧢 is hidden while the root holds `.setup` or `.td-resume`. Games with their own start screen (Mystery) still show it. |
| B6 | Polish | Skipped (by design) | The review itself says no change. |
| C1 | Confusing | Fixed | `TD.offerGuide` stores its run. The drawer shows "🧭 Show me how", which closes the drawer and runs the guide (test-all checks this). |
| C2 | Polish | Fixed | The drawer reads "HOW TO PLAY" over "icon + game name". ↻ Turn appears when face to face. |
| C3 | Polish | Fixed | Rule book TOC chips are 44 px. |
| C4 | Polish | Fixed | Same as A1, keyed by route, with the article outlined. |
| C5 | Polish | Fixed | On the phone the TOC sits in a closed `<details>`. "↑ Contents" opens it. |
| C6 | Delight | Fixed | Skill chips on each rule-book article. |
| D1 | Confusing | Fixed (helper) | `TD.resumeCard`. Games adopt it. |
| D2 | Confusing | Fixed (helper) | `playerSetup({ saved })`: Start reads "Start a new game", and a second tap confirms. |
| D3 | Polish | Fixed (helper) | `playerSetup({ guide })` and `TD.GUIDE_LABEL` = "🧭 Show me how". |
| D4 | Polish | Fixed (helper) | `TD.seatingSeg` (Face to face first) and `playerSetup({ seating \| face })`. |
| D5 | Polish | Needs game change | `TD.nameSeg` and `TD.headStart` always say "Nobody". Big TTT, Domineering and Reversi have to adopt them. |
| D6 | Polish | Fixed | Name inputs allow 10 characters. |
| E1 | Confusing | Fixed | The offer card goes in the near player's band when face to face. With a turned far block wider than 520 px (S3 C1) it is centred on the board (`face-ch820-start`). |
| E2 | Confusing | Fixed | Steps accept `far: true`, `facing: 'far'` or `rot`. `TD.guide.facing = true`. |
| E3 | Confusing | Fixed | `.td-guide-ring.look` (dashed, no pulse) for Next steps. |
| E4 | Confusing | Fixed | The bubble is placed by scoring candidate spots against the target, the board and `avoid`. |
| E5 | Polish | Fixed | `target` may return an array; `also` lights extra elements. |
| E6 | Polish | Fixed | A tap away marks the guide seen only after the card has been up for 3 s. |
| E7 | Polish | Fixed | Skip is 44 px. |
| E8 | Delight | Fixed | "👍 Your game now." toast with a chime when a guide ends. |
| F1 | Blocks | Fixed | See the proof above. |
| F2 | Polish | Fixed | Face to face, both copies are compact or both are full. |
| F3 | Polish | Fixed | `TD.freeSpot` weighs `.turn`, buttons and status lines as obstacles. The far copy sits in the top half and the near copy in the bottom half. |
| G1 | Confusing | Fixed | The end card is a bottom sheet (portrait and phone) or a right side sheet (landscape ≥ 900). The board stays visible (`ch820-end`, `ch1180-end`). |
| G2 | Confusing / Delight | Fixed | Face to face, a turned title strip at the top faces the far player (`face-ch820-end`). |
| G3 | Confusing | Fixed | With the peek bar folded, `main#app` gets 96 px of bottom padding. Play again is also on the peek bar. |
| G4 | Confusing | Fixed | `opts.again` adds "Play again" first. Done stays the card's only `<button>`, for old tests. |
| G5 | Polish | Fixed | 🤝 for a draw (`winner: null` or a tie array), and "Everyone answers." for co-op and draws. |
| G6 | Polish | Fixed | The default colour is `#1f4e5f`, and `TD.onWhite` darkens any colour until white text reaches 4.5:1. |
| G7 | Polish | Fixed | Separators are `::before` on each name, so no dot dangles at a line end. |
| G8 | Polish | Fixed | The tally is in sessionStorage with the date, so it survives the update reload. |
| G9 | Polish | Fixed | The nudge picks a quick table game once per game and keeps it. |
| G10 | Delight | Fixed | "Three games: …" match line at the third game in a row. |
| H1 | Blocks | Fixed | See the proof above. |
| H2 | Polish | Fixed | A "‹ Games" link on the cover. |
| H3 | Delight | Fixed | A colour dot for the receiver in the cover's h2, and a larger name. |
| I1 | Confusing | Fixed | The coach card docks under the header and the board stays visible (`ch820-coach`). test-all checks the docking. |
| I2 | Confusing / Delight | Fixed | ↻ Turn on the coach card when face to face. |
| I3 | Polish | Fixed | `TD.COACH_COOP` questions for co-op and table games. |
| I4 | Polish | Skipped | The 🧢 in the card is a decoration; the header uses the line icon. |
| J1 | Confusing | Fixed | `applyToBeep` maps the old beeps to td-fx sounds (win → win-soft, done → chime …). |
| J2 | Confusing | Fixed | The AudioContext resumes whenever its state is not "running" (covers iOS "interrupted"), and again on visibilitychange. |
| K1 | Polish | Fixed | Secondary 600 weights → 400 (summary-sub, section-sub, prompt sub, guide count). |
| K2 | Polish | Needs game change | Tile icons are in game files. |
| K3 | Polish | Fixed (helper) | `TD.takeBackLabel()` with the Lucide undo icon. Games adopt it. |
| L1 | Confusing | Fixed | During a game the update bar waits until home or `td:gameover`. Over an end card it sits at the top. |
| L2 | Polish | Skipped (by design) | The review says no change is needed. |
| L3 | Polish | Fixed | Standalone: an 800 ms press on the title reloads. |
| L4 | Polish | Fixed | Wake lock on game pages. It is re-requested when the page is visible again and released on leaving the game. |
| L5 | Polish | Fixed | Timers pause when hidden and say "Paused while you were away. Tap Resume." |
| L6 | Delight | Fixed | "saved on this iPad / this phone". |
| M1 / M2 | Confusing | Fixed (helpers) | `TD.takeBack` and `TD.helpToggle`. Games adopt them. |
| M3 / M4 | Polish | Skipped (no issue) | Both observations record consistency that already holds. |
| M5 | Polish | Needs game change | Chess, Grid Hunt and Mystery scroll. The landscape `.td-lay` max-width rule helps games that use it. |
| K2, D5, M1/M2 adoption, M5, A-section icons | | Needs game change | Listed for the coordinator below. |

## Cross-app requests from S1–S6 and the fixers (merged)

| Request | Status |
|---|---|
| Timer: a bell even when muted, with its own 🔔 switch. Coral for the last 10 s. "⏰ Time's up" wash with `doneText` (S1) | Fixed (`ch820-timer`). test-all checks the message. |
| Timer: pause under the rules panel, 🧢 and guide; `onPause`/`onResume`; `wall: true` (S1) | Fixed. test-all checks the pause under How to play and the resume. |
| Timer: `el.left()`, `total`, `mirror`, `controls`, `autostart`, `endsAt` (S1) | Fixed. |
| `TD.confirmTap` with `{ ms, when }` and `.btn.armed`; `TD.passTo({ button })`; `TD.reveal` (S1) | Fixed. |
| gameOver `coop`, `peekLabel`, `again` (S1, S4, S6a X1) | Fixed. |
| Offer and goal card placement clear of the roles and category rows (S1, S5) | Fixed: freeSpot obstacles include `button`, `.turn`, `[class*=status]`, `.fg-statusrow`, `.pf-strip`, `.pf-side`, `.gh-clue` and `[data-avoid]`. |
| Setup Start above the fold at 1180×820 (S1) | Fixed: sticky Start at the bottom of the screen. |
| faceToFace ignores `[data-turn-card]` (S1) | Fixed and documented. |
| gameOver face copy, guide `{ rot, scope }`, farRow, seats, endRow, resumeCard (S4) | Fixed. |
| playerSetup `face { key, note, minWidth }` and `defaultCount` (S4, S5) | Fixed. |
| Guide `avoid` and `place: 'opposite'`; offerGuide `{ anchor }`; ring updates on scroll, resize and click (S4) | Fixed. |
| Landscape rule `main#app:has(> .game .td-lay) { max-width: 1180px }` (S4) | Fixed. |
| Scorebar units, `fx.budget`, `fx.skip` on Play again (S4) | Fixed. |
| test-all: a touch tap per draggable game; the hooks scan on string literals only (S4) | Fixed. |
| offerGuide with `main [data-quick]`: glow that button and mark the guide seen (S6b) | Fixed. |
| goalHint waits while `[data-menu]` is present (S6b); skips `.dd-goal, .ff-goal, [data-own-goal]` (S5); skips on Continue (S3 C3) | Fixed. |
| TD.made shelf grouped by person, `g.made()`, `id:showMade` (S6b) | Fixed. The shelf shows only when something has been made. |
| TD.keyboard with `.td-kb` styles per the S6a spec; TD.madeBy; `TD.store.set` returns true/false (S6a, S6b) | Fixed. |
| TD.nameInput / TD.photo (S6b) | Skipped: TD.keyboard is the shared base; two local photo copies work, and quota handling differs per game. |
| X2 turnBanner null → rail colour; X3 one selected style (dark rail fill, white text); X4 `onCount(count, names)`; X5 no-op touchstart; X7 phone title; X8 goal card at the bottom in landscape (S6a) | Fixed. |
| `{ q, when }` with `opts.settings`; TD.plural; TD.names.join; TD.headStart; `opts.emoji` (S5) | Fixed. |
| End-card fallback timer from the winning tap (S5) | Fixed as `fx.endCard(show, { min, max })`. |
| Guide `facing: 'far'` and `TD.guide.facing` (S3 C2); 🤝 for draws (C7); drawer Turn button (C9) | Fixed. |
| `classList.toggle(x, undefined)` audit (S3) | Fixed: two calls now pass `!!`; no others found in core.js, app.js or td-fx.js. |
| S2 1: a guide step with `also` lets taps on non-target squares through | Fixed: capture-phase pointerdown and click inside the joined hole, but on no target, are stopped. `also.js`: a tap on the `also` element leaves both counters at 0, and a tap on the target advances the guide (Chromium and WebKit). |
| S2 2: the finger hides a dragged piece on touch | Fixed in td-fx: on touch the lifted piece is drawn 28 px toward the far edge, in the piece's own frame, so it moves down on a board turned 180°. Targets are read where the piece is drawn. `fingerLift: 0` turns it off. `drag.js` (CDP touch, Checkers): the piece centre sits 22 px above the finger while dragged, and the lift is cleared on drop. |
| S2 3: `TD.setGoal(text, { icon })` | Fixed: an emoji or SVG string becomes the goal card's picture, and it updates live. |
| S2 4: the face-to-face end card in two halves | Fixed: the top half is turned and holds the title, the sub line and "💬 Talk about it 1. …"; the bottom half holds the title, tally, question 2, Play again, Done and the peek. In landscape it stays a bottom sheet (`face-ch820-end`, `face-ch1180-end`). |
| S2 5: the offer card never sits over `.turn` or a turned panel | Fixed: `TD.obstacles` weighs `.turn` at 60 and every 180°-turned panel at 60, above the board's 20. |
| S2 6: one Take back pattern | Fixed: `TD.takeBack` uses two taps for the mover, then a one-line note to the other ("↶ Shakti took back a move."). `ask` stays as an option. |
| S2 7: the end-card scroll check in the suite | Fixed: per game at 820×1180, after `TD.gameOver` and Done, the page must be no taller than before. A page that is already taller is a warning (Hex 25 px, Mystery 419 px: game layout). |
| S2 8: HANDOVER.md | Not done: the file is outside my owned files. Left to the coordinator. |
| TD.phaseSave (S1 C26) | Skipped: each game owns what a phase means. |
| S1 C24, centring table games | Skipped: layout risk per game. |
| S2-13, an end-scroll test per game | Skipped: game-specific. |
| S5-8, two-column result layouts | Needs game change. |

## Tests

- `blocks.js`: 8/8 PASS in Chromium 820 and 390 and in WebKit 820. `face.js`: Tigers at 820 in Chromium and WebKit;
  faceToFace is true, the offer card is centred on the board, the far strip shows and the drawer has Turn and Show me
  how. `smoke.js`: Drop Four at 820, 1180 and 390 in Chromium and at 820 in WebKit, with no page errors. `misc.js`:
  scroll memory, plan clock, Rule book header button, co-op coach and co-op end card, in WebKit 820 and Chromium 390
  and 1180.
- test-all additions:
  - The API list grows by 30 helpers, plus `TD.made`.
  - A touch tap on a draggable piece per draggable game (13 games). It passes when a click lands on the piece or at
    its real position, or when the game answers the tap. 9 of 13 are checked; Morris, Tigers, Tiny Town and Turtle
    Code have no draggable piece on screen right after Start, and the suite warns for them.
  - The end card adds no page scroll (per game at 820×1180).
  - End card checks: Play again, the emoji, Done as the only `<button>`, no "winner and loser" in co-op.
  - Pass-cover arming, offerGuide storage plus the drawer button, coach docking and toggling, timer end and pause.
  - Home scroll memory and the tile outline.
  - The hooks scan reads string literals only.
  - The tally check reads `aria-label`.
  - The pass-cover loop waits 650 ms.
- Full suite, with the game files as they are in the working tree now (the other fixers' edits included):
  - **Chromium: ALL PASSED** (`P-fix/suite-chromium.log`).
  - **WebKit: ALL PASSED** (`P-fix/suite-webkit.log`; offline reload is checked in Chromium only, as before).
  - Touch tap reached the piece in 9 games: checkers, chess, halma, loa, productfour, seabattle, surakarta, tablut,
    wordbuilder.
  - Warnings: Hex is 25 px and Mystery 418 px taller than 820×1180, from the game layouts. Morris, Tigers, Tiny Town
    and Turtle Code have no draggable piece on screen at Start.
  - After the last full Chromium run only test-all changed (the drag check waits for the goal card and taps a
    near-side piece). The 13 draggable games plus the platform section were re-run in Chromium: ALL PASSED.

## Lens scores (First 30 s / Intuitive / Delight / Two-sided / Visual / Consistency / Thinking), before → after

| Piece | Before | After |
|---|---|---|
| A Home | 8/7/7/6/8/7/8 | 9/8/8/6/8/8/8 |
| B Header | 8/6/6/5/7/6/7 | 8/8/7/5/8/8/7 |
| C Drawer and rule book | 8/7/6/–/8/7/8 | 8/8/7/7/8/8/8 |
| D Setup and resume | 8/7/6/7/7/5/7 | 8/8/7/8/8/7/7 (8 once games adopt the helpers) |
| E Guided turn | 8/7/7/4/7/8/7 | 8/8/8/7/8/8/8 |
| F Goal card | 8/6/7/7/7/8/7 | 8/8/7/8/8/8/7 |
| G End card | 8/7/6/3/7/7/8 | 8/8/8/7/8/8/8 |
| H Pass cover | 8/7/6/7/8/8/– | 8/8/7/7/8/8/– |
| I Thinking cap | 7/6/6/3/7/7/8 | 8/8/7/6/8/8/8 |
| J Sounds | 7/7/6/–/–/5/– | 8/8/7/–/–/8/– |
| K Fonts and icons | –/–/7/–/8/6/– | –/–/7/–/8/7/– |
| L Offline and returning | 9/8/7/–/8/8/– | 9/8/8/–/8/8/– |
| M Consistency | –/6/–/6/7/5/– | –/7/–/7/7/6/– (rises as games adopt the helpers) |

## For the coordinator (game files)

- Sea Battle turns `.celebrate-in` itself. A CSS fallback keeps such a card centred, but the shared face strip would
  be the cleaner choice; it can pass `face: false` or drop its own rotation.
- Amazons and others that move the offer card or turn guide bubbles themselves can stop doing so:
  `TD.guide.facing` is true, and offerGuide centres on the board when a far block exists.
- "Nobody" (D5): adopt `TD.headStart` / `TD.nameSeg` in Big TTT, Domineering and Reversi.
- Adopt `TD.takeBack`, `TD.helpToggle`, `TD.resumeCard` and `playerSetup({ saved, guide, seating })` (D1–D4, M1, M2).
- Tile icons (K2) and page scroll in Chess, Grid Hunt and Mystery (M5).
- Test scripts that click a pass cover within 600 ms of it appearing must wait 650 ms first, or use `el.click()`
  inside `page.evaluate`.

## Learnings

1. Arm a button with a trusted-event check (`e.isTrusted && e.detail > 0` and the pointerdown time), not with
   `disabled`. Games and tests call `.click()` on the cover's button, and a disabled button ignores those calls.
2. Keep DOM contracts that tests and games rely on. `.celebrate-in .btn.big` = Done had to stay the only `<button>`,
   so Play again and the peek link are `<a role=button>`.
3. A guide should pause only the timers started before it. NPAT's guide says "Tap Start", and that timer must run.
4. `'winner' in opts` with `winner: undefined` is not a draw. Only `null` (or a tie array) means a draw, as S3 C7 wrote.
5. Visual separators belong in CSS (`::before`), not in text. A test that reads textContent then needs another
   source: the tally's `aria-label` now carries the sentence.
6. In a test, a fixed-position helper button left on the page can take a later tap meant for the game. Remove test
   fixtures before navigating.
7. A "did the tap reach the piece" check must accept more than `click.target`. Chess and LOA take taps through a
   layer above the pieces, and Sea Battle redraws the ship on pointerup, so no click reaches the old element. The
   reliable signal is a click at the piece's real coordinates, or a change on the page.
8. GSAP writes `translate: none` on elements it animates. A CSS `translate` set during a drag still composes with
   GSAP's transform, but clear it on drop and on kill.
9. Face to face, the goal card's far copy sits in the top half, which can be over the far player's pieces. A test
   that taps a piece must wait for the goal card (it comes about 700 ms after Start), close it, and tap a near-side
   piece.
