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
  const AIDS = 'checkers:aids'; // { [player name]: true/false } for the move rings and dots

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
  // Moves (turns) in a log of steps: each hop of a multi-jump, and its "end my turn", belong to one move.
  const movesIn = (log) => (log || []).filter((m, i) => !m.stop && !(i > 0 && !log[i - 1].stop && log[i - 1].t === m.f)).length;

  // ======================= drawing =======================
  // Board area 0..800 with seat 0's home row at the bottom, frame around it. The frame is the same from both
  // ends; the squares, marks and pieces sit in one group that turns 180° when seat 1 is at the bottom.
  const SQ = 100, FR = 26;
  // How the board faces the players. Stored in the setup and in each saved game.
  const VIEWS = [
    ['face', 'Face to face', 'Lay the iPad flat between you. Each side faces its player.'],
    ['turn', 'Turn the board', 'The board turns after each move. Your pieces stay at the bottom.'],
    ['one', 'One side', 'The board stays still. You pick who sits at the bottom.'],
  ];
  const VIEW_IDS = VIEWS.map((v) => v[0]);
  const reducedMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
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
<radialGradient id="ckFrame" cx=".5" cy=".5" r=".71"><stop offset=".62" stop-color="#7a4c2a"/><stop offset=".86" stop-color="#633d20"/><stop offset="1" stop-color="#4a2c14"/></radialGradient>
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
<h3>Goal</h3>
<p class="goal">Take all the other player's pieces, or leave them stuck.</p>
<h3>Setup</h3>
<p>The app sets up 12 pieces each on the dark squares. Player 1 starts at the bottom and goes first.</p>
<p>The setup screen asks how you are sitting:</p>
<ul>
${VIEWS.map((v) => `<li><b>${v[1]}</b>: ${v[2].charAt(0).toLowerCase() + v[2].slice(1)}</li>`).join('\n')}
</ul>
<h3>On your turn</h3>
<ol>
<li>Tap one of your pieces with a yellow ring.</li>
<li>Tap a yellow dot to move it there.</li>
<li>Can it jump again? Tap the next dot.</li>
<li>Now it is the other player's turn. Their name lights up.</li>
</ol>
<h3>How to win</h3>
<p class="win">Take every enemy piece, or block them so they cannot move.</p>
${diagram(START_PIECES, { cap: 'The start. Orange moves up the board. Green moves down.' })}
<h3>How pieces move</h3>
<ul>
<li>A plain piece is called a <b>man</b>. It steps one square on the slant, forward.</li>
<li><b>Jump</b>: hop over an enemy piece next to you. The square behind it must be empty. You take the piece you hop over.</li>
<li>If you can jump, you must jump.</li>
<li>After a jump, the same piece keeps jumping if it can.</li>
<li>A man that reaches the far row becomes a <b>king</b>. It gets a gold crown. That ends your turn.</li>
<li>A king moves and jumps backwards too.</li>
</ul>
<div class="rd-row">
${diagram({ c3: 'a', d4: 'b' }, { cols: [1, 6], rows: [3, 7], rings: ['c3'], dots: ['e5'], arrows: [['c3', 'e5']], cap: 'Orange must jump green and land on e5.' })}
${diagram({ d4: 'A' }, { cols: [1, 6], rows: [2, 7], dots: ['c5', 'e5', 'c3', 'e3'], cap: 'A king can step to all four corners.' })}
</div>
<hr>
<h3>Example: a double jump</h3>
<p>Green left a gap. Orange jumps twice in one turn.</p>
${diagram({ b2: 'a', c3: 'b', e5: 'b', g7: 'b', h8: 'b' }, { cols: [0, 8], rows: [0, 8], rings: ['b2'], dots: ['d4', 'f6'], arrows: [['b2', 'd4'], ['d4', 'f6']], xs: [], cap: 'Orange jumps c3, then e5. It stops on f6, because h8 is full.' })}
<p>A jumping piece may turn a corner between jumps. If two jumps are possible, you pick one.</p>
${diagram({ e5: 'a', d4: 'b', d6: 'b', f6: 'b' }, { cols: [1, 7], rows: [0, 6], marks: ['c3'], faded: ['d4'], dots: ['c7', 'g7'], cap: 'After the first jump, this piece can go left or right.' })}
<h3>Tips</h3>
<ul>
<li>Keep your back row full. Then the other player cannot get a king.</li>
<li>A piece on the side edge cannot be jumped.</li>
<li>Move in pairs. A piece with a friend behind it is safe from the front.</li>
<li>Before you move, look where the other player could jump next.</li>
</ul>
<h3>Buttons on the screen</h3>
<ul>
<li><b>Drag</b>: you can also slide a piece with your finger. The squares it can go to light up. Let go anywhere else and it slides back.</li>
<li><b>Dots</b>: yellow rings and dots show what can move. Each player turns their own on or off. Off makes it harder, and dragging shows no squares either.</li>
<li>A piece you take flies to your row of taken pieces.</li>
<li><b>↶ Take back</b>: undoes the whole last turn, all jumps together. The other player says yes first.</li>
<li><b>Draw</b>: nobody wins, if you both agree. <b>Resign</b>: you give up.</li>
<li>Face to face: each player has their own Take back, Draw and Resign buttons.</li>
<li>40 moves each with no jump and no new king? Then it is a draw.</li>
</ul>
<h3>Setup choices</h3>
<ul>
<li><b>Give-away</b>: the opposite game. Lose all your pieces, or get stuck, and you win. Jumps are a must.</li>
<li><b>Captures optional</b>: jumping is your choice. Good for first games.</li>
</ul>
<h3>Head start</h3>
<p>Under <b>Head start for</b>, tap the newer player's name. Then pick 1 to 4 fewer. The other player starts with that many fewer pieces, from their back row. For a beginner, start with 3 fewer. Make it one smaller after each win.</p>
<h3>Make it yours</h3>
<ul>
<li>Play one game with jumps a must and one with jumps optional. Which do you like better? Why?</li>
<li>In Give-away, does a full back row still help? Try it and see.</li>
</ul>
<h3>Where it comes from</h3>
<p>Americans call this game checkers. In Britain it is called draughts. People have played it for hundreds of years. In some countries the board is 10 by 10. Kings can fly across it.</p>`;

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
.game-checkers .ck-strip .tray { flex: 1; min-width: 0; display: flex; align-items: center; overflow: hidden; padding-left: 4px; }
.game-checkers .ck-strip .tray svg { width: 20px; height: 22px; flex: none; margin-right: -8px; }
.game-checkers .ck-strip .tray b { margin-left: 12px; font-size: .9rem; color: var(--muted); }
.game-checkers .ck-strip .info { margin-left: auto; font-size: .9rem; color: var(--muted); white-space: nowrap; display: flex; align-items: center; gap: 4px; }
.game-checkers .ck-board { display: block; width: 100%; height: auto; touch-action: manipulation; filter: drop-shadow(0 6px 8px rgba(40,25,10,.28)); }
/* Rings on the pieces that can move stay still: with 4 to 8 of them on the board, a pulse is busy, not helpful.
   With Dots off, dragging a piece shows no target squares either. */
.game-checkers .ck-board.noaid .td-fx-mark { display: none; }
.game-checkers .ck-notes .btn { min-height: 44px; padding: 4px 12px; font-size: .9rem; }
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
.game-checkers .ck-first { margin: 0 0 6px; font-weight: 700; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.game-checkers .ck-first .btn { min-height: 44px; }
.game-checkers .ck-views { margin: 2px 0 0; padding-left: 1.2em; font-size: .9rem; color: var(--muted); line-height: 1.35; }
.game-checkers .ck-views li.on { color: var(--ink); }
/* Face to face: each player has a panel on their own edge. The far one is turned to face its player. Panels
   have a fixed height so the board never moves when the turn passes. */
.game-checkers .ck-game.face { --ph: 188px; grid-template-areas: "ptop" "main" "pbot" "settings"; }
.game-checkers .ck-game.face.side { grid-template-columns: minmax(200px, 1fr) auto minmax(200px, 1fr); column-gap: 16px;
  grid-template-rows: auto 1fr auto auto; grid-template-areas: "ptop main ." ". main ." ". main settings" ". main pbot"; }
.game-checkers .ck-panel { display: flex; flex-direction: column; gap: 6px; height: var(--ph); min-width: 0; }
.game-checkers .ck-game.face.side .ck-panel { height: auto; }
.game-checkers .ck-ptop { grid-area: ptop; align-self: start; transform: rotate(180deg); }
.game-checkers .ck-pbot { grid-area: pbot; align-self: end; }
.game-checkers .ck-line { font-weight: 800; text-align: center; min-height: 2.7em; display: flex; align-items: center; justify-content: center;
  padding: 4px 8px; border-radius: 12px; line-height: 1.25; }
.game-checkers .ck-line.alert { background: #fde3d8; color: #8a2d0e; }
.game-checkers .ck-line.info { background: #fff6dd; color: #6b4a00; }
.game-checkers .ck-line.wait { color: var(--muted); font-weight: 700; }
.game-checkers .ck-row, .game-checkers .ck-settings, .game-checkers .ck-notes { display: flex; gap: 8px; justify-content: center; align-items: center; flex-wrap: wrap; }
.game-checkers .ck-row { min-height: 46px; }
.game-checkers .ck-settings { grid-area: settings; }
.game-checkers .ck-row .btn, .game-checkers .ck-settings .btn { min-height: 46px; padding: 6px 12px; font-size: .95rem; }
.game-checkers .ck-notes .chip { white-space: normal; text-align: center; }
.game-checkers .ck-strip .yt { background: var(--pc); color: #fff; border-radius: 999px; padding: 2px 10px; font-size: .8rem; white-space: nowrap; flex: none; }
.game-checkers .ck-game.face.side .ck-strip { flex-wrap: wrap; }
main#app:has(> .game-checkers .ck-game.face.side) { max-width: none; }
@media (max-width: 520px) { .game-checkers .ck-game.face { --ph: 196px; } .game-checkers .ck-line { font-size: .92rem; } }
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
    icon: '🔴',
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
      let onResize = null, stopSpin = null;
      const unbind = () => {
        if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
        if (stopSpin) { stopSpin(); stopSpin = null; }
      };
      let opts = Object.assign({ show: true, forced: true, give: false }, TD.store.get(OPTS, {}));
      const saveOpts = () => TD.store.set(OPTS, opts);
      // How you are sitting: 'face' | 'turn' | 'one'; for 'one', which seat (0 = player 1) is at the bottom.
      let viewPick = TD.store.get('checkers:view', 'face');
      if (!VIEW_IDS.includes(viewPick)) viewPick = 'face';
      let bottomPick = TD.store.get('checkers:bottom', 0) === 1 ? 1 : 0;
      let guideNow = false; // "Show me how" on the setup screen: run the guided first turn as soon as the game opens
      const dropGuide = () => {
        document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };

      function setup() {
        unbind();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && Array.isArray(saved.players) && saved.players.length === 2 && Array.isArray(saved.log)) {
          // Older saves have no view: use the choice below. Player 1 sat at the bottom then.
          const resumeView = () => ({ view: VIEW_IDS.includes(saved.view) ? saved.view : viewPick, bottom: saved.bottom === 1 ? 1 : 0 });
          root.appendChild(h('div', { class: 'card ck-resume center' },
            h('h3', null, 'A game is still going'),
            h('p', { class: 'muted' }, (saved.give ? 'Give-away. ' : '') + saved.players[0].name + ' and ' + saved.players[1].name + ', ' + movesIn(saved.log) + ' moves played.'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.first, saved.forced, saved.hc, saved.log, !!saved.give, resumeView()) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
          return; // while a game is saved, only its card shows: Continue, or New game for the setup
        }
        // Head start for a player (by colour slot): the OTHER player starts with fewer pieces. Stored as forSlot;
        // older settings stored slot = the player with fewer pieces.
        let hc = Object.assign({ slot: -1, count: 1 }, TD.store.get('checkers:hc', {}));
        if (hc.forSlot == null) hc.forSlot = hc.slot >= 0 ? 1 - hc.slot : -1;
        delete hc.slot;
        let liveNames = TD.names();
        const capSeg = h('div', { class: 'seg' }), whoSeg = h('div', { class: 'seg' }), cntSeg = h('div', { class: 'seg' });
        const goalSeg = h('div', { class: 'seg' }), goalNote = h('p', { class: 'small muted' }), capNote = h('p', { class: 'small muted' }), hcNote = h('p', { class: 'small muted' }), hcBox = h('div', { class: 'ck-setopt' }), capBox = h('div', { class: 'ck-setopt' });
        const viewSeg = h('div', { class: 'seg' }), viewList = h('ul', { class: 'ck-views' }), bottomSeg = h('div', { class: 'seg' });
        const draw = () => {
          TD.clear(capSeg); TD.clear(whoSeg); TD.clear(cntSeg); TD.clear(goalSeg); TD.clear(viewSeg); TD.clear(viewList); TD.clear(bottomSeg);
          VIEWS.forEach(([v, label, line]) => {
            viewSeg.appendChild(h('button', { class: 'seg-btn' + (viewPick === v ? ' on' : ''),
              onclick: () => { viewPick = v; TD.store.set('checkers:view', v); draw(); } }, label));
            viewList.appendChild(h('li', { class: viewPick === v ? 'on' : '' }, h('b', null, label + ': '), line));
          });
          [0, 1].forEach((v) => bottomSeg.appendChild(h('button', {
            class: 'seg-btn' + (bottomPick === v ? ' on' : ''), onclick: () => { bottomPick = v; TD.store.set('checkers:bottom', v); draw(); },
          }, h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }),
          (liveNames[v] || 'Player ' + (v + 1)) + ' at the bottom')));
          bottomSeg.classList.toggle('hidden', viewPick !== 'one');
          [[false, 'Normal'], [true, 'Give-away']].forEach(([v, label]) => goalSeg.appendChild(h('button', {
            class: 'seg-btn' + (opts.give === v ? ' on' : ''), onclick: () => { opts.give = v; saveOpts(); draw(); } }, label)));
          goalNote.textContent = opts.give
            ? 'Give-away: lose all your pieces, or get stuck, to win.'
            : 'Normal: take all their pieces, or leave them stuck.';
          capBox.classList.toggle('hidden', opts.give);
          hcBox.classList.toggle('hidden', opts.give);
          [[true, 'Must capture'], [false, 'Captures optional']].forEach(([v, label]) => capSeg.appendChild(h('button', {
            class: 'seg-btn' + (opts.forced === v ? ' on' : ''), onclick: () => { opts.forced = v; saveOpts(); draw(); } }, label)));
          [[-1, 'Nobody'], [0, liveNames[0] || 'Player 1'], [1, liveNames[1] || 'Player 2']].forEach(([v, label]) => whoSeg.appendChild(h('button', {
            class: 'seg-btn' + (hc.forSlot === v ? ' on' : ''), onclick: () => { hc.forSlot = v; TD.store.set('checkers:hc', hc); draw(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          [[1, '1 fewer'], [2, '2 fewer'], [3, '3 fewer'], [4, '4 fewer']].forEach(([v, label]) => cntSeg.appendChild(h('button', {
            class: 'seg-btn' + (hc.count === v ? ' on' : ''), onclick: () => { hc.count = v; TD.store.set('checkers:hc', hc); draw(); } }, label)));
          cntSeg.classList.toggle('hidden', hc.forSlot < 0);
          capNote.textContent = opts.forced ? 'Real rules: if you can jump, you must.' : 'Jumping is your choice. Easier for first games.';
          const giver = 1 - hc.forSlot;
          hcNote.textContent = hc.forSlot < 0 ? 'Tap the newer player. The other player then starts with fewer pieces.'
            : (liveNames[giver] || 'Player ' + (giver + 1)) + ' starts with ' + hc.count + ' fewer, from the back row.';
        };
        draw();
        const extra = h('div', { class: 'ck-setopt' },
          h('p', { class: 'ck-first' }, 'First time? ', h('button', { class: 'btn ghost', onclick: () => {
            guideNow = true; const go = root.querySelector('.setup .btn.primary.big'); if (go) go.click(); } }, '👀 Show me how')),
          h('p', { class: 'small muted' }, 'Player 1 starts at the bottom and goes first. "Play again" swaps who goes first.'),
          h('h3', null, 'How are you sitting?'), viewSeg, viewList, bottomSeg,
          h('h3', { class: 'mt' }, 'How to win'), goalSeg, goalNote,
          capBox, hcBox);
        capBox.append(h('h3', { class: 'mt' }, 'Jumping'),
          capSeg, capNote);
        hcBox.append(h('h3', { class: 'mt' }, 'Head start for'),
          whoSeg, cntSeg, hcNote);
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra, startLabel: 'Start' }, (ps) => {
          TD.store.del(SAVE);
          // Saved games keep the old meaning: slot = the colour slot of the player with fewer pieces.
          play(ps, 0, opts.give || opts.forced, !opts.give && hc.forSlot >= 0 ? { slot: 1 - hc.forSlot, count: hc.count } : null, [], opts.give,
            { view: viewPick, bottom: viewPick === 'one' ? bottomPick : 0 });
        });
        root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); draw(); }));
      }

      // players[0] starts at the bottom of the board (seat 0). first = seat that moves first.
      // hc = { slot, count }: the player with colour slot `slot` starts with `count` fewer pieces.
      // give = Give-away: the player who loses all their pieces, or is stuck, wins.
      // vw = { view, bottom }: 'face' (face to face), 'turn' (the board turns to the player to move) or 'one'
      // (fixed, with seat `bottom` at the bottom of the screen).
      function play(players, first, forced, hc, startLog, give, vw) {
        unbind();
        dropGuide();
        const wantGuide = guideNow; guideNow = false;
        TD.clear(root);
        window.scrollTo(0, 0); // a long setup screen leaves the page scrolled; start every game at the top
        const hcSeat = !hc ? -1 : players[0].index === hc.slot ? 0 : players[1].index === hc.slot ? 1 : -1;
        const hcInfo = hcSeat >= 0 ? { seat: hcSeat, count: hc.count } : null;
        let { st, log } = ENGINE.replay(startLog, first, forced, hcInfo);
        let res = ENGINE.status(st, forced);
        let ended = null, sel = -1, note = '', ask = null, celebrated = false;
        // Motion: `animating` while a move flies; `gen` goes up on every move and Take back, so a late callback from
        // an older move (or a pending end card) sees it is stale and does nothing.
        let animating = false, gen = 0, pendingSettle = null;
        let waitNote = null; // face to face: { seat, text } for the player who is waiting (they tried to move)
        const dragging = new Set(); // pieces held by a finger right now (face to face can have two)
        const view = VIEW_IDS.includes(vw && vw.view) ? vw.view : 'face';
        const bottom = view === 'one' && vw && vw.bottom === 1 ? 1 : 0;
        const face = view === 'face';
        const save = () => TD.store.set(SAVE, { players, first, forced, hc: hc || null, log, give: !!give, view, bottom });
        const slot = (seat) => players[seat].index;
        // Move rings and dots are set per player, by name. A name with no setting uses the old shared option.
        const aids = TD.store.get(AIDS, {});
        const aidOf = (seat) => (typeof aids[players[seat].name] === 'boolean' ? aids[players[seat].name] : opts.show !== false);
        const setAid = (seat, v) => { aids[players[seat].name] = v; TD.store.set(AIDS, aids); };

        // Board angle on screen: 0 puts seat 0's home row at the bottom, 180 puts seat 1's there.
        // rot is where the board is (or is turning to); shown is the angle drawn right now.
        const wantRot = () => ((view === 'turn' ? st.turn : bottom) === 1 ? 180 : 0);
        let rot = wantRot(), shown = rot, spinT = 0, spinRaf = 0, busyUntil = 0;
        const topSeat = () => (rot ? 0 : 1);
        // Face to face: the far player's crowns are turned to face them. The discs stay lit from the same side.
        const crownAng = (seat) => (face && seat === topSeat() ? 180 : 0);

        const banner = TD.turnBanner();
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', `${-FR} ${-FR} ${800 + 2 * FR} ${800 + 2 * FR}`);
        svg.setAttribute('class', 'ck-board');
        const frame = `<rect x="${-FR}" y="${-FR}" width="${800 + 2 * FR}" height="${800 + 2 * FR}" rx="20" fill="url(#ckFrame)"/>` +
          `<rect x="${-FR}" y="${-FR}" width="${800 + 2 * FR}" height="${800 + 2 * FR}" rx="20" fill="url(#ckGrain)"/>` +
          `<rect x="-4" y="-4" width="808" height="808" rx="3" fill="#2e1b0b" opacity=".6"/>`;
        let base = '';
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++)
          base += `<rect x="${c * SQ}" y="${r * SQ}" width="${SQ}" height="${SQ}" fill="url(#${(r + c) % 2 ? 'ckSqD' : 'ckSqL'})"/>`;
        base += `<rect width="800" height="800" fill="url(#ckGrain)"/>`;
        // Drop targets for dragging: one see-through square per dark square, under the pieces.
        let tgts = '';
        for (let q = 0; q < 64; q++) if (((q >> 3) + (q & 7)) % 2) tgts += `<rect class="ck-t" data-sq="${q}" x="${(q & 7) * SQ}" y="${(q >> 3) * SQ}" width="${SQ}" height="${SQ}" fill="transparent"/>`;
        svg.innerHTML = `<g>${frame}</g><g class="ck-rot"><g>${base}</g><g class="hl"></g><g class="tg">${tgts}</g><g class="pcs"></g><g class="mk"></g></g>`;
        const rotG = svg.querySelector('.ck-rot');
        const hl = svg.querySelector('.hl'), pcs = svg.querySelector('.pcs'), mk = svg.querySelector('.mk'), tg = svg.querySelector('.tg');
        const topStrip = h('div', { class: 'ck-strip' }), botStrip = h('div', { class: 'ck-strip' });
        const panelTop = h('div', { class: 'ck-panel ck-ptop' }), panelBot = h('div', { class: 'ck-panel ck-pbot' });
        const main = h('div', { class: 'ck-main' }, face ? svg : [topStrip, svg, botStrip]);
        const statusEl = h('div', { class: 'ck-status' });
        const controls = h('div', { class: 'ck-controls' });
        const extraEl = h('div', { class: 'ck-extra' });
        const again = () => { TD.store.del(SAVE); play(players, 1 - first, forced, hc, [], give, { view, bottom }); };
        const change = () => { TD.store.del(SAVE); setup(); };
        const overBox = h('div', { class: 'game-over hidden' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: again }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: change }, 'Change players')));
        const game = face
          ? h('div', { class: 'ck-game face', 'data-view': view }, panelTop, main, panelBot)
          : h('div', { class: 'ck-game', 'data-view': view }, banner, main, statusEl, controls, extraEl, overBox);
        root.appendChild(game);

        svg.addEventListener('click', (e) => {
          const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
          const m = svg.getScreenCTM(); if (!m) return;
          const p = pt.matrixTransform(m.inverse());
          if (p.x < 0 || p.y < 0 || p.x >= 800 || p.y >= 800) return;
          // The squares are drawn seat-0-at-the-bottom and turned with the board: undo the turn.
          const x = rot ? 800 - p.x : p.x, y = rot ? 800 - p.y : p.y;
          tap(Math.min(7, Math.floor(y / SQ)) * 8 + Math.min(7, Math.floor(x / SQ)));
        });

        function layout() {
          const side = window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.15;
          game.classList.toggle('side', side);
          let availW, availH;
          if (face) {
            const top = game.getBoundingClientRect().top + window.scrollY;
            if (side) {
              availH = window.innerHeight - top - 18;
              availW = game.clientWidth - 2 * 200 - 2 * 16;
            } else {
              // 30: the page's own bottom padding as well, so a flat iPad never scrolls under a palm.
              availH = window.innerHeight - top - panelTop.offsetHeight - panelBot.offsetHeight - 2 * 8 - 30;
              availW = root.clientWidth;
            }
          } else {
            const top = main.getBoundingClientRect().top + window.scrollY;
            const strips = topStrip.offsetHeight + botStrip.offsetHeight + 12;
            availH = window.innerHeight - top - strips - 18;
            if (!side) availH -= statusEl.offsetHeight + Math.max(50, controls.offsetHeight) + 22;
            availW = side ? root.clientWidth - 290 : root.clientWidth;
          }
          main.style.width = Math.round(Math.max(260, Math.min(availW, availH, 760))) + 'px';
        }

        const isOver = () => !!ended || res.over;
        function left(seat) { let n = 0; for (let i = 0; i < 64; i++) { const p = st.b[i]; if (p && seatOf(p) === seat && !st.jumped.includes(i)) n++; } return n; }
        function kings(seat) { let n = 0; for (let i = 0; i < 64; i++) { const p = st.b[i]; if (p && seatOf(p) === seat && isKing(p) && !st.jumped.includes(i)) n++; } return n; }

        function paintStrip(el, seat) {
          const p = players[seat];
          TD.clear(el);
          el.dataset.seat = seat; // the captured tray that jumped pieces fly to
          el.style.setProperty('--pc', p.color);
          const myTurn = !isOver() && st.turn === seat;
          el.classList.toggle('active', myTurn);
          const k = kings(seat);
          // Captured tray: the pieces this player has taken, as small discs in the other player's colour.
          const n = st.caps[seat], disc = `<svg viewBox="-4 -4 108 116" aria-hidden="true">${pieceSVG(slot(1 - seat), false)}</svg>`;
          const tray = h('span', { class: 'tray', 'aria-label': p.name + ' has taken ' + n, html: disc.repeat(n) + (n ? '<b>' + n + '</b>' : '') });
          el.append(h('span', { class: 'dot', style: 'background:' + p.color }), h('span', { class: 'nm' }, p.name),
            ...(face && myTurn ? [h('span', { class: 'yt' }, 'Your turn')] : []), tray,
            h('span', { class: 'info' }, left(seat) + ' left' + (k ? ', ' + k + (k > 1 ? ' kings' : ' king') : '')));
        }
        function paintStrips() {
          if (face) return;
          paintStrip(topStrip, topSeat());
          paintStrip(botStrip, 1 - topSeat());
        }

        // Each piece turns back against the board group (data-a = its screen angle), so it stays upright.
        // The see-through box makes the piece's bounding box centred on its square, so td-fx moves and rings line up.
        const pieceG = (p, x, y, cls, extra) => {
          const ca = crownAng(seatOf(p));
          return `<g class="${cls}" transform="translate(${x} ${y})" data-td-shape="circle"${extra || ''}><g class="pr" data-a="0" transform="rotate(${-shown} 50 50)">` +
            '<rect x="10" y="6" width="80" height="88" fill="none"/>' +
            pieceSVG(slot(seatOf(p)), false) + (isKing(p) ? `<g class="crown" transform="rotate(${ca} 50 50)"><g class="ck-cr">${CROWN}</g></g>` : '') + '</g></g>';
        };
        function setAngles(th) {
          shown = th;
          rotG.setAttribute('transform', `rotate(${th} 400 400)`);
          svg.querySelectorAll('.pr').forEach((g) => g.setAttribute('transform', `rotate(${g.dataset.a - th} 50 50)`));
        }
        function haltSpin() { clearTimeout(spinT); cancelAnimationFrame(spinRaf); spinT = spinRaf = 0; }
        stopSpin = haltSpin;
        // "Turn the board": after `delay` ms (the move slides first) the board turns so the player to move has
        // their pieces at the bottom. The pieces turn back as it goes, so crowns stay upright.
        function turnBoard(delay) {
          haltSpin();
          const target = wantRot();
          if (target === rot && shown === rot) { busyUntil = 0; return; }
          const quick = reducedMotion();
          busyUntil = performance.now() + delay + (quick ? 40 : 560);
          spinT = setTimeout(() => {
            spinT = 0;
            rot = target;
            paintStrips();
            const from = shown, t0 = performance.now();
            if (quick) { setAngles(target); busyUntil = 0; return; }
            const frame = (now) => {
              const k = Math.min(1, (now - t0) / 500), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2;
              setAngles(from + (target - from) * e);
              if (k < 1) spinRaf = requestAnimationFrame(frame);
              else { spinRaf = 0; busyUntil = 0; }
            };
            spinRaf = requestAnimationFrame(frame);
          }, delay);
        }

        function paintBoard() {
          const xy = (sq) => [(sq & 7) * SQ, (sq >> 3) * SQ];
          rotG.setAttribute('transform', `rotate(${shown} 400 400)`);
          let H = '';
          const lp = st.chain >= 0 ? st.path : st.lastPath;
          // Last move: every square of the path gets a gold wash and a pale frame, easy to see on the dark squares.
          for (const q of lp) { const [x, y] = xy(q); H += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#f2b632" opacity=".3"/><rect x="${x + 4}" y="${y + 4}" width="${SQ - 8}" height="${SQ - 8}" rx="6" fill="none" stroke="#fff1c4" stroke-width="5" opacity=".75"/>`; }
          if (sel >= 0) { const [x, y] = xy(sel); H += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#2a9d8f" opacity=".6"/>`; }
          hl.innerHTML = H;
          let P = '';
          // Pieces jumped in this turn have already flown to the captured tray.
          for (let i = 0; i < 64; i++) {
            const p = st.b[i];
            if (!p || st.jumped.includes(i)) continue;
            const [x, y] = xy(i);
            P += pieceG(p, x, y, 'pc', ` data-sq="${i}"`);
          }
          pcs.innerHTML = P;
          svg.classList.toggle('noaid', !isOver() && !aidOf(st.turn));
          bindDrags();
          let M = '';
          if (!isOver() && aidOf(st.turn)) {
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
            // "You must jump": a faint arrow from each ringed piece over the piece it can take, so the rule shows.
            if (res.mustCapture && sel < 0) for (const o of res.opts) {
              if (o.cap == null) continue;
              const [x1, y1] = xy(o.f), [x2, y2] = xy(o.t), dx = Math.sign(x2 - x1), dy = Math.sign(y2 - y1);
              const ax = x2 + 50 - dx * 22, ay = y2 + 50 - dy * 22;
              M += `<g opacity=".7" stroke-linecap="round" stroke-linejoin="round" fill="none" pointer-events="none">` +
                `<path d="M${x1 + 50 + dx * 30} ${y1 + 50 + dy * 30} L${ax} ${ay}" stroke="#fff1c4" stroke-width="12"/>` +
                `<path d="M${x1 + 50 + dx * 30} ${y1 + 50 + dy * 30} L${ax} ${ay}" stroke="#b5651d" stroke-width="6" stroke-dasharray="2 12"/>` +
                `<path d="M${ax - dx * 18} ${ay} L${ax} ${ay} L${ax} ${ay - dy * 18}" stroke="#b5651d" stroke-width="7"/></g>`;
            }
          }
          // No move left: red dashed rings on the stuck player's pieces show why the game ended.
          if (!ended && res.over && res.reason === 'blocked') for (let i = 0; i < 64; i++) {
            const p = st.b[i];
            if (!p || seatOf(p) !== st.turn) continue;
            const [x, y] = xy(i);
            M += `<circle cx="${x + 50}" cy="${y + 50}" r="45" fill="none" stroke="#c0392b" stroke-width="7" stroke-dasharray="14 9"/>`;
          }
          mk.innerHTML = M;
        }

        // The message for the player to move, and its colour class.
        function turnMsg() {
          const p = players[st.turn];
          let msg = note, cls = note ? 'info' : '';
          if (!msg && res.chain) { msg = forced ? 'Your piece can jump again. Tap the next dot.' : 'Your piece can jump again. Tap a dot, or tap End my turn.'; cls = 'alert'; }
          if (!msg && res.mustCapture) { msg = aidOf(st.turn) ? 'You must jump. Tap a ringed piece, then a dot.' : 'You must jump this turn. Find a piece that can.'; cls = 'alert'; }
          if (!msg && st.quiet >= 60) { msg = 'No jump and no new king for ' + Math.floor(st.quiet / 2) + ' moves each. At 40 each, it is a draw.'; cls = 'info'; }
          if (!msg) msg = (log.length ? '' : p.name + ' goes first. ') + (aidOf(st.turn) ? 'Tap a ringed piece, then tap a dot.' : 'Tap a piece, then tap where it should go.');
          return { msg, cls };
        }
        function overInfo() {
          const r = ended ? ended.reason : res.reason;
          // In Give-away the player with no pieces or no move is the winner.
          const win = ended ? ended.winner : give && res.winner != null ? 1 - res.winner : res.winner;
          if (win != null && win >= 0) {
            const w = players[win], l = players[1 - win];
            const nw = left(win), nl = left(1 - win), pcs = (n) => n + (n === 1 ? ' piece' : ' pieces');
            return { win: w, title: w.name + ' wins!', color: w.color, sub: give
              ? { none: w.name + ' has no pieces left. In Give-away that wins. ' + l.name + ' still had ' + pcs(nl) + '.',
                blocked: w.name + ' has ' + pcs(nw) + ' left, but none can move. In Give-away that wins.', resign: l.name + ' resigned.' }[r]
              : { none: w.name + ' took every piece. ' + w.name + ' still has ' + pcs(nw) + '.',
                blocked: l.name + ' has ' + pcs(nl) + ' left, but none can move. The red rings show them.', resign: l.name + ' resigned.' }[r] };
          }
          return { win: null, title: "It's a draw", color: '#7a8791', sub: r === 'quiet' ? '40 moves each with no jump and no new king.' : 'Both players agreed.' };
        }

        // A repaint while a move is still flying finishes the flight first, so nothing shows a half-moved board.
        function paint() {
          if (animating) TD.fx.skip();
          paintBoard();
          paintText();
        }
        // Everything but the board: used on its own while a piece is being dragged, so the dragged piece stays.
        function paintText() {
          const p = players[st.turn];
          paintStrips();
          const over = isOver() ? overInfo() : null;
          if (over) {
            if (!celebrated) celebrate(over);
            celebrated = true;
            TD.store.del(SAVE);
          }
          if (face) {
            paintPanel(panelTop, topSeat(), over);
            paintPanel(panelBot, 1 - topSeat(), over);
            return;
          }
          TD.clear(statusEl);
          statusEl.className = 'ck-status';
          if (over) {
            banner.set(over.win, over.win ? over.title : over.title + '.');
            statusEl.textContent = over.sub;
            statusEl.classList.add('info');
            overBox.classList.remove('hidden');
          } else {
            banner.set(p, p.name + "'s turn");
            banner.insertBefore(h('span', { style: 'display:flex', html: `<svg viewBox="0 0 100 100" width="30" height="30">${pieceSVG(slot(st.turn), false)}</svg>` }), banner.firstChild);
            overBox.classList.add('hidden');
            const t = turnMsg();
            statusEl.textContent = t.msg;
            if (t.cls) statusEl.classList.add(t.cls);
          }
          paintControls();
        }

        // The dots button belongs to the player to move and names them. Face to face, each player has their own
        // in their own panel, so it just says "Dots".
        const showToggle = (seat) => {
          const s = seat == null ? st.turn : seat, on = aidOf(s), lab = 'Dots for ' + players[s].name;
          return h('button', { class: 'btn ghost tog' + (on ? ' on' : ''), 'aria-pressed': String(on), 'aria-label': lab,
            onclick: () => { setAid(s, !on); paint(); } }, (on ? '✓ ' : '') + (seat == null ? lab : 'Dots'));
        };
        const chips = () => [
          give ? h('span', { class: 'chip' }, 'Give-away: lose all your pieces to win') : null,
          h('span', { class: 'chip' }, forced ? 'Jumps are a must' : 'Jumps are optional'),
          hcInfo ? h('span', { class: 'chip' }, 'Head start for ' + players[1 - hcInfo.seat].name + ': ' + players[hcInfo.seat].name + ' has ' + hcInfo.count + ' fewer') : null].filter(Boolean);
        const askButtons = () => [
          h('button', { class: 'btn primary', onclick: () => { const a = ask; ask = null; a.yes(); } }, ask.yesLabel),
          h('button', { class: 'btn ghost', onclick: () => { ask = null; paint(); } }, ask.noLabel || 'No')];
        const endTurnBtn = () => h('button', { class: 'btn sun', onclick: () => step({ stop: 1 }) }, 'End my turn');

        // Face to face: the panel on this seat's edge. Its line faces that player; questions for them open here.
        function paintPanel(el, seat, over) {
          TD.clear(el);
          const me = players[seat], opp = players[1 - seat];
          const stripEl = h('div', { class: 'ck-strip' });
          paintStrip(stripEl, seat);
          const line = h('div', { class: 'ck-line' }), row = h('div', { class: 'ck-row' });
          const mine = !over && ask && (ask.side != null ? ask.side : st.turn) === seat;
          if (over) {
            line.textContent = over.title + ' ' + over.sub;
            line.classList.add('info');
            // Both players can start the next game from their own side.
            row.append(h('button', { class: 'btn primary', onclick: again }, 'Play again'),
              h('button', { class: 'btn ghost', onclick: change }, 'Change players'));
          } else if (mine) {
            line.textContent = ask.text;
            line.classList.add('info');
            row.append(...askButtons());
          } else {
            if (st.turn === seat) {
              const t = turnMsg();
              line.textContent = t.msg;
              if (t.cls) line.classList.add(t.cls);
            } else if (waitNote && waitNote.seat === seat) {
              line.textContent = waitNote.text;
              line.classList.add('info');
            } else {
              line.textContent = 'Wait for ' + opp.name + "'s move.";
              line.classList.add('wait');
            }
            // Undo sits with the player whose move it takes back; the other player is asked to agree.
            if (log.length && undoSeat() === seat) row.append(h('button', { class: 'btn ghost', onclick: () => {
              ask = { side: 1 - seat, text: me.name + ' wants to take back the last move. Is that OK?', yesLabel: 'Yes, take it back', yes: undo };
              paint();
            } }, '↶ Take back'));
            if (st.turn === seat && res.chain && !forced) row.append(endTurnBtn());
            row.append(h('button', { class: 'btn ghost', onclick: () => {
              ask = { side: 1 - seat, text: me.name + ' offers a draw. Do you agree?', yesLabel: 'Yes, draw', noLabel: 'No, play on',
                yes: () => { ended = { winner: null, reason: 'agreed' }; paint(); } };
              paint();
            } }, '½ Offer draw'));
            row.append(h('button', { class: 'btn ghost', onclick: () => {
              ask = { side: seat, text: me.name + ', do you want to give up this game?', yesLabel: 'Yes, I give up',
                yes: () => { ended = { winner: 1 - seat, reason: 'resign' }; paint(); } };
              paint();
            } }, '🏳 Resign'));
          }
          el.append(stripEl, line, row, h('div', { class: 'ck-notes' }, chips(), over ? null : showToggle(seat)));
        }

        function paintControls() {
          TD.clear(controls); TD.clear(extraEl);
          if (isOver()) return;
          if (ask) {
            controls.appendChild(h('span', { class: 'ck-ask' }, ask.text));
            controls.append(...askButtons());
            return;
          }
          controls.appendChild(h('button', { class: 'btn ghost', disabled: !log.length, onclick: () => {
            ask = { text: 'Take back ' + players[undoSeat()].name + "'s last move?", yesLabel: 'Yes, take it back', yes: undo };
            paintControls();
          } }, '↶ Take back'));
          if (res.chain && !forced) controls.appendChild(endTurnBtn());
          controls.appendChild(showToggle());
          extraEl.appendChild(h('button', { class: 'btn ghost', onclick: () => {
            ask = { text: 'Do both players agree to a draw?', yesLabel: 'Yes, draw', yes: () => { ended = { winner: null, reason: 'agreed' }; paint(); } };
            paintControls();
          } }, '½ Agree a draw'));
          extraEl.appendChild(h('button', { class: 'btn ghost', onclick: () => {
            const s = st.turn, who = players[s].name;
            ask = { text: 'Does ' + who + ' give up this game?', yesLabel: 'Yes, ' + who + ' resigns', yes: () => { ended = { winner: 1 - s, reason: 'resign' }; paint(); } };
            paintControls();
          } }, '🏳 Resign'));
          extraEl.append(...chips());
        }

        const pcEl = (sq) => pcs.querySelector('.pc[data-sq="' + sq + '"]');
        // Screen point of a square's centre, through the board's turn.
        const sqPt = (sq) => {
          const m = rotG.getScreenCTM(), pt = svg.createSVGPoint();
          pt.x = (sq & 7) * SQ + SQ / 2; pt.y = (sq >> 3) * SQ + SQ / 2;
          const q = pt.matrixTransform(m);
          return { x: q.x, y: q.y };
        };
        // Not allowed: the piece gives a small shake and the reason shows in the status line.
        const nope = (sq) => {
          TD.sound('nope');
          const e = sq >= 0 ? pcEl(sq) : null;
          if (e) TD.fx.shake(e, { px: 5 });
        };
        // Why a piece can't go (for taps on pieces and for drags that glide back).
        function whyNot(sq) {
          const p = st.b[sq];
          if (!p) return '';
          if (seatOf(p) !== st.turn) return face ? 'It is ' + players[st.turn].name + "'s turn. Wait for your go." : 'That is ' + players[seatOf(p)].name + "'s piece. Move one of yours.";
          if (st.chain >= 0 && sq !== st.chain) return 'Your piece is still jumping. Move that one.';
          if (!res.opts.some((o) => o.f === sq)) return res.mustCapture ? 'This piece cannot jump. Use a piece that can.' : 'That piece is stuck. Try another one.';
          return aidOf(st.turn) ? 'It cannot go there. Drop it on a ringed square.' : 'It cannot go there. Try another square.';
        }

        function tap(sq) {
          // A tap while a move is flying finishes the move and does nothing else, so it never acts on an old board.
          if (animating) { TD.fx.skip(); return; }
          if (dragging.size || isOver() || performance.now() < busyUntil) return;
          ask = null; waitNote = null;
          const p = st.b[sq];
          if (sel >= 0) {
            const m = res.opts.find((o) => o.f === sel && o.t === sq);
            if (m) { step(m); return; }
          }
          if (st.chain >= 0) {
            const bad = sq !== st.chain;
            if (bad) note = 'Your piece is still jumping. Tap a dot to keep going.';
            sel = st.chain; paint(); if (bad) nope(st.chain); return;
          }
          if (p && seatOf(p) === st.turn) {
            if (sel === sq) { sel = -1; note = ''; paint(); return; }
            const n = res.opts.filter((o) => o.f === sq).length;
            if (n) { sel = sq; note = ''; TD.sound('tap'); paint(); }
            else {
              sel = -1;
              note = res.mustCapture ? 'This piece cannot jump. Tap a piece that can.' : 'That piece is stuck. Tap another one.';
              paint(); nope(sq);
            }
            return;
          }
          if (sel >= 0) { const was = sel; note = 'It cannot go there. Tap your piece again, then a dot.'; sel = -1; paint(); nope(was); return; }
          if (p) { note = 'That is ' + players[seatOf(p)].name + "'s piece. Tap one of yours."; paint(); nope(sq); }
          else if ((sq >> 3) % 2 === (sq & 7) % 2) { note = 'Pieces only use the dark squares. Tap one of your pieces.'; paint(); nope(-1); }
          else { note = 'That square is empty. Tap one of your pieces first.'; paint(); nope(-1); }
        }

        // Drag: every piece can be picked up. Squares it may go to glow while it is held; anywhere else, it glides
        // back with a shake and the reason. Tap-tap still works. Face to face, both players can hold a piece at once.
        function bindDrags() {
          TD.fx.undrag(); // the old pieces are gone
          if (isOver()) return;
          const all = Array.from(tg.children);
          pcs.querySelectorAll('.pc').forEach((el) => {
            const sq = +el.dataset.sq;
            const legal = (t) => !animating && !isOver() && performance.now() >= busyUntil &&
              res.opts.some((o) => o.f === sq && o.t === +t.dataset.sq);
            // The reason, read when the piece is picked up. If the turn passed while it was held (the other player
            // moved), it just goes home quietly.
            let why = '', heldAt = -1;
            const done = () => {
              dragging.delete(el);
              if (!dragging.size && pendingSettle) { const f = pendingSettle; pendingSettle = null; f(); }
            };
            TD.fx.drag(el, {
              targets: () => all, legal,
              onStart: () => { dragging.add(el); why = whyNot(sq); heldAt = log.length; if (animating) TD.fx.skip(); },
              onDrop: (t) => {
                const m = !animating && !isOver() && res.opts.find((o) => o.f === sq && o.t === +t.dataset.sq);
                if (!m) { done(); return false; }
                step(m, true);
                done();
                return true;
              },
              onCancel: () => {
                done();
                if (!el.isConnected || isOver()) return;
                if (log.length !== heldAt) { if (!dragging.size) paint(); return; }
                const mine = seatOf(st.b[sq] || 'a') === st.turn;
                if (face && !mine) waitNote = { seat: 1 - st.turn, text: why }; else note = why;
                ask = null;
                TD.sound('nope');
                if (dragging.size) paintText(); else paint();
              },
            });
          });
        }

        // One step: a plain move slides, a jump hops over the piece it takes, and that piece flies to the tray of
        // the player who took it. dropped: the piece was dragged and already sits on its new square.
        function step(m, dropped) {
          // Playing a move answers the "First time?" card: they know how.
          const oc = document.querySelector('.td-guide-offer');
          if (oc) { oc.remove(); TD.store.set('guide:' + ID, true); }
          if (animating) TD.fx.skip();
          const before = st;
          const pieceEl = m.stop ? null : pcEl(m.f), capEl = !m.stop && m.cap != null ? pcEl(m.cap) : null;
          const from = m.stop ? null : sqPt(m.f), to = m.stop ? null : sqPt(m.t);
          st = ENGINE.apply(st, m);
          log.push(m.stop ? { stop: 1 } : { f: m.f, t: m.t });
          res = ENGINE.status(st, forced);
          note = ''; ask = null; waitNote = null;
          sel = st.turn !== before.turn ? -1 : st.chain;
          save();
          const crowned = !m.stop && !isKing(before.b[m.f]) && isKing(st.b[m.t]);
          const turned = st.turn !== before.turn;
          const my = ++gen;
          mk.innerHTML = ''; hl.innerHTML = '';
          const fx = [];
          if (pieceEl && !dropped) {
            const here = TD.fx.where(pieceEl), goal = { x: here.x + to.x - from.x, y: here.y + to.y - from.y };
            fx.push(capEl ? TD.fx.arc(pieceEl, null, goal, { height: 34, duration: 0.42 })
              : TD.fx.move(pieceEl, goal, { screen: true, sound: 'slide', duration: 0.3 }));
          }
          if (capEl) {
            // The tray gets a hidden spare disc first, so the piece flies to where it will sit.
            const tray = game.querySelector('.ck-strip[data-seat="' + before.turn + '"] .tray');
            let spot = tray;
            if (tray) {
              spot = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
              spot.setAttribute('viewBox', '-4 -4 108 116'); spot.style.visibility = 'hidden';
              tray.insertBefore(spot, tray.querySelector('b'));
            }
            // Dragged: it flies at once. Tapped: it waits until the jumping piece is over it.
            fx.push(dropped || TD.fx.still() ? TD.fx.capture(capEl, spot)
              : new Promise((r) => setTimeout(r, 160)).then(() => (my === gen ? TD.fx.capture(capEl, spot) : null)));
          }
          if (fx.length) {
            animating = true;
            Promise.all(fx).then(() => { if (my === gen) { animating = false; settle(); } });
          } else settle();
          function settle() {
            if (my !== gen) return;
            if (dragging.size) { pendingSettle = settle; return; }
            paint();
            if (crowned) { const c = pcEl(m.t); const cr = c && c.querySelector('.ck-cr'); if (cr) TD.fx.land(cr, { sound: 'pop' }); }
            if (view === 'turn' && !isOver() && turned) turnBoard(m.stop ? 60 : 120);
          }
        }

        // The end: seen on the board first (the winner's pieces light up, a few soft dots), then the end card.
        // Resign and agreed draws go straight to the card.
        function celebrate(over) {
          const my = gen;
          const card = () => { if (my === gen && svg.isConnected) TD.gameOver({ title: over.title, sub: over.sub, color: over.color, winner: over.win || null, players }); };
          if (ended || TD.fx.still()) { if (!ended && over.win) glowWinner(over); card(); return; }
          glowWinner(over);
          setTimeout(card, 1100);
        }
        function glowWinner(over) {
          const win = over.win ? players.indexOf(over.win) : -1;
          const lastSq = st.lastPath.length ? st.lastPath[st.lastPath.length - 1] : -1;
          const els = win < 0 ? [] : Array.from(pcs.querySelectorAll('.pc')).filter((e) => seatOf(st.b[+e.dataset.sq]) === win);
          // A wave outward from the last piece moved.
          const c = lastSq >= 0 ? sqPt(lastSq) : null;
          if (c) els.sort((a, b) => { const p = TD.fx.where(a), q = TD.fx.where(b); return Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y); });
          TD.sound('chime');
          els.forEach((e, i) => setTimeout(() => { if (e.isConnected) TD.fx.glowLine([e], '#f2b632'); }, TD.fx.still() ? 0 : i * 45));
          const at = lastSq >= 0 && pcEl(lastSq) ? pcEl(lastSq) : svg;
          TD.fx.burst(at, over.color);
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
        // whose move Undo takes back: the player in the middle of a jump, or the one who just moved
        const undoSeat = () => (st.chain >= 0 ? st.turn : 1 - st.turn);
        function undo() {
          if (!log.length) return;
          // Finish any flight first: the board then jumps straight back to the start of the turn.
          gen++; TD.fx.skip(); animating = false; pendingSettle = null;
          const r = ENGINE.replay(log.slice(0, turnStart()), first, forced, hcInfo);
          st = r.st; log = r.log;
          res = ENGINE.status(st, forced);
          sel = st.chain >= 0 ? st.chain : -1; note = ''; ask = null; waitNote = null;
          save();
          TD.sound('slide');
          paint();
          if (view === 'turn') turnBoard(0);
        }

        // Guided first turn: one safe step for each side, then the jump rule. Each target is a see-through square
        // on top of the turning board group, so it turns with the board and the tap reaches the board's handler.
        function runGuide() {
          if (!svg.isConnected || log.length || isOver()) return;
          const spot = (sq) => {
            let e = rotG.querySelector('.ck-spot[data-sq="' + sq + '"]');
            if (!e) {
              rotG.querySelectorAll('.ck-spot').forEach((x) => x.remove());
              e = document.createElementNS(NS, 'rect');
              const at = { class: 'ck-spot', 'data-sq': sq, x: (sq & 7) * SQ, y: (sq >> 3) * SQ, width: SQ, height: SQ, fill: 'transparent' };
              for (const k in at) e.setAttribute(k, at[k]);
              rotG.appendChild(e);
            }
            return e;
          };
          // A quiet step near the middle: the other player cannot jump it, and it does not threaten a jump either.
          const safe = () => {
            const ms = res.opts.filter((o) => o.cap == null);
            const jumps = (s) => ENGINE.options(s, forced).some((x) => x.cap != null);
            const score = (o) => { const n = ENGINE.apply(st, o);
              return (jumps(n) ? 10 : 0) + (jumps(Object.assign({}, n, { turn: 1 - n.turn })) ? 5 : 0) + Math.abs((o.t & 7) - 3.5); };
            return ms.slice().sort((a, b) => score(a) - score(b))[0] || res.opts[0];
          };
          const A = players[first], B = players[1 - first];
          let ma = null, mb = null;
          const mA = () => ma || (ma = safe()), mB = () => mb || (mb = safe());
          const spin = view === 'turn' ? 1100 : 450;
          const steps = [
            // Each step moves on only when the game has acted on the tap (the piece is picked up, the move is made).
            { target: () => spot(mA().f), text: A.name + ' goes first. Tap the glowing piece.', until: () => sel === mA().f },
            { target: () => spot(mA().t), text: 'A piece steps forward on the slant. Tap the glowing square.', wait: spin, until: () => log.length >= 1 && !animating && performance.now() >= busyUntil },
            { target: () => spot(mB().f), text: 'Now ' + B.name + '. Tap the glowing piece.', until: () => sel === mB().f },
            { target: () => spot(mB().t), text: 'Tap the glowing square.', wait: spin, until: () => log.length >= 2 && !animating && performance.now() >= busyUntil },
            { next: true, text: give ? 'Give-away: you win by losing all your pieces. If you can jump, you must.'
              : forced ? 'Jump over an enemy piece to take it. If you can jump, you must.'
              : 'Jump over an enemy piece to take it. In this game, jumping is your choice.' },
            { next: true, text: 'Your go, ' + A.name + '. ' + (aidOf(first) ? 'Tap a ringed piece, then a dot.' : 'Tap a piece, then where it goes.') },
          ];
          TD.guide(steps, { id: ID }).then(() => { rotG.querySelectorAll('.ck-spot').forEach((x) => x.remove()); });
        }

        onResize = layout;
        window.addEventListener('resize', onResize);
        if (st.chain >= 0) sel = st.chain;
        paint();
        if (isOver()) celebrated = true;
        layout();
        requestAnimationFrame(layout);
        if (!log.length && !isOver()) {
          if (wantGuide) setTimeout(runGuide, 300);
          else TD.offerGuide(ID, runGuide);
        }
      }

      setup();
      return () => { unbind(); dropGuide(); TD.fx.undrag(root); };
    },
  });
})();
