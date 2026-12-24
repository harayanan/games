// games/bigttt.js — Big Tic-Tac-Toe: nine small boards inside one big board. Pass-the-iPad, 2 players.
// The square you play in picks the small board the other player must play in next.
(function () {
  'use strict';
  const ID = 'bigttt';
  const SAVE = 'bigttt:save';
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const lineOf = (arr, v) => LINES.find((l) => l.every((k) => arr[k] === v)) || null;

  // Marks are tied to the player's colour slot: slot 0 draws a cross, slot 1 a ring.
  const markSVG = (kind, color) => kind === 0
    ? `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M26 28 L76 78 M76 28 L26 78" stroke="#3b2a1a" stroke-opacity=".2" stroke-width="16" stroke-linecap="round" fill="none"/>` +
      `<path d="M24 24 L76 76 M76 24 L24 76" stroke="${color}" stroke-width="16" stroke-linecap="round" fill="none"/>` +
      `<path d="M27 24 L50 47 M73 24 L57 40" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`
    : `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="52" cy="54" r="28" stroke="#3b2a1a" stroke-opacity=".2" stroke-width="15" fill="none"/>` +
      `<circle cx="50" cy="50" r="28" stroke="${color}" stroke-width="15" fill="none"/>` +
      `<path d="M30 38 A24 24 0 0 1 50 26" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`;
  const PLACE = ['top-left', 'top-middle', 'top-right', 'middle-left', 'middle', 'middle-right', 'bottom-left', 'bottom-middle', 'bottom-right'];
  const tint = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };

  const CSS = `
.game-bigttt .bt-wrap { display: flex; justify-content: center; padding-top: 4px; }
.game-bigttt .bt-big { --pc: #888; --pt: #fff; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr);
  gap: 7px; padding: 7px; border-radius: 18px; width: 360px; height: 360px;
  background: repeating-linear-gradient(93deg, rgba(255,255,255,.06) 0 2px, rgba(0,0,0,0) 2px 9px, rgba(60,30,5,.07) 9px 11px, rgba(0,0,0,0) 11px 17px),
    linear-gradient(135deg, #c99359 0%, #ad743f 50%, #8e5b2f 100%);
  box-shadow: 0 0 0 4px var(--pc), 0 0 18px 4px var(--pc), 0 10px 20px rgba(60,35,10,.3),
    inset 0 2px 0 rgba(255,255,255,.3), inset 0 -3px 0 rgba(0,0,0,.2);
  transition: box-shadow .3s; }
.game-bigttt .bt-small { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(3, 1fr);
  gap: 2px; padding: 3px; background: #d6c8ad; border-radius: 10px;
  box-shadow: 0 3px 0 rgba(70,40,15,.45), 0 5px 8px rgba(40,20,0,.2);
  transition: transform .2s, box-shadow .2s, background .2s; }
.game-bigttt .bt-small::after { content: ''; position: absolute; inset: 0; border-radius: 10px; pointer-events: none;
  background: rgba(70,40,15,.34); opacity: 0; transition: opacity .2s; }
.game-bigttt .bt-small.dim::after { opacity: 1; }
.game-bigttt .bt-small.ok { background: var(--pc); transform: translateY(-2px);
  box-shadow: 0 0 0 3px #fff, 0 0 18px 3px var(--pc), 0 7px 10px rgba(40,20,0,.3); z-index: 1; }
.game-bigttt .bt-small.ok .bt-cell:empty { background: linear-gradient(#fff, #fffaf0); box-shadow: inset 0 0 0 40px var(--pt); }
.game-bigttt .bt-small.winline { box-shadow: 0 0 0 4px var(--sun), 0 0 20px 4px var(--sun); z-index: 2; }
.game-bigttt .bt-cell { border: 0; padding: 0; border-radius: 5px; background: linear-gradient(#fffdf7, #f7f0e2);
  display: flex; align-items: center; justify-content: center; min-width: 0; min-height: 0; touch-action: manipulation; }
.game-bigttt .bt-cell svg { width: 84%; height: 84%; pointer-events: none; }
.game-bigttt .bt-cell.last { box-shadow: inset 0 0 0 3px rgba(35,48,58,.55); }
.game-bigttt .bt-cell.new svg { animation: bt-in .28s cubic-bezier(.3,1.6,.6,1); }
.game-bigttt .bt-over { position: absolute; inset: 0; border-radius: 10px; display: flex; align-items: center; justify-content: center;
  background: rgba(255,250,240,.8); pointer-events: none; z-index: 1; }
.game-bigttt .bt-over svg { width: 94%; height: 94%; animation: bt-in .4s cubic-bezier(.3,1.5,.6,1); }
.game-bigttt .bt-over.tie { font-weight: 800; color: #7a6a50; font-size: 1.1rem; letter-spacing: .05em;
  background: repeating-linear-gradient(45deg, rgba(122,106,80,.16) 0 6px, rgba(255,250,240,.85) 6px 12px); }
.game-bigttt .bt-status { min-height: 2.7em; margin: -4px 0 6px; display: flex; align-items: center; justify-content: center; text-align: center;
  font-weight: 700; color: var(--muted); line-height: 1.25; font-size: .98rem; }
.game-bigttt .bt-status.warn { color: #b23a12; }
.game-bigttt .bt-small.dest { outline: 5px dashed var(--dc); outline-offset: 2px; z-index: 2; }
.game-bigttt .bt-small.dest::after { opacity: 0; }
.game-bigttt .bt-cell.pick { box-shadow: inset 0 0 0 3px var(--pc); background: #fff; }
.game-bigttt .bt-cell.pick svg { opacity: .45; }
.game-bigttt .btn.tog.on { background: #dcecf0; border-color: var(--rail); }
.game-bigttt .bt-controls { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; margin-top: 16px; min-height: 52px; }
.game-bigttt .bt-controls .btn { min-height: 46px; padding: 8px 18px; }
.game-bigttt .bt-ask { font-weight: 800; }
.game-bigttt .bt-mark { display: inline-block; width: 1.4em; height: 1.4em; vertical-align: -0.35em; background: #fffaf0; border-radius: 7px; margin-left: 8px; }
.game-bigttt .bt-mark svg { width: 100%; height: 100%; display: block; }
.game-bigttt .turn { display: flex; align-items: center; justify-content: center; gap: 4px; }
.game-bigttt .bt-resume { max-width: 520px; margin: 0 auto 14px; }
.game-bigttt .bt-starter p { margin-bottom: 8px; }
@keyframes bt-in { 0% { transform: scale(.3); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
@media (max-width: 520px) { .game-bigttt .bt-wrap { margin: 0 -12px; } .game-bigttt .bt-big { gap: 5px; padding: 5px; } .game-bigttt .bt-small { padding: 2px; } }
.rd-bigttt { margin: 12px 0 16px; text-align: center; }
.rd-bigttt svg { width: 100%; max-width: 380px; height: auto; display: block; margin: 0 auto; }
.rd-bigttt figcaption { font-size: .92rem; color: var(--muted); margin-top: 6px; line-height: 1.4; text-align: left; }
`;

  // Replay a list of moves into a full game state.
  function compute(moves) {
    const cells = Array.from({ length: 9 }, () => Array(9).fill(-1));
    const small = Array(9).fill(-1); // -1 open, 0/1 won by seat, 2 tie
    let forced = -1;
    for (let k = 0; k < moves.length; k++) {
      const m = moves[k], s = k % 2;
      cells[m.b][m.c] = s;
      if (small[m.b] === -1) {
        if (lineOf(cells[m.b], s)) small[m.b] = s;
        else if (cells[m.b].every((v) => v >= 0)) small[m.b] = 2;
      }
      forced = small[m.c] === -1 ? m.c : -1;
    }
    let winner = -1, winLine = null;
    for (const s of [0, 1]) { const l = lineOf(small, s); if (l) { winner = s; winLine = l; } }
    const tie = winner < 0 && small.every((v) => v !== -1);
    return { cells, small, forced, turn: moves.length % 2, winner, winLine, tie, over: winner >= 0 || tie };
  }

  // ---------- manual diagrams (inline SVG strings) ----------
  const OR = '#e4572e', GR = '#2a9d8f', SUN = '#f2b632';
  function dMark(cx, cy, size, slot, color) {
    const c = color || (slot === 0 ? OR : GR);
    if (slot === 0) {
      const d = size * 0.3;
      return `<path d="M${cx - d} ${cy - d} L${cx + d} ${cy + d} M${cx + d} ${cy - d} L${cx - d} ${cy + d}" stroke="${c}" stroke-width="${size * 0.16}" stroke-linecap="round"/>`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="${size * 0.3}" fill="none" stroke="${c}" stroke-width="${size * 0.14}"/>`;
  }
  function dSmall(x, y, sb, o) {
    o = o || {};
    let out = '';
    if (o.glow) out += `<rect x="${x - 4}" y="${y - 4}" width="${sb + 8}" height="${sb + 8}" rx="${sb * 0.12}" fill="${o.glow}" stroke="#fff" stroke-width="3"/>`;
    out += `<rect x="${x}" y="${y + 2}" width="${sb}" height="${sb}" rx="${sb * 0.09}" fill="#6b4422" opacity=".45"/>` +
      `<rect x="${x}" y="${y}" width="${sb}" height="${sb}" rx="${sb * 0.09}" fill="${o.glow ? '#fffaf0' : '#fbf5e8'}"/>`;
    for (let k = 1; k < 3; k++) {
      out += `<line x1="${x + sb * k / 3}" y1="${y + 3}" x2="${x + sb * k / 3}" y2="${y + sb - 3}" stroke="#d6c8ad" stroke-width="2"/>` +
        `<line x1="${x + 3}" y1="${y + sb * k / 3}" x2="${x + sb - 3}" y2="${y + sb * k / 3}" stroke="#d6c8ad" stroke-width="2"/>`;
    }
    const cs = sb / 3;
    (o.marks || []).forEach(([c, slot]) => { out += dMark(x + cs * (c % 3) + cs / 2, y + cs * Math.floor(c / 3) + cs / 2, cs, slot); });
    if (o.ring != null) out += `<rect x="${x + cs * (o.ring % 3) + 2}" y="${y + cs * Math.floor(o.ring / 3) + 2}" width="${cs - 4}" height="${cs - 4}" rx="4" fill="none" stroke="#23303a" stroke-width="2.5"/>`;
    if (o.won != null) out += `<rect x="${x}" y="${y}" width="${sb}" height="${sb}" rx="${sb * 0.09}" fill="#fffaf0" opacity=".8"/>` + dMark(x + sb / 2, y + sb / 2, sb, o.won);
    if (o.tie) out += `<rect x="${x}" y="${y}" width="${sb}" height="${sb}" rx="${sb * 0.09}" fill="#ece4d5" opacity=".85"/>` +
      `<text x="${x + sb / 2}" y="${y + sb / 2 + 5}" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="${sb * 0.22}" fill="#7a6a50">tie</text>`;
    if (o.dim) out += `<rect x="${x}" y="${y}" width="${sb}" height="${sb}" rx="${sb * 0.09}" fill="#46280f" opacity=".3"/>`;
    return out;
  }
  // boards: { b: {marks, ring, glow, won, tie, dim} }
  function dBig(x, y, S, boards, line) {
    const pad = S * 0.035, gap = S * 0.035, sb = (S - 2 * pad - 2 * gap) / 3;
    const pos = (b) => [x + pad + (b % 3) * (sb + gap), y + pad + Math.floor(b / 3) * (sb + gap)];
    let out = `<rect x="${x}" y="${y + 4}" width="${S}" height="${S}" rx="${S * 0.07}" fill="#5a3818" opacity=".35"/>` +
      `<rect x="${x}" y="${y}" width="${S}" height="${S}" rx="${S * 0.07}" fill="#b07842"/>`;
    for (let k = 0; k < 9; k++) out += `<line x1="${x + 6}" y1="${y + 8 + k * S / 9}" x2="${x + S - 6}" y2="${y + 12 + k * S / 9}" stroke="#7a4b22" stroke-opacity=".14" stroke-width="2"/>`;
    for (let b = 0; b < 9; b++) { const [sx, sy] = pos(b); out += dSmall(sx, sy, sb, boards[b]); }
    if (line) {
      const [a0, a1] = pos(line[0]), [b0, b1] = pos(line[1]);
      out += `<line x1="${a0 + sb / 2}" y1="${a1 + sb / 2}" x2="${b0 + sb / 2}" y2="${b1 + sb / 2}" stroke="${SUN}" stroke-width="9" stroke-linecap="round" opacity=".9"/>`;
    }
    return { svg: out, pos, sb };
  }
  const dBadge = (x, y, t) => `<circle cx="${x}" cy="${y}" r="13" fill="#23303a"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="15" fill="#fff">${t}</text>`;

  const DIAG_SEND = (() => {
    const g = dBig(70, 8, 220, { 0: { marks: [[4, 1]] }, 4: { marks: [[4, 1], [2, 0]], ring: 2 }, 2: { glow: GR }, 6: { marks: [[0, 0]] } });
    const [cx, cy] = g.pos(4), cs = g.sb / 3;
    const fx = cx + cs * 2.5, fy = cy + cs * 0.5;
    const [tx, ty] = g.pos(2);
    return '<svg viewBox="0 0 360 240" role="img" aria-label="Playing in the top-right square of the middle board sends the other player to the top-right board.">' +
      '<defs><marker id="rdbtArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#23303a"/></marker></defs>' +
      g.svg + `<path d="M${fx + 6} ${fy - 6} Q ${fx + 30} ${fy - 30} ${tx + g.sb * 0.45} ${ty + g.sb + 6}" fill="none" stroke="#23303a" stroke-width="3.5" marker-end="url(#rdbtArrow)"/>` +
      dBadge(fx - 26, fy + 2, '1') + dBadge(tx + g.sb + 20, ty + g.sb / 2, '2') + '</svg>';
  })();

  const DIAG_SMALLWIN = (() => {
    let o = '<svg viewBox="0 0 360 140" role="img" aria-label="Three crosses in a row win the small board, and a big cross covers it.">' +
      '<defs><marker id="rdbtArrow2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#23303a"/></marker></defs>';
    o += dSmall(40, 14, 110, { marks: [[0, 0], [1, 0], [2, 0], [4, 1], [6, 1]] });
    o += `<line x1="52" y1="32" x2="138" y2="32" stroke="${SUN}" stroke-width="7" stroke-linecap="round" opacity=".9"/>`;
    o += `<path d="M164 69 L198 69" stroke="#23303a" stroke-width="4" marker-end="url(#rdbtArrow2)"/>`;
    o += dSmall(212, 14, 110, { marks: [[0, 0], [1, 0], [2, 0], [4, 1], [6, 1]], won: 0 });
    return o + '</svg>';
  })();

  const DIAG_FREE = (() => {
    const open = { glow: GR };
    const g = dBig(70, 8, 220, { 0: { won: 1 }, 1: open, 2: open, 3: open, 4: { glow: GR, marks: [[0, 0], [8, 1]] }, 5: { glow: GR, marks: [[0, 0]], ring: 0 }, 6: open, 7: open, 8: open });
    return '<svg viewBox="0 0 360 240" role="img" aria-label="Sent to a board that is already won, the player may choose any open board.">' + g.svg + '</svg>';
  })();

  const DIAG_WIN = (() => {
    const g = dBig(70, 8, 220, { 0: { won: 0 }, 4: { won: 0 }, 8: { won: 0 }, 2: { won: 1 }, 3: { won: 1 }, 6: { tie: true },
      1: { marks: [[0, 1], [4, 0]] }, 5: { marks: [[2, 0]] }, 7: { marks: [[3, 1], [5, 0]] } }, [0, 8]);
    return '<svg viewBox="0 0 360 240" role="img" aria-label="Three won small boards in a diagonal line win the game.">' + g.svg + '</svg>';
  })();

  function injectCss() {
    if (document.getElementById('css-' + ID)) return;
    const st = document.createElement('style');
    st.id = 'css-' + ID; st.textContent = CSS;
    document.head.appendChild(st);
  }
  injectCss();

  TD.register({
    id: ID,
    title: 'Big Tic-Tac-Toe',
    icon: '#️⃣',
    kind: 'board',
    players: '2',
    time: '15 min',
    blurb: 'Nine small games inside one big one. Where you play decides where the other player goes next.',
    skills: ['strategy', 'logic'],
    coach: [
      'Which board will your move send the other player to? What could they do there?',
      'Is there a square that wins a small board for you right now?',
      'Where is the other player trying to get three boards in a row? Can you block it?',
      'Can you send them to a board where they can\'t hurt you?',
      'Is it worth giving up a small board to send them somewhere useless?',
      'Which small boards matter most for your own three in a row?',
    ],
    debrief: [
      'Which small board was the most important one? Why?',
      'Was there a move that sent someone to a board where they could win it?',
      'Did anyone get to play anywhere because a board was full or won? Did it help them?',
      'Next time, would you go for the middle board or the corners first?',
    ],
    rules: `
      <h3>What you need</h3>
      <p>This iPad or phone and 2 players. It helps to know ordinary tic-tac-toe: take turns, and three in a row wins.</p>
      <h3>Goal</h3>
      <p>Win three small boards in a row on the big board.</p>
      <h3>Special words</h3>
      <ul>
        <li><b>Big board</b>: the whole wooden tray.</li>
        <li><b>Small board</b>: one of the nine little tic-tac-toe boards on the tray.</li>
        <li><b>Glowing board</b>: a small board that lights up in your colour. You must play in a glowing board.</li>
        <li><b>Send</b>: the square you pick tells the other player which small board to play in next.</li>
      </ul>
      <h3>Setting up</h3>
      <ol>
        <li>Type both names. The orange player draws crosses (✕). The green player draws rings (◯).</li>
        <li>For a first game, turn on Starter mode for the newer player (see below).</li>
        <li>Tap Start. The first name goes first and may play in any small board.</li>
      </ol>
      <h3>On your turn</h3>
      <ol>
        <li>Find the board that glows in your colour. The line under the banner says why it glows.</li>
        <li>Tap an empty square in it. A pale mark appears, and a dashed line goes round the board it would send the other player to. Tap the same square again to play it, or tap another square. (Turn <b>Look first</b> off to play with one tap.)</li>
        <li>Look at where that square sits inside its small board: top-left, middle, bottom-right and so on.</li>
        <li>The other player must play next in the small board in that same spot on the big board. It glows for them.</li>
        <li>Pass the iPad.</li>
      </ol>
      <figure class="rd-bigttt">${DIAG_SEND}
        <figcaption><b>1.</b> Orange plays in the top-right square of the middle board. <b>2.</b> So Green must play next in the top-right board, which now glows green.</figcaption></figure>
      <h3>Winning a small board</h3>
      <p>Get three of your marks in a row on a small board (across, down or corner to corner). You win that board. A big mark covers it and nobody plays there again.</p>
      <figure class="rd-bigttt">${DIAG_SMALLWIN}
        <figcaption>Three crosses across the top: Orange wins this small board.</figcaption></figure>
      <p>If a small board fills up with no three in a row, it is a <b>tie</b> board. It belongs to nobody.</p>
      <h3>Sent to a closed board</h3>
      <p>If your square sends the other player to a board that is already won or full, they may play in any open board. All the open boards glow.</p>
      <figure class="rd-bigttt">${DIAG_FREE}
        <figcaption>Orange played in the top-left square of a board. The top-left board is already won by Green, so Green may play in any glowing board.</figcaption></figure>
      <h3>How to win</h3>
      <p>Win three small boards in a row on the big board: across, down or corner to corner. If every small board is won or tied and nobody has three in a row, the game is a draw.</p>
      <figure class="rd-bigttt">${DIAG_WIN}
        <figcaption>Orange has won three small boards from corner to corner. Orange wins the game.</figcaption></figure>
      <h3>Undo</h3>
      <p>Tapped the wrong square? Tap Undo, then "Yes, take it back". You can undo more than one move.</p>
      <h3>Tips</h3>
      <ul>
        <li>Before you tap, look at the board you will send the other player to. Don't send them to a board where they have two in a row.</li>
        <li>Sending someone to a board that is already won lets them play anywhere. That is usually a gift.</li>
        <li>The middle small board is in the most lines, so it is worth a lot.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <ul>
        <li>Turn on Starter mode and pick the child's name. She may play in any open board on every turn, while the adult must follow the sending rule.</li>
        <li>The adult can say out loud where each move sends her: "I played top-left, so you go to the top-left board."</li>
        <li>When she starts winning, turn Starter mode off.</li>
      </ul>
      <h3>Fun fact</h3>
      <p>Many people call this game Ultimate Tic-Tac-Toe. Ordinary tic-tac-toe always ends in a draw if both players make no mistakes. This bigger version is much harder to work out.</p>
      <h3>Make it yours</h3>
      <p>Try one of these, play a game, then decide together if it made the game better.</p>
      <ul>
        <li><b>Most boards wins:</b> if the game ends in a draw, the player who won more small boards wins. The score strip at the top counts them.</li>
        <li><b>Warn me:</b> before each move, the other player names the board they hope not to be sent to. Do you send them there?</li>
      </ul>`,

    mount(root) {
      const { h } = TD;
      injectCss();
      let onResize = null;
      const unbindResize = () => { if (onResize) { window.removeEventListener('resize', onResize); onResize = null; } };

      // Starter mode: -1 off, or the colour slot (0/1) of the player who may always play anywhere.
      let starter = TD.store.get('bigttt:starter', -1);
      const seg = h('div', { class: 'seg' });
      const starterBox = h('div', { class: 'bt-starter' },
        h('h3', null, 'Starter mode'),
        h('p', { class: 'small muted' }, 'The player you pick may play in any open board on every turn. Good for first games.'),
        seg);
      let liveNames = TD.names();
      const drawSeg = () => {
        TD.clear(seg);
        [[-1, 'Off'], [0, liveNames[0] || 'Player 1'], [1, liveNames[1] || 'Player 2']].forEach(([v, label]) =>
          seg.appendChild(h('button', {
            class: 'seg-btn' + (v === starter ? ' on' : ''),
            onclick: () => { starter = v; TD.store.set('bigttt:starter', v); drawSeg(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
      };

      function setup() {
        unbindResize();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && Array.isArray(saved.players) && saved.players.length === 2 && Array.isArray(saved.moves)) {
          root.appendChild(h('div', { class: 'card bt-resume center' },
            h('h3', null, 'A game is still going'),
            h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(' and ') + ', ' + saved.moves.length + ' moves played.'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.starter, saved.moves) }, 'Keep playing'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Throw it away'))));
        }
        liveNames = TD.names();
        drawSeg();
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra: starterBox }, (ps) => { TD.store.del(SAVE); play(ps, starter, []); });
        root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); drawSeg(); }));
      }

      function play(players, starterSlot, startMoves) {
        unbindResize();
        TD.clear(root);
        let moves = startMoves.slice();
        let st = compute(moves);
        let confirming = false, celebrated = false, pick = null, note = '';
        let preview = TD.store.get('bigttt:preview', true);
        const save = () => TD.store.set(SAVE, { players, starter: starterSlot, moves });

        const bar = TD.scorebar(players);
        const banner = TD.turnBanner();
        const status = h('div', { class: 'bt-status', 'aria-live': 'polite' });
        const big = h('div', { class: 'bt-big' });
        const smallEls = [], cellEls = [];
        for (let b = 0; b < 9; b++) {
          const sm = h('div', { class: 'bt-small', 'data-b': b });
          cellEls[b] = [];
          for (let c = 0; c < 9; c++) {
            const cell = h('button', { class: 'bt-cell', 'data-b': b, 'data-c': c, 'aria-label': 'square', onclick: () => tap(b, c) });
            cellEls[b][c] = cell;
            sm.appendChild(cell);
          }
          smallEls[b] = sm;
          big.appendChild(sm);
        }
        const wrap = h('div', { class: 'bt-wrap' }, big);
        const controls = h('div', { class: 'bt-controls' });
        const overBox = h('div', { class: 'game-over hidden mt' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => play(players.slice(1).concat(players[0]), starterSlot, []) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players')));
        root.appendChild(bar);
        root.appendChild(banner);
        root.appendChild(status);
        root.appendChild(wrap);
        root.appendChild(controls);
        root.appendChild(overBox);

        const slotOf = (seat) => players[seat].index;      // colour slot, also picks the mark
        const isStarter = (seat) => starterSlot >= 0 && slotOf(seat) === starterSlot;
        const allowed = (b) => !st.over && st.small[b] === -1 &&
          (st.forced === -1 || st.forced === b || isStarter(st.turn));

        function layout() {
          const top = big.getBoundingClientRect().top + window.scrollY;
          const availH = window.innerHeight - top - 84;
          const narrow = window.innerWidth <= 520;
          const availW = root.clientWidth + (narrow ? 24 : 0) - 10;
          const S = Math.max(280, Math.floor(Math.min(availW, availH, 720)));
          big.style.width = S + 'px';
          big.style.height = S + 'px';
        }
        onResize = layout;
        window.addEventListener('resize', onResize);

        function paint(newMove) {
          const p = players[st.turn];
          big.style.setProperty('--pc', st.over ? (st.winner >= 0 ? players[st.winner].color : '#888') : p.color);
          big.style.setProperty('--pt', tint(p.color, 0.13));
          const last = moves[moves.length - 1];
          for (let b = 0; b < 9; b++) {
            const sm = smallEls[b], ok = allowed(b);
            sm.classList.toggle('ok', ok);
            sm.classList.toggle('dim', !ok && st.small[b] === -1);
            sm.classList.toggle('winline', !!(st.winLine && st.winLine.includes(b)));
            sm.dataset.state = String(st.small[b]);
            let ov = sm.querySelector('.bt-over');
            if (st.small[b] === -1) { if (ov) ov.remove(); }
            else if (!ov || ov.dataset.v !== String(st.small[b])) {
              if (ov) ov.remove();
              ov = st.small[b] === 2
                ? h('div', { class: 'bt-over tie' }, 'tie')
                : h('div', { class: 'bt-over', html: markSVG(slotOf(st.small[b]), players[st.small[b]].color) });
              ov.dataset.v = String(st.small[b]);
              sm.appendChild(ov);
            }
            for (let c = 0; c < 9; c++) {
              const cell = cellEls[b][c], v = st.cells[b][c];
              const want = v >= 0 ? String(v) : '';
              if (cell.dataset.v !== want) {
                cell.innerHTML = v >= 0 ? markSVG(slotOf(v), players[v].color) : '';
                cell.dataset.v = want;
              }
              cell.classList.toggle('last', !!(last && last.b === b && last.c === c));
              cell.classList.toggle('new', !!(newMove && last && last.b === b && last.c === c));
              const isPick = !!(pick && pick.b === b && pick.c === c && !st.over);
              if (isPick !== cell.classList.contains('pick')) {
                cell.classList.toggle('pick', isPick);
                if (v < 0) cell.innerHTML = isPick ? markSVG(slotOf(st.turn), p.color) : '';
              }
            }
            sm.classList.toggle('dest', !!(pick && pick.c === b && !st.over));
          }
          big.style.setProperty('--dc', players[1 - st.turn].color);
          const won = [0, 1].map((s) => st.small.filter((v) => v === s).length);
          bar.update(won, st.over ? -1 : st.turn);
          big.dataset.turn = String(st.turn);
          big.dataset.over = st.over ? '1' : '0';

          if (st.over) {
            if (st.winner >= 0) {
              const w = players[st.winner];
              banner.set(w, w.name + ' wins!');
              if (!celebrated) TD.gameOver({ title: w.name + ' wins!', sub: 'Three small boards in a row. Next game, watch which board each move sends the other player to.', color: w.color });
            } else {
              banner.set(null, "It's a draw.");
              if (!celebrated) TD.gameOver({ title: "It's a draw", sub: players[0].name + ' won ' + won[0] + ' boards and ' + players[1].name + ' won ' + won[1] + '. Nobody got three in a row.', color: '#7a8791' });
            }
            celebrated = true;
            overBox.classList.remove('hidden');
            TD.store.del(SAVE);
            status.textContent = st.winner >= 0 ? 'The gold glow shows the three boards in a row.' : 'Every small board is won or tied.';
            status.classList.remove('warn');
          } else {
            const free = st.forced === -1 || isStarter(st.turn);
            // Short banner (it must fit one line on a phone); the status line under it says why the boards glow.
            banner.set(p, p.name + "'s turn" + (free ? ': any glowing board' : ''));
            paintStatus();
            const mk = h('span', { class: 'bt-mark', html: markSVG(slotOf(st.turn), p.color) });
            banner.appendChild(mk);
            overBox.classList.add('hidden');
          }
          paintControls();
        }

        // One plain sentence: why the glowing boards glow, or where the picked square would send the other player.
        function paintStatus() {
          const p = players[st.turn], q = players[1 - st.turn];
          let t = note, warn = !!note;
          if (!t && pick) {
            const hyp = compute(moves.concat([pick]));
            t = hyp.over ? 'Tap the same square again to play there.'
              : hyp.forced === -1
                ? 'This sends ' + q.name + ' to the ' + PLACE[pick.c] + ' board. It is closed, so ' + q.name + ' could play anywhere. Tap again to play here.'
                : 'This sends ' + q.name + ' to the ' + PLACE[pick.c] + ' board (dashed). Tap again to play here.';
          } else if (!t) {
            const last = moves[moves.length - 1];
            if (!last) t = p.name + ' starts and may play in any small board.';
            else if (isStarter(st.turn)) t = 'Starter mode: ' + p.name + ' may play in any open board.';
            else if (st.forced === -1) t = players[1 - st.turn].name + ' sent you to the ' + PLACE[last.c] + ' board. It is closed, so you may play in any glowing board.';
            else t = q.name + ' played in a ' + PLACE[last.c] + ' square, so you play in the ' + PLACE[last.c] + ' board.';
          }
          status.textContent = t;
          status.classList.toggle('warn', warn);
          note = '';
        }

        function paintControls() {
          TD.clear(controls);
          if (st.over) return;
          if (confirming && moves.length) {
            const lastSeat = (moves.length - 1) % 2;
            controls.appendChild(h('span', { class: 'bt-ask' }, 'Take back ' + players[lastSeat].name + "'s last move?"));
            controls.appendChild(h('button', { class: 'btn primary', onclick: undo }, 'Yes, take it back'));
            controls.appendChild(h('button', { class: 'btn ghost', onclick: () => { confirming = false; paintControls(); } }, 'No'));
            return;
          }
          controls.appendChild(h('button', {
            class: 'btn ghost', disabled: !moves.length,
            onclick: () => { confirming = true; paintControls(); },
          }, '↩ Undo'));
          controls.appendChild(h('button', {
            class: 'btn ghost tog' + (preview ? ' on' : ''), 'aria-pressed': String(preview),
            onclick: () => { preview = !preview; TD.store.set('bigttt:preview', preview); pick = null; paint(false); },
          }, 'Look first: ' + (preview ? 'on' : 'off')));
          if (starterSlot >= 0) {
            const sp = players.find((q) => q.index === starterSlot);
            if (sp) controls.appendChild(h('span', { class: 'chip' }, 'Starter mode: ' + sp.name + ' can play anywhere'));
          }
        }

        function tap(b, c) {
          if (st.over) return;
          if (!allowed(b)) {
            TD.beep('bad');
            note = st.small[b] !== -1 ? 'That board is closed. Play in a glowing board.' : 'Not that board. Play in the glowing board.';
            pick = null; paint(false); return;
          }
          if (st.cells[b][c] >= 0) return;
          // Look first: the first tap shows where the move sends the other player; the second tap plays it.
          if (preview && !(pick && pick.b === b && pick.c === c)) { pick = { b, c }; confirming = false; TD.beep('tick'); paint(false); return; }
          pick = null;
          const before = st.small[b];
          moves.push({ b, c });
          confirming = false;
          st = compute(moves);
          if (!st.over) TD.beep(before === -1 && st.small[b] !== -1 && st.small[b] !== 2 ? 'good' : 'tick');
          save();
          paint(true);
        }

        function undo() {
          if (!moves.length) return;
          moves.pop();
          confirming = false; pick = null;
          st = compute(moves);
          save();
          TD.beep('tick');
          paint(false);
        }

        paint(false);
        if (st.over) celebrated = true;
        layout();
        requestAnimationFrame(layout);
      }

      setup();
      return () => unbindResize();
    },
  });
})();
