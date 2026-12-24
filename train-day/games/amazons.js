// games/amazons.js — Amazons, 2 players, pass-the-iPad. 10×10 (4 amazons each) or quick 8×8 (2 each).
// Board index i = r*n + c, r = 0 at the top. Values: 0 empty, 1 = first player (starts at the bottom),
// 2 = second player (top), 3 = burnt square (an arrow landed there). The rules engine (E) has no DOM.
(function () {
  'use strict';
  const ID = 'amazons';
  const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]];
  const ARROW = 3;

  // ---------- rules engine ----------
  const E = {
    // Standard 10×10: first player d1, g1, a4, j4; second player d10, g10, a7, j7.
    // Quick 8×8: first player c1, f1; second player c8, f8.
    // top: which player's amazons start on the top rows (default 1, the second player). Face to face keeps each
    // person on their own edge after Play again by passing the far player's seat here.
    init(n, top) {
      const b = Array(n * n).fill(0);
      const put = (r, c, p) => { b[r * n + c] = p; };
      const lo = top === 0 ? 2 : 1, hi = top === 0 ? 1 : 2; // values for the bottom rows and the top rows
      if (n === 10) {
        [[9, 3], [9, 6], [6, 0], [6, 9]].forEach(([r, c]) => put(r, c, lo));
        [[0, 3], [0, 6], [3, 0], [3, 9]].forEach(([r, c]) => put(r, c, hi));
      } else {
        [[7, 2], [7, 5]].forEach(([r, c]) => put(r, c, lo));
        [[0, 2], [0, 5]].forEach(([r, c]) => put(r, c, hi));
      }
      return { n, b, turn: 0, mover: -1, last: null };
    },
    // Squares a queen-move can reach from i (stops before anything in the way).
    reach(b, n, i) {
      const r = Math.floor(i / n), c = i % n, out = [];
      for (const [dr, dc] of DIRS) {
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && cc >= 0 && rr < n && cc < n && !b[rr * n + cc]) { out.push(rr * n + cc); rr += dr; cc += dc; }
      }
      return out;
    },
    canMove(b, n, i) {
      const r = Math.floor(i / n), c = i % n;
      return DIRS.some(([dr, dc]) => { const rr = r + dr, cc = c + dc; return rr >= 0 && cc >= 0 && rr < n && cc < n && !b[rr * n + cc]; });
    },
    hasMove(st, p) {
      for (let i = 0; i < st.b.length; i++) if (st.b[i] === p + 1 && E.canMove(st.b, st.n, i)) return true;
      return false;
    },
    // Board with the amazon moved from -> to (for working out arrow squares).
    moved(b, from, to) { const w = b.slice(); w[to] = w[from]; w[from] = 0; return w; },
    legal(st) {
      const out = [], me = st.turn + 1;
      for (let i = 0; i < st.b.length; i++) {
        if (st.b[i] !== me) continue;
        for (const to of E.reach(st.b, st.n, i)) {
          const w = E.moved(st.b, i, to);
          for (const a of E.reach(w, st.n, to)) out.push({ from: i, to, arrow: a });
        }
      }
      return out;
    },
    apply(st, m) {
      const b = E.moved(st.b, m.from, m.to);
      b[m.arrow] = ARROW;
      return { n: st.n, b, turn: 1 - st.turn, mover: st.turn, last: { from: m.from, to: m.to, arrow: m.arrow } };
    },
    result(st) {
      if (!E.hasMove(st, st.turn)) return { winner: 1 - st.turn, why: 'All of {l}’s amazons are boxed in. {l} can’t move, so {w} wins.' };
      return null;
    },
    // King-step distance from each side's amazons to every empty square (99 = can't get there).
    dist(st) {
      const n = st.n;
      return [1, 2].map((p) => {
        const d = Array(n * n).fill(99), q = [];
        st.b.forEach((v, i) => { if (v === p) { d[i] = 0; q.push(i); } });
        while (q.length) {
          const i = q.shift();
          const r = Math.floor(i / n), c = i % n;
          for (const [dr, dc] of DIRS) {
            const rr = r + dr, cc = c + dc, k = rr * n + cc;
            if (rr >= 0 && cc >= 0 && rr < n && cc < n && !st.b[k] && d[k] > d[i] + 1) { d[k] = d[i] + 1; q.push(k); }
          }
        }
        return d;
      });
    },
    // For each square: 0 or 1 = that side reaches it first, -1 = not empty, a tie, or nobody reaches it.
    owners(st) {
      const dist = E.dist(st);
      return st.b.map((v, i) => (v ? -1 : dist[0][i] < dist[1][i] ? 0 : dist[1][i] < dist[0][i] ? 1 : -1));
    },
    // Squares only one side can reach first (a rough score, used for the "room" count).
    // With split: true, also says whether the board has split into rooms (no empty square both sides can reach).
    space(st, split) {
      const dist = E.dist(st);
      const s = [0, 0];
      let shared = 0;
      st.b.forEach((v, i) => {
        if (v) return;
        if (dist[0][i] < dist[1][i]) s[0]++; else if (dist[1][i] < dist[0][i]) s[1]++;
        if (dist[0][i] < 99 && dist[1][i] < 99) shared++;
      });
      if (split) return shared === 0;
      return s;
    },
    // Closed rooms: groups of empty squares joined by king steps, with the side whose amazons can get in
    // (0 or 1; -1 if nobody can).
    rooms(st) {
      const n = st.n, dist = E.dist(st), seen = Array(n * n).fill(false), out = [];
      for (let i = 0; i < n * n; i++) {
        if (st.b[i] || seen[i]) continue;
        const cells = [], q = [i];
        seen[i] = true;
        while (q.length) {
          const k = q.shift(); cells.push(k);
          const r = Math.floor(k / n), c = k % n;
          for (const [dr, dc] of DIRS) {
            const rr = r + dr, cc = c + dc, j = rr * n + cc;
            if (rr >= 0 && cc >= 0 && rr < n && cc < n && !st.b[j] && !seen[j]) { seen[j] = true; q.push(j); }
          }
        }
        const k0 = cells[0];
        out.push({ cells, owner: dist[0][k0] < 99 ? 0 : dist[1][k0] < 99 ? 1 : -1 });
      }
      return out;
    },
  };

  // ---------- rules manual diagrams ----------
  const COL = ['#e4572e', '#2a9d8f'];
  const C = 40, P = 10;
  const ctr = (v) => P + v * C + C / 2;
  // The amazon's mark is a six-pointed star seen from above: it reads the same from both sides of the table.
  function starPath(x, y, R) {
    const pt = (a) => (x + R * Math.cos(a * Math.PI / 180)).toFixed(1) + ' ' + (y + R * Math.sin(a * Math.PI / 180)).toFixed(1);
    return [[-90, 30, 150], [90, 210, 330]].map((t) => 'M' + t.map(pt).join(' L') + ' Z').join(' ');
  }
  function amazonSvg(x, y, p) {
    return `<ellipse cx="${x + 2}" cy="${y + 3}" rx="15" ry="14" fill="#000" fill-opacity=".25"/>` +
      `<circle cx="${x}" cy="${y}" r="15" fill="${COL[p]}" stroke="#00000055" stroke-width="2"/>` +
      `<path d="${starPath(x, y, 10)}" fill="#fff" fill-opacity=".92"/><circle cx="${x}" cy="${y}" r="3" fill="${COL[p]}"/>`;
  }
  function burntSvg(x, y) {
    return `<rect x="${x - C / 2 + 3}" y="${y - C / 2 + 3}" width="${C - 6}" height="${C - 6}" rx="6" fill="#3b2f2a"/>` +
      `<path d="M${x - 8} ${y + 8} L${x + 7} ${y - 7} M${x + 7} ${y - 7} l-7 1 M${x + 7} ${y - 7} l-1 7" stroke="#e8c994" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  }
  function mini(n, items, extra, caption) {
    const W = n * C + 2 * P;
    let s = `<svg class="rd-${ID}" viewBox="0 0 ${W} ${W}" width="${W}" role="img" aria-label="${caption}">` +
      `<rect width="${W}" height="${W}" rx="10" fill="#a86a35"/>`;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
      s += `<rect x="${P + c * C}" y="${P + r * C}" width="${C}" height="${C}" fill="${(r + c) % 2 ? '#cf9a5e' : '#f3dfb9'}"/>`;
    s += extra.under || '';
    for (const [r, c, t] of items) s += t === 'x' ? burntSvg(ctr(c), ctr(r)) : amazonSvg(ctr(c), ctr(r), t);
    s += extra.top || '';
    return s + `</svg><p class="rd-${ID}-cap">${caption}</p>`;
  }
  const dots = (cells, col) => cells.map(([r, c]) => `<circle cx="${ctr(c)}" cy="${ctr(r)}" r="6" fill="${col}" fill-opacity=".8"/>`).join('');
  // Diagram 1: where an amazon can go (queen lines, stopped by a burnt square and another amazon).
  const d1cells = [];
  {
    const n = 6, b = Array(36).fill(0);
    b[3 * 6 + 2] = 1; b[1 * 6 + 2] = 3; b[3 * 6 + 5] = 2; b[1 * 6 + 0] = 3; b[5 * 6 + 4] = 3;
    E.reach(b, n, 3 * 6 + 2).forEach((i) => d1cells.push([Math.floor(i / 6), i % 6]));
  }
  const DIAG1 = mini(6, [[3, 2, 0], [1, 2, 'x'], [3, 5, 1], [1, 0, 'x'], [5, 4, 'x']], { top: dots(d1cells, '#23303a') },
    'The orange amazon can move to any dotted square. It stops before burnt squares and other amazons.');
  const DIAG2 = mini(5, [[1, 1, 0], [3, 3, 'x']], {
    under: `<rect x="${P + 3 * C + 3}" y="${P + 1 * C + 3}" width="${C - 6}" height="${C - 6}" rx="6" fill="none" stroke="#e4572e" stroke-width="3" stroke-dasharray="4 4"/>`,
    top: `<path d="M${ctr(3)} ${ctr(1)} L${ctr(1) + 14} ${ctr(1)}" stroke="#23303a" stroke-width="3" stroke-dasharray="3 5"/>` +
      `<path d="M${ctr(1) + 10} ${ctr(1) + 10} L${ctr(3) - 12} ${ctr(3) - 12}" stroke="#c0392b" stroke-width="3" stroke-dasharray="3 5"/>` },
    'One whole turn. First the amazon moves from the dashed square. Then it shoots an arrow. The arrow’s square is now burnt.');
  const DIAG3 = mini(4, [[0, 0, 1], [0, 1, 'x'], [1, 0, 'x'], [1, 1, 0], [2, 2, 'x']], {},
    'The green amazon is trapped. Every square next to it is blocked. If all your amazons are stuck on your turn, you lose.');

  const RULES = `
    <h3>Goal</h3>
    <p class="goal">Be the last player who can still move.</p>
    <h3>Setting up</h3>
    <p>Two players share this iPad. Pick <b>Quick 8×8</b> for your first game. Each player gets 2 <b>amazons</b>. An amazon is a queen piece.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap one of your amazons.</li>
      <li>Tap a square to move it there. It moves like a chess queen. It goes straight or on a slant, as far as you like. It can't jump over anything.</li>
      <li>Now tap a square to shoot an arrow. The arrow starts where your amazon landed. It flies the same way an amazon moves. Rings show where it can land.</li>
      <li>The arrow's square is now <b>burnt</b>. Nobody can stand on it or pass over it.</li>
    </ol>
    <p>Changed your mind? Tap "Move it back" before you shoot. After the arrow, tap <b>↶ Take back</b> twice.</p>
    <h3>How to win</h3>
    <p class="win">If none of your amazons can move on your turn, you lose.</p>
    <h3>Pictures</h3>
    ${DIAG1}
    ${DIAG2}
    ${DIAG3}
    <hr>
    <h3>Tips</h3>
    <ul>
      <li>Keep your amazons in open space. Corners and edges are traps.</li>
      <li>Shoot arrows next to the other player's amazons. That takes their space.</li>
      <li>Near the end, the board splits into rooms. The iPad outlines them when it happens. Nobody can get into the other side's rooms after that.</li>
      <li>Then count the empty squares in each room. More squares usually wins.</li>
      <li>Tap <b>📏 Who has more room?</b> to check your thinking. First say your guess out loud. Tap again to see the count. Each square is tinted in the colour of the side that gets there first. It is a guess, not the score.</li>
    </ul>
    <h3>Sitting and helping</h3>
    <ul>
      <li><b>Face to face</b> (on the setup screen): lay the iPad flat between you. The second player sits at the top. Their banner and their own Take back are turned to face them. Play again keeps everyone in their seat.</li>
      <li><b>👀 Show moves</b> can be on for everyone, for one player, or for nobody. Tap it to switch. It rings the amazons that can move, dots their squares and rings where the arrow can land.</li>
      <li>First game? Tick <b>👋 Show me how</b> on the setup screen for a guided first turn.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>Use the Full 10×10 board. Each player has 4 amazons there. The adult picks one amazon at the start and never moves it. Say which one out loud. Or the child may take back one move each game.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Shoot two arrows each turn on the quick board. Does the game end faster?</li>
      <li>Start with one burnt square in the middle. Does it help the first or the second player?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Walter Zamkauskas from Argentina invented Amazons in 1988. Mathematicians like the end of the game. The board splits into small rooms you can count, like puzzles.</p>`;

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
  // Motion comes from TD.fx (td-fx.js): it shows end states at once when the iPad asks for less motion.
  const fxOn = () => !!(TD.fx && !TD.fx.still());
  const snd = (n) => { if (TD.sound) TD.sound(n); };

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
${p} .far .turn{margin-bottom:2px}
${p} .far .status{min-height:2.4em}
${p} .far-ctl{margin-top:0;min-height:44px}
${p} .far-ctl .btn{min-height:40px;padding:6px 12px}
${p} .far-ctl.off{visibility:hidden}
${p} .lay.face{grid-template-areas:"far" "board" "top" "bot"}
${p} .lay.face .bsvg{width:min(calc(100vw - 32px),calc((100dvh - ${chrome + 160}px) * ${aspect}),860px)}
@media (orientation:landscape) and (min-width:900px){
 main#app:has(> ${p}){max-width:1180px}
 ${p} .lay{grid-template-columns:auto 300px;grid-template-rows:auto 1fr;grid-template-areas:"board top" "board bot";align-items:start;justify-items:stretch;justify-content:center;gap:0 18px}
 ${p} .lay.face{grid-template-rows:1fr auto auto;grid-template-areas:"board far" "board top" "board bot"}
 ${p} .lay.face .far{align-self:start}
 ${p} .lay.face .bsvg{width:min(calc(100vw - 350px),calc((100dvh - 104px) * ${aspect}),860px)}
 ${p} .bsvg{width:min(calc(100vw - 350px),calc((100vh - 104px) * ${aspect}),860px)}
 @supports (height:100dvh){${p} .bsvg{width:min(calc(100vw - 350px),calc((100dvh - 104px) * ${aspect}),860px)}}
 ${p} .status{text-align:left;justify-content:flex-start;align-items:flex-start;min-height:5.4em}
 ${p} .far .status{min-height:2.7em}
 ${p} .controls{justify-content:flex-start}
}
.rd-${id}{display:block;margin:10px auto;max-width:100%;height:auto}
.rd-${id}-cap{text-align:center;font-size:.9rem;color:var(--muted);margin-top:-4px}
/* the arrow in flight (it travels in td-fx's overlay layer, outside the game) */
.td-fx-token.${id}-arrowtok{background:#fff3c4;box-shadow:0 0 0 3px #3b2f2a,0 3px 6px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center}
.td-fx-token.${id}-arrowtok svg{width:80%;height:80%;display:block}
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
    // Close a running guide or its offer card without marking anything as seen.
    const endGuide = () => { if (guideCard) guideCard.remove(); if (TD.guideCancel) TD.guideCancel(); };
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
        // the resume card alone; New game opens the setup form
        root.appendChild(h('div', { class: 'setup card' },
          h('h2', null, 'A game is still going'),
          h('p', null, saved.players.map((p) => p.name).join(' vs ') + '. ' + (G.savedLine ? G.savedLine(saved.state, saved.players) : '')),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary big', onclick: () => play(saved.players, saved.state, saved.hist || [], false, saved.face, saved.farName) }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); fresh(); } }, 'New game'))));
      } else fresh();
    }
    function fresh() {
      TD.clear(root);
      const extra = h('div', null, G.extra ? G.extra() : null, G.face ? faceBox() : null, guideBox());
      TD.playerSetup(root, { id: G.id, min: G.min, max: G.max, extra },
        (ps) => play(ps, G.init(ps.length, 1), [], true));
    }
    // Armed labels stay short, so the row of buttons doesn't wrap under the finger.
    function twoTap(label, armedLabel, fn) {
      let armed = false, t = null;
      const b = h('button', { class: 'btn ghost' }, label);
      const disarm = () => { armed = false; clearTimeout(t); b.textContent = label; b.classList.add('ghost'); b.classList.remove('sun'); };
      b.onclick = () => {
        if (armed) { disarm(); fn(); return; }
        armed = true; b.textContent = armedLabel; b.classList.remove('ghost'); b.classList.add('sun');
        t = setTimeout(disarm, 3500); timers.push(t);
      };
      b.disarm = disarm;
      return b;
    }

    // farName0: face to face, the person at the top edge. Kept by name, so Play again keeps everyone in their seat.
    function play(players, state0, hist0, isNew, face0, farName0) {
      TD.clear(root);
      window.scrollTo(0, 0);
      const sitFace = !!G.face && players.length === 2 && (face0 == null ? face : !!face0);
      const farName = sitFace ? (players.some((p) => p.name === farName0) ? farName0 : players[1].name) : null;
      const aidOpts = ['all'].concat(players.map((p) => p.name), ['none']);
      if (!aidOpts.includes(showFor)) showFor = 'all';
      const cur = { state: state0, hist: hist0 };
      let result = null, announced = false; // announced: TD.gameOver shown once per game, even after undo
      const banner = TD.turnBanner();
      const statusEl = h('div', { class: 'status', 'aria-live': 'polite' });
      const bar = G.score ? TD.scorebar(players) : null;
      const extraCtl = h('span', { style: 'display:contents' });
      const undoBtn = twoTap('↶ Take back', 'Tap again', undo);
      // Show moves for everyone, for one player, or for nobody
      const showBtn = h('button', { class: 'btn ghost tg', onclick: () => { showFor = aidOpts[(aidOpts.indexOf(showFor) + 1) % aidOpts.length]; TD.store.set(G.id + ':aid', showFor); paint(); } });
      // face to face: the far player's banner, status and their own Move it back / Take back, turned to face them
      const far = sitFace ? {
        banner: TD.turnBanner(), status: h('div', { class: 'status' }),
        back: h('button', { class: 'btn sun', onclick: () => { if (board.cancel) board.cancel(); } }, '↩ Move it back'),
        undo: twoTap('↶ Take back', 'Tap again', undo),
      } : null;
      if (far) far.row = h('div', { class: 'row controls far-ctl' }, far.back, far.undo);
      const newBtn = twoTap('New game', 'Tap again', () => { TD.store.del(SAVE); fresh(); });
      // At the end, Play again takes the place of the play buttons in the same row, so it is on screen without scrolling.
      const nextPlayers = players.slice(1).concat(players[0]);
      const againBtn = h('button', { class: 'btn primary hidden', onclick: () => {
        const top = farName ? nextPlayers.findIndex((p) => p.name === farName) : 1;
        play(nextPlayers, G.init(players.length, top < 0 ? 1 : top), [], true, sitFace, farName);
      } }, 'Play again (' + nextPlayers[0].name + ' first)');
      const changeBtn = h('button', { class: 'btn ghost hidden', onclick: () => { TD.store.del(SAVE); fresh(); } }, 'Change players');

      const ctx = {
        players,
        farName,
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
            const w = result.winner, res = result;
            // the board first (the boxed-in amazons light up), then the card
            if (board.winFx) board.winFx(res);
            const t = setTimeout(() => {
              if (!result || !board.el.isConnected) { announced = false; return; }
              if (w != null) TD.gameOver({ title: players[w].name + ' wins!', sub: res.why, color: players[w].color, winner: players[w], players });
              else TD.gameOver({ title: 'A draw', sub: res.why, color: '#6b7780', winner: null, players });
            }, fxOn() ? 1400 : 450);
            timers.push(t);
          }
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
        else TD.store.set(SAVE, { players, state: cur.state, hist: cur.hist, face: sitFace, farName });
      }
      function undo() {
        if (!cur.hist.length) return;
        if (TD.fx && TD.fx.busy()) TD.fx.skip(); // never leave a half-moved piece
        cur.state = cur.hist.pop();
        result = computeResult();
        board.reset();
        save();
        snd('tap');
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
        undoBtn.disabled = !cur.hist.length;
        // aids and New game make way for Play again once the game is over
        newBtn.classList.toggle('hidden', !!result);
        showBtn.classList.toggle('hidden', !!result);
        againBtn.classList.toggle('hidden', !result);
        changeBtn.classList.toggle('hidden', !result);
        showBtn.textContent = '👀 Show moves: ' + (showFor === 'all' ? 'everyone' : showFor === 'none' ? 'nobody' : showFor);
        showBtn.classList.toggle('on', showFor !== 'none');
        board.render();
        if (far) {
          far.banner.textContent = banner.textContent; far.banner.style.cssText = banner.style.cssText;
          far.status.textContent = statusEl.textContent;
          // the far player's own buttons show on their turn only (space kept, so nothing moves)
          const mine = !result && players[st.turn] && players[st.turn].name === farName;
          far.row.classList.toggle('off', !mine);
          far.back.classList.toggle('hidden', !(board.canBack && board.canBack()));
          far.undo.disabled = !cur.hist.length;
          if (!mine) far.undo.disarm();
        }
      }

      root.appendChild(h('div', { class: 'lay' + (far ? ' face' : '') },
        far ? h('div', { class: 'far' }, far.banner, far.status, far.row) : null,
        h('div', { class: 'top' }, bar, banner, statusEl),
        h('div', { class: 'bw' }, board.el),
        h('div', { class: 'bot' }, h('div', { class: 'row controls' }, againBtn, extraCtl, undoBtn, showBtn, newBtn, changeBtn))));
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
    const pre = 'amz';
    let n = ctx.state.n;
    const CW = 100, M = 34;
    const svg = S('svg', { class: 'bsvg', role: 'img', 'aria-label': 'Amazons board' });
    let phase = 'pick', sel = -1, to = -1, msg = null, anim = null;
    const xy = (i) => [M + (i % n) * CW + CW / 2, M + Math.floor(i / n) * CW + CW / 2];
    const back = TD.h('button', { class: 'btn sun hidden', onclick: () => cancel() }, '↩ Move it back');
    ctx.extraCtl.appendChild(back);
    // "Who has more room?": a question first, the count only on a second tap. Resets after every move.
    let room = 0, roomFor = null;
    // The moment the board splits into rooms is shown once per game (not again after a resume).
    let splitSeen = E.space(ctx.state, true), splitFlash = false;
    const roomBtn = TD.h('button', { class: 'btn ghost', onclick: () => { room = room === 1 ? 2 : room === 2 ? 0 : 1; snd('tap'); ctx.paint(); } });
    ctx.extraCtl.appendChild(roomBtn);

    svg.addEventListener('click', (e) => {
      if (ctx.over()) return;
      if (TD.fx && TD.fx.busy()) TD.fx.skip(); // a tap during a move finishes it first
      const p = svgPoint(svg, e);
      const c = Math.floor((p.x - M) / CW), r = Math.floor((p.y - M) / CW);
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      tap(r * n + c);
    });
    const dotted = () => (ctx.show && ctx.show() ? 'a dotted square' : 'another square');
    function cancel() { if (phase !== 'arrow') return; anim = { slide: [to, sel] }; phase = 'dest'; to = -1; msg = null; ctx.paint(); }
    // "Not there": repaint with the reason, then a gentle shake on the piece the tap was about.
    let els = {}, lastFx = null;
    const nope = (i) => { ctx.paint(); const e = els[i]; if (e && TD.fx) TD.fx.shake(e, { sound: 'nope' }); else snd('nope'); };

    function tap(i) {
      const st = ctx.state, b = st.b, me = st.turn + 1;
      msg = null;
      if (phase === 'arrow') {
        if (i === to) { cancel(); return; }
        const w = E.moved(b, sel, to);
        if (!w[i] && E.reach(w, n, to).includes(i)) {
          anim = { arrow: [to, i] };
          const mv = { from: sel, to, arrow: i };
          phase = 'pick'; sel = -1; to = -1;
          ctx.commit(E.apply(st, mv), 'good');
          return;
        }
        msg = 'An arrow flies straight or on a slant. It can’t pass anything. Tap ' + (ctx.show && ctx.show() ? 'a ringed square' : 'another square') + '.';
        nope(w[i] && w[i] !== me ? i : to); return;
      }
      if (b[i] === me) {
        if (sel === i) { sel = -1; phase = 'pick'; ctx.paint(); return; }
        if (!E.canMove(b, n, i)) { msg = 'That amazon is boxed in. Pick another one.'; sel = -1; phase = 'pick'; nope(i); return; }
        sel = i; phase = 'dest';
        ctx.paint(); if (els[i] && TD.fx) TD.fx.pop(els[i], { scale: 1.1, sound: 'tap' });
        return;
      }
      if (phase === 'dest') {
        if (E.reach(b, n, sel).includes(i)) { anim = { slide: [sel, i] }; to = i; phase = 'arrow'; ctx.paint(); return; }
        msg = 'Amazons move straight or on a slant. They can’t pass anything. Tap ' + dotted() + '.';
        nope(b[i] ? i : sel); return;
      }
      if (b[i] === ARROW) msg = 'That square is burnt. Tap one of your own amazons.';
      else if (b[i]) msg = 'That amazon is ' + ctx.players[b[i] - 1].name + '’s. Tap one of your own.';
      else msg = 'That square is empty. Tap one of your own amazons first.';
      nope(i);
    }

    function amazon(parent, x, y, p, color) {
      const g = drawPiece(parent, x, y, 38, p, pre, color);
      // a six-pointed star seen from above: the same from both sides of the table
      S('path', { d: starPath(x, y, 25), fill: '#fffaf0', 'fill-opacity': 0.95, stroke: mix(color, '#000000', 0.4), 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
      S('circle', { cx: x, cy: y, r: 7, fill: '#f2b632', stroke: mix(color, '#000000', 0.4), 'stroke-width': 2 }, g);
      return g;
    }
    // A burnt square is a plain scorched tile. Only the last arrow shot keeps its arrow, so the amazons stay easy to find.
    function burnt(parent, i, withArrow) {
      const [x, y] = xy(i), g = S('g', { class: 'pc' }, parent);
      S('rect', { x: x - CW / 2 + 5, y: y - CW / 2 + 5, width: CW - 10, height: CW - 10, rx: 12, fill: `url(#${pre}-burn)` }, g);
      S('rect', { x: x - CW / 2 + 12, y: y - CW / 2 + 12, width: CW - 24, height: CW - 24, rx: 9, fill: 'none', stroke: '#e8c994', 'stroke-opacity': 0.12, 'stroke-width': 3 }, g);
      if (withArrow) S('path', { d: `M${x - 22} ${y + 22} L${x + 20} ${y - 20} M${x + 20} ${y - 20} l-16 2 M${x + 20} ${y - 20} l-2 16 M${x - 22} ${y + 22} l-2 -10 M${x - 22} ${y + 22} l10 2`,
        stroke: '#e8c994', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-opacity': 0.85 }, g);
      return g;
    }

    function render() {
      const st = ctx.state, players = ctx.players;
      n = st.n;
      const W = n * CW + 2 * M;
      svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
      TD.clear(svg);
      const defs = boardDefs(svg, pre, players.map((p) => p.color));
      const bg = S('radialGradient', { id: pre + '-burn', cx: '0.5', cy: '0.45', r: '0.7' }, defs);
      S('stop', { offset: '0', 'stop-color': '#5a463c' }, bg);
      S('stop', { offset: '1', 'stop-color': '#2b211c' }, bg);
      S('rect', { x: 0, y: 0, width: W, height: W, rx: 28, fill: `url(#${pre}-wood)` }, svg);
      grain(svg, 10, 6, W - 20, W - 12, 16);
      S('rect', { x: M - 6, y: M - 6, width: n * CW + 12, height: n * CW + 12, rx: 8, fill: '#6e4020' }, svg);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
        S('rect', { x: M + c * CW, y: M + r * CW, width: CW, height: CW, fill: `url(#${pre}-${(r + c) % 2 ? 'dark' : 'lite'})` }, svg);

      // the board as it looks right now (amazon moved but arrow not shot yet)
      const b = phase === 'arrow' ? E.moved(st.b, sel, to) : st.b;
      // "Show me the count": each empty square tinted in the colour of the side that reaches it first
      if (phase === 'pick' && room === 2 && !ctx.over()) {
        E.owners(st).forEach((o, i) => {
          if (o < 0) return;
          const [x, y] = xy(i);
          S('rect', { x: x - CW / 2 + 3, y: y - CW / 2 + 3, width: CW - 6, height: CW - 6, rx: 10, fill: players[o].color, 'fill-opacity': 0.28, class: 'amz-own' }, svg);
        });
      }

      if (st.last && phase === 'pick') {
        const col = players[st.mover].color;
        const [fx, fy] = xy(st.last.from);
        S('rect', { x: fx - CW / 2 + 8, y: fy - CW / 2 + 8, width: CW - 16, height: CW - 16, rx: 12, fill: 'none', stroke: col, 'stroke-width': 5, 'stroke-dasharray': '10 8', 'stroke-opacity': 0.8 }, svg);
        const [tx, ty] = xy(st.last.to);
        S('rect', { x: tx - CW / 2 + 4, y: ty - CW / 2 + 4, width: CW - 8, height: CW - 8, rx: 12, fill: col, 'fill-opacity': 0.28 }, svg);
      }
      if (phase === 'arrow') {
        const [fx, fy] = xy(sel);
        S('rect', { x: fx - CW / 2 + 8, y: fy - CW / 2 + 8, width: CW - 16, height: CW - 16, rx: 12, fill: 'none', stroke: players[st.turn].color, 'stroke-width': 5, 'stroke-dasharray': '10 8' }, svg);
      }
      els = {};
      for (let i = 0; i < b.length; i++) {
        if (b[i] === ARROW) els[i] = burnt(svg, i, !!(st.last && st.last.arrow === i));
        else if (b[i]) { const [x, y] = xy(i); els[i] = amazon(svg, x, y, b[i] - 1, players[b[i] - 1].color); }
      }
      if (st.last && phase === 'pick') {
        const [ax, ay] = xy(st.last.arrow);
        S('rect', { x: ax - CW / 2 + 3, y: ay - CW / 2 + 3, width: CW - 6, height: CW - 6, rx: 13, fill: 'none', stroke: players[st.mover].color, 'stroke-width': 5 }, svg);
      }
      const col = players[st.turn].color;
      const ring = (i) => {
        const [x, y] = xy(i);
        S('circle', { cx: x, cy: y, r: 47, fill: 'none', stroke: '#fff7d6', 'stroke-width': 7 }, svg);
        S('circle', { cx: x, cy: y, r: 47, fill: 'none', stroke: '#23303a', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, svg);
      };
      if (phase === 'pick' && ctx.show() && !ctx.over()) {
        // the mover's amazons that can move get a thin dashed ring, so the first tap is not a guess
        for (let i = 0; i < b.length; i++) if (b[i] === st.turn + 1 && E.canMove(b, n, i)) {
          const [x, y] = xy(i);
          S('circle', { cx: x, cy: y, r: 46, fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-dasharray': '7 6', class: 'amz-can' }, svg);
        }
      }
      if (phase === 'dest') {
        ring(sel);
        if (ctx.show()) for (const k of E.reach(b, n, sel)) { const [x, y] = xy(k); S('circle', { cx: x, cy: y, r: 15, fill: col, 'fill-opacity': 0.85, stroke: '#fff', 'stroke-width': 4 }, svg); }
      }
      if (phase === 'arrow') {
        ring(to);
        // where the arrow can land: hollow rings in the mover's colour with a small notch pointing the way it flies
        const [tx0, ty0] = xy(to);
        if (ctx.show()) for (const k of E.reach(b, n, to)) {
          const [x, y] = xy(k);
          const a = Math.atan2(y - ty0, x - tx0), ux = Math.cos(a), uy = Math.sin(a);
          S('circle', { cx: x, cy: y, r: 17, fill: '#fff', 'fill-opacity': 0.35, stroke: col, 'stroke-width': 5, class: 'amz-shot' }, svg);
          const hx = x + ux * 9, hy = y + uy * 9, bx = x - ux * 3, by = y - uy * 3;
          S('path', { d: `M${(bx - uy * 7).toFixed(1)} ${(by + ux * 7).toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)} L${(bx + uy * 7).toFixed(1)} ${(by - ux * 7).toFixed(1)}`,
            fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
        }
      }
      // one clear square per cell on top, so the guided turn has something to point at (taps still go to the svg)
      const cells = [];
      for (let i = 0; i < n * n; i++) { const [x, y] = xy(i); cells[i] = S('rect', { x: x - CW / 2, y: y - CW / 2, width: CW, height: CW, fill: 'transparent', 'data-cell': i }, svg); }
      // motion: the amazon slides to her new square; then the arrow flies there and the burnt square appears
      lastFx = null;
      if (anim && anim.slide && TD.fx) {
        const [a, z] = anim.slide;
        if (els[z]) lastFx = TD.fx.move(els[z], null, { from: TD.fx.where(cells[a]), duration: 0.36, sound: 'slide' });
      }
      if (anim && anim.arrow && TD.fx) {
        const [a, z] = anim.arrow, burnt = els[z];
        if (fxOn() && burnt) {
          const p0 = TD.fx.where(cells[a]), p1 = TD.fx.where(cells[z]);
          const deg = Math.round(Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI + 45);
          const size = Math.max(22, Math.round(cells[a].getBoundingClientRect().width * 0.5));
          burnt.style.opacity = '0';
          lastFx = TD.fx.arc({ cls: ID + '-arrowtok', size, html: '<svg viewBox="0 0 20 20" style="transform:rotate(' + deg + 'deg)"><path d="M4 16 L16 4 M16 4 l-7 1 M16 4 l-1 7 M4 16 l-1 -3 M4 16 l3 1" stroke="#3b2f2a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
            p0, p1, { duration: 0.42, height: 34 })
            .then(() => { if (!burnt.isConnected) return null; burnt.style.opacity = ''; return TD.fx.land(burnt, { sound: 'place' }); });
        } else snd('place');
      }
      anim = null;
      // The board has just split into rooms: outline each room in the colour of the side that owns it, for 1.5 s.
      if (splitFlash) {
        splitFlash = false;
        const st0 = st;
        Promise.resolve(lastFx).then(() => {
          if (ctx.state !== st0 || !svg.isConnected) return;
          const g = S('g', { class: 'amz-rooms', 'pointer-events': 'none' }, svg);
          E.rooms(st0).forEach((rm) => {
            if (rm.owner < 0) return;
            const c = players[rm.owner].color;
            rm.cells.forEach((i) => { const [x, y] = xy(i); S('rect', { x: x - CW / 2 + 4, y: y - CW / 2 + 4, width: CW - 8, height: CW - 8, rx: 10, fill: c, 'fill-opacity': 0.3, stroke: c, 'stroke-width': 5 }, g); });
          });
          snd('chime');
          if (TD.fx) TD.fx.pop(roomBtn, { scale: 1.08 });
          setTimeout(() => {
            if (!g.isConnected) return;
            if (fxOn()) { g.style.transition = 'opacity .4s'; g.style.opacity = '0'; setTimeout(() => g.remove(), 450); } else g.remove();
          }, 1500);
        });
      }
      back.classList.toggle('hidden', phase !== 'arrow');
      roomBtn.classList.toggle('hidden', phase !== 'pick' || ctx.over());
      roomBtn.textContent = room === 0 ? '📏 Who has more room?' : room === 1 ? '📏 Show me the count' : '📏 Hide the count';
    }

    function status() {
      if (roomFor !== ctx.state) { room = 0; roomFor = ctx.state; }
      if (msg) return msg;
      if (phase === 'pick' && !splitSeen && !ctx.over() && E.space(ctx.state, true)) {
        splitSeen = true; splitFlash = true;
        return 'The board has split into rooms. Count your squares. Then tap 📏 Who has more room?';
      }
      if (phase === 'pick' && room === 1) return 'Who has more room? Count the empty squares each side can reach first. Say your guess, then tap Show me.';
      if (phase === 'pick' && room === 2) {
        const sp = E.space(ctx.state), t = ctx.state.turn, ps = ctx.players;
        return ps[t].name + ' reaches ' + sp[t] + ' squares first. ' + ps[1 - t].name + ' reaches ' + sp[1 - t] + ' first. A guess, not the score.';
      }
      if (phase === 'dest') return 'Tap ' + (ctx.show && ctx.show() ? 'a dotted square' : 'a square') + ' to move there. Or tap another amazon.';
      if (phase === 'arrow') return 'Now tap ' + (ctx.show && ctx.show() ? 'a ringed square' : 'a square') + ' to shoot your arrow there. It burns that square.';
      return null;
    }
    // The end of the game on the board: the boxed-in amazons light up after the last arrow lands, with a soft burst
    // in the winner's colour.
    function winFx(res) {
      const st = ctx.state, fx0 = lastFx;
      Promise.resolve(fx0).then(() => {
        if (!TD.fx || ctx.state !== st || !svg.isConnected) return;
        const w = res.winner;
        const stuck = [];
        if (w != null) for (let i = 0; i < st.b.length; i++) if (st.b[i] === 2 - w && els[i]) stuck.push(els[i]);
        if (stuck.length) TD.fx.glowLine(stuck, '#f2b632', { sound: 'chime' });
        if (w != null && st.last && els[st.last.arrow]) TD.fx.burst(els[st.last.arrow], ctx.players[w].color, { n: 12, spread: 60 });
      });
    }
    return { el: svg, render, status, winFx, cancel, canBack: () => phase === 'arrow', at: () => ({ phase, sel, to }),
      reset() { phase = 'pick'; sel = -1; to = -1; msg = null; anim = null; } };
  }

  let size = TD.store.get('amazons:size', 8);
  const G = {
    id: ID, min: 2, max: 2,
    extra() {
      const seg = TD.h('div', { class: 'seg' });
      const draw = () => {
        TD.clear(seg);
        [[8, 'Quick 8×8, 2 amazons'], [10, 'Full 10×10, 4 amazons']].forEach(([v, label]) =>
          seg.appendChild(TD.h('button', { class: 'seg-btn' + (size === v ? ' on' : ''), onclick: () => { size = v; TD.store.set('amazons:size', v); draw(); } }, label)));
      };
      draw();
      return TD.h('div', null, TD.h('h3', null, 'Board'), seg);
    },
    init: (np, top) => E.init(size, top),
    key: null,
    result: E.result,
    status(st) {
      if (E.space(st, true)) return 'The board has split into rooms. Who will run out of squares first? Tap one of your amazons.';
      return 'Tap one of your amazons.';
    },
    savedLine(st, players) {
      const arrows = st.b.filter((v) => v === ARROW).length;
      return st.n + '×' + st.n + ' board, ' + arrows + (arrows === 1 ? ' arrow' : ' arrows') + ' shot. ' + players[st.turn].name + '’s turn.';
    },
    board: makeBoard,
    face: true,
    // The guided turn: pick an amazon, move it like a queen, shoot an arrow, then the goal. The move and the arrow are
    // picked so that the bubble (below its target if it fits, else above) never covers the amazon it talks about,
    // and the arrow lands next to the other player's amazon, not next to her own.
    guide(ctx, board) {
      const st = ctx.state, n = st.n, me = st.turn + 1, P = ctx.players, opp = P[1 - st.turn].name;
      const cell = (i) => () => document.querySelector('.game-amazons [data-cell="' + i + '"]');
      const box = (i) => { const e = cell(i)(); return e ? e.getBoundingClientRect() : null; };
      // where TD.guide will put its bubble for a target box (same order: below, above, beside)
      const W = innerWidth, H = innerHeight, bw = Math.min(420, W - 32), bh = W < 520 ? 215 : 175;
      const bubbleAt = (r) => {
        const left = Math.max(8, Math.min((r.left + r.right) / 2 - bw / 2, W - 8 - bw));
        if (r.bottom + 18 + bh <= H - 8) return { left, right: left + bw, top: r.bottom + 18, bottom: r.bottom + 18 + bh };
        if (r.top - 18 - bh >= 8) return { left, right: left + bw, top: r.top - 18 - bh, bottom: r.top - 18 };
        return null;
      };
      const hits = (a, r) => !!(a && r && a.left < r.right && r.left < a.right && a.top < r.bottom && r.top < a.bottom);
      const king = (a, b) => Math.max(Math.abs(Math.floor(a / n) - Math.floor(b / n)), Math.abs(a % n - b % n));
      const oppAt = [], mine = [];
      for (let i = 0; i < n * n; i++) {
        if (st.b[i] === 3 - me) oppAt.push(i);
        if (st.b[i] === me && E.canMove(st.b, n, i)) mine.push(i);
      }
      const mid = (n - 1) / 2;
      let best = null;
      for (const from of mine) for (const to of E.reach(st.b, n, from)) {
        const w = E.moved(st.b, from, to);
        const rf = box(from), rt = box(to);
        const b2 = rt && bubbleAt(rt);
        const ok2 = !hits(b2, rf);
        for (const arrow of E.reach(w, n, to)) {
          if (arrow === from) continue;
          const ra = box(arrow), b3 = ra && bubbleAt(ra);
          const ok3 = !hits(b3, rt) && !hits(b3, rf);
          const nearOpp = Math.min(...oppAt.map((o) => king(arrow, o)));
          const nearOwn = w.some((v, i) => v === me && king(arrow, i) === 1);
          const centre = Math.abs(Math.floor(to / n) - mid) + Math.abs(to % n - mid);
          const score = (ok2 ? 1000 : 0) + (ok3 ? 1000 : 0) + (nearOpp === 1 ? 300 : 0) + (nearOwn ? 0 : 150) - centre * 10 - nearOpp;
          if (!best || score > best.score) best = { score, from, to, arrow, nearOpp };
        }
      }
      const { from, to, arrow, nearOpp } = best;
      const at = () => (board && board.at ? board.at() : {});
      return [
        { target: cell(from), until: () => at().phase === 'dest' && at().sel === from, text: P[st.turn].name + ' goes first. Tap this amazon.' },
        // avoid: TD.guide keeps the bubble off the squares the step talks about (its own placement, not the guess above)
        { target: cell(to), avoid: [cell(from)], until: () => at().phase === 'arrow' && at().to === to, text: 'Amazons move like a chess queen: straight or on a slant, as far as you like. Tap the glowing square.' },
        { target: cell(arrow), avoid: [cell(from), cell(to)], until: () => ctx.state.b[arrow] === ARROW,
          text: nearOpp === 1 ? 'Now shoot an arrow from there, next to ' + opp + '’s amazon. It burns that square and takes space from ' + opp + '. Tap the glowing square.'
            : 'Now shoot an arrow from there. It flies the same way and burns the square it lands on. Tap the glowing square.' },
        // The last step points at the burnt square it talks about (a board-sized target left the bubble over the board
        // in landscape), keeps clear of the amazons of the player it hands over to and, face to face, faces them.
        { target: cell(arrow), next: true, avoid: [cell(to)].concat(oppAt.map(cell)), facing: ctx.farName && ctx.farName === opp ? 'far' : undefined,
          text: 'Burnt squares block everyone. The last player who can still move wins. Your go, ' + opp + '.' },
      ];
    },
  };

  TD.register({
    id: ID,
    title: 'Amazons',
    icon: '🏹',
    kind: 'board',
    players: '2',
    time: '15–30 min',
    blurb: 'Move a queen, then shoot an arrow to burn a square. The last player who can move wins.',
    skills: ['strategy', 'observation'],
    coach: [
      'Which of your amazons has the least space? Can you get it out before it is trapped?',
      'Which of their amazons could you box in with one arrow?',
      'Where would you shoot your arrow if you were the other player?',
      'Is the board splitting into rooms yet? Count the empty squares in each room.',
      'Before you move: where will this amazon shoot from its new square?',
      'Is there a move that gives you more space and takes space from them?',
    ],
    debrief: [
      'When did the board start to split into rooms? Who had the bigger rooms?',
      'Which arrow did the most damage? Why?',
      'Did an amazon get trapped near an edge or a corner? How could it have escaped?',
      'Did your guess about who had more room match the count? When did it stop matching?',
    ],
    rules: RULES,
    engine: E,
    mount(root) {
      injectCss(ID, 1);
      return shell(root, G);
    },
  });
})();
