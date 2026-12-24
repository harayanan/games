# R6 fix · S4 part A: Amazons, Isolation, Domineering

Files edited: `games/amazons.js`, `games/isolation.js`, `games/domineering.js` only. No shared file, no build, no commit.
Old saves load: Amazons stores the board, so `farName` is optional; Isolation keeps `starts()` and the colour-slot
queen rule for saves without `farName` / `qname`; Domineering's `farName` is optional. Old `:show` true/false keys map
to the new per-player "Show moves" cycle (`:aid`).

Tests (scripts and shots in `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S4-fix/A/`):
- `play.js` (the reviewer's full-game script, real `touchscreen.tap`, now taps only visible buttons): each game played
  to the end with guide, wrong tap, Take back, leave and Continue, end card, Play again. Runs: iPad portrait Chromium,
  iPad portrait WebKit, iPad landscape, phone, reduced motion (Amazons, Isolation), Domineering side by side.
  Logs in `logs/`, shots in `shots/`. No page or console errors in any run.
- `checks.js`: 48 targeted checks, real taps, Chromium (48/48 PASS, `logs/checks-chromium.log`) and WebKit
  (48/48 PASS, `logs/checks-webkit.log`). Shots `shots/x-<browser>-*.png`.
- Suite `TD_ONLY=amazons,isolation,domineering node .dev/test-all.js`: ALL PASSED in Chromium (`logs/suite-chromium.log`)
  and WebKit (`logs/suite-webkit.log`). Under the machine's load (load average 35–40) WebKit page loads hit 30 s
  timeouts when two WebKit runs overlapped; run WebKit jobs one at a time.

## Observations

| Id | Result | Proof |
|---|---|---|
| AM1 Play again swaps edges | Fixed. `farName` saved; `E.init(n, top)` puts the far person's amazons on the top rows; Play again keeps them there and says "Play again (Appa first)". | checks `AM1/IS7/C4 amazons`; `shots/amazons-ipad-playagain.png` |
| AM2 Guide bubble covers the amazon | Fixed in game. The guide picks its move and arrow so that TD.guide's bubble (below, else above) misses the amazon and its old square. Shared `avoid` option still advised (C6). | `shots/amazons-ipad-guide1.png`, `-guide2.png`, `amazons-land-guide2.png` |
| AM3 Guide burns her own path | Fixed. Arrow goes next to the other player's amazon, never next to her own. Text: "Now shoot an arrow from there, next to Appa's amazon. It burns that square and takes space from Appa." Steps 1–3 now have `until`. | `shots/amazons-ipad-guide2.png` |
| AM4 Arrow targets drawn as X | Fixed. Hollow rings in the mover's colour with a notch pointing the way the arrow flies; status says "Tap a ringed square". | check `AM4`; `shots/x-chromium-am-arrowrings.png` |
| AM5 Far player has no controls | Fixed. Turned row at the far edge with "↩ Move it back" and "↶ Take back", shown on the far player's turn only (space kept, board doesn't move). | checks `AM5` (far Take back tapped through the turned row) |
| AM6 Landscape: banners stacked | Fixed. Side column: far banner at the top, near banner, status and buttons at the bottom. | `shots/amazons-land-move3.png` |
| AM7 Landscape board 628 px | Fixed in game: `main#app:has(> .game-amazons)` widens to 1180 px in landscape; board 716 px. Generalise in style.css (C10). | `shots/amazons-land-move3.png` |
| AM8 Wall of arrows | Fixed. Burnt squares are plain scorched tiles; only the last shot keeps its arrow. | check `AM8 one arrow icon only`; `shots/amazons-ipad-after-over.png` |
| AM9 Room count is text only | Fixed. "Show me the count" tints each square in the colour of the side that reaches it first; text "Shakti reaches 30 squares first. Appa reaches 30 first. A guess, not the score." | check `AM9`; `shots/x-chromium-am-room2.png` |
| AM10 Armed Take back wraps the row | Fixed. Armed label is "Tap again" (same width as "↶ Take back"); same for New game. | `shots/amazons-ipad-tb-armed.png` |
| AM11 Show moves after the end, Play again below the fold | Fixed. At the end, Play again (and Change players) replace the aids in the controls row. Page height equals the screen at all three sizes. | checks `C9 amazons`, `AM11/DO11`; logs `page scroll: 1180,1180 / 820,820 / 844,844` |
| AM12 Crown upside down for the far player | Fixed. Six-pointed star seen from above (board and rule pictures). | any amazons shot |
| AM13 No sign of which amazons can move | Fixed. With Show moves on for the mover, a dashed ring around each amazon that can move. | check `AM13` |
| AM14 Board splits unnoticed | Fixed. First split per game: rooms outlined in the owner's colour for 1.5 s, one chime, "📏 Who has more room?" pops, status "The board has split into rooms. Count your squares. Then tap 📏 Who has more room?". Not repeated after resume. | checks `AM14` (outline drawn, gone after 1.5 s); `shots/x-chromium-am-split.png` |
| IS1 3 players + Face to face | Fixed in game. Fresh install starts on 2 players; with 3, Face to face is greyed with "Face to face needs 2 players. With 3, sit side by side."; tapping it switches to 2. Shared version: C5. | checks `IS1` ×3; `shots/x-chromium-is-setup3.png` |
| IS2 "Queen for orange" | Fixed. "Queen for Shakti" follows the first name as it is typed; `qname` saved and matched by name. Old `mixed` saves keep the slot rule. Rules updated. | checks `IS2` ×2 |
| IS3 Chips give away the counts | Fixed. Chips show name and out/wins. "🔢 Count moves" asks first ("Count your moves and theirs. Say them out loud."), shows numbers on the second tap, resets after each move. | checks `IS3` ×3 |
| IS4 Trace is a straight line | Fixed. Knight trace is a dashed L (long leg first); queen keeps the straight line. Guide step 1 draws the L to the target. | checks `IS4` ×2; `shots/isolation-ipad-2p-guide0.png` |
| IS5 Far player has banner only | Fixed. Far block has the chips and a turned Take back on the far player's turn. | checks `IS5` ×2; `shots/x-chromium-is-face.png` |
| IS6 Far knight upside down | Fixed. Far seat's knight is turned 180° inside its own group (motion unaffected). | check `IS6`; `shots/isolation-ipad-2p-after-over.png` |
| IS7 Start corners and Play again | Fixed. Face to face: far person starts top-left, near person bottom-right, whoever goes first; `farName` saved. Saves without it keep `starts()`. | checks `IS7`, `AM1/IS7/C4 isolation` |
| IS8 Landscape board and button wrap | Fixed. Board 625 → 708 px (wider main); controls in a 2-column grid of equal buttons. | `shots/isolation-land-2p-after-over.png` |
| IS9 End board doesn't show the trap | Fixed. Loser's jump squares get a red ✕; line "All of Appa's jumps land on holes, pieces or off the board. Shakti is the last one able to move." | `shots/isolation-land-2p-after-over.png`, `isolation-ipad-2p-after-over.png` |
| IS10 One move left is text only | Fixed. Piece and chip pulse once, soft "pick" sound, once per player per game. | check `IS10 … pops 1` |
| IS11 Thin ♘ icon | Fixed. 🐴 in the header and home tile. | any isolation shot |
| IS12 Show moves on/off | Fixed. "👀 Show moves: everyone / Shakti / Appa / nobody" cycle, as Amazons. | check `IS12` |
| IS13 Resume card above the form | Fixed. Resume card alone (who plays, moves, whose turn); New game opens the form. Same for Domineering and Amazons. | checks `IS13` ×2 |
| DO1 Guide step 2 covers the domino | Fixed. Step 2 targets the see-through domino itself, so the ring covers both squares and the bubble sits clear. Steps 1–2 have `until`. | `shots/domineering-ipad-guide1.png` |
| DO2 Tint changes colour every turn | Fixed. Inverted: squares where the mover's domino can't fit get a soft grey hatch; the rest stay plain. | checks `DO2` ×2; `shots/x-chromium-do-hatch.png` |
| DO3 Counts always on screen | Fixed. "🔢 Count places" (ask, then show); both final counts in the end line and chips. | checks `DO3` ×2 |
| DO4 End scroll hides the far banner | Fixed. No scroll: Play again sits in the controls row; chip height fixed so numbers don't grow it. Same in Isolation. | checks `C9 domineering/isolation`; logs `page scroll` |
| DO5 "tap" label | Fixed. ✓ in a small white circle. | check `DO5` |
| DO6 Taken square | Fixed. "That square is taken. Tap an empty square." | check `DO6` |
| DO7 End board | Fixed. Empty squares outlined in white, the winner's spare places as faint dashed dominoes, line "Appa still had 1 place. Shakti had none." | `shots/domineering-ipad-after-over.png` |
| DO8 Blocking is invisible | Fixed. With Show moves on for the mover, "−n" floats in the other player's colour for 0.8 s when a domino took 2 or more of their places (static and removed under reduced motion). | checks `DO8` ×2; `shots/x-chromium-do-minus.png` |
| DO9 Landscape size, unit wraps | Fixed. Wider board; unit inside each chip ("Shakti ↕ 19 places"). | check `DO3/DO9` |
| DO10 Far player banner only | Fixed. Far chips and turned Take back on the far player's turn; `farName` saved so Play again keeps Appa at the top. | checks `DO10`, `AM1/IS7/C4 domineering` |
| DO11 Show moves after the end | Fixed (row replaced by Play again / Take back / Change players). Isolation the same. | check `AM11/DO11` |

