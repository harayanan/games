# R6 review · S6b: the eight make-and-invent games

Games: Story Chain, Creature Lab, Describe and Draw, Turtle Code, Secret Codes, Tiny Town, Mirror Art, Treasure Island.
Played with Playwright, touch contexts, real taps: every quick one to the end, one full game or round per game,
Make-your-own in six of the eight, saving and reopening the shelf or gallery, leaving and resuming. Sizes: 820×1180
(Chromium and WebKit for all eight), 1180×820 (Turtle Code and Treasure Island in WebKit, Story Chain in Chromium),
390×844 (all but Creature Lab and Tiny Town). No page errors in any run.
Screenshots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b/shots/` (written as `shots/<file>` below).
Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b/*.js` (`lib.js` opens a touch context. Pass `wk` for WebKit).

## 1. Slice summary

- Onboarding works. All eight have a big "▶ Try a quick one" that teaches by doing in 4 to 6 taps, with a step count
  and Skip. A 9-year-old can start every game without an adult reading to her.
- In four of the eight (Secret Codes, Treasure Island, Tiny Town, Turtle Code) the quick one teaches only the
  solving side. The making side, which the parent asked for, is taught nowhere. Shakti cracks a code but never makes
  one in the quick one.
- What she makes does not always stay hers. Three games keep nothing she made (Describe and Draw, Secret Codes,
  Treasure Island). Story Chain keeps cards but not one word of the story. Turtle Code credits her drawing to whoever's
  turn it was. Mirror Art's "Open" changes her design's mirror setting.
- The output looks good: Mirror Art tiles, Treasure Island maps and Tiny Town towns are worth showing someone. The
  galleries show them small, though, with no large view, so there is no moment to show Appa.
- Where she gets stuck: Secret Codes' small cipher wheel (letters about 7 px on the phone), Turtle Code's two "Tilt"
  tiles and its hidden Repeat count, and the Tiny Town and Treasure Island maker screens, which run 280 to 640 px
  below the fold on an iPad.

**The 3 most important things to fix in this slice**
1. **Keep and show what she makes, credited to her.** Save the story's sentence starters and the maker's name in
   Story Chain. Add a picture box to Describe and Draw, a code book to Secret Codes and a map log to Treasure Island.
   Give Turtle Code a "Made by" picker. Give every gallery a large "Show it" view (SC-1, DD-1, SCD-1, TI-1, TC-1, ALL-3).
2. **End each quick one with one making step**, so the ramp reaches the creative half: "Now make one for Appa"
   (SCD-2, TI-2, TT-2, TC-2).
3. **Make the core make-tools readable and direct**: a bigger cipher wheel you can turn by tapping a letter (SCD-3),
   Turtle tiles that say "Tilt left" and "Tilt right" and show the Repeat count control (TC-3, TC-4), and maker
   screens that fit one iPad screen (TT-4, TI-5).

---

## 2. Per game

Lens order: **First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking**. One extra line per game,
**Feels like hers**, covers the parent's question about saving and showing.

### Story Chain: 9 / 8 / 7 / 7 / 8 / 8 / 8
- First 30 s 9: the quick one glows each tap (card, starter, "I said it") and has an example sentence.
- Intuitive 8: the status always names the next tap. Done stays disabled until a starter is picked, and says why.
- Delight 7: the card flip, the card gliding to the strip and the favourite-moment dots are good. The finished story is
  only a row of six small cards.
- Table 7: the big card faces one edge. That is fine held, less so lying flat between three people.
- Visual 8: clean, with no scroll on the iPad. The strip minis are small.
- Consistency 8: same banner, Take back and status pattern as other games.
- Thinking 8: starters, Story in 6 and Fortunately/Unfortunately give real structure.
- **Feels like hers: 5/10.** The shelf keeps the cards and a title. The sentences, even the starters she picked, are thrown away.

1. **[Polish] All sizes, finish and shelf.** `finish()` saves `cards: [{c, col}]` and drops each card's starter (`x.s`)
   and twist. The shelf shows six bare cards (`shots/sc-pc-20-shelfview.png`). **Why:** the story she told leaves no
   trace, so the shelf is a row of picture cards, not her story. **Fix:** save `s` and `tw` per card and show the shelf
   entry as a small picture book: one line per card, "Once upon a time… 🧚 a fairy" in the teller's colour, the twist
   card inline, then the favourites. Old entries without `s` show cards only.
