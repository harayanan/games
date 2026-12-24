# Round 2, slice S1b: Good Guess, NPAT, Secret Rule, Sketch and Guess, Seated Charades, 20 Questions

Lens: game designer. Scores are Thinking / Together / Clarity / Craft / Correctness / Calm, out of 10.

I played every changed game to the end at 820×1180, 1180×820 and 390×844. That covered both modes of each game, a reload in the middle of each mode with Continue, and the save being cleared at the game's end. The test scripts are in `rounds/R2/S1b-work/` and the screenshots in `rounds/R2/S1b-shots/`. `TD_ONLY=goodguess,npat,secretrule,sketch,charades,twenty` prints ALL PASSED, and there were zero console errors from my files. One run picked up a passing "Unexpected token" error from another reviewer's file while they were editing it. All game files parse now.

Save and resume now work the same way in all four required games. Each uses a `<id>:save` key and shows a "Continue your game?" card (Continue or New game) on mount. The save is cleared when the game ends. Play again starts a new save.

## 20 Questions
Before: 8 / 8 / 9 / 8 / 9 / 9. After: 9 / 9 / 9 / 8 / 9 / 9.

**Designer view.** iPad mode was the weak half. The team picked from 26 fixed questions, and with 55 things and the "best question" hint, it was almost always solved in about 6 questions out of 20. There was no tension and no wording to argue about.

**Judgement on "ask your own questions".** A person answering by tapping Yes/No/Sometimes already exists: that is Mode A, "A person holds the card". In iPad mode the iPad has to answer so that everyone can be on the guessing team, but it cannot understand a question it has never seen. So the team defines the question:
- **✍️ Our own question** (new, the main button). The team says any yes-or-no question out loud and can type it if they like. Then they tap every bright picture where the answer is Yes (a second tap means Sometimes) and tap **Ask the iPad**. The iPad answers with its secret's mark. The field stays consistent by construction, because the secret always keeps its own answer.
- This is where the talk happens. Is a cactus bigger than a car? Does a penguin travel on water? A live count ("✅ 12 · 〰️ 0 · ❌ 15") and a one-line note ("Close to half and half" / "One answer would leave most pictures in") show the result of their own split as they mark. Following LEARNINGS, this shows the result of her choice without choosing for her.
- "Swap Yes and No" saves tapping when most pictures are Yes. The sticky bottom bar keeps Ask and Cancel in reach at every size. In marking mode the field gets a wider column, so all 55 pictures fit without scrolling on the iPad.
- **📋 Question list** keeps the old list and its two-step hint as help. The end-of-game trail shows own questions in quotes.

**Other changes**
- **Questions allowed:** 20, or 10 (harder). This is a setup option in iPad mode and makes "Allow only 10" from Make it yours a real setting. With 10 questions, weak questions do lose.
- **End screen:** a question that leads toward the halving idea without giving the answer. "55 things. If every question cut the field exactly in half, how many questions would leave just one? (Try it: 55, then about 28, then…)".
- **Save and resume** in both modes. Mode A saves the round, the scores and the answer log in the middle of a round. Mode B stores the field and the items by word, and looks them up again on resume.
- **Rules:** the iPad-mode steps are rewritten, and there is a tip ("a wrong mark gives you a wrong answer") and an adult/child note for the co-op mode. I added one coach question (hard-to-mark pictures) and one debrief question ("Was there a picture the team argued about?").

**Still weak:** typing a question on the iPad is optional, and most families will just say it. The marking step takes about 30 seconds on the first question, when 55 pictures are bright. That is fine as a team activity, but it is slower than the list.

## Seated Charades
Before: 8 / 9 / 9 / 8 / 9 / 8. After: 8 / 9 / 9 / 8 / 9 / 9.

**Quiet, seated carriage.** I reviewed every prompt for "can be done in a seat, with hands and face, without noise or hitting a neighbour":
- kangaroo (jumping) → hamster (stuffed cheeks, a face prompt)
- gorilla (chest-drumming makes noise) → koala
- flamingo (one leg) → woodpecker
- clapping (noise) → blowing your nose
- boxing (punching across a table) → darts
- cricket bowling (big overarm) → motor racing (a seated sport)
- skipping rope (jumping) → bobsleigh (a seated sport)
- darts in Medium (now a duplicate) → sailing

**Sounds allowed:** I removed the option. Animal noises do not suit a quiet carriage. The rule line now says "No talking, no sounds".

**Rules:**
- The game is silent, so it works in a quiet carriage.
- "Keep your hands in your own space."
- "No sounds, so no clapping or tapping on the table."
- Guess "in a quiet voice".
- The tip "make your actions big" became "slow and clear. Small is fine: everyone is sitting close to you".
- New tips: "your face is your best tool" (a chilli that is too hot, a bag that is too heavy), and "show one small part of a big thing".
- A coach line no longer says "do it again bigger".

**Per-player word level (open handicap).** This is shared with Sketch; see the engine notes below.

**Save and resume.** Also shared with Sketch.

**Still weak:** the engine is still duplicated in `sketch.js` and `charades.js`. I changed both, and the diff of the two engine sections is empty.

## Sketch and Guess
Before: 8 / 9 / 9 / 8 / 9 / 8. After: 8 / 9 / 9 / 8 / 9 / 8.