Counts: 38 observations. Fixed 38 (2 of them, AM2 and IS1, also listed as shared improvements). Skipped 0.

## Shared changes for the coordinator
1. **C6 guide placement**: add `avoid: [el | () => el]` (or `place: 'opposite'`) to TD.guide steps. Amazons now copies
   TD.guide's below/above order and the bubble size (420 × ~175 px) to choose its move; that breaks if TD.guide's
   placement changes.
2. **C5 sitting segment in TD.playerSetup**: `opts.face = { key, note }` draws "How are you sitting?", greys Face to face
   at 3 players with "Face to face needs 2 players", switches to 2 on tap; plus `opts.defaultCount`. Isolation does this
   by listening for clicks on the setup card and finding the "2 players" button by its text.
3. **C10 landscape width**: in style.css, `@media (orientation: landscape) and (min-width: 900px) { main#app:has(> .game .td-lay) { max-width: 1180px; } }`.
   The three games carry their own copy of this rule (`main#app:has(> .game-<id>)`); remove those once shared.
4. **C3 / C4 far row and seats**: a shared `.td-far` row (chips + own Take back, `visibility: hidden` off-turn) and
   `TD.seats(save, players)` returning `{ farName, top }`. Each of the three games now has its own copy.
5. **C2 end card face to face**: `TD.gameOver({ face: true })` with a turned copy of title and sub-line for the far
   player. Not done; the end card still faces the near player in these games.
