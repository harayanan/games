# R6 · S6a review: the six word games

Hangman, Five-Letter Detective, Jotto, Ghost, Word Ladder and Word Builder.

Screenshots are in `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6a-shots/` (written below as `SH/<name>.png`).
The Playwright scripts are in `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6a-work/`. Every game was played to the end
with real taps on iPad portrait in WebKit (820×1180), iPad landscape in Chromium (1180×820) and phone in Chromium (390×844).
That covered the guide (taken once and skipped once), Take back, Play again and reload/resume, plus the secret-word modes
(Hangman "One player sets", Five-Letter Duel, Jotto with 2 and 3 players, Word Ladder "Make your own"). No page errors.
No page scroll during play on iPad.

## 1. Slice summary

The word games are in good shape: the same key sizes everywhere, live status lines that end with the next tap, clean
pass covers, and resume works in every game. Three things let them down:
- Jotto can leak a secret, and its notes board looks like a second keyboard.
- Two games accept words a 9-year-old cannot judge: Ghost Starter silently ignores SLOTH and KOALA, and Word Builder
  scores TRET and NENE.
- Each game builds its own copy of the "shared" keyboard, and the copies have drifted apart: crossed-out keys, the
  action-key wording and when a bad word gets caught.

All six games feel different from each other. The overlaps are Five-Letter Duel and Jotto, which share a secret word,
a keyboard and a dark tile style.

**The 3 most important fixes**
1. **JT-1 (Blocks)**: "👀 My word" shows the secret of *whoever's turn it is*, with no cover. Anyone who taps it sees
   the other player's word.
2. **JT-2 + JT-3 (Confusing)**: an A–Z notes board sits right above the QWERTY keyboard and looks like a second
   keyboard. Also, the turn passes the moment you tap Guess, so you can never mark notes after hearing your count.
3. **HM-1 (Confusing)**: in Solve it, a child types the whole word (C-A-V-E). The game wants only the missing letters,
   so the solve fails and the snowman melts.

**Counts:** Blocks 1 · Confusing 14 · Polish 37 · Delight ideas 8 (60 observations, 8 of them cross-app).

## 2. Per game

Lens order: First 30 s / Intuitive play / Delight / Two-sided / Visual craft / Consistency / Thinking value.

### Hangman (⛄) — 8 / 7 / 7 / 7 / 8 / 7 / 6
- First 30 s 8: the guide is short and the snowman explains the stakes without words.
- Intuitive 7: the solve input and the round-end wording mislead.
- Delight 7: the melt animation and the growing sun are charming.
- Two-sided 7: the set-mode covers are clean, but a misspelt secret can be locked.
- Craft 8.
- Consistency 7: no Take back at round end, faint vowel tint.
- Thinking 6: tapping letters mostly runs on frequency; the solve decision is where the thinking happens.

1. **[Confusing]** All sizes, Solve it.
   - What I saw: the status says "type the missing letters, in order". A child types the whole word, so C goes into the
     first *blank*, the check fails ("Not CAAAA") and a snowman part melts (`SH/hm-ipad-wk-13solve-typed.png`,
     `SH/hm-ipad-wk-14wrongsolve.png`).
   - Why it matters: she is penalised for doing the natural thing.
   - Fix: let her type the whole word. Put the cursor on every tile. When the typed letter matches a revealed tile at
     the cursor, accept it and move on. Check compares the full word. The missing-letters input still works, because a
     revealed tile is skipped when the typed letter does not match it.
2. **[Confusing]** Round end after a solve.
   - What I saw: the banner says "Appa found the last letter" and the score jumps by 4 with no reason given. The
     message "Appa solved it and scores 4" is set in `trySolve` but never painted, because `renderRoundEnd` ignores
     `msg` (`SH/hm-ipad-wk-16roundend.png`).
   - Fix: after a solve, the banner reads "Appa solved it: +4 (1 for each blank left)". After a last letter it reads
     "Appa found the last letter: +N".
