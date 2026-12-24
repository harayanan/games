# Round 6 review, slice S2: chess and the eight other two-player boards

Reviewer: S2. Games: chess (in depth), checkers, reversi, go, hex, dropfour, fiveinrow, bigttt, cubettt.
Screenshots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S2-work/shots/` (written below as `shots/<file>`).
Scripts: same folder's parent (`c1.js` to `c4.js`, `pg.js`, `eat.js`, `tally.js`).
Engines and sizes:
- WebKit at 820×1180 (iPad portrait, flat face to face) for every game.
- Chromium at 1180×820 for chess, dropfour, fiveinrow, cubettt and checkers.
- Chromium at 390×844 for chess, go, hex and bigttt.
- Every game was played to the end at least once, with Take back, leave-and-resume and Play again.

The machine ran at a load average of 40 to 48 during the review. Screenshots that should catch a frame mid-animation often caught the end state instead, so I judged motion partly from the code.

## 1. Slice summary

The nine boards are correct, calm and mostly self-explanatory. Eight games reached a clean end; reversi got to 58 of 60 discs. There were no console errors, and every resume worked.

Chess is the strongest game in the slice:
- Face to face works.
- Top-down pieces pass a squint test from the far side.
- Drag, castling, promotion, the teaching question and Pawn battle all behave.

The weak spots are in how the boards *explain themselves at key moments*:
- Check is nearly invisible under a top-down king.
- The goal card tells Pawn-battle players to checkmate.
- The teaching hint names the piece in danger but never the attacker.
- "Head start" means opposite things in chess/checkers and in the other games.
- Face to face still gives the far player a worse deal at the end (the card and Play again face only the near seat), and in full Go the far player has no Pass.

**Top 3 to fix in this slice**
1. **Chess Pawn battle shows the wrong goal**: "Trap the other king… checkmate" (`shots/c4-start-face-ipad-wk.png`). Make the goal card follow the mode.
2. **Chess check is hard to see in Top-down and Double-ended.** The red glow sits under a king that covers about 75% of the square (`shots/crop-check.png`). Draw check on top of the piece and mark the attacker.
3. **"Head start" is inverted between games.** In chess and checkers you tap the *stronger* player, who loses pieces. In dropfour, hex, fiveinrow, cubettt, go and reversi you tap the player who *gets* the help. A parent who learned it in Drop Four will handicap Shakti in chess. Use one meaning everywhere: "Head start for: [name]".

## 2. Per game

Lens order: First 30 s / Intuitive play / Delight / Two-sided / Visual craft / Consistency / Thinking value.

### Chess (in depth)

Scores: **7 / 8 / 7 / 8 / 8 / 6 / 8**
- First 30 s (7): the defaults are good. The setup is 1530 px tall with Start below the fold, and one line of help contradicts two of the three views.
- Intuitive (8): dots, a sentence that names the piece, and refusals with reasons. Check and castling are under-signalled.
- Delight (7): moves glide, knights hop, captures fly to the tray, mate pops. Nothing marks the special moments (castling, the mating net).
- Two-sided (8): each player's panel is on their own edge, Top-down reads from both ends, and the promotion picker opens on the promoting player's half. The end card and Play again face only the near seat.
- Visual craft (8): the board is handsome. The dots are faint on dark squares. Double-ended is too small. The page scrolls 58 px in Face to face.
- Consistency (6): Head start is inverted against six other games. The Take back pattern differs from the rest of the slice.
- Thinking (8): Teaching asks first and shows second, and the Thinking cap questions are good. Show me does not show the attacker.

#### Views

1. **[Polish] 820×1180 setup.** "Player 1 plays white and goes first. Play again swaps colours. Stay in your seats: the board turns for you." is shown for every view (`shots/c1-setup-full-ipad-wk.png`).
   - Why it matters: in Face to face and One side the board does not turn during play, and "the board turns" sits right above the option called "Turn the board". A 9-year-old reads it as describing that option.
   - Fix: build the line from `viewPick`.
     - face: "Player 1 plays white. Play again swaps colours; you keep your seats."
     - turn: "The board turns after every move so the player to move is at the bottom."
     - one: "The board stays still."
2. **[Confusing] 820×1180 setup.** The setup card is 520 px wide on an 820 px screen and 1530 px tall. Start is 352 px below the fold, and the Top-down legend pushes Game, Teaching and Head start off screen (`shots/c1-setup-full-ipad-wk.png`).
   - Why it matters: Shakti has to scroll past four decisions to find Start.
   - Fix:
     - From 760 px wide up, lay the setup out in two columns: names, views and style on the left; game, teaching and head start on the right.
     - Make Start sticky at the bottom of the card (`position: sticky; bottom: 0` on the Start row).
     - Show the legend as one row of six small pieces (60 px) under the style buttons.
3. **[Polish] Face to face, 820×1180.** The page scrolls 58 px because the Move list card sits below the bottom panel (`shots/c2-after-face-topdown-ipad-wk.png`; the same happens in classic and double).
   - Why it matters: on a flat iPad a brushing palm scrolls the board, and the far player's panel slides under the header.
   - Fix: in Face to face, either:
     - turn the Move list into a "📜 Moves" button in each player's `.ch-aids` row that opens a sheet facing that player, or
     - subtract the Move list's summary height in `layout()` so the whole game fits in `innerHeight`.
4. **[Polish] Face to face, 1180×820 landscape.** The side panels are 200 px wide. "Dots: on" and "Teaching: off" wrap onto two lines and the far panel's buttons stack into a tall column (`shots/c2-after-face-topdown-land.png`).
   - Fix: on `.face.side`, set `grid-template-columns: minmax(230px,1fr) auto minmax(230px,1fr)` and `white-space: nowrap` on `.ch-aids .btn`. Or shorten the labels to "Dots ✓" and "Teach ✓", as in reversi's "✓ Dots".
5. **[Confusing] Turn the board, 820×1180.** The bottom row offers "↶ Take back" on Shakti's turn and asks "Take back Appa's last move?" (`shots/c2-after-turn-classic-ipad.png`).
   - Why it matters: the person tapping is usually the one who wants their own move back. Here it reads as Shakti undoing Appa's move.
   - Fix: in the non-face views, word it from the mover's side: "Appa, take back your last move? Shakti says yes." Or place it as in Face to face, owned by the player who just moved.

#### Piece styles

6. **[Polish] Top-down judgement, 820×1180 Face to face** (`shots/squint-all.png` left, `shots/c2-after-face-topdown-ipad-wk.png`).
   - At 73 px squares and simulated arm's length from the far seat, every top-down piece is identifiable:
     - The rook (battlements) and knight (horseshoe) read at once.
     - The queen's star is distinct.
     - The bishop's slash doubles as a "moves on the slant" reminder.
   - The weak family is three plain discs: king (big disc, +), bishop (disc, /) and pawn (small disc, ring). At 40 px squares on the phone, king and bishop differ only by their inner mark (`shots/c2-after-face-topdown-phone.png`).
   - Verdict: a 9-year-old who knows chess will tell the pieces apart after one game, helped by the status line naming the tapped piece ("Now tap where your king goes").
   - Fix, to break the disc family:
     - Bishop: draw a mitre/teardrop outline (`M50 18 C70 36 74 60 50 82 C26 60 30 36 50 18 Z`) with the slash inside.
     - King: enlarge the cross to the full 62 px.
     - Pawn: drop to r=17 with no inner ring.
7. **[Confusing] Double-ended, 820×1180** (`shots/crop-double.png`, `shots/squint-all.png` right).
   - Each half-figure is about 22 px tall inside a disc.
   - White figures are cream on a cream disc. Black figures are dark on a dark-grey disc, so only their thin outline shows.
   - From the far seat the pieces turn into blobs. This style fails the squint test that Top-down passes.
   - Fix in `doubleInner`:
     - Make the disc a rounded square (`<rect x=3 y=3 width=94 height=94 rx=18>`) so each half gets 47×47.
     - Draw the halves at `scale(.56)`.
     - Pass `plain` fills with stroke-width 9.
     - Lighten the black disc to `#68727c` and fill black figures with `#15191d`.
   - Or drop Double-ended from the setup until it reads, since Top-down already solves the two-sided problem.
