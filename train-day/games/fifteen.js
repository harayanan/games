// games/fifteen.js — Fifteen (a number-picking game that hides a magic square). 2 players, or 1 against the iPad.
// Medium: tiles 1–9, win with three of your numbers that add up to 15 (same as tic-tac-toe on the Lo Shu square).
// Advanced: tiles 1–16, win with four of your numbers that add up to 34. There are 86 such sets but only 10 lines
// in a 4×4 magic square, so Advanced is NOT the same as 4×4 tic-tac-toe; the Secret screen says so.
(function () {
  'use strict';

  const LEVELS = {
    medium: { n: 9, k: 3, t: 15, label: 'Medium', desc: 'Numbers 1 to 9. Make 15 with three of your numbers.' },
    advanced: { n: 16, k: 4, t: 34, label: 'Advanced', desc: 'Numbers 1 to 16. Make 34 with four of your numbers.' },
  };
  const SQUARES = {
    medium: [[2, 7, 6], [9, 5, 1], [4, 3, 8]], // Lo Shu
    advanced: [[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]], // Dürer, 1514
  };

  // All k-subsets of 1..n that add to t, as bitmasks (bit v-1 for number v).
  const SETS = {};
  function buildSets(key) {
    const { n, k, t } = LEVELS[key];
    const out = [];
    const rec = (start, left, sum, mask) => {
      if (left === 0) { if (sum === t) out.push(mask); return; }
      for (let v = start; v <= n; v++) { if (sum + v > t) break; rec(v + 1, left - 1, sum + v, mask | (1 << (v - 1))); }
    };
    rec(1, k, 0, 0);
    return out;
  }
  Object.keys(LEVELS).forEach((k) => { SETS[k] = buildSets(k); });
  const bitsOf = (mask, n) => { const a = []; for (let v = 1; v <= n; v++) if (mask & (1 << (v - 1))) a.push(v); return a; };
  const winSetOf = (key, mask) => SETS[key].find((s) => (s & mask) === s) || 0;

  // Lines of a magic square as masks (rows, columns, two diagonals).
  function squareLines(key) {
    const sq = SQUARES[key], m = sq.length, lines = [];
    const mk = (cells) => ({ cells, mask: cells.reduce((a, [r, c]) => a | (1 << (sq[r][c] - 1)), 0) });
    for (let i = 0; i < m; i++) {
      lines.push(mk(sq.map((_, j) => [i, j])));
      lines.push(mk(sq.map((_, j) => [j, i])));
    }
    lines.push(mk(sq.map((_, j) => [j, j])));
    lines.push(mk(sq.map((_, j) => [j, m - 1 - j])));
    return lines;
  }

  // ---------- iPad player ----------
  // Medium: full minimax (perfect play). Value is from the point of view of the player to move.
  const memo = new Map();
  function solve(me, them) {
    const key = me * 512 + them;
    if (memo.has(key)) return memo.get(key);
    const all = me | them;
    let free = 0; for (let v = 0; v < 9; v++) if (!(all & (1 << v))) free++;
    let val;
    if (winSetOf('medium', them)) val = -(1 + free); // lost; losing later is less bad
    else if (free === 0) val = 0;
    else {
      val = -Infinity;
      for (let v = 0; v < 9; v++) if (!(all & (1 << v))) val = Math.max(val, -solve(them, me | (1 << v)));
    }
    memo.set(key, val);
    return val;
  }
  function aiMedium(me, them) {
    let best = -Infinity, moves = [];
    for (let v = 0; v < 9; v++) {
      if ((me | them) & (1 << v)) continue;
      const s = -solve(them, me | (1 << v));
      if (s > best) { best = s; moves = [v + 1]; } else if (s === best) moves.push(v + 1);
    }
    return TD.pick(moves);
  }
  // Advanced: win if you can, block if you must, otherwise build where sets are still open.
  function aiAdvanced(me, them) {
    const sets = SETS.advanced, n = 16;
    const free = []; for (let v = 1; v <= n; v++) if (!((me | them) & (1 << (v - 1)))) free.push(v);
    const pc = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
    const win = free.filter((v) => winSetOf('advanced', me | (1 << (v - 1))));
    if (win.length) return TD.pick(win);
    const block = free.filter((v) => winSetOf('advanced', them | (1 << (v - 1))));
    if (block.length) return TD.pick(block);
    let best = -1, moves = [];
    for (const v of free) {
      const b = 1 << (v - 1);
      let score = 0;
      for (const s of sets) {
        if (!(s & b)) continue;
        if (!(s & them)) score += 1 + pc(s & me) * pc(s & me) * 3;
        if (!(s & me)) score += pc(s & them) * pc(s & them) * 2;
      }
      score += Math.random() * 2;
      if (score > best) { best = score; moves = [v]; }
    }
    return moves[0];
  }

  const CSS = `
.game-fifteen .ff-play { display: flex; flex-direction: column; align-items: stretch; gap: 10px; }
.game-fifteen .turn { margin-bottom: 0; }
.game-fifteen .ff-trays { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.game-fifteen .ff-tray { --pc:#888; border: 3px solid var(--pc); border-radius: 14px; background: var(--paper); padding: 6px 8px; min-height: 64px; opacity: .8; transition: opacity .2s, box-shadow .2s; }
.game-fifteen .ff-tray.on { opacity: 1; box-shadow: 0 3px 0 var(--pc); background: #fff; background: color-mix(in srgb, var(--pc) 10%, white); }
.game-fifteen .ff-tray-h { font-weight: 800; display: flex; justify-content: space-between; gap: 6px; white-space: nowrap; overflow: hidden; }
.game-fifteen .ff-tray-h span { overflow: hidden; text-overflow: ellipsis; }
.game-fifteen .ff-tray-tiles { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; min-height: 30px; }
.game-fifteen .ff-mini { --pc:#888; min-width: 30px; height: 30px; padding: 0 4px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; color: #fff; background: var(--pc); box-shadow: inset 0 -3px 0 rgba(0,0,0,.2); animation: ff-in .3s ease-out; }
.game-fifteen .ff-mini.win { background: #ffd23f; color: #3b2a00; box-shadow: 0 0 0 2px var(--pc), inset 0 -3px 0 rgba(0,0,0,.15); }
.game-fifteen .ff-status { text-align: center; font-weight: 700; min-height: 1.5em; color: var(--ink); }
.game-fifteen .ff-rack { align-self: center; padding: 14px; border-radius: 22px;
  background: repeating-linear-gradient(97deg, rgba(255,255,255,.06) 0 3px, rgba(0,0,0,.05) 3px 8px, rgba(255,255,255,0) 8px 13px), linear-gradient(160deg, #c98b4f, #94592a);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.3), inset 0 -5px 0 rgba(0,0,0,.22), 0 10px 22px rgba(60,35,10,.3); }
.game-fifteen .ff-grid { display: grid; gap: 10px; justify-content: center; }
.game-fifteen .ff-tile { --pc: #888; position: relative; width: var(--ts); height: var(--ts); border: 0; border-radius: 14px; font-weight: 900; font-size: calc(var(--ts) * .46); color: #4a2c10;
  background: linear-gradient(160deg, #fff7e6, #f0d3a2); box-shadow: inset 0 -5px 0 rgba(140,85,30,.35), 0 4px 6px rgba(50,28,8,.35); transition: transform .15s; }
.game-fifteen .ff-tile:active { transform: translateY(2px); }
.game-fifteen .ff-tile.own { color: #fff; background: var(--pc); background: linear-gradient(160deg, color-mix(in srgb, var(--pc) 70%, white), var(--pc)); box-shadow: inset 0 -5px 0 rgba(0,0,0,.25), 0 2px 3px rgba(50,28,8,.3); animation: ff-flip .45s ease-out; }
.game-fifteen .ff-tile.own.old { animation: none; opacity: .9; }
.game-fifteen .ff-tile.last::after { content: ''; position: absolute; inset: -5px; border: 3px solid #fff; border-radius: 17px; }
.game-fifteen .ff-tile.win { background: linear-gradient(160deg, #fff1b0, #ffd23f); color: #3b2a00; box-shadow: 0 0 0 4px var(--pc), 0 0 18px #ffd23f; animation: ff-glow 1s ease-in-out infinite alternate; }
.game-fifteen .ff-tile.dim { opacity: .45; }
.game-fifteen .ff-tile.hint-win { box-shadow: 0 0 0 4px #ffd23f, inset 0 -5px 0 rgba(140,85,30,.35); }
.game-fifteen .ff-tile.hint-block { box-shadow: 0 0 0 4px #e4572e, inset 0 -5px 0 rgba(140,85,30,.35); }
.game-fifteen .ff-tile .ff-badge { position: absolute; top: -8px; right: -8px; font-size: 14px; background: #fff; color: var(--ink); border-radius: 99px; padding: 1px 6px; box-shadow: 0 1px 3px rgba(0,0,0,.3); }
.game-fifteen .ff-controls { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; align-items: center; min-height: 56px; }
.game-fifteen .ff-hint { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 14px; padding: 10px 14px; text-align: center; font-weight: 700; }
.game-fifteen .ff-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-fifteen .ff-over { text-align: center; }
.ff-secret-ov { position: fixed; inset: 0; z-index: 95; background: rgba(20,30,38,.6); display: flex; align-items: center; justify-content: center; padding: 16px; }
.ff-secret-in { background: var(--paper); border-radius: 22px; padding: 20px; max-width: 520px; width: 100%; max-height: 100%; overflow-y: auto; text-align: center; box-shadow: 0 12px 30px rgba(0,0,0,.3); }
.ff-secret-in h2 { margin-bottom: 6px; }
.ff-secret-in p { text-align: left; }
.ff-sq { width: min(78vw, 46vh, 340px); height: auto; display: block; margin: 10px auto; }
.ff-sq .ff-disc { transform-box: fill-box; transform-origin: center; animation: ff-pop .35s ease-out both; }
.ff-sq .ff-line { stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: ff-draw .8s ease-out forwards; }
@keyframes ff-flip { 0% { transform: rotateY(90deg) scale(.9); } 100% { transform: rotateY(0) scale(1); } }
@keyframes ff-in { from { transform: scale(.4); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes ff-pop { from { transform: scale(.2); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes ff-glow { from { box-shadow: 0 0 0 4px var(--pc), 0 0 6px #ffd23f; } to { box-shadow: 0 0 0 4px var(--pc), 0 0 22px #ffd23f; } }
@keyframes ff-draw { to { stroke-dashoffset: 0; } }
.rd-fifteen { display: block; width: 100%; max-width: 440px; height: auto; margin: 10px auto; background: #fffdf8; border: 2px solid #e4dccd; border-radius: 14px; }
`;

  // Example diagram for the manual: Orange holds 3, 8, 9; Green holds 1, 5, 6 (three each, so it is Orange's
  // turn); Orange takes 4.
  const RULE_SVG = (() => {
    const own = { 3: 0, 8: 0, 9: 0, 1: 1, 5: 1, 6: 1, 4: 2 };
    const col = ['#e4572e', '#2a9d8f', '#e4572e'];
    let s = '';
    for (let v = 1; v <= 9; v++) {
      const x = 14 + (v - 1) * 46, o = own[v];
      const fill = o == null ? '#f6e2bd' : col[o];
      s += `<rect x="${x}" y="22" width="40" height="40" rx="8" fill="${fill}" stroke="${o === 2 ? '#ffd23f' : 'none'}" stroke-width="4"/>`;
      s += `<text x="${x + 20}" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="${o == null ? '#4a2c10' : '#fff'}">${v}</text>`;
    }
    return `<svg class="rd-fifteen" viewBox="0 0 440 150" role="img" aria-label="Example: Orange takes 4 and makes 3 + 4 + 8 = 15">
      <text x="220" y="14" text-anchor="middle" font-size="12" fill="#66707a">Orange has 3, 8, 9. Green has 1, 5, 6. Orange takes 4 (gold ring).</text>
      ${s}
      <text x="220" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#e4572e">3 + 4 + 8 = 15</text>
      <text x="220" y="122" text-anchor="middle" font-size="13" fill="#66707a">Orange wins. The 9 does not matter:</text>
      <text x="220" y="140" text-anchor="middle" font-size="13" fill="#66707a">only three numbers need to make 15.</text>
    </svg>`;
  })();

  TD.register({
    id: 'fifteen',
    title: 'Fifteen',
    icon: '🔢',
    kind: 'board',
    players: '2 (or 1 vs iPad)',
    time: '5 min',
    skills: ['numbers', 'strategy', 'logic'],
    blurb: 'Take turns picking numbers. First to hold three that add up to exactly 15 wins. It hides a secret.',
    coach: [
      'Add up two of your numbers. What third number would make 15? Is it still free?',
      'Add up two of the other player\'s numbers. What do they need? Can you take it first?',
      'Can you pick a number that gives you two different ways to make 15 next turn?',
      'Which number is part of the most ways to make 15? How could you check?',
      'If you take this number, what will the other player take next?',
    ],
    debrief: [
      'Which number was the most useful to have? Why do you think so?',
      'Was there a moment when one player had two ways to win at once?',
      'Now that you know (or guess) the secret, how would you play differently?',
      'Did the person who went first have an advantage?',
    ],
    rules: `
    <h3>What you need</h3>
    <p>Just this screen. 2 players, or 1 player against the iPad (with a grown-up watching).</p>
    <h3>Goal</h3>
    <p>Be the first to hold three numbers that add up to exactly 15 (in Advanced, four numbers that add up to 34).</p>
    <h3>Setting up</h3>
    <p>Type your names. Pick a level. <b>Medium</b> uses the numbers 1 to 9 and the magic total is 15. <b>Advanced</b> uses 1 to 16 and you need <b>four</b> numbers that add up to 34. Tap Start.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Look at the numbers nobody has taken yet.</li>
      <li>Tap one. It turns your colour and goes into your tray at the top.</li>
      <li>Pass the iPad to the other player.</li>
    </ol>
    <h3>How to win</h3>
    <p>You win as soon as any three of your numbers add up to exactly 15. You can hold more than three numbers; only three of them need to make 15. The iPad checks the adding for you. If all the numbers are taken and nobody has 15, the game is a draw (nobody wins).</p>
    <h3>Example</h3>
    ${RULE_SVG}
    <h3>Hints</h3>
    <p>Tap <b>Hint</b> for a question that helps you think. Tap <b>Show me</b> after that if you want the answer: a gold ring means "this number wins for you", a red ring means "the other player needs this one".</p>
    <h3>Tips</h3>
    <ul>
      <li>Every turn, ask two questions. Can I make 15 now? Can the other player make 15 on their next turn?</li>
      <li>Some numbers are part of more ways to make 15 than others. Try to find out which one is in the most. Is it a good first pick?</li>
      <li>The best move makes two threats at once. The other player can only block one.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>The child may use <b>Hint</b> and the adult may not. Type the child's name first so she goes first in game one (after that, players take turns going first). Against the iPad on Medium, a draw is a good result: the iPad never makes a mistake at that level.</p>
    <h3>The maths inside</h3>
    <p>You practise adding three numbers and finding the missing one: if you have 9 and 4, you need 15 − 9 − 4 = 2. There is also a hidden pattern. Play a few games first, then tap <b>Secret</b> at the end of a game.</p>
    <details><summary><b>For grown-ups (spoiler)</b></summary>
    <p>There are exactly 8 ways to pick three different numbers from 1 to 9 that make 15, and they are the 8 lines of the Lo Shu magic square (2 7 6 / 9 5 1 / 4 3 8). So Medium is tic-tac-toe in disguise, and perfect play is a draw. Advanced is different: 86 sets of four numbers from 1 to 16 make 34, but a 4×4 magic square has only 10 lines, so it is not the same as 4×4 tic-tac-toe.</p></details>
    <h3>Make it yours</h3>
    <ul>
      <li>Play "Fifteen to lose": if you make 15, you lose. Who is forced to make it?</li>
      <li>Play on paper with 1 to 9 written in a row: cross out a number and write it on your side.</li>
    </ul>
    <h3>Fun fact</h3>
    <p>An old Chinese legend says a turtle came out of the river Lo with a square of dots on its shell. Every row added up to 15. The 4×4 square in the Advanced secret was engraved by the artist Albrecht Dürer in 1514; look for the year in its bottom row.</p>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-fifteen')) document.head.appendChild(h('style', { id: 'css-fifteen' }, CSS));
      const SAVE = 'fifteen:game';
      let level = TD.store.get('fifteen:level', 'medium');
      let vsAI = TD.store.get('fifteen:ai', false);
      let timers = [], onResize = null, secretOv = null;
      const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
      const stopAll = () => {
        timers.forEach(clearTimeout); timers = [];
        if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
        if (secretOv) { secretOv.remove(); secretOv = null; }
      };

      function seg(options, value, onPick) {
        const el = h('div', { class: 'seg' });
        options.forEach(([v, label]) => el.appendChild(h('button', { class: 'seg-btn' + (v === value ? ' on' : ''), onclick: () => onPick(v) }, label)));
        return el;
      }

      function setup() {
        stopAll();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.hist && LEVELS[saved.level]) {
          root.appendChild(h('div', { class: 'card ff-resume' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players[0].name + ' and ' + saved.players[1].name + ', ' + LEVELS[saved.level].label + ', ' + saved.hist.length + ' numbers taken.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], level, (v) => { level = v; TD.store.set('fifteen:level', v); setup(); }),
            h('p', { class: 'muted small mt' }, LEVELS[level].desc)),
          h('div', null, h('h3', null, 'Play against'),
            seg([[false, 'Each other'], [true, 'The iPad']], vsAI, (v) => { vsAI = v; TD.store.set('fifteen:ai', v); setup(); }),
            vsAI ? h('p', { class: 'muted small mt' }, level === 'medium' ? 'At Medium the iPad never makes a mistake. Can you get a draw? Can you work out why?' : 'At Advanced the iPad plays well but can be beaten.') : null));
        TD.playerSetup(root, { id: 'fifteen', min: vsAI ? 1 : 2, max: vsAI ? 1 : 2, extra, title: vsAI ? 'Who is playing the iPad?' : "Who's playing?" }, (ps) => {
          const players = vsAI ? [ps[0], { name: 'iPad', color: TD.COLORS[1], index: 1 }] : ps;
          play({ level, players, ai: vsAI ? 1 : -1, starter: 0, hist: [] });
        });
      }

      function play(cfg) {
        stopAll();
        TD.clear(root);
        const L = LEVELS[cfg.level], key = cfg.level, N = L.n;
        const players = cfg.players, ai = cfg.ai, starter = cfg.starter;
        const hist = cfg.hist.slice();
        let confirming = false, hintStep = 0, thinking = false;

        const ownerAt = (i) => (starter + i) % 2;
        const turnOf = () => ownerAt(hist.length);
        const masks = () => {
          const m = [0, 0];
          hist.forEach((v, i) => { m[ownerAt(i)] |= 1 << (v - 1); });
          return m;
        };
        const result = () => {
          const m = masks();
          for (let p = 0; p < 2; p++) { const s = winSetOf(key, m[p]); if (s) return { winner: p, set: s }; }
          if (hist.length === N) return { winner: -1, set: 0 };
          return null;
        };
        const save = () => TD.store.set(SAVE, { level: key, players, ai, starter, hist });

        const trays = players.map((p) => {
          const tiles = h('div', { class: 'ff-tray-tiles' });
          const cnt = h('b');
          const el = h('div', { class: 'ff-tray', style: '--pc:' + p.color }, h('div', { class: 'ff-tray-h' }, h('span', null, p.name), cnt), tiles);
          return { el, tiles, cnt };
        });
        const banner = TD.turnBanner();
        const status = h('div', { class: 'ff-status' });
        const grid = h('div', { class: 'ff-grid' });
        const rack = h('div', { class: 'ff-rack' }, grid);
        const controls = h('div', { class: 'ff-controls' });
        const hintBox = h('div', { class: 'ff-hint hidden' });
        const over = h('div', { class: 'ff-over hidden' });
        root.appendChild(h('div', { class: 'ff-play' }, h('div', { class: 'ff-trays' }, trays.map((t) => t.el)), banner, status, rack, hintBox, controls, over));

        const tiles = [];
        for (let v = 1; v <= N; v++) {
          const b = h('button', { class: 'ff-tile', 'aria-label': 'Number ' + v, onclick: () => take(v) }, String(v));
          tiles[v] = b; grid.appendChild(b);
        }

        function fit() {
          const W = Math.min(root.clientWidth || window.innerWidth - 32, 760) - 28;
          const top = rack.getBoundingClientRect().top + window.scrollY;
          const H = Math.max(160, window.innerHeight - top - 28 - 76 - (hintBox.classList.contains('hidden') ? 0 : 60) - 10);
          const opts = N === 9 ? [9, 5, 3] : [8, 4];
          let best = 0, bc = opts[0];
          for (const c of opts) {
            const r = Math.ceil(N / c), gap = 10;
            const s = Math.min((W - gap * (c - 1)) / c, (H - gap * (r - 1)) / r, 124);
            if (s > best + 0.5) { best = s; bc = c; }
          }
          best = Math.max(44, Math.floor(best));
          grid.style.gridTemplateColumns = `repeat(${bc}, ${best}px)`;
          grid.style.setProperty('--ts', best + 'px');
        }

        const hints = () => {
          const t = turnOf(), m = masks();
          const win = [], block = [];
          for (let v = 1; v <= N; v++) {
            const b = 1 << (v - 1);
            if ((m[0] | m[1]) & b) continue;
            if (winSetOf(key, m[t] | b)) win.push(v);
            if (winSetOf(key, m[1 - t] | b)) block.push(v);
          }
          return { win, block };
        };

        function paint(animLast) {
          const m = masks(), res = result(), t = turnOf();
          const winBits = res && res.winner >= 0 ? res.set : 0;
          const lastV = hist.length ? hist[hist.length - 1] : 0;
          const hs = !res && hintStep === 2 ? hints() : { win: [], block: [] };
          for (let v = 1; v <= N; v++) {
            const b = tiles[v], bit = 1 << (v - 1);
            const o = m[0] & bit ? 0 : m[1] & bit ? 1 : -1;
            b.className = 'ff-tile';
            b.innerHTML = '';
            b.textContent = String(v);
            if (o >= 0) {
              b.classList.add('own');
              b.style.setProperty('--pc', players[o].color);
              if (!(animLast && v === lastV)) b.classList.add('old');
            } else b.style.removeProperty('--pc');
            if (v === lastV && !res) b.classList.add('last');
            if (winBits & bit) b.classList.add('win');
            else if (res && res.winner >= 0) b.classList.add('dim');
            if (hs.win.includes(v)) { b.classList.add('hint-win'); b.appendChild(h('span', { class: 'ff-badge' }, '★')); }
            else if (hs.block.includes(v)) { b.classList.add('hint-block'); b.appendChild(h('span', { class: 'ff-badge' }, '!')); }
            b.disabled = !!res || o >= 0 || thinking || (ai >= 0 && t === ai);
          }
          trays.forEach((tr, p) => {
            TD.clear(tr.tiles);
            bitsOf(m[p], N).forEach((v) => tr.tiles.appendChild(h('span', { class: 'ff-mini' + (winBits & (1 << (v - 1)) && res.winner === p ? ' win' : ''), style: '--pc:' + players[p].color }, String(v))));
            tr.cnt.textContent = '';
            tr.el.classList.toggle('on', !res && p === t);
          });
          // banner + status
          if (res) {
            if (res.winner >= 0) {
              const nums = bitsOf(res.set, N);
              banner.set(players[res.winner], players[res.winner].name + ' wins!');
              status.textContent = nums.join(' + ') + ' = ' + L.t;
            } else {
              banner.set(null, 'A draw');
              status.textContent = 'All the numbers are taken and nobody made ' + L.t + '.';
            }
          } else {
            const p = players[t];
            banner.set(p, thinking ? 'The iPad is thinking…' : p.name + "'s turn: pick a number");
            if (thinking) status.textContent = '';
            else if (lastV) status.textContent = players[ownerAt(hist.length - 1)].name + ' took ' + lastV + '.';
            else status.textContent = 'Find ' + L.k + ' numbers that add up to ' + L.t + '.';
          }
          drawHint();
          drawControls();
        }

        function drawHint() {
          const res = result();
          if (res || hintStep === 0 || thinking) { hintBox.classList.add('hidden'); return; }
          hintBox.classList.remove('hidden');
          TD.clear(hintBox);
          const t = turnOf(), other = players[1 - t];
          if (hintStep === 1) {
            hintBox.appendChild(h('div', null, 'Can you make ' + L.t + ' with this pick? Add up ' + (L.k - 1) + ' of ' + other.name + '\'s numbers: what does ' + other.name + ' need?'));
          } else {
            const hs = hints();
            const bits = [];
            if (hs.win.length) bits.push('★ Gold ring: ' + hs.win.join(' or ') + ' makes ' + L.t + ' for you.');
            if (hs.block.length) bits.push('! Red ring: ' + other.name + ' needs ' + hs.block.join(' or ') + '.');
            if (!bits.length) bits.push('Nobody can make ' + L.t + ' on the next pick. Look for a number that sets up two ways for you.');
            hintBox.appendChild(h('div', null, bits.join(' ')));
          }
        }

        function drawControls() {
          TD.clear(controls);
          const res = result();
          if (res) return;
          if (confirming) {
            controls.appendChild(h('span', { style: 'font-weight:800' }, 'Take back the last move?'));
            controls.appendChild(h('button', { class: 'btn primary', onclick: undo }, 'Yes, undo'));
            controls.appendChild(h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No'));
            return;
          }
          const humanMoves = hist.some((_, i) => ownerAt(i) !== ai);
          controls.appendChild(h('button', { class: 'btn ghost', disabled: !humanMoves || thinking, onclick: () => { confirming = true; drawControls(); } }, '↩ Undo'));
          const humanTurn = !(ai >= 0 && turnOf() === ai);
          if (hintStep === 0) controls.appendChild(h('button', { class: 'btn ghost', disabled: !humanTurn || thinking, onclick: () => { hintStep = 1; paint(); fit(); } }, '💡 Hint'));
          else if (hintStep === 1) controls.appendChild(h('button', { class: 'btn sun', onclick: () => { hintStep = 2; paint(); } }, 'Show me'));
          else controls.appendChild(h('button', { class: 'btn ghost', onclick: () => { hintStep = 0; paint(); fit(); } }, 'Hide hint'));
        }

        function undo() {
          confirming = false;
          if (ai >= 0) {
            while (hist.length) { const who = ownerAt(hist.length - 1); hist.pop(); if (who !== ai) break; }
          } else hist.pop();
          TD.beep('tick');
          save();
          hintStep = 0;
          paint(); fit();
          maybeAI();
        }

        function take(v, fromAI) {
          if (result() || thinking && !fromAI) return;
          const m = masks();
          if ((m[0] | m[1]) & (1 << (v - 1))) return;
          if (!fromAI && ai >= 0 && turnOf() === ai) return;
          hist.push(v);
          hintStep = 0; confirming = false;
          const res = result();
          if (res) { finish(res); return; }
          TD.beep('tick');
          save();
          paint(true); fit();
          maybeAI();
        }

        function maybeAI() {
          if (ai < 0 || result() || turnOf() !== ai) return;
          thinking = true; paint();
          later(() => {
            const m = masks();
            const v = key === 'medium' ? aiMedium(m[ai], m[1 - ai]) : aiAdvanced(m[ai], m[1 - ai]);
            thinking = false;
            take(v, true);
          }, 800);
        }

        function finish(res) {
          TD.store.del(SAVE);
          paint(true); fit();
          const nums = res.winner >= 0 ? bitsOf(res.set, N) : [];
          let title, sub;
          if (res.winner >= 0) {
            const w = players[res.winner];
            title = w.name + ' wins!';
            sub = nums.join(' + ') + ' = ' + L.t + '.';
            if (ai >= 0 && res.winner === ai) sub += ' Tap Secret on the board to see how the iPad thinks.';
          } else {
            title = 'A draw';
            sub = 'Nobody made ' + L.t + '. ' + (key === 'medium' ? 'When both players make no mistakes, this game is always a draw.' : '');
          }
          TD.gameOver({ title, sub, color: res.winner >= 0 ? players[res.winner].color : '#1f4e5f' });
          TD.clear(over);
          over.classList.remove('hidden');
          over.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => play({ level: key, players, ai, starter: 1 - starter, hist: [] }) }, 'Play again'),
            h('button', { class: 'btn sun big', onclick: () => secretAsk(res) }, '🤫 Secret'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players')));
        }

        // ---------- the secret ----------
        function secretAsk(res) {
          if (secretOv) secretOv.remove();
          const inner = h('div', { class: 'ff-secret-in' },
            h('div', { style: 'font-size:3rem' }, '🤫'),
            h('h2', null, 'Want to see the secret?'),
            h('p', { class: 'center' }, 'This game hides a pattern. Once you see it, you might never play it the same way again. Do you want to guess first?'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary big', onclick: () => secretShow(inner, res) }, 'Yes, show me'),
              h('button', { class: 'btn ghost', onclick: () => { secretOv.remove(); secretOv = null; } }, 'Not yet')));
          secretOv = h('div', { class: 'ff-secret-ov', onclick: (e) => { if (e.target === secretOv) { secretOv.remove(); secretOv = null; } } }, inner);
          document.body.appendChild(secretOv);
        }

        function secretShow(inner, res) {
          TD.clear(inner);
          const NS = 'http://www.w3.org/2000/svg';
          const sq = SQUARES[key], m = sq.length, C = 100, P = 12, W = m * C + 2 * P;
          const svg = document.createElementNS(NS, 'svg');
          svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
          svg.setAttribute('class', 'ff-sq');
          const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; };
          const defs = el('defs', {});
          const g = el('linearGradient', { id: 'ff-wood', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
          el('stop', { offset: 0, 'stop-color': '#c98b4f' }, g); el('stop', { offset: 1, 'stop-color': '#94592a' }, g);
          el('rect', { x: 0, y: 0, width: W, height: W, rx: 18, fill: 'url(#ff-wood)' });
          const where = {};
          for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) {
            where[sq[r][c]] = [P + c * C + C / 2, P + r * C + C / 2];
            el('rect', { x: P + c * C + 5, y: P + r * C + 5, width: C - 10, height: C - 10, rx: 12, fill: '#fff4dc' });
            const tx = el('text', { x: P + c * C + C / 2, y: P + r * C + C / 2 + 12, 'text-anchor': 'middle', 'font-size': 36, 'font-weight': 800, fill: '#b08a5a' });
            tx.textContent = sq[r][c];
          }
          const lines = squareLines(key);
          const winLine = res.winner >= 0 ? lines.find((ln) => ln.mask === res.set) : null;
          const sum = key === 'medium' ? 15 : 34;
          const caption = h('p', { class: 'center', style: 'font-weight:800;min-height:1.5em' }, 'Watch your game again, on this square.');
          const again = h('button', { class: 'btn ghost' }, '▶ Replay');
          const body = h('div');
          inner.appendChild(h('h2', null, key === 'medium' ? 'It is tic-tac-toe in disguise' : 'A magic square, and a surprise'));
          inner.appendChild(svg);
          inner.appendChild(caption);
          inner.appendChild(body);
          inner.appendChild(h('div', { class: 'row center mt' }, again, h('button', { class: 'btn primary', onclick: () => { secretOv.remove(); secretOv = null; } }, 'Close')));
          if (key === 'medium') {
            body.appendChild(h('p', null, 'In this square every row, every column and both diagonals add up to 15. Check one: 2 + 7 + 6 = 15.'));
            body.appendChild(h('p', null, 'There are exactly 8 ways to pick three different numbers from 1 to 9 that make 15, and they are the 8 lines of this square. So picking numbers that make 15 is the same as getting three in a row. 5 sits in the middle, on 4 lines.'));
          } else {
            body.appendChild(h('p', null, 'In this square every row, every column and both diagonals add up to 34. That is 10 lines.'));
            body.appendChild(h('p', null, 'But there are 86 different sets of four numbers from 1 to 16 that add up to 34, and only 10 of them are lines. So the Advanced game is not quite 4×4 tic-tac-toe: there are many more ways to win. Can you find a set that makes 34 but is not a line? Try the four corners.'));
          }
          const layer = el('g', {});
          const run = () => {
            timers.forEach(clearTimeout); timers = [];
            while (layer.firstChild) layer.removeChild(layer.firstChild);
            hist.forEach((v, i) => later(() => {
              const [x, y] = where[v], col = players[ownerAt(i)].color;
              const d = el('g', { class: 'ff-disc' }, layer);
              el('circle', { cx: x + 2, cy: y + 4, r: 36, fill: '#000', 'fill-opacity': 0.2 }, d);
              el('circle', { cx: x, cy: y, r: 36, fill: col }, d);
              el('ellipse', { cx: x - 10, cy: y - 14, rx: 14, ry: 8, fill: '#fff', 'fill-opacity': 0.35 }, d);
              const tx = el('text', { x, y: y + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#fff' }, d);
              tx.textContent = v;
              caption.textContent = (i + 1) + '. ' + players[ownerAt(i)].name + ' takes ' + v;
              TD.beep('tick');
            }, 300 + i * 650));
            later(() => {
              if (winLine) {
                const a = winLine.cells[0], b = winLine.cells[winLine.cells.length - 1];
                const ln = el('line', { class: 'ff-line', x1: P + a[1] * C + C / 2, y1: P + a[0] * C + C / 2, x2: P + b[1] * C + C / 2, y2: P + b[0] * C + C / 2, stroke: '#ffd23f', 'stroke-width': 16, 'stroke-linecap': 'round' }, layer);
                layer.insertBefore(ln, layer.firstChild);
                bitsOf(res.set, N).forEach((v) => { const [x, y] = where[v]; el('circle', { cx: x, cy: y, r: 40, fill: 'none', stroke: '#ffd23f', 'stroke-width': 6 }, layer); });
                caption.textContent = players[res.winner].name + ' got ' + m + ' in a row: ' + bitsOf(res.set, N).join(' + ') + ' = ' + sum;
              } else if (res.winner >= 0) {
                bitsOf(res.set, N).forEach((v) => { const [x, y] = where[v]; el('circle', { cx: x, cy: y, r: 42, fill: 'none', stroke: '#ffd23f', 'stroke-width': 8 }, layer); });
                caption.textContent = bitsOf(res.set, N).join(' + ') + ' = ' + sum + ', but it is not a line on the square.';
              } else caption.textContent = 'Nobody got a line: a draw, just like tic-tac-toe.';
              TD.beep('good');
            }, 300 + hist.length * 650 + 200);
          };
          again.onclick = run;
          run();
        }

        onResize = () => { if (root.isConnected) fit(); };
        window.addEventListener('resize', onResize);
        paint();
        fit();
        const res0 = result();
        if (res0) finish(res0); else maybeAI();
      }

      setup();
      return stopAll;
    },
  });

  // exposed for self-tests only
  TD._fifteen = { SETS, LEVELS, SQUARES, squareLines, winSetOf, aiMedium, aiAdvanced, solve };
})();
