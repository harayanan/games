# R6 close-out: shared-API adoption and verification

Scope: Task A (wire games to the round-6 shared APIs where an observation was open or shared and local behaviour
doubled up) and Task B (re-check the Blocks and top observations of every R6 review against the live code with real
taps). No build, no commit, no deploy. `games/poker.js` was not touched.

Working files: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/CO/` (scripts `lay.js`, `myst.js`, `sboffer*.js`;
shots in `CO/shots/`). Verification was split by slice into three parallel passes; their full tables, with every
script line and screenshot, are `CO/verify-A.md` (P, S1), `CO/verify-B.md` (S2, S3, S4) and `CO/verify-C.md`
(S5, S6a, S6b). Scripts and shots for those are in `CO/A/`, `CO/B/` and `CO/C/`.

## Counts

- Review observations re-checked: **75** (P 5, S1 10, S2 3, S3 10, S4 8, S5 14, S6a 10, S6b 15).
  - **74 confirmed fixed**, 2 of them only after a fix in this pass (S5 head-start labels after a rename; S6b ALL-1
    offer card next to the Try button).
  - **1 partly fixed**: P top 2 (end card over the board in iPad portrait).
  - **0 still open.**
- Task A adoption checks: **25**. 24 work; 1 partly (Mystery page grows once a clue is open).
- Engines and sizes: WebKit 820×1180 for every row; Chromium 1180×820 and 390×844 spot checks. Real input only
  (`page.touchscreen.tap`, `page.mouse` for press-and-hold), pass covers tapped after ≥ 650 ms.

## Gate

- Chromium, all 60 games: `TD_BASE=http://localhost:9161/ node .dev/test-all.js CO/suite2` → **ALL PASSED**
  (`CO/suite2.log`). Warnings: only "no draggable piece on screen after Start" for morris, tigers, tinytown,
  turtlecode (as before). The Hex 25 px and Mystery 418 px page-height warnings are gone.
- WebKit, the 33 changed games (`TD_ONLY=` the list above, `TD_BROWSER=webkit`) → **ALL PASSED** (`CO/suite2wk.log`).
- The forks also ran `TD_ONLY` suites in Chromium and WebKit for each game they changed (ALL PASSED; see verify-B/C).

## Verification table

Proof paths are relative to `CO/` (`/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/CO/`). The verify-*.md files
carry the full log lines.

### P (review-P: Blocks H1, F1 and the Top 3)

| Observation | Status | Proof |
|---|---|---|
| H1 [Blocks] pass cover takes a double tap | Confirmed fixed | `A/p.js` WebKit 820: `tap@120ms resolved/coverStill [0,true] tap@>600ms [1,false]`; also Chromium 1180, 390; `A/shots/P-H1-cover-webkit820.png` |
| F1 [Blocks] goal card invites a stray move | Confirmed fixed | `A/df.js`: tap on the card leaves "Shakti's turn", no disc, card closes; `A/shots/P-F1-after-webkit820.png` |
| Top 1: face-to-face overlays face one side | Confirmed fixed | `A/p.js` Tigers face: offer card 535–660 vs far block 80–276; far guide steps `rot 180deg`; coach "↻ Turn"; two-half end card `A/shots/P-top1-endface-webkit820.png` |
| Top 2: end card and coach cover the board | Partly fixed | Landscape side sheet leaves the board clear (`A/shots/P-G1-end-chromium1180.png`); coach docks above the board at 820; peek bar no longer covers Play again (all sizes). Open: at 820×1180 the bottom sheet (y 720) covers Drop Four's bottom two rows until "See the whole board" (`A/shots/P-G1-end-webkit820.png`); at 1180 the coach card overlaps the board's top row |
| Top 3: guided turn lost for good | Confirmed fixed | `A/og.js`: early board tap closes the offer without marking it seen; How to play → "🧭 Show me how" runs the guide; `A/shots/P-top3-drawer-guide-webkit820.png` |

