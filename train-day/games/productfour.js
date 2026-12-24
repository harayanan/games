// games/productfour.js — Product Four: two shared markers on a factor strip, claim the product, four in a row wins.
// Medium: factors 1–9. The 1–9 times table has exactly 36 different answers, so the 6×6 board holds each once.
// Advanced: factors −6..−1 and 1..6 (no 0). Their products are ±(the 18 different answers of the 1–6 table),
// again exactly 36 different values, so the 6×6 board holds each once. Every move lands on exactly one square.
(function () {
  'use strict';

  const LEVELS = {
    medium: { label: 'Medium', factors: [1, 2, 3, 4, 5, 6, 7, 8, 9], desc: 'Factors 1 to 9. The board has every answer in the 1–9 times table.' },
    advanced: { label: 'Advanced', factors: [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], desc: 'Factors −6 to 6 (no 0). A negative times a negative is positive.' },
  };
  const productsOf = (F) => [...new Set(F.flatMap((a) => F.map((b) => a * b)))].sort((a, b) => a - b);
  const fmt = (v) => (v < 0 ? '−' + -v : String(v));
  const SIZE = 6;
  const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

  // Pure logic. hist: [[marker, factorIndex], ...]
  function makeLogic(key) {
    const F = LEVELS[key].factors, P = productsOf(F);
    if (P.length !== SIZE * SIZE) throw new Error('productfour: board needs 36 products, got ' + P.length);
    const cellOf = new Map(P.map((v, i) => [v, i]));
    function replay(starter, hist) {
      const pos = [null, null], owner = Array(SIZE * SIZE).fill(-1);
      let lastCell = -1;
      hist.forEach(([m, fi], i) => {
        const placing = pos[0] === null;
        pos[m] = fi;
        if (!placing) { const c = cellOf.get(F[pos[0]] * F[pos[1]]); owner[c] = (starter + i) % 2; lastCell = c; }
      });
      return { pos, owner, lastCell };
    }
    const phase = (st) => (st.pos[0] === null ? 'placeA' : st.pos[1] === null ? 'placeB' : 'move');
    function moves(st) {
      const ph = phase(st), out = [];
      if (ph === 'placeA') F.forEach((_, fi) => out.push({ m: 0, fi, cell: -1 }));
      else if (ph === 'placeB') F.forEach((_, fi) => out.push({ m: 1, fi, cell: cellOf.get(F[st.pos[0]] * F[fi]) }));
      else for (let m = 0; m < 2; m++) F.forEach((_, fi) => {
        if (fi === st.pos[m]) return;
        const c = cellOf.get(F[fi] * F[st.pos[1 - m]]);
        if (st.owner[c] === -1) out.push({ m, fi, cell: c });
      });
      return out;
    }
    // need: cells in a row needed to win, per player (default 4 each; a handicap can ask one player for 5).
    function lineAt(owner, c, need) {
      const p = owner[c];
      if (c < 0 || p < 0) return null;
      const want = (need && need[p]) || 4;
      const r0 = Math.floor(c / SIZE), c0 = c % SIZE;
      for (const [dr, dc] of DIRS) {
        const cells = [c];
        for (const s of [1, -1]) {
          let r = r0 + dr * s, cc = c0 + dc * s;
          while (r >= 0 && r < SIZE && cc >= 0 && cc < SIZE && owner[r * SIZE + cc] === p) { cells.push(r * SIZE + cc); r += dr * s; cc += dc * s; }
        }
        if (cells.length >= want) return cells.sort((a, b) => a - b);
      }
      return null;
    }
    function result(st, need) {
      const line = lineAt(st.owner, st.lastCell, need);
      if (line) return { winner: st.owner[st.lastCell], line };
      if (phase(st) === 'move' && moves(st).length === 0) return { winner: -1, line: null };
      return null;
    }
    return { F, P, cellOf, replay, phase, moves, result };
  }
  const LOGIC = { medium: makeLogic('medium'), advanced: makeLogic('advanced') };

  const MARK = [
    { name: 'gold', fill: '#f2b632', dark: '#a77308' },
    { name: 'blue', fill: '#3d7fb0', dark: '#1f4e6f' },
  ];
  const pinSVG = (i, ghost) => {
    const k = MARK[i], down = i === 0;
    const body = down ? 'M18 34 L6 18 A13 13 0 1 1 30 18 Z' : 'M18 2 L30 18 A13 13 0 1 1 6 18 Z';
    const cy = down ? 14 : 22;
    return `<svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"${ghost ? ' opacity="0.45"' : ''}>
      <path d="${body}" fill="${k.fill}" stroke="${k.dark}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="18" cy="${cy}" r="5" fill="#fff" fill-opacity=".85"/>
      <ellipse cx="13" cy="${cy - 5}" rx="4" ry="2.5" fill="#fff" fill-opacity=".5"/></svg>`;
  };

  const CSS = `
.game-productfour .pf-play { display: flex; flex-direction: column; gap: 8px; align-items: stretch; }
.game-productfour .turn { margin-bottom: 0; }
.game-productfour .pf-note { text-align: center; font-weight: 700; }
.game-productfour .pf-body { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.game-productfour .pf-side { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.game-productfour .pf-body.wide { flex-direction: row; align-items: flex-start; justify-content: center; gap: 20px; }
.game-productfour .pf-body.wide .pf-side { padding-top: 4px; }
.game-productfour .pf-board { padding: 12px; border-radius: 22px;
  background: repeating-linear-gradient(91deg, rgba(255,255,255,.06) 0 3px, rgba(0,0,0,.05) 3px 8px, rgba(255,255,255,0) 8px 14px), linear-gradient(160deg, #c98b4f, #94592a);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.3), inset 0 -5px 0 rgba(0,0,0,.22), 0 10px 22px rgba(60,35,10,.3); }
.game-productfour .pf-grid { position: relative; display: grid; gap: var(--gap); grid-template-columns: repeat(6, var(--cs)); }
.game-productfour .pf-cell { --pc:#888; position: relative; width: var(--cs); height: var(--cs); border: 0; padding: 0; border-radius: 10px; font-weight: 900; font-size: calc(var(--cs) * .34); color: #5a3a18;
  background: linear-gradient(160deg, #fff7e6, #f0d9b0); box-shadow: inset 0 -3px 0 rgba(140,85,30,.3), 0 2px 3px rgba(50,28,8,.3); }
.game-productfour .pf-cell .pf-chip { position: absolute; inset: 9%; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--pc) 55%, white), var(--pc) 55%, color-mix(in srgb, var(--pc) 70%, black)); background-color: var(--pc);
  box-shadow: 0 3px 4px rgba(0,0,0,.35); font-size: calc(var(--cs) * .3); }
.game-productfour .pf-cell .pf-chip.new { animation: pf-drop .4s cubic-bezier(.3,1.4,.6,1) both; }
.game-productfour .pf-cell.last::after { content: ''; position: absolute; inset: -4px; border: 3px solid #fff; border-radius: 13px; }
.game-productfour .pf-cell.target { box-shadow: 0 0 0 4px var(--tc), inset 0 -3px 0 rgba(140,85,30,.3); animation: pf-pulse .7s ease-in-out infinite alternate; z-index: 1; }
.game-productfour .pf-cell.dim { opacity: .5; }
.game-productfour .pf-winline { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
.game-productfour .pf-winline line { stroke-dasharray: 2000; stroke-dashoffset: 2000; animation: pf-draw .8s ease-out forwards; }
.game-productfour .pf-strip { position: relative; display: grid; gap: 6px; padding: 8px 10px; border-radius: 18px;
  background: linear-gradient(180deg, #3b4d59, #24323d); box-shadow: inset 0 2px 0 rgba(255,255,255,.12), 0 6px 14px rgba(0,0,0,.25); }
.game-productfour .pf-slot { display: flex; flex-direction: column; align-items: stretch; width: var(--sw); }
.game-productfour .pf-track { height: 44px; border: 0; background: rgba(255,255,255,.06); border-radius: 10px; position: relative; }
.game-productfour .pf-track.legal::after { content: ''; position: absolute; left: 50%; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: #7de0b5; box-shadow: 0 0 8px #7de0b5; }
.game-productfour .pf-track.legal { background: rgba(125,224,181,.16); }
.game-productfour .pf-num { height: 34px; border: 0; border-radius: 10px; font-weight: 900; font-size: 1.3rem; color: #23303a; background: linear-gradient(180deg, #fffaf0, #e9dcc3); box-shadow: inset 0 -3px 0 rgba(0,0,0,.15); }
.game-productfour .pf-marker { position: absolute; left: 0; top: 0; width: 36px; height: 36px; pointer-events: none; transition: transform .45s cubic-bezier(.4,1.3,.6,1), opacity .25s; filter: drop-shadow(0 3px 2px rgba(0,0,0,.4)); z-index: 3; }
.game-productfour .pf-marker.ghost { transition: none; z-index: 2; }
.game-productfour .pf-controls { min-height: 104px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.game-productfour .pf-preview { background: #fff8e3; border: 2px solid #d9b14a; border-radius: 14px; padding: 8px 14px; text-align: center; font-weight: 800; font-size: 1.15rem; }
.game-productfour .pf-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
@keyframes pf-drop { from { transform: translateY(-40%) scale(.3); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes pf-pulse { from { transform: scale(1); } to { transform: scale(1.07); } }
@keyframes pf-draw { to { stroke-dashoffset: 0; } }
.rd-productfour { display: block; width: 100%; max-width: 440px; height: auto; margin: 10px auto; background: #fffdf8; border: 2px solid #e4dccd; border-radius: 14px; }
`;

  // Manual diagram: strip 1–9, gold on 4, blue on 7; the next player moves gold from 4 to 6 and claims 42.
  const RULE_SVG = (() => {
    let s = '';
    for (let v = 1; v <= 9; v++) {
      const x = 22 + (v - 1) * 44;
      s += `<rect x="${x}" y="52" width="38" height="30" rx="6" fill="#f6ecd8" stroke="#24323d" stroke-width="1.5"/>`;
      s += `<text x="${x + 19}" y="73" text-anchor="middle" font-size="17" font-weight="800" fill="#23303a">${v}</text>`;
    }
    const cx = (v) => 22 + (v - 1) * 44 + 19;
    return `<svg class="rd-productfour" viewBox="0 0 440 200" role="img" aria-label="Example: moving the gold marker from 4 to 6 while blue stays on 7 claims 42">
      <text x="220" y="18" text-anchor="middle" font-size="13" fill="#66707a">Gold was on 4. Blue is on 7. Orange moves gold to 6.</text>
      ${s}
      <path d="M${cx(4) - 9} 32 L${cx(4)} 46 L${cx(4) + 9} 32 Z" fill="#f2b632" opacity=".35"/>
      <path d="M${cx(4) + 6} 30 C ${cx(5)} 18, ${cx(5)} 18, ${cx(6) - 8} 28" fill="none" stroke="#a77308" stroke-width="2.5" marker-end="url(#rdpf-a)"/>
      <path d="M${cx(6) - 9} 32 L${cx(6)} 46 L${cx(6) + 9} 32 Z" fill="#f2b632" stroke="#a77308" stroke-width="1.5"/>
      <path d="M${cx(7) - 9} 102 L${cx(7)} 88 L${cx(7) + 9} 102 Z" fill="#3d7fb0" stroke="#1f4e6f" stroke-width="1.5"/>
      <defs><marker id="rdpf-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#a77308"/></marker></defs>
      <text x="220" y="132" text-anchor="middle" font-size="20" font-weight="800" fill="#23303a">6 × 7 = 42</text>
      <rect x="182" y="144" width="40" height="40" rx="8" fill="#f6e2bd"/><text x="202" y="170" text-anchor="middle" font-size="15" font-weight="800" fill="#5a3a18">40</text>
      <rect x="226" y="144" width="40" height="40" rx="8" fill="#f6e2bd"/><circle cx="246" cy="164" r="16" fill="#e4572e"/><text x="246" y="170" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">42</text>
      <rect x="270" y="144" width="40" height="40" rx="8" fill="#f6e2bd"/><text x="290" y="170" text-anchor="middle" font-size="15" font-weight="800" fill="#5a3a18">45</text>
      <text x="120" y="170" text-anchor="middle" font-size="12" fill="#66707a">Orange claims 42</text>
    </svg>`;
  })();

  TD.register({
    id: 'productfour',
    title: 'Product Four',
    icon: '✖️',
    kind: 'board',
    players: '2',
    time: '15 min',
    skills: ['numbers', 'strategy'],
    blurb: 'Move one marker on the number strip and claim the product. Four in a row wins.',
    coach: [
      'Where is each marker now? List every square you could claim by moving gold. Now by moving blue.',
      'After your move, which squares can the other player reach? Do any of them make four in a row?',
      'Can you leave the markers so that every square the other player can reach is already taken, or useless?',
      'Which squares do you need for four in a row? Which two numbers make each one?',
      'Is there a move that builds your line AND blocks theirs?',
    ],
    debrief: [
      'Which move set up the winning line? Did the other player see it coming?',
      'Was there a time when you moved a marker mainly to stop the other player?',
      'Which times-table facts did you use most today?',
      'Did any square get stuck, so nobody could ever claim it?',
    ],
    rules: `
    <h3>What you need</h3>
    <p>Just this screen. 2 players.</p>
    <h3>Goal</h3>
    <p>Be the first to claim four squares in a row: across, down or on a slant.</p>
    <h3>Special words</h3>
    <p>A <b>factor</b> here is a number on the strip at the bottom. The <b>product</b> is the answer when you multiply two numbers: the product of 4 and 7 is 28. A <b>marker</b> is one of the two pins on the strip: the gold one (above the numbers) and the blue one (below). Both players share both markers.</p>
    <h3>Setting up</h3>
    <p>Type your names. Pick a level. <b>Medium</b> uses the factors 1 to 9. <b>Advanced</b> uses −6 to 6 (no 0) so the board has negative numbers too. Tap Start.</p>
    <h3>On your turn</h3>
    <ol>
      <li><b>First turn of the game:</b> put the gold marker on any number. You don't claim a square yet.</li>
      <li><b>Second turn:</b> put the blue marker on any number. Claim the product of the two marked numbers.</li>
      <li><b>Every turn after that:</b> move <b>one</b> marker to a different number. The other marker stays. Tap above a number to move gold there, or below it to move blue. You can also tap a square on the board.</li>
      <li>Check the multiplication the iPad shows, for example 6 × 7 = 42, and tap <b>Claim</b>. Your counter drops onto that square.</li>
    </ol>
    <p>The square for the product must be free. If it is already taken, choose a different move. Both markers may sit on the same number: 5 × 5 = 25.</p>
    <h3>How to win</h3>
    <p>Four of your counters in a line wins (five, for a player with the handicap). If no move can claim a free square, nobody can play, and the game is a draw. A full board with no line is also a draw.</p>
    <h3>Example</h3>
    ${RULE_SVG}
    <h3>Show moves</h3>
    <p>With <b>Show moves</b> on, a green dot marks every place a marker is allowed to go.</p>
    <h3>Tips</h3>
    <ul>
      <li>Before you move, look at the other player's turn. Each square they could reach is one marker move away from where you leave the markers.</li>
      <li>Some squares can be made in many ways (12 = 2 × 6 = 3 × 4). Others in only one way (49 = 7 × 7). Which are easier to get?</li>
      <li>The squares in the middle of the board are part of more lines than the corners. Test it.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>On the setup screen, pick <b>Player 2 needs five</b> and type the adult's name second. The child needs four in a row, the adult needs five, and the iPad checks both. The adult can also turn <b>Show moves</b> off for their own turns.</p>
    <h3>The maths inside</h3>
    <p>Each move is a times-table fact. The board has 36 squares because the 1 to 9 times table has exactly 36 different answers. Some answers can be made more than one way, like 12 = 2 × 6 = 3 × 4, but each answer is on the board once, so every move claims exactly one square. In Advanced, a negative times a negative is positive (−3 × −4 = 12), and a negative times a positive is negative (−3 × 4 = −12). That gives 18 positive and 18 negative answers: 36 again.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play to three in a row for a quick game. The iPad only stops at four, so check three by eye and call it out.</li>
      <li>Play on paper: draw the 6×6 board and use two paper clips on a strip of numbers.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Maths teachers have played games like this for many years, often with paper clips on a number line. It turns times-table practice into a game where you must think ahead.</p>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-productfour')) document.head.appendChild(h('style', { id: 'css-productfour' }, CSS));
      const SAVE = 'productfour:game';
      let level = TD.store.get('productfour:level', 'medium');
      let showMoves = TD.store.get('productfour:show', true);
      let hcap = TD.store.get('productfour:hcap', false);
      let onResize = null;
      const stopAll = () => { if (onResize) { window.removeEventListener('resize', onResize); onResize = null; } };
      const seg = (options, value, onPick) => {
        const el = h('div', { class: 'seg' });
        options.forEach(([v, label]) => el.appendChild(h('button', { class: 'seg-btn' + (v === value ? ' on' : ''), onclick: () => onPick(v) }, label)));
        return el;
      };

      function setup() {
        stopAll();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.hist && LEVELS[saved.level]) {
          root.appendChild(h('div', { class: 'card pf-resume' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players[0].name + ' and ' + saved.players[1].name + ', ' + LEVELS[saved.level].label + ', ' + saved.hist.length + ' moves so far.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], level, (v) => { level = v; TD.store.set('productfour:level', v); setup(); }),
            h('p', { class: 'muted small mt' }, LEVELS[level].desc)),
          h('div', null, h('h3', null, 'Line to win'),
            seg([[false, 'Four for both'], [true, 'Player 2 needs five']], hcap, (v) => { hcap = v; TD.store.set('productfour:hcap', v); setup(); }),
            h('p', { class: 'muted small mt' }, hcap ? 'A handicap: the second name (a grown-up) must make five in a row. The first name needs four.' : 'Both players need four in a row.')));
        TD.playerSetup(root, { id: 'productfour', min: 2, max: 2, extra }, (ps) => play({ level, players: ps, starter: 0, hist: [], need: hcap ? [4, 5] : [4, 4] }));
      }

      function play(cfg) {
        stopAll();
        TD.clear(root);
        const key = cfg.level, G = LOGIC[key], F = G.F, n = F.length;
        const { players, starter } = cfg;
        const need = cfg.need || [4, 4];
        const result = (s) => G.result(s, need);
        const hist = cfg.hist.map((x) => x.slice());
        let st = G.replay(starter, hist);
        let preview = null, confirming = false, msg = '', newCell = -1;
        const ownerAt = (i) => (starter + i) % 2;
        const turnOf = () => ownerAt(hist.length);
        const save = () => TD.store.set(SAVE, { level: key, players, starter, hist, need });

        const banner = TD.turnBanner();
        const grid = h('div', { class: 'pf-grid' });
        const board = h('div', { class: 'pf-board' }, grid);
        const strip = h('div', { class: 'pf-strip' });
        const controls = h('div', { class: 'pf-controls' });
        const over = h('div', { class: 'game-over hidden' });
        const side = h('div', { class: 'pf-side' }, strip, controls);
        const body = h('div', { class: 'pf-body' }, board, side);
        root.appendChild(h('div', { class: 'pf-play' }, banner, body, over));

        const cells = G.P.map((v, i) => {
          const b = h('button', { class: 'pf-cell', 'aria-label': 'Square ' + fmt(v), onclick: () => tapCell(i) }, fmt(v));
          grid.appendChild(b);
          return b;
        });
        const NS = 'http://www.w3.org/2000/svg';
        const winSvg = document.createElementNS(NS, 'svg');
        winSvg.setAttribute('class', 'pf-winline');

        const slots = F.map((v, fi) => {
          const a = h('button', { class: 'pf-track', 'aria-label': 'Move gold marker to ' + fmt(v), onclick: () => tapSlot(fi, 0) });
          const num = h('button', { class: 'pf-num', onclick: () => tapSlot(fi, -1) }, fmt(v));
          const b = h('button', { class: 'pf-track', 'aria-label': 'Move blue marker to ' + fmt(v), onclick: () => tapSlot(fi, 1) });
          const el = h('div', { class: 'pf-slot' }, a, num, b);
          strip.appendChild(el);
          return { el, a, b };
        });
        const markers = [0, 1].map((i) => { const m = h('div', { class: 'pf-marker', html: pinSVG(i) }); strip.appendChild(m); return m; });
        const ghost = h('div', { class: 'pf-marker ghost' }); strip.appendChild(ghost);

        function fit() {
          const W = Math.min(root.clientWidth || window.innerWidth - 32, 948);
          const wide = window.innerWidth > window.innerHeight * 1.15 && W >= 760;
          body.classList.toggle('wide', wide);
          const gap = 6;
          const layStrip = (avail) => {
            const perRow = (avail - 24) / n >= 50 ? n : Math.ceil(n / 2);
            const sw = Math.floor(Math.min(76, (avail - 24 - 6 * (perRow - 1)) / perRow));
            strip.style.gridTemplateColumns = `repeat(${perRow}, ${sw}px)`;
            strip.style.setProperty('--sw', sw + 'px');
          };
          const top = board.getBoundingClientRect().top + window.scrollY;
          let cs;
          if (wide) {
            const H = window.innerHeight - top - 20;
            cs = Math.floor(Math.max(40, Math.min((H - 24 - gap * 5) / 6, 96)));
            layStrip(W - (6 * cs + 5 * gap + 24) - 20);
          } else {
            layStrip(W);
            const H = window.innerHeight - top - 20 - 8 - strip.offsetHeight - 8 - 104;
            cs = Math.floor(Math.max(40, Math.min((W - 24 - gap * 5) / 6, (H - 24 - gap * 5) / 6, 96)));
          }
          grid.style.setProperty('--cs', cs + 'px');
          grid.style.setProperty('--gap', gap + 'px');
          placeMarkers();
          drawWin();
        }

        function slotPoint(fi, m) {
          const sr = strip.getBoundingClientRect();
          const tr = (m === 0 ? slots[fi].a : slots[fi].b).getBoundingClientRect();
          return [tr.left - sr.left + tr.width / 2 - 18, tr.top - sr.top + tr.height / 2 - 18];
        }
        function placeMarkers() {
          [0, 1].forEach((m) => {
            const fi = st.pos[m];
            if (fi === null) { markers[m].style.opacity = 0; return; }
            const [x, y] = slotPoint(fi, m);
            const wasHidden = markers[m].style.opacity !== '1';
            if (wasHidden) markers[m].style.transition = 'none';
            markers[m].style.opacity = 1;
            markers[m].style.transform = `translate(${x}px, ${y}px)`;
            if (wasHidden) { void markers[m].offsetWidth; markers[m].style.transition = ''; }
          });
          if (preview) {
            const [x, y] = slotPoint(preview.fi, preview.m);
            ghost.innerHTML = pinSVG(preview.m, true);
            ghost.style.transform = `translate(${x}px, ${y}px)`;
            ghost.style.opacity = 1;
          } else ghost.style.opacity = 0;
        }

        function drawWin() {
          while (winSvg.firstChild) winSvg.removeChild(winSvg.firstChild);
          const res = result(st);
          if (!res || !res.line) { if (winSvg.parentNode) winSvg.remove(); return; }
          const cs = parseFloat(grid.style.getPropertyValue('--cs')) || 60, gap = 6, T = 6 * cs + 5 * gap;
          winSvg.setAttribute('viewBox', `0 0 ${T} ${T}`);
          const ctr = (c) => [(c % 6) * (cs + gap) + cs / 2, Math.floor(c / 6) * (cs + gap) + cs / 2];
          const [x1, y1] = ctr(res.line[0]), [x2, y2] = ctr(res.line[res.line.length - 1]);
          const ln = document.createElementNS(NS, 'line');
          [['x1', x1], ['y1', y1], ['x2', x2], ['y2', y2], ['stroke', '#ffd23f'], ['stroke-width', cs * 0.12], ['stroke-linecap', 'round'], ['opacity', 0.7]].forEach(([k, v]) => ln.setAttribute(k, v));
          winSvg.appendChild(ln);
          grid.appendChild(winSvg);
        }

        const markerName = (m) => MARK[m].name;
        const sentence = (mv) => {
          const ph = G.phase(st);
          if (ph === 'placeA') return 'Put the gold marker on ' + fmt(F[mv.fi]) + '.';
          const a = mv.m === 0 ? F[mv.fi] : F[st.pos[0]], b = mv.m === 1 ? F[mv.fi] : F[st.pos[1]];
          const p = a * b;
          const fa = (x) => (x < 0 ? '(' + fmt(x) + ')' : fmt(x));
          return markerName(mv.m)[0].toUpperCase() + markerName(mv.m).slice(1) + ' to ' + fmt(F[mv.fi]) + ': ' + fa(a) + ' × ' + fa(b) + ' = ' + fmt(p);
        };

        function paint() {
          const res = result(st), t = turnOf(), ph = G.phase(st);
          const legal = res ? [] : G.moves(st);
          cells.forEach((b, i) => {
            const o = st.owner[i];
            b.className = 'pf-cell';
            TD.clear(b);
            if (o >= 0) {
              b.style.setProperty('--pc', players[o].color);
              b.appendChild(h('span', { class: 'pf-chip' + (i === newCell ? ' new' : '') }, fmt(G.P[i])));
            } else b.appendChild(document.createTextNode(fmt(G.P[i])));
            if (i === st.lastCell && !res) b.classList.add('last');
            if (preview && preview.cell === i) { b.classList.add('target'); b.style.setProperty('--tc', players[t].color); }
            if (res && res.line && !res.line.includes(i)) b.classList.add('dim');
            b.disabled = !!res;
          });
          newCell = -1;
          slots.forEach((s, fi) => {
            [0, 1].forEach((m) => {
              const btn = m === 0 ? s.a : s.b;
              const ok = showMoves && legal.some((mv) => mv.fi === fi && mv.m === m);
              btn.classList.toggle('legal', ok);
              btn.disabled = !!res;
            });
          });
          placeMarkers();
          drawWin();
          if (res) return;
          banner.set(players[t], players[t].name + (ph === 'placeA' ? ': place the gold marker' : ph === 'placeB' ? ': place the blue marker' : ': move one marker'));
          drawControls();
        }

        function drawControls() {
          TD.clear(controls);
          const t = turnOf();
          if (preview) {
            controls.appendChild(h('div', { class: 'pf-preview', style: 'border-color:' + players[t].color }, sentence(preview)));
            controls.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn primary', onclick: commit }, preview.cell < 0 ? 'Place it' : 'Claim ' + fmt(G.P[preview.cell])),
              h('button', { class: 'btn ghost', onclick: () => { preview = null; paint(); } }, 'Cancel')));
            return;
          }
          if (confirming) {
            controls.appendChild(h('div', { class: 'row center' }, h('b', null, 'Take back the last move?'),
              h('button', { class: 'btn primary', onclick: undo }, 'Yes, undo'),
              h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No')));
            return;
          }
          const ph = G.phase(st);
          controls.appendChild(h('div', { class: 'pf-note' }, msg || (ph === 'placeA' ? 'First move: tap any number. No square yet.'
            : ph === 'placeB' ? 'Tap any number. You claim gold × blue.' : 'Tap above a number (gold) or below it (blue), or tap a square.')));
          if (need[0] !== need[1]) controls.appendChild(h('div', { class: 'muted small center' }, players[0].name + ' needs ' + need[0] + ' in a row. ' + players[1].name + ' needs ' + need[1] + '.'));
          controls.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn ghost', disabled: !hist.length, onclick: () => { confirming = true; drawControls(); } }, '↩ Undo'),
            h('button', { class: 'btn ghost', 'aria-pressed': String(showMoves), onclick: () => { showMoves = !showMoves; TD.store.set('productfour:show', showMoves); paint(); } }, showMoves ? '● Show moves: on' : '○ Show moves: off')));
        }

        function choose(mv) { preview = mv; msg = ''; confirming = false; TD.beep('tick'); paint(); }

        function tapSlot(fi, m) {
          if (result(st)) return;
          const ph = G.phase(st);
          const legal = G.moves(st);
          if (ph === 'placeA') return choose(legal.find((mv) => mv.fi === fi));
          if (ph === 'placeB') return choose(legal.find((mv) => mv.fi === fi));
          if (m === -1) {
            const c = legal.filter((mv) => mv.fi === fi);
            if (c.length === 1) return choose(c[0]);
            msg = c.length ? 'Tap above ' + fmt(F[fi]) + ' to move gold, or below it to move blue.' : 'No marker can move to ' + fmt(F[fi]) + ' right now.';
            preview = null; paint(); return;
          }
          const mv = legal.find((x) => x.fi === fi && x.m === m);
          if (mv) return choose(mv);
          preview = null;
          if (st.pos[m] === fi) msg = 'The ' + markerName(m) + ' marker is already on ' + fmt(F[fi]) + '. Move it to a different number.';
          else {
            const p = F[fi] * F[st.pos[1 - m]];
            msg = fmt(F[fi]) + ' × ' + fmt(F[st.pos[1 - m]]) + ' = ' + fmt(p) + ', and ' + fmt(p) + ' is already taken. Try another move.';
          }
          TD.beep('bad');
          paint();
        }

        function tapCell(i) {
          if (result(st)) return;
          const ph = G.phase(st);
          if (ph === 'placeA') { msg = 'First put the gold marker on a number in the strip below.'; paint(); return; }
          if (st.owner[i] >= 0) { msg = fmt(G.P[i]) + ' is already taken.'; preview = null; paint(); return; }
          const c = G.moves(st).filter((mv) => mv.cell === i);
          if (c.length) return choose(c[0]);
          preview = null;
          msg = 'You can\'t make ' + fmt(G.P[i]) + ' from here. One marker must stay where it is.';
          TD.beep('bad');
          paint();
        }

        function commit() {
          if (!preview) return;
          const mv = preview;
          hist.push([mv.m, mv.fi]);
          st = G.replay(starter, hist);
          preview = null; msg = ''; newCell = mv.cell;
          const res = result(st);
          TD.beep(mv.cell >= 0 ? 'good' : 'tick');
          if (res) { finish(res); return; }
          save();
          paint();
        }

        function undo() {
          confirming = false;
          hist.pop();
          st = G.replay(starter, hist);
          preview = null; msg = '';
          TD.beep('tick');
          save();
          paint();
        }

        function finish(res) {
          TD.store.del(SAVE);
          paint();
          TD.clear(controls);
          controls.classList.add('hidden');
          let title, sub, color;
          if (res.winner >= 0) {
            const w = players[res.winner];
            title = w.name + ' wins!';
            sub = (need[res.winner] === 5 ? 'Five' : 'Four') + ' in a row: ' + res.line.map((c) => fmt(G.P[c])).join(', ') + '.';
            color = w.color;
            banner.set(w, title);
          } else {
            title = 'A draw';
            sub = 'No move can claim a free square, so nobody can play on.';
            color = '#1f4e5f';
            banner.set(null, title);
          }
          TD.gameOver({ title, sub, color });
          TD.clear(over);
          over.classList.remove('hidden');
          over.appendChild(h('p', { style: 'font-weight:800' }, sub));
          over.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => play({ level: key, players, starter: 1 - starter, hist: [], need }) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players')));
        }

        onResize = () => { if (root.isConnected) fit(); };
        window.addEventListener('resize', onResize);
        paint();
        fit();
        const res0 = result(st);
        if (res0) finish(res0);
      }

      setup();
      return stopAll;
    },
  });

  TD._productfour = { LOGIC, productsOf, LEVELS };
})();
