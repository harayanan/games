# Round 6 review, slice P: the whole-app experience (home, header, rule book, shared overlays, consistency, offline)

Screenshots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/P-shots/` (shortened below to `P-shots/`). Scripts:
`/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/P-work/` (scan.js, play.js, resume.js, offline3.js, chrome.js,
endcard.js, dbl.js, goaltap.js). Engines: WebKit (`pw.webkit`) at 820×1180 and 1180×820, Chromium at 1180×820 and
390×844, all `hasTouch`, real taps. No app file was edited.

Method: visited all 60 games at 820×1180 in Chromium and WebKit and at 1180×820 in WebKit (setup, Start, offer, goal
card, buttons, page scroll). Played to the end card in 7 games (Drop Four, Hex, Cube Tic-Tac-Toe, Hangman, Dots,
Fifteen, Pop Chain), took the guided turn in 9 games and skipped it in 12. Left and returned to 26 games. Ran a real
offline test in WebKit with a private server copy that I stopped after the first load, then a fake new version to
raise the update bar.

## 1. Slice summary

The platform is solid. Offline works in WebKit: after a true server stop, reload, fonts, GSAP, Matter dice, the rule
book and saved games all work. The update bar appears, and saved games survive the update. The weak points are
where a shared overlay meets a real family at a real table:
- The end card, Thinking cap and offer card all hide the board they talk about.
- Face to face, every shared overlay faces only the near player.
- Back to the home page loses your place on a page 8,000 px tall.
- Resume cards, hint toggles and take-back confirmations use 4–6 different wordings and layouts across games.

**Top 3 to fix**
1. **Face to face, shared overlays face one side only.** The offer card, guide bubbles, Thinking cap, end card and pass
   cover all face the near player. The offer card also covers the far player's Take back and status (P-shots/
   play-ch1180-oware-01-start.png, play-we820-domineering-01-start.png). Detect face to face once in core, as app.js
   already does for the goal card, and give each overlay a far copy or a far placement (E1, G2, I2).
2. **The end card and the Thinking cap cover the board.** The end card covers the gold winning line it describes
   (play-we820-dropfour-08-over.png vs 09-peek.png). When folded, its peek bar covers the game's Play again button
   (play-we820-hex-09-peek.png). The Thinking cap asks "Is your king safe?" over a screen with no board on it
   (ch-we820-coach.png). Make both bottom sheets that leave the board visible (G1, G3, I1).
3. **A guided turn can be lost for good, and the goal card invites a stray move.** In 14 games, the "First time?" card
   after Start is the only way to get the guided turn. Any tap elsewhere closes it and marks it seen. The goal card says
   "Tap anywhere to play", and a tap on the board does make a move (goaltap: Drop Four turn moved from Shakti to Appa).
   Add "Show me how" to the How to play drawer for every game with a guide, and change the goal card's wording (E2, F1).

**Counts** (sections A–M): Blocks 2 · Confusing 23 · Polish 44 · Delight idea 6 = 75 tagged observations (plus 6 more delight ideas inside fixes; all 12 listed at the end).

## 2. Per platform piece

Lens order: First 30 s / Intuitive / Delight / Two-sided / Visual craft / Consistency / Thinking value.

### A. Home page: tiles, filters, sections, plan, offline pill
Scores: 8 / 7 / 7 / n/a (6) / 8 / 7 / 8. The picture tiles, the sections and the folded plan are good. The weak
points are losing your place, the label "Pass the iPad", and the first screen in iPad landscape.

1. [Confusing] All sizes, home → game → "‹ Games": you land at the top, not where you were. In WebKit 820×1180 I
   scrolled to Maths games (scrollY 6750), opened Pig and tapped Back: scrollY was 0. The home page is 8,365 px tall at
   820 and 9,217 px on the phone. A 9-year-old who picked a game from the bottom has to find her place again every
   time. — Fix: in `route()`, before `TD.clear(app)`, store `scrollY` in memory when the old route was home. In
   `home()`, after `app.appendChild`, restore it with `requestAnimationFrame(() => scrollTo(0, saved))`. Also give the
   tile of the last game played (`TD.current` id kept in a module variable) a 1.2 s soft outline (`.tile.was-here
   { box-shadow: 0 0 0 4px var(--sun) }`, removed on a timer). Do the same for `#/manual`, keyed by route.
2. [Confusing] Every board-game tile says "Pass the iPad" (P-shots/home-wk-port-crop-classics.png). Chess, Hex, Oware,
   Sea Battle and most two-player boards now default to face to face with no passing. The filter for the same games
   says "On the iPad". — Fix: `kindLabel` → `'On the iPad'` for `kind === 'board'`, keeping `'One team on the iPad'`
   for co-op. The filter, the hero sentence and the tile chip then use the same words.
3. [Polish] 1180×820 (iPad landscape), WebKit and Chromium: the first tile starts at y=662 of 820. Only the top 158 px
   of one tile row shows (P-shots/home-cr-land.png). On the phone the first tile starts at 629 of 844
   (home-cr-phone.png). — Fix: `@media (orientation: landscape) and (max-height: 900px) { .hero .hero-more
   { display:none } .hero h1 { font-size:1.6rem } }`. Also put the offline pill on the same line as "Not sure where to
   start?" (`.start-here { display:flex; flex-wrap:wrap; gap:8px; align-items:center }` with the pill inside it).
   This moves the tiles up about 110 px.
