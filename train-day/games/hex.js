// games/hex.js — Hex on a rhombus board, 2 players, pass-the-iPad.
// players[0] joins the top and bottom rows; players[1] joins the left and right columns.
// The board is drawn tall (transposed) when the screen is tall, so the cells stay big.
(function () {
  'use strict';
  const COL = ['#e4572e', '#2a9d8f'];

  // Small board picture for the rules manual. stones: { 'r,c': 0|1 }, gold: ['r,c'], dash: ['r,c']
  function pic(N, stones, gold, dash, label) {
    const s = 16, w = s * Math.sqrt(3);
    const at = (r, c) => [w * (c + r / 2), r * 1.5 * s];
    const cs = [at(0, 0), at(0, N - 1), at(N - 1, N - 1), at(N - 1, 0)];
    const cx = cs.reduce((a, p) => a + p[0], 0) / 4, cy = cs.reduce((a, p) => a + p[1], 0) / 4;
    const out = cs.map(([x, y]) => { const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy); return [x + dx / L * 2.4 * s, y + dy / L * 2.4 * s]; });
    const xs = out.map((p) => p[0]), ys = out.map((p) => p[1]);
    const x0 = Math.min(...xs) - 4, y0 = Math.min(...ys) - 4, W = Math.max(...xs) - x0 + 4, H = Math.max(...ys) - y0 + 4;
    let o = `<svg viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}" class="rd-hex" role="img" aria-label="${label}">`;
    for (let i = 0; i < 4; i++) {
      const a = out[i], b = out[(i + 1) % 4];
      o += `<polygon points="${a[0].toFixed(1)},${a[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)}" fill="${COL[i % 2]}"/>`;
    }
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const [x, y] = at(r, c);
      const pts = [];
      for (let k = 0; k < 6; k++) { const an = Math.PI / 180 * (60 * k - 90); pts.push((x + Math.cos(an) * s).toFixed(1) + ',' + (y + Math.sin(an) * s).toFixed(1)); }
      o += `<polygon points="${pts.join(' ')}" fill="#fbf6ec" stroke="#b9ad97" stroke-width="1.5"/>`;
      const v = stones[r + ',' + c];
      if (v != null) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s * 0.72}" fill="${COL[v]}" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/><ellipse cx="${(x - 3.5).toFixed(1)}" cy="${(y - 4.5).toFixed(1)}" rx="4" ry="2.4" fill="#fff" fill-opacity=".45"/>`;
      if (gold.includes(r + ',' + c)) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s * 0.72}" fill="none" stroke="#ffd23f" stroke-width="3"/>`;
      if (dash.includes(r + ',' + c)) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s * 0.55}" fill="#ffd23f" fill-opacity=".35" stroke="#b9860f" stroke-width="2" stroke-dasharray="4 3"/>`;
    }
    return o + '</svg>';
  }
  const chain = ['0,2', '1,2', '2,1', '3,1', '4,0'];
  const winPic = pic(5, Object.assign({ '1,1': 1, '2,2': 1, '2,3': 1, '1,3': 1, '3,0': 1, '4,1': 1 }, ...chain.map((k) => ({ [k]: 0 }))), chain, [], 'Orange has joined top and bottom');
  const bridgePic = pic(4, { '1,1': 0, '2,2': 0 }, [], ['1,2', '2,1'], 'A bridge');

  const RULES = `
    <style>.rules-body svg.rd-hex, svg.rd-hex { display: block; width: 100%; max-width: 340px; height: auto; margin: 10px auto; }</style>
    <p>Hex is a game of paths. Each player tries to build a path of stones across the board, while blocking the other player's path.</p>
    <h3>What you need</h3>
    <p>Two players and this iPad.</p>
    <h3>Goal</h3>
    <p>Join your two sides of the board with an unbroken chain of your stones.</p>
    <h3>Setting up</h3>
    <ul>
      <li>The board is made of six-sided cells, called hexagons. Pick a size: 7×7 is quick, 11×11 is the classic board.</li>
      <li>Each player owns the two opposite sides that are painted in their colour. The first player in the list gets orange; the second gets green.</li>
      <li>The iPad may turn the board on its side so the cells are bigger. The painted sides always show who owns what.</li>
    </ul>
    <h3>On your turn</h3>
    <ol>
      <li>Tap any empty cell. One of your stones appears there. On a phone, tap it twice: the first tap shows a see-through stone.</li>
      <li>That's it. Stones never move and are never taken. Then it is the other player's turn.</li>
    </ol>
    <h3>How to win</h3>
    <p>The first player to make a chain of their own stones, each touching the next, that joins their two sides wins. A cell touches all six cells around it, so your chain can bend and zigzag. Hex can never end in a draw: when the board fills up, someone has always made a chain.</p>
    <h3>Example</h3>
    <p>Orange owns the top and bottom sides. The five stones with yellow rings touch each other in a line from the top side to the bottom side, so orange wins. The green stones did not block the path.</p>
    ${winPic}
    <p>A <b>bridge</b>: these two orange stones are not touching, but they share two empty neighbours (the dashed cells). If green takes one, orange takes the other and the stones are joined. So a bridge is almost as good as touching, and it covers more ground.</p>
    ${bridgePic}
    <h3>The swap rule (if you turn it on)</h3>
    <p>Going first is a big help. With swap on, after the very first stone, the second player may tap "Swap" to take that stone: it turns into their colour. Then the first player moves again. So the first player should pick a fair spot, not the best one.</p>
    <h3>Tips</h3>
    <ul>
      <li>Start near the middle. A stone in the middle can reach both of your sides.</li>
      <li>Use bridges to cross the board fast. Can you get from side to side in bridges only?</li>
      <li>To block, don't put your stone right next to theirs. Try a cell one or two steps in front of their path.</li>
      <li>Every stone you place both builds your path and blocks theirs. Look for a cell that does both.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>Use <b>Head start</b> on the setup screen and pick the child. She goes first in every game and places 1, 2 or 3 extra stones on her first turn. Then you take turns as usual. The swap rule is off in a head-start game. Start with 2 extra stones on a 9×9 board. Take one away each time she wins.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play "misère" Hex (say "miz-AIR"): the first player to join their sides <b>loses</b>. When the iPad says someone wins, they have really lost. Is it harder to play well?</li>
      <li>Agree that nobody may play in the middle cell for the first four turns. Where do the first stones go now?</li>
    </ul>
    <h3>Fun fact</h3>
    <p>Hex was invented twice. Piet Hein, a Danish poet and inventor, made it in 1942. A few years later John Nash, an American mathematician, came up with the same game on his own at Princeton University. Mathematicians have proved that the first player can always win with perfect play, but nobody knows how on big boards. That is why the swap rule exists.</p>`;

  TD.register({
  id: 'hex',
  title: 'Hex',
  icon: '⬡',
  kind: 'board',
  players: '2',
  time: '10–20 min',
  skills: ['strategy', 'logic'],
  blurb: 'Build a path of stones between your two sides before the other player blocks you.',
  coach: [
    'Where is the other player\'s path weakest? Where is yours?',
    'Can you make a bridge here instead of touching?',
    'If they put a stone in the best cell for them, where would it be? Could you take it first?',
    'Which cell both helps your path and blocks theirs?',
    'Is any of your bridges under attack? Do you need to close it now?',
    'How many more stones do you need to reach each of your sides?',
  ],
  debrief: [
    'Which stone was the most important one in the game? Why?',
    'Where did the loser\'s path get blocked? Could they have gone around?',
    'Did anyone use a bridge? Did it hold?',
    'If you played again, where would you put your first stone?',
  ],
  rules: RULES,

  mount(root) {
    const { h } = TD;
    const NS = 'http://www.w3.org/2000/svg';
    const SAVE = 'hex:game';
    const smallScreen = () => Math.min(window.innerWidth, window.innerHeight) < 600;
    let size = TD.store.get('hex:size', 9);
    let swapOn = TD.store.get('hex:swap', false);
    // Head start: slot = colour slot of the player who gets it (-1 nobody); extra = extra stones on their first turn.
    let hs = Object.assign({ slot: -1, extra: 1 }, TD.store.get('hex:hs', {}));
    let onResize = null;

    if (!document.getElementById('css-hex')) {
      document.head.appendChild(h('style', { id: 'css-hex' }, `
.game-hex .hx-play { display: flex; flex-direction: column; align-items: center; }
.game-hex .hx-play .turn { width: 100%; }
.game-hex .hx-svg { display: block; height: auto; touch-action: manipulation; max-width: 100%; }
.game-hex .hx-cell { cursor: pointer; transition: fill .15s; }
.game-hex .hx-cell:active { fill: #ffe9a8; }
.game-hex .hx-new { transform-box: fill-box; transform-origin: center; animation: hx-pop .28s ease-out; }
@keyframes hx-pop { from { transform: scale(.3); opacity: .2; } to { transform: scale(1); opacity: 1; } }
.game-hex .hx-status { min-height: 2.6em; display: flex; align-items: center; justify-content: center; text-align: center;
  font-weight: 700; color: var(--muted); line-height: 1.25; font-size: .98rem; margin: -4px 0 4px; }
.game-hex .hx-controls { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; margin-top: 10px; min-height: 56px; }
.game-hex .hx-confirm { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; font-weight: 800; }
.game-hex .hx-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
`));
    }

    function setup() {
      if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
      TD.clear(root);
      const saved = TD.store.get(SAVE, null);
      if (saved && saved.players && saved.hist) {
        root.appendChild(h('div', { class: 'card hx-resume' },
          h('h2', null, 'Finish your last game?'),
          h('p', null, saved.players[0].name + ' and ' + saved.players[1].name + ', ' + saved.size + '×' + saved.size + ' board, ' + saved.hist.length + ' moves so far.'),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.starter, saved, saved.extra || 0) }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
      }
      const sizeSeg = h('div', { class: 'seg' });
      const swapSeg = h('div', { class: 'seg' });
      const whoSeg = h('div', { class: 'seg' }), extraSeg = h('div', { class: 'seg' });
      const hsNote = h('p', { class: 'muted small mt' }), swapBox = h('div');
      const liveNames = TD.names();
      const drawOpts = () => {
        TD.clear(sizeSeg); TD.clear(swapSeg); TD.clear(whoSeg); TD.clear(extraSeg);
        [[-1, 'Nobody'], [0, liveNames[0] || 'Player 1'], [1, liveNames[1] || 'Player 2']].forEach(([v, label]) => whoSeg.appendChild(h('button', {
          class: 'seg-btn' + (hs.slot === v ? ' on' : ''), onclick: () => { hs.slot = v; TD.store.set('hex:hs', hs); drawOpts(); },
        }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
        [[1, '1 extra stone'], [2, '2 extra'], [3, '3 extra']].forEach(([v, label]) => extraSeg.appendChild(h('button', {
          class: 'seg-btn' + (hs.extra === v ? ' on' : ''), onclick: () => { hs.extra = v; TD.store.set('hex:hs', hs); drawOpts(); },
        }, label)));
        extraSeg.classList.toggle('hidden', hs.slot < 0);
        swapBox.classList.toggle('hidden', hs.slot >= 0);
        hsNote.textContent = hs.slot < 0 ? 'Give the newer player a head start: extra stones on their first turn.'
          : (liveNames[hs.slot] || 'Player ' + (hs.slot + 1)) + ' goes first in every game and places ' + (1 + hs.extra) + ' stones on the first turn.';
        const sizes = smallScreen() ? [7, 9] : [7, 9, 11];
        if (!sizes.includes(size)) size = 9;
        sizes.forEach((n) => sizeSeg.appendChild(h('button', {
          class: 'seg-btn' + (n === size ? ' on' : ''),
          onclick: () => { size = n; TD.store.set('hex:size', n); drawOpts(); },
        }, n + '×' + n)));
        [[false, 'Off'], [true, 'On']].forEach(([v, label]) => swapSeg.appendChild(h('button', {
          class: 'seg-btn' + (swapOn === v ? ' on' : ''),
          onclick: () => { swapOn = v; TD.store.set('hex:swap', v); drawOpts(); },
        }, label)));
      };
      drawOpts();
      const extra = h('div', { class: 'stack' },
        h('div', null, h('h3', null, 'Board size'), sizeSeg,
          smallScreen() ? h('p', { class: 'muted small mt' }, 'The 11×11 board is on the iPad only. On a phone the cells get too small.') : null),
        h('div', null, h('h3', null, 'Head start'), whoSeg, hsNote, extraSeg),
        swapBox);
      swapBox.append(h('h3', null, 'Swap rule'), swapSeg,
        h('p', { class: 'muted small mt' }, 'With swap on, the second player may take the first stone for themselves. This makes the game fairer.'));
      TD.playerSetup(root, { id: 'hex', min: 2, max: 2, extra }, (ps) => {
        const seat = hs.slot < 0 ? -1 : ps.findIndex((p) => p.index === hs.slot);
        play(ps, seat >= 0 ? seat : 0, null, seat >= 0 ? hs.extra : 0);
      });
      root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); drawOpts(); }));
    }

    // extra: the starter places 1 + extra stones on the first turn (a head start). The swap rule is off then.
    function play(players, starter, saved, extra) {
      extra = extra || 0;
      if (onResize) window.removeEventListener('resize', onResize);
      TD.clear(root);
      const N = saved ? saved.size : size;
      const useSwap = extra ? false : saved ? saved.swap : swapOn;
      const hist = saved ? saved.hist.slice() : []; // items: [r, c] or 'swap'
      let board, winPath = null, confirming = false, pend = null, note = '';

      // Who places move number k (0-based): the starter places moves 0..extra, then turns alternate.
      const whoAt = (k) => (k <= extra ? starter : (starter + k - extra) % 2);
      const turnOf = () => whoAt(hist.length);
      const rebuild = () => {
        board = Array.from({ length: N }, () => Array(N).fill(-1));
        hist.forEach((m, k) => {
          const t = whoAt(k);
          if (m === 'swap') {
            const [r, c] = hist[0];
            board[r][c] = t;
          } else board[m[0]][m[1]] = t;
        });
      };
      rebuild();
      const canSwap = () => useSwap && hist.length === 1 && !winPath;
      const save = () => TD.store.set(SAVE, { size: N, swap: useSwap, starter, players, hist, extra });

      const NB = [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0]];
      // BFS for player p from its first edge to its second. Returns path of [r,c] or null.
      function findWin(p) {
        const prev = new Map();
        const q = [];
        for (let k = 0; k < N; k++) {
          const [r, c] = p === 0 ? [0, k] : [k, 0];
          if (board[r][c] === p) { q.push([r, c]); prev.set(r * N + c, -1); }
        }
        for (let qi = 0; qi < q.length; qi++) {
          const [r, c] = q[qi];
          if ((p === 0 && r === N - 1) || (p === 1 && c === N - 1)) {
            const path = [];
            let key = r * N + c;
            while (key !== -1) { path.push([Math.floor(key / N), key % N]); key = prev.get(key); }
            return path;
          }
          for (const [dr, dc] of NB) {
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nc < 0 || nr >= N || nc >= N || board[nr][nc] !== p) continue;
            const k = nr * N + nc;
            if (prev.has(k)) continue;
            prev.set(k, r * N + c);
            q.push([nr, nc]);
          }
        }
        return null;
      }

      const banner = TD.turnBanner();
      const statusEl = h('div', { class: 'hx-status', 'aria-live': 'polite' });
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'hx-svg');
      const controls = h('div', { class: 'hx-controls' });
      const overBox = h('div', { class: 'game-over hidden' },
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => play(players, extra ? starter : 1 - starter, null, extra) }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
      root.appendChild(h('div', { class: 'hx-play' }, banner, statusEl, svg, controls, overBox));

      const el = (tag, attrs, parent) => {
        const e = document.createElementNS(NS, tag);
        for (const k in attrs) e.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(e);
        return e;
      };

      // geometry in "standard" layout: pointy-top hexes, rows going right as they go down
      const s = 30, w = s * Math.sqrt(3);
      // lighten (amt > 0) or darken (amt < 0) a #rrggbb colour
      const shade = (hex, amt) => {
        const n = parseInt(hex.slice(1), 16);
        const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt)));
        return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
      };
      const std = (r, c) => [w * (c + r / 2), r * 1.5 * s];
      function drawBoard() {
        TD.clear(svg);
        // corner cell centres in the standard layout: TL TR BR BL
        const corners = [std(0, 0), std(0, N - 1), std(N - 1, N - 1), std(N - 1, 0)];
        const cx = corners.reduce((a, p) => a + p[0], 0) / 4, cy = corners.reduce((a, p) => a + p[1], 0) / 4;
        // outward normal for each side, chosen to point away from the centre
        const normals = corners.map((p, i) => {
          const q = corners[(i + 1) % 4];
          let nx = q[1] - p[1], ny = -(q[0] - p[0]);
          const L = Math.hypot(nx, ny); nx /= L; ny /= L;
          const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
          if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; }
          return [nx, ny];
        });
        const offsetStd = (d) => corners.map((p, i) => {
          const a = normals[(i + 3) % 4], b = normals[i];
          const k = d / (1 + a[0] * b[0] + a[1] * b[1]);
          return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
        });
        const frameStd = offsetStd(2.05 * s);
        const m = 14; // room for the shadow
        const bx0 = Math.min(...frameStd.map((q) => q[0])) - m, bx1 = Math.max(...frameStd.map((q) => q[0])) + m;
        const by0 = Math.min(...frameStd.map((q) => q[1])) - m, by1 = Math.max(...frameStd.map((q) => q[1])) + m + 6;
        const bw = bx1 - bx0, bh = by1 - by0;
        // pick the orientation that gives bigger cells
        const availW = Math.max(240, root.clientWidth || window.innerWidth - 32);
        const availH = Math.max(240, window.innerHeight - 290);
        const fitStd = Math.min(availW / bw, availH / bh);
        const fitTall = Math.min(availW / bh, availH / bw);
        const tall = fitTall > fitStd;
        const P = (x, y) => (tall ? [y, x] : [x, y]);
        const toView = (q) => { const [X, Y] = P(q[0] - bx0, q[1] - by0); return [X, Y]; };
        const at = (r, c) => toView(std(r, c));
        const vbW = tall ? bh : bw, vbH = tall ? bw : bh;
        svg.setAttribute('viewBox', `0 0 ${vbW.toFixed(1)} ${vbH.toFixed(1)}`);
        svg.style.width = Math.floor(vbW * Math.max(fitStd, fitTall)) + 'px';
        const offset = (d) => offsetStd(d).map(toView);
        const [vcx, vcy] = toView([cx, cy]);
        const out = offset(1.7 * s);
        const frame = offset(2.05 * s);
        const defs = el('defs', {}, svg);
        const shadow = el('filter', { id: 'hx-shadow', x: '-10%', y: '-10%', width: '120%', height: '125%' }, defs);
        el('feDropShadow', { dx: 0, dy: 6, stdDeviation: 6, 'flood-color': '#3a2510', 'flood-opacity': 0.35 }, shadow);
        const woodG = el('linearGradient', { id: 'hx-wood', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
        el('stop', { offset: 0, 'stop-color': '#c98b4f' }, woodG);
        el('stop', { offset: 1, 'stop-color': '#94592a' }, woodG);
        players.forEach((pl, i) => {
          const g = el('radialGradient', { id: 'hx-st' + i, cx: '0.35', cy: '0.3', r: '0.75' }, defs);
          el('stop', { offset: 0, 'stop-color': shade(pl.color, 0.45) }, g);
          el('stop', { offset: 0.55, 'stop-color': pl.color }, g);
          el('stop', { offset: 1, 'stop-color': shade(pl.color, -0.35) }, g);
        });
        el('polygon', { points: frame.map((q) => q.join(',')).join(' '), fill: 'url(#hx-wood)', stroke: '#6e4020', 'stroke-width': 4, 'stroke-linejoin': 'round', filter: 'url(#hx-shadow)' }, svg);
        // side i joins corner i and i+1: 0 = row 0 (player 0), 1 = col N-1 (player 1), 2 = row N-1 (player 0), 3 = col 0 (player 1)
        for (let i = 0; i < 4; i++) {
          const a = out[i], b = out[(i + 1) % 4];
          el('polygon', { points: `${a[0]},${a[1]} ${b[0]},${b[1]} ${vcx},${vcy}`, fill: players[i % 2 === 0 ? 0 : 1].color, stroke: players[i % 2 === 0 ? 0 : 1].color, 'stroke-width': 1, 'stroke-linejoin': 'round' }, svg);
        }

        const onPath = new Set((winPath || []).map(([r, c]) => r * N + c));
        const last = hist.length ? (hist[hist.length - 1] === 'swap' ? hist[0] : hist[hist.length - 1]) : null;
        const hexPts = (X, Y) => {
          const pts = [];
          for (let k = 0; k < 6; k++) {
            const ang = Math.PI / 180 * (60 * k - 90);
            const [dx, dy] = P(Math.cos(ang) * s, Math.sin(ang) * s);
            pts.push((X + dx).toFixed(1) + ',' + (Y + dy).toFixed(1));
          }
          return pts.join(' ');
        };
        const stones = el('g', { 'pointer-events': 'none' });
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const [X, Y] = at(r, c);
          const v = board[r][c];
          const cell = el('polygon', { points: hexPts(X, Y), fill: v < 0 && !winPath ? '#fbf6ec' : '#f1e9da', stroke: '#b9ad97', 'stroke-width': 2, class: 'hx-cell', 'data-r': r, 'data-c': c }, svg);
          cell.addEventListener('click', () => place(r, c));
          if (v >= 0) {
            const dim = winPath && !onPath.has(r * N + c);
            const isNew = last && last[0] === r && last[1] === c && !winPath;
            const sg = el('g', { class: isNew ? 'hx-new' : '', opacity: dim ? 0.45 : 1 }, stones);
            el('circle', { cx: X + 1.5, cy: Y + 3, r: s * 0.74, fill: '#000', 'fill-opacity': 0.18 }, sg);
            el('circle', { cx: X, cy: Y, r: s * 0.74, fill: 'url(#hx-st' + v + ')', stroke: shade(players[v].color, -0.45), 'stroke-width': 1.5 }, sg);
            el('ellipse', { cx: X - s * 0.2, cy: Y - s * 0.28, rx: s * 0.26, ry: s * 0.15, fill: '#fff', 'fill-opacity': 0.45 }, sg);
            if (onPath.has(r * N + c)) el('circle', { cx: X, cy: Y, r: s * 0.74, fill: 'none', stroke: '#ffd23f', 'stroke-width': 5 }, stones);
          }
        }
        if (pend && !winPath) {
          const [X, Y] = at(pend[0], pend[1]);
          el('circle', { cx: X, cy: Y, r: s * 0.74, fill: 'url(#hx-st' + turnOf() + ')', opacity: 0.5 }, stones);
        }
        svg.appendChild(stones);
        if (winPath) {
          const pts = winPath.map(([r, c]) => at(r, c).map((n) => n.toFixed(1)).join(',')).join(' ');
          el('polyline', { points: pts, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.9, 'pointer-events': 'none' }, svg);
        } else if (last) {
          const [X, Y] = at(last[0], last[1]);
          el('circle', { cx: X, cy: Y, r: s * 0.26, fill: '#fff', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2, 'pointer-events': 'none' }, svg);
        }
      }

      function drawControls() {
        TD.clear(controls);
        if (winPath) return;
        if (confirming) {
          controls.appendChild(h('div', { class: 'hx-confirm' },
            h('span', null, 'Take back the last move?'),
            h('button', { class: 'btn primary', onclick: () => { confirming = false; pend = null; hist.pop(); rebuild(); TD.beep('tick'); save(); paint(); } }, 'Yes, undo'),
            h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No')));
          return;
        }
        controls.appendChild(h('button', { class: 'btn ghost', disabled: hist.length === 0, onclick: () => { confirming = true; drawControls(); } }, '↩ Undo'));
        if (canSwap()) {
          controls.appendChild(h('button', { class: 'btn sun', onclick: doSwap }, '⇄ Swap: take that stone'));
        }
      }

      function paint() {
        const t = turnOf();
        drawBoard();
        if (winPath) return;
        const v = svg.getAttribute('viewBox').split(' ');
        const tall = +v[3] > +v[2];
        // player 0 owns the rows (top and bottom in the wide view); drawn tall, the board is transposed
        const mySides = (t === 0) !== tall ? 'top and bottom' : 'left and right';
        banner.set(players[t], canSwap()
          ? players[t].name + ': place a stone, or swap'
          : players[t].name + "'s turn: join the " + mySides);
        let msg = note;
        if (!msg && pend) msg = 'Tap the same cell again to place your stone.';
        if (!msg && extra && hist.length <= extra) msg = 'Head start: ' + players[t].name + ' places ' + (extra + 1) + ' stones. This is stone ' + (hist.length + 1) + ' of ' + (extra + 1) + '. Your sides are painted ' + TD.COLOR_NAMES[players[t].index] + '.';
        if (!msg && hist.length === 0) msg = 'Tap any empty cell. Your sides are the ones painted ' + TD.COLOR_NAMES[players[t].index] + '.';
        if (!msg && canSwap()) msg = 'Swap rule: ' + players[t].name + ' may take ' + players[1 - t].name + "'s first stone instead of placing one.";
        if (!msg && hist[hist.length - 1] === 'swap') msg = players[1 - t].name + ' swapped: the first stone is now ' + TD.COLOR_NAMES[players[1 - t].index] + '. ' + players[t].name + ' moves again.';
        statusEl.textContent = msg;
        note = '';
        drawControls();
      }
      // On small screens a stone is placed with two taps: the first shows a see-through stone.
      const cellPx = () => {
        const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect();
        return vb && vb.width ? (r.width / vb.width) * w : 99;
      };

      function place(r, c) {
        if (winPath || confirming || board[r][c] >= 0) return;
        if (cellPx() < 40 && !(pend && pend[0] === r && pend[1] === c)) { pend = [r, c]; TD.beep('tick'); paint(); return; }
        pend = null;
        const t = turnOf();
        hist.push([r, c]);
        board[r][c] = t;
        const path = findWin(t);
        if (path) { win(t, path); return; }
        TD.beep('tick');
        save();
        paint();
      }

      function doSwap() {
        if (!canSwap()) return;
        const t = turnOf();
        pend = null;
        hist.push('swap');
        const [r, c] = hist[0];
        board[r][c] = t;
        TD.beep('good');
        save();
        paint();
      }

      function win(t, path) {
        winPath = path;
        TD.store.del(SAVE);
        confirming = false;
        paint();
        controls.classList.add('hidden');
        banner.set(players[t], players[t].name + ' wins!');
        statusEl.textContent = 'The white line shows the winning chain.';
        TD.gameOver({ title: players[t].name + ' wins!', sub: 'A chain of ' + path.length + ' stones joins the two ' + TD.COLOR_NAMES[players[t].index] + ' sides.', color: players[t].color });
        overBox.classList.remove('hidden');
      }

      onResize = () => { if (root.isConnected) paint(); };
      window.addEventListener('resize', onResize);
      const done = findWin(0) || findWin(1);
      if (done) win(board[done[0][0]][done[0][1]], done); else paint();
    }

    setup();
    return () => { if (onResize) window.removeEventListener('resize', onResize); };
  },
});
})();
