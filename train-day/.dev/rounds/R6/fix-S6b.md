# R6 fix · S6b: the eight make-and-invent games

Fixed in four parallel parts (two games each). Files edited: games/storychain.js, creaturelab.js, describedraw.js,
turtlecode.js, secretcodes.js, tinytown.js, mirrorart.js, treasureisland.js. No shared files, no build, no commit.
The per-game tables with proof (test script or screenshot per item) are in the four appendices below, copied from
`/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/*.md`.

## Counts
- Per-game observations: 54 of 54 fixed, 0 skipped (SC-1..9, CL-1..6, DD-1..6, TC-1..7, SCD-1..7, TT-1..6, MA-1..6,
  TI-1..7). All 14 Delight ideas are built, the 4 quick-one making steps (SCD-2, TI-2, TT-2, TC-2) included.
- Coordinator extra (COORD-icon): Secret Codes icon 🕵️ → 🔐, done. **Clash:** Code Breaker (games/codebreaker.js:33)
  already uses 🔐, so the two tiles now share it. 🗝️ or 📜 for Secret Codes would be unique. The coordinator decides.
- Cross-app: ALL-7 (resume labels by phase) fixed in the games (SC-3, CL-4). ALL-1..ALL-6 need shared changes; the
  game-side hooks are in place.

## Combined tests (after all four parts were merged)
- `TD_ONLY=storychain,creaturelab,describedraw,turtlecode,secretcodes,tinytown,mirrorart,treasureisland node .dev/test-all.js`:
  **ALL PASSED** in Chromium and with `TD_BROWSER=webkit` (offline reload checked in Chromium only, as before).
  Shots: `R6/S6b-fix/all-suite-chromium/`, `R6/S6b-fix/all-suite-webkit/`.
- `R6/S6b-fix/s6b-made-check.js`: all 8 games expose `made()` (returns [] on an empty store, no throw); all 8 Try
  buttons carry `data-quick`; no page errors.
- Each part also ran its own real-tap scripts at 820×1180, 1180×820, 390×844, reduced motion, resume, Take back, old
  saves, hidden-info checks at pass covers, and WebKit iPad portrait (plus WebKit 1180×820 for Tiny Town and Treasure
  Island). Note: WebKit page loads timed out under load average 40+ while four parts tested at once; reruns passed.

## Scores, before → after (First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking · Feels like hers)
| Game | Before | After |
|---|---|---|
| Story Chain | 9/8/7/7/8/8/8 · 5 | 9/9/8/8/9/8/8 · 8 |
| Creature Lab | 9/8/7/8/8/8/8 · 5 | 9/9/8/8/9/8/8 · 8 |
| Describe and Draw | 8/8/6/8/8/8/9 · 3 | 8/9/8/8/9/8/9 · 8 |
| Turtle Code | 9/7/8/7/8/7/9 · 5 | 9/8/9/8/9/8/9 · 8 |
| Secret Codes | 8/7/7/8/6/8/8 · 3 | 9/8/8/8/8/8/8 · 7 |
| Tiny Town | 9/8/7/8/8/7/9 · 4 | 9/9/8/8/9/8/9 · 8 |
| Mirror Art | 9/8/8/8/9/8/8 · 6 | 9/9/9/8/9/9/8 · 8 |
| Treasure Island | 9/8/8/8/9/8/8 · 3 | 9/9/9/8/9/8/9 · 8 |

## Shared-change list for the coordinator
1. **ALL-1 core.js `TD.offerGuide`:** if `document.querySelector('main [data-quick]')` exists, skip the offer card,
   add a one-time `.glow` to that button and mark the guide offered. All 8 Try buttons carry `data-quick`.
2. **ALL-2 app.js `goalHint`:** wait while the game root contains `[data-menu]`. Level lists, shelves, galleries,
   maker forms and large views in all 8 games carry it.
3. **ALL-3 `TD.made` shelf ("Made on the train"):** no registration needed. Shape, identical in all 8 games:
   - List: `TD.games.filter(g => g.made).flatMap(g => g.made().map(x => Object.assign({ game: g.id }, x)))`,
     sorted by `date`, grouped by `by`. `made()` reads TD.store directly, so the game does not need mounting.
   - Item: `{ key, title, by, date?, svg?, img? }`. key is unique in the game; by is the maker's name (Story Chain:
     the maker, else all tellers; Treasure Island: the Pirate); date is ms (old entries read it from the id, omitted
     if unknown); svg is self-contained SVG markup with xmlns and no ids; img is an optional JPEG data URL (Creature
     Lab and Describe and Draw photos).
   - Open: `TD.store.set(id + ':showMade', key); location.hash = '#/g/' + id`. On mount the game deletes the key and
     opens that item's large view.
   - Sources: Story Chain shelf, Creature Lab Book, Describe and Draw `describedraw:box`, Turtle Code gallery, Secret
     Codes `secretcodes:book`, Tiny Town `puzzle:<id>` and `album:<id>`, Mirror Art gallery, Treasure Island
     `treasureisland:log`.
4. **ALL-4 `TD.nameInput({ ideas, max, onChange })` / `TD.keyboard`** in core.js plus `.kb` styles (and a dark-overlay
   variant). There are now seven local copies of the Story Chain keyboard (storychain, creaturelab, describedraw,
   turtlecode, mirrorart, tinytown, treasureisland); Story Chain's copy also has a sentence mode with `, . ?`.
5. **ALL-5 `TD.madeBy(players, default)` chips:** Turtle Code and Mirror Art use the same look (selected chip filled in
   the player colour, default the person who started the make).
6. **ALL-6 `TD.photo()`:** Creature Lab (`shrink`, `photoBtn`, storage-safe `saveBook`) and Describe and Draw hold
   local copies: file input with `capture="environment"`, canvas downscale to a 480 px JPEG q 0.7 (21–28 KB), oldest
   photo dropped first on quota error, entry kept, calm message if it still fails.
7. **core.js `TD.store.set`** swallows QuotaExceededError. Make it return true/false so callers can tell a save failed.
8. **COORD-icon:** see Counts (🔐 clash with Code Breaker).

## Still weak (outside the iPad-portrait bar)
- Phone: Turtle Code bench scrolls 70–90 px with a tile selected (as before); Mirror Art make screen 11 px; Tiny Town
  maker step 2 scrolls 378 px and step 4 96 px; Describe and Draw summary 67–73 px with photo and naming row; Secret
  Codes long player messages scroll (Check stays visible).
