# Round 1, slice S1b: Good Guess, NPAT, Secret Rule, Sketch and Guess, Seated Charades, 20 Questions

Lens: correctness and the design principles. Every game was played to the end at 820×1180, 1180×820 and 390×844 (scripts in `scratchpad/S1b/`). That covered both modes, resume after reload in Good Guess and NPAT, and Play again. The suite with `TD_ONLY` for the six games prints ALL PASSED. There are zero console errors.

Scores are Thinking / Together / Clarity / Craft / Correctness / Calm, out of 10.

## Good Guess
Before: 8 / 8 / 8 / 8 / 7 / 9. After: 8 / 8 / 8 / 8 / 9 / 9.
- **Bug:** after "Play again" the players rotate, but the scorebar highlighted `reader.index` (the player's original seat) and not their place in the rotated list. In game 2 the wrong player lit up as reader. Fixed, and tested over two full games.
- **Facts:** I checked all 125 stored answers and their hints.
  - "Channel Tunnel under the sea" was wrong: the part under the sea is about 38 km, and 50 km is the whole tunnel. I reworded the question.
  - Big Ben is the bell, not the tower. The question now says so.
  - The cat-teeth hint said cats have fewer teeth "because they only eat meat", which is a shaky cause. It now says "short face, less room for teeth".
  - The Apollo question now names the 1969 trip. Before, "the astronauts" was unclear.
  - The Celsius hint is now simpler.
  - Everything else checks out, including Apollo 11 leaving on a Wednesday and entering lunar orbit on a Saturday, and the 9 rows of 5 or 6 stars on the US flag.
- **Safari before 16.2:** that version has no `color-mix()`, so the card band became white text on white. I added a solid `background-color` fallback.
- **Still weak:** a reload during a "Check it yourselves" count loses the typed guesses and returns to the question. This is minor.

## Name Place Animal Thing
Before: 6 / 8 / 8 / 8 / 9 / 8. After: 7 / 9 / 9 / 8 / 9 / 8.
- **Talk step:** it is a timed writing race, so I added a talk step to the score screen and the rules. Each player names the cleverest answer someone else wrote, and says why.
- **Rules:** the rules now explain the word "spinner".
- **Coach question:** one said "alphabet song for names", which does not help. It now says to think of your class, cousins and books.
- **Still weak:** the iPad cannot check whether two players wrote the same answer. Scoring depends on players being honest, which is how the paper game works.

## Secret Rule
Before: 9 / 8 / 7 / 8 / 6 / 9. After: 9 / 8 / 9 / 8 / 9 / 9.
- **Bug:** the rules contained `\${COACH_HTML}`, so they showed the literal text "${COACH_HTML}". Fixed. The in-rules list is now removed (see "All four word games" below).
- **Loophole:** "Check my idea" gave 4 labelled sets for free, so a team could beat "fewest tests" by checking again and again. A check now counts as one test, and the rules say so.
- **Example text:** the example paragraph did not match its diagram. It suggested testing 50, 2, 1 when a descending set had already been tested. It now walks through the diagram's three tests and suggests 5, 5, 5 or 1, 50, 2.
- **Fun fact:** made accurate. Wason's subjects often stated wrong rules; the old text said they "never found out".
- **Idea card:** "Things that can fly" listed fish as a "doesn't fit" example, but flying fish exist. It now says dog.
- **Rules:** added a "Playing an adult vs a child" handicap. In Race, a grown-up must pass Check my idea before saying the rule.
- **Rules checked:** all 37 iPad rules. Their examples fit and their generators fit. The 30 idea cards' examples are also correct.
- **Still weak:** there is no save and resume. A game is about 20 minutes, so a reload loses the scores. In Race, saying a wrong rule and tapping Show ends the round with no point. That is harsh but clear.

## Sketch and Guess
Before: 7 / 9 / 8 / 8 / 9 / 7. After: 8 / 9 / 9 / 8 / 9 / 8.
- **Talk step:** principle 2 says speed games need a "how did you work it out" step. After each turn the result card now asks the guesser what gave it away, and asks the drawer what they drew first. After a time-out, everyone says how else the word could have been shown. The 2-player co-op end screen asks each player to pick a word and say how it was shown.
- **Rules:** "shout out guesses" became "say your guesses out loud", which suits a train carriage. The rules have a new step 7 ("the guesser says what gave it away"), and the example ends with Dad doing this.
- **Word list:** the category "Person" held dragon, unicorn and alien. It is now "Person or creature".
- **Still weak:** the co-op mode is a 5-minute "how many words" race, and "beat N next time" is a mild pull. It stays within one sitting, so I kept it.

## Seated Charades
Before: 7 / 9 / 8 / 8 / 9 / 7. After: 8 / 9 / 9 / 8 / 9 / 8.
- Same engine changes as Sketch: talk prompts after every turn and at the co-op end, and the new rule step and example.
- The category-sign tip now says "agree signs before you start". The old tip suggested flapping hands like ears for "animal".
- **Still weak:** the engine is duplicated in `sketch.js` and `charades.js`. Every fix must go into both files.

## 20 Questions
Before: 8 / 8 / 8 / 8 / 7 / 9. After: 9 / 8 / 9 / 8 / 9 / 9.
- **Attribute audit:** I checked all 55 items against all 26 questions (the full table was printed and reviewed), and no two items have the same answers. Fixes:
  - giraffe, "bigger than a car?": sometimes → yes
  - penguin, "lives in or travels on water?": sometimes → yes
  - goldfish, "usually red?": no → sometimes
  - sunflower, "a food?": no → sometimes (the seeds)
  - plane, "rolls on wheels?": yes → sometimes (only on the runway)
- **iPad mode:** the secret now comes from `TD.deck`, so it does not repeat. At 19 questions used, the screen says "One question left. Use it for your guess." Before, the 20th question could end the game with no chance to guess.
- **Rules:** added a "Sometimes" section that explains what a sometimes answer rules out (this matches the exact-match filter), and a "Playing an adult vs a child" handicap (grown-ups may name a thing only after question 10).
- **Still weak:** in iPad mode the team chooses from a fixed list of 26 questions. That is good for learning about splits but narrower than the paper game.

## All four word games (and Good Guess, NPAT)
- **Diagrams in the rule book:** each game's `.rd-<id>` CSS is only injected on mount. In `#/manual` the diagrams therefore rendered at full width (about 750px), which was huge. All six SVGs now carry inline size and frame styles.
- **Duplicate thinking-cap lists:** every rule book had its own "Thinking cap questions" list, and `app.js` `rulesHtml()` also appends `g.coach`. Each list showed twice. I removed the in-rules copies and added a Tips bullet that points to the 🧢 button.
- I checked the later brief sections ("UPDATE from the parent", "DESIGN PRINCIPLES") for all four word games. Manual sections and the SVG example are present, as are skills, coach, debrief, `TD.gameOver`, "Make it yours" and the fun fact. Hints come as questions first, answers last, in 20Q iPad mode and Good Guess. There are no hooks.

## For the coordinator
- `test-all.js` warns "mentions coins/gems/unlock/streak" for `goodguess.js`, `secretrule.js` and `twenty.js`. These are real coins (count your coins, a coin card) and not hooks. You could narrow the regex.
- The word games still have no save and resume. They are short (10–20 min), but Secret Rule and Sketch scores are lost on a reload.

## Learnings
1. `app.js` `rulesHtml()` already appends the coach and debrief lists to every rule book, so don't also list coach questions inside `rules`. Also check rules strings for escaped `\${...}`, which renders as literal text. A quick test is `/\$\{|undefined|NaN/.test(g.rules)`.
2. Diagram CSS that lives inside `mount()` never reaches `#/manual`. Put size and frame styles inline on the `<svg>` (`style="max-width:380px;width:100%;height:auto"`), or load the CSS at file load and not in mount.
3. After "Play again" rotates the players, `player.index` (original seat) and the array position disagree. Pass array positions to `scorebar.update()` and never `p.index`.
