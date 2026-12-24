// games/pig.js — Pig, the dice game of pushing your luck. 2–3 players, pass the iPad.
// Medium: one die. Advanced: two dice (a 1 loses the turn, double 1s lose everything, doubles must roll again).
// Optional Thinking panel: chance of busting and the exact average change from one more roll.
(function () {
  'use strict';

  // Pip positions on a 3x3 grid (0..8, row by row).
  const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

  // Small flat die as an SVG string, for the rules diagrams.
  function dieSvg(v, x, y, s, bad) {
    let out = `<g transform="translate(${x},${y})"><rect x="1" y="3" width="${s}" height="${s}" rx="${s * 0.18}" fill="#c9bba3"/>` +
      `<rect x="0" y="0" width="${s}" height="${s}" rx="${s * 0.18}" fill="#fffaf0" stroke="${bad ? '#e4572e' : '#b9a98d'}" stroke-width="${bad ? 3 : 1.5}"/>`;
    for (const p of PIPS[v]) {
      const cx = s * (0.25 + 0.25 * (p % 3)), cy = s * (0.25 + 0.25 * Math.floor(p / 3));
      out += `<circle cx="${cx}" cy="${cy}" r="${s * (v === 1 ? 0.12 : 0.085)}" fill="${v === 1 ? '#d13b2a' : '#23303a'}"/>`;
    }
    return out + '</g>';
  }

  const RULES_SVG = `<svg class="rd-pig" viewBox="0 0 340 210" role="img" aria-label="Two example turns">
    <text x="0" y="16" class="rd-h">Shakti's turn</text>
    ${dieSvg(4, 0, 26, 36)}${dieSvg(6, 44, 26, 36)}${dieSvg(3, 88, 26, 36)}
    <text x="134" y="50">4 + 6 + 3 = 13</text>
    <rect x="252" y="27" width="86" height="32" rx="10" fill="#2a9d8f"/><text x="295" y="49" text-anchor="middle" style="fill:#fff" font-weight="800">Bank 13</text>
    <text x="0" y="88" class="rd-s">She banks. Her score goes from 0 to 13.</text>
    <text x="0" y="122" class="rd-h">Appa's turn</text>
    ${dieSvg(5, 0, 132, 36)}${dieSvg(2, 44, 132, 36)}${dieSvg(1, 88, 132, 36, true)}
    <text x="134" y="156">5 + 2, then a 1</text>
    <text x="252" y="156" style="fill:#e4572e" font-weight="800">Lost 7</text>
    <text x="0" y="194" class="rd-s">He rolled once too often. His score stays at 0.</text>
  </svg>`;

  const HR = '<hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">';
  const RULES = `
    <h3>Goal</h3>
    <p class="goal">Be the first to reach 100 points, or 50 in a short game.</p>
    <h3>Setting up</h3>
    <p>You need this iPad and 2 or 3 players. Type your names, then tap Start.</p>
    <p><b>Medium</b>: you roll one die. <b>Advanced</b>: you roll two dice, with two extra rules.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap <b>Roll</b>. The number goes into your <b>turn total</b> (your points for this turn).</li>
      <li>Roll again as many times as you like.</li>
      <li>If you roll a 1, you lose your turn total. Your turn ends.</li>
      <li>Tap <b>Bank</b> to stop. Your turn total joins your score and is safe.</li>
      <li>Everyone else: before each roll, shout "Roll!" or "Bank!"</li>
    </ol>
    <p><b>Advanced (two dice):</b> add both dice together. A 1 on one die loses your turn total. A 1 on both dice sends your whole score back to 0. Doubles (like 4 and 4) mean you must roll again.</p>
    <h3>How to win</h3>
    <p class="win">Reach the target first. You win straight away, without banking.</p>
    <h3>Example</h3>
    ${RULES_SVG}
    <ul>
      <li>Shakti rolls 4, then 6, then 3. Her turn total is 4 + 6 + 3 = 13.</li>
      <li>She taps Bank. Her score goes from 0 to 13.</li>
      <li>Appa rolls 5, then 2. His turn total is 7.</li>
      <li>Then he rolls a 1. He loses the 7. His score stays at 0.</li>
    </ul>
    ${HR}
    <h3>Tips</h3>
    <ul>
      <li>Before your turn, pick a <b>bank number</b>: "I bank when I have ___."</li>
      <li>Some players bank at 10. Some keep going to 30. Which works better?</li>
      <li>At the end, the iPad shows what everyone banked. Compare your plans.</li>
      <li>Should your bank number change when someone is close to winning?</li>
    </ul>
    <h3>Head starts</h3>
    <p>Pig has no head-start button. The grown-up says it out loud: "I bank as soon as I have 15." The child can roll as long as she likes.</p>
    <p>You can also set <b>Thinking panel for: Shakti</b>. Then only Shakti sees the chances on her turns.</p>
    <h3>The maths inside</h3>
    <p>With one die, each roll has a 1 in 6 chance of a 1. The bigger your turn total, the more one bad roll costs. At some turn total, one more roll stops being worth it. Can you find that number?</p>
    <p>Test it: turn on the <b>Thinking panel</b> and set "My plan: bank at". Then tap <b>Test</b>. The iPad plays 5,000 pretend games with your plan. It counts how many turns it takes to win. Guess first, then test a few bank numbers.</p>
    <details><summary><b>For grown-ups (spoiler)</b></summary>
    <p>The faces 2 to 6 add up to 20. One more roll gains 20 ÷ 6 points on average, but loses your turn total (call it T) 1 time in 6. The average change is (20 − T) ÷ 6, which is more than zero while T is under 20. So "bank at 20" is a good simple plan. With two dice, 11 of the 36 ways the dice can land contain a 1, and the Thinking panel works out the same kind of average.</p>
    <p>Near the end of the game, the plan changes. A common improvement: if you need fewer than 20 points to win, keep rolling until you reach the target. If someone else is about to win, roll for more than 20.</p></details>
    <h3>Did you know?</h3>
    <p>Mathematicians used computers to find the very best way to play Pig. The best plan changes near the end, depending on who is ahead.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Make 6 the bad number instead of 1. Does the best bank number change?</li>
      <li>Equal turns: when someone reaches the target, everyone else gets one last turn.</li>
    </ul>`;

  // Talk-about-it questions; `when` keeps a question to the settings it fits.
  const DEBRIEF = [
    { q: 'Which bank number did you use? Did it work?' },
    { q: 'Was there a turn where you should have stopped sooner? Or kept going?' },
    { q: 'Did being far ahead or far behind change how you played?' },
    { q: 'Was this game won by luck or by choices? Some of each?' },
    { q: 'Two dice: did doubles help you or hurt you? Why?', when: (o) => o.two },
    { q: 'Did the Thinking panel change a choice you made? Which one?', when: (o) => o.thinkUsed },
  ];

  // ---------- pure game logic (exposed for tests) ----------
  function newState(players, level, target, starter) {
    return { players, level, target, starter, turn: starter, scores: players.map(() => 0), tt: 0, rolls: [], must: false, hist: [], over: false, winner: -1,
      stats: players.map(() => ({ banks: [], lost: [] })) };
  }
  function endTurn(S, result, pts) {
    // Per-player record for the end-of-game summary: what each player banked, and what they lost to a 1.
    if (!S.stats) S.stats = S.players.map(() => ({ banks: [], lost: [] }));
    const st = S.stats[S.turn];
    if (st) {
      if (result === 'bank') st.banks.push(pts);
      else if (result === 'bust' || result === 'wipe') st.lost.push(S.tt);
      if (result === 'wipe') st.wipes = (st.wipes || 0) + 1;
    }
    S.hist.push({ p: S.turn, rolls: S.rolls, result, pts });
    if (S.hist.length > 40) S.hist.shift();
    S.rolls = []; S.tt = 0; S.must = false;
    if (!S.over) S.turn = (S.turn + 1) % S.players.length;
  }
  // Apply one roll. Returns an event describing what happened.
  function step(S, dice) {
    const p = S.turn;
    S.rolls.push(dice.slice());
    const ones = dice.filter((d) => d === 1).length;
    if (dice.length === 2 && ones === 2) {
      const ev = { type: 'wipe', lost: S.tt, lostScore: S.scores[p], p };
      S.scores[p] = 0; endTurn(S, 'wipe', 0); return ev;
    }
    if (ones) { const ev = { type: 'bust', lost: S.tt, p }; endTurn(S, 'bust', 0); return ev; }
    const sum = dice.reduce((a, b) => a + b, 0);
    S.tt += sum;
    S.must = dice.length === 2 && dice[0] === dice[1];
    if (S.scores[p] + S.tt >= S.target) {
      const pts = S.tt;
      S.scores[p] += S.tt; S.over = true; S.winner = p; endTurn(S, 'win', pts);
      return { type: 'win', sum, p };
    }
    return { type: 'add', sum, doubles: S.must, p };
  }
  function bank(S) {
    if (S.over || S.must || S.tt === 0) return null;
    const p = S.turn, pts = S.tt;
    S.scores[p] += pts; endTurn(S, 'bank', pts);
    return { type: 'bank', pts, p };
  }
  // Exact average change of the turn total from one more roll: returns {num, den} and the break-even T.
  function odds(level, T, S) {
    if (level === 'advanced') return { bust: [11, 36], wipe: [1, 36], num: 200 - 11 * T - S, den: 36, even: (200 - S) / 11 };
    return { bust: [1, 6], wipe: null, num: 20 - T, den: 6, even: 20 };
  }

  // Solo experiment: always bank at `at`. Returns the average number of turns to reach `target` over `games` games.
  function simulate(level, at, target, games, rnd) {
    rnd = rnd || (() => 1 + Math.floor(Math.random() * 6));
    let turns = 0;
    for (let g = 0; g < games; g++) {
      let score = 0, n = 0;
      while (score < target && n < 2000) {
        n++;
        let tt = 0, must = false;
        for (;;) {
          const d = level === 'advanced' ? [rnd(), rnd()] : [rnd()];
          const ones = d.filter((x) => x === 1).length;
          if (d.length === 2 && ones === 2) { score = 0; break; }
          if (ones) break;
          tt += d[0] + (d[1] || 0);
          must = d.length === 2 && d[0] === d[1];
          if (score + tt >= target) { score += tt; break; }
          if (tt >= at && !must) { score += tt; break; }
        }
      }
      turns += n;
    }
    return turns / games;
  }

  TD.register({
    id: 'pig',
    title: 'Pig',
    icon: '🐷',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    blurb: 'Roll and roll again, but a 1 wipes out your turn. When do you stop?',
    rules: RULES,
    skills: ['strategy', 'numbers'],
    coach: [
      'What is your turn total now? What would losing it cost you?',
      'What is your bank number? Why that number?',
      'How far is everyone from the target? Should that change your plan?',
      'With one die, what is the chance the next roll is a 1?',
      'If you were far behind, would you roll more or less? Why?',
      'Two dice: you rolled doubles. What does that mean for you now?',
    ],
    debrief: DEBRIEF.map((x) => x.q),
    _test: { newState, step, bank, odds, simulate },

    mount(root) {
      const { h } = TD;
      const SAVE = 'pig:game';
      let level = TD.store.get('pig:level', 'medium');
      let target = TD.store.get('pig:target', 100);
      // Thinking panel per player: 'all' | 'none' | a player's name. Older saves kept a true/false 'pig:think'.
      let hintsFor = TD.store.get('pig:hintsFor', null);
      if (hintsFor === null) hintsFor = TD.store.get('pig:think', false) ? 'all' : 'none';
      const setHints = (v) => { hintsFor = v; TD.store.set('pig:hintsFor', v); };
      let guideNow = false;
      // Close a running guide or its offer card without marking it seen (older cores: click its Skip).
      const dropGuide = () => {
        if (TD.guideCancel) { TD.guideCancel(); return; }
        document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove()); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
      let endPlay = null; // stops the running game's animations and callbacks (Play again, Change players, leaving)
      let plan = TD.store.get('pig:plan', 20);
      const tests = {}; // experiment results for this visit only: key level:target:at -> average turns
      injectCss();

      function seg(options, value, onPick) {
        const el = h('div', { class: 'seg' });
        const draw = (v) => {
          TD.clear(el);
          options.forEach(([k, label]) => el.appendChild(h('button', { class: 'seg-btn' + (k === v ? ' on' : ''), onclick: () => { onPick(k); draw(k); } }, label)));
        };
        draw(value);
        return el;
      }

      function setup() {
        dropGuide();
        if (endPlay) endPlay();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && !saved.over) {
          root.appendChild(h('div', { class: 'card pg-resume' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(', ') + '. Playing to ' + saved.target + '.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.starter, saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium: one die'], ['advanced', 'Advanced: two dice']], level, (v) => { level = v; TD.store.set('pig:level', v); }),
            h('p', { class: 'muted small mt' }, 'Two dice add more points, and a double 1 sends your score back to 0.')),
          h('div', null, h('h3', null, 'Play to'),
            seg([[100, '100 points'], [50, '50 points (short)']], target, (v) => { target = v; TD.store.set('pig:target', v); }),
            h('p', { class: 'muted small mt' }, 'The first player to reach this score wins. 50 takes about half as long.')),
          h('div', null, h('h3', null, 'Thinking panel for'),
            seg([['all', 'Everyone'], ...[...new Set([TD.names()[0], hintsFor])].filter((n) => n !== 'all' && n !== 'none').map((n) => [n, n]), ['none', 'Nobody']], hintsFor, setHints),
            h('p', { class: 'muted small mt' }, 'Shows the chance of losing on each roll, on that player\'s turns. You can change it during the game.')));
        const wrap = TD.playerSetup(root, { id: 'pig', min: 2, max: 3, extra }, (ps) => play(ps, 0, null));
        wrap.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => { guideNow = true; const st = wrap.querySelector('.btn.primary.big'); if (st) st.click(); } }, '👀 Show me how')));
      }

      function play(players, starter, saved) {
        dropGuide();
        if (endPlay) endPlay();
        let alive = true;
        const timers = [];
        const later = (fn, ms) => timers.push(setTimeout(fn, ms));
        const onResize = () => { if (!busy) restDice(lastRoll()); };
        endPlay = () => { alive = false; endPlay = null; timers.forEach(clearTimeout); window.removeEventListener('resize', onResize); if (TD.fx) TD.fx.skip(); };
        TD.clear(root);
        const S = saved || newState(players, level, target, starter);
        S.players = players;
        const two = S.level === 'advanced';
        let busy = false, showAvg = false, rig = false;
        // Is the Thinking panel on for whoever is playing now? A name nobody here has counts as everyone.
        const thinkOn = () => hintsFor === 'all' || (hintsFor !== 'none' && (players[S.turn].name === hintsFor || !players.some((q) => q.name === hintsFor)));
        const save = () => (S.over ? TD.store.del(SAVE) : TD.store.set(SAVE, S));

        // --- dice: TD.fx.dice tumbles them across a felt tray and settles them in about a second ---
        const nDice = two ? 2 : 1;
        const diceBox = h('div', { class: 'pg-dice', role: 'img' });
        const ttNum = h('div', { class: 'pg-tt-num' }, '0');
        const ttBox = h('div', { class: 'pg-tt' }, h('div', { class: 'pg-tt-label' }, 'Turn total'), ttNum);
        const tray = h('div', { class: 'pg-tray' }, diceBox, ttBox);
        const dieSize = () => {
          const W = diceBox.clientWidth || 260, H = diceBox.clientHeight || 150;
          return Math.round(Math.max(40, Math.min(96, H * 0.62, W / (nDice * 1.45 + 0.5))));
        };
        // A rolled 1 shows red pips, as on the rule-book dice.
        const markOnes = () => diceBox.querySelectorAll('.td-die').forEach((d) => d.classList.toggle('pg-one', d.getAttribute('aria-label') === '1'));
        // Dice at rest (first paint, resume, a turned iPad): an instant throw with no sound.
        const restDice = (vals) => {
          if (!TD.fx) return;
          const sp = TD.fx.speed; TD.fx.speed = 0;
          try { TD.fx.dice(diceBox, nDice, { values: vals, size: dieSize(), sound: null }); } finally { TD.fx.speed = sp; }
          markOnes();
        };
        const throwDice = (vals) => {
          if (!TD.fx) return Promise.resolve(vals);
          diceBox.querySelectorAll('.td-die').forEach((d) => d.classList.remove('pg-one'));
          return TD.fx.dice(diceBox, nDice, { values: vals, size: dieSize(), from: two ? 'left' : 'right' }).then(() => { markOnes(); return vals; });
        };
        const lastRoll = () => S.lastDice || (two ? [5, 2] : [6]);

        const bar = TD.scorebar(players);
        const banner = TD.turnBanner();
        const track = h('div', { class: 'pg-track' });
        const chips = h('div', { class: 'pg-chips' });
        const msg = h('div', { class: 'pg-msg' }, '');
        const rollBtn = h('button', { class: 'btn primary big pg-roll', onclick: roll }, '🎲 Roll');
        const bankBtn = h('button', { class: 'btn sun big pg-bank', onclick: doBank }, 'Bank');
        const btnRow = h('div', { class: 'row center pg-btns' }, rollBtn, bankBtn);
        // Cycles: everyone → each player → nobody.
        const thinkBtn = h('button', { class: 'btn ghost pg-think-btn', onclick: () => {
          const opts = ['all', ...players.map((q) => q.name), 'none'];
          const k = opts.indexOf(hintsFor);
          setHints(opts[(k < 0 ? 0 : k + 1) % opts.length]); paint();
        } });
        const thinkPanel = h('div', { class: 'pg-think' });
        const hist = h('div', { class: 'pg-hist' });
        const sumBox = h('div', { class: 'card pg-sum' });
        const over = h('div', { class: 'game-over hidden mt' }, sumBox,
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { TD.store.del(SAVE); play(players.slice(1).concat(players[0]), 0, null); } }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));

        // Two columns in iPad landscape: the race and the dice on the left, the Thinking panel and the turn list on
        // the right (it scrolls on its own), so the scores and the track never leave the screen.
        root.appendChild(h('div', { class: 'pg-play' },
          h('div', { class: 'pg-main' }, bar, track, banner, tray, chips, msg, btnRow, over),
          h('div', { class: 'pg-side' }, h('div', { class: 'row center' }, thinkBtn), thinkPanel, hist)));

        // ---- motion: every roll and bank is seen on the board, and the next tap waits for it ----
        const FX = TD.fx;
        const scoreEl = (i) => bar.querySelectorAll('.pscore b')[i];
        const pawnAt = (i) => { const c = track.querySelector('.pg-pawn[data-i="' + i + '"]'); return c && FX ? FX.where(c) : null; };
        const slidePawn = (i, from) => { const c = track.querySelector('.pg-pawn[data-i="' + i + '"]'); return c && from && FX ? FX.move(c, null, { from, duration: 0.4, lift: 1 }) : null; };
        const countTo = (el, a, b, d) => (FX ? FX.count(el, a, b, { duration: d }) : ((el.textContent = String(b)), Promise.resolve()));
        // A rolled 1: the turn total shakes and drains to 0.
        function loseTT(from) {
          ttBox.classList.add('lost');
          if (TD.sound) TD.sound('nope');
          const shake = FX ? FX.shake(ttNum, { px: 9 }) : Promise.resolve();
          return shake.then(() => countTo(ttNum, from, 0, 0.4)).then(() => FX && FX.wait(150)).then(() => ttBox.classList.remove('lost'));
        }
        // Banking: the turn total flies into the player's score, which rolls up.
        function flyToScore(i, pts, from) {
          const sc = scoreEl(i), col = players[i].color;
          const fly = FX ? FX.arc({ html: '<span class="pg-fly-in" style="background:' + col + '">+' + pts + '</span>', size: 56, cls: 'pg-fly' }, ttNum, sc, { duration: 0.45, scale: 1.1, height: 24 }) : Promise.resolve();
          return Promise.all([fly, countTo(ttNum, pts, 0, 0.35)])
            .then(() => { if (TD.sound) TD.sound('place'); return countTo(sc, from, from + pts, 0.4); })
            .then(() => FX && FX.pop(sc.parentNode, { scale: 1.08 }));
        }
        // A tap on the dice while they roll finishes the roll at once.
        diceBox.addEventListener('click', () => { if (busy && FX) FX.skip(); });

        function roll() {
          if (busy || S.over) return;
          busy = true;
          let vals = Array.from({ length: nDice }, () => 1 + TD.rand(6));
          if (rig) { rig = false; vals = two ? [4, 2 + TD.rand(2)] : [3 + TD.rand(4)]; } // the guided first roll shows a normal roll
          const fromTT = S.tt, who = S.turn, fromScore = S.scores[who];
          paintButtons();
          msg.className = 'pg-msg';
          msg.textContent = '🎲 Rolling…';
          throwDice(vals).then(() => {
            if (!alive) return null;
            S.lastDice = vals;
            const ev = step(S, vals);
            save();
            const p = players[ev.p];
            const pawn0 = pawnAt(ev.p);
            let motion;
            // The end card never waits on a tween alone: if frames stall (Low Power Mode, a half-hidden tab), it
            // still comes about 2.2 s after the winning roll.
            if (ev.type === 'win') later(() => { if (!alive) return; if (busy) { busy = false; if (FX) FX.skip(); paint(); } showEnd(); }, 2200);
            if (ev.type === 'add') {
              msg.textContent = '🎲 +' + ev.sum + (ev.doubles ? '. Doubles: tap Roll again.' : '. Tap Roll again, or Bank to keep ' + S.tt + '.');
              motion = countTo(ttNum, fromTT, S.tt, 0.35).then(() => FX && FX.pop(ttNum, { scale: 1.12 }));
            } else if (ev.type === 'bust') {
              msg.className = 'pg-msg bad';
              msg.textContent = (ev.lost ? `🎲 A 1. ${p.name} loses ${ev.lost} point${ev.lost === 1 ? '' : 's'}.` : `🎲 A 1. No points for ${p.name} this turn.`) + ` ${players[S.turn].name}, tap Roll.`;
              motion = loseTT(fromTT);
            } else if (ev.type === 'wipe') {
              msg.className = 'pg-msg bad';
              msg.textContent = `Double 1s. ${p.name}'s score goes back to 0. ${players[S.turn].name}, tap Roll.`;
              motion = Promise.all([loseTT(fromTT), countTo(scoreEl(ev.p), fromScore, 0, 0.5)]);
            } else {
              const pts = S.scores[ev.p] - fromScore;
              msg.className = 'pg-msg good';
              msg.textContent = `${p.name} reaches ${S.scores[ev.p]}.`;
              motion = countTo(ttNum, fromTT, pts, 0.3).then(() => flyToScore(ev.p, pts, fromScore));
            }
            return motion.then(() => {
              if (!alive) return null;
              busy = false;
              paint();
              const slid = ev.type === 'wipe' || ev.type === 'win' ? slidePawn(ev.p, pawn0) : null;
              if (ev.type !== 'win') return slid;
              // The win is seen on the board first: the winner's score glows, a few dots drift out, then the card.
              const cell = scoreEl(ev.p).parentNode;
              if (FX) { FX.glowLine([cell], p.color, { sound: 'chime' }); FX.burst(cell, p.color); }
              return (FX ? FX.wait(900) : Promise.resolve()).then(showEnd);
            });
          });
        }

        let ended = false;
        function showEnd() {
          if (!alive || !S.over || ended) return;
          ended = true;
          const p = players[S.winner];
          const lastT = S.hist[S.hist.length - 1];
          const others = players.map((q, i) => (i === S.winner ? null : q.name + ' had ' + S.scores[i])).filter(Boolean).join(', ');
          TD.gameOver({ title: p.name + ' wins!', sub: `${p.name} reached ${S.scores[S.winner]} 🏁 with a turn of ${lastT ? lastT.pts : 0}. ${others}.`, color: p.color, winner: p, players,
            questions: questions() });
        }
        // Talk-about-it questions that fit this game's settings, then the general ones.
        function questions() {
          const thinkUsed = hintsFor !== 'none';
          const own = DEBRIEF.filter((x) => !x.when || x.when({ two, thinkUsed, n: players.length })).map((x) => x.q);
          return TD.shuffle(own).concat(TD.shuffle(TD.DEBRIEF || []));
        }

        function doBank() {
          if (busy) return;
          const who = S.turn, fromScore = S.scores[who], pawn0 = pawnAt(who);
          const ev = bank(S);
          if (!ev) return;
          busy = true;
          save();
          paintButtons();
          // The banner moves to the next player at once, so it agrees with the line below it.
          const nx = players[S.turn];
          banner.set(nx, nx.name + "'s turn: tap Roll");
          tray.style.setProperty('--pc', nx.color);
          msg.className = 'pg-msg good';
          msg.textContent = `${players[ev.p].name} banks ${ev.pts}. Score: ${S.scores[ev.p]}. ${players[S.turn].name}, tap Roll.`;
          flyToScore(ev.p, ev.pts, fromScore).then(() => {
            if (!alive) return;
            busy = false;
            paint();
            slidePawn(ev.p, pawn0);
          });
        }

        function paintButtons() {
          btnRow.classList.toggle('hidden', S.over);
          thinkBtn.classList.toggle('hidden', S.over);
          rollBtn.disabled = busy || S.over;
          bankBtn.disabled = busy || S.over || S.must || S.tt === 0;
          bankBtn.textContent = S.must ? 'Roll again' : 'Bank' + (S.tt ? ' ' + S.tt : '');
        }

        function paintTrack() {
          // One lane per player, so pawns on the same score never hide each other.
          const n = players.length, LH = 26, TOP = 8, H = TOP + n * LH + 20;
          const W = window.innerWidth < 600 ? 400 : 600, X0 = 92, X1 = W - 44; // narrower drawing on a phone keeps names readable
          const x = (v) => X0 + (X1 - X0) * Math.min(v, S.target) / S.target;
          const yb = TOP + n * LH;
          let s = `<svg viewBox="0 0 ${W} ${H}" class="pg-track-svg" aria-hidden="true">
            <rect x="${X0 - 14}" y="${TOP - 3}" width="${X1 - X0 + 28}" height="${n * LH + 6}" rx="12" fill="#efe4cf" stroke="#d9c7a3"/>`;
          for (let v = 0; v <= S.target; v += 10) {
            s += `<line x1="${x(v)}" y1="${TOP}" x2="${x(v)}" y2="${yb}" stroke="#d9c7a3" stroke-width="${v % 50 ? 1 : 2}"/>`;
            if (v % (W < 600 && S.target > 50 ? 20 : 10) === 0) s += `<text x="${x(v)}" y="${yb + 17}" text-anchor="middle" font-size="13" font-weight="700" fill="#8a7a5c">${v}</text>`;
          }
          s += `<line x1="${x(S.target)}" y1="${TOP - 3}" x2="${x(S.target)}" y2="${yb + 3}" stroke="#23303a" stroke-width="3" stroke-dasharray="4 3"/>`;
          s += `<text x="${X1 + 30}" y="${TOP + n * LH / 2 + 8}" font-size="22" text-anchor="middle">🏁</text>`;
          players.forEach((p, i) => {
            const cy = TOP + LH * i + LH / 2, on = i === S.turn && !S.over;
            const nm = p.name.length > 9 ? p.name.slice(0, 8) + '…' : p.name;
            s += `<text x="${X0 - 22}" y="${cy + 5}" text-anchor="end" font-size="15" font-weight="800" fill="${p.color}">${TD.esc(nm)}</text>`;
            s += `<line x1="${X0}" y1="${cy}" x2="${x(S.scores[i])}" y2="${cy}" stroke="${p.color}" stroke-width="5" stroke-linecap="round" opacity=".45"/>`;
            if (on && S.tt) {
              s += `<line x1="${x(S.scores[i])}" y1="${cy}" x2="${x(S.scores[i] + S.tt)}" y2="${cy}" stroke="${p.color}" stroke-width="3" stroke-dasharray="4 4"/>` +
                `<circle cx="${x(S.scores[i] + S.tt)}" cy="${cy}" r="8" fill="#fff" stroke="${p.color}" stroke-width="3"/>`;
            }
            s += `<circle class="pg-pawn" data-i="${i}" cx="${x(S.scores[i])}" cy="${cy}" r="${on ? 11 : 9}" fill="${p.color}" stroke="#fff" stroke-width="3"/>`;
          });
          track.innerHTML = s + '</svg>';
        }

        // Every way the dice can land, so the chance can be counted. One die: six faces, the 1 in red. Two dice: a 6 × 6
        // grid (first die across, second down); the 11 squares with a 1 are red, the darker corner is double 1s.
        function chancePic() {
          const C = two ? 26 : 40, L = two ? 18 : 0;
          const W = L + 6 * C, H = two ? L + 6 * C : C;
          let s = `<svg viewBox="0 0 ${W + 2} ${H + 2}" class="pg-chance-svg" role="img" aria-label="${two ? '11 of the 36 squares have a 1' : '1 of the 6 faces is a 1'}">`;
          const box = (x, y, fill, stroke, txt, col) => `<rect x="${x + 1.5}" y="${y + 1.5}" width="${C - 3}" height="${C - 3}" rx="${C * 0.2}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>` +
            `<text x="${x + C / 2}" y="${y + C / 2 + (two ? 4.5 : 7)}" text-anchor="middle" font-size="${two ? 12 : 19}" font-weight="800" fill="${col}">${txt}</text>`;
          if (!two) {
            for (let f = 1; f <= 6; f++) s += box((f - 1) * C, 0, f === 1 ? '#d13b2a' : '#fffaf0', f === 1 ? '#9d2318' : '#cdbd9f', f, f === 1 ? '#fff' : '#23303a');
          } else {
            for (let a = 1; a <= 6; a++) {
              s += `<text x="${L + (a - 0.5) * C}" y="13" text-anchor="middle" font-size="12" font-weight="800" fill="${a === 1 ? '#c2401f' : '#8a7a5c'}">${a}</text>`;
              s += `<text x="8" y="${L + (a - 0.5) * C + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${a === 1 ? '#c2401f' : '#8a7a5c'}">${a}</text>`;
              for (let b = 1; b <= 6; b++) {
                const one = a === 1 || b === 1, both = a === 1 && b === 1;
                s += box(L + (a - 1) * C, L + (b - 1) * C, both ? '#9d2318' : one ? '#f4a99a' : '#fffaf0', one ? '#c2401f' : '#e0d4bd', one ? '' : a + b, '#5a4a30');
              }
            }
          }
          s += '</svg>';
          return h('div', { class: 'pg-chance' + (two ? ' two' : '') }, h('div', { html: s }),
            h('p', { class: 'small' }, two
              ? 'Every way two dice can land. Count the red squares: 11 of the 36 have a 1. The dark one is double 1s. The white squares show the sum.'
              : 'A die has 6 faces. Only 1 of them is a 1, so the chance is 1 in 6.'));
        }

        function fmt1(num, den) {
          const v = num / den;
          const r = Math.round(Math.abs(v) * 10) / 10;
          return (v > 0 ? '+' : v < 0 ? '−' : '') + r.toFixed(1);
        }

        function paintThink() {
          thinkBtn.textContent = '🧠 Thinking panel for: ' + (hintsFor === 'all' ? 'everyone' : hintsFor === 'none' ? 'nobody' : hintsFor);
          const on = thinkOn();
          thinkPanel.classList.toggle('hidden', !on || S.over);
          if (!on || S.over) return;
          const T = S.tt, Sc = S.scores[S.turn];
          const o = odds(S.level, T, Sc);
          const pct = (a, b) => Math.round(100 * a / b);
          const verdict = o.num > 0 ? 'On average, one more roll helps.' : o.num < 0 ? 'On average, one more roll costs you. The maths says bank.' : 'Exactly even: rolling and banking are worth the same on average.';
          const maxBar = 40;
          const fillW = Math.min(T, maxBar) / maxBar * 100, evenX = Math.min(o.even, maxBar) / maxBar * 100;
          const why = two
            ? `25 of the 36 ways to land have no 1. Together they add up to 200 points. 10 ways lose your turn total (${T}). 1 way (double 1s) also loses your score (${Sc}). Average change = (200 − 11 × ${T} − ${Sc}) ÷ 36.`
            : `The faces 2 to 6 add up to 20. A 1 loses your turn total (${T}). Average change = (20 − ${T}) ÷ 6.`;
          const need = S.target - Sc - T;
          TD.clear(thinkPanel);
          thinkPanel.appendChild(h('div', { class: 'pg-think-grid' },
            h('div', { class: 'pg-stat' }, h('span', null, 'Chance of losing your turn total on the next roll'),
              h('b', null, `${o.bust[0]} in ${o.bust[1]}`), h('small', null, 'about ' + pct(o.bust[0], o.bust[1]) + '%')),
            o.wipe ? h('div', { class: 'pg-stat' }, h('span', null, 'Chance of double 1s (score back to 0)'),
              h('b', null, `${o.wipe[0]} in ${o.wipe[1]}`), h('small', null, 'about ' + pct(o.wipe[0], o.wipe[1]) + '%')) : null,
            h('div', { class: 'pg-stat' }, h('span', null, 'Points you still need to reach ' + S.target),
              h('b', null, String(need)), h('small', null, T ? 'counting this turn' : 'this turn has not started'))));
          thinkPanel.appendChild(chancePic());
          // The average gain is the answer to "roll or bank?", so it waits behind a tap (question first).
          if (!showAvg) {
            thinkPanel.appendChild(h('div', { class: 'pg-ask' },
              h('p', { class: 'pg-verdict' }, T ? `Turn total ${T}. Roll or bank? Decide first, and say why.` : 'Roll to start your turn.'),
              h('button', { class: 'btn ghost', onclick: () => { showAvg = true; paintThink(); } }, 'Check the maths: average gain from one more roll')));
          } else {
            thinkPanel.appendChild(h('div', { class: 'pg-think-grid mt' },
              h('div', { class: 'pg-stat' }, h('span', null, 'Average change from one more roll'),
                h('b', { class: o.num > 0 ? 'pos' : o.num < 0 ? 'neg' : '' }, fmt1(o.num, o.den)), h('small', null, 'points'))));
            thinkPanel.appendChild(h('div', { class: 'pg-meter' },
              h('div', { class: 'pg-meter-fill', style: `width:${fillW}%` }),
              h('div', { class: 'pg-meter-even', style: `left:${evenX}%` }),
              h('div', { class: 'pg-meter-lab', style: `left:${evenX}%` }, 'break-even ' + (Number.isInteger(o.even) ? o.even : o.even.toFixed(1)))));
            thinkPanel.appendChild(h('p', { class: 'pg-verdict' }, verdict + (S.must ? ' (You rolled doubles, so you must roll anyway.)' : '')));
            thinkPanel.appendChild(h('p', { class: 'muted small' }, why + ' This average ignores the race: near the end, what you need to win matters too.'));
            thinkPanel.appendChild(h('button', { class: 'btn ghost', onclick: () => { showAvg = false; paintThink(); } }, 'Hide the average'));
          }
          // Your plan: a bank number to test.
          const says = S.must ? 'roll (doubles)' : T >= plan ? 'bank now' : 'keep rolling';
          thinkPanel.appendChild(h('div', { class: 'pg-plan' },
            h('span', { class: 'pg-plan-lab' }, 'My plan: bank at'),
            h('button', { class: 'btn ghost pg-pm', 'aria-label': 'Lower', onclick: () => { plan = Math.max(5, plan - 5); TD.store.set('pig:plan', plan); paintThink(); } }, '−'),
            h('b', { class: 'pg-plan-n' }, String(plan)),
            h('button', { class: 'btn ghost pg-pm', 'aria-label': 'Higher', onclick: () => { plan = Math.min(50, plan + 5); TD.store.set('pig:plan', plan); paintThink(); } }, '+'),
            h('span', { class: 'pg-plan-says' }, 'Turn total ' + T + ': your plan says ', h('b', null, says), '.')));
          const key = (at) => S.level + ':' + S.target + ':' + at;
          const rows = Object.keys(tests).filter((k) => k.startsWith(S.level + ':' + S.target + ':')).map((k) => [+k.split(':')[2], tests[k]]).sort((a, b) => a[0] - b[0]);
          const best = rows.length ? Math.min(...rows.map((r) => r[1])) : null;
          thinkPanel.appendChild(h('div', { class: 'pg-exp' },
            h('b', null, '🔬 Experiment'),
            h('p', { class: 'small' }, rows.length ? 'Fewer turns is better. Try a few more bank numbers. Can you explain the pattern?'
              : `Guess first: which bank number reaches ${S.target} in the fewest turns? Say it out loud, then test it.`),
            h('button', { class: 'btn ghost', onclick: () => { tests[key(plan)] = simulate(S.level, plan, S.target, 5000); TD.beep('tick'); paintThink(); } },
              `Test: bank at ${plan}, in 5,000 pretend games`),
            rows.length ? h('div', { class: 'pg-exp-rows' }, rows.map(([at, avg]) => h('div', { class: 'pg-exp-row' + (avg === best && rows.length > 1 ? ' best' : '') },
              h('span', null, 'Bank at ' + at), h('i', { style: `width:${Math.min(100, 100 * best / avg)}%` }), h('b', null, avg.toFixed(1) + ' turns')))) : null));
        }

        const miniDice = (r) => r.map((v) => h('span', { class: 'pg-mini' + (v === 1 ? ' one' : '') }, String(v)));
        const pairCls = two ? 'pg-pair two' : 'pg-pair';

        function paintHist() {
          TD.clear(hist);
          if (!S.hist.length) return;
          hist.appendChild(h('h3', null, 'Turns so far'));
          const list = h('div', { class: 'pg-hist-list' });
          S.hist.slice(-12).reverse().forEach((t) => {
            const p = players[t.p];
            const res = t.result === 'bank' ? 'banked ' + t.pts : t.result === 'win' ? 'reached the target' : t.result === 'wipe' ? 'double 1s: score to 0' : 'rolled a 1: lost the turn';
            list.appendChild(h('div', { class: 'pg-hist-row' + (t.result === 'bust' || t.result === 'wipe' ? ' bad' : '') },
              h('span', { class: 'dot', style: 'background:' + p.color }),
              h('b', null, p.name),
              h('span', { class: 'pg-hist-rolls' }, t.rolls.map((r) => h('span', { class: pairCls }, miniDice(r)))),
              h('span', { class: 'pg-hist-res' }, res)));
          });
          hist.appendChild(list);
        }

        // End of game: what everyone banked and lost, so the table can compare plans.
        function paintSummary() {
          TD.clear(sumBox);
          if (!S.stats) { sumBox.classList.add('hidden'); return; }
          const list = (a) => a.length <= 1 ? String(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
          sumBox.appendChild(h('h3', null, 'How everyone played'));
          players.forEach((p, i) => {
            const st = S.stats[i] || { banks: [], lost: [] };
            const parts = [];
            parts.push(st.banks.length ? 'banked ' + list(st.banks) + '.' : 'never banked.');
            const lost = st.lost.filter((x) => x > 0);
            if (lost.length) parts.push('Lost ' + list(lost) + ' to a 1.');
            if (st.wipes) parts.push('Double 1s sent the score back to 0' + (st.wipes > 1 ? ' ' + st.wipes + ' times.' : '.'));
            if (i === S.winner) { const last = S.hist[S.hist.length - 1]; if (last && last.result === 'win') parts.push('Won on a turn of ' + last.pts + '.'); }
            sumBox.appendChild(h('div', { class: 'pg-sum-row', style: '--pc:' + p.color }, h('b', null, p.name), ' ' + parts.join(' ')));
          });
          sumBox.appendChild(h('p', { class: 'small muted' }, 'Who banked big totals, and who banked small ones? Who lost the most to a 1? Which plan would you use next game?'));
        }

        function paint() {
          bar.update(S.scores, S.over ? -1 : S.turn);
          ttNum.textContent = S.tt;
          tray.style.setProperty('--pc', players[S.over ? S.winner : S.turn].color);
          if (S.over) {
            const w = players[S.winner];
            banner.set(w, w.name + ' wins with ' + S.scores[S.winner] + ' points!');
            over.classList.remove('hidden');
            paintSummary();
          } else {
            const p = players[S.turn];
            banner.set(p, S.must ? p.name + ': doubles, so roll again' : S.tt ? p.name + ': roll again, or bank ' + S.tt : p.name + "'s turn: tap Roll");
          }
          TD.clear(chips);
          if (S.rolls.length && !S.over) {
            chips.appendChild(h('span', { class: 'muted small' }, 'This turn:'));
            S.rolls.forEach((r) => chips.appendChild(h('span', { class: pairCls }, miniDice(r))));
            // The running addition, written out: 5 + 5 + 6 = 16 (with two dice, each throw's sum).
            const sums = S.rolls.map((r) => r.reduce((a, b) => a + b, 0));
            if (sums.length > 1) chips.appendChild(h('span', { class: 'pg-sumline' }, sums.join(' + ') + ' = ' + S.tt));
          } else if (!S.over) {
            chips.appendChild(h('span', { class: 'muted small' }, 'Tap Roll to start. Everyone else: shout "Roll!" or "Bank!" before each roll.'));
          }
          paintTrack();
          paintButtons();
          paintThink();
          paintHist();
        }

        paint();
        restDice(lastRoll());
        window.addEventListener('resize', onResize);
        if (saved) { msg.textContent = 'Welcome back.'; }

        // Guided first turn: one real roll, then a bank. The guided roll is never a 1 or a double.
        const me = () => players[S.turn].name;
        const steps = [
          { target: () => rollBtn, text: 'Tap Roll to throw the ' + (two ? 'dice.' : 'die.'), until: () => busy || S.tt > 0, wait: 0 },
          { target: () => tray, next: true, text: (two ? 'Watch the dice land. Their sum goes' : 'Watch the die land. Its number goes') + ' in your turn total. Roll again to add more. But a 1 ' + (two ? 'on either die ' : '') + 'loses the whole turn total.' },
          { target: () => bankBtn, text: 'Tap Bank to keep your turn total safe.', until: () => !busy && S.tt === 0 && S.hist.length > 0, wait: 200 },
          { next: true, get text() { return 'Banked. Now it is ' + me() + '\'s turn. Everyone else shouts "Roll!" or "Bank!" before each roll. ' + me() + ', your go.'; } },
        ];
        const runGuide = () => { rig = true; return TD.guide(steps, { id: 'pig' }).then(() => { rig = false; }); };
        if (!saved && !S.hist.length && !S.tt) { if (guideNow) { guideNow = false; runGuide(); } else TD.offerGuide('pig', runGuide); }
        guideNow = false;
      }

      setup();
      return () => { dropGuide(); if (endPlay) endPlay(); };
    },
  });

  function injectCss() {
    if (document.getElementById('css-pig')) return;
    const st = document.createElement('style');
    st.id = 'css-pig';
    st.textContent = `
.game-pig .pg-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-pig .pg-play { max-width: 760px; margin: 0 auto; }
.game-pig .pg-sumline { font-weight: 800; font-size: 1.05rem; font-variant-numeric: tabular-nums; margin-left: 4px; }
.game-pig .pg-chance { display: flex; align-items: center; gap: 12px; margin-top: 10px; background: #fbf7ee; border-radius: 12px; padding: 8px 10px; }
.game-pig .pg-chance > div { flex: none; }
.game-pig .pg-chance-svg { display: block; width: 240px; height: auto; }
.game-pig .pg-chance.two .pg-chance-svg { width: 176px; }
.game-pig .pg-chance p { margin: 0; line-height: 1.35; }
@media (orientation: landscape) and (min-width: 960px) {
  .game-pig .pg-play { max-width: 1160px; display: grid; grid-template-columns: minmax(0, 1fr) 400px; gap: 18px; align-items: start; }
  .game-pig .pg-side { position: sticky; top: 76px; max-height: calc(100dvh - 110px); overflow-y: auto; overscroll-behavior: contain; padding-right: 4px; }
  .game-pig .pg-side .pg-think-btn { margin-top: 0; }
  .game-pig .pg-tray { min-height: 170px; padding: 14px 18px; }
  .game-pig .pg-dice { height: 136px; }
  .game-pig .pg-chance { flex-direction: column; align-items: flex-start; }
}
@media (max-width: 520px) {
  .game-pig .pg-chance { flex-direction: column; align-items: flex-start; }
}
.game-pig .scorebar { margin-bottom: 4px; }
.game-pig .pg-track-svg { display: block; width: 100%; height: auto; max-height: 104px; margin: 2px 0 8px; }
.game-pig .pg-tray {
  --pc: #888;
  display: flex; align-items: center; justify-content: space-around; gap: 16px; padding: 22px 18px; min-height: 190px;
  border: 12px solid transparent; border-radius: 26px;
  background: radial-gradient(ellipse at 45% 35%, #3a9a78, #23705a 60%, #185443) padding-box,
              linear-gradient(135deg, #b98149, #7a4b22 45%, #a46d38 70%, #6c401c) border-box;
  box-shadow: inset 0 6px 18px rgba(0,0,0,.45), 0 6px 0 #5a3618, 0 12px 22px rgba(0,0,0,.22);
}
.game-pig .pg-dice { position: relative; flex: 1 1 auto; max-width: 400px; height: 156px; min-height: 0; cursor: pointer; }
.game-pig .pg-dice.td-dice-tray { background: none; box-shadow: none; border-radius: 14px; }
.game-pig .pg-dice .td-die.pg-one { color: #c8321f; box-shadow: inset 0 -3px 0 #e2d8c4, 0 0 0 3px #e4572e, 0 4px 6px rgba(0,0,0,.3); }
.game-pig .pg-tt.lost .pg-tt-num { color: #ffb4a3; }
.td-fx-token.pg-fly { box-shadow: none; border-radius: 0; display: flex; align-items: center; justify-content: center; overflow: visible; }
.td-fx-token.pg-fly .pg-fly-in { color: #fff; font-weight: 800; font-size: 1.35rem; padding: 4px 12px; border-radius: 999px; white-space: nowrap;
  box-shadow: 0 3px 8px rgba(0,0,0,.28); font-family: inherit; }
.game-pig .pg-tt { text-align: center; color: #fff; min-width: 120px; }
.game-pig .pg-tt-label { font-weight: 800; font-size: .95rem; opacity: .85; text-transform: uppercase; letter-spacing: .06em; }
.game-pig .pg-tt-num { font-size: 4rem; font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; text-shadow: 0 3px 0 rgba(0,0,0,.3); }
.game-pig .pg-chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: center; min-height: 40px; margin-top: 12px; }
.game-pig .pg-pair { display: inline-flex; gap: 2px; }
.game-pig .pg-pair.two { background: #ece2cf; padding: 3px; border-radius: 9px; }
.game-pig .pg-mini { display: inline-flex; width: 28px; height: 28px; align-items: center; justify-content: center; border-radius: 7px; background: #fffaf0;
  border: 1.5px solid #cdbd9f; box-shadow: 0 2px 0 #cdbd9f; font-weight: 800; font-size: .95rem; }
.game-pig .pg-mini.one { color: #fff; background: #d13b2a; border-color: #9d2318; box-shadow: 0 2px 0 #9d2318; }
.game-pig .pg-msg { text-align: center; font-weight: 800; min-height: 30px; margin: 4px 0 6px; color: var(--muted); }
.game-pig .pg-msg.bad { color: #c2401f; }
.game-pig .pg-msg.good { color: #1f7a6e; }
.game-pig .pg-btns .btn { min-width: 150px; }
.game-pig .pg-think-btn { margin-top: 12px; }
.game-pig .pg-think { margin-top: 10px; background: #fff; border: 2px solid var(--line); border-radius: 16px; padding: 14px; }
.game-pig .pg-think-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.game-pig .pg-stat { background: #f7f1e4; border-radius: 12px; padding: 8px 10px; display: flex; flex-direction: column; }
.game-pig .pg-stat span { font-size: .82rem; color: var(--muted); font-weight: 700; line-height: 1.25; }
.game-pig .pg-stat b { font-size: 1.6rem; line-height: 1.2; }
.game-pig .pg-stat b.pos { color: #1f7a6e; } .game-pig .pg-stat b.neg { color: #c2401f; }
.game-pig .pg-stat small { color: var(--muted); }
.game-pig .pg-meter { position: relative; height: 16px; background: #ece4d5; border-radius: 99px; margin: 14px 0 26px; }
.game-pig .pg-meter-fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 99px; background: var(--leaf); transition: width .3s; }
.game-pig .pg-meter-even { position: absolute; top: -5px; bottom: -5px; width: 3px; margin-left: -1.5px; background: var(--ink); border-radius: 2px; }
.game-pig .pg-meter-lab { position: absolute; top: 18px; transform: translateX(-50%); font-size: .8rem; font-weight: 800; white-space: nowrap; color: var(--ink); }
.game-pig .pg-verdict { font-weight: 800; margin-bottom: 4px; }
.game-pig .pg-ask { margin-top: 10px; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.game-pig .pg-sum { margin: 0 auto 12px; max-width: 640px; text-align: left; }
.game-pig .pg-sum h3 { margin-bottom: 6px; }
.game-pig .pg-sum-row { border-left: 6px solid var(--pc); padding: 4px 10px; margin-bottom: 6px; line-height: 1.35; }
.game-pig .pg-sum-row b { color: var(--pc); }
.game-pig .pg-plan { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px; padding-top: 10px; border-top: 1.5px dashed var(--line); }
.game-pig .pg-plan-lab { font-weight: 800; }
.game-pig .pg-pm { min-width: 44px; padding: 0 10px; }
.game-pig .pg-plan-n { font-size: 1.5rem; min-width: 2ch; text-align: center; }
.game-pig .pg-plan-says { flex-basis: 100%; }
.game-pig .pg-exp { margin-top: 12px; background: #f3f7f6; border-radius: 12px; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.game-pig .pg-exp-rows { width: 100%; display: flex; flex-direction: column; gap: 4px; }
.game-pig .pg-exp-row { display: grid; grid-template-columns: 6.5em 1fr 6.5em; gap: 8px; align-items: center; font-size: .92rem; }
.game-pig .pg-exp-row i { display: block; height: 12px; border-radius: 99px; background: #9fc9c1; }
.game-pig .pg-exp-row.best i { background: var(--leaf); }
.game-pig .pg-exp-row.best b { color: #1f7a6e; }
.game-pig .pg-hist { margin-top: 16px; }
.game-pig .pg-hist-list { display: flex; flex-direction: column; gap: 6px; }
.game-pig .pg-hist-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; background: #fff; border: 1.5px solid var(--line); border-radius: 12px; padding: 6px 10px; font-size: .95rem; }
.game-pig .pg-hist-row.bad { background: #fff4ef; }
.game-pig .pg-hist-rolls { display: inline-flex; gap: 6px; flex-wrap: wrap; flex: 1; }
.game-pig .pg-hist-row .pg-mini { width: 26px; height: 26px; font-size: .92rem; border-radius: 6px; }
.game-pig .pg-hist-res { color: var(--muted); font-weight: 700; }
@media (max-width: 520px) {
  .game-pig .pg-tray { min-height: 140px; padding: 8px 8px; border-width: 9px; gap: 6px; }
  .game-pig .pg-dice { height: 124px; }
  .game-pig .pg-tt { min-width: 84px; }
  .game-pig .pg-tt-num { font-size: 3rem; }
  .game-pig .pg-tt-label { font-size: .75rem; }
  .game-pig .pg-btns .btn { min-width: 0; flex: 1; }
  .game-pig .pg-msg { min-height: 50px; font-size: .95rem; line-height: 1.3; display: flex; align-items: center; justify-content: center; }
  .game-pig .pg-hist-rolls { order: 3; flex-basis: 100%; }
  .game-pig .pg-hist-res { margin-left: auto; }
}
.rd-pig { display: block; width: 100%; max-width: 340px; height: auto; margin: 8px 0; font-family: inherit; font-size: 15px; fill: #23303a; }
.rd-pig .rd-h { font-weight: 800; font-size: 15px; }
.rd-pig .rd-s { font-size: 13px; fill: #66707a; }
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-pig *, .game-pig *::before, .game-pig *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
`;
    document.head.appendChild(st);
  }
})();
