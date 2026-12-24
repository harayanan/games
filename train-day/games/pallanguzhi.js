// games/pallanguzhi.js — Pallanguzhi, the South Indian mancala game. 2 players, pass-the-iPad (or lay it flat between you).
// Pits 0..6 are the bottom row (player 0, left to right); pits 7..13 are the top row (player 1, right to left).
// Sowing goes i -> i+1, which is anticlockwise seen from above.
(function () {
  'use strict';

  // ---------- pictures for the rules manual (plain SVG strings) ----------
  const SEED = ['#7a3b1d', '#a0471f', '#8c2f22', '#b5562f', '#6b3a1a', '#923a2a'];
  const DOTS = [[0, 0], [-8, -6], [8, 6], [8, -7], [-8, 7], [0, -12], [0, 12]];
  function pit(x, y, n, ring, ringColor) {
    let s = `<circle cx="${x}" cy="${y}" r="22" fill="#7a4823" stroke="#5c351a" stroke-width="2"/>`;
    const k = Math.min(n, 7);
    for (let i = 0; i < k; i++) {
      const [dx, dy] = n === 1 ? [0, 0] : n === 2 ? [[-6, 0], [6, 0]][i] : n === 3 ? [[-7, 5], [7, 5], [0, -7]][i] : DOTS[i + 1] || DOTS[i];
      s += `<ellipse cx="${x + dx}" cy="${y + dy}" rx="5" ry="4.3" fill="${SEED[(i + n) % SEED.length]}" stroke="#3a1a08" stroke-width="1"/>`;
    }
    if (ring) s += `<circle cx="${x}" cy="${y}" r="25" fill="none" stroke="${ringColor || '#ffd23f'}" stroke-width="4"/>`;
    s += `<text x="${x}" y="${y + 40}" text-anchor="middle" font-size="15" font-weight="800" fill="#3d220d">${n}</text>`;
    return s;
  }
  function row(y, counts, label, rings) {
    let s = `<text x="8" y="${y + 5}" font-size="14" font-weight="800" fill="#23303a">${label}</text>`;
    counts.forEach((n, i) => { s += pit(100 + i * 56, y, n, rings && rings[i], rings && rings[i]); });
    return s;
  }
  const labels = (y, names) => names.map((t, i) => `<text x="${100 + i * 56}" y="${y}" text-anchor="middle" font-size="13" font-weight="800" fill="#66707a">${t}</text>`).join('');
  const hop = (a, b, y, n) => {
    const x1 = 100 + a * 56, x2 = 100 + b * 56, mx = (x1 + x2) / 2;
    return `<path d="M${x1} ${y} Q ${mx} ${y - 26} ${x2} ${y}" fill="none" stroke="#e4572e" stroke-width="3" marker-end="url(#pzr-arrow)"/>` +
      `<circle cx="${mx}" cy="${y - 15}" r="10" fill="#e4572e"/><text x="${mx}" y="${y - 10}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${n}</text>`;
  };
  const ARROW = '<defs><marker id="pzr-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#e4572e"/></marker></defs>';
  const wood = (w, hgt) => `<rect x="2" y="2" width="${w - 4}" height="${hgt - 4}" rx="18" fill="#f4e4cc" stroke="#d9c2a0" stroke-width="2"/>`;

  const boardPic = (() => {
    let s = `<svg viewBox="0 0 480 250" class="rd-pallanguzhi" role="img" aria-label="The board: your row is nearest you, seeds travel anticlockwise">${ARROW}`;
    s += `<rect x="4" y="4" width="472" height="242" rx="24" fill="#c98b4f" stroke="#6e4020" stroke-width="4"/>`;
    s += `<rect x="40" y="14" width="400" height="30" rx="15" fill="#7a4823" stroke="#2a9d8f" stroke-width="3"/><text x="240" y="35" text-anchor="middle" font-size="14" font-weight="800" fill="#fff6e6">Other player's store</text>`;
    s += `<rect x="40" y="206" width="400" height="30" rx="15" fill="#7a4823" stroke="#e4572e" stroke-width="3"/><text x="240" y="227" text-anchor="middle" font-size="14" font-weight="800" fill="#fff6e6">Your store</text>`;
    for (let i = 0; i < 7; i++) {
      s += `<circle cx="${72 + i * 56}" cy="88" r="21" fill="#7a4823" stroke="#5c351a" stroke-width="2"/>`;
      s += `<circle cx="${72 + i * 56}" cy="162" r="21" fill="#7a4823" stroke="#e4572e" stroke-width="3"/>`;
    }
    s += `<path d="M64 192 L 400 192 Q 452 192 452 150 L 452 100 Q 452 58 400 58 L 80 58 Q 28 58 28 100 L 28 150 Q 28 185 52 190" fill="none" stroke="#fff6e6" stroke-width="4" stroke-dasharray="10 7" marker-end="url(#pzr-arrow)"/>`;
    s += `<text x="240" y="130" text-anchor="middle" font-size="15" font-weight="800" fill="#3d220d">Seeds go this way, round and round</text>`;
    return s + '</svg>';
  })();

  const sowPic = (() => {
    let s = `<svg viewBox="0 0 480 250" class="rd-pallanguzhi" role="img" aria-label="Example turn">${ARROW}${wood(480, 250)}`;
    s += labels(28, ['A', 'B', 'C', 'D', 'E', 'F', 'G']);
    s += hop(0, 2, 62, 1) + hop(3, 4, 62, 2);
    s += row(84, [2, 0, 1, 1, 0, 0, 3], 'Before', { 0: '#e4572e', 6: '#2a9d8f' });
    s += row(184, [0, 1, 2, 0, 1, 0, 0], 'After', null);
    s += `<text x="436" y="236" text-anchor="middle" font-size="13" font-weight="800" fill="#2a9d8f">+3 seeds</text>`;
    return s + '</svg>';
  })();

  const pasuPic = (() => {
    let s = `<svg viewBox="0 0 480 210" class="rd-pallanguzhi" role="img" aria-label="Pasu: a pit reaches 4">${ARROW}${wood(480, 210)}`;
    s += labels(24, ['A', 'B', 'C']);
    s += hop(0, 1, 52, 1);
    s += row(74, [1, 3, 2], 'Before', { 0: '#e4572e' });
    s += `<text x="290" y="70" font-size="14" font-weight="800" fill="#23303a">B gets its 4th seed:</text>`;
    s += `<text x="290" y="90" font-size="14" font-weight="800" fill="#23303a">pasu!</text>`;
    s += row(152, [0, 4, 2], '', { 1: '#ffd23f' });
    s += `<text x="8" y="157" font-size="14" font-weight="800" fill="#23303a">Then</text>`;
    s += `<text x="290" y="148" font-size="14" font-weight="800" fill="#23303a">The 4 seeds go to the</text><text x="290" y="168" font-size="14" font-weight="800" fill="#23303a">owner of B's row.</text>`;
    return s + '</svg>';
  })();

  const RULES = `
    <style>.rules-body svg.rd-pallanguzhi, svg.rd-pallanguzhi { display: block; width: 100%; max-width: 480px; height: auto; margin: 10px auto; }</style>
    <p>Pallanguzhi (say "pal-lan-GOO-zhee") is a seed game from South India.</p>
    <h3>Goal</h3>
    <p class="goal">Win more seeds than the other player.</p>
    <h3>Setup</h3>
    <p>Each player has a row of 7 pits and a long store. The row nearest you is yours. Every pit starts with 5 seeds.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap a pit in your row. Count where its last seed will land. Tap that pit to guess. Then tap your pit again.</li>
      <li>The seeds go round the board, one in each pit. They go right along your row, then back along the other row.</li>
      <li>When the last seed drops, look at the next pit. Does it have seeds? Pick them up and keep going.</li>
      <li>Is the next pit empty? Then you win all the seeds in the pit after it. Your turn ends.</li>
      <li>Are the next two pits both empty? Your turn ends, and you win nothing.</li>
    </ol>
    <p><b>Pasu</b> (say "PAH-soo"): a pit that gets exactly 4 seeds is emptied at once. The 4 seeds go to the player whose row it is in.</p>
    <h3>How to win</h3>
    <p class="win">The game ends when your row is empty on your turn. The other player keeps the seeds in their row. The most seeds wins.</p>
    ${boardPic}
    <h3>A tiny example</h3>
    <p>You pick up the 2 seeds in pit A.</p>
    ${sowPic}
    <ol>
      <li>One seed goes in B. One goes in C.</li>
      <li>The next pit, D, has 1 seed. Pick it up. Drop it in E.</li>
      <li>The next pit, F, is empty. So you win the 3 seeds in G.</li>
    </ol>
    ${pasuPic}
    <hr>
    <h3>Tips</h3>
    <ul>
      <li>Count with your finger before you tap. Is the pit after your last seed empty?</li>
      <li>A pit with 3 seeds is risky. One more seed makes pasu.</li>
      <li>Look at the other row too. Don't leave an empty pit just before a big pile.</li>
      <li>Check my count only tells you about the first trip round. After that, follow the seeds yourself.</li>
      <li>The dashed ring shows where the last turn started.</li>
      <li>Your guess gets a pencil dot. When the last seed lands, the board tells you if you counted right. Changed your mind? Tap <b>Other pit</b>. Or tap another of your pits twice to play it.</li>
      <li>After Check my count, the white ring is where the last seed lands. The white arrow points at the next pit.</li>
      <li>Count fast? Tap <b>Count first</b> until it says nobody. Then one tap plays. It can also be on for one player only.</li>
      <li>The "In hand" sign shows how many seeds are left to drop. In a hurry? Tap <b>Skip</b>, or tap the board.</li>
    </ul>
    <h3>Head start for the child</h3>
    <p>The adult says out loud where their last seed will land, before they tap. Tap <b>Count first</b> until it shows the child's name: the adult then plays with one tap and no Check my count. Or the child may take back one move per game.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play several rounds. Each new round, fill your pits with 5 seeds from your store, from the left. A pit you cannot fill stays empty. Stop when someone cannot fill one pit. Keep score on paper.</li>
      <li>Try pasu at 3 or 5 with real seeds or coins. Is the game better or worse?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Pallanguzhi is one of the mancala games. These are "sowing" games played all over Africa and Asia. In South India, families play with tamarind seeds, cowrie shells or shiny red manjadi seeds. The wooden board often folds shut like a box.</p>`;

  TD.register({
  id: 'pallanguzhi',
  title: 'Pallanguzhi',
  icon: '🫘',
  kind: 'board',
  players: '2',
  time: '15 min',
  skills: ['numbers', 'strategy'],
  blurb: 'The South Indian seed game. Sow seeds round the board, keep sowing, and collect the most.',
  coach: [
    'Pick one of your pits. Count along: where will the last seed land?',
    'Which of your pits ends next to an empty pit? What would you win?',
    'Is any pit at 3 seeds? Who gets it if it reaches 4?',
    'After your move, which pit could the other player win from?',
    'Which pit gives you the biggest win? Is there a safer one?',
    'Count the seeds still in your row and in theirs. Who runs out first?',
  ],
  debrief: [
    'Which turn won the most seeds? Could you have planned it?',
    'Did pasu help you or the other player more?',
    'Did counting ahead get easier as the game went on?',
    'Was there a turn where you gave the other player a big win by mistake?',
  ],
  rules: RULES,

  mount(root) {
    const { h } = TD;
    const seedsWord = (n) => n + (n === 1 ? ' seed' : ' seeds');
    const NS = 'http://www.w3.org/2000/svg';
    const SAVE = 'pallanguzhi:game';
    // seed = one seed's trip (the hand glides to the next pit, then the seed drops in); pick = picking up; cap = a win or pasu
    let token = { dead: false };
    let seeds = TD.store.get('pallanguzhi:seeds', 5);
    let face = TD.store.get('pallanguzhi:face', true);
    let speed = TD.store.get('pallanguzhi:speed', 'slow');
    let showMoves = TD.store.get('pallanguzhi:show', true);
    // Count first can be on for one player only: 'all', 'none' or a player's name. Older versions kept on/off.
    let aidFor = TD.store.get('pallanguzhi:aid', showMoves ? 'all' : 'none');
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
      const run = () => TD.guide(steps(), { id: 'pallanguzhi' });
      if (guideAsk) { guideAsk = false; setTimeout(run, 300); } else guideCard = TD.offerGuide('pallanguzhi', run);
    };
    const endGuide = () => { if (guideCard) guideCard.remove(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };

    if (!document.getElementById('css-pallanguzhi')) {
      document.head.appendChild(h('style', { id: 'css-pallanguzhi' }, `
.game-pallanguzhi .pz-play { display: flex; flex-direction: column; align-items: center; gap: 8px; }
/* iPad upright, lying flat between two players: centre the board so both ends of the table get the same space */
@media (orientation: portrait) and (min-width: 600px) { .game-pallanguzhi .pz-play { min-height: calc(100dvh - 170px); justify-content: center; }
  /* room for two rows of buttons, so the centred board stays still when "Check my count" appears */
  .game-pallanguzhi .pz-controls { min-height: 114px; align-content: flex-start; }
  /* the end row takes the place of the play buttons at the same height, so the board stays put */
  .game-pallanguzhi .pz-play .game-over { min-height: 114px; } }
.game-pallanguzhi .pz-status { --pc: #888; width: 100%; max-width: 980px; min-height: 74px; display: flex; align-items: center; justify-content: center;
  gap: 8px; text-align: center; font-weight: 800; font-size: 1.1rem; border-radius: 14px; padding: 8px 14px;
  background: #efe5d3; color: #5a3a1c; border: 3px solid transparent; line-height: 1.25; }
.game-pallanguzhi .pz-status.on { background: var(--pc); color: #fff; }
.game-pallanguzhi .pz-status.flip { transform: rotate(180deg); }
.game-pallanguzhi .pz-status.wait { color: #7a6a58; font-weight: 700; }
/* Face to face: the top player's own buttons sit on their edge, turned to face them */
.game-pallanguzhi .pz-far { transform: rotate(180deg); min-height: 52px; }
.game-pallanguzhi .pz-play.face .pz-svg { width: min(100%, calc((100dvh - 410px) * 1.85)); }
.td-fx-token.pz-tok { background: none; box-shadow: none; filter: drop-shadow(1px 2px 1px rgba(0, 0, 0, .3)); }
.game-pallanguzhi .pz-svg { display: block; width: min(100%, calc((100dvh - 350px) * 1.85)); height: auto; touch-action: manipulation; }
.game-pallanguzhi .pz-pit { cursor: pointer; }
.game-pallanguzhi .pz-badge { font-size: 22px; }
/* at the end the far row keeps its height (Play again, turned), so the board does not jump */
.game-pallanguzhi .pz-far.pz-end { min-height: 60px; }
.game-pallanguzhi .game-over .row { flex-wrap: wrap; }
.game-pallanguzhi .pz-controls { display: flex; gap: 10px; align-items: center; justify-content: center; flex-wrap: wrap; }
.game-pallanguzhi .pz-confirm { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; font-weight: 800; }
.game-pallanguzhi .pz-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-pallanguzhi .gd-ask { display: flex; align-items: center; gap: 10px; font-weight: 700; min-height: 44px; cursor: pointer; }
.game-pallanguzhi .gd-cb { width: 24px; height: 24px; accent-color: var(--leaf); flex: none; }
@media (max-width: 520px) {
  .game-pallanguzhi .pz-status { font-size: .95rem; min-height: 80px; padding: 6px 10px; }
  .game-pallanguzhi .pz-svg, .game-pallanguzhi .pz-play.face .pz-svg { width: 100%; }
  .game-pallanguzhi .pz-far { display: none; }
  /* the counts under the pits stay readable (about 14 px on screen) */
  .game-pallanguzhi .pz-badge { font-size: 29px; }
}`));
    }


    // ---------- setup ----------
    function setup() {
      token.dead = true;
      token = { dead: false };
      TD.clear(root);
      const saved = TD.store.get(SAVE, null);
      if (saved && saved.players && saved.pits) {
        root.appendChild(h('div', { class: 'card pz-resume' },
          h('h2', null, 'Finish your last game?'),
          h('p', null, saved.players[0].name + ' has ' + saved.stores[0] + ' seeds, ' + saved.players[1].name + ' has ' + saved.stores[1] + ' seeds.'),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.starter, saved) }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
      }
      const seedSeg = h('div', { class: 'seg' });
      const faceSeg = h('div', { class: 'seg' });
      const drawOpts = () => {
        TD.clear(seedSeg); TD.clear(faceSeg);
        [5, 6].forEach((n) => seedSeg.appendChild(h('button', {
          class: 'seg-btn' + (seeds === n ? ' on' : ''),
          onclick: () => { seeds = n; TD.store.set('pallanguzhi:seeds', n); drawOpts(); },
        }, n + ' seeds per pit')));
        [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, label]) => faceSeg.appendChild(h('button', {
          class: 'seg-btn' + (face === v ? ' on' : ''),
          onclick: () => { face = v; TD.store.set('pallanguzhi:face', v); drawOpts(); },
        }, label)));
      };
      drawOpts();
      const extra = h('div', { class: 'stack' },
        h('div', null, h('h3', null, 'Seeds'), seedSeg),
        h('div', null, h('h3', null, 'How are you sitting?'), faceSeg,
          h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between you. The second player gets the top row, and their words are turned to face them.')),
        guideBox());
      TD.playerSetup(root, { id: 'pallanguzhi', min: 2, max: 2, extra }, (ps) => play(ps, 0, null));
    }

    // ---------- play ----------
    function play(players, starter, saved) {
      token.dead = true;
      token = { dead: false };
      const tok = token; // this game's token: set dead when the family leaves or starts again
      TD.clear(root);
      const S = saved || {
        pits: Array(14).fill(seeds), stores: [0, 0], turn: starter, starter, seeds, face,
      };
      S.players = players;
      if (S.lastPit == null) S.lastPit = -1;
      let undo = (saved && saved.undo) || [];
      let confirming = false;
      const flip = S.face !== false;
      let busy = false, over = false, endTimer = 0;
      const owner = (i) => (i < 7 ? 0 : 1);
      const aidOpts = ['all', players[0].name, players[1].name, 'none'];
      if (!aidOpts.includes(aidFor)) aidFor = 'all';
      const aidOn = (p) => aidFor === 'all' || aidFor === players[p].name;
      showMoves = aidOn(S.turn);

      // geometry (viewBox 740 x 400)
      const W = 740, H = 400;
      const pitX = (i) => (i < 7 ? 70 + 100 * i : 70 + 100 * (13 - i));
      const pitY = (i) => (i < 7 ? 250 : 150);
      const R = 44;
      const el = (tag, attrs, parent) => {
        const e = document.createElementNS(NS, tag);
        for (const k in attrs) e.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(e);
        return e;
      };
      const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'pz-svg', role: 'img', 'aria-label': 'Pallanguzhi board' });
      const defs = el('defs', {}, svg);
      const wood = el('linearGradient', { id: 'pz-wood', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
      el('stop', { offset: '0', 'stop-color': '#c98b4f' }, wood);
      el('stop', { offset: '0.5', 'stop-color': '#b37438' }, wood);
      el('stop', { offset: '1', 'stop-color': '#9a5f2b' }, wood);
      const pitG = el('radialGradient', { id: 'pz-pit', cx: '0.5', cy: '0.4', r: '0.6' }, defs);
      el('stop', { offset: '0', 'stop-color': '#6e4020' }, pitG);
      el('stop', { offset: '1', 'stop-color': '#8a5429' }, pitG);

      el('rect', { x: 4, y: 4, width: W - 8, height: H - 8, rx: 40, fill: 'url(#pz-wood)', stroke: '#6e4020', 'stroke-width': 6 }, svg);
      // wood grain lines
      for (let k = 0; k < 7; k++) {
        const y = 40 + k * 52;
        el('path', { d: `M30 ${y} C 200 ${y - 10}, 400 ${y + 12}, 710 ${y - 4}`, stroke: '#8f5a2b', 'stroke-opacity': 0.25, 'stroke-width': 2, fill: 'none' }, svg);
      }
      el('line', { x1: 40, y1: 200, x2: 700, y2: 200, stroke: '#6e4020', 'stroke-opacity': 0.45, 'stroke-width': 3 }, svg);

      // stores: player 1 at the top, player 0 at the bottom
      const storeEls = [0, 1].map((p) => {
        const y = p === 0 ? 326 : 14;
        const g = el('g', {}, svg);
        const rect = el('rect', { x: 30, y, width: 680, height: 60, rx: 30, fill: 'url(#pz-pit)', stroke: players[p].color, 'stroke-width': 5 }, g);
        const dots = el('g', {}, g);
        // the turn is on a wrapper, so the label itself can be lit up (pop) at the end without losing it
        const turn = el('g', { transform: p === 1 && flip ? `rotate(180 ${370} ${y + 30})` : '' }, g);
        const label = el('text', {
          x: 690, y: y + 40, 'text-anchor': 'end', 'font-size': 28, 'font-weight': 800, fill: '#fff6e6',
        }, turn);
        return { g, rect, dots, label, y, turn };
      });

      const seedColors = ['#7a3b1d', '#a0471f', '#8c2f22', '#6b3a1a', '#b5562f', '#923a2a'];
      const pitEls = [];
      for (let i = 0; i < 14; i++) {
        const x = pitX(i), y = pitY(i);
        const g = el('g', { class: 'pz-pit' }, svg);
        const ring = el('circle', { cx: x, cy: y, r: R + 2, fill: 'none', stroke: 'transparent', 'stroke-width': 6 }, g);
        el('circle', { cx: x, cy: y, r: R - 3, fill: 'url(#pz-pit)', stroke: '#5c351a', 'stroke-width': 3 }, g);
        const dots = el('g', { 'pointer-events': 'none' }, g);
        const big = el('text', {
          x, y: y + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#fff6e6', 'pointer-events': 'none',
          transform: owner(i) === 1 && flip ? `rotate(180 ${x} ${y})` : '',
        }, g);
        const by = owner(i) === 0 ? 312 : 88;
        const badge = el('text', {
          x, y: by + 8, 'text-anchor': 'middle', class: 'pz-badge', 'font-weight': 800, fill: '#3d220d', 'pointer-events': 'none',
          transform: owner(i) === 1 && flip ? `rotate(180 ${x} ${by})` : '',
        }, svg);
        const last = el('circle', { cx: x, cy: y, r: R - 9, fill: 'none', stroke: '#fff6e6', 'stroke-width': 3, 'stroke-dasharray': '7 6', 'pointer-events': 'none', visibility: 'hidden' }, g);
        // her guess for the last seed: a pencil dot at the pit's outer edge
        const gy = owner(i) === 0 ? y + R - 8 : y - R + 8;
        const guess = el('g', { 'pointer-events': 'none', visibility: 'hidden' }, g);
        el('circle', { cx: x + 30, cy: gy, r: 11, fill: '#fff6e6', stroke: '#3d220d', 'stroke-width': 2.5 }, guess);
        el('circle', { cx: x + 30, cy: gy, r: 4.5, fill: '#4a4a4a' }, guess);
        // "the next pit" (Check my count): a white arrow on the middle line, pointing at the pit
        const ny = owner(i) === 0 ? 1 : -1;
        const next = el('path', { d: `M${x - 13} ${200 - 7 * ny} L${x + 13} ${200 - 7 * ny} L${x} ${200 + 9 * ny} Z`, fill: '#fff6e6', stroke: '#3d220d', 'stroke-width': 2, 'stroke-linejoin': 'round', 'pointer-events': 'none', visibility: 'hidden' }, svg);
        el('circle', { cx: x, cy: y, r: R + 6, fill: 'transparent' }, g); // hit area
        g.addEventListener('click', () => tap(i));
        pitEls.push({ g, ring, dots, big, badge, x, y, last, guess, next });
      }
      pitEls.forEach((P) => svg.appendChild(P.next)); // the arrows sit above every pit
      // The hand: a pill on the line between the rows. It follows the seeds and says how many are left to drop.
      const HAND_Y = 200;
      const handG = el('g', { 'pointer-events': 'none', visibility: 'hidden' }, svg);
      el('rect', { x: -62, y: -15, width: 124, height: 30, rx: 15, fill: '#fff6e6', stroke: '#6e4020', 'stroke-width': 2.5 }, handG);
      const handText = el('text', { x: 0, y: 7, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 800, fill: '#3d220d' }, handG);
      handG.setAttribute('transform', `translate(${W / 2},${HAND_Y})`);
      // the pill glides to x over ms (at once with reduced motion or while skipping)
      const moveHand = (x, ms) => TD.fx.move(handG, { x, y: HAND_Y }, { duration: Math.max(0.01, ms / 1000), lift: 1, ease: 'power1.out' });

      // Seeds keep their places as more arrive (positions depend on the count only above 10), so a pit stays still
      // while it fills.
      const seedPos = (k, n) => {
        if (n === 1) return [0, 0];
        const ang = k * 2.39996 + 0.6;
        const rad = 29 * Math.sqrt((k + 0.5) / Math.max(n, 10));
        return [Math.cos(ang) * rad, Math.sin(ang) * rad];
      };
      // one seed: soft shadow down-right, glossy highlight up-left (light from the top left, as on every board)
      const drawSeed = (g, x, y, c, rot) => {
        el('ellipse', { cx: x + 1.2, cy: y + 2, rx: 8.4, ry: 7.2, fill: '#000', 'fill-opacity': 0.28 }, g);
        el('ellipse', { cx: x, cy: y, rx: 8.4, ry: 7.2, fill: c, stroke: '#3a1a08', 'stroke-width': 1.2, transform: `rotate(${rot} ${x} ${y})` }, g);
        el('ellipse', { cx: x - 2.6, cy: y - 2.6, rx: 2.6, ry: 1.8, fill: '#fff', 'fill-opacity': 0.42, transform: `rotate(-30 ${x - 2.6} ${y - 2.6})` }, g);
      };
      const drawSeeds = (g, n, cx, cy, salt) => {
        TD.clear(g);
        for (let k = 0; k < n; k++) {
          const [dx, dy] = seedPos(k, n);
          drawSeed(g, cx + dx, cy + dy, seedColors[(k * 7 + salt * 3) % seedColors.length], (k * 47 + salt * 19) % 180);
        }
      };
      // A seed in flight: a small copy of a board seed, sized to the board on screen.
      const seedTok = (k) => {
        const s = svg.getBoundingClientRect().width / W, c = seedColors[k % seedColors.length];
        return { size: Math.max(10, Math.round(19 * s)), cls: 'pz-tok', html: `<svg viewBox="-10 -10 20 20" width="100%" height="100%"><ellipse cx="0" cy="0" rx="8.4" ry="7.2" fill="${c}" stroke="#3a1a08" stroke-width="1.2" transform="rotate(${(k * 47) % 180})"/><ellipse cx="-2.6" cy="-2.6" rx="2.6" ry="1.8" fill="#fff" fill-opacity=".42"/></svg>` };
      };

      let activePit = -1, hand = 0, flash = {};
      let sel = -1, preview = null; // count first: picked pit, and the answer once she asks for it
      let guess = -1; // count first: the pit she thinks the last seed lands in (a pencil dot); checked when it lands
      let news = ''; // what the last turn did, shown in front of the next player's prompt
      function renderPit(i) {
        const P = pitEls[i], n = S.pits[i];
        if (n <= 12) { drawSeeds(P.dots, n, P.x, P.y, i); P.big.textContent = ''; }
        else { TD.clear(P.dots); P.big.textContent = n; }
        P.badge.textContent = n;
      }
      function renderRings() {
        for (let i = 0; i < 14; i++) {
          const P = pitEls[i], n = S.pits[i];
          let stroke = 'transparent';
          // At most three kinds of ring at once: gold = the chosen (or sowing) pit, white = where the last seed lands,
          // player colour = pits you can tap. "The next pit" is an arrow, her guess a pencil dot.
          if (flash[i]) stroke = flash[i];
          else if (i === activePit || i === sel) stroke = '#ffd23f';
          else if (preview && i === preview.land) stroke = '#ffffff';
          else if (showMoves && !busy && !over && sel < 0 && owner(i) === S.turn && n > 0) stroke = players[S.turn].color;
          P.ring.setAttribute('stroke', stroke);
          P.ring.setAttribute('stroke-width', i === activePit || i === sel || flash[i] ? 9 : preview && i === preview.land ? 8 : 5);
          P.ring.setAttribute('stroke-dasharray', '');
          P.next.setAttribute('visibility', preview && i === preview.next && !busy ? 'visible' : 'hidden');
          P.guess.setAttribute('visibility', i === guess && !over ? 'visible' : 'hidden');
          // where the last turn started: hidden once she picks a pit, so two dashed marks never meet
          P.last.setAttribute('visibility', i === S.lastPit && !busy && !over && sel < 0 ? 'visible' : 'hidden');
          P.g.style.cursor = !busy && !over && owner(i) === S.turn && n > 0 ? 'pointer' : 'default';
        }
      }
      function renderStore(p) {
        const st = storeEls[p], n = S.stores[p];
        st.label.textContent = players[p].name + ': ' + n;
        TD.clear(st.dots);
        const shown = Math.min(n, 44);
        for (let k = 0; k < shown; k++) {
          const col = k % 22, row = Math.floor(k / 22);
          const x = (p === 1 && flip ? 300 : 62) + col * 17 + (row ? 8 : 0);
          const y = st.y + 20 + row * 20;
          el('ellipse', { cx: x, cy: y, rx: 6.5, ry: 5.5, fill: seedColors[(k * 5) % seedColors.length], stroke: '#3a1a08', 'stroke-width': 1 }, st.dots);
        }
      }
      // where the next seed lands in a store (its row of little seeds), as a screen point
      const storeSlot = (p) => {
        const st = storeEls[p], k = Math.min(S.stores[p], 43), col = k % 22, row = Math.floor(k / 22);
        const x = (p === 1 && flip ? 300 : 62) + col * 17 + (row ? 8 : 0), y = st.y + 20 + row * 20;
        const m = svg.getScreenCTM();
        if (!m) return null;
        const q = svg.createSVGPoint(); q.x = x; q.y = y;
        const r = q.matrixTransform(m);
        return { x: r.x, y: r.y };
      };
      function renderHand() {
        handText.textContent = hand > 0 ? 'In hand: ' + hand : '';
        handText.setAttribute('transform', flip && S.turn === 1 ? 'rotate(180)' : '');
        handG.setAttribute('visibility', hand > 0 ? 'visible' : 'hidden');
      }
      function render() {
        for (let i = 0; i < 14; i++) renderPit(i);
        renderRings();
        renderStore(0); renderStore(1);
        renderHand();
      }

      // status lines: top one faces player 1 when sitting face to face
      const topStatus = h('div', { class: 'pz-status' + (flip ? ' flip' : '') });
      const botStatus = h('div', { class: 'pz-status' });
      // A phone is too small to share across a table: the top strip is hidden there, so one line serves both.
      const narrow = () => !!(window.matchMedia && matchMedia('(max-width: 520px)').matches);
      const split = () => flip && !narrow();
      const setStatus = (msg, who, own, pre) => {
        // who: index of the player the message is for (gets the colour), 2 = both (gold), -1 = nobody.
        // own: the message is only for that player (a prompt or a hint); face to face, the other one is asked to wait.
        // pre: news for both players, shown first (what the last turn did).
        [[botStatus, 0], [topStatus, 1]].forEach(([elx, p]) => {
          const wait = !!(own && split() && who !== p && who >= 0 && who < 2); // a real boolean: toggle(x, undefined) flips the class
          elx.textContent = (pre ? pre + ' ' : '') + (wait ? 'Wait for ' + players[who].name + "'s move." : msg);
          elx.classList.toggle('on', !wait && (who === p || who === 2));
          elx.classList.toggle('wait', wait);
          elx.style.setProperty('--pc', who === 2 ? '#b9860f' : players[p].color);
        });
      };

      const speedSeg = h('div', { class: 'seg' });
      const drawSpeed = () => {
        TD.clear(speedSeg);
        [['slow', '🐢 Slow'], ['fast', '🐇 Fast']].forEach(([k, label]) => speedSeg.appendChild(h('button', {
          class: 'seg-btn' + (speed === k ? ' on' : ''),
          onclick: () => { speed = k; TD.store.set('pallanguzhi:speed', k); drawSpeed(); },
        }, label)));
      };
      drawSpeed();
      // Sowing is shown seed by seed within about 2.5 s (Slow) or 1.5 s (Fast). "Skip" or a tap on the board ends it.
      let skipping = false, moveT0 = 0;
      const skip = () => { if (!busy || skipping) return; skipping = true; TD.fx.skip(); drawControls(); };

      const controls = h('div', { class: 'pz-controls' });
      const farControls = h('div', { class: 'pz-controls pz-far' });
      let confirmAt = 0; // which edge asked "Take back?"
      // The buttons on player k's edge (face to face), or the one shared row (k = -1).
      function ctlRow(k) {
        const row = [];
        if (confirming && (k < 0 || confirmAt === k)) {
          row.push(h('div', { class: 'pz-confirm' },
            h('span', null, 'Take back the last turn?'),
            h('button', { class: 'btn primary', onclick: doUndo }, 'Yes, take it back'),
            h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No')));
          return row;
        }
        if (sel >= 0 && !busy && (k < 0 || k === S.turn)) row.push(h('button', {
          class: 'btn ' + (preview ? 'ghost' : 'sun'), disabled: !!preview,
          onclick: () => {
            if (sel < 0 || busy) return;
            preview = firstLap(sel);
            TD.sound('tap');
            setStatus(preview.msg, S.turn, true);
            renderRings(); drawControls();
          },
        }, '🔍 Check my count'));
        if (sel >= 0 && !busy && (k < 0 || k === S.turn)) row.push(h('button', {
          class: 'btn ghost',
          onclick: () => { if (busy) return; sel = -1; preview = null; guess = -1; TD.sound('tap'); setStatus(players[S.turn].name + ': tap a pit in your row', S.turn, true); renderRings(); drawControls(); },
        }, '↺ Other pit'));
        // while seeds move, the Take back slot holds "Skip", so the row does not jump about
        if (busy) row.push(h('button', { class: 'btn sun', disabled: skipping, onclick: skip }, '⏩ Skip'));
        else row.push(h('button', { class: 'btn ghost', disabled: !undo.length, onclick: () => { confirming = true; confirmAt = k < 0 ? 0 : k; drawControls(); } }, '↶ Take back'));
        if (k < 0) {
          // Count first for everyone, for one player, or for nobody
          row.push(h('button', {
            class: 'btn ' + (aidFor !== 'none' ? 'sun' : 'ghost'),
            onclick: () => { aidFor = aidOpts[(aidOpts.indexOf(aidFor) + 1) % aidOpts.length]; TD.store.set('pallanguzhi:aid', aidFor); startTurn(); },
          }, '💡 Count first: ' + (aidFor === 'all' ? 'everyone' : aidFor === 'none' ? 'nobody' : aidFor)));
        } else {
          // each player switches their own Count first on or off
          row.push(h('button', {
            class: 'btn ' + (aidOn(k) ? 'sun' : 'ghost'),
            onclick: () => {
              const a = [aidOn(0), aidOn(1)];
              a[k] = !a[k];
              aidFor = a[0] && a[1] ? 'all' : a[0] ? players[0].name : a[1] ? players[1].name : 'none';
              TD.store.set('pallanguzhi:aid', aidFor);
              if (busy) drawControls(); else startTurn();
            },
          }, '💡 Count first: ' + (aidOn(k) ? 'on' : 'off')));
        }
        return row;
      }
      function drawControls() {
        TD.clear(controls); TD.clear(farControls);
        farControls.classList.toggle('pz-end', over);
        if (over) {
          // The far player gets their own Play again and Take back, turned to face them; the near ones are under the board.
          if (split() && ended) farControls.append(
            h('button', { class: 'btn primary', onclick: playAgain }, 'Play again'),
            h('button', { class: 'btn ghost', disabled: !undo.length, onclick: doUndo }, '↶ Take back'));
          return;
        }
        if (split()) {
          ctlRow(0).forEach((b) => controls.appendChild(b));
          ctlRow(1).forEach((b) => farControls.appendChild(b));
        } else ctlRow(-1).forEach((b) => controls.appendChild(b));
        controls.appendChild(speedSeg);
      }
      function doUndo() {
        confirming = false;
        if (over) {
          // Take back after the end: the game goes on from before the last turn.
          if (!ended || !undo.length) return;
          clearTimeout(endTimer);
          over = false; busy = false; ended = false;
          overBox.classList.add('hidden');
          controls.classList.remove('hidden');
          const card = document.querySelector('.celebrate.td-over');
          if (card) card.remove();
          pitEls.forEach((P) => { P.g.style.opacity = ''; });
          storeEls.forEach((st, p) => { st.rect.setAttribute('stroke', players[p].color); st.rect.setAttribute('stroke-width', 5); });
          if (endLabel) { endLabel.remove(); endLabel = null; }
        }
        if (busy || !undo.length) return;
        const u = undo.pop();
        S.pits = u.pits; S.stores = u.stores; S.turn = u.turn; S.lastPit = u.lastPit;
        news = '';
        TD.sound('slide');
        startTurn();
      }

      const playAgain = () => play(players, 1 - S.starter, null);
      let ended = false, announced = false, endLabel = null; // ended: the end flights are done and the result is shown
      const overUndo = h('button', { class: 'btn ghost', onclick: doUndo }, '↶ Take back');
      const overBox = h('div', { class: 'game-over hidden' },
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: playAgain }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players'),
          overUndo));

      root.appendChild(h('div', { class: 'pz-play' + (flip ? ' face' : '') },
        flip ? farControls : null,
        topStatus,
        svg,
        botStatus,
        controls,
        overBox));
      // a tap anywhere on the board while seeds move finishes the move (not a quick second tap of the move itself)
      svg.addEventListener('click', () => { if (busy && !over && performance.now() - moveT0 > 300) skip(); });

      const save = () => TD.store.set(SAVE, { pits: S.pits, stores: S.stores, turn: S.turn, starter: S.starter, players, seeds: S.seeds, face: S.face, lastPit: S.lastPit, undo: undo.slice(-30) });

      // What happens at the end of the first lap from pit i: where the last seed lands and what the next pit holds.
      // Relay sowing after that is left for her to follow on the board.
      function firstLap(i) {
        const p = S.pits.slice(), me = S.turn;
        let n = p[i], j = i, pasu = 0;
        p[i] = 0;
        while (n > 0) { j = (j + 1) % 14; p[j]++; n--; if (p[j] === 4) { p[j] = 0; pasu++; } }
        const nx = (j + 1) % 14, m = (nx + 1) % 14;
        let msg = j === i ? 'The last seed lands back in the pit you started from. ' : 'The last seed lands in the white ring. ';
        if (p[nx] > 0) msg += 'The next pit (white arrow) has ' + p[nx] + ', so you keep sowing.';
        else if (p[m] > 0) msg += 'The next pit (white arrow) is empty, so you win the ' + p[m] + ' after it.';
        else msg += 'The next two pits are empty, so your turn ends.';
        if (guess >= 0) msg += guess === j ? ' Your pencil dot is right.' : ' Your pencil dot is somewhere else.';
        if (pasu) msg += ' Pasu on the way.';
        return { land: j, next: nx, msg: msg + ' Tap again to sow.' };
      }

      function startTurn() {
        busy = false; skipping = false; activePit = -1; hand = 0; flash = {}; sel = -1; preview = null; guess = -1;
        showMoves = aidOn(S.turn);
        const mine = S.pits.slice(S.turn * 7, S.turn * 7 + 7).reduce((a, b) => a + b, 0);
        if (mine === 0) { endGame(); return; }
        save();
        setStatus(players[S.turn].name + ': tap a pit in your row', S.turn, true, news);
        render();
        drawControls();
      }

      // Not allowed: the seeds in that pit give a small shake (just a sound with reduced motion).
      const nope = (i) => { if (!TD.fx.still()) TD.fx.shake(pitEls[i].dots, { sound: 'nope', px: 4 }); else TD.sound('nope'); };

      async function tap(i) {
        if (over) return;
        if (busy) { if (performance.now() - moveT0 > 300) skip(); return; } // the next tap finishes the sowing
        if (confirming) return;
        if (showMoves && sel >= 0 && i !== sel) {
          // Count first: any other pit is her guess for the last seed (a pencil dot). Tapping the dot again takes it
          // away, or, on a pit she could play, plays that pit instead (two taps on a pit play it, as before).
          const mine = owner(i) === S.turn && S.pits[i] > 0;
          if (guess === i && mine) { guess = -1; sel = i; preview = null; tap(i); return; } // plays that pit
          guess = guess === i ? -1 : i;
          TD.sound('tap');
          setStatus(guess < 0 ? seedsWord(S.pits[sel]) + '. Tap the pit where the last one will land. Then tap your gold pit again to sow.'
            : 'Your guess has a pencil dot. Tap your gold pit again to sow and see.' + (mine ? ' Or tap the dot again to play that pit.' : ''), S.turn, true);
          renderRings(); drawControls();
          return;
        }
        if (owner(i) !== S.turn) { nope(i); setStatus(players[S.turn].name + ': pick a pit in your own row', S.turn, true); return; }
        if (S.pits[i] === 0) { nope(i); setStatus('That pit is empty. Pick one with seeds.', S.turn, true); return; }
        if (showMoves && sel !== i) {
          // Count first: she says where the last seed lands, by tapping that pit. The answer waits behind "Check my count".
          sel = i; preview = null; guess = -1;
          const n = S.pits[i];
          TD.sound('tap');
          setStatus(seedsWord(n) + '. Where will the last one land? Tap that pit. Then tap your gold pit again to sow.', S.turn, true);
          renderRings(); drawControls();
          return;
        }
        const myGuess = showMoves ? guess : -1;
        sel = -1; preview = null; news = '';
        undo.push({ pits: S.pits.slice(), stores: S.stores.slice(), turn: S.turn, lastPit: S.lastPit });
        S.lastPit = i;
        busy = true; skipping = false; moveT0 = performance.now();
        drawControls();
        try {
          await sow(i, myGuess);
          S.turn = 1 - S.turn;
          await pause(200);
        } catch (e) {
          return; // stopped by leaving the game
        }
        startTurn();
      }

      // Waits and flights that stop when the game is left, and take no time once "Skip" was tapped.
      const alive = () => { if (tok.dead) throw new Error('stopped'); };
      // With reduced motion td-fx effects end at once, but sowing is the information here: the counts still change
      // pit by pit, so these waits use a plain timer then (Skip or leaving still ends them).
      const rm = () => TD.fx.reduced() && !!TD.fx.speed;
      const sleep = (ms) => new Promise((res) => {
        const t0 = performance.now();
        const tick = () => { if (skipping || tok.dead || performance.now() - t0 >= ms) res(); else setTimeout(tick, Math.min(40, ms)); };
        tick();
      });
      async function pause(ms) { if (!skipping && ms > 0) await (rm() ? sleep(ms) : TD.fx.wait(ms)); alive(); }
      // screen centre of pit i (the board does not move while seeds fly)
      const pitPt = (i) => {
        const m = svg.getScreenCTM(), q = svg.createSVGPoint();
        q.x = pitEls[i].x; q.y = pitEls[i].y;
        const r = q.matrixTransform(m);
        return { x: r.x, y: r.y };
      };
      // n seeds fly from pit i to player p's store, then the store's number counts up.
      async function flyToStore(i, p, n, ms) {
        const from = pitPt(i), to = storeSlot(p), before = S.stores[p];
        if (!skipping && to) {
          // a seed going mostly sideways hops; one going mostly up or down goes straight (a hop there would loop)
          const lift = Math.abs(to.x - from.x) > Math.abs(to.y - from.y) ? 40 : -Math.abs(to.y - from.y) / 2;
          const k = Math.min(n, 6), d = Math.max(0.16, (ms / 1000) * 0.7), gap = k > 1 ? (ms / 1000) * 0.3 / (k - 1) : 0;
          await Promise.all(Array.from({ length: k }, (_, j) => TD.fx.wait(j * gap * 1000).then(() => (skipping ? null : TD.fx.arc(seedTok(j + i), from, to, { duration: d, height: lift, sound: j ? null : 'capture' })))));
        }
        alive();
        S.stores[p] = before + n;
        renderStore(p);
      }
      // A short label over the board ("Pasu! 4 → Appa", "Kept by Appa: 3"), turned to face `face` (0 or 1).
      function boardLabel(x, y, text, face, color) {
        const g = el('g', { 'pointer-events': 'none', transform: `translate(${x},${y})` }, svg);
        const inner = el('g', { transform: flip && face === 1 ? 'rotate(180)' : '' }, g);
        const w = Math.max(120, text.length * 15 + 30);
        el('rect', { x: -w / 2, y: -22, width: w, height: 44, rx: 22, fill: color || '#fff6a8', stroke: '#6e4020', 'stroke-width': 3 }, inner);
        el('text', { x: 0, y: 9, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 800, fill: '#3d220d' }, inner).textContent = text;
        TD.fx.pop(g, { scale: 1.12 });
        return g;
      }

      // Plays one turn. Seeds hop pit to pit, one at a time; each pit's number goes up as its seed lands. Every seed
      // gets at least 220 ms (Slow) or 120 ms (Fast), and each pick-up pauses with the pit pulsing and "+n" in the
      // hand, so she can follow a relay. Only laps after the second are sped up, to keep a turn near 8 s (Slow) or 4 s
      // (Fast). With reduced motion no seeds fly: the counts change pit by pit, 200 ms each. "Skip" ends it at once.
      async function sow(start, myGuess) {
        const me = S.turn, name = players[me].name;
        // a dry run, to know the laps (seeds dropped and pasus in each)
        const laps = (() => {
          const p = S.pits.slice(), out = [];
          let hd = p[start], i = start;
          p[start] = 0;
          for (let guard = 0; guard < 200; guard++) {
            const lap = { drops: 0, pasus: 0 };
            while (hd > 0) { i = (i + 1) % 14; p[i]++; hd--; lap.drops++; if (p[i] === 4) { p[i] = 0; lap.pasus++; } }
            out.push(lap);
            const n = (i + 1) % 14;
            if (p[n] > 0) { hd = p[n]; p[n] = 0; i = n; continue; }
            break;
          }
          return out;
        })();
        const slow = speed !== 'fast';
        const base = rm() ? { seed: 200, pick: 450, pasu: 800, cap: 700 }
          : slow ? { seed: 220, pick: 450, pasu: 800, cap: 700 } : { seed: 120, pick: 260, pasu: 500, cap: 450 };
        const capMs = slow ? 8000 : 4000;
        const lapMs = (l, k) => l.drops * base.seed + l.pasus * base.pasu + (k ? base.pick : 0);
        const firstMs = laps.slice(0, 2).reduce((t, l, k) => t + lapMs(l, k), 0) + base.cap;
        const restMs = laps.slice(2).reduce((t, l, k) => t + lapMs(l, k + 2), 0);
        // laps 3 and on share what is left of the cap (never quicker than 0.3 of the normal pace)
        const fRest = restMs > 0 && firstMs + restMs > capMs ? Math.max(0.3, (capMs - firstMs) / restMs) : 1;
        const t0 = performance.now();
        // a slow device far past the cap: the rest lands at once
        const late = () => performance.now() - t0 > capMs + 4000;
        let lap = 0;
        const pace = () => (lap < 2 ? 1 : fRest);
        const said = [];
        let k = 0;
        // Seeds leave one at a time, t ms apart, by the clock; each hop takes a little longer than t, so a short
        // stream of seeds is in the air. A pit's number goes up when its seed lands.
        const inflight = [];
        let clock = 0;
        const frame = () => new Promise((r) => requestAnimationFrame(r));
        const flush = async () => { await Promise.all(inflight.splice(0)); alive(); };
        const hop = async (a, b) => {
          const t = base.seed * pace();
          if (skipping || late()) { renderPit(b); alive(); return; }
          if (rm()) {
            // reduced motion: the count changes and the gold outline moves on, one pit at a time
            moveHand(pitEls[b].x, 0);
            renderPit(b); renderRings();
            await sleep(t);
            alive();
            return;
          }
          if (TD.fx.still()) { renderPit(b); alive(); return; }
          moveHand(pitEls[b].x, t * 0.9);
          const d = Math.min(320, Math.max(90, t * 1.4));
          // along a row the seed hops a little; round the end of the board it goes straight across
          const pa = pitPt(a), pb = pitPt(b), cross = Math.abs(pa.y - pb.y) > 20;
          inflight.push(TD.fx.arc(seedTok(k++), pa, pb, { duration: d / 1000, height: cross ? -Math.abs(pa.y - pb.y) / 2 : 26, scale: 1.25, sound: t >= 70 ? 'wood-click' : null })
            .then(() => { if (!tok.dead) renderPit(b); }));
          clock = Math.max(clock, performance.now() - 34) + t;
          while (!skipping && !tok.dead && performance.now() < clock - 2) await frame();
          alive();
        };

        hand = S.pits[start]; S.pits[start] = 0; activePit = start;
        moveHand(pitEls[start].x, 0);
        renderPit(start); renderRings(); renderHand();
        TD.sound('pick');
        setStatus(name + ' picks up ' + hand + (hand === 1 ? ' seed' : ' seeds'), me);
        await pause(base.pick * 0.6);
        let i = start, pickups = 0;
        for (;;) {
          while (hand > 0) {
            const j = (i + 1) % 14;
            S.pits[j]++; hand--; activePit = j;
            await hop(i, j);
            i = j;
            renderHand(); renderRings();
            if (S.pits[j] === 4) {
              // pasu: the 4 seeds go to the owner of that row, and the board names it
              await flush();
              const o = owner(j);
              flash = { [j]: '#fff6a8' }; renderRings();
              setStatus('Pasu: 4 seeds for ' + players[o].name, o);
              let tag = null;
              if (!skipping && !late()) {
                tag = boardLabel(pitEls[j].x, o === 0 ? pitEls[j].y - 64 : pitEls[j].y + 64, 'Pasu! 4 → ' + players[o].name, me);
                TD.sound('place');
              }
              try {
                await pause(base.pasu * 0.45 * pace());
                S.pits[j] = 0; renderPit(j);
                await flyToStore(j, o, 4, base.pasu * 0.55 * pace());
              } finally { if (tag) tag.remove(); }
              said.push('Pasu gave ' + players[o].name + ' 4 seeds.');
              flash = {}; renderRings();
            }
            if (hand > 0) setStatus(name + ' is sowing: ' + hand + ' left in hand', me);
          }
          await flush();
          if (lap === 0 && myGuess >= 0) {
            // Her guess is checked the moment the first lap's last seed lands. Nothing is kept.
            const sp = (myGuess - start + 14) % 14 || 14, sl = (i - start + 14) % 14 || 14, d = sl - sp;
            const right = d === 0;
            flash = { [i]: right ? '#7bd389' : '#ffffff' }; renderRings();
            pitEls[myGuess].guess.setAttribute('visibility', 'hidden');
            guess = -1;
            setStatus(right ? '✓ ' + name + ' counted right. The last seed is on the pencil dot.'
              : 'The last seed landed ' + Math.abs(d) + (Math.abs(d) === 1 ? ' pit ' : ' pits ') + (d > 0 ? 'after' : 'before') + ' the pencil dot. Count again next time.', me);
            if (right) { said.push(name + ' counted right.'); TD.sound('chime'); }
            await pause(right ? 900 : 1300);
            flash = {}; renderRings();
          }
          const n = (i + 1) % 14;
          if (S.pits[n] > 0 && pickups < 200) {
            // the next pit has seeds: pick them up and keep going. The pit pulses and the hand shows "+n" first.
            pickups++; lap++;
            const tPick = base.pick * Math.max(0.6, pace());
            hand = S.pits[n]; S.pits[n] = 0; activePit = n; i = n;
            flash = { [n]: '#ffd23f' };
            moveHand(pitEls[n].x, skipping ? 0 : tPick * 0.3);
            renderPit(n); renderRings();
            handText.textContent = 'In hand: +' + hand; handG.setAttribute('visibility', 'visible');
            handText.setAttribute('transform', flip && S.turn === 1 ? 'rotate(180)' : '');
            if (!skipping) { TD.fx.pop(pitEls[n].g, { scale: 1.12 }); TD.fx.pop(handG, { scale: 1.15 }); }
            TD.sound('pick');
            setStatus('The next pit has ' + hand + '. ' + name + (hand === 1 ? ' picks it up' : ' picks them up') + ' and keeps going.', me);
            await pause(tPick);
            flash = {}; renderHand(); renderRings();
            continue;
          }
          const m = (n + 1) % 14;
          activePit = -1; hand = 0; renderHand();
          const tCap = base.cap * Math.max(0.6, pace());
          if (S.pits[n] === 0 && S.pits[m] > 0) {
            const got = S.pits[m];
            flash = { [n]: '#ffffff', [m]: players[me].color }; renderRings();
            setStatus('Next pit empty. ' + name + ' wins the ' + got + ' after it.', me);
            await pause(tCap * 0.45);
            S.pits[m] = 0; renderPit(m);
            await flyToStore(m, me, got, tCap * 0.55);
            said.push(name + ' won ' + got + (got === 1 ? ' seed.' : ' seeds.'));
          } else {
            flash = { [n]: '#ffffff', [m]: '#ffffff' }; renderRings();
            setStatus('Two empty pits. ' + name + "'s turn ends", me);
            await pause(tCap * 0.7);
            said.push('Two empty pits: ' + name + ' won nothing.');
          }
          flash = {}; renderRings();
          news = said.join(' ');
          return;
        }
      }

      async function endGame() {
        over = true; busy = true; ended = false;
        TD.store.del(SAVE);
        const other = 1 - S.turn;
        activePit = -1; hand = 0; flash = {}; sel = -1; preview = null; guess = -1;
        render();
        drawControls();
        // The seeds still in the other row go to their owner's store, on the board: first a label says who keeps
        // them, then they fly one pit at a time.
        let left = 0;
        for (let i = 0; i < 14; i++) if (owner(i) === other) left += S.pits[i];
        if (left) {
          endLabel = boardLabel(370, other === 0 ? 250 : 150, 'Kept by ' + players[other].name + ': ' + left, other);
          setStatus(players[S.turn].name + "'s row is empty, so the game ends. " + players[other].name + ' keeps the ' + seedsWord(left) + ' in their row.', 2);
          await sleep(TD.fx.still() && !rm() ? 0 : 1100);
          if (tok.dead) return;
          if (endLabel) { endLabel.remove(); endLabel = null; }
          for (let i = 0; i < 14; i++) if (owner(i) === other && S.pits[i] > 0) {
            const n = S.pits[i];
            S.pits[i] = 0; renderPit(i);
            try { await flyToStore(i, other, n, 360); } catch (e) { return; }
          }
        }
        if (tok.dead || !over) return;
        ended = true;
        const [a, b] = S.stores;
        const w = a === b ? -1 : a > b ? 0 : 1;
        const msg = w < 0 ? 'A tie: ' + a + ' seeds each' : players[w].name + ' wins';
        // Why it ended, then who kept what, then the count
        const sub = players[S.turn].name + "'s row was empty, so the game ended. " +
          (left ? players[other].name + ' kept the last ' + seedsWord(left) + '. ' : '') +
          players[0].name + ' ' + a + ' seeds, ' + players[1].name + ' ' + b + ' seeds.';
        setStatus(msg + '. ' + players[0].name + ' ' + a + ' seeds, ' + players[1].name + ' ' + b + ' seeds.', w < 0 ? 2 : w);
        drawControls();
        // The win is seen on the board first: the winner's store gets a gold outline and its count lights up.
        if (w >= 0) {
          const st = storeEls[w];
          st.rect.setAttribute('stroke', '#ffd23f'); st.rect.setAttribute('stroke-width', 8);
          TD.fx.pop(st.label, { scale: 1.12 });
          TD.sound('chime');
          TD.fx.burst(st.label, players[w].color);
        }
        const t = setTimeout(() => {
          if (tok.dead || !over) return;
          if (!announced) TD.gameOver({ title: msg + (w < 0 ? '' : '!'), sub, color: w < 0 ? '#b9860f' : players[w].color, winner: w < 0 ? null : players[w], players });
          if (w < 0) { const e = document.querySelector('.td-over .celebrate-emoji'); if (e) e.textContent = '🤝'; }
          announced = true; // Take back, then the end again: one card per game
          overUndo.disabled = !undo.length;
          controls.classList.add('hidden');
          overBox.classList.remove('hidden');
        }, w < 0 ? 300 : 900);
        endTimer = t;
      }

      // The guided turn: tap a pit, count, then watch the sowing.
      function guideSteps() {
        const me = S.turn, other = players[1 - me].name;
        const mine = [];
        for (let i = me * 7; i < me * 7 + 7; i++) if (S.pits[i] > 0) mine.push(i);
        const pick = mine[Math.floor(mine.length / 2)];
        const pit = () => pitEls[pick].g;
        const steps = [{ target: pit, text: players[me].name + ': tap a pit on your side. Your row is the one nearest you.' }];
        // The whole board is the target here, so the bubble sits above or below it and never covers the counts; the
        // step moves on once the seeds start to move (a guess tap on another pit does not end it).
        if (showMoves) steps.push({ target: () => svg, until: () => busy, wait: 200, text: 'Count first. ' + S.pits[pick] + ' seeds go one by one into the next pits. Where does the last one land? Tap that pit to guess. Then tap your gold pit again to sow.' });
        steps.push({ target: () => svg, next: true, text: 'Watch the seeds. Next pit full? Pick it up and keep going. Next pit empty? You win the pit after it. Then it is ' + other + "'s go." });
        return steps;
      }

      render();
      startTurn();
      if (!saved && !over && mineOK()) offerGuide(guideSteps);
      // Face to face, the "First time?" card would cover the far player's buttons: it sits over the board instead.
      if (guideCard && split()) {
        const r = svg.getBoundingClientRect();
        guideCard.style.top = Math.max(70, Math.round(r.top + r.height / 2 - guideCard.offsetHeight / 2)) + 'px';
      }
      function mineOK() { return S.pits.slice(S.turn * 7, S.turn * 7 + 7).some((n) => n > 0); }
    }

    setup();
    return () => { token.dead = true; TD.fx.skip(); endGuide(); };
  },
});
})();
