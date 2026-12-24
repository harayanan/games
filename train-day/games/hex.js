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
    <h3>Goal</h3>
    <p class="goal">Build a path of your stones that joins your two sides.</p>
    <h3>Setup</h3>
    <p>The board is made of six-sided cells. Your two sides are painted in your colour. The first name goes first, unless someone has a head start.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap any empty cell. Your stone appears there.</li>
      <li>On a phone, tap the same cell again to place it.</li>
      <li>Stones never move and are never taken.</li>
      <li>Pass the iPad. Now it is the other player's turn.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Join your two sides with a chain of touching stones. Hex never ends in a draw.</p>
    <p>Orange owns the top and bottom. The ringed stones touch in a chain from top to bottom. Orange wins.</p>
    ${winPic}
    <p>A <b>bridge</b>: two stones with two empty cells between them (dashed). If green takes one, orange takes the other. So the two stones are safely joined.</p>
    ${bridgePic}
    <hr>
    <h3>Tips</h3>
    <ul>
      <li>Start near the middle. From there you can reach both sides.</li>
      <li>Use bridges to cross the board fast.</li>
      <li>To block, don't play right next to their stone. Play one or two cells in front of their path.</li>
      <li>Look for a cell that builds your path and blocks theirs.</li>
      <li>A cell touches all six cells around it. Your chain can bend and zigzag.</li>
    </ul>
    <h3>Buttons and choices</h3>
    <ul>
      <li><b>Board size</b>: 7×7 is quick. 11×11 is the classic board (iPad only).</li>
      <li><b>↶ Take back</b> takes back the last move, if you both agree.</li>
      <li><b>Face to face</b>: lay the iPad flat between you. The line at the top is turned to face the second player. It has its own <b>↶ Take back</b> (tap it twice) and, when it is their swap, a <b>⇄ Swap</b> button.</li>
      <li><b>👀 Show me how</b> on the setup screen plays a guided first turn.</li>
      <li><b>Swap rule</b>: going first is a big help. With swap on, the second player may take the very first stone. They tap <b>⇄ Swap</b> next to the words above the board. The stone turns into their colour. So the first player should pick a fair spot, not the best one.</li>
      <li>The iPad may turn the board on its side so the cells are bigger. The painted sides always show who owns what.</li>
    </ul>
    <h3>Head start</h3>
    <p>On the setup screen, tap the newer player's name under <b>Head start for</b>. That player goes first in every game. On the first turn they place 1, 2 or 3 extra stones. The swap rule is off in a head-start game. Start with 2 extra stones on a 9×9 board. Take one away each time the newer player wins.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Upside-down Hex: the first player to join their sides <b>loses</b>. When the iPad says someone wins, they have really lost. Is it harder to play well?</li>
      <li>Nobody may play in the middle cell for the first four turns. Where do the first stones go now?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Hex was invented twice. Piet Hein, a Danish poet and inventor, made it in 1942. A few years later John Nash, an American mathematician, thought of the same game on his own. Mathematicians have proved that the first player can always win with perfect play. Nobody knows how on big boards. That is why the swap rule exists.</p>`;

  TD.register({
  id: 'hex',
  title: 'Hex',
  icon: '🔷',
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
    let faceOn = TD.store.get('hex:face', true);
    let onResize = null;
    let guideNext = false; // "Show me how" on the setup screen: start the game with the guided first turn
    // Remove a guide card or a running guide left from an earlier screen.
    const clearGuide = () => {
      if (TD.guideCancel) { TD.guideCancel(); return; }
      document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
      const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
    };

    if (!document.getElementById('css-hex')) {
      document.head.appendChild(h('style', { id: 'css-hex' }, `