6. **C11 Show moves control**: one shared per-player cycle (now copied in three games).
7. **C8 / C9**: shared resume card and an end-row helper that swaps aids for Play again in the same row.

## Lens scores (first 30 s / intuitive / delight / two-sided / visual craft / consistency / thinking)
| Game | Before | After |
|---|---|---|
| Amazons | 8 / 7 / 6 / 5 / 7 / 7 / 8 | 8 / 8 / 7 / 7 / 8 / 8 / 8 |
| Isolation | 7 / 8 / 7 / 5 / 7 / 6 / 6 | 8 / 8 / 8 / 7 / 8 / 8 / 8 |
| Domineering | 8 / 8 / 6 / 6 / 7 / 7 / 6 | 8 / 8 / 7 / 7 / 8 / 8 / 8 |

Two-sided stays at 7: the end card and the guide still face the near player (C2).

## Learnings
- Reserve the far player's control row with `visibility: hidden` rather than `display: none`, and put Play again in
  the same controls row at the end: the board then keeps one size through the whole game and the end needs no scroll.
- A count that is always on screen answers the coach question. Ask first, show on a second tap, reset after each move.
- Count chip height can change when a bold number appears (+3 px per chip); give chips a fixed `min-height`, or the
  end layout overflows by a few pixels in WebKit.