### S1 (8 Blocks, C1, C5, Top 3)

| Observation | Status | Proof |
|---|---|---|
| Sketch 1 [Blocks] no fix for a wrong "Guessed by" | Confirmed fixed | `A/sk.js`: "Wrong name?" moves the point `Appa1 Amma0 → Appa0 Amma1`; `A/shots/S1-sketch-fixed-webkit820.png` |
| Charades 2 [Blocks] co-op "got it" has no undo | Confirmed fixed | `A/ch.js`: next cover offers "↶ Not yet: Shakti is still acting", count back to 0 |
| 20 Questions 1 [Blocks] one-tap Give up | Confirmed fixed | `A/tw.js`: "Sure? Show the card", resets after 3 s; second tap ends the round (3 sizes) |
| Secret Rule 1 [Blocks] one-digit numbers | Confirmed fixed | `A/sr.js`: 5, Next number, 3, Next number, 1 → 5 \| 3 \| 1; `A/shots/S1-secretrule-entry-webkit820.png` |
| Secret Rule 2 [Blocks] one-tap Show the rule | Confirmed fixed | `A/sr.js`: "Sure? Tap again to show it", second tap reveals (3 sizes) |
| NPAT 1 [Blocks] / C1 silent time-up | Confirmed fixed | `A/np.js` muted: `low` → `washed over`, "⏰ Pencils down", `bell!force` with `muted:true`, one time-up line, mirror turned 180°; `A/shots/S1-npat-timeup-webkit820.png` |
| Robot 1 [Blocks] target on an open screen | Confirmed fixed | `A/rb.js`: after 9 s `svgInMain 0`; hold → 1 SVG, release → 0; `A/shots/S1-robot-hidden-webkit820.png` |
| Robot 2 [Blocks] unfair Finish | Confirmed fixed | `A/rb.js`: "⚖️ One more turn first? … Play Appa's turn / Finish anyway"; `A/shots/S1-robot-finish-webkit820.png` |
| C5 one-tap table actions | Confirmed fixed | rows above plus NPAT Save (adoption rows); Good Guess "Fix a typing slip" and Spotter Race stamp sheet checked in code only |
| Top 1–3 (time-up, confirm/undo, Robot) | Confirmed fixed | as C1, C5, Robot 1–2 |

### S2 (Block and Top 3)

| Observation | Status | Proof |
|---|---|---|
| Chess 18 [Blocks] Pawn battle shows the checkmate goal | Confirmed fixed | `B/ch1.js webkit ipad face classic pawns`: both copies "Get one of your pawns to the far end first. This is Pawn battle."; `B/shots/start-face-classic-pawns-ipad-wk.png` |
| Top 2: check hard to see in Top-down | Confirmed fixed | `B/ch1.js … topdown check`: red king square, attacker line and rings, "Check! Appa, tap a ringed piece…"; `B/shots/check-face-topdown-check-ipad-wk.png` |
| Top 3: "Head start" inverted between games | Confirmed fixed | `B/hs.js`: "Head start for: Nobody / Shakti / Appa" with the helped player named in all 10 board games |

### S3 (Top 10; no Blocks)

