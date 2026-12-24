# R6 phase B, slice S2: fix report

Games: chess, checkers, reversi, go, hex, dropfour, fiveinrow, bigttt, cubettt.
Files edited: only `games/<id>.js` for these nine games. No shared file, no build, no commit.
Work folder: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-S2-work/` (scripts `ch1.js`, `pg.js`, `go1.js`,
`bt1.js`, `eat.js`; screenshots in `shots/`, written below as `shots/<file>`).

## Test runs

- Suite `TD_ONLY=<9 ids> node .dev/test-all.js`, final run after all edits: ALL PASSED in Chromium
  (`suite-chromium3.log`) and in WebKit (`suite-webkit3.log`), including the new "touch tap reached the piece" check
  for chess and checkers. A middle run (`suite-*2.log`) failed that new check for chess; HEAD's chess.js failed it the
  same way, and the fix is the chess row "touch tap" below.
- Full games played to the end in WebKit at 820×1180 (`pg-wk.log`), with Take back at move 6, reload and Continue at
  move 10, end card, Done, Play again: cubettt, dropfour, hex, reversi, go, fiveinrow. Bigttt and checkers ran out of the
  400 s budget under load before the end (both pass the suite to the end; bigttt end in `pg-phone.log`).
- Other sizes: chess phone turn view (`turnphone.log`), chess landscape face Double-ended mate with reduced motion
  (`landmate.log`), cubettt landscape full game, bigttt/cubettt/dropfour phone, hex phone guide, checkers phone and go
  phone with reduced motion (`pg-phone.log`), bigttt iPad with reduced motion.
- Targeted scripts: `ch1.js` (chess setup, check, castle, mate, promo, teach, pawns, race), `go1.js` (Go full game face
  to face: far Pass, both Done marking), `bt1.js` (bigttt guide with a wrong tap inside the lit area), `eat.js` (quick
  retap after a wrong tap, chess and reversi).

## Observation table

### Chess
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | Setup seat line the same for every view | Fixed: one line per view (face, turn, one side) | `shots/setup-face-topdown-setup-ipad-wk.png` |
| 2 | Setup 1530 px tall, Start below the fold | Fixed: two columns at ≥760 px, legend is one row of six pieces, sticky Start; the resume card shows alone | same shot, scroll 0 |
| 3 | Face to face scrolls 58 px (move list) | Fixed: layout subtracts the collapsed move list | `ch1.js check` face iPad: scroll 0 |
| 4 | Landscape side panels 200 px, labels wrap | Fixed: panels `minmax(230px,1fr)`, aid buttons nowrap | `landmate.log`, scroll 0 |
| 5 | Turn view: Take back offered to the wrong player | Fixed: "<mover>, take back your last move? <other> says yes." | `ch1.js` turn runs |
| 6 | Top-down pieces hard to tell apart | Fixed: pawn small disc, bishop teardrop with slash, king disc with big cross; three outlines differ | `shots/race-end-face-topdown-race-ipad-wk.png` |
| 7 | Double-ended halves small, low contrast | Fixed: larger halves (scale .56), near-white / near-black figures on a rounded tile | `ch1.js double check` (Chromium) |
| 8 | Rule book does not describe Top-down pieces | Fixed: "How each piece moves" shows an icon and the style's own names | rules panel |
| 9 | Style buttons wrap | Fixed: equal-width column buttons | setup shot |
| 10 | Check not visible in Top-down | Fixed: red square outline over the king and a red line from each checking piece, every style | `shots/check-turn-classic-check-phone.png` |
| 11 | In check, nothing shows which pieces help | Fixed: teal rings on pieces that can help (Dots on); "Check! Appa, tap a ringed piece that can save your king." | same shot |
| 12 | Castling dot looks like any move | Fixed: small rook marker in the castling square's corner; message says the rook jumps | `ch1.js castle` |
| 13 | Move dots faint | Fixed: dots r18 #123540 with a cream stroke; capture rings with a cream outer ring; drag marks 6 px | shots |
| 14 | Promotion: bottom panel still says "tap where your pawn goes" | Fixed: "<name>, pick what your pawn becomes." until the pick or Cancel | `ch1.js promo` |
| 15 | Drag: piece the same size under the finger | Fixed in part: `liftScale: 1.25`, thicker legal marks. Finger offset needs a shared change (S2) | code |
| 16 | Guide bubble covers e3 at step 2 | Shared, now resolved: TD.guide places the bubble below the board; e3 stays visible | `shots/pg-guide1-chess-ipad-wk.png` |
| 17 | Guide moves on after a tap that did nothing (WebKit) | Fixed: every board step has `until` on the game state | suite, `ch1.js` |
| 18 | Pawn battle goal card says checkmate | Fixed: `TD.setGoal` in play() per mode, plus the rules' goal paragraph follows the mode | `ch1.js pawns` |
| 19 | Pawn battle winner turns into a queen | Fixed: no promotion swap in Pawn battle; Q drawn as a pawn; "=Q" removed from the move list | `shots/race-end-face-topdown-race-ipad-wk.png` (pawn on b8) |
| 20 | Delight: checkmate does not show why | Done: red ✕ on every king square that is blocked or attacked, line from the attacker, card at 2.4 s | `ch1.js mate` |
| 21 | Teaching Show me unclear | Fixed: dashed ring on the attacker and a dashed line; "Appa's bishop on c8 could take your queen on g4 for free. Still move?" | `shots/teach-showme-…png` |
| 22 | Head start means the opposite of other games | Fixed: "Head start for [name]" = the named (newer) player gets help; old `slot` saves migrated to `forSlot` | setup |
| 23 | Resume card above the full form | Fixed: card alone (Continue / New game) | `ch1.js` |
| 24 | Delight: two-sided end | Fixed in part: Play again and Change players in both panels. The end card itself is shared (S4) | `landmate.log` panels |
| WebKit #14 | 700 ms click-ignore window | Fixed: flag set on pointerup, cleared by the next pointerdown, plus a same-spot rule for a click arriving within 1 s | `eat.js` |
| suite | New suite check: a touch tap on a piece must arrive as a click | Fixed: the pointerup tap now runs when its click arrives (at most 90 ms later), so the repaint no longer removes the tapped piece before the browser sends the click; the next pointerdown runs a pending tap first | `suite-chromium3.log`, `suite-webkit3.log`; `ch1.js` check/castle/promo/teach/race and the guide rerun in WebKit after the change |
| extra | Retap during a shake was swallowed | Fixed: only a moving piece blocks a tap; a shake or glow is finished and the tap counts | `eat.js` chess at 120/250 ms now selects |

### Checkers
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | Far crown upside down | Not reproduced: the top seat's crowns are already turned 180° in the review's own shot | `S2-work/shots/pg-after-done-checkers-ipad-wk.png` |
| 2 | Head start meaning reversed | Fixed: "Head start for [name]"; old saves migrated | setup |
| 3 | Offer card covers the far panel | Shared (S1) | |
| 4 | "11 steps played" | Fixed: counts moves, not hops ("N moves played") | `pg-wk.log` resume line |
| 5 | Far panel empty at the end, Play again for one seat | Fixed: Play again and Change players in both panels | shots |
| 6 | Face page scrolls 10 px | Fixed: layout bottom margin 18 → 30 | `pg-phone.log` / suite |
| 7 | Delight: must-jump arrows | Done: faint dashed arrows from each ringed piece over the piece it takes (Dots on) | shots |
| 8 | Phone not checked | Checked: full game at 390×844 | `pg-phone.log` |

### Reversi
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | Quick tap after a wrong tap swallowed | Fixed: taps are ignored only while discs flip; a shake is finished and the tap counts | `eat.js`: moved at 120, 250, 450 ms (WebKit and Chromium) |
| 2 | Far Take back before any move | Fixed: far Take back only after the far player's own move | `shots/pg-mid-reversi-ipad-wk.png` |
| 3 | Only a thin line is turned | Fixed: far line has two rows: text, then Take back, the far player's own ✓ Dots and Count flips, and their disc count | same shot |
| 4 | Star points look like dots | Fixed: star points removed | same shot |
| 5 | "Menu" | Fixed: "New game" with a confirm | same shot |
| 6 | Take back patterns | Shared (cross-app #7) | |
| 7 | Delight: corner glint | Done: gold glint 0.4 s and "Corner! A corner disc can never be flipped." | code, suite |
| coord. | "Off/None" for a per-player option | Fixed: Head start for [Nobody][names] (old `corners` saves load as Nobody) | setup |

### Go
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | Far player has no Pass / Done marking (Blocks) | Fixed: far Pass on their turn in a full game; "Done marking" in both lines; both must agree; status names who is awaited | `go1.js`, `shots/go-full-mark1-go-full-ipad-wk.png` |
| 2 | Capture Go Pass bright and first | Fixed: quiet ghost Pass at the end of the row | shots |
| 3 | Capture Go debrief questions | Fixed: own three questions (atari first, could it run, where) | `pg-wk.log` card |
| 4 | End scrolls 37 px | Fixed: shorter end line; face board reserve 430 → 446 px | `pg-wk.log` 37 → 15 px; after the reserve change 0 px (`pg.js go chromium ipad tag=e`) |
| 5 | Phone: two button rows | Skipped: every button in the row is needed (Show me, Take back, the check toggle, New game) and the board still fits; moving the toggle into a menu hides a per-player aid | `pg-phone.log` |
| 6 | "Atari check" term | Fixed: "✓ One-liberty check for X" | shots |
| 7 | Delight: liberties | Done: after a stone, its group's liberties show as dots for 1.1 s (aid on) | code, suite |
| mode | Goal card per mode | Fixed: `TD.setGoal` with the Capture Go or full-game goal | code |

### Hex
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | Offer card over the turn banner | Shared (S1) | |
| 2 | Board 450 px wide | Fixed: the board sizes to the height left under its top edge; the tall board is height-bound, so it grows to the controls (about 5 to 10%, not 25%) | `shots/pg-mid-hex-ipad-wk.png` |
| 3 | Phone guide says "Tap the glowing cell" | Fixed: "Tap the glowing cell twice: once to aim, once to place." when two-tap is on | `pg.js hex phone guide=take` |
| 4 | Face to face edges not obvious | Fixed: ⇄ / ⇅ after "join the left and right" / "top and bottom" in each line | `pg-wk.log` |
| 5 | Delight: loser's shortest path | Done, with a change: after a win the loser has no path at all (Hex has no draws), so the path is computed on the board before the winning stone. "Before the last stone, Appa was 2 stones from joining (dashed line)." | `shots/pg-after-done-hexb-ipad.png` |

### Drop Four
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | 3 players: whose turn is next | Fixed: turn-order strip (● Shakti → ● Appa → ● Amma, current name bold) | `shots/pg-mid-dropfour-ipad-wk.png` |
| 2 | Offer card over the banner | Shared (S1) | |
| 3 | Take back above Play again after the win | Fixed: the row is empty after the game; Play again sits under the board | `shots/pg-after-done-dropfour-ipad-wk.png` |
| 4 | Empty band above the columns | Fixed in part: TOP 70 → 54; the band now holds only the column arrows | same shots |
| 5 | Delight: near-miss pulse | Done: three in a line with an open end pulse once (Show moves on) | code, suite |
| aid | "Show moves for X: on" | Fixed: "✓ Show moves for X"; New game moved out of the play row | shot |

### Five in a Row
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | 3-player guide skips Amma | Fixed: steps built from the live player list; ends "Your go, Shakti." | `pg.js fiveinrow guide=take` log (5 steps, Amma guided) |
| 2 | "longest 2" vs a threat | Fixed: card label "best line" counts a line with one gap | shots |
| 3 | Show me bright and first | Fixed: ghost button after the question | shots |
| 4 | Blurb says five | Fixed: "Take turns placing stones. Make a straight line of four or five first, as you choose." | registry |
| 5 | Delight: Two threats | Done: "Two threats!" tag over the stone for 1.8 s when the next player's threat check is on | code, suite |

### Big Tic-Tac-Toe
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | Guide step 2 dims the dashed board | Fixed with the new `also`. Because `also` widens the tappable hole, other squares are ignored during that step (sound and a shake on the right square) | `bt1.js`: wrong tap left 0 moves, guide finished |
| 2 | Phone cells 38 px | Fixed in part: gaps 4 px, padding 4 px; cells stay near 38 px because the width is the limit. Look first (two taps) covers mis-taps | `shots/pg-move1-bigttt-phone.png` |
| 3 | Phone title cut | Shared; now shows in full after the coordinator's header change | same shot |
| 4 | End scrolls 39 px | Fixed: the control row is empty after the game | suite, `pg-phone.log` |
| 5 | Resume wording | Fixed: Continue / New game, card alone | `pg-wk.log` |
| 6 | Delight: small board won | Done: "Appa won the top-right board: Appa leads 2-1." (or "1 board each", or "is a tie") before the next instruction | code |
| coord. | "Off/None" option | Fixed: Head start for [Nobody][names]; "✓ Look first for X" | setup |

### Cube Tic-Tac-Toe
| # | Observation | Result | Proof |
|---|---|---|---|
| 1 | 2×2 layers hide lines through layers | Fixed: landscape shows the four layers in one row whenever they stay large; on the iPad portrait the 2×2 stays (one column would make 4 boards of about 230 px plus labels, taller than the screen) and a column guide outlines the same spot in all four layers: the last mark's spot always, and any cell held for 0.4 s | `shots/pg-mid-cubettt-land.png`, `shots/pg-after-done-cubettt-ipad-wk.png` |
| 2 | Small dots look like marks | Fixed: hollow rings plus a legend line "○ cells on the most lines · ⬚ same spot in every layer (hold a cell to see)" | same shots |
| 3 | End scrolls 71 px | Fixed: control row and far Take back hidden after the win | `pg-wk.log` scroll 1 px |
| 4 | New game beside Take back | Fixed: New game removed from the play row (header back + the resume card offer it); rules say so | shots |
| 5 | Delight: winning line cube | Done: small isometric cube with the winning line beside the end status | `shots/pg-after-done-cubettt-ipad-wk.png` |
| aid | "Line helper for X: on" | Fixed: "✓ Line helper for X" | shot |

### Cross-app items touching S2 games
| # | Item | Result |
|---|---|---|
| 1 | Offer card over banner / far panel | Shared |
| 2 | Face-to-face end card | Shared; S2 games give Play again to both seats where a far panel exists (chess, checkers) |
| 3 | Goal card per mode | Fixed via `TD.setGoal`: chess, go, reversi (Most / Fewest discs) |
| 4 | Head start meaning | Fixed in all nine: "Head start for [name]" = that player gets help |
| 5 | Guide advances on a no-op tap | Fixed: `until` on board steps (chess, checkers) |
| 6 | Dim layer hides the referenced element | Fixed with `also` (bigttt) |
| 7 | Take back patterns | Shared decision; S2 now hides Take back after the game in dropfour, cubettt, bigttt |
| 8 | Resume wording | Fixed in all nine: "A game is still going" + Continue / New game, card alone |
| 9 | Aid toggle format | Fixed in all nine: "✓ <Aid> for <name>" |
| 10 | Menu vs New game | Fixed: "New game" everywhere in S2 |
| 11 | Far numbers | Fixed for reversi (far disc count); others keep the status text in the far line |
| 12 | Phone header | Shared (now fine in bigttt) |
| 13 | End scroll check in the suite | Shared |
| 14 | WebKit click timing | Fixed in chess |

## Counts

- Fixed (fully or the game-side part): 77
- Skipped with reason: 1 (Go phone row)
- Not reproduced: 1 (checkers crown)
- Needs or needed a shared change: 9 (listed below; 4 already landed: setGoal, guide `also`, guide placement, phone header)

## Shared changes for the coordinator

1. **TD.guide `also` widens the tappable hole.** Taps anywhere in the union rect of target + also reach the game. Fix in
   core.js: in the layer's capture-phase pointerdown/click, when the event is inside the hole but in none of `curEls`,
   `preventDefault()` and `stopPropagation()`. Bigttt works around it with its own guard.
2. **td-fx drag finger offset.** While dragging on touch, draw the lifted piece about 28 px toward the far edge (up for
   the near seat, down for a 180° seat) so the finger does not hide it. Chess already passes `liftScale: 1.25`.
3. **Goal card icon in the game's style.** Let `TD.setGoal(text, { icon: svgString })` carry a picture so chess can
   show the chosen piece style.
4. **Face-to-face end card in two halves** (cross-app #2): top half turned 180° with the title and question 1, bottom
   half upright with the tally, question 2, Done and Look at the board first.
5. **Offer card placement** (cross-app #1), if not already done: never over `.turn` or a turned panel.
6. **Take back pattern** (cross-app #7): pick one (two taps for the mover, a one-line note to the other).
7. **Suite end-scroll check** (cross-app #13): after `TD.gameOver` and Done at 820×1180, `scrollHeight - innerHeight <= 0`.
8. HANDOVER.md for train-day was not updated (game files only, per R5-COMMON); please add this round's S2 summary.

## Lens scores, before → after

Lenses: First 30 s / Intuitive / Delight / Two-sided / Craft / Consistency / Thinking.
- Chess: 7/8/7/8/8/6/8 → 8/8/8/9/8/8/8
- Checkers: 8/9/8/7/8/6/8 → 8/9/8/8/8/8/8
- Reversi: 8/7/8/6/8/7/8 → 8/8/8/8/8/8/8
- Go: 8/8/7/5/8/7/9 → 8/8/8/8/8/8/9
- Hex: 7/8/8/7/7/8/8 → 7/8/9/8/8/8/9 (First 30 s waits on the shared offer-card placement)
- Drop Four: 9/9/8/n.a./8/7/8 → 9/9/8/n.a./8/8/8
- Five in a Row: 8/8/7/n.a./8/7/8 → 8/8/8/n.a./8/8/8
- Big Tic-Tac-Toe: 9/9/8/7/8/8/9 → 9/9/8/7/8/9/9
- Cube Tic-Tac-Toe: 8/7/7/7/8/7/8 → 8/8/8/7/8/8/8

## Learnings

- Hex has no draws, so once a chain joins, the loser has no open path. A "how close was the loser" picture must use the
  board from before the winning stone.
- Gating taps on `TD.fx.busy()` swallows a quick retry after a shake. Block taps only while pieces move; finish other
  effects with `fx.skip()` and let the tap count (reversi, chess).
- WebKit can deliver a synthetic click after the next pointerdown on a loaded machine. A flag cleared by pointerdown
  is not enough on its own; also ignore a click at the same spot as a tap handled within the last second.
- A guide step's `also` makes a larger hole, so any game using it must ignore taps outside the target during that step.
- Lowering a guide or end screen to "fits one screen" often needs only hiding the play-row controls after the game.
- A game that handles a tap at pointerup and repaints the board removes the node the browser's click is aimed at, so
  the click never arrives. Running the tap when its click arrives (with a short fallback timer) keeps both paths.
- `TD.guide` targets are looked up on every placement, so a target function with a side effect must check the game
  state (bigttt checks the move count) or it re-arms after the step has passed.
