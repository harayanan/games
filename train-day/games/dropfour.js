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
  // How a winning line runs, in words: across, up and down, or on a slant.
  const lineKind = (cells) => cells.every((q) => q[0] === cells[0][0]) ? 'across'
    : cells.every((q) => q[1] === cells[0][1]) ? 'up and down' : 'on a slant';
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
.game-dropfour .df-order { display: flex; justify-content: center; align-items: center; gap: 6px; flex-wrap: wrap; font-size: .9rem; color: var(--muted); margin: -4px 0 8px; }
.game-dropfour .df-order span { display: inline-flex; align-items: center; gap: 4px; }
.game-dropfour .df-order span.now { color: var(--ink); font-weight: 800; }
.game-dropfour .df-order i { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
.game-dropfour .df-note { font-size: .92rem; color: var(--muted); }
.game-dropfour .df-first { display: flex; align-items: center; gap: 10px; margin: 8px 0 4px; }
.game-dropfour .df-first .btn { min-height: 44px; }
.game-dropfour .df-hit { cursor: pointer; }
.game-dropfour .df-show { margin-left: 6px; border: 2px solid var(--rail); background: #fff; color: var(--rail); border-radius: 10px; padding: 4px 12px; min-height: 44px; font-weight: 800; font-size: .95rem; }
.game-dropfour .df-hit:active { fill: rgba(255,255,255,.12); }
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
    icon: '🟡',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    blurb: 'Drop discs down the columns. Get four of yours in a line before anyone else.',
    rules: `
      <h3>Goal</h3>
      <p class="goal">Be the first to get four of your discs in a line.</p>
      <h3>Setup</h3>
      <p>Type each name. Each player gets a colour. The first name goes first, unless someone has a head start.</p>
      <h3>On your turn</h3>
      <ol>
        <li>Look at the coloured bar. It shows whose turn it is.</li>
        <li>Tap a column. A column is one up-and-down line of holes.</li>
        <li>Your disc falls to the lowest empty hole.</li>
        <li>Pass the iPad to the next player.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">Four in a line wins: across, up and down, or on a slant. A full board with no line is a draw.</p>
      ${diagram}
      <p class="rdc-dropfour">Orange has four on a slant, going up to the right. Orange wins.</p>
      <hr>
      <h3>Tips</h3>
      <ul>
        <li>Start in the middle column. It is part of more lines than an edge column.</li>
        <li>Before you drop, look at the hole just above where your disc lands. Could someone win there next?</li>
        <li>Try to make two ways to win at once. The others can only block one.</li>
      </ul>
      <h3>Buttons and choices</h3>
      <ul>
        <li><b>Show moves</b>: a dashed ring shows where a disc would land in each column. Each player turns it on or off for their own turns.</li>
        <li>If someone could make four next drop, a question appears first. Look for it yourself. Stuck? Tap <b>Show me</b>.</li>
        <li>With Show moves on, three of your discs in a line with room for a fourth give a short pulse.</li>
        <li><b>↶ Take back</b> takes back the last disc. Tap it twice, so nobody does it by accident.</li>
        <li><b>New game</b>: go back with the arrow at the top, then tap New game on the card.</li>
        <li><b>Show me how</b> on the setup screen plays a guided first turn.</li>
        <li>A full column takes no more discs. Pick another one.</li>
        <li><b>3 players</b>: the board is 9 wide and 7 tall. With 2 players it is 7 wide and 6 tall.</li>
        <li>If you close the app, tap <b>Continue</b> next time to finish the game.</li>
      </ul>
      ${diagram2}
      <p class="rdc-dropfour">Orange to play, after tapping Show me. Gold star: orange wins by dropping there. Red !: green could make four there.</p>
      <h3>Head start</h3>
      <p>Going first helps. On the setup screen, tap the newer player's name under <b>Head start for</b>. That player goes first in every game. <b>Goes first + 1 extra disc</b> means two discs on the first turn. Two discs side by side on the bottom row are a threat. Can you find out why?</p>
      <h3>Make it yours</h3>
      <ul>
        <li>No-middle rule: nobody may drop into the middle column for the first 6 discs. Does the game feel different?</li>
        <li>Say-it rule: turn Show moves off. Before you drop, say out loud where the danger is.</li>
        <li>Invent your own rule, play one game with it, then vote: keep it or drop it?</li>
      </ul>
      <h3>Where it comes from</h3>
      <p>People have played drop-the-disc games in standing frames for about 50 years. In 1988 two computer scientists showed something, each on their own. On the 7 by 6 board, the first player can always win with perfect play. Nobody can remember all those moves, so the game is still fun.</p>`,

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
      let onResize = null;
      const unbind = () => {
        if (TD.fx) TD.fx.skip();
        if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
      };
      // Show moves is set per player, by name. A name not set yet uses the older shared setting.
      const showAll = TD.store.get(SHOW, true);
      const aids = TD.store.get(ID + ':aids', {});
      const aidOn = (name) => (Object.prototype.hasOwnProperty.call(aids, name) ? !!aids[name] : showAll);
      let guideNext = false; // "Show me how" on the setup screen: run the guided turn as soon as the game opens
      const dropGuide = () => {
        if (TD.guideCancel) { TD.guideCancel(); return; }
        document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };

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
          return; // while a game is saved, only its card shows: Continue, or New game for the setup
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
          hsNote.textContent = hs.slot < 0 ? 'Nobody has a head start. Tap a name to let that player always go first.'
            : nm + ' goes first in every game' + (hs.extra ? ' and drops 2 discs on the first turn.' : '.');
        };
        const extra = h('div', null,
          h('p', { class: 'df-note' }, '2 players: board 7 wide and 6 tall. 3 players: board 9 wide and 7 tall.'),
          h('div', { class: 'df-first' }, h('span', { class: 'df-note' }, 'First time?'),
            h('button', { class: 'btn ghost', onclick: () => { guideNext = true; const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); } }, '👀 Show me how')),
          h('h3', null, 'Head start for'), whoSeg, hsNote, howSeg);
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
        dropGuide();
        TD.clear(root);
        window.scrollTo(0, 0); // a long setup screen leaves the page scrolled; start every game at the top
        if (hs) {
          const k = players.findIndex((p) => p.index === hs.slot);
          if (k > 0) players = players.slice(k).concat(players.slice(0, k));
          else if (k < 0) hs = null;
        }
        const extra = hs ? hs.extra || 0 : 0;
        const n = players.length;
        const moves = startMoves.slice();
        let st = compute(moves, n, extra), busy = false, celebrated = st.over, ended = false, reveal = false;
        // gen goes up on every drop and take back, so a fall or a win that is still playing out can tell it is stale.
        let gen = 0;
        const FX = TD.fx;
        // A pause that a take back cancels (gen changes). Instant with reduced motion.
        // `after` (a Promise) also has to finish first, so the card never covers an effect still playing.
        const later = (ms, fn, after) => { const g0 = gen; Promise.all([after, new Promise((r) => setTimeout(r, FX.still() ? 0 : ms))]).then(() => { if (g0 === gen && svg.isConnected) fn(); }); };
        const { C, R } = st;
        const S = 100, PAD = 18, TOP = 54; // TOP: the band above the board for the column arrows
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

        // A disc is an outer group placed on its hole and an inner body that the fall and bounce move.
        const discEls = {};
        const drawDisc = (parent, p, x, y) => {
          const outer = el('g', { transform: `translate(${x},${y})` }, parent);
          const g = el('g', { 'data-td-shape': 'circle' }, outer);
          el('circle', { cx: 0, cy: 3, r: 38, fill: '#000', opacity: '.18' }, g);
          el('circle', { cx: 0, cy: 0, r: 38, fill: `url(#df-d${p})` }, g);
          el('circle', { cx: 0, cy: 0, r: 26, fill: 'none', stroke: shade(players[p].color, -0.25), 'stroke-width': 3, opacity: '.55' }, g);
          el('circle', { cx: 0, cy: 0, r: 23, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: '.35' }, g);
          el('ellipse', { cx: -12, cy: -16, rx: 11, ry: 6, fill: '#fff', opacity: '.35', transform: 'rotate(-30 -12 -16)' }, g);
          return g;
        };
        // A screen point on the board, from board units.
        const screenAt = (x, y) => { const b = svg.getBoundingClientRect(); return { x: b.left + (x * b.width) / W, y: b.top + (y * b.height) / H }; };

        const bannerEl = TD.turnBanner();
        const status = h('div', { class: 'df-status', 'aria-live': 'polite' });
        const wrap = h('div', { class: 'df-wrap' }, svg);
        const ctrl = h('div', { class: 'df-ctrl' });
        const over = h('div', { class: 'game-over hidden mt' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => play(hs ? players : players.slice(1).concat(players[0]), [], hs) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
        root.appendChild(bannerEl);
        // Three players: who goes after whom, with the player to move in bold.
        const orderEl = h('div', { class: 'df-order' });
        if (n === 3) root.appendChild(orderEl);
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
          // After the game, only Play again (below) shows. New game is not in the play row (two armed buttons side by
          // side were easy to mix up): the header's back button and the "A game is still going" card offer it.
          if (st.over) return;
          ctrl.appendChild(h('button', {
            class: 'btn ghost' + (armed === 'undo' ? ' armed' : ''), disabled: !moves.length || busy,
            onclick: () => (armed === 'undo' ? (disarm(), undo()) : arm('undo')),
          }, armed === 'undo' ? 'Tap again to take back' : '↶ Take back'));
          if (!st.over) {
            const me = players[st.turn].name, on = aidOn(me);
            ctrl.appendChild(h('button', {
              class: 'btn ghost tgl' + (on ? ' on' : ''), 'aria-pressed': String(on),
              onclick: () => { aids[me] = !on; TD.store.set(ID + ':aids', aids); paint(); },
            }, (on ? '✓ ' : '') + 'Show moves for ' + me));
          }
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

        function paintDiscs() {
          TD.clear(discs);
          for (const k in discEls) delete discEls[k];
          st.pos.forEach(([r, c], k) => { discEls[r + ',' + c] = drawDisc(discs, whoAt(k, n, extra), cx(c), cy(r)); });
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
              el('line', { x1: cx(e1[1]), y1: cy(e1[0]), x2: cx(e2[1]), y2: cy(e2[0]), stroke: '#f2b632', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: '.85' }, marks);
              // One see-through ring holder per winning hole, in order along the line: TD.fx.glowLine lights them one by one.
              const holders = ends.map(([r, c]) => el('circle', { cx: cx(c), cy: cy(r), r: 41, fill: 'none', 'data-td-shape': 'circle' }, marks));
              const w = players[st.winner];
              bannerEl.set(w, w.name + ' wins!');
              const how = lineKind(st.win);
              statusText = w.name + ' made four ' + how + '. The gold line shows it.';
              if (!celebrated) {
                // The board shows the win first: the four light up, a few dots in the winner's colour, then the card.
                const lastD = discEls[st.pos[st.pos.length - 1].join(',')];
                const lit = FX.glowLine(holders, '#f2b632', { sound: 'chime', gap: 0.01 }).catch(() => {}); // a take back mid-glow removes the rings' holders
                if (lastD) FX.burst(lastD, w.color);
                later(900, () => end(w.name + ' wins!', w.name + ' made four in a line ' + how + '.', w.color, w), lit);
              } else holders.forEach((x) => { x.setAttribute('stroke', '#f2b632'); x.setAttribute('stroke-width', 7); });
            } else {
              bannerEl.set(null, "It's a draw.");
              statusText = 'The board is full and nobody made four.';
              if (!celebrated) later(700, () => end("It's a draw", 'The board is full and nobody made four.', '#7a8791'));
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
              ? 'Head start: tap a column. Disc ' + (moves.length + 1) + ' of 2.'
              : 'Tap a column to drop your disc.';
            if (aidOn(p.name)) {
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
                statusText = 'Can anyone make four next turn? Look, then tap a column.';
                showBtn = true;
              } else if (wins.length) statusText = 'Gold star: drop there to make four.';
              else if (blocks.length) statusText = 'Red !: someone could make four there. Drop there to block.';
            }
          }
          status.textContent = statusText;
          if (n === 3) {
            TD.clear(orderEl);
            players.forEach((q, k) => {
              if (k) orderEl.appendChild(h('b', { 'aria-hidden': 'true' }, '→'));
              orderEl.appendChild(h('span', { class: !st.over && k === st.turn ? 'now' : '' }, h('i', { style: 'background:' + q.color }), q.name));
            });
          }
          requestAnimationFrame(layout);
          if (showBtn) status.appendChild(h('button', { class: 'df-show', onclick: () => { if (busy) return; reveal = true; TD.beep('tick'); paint(); } }, 'Show me'));
          paintCtrl();
        }

        function drop(c) {
          // A tap while a disc is still falling finishes the fall at once and does nothing else.
          if (busy) { FX.skip(); return; }
          if (st.over) return;
          if (landRow(st.g, c) < 0) {
            TD.sound('nope');
            status.textContent = 'That column is full. Tap another column.';
            FX.shake(discEls['0,' + c], { px: 6 });
            return;
          }
          disarm();
          // The first drop answers the "First time?" card.
          const oc = document.querySelector('.td-guide-offer');
          if (oc) { oc.remove(); TD.store.set('guide:' + ID, true); }
          reveal = false;
          moves.push(c);
          st = compute(moves, n, extra);
          if (st.over) TD.store.del(SAVE); else save();
          busy = true;
          const g0 = ++gen;
          paintDiscs();
          TD.clear(marks); TD.clear(arrows);
          paintCtrl();
          const [r] = st.pos[st.pos.length - 1];
          const body = discEls[r + ',' + c];
          // Fall from above the column, speeding up like a real disc, then one small bounce on the disc below.
          const dist = cy(r) - (TOP - 30);
          FX.sequence([
            () => FX.move(body, null, { from: screenAt(cx(c), TOP - 30), ease: 'power2.in', lift: 1, duration: 0.14 + Math.sqrt(dist) * 0.011 }),
            () => { TD.sound('place'); return FX.move(body, { x: 0, y: -Math.min(14, 6 + dist / 60) }, { duration: 0.07, ease: 'power1.out', lift: 1 }); },
            () => FX.move(body, { x: 0, y: 0 }, { duration: 0.09, ease: 'power1.in', lift: 1 }),
          ]).then(() => {
            if (g0 !== gen || !svg.isConnected) return;
            busy = false;
            paint();
            nearMiss(r, c);
          });
        }

        // Three in a row with an empty fourth cell at one end: the three give a short pulse in the player's colour.
        // Only for a player with Show moves on, so the harder setting stays quiet.
        function nearMiss(r, c) {
          if (st.over) return;
          const who = st.g[r][c];
          if (who < 0 || !aidOn(players[who].name)) return;
          const at = (rr, cc) => (rr >= 0 && rr < R && cc >= 0 && cc < C ? st.g[rr][cc] : -2);
          for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
            const line = [[r, c]];
            let a = 1; while (at(r + dr * a, c + dc * a) === who) { line.push([r + dr * a, c + dc * a]); a++; }
            let b = 1; while (at(r - dr * b, c - dc * b) === who) { line.push([r - dr * b, c - dc * b]); b++; }
            if (line.length !== 3) continue;
            if (at(r + dr * a, c + dc * a) !== -1 && at(r - dr * b, c - dc * b) !== -1) continue;
            line.forEach(([rr, cc]) => { const d = discEls[rr + ',' + cc]; if (d) FX.pop(d, { scale: 1.12 }); });
            return;
          }
        }

        // The whole game is over: TD.gameOver once per game, a plain celebration if it ends again after an undo.
        function end(title, sub, color, winner) {
          if (ended) TD.celebrate(title, sub, color);
          else TD.gameOver({ title, sub, color, winner: winner || null, players });
          ended = true;
        }

        function undo() {
          if (!moves.length) return;
          FX.skip();
          gen++;
          busy = false;
          moves.pop();
          reveal = false;
          st = compute(moves, n, extra);
          save();
          TD.sound('slide');
          paintDiscs();
          paint();
        }

        // Guided first turn: each player drops one disc into a glowing column, then a rule line.
        function runGuide() {
          const mid = Math.floor(C / 2);
          const col = (c) => () => svg.querySelector('.df-hit[data-col="' + c + '"]');
          const steps = [{ target: col(mid), wait: 900, text: players[0].name + ': tap the glowing column. Your disc falls to the lowest hole.' }];
          if (extra) steps.push({ target: col(mid - 1), wait: 900, text: 'Head start: ' + players[0].name + ' drops a second disc. Tap the glowing column.' });
          for (let k = 1; k < n; k++) steps.push({ target: col(k === 1 ? mid : mid + 1), wait: 900,
            text: players[k].name + ', your turn: tap the glowing column.' + (k === 1 ? ' Discs can stack on top of each other.' : '') });
          steps.push({ next: true, text: 'Your go, ' + players[0].name + '. Four in a row wins: across, up or on a slant.' });
          TD.guide(steps, { id: ID });
        }
        paintDiscs();
        paint();
        layout();
        requestAnimationFrame(layout);
        if (!moves.length && !st.over) {
          if (guideNext) { guideNext = false; setTimeout(() => { if (svg.isConnected) runGuide(); }, 300); }
          else TD.offerGuide(ID, runGuide);
        }
      }

      setup();
      return () => { unbind(); dropGuide(); };
    },
  });
})();
