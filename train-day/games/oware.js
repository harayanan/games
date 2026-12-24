// games/oware.js — Oware (Abapa rules), the Ghanaian mancala game. 2 players, pass-the-iPad or face to face.
// Pits 0..5 are the bottom row (player 0, left to right); pits 6..11 are the top row (player 1, right to left).
// Sowing goes i -> i+1, which is anticlockwise seen from above.
(function () {
  'use strict';

  // ---------- pure rules (the self-play test uses TD.get('oware').logic) ----------
  const owner = (i) => (i < 6 ? 0 : 1);
  const sideSum = (pits, p) => { let s = 0; for (let i = p * 6; i < p * 6 + 6; i++) s += pits[i]; return s; };

  // Sow from pit i for player p. Returns the new pits plus what happened (does not touch stores).
  function simulate(pits0, i, p) {
    const pits = pits0.slice();
    let n = pits[i], j = i;
    pits[i] = 0;
    const path = [];
    while (n > 0) {
      j = (j + 1) % 12;
      if (j === i) continue; // 12 or more seeds: skip the pit you started from
      pits[j]++; n--; path.push(j);
    }
    const last = j, lastCount = pits[j];
    let caught = [];
    let k = last;
    while (owner(k) !== p && (pits[k] === 2 || pits[k] === 3)) {
      caught.push(k);
      k = (k + 11) % 12;
    }
    let grandSlam = false;
    if (caught.length) {
      const after = pits.slice();
      caught.forEach((c) => { after[c] = 0; });
      if (sideSum(after, 1 - p) === 0) { grandSlam = true; caught = []; }
    }
    let got = 0;
    caught.forEach((c) => { got += pits[c]; pits[c] = 0; });
    return { pits, path, last, lastCount, caught, got, grandSlam };
  }

  // Legal moves for player p: pits with seeds; if the opponent has none, only moves that give them seeds.
  function legalMoves(pits, p) {
    const mine = [];
    for (let i = p * 6; i < p * 6 + 6; i++) if (pits[i] > 0) mine.push(i);
    if (sideSum(pits, 1 - p) > 0) return mine;
    return mine.filter((i) => sideSum(simulate(pits, i, p).pits, 1 - p) > 0);
  }

  // S = { pits, stores, turn, msc (moves since a capture), seeds }
  function applyMove(S, i) {
    const r = simulate(S.pits, i, S.turn);
    const stores = S.stores.slice();
    stores[S.turn] += r.got;
    return { r, next: { pits: r.pits, stores, turn: 1 - S.turn, msc: r.got ? 0 : (S.msc || 0) + 1, seeds: S.seeds } };
  }

  // Is the game over at the start of S.turn's turn? Returns null or { reason, pits, stores } with seeds counted.
  function endCheck(S) {
    const total = S.seeds * 12, need = total / 2 + 1;
    if (S.stores[0] >= need || S.stores[1] >= need) return { reason: 'most', pits: S.pits, stores: S.stores };
    if (legalMoves(S.pits, S.turn).length) return null;
    return countUp(S, S.pits.every((x) => x === 0) ? 'empty' : 'nofeed');
  }
  function countUp(S, reason) {
    const stores = [S.stores[0] + sideSum(S.pits, 0), S.stores[1] + sideSum(S.pits, 1)];
    return { reason, pits: Array(12).fill(0), stores, left: [sideSum(S.pits, 0), sideSum(S.pits, 1)] };
  }

  // ---------- rules manual diagrams ----------
  function ruleBoard(counts, opts) {
    // counts: 12 numbers, pit index order. opts: { hi: {idx: colour}, arrow: true, caption }
    opts = opts || {};
    const px = (i) => (i < 6 ? 52 + 72 * i : 52 + 72 * (11 - i));
    const py = (i) => (i < 6 ? 150 : 72);
    let s = `<svg class="rd-oware" viewBox="0 0 476 ${opts.caption ? 250 : 222}" role="img" aria-label="${opts.label || 'Oware board'}">` +
      `<defs><linearGradient id="rdo-w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c98b4f"/><stop offset=".5" stop-color="#b37438"/><stop offset="1" stop-color="#9a5f2b"/></linearGradient>` +
      `<radialGradient id="rdo-p" cx=".5" cy=".35" r=".65"><stop offset="0" stop-color="#5e3519"/><stop offset="1" stop-color="#8a5429"/></radialGradient></defs>` +
      `<rect x="6" y="30" width="464" height="164" rx="34" fill="url(#rdo-w)" stroke="#6e4020" stroke-width="4"/>` +
      `<text x="238" y="20" text-anchor="middle" font-size="15" font-weight="800" fill="#2a9d8f">Other player's row</text>` +
      `<text x="238" y="214" text-anchor="middle" font-size="15" font-weight="800" fill="#e4572e">Your row</text>`;
    for (let i = 0; i < 12; i++) {
      const x = px(i), y = py(i), hi = opts.hi && opts.hi[i];
      s += `<circle cx="${x}" cy="${y}" r="29" fill="url(#rdo-p)" stroke="${hi || '#5c351a'}" stroke-width="${hi ? 5 : 2}"/>` +
        `<text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="#fff6e6">${counts[i]}</text>`;
    }
    if (opts.arrow) {
      const a = (d) => `<path d="${d}" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round" marker-end="url(#rdo-a)"/>`;
      s += `<defs><marker id="rdo-a" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#ffd23f"/></marker></defs>` +
        a(`M ${px(4) + 8} 182 Q ${(px(4) + px(5)) / 2} 200 ${px(5) - 12} 184`) +
        a(`M ${px(5) + 31} 138 Q 466 111 ${px(6) + 33} 86`) +
        a(`M ${px(6) - 8} 40 Q ${(px(6) + px(7)) / 2} 22 ${px(7) + 12} 39`);
    }
    if (opts.caption) s += `<text x="238" y="242" text-anchor="middle" font-size="15" font-weight="700" fill="#66707a">${opts.caption}</text>`;
    return s + '</svg>';
  }
  const EX_BEFORE = [4, 0, 2, 1, 3, 4, 1, 2, 0, 5, 4, 4];
  const EX_AFTER = [4, 0, 2, 1, 0, 5, 2, 3, 0, 5, 4, 4];

  const RULES = `
    <p><b>Oware</b> (say "oh-WAH-ray") is a seed game from Ghana in West Africa.</p>
    <h3>Goal</h3>
    <p class="goal">Capture 25 of the 48 seeds.</p>
    <h3>Setup</h3>
    <p>Each player has a row of 6 pits and a store. The row nearest you is yours. Every pit starts with 4 seeds.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap a pit in your row. Count where its last seed will land. Then tap it again.</li>
      <li>The seeds go round the board, one in each pit. They go right along your row, then back along the other row.</li>
      <li>Look at the pit where the last seed landed. Is it in the other row, with 2 or 3 seeds now? Capture them.</li>
      <li>Then look at the pit just before it. Also 2 or 3, in the other row? Capture it too. Keep going back.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">The first player with 25 seeds in their store wins. 24 each is a draw.</p>
    <h3>A tiny example</h3>
    <p>Your yellow pit has 3 seeds. You sow them into the next three pits.</p>
    ${ruleBoard(EX_BEFORE, { arrow: true, hi: { 4: '#ffd23f' }, label: 'Before: sow the 3 seeds from the yellow pit' })}
    <p>The last seed makes 3 in the other row. Capture them. The pit before it now has 2. Capture those too. That is 5 seeds.</p>
    ${ruleBoard(EX_AFTER, { hi: { 6: '#e4572e', 7: '#e4572e' }, caption: 'The two red pits (2 + 3 = 5 seeds) go to your store.', label: 'After: two pits captured' })}
    <h3>Three special rules</h3>
    <ul>
      <li><b>Big pits:</b> 12 or more seeds go all the way round. Skip the pit you started from.</li>
      <li><b>Feed them:</b> has the other player no seeds? Then you must give them some, if you can.</li>
      <li><b>Grand slam:</b> would you capture every seed in their row? Then you capture nothing.</li>
    </ul>
    <h3>When the game gets stuck</h3>
    <ul>
      <li>The other player has no seeds, and you can't give any? The game ends. You keep the seeds in your row.</li>
      <li>Only a few seeds left going round and round? Both agree, then tap <b>End game and count</b>. Each player keeps the seeds in their own row.</li>
    </ul>
    <hr>
    <h3>Tips</h3>
    <ul>
      <li>Count before you tap. How many seeds will the last pit have?</li>
      <li>Your pits with 1 or 2 seeds are in danger. One more makes 2 or 3 for the other player.</li>
      <li>Save up seeds in one pit. Later it can go all the way round and sweep up captures.</li>
      <li>Empty pits in the other row can become captures for you.</li>
      <li>The "In hand" sign shows how many seeds are left to drop. In a hurry? Tap <b>Skip to the end</b>.</li>
    </ul>
    <h3>Head start for the child</h3>
    <p>The child goes first. Tap <b>Show moves</b> until it shows the child's name: the rings and Check my count are then for the child only. The adult never uses Take back. Still too easy for the adult? The child may take back two moves per game.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Try the quick game with 3 seeds per pit. Pick it on the setup screen. You need 19 seeds to win. Is it more fun?</li>
      <li>Invent a house rule. Maybe you can also capture pits with 4. Try it with real seeds or buttons. Is it better?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Oware is one of the mancala games, played across Africa and Asia for a very long time. Pallanguzhi from South India is a cousin. These rules are called <b>Abapa</b>. People use them in Ghana and in contests. Oware also travelled to the Caribbean. In Antigua it is called Warri. A story from Ghana says a man and a woman played for so long that they got married, so they could keep playing.</p>`;

  const CSS = `
.game-oware .ow-play { --bh: calc(100dvh - 300px); display: flex; flex-direction: column; align-items: center; gap: 8px; }
/* iPad upright, lying flat between two players: centre the board so both ends of the table get the same space */
@media (orientation: portrait) and (min-width: 600px) { .game-oware .ow-play { min-height: calc(100dvh - 170px); justify-content: center; }
  /* room for two rows of buttons, so the centred board stays still when "Check my count" appears */
  .game-oware .ow-controls { min-height: 104px; align-content: flex-start; } }
.game-oware .ow-status { --pc: #888; width: 100%; max-width: 900px; min-height: 60px; display: flex; align-items: center; justify-content: center;
  text-align: center; font-weight: 800; font-size: 1.08rem; border-radius: 14px; padding: 7px 14px; background: #efe5d3; color: #5a3a1c; line-height: 1.25;
  transition: background .25s, color .25s; }
.game-oware .ow-status.on { background: var(--pc); color: #fff; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 70%, black); }
.game-oware .ow-status.flip { transform: rotate(180deg); }
.game-oware .ow-svg { display: block; height: auto; touch-action: manipulation; width: min(100%, 900px, calc(var(--bh) * 1.524)); }
.game-oware .ow-pit { cursor: pointer; }
.game-oware .ow-seed { transition: opacity .2s; }
.game-oware .ow-new { animation: ow-drop .28s ease-out both; }
@keyframes ow-drop { from { transform: translateY(-14px); opacity: 0; } to { transform: none; opacity: 1; } }
.game-oware .ow-ring-sel { animation: ow-pulse 1.2s ease-in-out infinite; }
@keyframes ow-pulse { 50% { stroke-opacity: .45; } }
.game-oware .ow-controls { display: flex; gap: 8px; align-items: center; justify-content: center; flex-wrap: wrap; }
.game-oware .ow-controls .btn { min-height: 44px; padding: 6px 14px; font-size: .95rem; }
.game-oware .ow-controls .seg-btn { min-height: 44px; padding: 6px 12px; }
.game-oware .ow-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-oware .ow-opts { display: flex; flex-direction: column; gap: 12px; }
.game-oware .gd-ask { display: flex; align-items: center; gap: 10px; font-weight: 700; min-height: 44px; cursor: pointer; }
.game-oware .gd-cb { width: 24px; height: 24px; accent-color: var(--leaf); flex: none; }
@media (orientation: landscape) and (max-height: 900px) { .game-oware .ow-play { --bh: calc(100dvh - 298px); } }
@media (max-width: 520px) {
  .game-oware .ow-status { font-size: .95rem; min-height: 70px; padding: 6px 10px; } /* fixed height: the board must not move between taps */
  .game-oware .ow-svg { width: 100%; }
  .game-oware .ow-controls .btn, .game-oware .ow-controls .seg-btn { font-size: .88rem; padding: 6px 10px; }
}
.rd-oware { display: block; width: 100%; max-width: 476px; height: auto; margin: 8px auto 12px; }
`;

  TD.register({
    id: 'oware',
    title: 'Oware',
    icon: '🥜',
    kind: 'board',
    players: '2',
    time: '15–20 min',
    skills: ['strategy', 'numbers'],
    blurb: 'The seed game from Ghana. Sow seeds round the board and capture pits of 2 or 3. First to 25 wins.',
    rules: RULES,
    coach: [
      'Count for each of your pits: where does the last seed land? How many seeds will be there?',
      'Which of your pits has 1 or 2 seeds? Could the other player capture it next turn?',
      'Which pit in the other row has 1 or 2 seeds? Can you reach it with your last seed?',
      'Is it worth saving up one big pit for later? What could it capture?',
      'Does the other player have only a few seeds left? Will you have to feed them soon?',
      'After your move, what is the best move for the other player?',
    ],
    debrief: [
      'Which capture was the biggest? How was it set up?',
      'Did anyone save up a big pit? Did it pay off?',
      'Was there a moment when someone had to give seeds away? What happened next?',
      'Which pits were dangerous to leave with 1 or 2 seeds?',
      'What would you try differently in the first five moves?',
    ],
    logic: { simulate, legalMoves, applyMove, endCheck, countUp, sideSum },

    mount(root) {
      const { h } = TD;
      const NS = 'http://www.w3.org/2000/svg';
      const SAVE = 'oware:game';
      // seed = one seed's trip (the hand glides to the next pit, then the seed drops in); pick = picking up; cap = a capture
      const SPEEDS = { slow: { seed: 300, pick: 420, cap: 750 }, fast: { seed: 120, pick: 150, cap: 350 }, instant: { seed: 0, pick: 0, cap: 0 } };
      const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      let token = { dead: false };
      let face = TD.store.get('oware:face', true);
      let seedsPer = TD.store.get('oware:seeds', 4);
      let speed = TD.store.get('oware:speed', 'slow');
      let showMoves = TD.store.get('oware:show', true);
      // Show moves can be on for one player only: 'all', 'none' or a player's name. Older versions kept on/off.
      let aidFor = TD.store.get('oware:aid', showMoves ? 'all' : 'none');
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
        const run = () => TD.guide(steps(), { id: 'oware' });
        if (guideAsk) { guideAsk = false; setTimeout(run, 300); } else guideCard = TD.offerGuide('oware', run);
      };
      const endGuide = () => { if (guideCard) guideCard.remove(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };
      if (!document.getElementById('css-oware')) document.head.appendChild(h('style', { id: 'css-oware' }, CSS));

      const sleep = (ms) => new Promise((res, rej) => {
        const t = token;
        setTimeout(() => (t.dead ? rej(new Error('stopped')) : res()), ms);
      });

      // ---------- setup ----------
      function setup() {
        token.dead = true;
        token = { dead: false };
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.pits) {
          root.appendChild(h('div', { class: 'card ow-resume' },
            h('h2', null, 'Continue your game?'),
            h('p', null, saved.players[0].name + ' has ' + saved.stores[0] + ' 🌰, ' + saved.players[1].name + ' has ' + saved.stores[1] + ' 🌰.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.starter, saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const seedSeg = h('div', { class: 'seg' }), faceSeg = h('div', { class: 'seg' });
        const drawOpts = () => {
          TD.clear(seedSeg); TD.clear(faceSeg);
          [[4, '4 seeds (standard)'], [3, '3 seeds (quick)']].forEach(([n, label]) => seedSeg.appendChild(h('button', {
            class: 'seg-btn' + (seedsPer === n ? ' on' : ''), onclick: () => { seedsPer = n; TD.store.set('oware:seeds', n); drawOpts(); },
          }, label)));
          [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, label]) => faceSeg.appendChild(h('button', {
            class: 'seg-btn' + (face === v ? ' on' : ''), onclick: () => { face = v; TD.store.set('oware:face', v); drawOpts(); },
          }, label)));
        };
        drawOpts();
        const extra = h('div', { class: 'ow-opts' },
          h('div', null, h('h3', null, 'Seeds in each pit'), seedSeg),
          h('div', null, h('h3', null, 'How are you sitting?'), faceSeg,
            h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between you. The second player gets the top row, and their words are turned to face them. The first name goes first.')),
          guideBox());
        TD.playerSetup(root, { id: 'oware', min: 2, max: 2, extra }, (ps) => play(ps, 0, null));
      }

      // ---------- play ----------
      function play(players, starter, saved) {
        token.dead = true;
        token = { dead: false };
        TD.clear(root);
        const S = saved || {
          pits: Array(12).fill(seedsPer), stores: [0, 0], turn: starter, starter, seeds: seedsPer, face, msc: 0, hist: [], last: null,
        };
        S.players = players;
        S.hist = S.hist || [];
        if (!S.seeds) S.seeds = 4;
        const flip = S.face !== false;
        const aidOpts = ['all', players[0].name, players[1].name, 'none'];
        if (!aidOpts.includes(aidFor)) aidFor = 'all';
        const aidOn = (p) => aidFor === 'all' || aidFor === players[p].name;
        showMoves = aidOn(S.turn);
        let busy = false, over = false, sel = -1, undoArm = false, endArm = false;
        let view = null; // pits shown during an animation
        let sower = 0; // the move is saved before it is shown, so S.turn already names the next player while seeds move
        let hand = 0, activePit = -1, flash = {}, preview = null, justDropped = -1;

        // geometry (viewBox 640 x 420)
        const W = 640, H = 420, R = 44;
        const pitX = (i) => (i < 6 ? 70 + 100 * i : 70 + 100 * (11 - i));
        const pitY = (i) => (i < 6 ? 268 : 152);
        const el = (tag, attrs, parent) => {
          const e = document.createElementNS(NS, tag);
          for (const k in attrs) e.setAttribute(k, attrs[k]);
          if (parent) parent.appendChild(e);
          return e;
        };
        const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'ow-svg', role: 'img', 'aria-label': 'Oware board' });
        const defs = el('defs', {}, svg);
        const grad = (tag, id, attrs, stops) => {
          const g = el(tag, Object.assign({ id }, attrs), defs);
          stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g));
        };
        grad('linearGradient', 'ow-wood', { x1: 0, y1: 0, x2: 1, y2: 1 }, [['0', '#d39a5c'], ['0.45', '#b87a3c'], ['1', '#94592a']]);
        grad('radialGradient', 'ow-pit', { cx: '0.5', cy: '0.35', r: '0.65' }, [['0', '#4e2b13'], ['0.8', '#7a4822'], ['1', '#8f5a2c']]);
        grad('linearGradient', 'ow-tray', { x1: 0, y1: 0, x2: 0, y2: 1 }, [['0', '#5a3216'], ['1', '#83501f']]);
        grad('radialGradient', 'ow-seed', { cx: '0.35', cy: '0.3', r: '0.8' }, [['0', '#d9d4c7'], ['0.55', '#9c978b'], ['1', '#6a665d']]);
        const sh = el('filter', { id: 'ow-shadow', x: '-10%', y: '-10%', width: '120%', height: '130%' }, defs);
        el('feDropShadow', { dx: 0, dy: 6, stdDeviation: 5, 'flood-color': '#3a1f0c', 'flood-opacity': 0.35 }, sh);

        el('rect', { x: 6, y: 6, width: W - 12, height: H - 12, rx: 46, fill: 'url(#ow-wood)', stroke: '#6e4020', 'stroke-width': 5, filter: 'url(#ow-shadow)' }, svg);
        for (let k = 0; k < 8; k++) {
          const y = 30 + k * 50;
          el('path', { d: `M30 ${y} C 180 ${y - 12}, 380 ${y + 14}, 612 ${y - 5}`, stroke: '#7d4a1f', 'stroke-opacity': 0.22, 'stroke-width': 2, fill: 'none' }, svg);
        }
        el('rect', { x: 14, y: 12, width: W - 28, height: 14, rx: 7, fill: '#fff', 'fill-opacity': 0.12 }, svg);
        el('line', { x1: 40, y1: 210, x2: 600, y2: 210, stroke: '#6e4020', 'stroke-opacity': 0.4, 'stroke-width': 3 }, svg);

        const storeEls = [0, 1].map((p) => {
          const y = p === 0 ? 344 : 16;
          const g = el('g', {}, svg);
          el('rect', { x: 24, y, width: 592, height: 60, rx: 30, fill: 'url(#ow-tray)', stroke: players[p].color, 'stroke-width': 5 }, g);
          el('rect', { x: 34, y: y + 4, width: 572, height: 8, rx: 4, fill: '#000', 'fill-opacity': 0.18 }, g);
          const dots = el('g', {}, g);
          const lx = p === 1 && flip ? 44 : 596;
          const label = el('text', {
            x: lx, y: y + 40, 'text-anchor': 'end', 'font-size': 26, 'font-weight': 800, fill: '#fff6e6',
            transform: p === 1 && flip ? `rotate(180 ${lx} ${y + 31})` : '',
          }, g);
          return { g, dots, label, y };
        });

        const pitEls = [];
        for (let i = 0; i < 12; i++) {
          const x = pitX(i), y = pitY(i);
          const g = el('g', { class: 'ow-pit' }, svg);
          el('ellipse', { cx: x, cy: y + 4, rx: R, ry: R - 2, fill: '#5a3216', 'fill-opacity': 0.35 }, g);
          el('circle', { cx: x, cy: y, r: R - 3, fill: 'url(#ow-pit)', stroke: '#5c351a', 'stroke-width': 3 }, g);
          el('path', { d: `M ${x - 30} ${y + 18} A ${R - 6} ${R - 6} 0 0 0 ${x + 30} ${y + 18}`, stroke: '#e8b57a', 'stroke-opacity': 0.35, 'stroke-width': 3, fill: 'none' }, g);
          const ring = el('circle', { cx: x, cy: y, r: R + 2, fill: 'none', stroke: 'transparent', 'stroke-width': 6 }, g);
          const mark = el('circle', { cx: x, cy: y, r: R - 9, fill: 'none', stroke: 'transparent', 'stroke-width': 3, 'stroke-dasharray': '6 6' }, g);
          const dots = el('g', { 'pointer-events': 'none' }, g);
          const big = el('text', {
            x, y: y + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#fff6e6', 'pointer-events': 'none',
            transform: owner(i) === 1 && flip ? `rotate(180 ${x} ${y})` : '',
          }, g);
          const by = owner(i) === 0 ? 330 : 90;
          const badge = el('text', {
            x, y: by, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: '#3d220d', 'pointer-events': 'none',
            transform: owner(i) === 1 && flip ? `rotate(180 ${x} ${by - 7})` : '',
          }, svg);
          el('rect', { x: x - 50, y: y - 52, width: 100, height: 104, fill: 'transparent' }, g); // hit area
          g.addEventListener('click', () => tap(i));
          pitEls.push({ g, ring, mark, dots, big, badge, x, y });
        }
        // The hand: a pill on the line between the rows. While sowing it glides to the next pit and a seed drops in.
        const HAND_Y = 210;
        const handG = el('g', { 'pointer-events': 'none', visibility: 'hidden' }, svg);
        el('rect', { x: -62, y: -15, width: 124, height: 30, rx: 15, fill: '#fff6e6', stroke: '#6e4020', 'stroke-width': 2.5 }, handG);
        const handText = el('text', { x: 0, y: 7, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 800, fill: '#3d220d' }, handG);
        const flyG = el('g', { 'pointer-events': 'none' }, svg);
        let handX = W / 2;
        const placeHand = (x) => { handX = x; handG.setAttribute('transform', `translate(${x.toFixed(1)},${HAND_Y})`); };
        placeHand(handX);

        const seedPos = (k, n) => {
          if (n === 1) return [0, 0];
          const ang = k * 2.39996 + 0.6;
          const rad = 28 * Math.sqrt((k + 0.5) / Math.max(n, 7));
          return [Math.cos(ang) * rad, Math.sin(ang) * rad];
        };
        const drawSeed = (g, x, y, rot, extraCls) => {
          const s = el('g', { class: 'ow-seed' + (extraCls ? ' ' + extraCls : '') }, g);
          el('ellipse', { cx: x + 1, cy: y + 2, rx: 7.5, ry: 6.5, fill: '#000', 'fill-opacity': 0.3 }, s);
          el('ellipse', { cx: x, cy: y, rx: 7.5, ry: 6.5, fill: 'url(#ow-seed)', stroke: '#4d4a43', 'stroke-width': 1, transform: `rotate(${rot} ${x} ${y})` }, s);
          el('circle', { cx: x - 2.5, cy: y - 2.2, r: 1.8, fill: '#fff', 'fill-opacity': 0.55 }, s);
        };
        const drawSeeds = (g, n, cx, cy, salt, newOne) => {
          TD.clear(g);
          for (let k = 0; k < n; k++) {
            const [dx, dy] = seedPos(k, n);
            drawSeed(g, cx + dx, cy + dy, (k * 47 + salt * 19) % 180, newOne && k === n - 1 ? 'ow-new' : '');
          }
        };

        // One step of sowing: the hand glides above pit j, then a seed drops from it into the pit.
        // Resolves after `ms` (rejects if the game was left); with motion turned off it still waits, so the pace stays the same.
        const sowStep = (j, ms) => new Promise((res, rej) => {
          const t = token, P = pitEls[j], x0 = handX;
          if (ms < 60 || still()) { placeHand(P.x); setTimeout(() => (t.dead ? rej(new Error('stopped')) : res()), ms); return; }
          const seed = el('g', { visibility: 'hidden' }, flyG);
          drawSeed(seed, 0, 0, 30);
          const t0 = performance.now(), glide = 0.5;
          const frame = (now) => {
            if (t.dead) { seed.remove(); rej(new Error('stopped')); return; }
            const f = Math.min(1, (now - t0) / ms);
            if (f < glide) {
              const e = f / glide, k = e * e * (3 - 2 * e);
              placeHand(x0 + (P.x - x0) * k);
            } else {
              placeHand(P.x);
              const e = (f - glide) / (1 - glide), k = e * e;
              seed.setAttribute('visibility', 'visible');
              seed.setAttribute('transform', `translate(${P.x},${(HAND_Y + (P.y - HAND_Y) * k).toFixed(1)})`);
            }
            if (f < 1) requestAnimationFrame(frame);
            else { seed.remove(); res(); }
          };
          requestAnimationFrame(frame);
        });

        const legalNow = () => (over || busy ? [] : legalMoves(S.pits, S.turn));

        function render() {
          const pits = view || S.pits;
          const legal = legalNow();
          for (let i = 0; i < 12; i++) {
            const P = pitEls[i], n = pits[i];
            if (n <= 14) { drawSeeds(P.dots, n, P.x, P.y, i, i === justDropped); P.big.textContent = ''; }
            else { TD.clear(P.dots); P.big.textContent = n; }
            P.badge.textContent = n;
            let stroke = 'transparent', sw = 5, cls = '';
            if (flash[i]) { stroke = flash[i]; sw = 9; }
            else if (i === activePit) { stroke = '#ffd23f'; sw = 9; }
            else if (i === sel) { stroke = '#ffd23f'; sw = 8; cls = 'ow-ring-sel'; }
            else if (preview && preview.caught.includes(i)) { stroke = '#ffffff'; sw = 6; }
            else if (showMoves && legal.includes(i)) stroke = players[S.turn].color;
            P.ring.setAttribute('stroke', stroke);
            P.ring.setAttribute('stroke-width', sw);
            P.ring.setAttribute('class', cls);
            // last-move marker (dashed inner ring) or preview landing pit
            let mk = 'transparent';
            if (preview && preview.last === i) mk = '#ffd23f';
            else if (!busy && S.last && (S.last.from === i || S.last.to === i)) mk = S.last.from === i ? '#fff6e6' : '#ffd23f';
            P.mark.setAttribute('stroke', mk);
            P.mark.setAttribute('stroke-opacity', preview && preview.last === i ? 1 : 0.7);
            P.g.style.cursor = legal.includes(i) ? 'pointer' : 'default';
          }
          for (let p = 0; p < 2; p++) {
            const st = storeEls[p], n = S.stores[p];
            st.label.textContent = players[p].name + ' ' + n;
            TD.clear(st.dots);
            const shown = Math.min(n, 46);
            for (let k = 0; k < shown; k++) {
              const col = k % 23, row = Math.floor(k / 23);
              const x = (p === 1 && flip ? 228 : 52) + col * 15 + (row ? 7 : 0);
              const y = st.y + 22 + row * 17;
              drawSeed(st.dots, x, y, (k * 37) % 180);
            }
          }
          handText.textContent = hand > 0 ? 'In hand: ' + hand : '';
          handText.setAttribute('transform', flip && sower === 1 ? 'rotate(180)' : ''); // faces the player who is sowing
          handG.setAttribute('visibility', hand > 0 ? 'visible' : 'hidden');
          justDropped = -1;
        }

        // status lines: the top one faces player 1 when sitting face to face
        const topStatus = h('div', { class: 'ow-status' + (flip ? ' flip' : '') });
        const botStatus = h('div', { class: 'ow-status' });
        const setStatus = (msg, who) => {
          // who: player index the message belongs to (gets their colour), 2 = both (gold), -1 = nobody
          [[botStatus, 0], [topStatus, 1]].forEach(([e, p]) => {
            e.textContent = msg;
            e.classList.toggle('on', who === p || who === 2);
            e.style.setProperty('--pc', who === 2 ? '#b9860f' : players[p].color);
          });
        };

        const controls = h('div', { class: 'ow-controls' });
        const overBox = h('div', { class: 'game-over hidden' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => play(players, 1 - S.starter, null) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
        root.appendChild(h('div', { class: 'ow-play' }, topStatus, svg, botStatus, controls, overBox));

        let skipping = false; // "Skip to the end": the rest of this sowing happens at once; a capture still shows at normal speed
        const sp = () => (skipping ? SPEEDS.instant : SPEEDS[speed] || SPEEDS.slow);
        const spEnd = () => SPEEDS[speed] || SPEEDS.slow;
        const boardSeeds = () => S.pits.reduce((a, b) => a + b, 0);
        function drawControls() {
          root.dataset.state = over ? 'over' : busy ? 'busy' : 'idle';
          TD.clear(controls);
          if (over) return;
          const seg = h('div', { class: 'seg' });
          [['slow', '🐢 Slow'], ['fast', '🐇 Fast']].forEach(([k, label]) => seg.appendChild(h('button', {
            class: 'seg-btn' + (speed === k ? ' on' : ''), onclick: () => { speed = k; TD.store.set('oware:speed', k); drawControls(); },
          }, label)));
          controls.appendChild(seg);
          if (sel >= 0 && !busy) controls.appendChild(h('button', {
            class: 'btn ' + (preview ? 'ghost' : 'sun'), disabled: !!preview,
            onclick: () => {
              if (sel < 0 || busy) return;
              const pv = describePreview(sel);
              preview = { last: pv.r.last, caught: pv.r.caught };
              TD.beep('tick');
              setStatus(pv.msg, S.turn);
              render(); drawControls();
            },
          }, '🔍 Check my count'));
          // Show moves for everyone, for one player, or for nobody
          controls.appendChild(h('button', {
            class: 'btn ghost', onclick: () => {
              aidFor = aidOpts[(aidOpts.indexOf(aidFor) + 1) % aidOpts.length]; TD.store.set('oware:aid', aidFor);
              if (!busy) showMoves = aidOn(S.turn);
              sel = -1; preview = null; render(); drawControls(); startStatus();
            },
          }, 'Show moves: ' + (aidFor === 'all' ? 'everyone' : aidFor === 'none' ? 'nobody' : aidFor)));
          // while seeds move, the Undo slot holds "Skip to the end", so the row does not jump about
          if (busy) controls.appendChild(h('button', { class: 'btn sun', disabled: skipping, onclick: () => { skipping = true; drawControls(); } }, '⏩ Skip to the end'));
          else controls.appendChild(h('button', {
            class: 'btn ' + (undoArm ? 'sun' : 'ghost'), disabled: busy || !S.hist.length,
            onclick: () => {
              if (!undoArm) { undoArm = true; drawControls(); setTimeout(() => { if (undoArm) { undoArm = false; drawControls(); } }, 3000); return; }
              undoArm = false;
              const prev = S.hist.pop();
              Object.assign(S, prev);
              sel = -1; preview = null;
              startTurn();
            },
          }, undoArm ? 'Tap again to take back' : '↶ Take back'));
          if (boardSeeds() <= 6 || S.msc >= 50) {
            controls.appendChild(h('button', {
              class: 'btn ' + (endArm ? 'sun' : 'ghost'), disabled: busy,
              onclick: () => {
                if (!endArm) { endArm = true; drawControls(); setStatus('Do you both agree to stop? Each player keeps the seeds in their own row. Tap again to end.', 2); setTimeout(() => { if (endArm) { endArm = false; drawControls(); startStatus(); } }, 5000); return; }
                endArm = false;
                endGame(countUp(S, 'agreed'));
              },
            }, endArm ? 'Tap again: end and count' : 'End game and count'));
          }
        }

        const save = () => TD.store.set(SAVE, {
          pits: S.pits, stores: S.stores, turn: S.turn, starter: S.starter, players, seeds: S.seeds, face: S.face,
          msc: S.msc, last: S.last, hist: S.hist.slice(-120),
        });
        const snap = () => ({ pits: S.pits.slice(), stores: S.stores.slice(), turn: S.turn, msc: S.msc, last: S.last });

        function startStatus() {
          if (over || busy) return;
          const me = S.turn, them = 1 - me, name = players[me].name;
          if (sideSum(S.pits, them) === 0) setStatus(players[them].name + ' has no seeds. ' + name + ': tap a pit that reaches their row.', me);
          else if (S.msc >= 50 && boardSeeds() > 6) setStatus(name + ': tap a pit. No captures for ages? You can both agree to End game and count.', me);
          else if (boardSeeds() <= 6) setStatus(name + ': tap a pit. Few seeds left? You can both agree to End game and count.', me);
          else setStatus(name + ': tap a pit in your row', me);
        }

        function startTurn() {
          busy = false; skipping = false; activePit = -1; hand = 0; flash = {}; view = null; sel = -1; preview = null;
          showMoves = aidOn(S.turn);
          const end = endCheck(S);
          if (end) { endGame(end); return; }
          save();
          render();
          drawControls();
          startStatus();
        }

        function describePreview(i) {
          const r = simulate(S.pits, i, S.turn);
          const me = S.turn, them = players[1 - me].name;
          const n = S.pits[i];
          let msg = `${n} 🌰. `;
          if (owner(r.last) === me) msg += 'The last one lands in your own row.';
          else if (r.grandSlam) msg += `That takes all of ${them}'s seeds: grand slam, no capture.`;
          else if (r.got) msg += `The last one makes ${r.lastCount} in ${them}'s row: you capture ${r.got}.`;
          else msg += `The last one makes ${r.lastCount} in ${them}'s row: no capture.`;
          return { r, msg: msg + ' Tap again to sow.' };
        }

        function tap(i) {
          if (busy || over) return;
          const me = S.turn;
          if (owner(i) !== me) { TD.beep('bad'); setStatus('That is ' + players[1 - me].name + "'s row. " + players[me].name + ': tap a pit in your own row', me); return; }
          if (S.pits[i] === 0) { TD.beep('bad'); setStatus('That pit is empty. Pick a pit with seeds 🌰.', me); return; }
          if (!legalMoves(S.pits, me).includes(i)) {
            TD.beep('bad');
            setStatus(players[1 - me].name + ' has no seeds. Pick a pit whose seeds reach ' + players[1 - me].name + "'s row.", me);
            return;
          }
          if (showMoves && sel !== i) {
            // Question first: she counts. The answer waits behind "Check my count".
            sel = i; preview = null;
            const n = S.pits[i];
            TD.beep('tick');
            setStatus(`${n} 🌰. Where will the last one land? Count, then tap again to sow.`, me);
            render();
            drawControls();
            return;
          }
          doMove(i);
        }

        async function doMove(i) {
          busy = true; undoArm = false; endArm = false; sel = -1; preview = null;
          const me = S.turn, name = players[me].name, them = players[1 - me].name;
          sower = me;
          const before = snap();
          const { r, next } = applyMove(S, i);
          // commit first, so leaving mid-animation keeps the move
          S.hist.push(before);
          Object.assign(S, next, { last: { from: i, to: r.last } });
          save();
          drawControls();
          // animate from the old position
          const disp = before.pits.slice();
          view = disp;
          const storesNow = S.stores.slice();
          S.stores = before.stores.slice();
          try {
            hand = disp[i]; disp[i] = 0; activePit = i;
            placeHand(pitEls[i].x);
            TD.beep('tick');
            setStatus(name + ' picks up ' + hand + ' 🌰', me);
            render();
            await sleep(sp().pick);
            for (const j of r.path) {
              await sowStep(j, sp().seed);
              disp[j]++; hand--; activePit = j;
              if (speed === 'slow' && !skipping) TD.beep('tick');
              setStatus(name + ' is sowing: ' + hand + ' 🌰 left', me);
              render();
            }
            activePit = -1;
            if (r.grandSlam) {
              flash = { [r.last]: '#ffffff' };
              setStatus('Grand slam: that would take all of ' + them + "'s seeds, so nothing is captured.", me);
              TD.beep('bad');
              render();
              await sleep(spEnd().cap * 2.5);
            } else if (r.caught.length) {
              flash = {};
              r.caught.forEach((c) => { flash[c] = players[me].color; });
              setStatus(name + ' captures ' + r.got + ' 🌰', me);
              render();
              await sleep(spEnd().cap);
              r.caught.forEach((c) => { disp[c] = 0; });
              S.stores = storesNow;
              TD.beep('good');
              render();
              await sleep(spEnd().cap);
            } else {
              await sleep(sp().pick);
            }
          } catch (e) {
            return; // left the game mid-animation; the move is already saved
          }
          S.stores = storesNow;
          startTurn();
        }

        function endGame(end) {
          over = true; busy = true; view = null; sel = -1; preview = null; flash = {}; activePit = -1; hand = 0;
          TD.store.del(SAVE);
          S.pits = end.pits; S.stores = end.stores;
          render();
          drawControls();
          const [a, b] = S.stores;
          const win = a === b ? -1 : a > b ? 0 : 1;
          let why = '';
          if (end.reason === 'nofeed') {
            const me = S.turn;
            why = end.left[me] === 0 ? players[me].name + ' had no seeds left to play. '
              : players[1 - me].name + ' had no seeds and ' + players[me].name + ' could not give any. ';
            why += 'Each player kept the seeds in their own row. ';
          } else if (end.reason === 'agreed') why = 'You agreed to stop. Each player kept the seeds in their own row. ';
          else if (end.reason === 'empty') why = 'The board is empty. ';
          const score = players[0].name + ' ' + a + ' 🌰, ' + players[1].name + ' ' + b + ' 🌰.';
          const title = win < 0 ? 'A draw: ' + a + ' 🌰 each' : players[win].name + ' wins';
          setStatus(title + '. ' + why + score, win < 0 ? 2 : win);
          overBox.classList.remove('hidden');
          TD.gameOver({ title: title + (win < 0 ? '' : '!'), sub: why + score, color: win < 0 ? '#b9860f' : players[win].color });
        }

        // The guided turn: tap a pit, count, then watch the sowing.
        function guideSteps() {
          const me = S.turn, legal = legalMoves(S.pits, me);
          const pick = legal[Math.floor(legal.length / 2)];
          const pit = () => pitEls[pick].g;
          const steps = [{ target: pit, text: players[me].name + ': tap a pit on your side. Your row is the one nearest you.' }];
          if (showMoves) steps.push({ target: pit, text: 'Count first. ' + S.pits[pick] + ' 🌰 go one by one into the next pits. Where does the last one land? Tap the pit again to sow.' });
          steps.push({ target: () => svg, next: true, text: "Watch the seeds. A last seed that makes 2 or 3 in the other row captures them. Then it is " + players[1 - me].name + "'s go." });
          return steps;
        }

        render();
        startTurn();
        if (!saved && !over && legalMoves(S.pits, S.turn).length) offerGuide(guideSteps);
      }

      setup();
      return () => { token.dead = true; endGuide(); };
    },
  });
})();