2. **[Delight idea] Finish and shelf.** Let the retelling be kept: on the retell screen, an optional "✏️ Write one line
   for this card" that opens the existing on-screen keyboard (max 60 characters) and stores `x.line`. The shelf book
   then reads as her sentences. It is optional, so the oral game stays oral.
3. **[Confusing] Home, resume during the favourites step.** The home shows "Continue the story (card 6)" when the
   story is finished and the family is choosing favourites (seen in run `sc p` after leaving at the favourites step).
   **Why:** "card 6" suggests a turn is still to be told, and she may tell it again. **Fix:** word the label by phase:
   turn: "Continue the story (card N)"; retell: "Continue: retell it"; name: "Continue: name the story"; fav:
   "Continue: favourite moments".
4. **[Polish] Title ideas, 820×1180.** "Trouble at the City At Night" (`shots/sc-p-14-name.png` run): `cap()` treats
   "at" as a big word. **Fix:** add `at, by, for, from, of, up` to `SMALL` (storychain.js:116).
5. **[Polish] Story maker, finish.** The shelf credits "Shakti, Appa and Amma" even when Shakti made the plan in secret.
   **Why:** the maker did the design work and gets no credit. **Fix:** when `st.own`, save `maker` and show "Made by
   Shakti · told by Appa and Amma" on the end card and the shelf.
6. **[Polish] Turn screen, 820×1180 and 1180×820.** The card is 190×248 px with a 1.2rem caption in a mostly empty
   screen (`shots/sc-pc-11-turn3.png`). **Why:** lying flat between three people, the far player reads the caption at
   about 60 cm. **Fix:** at `min-width: 700px` make `.sc-card` 240×314, the picture 5.2rem and the caption 1.45rem.
   The strip minis go to 76×100 with a .7rem caption.
7. **[Polish] Story maker, step 1.** The Beginning hint asks "Who is the story about? Where do they live?" but only Who
   cards are offered (`shots/sc2-l-02b-pick.png`). **Fix:** change the hint to "Who is the story about?".
8. **[Polish] WebKit, all card flips.** In Playwright WebKit every `.sc-card` shows its back, mirrored, even after the
   flip (`shots/sc-p-05-g0-say.png`, Chromium: `shots/sc-pc-05-g0-say.png`). A minimal test page fails the same way
   (`shots/bf-webkit.png`), so this is the headless engine ignoring `backface-visibility`, probably not real iPad
   Safari. **Why:** it costs nothing to make the flip correct either way, and WebKit tests of this game currently check
   nothing. **Fix:** put `.sc-back` before `.sc-face` in the DOM (`cardEl`), so the face is on top even where
   `backface-visibility` is ignored. Or switch faces with `visibility` at the half-turn, as Creature Lab's question card
   effectively does. Check once on the real iPad.
9. **[Delight idea] End card.** The Talk card covers the strip. "👀 Look at the board first" exists, but the strip
   behind it is small. Let "Look at the board first" show the new picture-book page from item 1 at full width.

### Creature Lab: 9 / 8 / 7 / 8 / 8 / 8 / 8
- First 30 s 9: lever, sketch example (the owl-fish line drawing is good), question card, name. It ends with her first
  creature in the Book.
- Intuitive 8: each step has one big button. The Re-spin rule is explained.
- Delight 7: the spin and parts hopping into the specimen are fun. The real-animal cards at the end are good.
- Table 8: the question card is read aloud by the others.
- Visual 8: tidy. The Book page is thin.
- Consistency 8.
- Thinking 8: adaptation questions with answer starters.
- **Feels like hers: 5/10.** The Book keeps a name and two emoji. Two players' creatures from one spin are identical
  entries (`shots/cl-p-17-home-book.png`). Her drawing, the actual creation, is on paper only.

1. **[Delight idea] Book page, all sizes.** Add "📷 Add a photo of my drawing" on the name step and on the Book page:
   `<input type="file" accept="image/*" capture="environment">`, downscale on a canvas to 480 px JPEG at q 0.7 (about
   40 KB), and store it in the entry (cap 30 photos, oldest photo dropped first, entry kept). Show it large on the
   page. **Why:** this is the one change that makes the Book hers. Two "Dolotter" and "Otphin" entries from the same
   spin become two different drawings. The camera works offline.
