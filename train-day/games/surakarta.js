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
${g} .bg{display:grid;gap:10px;grid-template-columns:minmax(0,1fr);grid-template-areas:"info" "banner" "status" "board" "ctrl" "over";max-width:680px;margin:0 auto}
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
${g} .bg-svg{width:min(100%,calc(100dvh - 350px),640px);height:auto;display:block;touch-action:manipulation}
${g} .bg-ctrl{grid-area:ctrl;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
${g} .bg-ctrl .btn{min-height:44px;padding:8px 14px}
${g} .bg-ctrl .btn.armed{background:#fff0ea;border-color:var(--coral);color:#8a2d0e;box-shadow:0 3px 0 var(--coral)}
${g} .bg-ctrl .btn.on{background:#e3f3ef;border-color:var(--leaf);color:#145c41;box-shadow:0 3px 0 var(--leaf)}
${g} .bg-over{grid-area:over}
${g} .bg-hit{cursor:pointer}
${g} .pc{transform-box:fill-box;transform-origin:center}
${g} .sel-ring{animation:sk-pulse 1.2s ease-in-out infinite}
${g} .can-cap{animation:sk-pulse 1.6s ease-in-out infinite}
@keyframes sk-pulse{0%,100%{opacity:1}50%{opacity:.4}}
@media (max-width:520px){ ${g} .bg{gap:7px} ${g} .bg-pl{padding:5px 8px} }
@media (orientation:landscape) and (min-width:900px){
 ${g} .bg{max-width:none;grid-template-columns:auto minmax(260px,1fr);grid-template-areas:"board info" "board banner" "board status" "board ctrl" "board over" "board .";grid-template-rows:auto auto auto auto auto 1fr;align-items:start;column-gap:18px}
 ${g} .bg-info{flex-direction:column}
 ${g} .bg-svg{width:min(calc(100dvh - 130px),calc(100vw - 380px),640px)}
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
      <h3>What you need</h3>
      <p>Two players and this iPad. Each player has 12 pieces in their colour.</p>
      <h3>Goal</h3>
      <p>Capture all of the other player's pieces, or have more pieces than them when the game stops.</p>
      <h3>Setting up</h3>
      <p>The board has 36 <b>points</b> where lines cross. Two of the lines in each direction are joined at the corners by <b>loops</b>. The purple lines and the 4 small loops make one long track, called a <b>circuit</b>. The blue lines and the 4 big loops make a second circuit. The pieces start on the two rows nearest each player.</p>
      ${DIAG_SETUP}
      <h3>On your turn</h3>
      <ol>
        <li>Players take turns. The first player is shown on the coloured banner.</li>
        <li>Tap one of your pieces, then tap where it goes. You do one of two things:</li>
        <li><b>Step:</b> move one point in any of the 8 directions (straight or slanted) to an empty point.</li>
        <li><b>Capture:</b> travel along a purple or blue line as far as you like, go round <b>at least one loop</b>, and land on an enemy piece. That piece is taken off the board.</li>
        <li>On a capture trip every point on the way must be empty. Your own starting point counts as empty, so the path may cross it. You may go round more than one loop.</li>
        <li>Capturing is never a must. You choose.</li>
      </ol>
      <h3>Example</h3>
      <p>A step can go to any of the 8 points around a piece:</p>
      ${DIAG_STEP}
      <p>Here the orange piece slides left along the blue line, goes round the big top-left loop, and comes down the blue line onto the green piece. The green piece is captured.</p>
      ${DIAG_CAP}
      <p>In the game, "Show moves" puts dots where the chosen piece can step, rings the enemy pieces it can capture, and draws the track it would take. When you have a capture somewhere, the iPad asks if you can find it. Look first. If you are stuck, tap <b>Show me</b> and the pieces that can capture will pulse.</p>
      <h3>How to win</h3>
      <ul>
        <li>Capture every piece of the other player.</li>
        <li>Or stop early: if you both agree, tap "Stop and count" twice. The player with more pieces left wins.</li>
        <li>If 80 moves go by with no capture, the game stops and the pieces are counted. Equal pieces is a draw.</li>
      </ul>
      <h3>Tips</h3>
      <ul>
        <li>Before every move, trace the lines from the enemy pieces that are on a track. Is any of your pieces at the end of one?</li>
        <li>A piece standing on a track blocks it, for both players. Use your own pieces as walls.</li>
        <li>The four corner points are on no circuit. A piece there cannot be captured, but it cannot capture either.</li>
        <li>Clear your own pieces off a line to open it for a long capture.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>The adult plays with fewer pieces: they promise never to move the two pieces on the corner points of their back row. Those pieces sit on no circuit, so the adult attacks with only 10. For a bigger handicap, the child may also use Undo to take back a move whenever they like.</p>
      <h3>Where it comes from</h3>
      <p>Surakarta is named after a city on the island of Java, in Indonesia. In Java it is also called "permainan", which means "game". Nobody knows exactly how old it is. The board is easy to draw with a pencil, so you can play it on paper with coins or buttons too.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Make captures go round at least two loops. Does the game get slower or more clever?</li>
        <li>Play to "first to 6 captures". Is it more exciting than capturing everything?</li>
      </ul>`,

    _engine: E,

    mount(root) {
      const { h } = TD;
      injectCSS();
      let hints = TD.store.get(ID + ':hints', true);
      let G = null; // { players, first, states, moves }
      let sel = -1, flash = '', busy = false, raf = 0, reveal = false; // reveal: "Show me" was tapped this turn
      const timers = [];
      let ui = null;

      const cur = () => G.states[G.states.length - 1];

      function save() { TD.store.set(ID + ':game', { v: 1, players: G.players, first: G.first, moves: G.moves }); }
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
        return { players: g.players, first: g.first || 0, states, moves };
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
          if (busy) return;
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
            h('h2', null, 'Game in progress'),
            h('p', null, `${saved.players[0].name} has ${s.cnt[0]} pieces and ${saved.players[1].name} has ${s.cnt[1]}. ${saved.moves.length} moves so far.`),
            h('button', { class: 'btn primary big', onclick: () => { G = saved; drawPlay(); } }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(ID + ':game'); setup(); } }, 'New game')));
          return;
        }
        const extra = h('p', { class: 'muted small' }, 'The first player sits at the bottom edge of the board and goes first. "Play again" lets the other player start.');
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra }, (ps) => {
          G = replay({ players: ps, first: 0, moves: [] });
          save(); drawPlay();
        });
      }

      // ---------- play ----------
      function drawPlay() {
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
        const undoBtn = twoTap('↶ Undo', 'Tap again to undo', undo);
        const hintBtn = h('button', { class: 'btn ghost', onclick: () => { hints = !hints; TD.store.set(ID + ':hints', hints); render(); } });
        const stopBtn = twoTap('Stop and count', 'Both agree? Tap again', stopCount);
        const showMeBtn = h('button', { class: 'btn sun hidden', onclick: () => { if (busy) return; reveal = true; sel = -1; flash = ''; TD.beep('tick'); render(); } }, '🔎 Show me');
        const newBtn = twoTap('New game', 'Tap again: new game', () => { TD.store.del(ID + ':game'); setup(); });
        const over = h('div', { class: 'bg-over game-over hidden' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { G = replay({ players: G.players, first: 1 - G.first, moves: [] }); save(); drawPlay(); } }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(ID + ':game'); setup(); } }, 'Change players')));
        root.appendChild(h('div', { class: 'bg' }, info, banner, status,
          h('div', { class: 'bg-board' }, svg),
          h('div', { class: 'bg-ctrl' }, showMeBtn, undoBtn, hintBtn, stopBtn, newBtn), over));
        const board = sv('g', {}, svg);
        board.innerHTML = boardSVG('skb', G.players[0].color, G.players[1].color);
        const layer = sv('g', {}, svg);
        const fx = sv('g', {}, svg);
        ui = { cards, banner, status, svg, layer, fx, undoBtn, hintBtn, stopBtn, newBtn, showMeBtn, over };
        render();
      }

      function doMove(m) {
        const prev = cur();
        G.states.push(E.play(G.states, m));
        G.moves.push({ from: m.from, to: m.to });
        sel = -1; flash = ''; reveal = false;
        const s = cur();
        if (s.result) TD.store.del(ID + ':game'); else save();
        const pts = m.path ? pathGeom(m.path) : [[X(m.from), Y(m.from)], [X(m.to), Y(m.to)]];
        animate(prev, m, pts, () => {
          TD.beep(m.cap ? 'good' : 'tick');
          render();
          if (s.result) finish();
        });
      }

      // Slide the piece along pts (a capture travels the track and round the loops), leaving a trail.
      function animate(prev, m, pts, done) {
        busy = true; ui.svg.setAttribute('data-busy', '1');
        drawPieces(prev, m.from);
        const side = prev.turn, color = G.players[side].color;
        const fx = ui.fx;
        while (fx.firstChild) fx.removeChild(fx.firstChild);
        const lens = [0];
        for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const total = lens[lens.length - 1] || 1;
        const loopMarks = [];
        if (m.path) {
          let k = 0; // index into pts: a loop adds 36 points, a straight step adds 1
          for (let i = 1; i < m.path.length; i++) {
            if (m.path[i].loop) { loopMarks.push(lens[k] + 1); k += 36; } else k += 1;
          }
        }
        const trail = m.cap ? sv('path', { d: polyD(pts), stroke: color, 'stroke-width': 10, 'stroke-opacity': 0.75, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': `${total} ${total}`, 'stroke-dashoffset': total }, fx) : null;
        const mover = sv('g', {}, fx);
        mover.innerHTML = pieceSVG('skb', side, 0, 0);
        const dur = m.cap ? Math.max(700, total / 0.5) : 220;
        const t0 = performance.now();
        let beeped = 0;
        const step = (now) => {
          const t = Math.min(1, (now - t0) / dur);
          const e = m.cap ? (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) : 1 - (1 - t) * (1 - t);
          const dist = e * total;
          let i = 1;
          while (i < lens.length - 1 && lens[i] < dist) i++;
          const seg = lens[i] - lens[i - 1] || 1, f = Math.max(0, Math.min(1, (dist - lens[i - 1]) / seg));
          const x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f;
          mover.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
          if (trail) trail.setAttribute('stroke-dashoffset', (total - dist).toFixed(1));
          while (beeped < loopMarks.length && dist >= loopMarks[beeped]) { beeped++; TD.beep('tick'); }
          if (t < 1) raf = requestAnimationFrame(step);
          else {
            raf = 0; busy = false; ui.svg.removeAttribute('data-busy');
            while (fx.firstChild) fx.removeChild(fx.firstChild);
            done();
          }
        };
        raf = requestAnimationFrame(step);
      }

      function undo() {
        if (busy || G.states.length < 2) return;
        G.states.pop(); G.moves.pop();
        sel = -1; flash = 'Move taken back.'; reveal = false;
        save(); render();
      }
      function stopCount() {
        const s = cur();
        if (busy || s.result) return;
        G.states.push(E.stop(s)); G.moves.push({ stop: true });
        TD.store.del(ID + ':game');
        render(); finish();
      }
      function finish() {
        const r = cur().result;
        if (G.announced) return; // undo then win again: celebrate once per game
        G.announced = true;
        const t = setTimeout(() => {
          if (r.draw) TD.gameOver({ title: "It's a draw", sub: r.why, color: '#66707a' });
          else TD.gameOver({ title: G.players[r.winner].name + ' wins!', sub: r.why, color: G.players[r.winner].color });
        }, 400);
        timers.push(() => clearTimeout(t));
      }

      function onTap(p) {
        const s = cur();
        if (s.result || busy) return;
        const ms = E.moves(s);
        const me = String(s.turn);
        if (sel >= 0) {
          const m = ms.find((x) => x.from === sel && x.to === p);
          if (m) { doMove(m); return; }
        }
        if (s.b[p] === me) {
          sel = sel === p ? -1 : p;
          flash = sel >= 0 && !ms.some((m) => m.from === p) ? 'That piece cannot move. Pick another.' : '';
          TD.beep('tick');
          render(); return;
        }
        if (sel >= 0) {
          flash = s.b[p] === '.' ? 'A step goes to one of the 8 points next to your piece.' : 'To capture, the piece must travel along a line and round a loop, with nothing in the way.';
          TD.beep('bad'); render(); return;
        }
        flash = 'Tap one of your own pieces first.';
        render();
      }

      function statusHTML(s) {
        if (s.result) return TD.esc(s.result.why);
        const parts = [];
        if (flash) parts.push(TD.esc(flash));
        if (s.passed) parts.push(`${TD.esc(G.players[1 - s.turn].name)} has no moves: pass.`);
        if (!flash) {
          if (s.last && s.last.cap) parts.push('Captured!');
          // Questions first. The pulsing rings only come after "Show me".
          const tips = [];
          if (hints && sel < 0 && E.moves(s).some((m) => m.cap)) tips.push(reveal ? '<span class="good">The pulsing pieces can capture.</span>' : '<span class="good">You have a capture. Can you find it?</span>');
          if (hints && E.moves(s, 1 - s.turn).some((m) => m.cap)) tips.push('<span class="warn">One of your pieces is in danger. Which one?</span>');
          if (sel >= 0) parts.push('Tap a dot to step, or a ringed piece to capture.');
          else if (!tips.length) parts.push('Tap a piece. Step one point, or travel round a loop to capture.');
          parts.push(...tips);
        }
        if (s.quiet >= QUIET_WARN) parts.push(`<span class="warn">No capture for ${s.quiet} moves. At ${QUIET_END} the pieces are counted.</span>`);
        return parts.join(' ');
      }

      function render() {
        if (!ui) return;
        const s = cur();
        const turnSide = s.result ? -1 : s.turn;
        ui.cards.forEach((c) => {
          const p = G.players[c.side];
          c.nm.textContent = p.name + (c.side === 0 ? ' · bottom' : ' · top');
          c.sub.textContent = `${s.cnt[c.side]} pieces · caught ${12 - s.cnt[1 - c.side]}`;
          c.el.classList.toggle('on', c.side === turnSide);
        });
        if (s.result) {
          if (s.result.draw) ui.banner.set(null, "It's a draw");
          else ui.banner.set(G.players[s.result.winner], G.players[s.result.winner].name + ' wins!');
        } else ui.banner.set(G.players[s.turn], `${G.players[s.turn].name}'s turn`);
        ui.status.innerHTML = statusHTML(s);
        ui.over.classList.toggle('hidden', !s.result);
        ui.undoBtn.disabled = G.states.length < 2;
        ui.stopBtn.disabled = !!s.result;
        ui.hintBtn.textContent = 'Show moves: ' + (hints ? 'On' : 'Off');
        ui.showMeBtn.classList.toggle('hidden', !(hints && !reveal && !s.result && sel < 0 && E.moves(s).some((m) => m.cap)));
        ui.hintBtn.classList.toggle('on', hints);
        drawPieces(s, -1);
      }

      function drawPieces(s, hide) {
        const L = ui.layer;
        while (L.firstChild) L.removeChild(L.firstChild);
        const ms = s.result || hide >= 0 ? [] : E.moves(s);
        const lm = hide >= 0 ? null : s.last;
        if (lm) {
          if (lm.cap && lm.path) sv('path', { d: polyD(pathGeom(lm.path)), stroke: G.players[s.passed ? s.turn : 1 - s.turn].color, 'stroke-width': 6, 'stroke-opacity': 0.3, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, L);
          sv('circle', { cx: X(lm.from), cy: Y(lm.from), r: 14, fill: 'none', stroke: '#4a2f17', 'stroke-width': 3, 'stroke-dasharray': '5 5', opacity: 0.65 }, L);
          sv('circle', { cx: X(lm.to), cy: Y(lm.to), r: 29, fill: '#fff3c4', opacity: 0.75 }, L);
        }
        const color = s.result ? '#888' : G.players[s.turn].color;
        if (sel >= 0 && hints) for (const m of ms) if (m.from === sel && m.cap)
          sv('path', { d: polyD(pathGeom(m.path)), stroke: color, 'stroke-width': 8, 'stroke-opacity': 0.7, fill: 'none', 'stroke-dasharray': '2 11', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, L);
        let html = '';
        for (let p = 0; p < NP; p++) if (s.b[p] !== '.' && p !== hide) html += pieceSVG('skb', s.b[p], X(p), Y(p), `class="pc" data-p="${p}"`);
        sv('g', {}, L).innerHTML = html;
        if (hints && reveal && sel < 0 && !s.result && hide < 0) {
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
        for (let p = 0; p < NP; p++) {
          const hit = sv('rect', { x: X(p) - S / 2, y: Y(p) - S / 2, width: S, height: S, fill: 'transparent', class: 'bg-hit', 'data-hit': p }, L);
          hit.addEventListener('click', () => onTap(p));
        }
      }

      setup();
      return () => { timers.forEach((f) => f()); if (raf) cancelAnimationFrame(raf); };
    },
  });
})();
