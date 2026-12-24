// games/reversi.js — Reversi on 8×8, pass-the-iPad, 2 players.
// A move must flip at least one line; flips are animated; automatic pass when a player has no move;
// game over when neither can move. Legal-move dots and optional flip counts as learning aids.
(function () {
  'use strict';
  const ID = 'reversi';
  const SAVE = 'reversi:game';
  const N = 8, EMPTY = 0, BLACK = 1, WHITE = 2;
  const other = (c) => 3 - c;
  const CNAME = { 1: 'black', 2: 'white' };
  const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

  // ---------- engine (pure) ----------
  function flipsFor(b, p, me) {
    if (b[p] !== EMPTY) return [];
    const r0 = (p / N) | 0, c0 = p % N, opp = other(me), out = [];
    for (const [dr, dc] of DIRS) {
      let r = r0 + dr, c = c0 + dc;
      const line = [];
      while (r >= 0 && r < N && c >= 0 && c < N && b[r * N + c] === opp) { line.push(r * N + c); r += dr; c += dc; }
      if (line.length && r >= 0 && r < N && c >= 0 && c < N && b[r * N + c] === me) out.push(...line);
    }
    return out;
  }
  function legalMoves(b, me) {
    const m = new Map();
    for (let p = 0; p < N * N; p++) { const f = flipsFor(b, p, me); if (f.length) m.set(p, f); }
    return m;
  }
  const count = (b, c) => b.reduce((a, v) => a + (v === c), 0);

  // cfg: { corners: 0..4, goal: 'most'|'fewest' }
  function init(cfg) {
    const b = Array(N * N).fill(EMPTY);
    b[27] = WHITE; b[36] = WHITE; b[28] = BLACK; b[35] = BLACK;
    if (cfg.corners >= 1) b[0] = BLACK;
    if (cfg.corners >= 2) b[63] = BLACK;
    if (cfg.corners >= 3) b[7] = BLACK;
    if (cfg.corners >= 4) b[56] = BLACK;
    return { b, turn: BLACK, phase: 'play', last: -1, flipped: [], passed: 0, moveNo: 0, winner: 0, goal: cfg.goal || 'most' };
  }
  // Returns new state, or null if illegal. Handles automatic passing and game end.
  function play(st, p) {
    if (st.phase !== 'play') return null;
    const f = flipsFor(st.b, p, st.turn);
    if (!f.length) return null;
    const b = st.b.slice(), me = st.turn;
    b[p] = me; f.forEach((q) => { b[q] = me; });
    const s = Object.assign({}, st, { b, last: p, flipped: f, passed: 0, moveNo: st.moveNo + 1 });
    if (legalMoves(b, other(me)).size) s.turn = other(me);
    else if (legalMoves(b, me).size) { s.turn = me; s.passed = other(me); }
    else {
      s.phase = 'over';
      const nb = count(b, BLACK), nw = count(b, WHITE);
      const blackWins = s.goal === 'fewest' ? nb < nw : nb > nw;
      s.winner = nb === nw ? 0 : blackWins ? BLACK : WHITE;
    }
    return s;
  }
  function replay(cfg, moves) {
    let st = init(cfg);
    for (const m of moves) { const s = play(st, m); if (!s) throw new Error('bad move ' + m); st = s; }
    return st;
  }
  const engine = { init, play, replay, legalMoves, flipsFor, count, N, BLACK, WHITE };

  // ---------- rules diagrams ----------
  // rows: '.' empty, 'B'/'W' disc, 'x' red X target, 'd' legal-move dot for black. opts.flip: [[r,c]] marked as just flipped.
  function dia(rows, caption, opts) {
    opts = opts || {};
    const R = rows.length, C = rows[0].length, S = 44, M = 10, Wd = C * S + 2 * M, Hd = R * S + 2 * M;
    let out = `<figure class="rd-reversi"><svg viewBox="0 0 ${Wd} ${Hd}" width="${Wd}" height="${Hd}" aria-hidden="true">` +
      `<rect width="${Wd}" height="${Hd}" rx="10" fill="#7a4f2a"/><rect x="${M}" y="${M}" width="${C * S}" height="${R * S}" fill="#2e8b57"/>`;
    for (let i = 0; i <= C; i++) out += `<line x1="${M + i * S}" y1="${M}" x2="${M + i * S}" y2="${M + R * S}" stroke="#1d5e3a" stroke-width="2"/>`;
    for (let i = 0; i <= R; i++) out += `<line x1="${M}" y1="${M + i * S}" x2="${M + C * S}" y2="${M + i * S}" stroke="#1d5e3a" stroke-width="2"/>`;
    const flip = new Set((opts.flip || []).map(([r, c]) => r * 100 + c));
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      const x = M + c * S + S / 2, y = M + r * S + S / 2;
      if (ch === 'B' || ch === 'W') out += `<circle cx="${x + 1.5}" cy="${y + 2.5}" r="17" fill="rgba(0,0,0,.3)"/>` +
        `<circle cx="${x}" cy="${y}" r="17" fill="${ch === 'B' ? '#1c1c1c' : '#f6f6f1'}" stroke="${ch === 'B' ? '#000' : '#999'}" stroke-width="1.5"/>` +
        `<circle cx="${x - 5}" cy="${y - 6}" r="5" fill="#fff" opacity="${ch === 'B' ? 0.22 : 0.8}"/>`;
      if (flip.has(r * 100 + c)) out += `<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#f2b632" stroke-width="3" stroke-dasharray="6 4"/>`;
      if (ch === 'x') out += `<path d="M${x - 10} ${y - 10}L${x + 10} ${y + 10}M${x + 10} ${y - 10}L${x - 10} ${y + 10}" stroke="#ff6b4a" stroke-width="5" stroke-linecap="round"/>`;
      if (ch === 'd') out += `<circle cx="${x}" cy="${y}" r="7" fill="#111" opacity=".55"/>`;
    }));
    return out + `</svg><figcaption>${caption}</figcaption></figure>`;
  }

  // ---------- styles ----------
  const CSS = `
.game-reversi .rv-layout { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-areas: "score" "turn" "board" "status" "ctrl" "over"; gap: 8px; }
.game-reversi .scorebar, .game-reversi .turn { margin-bottom: 0; }
.game-reversi .scorebar { grid-area: score; }
.game-reversi .turn { grid-area: turn; display: flex; align-items: center; justify-content: center; gap: 8px; }
.game-reversi .game-over { grid-area: over; }
.game-reversi .rv-board { grid-area: board; display: flex; justify-content: center; }
.game-reversi .rv-board svg { display: block; width: min(100%, calc(100vh - 340px), 740px); width: min(100%, calc(100dvh - 340px), 740px);
  height: auto; touch-action: manipulation; border-radius: 16px; box-shadow: 0 5px 0 #4a2d14, 0 10px 24px rgba(0,0,0,.18); }
.game-reversi .rv-status { grid-area: status; text-align: center; font-weight: 700; min-height: 1.5em; line-height: 1.35; }
.game-reversi .rv-status.warn { color: #b23a12; }
.game-reversi .rv-ctrl { grid-area: ctrl; display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; align-items: center; }
.game-reversi .rv-ctrl .btn { min-height: 46px; padding: 8px 14px; }
.game-reversi .rv-ctrl .btn.on { background: #e3f1ee; border-color: var(--leaf); color: #145c52; box-shadow: 0 3px 0 var(--leaf); }
.game-reversi .rv-ctrl .ask { font-weight: 800; width: 100%; text-align: center; }
.game-reversi .rv-st { display: inline-block; width: 1.05em; height: 1.05em; border-radius: 50%; flex: none; vertical-align: -0.15em; margin-right: 6px; }
.game-reversi .rv-st.b { background: radial-gradient(circle at 35% 35%, #666, #111 70%); }
.game-reversi .rv-st.w { background: radial-gradient(circle at 35% 35%, #fff, #d6d6d6 75%); box-shadow: inset 0 0 0 1px #999; }
.game-reversi .pscore span { display: flex; align-items: center; }
.game-reversi .pscore b small { font-size: .65rem; color: var(--muted); font-weight: 700; margin-right: 4px; }
.game-reversi .rv-resume { max-width: 520px; margin: 0 auto 14px; }
.game-reversi .rv-opts .seg { margin-bottom: 6px; }
.game-reversi .rv-nope { fill: none; stroke: #c0392b; stroke-width: 6; animation: rv-nope .9s ease-in forwards; }
@keyframes rv-nope { 0%, 60% { opacity: .9; } 100% { opacity: 0; } }
.rd-reversi { margin: 10px 0 14px; display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1 1 200px; }
.rd-reversi svg { width: 100%; max-width: 240px; height: auto; border-radius: 10px; box-shadow: 0 3px 0 #4a2d14; }
.rd-reversi figcaption { font-size: .92rem; color: var(--muted); text-align: center; max-width: 270px; line-height: 1.35; }
.rd-reversi-row { display: flex; gap: 12px; flex-wrap: wrap; }
@media (orientation: landscape) and (min-width: 640px) {
  .game-reversi .rv-layout { grid-template-columns: auto minmax(210px, 1fr); grid-template-rows: auto auto auto auto 1fr;
    grid-template-areas: "board score" "board turn" "board status" "board ctrl" "board over"; align-items: start; column-gap: 16px; }
  .game-reversi .rv-board svg { width: min(calc(100vh - 110px), 700px); width: min(calc(100dvh - 110px), 700px); }
  .game-reversi .scorebar { flex-direction: column; }
  .game-reversi .rv-ctrl { justify-content: flex-start; }
  .game-reversi .rv-status { text-align: left; }
}
.game-reversi .pscore { min-width: 0; }
/* Face to face: the top line is turned to face the player across the table. Fixed height so the board stays put. */
.game-reversi .rv-layout.face { grid-template-areas: "far" "score" "turn" "board" "status" "ctrl" "over"; }
.game-reversi .rv-layout.face .rv-board svg { width: min(100%, calc(100vh - 470px), 740px); width: min(100%, calc(100dvh - 470px), 740px); }
/* The far player's own line: their turn and message on top; their Take back, aids and disc count below. */
.game-reversi .rv-far { grid-area: far; transform: rotate(180deg); height: 112px; overflow: hidden; border-radius: 14px; padding: 6px 10px;
  display: flex; flex-direction: column; align-items: stretch; justify-content: center; gap: 4px; background: #e9eef0; color: #3d4a52; line-height: 1.2; }
.game-reversi .rv-far .rv-farrow { display: flex; gap: 8px; justify-content: center; align-items: center; flex-wrap: nowrap; }
.game-reversi .rv-far .rv-farn { font-weight: 800; white-space: nowrap; display: inline-flex; align-items: center; }
.game-reversi .rv-far .btn.on { background: #e3f1ee; border-color: var(--leaf); color: #145c52; }
.game-reversi .rv-far .rv-fart { flex: none; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; text-align: center; }
.game-reversi .rv-far .btn { flex: none; min-height: 46px; padding: 6px 12px; font-size: .92rem; }
.game-reversi .rv-far .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; box-shadow: 0 3px 0 #a73a18; }
.game-reversi .rv-far b { font-size: 1.05rem; }
.game-reversi .rv-far span { font-size: .9rem; font-weight: 600; }
.game-reversi .rv-far.on { background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; }
.game-reversi .rv-first { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 4px 0 10px; font-weight: 700; }
@media (orientation: landscape) and (min-width: 640px) {
  .game-reversi .rv-layout.face { grid-template-rows: auto auto auto auto auto 1fr;
    grid-template-areas: "board far" "board score" "board turn" "board status" "board ctrl" "board over"; }
  .game-reversi .rv-layout.face .rv-board svg { width: min(calc(100vh - 110px), 700px); width: min(calc(100dvh - 110px), 700px); }
  .game-reversi .rv-far { height: auto; min-height: 66px; overflow: visible; }
}
@media (max-width: 520px) { .game-reversi .rv-far span { font-size: .8rem; } .game-reversi .rv-far .btn { padding: 6px 8px; font-size: .82rem; }
  .game-reversi .rv-far .rv-farrow { gap: 5px; } }
@media (max-width: 520px) { .game-reversi .pscore b small { display: none; } .game-reversi .pscore { padding: 6px 8px; } .game-reversi .rv-board { margin: 0 -10px; } .game-reversi .rv-board svg { width: min(100%, calc(100vh - 330px)); width: min(100%, calc(100dvh - 330px)); } }
`;

  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  TD.register({
    id: ID,
    title: 'Reversi',
    icon: '🌗',
    kind: 'board',
    players: '2',
    time: '15 min',
    blurb: 'Trap the other colour between yours to flip it. Most discs at the end wins.',
    rules: `
    <h3>Goal</h3>
    <p class="goal">Have the most discs in your colour when the board fills up.</p>
    <h3>Setup</h3>
    <p>The app puts two black and two white discs in the middle. The first name plays black and goes first.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Look at the dots. You may only play on a dot.</li>
      <li>Tap a dot to put down a disc.</li>
      <li>Enemy discs trapped in a line between your discs flip to your colour.</li>
      <li>Pass the iPad across the table.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">When nobody can move, the most discs wins. The same number is a tie.</p>
    <div class="rd-reversi-row">
      ${dia(['....', 'BWWx', '....'], 'Black plays on the X. Two white discs are trapped.')}
      ${dia(['....', 'BBBB', '....'], 'Both white discs flip to black.', { flip: [[1, 1], [1, 2]] })}
    </div>
    <p>A line can go across, up and down, or on a slant. One disc can flip lines in several directions.</p>
    <hr>
    ${dia(['.....', '..d..', '.dWB.', '..BWd', '...d.'], 'Dots show where black may play. A square that traps nothing has no dot.')}
    <h3>When you cannot move</h3>
    <p>If you have no dot at all, the app passes for you. The other player goes again.</p>
    <h3>Tips</h3>
    <ul>
      <li>A disc in a corner can never be flipped. Who gets the corners?</li>
      <li>Squares next to an empty corner can be risky. Can the other player take the corner next?</li>
      <li>Having lots of discs early does not always help. Try to leave the other player few moves.</li>
    </ul>
    <h3>Buttons on the screen</h3>
    <ul>
      <li><b>Show moves</b>: the dots. Turn it off for a harder game.</li>
      <li><b>Count flips</b>: each dot shows how many discs it would flip. Is the biggest flip always best?</li>
      <li>Each player sets their own dots and counts. The buttons name the player whose turn it is.</li>
      <li><b>↶ Take back</b>: takes back the last move.</li>
      <li><b>Face to face</b> (a setup choice): lay the iPad flat between you. The line at the top is turned to face the second player. It holds their own Take back, Dots, Count flips and disc count.</li>
      <li><b>New game</b>: ends this game and goes back to the setup.</li>
      <li><b>👀 Show me how</b> on the setup screen plays a guided first turn.</li>
    </ul>
    <h3>Head start</h3>
    <p>Under <b>Head start for</b>, tap the newer player's name. Then pick 1 to 4 corners. That player plays black, goes first and starts with those corners already filled. For a beginner, start with 4. Take one away after each win. Add one back after each loss.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play <b>Fewest discs</b> (a setup choice). Now the fewest discs wins. Does your plan change?</li>
      <li>Make a corner rule, like "a corner disc counts as 3". Count on paper. Is it a better game?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Reversi was invented in England in the 1880s. The board has 60 empty squares at the start. So a game never lasts more than 60 moves.</p>`,
    skills: ['strategy', 'observation'],
    coach: [
      'Can you take a corner? Can the other player take one after your move?',
      'If you play next to an empty corner, what will the other player do next?',
      'After your move, how many moves will the other player have? Can you make it fewer?',
      'Which of your discs can never be flipped again?',
      'Find the move that flips the most discs. Is it really the best one?',
    ],
    debrief: [
      'Who took the first corner? Did it matter in the end?',
      'Was the player with the most discs halfway through the winner?',
      'Did anyone have to pass? How did that happen?',
      'Which move flipped the most discs? Was it a good move?',
    ],

    engine,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-' + ID)) document.head.appendChild(h('style', { id: 'css-' + ID }, CSS));

      const opt = Object.assign({ corners: 0, goal: 'most', dots: true, counts: false, face: true }, TD.store.get('reversi:opts', {}));
      const saveOpt = () => TD.store.set('reversi:opts', opt);
      // Head start for a person (colour slot): that player plays black and starts with corners. Older settings had
      // only a corner count, which went to the first name.
      if (typeof opt.hsSlot !== 'number') opt.hsSlot = opt.corners ? 0 : -1;
      if (opt.hsSlot >= 0 && !opt.corners) opt.corners = 2;
      // Move dots and flip counts are set for each player by name. A name not seen yet uses the older shared setting.
      const aids = TD.store.get('reversi:aids', {}) || {};
      const aidOf = (name) => Object.assign({ dots: opt.dots, counts: opt.counts }, aids[name] || {});
      const setAid = (name, k, v) => { aids[name] = Object.assign(aidOf(name), { [k]: v }); TD.store.set('reversi:aids', aids); };
      let guideNext = false; // "Show me how" on the setup screen: start the game with the guided first turn
      // Remove a guide card or a running guide left from an earlier screen.
      const clearGuide = () => {
        if (TD.guideCancel) { TD.guideCancel(); return; }
        document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };

      function segRow(items, cur, onPick) {
        const seg = h('div', { class: 'seg' });
        items.forEach(([v, label]) => seg.appendChild(h('button', { class: 'seg-btn' + (v === cur ? ' on' : ''), onclick: () => onPick(v) }, label)));
        return seg;
      }
      function buildExtra() {
        const box = h('div', { class: 'rv-opts' });
        const liveNames = TD.names();
        // Name the head-start player as the names are typed (the first name plays black).
        setTimeout(() => root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); draw(); })));
        const draw = () => {
          TD.clear(box);
          box.appendChild(h('div', { class: 'rv-first' }, h('span', null, 'New to Reversi?'),
            h('button', { class: 'btn ghost', onclick: () => { guideNext = true; const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); } }, '👀 Show me how')));
          box.appendChild(h('h3', null, 'Who wins'));
          box.appendChild(segRow([['most', 'Most discs'], ['fewest', 'Fewest discs']], opt.goal, (v) => { opt.goal = v; saveOpt(); draw(); }));
          box.appendChild(h('p', { class: 'small muted' }, opt.goal === 'fewest' ? 'The fewest discs at the end wins. A twist for later games.' : 'The most discs at the end wins. The usual game.'));
          const nm = (i) => liveNames[i] || ['Player 1', 'Player 2'][i];
          box.appendChild(h('h3', null, 'Head start for'));
          box.appendChild(segRow([[-1, 'Nobody'], [0, nm(0)], [1, nm(1)]], opt.hsSlot, (v) => { opt.hsSlot = v; if (v >= 0 && !opt.corners) opt.corners = 2; saveOpt(); draw(); }));
          if (opt.hsSlot >= 0) box.appendChild(segRow([[1, '1 corner'], [2, '2'], [3, '3'], [4, '4 corners']], opt.corners, (v) => { opt.corners = v; saveOpt(); draw(); }));
          box.appendChild(h('p', { class: 'small muted' }, opt.hsSlot >= 0
            ? nm(opt.hsSlot) + ' plays black, goes first and starts with ' + (opt.corners > 1 ? opt.corners + ' corners' : 'a corner') + ' already black.'
            : 'The first name plays black and goes first.'));
          box.appendChild(h('h3', null, 'How are you sitting?'));
          box.appendChild(segRow([[true, 'Face to face'], [false, 'Side by side']], opt.face, (v) => { opt.face = v; saveOpt(); draw(); }));
          box.appendChild(h('p', { class: 'small muted' }, opt.face
            ? 'Lay the iPad flat between you. ' + nm(1) + ' sits at the top. The top line is turned to face them.'
            : 'Sit side by side, or pass the iPad across.'));
        };
        draw();
        return box;
      }

      function setupScreen() {
        TD.clear(root);
        const s0 = TD.store.get(SAVE, null);
        if (s0 && s0.players && s0.cfg && Array.isArray(s0.moves)) {
          let st = null;
          try { st = replay(s0.cfg, s0.moves); } catch (e) { st = null; }
          if (st && st.phase === 'play') {
            root.appendChild(h('div', { class: 'card rv-resume center' },
              h('h2', null, 'A game is still going'),
              h('p', null, s0.players[0].name + ' (black) ' + count(st.b, BLACK) + ', ' + s0.players[1].name + ' (white) ' + count(st.b, WHITE) + ', move ' + st.moveNo + '.'),
              h('div', { class: 'row center mt' },
                h('button', { class: 'btn primary big', onclick: () => start(s0.players, s0.cfg, s0.moves, { face: s0.face, far: s0.far }) }, 'Continue'),
                h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); newSetup(); } }, 'New game'))));
            return;
          }
        }
        newSetup();
      }
      function newSetup() {
        TD.clear(root);
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra: buildExtra() }, (ps) => {
          // The far seat stays with the second name typed; the head-start player plays black (first).
          const far = ps[1].name, order = opt.hsSlot === 1 ? [ps[1], ps[0]] : ps;
          start(order, { corners: opt.hsSlot >= 0 ? opt.corners : 0, goal: opt.goal }, [], { face: opt.face, far });
        });
      }

      let G = null;
      // seat: { face, far } — face to face, and the name of the player at the top (kept when Play again swaps colours).
      function start(players, cfg, moves, seat) {
        seat = seat || {};
        G = { players, cfg, moves: moves.slice(), face: !!seat.face, far: seat.far || players[1].name };
        playScreen();
      }
      const persist = () => TD.store.set(SAVE, G);

      function playScreen() {
        TD.clear(root);
        clearGuide();
        window.scrollTo(0, 0); // a long setup screen leaves the page scrolled; start every game at the top
        const { players, cfg } = G;
        const face = G.face, farName = G.far;
        // The start-of-game goal card follows the setup choice.
        if (TD.setGoal) TD.setGoal(cfg.goal === 'fewest' ? 'Have the fewest discs in your colour when the board fills up.' : 'Have the most discs in your colour when the board fills up.');
        const S = 100, M = 34, W = N * S + 2 * M;
        const pOf = (c) => players[c - 1];
        const cxy = (p) => [M + (p % N) * S + S / 2, M + ((p / N) | 0) * S + S / 2];
        let st = replay(cfg, G.moves);
        let animate = false, msg = '', msgWarn = false, asking = false, ended = false;
        let wave = null, gen = 0, farArmed = false, farT = 0; // wave: the running flip timeline
        let flipping = false; // a placed disc is landing or discs are turning over (a refusal shake does not count)
        let corner = -1; // a corner just taken: its disc gets a short gold glint
        let shown = [count(st.b, BLACK), count(st.b, WHITE)]; // disc counts on the score bar, for rolling them on

        const bar = TD.scorebar(players);
        Array.from(bar.children).forEach((c, i) => c.querySelector('span').prepend(h('i', { class: 'rv-st ' + (i === 0 ? 'b' : 'w') })));
        const banner = TD.turnBanner();
        const status = h('div', { class: 'rv-status' });
        const ctrl = h('div', { class: 'rv-ctrl' });
        const over = h('div', { class: 'game-over hidden' });
        const farEl = face ? h('div', { class: 'rv-far' }) : null;
        const A = () => aidOf(pOf(st.turn).name); // the aids of the player to move
        // The name of the player who made the last move (passes mean turns do not simply alternate), or ''.
        const lastMover = () => (G.moves.length ? pOf(replay(cfg, G.moves.slice(0, -1)).turn).name : '');

        const svg = sv('svg', { viewBox: `0 0 ${W} ${W}`, role: 'img', 'aria-label': 'Reversi board' });
        const defs = sv('defs', {});
        defs.innerHTML = `
          <linearGradient id="rv-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6535"/><stop offset=".5" stop-color="#7a4f2a"/><stop offset="1" stop-color="#5e3a1d"/></linearGradient>
          <radialGradient id="rv-felt" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#3aa56a"/><stop offset="1" stop-color="#22774a"/></radialGradient>
          <radialGradient id="rv-gb" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#5d5d5d"/><stop offset=".55" stop-color="#1c1c1c"/><stop offset="1" stop-color="#050505"/></radialGradient>
          <radialGradient id="rv-gw" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#ecece6"/><stop offset="1" stop-color="#c4c4bb"/></radialGradient>`;
        svg.appendChild(defs);
        svg.appendChild(sv('rect', { x: 0, y: 0, width: W, height: W, rx: 30, fill: 'url(#rv-frame)' }));
        svg.appendChild(sv('rect', { x: 8, y: 8, width: W - 16, height: W - 16, rx: 24, fill: 'none', stroke: 'rgba(255,220,170,.25)', 'stroke-width': 4 }));
        svg.appendChild(sv('rect', { x: M, y: M, width: N * S, height: N * S, fill: 'url(#rv-felt)' }));
        for (let i = 0; i <= N; i++) {
          svg.appendChild(sv('line', { x1: M + i * S, y1: M, x2: M + i * S, y2: M + N * S, stroke: '#17573a', 'stroke-width': 3 }));
          svg.appendChild(sv('line', { x1: M, y1: M + i * S, x2: M + N * S, y2: M + i * S, stroke: '#17573a', 'stroke-width': 3 }));
        }
        // No star points: on this board the only dots are the moves you may make.
        const layer = sv('g', {});
        svg.appendChild(layer);
        const hit = sv('rect', { x: M, y: M, width: N * S, height: N * S, fill: 'transparent', style: 'cursor:pointer' });
        svg.appendChild(hit);
        // The listener sits on the whole board, so the guide's see-through spots on top pass their taps on.
        svg.addEventListener('click', (e) => {
          const r = svg.getBoundingClientRect();
          const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * W / r.height;
          const c = Math.floor((x - M) / S), rr = Math.floor((y - M) / S);
          if (c < 0 || rr < 0 || c >= N || rr >= N) return;
          tap(rr * N + c);
        });
        // A see-through square over one board square, for the guide to ring. Made once per guide step.
        const spot = (key, getP) => {
          let e = svg.querySelector('.rv-spot');
          if (e && e.dataset.k === key) return e;
          if (e) e.remove();
          const p = getP();
          if (p == null || p < 0) return null;
          const [x, y] = cxy(p);
          e = sv('rect', { class: 'rv-spot', 'data-k': key, x: x - S / 2, y: y - S / 2, width: S, height: S, fill: 'transparent' });
          svg.appendChild(e);
          return e;
        };
        const firstLegal = () => { const m = legalMoves(st.b, st.turn); return m.size ? m.keys().next().value : -1; };
        function runGuide() {
          if (st.phase !== 'play' || G.moves.length) return;
          const b = pOf(BLACK), w = pOf(WHITE), dots = A().dots || A().counts;
          TD.guide([
            { target: () => spot('b', firstLegal), text: b.name + ' plays black and goes first. Tap the glowing square. It traps a white disc.', wait: 700 },
            { target: () => status, next: true, text: 'The trapped white disc flipped to black. Every move must trap at least one disc.' },
            { target: () => spot('w', firstLegal), text: 'Now ' + w.name + ' plays white. Tap the glowing square.', wait: 700 },
            { text: 'Your go. ' + (dots ? 'The dots show every square you may play. ' : 'Play where you trap a line. ') + 'Most discs at the end wins.' },
          ], { id: ID }).then(() => svg.querySelectorAll('.rv-spot').forEach((n) => n.remove()));
        }
        // The first move answers the "guided turn?" card: they chose to play.
        const dropOffer = () => { const c = document.querySelector('.td-guide-offer'); if (c) { c.remove(); TD.store.set('guide:' + ID, true); } };

        // What the player to move should do now, in one short sentence.
        const nextStep = () => pOf(st.turn).name + (A().dots || A().counts ? ', tap a dot.' : ', tap a square that traps a line.');
        function tap(p) {
          // A tap while discs are still turning finishes the turning, and does nothing else. Any other effect (the
          // shake after a wrong tap) just finishes, and the tap goes on: a quick correction is never swallowed.
          if (flipping) { TD.fx.skip(); return; }
          if (TD.fx.busy()) TD.fx.skip();
          if (asking || st.phase !== 'play') return;
          const s = play(st, p);
          if (!s) {
            msg = st.b[p] ? 'That square is taken. ' + nextStep() : 'That traps no ' + CNAME[other(st.turn)] + ' line. ' + nextStep();
            msgWarn = true; render();
            // A small shake where the finger was: the disc on a taken square, or a red ring on an empty one.
            const [x, y] = cxy(p);
            let el = layer.querySelector('[data-p="' + p + '"]');
            if (!el) { el = sv('circle', { class: 'rv-nope', cx: x, cy: y, r: 34 }); layer.appendChild(el); setTimeout(() => el.remove(), 950); }
            TD.fx.shake(el, { sound: 'nope' });
            if (TD.fx.still()) TD.sound('nope');
            return;
          }
          const who = pOf(st.turn);
          st = s; G.moves.push(p); animate = true; dropOffer();
          const isCorner = (p === 0 || p === N - 1 || p === N * (N - 1) || p === N * N - 1);
          corner = isCorner ? p : -1;
          msg = who.name + ' flipped ' + s.flipped.length + (s.flipped.length === 1 ? ' disc. ' : ' discs. ') +
            (isCorner ? 'Corner! A corner disc can never be flipped. ' : '') + nextStep();
          msgWarn = false;
          if (s.passed && s.phase === 'play') {
            msg = pOf(s.passed).name + ' has no move, so the turn passes. ' + nextStep();
            msgWarn = true;
          }
          persist(); render();
        }
        function undo() {
          TD.fx.skip(); // finish any turning discs first, so nothing is left half-flipped
          gen++;
          if (!G.moves.length) return;
          G.moves.pop(); st = replay(cfg, G.moves); animate = false;
          msg = 'Move taken back. ' + nextStep(); msgWarn = false; persist(); render();
        }
        function ask(text, yes, onYes) {
          asking = true; TD.clear(ctrl);
          ctrl.appendChild(h('div', { class: 'ask' }, text));
          ctrl.appendChild(h('button', { class: 'btn primary', onclick: () => { asking = false; onYes(); } }, yes));
          ctrl.appendChild(h('button', { class: 'btn ghost', onclick: () => { asking = false; render(); } }, 'No'));
        }

        function result() {
          const nb = count(st.b, BLACK), nw = count(st.b, WHITE);
          const why = st.b.includes(EMPTY) ? 'Neither player can move.' : 'The board is full.';
          const line = why + ' ' + pOf(BLACK).name + ' (black) has ' + nb + ' discs, ' + pOf(WHITE).name + ' (white) has ' + nw + '.' +
            (cfg.goal === 'fewest' ? ' Fewest discs wins.' : '');
          if (!st.winner) return { title: 'A tie', sub: line };
          const w = pOf(st.winner);
          return { title: w.name + ' wins!', sub: line, p: w };
        }

        const look = (c) => ({ fill: c === BLACK ? 'url(#rv-gb)' : 'url(#rv-gw)', stroke: c === BLACK ? '#000' : '#9a9a92' });
        function disc(p, color, cls) {
          const [x, y] = cxy(p);
          const g = sv('g', { class: cls || '', 'data-p': p });
          layer.appendChild(sv('circle', { cx: x + 3, cy: y + 6, r: 40, fill: 'rgba(0,0,0,.28)' }));
          g.appendChild(sv('circle', { cx: x, cy: y, r: 40, fill: color === BLACK ? 'url(#rv-gb)' : 'url(#rv-gw)', stroke: color === BLACK ? '#000' : '#9a9a92', 'stroke-width': 2 }));
          layer.appendChild(g);
          return g;
        }

        function drawBoard() {
          if (wave) { wave.progress(1); wave.kill(); wave = null; }
          flipping = false;
          TD.clear(layer);
          const turning = [];
          let placed = null;
          for (let p = 0; p < N * N; p++) {
            const c = st.b[p];
            if (!c) continue;
            if (animate && st.flipped.includes(p)) {
              // Drawn in the old colour; the wave below turns it over.
              turning.push({ p, el: disc(p, other(c)).firstChild, to: c });
            } else {
              const g = disc(p, c);
              if (animate && p === st.last) placed = g;
            }
          }
          if (animate) flipWave(placed, turning);
          if (st.last >= 0) {
            const [x, y] = cxy(st.last);
            layer.appendChild(sv('circle', { cx: x, cy: y, r: 11, fill: '#e4572e', stroke: '#fff', 'stroke-width': 3 }));
          }
          const aid = A();
          if (st.phase === 'play' && (aid.dots || aid.counts)) {
            legalMoves(st.b, st.turn).forEach((f, p) => {
              const [x, y] = cxy(p);
              layer.appendChild(sv('circle', { cx: x, cy: y, r: aid.counts ? 24 : 14, fill: st.turn === BLACK ? 'rgba(0,0,0,.38)' : 'rgba(255,255,255,.6)' }));
              if (aid.counts) {
                const t = sv('text', { x, y: y + 11, 'text-anchor': 'middle', 'font-size': 32, 'font-weight': 800,
                  fill: st.turn === BLACK ? '#fff' : '#1c1c1c', 'font-family': 'system-ui, sans-serif', 'pointer-events': 'none' });
                t.textContent = f.length;
                layer.appendChild(t);
              }
            });
          }
          animate = false;
        }
        // The placed disc lands, then the trapped discs turn over one after another, outward from it (about 60 ms
        // apart). Each one narrows to a line, changes colour, and widens again. Under 0.9 s for the longest line.
        function flipWave(placed, turning) {
          const my = gen;
          const glint = () => { // a corner just taken: a short gold glint on its disc
            const c = corner; corner = -1;
            if (c < 0 || my !== gen) return;
            const el = layer.querySelector('[data-p="' + c + '"]');
            if (el) TD.fx.glowLine([el], '#f2b632').then(() => setTimeout(() => { if (my === gen) TD.fx.unglow(layer); }, TD.fx.still() ? 900 : 400));
          };
          if (placed) { flipping = true; TD.fx.land(placed, { sound: 'place' }).then(() => { if (!wave) flipping = false; glint(); }); }
          if (!turning.length) { if (!placed) glint(); return; }
          const g = window.gsap;
          const r0 = (st.last / N) | 0, c0 = st.last % N;
          const far = (q) => Math.max(Math.abs(((q / N) | 0) - r0), Math.abs((q % N) - c0));
          if (!g || TD.fx.still()) { turning.forEach((t) => Object.entries(look(t.to)).forEach(([k, v]) => t.el.setAttribute(k, v))); return; }
          const tl = g.timeline();
          turning.forEach((t) => {
            const t0 = 0.12 + (far(t.p) - 1) * 0.06, half = 0.12;
            tl.to(t.el, { scaleX: 0, duration: half, ease: 'sine.in', transformOrigin: '50% 50%' }, t0);
            tl.set(t.el, { attr: look(t.to) }, t0 + half);
            tl.to(t.el, { scaleX: 1, duration: half, ease: 'sine.out' }, t0 + half);
          });
          wave = tl; flipping = true;
          // A TD.fx pause as long as the wave, so TD.fx.busy() and TD.fx.skip() cover it.
          TD.fx.wait(tl.duration() * 1000).then(() => { if (wave === tl) { tl.progress(1); wave = null; } flipping = false; });
        }

        function render() {
          const moving = animate;
          const now = [count(st.b, BLACK), count(st.b, WHITE)];
          bar.update(now, st.phase === 'play' ? st.turn - 1 : -1);
          bar.querySelectorAll('b').forEach((b, i) => {
            const n = h('span', null, String(now[i]));
            TD.clear(b); b.append(h('small', null, 'discs'), n);
            if (moving && shown[i] !== now[i]) TD.fx.count(n, shown[i], now[i]);
          });
          shown = now;
          if (st.phase === 'play') {
            const p = pOf(st.turn);
            banner.set(p, p.name + "'s turn");
            banner.prepend(h('i', { class: 'rv-st ' + (st.turn === BLACK ? 'b' : 'w') }));
          } else { const r = result(); banner.set(r.p || null, r.title); }
          drawBoard();
          // status
          let t = msg, warn = msgWarn;
          if (st.phase === 'over') { t = result().sub; warn = false; }
          else if (!t && st.moveNo === 0) t = pOf(BLACK).name + ' (black) goes first. ' + (A().dots || A().counts ? 'Tap a dot.' : 'Tap a square that traps a line.');
          else if (!t) t = nextStep();
          status.textContent = t; status.classList.toggle('warn', !!warn);
          msg = '';
          if (farEl) { // the same words, turned to face the player at the top; their colour when it is their turn
            const tp = st.phase === 'play' ? pOf(st.turn) : result().p;
            TD.clear(farEl);
            farEl.append(h('div', { class: 'rv-fart', 'aria-hidden': 'true' }, h('b', null, banner.textContent), h('span', null, t)));
            // Their own things, turned with the line: Take back (only for their own last move; tap twice, so nobody
            // does it by accident), their dots and flip counts, and their disc count.
            const row = h('div', { class: 'rv-farrow' });
            if (st.phase === 'play' && lastMover() === farName) row.append(h('button', {
              class: 'btn ghost' + (farArmed ? ' armed' : ''),
              onclick: () => {
                clearTimeout(farT);
                if (farArmed) { farArmed = false; asking = false; undo(); return; }
                farArmed = true; farT = setTimeout(() => { farArmed = false; if (root.isConnected) render(); }, 3500); render();
              },
            }, farArmed ? 'Tap again' : '↶ Take back'));
            const fp = players.find((x) => x.name === farName) || players[1], fc = players.indexOf(fp) + 1, fa = aidOf(farName);
            if (st.phase === 'play') row.append(
              h('button', { class: 'btn ghost' + (fa.dots ? ' on' : ''), 'aria-pressed': String(!!fa.dots), onclick: () => { setAid(farName, 'dots', !fa.dots); render(); } }, (fa.dots ? '✓ ' : '') + 'Dots'),
              h('button', { class: 'btn ghost' + (fa.counts ? ' on' : ''), 'aria-pressed': String(!!fa.counts), onclick: () => { setAid(farName, 'counts', !fa.counts); render(); } }, (fa.counts ? '✓ ' : '') + 'Count flips'));
            row.append(h('span', { class: 'rv-farn' }, h('i', { class: 'rv-st ' + (fc === BLACK ? 'b' : 'w') }), count(st.b, fc) + ' discs'));
            farEl.append(row);
            farEl.classList.toggle('on', !!tp && tp.name === farName);
            farEl.style.setProperty('--pc', tp ? tp.color : '#888');
          }
          // controls
          if (!asking) {
            TD.clear(ctrl);
            const btn = (label, cls, fn) => ctrl.appendChild(h('button', { class: 'btn ' + cls, onclick: fn }, label));
            if (st.phase === 'play') {
              // Face to face, these buttons belong to the near player (the far player has their own in their line).
              const nm = face ? (players.find((x) => x.name !== farName) || players[0]).name : pOf(st.turn).name, a = aidOf(nm);
              if (!face || lastMover() === nm) btn('↶ Take back', 'ghost', () => {
                if (G.moves.length) ask('Take back the last move?', 'Yes, take it back', undo);
                else { msg = 'Nothing to take back yet. ' + nextStep(); render(); }
              });
              btn((a.dots ? '✓ ' : '') + 'Dots for ' + nm, a.dots ? 'ghost on' : 'ghost', () => { setAid(nm, 'dots', !a.dots); render(); });
              btn((a.counts ? '✓ ' : '') + 'Count flips for ' + nm, a.counts ? 'ghost on' : 'ghost', () => { setAid(nm, 'counts', !a.counts); render(); });
              btn('New game', 'ghost', () => ask('End this game and set up a new one?', 'Yes, new game', () => { TD.store.del(SAVE); newSetup(); }));
            }
          }
          if (st.phase === 'over' && !ended) {
            ended = true;
            TD.store.del(SAVE);
            const r = result(), my = ++gen;
            // On the board first: the last discs finish turning, the winner's count gets a small burst, then the card.
            TD.fx.wait(wave ? wave.duration() * 1000 : 300).then(() => {
              if (my !== gen || !root.isConnected) return;
              const cell = r.p ? bar.children[players.indexOf(r.p)] : null;
              if (cell) { TD.fx.pop(cell, { sound: 'chime' }); TD.fx.burst(cell, r.p.color); }
              return TD.fx.wait(900);
            }).then(() => {
              if (my !== gen || !root.isConnected) return;
              TD.gameOver({ title: r.title, sub: r.sub, color: r.p ? r.p.color : '#1f4e5f', winner: r.p || null, players });
            });
            TD.clear(over);
            over.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn primary big', onclick: () => start(cfg.corners ? players : players.slice(1).concat(players[0]), cfg, [], { face, far: farName }) }, 'Play again'),
              h('button', { class: 'btn ghost', onclick: newSetup }, 'Change players')));
            over.classList.remove('hidden');
          }
        }

        root.appendChild(h('div', { class: 'rv-layout' + (face ? ' face' : '') }, farEl, bar, banner, h('div', { class: 'rv-board' }, svg), status, ctrl, over));
        persist();
        render();
        if (st.phase === 'play' && !G.moves.length) {
          if (guideNext) { guideNext = false; setTimeout(() => { if (svg.isConnected) runGuide(); }, 300); }
          else TD.offerGuide(ID, runGuide);
        }
      }

      setupScreen();
      return clearGuide;
    },
  });
})();
