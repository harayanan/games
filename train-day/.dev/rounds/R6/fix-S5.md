# Round 6 fix, slice S5: the 10 maths games

Four parts were worked in parallel on separate files: A (Product Four, Factor Grab, Fifteen), B (Target Number, Maths Showdown,
Digit Dash), C (Pig, Take-Away) and the coordinator part (Grid Hunt, Number Line). Each part's table follows, with proof per item.
Scripts: `fix-S5-work/{A,B,C,me}/`. Shots: `fix-S5-shots/{A,B,C,me}/`.

## Summary

- **Counts (68 observations):** 65 fixed, 0 skipped, 3 need a shared change (Product Four 9, Factor Grab 4 and Digit Dash 6,
  all goal-card placement). Two of the 65 are partial: Fifteen 6 (some empty band remains in face to face), and Grid Hunt 2,
  whose wording is fixed while its card placement is the same shared goal-card item.
- **Coordinator extras, done:** Target's icon is now 🧮. Fifteen and Factor Grab list "Face to face" first, with the same labels
  as the other games; stored values are unchanged.
- **Suite:** `TD_ONLY=` all 10 games printed ALL PASSED in Chromium and in WebKit, run on the combined final files.
- **Play testing:** every changed game was played to its end card with real touch taps at 820×1180, 1180×820 and 390×844. Runs
  also covered reduced motion, WebKit at iPad portrait, resume including old saves, and Take back where the game has it. There
  were no console errors.
- **Remaining gap:** Target on iPad portrait with three players showing steps still puts Next round about 90 px below the fold.
  Landscape fits; priority 7 asked only for landscape.

## Priority checklist

1. **Fair terms:**
   - Fifteen has "iPad level: Beginner / Expert". Beginner always takes a win in one move and otherwise plays the Expert move
     2 times in 3. In 300 simulated games against a child who wins or blocks when she can, Beginner gave 95 child wins, 95 iPad
     wins and 110 draws; Expert gave 0, 138 and 162. Old saves load as Expert.
   - Head starts tied to a name: Fifteen (two numbers on the first turn), Factor Grab (first take gives nothing away), Grid Hunt
     (two digs first on every treasure, now a setup option), plus Target and Digit Dash. Product Four's handicap labels use names.
2. **Payoff maths on the board:** Fifteen's large win sum in the winner's colour; Target's number line with star, pins and bands;
   Matchsticks "N left"; Showdown's method hidden behind "Compare with the iPad's way", with area-model, bar and strip
   drawings; Number Line's equal parts shaded one by one.
3. **Digit Dash secrecy:** the digit flies to the placer's name, and other rows are fully covered. A DOM check after every
   placement found no leaks.
4. **Debrief questions match the settings played** in all 10 games, filtered in-game and passed as `opts.questions`.
5. **Factor Grab face to face:** every number is underlined, and the labels turn 180° to face whoever's turn it is.
6. **Wording:** Fifteen's first hint is two numbered questions; Product Four's handicap uses names.
7. **Landscape iPad:**
   - Next round fits on screen in Target and Number Line.
   - Pig's Thinking panel moves to a right column; the page height equals the screen height.
   - Product Four's slots are now 46×44 px. The cost is board cells of 70 px instead of 90.
   - Grid Hunt portrait no longer scrolls: overflow went from 193 px to 0.
8. **End-card timing:** a setTimeout fallback guarded by the game counter is in every game that waits on a tween. Number Line
   calls TD.gameOver directly, and Target and Showdown already used timers. Product Four's end card is clean after the td-fx
   z-index fix (markers at z 3/3/2).

## Lens scores (First 30 s / Intuitive / Delight / Two-sided / Visual craft / Consistency / Thinking)

