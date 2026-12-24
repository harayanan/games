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
${g} .bg{display:grid;gap:10px;grid-template-columns:minmax(0,1fr);grid-template-areas:"info" "banner" "status" "board" "ctrl" "over";max-width:780px;margin:0 auto}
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
${g} .bg-svg{width:min(100%,calc(100dvh - 372px),760px);height:auto;display:block;touch-action:manipulation}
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
${g} .bg.face .bg-svg{width:min(100%,calc(100dvh - 556px),760px)}
/* Game over: the next game comes first, under the board (or the banner, face to face), above the fold */
${g} .bg.done{grid-template-areas:"info" "banner" "status" "board" "over" "ctrl"}
${g} .bg.face.done{grid-template-areas:"far" "board" "info" "banner" "over" "status" "ctrl"}
${g} .bg-over .tg-next{margin:10px 0 6px;font-weight:700;text-align:center}
${g} .tg-lock{pointer-events:none}
${g} .bg-far .bg-ctrl{min-height:44px}
${g} .bg-status.wait{color:var(--muted);font-weight:700}
/* Show moves off: a dragged piece shows no rings, only the point under it */
${g} .nohint .td-fx-mark:not(.hover){stroke:transparent}
${g} .tg-pt{cursor:pointer}
${g} .gd-ask{display:flex;align-items:center;gap:10px;font-weight:700;min-height:44px;cursor:pointer;margin-top:10px}
${g} .gd-cb{width:24px;height:24px;accent-color:var(--leaf);flex:none}
${g} .bg-hit{cursor:pointer}
${g} .pc{transform-box:fill-box;transform-origin:center}
${g} .sel-ring{animation:tg-pulse 1.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes tg-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@media (max-width:520px){ ${g} .bg-far{display:none} ${g} .bg.face{grid-template-areas:"far" "info" "board" "banner" "status" "ctrl" "over"} ${g} .bg.face.done{grid-template-areas:"far" "info" "board" "banner" "over" "status" "ctrl"} ${g} .bg.face .bg-pl{display:block} ${g} .bg.face .bg-svg{width:min(100%,calc(100dvh - 372px),760px)} ${g} .bg{gap:6px} ${g} .bg-pl{padding:5px 8px} ${g} .bg-pl .pips{display:none} ${g} .bg-status{font-size:.95rem;min-height:4.05em} ${g} .bg-ctrl .btn{padding:8px 11px} }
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
      <p>One player is the <b>tigers</b> 🐯. The other player is the <b>goats</b> 🐐.</p>
      <h3>Goal</h3>
      <p class="goal">Tigers try to catch 5 goats. Goats try to trap the tigers so none can move.</p>
      <h3>Setup</h3>
      <p>The 4 tigers start on the 4 corners. The 20 goats wait off the board. Goats go first.</p>
      <h3>On your turn</h3>
      <ol>
        <li><b>Goats:</b> tap an empty point to put a new goat there.</li>
        <li>When all 20 goats are on the board, goats move instead. Tap a goat, then tap an empty point next to it.</li>
        <li><b>Tigers:</b> tap a tiger, then tap an empty point next to it.</li>
        <li>Or a tiger can <b>jump</b> a goat next to it. The point behind must be empty. That goat is caught.</li>
        <li>Everyone moves only along the lines. Goats never jump. A tiger jumps once per turn.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">Tigers win when they catch 5 goats. Goats win when no tiger can move.</p>
      ${DIAG_SETUP}
      <h3>A tiny example</h3>
      <p>The middle tiger can jump the goat on its right. It lands on the empty point, and that goat is caught. The goat above is safe. Another goat stands behind it, so there is no room to land.</p>
      ${DIAG_JUMP}
      <p>Here the corner tiger is trapped. Goats fill every point around it, and the points behind them too.</p>
      ${DIAG_TRAP}
      <hr>
      <h3>Good to know</h3>
      <ul>
        <li>With Show moves on, dots show where your piece can go. A red ring shows a goat the tiger can jump.</li>
        <li>A faded tiger is stuck. It cannot move right now.</li>
        <li>A draw: 100 moves with no catch after all goats are placed. Or the same board three times.</li>
      </ul>
      <h3>Tips</h3>
      <ul>
        <li>Goats: fill the edges and corners first. Nothing can jump a goat from outside the board.</li>
        <li>Goats: stand in pairs or lines. Then there is no empty point behind you.</li>
        <li>Tigers: stay near the middle, where most lines meet. Keep your tigers apart.</li>
        <li>Tigers: try to threaten two goats at once. The goats can only save one.</li>
      </ul>
      <h3>Head start for the child</h3>
      <p>Tigers are easier to learn. Give the child the tigers in the first game.</p>
      <p>When the adult has the tigers, pick "7 goats" on the setup screen. The adult must catch 7. When the adult has the goats, pick "3 goats". The child's tigers win sooner.</p>
      <p>When you swap sides for the next game, the iPad flips 3 and 7 for you. You can still change it.</p>
      <p>Tap <b>Show moves</b> until it shows the child's name. The hints are then for the child only.</p>
      <p>Won with the tigers? Now try the goats. Trapping all four tigers is the best win in the game.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Try 3 or 7 goats to win. Which number is fairest for your family?</li>
        <li>Play two games and swap sides. Who caught more goats as the tigers? Keep score on paper.</li>
      </ul>
      <h3>Where it comes from</h3>
      <p>In Nepal this game is called Bagh-Chal, which means "tiger moves". People play on wood or brass boards, or draw one on the ground and use pebbles. Hunt games like it are played all over South Asia. In Tamil Nadu a cousin is called Aadu Puli Attam. It has a triangle board, 3 tigers and 15 goats.</p>`,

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
      let G = null; // { players, goatIdx, states, moves }
      let sel = -1, flash = '', anim = null;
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
      const sideP = (side) => G.players[side === 'g' ? G.goatIdx : 1 - G.goatIdx];
      const roleName = (side) => (side === 'g' ? 'Goats' : 'Tigers');
      const emoji = (side) => (side === 'g' ? '🐐' : '🐯');

      function save() { TD.store.set(ID + ':game', { v: 1, players: G.players, goatIdx: G.goatIdx, need: G.need, face: G.face, moves: G.moves }); }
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
        return { players: g.players, goatIdx: g.goatIdx, need: states[0].need, face: g.face == null ? face : !!g.face, states, moves };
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
            h('h2', null, 'Finish your last game?'),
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
        const faceSeg = h('div', { class: 'seg' });
        const drawFace = () => {
          TD.clear(faceSeg);
          [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, label]) => faceSeg.appendChild(h('button', {
            class: 'seg-btn' + (face === v ? ' on' : ''), onclick: () => { face = v; TD.store.set(ID + ':face', v); drawFace(); },
          }, label)));
        };
        drawFace();
        const extra = h('div', null, h('h3', null, 'The first player has the'), seg,
          h('p', { class: 'muted small mt mb' }, 'Goats always go first. "Play again" swaps sides. First game? Give the child the tigers: they are easier to learn.'),
          h('h3', null, 'Tigers win after catching'), seg2,
          h('h3', { class: 'mt' }, 'How are you sitting?'), faceSeg,
          h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between you. The second player sits at the top. Their banner is turned to face them.'),
          guideBox());
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra }, (ps) => {
          G = replay({ players: ps, goatIdx: side === 'g' ? 0 : 1, need, face, moves: [] });
          save(); drawPlay(true);
        });
      }

      // ---------- play ----------
      function drawPlay(fresh) {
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
        const undoBtn = twoTap('↶ Take back', 'Tap again to take back', undo);
        const aidOpts = [0, 1].map((k) => G.players[k].name);
        aidOpts.unshift('all'); aidOpts.push('none');
        if (!aidOpts.includes(hintsFor)) hintsFor = 'all';
        const hintBtn = h('button', { class: 'btn ghost', onclick: () => { hintsFor = aidOpts[(aidOpts.indexOf(hintsFor) + 1) % aidOpts.length]; TD.store.set(ID + ':aid', hintsFor); render(); } });
        // Face to face: the player at the top gets a copy of the banner, their own line and their own buttons, turned
        // to face them. Each player's Show moves button switches their own help on or off.
        const own = G.face && !narrow();
        const far = G.face ? { banner: TD.turnBanner(), status: h('div', { class: 'bg-status' }), undo: twoTap('↶ Take back', 'Tap again to take back', undo), aid: aidBtn(1) } : null;
        const nearAid = own ? aidBtn(0) : null;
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
        // Game over: "Play again" first, then the next game's target under it.
        const over = h('div', { class: 'bg-over game-over hidden' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { G = replay({ players: G.players, goatIdx: 1 - G.goatIdx, need: nextNeed, face: G.face, moves: [] }); TD.store.set(ID + ':need', nextNeed); save(); drawPlay(); } }, 'Play again (swap sides)'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(ID + ':game'); setup(); } }, 'Change players')),
          h('p', { class: 'small center tg-next' }, `Next game ${nextTiger} has the tigers. Tigers win after catching:`),
          h('div', { class: 'row center' }, needSeg));
        // Face to face, each player's card sits on their own side: the far player's inside their turned block.
        const farCard = own ? cards.find((c) => sideP(c.side) === G.players[1]) : null;
        if (farCard) info.removeChild(farCard.el);
        const wrap = h('div', { class: 'bg' + (far ? ' face' : '') }, far ? h('div', { class: 'bg-far' }, farCard ? farCard.el : null, far.banner, far.status, h('div', { class: 'bg-ctrl' }, far.undo, far.aid)) : null, info, banner, status,
          h('div', { class: 'bg-board' }, svg),
          h('div', { class: 'bg-ctrl' }, undoBtn, nearAid || hintBtn, newBtn), over);
        root.appendChild(wrap);
        // static wood board, then a layer for pieces and marks
        const board = sv('g', {}, svg);
        board.innerHTML = boardSVG('tgb', sideP('t').color, sideP('g').color);
        const layer = sv('g', {}, svg);
        ui = { wrap, cards, banner, status, svg, layer, undoBtn, hintBtn, nearAid, newBtn, over, far, own };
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
      // The guided turn: place a goat, move a tiger, then the two ways to win.
      function guideSteps() {
        const gp = sideP('g'), tp = sideP('t');
        const hit = (p) => () => ui && ui.layer.querySelector('[data-hit="' + p + '"]');
        const far = (pl) => (G.face && pl === G.players[1] ? 'far' : 'near');
        return [
          { target: forP(gp, hit(12)), facing: far(gp), text: gp.name + ' has the goats 🐐. Goats go first. Tap the middle point to put a goat there.' },
          { target: forP(tp, hit(0)), facing: far(tp), text: tp.name + ', your go with the tigers 🐯. Tap this tiger.' },
          { target: forP(tp, hit(1)), facing: far(tp), text: 'A tiger steps along a line to the next point. Tap the glowing point.' },
          { target: forP(gp, () => ui && ui.svg), facing: far(gp), next: true, text: 'A tiger catches a goat by jumping over it to an empty point. Goats win by trapping every tiger. Your go, ' + gp.name + '.' },
        ];
      }

      // dropped: the piece was dragged there, so it only settles in place
      function doMove(m, dropped) {
        settle();
        G.states.push(E.play(G.states, m));
        G.moves.push({ from: m.from, to: m.to });
        sel = -1; flash = '';
        anim = Object.assign({ dropped: !!dropped }, m);
        const s = cur();
        if (s.result) { TD.store.del(ID + ':game'); render(); finish(); }
        else { save(); render(); }
      }
      function undo() {
        if (G.states.length < 2) return;
        settle(); clearTimeout(endT);
        G.states.pop(); G.moves.pop();
        sel = -1; flash = 'Move taken back. ' + (cur().turn === 'g' ? (cur().hand > 0 ? 'Place a goat.' : 'Move a goat.') : 'Move a tiger.'); anim = null;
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
          // The win is seen on the board first: the winning side's pieces light up, then the end card.
          const s = cur();
          if (!r.draw) {
            const col = sideP(r.winner).color;
            const tigers = [...ui.layer.querySelectorAll('.tg-pt')].filter((g) => s.b[+g.dataset.hit] === 't').map((g) => g.querySelector('.pc'));
            const lit = r.winner === 't' ? [pieceAt(s.last.to)] : tigers;
            TD.fx.glowLine(lit, null, { sound: 'chime' });
            const at = lit[lit.length - 1];
            if (at) TD.fx.burst(at, col);
          }
          const t = setTimeout(() => {
            if (!ui || G.states.length !== n) return;
            // Say why, with the numbers: goats caught, goats still to place, tigers stuck
            const stuck = E.trapped(s);
            const facts = r.winner === 't' ? (s.hand ? ' ' + s.hand + ' 🐐 were still waiting to be placed.' : '')
              : r.winner === 'g' ? ' ' + stuck + ' of 4 🐯 stuck, ' + s.cap + ' 🐐 lost.' : '';
            if (r.draw) { TD.gameOver({ title: "It's a draw", sub: r.why, color: '#66707a', winner: null, players: G.players }); drawEmoji(); }
            else TD.gameOver({ title: sideP(r.winner).name + ' wins!', sub: sideP(r.winner).name + ' had the ' + roleName(r.winner).toLowerCase() + '. ' + r.why + facts, color: sideP(r.winner).color, winner: sideP(r.winner), players: G.players });
          }, r.draw ? 300 : 900);
          endT = t;
          timers.push(() => clearTimeout(t));
        };
        Promise.resolve(moving).then(show);
      }

      // A draw gets a handshake on the end card, not a party popper.
      const drawEmoji = () => { const e = document.querySelector('.td-over .celebrate-emoji'); if (e) e.textContent = '🤝'; };
      const pieceAt = (p) => ui && ui.layer.querySelector(`.tg-pt[data-hit="${p}"] .pc`);
      const ptAt = (p) => ui && ui.layer.querySelector(`.tg-pt[data-hit="${p}"]`);
      // Not allowed: the piece gives a small shake (just a sound with reduced motion); the reason is in the status line.
      const nope = (el) => { if (el && !TD.fx.still()) TD.fx.shake(el, { sound: 'nope' }); else TD.sound('nope'); };

      function onTap(p) {
        const s = cur();
        if (s.result) return;
        settle();
        const ms = E.moves(s);
        if (s.turn === 'g' && s.hand > 0) {
          const m = ms.find((x) => x.to === p);
          if (m) doMove(m);
          else { flash = 'Place your goat on an empty point.'; render(); nope(pieceAt(p)); }
          return;
        }
        if (s.b[p] === s.turn) {
          sel = sel === p ? -1 : p;
          const stuck = sel >= 0 && !ms.some((m) => m.from === p);
          flash = stuck ? 'That ' + (s.turn === 'g' ? 'goat' : 'tiger') + ' cannot move. Pick another.' : '';
          render();
          if (stuck) nope(pieceAt(p)); else TD.sound('tap');
          return;
        }
        if (sel >= 0) {
          const m = ms.find((x) => x.from === sel && x.to === p);
          if (m) { doMove(m); return; }
          flash = s.turn === 'g' ? 'A goat steps along a line to the empty point next to it. Try another point.'
            : 'A tiger steps along a line to the next point, or jumps one goat. Try another point.';
          render(); nope(pieceAt(sel)); return;
        }
        flash = 'Tap one of your ' + (s.turn === 'g' ? 'goats' : 'tigers') + ' first.';
        render(); nope(pieceAt(p));
      }

      function statusHTML(s) {
        if (s.result) return TD.esc(s.result.why);
        const parts = [];
        if (flash) parts.push(TD.esc(flash));
        if (s.passed) parts.push('The goats have no moves, so they pass. Tigers go again.');
        if (!flash) {
          if (s.turn === 'g') {
            if (s.hand > 0) parts.push(`Tap an empty point to place a goat. ${s.hand} left to place.`);
            else parts.push(sel >= 0 ? (hints ? 'Tap a dot to move this goat.' : 'Tap where this goat goes.') : 'Tap a goat, then tap where it goes. Or drag it.');
            if (hints && E.goatsInDanger(s)) parts.push('<span class="warn">A tiger can jump one of your goats. Can you find which one?</span>');
          } else {
            parts.push(sel >= 0 ? (hints ? 'Tap a dot to move this tiger.' : 'Tap where this tiger goes.') : 'Tap a tiger, then tap where it goes. Or drag it.');
            if (hints && sel < 0 && E.moves(s).some((m) => m.over != null)) parts.push('One of your tigers can jump a goat. Which one?');
          }
        }
        if (s.hand === 0 && s.quiet >= QUIET_WARN) parts.push(`No capture for ${s.quiet} moves. At ${QUIET_DRAW} it is a draw.`);
        return parts.join(' ');
      }
      // The line for the player who is waiting: no hints meant for the other side.
      function waitHTML(s) {
        const parts = [`Wait for ${TD.esc(sideP(s.turn).name)}'s move.`];
        if (s.passed) parts.push('The goats have no moves, so they pass.');
        if (s.hand === 0 && s.quiet >= QUIET_WARN) parts.push(`No capture for ${s.quiet} moves. At ${QUIET_DRAW} it is a draw.`);
        return parts.join(' ');
      }

      function render() {
        if (!ui) return;
        const s = cur();
        const turnSide = s.result ? null : s.turn;
        hints = hintsFor === 'all' || hintsFor === sideP(s.turn).name;
        ui.cards.forEach((c) => {
          const p = sideP(c.side);
          c.nm.textContent = emoji(c.side) + ' ' + p.name;
          if (c.side === 'g') {
            c.sub.textContent = `Goats · ${s.hand} 🐐 to place · ${s.cap} lost`;
            c.pips.textContent = '🐐'.repeat(Math.min(s.hand, 20)) || ' ';
          } else {
            c.sub.textContent = `Tigers · caught ${s.cap} of ${s.need} 🐐 · ${E.trapped(s)} of 4 🐯 trapped`;
            // caught goats, then faded goats for the ones still to catch
            c.pips.innerHTML = '🐐'.repeat(s.cap) + '<span style="opacity:.3">🐐</span>'.repeat(Math.max(0, s.need - s.cap));
          }
          c.el.classList.toggle('on', c.side === turnSide);
        });
        if (s.result) {
          if (s.result.draw) ui.banner.set(null, "It's a draw");
          else ui.banner.set(sideP(s.result.winner), sideP(s.result.winner).name + ' wins with the ' + roleName(s.result.winner).toLowerCase() + '!');
        } else {
          ui.banner.set(sideP(s.turn), `${sideP(s.turn).name}'s turn · ${roleName(s.turn)} ${emoji(s.turn)}`);
        }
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
          if (lm.from != null) sv('circle', { cx: X(lm.from), cy: Y(lm.from), r: 18, fill: 'none', stroke: '#4a2f17', 'stroke-width': 4, 'stroke-dasharray': '6 6', opacity: 0.65 }, L);
          sv('circle', { cx: X(lm.to), cy: Y(lm.to), r: 47, fill: '#fff3c4', opacity: 0.55 }, L);
        }
        if (lm && lm.over != null) {
          const x = X(lm.over), y = Y(lm.over);
          sv('path', { d: `M${x - 12} ${y - 12}L${x + 12} ${y + 12}M${x + 12} ${y - 12}L${x - 12} ${y + 12}`, stroke: '#b3261e', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, L);
        }
        const color = sideP(s.turn).color;
        const jumps = [];
        if (sel >= 0) {
          sv('circle', { cx: X(sel), cy: Y(sel), r: 45, fill: 'none', stroke: '#ffd23f', 'stroke-width': 8, class: 'sel-ring' }, L);
          if (hints) for (const m of ms) if (m.from === sel) {
            if (m.over != null) sv('circle', { cx: X(m.over), cy: Y(m.over), r: 42, fill: 'none', stroke: '#b3261e', 'stroke-width': 6, 'stroke-dasharray': '10 6' }, L);
            // a jump lands on a red-ringed dot behind the goat; a plain step on a white-ringed one
            sv('circle', { cx: X(m.to), cy: Y(m.to), r: m.over != null ? 20 : 16, fill: color, opacity: m.over != null ? 0.9 : 0.8, stroke: m.over != null ? '#b3261e' : '#fff', 'stroke-width': m.over != null ? 6 : 4 }, L);
            if (m.over != null) jumps.push(m);
          }
        }
        // One group per point: a clear hit circle and the piece on it. Taps (and the guided turn) use the group;
        // the group is also what a finger drags.
        for (let p = 0; p < NP; p++) {
          const v = s.b[p];
          const g = sv('g', { class: 'tg-pt', 'data-hit': p, 'data-td-shape': 'circle' }, L);
          let html = `<circle cx="${X(p)}" cy="${Y(p)}" r="50" fill="transparent" class="bg-hit"/>`;
          const stuck = v === 't' && !canTigerMove(s.b, p);
          if (v !== '.') html += pieceSVG('tgb', v, p, `class="pc" data-p="${p}" data-td-shape="circle" opacity="${stuck ? 0.55 : 1}"`);
          // a trapped tiger wears a small padlock, so the goats' progress shows from both sides of the table
          if (stuck) html += `<g class="tg-lock"><circle cx="${X(p) + 27}" cy="${Y(p) - 27}" r="15" fill="#fff" stroke="#4a2f17" stroke-width="2.5"/>` +
            `<rect x="${X(p) + 20}" y="${Y(p) - 28}" width="14" height="11" rx="2" fill="#4a2f17"/><path d="M${X(p) + 22.5} ${Y(p) - 28}v-4a4.5 4.5 0 0 1 9 0v4" fill="none" stroke="#4a2f17" stroke-width="2.5"/></g>`;
          g.innerHTML = html;
          g.addEventListener('click', () => { if (performance.now() - dragEnd > 350) onTap(p); });
        }
        // the jump drawn as a faint arc from the tiger, over the goat, to where it lands
        for (const m of jumps) {
          const x1 = X(m.from), y1 = Y(m.from), x2 = X(m.to), y2 = Y(m.to), mx = X(m.over), my = Y(m.over);
          const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
          // bulge towards the middle of the board, so the arc never leaves it
          const k = Math.hypot(mx + nx * 110 - W / 2, my + ny * 110 - W / 2) < Math.hypot(mx - nx * 110 - W / 2, my - ny * 110 - W / 2) ? 1 : -1;
          const cx = mx + nx * 110 * k, cy = my + ny * 110 * k;
          // start at the tiger's rim and stop at the landing dot's rim
          const trim = (x, y, d) => { const l = Math.hypot(cx - x, cy - y) || 1; return [x + (cx - x) / l * d, y + (cy - y) / l * d]; };
          const [ax, ay] = trim(x1, y1, 42), [bx, by] = trim(x2, y2, 24);
          sv('path', { d: `M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`, fill: 'none', stroke: '#b3261e', 'stroke-width': 5, 'stroke-dasharray': '3 9', 'stroke-linecap': 'round', opacity: 0.7, 'pointer-events': 'none' }, L);
        }
        ui.svg.style.setProperty('--td-legal', color);
        ui.svg.classList.toggle('nohint', !hints);
        // Drag: the side to move drags a piece; the points it may go to are ringed (not with Show moves off).
        if (!s.result && !(s.turn === 'g' && s.hand > 0)) {
          for (let p = 0; p < NP; p++) {
            if (s.b[p] !== s.turn) continue;
            const to = ms.filter((m) => m.from === p);
            TD.fx.drag(ptAt(p), {
              targets: () => to.map((m) => ptAt(m.to)),
              onStart: settle,
              onDrop: (t) => { dragEnd = performance.now(); const m = to.find((x) => x.to === +t.dataset.hit); if (m) doMove(m, true); },
              onCancel: () => {
                dragEnd = performance.now();
                flash = !to.length ? 'That ' + (s.turn === 'g' ? 'goat' : 'tiger') + ' cannot move. Pick another.'
                  : s.turn === 'g' ? 'A goat steps along a line to the empty point next to it.' : 'A tiger steps along a line to the next point, or jumps one goat.';
                TD.sound('nope'); render();
              },
            });
          }
        }
        // Show the move that was just made: a slide, a goat arriving from the pile, or a tiger's jump with the goat
        // flying off to the tiger player's card.
        if (anim) {
          const m = anim, el = pieceAt(m.to);
          anim = null;
          if (!el) return;
          const card = (side) => ui.cards.find((c) => c.side === side).el;
          let p;
          if (m.dropped) p = TD.fx.land(el, { sound: m.over != null ? null : 'place' });
          else if (m.from == null) p = TD.fx.move(el, null, { from: card('g'), duration: 0.42, sound: 'place' });
          else if (m.over != null) p = TD.fx.arc(el, TD.fx.where(ptAt(m.from)), TD.fx.where(ptAt(m.to)), { height: 60, duration: 0.46 });
          else p = TD.fx.move(el, null, { from: TD.fx.where(ptAt(m.from)), sound: 'slide' });
          const all = [p];
          if (m.over != null) {
            const gh = sv('g', { 'pointer-events': 'none' }, L);
            gh.innerHTML = pieceSVG('tgb', 'g', m.over, 'class="pc"');
            const goat = gh.firstChild;
            all.push(TD.fx.wait(m.dropped ? 0 : 200).then(() => TD.fx.capture(goat, card('t'), { sound: 'capture' })).then(() => gh.remove()));
          }
          const done = Promise.all(all).then(() => { if (moving === done) moving = null; });
          moving = done;
        }
      }
      setup();
      return () => { timers.forEach((f) => f()); settle(); if (ui) TD.fx.undrag(ui.layer); endGuide(); };
    },
  });
})();
