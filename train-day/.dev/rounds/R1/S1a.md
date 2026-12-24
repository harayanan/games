# Round 1 · Slice S1a · lens: correctness and design principles

Games: mystery, inventor, robot, pitch, talk, spotter. I played each one to the end in Chromium at 820×1180, 1180×820 and 390×844, including wrong answers, resume after a reload, and the game-over path. Suite: `TD_ONLY=mystery,inventor,robot,pitch,talk,spotter` printed ALL PASSED. No console errors. The coins/streak warnings refer to real coins in the materials and story text, so they are not hooks.

Scores: Thinking / Together / Clarity / Craft / Correctness / Calm.

## Mystery on the Night Train: 8/9/8/9/8/8 → 9/9/8/9/9/9
**Logic audit.** I checked every chapter for consistency.
- **Times.** Rosa is away from 20:50 to 22:30, which is 100 min. Tomas places her in the dining car from 20:50 until just before 22:30. The tunnel runs 21:35–21:45. Biscuit barks at "twenty to ten" and the professor's watch says 21:40. The receipt says 21:37. Oxley is 22:10–22:20, after the theft, so the master key is ruled out. You were in the observation car 21:00–22:15 and Nina was there 21:00–22:00. Her camera shows black frames during the tunnel and your reflection at 21:58.
- **Movement.** Ravi passes compartment 5 at 21:37 heading for the dining car, so he has gone by before Quill opens his door at 21:40. The two accounts do not clash.
- **Ciphers.** VRPHRQH XVHG D NHB decodes to SOMEONE USED A KEY. WUHDFOH WDUW decodes to TREACLE TART. ZHOO GRQH decodes to WELL DONE. The wheel maths is correct.
- **Map.** I brute-forced all 120 maps against the four things passengers told Mr Hart. Exactly one map fits: 1 Pim, 2 Quill, 4 Felix, 5 Ivy, 6 Nina.
- **Culprit.** The thief went to the carriage 4 end. Felix and Nina both have alibis for the tunnel. Ivy says she never opened her door, but the receipt for compartment 5 at 21:37 breaks that. The motive comes from the green ink and page 12. The answer is fully determined.

**Changes**
- **Map puzzle feedback.** It used to say "3 of 5 right", which let players guess by trial and error. It now names the first passenger statement the map breaks, for example: "He said Chef Bell's compartment is right next to his. Is it, on your map?" Because the solution is unique, every wrong map breaks at least one statement.
- **Chapter 3 order.** The scene said "So the person went into a compartment at the carriage 4 end" before players had read the professor's clue. It now tells them to read his card first.
- **Ending.** The ending ranked players ("Master Detectives" down to "Detectives") by how many hints they used. That contradicted the rule book's "Use hints freely". It is now a neutral case file showing puzzles cracked and hints used, plus a talk prompt. It also no longer prints the answer to the professor's last coded note, which the story asks players to decode.
- **Duplicates removed.** The rule book's "Thinking cap questions" section is gone, because app.js already appends the coach list. The 🧢 button in the chapter nav is gone, because the header already has one.
- **Small fixes.** Mr Hart now says plainly that he gave the spare key to Miss Marsh, where "her" was ambiguous. The "Professor Quill" wrong-accusation message now gives a reason based on the map instead of only pointing at the key.

**Still weak:** the accusation explains why each wrong choice is wrong, so a group can still work through it one option at a time. That is acceptable, because the explanations teach the reasoning.

## Game Inventor: 7/9/8/8/9/9 → 8/9/8/8/9/9
- **New playtest question:** "Did players make real choices, or did the game play itself?" This is the core idea of game design. It is saved, shown again at Revise, and kept in the library notes.
- **Write it down step:** it now shows the rough notes and "What I changed" from earlier steps, so she can see them while writing the rulebook.

**Still weak:** some kits do not fit together well, for example "Build the tallest tower" with "Just your hands and voices". Re-deals cover this.

## Robot Parent: 8/9/8/8/9/9 → 8/9/8/8/9/9
- I checked every target and every folding sequence. The square program, the bug example (one straight 12 cm line), the zigzag (8 lines), the square spiral (always turns the same way) and the hat, boat, plane and eight-boxes folds are all correct.
- Fixed the house note: the drawing is a box, not a square.

**Still weak:** Robots do not score anything. That is fine, because the Coder role rotates.

## Inventor's Pitch: 6/9/8/8/6/9 → 7/9/8/8/9/9
- **Bug: 2-player scores always tie.** Each player always gives the other exactly 3 awards, so "most points wins" was meaningless. With 2 players the game now compares medals instead:
  - The points column is hidden and replaced by "Medals so far".
  - The end screen reads "Two inventors, N inventions" and asks which medal each is proudest of.
  - The rules explain why.
- **Rule book example was wrong.** It said "Funniest: Dad 1, Mum 1", which is impossible: three voters cast 3 votes for that award, so Shakti must also have 1. Changed to a three-way tie.

**Still weak:** with 3 players, someone can vote tactically for the trailing player.

## Table Talk: 5/10/9/8/8/10 → 5/10/9/8/9/10
- **Bug:** asking a question from Favourites did not add it to the history, so Back skipped a card. Fixed.

**Still weak:** Thinking is low by nature. This is a conversation game, and it is honest about that.

## Window Spotter: 6/9/8/9/7/9 → 7/9/9/9/9/9
- **Bug in Race mode:** a second player who filled their card was also told they "win the day", and the game-over screen ran again. Now:
  - Only the first full card wins.
  - Later full cards get a "filled the whole card too" cheer.
  - The status line names the real winner.
  - The winner is cleared if their full card loses a stamp.
- **Principle 4 gap:** the Talk-about-it card only appeared on a full card, which may never happen on a real ride. I added a **Finish for today** button with a confirm step:
  - Team mode shows squares spotted.
  - Race mode ranks by full card, then lines, then squares, and handles ties.
  - The cards stay saved. The rules explain it.
- Removed the duplicate "Thinking cap questions" section from the rules.

## Learnings
1. **app.js already adds coach and debrief lists to every rule book, and the header has a 🧢 button.** Don't repeat a "Thinking cap questions" section in `rules`, and don't add a game-level 🧢 button.
2. **Feedback like "3 of 5 right" on a logic puzzle invites trial and error.** Name the specific clue or statement the answer breaks, phrased as a question she can check. Brute-force all answers to confirm the clue set gives exactly one solution, so every wrong answer breaks at least one clue.
3. **Check scoring with 2 players separately.** Symmetric "give the other player N awards" systems always tie. Long or open-ended games (Spotter) need an explicit way to finish, or the Talk-about-it card never appears.