2. **[Polish] Book page (`shots/cl-p-18-page.png`).** It shows only the specimen and two chips. **Fix:** also store
   the questions she answered (`st.qs`) and show them as "Field notes: ✔ What does it eat? ✔ Where does it sleep?",
   with the level and date.
3. **[Confusing] Present step, Starter level, 820×1180 (`shots/cl-p-12-present0.png`).** It says "hold up your drawing.
   Say its name and where it lives." At Starter there is no home part, and the name is chosen after the questions.
   **Fix:** Starter/Bigger: "show your drawing. Say one thing it can do." Make your own keeps "where it lives".
4. **[Confusing] Home after the last round, resume.** After the last name is saved and the debrief is up, leaving and
   returning shows "Continue (round 2)" for a 1-round game (`shots/cl-p-17-home-book.png`). **Fix:** for phase
   `debrief`, label it "Continue: real creatures". If `round >= rounds`, never show "round N+1".
5. **[Polish] Name step.** The second presenter sees the same recipe's leftover names ("Little Dolotter"). **Fix:** add
   one idea that uses the presenter's name ("Shakti's Otphin") and keep "Spell our own name" first for players who
   already named one.
6. **[Delight idea] Book list.** Show the book as a two-column card grid (specimen or photo large, name under it)
   instead of a list row. Tap one to see the page. Easy to flick through with grandparents after the trip.

### Describe and Draw: 8 / 8 / 6 / 8 / 8 / 8 / 9
- First 30 s 8: six guide steps, clear "Say: 'In the top-left square, draw a big red circle.'"
- Intuitive 8: the per-shape tick chips are good on every size.
- Delight 6: the reveal and comparison happen on paper. On screen the reward is a count-up number.
- Table 8: pass covers are clear, and the "Turn the iPad round" reveal works.
- Visual 8: the shape pictures are crisp (`shots/dd-p-09-build4.png`).
- Consistency 8.
- Thinking 9: precise language under constraint.
- **Feels like hers: 3/10.** Make your own pictures and the drawers' results are lost when the game ends.

1. **[Polish] End card (`endGame`).** It lists "Shakti described: 4 of 16 ticks" with no pictures, though `st.log`
   holds every `pic`. **Why:** the round's pictures are the thing to look back at. **Fix:** show each picture as a
   120 px thumbnail (reuse `picSvg(x.pic, x.n)`) next to its row, the describer's name in their colour.
