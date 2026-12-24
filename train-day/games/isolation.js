// games/isolation.js — Isolation: move your piece, the square you leave falls away. Last player able to move wins.
// Pass-the-iPad, 2–3 players. 7x7 for 2 players, 8x8 for 3. Knight moves by default; queen moves as an option.
(function () {
  'use strict';
  const ID = 'isolation', SAVE = ID + ':game', SHOW = ID + ':show';
  const NS = 'http://www.w3.org/2000/svg';
  const KN = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const QD = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
  const sizeFor = (n) => (n >= 3 ? 8 : 7);
  // Starting squares by seat: opposite corners for 2; three corners for 3.
  const starts = (n) => (n >= 3 ? [[0, 0], [7, 7], [0, 7]] : [[0, 0], [6, 6]]).map(([r, c]) => r * sizeFor(n) + c);
  // Face to face (2 players, save.farName set): the far player starts in the top corner and the near player in the
  // bottom corner, so each piece starts on its owner's edge whoever goes first. Saves without farName keep starts().
  const startsFor = (save) => {
    const n = save.players.length, far = save.farName ? save.players.findIndex((p) => p.name === save.farName) : -1;
    if (n !== 2 || far < 0) return starts(n);
    const N = sizeFor(n), out = [];
    out[far] = 0; out[1 - far] = N * N - 1;
    return out;
  };

  // ---------- rules engine (pure) ----------
  // mode: 'knight' | 'queen' | 'mixed' (the named player moves like a queen, everyone else like a knight).
  // qname: the queen's name. Older 'mixed' saves have none: colour slot 0 is the queen.
  const isQueen = (mode, player, qname) => mode === 'queen' || (mode === 'mixed' && (qname ? player.name === qname : player.index === 0));
  function movesFrom(N, from, queen, blocked) {
    const r0 = Math.floor(from / N), c0 = from % N, out = [];
    if (!queen) {
      for (const [dr, dc] of KN) {
        const r = r0 + dr, c = c0 + dc;
        if (r >= 0 && r < N && c >= 0 && c < N && !blocked[r * N + c]) out.push(r * N + c);
      }
    } else {
      for (const [dr, dc] of QD) {
        let r = r0 + dr, c = c0 + dc;
        while (r >= 0 && r < N && c >= 0 && c < N && !blocked[r * N + c]) { out.push(r * N + c); r += dr; c += dc; }
      }
    }
    return out;
  }
  // save = { players, mode, moves: [targetIndex] }. Throws on an illegal list.
  function compute(save) {
    const players = save.players, n = players.length, N = sizeFor(n), mode = save.mode || 'knight';
    const pos = startsFor(save), removed = Array(N * N).fill(false), alive = players.map(() => true);
    const outs = []; // { seat, after: number of moves played when they went out }
    const path = []; // { seat, from, to }
    const blockedNow = () => { const b = removed.slice(); pos.forEach((p) => { b[p] = true; }); return b; };
    const opts = (seat) => movesFrom(N, pos[seat], isQueen(mode, players[seat], save.qname), blockedNow());
    let mover = 0, winner = -1;
    const advance = (k) => {
      let s = mover;
      for (;;) {
        s = (s + 1) % n;
        if (!alive[s]) continue;
        if (alive.filter(Boolean).length === 1) { winner = s; mover = s; return; }
        if (opts(s).length) { mover = s; return; }
        alive[s] = false;
        outs.push({ seat: s, after: k });
        if (alive.filter(Boolean).length === 1) { winner = alive.indexOf(true); mover = winner; return; }
      }
    };
    save.moves.forEach((to, k) => {
      if (winner >= 0 || !opts(mover).includes(to)) throw new Error('bad move');
      path.push({ seat: mover, from: pos[mover], to });
      removed[pos[mover]] = true;
      pos[mover] = to;
      advance(k + 1);
    });
    const over = winner >= 0;
    const options = over ? [] : opts(mover);
    const counts = players.map((_, s) => (alive[s] ? opts(s).length : 0));
    return { N, n, mode, pos, removed, alive, outs, path, mover, winner, over, options, counts, moves: save.moves };
  }
  const legal = (st) => st.options;

  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('');
  };
  // Piece shapes drawn in a 100x100 box.
  const KNIGHT = 'M30 82 C29 68 38 60 43 51 C35 54 26 57 19 51 C14 46 16 39 23 35 L39 21 L41 9 L50 18 C65 18 76 31 76 50 C76 63 71 72 71 82 Z';
  const CROWN = 'M24 80 L19 38 L36 57 L50 27 L64 57 L81 38 L76 80 Z';
  function pieceSVG(queen, color, gradId) {
    const dk = shade(color, -0.4), lt = shade(color, 0.5);
    let s = `<ellipse cx="50" cy="93" rx="32" ry="6" fill="#000" opacity=".22"/>`;
    s += `<rect x="20" y="80" width="60" height="12" rx="5" fill="${gradId ? `url(#${gradId})` : color}" stroke="${dk}" stroke-width="3"/>`;
    if (queen) {
      s += `<path d="${CROWN}" fill="${gradId ? `url(#${gradId})` : color}" stroke="${dk}" stroke-width="3.5" stroke-linejoin="round"/>`;
      s += [[19, 35], [50, 23], [81, 35]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${lt}" stroke="${dk}" stroke-width="2.5"/>`).join('');
      s += `<path d="M28 70 L72 70" stroke="${lt}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
    } else {
      s += `<path d="${KNIGHT}" fill="${gradId ? `url(#${gradId})` : color}" stroke="${dk}" stroke-width="3.5" stroke-linejoin="round"/>`;
      s += `<circle cx="38" cy="33" r="3.6" fill="${dk}"/>`;
      s += `<path d="M53 22 C64 26 70 36 70 50" fill="none" stroke="${lt}" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
      s += `<path d="M24 41 L30 40" stroke="${dk}" stroke-width="2.5" stroke-linecap="round"/>`;
    }
    return s;
  }

  const CSS = `
.game-isolation .iso-status { display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 700; color: var(--muted); min-height: 2.6em; margin: -4px 0 6px; font-size: .98rem; line-height: 1.3; }
.game-isolation .iso-wrap { display: flex; justify-content: center; }
.game-isolation .iso-svg { display: block; height: auto; max-width: 100%; touch-action: manipulation; }
.game-isolation .iso-cell { cursor: pointer; }
.game-isolation .iso-chips { display: flex; gap: 8px; justify-content: center; margin-bottom: 8px; flex-wrap: wrap; }
.game-isolation .iso-chip { --pc: #888; border: 3px solid var(--pc); border-radius: 12px; padding: 3px 10px; background: #fff; font-weight: 800; font-size: .9rem; display: flex; gap: 6px; align-items: center; }
.game-isolation .iso-chip b { color: var(--pc); }
.game-isolation .iso-chip.active { background: color-mix(in srgb, var(--pc) 12%, white); box-shadow: 0 3px 0 var(--pc); }
.game-isolation .iso-chip.out { opacity: .5; text-decoration: line-through; }
.game-isolation .iso-ctrl { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; margin-top: 12px; }
.game-isolation .iso-ctrl .btn { min-height: 46px; padding: 8px 16px; }
.game-isolation .btn.tgl.on { background: #dcecf0; }
.game-isolation .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; box-shadow: 0 3px 0 #a73a18; }
.game-isolation .iso-resume { max-width: 520px; margin: 0 auto 14px; }
.game-isolation .iso-chip b { color: color-mix(in srgb, var(--pc) 78%, black); }
.game-isolation .btn.tgl.on { border-color: var(--rail); box-shadow: 0 3px 0 var(--rail); }
@media (orientation: landscape) and (min-width: 900px) {
  .game-isolation .iso-lay .turn { font-size: 1.1rem; }
  .game-isolation .iso-chips, .game-isolation .iso-counts { justify-content: flex-start; }
  .game-isolation .iso-status { justify-content: flex-start; text-align: left; min-height: 4em; margin: 2px 0 6px; }
  .game-isolation .iso-ctrl { justify-content: flex-start; margin-top: 4px; }
  .game-isolation .iso-lay .game-over { text-align: left; }
  .game-isolation .iso-lay .game-over .row { justify-content: flex-start; }
}
@media (max-width: 520px) {
  .game-isolation .iso-wrap { margin: 0 -10px; }
  .game-isolation .iso-ctrl { gap: 6px; }
  .game-isolation .iso-ctrl .btn { padding: 7px 9px; font-size: .86rem; }
  .game-isolation .iso-chip { font-size: .82rem; padding: 2px 8px; }
}
/* Face to face: the far player's banner and status sit above the board, turned to face them; the near player's
   sit below the board. */
.game-isolation .iso-far { display: none; }
.game-isolation .td-lay.face > .iso-far { display: block; transform: rotate(180deg); margin-bottom: 8px; }
.game-isolation .iso-far .turn { margin-bottom: 4px; }
@media not all and (orientation: landscape) and (min-width: 900px) {
  .game-isolation .td-lay.face > .iso-far { order: -1; }
  .game-isolation .td-lay.face > .td-board { order: 0; }
  .game-isolation .td-lay.face > .td-side { order: 1; margin-top: 8px; }
  .game-isolation .td-lay.face > .td-bot { order: 2; }
}
@media (orientation: landscape) and (min-width: 900px) {
  .game-isolation .td-lay.face { grid-template-rows: auto auto 1fr; grid-template-areas: "board far" "board side" "board bot"; }
  .game-isolation .td-lay.face > .iso-far { grid-area: far; }
}
.game-isolation .iso-far .iso-chips { margin-bottom: 4px; }
.game-isolation .iso-far .iso-status { min-height: 2.4em; margin: 0 0 2px; }
.game-isolation .iso-farctl { margin-top: 0; min-height: 46px; }
.game-isolation .iso-farctl.off { visibility: hidden; }
.game-isolation .seg-btn.iso-off { opacity: .45; }
.game-isolation .iso-chip.active { transform-origin: 50% 50%; }
@media (orientation: landscape) and (min-width: 900px) {
  main#app:has(> .game-isolation) { max-width: 1180px; }
  .game-isolation .td-side .iso-chips { justify-content: flex-start; }
  .game-isolation .td-bot .iso-ctrl { display: grid; grid-template-columns: 1fr 1fr; }
  .game-isolation .td-bot .iso-ctrl .btn { width: 100%; padding: 8px 8px; }
  .game-isolation .td-lay.face { grid-template-rows: 1fr auto auto; }
  .game-isolation .td-lay.face > .iso-far { align-self: start; }
  .game-isolation .td-lay.face > .td-side { align-self: end; }
}
.game-isolation .iso-gd { display: flex; align-items: center; gap: 10px; font-weight: 700; min-height: 44px; cursor: pointer; margin-top: 10px; }
.game-isolation .iso-gd input { width: 24px; height: 24px; accent-color: var(--leaf); flex: none; }
svg.rd-isolation, .rules-body svg.rd-isolation { display: block; width: 100%; max-width: 280px; height: auto; margin: 10px auto 2px; }
.rdc-isolation { font-size: .9rem; color: var(--muted); text-align: center; margin-bottom: 10px; }
`;
  const injectCSS = () => {
    if (document.getElementById('css-' + ID)) return;
    const s = document.createElement('style');
    s.id = 'css-' + ID; s.textContent = CSS;
    document.head.appendChild(s);
  };
  if (document.head) injectCSS(); // also styles the rules diagrams when the manual is opened first

  // Rules diagrams: a 5x5 corner of the board.
  function diagram(opts) {
    const N = 5, S = 40, P = 8, W = N * S + 2 * P;
    let s = `<svg class="rd-isolation" viewBox="0 0 ${W} ${W}" xmlns="${NS}" role="img" aria-label="${opts.label}">`;
    s += `<rect x="0" y="0" width="${W}" height="${W}" rx="10" fill="#8a5a2b"/>`;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const i = r * N + c, x = P + c * S, y = P + r * S;
      if (opts.holes.includes(i)) {
        s += `<rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="5" fill="#2a1a0c"/>`;
      } else {
        s += `<rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="5" fill="${(r + c) % 2 ? '#e3c99d' : '#f3e2c2'}"/>`;
        if (opts.dots.includes(i)) s += `<circle cx="${x + S / 2}" cy="${y + S / 2}" r="7" fill="${opts.color}" opacity=".8"/>`;
      }
    }
    const pr = Math.floor(opts.piece / N), pc = opts.piece % N;
    s += `<g transform="translate(${P + pc * S + 3},${P + pr * S + 1}) scale(.34)">${pieceSVG(opts.queen, opts.color)}</g>`;
    if (opts.other != null) {
      const or = Math.floor(opts.other / N), oc = opts.other % N;
      s += `<g transform="translate(${P + oc * S + 3},${P + or * S + 1}) scale(.34)">${pieceSVG(opts.queen, '#2a9d8f')}</g>`;
    }
    return s + '</svg>';
  }
  const D1 = diagram({ label: 'Knight moves', piece: 12, dots: [1, 3, 5, 9, 15, 19, 23], holes: [21, 7], color: '#e4572e', queen: false });
  const D2 = diagram({ label: 'Queen moves', piece: 12, dots: [6, 0, 8, 4, 11, 10, 13, 17, 22, 16, 20], holes: [7, 18], other: 14, color: '#e4572e', queen: true });

  TD.register({
    id: ID,
    title: 'Isolation',
    icon: '🐴',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    blurb: 'Hop your piece around the board. Every square you leave falls away. Don\'t get trapped.',
    skills: ['strategy', 'observation'],
    coach: [
      'Count your moves right now. Now count the other player\'s moves.',
      'After this move, how many moves will you have next turn?',
      'Which square would take away the most moves from the other player?',
      'Is there a part of the board with lots of open squares? Can you get there?',
      'Which squares can the other player reach next turn? Can you take one first?',
      'Are you about to walk into a corner? How would you get out?',
    ],
    debrief: [
      'When did someone start to get trapped? What happened just before?',
      'Was there a move that took away lots of the other player\'s squares?',
      'Did the middle of the board or the edges matter more?',
      'If you played again, where would you try to go first?',
    ],
    rules: `
      <h3>Goal</h3>
      <p class="goal">Be the last player who can still move.</p>
      <h3>Setting up</h3>
      <p>2 or 3 players share this iPad. Each player has one piece in a corner. Pick <b>Knight</b> for your first game.</p>
      <h3>On your turn</h3>
      <ol>
        <li>Look at the coloured bar. It shows whose turn it is.</li>
        <li>Tap a dot to move your piece there.</li>
        <li>The square you left falls away. It is now a <b>hole</b>.</li>
        <li>Pass the iPad to the next player.</li>
      </ol>
      <p>A <b>knight</b> jumps in an L: two squares one way, then one to the side. It can jump over holes.</p>
      <p>A <b>queen</b> slides in a straight line or on a slant. Holes and pieces stop her.</p>
      <p>You can never land on a hole or on another piece.</p>
      <h3>How to win</h3>
      <p class="win">No move on your turn? You are out. The last player who can move wins.</p>
      <h3>Pictures</h3>
      ${D1}
      <p class="rdc-isolation">The orange knight can jump to the 7 dots. It jumps over the hole above it. It can't land on the hole at the bottom.</p>
      ${D2}
      <p class="rdc-isolation">The orange queen can slide to any dot. Holes block her up and down-right. The green piece blocks her on the right.</p>
      <hr>
      <h3>Tips</h3>
      <ul>
        <li>Count your moves. Count the other player's moves. Keep yours bigger.</li>
        <li>Corners and edges are traps. A knight in a corner has 2 moves at most.</li>
        <li>Sometimes the best move takes a square the other player needs.</li>
        <li>An out player's piece stays on the board. It still blocks squares.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>Put the child's name first and pick <b>Queen for</b> her name. Her queen goes much further than a knight. She goes first too.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>King game: play on squared paper. Move one step any way. Cross out each square you leave. Is it longer or shorter?</li>
        <li>Extra hole: on paper, after you move, cross out one more open square. How does that change your plans?</li>
      </ul>
      <h3>Fun fact</h3>
      <p>A knight can visit all 64 squares of a chessboard, each one once. This puzzle is called a <b>knight's tour</b>. People have solved it for over a thousand years.</p>
      <h3>Sitting and first game</h3>
      <p><b>Face to face</b> (2 players, on the setup screen): lay the iPad flat between you. Each piece starts in the corner at its owner's edge. The top player's banner, moves and Take back are turned to face them. Play again keeps everyone in their seat. First game? Tick <b>👋 Show me how</b> for a guided turn.</p>
      <h3>Counting moves</h3>
      <p>Tap <b>🔢 Count moves</b>. First count your moves and the other player's out loud. Tap again to check.</p>
      <h3>Take back and saving</h3>
      <p>Tap <b>↶ Take back</b> twice to take back the last move. If you close the app, tap Continue next time.</p>`,

    engine: { compute, legal, starts, startsFor, sizeFor, isQueen },

    mount(root) {
      const { h } = TD;
      injectCSS();
      let onResize = null;
      let face = TD.store.get(ID + ':face', true), guideAsk = false, guideCard = null;
      const unbind = () => {
        if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
        if (guideCard) { guideCard.remove(); guideCard = null; }
        if (TD.guideCancel) TD.guideCancel(); // closes a running guide without marking it seen
      };
      let showMoves = TD.store.get(SHOW, true);
      let mode = TD.store.get(ID + ':mode', 'knight');

      const loadSaved = () => {
        const s = TD.store.get(SAVE, null);
        if (!s || !Array.isArray(s.players) || s.players.length < 2 || s.players.length > 3 || !Array.isArray(s.moves) || !s.moves.length) return null;
        try { if (compute(s).over) return null; } catch (e) { return null; }
        return s;
      };
      // Show moves for everyone, for one player, or for nobody. Older versions kept on/off.
      let showFor = TD.store.get(ID + ':aid', showMoves ? 'all' : 'none');
      // A fresh install starts on 2 players: a 3-player game on 8×8 runs long, and face to face needs 2.
      if (TD.store.get('count:' + ID, null) == null) TD.store.set('count:' + ID, 2);

      function setup(force) {
        unbind();
        TD.clear(root);
        const saved = force ? null : loadSaved();
        if (saved) {
          // the resume card alone; New game opens the setup form
          const st0 = (() => { try { return compute(saved); } catch (e) { return null; } })();
          const who = st0 ? saved.players[st0.mover].name + '’s turn.' : '';
          root.appendChild(h('div', { class: 'setup card iso-resume' },
            h('h2', null, 'A game is still going'),
            h('p', null, saved.players.map((p) => p.name).join(' vs ') + '. ' + saved.moves.length + ' moves played. ' + who),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary big', onclick: () => play(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(true); } }, 'New game'))));
          return;
        }
        let names = TD.names();
        const seg = h('div', { class: 'seg' });
        const note = h('p', { class: 'small muted' });
        const drawSeg = () => {
          TD.clear(seg);
          const MODES = [['knight', 'Knight'], ['queen', 'Queen'], ['mixed', 'Queen for ' + (names[0] || 'Player 1')]];
          MODES.forEach(([v, l]) => seg.appendChild(h('button', {
            class: 'seg-btn' + (v === mode ? ' on' : ''), onclick: () => { mode = v; TD.store.set(ID + ':mode', v); drawSeg(); },
          }, l)));
          note.textContent = mode === 'knight' ? 'Pieces jump in an L shape, like a chess knight.'
            : mode === 'queen' ? 'Pieces slide any distance in a straight line, like a chess queen.'
              : (names[0] || 'Player 1') + ' moves like a queen, everyone else like a knight. A head start for a young player.';
        };
        drawSeg();
        const faceSeg = h('div', { class: 'seg' });
        const faceNote = h('p', { class: 'small muted' });
        const count = () => root.querySelectorAll('.name-input').length;
        const drawFace = () => {
          TD.clear(faceSeg);
          const three = count() > 2;
          [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, l]) => faceSeg.appendChild(h('button', {
            class: 'seg-btn' + (face === v && !(three && v) ? ' on' : '') + (three && v ? ' iso-off' : '') + (three && !v ? ' on' : ''),
            onclick: () => {
              face = v; TD.store.set(ID + ':face', v);
              // Face to face is for 2 players: picking it switches to 2
              if (v && count() > 2) { const two = [...root.querySelectorAll('.setup .seg-btn')].find((b) => b.textContent === '2 players'); if (two) two.click(); }
              drawFace();
            },
          }, l)));
          faceNote.textContent = three ? 'Face to face needs 2 players. With 3, sit side by side.'
            : 'Face to face: lay the iPad flat between you. The second player sits at the top. Their banner is turned to face them.';
        };
        const gd = h('input', { type: 'checkbox' });
        gd.checked = guideAsk;
        gd.addEventListener('change', () => { guideAsk = gd.checked; });
        const extra = h('div', null,
          h('p', { class: 'small muted' }, '2 players: 7 by 7 board. 3 players: 8 by 8 board.'),
          h('h3', { class: 'mt' }, 'How pieces move'), seg, note,
          h('h3', { class: 'mt' }, 'How are you sitting?'), faceSeg, faceNote,
          h('label', { class: 'iso-gd' }, gd, h('span', null, '👋 Show me how: start with a guided turn')));
        const wrapEl = TD.playerSetup(root, { id: ID, min: 2, max: 3, extra }, (ps) => {
          TD.store.del(SAVE);
          const sitFace = ps.length === 2 && face;
          play({ players: ps, mode, qname: mode === 'mixed' ? ps[0].name : undefined, moves: [], face: sitFace, farName: sitFace ? ps[1].name : undefined }, true);
        });
        drawFace();
        // the player count can change after the form is drawn: redraw the sitting choice and the queen's name
        const hook = () => {
          root.querySelectorAll('.name-input').forEach((inp, i) => {
            if (inp.dataset.isoHooked) return;
            inp.dataset.isoHooked = '1';
            inp.addEventListener('input', () => { names[i] = inp.value.trim(); if (i === 0) drawSeg(); });
          });
        };
        hook();
        if (wrapEl) wrapEl.addEventListener('click', () => setTimeout(() => { drawFace(); hook(); }, 0));
      }

      function play(game, isNew) {
        unbind();
        TD.clear(root);
        window.scrollTo(0, 0);
        const players = game.players, gmode = game.mode || 'knight';
        const sitFace = players.length === 2 && !!game.face;
        // face to face: the person at the top, by name (older saves: the second player)
        const farName = sitFace ? (players.some((p) => p.name === game.farName) ? game.farName : players[1].name) : undefined;
        const farSeat = sitFace ? players.findIndex((p) => p.name === farName) : -1;
        // older saves start their pieces where they always did; new face-to-face games start each piece at its owner's edge
        const keepStarts = sitFace && !!game.farName;
        const qname = game.qname;
        const moves = game.moves.slice();
        const saveObj = () => ({ players, mode: gmode, qname, moves, face: sitFace, farName: keepStarts ? farName : undefined });
        let st = compute(saveObj()), celebrated = st.over, ended = false, msg = '';
        const save = () => TD.store.set(SAVE, saveObj());
        const N = st.N, S = 100, P = 22, W = N * S + 2 * P;
        const queenOf = (seat) => isQueen(gmode, players[seat], qname);
        const word = (seat) => (queenOf(seat) ? 'queen' : 'knight');
        const aidOpts = ['all'].concat(players.map((p) => p.name), ['none']);
        if (!aidOpts.includes(showFor)) showFor = 'all';
        const showOn = () => !st.over && (showFor === 'all' || showFor === players[st.mover].name);
        let countStage = 0; // 🔢 Count moves: 0 hidden, 1 "count out loud", 2 numbers shown. Resets after every move.
        const pulsed = new Set(); // "one move left" is pulsed once per player per game

        const el = (tag, attrs, parent) => {
          const e = document.createElementNS(NS, tag);
          for (const k in attrs) e.setAttribute(k, attrs[k]);
          if (parent) parent.appendChild(e);
          return e;
        };
        const svg = el('svg', { viewBox: `0 0 ${W} ${W}`, class: 'iso-svg', role: 'img', 'aria-label': 'Isolation board' });
        const defs = el('defs', {}, svg);
        const lin = (id, a, b, x2, y2) => { const g = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs); el('stop', { offset: 0, 'stop-color': a }, g); el('stop', { offset: 1, 'stop-color': b }, g); };
        lin('iso-frame', '#a8743d', '#6f4520', 1, 1);
        lin('iso-lt', '#f6e6c6', '#ead3a8', 0, 1);
        lin('iso-dk', '#dcb987', '#cba06a', 0, 1);
        const hole = el('radialGradient', { id: 'iso-hole', cx: '.5', cy: '.3', r: '.8' }, defs);
        el('stop', { offset: 0, 'stop-color': '#1a0f06' }, hole);
        el('stop', { offset: 1, 'stop-color': '#3d2612' }, hole);
        const grain = el('pattern', { id: 'iso-grain', width: 140, height: 50, patternUnits: 'userSpaceOnUse' }, defs);
        el('path', { d: 'M0 10 C40 4 80 16 140 8 M0 28 C50 22 90 36 140 26 M0 44 C40 40 90 48 140 42', fill: 'none', stroke: '#7a4c1e', 'stroke-width': 2, opacity: '.16' }, grain);
        const sh = el('filter', { id: 'iso-sh', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
        el('feDropShadow', { dx: 0, dy: 4, stdDeviation: 3, 'flood-color': '#2a1608', 'flood-opacity': '.45' }, sh);
        players.forEach((p, i) => {
          const g = el('linearGradient', { id: 'iso-p' + i, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
          el('stop', { offset: 0, 'stop-color': shade(p.color, 0.3) }, g);
          el('stop', { offset: 1, 'stop-color': shade(p.color, -0.15) }, g);
        });

        el('rect', { x: 0, y: 0, width: W, height: W, rx: 24, fill: 'url(#iso-frame)' }, svg);
        el('rect', { x: 0, y: 0, width: W, height: W, rx: 24, fill: 'url(#iso-grain)' }, svg);
        el('rect', { x: P - 5, y: P - 5, width: N * S + 10, height: N * S + 10, rx: 10, fill: '#4a2c12', opacity: '.6' }, svg);
        const sqG = el('g', {}, svg);
        const markG = el('g', { 'pointer-events': 'none' }, svg);
        const pieceG = el('g', { 'pointer-events': 'none' }, svg);
        const hitG = el('g', {}, svg);
        const sqEls = [];
        const X = (i) => P + (i % N) * S, Y = (i) => P + Math.floor(i / N) * S;
        for (let i = 0; i < N * N; i++) {
          const r = Math.floor(i / N), c = i % N;
          const g = el('g', {}, sqG);
          el('rect', { x: X(i) + 2, y: Y(i) + 2, width: S - 4, height: S - 4, rx: 8, fill: (r + c) % 2 ? 'url(#iso-dk)' : 'url(#iso-lt)' }, g);
          el('rect', { x: X(i) + 2, y: Y(i) + 2, width: S - 4, height: S - 4, rx: 8, fill: 'url(#iso-grain)', opacity: '.6' }, g);
          const holeR = el('rect', { x: X(i) + 4, y: Y(i) + 4, width: S - 8, height: S - 8, rx: 10, fill: 'url(#iso-hole)', opacity: '0' }, g);
          const rim = el('path', { d: `M${X(i) + 8} ${Y(i) + S - 8} L${X(i) + S - 8} ${Y(i) + S - 8}`, stroke: '#8a5a2b', 'stroke-width': 3, opacity: '0', 'stroke-linecap': 'round' }, g);
          sqEls[i] = { g, holeR, rim };
          const hit = el('rect', { x: X(i), y: Y(i), width: S, height: S, fill: 'transparent', class: 'iso-cell', 'data-i': i }, hitG);
          hit.addEventListener('click', () => tap(i));
        }
        // Each piece is an outer group that sits on its square and an inner group that the motion moves. Face to face,
        // the far player's knight is turned to face them.
        const pieceEls = players.map((p, seat) => {
          const g = el('g', { filter: 'url(#iso-sh)', 'data-td-shape': 'circle' }, pieceG);
          const inner = el('g', {}, g);
          const turn = el('g', seat === farSeat ? { transform: 'rotate(180 50 50)' } : {}, inner);
          turn.innerHTML = pieceSVG(queenOf(seat), p.color, 'iso-p' + seat);
          return g;
        });
        const innerOf = (seat) => pieceEls[seat].firstChild;
        const placePiece = (seat, i) => { pieceEls[seat].setAttribute('transform', `translate(${X(i) + 6} ${Y(i) + 2}) scale(.88)`); };
        const fxOn = () => !!(TD.fx && !TD.fx.still());
        const finishFx = () => { if (TD.fx && TD.fx.busy()) TD.fx.skip(); };
        let endT = 0;

        const banner = TD.turnBanner();
        const chips = h('div', { class: 'iso-chips' });
        const status = h('div', { class: 'iso-status', 'aria-live': 'polite' });
        const wrap = h('div', { class: 'iso-wrap' }, svg);
        const ctrl = h('div', { class: 'iso-ctrl' });
        // Stacked on a phone and in portrait; on a landscape iPad the board sits left at full height (style.css .td-lay).
        wrap.classList.add('td-board');
        // face to face: the far player's banner, chips, status and their own Take back, turned to face them
        const farBanner = TD.turnBanner(), farStatus = h('div', { class: 'iso-status' }), farChips = h('div', { class: 'iso-chips' }), farCtrl = h('div', { class: 'iso-ctrl iso-farctl' });
        root.appendChild(h('div', { class: 'td-lay iso-lay' + (sitFace ? ' face' : '') },
          sitFace ? h('div', { class: 'iso-far' }, farBanner, farChips, farStatus, farCtrl) : null,
          h('div', { class: 'td-side' }, banner, chips, status),
          wrap,
          h('div', { class: 'td-bot' }, ctrl)));

        let armed = null, armT = 0;
        const disarm = () => { armed = null; clearTimeout(armT); paintCtrl(); };
        const arm = (k) => { armed = k; clearTimeout(armT); armT = setTimeout(disarm, 3500); paintCtrl(); };
        const undoBtn = (k) => h('button', {
          class: 'btn ghost' + (armed === k ? ' armed' : ''), disabled: !moves.length,
          onclick: () => (armed === k ? (disarm(), undo()) : arm(k)),
        }, armed === k ? 'Tap again' : '↶ Take back');
        // At the end Play again and Change players take the place of the aids, in the same row, so nothing scrolls.
        function paintCtrl() {
          TD.clear(ctrl);
          if (st.over) {
            const next = players.slice(1).concat(players[0]);
            ctrl.appendChild(h('button', { class: 'btn primary', onclick: () => play({ players: next, mode: gmode, qname, moves: [], face: sitFace, farName }) }, 'Play again (' + next[0].name + ' first)'));
            ctrl.appendChild(undoBtn('undo'));
            ctrl.appendChild(h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(true); } }, 'Change players'));
          } else {
            ctrl.appendChild(undoBtn('undo'));
            ctrl.appendChild(h('button', {
              class: 'btn ghost' + (countStage ? ' tgl on' : ''),
              onclick: () => { countStage = (countStage + 1) % 3; if (TD.sound) TD.sound('tap'); paint(); },
            }, countStage === 0 ? '🔢 Count moves' : countStage === 1 ? '🔢 Show me' : '🔢 Hide'));
            ctrl.appendChild(h('button', {
              class: 'btn ghost tgl' + (showFor !== 'none' ? ' on' : ''),
              onclick: () => { showFor = aidOpts[(aidOpts.indexOf(showFor) + 1) % aidOpts.length]; TD.store.set(ID + ':aid', showFor); paint(); },
            }, '👀 Show moves: ' + (showFor === 'all' ? 'everyone' : showFor === 'none' ? 'nobody' : showFor)));
            ctrl.appendChild(h('button', {
              class: 'btn ghost' + (armed === 'new' ? ' armed' : ''),
              onclick: () => (armed === 'new' ? (disarm(), TD.store.del(SAVE), setup(true)) : arm('new')),
            }, armed === 'new' ? 'Tap again' : 'New game'));
          }
          if (sitFace) {
            TD.clear(farCtrl);
            farCtrl.appendChild(undoBtn('undoF'));
            // only on the far player's own turn; the row keeps its height so the board doesn't move
            farCtrl.classList.toggle('off', st.over || st.mover !== farSeat);
          }
        }

        function layout() {
          if (!svg.isConnected) return;
          const top = svg.getBoundingClientRect().top + window.scrollY;
          const side = matchMedia('(orientation: landscape) and (min-width: 900px)').matches;
          const lay = wrap.parentNode;
          const below = sitFace && !side ? lay.querySelector('.td-side').offsetHeight + 8 : 0;
          const maxH = window.innerHeight - top - (side ? 26 : ctrl.offsetHeight + 34 + below);
          const maxW = side ? lay.clientWidth - 322 : wrap.clientWidth;
          const w = Math.floor(Math.max(260, Math.min(maxW, maxH, 760)));
          svg.style.width = w + 'px';
        }
        onResize = layout;
        window.addEventListener('resize', onResize);

        // The knight's trace is drawn as the L it jumps: two squares along the long leg, then one across.
        const traceD = (from, to) => {
          const ax = X(from) + S / 2, ay = Y(from) + S / 2, bx = X(to) + S / 2, by = Y(to) + S / 2;
          const dr = Math.floor(to / N) - Math.floor(from / N), dc = to % N - from % N;
          const knightJump = (Math.abs(dr) === 2 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && Math.abs(dc) === 2);
          if (!knightJump) return `M${ax} ${ay} L${bx} ${by}`;
          return Math.abs(dr) === 2 ? `M${ax} ${ay} L${ax} ${by} L${bx} ${by}` : `M${ax} ${ay} L${bx} ${ay} L${bx} ${by}`;
        };
        let guideL = null; // { from, to } while the guided turn shows the L to jump

        // mv: { seat, from, to, fromPt } right after a move, so the piece travels and the square it left drops away.
        function paint(mv) {
          if (TD.fx) TD.fx.unglow(svg);
          const fallen = mv ? mv.from : null;
          for (let i = 0; i < N * N; i++) {
            const on = st.removed[i];
            sqEls[i].holeR.setAttribute('opacity', on ? '1' : '0');
            sqEls[i].rim.setAttribute('opacity', on ? '.8' : '0');
            sqEls[i].holeR.classList.remove('iso-fall');
          }
          [...markG.childNodes].forEach((n) => { if (!n.classList || !n.classList.contains('iso-fall')) n.remove(); });
          let tile = null;
          if (fallen != null && fxOn()) {
            // the square just left: a copy of the tile sits on top of the new hole, then drops away
            tile = el('rect', { x: X(fallen) + 2, y: Y(fallen) + 2, width: S - 4, height: S - 4, rx: 8, fill: (Math.floor(fallen / N) + fallen % N) % 2 ? '#dcb987' : '#f3e2c2', class: 'iso-fall' }, markG);
          }
          st.pos.forEach((i, seat) => {
            placePiece(seat, i);
            pieceEls[seat].setAttribute('opacity', st.alive[seat] ? '1' : '.4');
          });
          if (mv && TD.fx) {
            // the piece travels: a knight hops over the board, a queen slides along her line
            const inner = innerOf(mv.seat);
            const go = mv.fromPt && fxOn() ? (queenOf(mv.seat)
              ? TD.fx.move(inner, null, { from: mv.fromPt, duration: 0.4, sound: 'slide' })
              : TD.fx.arc(inner, mv.fromPt, TD.fx.where(inner), { duration: 0.42, height: 46, sound: 'place' })) : Promise.resolve();
            if (tile) TD.fx.sequence([140, () => TD.fx.capture(tile, null, { remove: true, sound: null })]);
            mv.done = go;
          }
          const lastStep = st.path[st.path.length - 1];
          if (lastStep) {
            const col = players[lastStep.seat].color;
            const ax = X(lastStep.from) + S / 2, ay = Y(lastStep.from) + S / 2;
            el('path', { d: traceD(lastStep.from, lastStep.to), fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-dasharray': '12 10', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '.75' }, markG);
            el('circle', { cx: ax, cy: ay, r: 12, fill: col, opacity: '.85' }, markG);
            el('rect', { x: X(lastStep.to) + 4, y: Y(lastStep.to) + 4, width: S - 8, height: S - 8, rx: 10, fill: 'none', stroke: col, 'stroke-width': 5, opacity: '.7' }, markG);
          }
          if (guideL && !st.over && moves.length === 0) {
            el('path', { d: traceD(guideL.from, guideL.to), fill: 'none', stroke: players[st.mover].color, 'stroke-width': 7, 'stroke-dasharray': '4 10', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: '.9', class: 'iso-guideL' }, markG);
          }
          // Chips show who is in and who is out. The move counts appear only after 🔢 Count moves, Show me.
          const showCount = countStage === 2 && !st.over;
          const fillChips = (box) => {
            TD.clear(box);
            players.forEach((p, seat) => box.appendChild(h('div', {
              class: 'iso-chip' + (!st.over && seat === st.mover ? ' active' : '') + (st.alive[seat] ? '' : ' out'), style: '--pc:' + p.color,
            }, h('span', null, p.name), st.over && seat === st.winner ? h('b', null, 'wins') : !st.alive[seat] ? h('b', null, 'out')
              : showCount ? h('b', null, st.counts[seat] + (st.counts[seat] === 1 ? ' move' : ' moves')) : null)));
          };
          fillChips(chips);
          if (sitFace) fillChips(farChips);
          let text = msg;
          msg = '';
          const k = moves.length;
          const newOuts = st.outs.filter((o) => o.after === k && k > 0);
          const outNames = (list) => list.map((o) => players[o.seat].name).join(' and ');
          if (st.over) {
            const w = players[st.winner];
            banner.set(w, w.name + ' wins!');
            const lastOut = st.outs[st.outs.length - 1];
            const loser = lastOut ? players[lastOut.seat] : null;
            // the trap: every square the loser could have jumped to, crossed out
            if (lastOut) {
              const at = st.pos[lastOut.seat], r0 = Math.floor(at / N), c0 = at % N;
              (queenOf(lastOut.seat) ? QD : KN).forEach(([dr, dc]) => {
                const r = r0 + dr, c = c0 + dc;
                if (r < 0 || c < 0 || r >= N || c >= N) return;
                const cx = X(r * N + c) + S / 2, cy = Y(r * N + c) + S / 2;
                el('circle', { cx, cy, r: 20, fill: '#fff', opacity: '.85', class: 'iso-trap' }, markG);
                el('path', { d: `M${cx - 10} ${cy - 10} L${cx + 10} ${cy + 10} M${cx + 10} ${cy - 10} L${cx - 10} ${cy + 10}`, stroke: '#c0392b', 'stroke-width': 6, 'stroke-linecap': 'round' }, markG);
              });
            }
            const trap = loser ? 'All of ' + loser.name + '’s ' + (queenOf(lastOut.seat) ? 'moves are blocked by holes, pieces or the edge. ' : 'jumps land on holes, pieces or off the board. ') : '';
            const others = newOuts.filter((o) => !lastOut || o.seat !== lastOut.seat);
            text = text || (others.length ? outNames(others) + (others.length > 1 ? ' have' : ' has') + ' no moves left. ' : '') + (trap || (newOuts.length ? outNames(newOuts) + ' has no moves left. ' : '')) + w.name + ' is the last one able to move.';
            const lost = st.outs.map((o) => players[o.seat].name);
            if (!celebrated) {
              // the board first: the winner's piece lights up, then the card
              const k = moves.length, winSeat = st.winner;
              Promise.resolve(mv && mv.done).then(() => {
                if (!st.over || moves.length !== k || !svg.isConnected || !TD.fx) return;
                TD.fx.glowLine([pieceEls[winSeat]], w.color, { sound: 'chime' });
                TD.fx.burst(pieceEls[winSeat], w.color, { n: 12, spread: 60 });
              });
              clearTimeout(endT);
              endT = setTimeout(() => {
                if (!st.over || moves.length !== k || !svg.isConnected) return;
                end(w.name + ' wins!', (lost.length ? lost.join(' and ') + ' ran out of moves. ' : '') + w.name + ' is the last one able to move, after ' + k + ' moves.', w.color, w);
              }, fxOn() ? 1300 : 300);
            }
            celebrated = true;
            TD.store.del(SAVE);
          } else {
            celebrated = false;
            const p = players[st.mover], i = st.pos[st.mover];
            banner.set(p, p.name + "'s turn");
            el('circle', { cx: X(i) + S / 2, cy: Y(i) + S / 2, r: S / 2 - 3, fill: 'none', stroke: p.color, 'stroke-width': 6, class: 'iso-sel' }, markG);
            if (showOn()) st.options.forEach((t) => {
              el('circle', { cx: X(t) + S / 2, cy: Y(t) + S / 2, r: 15, fill: p.color, opacity: '.75' }, markG);
              el('circle', { cx: X(t) + S / 2, cy: Y(t) + S / 2, r: 15, fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: '.8' }, markG);
            });
            if (!text && countStage === 1) text = 'Count your moves and theirs. Say them out loud. Then tap 🔢 Show me.';
            if (!text) {
              text = newOuts.length ? outNames(newOuts) + (newOuts.length > 1 ? ' have no moves and are out. ' : ' has no moves and is out. ') : '';
              text += showOn() ? 'Tap a dot to move your ' + word(st.mover) + '.' : 'Tap an open square to move your ' + word(st.mover) + ' there.';
              if (st.options.length === 1) text += ' Only one move left.';
            }
            // one move left: the chip and the piece pulse once in their colour, once per player per game
            if (st.options.length === 1 && !pulsed.has(st.mover)) {
              pulsed.add(st.mover);
              const seat = st.mover, kk = moves.length;
              Promise.resolve(mv && mv.done).then(() => {
                if (moves.length !== kk || !svg.isConnected || !TD.fx) return;
                TD.fx.pop(innerOf(seat), { scale: 1.15, sound: 'pick' });
                [chips, farChips].forEach((box) => { const c = box.children[seat]; if (c) TD.fx.pop(c, { scale: 1.1 }); });
              });
            }
          }
          status.textContent = text;
          if (sitFace) { farBanner.textContent = banner.textContent; farBanner.style.cssText = banner.style.cssText; farStatus.textContent = text; }
          paintCtrl();
        }

        function end(title, sub, color, winner) {
          if (ended) TD.celebrate(title, sub, color);
          else TD.gameOver({ title, sub, color, winner, players });
          ended = true;
        }

        function tap(i) {
          if (st.over) return;
          finishFx();
          const dotWord = showOn() ? 'a dot' : 'an open square';
          if (i === st.pos[st.mover]) { msg = 'That is your ' + word(st.mover) + '. Tap ' + dotWord + ' to move it.'; paint(); if (TD.fx) TD.fx.pop(innerOf(st.mover), { sound: 'tap' }); return; }
          if (!st.options.includes(i)) {
            if (TD.fx) TD.fx.shake(innerOf(st.mover), { sound: 'nope' });
            msg = st.removed[i] ? 'That square is a hole. Tap ' + dotWord + '.'
              : st.pos.includes(i) ? 'Another piece is there. Tap ' + dotWord + '.'
                : queenOf(st.mover) ? 'A queen can\'t reach there in one straight line. Tap ' + (showOn() ? 'a dot' : 'another square') + '.' : 'A knight can\'t jump there. Remember the L shape. Tap ' + (showOn() ? 'a dot' : 'another square') + '.';
            paint();
            return;
          }
          disarm();
          const seat = st.mover, from = st.pos[seat];
          const fromPt = TD.fx ? TD.fx.where(innerOf(seat)) : null;
          moves.push(i);
          countStage = 0;
          guideL = null;
          st = compute(saveObj());
          if (!st.over) save();
          paint({ seat, from, to: i, fromPt });
        }

        function undo() {
          if (!moves.length) return;
          finishFx();
          clearTimeout(endT);
          moves.pop();
          countStage = 0;
          st = compute(saveObj());
          save();
          if (TD.sound) TD.sound('tap');
          paint();
        }

        if (!st.over) save();
        paint();
        layout();
        requestAnimationFrame(layout);
        // Guided first turn: move once (the L is drawn on the board), see the hole, then the goal.
        if (isNew && !st.over && st.options.length) {
          const from0 = st.pos[st.mover], to0 = st.options[Math.floor(st.options.length / 2)];
          const cell = (i) => () => root.querySelector('.iso-cell[data-i="' + i + '"]');
          const first = players[st.mover].name, second = players[(st.mover + 1) % players.length].name;
          const steps = () => {
            guideL = { from: from0, to: to0 }; paint();
            return [
              { target: cell(to0), until: () => moves.length > 0, text: queenOf(st.mover) ? first + ' goes first. Your queen slides in a straight line. Tap the glowing square.'
                : first + ' goes first. Your knight jumps in an L: two squares one way, then one to the side. Follow the dashed L and tap the glowing square.' },
              { target: cell(from0), next: true, text: 'The square you left fell away. It is a hole now. Nobody can land on it.' },
              { target: () => svg, next: true, text: 'Run out of moves and you are out. The last one who can move wins. Your go, ' + second + '.' },
            ];
          };
          const run = () => TD.guide(steps(), { id: ID }).then(() => { if (guideL) { guideL = null; paint(); } });
          if (guideAsk) { guideAsk = false; setTimeout(run, 300); }
          else guideCard = TD.offerGuide(ID, () => { guideCard = null; run(); }) || null;
        }
      }

      setup();
      return unbind;
    },
  });
})();