Engine changes, shared with Charades:
- **Per-player word level.** Before each turn the actor or drawer sees "<name>'s words: Easy / Medium / Hard". The level is remembered by name, so Shakti stays on Easy and Dad on Hard across games. In co-op the start screen shows one row per player. The setup "Words" choice is the default and resets the per-name levels.
  - This is the balance fix. Before, a grown-up acting Easy words was trivial, and a child drawing "evaporation" was stuck. The levels are visible to everyone, so nobody has to throw a turn.
  - Rules: "Playing an adult vs a child" is added to both games.
- **Save and resume.**
  - 3 players: the game is saved at each turn boundary. A turn cut off by a reload restarts with a new word.
  - 2-player co-op: the game saves the words got, the skips, whose turn it is and the seconds left. The clock is read every second while it runs. On resume the card shows "3:54 left on the clock", and the actor taps "Start the clock again".

**Still weak:** in 3-player games the two guessers race to call out. A faster adult guesser still has an edge, and nothing in the app handles that.

## Secret Rule
Before: 9 / 8 / 9 / 8 / 9 / 9. After: 10 / 9 / 9 / 8 / 9 / 9.

**Designer view.** The game is about Wason's 2-4-6 lesson: test sets you expect to fail. The old flow asked only for a set, so a player never had to commit to an idea.

**Predict, then test.** "Test it" is now two buttons, **I think ✅** and **I think ❌**. After each test the result says "As you expected" or "😮 Surprise". Surprise rows are marked in the log.
- The tip line reacts to predictions:
  - after a surprise: "Something in your idea is wrong. What is different about this set?"
  - after three predicted-✅ tests that all got ✅: "You keep predicting ✅ and getting ✅. Try a set you expect to get ❌."
- The reveal counts surprises and asks "Which surprise taught you the most?".
- This makes the hypothesis explicit every turn. It also gives the table something to argue about before the tap: "I think it won't fit, because…".
- Rules: step 3 and step 4 are rewritten, and the worked example now includes a surprise (1, 2, 50 predicted ❌, got ✅). There is a new tip ("Surprises are good news"), one new coach question and one new debrief question.

**Save and resume.**
- iPad mode saves after every step: the rule by id, the log, the check in progress, the reveal and judging, and the level, style and number of rules.
- Person mode saves at each Rule Maker change, and during testing it saves the rule and the ✅/❌ tally. The 5-minute clock starts again after a resume.

**Bug I made and fixed:** the resume called `draw()` before the `TIPS` const was set up, which caused a TDZ error. The first call now sits after the const.

## Good Guess
Before: 8 / 8 / 8 / 8 / 9 / 9. After: 8 / 8 / 8 / 8 / 9 / 9 (Clarity and Correctness are firmer).
- **Handicap built in.** The rules offered "the child can get 1 bonus point for any guess within 25%", but the app did not enforce it (the same LEARNINGS issue as in other games). There is now a setup option, **Wider target (a handicap)**: Nobody / each player. That player's extra point counts within 25%, or within twice the years for year questions. The result card says "within 25%".
  - It is stored by seat (`player.index`), so it follows the player after Play again rotates the seats.
  - Tested: with an answer of 90 and both guesses at 100, Shakti scores +3 ("closest, within 25%") and Dad +2.
- **Still weak:** a reload during a "Check it yourselves" count loses the typed guesses (from R1).

## Name Place Animal Thing
Before: 7 / 9 / 9 / 8 / 9 / 8. After: no change.
- I scored it as a designer and made no changes. All players write at the same time, so nobody sits idle. A round is about 2 minutes. The R1 "cleverest answer" talk step works. The handicap (a child skips hard letters, grown-ups write at least 5 letters) is stated as "by eye", and the "skip hard letters" option exists.
- **Still weak:** this is the most speed-dependent game in the slice. A grown-up who writes faster wins most rounds unless the family uses the 5-letter rule.

## For the coordinator
- **Charades:** the "Sounds allowed" option is gone. The stored key `charades:opt` is now unused and harmless.
- **New store keys:**
  - Sketch and Charades: `sketch:lvByName` and `charades:lvByName`
  - Good Guess: `goodguess:wide`
  - 20 Questions: `twenty:maxq`
  - Save keys: `secretrule:save`, `sketch:save`, `charades:save`, `twenty:save`
- **20 Questions:** the blurb still says "20 yes-or-no questions", which is still true by default.
- **test-all.js:** it clicks the first `main button.btn.primary.big`. On a page with a saved game that is now "Continue". The suite uses a fresh context, so this does not matter today.

## Learnings
1. **Free questions in an iPad-answered game.** The iPad cannot answer a free-text question, but it can answer "is the secret in the set you marked?". Let players define their own question by marking the candidates. The answer always agrees with their marks, the marking is where the argument and the thinking happen, and a live split count teaches halving without a hint.
2. **Make the hypothesis explicit.** In discovery games (Secret Rule, Mastermind-style), a one-tap prediction before each test ("I think ✅ / ❌") turns blind testing into the scientific method. The "surprise" moment becomes visible, and tips can react to it ("You keep predicting ✅ and getting ✅").
3. **Saving a game with its own timer.** `TD.timer` does not expose the time left. Read `.timer-digits` once a second into your save, and on resume build a new timer with `seconds: left`. When the first call in a mount-time resume uses a `const` declared later in the function, it throws a TDZ error. Make the first call after all the consts, or test resume on a fresh load.