| Game | Before | After |
|---|---|---|
| Product Four | 8/8/7/6/7/8/9 | 8/9/8/6/8/8/9 |
| Factor Grab | 8/8/7/6/8/7/8 | 8/9/8/8/8/8/9 |
| Fifteen | 8/8/6/7/7/7/9 | 8/9/8/8/8/8/9 |
| Target Number | 7/8/6/8/7/7/9 | 8/8/8/8/8/8/9 |
| Maths Showdown | 8/8/6/7/7/8/8 | 8/8/7/7/8/8/9 |
| Digit Dash | 8/8/7/7/8/7/9 | 8/8/8/8/8/8/9 |
| Pig | 9/9/8/8/8/8/9 | 9/9/9/8/9/8/9 |
| Take-Away | 8/9/7/8/8/7/9 | 9/9/8/8/8/8/9 |
| Grid Hunt | 8/8/7/7/7/7/9 | 8/8/8/8/8/7/9 |
| Number Line | 8/8/7/8/8/8/8 | 8/8/8/8/8/8/9 |

## Shared changes for the coordinator (merged from all parts)

1. **Goal card (cross-app 2; Product Four 9, Factor Grab 4, Digit Dash 6, Grid Hunt 2).** In `app.js`:
   - In `goalHint`, skip the card when the game shows its own goal:
     `if (root.querySelector('.dd-goal, .ff-goal, [data-own-goal]')) return;`
   - In `place()`, count `.turn`, `button`, `.fg-status`/`.fg-statusrow`, `.pf-strip`/`.pf-side` and `.gh-clue` as board, so the
     card avoids them.
2. **Debrief filters (cross-app 3).** `TD.gameOver` should accept entries `{ q, when(settings) }` plus `opts.settings`. All 10
   games currently pass a pre-filtered `opts.questions` (own questions shuffled, then `TD.shuffle(TD.DEBRIEF)`).
3. **`TD.plural(n, word)` (cross-app 5).** Product Four, Factor Grab, Fifteen and Take-Away each have local copies.
4. **Name lists (cross-app 11).** `TD.names.join(list)` → "Shakti, Appa and Amma". Several games join names locally.
5. **Head-start control (cross-app 12).** A shared `TD.headStart(names)`. Number Line, Grid Hunt, Target, Digit Dash, Fifteen,
   Factor Grab and Product Four now share one local pattern: buttons labelled from the live name inputs, stored by name (with
   seat as fallback), resolved at Start.
6. **`TD.playerSetup` `opts.defaultCount`.** Take-Away writes `count:takeaway = 2` when it is unset, as a workaround.
7. **`TD.gameOver` `opts.emoji` (cross-app 4).** 🎉 still shows when the iPad wins.
8. **End-card helper (optional).** A shared race between the animation and a timer measured from the winning tap, so each game
   doesn't re-implement it.
9. **"Show me how" placement (cross-app 6).** Not yet one place:
   - Under the card: Product Four, Factor Grab, Fifteen, Pig, Target, Digit Dash.
   - Inside the card: Grid Hunt, Number Line.
   - On its levels screen: Showdown.

## Learnings

1. Time end-card fallbacks from the winning tap, not from the start of the last tween. Waits before `finish()`, such as a tray
   flight, also stall in throttled frames. Test with `gsap.globalTimeline.pause()` and measure inside the page.
2. In pass-the-iPad games, any visible trace of a placement leaks it when everyone places the same public digit; a dot in the
   box was enough to copy. Cover whole rows and assert on the DOM after every tap.
3. Store name-tied settings by name with the seat as fallback, and build their buttons from the live name inputs. Renamed
   players and old saves then both resolve. The same pattern now serves seven games and is ready to become `TD.headStart`.


---

## R6 fix, slice S5, part A: Product Four, Factor Grab, Fifteen

Files edited: `games/productfour.js`, `games/factorgrab.js`, `games/fifteen.js` only.
Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-work/A/` (ff.js, ff2.js, fg.js, pf.js, cardtime.js, trace.js).
Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-shots/A/` (paths below are relative to it).

Suite: `TD_ONLY=fifteen,factorgrab,productfour node .dev/test-all.js` ALL PASSED in Chromium and in WebKit
(`TD_BROWSER=webkit`). Own scripts: real touch taps at 820×1180, 1180×820, 390×844; reduced motion (fg ipad webkit, ff2
phone); WebKit at iPad portrait (ff, fg, cardtime) and phone (pf); Take back, resume and an old save (no new fields) in
each game. Zero console errors in every run.