.game-hex .hx-play { display: flex; flex-direction: column; align-items: center; }
.game-hex .hx-play .turn { width: 100%; }
.game-hex .hx-svg { display: block; height: auto; touch-action: manipulation; max-width: 100%; }
.game-hex .hx-cell { cursor: pointer; transition: fill .15s; }
.game-hex .hx-cell:active { fill: #ffe9a8; }
.game-hex .hx-status { min-height: 50px; flex-wrap: wrap; gap: 4px 8px; display: flex; align-items: center; justify-content: center; text-align: center;
  font-weight: 700; color: var(--muted); line-height: 1.25; font-size: .98rem; margin: -4px 0 4px; }
.game-hex .hx-controls { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; margin-top: 10px; min-height: 56px; }
.game-hex .hx-confirm { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; font-weight: 800; }
.game-hex .hx-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
/* Face to face: the top line is turned to face the player across the table. Fixed height so the board stays put. */
.game-hex .hx-far { width: 100%; transform: rotate(180deg); height: 72px; overflow: hidden; border-radius: 14px; padding: 6px 8px 6px 12px; margin-bottom: 8px;
  display: flex; align-items: center; gap: 8px; background: #e9eef0; color: #3d4a52; line-height: 1.2; }
.game-hex .hx-far-t { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; text-align: center; }
.game-hex .hx-far .btn { flex: none; min-height: 46px; padding: 6px 12px; font-size: .9rem; color: var(--ink, #23303a); }
.game-hex .hx-far .btn.sun { color: #3a2a00; }
.game-hex .hx-far .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; }
.game-hex .hx-status .btn { min-height: 44px; padding: 6px 14px; }
.game-hex .hx-far b { font-size: 1.05rem; }
.game-hex .hx-far span { font-size: .9rem; font-weight: 600; }
@media (max-width: 520px) { .game-hex .hx-far span { font-size: .8rem; } }
.game-hex .hx-far.on { background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; }
.game-hex .hx-status.warn { color: #b23a12; }
.game-hex .hx-first { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-weight: 700; }
`));
    }

    function setup() {
      if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
      TD.clear(root);
      const saved = TD.store.get(SAVE, null);
      if (saved && saved.players && saved.hist) {
        root.appendChild(h('div', { class: 'card hx-resume' },
          h('h2', null, 'A game is still going'),
          h('p', null, saved.players[0].name + ' and ' + saved.players[1].name + ', ' + saved.size + '×' + saved.size + ' board, ' + saved.hist.length + ' moves so far.'),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.starter, saved, saved.extra || 0, { face: saved.face, far: saved.far }) }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        return; // while a game is saved, only its card shows: Continue, or New game for the setup
      }
      const sizeSeg = h('div', { class: 'seg' });
      const swapSeg = h('div', { class: 'seg' }), faceSeg = h('div', { class: 'seg' }), faceNote = h('p', { class: 'muted small mt' });
      const whoSeg = h('div', { class: 'seg' }), extraSeg = h('div', { class: 'seg' });
      const hsNote = h('p', { class: 'muted small mt' }), swapBox = h('div');
      const liveNames = TD.names();
      const drawOpts = () => {
        TD.clear(sizeSeg); TD.clear(swapSeg); TD.clear(whoSeg); TD.clear(extraSeg); TD.clear(faceSeg);
        [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, label]) => faceSeg.appendChild(h('button', {
          class: 'seg-btn' + (faceOn === v ? ' on' : ''), onclick: () => { faceOn = v; TD.store.set('hex:face', v); drawOpts(); },
        }, label)));
        faceNote.textContent = faceOn ? 'Lay the iPad flat between you. ' + (liveNames[1] || 'Player 2') + ' sits at the top. The top line is turned to face them.'
          : 'Sit side by side, or pass the iPad across.';
        [[-1, 'Nobody'], [0, liveNames[0] || 'Player 1'], [1, liveNames[1] || 'Player 2']].forEach(([v, label]) => whoSeg.appendChild(h('button', {
          class: 'seg-btn' + (hs.slot === v ? ' on' : ''), onclick: () => { hs.slot = v; TD.store.set('hex:hs', hs); drawOpts(); },
        }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
        [[1, '1 extra stone'], [2, '2 extra'], [3, '3 extra']].forEach(([v, label]) => extraSeg.appendChild(h('button', {
          class: 'seg-btn' + (hs.extra === v ? ' on' : ''), onclick: () => { hs.extra = v; TD.store.set('hex:hs', hs); drawOpts(); },
        }, label)));
        extraSeg.classList.toggle('hidden', hs.slot < 0);
        swapBox.classList.toggle('hidden', hs.slot >= 0);
        hsNote.textContent = hs.slot < 0 ? 'Nobody has a head start. Tap a name to give that player extra stones.'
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
        h('div', { class: 'hx-first' }, h('span', null, 'New to Hex?'),
          h('button', { class: 'btn ghost', onclick: () => { guideNext = true; const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); } }, '👀 Show me how')),
        h('div', null, h('h3', null, 'Board size'), sizeSeg,
          smallScreen() ? h('p', { class: 'muted small mt' }, '7×7 is quick. 9×9 is a good first board. 11×11 is on the iPad only.') : h('p', { class: 'muted small mt' }, '7×7 is quick. 9×9 is a good first board. 11×11 is the classic board.')),
        h('div', null, h('h3', null, 'Head start for'), whoSeg, hsNote, extraSeg),
        swapBox,
        h('div', null, h('h3', null, 'How are you sitting?'), faceSeg, faceNote));
      swapBox.append(h('h3', null, 'Swap rule'), swapSeg,
        h('p', { class: 'muted small mt' }, 'On: the second player may take the first stone. This makes going first fair.'));
      TD.playerSetup(root, { id: 'hex', min: 2, max: 2, extra }, (ps) => {
        const seat = hs.slot < 0 ? -1 : ps.findIndex((p) => p.index === hs.slot);
        play(ps, seat >= 0 ? seat : 0, null, seat >= 0 ? hs.extra : 0, { face: faceOn, far: ps[1].name });
      });
      root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); drawOpts(); }));
    }

    // extra: the starter places 1 + extra stones on the first turn (a head start). The swap rule is off then.
    // seat: { face, far } — face to face, and the name of the player at the top.
    function play(players, starter, saved, extra, seat) {
      extra = extra || 0;
      seat = seat || {};
      const face = !!seat.face, farName = seat.far || players[1].name;
      if (onResize) window.removeEventListener('resize', onResize);
      TD.clear(root);
      clearGuide();
      window.scrollTo(0, 0); // a long setup screen leaves the page scrolled; start every game at the top
      const N = saved ? saved.size : size;
      const useSwap = extra ? false : saved ? saved.swap : swapOn;
      const hist = saved ? saved.hist.slice() : []; // items: [r, c] or 'swap'
      let board, winPath = null, confirming = false, pend = null, note = '';
      const FX = TD.fx;
      let fresh = null; // 'place' or 'swap' right after that move, so drawBoard can animate the new stone
      let farArmed = false, farT = 0; // the far player's own Take back: tap twice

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
      const save = () => TD.store.set(SAVE, { size: N, swap: useSwap, starter, players, hist, extra, face, far: farName });

      const NB = [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0]];
      // BFS for player p from its first edge to its second. Returns path of [r,c] or null.
      // The fewest more stones player p needs to join their sides, and one such path (cells in order). Own stones
      // cost 0, empty cells 1, the other player's stones block.
      function nearPath(p) {
        const INF = 1e9, dist = new Array(N * N).fill(INF), prev = new Array(N * N).fill(-1), done = new Array(N * N).fill(false);
        const cost = (r, c) => (board[r][c] === p ? 0 : board[r][c] < 0 ? 1 : INF);
        for (let k = 0; k < N; k++) { const [r, c] = p === 0 ? [0, k] : [k, 0]; dist[r * N + c] = cost(r, c); }
        for (;;) {
          let u = -1;
          for (let i = 0; i < N * N; i++) if (!done[i] && dist[i] < INF && (u < 0 || dist[i] < dist[u])) u = i;
          if (u < 0) return null;
          done[u] = true;
          const r = Math.floor(u / N), c = u % N;
          if ((p === 0 && r === N - 1) || (p === 1 && c === N - 1)) {
            const path = []; for (let k = u; k !== -1; k = prev[k]) path.push([Math.floor(k / N), k % N]);
            return { need: dist[u], path };
          }
          for (const [dr, dc] of NB) {
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nc < 0 || nr >= N || nc >= N) continue;
            const v = nr * N + nc, d = dist[u] + cost(nr, nc);
            if (d < dist[v]) { dist[v] = d; prev[v] = u; }
          }
        }
      }
      // The loser's closest try. Once a chain joins, the other player has no path at all (Hex has no draws), so this
      // looks at the board just before the winning stone: the path then had to go through the cell the winner took.
      function loserTry(lose) {
        const lastMv = hist[hist.length - 1];
        if (!Array.isArray(lastMv)) return null;
        const [r, c] = lastMv, keep = board[r][c];
        board[r][c] = -1;
        const near = nearPath(lose);
        board[r][c] = keep;
        return near && near.need > 0 ? near : null;
      }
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
          h('button', { class: 'btn primary big', onclick: () => play(players, extra ? starter : 1 - starter, null, extra, { face, far: farName }) }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
      const farEl = face ? h('div', { class: 'hx-far' }) : null;
      // The same words as the banner and status, turned to face the player at the top; their colour on their turn.
      // The far player also gets their own Take back (tap twice) and, on their turn, the Swap button.
      const paintFar = (p) => {
        if (!farEl) return;
        TD.clear(farEl);
        farEl.append(h('div', { class: 'hx-far-t', 'aria-hidden': 'true' }, h('b', null, banner.textContent), h('span', null, statusEl.firstChild ? statusEl.firstChild.textContent : '')));
        if (!winPath && canSwap() && players[turnOf()].name === farName) farEl.append(h('button', { class: 'btn sun', onclick: doSwap }, '⇄ Swap'));
        else if (!winPath && hist.length && !confirming) {
          farEl.append(h('button', { class: 'btn ghost' + (farArmed ? ' armed' : ''), onclick: () => {
            clearTimeout(farT);
            if (farArmed) { farArmed = false; takeBack(); return; }
            farArmed = true; paintFar(p);
            farT = setTimeout(() => { if (farArmed) { farArmed = false; if (svg.isConnected) paintFar(players[turnOf()]); } }, 3500);
          } }, farArmed ? 'Tap again to take back' : '↶ Take back'));
        } else farArmed = false;
        farEl.classList.toggle('on', !!p && p.name === farName);
        farEl.style.setProperty('--pc', p ? p.color : '#888');
      };
      root.appendChild(h('div', { class: 'hx-play' }, farEl, banner, statusEl, svg, controls, overBox));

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
        // Height left under the board's top edge, less the controls: lets the tall (portrait) board use the width.
        const topY = svg.isConnected ? svg.getBoundingClientRect().top + window.scrollY : 0;
        // (less the page's own bottom padding, so the Take back row ends on the screen: no page scroll)
        const mainEl = document.querySelector('main#app');
        const padB = mainEl ? parseFloat(getComputedStyle(mainEl).paddingBottom) || 0 : 0;
        const availH = Math.max(240, topY > 0 ? window.innerHeight - topY - Math.max(controls.offsetHeight, 56) - 38 - padB : window.innerHeight - 290 - (farEl ? 92 : 0));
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
            const sg = el('g', { opacity: dim ? 0.45 : 1, 'data-st': r * N + c, 'data-td-shape': 'circle' }, stones);
            el('circle', { cx: X + 1.5, cy: Y + 3, r: s * 0.74, fill: '#000', 'fill-opacity': 0.18 }, sg);
            el('circle', { cx: X, cy: Y, r: s * 0.74, fill: 'url(#hx-st' + v + ')', stroke: shade(players[v].color, -0.45), 'stroke-width': 1.5 }, sg);
            el('ellipse', { cx: X - s * 0.2, cy: Y - s * 0.28, rx: s * 0.26, ry: s * 0.15, fill: '#fff', 'fill-opacity': 0.45 }, sg);
            if (onPath.has(r * N + c)) el('circle', { cx: X, cy: Y, r: s * 0.74, fill: 'none', stroke: '#ffd23f', 'stroke-width': 5 }, stones);
          }
        }
        // The stone just placed settles in; a swapped stone turns over into its new colour.
        if (fresh && last) {
          const sg = stones.querySelector('[data-st="' + (last[0] * N + last[1]) + '"]');
          if (fresh === 'swap') FX.pop(sg, { scale: 1.25, sound: 'pop' }); else if (!winPath) FX.land(sg, { sound: 'place' });
        }
        fresh = null;
        if (pend && !winPath) {
          const [X, Y] = at(pend[0], pend[1]);
          el('circle', { cx: X, cy: Y, r: s * 0.74, fill: 'url(#hx-st' + turnOf() + ')', opacity: 0.5 }, stones);
        }
        svg.appendChild(stones);
        if (winPath) {
          const pts = winPath.map(([r, c]) => at(r, c).map((n) => n.toFixed(1)).join(',')).join(' ');
          el('polyline', { points: pts, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.9, 'pointer-events': 'none' }, svg);
          // The other player's closest try: a dashed line in their colour, with rings on the empty cells it still needed.
          const lose = 1 - board[winPath[0][0]][winPath[0][1]], near = loserTry(lose);
          if (near) {
            const lp = near.path.map(([r, c]) => at(r, c).map((n) => n.toFixed(1)).join(',')).join(' ');
            el('polyline', { points: lp, fill: 'none', stroke: shade(players[lose].color, -0.2), 'stroke-width': 4, 'stroke-dasharray': '8 7', 'stroke-linecap': 'round', opacity: 0.85, 'pointer-events': 'none' }, svg);
            near.path.forEach(([r, c]) => { if (board[r][c] !== lose) { const [X, Y] = at(r, c); el('circle', { cx: X, cy: Y, r: s * 0.5, fill: 'none', stroke: players[lose].color, 'stroke-width': 3, 'stroke-dasharray': '4 4', 'pointer-events': 'none' }, svg); } });
          }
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
            h('button', { class: 'btn primary', onclick: () => { confirming = false; takeBack(); } }, 'Yes, take it back'),
            h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No')));
          return;
        }
        controls.appendChild(h('button', { class: 'btn ghost', disabled: hist.length === 0, onclick: () => { confirming = true; drawControls(); } }, '↶ Take back'));
      }
      function takeBack() {
        if (!hist.length || winPath) return;
        FX.skip();
        pend = null; farArmed = false;
        hist.pop(); rebuild(); TD.sound('slide'); save(); paint();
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
          : players[t].name + "'s turn: join the " + mySides + (mySides === 'top and bottom' ? ' ⇅' : ' ⇄'));
        let msg = note;
        if (!msg && pend) msg = 'Tap the same cell again to place your stone.';
        if (!msg && extra && hist.length <= extra) msg = 'Head start: tap an empty cell. Stone ' + (hist.length + 1) + ' of ' + (extra + 1) + '. Your sides are ' + TD.COLOR_NAMES[players[t].index] + '.';
        if (!msg && hist.length === 0) msg = 'Tap any empty cell. Your sides are painted ' + TD.COLOR_NAMES[players[t].index] + '.';
        if (!msg && canSwap()) msg = 'Tap an empty cell, or swap: take ' + players[1 - t].name + "'s stone as yours.";
        if (!msg && hist[hist.length - 1] === 'swap') msg = players[1 - t].name + ' swapped. ' + players[t].name + ', tap an empty cell.';
        if (!msg) msg = 'Tap an empty cell to place your stone.';
        TD.clear(statusEl);
        statusEl.appendChild(h('span', null, msg));
        // Swap sits in the status line, above the board where the eyes are (it used to fall off a phone's bottom edge).
        if (canSwap()) statusEl.appendChild(h('button', { class: 'btn sun', onclick: doSwap }, '⇄ Swap'));
        statusEl.classList.toggle('warn', /taken/.test(msg));
        note = '';
        drawControls();
        paintFar(players[t]);
      }
      // On small screens a stone is placed with two taps: the first shows a see-through stone.
      const cellPx = () => {
        const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect();
        return vb && vb.width ? (r.width / vb.width) * w : 99;
      };

      function place(r, c) {
        if (winPath || confirming) return;
        FX.skip(); // a quick second tap finishes the last stone's landing first; the board is already up to date
        if (board[r][c] >= 0) {
          TD.sound('nope'); pend = null; note = 'That cell is taken. Tap an empty cell.'; paint();
          FX.shake(svg.querySelector('[data-st="' + (r * N + c) + '"]'), { px: 6 });
          return;
        }
        if (cellPx() < 40 && !(pend && pend[0] === r && pend[1] === c)) { pend = [r, c]; TD.beep('tick'); paint(); return; }
        pend = null;
        const t = turnOf();
        hist.push([r, c]);
        board[r][c] = t;
        dropOffer();
        farArmed = false;
        fresh = 'place';
        const path = findWin(t);
        if (path) { win(t, path, true); return; }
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
        fresh = 'swap';
        farArmed = false;
        save();
        paint();
      }

      // live: the winning stone was just placed (not a resumed or reloaded finished game), so the board shows it first.
      function win(t, path, live) {
        winPath = path;
        TD.store.del(SAVE);
        confirming = false;
        paint();
        controls.classList.add('hidden');
        banner.set(players[t], players[t].name + ' wins!');
        const near = loserTry(1 - t);
        TD.clear(statusEl); statusEl.appendChild(h('span', null, 'The white line shows the winning chain.' +
          (near ? ' Before the last stone, ' + players[1 - t].name + ' was ' + near.need + (near.need > 1 ? ' stones' : ' stone') + ' from joining (dashed line).' : '')));
        paintFar(players[t]);
        overBox.classList.remove('hidden');
        const card = () => { if (svg.isConnected) TD.gameOver({ title: players[t].name + ' wins!', sub: 'A chain of ' + path.length + ' stones joins the two ' + TD.COLOR_NAMES[players[t].index] + ' sides.', color: players[t].color, winner: players[t], players }); };
        if (!live) { card(); return; }
        // The chain lights up from one side to the other in about 0.6 s, whatever its length, with a few dots in the
        // winner's colour at the last stone; the card comes when that is done and at least 0.9 s have passed.
        const els = path.map(([r, c]) => svg.querySelector('[data-st="' + (r * N + c) + '"]')).filter(Boolean);
        const step = Math.min(0.09, 0.6 / Math.max(1, els.length));
        const lit = Promise.all(els.map((e, i) => FX.wait(i * step * 1000).then(() => FX.glowLine([e], '#ffd23f', { sound: i === els.length - 1 ? 'chime' : null }))))
          .catch(() => {});
        const lastSt = svg.querySelector('[data-st="' + (hist[hist.length - 1][0] * N + hist[hist.length - 1][1]) + '"]');
        if (lastSt) FX.burst(lastSt, players[t].color);
        Promise.all([lit, new Promise((ok) => setTimeout(ok, FX.still() ? 0 : 900))]).then(card);
      }

      // ---------- guided first turn ----------
      // The first move answers the "guided turn?" card: they chose to play.
      function dropOffer() { const c = document.querySelector('.td-guide-offer'); if (c) { c.remove(); TD.store.set('guide:hex', true); } }
      // The empty cell nearest the middle, chosen once per guide step.
      const chosen = {};
      const cellFor = (key) => {
        if (!chosen[key]) {
          const m = (N - 1) / 2;
          let best = null, bd = 1e9;
          for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
            if (board[r][c] >= 0) continue;
            const d = Math.abs(r - m) + Math.abs(c - m) + Math.abs(r + c - 2 * m) * 0.5;
            if (d < bd) { bd = d; best = [r, c]; }
          }
          chosen[key] = best;
        }
        const k = chosen[key];
        return k && svg.querySelector('.hx-cell[data-r="' + k[0] + '"][data-c="' + k[1] + '"]');
      };
      function runGuide() {
        if (hist.length || winPath) return;
        const a = players[turnOf()], b = players[1 - turnOf()];
        const two = cellPx() < 40; // small screens place a stone with two taps
        const put = (key, text) => [{ target: () => cellFor(key), text: two ? text.replace('Tap the glowing cell.', 'Tap the glowing cell twice: once to aim, once to place.') : text }].concat(two
          ? [{ target: () => cellFor(key), text: 'The see-through stone shows where it goes. Tap the same cell again to place it.' }] : []);
        const steps = put('a', a.name + ' goes first. Your sides are painted ' + TD.COLOR_NAMES[a.index] + '. Tap the glowing cell.');
        steps.push({ target: () => statusEl, next: true, text: 'Each cell touches six others. Build a chain of your colour from one of your painted sides to the other.' });
        if (extra) steps.push({ text: 'Head start: ' + a.name + ' places ' + extra + ' more ' + (extra > 1 ? 'stones' : 'stone') + ' now. Then ' + b.name + ' goes. Your go.' });
        else {
          steps.push(...put('b', 'Now ' + b.name + '. Your sides are painted ' + TD.COLOR_NAMES[b.index] + '. Tap the glowing cell.'));
          steps.push({ text: 'Your go. The first chain that joins your two sides wins. There is always a winner.' });
        }
        TD.guide(steps, { id: 'hex' });
      }

      onResize = () => { if (root.isConnected) paint(); };
      window.addEventListener('resize', onResize);
      const done = findWin(0) || findWin(1);
      if (done) win(board[done[0][0]][done[0][1]], done); else paint();
      if (!done && !hist.length) {
        if (guideNext) { guideNext = false; setTimeout(() => { if (svg.isConnected) runGuide(); }, 300); }
        else TD.offerGuide('hex', runGuide);
      }
    }

    setup();
    return () => { if (onResize) window.removeEventListener('resize', onResize); clearGuide(); };
  },
});
})();
