# Round 2 · Slice S1a · lens: game designer

Games: mystery, inventor, robot, pitch, talk, spotter. I played each game before and after the changes in Chromium at 820×1180, 1180×820 and 390×844. That covered whole cases, wrong answers, reload and resume, and the game-over path. Play scripts are in `rounds/R2/S1a-play/` and screenshots in `rounds/R2/S1a-shots/before|after/`. Suite: `TD_ONLY=mystery,inventor,robot,pitch,talk,spotter` printed ALL PASSED. My pages had no console errors. One run saw "Unexpected token ')'", which came from another slice's `takeaway.js` while it was mid-edit. It cleared on re-run.

Scores: Thinking / Together / Clarity / Craft / Correctness / Calm.

## Mystery on the Night Train: 9/9/8/9/9/9 → 9/10/8/9/9/9
**Designer read.** The difficulty rises across the case:
- Ch1: time arithmetic.
- Ch2: a cipher. It is mechanical with the wheel, which is fine for a warm-up.
- Ch3: a logic map, the best puzzle in the case.
- Ch4: find the contradiction.
- Accusation: putting it all together.

The climax was weak. Chapter 4's answer already names Ivy. After the accusation, the device then explained "How the clues fit" before the family had a chance to explain it themselves.

**Changes**
- **Tell the story first.** After a correct accusation, the ending opens on a card that asks the family to tell the night's story out loud, in order. It gives prompts for 20:50, 21:37, 21:40, 22:30, 22:45 and "Why? Which two clues?". The device's explanation only appears after they tap **Check our story**. This is the moment the case comes together, and the children now do the explaining. It is saved as `st.told`.
- **Secret hunches.** After chapters 2 and 3 are solved, a card asks each detective to write their top suspect on a scrap of paper, fold it and keep it. The case file at the end says to open the hunches: who suspected Ivy first, and why did anyone suspect someone else? This gives the long case a running prediction and a reveal the family can laugh about. It needs no state. The rules and a debrief question mention it.

**Still weak:** the "who" part of the accusation is decided by chapter 4. A future round could keep the chapter 4 answer to "a story breaks" and make the accusation name the person.

## Game Inventor: 8/9/8/8/9/9 → 8/9/8/8/9/9 (Thinking and Together up within the band)
**Problems found:**
- During the 15-minute design step, the two testers had nothing to do.
- The Revise step asked for changes but gave no design tools, so the "aha" about game design depended on the parents.
- Some kits could not be played, for example "Just your hands and voices" with "Build the tallest tower".

**Changes**
- **Kit fit.** Some materials have no pieces: hands and voices, fingers, things out of the window. These no longer pair with goals that need pieces: capture, tower, longest line, cross the board, surround. This holds on the first deal and on re-deals. I checked 60 deals at two sizes and none were bad.
- **Designer's toolbox** on the Revise step, open by default. It lists 7 common playtest problems, each with a fix to try: too long, runaway leader, no real choices, too much luck, confusing, boring wait, lots of ties. The step tells her to "try one fix, not all of them". This teaches design patterns she can test.
- **Testers' wishes.** During design, each tester writes one wish on a folded scrap (a surprise, a hard choice, a race at the end). After the playtest there is a new question: "Testers, open your wishes. Did the game have them?" Wishes appear in the Revise recap and in the saved playtest notes.
- Make it yours now includes "Design in a pair: you and one grown-up design, the other tests".

**Still weak:** the design phase is still one person at a time. A full "everyone designs" mode would be too much for this round.

## Robot Parent: 8/9/8/8/9/9 → 9/9/8/8/9/9
**Problem found:** there was no real debug moment. After a run, players tapped a bug counter with +/−, then saw a "fix the lines" screen with a 2-minute timer. Nothing taught the actual skill.

**Changes**
- **Bug hunt.** The compare screen now asks "Does it match the target?" with two buttons: **It matches** or **No: bug hunt**. The bug hunt walks through the real debugging method:
  1. The Robots re-run one line at a time.
  2. The Coder says "Stop!" at the first line that goes wrong.
  3. Circle that line and name the bug.
  4. Fix it and carry on.

  There are five bug kinds to tap: wrong number, wrong turn, missing line, wrong order, two ways to read it. Each kind has a counter, and there is an Undo. **Run the fixed program** stays disabled until at least one bug is named. The pressured fix timer is gone.
