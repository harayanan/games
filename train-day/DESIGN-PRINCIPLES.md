# Train Day: design principles

Train Day exists so a parent, a parent and a 9-year-old spend a long journey thinking, making and talking
together. The device is a tool on the table, like a deck of cards or a board. Every game is checked against the
principles below before it ships.

## 1. People first, device second
- The device only does what paper and people can't do well: keep secrets, keep time, shuffle and deal, keep score,
  check rules and arithmetic, draw a board.
- In "Play together" games the device lies in the middle of the table and the playing happens on paper, out loud
  and with hands. In board games two or three heads lean over one screen; the screen is the board, nothing more.
- Nobody plays alone. There is no single-player mode except where a computer opponent teaches something specific
  (Take-Away, Factor Grab, Fifteen: losing to the trick is how you start to find it), and even then a parent sits alongside.

## 2. Every game builds a thinking muscle
- Each game names the thinking it builds: **strategy** (planning ahead), **logic** (reasoning from clues),
  **numbers** (number sense and calculation), **observation** (noticing), **creativity** (making something new),
  **words** (language and explaining), **teamwork** (thinking together). These are shown as tags on the game.
- Winning must come from that thinking, never from tapping fast or luck alone. Where luck is part of a game (Pig,
  Digit Dash, Sea Battle), the player still makes a decision on every turn that changes the result.
- Speed games are a small part of the set; each one has a "how did you work it out?" step after the answer.

## 3. Think out loud
- During board games, a 🧢 Thinking cap button offers one coaching question at a time ("What is the other player
  planning?", "Find two good moves. Which is better, and why?"). Parents model it: say why before you move.
- Hints come as questions first and answers last, behind a second tap.

## 4. Talk after every game
- When a game ends, the device shows two "Talk about it" questions: what was the turning point, what would you do
  differently, what did you notice. The winner and the loser both answer. This takes one minute and is where most
  of the learning sticks.

## 5. Discover the trick, don't be told it
- Strategies are hinted in steps and never forced. Tips in rule books are phrased so she can test them.
- Games with a hidden pattern (Take-Away, Fifteen, Secret Rule, Pig) invite her to form a guess, test it and
  explain it.

## 6. Make, don't only play
- Some games are about making: Game Inventor, Inventor's Pitch, Robot Parent, Secret Rule (person mode).
- Every other game ends its rule book with "Make it yours": change one rule, play again, and decide if it's better.
  Her house rules count as inventions.

## 7. Fair and hard for everyone
- A 9-year-old and two adults should all have to think hard. Use handicaps, per-player levels and co-op modes.
  Adults never throw a game; they take an open handicap and say what it is.
- Losing is normal and named kindly. The message after a loss points to what to try next.

## 8. No hooks
- No coins, gems, streaks, daily rewards, unlockables, levels that keep pulling you back, leaderboards across days,
  autoplay into the next game, or random prize boxes.
- Celebrations are short and end with the Talk-about-it card.
- Games have natural ends. After three games of the same thing in a row, the device suggests switching to a
  Play-together game or putting the device away.

## 9. Calm by design
- No ads, notifications, accounts or network. Sound is soft and can be turned off.
- Timers only where time is part of the game, and visible to everyone.
- The 7-hour plan includes device-free breaks.

## 10. She can read it and teach it
- Rule books are written for a 10-year-old to follow alone, with a picture of a real game situation. A good test:
  she reads the rules and then teaches a parent.
- Words are plain; any special word is explained the first time it appears.

## 11. Leave the screen curious
- Rule books include where the game comes from and a fun fact.
- Window Spotter and Good Guess end items with a "Wonder" question that sends attention outside the window or to
  a parent ("Why are wind turbines often on hills?").

## How the code supports this
- `skills`, `coach` and `debrief` fields on every game (see `core.js`): tags on the game tile, prompts for the
  🧢 button, and questions for the Talk-about-it card.
- `TD.gameOver(...)` ends a game: short celebration, then Talk about it, then the switch suggestion if needed.
- No game stores anything that rewards coming back (only saved progress and her own creations).