8. **[Confusing] Rule book with the Top-down style** (`shots/rules-pieces-ipad.png`).
   - "How each piece moves" says "Queen (crown)", "Bishop (pointed hat)" and "Knight (the horse)", but the diagrams beside it draw the top-down horseshoe and star. The legend that explains them is two screens lower.
   - Fix: in `rulesHtml()`, put `miniPiece(t, 28, RULE_STYLE)` before each piece name. Write the hint per style:
     - topdown: "Queen (the star)", "Bishop (the slash)", "Knight (the horseshoe)", "Rook (the battlements)", "King (the cross)".
     - classic: keep the current words.
9. **[Polish] Setup style buttons, 820×1180.** "Double-ended" wraps alone onto a second row of the segmented control (`shots/c1-setup-full-ipad-wk.png`).
   - Fix: shorten the label to "Two-way" or "Card". Or give `.ch-stylebtn` `flex: 1 1 30%` so all three share one row.

#### Moves

10. **[Blocks / Confusing] Check, Top-down style, 820×1180** (`shots/c3-check-wrongpiece-face-topdown-check-ipad.png`, crop `shots/crop-check.png`).
    - The check glow is a radial gradient under the king. The top-down king (r=37) covers almost all of it, leaving a faint pink rim, and the glow stops breathing after three cycles.
    - The red status line names check, but the board barely shows it, and nothing shows *which* piece gives check.
    - Why it matters: Shakti must find the attacker herself to choose between "move, block or take".
    - Fix:
      - In `paintBoard`, when `rec.check`, add to `mk` (on top of the pieces) a red square outline (`stroke #c0392b`, width 8, inset 4) around the king's square.
      - Add a thin red line from each checking piece to the king. Get the checkers by running `pseudo()` from the opponent's side and keeping moves whose `to` is the king's square.
      - Apply this in all three styles.
