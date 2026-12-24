// games/halma.js — Star Halma (the six-pointed star jumping race), 2–3 players, pass-the-iPad.
// Holes use cube coordinates (x, y, z) with x + y + z = 0; we store (x, z). The star is the union of two big
// triangles: T1 = {x, y, z <= 4} (points up) and T2 = {x, y, z >= -4} (points down): 91 + 91 - 61 = 121 holes.
// The six star points are the holes where one coordinate is beyond 4: 'z-' is the top point, 'z+' the bottom, etc.
// Board values: 0 empty, p+1 = a peg of player p. The rules engine (E) has no DOM, so it can be tested in Node.
(function () {
  'use strict';
  const ID = 'halma';
  const DIR6 = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]; // (dx, dz)

  const CELLS = [];
  for (let z = -8; z <= 8; z++) for (let x = -8; x <= 8; x++) {
    const y = -x - z;
    if ((x <= 4 && y <= 4 && z <= 4) || (x >= -4 && y >= -4 && z >= -4)) CELLS.push({ x, y, z });
  }
  const IDX = new Map(CELLS.map((c, i) => [c.x + ',' + c.z, i]));
  const at = (x, z) => { const i = IDX.get(x + ',' + z); return i == null ? -1 : i; };
  const NB = CELLS.map((c) => DIR6.map(([dx, dz]) => at(c.x + dx, c.z + dz)));
  const coord = (c, a) => c[a[0]];
  const inTip = (c, t) => (t[1] === '+' ? coord(c, t) > 4 : coord(c, t) < -4);
  const TIP = {};
  ['z+', 'z-', 'x+', 'x-', 'y+', 'y-'].forEach((t) => { TIP[t] = CELLS.map((c, i) => (inTip(c, t) ? i : -1)).filter((i) => i >= 0); });
  // Quick game: 6 pegs each, in the back three rows of a point (1 + 2 + 3 holes, the ones furthest out).
  const TIP6 = {};
  Object.keys(TIP).forEach((t) => { TIP6[t] = TIP[t].filter((i) => Math.abs(coord(CELLS[i], t)) >= 6); });
  const tipHoles = (t, n) => (n === 6 ? TIP6[t] : TIP[t]);
  const SEATS = {
    2: { home: ['z+', 'z-'], target: ['z-', 'z+'] },
    3: { home: ['z+', 'x+', 'y+'], target: ['z-', 'x-', 'y-'] },
  };

  // ---------- rules engine ----------
  const E = {
    CELLS, NB, TIP, TIP6, SEATS,
    // n = pegs each: 10 (the full game) or 6 (the quick game).
    init(P, n) {
      n = n === 6 ? 6 : 10;
      const b = Array(CELLS.length).fill(0);
      SEATS[P].home.forEach((t, p) => tipHoles(t, n).forEach((i) => { b[i] = p + 1; }));
      return { P, n, b, turn: 0, mover: -1, last: null, passed: [] };
    },
    target(P, p, n) { return tipHoles(SEATS[P].target[p], n); },
    // All holes reachable by a chain of hops from `from`. b must already have the hopping peg lifted off.
    // Returns Map(dest -> previous hole), so a path can be rebuilt. `visited` holes can't be landed on again.
    jumps(b, from, visited) {
      const prev = new Map(), seen = new Set(visited || []), q = [from];
      seen.add(from);
      while (q.length) {
        const j = q.shift();
        for (let d = 0; d < 6; d++) {
          const m = NB[j][d];
          if (m < 0 || !b[m]) continue;
          const t = NB[m][d];
          if (t < 0 || b[t] || seen.has(t)) continue;
          seen.add(t); prev.set(t, j); q.push(t);
        }
      }
      return prev;
    },
    pathTo(prev, from, to) {
      const path = [to];
      let k = to;
      while (k !== from) { k = prev.get(k); path.unshift(k); }
      return path;
    },
    steps(b, i) { return NB[i].filter((k) => k >= 0 && !b[k]); },
    // Holes one hop away from i (over a peg into the empty hole behind it), skipping holes in `visited`.
    hops1(b, i, visited) {
      const out = [];
      for (let d = 0; d < 6; d++) {
        const m = NB[i][d];
        if (m < 0 || !b[m]) continue;
        const t = NB[m][d];
        if (t >= 0 && !b[t] && !(visited && visited.includes(t))) out.push(t);
      }
      return out;
    },
    movesFrom(b, i) {
      const out = E.steps(b, i).map((k) => ({ from: i, to: k, path: [i, k] }));
      const w = b.slice(); w[i] = 0;
      const prev = E.jumps(w, i);
      for (const k of prev.keys()) out.push({ from: i, to: k, path: E.pathTo(prev, i, k) });
      return out;
    },
    legal(st) {
      const out = [];
      for (let i = 0; i < st.b.length; i++) if (st.b[i] === st.turn + 1) out.push(...E.movesFrom(st.b, i));
      return out;
    },
    hasMove(b, p) {
      for (let i = 0; i < b.length; i++) {
        if (b[i] !== p + 1) continue;
        for (let d = 0; d < 6; d++) {
          const m = NB[i][d];
          if (m < 0) continue;
          if (!b[m]) return true;
          const t = NB[m][d];
          if (t >= 0 && !b[t]) return true;
        }
      }
      return false;
    },
    home(b, P, p, n) { return E.target(P, p, n).filter((i) => b[i] === p + 1).length; },
    // Win: every hole of your target point is filled (anyone's pegs count) and at least one is yours.
    won(b, P, p, n) {
      const t = E.target(P, p, n);
      return t.every((i) => b[i]) && t.some((i) => b[i] === p + 1);
    },
    apply(st, m) {
      const b = st.b.slice();
      b[m.to] = b[m.from]; b[m.from] = 0;
      const P = st.P, passed = [];
      let nt = st.turn;
      for (let k = 1; k <= P; k++) {
        const c = (st.turn + k) % P;
        if (k === P || E.hasMove(b, c)) { nt = c; break; }
        passed.push(c);
      }
      return { P, n: st.n, b, turn: nt, mover: st.turn, last: { path: m.path }, passed };
    },
    result(st) {
      if (st.mover < 0) return null;
      for (let k = 0; k < st.P; k++) {
        const p = (st.mover + k) % st.P;
        if (E.won(st.b, st.P, p, st.n)) {
          const others = E.target(st.P, p, st.n).filter((i) => st.b[i] !== p + 1).length;
          return { winner: p, why: 'Every hole in the target point is full' + (others ? ' (' + others + ' of them by other pegs, which count too).' : '.') };
        }
      }
      if (!E.hasMove(st.b, st.turn)) return { draw: true, why: 'Nobody can move, so the game is a draw.' };
      return null;
    },
    key(st) { return st.b.join('') + st.turn; },
  };

  // ---------- geometry ----------
  const R3 = Math.sqrt(3) / 2;
  const pix = (c, D) => [D * (c.x + c.z / 2), D * R3 * c.z];
  const cubePix = (x, z, D) => [D * (x + z / 2), D * R3 * z];
  const TRI = [[[4, -8], [4, 4], [-8, 4]], [[-4, 8], [-4, -4], [8, -4]]]; // (x, z) corners of T1 and T2
  const grow = (pts, k) => pts.map(([x, y]) => [x * k, y * k]);
  // The three corner holes of a star point, pushed outwards from its middle by `out`.
  function tipTriangle(t, D, out, holes) {
    const pts = (holes || TIP[t]).map((i) => pix(CELLS[i], D));
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const far = pts.map((p) => [p, Math.hypot(p[0] - cx, p[1] - cy)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return far.map(([[x, y], d]) => [x + (x - cx) / d * out, y + (y - cy) / d * out]);
  }
  const ptsAttr = (pts) => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');

  // ---------- rules manual diagrams ----------
  const COL = ['#e4572e', '#2a9d8f', '#7b5ea7'];
  function patchSvg(cells, D, pegs, extra, caption, pad) {
    pad = pad || D * 0.8;
    const ps = cells.map((c) => cubePix(c[0], c[1], D));
    const minX = Math.min(...ps.map((p) => p[0])) - pad, maxX = Math.max(...ps.map((p) => p[0])) + pad;
    const minY = Math.min(...ps.map((p) => p[1])) - pad, maxY = Math.max(...ps.map((p) => p[1])) + pad;
    const W = maxX - minX, H = maxY - minY;
    let s = `<svg class="rd-${ID}" viewBox="${minX.toFixed(1)} ${minY.toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}" width="${Math.round(W)}" role="img" aria-label="${caption}">`;
    s += extra.back || `<rect x="${minX}" y="${minY}" width="${W}" height="${H}" rx="${D * 0.5}" fill="#c48a52"/>`;
    s += extra.under || '';
    const r = D * 0.28;
    ps.forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#5c3719"/>`; });
    for (const [x0, z0, p] of pegs) {
      const [x, y] = cubePix(x0, z0, D), pr = D * 0.36;
      s += `<ellipse cx="${x + pr * 0.1}" cy="${y + pr * 0.18}" rx="${pr}" ry="${pr * 0.9}" fill="#000" fill-opacity=".25"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${pr}" fill="${COL[p]}" stroke="#00000055" stroke-width="${D * 0.04}"/>`;
      s += `<ellipse cx="${x - pr * 0.3}" cy="${y - pr * 0.38}" rx="${pr * 0.32}" ry="${pr * 0.18}" fill="#fff" fill-opacity=".5"/>`;
    }
    s += extra.top || '';
    return s + `</svg><p class="rd-${ID}-cap">${caption}</p>`;
  }
  // Diagram 1: a chain of three hops on a patch of the board.
  const patch = [];
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.abs(x + z) <= 3) patch.push([x, z]);
  const hopPath = [[0, 2], [0, 0], [0, -2], [2, -2]].map(([x, z]) => cubePix(x, z, 40));
  const DIAG1 = patchSvg(patch, 40, [[2, -2, 0], [0, 1, 1], [0, -1, 0], [1, -2, 1], [-2, 1, 1], [2, 0, 0]], {
    top: `<circle cx="${hopPath[0][0]}" cy="${hopPath[0][1]}" r="15" fill="none" stroke="#e4572e" stroke-width="3" stroke-dasharray="4 4"/>` +
      `<polyline points="${ptsAttr(hopPath)}" fill="none" stroke="#23303a" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round" stroke-linejoin="round"/>` +
      hopPath.slice(1).map(([x, y], k) => `<circle cx="${x + 15}" cy="${y - 15}" r="10" fill="#23303a"/><text x="${x + 15}" y="${y - 10.5}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${k + 1}</text>`).join(''),
  }, 'One turn with three hops. The orange peg started in the dashed hole at the bottom. Hop 1 goes over a green peg, hop 2 over an orange peg, hop 3 over another green peg. Nothing is captured. It could have stopped after any hop.');
  // Diagram 2: the whole star, two players at the start.
  const D2 = 15;
  const tri2 = TRI.map((t) => grow(t.map(([x, z]) => cubePix(x, z, D2)), 1.11));
  const tipTint = (t, col) => `<polygon points="${ptsAttr(tipTriangle(t, D2, D2 * 1.1))}" fill="${col}" fill-opacity=".55" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>`;
  const DIAG2 = patchSvg(CELLS.map((c) => [c.x, c.z]), D2,
    TIP['z+'].map((i) => [CELLS[i].x, CELLS[i].z, 0]).concat(TIP['z-'].map((i) => [CELLS[i].x, CELLS[i].z, 1])), {
      back: tri2.map((t) => `<polygon points="${ptsAttr(t)}" fill="#c48a52" stroke="#c48a52" stroke-width="${D2 * 0.8}" stroke-linejoin="round"/>`).join(''),
      under: tipTint('z-', COL[0]) + tipTint('z+', COL[1]),
      top: `<path d="M ${-7.3 * D2} ${4 * D2} Q ${-9.2 * D2} 0 ${-7.3 * D2} ${-4 * D2}" fill="none" stroke="#e4572e" stroke-width="3"/><polygon points="${-7.3 * D2},${-4 * D2 - 8} ${-7.3 * D2 - 7},${-4 * D2 + 5} ${-7.3 * D2 + 6},${-4 * D2 + 4}" fill="#e4572e"/>`,
    }, 'Two players at the start. Orange starts in the bottom point and races to the top point, which is shaded orange. Green races the other way.', D2 * 2.4);
  // Diagram 3: a target point with 9 orange pegs and 1 green peg: orange has won.
  const tipCells = TIP['z-'].map((i) => [CELLS[i].x, CELLS[i].z]);
  const DIAG3 = patchSvg(tipCells, 40, tipCells.map(([x, z], k) => [x, z, k === 6 ? 1 : 0]), {
    under: `<polygon points="${ptsAttr(tipTriangle('z-', 40, 26))}" fill="#e4572e" fill-opacity=".25" stroke="#e4572e" stroke-width="3" stroke-linejoin="round"/>`,
  }, 'Orange\'s target point is full: 9 orange pegs and 1 green peg that never left. Every hole is filled and some are orange, so orange wins.', 34);

  const RULES = `
    <p>A race across a star, for 2 or 3 players. Sit where everyone can see the board.</p>
    <h3>Goal</h3>
    <p class="goal">Be first to move all your pegs into the star point across from you.</p>
    <h3>Setup</h3>
    <p>Your pegs start in one point of the star. Your target is the point straight across. It is shaded in your colour.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap one of your pegs.</li>
      <li><b>Step:</b> tap an empty hole next to it. Your turn is over.</li>
      <li><b>Or hop:</b> jump over a peg next to you, into the empty hole behind it. Any colour peg works.</li>
      <li>After a hop, you may hop again and again. Each hop is a straight line.</li>
      <li>Stop when you like. Tap <b>End turn</b>, or tap your peg.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Fill every hole in your target point. The first to do it wins.</p>
    ${DIAG2}
    <h3>A tiny example</h3>
    ${DIAG1}
    ${DIAG3}
    <hr>
    <h3>Good to know</h3>
    <ul>
      <li>Nothing is ever captured.</li>
      <li>You can't take a step after a hop.</li>
      <li>Someone's peg still sitting in your target counts for you. Nobody can block you by staying home.</li>
      <li>With Show moves on, dots show steps and rings show hops. Finding a long chain is your job.</li>
      <li>Quick game: pick <b>6 pegs</b> on the setup screen. You fill only the back three rows.</li>
      <li>3 players: you start in every other point. The points in between stay empty.</li>
      <li>Nobody can move, or the same board comes back three times? It is a draw.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Build ladders. Pegs in a line with gaps let your back pegs hop all the way up.</li>
      <li>Look at every peg before you move. Which one can go furthest?</li>
      <li>Don't leave one peg behind. Alone, it has nothing to hop over.</li>
      <li>Other players' pegs are ladders too.</li>
    </ul>
    <h3>Head start for the child</h3>
    <p>The adult may only hop over their own pegs, never the child's. Or the child may use Take back once per game. Agree before you start.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>"No going back": a peg may never end its turn further from its target.</li>
      <li>"Must hop": if you can hop, you have to. Is the game faster or slower?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Halma was invented in America in the 1880s, on a square board. The star version came from Germany a few years later. In English it is often called Chinese Checkers, but it does not come from China.</p>`;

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
  // Moves, hops, drags and the win are shown with TD.fx (td-fx.js), which shows end states at once when the
  // iPad asks for less motion.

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
${p} .lay.face .bsvg{width:min(calc(100vw - 32px),calc((100dvh - ${chrome + 170}px) * ${aspect}),860px)}
${p} .far .controls{margin-top:4px}
${p} .status.wait{color:var(--muted);font-weight:700}
/* Show moves off: a dragged piece shows no rings, only the square under it */
${p} .nohint .td-fx-mark:not(.hover){stroke:transparent}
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
 /* the side panel is 300 px: score cells stack, and two buttons fit on a row */
 ${p} .scorebar{flex-direction:column;gap:4px}
 ${p} .pscore{padding:3px 10px}
 ${p} .controls .btn{padding:6px 10px;font-size:.9rem}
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
    let liveBoard = null; // the board on screen, so leaving the game can finish its animation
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
        h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between you. The second player sits at the top. Their banner is turned to face them.' + (G.max > 2 ? ' (2 players only.)' : '')));
    };

    function setup() {
      TD.clear(root);
      const saved = TD.store.get(SAVE, null);
      if (saved && saved.state && saved.players) {
        root.appendChild(h('div', { class: 'setup card' },
          h('h2', null, 'Finish your last game?'),
          h('p', null, saved.players.map((p) => p.name).join(' vs ') + '. ' + (G.savedLine ? G.savedLine(saved.state, saved.players) : '')),
          h('button', { class: 'btn primary big', onclick: () => play(saved.players, saved.state, saved.hist || [], false, saved.face) }, 'Continue'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); fresh(); } }, 'New game')));
      } else fresh();
    }
    function fresh() {
      TD.clear(root);
      const extra = h('div', null, G.extra ? G.extra() : null, G.face ? faceBox() : null, guideBox());
      // a first game starts with the game's own player count (stored once the family picks one)
      if (G.defCount && TD.store.get('count:' + G.id, null) == null) TD.store.set('count:' + G.id, G.defCount);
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
      let result = null, announced = false, endT = 0; // announced: TD.gameOver shown once per game, even after undo
      const banner = TD.turnBanner();
      const statusEl = h('div', { class: 'status', 'aria-live': 'polite' });
      const bar = G.score ? TD.scorebar(players) : null;
      const extraCtl = h('span', { style: 'display:contents' });
      const undoBtn = twoTap('↶ Take back', 'Tap again to take back', undo);
      // Show moves for everyone, for one player, or for nobody
      const showBtn = h('button', { class: 'btn ghost tg', onclick: () => { showFor = aidOpts[(aidOpts.indexOf(showFor) + 1) % aidOpts.length]; TD.store.set(G.id + ':aid', showFor); paint(); } });
      // Show moves for one player only: on or off (face to face, where each player has their own buttons).
      const aidHas = (k) => showFor === 'all' || showFor === players[k].name;
      const aidBtn = (k) => h('button', { class: 'btn ghost tg', onclick: () => {
        const a = players.map((_, j) => aidHas(j));
        a[k] = !a[k];
        showFor = a[0] && a[1] ? 'all' : a[0] ? players[0].name : a[1] ? players[1].name : 'none';
        TD.store.set(G.id + ':aid', showFor); TD.sound('tap'); paint();
      } });
      // A phone is too small to share across a table: the far strip is hidden there, so one line serves both.
      const narrow = () => !!(window.matchMedia && matchMedia('(max-width: 520px)').matches);
      // Face to face: the player at the top gets a copy of the banner, their own line and their own buttons, turned
      // to face them. The player at the bottom gets their own Show moves button.
      const far = sitFace ? { bar: G.score ? TD.scorebar(players) : null, banner: TD.turnBanner(), status: h('div', { class: 'status' }), undo: twoTap('↶ Take back', 'Tap again to take back', undo), aid: aidBtn(1), extra: h('span', { style: 'display:contents' }) } : null;
      const nearAid = sitFace && !narrow() ? aidBtn(0) : null;
      const newBtn = twoTap('New game', 'Tap again: new game', () => { TD.store.del(SAVE); fresh(); });
      const overEl = h('div', { class: 'game-over hidden' },
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => play(players.slice(1).concat(players[0]), G.init(players.length), [], true, sitFace) }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); fresh(); } }, 'Change players')),
        h('p', { class: 'muted small mt' }, 'Play again lets the next player start.'));

      const ctx = {
        players,
        get state() { return cur.state; },
        prev: () => cur.hist[cur.hist.length - 1] || null,
        result: () => result,
        // true when player p sits at the top, face to face, so words on the board for them turn round
        flipFor: (p) => !!far && !narrow() && p === 1,
        extraFar: far ? far.extra : null,
        show: () => showFor === 'all' || (!!players[cur.state.turn] && showFor === players[cur.state.turn].name),
        over: () => !!result,
        extraCtl,
        paint: () => paint(),
        commit(next) {
          cur.hist.push(cur.state);
          cur.state = next;
          result = computeResult();
          save();
          paint();
          if (result && !announced) {
            announced = true;
            const n = cur.hist.length, r = result;
            // The win is seen on the board first (the board lights it up), then the end card.
            Promise.resolve(board.moving && board.moving()).then(() => {
              if (cur.hist.length !== n || !result) return; // taken back meanwhile
              if (board.win) board.win(r);
              endT = setTimeout(() => {
                if (cur.hist.length !== n || !result) return;
                const w = r.winner;
                const facts = G.facts ? G.facts(cur.hist.concat([cur.state]), players) : '';
                if (w != null) TD.gameOver({ title: players[w].name + ' wins!', sub: r.why + facts, color: players[w].color, winner: players[w], players });
                else TD.gameOver({ title: 'A draw', sub: r.why, color: '#6b7780', winner: null, players });
              }, r.winner != null ? 900 : 300);
              timers.push(endT);
            });
          }
        },
      };
      const board = G.board(ctx);
      liveBoard = board;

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
        if (board.settle) board.settle();
        clearTimeout(endT);
        cur.state = cur.hist.pop();
        result = computeResult();
        board.reset();
        save();
        TD.sound('slide');
        paint();
      }
      function paint() {
        const st = cur.state;
        let msg;
        if (result) {
          if (result.winner != null) banner.set(players[result.winner], players[result.winner].name + ' wins!');
          else banner.set(null, 'A draw');
          msg = result.why || '';
        } else {
          banner.set(players[st.turn]);
          msg = board.status() || G.status(st, players) || '';
          // a warning before a repeat ends the game
          if (G.key) {
            const k = G.key(st);
            if (cur.hist.some((s) => G.key(s) === k)) msg += ' This board has come up twice. Once more and it is a draw.';
          }
        }
        // Each player reads their own line: the mover gets the hints, the other player is asked to wait.
        const split = !!far && !narrow() && !result;
        const wait = split ? 'Wait for ' + players[st.turn].name + '\'s move.' : '';
        statusEl.textContent = split && st.turn === 1 ? wait : msg;
        statusEl.classList.toggle('wait', split && st.turn === 1);
        if (bar) bar.update(G.score(st, cur.hist[cur.hist.length - 1]), result ? -1 : st.turn);
        // after the end: Play again comes first; the in-play buttons step aside (Take back stays)
        [showBtn, nearAid, newBtn, far && far.aid].forEach((b) => { if (b) b.classList.toggle('hidden', !!result); });
        overEl.classList.toggle('hidden', !result);
        undoBtn.disabled = !cur.hist.length;
        showBtn.textContent = '💡 Show moves: ' + (showFor === 'all' ? 'everyone' : showFor === 'none' ? 'nobody' : showFor);
        showBtn.classList.toggle('on', showFor !== 'none');
        const ownLabel = (b, k) => { if (!b) return; b.textContent = '💡 Show moves: ' + (aidHas(k) ? 'on' : 'off'); b.classList.toggle('on', aidHas(k)); };
        ownLabel(nearAid, 0);
        board.render();
        if (far) {
          far.banner.textContent = banner.textContent; far.banner.style.cssText = banner.style.cssText;
          far.status.textContent = split && st.turn === 0 ? wait : msg;
          far.status.classList.toggle('wait', split && st.turn === 0);
          far.undo.disabled = !cur.hist.length;
          if (far.bar) far.bar.update(G.score(st, cur.hist[cur.hist.length - 1]), result ? -1 : st.turn);
          ownLabel(far.aid, 1);
        }
      }

      root.appendChild(h('div', { class: 'lay' + (far ? ' face' : '') },
        far ? h('div', { class: 'far' }, far.bar, far.banner, far.status, h('div', { class: 'row controls' }, far.extra, far.undo, far.aid)) : null,
        h('div', { class: 'top' }, bar, banner, statusEl),
        h('div', { class: 'bw' }, board.el),
        h('div', { class: 'bot' }, overEl, h('div', { class: 'row controls' }, extraCtl, undoBtn, nearAid || showBtn, newBtn))));
      result = computeResult();
      save();
      paint();
      if (isNew && !result && G.guide) offerGuide(() => G.guide(ctx, board));
    }

    setup();
    return () => { timers.forEach(clearTimeout); if (liveBoard && liveBoard.settle) liveBoard.settle(); endGuide(); };
  }

  // ---------- board UI ----------
  function makeBoard(ctx) {
    const D = 60, pre = 'hlm';
    const VB = [-7.05 * D, -7.95 * D, 14.1 * D, 15.9 * D];
    const svg = S('svg', { class: 'bsvg', viewBox: VB.join(' '), role: 'img', 'aria-label': 'Star Halma board' });
    const XY = CELLS.map((c) => pix(c, D));
    let sel = -1, chain = null, msg = null, anim = null, moving = null;
    const holeG = (i) => svg.querySelector(`.holeg[data-cell="${i}"]`);
    const pegAt = (i) => svg.querySelector(`.holeg[data-cell="${i}"] .pc`);
    // Finish whatever is moving now, so the next tap acts on the board as it is.
    const settle = () => { if (moving) TD.fx.skip(); };
    // Not allowed: the peg gives a small shake (just a sound with reduced motion); the reason is in the status line.
    const nope = (el) => { if (el && !TD.fx.still()) TD.fx.shake(el, { sound: 'nope' }); else TD.sound('nope'); };
    const endBtn = TD.h('button', { class: 'btn primary hidden', onclick: () => endChain() }, '✓ End turn');
    const startOver = () => { if (chain) { settle(); sel = chain.start; chain = null; msg = null; TD.sound('slide'); ctx.paint(); } };
    const overBtn = TD.h('button', { class: 'btn ghost hidden', onclick: startOver }, '↩ Start over');
    ctx.extraCtl.appendChild(endBtn);
    ctx.extraCtl.appendChild(overBtn);
    // face to face, the top player gets their own copies on their edge
    const endFar = TD.h('button', { class: 'btn primary hidden', onclick: () => endChain() }, '✓ End turn');
    const overFar = TD.h('button', { class: 'btn ghost hidden', onclick: startOver }, '↩ Start over');
    if (ctx.extraFar) { ctx.extraFar.appendChild(endFar); ctx.extraFar.appendChild(overFar); }

    svg.addEventListener('click', (e) => {
      if (ctx.over()) return;
      const p = svgPoint(svg, e);
      let best = -1, bd = D * 0.58;
      XY.forEach(([x, y], i) => { const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) tap(best);
    });

    const chainJumps = () => E.jumps(chain.wb, chain.at, chain.path);
    function endChain() {
      if (!chain) return;
      settle();
      const st = ctx.state, mv = { from: chain.start, to: chain.at, path: chain.path };
      chain = null; sel = -1;
      ctx.commit(E.apply(st, mv));
    }
    // dropped: the peg was dragged there, so it only settles in place
    function tap(i, dropped) {
      settle();
      const st = ctx.state, me = st.turn + 1;
      msg = null;
      if (chain) {
        if (i === chain.at) { endChain(); return; }
        const prev = chainJumps();
        if (prev.has(i)) {
          const seg = E.pathTo(prev, chain.at, i);
          chain.wb[chain.at] = 0; chain.wb[i] = me;
          chain.path = chain.path.concat(seg.slice(1));
          chain.at = i;
          anim = { path: seg, dropped };
          if (!chainJumps().size) { endChain(); return; }
          ctx.paint(); return;
        }
        msg = st.b[i] === me ? 'Finish this turn first: tap your hopping peg to stop.' : 'You can only hop from here, over a peg next to you. Or tap your peg to stop.';
        ctx.paint(); nope(pegAt(chain.at)); return;
      }
      if (st.b[i] === me) { sel = sel === i ? -1 : i; TD.sound('tap'); ctx.paint(); return; }
      if (sel >= 0) {
        if (E.steps(st.b, sel).includes(i)) {
          anim = { path: [sel, i], dropped };
          const mv = { from: sel, to: i, path: [sel, i] };
          sel = -1;
          ctx.commit(E.apply(st, mv));
          return;
        }
        const w = st.b.slice(); w[sel] = 0;
        const prev = E.jumps(w, sel);
        if (prev.has(i)) {
          const path = E.pathTo(prev, sel, i);
          w[i] = me;
          chain = { start: sel, at: i, path, wb: w };
          anim = { path, dropped };
          if (!chainJumps().size) { endChain(); return; }
          ctx.paint(); return;
        }
        msg = 'That hole can\'t be reached. Step to a hole next door, or hop over a peg.';
        ctx.paint(); nope(pegAt(sel)); return;
      }
      msg = 'Tap one of your own pegs first.';
      ctx.paint(); nope(pegAt(i));
    }

    function render() {
      const st = ctx.state, players = ctx.players, P = st.P;
      settle();
      TD.fx.undrag(svg);
      TD.clear(svg);
      const defs = boardDefs(svg, pre, players.map((p) => p.color));
      const clip = S('clipPath', { id: pre + '-clip' }, defs);
      TRI.forEach((t) => S('polygon', { points: ptsAttr(grow(t.map(([x, z]) => cubePix(x, z, D)), 1.105)) }, clip));
      // the wooden star: two rounded triangles with a darker rim
      const tris = TRI.map((t) => grow(t.map(([x, z]) => cubePix(x, z, D)), 1.105));
      tris.forEach((t) => S('polygon', { points: ptsAttr(t), fill: '#7a4520', stroke: '#7a4520', 'stroke-width': D * 0.75, 'stroke-linejoin': 'round' }, svg));
      tris.forEach((t) => S('polygon', { points: ptsAttr(t), fill: `url(#${pre}-wood)`, stroke: `url(#${pre}-wood)`, 'stroke-width': D * 0.5, 'stroke-linejoin': 'round' }, svg));
      grain(S('g', { 'clip-path': `url(#${pre}-clip)` }, svg), -7 * D, -7.6 * D, 14 * D, 15.2 * D, 20);
      // target points, shaded in the colour of the player who must reach them
      for (let p = 0; p < P; p++) {
        const col = players[p].color, active = !ctx.over() && p === st.turn;
        const pts = ptsAttr(tipTriangle(SEATS[P].target[p], D, D * 0.62, E.target(P, p, st.n)));
        // a pale wash first, so every colour reads true on the brown wood (teal no longer turns olive)
        S('polygon', { points: pts, fill: '#fff4dc', 'fill-opacity': 0.4, stroke: 'none' }, svg);
        S('polygon', { points: pts, fill: col, 'fill-opacity': active ? 0.5 : 0.32,
          stroke: col, 'stroke-width': active ? 7 : 4, 'stroke-opacity': 1, 'stroke-linejoin': 'round' }, svg);
      }
      // holes
      XY.forEach(([x, y]) => {
        S('circle', { cx: x, cy: y, r: D * 0.27, fill: `url(#${pre}-hole)` }, svg);
        S('circle', { cx: x, cy: y + 1.5, r: D * 0.27, fill: 'none', stroke: '#fff', 'stroke-opacity': 0.18, 'stroke-width': 2 }, svg);
      });
      const b = chain ? chain.wb : st.b;
      // last move path
      if (st.last && !chain) {
        const col = players[st.mover].color, pts = st.last.path.map((k) => XY[k]);
        S('circle', { cx: pts[0][0], cy: pts[0][1], r: D * 0.38, fill: 'none', stroke: col, 'stroke-width': 4, 'stroke-dasharray': '7 6' }, svg);
        S('polyline', { points: ptsAttr(pts), fill: 'none', stroke: col, 'stroke-opacity': 0.75, 'stroke-width': 7, 'stroke-dasharray': '2 12', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      }
      if (chain) {
        const pts = chain.path.map((k) => XY[k]);
        S('circle', { cx: pts[0][0], cy: pts[0][1], r: D * 0.38, fill: 'none', stroke: '#23303a', 'stroke-width': 4, 'stroke-dasharray': '7 6' }, svg);
        S('polyline', { points: ptsAttr(pts), fill: 'none', stroke: '#23303a', 'stroke-opacity': 0.7, 'stroke-width': 6, 'stroke-dasharray': '2 11', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      }
      // One group per hole: a clear circle and the peg in it. Taps (by position), the guided turn and drag all use it.
      XY.forEach(([x, y], i) => {
        const g = S('g', { class: 'holeg', 'data-cell': i, 'data-td-shape': 'circle' }, svg);
        S('circle', { cx: x, cy: y, r: D * 0.48, fill: 'transparent' }, g);
        if (b[i]) drawPiece(g, x, y, D * 0.36, b[i] - 1, pre, players[b[i] - 1].color).setAttribute('data-td-shape', 'circle');
      });
      // selection and reachable holes; marks on top never catch a tap (it goes to the hole under them)
      const top = S('g', { 'pointer-events': 'none' }, svg);
      const col = players[st.turn].color;
      const ring = (i) => {
        const [x, y] = XY[i];
        S('circle', { cx: x, cy: y, r: D * 0.47, fill: 'none', stroke: '#fff7d6', 'stroke-width': 6 }, top);
        S('circle', { cx: x, cy: y, r: D * 0.47, fill: 'none', stroke: '#23303a', 'stroke-width': 3, 'stroke-dasharray': '6 5' }, top);
      };
      const dot = (i, hop) => {
        const [x, y] = XY[i];
        S('circle', { cx: x, cy: y, r: D * 0.2, fill: col, 'fill-opacity': 0.9, stroke: '#fff', 'stroke-width': 3 }, top);
        if (hop) S('circle', { cx: x, cy: y, r: D * 0.4, fill: 'none', stroke: col, 'stroke-width': 4 }, top);
      };
      if (chain) {
        ring(chain.at);
        const hops = chain.path.length - 1;
        if (hops >= 2) {
          // "3 hops" floats above the peg (turned for the player at the top, face to face)
          const [x, y] = XY[chain.at], up = ctx.flipFor(st.turn) ? 1 : -1, ty = y + up * D * 0.78;
          const g = S('g', { transform: ctx.flipFor(st.turn) ? `rotate(180 ${x} ${ty})` : null }, top);
          S('rect', { x: x - D * 0.75, y: ty - D * 0.28, width: D * 1.5, height: D * 0.56, rx: D * 0.28, fill: '#23303a', 'fill-opacity': 0.88 }, g);
          S('text', { x, y: ty + D * 0.13, 'text-anchor': 'middle', 'font-size': D * 0.36, 'font-weight': 800, fill: '#fff' }, g).textContent = hops + ' hops';
        }
        // only the next hop: finding the long chain is her job
        if (ctx.show()) for (const k of E.hops1(chain.wb, chain.at, chain.path)) dot(k, true);
      } else if (sel >= 0) {
        ring(sel);
        if (ctx.show()) {
          E.steps(b, sel).forEach((k) => dot(k, false));
          const w = b.slice(); w[sel] = 0;
          for (const k of E.hops1(w, sel)) dot(k, true);
        }
      }
      // Drag a peg one step or one hop (a hop during a chain carries on the chain). Longer chains: tap hop by hop.
      svg.style.setProperty('--td-legal', col);
      svg.classList.toggle('nohint', !ctx.show());
      if (!ctx.over()) {
        const me = st.turn + 1;
        const drag = (i, to) => TD.fx.drag(holeG(i), {
          targets: () => to.map(holeG),
          onStart: settle,
          onDrop: (t) => { if (!chain) sel = i; tap(+t.dataset.cell, true); },
          onCancel: () => {
            msg = chain ? 'You can only hop from here, over a peg next to you. Or tap your peg to stop.'
              : to.length ? 'A peg steps to a hole next door, or hops over one peg.' : 'This peg is stuck. Try another one.';
            TD.sound('nope'); ctx.paint();
          },
        });
        if (chain) drag(chain.at, E.hops1(chain.wb, chain.at, chain.path));
        else b.forEach((v, i) => { if (v !== me) return; const w = b.slice(); w[i] = 0; drag(i, E.steps(b, i).concat(E.hops1(w, i))); });
      }
      // Show the move: a step slides, and each hop of a chain is its own small jump.
      if (anim && anim.path.length > 1) {
        const path = anim.path, end = path[path.length - 1], el = pegAt(end);
        if (el) {
          let p;
          if (anim.dropped) p = TD.fx.land(el, { sound: 'place' });
          else if (path.length === 2 && NB[path[0]].includes(end)) p = TD.fx.move(el, null, { from: TD.fx.where(holeG(path[0])), sound: 'slide', duration: 0.26 });
          else {
            const hops = path.length - 1, d = Math.max(0.16, Math.min(0.26, 0.9 / hops));
            const pt = (k) => TD.fx.where(holeG(k));
            const pts = path.map(pt);
            p = TD.fx.sequence(pts.slice(1).map((q, k) => () => TD.fx.arc(el, pts[k], q, { duration: d, height: 26, sound: 'wood-click' })));
          }
          const done = Promise.resolve(p).then(() => { if (moving === done) moving = null; });
          moving = done;
        }
      }
      anim = null;
      // each edge shows the chain buttons only to the player who is hopping
      const farMover = ctx.flipFor(st.turn);
      endBtn.classList.toggle('hidden', !chain || farMover);
      overBtn.classList.toggle('hidden', !chain || farMover);
      endFar.classList.toggle('hidden', !chain || !farMover);
      overFar.classList.toggle('hidden', !chain || !farMover);
      // the score cells say what the number counts
      const lay = svg.closest('.lay');
      if (lay) lay.style.setProperty('--hl-of', '" of ' + (st.n === 6 ? 6 : 10) + ' home"');
    }

    // The winner's pegs in the target point light up, then the end card.
    function win(r) {
      if (r.winner == null) return;
      const st = ctx.state;
      const els = E.target(st.P, r.winner, st.n).filter((i) => st.b[i] > 0).map(pegAt).filter(Boolean);
      // every peg lights within 0.7 s, so the whole point is lit when the end card comes
      TD.fx.glowLine(els, null, { total: 0.7, sound: 'chime' });
      if (els.length) TD.fx.burst(els[els.length - 1], ctx.players[r.winner].color);
    }

    function status() {
      if (msg) return msg;
      if (chain) {
        const n = chain.path.length - 1, so = n >= 2 ? n + ' hops so far. ' : '';
        return so + (ctx.show() ? 'Tap a ring to hop again, or tap your peg to stop here.' : 'Hop again, or tap your peg to stop here.');
      }
      if (sel >= 0) return ctx.show() ? 'Tap a dot to step, or a ring to hop. After a hop, look for the next one.' : 'Tap a hole next door, or hop over a peg.';
      return null;
    }
    return {
      el: svg, render, status, win, settle,
      moving: () => moving,
      reset() { settle(); sel = -1; chain = null; msg = null; anim = null; },
    };
  }

  const G = {
    id: ID, min: 2, max: 3,
    face: true, defCount: 2,
    init: (P) => E.init(P, TD.store.get(ID + ':pegs', 6)),
    extra() {
      const { h } = TD;
      const seg = h('div', { class: 'seg' });
      const note = h('p', { class: 'muted small mt' });
      const draw = () => {
        const n = TD.store.get(ID + ':pegs', 6);
        TD.clear(seg);
        [[6, '6 pegs (quick)'], [10, '10 pegs (full game)']].forEach(([k, label]) => seg.appendChild(h('button', {
          class: 'seg-btn' + (n === k ? ' on' : ''), onclick: () => { TD.store.set(ID + ':pegs', k); draw(); },
        }, label)));
        note.textContent = n === 6 ? 'Each player starts in the back three rows of their point. About 15 minutes with 2 players.'
          : 'The full game. About 25 minutes with 2 players, longer with 3.';
      };
      draw();
      return h('div', null, h('h3', null, 'Pegs each'), seg, note);
    },
    key: E.key,
    result: E.result,
    score: (st) => Array.from({ length: st.P }, (_, p) => E.home(st.b, st.P, p, st.n)),
    // For the end card: the longest chain of hops in the game (no record is kept across games).
    facts(states, players) {
      let best = 0, who = -1;
      for (const s of states) {
        if (!s.last || s.mover < 0) continue;
        const pth = s.last.path, step = pth.length === 2 && NB[pth[0]].includes(pth[1]);
        if (!step && pth.length - 1 > best) { best = pth.length - 1; who = s.mover; }
      }
      return best >= 2 ? ' Longest chain: ' + players[who].name + ', ' + best + ' hops.' : '';
    },
    status(st, players) {
      let s = '';
      if (st.passed && st.passed.length) s = st.passed.map((p) => players[p].name).join(' and ') + ' had no move and passed. ';
      return s + 'Tap one of your pegs, or drag it. Race them to the point shaded in your colour.';
    },
    savedLine(st, players) { return (st.n === 6 ? 'Quick game, 6 pegs each. ' : '') + players[st.turn].name + ' is next.'; },
    board: makeBoard,
    // The guided turn: one step, then hops and the goal.
    guide(ctx) {
      const st = ctx.state, me = st.turn + 1, P = ctx.players;
      const all = [];
      st.b.forEach((v, i) => { if (v === me) E.steps(st.b, i).forEach((k) => all.push([i, k])); });
      const [from, to] = all[Math.floor(all.length / 2)];
      const cell = (i) => () => document.querySelector('.game-halma [data-cell="' + i + '"]');
      return [
        { target: cell(from), facing: ctx.flipFor(st.turn) ? 'far' : undefined, text: P[st.turn].name + ' goes first. Tap this peg.' },
        { target: cell(to), facing: ctx.flipFor(st.turn) ? 'far' : undefined, text: 'A peg steps to a hole next door. Tap the glowing hole.' },
        // the last step hands over to the next player: face to face, it faces them
        { target: () => document.querySelector('.game-halma .bsvg'), next: true, facing: ctx.flipFor((st.turn + 1) % P.length) ? 'far' : undefined, text: 'A peg can also hop over one peg, any colour, into the hole behind. Hops can chain. Fill the point shaded in your colour to win. Your go, ' + P[(st.turn + 1) % P.length].name + '.' },
      ];
    },
  };

  TD.register({
    id: ID,
    title: 'Star Halma',
    icon: '✡️',
    kind: 'board',
    players: '2–3',
    time: '15–30 min',
    blurb: 'Race your pegs across the star. Hop over any peg, again and again, to fly across the board.',
    skills: ['strategy', 'observation'],
    coach: [
      'Look at every one of your pegs. Which one can travel furthest this turn?',
      'Can you build a ladder: pegs with gaps between them that your back pegs can hop along?',
      'Is one of your pegs being left behind? How will it get home?',
      'If you move this peg, which hops does it open up for the other player?',
      'Is there a long chain of hops hiding here? Follow it with your finger first.',
      'Which holes in your target are still empty? Which pegs are closest to them?',
    ],
    debrief: [
      'What was the longest chain of hops in the game? Who made it?',
      'Did you use the other player\'s pegs as ladders? Did they use yours?',
      'Which peg was the last to get home? Why was it slow?',
      'Would you start differently next time? Which pegs would you move first?',
    ],
    rules: RULES,
    engine: E,
    mount(root) {
      injectCss(ID, (14.1 / 15.9).toFixed(4), '.game-halma .bsvg{filter:drop-shadow(0 6px 8px rgba(60,35,10,.22))} .game-halma .pscore b::after{content:var(--hl-of,"");font-size:.8rem;font-weight:700;color:#5d6b75}', 350);
      return shell(root, G);
    },
  });
})();
