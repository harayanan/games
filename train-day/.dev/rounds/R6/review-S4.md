# R6 review · S4: Sea Battle, Amazons, Isolation, Domineering, Dots and Boxes, Pop Chain, Code Breaker

Review only. No app file was edited. Every game was played to the end with real touch taps (`page.touchscreen.tap`, plus CDP multi-touch for two-finger and hold tests) at 820×1180 (WebKit and Chromium), 1180×820 and 390×844. Scripts are in `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S4/`. Screenshot paths below are relative to that folder (`shots/…`).

## 1. Slice summary

- **Sea Battle face to face looks right on an iPad, but four things break the parent's flagship mode.** (a) Tapping a placed boat to turn it does nothing on any touch screen: Draggable's synthetic click has coordinates 0,0. This is the round 3 complaint again, and the suite misses it because it clicks with a mouse. (b) The own-fleet strip tells the shooter which boat was hit and which end. (c) The near player's guided turn freezes the far player during placement, when both should be hiding boats. (d) On a phone the halves need scrolling.
- **The seat bug recurs across the board games.** In face to face, Play again moves each person's pieces or half to the other edge (Sea Battle, Amazons, Isolation), although round 4 already set the rule "store the far seat by name".
- The far player gets less than the near one everywhere: a banner but no counts, controls, offer card or end card facing them. Guide bubbles cover what they point at.
- Several games show the number the coach question asks her to work out (Isolation and Domineering move counts). Two guides teach a weak move or point at the wrong thing (Amazons arrow, Code Breaker last step).
- Code Breaker and Sea Battle keep their secrets in the DOM at every pass cover, and the end screens explain why the game was won.

**Three most important fixes in the slice**
1. **SB1** Tap-to-turn a placed boat (and, in WebKit, tap-to-pick a list boat): read taps from `pointerup` or from the Draggable's `pointerX/pointerY`, not from click coordinates. Add a suite check that uses `touchscreen.tap`.
2. **SB2** The fleet strip shows only public information (silhouettes, sunk, a hit count). Damage per boat moves into Hold to peek. The full design is under "Open question" in the Sea Battle section.
3. **SB6 / AM1 / IS7** Keep each person on their own edge after Play again in every face-to-face game (store the far seat by name). Also **SB3**: in face to face, run the guided turn inside each half, so both players are guided and neither is blocked.

**Counts by severity (98 observations)**
| Game | Blocks | Confusing | Polish | Delight idea | Total |
|---|---|---|---|---|---|
| Sea Battle | 4 | 7 | 12 | 3 | 26 |
| Amazons | 1 | 4 | 8 | 1 | 14 |
| Isolation | 0 | 3 | 8 | 2 | 13 |
| Domineering | 0 | 2 | 7 | 2 | 11 |
| Dots and Boxes | 0 | 4 | 5 | 2 | 11 |
| Pop Chain | 0 | 3 | 7 | 1 | 11 |
| Code Breaker | 1 | 3 | 5 | 3 | 12 |
| **All** | **6** | **26** | **52** | **14** | **98** |

**Lens scores** (first 30 s / intuitive / delight / two-sided / visual craft / consistency / thinking)
| Game | Scores |
|---|---|
| Sea Battle | 7 / 5 / 7 / 4 / 7 / 7 / 8 |
| Amazons | 8 / 7 / 6 / 5 / 7 / 7 / 8 |
| Isolation | 7 / 8 / 7 / 5 / 7 / 6 / 6 |
| Domineering | 8 / 8 / 6 / 6 / 7 / 7 / 6 |
| Dots and Boxes | 8 / 8 / 7 / 6 / 8 / 8 / 9 |
| Pop Chain | 8 / 8 / 8 / 6 / 8 / 8 / 9 |
| Code Breaker | 7 / 7 / 6 / 7 / 7 / 7 / 9 |

Observation ids: SB1–SB26 for Sea Battle. Part A and part B number from 1 within each game, so AM*n*, IS*n*, DO*n*, DB*n*, PC*n* and CB*n* are the *n*th item of that game.

## 2. Per game

## Sea Battle (seabattle)

Played face to face at iPad portrait (Chromium with real touch taps, and WebKit), iPad landscape (Chromium) and phone (Chromium). Each run covered the guided turn taken, the offer skipped by playing, two-finger placement on both halves at once, a drag from the far half's list, Hide my sea, Ready, Wait change, the fire guide, a waiting player's tap, aim then Fire, a mid-flight frame, hits on each side, sunk, Take back (two taps), Hold to peek on the far half, reload and Continue at shot 12, the end board, the end card and Play again. Pass the iPad was played with 2 players at iPad portrait and phone, and with 3 players at iPad landscape. Scripts: `R6/S4/sb-ff.js`, `sb-pass.js`, `sb-turn.js`, `sb-turn-dbg.js`, `sb-wk-guide.js`. Shots: `R6/S4/shots/sb-*`. There were no console errors.

**Lens scores**
| Lens | Score | Why |
|---|---|---|
| First 30 seconds | 7 | Setup and covers are clear. The face-to-face guide freezes the far player, and setup opens on "3 players + Face to face", which cannot happen together. |
| Intuitive play | 5 | Tapping a placed boat to turn it does nothing on a touch screen. The news line has no subject. Play again swaps the seats on screen. |
| Delight | 7 | The shell, splash, burst and sunk pop work well. The shell lands on the victim's fleet strip, not on a sea, and the news is out of date while it flies. |
| Two-sided / table play | 4 | The own-fleet strip tells the shooter which boat was hit and which end. Peek shows the whole fleet full size to the other player. The guide and end card face one player only. Face to face on the phone needs scrolling. |
| Visual craft | 7 | iPad portrait looks good. In landscape pass mode the hidden sea collapses to 45 px and peek shows a 40 px map. On the phone the target sea starts below the fold. |
| Consistency | 7 | "Dots" and "Helper dots", "Take back G2" and "Take back this shot", "Ready" and "Ready, hide my sea" name the same things differently in the two modes. |
| Thinking value | 8 | Aim then Fire, coordinates, helper dots and the coach questions support planning. Take back after seeing the result undercuts it. |

**Observations**

1. **[Blocks] All sizes, placing, touch — tapping a placed boat never turns it.** A real touch tap on a boat on the sea leaves it where it was, in Chromium and WebKit, in both modes (`sb-turn.js` output: `placed {"r":1,"c":1,"v":false} … after tap1 {"r":1,"c":1,"v":false}`). A mouse click turns it. The guide's step 3 ("Tap the ferry again. It turns…") then moves on although nothing turned (`shots/sb-ff-ipad-c-g2.png` → `sb-ff-ipad-c-g3.png`: ferry still across). Cause, from an event trace (`sb-turn-dbg.js`): GSAP Draggable on `.sb-ship` swallows the native click and dispatches its own click with `clientX = 0, clientY = 0`. `tapHere(0, 0)` maps to a square off the sea, does nothing, and sets `tapAt`, so nothing else gets through. The Draggable 'click' callback gets an event without coordinates, so `pt.clientX != null` skips it. This repeats the parent's round 3 complaint ("boats wouldn't turn"). The rules, the guide and the status line all tell her to "tap it again", and the suite passes because it clicks with a mouse. **Fix:** in `sea()`, read the tap from the Draggable itself: `ctl.draggable.addEventListener('click', function () { tapHere(this.pointerX - scrollX, this.pointerY - scrollY); })`. Ignore DOM clicks with `!e.isTrusted || (e.clientX === 0 && e.clientY === 0)`. Better still, read the tap on `pointerup` with less than 6 px of movement, as the td-fx header advises. Give guide step 3 an `until: () => draft[0].v === true` so it can't pass without a turn. Add a suite check that uses `page.touchscreen.tap`.