4. [Polish] All sizes: two rows of near-identical chips sit above the tiles: 5 filter buttons and 10 section-jump chips
   (home-wk-port.png). "Play together" appears as a filter, a jump chip, a section title and a chip on every tile of
   that section. A child cannot tell that one row filters and the other scrolls. — Fix: add a small label in front
   of the jumps ("Jump to:" in `.muted.small`). Hide the tile corner chip inside sections whose games all share
   one kind (`.tiles.one-kind .tile-pic .chip { display:none }`, set when every game in the group has the same kind).
5. [Polish] 820×1180: the hero "🚆 Train Day" repeats the header title "Train Day" 40 px above it. — Fix: on home, set
   the header title to an empty string or "60 games", or drop the h1 and keep the intro sentence as the lead line.
6. [Polish] All sizes: the rule book link sits only at the very bottom of an 8,000 px page
   (home-wk-port-crop-bottom.png). — Fix: add a "📖 Rule book" icon button to the header on home (reuse `rulesBtn`:
   on home, show it with the label "Rule book" and `onclick = () => location.hash = '#/manual'`).
7. [Polish] Touch targets under 44 px: the plan's game links and the hero's "Window Spotter" and "the plan for the day"
   links are 24 px tall. The `details` summaries ("A plan for 7 hours", "How we play", "Save for offline") are 28 px.
   — Fix: `.plan a, .start-here a { display:inline-block; padding:10px 0; margin:-10px 0 }` and `details.card summary
   { min-height:44px; display:flex; align-items:center; flex-wrap:wrap }`.
8. [Polish] Installed (standalone) use: the home page still shows "📲 Save for offline" with the instructions to "tap
   Share, then Add to Home Screen" and the single-file download. Once installed, this only adds clutter. — Fix: when
   `matchMedia('(display-mode: standalone)').matches || navigator.standalone`, change the summary to "📲 Saved on this
   iPad ✓" and hide the install steps (keep the airplane-mode check sentence).
9. [Polish] All sizes: the plan shows times from 0:00, but nobody on the train knows what "2:40" is in real time. —
   See Delight A10.
10. [Polish] 1180 and 820, landscape check in WebKit: the offline pill read "Checking offline copy…" for the first 1.5 s
    on every fresh home load in Chromium (home-cr-land.png), then turned green. On a slow iPad this grey pill is the
    first thing a parent reads. — Fix: if `navigator.serviceWorker.controller` is already set and the cache name
    matches `TD_VERSION`, show "✓ Ready offline" at once, then verify in the background.
11. [Delight idea] Home, plan card: add a "We have left" button. One tap stores today's start time (memory plus
    `sessionStorage`, cleared at midnight), turns "0:00 … 6:55" into clock times ("10:05 Window Spotter") and gives the
    current row a soft yellow left border. This is not a hook: it gives no reward, keeps no history, and helps the
    parents keep the screen-free hour.
12. [Delight idea] Phone, filters: the filter row scrolls sideways with no cue (the "Good for 3" chip is cut at the
    edge in home-cr-phone.png). A 16 px fade on the right edge (`mask-image: linear-gradient(90deg,#000 90%,
    transparent)`) shows there is more.

### B. Header: Back, Thinking cap, How to play, sound
Scores: 8 / 6 / 6 / 5 / 7 / 6 / 7

1. [Confusing] All sizes: the Thinking cap button is a bare 🧢 emoji with no word. It renders as a small blue baseball
   cap at 16 px inside a 44 px button (scan-chromium-820-chess-start.png). Only the "How we play" fold on home
   explains it. Shakti will not know it gives a thinking question, and the parents may not notice it. — Fix: label it
   like "How to play": `coachBtn.innerHTML = '🧢 <span class="lbl-long">Think</span>'` (the label hides on the phone,
   as with Rules). Better, use the Lucide "coach" icon from icons.js at 20 px, so it matches the sound icon.
2. [Polish] All sizes: the header mixes three icon styles. Back is a "‹" text glyph, the Thinking cap is an Apple-style
   colour emoji, and sound is a Lucide line icon (icons.js has `back`, `coach`, `help`, `undo`, and only sound uses
   them). — Fix: `backBtn.prepend(TD.icon('back', {size: 22}))` instead of '‹', and `TD.icon('coach')` for the cap.
   This gives one line-icon family in the chrome.
3. [Confusing] Phone 390: Back is a lone "‹" (the label "Games" hides), and 14 of 60 titles are cut with an ellipsis
   ("🕵️ Mystery on t…", "⚡ Maths Showdown" cut, "🔭 Window Spotter" cut; titles.js, P-shots/phone-header-mystery.png).
   — Fix: on `max-width: 520px` hide the emoji in `#top-title` (wrap the icon in a span with a `.lbl-long` class) and
   let the title wrap to two lines at 0.95rem (`white-space: normal; line-height: 1.1;
   display:-webkit-box; -webkit-line-clamp:2`).