- **Score card "Bugs you hunted"** totals the bug kinds across rounds and asks: "Which kind comes up most? What could a Coder check before handing over the program?" This is the pattern to discover over 3–5 rounds. A debrief and a coach question point to it.
- **Robot rule:** "If a line leaves something out, like how long or which way, the Robot chooses. Robots may choose something silly." This is where the laughs come from, and it makes under-specified lines show up as bugs.
- **Handicap:** a new **⚖️ Mixed** commands option. The first player may write plain English and everyone else uses commands only. The roles screen shows which applies to the current Coder. The rules have a "Playing an adult vs a child" section, and the timer handicap there says to check by eye. Saved settings migrate from the old boolean `robot:beginner` to `robot:cmd`.

## Inventor's Pitch: 7/9/8/8/9/9 → 8/10/8/8/9/9
**Changes**
- **Twist cards**, on by default, with a setup switch. The problem card comes with one extra rule. There are 16 twists, for example "It must not need electricity", "It must fold flat" and "Two people must be able to use it at the same time". It is a classic way to make the idea step need real thought. There is a **Different twist** button. The twist shows on the sketch, pitch and results screens, and one of the listener questions becomes "How does it follow the twist?".
- **Build on it**, on the results screen. Each player passes their sketch to the left (or to the other inventor) and adds one improvement out loud. The whole family now makes as well as judges, and the debrief asks which addition the first inventor would keep.

**Still weak:** in the 3-player game, someone can still vote tactically for the player who is behind.

## Table Talk: 5/10/9/8/9/10 → 7/10/9/8/9/10
**Changes**
- **🔮 Guess first** mode. There is a toggle on the setup screen and on the play screen, and it is saved. Before the named person answers, everyone else guesses what they will say. Then they answer: who was closest? On "Ask a parent" cards, the child guesses each grown-up's answer. This turns a chat deck into a game of reading each other, with predictions and laughs. I replaced the old "guess the answer" Make-it-yours line with "two truths and a fib".
- **🔁 Dig deeper** gives a follow-up question on the card from a pool of 11, with no repeats until the pool is used up. Examples: "What would make you change your mind?", "What is the opposite answer? Can someone argue for it?". It adds depth over a 7-hour day without turning into a quiz.

## Window Spotter: 7/9/9/9/9/9 → 8/9/8/9/9/9
**Problem found:** there was no decision anywhere. Race mode was decided by the luck of the card. Over 7 hours, Spotter relied only on chance sightings.

**Changes**
- **🎯 Spotter challenges.** There are 18 guess-then-count jobs about the view, for example "The next train going the other way: how many carriages?", "How many bridges in the next 10 minutes?" and "How many people waiting on the next platform?".
  - Timed jobs show a countdown that keeps its end time, so it survives stamping squares and reloads.
  - **Race:** guesses are said out loud and written down. The closest guess earns a wild stamp, and a tie earns two.
  - **Team:** the family agrees a range. Double the lowest and add one: the highest can be no more than that. If the count lands inside the range, the team earns a wild stamp. This trains estimation and agreement.
- **Wild stamps** (★, gold) go on any empty square. The status line asks: "Which is hardest to see? Which finishes a line?" That gives Spotter a real strategic choice. Taking off a wild stamp gives it back. Wild stamps count toward lines, the full card and the Finish ranking. The rules, coach and debrief explain them.

Clarity dropped one point because the rules grew. They are still readable.

## Learnings
1. **Give the climax back to the players.** When the device explains the solution, the family loses the best moment of the game. Gate the explanation behind a "tell it first" card with prompts. Small paper rituals, like folded hunches and testers' wishes, add prediction and a reveal at almost no code cost.
2. **Debugging is a procedure, so script it.** "Fix your bugs" teaches nothing. "Re-run one line at a time, stop at the first wrong line, name the kind of bug" does. Count bug kinds across rounds so the pattern shows up on its own (principle 5).
3. **Pure luck or observation games need one decision a player can own.** Earn a resource by thinking (closest estimate), then make a placement choice with it (wild stamp). Any timer the player can keep stamping through must store an end timestamp, not count down in a DOM timer, because every repaint rebuilds the panel.