### Common to all three games
- **End-card fallback.** The card shows once, guarded by a game counter (`gen === playGen`, so Play again or Back can
  never raise a stale card) and a `shown` flag. A `setTimeout` races the tween chain and fires at 2.5 s after the
  winning tap (`winAt`), not after `finish()`. Each move's flight also has its own timer (0.9–1.5 s) that ends the turn
  if frames stall. Measured in headless WebKit under load average 37: Fifteen tap → card 2515 ms (before: 5831 ms;
  trace showed rAF gaps up to 790 ms). Chromium 2570 ms.
- **Talk-about-it questions match the settings.** Each game passes `opts.questions` to `TD.gameOver`: its own debrief,
  filtered, plus setting-specific questions (head start, iPad level), then `TD.shuffle(TD.DEBRIEF)`.
- **Resume plural:** "1 move so far" / "1 number taken".

### Fifteen: 8 / 8 / 6 / 7 / 7 / 7 / 9 → 8 / 9 / 8 / 8 / 8 / 8 / 9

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

### Factor Grab: 8 / 8 / 7 / 6 / 8 / 7 / 8 → 8 / 9 / 8 / 8 / 8 / 8 / 9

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

### Product Four: 8 / 8 / 7 / 6 / 7 / 8 / 9 → 8 / 9 / 8 / 6 / 8 / 8 / 9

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

### Counts
Fixed 26 (including 2 coordinator items and 1 partial: Fifteen 6), skipped parts of 2 Delight ideas (Fifteen 3 tile flight,
Factor Grab 6 balance icon; the core of each is done), needs shared change 2 (Product Four 9, Factor Grab 4).

### Shared changes for the coordinator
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

### Learnings
1. A late end card is not only the final `wait(900)`: in Fifteen the flight into the tray (before `finish()` runs) also
   waited on GSAP frames. Time the fallback from the winning tap, and give every move's flight its own timer.
2. Settings tied to a person (head start, "needs five") read best when the setup labels are built from `TD.names()`;
   store `{ name, seat }` and resolve by name at Start, then by seat, so renamed players and old saves both work.
3. One extra line in a preview box pushed Factor Grab's Take button below the fold on a phone; tests should log the
   bottom of the primary button against `innerHeight` after any copy change.

---

## R6 fix, slice S5, fork B: Target Number, Maths Showdown, Digit Dash

Files edited: `games/target.js`, `games/showdown.js`, `games/digitdash.js` only.
Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-work/B/` (tg-b.js, sd-b.js, dd-b.js, dd-undo.js, logs).
Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-shots/B/`.
Suite: `TD_ONLY=target,showdown,digitdash node .dev/test-all.js` prints ALL PASSED in Chromium and in WebKit (`suite-chromium.log`, `suite-webkit.log`), with no warnings.
Play-throughs with real touch taps: 820×1180 (Chromium and WebKit, guided and skipped), 1180×820 (Chromium, one run with reduced motion), 390×844 (Chromium and WebKit). Every run ends on the end card with zero console errors.

Counts: **21 fixed, 0 skipped, 1 needs a shared change** (Digit Dash 6). Four further fixes are in-game versions of cross-app items (3, 6, 11, 12); the platform versions are listed below.

### Target Number: 7/8/6/8/7/7/9 → 8/8/8/8/8/8/9

