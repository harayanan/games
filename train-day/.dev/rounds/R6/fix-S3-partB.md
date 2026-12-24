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
