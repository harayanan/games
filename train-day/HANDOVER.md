# Train Day — Handover

## Status

Offline web app with 61 family games, most for 2–3 people, on a long train ride (built 2026-12-23 for a
7-hour trip the next day). The people play and the device helps: it deals, times, scores, holds
secrets and referees pass-the-device board games. Installs to the home screen on iPad (Safari) and
Android (Chrome) and then runs with no signal. No App Store. Also downloadable as one file
(`download/train-day.html`, works on Android/laptop; the iPad Files preview won't run it).

Every game follows `DESIGN-PRINCIPLES.md`: the device is a tool, every game names the thinking skill it
builds, a 🧢 Thinking-cap button gives coaching questions, every game ends with a "Talk about it" card,
no hooks (coins, streaks, unlockables), and an illustrated rule book a 10-year-old can follow
(`#/manual` shows all of them, printable).

- **Live**: https://shaktinarayanan.com/games/train-day/ (copied in by `../../shakti-website`)
- **Local**: `python3 -m http.server 9131` in this folder, then open http://localhost:9131/
- **Tests**: `NODE_PATH=$(npm root -g) node .dev/test-all.js` with the local server running (Playwright +
  Chromium): registry and principle fields, every game at iPad portrait/landscape and phone, rule book,
  offline reload, single-file copy.

Sections on the home page (groups are in `GROUPS` in `app.js`):
- Play together (12): Mystery on the Night Train, Game Inventor, Good Guess, Robot Parent, Inventor's Pitch,
  Window Spotter, Table Talk, Name Place Animal Thing, Secret Rule, Sketch and Guess, Seated Charades, 20 Questions
- Classics: Chess, Checkers, Reversi, Go · Line up: Hex, Drop Four, Five in a Row, Big Tic-Tac-Toe, Cube Tic-Tac-Toe
- Around the world: Pallanguzhi, Oware, Tigers and Goats, Nine Men's Morris, Tablut, Surakarta
- Block and trap: Amazons, Isolation, Domineering, Dots and Boxes, Pop Chain · Race across: Star Halma, Lines of Action
- Secrets: Sea Battle, Code Breaker
- Maths (Medium/Advanced): Target Number, Factor Grab, Product Four, Fifteen, Pig, Grid Hunt, Digit Dash,
  Number Line, Maths Showdown, Take-Away
- Make and invent (added 2026-12-24): Story Chain, Creature Lab, Describe and Draw, Turtle Code, Secret Codes,
  Tiny Town, Mirror Art, Treasure Island. Each opens with a guided "Try a quick one" round.
- Card table (added 2026-12-24 on request): Poker Table. The family deals a real pack; the app keeps chips,
  blinds, bets, side pots and turns for 2–10 players (Hold'em or Five-card draw, no limit or fixed limit). Its
  betting engine is pure functions with tests in the build agent's notes (180 rule tests + fuzz).
- Word games (added 2026-12-24): Hangman (melting snowman), Five-Letter Detective, Jotto, Ghost, Word Ladder,
  Word Builder. They share `words.js` (ENABLE word list, public domain; kid-safe `common` list of ~10,000 words,
  17 topics, `isWord`, `isKidSafe`, `answers(len)`, `level`). Build script: `.dev/build-words.mjs`.

Players default to Shakti, Appa and Amma (saved Dad/Mum names are mapped in `TD.names()`).
Window Spotter has a Morocco route (Fes to Marrakesh) and an Any journey route.
Chess and Checkers offer Face to face / Turn the board / One side views; chess also has Piece styles (Classic,
Top-down for a flat table, Double-ended). Sea Battle defaults to face to face (both hide boats at once, no passing);
16 more games have a face-to-face option.
`TD.guide(steps, {id})` and `TD.offerGuide(id, run)` in core.js give any game a guided first turn; `TD.guideCancel()`
closes one without marking it seen. `TD.gameOver({ winner, players })` keeps today's tally.
Motion and touch toolkit (2026-12-24): `td-fx.js` (`TD.fx.move/arc/capture/glowLine/burst/drag/dice/transition`,
`TD.sound`), `icons.js` (`TD.icon`, Lucide), GSAP 3.15 plugins and Matter.js in `vendor/`, Nunito in `fonts/`. All
stored in the app, so they work offline. Sound starts off; the header toggle turns it on and is remembered.
Updates: the app checks for a new version when it comes back to the screen and shows an "Update now" bar (it waits
for home or game over). The top bar shows a release number (`v36` …): build.mjs writes `TD_RELEASE` (commits that
touched train-day/ + 1) and `TD_BUILT` into files.js.
Home has a search row in the sticky top bar (app.js `searchGames`, `ALIASES` for names not in titles, one-typo
tolerance; Enter opens the first match).

## Layout

```
index.html            shell; game <script> tags are written by build.mjs
core.js               TD helper API: register, h(), playerSetup, timer, passTo, deck, store, beep…
app.js                routing (#/ and #/g/<id>), home page, 7-hour plan, offline status pill
style.css             shared styles (Nunito from fonts/, stored locally)
td-fx.js, td-fx.css   motion, drag, dice, sounds (uses vendor/ GSAP + Matter); icons.js: TD.icon
vendor/, fonts/       third-party files with their licence headers (GSAP standard licence, MIT, ISC, OFL)
games/<id>.js         one file per game; each calls TD.register({...})
build.mjs             run after any change: updates index.html script tags, files.js and sw.js
files.js, sw.js       GENERATED: file list + service worker that caches every file
manifest.webmanifest  home-screen install; icons icon-180/192/512.png from icon.svg
```

## Adding or changing a game

1. Write `games/<id>.js` following `games/dots.js` (setup → play → `TD.gameOver` → play again), with
   `skills`, `coach`, `debrief` and an illustrated `rules` manual ending in "Make it yours".
2. Add the id to a group in `GROUPS` in `app.js` (and to `PLAN` if it belongs in the 7-hour plan).
3. `node build.mjs` (the version hash changes so devices fetch the new copy next time online).
4. Commit, then `npm run deploy` in `../../shakti-website`.

## How offline works

`sw.js` precaches every file on first visit (cache name `train-day-<hash>`), serves from cache first,
and deletes old caches when a new version activates. The home page pill shows
"Ready offline" only when every file in `files.js` is in the cache. Saved data (names, Inventor games,
Spotter cards, Mystery progress, Sea Battle in progress) is in localStorage per device; iPad and
phone don't share it. iPadOS can clear website data for home-screen apps that go unused for weeks.

## Improvement rounds

After the first build, the app goes through 5 review rounds. In each round 6 fresh reviewer agents play their
slice of games at three screen sizes, score them 1–10 on Thinking, Together, Clarity, Craft, Correctness and
Calm, fix the most important problems, and write a report. After each round: `node build.mjs`, full suite
local, commit, deploy, full suite live. Lessons go into `.dev/LEARNINGS.md`; reports are in `.dev/rounds/R<n>/`.

- R0 (2026-12-23): build, 46 games, deployed.
- R1 correctness and principles (2026-12-24): hints that showed the answer became questions with a "Show me"
  tap; whole-turn undo; Tablut edge-king rule; 2-player scoring ties; rule-book diagram sizes. Live, suite passes.
- R2 game designer (2026-12-24): handicaps built into setup for all classics and maths games and tied to a person; first-game modes (Pawn battle, 7×7 Tablut, 6-peg Halma, Give-away); save/resume in the four word games; 20 Questions with your own questions; Pop Chain "call your pops"; 7-hour plan with a screen-free hour. Live, suite passes.
- R3 iPad visual and touch (2026-12-24), merged with the parent's live feedback from the train: every rule book
  rewritten as Goal / Setting up / numbered steps / How to win / picture, then extras below a line; status lines
  say the next tap; Game Inventor rebuilt as five small steps; Sea Battle boat turning fixed; Appa and Amma;
  Morocco Window Spotter; face-to-face chess; content lists doubled or tripled; 14 new games. Live, suite passes.
- R4 two-player tablet design patterns (from research on a parent-chosen reference app, `.dev/research/`):
  guided first turns, one colour per player, end screens that say why, face-to-face options, Take back; plus the
  parent's requests: update bar, chess piece styles, two-sided Sea Battle; home page tiles, goal card, tally. Live.
- R5 motion and touch (2026-12-24): every move seen on the board in all 60 games, drag with legal targets (chess,
  checkers, world games, Sea Battle boats, word and town tiles), mancala seeds hop pit by pit, wins glow before the
  end card, result-only screens removed, every game feeds today's tally. Live, suite passes.
- R6 expert UI/UX review (2026-12-24), intuitive use and delight: 8 reviewers, ~700 observations, all fixed or
  waiting on a shared change that then landed; close-out re-checked 75 top items with real taps in WebKit (74 fixed,
  1 partly). Highlights: pass cover and goal card no longer leak or misfire; timers end with a bell and a Time's up
  wash; face-to-face end cards, guides and offer cards; Fifteen Beginner level; head starts tied to names; maths
  shown on the board; Digit Dash and Jotto secrets; Sea Battle strip shows hits only; check visible in all chess
  piece styles; pit-by-pit sowing at a countable pace; made-on-the-train shelf; unique home icons. Live.
- Decision 2026-12-24: improve existing games; add a game only when the parent asks for it (Poker Table was asked for). Svelte 5 + Vite migration planned after the trip, in
  stages (shell first, game engines kept as plain JS, same test suite gates each step).

Releasing while agents work: `.dev/ship.sh` (usage: `.dev/ship.sh "message" file1 file2 ...`) copies only finished files onto a clean worktree of HEAD,
builds, runs the full suite there, commits, pushes, deploys, then resets the main tree to the new commit.

## Next steps

- R6 open items (details in `.dev/rounds/R6/closeout.md`): the end card's bottom sheet covers the bottom rows of
  tall boards (Drop Four) in iPad portrait until "See the whole board"; the Thinking-cap card overlaps the board's
  top row at 1180×820; Mystery grows ~216 px with a clue open and its accusation form scrolls; Amazons guide step 4
  bubble overlaps a piece at 1180×820. Local stand-ins to swap for the shared helpers are listed there too.
- Poker Table limits: the minutes blind clock counts only while the app is open on screen; Turn to the player only
  turns the panel for seats in the top half; `TD.playerSetup` has 3 colours and default names, so poker keeps its
  own 10-colour palette (a core fix would help any game for more than 3 players).
- WebKit (Safari's engine) now runs here: `TD_BROWSER=webkit node .dev/test-all.js`. Still check a real iPad by hand.
- Play everything on the trip and note what didn't work (rules, timings, content too easy/hard).
- Mystery and Game Inventor were written in one day: re-read after the first play.

Last reviewed: 2026-12-24
