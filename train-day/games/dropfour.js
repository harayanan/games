// games/dropfour.js — Drop Four: drop discs down the columns, four in a row wins. Pass-the-iPad, 2–3 players.
// 2 players: 7 columns x 6 rows. 3 players: 9 columns x 7 rows.
(function () {
  'use strict';
  const ID = 'dropfour', SAVE = ID + ':game', SHOW = ID + ':show';
  const NS = 'http://www.w3.org/2000/svg';
  const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
  const dims = (n) => (n >= 3 ? { C: 9, R: 7 } : { C: 7, R: 6 });

  // ---------- rules engine (pure) ----------
  function landRow(g, c) { for (let r = g.length - 1; r >= 0; r--) if (g[r][c] < 0) return r; return -1; }
  function lineAt(g, r, c, p) {
    const R = g.length, C = g[0].length;
    for (const [dr, dc] of DIRS) {
      const cells = [[r, c]];
      for (const s of [1, -1]) {
        let rr = r + dr * s, cc = c + dc * s;
        while (rr >= 0 && rr < R && cc >= 0 && cc < C && g[rr][cc] === p) { cells.push([rr, cc]); rr += dr * s; cc += dc * s; }
      }
      if (cells.length >= 4) return cells.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    }
    return null;
  }
  function wouldWin(g, c, p) {
    const r = landRow(g, c);
    if (r < 0) return false;
    g[r][c] = p;
    const w = !!lineAt(g, r, c, p);
    g[r][c] = -1;
    return w;
  }
  // Who drops disc number k (0-based). With a head start (extra > 0) seat 0 drops 1 + extra discs on the first turn.
  const whoAt = (k, n, extra) => (k <= (extra || 0) ? 0 : (k - (extra || 0)) % n);
  // Replay a move list (column numbers) into a full state. Throws on an illegal list.
  function compute(moves, n, extra) {
    const { C, R } = dims(n);
    const g = Array.from({ length: R }, () => Array(C).fill(-1));
    const pos = [];
    let win = null, winner = -1;
    for (let k = 0; k < moves.length; k++) {
      const c = moves[k];
      if (winner >= 0 || !(c >= 0 && c < C)) throw new Error('bad move');
      const r = landRow(g, c);
      if (r < 0) throw new Error('full column');
      const p = whoAt(k, n, extra);
      g[r][c] = p;
      pos.push([r, c]);
      const line = lineAt(g, r, c, p);
      if (line) { win = line; winner = p; }
    }
    const full = moves.length === R * C;
    return { g, C, R, n, pos, win, winner, draw: winner < 0 && full, over: winner >= 0 || full, turn: whoAt(moves.length, n, extra) };
  }
  const legal = (st) => (st.over ? [] : [...Array(st.C).keys()].filter((c) => st.g[0][c] < 0));

  // ---------- look ----------
  const CSS = `
.game-dropfour .df-status { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 8px; text-align: center; font-weight: 700; color: var(--muted); min-height: 48px; margin: -6px 0 4px; font-size: .98rem; line-height: 1.25; }
.game-dropfour .df-wrap { display: flex; justify-content: center; }
.game-dropfour .df-svg { display: block; height: auto; touch-action: manipulation; max-width: 100%; }
.game-dropfour .df-ctrl { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; margin-top: 12px; }
.game-dropfour .df-ctrl .btn { min-height: 46px; padding: 8px 16px; }
.game-dropfour .btn.tgl.on { background: #dcecf0; }
.game-dropfour .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; box-shadow: 0 3px 0 #a73a18; }
.game-dropfour .df-resume { max-width: 520px; margin: 0 auto 14px; }
.game-dropfour .df-note { font-size: .92rem; color: var(--muted); }
.game-dropfour .df-hit { cursor: pointer; }
.game-dropfour .df-show { margin-left: 6px; border: 2px solid var(--rail); background: #fff; color: var(--rail); border-radius: 10px; padding: 4px 12px; min-height: 44px; font-weight: 800; font-size: .95rem; }
.game-dropfour .df-hit:active { fill: rgba(255,255,255,.12); }
.game-dropfour .df-win { animation: df-pulse 1s ease-in-out infinite alternate; }
@keyframes df-pulse { from { opacity: .55; } to { opacity: 1; } }
@media (max-width: 520px) {
  .game-dropfour .df-wrap { margin: 0 -10px; }
  .game-dropfour .df-ctrl { gap: 6px; }
  .game-dropfour .df-ctrl .btn { padding: 7px 9px; font-size: .86rem; }
}
svg.rd-dropfour, .rules-body svg.rd-dropfour { display: block; width: 100%; max-width: 360px; height: auto; margin: 10px auto; }
.rdc-dropfour { font-size: .9rem; color: var(--muted); text-align: center; margin-top: -4px; }
`;
  const injectCSS = () => {
    if (document.getElementById('css-' + ID)) return;
    const s = document.createElement('style');
    s.id = 'css-' + ID; s.textContent = CSS;
    document.head.appendChild(s);
  };
  if (document.head) injectCSS(); // also styles the rules diagrams when the manual is opened first

  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('');
  };

  // Rules diagram: a small 7x6 board with a slanted winning four.
  const diagram = (() => {
    const C = 7, R = 6, S = 40, P = 8, W = C * S + P * 2, H = R * S + P * 2;
    const col = ['#e4572e', '#2a9d8f'];
    const set = { '5,1': 0, '4,2': 0, '3,3': 0, '2,4': 0, '4,3': 0, '4,4': 0, '5,2': 1, '5,3': 1, '5,4': 1, '3,4': 1, '5,5': 1 };
    let s = `<svg class="rd-dropfour" viewBox="0 0 ${W} ${H}" xmlns="${NS}" role="img" aria-label="A board where orange has four on a slant">`;
    s += `<rect x="0" y="0" width="${W}" height="${H}" rx="14" fill="#1f4e5f"/>`;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const v = set[r + ',' + c];
      const x = P + c * S + S / 2, y = P + r * S + S / 2;
      s += `<circle cx="${x}" cy="${y}" r="15" fill="${v == null ? '#f6f1e7' : col[v]}"/>`;
      if (v != null) s += `<circle cx="${x - 4}" cy="${y - 5}" r="5" fill="#fff" opacity=".35"/>`;
    }
    const a = [P + 1 * S + S / 2, P + 5 * S + S / 2], b = [P + 4 * S + S / 2, P + 2 * S + S / 2];
    s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#f2b632" stroke-width="7" stroke-linecap="round" opacity=".9"/>`;
    s += '</svg>';
    return s;
  })();
  const diagram2 = (() => {
    // Show moves: rings where discs land, gold star for a win, red ! for a block.
    const C = 5, R = 3, S = 44, P = 8, W = C * S + P * 2, H = R * S + P * 2;
    const col = ['#e4572e', '#2a9d8f'];
    const set = { '2,0': 1, '2,1': 0, '2,2': 0, '2,3': 0, '1,1': 1, '1,2': 1, '1,3': 1, '0,2': 0 };
    let s = `<svg class="rd-dropfour" viewBox="0 0 ${W} ${H}" xmlns="${NS}" role="img" aria-label="Show moves rings">`;
    s += `<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="#1f4e5f"/>`;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const v = set[r + ',' + c], x = P + c * S + S / 2, y = P + r * S + S / 2;
      s += `<circle cx="${x}" cy="${y}" r="17" fill="${v == null ? '#f6f1e7' : col[v]}"/>`;
    }
    const ring = (c, r, color, txt) => {
      const x = P + c * S + S / 2, y = P + r * S + S / 2;
      return `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="${color}" stroke-width="4"/>` +
        `<text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="${color}">${txt}</text>`;
    };
    s += ring(4, 2, '#d89b0b', '★');
    s += ring(0, 1, '#c0392b', '!');
    s += ring(1, 0, '#9aa3ab', '');
    s += ring(3, 0, '#9aa3ab', '');
    s += '</svg>';
    return s;
  })();

  TD.register({
    id: ID,
    title: 'Drop Four',
    icon: '🔴',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    blurb: 'Drop discs down the columns. Get four of yours in a line before anyone else.',
    rules: `
      <h3>What you need</h3>
      <p>This iPad and 2 or 3 players. Sit side by side so everyone can see the board.</p>
      <h3>Goal</h3>
      <p>Be the first to get four of your discs in a line.</p>
      <h3>Setting up</h3>
      <ul>
        <li>Type each player's name. Each player gets a colour.</li>
        <li>With 2 players the board is 7 columns wide and 6 rows tall. With 3 players it is 9 wide and 7 tall.</li>
        <li>A <b>column</b> is one up-and-down line of holes.</li>
      </ul>
      <h3>On your turn</h3>
      <ol>
        <li>Check the coloured bar at the top. It shows whose turn it is.</li>
        <li>Tap anywhere in a column, top or bottom.</li>
        <li>Your disc falls down to the lowest empty hole in that column.</li>
        <li>Pass the iPad to the next player.</li>
      </ol>
      <p>A full column can't take any more discs. Pick another one.</p>
      <h3>How to win</h3>
      <ul>
        <li>Four of your discs in a line wins: across, up and down, or on a slant.</li>
        <li>If the board fills up and nobody has four in a line, the game is a draw.</li>
      </ul>
      <h3>Example</h3>
      ${diagram}
      <p class="rdc-dropfour">Orange has four on a slant, from the bottom row up to the right. Orange wins.</p>
      <h3>Show moves</h3>
      <p>When Show moves is on, a dashed ring shows where a disc would land in each column.</p>
      <p>If someone could make four on the next drop, a question appears above the board first. Try to find it yourself. If you are stuck, tap <b>Show me</b>.</p>
      ${diagram2}
      <p class="rdc-dropfour">The bottom of a board, orange to play, after tapping Show me. The gold star: orange wins by dropping there. The red !: green could make four there, so orange would block it if there were no star.</p>
      <h3>Tips</h3>
      <ul>
        <li>Start in the middle column. A disc there can be part of more lines than a disc at the edge.</li>
        <li>Before you drop, look at the hole just above where your disc will land. If another player could win in that hole, your disc lets them.</li>
        <li>Try to make two ways to win at once. The other player can only block one of them.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>Going first is an advantage. Use <b>Head start</b> on the setup screen and pick the child: she goes first in every game. For a bigger head start, choose <b>Goes first + 1 extra disc</b>: she drops two discs on her first turn. Two discs side by side on the bottom row make a threat the adult must answer straight away. Can she find out why?</p>
      <h3>Fun fact</h3>
      <p>People have played drop-the-disc games in standing frames for about 50 years. In 1988 two computer scientists, working separately, showed that on the 7 by 6 board the first player can always win with perfect play, starting in the middle column. Nobody can remember all those moves, so the game is still fun.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>No-middle rule: nobody may drop into the middle column for the first 6 discs. Does the game feel different?</li>
        <li>Say-it rule: turn Show moves off. Before you drop, say out loud where the danger is. If you miss one, the others may tell you once.</li>
        <li>Invent your own rule, play one game with it, then vote: keep it or drop it?</li>
      </ul>
      <h3>Undo and saving</h3>
      <p>Undo takes back the last disc. You tap it twice so nobody does it by accident. If you close the app, the game waits for you: tap Continue next time.</p>`,

    skills: ['strategy', 'observation'],
    coach: [
      'Can anyone make four on the next drop? Check every column.',
      'Look at the hole just above where your disc would land. Who could use it next?',
      'Which column helps you and blocks the other player at the same time?',
      'Can you make two ways to win at once?',
      'Count your discs in the middle column. Why might the middle matter?',
      'Where would you drop if you were the other player?',
    ],
    debrief: [
      'When did you first see the winning line coming?',
      'Was there a drop you wish you could take back? Why?',
      'Did anyone set up two threats at once? How?',
      'Did a disc you dropped give someone else a space to win above it?',
    ],
    engine: { compute, legal, dims, whoAt },

    mount(root) {
      const { h } = TD;
      injectCSS();
      let raf = 0, onResize = null;
      const unbind = () => {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
      };
      let showMoves = TD.store.get(SHOW, true);

      const loadSaved = () => {
        const s = TD.store.get(SAVE, null);
        if (!s || !Array.isArray(s.players) || !Array.isArray(s.moves) || s.players.length < 2 || s.players.length > 3) return null;
        try { if (compute(s.moves, s.players.length, s.extra || 0).over) return null; } catch (e) { return null; }
        return s;
      };

      function setup() {
        unbind();
        TD.clear(root);
        const saved = loadSaved();
        if (saved) {
          root.appendChild(h('div', { class: 'card df-resume center' },
            h('h3', null, 'A game is still going'),
            h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + ': ' + saved.moves.length + ' discs dropped.'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.moves, saved.hs || null) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        // Head start: hs.slot = colour slot of the player who gets it (-1 nobody). That player always goes first;
        // with hs.extra = 1 they also drop two discs on their first turn.
        const hs = Object.assign({ slot: -1, extra: 0 }, TD.store.get(ID + ':hs', {}));
        const liveNames = TD.names();
        const whoSeg = h('div', { class: 'seg' }), howSeg = h('div', { class: 'seg' }), hsNote = h('p', { class: 'df-note' });
        let count = 3;
        const drawHs = () => {
          TD.clear(whoSeg); TD.clear(howSeg);
          if (hs.slot >= count) hs.slot = -1;
          [[-1, 'Nobody']].concat([0, 1, 2].slice(0, count).map((i) => [i, liveNames[i] || 'Player ' + (i + 1)])).forEach(([v, label]) => whoSeg.appendChild(h('button', {
            class: 'seg-btn' + (hs.slot === v ? ' on' : ''), onclick: () => { hs.slot = v; TD.store.set(ID + ':hs', hs); drawHs(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          [[0, 'Goes first'], [1, 'Goes first + 1 extra disc']].forEach(([v, label]) => howSeg.appendChild(h('button', {
            class: 'seg-btn' + (hs.extra === v ? ' on' : ''), onclick: () => { hs.extra = v; TD.store.set(ID + ':hs', hs); drawHs(); },
          }, label)));
          howSeg.classList.toggle('hidden', hs.slot < 0);
          const nm = liveNames[hs.slot] || 'Player ' + (hs.slot + 1);
          hsNote.textContent = hs.slot < 0 ? 'Going first is an advantage. Give it to the newer player in every game.'
            : nm + ' goes first in every game' + (hs.extra ? ' and drops 2 discs on the first turn.' : '.');
        };
        const extra = h('div', null,
          h('p', { class: 'df-note' }, '2 players: board 7 wide and 6 tall. 3 players: board 9 wide and 7 tall.'),
          h('h3', null, 'Head start'), whoSeg, hsNote, howSeg);
        const wrap = TD.playerSetup(root, { id: ID, min: 2, max: 3, extra }, (ps) => {
          TD.store.del(SAVE);
          play(ps, [], hs.slot >= 0 && ps.some((p) => p.index === hs.slot) ? { slot: hs.slot, extra: hs.extra } : null);
        });
        // playerSetup redraws itself when the player count changes; follow it.
        const sync = () => {
          const ins = wrap.querySelectorAll('.name-input');
          ins.forEach((inp, i) => { if (!inp.dataset.hs) { inp.dataset.hs = '1'; inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); drawHs(); }); } });
          if (ins.length && ins.length !== count) { count = ins.length; drawHs(); }
        };
        wrap.addEventListener('click', () => setTimeout(sync, 0));
        count = wrap.querySelectorAll('.name-input').length || 3;
        drawHs(); sync();
      }

      // hs: { slot, extra } head start or null. The head-start player sits in seat 0 (goes first).
      function play(players, startMoves, hs) {
        unbind();
        TD.clear(root);
        if (hs) {
          const k = players.findIndex((p) => p.index === hs.slot);
          if (k > 0) players = players.slice(k).concat(players.slice(0, k));
          else if (k < 0) hs = null;
        }
        const extra = hs ? hs.extra || 0 : 0;
        const n = players.length;
        const moves = startMoves.slice();
        let st = compute(moves, n, extra), busy = false, celebrated = st.over, ended = false, reveal = false;
        const { C, R } = st;
        const S = 100, PAD = 18, TOP = 70;
        const W = C * S + PAD * 2, BH = R * S + PAD * 2, H = TOP + BH + 10;
        const cx = (c) => PAD + c * S + S / 2, cy = (r) => TOP + PAD + r * S + S / 2;
        const save = () => TD.store.set(SAVE, { players, moves, hs, extra });

        const el = (tag, attrs, parent) => {
          const e = document.createElementNS(NS, tag);
          for (const k in attrs) e.setAttribute(k, attrs[k]);
          if (parent) parent.appendChild(e);
          return e;
        };
        const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'df-svg', role: 'img', 'aria-label': 'Drop Four board' });
        const defs = el('defs', {}, svg);
        // frame gradient + hole mask + disc gradients
        const fg = el('linearGradient', { id: 'df-frame', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
        el('stop', { offset: '0', 'stop-color': '#2b6a80' }, fg);
        el('stop', { offset: '1', 'stop-color': '#173d4b' }, fg);
        const sh = el('filter', { id: 'df-shadow', x: '-5%', y: '-5%', width: '110%', height: '115%' }, defs);
        el('feDropShadow', { dx: 0, dy: 6, stdDeviation: 6, 'flood-color': '#0b1c24', 'flood-opacity': '.35' }, sh);
        const hg = el('radialGradient', { id: 'df-hole', cx: '.5', cy: '.38', r: '.62' }, defs);
        el('stop', { offset: '0', 'stop-color': '#fbf8f1' }, hg);
        el('stop', { offset: '.75', 'stop-color': '#efe7d8' }, hg);
        el('stop', { offset: '1', 'stop-color': '#d9cfbd' }, hg);
        players.forEach((p, i) => {
          const g = el('radialGradient', { id: 'df-d' + i, cx: '.38', cy: '.32', r: '.75' }, defs);
          el('stop', { offset: '0', 'stop-color': shade(p.color, 0.35) }, g);
          el('stop', { offset: '.55', 'stop-color': p.color }, g);
          el('stop', { offset: '1', 'stop-color': shade(p.color, -0.3) }, g);
        });
        const mask = el('mask', { id: 'df-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, defs);
        el('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }, mask);
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) el('circle', { cx: cx(c), cy: cy(r), r: 40, fill: '#000' }, mask);

        el('rect', { x: 6, y: TOP + 4, width: W - 12, height: BH - 8, rx: 22, fill: 'url(#df-hole)' }, svg);
        const holes = el('g', {}, svg);
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) el('circle', { cx: cx(c), cy: cy(r) + 2, r: 40, fill: 'url(#df-hole)' }, holes);
        const discs = el('g', {}, svg);
        el('rect', { x: 0, y: TOP, width: W, height: BH, rx: 26, fill: 'url(#df-frame)', mask: 'url(#df-mask)', filter: 'url(#df-shadow)' }, svg);
        // rim light around each hole
        const rims = el('g', { 'pointer-events': 'none' }, svg);
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
          el('circle', { cx: cx(c), cy: cy(r), r: 41.5, fill: 'none', stroke: '#0e2a35', 'stroke-width': 3, opacity: '.55' }, rims);
          el('path', { d: `M ${cx(c) - 30} ${cy(r) + 30} A 42 42 0 0 0 ${cx(c) + 30} ${cy(r) + 30}`, fill: 'none', stroke: '#6fa6b8', 'stroke-width': 2.5, opacity: '.6' }, rims);
        }
        // little feet so it looks like a stand
        el('rect', { x: 14, y: TOP + BH - 6, width: 26, height: 14, rx: 5, fill: '#163a47' }, svg);
        el('rect', { x: W - 40, y: TOP + BH - 6, width: 26, height: 14, rx: 5, fill: '#163a47' }, svg);
        const marks = el('g', { 'pointer-events': 'none' }, svg);
        const arrows = el('g', { 'pointer-events': 'none' }, svg);
        const hits = el('g', {}, svg);
        for (let c = 0; c < C; c++) {
          const x = c === 0 ? 0 : PAD + c * S, w = S + (c === 0 || c === C - 1 ? PAD : 0);
          const hr = el('rect', { x, y: 0, width: w, height: H, fill: 'transparent', class: 'df-hit', 'data-col': c }, hits);
          hr.addEventListener('click', () => drop(c));
        }

        const drawDisc = (parent, p, x, y) => {
          const g = el('g', { transform: `translate(${x},${y})` }, parent);
          el('circle', { cx: 0, cy: 3, r: 38, fill: '#000', opacity: '.18' }, g);
          el('circle', { cx: 0, cy: 0, r: 38, fill: `url(#df-d${p})` }, g);
          el('circle', { cx: 0, cy: 0, r: 26, fill: 'none', stroke: shade(players[p].color, -0.25), 'stroke-width': 3, opacity: '.55' }, g);
          el('circle', { cx: 0, cy: 0, r: 23, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: '.35' }, g);
          el('ellipse', { cx: -12, cy: -16, rx: 11, ry: 6, fill: '#fff', opacity: '.35', transform: 'rotate(-30 -12 -16)' }, g);
          return g;
        };

        const bannerEl = TD.turnBanner();
        const status = h('div', { class: 'df-status', 'aria-live': 'polite' });
        const wrap = h('div', { class: 'df-wrap' }, svg);
        const ctrl = h('div', { class: 'df-ctrl' });
        const over = h('div', { class: 'game-over hidden mt' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => play(hs ? players : players.slice(1).concat(players[0]), [], hs) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
        root.appendChild(bannerEl);
        root.appendChild(status);
        root.appendChild(wrap);
        root.appendChild(ctrl);
        root.appendChild(over);

        // controls
        let armed = null, armT = 0;
        const disarm = () => { armed = null; clearTimeout(armT); paintCtrl(); };
        const arm = (k) => { armed = k; clearTimeout(armT); armT = setTimeout(disarm, 3500); paintCtrl(); };
        function paintCtrl() {
          TD.clear(ctrl);
          ctrl.appendChild(h('button', {
            class: 'btn ghost' + (armed === 'undo' ? ' armed' : ''), disabled: !moves.length || busy,
            onclick: () => (armed === 'undo' ? (disarm(), undo()) : arm('undo')),
          }, armed === 'undo' ? 'Tap again to undo' : '↶ Undo'));
          ctrl.appendChild(h('button', {
            class: 'btn ghost tgl' + (showMoves ? ' on' : ''), 'aria-pressed': String(showMoves),
            onclick: () => { showMoves = !showMoves; TD.store.set(SHOW, showMoves); paint(); },
          }, 'Show moves: ' + (showMoves ? 'on' : 'off')));
          if (!st.over) ctrl.appendChild(h('button', {
            class: 'btn ghost' + (armed === 'new' ? ' armed' : ''),
            onclick: () => (armed === 'new' ? (disarm(), TD.store.del(SAVE), setup()) : arm('new')),
          }, armed === 'new' ? 'Tap again: new game' : 'New game'));
        }

        function layout() {
          if (!svg.isConnected) return;
          const top = svg.getBoundingClientRect().top + window.scrollY;
          const below = ctrl.offsetHeight + 22;
          const maxH = window.innerHeight - top - below;
          const maxW = wrap.clientWidth;
          const w = Math.floor(Math.max(260, Math.min(maxW, (maxH * W) / H, 900)));
          svg.style.width = w + 'px';
        }
        onResize = layout;
        window.addEventListener('resize', onResize);

        function paintDiscs(skipLast) {
          TD.clear(discs);
          st.pos.forEach(([r, c], k) => {
            if (skipLast && k === st.pos.length - 1) return;
            drawDisc(discs, whoAt(k, n, extra), cx(c), cy(r));
          });
        }

        function paint() {
          TD.clear(marks);
          TD.clear(arrows);
          const last = st.pos[st.pos.length - 1];
          if (last) {
            el('circle', { cx: cx(last[1]), cy: cy(last[0]), r: 9, fill: '#fff', stroke: '#23303a', 'stroke-width': 3 }, marks);
          }
          let statusText = '', showBtn = false;
          if (st.over) {
            if (st.win) {
              // sort along the line so the stroke runs end to end
              const ends = st.win.slice().sort((p, q) => (p[1] - q[1]) || (p[0] - q[0]));
              const e1 = ends[0], e2 = ends[ends.length - 1];
              el('line', { x1: cx(e1[1]), y1: cy(e1[0]), x2: cx(e2[1]), y2: cy(e2[0]), stroke: '#f2b632', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: '.85', class: 'df-win' }, marks);
              st.win.forEach(([r, c]) => el('circle', { cx: cx(c), cy: cy(r), r: 42, fill: 'none', stroke: '#f2b632', 'stroke-width': 7 }, marks));
              const w = players[st.winner];
              bannerEl.set(w, w.name + ' wins!');
              statusText = 'Four in a row. The gold line shows it.';
              if (!celebrated) end(w.name + ' wins!', 'Four in a row.', w.color);
            } else {
              bannerEl.set(null, "It's a draw.");
              statusText = 'The board is full and nobody made four.';
              if (!celebrated) end("It's a draw", 'The board is full and nobody made four.', '#7a8791');
            }
            celebrated = true;
            TD.store.del(SAVE);
            over.classList.remove('hidden');
            requestAnimationFrame(() => over.scrollIntoView({ block: 'nearest' }));
          } else {
            celebrated = false;
            over.classList.add('hidden');
            const p = players[st.turn];
            bannerEl.set(p, p.name + "'s turn");
            const open = legal(st);
            open.forEach((c) => {
              const x = cx(c);
              el('path', { d: `M ${x - 16} ${TOP - 40} L ${x + 16} ${TOP - 40} L ${x} ${TOP - 16} Z`, fill: p.color, stroke: shade(p.color, -0.3), 'stroke-width': 3, 'stroke-linejoin': 'round', opacity: '.9' }, arrows);
            });
            statusText = extra && moves.length <= extra
              ? 'Head start: ' + p.name + ' drops 2 discs. This is disc ' + (moves.length + 1) + ' of 2.'
              : 'Tap a column to drop your disc.';
            if (showMoves) {
              const wins = [], blocks = [];
              open.forEach((c) => {
                if (wouldWin(st.g, c, st.turn)) wins.push(c);
                else if (players.some((_, q) => q !== st.turn && wouldWin(st.g, c, q))) blocks.push(c);
              });
              const hint = wins.length || blocks.length;
              open.forEach((c) => {
                const r = landRow(st.g, c), x = cx(c), y = cy(r);
                if (reveal && wins.includes(c)) {
                  el('circle', { cx: x, cy: y, r: 34, fill: 'none', stroke: '#d89b0b', 'stroke-width': 8 }, marks);
                  el('text', { x, y: y + 17, 'text-anchor': 'middle', 'font-size': 50, 'font-weight': 800, fill: '#d89b0b' }, marks).textContent = '★';
                } else if (reveal && blocks.includes(c)) {
                  el('circle', { cx: x, cy: y, r: 34, fill: 'none', stroke: '#c0392b', 'stroke-width': 8 }, marks);
                  el('text', { x, y: y + 17, 'text-anchor': 'middle', 'font-size': 50, 'font-weight': 800, fill: '#c0392b' }, marks).textContent = '!';
                } else {
                  el('circle', { cx: x, cy: y, r: 32, fill: 'none', stroke: p.color, 'stroke-width': 5, 'stroke-dasharray': '10 8', opacity: '.75' }, marks);
                }
              });
              if (hint && !reveal) {
                statusText = 'Can anyone make four next turn?';
                showBtn = true;
              } else if (wins.length) statusText = 'Gold star: you can make four there.';
              else if (blocks.length) statusText = 'Red !: someone else could make four there.';
            }
          }
          status.textContent = statusText;
          requestAnimationFrame(layout);
          if (showBtn) status.appendChild(h('button', { class: 'df-show', onclick: () => { reveal = true; TD.beep('tick'); paint(); } }, 'Show me'));
          paintCtrl();
        }

        function drop(c) {
          if (busy || st.over) return;
          if (landRow(st.g, c) < 0) { TD.beep('bad'); status.textContent = 'That column is full. Pick another one.'; return; }
          disarm();
          reveal = false;
          moves.push(c);
          st = compute(moves, n, extra);
          if (st.over) TD.store.del(SAVE); else save();
          busy = true;
          paintDiscs(true);
          TD.clear(marks); TD.clear(arrows);
          const [r] = st.pos[st.pos.length - 1];
          const g = drawDisc(discs, whoAt(moves.length - 1, n, extra), cx(c), TOP - 30);
          const from = TOP - 30, to = cy(r), dist = to - from;
          const dur = 160 + Math.sqrt(dist) * 16, t0 = performance.now();
          const step = (t) => {
            const k = Math.min(1, (t - t0) / dur);
            g.setAttribute('transform', `translate(${cx(c)},${from + dist * k * k})`);
            if (k < 1) { raf = requestAnimationFrame(step); return; }
            raf = 0;
            busy = false;
            TD.beep(st.over ? (st.win ? 'good' : 'done') : 'tick');
            paint();
          };
          raf = requestAnimationFrame(step);
        }

        // The whole game is over: TD.gameOver once per game, a plain celebration if it ends again after an undo.
        function end(title, sub, color) {
          if (ended) TD.celebrate(title, sub, color);
          else TD.gameOver({ title, sub, color });
          ended = true;
        }

        function undo() {
          if (busy || !moves.length) return;
          moves.pop();
          reveal = false;
          st = compute(moves, n, extra);
          save();
          TD.beep('tick');
          paintDiscs(false);
          paint();
        }

        paintDiscs(false);
        paint();
        layout();
        requestAnimationFrame(layout);
      }

      setup();
      return unbind;
    },
  });
})();