2. **[Blocks] iPad, face to face, firing — the own-fleet strip tells the shooter which boat was hit and which end of it.** See the full judgement in "Open question" below. After Shakti hit G2, Appa's "Your fleet" strip turned the first square of his 4-long ferry red, popping as the shell landed (`shots/sb-ff-ipad-c-hit-on-p1.png`). Read upside down from Shakti's side, that says "ferry, top or left end", so the ferry must run G2–G5. Landscape shows the same (`sb-ff-land-c-hit-on-p1.png`). The app's own pass-mode log deliberately does not name a hit boat (`logLine` comment). **Fix:** see the proposal below.

3. **[Blocks] iPad, face to face, placing with the guide — the near player's guide freezes the far player.** TD.guide dims and blocks everything except the near player's target. For all four steps Appa cannot tap his own boats (`sb-ff.js`: "far player placed during near guide: 0 -> 0"; `shots/sb-ff-ipad-c-g0.png`). The "Show me how" card also sits over Appa's sea, facing Shakti (`sb-ff-ipad-c-offer.png`). Hiding at the same time is the point of this mode. **Fix (game side):** in face mode, skip TD.guide. Put the same four steps inside each half: the step text in that half's `.ff-msg` and a `.sb-glow` ring on that half's target. Advance on that half's own taps, so both players can follow it at once. Offer it with a small "🧭 Show me" button in each half's panel, not the floating card. **Shared alternative:** a `TD.guide(steps, { scope: halfEl })` option that dims only inside `scope` and draws the bubble inside the half's turned `.ff-in`, so it faces that player.

4. **[Confusing] iPad landscape, face to face — the guide bubble and offer card are upright while both halves are turned ±90°,** so both players read them sideways (`shots/sb-ff-land-c-g1.png`). **Fix:** the in-half guide from 3 solves this. With the shared option, rotate the bubble by the half's `--rot`.