11. **[Confusing] In check, 820×1180.** Nothing tells Shakti *which* pieces can help. Tapping a7 selects it (green) and says "That piece cannot save your king" (`shots/c3-check-wrongpiece-…png`). Checkers already rings every piece that can move (`shots/ex-checkers-start-ipad-wk.png`).
    - Fix: when `rec.check` and the player's Dots are on, draw a thin teal ring (r=46, stroke-opacity .5) on every square that is a `from` in `rec.lg`. This matches checkers' "Tap a ringed piece".
12. **[Confusing] Castling, 820×1180.** With the king selected, the castling square g1 gets the same small dot as f1 (`shots/c3-king-sel-face-topdown-castle-ipad.png`). Nothing says the rook will move too, and the dot on dark g1 is faint.
    - Fix:
      - For moves with `m.castle`, draw the dot plus a small rook icon (`miniPiece` at 30 px, opacity .7) on the rook's landing square.
      - Change the status to "Now tap where your king goes. The dot two steps over castles: the rook jumps across."
      - After the move, keep "Shakti castled." and add "The rook jumped over the king."
13. **[Polish] Move dots, all styles.** The dots are r=15 (about 22 px on an iPad), `#1f4e5f` at 60% opacity. On the dark squares (`#a7784b`) they are faint at arm's length (`shots/c3-king-sel-…png`, g1).
    - Fix: r=18, fill `#123540` at .7 opacity, with a 3 px cream stroke (`#f6e7cb` at .8) so they read on both square colours. Give capture rings the same cream outer edge.
14. **[Confusing] Promotion, Face to face, 820×1180.** While the picker is open, the bottom panel still says "Now tap where your pawn goes. Or tap another piece." (`shots/c3-promo-picker-face-topdown-promo-ipad.png`).
    - Fix: set `note = players[…].name + ', pick what your pawn becomes.'` in `showPromo` and clear it in Cancel. The picker itself is good: it is on the right half, faces its player, shows names and offers Cancel.
15. **[Polish] Drag, 820×1180, Chromium with mouse events.** The piece being dragged stays the same size and sits exactly under the fingertip (`shots/c3-drag-mid-face-topdown-drag-ipad.png`). On a real finger the child cannot see what she is carrying. The legal squares have a thin teal outline that is hard to see.
    - Fix: in `fx.drag` for `pointerType === 'touch'`, scale the held piece to 1.25 and offset it 28 px toward the far edge for the player (up for the bottom player, down for a turned top panel). Make the legal-square outline 6 px.
    - Tap and drag both worked. A wrong-colour drag in Face to face correctly says "Not yet. It is Appa's turn." in the right panel.
16. **[Polish] Guided turn, 820×1180.** At step 2 ("Dots show where it can go"), the bubble sits below e4 and covers e3, the other dot it talks about, plus the selected pawn (`shots/c1-guide1-ipad-wk.png`).
    - Fix: for chess steps 2 and 4, pass a placement hint. Or let `TD.guide` try "above" first when the target is in the bottom half of the board.
17. **[Confusing] Guided turn, WebKit 820×1180, seen in 3 of 4 WebKit runs under load.** A tap on the glowing pawn did not stay selected, but the guide still moved to step 2. That left "Dots show where it can go" over a board with no dots (`shots/c1-guide1-ipad-wk.png`, `dbg3.js`). Chromium was fine.
    - Likely cause, from the event log:
      - `pointerup` at 12525 ms selected e2.
      - WebKit's synthetic `click` arrived at 13236 ms, 711 ms later. That is just past chess's 700 ms "ignore the click after a pointerup" window (`chess.js:939`).
      - So the same tap ran `tap(52)` a second time, and `if (sel === sq)` deselected the pawn.
    - Why it matters: one tap is handled twice, and the guide advances on any click inside the target whether or not the game acted.
    - Fix, two parts:
      - In chess, set `swallowClick = true` when a `pointerup` is handled. In the `click` listener, return and clear the flag if it is set. Clear it on the next `pointerdown`. Keyboard clicks have no `pointerdown`, so they still work.
      - Give the chess and checkers guide steps `until` checks:
        - step 1: `until: () => sel === gw.from`
        - step 2: `until: () => rec.moves.length === 1`
        - steps 3 and 4: the same for black.

#### End and modes

18. **[Blocks] Pawn battle, 820×1180 Face to face.** The start-of-game goal card (both copies) says "Trap the other king so it cannot escape. This is checkmate." (`shots/c4-start-face-ipad-wk.png`).
    - Why it matters: this is the first game the rule book recommends, and the first line she reads names the wrong goal.
    - Fix:
      - Let a game override the goal text: `TD.goalFor = { chess: () => mode === 'pawns' ? 'Get one of your pawns to the far end first.' : null }`.
      - Or have app.js read a `data-goal` attribute on the game root, which chess sets in `play()`.
      - Draw the card's icon in the chosen piece style too. It currently shows a classic ♞ beside top-down pieces.
