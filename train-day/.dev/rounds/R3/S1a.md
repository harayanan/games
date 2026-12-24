# Round 3 · Slice S1a · lens: visual and interaction designer (iPad first), plus the parent's two requests

## 1. Parent request: "Game Inventor is too vague. Make it simpler."
I rebuilt `inventor.js` as **five small steps**. Each step has its own screen, a "Step n of 5" heading, one line saying what to do, and one primary button.

**Home screen**
- A fan of kit cards and the goal line: "Make up a game with a few things you have. Then play it together."
- The five steps listed with numbers, and a **Start** button.
- A "👀 See an example game" fold.
- The library.

**The five steps**
1. **See your kit.** Tap Deal to get the Materials and Twist cards, plus a Theme if you want one. Each card says what it is for ("What you play with", "One odd rule your game must use"). Re-deal works as before. The primary button is "Next: pick the goal".
2. **Pick the goal.** Three goal cards that fit the materials. Tap one, or tap "Show 3 other goals". Next stays disabled until a goal is picked.
3. **Write 3 rules.** Fill in the blanks:
   - "Our game is called ___"
   - "1. To start, ___"
   - "2. On your turn, you ___"
   - "3. You win when ___"
   - "🌀 Our twist (…) happens like this: ___"

   The grey placeholders are the worked example. If a rule is missing, a message says "Fill in rules 1, 2 and 3 first."
4. **Play it once.** Their rules show as a card to read out loud, with 3 short instructions. Then two one-tap questions: "Was it fun?" (Fun / OK / Not yet) and "What went wrong? Tap one." There are 8 plain options, from "It took too long" to "Nothing, it worked".
5. **Fix one thing.** Shows "What happened" plus one "💡 Idea to try" that matches the problem, then "We changed this rule: ___". From here the family can pick 🔁 Play it again (back to step 4) or 💾 Save our game.

**The worked example** is "Station Swap". It is shown on home, in step 3 and in the rule book:
- Kit: a deck of cards, collect a set, and something happens when the train stops.
- The 3 rules and the twist.
- One problem and its fix.

**Other changes**
- Jargon is gone: no "playtest", "designer", "revise" or "mechanic" on screen.
- Removed to keep it short: the 15/10/5-minute timers, the 6-item checklist, the testers' folded wishes and the 10-field rulebook form.
- Kept: the library with read, edit, share and delete, and the kit-fit rule.

**Compatibility**
- Saved games use the same fields as before, so old library entries still show and edit.
- Old drafts migrate. Their kit, goal and any rules already written carry over, and they resume at step 2.

**Tested** at all three sizes (`s1a-inv-new.js`): a whole game through all five steps, the missing-rule and missing-name messages, reload and resume mid-step, Play it again, save, the library page, and an old-format draft. No errors.

## 2. Parent request: "Make instructions easier to understand in all games."
I rewrote the rule books for mystery, inventor, robot, pitch and talk in the order the parent asked for:
- **Goal**: one sentence.
- **What you need / setup**: one or two lines.
- **On your turn** (Mystery "Each chapter", Pitch "Each round"): 5 numbered steps.
- **How to win**: one line.
- **The picture.**
- Then a line (`<hr>`). Below it: the extras (Robot rules, Bug hunt, Medals, Guess first, Words to know and so on), Tips, Make it yours and the fun fact.

**Wording.** Sentences are short, about 12 words or fewer. A script check (`s1a-rules-len.js`) found only two sentences above the line at 13–14 words. The words are everyday ones, and special words are explained once (program, bug hunt, pitch, alibi).

**Untouched.** Spotter is left alone, because the coordinator froze it.

**Status line.** The Mystery puzzle lock now says "Tap every clue card above to open the puzzle. 3 of 7 found." The other games' prompts already said what to do next ("Give each award to someone else. Tap a name.", "Robots, get a pencil… then look away"). Inventor's new steps each start with a do-this line.

**Tested.** The suite (`TD_ONLY=mystery,inventor,robot,pitch,talk,spotter`) printed ALL PASSED, and the play scripts for every game ran with zero console errors. The rule books render in the drawer at phone width (`after/rules-*-phone.png`).

## Scores (Thinking / Together / Clarity / Craft / Correctness / Calm), before → after this round
| Game | Before | After |
|---|---|---|
| Mystery | 8/10/8/9/9/9 | 10/10/9/9/9/9 |
| Inventor | 8/9/7/8/9/9 | 8/9/9/9/9/9 |
| Robot | 9/9/8/8/9/9 | 9/9/9/9/9/9 |
| Pitch | 8/10/8/8/9/9 | 8/10/9/9/9/9 |
| Talk | 7/10/9/7/9/10 | 7/10/9/9/9/10 |
| Spotter | 8/9/8/8/9/9 | 8/9/8/9/9/9 (visual only; the file is now frozen for the route rewrite) |

