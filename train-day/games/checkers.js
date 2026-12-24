// games/checkers.js — Checkers (English draughts), pass-the-iPad, 2 players.
// Men move diagonally forward, captures are compulsory (option: optional), multi-jumps continue,
// kings move and capture one square in any diagonal direction, reaching the far row crowns a man
// and ends the turn. Win by taking every piece or leaving the other player with no move.
// Draw after 40 moves each (80 turns) with no capture and no crowning.
(function () {
  'use strict';
  const ID = 'checkers';
  const SAVE = 'checkers:game';
  const OPTS = 'checkers:opts';

  // ======================= engine =======================
  // Board: 64 squares, row 0 at the top. Seat 0 ('a', king 'A') starts at the bottom and moves up.
  // Seat 1 ('b', king 'B') starts at the top and moves down. Only dark squares ((r + c) odd) are used.
  const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const seatOf = (p) => (p === 'a' || p === 'A' ? 0 : 1);
  const isKing = (p) => p === 'A' || p === 'B';
  const dirsFor = (p) => (isKing(p) ? DIRS : seatOf(p) === 0 ? DIRS.slice(0, 2) : DIRS.slice(2));
  const inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const MAX_QUIET = 80; // 40 moves each

  // hc: { seat, count } — that seat starts with `count` fewer men, taken from its back row.
  function startState(first, hc) {
    const b = Array(64).fill(null);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 !== 1) continue;
      if (r < 3) b[r * 8 + c] = 'b';
      else if (r > 4) b[r * 8 + c] = 'a';
    }
    if (hc && hc.count > 0) {
      const order = hc.seat === 0 ? [58, 60, 56, 62] : [5, 3, 7, 1];
      for (let k = 0; k < Math.min(4, hc.count); k++) b[order[k]] = null;
    }
    return { b, turn: first || 0, chain: -1, jumped: [], path: [], lastPath: [], quiet: 0, crowned: false, caps: [0, 0], lastCaps: [] };
  }

  function jumpsFrom(st, sq) {
    const p = st.b[sq], out = [];
    if (!p) return out;
    const r = sq >> 3, c = sq & 7;
    for (const [dr, dc] of dirsFor(p)) {
      const mr = r + dr, mc = c + dc, lr = r + 2 * dr, lc = c + 2 * dc;
      if (!inb(lr, lc)) continue;
      const mid = mr * 8 + mc, land = lr * 8 + lc, m = st.b[mid];
      if (m && seatOf(m) !== seatOf(p) && !st.jumped.includes(mid) && !st.b[land]) out.push({ f: sq, t: land, cap: mid });
    }
    return out;
  }
  function stepsFrom(st, sq) {
    const p = st.b[sq], out = [];
    const r = sq >> 3, c = sq & 7;
    for (const [dr, dc] of dirsFor(p)) {
      const rr = r + dr, cc = c + dc;
      if (inb(rr, cc) && !st.b[rr * 8 + cc]) out.push({ f: sq, t: rr * 8 + cc });
    }
    return out;
  }
  // All moves for the player to move. With forced captures, jumps hide plain steps.
  function options(st, forced) {
    if (st.chain >= 0) return jumpsFrom(st, st.chain);
    const J = [], S = [];
    for (let i = 0; i < 64; i++) {
      const p = st.b[i];
      if (!p || seatOf(p) !== st.turn) continue;
      J.push(...jumpsFrom(st, i));
      S.push(...stepsFrom(st, i));
    }
    return J.length && forced ? J : J.concat(S);
  }
  function endTurn(n) {
    const b = n.b.slice();
    for (const q of n.jumped) b[q] = null;
    return {
      b, turn: 1 - n.turn, chain: -1, jumped: [], path: [], lastPath: n.path, crowned: false,
      quiet: n.jumped.length || n.crowned ? 0 : n.quiet + 1,
      caps: n.caps.slice(), lastCaps: n.jumped.slice(),
    };
  }
  function apply(st, mv) {
    if (mv.stop) return endTurn(st);
    const b = st.b.slice();
    let p = b[mv.f], crowned = false;
    b[mv.f] = null;
    const row = mv.t >> 3;
    if (!isKing(p) && ((seatOf(p) === 0 && row === 0) || (seatOf(p) === 1 && row === 7))) { p = p.toUpperCase(); crowned = true; }
    b[mv.t] = p;
    const caps = st.caps.slice();
    if (mv.cap != null) caps[st.turn]++;
    const n = Object.assign({}, st, {
      b, caps, jumped: mv.cap != null ? st.jumped.concat([mv.cap]) : st.jumped,
      path: st.path.length ? st.path.concat([mv.t]) : [mv.f, mv.t], crowned: st.crowned || crowned,
    });
    if (mv.cap != null && !crowned) {
      n.chain = mv.t;
      if (jumpsFrom(n, mv.t).length) return n;
    }
    return endTurn(n);
  }
  function status(st, forced) {
    const opts = options(st, forced);
    if (!opts.length) {
      const has = st.b.some((p) => p && seatOf(p) === st.turn);
      return { over: true, winner: 1 - st.turn, reason: has ? 'blocked' : 'none' };
    }
    if (st.chain < 0 && st.quiet >= MAX_QUIET) return { over: true, draw: true, reason: 'quiet' };
    return { over: false, opts, mustCapture: st.chain < 0 && opts.some((o) => o.cap != null) && forced, chain: st.chain >= 0 };
  }
  // Replay a log of steps ({f, t} or {stop: 1}) from the start.
  function replay(log, first, forced, hc) {
    let st = startState(first, hc);
    const ok = [];
    for (const mv of log || []) {
      if (mv.stop) {
        if (forced || st.chain < 0) break;
        st = apply(st, mv); ok.push(mv); continue;
      }
      const m = options(st, forced).find((o) => o.f === mv.f && o.t === mv.t);
      if (!m) break;
      st = apply(st, m); ok.push({ f: m.f, t: m.t });
    }
    return { st, log: ok };
  }
  const ENGINE = { startState, options, apply, status, replay, jumpsFrom, MAX_QUIET };

  // ======================= drawing =======================
  const SQ = 100, FR = 26;
  function ensureDefs() {
    if (document.getElementById('ck-defs')) return;
    const grads = TD.COLORS.map((col, i) =>
      `<radialGradient id="ckG${i}" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="${lighten(col, .38)}"/><stop offset=".55" stop-color="${col}"/><stop offset="1" stop-color="${lighten(col, -.35)}"/></radialGradient>`).join('');
    const d = document.createElement('div');
    d.id = 'ck-defs';
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = `<svg width="0" height="0"><defs>${grads}
<linearGradient id="ckSqL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e8cd"/><stop offset="1" stop-color="#ead6b1"/></linearGradient>
<linearGradient id="ckSqD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6f4a2b"/><stop offset="1" stop-color="#553620"/></linearGradient>
<linearGradient id="ckFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a33"/><stop offset=".5" stop-color="#6a4224"/><stop offset="1" stop-color="#4a2c14"/></linearGradient>
<linearGradient id="ckGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a0"/><stop offset="1" stop-color="#d69a1c"/></linearGradient>
<pattern id="ckGrain" width="160" height="40" patternUnits="userSpaceOnUse"><path d="M0 8 C40 2 80 14 160 6 M0 22 C50 16 100 30 160 20 M0 34 C40 30 110 40 160 33" stroke="#3b2410" stroke-opacity=".1" stroke-width="2" fill="none"/></pattern>
</defs></svg>`;
    document.body.appendChild(d);
  }
  function lighten(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt));
    r = f(r); g = f(g); b = f(b);
    return '#' + ((1 << 24) + (r << 8 << 8) + (g << 8) + b).toString(16).slice(1);
  }
  const CROWN = '<path d="M32 58 L28 38 L40 47 L50 33 L60 47 L72 38 L68 58 Z" fill="url(#ckGold)" stroke="#7a5200" stroke-width="2.5" stroke-linejoin="round"/>';
  // A piece in a 100×100 box. slot = colour slot (gradient), king = crown on top.
  function pieceSVG(slot, king, plainColor) {
    const fill = plainColor || `url(#ckG${slot})`;
    const rim = lighten(TD.COLORS[slot] || '#888888', -.45);
    return `<ellipse cx="52" cy="60" rx="38" ry="34" fill="#1e1209" opacity=".35"/>` +
      `<circle cx="50" cy="54" r="38" fill="${rim}"/>` +
      `<circle cx="50" cy="50" r="38" fill="${fill}" stroke="${rim}" stroke-width="3"/>` +
      `<circle cx="50" cy="50" r="27" fill="none" stroke="${rim}" stroke-opacity=".45" stroke-width="3"/>` +
      `<ellipse cx="40" cy="36" rx="14" ry="8" fill="#fff" opacity=".28" transform="rotate(-25 40 36)"/>` +
      (king ? CROWN : '');
  }

  // Small diagram for the rules. pieces: {'c3': 'a', ...} (a/A orange, b/B green); bottom-left is a1.
  function diagram(pieces, o = {}) {
    const cols = o.cols || [0, 8], rows = o.rows || [0, 8];
    const w = (cols[1] - cols[0]) * SQ, hh = (rows[1] - rows[0]) * SQ;
    const at = (n) => { const c = 'abcdefgh'.indexOf(n[0]), r = 8 - +n[1]; return [(c - cols[0]) * SQ, (r - rows[0]) * SQ]; };
    let s = '';
    for (let r = rows[0]; r < rows[1]; r++) for (let c = cols[0]; c < cols[1]; c++)
      s += `<rect x="${(c - cols[0]) * SQ}" y="${(r - rows[0]) * SQ}" width="${SQ}" height="${SQ}" fill="${(r + c) % 2 ? '#6a4527' : '#f3e4c6'}"/>`;
    for (const n of o.marks || []) { const [x, y] = at(n); s += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#f2b632" opacity=".55"/>`; }
    for (const [n, p] of Object.entries(pieces)) {
      const [x, y] = at(n);
      const faded = (o.faded || []).includes(n);
      s += `<g transform="translate(${x},${y})"${faded ? ' opacity=".35"' : ''}>${pieceSVG(seatOf(p), isKing(p), TD.COLORS[seatOf(p)])}</g>`;
    }
    for (const n of o.rings || []) { const [x, y] = at(n); s += `<circle cx="${x + 50}" cy="${y + 50}" r="45" fill="none" stroke="#f2b632" stroke-width="7"/>`; }
    for (const n of o.xs || []) { const [x, y] = at(n); s += `<path d="M${x + 28} ${y + 28} L${x + 72} ${y + 72} M${x + 72} ${y + 28} L${x + 28} ${y + 72}" stroke="#23303a" stroke-width="9" stroke-linecap="round"/>`; }
    for (const n of o.dots || []) { const [x, y] = at(n); s += `<circle cx="${x + 50}" cy="${y + 50}" r="15" fill="#f2b632" stroke="#5a3a00" stroke-width="3"/>`; }
    for (const [a, b] of o.arrows || []) {
      const [x1, y1] = at(a), [x2, y2] = at(b), L = Math.hypot(x2 - x1, y2 - y1), k = (L - 30) / L;
      s += `<line x1="${x1 + 50}" y1="${y1 + 50}" x2="${x1 + 50 + (x2 - x1) * k}" y2="${y1 + 50 + (y2 - y1) * k}" stroke="#fff" stroke-width="9" stroke-linecap="round" marker-end="url(#rdCkArrow)"/>`;
    }
    return `<figure class="rd-checkers"><svg viewBox="-6 -6 ${w + 12} ${hh + 12}" role="img" aria-label="${(o.cap || 'diagram').replace(/"/g, '')}">` +
      `<defs><marker id="rdCkArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#fff"/></marker></defs>` +
      `<rect x="-6" y="-6" width="${w + 12}" height="${hh + 12}" rx="8" fill="#4a2c14"/>${s}</svg>` +
      (o.cap ? `<figcaption>${o.cap}</figcaption>` : '') + '</figure>';
  }

  const START_PIECES = (() => {
    const o = {};
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 !== 1) continue;
      const n = 'abcdefgh'[c] + (8 - r);
      if (r < 3) o[n] = 'b'; else if (r > 4) o[n] = 'a';
    }
    return o;
  })();

  const RULES = `
<h3>What you need</h3>
<p>Two players and this iPad. Pass it across the table after each turn. Player 1 sits at the bottom of the board; the board never turns round.</p>
<h3>Goal</h3>
<p>Take all of the other player's pieces, or trap them so they cannot move.</p>
<h3>Setting up</h3>
<p>The app sets up the board. Each player has 12 round pieces on the dark squares of the three rows nearest them. Pieces only ever stand on dark squares.</p>
${diagram(START_PIECES, { cap: 'The start. Orange (Player 1) moves up the board. Green moves down.' })}
<h3>On your turn</h3>
<ol>
<li>Pieces that can move have a yellow ring. Tap one.</li>
<li>Yellow dots show where it can go. Tap a dot.</li>
<li>If your piece jumped and can jump again, it must keep going. Tap the next dot.</li>
<li>Pass the iPad. The coloured banner shows whose turn it is.</li>
</ol>
<p><b>Undo</b> takes back a whole turn, all the jumps of a multi-jump together.</p>
<h3>Moving</h3>
<p>A normal piece (called a <b>man</b>) moves one square diagonally forward, onto an empty dark square. Men never move backwards.</p>
<h3>Jumping (capturing)</h3>
<p>If the other player's piece is diagonally next to yours, and the square just behind it is empty, you can jump over it. The piece you jump over is taken off the board.</p>
<ul>
<li><b>You must jump</b> when you can. If more than one jump is possible, you choose which.</li>
<li>After a jump, if the same piece can jump again, it must carry on. This is a <b>multi-jump</b>. It can change direction between jumps.</li>
</ul>
<div class="rd-row">
${diagram({ c3: 'a', d4: 'b' }, { cols: [1, 6], rows: [3, 7], rings: ['c3'], dots: ['e5'], arrows: [['c3', 'e5']], cap: 'Orange on c3 must jump the green piece on d4 and land on e5.' })}
${diagram({ e5: 'a', d4: 'b', d6: 'b', f6: 'b' }, { cols: [1, 7], rows: [0, 6], marks: ['c3'], faded: ['d4'], dots: ['c7', 'g7'], cap: 'After jumping from c3 to e5, the piece can jump again: over d6 to c7, or over f6 to g7. It must pick one.' })}
</div>
<h3>Kings</h3>
<p>When a man reaches the far row, it is <b>crowned</b>: it becomes a <b>king</b> and gets a gold crown. Being crowned ends your turn, even in the middle of a jump.</p>
<p>A king moves one square diagonally in any direction, forwards or backwards. It can also jump forwards or backwards.</p>
${diagram({ d4: 'A' }, { cols: [1, 6], rows: [2, 7], dots: ['c5', 'e5', 'c3', 'e3'], cap: 'A king can go to any of the four diagonal squares next to it.' })}
<h3>How to win</h3>
<ul>
<li>Take all of the other player's pieces, or</li>
<li>leave them with no move on their turn (all their pieces are blocked).</li>
<li>A player can also <b>resign</b> (give up), or both players can agree a <b>draw</b> (nobody wins).</li>
<li>If 40 moves each go by with no jump and no new king, the game is a draw.</li>
</ul>
<h3>Example: a double jump</h3>
<p>Green left a gap. Orange jumps twice in one turn and takes two pieces.</p>
${diagram({ b2: 'a', c3: 'b', e5: 'b', g7: 'b', h8: 'b' }, { cols: [0, 8], rows: [0, 8], rings: ['b2'], dots: ['d4', 'f6'], arrows: [['b2', 'd4'], ['d4', 'f6']], xs: [], cap: 'Orange on b2 jumps c3 to land on d4, then jumps e5 to land on f6. Green on g7 is next to f6, but the square behind it (h8) is taken, so the jumps stop there.' })}
<h3>Tips</h3>
<ul>
<li>Keep your back row full for as long as you can. Then the other player cannot get a king.</li>
<li>Pieces on the side edges cannot be jumped. Pieces in the middle can do more.</li>
<li>Before you move, look where the other player could jump next turn. Because jumping is a must, you can sometimes force them into a bad jump.</li>
<li>Try to move in pairs: a piece with a friend behind it cannot be jumped from the front.</li>
</ul>
<h3>Playing an adult vs a child</h3>
<ul>
<li>Use <b>Head start</b> on the setup screen: the adult starts with 1 to 4 pieces fewer, taken from their back row. Against a beginner, start with 3 fewer. Take one away from the head start each time the child wins.</li>
<li>For first games, turn on <b>Captures optional</b>, so jumps are a choice and nobody is forced into a trap.</li>
<li>The adult says out loud which pieces are in danger before each move.</li>
</ul>
<h3>Fun fact</h3>
<p>This game is called checkers in America and draughts in Britain. People have played it on a chessboard for hundreds of years. In other countries the board is bigger (10 by 10) and kings can fly across the board.</p>
<h3>Make it yours</h3>
<ul>
<li><b>Give-away</b> (a setup option): the first player to lose all their pieces, or get stuck, wins. Jumps are a must, so the trick is to make the other player jump you. Does a full back row still help?</li>
<li>Play one game with Captures optional and one with must-capture. Which do you like better, and why?</li>
</ul>`;

  const CSS = `
.game-checkers .ck-game { display: grid; grid-template-columns: 100%; gap: 8px;
  grid-template-areas: "banner" "main" "status" "controls" "extra" "over"; }
.game-checkers .ck-game.side { grid-template-columns: auto minmax(270px, 1fr); column-gap: 18px; align-items: start;
  grid-template-areas: "main banner" "main status" "main controls" "main extra" "main over" "main .";
  grid-template-rows: auto auto auto auto auto 1fr; }
.game-checkers .turn { grid-area: banner; margin: 0; display: flex; align-items: center; justify-content: center; gap: 8px; }
.game-checkers .turn svg { flex: none; }
.game-checkers .ck-main { grid-area: main; display: flex; flex-direction: column; gap: 6px; margin: 0 auto; }
.game-checkers .ck-strip { --pc: #888; display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 3px 10px;
  border-radius: 12px; background: var(--paper); border: 2px solid var(--line); font-weight: 800; transition: border-color .2s, box-shadow .2s; }
.game-checkers .ck-strip.active { border-color: var(--pc); box-shadow: 0 3px 0 var(--pc); }
.game-checkers .ck-strip .nm { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.game-checkers .ck-strip .info { margin-left: auto; font-size: .9rem; color: var(--muted); white-space: nowrap; display: flex; align-items: center; gap: 4px; }
.game-checkers .ck-board { display: block; width: 100%; height: auto; touch-action: manipulation; filter: drop-shadow(0 6px 8px rgba(40,25,10,.28)); }
.game-checkers .pc { transition: transform .24s cubic-bezier(.3,.7,.3,1); }
.game-checkers .pc.lift { transition: none; }
.game-checkers .gone { animation: ck-fade .4s ease-out forwards; }
.game-checkers .ring { animation: ck-pulse 1.6s ease-in-out infinite; }
@keyframes ck-fade { from { opacity: 1; } to { opacity: 0; } }
@keyframes ck-pulse { 0%,100% { opacity: 1; } 50% { opacity: .55; } }
.game-checkers .ck-status { grid-area: status; text-align: center; font-weight: 800; min-height: 2.7em; display: flex; flex-wrap: wrap;
  align-items: center; justify-content: center; gap: 8px; padding: 4px 8px; border-radius: 12px; line-height: 1.25; }
.game-checkers .ck-status.alert { background: #fde3d8; color: #8a2d0e; }
.game-checkers .ck-status.info { background: #fff6dd; color: #6b4a00; }
.game-checkers .ck-controls, .game-checkers .ck-extra { display: flex; gap: 8px; justify-content: center; align-items: center; flex-wrap: wrap; }
.game-checkers .ck-controls { grid-area: controls; min-height: 50px; }
.game-checkers .ck-extra { grid-area: extra; }
.game-checkers .ck-controls .btn, .game-checkers .ck-extra .btn { min-height: 46px; padding: 6px 14px; font-size: .95rem; }
.game-checkers .ck-ask { font-weight: 800; text-align: center; flex-basis: 100%; }
.game-checkers .btn.tog.on { background: #dcecf0; border-color: var(--rail); }
.game-checkers .game-over { grid-area: over; }
.game-checkers .ck-resume { max-width: 520px; margin: 0 auto 14px; }
.game-checkers .ck-setopt { display: flex; flex-direction: column; gap: 6px; }
.rd-checkers { margin: 10px 0 14px; max-width: 280px; }
.rd-checkers svg { width: 100%; height: auto; display: block; filter: drop-shadow(0 3px 4px rgba(40,25,10,.25)); }
.rd-checkers figcaption { font-size: .88rem; color: var(--muted); margin-top: 6px; line-height: 1.35; }
.rd-row { display: flex; gap: 14px; flex-wrap: wrap; }
.rd-row .rd-checkers { flex: 1 1 180px; max-width: 240px; }
`;

  // ======================= game UI =======================
  TD.register({
    id: ID,
    title: 'Checkers',
    icon: '⛀',
    kind: 'board',
    players: '2',
    time: '20 min',
    blurb: 'Jump the other player\'s pieces, chain jumps together and crown your kings.',
    rules: RULES,
    skills: ['strategy', 'logic'],
    coach: [
      'Can any of your pieces be jumped after this move? Check the square behind it.',
      'Jumping is a must. Can you make them jump into a trap?',
      'Which of your pieces is closest to being crowned? What is in its way?',
      'Is your back row still guarded?',
      'Count the pieces. Who is ahead? Should you swap pieces, or play safe?',
      'Is there a double jump hiding anywhere on the board?',
    ],
    debrief: [
      'When did someone lose a piece without getting one back?',
      'Who got the first king, and how?',
      'Did a forced jump ever lead someone into a trap?',
      'What would you do with your back row next time?',
    ],
    _engine: ENGINE,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-' + ID)) {
        const st = document.createElement('style');
        st.id = 'css-' + ID; st.textContent = CSS;
        document.head.appendChild(st);
      }
      ensureDefs();
      let onResize = null;
      const unbind = () => { if (onResize) { window.removeEventListener('resize', onResize); onResize = null; } };
      let opts = Object.assign({ show: true, forced: true, give: false }, TD.store.get(OPTS, {}));
      const saveOpts = () => TD.store.set(OPTS, opts);

      function setup() {
        unbind();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && Array.isArray(saved.players) && saved.players.length === 2 && Array.isArray(saved.log)) {
          root.appendChild(h('div', { class: 'card ck-resume center' },
            h('h3', null, 'A game is still going'),
            h('p', { class: 'muted' }, (saved.give ? 'Give-away. ' : '') + saved.players[0].name + ' and ' + saved.players[1].name + ', ' + saved.log.length + ' steps played.'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.first, saved.forced, saved.hc, saved.log, !!saved.give) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        let hc = Object.assign({ slot: -1, count: 1 }, TD.store.get('checkers:hc', {}));
        let liveNames = TD.names();
        const capSeg = h('div', { class: 'seg' }), whoSeg = h('div', { class: 'seg' }), cntSeg = h('div', { class: 'seg' });
        const goalSeg = h('div', { class: 'seg' }), goalNote = h('p', { class: 'small muted' }), hcBox = h('div', { class: 'ck-setopt' }), capBox = h('div', { class: 'ck-setopt' });
        const draw = () => {
          TD.clear(capSeg); TD.clear(whoSeg); TD.clear(cntSeg); TD.clear(goalSeg);
          [[false, 'Normal'], [true, 'Give-away']].forEach(([v, label]) => goalSeg.appendChild(h('button', {
            class: 'seg-btn' + (opts.give === v ? ' on' : ''), onclick: () => { opts.give = v; saveOpts(); draw(); } }, label)));
          goalNote.textContent = opts.give
            ? 'Upside down: lose all your pieces, or get stuck, and you win. Jumps are a must, so you can force the other player to take.'
            : 'Take all the other pieces, or leave them with no move.';
          capBox.classList.toggle('hidden', opts.give);
          hcBox.classList.toggle('hidden', opts.give);
          [[true, 'Must capture'], [false, 'Captures optional']].forEach(([v, label]) => capSeg.appendChild(h('button', {
            class: 'seg-btn' + (opts.forced === v ? ' on' : ''), onclick: () => { opts.forced = v; saveOpts(); draw(); } }, label)));
          [[-1, 'Nobody'], [0, liveNames[0] || 'Player 1'], [1, liveNames[1] || 'Player 2']].forEach(([v, label]) => whoSeg.appendChild(h('button', {
            class: 'seg-btn' + (hc.slot === v ? ' on' : ''), onclick: () => { hc.slot = v; TD.store.set('checkers:hc', hc); draw(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          [[1, '1 fewer'], [2, '2 fewer'], [3, '3 fewer'], [4, '4 fewer']].forEach(([v, label]) => cntSeg.appendChild(h('button', {
            class: 'seg-btn' + (hc.count === v ? ' on' : ''), onclick: () => { hc.count = v; TD.store.set('checkers:hc', hc); draw(); } }, label)));
          cntSeg.classList.toggle('hidden', hc.slot < 0);
        };
        draw();
        const extra = h('div', { class: 'ck-setopt' },
          h('p', { class: 'small muted' }, 'Player 1 sits at the bottom and goes first. "Play again" swaps who goes first.'),
          h('h3', null, 'How to win'), goalSeg, goalNote,
          capBox, hcBox);
        capBox.append(h('h3', { class: 'mt' }, 'Jumping'),
          h('p', { class: 'small muted' }, 'Real rules: you must jump when you can. Beginners can make jumps optional.'),
          capSeg);
        hcBox.append(h('h3', { class: 'mt' }, 'Head start'),
          h('p', { class: 'small muted' }, 'The stronger player can start with fewer pieces, taken from their back row.'),
          whoSeg, cntSeg);
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra, startLabel: 'Start' }, (ps) => {
          TD.store.del(SAVE);
          play(ps, 0, opts.give || opts.forced, !opts.give && hc.slot >= 0 ? { slot: hc.slot, count: hc.count } : null, [], opts.give);
        });
        root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); draw(); }));
      }

      // players[0] sits at the bottom (seat 0). first = seat that moves first.
      // hc = { slot, count }: the player with colour slot `slot` starts with `count` fewer pieces.
      // give = Give-away: the player who loses all their pieces, or is stuck, wins.
      function play(players, first, forced, hc, startLog, give) {
        unbind();
        TD.clear(root);
        const hcSeat = !hc ? -1 : players[0].index === hc.slot ? 0 : players[1].index === hc.slot ? 1 : -1;
        const hcInfo = hcSeat >= 0 ? { seat: hcSeat, count: hc.count } : null;
        let { st, log } = ENGINE.replay(startLog, first, forced, hcInfo);
        let res = ENGINE.status(st, forced);
        let ended = null, sel = -1, note = '', ask = null, celebrated = false;
        const save = () => TD.store.set(SAVE, { players, first, forced, hc: hc || null, log, give: !!give });
        const slot = (seat) => players[seat].index;

        const banner = TD.turnBanner();
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', `${-FR} ${-FR} ${800 + 2 * FR} ${800 + 2 * FR}`);
        svg.setAttribute('class', 'ck-board');
        let base = `<rect x="${-FR}" y="${-FR}" width="${800 + 2 * FR}" height="${800 + 2 * FR}" rx="20" fill="url(#ckFrame)"/>` +
          `<rect x="${-FR}" y="${-FR}" width="${800 + 2 * FR}" height="${800 + 2 * FR}" rx="20" fill="url(#ckGrain)"/>` +
          `<rect x="-4" y="-4" width="808" height="808" rx="3" fill="#2e1b0b" opacity=".6"/>`;
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++)
          base += `<rect x="${c * SQ}" y="${r * SQ}" width="${SQ}" height="${SQ}" fill="url(#${(r + c) % 2 ? 'ckSqD' : 'ckSqL'})"/>`;
        base += `<rect width="800" height="800" fill="url(#ckGrain)"/>`;
        svg.innerHTML = `<g>${base}</g><g class="hl"></g><g class="pcs"></g><g class="mk"></g>`;
        const hl = svg.querySelector('.hl'), pcs = svg.querySelector('.pcs'), mk = svg.querySelector('.mk');
        const topStrip = h('div', { class: 'ck-strip' }), botStrip = h('div', { class: 'ck-strip' });
        const main = h('div', { class: 'ck-main' }, topStrip, svg, botStrip);
        const statusEl = h('div', { class: 'ck-status' });
        const controls = h('div', { class: 'ck-controls' });
        const extraEl = h('div', { class: 'ck-extra' });
        const overBox = h('div', { class: 'game-over hidden' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { TD.store.del(SAVE); play(players, 1 - first, forced, hc, [], give); } }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
        const game = h('div', { class: 'ck-game' }, banner, main, statusEl, controls, extraEl, overBox);
        root.appendChild(game);

        svg.addEventListener('click', (e) => {
          const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
          const m = svg.getScreenCTM(); if (!m) return;
          const p = pt.matrixTransform(m.inverse());
          if (p.x < 0 || p.y < 0 || p.x >= 800 || p.y >= 800) return;
          tap(Math.floor(p.y / SQ) * 8 + Math.floor(p.x / SQ));
        });

        function layout() {
          const side = window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.15;
          game.classList.toggle('side', side);
          const top = main.getBoundingClientRect().top + window.scrollY;
          const strips = topStrip.offsetHeight + botStrip.offsetHeight + 12;
          let availH = window.innerHeight - top - strips - 18;
          if (!side) availH -= statusEl.offsetHeight + Math.max(50, controls.offsetHeight) + 22;
          const availW = side ? root.clientWidth - 290 : root.clientWidth;
          main.style.width = Math.round(Math.max(260, Math.min(availW, availH, 760))) + 'px';
        }

        const isOver = () => !!ended || res.over;
        function left(seat) { let n = 0; for (let i = 0; i < 64; i++) { const p = st.b[i]; if (p && seatOf(p) === seat && !st.jumped.includes(i)) n++; } return n; }
        function kings(seat) { let n = 0; for (let i = 0; i < 64; i++) { const p = st.b[i]; if (p && seatOf(p) === seat && isKing(p) && !st.jumped.includes(i)) n++; } return n; }

        function paintStrip(el, seat) {
          const p = players[seat];
          TD.clear(el);
          el.style.setProperty('--pc', p.color);
          el.classList.toggle('active', !isOver() && st.turn === seat);
          const k = kings(seat);
          el.append(h('span', { class: 'dot', style: 'background:' + p.color }), h('span', { class: 'nm' }, p.name),
            h('span', { class: 'info' }, left(seat) + ' pieces' + (k ? ', ' + k + (k > 1 ? ' kings' : ' king') : '') + ' · took ' + st.caps[seat]));
        }

        function paintBoard(anim) {
          const xy = (sq) => [(sq & 7) * SQ, (sq >> 3) * SQ];
          let H = '';
          const lp = st.chain >= 0 ? st.path : st.lastPath;
          for (const q of lp) { const [x, y] = xy(q); H += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#f2b632" opacity=".32"/>`; }
          if (sel >= 0) { const [x, y] = xy(sel); H += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#2a9d8f" opacity=".6"/>`; }
          hl.innerHTML = H;
          let P = '';
          const moving = [];
          for (let i = 0; i < 64; i++) {
            const p = st.b[i];
            if (!p) continue;
            const [x, y] = xy(i);
            const from = anim && anim.to === i ? xy(anim.from) : null;
            const faded = st.jumped.includes(i);
            const g = `<g class="pc${from ? ' lift' : ''}" style="transform:translate(${from ? from[0] : x}px,${from ? from[1] : y}px)"${faded ? ' opacity=".35"' : ''}>${pieceSVG(slot(seatOf(p)), isKing(p))}</g>`;
            if (from) moving.push([g, x, y]); else P += g;
          }
          if (anim && anim.gone) for (const [q, p] of anim.gone) { const [x, y] = xy(q); P += `<g class="gone" style="transform:translate(${x}px,${y}px)" opacity=".35">${pieceSVG(slot(seatOf(p)), isKing(p))}</g>`; }
          P += moving.map((m) => m[0]).join('');
          pcs.innerHTML = P;
          if (moving.length) {
            pcs.getBoundingClientRect();
            requestAnimationFrame(() => requestAnimationFrame(() => {
              const g = pcs.querySelector('.pc.lift');
              if (!g) return;
              g.classList.remove('lift');
              g.style.transform = `translate(${moving[0][1]}px,${moving[0][2]}px)`;
            }));
          }
          let M = '';
          if (!isOver() && opts.show) {
            const movable = new Set(res.opts.map((o) => o.f));
            for (const q of movable) {
              if (q === sel) continue;
              const [x, y] = xy(q);
              M += `<circle class="ring" cx="${x + 50}" cy="${y + 50}" r="45" fill="none" stroke="#f2b632" stroke-width="7"/>`;
            }
            if (sel >= 0) for (const o of res.opts) {
              if (o.f !== sel) continue;
              const [x, y] = xy(o.t);
              M += `<circle cx="${x + 50}" cy="${y + 50}" r="16" fill="#f2b632" stroke="#5a3a00" stroke-width="3"/>`;
            }
          }
          mk.innerHTML = M;
        }

        function paint(anim) {
          const p = players[st.turn];
          paintBoard(anim);
          paintStrip(topStrip, 1);
          paintStrip(botStrip, 0);
          TD.clear(statusEl);
          statusEl.className = 'ck-status';
          if (isOver()) {
            const r = ended ? ended.reason : res.reason;
            // In Give-away the player with no pieces or no move is the winner.
            const win = ended ? ended.winner : give && res.winner != null ? 1 - res.winner : res.winner;
            let title, sub, color = '#7a8791';
            if (win != null && win >= 0) {
              const w = players[win], l = players[1 - win];
              title = w.name + ' wins!'; color = w.color;
              sub = give
                ? { none: w.name + ' has no pieces left. In Give-away that wins.', blocked: w.name + ' has no move left. In Give-away that wins.', resign: l.name + ' resigned.' }[r]
                : { none: w.name + ' took every piece.', blocked: l.name + ' has no move left.', resign: l.name + ' resigned.' }[r];
              banner.set(w, title);
            } else {
              title = "It's a draw";
              sub = r === 'quiet' ? '40 moves each with no jump and no new king.' : 'Both players agreed.';
              banner.set(null, title + '.');
            }
            statusEl.textContent = sub;
            statusEl.classList.add('info');
            if (!celebrated) TD.gameOver({ title, sub, color });
            celebrated = true;
            overBox.classList.remove('hidden');
            TD.store.del(SAVE);
          } else {
            banner.set(p, p.name + "'s turn");
            banner.insertBefore(h('span', { style: 'display:flex', html: `<svg viewBox="0 0 100 100" width="30" height="30">${pieceSVG(slot(st.turn), false)}</svg>` }), banner.firstChild);
            overBox.classList.add('hidden');
            let msg = note, cls = note ? 'info' : '';
            if (!msg && res.chain) { msg = forced ? 'Keep jumping! Your piece can jump again.' : 'Your piece can jump again. Jump, or end your turn.'; cls = 'alert'; }
            if (!msg && res.mustCapture) { msg = opts.show ? 'You must jump. The ringed pieces can jump.' : 'You must jump this turn. Which of your pieces can?'; cls = 'alert'; }
            if (!msg && st.quiet >= 60) { msg = 'No jump and no new king for ' + Math.floor(st.quiet / 2) + ' moves each. At 40 each, the game is a draw.'; cls = 'info'; }
            if (!msg) msg = (log.length ? '' : p.name + ' goes first. ') + (opts.show ? 'Tap a ringed piece, then tap a dot.' : 'Tap a piece, then tap where it should go.');
            statusEl.textContent = msg;
            if (cls) statusEl.classList.add(cls);
          }
          paintControls();
        }

        function paintControls() {
          TD.clear(controls); TD.clear(extraEl);
          if (isOver()) return;
          if (ask) {
            controls.appendChild(h('span', { class: 'ck-ask' }, ask.text));
            controls.appendChild(h('button', { class: 'btn primary', onclick: () => { const a = ask; ask = null; a.yes(); } }, ask.yesLabel));
            controls.appendChild(h('button', { class: 'btn ghost', onclick: () => { ask = null; paint(); } }, 'No'));
            return;
          }
          controls.appendChild(h('button', { class: 'btn ghost', disabled: !log.length, onclick: () => {
            ask = { text: 'Take back ' + undoWho() + "'s last move?", yesLabel: 'Yes, take it back', yes: undo };
            paintControls();
          } }, '↩ Undo'));
          if (res.chain && !forced) controls.appendChild(h('button', { class: 'btn sun', onclick: () => step({ stop: 1 }) }, 'End my turn'));
          controls.appendChild(h('button', { class: 'btn ghost tog' + (opts.show ? ' on' : ''), 'aria-pressed': String(opts.show),
            onclick: () => { opts.show = !opts.show; saveOpts(); paint(); } }, 'Show moves: ' + (opts.show ? 'on' : 'off')));
          extraEl.appendChild(h('button', { class: 'btn ghost', onclick: () => {
            ask = { text: 'Do both players agree to a draw?', yesLabel: 'Yes, draw', yes: () => { ended = { winner: null, reason: 'agreed' }; paint(); } };
            paintControls();
          } }, '½ Agree a draw'));
          extraEl.appendChild(h('button', { class: 'btn ghost', onclick: () => {
            const s = st.turn, who = players[s].name;
            ask = { text: 'Does ' + who + ' give up this game?', yesLabel: 'Yes, ' + who + ' resigns', yes: () => { ended = { winner: 1 - s, reason: 'resign' }; paint(); } };
            paintControls();
          } }, '🏳 Resign'));
          if (give) extraEl.appendChild(h('span', { class: 'chip' }, 'Give-away: lose all your pieces to win'));
          extraEl.appendChild(h('span', { class: 'chip' }, forced ? 'Jumps are a must' : 'Jumps are optional'));
          if (hcInfo) extraEl.appendChild(h('span', { class: 'chip' }, 'Head start: ' + players[hcInfo.seat].name + ' has ' + hcInfo.count + ' fewer'));
        }

        function tap(sq) {
          if (isOver()) return;
          ask = null;
          const p = st.b[sq];
          if (sel >= 0) {
            const m = res.opts.find((o) => o.f === sel && o.t === sq);
            if (m) { step(m); return; }
          }
          if (st.chain >= 0) {
            if (sq !== st.chain) { note = 'Your piece is in the middle of a jump. Tap a dot to keep jumping.'; TD.beep('bad'); }
            sel = st.chain; paint(); return;
          }
          if (p && seatOf(p) === st.turn) {
            if (sel === sq) { sel = -1; note = ''; paint(); return; }
            const n = res.opts.filter((o) => o.f === sq).length;
            if (n) { sel = sq; note = ''; TD.beep('tick'); }
            else {
              sel = -1;
              note = res.mustCapture ? 'You must jump, and this piece cannot. Pick a ringed piece.' : 'That piece is blocked. Pick another one.';
              TD.beep('bad');
            }
            paint();
            return;
          }
          if (sel >= 0) { note = 'That square is not allowed. Men move diagonally forward onto a dark square.'; TD.beep('bad'); sel = -1; paint(); return; }
          if (p) { note = 'That piece belongs to ' + players[seatOf(p)].name + '.'; TD.beep('bad'); paint(); }
        }

        function step(m) {
          const before = st;
          st = ENGINE.apply(st, m);
          log.push(m.stop ? { stop: 1 } : { f: m.f, t: m.t });
          res = ENGINE.status(st, forced);
          note = '';
          const anim = { from: m.stop ? -1 : m.f, to: m.stop ? -1 : m.t };
          if (st.turn !== before.turn) {
            // The turn ended: jumped pieces leave the board with a fade.
            anim.gone = before.jumped.concat(!m.stop && m.cap != null ? [m.cap] : []).map((q) => [q, before.b[q]]);
            sel = -1;
          } else sel = st.chain;
          save();
          const crowned = !m.stop && !isKing(before.b[m.f]) && isKing(st.b[m.t]);
          if (!res.over) TD.beep(m.cap != null || crowned ? 'good' : 'tick');
          paint(anim);
        }

        // Undo takes back a whole turn: every jump of a multi-jump goes back together. In the middle of a
        // multi-jump, it goes back to the start of the current turn.
        function turnStart() {
          let s0 = ENGINE.startState(first, hcInfo), k = 0;
          const starts = [0];
          for (const mv of log) {
            s0 = mv.stop ? ENGINE.apply(s0, mv) : ENGINE.apply(s0, ENGINE.options(s0, forced).find((o) => o.f === mv.f && o.t === mv.t) || mv);
            k++;
            if (s0.chain < 0) starts.push(k);
          }
          // starts = step counts where a turn had just ended; the last one is `log.length` unless mid-jump
          const n = log.length;
          return starts.filter((x) => x < n).pop() || 0;
        }
        function undoWho() {
          // whose move Undo takes back: the player in the middle of a jump, or the one who just moved
          return st.chain >= 0 ? players[st.turn].name : players[1 - st.turn].name;
        }
        function undo() {
          if (!log.length) return;
          const r = ENGINE.replay(log.slice(0, turnStart()), first, forced, hcInfo);
          st = r.st; log = r.log;
          res = ENGINE.status(st, forced);
          sel = st.chain >= 0 ? st.chain : -1; note = ''; ask = null;
          save();
          TD.beep('tick');
          paint();
        }

        onResize = layout;
        window.addEventListener('resize', onResize);
        if (st.chain >= 0) sel = st.chain;
        paint();
        if (isOver()) celebrated = true;
        layout();
        requestAnimationFrame(layout);
      }

      setup();
      return () => unbind();
    },
  });
})();