19. **[Polish] Pawn battle win, 820×1180** (`shots/c4-end-board-face-ipad-wk.png`). The winning pawn turns into a queen on the last rank, but queens do not exist in this mode.
    - Fix: in `tryMove`, when `mode === 'pawns'`, skip the promotion visual. Keep the pawn, glow it, and say "Shakti's pawn reached the far end."
20. **[Delight idea] Checkmate, 820×1180** (`shots/c3-mate-150-face-topdown-mate-ipad.png`). The board shows the red ring and a burst, which is good. It does not show *why* it is mate.
    - Fix: for about 3 seconds before the card (and again under "Look at the board first"):
      - draw the attack line from the mating piece to the king;
      - put small red ✕ marks on each of the king's neighbouring squares that are attacked or blocked.
    - This turns the end into a 10-second "see how it happened" moment and gives the Talk-about-it question "How did the king get trapped?" something to point at.
21. **[Confusing] Teaching mode, Show me, 820×1180** (`shots/c3-teach-showme-face-topdown-teach-ipad.png`).
    - The question first ("Stop and check: can Appa take one of your pieces for free?") is good.
    - The answer rings g4 but not the bishop on c8 that would take the queen.
    - Fix: extend `hangWarning` to return the attacker square, the `from` of the capturing move in `legal(t)`. Ring it in the opponent's colour, draw a dashed line attacker → target, and say "Appa's bishop on c8 could take your queen on g4 for free."
22. **[Confusing] Head start, setup.** Chess says "Pick the stronger player. They start with fewer pieces." The same name buttons in dropfour, hex, fiveinrow and cubettt mean "give this player the advantage" (`shots/ex-*-setup-ipad-wk.png`, see `ex.log`).
    - Fix: relabel the chess and checkers section "Head start for", list the names, and derive the handicapped side as the other player. The note then reads "Appa plays without: Queen".
23. **[Polish] Resume card, 820×1180.** "A game is still going" sits above the full setup form, so Continue and Start compete (`shots/c4-resume-face-ipad-wk.png`).
    - Fix: while a save exists, show only the resume card, with "New game" opening the setup.
24. **[Delight idea] Two-sided end.** In Face to face, only the bottom panel gets Play again, and the full-screen card is upright only for the bottom seat (`shots/c3-mate-card-face-topdown-mate-ipad.png`).
    - Fix: put "Play again" in both panels. For the card, see the cross-app section.

### Checkers

Scores: **8 / 9 / 8 / 7 / 8 / 6 / 8**
- First 30 s (8): ringed pieces and "Tap a ringed piece, then a dot" make the first tap obvious.
- Intuitive (9): "You must jump" rings only the pieces that can jump.
- Delight (8): hops, the tray, a crown landing and a winner's ring wave.
- Two-sided (7): the far player's crowns face the wrong way.
- Craft (8).
- Consistency (6): Head start is inverted.
- Thinking (8).

1. **[Confusing] Face to face, 820×1180.** A crowned king's crown icon is drawn upright for the bottom seat only. Appa's kings show their crown upside down to him (`shots/pg-after-done-checkers-ipad-wk.png`, the d3 king).
   - Fix: rotate the crown 180° for pieces of the top seat in Face to face, as chess does for Classic. Or use a rotation-symmetric king mark such as a double ring or a star.
2. **[Confusing] Setup, Head start.** "The stronger player can start with fewer pieces." Tapping a name here handicaps that player, the opposite of dropfour, hex, fiveinrow and cubettt (`shots/ex-checkers-setup-ipad-wk.png`).
   - Fix: the same as chess #22. Use "Head start for [name]" and remove pieces from the other player.
3. **[Polish] Face to face start, 820×1180.** The "First time? Want a quick guided turn?" card covers the far player's panel, including their status line and buttons (`shots/ex-checkers-start-ipad-wk.png`). See the cross-app section.
4. **[Polish] Resume card.** "11 steps played" (`run-b.log`). Each hop of a multi-jump counts as a step, so the number does not match what the family remembers.
   - Fix: count turns: `log.filter(m => !m.stop)` grouped by turn changes, and say "11 moves played".
5. **[Polish] Face to face end, 820×1180.** The far panel loses its buttons and becomes a large empty band, and only the near seat gets Play again (`shots/pg-after-done-checkers-ipad-wk.png`).
   - Fix: show Play again and Change players in both panels.
6. **[Polish] Page scroll, 820×1180 face.** The page scrolls 10 px (`run-b.log`).
   - Fix: reduce `--ph` by 10 px, or include the bottom margin in `layout()`.
7. **[Delight idea] Must-jump moments.** When the rings say "You must jump", also draw a faint arrow from each ringed piece over the piece it can take. The rule becomes visible instead of a puzzle the first few times.
   - Show it only while Dots are on, so the harder setting stays hard.
8. **[Polish] Phone.** I could not finish the phone run (a harness issue, not the game). The R5 phone shots in `R5/S2-shots/checkers-*-phone*` were not re-checked.

### Reversi

