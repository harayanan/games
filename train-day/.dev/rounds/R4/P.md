# Round 4, reviewer P (platform): core.js, app.js, style.css, .dev/test-all.js

Lens: apply the two-player tablet patterns (research sections 0, A, B) at the platform level, without game changes.
All TD APIs and class names are unchanged; new things are optional additions.

## Scores (platform pieces, before → after)

| Piece | Before | After | Note |
|---|---|---|---|
| Home page (find and start a game) | 6 | 8 | Picture tiles, plan folded, filters and jumps in one row on a phone |
| Start-of-game goal (research B1) | 2 | 8 | None before; now a one-line goal card on every game's first play screen |
| Win tally between rounds (0.4) | 0 | 7 | Built and tested; shows only in games that pass `winner` (none yet) |
| Plan for 7 hours | 7 | 8 | Uses 6 of the new games; meals, screen-free hour and coach rotation kept |
| Same chrome in every game (0.6) | 8 | 8 | Already consistent: checked all 60 games at 820×1180 and 1180×820 |
| Rule book with 60 games | 7 | 8 | Games missing from GROUPS no longer drop out; contents chips are 40 px tall |
| TD.guide robustness | 6 | 8.5 | Four bugs fixed, bubble placement, Skip in the bubble, guideCancel |
| Test suite | 7 | 8 | Checks sections, shared helpers, goal hint, tally and guide cleanup; warns on missing `p.goal`/`p.win` |

## What changed

