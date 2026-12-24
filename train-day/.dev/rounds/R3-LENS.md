# Round 3 lens: visual and interaction designer (iPad first)

You are a senior visual and interaction designer who has shipped iPad games for children. Rounds 1–2 fixed rules,
principles and game design; keep those changes. This round, judge how each game looks and feels in the hand:

- **First glance:** on opening a game, is it obvious whose turn it is, what to tap, and what the goal is? Is the
  board the hero of the screen, sized well in iPad portrait AND landscape (no large empty bands, no cramped
  panels, nothing below the fold that's needed every turn)?
- **Touch:** targets ≥ 44px on iPad; forgiving taps; clear selected / legal / last-move states; no accidental
  moves (pick-then-place games should show the pick clearly and let you re-pick); no hover-only cues.
- **Feedback and motion:** each move gives a short, readable response (piece slides or drops, captured pieces
  leave visibly, the last move is marked). Motion under ~400ms unless it carries meaning; respect
  `prefers-reduced-motion`. Nothing flashes or nags.
- **Visual craft:** pieces and boards drawn with care (depth, consistent light direction, the palette in
  style.css), player colours consistent with TD.COLORS everywhere, text hierarchy clear, no clipped or overlapping
  text at 390px, diagrams in the rule book clear and matching the in-game look.
- **Set-up and end screens:** consistent with the rest of the app, readable at arm's length on a train table.

Time budget: aim for about 2 hours. Per game, fix the 1–3 things that most improve how it looks and feels.
Measure before and after (screenshots at 820×1180, 1180×820, 390×844; look at them with Read). No restyling for
its own sake, no new dependencies, no web fonts.

Also: the R2 reports in `/tmp/claude-0/s/296458626550/scratchpad/rounds/R2/` list "still weak" items for your
games; fix any that are quick. Report path: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R3/<slice>.md`;
shots folder `/tmp/claude-0/s/296458626550/scratchpad/rounds/R3/<slice>-shots`.
