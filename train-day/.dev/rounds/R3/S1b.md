# Round 3, slice S1b: Good Guess, NPAT, Secret Rule, Sketch and Guess, Seated Charades, 20 Questions

Lens: visual and interaction designer, iPad first. A mid-round request from the parent took priority: "Make instructions easier to understand in all games." That work is listed first.

Scores are Thinking / Together / Clarity / Craft / Correctness / Calm, out of 10.

## 1. Easier instructions (parent request, done first)

All six rule books are rewritten in the order the coordinator asked for:
- Goal (one sentence)
- What you need
- On your turn (3 to 5 numbered steps; one list per mode in 20 Questions and Secret Rule)
- How to win (one or two lines)
- The picture, with a 2 to 4 sentence caption
- A rule line, then tips, adult vs child, Make it yours, and the fun fact

Sentences above the line are about 12 words or fewer. A script checked the drawer text: no sentence above the line runs past 14 words, and there are no `${`, `undefined`, Dad or Mum. Old details that were not core steps (Check my idea, the 10% explanation, "Is it allowed?", "Sometimes", Skip, peeking) moved below the line. None was cut. All facts are kept as they were (Wason 1960, Fermi, Le Petit Bac, charades history, 1,048,576).

On-screen lines now say what to do next:
- 20 Questions: "Pass the iPad to Shakti. Everyone else, look away." / "Appa's turn: ask a question or make a guess" / "Shakti: say your question, then mark the pictures"
- Secret Rule: "Pass the iPad to Amma…" / "Amma: tap three numbers from 0 to 100" / "Will it fit? Tap what you think:" / "Know the rule? Say it out loud, then tap Show the rule."
- Sketch and Charades: "Pass the iPad to Shakti. Everyone else, look away." / "Read the word. Then tap Start the clock. The word hides, and you can tap the card to peek."
- NPAT: "Shakti: tap Spin for a letter" / the timer reads "Ready? Tap Start, then everyone writes" until it starts / scoring: "Read your words out loud, one heading at a time. Then tap 10, 5 or 0." I renamed "categories" to "headings" in the setup and the rules, so one word is used throughout.

Every new line uses Appa and Amma.

## 2. Per game (visual lens)

### 20 Questions
Before 9/9/9/8/9/9 → after 9/9/9/9/9/9.
- **Marking board, iPad portrait.**
  - Before: two columns left a 350px empty band, and the pictures were 62px wide with names cut off ("sunflo…", "chocol…").
  - Now: one column. Counter and last answer sit side by side, then the three buttons in one row (Our own question · Question list · Make a guess), then all 55 pictures at full width in 80px cells.
  - Names wrap to two lines with hyphens ("straw-berry", "mobile phone"). Everything fits in 1180px with no scrolling.
  - Marking mode puts steps 1 and 2 side by side above the pictures.
- **Landscape:** the field column is wider (1 : 1.7), so all 55 pictures fit above the fold. Before, the last row was cut off.
- **Marks:** a solid teal ✓ or amber ~ badge on the corner of each marked picture. It replaces the small emoji that sat on top of the picture. Tapping a picture gives a press-down response.
- **Feedback:** after each answer, the pictures it rules out fade out over about 450ms, so everyone sees what the answer did. The page scrolls to the top after each answer, so on a phone the answer is visible. Before, it stayed scrolled at the bottom of the pictures.
- **Secret card (person mode):** larger (word 3.2rem in portrait), with "🔒 Only Shakti looks" on the card.
- **End screen:** the banner is teal for "Found it" and rail blue for "The iPad wins". Before, both were grey.
- Added a reduced-motion block.