**Spotter note for the coordinator.** My Spotter edits landed before the freeze. The other agent should keep them:
- iPad landscape layout with the card left and a side column (`.sp-play` / `.sp-side`).
- 3-line labels.
- A smaller stamp with a white halo on labels.
- White player-border buttons for "who guessed closest".

---
# Visual round details (done before the parent's requests)

Games: mystery, inventor, robot, pitch, talk, spotter.

**How I tested.** I played each game before and after the changes in Chromium at 820×1180, 1180×820 and 390×844, and read every screenshot.
- Play scripts are in `rounds/R3/S1a-play/`. Screenshots are in `rounds/R3/S1a-shots/before|after/`.
- The scripts are `s1a-mystery-play3.js` and `s1a-others-play2.js`. They cover whole cases and rounds, wrong answers, reload and resume, and the end screens.
- `s1a-mystery-brute.js` is the Mystery uniqueness check.
- Suite: `TD_ONLY=mystery,inventor,robot,pitch,talk,spotter` printed ALL PASSED, with zero console errors.
- The Appa/Amma rename reached my files mid-round. I re-checked them afterwards: my edits and the rename are both intact, with no Dad, Mum or Mom left.

Scores: Thinking / Together / Clarity / Craft / Correctness / Calm. These are my own fresh "before" scores.

## Mystery on the Night Train: 8/10/8/9/9/9 → 10/10/8/9/9/9
**Content fix (from R2).** Chapter 4 used to ask "whose story does not fit?", and the answer was Ivy, so the accusation was a formality.

**New chapter 4 puzzle (alibi check).** For each of Felix, Ivy and Nina, the family picks the clue that proves where that person was at 21:40, or "Nothing proves it".
- Felix: Chef Bell's memory or Tomas.
- Nina: "What you remember". Her camera is a trap: the tunnel photos are black, and "a black photo does not show where it was taken".
- Ivy: nothing.
- Picking the receipt for Ivy gets this reply: "The receipt is about 21:37, not 21:40. Three minutes is long enough to walk two doors." Feedback names one row at a time.
- The solved text says that having no alibi is not proof, and asks them to look for a clue that breaks someone's story. It never names the thief.

**The accusation now has four parts:** who, how, why, and **"Which clue breaks the thief's own story?"**.
- Options for the last part: Chef Bell remembers, Nina's camera, Ravi and the snack trolley, **Ravi's receipt**, The spare key, Biscuit's scrap.
- Each wrong option gets a reason phrased as a question. Ravi's story alone does not name the door. The spare key needs the receipt's time and compartment.
- To get "who", the family now has to combine the chapter 3 map (the thief went to 4, 5 or 6), the chapter 4 alibis, and the receipt contradiction themselves.
- Other text changes:
  - The Quill wrong-answer message no longer points at "the hot chocolate on the key".
  - The Nina wrong-answer message no longer leans on the camera.
  - REVEAL gains "Nobody can say where Ivy was: having no alibi is not proof on its own".
  - The rules, the notebook task, the scene text and the title tile all say "who, how, why and the proof".

**Brute-force check.** `s1a-mystery-brute.js` loads the game data and tests it against a fact model written from the clue texts.
- Chapter 4: 2 of 343 answers are accepted (Felix by either Chef Bell or Tomas). The code's accepted set equals the model's.
- Accusation: of 900 accusations, exactly one fits: Ivy / spare key in the tunnel / credit / receipt. There are no mismatches between the code and the model.

**Visual and interaction changes**
- **Accusation layout.** Options are now a 2-column grid on iPad, which cuts the screen to about half its height. A ✓ prefix marks the selected option, so selection does not rely on colour alone.
- **Feedback.** Wrong-answer feedback hides as soon as a choice changes, so it is never stale. It scrolls into view when shown.
- **Title tiles.** The 5 "how to play" tiles now fit in one row on iPad portrait. Before, there were 4 in a row and 1 orphan.
- **Saves.** Old saves load. The puzzle state moved from `st.pair` to `st.alibi`, and a 3-answer accusation simply asks for the proof.

**Still weak:**
- On a phone the chapter 4 rows stack one option per line, which makes them long.
- Chapters with 7 or 8 open clues put the puzzle far down the page. That is inherent to a story game.

