# R6 fix, slice S5, part A: Product Four, Factor Grab, Fifteen

Files edited: `games/productfour.js`, `games/factorgrab.js`, `games/fifteen.js` only.
Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-work/A/` (ff.js, ff2.js, fg.js, pf.js, cardtime.js, trace.js).
Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-shots/A/` (paths below are relative to it).

Suite: `TD_ONLY=fifteen,factorgrab,productfour node .dev/test-all.js` ALL PASSED in Chromium and in WebKit
(`TD_BROWSER=webkit`). Own scripts: real touch taps at 820×1180, 1180×820, 390×844; reduced motion (fg ipad webkit, ff2
phone); WebKit at iPad portrait (ff, fg, cardtime) and phone (pf); Take back, resume and an old save (no new fields) in
each game. Zero console errors in every run.

## Common to all three games
- **End-card fallback.** The card shows once, guarded by a game counter (`gen === playGen`, so Play again or Back can
  never raise a stale card) and a `shown` flag. A `setTimeout` races the tween chain and fires at 2.5 s after the
  winning tap (`winAt`), not after `finish()`. Each move's flight also has its own timer (0.9–1.5 s) that ends the turn
  if frames stall. Measured in headless WebKit under load average 37: Fifteen tap → card 2515 ms (before: 5831 ms;
  trace showed rAF gaps up to 790 ms). Chromium 2570 ms.
- **Talk-about-it questions match the settings.** Each game passes `opts.questions` to `TD.gameOver`: its own debrief,
  filtered, plus setting-specific questions (head start, iPad level), then `TD.shuffle(TD.DEBRIEF)`.
- **Resume plural:** "1 move so far" / "1 number taken".

## Fifteen: 8 / 8 / 6 / 7 / 7 / 7 / 9 → 8 / 9 / 8 / 8 / 8 / 8 / 9

| Obs. | Status | Change and proof |
|---|---|---|
| Fifteen 1 (hint 1 muddled) | Fixed | Numbered list: "1. Can you make 15 now? Add 2 of your numbers. 2. What does Shakti need to make 15? Add 2 of Shakti's numbers." then "Then tap Show me." Against the iPad it says "the iPad … its numbers". `ff-phone-chromium-hint1.png`, ff.js log. |
| Fifteen 2 (iPad never errs) | Fixed | New setup row **iPad level: Beginner / Expert** (`fifteen:aiLevel`, default Beginner). Beginner always takes a win in one, else plays the Expert move 2 times in 3 and any free number the third. Old saves without the field load as Expert (what they were). Plus a name-tied **Head start: Nobody / Shakti (/ Appa)**: that player takes two numbers on their first turn (banner "Shakti: head start, pick one more"; end card and board say so). 300 simulated games against a child who wins/blocks when she can, else random: Beginner 95 child wins / 95 iPad / 110 draws; Expert 0 / 138 / 162. ff2.js log, `ff-ipad-chromium-hint2.png`. |
| Fifteen 3 (win sum grey) | Fixed | The sum shows at ~2.8 rem in the winner's colour between board and buttons ("4 + 5 + 6 = 15 / Shakti wins"); the glow and the ring on the three gold tiles use the winner's colour. Flying the tiles into the sentence: skipped, the tiles stay on the board as the evidence and the sum sits directly under them. `ff-ipad-chromium-win-board.png`, `ff-land-chromium-win-board.png`. |
| Fifteen 4 (red block ring) | Fixed | Block hint is a dashed dark outline with a dark "!" badge; text "! Dashed ring: Shakti needs 6 or 8."; rules updated. `ff-ipad-chromium-hint2.png`. |
| Fifteen 5 (5+4 with a hole) | Fixed | iPad side by side: one row of 9 like a number line (77 px portrait, 95 px landscape). Phone and face to face keep two rows, now 5 + 4 centred (flex), so no empty slot. `ff-ipad-chromium-hint2.png`, `ff-phone-chromium-hint1.png`. |
| Fifteen 6 (face-to-face end) | Fixed, partly | Each player's panel now holds the winning sum at 2 rem in the winner's colour, turned for the far player. Tiles are sized to the free height, but at 5 columns they hit the width limit first, so some band remains in portrait. `ff2-ipad-chromium-face-end.png`. |
| Fifteen 7 (play it on the square) | Fixed | The Secret screen offers "Next game: put the numbers in this square" (Lo Shu 2 7 6 / 9 5 1 / 4 3 8; Dürer at Advanced). Play again keeps the square; "Play with the number row" switches back. Saved in the game save. `ff2-ipad-chromium-square.png`. |
| Sitting order (coordinator) | Fixed | "Face to face / Side by side", same labels and order as the other games; stored true/false values unchanged. |

## Factor Grab: 8 / 8 / 7 / 6 / 8 / 7 / 8 → 8 / 9 / 8 / 8 / 8 / 8 / 9

