// games/loa.js — Lines of Action, 2 players, pass-the-iPad. 8×8 board.
// Board index i = r*8 + c, r = 0 at the top. Values: 0 empty, 1 = first player (top and bottom rows),
// 2 = second player (left and right columns). The rules engine (E) has no DOM, so it can be tested in Node.
(function () {
  'use strict';
  const ID = 'loa';
  const N = 8;
  const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]];
  const inside = (r, c) => r >= 0 && c >= 0 && r < N && c < N;

  // ---------- rules engine ----------
  const E = {
    init() {
      const b = Array(64).fill(0);
      for (let i = 1; i < 7; i++) { b[i] = 1; b[56 + i] = 1; b[i * 8] = 2; b[i * 8 + 7] = 2; }
      return { b, turn: 0, mover: -1, last: null, passed: -1 };
    },
    // Pieces (both colours) on the whole line through (r,c) in direction (dr,dc), counting itself.
    lineCount(b, r, c, dr, dc) {
      let n = 1;
      for (const s of [1, -1]) {
        let rr = r + dr * s, cc = c + dc * s;
        while (inside(rr, cc)) { if (b[rr * 8 + cc]) n++; rr += dr * s; cc += dc * s; }
      }
      return n;
    },
    movesFrom(b, i) {
      const me = b[i], r = i >> 3, c = i & 7, out = [];
      if (!me) return out;
      for (const [dr, dc] of DIRS) {
        const n = E.lineCount(b, r, c, dr, dc);
        const tr = r + dr * n, tc = c + dc * n;
        if (!inside(tr, tc)) continue;
        let ok = true;
        for (let k = 1; k < n; k++) { const v = b[(r + dr * k) * 8 + c + dc * k]; if (v && v !== me) { ok = false; break; } }
        if (!ok) continue;
        const t = b[tr * 8 + tc];
        if (t === me) continue;
        out.push({ from: i, to: tr * 8 + tc, cap: t ? 1 : 0 });
      }
      return out;
    },
    legal(st) {
      const me = st.turn + 1, out = [];
      for (let i = 0; i < 64; i++) if (st.b[i] === me) out.push(...E.movesFrom(st.b, i));
      return out;
    },
    groups(b, p) {
      const seen = new Set();
      let g = 0;
      for (let i = 0; i < 64; i++) {
        if (b[i] !== p || seen.has(i)) continue;
        g++;
        const stack = [i]; seen.add(i);
        while (stack.length) {
          const j = stack.pop(), r = j >> 3, c = j & 7;
          for (const [dr, dc] of DIRS) {
            const rr = r + dr, cc = c + dc, k = rr * 8 + cc;
            if (inside(rr, cc) && b[k] === p && !seen.has(k)) { seen.add(k); stack.push(k); }
          }
        }
      }
      return g;
    },
    count(b, p) { let n = 0; for (const v of b) if (v === p) n++; return n; },
    apply(st, m) {
      const b = st.b.slice();
      b[m.to] = b[m.from]; b[m.from] = 0;
      const ns = { b, turn: 1 - st.turn, mover: st.turn, last: { from: m.from, to: m.to, cap: m.cap }, passed: -1 };
      if (!E.result(ns) && !E.legal(ns).length) { ns.passed = ns.turn; ns.turn = st.turn; }
      return ns;
    },
    result(st) {
      if (st.mover < 0) return null;
      const c0 = E.groups(st.b, 1) === 1, c1 = E.groups(st.b, 2) === 1;
      if (c0 && c1) return { winner: st.mover, why: 'That move joined up both players at once. {w} made the move, so {w} wins.' };
      if (c0) return { winner: 0, why: 'All of {w}’s pieces are joined in one group.' };
      if (c1) return { winner: 1, why: 'All of {w}’s pieces are joined in one group.' };
      if (!E.legal(st).length) return { draw: true, why: 'Nobody can move, so the game is a draw.' };
      return null;
    },
    key(st) { return st.b.join('') + st.turn; },
  };

  // ---------- rules manual diagrams ----------
  const COL = ['#e4572e', '#2a9d8f'];
  function miniSvg(cols, rows, pieces, over, caption) {
    const C = 44, P = 10, W = cols * C + 2 * P, H = rows * C + 2 * P;
    let s = `<svg class="rd-${ID}" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${caption}">`;
    s += `<rect x="0" y="0" width="${W}" height="${H}" rx="10" fill="#a86a35"/>`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++)
      s += `<rect x="${P + c * C}" y="${P + r * C}" width="${C}" height="${C}" fill="${(r + c) % 2 ? '#cf9a5e' : '#f3dfb9'}"/>`;
    s += over.under || '';
    for (const [r, c, p, label] of pieces) {
      const x = P + c * C + C / 2, y = P + r * C + C / 2;
      s += `<ellipse cx="${x + 2}" cy="${y + 3}" rx="16" ry="15" fill="#000" fill-opacity=".25"/>`;
      s += `<circle cx="${x}" cy="${y}" r="16" fill="${COL[p]}" stroke="#00000055" stroke-width="2"/>`;
      s += `<ellipse cx="${x - 5}" cy="${y - 6}" rx="6" ry="3.5" fill="#fff" fill-opacity=".5"/>`;
      if (label) s += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${label}</text>`;
    }
    s += over.top || '';
    return s + `</svg><p class="rd-${ID}-cap">${caption}</p>`;
  }
  const cx = (c) => 10 + c * 44 + 22;
  const arrow = (c1, r1, c2, r2, col) => {
    const x1 = cx(c1) + 6, y1 = cx(r1) - 16, x2 = cx(c2), y2 = cx(r2) - 10;
    const a = Math.atan2(y2 - (y1 - 30), x2 - (x1 + x2) / 2), L = 13;
    const hx = x2 - Math.cos(a) * 10, hy = y2 - Math.sin(a) * 10;
    const p1 = [hx - Math.cos(a - 0.5) * L, hy - Math.sin(a - 0.5) * L], p2 = [hx - Math.cos(a + 0.5) * L, hy - Math.sin(a + 0.5) * L];
    return `<path d="M${x1} ${y1} Q ${(x1 + x2) / 2} ${y1 - 30} ${hx} ${hy}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="2 8"/>` +
      `<polygon points="${hx},${hy} ${p1} ${p2}" fill="${col}"/>`;
  };
  const DIAG1 = miniSvg(6, 2, [[1, 0, 0, '★'], [1, 2, 0], [1, 3, 1], [0, 4, 1]],
    { under: `<rect x="10" y="54" width="264" height="44" fill="#f2b632" fill-opacity=".28"/>`,
      top: arrow(0, 1, 3, 1, '#23303a') + `<circle cx="${cx(3)}" cy="${cx(1)}" r="20" fill="none" stroke="#23303a" stroke-width="3" stroke-dasharray="4 4"/>` },
    'The ★ piece looks along its row. There are 3 pieces on that row, so it moves exactly 3 squares. It jumps over its own piece and lands on the green piece, which is captured.');
  const DIAG2 = miniSvg(5, 3, [[1, 0, 0], [1, 1, 1], [0, 2, 1], [2, 3, 0]],
    { under: `<rect x="10" y="54" width="220" height="44" fill="#f2b632" fill-opacity=".28"/>`,
      top: arrow(0, 1, 2, 1, '#8b949b') +
        `<text x="${cx(2)}" y="${cx(1) + 10}" font-size="30" font-weight="900" fill="#c0392b" text-anchor="middle">✕</text>` },
    'The orange piece on the left has 2 pieces on its row, so it would move 2 squares. The green piece is in the way. You can never jump over the other player, so this move is not allowed.');
  const DIAG3 = miniSvg(5, 4, [[0, 0, 0], [1, 1, 0], [1, 2, 0], [2, 2, 0], [3, 3, 0], [2, 4, 0], [0, 3, 1], [3, 0, 1]],
    { top: '' },
    'All 6 orange pieces are one group. Each one touches another, side to side or corner to corner. If these are all of orange’s pieces, orange has won.');

  const RULES = `
    <p>A game of joining up, for 2 players. Sit side by side or across the table.</p>
    <h3>Goal</h3>
    <p class="goal">Join all your pieces into one group before the other player does.</p>
    <h3>Setup</h3>
    <p>Each player has 12 pieces. The first player's are on the top and bottom edges. The second player's are on the left and right edges.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap one of your pieces. Pick a way to go: across, up and down, or on a slant.</li>
      <li>Count every piece on that whole line, edge to edge. Count both colours, and your own piece too.</li>
      <li>Move exactly that many squares. The little numbers round your piece show the counts.</li>
      <li>You may jump your own pieces, but never the other player's.</li>
      <li>Land on the other player's piece to capture it. You can't land on your own.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">All your pieces touch in one group? You win. Touching corners counts.</p>
    <h3>A tiny example</h3>
    ${DIAG1}
    ${DIAG2}
    ${DIAG3}
    <hr>
    <h3>Good to know</h3>
    <ul>
      <li>One move joins up both players? The player who moved wins.</li>
      <li>No move at all? You pass. That almost never happens.</li>
      <li>The same board three times is a draw.</li>
      <li>Can you count the lines yourself? Tap <b>Show moves</b> until it says nobody.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Bring your pieces to the middle. It is the easiest place to meet.</li>
      <li>A capture is not always good. It leaves them one piece fewer to join.</li>
      <li>Find their lonely piece, far from the rest. Block the squares it needs.</li>
      <li>Count again before every move. The numbers change after each move.</li>
    </ul>
    <h3>Head start for the child</h3>
    <p>The adult says out loud where they will move next. They must keep to it, unless the child's move blocks it. Or the child may take back one move each game. Tap <b>Show moves</b> until it shows the child's name: the numbers are then for the child only.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>No captures allowed at all. Is it harder to win?</li>
      <li>The four corners are lava. No piece may stop there. Where do the groups meet now?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Claude Soucie invented Lines of Action in the 1960s. Today computer programs play it against each other at the Computer Olympiad.</p>`;

  // ---------- board-game shell (the same code sits in halma.js, amazons.js and loa.js) ----------
  const NS = 'http://www.w3.org/2000/svg';
  function S(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  // Blend colour a toward colour b by f (0..1). Both '#rrggbb'.
  function mix(a, b, f) {
    const p = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * f).toString(16).padStart(2, '0')).join('');
  }
  function svgPoint(svg, e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: -1e9, y: -1e9 };
  }
  // Gradients shared by the boards: wood frame, light/dark squares, and one shiny gradient per player colour.
  function boardDefs(svg, pre, colors) {
    const defs = S('defs', null, svg);
    const lin = (id, stops, x2, y2) => {
      const g = S('linearGradient', { id: pre + '-' + id, x1: 0, y1: 0, x2: x2 == null ? 1 : x2, y2: y2 == null ? 1 : y2 }, defs);
      stops.forEach(([o, c]) => S('stop', { offset: o, 'stop-color': c }, g));
    };
    lin('wood', [[0, '#c98b4f'], [0.5, '#b37438'], [1, '#8f5627']]);
    lin('lite', [[0, '#f5e2bf'], [1, '#e8c994']]);
    lin('dark', [[0, '#cf9a5e'], [1, '#b9824a']]);
    colors.forEach((c, i) => {
      const g = S('radialGradient', { id: pre + '-p' + i, cx: '0.38', cy: '0.32', r: '0.78' }, defs);
      S('stop', { offset: '0', 'stop-color': mix(c, '#ffffff', 0.55) }, g);
      S('stop', { offset: '0.5', 'stop-color': c }, g);
      S('stop', { offset: '1', 'stop-color': mix(c, '#000000', 0.38) }, g);
    });
    const hole = S('radialGradient', { id: pre + '-hole', cx: '0.5', cy: '0.42', r: '0.6' }, defs);
    S('stop', { offset: '0', 'stop-color': '#4a2c14' }, hole);
    S('stop', { offset: '1', 'stop-color': '#7a4b26' }, hole);
    return defs;
  }
  // Wavy grain lines over a wood area.
  function grain(parent, x, y, w, hgt, n) {
    for (let k = 0; k < n; k++) {
      const yy = y + (k + 0.5) * hgt / n;
      S('path', { d: `M${x} ${yy} C ${x + w * 0.3} ${yy - hgt * 0.02}, ${x + w * 0.6} ${yy + hgt * 0.025}, ${x + w} ${yy - hgt * 0.01}`,
        stroke: '#7a4520', 'stroke-opacity': 0.18, 'stroke-width': hgt * 0.004, fill: 'none', 'pointer-events': 'none' }, parent);
    }
  }
  // A round, shiny playing piece with a soft shadow. Returns its <g>.
  function drawPiece(parent, x, y, r, i, pre, color) {
    const g = S('g', { class: 'pc' }, parent);
    S('ellipse', { cx: x + r * 0.08, cy: y + r * 0.18, rx: r * 0.98, ry: r * 0.9, fill: '#000', 'fill-opacity': 0.28 }, g);
    S('circle', { cx: x, cy: y, r, fill: `url(#${pre}-p${i})`, stroke: mix(color, '#000000', 0.45), 'stroke-width': r * 0.08 }, g);
    S('circle', { cx: x, cy: y, r: r * 0.64, fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.3, 'stroke-width': r * 0.08 }, g);
    S('ellipse', { cx: x - r * 0.3, cy: y - r * 0.38, rx: r * 0.32, ry: r * 0.17, fill: '#fff', 'fill-opacity': 0.5,
      transform: `rotate(-30 ${x - r * 0.3} ${y - r * 0.38})` }, g);
    return g;
  }
  // Gentle animations (Web Animations API; silently skipped where missing, or when the iPad asks for less motion).
  const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function slide(el, pts, ms) { // pts: offsets [[dx,dy],...] ending at [0,0]
    if (still()) return;
    try { if (el.animate) el.animate(pts.map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: ms, easing: 'ease-in-out' }); } catch (e) { /* ignore */ }
  }
  function popIn(el, ms, delay) {
    try {
      if (still()) return;
      el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
      if (el.animate) el.animate([{ transform: 'scale(0.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: ms, delay: delay || 0, easing: 'ease-out', fill: 'backwards' });
    } catch (e) { /* ignore */ }
  }
  function fadeAway(el, ms) {
    try {
      el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
      if (!el.animate || still()) { el.remove(); return; }
      const a = el.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.4)', opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
      a.onfinish = () => el.remove();
    } catch (e) { el.remove(); }
  }

  function injectCss(id, aspect, more, chrome) {
    chrome = chrome || 290;
    if (document.getElementById('css-' + id)) return;
    const p = '.game-' + id;
    const css = `
${p} .lay{display:grid;grid-template-areas:"top" "board" "bot";justify-items:center;gap:4px}
${p} .top{grid-area:top;width:100%;max-width:860px}
${p} .bot{grid-area:bot;width:100%;max-width:860px}
${p} .bw{grid-area:board}
${p} .bsvg{display:block;touch-action:manipulation;width:min(calc(100vw - 32px),calc((100vh - ${chrome}px) * ${aspect}),860px);height:auto;
  filter:drop-shadow(0 6px 10px rgba(60,35,10,.25))}
@supports (height:100dvh){${p} .bsvg{width:min(calc(100vw - 32px),calc((100dvh - ${chrome}px) * ${aspect}),860px)}}
${p} .turn{margin-bottom:4px;transition:background-color .3s}
${p} .scorebar{margin-bottom:6px}
${p} .status{text-align:center;font-weight:700;min-height:2.7em;font-size:1rem;line-height:1.35;padding:0 4px;display:flex;align-items:center;justify-content:center}
@media (max-width:600px){${p} .status{min-height:4.05em;font-size:.92rem}}
${p} .controls{margin-top:6px;gap:8px;justify-content:center}
${p} .controls:empty{display:none}
${p} .controls .btn{min-height:44px;padding:8px 14px}
${p} .tg.on{background:var(--leaf);border-color:#1d7368;color:#fff;box-shadow:0 3px 0 #1d7368}
${p} .game-over h3{margin-top:6px}
${p} .pc{pointer-events:none}
${p} .gd-ask{display:flex;align-items:center;gap:10px;font-weight:700;min-height:44px;cursor:pointer;margin-top:10px}
${p} .gd-cb{width:24px;height:24px;accent-color:var(--leaf);flex:none}
/* Face to face: the far player's banner and status sit at the top edge, turned to face them; the near
   player's banner and status move below the board, next to them */
${p} .far{grid-area:far;width:100%;max-width:860px;transform:rotate(180deg)}
${p} .lay.face{grid-template-areas:"far" "board" "top" "bot"}
${p} .lay.face .bsvg{width:min(calc(100vw - 32px),calc((100dvh - ${chrome + 110}px) * ${aspect}),860px)}
@media (max-width:520px){${p} .far{display:none} ${p} .lay.face .bsvg{width:min(calc(100vw - 32px),calc((100dvh - ${chrome}px) * ${aspect}),860px)}}
@media (orientation:landscape) and (min-width:900px){
 ${p} .lay{grid-template-columns:auto 300px;grid-template-rows:auto 1fr;grid-template-areas:"board top" "board bot";align-items:start;justify-items:stretch;gap:0 18px}
 ${p} .lay.face{grid-template-rows:auto auto 1fr;grid-template-areas:"board far" "board top" "board bot"}
 ${p} .lay.face .far{margin-bottom:10px}
 ${p} .lay.face .bsvg{width:min(calc(min(100vw,980px) - 352px),calc((100dvh - 104px) * ${aspect}),700px)}
 ${p} .bsvg{width:min(calc(min(100vw,980px) - 352px),calc((100vh - 104px) * ${aspect}),700px)}
 @supports (height:100dvh){${p} .bsvg{width:min(calc(min(100vw,980px) - 352px),calc((100dvh - 104px) * ${aspect}),700px)}}
 ${p} .status{text-align:left;justify-content:flex-start;align-items:flex-start;min-height:5.4em}
 ${p} .controls{justify-content:flex-start}
}
.rd-${id}{display:block;margin:10px auto;max-width:100%;height:auto}
.rd-${id}-cap{text-align:center;font-size:.9rem;color:var(--muted);margin-top:-4px}
${more || ''}`;
    document.head.appendChild(TD.h('style', { id: 'css-' + id }, css));
  }

  // G = { id, min, max, extra(), init(nPlayers), key(state), result(state), status(state, players), score(state)?,
  //       savedLine(state, players)?, board(ctx) -> { el, render(), status(), reset() } }
  function shell(root, G) {
    const { h } = TD;
    const SAVE = G.id + ':game';
    let showMoves = TD.store.get(G.id + ':show', true);
    // Show moves can be on for one player only: 'all', 'none' or a player's name. Older versions kept on/off.
    let showFor = TD.store.get(G.id + ':aid', showMoves ? 'all' : 'none');
    let face = TD.store.get(G.id + ':face', true);
    const timers = [];
    // Guided first turn: offered the first time; "Show me how" on the setup screen asks for it again.
    let guideAsk = false, guideCard = null;
    const guideBox = () => {
      const cb = h('input', { type: 'checkbox', class: 'gd-cb' });
      cb.checked = guideAsk;
      cb.addEventListener('change', () => { guideAsk = cb.checked; });
      return h('label', { class: 'gd-ask' }, cb, h('span', null, '👋 Show me how: start with a guided turn'));
    };
    const offerGuide = (steps) => {
      if (guideCard) { guideCard.remove(); guideCard = null; }
      if (!TD.guide) return;
      const run = () => TD.guide(steps(), { id: G.id });
      if (guideAsk) { guideAsk = false; setTimeout(run, 300); } else guideCard = TD.offerGuide(G.id, run);
    };
    const endGuide = () => { if (guideCard) guideCard.remove(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };
    const faceBox = () => {
      const seg = h('div', { class: 'seg' });
      const draw = () => {
        TD.clear(seg);
        [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, label]) => seg.appendChild(h('button', {
          class: 'seg-btn' + (face === v ? ' on' : ''), onclick: () => { face = v; TD.store.set(G.id + ':face', v); draw(); },
        }, label)));
      };
      draw();
      return h('div', null, h('h3', { class: 'mt' }, 'How are you sitting?'), seg,
        h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between you. The second player sits at the top. Their banner is turned to face them.'));
    };

    function setup() {
      TD.clear(root);
      const saved = TD.store.get(SAVE, null);
      if (saved && saved.state && saved.players) {
        root.appendChild(h('div', { class: 'setup card' },
          h('h2', null, 'A game is waiting'),
          h('p', null, saved.players.map((p) => p.name).join(' vs ') + '. ' + (G.savedLine ? G.savedLine(saved.state, saved.players) : '')),
          h('button', { class: 'btn primary big', onclick: () => play(saved.players, saved.state, saved.hist || [], false, saved.face) }, 'Continue'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); fresh(); } }, 'New game')));
      } else fresh();
    }
    function fresh() {
      TD.clear(root);
      const extra = h('div', null, G.extra ? G.extra() : null, G.face ? faceBox() : null, guideBox());
      TD.playerSetup(root, { id: G.id, min: G.min, max: G.max, extra },
        (ps) => play(ps, G.init(ps.length), [], true));
    }
    function twoTap(label, armedLabel, fn) {
      let armed = false, t = null;
      const b = h('button', { class: 'btn ghost' }, label);
      const disarm = () => { armed = false; clearTimeout(t); b.textContent = label; b.classList.add('ghost'); b.classList.remove('sun'); };
      b.onclick = () => {
        if (armed) { disarm(); fn(); return; }
        armed = true; b.textContent = armedLabel; b.classList.remove('ghost'); b.classList.add('sun');
        t = setTimeout(disarm, 3500); timers.push(t);
      };
      return b;
    }

    function play(players, state0, hist0, isNew, face0) {
      TD.clear(root);
      const sitFace = !!G.face && players.length === 2 && (face0 == null ? face : !!face0);
      const aidOpts = ['all'].concat(players.map((p) => p.name), ['none']);
      if (!aidOpts.includes(showFor)) showFor = 'all';
      const cur = { state: state0, hist: hist0 };
      let result = null, announced = false; // announced: TD.gameOver shown once per game, even after undo
      const banner = TD.turnBanner();
      const statusEl = h('div', { class: 'status', 'aria-live': 'polite' });
      const bar = G.score ? TD.scorebar(players) : null;
      const extraCtl = h('span', { style: 'display:contents' });
      const undoBtn = twoTap('↶ Take back', 'Tap again to take back', undo);
      // Show moves for everyone, for one player, or for nobody
      const showBtn = h('button', { class: 'btn ghost tg', onclick: () => { showFor = aidOpts[(aidOpts.indexOf(showFor) + 1) % aidOpts.length]; TD.store.set(G.id + ':aid', showFor); paint(); } });
      // face to face: a copy of the banner and status for the player at the top, turned to face them
      const far = sitFace ? { banner: TD.turnBanner(), status: h('div', { class: 'status' }) } : null;
      const newBtn = twoTap('New game', 'Tap again: new game', () => { TD.store.del(SAVE); fresh(); });
      const overEl = h('div', { class: 'game-over hidden' },
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => play(players.slice(1).concat(players[0]), G.init(players.length), [], true, sitFace) }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); fresh(); } }, 'Change players')),
        h('p', { class: 'muted small mt' }, 'Play again lets the next player start.'));

      const ctx = {
        players,
        get state() { return cur.state; },
        show: () => showFor === 'all' || (!!players[cur.state.turn] && showFor === players[cur.state.turn].name),
        over: () => !!result,
        extraCtl,
        paint: () => paint(),
        commit(next, sound) {
          cur.hist.push(cur.state);
          cur.state = next;
          result = computeResult();
          save();
          paint();
          if (result && !announced) {
            announced = true;
            const w = result.winner;
            const t = setTimeout(() => {
              if (w != null) TD.gameOver({ title: players[w].name + ' wins!', sub: result.why, color: players[w].color });
              else TD.gameOver({ title: 'A draw', sub: result.why, color: '#6b7780' });
            }, 450);
            timers.push(t);
          } else if (!result) TD.beep(sound || 'tick');
        },
      };
      const board = G.board(ctx);

      function computeResult() {
        const r = G.result(cur.state);
        if (r) {
          if (r.winner != null && r.why) {
            const loser = players.length === 2 ? players[1 - r.winner].name : 'the others';
            return Object.assign({}, r, { why: r.why.replace(/\{w\}/g, players[r.winner].name).replace(/\{l\}/g, loser) });
          }
          return r;
        }
        if (G.key) {
          const k = G.key(cur.state);
          let n = 1;
          for (const s of cur.hist) if (G.key(s) === k) n++;
          if (n >= 3) return { draw: true, why: 'The same position came back three times, so the game is a draw.' };
        }
        return null;
      }
      function save() {
        if (result) TD.store.del(SAVE);
        else TD.store.set(SAVE, { players, state: cur.state, hist: cur.hist, face: sitFace });
      }
      function undo() {
        if (!cur.hist.length) return;
        cur.state = cur.hist.pop();
        result = computeResult();
        board.reset();
        save();
        TD.beep('tick');
        paint();
      }
      function paint() {
        const st = cur.state;
        if (result) {
          if (result.winner != null) banner.set(players[result.winner], players[result.winner].name + ' wins!');
          else banner.set(null, 'A draw');
          statusEl.textContent = result.why || '';
        } else {
          banner.set(players[st.turn]);
          statusEl.textContent = board.status() || G.status(st, players) || '';
        }
        if (bar) bar.update(G.score(st), result ? -1 : st.turn);
        overEl.classList.toggle('hidden', !result);
        undoBtn.disabled = !cur.hist.length;
        showBtn.textContent = '👀 Show moves: ' + (showFor === 'all' ? 'everyone' : showFor === 'none' ? 'nobody' : showFor);
        showBtn.classList.toggle('on', showFor !== 'none');
        board.render();
        if (far) {
          far.banner.textContent = banner.textContent; far.banner.style.cssText = banner.style.cssText;
          far.status.textContent = statusEl.textContent;
        }
      }

      root.appendChild(h('div', { class: 'lay' + (far ? ' face' : '') },
        far ? h('div', { class: 'far' }, far.banner, far.status) : null,
        h('div', { class: 'top' }, bar, banner, statusEl),
        h('div', { class: 'bw' }, board.el),
        h('div', { class: 'bot' }, h('div', { class: 'row controls' }, extraCtl, undoBtn, showBtn, newBtn), overEl)));
      result = computeResult();
      save();
      paint();
      if (isNew && !result && G.guide) offerGuide(() => G.guide(ctx, board));
    }

    setup();
    return () => { timers.forEach(clearTimeout); endGuide(); };
  }

  // ---------- board UI ----------
  function makeBoard(ctx) {
    const C = 100, M = 34, W = N * C + 2 * M;
    const pre = 'loa';
    const svg = S('svg', { viewBox: `0 0 ${W} ${W}`, class: 'bsvg', role: 'img', 'aria-label': 'Lines of Action board' });
    let sel = -1, msg = null, anim = null;
    const xy = (i) => [M + (i & 7) * C + C / 2, M + (i >> 3) * C + C / 2];

    svg.addEventListener('click', (e) => {
      if (ctx.over()) return;
      const p = svgPoint(svg, e);
      const c = Math.floor((p.x - M) / C), r = Math.floor((p.y - M) / C);
      if (!inside(r, c)) return;
      tap(r * 8 + c);
    });

    function tap(i) {
      const st = ctx.state, me = st.turn + 1;
      msg = null;
      if (st.b[i] === me) { sel = sel === i ? -1 : i; TD.beep('tick'); ctx.paint(); return; }
      if (sel >= 0) {
        const mv = E.movesFrom(st.b, sel).find((m) => m.to === i);
        if (mv) {
          anim = { from: sel, to: i, cap: st.b[i] };
          sel = -1;
          ctx.commit(E.apply(st, mv), mv.cap ? 'good' : 'tick');
          return;
        }
        msg = 'That piece can’t go there. Count the pieces on the line, then move exactly that far.';
        TD.beep('bad'); ctx.paint(); return;
      }
      msg = 'Tap one of your own pieces first.';
      ctx.paint();
    }

    function render() {
      const st = ctx.state, b = st.b, players = ctx.players;
      TD.clear(svg);
      boardDefs(svg, pre, players.map((p) => p.color));
      S('rect', { x: 0, y: 0, width: W, height: W, rx: 28, fill: `url(#${pre}-wood)` }, svg);
      grain(svg, 10, 6, W - 20, W - 12, 14);
      S('rect', { x: M - 6, y: M - 6, width: N * C + 12, height: N * C + 12, rx: 8, fill: '#6e4020' }, svg);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
        S('rect', { x: M + c * C, y: M + r * C, width: C, height: C, fill: `url(#${pre}-${(r + c) % 2 ? 'dark' : 'lite'})` }, svg);

      // last move marker
      if (st.last) {
        const col = players[st.mover].color;
        for (const [k, op] of [[st.last.from, 0.18], [st.last.to, 0.32]]) {
          const [x, y] = xy(k);
          S('rect', { x: x - C / 2 + 4, y: y - C / 2 + 4, width: C - 8, height: C - 8, rx: 10, fill: col, 'fill-opacity': op, stroke: col, 'stroke-width': 4, 'stroke-opacity': 0.7 }, svg);
        }
      }
      const moves = sel >= 0 ? E.movesFrom(b, sel) : [];
      if (sel >= 0) {
        const r0 = sel >> 3, c0 = sel & 7;
        // faint lines along the four directions, edge to edge
        if (ctx.show()) for (const [dr, dc] of DIRS.slice(0, 4)) {
          let a = 0, z = 0;
          while (inside(r0 - dr * (a + 1), c0 - dc * (a + 1))) a++;
          while (inside(r0 + dr * (z + 1), c0 + dc * (z + 1))) z++;
          const [x1, y1] = xy((r0 - dr * a) * 8 + c0 - dc * a), [x2, y2] = xy((r0 + dr * z) * 8 + c0 + dc * z);
          S('line', { x1, y1, x2, y2, stroke: '#fff6dc', 'stroke-opacity': 0.75, 'stroke-width': 12, 'stroke-linecap': 'round' }, svg);
        }
      }
      // pieces
      const pieceEl = {};
      for (let i = 0; i < 64; i++) if (b[i]) { const [x, y] = xy(i); pieceEl[i] = drawPiece(svg, x, y, 36, b[i] - 1, pre, players[b[i] - 1].color); }
      if (sel >= 0) {
        const [x, y] = xy(sel);
        S('circle', { cx: x, cy: y, r: 44, fill: 'none', stroke: '#fff7d6', 'stroke-width': 7 }, svg);
        S('circle', { cx: x, cy: y, r: 44, fill: 'none', stroke: '#23303a', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, svg);
        if (ctx.show()) for (const m of moves) {
          const [mx, my] = xy(m.to), col = players[st.turn].color;
          if (m.cap) S('circle', { cx: mx, cy: my, r: 42, fill: 'none', stroke: col, 'stroke-width': 8 }, svg);
          else S('circle', { cx: mx, cy: my, r: 16, fill: col, 'fill-opacity': 0.85, stroke: '#fff', 'stroke-width': 4 }, svg);
        }
        // move-count numbers round the selected piece (with Show moves on; off, she counts the lines herself)
        const r0 = sel >> 3, c0 = sel & 7;
        if (ctx.show()) for (const [dr, dc] of DIRS) {
          if (!inside(r0 + dr, c0 + dc)) continue;
          const n = E.lineCount(b, r0, c0, dr, dc);
          const bx = x + dc * C * 0.62, by = y + dr * C * 0.62;
          const ok = moves.some((m) => m.to === (r0 + dr * n) * 8 + c0 + dc * n);
          S('circle', { cx: bx, cy: by, r: 19, fill: ok ? '#23303a' : '#8b949b', stroke: '#fff', 'stroke-width': 3 }, svg);
          const t = S('text', { x: bx, y: by + 8, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 800, fill: '#fff', 'pointer-events': 'none' }, svg);
          t.textContent = n;
        }
      }
      // animate the last move once
      if (anim && st.last && st.last.to === anim.to) {
        const [fx, fy] = xy(anim.from), [tx, ty] = xy(anim.to);
        if (pieceEl[anim.to]) slide(pieceEl[anim.to], [[fx - tx, fy - ty], [0, 0]], 280);
        if (anim.cap) {
          const ghost = drawPiece(svg, tx, ty, 36, anim.cap - 1, pre, players[anim.cap - 1].color);
          svg.insertBefore(ghost, pieceEl[anim.to]);
          fadeAway(ghost, 420);
        }
      }
      anim = null;
      // one clear square per cell on top, so the guided turn has something to point at (taps still go to the svg)
      for (let i = 0; i < 64; i++) { const [x, y] = xy(i); S('rect', { x: x - C / 2, y: y - C / 2, width: C, height: C, fill: 'transparent', 'data-cell': i }, svg); }
    }

    function status() {
      if (msg) return msg;
      if (sel >= 0) {
        if (!ctx.show()) return 'Count the pieces on a line through it, both colours. Tap the square exactly that far.';
        return E.movesFrom(ctx.state.b, sel).length
          ? 'Tap a dot to move there. The numbers show how far it goes each way.'
          : 'This piece has no move. Try another one.';
      }
      return null;
    }
    return { el: svg, render, status, reset() { sel = -1; msg = null; anim = null; } };
  }

  const G = {
    id: ID, min: 2, max: 2,
    init: () => E.init(),
    key: E.key,
    result: E.result,
    status(st, players) {
      const me = st.turn + 1, n = E.count(st.b, me), g = E.groups(st.b, me);
      let s = '';
      if (st.passed >= 0) s = players[st.passed].name + ' has no move and passes. ';
      return s + 'Tap a piece to move. You have ' + n + ' pieces in ' + g + (g === 1 ? ' group.' : ' groups. Join them into one.');
    },
    savedLine(st, players) { return players[st.turn].name + ' is next.'; },
    board: makeBoard,
    face: true,
    // The guided turn: count a line, move exactly that far, then the goal.
    guide(ctx) {
      const st = ctx.state, me = st.turn + 1, P = ctx.players;
      const all = [];
      for (let i = 0; i < 64; i++) if (st.b[i] === me) E.movesFrom(st.b, i).forEach((m) => { if (!m.cap) all.push(m); });
      // a short move is the easiest to count
      const dist = (m) => Math.max(Math.abs((m.to >> 3) - (m.from >> 3)), Math.abs((m.to & 7) - (m.from & 7)));
      const short = Math.min(...all.map(dist)), few = all.filter((x) => dist(x) === short);
      const m = few[Math.floor(few.length / 2)];
      const cell = (i) => () => document.querySelector('.game-loa [data-cell="' + i + '"]');
      return [
        { target: cell(m.from), text: P[st.turn].name + ' goes first. Tap this piece.' },
        { target: cell(m.to), text: 'Count every piece on its line, both colours. It moves exactly that far. Tap the glowing square.' },
        { target: () => document.querySelector('.game-loa .bsvg'), next: true, text: 'You may jump your own pieces, but never the other player\'s. Join all your pieces into one group to win. Your go, ' + P[1 - st.turn].name + '.' },
      ];
    },
  };

  TD.register({
    id: ID,
    title: 'Lines of Action',
    icon: '🔗',
    kind: 'board',
    players: '2',
    time: '15–20 min',
    blurb: 'Move as far as there are pieces on the line. Join all your pieces into one group to win.',
    skills: ['strategy', 'numbers'],
    coach: [
      'Count the pieces on each line through your piece. Which way can it reach?',
      'Which of your pieces is furthest from the others? How could it get closer?',
      'How many groups does the other player have? Which piece could join them up next turn?',
      'If you capture here, does it help the other player join up?',
      'Can you put a piece where it blocks the other player’s lonely piece?',
      'After your move, the counts on that line change. What will they be?',
    ],
    debrief: [
      'Which piece was the hardest to bring into the group? Why?',
      'Was there a capture that helped the other player more than it helped you?',
      'Where on the board did the groups meet? Is the middle always best?',
      'Did counting the pieces on a line get easier during the game?',
    ],
    rules: RULES,
    engine: E,
    mount(root) {
      injectCss(ID, 1);
      return shell(root, G);
    },
  });
})();