Scores: **8 / 7 / 8 / 6 / 8 / 7 / 8**
- First 30 s (8): "Tap a dot" with dots in the mover's disc colour.
- Intuitive (7): a quick tap after a wrong tap is silently ignored.
- Delight (8): the flip wave.
- Two-sided (6): the score cards and turn banner face only the near seat. The far player's dots and flips toggles are at the bottom.
- Craft (8).
- Consistency (7): the "Menu" label and a Take back that needs two taps.
- Thinking (8): the "Count flips" aid.

1. **[Confusing] 820×1180 WebKit and Chromium.** After a wrong tap ("That traps no white line"), a tap on a real dot within about 250 ms is swallowed: no move, no sound, no message (`eat.js`: at 120 ms and 250 ms the move was not made; at 450 ms it was).
   - Cause: `tap()` returns early on `TD.fx.busy()`, which is true during the refusal shake.
   - Why it matters: a child who taps the wrong square and quickly corrects herself sees nothing happen. This also stalled my random player twice (`shots/pg-stuck-reversi-ipad-wk.png`).
   - Fix: only swallow taps during flips, using a local `flipping` flag. For a refusal shake, call `TD.fx.skip()` and then go on to handle the tap.
2. **[Polish] Start, 820×1180 face.** The far player's line shows "↶ Take back" before any move has been made (`shots/ex-reversi-start-ipad-wk.png`).
   - Fix: show the far Take back only when the last move was the far player's, as chess does.
3. **[Confusing] Face to face, 820×1180.** Only the thin top line is turned.
   - The two score cards ("Shakti 5 / Appa 2") and the big "Appa's turn" banner face the near seat.
   - "✓ Dots for Appa" and "Count flips for Appa" sit at the bottom, upside down for Appa (`shots/pg-move1-reversi-ipad-wk.png`).
   - Fix: put the far player's own aid toggle and disc count into the far line (`rv-far`), as chess puts each player's aids in their own panel.
4. **[Polish] Black's turn, 820×1180.** Black's legal dots are dark green on the green felt. They look like the four star-point dots at c3, f3, c6 and f6 that the board also draws (`shots/ex-reversi-start-ipad-wk.png`).
   - Fix: drop the star points. Reversi boards do not need them, and the instruction "Tap a dot" then has only one kind of dot. Or draw black's legal dots as black at 35% opacity with a white 2 px ring.
5. **[Polish] Controls.** "Menu" means "Leave this game? It stays saved." (`reversi.js:554`). Dropfour and cubettt call the same idea "New game".
   - Fix: label it "⟵ Setup" or "New game" in all three of reversi, go and fiveinrow.
6. **[Polish] Take back.** It is a two-tap "Tap again to take back" here, a Yes/No question in chess and checkers, and immediate or Yes/No in fiveinrow (`run-*.log`). See the cross-app section.
7. **[Delight idea] Corners.** When a player takes a corner, give the corner disc a short gold glint (0.4 s) and say "Corner! Corners can never be flipped." This teaches the central strategy idea by noticing, in line with principle 5.

Coverage this round:
- My random player first stalled on bug #1.
- A slower re-run reached 58 of 60 discs (`shots/pg-end-board-reversi2-ipad-wk.png`, 23 v 39), with Take back, resume and flips all working. It then ran out of untried squares because of a harness limit, not the game.
- I did not see the reversi end card this round. R5 checked it (`R5/S2-shots/reversi-*-end.png`).

### Go

Scores: **8 / 8 / 7 / 5 / 8 / 7 / 9**
- First 30 s (8): Capture Go is the default and the guide teaches liberties.
- Intuitive (8): the atari question ("A white group has only one liberty left. Can you find it?") is good.
- Delight (7): captured stones fly to the pot.
- Two-sided (5): the far player has no Pass.
- Craft (8).
- Consistency (7).
- Thinking (9).

1. **[Blocks in Full game, Face to face] 820×1180.** The far player's line has only "Take back" (`go.js:832-845`, `shots/pg-mid-go-ipad-wk.png`).
   - In a full game, passing (and later the dead-stone marking step) is done with the bottom player's buttons, upside down for Appa.
   - Fix:
     - When it is the far player's turn and `cfg.mode` is the full game, add a "Pass" button to `farEl`.
     - During dead-stone marking, add "Done marking" to `farEl` and make the line say whose agreement is needed.
2. **[Confusing] Capture Go, 820×1180.** "Pass" is a bright yellow button first in the row (`shots/ex-go-start-ipad-wk.png`). In Capture Go passing is never useful, and a stray tap hands the opponent a free move.
   - Fix: hide Pass in Capture Go, or make it a ghost button placed last.
3. **[Confusing] Capture Go end card.** The Talk-about-it card asked "Was there a ko? What happened?" and "Where did most of the space get surrounded: corners, sides or the middle?" (`run-b.log`). Neither fits a first-capture game.
   - Fix: pass mode-specific questions, as chess does for Pawn battle:
     - "Which stone was in atari first? Did anyone notice?"
     - "Could the captured stone have run away a move earlier?"
     - "Where were you trying to trap stones: corners, sides or middle?"