| Observation | Status | Proof |
|---|---|---|
| 1 Pallanguzhi relay sowing rushes | Confirmed fixed | `B/s3/pz-pace.js`: ~0.2 s per seed, 0.4–0.5 s pause at pick-ups |
| 2 Mancala prediction | Confirmed fixed | same run: "The last seed landed 2 pits after the pencil dot."; Oware "✓ Shakti counted right." |
| 3 Surakarta Show me on the near edge in the far turn | Confirmed fixed | `B/s3/fA-showme.js`: Show me only in the far strip |
| 4 Far card upside down for its owner | Confirmed fixed | `B/s3/shots/tigers-m-after-ipad-wk-B.png`, `tablut-…`, `B/shots/offer-surakarta-webkit-820.png`, morris shot |
| 5 Halma has no face to face | Confirmed fixed | `B/guidefar.js … halma`: face mode on, far step `rot=180deg`, full game no errors |
| 6 Tablut capture leaves no trace | Confirmed fixed | `B/s3/fA-tablut-cap.js`: bracket shown ~1.7 s, "Appa sandwiched a defender." |
| 7 Morris locks and tray | Confirmed fixed | `B/s3/morrisrm.js`: lock legend, tray "5 on board · 4 taken" |
| 8 Play again below the fold after a win (Tigers, Tablut, Halma) | Confirmed fixed | `B/*-play.log`: "scroll at end {sw:0,sh:0}", Play again at y≈1064 |
| 9 Reduced motion: sowing jumps | Confirmed fixed | `B/s3/pz-pace.js reduced=1`: counts step 4→3→2→1 |
| 10 Offer card and bubbles face to face | Confirmed fixed | adoption rows below |

### S4 (Blocks SB1, SB2, SB3, SB5, AM1, CB1; Top 3)

| Observation | Status | Proof |
|---|---|---|
| SB1 [Blocks] touch tap never turns a placed boat | Confirmed fixed | `B/sb/sb-face.js`: "touch tap on placed ferry turns it {v:true}" for both halves; `B/sb/face-ipad-wk.log` |
| SB2 [Blocks] own-fleet strip names the hit boat | Confirmed fixed | same log: "own-fleet strip carries no per-boat damage, no boat named" |
| SB3 [Blocks] near guide freezes the far player | Confirmed fixed | same log: in-half tips, no TD.guide dimming, both halves advance on their own taps |
| SB5 [Blocks] phone face to face scrolls | Confirmed fixed | `B/sbpass.js` 390: Face to face disabled with the phone note; `B/shots/sb5-phone-setup.png` |
| SB6 / AM1 [Blocks] / IS7 seats after Play again | Confirmed fixed | `B/seats.js` (card Play again, real tap): Appa stays at the top in Amazons, Isolation, Domineering, Sea Battle; `B/shots/seats-amazons-webkit-again.png` |
| CB1 [Blocks] Code Breaker guide step 3 | Confirmed fixed | `B/s4/codebreaker-guide.js` (4 runs): bubble under the log row, reads the real clue; `B/s4/shots/codebreaker-ipad-webkit-g3.png` |

### S5 (Top 3 and sub-items)

| Observation | Status | Proof |
|---|---|---|
| Fifteen iPad level (Beginner / Expert) | Confirmed fixed | `C/shots/ff-webkit820-setup-ipad.png` |
| Head starts in Fifteen, Factor Grab, Grid Hunt | Confirmed fixed | `C/pf2.js`: "Head start: Amma takes two numbers on the first turn." |
| Head-start labels follow a rename (Product Four, Factor Grab, Fifteen) | Confirmed fixed **after a fix in this pass** | labels kept "Appa" after renaming to Amma; now `C/pf2.js` "*Amma needs five \| Shakti needs five" at all 3 sizes |
| Fifteen winning sum on the board | Confirmed fixed | `C/ff.js`: "win sum: 2 + 6 + 7 = 15 … size=44.8px"; `C/shots/ff-webkit820-win.png` |
| Target number line | Confirmed fixed | `C/shots/tg-webkit820-strip.png` |
| Take-Away sticks-left count | Confirmed fixed | `C/shots/ta-webkit820-sticks.png` ("20 left") |
| Showdown method hidden until asked | Confirmed fixed | `C/sd.js`: "method hidden before tap? true"; before/after shots |
| Number Line equal parts | Confirmed fixed | `C/shots/nl-webkit820Advanced-parts.png` |
| Debrief matches settings (Number Line, Take-Away) | Confirmed fixed | end cards at Medium vs Advanced; Take-Away questions about sticks only |
| Debrief matches settings (Showdown, Grid Hunt) | Confirmed fixed (code read) | `showdown.js:954`, `gridhunt.js:512` `when` filters |
| Fifteen first hint numbered | Confirmed fixed | `C/shots/ff-webkit820-hint1.png` |
| Product Four handicap uses names | Confirmed fixed | `C/shots/setup-productfour-renamed-webkit820.png` |