| Observation | Status | Proof |
|---|---|---|
| Target 1 (Confusing): every player re-taps all steps | Fixed. The pad opens on the big keypad ("Shakti: show your number"). Steps are asked for only when the typed number equals that player's target ("On target. Show your steps to score 10"). "Show my steps instead" and "No number" sit under the keypad. The guided round teaches the keypad first, then the steps the first time the tiles open. | `tg-ipad-chromium-pad-first.png`, `tg-ipad-chromium-tiles-after-target.png`; tg-ipad-wk-guide.log ("pad guide…", "steps guide…") |
| Target 2 (Polish): "Pencils down" card | Fixed. "We're all done" (or the clock) opens the first player's pad, with the line "Pencils down. Take turns to show your number." | `tg-ipad-chromium-pad-first.png` |
| Target 3 (Delight): distances in words only | Fixed. Under the tiles, a number line for each target shows a gold star, a pin and a bar in each player's colour, "Appa 823: 3 away", and shaded bands for within 5 (7 points) and within 10 (5 points). Far numbers stop at the end of the line with ◀/▶ and the number. | `tg-ipad-chromium-reveal2.png`, `tg-land-chromium-reveal2.png` |
| Target 4 (Polish): working as grey text with semicolons | Fixed. Shown steps go on ruled lines at 18 px with the result in gold, one step per line, for every player who showed steps. | same shots |
| Target 5 (Confusing): landscape pushes Next round below the fold | Fixed. In landscape the reveal has two columns: target, tiles and number lines on the left, result cards and buttons on the right. Next round sits at y = 662–714 of 820 and the page height equals the screen height in all 3 rounds (tg-land log). Portrait still scrolls by about 90 px when three players show steps. Next round now comes before the explanation text, but it is not fully above the fold. | `tg-land-chromium-reveal2.png`; tg-land.log |
| Target 6 (Delight): Another way | Fixed. "Show a way", then "Another way" shows up to 3 different ways per target, using the solver's other tile sets. | `tg-land-chromium-ways.png`; logs ("Way 2 to make 183…") |
| Target 7 (Polish): Show me how placement | Fixed in this game: it now sits under the setup card, as in Product Four, Factor Grab, Fifteen and Pig. Cross-app item 6 still needs a choice for all games. | `tg-ipad-chromium-setup.png` |
| Extra (fair terms, cross-app 12) | The handicap is now tied to a name: "Head start (Medium): usual target for: Same for all / Shakti / Appa / Amma". The buttons update as names are typed, and the board labels follow the name. Old saves and the old `target:hcap` key still work, mapped to the first player. | setup note in tg logs |
| Extra | The harder target is now at least 100 above the usual one when the tiles allow. Before, it could be 182 next to 183. Tie title reads "A tie: Shakti, Appa and Amma". | tg logs |
| Coordinator item | The game icon changed from 🎯 to 🧮 (Good Guess keeps 🎯). | `games/target.js` `icon: '🧮'`; landscape shots |

### Maths Showdown: 8/8/6/7/7/8/8 → 8/8/7/7/8/8/9

| Observation | Status | Proof |
|---|---|---|
| Showdown 1 (Confusing): method shown before anyone explains | Fixed. The result card shows the answer and "Shakti, tell the others how you did it." The method stays hidden until "Compare with the iPad's way" is tapped ("Show the iPad's way" when nobody got it). | sd logs: "method visible before tap: false" on all 6 questions × 4 runs; `sd-ipad-chromium-res0.png`, `sd-ipad-chromium-res0-method.png` |
| Showdown 2 (Delight): draw the method | Fixed for three topics. Times is an area model (60 × 7 \| 5 × 7, then 420 + 35 = 455). A fraction of an amount is a bar in equal parts. "What is p% of N" is a strip of ten 10% parts. Other topics keep the text method. | `sd-ipad-chromium-drawings.png` |
| Showdown 3 (Polish): small result text, empty half screen | Fixed. The answer shows at 40 px (48 px on iPad portrait), the method at 20 px, and the prompts at 18 px. | `sd-ipad-chromium-res1.png` |
| Showdown 4 (Polish): fraction answer typed with a slash | Fixed. Once "/" is typed, the answer box draws a stacked fraction, and so does the big answer on the result card. | "answer box html has stacked fraction: true"; `sd-ipad-chromium-frac-typed.png` |
| Showdown 5 (Polish): ✅ next to 0 | Fixed. The tick appears only when the count is above 0, and the summary says "none right". | end screens in sd logs |
| Showdown 6 (Confusing): second-chance question with second chances off | Fixed in this game: it passes `questions` to TD.gameOver and drops the second-chance question when `g.steal === false`. The end-card sub also leaves out "🔁 second chance: 1 point" in that case. The shared `when(settings)` form is a platform item. | "second-chance question shown: false" |
| Showdown 7 (Polish): no Continue after leaving on question 1 | Fixed. The game saves when Start is tapped. | "RESUME card after leaving on Q1: true" (4 runs) |
| Extra | Tie title "A, B and C". The rules step now says "tap Compare with the iPad's way". | — |

