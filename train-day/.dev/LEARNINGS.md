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

## Round 2 (game designer)
Handicaps
- Build handicaps into setup and tie them to a person (first name typed), not a seat or side. "Play again" rotates seats and swaps sides; flip side-based handicaps and show the new value on the end screen.
- Test a handicap by asking "can the weaker side now win by force?" A rule that stops the stronger player blocking is a forced win (Drop Four's old middle-column rule). Good handicaps add pieces or tempo, or change the adult's problem (harder target), not their score.
- Head-start pattern (Hex, Drop Four, Cube, Five in a Row): "Head start: Nobody / name / name" plus extra first-turn stones; that player always goes first while it is on.

Depth and discovery
- Give each classic a short first-game mode that reaches the key idea in minutes (Pawn battle, crossed-stones Capture Go, Give-away, 7×7 Tablut, 6-peg Halma). A smaller start position is the cheapest length fix; read geometry from saved state so old saves load.
- For games with a known best strategy, show each player's own data at the end next to a question; keep the explanation in a "For grown-ups (spoiler)" fold and live verdicts behind "decide first, then check".
- A number always on screen that says who is ahead gives the aha away (Amazons space count). Ask first, show on a second tap; name turning points without advice.
- A one-tap prediction before each test or effect (Secret Rule ✅/❌, Pop Chain "call your pops") makes players commit and makes surprise visible.

Together
- Find where people wait or look away. Keep only the true secret behind a deliberate "Peek"; make the rest public (Sea Battle).
- Give waiting players something to win (Showdown level-limited second chances) or a job (Inventor testers' folded wishes).
- Give the climax back to the table: "tell the story first" before the game's explanation; folded hunches opened at the end.
- An iPad can answer free yes/no questions if players define the question by marking which candidates get Yes.
- To turn a spectacle into planning: spoken prediction before, short factual result after, slower effect, one sound per event.

Engineering
- `TD.timer` doesn't expose time left: store an end time or read `.timer-digits` into the save; rebuild with `seconds: left` on resume. Test resume on a fresh load (a resume call early in mount can hit a later `const`).
- Self-play bots check that rules work, not balance. Write balance advice as "usually" with a fair match format and flag what is open.

## Round 3 (iPad visual and touch, plus the parent's live requests)
Parent feedback from the train (2026-12-24): instructions were hard to follow; Game Inventor was too vague; Sea Battle
boats wouldn't turn; chess needs a view for the far player; parents are Appa and Amma.
- Rules format for every game (styled in style.css): `<h3>Goal</h3><p class="goal">`, Setting up, `<ol>` On your turn
  (3–5 steps starting with the tap), `<p class="win">` How to win, picture, then `<hr>` and extras. Sentences ≤ ~12 words.
- Status lines always end with the next tap ("Go again: tap another gap").
- A creative game for a 9-year-old needs blanks, not open questions: one-button steps, fill-in-the-blank rules with the
  worked example as placeholder text, one-tap "what went wrong?" choices that each map to one fix.
- "Turn" must act on the thing the player just touched. After placing a boat, Turn turned the NEXT boat: test the
  obvious gesture (tap the placed thing again) as well as the button.
- Scroll to the top when a game screen replaces setup; the sticky header otherwise hides the turn banner.
- Square boards in landscape need a side panel (`.td-lay`); stacked layouts cap boards near 480px on 1180×820.
- In iPad portrait give picture grids the full width; put results where the eyes already are.
- Emoji next to a secret word reads as a picture of the word; keep category icons small.
- Prefix game CSS classes with a game code; generic names (`.talk-card`) collide with shared styles.
- Sowing/relay moves need one moving thing to follow (an "In hand" sign) plus "Skip to the end" in the place of the
  disabled Undo, so buttons don't shift.
- The CSS reduced-motion rule doesn't reach JS-driven animation: check `matchMedia('(prefers-reduced-motion: reduce)')`.
- Check contrast with a script: white on the green player colour was 3.3:1; overlays at 80% colour + 20% black pass AA.
- Let the Talk-about-it card fold away so the family can look at the final board.
- Estimate label widths (bold digits ≈ 0.7 × font size); on narrow screens show fewer labels, not smaller ones.
- Shipping while agents edit: copy only finished files onto a clean worktree of HEAD, build, run the full suite there,
  push, then `git reset` the main tree to the new commit (scratchpad ship.sh).

## Round 4 (two-player tablet patterns, plus the parent's live requests)
Parent feedback (2026-12-24): the old chess board kept showing after updates; chess pieces should read well from both
sides; Sea Battle should be two-sided with no passing; "don't add more games, improve existing ones"; Svelte later.
- An installed PWA keeps running the old page after a new service worker takes over. Check `reg.update()` on
  visibilitychange and every 30 min, and show a one-tap "A new version is ready" bar on `controllerchange` (skip the
  first install). Saved games live in localStorage and survive the reload.
- Face to face is cheap when each player's things are their own (tray, score, buttons, status): put them in a
  fixed-height panel on that player's edge, turned 180° for the far player. Store the far seat by name, not seat
  number, so Play again keeps the same person at the top. Shared boards of numbers stay upside down for one player:
  skip face to face when pairs like 18/81 exist; underline 6 and 9 otherwise.
- Turned halves: a size container holding an inner box of `100cqh × 100cqw` rotated ±90°/180°, board sized in
  container units. Taps, `elementFromPoint` and guide target boxes all still work through the rotation.
- Chess pieces for a flat table: top-down symbols (disc + cross king, star queen, battlement rook, slit bishop,
  horseshoe knight, small pawn) read the same from both sides; rotating classic pieces mirrors their shading.
- Hidden information: assert on the page content, not pixels. Hide and Peek must remove secrets from the DOM, not
  cover them.
- Guided first turns (TD.guide): every step needs an element to point at (add a transparent `data-cell` hit layer on
  boards that compute cells from coordinates); targets must be legal for certain at every level; pause timers;
  multi-tap steps wait for the game's result (`until`); split a guide at every pass cover; build steps from live
  settings; cancel (not skip) on unmount so it isn't marked seen.
- "Hints for" and other aids: store a name, cycle everyone → each name → nobody; old true/false keys map to all/none.
- End screens say why: list every total highest first plus how points are earned; name the winning line or trap.
- One input spec per family of games: one QWERTY keyboard for all word games removed three layouts and fixed two
  phone-scroll bugs.
- Give long animations a total time budget, not a per-step speed.
- A control that appears mid-turn on a vertically centred layout moves the board: reserve its largest height.
- Overlays that must not swallow the first tap: `pointer-events: none` plus a capture-phase pointerdown to hide.
  Don't centre a fixed overlay with `transform` if it also animates a transform.
- Any "give up after N seconds" wait (offline install, guide targets) should keep retrying: slow trains and parallel
  test load both exceed short timeouts.
- Release script: print the suite's failure lines, not only the count; create folders for new files before copying.

## Round 5 (motion and touch, with the td-fx toolkit)
- Save the result first, then show it: update state and save, repaint with the new piece hidden (or the score at its
  old value), reveal or count up when the flight lands. A pending finisher lets the next tap call TD.fx.skip().
- Every play() needs a kill switch (a game counter): Play again, Take back or Back mid-animation must stop the old
  chain before it can save over the new game or show a second end card.
- Show the end card only when the win glow is done AND ~0.9 s has passed, after checking the counter.
- Give long animations a deadline (mancala ≤ 2.5 s, chains ≤ 6 s) and land the rest at once when it passes.
- Let GSAP own `transform`: pieces placed with style.transform, CSS transform transitions or endless CSS pulses fight
  it. Draw pieces as outer group (position) + inner group (effects) + transparent hit square.
- Remove every endless CSS animation when adding motion; "no motion when idle" is part of Calm.
- Results where play happened (flip the card, land the badge, roll the number) beat added effects and cut taps.
- Test timing on mid-animation screenshots, not by reading code: TD.fx.wait resolved instantly for a whole round
  (delayedCall has duration 0) and the code looked right.
- Ignore clicks briefly after a drag that redraws the board (now done in td-fx); Draggable delivers its own click
  ~50 ms after a touch tap, so exact tap order may need pointerup.
- Mostly vertical hops need a straight path; a three-point arc loops sideways.
- WebKit (Safari's engine) runs here after `playwright install-deps webkit`: `TD_BROWSER=webkit node .dev/test-all.js`.
  Playwright's WebKit can't reload a service-worker page while offline; that one step runs in Chromium only.

## Round 6 (expert UI/UX review across all 60 games, then fixes)
About 700 observations from 8 reviewers (7 game slices + the whole app); 7 game fixers and 1 platform fixer;
a close-out pass re-checked 75 top items with real taps in WebKit (74 fixed, 1 partly).
- Taps on touch: read a tap on pointerup only with a "the next click is this tap" flag that the next pointerdown
  clears. Fixed time windows fail: WebKit sent a late click at 711 ms against a 700 ms window, sometimes sends no
  click at all, and can deliver it after the next pointerdown (pair the flag with a same-spot check).
- A repaint on pointerup removes the node the click was aimed at, so the click never fires. Run the tap when its
  click arrives, with a ~90 ms fallback.
- Draggable's z-index boost left pressed pieces at z 1000 above end cards and covers; td-fx now lifts only while
  dragging. Draggable's synthetic click arrives at 0,0; td-fx re-sends it at the finger's position.
- Secrets: test hidden information on the DOM, after every tap. A flying digit, a dot in a box or per-boat damage
  markup leaked the secret even when nothing looked visible. Write a face-down card's face at the flip midpoint.
- Pass covers ignore real taps for their first 600 ms (a double tap dismissed one). Tests must wait 650 ms.
- Fair terms for a 9-year-old: a computer opponent that plays perfectly (Fifteen) needs a Beginner level that makes
  real mistakes; simulate it (300 games) and check she can win. Tie every head start to a name.
- Show the payoff maths on the board (win sum, distances, "N left"), not in a grey sentence.
- Put the undo where the slip is noticed (Wrong name? on the result card, Not yet on the next cover).
- Face to face: every per-player control on its owner's edge; shared overlays (end card, guides, offer card,
  coach) need a far version. When two players are guided at once, guide each half, not the whole screen.
- Put animation time limits on the wall clock, not in rAF-driven loops (a 6 s cap ran 40 s in WebKit). End-card
  fallbacks start at the winning tap.
- `classList.toggle(x, undefined)` flips the class; pass `!!expr`. `onclick: fn` passes the event as the first
  argument; wrap handlers that take parameters.
- Reduced motion where the motion is the information (sowing): keep stepped changes on a plain timer, drop only the
  flying pieces.
- Shared helpers landed in core.js (see the top of core.js and `.dev/rounds/R6/fix-P.md`): confirmTap, takeBack,
  resumeCard, helpToggle, nameSeg, headStart, seats, farRow, endRow, keyboard, made shelf, timer (bell, mirror,
  endsAt, pause under overlays), setGoal, gameOver({ again, coop, emoji, settings, face }). Many games still use
  local stand-ins; the list is in `.dev/rounds/R6/closeout.md`.
