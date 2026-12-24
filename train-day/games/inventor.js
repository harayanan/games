// games/inventor.js — Game Inventor: five small steps to make up a game and play it together.
// 1 see your kit, 2 pick the goal, 3 write 3 rules (fill in the gaps), 4 play it once, 5 fix one thing and save.
// Saved games live in a library (TD.store 'inventor:lib'); the game in progress in 'inventor:draft' (v: 2).
(function () {
  'use strict';
  // The worked example, shown on the home screen, in step 3 and in the rule book.
  const EX = {
    materials: 'A deck of cards', goal: 'Collect a set', twist: 'Something happens when the train stops at a station',
    name: 'Station Swap', start: 'each player gets 5 cards.', turn: 'take a card from the pile, then throw one card away.',
    win: 'you hold three cards with the same number.', when: 'When the train stops, everyone passes one card to the left.',
    problem: 'It took too long.', change: 'Now you only need two pairs to win.',
  };

  TD.register({
    id: 'inventor',
    title: 'Game Inventor',
    icon: '🛠️',
    kind: 'table',
    coop: true,
    players: '2–3',
    time: '30–40 min',
    needs: 'paper, pencil, deck of cards, coins',
    blurb: 'Make up a new game from a few things you have. Then play it together.',
    skills: ['creativity', 'logic', 'words'],
    coach: [
      'What is the one thing players are trying to do?',
      'What choice does a player make on each turn?',
      'How could the player who is behind still catch up?',
      'What happens if two players tie?',
      'Try three turns on paper. Does it work?',
      'When does the twist happen? Does it change what players do?',
    ],
    debrief: [
      'What was the best moment when you played it?',
      'Which rule was hard to understand? How did you fix it?',
      'If you made version 2, what would you add or take away?',
      'Which part felt fair? Which part felt unfair?',
      'What other game does yours remind you of? How is it different?',
    ],
    rules: `
    <h3>Goal</h3>
    <p class="goal">Make up a new game. Then play it together and make it better.</p>
    <h3>What you need</h3>
    <p>Paper and a pencil. Maybe a deck of cards or a few coins. Two or three players.</p>
    <h3>What to do</h3>
    <ol>
      <li><b>See your kit.</b> Tap Deal. The cards show what you play with, and one odd rule.</li>
      <li><b>Pick the goal.</b> Tap one way to win.</li>
      <li><b>Write 3 rules.</b> Fill in the gaps: how to start, your turn, how to win.</li>
      <li><b>Play it once.</b> Read the rules out loud. Play one whole game.</li>
      <li><b>Fix one thing.</b> Tap what went wrong. Change one rule. Save your game.</li>
    </ol>
    <h3>How it ends</h3>
    <p class="win">Nobody wins. You end up with a new game that has your name on it.</p>
    <h3>Example</h3>
    <div class="rd-inventor">
      <svg viewBox="0 0 330 140" role="img" aria-label="An example kit: a deck of cards, collect a set, and something happens when the train stops">
        <defs><filter id="rdi-sh" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="1.5" flood-opacity=".2"/></filter></defs>
        <g filter="url(#rdi-sh)"><g transform="translate(8 10)"><rect width="96" height="118" rx="10" fill="#fff" stroke="#23303a" stroke-width="2.5"/><rect width="96" height="26" rx="10" fill="#2a9d8f"/><rect y="14" width="96" height="12" fill="#2a9d8f"/><text x="48" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">MATERIALS</text><text x="48" y="56" text-anchor="middle" font-size="22">🧰</text><text x="48" y="82" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">A deck</text><text x="48" y="96" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">of cards</text></g><g transform="translate(117 10)"><rect width="96" height="118" rx="10" fill="#fff" stroke="#23303a" stroke-width="2.5"/><rect width="96" height="26" rx="10" fill="#e4572e"/><rect y="14" width="96" height="12" fill="#e4572e"/><text x="48" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">GOAL</text><text x="48" y="56" text-anchor="middle" font-size="22">🏁</text><text x="48" y="82" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">Collect</text><text x="48" y="96" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">a set</text></g><g transform="translate(226 10)"><rect width="96" height="118" rx="10" fill="#fff" stroke="#23303a" stroke-width="2.5"/><rect width="96" height="26" rx="10" fill="#7b5ea7"/><rect y="14" width="96" height="12" fill="#7b5ea7"/><text x="48" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">TWIST</text><text x="48" y="56" text-anchor="middle" font-size="22">🌀</text><text x="48" y="78" text-anchor="middle" font-size="10" font-weight="800" fill="#23303a">Something</text><text x="48" y="91" text-anchor="middle" font-size="10" font-weight="800" fill="#23303a">happens when</text><text x="48" y="104" text-anchor="middle" font-size="10" font-weight="800" fill="#23303a">the train stops</text></g></g>
      </svg>
      <p class="small"><b>${EX.name}</b>, made from this kit:</p>
      <ol class="small">
        <li>To start, ${EX.start}</li>
        <li>On your turn, you ${EX.turn}</li>
        <li>You win when ${EX.win}</li>
        <li>Twist: ${EX.when}</li>
      </ol>
      <p class="small">After one game: “${EX.problem}” The fix: “${EX.change}”</p>
    </div>
    <hr>
    <h3>Tips</h3>
    <ul>
      <li>Small is good. Three rules are enough for a first try.</li>
      <li>Try three turns on paper before you play.</li>
      <li>When you play, do just what the rules say. Even the odd bits.</li>
      <li>Say what you liked before you say what went wrong.</li>
      <li>In the library you can open, change, share or delete a game.</li>
    </ul>
    <h3>Make it yours</h3>
    <ul>
      <li>Swap jobs: a grown-up makes a game and you try it.</li>
      <li>Pick an old game from your library. Make version 2 with one new rule.</li>
    </ul>
    <h3>Fun fact</h3>
    <p>People who make games test them many times. Every test finds something to change.</p>`,

    mount(root) {
      // Round 4: a guided first turn, offered once. "👀 Show me how" on the setup screen plays it again.
      // tour.start(steps, next) on the first play screen; tour.part(key, steps, next) on a later screen continues it.
      const tour = (function (id) {
        let card = null, more = null, want = false, offered = false;
        const away = (e) => { if (card && !card.contains(e.target)) drop(); };
        function drop() { if (card) card.remove(); card = null; document.removeEventListener('pointerdown', away, true); }
        function go(steps, next) {
          drop(); more = next || null;
          TD.guide(steps, { id }).then((ok) => { if (!ok) more = null; });
        }
        return {
          start(steps, next) {
            if (want) { want = false; offered = true; setTimeout(() => go(steps, next), 350); return; }
            if (offered || TD.guideSeen(id)) return;
            offered = true;
            card = TD.offerGuide(id, () => go(steps, next)) || null;
            if (card) setTimeout(() => document.addEventListener('pointerdown', away, true), 0);
          },
          part(key, steps, next) {
            if (more !== key) return;
            more = null;
            // Start only if the screen is still showing the first target (a quick tap may have moved on).
            setTimeout(() => { const t = steps[0].target; if (typeof t === 'function' ? t() : document.querySelector(t)) go(steps, next); }, 600);
          },
          button(onStart) {
            return TD.h('div', { class: 'row center mt' }, TD.h('button', { class: 'btn ghost', onclick: () => {
              want = true;
              if (onStart) onStart(); else { const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); }
            } }, '👀 Show me how'));
          },
          stop() { drop(); more = null; want = false; const s = document.querySelector('.td-guide-skip'); if (s) s.click(); },
        };
      })('inventor');
      const { h } = TD;
      if (!document.getElementById('css-inventor')) {
        document.head.appendChild(h('style', { id: 'css-inventor' }, `
  .rd-inventor svg { width: 100%; max-width: 420px; height: auto; display: block; margin: 8px auto; }
  .game-inventor .inv-kit { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; max-width: 640px; margin: 0 auto; }
  .game-inventor .inv-kit[data-n="3"] { grid-template-columns: repeat(3, 1fr); max-width: 820px; }
  @media (min-width: 1000px) { .game-inventor .inv-kit[data-n="4"] { grid-template-columns: repeat(4, 1fr); max-width: none; } }
  .game-inventor .inv-slot { display: flex; flex-direction: column; gap: 8px; }
  .game-inventor .inv-flip { perspective: 900px; height: 190px; }
  .game-inventor .inv-inner { position: relative; width: 100%; height: 100%; transition: transform .6s; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; }
  .game-inventor .inv-flip.up .inv-inner { transform: rotateY(180deg); }
  @media (prefers-reduced-motion: reduce) { .game-inventor .inv-inner { transition: none; } }
  .game-inventor .inv-face { position: absolute; inset: 0; border-radius: 18px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 14px; backface-visibility: hidden; -webkit-backface-visibility: hidden; border: 3px solid var(--ink); box-shadow: 0 5px 0 var(--ink); }
  .game-inventor .inv-back { background: repeating-linear-gradient(45deg, var(--kc) 0 12px, color-mix(in srgb, var(--kc) 80%, white) 12px 24px); color: #fff; }
  .game-inventor .inv-back b { font-size: 1.1rem; letter-spacing: .08em; text-shadow: 0 1px 2px rgba(0,0,0,.3); }
  .game-inventor .inv-back span { font-size: 3rem; }
  .game-inventor .inv-front { background: #fff; transform: rotateY(180deg); }
  .game-inventor .inv-front .k { font-size: .8rem; font-weight: 800; letter-spacing: .08em; color: var(--kc); text-transform: uppercase; }
  .game-inventor .inv-front .t { font-size: 1.25rem; font-weight: 800; line-height: 1.25; margin-top: 6px; }
  .game-inventor .inv-front .e { font-size: 1.8rem; }
  .game-inventor .inv-strip { display: flex; gap: 6px; margin-bottom: 14px; }
  .game-inventor .inv-strip button { flex: 1; min-height: 52px; border-radius: 12px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: .95rem; padding: 4px 6px; line-height: 1.15; }
  .game-inventor .inv-strip button.done { background: #e3f4f1; border-color: var(--leaf); color: #14584f; }
  .game-inventor .inv-strip button.on { background: var(--rail); border-color: var(--rail); color: #fff; }
  .game-inventor .inv-strip button:disabled { opacity: .5; }
  .game-inventor .inv-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
  .game-inventor .inv-chip { border-radius: 10px; padding: 6px 10px; font-weight: 700; font-size: .92rem; background: color-mix(in srgb, var(--kc) 14%, white); border: 2px solid color-mix(in srgb, var(--kc) 45%, white); }
  .game-inventor .inv-check { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 52px; text-align: left; padding: 8px 12px; border: 2px solid var(--line); border-radius: 12px; background: #fff; font-weight: 700; font-size: 1rem; }
  .game-inventor .inv-goal { font-size: 1.15rem; font-weight: 700; margin: 4px 0 10px; }
  .game-inventor .inv-plan { list-style: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 14px; margin: 6px 0 4px; }
  .game-inventor .inv-plan li { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; }
  .game-inventor .inv-plan b { width: 26px; height: 26px; border-radius: 50%; background: var(--rail); color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: .85rem; }
  .game-inventor .inv-head h2 { margin: 0; }
  .game-inventor .inv-do { font-size: 1.15rem; font-weight: 700; margin: 4px 0 12px; }
  .game-inventor .inv-front .help { font-size: .85rem; color: var(--muted); font-weight: 700; margin-top: 6px; }
  .game-inventor .inv-goals { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
  .game-inventor .inv-goal-opt { display: flex; align-items: center; gap: 12px; min-height: 72px; padding: 12px 16px; text-align: left; font-weight: 800; font-size: 1.1rem; border-radius: 16px; border: 3px solid var(--line); background: #fff; box-shadow: 0 4px 0 var(--line); color: var(--ink); }
  .game-inventor .inv-goal-opt .e { font-size: 1.5rem; width: 36px; text-align: center; flex: none; }
  .game-inventor .inv-goal-opt.on { border-color: #e4572e; background: #fff1ec; box-shadow: 0 4px 0 #e4572e; }
  .game-inventor .inv-goal-opt.on .e { color: #e4572e; font-weight: 900; }
  .game-inventor .inv-blank { display: block; margin-top: 14px; }
  .game-inventor .inv-blank:first-child { margin-top: 0; }
  .game-inventor .inv-blank > span { display: block; font-weight: 800; font-size: 1.08rem; margin-bottom: 6px; }
  .game-inventor .inv-blank .field::placeholder { color: #a7adb3; }
  .game-inventor .inv-rulecard { background: #fffdf6; border: 3px solid var(--ink); border-radius: 18px; box-shadow: 0 5px 0 var(--ink); padding: 16px 20px; }
  .game-inventor .inv-rulecard h3 { margin: 0 0 8px; font-size: 1.3rem; }
  .game-inventor .inv-rulecard ol { padding-left: 24px; font-size: 1.12rem; line-height: 1.45; }
  .game-inventor .inv-rulecard li + li { margin-top: 6px; }
  .game-inventor .inv-rulecard p { margin-top: 10px; font-size: 1.05rem; }
  .game-inventor .inv-rulecard .gap { color: var(--muted); font-weight: 700; }
  .game-inventor .inv-howto { padding-left: 22px; font-size: 1.05rem; }
  .game-inventor .inv-howto li + li { margin-top: 4px; }
  .game-inventor .inv-probs { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 8px; }
  .game-inventor .inv-prob { min-height: 52px; text-align: left; padding: 8px 14px; border-radius: 12px; border: 2px solid var(--line); background: #fff; font-weight: 800; color: var(--ink); box-shadow: 0 3px 0 var(--line); }
  .game-inventor .inv-prob.on { border-color: var(--rail); background: #e6f0f3; box-shadow: 0 3px 0 var(--rail); }
  .game-inventor .inv-prob.on::after { content: ' ✓'; }
  .game-inventor .inv-fix { background: #fff8e3; border-color: #e0c98a; font-size: 1.08rem; }
  .game-inventor .inv-ex .inv-rulecard { box-shadow: 0 3px 0 var(--ink); border-width: 2px; }
  .game-inventor .inv-kit[data-n="2"] { grid-template-columns: repeat(2, 1fr); max-width: 640px; }
  .game-inventor .inv-checks { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 8px; }
  .game-inventor .inv-fan { display: flex; justify-content: center; margin: 4px 0 18px; }
  .game-inventor .inv-fan-c { width: 84px; height: 116px; margin: 0 -6px; border-radius: 12px; border: 3px solid var(--ink); box-shadow: 0 4px 0 var(--ink);
    background: repeating-linear-gradient(45deg, var(--kc) 0 10px, color-mix(in srgb, var(--kc) 80%, white) 10px 20px); color: #fff;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; }
  .game-inventor .inv-fan-c span { font-size: 2rem; filter: drop-shadow(0 2px 2px rgba(0,0,0,.25)); }
  .game-inventor .inv-fan-c b { font-size: .62rem; letter-spacing: .08em; text-shadow: 0 1px 2px rgba(0,0,0,.35); }
  .game-inventor .inv-check .box { width: 28px; height: 28px; border-radius: 8px; border: 3px solid var(--rail); flex: none; display: flex; align-items: center; justify-content: center; font-size: 1rem; color: #fff; }
  .game-inventor .inv-check.on { border-color: var(--leaf); background: #effaf7; }
  .game-inventor .inv-check.on .box { background: var(--leaf); border-color: var(--leaf); }
  .game-inventor .inv-check small { display: block; color: var(--muted); font-weight: 600; }
  .game-inventor label.inv-l { display: block; font-weight: 800; margin: 14px 0 6px; }
  .game-inventor label.inv-l small { font-weight: 600; color: var(--muted); }
  .game-inventor textarea.field { min-height: 90px; }
  .game-inventor .inv-lib-item { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 14px; border: 2px solid var(--line); border-radius: 16px; background: #fff; box-shadow: 0 3px 0 var(--line); min-height: 64px; }
  .game-inventor .inv-lib-item + .inv-lib-item { margin-top: 10px; }
  .game-inventor .inv-lib-item .ic { font-size: 2rem; }
  .game-inventor .inv-lib-item .tx { flex: 1; }
  .game-inventor .inv-lib-item b { display: block; font-size: 1.15rem; }
  .game-inventor .inv-book { background: #fffdf6; border: 3px solid var(--ink); border-radius: 20px; box-shadow: 0 6px 0 var(--ink); padding: 26px 24px; -webkit-user-select: text; user-select: text; }
  .game-inventor .inv-crest svg { width: 180px; height: auto; display: block; margin: -6px auto 4px; }
  .game-inventor .inv-book h1 { font-size: 2.2rem; text-align: center; line-height: 1.15; }
  .game-inventor .inv-book .by { text-align: center; color: var(--muted); font-weight: 700; margin-top: 6px; }
  .game-inventor .inv-book .meta { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; margin: 14px 0 6px; }
  .game-inventor .inv-book .meta span { background: #f2ead9; border-radius: 999px; padding: 4px 12px; font-weight: 800; font-size: .9rem; }
  .game-inventor .inv-book h3 { margin-top: 18px; color: var(--rail); border-bottom: 2px solid var(--line); padding-bottom: 4px; }
  .game-inventor .inv-book p { white-space: pre-wrap; margin-top: 6px; }
  .game-inventor .inv-book .note { background: #fff3cf; border-radius: 12px; padding: 12px 14px; margin-top: 18px; font-style: italic; }
  .game-inventor .inv-msg { text-align: center; font-weight: 800; color: var(--leaf); min-height: 1.5em; margin-top: 8px; }
  .game-inventor .inv-confirm { background: #fff0ea; border: 2px solid var(--coral); border-radius: 14px; padding: 14px; text-align: center; margin-top: 12px; }
  .game-inventor .inv-fb { padding: 8px 0; border-top: 1px solid var(--line); }
  .game-inventor .inv-fb:first-child { border-top: 0; }
  .game-inventor .inv-fb b { display: block; font-size: .9rem; color: var(--muted); }
  @media (max-width: 520px) {
    .game-inventor .inv-kit, .game-inventor .inv-kit[data-n="3"] { grid-template-columns: 1fr 1fr; gap: 10px; }
    .game-inventor .inv-flip { height: 160px; }
    .game-inventor .inv-front .t { font-size: 1.02rem; }
    .game-inventor .inv-strip button { font-size: .8rem; }
    .game-inventor .inv-book { padding: 20px 16px; }
    .game-inventor .inv-fan-c { width: 68px; height: 94px; }
    .game-inventor .inv-fan-c b { font-size: .52rem; letter-spacing: .02em; }
    .game-inventor .inv-crest svg { width: 180px; height: auto; display: block; margin: -6px auto 4px; }
  .game-inventor .inv-book h1 { font-size: 1.7rem; }
  }
  `));
      }

      const KIT = {
        materials: { label: 'Materials', icon: '🧰', color: '#2a9d8f', opts: [
          'A deck of cards', 'Paper and a pencil', 'Five coins', 'Coins and a deck of cards',
          'Up to six small things from your bags', 'Just your hands and voices', 'Paper, a pencil and two coins',
          'Only the red cards', 'Ten scraps of torn paper', 'A pencil and one coin',
          'Only the picture cards and the aces', 'Things you can see out of the window', 'A grid drawn on paper',
          'Cards and paper', 'A bottle cap and some coins', 'Your fingers, counting one to five',
          'Only the black cards', 'Twenty coins', 'Only the cards from ace to five', 'Paper folded into eight boxes',
          'Two pencils and a sheet of paper', 'Coins and squares of paper', 'Twelve paper squares with numbers on them',
          'A grid of 5 by 5 dots on paper', 'Two coins and a grid drawn on paper', 'Things from your pockets', 'Snack pieces (eat them at the end)',
          'A sheet of paper and a pencil each', 'One coin each', 'Numbers on signs you pass',
        ] },
        goal: { label: 'Goal', icon: '🏁', color: '#e4572e', opts: [
          'Collect a set', 'Race to a number', 'Capture the other players’ pieces', 'Build the tallest tower',
          'Make the longest line', 'Guess a secret', 'Get rid of everything first', 'Be the last one still in',
          'Get from one side to the other', 'Score the most points in five rounds', 'Surround a space',
          'Find something hidden', 'Match pairs', 'Work together: everyone wins or everyone loses',
          'Have the fewest points at the end', 'Make a pattern before anyone else',
          'Be the first to fill your row', 'Make the other player run out of moves', 'Reach the end of a track you draw', 'Collect one of each',
          'Get exactly 21', 'Make the biggest number', 'Make someone laugh', 'Finish a story together', 'Spot it first', 'Remember the most',
          'Get the highest total after three turns', 'Get your pieces home first', 'Trick the others into guessing wrong', 'Empty the middle pile',
        ] },
        twist: { label: 'Twist', icon: '🌀', color: '#7b5ea7', opts: [
          'Nobody may talk', 'Every third turn, the direction changes', 'The youngest player has one special power',
          'You must use the number 7', 'Players can trade', 'You may only use one hand',
          'Something happens when the train stops at a station', 'Each turn has a 10-second limit',
          'One rule changes halfway through', 'Once per game you can help another player',
          'Everyone plays at the same time', 'The loser of each round makes up a new rule',
          'One card or object is secret until the end', 'Once per game you can shout "Swap!"',
          'Every turn you must say a word that rhymes with the last one', 'Count in twos',
          'The leader has to give something away',
          'Every turn starts with a question to the player on your left', 'You can pass once per game', 'Each player has a secret goal',
          'The player in last place goes first', 'Every five turns, the turn order changes', 'You must say what you are doing out loud',
          'One player is the judge who settles arguments', 'Ties are settled with rock, paper, scissors', 'You must whisper',
          'Everyone must keep a straight face', 'Each turn, flip a coin: heads, you go again', 'Two players team up against one',
          'The winner is decided by a vote', 'When the train goes into a tunnel, everyone freezes', 'Every number must be doubled',
          'You can undo one move per game', 'Each player gets one card or thing nobody else sees', 'Something happens on every even turn',
          'Players swap one thing before the last round', 'Use a word in French or Arabic on each turn',
          'A mistake gives the next player an extra turn', 'Grown-ups must use their other hand', 'Every player makes a sound effect on their turn',
          'The game must end in under five minutes', 'Each round, a different player adds one small rule',
          'You can take one thing from another player once per game', 'Each round starts with a one-sentence story',
          'You may only move forwards, never back',
        ] },
        theme: { label: 'Theme', icon: '🎨', color: '#c9911a', opts: [
          'Space', 'Jungle', 'Train', 'Ocean', 'Kitchen', 'Castle', 'Dinosaurs', 'Robots', 'Weather', 'Farm',
          'City at night', 'Pirates', 'Ice and snow', 'Insects', 'Sports day', 'Mountains', 'Market',
          'Desert', 'Camels', 'Morocco', 'Tea party', 'Cars and roads', 'Rainforest', 'Bees and flowers', 'Volcanoes', 'Detectives', 'Treasure hunt',
          'Birthday', 'Library', 'Circus', 'Zoo', 'Music', 'Magic', 'Garden', 'Bakery', 'Airport', 'Moon base', 'Dragons', 'Fairy tale', 'Olympics',
          'Hospital', 'Rivers and bridges', 'Time travel', 'Seasons', 'Lighthouse',
        ] },
      };
      const KIT_KEYS = ['materials', 'twist', 'theme']; // the goal is picked in step 2
      const KIT_HELP = { materials: 'What you play with', twist: 'One odd rule your game must use', theme: 'What your game is about' };
      // Some materials have no pieces to move or stack; don't offer goals that need pieces with them.
      const NO_PIECES = ['Just your hands and voices', 'Your fingers, counting one to five', 'Things you can see out of the window',
        'Numbers on signs you pass'];
      const NEEDS_PIECES = ['Capture the other players’ pieces', 'Build the tallest tower', 'Make the longest line', 'Get from one side to the other', 'Surround a space',
        'Make the other player run out of moves', 'Reach the end of a track you draw', 'Get your pieces home first', 'Empty the middle pile', 'Be the first to fill your row'];
      const fits = (materials, goal) => !(NO_PIECES.includes(materials) && NEEDS_PIECES.includes(goal));
      // Step 4: what went wrong. Step 5 shows the matching fix to try.
      const PROBLEMS = [
        ['long', '⏳ It took too long', 'Make the winning number smaller, or play fewer rounds.'],
        ['short', '⚡ It was over too fast', 'Make the winning number bigger, or add one more round.'],
        ['confusing', '😵 A rule was hard to understand', 'Say that rule in fewer words. Or cut it. Does the game still work?'],
        ['runaway', '🏃 One player got far ahead', 'Make the leader give something away. Or give the last player an extra turn.'],
        ['nochoice', '🤔 There was nothing to decide', 'On each turn, let players choose between two things.'],
        ['luck', '🎲 It was all luck', 'Let players keep one card back, or choose which of two things to do.'],
        ['ties', '🤝 There were lots of ties', 'Add a tie rule. For example, fewer cards wins.'],
        ['none', '✅ Nothing, it worked', 'Make it more exciting. Add one surprise, or a race at the end.'],
      ];
      const STEPS = ['Kit', 'Goal', 'Rules', 'Play', 'Fix'];
      const CREST = `<svg viewBox="0 0 200 70" aria-hidden="true">
        <defs><linearGradient id="inv-coin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe39a"/><stop offset="1" stop-color="#d9a92c"/></linearGradient></defs>
        <path d="M10 54 H190" stroke="#e4dccd" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>
        <g transform="rotate(-14 84 40)"><rect x="66" y="10" width="36" height="50" rx="5" fill="#fff" stroke="#23303a" stroke-width="2.5"/><text x="84" y="42" text-anchor="middle" font-size="20" fill="#d03a2a">♥</text></g>
        <g transform="rotate(10 116 40)"><rect x="98" y="10" width="36" height="50" rx="5" fill="#fff" stroke="#23303a" stroke-width="2.5"/><text x="116" y="42" text-anchor="middle" font-size="20" fill="#23303a">♠</text></g>
        <circle cx="148" cy="50" r="11" fill="url(#inv-coin)" stroke="#9a7a1c" stroke-width="2"/><circle cx="52" cy="50" r="11" fill="url(#inv-coin)" stroke="#9a7a1c" stroke-width="2"/>
      </svg>`;
      const FIELDS = [
        ['name', 'Name of the game', 'input', 'Something short and catchy'],
        ['players', 'Players', 'input', 'For example: 2 or 3'],
        ['needs', 'You need', 'input', ''],
        ['setup', 'How to set up', 'textarea', 'What goes where at the start'],
        ['turn', 'On your turn', 'textarea', 'What a player does, step by step'],
        ['win', 'How to win', 'textarea', 'When the game ends and who wins'],
        ['special', 'Special rules', 'textarea', 'The twist, and what happens if…'],
        ['note', 'Designer’s note', 'textarea', 'What gave you the idea? What would you add next?'],
        ['by', 'Designed by', 'input', ''],
        ['date', 'Date', 'input', ''],
      ];

      let lib = TD.store.get('inventor:lib', []);
      const saveLib = () => TD.store.set('inventor:lib', lib);
      let draft = migrate(TD.store.get('inventor:draft', null));
      const saveDraft = () => TD.store.set('inventor:draft', draft);
      const stopTimers = () => {};
      const today = () => new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
      const designer = () => TD.names()[0];
      const top = () => window.scrollTo(0, 0);
      const pickGoals = (not) => TD.shuffle(KIT.goal.opts.filter((g) => fits(draft.kit.materials, g) && !(not || []).includes(g))).slice(0, 3);

      // Drafts saved by the old four-step version keep their kit, goal and any rules already written.
      function migrate(d) {
        if (!d || d.v === 2) return d;
        const f = d.form || {};
        const kit = d.kit || {};
        return { v: 2, kit: { materials: kit.materials, twist: kit.twist, theme: kit.theme }, useTheme: d.useTheme !== false,
          redeals: { materials: 2, twist: 2, theme: 2 }, dealt: !!d.dealt, goal: kit.goal || null, goalOpts: kit.goal ? [kit.goal] : [],
          rules: { name: f.name || '', start: '', turn: f.turn || '', win: f.win || '', when: '' },
          step: d.dealt ? 2 : 1, maxStep: d.dealt ? 2 : 1, fun: '', problem: '', change: '', tests: 0 };
      }

      function newDraft() {
        draft = { v: 2, kit: {}, redeals: { materials: 2, twist: 2, theme: 2 }, useTheme: TD.store.get('inventor:theme', true), dealt: false,
          goal: null, goalOpts: [], rules: { name: '', start: '', turn: '', win: '', when: '' },
          step: 1, maxStep: 1, fun: '', problem: '', change: '', tests: 0 };
        KIT_KEYS.forEach((k) => { draft.kit[k] = TD.pick(KIT[k].opts); });
        draft.goalOpts = pickGoals();
        saveDraft();
      }

      // ---------- the worked example ----------
      function exampleBody() {
        return h('div', { class: 'inv-ex' },
          h('div', { class: 'inv-chips' },
            h('span', { class: 'inv-chip', style: '--kc:' + KIT.materials.color }, '🧰 ' + EX.materials),
            h('span', { class: 'inv-chip', style: '--kc:' + KIT.goal.color }, '🏁 ' + EX.goal),
            h('span', { class: 'inv-chip', style: '--kc:' + KIT.twist.color }, '🌀 ' + EX.twist)),
          h('div', { class: 'inv-rulecard' }, h('h3', null, '🎲 ' + EX.name),
            h('ol', null,
              h('li', null, h('span', { class: 'gap' }, 'To start, '), EX.start),
              h('li', null, h('span', { class: 'gap' }, 'On your turn, you '), EX.turn),
              h('li', null, h('span', { class: 'gap' }, 'You win when '), EX.win)),
            h('p', null, h('b', null, '🌀 Twist: '), EX.when)),
          h('p', { class: 'small mt' }, h('b', null, 'After one game: '), EX.problem + ' ', h('b', null, 'The fix: '), EX.change));
      }
      const exampleFold = (open) => h('details', { class: 'card mt', open: !!open }, h('summary', null, '👀 See an example game'), exampleBody());

      // ---------- home: start / continue + library ----------
      function home() {
        TD.clear(root);
        top();
        // A fan of the kit's card backs shows what you are about to get.
        const fanKeys = ['materials', 'goal', 'twist', 'theme'];
        const fan = h('div', { class: 'inv-fan', 'aria-hidden': 'true' }, fanKeys.map((k, i) => h('div', {
          class: 'inv-fan-c', style: '--kc:' + KIT[k].color + ';transform:rotate(' + [-12, -4, 4, 12][i] + 'deg) translateY(' + [10, 0, 0, 10][i] + 'px)',
        }, h('span', null, KIT[k].icon), h('b', null, KIT[k].label.toUpperCase()))));
        const start = h('div', { class: 'card center' },
          fan,
          h('h2', null, 'Make up a new game'),
          h('p', { class: 'inv-goal' }, 'Make up a game with a few things you have. Then play it together.'),
          h('ol', { class: 'inv-plan' }, STEPS.map((s, i) => h('li', null, h('b', null, String(i + 1)), ['See your kit', 'Pick the goal', 'Write 3 rules', 'Play it once', 'Fix one thing'][i]))));
        if (draft) {
          const name = draft.rules.name ? '“' + draft.rules.name + '”' : 'your game';
          start.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn sun big', onclick: () => stepView(draft.step || 1) }, 'Carry on with ' + name + ' (step ' + (draft.step || 1) + ')'),
            h('button', { class: 'btn ghost', onclick: () => confirmBox(start, 'Throw away the game you are making?', () => { draft = null; TD.store.del('inventor:draft'); home(); }) }, 'Start again')));
        } else {
          start.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => { newDraft(); stepView(1); } }, 'Start ›')));
          start.appendChild(tour.button(() => { newDraft(); stepView(1); }));
        }
        root.appendChild(start);
        root.appendChild(exampleFold(false));
        root.appendChild(libraryCard());
      }

      function libraryCard() {
        const c = h('div', { class: 'card' }, h('h2', null, '📚 ' + designer() + '’s Games'));
        if (!lib.length) {
          c.appendChild(h('p', { class: 'muted' }, 'No games yet. Games you save go here, on this device.'));
          return c;
        }
        c.appendChild(h('p', { class: 'muted small mb' }, lib.length + ' game' + (lib.length > 1 ? 's' : '') + ' saved on this device.'));
        lib.slice().sort((a, b) => b.updated - a.updated).forEach((g) => c.appendChild(h('button', { class: 'inv-lib-item', onclick: () => readView(g.id) },
          h('span', { class: 'ic' }, '🎲'),
          h('span', { class: 'tx' }, h('b', null, g.name || 'Untitled game'), h('span', { class: 'muted small' }, 'by ' + (g.by || '?') + (g.date ? ' · ' + g.date : ''))),
          h('span', { class: 'muted' }, '›'))));
        return c;
      }

      function confirmBox(parent, text, yes) {
        const old = parent.querySelector('.inv-confirm');
        if (old) old.remove();
        const box = h('div', { class: 'inv-confirm' },
          h('p', null, h('b', null, text)),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn', style: 'background:var(--coral);color:#fff;border-color:#a8361a;box-shadow:0 3px 0 #a8361a', onclick: yes }, 'Yes'),
            h('button', { class: 'btn ghost', onclick: () => box.remove() }, 'No, keep it')));
        parent.appendChild(box);
        box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }

      // ---------- shared pieces of the step screens ----------
      function strip(cur) {
        return h('div', { class: 'inv-strip' }, STEPS.map((s, i) => {
          const n = i + 1;
          return h('button', {
            class: (n === cur ? 'on' : n <= draft.maxStep ? 'done' : ''),
            disabled: n > draft.maxStep,
            onclick: () => stepView(n),
          }, (n < cur || (n <= draft.maxStep && n !== cur) ? '✓ ' : n + ' ') + s);
        }));
      }
      function head(n, title, what) {
        root.appendChild(strip(n));
        root.appendChild(h('div', { class: 'inv-head' }, h('div', { class: 'small muted' }, 'Step ' + n + ' of 5'), h('h2', null, title)));
        root.appendChild(h('p', { class: 'inv-do' }, what));
      }
      function kitChips() {
        const ks = ['materials', 'goal', 'twist', 'theme'].filter((k) => (k !== 'theme' || draft.useTheme) && (k !== 'goal' || draft.goal));
        return h('div', { class: 'inv-chips' }, ks.map((k) =>
          h('span', { class: 'inv-chip', style: '--kc:' + KIT[k].color }, KIT[k].icon + ' ' + (k === 'goal' ? draft.goal : draft.kit[k]))));
      }
      function nextRow(label, onClick, back) {
        const btn = h('button', { class: 'btn primary big', onclick: onClick }, label);
        root.appendChild(h('div', { class: 'row center mt' }, back ? h('button', { class: 'btn ghost', onclick: back }, '‹ Back') : null, btn));
        return btn;
      }
      function field(label, key, ph, multi) {
        const el = multi ? h('textarea', { class: 'field', rows: 2, placeholder: ph }) : h('input', { class: 'field', placeholder: ph, maxLength: key === 'name' ? 40 : 140 });
        el.value = draft.rules[key] || '';
        el.setAttribute('data-k', key);
        el.addEventListener('input', () => { draft.rules[key] = el.value; saveDraft(); });
        return h('label', { class: 'inv-blank' }, h('span', null, label), el);
      }
      // Round 5 motion (td-fx). Each effect shows its end state at once with reduced motion or without td-fx.
      const fxOn = () => !!(TD.fx && !TD.fx.still());
      const sfx = (n) => { if (TD.sound) TD.sound(n); };
      // Not allowed yet: the empty field gives a small shake, and the reason shows below.
      const nope = (el) => { if (TD.fx && el) TD.fx.shake(el.closest('.inv-blank') || el, { sound: 'nope' }); else sfx('nope'); };
      const goStep = (n) => { draft.maxStep = Math.max(draft.maxStep, n); stepView(n); };

      function stepView(n) {
        TD.clear(root);
        top();
        draft.step = n;
        draft.maxStep = Math.max(draft.maxStep, n);
        saveDraft();
        [null, kitStep, goalStep, rulesStep, playStep, fixStep][n]();
      }

      // ---------- step 1: see your kit ----------
      function kitStep() {
        head(1, 'See your kit', draft.dealt ? 'Your game is made from these cards. Don’t like one? Tap Re-deal.' : 'Tap Deal to turn the cards over.');
        const grid = h('div', { class: 'inv-kit' });
        const slots = {};
        const keys = () => KIT_KEYS.filter((k) => k !== 'theme' || draft.useTheme);
        const build = () => {
          TD.clear(grid);
          grid.setAttribute('data-n', keys().length);
          keys().forEach((k) => {
            const meta = KIT[k];
            const t = h('div', { class: 't' }, draft.kit[k]);
            const flip = h('div', { class: 'inv-flip' + (draft.dealt ? ' up' : ''), style: '--kc:' + meta.color },
              h('div', { class: 'inv-inner' },
                h('div', { class: 'inv-face inv-back', style: '--kc:' + meta.color }, h('span', null, meta.icon), h('b', null, meta.label.toUpperCase())),
                h('div', { class: 'inv-face inv-front', style: '--kc:' + meta.color }, h('div', { class: 'e' }, meta.icon), h('div', { class: 'k' }, meta.label), t,
                  h('div', { class: 'help' }, KIT_HELP[k]))));
            const re = h('button', { class: 'btn ghost' + (draft.dealt ? '' : ' hidden') }, '');
            const paintRe = () => { const c = draft.redeals[k]; re.textContent = c ? '🔄 Re-deal (' + c + ' left)' : 'No re-deals left'; re.disabled = !c; };
            paintRe();
            re.onclick = () => {
              if (!draft.redeals[k]) return;
              draft.redeals[k]--;
              let v; do { v = TD.pick(meta.opts); } while (v === draft.kit[k]);
              draft.kit[k] = v;
              if (k === 'materials') { draft.goal = draft.goal && fits(v, draft.goal) ? draft.goal : null; draft.goalOpts = pickGoals(); }
              saveDraft(); paintRe();
              sfx('page');
              if (!fxOn()) { t.textContent = v; return; }
              flip.classList.remove('up');
              setTimeout(() => { t.textContent = v; flip.classList.add('up'); }, 450);
            };
            slots[k] = { flip, re };
            grid.appendChild(h('div', { class: 'inv-slot' }, flip, re));
          });
        };
        build();
        root.appendChild(grid);
        const themeSeg = h('div', { class: 'seg' });
        const drawTheme = () => {
          TD.clear(themeSeg);
          [[true, '🎨 With a theme'], [false, 'No theme']].forEach(([v, label]) => themeSeg.appendChild(h('button', {
            class: 'seg-btn' + (draft.useTheme === v ? ' on' : ''),
            onclick: () => { draft.useTheme = v; TD.store.set('inventor:theme', v); saveDraft(); drawTheme(); build(); },
          }, label)));
        };
        drawTheme();
        root.appendChild(h('div', { class: 'row center mt' }, themeSeg));
        const dealBtn = h('button', { class: 'btn primary big' + (draft.dealt ? ' hidden' : '') }, 'Deal');
        const nextBtn = h('button', { class: 'btn primary big' + (draft.dealt ? '' : ' hidden'), onclick: () => goStep(2) }, 'Next: pick the goal ›');
        dealBtn.onclick = () => {
          dealBtn.classList.add('hidden');
          // The cards turn over one after another (all at once with reduced motion).
          const gap = fxOn() ? 300 : 0, lead = fxOn() ? 200 : 0;
          keys().forEach((k, i) => setTimeout(() => { if (slots[k].flip.isConnected) { slots[k].flip.classList.add('up'); sfx('page'); } }, lead + i * gap));
          setTimeout(() => {
            draft.dealt = true; saveDraft();
            if (!nextBtn.isConnected) return;
            keys().forEach((k) => slots[k].re.classList.remove('hidden'));
            nextBtn.classList.remove('hidden');
            root.querySelector('.inv-do').textContent = 'Your game is made from these cards. Don’t like one? Tap Re-deal.';
            if (TD.fx) TD.fx.land(nextBtn);
          }, lead + keys().length * gap + (fxOn() ? 300 : 0));
        };
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: home }, '‹ Back'), dealBtn, nextBtn));
        if (!draft.dealt) tour.start([
          { target: () => dealBtn, text: 'Tap Deal to turn the cards over.', wait: 300 },
          { target: () => root.querySelector('.inv-kit'), text: 'These cards are your kit. Your game must use them. Don’t like one? Tap Re-deal under it.', next: true },
          { target: () => nextBtn, text: 'Then tap Next. Four more small steps, and you have a new game. Your go.', next: true },
        ]);
      }

      // ---------- step 2: pick the goal ----------
      function goalStep() {
        head(2, 'Pick the goal', 'How does someone win your game? Tap one.');
        root.appendChild(kitChips());
        if (!draft.goalOpts || !draft.goalOpts.length) { draft.goalOpts = pickGoals(); saveDraft(); }
        const list = h('div', { class: 'inv-goals' });
        let nextBtn;
        const draw = () => {
          TD.clear(list);
          draft.goalOpts.forEach((g) => list.appendChild(h('button', {
            class: 'inv-goal-opt' + (draft.goal === g ? ' on' : ''),
            onclick: () => {
              draft.goal = g; saveDraft(); draw();
              const on = list.querySelector('.inv-goal-opt.on .e');
              if (on && TD.fx) TD.fx.pop(on, { scale: 1.35, sound: 'tap' });
            },
          }, h('span', { class: 'e' }, draft.goal === g ? '✓' : '🏁'), g)));
          if (nextBtn) nextBtn.disabled = !draft.goal;
        };
        draw();
        root.appendChild(list);
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => {
          draft.goalOpts = pickGoals(draft.goalOpts); if (draft.goalOpts.length < 3) draft.goalOpts = pickGoals();
          if (!draft.goalOpts.includes(draft.goal)) draft.goal = null;
          saveDraft(); TD.beep('tick'); draw();
        } }, '🔄 Show 3 other goals')));
        nextBtn = nextRow('Next: write 3 rules ›', () => { if (draft.goal) goStep(3); }, () => stepView(1));
        nextBtn.disabled = !draft.goal;
      }

      // ---------- step 3: write 3 rules ----------
      function rulesStep() {
        head(3, 'Write 3 rules', 'Talk it over, then fill in the gaps. Short is good.');
        root.appendChild(kitChips());
        const card = h('div', { class: 'card inv-rulecard-edit' },
          field('Our game is called', 'name', EX.name),
          field('1. To start,', 'start', EX.start),
          field('2. On your turn, you', 'turn', EX.turn, true),
          field('3. You win when', 'win', EX.win),
          field('🌀 Our twist (' + draft.kit.twist.toLowerCase() + ') happens like this:', 'when', EX.when, true));
        root.appendChild(card);
        root.appendChild(h('p', { class: 'small muted center' }, 'The grey words are an example. Write your own.'));
        const msg = h('div', { class: 'inv-msg' });
        root.appendChild(msg);
        nextRow('Next: play it once ›', () => {
          const left = ['start', 'turn', 'win'].filter((k) => !(draft.rules[k] || '').trim()).map((k) => ({ start: '1', turn: '2', win: '3' })[k]);
          if (left.length) {
            msg.style.color = 'var(--coral)'; msg.textContent = 'Fill in rule' + (left.length > 1 ? 's ' + left.slice(0, -1).join(', ') + ' and ' + left[left.length - 1] : ' ' + left[0]) + ' first.';
            const first = ['start', 'turn', 'win'].find((k) => !(draft.rules[k] || '').trim());
            nope(root.querySelector('[data-k=' + first + ']'));
            return;
          }
          goStep(4);
        }, () => stepView(2));
        root.appendChild(exampleFold(false));
      }

      function rulesCard() {
        const r = draft.rules;
        return h('div', { class: 'inv-rulecard' }, h('h3', null, '🎲 ' + (r.name || 'Our game')),
          h('ol', null,
            h('li', null, h('span', { class: 'gap' }, 'To start, '), r.start),
            h('li', null, h('span', { class: 'gap' }, 'On your turn, you '), r.turn),
            h('li', null, h('span', { class: 'gap' }, 'You win when '), r.win)),
          h('p', null, h('b', null, '🌀 Twist: '), r.when || draft.kit.twist));
      }

      // ---------- step 4: play it once ----------
      function playStep() {
        head(4, 'Play it once' + (draft.tests > 0 ? ' more' : ''), 'Read the rules out loud. Then play one whole game together.');
        root.appendChild(rulesCard());
        root.appendChild(h('div', { class: 'card mt' }, h('ol', { class: 'inv-howto' },
          h('li', null, 'Play exactly what the rules say, even the odd bits.'),
          h('li', null, 'Stuck? Agree on a quick answer. Write it down.'),
          h('li', null, 'When the game ends, answer the two questions below.'))));
        const q = h('div', { class: 'card mt' });
        let nextBtn;
        const draw = () => {
          TD.clear(q);
          q.appendChild(h('h3', null, 'Was it fun?'));
          const seg = h('div', { class: 'seg' });
          [['fun', '😀 Fun'], ['ok', '🙂 OK'], ['notyet', '😕 Not yet']].forEach(([v, l]) => seg.appendChild(h('button', {
            class: 'seg-btn' + (draft.fun === v ? ' on' : ''), onclick: () => { draft.fun = v; saveDraft(); TD.beep('tick'); draw(); } }, l)));
          q.appendChild(seg);
          q.appendChild(h('h3', { class: 'mt' }, 'What went wrong? Tap one.'));
          const opts = h('div', { class: 'inv-probs' });
          PROBLEMS.forEach(([k, l]) => opts.appendChild(h('button', {
            class: 'inv-prob' + (draft.problem === k ? ' on' : ''), onclick: () => { draft.problem = k; saveDraft(); TD.beep('tick'); draw(); } }, l)));
          q.appendChild(opts);
          if (nextBtn) nextBtn.disabled = !draft.problem;
        };
        draw();
        root.appendChild(q);
        nextBtn = nextRow('Next: fix one thing ›', () => { if (draft.problem) { draft.tests = (draft.tests || 0) + 1; goStep(5); } }, () => stepView(3));
        nextBtn.disabled = !draft.problem;
      }

      // ---------- step 5: fix one thing, then save ----------
      function fixStep() {
        const p = PROBLEMS.find((x) => x[0] === draft.problem) || PROBLEMS[PROBLEMS.length - 1];
        head(5, 'Fix one thing', 'Change one rule. Then play again, or save your game.');
        root.appendChild(h('div', { class: 'card inv-fix' },
          h('div', null, h('b', null, 'What happened: '), p[1].replace(/^\S+\s/, '')),
          h('div', { class: 'mt' }, h('b', null, '💡 Idea to try: '), p[2])));
        const ch = h('textarea', { class: 'field', rows: 2, placeholder: EX.change });
        ch.value = draft.change || '';
        ch.addEventListener('input', () => { draft.change = ch.value; saveDraft(); });
        root.appendChild(h('div', { class: 'card' },
          h('label', { class: 'inv-blank' }, h('span', null, 'We changed this rule:'), ch),
          h('p', { class: 'small muted' }, 'Want to change a rule you wrote? Tap step 3 at the top.'),
          field('Our game is called', 'name', EX.name)));
        const msg = h('div', { class: 'inv-msg' });
        root.appendChild(msg);
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { draft.problem = ''; draft.fun = ''; saveDraft(); stepView(4); } }, '🔁 Play it again'),
          h('button', { class: 'btn sun big', onclick: () => saveGame(msg) }, '💾 Save our game')));
      }

      function saveGame(msg) {
        const r = draft.rules;
        if (!(r.name || '').trim()) { msg.style.color = 'var(--coral)'; msg.textContent = 'Give your game a name first.'; const el = root.querySelector('[data-k=name]'); if (el) { el.focus(); nope(el); } return; }
        const now = Date.now();
        const p = PROBLEMS.find((x) => x[0] === draft.problem);
        const g = { id: 'g' + now.toString(36) + TD.rand(1000), created: now, updated: now,
          kit: { materials: draft.kit.materials, goal: draft.goal, twist: draft.kit.twist, theme: draft.useTheme ? draft.kit.theme : null },
          name: r.name.trim(), players: String(TD.names().length || 3), needs: draft.kit.materials,
          setup: 'To start, ' + r.start.trim(), turn: 'You ' + r.turn.trim(), win: 'You win when ' + r.win.trim(),
          special: 'Twist: ' + ((r.when || '').trim() || draft.kit.twist),
          note: (draft.change || '').trim() ? 'We changed: ' + draft.change.trim() : '',
          by: designer(), date: today(),
          playtest: { fun: { fun: 'Fun', ok: 'OK', notyet: 'Not yet' }[draft.fun] || '', problem: p ? p[1] : '', changes: (draft.change || '').trim(), tests: draft.tests || 1 } };
        lib.push(g); saveLib();
        draft = null; TD.store.del('inventor:draft');
        readView(g.id);
        // Making a game together has no winner, so no tally.
        TD.gameOver({ title: 'Saved to the library', sub: g.name + ', by ' + g.by, color: '#2a9d8f' });
      }

      const trimForm = (f) => { const o = {}; FIELDS.forEach(([k]) => { o[k] = (f[k] || '').trim(); }); return o; };

      function formEl(obj, onChange) {
        const wrap = h('div', { class: 'card' });
        FIELDS.forEach(([k, label, type, ph]) => {
          wrap.appendChild(h('label', { class: 'inv-l', for: 'inv-' + k }, label));
          const el = type === 'input' ? h('input', { class: 'field', id: 'inv-' + k, placeholder: ph, maxLength: k === 'name' ? 40 : 120 })
            : h('textarea', { class: 'field', id: 'inv-' + k, placeholder: ph, rows: 3 });
          el.setAttribute('data-k', k);
          el.value = obj[k] || '';
          el.addEventListener('input', () => { obj[k] = el.value; onChange(); });
          wrap.appendChild(el);
        });
        return wrap;
      }

      // ---------- read / edit / delete / share ----------
      const findGame = (id) => lib.find((g) => g.id === id);

      function shareText(g) {
        const lines = [g.name.toUpperCase(), 'A game by ' + (g.by || '?') + (g.date ? ', ' + g.date : ''), ''];
        if (g.players) lines.push('Players: ' + g.players);
        if (g.needs) lines.push('You need: ' + g.needs);
        [['How to set up', g.setup], ['On your turn', g.turn], ['How to win', g.win], ['Special rules', g.special], ['Designer’s note', g.note]]
          .forEach(([k, v]) => { if (v) lines.push('', k + ':', v); });
        return lines.join('\n');
      }

      async function share(g, msg) {
        const text = shareText(g);
        msg.style.color = '';
        if (navigator.share) {
          try { await navigator.share({ title: g.name, text }); msg.textContent = 'Shared.'; return; } catch (e) {
            if (e && e.name === 'AbortError') return;
          }
        }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); msg.textContent = 'Copied. Paste it into a message or note.'; return; }
        } catch (e) { /* fall through */ }
        const ta = h('textarea', { class: 'field', style: 'position:fixed;top:0;left:0;opacity:0' });
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        ta.remove();
        if (ok) { msg.textContent = 'Copied. Paste it into a message or note.'; return; }
        // Last resort: show the text so it can be selected by hand.
        const box = h('textarea', { class: 'field mt', rows: 8, readOnly: true });
        box.value = text;
        msg.textContent = 'Copy this text:';
        msg.after(box);
      }

      function readView(id) {
        stopTimers();
        const g = findGame(id);
        if (!g) return home();
        TD.clear(root);
        top();
        const book = h('article', { class: 'inv-book' },
          h('div', { class: 'inv-crest', html: CREST }),
          h('h1', null, g.name || 'Untitled game'),
          h('div', { class: 'by' }, 'A game by ' + (g.by || '?') + (g.date ? ' · ' + g.date : '')),
          h('div', { class: 'meta' }, g.players ? h('span', null, '👥 ' + g.players + ' players') : null, g.needs ? h('span', null, '🧰 ' + g.needs) : null));
        [['How to set up', g.setup], ['On your turn', g.turn], ['How to win', g.win], ['Special rules', g.special]].forEach(([k, v]) => {
          if (v) { book.appendChild(h('h3', null, k)); book.appendChild(h('p', null, v)); }
        });
        if (g.note) book.appendChild(h('div', { class: 'note' }, h('b', null, 'Designer’s note: '), g.note));
        root.appendChild(book);
        const msg = h('div', { class: 'inv-msg' });
        const actions = h('div', { class: 'row center mt' },
          h('button', { class: 'btn primary big', onclick: () => share(g, msg) }, '📤 Share'),
          h('button', { class: 'btn', onclick: () => editView(id) }, '✏️ Edit'),
          h('button', { class: 'btn ghost', onclick: () => confirmBox(after, 'Delete “' + (g.name || 'this game') + '” for good?', () => {
            lib = lib.filter((x) => x.id !== id); saveLib(); TD.beep('bad'); home();
          }) }, '🗑️ Delete'));
        const after = h('div', null, actions, msg);
        root.appendChild(after);
        if (g.playtest && (g.playtest.best || g.playtest.confused || g.playtest.choice || g.playtest.wish || g.playtest.change || g.playtest.changes || g.playtest.fun || g.playtest.problem)) {
          const p = g.playtest;
          const det = h('details', { class: 'card mt' }, h('summary', null, '🗒️ Notes from playing it'));
          [['😀 Was it fun?', p.fun], ['🔧 What went wrong', p.problem], ['⭐ Best moment', p.best], ['❓ Confusing', p.confused], ['🤔 Real choices?', p.choice], ['📜 Wishes', p.wish], ['⏱️ Length', p.length], ['🔧 Change to try', p.change], ['✅ What changed', p.changes]]
            .forEach(([k, v]) => { if (v) det.appendChild(h('div', { class: 'inv-fb' }, h('b', null, k), v)); });
          if (g.kit) det.appendChild(h('div', { class: 'inv-fb' }, h('b', null, '🧰 The kit'),
            [g.kit.materials, g.kit.goal, g.kit.twist, g.kit.theme].filter(Boolean).join(' · ')));
          root.appendChild(det);
        }
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: home }, '‹ All games')));
      }

      function editView(id) {
        stopTimers();
        const g = findGame(id);
        if (!g) return home();
        TD.clear(root);
        top();
        const copy = Object.assign({}, g);
        root.appendChild(h('h2', null, '✏️ Edit ' + (g.name || 'game')));
        root.appendChild(formEl(copy, () => {}));
        const msg = h('div', { class: 'inv-msg' });
        root.appendChild(msg);
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn sun big', onclick: () => {
            if (!(copy.name || '').trim()) { msg.style.color = 'var(--coral)'; msg.textContent = 'The game needs a name.'; return; }
            Object.assign(g, trimForm(copy), { updated: Date.now() });
            saveLib(); TD.beep('good'); readView(id);
          } }, '💾 Save changes'),
          h('button', { class: 'btn ghost', onclick: () => readView(id) }, 'Cancel')));
      }

      home();
      return () => { stopTimers(); tour.stop(); };
    },
  });
})();
