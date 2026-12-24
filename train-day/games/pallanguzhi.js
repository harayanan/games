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
    <p>Pallanguzhi (say "pal-lan-GOO-zhee") is a seed game from South India. You sow seeds round a wooden board and try to collect more seeds than the other player.</p>
    <h3>What you need</h3>
    <p>Two players and this iPad. Lay it flat between you, or sit side by side.</p>
    <h3>Goal</h3>
    <p>Have more seeds in your store than the other player when the game ends.</p>
    <h3>Setting up</h3>
    <p>The board has two rows of 7 pits. A pit is a little hollow that holds seeds. The row nearest you is yours. Each player also has a long store, where the seeds you win go. The iPad puts 5 seeds in every pit (or 6, if you choose).</p>
    ${boardPic}
    <h3>On your turn</h3>
    <ol>
      <li>Tap a pit in your row that has seeds. With <b>Count first</b> on, the iPad asks where your last seed will land. Count with your finger, then tap the same pit again to play. To check your count, tap <b>Check my count</b>. You pick up all the seeds in the pit.</li>
      <li>Drop one seed into each pit, one at a time, starting with the next pit. Go anticlockwise: to the right along your row, then right to left along the other row, and round again. Seeds never go into a store. This dropping is called sowing.</li>
      <li>When your last seed drops, look at the <b>next</b> pit. If it has seeds, pick them all up and keep sowing.</li>
      <li>If the next pit is empty, you win all the seeds in the pit after it. They go to your store and your turn ends.</li>
      <li>If the next pit and the pit after it are both empty, your turn ends and you win nothing.</li>
    </ol>
    <p><b>Pasu</b> (say "PAH-soo"): while you sow, any pit that gets to exactly 4 seeds is emptied at once. The 4 seeds go to the player whose row that pit is in, even if it is not their turn.</p>
    <h3>How to win</h3>
    <p>The game ends when it is your turn and your row is empty. The other player keeps the seeds still in their row. Then count the stores. Most seeds wins. A tie is possible.</p>
    <h3>Example</h3>
    <p>This is part of the board. You pick up the 2 seeds in pit A.</p>
    ${sowPic}
    <ol>
      <li>You drop one seed in B and one in C. Your last seed landed in C.</li>
      <li>The next pit, D, has 1 seed. You pick it up and drop it in E.</li>
      <li>The next pit, F, is empty. So you win the 3 seeds in G, the pit after it.</li>
    </ol>
    ${pasuPic}
    <h3>Tips</h3>
    <ul>
      <li>Before you tap, count along with your finger. Where will your last seed land? Is the pit after that empty?</li>
      <li>A pit with 3 seeds is risky. One more seed makes it 4, and pasu gives those seeds to the owner of the row.</li>
      <li>Look at the other player's side too. A move that leaves an empty pit just before a big pile can give them a big win next turn.</li>
      <li>"Check my count" only tells you about the first lap. If you keep sowing after that, follow the seeds yourself. The dashed ring marks where the last turn started.</li>
      <li>When you can count fast, turn Count first off. Then one tap sows.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>The adult says out loud where their last seed will land before they tap, and never uses Check my count. The child may use it. Or the child may undo one move per game and try again.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play several rounds. In the next round, each player fills the pits in their row with 5 seeds from their store, starting from the left. A pit they cannot fill stays empty. Keep going until someone cannot fill a single pit. Keep the tally on paper.</li>
      <li>Try a different pasu number, like 3 or 5, using real seeds or coins on the table. Does the game get better or worse?</li>
    </ul>
    <h3>Fun fact</h3>
    <p>Pallanguzhi belongs to the mancala family of "sowing" games, which are played all over Africa and Asia. In South India families often play with tamarind seeds, cowrie shells or shiny red manjadi seeds, on a wooden board that folds shut.</p>`;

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
    const NS = 'http://www.w3.org/2000/svg';
    const SAVE = 'pallanguzhi:game';
    const SPEEDS = { slow: { seed: 250, pick: 450, cap: 700 }, fast: { seed: 70, pick: 160, cap: 300 }, instant: { seed: 0, pick: 0, cap: 0 } };
    let token = { dead: false };
    let seeds = TD.store.get('pallanguzhi:seeds', 5);
    let face = TD.store.get('pallanguzhi:face', true);
    let speed = TD.store.get('pallanguzhi:speed', 'slow');
    let showMoves = TD.store.get('pallanguzhi:show', true);

    if (!document.getElementById('css-pallanguzhi')) {
      document.head.appendChild(h('style', { id: 'css-pallanguzhi' }, `
