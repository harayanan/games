# Round 6, phase B: fix every observation from the expert review

Read the review for your slice: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/review-<slice>.md`, plus
`/tmp/claude-0/s/296458626550/scratchpad/rounds/R5-COMMON.md` (rules for editing: only your own game files; keep every
earlier feature; old saves must load; Appa/Amma; no build, no commit) and the top of td-fx.js.
The parent asked that ALL observations be fixed, "especially on intuitive usage and delight".
- Fix every Blocks, Confusing and Polish item. Implement Delight ideas that fit the design principles (no hooks, no
  new games); if you skip one, say why in one line.
- If an observation needs a shared change (core.js, app.js, style.css, td-fx.*), do not edit those: list it for the
  coordinator with the exact change.
- Keep a table in your report: observation id → Fixed / Skipped (why) / Needs shared change, with the test or
  screenshot proving each fix.
- Test as in R5 (all three sizes, reduced motion, real taps/drags, resume, Take back), plus at least iPad portrait
  in WebKit (`pw.webkit.launch()`, Safari's engine). Suite `TD_ONLY=<ids> node .dev/test-all.js` must print ALL
  PASSED (also run it once with `TD_BROWSER=webkit`).
Report to `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/fix-<slice>.md`. Final message: counts fixed/skipped/
shared, the shared-change list, before → after lens scores, learnings.
