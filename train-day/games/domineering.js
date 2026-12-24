// games/domineering.js — Domineering: one player places up-and-down dominoes, the other side-to-side.
// The player who can't place on their turn loses. Pass-the-iPad, 2 players.
// Seat 0 (whoever is first in the list) places up-and-down dominoes and moves first.
(function () {
  'use strict';
  const ID = 'domineering', SAVE = ID + ':game', SHOW = ID + ':show';
  const NS = 'http://www.w3.org/2000/svg';

  // ---------- rules engine (pure) ----------
  // Who moves for move number k. With a head start, the chosen colour's first turn is two dominoes.
  function moverOf(k, players, hs) {
    let t = 0, used = false;
    for (let m = 0; ; t++) {
      const seat = t % 2;
      const twice = !used && hs >= 0 && players[seat].index === hs;
      if (twice) used = true;
      const span = twice ? 2 : 1;
      if (k < m + span) return seat;
      m += span;
    }
  }
  const cellsOf = (m, seat) => (seat === 0 ? [[m.r, m.c], [m.r + 1, m.c]] : [[m.r, m.c], [m.r, m.c + 1]]);
  function fits(g, N, r, c, seat) {
    const r2 = seat === 0 ? r + 1 : r, c2 = seat === 0 ? c : c + 1;
    return r >= 0 && c >= 0 && r2 < N && c2 < N && g[r][c] < 0 && g[r2][c2] < 0;
  }
  function legalFor(g, N, seat) {
    const out = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(g, N, r, c, seat)) out.push({ r, c });
    return out;
  }
  // save = { players, size, hs, moves: [{r,c}] }. Throws on an illegal list.
  function compute(save) {
    const N = save.size, players = save.players, hs = save.hs == null ? -1 : save.hs;
    const g = Array.from({ length: N }, () => Array(N).fill(-1));
    const seats = [];
    save.moves.forEach((m, k) => {
      const seat = moverOf(k, players, hs);
      if (!fits(g, N, m.r, m.c, seat)) throw new Error('bad move');
      cellsOf(m, seat).forEach(([r, c]) => { g[r][c] = k; });
      seats.push(seat);
    });
    const k = save.moves.length;
    const mover = moverOf(k, players, hs);
    const counts = [legalFor(g, N, 0).length, legalFor(g, N, 1).length];
    const over = counts[mover] === 0;
    return { N, g, seats, mover, counts, over, loser: over ? mover : -1, winner: over ? 1 - mover : -1, moves: save.moves };
  }
  const legal = (st) => (st.over ? [] : legalFor(st.g, st.N, st.mover));

  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('');
  };
  const DIR = ['up-and-down', 'side-to-side'];
  const ARROW = ['↕', '↔'];
  const ART = ['an', 'a'];

  const CSS = `
.game-domineering .dm-status { display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 700; color: var(--muted); min-height: 2.6em; margin: -4px 0 6px; font-size: .98rem; line-height: 1.3; }
.game-domineering .dm-wrap { display: flex; justify-content: center; }
.game-domineering .dm-svg { display: block; height: auto; max-width: 100%; touch-action: manipulation; }
.game-domineering .dm-cell { cursor: pointer; }
.game-domineering .dm-prev { opacity: .9; }
.game-domineering .dm-counts { display: flex; gap: 8px; justify-content: center; margin-bottom: 8px; flex-wrap: wrap; }
.game-domineering .dm-count { --pc: #888; border: 3px solid var(--pc); border-radius: 12px; padding: 3px 10px; background: #fff; font-weight: 800; font-size: .92rem; display: flex; gap: 6px; align-items: center; }
.game-domineering .dm-count b { color: var(--pc); font-size: 1.1rem; }
.game-domineering .dm-count.active { background: color-mix(in srgb, var(--pc) 12%, white); box-shadow: 0 3px 0 var(--pc); }
.game-domineering .dm-ctrl { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; margin-top: 12px; }
.game-domineering .dm-ctrl .btn { min-height: 46px; padding: 8px 16px; }
.game-domineering .btn.tgl.on { background: #dcecf0; }
.game-domineering .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; box-shadow: 0 3px 0 #a73a18; }
.game-domineering .dm-resume { max-width: 520px; margin: 0 auto 14px; }
.game-domineering .dm-opt h3 { margin-top: 4px; }
.game-domineering .dm-opt p { margin-bottom: 6px; }
.game-domineering .dm-count b { color: color-mix(in srgb, var(--pc) 78%, black); line-height: 1; }
.game-domineering .dm-count { min-height: 34px; }
.game-domineering .btn.tgl.on { border-color: var(--rail); box-shadow: 0 3px 0 var(--rail); }
/* Face to face: the far player's banner and status sit above the board, turned to face them; the near player's
   sit below the board. */
.game-domineering .dm-far { display: none; }
.game-domineering .td-lay.face > .dm-far { display: block; transform: rotate(180deg); margin-bottom: 8px; }
.game-domineering .dm-far .turn { margin-bottom: 4px; }
@media not all and (orientation: landscape) and (min-width: 900px) {
  .game-domineering .td-lay.face > .dm-far { order: -1; }
  .game-domineering .td-lay.face > .td-board { order: 0; }
  .game-domineering .td-lay.face > .td-side { order: 1; margin-top: 8px; }
  .game-domineering .td-lay.face > .td-bot { order: 2; }
}
@media (orientation: landscape) and (min-width: 900px) {
  .game-domineering .td-lay.face { grid-template-rows: auto auto 1fr; grid-template-areas: "board far" "board side" "board bot"; }
  .game-domineering .td-lay.face > .dm-far { grid-area: far; }
}
.game-domineering .dm-far .dm-counts { margin-bottom: 4px; }
.game-domineering .dm-far .dm-status { min-height: 2.4em; margin: 0 0 2px; }
.game-domineering .dm-farctl { margin-top: 0; min-height: 46px; }
.game-domineering .dm-farctl.off { visibility: hidden; }
@media (orientation: landscape) and (min-width: 900px) {
  main#app:has(> .game-domineering) { max-width: 1180px; }
  .game-domineering .td-bot .dm-ctrl { display: grid; grid-template-columns: 1fr 1fr; }
  .game-domineering .td-bot .dm-ctrl .btn { width: 100%; padding: 8px 8px; }
  .game-domineering .td-lay.face { grid-template-rows: 1fr auto auto; }
  .game-domineering .td-lay.face > .dm-far { align-self: start; }
  .game-domineering .td-lay.face > .td-side { align-self: end; }
}
.game-domineering .dm-gd { display: flex; align-items: center; gap: 10px; font-weight: 700; min-height: 44px; cursor: pointer; margin-top: 10px; }
.game-domineering .dm-gd input { width: 24px; height: 24px; accent-color: var(--leaf); flex: none; }
@media (orientation: landscape) and (min-width: 900px) {
  .game-domineering .dm-lay .turn { font-size: 1.1rem; }
  .game-domineering .dm-chips, .game-domineering .dm-counts { justify-content: flex-start; }
  .game-domineering .dm-status { justify-content: flex-start; text-align: left; min-height: 4em; margin: 2px 0 6px; }
  .game-domineering .dm-ctrl { justify-content: flex-start; margin-top: 4px; }
  .game-domineering .dm-lay .game-over { text-align: left; }
  .game-domineering .dm-lay .game-over .row { justify-content: flex-start; }
}
@media (max-width: 520px) {
  .game-domineering .dm-wrap { margin: 0 -10px; }
  .game-domineering .dm-ctrl { gap: 6px; }
  .game-domineering .dm-ctrl .btn { padding: 7px 9px; font-size: .86rem; }
  .game-domineering .dm-count { font-size: .85rem; }
}
svg.rd-domineering, .rules-body svg.rd-domineering { display: block; width: 100%; max-width: 300px; height: auto; margin: 10px auto 2px; }
.rdc-domineering { font-size: .9rem; color: var(--muted); text-align: center; margin-bottom: 10px; }
`;
  const injectCSS = () => {
    if (document.getElementById('css-' + ID)) return;
    const s = document.createElement('style');
    s.id = 'css-' + ID; s.textContent = CSS;
    document.head.appendChild(s);
  };
  if (document.head) injectCSS(); // also styles the rules diagrams when the manual is opened first

  // Rules diagram: a 4x4 board near the end of a game.
  function diagram(dominoes, opts) {
    const N = 4, S = 44, P = 10, W = N * S + 2 * P;
    let s = `<svg class="rd-domineering" viewBox="0 0 ${W} ${W}" xmlns="${NS}" role="img" aria-label="${opts.label}">`;
    s += `<rect x="0" y="0" width="${W}" height="${W}" rx="12" fill="#b9874c"/>`;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const hl = opts.free && opts.free.some(([a, b]) => a === r && b === c);
      s += `<rect x="${P + c * S + 2}" y="${P + r * S + 2}" width="${S - 4}" height="${S - 4}" rx="6" fill="${hl ? '#fff3cf' : '#efdcbc'}" stroke="${hl ? '#f2b632' : 'none'}" stroke-width="3"/>`;
    }
    dominoes.forEach(([r, c, v, color]) => {
      const w = v ? S - 6 : 2 * S - 6, hh = v ? 2 * S - 6 : S - 6;
      const x = P + c * S + 3, y = P + r * S + 3;
      s += `<rect x="${x}" y="${y + 3}" width="${w}" height="${hh}" rx="9" fill="#000" opacity=".2"/>`;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="9" fill="${color}" stroke="${shade(color, -0.3)}" stroke-width="2"/>`;
      s += v ? `<line x1="${x + 8}" y1="${y + hh / 2}" x2="${x + w - 8}" y2="${y + hh / 2}" stroke="#fff" stroke-width="2" opacity=".6"/>`
        : `<line x1="${x + w / 2}" y1="${y + 8}" x2="${x + w / 2}" y2="${y + hh - 8}" stroke="#fff" stroke-width="2" opacity=".6"/>`;
    });
    return s + '</svg>';
  }
  const O = '#e4572e', G = '#2a9d8f';
  const DIAG = diagram([[0, 0, 1, O], [0, 1, 0, G], [1, 1, 0, G], [2, 0, 1, O], [3, 1, 0, G], [0, 3, 1, O], [2, 3, 1, O]],
    { label: 'Near the end of a game', free: [[2, 1], [2, 2]] });

  TD.register({
    id: ID,
    title: 'Domineering',
    icon: '🧱',
    kind: 'board',
    players: '2',
    time: '5 min',
    blurb: 'One player places dominoes up and down, the other side to side. Run out of room and you lose.',
    skills: ['strategy', 'logic'],
    coach: [
      'Count how many places you can still put a domino. Now count for the other player.',
      'Can you place a domino that blocks two of their spots at once?',
      'Is there a gap only you can use? Save it for later.',
      'Which empty space will be gone soonest? Should you use it now?',
      'If you play here, how many spots does the other player lose?',
      'Look at the edges. Are there safe spots only you can fill?',
    ],
    debrief: [
      'When did one player start to run out of room?',
      'Did anyone save a safe spot for the end? Did it help?',
      'Which move blocked the most spots for the other player?',
      'Is it better to place up-and-down or side-to-side on this board? What do you think?',
    ],
    rules: `
      <h3>Goal</h3>
      <p class="goal">Be the last player who can still put down a domino.</p>
      <h3>Setting up</h3>
      <p>Two players share this iPad. A <b>domino</b> covers two squares side by side. The first player always places <b>up and down</b> ↕. The other player always places <b>side to side</b> ↔.</p>
      <h3>On your turn</h3>
      <ol>
        <li>Look at the coloured bar. It says whose turn it is and which way.</li>
        <li>Tap an empty square. A see-through domino with a ✓ appears.</li>
        <li>Like it? Tap the see-through domino again to put it down.</li>
        <li>Want a different spot? Tap another square instead.</li>
        <li>Pass the iPad to the other player.</li>
      </ol>
      <p>Dominoes can't overlap or hang off the edge. They never move again.</p>
      <h3>How to win</h3>
      <p class="win">No room for your domino on your turn? You lose.</p>
      <h3>Picture</h3>
      ${DIAG}
      <p class="rdc-domineering">Orange goes up and down. Green goes side to side. Only the two yellow squares are empty.</p>
      <p>It is green's turn. Green fills the two yellow squares. Now orange needs two empty squares, one above the other. There are none. Orange loses and green wins.</p>
      <hr>
      <h3>Tips</h3>
      <ul>
        <li>Count the places left for each of you. Keep yours bigger. Tap <b>🔢 Count places</b>, say your counts out loud, then tap again to check.</li>
        <li>With Show moves on, squares where your domino can't fit are greyed. A "−2" shows when your domino took two of the other player's places.</li>
        <li>One domino can block two of the other player's places. Look for those.</li>
        <li>Find a gap only your domino fits. Save it for the end.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>Let the child go first. Going first usually helps. For more help, pick her name under Head start. Her first turn is then two dominoes.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Swap jobs halfway on paper. After 6 dominoes each, swap directions.</li>
        <li>Draw your own board on squared paper, like an L or a plus. Which shapes help up-and-down?</li>
      </ul>
      <h3>Fun fact</h3>
      <p>Göran Andersson invented Domineering around 1973. Mathematicians love it. The board splits into small parts, and each part is a little game. They add these little games like numbers.</p>
      <h3>Sitting and first game</h3>
      <p><b>Face to face</b> (on the setup screen): lay the iPad flat between you. The top player's banner, places and Take back are turned to face them. Dominoes look the same way round from both sides. Play again keeps everyone in their seat. First game? Tick <b>👋 Show me how</b> for a guided turn.</p>
      <h3>Take back and saving</h3>
      <p>Tap <b>↶ Take back</b> twice to take back the last domino. If you close the app, tap Continue next time.</p>`,

    engine: { compute, legal, moverOf, legalFor },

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
      // Show moves for everyone, for one player, or for nobody. Older versions kept on/off.
      let showFor = TD.store.get(ID + ':aid', showMoves ? 'all' : 'none');
      let size = TD.store.get(ID + ':size', 6);
      let hs = TD.store.get(ID + ':hs', -1);

      const loadSaved = () => {
        const s = TD.store.get(SAVE, null);
        if (!s || !Array.isArray(s.players) || s.players.length !== 2 || !Array.isArray(s.moves) || !s.moves.length || ![6, 8].includes(s.size)) return null;
        try { if (compute(s).over) return null; } catch (e) { return null; }
        return s;
      };

      function setup(force) {
        unbind();
        TD.clear(root);
        const saved = force ? null : loadSaved();
        if (saved) {
          // the resume card alone; New game opens the setup form
          const st0 = compute(saved), p0 = saved.players[st0.mover];
          root.appendChild(h('div', { class: 'setup card dm-resume' },
            h('h2', null, 'A game is still going'),
            h('p', null, saved.players.map((p) => p.name).join(' vs ') + '. ' + saved.moves.length + ' dominoes on the ' + saved.size + ' by ' + saved.size + ' board. ' + p0.name + '’s turn (' + DIR[st0.mover] + ' ' + ARROW[st0.mover] + ').'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary big', onclick: () => play(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(true); } }, 'New game'))));
          return;
        }
        const sizeSeg = h('div', { class: 'seg' }), hsSeg = h('div', { class: 'seg' });
        let names = TD.names();
        const drawOpts = () => {
          TD.clear(sizeSeg);
          [[6, '6 by 6'], [8, '8 by 8']].forEach(([n, l]) => sizeSeg.appendChild(h('button', {
            class: 'seg-btn' + (n === size ? ' on' : ''), onclick: () => { size = n; TD.store.set(ID + ':size', n); drawOpts(); },
          }, l)));
          TD.clear(hsSeg);
          [[-1, 'Nobody'], [0, names[0]], [1, names[1]]].forEach(([v, l]) => hsSeg.appendChild(h('button', {
            class: 'seg-btn' + (v === hs ? ' on' : ''), onclick: () => { hs = v; TD.store.set(ID + ':hs', v); drawOpts(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, l || 'Player ' + (v + 1))));
        };
        drawOpts();
        const faceSeg = h('div', { class: 'seg' });
        const drawFace = () => {
          TD.clear(faceSeg);
          [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, l]) => faceSeg.appendChild(h('button', {
            class: 'seg-btn' + (face === v ? ' on' : ''), onclick: () => { face = v; TD.store.set(ID + ':face', v); drawFace(); },
          }, l)));
        };
        drawFace();
        const gd = h('input', { type: 'checkbox' });
        gd.checked = guideAsk;
        gd.addEventListener('change', () => { guideAsk = gd.checked; });
        const extra = h('div', { class: 'dm-opt' },
          h('p', { class: 'small muted' }, 'The first player places up and down ↕. The second places side to side ↔.'),
          h('h3', null, 'Board'), sizeSeg,
          h('h3', { class: 'mt' }, 'Head start'),
          h('p', { class: 'small muted' }, 'The player you pick places two dominoes on their first turn.'), hsSeg,
          h('h3', { class: 'mt' }, 'How are you sitting?'), faceSeg,
          h('p', { class: 'small muted' }, 'Face to face: lay the iPad flat between you. The second player sits at the top. Their banner is turned to face them.'),
          h('label', { class: 'dm-gd' }, gd, h('span', null, '👋 Show me how: start with a guided turn')));
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra }, (ps) => {
          TD.store.del(SAVE);
          play({ players: ps, size, hs, moves: [], face, farName: face ? ps[1].name : undefined }, true);
        });
        root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { names[i] = inp.value.trim(); drawOpts(); }));
      }

      function play(game, isNew) {
        unbind();
        TD.clear(root);
        window.scrollTo(0, 0);
        const { players, size: N } = game;
        const hsSlot = game.hs == null ? -1 : game.hs;
        const sitFace = !!game.face;
        // face to face: the person at the top, by name (older saves: the second player), so Play again keeps the seats
        const farName = sitFace ? (players.some((p) => p.name === game.farName) ? game.farName : players[1].name) : undefined;
        const farSeat = sitFace ? players.findIndex((p) => p.name === farName) : -1;
        const moves = game.moves.slice();
        const saveObj = () => ({ players, size: N, hs: hsSlot, moves, face: sitFace, farName });
        let st = compute(saveObj()), celebrated = st.over, ended = false, preview = null, msg = '';
        const save = () => TD.store.set(SAVE, saveObj());
        const aidOpts = ['all'].concat(players.map((p) => p.name), ['none']);
        if (!aidOpts.includes(showFor)) showFor = 'all';
        const showOn = () => !st.over && (showFor === 'all' || showFor === players[st.mover].name);
        let countStage = 0; // 🔢 Count places: 0 hidden, 1 "count out loud", 2 numbers shown. Resets after every domino.

        const S = 100, P = 22, W = N * S + 2 * P;
        const el = (tag, attrs, parent) => {
          const e = document.createElementNS(NS, tag);
          for (const k in attrs) e.setAttribute(k, attrs[k]);
          if (parent) parent.appendChild(e);
          return e;
        };
        const svg = el('svg', { viewBox: `0 0 ${W} ${W}`, class: 'dm-svg', role: 'img', 'aria-label': 'Domineering board' });
        const defs = el('defs', {}, svg);
        const wood = el('linearGradient', { id: 'dm-wood', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
        el('stop', { offset: '0', 'stop-color': '#c99a5e' }, wood);
        el('stop', { offset: '1', 'stop-color': '#9e6c36' }, wood);
        const sq = el('linearGradient', { id: 'dm-sq', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
        el('stop', { offset: '0', 'stop-color': '#f6e7cb' }, sq);
        el('stop', { offset: '1', 'stop-color': '#e6cfa6' }, sq);
        const grain = el('pattern', { id: 'dm-grain', width: 120, height: 60, patternUnits: 'userSpaceOnUse' }, defs);
        el('path', { d: 'M0 14 C30 8 60 20 120 12 M0 34 C40 28 80 42 120 30 M0 52 C30 48 70 58 120 50', fill: 'none', stroke: '#7a4c1e', 'stroke-width': 2, opacity: '.18' }, grain);
        const sh = el('filter', { id: 'dm-sh', x: '-10%', y: '-10%', width: '130%', height: '130%' }, defs);
        el('feDropShadow', { dx: 0, dy: 5, stdDeviation: 4, 'flood-color': '#3a2410', 'flood-opacity': '.4' }, sh);
        // soft grey hatch for squares where the mover's domino can't fit (Show moves)
        const hatch = el('pattern', { id: 'dm-hatch', width: 16, height: 16, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
        el('rect', { x: 0, y: 0, width: 16, height: 16, fill: '#8a7a66', opacity: '.18' }, hatch);
        el('line', { x1: 0, y1: 0, x2: 0, y2: 16, stroke: '#5e5040', 'stroke-width': 5, opacity: '.32' }, hatch);
        players.forEach((p, i) => {
          const g = el('linearGradient', { id: 'dm-d' + i, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
          el('stop', { offset: '0', 'stop-color': shade(p.color, 0.25) }, g);
          el('stop', { offset: '1', 'stop-color': shade(p.color, -0.12) }, g);
        });

        el('rect', { x: 0, y: 0, width: W, height: W, rx: 24, fill: 'url(#dm-wood)' }, svg);
        el('rect', { x: 0, y: 0, width: W, height: W, rx: 24, fill: 'url(#dm-grain)' }, svg);
        el('rect', { x: P - 6, y: P - 6, width: N * S + 12, height: N * S + 12, rx: 12, fill: '#6e4520', opacity: '.55' }, svg);
        const cellG = el('g', {}, svg);
        const tintG = el('g', { 'pointer-events': 'none' }, svg);
        const domG = el('g', { 'pointer-events': 'none' }, svg);
        const prevG = el('g', { 'pointer-events': 'none' }, svg);
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          el('rect', { x: P + c * S + 3, y: P + r * S + 3, width: S - 6, height: S - 6, rx: 10, fill: 'url(#dm-sq)', 'pointer-events': 'none' }, cellG);
          el('rect', { x: P + c * S + 3, y: P + r * S + 3, width: S - 6, height: S - 6, rx: 10, fill: 'url(#dm-grain)', opacity: '.5', 'pointer-events': 'none' }, cellG);
          const hit = el('rect', { x: P + c * S, y: P + r * S, width: S, height: S, fill: 'transparent', class: 'dm-cell', 'data-r': r, 'data-c': c }, cellG);
          hit.addEventListener('click', () => tap(r, c));
        }

        const drawDomino = (parent, m, seat, opts) => {
          const v = seat === 0;
          const x = P + m.c * S + 5, y = P + m.r * S + 5;
          const w = v ? S - 10 : 2 * S - 10, hh = v ? 2 * S - 10 : S - 10;
          const color = players[seat].color, dk = shade(color, -0.35);
          const g = el('g', { class: opts.cls || '' }, parent);
          if (!opts.ghost) g.setAttribute('filter', 'url(#dm-sh)');
          el('rect', { x, y, width: w, height: hh, rx: 16, fill: opts.ghost ? color : `url(#dm-d${seat})`, stroke: dk, 'stroke-width': 3, opacity: opts.ghost ? (opts.faint ? '.3' : '.45') : '1', 'stroke-dasharray': opts.ghost ? '10 7' : 'none' }, g);
          if (!opts.ghost) {
            el('rect', { x: x + 6, y: y + 5, width: w - 12, height: Math.min(hh, w) * 0.22, rx: 8, fill: '#fff', opacity: '.22' }, g);
            if (v) el('line', { x1: x + 14, y1: y + hh / 2, x2: x + w - 14, y2: y + hh / 2, stroke: dk, 'stroke-width': 3, opacity: '.6' }, g);
            else el('line', { x1: x + w / 2, y1: y + 14, x2: x + w / 2, y2: y + hh - 14, stroke: dk, 'stroke-width': 3, opacity: '.6' }, g);
            // one pip in each half
            const halves = v ? [[x + w / 2, y + hh / 4], [x + w / 2, y + (3 * hh) / 4]] : [[x + w / 4, y + hh / 2], [x + (3 * w) / 4, y + hh / 2]];
            halves.forEach(([px, py]) => el('circle', { cx: px, cy: py, r: 8, fill: '#fff', opacity: '.75' }, g));
            if (opts.last) el('circle', { cx: x + w / 2, cy: y + hh / 2, r: 9, fill: '#fff', stroke: '#23303a', 'stroke-width': 3 }, g);
          } else if (!opts.faint) {
            // a tick in a small white circle: "tap to put it down", the same from both sides of the table
            const cx = x + w / 2, cy = y + hh / 2;
            el('circle', { cx, cy, r: 22, fill: '#fff', stroke: dk, 'stroke-width': 3 }, g);
            el('path', { d: `M${cx - 11} ${cy + 1} L${cx - 3} ${cy + 9} L${cx + 12} ${cy - 8}`, fill: 'none', stroke: '#23303a', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
          }
          return g;
        };

        const banner = TD.turnBanner();
        const counts = h('div', { class: 'dm-counts' });
        const status = h('div', { class: 'dm-status', 'aria-live': 'polite' });
        const wrap = h('div', { class: 'dm-wrap' }, svg);
        const ctrl = h('div', { class: 'dm-ctrl' });
        // Stacked on a phone and in portrait; on a landscape iPad the board sits left at full height (style.css .td-lay).
        wrap.classList.add('td-board');
        // face to face: the far player's banner, chips, status and their own Take back, turned to face them
        const farBanner = TD.turnBanner(), farStatus = h('div', { class: 'dm-status' }), farCounts = h('div', { class: 'dm-counts' }), farCtrl = h('div', { class: 'dm-ctrl dm-farctl' });
        root.appendChild(h('div', { class: 'td-lay dm-lay' + (sitFace ? ' face' : '') },
          sitFace ? h('div', { class: 'dm-far' }, farBanner, farCounts, farStatus, farCtrl) : null,
          h('div', { class: 'td-side' }, banner, counts, status),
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
            ctrl.appendChild(h('button', { class: 'btn primary', onclick: () => play({ players: next, size: N, hs: hsSlot, moves: [], face: sitFace, farName }) }, 'Play again (' + next[0].name + ' first)'));
            ctrl.appendChild(undoBtn('undo'));
            ctrl.appendChild(h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(true); } }, 'Change players'));
          } else {
            ctrl.appendChild(undoBtn('undo'));
            ctrl.appendChild(h('button', {
              class: 'btn ghost' + (countStage ? ' tgl on' : ''),
              onclick: () => { countStage = (countStage + 1) % 3; if (TD.sound) TD.sound('tap'); paint(); },
            }, countStage === 0 ? '🔢 Count places' : countStage === 1 ? '🔢 Show me' : '🔢 Hide'));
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

        const fxOn = () => !!(TD.fx && !TD.fx.still());
        let endT = 0, landing = null, blocked = null;
        // blocked: { n, m, seat } after a domino that took 2 or more of the other player's places (Show moves on)
        function paint(animateLast) {
          if (TD.fx) TD.fx.unglow(svg);
          TD.clear(domG); TD.clear(tintG); TD.clear(prevG);
          let newest = null;
          moves.forEach((m, k) => {
            const g = drawDomino(domG, m, st.seats[k], { last: k === moves.length - 1 });
            if (k === moves.length - 1) newest = g;
          });
          // the domino just put down lands on the board
          landing = animateLast && newest && TD.fx ? TD.fx.land(newest, { sound: 'place' }) : null;
          // Chips show the name and the direction. The counts appear after 🔢 Count places, Show me, and at the end.
          const showCount = countStage === 2 || st.over;
          const fillCounts = (box) => {
            TD.clear(box);
            players.forEach((p, seat) => box.appendChild(h('div', { class: 'dm-count' + (!st.over && seat === st.mover ? ' active' : ''), style: '--pc:' + p.color },
              h('span', null, p.name + ' ' + ARROW[seat]), showCount ? h('b', null, st.counts[seat] + (st.counts[seat] === 1 ? ' place' : ' places')) : null)));
          };
          fillCounts(counts);
          if (sitFace) fillCounts(farCounts);
          let text = msg;
          msg = '';
          if (st.over) {
            const w = players[st.winner], l = players[st.loser];
            banner.set(w, w.name + ' wins!');
            const wl = st.counts[st.winner];
            text = l.name + ' has no room for ' + ART[st.loser] + ' ' + DIR[st.loser] + ' domino. ' + w.name + ' still had ' + wl + (wl === 1 ? ' place. ' : ' places. ') + l.name + ' had none.';
            // the end board: every empty square outlined, and the winner's spare places as dashed dominoes
            for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (st.g[r][c] < 0)
              el('rect', { x: P + c * S + 6, y: P + r * S + 6, width: S - 12, height: S - 12, rx: 10, fill: 'none', stroke: '#fff', 'stroke-width': 4, class: 'dm-empty' }, tintG);
            legalFor(st.g, N, st.winner).forEach((m) => drawDomino(prevG, m, st.winner, { ghost: true, faint: true, cls: 'dm-spare' }));
            if (!celebrated) {
              // the board first: the last domino lights up in the winner's colour, then the card
              const k = moves.length, last = newest;
              Promise.resolve(landing).then(() => {
                if (!st.over || moves.length !== k || !svg.isConnected || !TD.fx || !last || !last.isConnected) return;
                TD.fx.glowLine([last], w.color, { sound: 'chime' });
                TD.fx.burst(last, w.color, { n: 12, spread: 60 });
              });
              clearTimeout(endT);
              endT = setTimeout(() => {
                if (!st.over || moves.length !== k || !svg.isConnected) return;
                end(w.name + ' wins!', l.name + ' had no room left for ' + ART[st.loser] + ' ' + DIR[st.loser] + ' domino. ' + w.name + ' still had ' + wl + (wl === 1 ? ' place' : ' places') + ', after ' + k + ' dominoes.', w.color, w);
              }, fxOn() ? 1200 : 300);
            }
            celebrated = true;
            TD.store.del(SAVE);
          } else {
            celebrated = false;
            const p = players[st.mover];
            const k = moves.length;
            const first2 = moverOf(k + 1, players, hsSlot) === st.mover;
            const second2 = k > 0 && moverOf(k - 1, players, hsSlot) === st.mover;
            banner.set(p, p.name + "'s turn: " + DIR[st.mover] + ' ' + ARROW[st.mover]);
            if (showOn()) {
              // Show moves: squares where the mover's domino can't go get a soft hatch; the rest stay plain
              const fitsHere = new Set();
              legal(st).forEach((m) => cellsOf(m, st.mover).forEach(([r, c]) => fitsHere.add(r * N + c)));
              for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
                if (st.g[r][c] >= 0 || fitsHere.has(r * N + c)) continue;
                el('rect', { x: P + c * S + 3, y: P + r * S + 3, width: S - 6, height: S - 6, rx: 10, fill: 'url(#dm-hatch)', class: 'dm-nofit' }, tintG);
              }
            }
            if (preview) {
              drawDomino(prevG, preview, st.mover, { ghost: true, cls: 'dm-prev' });
              if (!text) text = 'Tap the see-through domino to put it down, or tap another square.';
            }
            if (!text && countStage === 1) text = 'Count the places each of you can still put a domino. Say them out loud. Then tap 🔢 Show me.';
            if (!text) text = first2 ? 'Head start: you place two dominoes in a row. Tap an empty square.' : second2 ? 'Head start: now place your second domino. Tap an empty square.' : 'Tap an empty square to try a domino there.';
          }
          // after a domino that took 2 or more of the other player's places: a small "−2" in their colour
          if (blocked && animateLast && newest) {
            const bb = blocked; blocked = null;
            const m = moves[moves.length - 1], v = st.seats[moves.length - 1] === 0;
            const cx = P + m.c * S + (v ? S / 2 : S), cy = P + m.r * S + (v ? S : S / 2);
            const t = el('text', { x: cx, y: cy - 40, 'text-anchor': 'middle', 'font-size': 46, 'font-weight': 900, fill: players[bb.seat].color, stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', class: 'dm-minus', 'pointer-events': 'none' }, prevG);
            t.textContent = '−' + bb.n;
            const gone = () => { if (t.isConnected) t.remove(); };
            if (fxOn() && window.gsap) window.gsap.fromTo(t, { y: 0, opacity: 1 }, { y: -30, opacity: 0, duration: 0.8, delay: 0.25, ease: 'power1.in', onComplete: gone });
            else setTimeout(gone, 900);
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

        function tap(r, c) {
          if (st.over) return;
          if (TD.fx && TD.fx.busy()) TD.fx.skip();
          const seat = st.mover;
          if (preview && cellsOf(preview, seat).some(([a, b]) => a === r && b === c)) {
            disarm();
            const before = st.counts[1 - seat], aid = showOn();
            moves.push(preview);
            preview = null;
            countStage = 0;
            st = compute(saveObj());
            const took = before - st.counts[1 - seat];
            blocked = aid && took >= 2 ? { n: took, seat: 1 - seat } : null;
            if (!st.over) save();
            paint(true);
            return;
          }
          let m = null;
          if (fits(st.g, N, r, c, seat)) m = { r, c };
          else if (seat === 0 && fits(st.g, N, r - 1, c, seat)) m = { r: r - 1, c };
          else if (seat === 1 && fits(st.g, N, r, c - 1, seat)) m = { r, c: c - 1 };
          if (!m) {
            preview = null;
            msg = st.g[r][c] >= 0 ? 'That square is taken. Tap an empty square.' : 'No room for ' + ART[seat] + ' ' + DIR[seat] + ' domino there. Tap another empty square.';
            paint();
            // a gentle shake on the domino under the finger says "taken"; an empty square with no room just says why
            const x = P + c * S + S / 2, y = P + r * S + S / 2;
            const under = st.g[r][c] >= 0 ? [...domG.children].find((g) => { const bb = g.getBBox(); return x > bb.x && x < bb.x + bb.width && y > bb.y && y < bb.y + bb.height; }) : null;
            if (under && TD.fx) TD.fx.shake(under, { sound: 'nope' }); else if (TD.sound) TD.sound('nope');
            return;
          }
          preview = m;
          paint();
          const ghost = prevG.firstChild;
          if (ghost && TD.fx) TD.fx.pop(ghost, { scale: 1.06, sound: 'tap' });
        }

        function undo() {
          if (!moves.length) return;
          if (TD.fx && TD.fx.busy()) TD.fx.skip();
          clearTimeout(endT);
          moves.pop();
          preview = null;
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
        // Guided first turn: try a square, put the domino down, then the goal. Step 2 points at the see-through domino
        // itself, so the ring covers both of its squares and the bubble sits clear of it.
        if (isNew && !st.over) {
          const seat = st.mover, r0 = Math.floor(N / 2) - 1, c0 = Math.floor(N / 2) - 1;
          const cell = () => root.querySelector('.dm-cell[data-r="' + r0 + '"][data-c="' + c0 + '"]');
          const ghost = () => root.querySelector('.dm-prev');
          const steps = () => [
            { target: cell, until: () => !!preview || moves.length > 0, text: players[seat].name + ' places ' + DIR[seat] + ' ' + ARROW[seat] + '. Tap the glowing square.' },
            { target: ghost, until: () => moves.length > 0, text: 'A see-through domino shows where it would go. Tap it again to put it down.' },
            { target: () => svg, next: true, text: players[1 - seat].name + ' places ' + DIR[1 - seat] + ' ' + ARROW[1 - seat] + '. If you have no room on your turn, you lose. Your go, ' + players[1 - seat].name + '.' },
          ];
          if (guideAsk) { guideAsk = false; setTimeout(() => TD.guide(steps(), { id: ID }), 300); }
          else guideCard = TD.offerGuide(ID, () => { guideCard = null; TD.guide(steps(), { id: ID }); }) || null;
        }
      }

      setup();
      return unbind;
    },
  });
})();
