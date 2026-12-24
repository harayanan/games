## Grid Hunt (games/gridhunt.js)

| Obs | Result | Proof |
|---|---|---|
| Grid Hunt 1 (hider question in iPad mode) | Fixed. The game passes `questions` to TD.gameOver, and "Hiders: …" is dropped unless `G.mode === 'player'`. | gh.js iPad mode end cards: no Hiders question (gh4.log, gh1.log). Player mode keeps it (gh2.log). |
| Grid Hunt 2 (goal wording; card covers clue line) | Wording fixed: "Dig on the hidden treasure before anyone else. When a player hides it, hide it well, then find the other treasures in few digs." Card placement **needs a shared change** (cross-app 2). | rules `p.goal` |
| Grid Hunt 3 (compass over (9,9)–(10,10); found bag clipped) | Fixed. The compass is now small, in the bottom-left frame margin, clear of grid points and labels at all sizes. Near the top edge the found bag sits below its cross. | fix-S5-shots/me/ghrect-ipad.png, gh-phone-webkit-player-Shakti-found7.png |
| Grid Hunt 4 (handicap only in rule book) | Fixed. Setup has "Head start: Nobody / name / name"; the buttons update as names are typed. The chosen player digs twice before anyone else on every treasure they don't hide. The banner reads "Shakti: head start, dig 1 of 2"; the guide says she digs again; the end card, summary and rule book name it. Saved by name in `G.headFor`, and old saves load without it. | gh.js banners log; resume.js (resume with head start; old save without `headFor`/`log`) |
| Grid Hunt 5 (iPad portrait 45 px too tall) | Fixed. In portrait the map is `calc(100dvh - 504px)` (676 px), and the guesses list folds behind "▸ Show guesses (n)" at the end of the treasures row (the map already labels every guess). Overflow went from 193 px to 0 with 4 guesses. | ghrect.js: `scroll 0`; ghrect-ipad.png |
| Grid Hunt 6 (Delight: clues meet at treasure) | Done. On a find, every guess's diamond or circle is redrawn whatever the Diamonds setting. They land one by one, a pill reads "Every clue meets here" (larger on phones), and the clue line says it too. | gh-ipad-chromium-ipad-Shakti-found4.png |
| End-card timing | Fixed. `setTimeout(end, 2200)` races the find animation; an `ended` flag plus the game token make the card show once. | Chromium about 1.2–2.2 s; WebKit (half-speed GSAP) about 2.7–3.1 s including test polling slack |
| Tie title | "A tie: Shakti, Appa and Amma" via a local name-list join | — |

Lens (First 30 s / Intuitive / Delight / Two-sided / Visual craft / Consistency / Thinking): 8/8/7/7/7/7/9 → 8/8/8/8/8/7/9.

## Number Line (games/numberline.js)

| Obs | Result | Proof |
|---|---|---|
| Number Line 1 (negative-numbers question on Medium) | Fixed. The game passes `questions`; the negatives question is used only on Advanced. | nl-phone.log (Medium end card) |
| Number Line 2 (landscape: Next round below fold) | Fixed. On a landscape iPad the results sit in a left column with the help line. The "ways" box and Next round / Final scores sit in the right column. The tag and ruler are slightly smaller there. | nl.js land, 2 × 4 rounds: button bottom −65 to −92 px inside the viewport. One earlier run before the last trim was +15 px. |
| Number Line 3 (Delight: equal parts for fractions) | Done. For fraction and mixed numbers (at most 40 parts), dashed dividers split each whole into d parts. The parts from 0 to the number are shaded gold and appear one by one, so they can be counted. A line explains it: "3/4: split the line into 4 equal parts and count 3 from 0." Negatives count back from 0. | nl-land-chromium-skip-Advanced-reveal2.png (1/4 on −1 to 1); nlunit.js outputs |
| Number Line 4 ("≈ 166.7%" on 0–2) | Fixed. Percent forms show only on 0–1 rulers or when the number was a percent. On the 0–2 ruler fractions add "1 2/3 is 5/6 of the way along this line." | nlunit.js: `1 2/3 = 5/3 ≈ 1.667 \| 1 2/3 is 5/6 of the way along this line.` |
| Number Line 5 (marks always decimals) | Fixed. Marks use the number's form: percents as "about 71%", and fractions as "about 0.49 (near 2/4)", using the target's own bottom number. | nl.js reveal logs |
| Number Line 6 (hollow circle on tag) | Fixed. The ring is removed and the padding made even. | reveal shots |
| End card | Not applicable: `over()` calls TD.gameOver directly, with no tween before it. | — |

Lens: 8/8/7/8/8/8/8 → 8/8/8/8/8/8/9.

Tests (my two games): `TD_ONLY=gridhunt,numberline` ALL PASSED in Chromium and in WebKit. I played full games with real touch taps at iPad portrait (Chromium and WebKit), landscape and phone (Chromium and WebKit), plus reduced motion (Grid Hunt). The resume tests (resume.js) included old saves. No console errors. Neither game has Take back.

Shared changes from these two games: cross-app 2 (goal card placement), cross-app 3 (`when(settings)` for debrief, done locally here), cross-app 11 (name-list join, done locally here), cross-app 12 (`TD.headStart(names)`; Grid Hunt copies Number Line's live-name pattern).
