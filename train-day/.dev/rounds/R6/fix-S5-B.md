# R6 fix, slice S5, fork B: Target Number, Maths Showdown, Digit Dash

Files edited: `games/target.js`, `games/showdown.js`, `games/digitdash.js` only.
Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-work/B/` (tg-b.js, sd-b.js, dd-b.js, dd-undo.js, logs).
Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S5-shots/B/`.
Suite: `TD_ONLY=target,showdown,digitdash node .dev/test-all.js` prints ALL PASSED in Chromium and in WebKit (`suite-chromium.log`, `suite-webkit.log`), with no warnings.
Play-throughs with real touch taps: 820×1180 (Chromium and WebKit, guided and skipped), 1180×820 (Chromium, one run with reduced motion), 390×844 (Chromium and WebKit). Every run ends on the end card with zero console errors.

Counts: **21 fixed, 0 skipped, 1 needs a shared change** (Digit Dash 6). Four further fixes are in-game versions of cross-app items (3, 6, 11, 12); the platform versions are listed below.

## Target Number: 7/8/6/8/7/7/9 → 8/8/8/8/8/8/9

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

## Maths Showdown: 8/8/6/7/7/8/8 → 8/8/7/7/8/8/9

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

## Digit Dash: 8/8/7/7/8/7/9 → 8/8/8/8/8/8/9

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

## Shared changes for the coordinator
1. **Digit Dash 6 / cross-app 2:** app.js `goalHint(g, root)` should skip the card when the game shows its own goal panel: `if (root.querySelector('.dd-goal, .ff-goal, [data-own-goal]')) return;` before showing.
2. **Cross-app 3:** core.js `TD.gameOver` could accept debrief entries `{ q, when(settings) }`. Showdown does this filtering itself for now.
3. **Cross-app 11:** `TD.names.join(list)`. Target, Showdown and Digit Dash each join names locally.
4. **Cross-app 6:** pick one place for "👀 Show me how". Target and Digit Dash now put it under the setup card. Showdown still has it on its levels screen, because Start lives there. Number Line and Grid Hunt (other forks) still have it inside the card.
5. **Cross-app 12:** Target and Digit Dash now use Number Line's live-name head-start buttons. That pattern is a good base for a shared `TD.headStart(names)`.

## Learnings
1. When every player places the same public digit, showing which box is filled reveals the placement. Secrecy needs the whole row covered, not just the digit hidden. Assert it on the DOM (classes, text, aria) after every tap.
2. A grid item that spans several rows stretches those rows and opens gaps in the other column. Add a trailing `1fr` row and let the spanning item end there.
3. In pass-the-iPad tests, "the keypad has gone" does not prove an entry was accepted when the next player gets the same keypad. Check that the banner's name changed.