### Digit Dash: 8/8/7/7/8/7/9 → 8/8/8/8/8/8/9

| Observation | Status | Proof |
|---|---|---|
| Digit Dash 1 (Confusing): the flying digit shows where it landed | Fixed. The digit now flies to the placer's name dot and the name pops. While someone places, every other row is covered: all boxes look the same (hatched), with no digit, no "full" class and the aria label "hidden". So nobody can see which box was filled. The previous dots showed which box was filled, and with one shared digit that was enough to copy. Take back flies the digit back from the name. | DOM check after every placement: 51 checks, 0 leaks in each of 4 runs (Chromium/WebKit, iPad/phone/landscape, reduced motion); `dd-ipad-chromium-screen-fly.png`, `dd-undo.png` |
| Digit Dash 2 (Delight): Th H T O labels | Fixed. Small labels sit above the boxes on all Medium goals and on the whole-number Advanced goals (2-digit × 2-digit, 4-digit − 3-digit), in live rows, result rows, the best row and paper mode. | `dd-ipad-chromium-screen-fly.png`, `dd-land-chromium-paper-spun.png` |
| Digit Dash 3 (Fair terms): a child often scores 0 | Fixed. With 3 players, the second-best answer scores 1 point (🥈 badge). Tied players share a place. Rules, end-card sub and the why line say so. Old saves keep their scored rounds. | dd logs: "Amma 5 (1 🏆, 3 🥈)" |
| Digit Dash 4 (Polish): "Shakti and Appa and Amma" | Fixed in this game (local joinNames). The shared helper is cross-app item 11. | — |
| Digit Dash 5 (Polish): on paper the digit is small | Fixed. In paper mode the spun digit shows at 200 × 236 px (130 px on phone), next to a copy turned 180° for the far side. 6 and 9 are underlined. | `dd-land-chromium-paper-spun.png` |
| Digit Dash 6 (Confusing): goal card covers the game's own goal panel on phone | **Needs a shared change** (cross-app item 2). In app.js `goalHint`: return early when the root contains `.dd-goal`, or a generic `[data-own-goal]`. | — |
| Digit Dash 7 (Delight): gap to the best | Fixed. Result rows read, for example, "9590, 360 less than the best", "1638, 270 more than the best" or "404 is 96 away from 500, 36 further from 500 than the best". Close to 1 has no gap line. | dd logs |
| Extra (fair terms, cross-app 12) | The head start is tied to a name: "Head start: 3 points: Nobody / Shakti / Appa / Amma", using the same live-name buttons as Number Line. Play again keeps it with the name. The old `digitdash:head` key maps to the first name, and old saves load and continue. | dd-undo.log ("old head key maps to: Shakti", "old save continues") |
| End-card timing | Added a 1.5 s setTimeout fallback after the round-end tweens, and endGame shows the card only once. Measured from the last tap to the end card: 2.4 s (Chromium iPad), 2.7 s (WebKit phone), 1.8 s (paper), 0.08 s (reduced motion). Target and Showdown already show the end card from a setTimeout, not from a tween. | dd logs |

### Shared changes for the coordinator
1. **Digit Dash 6 / cross-app 2:** app.js `goalHint(g, root)` should skip the card when the game shows its own goal panel: `if (root.querySelector('.dd-goal, .ff-goal, [data-own-goal]')) return;` before showing.
2. **Cross-app 3:** core.js `TD.gameOver` could accept debrief entries `{ q, when(settings) }`. Showdown does this filtering itself for now.
3. **Cross-app 11:** `TD.names.join(list)`. Target, Showdown and Digit Dash each join names locally.
4. **Cross-app 6:** pick one place for "👀 Show me how". Target and Digit Dash now put it under the setup card. Showdown still has it on its levels screen, because Start lives there. Number Line and Grid Hunt (other forks) still have it inside the card.
5. **Cross-app 12:** Target and Digit Dash now use Number Line's live-name head-start buttons. That pattern is a good base for a shared `TD.headStart(names)`.

