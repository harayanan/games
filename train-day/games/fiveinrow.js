// games/fiveinrow.js — Five in a Row (gomoku), pass-the-iPad, 2–3 players.
// 13×13 or 15×15. Target length 4 or 5 ("or more" counts unless "exactly" is chosen). Winning line highlighted.
// Draw when the board fills. Threat hints ask a question first and show the spot only on a second tap.
(function () {
  'use strict';
  const ID = 'fiveinrow';
  const SAVE = 'fiveinrow:game';
  const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

  // ---------- engine (pure) ----------
  // cfg: { N, k (players), target (4|5), exact (bool), head (bool: first player places two stones on her first turn) }
  const turnOf = (cfg, m) => (cfg.head ? (m < 2 ? 0 : (m - 1) % cfg.k) : m % cfg.k);
  function runAt(b, N, p, who, dr, dc) {
    const r0 = (p / N) | 0, c0 = p % N, cells = [p];
    for (const s of [1, -1]) {
      let r = r0 + dr * s, c = c0 + dc * s;
      while (r >= 0 && r < N && c >= 0 && c < N && b[r * N + c] === who) { cells.push(r * N + c); r += dr * s; c += dc * s; }
    }
    return cells;
  }
  // Would a stone of `who` at p make a winning line? Returns the line cells or null.
  function winLine(b, N, p, who, cfg) {
    for (const [dr, dc] of DIRS) {
      const cells = runAt(b, N, p, who, dr, dc);
      if (cfg.exact ? cells.length === cfg.target : cells.length >= cfg.target) return cells;
    }
    return null;
  }
  function init(cfg) {
    return { b: Array(cfg.N * cfg.N).fill(-1), moveNo: 0, turn: 0, last: -1, phase: 'play', winner: -1, line: null };
  }
  function play(st, p, cfg) {
    if (st.phase !== 'play' || st.b[p] !== -1) return null;
    const b = st.b.slice(), who = st.turn;
    b[p] = who;
    const s = { b, moveNo: st.moveNo + 1, last: p, phase: 'play', winner: -1, line: null };
    const line = winLine(b, cfg.N, p, who, cfg);
    if (line) { s.phase = 'over'; s.winner = who; s.line = line; }
    else if (s.moveNo === cfg.N * cfg.N) { s.phase = 'over'; s.winner = -1; }
    s.turn = turnOf(cfg, s.moveNo);
    return s;
  }
  function replay(cfg, moves) {
    let st = init(cfg);
    for (const m of moves) { const s = play(st, m, cfg); if (!s) throw new Error('bad move ' + m); st = s; }
    return st;
  }
  // Empty points where player `who` would win by playing next.
  function threats(st, cfg, who) {
    const out = [];
    for (let p = 0; p < st.b.length; p++) {
      if (st.b[p] !== -1) continue;
      st.b[p] = who;
      const w = winLine(st.b, cfg.N, p, who, cfg);
      st.b[p] = -1;
      if (w) out.push(p);
    }
    return out;
  }
  // Longest run each player has on the board (for the score strip).
  function longest(st, cfg) {
    const N = cfg.N, best = Array(cfg.k).fill(0);
    for (let p = 0; p < N * N; p++) {
      const who = st.b[p];
      if (who < 0) continue;
      for (const [dr, dc] of DIRS) best[who] = Math.max(best[who], runAt(st.b, N, p, who, dr, dc).length);
    }
    return best;
  }
  // Best line each player has: the most of their stones in any `target` points in a row with no other stone in the
  // way. A split four (2 + gap + 2) counts 4, which matches the threat check saying "can win next turn".
  function bestLine(st, cfg) {
    const N = cfg.N, L = cfg.target, best = Array(cfg.k).fill(0);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [dr, dc] of DIRS) {
      const er = r + dr * (L - 1), ec = c + dc * (L - 1);
      if (er < 0 || er >= N || ec < 0 || ec >= N) continue;
      let who = -1, n = 0, ok = true;
      for (let k = 0; k < L && ok; k++) {
        const v = st.b[(r + dr * k) * N + c + dc * k];
        if (v < 0) continue;
        if (who < 0) who = v; else if (v !== who) ok = false;
        n++;
      }
      if (ok && who >= 0 && n > best[who]) best[who] = n;
    }
    return best;
  }
  const engine = { init, play, replay, threats, longest, bestLine, winLine, turnOf };

  // ---------- rules diagrams ----------
  const DCOL = { O: '#e4572e', G: '#2a9d8f', P: '#7b5ea7' };
  // rows: '.' empty, O/G/P stones; opts.line = [[r,c],[r,c]] ends of a winning line; opts.x = [r,c] mark
  function dia(rows, caption, opts) {
    opts = opts || {};
    const n = rows.length, m = rows[0].length, S = 36, M = 22, Wd = (m - 1) * S + 2 * M, Hd = (n - 1) * S + 2 * M;
    let out = `<figure class="rd-fiveinrow"><svg viewBox="0 0 ${Wd} ${Hd}" width="${Wd}" height="${Hd}" aria-hidden="true">` +
      `<rect width="${Wd}" height="${Hd}" rx="10" fill="#f0dcb4"/>`;
    for (let i = 0; i < n; i++) out += `<line x1="${M - 12}" y1="${M + i * S}" x2="${Wd - M + 12}" y2="${M + i * S}" stroke="#a88a5c" stroke-width="2"/>`;
    for (let i = 0; i < m; i++) out += `<line x1="${M + i * S}" y1="${M - 12}" x2="${M + i * S}" y2="${Hd - M + 12}" stroke="#a88a5c" stroke-width="2"/>`;
    if (opts.line) {
      const [[r1, c1], [r2, c2]] = opts.line;
      out += `<line x1="${M + c1 * S}" y1="${M + r1 * S}" x2="${M + c2 * S}" y2="${M + r2 * S}" stroke="#f2b632" stroke-width="22" stroke-linecap="round" opacity=".7"/>`;
    }
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      const x = M + c * S, y = M + r * S;
      if (DCOL[ch]) out += `<circle cx="${x + 1.5}" cy="${y + 2.5}" r="15" fill="rgba(0,0,0,.22)"/><circle cx="${x}" cy="${y}" r="15" fill="${DCOL[ch]}"/>` +
        `<circle cx="${x - 5}" cy="${y - 5}" r="5" fill="#fff" opacity=".45"/>`;
    }));
    if (opts.x) { const x = M + opts.x[1] * S, y = M + opts.x[0] * S;
      out += `<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#e4572e" stroke-width="4" stroke-dasharray="6 4"/>`; }
    return out + `</svg><figcaption>${caption}</figcaption></figure>`;
  }

  // ---------- styles ----------
  const CSS = `
.game-fiveinrow .fr-layout { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-areas: "score" "turn" "board" "status" "ctrl" "over"; gap: 8px; }
.game-fiveinrow .scorebar, .game-fiveinrow .turn { margin-bottom: 0; }
.game-fiveinrow .scorebar { grid-area: score; }
.game-fiveinrow .turn { grid-area: turn; display: flex; align-items: center; justify-content: center; gap: 8px; }
.game-fiveinrow .game-over { grid-area: over; }
.game-fiveinrow .fr-board { grid-area: board; display: flex; justify-content: center; }
.game-fiveinrow .fr-board svg { display: block; width: min(100%, calc(100vh - 340px), 780px); width: min(100%, calc(100dvh - 340px), 780px);
  height: auto; touch-action: manipulation; border-radius: 14px; box-shadow: 0 4px 0 #b08a52, 0 10px 22px rgba(0,0,0,.12); }
.game-fiveinrow .fr-status { grid-area: status; text-align: center; font-weight: 700; min-height: 1.5em; line-height: 1.35; }
.game-fiveinrow .fr-status.warn { color: #b23a12; }
.game-fiveinrow .fr-ctrl { grid-area: ctrl; display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; align-items: center; }
.game-fiveinrow .fr-ctrl .btn { min-height: 46px; padding: 8px 14px; }
.game-fiveinrow .fr-ctrl .btn.on { background: #e3f1ee; border-color: var(--leaf); color: #145c52; box-shadow: 0 3px 0 var(--leaf); }
.game-fiveinrow .fr-ctrl .ask { font-weight: 800; width: 100%; text-align: center; }
.game-fiveinrow .fr-st { display: inline-block; width: 1.05em; height: 1.05em; border-radius: 50%; flex: none; margin-right: 6px; box-shadow: inset -2px -3px 0 rgba(0,0,0,.18), 0 0 0 2px #fff; }
.game-fiveinrow .pscore span { display: flex; align-items: center; }
.game-fiveinrow .pscore b small { font-size: .65rem; color: var(--muted); font-weight: 700; margin-right: 4px; }
.game-fiveinrow .fr-resume { max-width: 520px; margin: 0 auto 14px; }
.game-fiveinrow .fr-opts .seg { margin-bottom: 6px; }
.game-fiveinrow .fr-opts p { margin-bottom: 4px; }
.game-fiveinrow .fr-win { opacity: .8; }
.rd-fiveinrow { margin: 10px 0 14px; display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1 1 200px; }
.rd-fiveinrow svg { width: 100%; max-width: 250px; height: auto; border-radius: 10px; box-shadow: 0 3px 0 #b08a52; }
.rd-fiveinrow figcaption { font-size: .92rem; color: var(--muted); text-align: center; max-width: 270px; line-height: 1.35; }
.rd-fiveinrow-row { display: flex; gap: 12px; flex-wrap: wrap; }
@media (orientation: landscape) and (min-width: 640px) {
  .game-fiveinrow .fr-layout { grid-template-columns: auto minmax(210px, 1fr); grid-template-rows: auto auto auto auto 1fr;
    grid-template-areas: "board score" "board turn" "board status" "board ctrl" "board over"; align-items: start; column-gap: 16px; }
  .game-fiveinrow .fr-board svg { width: min(calc(100vh - 110px), 720px); width: min(calc(100dvh - 110px), 720px); }
  .game-fiveinrow .scorebar { flex-direction: column; }
  .game-fiveinrow .fr-ctrl { justify-content: flex-start; }
  .game-fiveinrow .fr-status { text-align: left; }
}
.game-fiveinrow .pscore { min-width: 0; }
/* Face to face: the top line is turned to face the player across the table. Fixed height so the board stays put. */
.game-fiveinrow .fr-layout.face { grid-template-areas: "far" "score" "turn" "board" "status" "ctrl" "over"; }
.game-fiveinrow .fr-layout.face .fr-board svg { width: min(100%, calc(100vh - 430px), 780px); width: min(100%, calc(100dvh - 430px), 780px); }
.game-fiveinrow .fr-far { grid-area: far; transform: rotate(180deg); height: 72px; overflow: hidden; border-radius: 14px; padding: 6px 8px 6px 12px;
  display: flex; align-items: center; gap: 8px; background: #e9eef0; color: #3d4a52; line-height: 1.2; }
.game-fiveinrow .fr-far-t { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; text-align: center; }
.game-fiveinrow .fr-far .btn { flex: none; min-height: 46px; padding: 6px 12px; font-size: .9rem; }
.game-fiveinrow .fr-far .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; }
.game-fiveinrow .fr-far b { font-size: 1.05rem; }
.game-fiveinrow .fr-far span { font-size: .9rem; font-weight: 600; }
.game-fiveinrow .fr-far.on { background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; }
.game-fiveinrow .fr-first { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 4px 0 10px; font-weight: 700; }
@media (orientation: landscape) and (min-width: 640px) {
  .game-fiveinrow .fr-layout.face { grid-template-rows: auto auto auto auto auto 1fr;
    grid-template-areas: "board far" "board score" "board turn" "board status" "board ctrl" "board over"; }
  .game-fiveinrow .fr-layout.face .fr-board svg { width: min(calc(100vh - 110px), 720px); width: min(calc(100dvh - 110px), 720px); }
  .game-fiveinrow .fr-far { height: auto; min-height: 66px; overflow: visible; }
}
@media (max-width: 520px) { .game-fiveinrow .fr-far span { font-size: .8rem; } }
@media (max-width: 520px) { .game-fiveinrow .pscore b small { display: none; } .game-fiveinrow .pscore { padding: 6px 8px; } .game-fiveinrow .fr-board { margin: 0 -10px; } .game-fiveinrow .fr-board svg { width: min(100%, calc(100vh - 330px)); width: min(100%, calc(100dvh - 330px)); } }
`;

  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  TD.register({
    id: ID,
    title: 'Five in a Row',
    icon: '🖐️',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    blurb: 'Take turns placing stones. Make a straight line of four or five first, as you choose.',
    rules: `
    <h3>Goal</h3>
    <p class="goal">Be the first to make a straight line of five of your stones.</p>
    <h3>Setup</h3>
    <p>The board starts empty. Pick five in a row for 2 players, four for 3 players. The first name goes first, unless someone has a head start.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Look for a line that is one stone from winning. It could be yours or someone else's.</li>
      <li>Tap an empty point where two lines cross.</li>
      <li>On a phone, tap the same point again to place it.</li>
      <li>Stones never move and are never taken. Pass the iPad.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Make a line across, up and down, or on a slant. A full board with no line is a draw.</p>
    <div class="rd-fiveinrow-row">
      ${dia(['......', '.O....', '..O.G.', '...O..', '....O.', '.G..GO'], 'Orange has five on a slant and wins.', { line: [[1, 1], [5, 5]] })}
      ${dia(['......', '......', '.OOO..', '......', '..G...', '......'], 'An open three: both ends are empty. Green must block one end now. If not, orange makes an open four, and green can only block one end.', { x: [2, 4] })}
    </div>
    <hr>
    <h3>Tips</h3>
    <ul>
      <li>An <b>open</b> line has empty points at both ends. Open lines are dangerous.</li>
      <li>Try to make two threats with one stone. The others can only block one.</li>
      <li>With three players, watch who is closest to winning. Sometimes you must block for someone else.</li>
    </ul>
    <h3>Buttons and choices</h3>
    <ul>
      <li><b>Threat check</b>: when someone can win next move, the iPad asks you to find where. Tap <b>Show me</b> only if you are stuck. When one stone makes two threats at once, it says <b>Two threats!</b> Each player turns their own check on or off.</li>
      <li><b>Best line</b> (on the score strip): the most of your stones in any five points in a row (four, in a game of four) with no other stone in the way. Gaps count.</li>
      <li><b>New game</b>: ends this game and goes back to the setup.</li>
      <li><b>↶ Take back</b> takes back the last stone, if everyone agrees.</li>
      <li><b>Face to face</b> (a setup choice for 2 players): lay the iPad flat between you. The line at the top is turned to face the second player. It has its own <b>↶ Take back</b>: tap it twice.</li>
      <li><b>👀 Show me how</b> on the setup screen plays a guided first turn.</li>
      <li><b>Four in a row</b> is best for 3 players. Three people block a lot, so five is very hard.</li>
      <li><b>Or more</b>: a line of six also wins. <b>Exactly</b>: only a line of exactly five (or four) wins.</li>
      <li><b>Board</b>: 13×13 is quicker. 15×15 is the classic board, for the iPad.</li>
    </ul>
    <h3>Head start</h3>
    <p>On the setup screen, tap the newer player's name under <b>Head start for</b>. That player goes first in every game. On the first turn they place two stones. If it is still hard, the newer player may use Undo once a game.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Try "Exactly five": a line of six does not count. Does it change how you play?</li>
      <li>Invent a rule, for example "a line that touches the edge does not count". Try it on paper for a few games. Is it better?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>People often play this game with Go stones on a Go board. In Japan it is called gomoku. "Go" means five. Computers have shown something about the 15×15 board. When five or more wins, the first player can always win with perfect play. So expert players add extra rules.</p>`,
    skills: ['strategy', 'observation'],
    coach: [
      'Does anyone have three in a row with both ends empty? Who must block it?',
      'Can one stone make two threats at once?',
      'Where would the other player most like to play next? Can you take that point first?',
      'Which of your lines still has room to grow to the full length?',
      'Is this a time to attack or a time to block?',
      'With three players: who is closest to winning? Who should block them?',
    ],
    debrief: [
      'When did the winner set up the winning line? Did anyone see it coming?',
      'Was there one block that would have saved the game?',
      'Did anyone make two threats at once?',
      'Was there a moment when blocking mattered more than building? When?',
    ],

    engine,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-' + ID)) document.head.appendChild(h('style', { id: 'css-' + ID }, CSS));

      const opt = Object.assign({ N: 13, target: 5, targetSet: false, exact: false, head: false, threats: true },
        TD.store.get('fiveinrow:opts', {}));
      const saveOpt = () => TD.store.set('fiveinrow:opts', opt);
      if (opt.face == null) opt.face = true;
      // Threat check is set for each player by name. A name not seen yet uses the older shared setting.
      const aids = TD.store.get('fiveinrow:aids', {}) || {};
      const aidOf = (name) => (name in aids ? !!aids[name] : !!opt.threats);
      const setAid = (name, v) => { aids[name] = v; TD.store.set('fiveinrow:aids', aids); };
      let guideNext = false; // "Show me how" on the setup screen: start the game with the guided first turn
      // Remove a guide card or a running guide left from an earlier screen.
      const clearGuide = () => {
        if (TD.guideCancel) { TD.guideCancel(); return; }
        document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
      // Head start goes to a person (colour slot), like Hex, Drop Four and Cube. Older saves only had head: true,
      // which meant the first name.
      if (typeof opt.hsSlot !== 'number') opt.hsSlot = opt.head ? 0 : -1;
      let setupCount = 2;
      let liveNames = TD.names();

      function segRow(items, cur, onPick) {
        const seg = h('div', { class: 'seg' });
        items.forEach(([v, label]) => seg.appendChild(h('button', { class: 'seg-btn' + (v === cur ? ' on' : ''), onclick: () => onPick(v) }, label)));
        return seg;
      }
      let drawExtra = () => {};
      function buildExtra() {
        const box = h('div', { class: 'fr-opts' });
        drawExtra = () => {
          TD.clear(box);
          if (!opt.targetSet) opt.target = setupCount === 3 ? 4 : 5;
          box.appendChild(h('div', { class: 'fr-first' }, h('span', null, 'New to Five in a Row?'),
            h('button', { class: 'btn ghost', onclick: () => { guideNext = true; const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); } }, '👀 Show me how')));
          box.appendChild(h('h3', null, 'Line to win'));
          box.appendChild(segRow([[4, 'Four in a row'], [5, 'Five in a row']], opt.target, (v) => { opt.target = v; opt.targetSet = true; saveOpt(); drawExtra(); }));
          box.appendChild(h('p', { class: 'small muted' }, setupCount === 3
            ? 'Recommended for 3 players: four in a row. Three players block a lot.'
            : 'Recommended for 2 players: five in a row.'));
          box.appendChild(segRow([[false, opt.target + ' or more'], [true, 'Exactly ' + opt.target]], opt.exact, (v) => { opt.exact = v; saveOpt(); drawExtra(); }));
          box.appendChild(h('p', { class: 'small muted' }, opt.exact ? 'A line longer than ' + opt.target + ' does not win.' : 'A longer line also wins.'));
          box.appendChild(h('h3', null, 'Board'));
          box.appendChild(segRow([[13, '13×13'], [15, '15×15 (iPad)']], opt.N, (v) => { opt.N = v; saveOpt(); drawExtra(); }));
          box.appendChild(h('p', { class: 'small muted' }, opt.N === 13 ? 'A smaller board and a quicker game.' : 'The classic board. Best on an iPad.'));
          if (opt.hsSlot >= setupCount) opt.hsSlot = -1;
          box.appendChild(h('h3', null, 'Head start for'));
          box.appendChild(segRow([[-1, 'Nobody']].concat([0, 1, 2].slice(0, setupCount).map((i) => [i,
            h('span', null, h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[i] }), liveNames[i] || 'Player ' + (i + 1))])),
          opt.hsSlot, (v) => { opt.hsSlot = v; saveOpt(); drawExtra(); }));
          box.appendChild(h('p', { class: 'small muted' }, opt.hsSlot < 0 ? 'Nobody has a head start. Tap a name to give that player 2 stones first.'
            : (liveNames[opt.hsSlot] || 'Player ' + (opt.hsSlot + 1)) + ' goes first in every game and places 2 stones on the first turn.'));
          if (setupCount === 2) {
            box.appendChild(h('h3', null, 'How are you sitting?'));
            box.appendChild(segRow([[true, 'Face to face'], [false, 'Side by side']], opt.face, (v) => { opt.face = v; saveOpt(); drawExtra(); }));
            box.appendChild(h('p', { class: 'small muted' }, opt.face
              ? 'Lay the iPad flat between you. ' + (liveNames[1] || 'Player 2') + ' sits at the top. The top line is turned to face them.'
              : 'Sit side by side, or pass the iPad across.'));
          }
        };
        drawExtra();
        return box;
      }

      function setupScreen() {
        TD.clear(root);
        const s0 = TD.store.get(SAVE, null);
        if (s0 && s0.players && s0.cfg && Array.isArray(s0.moves)) {
          let st = null;
          try { st = replay(s0.cfg, s0.moves); } catch (e) { st = null; }
          if (st && st.phase === 'play') {
            root.appendChild(h('div', { class: 'card fr-resume center' },
              h('h2', null, 'A game is still going'),
              h('p', null, s0.players.map((p) => p.name).join(', ') + '. ' + s0.cfg.target + ' in a row, move ' + st.moveNo + '.'),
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
        liveNames = TD.names();
        setupCount = Math.min(3, Math.max(2, TD.store.get('count:' + ID, 3))); // same default as TD.playerSetup
        const extra = buildExtra();
        const wrap = TD.playerSetup(root, { id: ID, min: 2, max: 3, extra }, (ps) => {
          // The head-start player moves to the first seat; the others keep their order after them.
          const k = opt.hsSlot >= 0 ? ps.findIndex((p) => p.index === opt.hsSlot) : -1;
          if (k > 0) ps = ps.slice(k).concat(ps.slice(0, k));
          // The far seat goes to the second name typed, even when the head start moved someone to the first seat.
          const second = TD.names()[1];
          const far = ps.some((p) => p.name === second) ? second : ps[1].name;
          start(ps, { N: opt.N, k: ps.length, target: opt.target, exact: opt.exact, head: k >= 0 }, [], { face: opt.face && ps.length === 2, far });
        });
        // playerSetup redraws itself when the player count changes; follow it so the recommended line length updates.
        const sync = () => {
          const ins = wrap.querySelectorAll('.name-input');
          ins.forEach((inp, i) => { if (!inp.dataset.hs) { inp.dataset.hs = '1'; inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); drawExtra(); }); } });
          const n = ins.length;
          if (n && n !== setupCount) { setupCount = n; opt.targetSet = false; drawExtra(); }
        };
        wrap.addEventListener('click', () => setTimeout(sync, 0));
        sync();
      }

      let G = null;
      // seat: { face, far } — face to face (2 players), and the name of the player at the top (kept by Play again).
      function start(players, cfg, moves, seat) {
        seat = seat || {};
        G = { players, cfg, moves: moves.slice(), face: !!seat.face && players.length === 2, far: seat.far || players[1].name };
        playScreen();
      }
      const persist = () => TD.store.set(SAVE, G);

      function playScreen() {
        TD.clear(root);
        clearGuide();
        window.scrollTo(0, 0); // a long setup screen leaves the page scrolled; start every game at the top
        const { players, cfg } = G;
        const face = G.face, farName = G.far;
        const N = cfg.N, SP = 100, M = 60, W = (N - 1) * SP + 2 * M;
        const xy = (p) => [M + (p % N) * SP, M + ((p / N) | 0) * SP];
        let st = replay(cfg, G.moves);
        let pending = -1, msg = '', msgWarn = false, asking = false, ended = false, fresh = false, reveal = false;
        let fork = -1; // a point where the last stone made two threats at once (shown once, then cleared)

        const bar = TD.scorebar(players);
        Array.from(bar.children).forEach((c, i) => c.querySelector('span').prepend(h('i', { class: 'fr-st', style: 'background:' + players[i].color })));
        const banner = TD.turnBanner();
        const status = h('div', { class: 'fr-status' });
        const ctrl = h('div', { class: 'fr-ctrl' });
        const over = h('div', { class: 'game-over hidden' });
        const farEl = face ? h('div', { class: 'fr-far' }) : null;
        let farArmed = false, farT = 0; // the far player's own Take back: tap twice
        const FX = TD.fx;
        const threatsOn = () => aidOf(players[st.turn].name); // the Threat check of the player to move

        const svg = sv('svg', { viewBox: `0 0 ${W} ${W}`, role: 'img', 'aria-label': 'Five in a Row board' });
        const defs = sv('defs', {});
        let grads = `<linearGradient id="fr-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e4bd"/><stop offset=".55" stop-color="#eed6a6"/><stop offset="1" stop-color="#e2c48d"/></linearGradient>
          <pattern id="fr-grain" width="${W}" height="120" patternUnits="userSpaceOnUse">
            <path d="M0 26 C ${W * .3} 10, ${W * .6} 44, ${W} 22" fill="none" stroke="#b8925a" stroke-opacity=".13" stroke-width="6"/>
            <path d="M0 80 C ${W * .25} 92, ${W * .7} 64, ${W} 86" fill="none" stroke="#b8925a" stroke-opacity=".09" stroke-width="12"/>
          </pattern>`;
        players.forEach((p, i) => {
          grads += `<radialGradient id="fr-s${i}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="${p.color}" stop-opacity="1"/><stop offset="1" stop-color="${p.color}"/></radialGradient>`;
        });
        defs.innerHTML = grads;
        svg.appendChild(defs);
        svg.appendChild(sv('rect', { x: 0, y: 0, width: W, height: W, rx: 26, fill: 'url(#fr-wood)' }));
        svg.appendChild(sv('rect', { x: 0, y: 0, width: W, height: W, rx: 26, fill: 'url(#fr-grain)' }));
        for (let i = 0; i < N; i++) {
          const a = M + i * SP, edge = i === 0 || i === N - 1;
          svg.appendChild(sv('line', { x1: M, y1: a, x2: M + (N - 1) * SP, y2: a, stroke: '#a88a5c', 'stroke-width': edge ? 5 : 3 }));
          svg.appendChild(sv('line', { x1: a, y1: M, x2: a, y2: M + (N - 1) * SP, stroke: '#a88a5c', 'stroke-width': edge ? 5 : 3 }));
        }
        const mid = (N - 1) / 2, q = N === 13 ? 3 : 3;
        [[q, q], [q, N - 1 - q], [N - 1 - q, q], [N - 1 - q, N - 1 - q], [mid, mid]].forEach(([r, c]) =>
          svg.appendChild(sv('circle', { cx: M + c * SP, cy: M + r * SP, r: 11, fill: '#a88a5c' })));
        const layer = sv('g', {});
        svg.appendChild(layer);
        const hit = sv('rect', { x: 0, y: 0, width: W, height: W, fill: 'transparent', style: 'cursor:pointer' });
        svg.appendChild(hit);
        // The listener sits on the whole board, so the guide's see-through spots on top pass their taps on.
        svg.addEventListener('click', (e) => {
          const r = svg.getBoundingClientRect();
          const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * W / r.height;
          const c = Math.round((x - M) / SP), rr = Math.round((y - M) / SP);
          if (c < 0 || rr < 0 || c >= N || rr >= N) return;
          tap(rr * N + c, r.width / N);
        });
        // A see-through square over one point, for the guide to ring. Made once per guide step.
        const spot = (key, getP) => {
          let e = svg.querySelector('.fr-spot');
          if (e && e.dataset.k === key) return e;
          if (e) e.remove();
          const p = getP();
          if (p == null || p < 0) return null;
          const [x, y] = xy(p);
          e = sv('rect', { class: 'fr-spot', 'data-k': key, x: x - SP / 2, y: y - SP / 2, width: SP, height: SP, fill: 'transparent' });
          svg.appendChild(e);
          return e;
        };
        // The empty point nearest the middle (a little to the left first): a natural first stone.
        const nearMiddle = () => {
          const c = (N - 1) / 2;
          let best = -1, bd = 1e9;
          for (let p = 0; p < N * N; p++) {
            if (st.b[p] !== -1) continue;
            const d = Math.abs((p % N) - c) + Math.abs(((p / N) | 0) - c) + ((p % N) < c ? 0 : 0.1);
            if (d < bd) { bd = d; best = p; }
          }
          return best;
        };
        function runGuide() {
          if (st.phase !== 'play' || G.moves.length) return;
          // Built from the live player list: every player places one stone (two for a head start), then the first
          // player is to move again.
          const order = players.map((_, k) => players[(st.turn + k) % players.length]), a = order[0];
          const two = svg.getBoundingClientRect().width / N < 40; // small screens place a stone with two taps
          const put = (key, text) => [{ target: () => spot(key, nearMiddle), text }].concat(two
            ? [{ target: () => spot(key, nearMiddle), text: 'The see-through stone shows where it goes. Tap the same point again to place it.' }] : []);
          TD.guide([
            ...put('a', a.name + ' goes first. Tap the glowing point. Stones go where the lines cross.'),
            ...(cfg.head ? put('a2', 'Head start: ' + a.name + ' places a second stone. Tap the glowing point.') : []),
            { target: () => status, next: true, text: 'The first to make ' + goal + ' wins: across, down or on a slant.' },
            ...order.slice(1).flatMap((q, k) => put('p' + k, 'Now ' + q.name + '. Tap the glowing point.')),
            { text: 'Your go, ' + a.name + '. Grow your own line, and block a line of ' + (cfg.target - 1) + ' before it grows.' },
          ], { id: ID }).then(() => svg.querySelectorAll('.fr-spot').forEach((n) => n.remove()));
        }
        // The first move answers the "guided turn?" card: they chose to play.
        const dropOffer = () => { const c = document.querySelector('.td-guide-offer'); if (c) { c.remove(); TD.store.set('guide:' + ID, true); } };

        function tap(p, cellPx) {
          if (asking || st.phase !== 'play') return;
          FX.skip(); // a quick second tap finishes the last stone's landing first; the board is already up to date
          if (st.b[p] !== -1) {
            pending = -1; TD.sound('nope'); msg = 'That point already has a stone. Tap an empty point.'; msgWarn = true; render();
            FX.shake(layer.querySelector('[data-p="' + p + '"]'), { px: 6 });
            return;
          }
          if (cellPx < 40 && pending !== p) { pending = p; msg = 'Tap the same point again to place your stone.'; msgWarn = false; TD.beep('tick'); render(); return; }
          pending = -1;
          const mover = st.turn;
          st = play(st, p, cfg); G.moves.push(p); fresh = true; reveal = false; dropOffer();
          // One stone that makes two winning points at once: a fork. Said out loud when the next player's threat
          // check is on (the check would point at both anyway).
          fork = st.phase === 'play' && threatsOn() && threats(st, cfg, mover).length >= 2 ? p : -1;
          persist(); render();
        }
        function undo() {
          if (!G.moves.length) return;
          FX.skip();
          G.moves.pop(); st = replay(cfg, G.moves); pending = -1; reveal = false;
          msg = 'Move taken back. Tap a point to play.'; msgWarn = false; persist(); render();
        }
        function ask(text, yes, onYes) {
          asking = true; TD.clear(ctrl);
          ctrl.appendChild(h('div', { class: 'ask' }, text));
          ctrl.appendChild(h('button', { class: 'btn primary', onclick: () => { asking = false; onYes(); } }, yes));
          ctrl.appendChild(h('button', { class: 'btn ghost', onclick: () => { asking = false; render(); } }, 'No'));
        }
        const goal = (cfg.exact ? 'exactly ' : '') + cfg.target + ' in a row';

        function result() {
          if (st.winner < 0) return { title: 'A draw', sub: 'The board is full and nobody made ' + goal + '.' };
          const w = players[st.winner];
          return { title: w.name + ' wins!', sub: w.name + ' made ' + (st.line.length > cfg.target ? st.line.length : cfg.target) + ' in a row. The gold line shows it.', p: w };
        }

        function stone(p, who, cls, extra) {
          const [x, y] = xy(p);
          const g = sv('g', { class: cls || '' });
          g.appendChild(sv('circle', { cx: x + 3, cy: y + 5, r: 44, fill: 'rgba(60,40,10,.25)' }));
          g.appendChild(sv('circle', Object.assign({ cx: x, cy: y, r: 44, fill: `url(#fr-s${who})`, stroke: 'rgba(0,0,0,.25)', 'stroke-width': 2 }, extra || {})));
          if (!extra) { g.setAttribute('data-p', p); g.setAttribute('data-td-shape', 'circle'); }
          layer.appendChild(g);
          return g;
        }

        function threatInfo() {
          if (st.phase !== 'play' || !threatsOn()) return null;
          const me = st.turn, mine = threats(st, cfg, me);
          const theirs = [];
          players.forEach((p, i) => { if (i !== me) threats(st, cfg, i).forEach((x) => theirs.push([x, i])); });
          return { mine, theirs };
        }

        function render() {
          bar.update(bestLine(st, cfg), st.phase === 'play' ? st.turn : -1);
          bar.querySelectorAll('b').forEach((b) => b.prepend(h('small', null, 'best line')));
          if (st.phase === 'play') {
            const p = players[st.turn];
            banner.set(p, p.name + "'s turn" + (cfg.head && st.moveNo === 0 ? ' (stone 1 of 2)' : cfg.head && st.moveNo === 1 ? ' (stone 2 of 2)' : ''));
            banner.prepend(h('i', { class: 'fr-st', style: 'background:' + p.color }));
          } else { const r = result(); banner.set(r.p || null, r.title); }

          // board
          TD.clear(layer);
          if (st.line) {
            const ends = st.line.map(xy).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
            const [a, b] = [ends[0], ends[ends.length - 1]];
            layer.appendChild(sv('line', { class: 'fr-win', x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#f2b632', 'stroke-width': 112, 'stroke-linecap': 'round' }));
          }
          let newStone = null;
          for (let p = 0; p < N * N; p++) if (st.b[p] >= 0) { const g = stone(p, st.b[p], ''); if (fresh && p === st.last) newStone = g; }
          const landed = fresh; fresh = false;
          if (newStone) FX.land(newStone, { sound: st.line ? null : 'place' });
          if (st.line && !landed) st.line.forEach((p) => { const [x, y] = xy(p); layer.appendChild(sv('circle', { cx: x, cy: y, r: 50, fill: 'none', stroke: '#fff', 'stroke-width': 6 })); });
          if (st.last >= 0) { const [x, y] = xy(st.last); layer.appendChild(sv('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 })); }
          const ti = threatInfo();
          if (ti && reveal) {
            ti.mine.forEach((p) => { const [x, y] = xy(p); layer.appendChild(sv('circle', { cx: x, cy: y, r: 36, fill: 'none', stroke: players[st.turn].color, 'stroke-width': 9, 'stroke-dasharray': '16 10' })); });
            ti.theirs.forEach(([p, i]) => { const [x, y] = xy(p); layer.appendChild(sv('circle', { cx: x, cy: y, r: 26, fill: 'none', stroke: players[i].color, 'stroke-width': 9, 'stroke-dasharray': '12 8' })); });
          }
          if (pending >= 0) stone(pending, st.turn, '', { opacity: 0.55 }).firstChild.setAttribute('opacity', 0);
          if (fork >= 0) {
            const [x, y] = xy(fork), up = y > SP * 2 ? -1 : 1;
            const tag = sv('g', { class: 'fr-fork', 'pointer-events': 'none' });
            tag.appendChild(sv('rect', { x: x - 150, y: y + up * 90 - 34, width: 300, height: 68, rx: 34, fill: '#1f4e5f' }));
            const tx = sv('text', { x, y: y + up * 90 + 13, 'text-anchor': 'middle', 'font-size': 38, 'font-weight': 800, fill: '#fff', 'font-family': 'system-ui, sans-serif' });
            tx.textContent = 'Two threats!';
            tag.appendChild(tx); layer.appendChild(tag);
            const f = fork; fork = -1;
            FX.pop(tag);
            setTimeout(() => { if (tag.isConnected && f === st.last) tag.remove(); }, 1800);
          }

          // status
          let t = msg, warn = msgWarn, showBtn = false;
          if (st.phase === 'over') { t = result().sub; warn = false; }
          else if (!t && ti && (ti.mine.length || ti.theirs.length)) {
            if (ti.mine.length) t = reveal ? 'Tap the ringed point to win.' : 'You can win with this move. Can you find where?';
            else {
              const who = [...new Set(ti.theirs.map(([, i]) => players[i].name))].join(' and ');
              t = reveal ? 'Tap the ringed point to block ' + who + '.' : who + ' can win next turn. Where will you block?';
              warn = true;
            }
            showBtn = !reveal;
          } else if (!t && st.moveNo === 0) t = 'First to make ' + goal + ' wins. Tap a point to start.';
          else if (!t) t = 'Tap an empty point to place your stone.';
          status.textContent = t; status.classList.toggle('warn', !!warn);
          msg = '';
          if (farEl) { // the same words, turned to face the player at the top; their colour when it is their turn
            const tp = st.phase === 'play' ? players[st.turn] : result().p;
            TD.clear(farEl);
            farEl.append(h('div', { class: 'fr-far-t', 'aria-hidden': 'true' }, h('b', null, banner.textContent), h('span', null, t)));
            if (st.phase === 'play' && G.moves.length && !asking) {
              farEl.append(h('button', { class: 'btn ghost' + (farArmed ? ' armed' : ''), onclick: () => {
                clearTimeout(farT);
                if (farArmed) { farArmed = false; undo(); return; }
                farArmed = true; render();
                farT = setTimeout(() => { if (farArmed) { farArmed = false; if (svg.isConnected) render(); } }, 3500);
              } }, farArmed ? 'Tap again to take back' : '↶ Take back'));
            } else farArmed = false;
            farEl.classList.toggle('on', !!tp && tp.name === farName);
            farEl.style.setProperty('--pc', tp ? tp.color : '#888');
          }

          if (!asking) {
            TD.clear(ctrl);
            const btn = (label, cls, fn) => ctrl.appendChild(h('button', { class: 'btn ' + cls, onclick: fn }, label));
            if (st.phase === 'play') {
              const on = threatsOn(), nm = players[st.turn].name;
              btn('↶ Take back', 'ghost', () => {
                if (G.moves.length) ask('Take back the last move?', 'Yes, take it back', undo);
                else { msg = 'Nothing to take back yet. Tap a point to play.'; msgWarn = false; render(); }
              });
              btn((on ? '✓ ' : '') + 'Threat check for ' + nm, on ? 'ghost on' : 'ghost', () => { setAid(nm, !on); render(); });
              btn('New game', 'ghost', () => ask('End this game and set up a new one?', 'Yes, new game', () => { TD.store.del(SAVE); newSetup(); }));
              // The answer comes last and quiet, after the question has had its moment.
              if (showBtn) btn('Show me', 'ghost', () => { reveal = true; render(); });
            }
          }
          if (st.phase === 'over' && !ended) {
            ended = true;
            TD.store.del(SAVE);
            const r = result();
            // The board shows the win first: the line lights up stone by stone, a few dots in the winner's colour, then the card.
            let lit = null;
            if (st.line) {
              const order = st.line.slice().sort((a, b) => (a % N) - (b % N) || ((a / N) | 0) - ((b / N) | 0));
              lit = FX.glowLine(order.map((p) => layer.querySelector('[data-p="' + p + '"]')), '#fff', { sound: 'chime', gap: 0.01 }).catch(() => {});
              const lastS = layer.querySelector('[data-p="' + st.last + '"]');
              if (lastS && r.p) FX.burst(lastS, r.p.color);
            }
            // The card comes when the line is lit and at least 0.9 s have passed.
            Promise.all([lit, new Promise((ok) => setTimeout(ok, FX.still() ? 0 : 900))]).then(() => {
              if (svg.isConnected) TD.gameOver({ title: r.title, sub: r.sub, color: r.p ? r.p.color : '#1f4e5f', winner: r.p || null, players });
            });
            TD.clear(over);
            over.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn primary big', onclick: () => start(cfg.head ? players : players.slice(1).concat(players[0]), cfg, [], { face, far: farName }) }, 'Play again'),
              h('button', { class: 'btn ghost', onclick: newSetup }, 'Change players')));
            over.classList.remove('hidden');
          }
        }

        root.appendChild(h('div', { class: 'fr-layout' + (face ? ' face' : '') }, farEl, bar, banner, h('div', { class: 'fr-board' }, svg), status, ctrl, over));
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
