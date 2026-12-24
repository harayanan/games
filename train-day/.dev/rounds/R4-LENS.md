# Round 4 lens: apply the two-player tablet design patterns (the parent's request)

The parent pointed us at a well-rated offline "2 player games" collection as the model of good design and asked:
"Apply the learnings for UI from 2 player games across all games." The research is in
`/home/claude/claudecode/for-shakti/games/train-day/.dev/research/ipad-2p-design.md` — read sections 0, A, B and D
(and C if you own Sea Battle). The family is playing on the train now, so every change must be tested and safe.

Rounds 1–3 already did: rules in Goal/Setup/steps/Win format, status lines that say the next tap, landscape side
panels, player colours from TD.COLORS, legal-move rings in many board games, reduced motion. Don't redo those; check
them and fix gaps.

## Apply in each of your games (in this priority order)
1. **Guided first turn** with the shared helper (new in core.js):
   `TD.offerGuide(id, () => TD.guide(steps, { id }))` shows a small "First time? Want a quick guided turn?" card the
   first time a game is played; `TD.guide(steps, {id})` dims everything except one glowing target per step and lets
   the tap through to your game, then moves on. Steps: `{ target: selector|Element|() => Element, text, next?, wait? }`.
   Targets must be enabled, visible elements; look them up with a function so repaints are fine. Write 2–4 steps
   that teach by doing ("Tap a seed pit on your side.", "Now tap the glowing gap."), explain a rule the first time it
   happens (a `next: true` step), and end with "Your go." Also add a "Show me how" button inside the How-to-play flow
   or setup so it can be replayed. Games that already have their own guided round (the new creative games) keep theirs.
2. **One colour per player everywhere**: turn banner, pieces or marks, scores, pass covers, end screen, log rows.
3. **Prevent illegal moves; show legal ones** (rings/dots), and say why a tap did nothing ("That pit is empty.").
4. **The end screen says why someone won** (the winning line highlighted, "Appa had no moves left", "5 boxes to 3").
5. **Face-to-face option** in 2-player games played across a table where it is cheap and fits (status line and
   per-player panel turned 180° for the far player; see games/oware.js and games/chess.js). Not for pass-the-iPad games.
6. **Take back**: label undo buttons "↶ Take back" (children understand it; research shows none use "undo").
7. **Pair numbers with icons** ("2 ⛵ left", "3 🌰").
8. **House-rule toggles** (1–3, one line each) where families commonly differ; hints/aids settable per player where
   aids exist ("Hints for: Shakti / everyone / nobody").

Time budget: about 90 minutes. Test every game you change: the guide end to end (tap through it with Playwright,
and also Skip it), at 820×1180, 1180×820 and 390×844, plus the suite with TD_ONLY. Old saves must still load.
Report: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R4/<slice>.md` with per game what you applied, scores
before → after (Thinking/Together/Clarity/Craft/Correctness/Calm), and 1–3 learnings.