### S6a (Top 10)

| Observation | Status | Proof |
|---|---|---|
| JT-1 [Blocks] "👀 My word" shows the secret | Confirmed fixed | `C/jt.js`: "secrets in DOM at ask: false false", cover "Pass to Appa \| I'm Appa, show me", "after 4.4s still shown? false" |
| JT-2 notes board looks like a keyboard | Confirmed fixed | `C/shots/jt-webkit820-review.png` (paper notes card) |
| JT-3 no notes after your own guess | Confirmed fixed | `C/jt.js`: "after guess: A…Z \| Done: Appa's turn" |
| HM-1 typing the whole word in Solve it | Confirmed fixed | `C/s6a/hm.js`: "Shakti solved it: +4" |
| GH-1 Starter ignores SLOTH | Confirmed fixed | `C/s6a/gh.js`: "SLOTH is a word, but not on the everyday list, so the round goes on." |
| WB-1 rare words score | Confirmed fixed | `C/s6a/wb.js`: "TIGON … Does anyone know what it means?" |
| WL-1 Race ladders can be copied | Confirmed fixed | `C/s6a/wl.js`: others shown as • • • |
| HM-3 misspelt secret locks | Confirmed fixed | `C/s6a/hm2.js`: "GIRAF is not in the word list … Tap Use anyway again" |
| FL-1 Duel strip lights the maker | Confirmed fixed | `C/s6a/fl.js`: guesser `[LIT]`, maker labelled |
| X1 co-op cards say "winner and loser" | Confirmed fixed | adoption rows below |

### S6b (Top 10 and Top 3)

| Observation | Status | Proof |
|---|---|---|
| TC-1 Turtle Code credits the wrong coder | Confirmed fixed | `C/s6b/log-tc-fix.txt`: "maker chip 🎨 Shakti ⇄" → "🎨 Appa ⇄" |
| SC-1 Story Chain shelf loses the story | Confirmed fixed | `C/s6b/log-sccl-sc.txt`: starter and tellers saved |
| SCD-1 cipher wheel small, one step per tap | Confirmed fixed | `C/s6b/log-scd.txt`: wheel 300 px, 32 px letters; one tap sets the key |
| TT-1 Tiny Town accepts a card true at the start | Confirmed fixed | `C/s6b/shots/tt-ipwk-05-trivial.png` |
| SCD-2 / TI-2 / TT-2 / TC-2 quick ones teach only solving | Confirmed fixed | logs: "Now you make one for Appa", "Now you be the Pirate", "Now make a card for Appa", "Save it to the gallery" |
| MA-1 Open forces 8-way symmetry | Confirmed fixed | `C/s6b/log-ma-fix.txt`: "Mirror: Left–right." |
| ALL-1 offer card beside the Try button | Confirmed fixed **after a fix in this pass** | 4 games still showed the card; now `C/s6bhome.js` "offer 0, glow td-glow-once" for all 8 at 3 sizes |
| CL-1 / ALL-6 photo of the drawing | Confirmed fixed | `C/s6b/log-sccl-cl.txt`: "Photo saved in the book." |
| ALL-3 "Made on the train" shelf | Confirmed fixed | `C/shots/s6b-home-shelf-webkit820.png` |
| DD-3 grid size on the Ready screen | Confirmed fixed | `C/s6b/ddscd/shots/dd-ipwk-01-ready.png` |
| Large "Show it" views | Confirmed fixed | logs: "big lines 11", "showMade overlay 1 Sky" |

### Task A adoption checks

