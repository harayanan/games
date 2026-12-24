// games/tablut.js — Tablut (Viking hnefatafl family, 9×9), pass-the-iPad, 2 players.
// Ruleset: edge escape, armed king, king captured on 4 sides (or 3 + throne; in the corner game the board
// edge and the corners also count as a blocked side), only the king may
// stop on or pass over the throne, the empty throne is hostile to everyone. Attackers move first.
// Engine (E) is pure and exposed as _engine for headless self-play tests.
(function () {
  'use strict';
  const ID = 'tablut';
  const QUIET_DRAW = 100, QUIET_WARN = 80;
  // Two boards: the full 9×9 Tablut, and a quick 7×7 board laid out like the Irish game Brandubh.
  const LAYOUT = {
    9: {
      att: [[0, 3], [0, 4], [0, 5], [1, 4], [8, 3], [8, 4], [8, 5], [7, 4], [3, 0], [4, 0], [5, 0], [4, 1], [3, 8], [4, 8], [5, 8], [4, 7]],
      def: [[2, 4], [3, 4], [5, 4], [6, 4], [4, 2], [4, 3], [4, 5], [4, 6]],
    },
    7: {
      att: [[0, 3], [1, 3], [5, 3], [6, 3], [3, 0], [3, 1], [3, 5], [3, 6]],
      def: [[2, 3], [4, 3], [3, 2], [3, 4]],
    },
  };
  const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  // Board size in use. The engine reads it from the board it is given (81 or 49 squares); drawing sets it per game.
  let N = 9, NP = 81, T = 40, CORNERS = [0, 8, 72, 80];
  function setSize(n) { N = n; NP = n * n; T = (NP - 1) / 2; CORNERS = [0, n - 1, NP - n, NP - 1]; }
  const sz = (b) => { if (b.length !== NP) setSize(Math.round(Math.sqrt(b.length))); };
  const at = (r, c) => r * N + c;
  const nb = (p, d) => { const r = Math.floor(p / N) + d[0], c = (p % N) + d[1]; return r < 0 || c < 0 || r >= N || c >= N ? -1 : r * N + c; };
  const onEdge = (p) => { const r = Math.floor(p / N), c = p % N; return r === 0 || c === 0 || r === N - 1 || c === N - 1; };
  const isCorner = (p) => CORNERS.includes(p);
  const goal = (s, p) => (s.corner ? isCorner(p) : onEdge(p));
  const mine = (side, v) => (side === 'a' ? v === 'a' : v === 'd' || v === 'k');

  // ---------- rules engine ----------
  const E = {
    // n = 9 (Tablut) or 7 (the small board, always played to the corners).
    init(corner, n) {
      n = n === 7 ? 7 : 9;
      setSize(n);
      const b = Array(NP).fill('.');
      LAYOUT[n].att.forEach(([r, c]) => (b[at(r, c)] = 'a'));
      LAYOUT[n].def.forEach(([r, c]) => (b[at(r, c)] = 'd'));
      b[T] = 'k';
      return { b, corner: n === 7 || !!corner, turn: 'a', lostA: 0, lostD: 0, quiet: 0, last: null, result: null };
    },
    moves(s, side) {
      sz(s.b);
      side = side || s.turn;
      const out = [];
      for (let p = 0; p < NP; p++) {
        if (!mine(side, s.b[p])) continue;
        for (const d of DIRS) {
          let q = nb(p, d);
          while (q >= 0 && s.b[q] === '.') {
            if (q === T && s.b[p] !== 'k') break; // the throne blocks everyone but the king
            if (s.corner && isCorner(q) && s.b[p] !== 'k') break; // in corner games only the king may enter a corner
            out.push({ from: p, to: q });
            q = nb(q, d);
          }
        }
      }
      return out;
    },
    // A side of the king is blocked by an attacker or the empty throne. In the corner game the edge of the
    // board and the corner squares count too, so a king on the edge can still be caught (by 3 attackers).
    sideBlocked(b, q, corner) {
      sz(b);
      if (q < 0) return !!corner;
      return b[q] === 'a' || q === T || (!!corner && isCorner(q));
    },
    kingTrapped(b, corner) {
      sz(b);
      const K = b.indexOf('k');
      return K >= 0 && DIRS.every((d) => E.sideBlocked(b, nb(K, d), corner));
    },
    kingPressure(b, corner) { // how many sides of the king are blocked
      sz(b);
      const K = b.indexOf('k');
      return DIRS.filter((d) => E.sideBlocked(b, nb(K, d), corner)).length;
    },
    captures(b, side, to, corner) {
      sz(b);
      const caps = [];
      for (const d of DIRS) {
        const a = nb(to, d);
        if (a < 0) continue;
        const v = b[a];
        if (!(side === 'a' ? v === 'd' : v === 'a')) continue; // the king is never sandwiched
        const f = nb(a, d);
        if (f < 0) continue;
        if (mine(side, b[f]) || (f === T && b[T] === '.') || (corner && isCorner(f))) caps.push(a);
      }
      return caps;
    },
    apply(s, m) {
      sz(s.b);
      const n = { ...s, b: s.b.slice(), result: null };
      const side = s.turn, pc = n.b[m.from];
      n.b[m.to] = pc; n.b[m.from] = '.';
      const caps = E.captures(n.b, side, m.to, s.corner);
      caps.forEach((a) => (n.b[a] = '.'));
      if (side === 'a') n.lostD += caps.length; else n.lostA += caps.length;
      n.quiet = caps.length ? 0 : s.quiet + 1;
      n.last = { from: m.from, to: m.to, caps };
      n.turn = side === 'a' ? 'd' : 'a';
      if (side === 'd' && pc === 'k' && goal(s, m.to)) { n.result = { winner: 'd', why: s.corner ? 'The king escaped to a corner.' : 'The king escaped to the edge.' }; return n; }
      if (side === 'a') {
        const K = n.b.indexOf('k');
        if (DIRS.some((d) => nb(K, d) === m.to) && E.kingTrapped(n.b, s.corner)) { n.result = { winner: 'a', why: 'The attackers captured the king.' }; return n; }
      }
      if (!E.moves(n).length) { n.result = { winner: side, why: (n.turn === 'a' ? 'The attackers' : 'The defenders') + ' have no moves left.' }; return n; }
      if (n.quiet >= QUIET_DRAW) n.result = { draw: true, why: QUIET_DRAW + ' moves with no capture.' };
      return n;
    },
    key: (s) => s.b.join('') + s.turn,
    play(states, m) {
      const n = E.apply(states[states.length - 1], m);
      if (!n.result) {
        const k = E.key(n);
        let c = 1;
        for (const x of states) if (E.key(x) === k) c++;
        if (c >= 3) n.result = { draw: true, why: 'The same position came up three times.' };
      }
      return n;
    },
    kingCanEscape(s) { sz(s.b); return E.moves(s, 'd').some((m) => s.b[m.from] === 'k' && goal(s, m.to)); },
  };

  // ---------- drawing helpers ----------
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
  };
  const ACOL = '#e4572e', DCOL = '#2a9d8f';
  const S = 60, P = 24;
  let W = N * S + 2 * P;
  const X = (p) => P + (p % N) * S + S / 2, Y = (p) => P + Math.floor(p / N) * S + S / 2;

  function boardSVG(pre, ac, dc, corner) {
    ac = ac || ACOL; dc = dc || DCOL;
    const grad = (id, c) => `<radialGradient id="${pre}${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${shade(c, .55)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.38)}"/></radialGradient>`;
    let s = `<defs><linearGradient id="${pre}w" x1="0" y1="0" x2="1" y2="1">` +
      '<stop offset="0" stop-color="#efd5a0"/><stop offset=".45" stop-color="#ddb67b"/><stop offset=".7" stop-color="#e9c891"/><stop offset="1" stop-color="#d3a86b"/></linearGradient>' +
      grad('a', ac) + grad('d', dc) +
      `<linearGradient id="${pre}gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".6" stop-color="#f2b632"/><stop offset="1" stop-color="#b9860f"/></linearGradient></defs>`;
    s += `<rect x="6" y="14" width="${W - 12}" height="${W - 12}" rx="22" fill="#000" opacity=".18"/>`;
    s += `<rect x="4" y="4" width="${W - 8}" height="${W - 8}" rx="22" fill="#a8783f"/>`;
    s += `<rect x="${P - 6}" y="${P - 6}" width="${N * S + 12}" height="${N * S + 12}" rx="12" fill="url(#${pre}w)"/>`;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const p = at(r, c), x = P + c * S, y = P + r * S;
      if (corner ? isCorner(p) : onEdge(p)) s += `<rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="6" fill="#fff6dc" opacity=".45"/>`;
      else if ((r + c) % 2) s += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="#8a5a2b" opacity=".07"/>`;
    }
    for (let i = 0; i < N; i++) {
      const y = P + 30 + i * 62 + (i % 3) * 5;
      s += `<path d="M${P} ${y} C ${W * 0.3} ${y - 12}, ${W * 0.6} ${y + 14}, ${W - P} ${y - 3}" stroke="#8a5a2b" stroke-opacity=".09" stroke-width="${2 + (i % 3)}" fill="none"/>`;
    }
    for (let i = 0; i <= N; i++) {
      s += `<line x1="${P + i * S + 1.5}" y1="${P}" x2="${P + i * S + 1.5}" y2="${P + N * S}" stroke="#fff4dc" stroke-opacity=".5" stroke-width="2"/>`;
      s += `<line x1="${P}" y1="${P + i * S + 1.5}" x2="${P + N * S}" y2="${P + i * S + 1.5}" stroke="#fff4dc" stroke-opacity=".5" stroke-width="2"/>`;
      s += `<line x1="${P + i * S}" y1="${P}" x2="${P + i * S}" y2="${P + N * S}" stroke="#7a4f27" stroke-opacity=".55" stroke-width="2"/>`;
      s += `<line x1="${P}" y1="${P + i * S}" x2="${P + N * S}" y2="${P + i * S}" stroke="#7a4f27" stroke-opacity=".55" stroke-width="2"/>`;
    }
    if (corner) for (const p of CORNERS) {
      const x = X(p), y = Y(p);
      s += `<rect x="${x - S / 2 + 3}" y="${y - S / 2 + 3}" width="${S - 6}" height="${S - 6}" rx="6" fill="#7a4f27" opacity=".45"/>` +
        `<path d="M${x - 15} ${y + 10} L${x - 17} ${y - 8} L${x - 7} ${y} L${x} ${y - 13} L${x + 7} ${y} L${x + 17} ${y - 8} L${x + 15} ${y + 10} Z" fill="#fff6dc" fill-opacity=".35" stroke="url(#${pre}gold)" stroke-width="3.5" stroke-linejoin="round"/>`;
    }
    const tx = P + (N - 1) / 2 * S, ty = tx, cx = tx + S / 2, cy = ty + S / 2;
    s += `<rect x="${tx + 3}" y="${ty + 3}" width="${S - 6}" height="${S - 6}" rx="6" fill="#7a4f27" opacity=".55"/>`;
    s += `<path d="M${cx} ${cy - 22} L${cx + 7} ${cy - 7} L${cx + 22} ${cy} L${cx + 7} ${cy + 7} L${cx} ${cy + 22} L${cx - 7} ${cy + 7} L${cx - 22} ${cy} L${cx - 7} ${cy - 7} Z" fill="url(#${pre}gold)" opacity=".85"/>`;
    return s;
  }
  function crown(x, y, pre) {
    return `<path d="M${x - 14} ${y + 9} L${x - 16} ${y - 8} L${x - 7} ${y - 1} L${x} ${y - 13} L${x + 7} ${y - 1} L${x + 16} ${y - 8} L${x + 14} ${y + 9} Z" fill="url(#${pre}gold)" stroke="#7a5400" stroke-width="2" stroke-linejoin="round"/>`;
  }
  function pieceSVG(pre, v, p, extra) {
    const x = X(p), y = Y(p);
    const kind = v === 'a' ? 'a' : 'd', r = v === 'k' ? 25 : 22;
    let s = `<g ${extra || ''}><ellipse cx="${x}" cy="${y + 5}" rx="${r}" ry="${r * 0.92}" fill="#000" opacity=".25"/>` +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${pre}${kind})" stroke="${v === 'k' ? '#f2b632' : '#fff'}" stroke-width="${v === 'k' ? 4 : 3}"/>`;
    if (v === 'a') s += `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`;
    if (v === 'd') s += `<circle cx="${x}" cy="${y}" r="6" fill="#fff" opacity=".7"/>`;
    if (v === 'k') s += crown(x, y + 1, pre);
    return s + '</g>';
  }
  const label = (x, y, t, color) => {
    const w = t.length * 12 + 14;
    return `<rect x="${x - w / 2}" y="${y - 19}" width="${w}" height="28" rx="9" fill="#fff" opacity=".93"/>` +
      `<text x="${x}" y="${y}" text-anchor="middle" font-size="20" font-weight="800" fill="${color}">${t}</text>`;
  };
  function diagram(pre, aria, pieces, marks, vb) {
    let s = boardSVG(pre);
    for (const [v, r, c] of pieces) s += pieceSVG(pre, v, at(r, c));
    s += marks || '';
    return `<svg class="rd-${ID}" viewBox="${vb || `0 0 ${W} ${W}`}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${aria}" style="max-width:${vb ? 440 : 340}px">${s}</svg>`;
  }
  const startPieces = LAYOUT[9].att.map(([r, c]) => ['a', r, c]).concat(LAYOUT[9].def.map(([r, c]) => ['d', r, c]), [['k', 4, 4]]);
  const slide = (r1, c1, r2, c2, color) => {
    const x1 = X(at(r1, c1)), y1 = Y(at(r1, c1)), x2 = X(at(r2, c2)), y2 = Y(at(r2, c2));
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 12"/>` +
      `<circle cx="${x2}" cy="${y2}" r="16" fill="none" stroke="${color}" stroke-width="6"/>`;
  };
  const cross = (r, c) => { const x = X(at(r, c)), y = Y(at(r, c)); return `<path d="M${x - 13} ${y - 13}L${x + 13} ${y + 13}M${x + 13} ${y - 13}L${x - 13} ${y + 13}" stroke="#b3261e" stroke-width="7" stroke-linecap="round"/>`; };
  const DIAG_SETUP = diagram('tbd1', 'The starting board: 16 attackers in T shapes on the four edges, 8 defenders in a cross around the king on the middle square.', startPieces);
  const DIAG_CAP = diagram('tbd2', 'An attacker slides along the row to the right of a defender. The defender now has attackers on both sides and is captured.',
    [['a', 6, 1], ['d', 6, 2], ['a', 6, 7]],
    slide(6, 7, 6, 3, '#b3261e') + cross(6, 2) + label(X(at(6, 2)), Y(at(6, 2)) - 40, 'captured', '#b3261e'),
    `${P} ${P + 4 * S} ${N * S} ${3 * S}`);
  const DIAG_KING = diagram('tbd3', 'The king is next to the empty throne. Attackers on its other three sides capture it.',
    [['k', 3, 4], ['a', 2, 4], ['a', 3, 3], ['a', 3, 6]],
    slide(3, 6, 3, 5, '#b3261e') + label(X(at(4, 4)), Y(at(4, 4)) + 46, 'empty throne', '#7a4f27'),
    `${P + 1.5 * S} ${P + 1 * S} ${6 * S} ${4.6 * S}`);
  setSize(7); W = N * S + 2 * P;
  const DIAG_SMALL = (() => {
    const pcs = LAYOUT[7].att.map(([r, c]) => ['a', r, c]).concat(LAYOUT[7].def.map(([r, c]) => ['d', r, c]), [['k', 3, 3]]);
    let s = boardSVG('tbd5', null, null, true);
    for (const [v, r, c] of pcs) s += pieceSVG('tbd5', v, at(r, c));
    return `<svg class="rd-${ID}" viewBox="0 0 ${W} ${W}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The small board at the start: the king in the middle, a defender on each side of him, and two attackers in the middle of each edge. The four corners are the king's goal." style="max-width:300px">${s}</svg>`;
  })();
  setSize(9); W = N * S + 2 * P;
  const DIAG_ESC = diagram('tbd4', 'The king has a clear row to the left edge. Sliding there wins the game for the defenders.',
    [['k', 2, 5], ['a', 1, 4], ['a', 2, 7]],
    slide(2, 5, 2, 0, '#145c41') + label(X(at(2, 0)) + 34, Y(at(2, 0)) + 50, 'escape!', '#145c41'),
    `${P} ${P} ${N * S} ${4 * S}`);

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
${g} .bg-svg{width:min(100%,calc(100dvh - 340px),760px);height:auto;display:block;touch-action:manipulation}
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
${g} .bg-far .bg-ctrl{min-height:44px}
${g} .bg-status.wait{color:var(--muted);font-weight:700}
/* Show moves off: a dragged piece shows no rings, only the square under it */
${g} .nohint .td-fx-mark:not(.hover){stroke:transparent}
${g} .tb-pt{cursor:pointer}
${g} .gd-ask{display:flex;align-items:center;gap:10px;font-weight:700;min-height:44px;cursor:pointer;margin-top:10px}
${g} .gd-cb{width:24px;height:24px;accent-color:var(--leaf);flex:none}
${g} .bg-hit{cursor:pointer}
${g} .pc{transform-box:fill-box;transform-origin:center}
${g} .sel-ring{animation:tb-pulse 1.2s ease-in-out infinite}
@keyframes tb-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@media (max-width:520px){ ${g} .bg-far{display:none} ${g} .bg.face{grid-template-areas:"far" "info" "board" "banner" "status" "ctrl" "over"} ${g} .bg.face.done{grid-template-areas:"far" "info" "board" "banner" "over" "status" "ctrl"} ${g} .bg.face .bg-pl{display:block} ${g} .bg.face .bg-svg{width:min(100%,calc(100dvh - 340px),760px)} ${g} .bg{gap:7px} ${g} .bg-pl{padding:5px 8px} ${g} .bg-status{min-height:4.05em} } /* three lines on a phone, so the board does not jump */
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
    title: 'Tablut',
    icon: '👑',
    kind: 'board',
    players: '2',
    time: '10–30 min',
    skills: ['strategy'],
    blurb: 'A Viking chase game. Help the king slip away to the edge, or surround him before he does.',
    coach: [
      'Defenders: which rows and columns lead from the king to the edge? Are any of them empty?',
      'Attackers: can you block the edge squares the king is looking at, before he gets there?',
      'Before you move a piece, check: will it land between two enemy pieces? (That is safe.) Will it leave a friend open to a sandwich?',
      'Which enemy piece has one of your pieces next to it already? Can another piece finish the sandwich?',
      'Can one move open two paths for the king at once? The attackers can only block one.',
      'Attackers: are your pieces spread out, or bunched up? Which edges are empty?',
    ],
    debrief: [
      'Was there a moment when the king had two ways out? How did it happen?',
      'Which capture changed the game the most?',
      'Was it harder to attack or to defend? Why?',
      'Where did the attackers leave a gap?',
    ],
    rules: `
      <p>One player is the <b>attackers</b>. The other is the <b>defenders</b> and their <b>king</b> 👑.</p>
      <h3>Goal</h3>
      <p class="goal">Defenders: get the king to a corner. Attackers: trap the king first.</p>
      <h3>Setup</h3>
      <p>The king starts on the <b>throne</b>, the middle square. His defenders stand around him. The attackers wait at the edges. Start with the small 7 by 7 board.</p>
      <h3>On your turn</h3>
      <ol>
        <li>Attackers go first. Tap one of your pieces, then tap where it goes.</li>
        <li>Pieces slide in a straight line, as far as you like. Up, down, left or right. No jumping.</li>
        <li><b>Capture</b> by making a sandwich. Trap an enemy piece between two of yours, in a line. It is taken off.</li>
        <li>Only the king may stop on the throne or in a corner.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">Defenders win when the king reaches a corner. Attackers win when they trap the king.</p>
      ${DIAG_SMALL}
      <h3>A tiny example: the sandwich</h3>
      <p>A defender has an attacker on its left. An attacker slides in on its right. Now the defender is sandwiched. It is taken off.</p>
      ${DIAG_CAP}
      <h3>Trapping the king</h3>
      <p>A sandwich does not catch the king. You must block all four of his sides. The empty throne, a corner and the board's edge each count as one side.</p>
      <p>Here the king is next to the empty throne. An attacker slides in. Now three attackers and the throne block him. The attackers win.</p>
      ${DIAG_KING}
      <hr>
      <h3>Good to know</h3>
      <ul>
        <li>The empty throne and the corners count as enemies for everyone. You can sandwich a piece against them.</li>
        <li>The king can help the defenders make a sandwich.</li>
        <li>Moving into a gap between two enemies is safe. Only the player who moves can capture.</li>
        <li>One move can catch two or three pieces at once.</li>
        <li>No move at all on your turn? You lose.</li>
        <li>A draw: 100 moves with no capture, or the same board three times.</li>
        <li>With Show moves on, dots show where your piece can slide. Spotting captures is your job.</li>
      </ul>
      <h3>The big board</h3>
      <p>Choose "Big 9×9" on the setup screen. There are 8 defenders and 16 attackers.</p>
      ${DIAG_SETUP}
      <p>You can pick where the king must go. <b>An edge:</b> any square on the outside edge wins. The king is caught by 4 attackers, or 3 and the empty throne. <b>A corner:</b> the same rules as the small board. This is much harder for the defenders.</p>
      <p>Here the king has a clear row to the left edge. In the edge game, sliding there wins.</p>
      ${DIAG_ESC}
      <h3>Tips</h3>
      <ul>
        <li>Defenders: get the king out of the middle early. Look for an empty row to a corner.</li>
        <li>Defenders: two ways out at once? The attackers can only block one.</li>
        <li>Attackers: guard the corners first. Which squares must the king pass to reach each one?</li>
        <li>Attackers: don't rush at the king. Close the gaps slowly.</li>
      </ul>
      <h3>Head start for the child</h3>
      <p>Defenders are usually easier for a beginner. Give the child the defenders first.</p>
      <p>Play a match of two games and swap sides. Each win once? The quicker win takes the match. The end screen shows how many moves it took.</p>
      <p>When the child has the attackers, the child may use Take back three times. The adult may not use it. Say this out loud before you start.</p>
      <p>Tap <b>Show moves</b> until it shows the child's name. The hints are then for the child only.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Draw a 5 by 5 board on paper. Play the king and 1 defender against 4 attackers, with coins. Where should they start?</li>
        <li>Try the big board with the corner rule. Is it fairer, or too hard for the defenders?</li>
      </ul>
      <h3>Where it comes from</h3>
      <p>Tablut comes from Lapland, in the far north of Sweden and Finland. In 1732 a Swedish scientist, Carl Linnaeus, wrote down its rules on a trip there. It belongs to the "tafl" games. Vikings played them more than 1,000 years ago. Tafl pieces have been found in Viking graves.</p>`,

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
        const run = () => TD.guide(steps(), { id: ID }).then(() => { if (guideCorners) { guideCorners = false; render(); } });
        if (guideAsk) { guideAsk = false; setTimeout(run, 300); } else guideCard = TD.offerGuide(ID, run);
      };
      const endGuide = () => { if (guideCard) guideCard.remove(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };
      let G = null; // { players, attIdx, states, moves }
      let sel = -1, flash = '', anim = null;
      let reveal = false; // "Show me" was tapped this turn: the king's way out is drawn in gold
      let guideCorners = false; // the guided turn's last step rings the four corners
      let moving = null, endT = 0; // the move being shown (a Promise), and the win's pending end card
      // A drag that ends (dropped or sent back) can be followed by a click on the redrawn piece; that click is ignored.
      let dragEnd = 0;
      // A phone is too small to share across a table: the far strip is hidden there, so one line serves both.
      const narrow = () => !!(window.matchMedia && matchMedia('(max-width: 520px)').matches);
      // Finish whatever is moving now, so the next tap acts on the board as it is.
      const settle = () => { if (moving) TD.fx.skip(); };
      const timers = [];
      let ui = null;

      const cur = () => G.states[G.states.length - 1];
      const sideP = (side) => G.players[side === 'a' ? G.attIdx : 1 - G.attIdx];
      const roleName = (side) => (side === 'a' ? 'Attackers' : 'Defenders');

      function save() { TD.store.set(ID + ':game', { v: 1, players: G.players, attIdx: G.attIdx, corner: G.corner, n: G.n, face: G.face, moves: G.moves }); }
      function replay(g) {
        const n = g.n === 7 ? 7 : 9;
        const states = [E.init(g.corner, n)], moves = [];
        for (const sm of g.moves || []) {
          const s = states[states.length - 1];
          if (s.result) break;
          const m = E.moves(s).find((x) => x.to === sm.to && x.from === sm.from);
          if (!m) break;
          states.push(E.play(states, m));
          moves.push({ from: m.from, to: m.to });
        }
        return { players: g.players, attIdx: g.attIdx, corner: states[0].corner, n, face: g.face == null ? face : !!g.face, states, moves };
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
          const ap = saved.players[saved.attIdx], dp = saved.players[1 - saved.attIdx];
          root.appendChild(h('div', { class: 'setup card' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, `${saved.n === 7 ? 'Small board. ' : ''}${ap.name} has the attackers and ${dp.name} has the defenders. The king escapes to ${saved.corner ? 'a corner' : 'the edge'}. ${saved.moves.length} moves so far.`),
            h('button', { class: 'btn primary big', onclick: () => { G = saved; drawPlay(); } }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(ID + ':game'); setup(); } }, 'New game')));
          return;
        }
        let side = TD.store.get(ID + ':side', 'd');
        const seg = h('div', { class: 'seg' });
        const drawSeg = () => {
          TD.clear(seg);
          [['a', '⚔️ Attackers'], ['d', '👑 Defenders']].forEach(([k, label]) => seg.appendChild(h('button', {
            class: 'seg-btn' + (side === k ? ' on' : ''),
            onclick: () => { side = k; TD.store.set(ID + ':side', k); drawSeg(); },
          }, label)));
        };
        drawSeg();
        let corner = TD.store.get(ID + ':corner', false);
        let size = TD.store.get(ID + ':size', 7);
        const seg2 = h('div', { class: 'seg' });
        const escBox = h('div', null, h('h3', null, 'The king escapes to'), seg2);
        const sizeNote = h('p', { class: 'muted small mt' });
        const drawSeg2 = () => {
          TD.clear(seg2);
          [[false, 'Any edge square'], [true, 'A corner (harder)']].forEach(([k, label]) => seg2.appendChild(h('button', {
            class: 'seg-btn' + (corner === k ? ' on' : ''),
            onclick: () => { corner = k; TD.store.set(ID + ':corner', k); drawSeg2(); },
          }, label)));
          escBox.classList.toggle('hidden', size === 7);
          sizeNote.textContent = size === 7
            ? 'Small board: 8 attackers, 4 defenders and the king. The king escapes to a corner. About 10 minutes.'
            : 'Big board: 16 attackers, 8 defenders and the king. About 25 minutes.';
        };
        const segSize = h('div', { class: 'seg' });
        const drawSize = () => {
          TD.clear(segSize);
          [[7, 'Small 7×7 (quick)'], [9, 'Big 9×9']].forEach(([k, label]) => segSize.appendChild(h('button', {
            class: 'seg-btn' + (size === k ? ' on' : ''),
            onclick: () => { size = k; TD.store.set(ID + ':size', k); drawSize(); drawSeg2(); },
          }, label)));
        };
        drawSize(); drawSeg2();
        const faceSeg = h('div', { class: 'seg' });
        const drawFace = () => {
          TD.clear(faceSeg);
          [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, label]) => faceSeg.appendChild(h('button', {
            class: 'seg-btn' + (face === v ? ' on' : ''), onclick: () => { face = v; TD.store.set(ID + ':face', v); drawFace(); },
          }, label)));
        };
        drawFace();
        const extra = h('div', null, h('h3', null, 'Board'), segSize, sizeNote,
          h('h3', { class: 'mt' }, 'The first player has the'), seg,
          h('p', { class: 'muted small mt mb' }, 'Attackers always go first. "Play again" swaps sides. First game? Give the child the defenders.'),
          escBox,
          h('h3', { class: 'mt' }, 'How are you sitting?'), faceSeg,
          h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between you. The second player sits at the top. Their banner is turned to face them.'),
          guideBox());
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra }, (ps) => {
          G = replay({ players: ps, attIdx: side === 'a' ? 0 : 1, corner, n: size, face, moves: [] });
          save(); drawPlay(true);
        });
      }

      // ---------- play ----------
      function drawPlay(fresh) {
        TD.clear(root); sel = -1; flash = ''; anim = null;
        setSize(G.n); W = N * S + 2 * P;
        const info = h('div', { class: 'bg-info' });
        const cards = ['a', 'd'].map((side) => {
          const p = sideP(side);
          const nm = h('div', { class: 'nm' }), sub = h('div', { class: 'sub' });
          const el = h('div', { class: 'bg-pl', style: '--pc:' + p.color }, nm, sub);
          info.appendChild(el);
          return { side, el, nm, sub };
        });
        const banner = TD.turnBanner();
        const status = h('div', { class: 'bg-status', 'aria-live': 'polite' });
        const svg = sv('svg', { viewBox: `0 0 ${W} ${W}`, class: 'bg-svg', role: 'img', 'aria-label': 'Tablut board' });
        const undoBtn = twoTap('↶ Take back', 'Tap again to take back', undo);
        const aidOpts = [0, 1].map((k) => G.players[k].name);
        aidOpts.unshift('all'); aidOpts.push('none');
        if (!aidOpts.includes(hintsFor)) hintsFor = 'all';
        const hintBtn = h('button', { class: 'btn ghost', onclick: () => { hintsFor = aidOpts[(aidOpts.indexOf(hintsFor) + 1) % aidOpts.length]; TD.store.set(ID + ':aid', hintsFor); render(); } });
        // Face to face: the player at the top gets a copy of the banner, their own line and their own buttons, turned
        // to face them. Each player's Show moves button switches their own help on or off.
        const own = G.face && !narrow();
        // "Show me" (defenders, when the king has a way out): on the mover's own edge
        const showBtn = () => h('button', { class: 'btn sun hidden', onclick: () => { settle(); reveal = true; sel = -1; flash = ''; TD.sound('tap'); render(); } }, '🔎 Show me');
        const far = G.face ? { banner: TD.turnBanner(), status: h('div', { class: 'bg-status' }), undo: twoTap('↶ Take back', 'Tap again to take back', undo), aid: aidBtn(1), showMe: showBtn() } : null;
        const nearAid = own ? aidBtn(0) : null;
        const showMeBtn = showBtn();
        const newBtn = twoTap('New game', 'Tap again: new game', () => { TD.store.del(ID + ':game'); setup(); });
        const over = h('div', { class: 'bg-over game-over hidden' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { G = replay({ players: G.players, attIdx: 1 - G.attIdx, corner: G.corner, n: G.n, face: G.face, moves: [] }); save(); drawPlay(); } }, 'Play again (swap sides)'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(ID + ':game'); setup(); } }, 'Change players')));
        // Face to face, each player's card sits on their own side: the far player's inside their turned block.
        const farCard = own ? cards.find((c) => sideP(c.side) === G.players[1]) : null;
        if (farCard) info.removeChild(farCard.el);
        const wrap = h('div', { class: 'bg' + (far ? ' face' : '') }, far ? h('div', { class: 'bg-far' }, farCard ? farCard.el : null, far.banner, far.status, h('div', { class: 'bg-ctrl' }, far.showMe, far.undo, far.aid)) : null, info, banner, status,
          h('div', { class: 'bg-board' }, svg),
          h('div', { class: 'bg-ctrl' }, showMeBtn, undoBtn, nearAid || hintBtn, newBtn), over);
        root.appendChild(wrap);
        const board = sv('g', {}, svg);
        board.innerHTML = boardSVG('tbb', sideP('a').color, sideP('d').color, G.corner);
        const layer = sv('g', {}, svg);
        ui = { wrap, cards, banner, status, svg, layer, undoBtn, hintBtn, nearAid, newBtn, showMeBtn, over, far, own };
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
      // The guided turn: the attackers' first slide, the defenders' first slide, then where the king wins.
      function guideSteps() {
        const s = cur(), ap = sideP('a'), dp = sideP('d');
        const far = (pl) => (G.face && pl === G.players[1] ? 'far' : 'near');
        const ms = E.moves(s);
        // a slide of two or more squares shows that pieces go as far as they like
        const m = ms.find((x) => Math.abs(x.to - x.from) >= 2 && Math.abs(x.to - x.from) < G.n) || ms[0];
        // The defenders' answer: a long slide that no attacker can sandwich next turn
        const s1 = E.apply(s, m);
        const safe = (dm) => {
          const s2 = E.apply(s1, dm);
          return !E.moves(s2).some((am) => { const b = s2.b.slice(); b[am.to] = b[am.from]; b[am.from] = '.'; return E.captures(b, 'a', am.to, s2.corner).includes(dm.to); });
        };
        const dms = E.moves(s1).filter((x) => s1.b[x.from] === 'd').sort((a, b) => Math.abs(b.to - b.from) % G.n + Math.floor(Math.abs(b.to - b.from) / G.n) - (Math.abs(a.to - a.from) % G.n + Math.floor(Math.abs(a.to - a.from) / G.n)));
        const dm = dms.find(safe) || dms[0] || E.moves(s1)[0];
        const hit = (p) => () => ui && ui.layer.querySelector('[data-hit="' + p + '"]');
        const corner = CORNERS[3];
        const steps = [
          { target: forP(ap, hit(m.from)), facing: far(ap), text: ap.name + ', you have the attackers ⚔️. Attackers go first. Tap this piece.' },
          { target: forP(ap, hit(m.to)), facing: far(ap), text: 'Pieces slide in a straight line, as far as you like. Tap the glowing square.' },
        ];
        if (dm) steps.push(
          { target: forP(dp, hit(dm.from)), facing: far(dp), text: dp.name + ', your go with the defenders 👑. Tap this piece.' },
          { target: forP(dp, hit(dm.to)), facing: far(dp), text: 'Slide it to the glowing square. Watch out: a piece with an attacker on each side is taken.' });
        if (s.corner) steps.push({ target: forP(dp, () => { if (!guideCorners) { guideCorners = true; render(); } return hit(corner)(); }), facing: far(dp), next: true,
          text: 'The king 👑 wins here, or in any corner with a gold ring. Trap an enemy piece between two of yours to take it.' });
        else steps.push({ target: forP(dp, () => ui && ui.svg), facing: far(dp), next: true, text: 'The king 👑 wins on any edge square. Trap an enemy piece between two of yours to take it.' });
        return steps;
      }

      // dropped: the piece was dragged there, so it only settles in place
      function doMove(m, dropped) {
        settle();
        G.states.push(E.play(G.states, m));
        G.moves.push({ from: m.from, to: m.to });
        sel = -1; flash = ''; reveal = false;
        anim = Object.assign({ dropped: !!dropped }, m);
        const s = cur();
        if (s.result) { TD.store.del(ID + ':game'); render(); finish(); }
        else { save(); render(); }
      }
      function undo() {
        if (G.states.length < 2) return;
        settle(); clearTimeout(endT);
        G.states.pop(); G.moves.pop();
        sel = -1; flash = 'Move taken back. Tap a piece to move.'; anim = null; reveal = false;
        TD.sound('slide');
        save(); render();
      }
      function finish() {
        const r = cur().result;
        if (G.announced) return; // undo then win again: celebrate once per game
        G.announced = true;
        const n = G.states.length;
        const show = () => {
          if (!ui || G.states.length !== n) return; // taken back meanwhile
          // The win is seen on the board first: the king who escaped, or the attackers round the caught king.
          const s = cur();
          if (!r.draw) {
            const K = s.b.indexOf('k');
            let lit = [];
            if (r.winner === 'd' && K >= 0) lit = [pieceAt(K)];
            else if (r.winner === 'a' && K >= 0) lit = [K - G.n, K - 1, K + 1, K + G.n].filter((q) => q >= 0 && q < s.b.length && s.b[q] === 'a' && Math.abs((q % G.n) - (K % G.n)) <= 1).map(pieceAt).concat([pieceAt(K)]);
            lit = lit.filter(Boolean);
            if (lit.length) { TD.fx.glowLine(lit, null, { sound: 'chime' }); TD.fx.burst(lit[lit.length - 1], sideP(r.winner).color); }
            else TD.sound('chime');
          }
          const t = setTimeout(() => {
            if (!ui || G.states.length !== n) return;
            if (r.draw) { TD.gameOver({ title: "It's a draw", sub: r.why, color: '#66707a', winner: null, players: G.players }); drawEmoji(); }
            else TD.gameOver({ title: sideP(r.winner).name + ' wins!', sub: sideP(r.winner).name + ' had the ' + roleName(r.winner).toLowerCase() + '. ' + r.why + ' It took ' + G.moves.length + ' moves.', color: sideP(r.winner).color, winner: sideP(r.winner), players: G.players });
          }, r.draw ? 300 : 900);
          endT = t;
          timers.push(() => clearTimeout(t));
        };
        Promise.resolve(moving).then(show);
      }

      // A draw gets a handshake on the end card, not a party popper.
      const drawEmoji = () => { const e = document.querySelector('.td-over .celebrate-emoji'); if (e) e.textContent = '🤝'; };
      const pieceAt = (p) => ui && ui.layer.querySelector(`.tb-pt[data-hit="${p}"] .pc`);
      const ptAt = (p) => ui && ui.layer.querySelector(`.tb-pt[data-hit="${p}"]`);
      // Not allowed: the piece gives a small shake (just a sound with reduced motion); the reason is in the status line.
      const nope = (el) => { if (el && !TD.fx.still()) TD.fx.shake(el, { sound: 'nope' }); else TD.sound('nope'); };
      const whyNot = (p) => (p === T ? 'Only the king may stop on the throne.' : G.corner && isCorner(p) ? 'Only the king may go into a corner.' : 'Pieces slide in a straight line over empty squares.');

      function onTap(p) {
        const s = cur();
        if (s.result) return;
        settle();
        const ms = E.moves(s);
        if (mine(s.turn, s.b[p])) {
          sel = sel === p ? -1 : p;
          const stuck = sel >= 0 && !ms.some((m) => m.from === p);
          flash = stuck ? 'That piece is blocked in. Pick another.' : '';
          render();
          if (stuck) nope(pieceAt(p)); else TD.sound('tap');
          return;
        }
        if (sel >= 0) {
          const m = ms.find((x) => x.from === sel && x.to === p);
          if (m) { doMove(m); return; }
          flash = whyNot(p) + ' Tap another square.';
          render(); nope(pieceAt(sel)); return;
        }
        flash = 'Tap one of your own pieces first.';
        render(); nope(pieceAt(p));
      }

      // What the last move caught, by whom: "Appa sandwiched a defender."
      function news(s) {
        const lc = s.last ? s.last.caps.length : 0;
        if (!lc || G.states.length < 2) return '';
        const by = s.turn === 'a' ? 'd' : 'a', what = by === 'a' ? 'defender' : 'attacker';
        return `${TD.esc(sideP(by).name)} sandwiched ${lc === 1 ? 'a ' + what : lc + ' ' + what + 's'}.`;
      }
      function statusHTML(s) {
        if (s.result) return TD.esc(s.result.why);
        const parts = [];
        if (flash) parts.push(TD.esc(flash));
        else {
          if (news(s)) parts.push(news(s));
          parts.push(sel >= 0 ? 'Tap a square to slide there.' : s.turn === 'a' ? 'Tap an attacker, then tap where it goes. Or drag it.' : 'Tap a defender or the king, then tap where it goes. Or drag it.');
        }
        if (hints && !flash) {
          // Questions, not answers: the hint says where to look, she finds the move.
          const esc = E.kingCanEscape(s), where = s.corner ? 'a corner' : 'the edge';
          if (esc && s.turn === 'a') parts.push(`<span class="warn">Can the king reach ${where} next turn? Look along his row and column.</span>`);
          else if (esc && s.turn === 'd') parts.push(reveal ? '<span class="good">The gold path is the king\'s way out.</span>' : `<span class="good">Can the king reach ${where} this move?</span>`);
          else if (E.kingPressure(s.b, s.corner) === 3) parts.push(s.turn === 'a' ? '<span class="warn">The king is blocked on three sides. Can you close the last one?</span>' : '<span class="warn">The king is blocked on three sides. Can you keep the last one open?</span>');
        }
        if (s.quiet >= QUIET_WARN) parts.push(`No capture for ${s.quiet} moves. At ${QUIET_DRAW} it is a draw.`);
        return parts.join(' ');
      }
      // The line for the player who is waiting: no hints meant for the other side.
      function waitHTML(s) {
        const parts = [];
        if (news(s)) parts.push(news(s));
        parts.push(`Wait for ${TD.esc(sideP(s.turn).name)}'s move.`);
        if (s.quiet >= QUIET_WARN) parts.push(`No capture for ${s.quiet} moves. At ${QUIET_DRAW} it is a draw.`);
        return parts.join(' ');
      }

      function render() {
        if (!ui) return;
        const s = cur();
        const turnSide = s.result ? null : s.turn;
        hints = hintsFor === 'all' || hintsFor === sideP(s.turn).name;
        ui.cards.forEach((c) => {
          const p = sideP(c.side);
          c.nm.textContent = (c.side === 'a' ? '⚔️ ' : '👑 ') + p.name;
          const nA = LAYOUT[G.n].att.length, nD = LAYOUT[G.n].def.length;
          c.sub.textContent = c.side === 'a'
            ? `Attackers · ${nA - s.lostA} ⚔️ left · caught ${s.lostD}`
            : `Defenders · ${nD - s.lostD} + king 👑 · caught ${s.lostA}`;
          c.el.classList.toggle('on', c.side === turnSide);
        });
        if (s.result) {
          if (s.result.draw) ui.banner.set(null, "It's a draw");
          else ui.banner.set(sideP(s.result.winner), sideP(s.result.winner).name + ' wins with the ' + roleName(s.result.winner).toLowerCase() + '!');
        } else ui.banner.set(sideP(s.turn), `${sideP(s.turn).name}'s turn · ${roleName(s.turn)}`);
        // Each player reads their own line: the mover gets the hints, the other player is asked to wait.
        const mover = s.result ? -1 : G.players.indexOf(sideP(s.turn));
        const msg = statusHTML(s), wait = waitHTML(s);
        const split = !!ui.far && !narrow();
        ui.status.innerHTML = split && mover === 1 ? wait : msg;
        ui.status.classList.toggle('wait', split && mover === 1);
        ui.over.classList.toggle('hidden', !s.result);
        // Once the game is over, the next game comes first: in-play buttons step aside, Take back stays.
        ui.wrap.classList.toggle('done', !!s.result);
        [ui.hintBtn, ui.nearAid, ui.newBtn, ui.far && ui.far.aid].forEach((b) => { if (b) b.classList.toggle('hidden', !!s.result); });
        // "Show me" for the defenders when the king has a way out, on the mover's own edge
        const canShow = hints && !reveal && !s.result && sel < 0 && s.turn === 'd' && E.kingCanEscape(s);
        ui.showMeBtn.classList.toggle('hidden', !(canShow && !(split && mover === 1)));
        if (ui.far) ui.far.showMe.classList.toggle('hidden', !(canShow && split && mover === 1));
        ui.undoBtn.disabled = G.states.length < 2;
        ui.hintBtn.textContent = '💡 Show moves: ' + (hintsFor === 'all' ? 'everyone' : hintsFor === 'none' ? 'nobody' : hintsFor);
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
        drawPieces(s);
      }

      function drawPieces(s) {
        const L = ui.layer;
        settle();
        TD.fx.undrag(L);
        while (L.firstChild) L.removeChild(L.firstChild);
        const ms = s.result ? [] : E.moves(s);
        const lm = s.last;
        if (lm) {
          sv('rect', { x: X(lm.from) - S / 2 + 4, y: Y(lm.from) - S / 2 + 4, width: S - 8, height: S - 8, rx: 8, fill: 'none', stroke: '#4a2f17', 'stroke-width': 3, 'stroke-dasharray': '5 5', opacity: 0.6 }, L);
          sv('rect', { x: X(lm.to) - S / 2 + 2, y: Y(lm.to) - S / 2 + 2, width: S - 4, height: S - 4, rx: 8, fill: '#fff3c4', opacity: 0.7 }, L);
          // a faint ✕ where a sandwiched piece was taken, until the next move
          for (const c of lm.caps) { const x = X(c), y = Y(c); sv('path', { d: `M${x - 12} ${y - 12}L${x + 12} ${y + 12}M${x + 12} ${y - 12}L${x - 12} ${y + 12}`, stroke: '#b3261e', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.6 }, L); }
        }
        // the guided turn's last step: a gold ring on each corner, where the king wins
        if (guideCorners) for (const c of CORNERS) sv('rect', { x: X(c) - S / 2 + 1, y: Y(c) - S / 2 + 1, width: S - 2, height: S - 2, rx: 9, fill: 'none', stroke: '#f2b632', 'stroke-width': 5 }, L);
        // "Show me": the king's clear lanes to the goal, dotted in gold
        if (reveal && hints && !s.result && s.turn === 'd') {
          const K = s.b.indexOf('k');
          for (const m of ms) if (m.from === K && goal(s, m.to)) {
            sv('line', { x1: X(K), y1: Y(K), x2: X(m.to), y2: Y(m.to), stroke: '#f2b632', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': '2 14', opacity: 0.95 }, L);
            sv('rect', { x: X(m.to) - S / 2 + 3, y: Y(m.to) - S / 2 + 3, width: S - 6, height: S - 6, rx: 8, fill: 'none', stroke: '#f2b632', 'stroke-width': 4 }, L);
          }
        }
        if (sel >= 0) {
          sv('circle', { cx: X(sel), cy: Y(sel), r: 28, fill: 'none', stroke: '#ffd23f', 'stroke-width': 6, class: 'sel-ring' }, L);
          if (hints) {
            const color = sideP(s.turn).color;
            // Dots show where the piece can slide. Which slide captures or escapes is for the player to spot.
            for (const m of ms) if (m.from === sel) sv('circle', { cx: X(m.to), cy: Y(m.to), r: 10, fill: color, opacity: 0.85, stroke: '#fff', 'stroke-width': 3 }, L);
          }
        }
        // One group per square: a clear hit square and the piece on it. Taps, the guided turn and drags all use it.
        for (let p = 0; p < NP; p++) {
          const g = sv('g', { class: 'tb-pt', 'data-hit': p }, L);
          let html = `<rect x="${X(p) - S / 2}" y="${Y(p) - S / 2}" width="${S}" height="${S}" fill="transparent" class="bg-hit"/>`;
          if (s.b[p] !== '.') html += pieceSVG('tbb', s.b[p], p, `class="pc" data-p="${p}" data-td-shape="circle"`);
          g.innerHTML = html;
          g.addEventListener('click', () => { if (performance.now() - dragEnd > 350) onTap(p); });
        }
        ui.svg.style.setProperty('--td-legal', sideP(s.turn).color);
        ui.svg.classList.toggle('nohint', !hints);
        // Drag: the side to move drags a piece; the squares it may slide to are ringed (not with Show moves off).
        if (!s.result) {
          for (let p = 0; p < NP; p++) {
            if (!mine(s.turn, s.b[p])) continue;
            const to = ms.filter((m) => m.from === p);
            // The legal square under the finger, if any. td-fx clears the hover just before 'dragend' fires, in the same
            // moment; a square left within the last 60 ms still counts as the drop.
            let over = null, was = null, offAt = 0;
            const why = () => (!to.length ? 'That piece is blocked in. Pick another.' : 'Pieces slide in a straight line over empty squares.');
            const d = TD.fx.drag(ptAt(p), {
              targets: () => to.map((m) => ptAt(m.to)),
              onStart: () => { over = was = null; settle(); },
              onHover: (t) => { if (!t) { was = over; offAt = performance.now(); } over = t; },
              onDrop: (t) => { dragEnd = performance.now(); const m = to.find((x) => x.to === +t.dataset.hit); if (m) doMove(m, true); },
              onCancel: () => { dragEnd = performance.now(); flash = why(); TD.sound('nope'); render(); },
            });
            // Dropped off every legal square: the reason shows at once, while the piece glides back.
            if (d && d.draggable && d.draggable.addEventListener) d.draggable.addEventListener('dragend', () => {
              if (over || (was && performance.now() - offAt < 60)) return;
              const mover = G.players.indexOf(sideP(s.turn)), split = !!ui.far && !narrow();
              (split && mover === 1 ? ui.far.status : ui.status).textContent = why();
            });
          }
        }
        // Show the move just made: the slide, then each captured piece flies to the capturing player's card.
        if (anim) {
          const m = anim, el = pieceAt(m.to);
          anim = null;
          if (!el) return;
          const prev = G.states.length > 1 ? G.states[G.states.length - 2] : null;
          let capBr = null;
          const all = [m.dropped ? TD.fx.land(el, { sound: 'place' }) : TD.fx.move(el, null, { from: TD.fx.where(ptAt(m.from)), sound: 'slide' })];
          if (prev && lm && lm.caps.length) {
            // The sandwich, drawn: a gold bracket from the piece that moved, through the caught square, to the piece
            // (or the throne or corner) on the other side. It fades after a moment; the ✕ stays until the next move.
            const br = sv('g', { 'pointer-events': 'none' }, L);
            for (const c of lm.caps) {
              const f = 2 * c - m.to, x1 = X(m.to), y1 = Y(m.to), x2 = X(f), y2 = Y(f);
              const ux = Math.sign(x2 - x1), uy = Math.sign(y2 - y1), r = 27, a = [x1 + ux * r, y1 + uy * r], b = [x2 - ux * r, y2 - uy * r];
              const tick = ([x, y]) => `M${x - uy * 16} ${y - ux * 16}L${x + uy * 16} ${y + ux * 16}`;
              sv('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}${tick(a)}${tick(b)}`, stroke: '#7a5400', 'stroke-width': 11, 'stroke-linecap': 'round', fill: 'none', opacity: 0.35 }, br);
              sv('path', { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}${tick(a)}${tick(b)}`, stroke: '#f2b632', 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }, br);
            }
            capBr = br;
            const tray = ui.cards.find((c) => c.side === prev.turn).el;
            lm.caps.forEach((c, k) => {
              const gh = sv('g', { 'pointer-events': 'none' }, L);
              gh.innerHTML = pieceSVG('tbb', prev.b[c], c, 'class="pc" data-td-shape="circle"');
              all.push(TD.fx.wait((m.dropped ? 60 : 260) + k * 90).then(() => TD.fx.capture(gh.firstChild, tray, { sound: k ? null : 'capture' })).then(() => gh.remove()));
            });
          }
          const done = Promise.all(all).then(() => { if (moving === done) moving = null; });
          moving = done;
          // The bracket stays 800 ms after the caught piece has flown off, then fades. With reduced motion it simply
          // stays until the next move.
          const br = capBr; capBr = null;
          if (br && !TD.fx.still() && window.gsap) done.then(() => {
            const t = setTimeout(() => { if (br.isConnected) window.gsap.to(br, { opacity: 0, duration: 0.3, onComplete: () => br.remove() }); }, 800);
            timers.push(() => clearTimeout(t));
          });
        }
      }
      setup();
      return () => { timers.forEach((f) => f()); settle(); if (ui) TD.fx.undrag(ui.layer); endGuide(); };
    },
  });
})();
