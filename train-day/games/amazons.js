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
    init(n) {
      const b = Array(n * n).fill(0);
      const put = (r, c, p) => { b[r * n + c] = p; };
      if (n === 10) {
        [[9, 3], [9, 6], [6, 0], [6, 9]].forEach(([r, c]) => put(r, c, 1));
        [[0, 3], [0, 6], [3, 0], [3, 9]].forEach(([r, c]) => put(r, c, 2));
      } else {
        [[7, 2], [7, 5]].forEach(([r, c]) => put(r, c, 1));
        [[0, 2], [0, 5]].forEach(([r, c]) => put(r, c, 2));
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
    // Squares only one side can reach first (a rough score, used for the "room" count).
    // With split: true, also says whether the board has split into rooms (no empty square both sides can reach).
    space(st, split) {
      const n = st.n, dist = [1, 2].map((p) => {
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
  };

  // ---------- rules manual diagrams ----------
  const COL = ['#e4572e', '#2a9d8f'];
  const C = 40, P = 10;
  const ctr = (v) => P + v * C + C / 2;
  function amazonSvg(x, y, p) {
    return `<ellipse cx="${x + 2}" cy="${y + 3}" rx="15" ry="14" fill="#000" fill-opacity=".25"/>` +
      `<circle cx="${x}" cy="${y}" r="15" fill="${COL[p]}" stroke="#00000055" stroke-width="2"/>` +
      `<path d="M${x - 8} ${y + 5} L${x - 9} ${y - 5} L${x - 4} ${y - 1} L${x} ${y - 8} L${x + 4} ${y - 1} L${x + 9} ${y - 5} L${x + 8} ${y + 5} Z" fill="#fff" fill-opacity=".92"/>`;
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
    'The orange amazon can move to any dotted square: straight or on a slant, as far as it likes, until something is in the way. It can’t jump over the burnt squares or the green amazon.');
  const DIAG2 = mini(5, [[1, 1, 0], [3, 3, 'x']], {
    under: `<rect x="${P + 3 * C + 3}" y="${P + 1 * C + 3}" width="${C - 6}" height="${C - 6}" rx="6" fill="none" stroke="#e4572e" stroke-width="3" stroke-dasharray="4 4"/>`,
    top: `<path d="M${ctr(3)} ${ctr(1)} L${ctr(1) + 14} ${ctr(1)}" stroke="#23303a" stroke-width="3" stroke-dasharray="3 5"/>` +
      `<path d="M${ctr(1) + 10} ${ctr(1) + 10} L${ctr(3) - 12} ${ctr(3) - 12}" stroke="#c0392b" stroke-width="3" stroke-dasharray="3 5"/>` },
    'A whole turn: (1) the amazon moves from the dashed square to its new square. (2) From there it shoots an arrow on a straight or slanted line. The arrow’s square is burnt for the rest of the game.');
  const DIAG3 = mini(4, [[0, 0, 1], [0, 1, 'x'], [1, 0, 'x'], [1, 1, 0], [2, 2, 'x']], {},
    'The green amazon in the corner is trapped: every square next to it is burnt or taken. If all of a player’s amazons are trapped like this on their turn, that player loses.');

  const RULES = `
    <h3>What you need</h3>
    <p>This iPad and 2 players. The board stays still; sit side by side or across the table.</p>
    <h3>Goal</h3>
    <p>Be the last player who can still make a move.</p>
    <h3>Setting up</h3>
    <p>Each player has 4 <b>amazons</b> (queen pieces). The first player starts at the bottom. On the 10 by 10 board, two amazons sit on the bottom row, the fourth square in from each corner, and two sit on the side edges, four rows up. The second player’s amazons are placed the same way at the top.</p>
    <p>The quick 8 by 8 board has 2 amazons each, on the back row, the third square in from each corner.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap one of your amazons.</li>
      <li>Tap a square to move it there. Amazons move like a chess queen: any number of squares in a straight line, across, up and down, or on a slant. They can’t pass through anything.</li>
      <li>Now shoot an arrow from the amazon’s new square. The arrow also flies like a queen. Tap the square where it lands.</li>
      <li>That square is <b>burnt</b> (blocked) for the rest of the game. Nobody can move onto it or through it.</li>
    </ol>
    <p>Changed your mind before shooting? Tap the amazon again, or tap “Move it back”.</p>
    <h3>How to win</h3>
    <p>If it is your turn and none of your amazons can move, you lose. There is no capturing and no draw: the board fills up until someone is stuck.</p>
    <h3>Example</h3>
    ${DIAG1}
    ${DIAG2}
    ${DIAG3}
    <h3>First-game tips</h3>
    <ul>
      <li>Keep your amazons in open space. An amazon near the edge or a corner can get trapped fast.</li>
      <li>Shoot arrows to close off spaces next to the other player’s amazons.</li>
      <li>Near the end, the board splits into rooms. Count the empty squares in each room. The player with more squares to walk into usually wins.</li>
      <li>Tap <b>📏 Who has more room?</b> when you want to check your thinking. First it asks you to guess. Tap again to see how many empty squares each side can reach first. It is a guess, not the score.</li>
      <li>When the board splits into rooms, the iPad tells you. From then on, nobody can get into the other side's rooms. Count carefully: one wasted square can decide the game.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>On the 10 by 10 board, the adult picks one of their amazons at the start and promises never to move it. It still blocks squares, but it can’t help. Say it out loud so everyone knows. Or the child may take back one move each game.</p>
    <h3>Where it comes from</h3>
    <p>Walter Zamkauskas from Argentina invented Amazons in 1988. Mathematicians like it because the end of the game splits into small rooms that can be counted, like little puzzles.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Shoot two arrows each turn on the quick board. Does the game end faster?</li>
      <li>Start with one burnt square in the middle of the board. Does it help the first or the second player?</li>
    </ul>`;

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
  // Gentle animations (Web Animations API; silently skipped where missing).
  function slide(el, pts, ms) { // pts: offsets [[dx,dy],...] ending at [0,0]
    try { if (el.animate) el.animate(pts.map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: ms, easing: 'ease-in-out' }); } catch (e) { /* ignore */ }
  }
  function popIn(el, ms, delay) {
    try {
      el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
      if (el.animate) el.animate([{ transform: 'scale(0.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: ms, delay: delay || 0, easing: 'ease-out', fill: 'backwards' });
    } catch (e) { /* ignore */ }
  }
  function fadeAway(el, ms) {
    try {
      el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
      if (!el.animate) { el.remove(); return; }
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
@media (orientation:landscape) and (min-width:900px){
 ${p} .lay{grid-template-columns:auto 300px;grid-template-rows:auto 1fr;grid-template-areas:"board top" "board bot";align-items:start;justify-items:stretch;gap:0 18px}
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
    const timers = [];

    function setup() {
      TD.clear(root);
      const saved = TD.store.get(SAVE, null);
      if (saved && saved.state && saved.players) {
        root.appendChild(h('div', { class: 'setup card' },
          h('h2', null, 'A game is waiting'),
          h('p', null, saved.players.map((p) => p.name).join(' vs ') + '. ' + (G.savedLine ? G.savedLine(saved.state, saved.players) : '')),
          h('button', { class: 'btn primary big', onclick: () => play(saved.players, saved.state, saved.hist || []) }, 'Continue'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); fresh(); } }, 'New game')));
      } else fresh();
    }
    function fresh() {
      TD.clear(root);
      TD.playerSetup(root, { id: G.id, min: G.min, max: G.max, extra: G.extra ? G.extra() : null },
        (ps) => play(ps, G.init(ps.length), []));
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

    function play(players, state0, hist0) {
      TD.clear(root);
      const cur = { state: state0, hist: hist0 };
      let result = null;
      const banner = TD.turnBanner();
      const statusEl = h('div', { class: 'status', 'aria-live': 'polite' });
      const bar = G.score ? TD.scorebar(players) : null;
      const extraCtl = h('span', { style: 'display:contents' });
      const undoBtn = twoTap('↶ Undo', 'Tap again to undo', undo);
      const showBtn = h('button', { class: 'btn ghost tg', onclick: () => { showMoves = !showMoves; TD.store.set(G.id + ':show', showMoves); paint(); } });
      const newBtn = twoTap('New game', 'Tap again: new game', () => { TD.store.del(SAVE); fresh(); });
      const overEl = h('div', { class: 'game-over hidden' },
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => play(players.slice(1).concat(players[0]), G.init(players.length), []) }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); fresh(); } }, 'Change players')),
        h('p', { class: 'muted small mt' }, 'Play again lets the next player start.'));

      const ctx = {
        players,
        get state() { return cur.state; },
        show: () => showMoves,
        over: () => !!result,
        extraCtl,
        paint: () => paint(),
        commit(next, sound) {
          cur.hist.push(cur.state);
          cur.state = next;
          result = computeResult();
          save();
          paint();
          if (result) {
            const w = result.winner;
            const t = setTimeout(() => {
              if (w != null) TD.gameOver({ title: players[w].name + ' wins!', sub: result.why, color: players[w].color });
              else TD.gameOver({ title: 'A draw', sub: result.why, color: '#6b7780' });
            }, 450);
            timers.push(t);
          } else TD.beep(sound || 'tick');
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
        else TD.store.set(SAVE, { players, state: cur.state, hist: cur.hist });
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
        newBtn.classList.toggle('hidden', !!result);
        showBtn.textContent = showMoves ? '👀 Show moves: on' : '👀 Show moves: off';
        showBtn.classList.toggle('on', showMoves);
        board.render();
      }

      root.appendChild(h('div', { class: 'lay' },
        h('div', { class: 'top' }, bar, banner, statusEl),
        h('div', { class: 'bw' }, board.el),
        h('div', { class: 'bot' }, h('div', { class: 'row controls' }, extraCtl, undoBtn, showBtn, newBtn), overEl)));
      result = computeResult();
      save();
      paint();
    }

    setup();
    return () => { timers.forEach(clearTimeout); };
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
    const roomBtn = TD.h('button', { class: 'btn ghost', onclick: () => { room = room === 1 ? 2 : room === 2 ? 0 : 1; TD.beep('tick'); ctx.paint(); } });
    ctx.extraCtl.appendChild(roomBtn);

    svg.addEventListener('click', (e) => {
      if (ctx.over()) return;
      const p = svgPoint(svg, e);
      const c = Math.floor((p.x - M) / CW), r = Math.floor((p.y - M) / CW);
      if (r < 0 || c < 0 || r >= n || c >= n) return;
      tap(r * n + c);
    });
    function cancel() { if (phase !== 'arrow') return; anim = { slide: [to, sel] }; phase = 'dest'; to = -1; msg = null; TD.beep('tick'); ctx.paint(); }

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
        msg = 'An arrow flies in a straight line or on a slant, and can’t pass anything. Pick a dotted square.';
        TD.beep('bad'); ctx.paint(); return;
      }
      if (b[i] === me) {
        if (sel === i) { sel = -1; phase = 'pick'; }
        else if (!E.canMove(b, n, i)) { msg = 'That amazon is boxed in. Pick another one.'; sel = -1; phase = 'pick'; TD.beep('bad'); }
        else { sel = i; phase = 'dest'; TD.beep('tick'); }
        ctx.paint(); return;
      }
      if (phase === 'dest') {
        if (E.reach(b, n, sel).includes(i)) { anim = { slide: [sel, i] }; to = i; phase = 'arrow'; TD.beep('tick'); ctx.paint(); return; }
        msg = 'Amazons move in straight lines or on a slant, and can’t pass anything. Pick a dotted square.';
        TD.beep('bad'); ctx.paint(); return;
      }
      msg = 'Tap one of your own amazons first.';
      ctx.paint();
    }

    function amazon(parent, x, y, p, color) {
      const g = drawPiece(parent, x, y, 38, p, pre, color);
      const s = 1.15;
      S('path', { d: `M${x - 17 * s} ${y + 11 * s} L${x - 20 * s} ${y - 10 * s} L${x - 9 * s} ${y - 1 * s} L${x} ${y - 17 * s} L${x + 9 * s} ${y - 1 * s} L${x + 20 * s} ${y - 10 * s} L${x + 17 * s} ${y + 11 * s} Z`,
        fill: '#fffaf0', 'fill-opacity': 0.95, stroke: mix(color, '#000000', 0.4), 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, g);
      [-20, 0, 20].forEach((dx, k) => S('circle', { cx: x + dx * s, cy: y + (k === 1 ? -17 : -10) * s, r: 3.5, fill: '#f2b632' }, g));
      return g;
    }
    function burnt(parent, i) {
      const [x, y] = xy(i), g = S('g', { class: 'pc' }, parent);
      S('rect', { x: x - CW / 2 + 5, y: y - CW / 2 + 5, width: CW - 10, height: CW - 10, rx: 12, fill: `url(#${pre}-burn)` }, g);
      S('path', { d: `M${x - 22} ${y + 22} L${x + 20} ${y - 20} M${x + 20} ${y - 20} l-16 2 M${x + 20} ${y - 20} l-2 16 M${x - 22} ${y + 22} l-2 -10 M${x - 22} ${y + 22} l10 2`,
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
      const els = {};
      for (let i = 0; i < b.length; i++) {
        if (b[i] === ARROW) els[i] = burnt(svg, i);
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
      if (phase === 'dest') {
        ring(sel);
        if (ctx.show()) for (const k of E.reach(b, n, sel)) { const [x, y] = xy(k); S('circle', { cx: x, cy: y, r: 15, fill: col, 'fill-opacity': 0.85, stroke: '#fff', 'stroke-width': 4 }, svg); }
      }
      if (phase === 'arrow') {
        ring(to);
        if (ctx.show()) for (const k of E.reach(b, n, to)) {
          const [x, y] = xy(k);
          S('path', { d: `M${x - 11} ${y - 11} L${x + 11} ${y + 11} M${x + 11} ${y - 11} L${x - 11} ${y + 11}`, stroke: '#3b2f2a', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-opacity': 0.75 }, svg);
        }
      }
      // animations
      if (anim && anim.slide) {
        const [a, z] = anim.slide;
        if (els[z]) { const [fx, fy] = xy(a), [tx, ty] = xy(z); slide(els[z], [[fx - tx, fy - ty], [0, 0]], 260); }
      }
      if (anim && anim.arrow) {
        const [a, z] = anim.arrow, [fx, fy] = xy(a), [tx, ty] = xy(z);
        const arrowTrail = S('line', { x1: fx, y1: fy, x2: tx, y2: ty, stroke: '#fff3c4', 'stroke-width': 6, 'stroke-linecap': 'round', class: 'pc' }, svg);
        fadeAway(arrowTrail, 450);
        if (els[z]) popIn(els[z], 320, 120);
      }
      anim = null;
      back.classList.toggle('hidden', phase !== 'arrow');
      roomBtn.classList.toggle('hidden', phase !== 'pick' || ctx.over());
      roomBtn.textContent = room === 0 ? '📏 Who has more room?' : room === 1 ? '📏 Show me the count' : '📏 Hide the count';
    }

    function status() {
      if (roomFor !== ctx.state) { room = 0; roomFor = ctx.state; }
      if (msg) return msg;
      if (phase === 'pick' && room === 1) return 'Who has more room? Count the empty squares each side can reach first. Say your guess, then tap Show me.';
      if (phase === 'pick' && room === 2) {
        const sp = E.space(ctx.state), t = ctx.state.turn, ps = ctx.players;
        return 'Room: ' + ps[t].name + ' ' + sp[t] + ', ' + ps[1 - t].name + ' ' + sp[1 - t] + ' squares they can reach first. A guess, not the score.';
      }
      if (phase === 'dest') return 'Tap a square to move to: straight or on a slant, as far as you like.';
      if (phase === 'arrow') return 'Now shoot an arrow from the new square. Tap where it lands.';
      return null;
    }
    return { el: svg, render, status, reset() { phase = 'pick'; sel = -1; to = -1; msg = null; anim = null; } };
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
    init: () => E.init(size),
    key: null,
    result: E.result,
    status(st) {
      if (E.space(st, true)) return 'The board has split into rooms. Nobody can get into the other side\'s rooms now. Who will run out of squares first?';
      return 'Tap one of your amazons.';
    },
    savedLine(st, players) { return st.n + '×' + st.n + ' board. ' + players[st.turn].name + ' is next.'; },
    board: makeBoard,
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