## Game Inventor (visual pass, later replaced by the five-step rebuild above)
- **Home.** A fan of the four kit card backs (Materials, Goal, Twist, Theme, in their colours) replaces the lone 🛠️. It shows what you are about to deal. The text no longer says "three cards" when four can be dealt.
- **Design step.** The "A rulebook needs…" checklist is a 2-column grid on iPad, which saves about 200px. The playtest button now sits closer to the fold.

**Still weak:** the design phase is one person at a time (from R2).

## Robot Parent: 9/9/8/8/9/9 → 9/9/9/9/9/9
- **Bug hunt now shows the target.** The steps say "{Coder}: watch the Robot and the target", but the target was not on screen. The Coder had to remember it or go back.
  - iPad: two columns. The target is on the left and stays in view while the page scrolls. The steps and the bug kinds are on the right.
  - Phone: a compact target sits above.
  - This is the screen where the debugging happens, so this was the most important fix in the slice for Robot.
- The big "Bug hunt" prompt box became the heading of the steps card. This keeps the buttons nearer the fold.

## Inventor's Pitch: 8/10/8/8/9/9 → 8/10/8/9/9/9
- **Results show where the votes went.** A tie used to say only "Split vote: no medal". It now shows the tied players' colour chips ("tied, 1 each"). If everyone tied, it says "Everyone tied, 1 each: no medal".
- **Phone results.** Rows wrap under the award name instead of squeezing it into 4 lines.
- **Problem card.** "Start sketching" is now the single primary button on its own line. "Different problem" and "Different twist" sit below it. Before, the primary button was mixed into a row of secondaries.
- **Voting.** Selected name buttons get a ✓ and a pressed shadow. Award rows have a little more padding, so the medal rings no longer touch the card edge.

**Still weak:** tactical voting in the 3-player game (from R2).

## Table Talk: 7/10/9/7/9/10 → 7/10/9/9/9/10
- **Bug: class collision.** `style.css` styles `.talk-card` for the Talk-about-it card shown at game over, with 14px 18px padding. Table Talk used the same class for its question card. The coloured band and the body were inset, the heart button hung off the band, and the background circles were cut off.
  - I renamed the class to `.tk-qcard`.
  - The band now runs edge to edge, the heart sits in the band corner, and the card reads as one crafted object.
- **iPad sizing.** On iPad the card is now about 44vh tall and the question is 2.1rem. This makes it readable at arm's length across a train table. On landscape iPad the card height is capped, so the buttons stay above the fold.

## Window Spotter: 8/9/8/8/9/9 → 8/9/8/9/9/9
- **iPad landscape layout.** The card is on the left. The status, Wonder, challenge panel and buttons sit in a column on the right. Before, the wild-stamp prompt, the challenge and every button were below the fold. Portrait and phone are unchanged.
- **Labels.** Labels allow 3 lines, so "One tree alone in a field" and "Someone with an umbrella" are no longer cut to "One tree alone in a…". "Someone dressed as Father Christmas" still truncates at 3 lines.
- **Stamps.** The stamp ring is smaller and sits higher over the emoji. Labels sit above it with a white halo, so a stamped square can still be read.
- **Challenge "who guessed closest" buttons.** Unselected buttons are now white with a player-colour border. Before, they were faded fills that looked disabled. The selected button gets an outline.

## For the coordinator
- `style.css` `.talk-card` (the game-over Talk card) is a global class name. Any game using the same class inherits its padding. Table Talk did; it is fixed by renaming. Consider prefixing core/app classes (e.g. `td-talk-card`) in a future core pass.
- No core.js or style.css changes are needed from this slice.

## Learnings
1. **Search the shared stylesheet before naming a game class.** `.talk-card` in style.css silently padded Table Talk's question card. That made it look like a design flaw rather than a bug. Prefix game classes with a short game code (`tk-`, `sp-`, `md-`), not a generic word.
2. **On iPad landscape, put the controls beside the board.** When the board is sized to the viewport height, status, prompts and buttons below it are always off screen in landscape. A `(min-width: 900px) and (orientation: landscape)` grid with a side column keeps every per-turn control visible and leaves portrait alone.
3. **For a deduction climax, have the last puzzle narrow the suspects and the accusation name the person.** An alibi check ("who can prove where they were at the time?") plus a "which clue breaks their story?" accusation step makes the family combine chapters themselves. Brute-force the accusation against a fact model written from the clue texts, not against the code's answer key.
4. **For a creative game, a 9-year-old needs blanks, not questions.** "Design a game, then playtest and revise" was too vague when played for real. What works: five tiny steps, each on its own screen with one button; fill-in-the-blank rules ("On your turn, you ___") whose placeholders are a worked example; one-tap "what went wrong?" choices that map to one concrete fix.
