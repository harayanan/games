# Round 5 lens: motion and touch (show results on the board, not on another screen)

The parent asked to "use animation without needing to show another screen" and for a stack that makes the games
"beautiful and intuitive, with options for interactions that make the games more enjoyable". The toolkit is now
wired into the app: read the API note at the top of `td-fx.js` and the demo
`/tmp/claude-0/s/296458626550/scratchpad/fx-demo/index.html` (tests: `/tmp/claude-0/s/296458626550/scratchpad/fx-test/test.js`).
Globals: `gsap` (+ Flip, MotionPathPlugin, Draggable, InertiaPlugin), `TD.fx.*`, `TD.icon(name)`, `TD.sound(name)`.
Font is Nunito. Sound starts off (quiet carriage); TD.sound respects the header toggle.

## What to do in each of your games
1. **Every move is seen.** When a piece/seed/stone/tile/letter changes place, it travels there (TD.fx.move /
   TD.fx.arc), 200–600 ms. Repainting games: take `TD.fx.where(old)` before repaint, then
   `TD.fx.move(newEl, null, { from })`. Mancala: seeds hop pit to pit (TD.fx.arc with a token, ~90 ms per seed, total
   budget ≤ 2.5 s; a "Skip" tap or the next tap finishes it with TD.fx.skip()). Captures fly to the captured tray or
   fade off (TD.fx.capture). Placing pops in (TD.fx.land).
2. **Results appear in place, not in an interstitial**, wherever no secret must be hidden: a hit/score/right answer
   shows on the board where it happened (TD.fx.pop, TD.fx.count for numbers, a short line beside it). Keep pass covers
   only where a secret needs hiding. Remove any full-screen "result" step that exists only to show a result.
3. **Drag where it helps** (board games with pieces that move, tiles/letters from a tray): TD.fx.drag with legal
   targets glowing while dragging; illegal drop glides back with TD.fx.shake and a one-line reason. Tap-tap must keep
   working. Multi-touch on face-to-face halves. Not for games where taps are the whole interaction (word keyboards).
4. **Not allowed = gentle shake + reason** (TD.fx.shake on the piece/key + the existing reason line).
5. **Wins are seen on the board first**: TD.fx.glowLine on the winning line/chain/pits, TD.fx.burst in the winner's
   colour, then TD.gameOver after ~900 ms. Pass `winner` (the player object; null for a draw) and `players` to
   TD.gameOver so the new "Today:" tally shows.
6. **Sounds**: add TD.sound calls at the natural moments (place, slide, capture, splash, chime on win, nope on not
   allowed). They're silent unless the family turns sound on.
7. **Take back** plays the move in reverse where cheap (or instantly; never leave a half-animated state). Every
   animation must be finished or skipped before state is saved or the next input is accepted: use TD.fx.busy() /
   await the Promise; never let a fast tap act on a stale board.
8. **Reduced motion**: everything must still work and show end states instantly (TD.fx does this; check yours).
9. **Calm**: no flashing, no constant motion when idle, nothing over ~0.9 s except mancala sowing (≤ 2.5 s with skip).
   One effect per event, not three.

## Tests (each game)
Play every game to the end at 820×1180, 1180×820, 390×844 with real taps; also with `reducedMotion: 'reduce'`
(Playwright context option); drag tests where you added drag (mouse + touch, and on a 180°-turned half if the game
has face to face); a fast double-tap during an animation must not corrupt the game; Take back during/after an
animation; resume from a save made mid-game; zero console errors. Look at screenshots, including mid-animation
frames for 2–3 key moments. The suite `TD_ONLY=<your ids> node .dev/test-all.js` must print ALL PASSED.

Scores: same six (Thinking/Together/Clarity/Craft/Correctness/Calm) plus a seventh, **Delight** (does a move feel
good to make and watch?), before → after.
