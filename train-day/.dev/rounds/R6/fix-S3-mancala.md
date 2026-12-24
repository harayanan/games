# R6 fix, slice S3 part M: Pallanguzhi and Oware

Files edited: `games/pallanguzhi.js`, `games/oware.js` (plus the coordinator's one-line `games/morris.js` icon change
⚪ → ⭕). Save formats unchanged; old saves load (the resume runs and the staged saves below use the old format).
Scripts: `S3-work/pz/` (`pz-pace.js` relay timing with real taps and a guess, `pz-end.js` staged end + Take back after
the end, `pz-guide.js` guided turn with a guess, `ow-agree.js` agreed end + Take back, `pz-start.js` first-start card,
`pz-cls.js` the flicker tracer). Full-game logs: `S3-work/logs/fix/`. Shots: `S3-work/shots/*-pz*.png`, `*-fix.png`.

## Shared changes made in both mancala games

- **Pacing (PZ #1, top-3 #1).** Each seed gets at least 220 ms (Slow) or 120 ms (Fast). Each pick-up pauses 450 ms
  (Slow) with the pit pulsing gold and the hand pill showing "In hand: +5" before it changes to "In hand: 5". The status
  names it: "The next pit has 5. Shakti picks them up and keeps going." Laps 1 and 2 are never sped up; laps 3+ share
  what is left of an 8 s (Slow) / 4 s (Fast) cap, never faster than 0.3 of normal. Skip and tap-the-board still end the
  turn at once. Measured (WebKit iPad, load ~40): opening relay of 5 laps, 27 seeds: ~9.7 s sowing including a 0.9 s
  guess check; every pick-up visible for 0.4–0.5 s (`pz-pace.js` log in this report's run, shot
  `pallanguzhi-pz-mid45-ipad-wk-pzp.png`). Oware gets the same per-seed minimum (single lap, same cap).
- **Tappable prediction (priority 2).** With Count first on, after the first tap any other pit is her guess: it gets a
  pencil dot (`pallanguzhi-pz-guess-ipad-wk-pzp.png`). When the first lap's last seed lands, the landing pit rings green
  and the line says "✓ Shakti counted right. The last seed is on the pencil dot." (with a chime, and "Shakti counted
  right." in the next news line), or "The last seed landed 2 pits before the pencil dot. Count again next time."
  (`pallanguzhi-pz-mid25-ipad-wk-pzp.png`). Check my count also says whether the dot is right. Nothing is stored.
  "↺ Other pit" clears the choice; tapping another of her pits twice still plays it, as before.
- **Reduced motion (priority 7).** No seeds fly; the count changes and the gold outline moves pit by pit, 200 ms each,
  with the pick-up and capture pauses kept (a plain timer, since td-fx waits are instant under reduced motion). Skip
  still ends it. Measured: `pz-pace.js … reduced=1` steps 4 → 3 → 2 → 1 at ~0.2 s, then the pick-up pause.
- **Status flicker (PZ #5, OW #3): root cause found.** `classList.toggle('wait', undefined)` flips the class instead of
  clearing it, because `own` was undefined for sowing lines. Fixed with a real boolean; the mover's line now stays
  white on their colour for the whole sow (`pz-cls.js` tracer: no more `on wait`).
- **Rings (PZ #2, OW #4).** Once a pit is picked: the tappable rings and the last-turn dashed ring hide. Pallanguzhi's
  "next pit" is now a white arrow on the middle line, not a second dashed ring. Lines name the marks ("lands in the
  white ring. The next pit (white arrow) has 5"; Oware: "White rings: the pits you capture", "gold dashed ring").
- **End of game (PZ #7, #8, OW #8, C4/C10 locally).** Take back stays after the end (near row and far row); it removes
  the end card and continues from before the last move (Oware: an agreed end is undone by itself). The far edge gets
  its own turned "Play again" and "Take back", so its row keeps its height; the end row replaces the play buttons at the
  same min-height, so the board does not move (svg top 345 → 345 px iPad, 230 → 230 px landscape). The winner's store
  gets a gold rounded outline instead of the square glow mark. One end card per game after Take back and a second win.
- **Leftover seeds (PZ #8, OW #10).** Pallanguzhi: "Kept by Appa: 6" appears over that row for 1.1 s, turned to its
  owner, then the seeds fly one pit at a time (`pallanguzhi-pze-label0-land-pze.png`). Oware: every end (agreed,
  no-feed) flies the rows one pit at a time with a line saying why.
- **Phone (PZ #6, OW #7).** Count badges are 29/27 user units on narrow screens (about 14 px on screen;
  `pallanguzhi-h-mid50-phone-fix.png`).
- **Guide (PZ #10).** The count step now targets the whole board (`until: busy`), so in landscape the bubble sits above
  the board and covers no counts (`pallanguzhi-pzg-guessed-land-pzg.png`); it teaches the guess tap.
- **C1 locally:** face to face, the "First time?" card moves to the middle of the board (`oware-pzs-start-ipad-wk-pzs.png`).
- **C7 locally:** a draw/tie card shows 🤝 (swapped after `TD.gameOver`).
- **C5/C6 locally:** Oware's resume heading is "Finish your last game?"; its toggle is "💡 Count first" like
  Pallanguzhi's. Both games say "seeds" in words, with singulars ("1 seed", "picks it up").

## Pallanguzhi: 8/6/6/8/7/6/8 → 8/8/8/8/8/8/9

| # | Sev | Status | Proof |
|---|---|---|---|
| 1 relay too fast | Confusing | Fixed | `pz-pace.js` timings; `pallanguzhi-pz-mid45-ipad-wk-pzp.png` |
| 2 ring vocabulary | Confusing | Fixed (max 3 ring kinds; arrow for next pit; marks named) | `pallanguzhi-pz-guess-ipad-wk-pzp.png` |
| 3 tappable prediction | Delight | Fixed | `pallanguzhi-pz-mid25-ipad-wk-pzp.png` |
| 4 reduced motion | Confusing | Fixed | `pz-pace.js … reduced=1` |
| 5 status flicker | Polish | Fixed (boolean toggle bug) | `pz-cls.js` |
| 6 phone size | Polish | Partly: badges ~14 px. Skipped moving Slow/Fast: the board is width-bound (740×400), so freeing rows below would not enlarge it | `pallanguzhi-h-mid50-phone-fix.png` |
| 7 far row / store glow | Polish | Fixed | `pallanguzhi-pze-after-land-pze.png` |
| 8 Take back after end, leftover label | Confusing | Fixed | `pz-end.js` (all three sizes in `logs/fix/pallanguzhi-*.log`) |
| 9 First-time card | Polish | Fixed locally; C1 for the shared fix | `pallanguzhi-pzs-start-ipad-wk-pzs.png` |
| 10 guide bubble covers counts | Polish | Fixed | `pallanguzhi-pzg-guessed-land-pzg.png` |
| 11 pasu moment | Delight | Fixed: "Pasu! 4 → Appa" label for ~0.8 s with the `place` sound | relay logs ("Pasu: 4 seeds for …") |

## Oware: 8/7/7/8/7/6/8 → 8/8/8/8/8/8/9

| # | Sev | Status | Proof |
|---|---|---|---|
| 1 capture rule shown | Delight | Fixed: "3 ✓"/"2 ✓" badges in green, one after another, then the flight; news "The last seed made 2. The pit before had 2. Shakti captured 4." | `oware-pze-tick-land-pze.png` |
| 2 "0 left" pause | Confusing | Fixed: "The last seed made 5 in Appa's row: no capture. It needs 2 or 3." / "…landed in Shakti's own row: no capture." | `pz-pace.js oware` log |
| 3 flicker | Polish | Fixed | as Pallanguzhi #5 |
| 4 two dashed rings | Polish | Fixed | rules tip + preview line |
| 5 naming, seed emoji | Polish | Fixed: "💡 Count first", "seeds" in words | suite, logs |
| 6 end card reason | Polish | Fixed: "Shakti reached 25 seeds first." | `pz-end.js oware` card text |
| 7 phone | Polish | Partly, as Pallanguzhi #6 | |
| 8 Take back after end, board jump | Polish | Fixed | `oware-pze-after-ipad-wk-pze.png`, `ow-agree.js` |
| 9 First-time card | Polish | Fixed locally (C1) | `oware-pzs-start-ipad-wk-pzs.png` |
| 10 agreed end pay-off | Delight | Fixed: seeds fly one pit at a time at every end | `ow-agree.js` |

## Testing

- Full games with real taps (Fast), setup → end card → Take back after the end, with resume at move 6: Pallanguzhi at
  iPad WebKit, landscape and phone; Oware at iPad WebKit and landscape (phone run still slow under load at the time of
  writing). No console errors. The bot's "no change after" lines are its taps landing during a sow (they Skip it).
- Staged: relay with a right and a wrong guess (WebKit, Chromium, reduced motion, Fast); end with leftover seeds and
  Take back (iPad WebKit, landscape); Oware capture ticks, 25-seed win, agreed end + Take back; guided turn with a guess.
- Suite: `TD_ONLY=pallanguzhi,oware` ALL PASSED in Chromium and WebKit; the slice-wide run is in the merged report.

## Learnings

1. `el.classList.toggle(name, force)` with `force === undefined` toggles. Pass `!!expr` whenever the flag can be
   undefined; this was the "flicker" both mancala reviews saw.
2. td-fx waits are instant under reduced motion. When the motion *is* the information (sowing), keep a plain timer for
   the steps and drop only the flying pieces.
3. A one-tap prediction must not take over an existing gesture: keeping "two taps on a pit play it" let the guess tap
   coexist with the old flow (and kept the test bot working).