4. [Confusing] Sound button, all sizes: turning sound on gives no sound, only an icon change
   (ch-we820-sound-on.png). The tap only writes `muted=false`. It does not call `TD.sound.setOn(true)`, so on iPad
   Safari the AudioContext is not unlocked inside that tap. The first piece sound can come later, from an animation
   callback outside a gesture, and stay silent. — Fix: `soundBtn.onclick = () => { const on = TD.muted();
   TD.sound.setOn(on); if (on) TD.sound('chime'); paintSound(); }`. The chime confirms the choice and unlocks audio
   in the gesture.
5. [Polish] Setup screens: the 🧢 button is already visible on every setup screen
   (`coach button on setup visible: true`). A question such as "Is your king safe? Have you castled?" before the game
   starts makes no sense. — Fix: in `gamePage`, show `coachBtn` only once the goal-hint logic sees the first screen
   leave (reuse the `rootObs` trigger in `goalHint`: call `coachBtn.classList.remove('hidden')` where it calls
   `later(700)`), or hide it while `.setup` is in the root.
6. [Polish] Face to face: every header control sits at the far player's edge, upside down for them, and the near
   player has to reach across the board. This is fine for parents. — No change; noted only so nobody adds more
   header controls in face to face.

### C. How to play drawer and the rule book (`#/manual`)
Scores: 8 / 7 / 6 / n/a / 8 / 7 / 8

1. [Confusing] All sizes: the drawer has no way to replay the guided turn (ch-we820-rules.png). Research B5 asks to
   "offer it again from How to play". 14 games (amazons codebreaker domineering dots halma isolation loa morris oware
   pallanguzhi popchain surakarta tablut tigers) have no "Show me how" on the setup screen either. Once the offer card
   is gone, the guide is gone on that device. — Fix in core: in `TD.offerGuide(id, run)`, before the
   `if (TD.guideSeen(id)) return` line, store `TD.current && (TD.current.__guide = { id, run })`. In `showRules(g)`,
   if `g.__guide` exists, add a `btn primary` "👀 Show me how" under the chips. It closes the panel and calls
   `g.__guide.run()`. Games keep their own code. Mark it in the drawer's chips row so it is the first thing seen.
2. [Polish] Drawer title is "♟ How to play" without the game's name. With the game hidden behind a dark scrim this is
   fine, but in the rule book style it reads as generic. — Fix: `(g.icon) + ' ' + g.title` as the h2, with "How to
   play" as a small `.muted` line above it.
3. [Polish] Rule book TOC chips are 40 px tall (`.manual-toc .chip { min-height: 40px }`). — Fix: 44 px.
4. [Polish] Rule book, all sizes: after "Play" from an article and then Back, the book opens at the top again (same as
   A1). — Fix: the same scroll memory as A1, keyed by `#/manual`.
5. [Polish] Rule book on phone: the TOC holds 60 chips in 10 groups and is about 1.5 screens long before the first
   rule. — Fix: on `max-width: 520px`, fold the TOC into a `details` that starts closed ("Contents: 60 games").
6. [Delight idea] Each rule book article could end with the game's three thinking tags (`g.skills`) as chips next to
   👥 and ⏱. Parents choosing a game for "logic" or "words" then see it at a glance, as on the tiles.

### D. Shared setup screen (names and colours) and resume cards
Scores: 8 / 7 / 6 / 7 / 7 / 5 / 7

1. [Confusing] 26 games left and re-entered (resume.js, P-shots/cmp-resume.png): a saved game is offered under six
   different headings: "Finish your last game?" (17 files), "A game is still going", "A game is saved", "Game in
   progress", "Continue your game?" and "Carry on?". There are four layouts: a card above the full setup (Hex), a card
   alone (Reversi), a wide button "Continue (face to face)" (Sea Battle), and centred full-width buttons (Good Guess).
   — Fix: add `TD.resumeCard(root, { summary, onContinue, onNew, continueLabel })` to core.js. It shows one card with
   "Finish your last game?", the summary line, `Continue` (primary) and `New game` (ghost), above the setup. Then ask
   game owners to switch to it (one call each; the old cards keep working until they do).
2. [Confusing] Hex, Sea Battle, Drop Four and 14 more, 820×1180: with the resume card on top, the full setup sits below
   it with its own big "Start" at the bottom. Tapping Start silently replaces the saved game (Sea Battle says so in
   small print; most games do not). — Fix in `TD.playerSetup`: accept `opts.saved` (a summary string). When it is
   set, the Start button label becomes "Start a new game", and the first tap turns it into "Tap again: the saved game
   ends" for 3 s (the same two-tap pattern as Take back).