| Obs. | Status | Change and proof |
|---|---|---|
| Factor Grab 1 (16 reads 91 from the far side) | Fixed | Face to face: every number is underlined, and all tile labels turn 180° (0.3 s; instant with reduced motion) to face the player whose turn it is. `fg-ipad-chromium-face-face-appa.png` (Appa's turn, labels face the top). |
| Factor Grab 2 (teal dot) | Fixed | "Can take" mark is a 13 px white dot with a dark ring; rules say "white dot". `fg-ipad-chromium-side-preview.png`. |
| Factor Grab 3 (no handicap) | Fixed | **Head start: Nobody / Shakti / Appa**, by name (seat fallback). The named player's first take gives nothing away: its factors stay on the board. The preview says "Head start: Appa gets nothing this time"; status, end card and summary say it too. `replay()` takes an optional 4th argument, so `TD._factorgrab.replay(N, s, h)` behaves as before. fg.js log, `fg-ipad-chromium-side-preview-hs.png`. |
| Factor Grab 4 (goal card over banner) | Needs shared change | See shared list, item 1. |
| Factor Grab 5 (which move gave away most) | Fixed | End summary has "Move by move (n)": "Shakti took 18 → Appa got 2 + 3 + 6 + 9 = 20 (−2)". The biggest give-away is marked only after "Which take gave away the most?". `fg-ipad-chromium-side-end-moves.png`. |
| Factor Grab 6 (net in preview) | Fixed | Second preview line: "Shakti +18, Appa +20: Appa gains 2 more" (or "even"). The balance icon was skipped: the line already names the side that gains. |
| Factor Grab 7 (phone: Play again below the fold) | Fixed | Buttons come before the summary at every size. Also found and fixed: Play again dropped face-to-face mode and now keeps it and the head start. Phone preview: Take button bottom 823 px of 844 (fit budget raised for the extra line). |
| Sitting order (coordinator) | Fixed | As in Fifteen. |

## Product Four: 8 / 8 / 7 / 6 / 7 / 8 / 9 → 8 / 9 / 8 / 6 / 8 / 8 / 9

| Obs. | Status | Change and proof |
|---|---|---|
| Product Four 1 (markers over the end card) | Fixed (coordinator, td-fx) | Re-checked: marker z-index 3, 3, 2 at the end card; card clean. `pf-ipad-chromium-guide-endcard.png`. |
| Product Four 2 (claim sentence vanishes) | Fixed | A last-claim line above the strip in the mover's colour, "Appa: 5 × 8 = 40", stays until the next claim. `pf-ipad-chromium-guide-end.png`, `pf-ipad-chromium-midclaim.png`. |
| Product Four 3 (sum while dragging) | Fixed | `onHover` writes "Gold to 5: 5 × 1 = 5" into the note line ("No square from here." on an unusable spot). `pf-land-chromium-drag.png`. |
| Product Four 4 (blank square, early banner) | Fixed | The square's number stays visible under the waiting chip; the banner reads "Appa claims 1" until the chip lands, then switches. `pf-ipad-chromium-midclaim.png`; phone WebKit log "Appa claims 1 / under: true". |
| Product Four 5 (uneven dimming) | Fixed | Outside the line, the cell stays opaque and both colours' chips fade to 0.45, so teal stays teal. `pf-ipad-chromium-guide-end.png`. |
| Product Four 6 ("Player 2 needs five") | Fixed | Labels from the names: "Four for both / Appa needs five / Shakti needs five", stored as {name, seat}; the old boolean maps to the second name. In-game note and end card use names. Rules updated. pf.js setup log. |
| Product Four 7 (35 px slots in landscape) | Fixed | Landscape side panel reserves 46 px per slot; tracks measure 46×44 (were 35×48). Trade-off: board cells 70 px (were 90), because the app column is ~948 px wide. `pf-land-chromium-drag.png`. |
| Product Four 8 (guide bubble covers blue) | Fixed | Step 4 lights the whole side panel and waits for the claim (`until`), so the bubble sits above it, off the strip and the preview. `pf-ipad-chromium-guide-g3.png`. |
| Product Four 9 (goal card over the strip) | Needs shared change | See shared list, item 1. |
| Product Four 10 (facts used) | Fixed | Under the end buttons: "Facts used: Shakti 2×1, 4×1 … · Appa 1×1, 3×1 …", in claim order. pf.js log. |

## Counts
Fixed 26 (including 2 coordinator items and 1 partial: Fifteen 6), skipped parts of 2 Delight ideas (Fifteen 3 tile flight,
Factor Grab 6 balance icon; the core of each is done), needs shared change 2 (Product Four 9, Factor Grab 4).

## Shared changes for the coordinator
1. **Goal card placement** (app.js `goalHint`/`place()`): treat `.turn`, `.fg-status`, `.fg-statusrow`, `.pf-strip`,
   `.pf-side` and any `button` as part of the board so the card avoids them; skip the card when the game shows its own
   goal element (`.ff-goal`). Covers Product Four 9 and Factor Grab 4.
2. **Debrief filters** (core.js `TD.gameOver`): accept entries `{ q, when: (settings) => bool }` in `g.debrief` and an
   `opts.settings` object; filter before shuffling. My three games work around it with `opts.questions`.
3. **Plural helper** `TD.plural(n, 'move')`; I fixed the three resume lines locally.
4. **Shared head-start control** `TD.headStart({ id, seats, label })`: the three games now use the same local pattern
   (labels from `TD.names()`, stored `{ name, seat }`, resolved at Start by name, then by seat). A shared helper would
   remove three copies.
5. **End-card fallback in `TD.gameOver` callers generally:** a helper `TD.fx.endCard(fn, { since })` that races the
   tween chain against a timer measured from the winning move would save every game re-implementing it.

## Learnings
1. A late end card is not only the final `wait(900)`: in Fifteen the flight into the tray (before `finish()` runs) also
   waited on GSAP frames. Time the fallback from the winning tap, and give every move's flight its own timer.
2. Settings tied to a person (head start, "needs five") read best when the setup labels are built from `TD.names()`;
   store `{ name, seat }` and resolve by name at Start, then by seat, so renamed players and old saves both work.
3. One extra line in a preview box pushed Factor Grab's Take button below the fold on a phone; tests should log the
   bottom of the primary button against `innerHeight` after any copy change.
