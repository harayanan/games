# R6 review, slice S3: Pallanguzhi, Oware, Tigers and Goats, Nine Men's Morris, Tablut, Surakarta, Star Halma, Lines of Action

Screenshot paths are relative to `S = /tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S3-work/shots/`. The video
contact sheets are in `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S3-work/vid/` (one frame every 250 ms).
Suffixes: `-ipad-wk` = 820×1180 WebKit, `-land` = 1180×820 Chromium, `-phone` = 390×844 Chromium.

How I played: real touch taps (and CDP touch drags) through Playwright. A move picker read the saved game and chose
legal moves, preferring captures. Every game ran from setup to the end card at all three sizes, 23 full games in total.
Each run covered the guided turn once (taken in landscape, skipped elsewhere), leave and Continue after move 6, the end
card, "Look at the board first", Take back after the end, and Play again. The exception is 3-player Halma, which I
stopped at move 275 because a 3-player full game is long. I staged extra positions for a mill take, an Oware capture,
a Pallanguzhi pasu and a Halma win. No console errors in any run. The test box had a load average of 25 to 42 during
all runs, so animation timings here are a lower bound.

## 1. Slice summary

The eight games are correct, finish cleanly and look crafted. The tigers' jump, Surakarta's loop trip with its drawn
track, and Oware's one-seed-at-a-time sowing are strong moments. The weak points are below.

1. **Pallanguzhi sowing is too fast to follow.** The whole turn has a fixed 2.5 s budget, so a relay turn drops a seed
   about every 100 ms.
2. **The far player gets less than the near player.** Their score card is upside down. Surakarta's "Show me" sits on
   the near edge. The guided turn and the "First time?" card face the near player only. Two-player Halma has no
   face-to-face mode.
3. **Captures happen without the board showing the rule.** Tablut's sandwich leaves no trace, LOA captures without a
   word, Oware never says why "2 or 3" counted, and Morris pieces that are safe in a mill carry no lock, although the
   rule picture shows one.

