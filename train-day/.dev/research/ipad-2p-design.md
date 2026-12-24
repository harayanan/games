# Design patterns from two-player tablet games, for Train Day

Scope: the parent's reference app (an offline two-player collection from 720 Media; Play Store 4.7 from 51K reviews, 10M+ installs; iPad App Store 4.7 from 809 ratings, rated 4+), then sea-battle apps, board-game ports, kids' chess, mancala and dots-and-boxes apps, and onboarding research. Evidence for the reference app: its Play and App Store descriptions, 17 store screenshots I looked at, the version notes, about 260 Play reviews, and still frames from one YouTube video of its sea-battle game. That video's title and art match the app's sea-battle icon, but I could not confirm it shows this app. Points marked (inferred) are my own reasoning, not something a source states.

## 0. The reference app

What it does well, and how each pattern maps to Train Day:

1. **Open, tap a picture, play.** There is no sign-in and no setup, and the listing promises "games start quickly". The home screen is a grid of rounded square picture tiles with almost no text. *Train Day:* make the game picker a grid of large picture tiles with a short name under each, so one tap starts a game. Put player names and the starting player on one screen, filled in from last time.
2. **A short hint instead of a tutorial.** The listing says "you do not need long tutorials: choose a game, read a short hint and start playing". In one game a single word ("TAP") fills the play area at the start of a round. *Train Day:* open every game with a one-line goal overlay that disappears on the first touch (template in B).
3. **One colour per side, used everywhere.** Red and blue mark the health bars, the board corners, the fleet strips and even the home icon, which is split red and blue. *Train Day:* give Shakti, Appa and Amma one colour each and keep it the same in all 46 games: turn banners, pieces, scores and pass covers.
4. **A running win tally between rounds.** Tic-tac-toe shows a card for each player with their symbol and "1 win", and highlights the winning line in yellow. *Train Day:* keep a tally for each pair of players that carries across rounds, and make "Play again" keep the tally.
5. **The board faces both players.** The chess board prints its file letters and rank numbers on both edges, the far set rotated 180°. In the split-screen games each half faces its own player. *Train Day:* in face-to-face games, mirror the labels and the turn banner for the far player.
6. **Big controls at each player's own edge, the same small chrome in every game.** One fighting game has four large buttons per player along that player's edge. Every game has round Back, Sound and Pause buttons in its corners. *Train Day:* put the same three corner buttons in every game, and put each player's action button (Done, Fire, Roll) on that player's edge.
7. **Show what can move.** In the race-board game, dashed rings mark the pieces that can move this turn. *Train Day:* ring the pieces that can move, and dot the squares they can reach.
8. **The sea-battle game (from the video frames).** Portrait split screen: blue's grid on the top half, red's on the bottom. A centre strip shows both fleets as silhouettes, and a sunk ship turns dark in it. Misses are drawn as X, a sunk ship is revealed in dark grey, and the half that is not firing is dimmed. A crosshair marks the aimed cell, a large cannon fires from the shooter's side, and a counter in each corner shows shots taken. *Train Day:* see C.

What reviewers complain about (avoid all of these):
- **Ads.** This is the main complaint: "an ad every two minutes", "ads pop up after every move in checkers", ads for adult apps.
- **No instructions.** "Provide [a] guide for how to play", "you said instructions! no any instruction in the game", "I didn't know the controls". The one-line hint is not enough for strategy games, so Train Day needs a How to play screen behind every game.
- **A bot that is too strong, with no difficulty setting.** "Robot is too smart", "no options whether you want hard or easy".
- **Fixed timers.** "Games have a timer that you cannot change."
- **One rule variant only.** One reviewer said dominoes allows play on two sides only, against their house rules. Offer house-rule toggles where families differ.
- **Bugs that cost a result.** A sunk ship was not detected, so no point was given, and some games crashed just before the end.
- **Unfair input.** "Player 2 moves when I tap a button first." Each player's buttons must respond only to that player.
- **"Offline" that needs downloads first.** Train Day must work fully with no network.

What reviewers praise: no Wi-Fi needed, road trips, the number of games, siblings and family playing together, one reviewer's note that "we can win together", and a bot for solo play.

