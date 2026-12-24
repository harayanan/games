# R6 · fix S6a: Hangman, Five-Letter Detective, Jotto, Ghost, Word Ladder, Word Builder

Files edited: `games/hangman.js`, `games/fiveletters.js`, `games/jotto.js`, `games/ghost.js`, `games/wordladder.js`,
`games/wordbuilder.js`. No shared file touched. Test scripts: `R6/fix-S6a-work/`, screenshots: `R6/fix-S6a-shots/`.

## Word-game keyboard spec (X6), for a later `TD.keyboard`

All five QWERTY copies (`hm-k`, `fl-k`, `jt-k`, `gh-key`, `wl-key`) now follow this. Word Builder keeps its ring.

1. **Layout and size.** Three QWERTY rows. Row 3: `⌫` (class `wide back`) on the left, the action key (`wide go`,
   teal) on the right. Key heights: 52 px default, 46 px phone (≤520 px wide), 70 px iPad portrait
   (≥760 × ≥1000), 60 px landscape (≥900 wide, ≤900 high); Five-Letter uses 72 px in landscape because its right
   column has the room. Hangman's letter-pick board has no `⌫` or action key: the tap is the move.
2. **Key states.** `hit` and `near` take the colours of the game's own board tiles (Five-Letter gold 🎯 / blue 🔄,
   Hangman teal). **`miss` is identical everywhere**: fill `#ddd6ca`, text `#8f887d`, no shadow, and a red slash
   `::after { left 22%; right 22%; top 50%; height 3px; background #c0392b; rotate(-35deg) }`, aria-label
   "X not in it" / "X crossed out". `noteOk` (Jotto ✓): fill `#d8f0e6`, text `#145c41`, teal edge, small ✓ in the
   corner. `sel` (Ghost's chosen letter): gold ring.
3. **Crossed keys stay tappable while typing a word.** A key is disabled only where tapping it again wastes a move
   (Hangman letter pick: found and missed letters).
4. **Action-key wording.** One verb for what happens next:
   - **Guess**: the word is tested against a secret word (Five-Letter, Jotto, Hangman Solve it).
   - **Add**: a letter or rung goes on the board (Ghost, Word Ladder).
   - **Check**: the entry is checked against the word list only, no secret (Ghost challenge, Ladder "Make your own").
   - **🔒 Lock**: a secret word is locked (Jotto, Five-Letter Duel).
   - **Next**: another step follows before Lock (Hangman "One player sets" goes on to the hint). A word that is not in
     the list turns this key into **Use anyway**, which needs a second tap.
5. **Validation timing.** The entry is checked against the word list as soon as it is complete: full length, a
   letter chosen (Ladder), or every blank filled (Hangman solve). The status line shows `✅ …` in `#145c41` or
   `❌ reason` in `#8a2d0e`. The action key is **disabled only while the entry is incomplete**. Once complete it is
   enabled even for a bad word: a tap shakes the entry (`TD.fx.shake`, 9 px, sound `nope`), keeps the letters and
   changes nothing. No live check where it would leak a secret (Hangman solve) or where a try is at stake (Ghost
   challenge: three tries). There, Check/Guess decides.
6. **Press feedback.** Every key tap repaints, so after the repaint the game pops the new key
   (`TD.fx.pop(key, { scale: 0.9 })`). Shared fix still needed (X5): a `touchstart` listener so iOS shows `:active`.

## Observation table

| id | Result | Proof |
|---|---|---|
| **JT-1** Blocks: 👀 My word leaks | **Fixed.** Asks "Whose word?" (one button per player), then a pass cover "Only Appa looks… I'm Appa, show me", then the word for 4 s. The secret is not in the DOM until after the cover (checked with `innerText`). | jt.js: `secret in DOM? false` at ask and cover; `jt-ipad-wk-3p-14peek-ask`, `-15peek-cover`, `-16peek-word` |
| JT-2 notes look like a keyboard | **Fixed.** Notes are a lined paper card titled "✏️ Shakti's notes on Appa's word", with round dashed pencil chips. They never sit next to the keyboard: during typing they open from "✏️ Notes" in place of the keyboard; after a guess they replace it. | `jt-ipad-wk-3p-11review`, `-13notes-open` |
| JT-3 can't take notes after a guess | **Fixed.** After Guess the guesser stays on a review screen (count, log, notes, "Done: Appa's turn"). Saved as `S.review`, so a reload returns there. Guide steps 4–6 point at the count, the real notes card and Done. | jt.js: guide bubbles 4–6 of 6, `resumed` line; `jt-ipad-wk-3p-09guide-notes`, `-10guide-done` |
| JT-4 phone notes 23×40, 4-line status | **Fixed.** Phone: 7 per row, 44 px round chips; no keyboard on the same screen. | jt2.js phone: `small []`, scroll 0; `jt2-phone-02zero-x` |
| JT-5 her marks visible to Appa | **Fixed (notes card).** The card shows only on the guesser's own review or on a ✏️ tap. The keyboard still shows ✕/✓ on keys during her turn; I kept that, because seeing crossed letters while typing is the main use of the notes, and the review says the marks are not secret. | `jt-ipad-wk-3p-12turn2` |
| JT-6 result reads as the next player's | **Fixed.** "Shakti's CRANE shares 1 letter with Appa's word. Appa: tap whose word to guess." | jt.js `turn2` line |
| JT-7 Head start lists Amma in 2p | **Fixed** (X4, see below). | jt2.js: 2p shows Nobody/Shakti/Appa; stored "Amma" shows as Nobody |
| JT-8 "Write it on your paper" | **Fixed.** "✅ Remember it. You can peek later with 👀 My word. Tap Lock." Rules "Setting up" updated to match. | jt.js `ok` line |
| JT-9 Delight: zero | **Done.** "Zero! None of B L A C K are in Appa's word." plus a "✕ Cross out B L A C K" button on the notes. | jt2.js: `marks ABCKL`; `jt2-phone-01zero`, `-02zero-x` |
| JT-10 Delight: Jotto! flip | **Done.** The five tiles flip one by one into the finder's colour (80% colour + 20% black), then a burst. | jt3.js; `jt3-flip-mid`, `jt3-flip-end` |
| **HM-1** whole word fails in Solve it | **Fixed.** A cursor walks every letter. A typed letter that matches a shown letter at the cursor steps over it; any other letter fills the next blank. Whole word and missing-letters-only both work, also with repeated letters (CHEETAH). Key reads Guess. | hm.js: `COW` typed whole and missing-only; phone run `CHEETAH`; `hm-ipad-wk-04solve-typed` |
| HM-2 round end doesn't say why | **Fixed.** Banner: "Shakti solved it: +2 (1 for each blank left)" / "Appa found the last letter: +N" / "The snowman melted: Shakti +2" (set mode). On the last puzzle the line moves to the status, under the winner banner. | hm.js `roundend`; `hm-ipad-wk-06roundend`, `hm2-phone-03melted` |
| HM-3 GIRAF can be locked | **Fixed.** Red "❌ GIRAF is not in the word list. Is it spelt right?". Next becomes "Use anyway": the first tap shakes and asks again, the second keeps it (names still work). | hm2.js `typo`/`armed`/`fixed`; `hm2-phone-01typo`, `-02armed` |
| HM-4 Take back status repeats | **Fixed.** "Took back Appa's last try. Appa: tap a letter, or Solve it." | hm.js `undo` |
| HM-5 vowel tint invisible | **Fixed.** `#fff3d6 → #fde2a6` with a 3 px `#d9a93a` edge. Rules tip: "They are the gold keys." | `hm-ipad-wk-03play` |
| HM-6 "No wrong letters yet" in red | **Fixed.** Muted grey until the first miss. | `hm-ipad-wk-03play` (before the miss) |
| HM-7 glow draws a screen-wide box | **Fixed.** `glowLine` runs over the `.hm-t` tiles. | `hm-ipad-wk-05solved-mid` |
| HM-8 no Take back at round end | **Fixed.** Two-tap Take back on the result screen (and the final screen). It reopens the puzzle just before the last try: score, `round--`, set-mode melt bonus, guessed letters, and any end card removed. | hm.js: `after undo … play` |
| HM-9 topics push Start off landscape | **Fixed.** Topics fold into one "🎲 Any topic ▾ change" row. Landscape setup is also two columns (names + Start left, options right). | land.js: Start bottom 945 → 472 of 820, scroll 0; `land-hangman-setup` |
| HM-10 small tools on iPad portrait | **Fixed.** 56 px tools in the portrait iPad query. | CSS; `hm-ipad-wk-03play` |
| HM-11 Delight: saved / melted snowman | **Done.** On a solve the melted parts pop back one at a time and the sun shrinks (the end state is the whole snowman, so reduced motion and resume are right). The puddle keeps two coal eyes and a smile. | `hm-ipad-wk-05solved-mid` (one arm back), `hm2-phone-03melted` |
| HM-12 Delight: best letter | **Done.** "Best letter: E (in it 2 times, found by Shakti)." from the log. | hm.js `roundend` |
| **FL-1** Duel strip lights the maker | **Fixed.** Lights the guesser; the maker's card says "✏️ word maker". | fl.js duel `main` line |
| FL-2 Race: whose row? | **Fixed.** Each row starts with a 26 px initial chip in the guesser's colour (two letters when names share one: Ap, Am), plus a colour key under the banner. | `fl-land-race-03mid` |
| FL-3 non-word plain black | **Fixed.** Red "❌ QZXJK is not in the word list…" as soon as the row is full; "Does it fit?" hidden for non-words. | fl.js `invalid … fit? false`; `fl-land-race-02invalid` |
| FL-4 grey keys without slash | **Fixed** (spec item 2). | `fl-land-race-03mid` |
| FL-5 team win credits one person | **Fixed.** Banner "Found together: SERVE in 5"; card "Found together in 5 guesses". | fl.js team `endscreen` |
| FL-6 Enter vs Guess | **Fixed.** Key is "Guess"; live check at full length; key enabled when full, shakes on a bad word. Rules and guide updated. | fl.js; suite |
| FL-7 landscape: right column ends early | **Fixed.** 72 px keys in landscape; right column centred against the board. | `fl-land-race-03mid` |
| FL-8 Pick one draws rare words | **Fixed.** `W.level(w) <= 2`. | code |
| FL-9 Delight: detective's trail | **Done.** End screen: "🔎 Detective's trail 1156 → 19 → 4 → 1 → 1 → 1", with "Which guess taught you the most?". Team card sub includes it. | fl.js `endscreen` lines |
| **GH-1** SLOTH silently ignored | **Fixed.** Before Add: "SLOTH is a word, but not on the everyday list, so it would not end the round." After Add: "…so the round goes on." Rules "Challenges" explain it. | gh.js `pending h` / `after SLOTH` |
| GH-2 hint lists Amma in 2p | **Fixed** (X4). | gh.js `opts 2p` |
| GH-3 hint is an always-on answer | **Fixed.** "💡 Can you think of an everyday word that starts with SLO?" + "Count them" → the number. Closes again after each letter. | gh.js `hint q` / `hint a` |
| GH-4 GHOST letters tiny | **Fixed.** 30×34 default, 34×38 iPad and landscape, 24×28 phone; earned letters in the player's colour. | `gh-ipad-wk-02roundover` |
| GH-5 tap then Add is slow | **Fixed.** Tapping the same letter again adds it; status "tap S again, or Add". | gh.js `pending` lines |
| GH-6 result tiles lose colours | **Fixed.** Each tile keeps who said it (challenge letters: the challenged player). | gh.js `tile colours`; `gh-ipad-wk-02roundover` |
| GH-7 landscape tiles small | **Fixed.** 74×88 in landscape. | gh2.js `74x88`; `gh-land-01play` |
| GH-8 Delight: trap line | **Done.** "🪤 Appa set a trap: after PIZZ, every letter finished a word or led nowhere." | gh2.js output; `gh-land-02trap` |
| **WL-1** Race ladders can be copied | **Fixed.** During Race the other ladders show their rungs as • • • • (step counts in the label). All are revealed on the end screen. Rules updated. | wl.js race `turn2` line; `wl-land-race-03turn`, `-05end` |
| WL-2 landscape race ladders cramped | **Fixed.** Race gets a wider ladder column (1.35fr), tiles up to 34×38 sized by container units, rails at the edges, ladders fill the height, labels clear of the rails. | `wl-land-race-03turn`, `-05end`, scroll 0 |
| WL-3 next-rung tiles hide matches | **Fixed.** `match: true` on the edit row. | wl.js `edit match … wl-t match` |
| WL-4 grey success banner | **Fixed.** Teal for "You reached…", rail for unfinished and ties. | `wl-phone-make-05end` |
| WL-5 "A shortest ladder" repeats theirs | **Fixed.** "Your ladder is one of the shortest" (Race: "Shakti, Appa and Amma all found a shortest ladder"), then a different shortest ladder that avoids their middle rungs, or "I can't find another ladder this short with different words." A ladder shorter than the iPad's says so. | wl.js `end` lines |
| WL-6 Make your own: no nudge to Goal | **Fixed.** "CAT. Tap Goal and type the goal word." and the Goal row pulses once (static gold edge with reduced motion). The goal is capped at the start's length. "🔎 Check it" removed: the Check key is enabled when both words are the same length. | wl.js make `make a … true`, `make b`; `wl-phone-make-01a` |
| WL-7 Delight: maker predicts | **Done.** After a good check: "🔮 Your guess:" buttons (target … target+4). End screen and card: "Shakti guessed 5 steps. It took 3. What made it easier?" | wl.js make `card`/`end`; `wl-phone-make-02checked` |
| **WB-1** TRET/NENE score | **Fixed.** A word only in the big dictionary asks: "AALII is in the big dictionary. Does anyone know what it means? [✅ Yes, count it] [❌ No]". No: "Nobody knew AALII, so it doesn't count." | wb.js `rare`/`no`; `wb-phone-03ask` |
| WB-2 phone list clipped, A–Z | **Fixed.** During play the newest word is first; "N words found ▸" opens every word A–Z on a sheet. End screen stays A–Z. | wb.js `sheet`; `wb-phone-05mid` |
| WB-3 rejected word wiped | **Fixed.** Too short or missing the middle letter keeps the letters ("Every word needs the middle letter, A. Add it."). Not-a-word and already-found are shown struck out and cleared on the next tap, as before. | wb.js `no middle … entry I L N`, `appa short … entry A I L N` |
| WB-4 no handicap | **Fixed.** "Shortest word (letters)" per player, stored by name, only the players in the game (3 / 4 / 5). The status says it: "Appa: make a word of 5+ letters with A in it." Old saves use their single length. | wb.js `minBy [3, 5]`; `wb-phone-01setup`, `land-wordbuilder-setup` |
| WB-5 "1 words found" | **Fixed.** Plural by count (also "1 guess so far" in Five-Letter and Jotto resume cards). | resume.js |
| WB-6 Delight: all seven on the ring | **Done.** The six ring letters then the middle one glow in order in the finder's colour. | `wb-phone-04pangram-mid`, `-05mid` |
| **X4** setup lists absent people | **Fixed in my games** (Jotto Head start, Ghost hint, Word Builder shortest word). Each game reads the setup card's name boxes and redraws its options on any click or input in setup. A stored name that isn't playing shows as Nobody. | jt2.js / gh.js `opts 2p` |
| **X6** keyboard drift | **Fixed in my games** to the spec above. | all scripts; suite |
| X1, X2, X3, X5, X7, X8 | **Needs shared change** (below). X2 and X5 have game-side workarounds. | |

Also done (coordinator request): icon `fiveletters` 🕵️ → 🔍, `jotto` 🔤 → 🔡 (also on each game's "choosing a secret
word" card). Landscape setup is two columns in Hangman, Ghost and Word Builder: Start bottom 945/833/895 → 472 of
820, no scroll.

**Counts:** 52 game observations fixed (all Blocks, Confusing, Polish and all 8 Delight ideas), plus X4 and X6 in my
files. 0 skipped. 6 need a shared change.

## Shared changes for the coordinator

1. **X1 (core.js, `TD.gameOver`)**: read `opts.coop` as well as `g.coop`:
   `TD.h('p', { class: 'small' }, (opts.coop || g.coop) ? 'Everyone answers.' : 'Everyone answers, winner and loser.')`
   and filter `TD.DEBRIEF` with `(opts.coop || g.coop)`. Then pass `coop: true` from Five-Letter Team, Word Ladder
   Team / Make your own, Word Builder Team. I did not add `coop: true` to the
   calls yet; it is ignored today. One line each when core supports it.
2. **X2 (core.js, `TD.turnBanner`)**: `el.style.setProperty('--pc', p ? p.color : 'var(--rail)')`. Workaround in my
   games: ties and neutral results pass `{ color: '#1f4e5f' }`, successes `{ color: '#2a9d8f' }`.
3. **X3 (style.css)**: one selected style for `.seg-btn.on` and chips, e.g. `background: var(--rail); color: #fff`.
   Hangman's `.hm-topic.on` and Ladder's `.wl-guess .seg-btn.on` already use dark fill.
4. **X4 (core.js, `TD.playerSetup`)**: call `opts.onCount && opts.onCount(count, names.slice(0, count))` at the end of
   `draw()`, and on name `input`. Then the three games can drop their `setupNames()` / `syncOpts()` blocks.
5. **X5 (app.js + shared keyboard)**: `document.addEventListener('touchstart', () => {}, { passive: true })` so iOS
   applies `:active`. Workaround in my games: the tapped key pops after each repaint (spec item 6). Still to verify
   on a real iPad.
6. **X6 (core.js + style.css)**: build `TD.keyboard({ onKey, back, action: { label, ok, onTap }, states, pick })` from
   the spec at the top, with one CSS block (`.td-kb`, `.td-k`, states `hit near miss noteOk sel`, the four size
   queries). Pass `pick: true` for Hangman's letter board (no ⌫ or action key; used keys disabled).
7. **X7 (app.js / style.css, header)**: on ≤400 px drop the icon or ellipsize earlier; "Five-Letter Detective" is
   still cut. A `shortTitle` field (e.g. "Detective") would also work.
8. **X8 (core.js, goal card)**: anchor the first-time goal card at the bottom edge in landscape so it doesn't cover
   the score strip.

## Tests

- `TD_ONLY=hangman,fiveletters,jotto,ghost,wordladder,wordbuilder node .dev/test-all.js`: **ALL PASSED** in Chromium
  and with `TD_BROWSER=webkit` (WebKit skips only the offline reload, as before).
- Real taps on every flow above at iPad portrait in WebKit (jt.js, hm.js, gh.js, wb.js, fl.js team, jt3.js),
  landscape in Chromium (fl.js race, wl.js race, gh2.js, land.js) and phone (jt2.js, hm2.js, fl.js duel, wl.js make,
  wb.js). Every run: no page errors, no page scroll, no buttons under 44 px apart from the shared QWERTY letter keys on
  phone (32–36 px wide, as before).
- Reduced motion: hm.js phone with `reducedMotion: 'reduce'` played a full game; end states correct (whole snowman
  after a solve, card shown).
- Resume and old saves (resume.js, WebKit): each game saved after one move, the new fields removed (`minBy`,
  `predict`, `review`, `last.by`, `last.trap`), reloaded, Continue: correct status, no errors. Jotto reloads into the
  review screen (jt.js `resumed`).
- Take back: Hangman during play and on the result screen; Jotto from the review screen; Ghost through five letters.

## Lens scores (before → after)

Order: First 30 s / Intuitive / Delight / Two-sided / Craft / Consistency / Thinking.

| Game | Before | After |
|---|---|---|
| Hangman | 8 / 7 / 7 / 7 / 8 / 7 / 6 | 8 / 9 / 8 / 8 / 9 / 8 / 7 |
| Five-Letter | 8 / 8 / 7 / 7 / 8 / 7 / 8 | 8 / 9 / 8 / 8 / 8 / 9 / 9 |
| Jotto | 6 / 5 / 5 / 4 / 7 / 6 / 9 | 7 / 8 / 7 / 8 / 8 / 8 / 9 |
| Ghost | 8 / 7 / 6 / 8 / 7 / 8 / 8 | 8 / 8 / 8 / 8 / 8 / 9 / 9 |
| Word Ladder | 8 / 8 / 7 / 6 / 7 / 8 / 9 | 8 / 9 / 8 / 8 / 8 / 9 / 9 |
| Word Builder | 9 / 8 / 7 / 7 / 7 / 7 / 6 | 9 / 9 / 8 / 8 / 8 / 8 / 8 |

Jotto's First 30 s stays at 7: three secret entries in a row are what the game needs.

## Learnings

1. `onclick: fn` passes the click event as the first argument. Word Builder's `submit(known)` read the MouseEvent as
   "known = true" and scored a rare word without asking. Wrap handlers that take parameters: `onclick: () => fn()`.
2. A note board next to a keyboard reads as a second keyboard. Putting them on different screens (notes replace the
   keyboard) works better than restyling alone. The after-guess review step also gives the guide a real target.
3. Until `TD.playerSetup` reports its count, a game can read the setup card's `.name-input` boxes and redraw on any
   click or input in setup. Event paths are fixed at dispatch, so a click on a seg button that the setup just
   replaced still bubbles to `root`.
