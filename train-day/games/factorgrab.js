// games/factorgrab.js — Factor Grab: a two-player version of the "Taxman" factor game.
// Numbers 1..N. On your turn take a number that still has at least one OTHER factor on the board;
// the other player gets all of its factors that are still on the board. When no number with a factor
// left remains, the game ends and the leftover numbers go to nobody. Highest total wins.
(function () {
  'use strict';

  const LEVELS = {
    medium: { label: 'Medium', desc: 'Numbers 1 to 20. About 10 minutes.' },
    advanced: { label: 'Advanced', desc: 'Numbers 1 to 36 or 1 to 48. Many more factors to track.' },
  };
  const divisorsOf = (x) => { const d = []; for (let k = 1; k < x; k++) if (x % k === 0) d.push(k); return d; };

  // Pure game logic (used by the page and by the self-test).
  function replay(N, starter, hist) {
    const owner = Array(N + 1).fill(-1);
    const given = [];
    hist.forEach((x, i) => {
      const p = (starter + i) % 2;
      owner[x] = p;
      const g = divisorsOf(x).filter((d) => owner[d] === -1);
      g.forEach((d) => { owner[d] = 1 - p; });
      given.push(g);
    });
    return { owner, given };
  }
  const freeFactors = (owner, x) => divisorsOf(x).filter((d) => owner[d] === -1);
  const isLegal = (owner, x) => owner[x] === -1 && freeFactors(owner, x).length > 0;
  const legalMoves = (owner, N) => { const a = []; for (let x = 1; x <= N; x++) if (isLegal(owner, x)) a.push(x); return a; };
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  // iPad: greedy, biggest (number − factors given away); ties go to the bigger number.
  function aiPick(owner, N) {
    let best = -Infinity, pick = 0;
    for (const x of legalMoves(owner, N)) {
      const net = x - sum(freeFactors(owner, x));
      if (net > best || (net === best && x > pick)) { best = net; pick = x; }
    }
    return pick;
  }

  const CSS = `
.game-factorgrab .fg-play { display: flex; flex-direction: column; gap: 8px; }
.game-factorgrab .turn, .game-factorgrab .scorebar { margin-bottom: 0; }
.game-factorgrab .fg-status { text-align: center; font-weight: 700; min-height: 1.5em; }
.game-factorgrab .fg-board { align-self: center; padding: 12px; border-radius: 22px;
  background: repeating-linear-gradient(93deg, rgba(255,255,255,.06) 0 3px, rgba(0,0,0,.05) 3px 8px, rgba(255,255,255,0) 8px 14px), linear-gradient(160deg, #c98b4f, #94592a);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.3), inset 0 -5px 0 rgba(0,0,0,.22), 0 10px 22px rgba(60,35,10,.3); }
.game-factorgrab .fg-grid { display: grid; gap: var(--gap, 8px); justify-content: center; }
.game-factorgrab .fg-tile { --pc:#888; position: relative; width: var(--ts); height: var(--ts); border: 0; border-radius: calc(var(--ts) * .18);
  font-weight: 900; font-size: calc(var(--ts) * .42); color: #4a2c10; background: linear-gradient(160deg, #fff7e6, #f0d3a2);
  box-shadow: inset 0 -4px 0 rgba(140,85,30,.35), 0 3px 5px rgba(50,28,8,.35); transition: transform .18s, opacity .25s, filter .25s; padding: 0; }
.game-factorgrab .fg-tile.legal::before { content: ''; position: absolute; top: 5px; left: 5px; width: 9px; height: 9px; border-radius: 50%; background: #2a9d8f; box-shadow: 0 0 0 2px #fff; }
.game-factorgrab .fg-tile.stuck { filter: saturate(.3); opacity: .55; }
.game-factorgrab .fg-tile.own { color: #fff; background: var(--pc); background: linear-gradient(160deg, color-mix(in srgb, var(--pc) 68%, white), var(--pc));
  box-shadow: inset 0 -4px 0 rgba(0,0,0,.25), 0 2px 3px rgba(50,28,8,.25); }
.game-factorgrab .fg-tile.flip { animation: fg-flip .5s ease-out both; }
.game-factorgrab .fg-tile.gone { background: #d9cbb3; color: #8d7b62; box-shadow: inset 0 2px 4px rgba(0,0,0,.2); }
.game-factorgrab .fg-tile.gone::after { content: ''; position: absolute; left: 18%; right: 18%; top: 50%; height: 3px; background: #8d7b62; border-radius: 2px; transform: rotate(-20deg); }
.game-factorgrab .fg-tile.sel { transform: translateY(-5px) scale(1.06); box-shadow: 0 0 0 4px #ffd23f, 0 8px 12px rgba(50,28,8,.4); z-index: 2; }
.game-factorgrab .fg-tile.give { box-shadow: 0 0 0 4px var(--oc), inset 0 -4px 0 rgba(140,85,30,.35); animation: fg-pulse .8s ease-in-out infinite alternate; }
.game-factorgrab .fg-tile.last-take::after { content: ''; position: absolute; inset: -5px; border: 3px solid #fff; border-radius: calc(var(--ts) * .22); }
.game-factorgrab .fg-tile.last-give::after { content: ''; position: absolute; inset: -5px; border: 3px dashed #fff; border-radius: calc(var(--ts) * .22); }
.game-factorgrab .fg-controls { min-height: 112px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.game-factorgrab .fg-preview { background: #fff8e3; border: 2px solid #d9b14a; border-radius: 14px; padding: 8px 14px; text-align: center; font-weight: 700; max-width: 560px; }
.game-factorgrab .fg-preview b.mine { color: var(--mc); }
.game-factorgrab .fg-preview b.theirs { color: var(--oc); }
.game-factorgrab .fg-toggle { display: inline-flex; align-items: center; gap: 8px; font-weight: 800; }
.game-factorgrab .fg-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-factorgrab .fg-summary { max-width: 560px; margin: 0 auto; text-align: left; }
.game-factorgrab .fg-summary p { margin-top: 6px; }
@keyframes fg-flip { 0% { transform: rotateY(90deg); } 100% { transform: rotateY(0); } }
@keyframes fg-pulse { from { transform: scale(1); } to { transform: scale(.94); } }
.rd-factorgrab { display: block; width: 100%; max-width: 440px; height: auto; margin: 10px auto; background: #fffdf8; border: 2px solid #e4dccd; border-radius: 14px; }
`;

  // Manual diagram: numbers 1–10, Orange takes 9, Green gets 1 and 3.
  const RULE_SVG = (() => {
    let s = '';
    for (let v = 1; v <= 10; v++) {
      const x = 12 + (v - 1) * 42;
      const fill = v === 9 ? '#e4572e' : (v === 1 || v === 3) ? '#2a9d8f' : '#f6e2bd';
      s += `<rect x="${x}" y="40" width="36" height="36" rx="7" fill="${fill}"/>`;
      s += `<text x="${x + 18}" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="${fill === '#f6e2bd' ? '#4a2c10' : '#fff'}">${v}</text>`;
    }
    return `<svg class="rd-factorgrab" viewBox="0 0 440 150" role="img" aria-label="Example: Orange takes 9, Green gets its factors 1 and 3">
      <text x="220" y="20" text-anchor="middle" font-size="13" fill="#66707a">Orange takes 9. Its factors 1 and 3 are still on the board.</text>
      ${s}
      <path d="M366 82 C 330 118, 150 118, 116 82" fill="none" stroke="#2a9d8f" stroke-width="3" marker-end="url(#rdfg-a)"/>
      <path d="M366 82 C 300 132, 60 132, 32 82" fill="none" stroke="#2a9d8f" stroke-width="3" marker-end="url(#rdfg-a)"/>
      <defs><marker id="rdfg-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#2a9d8f"/></marker></defs>
      <text x="220" y="145" text-anchor="middle" font-size="14" font-weight="800" fill="#23303a">Orange scores 9. Green scores 1 + 3 = 4.</text>
    </svg>`;
  })();

  TD.register({
    id: 'factorgrab',
    title: 'Factor Grab',
    icon: '🧮',
    kind: 'board',
    players: '2 (or 1 vs iPad)',
    time: '15 min',
    skills: ['numbers', 'strategy'],
    blurb: 'Grab a number, but the other player gets all its factors. Biggest total wins.',
    coach: [
      'Which factors of this number are still on the board? Add them up. Is it worth it?',
      'Is 1 still on the board? What does that mean for the primes?',
      'Which number gives away the least compared with what you get?',
      'If you take this, which numbers will the other player be able to take next?',
      'Which numbers are stuck now, with no factors left? Who do they help?',
      'Can you take a number so that a big number the other player wants becomes stuck?',
    ],
    debrief: [
      'Which move gave away the most points? Would you make it again?',
      'What happened to the prime numbers in this game?',
      'Was it better to take big numbers early or late?',
      'How many numbers went to nobody at the end? Could someone have used them?',
    ],
    rules: `
    <h3>What you need</h3>
    <p>Just this screen. 2 players, or 1 player against the iPad (with a grown-up watching).</p>
    <h3>Goal</h3>
    <p>Finish with the biggest total of numbers.</p>
    <h3>Two special words</h3>
    <p>A <b>factor</b> of a number divides into it with nothing left over. The factors of 12 are 1, 2, 3, 4 and 6 (and 12 itself). A <b>prime</b> is a number with only two factors, 1 and itself, like 7 or 19.</p>
    <h3>Setting up</h3>
    <p>Type your names and pick a level. <b>Medium</b> uses the numbers 1 to 20. <b>Advanced</b> uses 1 to 36 or 1 to 48. Tap Start.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap a number. You may only take a number that still has at least one of its factors on the board.</li>
      <li>The iPad shows which factors the other player will get, and the points for each of you.</li>
      <li>Tap <b>Take</b> to do it, or tap another number to change your mind.</li>
      <li>Your number turns your colour. All its factors still on the board go to the other player.</li>
    </ol>
    <h3>How the game ends</h3>
    <p>When no number left on the board has a factor left on the board, the game ends. The leftover numbers go to <b>nobody</b>. The player with the bigger total wins. Equal totals are a draw.</p>
    <h3>Example</h3>
    ${RULE_SVG}
    <h3>Show moves</h3>
    <p>With <b>Show moves</b> on, a green dot marks every number you are allowed to take, and numbers nobody can take any more look faded.</p>
    <h3>Tips</h3>
    <ul>
      <li>1 is a factor of every number. While 1 is on the board, you can take a prime and give away only 1. Which prime is the best one to take?</li>
      <li>Once 1 is gone, a prime can never be taken. Watch what happens to 11, 13, 17 and 19.</li>
      <li>Before you take a big number, add up what you give away. Taking 12 while 2, 3, 4 and 6 are all on the board gives away 2 + 3 + 4 + 6 = 15 (16 if 1 is there too). That is more than 12.</li>
      <li>Going first is a help. Take turns going first.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>Type the child's name first so she goes first in game one (after that, players take turns going first). The adult turns <b>Show moves</b> off for their own turns and back on for the child's. Against the iPad, look for the moves the iPad doesn't think about: it only looks one move ahead.</p>
    <h3>The maths inside</h3>
    <p>Every move is a question about factors: what divides into this number? You also learn why primes are special. A prime has only one factor smaller than itself, the number 1. So once 1 is gone, primes are stuck for good.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Leftover numbers go to the player who did <b>not</b> make the last move. Does that change how you play near the end? (Keep score on paper.)</li>
      <li>Play on paper: write 1 to 20 and cross numbers out in two colours.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>The one-player version is called <b>Taxman</b>: you take a number and the "taxman" takes its factors. Maths teachers often use it in class. Factor Grab turns the taxman into a second player.</p>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-factorgrab')) document.head.appendChild(h('style', { id: 'css-factorgrab' }, CSS));
      const SAVE = 'factorgrab:game';
      let level = TD.store.get('factorgrab:level', 'medium');
      let advN = TD.store.get('factorgrab:advN', 36);
      let vsAI = TD.store.get('factorgrab:ai', false);
      let showMoves = TD.store.get('factorgrab:show', true);
      let timers = [], onResize = null;
      const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
      const stopAll = () => {
        timers.forEach(clearTimeout); timers = [];
        if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
      };
      const seg = (options, value, onPick) => {
        const el = h('div', { class: 'seg' });
        options.forEach(([v, label]) => el.appendChild(h('button', { class: 'seg-btn' + (v === value ? ' on' : ''), onclick: () => onPick(v) }, label)));
        return el;
      };

      function setup() {
        stopAll();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.hist && saved.N) {
          root.appendChild(h('div', { class: 'card fg-resume' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players[0].name + ' and ' + saved.players[1].name + ', numbers 1 to ' + saved.N + ', ' + saved.hist.length + ' moves so far.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], level, (v) => { level = v; TD.store.set('factorgrab:level', v); setup(); }),
            level === 'advanced' ? h('div', { class: 'mt' }, seg([[36, '1 to 36'], [48, '1 to 48']], advN, (v) => { advN = v; TD.store.set('factorgrab:advN', v); setup(); })) : null,
            h('p', { class: 'muted small mt' }, LEVELS[level].desc)),
          h('div', null, h('h3', null, 'Play against'),
            seg([[false, 'Each other'], [true, 'The iPad']], vsAI, (v) => { vsAI = v; TD.store.set('factorgrab:ai', v); setup(); }),
            vsAI ? h('p', { class: 'muted small mt' }, 'The iPad always grabs the move that gains it the most right now. It never plans ahead. Can you find a way to beat it?') : null));
        TD.playerSetup(root, { id: 'factorgrab', min: vsAI ? 1 : 2, max: vsAI ? 1 : 2, extra, title: vsAI ? 'Who is playing the iPad?' : "Who's playing?" }, (ps) => {
          const players = vsAI ? [ps[0], { name: 'iPad', color: TD.COLORS[1], index: 1 }] : ps;
          play({ N: level === 'medium' ? 20 : advN, players, ai: vsAI ? 1 : -1, starter: 0, hist: [] });
        });
      }

      function play(cfg) {
        stopAll();
        TD.clear(root);
        const { N, players, ai, starter } = cfg;
        const hist = cfg.hist.slice();
        let sel = 0, confirming = false, thinking = false, msg = '', animLen = -1;
        let st = replay(N, starter, hist);
        const ownerAt = (i) => (starter + i) % 2;
        const turnOf = () => ownerAt(hist.length);
        const scores = () => { const s = [0, 0]; for (let x = 1; x <= N; x++) if (st.owner[x] >= 0) s[st.owner[x]] += x; return s; };
        const isOver = () => legalMoves(st.owner, N).length === 0;
        const save = () => TD.store.set(SAVE, { N, players, ai, starter, hist });
        const isAITurn = () => ai >= 0 && turnOf() === ai;

        const bar = TD.scorebar(players);
        const banner = TD.turnBanner();
        const status = h('div', { class: 'fg-status' });
        const grid = h('div', { class: 'fg-grid' });
        const board = h('div', { class: 'fg-board' }, grid);
        const controls = h('div', { class: 'fg-controls' });
        const over = h('div', { class: 'game-over hidden' });
        root.appendChild(h('div', { class: 'fg-play' }, bar, banner, status, board, controls, over));

        const tiles = [];
        for (let x = 1; x <= N; x++) {
          const b = h('button', { class: 'fg-tile', 'aria-label': 'Number ' + x, onclick: () => tap(x) }, String(x));
          tiles[x] = b; grid.appendChild(b);
        }

        function fit() {
          const W = Math.min(root.clientWidth || window.innerWidth - 32, 900) - 24;
          const top = board.getBoundingClientRect().top + window.scrollY;
          const H = Math.max(200, window.innerHeight - top - 24 - 120 - 12);
          const opts = { 20: [5, 4, 10], 36: [6, 9, 4, 12], 48: [8, 6, 12] }[N] || [Math.ceil(Math.sqrt(N))];
          let best = 0, bc = opts[0], bg = 8;
          for (const c of opts) {
            const r = Math.ceil(N / c);
            const gap = c >= 8 ? 6 : 8;
            const s = Math.min((W - gap * (c - 1)) / c, (H - gap * (r - 1)) / r, 116);
            if (s > best + 0.5) { best = s; bc = c; bg = gap; }
          }
          best = Math.max(40, Math.floor(best));
          grid.style.gridTemplateColumns = `repeat(${bc}, ${best}px)`;
          grid.style.setProperty('--ts', best + 'px');
          grid.style.setProperty('--gap', bg + 'px');
        }

        function paint() {
          const over_ = isOver(), t = turnOf();
          const lastI = hist.length - 1;
          const lastX = lastI >= 0 ? hist[lastI] : 0, lastG = lastI >= 0 ? st.given[lastI] : [];
          const give = sel ? freeFactors(st.owner, sel) : [];
          const legal = new Set(legalMoves(st.owner, N));
          grid.style.setProperty('--oc', players[1 - t].color);
          for (let x = 1; x <= N; x++) {
            const b = tiles[x], o = st.owner[x];
            const cls = ['fg-tile'];
            if (o >= 0) {
              cls.push('own');
              b.style.setProperty('--pc', players[o].color);
              if (animLen === hist.length && (x === lastX || lastG.includes(x))) {
                cls.push('flip');
                const k = x === lastX ? 0 : 1 + lastG.indexOf(x);
                b.style.animationDelay = (k * 0.12) + 's';
              } else b.style.animationDelay = '';
              if (x === lastX && !over_) cls.push('last-take');
              if (lastG.includes(x) && !over_) cls.push('last-give');
            } else {
              b.style.removeProperty('--pc');
              if (over_) cls.push('gone');
              if (x === sel) cls.push('sel');
              if (give.includes(x)) cls.push('give');
              else if (!over_ && showMoves && !isAITurn()) cls.push(legal.has(x) ? 'legal' : 'stuck');
            }
            b.className = cls.join(' ');
            b.disabled = over_ || o >= 0 || thinking || isAITurn();
          }
          const sc = scores();
          bar.update(sc, over_ ? -1 : t);
          if (over_) return;
          banner.set(players[t], thinking ? 'The iPad is choosing…' : players[t].name + "'s turn: take a number");
          if (msg) status.textContent = msg;
          else if (lastX) status.textContent = players[ownerAt(lastI)].name + ' took ' + lastX + '. ' + players[1 - ownerAt(lastI)].name + ' got ' + lastG.join(', ') + '.';
          else status.textContent = 'Every number you take gives its factors to the other player.';
          drawControls();
        }

        function drawControls() {
          TD.clear(controls);
          const t = turnOf();
          if (sel) {
            const give = freeFactors(st.owner, sel);
            const box = h('div', { class: 'fg-preview', style: '--mc:' + players[t].color + ';--oc:' + players[1 - t].color },
              h('div', null, players[t].name + ' takes ', h('b', { class: 'mine' }, String(sel)), '. ',
                players[1 - t].name + ' gets ', h('b', { class: 'theirs' }, give.join(' + ') + (give.length > 1 ? ' = ' + sum(give) : '')), '.'));
            controls.appendChild(box);
            if (!thinking) controls.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn primary', onclick: () => commit(sel) }, 'Take ' + sel),
              h('button', { class: 'btn ghost', onclick: () => { sel = 0; paint(); } }, 'Cancel')));
            return;
          }
          if (confirming) {
            controls.appendChild(h('div', { class: 'row center' },
              h('b', null, 'Take back the last move?'),
              h('button', { class: 'btn primary', onclick: undo }, 'Yes, undo'),
              h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No')));
            return;
          }
          const humanMoves = hist.some((_, i) => ownerAt(i) !== ai);
          const toggle = h('button', { class: 'btn ghost fg-toggle', 'aria-pressed': String(showMoves), onclick: () => { showMoves = !showMoves; TD.store.set('factorgrab:show', showMoves); paint(); } },
            showMoves ? '● Show moves: on' : '○ Show moves: off');
          controls.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn ghost', disabled: !humanMoves || thinking, onclick: () => { confirming = true; drawControls(); } }, '↩ Undo'),
            toggle));
        }

        function tap(x) {
          if (thinking || isAITurn() || isOver()) return;
          confirming = false;
          if (st.owner[x] >= 0) return;
          if (!isLegal(st.owner, x)) {
            sel = 0;
            msg = x === 1 ? '1 has no smaller factor, so nobody can take it. It can only be given away.'
              : x + ' has no factors left on the board, so nobody can take it.';
            TD.beep('bad');
            paint();
            return;
          }
          msg = '';
          sel = x;
          TD.beep('tick');
          paint();
        }

        function commit(x) {
          if (!isLegal(st.owner, x)) return;
          const from = hist.length;
          hist.push(x);
          st = replay(N, starter, hist);
          sel = 0; msg = ''; animLen = hist.length;
          TD.beep(st.given[from].length === 1 ? 'good' : 'tick');
          if (isOver()) { finish(); return; }
          save();
          paint();
          maybeAI();
        }

        function undo() {
          confirming = false;
          if (ai >= 0) { while (hist.length) { const who = ownerAt(hist.length - 1); hist.pop(); if (who !== ai) break; } }
          else hist.pop();
          st = replay(N, starter, hist);
          sel = 0; msg = ''; animLen = -1;
          TD.beep('tick');
          save();
          paint();
          maybeAI();
        }

        function maybeAI() {
          if (!isAITurn() || isOver()) return;
          thinking = true; paint();
          later(() => {
            sel = aiPick(st.owner, N);
            paint();
            later(() => { thinking = false; commit(sel); }, 1300);
          }, 600);
        }

        function finish() {
          TD.store.del(SAVE);
          paint();
          const sc = scores();
          const left = []; for (let x = 1; x <= N; x++) if (st.owner[x] === -1) left.push(x);
          let title, color;
          if (sc[0] === sc[1]) { title = 'A draw: ' + sc[0] + ' each'; banner.set(null, title); color = '#1f4e5f'; }
          else {
            const w = sc[0] > sc[1] ? 0 : 1;
            title = players[w].name + ' wins!';
            banner.set(players[w], players[w].name + ' wins, ' + sc[w] + ' to ' + sc[1 - w]);
            color = players[w].color;
          }
          status.textContent = 'No number left has a factor on the board. Game over.';
          TD.clear(controls);
          controls.classList.add('hidden');
          const sub = players[0].name + ' ' + sc[0] + ', ' + players[1].name + ' ' + sc[1] + '. Leftovers for nobody: ' + (left.length ? left.join(', ') + ' (' + sum(left) + ')' : 'none') + '.';
          TD.gameOver({ title, sub, color });
          const listOf = (p) => { const a = []; for (let x = 1; x <= N; x++) if (st.owner[x] === p) a.push(x); return a; };
          TD.clear(over);
          over.classList.remove('hidden');
          over.appendChild(h('div', { class: 'card fg-summary' },
            players.map((p, i) => h('p', null, h('b', { style: 'color:' + p.color }, p.name + ': ' + sc[i]), ' (' + listOf(i).join(', ') + ')')),
            h('p', { class: 'muted' }, 'Nobody: ' + (left.length ? left.join(', ') + ' = ' + sum(left) : 'none'))));
          over.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => play({ N, players, ai, starter: 1 - starter, hist: [] }) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players')));
        }

        onResize = () => { if (root.isConnected) fit(); };
        window.addEventListener('resize', onResize);
        paint();
        fit();
        if (isOver()) finish(); else maybeAI();
      }

      setup();
      return stopAll;
    },
  });

  TD._factorgrab = { replay, legalMoves, isLegal, freeFactors, aiPick, divisorsOf };
})();