4. **[Polish] End, 820×1180.** The page scrolls 37 px and Play again is half below the fold (`shots/pg-after-done-go-ipad-wk.png`).
   - Fix: in `.over`, reduce top margin, or shorten the end status ("Appa made the first capture (red ring).").
5. **[Polish] Phone 390×844.** The header shows only "● Go" with a tiny icon, while the controls are two rows: Show me, Pass, Take back / Atari check, Menu (`shots/pg-mid-go-phone.png`).
   - Fix: on the phone, put the atari toggle in Menu, so one row holds Show me, Pass and Take back.
6. **[Polish] Term.** "✓ Atari check for Shakti" uses the word atari on a button. The rule book explains it, but the button is where she meets it.
   - Fix: "✓ One-liberty check for Shakti", or "Atari (1 liberty) check".
7. **[Delight idea] Liberties.** When a stone is selected or placed with the aid on, show its group's liberties as small dots for 1 s. The guide's lesson ("empty points next to a stone are its liberties") then shows up again in play.

### Hex

Scores: **7 / 8 / 8 / 7 / 7 / 8 / 8**
- First 30 s (7): the offer card covers the turn banner, the one line that says which sides are yours.
- Intuitive (8).
- Delight (8): the winning chain glows and the rest dims (`shots/pg-after-done-hex-ipad-wk.png`).
- Two-sided (7).
- Craft (7): the board uses about 55% of the width.
- Consistency (8).
- Thinking (8).

1. **[Confusing] Start, 820×1180.** The "First time?" card sits exactly over the turn banner "Shakti's turn: join the left and right" (`shots/ex-hex-start-ipad-wk.png`), so the most important sentence of the game is hidden. See the cross-app section.
2. **[Polish] Board size, 820×1180.** The 9×9 rhombus is about 450 px wide on an 820 px screen. The cells are about 48 px (`shots/ex-hex-start-ipad-wk.png`).
   - Fix: in portrait, allow the tall layout to use `min(innerWidth - 32, (innerHeight - top - 140) / ratio)` for its width. The rhombus can grow about 25% before it reaches the controls.
3. **[Polish] Phone 390×844.** The phone needs "Tap the same cell again to place your stone." (`shots/pg-stuck-hex-phone.png`). That is good for small cells, and the rule book mentions it, but the guide's step 1 still says only "Tap the glowing cell."
   - Fix: when two-tap is active, make guide step 1 say "Tap the glowing cell twice: once to aim, once to place."
4. **[Polish] Face to face.** Each player joins the edges that run *toward* and *away from* the other player, so Appa's goal edges are the near edge and Shakti's edge. This is correct but not obvious.
   - Fix: add small arrows (⇄ for Shakti, ⇅ for Appa) in each player's own line: "Join your two orange sides ⇄".
5. **[Delight idea] Shortest path.** At the end, under "Look at the board first", show the loser's best near-chain as a dashed line ("Shakti was 2 stones from joining"). The debrief question "Where did the loser's path get blocked?" then has a picture.

### Drop Four

Scores: **9 / 9 / 8 / n/a (upright board) / 8 / 7 / 8**
- First 30 s (9): column arrows plus the dashed landing rings.
- Intuitive (9).
- Delight (8): a bouncing fall and the gold line.
- Craft (8).
- Consistency (7): Take back stays available after the win.
- Thinking (8): "Can anyone make four next turn?" with Show me.

1. **[Polish] 3 players by default.** With three family names saved, the game opens on the 3-player 9×7 board (`shots/ex-dropfour-start-ipad-wk.png`). That suits the family, but the turn banner shows only the current name.
   - Fix: add a small turn-order strip under the banner (● Shakti → ● Appa → ● Amma, with the current name bold) so everyone knows who is next.
2. **[Polish] Start.** The "First time?" card covers the turn banner (`shots/ex-dropfour-start-ipad-wk.png`). See the cross-app section.
3. **[Polish] After the win, 820×1180.** "↶ Take back" stays above Play again (`shots/pg-after-done-dropfour-ipad-wk.png`). Taking back the win and winning again does not double the tally (checked in `tally.js`), but the button competes with Play again.
   - Fix: after the win, move Take back into a quiet text link ("↶ undo the last disc") under Play again, or hide it as chess does.
4. **[Polish] Layout, 820×1180.** There is an empty 80 px band between the status line and the column arrows (`shots/pg-after-done-dropfour-ipad-wk.png`).
   - Fix: reduce the svg `TOP` margin, or align the board to the top of the space.
5. **[Delight idea] Near-miss.** When a disc lands making three with an open fourth, give the three a faint 0.3 s pulse in the player's colour, but only when "Show moves" is on. This adds a small "ooh" without a hint button.

### Five in a Row

Scores: **8 / 8 / 7 / n/a / 8 / 7 / 8**
- First 30 s (8).
- Intuitive (8): the threat check asks first.
- Delight (7).
- Craft (8).
- Consistency (7): Take back is immediate here and the "Menu" label is used.
- Thinking (8).

