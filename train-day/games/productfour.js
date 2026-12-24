// games/productfour.js — Product Four: two shared markers on a factor strip, claim the product, four in a row wins.
// Medium: factors 1–9. The 1–9 times table has exactly 36 different answers, so the 6×6 board holds each once.
// Advanced: factors −6..−1 and 1..6 (no 0). Their products are ±(the 18 different answers of the 1–6 table),
// again exactly 36 different values, so the 6×6 board holds each once. Every move lands on exactly one square.
(function () {
  'use strict';

  const LEVELS = {
    medium: { label: 'Medium', factors: [1, 2, 3, 4, 5, 6, 7, 8, 9], desc: 'Strip 1 to 9. The board holds every answer of the 1 to 9 times tables.' },
    advanced: { label: 'Advanced', factors: [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], desc: 'Strip −6 to 6, no 0. Answers can be negative.' },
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
.game-productfour .pf-cell .pf-chip.wait { visibility: hidden; }
/* The square's number stays visible under a chip that is still on its way. */
.game-productfour .pf-cell .pf-under { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
.game-productfour .pf-last { --pc:#888; text-align: center; font-weight: 900; font-size: 1.15rem; color: var(--pc); min-height: 1.5em; }
.game-productfour .pf-facts { text-align: center; font-weight: 700; color: var(--muted); max-width: 640px; margin: 6px auto 0; }
.game-productfour .pf-facts b { color: var(--pc); }
.game-productfour .pf-cell.td-fx-glow { box-shadow: 0 0 0 4px var(--td-glow), 0 0 16px 3px color-mix(in srgb, var(--td-glow) 60%, transparent); z-index: 1; }
.game-productfour .pf-cell.last::after { content: ''; position: absolute; inset: -4px; border: 3px solid #fff; border-radius: 13px; }
.game-productfour .pf-cell.target { box-shadow: 0 0 0 4px var(--tc), 0 0 12px 2px color-mix(in srgb, var(--tc) 50%, transparent), inset 0 -3px 0 rgba(140,85,30,.3); z-index: 1; }
.game-productfour .pf-cell.dim { color: rgba(90,58,24,.4); }
/* Outside the winning line, both players' chips fade the same way, so each still reads as its owner's colour. */
.game-productfour .pf-cell.dim .pf-chip { opacity: .45; box-shadow: none; }
.game-productfour .pf-strip { position: relative; display: grid; gap: 6px; padding: 8px 10px; border-radius: 18px;
  background: linear-gradient(180deg, #3b4d59, #24323d); box-shadow: inset 0 2px 0 rgba(255,255,255,.12), 0 6px 14px rgba(0,0,0,.25); }
.game-productfour .pf-slot { display: flex; flex-direction: column; align-items: stretch; width: var(--sw); }
.game-productfour .pf-track { height: 44px; border: 0; background: rgba(255,255,255,.06); border-radius: 10px; position: relative; }
.game-productfour .pf-track.legal::after { content: ''; position: absolute; left: 50%; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: #7de0b5; box-shadow: 0 0 8px #7de0b5; }
.game-productfour .pf-track.legal { background: rgba(125,224,181,.16); }
.game-productfour .pf-num { height: 34px; border: 0; border-radius: 10px; font-weight: 900; font-size: 1.3rem; color: #23303a; background: linear-gradient(180deg, #fffaf0, #e9dcc3); box-shadow: inset 0 -3px 0 rgba(0,0,0,.15); }
.game-productfour .pf-marker { position: absolute; left: 0; top: 0; width: 36px; height: 36px; pointer-events: none; transition: opacity .2s; filter: drop-shadow(0 3px 2px rgba(0,0,0,.4)); z-index: 3; }
.game-productfour .pf-marker.ghost { transition: none; z-index: 2; }
.game-productfour .pf-marker svg { width: 100%; height: 100%; display: block; }
.game-productfour .pf-strip.narrow .pf-track { height: 48px; }
.game-productfour .pf-strip.narrow .pf-num { font-size: 1.15rem; padding: 0; }
.game-productfour .pf-controls { min-height: 104px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.game-productfour .pf-preview { background: #fff8e3; border: 2px solid #d9b14a; border-radius: 14px; padding: 8px 14px; text-align: center; font-weight: 800; font-size: 1.15rem; }
.game-productfour .pf-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.rd-productfour { display: block; width: 100%; max-width: 440px; height: auto; margin: 10px auto; background: #fffdf8; border: 2px solid #e4dccd; border-radius: 14px; }
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-productfour *, .game-productfour *::before, .game-productfour *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
/* level badge (same look in every maths game) */
.game-productfour .lvl { display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px 3px 9px; border-radius: 999px; font-size: .82rem; font-weight: 800; white-space: nowrap; line-height: 1.5; }
.game-productfour .lvl.medium { background: #fbeccd; color: #6b4a00; }
.game-productfour .lvl.advanced { background: var(--rail); color: #fff; }
.game-productfour .lvl i { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
.game-productfour .lvl i b { width: 4px; border-radius: 1px; background: currentColor; opacity: .3; }
.game-productfour .lvl i b:nth-child(1) { height: 5px; } .game-productfour .lvl i b:nth-child(2) { height: 8px; } .game-productfour .lvl i b:nth-child(3) { height: 12px; }
.game-productfour .lvl.medium i b:nth-child(-n+2), .game-productfour .lvl.advanced i b { opacity: 1; }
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
      <text x="220" y="18" text-anchor="middle" font-size="13" fill="#66707a">Gold was on 4. Blue is on 7. Shakti moves gold to 6.</text>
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
      <text x="120" y="170" text-anchor="middle" font-size="12" fill="#66707a">Shakti claims 42</text>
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
    <h3>Goal</h3>
    <p class="goal">Be first to get four squares in a row: across, down or slanting.</p>
    <h3>Setting up</h3>
    <p>Two players share the iPad. There is a number strip with two markers: gold above the numbers, blue below. Both players move both markers.</p>
    <p><b>Medium</b> uses the numbers 1 to 9. <b>Advanced</b> uses −6 to 6, with no 0.</p>
    <p>First game? Tap <b>👀 Show me how</b>. It walks you through the first two turns.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Move <b>one</b> marker to a different number. Tap above a number for gold, below for blue. Or drag a marker.</li>
      <li>Multiply the two marked numbers. The answer is called the <b>product</b>.</li>
      <li>Check the times fact in the yellow box, like 6 × 7 = 42.</li>
      <li>Tap <b>Claim</b>. Your counter goes on that square.</li>
      <li>The square must be free. If it is taken, pick another move.</li>
    </ol>
    <p>The very first turn only places gold. The second turn places blue and claims a square.</p>
    <h3>How to win</h3>
    <p class="win">Four of your counters in a line wins. No move left, or a full board, is a draw.</p>
    <h3>Example</h3>
    ${RULE_SVG}
    <ul>
      <li>Gold is on 4. Blue is on 7.</li>
      <li>Shakti moves gold from 4 to 6. Blue stays on 7.</li>
      <li>6 × 7 = 42, so Shakti claims the 42 square.</li>
      <li>Now Appa moves one marker. Gold stays on 6, or blue stays on 7.</li>
    </ul>
    <hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">
    <h3>Tips</h3>
    <ul>
      <li>Look at Appa's next turn too. Which squares can he reach from here?</li>
      <li>12 can be made two ways: 2 × 6 or 3 × 4. 49 has one way: 7 × 7.</li>
      <li>Middle squares are in more lines than corners. Test it.</li>
      <li>Both markers can sit on the same number: 5 × 5 = 25.</li>
      <li>A green dot marks where a marker may go. The <b>Dots</b> button shows them for everyone, for one player, or for nobody.</li>
    </ul>
    <h3>Head starts</h3>
    <ul>
      <li>Under <b>Line to win</b>, pick the grown-up's name, for example <b>Appa needs five</b>.</li>
      <li>The child needs four in a row. The grown-up needs five.</li>
      <li>Set <b>Dots</b> to the child's name. Then only the child sees the dots.</li>
    </ul>
    <h3>The maths inside</h3>
    <p>Every move is a times-table fact. The 1 to 9 times table has exactly 36 different answers. The board has 36 squares, one for each answer. So every move lands on exactly one square.</p>
    <p>In Advanced, a negative times a negative is positive: −3 × −4 = 12. A negative times a positive is negative: −3 × 4 = −12.</p>
    <h3>Did you know?</h3>
    <p>Teachers play games like this with paper clips on a number line.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play to three in a row. The iPad stops at four, so check three by eye.</li>
      <li>Play on paper. Draw the 6×6 board and use two paper clips.</li>
    </ul>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-productfour')) document.head.appendChild(h('style', { id: 'css-productfour' }, CSS));
      const SAVE = 'productfour:game';
      let level = TD.store.get('productfour:level', 'medium');
      // Who sees the green dots: 'all', 'none' or one player's name. Older versions stored a true/false switch.
      let hintsFor = TD.store.get('productfour:hintsFor', TD.store.get('productfour:show', true) === false ? 'none' : 'all');
      let guideNow = false;
      const dropGuide = () => { if (TD.guideCancel) { TD.guideCancel(); return; } document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove()); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };
      // Head start: who needs five in a row. Stored by name, with the seat as a fallback when the names are typed
      // again. Older versions stored true ("player 2 needs five") or false.
      let hcap = TD.store.get('productfour:hcap2', TD.store.get('productfour:hcap', false) === true ? { name: TD.names()[1], seat: 1 } : { name: null, seat: -1 });
      let onResize = null, playGen = 0;
      let killPlay = null; // ends the last game's slides without letting them finish its turn
      const stopAll = () => { dropGuide(); if (killPlay) { killPlay(); killPlay = null; } if (TD.fx) TD.fx.undrag(root); if (onResize) { window.removeEventListener('resize', onResize); onResize = null; } };
      const seg = (options, value, onPick) => {
        const el = h('div', { class: 'seg' });
        options.forEach(([v, label]) => el.appendChild(h('button', { class: 'seg-btn' + (v === value ? ' on' : ''), onclick: () => onPick(v) }, label)));
        return el;
      };

      function setup() {
        stopAll();
        // Names typed but not started yet survive a tap on an option (each option redraws the setup screen).
        { const all = TD.names(); root.querySelectorAll('.setup .name-input').forEach((inp, i) => { if (inp.value.trim()) all[i] = inp.value.trim(); }); TD.saveNames(all); }
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.hist && LEVELS[saved.level]) {
          root.appendChild(h('div', { class: 'card pf-resume' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players[0].name + ' and ' + saved.players[1].name + ', ' + LEVELS[saved.level].label + ', ' + saved.hist.length + (saved.hist.length === 1 ? ' move' : ' moves') + ' so far.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        // Line to win: the buttons carry the names as they are typed (playerSetup's onCount).
        const hcBox = h('div');
        const paintHc = (live) => {
          const nm = TD.names().slice(); (live || []).forEach((n, i) => { nm[i] = n; });
          const cur = hcap && hcap.name != null ? ([0, 1].find((i) => nm[i] === hcap.name) ?? ([0, 1].includes(hcap.seat) ? hcap.seat : -1)) : -1;
          TD.clear(hcBox);
          hcBox.append(h('h3', null, 'Line to win'),
            seg([[-1, 'Four for both'], [1, nm[1] + ' needs five'], [0, nm[0] + ' needs five']], cur, (v) => { hcap = v < 0 ? { name: null, seat: -1 } : { name: nm[v], seat: v }; TD.store.set('productfour:hcap2', hcap); paintHc(live); }),
            h('p', { class: 'muted small mt' }, cur < 0 ? 'Both players need four in a row.' : 'Head start: ' + nm[cur] + ' needs five in a row. ' + nm[1 - cur] + ' needs four.'));
        };
        paintHc();
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], level, (v) => { level = v; TD.store.set('productfour:level', v); setup(); }),
            h('p', { class: 'muted small mt' }, LEVELS[level].desc)),
          hcBox);
        const wrap = TD.playerSetup(root, { id: 'productfour', min: 2, max: 2, extra, onCount: (n, names) => paintHc(names) }, (ps) => {
          const need = [4, 4];
          if (hcap && hcap.name != null) { const i = ps.findIndex((p) => p.name === hcap.name); const k = i >= 0 ? i : hcap.seat; if (k === 0 || k === 1) need[k] = 5; }
          play({ level, players: ps, starter: 0, hist: [], need });
        });
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { guideNow = true; wrap.querySelector('.btn.primary.big').click(); } }, '👀 Show me how')));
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
        let preview = null, confirming = false, msg = '', newCell = -1, landing = -1, winAt = 0;
        const gen = ++playGen;
        const ownerAt = (i) => (starter + i) % 2;
        const turnOf = () => ownerAt(hist.length);
        const save = () => TD.store.set(SAVE, { level: key, players, starter, hist, need });

        const banner = TD.turnBanner();
        const grid = h('div', { class: 'pf-grid' });
        const board = h('div', { class: 'pf-board' }, grid);
        const strip = h('div', { class: 'pf-strip' });
        const controls = h('div', { class: 'pf-controls' });
        const over = h('div', { class: 'game-over hidden' });
        const lvlEl = h('span', { class: 'lvl ' + key }, h('i', null, h('b'), h('b'), h('b')), key === 'advanced' ? 'Advanced · −6 to 6' : 'Medium · 1 to 9');
        // The last claim stays on show in the mover's colour, so the other player can check the times fact.
        const lastEl = h('div', { class: 'pf-last' });
        const side = h('div', { class: 'pf-side' }, lvlEl, lastEl, strip, controls);
        const body = h('div', { class: 'pf-body' }, board, side);
        root.appendChild(h('div', { class: 'pf-play' }, banner, body, over));

        const cells = G.P.map((v, i) => {
          const b = h('button', { class: 'pf-cell', 'aria-label': 'Square ' + fmt(v), onclick: () => tapCell(i) }, fmt(v));
          grid.appendChild(b);
          return b;
        });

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
        // Drag a marker along the strip (tapping still works). Legal spots glow while it moves, if the dots are on
        // for this player; a spot that can't be used sends the marker back with a shake and the reason.
        const trackOf = (m, fi) => (m === 0 ? slots[fi].a : slots[fi].b);
        const drags = [0, 1].map((m) => (TD.fx && window.gsap && window.Draggable ? TD.fx.drag(markers[m], {
          targets: () => F.map((_, fi) => trackOf(m, fi)).filter((_, fi) => fi !== st.pos[m]),
          legal: (t) => !hintsOn(turnOf()) || G.moves(st).some((mv) => mv.m === m && trackOf(m, mv.fi) === t),
          onStart: () => { hurry(); draggingM = m; preview = null; msg = ''; confirming = false; paint(); },
          // The square this spot would claim lights up under the moving marker.
          onHover: (t) => {
            cells.forEach((c) => c.classList.remove('target'));
            const fi = t ? F.findIndex((_, k) => trackOf(m, k) === t) : -1;
            const mv = fi >= 0 ? G.moves(st).find((x) => x.m === m && x.fi === fi) : null;
            if (mv && mv.cell >= 0) { cells[mv.cell].classList.add('target'); cells[mv.cell].style.setProperty('--tc', players[turnOf()].color); }
            // The times fact for this spot, live while the marker moves.
            const note = controls.querySelector('.pf-note');
            if (note) note.textContent = mv ? sentence(mv) : fi >= 0 ? 'No square from here.' : 'Drop the ' + markerName(m) + ' marker on a number.';
          },
          onDrop: (t) => {
            draggingM = -1;
            const fi = F.findIndex((_, k) => trackOf(m, k) === t);
            const mv = G.moves(st).find((x) => x.m === m && x.fi === fi);
            if (!mv) { tapSlot(fi, m); return false; }
            dragged[m] = true;
            preview = Object.assign({ dragged: true }, mv); msg = ''; confirming = false;
            paint();
            return true;
          },
          onCancel: () => { draggingM = -1; settleMarker(m, true); },
        }) : null));
        markers.forEach((el, m) => el.addEventListener('click', () => { if (!drags[m] || !drags[m].active) tapSlot(st.pos[m], m); }));
        let mk = 36; // marker size in px; smaller on a phone

        function fit() {
          const wide0 = window.innerWidth > window.innerHeight * 1.15;
          const W = Math.min(root.clientWidth || window.innerWidth - 32, wide0 ? 1140 : 948);
          const wide = wide0 && W >= 760;
          body.classList.toggle('wide', wide);
          const gap = 6;
          // One row keeps the number line in order. On a phone the 1 to 9 strip still fits in one row with
          // narrower slots (taller tracks keep them easy to tap); only the 12-number Advanced strip wraps, at the sign.
          const layStrip = (avail) => {
            let pad = 10, sg = 6, perRow = n;
            let sw = (avail - 2 * pad - sg * (n - 1)) / n;
            if (sw < 50) { pad = 6; sg = 3; sw = (avail - 2 * pad - sg * (n - 1)) / n; }
            if (sw < 33) { pad = 10; sg = 6; perRow = Math.ceil(n / 2); sw = (avail - 2 * pad - sg * (perRow - 1)) / perRow; }
            sw = Math.floor(Math.min(76, sw));
            strip.style.gridTemplateColumns = `repeat(${perRow}, ${sw}px)`;
            strip.style.gap = sg + 'px';
            strip.style.padding = '8px ' + pad + 'px';
            strip.style.setProperty('--sw', sw + 'px');
            strip.classList.toggle('narrow', sw < 44);
            mk = Math.min(36, sw + 2);
            [...markers, ghost].forEach((m) => { m.style.width = mk + 'px'; m.style.height = mk + 'px'; });
          };
          const top = board.getBoundingClientRect().top + window.scrollY;
          let cs;
          if (wide) {
            const H = window.innerHeight - top - 20;
            // The side panel needs room for the whole 1 to 9 strip in one row (slots at least 46px wide, so every
            // track is a full finger wide), so the board gives up a little width. The 12-number Advanced strip still
            // splits at the sign, as on a phone.
            const stripNeed = n <= 9 ? n * 46 + (n - 1) * 3 + 12 : 0;
            const byWidth = stripNeed ? (W - 20 - stripNeed - 24 - gap * 5) / 6 : 112;
            cs = Math.floor(Math.max(40, Math.min((H - 24 - gap * 5) / 6, byWidth, 112)));
            layStrip(W - (6 * cs + 5 * gap + 24) - 20);
          } else {
            layStrip(W);
            const H = window.innerHeight - top - 20 - 8 - strip.offsetHeight - 8 - 104 - (need[0] !== need[1] ? 24 : 0) - lvlEl.offsetHeight - 8 - lastEl.offsetHeight - 8;
            cs = Math.floor(Math.max(40, Math.min((W - 24 - gap * 5) / 6, (H - 24 - gap * 5) / 6, 112)));
          }
          grid.style.setProperty('--cs', cs + 'px');
          grid.style.setProperty('--gap', gap + 'px');
          placeMarkers(true);
        }

        function slotPoint(fi, m) {
          const sr = strip.getBoundingClientRect();
          const tr = (m === 0 ? slots[fi].a : slots[fi].b).getBoundingClientRect();
          return [tr.left - sr.left + tr.width / 2 - mk / 2, tr.top - sr.top + tr.height / 2 - mk / 2];
        }
        // A marker dropped by drag stays where it was dropped while its move waits for Claim. Any other change
        // (Cancel, a tap elsewhere, Take back) slides it home; a resize puts it home at once.
        const dragged = [false, false];
        let draggingM = -1;
        function settleMarker(m, animate) {
          if (!dragged[m]) return;
          dragged[m] = false;
          const from = TD.fx.where(markers[m]);
          window.gsap.set(markers[m], { x: 0, y: 0 });
          if (animate) TD.fx.move(markers[m], null, { from, duration: 0.25 });
        }
        function placeMarkers(resized) {
          [0, 1].forEach((m) => {
            const fi = st.pos[m];
            if (dragged[m] && draggingM !== m && (resized || !(preview && preview.m === m && preview.dragged))) settleMarker(m, !resized);
            if (fi === null) { markers[m].style.opacity = 0; markers[m].style.pointerEvents = 'none'; return; }
            const [x, y] = slotPoint(fi, m);
            markers[m].style.opacity = 1;
            markers[m].style.pointerEvents = drags[m] && !result(st) ? 'auto' : 'none';
            markers[m].style.left = x + 'px'; markers[m].style.top = y + 'px';
          });
          if (preview && preview.dragged && dragged[preview.m]) ghost.style.opacity = 0;
          else if (preview) {
            const [x, y] = slotPoint(preview.fi, preview.m);
            ghost.innerHTML = pinSVG(preview.m, true);
            ghost.style.left = x + 'px'; ghost.style.top = y + 'px';
            ghost.style.opacity = 1;
          } else ghost.style.opacity = 0;
        }

        // Green dots ("Show moves") can be on for everyone, for one player, or for nobody.
        const knownHint = () => hintsFor === 'all' || hintsFor === 'none' || players.some((p) => p.name === hintsFor);
        const hintsOn = (pi) => (knownHint() ? hintsFor === 'all' || hintsFor === players[pi].name : true);
        const hintsLabel = () => (!knownHint() || hintsFor === 'all' ? 'everyone' : hintsFor === 'none' ? 'nobody' : hintsFor);
        function cycleHints() {
          const order = ['all', players[0].name, players[1].name, 'none'];
          const k = order.indexOf(knownHint() ? hintsFor : 'all');
          hintsFor = order[(k + 1) % order.length];
          TD.store.set('productfour:hintsFor', hintsFor);
          paint();
        }
        const markerName = (m) => MARK[m].name;
        const fa = (x) => (x < 0 ? '(' + fmt(x) + ')' : fmt(x));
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
          const showMoves = hintsOn(t);
          cells.forEach((b, i) => {
            const o = st.owner[i];
            b.className = 'pf-cell';
            TD.clear(b);
            if (o >= 0) {
              b.style.setProperty('--pc', players[o].color);
              if (i === newCell) b.appendChild(h('span', { class: 'pf-under' }, fmt(G.P[i])));
              b.appendChild(h('span', { class: 'pf-chip' + (i === newCell ? ' wait' : '') }, fmt(G.P[i])));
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
          // Last claim: "Shakti: 8 × 7 = 56", until the next claim.
          if (st.lastCell >= 0 && st.pos[0] !== null && st.pos[1] !== null) {
            const who = players[st.owner[st.lastCell]];
            lastEl.style.setProperty('--pc', who.color);
            lastEl.textContent = who.name + ': ' + fa(F[st.pos[0]]) + ' × ' + fa(F[st.pos[1]]) + ' = ' + fmt(G.P[st.lastCell]);
          } else lastEl.textContent = '';
          if (res) return;
          // While a claimed chip is still flying, the banner stays with the player who claimed it.
          if (landing >= 0) { banner.set(players[landing], players[landing].name + ' claims ' + fmt(G.P[st.lastCell])); drawControls(); return; }
          banner.set(players[t], players[t].name + (preview ? (preview.cell < 0 ? ': tap Place it' : ': check, then Claim')
            : ph === 'placeA' ? ': place the gold marker' : ph === 'placeB' ? ': place the blue marker' : ': move one marker'));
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
              h('button', { class: 'btn primary', onclick: undo }, 'Yes, take it back'),
              h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No')));
            return;
          }
          const ph = G.phase(st);
          controls.appendChild(h('div', { class: 'pf-note' }, msg || (ph === 'placeA' ? 'Tap any number in the strip. Nobody claims a square yet.'
            : ph === 'placeB' ? 'Tap any number in the strip. You claim gold × blue.' : 'Tap above a number to move gold, or below it to move blue.')));
          if (need[0] !== need[1]) controls.appendChild(h('div', { class: 'muted small center' }, players[0].name + ' needs ' + need[0] + ' in a row. ' + players[1].name + ' needs ' + need[1] + '.'));
          controls.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn ghost', disabled: !hist.length, onclick: undoAsk }, '↶ Take back'),
            h('button', { class: 'btn ghost pf-hints', onclick: cycleHints }, (hintsFor === 'none' ? '○' : '●') + ' Dots: ' + hintsLabel())));
        }

        function choose(mv) { preview = mv; msg = ''; confirming = false; if (TD.sound) TD.sound('tap'); paint(); }
        // A move that is still sliding finishes at once when someone taps again, so no tap acts on a stale board.
        let pending = null;
        killPlay = () => { pending = null; landing = -1; if (TD.fx) TD.fx.skip(); };
        const hurry = () => { if (!pending) return; const f = pending; pending = null; if (TD.fx) TD.fx.skip(); f(); };
        // Not allowed: the strip gives a small shake beside the reason.
        const nope = (el) => { if (TD.fx) TD.fx.shake(el || strip, { px: 5, sound: 'nope' }); };

        function tapSlot(fi, m) {
          hurry();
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
          paint();
          nope(st.pos[m] === fi ? markers[m] : slots[fi].el);
        }

        function tapCell(i) {
          hurry();
          if (result(st)) return;
          const ph = G.phase(st);
          if (ph === 'placeA') { msg = 'First tap a number in the strip to place the gold marker.'; paint(); return; }
          if (st.owner[i] >= 0) { msg = fmt(G.P[i]) + ' is already taken. Tap a free square.'; preview = null; paint(); return; }
          const c = G.moves(st).filter((mv) => mv.cell === i);
          if (c.length) return choose(c[0]);
          preview = null;
          msg = 'You can\'t make ' + fmt(G.P[i]) + ' from here. One marker must stay where it is. Pick another square.';
          paint();
          nope(cells[i]);
        }

        // Claim: the marker slides along the strip, then the product square lights up as it lands.
        function commit() {
          hurry();
          if (!preview || result(st)) return;
          const mv = preview, M = markers[mv.m];
          const placing = st.pos[mv.m] === null;
          const from = TD.fx && !placing ? TD.fx.where(M) : null;
          if (dragged[mv.m]) { dragged[mv.m] = false; window.gsap.set(M, { x: 0, y: 0 }); }
          const mover = turnOf();
          hist.push([mv.m, mv.fi]);
          st = G.replay(starter, hist);
          preview = null; msg = ''; newCell = mv.cell;
          const res = result(st);
          if (res) { TD.store.del(SAVE); winAt = performance.now(); } else save();
          if (TD.fx && mv.cell >= 0) landing = mover;
          paint();
          const done = () => {
            const chip = mv.cell >= 0 ? cells[mv.cell].querySelector('.pf-chip') : null;
            if (chip) chip.classList.remove('wait');
            const under = mv.cell >= 0 ? cells[mv.cell].querySelector('.pf-under') : null;
            if (under) under.remove();
            if (landing >= 0) { landing = -1; if (!res) paint(); }
            if (res) finish(res);
          };
          if (!TD.fx) { done(); return; }
          pending = done;
          const slide = placing ? TD.fx.land(M, { sound: 'place' }) : TD.fx.move(M, null, { from, duration: 0.4, sound: 'slide' });
          slide.then(() => {
            if (pending !== done) return null;
            const chip = mv.cell >= 0 ? cells[mv.cell].querySelector('.pf-chip') : null;
            if (!chip) return null;
            chip.classList.remove('wait');
            return Promise.all([TD.fx.land(chip, { sound: 'place' }), TD.fx.pop(cells[mv.cell], { scale: 1.08 })]);
          }).then(() => { if (pending === done) { pending = null; done(); } });
          // If animation frames are slow (Low Power Mode, a throttled tab), the turn goes on anyway.
          setTimeout(() => { if (pending === done && gen === playGen) { pending = null; done(); } }, 1400);
        }

        function undoAsk() { hurry(); if (!hist.length || result(st)) return; confirming = true; drawControls(); }

        function undo() {
          hurry();
          confirming = false;
          if (!hist.length) return;
          const [m] = hist[hist.length - 1];
          const from = TD.fx ? TD.fx.where(markers[m]) : null;
          hist.pop();
          st = G.replay(starter, hist);
          preview = null; msg = '';
          save();
          paint();
          // The marker slides back to where it was (or lifts off, if this was its first placing).
          if (TD.fx && st.pos[m] !== null) TD.fx.move(markers[m], null, { from, duration: 0.3, sound: 'slide' });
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
            const fa = (x) => (x < 0 ? '(' + fmt(x) + ')' : fmt(x));
            sub = (need[res.winner] === 5 ? 'Five' : 'Four') + ' in a row: ' + res.line.map((c) => fmt(G.P[c])).join(', ') + '. '
              + 'The last move was ' + fa(F[st.pos[0]]) + ' × ' + fa(F[st.pos[1]]) + ' = ' + fmt(G.P[st.lastCell]) + '.';
            color = w.color;
            banner.set(w, title);
          } else {
            title = 'A draw';
            sub = 'No move can claim a free square, so nobody can play on.';
            color = '#1f4e5f';
            banner.set(null, title);
          }
          const w = res.winner >= 0 ? players[res.winner] : null;
          if (need[0] !== need[1]) sub += ' Head start: ' + players[need[0] > need[1] ? 0 : 1].name + ' needed five in a row.';
          // Every times fact each player claimed, in order.
          const facts = [[], []];
          { const pos = [null, null]; hist.forEach(([m, fi], i) => { const placing = pos[0] === null; pos[m] = fi; if (!placing) facts[ownerAt(i)].push(fa(F[pos[0]]) + '×' + fa(F[pos[1]])); }); }
          // Questions that fit the game just played.
          const own = TD.shuffle(TD.get('productfour').debrief.slice());
          if (need[0] !== need[1]) own.splice(1, 0, 'Was five in a row a fair head start? Keep it, or change it next time?');
          let shown = false;
          const card = () => {
            if (shown || gen !== playGen || !root.isConnected || !result(st)) return;
            shown = true;
            TD.gameOver({ title, sub, color, winner: w, players, questions: own.concat(TD.shuffle(TD.DEBRIEF)) });
          };
          // The winning line lights up on the board first, then the card comes: within 2.5 s of the claim, even if
          // a tween stalls.
          if (TD.fx && w && res.line && !resumed) {
            TD.fx.glowLine(res.line.map((c) => cells[c]), '#ffd23f', { sound: 'chime' })
              .then(() => { const last = cells[st.lastCell]; if (last) TD.fx.burst(last, w.color); return TD.fx.wait(900); })
              .then(card);
            setTimeout(card, Math.max(300, 2500 - (winAt ? performance.now() - winAt : 0)));
          } else {
            if (TD.fx && w && res.line) TD.fx.glowLine(res.line.map((c) => cells[c]), '#ffd23f');
            card();
          }
          TD.clear(over);
          over.classList.remove('hidden');
          over.appendChild(h('p', { style: 'font-weight:800' }, sub));
          over.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => play({ level: key, players, starter: 1 - starter, hist: [], need }) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players')));
          over.appendChild(h('div', { class: 'pf-facts' }, 'Facts used: ', players.map((p, i) => facts[i].length ? h('span', { style: '--pc:' + p.color }, i && facts[0].length ? ' · ' : '', h('b', null, p.name), ' ' + facts[i].join(', ')) : null)));
        }

        onResize = () => { if (root.isConnected) fit(); };
        window.addEventListener('resize', onResize);
        paint();
        fit();
        const res0 = result(st);
        let resumed = !!res0;
        if (res0) finish(res0);
        else if (!hist.length) {
          if (guideNow) { guideNow = false; runGuide(); } else TD.offerGuide('productfour', runGuide);
        }

        // Guided first two turns: place gold on 3, place blue on 4, claim 3 × 4 = 12. Both numbers exist at both levels.
        resumed = false;

        function runGuide() {
          const a = players[starter].name, b = players[1 - starter].name;
          const btn = () => controls.querySelector('.btn.primary');
          TD.guide([
            { target: () => slots[F.indexOf(3)].a, text: a + ': tap above the 3. That puts the gold marker there.' },
            { target: btn, text: 'Tap Place it. The first turn only places gold.' },
            { target: () => slots[F.indexOf(4)].b, text: b + ': tap below the 4 for the blue marker.' },
            // The whole side panel is lit, so the bubble does not cover the blue marker or the times fact.
            { target: () => side, until: () => hist.length >= 2, text: 'Gold 3 × blue 4 = 12. Tap Claim 12.' },
            { target: () => cells[G.cellOf.get(12)], next: true, text: 'The 12 square is ' + b + '\'s. From now on, move one marker each turn. ' + a + ', your go.' },
          ], { id: 'productfour' });
        }
      }

      setup();
      return stopAll;
    },
  });

  TD._productfour = { LOGIC, productsOf, LEVELS };
})();