- iPad portrait: Treasure Island Pirate builder page scrolls 81 px, but Hide it is sticky and on screen.
- Secret Codes: tapping a letter sends it to the top (key N = Nth letter, so key 3 is "tap D"). This differs from the
  review's "tapped outer letter over inner A", which would make key 3 a tap on X.
- Treasure Island islands cannot be rebuilt from a seed (the generator calls Math.random), so the map log stores one
  letter per square (about 390 bytes an entry).

## Learnings
1. WebKit flip cards: back face first in the DOM is not enough on its own. Also hide the face of a face-down card with
   `visibility`, so neither engine shows the wrong side.
2. Photos in localStorage need a save helper that reports failure (TD.store.set hides it) and a set eviction order:
   oldest photo first, by a stored photo time, entries kept. Playwright can test the camera button with
   `filechooser` + `setFiles`.
3. Drag painting on a board that repaints per tap: repaint single cells during the stroke, commit one history entry on
   pointerup, ignore the following click, and set `touch-action: none` only on drawable boards.


---

# Appendix: storychain-creaturelab

# R6 fix · S6b fork: Story Chain and Creature Lab

Files edited: `games/storychain.js`, `games/creaturelab.js` only.
Test scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/sccl-sc.js` (Picture chain, quick one, Take back,
written line, resume at retell and favourites, end card, Look at the board, shelf, made()), `sccl-sc2.js` (Story maker,
face-down cards, twist, maker credit, showMade), `sccl-cl.js` (quick one, Starter round with a photo through the real file
chooser, resume at the name step and at the debrief, Book grid, page, Show it, old-format entries for both games, full
storage, made(), showMade). Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/sccl-shots/` (named
`shots/` below). Runs: 820×1180 Chromium, 820×1180 reduced motion, 1180×820, 390×844, 820×1180 WebKit. No page or
console errors in any run. No buttons under 44 px.

## Observation table

| Id | Status | Proof |
|---|---|---|
| SC-1 shelf keeps the story | Fixed. Each card saves starter `s`, twist `tw`, written `line`, teller `who`; plus `favK`/`favCol`, `t`. Shelf entry is a picture-book page: one row per card, starter in the teller's colour, twist inline, "told by". Old entries show cards only. | `shots/sc-p-20-shelfview.png`, `shots/sc2-p-09-showmade.png` (twist row), `shots/cl-p-21-oldstory.png` (old entry) |
| SC-2 write one line (delight) | Fixed. Retell screen: "✏️ Write one line for this card" opens the game's keyboard in sentence mode (first letter big, `, . ?` keys, 60 letters). Stored as `x.line`, shown in quotes on the book page. Optional; the button sits under Next. | `shots/sc-p-13-line.png`, line "The fox." in `shots/sc-p-20-shelfview.png` |
| SC-3 resume label by phase | Fixed: "Continue: retell it", "Continue: name the story", "Continue: favourite moments", "Continue: Shakti picks the cards", else "Continue the story (card N)". | sccl-sc.js log "home during retell / fav" |
| SC-4 title small words | Fixed: `at, by, for, from, up` added to SMALL. | code (storychain.js SMALL) |
| SC-5 maker credit | Fixed. Story maker saves `maker` and `told`; book page, shelf list and end card say "Made by Shakti · told by Appa and Amma". made() `by` is the maker. | `shots/sc2-p-09-showmade.png`, sccl-sc2.js log |
| SC-6 bigger card on iPad | Fixed. ≥700 px wide: card 240×314, picture 5.2rem, caption 1.45rem; strip minis 76 px, .7rem. Landscape (height ≤900): 200×262 so the turn screen does not scroll (measured 0 px at 820×1180 and 1180×820). | `shots/sc-p-11-turn3.png` |
| SC-7 Beginning hint | Fixed: "Who is the story about?" | sccl-sc2.js log pick0 |
| SC-8 WebKit flip | Fixed. Back face first, face last in `cardEl`; a face-down card hides its face with `visibility` (CSS), so it is right with or without backface-visibility. | `shots/sc-pwk-04-flipped.png` (face after flip), `shots/sc2-pwk-06-down.png` (face-down shows back), computed visibility "hidden" |
| SC-9 Look at the board first | Fixed. The end screen behind the Talk card is the full-width book page. | `shots/sc-pwk-18-look.png` |
| CL-1 photo of the drawing (delight) | Fixed. "📷 Add a photo of the drawing" on the name step and on the page: `<input type=file accept=image/* capture=environment>`, downscaled on a canvas to 480 px JPEG q 0.7 (falls back to 400/0.6, 320/0.5 above 60 KB). Measured 21–28 KB. Pending photo lives in the game save, so resume keeps it. Max 30 photos, oldest photo (by `pt`) dropped first, entry kept. Every book/game write is a direct try/catch; when full, the oldest photos go until it fits, with a calm note ("To make room, the oldest photo was taken out." / "This iPad has no room for the photo. The creature is still in the book."). | `shots/cl-p-14-name0-photo.png`, `shots/cl-pred-18b-photopage.png`, quota run log note (Chromium, all sizes) |
| CL-2 field notes | Fixed. Entries save `qs`, `level`, `t`; page shows "📝 Field notes ✔ question…" and the level. | `shots/cl-pred-18b-photopage.png` |
| CL-3 present text | Fixed. Starter/Bigger: "show your drawing. Say one thing it can do." Make your own: "hold up your drawing. Say where it lives." | sccl-cl.js log present0 |
| CL-4 resume label | Fixed: "Continue: real creatures" at the debrief or when all rounds are done; also "Continue: Shakti names it", "… presents", "pick a home", "drawing creature N", "creature N of M". | sccl-cl.js log "home at name / at debrief" |
| CL-5 name idea | Fixed. First idea carries the presenter's name ("Appa's Elehog"); names already taken this round are removed; after the first creature, "✏️ Spell our own name" moves to the top. | sccl-cl.js log name1 |
| CL-6 Book grid (delight) | Fixed. Book is a card grid (2 columns on the phone, 4 on the iPad): photo or specimen large, name, maker, date. Tap opens the page. | `shots/cl-p-17-home-book.png` |
| Large view (coordinator) | Fixed. Creature page has "🔍 Show it": full-screen photo or specimen with name and maker, Close or Escape. Story Chain's shelf page is itself a full-width page. | `shots/cl-p-19-show.png`, `shots/cl-ph-19b-showphoto.png` |
| Question card flip (WebKit) | Fixed. Front already last in DOM; a face-down question card now hides its front with `visibility`, so WebKit no longer shows question 0 mirrored before the tap. | log "front hidden while down: hidden" in WebKit |
| data-quick / data-menu | Done. `data-quick` on both Try buttons; `data-menu` on the shelf page and the Creature Book page. | sccl logs "quick 1", "data-menu 1" |
| made() + showMade | Done in both games (details below). | sccl-sc.js / sccl-cl.js "made" and "showMade" logs |