### Sketch and Guess / Seated Charades (shared engine; the diff of the two engine sections is empty)
Sketch: before 8/9/9/8/9/8 → after 8/9/9/9/9/8. Charades: before 8/9/9/8/9/9 → after 8/9/10/9/9/9.
- **Bug-level craft fix:** the secret card showed the category's emoji as a big picture beside the word. Examples: 🧸 next to "plane", 🍎 next to "watermelon", 🌳 next to "mountain". That misleads a drawer or actor. The emoji now sits small in the category band. The word is the hero (2.8rem, 3.2rem in iPad portrait), with "🔒 Only Shakti looks" on the private card.
- Both rule-book diagrams were changed to match.
- The timer's **Reset** button is hidden during a turn. A stray tap handed out a fresh minute.
- The "Guessed by" buttons are tinted in each player's colour.
- Added a reduced-motion block.

### Secret Rule
Before 10/9/9/8/9/9 → after 10/9/10/9/9/9.
- **iPad landscape:** before, the predict buttons sat below the fold, and after each test the turn banner scrolled out of view. Now the last result ("1 · 2 · 50 ❌ doesn't fit 😮 Surprise") moves to the top of the right column, and the keypad is a little more compact when the screen is under 900px tall. The banner, keypad, both predict buttons and the result are all on one screen.
- On a phone, the result now appears just below the predict buttons that were tapped.
- Added a reduced-motion block.

### Good Guess
Before 8/8/8/8/9/9 → after 8/8/9/9/9/9.
- **Reveal, landscape:** the number line had been scaled to 950px wide, with 27px labels. It is now capped at 680px. "How could you work it out?" and "Wonder" sit side by side. Together this brings Next question up to the fold.
- **Reveal, phone:** the three result cards sit in one compact row instead of three stacked cards, which saves about 250px.
- Added a reduced-motion block.

### Name Place Animal Thing
Before 7/9/9/8/9/8 → after 7/9/10/9/9/8.
- **Landscape:** the letter tile is on the left, and the headings, clock and buttons are on the right. Before, "Score this round" was cut off at the bottom edge.
- The clock's Start button is larger: 60px high, the main action of the round.
- On a phone, 4 headings sit in one row of 4. Before, "Thing" was left alone on a second row.
- Added a reduced-motion block.

## Testing
- I played each changed game at 820×1180, 1180×820 and 390×844:
  - 20 Questions: iPad mode to the end, person mode to the play screen
  - Secret Rule: 3 rules to the end, and person mode to the tally
  - Sketch and Charades: 3-player games to the end, and co-op to the clock
  - Good Guess: 5 questions to the end
  - NPAT: spin to scoring
- Zero console errors from my files.
- `TD_ONLY=goodguess,npat,secretrule,sketch,charades,twenty` prints **ALL PASSED**. One run failed with "HR is not defined" from pig.js, which another reviewer was editing; the next run passed.
- Scripts: `rounds/R3/S1b-work/`. Screenshots: `rounds/R3/S1b-shots/`, in before-*, after-*, end-* and rules-* sets.

## Still weak
- 20 Questions, landscape: "Our own question" wraps to three lines in the 280px left column.
- The Sketch and Charades engine is still duplicated.
- Good Guess, landscape: the reveal's Next button sits right at the fold.

## For the coordinator
- Rule books use an inline `<hr style=…>` (no shared const), so they also render in #/manual.
- core.js `TD.timer` has no way to hide Reset. Sketch and Charades hide it with game-scoped CSS. A `noReset` option in core would be cleaner.

## Learnings
1. **Emoji next to a secret word must belong to that word.** A category emoji shown large beside the word reads as a picture of the word (🍎 + "watermelon"). Put category icons in the band, and give the word the space.
2. **In iPad portrait, a picture grid wants the full width.** Two equal columns at 820px squeeze a 55-item grid to 62px cells and leave a tall empty band. Use `(orientation: portrait)` to stack the side panel, set its cards side by side, and give the grid 80px cells with hyphenated two-line names (`hyphens:auto` + `-webkit-line-clamp:2`).
3. **Put the result of a tap where the eyes already are.** After a predict tap, show the answer next to or just below the button, and scroll to the top when a whole new state is drawn. On landscape iPads, check that the main action is above 820px.
