// games/morris.js — Nine Men's Morris (and a quick Three Men's Morris), 2 players, pass-the-iPad.
// Points are numbered; the board is drawn from the adjacency list, so both boards share one renderer.
(function () {
  'use strict';

  // ---------- boards ----------
  // nine: point 8k+j, ring k (0 outer, 1 middle, 2 inner), j = 0..7 clockwise from the top-left corner.
  function makeBoard(kind) {
    const pts = [], adj = [], mills = [];
    if (kind === 'nine') {
      for (let k = 0; k < 3; k++) {
        const o = k, f = 6 - k;
        [[o, o], [3, o], [f, o], [f, 3], [f, f], [3, f], [o, f], [o, 3]].forEach((p) => pts.push(p));
      }
      for (let i = 0; i < 24; i++) adj.push([]);
      const link = (a, b) => { adj[a].push(b); adj[b].push(a); };
      for (let k = 0; k < 3; k++) for (let j = 0; j < 8; j++) link(8 * k + j, 8 * k + ((j + 1) % 8));
      for (const j of [1, 3, 5, 7]) { link(j, 8 + j); link(8 + j, 16 + j); }
      for (let k = 0; k < 3; k++) for (const j of [0, 2, 4, 6]) mills.push([8 * k + j, 8 * k + j + 1, 8 * k + ((j + 2) % 8)]);
      for (const j of [1, 3, 5, 7]) mills.push([j, 8 + j, 16 + j]);
      return { pts, adj, mills, pieces: 9, fly: true };
    }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) pts.push([c * 3, r * 3]);
    for (let i = 0; i < 9; i++) {
      const r = Math.floor(i / 3), c = i % 3, a = [];
      if (r > 0) a.push(i - 3);
      if (r < 2) a.push(i + 3);
      if (c > 0) a.push(i - 1);
      if (c < 2) a.push(i + 1);
      adj.push(a);
    }
    for (let k = 0; k < 3; k++) { mills.push([3 * k, 3 * k + 1, 3 * k + 2]); mills.push([k, k + 3, k + 6]); }
    return { pts, adj, mills, pieces: 3, fly: false };
  }

  // ---------- pictures for the rules manual ----------
  const COL = ['#e4572e', '#2a9d8f'];
  function pic(kind, pieces, opts, label) {
    const B = makeBoard(kind), U = 40, M = 26, SZ = 6 * U + 2 * M;
    const X = (i) => M + B.pts[i][0] * U, Y = (i) => M + B.pts[i][1] * U;
    let o = `<svg viewBox="0 0 ${SZ} ${SZ}" class="rd-morris" role="img" aria-label="${label}">`;
    o += '<defs><marker id="mor-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#ffd23f"/></marker></defs>';
    o += `<rect x="3" y="3" width="${SZ - 6}" height="${SZ - 6}" rx="16" fill="#c98b4f" stroke="#6e4020" stroke-width="3"/>`;
    for (let a = 0; a < B.adj.length; a++) for (const b of B.adj[a]) if (a < b) o += `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" stroke="#4a2a12" stroke-width="3.5"/>`;
    for (let i = 0; i < B.pts.length; i++) o += `<circle cx="${X(i)}" cy="${Y(i)}" r="5" fill="#4a2a12"/>`;
    (opts.dots || []).forEach((i) => { o += `<circle cx="${X(i)}" cy="${Y(i)}" r="10" fill="${COL[0]}" fill-opacity=".6" stroke="#fff" stroke-width="2.5"/>`; });
    for (const [i, p] of Object.entries(pieces)) {
      o += `<circle cx="${X(i) + 1}" cy="${Y(i) + 2.5}" r="14" fill="#000" fill-opacity=".2"/><circle cx="${X(i)}" cy="${Y(i)}" r="14" fill="${COL[p]}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/><ellipse cx="${X(i) - 4}" cy="${Y(i) - 5}" rx="5" ry="3" fill="#fff" fill-opacity=".45"/>`;
    }
    (opts.rings || []).forEach((i) => { o += `<circle cx="${X(i)}" cy="${Y(i)}" r="18" fill="none" stroke="#ffd23f" stroke-width="3.5"/>`; });
    (opts.safe || []).forEach((i) => { o += `<text x="${X(i)}" y="${Y(i) + 5}" text-anchor="middle" font-size="14">🔒</text>`; });
    if (opts.arrow) {
      const [a, b] = opts.arrow;
      const dx = X(b) - X(a), dy = Y(b) - Y(a), L = Math.hypot(dx, dy);
      o += `<line x1="${X(a) + dx / L * 16}" y1="${Y(a) + dy / L * 16}" x2="${X(b) - dx / L * 20}" y2="${Y(b) - dy / L * 20}" stroke="#ffd23f" stroke-width="5" marker-end="url(#mor-arrow)"/>`;
    }
    return o + '</svg>';
  }
  // Moves: orange piece at 9 is chosen; it can go to the empty points next to it along a line.
  const movePic = pic('nine', { 9: 0, 1: 1, 17: 1, 10: 0 }, { rings: [9], dots: [8] }, 'The dots show where the chosen piece can go');
  // Mill: orange slides 3 -> 2 and makes a row of three along the top. Green 16, 17, 18 are in a mill, so they are safe.
  const millPic = pic('nine', { 0: 0, 1: 0, 3: 0, 16: 1, 17: 1, 18: 1, 7: 1, 13: 1 }, { arrow: [3, 2], rings: [7, 13], safe: [16, 17, 18] }, 'Orange makes a mill and may take a green piece');

  const RULES = `
    <style>.rules-body svg.rd-morris, svg.rd-morris { display: block; width: 100%; max-width: 300px; height: auto; margin: 10px auto; }</style>
    <p>Nine Men's Morris is a very old game of rows. Each player has 9 pieces.</p>
    <h3>Goal</h3>
    <p class="goal">Make rows of three to take the other player's pieces.</p>
    <h3>Setup</h3>
    <p>The board starts empty. It has 24 points where lines meet.</p>
    <h3>On your turn</h3>
    <ol>
      <li><b>Place.</b> Tap an empty point to put down a piece. Take turns until all 18 are down.</li>
      <li><b>Move.</b> Then tap one of your pieces. Tap an empty point next to it, along a line.</li>
      <li><b>Mill.</b> Three of your pieces in a row on one line is a mill. Now tap one of their pieces to take it.</li>
      <li>You can't take a piece that is in a mill. The pieces you may take glow yellow.</li>
      <li><b>Fly.</b> Down to 3 pieces? Then your pieces can fly to any empty point.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">You win when the other player has 2 pieces left, or can't move.</p>
    <h3>A tiny example</h3>
    <p><b>Moving:</b> orange picked the ringed piece. The dot is the only empty point it can reach.</p>
    ${movePic}
    <p><b>A mill:</b> orange slides its right-hand piece up to the top corner. Now three orange pieces share the top line. That is a mill! The green pieces with locks are in a mill. They are safe. Orange takes one of the two ringed pieces.</p>
    ${millPic}
    <hr>
    <h3>Good to know</h3>
    <ul>
      <li>If every piece they have is in a mill, you may take any of them.</li>
      <li>50 moves with no mill? The game is a draw.</li>
      <li>With Show moves on, the iPad asks "Can you make a row of three?" Look first. Stuck? Tap <b>Show me</b>. A filled circle is your mill. A dashed circle is theirs.</li>
    </ul>
    <h3>Three Men's Morris (quick game)</h3>
    <p>Pick it on the setup screen. The board is a small 3 by 3 grid. Each player has 3 pieces. Place them, then slide one step along a line. The first row of three, across or down, wins at once.</p>
    <h3>Tips</h3>
    <ul>
      <li>Don't rush to make mills while placing. Points where four lines meet let a piece move more ways.</li>
      <li>See two of their pieces in a line with a gap? Block the gap.</li>
      <li>A "swing" mill is strong. One piece slides out and back in, making a mill every two turns.</li>
      <li>Keep some space. A piece that can't move is nearly as bad as a lost one.</li>
    </ul>
    <h3>Head start for the child</h3>
    <p>The child may use Take back and Show me. The adult may use neither. Tap <b>Show moves</b> until it shows the child's name: the hints are then for the child only. For a bigger head start, the adult warns one turn before making a mill.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>No flying: with 3 pieces, keep sliding along lines. Who does that help?</li>
      <li>Draw a 3 by 3 board on paper and add both diagonals. Play with coins. Is going first now too strong?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>People have played morris games for well over a thousand years. Boards have been found scratched into stone benches in old churches. Shakespeare mentions "the nine men's morris" in one of his plays.</p>`;

  TD.register({
  id: 'morris',
  title: "Nine Men's Morris",
  icon: '⚪',
  kind: 'board',
  players: '2',
  time: '15 min',
  skills: ['strategy', 'observation'],
  blurb: 'Place your pieces, slide them along the lines, and make rows of three to take the other player’s pieces.',
  coach: [
    'Does the other player have two in a row with an empty point? Can you block it?',
    'Which of your pieces could make a mill next turn?',
    'If you move this piece, which point do you leave open? Can they use it?',
    'Which of their pieces is the best one to take: one that blocks you, or one that is about to make a mill?',
    'Count the moves each of you has. Is anyone close to being stuck?',
    'Can you set up a piece that slides in and out of a mill?',
  ],
  debrief: [
    'Which mill made the biggest difference? How did it happen?',
    'Did placing or moving matter more in this game?',
    'Was anyone close to being stuck with no moves?',
    'Which piece would you take back if you could?',
  ],
  rules: RULES,

  mount(root) {
    const { h } = TD;
    const NS = 'http://www.w3.org/2000/svg';
    const SAVE = 'morris:game';
    const DRAW_AFTER = 50; // moves in a row with no mill
    let mode = TD.store.get('morris:mode', 'nine');
    let showMoves = TD.store.get('morris:show', true);
    // Show moves can be on for one player only: 'all', 'none' or a player's name. Older versions kept on/off.
    let aidFor = TD.store.get('morris:aid', showMoves ? 'all' : 'none');
    let face = TD.store.get('morris:face', true);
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
      const run = () => TD.guide(steps(), { id: 'morris' });
      if (guideAsk) { guideAsk = false; setTimeout(run, 300); } else guideCard = TD.offerGuide('morris', run);
    };
    const endGuide = () => { if (guideCard) guideCard.remove(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };

    if (!document.getElementById('css-morris')) {
      document.head.appendChild(h('style', { id: 'css-morris' }, `
.game-morris .mo-play { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.game-morris .mo-play .turn { width: 100%; margin: 0; }
.game-morris .mo-players { display: flex; gap: 8px; width: 100%; }
.game-morris .mo-p { --pc: #888; flex: 1; min-width: 0; border: 3px solid var(--pc); border-radius: 14px; background: #fff; padding: 6px 10px; opacity: .7; }
.game-morris .mo-p.on { opacity: 1; background: color-mix(in srgb, var(--pc) 12%, white); box-shadow: 0 3px 0 var(--pc); }
.game-morris .mo-p .nm { font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.game-morris .mo-p .pcs { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 2px; min-height: 14px; }
.game-morris .mo-p .pcs i { width: 13px; height: 13px; border-radius: 50%; background: var(--pc); box-shadow: inset -2px -2px 0 rgba(0,0,0,.2); }
.game-morris .mo-p .pcs i.off { background: transparent; box-shadow: inset 0 0 0 2px #d8cfbf; }
.game-morris .mo-p .sub { font-size: .82rem; color: var(--muted); font-weight: 700; }
.game-morris .mo-status { min-height: 2.6em; text-align: center; font-weight: 700; color: #5a3a1c; line-height: 1.3; }
.game-morris .mo-svg { display: block; width: min(100%, calc(100dvh - 350px), 760px); min-width: 300px; height: auto; touch-action: manipulation; }
.game-morris .mo-pt { cursor: pointer; }
.game-morris .mo-piece { transition: transform .32s ease-in-out, opacity .25s; }
.game-morris .mo-piece .body { transition: transform .25s; transform-box: fill-box; transform-origin: center; }
.game-morris .mo-piece.new .body { animation: mo-pop .28s ease-out; }
.game-morris .mo-piece.gone { opacity: 0; }
.game-morris .mo-piece.gone .body { transform: scale(.4); }
.game-morris .mo-pulse { animation: mo-pulse 1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes mo-pop { from { transform: scale(.3); } to { transform: scale(1); } }
@keyframes mo-pulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
.game-morris .mo-controls { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; align-items: center; min-height: 52px; }
.game-morris .mo-confirm { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; font-weight: 800; }
.game-morris .mo-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-morris .gd-ask { display: flex; align-items: center; gap: 10px; font-weight: 700; min-height: 44px; cursor: pointer; margin-top: 10px; }
.game-morris .gd-cb { width: 24px; height: 24px; accent-color: var(--leaf); flex: none; }
/* Face to face: the far player's banner and status sit at the top edge, turned to face them.
   The near player's banner and status move below the board, next to them. */
.game-morris .mo-far { width: 100%; display: flex; flex-direction: column; gap: 6px; transform: rotate(180deg); }
.game-morris .mo-far .turn { margin: 0; }
.game-morris .mo-play.face .mo-far { order: 0; } .game-morris .mo-play.face .mo-players { order: 1; }
.game-morris .mo-play.face .mo-svg { order: 2; width: min(100%, calc(100dvh - 470px), 760px); }
.game-morris .mo-play.face > .turn { order: 3; } .game-morris .mo-play.face > .mo-status { order: 4; }
.game-morris .mo-play.face .mo-controls { order: 5; } .game-morris .mo-play.face .game-over { order: 6; }
@media (max-width: 520px) { .game-morris .mo-svg, .game-morris .mo-play.face .mo-svg { width: 100%; } .game-morris .mo-far { display: none; } .game-morris .mo-status { min-height: 3.9em; } }
@media (orientation: landscape) and (min-width: 900px) {
  .game-morris .mo-play { display: grid; grid-template-columns: auto minmax(260px, 340px); justify-content: center; align-items: start; column-gap: 18px; row-gap: 8px;
    grid-template-areas: "board players" "board banner" "board status" "board ctrl" "board over" "board ."; grid-template-rows: auto auto auto auto auto 1fr; }
  .game-morris .mo-players { grid-area: players; flex-direction: column; }
  .game-morris .mo-play .turn { grid-area: banner; }
  .game-morris .mo-status { grid-area: status; text-align: left; min-height: 6.5em; } /* room for the longest message, so the buttons below never move */
  .game-morris .mo-svg { grid-area: board; width: min(calc(100dvh - 120px), calc(100vw - 400px), 700px); }
  .game-morris .mo-controls { grid-area: ctrl; justify-content: flex-start; }
  .game-morris .mo-play .game-over { grid-area: over; }
  .game-morris .mo-play.face { grid-template-areas: "board far" "board players" "board banner" "board status" "board ctrl" "board over"; grid-template-rows: auto auto auto auto auto 1fr; }
  .game-morris .mo-far { grid-area: far; }
  .game-morris .mo-far .mo-status { min-height: 2.6em; }
  .game-morris .mo-play.face .mo-svg { width: min(calc(100dvh - 120px), calc(100vw - 400px), 700px); }
}
`));
    }

    // ---------- setup ----------
    function setup() {
      TD.clear(root);
      const saved = TD.store.get(SAVE, null);
      if (saved && saved.players && saved.S) {
        const nm = saved.S.mode === 'three' ? "Three Men's Morris" : "Nine Men's Morris";
        root.appendChild(h('div', { class: 'card mo-resume' },
          h('h2', null, 'Finish your last game?'),
          h('p', null, nm + ': ' + saved.players[0].name + ' and ' + saved.players[1].name + '.'),
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.S.starter, saved) }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
      }
      const modeSeg = h('div', { class: 'seg' });
      const drawOpts = () => {
        TD.clear(modeSeg);
        [['nine', "Nine Men's (9 pieces)"], ['three', "Three Men's (quick)"]].forEach(([k, label]) => modeSeg.appendChild(h('button', {
          class: 'seg-btn' + (mode === k ? ' on' : ''),
          onclick: () => { mode = k; TD.store.set('morris:mode', k); drawOpts(); },
        }, label)));
      };
      const faceSeg = h('div', { class: 'seg' });
      const drawFace = () => {
        TD.clear(faceSeg);
        [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, label]) => faceSeg.appendChild(h('button', {
          class: 'seg-btn' + (face === v ? ' on' : ''), onclick: () => { face = v; TD.store.set('morris:face', v); drawFace(); },
        }, label)));
      };
      drawOpts(); drawFace();
      const extra = h('div', null, h('h3', null, 'Which game?'), modeSeg,
        h('p', { class: 'muted small mt' }, "Three Men's Morris is a small, quick version: 3 pieces each, and the first row of three wins."),
        h('h3', { class: 'mt' }, 'How are you sitting?'), faceSeg,
        h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between you. The second player sits at the top. Their banner is turned to face them.'),
        guideBox());
      TD.playerSetup(root, { id: 'morris', min: 2, max: 2, extra }, (ps) => play(ps, 0, null));
    }

    // ---------- play ----------
    function play(players, starter, saved) {
      TD.clear(root);
      const fresh = (m) => {
        const B = makeBoard(m);
        return { mode: m, board: Array(B.pts.length).fill(-1), hand: [B.pieces, B.pieces], turn: starter, starter,
          removing: false, noMill: 0, last: null, over: null };
      };
      let S = saved ? saved.S : fresh(mode);
      const sitFace = saved && saved.face != null ? !!saved.face : face;
      const aidOpts = ['all', players[0].name, players[1].name, 'none'];
      if (!aidOpts.includes(aidFor)) aidFor = 'all';
      const aidOn = (p) => aidFor === 'all' || aidFor === players[p].name;
      let undo = saved ? saved.undo || [] : [];
      const B = makeBoard(S.mode);
      let sel = -1, confirming = false, hint = '', reveal = false;
      const els = {}; // point -> svg piece group

      const count = (p) => S.board.reduce((a, v) => a + (v === p ? 1 : 0), 0);
      const placing = (p) => S.hand[p] > 0;
      const flying = (p) => B.fly && !placing(p) && count(p) === 3;
      const millAt = (i, p) => B.mills.some((m) => m.includes(i) && m.every((k) => S.board[k] === p));
      const destinations = (i) => {
        const p = S.board[i];
        if (p < 0 || placing(p)) return [];
        if (flying(p)) return S.board.map((v, k) => (v < 0 ? k : -1)).filter((k) => k >= 0);
        return B.adj[i].filter((k) => S.board[k] < 0);
      };
      const hasMove = (p) => S.board.some((v, i) => v === p && destinations(i).length > 0);
      const removable = (p) => {
        const mine = S.board.map((v, i) => (v === p ? i : -1)).filter((i) => i >= 0);
        const free = mine.filter((i) => !millAt(i, p));
        return free.length ? free : mine;
      };
      // Points where player p could finish a row of three with their next placing or move. This is "the move to
      // find", so the board shows it only after a "Show me" tap.
      const millSpots = (p) => {
        const out = new Set();
        for (const m of B.mills) {
          const mine = m.filter((k) => S.board[k] === p), gap = m.filter((k) => S.board[k] < 0);
          if (mine.length !== 2 || gap.length !== 1) continue;
          const g = gap[0];
          if (placing(p)) { out.add(g); continue; }
          const fly = B.fly && count(p) === 3;
          if (S.board.some((v, k) => v === p && !m.includes(k) && (fly || B.adj[k].includes(g)))) out.add(g);
        }
        return [...out];
      };
      const snap = () => JSON.parse(JSON.stringify(S));
      const save = () => TD.store.set(SAVE, { players, S, face: sitFace, undo: undo.slice(-60) });

      // ----- layout -----
      const pcards = players.map((p) => {
        const pcs = h('div', { class: 'pcs' });
        const sub = h('div', { class: 'sub' });
        const card = h('div', { class: 'mo-p', style: '--pc:' + p.color }, h('div', { class: 'nm' }, p.name), pcs, sub);
        return { card, pcs, sub };
      });
      const banner = TD.turnBanner();
      const status = h('div', { class: 'mo-status' });
      const svg = document.createElementNS(NS, 'svg');
      const U = 100, M = 70, SZ = 6 * U + 2 * M;
      svg.setAttribute('viewBox', `0 0 ${SZ} ${SZ}`);
      svg.setAttribute('class', 'mo-svg');
      const controls = h('div', { class: 'mo-controls' });
      const overBox = h('div', { class: 'game-over hidden' },
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => { TD.store.del(SAVE); mode = S.mode; play(players, 1 - S.starter, null); } }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
      // face to face: a copy of the banner and status for the player at the top, turned to face them
      const far = sitFace ? { banner: TD.turnBanner(), status: h('div', { class: 'mo-status' }) } : null;
      root.appendChild(h('div', { class: 'mo-play' + (far ? ' face' : '') },
        far ? h('div', { class: 'mo-far' }, far.banner, far.status) : null,
        h('div', { class: 'mo-players' }, pcards.map((c) => c.card)), banner, status, svg, controls, overBox));
      const mirror = () => {
        if (!far) return;
        far.banner.textContent = banner.textContent; far.banner.style.cssText = banner.style.cssText;
        far.status.textContent = status.textContent;
      };

      const el = (tag, attrs, parent) => {
        const e = document.createElementNS(NS, tag);
        for (const k in attrs) e.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(e);
        return e;
      };
      const X = (i) => M + B.pts[i][0] * U, Y = (i) => M + B.pts[i][1] * U;
      const shade = (hex, amt) => {
        const n = parseInt(hex.slice(1), 16);
        const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(amt > 0 ? v + (255 - v) * amt : v * (1 + amt)));
        return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
      };

      // static board
      const defs = el('defs', {}, svg);
      const wood = el('linearGradient', { id: 'mo-wood', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': '#d39a5c' }, wood);
      el('stop', { offset: 0.5, 'stop-color': '#c0864a' }, wood);
      el('stop', { offset: 1, 'stop-color': '#a26a35' }, wood);
      const sh = el('filter', { id: 'mo-shadow', x: '-20%', y: '-20%', width: '140%', height: '150%' }, defs);
      el('feDropShadow', { dx: 0, dy: 5, stdDeviation: 5, 'flood-color': '#3a2510', 'flood-opacity': 0.4 }, sh);
      players.forEach((pl, i) => {
        const g = el('radialGradient', { id: 'mo-pc' + i, cx: '0.35', cy: '0.3', r: '0.75' }, defs);
        el('stop', { offset: 0, 'stop-color': shade(pl.color, 0.5) }, g);
        el('stop', { offset: 0.55, 'stop-color': pl.color }, g);
        el('stop', { offset: 1, 'stop-color': shade(pl.color, -0.35) }, g);
      });
      el('rect', { x: 8, y: 8, width: SZ - 16, height: SZ - 16, rx: 34, fill: 'url(#mo-wood)', stroke: '#6e4020', 'stroke-width': 6 }, svg);
      for (let k = 0; k < 9; k++) {
        const y = 40 + k * 82;
        el('path', { d: `M24 ${y} C 220 ${y - 14}, 480 ${y + 16}, ${SZ - 24} ${y - 6}`, stroke: '#8f5a2b', 'stroke-opacity': 0.22, 'stroke-width': 3, fill: 'none' }, svg);
      }
      const lines = el('g', {}, svg);
      for (let a = 0; a < B.adj.length; a++) for (const b of B.adj[a]) if (a < b) {
        el('line', { x1: X(a), y1: Y(a), x2: X(b), y2: Y(b), stroke: '#fff2dc', 'stroke-opacity': 0.35, 'stroke-width': 12, 'stroke-linecap': 'round' }, lines);
        el('line', { x1: X(a), y1: Y(a), x2: X(b), y2: Y(b), stroke: '#4a2a12', 'stroke-width': 7, 'stroke-linecap': 'round' }, lines);
      }
      const ptLayer = el('g', {}, svg);
      for (let i = 0; i < B.pts.length; i++) el('circle', { cx: X(i), cy: Y(i), r: 12, fill: '#4a2a12' }, ptLayer);
      const hintLayer = el('g', { 'pointer-events': 'none' }, svg);
      const pieceLayer = el('g', { 'pointer-events': 'none' }, svg);
      const markLayer = el('g', { 'pointer-events': 'none' }, svg);
      const hitLayer = el('g', {}, svg);
      for (let i = 0; i < B.pts.length; i++) {
        const c = el('circle', { cx: X(i), cy: Y(i), r: 46, fill: 'transparent', class: 'mo-pt', 'data-i': i }, hitLayer);
        c.addEventListener('click', () => tap(i));
      }

      function makePiece(i, p) {
        const g = el('g', { class: 'mo-piece new' }, pieceLayer);
        g.style.transform = `translate(${X(i)}px, ${Y(i)}px)`;
        g.dataset.p = p;
        const body = el('g', { class: 'body' }, g);
        el('circle', { cx: 2, cy: 6, r: 36, fill: '#000', 'fill-opacity': 0.22 }, body);
        el('circle', { cx: 0, cy: 0, r: 36, fill: 'url(#mo-pc' + p + ')', stroke: shade(players[p].color, -0.45), 'stroke-width': 2 }, body);
        el('circle', { cx: 0, cy: 0, r: 24, fill: 'none', stroke: shade(players[p].color, -0.25), 'stroke-opacity': 0.45, 'stroke-width': 3 }, body);
        el('ellipse', { cx: -11, cy: -14, rx: 12, ry: 7, fill: '#fff', 'fill-opacity': 0.45 }, body);
        setTimeout(() => g.classList.remove('new'), 320);
        return g;
      }
      function syncPieces() {
        for (let i = 0; i < S.board.length; i++) {
          const p = S.board[i];
          const e = els[i];
          if (p < 0 && e) { e.classList.add('gone'); setTimeout(() => e.remove(), 300); delete els[i]; }
          else if (p >= 0 && e && +e.dataset.p !== p) { e.remove(); els[i] = makePiece(i, p); }
          else if (p >= 0 && !e) els[i] = makePiece(i, p);
        }
      }
      function rebuildPieces() {
        for (const k in els) { els[k].remove(); delete els[k]; }
        syncPieces();
      }
      function slide(a, b) {
        const e = els[a];
        delete els[a];
        if (e) { els[b] = e; e.style.transform = `translate(${X(b)}px, ${Y(b)}px)`; }
      }

      function drawMarks() {
        TD.clear(hintLayer); TD.clear(markLayer);
        const t = S.turn;
        if (S.last) {
          if (S.last.from != null) el('circle', { cx: X(S.last.from), cy: Y(S.last.from), r: 20, fill: 'none', stroke: '#fff6e6', 'stroke-width': 4, 'stroke-dasharray': '6 6' }, hintLayer);
          if (S.last.to != null && S.board[S.last.to] >= 0) el('circle', { cx: X(S.last.to), cy: Y(S.last.to), r: 9, fill: '#fff', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 2 }, markLayer);
        }
        if (S.over) {
          (S.over.line || []).forEach((i) => el('circle', { cx: X(i), cy: Y(i), r: 42, fill: 'none', stroke: '#ffd23f', 'stroke-width': 7 }, markLayer));
          return;
        }
        if (S.removing) {
          removable(1 - t).forEach((i) => el('circle', { cx: X(i), cy: Y(i), r: 43, fill: 'none', stroke: '#ffd23f', 'stroke-width': 7, class: 'mo-pulse' }, markLayer));
          return;
        }
        if (sel >= 0) {
          el('circle', { cx: X(sel), cy: Y(sel), r: 43, fill: 'none', stroke: '#ffd23f', 'stroke-width': 7 }, markLayer);
          if (showMoves) destinations(sel).forEach((k) => el('circle', { cx: X(k), cy: Y(k), r: 20, fill: players[t].color, 'fill-opacity': 0.55, stroke: '#fff', 'stroke-width': 4, class: 'mo-pulse' }, hintLayer));
        } else if (showMoves && !placing(t)) {
          S.board.forEach((v, i) => {
            if (v === t && destinations(i).length) el('circle', { cx: X(i), cy: Y(i), r: 42, fill: 'none', stroke: '#fff6e6', 'stroke-width': 4, 'stroke-opacity': 0.9 }, markLayer);
          });
        }
        if (reveal && sel < 0) {
          millSpots(1 - t).forEach((k) => el('circle', { cx: X(k), cy: Y(k), r: 30, fill: 'none', stroke: players[1 - t].color, 'stroke-width': 7, 'stroke-dasharray': '10 7' }, hintLayer));
          millSpots(t).forEach((k) => el('circle', { cx: X(k), cy: Y(k), r: 27, fill: players[t].color, 'fill-opacity': 0.8, stroke: '#fff', 'stroke-width': 5, class: 'mo-spot' }, hintLayer));
        }
      }

      function paint() {
        const t = S.turn;
        showMoves = aidOn(t);
        pcards.forEach((c, p) => {
          c.card.classList.toggle('on', !S.over && p === t);
          TD.clear(c.pcs);
          for (let k = 0; k < B.pieces; k++) c.pcs.appendChild(h('i', { class: k < S.hand[p] ? '' : 'off' }));
          c.sub.textContent = S.hand[p] ? S.hand[p] + ' to place · ' + count(p) + ' on board' : count(p) + ' on board' + (flying(p) ? ' · can fly' : '');
        });
        drawMarks();
        drawControls();
        if (S.over) { mirror(); return; }
        const p = players[t], o = players[1 - t];
        let msg, st = hint;
        if (S.removing) {
          msg = 'Mill! ' + p.name + ': take one of ' + o.name + "'s pieces";
          if (!st) {
            const o2 = 1 - t, n = count(o2);
            const inMill = S.board.filter((v, k) => v === o2 && millAt(k, o2)).length;
            st = inMill === 0 ? 'Tap a glowing piece to take it off the board.'
              : inMill < n ? 'Pieces in a mill are safe. Tap a glowing piece.'
                : 'All their pieces are in mills, so you can take any of them.';
          }
        } else if (placing(t)) {
          msg = p.name + ': place a piece (' + S.hand[t] + ' left)';
          if (!st) st = 'Tap any empty point.';
        } else if (flying(t)) {
          msg = p.name + ': move a piece. You can fly';
          if (!st) st = sel >= 0 ? 'Tap any empty point. With 3 pieces, you can fly there.' : 'Tap one of your pieces. With 3 pieces, it can fly to any empty point.';
        } else {
          msg = p.name + ': move a piece';
          if (!st) st = sel >= 0 ? 'Tap where it should go.' : 'Tap one of your pieces, then tap where it should go.';
        }
        if (!S.removing && !hint && sel < 0 && showMoves) {
          // A question first; the answer waits behind "Show me".
          const mineN = millSpots(t).length, theirN = millSpots(1 - t).length;
          if (reveal) st = (mineN ? 'Filled circle: you can make a mill there. ' : '') + (theirN ? 'Dashed circle: ' + o.name + ' can make one there next turn.' : '');
          else if (mineN || theirN) st += mineN ? ' Can you make a row of three this turn?' : ' Can ' + o.name + ' make a row of three next turn?';
        }
        if (!placing(0) && !placing(1) && S.noMill >= DRAW_AFTER - 15 && !hint) st += ' No mill for ' + S.noMill + ' moves: at ' + DRAW_AFTER + ' it is a draw.';
        banner.set(p, msg);
        status.textContent = st;
        mirror();
      }

      function drawControls() {
        TD.clear(controls);
        if (S.over) return;
        if (confirming) {
          controls.appendChild(h('div', { class: 'mo-confirm' },
            h('span', null, 'Take back the last move?'),
            h('button', { class: 'btn primary', onclick: doUndo }, 'Yes, take it back'),
            h('button', { class: 'btn ghost', onclick: () => { confirming = false; paint(); } }, 'No')));
          return;
        }
        controls.appendChild(h('button', { class: 'btn ghost', disabled: undo.length === 0, onclick: () => { confirming = true; paint(); } }, '↶ Take back'));
        if (showMoves && !S.removing && sel < 0 && (millSpots(S.turn).length || millSpots(1 - S.turn).length)) controls.appendChild(h('button', {
          class: 'btn ' + (reveal ? 'ghost' : 'sun'), disabled: reveal,
          onclick: () => { reveal = true; TD.beep('tick'); paint(); },
        }, '🔎 Show me'));
        // Show moves for everyone, for one player, or for nobody
        controls.appendChild(h('button', {
          class: 'btn ' + (aidFor !== 'none' ? 'sun' : 'ghost'),
          onclick: () => { aidFor = aidOpts[(aidOpts.indexOf(aidFor) + 1) % aidOpts.length]; TD.store.set('morris:aid', aidFor); reveal = false; paint(); },
        }, '💡 Show moves: ' + (aidFor === 'all' ? 'everyone' : aidFor === 'none' ? 'nobody' : aidFor)));
      }

      function doUndo() {
        confirming = false;
        if (!undo.length) return;
        S = undo.pop();
        sel = -1; hint = ''; reveal = false;
        rebuildPieces();
        TD.beep('tick');
        save();
        paint();
      }

      function bad(msg) { hint = msg; TD.beep('bad'); paint(); }

      function tap(i) {
        if (S.over || confirming) return;
        const t = S.turn, v = S.board[i];
        hint = ''; reveal = false;
        if (S.removing) {
          if (v !== 1 - t) return bad('Tap one of ' + players[1 - t].name + "'s glowing pieces.");
          if (!removable(1 - t).includes(i)) return bad('That piece is in a mill, so it is safe. Pick another.');
          undo.push(snap());
          S.board[i] = -1; S.removing = false;
          syncPieces();
          TD.beep('good');
          endTurn(false);
          return;
        }
        if (placing(t)) {
          if (v >= 0) return bad('That point is taken. Tap an empty point.');
          undo.push(snap());
          S.board[i] = t; S.hand[t]--; S.last = { to: i };
          syncPieces();
          afterAction(i);
          return;
        }
        // moving
        if (v === t) {
          if (sel === i) { sel = -1; paint(); return; }
          if (!destinations(i).length) return bad('That piece is stuck. Pick another one.');
          sel = i; TD.beep('tick'); paint(); return;
        }
        if (sel < 0) return bad(v >= 0 ? 'That is not your piece. Tap one of yours.' : 'First tap one of your pieces.');
        if (v >= 0 || !destinations(sel).includes(i)) return bad(flying(t) ? 'Pick an empty point.' : 'Pieces move along a line to the next empty point.');
        undo.push(snap());
        S.board[i] = t; S.board[sel] = -1; S.last = { from: sel, to: i };
        slide(sel, i);
        sel = -1;
        afterAction(i);
      }

      function afterAction(i) {
        const t = S.turn;
        if (millAt(i, t)) {
          S.noMill = 0;
          if (S.mode === 'three') {
            const line = B.mills.find((m) => m.includes(i) && m.every((k) => S.board[k] === t));
            finish(t, 'Three in a row.', line);
            return;
          }
          S.removing = true;
          TD.beep('good');
          save();
          paint();
          return;
        }
        TD.beep('tick');
        endTurn(true);
      }

      function endTurn(countIt) {
        if (countIt && !placing(0) && !placing(1)) S.noMill++;
        S.turn = 1 - S.turn;
        startTurn();
      }

      function startTurn() {
        const t = S.turn, o = 1 - t;
        if (S.mode === 'nine' && count(t) + S.hand[t] < 3) return finish(o, players[t].name + ' has only ' + count(t) + ' pieces left.');
        if (!placing(t) && !hasMove(t)) return finish(o, players[t].name + ' has no move left.');
        if (S.noMill >= DRAW_AFTER) return finish(-1, DRAW_AFTER + ' moves with no mill.');
        save();
        paint();
      }

      function finish(w, why, line) {
        S.over = { w, why, line: line || null };
        sel = -1; confirming = false;
        TD.store.del(SAVE);
        paint();
        controls.classList.add('hidden');
        // why, then the piece count for each player
        const tally = S.mode === 'three' ? '' : ' Pieces left: ' + players.map((p, k) => p.name + ' ' + (count(k) + S.hand[k])).join(', ') + '.';
        if (w < 0) {
          banner.set(null, "It's a draw");
          status.textContent = why;
          TD.gameOver({ title: "It's a draw", sub: why + tally, color: '#b9860f' });
        } else {
          banner.set(players[w], players[w].name + ' wins!');
          status.textContent = why;
          TD.gameOver({ title: players[w].name + ' wins!', sub: why + tally, color: players[w].color });
        }
        mirror();
        overBox.classList.remove('hidden');
      }

      // The guided turn: each player places one piece, with the mill rule in between.
      function guideSteps() {
        const nine = S.mode === 'nine', a = players[S.turn], b = players[1 - S.turn];
        const [p1, p2] = nine ? [9, 13] : [1, 7];
        const hit = (i) => () => hitLayer.querySelector('[data-i="' + i + '"]');
        return [
          { target: hit(p1), text: a.name + ': tap an empty point to place a piece.' },
          { target: () => svg, next: true, text: nine ? "Three of your pieces in a row on one line make a mill. Then you take one of the other player's pieces." : 'Three of your pieces in a row on one line win the game.' },
          { target: hit(p2), text: 'Now ' + b.name + "'s go. Tap this empty point." },
          { target: () => svg, next: true, text: 'When all ' + B.pieces + ' are placed, slide them along a line to the next empty point. Your go, ' + a.name + '.' },
        ];
      }

      rebuildPieces();
      if (S.over) { S.over = null; }
      startTurn();
      if (!saved) offerGuide(guideSteps);
    }

    setup();
    return () => endGuide();
  },
});
})();