## A. UI and interaction patterns

1. **Each player's controls and text face that player.** Reference app (mirrored labels, split halves); a face-to-face collection puts Red at the bottom and Blue at the top, "every screen faces the right way".
2. **Colour carries ownership.** Reference app; a split-screen collection made its red and blue scoreboards the same in every game.
3. **The current player's name and colour stay on screen.** A pass-and-play party game keeps the current team's name at the top of every screen.
4. **A pass screen hides everything, names who gets the device, and waits for that player's Ready tap.** Pass-and-play party game: "Pass the device to Team 2", no board shown.
5. **Prevent illegal moves; show legal ones.** Reference app (rings); board-game port reviewers praised that it "stops you from making illegal moves". Children find errors more frustrating than adults do (NN/g).
6. **Hints and difficulty set separately for each player.** One chess app gives each player a different level of help; the reference app was criticised for having no easy mode. Let parents turn hints off for themselves.
7. **Undo, named "Take back".** In NN/g tests every child used an eraser and none used undo.
8. **Large feedback for every action, then a short pause.** Reference sea battle (cannon, smoke); "children expect feedback on every single action" (Smashing). Keep animations short: slow animations that held up the next move were a complaint in a kids' chess review.
9. **The end screen says why the game was won.** Reference app (highlighted winning line, win tally). One review of a board-game port said players could lose "without knowing why".
10. **Large touch targets, a still board, nothing important on the bottom edge.** Targets of about 75 px or more (Smashing).

## B. Explaining rules to a 9-year-old

1. **Goal first, in one line, shown at the start of every game.** Reference app's short hint; NN/g found 6-year-olds understood quickly when shown the goal, where they were now, and the steps.
2. **Also give a How to play page, one tap away, during play.** The reference app's reviews show that a hint alone leaves players stuck. Apple: give a reference section that players can reopen.
3. **Teach by doing.** In one puzzle game's mobile tests "almost no young players" read the text tutorial. A board-game port "takes you by the hand for the first few placements".
4. **One rule at a time, at the moment it first applies.** GDevelop; Apple (Clash Royale splits teaching into five short tutorials).
5. **Ask "Show me how?" with Yes and Skip.** Carcassonne's digital version (Apple).
6. **Pair every number with an icon** ("2 ⛵ left"). A 7-year-old could not tell what a bare "2" meant (NN/g).
7. **Use words a child says aloud:** "Go", "Your turn", "Pass to Amma".

**Template: start-of-game hint (disappears on first touch)**
`[picture of a win]  Sink all 4 of Appa's boats first.`

**Template: How to play (one screen, no scrolling)**
```
GOAL: <one sentence, 12 words or fewer, with a picture of a win>
ON YOUR TURN:  1. <verb-first step + icon>  2. <...>  3. <...>  (4 at most)
YOU WIN WHEN: <the goal as an end state, with a picture>
[House rules ▸]  1-3 toggles, one line each
[Show me]  [Play]
```

**Template: first-game guided turn**
1. Dim the board except one glowing target: "Tap the glowing square." Accept only that tap.
2. Play the result with full feedback, plus one line: "Splash. Nothing there."
3. Explain the next rule the first time it happens ("Hit! Shoot again.").
4. After 2-3 guided actions: "Your go. Pick any square." Then remove the guide.
5. Show Skip throughout. Record each game's guide as seen, and offer it again from How to play.

## C. Sea Battle recommendations

Train Day now has: a grid of about 10×10, 4 boats, tap-to-place with Turn and Random, a shared firing screen, your own boats behind Peek, and pass covers between hiders.

