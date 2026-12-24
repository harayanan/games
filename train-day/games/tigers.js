// games/tigers.js — Tigers and Goats (Bagh-Chal), pass-the-iPad, 2 players.
// Engine (E) is pure and exposed as _engine for headless self-play tests.
(function () {
  'use strict';
  const ID = 'tigers';
  const N = 5, NP = 25, GOATS = 20, WIN_CAPS = 5, QUIET_DRAW = 100, QUIET_WARN = 80;

  // ---------- board geometry ----------
  const rc = (p) => [Math.floor(p / N), p % N];
  const at = (r, c) => (r < 0 || c < 0 || r >= N || c >= N ? -1 : r * N + c);
  const hasDiag = (p) => { const [r, c] = rc(p); return (r + c) % 2 === 0; };
  const STEPS = [], JUMPS = [];
  for (let p = 0; p < NP; p++) {
    const [r, c] = rc(p);
    const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    if (hasDiag(p)) dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    STEPS[p] = []; JUMPS[p] = [];
    for (const [dr, dc] of dirs) {
      const a = at(r + dr, c + dc);
      if (a < 0) continue;
      STEPS[p].push(a);
      const b = at(r + 2 * dr, c + 2 * dc);
      if (b >= 0) JUMPS[p].push([a, b]);
    }
  }
  // Board lines as point pairs (used by the game board and the rule-book pictures).
  const LINES = [];
  for (let i = 0; i < N; i++) { LINES.push([at(i, 0), at(i, 4)], [at(0, i), at(4, i)]); }
  LINES.push([at(0, 0), at(4, 4)], [at(0, 4), at(4, 0)], [at(0, 2), at(2, 0)], [at(2, 0), at(4, 2)], [at(4, 2), at(2, 4)], [at(2, 4), at(0, 2)]);

  // ---------- rules engine ----------
  const canTigerMove = (b, p) => STEPS[p].some((q) => b[q] === '.') || JUMPS[p].some(([a, q]) => b[a] === 'g' && b[q] === '.');
  const E = {
    init(need) {
      const b = Array(NP).fill('.');
      [0, 4, 20, 24].forEach((p) => (b[p] = 't'));
      return { b, need: need || WIN_CAPS, hand: GOATS, cap: 0, turn: 'g', quiet: 0, last: null, passed: false, result: null };
    },
    moves(s, side) {
      side = side || s.turn;
      const out = [];
      if (side === 'g') {
        if (s.hand > 0) {
          for (let p = 0; p < NP; p++) if (s.b[p] === '.') out.push({ to: p });
          return out;
        }
        for (let p = 0; p < NP; p++) if (s.b[p] === 'g')
          for (const q of STEPS[p]) if (s.b[q] === '.') out.push({ from: p, to: q });
        return out;
      }
      for (let p = 0; p < NP; p++) if (s.b[p] === 't') {
        for (const q of STEPS[p]) if (s.b[q] === '.') out.push({ from: p, to: q });
        for (const [a, q] of JUMPS[p]) if (s.b[a] === 'g' && s.b[q] === '.') out.push({ from: p, to: q, over: a });
      }
      return out;
    },
    apply(s, m) {
      const n = { ...s, b: s.b.slice(), passed: false, result: null };
      const placing = s.turn === 'g' && s.hand > 0;
      if (placing) { n.b[m.to] = 'g'; n.hand--; }
      else { n.b[m.to] = n.b[m.from]; n.b[m.from] = '.'; }
      if (m.over != null) { n.b[m.over] = '.'; n.cap++; n.quiet = 0; }
      else if (!placing && s.hand === 0) n.quiet++;
      n.last = m;
      n.turn = s.turn === 'g' ? 't' : 'g';
      if (n.cap >= n.need) { n.result = { winner: 't', why: 'The tigers captured ' + n.need + ' goats.' }; return n; }
      if (n.turn === 't' && !E.moves(n).length) { n.result = { winner: 'g', why: 'The goats trapped every tiger.' }; return n; }
      if (n.turn === 'g' && !E.moves(n).length) {
        n.turn = 't'; n.passed = true;
        if (!E.moves(n).length) { n.result = { winner: 'g', why: 'The goats trapped every tiger.' }; return n; }
      }
      if (n.quiet >= QUIET_DRAW) n.result = { draw: true, why: QUIET_DRAW + ' moves with no capture.' };
      return n;
    },
    key: (s) => s.b.join('') + s.turn + s.hand,
    // Apply m to the last state in `states`, then check for a three-fold repetition.
    play(states, m) {
      const n = E.apply(states[states.length - 1], m);
      if (!n.result && n.hand === 0) {
        const k = E.key(n);
        let c = 1;
        for (const x of states) if (E.key(x) === k) c++;
        if (c >= 3) n.result = { draw: true, why: 'The same position came up three times.' };
      }
      return n;
    },
    trapped(s) { let t = 0; for (let p = 0; p < NP; p++) if (s.b[p] === 't' && !canTigerMove(s.b, p)) t++; return t; },
    goatsInDanger(s) { return E.moves(s, 't').some((m) => m.over != null); },
  };

  // ---------- drawing helpers ----------
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
  };
  const TIGER = '#e4572e', GOAT = '#2a9d8f';
  const S = 100, P = 60, W = 520;
  const X = (p) => P + (p % N) * S, Y = (p) => P + Math.floor(p / N) * S;

  // Wood board as an SVG string. pre = unique id prefix.
  function boardSVG(pre, tc, gc) {
    tc = tc || TIGER; gc = gc || GOAT;
    let s = `<defs><linearGradient id="${pre}w" x1="0" y1="0" x2="1" y2="1">` +
      '<stop offset="0" stop-color="#efd5a0"/><stop offset=".45" stop-color="#ddb67b"/><stop offset=".7" stop-color="#e9c891"/><stop offset="1" stop-color="#d3a86b"/></linearGradient>' +
      `<radialGradient id="${pre}t" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${shade(tc, .55)}"/><stop offset=".5" stop-color="${tc}"/><stop offset="1" stop-color="${shade(tc, -.35)}"/></radialGradient>` +
      `<radialGradient id="${pre}g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${shade(gc, .55)}"/><stop offset=".5" stop-color="${gc}"/><stop offset="1" stop-color="${shade(gc, -.35)}"/></radialGradient></defs>`;
    s += `<rect x="8" y="14" width="${W - 16}" height="${W - 16}" rx="28" fill="#000" opacity=".18"/>`;
    s += `<rect x="6" y="6" width="${W - 12}" height="${W - 12}" rx="28" fill="#a8783f"/>`;
    s += `<rect x="14" y="14" width="${W - 28}" height="${W - 28}" rx="22" fill="url(#${pre}w)"/>`;
    for (let i = 0; i < 9; i++) {
      const y = 40 + i * 52 + (i % 3) * 6;
      s += `<path d="M20 ${y} C 140 ${y - 14}, 300 ${y + 16}, ${W - 20} ${y - 4}" stroke="#8a5a2b" stroke-opacity=".10" stroke-width="${2 + (i % 3)}" fill="none"/>`;
    }
    for (const [a, b] of LINES) s += `<line x1="${X(a)}" y1="${Y(a) + 2}" x2="${X(b)}" y2="${Y(b) + 2}" stroke="#fff4dc" stroke-opacity=".55" stroke-width="5" stroke-linecap="round"/>`;
    for (const [a, b] of LINES) s += `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" stroke="#6b4423" stroke-width="5" stroke-linecap="round"/>`;
    for (let p = 0; p < NP; p++) s += `<circle cx="${X(p)}" cy="${Y(p)}" r="8" fill="#6b4423"/>`;
    return s;
  }
  function pieceSVG(pre, kind, p, extra) {
    const x = X(p), y = Y(p), r = kind === 't' ? 38 : 33;
    return `<g ${extra || ''}><ellipse cx="${x}" cy="${y + 7}" rx="${r}" ry="${r * 0.9}" fill="#000" opacity=".22"/>` +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${pre}${kind})" stroke="#fff" stroke-width="4"/>` +
      `<text x="${x}" y="${y + 2}" text-anchor="middle" dominant-baseline="central" font-size="${kind === 't' ? 44 : 38}">${kind === 't' ? '🐯' : '🐐'}</text></g>`;
  }
  // Small picture for the rule book.
  function diagram(pre, label, pieces, marks, cropTo) {
    let s = boardSVG(pre);
    for (const [k, p] of pieces) s += pieceSVG(pre, k, p);
    s += marks || '';
    const vb = cropTo || `0 0 ${W} ${W}`;
    return `<svg class="rd-${ID}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" style="max-width:340px">${s}</svg>`;
  }
  const arrow = (a, b, color) => {
    const x1 = X(a), y1 = Y(a), x2 = X(b), y2 = Y(b);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 70;
    return `<path d="M${x1} ${y1 - 40} Q ${mx} ${my - 20} ${x2} ${y2 - 30}" stroke="${color}" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="2 14"/>` +
      `<circle cx="${x2}" cy="${y2}" r="22" fill="none" stroke="${color}" stroke-width="7"/>`;
  };
  const label = (x, y, t, color) => {
    const w = t.length * 14 + 16;
    return `<rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="32" rx="10" fill="#fff" opacity=".92"/>` +
      `<text x="${x}" y="${y}" text-anchor="middle" font-size="24" font-weight="800" fill="${color}">${t}</text>`;
  };
  const DIAG_SETUP = diagram('tgd1', 'The board at the start: a tiger on each corner, all other points empty.', [['t', 0], ['t', 4], ['t', 20], ['t', 24]]);
  const DIAG_JUMP = diagram('tgd2', 'A tiger in the middle can jump the goat on its right, because the point beyond is empty. It cannot jump the goat above, because another goat is behind it.',
    [['t', 12], ['g', 13], ['g', 7], ['g', 2], ['g', 11], ['g', 10], ['g', 17], ['g', 22]],
    arrow(12, 14, '#b3261e') +
    label(X(14) - 40, Y(14) + 66, 'lands here', '#b3261e') + label(X(7) + 88, Y(7) + 8, 'safe', '#145c41'));
  const DIAG_TRAP = diagram('tgd3', 'A tiger in the corner with goats on every line around it and behind them. The tiger cannot move.',
    [['t', 0], ['g', 1], ['g', 2], ['g', 5], ['g', 10], ['g', 6], ['g', 12]], '', '0 0 330 330');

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
${g} .bg-pl .pips{font-size:.8rem;letter-spacing:-1px;white-space:nowrap;overflow:hidden;min-height:1.2em}
${g} .turn{grid-area:banner;margin:0;transition:background .25s}
${g} .bg-status{grid-area:status;text-align:center;font-weight:700;min-height:2.7em;line-height:1.35} /* two lines kept free so the board does not jump */
${g} .bg-status .warn{color:#b3261e}
${g} .bg-board{grid-area:board;display:flex;justify-content:center}
${g} .bg-svg{width:min(100%,calc(100dvh - 360px),640px);height:auto;display:block;touch-action:manipulation}
${g} .bg-ctrl{grid-area:ctrl;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
${g} .bg-ctrl .btn{min-height:44px;padding:8px 14px}
${g} .bg-ctrl .btn.armed{background:#fff0ea;border-color:var(--coral);color:#8a2d0e;box-shadow:0 3px 0 var(--coral)}
${g} .bg-ctrl .btn.on{background:#e3f3ef;border-color:var(--leaf);color:#145c41;box-shadow:0 3px 0 var(--leaf)}
${g} .bg-over{grid-area:over}
${g} .bg-hit{cursor:pointer}
${g} .pc{transform-box:fill-box;transform-origin:center}
${g} .sel-ring{animation:tg-pulse 1.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes tg-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@media (max-width:520px){ ${g} .bg{gap:6px} ${g} .bg-pl{padding:5px 8px} ${g} .bg-pl .pips{display:none} ${g} .bg-status{font-size:.95rem;min-height:4.05em} ${g} .bg-ctrl .btn{padding:8px 11px} }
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
    title: 'Tigers and Goats',
    icon: '🐯',
    kind: 'board',
    players: '2',
    time: '15 min',
    skills: ['strategy', 'teamwork'],
    blurb: 'Four tigers hunt twenty goats. Can the goats work together and trap every tiger?',
    coach: [
      'Goats: is any goat standing next to a tiger with an empty point behind it? Fill that point or move the goat.',
      'Tigers: can one move put two goats in danger at once?',
      'Goats: which tiger has the fewest places to go? Can you take one more away?',
      'Tigers: which of your tigers is closest to being trapped? Free it before it is stuck.',
      'Count the empty points next to each tiger. Which number is smallest?',
      'Goats: if you place here, can a tiger jump it next turn? Check every line through that point.',
    ],
    debrief: [
      'When did the goats start to feel safe, or the tigers start to win?',
      'Which goat was captured first? Could it have been saved?',
      'Which side was harder to play? Why?',
      'Did the goats fill the edges first? Did it help?',
    ],
    rules: `
      <h3>What you need</h3>
      <p>Two players and this iPad. One player is the <b>tigers</b> 🐯, the other is the <b>goats</b> 🐐.</p>
      <h3>Goal</h3>
      <p>Tigers try to catch 5 goats. Goats try to box in the tigers so no tiger can move.</p>
      <h3>Setting up</h3>
      <p>The board has 25 <b>points</b> (the dots where lines meet). The 4 tigers start on the 4 corners. All 20 goats start off the board, "in hand", waiting to be placed.</p>
      ${DIAG_SETUP}
      <h3>On your turn</h3>
      <ol>
        <li><b>Goats go first.</b> On a goat turn, tap an empty point to put one new goat there.</li>
        <li>Goats may not move until all 20 goats are on the board. After that, a goat turn is: tap a goat, then tap an empty point next to it along a line.</li>
        <li>On a tiger turn, tap a tiger, then tap where it goes. A tiger can <b>step</b> one point along a line to an empty point.</li>
        <li>Or a tiger can <b>jump</b>: if a goat is right next to it on a line, and the point just past the goat is empty, the tiger jumps over and the goat is captured (taken off the board). Only one jump per turn.</li>
        <li>Pieces only move along the drawn lines. Some points have slanted lines, some do not. Goats never jump.</li>
      </ol>
      <h3>How to win</h3>
      <ul>
        <li><b>Tigers win</b> when they have captured 5 goats. (On the setup screen you can change this to 3 or 7.)</li>
        <li><b>Goats win</b> when it is the tigers' turn and no tiger can step or jump.</li>
        <li>It is a <b>draw</b> (nobody wins) if 100 moves go by with no capture after all goats are placed, or if the same position comes up three times.</li>
      </ul>
      <h3>Example</h3>
      <p>The tiger in the middle can jump the goat on its right and land on the empty point. That goat is captured. The goat above the tiger is <b>safe</b>: another goat stands behind it, so there is nowhere to land.</p>
      ${DIAG_JUMP}
      <p>Here the corner tiger is <b>trapped</b>. Every point next to it has a goat, and every point behind those goats is full too.</p>
      ${DIAG_TRAP}
      <p>In the game, "Show moves" puts dots where your piece can go, and a red ring round any goat the chosen tiger could jump. Tigers that cannot move look faded.</p>
      <h3>Tips</h3>
      <ul>
        <li>Goats: fill the edges and corners first. Nothing can jump a goat from outside the board.</li>
        <li>Goats: keep goats in pairs or lines, so there is no empty point behind them.</li>
        <li>Tigers: stay near the middle, where there are the most lines. Keep your tigers apart.</li>
        <li>Tigers: try to threaten two goats at once. The goats can only save one.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>Tigers are easier to learn, so the child takes the tigers in the first game. When the adult plays the tigers, choose "7 goats" on the setup screen, so the adult's tigers must catch 7 goats to win. When the adult plays the goats, choose "3 goats", so the child's tigers win sooner. When you play again and swap sides, the iPad flips 3 and 7 for you, so the head start stays with the same person. You can change it before you start.</p>
      <p>Once the child has won as the tigers, the real test is the goats. Goats that work as a team can trap all four tigers, and that is the best win in the game.</p>
      <h3>Where it comes from</h3>
      <p>In Nepal this game is called Bagh-Chal, which means "tiger moves". People play it on wooden and brass boards, or on a board drawn on the ground with pebbles as pieces. Hunt games like it are played all over South Asia. In Tamil Nadu, in the south of India, a cousin called Aadu Puli Attam uses a triangle-shaped board with 3 tigers and 15 goats.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Try 3 or 7 goats to win (on the setup screen). Which number makes the fairest game for your family?</li>
        <li>Play a match of two games, swapping sides. Whoever catches more goats as the tigers wins the match. Keep score on paper.</li>
      </ul>`,

    _engine: E,

    mount(root) {
      const { h } = TD;
      injectCSS();
      let hints = TD.store.get(ID + ':hints', true);
      let G = null; // { players, goatIdx, states, moves }
      let sel = -1, flash = '', anim = null;
      const timers = [];
      let ui = null;

      const cur = () => G.states[G.states.length - 1];
      const sideP = (side) => G.players[side === 'g' ? G.goatIdx : 1 - G.goatIdx];
      const roleName = (side) => (side === 'g' ? 'Goats' : 'Tigers');
      const emoji = (side) => (side === 'g' ? '🐐' : '🐯');

      function save() { TD.store.set(ID + ':game', { v: 1, players: G.players, goatIdx: G.goatIdx, need: G.need, moves: G.moves }); }
      function replay(g) {
        const states = [E.init(g.need)], moves = [];
        for (const sm of g.moves || []) {
          const s = states[states.length - 1];
          if (s.result) break;
          const m = E.moves(s).find((x) => x.to === sm.to && (x.from == null ? sm.from == null : x.from === sm.from));
          if (!m) break;
          states.push(E.play(states, m));
          moves.push({ from: m.from, to: m.to });
        }
        return { players: g.players, goatIdx: g.goatIdx, need: states[0].need, states, moves };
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
          const s = saved.states[saved.states.length - 1];
          const gp = saved.players[saved.goatIdx], tp = saved.players[1 - saved.goatIdx];
          root.appendChild(h('div', { class: 'setup card' },
            h('h2', null, 'Game in progress'),
            h('p', null, `${gp.name} has the goats and ${tp.name} has the tigers. ${saved.moves.length} moves so far, ${s.cap} of ${s.need} goats captured.`),
            h('button', { class: 'btn primary big', onclick: () => { G = saved; drawPlay(); } }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(ID + ':game'); setup(); } }, 'New game')));
          return;
        }
        let side = TD.store.get(ID + ':side', 'g');
        const seg = h('div', { class: 'seg' });
        const drawSeg = () => {
          TD.clear(seg);
          [['g', '🐐 Goats'], ['t', '🐯 Tigers']].forEach(([k, label]) => seg.appendChild(h('button', {
            class: 'seg-btn' + (side === k ? ' on' : ''),
            onclick: () => { side = k; TD.store.set(ID + ':side', k); drawSeg(); },
          }, label)));
        };
        drawSeg();
        let need = TD.store.get(ID + ':need', WIN_CAPS);
        const seg2 = h('div', { class: 'seg' });
        const drawSeg2 = () => {
          TD.clear(seg2);
          [3, 5, 7].forEach((k) => seg2.appendChild(h('button', {
            class: 'seg-btn' + (need === k ? ' on' : ''),
            onclick: () => { need = k; TD.store.set(ID + ':need', k); drawSeg2(); },
          }, k + ' goats' + (k === WIN_CAPS ? ' (usual)' : ''))));
        };
        drawSeg2();
        const extra = h('div', null, h('h3', null, 'The first player has the'), seg,
          h('p', { class: 'muted small mt mb' }, 'Goats always go first. "Play again" swaps sides. First game? Give the child the tigers: they are easier to learn.'),
          h('h3', null, 'Tigers win after catching'), seg2);
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra }, (ps) => {
          G = replay({ players: ps, goatIdx: side === 'g' ? 0 : 1, need, moves: [] });
          save(); drawPlay();
        });
      }

      // ---------- play ----------
      function drawPlay() {
        TD.clear(root); sel = -1; flash = ''; anim = null;
        const info = h('div', { class: 'bg-info' });
        const cards = ['g', 't'].map((side) => {
          const p = sideP(side);
          const nm = h('div', { class: 'nm' }), sub = h('div', { class: 'sub' }), pips = h('div', { class: 'pips' });
          const el = h('div', { class: 'bg-pl', style: '--pc:' + p.color }, nm, sub, pips);
          info.appendChild(el);
          return { side, el, nm, sub, pips };
        });
        const banner = TD.turnBanner();
        const status = h('div', { class: 'bg-status', 'aria-live': 'polite' });
        const svg = sv('svg', { viewBox: `0 0 ${W} ${W}`, class: 'bg-svg', role: 'img', 'aria-label': 'Tigers and Goats board' });
        const undoBtn = twoTap('↶ Undo', 'Tap again to undo', undo);
        const hintBtn = h('button', { class: 'btn ghost', onclick: () => { hints = !hints; TD.store.set(ID + ':hints', hints); render(); } });
        const newBtn = twoTap('New game', 'Tap again: new game', () => { TD.store.del(ID + ':game'); setup(); });
        // Next game's target. A handicap of 3 or 7 belongs to a person, so after the swap it flips (3 <-> 7).
        let nextNeed = WIN_CAPS * 2 - G.need;
        const needSeg = h('div', { class: 'seg' });
        const drawNeed = () => {
          TD.clear(needSeg);
          [3, 5, 7].forEach((k) => needSeg.appendChild(h('button', {
            class: 'seg-btn' + (nextNeed === k ? ' on' : ''), onclick: () => { nextNeed = k; drawNeed(); },
          }, k + ' goats')));
        };
        drawNeed();
        const nextTiger = G.players[G.goatIdx].name;
        const over = h('div', { class: 'bg-over game-over hidden' },
          h('p', { class: 'small', style: 'margin:0 0 6px;font-weight:700' }, `Next game ${nextTiger} has the tigers. Tigers win after catching:`),
          h('div', { class: 'row center mb' }, needSeg),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { G = replay({ players: G.players, goatIdx: 1 - G.goatIdx, need: nextNeed, moves: [] }); TD.store.set(ID + ':need', nextNeed); save(); drawPlay(); } }, 'Play again (swap sides)'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(ID + ':game'); setup(); } }, 'Change players')));
        root.appendChild(h('div', { class: 'bg' }, info, banner, status,
          h('div', { class: 'bg-board' }, svg),
          h('div', { class: 'bg-ctrl' }, undoBtn, hintBtn, newBtn), over));
        // static wood board, then a layer for pieces and marks
        const board = sv('g', {}, svg);
        board.innerHTML = boardSVG('tgb', sideP('t').color, sideP('g').color);
        const layer = sv('g', {}, svg);
        ui = { cards, banner, status, svg, layer, undoBtn, hintBtn, newBtn, over };
        render();
      }

      function doMove(m) {
        G.states.push(E.play(G.states, m));
        G.moves.push({ from: m.from, to: m.to });
        sel = -1; flash = '';
        anim = m;
        const s = cur();
        TD.beep(m.over != null ? 'good' : 'tick');
        if (s.result) { TD.store.del(ID + ':game'); render(); finish(); }
        else { save(); render(); }
      }
      function undo() {
        if (G.states.length < 2) return;
        G.states.pop(); G.moves.pop();
        sel = -1; flash = 'Move taken back.'; anim = null;
        save(); render();
      }
      function finish() {
        const r = cur().result;
        if (G.announced) return; // undo then win again: celebrate once per game
        G.announced = true;
        const t = setTimeout(() => {
          if (r.draw) TD.gameOver({ title: "It's a draw", sub: r.why, color: '#66707a' });
          else TD.gameOver({ title: sideP(r.winner).name + ' wins!', sub: r.why, color: sideP(r.winner).color });
        }, 450);
        timers.push(() => clearTimeout(t));
      }

      function onTap(p) {
        const s = cur();
        if (s.result) return;
        const ms = E.moves(s);
        if (s.turn === 'g' && s.hand > 0) {
          const m = ms.find((x) => x.to === p);
          if (m) doMove(m);
          else { flash = 'Place your goat on an empty point.'; TD.beep('bad'); render(); }
          return;
        }
        if (s.b[p] === s.turn) {
          sel = sel === p ? -1 : p;
          flash = sel >= 0 && !ms.some((m) => m.from === p) ? 'That ' + (s.turn === 'g' ? 'goat' : 'tiger') + ' cannot move. Pick another.' : '';
          TD.beep('tick');
          render(); return;
        }
        if (sel >= 0) {
          const m = ms.find((x) => x.from === sel && x.to === p);
          if (m) { doMove(m); return; }
          flash = 'That move is not allowed.'; TD.beep('bad'); render(); return;
        }
        flash = 'Tap one of your ' + (s.turn === 'g' ? 'goats' : 'tigers') + ' first.';
        render();
      }

      function statusHTML(s) {
        if (s.result) return TD.esc(s.result.why);
        const parts = [];
        if (flash) parts.push(TD.esc(flash));
        if (s.passed) parts.push('The goats have no moves, so they pass. Tigers go again.');
        if (!flash) {
          if (s.turn === 'g') {
            if (s.hand > 0) parts.push(`Tap an empty point to place a goat. ${s.hand} left to place.`);
            else parts.push(sel >= 0 ? 'Tap a dot to move this goat.' : 'Tap a goat, then tap where it goes.');
            if (hints && E.goatsInDanger(s)) parts.push('<span class="warn">A tiger can jump one of your goats. Can you find which one?</span>');
          } else {
            parts.push(sel >= 0 ? 'Tap a dot to move this tiger.' : 'Tap a tiger, then tap where it goes.');
            if (hints && sel < 0 && E.moves(s).some((m) => m.over != null)) parts.push('One of your tigers can jump a goat. Which one?');
          }
        }
        if (s.hand === 0 && s.quiet >= QUIET_WARN) parts.push(`<span class="warn">No capture for ${s.quiet} moves. At ${QUIET_DRAW} it is a draw.</span>`);
        return parts.join(' ');
      }

      function render() {
        if (!ui) return;
        const s = cur();
        const turnSide = s.result ? null : s.turn;
        ui.cards.forEach((c) => {
          const p = sideP(c.side);
          c.nm.textContent = emoji(c.side) + ' ' + p.name;
          if (c.side === 'g') {
            c.sub.textContent = `Goats · ${s.hand} to place · ${s.cap} lost`;
            c.pips.textContent = '🐐'.repeat(Math.min(s.hand, 20)) || ' ';
          } else {
            c.sub.textContent = `Tigers · caught ${s.cap} of ${s.need} · ${E.trapped(s)} stuck`;
            c.pips.textContent = '🐐'.repeat(s.cap) + '◽'.repeat(Math.max(0, s.need - s.cap));
          }
          c.el.classList.toggle('on', c.side === turnSide);
        });
        if (s.result) {
          if (s.result.draw) ui.banner.set(null, "It's a draw");
          else ui.banner.set(sideP(s.result.winner), sideP(s.result.winner).name + ' wins with the ' + roleName(s.result.winner).toLowerCase() + '!');
        } else {
          ui.banner.set(sideP(s.turn), `${sideP(s.turn).name}'s turn · ${roleName(s.turn)} ${emoji(s.turn)}`);
        }
        ui.status.innerHTML = statusHTML(s);
        ui.over.classList.toggle('hidden', !s.result);
        ui.undoBtn.disabled = G.states.length < 2;
        ui.hintBtn.textContent = 'Show moves: ' + (hints ? 'On' : 'Off');
        ui.hintBtn.classList.toggle('on', hints);
        drawPieces(s);
      }

      function drawPieces(s) {
        const L = ui.layer;
        while (L.firstChild) L.removeChild(L.firstChild);
        const ms = s.result ? [] : E.moves(s);
        const lm = s.last;
        if (lm) {
          if (lm.from != null) sv('circle', { cx: X(lm.from), cy: Y(lm.from), r: 18, fill: 'none', stroke: '#4a2f17', 'stroke-width': 4, 'stroke-dasharray': '6 6', opacity: 0.65 }, L);
          sv('circle', { cx: X(lm.to), cy: Y(lm.to), r: 47, fill: '#fff3c4', opacity: 0.55 }, L);
        }
        let html = '';
        for (let p = 0; p < NP; p++) {
          const v = s.b[p];
          if (v === '.') continue;
          const faded = v === 't' && !canTigerMove(s.b, p);
          html += pieceSVG('tgb', v, p, `class="pc" data-p="${p}" opacity="${faded ? 0.55 : 1}"`);
        }
        if (anim && anim.over != null) html += pieceSVG('tgb', 'g', anim.over, 'class="pc ghost"');
        const g = sv('g', {}, L);
        g.innerHTML = html;
        // gentle move animation: start the moved piece at its old point, then slide
        if (anim) {
          const el = g.querySelector(`[data-p="${anim.to}"]`);
          const ghost = g.querySelector('.ghost');
          if (el) {
            if (anim.from != null) el.style.transform = `translate(${X(anim.from) - X(anim.to)}px,${Y(anim.from) - Y(anim.to)}px)`;
            else { el.style.transform = 'scale(1.35)'; el.style.opacity = '0'; }
            el.getBoundingClientRect();
            requestAnimationFrame(() => requestAnimationFrame(() => {
              el.style.transition = 'transform .32s cubic-bezier(.3,.7,.3,1), opacity .25s';
              el.style.transform = 'none'; el.style.opacity = '';
              if (ghost) { ghost.style.transition = 'opacity .35s .22s, transform .35s .22s'; ghost.style.opacity = '0'; ghost.style.transform = 'scale(.4)'; }
            }));
          }
          anim = null;
        }
        if (lm && lm.over != null) {
          const x = X(lm.over), y = Y(lm.over);
          sv('path', { d: `M${x - 12} ${y - 12}L${x + 12} ${y + 12}M${x + 12} ${y - 12}L${x - 12} ${y + 12}`, stroke: '#b3261e', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, L);
        }
        const color = sideP(s.turn).color;
        if (sel >= 0) {
          sv('circle', { cx: X(sel), cy: Y(sel), r: 45, fill: 'none', stroke: '#ffd23f', 'stroke-width': 8, class: 'sel-ring' }, L);
          if (hints) for (const m of ms) if (m.from === sel) {
            if (m.over != null) sv('circle', { cx: X(m.over), cy: Y(m.over), r: 42, fill: 'none', stroke: '#b3261e', 'stroke-width': 6, 'stroke-dasharray': '10 6' }, L);
            sv('circle', { cx: X(m.to), cy: Y(m.to), r: m.over != null ? 20 : 16, fill: color, opacity: 0.8, stroke: '#fff', 'stroke-width': 4 }, L);
          }
        }
        for (let p = 0; p < NP; p++) {
          const hit = sv('circle', { cx: X(p), cy: Y(p), r: 50, fill: 'transparent', class: 'bg-hit', 'data-hit': p }, L);
          hit.addEventListener('click', () => onTap(p));
        }
      }

      setup();
      return () => { timers.forEach((f) => f()); };
    },
  });
})();