| Adoption | Status | Proof |
|---|---|---|
| Robot cover button | Works | `A/rb.js`: button "I'm Shakti, show me the target" |
| Pitch minute: mirror + "Pitch over" | Works | `A/pc.js`: mirror `rotate 180deg`, "⏰ Pitch over", `bell!force` muted |
| NPAT Save via `TD.confirmTap({ when })` | Works | `A/np.js`: empty square named on tap 1, saved on tap 2; all filled → one tap saves |
| NPAT single time-up line | Works | only the timer's "⏰ Pencils down" |
| Spotter clock (`TD.timer({ endsAt })`) | Works | `A/sp.js`: no bell and no timer after leaving; resumes at 0:03; at 0 wash, "⏰ Stop counting", bell, real-count box |
| Spotter Team `coop: true` | Works | `A/sp2.js`: "Everyone answers." |
| Auto card Play again: 20 Questions, Amazons, Chess, Fifteen, Hangman | Works | `A/tw2.js`, `B/seats.js`, `B/ch1.js … again` (colours swap, seats kept), `C/ff.js`, `C/hmagain.js` |
| Mystery story tabs | Works | `A/my.js`: Next → tab 2 → tab 3, Next hides; tab 1 returns |
| Mystery no page scroll at 820×1180 | Partly | chapter starts 0 px over (`shots/myst-webkit-820-ch1..4.png`); +216 px once a clue is open; accusation form ~600 px |
| Hex no page scroll | Works | `B/hexscroll.js`: scrollHeight = innerHeight, both seatings, 3 sizes |
| Offer card centred on the board face to face (7 games) | Works | `B/offer.js`: card centre = board centre ±1 px, far-block overlap 0, also after resize (WebKit 820, Chromium 1180) |
| Sea Battle face end card | Works | `B/sb/shots/face-ipad-w-end-card.png`: shared turned strip, near half upright, `rot ""` |
| Sea Battle pass-mode offer card | Works after a core fix in this pass | `B/sbpass.js` found a 26 px overlap with the sea at 1180×820; after the `placeOffer` side-band change, `sboffer2.js`: `chromium 1180 820 pass {"sea":0,"banner":0,"btn":[]}`, `webkit 820 1180 pass {"sea":0,"banner":0}`; `shots/sboffer2-chromium-1180.png` |
| Morris / Halma / LOA far steps turned | Works | `B/guidefar.js`: far steps `rot=180deg` at 820 and 1180, `0` at 390 |
| Amazons bubbles off the from/to squares | Works (step 4 fixed in this pass) | `B/guidefar.js`: overlap 0 at 3 sizes |
| Co-op cards (Five-Letter, Word Ladder, Word Builder, Code Breaker teams) | Works | `C/fl.js`, `C/wl.js`, `C/wbt.js`, `C/cb.js`: "Everyone answers.", no winner question (Word Ladder Make: code read) |
| Draw cards with game-passed questions (Fifteen; Factor Grab by code) | Works | `C/ff.js`: "draw: winner question present? false" (3 sizes) |
## Task A: adoption changes

### 1. Behaviour conflicts (shared and local doing the same job)

