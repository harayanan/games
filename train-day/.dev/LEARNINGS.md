# Train Day: learnings across improvement rounds

Each round's reviewers read this first and add what they learned. Keep entries short and concrete.

## Round 0 (initial build)
- Shared scratch filenames clash between parallel agents: prefix every scratch file with the game id.
- `.rules-body svg { max-width:100% }` stretches diagrams; scope diagram styles with `svg.rd-<id>` and inline attributes so they also render in the #/manual rule book where the game isn't mounted.
- Status lines that change height move the board under the finger on phones: give them a fixed height.
- Undo after a win can call TD.gameOver twice; guard with a flag.
- On a 390px phone, 9×9+ boards fall below 44px targets; iPad is the main device, so accept it but make taps forgiving (snap to nearest, preview-then-confirm on small cells).
- Unicode chess glyphs and rare emoji (🁣) render inconsistently; draw pieces in SVG and use common emoji.

## Round 1 (correctness and design principles)
Aids and hints
- Sort aids into "legal moves" and "the move to find". Show the first freely; it teaches the rules. Put the second (which move captures, escapes, lands where, chains furthest, wins) behind a status question plus a "Show me" or "Check my count" tap.
- Show the rule, ask about the strategy. Showing the result of her own chosen move (Big TTT "Look first") helps without thinking for her.
- Logic-puzzle feedback should name the clue the answer breaks, as a question she can check. A bare "3 of 5 right" invites trial and error.

Rules and text
- app.js `rulesHtml()` already appends coach and debrief lists, and the header has a 🧢 button. Don't repeat them inside `rules`. Check `rules` strings with `/\$\{|undefined|NaN/`.
- Diagram CSS injected in `mount()` never reaches `#/manual`. Put size styles inline on the `<svg>`.
- Check every handicap and "Make it yours" line against what the app enforces. Either build it as a setup option or say "check it by eye".
- Count each side's moves in diagrams of turn-based games; uneven counts are illegal positions.

State and controls
- After "Play again" rotates players, use array positions, never `p.index`, for the scorebar and win messages.
- Undo takes back a whole turn (multi-jumps, two-stone starts), not one engine step.
- Any in-game choice box (promotion picker, confirm bar) closes on every repaint, so Undo can't apply a stale choice.
- Win, Undo, win again must not show the end screen twice or count twice toward the switch nudge.
- Store board games as a move list and recompute from it; undo, resume and game-over then share one function.
- Status text that changes between the two taps of a move needs a min-height sized for the longest message at 390px.
- Score with 2 players separately; symmetric award systems always tie. Open-ended games need a "Finish" button so the Talk card appears.
- Shared-screen pass-around games hide other players' choices until the reveal.

Testing
- Test rules through saved positions loaded with Continue (localStorage plus `button:has-text("Continue")`), not `text=Continue`.
- Hidden-information games: at each pass cover assert `main` holds no secret elements. Also reload on the final screen.
- Always-animating elements need `click({ force: true })`. Never `pkill -f <pattern>` from a shell whose command line contains the pattern.
