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
    'Someone gave you a chain of boxes. Do you have to take every one? What if you left the last two?',
    'Which chains and loops are on the board? Count the boxes in each one.',
  ],
  debrief: [
    'When did the first box get given away? Who had to do it, and why?',
    'Did anyone take boxes and then have to open a long chain?',
    'How many safe moves were there near the end? Could you have counted them?',
    'Did anyone leave boxes on purpose? What happened next?',
  ],
  rules: `
    <h3>Goal</h3>
    <p class="goal">Own the most boxes when every line is drawn.</p>
    <h3>Setting up</h3>
    <p>2 or 3 players share this iPad. Pick a board size. Small is quick. Large takes about 10 minutes.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap the gap between two dots that sit next to each other.</li>
      <li>A line appears in your colour.</li>
      <li>Did your line close a box on all four sides? The box is yours. Take another turn.</li>
      <li>No box? Pass the iPad to the next player.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">When every line is drawn, the most boxes wins.</p>
    <h3>Picture</h3>
    <p>This box has three sides. Orange draws the fourth side. The box turns orange, and Orange goes again.</p>
    <svg class="rd-dots" viewBox="-12 0 264 130" width="264" role="img" aria-label="Example: drawing the fourth side of a box claims it">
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
    <hr>
    <h3>Tips</h3>
    <ul>
      <li>Don't draw the <b>third</b> side of a box. The next player will take it.</li>
      <li>Near the end, every line gives boxes away. Give away the <b>smallest</b> group.</li>
      <li>When you take a box, look for the next one. Boxes often come in chains.</li>
      <li>Try this later: someone gives you a long chain. Must you take every box? Leave the last two and see what happens.</li>
    </ul>
    <h3>The Warn button</h3>
    <p>Each player can turn <b>⚠️ Warn</b> on or off. When it is on, a line that gives a box away turns dashed, and the box it would give away shows a 3. Tap it again to draw it anyway. It stops warning when no safe lines are left. It starts on for Shakti.</p>
    <h3>Playing an adult vs a child</h3>
    <p>Start on the small board. Turn Warn on for the child and off for the adult. When no safe lines are left, the adult asks: "Which group is smallest?"</p>
    <h3>Make it yours</h3>
    <p>Change one rule. A middle box is worth 2 points. Or you only go again if you close two boxes. Is it better?</p>
    <h3>Fun fact</h3>
    <p>Édouard Lucas, a French mathematician, wrote about this game in 1889. Mathematicians still study the chains at the end.</p>
    <h3>Sitting and first game</h3>
    <p><b>Face to face</b> (2 players, on the setup screen): lay the iPad flat between you. The top player's score, banner and Warn button are turned to face them. Play again keeps your seats and lets the other player start. First game? Tick <b>👋 Show me how</b> for a guided turn.</p>
    <h3>Take back and saving</h3>
    <p>Tap <b>↶ Take back</b> twice to take back the last line. If you close the app, tap Continue next time.</p>`,

  mount(root) {
    const { h } = TD;
    const SAVE = 'dots:game';
    let size = TD.store.get('dots:size', 4);
    const timers = [];
    if (!document.getElementById('css-dots')) {
      document.head.appendChild(h('style', { id: 'css-dots' }, `
.game-dots .dots-status { text-align: center; font-weight: 700; color: var(--muted); min-height: 2.6em; display: flex; align-items: center; justify-content: center; line-height: 1.3; margin: -4px 0 6px; }
.game-dots .dots-ctrl { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 12px; }
.game-dots .dots-ctrl .btn { min-height: 46px; padding: 8px 16px; }
.game-dots .dots-warn.on { background: #fff4c9; border-color: #d9b14a; box-shadow: 0 3px 0 #d9b14a; }
.game-dots .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; box-shadow: 0 3px 0 #a73a18; }
.game-dots .board-svg { width: min(92vw, calc(100vh - 330px), 720px); }
@supports (height: 100dvh) { .game-dots .board-svg { width: min(92vw, calc(100dvh - 330px), 720px); } }
@media (orientation: landscape) and (min-width: 900px) {
  .game-dots .board-svg { width: min(calc(min(100vw, 980px) - 354px), calc(100vh - 100px), 720px); }
  @supports (height: 100dvh) { .game-dots .board-svg { width: min(calc(min(100vw, 980px) - 354px), calc(100dvh - 100px), 720px); } }
  .game-dots .dots-lay .scorebar { flex-direction: column; }
  .game-dots .dots-status { justify-content: flex-start; text-align: left; min-height: 4em; margin: 2px 0 6px; }
  .game-dots .dots-ctrl { justify-content: flex-start; margin-top: 4px; }
  .game-dots .dots-lay .game-over { text-align: left; }
  .game-dots .dots-lay .game-over .row { justify-content: flex-start; }
}
.game-dots .dots-resume { max-width: 520px; margin: 0 auto 14px; }
/* Face to face: the far player's banner and status sit above the board, turned to face them. */
.game-dots .dots-far { display: none; }
.game-dots .td-lay.face > .dots-far { display: block; transform: rotate(180deg); margin-bottom: 8px; }
.game-dots .dots-far .turn { margin-bottom: 4px; }
.game-dots .dots-frow { display: flex; gap: 16px; align-items: center; justify-content: center; }
.game-dots .dots-fscore { display: flex; gap: 14px; justify-content: center; font-weight: 800; }
.game-dots .dots-far .dots-status { min-height: 0; margin: 0 0 6px; }
.game-dots .dots-fscore span { color: var(--pc); }
.game-dots .dots-fctrl { display: flex; justify-content: center; }
.game-dots .dots-fctrl .btn { min-height: 44px; padding: 6px 14px; }
.game-dots .seg-btn.dim { opacity: .55; }
.game-dots .dots-ctrl .btn.primary { min-height: 52px; }
@media (max-width: 520px) { .game-dots .dots-ctrl { gap: 6px; } .game-dots .dots-ctrl .btn { padding: 8px 10px; font-size: .9rem; } }
.game-dots .dots-gd { display: flex; align-items: center; gap: 10px; font-weight: 700; min-height: 44px; cursor: pointer; margin-top: 10px; }
.game-dots .dots-gd input { width: 24px; height: 24px; accent-color: var(--leaf); flex: none; }
@media not all and (orientation: landscape) and (min-width: 900px) {
  .game-dots .td-lay.face > .dots-far { order: -1; }
  .game-dots .td-lay.face > .td-board { order: 0; }
  .game-dots .td-lay.face > .td-side { order: 1; margin-top: 8px; }
  .game-dots .td-lay.face > .td-bot { order: 2; }
  .game-dots .td-lay.face .board-svg { width: min(92vw, calc(100dvh - 480px), 720px); }
}
@media (max-width: 520px) { .game-dots .td-lay.face .board-svg { width: min(92vw, calc(100dvh - 496px)); } }
/* Landscape, flat between two players at the long edges: the far player's row spans the top edge. */
@media (orientation: landscape) and (min-width: 900px) {
  .game-dots .td-lay.face { grid-template-rows: auto auto 1fr; grid-template-areas: "far far" "board side" "board bot"; }
  .game-dots .td-lay.face > .dots-far { grid-area: far; display: flex; align-items: center; gap: 14px; justify-content: center; margin-bottom: 10px; }
  .game-dots .td-lay.face > .dots-far .turn { margin: 0; flex: none; }
  .game-dots .td-lay.face > .dots-far .dots-frow { order: -1; }
  .game-dots .td-lay.face > .dots-far .dots-status { min-height: 0; margin: 0; max-width: 380px; text-align: left; justify-content: flex-start; }
  .game-dots .td-lay.face .board-svg { width: min(calc(min(100vw, 980px) - 354px), calc(100vh - 170px), 720px); }
  @supports (height: 100dvh) { .game-dots .td-lay.face .board-svg { width: min(calc(min(100vw, 980px) - 354px), calc(100dvh - 170px), 720px); } }
}`));
    }
    const sizes = h('div', { class: 'seg' });
    const drawSizes = () => {
      TD.clear(sizes);
      [[3, 'Small 3×3'], [4, 'Medium 4×4'], [5, 'Large 5×5'], [6, 'Huge 6×6']].forEach(([n, label]) =>
        sizes.appendChild(h('button', { class: 'seg-btn' + (n === size ? ' on' : ''), onclick: () => { size = n; TD.store.set('dots:size', n); drawSizes(); } }, label)));
    };
    drawSizes();
    let face = TD.store.get('dots:face', true), guideAsk = false, guideCard = null;
    // Fresh install: 2 players face to face, the way two people sit at a train table.
    if (TD.store.get('count:dots', null) == null) TD.store.set('count:dots', 2);
    const faceSeg = h('div', { class: 'seg' });
    const faceNote = h('p', { class: 'small muted' });
    // Face to face needs exactly 2 players. With 3 it is greyed out; tapping it switches to 2 players.
    const nPlayers = () => root.querySelectorAll('.setup .name-input').length || 2;
    const drawFace = () => {
      TD.clear(faceSeg);
      const three = nPlayers() > 2;
      [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, l]) => faceSeg.appendChild(h('button', {
        class: 'seg-btn' + ((three ? !v : face === v) ? ' on' : '') + (three && v ? ' dim' : ''), 'aria-disabled': three && v ? 'true' : null,
        onclick: () => {
          face = v; TD.store.set('dots:face', v);
          if (v && three) { const two = [...root.querySelectorAll('.setup > .seg .seg-btn')].find((b) => /^2 /.test(b.textContent)); if (two) two.click(); }
          drawFace();
        },
      }, l + (three && v ? ' (2 players)' : ''))));
      faceNote.textContent = three ? 'Face to face is for 2 players. Tap it to switch to 2 players.'
        : 'Face to face (2 players): lay the iPad flat between you. The second player sits at the top. Their banner, score and Warn button face them.';
    };
    drawFace();
    root.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.setup > .seg')) setTimeout(() => { if (faceSeg.isConnected) drawFace(); }, 0); }, true);
    const gd = h('input', { type: 'checkbox' });
    gd.addEventListener('change', () => { guideAsk = gd.checked; });
    const extra = h('div', null, h('h3', null, 'Board size'), sizes,
      h('h3', { class: 'mt' }, 'How are you sitting?'), faceSeg, faceNote,
      h('label', { class: 'dots-gd' }, gd, h('span', null, '👋 Show me how: start with a guided turn')));
    // Close a running guide or its offer card without marking anything as seen.
    const endGuide = () => { if (guideCard) { guideCard.remove(); guideCard = null; } if (TD.guideCancel) TD.guideCancel(); };

    // The whole game is the list of lines drawn: [kind, r, c]. Everything else is worked out from it,
    // so Undo and Continue can never get out of step.
    function compute(game) {
      const N = game.size, P = game.players.length;
      const H = Array.from({ length: N + 1 }, () => Array(N).fill(-1));
      const V = Array.from({ length: N }, () => Array(N + 1).fill(-1));
      const B = Array.from({ length: N }, () => Array(N).fill(-1));
      const scores = Array(P).fill(0);
      const sides = (r, c) => (H[r][c] >= 0) + (H[r + 1][c] >= 0) + (V[r][c] >= 0) + (V[r][c + 1] >= 0);
      let turn = (game.first || 0) % P, made = 0, chainN = 0;
      for (const [kind, r, c] of game.moves) {
        const arr = kind === 'h' ? H : V;
        if (!arr[r] || arr[r][c] !== -1) throw new Error('bad move');
        arr[r][c] = turn;
        made = 0;
        const touched = kind === 'h' ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]];
        for (const [br, bc] of touched) {
          if (br < 0 || bc < 0 || br >= N || bc >= N || B[br][bc] >= 0) continue;
          if (sides(br, bc) === 4) { B[br][bc] = turn; scores[turn]++; made++; }
        }
        if (!made) { turn = (turn + 1) % P; chainN = 0; } else chainN += made;
      }
      const left = 2 * N * (N + 1) - game.moves.length;
      return { N, H, V, B, scores, turn, made, chainN, left, over: left === 0 };
    }
    const loadSaved = () => {
      const s = TD.store.get(SAVE, null);
      if (!s || !Array.isArray(s.players) || !Array.isArray(s.moves) || !s.moves.length || ![3, 4, 5, 6].includes(s.size)) return null;
      try { if (compute(s).over) return null; } catch (e) { return null; }
      return s;
    };

    const setup = () => {
      endGuide();
      TD.clear(root);
      const saved = loadSaved();
      if (saved) {
        root.appendChild(h('div', { class: 'card dots-resume center' },
          h('h3', null, 'A game is still going'),
          h('p', { class: 'muted' }, (() => {
            const c = compute(saved);
            return saved.players.map((p, i) => p.name + ' ' + c.scores[i]).join(' · ') + ' boxes. ' + saved.players[c.turn].name + "'s turn. " +
              saved.moves.length + ' of ' + (2 * c.N * (c.N + 1)) + ' lines drawn on the ' + saved.size + '×' + saved.size + ' board.';
          })()),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary', onclick: () => play(saved) }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
      }
      gd.checked = guideAsk;
      TD.playerSetup(root, { id: 'dots', min: 2, max: 3, extra }, (ps) => { TD.store.del(SAVE); play({ players: ps, size, moves: [], first: 0, face: ps.length === 2 && face }, true); });
    };

    function play(game, isNew) {
      endGuide();
      TD.clear(root);
      window.scrollTo(0, 0);
      if (TD.fx && TD.fx.busy && TD.fx.busy()) TD.fx.skip(); // no sparks from the last game on the new board
      const players = game.players, N = game.size, first = (game.first || 0) % players.length;
      const sitFace = players.length === 2 && !!game.face;
      const moves = game.moves.slice();
      const gameObj = () => ({ players, size: N, moves, first, face: sitFace });
      // Box letters: the first letter, or two when two names share it (Appa, Amma -> Ap, Am).
      const tags = players.map((p) => {
        const one = p.name.slice(0, 1).toUpperCase();
        return players.some((q) => q !== p && q.name.slice(0, 1).toUpperCase() === one) ? one + p.name.slice(1, 2).toLowerCase() : one;
      });
      let st = compute(gameObj()), celebrated = st.over, msg = '';
      let pending = null; // a line that would give a box away, waiting for a second tap ("Warn me")
      // "Warn me" is a per-player choice, remembered by name. It starts on for Shakti.
      const warnOn = (p) => { const w = TD.store.get('dots:warn', {}); return p.name in w ? !!w[p.name] : p.name.trim().toLowerCase() === 'shakti'; };
      const setWarn = (p, on) => { const w = TD.store.get('dots:warn', {}); w[p.name] = on; TD.store.set('dots:warn', w); };
      // How many sides each box next to a line would have after drawing it.
      const sidesNow = (r, c) => (st.H[r][c] >= 0) + (st.H[r + 1][c] >= 0) + (st.V[r][c] >= 0) + (st.V[r][c + 1] >= 0);
      const touched = (kind, r, c) => (kind === 'h' ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]])
        .filter(([br, bc]) => br >= 0 && bc >= 0 && br < N && bc < N);
      const closes = (kind, r, c) => touched(kind, r, c).some(([br, bc]) => sidesNow(br, bc) === 3);
      const gives = (kind, r, c) => !closes(kind, r, c) && touched(kind, r, c).some(([br, bc]) => sidesNow(br, bc) === 2);
      const freeLines = () => {
        const out = [];
        st.H.forEach((row, r) => row.forEach((w, c) => { if (w < 0) out.push(['h', r, c]); }));
        st.V.forEach((row, r) => row.forEach((w, c) => { if (w < 0) out.push(['v', r, c]); }));
        return out;
      };
      // A safe line gives nothing away: it makes no third side (or it closes a box, which is yours).
      const safeLeft = () => freeLines().some(([k, r, c]) => !gives(k, r, c));

      const banner = TD.turnBanner();
      const bar = TD.scorebar(players);
      const status = h('div', { class: 'dots-status', 'aria-live': 'polite' });
      const ctrl = h('div', { class: 'dots-ctrl' });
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
      const boxEls = [], boxText = [], lineEls = { h: [], v: [] }, hitEls = { h: [], v: [] };
      for (let r = 0; r < N; r++) { boxEls[r] = []; boxText[r] = []; for (let c = 0; c < N; c++) {
        const b = el('rect', { x: PAD + c * S + 6, y: PAD + r * S + 6, width: S - 12, height: S - 12, rx: 10, fill: 'transparent' });
        const t = el('text', { x: PAD + c * S + S / 2, y: PAD + r * S + S / 2 + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, 'pointer-events': 'none' });
        // The letter sits in its own group, so turning it for the far player never fights the landing motion.
        const tg = el('g', {}); tg.appendChild(t);
        svg.appendChild(b); svg.appendChild(tg); boxEls[r][c] = b; boxText[r][c] = t;
      } }
      const halo = el('line', { stroke: 'none', 'stroke-width': 24, 'stroke-linecap': 'round', 'stroke-opacity': 0.28, 'pointer-events': 'none', class: 'dots-halo' });
      svg.appendChild(halo);
      const mkLine = (kind, r, c, x1, y1, x2, y2) => {
        const vis = el('line', { x1, y1, x2, y2, stroke: '#e6dfd2', 'stroke-width': 8, 'stroke-linecap': 'round', 'pointer-events': 'none' });
        const hit = el('line', { x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 44, 'stroke-linecap': 'butt', style: 'cursor:pointer', class: 'dots-hit', 'data-k': kind + r + '-' + c });
        hit.addEventListener('click', () => move(kind, r, c));
        svg.appendChild(vis); svg.appendChild(hit);
        (lineEls[kind][r] = lineEls[kind][r] || [])[c] = vis;
        (hitEls[kind][r] = hitEls[kind][r] || [])[c] = hit;
      };
      for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++)
        mkLine('h', r, c, PAD + c * S + 10, PAD + r * S, PAD + (c + 1) * S - 10, PAD + r * S);
      for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++)
        mkLine('v', r, c, PAD + c * S, PAD + r * S + 10, PAD + c * S, PAD + (r + 1) * S - 10);
      for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++)
        svg.appendChild(el('circle', { cx: PAD + c * S, cy: PAD + r * S, r: 9, fill: '#23303a', 'pointer-events': 'none' }));

      let armed = null, armT = 0;
      const disarm = () => { armed = null; clearTimeout(armT); paintCtrl(); };
      const arm = (k) => { armed = k; clearTimeout(armT); armT = setTimeout(disarm, 3500); timers.push(armT); paintCtrl(); };
      const warnBtn = (p) => {
        const on = warnOn(p);
        return h('button', {
          class: 'btn ghost dots-warn' + (on ? ' on' : ''), title: 'Warn ' + p.name + ' before a line gives a box away',
          onclick: () => { setWarn(p, !on); pending = null; TD.beep('tick'); paint(); },
        }, '⚠️ Warn ' + (sitFace ? 'me' : p.name) + ': ' + (on ? 'on' : 'off')); // face to face: each Warn faces its owner
      };
      function paintCtrl() {
        TD.clear(ctrl);
        // At the end, Play again takes the place of the play buttons in the same row, so it is on screen.
        if (st.over) {
          const next = players[(first + 1) % players.length];
          ctrl.appendChild(h('button', { class: 'btn primary', onclick: () => play({ players, size: N, moves: [], first: (first + 1) % players.length, face: sitFace }) }, 'Play again (' + next.name + ' first)'));
          ctrl.appendChild(h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players'));
        }
        ctrl.appendChild(h('button', {
          class: 'btn ghost' + (armed === 'undo' ? ' armed' : ''), disabled: !moves.length,
          onclick: () => (armed === 'undo' ? (disarm(), undo()) : arm('undo')),
        }, armed === 'undo' ? 'Tap again to take back' : '↶ Take back'));
        // Face to face: each player's own Warn sits on their own edge. Otherwise it belongs to whoever's turn it is.
        if (!st.over) ctrl.appendChild(warnBtn(sitFace ? players[0] : players[st.turn]));
        if (sitFace) { TD.clear(farCtrl); if (!st.over) farCtrl.appendChild(warnBtn(players[1])); }
        if (!st.over) ctrl.appendChild(h('button', {
          class: 'btn ghost' + (armed === 'new' ? ' armed' : ''),
          onclick: () => (armed === 'new' ? (disarm(), TD.store.del(SAVE), setup()) : arm('new')),
        }, armed === 'new' ? 'Tap again: new game' : 'New game'));
      }

      // ----- motion: a new line grows from one dot to the other, a closed box pops in, a win lights the boxes -----
      // Every effect is finished (finishFx) before the next tap, Take back or repaint acts on the board.
      let growTw = null, fxGen = 0, endT = 0;
      const finishFx = () => {
        if (growTw) { const t = growTw; growTw = null; t.progress(1); }
        if (TD.fx && TD.fx.busy()) TD.fx.skip();
      };
      const moving = () => !!(TD.fx && !TD.fx.still() && window.gsap);
      function grow(ln) {
        if (!moving()) return Promise.resolve();
        const x1 = +ln.getAttribute('x1'), y1 = +ln.getAttribute('y1'), x2 = +ln.getAttribute('x2'), y2 = +ln.getAttribute('y2');
        return new Promise((res) => {
          growTw = window.gsap.fromTo(ln, { attr: { x2: x1, y2: y1 } }, { attr: { x2, y2 }, duration: 0.26, ease: 'power2.out',
            onComplete: () => { growTw = null; ln.setAttribute('x2', x2); ln.setAttribute('y2', y2); res(); },
            onInterrupt: () => { growTw = null; ln.setAttribute('x2', x2); ln.setAttribute('y2', y2); res(); } });
        });
      }
      const sound = (n) => { if (TD.sound) TD.sound(n); };

      function move(kind, r, c) {
        if (st.over) return;
        finishFx();
        const arr = kind === 'h' ? st.H : st.V;
        if (arr[r][c] >= 0) {
          msg = 'That line is already drawn. Tap an empty gap between two dots.'; paint();
          if (TD.fx) TD.fx.shake(lineEls[kind][r][c], { sound: 'nope' });
          return;
        }
        if (armed) disarm();
        const same = pending && pending[0] === kind && pending[1] === r && pending[2] === c;
        pending = null;
        if (!same && warnOn(players[st.turn]) && gives(kind, r, c) && safeLeft()) {
          pending = [kind, r, c];
          msg = 'That line makes a 3rd side (the box marked 3). Tap it again to draw it, or pick another line.';
          sound('nope');
          paint();
          return;
        }
        moves.push([kind, r, c]);
        st = compute(gameObj());
        sound('place');
        save();
        paint(true);
      }
      function undo() {
        if (!moves.length) return;
        finishFx();
        clearTimeout(endT);
        moves.pop();
        pending = null;
        st = compute(gameObj());
        msg = 'Took back the last line. ' + players[st.turn].name + ', tap a gap to draw a line.';
        sound('tap');
        save();
        paint();
      }
      function save() { if (st.over) TD.store.del(SAVE); else TD.store.set(SAVE, gameObj()); }

      // animate: true only right after a line is drawn, so Undo, Warn and resume don't replay the motion.
      const shown = [];
      function paint(animate) {
        const gen = ++fxGen;
        if (TD.fx) TD.fx.unglow(svg);
        const lastMove = moves[moves.length - 1];
        const fresh = []; // boxes closed by this line, shown after the line has grown
        for (const kind of ['h', 'v']) {
          const arr = kind === 'h' ? st.H : st.V;
          arr.forEach((row, r) => row.forEach((who, c) => {
            const ln = lineEls[kind][r][c];
            const isLast = lastMove && lastMove[0] === kind && lastMove[1] === r && lastMove[2] === c;
            const isPending = pending && pending[0] === kind && pending[1] === r && pending[2] === c;
            ln.setAttribute('stroke', who >= 0 ? players[who].color : isPending ? players[st.turn].color : '#e6dfd2');
            ln.setAttribute('stroke-width', isLast ? 12 : 8);
            if (isPending) ln.setAttribute('stroke-dasharray', '10 10'); else ln.removeAttribute('stroke-dasharray');
            if (who >= 0) hitEls[kind][r][c].dataset.done = '1'; else delete hitEls[kind][r][c].dataset.done;
          }));
        }
        // The newest line keeps a soft halo in its player's colour until the next line, so "what did you just draw?"
        // has an answer after a pass.
        if (lastMove) {
          const ln = lineEls[lastMove[0]][lastMove[1]][lastMove[2]];
          ['x1', 'y1', 'x2', 'y2'].forEach((a) => halo.setAttribute(a, ln.getAttribute(a)));
          const who = (lastMove[0] === 'h' ? st.H : st.V)[lastMove[1]][lastMove[2]];
          halo.setAttribute('stroke', who >= 0 ? players[who].color : 'none');
          halo.style.display = '';
          if (animate && moving()) { halo.style.opacity = '0'; } else halo.style.opacity = '';
        } else halo.style.display = 'none';
        // While a warned line waits, the box(es) it would give a 3rd side get a pale fill and a "3".
        const warnBox = new Set(pending ? touched(pending[0], pending[1], pending[2]).filter(([br, bc]) => st.B[br][bc] < 0 && sidesNow(br, bc) === 2).map(([br, bc]) => br * N + bc) : []);
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const o = st.B[r][c], wb = warnBox.has(r * N + c);
          if (animate && o >= 0 && !shown[r * N + c]) fresh.push([r, c]);
          shown[r * N + c] = o >= 0;
          const bx = boxEls[r][c], tx = boxText[r][c];
          bx.style.opacity = ''; tx.style.opacity = '';
          bx.setAttribute('fill', o >= 0 ? players[o].color : wb ? '#f2c94c' : 'transparent');
          bx.setAttribute('fill-opacity', o >= 0 ? '0.35' : wb ? '0.45' : '0');
          tx.textContent = o >= 0 ? tags[o] : wb ? '3' : '';
          tx.setAttribute('font-size', o >= 0 ? (tags[o].length > 1 ? 30 : 34) : 30);
          tx.setAttribute('fill', o >= 0 ? players[o].color : wb ? '#8a6100' : 'none');
          // Face to face: the far player's letters (and a "3" shown on their turn) read upright for them.
          const flip = sitFace && (o >= 0 ? o === 1 : wb && st.turn === 1);
          const cx = PAD + c * S + S / 2, cy = PAD + r * S + S / 2 + 12;
          if (flip) tx.parentNode.setAttribute('transform', `rotate(180 ${cx} ${cy - 12})`); else tx.parentNode.removeAttribute('transform');
        }
        // the new line grows, then each box it closed pops in, in the player's colour
        let shown_ = Promise.resolve();
        if (animate && lastMove && moving()) {
          const ln = lineEls[lastMove[0]][lastMove[1]][lastMove[2]];
          fresh.forEach(([r, c]) => { boxEls[r][c].style.opacity = '0'; boxText[r][c].style.opacity = '0'; });
          shown_ = grow(ln).then(() => {
            if (gen !== fxGen) return null;
            halo.style.opacity = '';
            if (!fresh.length) return null;
            sound('pop');
            return Promise.all(fresh.flatMap(([r, c]) => {
              boxEls[r][c].style.opacity = ''; boxText[r][c].style.opacity = '';
              return [TD.fx.land(boxEls[r][c]), TD.fx.land(boxText[r][c])];
            }));
          });
        } else if (animate && fresh.length) sound('pop');
        bar.update(st.scores, st.over ? -1 : st.turn);
        let text = msg; msg = '';
        if (!st.over) {
          banner.set(players[st.turn]);
          if (!text) text = st.made && st.chainN >= 3 ? players[st.turn].name + "'s chain: " + st.chainN + ' boxes so far. Go again: tap another gap.'
            : st.made ? players[st.turn].name + ' closed ' + (st.made > 1 ? 'two boxes' : 'a box') + '. Go again: tap another gap.'
            : !moves.length ? 'Tap the gap between two dots to draw a line.'
            : !safeLeft() ? 'No safe lines left. Every line gives boxes away. Which group is smallest? Draw a line there.'
            : 'Tap the gap between two dots to draw a line. ' + st.left + ' lines left.';
          celebrated = false;
        } else {
          const best = Math.max(...st.scores);
          const winners = players.filter((_, i) => st.scores[i] === best);
          const title = winners.length > 1 ? 'A tie: ' + winners.map((p) => p.name).join(' and ') : winners[0].name + ' wins';
          banner.set(winners.length > 1 ? null : winners[0], title + '!');
          text = 'Every line is drawn. ' + players.map((p, i) => p.name + ' ' + st.scores[i]).join(', ') + '.';
          if (!celebrated) {
            const tally = players.map((p, i) => p.name + ' ' + st.scores[i]).join(', ');
            const sub = winners.length > 1 ? 'Every line is drawn. ' + best + ' boxes each. ' + tally + '.'
              : 'Every line is drawn. ' + winners[0].name + ' has the most boxes: ' + tally + '.';
            // the board first: the winner's boxes light up one after another, then the card
            const win1 = winners.length === 1 ? winners[0] : null, wi = win1 ? players.indexOf(win1) : -1;
            const k = moves.length;
            shown_.then(() => {
              if (gen !== fxGen || !TD.fx) return;
              const mine = [];
              if (wi >= 0) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (st.B[r][c] === wi) mine.push(boxEls[r][c]);
              if (mine.length) TD.fx.glowLine(mine, win1.color, { gap: Math.min(0.14, 0.5 / mine.length), sound: 'chime' });
              if (win1) TD.fx.burst(svg, win1.color, { n: 12, spread: 70 });
            });
            clearTimeout(endT);
            endT = setTimeout(() => {
              if (!st.over || moves.length !== k || !svg.isConnected) return;
              TD.gameOver({ title: title + '!', sub, color: winners[0].color, winner: win1, players });
            }, moving() ? 1200 : 350);
            timers.push(endT);
          }
          celebrated = true;
        }
        status.textContent = text;
        if (sitFace) {
          farBanner.textContent = banner.textContent; farBanner.style.cssText = banner.style.cssText; farStatus.textContent = text;
          TD.clear(farScore);
          [1, 0].forEach((i) => farScore.appendChild(h('span', { style: '--pc:' + players[i].color }, players[i].name + ' ' + st.scores[i])));
        }
        paintCtrl();
      }

      // Stacked on a phone and in portrait; beside the board on a landscape iPad (style.css .td-lay).
      // face to face: the far player's score, banner, status and own Warn button, turned to face them.
      // Seats stay with the person: Play again changes who goes first, not who sits where.
      const farBanner = TD.turnBanner(), farStatus = h('div', { class: 'dots-status' });
      const farScore = h('div', { class: 'dots-fscore' }), farCtrl = h('div', { class: 'dots-fctrl' });
      root.appendChild(h('div', { class: 'td-lay dots-lay' + (sitFace ? ' face' : '') },
        sitFace ? h('div', { class: 'dots-far' }, farBanner, farStatus, h('div', { class: 'dots-frow' }, farScore, farCtrl)) : null,
        h('div', { class: 'td-side' }, bar, banner, status),
        h('div', { class: 'board-wrap td-board' }, svg),
        h('div', { class: 'td-bot' }, ctrl)));
      save();
      paint();
      // Guided first turn: draw one line, then the box rule and the goal.
      if (isNew && !moves.length) {
        const k = 'h' + Math.floor(N / 2) + '-' + Math.floor((N - 1) / 2);
        const steps = () => [
          { target: () => root.querySelector('.dots-hit[data-k="' + k + '"]'), text: players[first].name + ' goes first. Tap the glowing gap to draw a line between two dots.' },
          { target: () => svg, next: true, text: 'Draw the 4th side of a box and the box is yours. Then you go again.' },
          { target: () => svg, next: true, text: 'Careful with a 3rd side: the next player can close that box. Most boxes wins. Your go, ' + players[(first + 1) % players.length].name + '.' },
        ];
        if (guideAsk) { guideAsk = false; setTimeout(() => TD.guide(steps(), { id: 'dots' }), 300); }
        else guideCard = TD.offerGuide('dots', () => { guideCard = null; TD.guide(steps(), { id: 'dots' }); }) || null;
        // Face to face: the card sits over the board's centre, not over the far player's banner.
        if (guideCard && sitFace) requestAnimationFrame(() => {
          if (!guideCard || !guideCard.isConnected) return;
          const r = svg.getBoundingClientRect();
          guideCard.style.top = Math.max(70, Math.round(r.top + r.height / 2 - guideCard.offsetHeight / 2)) + 'px';
        });
      }
    }

    setup();
    return () => { timers.forEach(clearTimeout); endGuide(); };
  },
});