### Learnings
1. When every player places the same public digit, showing which box is filled reveals the placement. Secrecy needs the whole row covered, not just the digit hidden. Assert it on the DOM (classes, text, aria) after every tap.
2. A grid item that spans several rows stretches those rows and opens gaps in the other column. Add a trailing `1fr` row and let the spanning item end there.
3. In pass-the-iPad tests, "the keypad has gone" does not prove an entry was accepted when the next player gets the same keypad. Check that the banner's name changed.

---

## R6 fix, slice S5, part C: Pig and Take-Away

Files edited: `games/pig.js`, `games/takeaway.js` only. Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-work/C/`
(pig.js, ta.js, stall.js, plus logs). Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-shots/C/`.

Suite: `TD_ONLY=pig,takeaway node .dev/test-all.js` ALL PASSED in Chromium and in WebKit (`TD_BROWSER=webkit`).
Play-throughs with real touch taps, no console errors in any run: Pig at 820×1180 WebKit with the guided turn, 1180×820
Chromium and WebKit (two dice, panel on), 390×844 Chromium, reduced motion at 820×1180. Take-Away: Matchsticks 820×1180
WebKit and 1180×820, Race 1180×820 with the guided turn plus the full trick and stars, Race 390×844, Nim vs iPad Expert
390×844 WebKit, Matchsticks 3 players with reduced motion. Take back was tested in every Take-Away run. Resume and the
stalled-tween end card were tested in stall.js.

### Pig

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

### Take-Away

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

### Counts
11 review items. All 7 Confusing and Polish items are fixed and all 4 Delight ideas (Pig 3 and 4, TA 4 and 5) are done.
None was skipped, and none needs a shared change: the four below are clean-ups for code I worked around in the game files.
Also done: 2 end-card fallbacks, 2 debrief filters, and the Take back race found during testing.

### Shared changes (for the coordinator; worked around locally)
1. `TD.gameOver`: accept debrief entries `{ q, when(settings) }` and an `opts.settings` object, then filter before the
   shuffle. Pig and Take-Away now build `opts.questions` themselves (own filtered questions shuffled, then
   `TD.shuffle(TD.DEBRIEF)`). That keeps the registry `debrief` as plain strings for the suite.
2. `TD.playerSetup`: an `opts.defaultCount`. Take-Away seeds `td:count:takeaway = 2` when it is unset.
3. `TD.plural(n, word)`: Take-Away has a local `plural`.
4. End card emoji (cross-app 4): Take-Away vs the iPad still shows 🎉 when the iPad wins; this needs `opts.emoji` in `TD.gameOver`.

### Learnings
- Buttons that get rebuilt on every repaint lose taps that land while an animation finishes (seen in WebKit, where GSAP
  runs slower). Make tool buttons once and update `disabled` and text in place.
- To test the end-card fallback, freeze the animations (`gsap.globalTimeline.pause()`) and time from pointerdown to
  the card with in-page `performance.now()`. Wall-clock timing in headless WebKit adds 1–2 s of driver latency.
- For a landscape side panel, use `position: sticky` under the header with `max-height: calc(100dvh - header - margins)`
  and its own scroll. The left column then never moves, whatever the panel holds.

---

## R6 fix, slice S5, coordinator part: Grid Hunt, Number Line

### Grid Hunt (games/gridhunt.js)