| Conflict | Change | File |
|---|---|---|
| Sea Battle turned its own end card (`faceCard`: whole `.celebrate-in` rotated 180° / ±90°) on top of the shared face card | Removed `faceCard` and its call. The shared card's turned top half faces the far player; the near half stays upright. | games/seabattle.js |
| Sea Battle moved the offer card under the turn banner (`offerBelow`), and the shared placement moved it again on resize | Removed `offerBelow` and its two calls. The shared placement puts the card at the bottom-left, over the disabled "Place 4 more" button and clear of the banner and the sea (`CO/shots/sboffer-pass-820-b.png`). | games/seabattle.js |
| Tigers, Tablut, Surakarta: guide bubble turning code behind `if (!TD.guide.facing)` (dead now) | Removed it; `forP` now returns the target. `far(pl)` also checks `!narrow()`, because the shared guide turns any `facing: 'far'` step and the phone layout has no turned side. | games/tigers.js, tablut.js, surakarta.js |
| Morris step 3, last Halma and LOA step: addressed to the far player but upright | Added `facing: 'far'` when the step's player sits at the top (Morris: `far && !narrow()`; Halma/LOA: `ctx.flipFor(p)`). | games/morris.js, halma.js, loa.js |
| Amazons predicted the old bubble placement to choose its guided move | Steps 2 and 3 pass `avoid: [from]` / `avoid: [from, to]`, so the shared placement keeps the bubble off those squares. | games/amazons.js |
| Offer card moved by the game (`style.top` once after creation) in Tigers, Tablut, Surakarta, Pallanguzhi, Oware, Dots, Pop Chain; the shared placement re-placed it on resize | Removed the local moves. Shared `placeOffer` already finds `.bg-far`, `.pz-far`, `.ow-far`; Dots (`.dots-far`) and Pop Chain (`.pc-far`) now carry `data-far`, and core's far-block selector gains `main [data-far]`. | games/tigers.js, tablut.js, surakarta.js, pallanguzhi.js, oware.js, dots.js, popchain.js, core.js |
| Talk, Spotter, Inventor turn a card 180° for reading; that made `TD.faceToFace()` true and moved goal/offer cards | Marked the turned element `data-turn-card` (Talk `.talk-deck`, Spotter `.sp-ticket`, Inventor `.inv-book`). Robot has no turn card. | games/talk.js, spotter.js, inventor.js |
| NPAT: local "⏰ Time's up. Pencils down." line plus a chime, next to the shared timer's bell and wash | Removed the local line and the chime; the timer gets `doneText: 'Pencils down'`. The letter tile still flips to "Pencils down" (silent). | games/npat.js |

### 2. Open observations that waited on shared code

| Observation | Change | File |
|---|---|---|
| Pitch 10: mirrored digits | Pitch minute: `TD.timer({ mirror: true, doneText: 'Pitch over' })`; sketch time `doneText: 'Pencils down'`, `total` so a resumed clock draws its bar against the full time | games/pitch.js |
| Robot 7: cover button | `TD.passTo(coder, …, { button: "I'm Shakti, show me the target" })`; write clock `doneText: 'Pens down'`, `total` | games/robot.js |
| Spotter: wall-clock time-up was a silent `TD.beep('done')` | The challenge clock is now `TD.timer({ endsAt: c.end, total, controls: 'none', doneText: 'Stop counting', onDone })`: bell even when muted, coral last 10 s, wash. `stopCh()` stops it on re-render, New cards and unmount, so it never rings after leaving. | games/spotter.js |
| NPAT Save | `TD.confirmTap(saveBtn, '', saveRound, { ms: 4000, when })`: `when` names the first empty square, or returns false to save at once | games/npat.js |
| Good Guess count, Secret Rule person clock | Good Guess: `doneText: 'Stop counting', mirror: true, wall: true`. Secret Rule: `controls: 'pause'` (no Reset), `doneText: "Time's up: one last guess each"` | games/goodguess.js, secretrule.js |
| `again` on end cards (40 games pass none) | Shared, one change: when `opts.again` is left out, `TD.gameOver` looks for a visible, enabled "Play again…" button in `main#app` and offers the card's Play again (card and peek bar) that taps it. It checks at 0, 150, 600, 1500 and 3000 ms, because some games draw their Play again row after the call. `again: false` turns it off; games that pass `again` are unchanged. | core.js |
| `coop: true` in team and co-op modes | Added to Five-Letter Team, Word Ladder Team/Make, Word Builder Team, Spotter Team (both calls), Code Breaker team. (These omitted `winner`, so the shared wording was already co-op; the flag makes it explicit.) | games/fiveletters.js, wordladder.js, wordbuilder.js, spotter.js, codebreaker.js |
| Debrief filters that conflict | Fifteen, Factor Grab, Product Four, Take-Away and Number Line pass `questions: own.concat(TD.DEBRIEF)`, which skipped the shared "no winner question on a draw/co-op" filter. Core now drops `/\bwinner\b/` questions from any list on a draw or co-op card. | core.js |
| `TD.headStart` / `TD.nameSeg` in Big TTT, Domineering, Reversi | Not swapped: all three already say "Nobody" and tie the head start to a person (colour slot / name). Left as stand-ins (see below). | none |