3. **[Confusing]** Phone, One player sets.
   - What I saw: a misspelt or unknown word (GIRAF, XYZ) can be locked. The status only says "Check the spelling. Then
     tap Next." (`SH/hm-phone-set-enter-phrase.png`). Jotto and Five-Letter Duel block such words.
   - Why it matters: GIRAF makes the puzzle unsolvable for the guessers.
   - Fix: when any word is not in the list, show the status in red ("GIRAF is not in the word list. Is it spelt
     right?"). The Next key becomes "Use anyway" and needs a second tap, which keeps names possible.
4. **[Polish]** Take back.
   - What I saw: the status repeats itself: "Took back Appa's last try. Appa: tap a letter. Appa: tap a letter, or
     Solve it."
   - Fix: set `msg = "Took back Appa's last try."` only.
5. **[Polish]** iPad portrait.
   - What I saw: the vowel tint (#fbeccd on #fff) is almost invisible on a flat iPad (`SH/hm-ipad-wk-03guide1.png`).
     The rules say "The keyboard tints them."
   - Fix: use #fde2a6 with a 3 px gold bottom edge, or a small dot under each vowel.
6. **[Polish]** All sizes.
   - What I saw: "No wrong letters yet." is printed in the dark-red miss colour and reads as an error.
   - Fix: show it in muted grey until the first miss.
7. **[Polish]** Round end.
   - What I saw: `glowLine` lights the full-width `.hm-word` box, which draws a screen-wide rectangle instead of a
     glow round the tiles (`SH/hm-ipad-solved3.png`).
   - Fix: glow `.hm-t`, or give `.hm-word` `width: fit-content; margin: 0 auto`.
8. **[Polish]** Round end.
   - What I saw: there is no Take back. Ghost and Word Ladder both offer it on their round-over screens. A mis-tapped
     last letter or Check can't be undone.
   - Fix: add Take back on `roundover`. It restores the last log entry and does `round--`.
9. **[Polish]** iPad landscape setup.
   - What I saw: the 18 topic chips push Start below the fold (`SH/land-hangman-start.png`).
   - Fix: on landscape, lay the topics out in 3 columns or fold them into one "Topic: 🎲 Any ▾" row that opens the chips.
10. **[Polish]** iPad portrait play.
    - What I saw: the tools are 44 px tall under 70 px keys, with about 100 px of empty space below
      (`SH/hm-ipad-wk-06melt-mid.png`).
    - Fix: in the `min-height:1000px` query, use `.hm-tools .btn { min-height: 56px; font-size: 1rem }`.
11. **[Delight idea]** On a solve, the melted parts pop back on one by one (arms, scarf, hat) and the sun shrinks, so
    saving the snowman feels earned. On a melt, the puddle keeps the two coal eyes and a smile.
12. **[Delight idea]** Round end adds "Best letter: A (found 2 times, by Shakti)". This is the debrief question "Which
    letter helped the most?" answered with data. The log already holds `n`.

### Five-Letter Detective (🕵️) — 8 / 8 / 7 / 7 / 8 / 7 / 8
- First 30 s 8: the guide waits for a real word.
- Intuitive 8: the legend, keyboard colours and "Does it fit?" all teach.
- Delight 7: the flip and bounce are good.
- Two-sided 7: Duel covers are clean, but the Duel score strip misleads.
- Craft 8.
- Consistency 7: "Enter" vs "Guess", no slash on grey keys.
- Thinking 8.

1. **[Confusing]** Duel, all sizes.
   - What I saw: the score strip highlights the word maker (Shakti, orange outline) while the banner says "Appa's guess
     at Shakti's word" in teal (`SH/fl-phone-duel-play.png`).
   - Why it matters: a child reads the highlighted card as "whose turn".
   - Fix: highlight the guesser (`sb.update(S.scores, S.turn)`) and add "✏️ word maker" under the maker's name.
2. **[Confusing]** Race, iPad landscape.
   - What I saw: who typed each row is shown only by a 9 px dot left of the row. With 3 players and "use other people's
     clues", the table can't see whose guess was whose (`SH/fl-land-race-mid.png`).
   - Fix: give each row a 5 px left border in the player's colour, or a 20 px initial chip ("S", "A"), plus a small
     colour key under the banner.
3. **[Polish]** All sizes, a word that is not in the list.
   - What I saw: the message is plain black text and the only sign is a shake. "🧐 Does it fit?" is still offered for
     a non-word (`SH/fl-ipad-wk-06invalid.png`).
   - Fix: show the status in #8a2d0e with ❌. Hide "Does it fit?" while `!W.isWord(entry)`.
4. **[Polish]** Keyboard.
   - What I saw: grey "not in it" keys differ from fresh keys only by a light grey fill. Hangman and Jotto add a red
     slash (compare `SH/fl-land-race-mid.png` with `SH/hm-ipad-wk-06melt-mid.png`).
   - Fix: give `.fl-k.m0::after` the same red slash as `.hm-k.miss::after`.
5. **[Polish]** Team win.
   - What I saw: the banner says "Shakti found QUOTE" and the card says "Shakti typed the last guess", which credits one
     person in a team game (`SH/fl-ipad-wk-11card.png`).
   - Fix: in Team, the banner reads "Found together: QUOTE in 3".
6. **[Polish]** Consistency.
   - What I saw: the action key is "Enter" here and "Guess" in Jotto, for the same action. Jotto explains a bad word as
     soon as 5 letters are typed; Five-Letter waits for Enter.
   - Fix: rename the key to "Guess". Check the word live at full length (red status). Keep the key enabled so the shake
     still happens on tap.
7. **[Polish]** iPad landscape.
   - What I saw: the right column ends at about y = 410, leaving about 400 px empty. The keys are capped at 60 px
     (`SH/fl-land-race-mid.png`).
   - Fix: in landscape, use `.fl-k { min-height: 72px }` and centre `.fl-right` vertically against the board.
8. **[Polish]** Duel, "🎲 Pick one for me".
   - What I saw: it draws from every answer, including less common words (TENTH, CEASE, BREED in 8 picks).
   - Fix: use the same `W.level(w) <= 2` filter as `pickSecret`.
9. **[Delight idea]** The end screen shows a "detective's trail": how many common words still fitted after each guess
   (858 → 41 → 3 → 1). It uses `pool(len).filter(fits)` per prefix of `S.guesses` and answers the debrief "Which
   guess taught you the most?" with data.

### Jotto (🔤) — 6 / 5 / 5 / 4 / 7 / 6 / 9
- First 30 s 6: three secret entries in a row before anything happens, and a guide step points at nothing.
- Intuitive 5: two letter grids, and notes can't be taken after a guess.
- Delight 5: the count roll-up is nice, the rest is flat.
- Two-sided 4: the peek leak.
- Craft 7.
- Consistency 6.
- Thinking 9: the best logic game in the slice.

1. **[Blocks]** All sizes, "👀 My word".
   - What I saw: it shows the secret of `S.turn`, with no cover and no question about who is asking. During Appa's
     turn, any tap opens "Appa's secret word HOUSE" for 4 s (`SH/jt-ipad-wk-3p-12peek.png`). The button sits next to
     "How to think", which Shakti will tap.
   - Fix: on tap, ask "Whose word? [Shakti] [Appa] (Amma)". Then show a pass cover, "Only Appa looks. I'm Appa, show
     me". Then show the word and hide it after 4 s as now.
2. **[Confusing]** All sizes.
   - What I saw: the notes board (A–Z, white keycaps) sits directly above the QWERTY keyboard and looks like a second
     keyboard. In my test, tapping "C" on it crossed C out instead of typing it, and the entry stayed empty
     (`SH/jt-ipad-wk-3p-11notes-tap.png`, `SH/jt-phone-2p-lastturn.png`).
   - Fix: make the notes look like paper. Use small round chips on a lined card titled "✏️ My notes on Appa's word".
     On iPad, move it to the left column under the guess log. On phone, put it behind a "✏️ Notes" toggle. Keep the
     cream keycap look for the real keyboard only.
3. **[Confusing]** Flow.
   - What I saw: Guess passes the turn at once, so the guesser never marks notes after hearing the count. The notes
     board on screen then belongs to the next player. Rules step 3 tells her to do exactly that. With 3 players, guide
     step 5 ("Notes board: tap a letter once for ✕…") points at a placeholder card, because the next player hasn't
     picked a target (`SH/jt-ipad-wk-3p-09guide-notes.png`).
   - Fix: after Guess, stay on the guesser's screen showing the count, their notes and one button, "Done: Appa's
     turn". The turn passes on that tap, and guide step 5 can then point at the real board.
4. **[Confusing]** Phone.
   - What I saw: the notes cells are 23×40 px, 13 to a row (`SH/jt-phone-2p-lastturn.png`). The status runs to 4 lines.
   - Fix: lay the notes out 9 per row (3 rows), or fold them away as in JT-2.
5. **[Polish]** Two-sided.
   - What I saw: during Shakti's turn, her ✕/✓ marks on Appa's word are on the shared screen. This is not a secret, but
     it shows Appa what she has worked out.
   - Fix: this is covered if the notes open on a "✏️ Notes" tap (JT-2).
6. **[Polish]** 3 players.
   - What I saw: the new player's status starts with the previous result, "CRANE shares 1 letter with Appa's word.
     Appa: tap whose word to guess.", which reads as Appa's own result (`SH/jt-ipad-wk-3p-10turn2.png`).
   - Fix: name the guesser: "Shakti's CRANE shares 1 letter with Appa's word."
7. **[Polish]** Setup.
   - What I saw: "Head start" lists Amma in a 2-player game. Picking her silently means nobody.
   - Fix: list only the players in this game (see X4).
8. **[Polish]** Secret entry.
   - What I saw: "Write it on your paper and hide it." adds a step that 👀 My word already covers, and a 9-year-old may
     write it where others can see (`SH/jt-ipad-wk-3p-04enter-ok.png`).
   - Fix: "Remember it. You can peek later with 👀. Tap Lock."
9. **[Delight idea]** A count of 0 shows "Zero! None of C R A N E are in Appa's word" and a one-tap "✕ all five" on
   the notes board. This turns the rules tip into the moment it describes.
10. **[Delight idea]** A "Jotto!" find flips the five tiles one by one into the finder's colour, the same move as the
    end card, instead of only a 🎯 badge.

### Ghost (👻) — 8 / 7 / 6 / 8 / 7 / 8 / 8
- First 30 s 8: the guide is good and tapping then Add stops mis-taps.
- Intuitive 7: Starter's everyday-word boundary is invisible.
- Delight 6: the round results are plain text.
- Two-sided 8: the challenge flow is fair and public.
- Craft 7: the score letters are tiny.
- Consistency 8.
- Thinking 8.

1. **[Confusing]** Starter.
   - What I saw: 5-letter words a 9-year-old knows are not on the everyday list: SLOTH, KOALA, LLAMA, MANGO, SNAIL,
     PIXIE (also CRAYON, UNICORN; checked against `TD.WORDS.common`). Finishing one does not end the round, and nothing
     says why.
   - Why it matters: the table will argue.
   - Fix: when the fragment passes `TD.WORDS.isWord` and has at least 5 letters but is not everyday, add a status line:
     "SLOTH is a word, but not on the everyday list, so the round goes on."
2. **[Confusing]** Setup.
   - What I saw: "Possible-words hint for" lists Amma in a 2-player game (`SH/gh-ipad-wk-02guide1.png`). Picking her
     means nobody gets the hint.
   - Fix: list only the players in this game (X4).
3. **[Polish]** Hint.
   - What I saw: the possible-words count is an always-on answer. "💡 Possible words: 0" after QZ tells her to
     challenge without thinking. Design principle 3 says questions come first and answers sit behind a second tap
     (`SH/gh-ipad-wk-06hint-pending.png`).
   - Fix: show "💡 Can you think of a word that starts with PLA?" with a "Count them" tap that reveals the number. Reset
     it after each letter.
4. **[Polish]** All sizes.
   - What I saw: the GHOST letters on the player cards are 24×26 px (18×22 on phone) faint dashed boxes. The game's
     score is the smallest thing on screen (`SH/gh-ipad-wk-10roundover.png`, `SH/gh-phone-end.png`).
   - Fix: make them 34×38 on iPad, with earned letters in the player's colour.
5. **[Polish]** Input.
   - What I saw: tap a letter, then Add, is safe but slow for a confident player.
   - Fix: tapping the same key again also adds it. The status then reads "Tap R again, or Add".
6. **[Polish]** Round over.
   - What I saw: the finished word is shown in neutral grey tiles, so who said which letter is lost
     (`SH/gh-ipad-wk-10roundover.png`).
   - Fix: keep each player's colour on the result tiles (`S.by` is already there).
7. **[Polish]** iPad landscape.
   - What I saw: the word tiles are 58×70 with about 350 px empty below (`SH/land-ghost.png`).
   - Fix: in the landscape query, use the 74×88 portrait-iPad tile size.
8. **[Delight idea]** "Trap" line. If every letter after the last fragment would have finished a word or led nowhere
   (after PLAN: PLANE, PLANK, PLANT), the round-over card says "Appa set a trap: after PLAN, every letter made a word."
   It can be computed with `finishes()` and `reachable()` on the prior fragment. This is a ready-made talk moment for
   the "Which letter caught someone out?" debrief.

### Word Ladder (🪜) — 8 / 8 / 7 / 6 / 7 / 8 / 9
- First 30 s 8: pulsing tiles show the first tap, and a key tapped first gets a gentle reason.
- Intuitive 8: live ✅/❌ before Add.
- Delight 7: the rung slide is nice.
- Two-sided 6: in Race the ladders can be copied.
- Craft 7: Race ladders are cramped.
- Consistency 8.
- Thinking 9.

1. **[Confusing]** Race.
   - What I saw: every ladder is fully visible, so later players can copy the leader. In my run Amma copied Shakti's
     rungs word for word and tied (`SH/wl-land-race-appa.png`).
   - Why it matters: Race stops being a thinking race.
   - Fix: during Race, show other ladders as step counts with hidden tiles (• • • •). Reveal them side by side on the
     end screen.
2. **[Polish]** Race, iPad landscape.
   - What I saw: in the small ladders, 4-letter tiles touch the side rails and the 🏁 and number labels overlap the
     left rail, with about 450 px unused below (`SH/wl-land-race-appa.png`).
   - Fix: in landscape, use 34×38 tiles for `.wl-ladder.small`, `min-height: calc(100dvh - 260px)`, and 8 px more
     rail inset.
3. **[Polish]** Next rung.
   - What I saw: the tiles don't show which letters already match the goal. The rungs do, in green
     (`SH/wl-ipad-wk-07turn2.png`).
   - Why it matters: the rules tip "keep the green letters" is hidden exactly where she chooses.
   - Fix: pass `match: true` to the edit-row `tiles()`.
4. **[Polish]** Team end.
   - What I saw: the banner is grey (#888, because the player is null) for a success, "You reached LEG"
     (`SH/wl-ipad-wk-13end.png`).
   - Fix: use teal #2a9d8f (see X2).
5. **[Polish]** End.
   - What I saw: when the family hits the target, "A shortest ladder" repeats their own ladder.
   - Fix: if it equals theirs, say "Your ladder is one of the shortest." Then show a different shortest path if one
     exists (run the search avoiding their middle rungs).
6. **[Polish]** Make your own, phone.
   - What I saw: after CAT, the status still says "type a start word of 3, 4 or 5 letters". It only moves to Goal at 5
     letters, and nothing says to tap the Goal row. The Check key and the "🔎 Check it" button do the same thing
     (`SH/wl-phone-make-a.png`).
   - Fix: at 3 or more letters, the status reads "CAT. Tap Goal and type the goal word.", with the Goal row pulsing
     once. Drop the "🔎 Check it" button.
7. **[Delight idea]** Make your own: before "Challenge", the maker predicts "How many steps will they need?" (a one-tap
   number). The end screen shows the prediction against the result. This gives the maker a job while the others climb,
   on the same prediction pattern as Secret Rule.

### Word Builder (🌼) — 9 / 8 / 7 / 7 / 7 / 7 / 6
- First 30 s 9: the ring needs no reading.
- Intuitive 8: rejected words are shown struck through with a reason.
- Delight 7.
- Two-sided 7: the found list is shared.
- Craft 7: the phone list is clipped.
- Consistency 7: its own input, which is fine, but it wipes the entry.
- Thinking 6: rare dictionary words reward letter-mashing, and the adults have no handicap.

1. **[Confusing]** All sizes.
   - What I saw: any word in the big dictionary scores, including TRET, NENE, CETE, INTI, INGLE and LINO (`isWord` is
     true for all of them). Mashing letters earns points, and an adult who knows Scrabble words wins.
   - Fix: a word not on the everyday list asks the table "INTI is in the big dictionary. Does anyone know what it
     means? [Yes, count it] [No]", or it scores only 1 point.
2. **[Confusing]** Phone.
   - What I saw: the found list is clipped to one row (84 px) and sorted alphabetically. With 17 words found, 4 were
     visible, so players repeat words and the newest word is often hidden (`SH/wb-phone-team-mid.png`).
   - Fix: sort newest first in the clipped view, and make "17 words found ▸" open a full sheet.
3. **[Polish]** All sizes.
   - What I saw: a rejected word is wiped. For "too short" or "needs the middle letter" she has to retype it from
     scratch (`SH/wb-ipad-wk-04nonsense.png`).
   - Fix: keep the letters for too-short and missing-middle, since the status already says what to add. Clear only a
     not-a-word on the next tap.
4. **[Polish]** Take turns.
   - What I saw: there is no per-person handicap. Appa found ENGINEER and PIERCING (23 points) against Shakti's EPIC
     (`SH/wb-ipad-wk-12mid.png`).
   - Fix: set the shortest word per person (Appa 5, Shakti 3), tied to a name as in the R2 learnings.
5. **[Polish]** Resume card.
   - What I saw: it says "1 words found".
   - Fix: make the plural depend on the count.
6. **[Delight idea]** A word that uses all seven letters lights up the seven ring letters once, in order
   (`TD.fx.glowLine` over `.wb-l`), so the table sees "all seven" on the ring. Today it is only a 🌟 status line and a
   small burst on a chip (`SH/wb-ipad-wk-12mid.png`).

### Do the games feel distinct, and does the keyboard feel right?
- **Distinct.** Each game has its own picture: the snowman, a dark code board, a dark vault of tiles with a count
  badge, coloured fragment tiles with GHOST cards, a ladder, a flower ring. The overlaps are Five-Letter Duel and
  Jotto (a secret 5-letter word, the same keyboard, dark tiles). Jotto's identity rests on the count badge and the
  notes, which are its weakest parts today (JT-2, JT-3). Word Builder is the only one without QWERTY, which suits it.
- **Keyboard feel.** Key sizes are the same in all games (52/70/60/46 px), and letters pop or glide into their tiles
  (Five-Letter, Ghost, Ladder). Sound is off by default, so the press itself is the main feedback, and that is weak
  (X5).
- **Valid or invalid word.** The reason is always given in words. Jotto and Ladder check live before the action key,
  which is best. Five-Letter and Word Builder check on submit. Ghost Starter and Word Builder have the hidden
  word-list problem (GH-1, WB-1).
- **Secret-word handover.** Clean everywhere except JT-1. Covers name the person, nothing secret is left behind the
  cover, the setter sees "The word is locked", and resume returns to the right cover (tested on Jotto mid-entry).

## 3. Cross-app observations (for the platform fixer)

- **X1 [Confusing]** Talk-about-it card.
  - What I saw: co-op modes say "Everyone answers, winner and loser.": Five-Letter Team, Word Ladder Team and Make
    your own, Word Builder Team (Word Ladder Team card; Word Builder Team card). `g.coop` is set per game, not per
    mode.
  - Fix: `TD.gameOver` accepts `opts.coop`; games pass it in team modes.
- **X2 [Polish]** `TD.turnBanner().set(null, …)`.
  - What I saw: it paints #888 grey, which reads as "disabled". It is used for successes ("You reached LEG",
    `SH/wl-ipad-wk-13end.png`) and neutral results ("The word was HELLO", `SH/fl-phone-duel-round1end.png`).
  - Fix: default to `var(--rail)` #1f4e5f.
- **X3 [Polish]** Setup.
  - What I saw: one card uses two selected styles. The segmented control marks a choice with a white raised pill; the
    chips mark it with a dark fill (`SH/hm-ipad-wk-01setup.png`).
  - Fix: pick one, for example dark fill with white text everywhere.
- **X4 [Polish]** Setup options that name people.
  - What I saw: Jotto "Head start" and Ghost "Possible-words hint for" use `TD.names()`, so they list Amma when only 2
    play.
  - Fix: `TD.playerSetup` calls `opts.onCount(count)` (or passes the count to `extra`) so games can redraw with
    `names.slice(0, count)`.
- **X5 [Polish, verify on a real iPad]** Key press feedback.
  - What I saw: iOS Safari only applies `:active` on touch when a `touchstart` listener exists; the app has only
    `pointerdown`. Every key tap also re-renders the whole root, so the pressed button is replaced before release.
  - Why it matters: with sound off, the keys probably show no "pressed" frame on the iPad.
  - Fix: `document.addEventListener('touchstart', () => {}, { passive: true })` in app.js. In the shared keyboard,
    either keep the keyboard node across repaints or call `TD.fx.pop(key)` on tap.
- **X6 [Polish]** The shared keyboard is six copies.
  - What I saw: `hm-k`, `fl-k`, `jt-k`, `gh-key`, `wl-key` (Word Builder uses a ring) have drifted apart. The "not in
    it" mark is a slash in some and plain grey in others. The action key says Enter, Guess, Add, Check, Next or Lock.
    Some games check a word live, others on submit.
  - Fix: add `TD.keyboard({ onKey, back, action: { label, ok, onTap }, states })` in core.js, with states
    `hit | near | miss | noteX | noteOk`, one CSS block and the X5 press fix. The games then pass only labels and
    states.
- **X7 [Polish]** Phone header.
  - What I saw: long titles are cut off ("Five-Letter D…", `SH/fl-phone-duel-play.png`).
  - Fix: on narrow screens drop the icon or use a short title.
- **X8 [Polish]** Goal card, iPad landscape.
  - What I saw: the first-time goal card covers the score strip and the first status line (`SH/land-wordbuilder.png`).
  - Fix: anchor it over the board area or at the bottom edge.

## Top 10
1. JT-1 [Blocks]: "👀 My word" reveals the current player's secret to anyone who taps it.
2. JT-2 [Confusing]: the notes board looks like a second keyboard and crosses letters out instead of typing them.
3. JT-3 [Confusing]: you can't take notes after your own guess, and guide step 5 points at nothing with 3 players.
4. HM-1 [Confusing]: typing the whole word in Solve it fails and melts the snowman.
5. GH-1 [Confusing]: in Starter, SLOTH, KOALA and SNAIL silently don't end the round.
6. WB-1 [Confusing]: rare dictionary words (TRET, NENE) score, which rewards mashing letters.
7. WL-1 [Confusing]: in Race, players can copy the leader's visible ladder.
8. HM-3 [Confusing]: a misspelt Hangman secret (GIRAF) can be locked.
9. FL-1 [Confusing]: the Duel score strip highlights the word maker, not the guesser.
10. X1 [Confusing]: co-op modes still say "winner and loser" on the Talk-about-it card.