| Obs | Result | Proof |
|---|---|---|
| Grid Hunt 1 (hider question in iPad mode) | Fixed. The game passes `questions` to TD.gameOver, and "Hiders: …" is dropped unless `G.mode === 'player'`. | gh.js iPad mode end cards: no Hiders question (gh4.log, gh1.log). Player mode keeps it (gh2.log). |
| Grid Hunt 2 (goal wording; card covers clue line) | Wording fixed: "Dig on the hidden treasure before anyone else. When a player hides it, hide it well, then find the other treasures in few digs." Card placement **needs a shared change** (cross-app 2). | rules `p.goal` |
| Grid Hunt 3 (compass over (9,9)–(10,10); found bag clipped) | Fixed. The compass is now small, in the bottom-left frame margin, clear of grid points and labels at all sizes. Near the top edge the found bag sits below its cross. | fix-S5-shots/me/ghrect-ipad.png, gh-phone-webkit-player-Shakti-found7.png |
| Grid Hunt 4 (handicap only in rule book) | Fixed. Setup has "Head start: Nobody / name / name"; the buttons update as names are typed. The chosen player digs twice before anyone else on every treasure they don't hide. The banner reads "Shakti: head start, dig 1 of 2"; the guide says she digs again; the end card, summary and rule book name it. Saved by name in `G.headFor`, and old saves load without it. | gh.js banners log; resume.js (resume with head start; old save without `headFor`/`log`) |
| Grid Hunt 5 (iPad portrait 45 px too tall) | Fixed. In portrait the map is `calc(100dvh - 504px)` (676 px), and the guesses list folds behind "▸ Show guesses (n)" at the end of the treasures row (the map already labels every guess). Overflow went from 193 px to 0 with 4 guesses. | ghrect.js: `scroll 0`; ghrect-ipad.png |
| Grid Hunt 6 (Delight: clues meet at treasure) | Done. On a find, every guess's diamond or circle is redrawn whatever the Diamonds setting. They land one by one, a pill reads "Every clue meets here" (larger on phones), and the clue line says it too. | gh-ipad-chromium-ipad-Shakti-found4.png |
| End-card timing | Fixed. `setTimeout(end, 2200)` races the find animation; an `ended` flag plus the game token make the card show once. | Chromium about 1.2–2.2 s; WebKit (half-speed GSAP) about 2.7–3.1 s including test polling slack |
| Tie title | "A tie: Shakti, Appa and Amma" via a local name-list join | — |

Lens (First 30 s / Intuitive / Delight / Two-sided / Visual craft / Consistency / Thinking): 8/8/7/7/7/7/9 → 8/8/8/8/8/7/9.

### Number Line (games/numberline.js)

| Obs | Result | Proof |
|---|---|---|
| Number Line 1 (negative-numbers question on Medium) | Fixed. The game passes `questions`; the negatives question is used only on Advanced. | nl-phone.log (Medium end card) |
| Number Line 2 (landscape: Next round below fold) | Fixed. On a landscape iPad the results sit in a left column with the help line. The "ways" box and Next round / Final scores sit in the right column. The tag and ruler are slightly smaller there. | nl.js land, 2 × 4 rounds: button bottom −65 to −92 px inside the viewport. One earlier run before the last trim was +15 px. |
| Number Line 3 (Delight: equal parts for fractions) | Done. For fraction and mixed numbers (at most 40 parts), dashed dividers split each whole into d parts. The parts from 0 to the number are shaded gold and appear one by one, so they can be counted. A line explains it: "3/4: split the line into 4 equal parts and count 3 from 0." Negatives count back from 0. | nl-land-chromium-skip-Advanced-reveal2.png (1/4 on −1 to 1); nlunit.js outputs |
| Number Line 4 ("≈ 166.7%" on 0–2) | Fixed. Percent forms show only on 0–1 rulers or when the number was a percent. On the 0–2 ruler fractions add "1 2/3 is 5/6 of the way along this line." | nlunit.js: `1 2/3 = 5/3 ≈ 1.667 \| 1 2/3 is 5/6 of the way along this line.` |
| Number Line 5 (marks always decimals) | Fixed. Marks use the number's form: percents as "about 71%", and fractions as "about 0.49 (near 2/4)", using the target's own bottom number. | nl.js reveal logs |
| Number Line 6 (hollow circle on tag) | Fixed. The ring is removed and the padding made even. | reveal shots |
| End card | Not applicable: `over()` calls TD.gameOver directly, with no tween before it. | — |

Lens: 8/8/7/8/8/8/8 → 8/8/8/8/8/8/9.

Tests (my two games): `TD_ONLY=gridhunt,numberline` ALL PASSED in Chromium and in WebKit. I played full games with real touch taps at iPad portrait (Chromium and WebKit), landscape and phone (Chromium and WebKit), plus reduced motion (Grid Hunt). The resume tests (resume.js) included old saves. No console errors. Neither game has Take back.

Shared changes from these two games: cross-app 2 (goal card placement), cross-app 3 (`when(settings)` for debrief, done locally here), cross-app 11 (name-list join, done locally here), cross-app 12 (`TD.headStart(names)`; Grid Hunt copies Number Line's live-name pattern).