5. **[Blocks] Phone, face to face — the two halves are 740 px each, one above the other, and the page scrolls.** Only the far half shows at first (`shots/sb-ff-phone-c-offer.png`). After a shot the page does not scroll to the next player, because the check only scrolls when that half is almost fully off screen (`sb-ff-phone-c-hit-on-p1.png`: Appa's turn, his half above the fold). For the far player, upside-down content also scrolls the wrong way under the finger. **Fix:** below 600 px width, show "Face to face" disabled, with the note "Face to face needs the iPad. On a phone, pass it." Start in Pass mode. Old phone saves with `face: true` should open in pass layout (renderTurn reads `S.turn`, `S.fleets` and `S.shots`, which both modes share).

6. **[Confusing] iPad, face to face, Play again — the seats swap.** "Play again (Appa first)" rotates the player list, so Appa becomes p0 and his half moves to the near edge, while Shakti's goes to the far edge upside down (`shots/sb-ff-ipad-c-again.png`). They must swap seats or spin the iPad, and nothing says so. Round 4 learnings already say to store the far seat by name. **Fix:** keep `S.players` in seat order for face games and store `S.first` (the index who fires first). Set `S.turn = S.first` when firing starts, and flip `S.first` on Play again. The button label stays "Play again (Appa first)".

7. **[Confusing] Setup, fresh install — "3 players" and "Face to face" are both selected,** and Start then quietly runs Pass the iPad (`shots/sb-setup-ipad.png`; `startNew` needs exactly 2 players for face). **Fix:** when 3 players is chosen, grey out Face to face with "(2 players only)". Tapping Face to face switches to 2 players. On an iPad with no saved choice, start at 2 players + Face to face, which is the parent's flagship way to play.

8. **[Confusing, check on a real iPad] WebKit, placing — tapping a boat in the list registered only on the next tap.** In WebKit, a tap on the Ferry button (a Draggable button) produced no click. The click arrived, with `clientX = 0`, during the following tap (`sb-wk-guide.js` log). The guide stayed on "1 of 4", then showed "Now tap B2" while its ring was still on the Ferry (`shots/sb-ff-ipad-w-g1.png`, `sb-ff-ipad-w-g5.png`). Chromium was fine. Headless WebKit is slow, so confirm this on the iPad. If it reproduces, she taps a boat and nothing happens. **Fix:** select list boats on `pointerup` when there was no drag, not through the Draggable-forwarded click. Or start the list drag only after 8 px of movement, with the game's own pointermove.

9. **[Confusing] iPad, face to face, firing — the news line has no subject and is out of date during the flight.** While Shakti's shell flies, her half still says "💦 Splash at A1. No boat there." That was Appa's earlier shot at her sea, and she would read it as her own result (`shots/sb-ff-ipad-c-shell-mid.png`). Both halves show the same sentence, but for one player A1 is "my sea" and for the other it is "your sea". **Fix:** write the news for each half. Shooter: "You fired at D4: splash." Victim: "Appa fired at A1 on your sea: splash." While the shell flies, show "🔥 Shakti fires at D4…" on both halves.

10. **[Confusing] Both modes — Take back works after the result is shown.** Face to face, "↶ Take back G2" stays on the shooter's half until the other player fires (`shots/sb-ff-ipad-c-hit-on-p1.png`). In pass mode it stays until Done. A player who sees "Splash" can take it back and fire elsewhere, knowing that square is water. Aim then Fire already prevents slips. **Fix:** make Take back ask the other player. The shooter's tap shows a bar on the other half (or the pass screen): "Shakti wants to take back G2. [OK] [No]". It also gives the table a moment to talk.

11. **[Confusing] iPad, face to face — Hold to peek shows the whole fleet full size, facing up, in reach of the other player's eyes** (`shots/sb-ff-ipad-c-peek-far.png`). The other half gets no "look away" cue, and pass mode's "Say 'look away' first" note is missing here. **Fix:** while held, show a small map (about 45% of the sea width) in the peeking player's panel at their own edge, where a cupped hand covers it. Cover the other half's sea with "🙈 Appa is peeking. Look away." until release.

12. **[Polish] iPad, face to face, placing — the first player to press Ready has nothing to do and faces the other player's uncovered boats** (`shots/sb-ff-ipad-c-one-ready.png`: Shakti's half shows "✅ Ready", Appa's boats in plain view across from her). **Fix (also a small delight):** the ready half shows the opponent's empty target sea with "While Appa hides: plan your first shot. Tap a square." Keep that aim as the first crosshair when firing starts. Her eyes stay on her own half and she starts thinking.

13. **[Polish] iPad, face to face — the shell flies from the shooter's square to the victim's fleet strip, but the mark appears back on the shooter's sea** (`shots/sb-ff-ipad-c-shell-mid.png`). The flight ends on the one place that leaks (2). **Fix:** fly the shell from the shooter's Fire button (their edge) to the aimed square on their own sea, as pass mode does. On the victim's half, give one ripple across the whole "Your fleet" row with the news line from 9, so they feel the hit without a boat being picked out.

14. **[Polish] iPad landscape, pass the iPad (3 players) — the "Hidden" own-sea box collapses to about 45 px wide, and peek shows a 40 px map** (`shots/sb-pass3-land-c-next-turn.png`, `sb-pass3-land-c-peek.png`). `.sb-own` is a flex column with `align-items: flex-start`, so `.sb-ownsea` takes the width of its content, and `width: min(220px, 100%)` resolves against it. The "Say 'look away' first" line is also below the fold. **Fix:** add `.game-seabattle .sb-ownsea { width: 100%; }` (or `align-self: stretch`). In landscape, put the own sea above the log in the side column so it fits in 820 px.

15. **[Polish] iPad portrait, pass the iPad — Hold to peek moves the board.** The own sea grows from an 84 px box to a 240 px map, and the target sea drops so rows 7–8 leave the screen (`shots/sb-pass2-ipad-c-peek.png`). **Fix:** make the hidden box the same size as the small map (240 × 240 with the striped cover), or lay the peek map over the box with `position: absolute`.

16. **[Polish] Phone, pass the iPad — the target sea starts at y ≈ 620, so rows 5–8 are below the fold, and the result sits above the board** (`shots/sb-pass2-phone-c-result.png`, `sb-pass2-phone-c-peek.png`). Every shot needs a scroll down to aim and a scroll up to read the result. "Done, pass on" and "Take back this shot" wrap to four lines. **Fix:** at ≤ 520 px, order the page as banner, a one-line strip per player, the big sea, then Fire / result / Done under the sea, then own sea, peek and log. 50 + 2×44 + 358 + 60 ≈ 560 px fits in 844 px. Shorten the labels to "Done ›" and "↶ Undo".

17. **[Polish] iPad portrait, face to face — each half's panel is packed toward the seam, so Fire and Ready sit mid-half with empty space at the player's own edge** (`shots/sb-ff-ipad-c-offer.png`, `sb-ff-ipad-c-gf0.png`). The reference app puts each player's action button on that player's edge. **Fix:** `.ff-panel { align-self: stretch; justify-content: space-between; }` with the primary button (Ready / Fire) last, nearest the player.

18. **[Polish] iPad, face to face — a tap on your sea while the other player aims does nothing,** with no sound or text (`shots/sb-ff-ipad-w-waiting-tap.png`). **Fix:** give a gentle shake on the waiting sea and set its `.ff-msg` to "It's Shakti's turn. Watch where she aims."

19. **[Polish] iPad, placing by drag from the list — the whole list button ("Speedboat ■■■" card) floats over the sea** instead of a boat (`shots/sb-ff-ipad-c-simul-mid.png`). She cannot see how long the boat is against the squares. **Fix:** on drag start, set the button to `opacity: .25` and show the green or red `.sb-prev` outline under the finger at once, so the boat itself is what moves.

20. **[Polish] iPad, face to face, end — the end card faces the near player only.** In this game Appa won and read his own "Appa wins!" upside down (`shots/sb-ff-ipad-c-end-card.png`). In landscape both players read it sideways (`sb-ff-land-c-end-card.png`). The board under it already shows each half's result the right way up. **Fix:** see cross-app item X2.

21. **[Polish] Resume card — "Shakti, Appa · shot 12" does not say whose turn it is or who is ahead** (`shots/sb-ff-land-c-resume-card.png`). **Fix:** "Shakti, Appa · Appa to fire · boats afloat 3 v 2".

22. **[Polish] iPad, pass the iPad, placing — the offer card covers the turn banner "Shakti: hide your boats"** (`shots/sb-pass2-ipad-c-place.png`). **Fix:** cross-app (X1): place the card under the banner, or as a line inside the controls column.

23. **[Polish] Consistency between modes.** "🔍 Dots: on" (face) vs "🔍 Helper dots: on" (pass). "↶ Take back G2" vs "↶ Take back this shot". "Ready" vs "Ready, hide my sea". **Fix:** use "🔍 Helper dots", "↶ Take back G2" and "Ready" in both.

24. **[Delight idea] Face to face — show the incoming aim on the victim's half, live.** While Appa aims, Shakti's half says "Appa is aiming at D4…" and updates with each aim tap. She knows whether D4 is one of hers, which is the groan or grin that calling shots aloud gives at a real table. It adds nothing secret, since Appa says the square out loud anyway.

25. **[Delight idea] End board — one line per boat.** For example: "Your ferry: found on Appa's shot 6, sunk on shot 9 · Appa's canoe: lasted 31 shots". It is already in `S.log` and `S.shots`, and it answers the debrief question "Which shot told you the most?".

26. **[Delight idea] The sinking moment.** When a boat sinks, its icon tips 20° and slides down while the boat greys, one bubble ring spreads, and the victim's half says "⚓ Your canoe sank." It runs about 0.6 s, with its end state shown at once under reduced motion.

### Open question: does the own-fleet strip leak too much?

**Judgement: yes. Remove per-boat damage from the always-visible strip.** At a hit, the strip tells the other player two things they should not know:
- **Which boat.** The four silhouettes keep a fixed order and have lengths 4, 3, 3 and 2, so even upside down the long one is the ferry and the short one is the canoe.
- **Where in the boat.** Hitting an end square versus a middle square, combined with the square fired at and the board edge, often fixes the direction. In the test game, Shakti's G2 hit lit the first square of the ferry, which leaves only G2–G5 (`shots/sb-ff-ipad-c-hit-on-p1.png`).

That saves the shooter 2–4 searching shots per boat, which is the whole skill of the game. The pop animation draws both players' eyes to that square at the moment the shell lands, so it is hard not to read. It also contradicts the app's own rule in pass mode, where the log deliberately does not name the hit boat. A red patch is easy to see from across a flat iPad and needs no reading, so turning or shrinking the strip would not fix it.

**Proposed design.** Each half shows only what the other player already knows. The private detail sits behind a deliberate hold.
1. **"Your fleet" strip = the public picture.** Show the four silhouettes in your colour, dark with ✖ when sunk (that is public), plus a counter: "💥 3 hits on your sea". No per-square red.
2. **Damage per boat lives in Hold to peek.** The peek map already draws hits on your boats. Make it the small edge map from observation 11, with the "look away" cover on the other half. Shakti can still check "is my ferry in trouble?" whenever she likes. It costs one deliberate hold, the same as looking at your own grid behind the lid in the board game.
3. **Keep the emotional beat without the leak.** On a hit, the victim's half says "💥 Appa hit your sea at G2" and the whole strip gives one shake. On a sink, "⚓ Your ferry sank" and that silhouette darkens on both halves, which is public anyway.
4. **Optional house rule "Say which boat is hit"** (some paper rule sets name the ship hit). Put it in setup under Make it yours, default off. When on, the news line names the boat on both halves ("Hit: Appa's ferry"), and the strips show a hit count per boat, still not which square. This gives an easier game for a younger player, chosen openly.
5. **Rules text.** Replace "Your fleet turns red where it is hit" with "Your fleet shows how many hits you have taken. Hold 🙈 Peek to see which boats are hit."
6. **Test.** At every firing state, assert that half *i* contains no element showing per-square hits on player *i*'s fleet unless peek is held. Assert on the DOM (no `.sb-sil.cells i.hit` outside `.ff-own`), as round 4 learned.

---

### Method note for Amazons, Isolation, Domineering

Played with Playwright and real touch taps (`page.touchscreen.tap`). iPad portrait 820×1180 in WebKit, iPad landscape
1180×820 and phone 390×844 in Chromium, plus one reduced-motion run (Amazons). Each run covered: setup, guided turn
(taken on iPad sizes, skipped on the phone), a wrong tap, a full game to the end, Take back mid-game, leave and resume,
end card, Play again. Extra runs: Isolation with 2 players face to face (portrait and landscape), Domineering side by
side, and a short script for Amazons' room count, Show moves cycle and Move it back, Isolation "Queen for orange",
and Domineering head start and a taken square. No page errors in any run.
Scripts: `R6/S4/amiso-play.js`, `R6/S4/amiso-extra.js`. Logs: `R6/S4/logs/`. Screenshots: `R6/S4/shots/` (paths
below are relative to `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S4/`).

## Amazons (observations AM1–AM14 in order)

| Lens | Score | Why |
|---|---|---|
| First 30 seconds | 8 | Setup is short, Quick 8×8 is the default, and the guided turn walks through select, move, shoot. |
| Intuitive play | 7 | Dots for moves and "Move it back" are clear. Arrow targets are drawn as X marks, and the guide hides the piece it talks about. |
| Delight | 6 | The amazon slides and the arrow flies, and the boxed-in amazons glow at the end. The board splitting into rooms, the key moment, is only a line of text. |
| Two-sided | 5 | Play again puts each person's amazons on the other person's edge. The far player has no controls. |
| Visual craft | 7 | The board looks good. Late in the game, identical dark arrow tiles crowd it, and landscape leaves 110 px unused. |
| Consistency | 7 | The shared shell matches Halma and Lines of Action. The resume card and Show moves label differ from Isolation and Domineering. |
| Thinking value | 8 | "Who has more room?" asks for a guess first and shows the count on a second tap, the right pattern. |

1. **[Blocks] iPad portrait, face to face, Play again.** In game 1 Shakti's orange amazons start at the bottom (her edge)
   and Appa's at the top (`shots/amazons-ipad-wk-start.png`). After Play again, Appa goes first, so his teal amazons
   start at the bottom and Shakti's at the top (`shots/amazons-ipad-wk-playagain.png`). Each person's pieces are now
   across the table, and the turned banner faces the wrong person. The family has to swap seats or turn the iPad, which
   the reference app never asks for. LEARNINGS R4 already says to store the far seat by name.
   **Fix:** save `farName` (the second player of the first game) with the game. Add a `topSeat` argument to `E.init(n, topSeat)`
   that puts that seat's amazons on the top rows and the other seat's on the bottom rows. `result` and `space` don't
   depend on the rows, so they stay the same. On Play again, pass `topSeat = players.findIndex(p => p.name === farName)`.
   Old saves keep their board, because the state stores `b`.
2. **[Confusing] Guided turn, steps 2 and 3 (iPad portrait and landscape).** The bubble covers the selected amazon,
   its dashed ring and the square it left (`shots/amazons-ipad-wk-guide1.png`, `shots/amazons-ipad-wk-guide2.png`,
   `shots/amazons-land-guide2.png`). Step 3 says "shoot an arrow from there", and "there" is under the bubble.
   **Fix:** give these steps a placement that keeps the bubble on the half of the board away from both the target
   and the selected amazon, for example `place: 'top'` when the amazon is in the lower half. If TD.guide has no such
   option, see cross-app X2.
3. **[Confusing] Guided turn, the arrow square.** The guide asks her to shoot one square straight ahead of her own amazon
   (`to - n`). The first lesson burns her own path (`shots/amazons-ipad-wk-wrongtap.png`: the burnt square sits right
   above the orange amazon). **Fix:** from `shots`, pick the square closest (in king steps) to any opponent amazon,
   leaving out squares next to her own amazon. Change the text to "Shoot an arrow next to Appa's amazon. It burns
   that square and takes his space."
4. **[Confusing] All sizes, arrow phase.** The squares the arrow can reach are marked with dark X marks
   (`shots/amazons-ipad-wk-guide2.png`, `shots/amazons-phone-midmove-pre.png`). Children read X as "no" or "not
   here". **Fix:** draw the arrow targets as small hollow rings in the mover's colour, with a short arrow notch, so they
   differ from the move dots and don't look forbidden.
5. **[Confusing] Face to face, portrait.** The far player has a turned banner and status line only. Take back, Move it
   back, Show moves and "Who has more room?" are all on the near edge (`shots/amazons-ipad-wk-anim.png`). Appa has to
   reach across and read the button labels upside down. **Fix:** in `.far`, add a compact turned row with
   "↩ Move it back" and "↶ Take back". Show it only on the far player's turn, with the same visibility rules as the near
   buttons (see cross-app X5).
6. **[Polish] Landscape, face to face.** Both banners sit stacked in the right column, the far one upside down right
   above the near one (`shots/amazons-land-move3.png`). It reads as a duplicate, and neither banner is at its owner's
   edge. **Fix:** in the landscape `.lay.face` grid, make the side column a flex column. Put `.far` at the top. Give `.top` `margin-top: auto`
   so the near banner, status and buttons sit at the bottom edge.
7. **[Polish] Landscape.** The board is 628 px wide on an 820 px tall screen. About 110 px below it is empty
   (`shots/amazons-land-move3.png`). The cap comes from `min(100vw, 980px) - 352px`. **Fix:** in landscape, let the board
   width use `calc(100dvh - 96px)` up to `100vw - 360px` (see cross-app X6).
8. **[Polish] Late game and end board, all sizes.** Every burnt square shows the same large diagonal arrow. Late in the
   game the board is a wall of arrows and the amazons are hard to find (`shots/amazons-ipad-wk-end-board.png`,
   `shots/amazons-phone-after-over.png`). **Fix:** draw burnt squares as plain scorched tiles (the dark gradient and a faint
   texture). Keep the arrow icon only on the square of the last shot, which already has a coloured outline.
9. **[Polish] "Who has more room?", second tap.** The count is text only: "Room: Shakti 30, Appa 30 squares they can
   reach first" (`shots/amazons-x-room2.png`). She can't check which squares were counted, so a mismatch with her guess
   can't be discussed. **Fix:** on "Show me the count", tint each empty square at about 25% in the colour of the
   player who reaches it first. Leave squares both reach at the same time plain. Change the text to "Shakti reaches 30
   squares first. Appa reaches 30 first. A guess, not the score."
10. **[Polish] Take back, first tap.** The armed label "Tap again to take back" is wider, so "New game" wraps to a second
    row and the button row moves under the finger (`shots/amazons-ipad-wk-tb-armed.png`). **Fix:** give the twoTap
    button a `min-width` that fits the armed label, or shorten the armed label to "Tap again".
11. **[Polish] After the end, iPad portrait and phone.** Show moves stays on screen, and Play again sits partly below the
    fold: the page is 1242 px on a 1180 px screen and 904 px on an 844 px one (`shots/amazons-ipad-wk-end-board.png`,
    `shots/amazons-phone-after-over.png`). **Fix:** hide Show moves and "Who has more room?" once the game is over.
    Scroll `.game-over` into view with `block: 'nearest'`, as Isolation does.
12. **[Polish] Face to face, pieces.** The crown points up the screen, so the far player sees their own crowns upside
    down (`shots/amazons-ipad-wk-start.png`). **Fix:** use a top-down symbol that reads the same both ways (a
    six-pointed star or a round shield with a dot), as the Round 4 chess pieces do.
13. **[Polish] Start of each turn.** Nothing shows which amazons can move. The first tap is a guess, and a boxed-in
    amazon only says so after a tap (`shots/amazons-ipad-wk-wrongtap.png`). **Fix:** with Show moves on for the mover,
    draw a thin dashed ring around each of the mover's amazons that can move. This is the reference app's pattern A7.
14. **[Delight] The board splits into rooms.** When `E.space(st, true)` first becomes true, only the status line
    changes. This is the moment the game turns into counting, and it passes unnoticed. **Fix:** the first time it is true,
    outline each closed room for 1.5 s in the colour of the side that owns it. Play one soft chime and show the status
    "The board has split into rooms. Count your squares." Then point to "Who has more room?".

## Isolation (IS1–IS13 in order)

| Lens | Score | Why |
|---|---|---|
| First 30 seconds | 7 | Setup defaults to 3 players, which makes the first game long and turns face to face off without saying so. |
| Intuitive play | 8 | Dots, the ring on the mover and the falling tile make each move clear. Wrong taps give a reason. |
| Delight | 7 | The knight hops in an arc and the square it leaves drops away. The end board doesn't show the trap. |
| Two-sided | 5 | The far player gets the banner only. Their knight is upside down, and their piece starts in the near player's corner. |
| Visual craft | 7 | The wood board is clean. Landscape leaves 100 px unused, and the header icon is a thin outline glyph. |
| Consistency | 6 | "Queen for orange" ties a handicap to a colour. The Show moves label and the resume card layout differ from Amazons. |
| Thinking value | 6 | The chips show every player's move count all the time, which answers the coach question for her. |

1. **[Confusing] Setup, all sizes.** With fresh storage the setup opens on 3 players, but "Face to face" is still shown
   as selected (`shots/isolation-ipad-wk-setup.png`). Start then plays side by side without saying why. Three-player
   games ran 42 to 50 moves on the 8×8 board. **Fix:** default Isolation to 2 players. When 3 players is picked, grey
   out the sitting choice and add the line "Face to face needs 2 players."
2. **[Confusing] Setup, "Queen for orange".** The handicap names a colour, not a person (`shots/isolation-x-setup-mixed.png`).
   LEARNINGS R2 asks for handicaps tied to a typed name. **Fix:** label the button "Queen for <first name in the list>"
   and update it as names are typed, as Domineering does for Head start. Store the name and match it in `isQueen`.
   Old `mixed` saves keep the colour-slot rule.
3. **[Polish] Thinking value, chips.** Each chip always shows the live move count, for example "Shakti 22 moves · Appa 2
   moves" (`shots/isolation-x-queen-anim.png`). The first coach question ("Count your moves. Now count the other
   player's.") is answered on screen before she thinks. LEARNINGS R2 flags this for Amazons. **Fix:** chips show the name
   and "out" only. Add a two-tap "🔢 Count moves" button (first tap: "Count your moves and theirs. Say them out loud.",
   second tap: show the numbers). Keep the "Only one move left" status line.
4. **[Polish] Last-move trace.** The trace runs straight from the hole to the knight (`shots/isolation-ipad-2p-wk-move3.png`).
   The L, the thing a 9-year-old is learning, isn't drawn. **Fix:** draw the knight's trace as a dashed L: two squares
   along the longer leg, then one across. Use the same L as the target path in guide step 1. Keep the straight line for
   queen moves.
5. **[Confusing] Face to face, portrait.** The far player sees a turned banner and status only. The move chips, Take back
   and Show moves are on the near edge (`shots/isolation-ipad-2p-wk-move3.png`). **Fix:** copy the chips into `.iso-far`.
   Add a turned Take back that shows on the far player's turn (cross-app X5).
6. **[Polish] Face to face, pieces.** The knight is drawn in side profile, so the far player's knight is upside down
   (`shots/isolation-ipad-2p-wk-move3.png`). **Fix:** in face mode, rotate the far seat's piece 180° inside its own
   group (`inner` gets `rotate(180 50 50)`), or use the top-down horseshoe knight from Round 4 chess.
7. **[Polish] Face to face, start corners.** Seat 0 (Shakti, the near player) starts in the top-left corner by Appa, and
   Appa starts bottom-right by Shakti. Play again swaps them. **Fix:** in face mode, start each piece in the corner on
   its owner's edge. Store `farName` in the save and pass the far seat's start to `compute`. Saves without it keep
   `starts()`.
8. **[Polish] Landscape.** The board is 625 px on an 820 px tall screen. "New game" wraps to its own line in the side
   column (`shots/isolation-land-move3.png`). **Fix:** as AM7. Give the three control buttons equal widths in a
   2-column grid.
9. **[Delight] End board.** Nothing shows why the loser is stuck (`shots/isolation-land-2p-after-over.png`: Appa's
   faded knight with holes around it). **Fix:** when the game ends, draw the loser's 8 jump squares. Put a small red ✕ on
   squares that are holes or occupied, and leave out squares off the board. Add the line "All of Appa's jumps land on holes or off
   the board." The table can then talk through the trap.
10. **[Delight] One move left.** When a player drops to 1 move, the status says so in text only. **Fix:** pulse their
    chip and piece once in their colour, with one soft "tick". Do it once per player per game.
11. **[Polish] Header and home tile icon.** ♘ renders as a thin outline glyph next to the colour emoji of other games
    (`shots/isolation-ipad-wk-setup.png`). **Fix:** use a common emoji (🐴) or the game's own SVG knight.
12. **[Polish] Show moves label.** Isolation and Domineering say "Show moves: on/off". Amazons says
    "👀 Show moves: everyone / Shakti / Appa / nobody" with a per-player cycle (cross-app X7). **Fix:** use the
    per-player cycle and the 👀 label here too.
13. **[Polish] Resume card.** "A game is still going" sits above the full setup form, so Continue and Start compete on
    one screen (`shots/isolation-ipad-2p-wk-resume-card.png`). Amazons shows the card alone
    (`shots/amazons-ipad-wk-resume-card.png`). **Fix:** show only the resume card, and let "New game" reveal the form.

## Domineering (DO1–DO11 in order)

| Lens | Score | Why |
|---|---|---|
| First 30 seconds | 8 | One rule (↕ or ↔) on the banner, a short guided turn, and the preview-then-confirm tap. |
| Intuitive play | 8 | The see-through domino shows what a tap will do, and taps snap to a fitting spot. The Show moves tint is hard to read. |
| Delight | 6 | Dominoes land with a soft drop, and the last one glows at the end. Nothing shows how much a move blocked. |
| Two-sided | 6 | The pieces read the same from both sides. The far player has no counts or controls, and the end scroll hides their banner. |
| Visual craft | 7 | The dominoes look solid. The whole-board tint changes colour every turn, and landscape leaves space unused. |
| Consistency | 7 | Head start by name matches the R2 pattern. "That square is taken." lacks the next step. |
| Thinking value | 6 | "places left" counts are always on screen, so the coach's counting question is answered for her. |

1. **[Confusing] Guided turn, step 2 (iPad portrait).** The glow ring marks one square. The bubble covers the lower
   half of the two-square see-through domino and its "tap" label (`shots/domineering-ipad-wk-guide1.png`). She is told
   to tap the domino and sees one square. **Fix:** target the ghost (`prevG.firstChild`, the `.dm-prev` group) in step 2
   and place the bubble on the other half of the board (cross-app X2).
2. **[Polish] Show moves tint, all sizes.** Every square where a domino fits is tinted in the mover's colour. Early on,
   the whole board turns peach, then green, every turn. The useful information is in the few squares left plain
   (`shots/domineering-land-wrongtap.png`, `shots/domineering-land-move3.png`, `shots/domineering-phone-move3.png`).
   **Fix:** invert it. Leave squares that fit plain, and give squares where no domino of the mover fits a soft grey hatch.
   The board then stays still, and the hatching grows as the game closes.
3. **[Polish] Thinking value, counts.** "Shakti ↕ 23 · Appa ↔ 25 places left" is always on screen
   (`shots/domineering-ipad-wk-midmove-pre.png`). The first coach question is the count itself. **Fix:** hide the numbers
   behind a two-tap "🔢 Count places" button (ask, then show), as in IS3. Show both final counts in the end line.
4. **[Confusing] Face to face, end of game (iPad portrait).** `over.scrollIntoView` scrolls the page by 85 px. The far
   player's turned banner slides under the sticky header and their status line is cut off
   (`shots/domineering-ipad-wk-end-board.png`). **Fix:** in face mode, don't scroll. Make the over row fit instead:
   reduce `layout()` maxH by the over block's height when the game is over, so the page stays within 1180 px. Isolation
   has the same code path, so apply the fix there too.
5. **[Polish] See-through domino label.** The word "tap" in dark text across the ghost covers the centre line. It is
   upside down for the far player (`shots/domineering-ipad-wk-midmove-pre.png`, `shots/domineering-land-wrongtap.png`).
   **Fix:** replace it with a ✓ in a small white circle, which reads the same from both sides.
6. **[Polish] Taken square.** The status "That square is taken." ends without the next step
   (`shots/domineering-x-taken.png`). LEARNINGS R3 says status lines end with the next tap. **Fix:** "That square is taken.
   Tap an empty square."
7. **[Delight] End board.** The end screen says "Appa has no room for a side-to-side domino". The board doesn't show the
   leftover squares or the winner's spare place (`shots/domineering-ipad-wk-end-board.png`: Shakti 1, Appa 0).
   **Fix:** when the game ends, outline every empty square in white. Draw the winner's remaining legal spots as
   dashed ghosts in their colour, with the line "Shakti still had 1 place. Appa had none." This shows the "save a
   safe spot" idea from the tips.
8. **[Delight] Blocking.** After each domino, when Show moves is on for the mover, float a small "−2" in the other
   player's colour for 0.8 s if the move took 2 or more of their places. It shows the result of her own move
   (LEARNINGS R1 allows that) and makes the tip "one domino can block two" visible.
9. **[Polish] Landscape.** The board is 628 px on an 820 px tall screen. "places left" wraps to its own line under the
   chips (`shots/domineering-land-move3.png`). **Fix:** as AM7. Put the unit in each chip: "Shakti ↕ 19 places".
10. **[Polish] Face to face, far player.** The far block holds a turned banner and status only. The counts and
    Take back are on the near edge (`shots/domineering-ipad-wk-midmove-pre.png`). **Fix:** as IS5 (cross-app X5).
11. **[Polish] After the end, phone.** Show moves stays on screen, and Play again sits partly below the fold: the page
    is 884 px on an 844 px screen (`R6/S4/logs/domineering-phone.log`). **Fix:** hide Show moves when the game is over.
    The same applies to Isolation.


---

### Method note for Dots and Boxes, Pop Chain, Code Breaker

Played in full with real touch taps: Dots at iPad portrait (WebKit, face to face, guide taken), iPad landscape (face to face,
guide skipped), phone (3 players side by side; and 2 players face to face); Pop Chain at iPad portrait (WebKit, guide taken),
landscape and phone (3 players); Code Breaker at iPad portrait (WebKit, Team, guide taken), landscape (Race) and phone
(3 players, One sets / others break, 3 full rounds). Each run covered Take back, leave and Continue, end card, Play again.
Scripts: `R6/S4/dots-*.js`, `popchain-*.js`, `codebreaker-*.js`. Screenshots: `R6/S4/shots/` (paths below are relative to
`/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S4/shots/`). No console or page errors in any run.

---

## Dots and Boxes

| Lens | Score | Why |
|---|---|---|
| First 30 seconds | 8 | Offer card plus a status line that always ends in the next tap; setup has four groups of options before Start. |
| Intuitive play | 8 | Warn + dashed line is clear; the last line drawn is hard to spot; the far player has no score or controls. |
| Delight | 7 | Line grows, box lands, winner's boxes light in turn; no moment for the chain capture that decides most games. |
| Two-sided / table | 6 | Far player gets a turned banner and status only: no score, no Warn, no Take back; box letters upside down for them. |
| Visual craft | 8 | Clean paper board; Play again falls below the fold on iPad portrait face to face. |
| Consistency | 8 | Same scorebar, banner, armed Take back as other boards; setup guide is a checkbox here, a button in Sea Battle. |
| Thinking value | 9 | Warn teaches the third-side rule; status names "no safe lines left" and asks "which group is smallest?". |

1. **DB1 [Confusing] iPad portrait, face to face, any state** — the far player (top) gets only a turned banner and status
   line. The scorebar, `⚠️ Warn Appa` and `↶ Take back` sit on Shakti's edge, upright for her
   (`dots-ipad-webkit-ff-take-undo-armed.png`). Appa reads his own score upside down and has to reach across to turn his
   Warn on. This breaks the research rule that each player's things sit on that player's edge. — Fix: in `.dots-far`, add a
   compact score line (`Appa 9 · Shakti 7`) before the status, and a second Warn button for the far player that only
   toggles the far player's preference (`warnOn(players[1])`). Take back can stay shared.
2. **DB2 [Confusing] iPad portrait, face to face, boxes claimed** — box letters are drawn upright for the near player, so
   Appa sees his own boxes as "∀" (`dots-ipad-boxpop.png`, `dots-ipad-webkit-ff-take-after-card.png`). — Fix: when
   `sitFace`, rotate each box's `<text>` 180° about the box centre if the owner is the far player
   (`transform="rotate(180 cx cy)"`), so each player reads their own boxes upright.
3. **DB3 [Confusing] Phone, 3 players** — box letters use the first letter of the name; Appa and Amma both show "A"
   (`dots-phone-chromium-skip-end-board.png`, Amma's purple A). Only the tint tells them apart, and the tint is 35% opacity.
   — Fix: when two players share an initial, use two letters (`Ap`, `Am`), or draw the player's dot shape in the box.
4. **DB4 [Polish] iPad portrait, face to face, end of game** — `Play again` sits at y≈1175 of 1180, mostly below the fold;
   only Take back is visible under the board (`dots-ipad-webkit-ff-take-after-card.png`). The family has to scroll to find
   the next step. — Fix: in face mode put Play again and Change players in the `.td-bot` row beside Take back (same row
   height as in play), or reduce the face-mode board width by the 60 px the end row needs.
5. **DB5 [Confusing] Setup, 3 players** — "Face to face" stays selected when 3 players are chosen, then is silently ignored
   (`dots-ipad-webkit-setup.png`). — Fix: disable the Face to face button with 3 players and show "Face to face is for 2
   players" under it, as Sea Battle does for 3.
6. **DB6 [Polish] All sizes, during play** — the last line drawn is marked only by stroke width 12 vs 8
   (`dots-ipad-webkit-ff-take-undo-armed.png`: hard to tell which teal line is newest). After a pass, the next player asks
   "what did you just draw?". — Fix: draw a short-lived halo on the last line (white 4 px outline under the coloured
   stroke) that stays until the next move, and dim it, not remove it, after a box is closed.
7. **DB7 [Delight idea] Warn state** — the dashed line shows which line is risky but not which box it gives away
   (`dots-ipad-warn.png`). — Fix: while a line is pending, tint the box(es) that would get their third side with a pale
   warning fill and a small "3" in the corner. She sees the reason, not only the rule.
8. **DB8 [Delight idea] Chains near the end** — the decisive moment (one player opening a long chain, the other taking 4–6
   boxes in a row) passes with the same per-box pop. — Fix: when a player closes the 3rd box in one turn, show a small
   counter on the status line ("Chain: 3 boxes") that grows with each box; at the end of the turn the debrief question
   "Did anyone leave boxes on purpose?" now has a visible event to point to.
9. **DB9 [Polish] iPad landscape, face to face** — both banners (turned and upright) stack in the right column, saying the
   same thing 40 px apart; the turned status wraps after "Tap the gap between two dots to" (`dots-land-chromium-ff-skip-mid.png`).
   With the iPad flat in landscape the players sit at the long edges, so the far copy belongs above the board, not beside the
   near copy. — Fix: in landscape face mode, put `.dots-far` in a row above the board spanning both columns, or drop the far
   copy and turn the whole side panel toward the near player only when not in face mode.
10. **DB10 [Polish] Guided turn, face to face** — the offer card covers the far player's banner, and step 3 ("Your go,
    Appa") is upright for Shakti, upside down for Appa (`dots-ipad-webkit-ff-take-start.png`,
    `dots-ipad-webkit-ff-take-guide2.png`). — Fix: shared (see cross-app X2); in this game, place the offer card over the
    board's centre instead of the top edge.
11. **DB11 [Polish] Resume card** — "Shakti, Appa: 14 lines drawn on the 4×4 board" (`dots-ipad-webkit-ff-take-resume-card.png`)
    omits the score and whose turn. — Fix: "Shakti 2 · Appa 1 boxes. Appa's turn. 14 of 40 lines drawn."

## Pop Chain

| Lens | Score | Why |
|---|---|---|
| First 30 seconds | 8 | Hint line under the board names the first tap; offer card; holes per square explain capacity without words. |
| Intuitive play | 8 | Wobble/ring on one-hole-left squares and "That square belongs to Shakti" are clear; score is unlabelled orbs. |
| Delight | 8 | Call-your-pops pause, orbs hopping, outlined captures and a summary line give the table something to talk about. |
| Two-sided / table | 6 | No face-to-face option although the board is symmetric and turn-based; everything faces one edge. |
| Visual craft | 8 | Strong board; Play again below the fold on iPad portrait; orbs can arc outside the frame in landscape. |
| Consistency | 8 | Same controls row and armed Take back; Skip to the end replaces Take back during a chain as in sowing games. |
| Thinking value | 9 | Calling the pop before it runs is the best thinking aid in the slice. |

1. **PC1 [Confusing] iPad portrait WebKit, long chains** — a 72-pop chain took 39.8 s to settle in WebKit and 8.0 s in
   Chromium (`popchain-chaintime.js`; frames `popchain-ipad-webkit-bigchain-1500.png`: 1.5 s after the tap the first square
   had not popped yet). In a full WebKit game 6 of 67 turns ran longer than 20 s. The code's 6 s cap only sets `rush`, which
   stops new hops; hops already in flight run to the end at whatever frame rate the device manages. Headless WebKit renders
   in software, so the real iPad will be faster, but the cap should not depend on frame rate. — Fix: in the chain loop, when
   `el > 6000`, call `rushNow()` (which also calls `TD.fx.skip()`), and check the elapsed time inside the per-pop loop as
   well as per wave. Verify on the iPad that no chain exceeds about 6.5 s.
2. **PC2 [Confusing] All sizes, scorebar** — the numbers are orb counts with no unit (`popchain-land-chromium-skip-mid.png`:
   "Shakti 5 · Appa 5"). The goal is "last player with orbs", so a 9-year-old will read 5 as squares or points. — Fix: show
   `5 ●` with a small orb in the player's colour after the number, and say "orbs" once in the hint line on the first turn.
3. **PC3 [Polish] During a chain** — the line under the board is empty while the chain runs (`popchain-land-chromium-skip-chain0.png`);
   the call she just made has no visible anchor, and nothing says a tap on the board finishes it. — Fix: during a chain show
   "Shakti's chain: 3 pops… (tap the board to skip)" and update the count per wave.
4. **PC4 [Polish] iPad portrait, end of game** — `Play again` is at y≈1160 of 1180 behind Take back
   (`popchain-ipad-webkit-take-end-board.png`). — Fix: when `over`, hide Take back's row or move Play again into `.pc-ctrl`
   in place of New game, so the end row has the same height as the play row.
5. **PC5 [Polish] End of game** — full squares that never popped stay on the board (four squares with all holes filled in
   `popchain-ipad-webkit-take-end-board.png`), because the chain stops once one player owns every orb. It looks like a missed
   pop. — Fix: when the chain stops for `allMine()`, give the remaining full squares a single soft pop (no hops) and show
   them as "would pop" with a faint ring, or say in the summary "The chain stopped: Appa owns every orb."
6. **PC6 [Polish] Play again in WebKit** — particles from the previous win's burst are still on the new empty board
   (`popchain-ipad-webkit-take-again.png`, teal dots in the centre). — Fix: call `TD.fx.skip()` and `TD.fx.unglow(grid)` at
   the start of `play()`.
7. **PC7 [Polish] iPad landscape, chain** — an orb hopping down from the top-left corner arcs out past the frame into the
   page margin (`popchain-land-chromium-skip-chain0.png`, orb at the frame's top-left outside the board). — Fix: for hops
   between vertically stacked cells in the turned layout, flip the arc's bulge toward the board centre, or cap `height` at
   the distance to the frame edge.
8. **PC8 [Confusing] Guided turn step 2** — "A full square pops. A corner holds 2 orbs, an edge 3, a middle square 4"
   (`popchain-ipad-webkit-take-guide1.png`) explains capacity in numbers while the board already shows it as holes. — Fix:
   "Count the holes. A full square pops: its orbs jump next door and turn your colour." and point at an edge square while
   saying it.
9. **PC9 [Polish] Last-tap marker** — after a pop the dashed outline stays on the now-empty square the player tapped
   (`popchain-ipad-webkit-take-foreign.png`, row 1 col 2), which reads as "this square is special". — Fix: keep the dashed
   outline, and add the tapper's colour to the dash so it reads "Shakti tapped here".
10. **PC10 [Polish] No face-to-face option** — Dots, Isolation and Domineering offer face to face; Pop Chain, with the same
    kind of symmetric board, does not, so on a flat iPad the far player reads every message upside down. — Fix: add the
    Dots pattern: a "How are you sitting?" segment and a turned copy of banner + message above the board for 2 players.
11. **PC11 [Delight idea] Call your pops** — after the chain the summary asks "Was the call right?" but the call itself is
    only spoken. — Fix: during the call pause, let the player tap the squares she predicts will turn her colour (light
    outline), then compare with the outlined `took` squares after the chain ("You called 3 of 4"). Keep it optional: a
    second tap on the popping square still fires straight away.

## Code Breaker

| Lens | Score | Why |
|---|---|---|
| First 30 seconds | 7 | Three option groups at setup; the guide is short and correct, but on iPad its last bubble covers the row it explains. |
| Intuitive play | 7 | Keypad, safe and Does it fit? are clear; the notes strip looks like a second keypad and its "sure" state is hidden. |
| Delight | 6 | Pegs drop and count up; the crack itself happens in a small log row while the big safe sits empty. |
| Two-sided / table | 7 | Pass covers name the receiver and wait for a tap; secret never in the DOM; one cover is unnecessary. |
| Visual craft | 7 | iPad portrait leaves two thirds of the log column empty and wraps the tools row; phone log shows about 2 rows. |
| Consistency | 7 | Round card colour belongs to the breaker while the text credits the code maker; header labels change by width. |
| Thinking value | 9 | Does it fit? (question first, answer second) names the exact clue a guess breaks. |

Secrecy check (One sets, 3 players, three rounds): at both pass covers, on the break screen and on the resume card the
secret was absent from `document.body.innerText` and from every attribute. Covers name the next player and wait for
"I'm Appa, show me".

1. **CB1 [Blocks] iPad portrait, guided first guess step 3** — the bubble "Each 🎯 peg is a right digit in the right
   place…" is placed at the top of the 1,000 px log column and covers the only log row, the one with the pegs it explains
   (`codebreaker-ipad-webkit-g3.png`). For about 1 s before that the same text sits beside the Guess button
   (`codebreaker-ipad-webkit-team-take-guide2.png`). On the phone the log is short, so the bubble sits below it and works
   (`codebreaker-phone-chromium-g3.png`). — Fix: target `.cb-row.newest` instead of `.cb-log`, so the ring is one row high
   and the bubble goes below it.
2. **CB2 [Confusing] All sizes, notes strip above the keypad** — a row of ten digit buttons sits directly above a keypad of
   the same digits in the same style (`codebreaker-land-chromium-race-skip-after2.png`). A child will tap a note digit to
   enter a guess, and the label says "tap to cross out" while a second tap turns the digit green ("sure"), which is never
   shown. — Fix: restyle the notes as paper chips (cream, smaller, dashed border) and move them into the log column header
   on iPad (`Notes: 0 1 2 … 9`); label "Tap: ✗ not in code · tap again: ✓ in code · again: clear".
3. **CB3 [Delight idea] Cracking the code** — on the winning guess the big safe at the top empties, and the win shows as a
   green row and a small burst in the log (`codebreaker-ipad-chromium-win-mid.png`); the banner still reads "Shakti's guess"
   until the card. — Fix: on a crack, fill the safe with the code, change the lock to 🔓, swing the safe's door (a 0.4 s
   rotateY on `.cb-safe`), and set the banner to "Cracked by Shakti!" at once. The safe is the visual centre of the game;
   the payoff should happen there.
4. **CB4 [Confusing] One sets, round card** — "Cracked in 6 guesses / Shakti scores 6" on Amma's purple
   (`codebreaker-phone-chromium-set-skip-over0.png`). The colour says Amma won; the text credits Shakti. — Fix: use the code
   maker's colour and write "Amma cracked Shakti's code in 6 guesses. Shakti scores 6 (1 point per guess)."
5. **CB5 [Polish] One sets, after Lock** — a second full-screen cover "Pass to Appa / I'm Appa, show me" follows the lock
   (`codebreaker-phone-chromium-set-skip-locked-cover0.png`), though nothing secret is on screen any more. It adds a step for
   every round and implies a secret for Appa. — Fix: replace it with a short in-place card "🔒 Code locked. Appa guesses
   first" with one Start button, no 🙈.
6. **CB6 [Confusing] Phone, log height** — with the scorebar (One sets) the log has room for about 2 rows
   (`codebreaker-phone-chromium-set-skip-after2.png`); by guess 5 the clues she needs to compare are scrolled out of view.
   — Fix: on phones, fold the notes strip into a "Notes" button that opens a one-row sheet, and give the freed 60 px to the
   log; or show the log above the safe once there are 3+ guesses.
7. **CB7 [Polish] iPad portrait, layout** — the log column is two thirds empty for most of the game, while the tools row
   wraps "Give up" onto its own line (`codebreaker-ipad-webkit-team-take-solved-board0.png`). — Fix: in the left column
   reduce keypad key height from 88 px to 76 px so the three tools fit one row; in the empty log space show the clue legend
   (🎯 / 🔄 with a one-line example) until 3 guesses exist.
8. **CB8 [Polish] Does it fit?** — the answer names "guess 1 (Shakti's 4 6 0 2)" but the log row is not marked
   (`codebreaker-land-chromium-race-skip-fit-a.png`); the answer also pushes the keypad down by about 90 px. — Fix: outline
   the named row in red while the answer shows, and reserve the answer's height (min-height on `.cb-fit`) so the keypad does
   not move under the finger.
9. **CB9 [Polish] Race, notes** — Race keeps notes per player ("Shakti's notes"), but they show on the shared screen on her
   turn, so the other player reads her deductions (`codebreaker-land-chromium-race-skip-after2.png`). — Fix: in Race, show
   the notes folded ("Notes: 3 marked · Show") and open them while held, like Sea Battle's Hold to peek.
10. **CB10 [Polish] Winning guess, WebKit timing** — from the winning tap to the end card took 3.2 s and, in one of three
    WebKit runs, 6 s (Chromium: 2.0 s), with the green row showing 🎯0 🔄0 while pegs were still due
    (`codebreaker-pegs2.js`, `codebreaker-ipad-webkit-team-take-solved-board0.png`). — Fix: add the `win` class to the row
    only after `runPegs()` resolves, and cap the crack sequence at 1.5 s with `TD.fx.skip()`.
11. **CB11 [Delight idea] End screen** — the debrief asks "Which guess taught you the most?", but the end screen gives no
    way to see it. — Fix: on the end screen, add to each log row how many codes still fitted after it (from `allCodes` and
    `fitsAll` over the first i guesses), e.g. "5040 → 1440 → 264 → 18 → 2 → 1". The row with the biggest drop answers the
    question, and it makes "a guess that splits the codes" concrete.
12. **CB12 [Delight idea] Guide step 3 reads the real clue** — the guide explains pegs in general terms. — Fix: use the
    actual first clue: "1 2 3 4 got 🎯0 🔄1: one of these digits is in the code, in another place."

---


## 3. Cross-app observations (for the platform fixer)

Merged from the three parts. The game ids in brackets show where each was seen.

- **C1 Taps on Draggable pieces arrive as synthetic clicks with `clientX = clientY = 0` on touch** (SB1, SB8). In WebKit, a tap on a Draggable button produced its click only during the next tap. Any game that reads click coordinates on an element given to `TD.fx.drag` gets a tap at the top-left corner. **Fix:** add an `onTap(x, y, e)` option to `TD.fx.drag`, fired from Draggable's `onClick` with `this.pointerX - scrollX, this.pointerY - scrollY`. Note it in the td-fx header. Then check Checkers, Halma, Lines of Action and Turtle Code with `touchscreen.tap`, since they read `e.clientX` near their drag code. In `.dev/test-all.js`, use `page.touchscreen.tap` for at least one tap per draggable game.
- **C2 Face-to-face overlays face the near player only** (SB3, SB4, SB20, DB10, part A X2/X3, part B X2). The offer card sits over the far player's half or banner. TD.guide dims and blocks the far player's half, so the far player cannot play during the near player's guide. Bubbles are upright even when the halves are turned ±90°. The end card faces one person, so a far winner reads "Appa wins!" upside down. **Fix:** `TD.guide(steps, { scope, rot })` dims only inside `scope` and draws the bubble inside it, turned by `rot`. `TD.offerGuide(…, { anchor })` places the card at the board centre or beside the near banner. `TD.gameOver({ face: true })` adds a turned copy of the title, sub-line and one Talk question in the top half of the card (portrait), or two side panels turned ±90° (landscape).
- **C3 The far player gets a banner but no counts or controls** (AM5, IS5, DO10, DB1). **Fix:** a shared `.td-far` row (turned 180°) holding that player's count chip and their own Take back / Warn buttons, shown on their turn.
- **C4 Keep seats by name on Play again in face to face** (SB6, AM1, IS7). **Fix:** a helper such as `TD.seats(save, players)` that stores `farName` and returns the seat order for the next game while the first player changes, plus a suite check that the far half's name is unchanged after Play again.
- **C5 The sitting choice and the player count disagree** (SB7, IS1, DB5). Fresh setup opens on 3 players with Face to face selected, then quietly plays another mode. **Fix:** put the "How are you sitting?" segment in `TD.playerSetup`. Grey out Face to face for 3 players. Default to 2 players + Face to face on an iPad and to Pass on a phone under 600 px. Hide Face to face on phones for games whose halves don't fit (Sea Battle).
- **C6 Guide bubbles cover what they explain** (AM2, DO1, CB1). **Fix:** an `avoid` option (elements the bubble must not cover), with a default of placing the bubble on the opposite half of the screen from the target. Each guide step that waits for a game result should use `until` so it can't advance when the tap did nothing (SB1, guide step 3).
- **C7 The guided turn can be started in two places** (part B X1; Sea Battle has a setup toggle). **Fix:** keep the offer card only, and make it the same in every game.
- **C8 Resume cards differ in title and layout** (part A X4, SB21). **Fix:** one `TD.resumeCard` with the same title, who is playing, whose turn it is, Continue and New game, and the setup form hidden until New game.
- **C9 End-of-game layout** (part B X3, part A X8, AM11, DO11, DB4). Play again falls below the fold, and aid toggles stay on screen after the end. **Fix:** the end controls replace the play controls in the same row height, and aid toggles hide at game over.
- **C10 Landscape boards stop at about 628 px on 1180×820** (part A X6). **Fix:** let `main` be wider for board games in landscape.
- **C11 Show moves differs between games** (part A X7). **Fix:** one shared per-player cycle control with the 👀 label.
- **C12 Numbers without units** (part B X4). **Fix:** a `TD.scorebar(players, { unit })` option.
- **C13 Header labels change with width** (part B X5). **Fix:** keep "How to play" at a smaller font on the phone. Drop the game icon before cutting the title.
- **C14 Animation budgets depend on frame rate** (part B X6, PC1). Pop Chain's 6 s cap and Code Breaker's crack ran 3–6× longer in WebKit. Sea Battle's shell took over 1.5 s to land in headless WebKit against 0.65 s in Chromium. **Fix:** `TD.fx.budget(ms)`, which calls `skip()` on wall-clock time. Confirm the real-iPad timings.
- **C15 Play again should clear leftover effects** (part B X7). **Fix:** call `TD.fx.skip()` in the shared Play again path.
- **C16 Home tiles say "Pass the iPad"** for games that default to Face to face (part A X1). **Fix:** show a "Face to face" badge where a game offers it.
- **C17 Debrief questions about a tool that was never used** (part A X9). **Fix:** a `when` condition on debrief items.