### 3. Layout

| Item | Change | Result |
|---|---|---|
| Hex 25 px taller at 820×1180 | Board fit subtracts `main#app`'s bottom padding (and 4 px more) | 0 px over at 820×1180 (WebKit) and 1180×820 (Chromium); suite warning gone |
| Mystery 418 px taller at 820×1180 | The chapter story is a tab pager: "📖 Read aloud" + reader tabs (1 Appa, 2 Shakti, 3 Amma) + "Next: Shakti reads ›"; the parts share one grid cell (box = tallest part). Lock card is one line; small spacing trims. Accusation page uses the same pager. | Chapters 1–4: 0 px over at 820×1180 (`CO/shots/myst-webkit-820-ch1..4.png`). Accusation form still 600 px over (four answer groups; left as is). 1180×820: 178–356 px; 390×844 scrolls (phone). |
| Repeated tile icons | Reported, not changed | ⚫ Go + Reversi; 🧮 Factor Grab + Target; 🔴 Checkers + Drop Four; 🔍 Five-Letter Detective + Secret Rule; ⭕ Five in a Row + Morris |

## Fixes made during verification (beyond Task A)

| File | Fix | Test |
|---|---|---|
| core.js `placeOffer` | Landscape: if the best free spot still covers the board and a band of ≥ 300 px is beside it, the offer card goes in that band, narrowed to fit (Sea Battle pass mode at 1180×820 covered the sea by 26 px) | `sboffer2.js` (above); full suite |
| games/amazons.js | Guide step 4 targeted the whole board, so its bubble covered the to-square in landscape and stayed upright while handing over to the far player. Now targets the arrow square, `avoid` the to-square and the other player's amazons, `facing: 'far'` face to face | `TD_ONLY=amazons` Chromium and WebKit ALL PASSED; `B/guidefar.js` overlap 0 |
| games/productfour.js, factorgrab.js, fifteen.js | Head-start / "Line to win" buttons redraw from the live names (`onCount`), and typed names survive a tap on another option | `TD_ONLY=fifteen,factorgrab,productfour` Chromium and WebKit ALL PASSED; `C/pf2.js` at 3 sizes |
| games/storychain.js, creaturelab.js, describedraw.js, mirrorart.js | `TD.offerGuide` is called after the home card (with the `data-quick` Try button) is on the page, so core glows the button instead of showing the offer card | `TD_ONLY=storychain,creaturelab,describedraw,mirrorart` Chromium and WebKit ALL PASSED; `C/s6bhome.js` offer 0 for all 8 |

## Files changed