1. **[Confusing] 3-player guide, 820×1180.** The guide places Shakti's and Appa's stones, then says "Your go. Grow your own line…", but it is Amma's turn and her stone was never guided (`shots/pg-guide3-fiveinrow-ipad-wk.png`).
   - Fix: build the steps from the live player list, giving each player one placement. End with "Your go, <name of player to move>".
2. **[Polish] Score cards.** The cards show "longest 2" while the threat check says "Shakti can win next turn" (`shots/pg-mid-fiveinrow-ipad-wk.png`). That was a split four (2 + gap + 2), so both are right, but the pair looks contradictory to a child.
   - Fix: count a line with one gap as its stones ("longest 4 with a gap"), or label the card "best line".
3. **[Polish] Show me.** It is a bright yellow button placed first, before Take back. It pulls the eye before she has looked.
   - Fix: make it a ghost button placed after the question text, or delay it 3 s so the question gets a moment first.
4. **[Polish] Setup.** The game defaults to 3 players and "Four in a row" when three names exist. The blurb on the tile says "First to make a straight line of five wins".
   - Fix: write the tile blurb as "Make a straight line of four or five first, as you choose."
5. **[Delight idea] Two threats.** When a move makes two threats at once (a fork), show a short label "Two threats!" over the stone. The debrief asks "Did anyone make two threats at once?", and this lets the table spot it live.

### Big Tic-Tac-Toe

Scores: **9 / 9 / 8 / 7 / 8 / 8 / 9**
- First 30 s (9): the guide is the best in the slice. The dashed preview of where a move sends the opponent teaches the core idea.
- Intuitive (9).
- Delight (8): big marks drop onto won boards.
- Two-sided (7): the score cards face only the near seat.
- Craft (8).
- Consistency (8).
- Thinking (9): "Look first" two-tap with the preview.

1. **[Polish] Guide step 2, 820×1180.** "The dashed board shows where this sends Appa", but the guide's dim layer greys out the dashed board it refers to (`shots/pg-guide1-bigttt-ipad-wk.png`).
   - Fix: let `TD.guide` steps take `also: () => element`, a second element left undimmed. Pass the dashed board.
2. **[Polish] Phone 390×844.** The cells are about 38 px, under 44 px (`shots/pg-move1-bigttt-phone.png`). "Look first" makes it forgiving.
   - Fix: on the phone, cut the gap between small boards from about 10 px to 6 px and the board padding to 6 px, for about 41 px cells. Or keep it as is and note that two-tap covers it.
3. **[Polish] Header on the phone.** The title is cut to "Big Tic-Tac-T…" (`shots/pg-move1-bigttt-phone.png`). See the cross-app section.
4. **[Polish] End, 820×1180.** The page scrolls 39 px and Play again sits below the fold (`shots/pg-after-done-bigttt-ipad-wk.png`).
   - Fix: hide the "Look first" toggle row after the game ends so Play again moves up.
5. **[Polish] Resume card.** It reads "Keep playing / Throw it away", while every other game says "Continue / New game" (`run-c.log`).
   - Fix: use "Continue / New game".
6. **[Delight idea] Winning moment.** When a small board is won, say who won it in the status ("Appa won the top-right board: 2 boards each"), not only the end score.

### Cube Tic-Tac-Toe

Scores: **8 / 7 / 7 / 7 / 8 / 7 / 8**
- First 30 s (8).
- Intuitive (7): a line that runs through layers is hard to see in a 2×2 layout of layers.
- Delight (7).
- Two-sided (7): layer names are turned, but the score and turn are not.
- Craft (8).
- Consistency (7): Take back stays after the win and "New game" sits next to Take back.
- Thinking (8): the line helper asks "Someone has three in a line. Can you find it?" first.

1. **[Confusing] Layout, 820×1180 and 1180×820.** The four layers sit in a 2×2 grid. Layer 1 → 2 runs sideways and 2 → 3 jumps diagonally across the screen, so straight-down and sloped lines are hard to trace (`shots/pg-mid-cubettt-ipad-wk.png`, `shots/pg-after-done-cubettt-ipad-wk.png`, win at L1 r3c1 → L4 r0c1).
   - Fix, either:
     - lay the layers out in one column on the iPad portrait (four boards of about 230 px) and one row in landscape (1180 / 4), so "down through the layers" is a straight path on screen; or
     - keep 2×2, and on tap or long-press of a cell, outline the same position in the other three layers (a "column guide").
2. **[Confusing] Small dots.** The cells carry faint dots (corners and centres, the cells on the most lines). They are only explained in the last guide step ("Cells with a small dot are on the most lines") and look like tap targets or used cells.
   - Fix: make the dots a hollow ring, and add a legend line under the layers: "· cells on the most lines".
3. **[Polish] End, 820×1180.** The page scrolls 71 px, the far line slides under the header, and Play again is cut off (`shots/pg-after-done-cubettt-ipad-wk.png`).
   - Fix: after the win, hide the Line helper and New game row.