### 1. Start-of-game goal hint (app.js `goalHint`, style.css `.td-hint`)
- The goal text comes from the first `p.goal` in the rules. If there is none, it uses the paragraph under `<h3>Goal</h3>`, and then the blurb. All 60 games currently produce a goal sentence.
- **When it shows**: when the first screen at mount leaves the page. For 50 games that screen is `.setup`; for the creative games it is their own start card. A redraw of the same setup or start card (same class) does not count as leaving. Games whose next screen reuses their start card's class get no hint; their own start card already explains the game. The hint appears 700 ms after that screen leaves. It waits while a pass cover, rules drawer, game-over card, "Show me how" card or a game's own full-screen overlay covers the middle of the screen. It is skipped for that game if a `TD.guide` runs, because the guide teaches the goal.
- **Touch**: the card has `pointer-events: none`. The first tap anywhere goes through to the game (it is never eaten) and also hides the card, through a capture-phase `pointerdown`. A key press also hides it. If an offer, guide or pass cover appears while the card is up, the card hides and tries again later.
- It shows once per game per app session (kept in memory only). It sits at z-index 70, below every other overlay. Changing page removes it.
- **Placement (after the coordinator's chess screenshot)**: the first version was centred with `translateX(-50%)`, and its rise animation overrode that, so the card drifted half off-screen. It also faded. Now:
  - The card appears and goes at once, with no animation, so it is never half-faded.
  - It is placed in pixels, in the largest free band above or below the board (found as the largest visible svg, canvas, table, board or grid element under the header). If no band fits, it goes in a side column beside the board (landscape), then a compact card (no picture, no "tap" line) in a band, then just under the header.
  - It is always clamped inside the screen and repositions on resize.
  - **Face to face**: detected by any visible element in the game turned 180°. Two copies show: the far one turned to face the far player (top band, or the left column in landscape) and the near one at the bottom (or the right column).
  - Checked chess, Oware and Pallanguzhi face to face, Hex and Dots at 820×1180, 1180×820 and 390×844. Every card is inside the screen, fully opaque, and covers no board squares or pits. On a phone in Oware, Pallanguzhi and Hex the far card is the compact one. In landscape chess, both copies sit in the side columns.
- Checked at all three sizes on Hex, Jotto (after its pass cover), Story Chain, Turtle Code and Oware. On Oware the "Show me how" offer was showing, so the hint correctly waited.

### 2. Today's tally (core.js `TD.gameOver`)
- New optional fields: `TD.gameOver({ ..., winner, players })`. `winner` is a player object or a name. `null` or an array of tied players adds nothing (a draw). `players` lists everyone, so players with no wins show as 0.
- When the `winner` key is present, the card shows a pill under the subtitle with each player's colour dot: "Today: ● Shakti 2 · ● Appa 0". The tally lives in memory per game id, so "Play again" keeps it and closing the app resets it. Nothing is stored.
- A second game-over call that replaces the card (undo, then win again) first takes back the win the first call counted. New helpers: `TD.tally(id)` and `TD.tallyText(id)`. Everything is documented in core.js.
- **No game passes `winner` yet.** Each game owner needs to add it (one line per `TD.gameOver` call).

### 3. Home page and plan (app.js, style.css)
- **Picture tiles**: each tile has a 104 px picture panel (84 px on a phone) with the game's icon at 3.6 rem. The panel is blue for games on the iPad and yellow for Play together, with the kind chip in its corner. Below it: name, blurb (clamped to 3 lines), skill chips, then players and time. The whole tile is one button with an aria-label. Grid columns: 4 at 1180, 3 at 820, 2 on a phone.
- **Kind label**: co-op games played on the iPad (Turtle Code, Tiny Town) now say "One team on the iPad" instead of "Pass the iPad".
- **Intro**: "60 games for two or three people on a long train ride. Tap a picture to play." The line explaining the two kinds is hidden on a phone. The "Not sure where to start?" line now links to the plan, which it opens and scrolls to.
- **Plan**: folded by default under a new key (`planOpen4`), with the summary "Games, meals and a screen-free hour", so the tiles start on the first screen. "How we play" moved below the tiles and now says "games on the iPad" instead of "board games".
- **Filters**: All 60 / Play together / On the iPad / Good for 3 / **10 min or less** (new; games whose longest time is ≤10 min, 17 games). "Good for 3" works for the new games ('1–3' and '2–3' match): 41 games. A stale stored filter falls back to All. On a phone the filters and section jumps each scroll sideways in one row.
- **New plan** (same frame: meals, the 3:00–4:00 screen-free hour, the quiet time, and the 0:55 coach rotation):
  - 0:00 Spotter
  - 0:15 Five-Letter Detective, as a team warm-up
  - 0:30 Story Chain or Treasure Island
  - 0:55 Pallanguzhi or Hex, with the coach rotation
  - 1:25 Turtle Code, with Shakti coding and a parent predicting where the turtle stops
  - 1:45 snack break
  - 2:05 Inventor
  - 2:40 Code Breaker or Name Place Animal Thing
  - lunch and the screen-free hour
  - 4:00 Mystery
  - quiet time
  - 5:30 Sea Battle
  - 6:00 Target or Pig
  - 6:20 Word Ladder (calm, Team, 3 then 4 letters)
  - 6:40 Sketch or Charades
  - 6:55 Talk
  - Removed from the plan: Good Guess, Robot Parent, Secret Rule.

### 4. Chrome and rule book
- **Header**: scanned all 60 games after Start at 820×1180 and 1180×820. Every game shows Back, title, 🧢, How to play and sound, and no fixed button sits within 20 px of the bottom edge.
- **Bottom cards**: the "Show me how" offer card now sits above the iPad home indicator (`calc(18px + env(safe-area-inset-bottom))`). The offer card and the folded game-over bar both move up when the coordinator's `.td-update` bar is showing.
- **Rule book**: games not listed in GROUPS now appear under "More" instead of dropping out. Contents chips are 40 px tall for touch. The table of contents scrolls correctly to games near the end (checked Turtle Code). The print preview runs to about 142 A4 pages, one game per page; I left that as it is.

### 5. Bugs fixed
- **Guide on leaving a game**: `route()` never removed a running `TD.guide` or a "Show me how" card. A card from one game stayed over the next game and could start the old game's guide there. Added `TD.guideCancel()`; route() calls it, together with stopping the goal hint. Cancelling resolves the guide's promise with `false` and does not mark the guide seen (as the coordinator asked).
- **TD.guide**:
  - A quick double tap on the target advanced two steps; now it advances one.
  - A target function that throws during a repaint stopped the position loop for good; it now counts as "not there yet".
  - Starting a second guide now cancels the first.
  - `offerGuide` replaces an existing offer card instead of stacking a second one.
  - Signatures are unchanged.
- **Coordinator's guide requests (done)**:
  - Bubble placement measures the filled bubble. It goes below the target if it fits, else above, else beside (right, then left), clamped inside the viewport and the safe-area insets (read from a hidden `env(safe-area-inset-*)` probe).
  - Skip now sits inside the bubble as a small underlined button next to the step counter (class `td-guide-skip` kept), so it never covers How to play.
  - Re-tested Dots (gap target), Showdown (keypad, Hint) and Grid Hunt (Dig here near the bottom) at 820×1180 and 390×844. On every step the bubble is inside the screen and never over the glowing target, and Skip is never over the header. Skip resolves false and marks the guide seen; a route change resolves false and leaves no layer.
  - Dots' and Showdown's own cleanup marks a foreign guide id as seen on unmount (they seem to click Skip). They could call `TD.guideCancel()` instead.
- **Second round of coordinator requests (done)**:
  - The offer card now sits at the top, under the header (`top: calc(74px + env(safe-area-inset-top))`), so word-game keyboards stay usable. Checked in Five-Letter Detective at 820×1180 and 390×844.
  - New step option `until: () => bool`. The step moves on only when it returns true, checked about 300 ms after each tap inside the target and every 250 ms. There is no Next button unless `next: true`. A non-function `until` (the string names Jotto, Five-Letter Detective, Word Builder and Word Ladder use with their hidden Next button and `guideEvent()`) is ignored, so their flow is unchanged. Tested both kinds.
  - New `TD.guiding(true/false)` flag, or `data-guided` on the game root. The goal card stays hidden while either is set, and also while the old hidden `<i class="td-guide" hidden>` marker is present. Only a visible TD.guide layer skips the goal card for good. While the card is up, a 400 ms check hides it if any of these appear. Route change clears `TD.guiding`.
  - The guide layer is now at z-index 110, above pass covers (100), sheets and the update bar (95). Route change calls `TD.guideCancel()`, which resolves the guide false, marks nothing seen and removes offer cards.
  - test-all's offline step now waits up to 90 s, reloads once and waits another 90 s before failing.
- **Offline pill**: if the first service-worker install took longer than 8 s, the pill said "Not saved for offline yet" and stopped checking for good. This happened today under test load: the install took about 14 s, and a slow line on a train would do the same. The pill now says "Saving for offline…" and keeps checking for about 3.5 minutes. This was also why the suite's offline check failed under load.

### 6. test-all.js
- **Fails if**:
  - any of TD.guide, offerGuide, guideSeen, guideCancel, gameOver, tally, tallyText, passTo or playerSetup is missing;
  - the home page lacks the sections Make and invent, Word games, Classics or Maths games;
  - any game falls into "More";
  - the tile count differs from the game count.
- **Warns** about games whose rules lack `p.goal` or `p.win`. There were 28 at the start of the round and 11 at the last full run: charades goodguess inventor mystery npat pitch robot secretrule sketch talk twenty. They use `<h3>Goal</h3><p>` without the class; the hint falls back correctly.
- **New block 3b "platform"**: runs in the full suite, or with `TD_ONLY=platform`. It checks that:
  - the goal hint is absent on setup, appears after Start with the right text, goes on the first tap, and does not show twice in a session;
  - the tally texts are right for: no winner, a winner, a replaced card, a name string, and a draw;
  - a guide and an offer card are removed when leaving a game.

## Tests
- `TD_ONLY=platform,hex`: platform block passed. The only failure was offline, under load from 4 parallel suites; the pill fix above addresses it.
- Full suite (no TD_ONLY; 60 games at 3 sizes, platform, rule book, offline, single file), run twice: **ALL PASSED** both times, exit 0. The second run took in the until/guiding/offer/z-index changes; the goal card placement change landed during its phone stage. There were 11 goal/win warnings at the end (charades goodguess inventor mystery npat pitch robot secretrule sketch talk twenty).
- After the placement change: `TD_ONLY=platform,chess,oware,hex,dots,fiveletters,jotto,tinytown,turtlecode` (result in the last line of this file).
- My own Playwright checks at 820×1180, 1180×820 and 390×844 (scripts in `R4/P-work/`) covered: home, the plan, the filters, the goal hint in 5 games, the tally card, the rule book contents, and the chrome scan of 60 games. No console errors from my files. `games/gridhunt.js` had a syntax error for a while during the run (another reviewer was editing it).

## For the coordinator
- Ask game owners to pass `winner: p` (and `players`) to `TD.gameOver` in 2-player games. Draws pass `winner: null`. Without it the tally never shows.
- Shared icons make tiles harder to tell apart:
  - 🕵️ is used by Mystery, Five-Letter Detective and Secret Codes;
  - 🎯 by Good Guess and Target Number;
  - 🔤 by Jotto and Name Place Animal Thing.
  - Hex's ⬡, Reversi's ○ and Morris's ○ are text glyphs that look thin on the picture tiles.
- The 11 games listed above could add `class="goal"` / `class="win"` to their existing paragraphs. This takes one minute per game and is safe.
- The plan's folded state uses a new key, so the family will see the plan folded once. The intro link "the plan for the day" opens it.
- Under load from parallel suites the full suite needs more than 10 minutes; use a 25-minute timeout.

## Learnings
1. An overlay that must not eat the first touch should use `pointer-events: none` plus a capture-phase `pointerdown` listener to hide it. Hiding it on its own pointerdown loses the click, because the element under the finger is gone before pointerup.
2. Detect "the play screen has appeared" by watching the setup or start element leave the DOM. Count a redraw of the same class as still being on setup. Before showing anything, check `elementFromPoint` at the centre of the screen, which catches every game's own full-screen overlay without knowing its class.
3. Any wait that "gives up" (service worker ready, guide targets) must retry, not stop for good. Slow first installs and parallel test load both exceed short timeouts.

## Final targeted run
`TD_ONLY=platform,chess,oware,hex,dots,fiveletters,jotto,tinytown,turtlecode`: **ALL PASSED**, exit 0, zero console errors.