- Shared: `core.js` (auto Play again in `TD.gameOver`; no winner question on draw/co-op cards for game-passed lists;
  `main [data-far]` in the offer card's far-block check; landscape side band for the offer card; doc comments).
- Games (33): amazons, codebreaker, creaturelab, describedraw, dots, factorgrab, fifteen, fiveletters, goodguess,
  halma, hex, inventor, loa, mirrorart, morris, mystery, npat, oware, pallanguzhi, pitch, popchain, productfour,
  robot, seabattle, secretrule, spotter, storychain, surakarta, tablut, talk, tigers, wordbuilder, wordladder.
- Not changed by this pass: app.js, style.css, td-fx.*, index.html, build.mjs, files.js, sw.js (their working-tree
  edits, the version label, predate this pass), games/poker.js.

## Local stand-ins left for later clean-up (they match shared behaviour today)

| Stand-in | Where | Swap for |
|---|---|---|
| Local `confirmTap` copies (`tw-armed`, `armed`) | twenty.js (Give up), secretrule.js (Show the rule) | `TD.confirmTap` |
| CSS hiding the timer's Reset | secretrule (`.sr-ptimer .btn.ghost`, now redundant with `controls: 'pause'`), sketch, charades | drop the CSS |
| Parsing `.timer-digits` to save time left | robot.js, pitch.js, charades.js | `el.left()` |
| In-page "All the votes are in" card | pitch.js | `TD.reveal` |
| Game-side "↻ Turn" buttons (now marked `data-turn-card`) | talk.js, spotter.js, inventor.js | `TD.turnable` |
| Head-start segments by colour slot (already say "Nobody", tied to a person) | bigttt.js, domineering.js, reversi.js | `TD.headStart` / `TD.nameSeg` (needs a slot → name save mapping) |
| Seven copies of the Story Chain keyboard; per-game word keyboards | storychain, creaturelab, describedraw, turtlecode, mirrorart, tinytown, treasureisland; S6a games | `TD.keyboard` |
| Local `plural` / name-join helpers | productfour, factorgrab, fifteen, takeaway and others | `TD.plural`, `TD.list` |
| Far rows, seat stores, Show-moves cycles | amazons, isolation, domineering, dots, popchain | `TD.farRow`, `TD.seats`, `TD.helpToggle` |
| "A game is still going" resume cards, two-tap Take back | S2 board games and others | `TD.resumeCard`, `TD.takeBack` |
| Photo capture and storage-safe save | creaturelab.js, describedraw.js | a shared photo helper (not built) |
| Wall-clock animation caps | popchain.js (6 s), codebreaker.js (1.6 s) | `TD.fx.budget` |
| Amazons `bubbleAt` placement guess | amazons.js `guide()` | delete; the steps now pass `avoid` |
| 40 games rely on the auto card Play again | most games without `again:` | pass `again` explicitly where convenient |

## Still open

1. **End card over the board in iPad portrait (P top 2 / G1, shared).** At 820×1180 the bottom sheet starts at
   y 720 and covers the bottom two rows of tall boards (Drop Four) until "👀 See the whole board". Possible change:
   in `TD.gameOver`, when `TD.boardRect().bottom` is below the sheet's top in portrait, add a short form that hides
   question 2 (still reachable from the peek bar). Not changed: the peek already shows the board, and hiding content
   on the card during the trip is a judgement call for the coordinator.
2. **Thinking-cap card at 1180×820 overlaps the board's top row (shared, minor).** Dock it over the side panel in
   landscape (`TD.freeSpot(..., { prefer: 'top' })` over the side column).
3. **Mystery page height after clues open.** Chapter starts fit at 820×1180; opening a clue adds ~216 px, and the
   accusation form is ~600 px taller than the screen. A clue sheet over the grid would fix the first; left until
   after the trip.
4. **Repeated tile icons (reported, not changed):** ⚫ Go and Reversi; 🧮 Factor Grab and Target; 🔴 Checkers and
   Drop Four; 🔍 Five-Letter Detective and Secret Rule; ⭕ Five in a Row and Morris. Target's 🧮 and Morris's ⭕ were
   earlier coordinator picks. Unused candidates: Reversi 🌗, Target 🎯 is taken by Good Guess so 🏁 or 🔟, Drop Four 🟡,
   Secret Rule 🧩, Morris 🔘 (check each against the list before changing).
5. **Amazons guide step 4 at 1180×820** still overlaps one of the far player's amazons (avoid is a cost; no spot clears
   every square). The bubble faces that player and closes with Got it.
6. HANDOVER.md for train-day was not updated (outside this pass's files).