1. **Add the reference app's centre fleet strip.** Show both fleets as silhouettes in each player's colour. Fill in a boat's cells as they are hit, and turn the boat dark when it sinks. This shows the goal and the progress without any words.
2. **Dim the side that is waiting,** and put a large "Shakti is firing" banner in her colour.
3. **A crosshair, then Fire.** The first tap aims and a second tap fires. One sea-battle app added this for its special shots. It also prevents a slip of the finger from firing, and gives the watching family a moment to call out the shot (inferred).
4. **Three distinct results, each shown, sounded and written.** Miss: an X or splash. Hit: a flame on the cell and a short shake. Sunk: reveal the whole boat in dark, cross it off in the strip, and write "Sunk: the 3-boat". Check the sunk detection carefully: it was the reference app's most specific bug report.
5. **A shot counter for each player,** as in the reference app. Show it again on the end screen, with both fleets revealed and "Play again" offered with the other player starting.
6. **Placement: tap a boat in the tray, then tap the sea, with a preview first.** Show the boat's outline before it drops, green if it fits and red if not (inferred). Tap a placed boat to turn it around the tapped cell; one app made this change so boats stop jumping. Keep the Turn button, and keep Done disabled until all 4 boats are placed.
7. **Pass cover:** name the next hider, show no grid, and continue only when the receiver taps.
8. **Peek works while held down,** so the fleet cannot be left showing while the family watches (inferred). If Peek stays a toggle, hide the fleet again after about 3 seconds.
9. **Coordinates A-J and 1-10 on the edges** so the family can call shots aloud.
10. **Keep the visual style flat and plain.** The reference app uses flat shapes on a two-colour sea; the notebook-style sea-battle app is praised for "no unnecessary flashy stuff". iPad Safari cannot vibrate, so do not rely on haptics.

## D. Things to avoid

- Ads or prompts to pay (the reference app's main complaint).
- A hint with no full rules behind it; walls of text; rules that point to a rulebook outside the app.
- One fixed difficulty, fixed timers, a single rule variant.
- Shared buttons that let one player act on the other's turn.
- Bugs that withhold a win or a point at the end of a game.
- Pass screens that show any hidden board.
- Upside-down text for the far player; feedback that is too subtle or sound-only; bare numbers.
- Animations that block the next move; a board that zooms or moves on its own.
- Saying "offline" when any part of the app needs a download first.

## Sources (read or viewed)

Reference app:
- https://play.google.com/store/apps/details?id=com.media720.games2020.two.player.offline.games (description, 7 screenshots, notes, ~260 reviews fetched from the store's review feed)
- https://apps.apple.com/us/app/id6756060767 (iPad listing, 10 iPad and 8 phone screenshots, version history)
- https://www.youtube.com/watch?v=WJ2CnAxdguc (sea-battle stills only; probable match)

Other:
- https://developer.apple.com/app-store/onboarding-for-games/
- https://www.gamedeveloper.com/game-platforms/tutorial-design-in-puzzledorf-reflections
- https://www.gamedeveloper.com/design/teaching-game-mechanics-a-hierarchy-of-learning
- https://gdevelop.io/blog/improve-game-tutorials
- https://www.nngroup.com/articles/kids-cognition/
- https://www.smashingmagazine.com/2024/02/practical-guide-design-children/
- https://www.vice.com/en/article/lords-of-waterdeep-is-a-great-board-game-adaptation-but-a-bad-teacher
- https://www.pocketgamer.com/reiner-knizias-my-city/app-army-assemble
- https://www.pocketgamer.com/ios/best-local-multiplayer-games-same-device
- https://www.commonsensemedia.org/app-reviews/kahoot-dragonbox-learn-chess
- https://www.commonsensemedia.org/app-reviews/ticket-to-ride
- https://www.commonsensemedia.org/app-reviews/battleship-0
- https://sortinghistory.com/how-to-play/pass-and-play.html
- https://apps.apple.com/py/app/2-players-1-device-tabletop/id1504000687?l=en-GB
- https://apps.apple.com/us/app/-/id6447750990
- https://apps.apple.com/app/id913173849 (notebook-style sea battle)
- https://apps.apple.com/app/id6769674866 (pivot rotation; aim-then-fire)
- https://apps.apple.com/app/id987163089
- https://apps.apple.com/app/id1019097531
- https://apps.apple.com/us/app/id1634168726 (two-player chess; per-player aids)

Not found: review articles or a written walkthrough of the reference app. Search-snippet only, not read in full: a mancala app with adjustable animation speed and undo (apps.apple.com/app/id6823556741), and a complaint about a board-game port's board zooming on its own.
