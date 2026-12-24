// games/surakarta.js — Surakarta (Java), pass-the-iPad, 2 players.
// 6×6 points with eight corner loops. Step one point any way, or capture by travelling along a
// circuit line and around at least one loop. Engine (E) is pure and exposed as _engine for tests.
(function () {
  'use strict';
  const ID = 'surakarta';
  const N = 6, NP = 36, QUIET_END = 80, QUIET_WARN = 60;
  const at = (r, c) => r * N + c;
  const RC = (p) => [Math.floor(p / N), p % N];

  // A circuit is a closed path of 24 points. loop[i] = the step from point i-1 to point i goes round a loop.
  function circuit(segs) {
    const pts = [], loop = [];
    for (const [kind, k, dir] of segs) for (let i = 0; i < N; i++) {
      const idx = dir > 0 ? i : N - 1 - i;
      pts.push(kind === 'r' ? at(k, idx) : at(idx, k));
      loop.push(i === 0);
    }
    return { pts, loop };
  }
  const INNER = circuit([['r', 1, 1], ['c', 4, 1], ['r', 4, -1], ['c', 1, -1]]); // small loops
  const OUTER = circuit([['r', 2, 1], ['c', 3, 1], ['r', 3, -1], ['c', 2, -1]]); // big loops
  const CL = 24;
  const DIR8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

  // ---------- rules engine ----------
  const E = {
    init(first) {
      const b = Array(NP).fill('.');
      for (let c = 0; c < N; c++) { b[at(0, c)] = b[at(1, c)] = '1'; b[at(4, c)] = b[at(5, c)] = '0'; }
      return { b, turn: first ? 1 : 0, cnt: [12, 12], quiet: 0, last: null, passed: false, result: null };
    },
    capturesFrom(b, p) {
      const side = b[p], found = new Map();
      for (const C of [INNER, OUTER]) for (let i = 0; i < CL; i++) {
        if (C.pts[i] !== p) continue;
        for (const dir of [1, -1]) {
          let k = i, loops = 0;
          const path = [{ q: p }];
          for (let step = 0; step < CL; step++) {
            const j = (k + dir + CL) % CL;
            const isLoop = dir === 1 ? C.loop[j] : C.loop[k];
            if (isLoop) loops++;
            const q = C.pts[j];
            path.push({ q, loop: isLoop });
            if (q !== p && b[q] !== '.') { // the moving piece's own start square counts as empty
              if (b[q] !== side && loops > 0) {
                const prev = found.get(q);
                if (!prev || prev.path.length > path.length) found.set(q, { from: p, to: q, cap: true, path: path.slice() });
              }
              break;
            }
            k = j;
          }
        }
      }
      return Array.from(found.values());
    },
    moves(s, side) {
      side = side == null ? s.turn : side;
      const me = String(side), out = [];
      for (let p = 0; p < NP; p++) {
        if (s.b[p] !== me) continue;
        const [r, c] = RC(p);
        for (const [dr, dc] of DIR8) {
          const rr = r + dr, cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= N || cc >= N) continue;
          if (s.b[at(rr, cc)] === '.') out.push({ from: p, to: at(rr, cc) });
        }
        out.push(...E.capturesFrom(s.b, p));
      }
      return out;
    },
    byCount(n, why) {
      if (n.cnt[0] === n.cnt[1]) return { draw: true, why: why + ' Both players have ' + n.cnt[0] + ' pieces.' };
      const w = n.cnt[0] > n.cnt[1] ? 0 : 1;
      return { winner: w, count: true, why: why + ' ' + n.cnt[w] + ' pieces to ' + n.cnt[1 - w] + '.' };
    },
    apply(s, m) {
      const n = { ...s, b: s.b.slice(), cnt: s.cnt.slice(), passed: false, result: null };
      const side = s.turn, foe = 1 - side;
      const cap = s.b[m.to] === String(foe);
      n.b[m.to] = String(side); n.b[m.from] = '.';
      if (cap) { n.cnt[foe]--; n.quiet = 0; } else n.quiet++;
      n.last = { from: m.from, to: m.to, cap, path: m.path || null };
      n.turn = foe;
      if (n.cnt[foe] === 0) { n.result = { winner: side, why: 'Every piece of the other side was captured.' }; return n; }
      if (!E.moves(n).length) {
        n.turn = side; n.passed = true;
        if (!E.moves(n).length) { n.result = E.byCount(n, 'Nobody can move.'); return n; }
      }
      if (n.quiet >= QUIET_END) n.result = E.byCount(n, QUIET_END + ' moves with no capture, so the pieces are counted.');
      return n;
    },
    stop(s) { return { ...s, result: E.byCount(s, 'You agreed to stop and count.') }; },
    play(states, m) { return E.apply(states[states.length - 1], m); },
  };

  // ---------- geometry for drawing ----------
  const S = 60, P = 2 * S + 26, W = 5 * S + 2 * P;
  const X = (p) => P + (p % N) * S, Y = (p) => P + Math.floor(p / N) * S;
  const cornerOf = (a, b) => {
    const [ra, ca] = RC(a), [rb, cb] = RC(b);
    return [ra === 0 || ra === N - 1 ? ra : rb, ca === 0 || ca === N - 1 ? ca : cb];
  };
  // Points along the long (270°) arc from point a to point b round their corner.
  function arcPts(a, b, segs) {
    const [cr, cc] = cornerOf(a, b);
    const cx = P + cc * S, cy = P + cr * S;
    const ax = X(a) - cx, ay = Y(a) - cy, bx = X(b) - cx, by = Y(b) - cy;
    const r = Math.hypot(ax, ay), a0 = Math.atan2(ay, ax), a1 = Math.atan2(by, bx);
    let d = a1 - a0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d <= -Math.PI) d += 2 * Math.PI;
    const long = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI;
    const out = [];
    for (let k = 1; k <= segs; k++) { const t = a0 + (long * k) / segs; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
    return out;
  }
  // Path [{q},{q,loop}...] -> { pts: [[x,y]...], loopAt: [distance where each loop starts] }
  function pathGeom(path) {
    const pts = [[X(path[0].q), Y(path[0].q)]];
    for (let i = 1; i < path.length; i++) {
      if (path[i].loop) pts.push(...arcPts(path[i - 1].q, path[i].q, 36));
      else pts.push([X(path[i].q), Y(path[i].q)]);
    }
    return pts;
  }
  const polyD = (pts) => 'M' + pts.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join(' L');
  const LOOPS = []; // [kind 1|2, pts]
  for (const cr of [0, N - 1]) for (const cc of [0, N - 1]) for (const k of [1, 2]) {
    const a = at(cr === 0 ? k : cr - k, cc), b = at(cr, cc === 0 ? k : cc - k);
    LOOPS.push([k, [[X(a), Y(a)], ...arcPts(a, b, 40)]]);
  }

  // ---------- drawing ----------
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
  };
  const COL = ['#e4572e', '#2a9d8f'];
  const INK_IN = '#7b5ea7', INK_OUT = '#1f6f8b';
  function boardSVG(pre, c0, c1) {
    c0 = c0 || COL[0]; c1 = c1 || COL[1];
    const grad = (id, c) => `<radialGradient id="${pre}${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${shade(c, .55)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.38)}"/></radialGradient>`;
    let s = `<defs><linearGradient id="${pre}w" x1="0" y1="0" x2="1" y2="1">` +
      '<stop offset="0" stop-color="#efd5a0"/><stop offset=".45" stop-color="#ddb67b"/><stop offset=".7" stop-color="#e9c891"/><stop offset="1" stop-color="#d3a86b"/></linearGradient>' +
      grad('0', c0) + grad('1', c1) + '</defs>';
    s += `<rect x="6" y="14" width="${W - 12}" height="${W - 12}" rx="34" fill="#000" opacity=".18"/>`;
    s += `<rect x="4" y="4" width="${W - 8}" height="${W - 8}" rx="34" fill="#a8783f"/>`;
    s += `<rect x="12" y="12" width="${W - 24}" height="${W - 24}" rx="28" fill="url(#${pre}w)"/>`;
    for (let i = 0; i < 10; i++) {
      const y = 40 + i * 56 + (i % 3) * 6;
      s += `<path d="M18 ${y} C ${W * 0.3} ${y - 14}, ${W * 0.6} ${y + 16}, ${W - 18} ${y - 4}" stroke="#8a5a2b" stroke-opacity=".09" stroke-width="${2 + (i % 3)}" fill="none"/>`;
    }
    const line = (x1, y1, x2, y2, col, w) =>
      `<path d="M${x1} ${y1 + 2}L${x2} ${y2 + 2}" stroke="#fff4dc" stroke-opacity=".5" stroke-width="${w}" stroke-linecap="round" fill="none"/>` +
      `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
    const colFor = (i) => (i === 1 || i === 4 ? INK_IN : i === 2 || i === 3 ? INK_OUT : '#8a6a45');
    for (const [k, pts] of LOOPS) {
      s += `<path d="${polyD(pts.map(([x, y]) => [x, y + 2]))}" stroke="#fff4dc" stroke-opacity=".5" stroke-width="6" fill="none"/>`;
      s += `<path d="${polyD(pts)}" stroke="${k === 1 ? INK_IN : INK_OUT}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    }
    for (let i = 0; i < N; i++) {
      s += line(X(at(i, 0)), Y(at(i, 0)), X(at(i, 5)), Y(at(i, 5)), colFor(i), i === 0 || i === 5 ? 3 : 6);
      s += line(X(at(0, i)), Y(at(0, i)), X(at(5, i)), Y(at(5, i)), colFor(i), i === 0 || i === 5 ? 3 : 6);
    }
    for (let p = 0; p < NP; p++) s += `<circle cx="${X(p)}" cy="${Y(p)}" r="5" fill="#5a3d22"/>`;
    return s;
  }
  function pieceSVG(pre, side, x, y, extra) {
    return `<g ${extra || ''}><ellipse cx="${x}" cy="${y + 5}" rx="21" ry="19" fill="#000" opacity=".25"/>` +
      `<circle cx="${x}" cy="${y}" r="21" fill="url(#${pre}${side})" stroke="#fff" stroke-width="3"/>` +
      `<circle cx="${x - 6}" cy="${y - 7}" r="6" fill="#fff" opacity=".35"/></g>`;
  }
  const label = (x, y, t, color) => {
    const w = t.length * 12 + 14;
    return `<rect x="${x - w / 2}" y="${y - 19}" width="${w}" height="28" rx="9" fill="#fff" opacity=".93"/>` +
      `<text x="${x}" y="${y}" text-anchor="middle" font-size="20" font-weight="800" fill="${color}">${t}</text>`;
  };
  function diagram(pre, aria, pieces, marks, vb) {
    let s = boardSVG(pre);
    s += marks.under || '';
    for (const [side, r, c] of pieces) s += pieceSVG(pre, side, X(at(r, c)), Y(at(r, c)));
    s += marks.over || '';
    return `<svg class="rd-${ID}" viewBox="${vb || `0 0 ${W} ${W}`}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${aria}" style="max-width:${vb ? 400 : 360}px">${s}</svg>`;
  }
  const startPieces = [];
  for (let c = 0; c < N; c++) startPieces.push(['1', 0, c], ['1', 1, c], ['0', 4, c], ['0', 5, c]);
  const DIAG_SETUP = diagram('skd1', 'The starting board: 12 pieces for each player on the two rows nearest to them. Purple lines and small loops make one circuit; blue lines and big loops make the other.', startPieces, {});
  const DIAG_STEP = diagram('skd2', 'A piece can step to any of the 8 points around it, straight or slanted.', [['0', 3, 2]], {
    under: DIR8.map(([dr, dc]) => `<line x1="${X(at(3, 2))}" y1="${Y(at(3, 2))}" x2="${X(at(3 + dr, 2 + dc))}" y2="${Y(at(3 + dr, 2 + dc))}" stroke="#145c41" stroke-width="5" stroke-dasharray="3 7" stroke-linecap="round"/>`).join(''),
    over: DIR8.map(([dr, dc]) => `<circle cx="${X(at(3 + dr, 2 + dc))}" cy="${Y(at(3 + dr, 2 + dc))}" r="11" fill="#2a9d8f" stroke="#fff" stroke-width="3"/>`).join(''),
  }, `${P - S * 0.8} ${P + S * 1.2} ${S * 4.6} ${S * 3.6}`);
  const capPath = [{ q: at(2, 1) }, { q: at(2, 0) }, { q: at(0, 2), loop: true }, { q: at(1, 2), loop: false }];
  const DIAG_CAP = diagram('skd3', 'The orange piece slides left along the blue line, round the big top-left loop, and down onto the green piece, which is captured.',
    [['0', 2, 1], ['1', 1, 2], ['1', 0, 4], ['0', 4, 4]], {
      under: `<path d="${polyD(pathGeom(capPath))}" stroke="#e4572e" stroke-width="10" stroke-opacity=".85" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 14"/>`,
      over: `<circle cx="${X(at(1, 2))}" cy="${Y(at(1, 2))}" r="28" fill="none" stroke="#b3261e" stroke-width="5" stroke-dasharray="8 5"/>` +
        label(X(at(1, 2)) + 66, Y(at(1, 2)) + 44, 'captured', '#b3261e') + label(X(at(2, 1)) + 20, Y(at(2, 1)) + 48, 'start', '#8a2d0e'),
    }, `0 0 ${P + 4 * S} ${P + 3.2 * S}`);

  // ---------- styles ----------
  function injectCSS() {
    if (document.getElementById('css-' + ID)) return;
    const g = '.game-' + ID;
    const css = `
${g} .bg{display:grid;gap:10px;grid-template-columns:minmax(0,1fr);grid-template-areas:"info" "banner" "status" "board" "ctrl" "over";max-width:780px;margin:0 auto}
${g} .bg-info{grid-area:info;display:flex;gap:8px}
${g} .bg-pl{--pc:#888;flex:1;min-width:0;border:3px solid var(--pc);border-radius:14px;padding:6px 10px;background:#fff;opacity:.7;line-height:1.25;transition:opacity .2s,box-shadow .2s}
${g} .bg-pl.on{opacity:1;background:color-mix(in srgb,var(--pc) 12%,white);box-shadow:0 3px 0 var(--pc)}
${g} .bg-pl .nm{font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${g} .bg-pl .sub{font-size:.85rem;color:var(--muted);font-weight:700}
${g} .turn{grid-area:banner;margin:0;transition:background .25s}
${g} .bg-status{grid-area:status;text-align:center;font-weight:700;min-height:2.7em;line-height:1.35} /* two lines kept free so the board does not jump */
${g} .bg-status .warn{color:#b3261e}
${g} .bg-status .good{color:#145c41}
${g} .bg-board{grid-area:board;display:flex;justify-content:center}
${g} .bg-svg{width:min(100%,calc(100dvh - 350px),760px);height:auto;display:block;touch-action:manipulation}
${g} .bg-ctrl{grid-area:ctrl;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
${g} .bg-ctrl .btn{min-height:44px;padding:8px 14px}
${g} .bg-ctrl .btn.armed{background:#fff0ea;border-color:var(--coral);color:#8a2d0e;box-shadow:0 3px 0 var(--coral)}
${g} .bg-ctrl .btn.on{background:#e3f3ef;border-color:var(--leaf);color:#145c41;box-shadow:0 3px 0 var(--leaf)}
${g} .bg-over{grid-area:over}
/* Face to face: the far player's banner and status sit at the top edge, turned to face them */
/* Each player's own card sits on their side, next to their banner: the far one inside the turned block. One line each. */
${g} .bg.face{grid-template-areas:"far" "board" "info" "banner" "status" "ctrl" "over"}
${g} .bg-far{grid-area:far;display:flex;flex-direction:column;gap:6px;transform:rotate(180deg)}
${g} .bg-far .turn{margin:0}
${g} .bg.face .bg-pl{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:10px;padding:4px 10px}
${g} .bg.face .bg-svg{width:min(100%,calc(100dvh - 546px),760px)}
/* Game over: the next game comes first, under the board (or the banner, face to face), above the fold */
${g} .bg.done{grid-template-areas:"info" "banner" "status" "board" "over" "ctrl"}
${g} .bg.face.done{grid-template-areas:"far" "board" "info" "banner" "over" "status" "ctrl"}
${g} .bg-status .news{display:block}
${g} .bg-far .bg-ctrl{min-height:44px}
${g} .bg-status.wait{color:var(--muted);font-weight:700}
/* Show moves off: a dragged piece shows no rings, only the point under it */
${g} .nohint .td-fx-mark:not(.hover){stroke:transparent}
${g} .sk-pt{cursor:pointer}
${g} .gd-ask{display:flex;align-items:center;gap:10px;font-weight:700;min-height:44px;cursor:pointer;margin-top:10px}
${g} .gd-cb{width:24px;height:24px;accent-color:var(--leaf);flex:none}
${g} .bg-hit{cursor:pointer}
${g} .pc{transform-box:fill-box;transform-origin:center}
${g} .sel-ring{animation:sk-pulse 1.2s ease-in-out infinite}
${g} .can-cap{animation:sk-pulse 1.6s ease-in-out infinite}
@keyframes sk-pulse{0%,100%{opacity:1}50%{opacity:.4}}
@media (max-width:520px){ ${g} .bg-far{display:none} ${g} .bg.face{grid-template-areas:"far" "info" "board" "banner" "status" "ctrl" "over"} ${g} .bg.face.done{grid-template-areas:"far" "info" "board" "banner" "over" "status" "ctrl"} ${g} .bg.face .bg-pl{display:block} ${g} .bg-board{margin:0 -8px} ${g} .bg.face .bg-svg{width:min(100%,calc(100dvh - 350px),760px)} ${g} .bg{gap:7px} ${g} .bg-pl{padding:5px 8px} ${g} .bg-status{min-height:4.05em} } /* three lines on a phone, so the board does not jump */
@media (orientation:landscape) and (min-width:900px){
 ${g} .bg{max-width:none;grid-template-columns:auto minmax(260px,1fr);grid-template-areas:"board info" "board banner" "board status" "board ctrl" "board over" "board .";grid-template-rows:auto auto auto auto auto 1fr;align-items:start;column-gap:18px}
 ${g} .bg-info{flex-direction:column}
 ${g} .bg-svg, ${g} .bg.face .bg-svg{width:min(calc(100dvh - 130px),calc(min(100vw,980px) - 330px),720px)}
 ${g} .bg.face{grid-template-areas:"board far" "board info" "board banner" "board status" "board ctrl" "board over";grid-template-rows:auto auto auto auto auto 1fr}
 ${g} .bg.done{grid-template-areas:"board info" "board banner" "board over" "board status" "board ctrl" "board ."}
 ${g} .bg.face.done{grid-template-areas:"board far" "board info" "board banner" "board over" "board status" "board ctrl"}
 ${g} .bg-ctrl{gap:6px} ${g} .bg-ctrl .btn{padding:8px 10px;font-size:.92rem}
}`;
    document.head.appendChild(TD.h('style', { id: 'css-' + ID }, css));
  }

  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  TD.register({
    id: ID,
    title: 'Surakarta',
    icon: '🌀',
    kind: 'board',
    players: '2',
    time: '20 min',
    skills: ['strategy', 'observation'],
    blurb: 'A game from Java where pieces race round looping tracks to capture from the far side of the board.',
    coach: [
      'Follow each coloured line from your piece. Where does it go after the loop? Is there an enemy at the end?',
      'Which of your pieces could be captured next turn? Trace the lines from the enemy pieces.',
      'Is there a piece of yours blocking your own track? Could you step it out of the way?',
      'Which points are on both a purple line and a blue line? Pieces there can attack two ways.',
      'Pieces in the corners are on no track at all. Are they safe, or stuck?',
      'Can you step a piece so that it guards a track, blocking the enemy\'s path?',
    ],
    debrief: [
      'Which capture surprised someone the most? How did it travel?',
      'Were the corner pieces useful or useless?',
      'Did anyone block a track on purpose?',
      'Which coloured circuit was busier, purple or blue?',
    ],
    rules: `
      <p>Each player has 12 pieces. Pieces race round looping tracks to capture.</p>
      <h3>Goal</h3>
      <p class="goal">Capture all of the other player's pieces.</p>
      <h3>Setup</h3>
      <p>Your pieces start on the two rows nearest you. The purple lines and small loops make one track. The blue lines and big loops make another.</p>
      <h3>On your turn</h3>
      <ol>
        <li>Tap one of your pieces. Then tap where it goes.</li>
        <li><b>Step:</b> move one point to an empty point. Any of 8 ways, straight or slanted.</li>
        <li><b>Or capture:</b> slide along a purple or blue track. Go round at least one loop. Land on an enemy piece and take it.</li>
        <li>On a capture trip, every point on the way must be empty.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">Capture every enemy piece. Or stop and count: more pieces left wins.</p>
      ${DIAG_SETUP}
      <h3>A tiny example</h3>
      <p>A step goes to any of the 8 points around a piece.</p>
      ${DIAG_STEP}
      <p>Here the orange piece slides left on the blue track. It goes round the big top-left loop. Then it comes down onto the green piece. Green is captured!</p>
      ${DIAG_CAP}
      <hr>
      <h3>Good to know</h3>
      <ul>
        <li>Your piece's own starting point counts as empty on its trip.</li>
        <li>You may go round more than one loop. Capturing is never a must.</li>
        <li>Want to stop early? If you both agree, tap <b>Stop and count</b> twice. More pieces left wins.</li>
        <li>80 moves with no capture? The game stops and pieces are counted. Equal is a draw.</li>
        <li>With Show moves on, dots show steps. Rings show pieces you can capture, with the track drawn.</li>
        <li>Got a capture somewhere? The iPad asks if you can find it. Stuck? Tap <b>Show me</b>.</li>
      </ul>
      <h3>Tips</h3>
      <ul>
        <li>Before each move, trace the tracks from the enemy pieces. Is one of yours at the end?</li>
        <li>A piece on a track blocks it for both players. Use your pieces as walls.</li>
        <li>The four corner points are on no track. A piece there is safe, but it can't capture.</li>
        <li>Move your own pieces off a line to open it for a long capture.</li>
      </ul>
      <h3>Head start for the child</h3>
      <p>The adult never moves the two corner pieces of their back row. Those pieces are on no track, so the adult attacks with only 10. For more help, the child may use Take back whenever they like.</p>
      <p>Tap <b>Show moves</b> until it shows the child's name. The hints are then for the child only.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Captures must go round at least two loops. Is the game slower, or more clever?</li>
        <li>Play to "first to 6 captures". Is it more exciting?</li>
      </ul>
      <h3>Where it comes from</h3>
      <p>Surakarta is named after a city on the island of Java, in Indonesia. Nobody knows exactly how old it is. The board is easy to draw, so you can play on paper with coins too.</p>`,

    _engine: E,

    mount(root) {
      const { h } = TD;
      injectCSS();
      let hints = TD.store.get(ID + ':hints', true);
      // Show moves can be on for one player only: 'all', 'none' or a player's name. Older versions kept on/off.
      let hintsFor = TD.store.get(ID + ':aid', hints ? 'all' : 'none');
      let face = TD.store.get(ID + ':face', true);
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
        const run = () => TD.guide(steps(), { id: ID });
        if (guideAsk) { guideAsk = false; setTimeout(run, 300); } else guideCard = TD.offerGuide(ID, run);
      };
      const endGuide = () => { if (guideCard) guideCard.remove(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };
      let G = null; // { players, first, states, moves }
      let sel = -1, flash = '', busy = false, reveal = false; // reveal: "Show me" was tapped this turn
      let tl = null, endT = 0, capP = null; // the capture's trip round the loops (a GSAP timeline), the pending end card
      // A drag that ends (dropped or sent back) can be followed by a click on the redrawn piece; that click is ignored.
      let dragEnd = 0;
      // A phone is too small to share across a table: the far strip is hidden there, so one line serves both.
      const narrow = () => !!(window.matchMedia && matchMedia('(max-width: 520px)').matches);
      // Finish whatever is moving now (a tap or Take back during a trip), so nothing acts on a half-drawn board.
      const settle = () => { if (tl) tl.progress(1); if (capP) TD.fx.skip(); };
      const timers = [];
      let ui = null;

      const cur = () => G.states[G.states.length - 1];

      function save() { TD.store.set(ID + ':game', { v: 1, players: G.players, first: G.first, face: G.face, moves: G.moves }); }
      function replay(g) {
        const states = [E.init(g.first)], moves = [];
        for (const sm of g.moves || []) {
          const s = states[states.length - 1];
          if (s.result) break;
          if (sm.stop) { states.push(E.stop(s)); moves.push(sm); break; }
          const m = E.moves(s).find((x) => x.to === sm.to && x.from === sm.from);
          if (!m) break;
          states.push(E.play(states, m));
          moves.push({ from: m.from, to: m.to });
        }
        return { players: g.players, first: g.first || 0, face: g.face == null ? face : !!g.face, states, moves };
      }
      function loadSaved() {
        const g = TD.store.get(ID + ':game', null);
        if (!g || !Array.isArray(g.players) || g.players.length !== 2 || !Array.isArray(g.moves)) return null;
        const r = replay(g);
        return r.states[r.states.length - 1].result ? null : r;
      }
      function twoTap(label, armedLabel, fn) {
        let armed = false, t = null;
        const b = h('button', { class: 'btn ghost' }, label);
        const reset = () => { armed = false; clearTimeout(t); b.textContent = label; b.classList.remove('armed'); };
        b.onclick = () => {
          settle();
          if (!armed) { armed = true; b.textContent = armedLabel; b.classList.add('armed'); t = setTimeout(reset, 3000); return; }
          reset(); fn();
        };
        timers.push(() => clearTimeout(t));
        return b;
      }

      // ---------- setup ----------
      function setup() {
        TD.clear(root); G = null; ui = null; sel = -1;
        const saved = loadSaved();
        if (saved) {
          const s = saved.states[saved.states.length - 1];
          root.appendChild(h('div', { class: 'setup card' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, `${saved.players[0].name} has ${s.cnt[0]} pieces and ${saved.players[1].name} has ${s.cnt[1]}. ${saved.moves.length} moves so far.`),
            h('button', { class: 'btn primary big', onclick: () => { G = saved; drawPlay(); } }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(ID + ':game'); setup(); } }, 'New game')));
          return;
        }
        const faceSeg = h('div', { class: 'seg' });
        const drawFace = () => {
          TD.clear(faceSeg);
          [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, label]) => faceSeg.appendChild(h('button', {
            class: 'seg-btn' + (face === v ? ' on' : ''), onclick: () => { face = v; TD.store.set(ID + ':face', v); drawFace(); },
          }, label)));
        };
        drawFace();
        const extra = h('div', null,
          h('p', { class: 'muted small' }, 'The first player sits at the bottom edge of the board and goes first. "Play again" lets the other player start.'),
          h('h3', { class: 'mt' }, 'How are you sitting?'), faceSeg,
          h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between you. The second player sits at the top. Their banner is turned to face them.'),
          guideBox());
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra }, (ps) => {
          G = replay({ players: ps, first: 0, face, moves: [] });
          save(); drawPlay(true);
        });
      }

      // ---------- play ----------
      function drawPlay(fresh) {
        TD.clear(root); sel = -1; flash = ''; busy = false;
        const info = h('div', { class: 'bg-info' });
        const cards = [0, 1].map((side) => {
          const p = G.players[side];
          const nm = h('div', { class: 'nm' }), sub = h('div', { class: 'sub' });
          const el = h('div', { class: 'bg-pl', style: '--pc:' + p.color }, nm, sub);
          info.appendChild(el);
          return { side, el, nm, sub };
        });
        const banner = TD.turnBanner();
        const status = h('div', { class: 'bg-status', 'aria-live': 'polite' });
        const svg = sv('svg', { viewBox: `0 0 ${W} ${W}`, class: 'bg-svg', role: 'img', 'aria-label': 'Surakarta board' });
        const undoBtn = twoTap('↶ Take back', 'Tap again to take back', undo);
        const aidOpts = [0, 1].map((k) => G.players[k].name);
        aidOpts.unshift('all'); aidOpts.push('none');
        if (!aidOpts.includes(hintsFor)) hintsFor = 'all';
        const hintBtn = h('button', { class: 'btn ghost', onclick: () => { settle(); hintsFor = aidOpts[(aidOpts.indexOf(hintsFor) + 1) % aidOpts.length]; TD.store.set(ID + ':aid', hintsFor); render(); } });
        // Face to face: the player at the top gets a copy of the banner, their own line and their own buttons, turned
        // to face them. Each player's Show moves button switches their own help on or off.
        const own = G.face && !narrow();
        // "Show me" sits on the mover's own edge: face to face, the far player has their own.
        const showBtn = () => h('button', { class: 'btn sun hidden', onclick: showMe }, '🔎 Show me');
        const far = G.face ? { banner: TD.turnBanner(), status: h('div', { class: 'bg-status' }), undo: twoTap('↶ Take back', 'Tap again to take back', undo), aid: aidBtn(1), showMe: showBtn() } : null;
        const nearAid = own ? aidBtn(0) : null;
        const stopBtn = twoTap('Stop and count', 'Both agree? Tap again', stopCount);
        const showMeBtn = showBtn();
        const newBtn = twoTap('New game', 'Tap again: new game', () => { TD.store.del(ID + ':game'); setup(); });
        const over = h('div', { class: 'bg-over game-over hidden' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { G = replay({ players: G.players, first: 1 - G.first, face: G.face, moves: [] }); save(); drawPlay(); } }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(ID + ':game'); setup(); } }, 'Change players')));
        // Face to face, each player's card sits on their own side: the far player's inside their turned block.
        const farCard = own ? cards[1] : null;
        if (farCard) info.removeChild(farCard.el);
        const wrap = h('div', { class: 'bg' + (far ? ' face' : '') }, far ? h('div', { class: 'bg-far' }, farCard ? farCard.el : null, far.banner, far.status, h('div', { class: 'bg-ctrl' }, far.showMe, far.undo, far.aid)) : null, info, banner, status,
          h('div', { class: 'bg-board' }, svg),
          h('div', { class: 'bg-ctrl' }, showMeBtn, undoBtn, nearAid || hintBtn, stopBtn, newBtn), over);
        root.appendChild(wrap);
        const board = sv('g', {}, svg);
        board.innerHTML = boardSVG('skb', G.players[0].color, G.players[1].color);
        const layer = sv('g', {}, svg);
        const fx = sv('g', {}, svg);
        ui = { wrap, cards, banner, status, svg, layer, fx, undoBtn, hintBtn, nearAid, stopBtn, newBtn, showMeBtn, over, far, own };
        render();
        if (fresh) offerGuide(guideSteps);
        // Face to face, the "First time?" card would cover the far player's buttons: it sits over the board instead.
        if (guideCard && own) {
          const r = svg.getBoundingClientRect();
          guideCard.style.top = Math.max(70, Math.round(r.top + r.height / 2 - guideCard.offsetHeight / 2)) + 'px';
        }
      }
      // Show moves for one player: on or off. Kept in the same setting as the cycling button ('all', a name, 'none').
      const aidHas = (k) => hintsFor === 'all' || hintsFor === G.players[k].name;
      function aidBtn(k) {
        return h('button', { class: 'btn ghost', onclick: () => {
          settle();
          const a = [aidHas(0), aidHas(1)];
          a[k] = !a[k];
          hintsFor = a[0] && a[1] ? 'all' : a[0] ? G.players[0].name : a[1] ? G.players[1].name : 'none';
          TD.store.set(ID + ':aid', hintsFor); TD.sound('tap'); render();
        } });
      }

      // A guide step for one player. Face to face, a step for the player at the top turns its bubble to face them.
      // TD.guide has no option for this yet (asked for as `facing: 'far'`), so the step's target turns the bubble.
      const forP = (pl, target) => {
        const far = !!(G.face && !narrow() && pl === G.players[1]);
        return () => {
          if (!TD.guide.facing) { const b = document.querySelector('.td-guide-bubble'); if (b) b.style.rotate = far ? '180deg' : ''; }
          return target();
        };
      };
      // The guided turn: one step, then how a capture travels round a loop.
      function guideSteps() {
        const s = cur(), me = G.players[s.turn], other = G.players[1 - s.turn];
        const steps = E.moves(s).filter((m) => !m.cap);
        const m = steps[Math.floor(steps.length / 2)];
        const hit = (p) => () => ui && ui.layer.querySelector('[data-hit="' + p + '"]');
        const far = (pl) => (G.face && pl === G.players[1] ? 'far' : 'near');
        return [
          { target: forP(me, hit(m.from)), facing: far(me), text: me.name + ' goes first. Tap this piece.' },
          { target: forP(me, hit(m.to)), facing: far(me), text: 'A piece steps to any point next to it, even on the slant. Tap the glowing point.' },
          { target: forP(other, () => ui && ui.svg), facing: far(other), next: true, text: 'To capture, a piece travels along a coloured line and round a loop. It lands on an enemy piece. Your go, ' + other.name + '.' },
        ];
      }

      // "Show me": a small dot runs each capture's route round its loop once (about 1 s), then the pieces that can
      // capture get their rings. A tap meanwhile finishes it. With reduced motion the rings come at once.
      function showMe() {
        settle();
        sel = -1; flash = ''; TD.sound('tap');
        const s = cur(), g = window.gsap;
        const caps = [], seen = new Set();
        for (const m of E.moves(s)) if (m.cap && !seen.has(m.from)) { seen.add(m.from); caps.push(m); }
        if (TD.fx.still() || !g || !window.MotionPathPlugin || !caps.length) { reveal = true; render(); return; }
        const fxL = ui.fx, col = G.players[s.turn].color;
        tl = g.timeline({ onComplete: () => { tl = null; while (fxL.firstChild) fxL.removeChild(fxL.firstChild); reveal = true; render(); } });
        caps.forEach((m) => {
          const d = polyD(pathGeom(m.path));
          sv('path', { d, stroke: col, 'stroke-width': 6, 'stroke-opacity': 0.45, 'stroke-dasharray': '2 10', fill: 'none', 'stroke-linecap': 'round' }, fxL);
          const dot = sv('circle', { cx: 0, cy: 0, r: 11, fill: '#f2b632', stroke: '#fff', 'stroke-width': 3 }, fxL);
          g.set(dot, { x: X(m.from), y: Y(m.from) });
          tl.to(dot, { motionPath: { path: d }, duration: 1, ease: 'power1.inOut' }, 0);
        });
        render(); // with the trip running, the Show me button stays hidden
      }

      // dropped: the piece was dragged there. A dragged capture stays where it was dropped; its route still draws.
      function doMove(m, dropped) {
        settle();
        const prev = cur();
        G.states.push(E.play(G.states, m));
        G.moves.push({ from: m.from, to: m.to });
        sel = -1; flash = ''; reveal = false;
        const s = cur();
        if (s.result) TD.store.del(ID + ':game'); else save();
        const pts = m.path ? pathGeom(m.path) : [[X(m.from), Y(m.from)], [X(m.to), Y(m.to)]];
        animate(prev, m, pts, !!dropped);
        if (s.result) finish();
      }

      // The move is shown on the board. A step slides; a capture travels its real route along the track and round
      // each loop (MotionPathPlugin on the route's path), drawing a trail, with a soft click as it enters a loop.
      // Then the captured piece flies off to the capturing player's card. A tap meanwhile finishes the trip.
      function animate(prev, m, pts, dropped) {
        const side = prev.turn, color = G.players[side].color;
        const fxL = ui.fx;
        while (fxL.firstChild) fxL.removeChild(fxL.firstChild);
        const g = window.gsap;
        const instant = TD.fx.still() || !g || !window.MotionPathPlugin;
        if (!m.cap) {
          // a step: the repainted piece glides in from its old point (or settles where it was dropped)
          render();
          const el = pieceAt(m.to);
          const p = dropped ? TD.fx.land(el, { sound: 'place' }) : TD.fx.move(el, null, { from: TD.fx.where(ptAt(m.from)), sound: 'slide' });
          capP = p.then(() => { if (capP === p2) capP = null; });
          const p2 = capP;
          return;
        }
        const after = () => {
          busy = false; ui.svg.removeAttribute('data-busy');
          while (fxL.firstChild) fxL.removeChild(fxL.firstChild);
          render();
          knockOut(1 - side, m.to, side);
        };
        if (instant) { after(); return; }
        busy = true; ui.svg.setAttribute('data-busy', '1');
        // dragged: the piece already sits on its catch, so the board shows the new position and the catch leaves now
        if (dropped) { render(); knockOut(1 - side, m.to, side); } else drawPieces(prev, m.from, m.from);
        const lens = [0];
        for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const total = lens[lens.length - 1] || 1;
        const loopAt = []; // distance along the route where each loop starts
        let k = 0; // index into pts: a loop adds 36 points, a straight step adds 1
        for (let i = 1; i < m.path.length; i++) { if (m.path[i].loop) { loopAt.push(lens[k] + 1); k += 36; } else k += 1; }
        const d = polyD(pts);
        const trail = sv('path', { d, stroke: color, 'stroke-width': 10, 'stroke-opacity': 0.75, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': `${total} ${total}`, 'stroke-dashoffset': total }, fxL);
        const ease = 'power1.inOut', E1 = g.parseEase(ease);
        // dragged: the piece is already there, so only the route draws, quickly
        const dur = dropped ? 0.45 : Math.min(1.5, Math.max(0.75, total / 950));
        // time at which the eased trip reaches distance x
        const timeAt = (x) => { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (E1(mid) * total < x) lo = mid; else hi = mid; } return lo * dur; };
        tl = g.timeline({ onComplete: () => {
          tl = null;
          if (!dropped) { after(); return; }
          busy = false; ui.svg.removeAttribute('data-busy');
          while (fxL.firstChild) fxL.removeChild(fxL.firstChild);
          render();
        } });
        tl.to(trail, { attr: { 'stroke-dashoffset': 0 }, duration: dur, ease }, 0);
        if (!dropped) {
          const mover = sv('g', {}, fxL);
          mover.innerHTML = pieceSVG('skb', side, 0, 0);
          g.set(mover, { x: pts[0][0], y: pts[0][1] });
          tl.to(mover, { motionPath: { path: d }, duration: dur, ease }, 0);
        }
        loopAt.forEach((x) => tl.call(() => TD.sound('wood-click'), null, timeAt(x)));
      }

      // The captured piece is lifted out from under the capturer and flies to the capturing player's card.
      function knockOut(side, p, by) {
        const g = sv('g', { 'pointer-events': 'none' }, ui.layer);
        g.innerHTML = pieceSVG('skb', side, X(p), Y(p), 'data-td-shape="circle"');
        const tray = ui.cards.find((c) => c.side === by).el;
        const p2 = TD.fx.capture(g.firstChild, tray, { sound: 'capture' }).then(() => { g.remove(); if (capP === p2) capP = null; });
        capP = p2;
      }

      function undo() {
        if (G.states.length < 2) return;
        settle(); clearTimeout(endT);
        G.states.pop(); G.moves.pop();
        sel = -1; flash = 'Move taken back. Tap a piece to move.'; reveal = false;
        TD.sound('slide');
        save(); render();
      }
      function stopCount() {
        const s = cur();
        settle();
        if (s.result) return;
        G.states.push(E.stop(s)); G.moves.push({ stop: true });
        TD.store.del(ID + ':game');
        render(); finish();
      }
      function finish() {
        const r = cur().result;
        if (G.announced) return; // undo then win again: celebrate once per game
        G.announced = true;
        const n = G.states.length;
        const show = () => {
          if (!ui || G.states.length !== n) return; // taken back meanwhile
          // The win is seen on the board first: the winner's pieces light up, then the end card.
          if (!r.draw) {
            const s = cur(), col = G.players[r.winner].color;
            const lit = [];
            for (let p = 0; p < NP; p++) if (s.b[p] === String(r.winner)) lit.push(pieceAt(p));
            TD.fx.glowLine(lit.filter(Boolean), null, { sound: 'chime', gap: Math.min(0.14, 0.9 / Math.max(1, lit.length)) });
            if (s.last && s.last.cap && pieceAt(s.last.to)) TD.fx.burst(pieceAt(s.last.to), col);
          }
          const t = setTimeout(() => {
            if (!ui || G.states.length !== n) return;
            if (r.draw) { TD.gameOver({ title: "It's a draw", sub: r.why, color: '#66707a', winner: null, players: G.players }); drawEmoji(); }
            else TD.gameOver({ title: G.players[r.winner].name + ' wins!', sub: r.why, color: G.players[r.winner].color, winner: G.players[r.winner], players: G.players });
          }, r.draw ? 300 : 1000);
          endT = t;
          timers.push(() => clearTimeout(t));
        };
        // after the trip and the captured piece's flight
        const wait = () => (tl || capP ? new Promise((res) => setTimeout(res, 60)).then(wait) : Promise.resolve());
        wait().then(show);
      }

      // A draw gets a handshake on the end card, not a party popper.
      const drawEmoji = () => { const e = document.querySelector('.td-over .celebrate-emoji'); if (e) e.textContent = '🤝'; };
      const pieceAt = (p) => ui && ui.layer.querySelector(`.sk-pt[data-hit="${p}"] .pc`);
      const ptAt = (p) => ui && ui.layer.querySelector(`.sk-pt[data-hit="${p}"]`);
      // Not allowed: the piece gives a small shake (just a sound with reduced motion); the reason is in the status line.
      const nope = (el) => { if (el && !TD.fx.still()) TD.fx.shake(el, { sound: 'nope' }); else TD.sound('nope'); };

      function onTap(p) {
        const s = cur();
        if (s.result) return;
        if (busy) { settle(); return; } // a tap during a capture's trip finishes it
        settle();
        const ms = E.moves(s);
        const me = String(s.turn);
        if (sel >= 0) {
          const m = ms.find((x) => x.from === sel && x.to === p);
          if (m) { doMove(m); return; }
        }
        if (s.b[p] === me) {
          sel = sel === p ? -1 : p;
          const stuck = sel >= 0 && !ms.some((m) => m.from === p);
          flash = stuck ? 'That piece cannot move. Pick another.' : '';
          render();
          if (stuck) nope(pieceAt(p)); else TD.sound('tap');
          return;
        }
        if (sel >= 0) {
          flash = (s.b[p] === '.' ? 'A step goes to one of the 8 points next to your piece.' : 'A capture goes along a track and round a loop, with nothing in the way.') + ' Tap another point.';
          render(); nope(pieceAt(sel)); return;
        }
        flash = 'Tap one of your own pieces first.';
        render(); nope(pieceAt(p));
      }

      // Who caught whom with the last move, as its own first line, said to the player reading it (k).
      function news(s, k) {
        if (!s.last || !s.last.cap) return '';
        const by = s.passed ? s.turn : 1 - s.turn, nm = (i) => TD.esc(G.players[i].name);
        return '<span class="news">' + (by === k ? `You captured one of ${nm(1 - by)}'s pieces.` : `${nm(by)} captured one of your pieces.`) + '</span>';
      }
      function statusHTML(s) {
        if (s.result) return TD.esc(s.result.why);
        const parts = [];
        if (flash) parts.push(TD.esc(flash));
        if (s.passed) parts.push(`${TD.esc(G.players[1 - s.turn].name)} has no moves: pass.`);
        if (!flash) {
          if (news(s, s.turn)) parts.push(news(s, s.turn));
          // Questions first. The pulsing rings only come after "Show me".
          const tips = [];
          if (hints && sel < 0 && E.moves(s).some((m) => m.cap)) tips.push(reveal ? '<span class="good">The pulsing pieces can capture.</span>' : '<span class="good">You have a capture. Can you find it?</span>');
          if (hints && E.moves(s, 1 - s.turn).some((m) => m.cap)) tips.push('<span class="warn">One of your pieces is in danger. Which one?</span>');
          if (sel >= 0) parts.push(hints ? 'Tap a dot to step, or a ringed piece to capture.' : 'Tap where it goes: one step, or a capture round a loop.');
          else if (!tips.length) parts.push('Tap a piece, or drag it. Step one point, or travel round a loop to capture.');
          parts.push(...tips);
        }
        if (s.quiet >= QUIET_WARN) parts.push(`No capture for ${s.quiet} moves. At ${QUIET_END} the pieces are counted.`);
        return parts.join(' ');
      }
      // The line for the player who is waiting: no hints meant for the other side.
      function waitHTML(s) {
        const parts = [];
        if (news(s, 1 - s.turn)) parts.push(news(s, 1 - s.turn));
        if (s.passed) parts.push(`${TD.esc(G.players[1 - s.turn].name)} has no moves: pass.`);
        parts.push(`Wait for ${TD.esc(G.players[s.turn].name)}'s move.`);
        if (s.quiet >= QUIET_WARN) parts.push(`No capture for ${s.quiet} moves. At ${QUIET_END} the pieces are counted.`);
        return parts.join(' ');
      }

      function render() {
        if (!ui) return;
        const s = cur();
        const turnSide = s.result ? -1 : s.turn;
        hints = hintsFor === 'all' || hintsFor === G.players[s.turn].name;
        ui.cards.forEach((c) => {
          const p = G.players[c.side];
          // a phone has no room for the seat words
          c.nm.textContent = p.name + (narrow() ? '' : c.side === 0 ? ' · bottom' : ' · top');
          c.sub.textContent = `${s.cnt[c.side]} ${s.cnt[c.side] === 1 ? 'piece' : 'pieces'} · caught ${12 - s.cnt[1 - c.side]}`;
          c.el.classList.toggle('on', c.side === turnSide);
        });
        if (s.result) {
          if (s.result.draw) ui.banner.set(null, "It's a draw");
          else ui.banner.set(G.players[s.result.winner], G.players[s.result.winner].name + ' wins!');
        } else ui.banner.set(G.players[s.turn], `${G.players[s.turn].name}'s turn`);
        // Each player reads their own line: the mover gets the hints, the other player is asked to wait.
        const mover = s.result ? -1 : s.turn;
        const msg = statusHTML(s), wait = waitHTML(s);
        const split = !!ui.far && !narrow();
        ui.status.innerHTML = split && mover === 1 ? wait : msg;
        ui.status.classList.toggle('wait', split && mover === 1);
        ui.over.classList.toggle('hidden', !s.result);
        // Once the game is over, the next game comes first: in-play buttons step aside, Take back stays.
        ui.wrap.classList.toggle('done', !!s.result);
        [ui.hintBtn, ui.nearAid, ui.newBtn, ui.stopBtn, ui.far && ui.far.aid].forEach((b) => { if (b) b.classList.toggle('hidden', !!s.result); });
        ui.undoBtn.disabled = G.states.length < 2;
        ui.stopBtn.disabled = !!s.result;
        ui.hintBtn.textContent = '💡 Show moves: ' + (hintsFor === 'all' ? 'everyone' : hintsFor === 'none' ? 'nobody' : hintsFor);
        // "Show me" on the mover's own edge only
        const canShow = hints && !reveal && !tl && !s.result && sel < 0 && E.moves(s).some((m) => m.cap);
        ui.showMeBtn.classList.toggle('hidden', !(canShow && !(split && mover === 1)));
        if (ui.far) ui.far.showMe.classList.toggle('hidden', !(canShow && split && mover === 1));
        ui.hintBtn.classList.toggle('on', hintsFor !== 'none');
        const ownLabel = (b, k) => { if (!b) return; b.textContent = '💡 Show moves: ' + (aidHas(k) ? 'on' : 'off'); b.classList.toggle('on', aidHas(k)); };
        ownLabel(ui.nearAid, 0);
        if (ui.far) {
          ui.far.banner.textContent = ui.banner.textContent;
          ui.far.banner.style.cssText = ui.banner.style.cssText;
          ui.far.status.innerHTML = split && mover === 0 ? wait : msg;
          ui.far.status.classList.toggle('wait', split && mover === 0);
          ui.far.undo.disabled = G.states.length < 2;
          ownLabel(ui.far.aid, 1);
        }
        drawPieces(s, -1);
      }

      // hide: a point whose piece is away on its trip (not drawn); from: the trip's start (no last-move marks then)
      function drawPieces(s, hide, from) {
        const L = ui.layer;
        TD.fx.undrag(L);
        while (L.firstChild) L.removeChild(L.firstChild);
        const tripping = from != null;
        const ms = s.result || tripping ? [] : E.moves(s);
        const lm = tripping ? null : s.last;
        if (lm) {
          // the last capture's trip, dotted in the capturer's colour so it stands apart from the track
          if (lm.cap && lm.path) sv('path', { d: polyD(pathGeom(lm.path)), stroke: G.players[s.passed ? s.turn : 1 - s.turn].color, 'stroke-width': 7, 'stroke-opacity': 0.75, 'stroke-dasharray': '1 12', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, L);
          sv('circle', { cx: X(lm.from), cy: Y(lm.from), r: 14, fill: 'none', stroke: '#4a2f17', 'stroke-width': 3, 'stroke-dasharray': '5 5', opacity: 0.65 }, L);
          sv('circle', { cx: X(lm.to), cy: Y(lm.to), r: 29, fill: '#fff3c4', opacity: 0.75 }, L);
        }
        const color = s.result ? '#888' : G.players[s.turn].color;
        if (sel >= 0 && hints) for (const m of ms) if (m.from === sel && m.cap)
          sv('path', { d: polyD(pathGeom(m.path)), stroke: color, 'stroke-width': 8, 'stroke-opacity': 0.7, fill: 'none', 'stroke-dasharray': '2 11', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, L);
        if (hints && reveal && sel < 0 && !s.result && !tripping) {
          const ready = new Set(ms.filter((m) => m.cap).map((m) => m.from));
          for (const p of ready) sv('circle', { cx: X(p), cy: Y(p), r: 27, fill: 'none', stroke: '#f2b632', 'stroke-width': 5, 'stroke-dasharray': '7 5', class: 'can-cap' }, L);
        }
        if (sel >= 0) {
          sv('circle', { cx: X(sel), cy: Y(sel), r: 27, fill: 'none', stroke: '#ffd23f', 'stroke-width': 6, class: 'sel-ring' }, L);
          if (hints) for (const m of ms) if (m.from === sel) {
            if (m.cap) sv('circle', { cx: X(m.to), cy: Y(m.to), r: 27, fill: 'none', stroke: '#b3261e', 'stroke-width': 5, 'stroke-dasharray': '8 5' }, L);
            else sv('circle', { cx: X(m.to), cy: Y(m.to), r: 10, fill: color, opacity: 0.85, stroke: '#fff', 'stroke-width': 3 }, L);
          }
        }
        // One group per point: a clear hit square and the piece on it. Taps, the guided turn and drags all use it.
        for (let p = 0; p < NP; p++) {
          const g = sv('g', { class: 'sk-pt', 'data-hit': p }, L);
          let html = `<rect x="${X(p) - S / 2}" y="${Y(p) - S / 2}" width="${S}" height="${S}" fill="transparent" class="bg-hit"/>`;
          if (s.b[p] !== '.' && p !== hide) html += pieceSVG('skb', s.b[p], X(p), Y(p), `class="pc" data-p="${p}" data-td-shape="circle"`);
          g.innerHTML = html;
          g.addEventListener('click', () => { if (performance.now() - dragEnd > 350) onTap(p); });
        }
        ui.svg.style.setProperty('--td-legal', color);
        ui.svg.classList.toggle('nohint', !hints);
        // Drag: steps to the next point, or straight onto a piece it can capture (the route then draws itself).
        if (!s.result && !tripping) {
          for (let p = 0; p < NP; p++) {
            if (s.b[p] !== String(s.turn)) continue;
            const to = ms.filter((m) => m.from === p);
            TD.fx.drag(ptAt(p), {
              targets: () => to.map((m) => ptAt(m.to)),
              onStart: settle,
              onDrop: (t) => { dragEnd = performance.now(); const m = to.find((x) => x.to === +t.dataset.hit); if (m) doMove(m, true); },
              onCancel: () => { dragEnd = performance.now(); flash = !to.length ? 'That piece cannot move. Pick another.' : 'A step goes to a point next to it. A capture goes round a loop, with nothing in the way.'; TD.sound('nope'); render(); },
            });
          }
        }
      }
      setup();
      return () => { timers.forEach((f) => f()); if (tl) tl.kill(); tl = null; if (ui) TD.fx.undrag(ui.layer); endGuide(); };
    },
  });
})();
