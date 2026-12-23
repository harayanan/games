# Train Day — Handover

## Status

Offline web app with 46 family games for 2–3 people on a long train ride (built 2026-12-23 for a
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

## Layout

```
index.html            shell; game <script> tags are written by build.mjs
core.js               TD helper API: register, h(), playerSetup, timer, passTo, deck, store, beep…
app.js                routing (#/ and #/g/<id>), home page, 7-hour plan, offline status pill
style.css             shared styles (system fonts only, so nothing needs the network)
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

## Next steps

- Play everything on the trip and note what didn't work (rules, timings, content too easy/hard).
- Mystery and Game Inventor were written in one day: re-read after the first play.

Last reviewed: 2026-12-23
