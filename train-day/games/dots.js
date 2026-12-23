// games/dots.js — Dots and Boxes, pass-the-iPad, 2–3 players.
// Reference implementation for the game-file pattern: setup -> play -> game over -> play again.
TD.register({
  id: 'dots',
  title: 'Dots and Boxes',
  icon: '🔲',
  kind: 'board',
  players: '2–3',
  time: '10 min',
  blurb: 'Take turns drawing lines. Close a box to claim it and go again.',
  skills: ['strategy', 'logic'],
  coach: [
    'Count the boxes with two sides. Which lines are still safe to draw?',
    'Is there a line you can draw that does not give a box away?',
    'If you take this box, will you have to open a chain afterwards?',
    'How many safe moves are left? Who will run out first?',
  ],
  debrief: [
    'When did the first box get given away? Who had to do it, and why?',
    'Did anyone take boxes and then have to open a long chain?',
    'How many safe moves were there near the end? Could you have counted them?',
  ],
  rules: `
    <h3>What you need</h3>
    <p>Just this screen. 2 or 3 players.</p>
    <h3>Goal</h3>
    <p>Own more boxes than anyone else when the board is full.</p>
    <h3>Setting up</h3>
    <p>Type your names, pick a board size and tap Start. Small is quick; Large takes about 10 minutes.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap the gap between two dots that sit next to each other. A line appears in your colour.</li>
      <li>If your line was the <b>fourth side</b> of a box, the box is yours. It fills with your colour and you <b>go again</b>.</li>
      <li>If your line didn't finish a box, pass the iPad to the next player.</li>
    </ol>
    <h3>How to win</h3>
    <p>When every line is drawn, the player with the most boxes wins.</p>
    <h3>Example</h3>
    <p>This box already has three sides. Orange draws the fourth side, so the box turns orange and Orange takes another turn.</p>
    <svg class="rd-dots" viewBox="0 0 240 130" width="240" role="img" aria-label="Example: drawing the fourth side of a box claims it">
      <g stroke="#e6dfd2" stroke-width="6" stroke-linecap="round">
        <line x1="20" y1="20" x2="100" y2="20"/><line x1="20" y1="100" x2="100" y2="100"/>
        <line x1="140" y1="20" x2="220" y2="20"/><line x1="140" y1="100" x2="220" y2="100"/>
      </g>
      <g stroke="#2a9d8f" stroke-width="6" stroke-linecap="round">
        <line x1="20" y1="20" x2="100" y2="20"/><line x1="20" y1="20" x2="20" y2="100"/><line x1="20" y1="100" x2="100" y2="100"/>
        <line x1="140" y1="20" x2="220" y2="20"/><line x1="140" y1="20" x2="140" y2="100"/><line x1="140" y1="100" x2="220" y2="100"/>
      </g>
      <line x1="100" y1="20" x2="100" y2="100" stroke="#e4572e" stroke-width="6" stroke-dasharray="6 8" stroke-linecap="round"/>
      <rect x="146" y="26" width="68" height="68" rx="8" fill="#e4572e" fill-opacity=".35"/>
      <line x1="220" y1="20" x2="220" y2="100" stroke="#e4572e" stroke-width="8" stroke-linecap="round"/>
      <g fill="#23303a"><circle cx="20" cy="20" r="6"/><circle cx="100" cy="20" r="6"/><circle cx="20" cy="100" r="6"/><circle cx="100" cy="100" r="6"/>
      <circle cx="140" cy="20" r="6"/><circle cx="220" cy="20" r="6"/><circle cx="140" cy="100" r="6"/><circle cx="220" cy="100" r="6"/></g>
      <text x="120" y="66" text-anchor="middle" font-size="22" fill="#23303a">→</text>
      <text x="60" y="124" text-anchor="middle" font-size="12" fill="#66707a">3 sides drawn</text>
      <text x="180" y="124" text-anchor="middle" font-size="12" fill="#66707a">Orange draws the 4th</text>
    </svg>
    <h3>Tips</h3>
    <ul>
      <li>Don't draw the <b>third</b> side of a box. That gives the box to the next player.</li>
      <li>Near the end, every move gives away boxes. Try to give away the <b>smallest</b> group.</li>
      <li>When you take a box and go again, look for a chain: one box often leads to the next.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>Start on the small board. The adult can say "careful" when the child is about to draw a third side.</p>
    <h3>Make it yours</h3>
    <p>Try a rule change: a box in the middle is worth 2 points, or you must go again only if you close two boxes at once. Is it better?</p>
    <h3>Fun fact</h3>
    <p>A French mathematician, Édouard Lucas, wrote about this game in 1889. Mathematicians still study the "chains" at the end of the game.</p>`,

  mount(root) {
    const { h } = TD;
    let size = TD.store.get('dots:size', 4);
    const sizes = h('div', { class: 'seg' });
    const drawSizes = () => {
      TD.clear(sizes);
      [[3, 'Small 3×3'], [4, 'Medium 4×4'], [5, 'Large 5×5'], [6, 'Huge 6×6']].forEach(([n, label]) =>
        sizes.appendChild(h('button', { class: 'seg-btn' + (n === size ? ' on' : ''), onclick: () => { size = n; TD.store.set('dots:size', n); drawSizes(); } }, label)));
    };
    drawSizes();
    const extra = h('div', null, h('h3', null, 'Board size'), sizes);

    const setup = () => {
      TD.clear(root);
      TD.playerSetup(root, { id: 'dots', min: 2, max: 3, extra }, play);
    };

    function play(players) {
      TD.clear(root);
      const N = size; // boxes per side
      const H = Array.from({ length: N + 1 }, () => Array(N).fill(-1)); // horizontal lines [row][col], value = player
      const V = Array.from({ length: N }, () => Array(N + 1).fill(-1)); // vertical lines [row][col]
      const B = Array.from({ length: N }, () => Array(N).fill(-1));     // box owner
      const scores = players.map(() => 0);
      let turn = 0, linesLeft = 2 * N * (N + 1), last = null;

      const banner = TD.turnBanner();
      const bar = TD.scorebar(players);
      const S = 100, PAD = 30, W = N * S + PAD * 2;
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
      svg.setAttribute('class', 'board-svg');
      const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

      const defs = el('defs', {});
      defs.innerHTML = '<linearGradient id="dots-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#f7f0e1"/></linearGradient>' +
        '<filter id="dots-shadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#23303a" flood-opacity=".18"/></filter>';
      svg.appendChild(defs);
      svg.appendChild(el('rect', { x: 4, y: 4, width: W - 8, height: W - 8, rx: 22, fill: 'url(#dots-paper)', stroke: '#e4dccd', 'stroke-width': 2, filter: 'url(#dots-shadow)' }));
      const boxEls = [], lineEls = { h: [], v: [] };
      for (let r = 0; r < N; r++) { boxEls[r] = []; for (let c = 0; c < N; c++) {
        const b = el('rect', { x: PAD + c * S + 6, y: PAD + r * S + 6, width: S - 12, height: S - 12, rx: 10, fill: 'transparent' });
        svg.appendChild(b); boxEls[r][c] = b;
      } }
      const mkLine = (kind, r, c, x1, y1, x2, y2) => {
        const vis = el('line', { x1, y1, x2, y2, stroke: '#e6dfd2', 'stroke-width': 8, 'stroke-linecap': 'round' });
        const hit = el('line', { x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 44, 'stroke-linecap': 'butt', style: 'cursor:pointer' });
        hit.addEventListener('click', () => move(kind, r, c));
        svg.appendChild(vis); svg.appendChild(hit);
        (lineEls[kind][r] = lineEls[kind][r] || [])[c] = vis;
      };
      for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++)
        mkLine('h', r, c, PAD + c * S + 10, PAD + r * S, PAD + (c + 1) * S - 10, PAD + r * S);
      for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++)
        mkLine('v', r, c, PAD + c * S, PAD + r * S + 10, PAD + c * S, PAD + (r + 1) * S - 10);
      for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++)
        svg.appendChild(el('circle', { cx: PAD + c * S, cy: PAD + r * S, r: 9, fill: '#23303a', 'pointer-events': 'none' }));

      const sides = (r, c) => (H[r][c] >= 0) + (H[r + 1][c] >= 0) + (V[r][c] >= 0) + (V[r][c + 1] >= 0);

      function move(kind, r, c) {
        const arr = kind === 'h' ? H : V;
        if (arr[r][c] >= 0 || linesLeft === 0) return;
        arr[r][c] = turn; linesLeft--;
        const ln = lineEls[kind][r][c];
        ln.setAttribute('stroke', players[turn].color);
        if (last) last.setAttribute('stroke-width', 8);
        ln.setAttribute('stroke-width', 11); last = ln;
        const touched = kind === 'h' ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]];
        let made = 0;
        for (const [br, bc] of touched) {
          if (br < 0 || bc < 0 || br >= N || bc >= N || B[br][bc] >= 0) continue;
          if (sides(br, bc) === 4) {
            B[br][bc] = turn; made++; scores[turn]++;
            boxEls[br][bc].setAttribute('fill', players[turn].color);
            boxEls[br][bc].setAttribute('fill-opacity', '0.35');
            const t = el('text', { x: PAD + bc * S + S / 2, y: PAD + br * S + S / 2 + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: players[turn].color, 'pointer-events': 'none' });
            t.textContent = players[turn].name.slice(0, 1).toUpperCase();
            svg.insertBefore(t, boxEls[br][bc].nextSibling);
          }
        }
        TD.beep(made ? 'good' : 'tick');
        if (!made) turn = (turn + 1) % players.length;
        paint();
      }

      function paint() {
        bar.update(scores, linesLeft ? turn : -1);
        if (linesLeft) { banner.set(players[turn]); return; }
        const best = Math.max(...scores);
        const winners = players.filter((_, i) => scores[i] === best);
        const msg = winners.length > 1 ? 'A tie: ' + winners.map((p) => p.name).join(' and ') : winners[0].name + ' wins';
        banner.set(winners.length > 1 ? null : winners[0], msg + '!');
        TD.gameOver({ title: msg + '!', sub: best + ' boxes', color: winners[0].color });
        over.classList.remove('hidden');
      }

      const over = h('div', { class: 'game-over hidden mt' },
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => play(players.slice(1).concat(players[0])) }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: setup }, 'Change players')));

      root.appendChild(bar);
      root.appendChild(banner);
      root.appendChild(h('div', { class: 'board-wrap' }, svg));
      root.appendChild(over);
      paint();
    }

    setup();
  },
});