4. **[Polish] Controls during play.** "New game" (two taps: "Tap again: new game") sits beside Take back (also two taps) (`shots/ex-cubettt-start-ipad-wk.png`, `cubettt.js:448`). Two armed buttons side by side are easy to confuse after hours of travel.
   - Fix: move New game out of the play row, to the end screen and the header's back button. Dropfour has the same row.
5. **[Delight idea] Winning line.** At the win, draw a small isometric cube picture (4 stacked skewed squares, about 120 px) beside the status with the winning line drawn through it. "On a slope through all four layers" becomes visible.

## 3. Cross-app observations (for the platform fixer)

1. **[Confusing] The "First time? Want a quick guided turn?" card** (`TD.offerGuide`) sits at the top centre. In face-to-face games it covers the far player's panel. In every game it covers the turn banner, which is the first instruction (`shots/ex-*-start-ipad-wk.png`; worst in hex).
   - Fix: place the card in the biggest free band like the goal hint (app.js `place()`), or at the bottom edge above the controls. Never place it over `.turn` or a turned panel.
2. **[Confusing] The end card in face-to-face games** is full-screen and upright for the bottom seat only (`shots/c3-mate-700-face-topdown-mate-ipad.png`, `shots/pg-end-board-hex-ipad-wk.png`). The far player reads the winner and the two Talk-about-it questions upside down.
   - Fix: when the game root contains a 180°-turned element (app.js already detects this with `faceToFace()`), render the card in two halves. The top half is turned 180° with the title and question 1. The bottom half is upright with the tally and question 2. Done and "Look at the board first" sit in the bottom half.
3. **[Blocks for Pawn battle, Confusing elsewhere] The goal hint** can only read the rule book's first `p.goal`. Games with modes (chess Pawn battle, go Capture vs Full, reversi Fewest discs, checkers Give-away) show the default goal.
   - Fix: add `TD.setGoal(text)`, called by the game in `play()`, which the goal hint prefers over the rule book. Also draw the hint icon in the game's chosen style.
4. **[Confusing] "Head start" means two different things** (see chess #22). Settle on "Head start for [name]" = the named player gets help, in every game.
5. **[Polish] The guide advances on a click in the target** even when the game did not act (chess #17). Make `until` the default for board-tap steps in the guide helpers games use, or let `TD.guide` call `opts.acted()` when it is provided.
6. **[Polish] The guide's dim layer hides what the text points at** (bigttt step 2). Add an `also` element list to a guide step.
7. **[Polish] Take back has four patterns in one slice**:
   - a Yes/No question to the other player (chess, checkers);
   - "Tap again to take back" (reversi, go, hex, bigttt, cubettt);
   - Yes, or immediate (fiveinrow, dropfour);
   - still available after the win (dropfour, cubettt).
   - Fix: pick one. I recommend two taps for the mover, then a one-line note to the other player ("Appa took back their move"). Hide it once the game is over.
8. **[Polish] Resume cards use four wordings**:
   - "A game is still going / Continue / New game"
   - "Finish your last game?"
   - "Game in progress"
   - "Keep playing / Throw it away"
   - Fix: use one: "A game is still going. [Continue] [New game]". While a save exists, show only that card, not the setup below it.
9. **[Polish] Aid toggles use four formats**:
   - "Dots: on"
   - "✓ Dots for Shakti"
   - "Show moves for Shakti: on"
   - "Look first for Shakti: on" / "Line helper for Shakti: on" / "✓ Atari check for Shakti"
   - Fix: use one format: "✓ <Aid> for <name>", with the tick present or absent and the same button style everywhere.
10. **[Polish] "Menu" (go, reversi, fiveinrow) and "New game" (dropfour, cubettt)** mean "leave to setup". Use one label, such as "New game", and confirm it everywhere.
11. **[Polish] Face-to-face score cards and the main turn banner are not turned** in reversi, go, bigttt and cubettt. Only a thin far line is turned. Where the far player needs a number (disc count, captured, boards won), put it in their own far line.
12. **[Polish] The header on the phone** truncates long titles ("Big Tic-Tac-T…"). Drop the emoji icon, or let the title shrink to .9rem below 400 px.
13. **[Polish] End screens on the iPad in portrait** often push Play again below the fold: go 37 px, bigttt 39 px, cubettt 71 px, checkers 10 px, chess Face to face 58 px. Add a test-suite check: after `TD.gameOver` and Done, `scrollHeight - innerHeight <= 0` at 820×1180.
14. **[Confusing] WebKit tap timing.** WebKit can send its synthetic `click` 700 ms or more after `pointerup` (`dbg3.js` log: 711 ms while the guide layer was up). Any game that handles `pointerup` and then ignores the "following click" by a time window can handle one tap twice. Chess (700 ms) and seabattle (700 ms) do this. Ignore the next click with a flag that the next `pointerdown` resets, instead of a timer.

## Counts by severity (per-game and cross-app items together)
- Blocks: 2 (chess Pawn-battle goal card; go far player has no Pass in Full game, Face to face). Chess check visibility is marked Blocks/Confusing.
- Confusing: 24
- Polish: 48
- Delight ideas: 10
