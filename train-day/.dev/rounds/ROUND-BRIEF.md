# Train Day improvement round: reviewer brief

You are one of five fresh reviewers in an improvement round for **Train Day**, an offline web app of 46 games for
a parent, a parent and their 9-year-old daughter Shakti (Grade 4, IB PYP) on a 7-hour train ride tomorrow. The
parents want games that make her think (strategy, curiosity, building) and that they play together, with the
device as a tool, never a babysitter. You did not build these games: judge them with fresh, demanding eyes, then
improve them.

Project: /home/claude/claudecode/for-shakti/games/train-day/  (static site, no build tools, no network)

## Read first (in this order)
1. `DESIGN-PRINCIPLES.md` — the bar every game must meet.
2. `.dev/LEARNINGS.md` — what earlier rounds learned. Don't repeat their mistakes.
3. `/tmp/claude-0/s/296458626550/scratchpad/BRIEF.md` — the original builder brief (APIs in core.js, quality bar,
   writing style, testing, design-principles fields). It still applies.
4. `core.js`, `style.css`, `app.js` (read-only for you unless your slice says you own them), then your games' files.
5. Earlier rounds' reports for your games in `/tmp/claude-0/s/296458626550/scratchpad/rounds/R*/` if any.

## Your lens this round
The round's lens (given in your task) decides what you look for first, but fix any serious problem you see.

## Process
1. **Play every game in your slice** in Chromium via Playwright (server at http://localhost:9131/, launch with
   `executablePath: '/usr/local/bin/chromium'`, `NODE_PATH=$(npm root -g)`), at iPad portrait 820×1180 and
   landscape 1180×820, plus phone 390×844. Play whole games, read every screen, open "How to play" and read it as a
   10-year-old would. Look at your screenshots with the Read tool.
2. **Score each game** 1–10 on: Thinking (does winning need real thought?), Together (do people talk, plan, laugh
   together; is the device only a tool?), Clarity (can a 10-year-old learn it from the manual alone?), Craft (does
   it look and feel crafted on an iPad?), Correctness (rules right, no bugs, nothing stuck), Calm (no hooks, no
   pressure loops). Note the 3 most important problems per game.
3. **Fix**, in priority order: bugs and rule errors → principle violations → clarity of rules/UI for a 10-year-old →
   iPad usability and fit → visual craft → content quality. Make real improvements, not cosmetic churn. Don't
   remove features that work. Keep files self-contained.
4. **Test**: replay each changed game to the end at all three sizes; run the suite for your games:
   `cd /home/claude/claudecode/for-shakti/games/train-day && TD_ONLY=id1,id2 NODE_PATH=$(npm root -g) node .dev/test-all.js /tmp/claude-0/s/296458626550/scratchpad/rounds/R<n>/<slice>-shots`
   It must print ALL PASSED. Zero console errors.
5. **Re-score** after your fixes.
6. **Write your report** to `/tmp/claude-0/s/296458626550/scratchpad/rounds/R<n>/<slice>.md`: per game the
   before/after scores, what you changed, what's still weak; then a "Learnings" section with 1–3 general lessons
   that would help later rounds (I'll merge them into LEARNINGS.md).

## Rules
- Only edit the files your task lists. Don't run build.mjs, don't commit, don't edit HANDOVER.md or LEARNINGS.md.
- Name scratch files with your slice name to avoid clashes.
- Writing shown to the family: plain, warm, short sentences for a 9-year-old reading aloud; no hype words, no
  exclamation spam, no em-dash sentence flips. Facts must be correct.
- Original content only; no commercial game names, characters or branding.
- If another reviewer's file throws an error in your page, ignore it (they are editing in parallel) and re-run.
- Your final message: a short summary (scores before → after per game, top changes, anything for the coordinator).