3. [Polish] Setup "Show me how" comes in three forms ("👀 Show me how", "🧭 Show me how (a guided first turn)", "🧭 Show
   me how") and two places: above the options in 18 games, after Start in 19. 👀 also means "Look at the board first"
   and "Show moves". — Fix: in `TD.playerSetup`, add `opts.guide: () => run` and draw one standard row under the names:
   "First time? [🧭 Show me how]". Games then drop their own buttons. Keep 👀 for "look".
4. [Polish] "How are you sitting?" options come in four forms: Face to face / Side by side (most), Side by side /
   Face to face (Factor Grab, Fifteen: reversed order), Face to face / Turn the board / One side (Chess, Checkers),
   and Face to face / Pass the iPad (Sea Battle). — Fix: add a `TD.seatingSeg(value, onChange, { extra })` helper with
   a fixed order (Face to face first) and fixed words. Chess and Checkers pass their third option as `extra`.
5. [Polish] Head-start and hint selectors use "Nobody", "Off" and "None" for the same empty choice (Hex "Nobody", Big
   Tic-Tac-Toe "Off", Domineering "Off", Reversi "None", Pig "Nobody/Everyone"). — Fix: document "Nobody" as the word
   in core.js next to `TD.playerSetup`, and list the games for their owners (Section 3).
6. [Polish] Names: the setup accepts names up to 14 characters, but the face-to-face panels, tally pills and peek bar
   are sized for 6–8. — Fix: `maxLength: 10`, or give `.td-tally-p` and `.peek-bar span` `text-overflow: ellipsis`.

### E. Guided turn: offer card and bubbles
Scores: 8 / 7 / 7 / 4 / 7 / 8 / 7. The guided steps themselves are consistent across the 9 games I took them in:
3–4 steps, a verb first, and the last step reads "Your go, X. … [Got it]".

1. [Confusing] Face to face, 820×1180 and 1180×820: the offer card sits at `top: 74px`. In every face-to-face game that
   is the far player's area. It covers Appa's turned status, Take back and Show moves in Oware
   (play-ch1180-oware-01-start.png) and Domineering (play-we820-domineering-01-start.png). In landscape Chess it
   covers row 8 of the board (scan-webkit-1180-chess-start.png). — Fix: place the offer card with the same
   free-band logic as the goal card (`place()` in app.js: move `boardRect` into a shared helper). In face to face,
   put it in the near player's band, at the bottom, facing them.
2. [Confusing] Face to face: guide steps for the far player ("Now Appa. Your sides are painted green. Tap the glowing
   cell." in Hex; "Appa, your turn: tap the glowing column" in Cube Tic-Tac-Toe) face the near player, so Appa reads
   them upside down. — Fix: add a step option `far: true` in TD.guide. It adds `.td-guide-bubble.far
   { transform: rotate(180deg) }` and places the bubble above the target, nearer the far edge. Games pass it on the
   far player's steps.
3. [Confusing] "Look" steps with a Next button use the same pulsing ring as "tap" steps. In Reversi step 2 ("The trapped
   white disc flipped… [Next]") the ring pulses round a disc that does nothing when tapped
   (play-we820-reversi-02-guide-1.png). Pig, Hex, Dots and Isolation have the same pattern. A child taps the glow and
   nothing happens. — Fix: when `st.next` is true, add `.look` to the ring: `.td-guide-ring.look { animation: none;
   box-shadow: 0 0 0 3px #fff, 0 0 0 6px var(--sun) }` with a dashed outline. Keep the pulse for tap steps only.
4. [Confusing] Reversi step 2, 820×1180: the bubble sits straight under the ring, over the board, and covers the
   flipped disc it is talking about (same screenshot). The placement rule is "below the target if it fits", which
   ignores the board. — Fix: in `place()`, try in order: the band outside the board's rect (largest svg/board in
   `.game`, as in app.js `boardRect`), then below or above the target, then beside it. Never put the bubble over the
   board when a band of at least the bubble's height exists.
5. [Polish] Steps can point at one thing only. The Reversi message is about two discs (the one placed and the one
   flipped). — Fix: accept an array of targets (`target: () => [a, b]`) and ring their union rect.
6. [Polish] Playing instead of answering closes the offer and marks the guide seen
   (`away` handler in `TD.offerGuide`). This is right for parents, but a child's first tap on the board is also an
   answer. Combined with C1, the guide can be lost before anyone read the card. — Fix: mark it seen only after the
   game's first move has happened and the card was visible for at least 3 s, or not at all (the card is offered once
   per page visit anyway). C1 removes most of the harm.
7. [Polish] The Skip button in the bubble is 40 px tall, 0.95 rem, underlined grey text in a corner
   (play-we820-dropfour-02-guide-0.png). — Fix: `min-height: 44px`.
8. [Delight idea] Finishing a guide could end with a two-word cheer in the bubble before it closes ("Got it. Your
   game now.") and the `chime` sound. This is a short, earned close, as with the reference app's single word.

### F. Goal card (start of game)
Scores: 8 / 6 / 7 / 7 / 7 / 8 / 7. It is placed well: in the free band, two turned copies face to face, never over
the board.

1. [Blocks] Drop Four, WebKit 820×1180 (goaltap.js, P-shots/goaltap-dropfour.png): the card says "Tap anywhere to
   play". I tapped the middle of the board to make it go away, and a disc dropped: the turn went from "Shakti's turn"
   to "Appa's turn". This is a move nobody chose, in the first second of the game. Pass-through is the right design;
   the wording is wrong. — Fix: change `td-hint-tap` to "It goes away when you play" (or "Make your first move when
   you are ready"). Also give `.td-hint-in` `pointer-events: auto` with its own tap handler that only closes the card
   and stops the event, so a tap on the card itself is never passed to whatever lies under it. Sea Battle's near card
   sits over its "Show me how" button (cmp-table-start.png).
2. [Polish] Face to face: one copy is full (picture plus "tap" line) and the other is compact, and which one depends on
   the screen. On iPad the far copy is compact (play-we820-domineering-04-goal.png); on the phone the near copy is
   (cmp-phone-1.png, Hex). — Fix: in `place()`, when two copies are shown, use the compact size for both if either
   needs it.
3. [Polish] The far and near cards cover both turn banners in Domineering at 820×1180 (play-we820-domineering-04-goal.png),
   so the first thing hidden is whose turn it is. — Fix: in `inBand`, prefer the band edge away from the board
   (`top0` for the top card, `bot0 - ch` for the bottom card) when the band is taller than the card plus 60 px.

### G. End card: Talk about it, today's tally, peek, the switch nudge
Scores: 8 / 7 / 6 / 3 / 7 / 7 / 8. Talk-about-it questions are game-specific and good, the tally works across Play
again (2–1 after three games), and the switch nudge appears on game 3.

1. [Confusing] All sizes: the card covers the whole board at once, including the winning line its text names. In Drop
   Four the subtitle is "Amma made four in a line on a slant"; the gold line only shows after "Look at the board
   first", a small link under Done (play-we820-dropfour-08-over.png vs 09-peek.png). Research A9: "the end screen
   says why the game was won". — Fix: show the card as a bottom sheet over a light scrim (`.celebrate.td-over
   { align-items: flex-end; background: color-mix(in srgb, var(--pc) 35%, transparent) }`, with `.celebrate-in` on a
   solid colour panel, `max-height: 62vh`). The top third of the board stays visible. Keep "Look at the board first",
   renamed "👀 See the whole board", as a button next to Done.
2. [Confusing] Face to face (Hex, Oware, Chess, Domineering…): the whole card faces the near player
   (play-we820-hex-08-over.png). In Hex the winner, Appa, sat opposite and read "Appa wins!" and the two questions
   upside down. — Fix: when the app is face to face (reuse `faceToFace()` from app.js; move it to `TD.faceToFace()`),
   add a turned strip at the top of the card with the title and tally (`.td-over-far { transform: rotate(180deg) }`).
   "Talk about it" is read aloud anyway.
3. [Confusing] Hex 820×1180, after "Look at the board first": the folded peek bar sits over the game's own "Play again"
   and "Change players" buttons (play-we820-hex-09-peek.png). The family has to close the bar to start again. — Fix:
   when peeking, set `main#app { padding-bottom: 84px }` (`body:has(.celebrate.peek) main#app`) and call
   `scrollIntoView({ block: 'nearest' })` on the last `.game button`. Better, add an optional `opts.again` callback to
   `TD.gameOver`: the card and the peek bar then both show "Play again", next to Done and Talk about it.
4. [Confusing] "Done" is the only button, and it is unclear where it leads. It closes the card and shows the board with
   the game's Play again. A child may expect Done to mean "leave the game". — Fix: rename it to "Back to the board",
   or with `opts.again` show [Play again] [Back to the board].
5. [Polish] Draws and co-op losses: the card always shows 🎉 and "Everyone answers, winner and loser." A Fifteen draw
   read "🎉 A draw … Everyone answers, winner and loser." (end-we820-draw.png). Hangman showed "🎉 Shakti wins! … The
   snowman melted." Principle 7: losing is named kindly. — Fix: if `'winner' in opts && opts.winner == null`, use 🤝
   and "Everyone answers."; accept `opts.emoji`.
6. [Polish] Contrast: with no `color` (draws, most co-op games) the card uses the default gold `#f2b632` at 80% plus 20%
   black, which gives white text at 2.84:1 (fails AA, and fails even the 3:1 large-text bar). The three player
   colours give 5.4, 4.9 and 7.3:1. — Fix: default colour `#1f4e5f` (the rail colour, 9:1), or for gold mix 55% with
   black.
7. [Polish] Phone 390: the tally wraps with a dangling separator at the end of the line: "Shakti 1 · Appa 0 ·" then
   "Amma 0" (cmp-phone-1.png). — Fix: drop the " · " text nodes and rely on the flex `gap` (already 4px 8px); add
   `margin-left` dots via `.td-tally-p + .td-tally-p::before { content: '·'; margin-right: 8px }`.
8. [Polish] "Today: Shakti 2 · Appa 1" is memory only. The "Update now" reload in the update bar, or iPad Safari evicting
   the app while it is in the background, resets it to nothing. The update bar promises "Saved games are kept", and
   the family will feel the tally was lost. — Fix: keep the tally in `sessionStorage` under `td:tally` with a date
   stamp, and read it back on load if the date is today. This is not a cross-day record.
9. [Polish] The switch nudge picks a random Play-together game each time. In one run it picked "Inventor's Pitch"
   (20 min) and on the next card "Robot Parent" (end-we820-third-game.png, end-we820-draw.png). — Fix: pick from
   table games where `quick(g)` (10 min or less), so it reads as a short break; keep it stable for this game id
   (remember the last suggestion in memory).
10. [Delight idea] At the third game in a row the nudge could show the tally as a match result ("Best of three: Shakti
    2–1") with a single 'win-soft' sound. This closes the run naturally, in keeping with principle 8.

### H. Pass cover
Scores: 8 / 7 / 6 / 7 / 8 / 8 / n/a

1. [Blocks] Secret leak by double tap (dbl.js, WebKit and Chromium): the cover's button takes a tap at once. A second
   tap 120 ms after the tap that opened the cover dismissed it in both engines (`coverStill: false`, revealed after
   ~340 ms). On a real iPad, a quick double tap on "Lock it in" or "Hide my sea" shows the next player's secret screen
   to the wrong person. — Fix in `TD.passTo`: create the button `disabled`, and enable it after 600 ms
   (`setTimeout(() => btn.disabled = false, 600)`). Also ignore any `pointerdown` that started before the cover
   existed.
2. [Polish] The pass cover is the full screen and also covers the header, so there is no way out except "I'm Shakti,
   show me" (ch-we820-jotto-after-start.png). — Fix: add a small ghost "‹ Games" at the top left of `.pass-cover`
   (`onclick: () => location.hash = '#/'`). Most games save, so leaving is safe.
3. [Polish] All three people see the same 🙈 cover. — Fix: show the receiver's colour dot and name in a large chip
   ("● Appa") above the button, since Appa may be across the table and not reading.

### I. Thinking-cap coach
Scores: 7 / 6 / 6 / 3 / 7 / 7 / 8

1. [Confusing] All sizes: the overlay fills the screen (ch-we820-coach.png). "Is your king safe? Have you castled?" and
   "What is the most dangerous thing they could do next?" are questions about the board, which you cannot see while
   reading them. — Fix: render the coach as a card docked under the header (`position: fixed; top: header bottom;
   max-width: 520px`) with no scrim, so the board stays visible. Close it on its own ✕ or "Back to the game".
2. [Confusing] Face to face: the question faces the near player only. The home page says the third person or a parent
   reads the questions aloud, but in a two-person face-to-face game the far player is often the one to ask. —
   Fix: add a "↻ Turn" button on the coach card that rotates it 180°.
3. [Polish] Co-op and table games (Mystery, Story Chain, Talk, Creature Lab) get generic questions such as "What is the
   other player trying to do right now?" and "Is there a trap here? For you or for them?" (TD.COACH is always mixed
   in). — Fix: in `TD.coach`, when `game.coop || game.kind === 'table'`, use only the game's own questions plus a
   short co-op list ("What do we know for sure?", "What would make this better?", "Who has not had a say yet?").
4. [Polish] The 🧢 emoji on the coach overlay (64 px) differs in style from the header if B2 is done. — Fix: keep the
   emoji here (it is friendly at that size); only the header button needs the line icon.

### J. Sounds
Scores: 7 / 7 / 6 / n/a / n/a / 5 / n/a. With sound on, Drop Four played one soft `place` per disc. That is good.

1. [Confusing] Two sound systems at different volumes: `TD.gameOver` and `TD.celebrate` call `TD.beep('win')`, which
   drives sine waves at gain 0.15 straight to the speaker. td-fx sounds go through a 0.55 master at 0.05–0.13. The
   win jingle is about 5× louder than a piece landing (15 dB). In a quiet carriage that is a jump. The timer's last
   five seconds (`beep('tick')`) are as loud. — Fix: in td-fx `applyToBeep`, map the beep names to soft sounds
   (`win → 'win-soft'`, `good → 'pop'`, `bad → 'nope'`, `tick → 'tap'`, `done → 'chime'`) instead of wrapping the old
   oscillator. One volume, one palette.
2. [Confusing] Returning to the app (iPad lock, switching apps): iOS puts the AudioContext into the state
   `'interrupted'`, and td-fx `audio()` only resumes when `state === 'suspended'`. Sound can stay silent after the
   family comes back. — Fix: `if (ctx.state !== 'running') ctx.resume()`, plus a `visibilitychange` listener in td-fx
   that calls it on `visible`. (Code reading; the Linux WebKit build cannot show an iOS interruption.)
3. [Polish] See B4: give a confirmation chime when sound is turned on.

### K. Fonts and icons
Scores: n/a / n/a / 7 / n/a / 8 / 6 / n/a

1. [Polish] Nunito 400/700/800 load from the cache offline in WebKit (`400:loaded,700:loaded,800:loaded` after the
   server was stopped). style.css asks for weight 600 in five places (`.summary-sub`, `.section-sub`, `.prompt .sub`,
   `.td-guide-count`, `details` subtitles), so WebKit snaps them to 700 and they look as heavy as the labels. — Fix:
   use 400 for those secondary texts, or ship `nunito-600.woff2` (about 25 KB) and add it to the cache list.
2. [Polish] Game icons that repeat or render thin on the tiles (these are in the game files, so they go to the
   coordinator): 🕵️ appears three times (Five-Letter Detective, Mystery, Secret Codes); 🎯 twice (Good Guess, Target
   Number); 🔤 twice (Jotto, Name Place Animal Thing); ⚪ twice (Morris, Reversi). ⛀ (Checkers), ♞ (Chess) and ⬡ (Hex)
   are text glyphs that look thin next to colour emoji (home-wk-port-crop-classics.png).
3. [Polish] Take back is "↶ Take back" in text in 63 places. The Lucide `undo` icon exists but nothing uses it. — Fix
   (platform): export `TD.takeBackLabel()` returning the icon plus "Take back", so games can adopt it one by one.

### L. Offline, install-like use, and returning after being away
Scores: 9 / 8 / 7 / n/a / 8 / 8 / n/a

What I tested (WebKit 820×1180, offline3.js): served a copy of the app from a private server, waited for "✓ Ready
offline (60 games saved on this device)", placed 6 Hex stones, **stopped the server**, reloaded. Everything worked:
60 games, GSAP, fonts, the Hex resume card ("Shakti and Appa, 9×9 board, 6 moves so far"), the home pill (still
green), the rule book, and a Pig roll with Matter.js dice loaded on demand (off3-we-02/03/04). Then I changed the
version, restarted the server and fired `visibilitychange`. The update bar appeared ("✨ A new version of Train Day is
ready. Saved games are kept.") and "Update now" reloaded to `fake-new-2` with the Hex game still saved
(off3-we-05/06).

Note for testers: Playwright's `context.setOffline(true)` in WebKit makes service-worker fetches fail too ("Load
failed", reload gives "WebKit encountered an internal error"). That is the test tool, not the app. Chromium passes the
same check. `TD_BROWSER=webkit` runs of test-all.js will fail the offline step for this reason; stop a server
instead, as offline3.js does.

1. [Confusing] The update bar can arrive in the middle of a game, after the family comes back to the iPad
   (`visibilitychange` → `reg.update()`). It sits at the bottom and covers the game's bottom controls. In the test it
   covered Hex's "Start" (off3-we-05-update-bar.png); in Domineering the bottom row (Take back, Show moves, New game)
   is at y=1114–1160, inside the bar's 1088–1166. A child may tap "Update now" mid-game. — Fix: while on a game page,
   hold the bar until the home page or until `TD.gameOver` runs (queue it in a module flag, and show it in `route()`
   when going home and in `gameOver` under the card). Alternatively, show a small "New version" dot on the header's
   Back button instead of the bar.
2. [Polish] When the server is unreachable but `navigator.onLine` is true (a train with a weak signal), each return to
   the app logs "Failed to load resource: Could not connect" from `reg.update()`. It is harmless but noisy in tests.
   — Fix: none needed for the family; for tests, `reg.update().catch(() => {})` already swallows it, so mark it as
   expected in test-all.
3. [Polish] Installed on iPad (standalone): there is no browser back button and no reload. If a screen ever gets stuck,
   the only way out is to force-quit the app. — Fix: let a long press (800 ms) on the header title reload the page
   (`location.reload()`), shown in the "Save for offline" fold as "Stuck? Press and hold the title to reload".
4. [Polish] iPad auto-lock: in Chess or Go, people think for minutes and the iPad locks (2 minutes by default). Coming
   back means Face ID or a passcode in the middle of a move. `navigator.wakeLock` is available in WebKit (checked). —
   Fix: on a game page, `navigator.wakeLock.request('screen')`; re-request on `visibilitychange` → visible; release
   in `route()` when going home. Add one line to "How we play": "The screen stays on during a game."
5. [Polish] Timers (Charades, Sketch, Robot, Pitch…) keep running when the page is visible but nobody is looking. On a
   return after being away they continue from where JS was suspended. That is fine, but it is invisible. — Fix:
   in `TD.timer`, on `visibilitychange` hidden, `stop()` and remember it was running; on visible, show "Paused while
   you were away" on the timer with its Resume button (no auto-restart).
6. [Delight idea] The offline pill could say where the copy lives: "✓ Ready offline: 60 games saved on this iPad"
   (detect iPad vs phone from `matchMedia('(pointer: coarse)')` and width).

### M. Consistency across games (sample: 26 games for resume, 60 for setup and buttons, 7 to the end card)
Scores: n/a / 6 / n/a / 6 / 7 / 5 / n/a

1. [Confusing] Take back has three confirmation patterns (cmp-dropfour-takeback.png):
   - two taps, "Tap again to take back" (25 games: amazons bigttt codebreaker cubettt domineering dots dropfour
     fiveinrow fiveletters ghost go halma hangman hex isolation jotto loa oware popchain seabattle surakarta tablut
     tigers wordbuilder wordladder);
   - a question, "Take back the last move?" (digitdash factorgrab fifteen fiveinrow go hex morris pallanguzhi
     productfour reversi storychain takeaway);
   - asking the other player, "X wants to take back the last move. Is that OK?" (chess, checkers).

   Five games use two of them. A child learns one gesture and meets another. — Fix: add `TD.takeBack(btn, doUndo,
   { ask: otherPlayerName })` to core. It gives the two-tap confirm by default, and asks the other player when `ask`
   is set (for chess-style etiquette). Then list the games for their owners.
2. [Confusing] The legal-move helper has five names: "Show moves: on" (about 15 games), "💡 Show moves" vs "👀 Show
   moves", "Dots: on" (Chess, Checkers), "✓ Dots for Appa" and "Count flips for Appa" (Reversi), and "Thinking panel
   for: nobody" (Pig). The setup equivalents are "Hints for", "Possible-words hint for" and "Thinking panel for". —
   Fix: one word, "Show moves", and one per-player form, "Show moves for: Shakti". Put a `TD.helpToggle(label, names,
   value, onChange)` helper in core that cycles everyone → each name → nobody (the R4 rule) and renders
   "💡 Show moves for: Shakti".
3. [Polish] The end flow is consistent where it matters: every board game that ended showed the shared card with
   2 game-specific questions and the tally. After Done, the games showed "Play again" plus "Change players" (Drop
   Four, Hex), "Play again" only (Dots, Fifteen), or "Play again" plus "Change players" plus "Take back". Fine. Ask
   owners to use "Play again" (primary) and "Change players" (ghost) in that order everywhere (49 and 47 uses now).
4. [Polish] The first-time offer text is the same in all 46 games that use it ("First time? Want a quick guided
   turn?"), which is good. 13 creative and special games start with their own "▶ Try a quick one" card instead. That
   is a reasonable difference, but the words "Show me how" and "Try a quick one" now mean the same thing on
   different screens. — Fix: none for the platform; mention to owners so new games pick one.
5. [Polish] Page scroll during play, WebKit: Mystery scrolls 418 px (820×1180) and 781 px (1180×820). Chess (58 px at
   820, Chromium), Grid Hunt (45), Checkers and Drop Four (10) and Factor Grab (6) scroll a little. Mystery is a
   reading game and that is fine; the others go to their owners.

## 3. Cross-app observations for the platform fixer (core.js, app.js, style.css, td-fx.*, index.html)

In priority order. Each item points to the observation above, which has the full fix.

1. `TD.passTo`: arm the button after 600 ms (H1, Blocks: secret leak on double tap).
2. Goal card wording "Tap anywhere to play" → "It goes away when you play". Make the card itself swallow its own tap
   (F1, Blocks: stray first move).
3. Face to face for shared overlays: export `TD.faceToFace()` from app.js. Use it to place the offer card in the near
   band (E1), add `far: true` steps to TD.guide (E2), add a turned title strip to the end card (G2) and a "↻ Turn"
   button on the coach card (I2).
4. End card as a bottom sheet with the board visible (G1). Add `opts.again` for Play again on the card and the peek
   bar, and stop the peek bar covering the game's buttons (G3, G4). Use 🤝 and "Everyone answers." for draws (G5).
   Fix the default gold contrast (G6) and the tally wrapping on the phone (G7).
5. "Show me how" in the How to play drawer from `TD.offerGuide`'s stored `run` (C1). Do not mark the guide seen on a
   stray first tap (E6).
6. Home scroll memory and a "you were here" outline on Back, also for the rule book (A1, C4).
7. Coach card docked under the header, not full screen. Use co-op questions for co-op and table games, and hide 🧢
   during setup (I1, I3, B5).
8. Sound: one palette (map `TD.beep` to td-fx sounds), unlock with a chime when sound is turned on, and resume on
   `'interrupted'` (J1, J2, B4).
9. Update bar: hold it while in a game, until home or game over (L1). Wake lock during games (L4). Pause timers when
   the app is hidden (L5). Long-press reload in standalone (L3).
10. Guide bubble placement that avoids the board (E4), a "look" ring style for Next steps (E3), multi-target rings
    (E5), Skip at 44 px (E7).
11. Shared helpers to end the drift: `TD.resumeCard` (D1), a `TD.playerSetup` `saved` option (D2) and `guide` option
    (D3), `TD.seatingSeg` (D4), `TD.takeBack` (M1) and `TD.helpToggle` (M2). Game owners adopt them later; old code
    keeps working.
12. Home polish: "On the iPad" instead of "Pass the iPad" (A2); a compact hero in landscape and the pill on the
    start-here line (A3); a "Jump to:" label (A4); a Rule book button in the header on home (A6); 44 px plan links and
    summaries (A7); a standalone-aware "Save for offline" fold (A8); and an instant green pill when the controller
    matches (A10).
13. Header: a line-icon Back and Thinking cap with a "Think" label (B1, B2); two-line titles on the phone without the
    emoji (B3).
14. Tally in `sessionStorage` with a date stamp (G8); the switch nudge picks a quick table game and keeps it (G9).
15. Font weight 600 → 400, or ship the 600 file (K1).

**For the coordinator (game files, not platform):**
- Duplicate or thin tile icons: 🕵️ ×3, 🎯 ×2, 🔤 ×2, ⚪ ×2; the ⛀ ♞ ⬡ glyphs (K2).
- Head-start and hint "empty" word: Big Tic-Tac-Toe, Domineering ("Off") and Reversi ("None") → "Nobody" (D5).
- "Side by side / Face to face" order in Factor Grab and Fifteen → Face to face first (D4).
- Take-back pattern and helper-toggle names (M1, M2), once the core helpers exist.
- Page scroll at 820×1180: Chess 58 px, Grid Hunt 45 px (M5).

## Delight ideas (summary)
A11 a plan with real clock times · A12 a fade on the phone's scrolling filters · C6 thinking tags in the rule book ·
E8 a short close for the guide · G10 a best-of-three result on the third game · L6 "saved on this iPad" ·
B4/J3 a sound-on chime · L4 the screen stays on during a game · A1 a "you were here" outline on the home tile ·
G2 the winner reads the result the right way up · I2 a turnable coach card · H3 the receiver's name chip on the pass
cover.