**Top 3 to fix in the slice**
1. Pallanguzhi (and Oware's long sows): pace the sowing per seed and pause at each pick-up instead of fitting the whole
   turn into 2.5 s. Let her commit a prediction ("tap where the last seed lands") so the count-first question becomes
   something she can check.
2. Far-player parity in the board-game shell (Tigers, Tablut, Surakarta, Morris): turn the far card, put "Show me" on
   the mover's edge, and add face-to-face to 2-player Halma.
3. Make each capture rule visible at the moment it fires: a sandwich bracket in Tablut, locks on mill pieces in Morris,
   a capture line plus news in LOA, "made 3, then 2" in Oware.

---

## 2. Per game

Lens scores, in order: First 30 s / Intuitive play / Delight / Two-sided / Visual craft / Consistency / Thinking value.

### Pallanguzhi: 8 / 6 / 6 / 8 / 7 / 6 / 8
First 30 s: the guide's three steps teach tap, count, watch. Intuitive: the rings mean too many things and relays rush
past. Delight: seeds hop nicely, but a relay is a blur. Two-sided: each edge has its own controls. Visual: the phone
board is small. Consistency: its toggle is named differently from Oware's. Thinking: the Count-first question is good.

1. [Confusing] iPad portrait, Slow, a relay turn. A whole turn of about 4 laps took 2.5 s. One 250 ms frame shows a
   whole 5-seed lap done ("In hand: 4" then "In hand: 5"), so the pick-ups flash past (`vid/pz-sheet1.png`, rows 3 to
   5). A 9-year-old cannot see which pit was picked up or why the turn went on, and that is the game's main rule. Fix:
   give each seed a minimum hop time (Slow 220 ms, Fast 120 ms). Pause 450 ms at each pick-up, with the picked-up pit
   pulsing and the "In hand" pill showing "+5". Cap the turn at 8 s (Slow) or 4 s (Fast), and only compress laps after
   the second. Skip and tap-to-finish stay as they are.
2. [Confusing] Ring vocabulary. One board can show six marks: orange rings (pits you can tap), a gold ring (chosen pit),
   a solid white ring (landing pit), a dashed white ring (next pit), a dashed white ring for "where the last turn
   started", and teal rings for the other player's pits (`pallanguzhi-q-check-ipad.png`, `pallanguzhi-f-anim2-ipad-wk.png`).
   Two of them are the same dashed white. Fix: show at most 3 kinds at once. Hide the last-turn dashed ring while the
   chosen pit is gold. Make the "next pit" mark a small arrow or chevron above the pit, not a ring. Name each mark in
   the line ("lands in the white ring; the pit after it has 5").
3. [Delight idea] Count-first asks "Where will the last one land?" but she cannot answer on the board
   (`pallanguzhi-d-question0-ipad-wk.png`). Fix: after the first tap, let her tap the pit she predicts (it gets a
   pencil-dot mark), then tap her pit again to sow. When the last seed lands, show "✓ You counted right" or "It landed
   one further on. Count again next time?". This fits R2's lesson that a one-tap prediction makes surprise visible.
   Nothing is stored.
4. [Confusing] Reduced motion. With the OS Reduce Motion setting on, the turn completes at once (R5 design). In a
   mancala game the sowing is the information, not decoration, so a parent with Reduce Motion on gets an unreadable
   game. Fix: under reduced motion, step the counts pit by pit (no flying seeds, number change plus pit outline only,
   200 ms per pit).
5. [Polish] iPad portrait, during sowing. The mover's banner switches between the classes `on wait` and `on` on every
   update. The text flickers between white and brown (#7a6a58) on the orange banner, which is 1.4:1 contrast, for the
   whole sow (measured with `contrast.js`; `pallanguzhi-v-sowing-status-ipad-ct.png`). Fix: never add `wait` to the
   line that has `on`. The sowing line for the mover stays white on their colour.
6. [Polish] Phone 390×844. The pits are about 40 px drawings and the counts under them are 9 to 10 px. About 220 px of
   empty space sits under the controls (`pallanguzhi-d-question0-phone.png`). Fix: on screens 520 px wide or less, let
   the board use the full width (16 px margins), with count badges at 14 px. Move Slow/Fast into the How-to-play drawer
   or onto the far line on phones.
7. [Polish] iPad portrait, end of game. The far controls disappear and the board jumps up about 40 px (compare
   `pallanguzhi-d-question0-ipad-wk.png` with `pallanguzhi-m-after-ipad-wk.png`). The winner's store gets a square gold
   rectangle inside the rounded store, which looks pasted on. Fix: keep the far control row's height at the end, or
   put a turned "Play again" there for the far player. Draw the winner glow as the store's own rounded outline in gold.
8. [Confusing] End of game. There is no Take back after the end (Tigers, Tablut, Surakarta, Halma and LOA all offer
   it), and all 14 pits show 0 because the leftover seeds were moved into the stores (`pallanguzhi-m-after-ipad-wk.png`).
   The family cannot look back at the last move. Fix: keep Take back after the end, as in the board games. Before the
   final flight, label the leftover seeds "kept by Appa: 3" on the board.
9. [Polish] Face to face, first start. The "First time? Want a quick guided turn?" card covers the far player's Count
   first and Take back buttons (`pallanguzhi-start-ipad-wk.png`). See cross-app C1.
10. [Polish] Landscape, guided step 2. The bubble covers the near store and the count badge under the chosen pit, while
    the text asks "Where does the last one land?" (`pallanguzhi-c-guide1-land.png`). Fix: put the bubble above the
    board in landscape, where there is about 130 px of room.
11. [Delight idea] Pasu has no moment of its own. The pit flashes, and four seeds fly. Fix: float a short label
    "Pasu! 4 → Appa" over the pit for 700 ms with the `place` sound. It names the rule in the family's word every time
    it happens.

### Oware: 8 / 7 / 7 / 8 / 7 / 6 / 8
First 30 s: the guide covers sowing and capture. Intuitive: Check my count is excellent, but the post-sow pause is
unexplained. Delight: the capture flight is satisfying. Two-sided: good. Visual: low contrast while sowing, small on a
phone. Consistency: "Show moves" here means what "Count first" means in Pallanguzhi. Thinking: strong.

1. [Delight idea] Capture moment (`vid/ow-cap-sheet.png`, rows 5 to 6). The two caught pits light in orange and empty
   one after another, and the line says "Shakti captured 5 🌰.", which is good. The rule itself ("2 or 3 in their row,
   then keep going back") is never shown. Fix: before the seeds fly, pop the badge of each caught pit ("3 ✓", then
   "2 ✓") for 300 ms. Make the news line "The last seed made 3. The pit before had 2. Shakti captured 5."
2. [Confusing] After the last seed lands, the line stays at "Appa is sowing: 0 🌰 left" for about 0.5 to 1 s, with the
   gold ring still on the last pit and Skip showing (`oware-h-mid50-ipad-wk.png`). "0 left" reads like a broken
   counter, and this is the moment to teach the capture check. Fix: when the hand is empty, say what happens: "Landed
   in Appa's own row: no capture." / "Landed on 4 in Shakti's row: no capture (needs 2 or 3)." / "Made 3: capture!"
3. [Polish] Same flicker as Pallanguzhi #5: the mover's line flips between `on wait` and `on` while sowing, so brown
   text on orange alternates with white (`contrast.js` output; `oware-v-sowing-status-ipad-ct.png`). Fix as in
   Pallanguzhi.
4. [Polish] After Check my count, the capture pits get solid white rings, the landing pit gets a dashed gold ring, and
   the start of the last turn keeps its own dashed ring (`vid/ow-cap-sheet.png`, row 2). Two dashed rings with
   different meanings sit side by side. Fix: as in Pallanguzhi #2, show at most three marks and name them in the line
   ("white rings: the pits you would capture").
5. [Polish] Consistency. The toggle is "💡 Show moves: on" here and "💡 Count first: on" in Pallanguzhi, though both
   switch on the same two-tap count question (`oware-start-ipad-wk.png` against `pallanguzhi-start-ipad-wk.png`). The
   seeds are drawn as grey pebbles but counted with 🌰, and the tile icon is 🥜. Fix: name both "Count first", and use
   one seed emoji or none ("12 seeds").
6. [Polish] The end card says "Appa wins! Shakti 12 🌰, Appa 26 🌰." with no reason, where the other seven games say
   why (`oware-k-endcard-ipad-wk.png`; log `oware-ipad-wk.log`). Fix: "Appa reached 25 seeds first."
7. [Polish] Phone. The pits are about 44 px and the count badges about 9 px. There is about 280 px of empty space below
   the controls (`oware-h-mid100-phone.png`). Fix as in Pallanguzhi #6.
8. [Polish] End of game: no Take back, and the board jumps up when the far row empties (`oware-m-after-ipad-wk.png`).
   Fix as in Pallanguzhi #7 and #8.
9. [Polish] Face to face, first start. The "First time?" card covers the far player's Show moves and Take back
   (`oware-start-ipad-wk.png`). See C1.
10. [Delight idea] "End game and count" appears only when the line suggests it (`oware-h-mid150-phone.png`), which is
    good. When it is used, fly each row's seeds to its own store one pit at a time, as at a normal end. Today the
    agreed end has no pay-off.

### Tigers and Goats: 8 / 7 / 7 / 6 / 7 / 7 / 8
First 30 s: clear setup advice ("give the child the tigers"), and the guide goes place, tiger step, rule. Intuitive:
the red ring on a jumpable goat is good, but the landing dot looks like a step dot. Delight: the tiger's arc is lovely,
and four trapped tigers glowing is an earned win. Two-sided: the far card is upside down and the guide speaks to the
wrong side. Visual: Play again is below the fold. Consistency: fine. Thinking: "Can you find which one?" is good.

1. [Confusing] iPad portrait and landscape, end of game. "Play again (swap sides)" and the 3/5/7 handicap are below the
   fold. The Take back / Show moves / New game row stays above them (`tigers-m-after-ipad-wk.png`,
   `tigers-m-after-land.png`, `tigers-m-after-phone.png`). After the end card she sees no way to start again. Fix: once
   the game is over, hide Show moves and New game, put "Play again (swap sides)" first, and put the handicap
   seg-buttons under it. In landscape, put the next-game block directly under the banner.
2. [Confusing] Face to face. The two player cards ("Shakti · Goats · 20 to place", "Appa · Tigers · caught 0 of 5")
   sit between the far banner and the board, not turned. Appa reads his own count upside down
   (`tigers-start-ipad-wk.png`, `tigers-f-anim13-ipad-wk.png`). Fix: in face mode, turn the far player's card 180° and
   place it in the far block, keeping the near card above the near banner. Or turn the whole info row so each card sits
   on its owner's side.
3. [Confusing] Guided turn, step 2 "Now Appa has a go with the tigers. Tap this tiger." The bubble faces Shakti, so
   Appa, who must tap, reads it upside down (`tigers-c-guide1-land.png`). Fix: needs a TD.guide option
   (`facing: 'far'`) that turns the bubble 180° for steps addressed to the far player. See C2.
4. [Polish] With a tiger selected, the jumpable goat gets a red dashed ring, but the landing point behind it gets the
   same teal dot as a plain step (`tigers-p-capsel17-land.png`). The "jump over to the empty point behind" part of the
   rule is not drawn. Fix: draw the jump landing as a red-outlined dot, with a faint curved arrow from the tiger over
   the goat to it.
5. [Polish] The tiger card shows empty capture slots as "◽◽◽◽◽". At 11 px these read as missing-glyph boxes
   (`tigers-start-ipad-wk.png`). Fix: draw 5 grey goat outlines (SVG or a faded 🐐 at 35% opacity) and fill them as goats
   are caught.
6. [Polish] Face to face, first start. The "First time?" card fully hides the far banner, the far line and the far
   buttons (`tigers-start-ipad-wk.png`). See C1.
7. [Polish] Draw end card: "🎉 It's a draw / 100 moves with no capture." (`tigers-k-endcard-land.png`, log
   `tigers-land.log`). A party popper for a 100-move shuffle feels off. The warning "No capture for 88 moves. At 100 it
   is a draw." (log) is good. Fix: use 🤝 for draws (TD.gameOver could pick it when `winner` is null).
8. [Delight idea] When the goats trap a tiger, the tiger fades (good). Add a small padlock badge on each stuck tiger and
   a "3 of 4 trapped" count on the board edge, so the goats' progress is visible from both sides of the table.
9. [Polish] Landscape. The near and far button rows stack one button per row (Take back / Show moves / New game), which
   pushes the next-game block off screen (`tigers-m-after-land.png`). Fix: set `flex-wrap: wrap` on `.bg-ctrl` with
   `justify-content: center`, and allow 2 buttons per row at the 330 px side panel width (R5 "still weak").

### Nine Men's Morris: 8 / 7 / 7 / 7 / 7 / 6 / 8
First 30 s: the guide covers place, mill, slide. Intuitive: takeable pieces are ringed and the reasons are good, but
mill-safe pieces are not marked and the tray loses track of taken pieces. Delight: the mill glow and take flight work.
Two-sided: the far player has their own Show me and Take back, but their card is upside down. Visual: the white-dot
marker is ambiguous. Consistency: no Take back after the end. Thinking: "Can you make a row of three this turn?" is
good.

1. [Confusing] The mill-take step (staged, `morris-t-remove-ipad-wk-rm.png`). Takeable pieces have white dashed rings,
   which is good. The three Appa pieces in a mill have nothing on them, while the rule picture marks them with locks.
   When she taps one, the line explains ("That piece is in a mill, so it is safe"), but only after the mistake. Fix:
   during the take step, put the same small lock icon from the rules diagram on each protected piece.
2. [Confusing] Player cards. A piece in hand is a filled dot and a placed piece is a hollow dot, so the cards show 9
   hollow dots even after pieces are taken. "7 on board" sits next to 9 circles (`morris-m-after-ipad-wk.png`,
   `morris-h-mid25-ipad-wk.png`). A 9-year-old cannot see how many she has lost, which is the score. Fix: 9 slots per
   player. Filled = in hand, outline in the player's colour = on the board, grey with ✕ = taken. Add the text "2 taken".
3. [Polish] Last-move marks. A small white dot sits on the moved piece, a dashed ring marks the empty point it came
   from, and sometimes a white dot sits on an empty point (`morris-h-mid25-ipad-wk.png`, where the inner-ring right
   point has a dot and no piece). The dot reads like a "Show moves" target. Fix: mark the last move with the dashed
   "from" ring plus a coloured outline on the moved piece, and drop the white dot on empty points.
4. [Confusing] Face to face. The far player's card is upside down, as in Tigers #2 (`morris-f-anim20-ipad-wk.png`).
   Same fix.
5. [Polish] End of game. Take back is not offered (Tigers, Tablut, Surakarta, Halma and LOA offer it), and the board
   jumps up about 58 px when the far control row is removed (`morris-m-after-ipad-wk.png`). Fix: keep both Take backs
   after the end, and keep the far row's height.
6. [Polish] Resumed game during a take step. The start-of-game goal card appears on Continue and covers both "Mill!
   Shakti: take one of Appa's pieces" banners at the key moment (`morris-t-remove-ipad-wk-rm.png`). See C3.
7. [Polish] The far line wraps onto two lines ("Tap one of your pieces, then tap where it should go. Or drag it. Can
   you make a row of three this turn?") and sits close to the far banner (`morris-f-anim28-ipad-wk.png`). Fix: shorten
   the far version to "Your move. Can you make a row of three?", since the far player already knows how to move after
   turn 1.
8. [Delight idea] When a mill forms, the three pieces glow gold. Also draw a thick gold bar along the mill's line for
   600 ms, so a child sees the row, not three separate pieces. A "swing" mill reopened on the same line could show the
   bar again with a second chime.

### Tablut: 7 / 6 / 6 / 7 / 7 / 7 / 8
First 30 s: the guide starts with Appa's move, so the child watches. Intuitive: the sandwich is invisible before and
after it happens. Delight: the king's escape glow is good, but captures feel flat. Two-sided: same card issue as
Tigers. Visual: Play again is clipped. Consistency: fine. Thinking: "Can the king reach a corner next turn?" is good.

1. [Confusing] Capture moment (`tablut-f-anim23-ipad-wk.png`). After a capture, the piece flies to the card and the line
   says "One piece captured." Nothing remains on the board, and the line names neither whose piece nor how. The
   sandwich, the one rule a child must learn, is never shown. Fix: for 800 ms after a capture, draw a gold bracket
   joining the two capturing pieces through the captured square, and leave a faint ✕ on the square until the next move
   (Tigers already leaves a red ✕). News: "Appa sandwiched a defender."
2. [Confusing] Guided turn (`tablut-c-guide2-land.png`, log `tablut-land.log`). Attackers go first and the child
   usually has the defenders, so the guide's two taps are Appa's ("Appa has the attackers. Tap this piece."). The child
   then reads the sandwich rule as text only. Fix: let the guide walk Appa's first move with "Appa, tap this piece".
   Then guide Shakti's first defender move toward a corner lane, and end by pointing at a corner square: "The king wins
   here."
3. [Confusing] iPad portrait end. "Play again (swap sides)" is cut in half by the bottom of the screen
   (`tablut-m-after-ipad-wk.png`). Fix as in Tigers #1.
4. [Polish] The corner squares hold plain gold dots and the throne a gold four-point star. Nothing on the board says
   "the king wins here" (`tablut-start-ipad-wk.png`). Fix: draw a small crown outline or flag in each corner square.
5. [Confusing] Face to face. The far player's card is upside down (`tablut-start-ipad-wk.png`). Same fix as Tigers #2.
6. [Polish] Guided step 3 says "The king wins by reaching a corner", and its bubble covers both bottom corners
   (`tablut-c-guide2-land.png`). Fix: at this step, make the target the four corner squares (a ring on each), with the
   bubble beside the board.
7. [Polish] Drag works and legal squares are outlined during a drag (`tablut-s-dragmid0-ipad-drag.png`). After an
   illegal drop, the reason only appears after the piece glides back (more than 500 ms;
   `tablut-s-dragend1-ipad-drag.png` still shows the default line). Fix: set the reason line on drop, before the
   glide-back starts.
8. [Delight idea] When the king has a clear lane to a corner, the red line for the attackers is good. On the
   defenders' side, a faint gold path along the clear row (only with Show moves on, and only after a "Show me" tap)
   would make "two ways out" visible as a picture.

### Surakarta: 7 / 7 / 8 / 6 / 7 / 7 / 8
First 30 s: the setup text explains the tracks. Intuitive: the capture ring plus drawn track is the clearest capture
display in the slice. Delight: the loop trip is the slice's best moment. Two-sided: Show me is on the wrong edge and
the card is upside down. Visual: small on a phone. Consistency: "Captured!" is a vague news line. Thinking: "You have a
capture. Can you find it?" plus Show me is good.

1. [Confusing] Face to face. "🔎 Show me" exists only in the near control row. When it is Appa's turn (far) and he has
   a capture, the button appears on Shakti's edge, facing her (`surakarta-h-mid25-ipad-wk.png`). Appa cannot read or
   reach his hint, and Shakti is told Appa has a capture. Fix: add a showMe button to the `far` controls object (as
   Morris already does) and show it only on the mover's edge.
2. [Confusing] News line "Captured!" (`surakarta-f-anim26-ipad-wk.png`: "Captured! Tap a dot to step, or a ringed piece
   to capture. One of your pieces is in danger. Which one?"). The opening word does not say who captured, and the line
   then runs three sentences. Fix: "Appa captured one of your pieces." as its own first line, then the prompt. Show
   "in danger" only when Show moves is on for that player, as now.
3. [Polish] The capture display with a piece selected is excellent: a red dashed ring on the target and the track
   dotted round the loop (`surakarta-p-capsel69-land.png`). Before selecting, she only knows "Can you find it?"
   (`surakarta-p-capavail24-phone.png`). That is right for thinking. Keep it.
4. [Confusing] Face to face. The far card ("Appa · top") is upside down for Appa (`surakarta-start-ipad-wk.png`). Same
   fix as Tigers #2.
5. [Polish] Phone. Points are 33 px apart and pieces are about 26 px. About 100 px of space is unused under the
   controls (`surakarta-p-capavail24-phone.png`). Fix: on screens 520 px wide or less, reduce the board's side margins
   to 8 px and drop the "· bottom / · top" words from the cards.
6. [Polish] The end screen after an 80-move count reads "Shakti wins! 80 moves with no capture, so the pieces are
   counted. 4 pieces to 2." (log `surakarta-ipad-wk.log`). That is clear. The "No capture for 70 moves. At 80 the
   pieces are counted." warning is red on both lines (`surakarta-p-capsel69-land.png`). Fix: show it in the normal ink
   colour. Red should mean danger to a piece.
7. [Delight idea] Show me could trace the capture path with a small moving dot round the loop once (1 s) before the
   ring appears. It is a dry run of the trip she then makes herself.

### Star Halma: 7 / 6 / 6 / 4 / 6 / 6 / 8
First 30 s: the setup defaults to 3 players and 10 pegs, the long game. Intuitive: bare score numbers, and the End
turn button is far from the board. Delight: hop chains feel good, but the win glow is partial. Two-sided: 2 players
cannot sit face to face. Visual: tiny holes on a phone, and Play again is clipped. Consistency: 👀 toggle. Thinking:
chains reward looking.

1. [Confusing] Two-sided. With 2 players, Halma has no "How are you sitting?" option. The game object lacks
   `face: true`, although the shared shell supports it (`halma-a-setup-land.png`; `halma.js` line 410, `G.face ?
   faceBox()`). Appa, racing from the top point, reads every line upside down (`halma-h-mid50-land.png`). Fix: add
   `face: true` to the Halma game object. The shell already limits it to 2 players
   (`sitFace = !!G.face && players.length === 2`).
2. [Confusing] The player cards show "Shakti 0 · Appa 0 · Amma 0". The number has no label, so a child cannot tell it
   is pegs home (`halma-h-mid50-ipad-wk.png`, `halma-u-after-ipad-wk-win.png`). Fix: "0 of 10 home", or a small target
   triangle icon before the number.
3. [Confusing] iPad portrait end. "Play again" is cut by the screen bottom (`halma-u-after-ipad-wk-win.png`). Fix as in
   Tigers #1.
4. [Polish] The win glow lights the pegs one by one. The resting state after the card shows 9 of the 10 target pegs
   lit, not all of them (`halma-u-after-ipad-wk-win.png`). Fix: after the sequence, set the glow on every peg in the
   target point.
5. [Polish] Hop chains. Mid-chain, "✓ End turn" and "↩ Start over" appear at the left end of the control row, below
   the board (`halma-e-chain18-ipad-wk.png`). The line says "Tap a ring to hop again, or tap End turn". Tapping the peg
   itself also ends the turn (rules), but nothing on screen says so. Fix: the line should read "Tap a ring to hop
   again, or tap your peg to stop here."
6. [Confusing] Setup defaults to 3 players and 10 pegs, "about 25 minutes with 2, longer with 3"
   (`halma-setup-ipad-wk.png`). My 3-player bots reached move 275 with no winner. For a first game on a train, that is
   long. Fix: default to the 6-peg quick game until a full game has been finished once in the session.
7. [Polish] Three-fold repetition ended a 2-player quick game as a draw with no warning (log `halma-land.log`: "The
   same position came back three times"). A child shuffling her last peg can end a race she is winning. Fix: on the
   second repeat, add to the line: "This board has come up twice. Once more and it is a draw."
8. [Polish] Phone. On the full star the holes are about 18 px with 26 px spacing (`halma-e-chain13-phone.png`). Tap
   snapping helps, but the hop rings are hard to hit. Fix: in the 6-peg game on a phone, zoom the viewBox to the rows
   in use.
9. [Delight idea] Count hops during a chain ("3 hops!" floating by the peg). Put the game's longest chain on the end
   card ("Longest chain: Appa, 5 hops"). That fact feeds the debrief question "What was the longest chain of hops?"
   with no record kept across games.

### Lines of Action: 7 / 7 / 6 / 8 / 7 / 6 / 8
First 30 s: the guide teaches count and move. Intuitive: the line counts on the board are the best aid in the slice,
but captures are silent. Delight: the win is under-celebrated. Two-sided: good. Visual: the frame grain looks like
ruler ticks and the numbers are small on a phone. Consistency: curly and straight apostrophes are mixed, and the toggle
is 👀. Thinking: counting is the game.

1. [Polish] Win. The joined group lights piece by piece, but the resting state shows only 3 of Shakti's 5 pieces lit
   (`loa-m-after-ipad-wk.png`). The winning idea, "all joined", is not visible at a glance. Fix: after the sequence,
   keep every piece of the group lit. Draw short gold links between touching pieces for the whole end screen.
2. [Confusing] Captures are silent. When Appa lands on an orange piece, the piece fades under him and the line just
   says "You have 11 pieces in 2 groups" (`loa-f-anim9-ipad-wk.png`). Fix: news line "Appa captured one of your
   pieces." Leave a faint ✕ on the square until the next move.
3. [Polish] With a piece selected, numbered direction counts and destination dots appear, and the capture target gets
   a ring in the mover's colour (`loa-p-capsel5-phone.png`). On a phone, the count numbers are about 10 px in 14 px
   circles. Fix: at 390 px, raise the count circles to 20 px and the numbers to 13 px bold.
4. [Polish] The wooden frame shows short dark stubs along the left and right rails that look like ruler ticks (zoomed in
   `loa-z-rail.png`). They are wood-grain lines clipped by the squares. Fix: clip the grain to the rail as long curves,
   or leave the rails plain.
5. [Polish] Text mixes "Wait for Shakti’s move." (curly) with "Shakti's turn" (straight) on the same screen
   (`loa-h-mid25-ipad-wk.png`). Fix: use one apostrophe style across the app.
6. [Delight idea] Show the group count as a small chip by each player's banner ("2 groups"). When a move joins two
   groups, briefly draw the new link and change the chip "2 → 1 group". That makes progress visible to both players
   without telling either what to do.
7. [Polish] Drag works, with legal squares outlined (`loa-s-dragmid0-ipad-drag.png`). During a drag the count numbers
   disappear, so a child dragging cannot check the count. Fix: keep the count badges on the lifted piece's lines while
   it is held.

---

## 3. Cross-app observations (for the platform fixer)

C1. [Confusing] **The "First time? Want a quick guided turn?" card covers the far player's controls** in every
face-to-face game. In Tigers it also hides the far banner and line (`tigers-start-ipad-wk.png`,
`pallanguzhi-start-ipad-wk.png`, `oware-start-ipad-wk.png`). Fix in `TD.offerGuide`: when the page has a turned far
block (`.bg-far`, `.far`, `.flip`), centre the card vertically over the board instead of at the top. Or render it
inside the near control area.

C2. [Confusing] **Guide bubbles and the 🧢 coach card face the near player only.** Steps addressed to the far player
("Now Appa has a go...") are upside down for him (`tigers-c-guide1-land.png`). Fix: a `facing: 'far'` step option in
`TD.guide` that turns the bubble 180° and places it in the far half. Games already know which player a step is for.

C3. [Polish] **The start-of-game goal card also shows on Continue** (resume), covering the banners at the moment the
game resumes, here a Morris mill take (`morris-t-remove-ipad-wk-rm.png`). Fix in app.js: skip the goal hint when the
game was entered with Continue.

C4. [Polish] **End-of-game controls differ across the slice.**
- Take back after the end: Tigers, Tablut, Surakarta, Halma and LOA offer it; Pallanguzhi, Oware and Morris do not.
- "New game" in the play row: present in the 5 board games, absent in mancala and Morris.
- Play again sits below the fold on iPad portrait in Tigers, Tablut and Halma.

Suggest one shared end block (`TD.endBar`): "Play again" first, then "Change players", with Take back kept. When the
game is over, hide the in-play "New game" and aid toggles.

C5. [Polish] **Resume screens use four headings:** "Finish your last game?" (Pallanguzhi, Morris), "Continue your
game?" (Oware), "Game in progress" (Tigers, Tablut, Surakarta), "A game is waiting" (Halma, LOA)
(`*-i-resume-setup-*.png`). Pick one ("Finish your last game?") and one summary format.

C6. [Polish] **Aid toggles use different names and icons:** "💡 Show moves", "💡 Count first", "👀 Show moves". The phone
versions read "Show moves: everyone" while the iPad versions read "Show moves: on". Pick 💡 and one verb per mechanic.

C7. [Polish] **Draw end cards show 🎉.** Use 🤝 when `winner === null` (`tigers-k-endcard-land.png`).

C8. [Polish] **Face to face: the per-player info cards are not turned** in the shared board-game shell (Tigers, Tablut,
Surakarta, Morris). If the fixer makes a shared `.bg-far` pattern, move the far card into it.

C9. [Polish] **How to play opens as a right-side drawer facing the near player** (`surakarta-r-drawer2-ipad-wk.png`).
For face-to-face play, a "Turn for the other side" button in the drawer header would let the far player read the rules.

C10. [Polish] **Board height jumps at the end** when the far control row empties (Pallanguzhi, Oware, Morris). The
shared fix is a min-height on the far block equal to its in-play height.

---

## Counts by severity

- Blocks: 0
- Confusing: 25 (23 in games, 2 cross-app)
- Polish: 44 (36 in games, 8 cross-app)
- Delight ideas: 10

## Top 10 observations

1. Pallanguzhi #1: relay sowing rushes, with a whole lap every 250 ms. Pace per seed and pause at pick-ups.
2. Pallanguzhi #3 / Oware: let her commit a prediction for "Where will the last one land?" and check it on the board.
3. Surakarta #1: "Show me" appears on the near edge during the far player's turn.
4. Tigers #2 (and Tablut, Surakarta, Morris): the far player's card is upside down for its owner.
5. Halma #1: 2-player Halma has no face-to-face mode (one-line fix: `face: true`).
6. Tablut #1: the sandwich capture leaves no trace and has no explanation. Bracket the capturers and mark the square.
7. Morris #1 and #2: mill-safe pieces carry no lock (the rules picture has one), and the tray never shows taken pieces.
8. Tigers #1 / Tablut #3 / Halma #3: Play again is below the fold or clipped after a win on iPad portrait.
9. Pallanguzhi #4: Reduce Motion turns sowing into an instant jump. Step the counts instead.
10. C1/C2: the "First time?" card covers the far controls, and guide bubbles face the near player only.

## Test scripts (for the fixer)

`/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S3-work/`:
- `play.js <id> <ipad|land|phone> <webkit|chromium> [guide=take] [max=N] ["click=2 players|6 pegs"]` plays a full game
  with real taps and writes logs to `logs/`.
- `sowvid.js` / `capvid.js` record the mancala videos.
- `drag.js` runs CDP touch drags.
- `morrisrm.js` stages the mill take.
- `halmawin.js` stages the Halma win.
- `contrast.js` samples the sowing status colours.