.game-pallanguzhi .pz-play { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.game-pallanguzhi .pz-status { --pc: #888; width: 100%; max-width: 980px; min-height: 74px; display: flex; align-items: center; justify-content: center;
  gap: 8px; text-align: center; font-weight: 800; font-size: 1.1rem; border-radius: 14px; padding: 8px 14px;
  background: #efe5d3; color: #5a3a1c; border: 3px solid transparent; line-height: 1.25; }
.game-pallanguzhi .pz-status.on { background: var(--pc); color: #fff; }
.game-pallanguzhi .pz-status.flip { transform: rotate(180deg); }
.game-pallanguzhi .pz-svg { display: block; width: min(100%, calc((100dvh - 350px) * 1.85)); height: auto; touch-action: manipulation; }
.game-pallanguzhi .pz-pit { cursor: pointer; }
.game-pallanguzhi .pz-controls { display: flex; gap: 10px; align-items: center; justify-content: center; flex-wrap: wrap; }
.game-pallanguzhi .pz-confirm { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; font-weight: 800; }
.game-pallanguzhi .pz-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
@media (max-width: 520px) {
  .game-pallanguzhi .pz-status { font-size: .95rem; min-height: 80px; padding: 6px 10px; }
  .game-pallanguzhi .pz-svg { width: 100%; }
}`));
    }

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
        root.appendChild(h('div', { class: 'card pz-resume' },
          h('h2', null, 'Finish your last game?'),
          h('p', null, saved.players[0].name + ' has ' + saved.stores[0] + ' seeds, ' + saved.players[1].name + ' has ' + saved.stores[1] + '.'),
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
          h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between you. The second player gets the top row, and their words are turned to face them.')));
      TD.playerSetup(root, { id: 'pallanguzhi', min: 2, max: 2, extra }, (ps) => play(ps, 0, null));
    }

    // ---------- play ----------
    function play(players, starter, saved) {
      token.dead = true;
      token = { dead: false };
      TD.clear(root);
      const S = saved || {
        pits: Array(14).fill(seeds), stores: [0, 0], turn: starter, starter, seeds, face,
      };
      S.players = players;
      if (S.lastPit == null) S.lastPit = -1;
      let undo = (saved && saved.undo) || [];
      let confirming = false;
      const flip = S.face !== false;
      let busy = false, over = false;
      const owner = (i) => (i < 7 ? 0 : 1);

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
        el('rect', { x: 30, y, width: 680, height: 60, rx: 30, fill: 'url(#pz-pit)', stroke: players[p].color, 'stroke-width': 5 }, g);
        const dots = el('g', {}, g);
        const label = el('text', {
          x: 690, y: y + 40, 'text-anchor': 'end', 'font-size': 28, 'font-weight': 800, fill: '#fff6e6',
          transform: p === 1 && flip ? `rotate(180 ${370} ${y + 30})` : '',
        }, g);
        return { g, dots, label, y };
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
          x, y: by + 8, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#3d220d', 'pointer-events': 'none',
          transform: owner(i) === 1 && flip ? `rotate(180 ${x} ${by})` : '',
        }, svg);
        const last = el('circle', { cx: x, cy: y, r: R - 9, fill: 'none', stroke: '#fff6e6', 'stroke-width': 3, 'stroke-dasharray': '7 6', 'pointer-events': 'none', visibility: 'hidden' }, g);
        el('circle', { cx: x, cy: y, r: R + 6, fill: 'transparent' }, g); // hit area
        g.addEventListener('click', () => tap(i));
        pitEls.push({ g, ring, dots, big, badge, x, y, last });
      }
      const handPill = el('rect', { x: 300, y: 186, width: 140, height: 28, rx: 14, fill: '#fff6e6', stroke: '#6e4020', 'stroke-width': 2, visibility: 'hidden' }, svg);
      const handText = el('text', { x: 370, y: 207, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#3d220d' }, svg);

      const seedPos = (k, n) => {
        if (n === 1) return [0, 0];
        const ang = k * 2.39996 + 0.6;
        const rad = 29 * Math.sqrt((k + 0.5) / Math.max(n, 7));
        return [Math.cos(ang) * rad, Math.sin(ang) * rad];
      };
      const drawSeeds = (g, n, cx, cy, salt) => {
        TD.clear(g);
        for (let k = 0; k < n; k++) {
          const [dx, dy] = seedPos(k, n);
          const c = seedColors[(k * 7 + salt * 3) % seedColors.length];
          el('ellipse', { cx: cx + dx, cy: cy + dy, rx: 7, ry: 6, fill: c, stroke: '#3a1a08', 'stroke-width': 1.2, transform: `rotate(${(k * 47 + salt * 19) % 180} ${cx + dx} ${cy + dy})` }, g);
          el('circle', { cx: cx + dx - 2, cy: cy + dy - 2, r: 1.8, fill: '#fff', 'fill-opacity': 0.35 }, g);
        }
      };

      let activePit = -1, hand = 0, flash = {};
      let sel = -1, preview = null; // count first: picked pit, and the answer once she asks for it
      function render() {
        for (let i = 0; i < 14; i++) {
          const P = pitEls[i], n = S.pits[i];
          if (n <= 12) { drawSeeds(P.dots, n, P.x, P.y, i); P.big.textContent = ''; }
          else { TD.clear(P.dots); P.big.textContent = n; }
          P.badge.textContent = n;
          let stroke = 'transparent';
          if (flash[i]) stroke = flash[i];
          else if (i === activePit || i === sel) stroke = '#ffd23f';
          else if (preview && (i === preview.land || i === preview.next)) stroke = '#ffffff';
          else if (showMoves && !busy && !over && owner(i) === S.turn && n > 0) stroke = players[S.turn].color;
          P.ring.setAttribute('stroke', stroke);
          P.ring.setAttribute('stroke-width', i === activePit || i === sel || flash[i] ? 9 : preview && i === preview.land ? 8 : 5);
          P.ring.setAttribute('stroke-dasharray', preview && i === preview.next && i !== sel ? '10 7' : '');
          P.last.setAttribute('visibility', i === S.lastPit && !busy && !over ? 'visible' : 'hidden');
          P.g.style.cursor = !busy && !over && owner(i) === S.turn && n > 0 ? 'pointer' : 'default';
        }
        for (let p = 0; p < 2; p++) {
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
        handText.textContent = hand > 0 ? 'In hand: ' + hand : '';
        handPill.setAttribute('visibility', hand > 0 ? 'visible' : 'hidden');
      }

      // status lines: top one faces player 1 when sitting face to face
      const topStatus = h('div', { class: 'pz-status' + (flip ? ' flip' : '') });
      const botStatus = h('div', { class: 'pz-status' });
      const setStatus = (msg, who) => {
        // who: index of the player the message is for (gets the colour), or -1
        [[botStatus, 0], [topStatus, 1]].forEach(([elx, p]) => {
          elx.textContent = msg;
          elx.classList.toggle('on', who === p || who === 2);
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
      const sp = () => SPEEDS[speed] || SPEEDS.slow;

      const controls = h('div', { class: 'pz-controls' });
      function drawControls() {
        TD.clear(controls);
        if (over) return;
        if (confirming) {
          controls.appendChild(h('div', { class: 'pz-confirm' },
            h('span', null, 'Take back the last turn?'),
            h('button', { class: 'btn primary', onclick: doUndo }, 'Yes, undo'),
            h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No')));
          return;
        }
        if (sel >= 0 && !busy) controls.appendChild(h('button', {
          class: 'btn ' + (preview ? 'ghost' : 'sun'), disabled: !!preview,
          onclick: () => {
            if (sel < 0 || busy) return;
            preview = firstLap(sel);
            TD.beep('tick');
            setStatus(preview.msg, S.turn);
            render(); drawControls();
          },
        }, '🔍 Check my count'));
        controls.appendChild(h('button', { class: 'btn ghost', disabled: busy || !undo.length, onclick: () => { confirming = true; drawControls(); } }, '↩ Undo'));
        controls.appendChild(h('button', {
          class: 'btn ' + (showMoves ? 'sun' : 'ghost'),
          onclick: () => { showMoves = !showMoves; TD.store.set('pallanguzhi:show', showMoves); startTurn(); },
        }, showMoves ? '💡 Count first: on' : '💡 Count first: off'));
        controls.appendChild(speedSeg);
      }
      function doUndo() {
        confirming = false;
        if (busy || !undo.length) return;
        const u = undo.pop();
        S.pits = u.pits; S.stores = u.stores; S.turn = u.turn; S.lastPit = u.lastPit;
        TD.beep('tick');
        startTurn();
      }

      const overBox = h('div', { class: 'game-over hidden' },
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => play(players, 1 - S.starter, null) }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));

      root.appendChild(h('div', { class: 'pz-play' },
        topStatus,
        svg,
        botStatus,
        controls,
        overBox));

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
        if (p[nx] > 0) msg += 'The next pit has ' + p[nx] + ', so you keep sowing.';
        else if (p[m] > 0) msg += 'The next pit is empty, so you win the ' + p[m] + ' after it.';
        else msg += 'The next two pits are empty, so your turn ends.';
        if (pasu) msg += ' Pasu on the way.';
        return { land: j, next: nx, msg: msg + ' Tap again to sow.' };
      }

      function startTurn() {
        busy = false; activePit = -1; hand = 0; flash = {}; sel = -1; preview = null;
        const mine = S.pits.slice(S.turn * 7, S.turn * 7 + 7).reduce((a, b) => a + b, 0);
        if (mine === 0) { endGame(); return; }
        save();
        setStatus(players[S.turn].name + ': tap a pit in your row', S.turn);
        render();
        drawControls();
      }

      async function tap(i) {
        if (busy || over || confirming) return;
        if (owner(i) !== S.turn) { TD.beep('bad'); setStatus(players[S.turn].name + ': pick a pit in your own row', S.turn); return; }
        if (S.pits[i] === 0) { TD.beep('bad'); setStatus('That pit is empty. Pick one with seeds', S.turn); return; }
        if (showMoves && sel !== i) {
          // Count first: she says where the last seed lands. The answer waits behind "Check my count".
          sel = i; preview = null;
          const n = S.pits[i];
          TD.beep('tick');
          setStatus(n + (n === 1 ? ' seed' : ' seeds') + '. Where will the last one land? Count, then tap again to sow.', S.turn);
          render(); drawControls();
          return;
        }
        sel = -1; preview = null;
        undo.push({ pits: S.pits.slice(), stores: S.stores.slice(), turn: S.turn, lastPit: S.lastPit });
        S.lastPit = i;
        busy = true;
        drawControls();
        try {
          await sow(i);
        } catch (e) {
          return; // stopped by leaving the game
        }
        S.turn = 1 - S.turn;
        await sleep(sp().cap).catch(() => null);
        if (token.dead) return;
        startTurn();
      }

      async function sow(start) {
        const me = S.turn, name = players[me].name;
        hand = S.pits[start]; S.pits[start] = 0; activePit = start;
        TD.beep('tick');
        setStatus(name + ' picks up ' + hand, me);
        render();
        await sleep(sp().pick);
        let i = start, pickups = 0;
        for (;;) {
          while (hand > 0) {
            i = (i + 1) % 14;
            S.pits[i]++; hand--; activePit = i;
            if (S.pits[i] === 4) {
              const o = owner(i);
              render();
              flash = { [i]: '#fff6a8' };
              S.stores[o] += 4; S.pits[i] = 0;
              setStatus('Pasu: 4 seeds for ' + players[o].name, o);
              TD.beep('good');
              render();
              await sleep(sp().cap);
              flash = {};
            } else {
              if (speed === 'slow') TD.beep('tick');
              setStatus(name + ' is sowing: ' + hand + ' left', me);
              render();
              await sleep(sp().seed);
            }
          }
          const n = (i + 1) % 14;
          if (S.pits[n] > 0 && pickups < 200) {
            pickups++;
            await sleep(sp().pick);
            hand = S.pits[n]; S.pits[n] = 0; activePit = n; i = n;
            setStatus(name + ' picks up ' + hand + ' from the next pit', me);
            TD.beep('tick');
            render();
            await sleep(sp().pick);
            continue;
          }
          const m = (n + 1) % 14;
          activePit = -1;
          if (S.pits[n] === 0 && S.pits[m] > 0) {
            const got = S.pits[m];
            flash = { [n]: '#ffffff', [m]: players[me].color };
            setStatus('Next pit empty. ' + name + ' wins ' + got + ' seeds', me);
            render();
            await sleep(sp().cap);
            S.stores[me] += got; S.pits[m] = 0; flash = {};
            TD.beep('good');
            render();
          } else {
            flash = { [n]: '#ffffff', [m]: '#ffffff' };
            setStatus('Two empty pits. ' + name + "'s turn ends", me);
            TD.beep('bad');
            render();
            await sleep(sp().cap);
            flash = {};
            render();
          }
          return;
        }
      }

      async function endGame() {
        over = true; busy = true;
        TD.store.del(SAVE);
        const other = 1 - S.turn;
        let left = 0;
        for (let i = 0; i < 14; i++) { if (owner(i) === other) left += S.pits[i]; S.pits[i] = 0; }
        S.stores[other] += left;
        activePit = -1; hand = 0; flash = {};
        render();
        const [a, b] = S.stores;
        let msg;
        if (a === b) msg = 'A tie: ' + a + ' seeds each';
        else msg = players[a > b ? 0 : 1].name + ' wins';
        const sub = players[0].name + ' ' + a + ', ' + players[1].name + ' ' + b +
          (left ? '. ' + players[other].name + ' kept the last ' + left + ' seeds.' : '.');
        setStatus(msg + '. ' + sub, a === b ? 2 : a > b ? 0 : 1);
        drawControls();
        TD.gameOver({ title: msg + (a === b ? '' : '!'), sub, color: a === b ? '#b9860f' : players[a > b ? 0 : 1].color });
        overBox.classList.remove('hidden');
      }

      render();
      startTurn();
    }

    setup();
    return () => { token.dead = true; };
  },
});
})();