Counts: 15 review observations (SC-1..9, CL-1..6): 15 fixed, 0 skipped, 0 needing a shared change to work.

## Scores before → after
Lenses: First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking, then Feels like hers.

- Story Chain: 9/8/7/7/8/8/8 → 9/9/8/8/9/8/8. Feels like hers 5 → 8 (her sentences' starters, the twist, her written lines and the maker credit stay on a page worth reading out).
- Creature Lab: 9/8/7/8/8/8/8 → 9/9/8/8/9/8/8. Feels like hers 5 → 8 (the photo of her drawing is the entry; field notes; grid to flick through).

## made() items

Both are on the registered game object, read TD.store directly (no mount), and return newest last (the order saved):
- `storychain.made()` → `{ key: entry.id ('s…'), title, by: maker || 'Shakti, Appa and Amma', date: entry.t or parsed from the id, svg }`. svg: 260×136, first three cards drawn as the rule-book card SVG in the teller's colour (~2 KB).
- `creaturelab.made()` → `{ key: entry.id ('c…'), title: name, by, date: entry.t or parsed from the first 8 base-36 digits of the id, svg, img }`. svg: 120×140 specimen (head, body, legs emoji, or the home emoji + pencil). `img`: the JPEG data URL when a photo exists (20–30 KB).
- Opening: `TD.store.set('<id>:showMade', key); location.hash = '#/g/<id>'`. On mount the game deletes the key and opens that story page or creature page (falls back to home if the key is gone).

## Shared-change requests (none required for these fixes)
1. ALL-1: `TD.offerGuide` can skip its card when `main [data-quick]` exists and glow that button instead (both games now carry `data-quick`).
2. ALL-2: `goalHint` can wait while the root contains `[data-menu]` (shelf page and Creature Book page carry it).
3. ALL-4/ALL-6: the keyboard (Story Chain now has a sentence mode with `, . ?`) and the photo helper (`shrink`, `photoBtn`, quota-safe `saveBook` in creaturelab.js) are ready to lift into core.js as `TD.nameInput` and `TD.photo` if other games want them.
4. Note for core: `TD.store.set` swallows QuotaExceededError, so a caller cannot tell a save failed. Suggest it return `true/false`.

## Suites
- Chromium `TD_ONLY=storychain,creaturelab node .dev/test-all.js …/sc-cl-suite`: ALL PASSED (log `sccl-suite-cr3.log`).
- WebKit `TD_BROWSER=webkit …`: ALL PASSED (log `sccl-suite-wk3.log`). Two earlier WebKit runs failed on timeouts while
  the machine's load average was 40 to 50 (rule book page load, rules-button click at 5 s). The same click measured
  0.8 to 1.4 s in a separate check (`sccl-rules.js`); the third run passed.
- Late change after the screenshots: a written line now comes back with its card on Take back and is cleared on Swap.
  Re-ran sccl-sc.js (no errors) and both suites after it.

## Learnings
1. For flip cards, DOM order plus `visibility: hidden` on the face of a face-down card makes them right in every engine;
   DOM order alone would show a face-down card's face where backface-visibility is ignored.
2. `TD.store.set` hides a full localStorage. Anything that stores photos must write with its own try/catch and evict
   by photo age (store a photo time; entry order is not photo order once photos are added later).
3. Playwright can drive the real camera button: `Promise.all([page.waitForEvent('filechooser'), button.tap()])` then
   `fc.setFiles({ buffer: await page.screenshot() })`.

---

# Appendix: describedraw-secretcodes

# R6 fix · S6b fork: Describe and Draw + Secret Codes

Files edited: `games/describedraw.js`, `games/secretcodes.js` only. No shared files, no build, no commit.
Test scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/ddscd/` (`dd.js`, `dd-land.js`, `scd.js`, `scd2.js`, `old.js`; `lib.js` copied from the review).
Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/ddscd/shots/` (written as `shots/<file>` below; `p` = 820×1180 Chromium, `pw` = 820×1180 WebKit, `l` = 1180×820, `ph` = 390×844, `pr` = reduced motion).

## Observation table

| id | Status | Proof |
|---|---|---|
| DD-1 end card pictures | Fixed. End card lists each round with a 120 px `picSvg` thumbnail (84 px on the phone), the first drawing photo if any, describer name in their colour, ticks. | `shots/dd-p-12b-endcard.png` |
| DD-2 picture box + photo | Fixed. Make your own pictures go to `describedraw:box` (`{key, pic, n, by, color, title, date, photos}`, last 30) when the round is ticked. Name: 3 ideas (“Shakti’s picture”, “The Red Circle”, a fun one) + “✏️ Spell our own name” on a local copy of the Creature Lab keyboard; first idea saved by default. Home card “📦 Picture box” → grid → big view (picture + photos side by side, numbers show build order, two-tap “Take it out”). Builder: on an empty grid, “📦 Use one from the box” (same grid size, private); an unchanged reused picture is not stored twice. Reveal: “📷 Photo of Appa’s drawing” (label around a file input with `capture="environment"`), downscaled to 480 px JPEG q0.7 (~8 KB for a test photo), shown beside the secret picture, then on the summary, the end card and the box entry. Quota: every write of the box goes through `trySet`; on failure the oldest photos are dropped first, photos kept on the newest 12 entries only; the game save drops photos if the store is full, and the reveal says “The iPad is full, so the photo was not kept.” | `dd.js` log: `box [['Boat',4,'Shakti',3,1]]`, `box after reuse 1`; `shots/dd-p-07-reveal-photo.png`, `dd-p-09-summary.png`, `dd-p-11-picker.png`, `dd-p-14-box.png`, `dd-p-15-show.png` |
| DD-3 grid size in public | Fixed. Ready screen: “Shakti: pick the grid size, then pass.” 3×3 / 4×4 segmented control, then “Appa: get paper and a pencil. Draw a 4×4 grid.” with a matching grid picture. Size control and the late hint removed from the builder. | `shots/dd-p-02-ready4.png`; log `chosen n 4`, builder has 16 cells |
| DD-4 builder fits | Fixed. Shapes + 🧽 eraser in one row; colour swatches (words hidden on the phone, aria-labels kept) + Big/Small in one row; Take back / Done in a sticky bottom bar. Phone: scroll 0, Done bottom at 702 of 844 (was scroll 211–233). iPad portrait 893 of 1180, landscape 712 of 820, all scroll 0. | `shots/dd-ph-04-build4.png`, `dd-p-04-build4.png` |
| DD-5 starters | Fixed. “Say it like this:” label, 1 rem dark text in quotes, no chip borders. | `shots/dd-p-05-describe.png` |
| DD-6 shapes land in order | Fixed. Summary shows the secret picture (numbered) beside any photos; shapes land one by one with `TD.fx.land` (≤ 250 ms apart, ≤ 1.8 s total). Kill switch: a view counter plus a tap counter; leaving or tapping the card shows all at once. Reduced motion: all shapes at once. | `dd-land.js`: opacities t≈60 ms `1 .95 0 0 0`, t≈250 `1 1 .96 0 0`, t≈500 all 1; reduced: all 1 at 60 ms; after-tap all 1 |
| SCD-1 wheel legible | Fixed. Wheel redrawn with outer letters 16 and inner 14 viewBox units, a red window marking the top pair, hub smaller. 300 px on the iPad (24 px and 21 px letters), `min(240px, 100vw − 148px)` on the phone (19 px and 17 px). | `shots/scd-p-10-typing.png`, `scd-pw-09-turned.png`, `scd-ph-10-typing.png`; log `wheel {size:300}` / `{size:240}` |
| SCD-2 quick one teaches making | Fixed. Steps 5–8: “Now you make one for Appa” → glowing MEET ME (other taps blocked) → “turn the wheel to 3: tap D on the inner ring, or tap ▶ twice” (step waits until key = 3) → “🔒 Lock it” → locked card shows the boxed code PHHW PH, “In a real round you pass the iPad now”. Ends before any pass cover; “Play level 1 ›”. | `shots/scd-p-04-qmake.png` … `scd-p-07-qlocked.png`; log `pass cover present? 0`, `after blocked tap step: msg` |
| SCD-3 phone break view | Fixed. iPad round drops the duplicate banner on the phone, wheel help hidden on the phone, Check/Give up row sticky at the bottom. Check bottom 836 of 844 on the iPad round (was half off). Player rounds with long messages still scroll; Check stays on screen. | `scd.js ph` log `wheel+check {checkBottom:836, inner:844}` |
| SCD-4 code book | Fixed. Every player-made message is saved when cracked or given up: `secretcodes:book` (last 40) `{id, msg, shift, sym, paper, clues, lv, by, color, crackedBy, tries, gaveUp, date}`. Home card “📜 Code book” with the newest code; list shows the coded line (letters, symbols, or blank boxes for paper level 4) and “by Shakti · cracked by Appa and Amma”; big view: code large, “👀 Read it” reveals the plain text. | `shots/scd2-p-03-book.png`, `scd-p-14-bookshow.png`, `scd-p-15-bookread.png` |
| SCD-5 key preview | Fixed. Make step shows the message as the breakers will see it: code letter (or shape on level 2) over an empty line, in the same boxed row. | `shots/scd-p-11-key.png`, `scd2-p-01-l2preview.png` |
| SCD-6 status | Fixed. Box mentioned only when none is selected; otherwise “Find the code letter on the inner ring. Tap the real letter outside it.” (shapes: “Find the shape in the key. Tap the letter for it.”; paper: “Work out the letter for the yellow box.”) | `scd.js` log `status: Find the code letter…` |
| SCD-7 | Same as SCD-2. Fixed. | as SCD-2 |
| Turning faster (coordinator) | Fixed. Tap any letter on either ring: the inner letter at that spot turns the short way to the top (key = its place in the alphabet, D = 3). ◀ ▶ kept. One tap reaches any key (was up to 13–17 taps). Deviation from the review: the review asked for “outer letter over inner A”; that makes key 3 = tap X, which a 9-year-old cannot predict. Inner-to-top makes key N = the Nth letter, so the guide can say “tap D”. | log `wheel after one tap 14 (want 14)`, `make key 20 -> 25` |
| ALL-1 / ALL-2 hooks | Done in game files: `data-quick` on both Try buttons; `data-menu` on DD level card, picture box and big view, SCD level list, code book and big view. Needs the shared change below to take effect. | DOM |
| TD.made shape | Done: `made()` on both registered objects + `<id>:showMade` opening. | `dd.js` / `scd.js` logs `made()`, `showMade opened: Boat`, `showMade: A message from Shakti` |
| WebKit flip cards | Not applicable: neither game has a `backface-visibility` card (grep). SCD’s letter decode uses `rotationX` without hidden backfaces. | grep |
| COORD-icon | Done: Secret Codes icon 🕵️ → 🔐 as asked. Note: Code Breaker (`games/codebreaker.js:33`) already uses 🔐, so these two tiles now share an icon. Suggest 🗝️ or 📜 for Secret Codes if unique icons matter. | `secretcodes.js:155` |

Counts: 13 review items fixed (DD-1…6, SCD-1…7), 0 skipped; plus the coordinator’s wheel-speed item, data hooks, `made()` and the icon. Shared changes needed: 3 (below).

## Before → after scores
(First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking; Feels like hers)
- Describe and Draw: 8/8/6/8/8/8/9, hers 3 → 8/9/8/8/9/8/9, hers 8. Picture box, naming, photo beside the picture, ordered landing, public grid size. Still weak: the summary scrolls 67–73 px on phone and landscape when the naming row and photo are there; photo is one per drawer per round.
- Secret Codes: 8/7/7/8/6/8/8, hers 3 → 9/8/8/8/8/8/8, hers 7. Quick one now covers making; one-tap wheel; code book. Still weak: on the phone a player round with a long message scrolls (Check stays visible, sticky); code book has no “send it again” round.

## Shared-change requests (coordinator)
1. ALL-1 (core.js `TD.offerGuide`): if `document.querySelector('main [data-quick]')` exists, skip the card, add a one-time glow class to that button and mark the guide offered. Both games already carry `data-quick`.
2. ALL-2 (app.js `goalHint`): wait while the root contains `[data-menu]`. Both games mark menus, shelves and big views.
3. TD.made (app home): call `TD.games.filter(g => g.made).flatMap(g => g.made().map(x => ({...x, game: g.id})))`, sort by `date` desc. Item: `{ key: string (unique in game), title, by (maker name), date (ms), svg (self-contained SVG markup string, viewBox set, no ids), img? (data:image/jpeg URL) }`. To open one: `TD.store.set(g.id + ':showMade', key); location.hash = '#/g/' + g.id;` the game shows that item’s big view on mount and deletes the key.
   - describedraw: picture box entries; `svg` = the picture on a faint grid; `img` = first drawing photo.
   - secretcodes: code book entries; `title` = the plain message (already cracked), `svg` = the coded line as boxed letters/symbols.
4. ALL-4/ALL-6 candidates: Describe and Draw now holds a third copy of the Story Chain/Creature Lab name keyboard and a local `shrinkPhoto` + quota-safe `putBox`; both could move to `TD.nameInput` / `TD.photo` in core.js.

## Suite
- Chromium: `TD_ONLY=describedraw,secretcodes node .dev/test-all.js …/dd-scd-suite` → ALL PASSED.
- WebKit: `TD_BROWSER=webkit …/dd-scd-suite-wk` → ALL PASSED (offline reload step runs in Chromium only, as noted by the suite). Chromium re-run after the icon change → ALL PASSED. One earlier WebKit attempt timed out on page load while several other forks' suites were running; the retry passed.

## Other tests run
All three sizes, reduced motion and WebKit iPad portrait for both games; real taps (touchscreen taps on wheel angles); resume (DD reload mid-describe → pass cover → no secret in `main`; SCD reload); Take back and the eraser in the builder; SCD delete key; give up; levels 2, 3 and 4 into the code book; R5-shaped saves for both games load (`old.js`). Zero page errors in every run.

## Learnings
- A tap-to-turn wheel should map a tap to “that letter goes to the top”, so the key number equals the letter’s place; the rule can then be taught as one sentence (“key 3: tap D”).
- When photos enter localStorage, write through a helper that reports failure (TD.store.set swallows it) and has a planned eviction order: oldest photos first, entries kept.
- A flex row that holds an image needs `min-width: 0` on the grid track and items (`minmax(0, 1fr)`), or a 480 px photo pushes a phone layout sideways.

---

# Appendix: turtlecode-mirrorart

# R6 fix · S6b fork: Turtle Code and Mirror Art

Files edited: `games/turtlecode.js`, `games/mirrorart.js` only. No shared files touched. Neither game has a flip card
(no `backface-visibility`), so the WebKit flip-card change does not apply here.

Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/tc-fix.js`, `ma-fix.js`, `ma-half.js`, plus the
review flows re-run as `tc-old.js` and `ma-old.js`. Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/shots/`
(`tc-<size>-*`, `ma-<size>-*`; sizes p = 820×1180, l = 1180×820, ph = 390×844, wk = WebKit 820×1180, rm = reduced motion).

## Observation table

| Id | Status | What changed | Proof |
|---|---|---|---|
| TC-1 credit | Fixed | Make your own has its own maker (`S.maker`, a name). The head chip is a button, "🎨 Shakti ⇄", in her colour; a tap passes it to the next player. The save box has "Made by" chips (default: the chip's person). Puzzle coder rotation no longer decides who made a drawing. | tc-fix: "after 1 tap 🎨 Appa ⇄", 3 taps back to Shakti; gallery entry `Big/Shakti`. `shots/tc-p-06-rep.png`, `tc-p-09-typed.png` |
| TC-2 save box | Fixed | Overlay (no page scroll). First name idea comes from her idea ("🧱 A wall of bricks" → "Wall of bricks"; "Changing X" → X; "first letter of your name" → "Letter S"), then "Shakti's Maze", then one more. "✏️ Spell our own name" opens the on-screen keyboard (copied locally from Creature Lab). Explicit "💾 Save “name”". | Overlay content fits with 0 inner scroll at all sizes, typing too (ph: top 136, bottom 708 of 844). `tc-p-09-typed.png`, `tc-ph-09-typed.png` |
| TC-3 Tilt labels | Fixed | Palette tiles read "Tilt left" / "Tilt right"; strip tiles keep "Tilt" + arrow. Rules list updated. | palette words printed by tc-fix; `tc-p-06-rep.png` |
| TC-4 Repeat count | Fixed | A new Repeat is selected at once, so "− 2 times +" shows; tiles tapped next still go inside it. First time ever: "New Repeat: 2 times. Tap − or + to change it. Later, tap the Repeat tile to change how many times." (`S.repTip`). Rules text updated. | tc-fix "rep" and "rep+" (2× → 3×); `tc-p-06-rep.png` |
| TC-5 gallery thumbs | Fixed | New `galleryPic`: no grid, strokes about 2.5× (scaled to the crop), viewBox cropped to the drawing plus 1 square, cards from 180 px. | `tc-p-10-gallery.png` |
| TC-6 large view (Delight) | Fixed | Tap a gallery picture: full-screen view with name, maker, tiles and date; the turtle redraws it at Calm speed (≤ ~10 s, kill switch on close); "▶ Watch it again", "🎯 Copy it", "Close". Reduced motion draws it at once. | `tc-p-04-big-mid.png` (mid-replay), `tc-p-05-big.png`; rm run: 11 lines drawn at once |
| TC-7 / cross TC-2 quick one | Fixed | Step 6 of 6: "It matches. Keep it: tap Save it to the gallery." (glowing "💾 Save it to the gallery"). Saves "My first corner" by the current player (once, no duplicates). Ends with two buttons: "Starter puzzles ›" and "🎨 Make your own". | tc-fix "glow on save? 1", gallery gains `My first corner/Shakti`; `tc-p-02-qdone.png`, `tc-ph-02-qdone.png` |
| MA-1 Open | Fixed | `openDesign` sets `sym` from the design (`symOf`: star if it also folds on both diagonals, else vh, v, h, none) and `col` = most used colour; keeps maker and name for re-saving. A design with no mirror line opens with "No mirror" offered. | Old left–right design reopens as `sym v`, one tap adds 2 squares (not 8); `ma-p-08-opened.png`, `ma-l-08-opened.png` |
| MA-2 gallery | Fixed | 3 columns on the iPad (2 on the phone); tap a picture for a full-screen view with name, maker and date. | gal cols 3 × 255 px (p), 3 × 308 px (l), 2 × 175 px (ph); `ma-p-05-gallery.png`, `ma-p-06-big.png` |
| MA-3 wall (Delight) | Fixed | "🧱 See it as a wall": the tile repeated 4×4 with one SVG `<pattern>`, static; "🖼️ See one tile" goes back. | `ma-p-07-wall.png` |
| MA-4 naming | Fixed | Save overlay: Made by chips, three name ideas (her opened design's own name first), "✏️ Spell our own name" keyboard, and an explicit "💾 Save “name”". Tapping a name no longer saves at once. | `ma-p-04-typed.png`, `ma-ph-04-typed.png`; fits with 0 inner scroll at all sizes |
| MA-5 drag painting | Fixed | Mirror pen, Make your own and Finish my half: pointerdown/move paints each new square in place (mirrored), one history entry per stroke, first square decides paint or clear, the click after a drag is ignored, `touch-action: none` only on these boards. A plain tap keeps its landing motion. Pattern puzzles and Take turns stay tap-only because each tap is counted or scored. | Chromium CDP touch drag +32 squares, erase drag −32, Take back restores one stroke; mouse drag in Chromium and WebKit; half mode: drag across the line fills only the artist's half (`44440000`), Take back, tap, resume all right |
| MA-6 maker banner | Fixed | Make your own banner is a button: "🎨 Shakti’s tile ⇄" in her colour; tap cycles names. Save defaults to it. Mirror pen stays shared (everyone adds squares). | `ma-p-02-drawn.png`, banner cycles Shakti → Appa → … → Shakti |
| ALL-1 offer card | Needs shared change | Added `data-quick` to both "Try a quick one" buttons. | `[data-quick]` count 1 in each game |
| ALL-2 goal card on menus | Needs shared change | Added `data-menu` to Turtle Code's level list, level view and gallery card, and Mirror Art's ways-to-play card and gallery header. | `[data-menu]` count printed by both scripts |
| ALL-3 Made on the train | Needs shared change (game side done) | `made()` on both registered games; `<id>:showMade` opens the large view on mount. | made() output and "showMade opened Kite / Garden Gate" |
| ALL-4 one naming control | Needs shared change | Both games now use the on-screen keyboard (local copies). | as TC-2, MA-4 |
| ALL-5 one Made-by control | Needs shared change | Both games use the same chip pattern (player colour fills the chosen chip). | as TC-1, MA-4 |

Counts: 13 per-game observations plus the TC quick-one cross item: all fixed (3 of them Delight ideas). 0 skipped.
5 cross-app items need a shared change; the game-side hooks for them are in place.

## Scores (First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking · Feels like hers)

| Game | Before | After |
|---|---|---|
| Turtle Code | 9 / 7 / 8 / 7 / 8 / 7 / 9 · 5 | 9 / 8 / 9 / 8 / 9 / 8 / 9 · 8 |
| Mirror Art | 9 / 8 / 8 / 8 / 9 / 8 / 8 · 6 | 9 / 9 / 9 / 8 / 9 / 9 / 8 · 8 |

Still weak: Turtle Code on the phone scrolls 70–90 px while a tile is selected (the action bar wraps to two rows; this
was already so for any selected tile). Its default maker is still the current coder, as asked; the chip makes that
visible and one tap changes it. Mirror Art's make screen on the phone scrolls 11 px.

## Shared-change requests (exact)

1. **core.js `TD.offerGuide(id, run, label)`**: at the start, `const q = document.querySelector('main [data-quick]');
   if (q) { q.classList.add('glow'); TD.store.set('guide:' + id, true); return; }` (or mark it offered without
   setting the guide as seen, whichever core uses). Both games already carry `data-quick`.
2. **app.js `goalHint(g, root)`**: wait (or skip) while `root.querySelector('[data-menu]')` exists; re-check on the
   next screen change.
3. **TD.made** (cross-game shelf): no registration call is needed. List with
   `TD.games.filter((g) => g.made).flatMap((g) => g.made().map((x) => Object.assign({ game: g.id, icon: g.icon }, x)))`,
   newest first by `date`. Item shape: `{ key: string, title: string, by: string, date?: ms, svg?: string (self-contained
   SVG with xmlns, no ids), img?: data URL }`. Open one with
   `TD.store.set(g.id + ':showMade', key); location.hash = '#/g/' + g.id;` The game removes the key on mount and opens
   its large view (Turtle Code: replay view; Mirror Art: big view with "See it as a wall").
4. **core.js `TD.keyboard(initial, max, onChange)`** plus `.kb`, `.kb-out`, `.kb-row` styles in style.css, with a
   variant for dark overlays (`.celebrate .kb-row button { background:#fff; color:var(--ink) }`). There are now four
   identical copies (storychain, creaturelab, turtlecode, mirrorart).
5. **core.js `TD.madeBy(players, defaultName, onPick)`**: chips whose chosen one is filled with the player colour.
   Turtle Code (`.tc-chip`) and Mirror Art (`.ma-chip.who`) use the same look already.

## TD.made items from these games

- Turtle Code: one per `turtlecode:gallery` entry, newest first. `key` = the entry id (base-36 time), `title`, `by`,
  `date` = `t` (new) or the id read as base 36 (old saves), `svg` = bold cropped drawing, about 0.6 to 1.5 KB.
- Mirror Art: one per `mirrorart:gallery` entry (already newest first). `key` = id (ms), `title`, `by`, `date` = `t` or
  the id (old saves used `Date.now()` as id), `svg` = the tile thumbnail, 5 to 18 KB for 8×8 to 12×12.

## Saves

- Old Turtle Code gallery entries (no `t`, string date) load, show, replay and appear in `made()` with a date.
- Old Mirror Art gallery entries (no `t`) load, open with their own symmetry and appear in `made()`.
- New fields only: Turtle Code `S.maker`, `S.repTip`, entry `t`; Mirror Art `S.maker`, `S.from`, entry `t`.

## Tests

- tc-fix at 820×1180, 1180×820, 390×844, WebKit 820×1180 and reduced motion: quick one to the end with the save step,
  gallery large view, maker chip, Repeat control, Tilt words, save overlay with typed name, made(), showMade. 0 errors.
- ma-fix at the same five: make screen, maker banner, taps, mouse drag, real touch drags (Chromium CDP), erase stroke,
  Take back, save overlay with typed name, gallery columns, big view, wall, Open symmetry, made(), showMade. 0 errors.
- ma-half (Chromium and WebKit): Finish my half drag stays in the artist's half, Take back, tap, resume after reload
  (the reload step times out in Playwright WebKit, a known harness limit; it passes in Chromium).
- Review flows re-run (`tc-old.js`, `ma-old.js`): quick ones, Starter puzzle with two guessers, wrong run, swap, match,
  coder rotation, Make your own, Mirror Art quick one. 0 errors.
- Suite `TD_ONLY=turtlecode,mirrorart`: Chromium **ALL PASSED**; WebKit **ALL PASSED** (offline reload is
  Chromium-only, as before). The machine ran at load average about 38 on 4 cores while other forks tested, and WebKit
  page loads took 25 to 41 s, so the 30 s `goto` limit failed twice on `#/manual`. The passing WebKit run used a
  preload that only raises Playwright's timeouts (`tcma-slowload.js`, run with `node -r`); test logic is unchanged.
  Log: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/tcma-suite-wk.log`.

## Learnings

1. Drag painting on a board that repaints on every tap: during the stroke repaint single squares in place (one
   `<g data-i>` each), commit once on pointerup with one history entry, and ignore the click that follows. Keep plain
   taps on the click path so their landing motion still plays. Set `touch-action: none` only on drawable boards.
2. Overlays appended to `document.body` escape `.game-<id>` CSS. Scope their styles by the overlay's own class and
   remove them on unmount.
3. Old saves often hold a timestamp already (`Date.now()` ids, or base-36 `Date.now()` ids): read dates from them
   instead of migrating.

---

# Appendix: tinytown-treasureisland

# R6 fix · S6b fork: Tiny Town and Treasure Island

Files edited: `games/tinytown.js`, `games/treasureisland.js` only. No shared files, no build, no commit.
Scripts: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/tt-fix.js`, `ti-fix.js`, `ttti-old.js` (old saves).
Shots: `/tmp/claude-0/s/296458626550/scratchpad/rounds/R6/S6b-fix/shots/` (`tt-<size>-*`, `ti-<size>-*`; sizes p = 820×1180,
l = 1180×820, ph = 390×844, wk = WebKit 820×1180, wkl = WebKit 1180×820, r = reduced motion 820×1180).

## Observation table

| Id | Status | What changed | Proof |
|---|---|---|---|
| TT-1 [Confusing] trivial card | Fixed | `trivialCards()` finds cards about kinds the tray and pins lack (also "only one house" for "No two houses…", "only one road" for "roads join"). Check gives "Card 2 is true already: there are no wells or roads. Add one to the tray, or pick another card." with "3. Pieces ›" / "2. Cards ›"; no "Give it to the others". Step 2 and step 3 also flag the card live. | `tt-p-05-trivial.png`, `tt-p-04-cards.png`; log "give buttons 0" in all runs |
| TT-2 [Confusing] quick one teaches making | Fixed | Step 7 of 7: "Your town is done. Now make a card for Appa. Tap “No two houses side by side”." (glowing card). It goes into the Make your own draft (opens at step 2 with it). End: "▶ Starter puzzles" and "📐 Make your own". | `tt-p-01-qcard.png`, `tt-p-02-qend.png`, draft JSON in log |
| TT-3 [Polish] Our puzzles list | Fixed | New "🗂️ Our puzzles and towns" screen (card on home, button in the maker): picture cards with the solved town (`S.mine[i].solved`) or the empty map with pins, rule-card icons, Play, 🗑. Tap a picture for a full-screen view. | `tt-p-12-gallery.png`, `tt-p-13-big.png` |
| TT-4 [Polish] maker scroll on iPad | Fixed | Step-by-step maker: 1 Map, 2 Cards, 3 Pieces, 4 Pins, 5 Check, with a tappable step bar, Back/Next and "Step N of 5". Native `<select>` menus replaced by chip rows with piece pictures. Scroll 0 at every step on 820×1180 (Chromium, WebKit, reduced) and 1180×820 (32 px only on step 2 with a second card added). | log "step 1..5 scroll 0" in `tt-p`, `tt-wk`, `tt-r` |
| TT-5 [Polish] solved tiles | Fixed | `S.solved[id] = { grid }`; solved tiles show a 60 px picture of her town. Old `true` values still count as solved and show the tray. | `tt-p-10-levels.png`; `ttti-old.js`: "levels 2 0" with old saves |
| TT-6 [Delight] town album | Fixed | "📸 Keep this town" on every finished puzzle: big preview, 3 name ideas from the pieces ("School Square", "Shakti’s Street") plus "✏️ Spell our own name" on the on-screen keyboard (copied from Story Chain), "Built by" in seat order. Album (last 30) in the gallery with a full-screen view. | `tt-p-08-keep.png`, `tt-p-09-typed.png`, `tt-p-13-big.png` |
| TT consistency note (`<select>`) | Fixed | Chips everywhere in the maker. | `tt-p-04-cards.png` |
| TI-1 [Polish] found text | Fixed | "Found on dig 3. Appa adds 3." for one digger; "… and … each add k" for two. | `ti-p-05-found.png` |
| TI-2 [Confusing] scorebar | Fixed | Scores count finished rounds only: "⛏️ –" before a player's first digging round is over; the Pirate's tile says "🏴‍☠️ Pirate" (just 🏴‍☠️ where tiles are narrow: phone and landscape panel), plus "· ⛏️ 3" once they have a score. | log "Shakti 🏴‍☠️ Pirate · Appa ⛏️ –" (dig), "🏴‍☠️ Pirate · ⛏️ 3" (round 2) |
| TI-3 [Delight] show how the clues lead here | Fixed | On the found screen (button on the clue list) and in the map log's large view: one tap per clue; squares that still fit fade in, walking clues number their steps, the status counts the squares ("Only B4 fits all 3 clues. That is the treasure."). Tap-driven, so no timer chain; reduced motion shows each step at once; a tap settles running tweens. | `ti-p-06-rep1.png`, `ti-p-07-rep3.png`, `ti-wk-11-bigrep.png` |
| TI-4 [Delight] map log | Fixed | Every found treasure is kept in `treasureisland:log` (last 20, about 390 bytes each): island as one letter per square (the generator uses Math.random for rivers, so a seed alone cannot rebuild it), treasure, clues, digs, Pirate, finder, date. Home card "🗺️ Our treasure maps" with the 3 newest; grid view; full-screen view with clues and replay; "🏷️ Name it" with island name + 2 ideas + "✏️ Spell our own name"; 🗑 with "Sure?". | `ti-p-08-home.png`, `ti-p-09-log.png`, `ti-p-10-big.png`, `ti-p-12-name.png` |
| TI-5 [Polish] Pirate builder on iPad | Fixed | While writing clues: map capped at `min(92vw, 36vh, 480px)` in portrait, and the "Squares that fit / 🔒 Hide it" row is sticky at the bottom. Hide it sits at y 1124–1172 of 1180 with the editor open (page still scrolls 81 px for the editor; the button is always on screen). | `ti-p-13-builder.png`, log "hide-it box [1124,1172,1180]" (Chromium, WebKit, reduced) |
| TI-6 [Polish] landscape map | Fixed | Landscape ≥900 px: map `min(100vh - 110px, 58vw, 760px)`, about 700 px tall on 1180×820 (was 510). | `ti-l-13-builder.png`, `ti-wkl-07-rep3.png` |
| TI-7 = TI-2 cross-slice quick one | Fixed | Steps 5–7 of 7: "Now you be the Pirate: tap a land square to hide it" (sea/lagoon taps explained), the iPad writes 3 clues with glowing 🔄 Swap buttons, a swap ends with "That is how a Pirate starts: hide it, then check the clues. Your go." and "Play Starter ›". | `ti-p-01-qfound.png`, `ti-p-02-qhide.png`, `ti-p-03-qend.png` |
| ALL-1 support | Done (game side) | `data-quick` on both Try buttons. Core change still needed (see below). | log "data-quick 1" |
| ALL-2 support | Done (game side) | `data-menu` on Tiny Town level list, maker and gallery headers, and the Treasure Island map log. | code |
| ALL-3 support | Done (game side) | `made()` on both registered games, plus `<id>:showMade` opening. | log `made [...]`, "showMade overlay 1" |
| WebKit flip cards | n/a | Neither game has a flip card. | |

Counts: 13 review items fixed (TT-1..6, TI-1..7), 0 skipped; game-side hooks for ALL-1/2/3 added; the core parts need the coordinator.

## Scores (before → after)
Lens order: First 30 s / Intuitive / Delight / Table / Visual / Consistency / Thinking, then Feels like hers.
- Tiny Town: 9/8/7/8/8/7/9 → 9/9/8/8/9/8/9. Feels like hers 4 → 8 (solved towns as pictures, named album, puzzles with pictures and credit).
- Treasure Island: 9/8/8/8/9/8/8 → 9/9/9/8/9/8/9. Feels like hers 3 → 8 (every map kept with her clues, nameable, the replay shows her clues working).

## Tests
- Real taps in touch contexts, full flows: quick one to the end, Make your own all five steps, trivial card blocked, a real puzzle handed over, Starter 1 solved by taps with Take back mid-way, album keep with typed name, gallery, large view, `made()`, `showMade`; Treasure Island quick one with sea tap and swap, a 2-player Starter game across two Pirates with resume on the found screen (reload, Continue), replay, map log, naming, Pirate-level builder.
- Sizes: 820×1180, 1180×820, 390×844 in Chromium; 820×1180 and 1180×820 in WebKit; reduced motion at 820×1180. No page errors in any run.
- Hidden info: at both pass covers `main .ti-chest` is absent (log "cover1/cover2 secret? false").
- Old saves (`ttti-old.js`): `solved: {a1: true}`, mine without `byName`/`date`, make draft without `step` all load; level list counts them solved.
- Suite: `TD_ONLY=tinytown,treasureisland node .dev/test-all.js` → ALL PASSED (Chromium, run twice); `TD_BROWSER=webkit` → ALL PASSED.
- Remaining scroll: phone maker step 2 (378 px) and step 4 (96 px); phone found screen 4 px; 1180×820 quick-one card step 12 px. iPad portrait is 0 everywhere except the Pirate builder (sticky Hide it).

## made() items (for `TD.made`)
`game.made()` returns newest first, read from TD.store, no mount needed:
`{ key, title, by, date, svg }` (no `img` in these games). `svg` is self-contained markup, `width`/`height` 160, no shared ids
(Treasure Island renames its sea gradient per item).
- Tiny Town: `key: 'puzzle:<id>'` (own puzzles; `by` = maker, `date` from the id or saved date; picture = solved town or pins map)
  and `key: 'album:<id>'` (kept towns; `by` = "Shakti, Appa and Amma", the players who placed pieces).
- Treasure Island: `key: '<log id>'`, `title` = her name for it or the island name, `by` = the Pirate, picture = island with dig
  holes and the chest.
- Opening: `TD.store.set('<id>:showMade', key)` then `location.hash = '#/g/<id>'`. The game deletes the key on mount and opens
  the gallery/log with that item full screen.

## Shared changes for the coordinator
1. ALL-1 (core.js `TD.offerGuide`): if `document.querySelector('main [data-quick]')` exists, skip the offer card, add a one-time
   `.glow` to that button and mark the guide offered. Both games now carry `data-quick`.
2. ALL-2 (app.js `goalHint`): wait while the root contains `[data-menu]`. Tiny Town's level list, maker and gallery, and the
   Treasure Island map log, carry it.
3. ALL-3: `TD.made` shelf reading `TD.get(id).made()` as above.
4. ALL-4: a shared `TD.nameInput({ ideas, max, onChange })`. Both games now carry a local copy of the Story Chain keyboard
   (`namePicker` + `keyboard`); swap them for the shared one when it exists.

## Learnings
- A puzzle maker needs a "can this card ever be false?" check before the solver: a card about pieces the town lacks passes
  every search and teaches nothing. Count the kinds each card talks about against tray plus pins.
- Generated maps that use `Math.random` anywhere are not reproducible from their seed. To keep a made thing, store a compact
  picture of it (one letter per square: ~64 bytes) rather than the seed.
- Playwright WebKit can finish a win animation seconds later than Chromium; wait for the overlay itself (`waitForSelector`)
  instead of a fixed pause before tapping buttons under it.