2. **[Delight idea] Picture box.** Keep Make your own pictures (`{pic, n, by, date}`, last 30) in
   `describedraw:box`, and let a describer pick a saved picture instead of building a new one ("Use a picture from the
   box"). Add the same optional "📷 photo of the drawing" as Creature Lab on the reveal, shown beside the secret
   picture. Comparing the photo with the picture is where the laugh is.
3. **[Confusing] Make your own: grid size.** The drawers' Ready screen says "Wait for the grid size", but the size is
   chosen behind the pass cover. The hint "Tell the drawers: draw a 3×3 grid" appears only after the first shape, small,
   under the buttons (`shots/dd-p-09-build4.png`). **Why:** the drawers sit waiting, then must be told mid-secret.
   **Fix:** move the 3×3 / 4×4 choice onto the public Ready screen ("Shakti, pick the grid size, then pass"), so the
   drawers start drawing the grid while she builds. Remove the size control from the builder.
4. **[Polish] Builder, 390×844 (`shots/dd-ph-09-build4.png`).** The page scrolls 211 to 233 px. "Done: describe it"
   is below the fold and the colour row wraps (yellow alone). **Fix:** on narrow screens show colours as 4 swatches
   without words (aria-labels stay), shape and colour in one row, and Take back/Done in a sticky bottom bar.
5. **[Polish] Describe screen starters (`shots/dd-p-10-describe.png`).** "It is big and coloured…", "On top of it, a
   small…" are 0.8rem grey chips that look tappable and do nothing. **Fix:** label them "Say it like this:" and use
   1rem dark text without the chip border, or make a tap on one read it into the status.
6. **[Delight idea] Reveal.** After "We agree. Done", animate the secret picture's shapes landing one by one in the
   order the describer described them. This shows the order she chose. Cheap with `TD.fx.land`.

### Turtle Code: 9 / 7 / 8 / 7 / 8 / 7 / 9
- First 30 s 9: five glowing taps to a first matching program (`shots/tc-p-03-q1.png`).
- Intuitive 7: tiles are big and clear. Tilt and Repeat are not.
- Delight 8: the turtle walk, "Not yet: 2 dashed lines are not drawn…", guessing where it stops.
- Table 7: the guess round names each guesser. The coder chip cannot be changed.
- Visual 8: gallery thumbnails are small and faint.
- Consistency 7: saving uses the system keyboard, unlike every other game in this slice.
- Thinking 9: debug and fewest-tiles goals.
- **Feels like hers: 5/10.** The gallery exists and "Copy it" is a good challenge. Credit and naming let it down.

1. **[Confusing] Make your own, credit (`shots/tc-p-17-savebox.png`, `shots/tc-p-18-gallery.png`).** After a solved
   puzzle the coder rotates (turtlecode.js:954), so Make your own opened as "🧑‍💻 Appa". The save box says "Appa's …"
   and the design is saved "by Appa". The chip is a `<span>`, so Shakti cannot change it. **Why:** her drawing goes into
   the gallery under someone else's name. **Fix:** in make mode make the coder chip a button that cycles players, and
   in the save box add "Made by" chips (default: the current coder) as Mirror Art does.
2. **[Confusing] Save box naming.** The three name ideas are random words ("Tower, Robot, Kite") unrelated to the idea
   she picked ("🧱 A wall of bricks"). The text field opens the iOS keyboard, which covers half the screen. The box
   pushes Save 69 px below the fold on the iPad and 133 px on the phone. **Fix:** make the first idea come from
   `S.idea` ("Wall of bricks"). Replace the `<input>` with the shared on-screen keyboard used by Story Chain and
   Creature Lab ("✏️ Spell our own name"). Open the save box as an overlay like Mirror Art's, so nothing scrolls.
3. **[Confusing] Tiles, Make your own (`shots/tc-ph-15-rep.png`).** Two tiles both say "Tilt" and differ only by a small
   arrow. **Fix:** label them "Tilt left" and "Tilt right" (`WORD.l`, `WORD.r`). The strip tile can stay "Tilt" with the arrow.
4. **[Confusing] Repeat count.** A new Repeat is always 2×. To change it you must tap the Repeat tile in the strip,
   and nothing says so. **Fix:** after adding a Repeat, show the − 2 times + control at once (select the new Repeat, as
   `select()` does), and print "Tap a Repeat to change how many times" in the status the first time.
5. **[Polish] Gallery (`shots/tc-p-18-gallery.png`).** 120 px thumbnails with the full grid and thin lines. The orange
   and dark lines barely show. **Fix:** in gallery cards drop the grid dots, draw the strokes at 2.5× width, crop the
   viewBox to the drawing's bounds plus 1 square, and make cards 180 px wide on the iPad.
6. **[Delight idea] Gallery.** Tapping a gallery picture opens it full screen and replays the turtle drawing it at
   Calm speed ("▶ Watch it again"). It is the same engine and shows her code as a performance.
7. **[Polish] The quick one ends on "Starter puzzles ›" (`shots/tc-p-06-qdone.png`).** Free drawing is never mentioned.
   See TC-2 in the cross-app list: add one closing line, "Or draw anything in 🎨 Make your own", with a second button.

### Secret Codes: 8 / 7 / 7 / 8 / 6 / 8 / 8
- First 30 s 8: four glowing taps crack "HI".
- Intuitive 7: auto-fill of repeated code letters is helpful. The wheel is hard to use.
- Delight 7: the cracked message typing itself out is good (`shots/scd-p-08-cracked.png`).
- Table 8: pass covers are clear. The breakers share the screen.
- Visual 6: the wheel is too small to read (iPad 200 px, phone about 150 px).
- Consistency 8.
- Thinking 8.
- **Feels like hers: 3/10.** The message she made and locked is never seen again after it is cracked.

1. **[Confusing] Cipher wheel, 390×844 and 820×1180 (`shots/scd-ph-06b-typing.png`, `shots/scd-p-06b-typing.png`).**
   On the phone the ring letters are about 7 px. On the iPad they are about 11 px, beside a wide empty area. **Why:** the
   whole level is reading one ring against the other, and she cannot read it at arm's length. **Fix:** wheel 300 px on
   the iPad (520 px or more wide) and the full width minus 32 px on the phone, letters at least 16 px. On the phone put
   the wheel above the keyboard at full width, with ◀ ▶ under it.
2. **[Confusing] Turning the wheel.** Only ◀ ▶ one step at a time: key 17 is 9 to 17 taps
   (`shots/scd-p-06-break.png`). **Fix:** tapping an outer-ring letter turns the wheel so that letter sits over the
   inner A (or allow a drag rotation via `TD.fx` drag). Keep ◀ ▶ for fine steps.
3. **[Polish] Phone, break view.** The page scrolls 36 px and ✓ Check is half off screen (`shots/scd-ph-06b-typing.png`).
   **Fix:** follows from item 1's layout. Otherwise make the Check/Give up row sticky at the bottom.
4. **[Delight idea] Code book.** Save each player-made message after it is cracked: `{msg, coded, key or symbols, by,
   crackedBy, tries, date}` in `secretcodes:book`, last 40. Add a "📜 Code book" card on the home: each entry shows
   the coded line first, then a tap reveals the plain text. Shakti can reread and re-send her messages.
5. **[Polish] Make step, key preview (`shots/scd-p-11-key.png`).** "In code it looks like this: WOOD WO" is plain
   text in a pale bar. **Fix:** show it in the same boxed letter row the breakers will see (code letter over an empty
   line), so she sees exactly what she is handing over.
6. **[Polish] Status on the break view.** "Tap a box, then tap the real letter" stays up although a box is already
   selected and typing works at once. **Fix:** "Find the code letter on the inner ring. Tap the real letter
   outside it." Mention boxes only when no box is selected.
7. **[Confusing] The quick one teaches cracking only.** See SCD-2 in the cross-app list.

### Tiny Town: 9 / 8 / 7 / 8 / 8 / 7 / 9
- First 30 s 9: six glowing taps. Rule cards turn ✓ in place.
- Intuitive 8: orange cards with "Show me" are good.
- Delight 7: the finished-town glow and burst. The towns look lovely (`shots/tt-p-05-qdone.png`).
- Table 8: the take-turns dot shows who placed each piece.
- Visual 8.
- Consistency 7: the maker uses native `<select>` menus, used nowhere else in the slice.
- Thinking 9.
- **Feels like hers: 4/10.** "Our puzzles" is a text list. Solved towns are not kept as pictures.

1. **[Confusing] Make your own, trivial rule (`shots/tt-p-09-checked.png` run).** The puzzle "No well touches a road"
   with a tray of 2 houses and 1 tree passed "✓ The iPad found a way. Lots of ways: easy". The card was ✓ before any
   piece was placed (`shots/tt-p-11-mine.png`). **Why:** she makes a puzzle that is no puzzle and does not learn why.
   **Fix:** in `runCheck`, for every rule whose kinds are not in the tray or pins, say "Card N is true already: there
   are no wells or roads. Add one to the tray, or pick another card." Do not offer "Give it to the others" until
   each card names at least one tray kind.
2. **[Confusing] The quick one ends on Starter puzzles only.** Make your own is level 4 behind a long form. See TT-2 in
   the cross-app list.
3. **[Polish] Our puzzles list.** Text only: "Shakti's town · Lots of ways: easy". **Fix:** show each with a
   `miniTown` of the solved grid once someone solves it (store the solving grid on `S.mine[i].solved`), else the
   empty map with pins and the rule icons.
4. **[Polish] Make your own, 820×1180 (`shots/tt-p-08-make.png`).** Five stacked cards: the page scrolls 315 px at
   first and 587 to 639 px once cards are added. **Fix:** a step-by-step maker (one card per screen with Back/Next and
   "Step 2 of 5"), or put Map + Pins side by side with Tray on the iPad. Keep the result where the Check button was.
5. **[Polish] Level list (`shots/tt-p-06-starter.png`).** Tiles show the tray only. Solved ones show no town. **Fix:**
   on solved tiles show the solved town as a 60 px mini map (store the final grid in `S.solved[id]` as `{tiles, grid}`,
   with old numeric values read as before).
6. **[Delight idea] Town album.** Each finished town gets "📸 Keep this town" with an optional name from three ideas
   ("Palm Corner", "Shakti's Square"). The album is a grid of finished towns, and showing it after the trip is the reward.

### Mirror Art: 9 / 8 / 8 / 8 / 9 / 8 / 8
- First 30 s 9: the mirror is felt in the first tap. The step "now you be the mirror" with a counting hint is good.
- Intuitive 8.
- Delight 8: one tap making 4 or 8 squares is satisfying, and the tiles look good (`shots/ma-p-08-made.png`).
- Table 8.
- Visual 9.
- Consistency 8.
- Thinking 8.
- **Feels like hers: 6/10.** Saved with "Made by Shakti" by default. There is no big view and no naming of her own.

1. **[Confusing] Gallery "Open" (mirrorart.js:682).** It always reopens with `sym: 'star'` and colour purple. A
   left-right design then gets 8-way copies on the next tap and loses its look. **Fix:** set `sym` from
   `linesOf(cells, n)` (star if diagonal symmetric, else vh, v or h), and `col` from the most used colour.
2. **[Polish] Gallery (`shots/ma-p-11-gallery.png`).** 150 px thumbnails, one column of cards on a wide iPad, no way
   to look at one large. **Fix:** a 3-column grid on the iPad. Tapping a picture opens a full-screen view with the name
   and maker.
3. **[Delight idea] Full-screen view, "🧱 See it as a wall".** Repeat her tile 4×4 as an SVG `<pattern>`, like a
   zellige wall. It ties to the Zellige fact on the Make screen and turns an 8×8 tile into something she will want to
   show. It is static, with no added motion.
4. **[Polish] Save overlay (`shots/ma-p-09-save.png`).** The name comes only from three random pairs ("Saffron
   Butterfly", "Secret Door"), and tapping one saves at once. **Fix:** add "✏️ Spell our own name" with the shared
   on-screen keyboard, then a "💾 Save" button.
5. **[Polish] Drawing by dragging.** The board only listens for `click`. Dragging a finger paints nothing (touch) or
   one square where the finger lifts (mouse). On a 12×12 grid a child will drag. **Fix:** pointerdown/pointermove
   paint each new cell entered, with one `S.hist` entry per stroke. A first tap on a coloured cell sets "erase" for
   that stroke, keeping the toggle rule.
6. **[Polish] Make screen banner** is grey with no owner (`shots/ma-p-08-made.png`). **Fix:** "🎨 Shakti's tile" in
   her colour once "Made by" is known, or a name chip that cycles players, same as TC-1.

### Treasure Island: 9 / 8 / 8 / 8 / 9 / 8 / 8
- First 30 s 9: following a clue square by square with the explorer hopping teaches compass and grid in under a minute.
- Intuitive 8.
- Delight 8: the maps look good (`shots/ti-p-06-hidden.png`). The "COLD" stamp and the found chest are fun.
- Table 8: the cover before the dig tells the Pirate to put the iPad in the middle.
- Visual 9.
- Consistency 8.
- Thinking 8: the Pirate level's clue builder (fill-in-the-blank, ✅/❌, "squares that fit") is the best make-tool in the slice.
- **Feels like hers: 3/10.** Her island and clues vanish after each round.

1. **[Polish] Found screen text (treasureisland.js:918).** "Found on dig 3. Appa each add 3." with one digger
   (`shots/ti-p-09-found.png`). **Fix:** `diggers().length === 1 ? name + ' adds ' + k : names + ' each add ' + k`.
2. **[Confusing] Scorebar mid-game (`shots/ti-p-09-found.png`).** "Shakti ⛏️ 0 · Appa ⛏️ 3": the Pirate has 0 because she
   has not dug yet, which reads as winning under "fewest digs wins". **Fix:** show "–" for a player who has not dug
   yet, and "🏴‍☠️ Pirate" on the current Pirate's tile.
3. **[Delight idea] Found screen.** "🗺️ Show how the clues lead here": replay each clue on the map (walk path with the
   existing step marks, then the squares each "not near/in a square with" clue rules out, fading). The Pirate sees her
   clues work, and the diggers see what they missed.
4. **[Delight idea] Map log.** Keep each round as `{seed, level, treasure, clues, digs, pirate, foundBy}` (last 20) and
   show a "🗺️ Our treasure maps" card on the home: the island small with the X and dig trail. Tapping one shows it
   large with the Pirate's clues. Islands come from a seed, so each entry is under 300 bytes.
5. **[Polish] Pirate level, 820×1180 (`shots/ti2-p-02-tpl.png`).** The map (about 640 px) plus the builder push 🔒
   Hide it 224 to 281 px below the fold. **Fix:** while writing clues on the iPad in portrait, cap the map at 480 px,
   or put the builder beside the map when the width is 1000 px or more. Make the Hide it row sticky.
6. **[Polish] 1180×820 (`shots/ti-l-06-hidden.png`).** The map is about 510 px tall in 740 px of free height. **Fix:** let the
   `.td-lay` board grow to `min(100vh - header - 24px, 60vw)`.
7. **[Confusing] The quick one teaches digging only.** See TI-2 in the cross-app list.

---

## The "Try a quick one" onboarding, compared

| Game | Steps | Teaches making? | Ends with | Saves something of hers? |
|---|---|---|---|---|
| Story Chain | 5 | yes (telling) | ▶ Play Picture chain | no |
| Creature Lab | 5 | yes (draw + name) | ▶ Play Starter | yes, creature in the Book |
| Describe and Draw | 6 | yes (describing) | ▶ Play Easy | no |
| Turtle Code | 5 | partly (a set program) | Starter puzzles › | no |
| Secret Codes | 4 | **no** (cracks only) | Level 1 › | no |
| Tiny Town | 6 | **no** (solves only) | Starter puzzles › | no |
| Mirror Art | 5 | yes (draws) | ▶ Play Mirror pen | no |
| Treasure Island | 5 | **no** (digs only) | Play Starter › | no |

**Cross-slice fixes (one change per game, all in the game files):**
- **SCD-2 [Confusing]** Secret Codes: after "You cracked HI", add two steps: "Now make one for Appa: pick a message"
  (a glowing "MEET ME" option) → "Turn the wheel to 3" → "🔒 Lock it". End: "Appa cracks it next". Stop before the
  pass cover in the quick one.
- **TI-2 [Confusing]** Treasure Island: after the dig, add "Now you be the Pirate: tap a square to hide it". The iPad
  shows the 3 auto-clues with a glowing Swap, then "That is how a Pirate starts. Your go."
- **TT-2 [Confusing]** Tiny Town: after the town is done, add one step: "Make a card for Appa: tap ✕ No two houses side
  by side", then "▶ Starter puzzles" or "📐 Make your own".
- **TC-2 [Polish]** Turtle Code: after the first match, "💾 Save it to the gallery" as step 6 (named "My first L",
  made by the current player), then two buttons: Starter puzzles / Make your own.

---

## 3. Cross-app observations (for the platform fixer)

1. **ALL-1 [Confusing] Two onboarding offers on one screen.** On first visit every game in this slice shows the
   `TD.offerGuide` card ("First time? Want a quick guided turn? Show me how / Skip") on top of the hero, and a big
   "▶ Try a quick one" button just below it (`shots/sc-p-01-home.png`, Turtle Code, Secret Codes, Tiny Town, Mirror
   Art, Treasure Island, Creature Lab, Describe and Draw). The card covers the hero picture. **Fix (core.js
   `TD.offerGuide`):** if `document.querySelector('main [data-quick]')` exists (games add `data-quick` to their Try
   button), skip the card. Instead add a one-time `.glow` to that button and mark the guide offered.
2. **ALL-2 [Polish] Goal card on menu screens.** The start-of-game goal card appears on screens that are not play:
   Tiny Town's level list and Make your own form, where it covers the "📐 Make your own" title
   (`shots/tt-p-06-starter.png`, `shots/tt-p-08-make.png`). Hub-style games (Turtle Code, Secret Codes, Tiny Town,
   Treasure Island, Mirror Art) replace their first screen with a list, which `goalHint` takes as "play has started".
   **Fix (app.js `goalHint`):** also wait while the root contains `[data-menu]`, and let games put `data-menu` on
   level lists, galleries and maker forms. Or show the card only once a `.td-board`/`.board-wrap`/`svg[role=img]`
   board is in the page.
3. **ALL-3 [Delight idea] One place for what she made: "🎒 Made on the train".** Story shelf, Creature Book, Turtle
   gallery, Mirror gallery and Tiny Town puzzles live in five separate homes. **Fix:** `TD.made.register(id, () =>
   [{title, by, date, thumbSvgOrImg, open()}])`. Each game registers its saved things, and the app home gets one card
   listing them newest first, grouped by person. It shows only her own work (principle 8 allows "her own
   creations"). The payoff comes after the trip: she shows Amma's parents what she made.
4. **ALL-4 [Polish] One naming control.** Naming now takes three forms: the on-screen keyboard with "Spell our own
   name" (Story Chain, Creature Lab), the system keyboard `<input>` (Turtle Code) and no typing (Mirror Art).
   **Fix:** `TD.nameInput({ideas, max, onChange})` in core.js, which wraps the Story Chain/Creature Lab keyboard (3
   ideas + "✏️ Spell our own"), for every game that names a creation.
5. **ALL-5 [Polish] One "Made by" control.** Credit is decided three ways: the rotating coder (Turtle Code), a picker
   defaulting to the first name (Mirror Art, Tiny Town "Made by"), and all players (Story Chain). **Fix:**
   `TD.madeBy(players, default)` chips (the player colour fills the selected chip). Use it on every save, with the
   default being the person who started the make.
6. **ALL-6 [Delight idea] `TD.photo()` for paper games.** Creature Lab, Describe and Draw, Treasure Island (Make your
   own) and Secret Codes level 4 all make their real output on paper. A shared helper (file input with `capture`,
   canvas downscale to 480 px JPEG, quota-safe store with oldest-first eviction) lets each attach "📷 our drawing" to a
   saved entry. It works offline. Keep it optional and one tap.
7. **ALL-7 [Polish] Resume labels.** Story Chain ("Continue the story (card 6)" during favourites) and Creature Lab
   ("Continue (round 2)" during the debrief of a 1-round game) both label resume by turn number, not by phase. A shared
   convention, "Continue: <what happens next>", would read right at any phase.
8. **Learning for LEARNINGS.md:** Playwright's WebKit ignores `backface-visibility` (a textbook flip card shows its
   back, `shots/bf-webkit.png`). WebKit screenshots of flip cards are not evidence either way. Keep the face that should
   show at rest last in the DOM, or swap `visibility` at the half-turn, so tests and devices agree.

---

## Counts

| Severity | Count |
|---|---|
| Blocks | 0 |
| Confusing | 20 |
| Polish | 31 |
| Delight idea | 14 |
| **Total** | **65** (54 per game, 4 quick-one fixes, 7 cross-app. The WebKit learning is not counted.) |

## Top 10 observations
1. **TC-1** Turtle Code credits her free drawing to whoever's turn it is, and the coder chip cannot be changed. Add a
   tappable coder chip and "Made by" chips (Confusing).
2. **SC-1** Story Chain throws away the starters and twists. Make the shelf a picture-book page in the tellers' colours (Polish).
3. **SCD-1/2** Secret Codes' cipher wheel is unreadable on the phone and small on the iPad, and turns one step per tap.
   Make it 300 px, set the key by tapping a letter (Confusing).
4. **TT-1** Tiny Town's maker accepts a puzzle whose card is true before any piece is placed. Name the card and block
   the hand-over (Confusing).
5. **SCD-2 / TI-2 / TT-2** Three quick ones teach only the solving half. Add one making step to each (Confusing).
6. **MA-1** Mirror Art "Open" forces 8-way star symmetry on any saved design. Restore the design's own symmetry (Confusing).
7. **ALL-1** Every home shows the offer card and the Try button together, and the card covers the hero. Glow the
   button instead (Confusing).
8. **CL-1 / ALL-6** Optional photo of the paper drawing on the Creature Book page. Her drawing becomes the entry (Delight idea).
9. **ALL-3** A "Made on the train" shelf across games for what she made (Delight idea).
10. **DD-3** Describe and Draw Make your own: pick the grid size on the public Ready screen so drawers start the grid
    at once (Confusing).

Report path: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/review-S6b.md`
