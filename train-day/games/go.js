// games/go.js — Go on 9×9 or 13×13, pass-the-iPad, 2 players.
// Captures, no suicide, simple ko, pass, area scoring with a dead-stone marking step, komi,
// handicap stones, and Capture Go (first capture wins) for beginners.
(function () {
  'use strict';
  const ID = 'go';
  const SAVE = 'go:game';
  const EMPTY = 0, BLACK = 1, WHITE = 2;
  const other = (c) => 3 - c;
  const CNAME = { 1: 'black', 2: 'white' };

  // ---------- engine (pure; no DOM) ----------
  function nbrs(N, p) {
    const r = (p / N) | 0, c = p % N, out = [];
    if (r > 0) out.push(p - N);
    if (r < N - 1) out.push(p + N);
    if (c > 0) out.push(p - 1);
    if (c < N - 1) out.push(p + 1);
    return out;
  }
  function groupAt(b, N, p) {
    const col = b[p], stones = [p], seen = new Set([p]), libs = new Set();
    for (let k = 0; k < stones.length; k++) {
      for (const q of nbrs(N, stones[k])) {
        if (b[q] === EMPTY) libs.add(q);
        else if (b[q] === col && !seen.has(q)) { seen.add(q); stones.push(q); }
      }
    }
    return { color: col, stones, libs };
  }
  function allGroups(b, N) {
    const seen = new Set(), out = [];
    for (let p = 0; p < N * N; p++) {
      if (b[p] === EMPTY || seen.has(p)) continue;
      const g = groupAt(b, N, p);
      g.stones.forEach((s) => seen.add(s));
      out.push(g);
    }
    return out;
  }
  function starPoints(N) {
    if (N === 9) return [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]];
    if (N === 13) return [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]];
    return [];
  }
  // Handicap stones go on star points: opposite corners first, then the others, then the centre.
  function handicapPoints(N, n) {
    const s = starPoints(N);
    const order = [s[2], s[1], s[3], s[0], s[4]];
    return order.slice(0, n).map(([r, c]) => r * N + c);
  }

  // cfg: { N, mode: 'capture'|'full', komi, handicap, target, wExtra, start: 'empty'|'cross' }
  // Capture Go: black needs `target` captures to win, white needs target + wExtra (a head start for black).
  // start 'cross': two black and two white stones crossed in the middle, so the fighting starts at once.
  function init(cfg) {
    const N = cfg.N, b = Array(N * N).fill(EMPTY);
    if (cfg.start === 'cross') {
      const m = (N - 1) / 2;
      b[(m - 1) * N + m - 1] = BLACK; b[m * N + m] = BLACK;
      b[(m - 1) * N + m] = WHITE; b[m * N + m - 1] = WHITE;
    }
    const hs = cfg.handicap >= 2 ? handicapPoints(N, cfg.handicap) : [];
    hs.forEach((p) => { b[p] = BLACK; });
    const target = cfg.target || 1;
    return { N, mode: cfg.mode, target, targetW: target + (cfg.wExtra || 0), b, turn: hs.length ? WHITE : BLACK, ko: -1, caps: [0, 0, 0],
      passes: 0, phase: 'play', winner: 0, last: -1, lastPass: 0, moveNo: 0, lastCaptured: [] };
  }
  const clone = (st) => Object.assign({}, st, { b: st.b.slice(), caps: st.caps.slice(), lastCaptured: [] });

  // Returns { ok: true, st } or { ok: false, why: 'occupied'|'ko'|'suicide'|'over' }
  function play(st, p) {
    if (st.phase !== 'play') return { ok: false, why: 'over' };
    if (st.b[p] !== EMPTY) return { ok: false, why: 'occupied' };
    if (p === st.ko) return { ok: false, why: 'ko' };
    const N = st.N, me = st.turn, opp = other(me), s = clone(st);
    s.b[p] = me;
    let captured = [];
    for (const q of nbrs(N, p)) {
      if (s.b[q] !== opp) continue;
      const g = groupAt(s.b, N, q);
      if (g.libs.size === 0) { g.stones.forEach((x) => { s.b[x] = EMPTY; }); captured = captured.concat(g.stones); }
    }
    const mine = groupAt(s.b, N, p);
    if (mine.libs.size === 0) return { ok: false, why: 'suicide' };
    s.caps[me] += captured.length;
    s.lastCaptured = captured;
    s.ko = (captured.length === 1 && mine.stones.length === 1 && mine.libs.size === 1) ? captured[0] : -1;
    s.last = p; s.lastPass = 0; s.passes = 0; s.moveNo++;
    s.turn = opp;
    if (st.mode === 'capture' && s.caps[me] >= (me === BLACK ? st.target : st.targetW)) { s.phase = 'over'; s.winner = me; }
    return { ok: true, st: s };
  }
  function pass(st) {
    const s = clone(st);
    s.lastPass = s.turn; s.passes++; s.ko = -1; s.last = -1; s.moveNo++;
    s.turn = other(s.turn);
    if (s.passes >= 2) {
      if (s.mode === 'capture') { s.phase = 'over'; s.winner = 0; }
      else s.phase = 'mark';
    }
    return s;
  }
  function resume(st) { const s = clone(st); s.phase = 'play'; s.passes = 0; s.lastPass = 0; return s; }

  // moves: array of point numbers, 'pass' or 'resume'
  function replay(cfg, moves) {
    let st = init(cfg);
    for (const m of moves) {
      if (m === 'pass') st = pass(st);
      else if (m === 'resume') st = resume(st);
      else { const r = play(st, m); if (!r.ok) throw new Error('bad move in replay ' + m + ' ' + r.why); st = r.st; }
    }
    return st;
  }
  function legalPoints(st) {
    const out = [];
    for (let p = 0; p < st.N * st.N; p++) if (st.b[p] === EMPTY && play(st, p).ok) out.push(p);
    return out;
  }

  // Area scoring. dead: array of points whose stones are dead. Returns counts and an owner map.
  function score(st, dead, komi) {
    const N = st.N, b = st.b.slice();
    (dead || []).forEach((p) => { b[p] = EMPTY; });
    const owner = Array(N * N).fill(0), stones = [0, 0, 0], area = [0, 0, 0];
    for (let p = 0; p < N * N; p++) if (b[p]) { stones[b[p]]++; owner[p] = b[p]; }
    const seen = new Set();
    for (let p = 0; p < N * N; p++) {
      if (b[p] !== EMPTY || seen.has(p)) continue;
      const region = [p], borders = new Set();
      seen.add(p);
      for (let k = 0; k < region.length; k++) {
        for (const q of nbrs(N, region[k])) {
          if (b[q] === EMPTY) { if (!seen.has(q)) { seen.add(q); region.push(q); } }
          else borders.add(b[q]);
        }
      }
      if (borders.size === 1) {
        const c = [...borders][0];
        area[c] += region.length;
        region.forEach((q) => { owner[q] = c; });
      }
    }
    const black = stones[1] + area[1], white = stones[2] + area[2] + komi;
    return { black, white, stones, area, owner, komi, winner: black > white ? BLACK : white > black ? WHITE : 0 };
  }

  const engine = { init, play, pass, resume, replay, legalPoints, score, groupAt, allGroups, nbrs, starPoints, BLACK, WHITE };


  // Small board diagram for the rules manual. rows: '.' empty, 'B'/'W' stone, 'l' liberty dot,
  // 'b'/'w' empty point counted for black/white. opts.x = [r, c] red X target, opts.last = [r, c] ring.
  function dia(rows, caption, opts) {
    opts = opts || {};
    const n = rows.length, S = 40, M = 24, W = (n - 1) * S + 2 * M;
    let out = `<figure class="rd-go"><svg viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" aria-hidden="true">` +
      `<rect width="${W}" height="${W}" rx="10" fill="#deb468"/>`;
    for (let i = 0; i < n; i++) {
      const a = M + i * S;
      const e = opts.whole ? 0 : 12;
      out += `<line x1="${M - e}" y1="${a}" x2="${W - M + e}" y2="${a}" stroke="#4a3410" stroke-width="${opts.whole && (i === 0 || i === n - 1) ? 3.5 : 2}"/>` +
        `<line x1="${a}" y1="${M - e}" x2="${a}" y2="${W - M + e}" stroke="#4a3410" stroke-width="${opts.whole && (i === 0 || i === n - 1) ? 3.5 : 2}"/>`;
    }
    rows.forEach((row, r) => [...row].forEach((ch, c) => {
      const x = M + c * S, y = M + r * S;
      if (ch === 'B' || ch === 'W') out += `<circle cx="${x + 1.5}" cy="${y + 2.5}" r="18" fill="rgba(0,0,0,.25)"/>` +
        `<circle cx="${x}" cy="${y}" r="18" fill="${ch === 'B' ? '#1c1c1c' : '#f4f4ef'}" stroke="${ch === 'B' ? '#000' : '#8d8d86'}" stroke-width="1.5"/>` +
        `<circle cx="${x - 6}" cy="${y - 6}" r="5" fill="#fff" opacity="${ch === 'B' ? 0.25 : 0.8}"/>`;
      if (ch === 'l') out += `<circle cx="${x}" cy="${y}" r="8" fill="#2a9d8f"/>`;
      if (ch === 'b' || ch === 'w') out += `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="2" fill="${ch === 'b' ? '#111' : '#fff'}" stroke="#555" stroke-width="1"/>`;
    }));
    if (opts.x) { const x = M + opts.x[1] * S, y = M + opts.x[0] * S;
      out += `<path d="M${x - 10} ${y - 10}L${x + 10} ${y + 10}M${x + 10} ${y - 10}L${x - 10} ${y + 10}" stroke="#e0312b" stroke-width="5" stroke-linecap="round"/>`; }
    if (opts.last) { const x = M + opts.last[1] * S, y = M + opts.last[0] * S;
      out += `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#fff" stroke-width="3"/>`; }
    return out + `</svg><figcaption>${caption}</figcaption></figure>`;
  }

  // ---------- styles ----------
  const CSS = `
.game-go .go-layout { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-areas: "score" "turn" "board" "status" "ctrl" "over"; gap: 8px; }
.game-go .game-over { grid-area: over; }
.game-go .game-over .btn { margin-top: 4px; }
.game-go .scorebar, .game-go .turn { margin-bottom: 0; }
.game-go .scorebar { grid-area: score; }
.game-go .turn { grid-area: turn; display: flex; align-items: center; justify-content: center; gap: 8px; }
.game-go .go-board { grid-area: board; display: flex; justify-content: center; }
.game-go .go-board svg { display: block; width: min(100%, calc(100vh - 340px), 780px); width: min(100%, calc(100dvh - 340px), 780px);
  height: auto; touch-action: manipulation; border-radius: 12px; box-shadow: 0 4px 0 #a9813f; }
.game-go .go-status { grid-area: status; text-align: center; font-weight: 700; min-height: 1.5em; line-height: 1.35; }
.game-go .go-status.warn { color: #b23a12; }
.game-go .go-ctrl { grid-area: ctrl; display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; align-items: center; }
.game-go .go-ctrl .btn { min-height: 46px; padding: 8px 14px; }
.game-go .go-ctrl .btn.on { background: #e3f1ee; border-color: var(--leaf); color: #145c52; box-shadow: 0 3px 0 var(--leaf); }
.game-go .go-ctrl .ask { font-weight: 800; width: 100%; text-align: center; }
.game-go .go-st { display: inline-block; width: 1.05em; height: 1.05em; border-radius: 50%; flex: none; vertical-align: -0.15em; margin-right: 6px; }
.game-go .go-st.b { background: radial-gradient(circle at 35% 35%, #666, #111 70%); }
.game-go .go-st.w { background: radial-gradient(circle at 35% 35%, #fff, #d6d6d6 75%); box-shadow: inset 0 0 0 1px #999; }
.game-go .pscore span { display: flex; align-items: center; }
.game-go .pscore b small { font-size: .65rem; color: var(--muted); font-weight: 700; margin-right: 4px; }
.game-go .go-resume { max-width: 520px; margin: 0 auto 14px; }
.game-go .go-opts h3 { margin-top: 6px; }
.game-go .go-opts .seg { margin-bottom: 6px; }
.game-go .go-opts p { margin-bottom: 6px; }
.game-go .go-opts .go-sub { font-weight: 800; margin: 2px 0 4px; }
.rd-go { margin: 10px 0 14px; display: flex; flex-direction: column; align-items: center; gap: 6px; flex: 1 1 180px; }
.rd-go svg { width: 100%; max-width: 200px; height: auto; border-radius: 10px; box-shadow: 0 3px 0 #a9813f; }
.rd-go figcaption { font-size: .92rem; color: var(--muted); text-align: center; max-width: 260px; line-height: 1.35; }
.rd-go-row { display: flex; gap: 12px; flex-wrap: wrap; }
@media (orientation: landscape) and (min-width: 640px) {
  .game-go .go-layout { grid-template-columns: auto minmax(210px, 1fr); grid-template-rows: auto auto auto auto 1fr;
    grid-template-areas: "board score" "board turn" "board status" "board ctrl" "board over"; align-items: start; column-gap: 16px; }
  .game-go .go-board svg { width: min(calc(100vh - 110px), 700px); width: min(calc(100dvh - 110px), 700px); }
  .game-go .scorebar { flex-direction: column; }
  .game-go .go-ctrl { justify-content: flex-start; }
  .game-go .go-status { text-align: left; }
}
.game-go .pscore { min-width: 0; }
/* Face to face: the top line is turned to face the player across the table. Fixed height so the board stays put. */
.game-go .go-layout.face { grid-template-areas: "far" "score" "turn" "board" "status" "ctrl" "over"; }
.game-go .go-layout.face .go-board svg { width: min(100%, calc(100vh - 446px), 780px); width: min(100%, calc(100dvh - 446px), 780px); }
.game-go .go-far { grid-area: far; transform: rotate(180deg); height: 72px; overflow: hidden; border-radius: 14px; padding: 6px 8px 6px 12px;
  display: flex; align-items: center; gap: 8px; background: #e9eef0; color: #3d4a52; line-height: 1.2; }
.game-go .go-far-t { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; text-align: center; }
.game-go .go-far .btn { flex: none; min-height: 46px; padding: 6px 12px; font-size: .9rem; color: var(--ink, #23303a); }
.game-go .go-far .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; }
.game-go .go-far b { font-size: 1.05rem; }
.game-go .go-far span { font-size: .9rem; font-weight: 600; }
.game-go .go-far.on { background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; }
.game-go .go-first { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 4px 0 10px; font-weight: 700; }
@media (orientation: landscape) and (min-width: 640px) {
  .game-go .go-layout.face { grid-template-rows: auto auto auto auto auto 1fr;
    grid-template-areas: "board far" "board score" "board turn" "board status" "board ctrl" "board over"; }
  .game-go .go-layout.face .go-board svg { width: min(calc(100vh - 110px), 700px); width: min(calc(100dvh - 110px), 700px); }
  .game-go .go-far { height: auto; min-height: 66px; overflow: visible; }
}
@media (max-width: 520px) { .game-go .go-far span { font-size: .8rem; } }
@media (max-width: 520px) { .game-go .pscore b small { display: none; } .game-go .pscore { padding: 6px 8px; } .game-go .go-board { margin: 0 -10px; } .game-go .go-board svg { width: min(100%, calc(100vh - 330px)); width: min(100%, calc(100dvh - 330px)); } }
`;

  const NS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  // Talk-about-it questions for Capture Go (the general ones talk about space and ko).
  const CAPTURE_DEBRIEF = [
    'Which stone was in atari first? Did anyone notice in time?',
    'Could the captured stones have run away a move earlier? Where?',
    'Where were you trying to trap stones: corners, sides or the middle?',
    'Did anyone save a group by adding a liberty? How?',
  ];
  TD.register({
    id: ID,
    title: 'Go',
    icon: '⚫',
    kind: 'board',
    players: '2',
    time: '20–40 min',
    blurb: 'Place stones, surround space and capture groups that run out of room.',
    rules: `
    <h3>Goal</h3>
    <p class="goal">Capture Go: be first to capture. Full game: surround the most space.</p>
    <h3>Setup</h3>
    <p>The board starts empty, or with four crossed stones. The first name plays black and goes first.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Look for a group with only one breathing space left.</li>
      <li>Tap an empty point where two lines cross. On a phone, tap it twice.</li>
      <li>If you fill a group's last breathing space, you capture it.</li>
      <li>Pass the iPad across the table.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Capture Go: the first to capture wins. Full game: more points wins.</p>
    ${dia(['.....', '..l..', '.lBl.', '..l..', '.....'], 'This black stone has 4 liberties: the green dots.')}
    <h3>Key words</h3>
    <ul>
      <li><b>Group</b>: stones of one colour that touch along a line.</li>
      <li><b>Liberty</b>: an empty point right next to a group, along a line. It is the group's breathing space.</li>
      <li><b>Capture</b>: a group with no liberties left is taken off the board.</li>
      <li><b>Atari</b>: a group with only one liberty left. It can be captured next move.</li>
    </ul>
    <div class="rd-go-row">
      ${dia(['.....', '..B..', '.BW..', '..B..', '.....'], 'White has one liberty left, the X. It is in atari.', { x: [2, 3] })}
      ${dia(['.....', '..B..', '.B.B.', '..B..', '.....'], 'Black plays on the X. White is captured.', { last: [2, 3] })}
    </div>
    <hr>
    <h3>Two moves you may not make</h3>
    <ul>
      <li>You may not fill your own group's last liberty, unless that move captures.</li>
      <li><b>Ko</b>: one stone just captured one stone. You may not take it straight back. Play somewhere else first. A red square marks that point.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Keep your stones joined. A group cut in two is easier to catch.</li>
      <li>In atari? Can you add a liberty? If not, let the group go.</li>
      <li>Corners are easiest to fence off. Count the stones it takes.</li>
      <li>A group with two separate holes inside, called <b>eyes</b>, can never be captured. Why not?</li>
    </ul>
    <h3>Buttons on the screen</h3>
    <ul>
      <li><b>One-liberty check</b> (an atari check): the app asks if you can see a group with one liberty left. Tap <b>Show me</b> if you are stuck. It gets a red ring. After each stone, its group's liberties show as small dots for a moment. Each player turns their own check on or off.</li>
      <li><b>Pass</b>: skip your turn. Use it when nothing useful is left. In Capture Go it sits at the end of the row: passing never helps there.</li>
      <li><b>New game</b>: ends this game and goes back to the setup.</li>
      <li><b>↶ Take back</b>: takes back the last move.</li>
      <li><b>Face to face</b> (a setup choice): lay the iPad flat between you. The line at the top is turned to face the second player. It has its own <b>↶ Take back</b> (tap it twice) and, in the full game, its own <b>Pass</b> and <b>Done marking</b>.</li>
      <li>Captured stones fly to the capturer's box at the top, where the count of captured stones goes up.</li>
      <li><b>👀 Show me how</b> on the setup screen plays a guided first turn.</li>
    </ul>
    <h3>Setup choices</h3>
    <ul>
      <li><b>Capture Go</b>: the way to learn. You can play first to 1, 3 or 5 stones.</li>
      <li><b>Crossed stones</b> (Capture Go only): the fight starts on the first move.
        ${dia(['.....', '.BW..', '.WB..', '.....', '.....'], 'Crossed stones at the start.')}</li>
      <li><b>Board</b>: 9×9 is quick. 13×13 is bigger.</li>
    </ul>
    <h3>Ending and counting the full game</h3>
    <ul>
      <li>When both players pass in a row, the game stops.</li>
      <li>Tap any <b>dead</b> groups. Dead means stuck in enemy space with no way to live. Then tap <b>Done counting</b>. Face to face, each player taps their own <b>Done marking</b>.</li>
      <li>You score 1 point for each of your stones. You also score 1 for each empty point only your stones surround.</li>
      <li><b>Komi</b>: extra points for white, because black went first. The half point stops ties. With komi 0, a tie can happen.</li>
    </ul>
    ${dia(['bbBWw', 'bbBWw', 'bbBWw', 'bbBWw', 'bbBWw'], 'A whole 5×5 board. Black: 5 stones and 10 points of space, so 15. White: 5 and 5, so 10.', { whole: true })}
    <h3>Head start</h3>
    <p>Put the newer player's name first, so they play black. Then pick one:</p>
    <ul>
      <li><b>White must capture 2 more or 4 more</b> (Capture Go). She wins with 1 capture, Appa needs 3.</li>
      <li><b>Stones already on the board</b>: black starts with 2 to 5 stones on the dots. Then white moves first. In the full game, komi is usually 0 then.</li>
    </ul>
    <p>Make the head start smaller after each win. Make it bigger after two losses in a row.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play Capture Go to 3 stones on 13×13. Does it feel more like the full game?</li>
      <li>Make a rule for the middle dot, like "the first stone there scores 3". Keep score on paper. Is it better?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Go began in China more than 2,500 years ago. China calls it weiqi. Korea calls it baduk. The usual board is 19×19. Smaller boards are for learning and quick games.</p>`,

    skills: ['strategy', 'observation'],
    coach: [
      'Count the liberties of your weakest group. How many are left?',
      'Is any group in atari right now? Whose is it?',
      'If you play there, how many liberties will your new group have?',
      'Can the other player cut your stones apart? Where?',
      'Which corner or side still has the most empty space to claim?',
      'Can this group make two eyes? Where would they go?',
    ],
    debrief: [
      'Which capture changed the game the most?',
      'Was there a group you should have saved, or one you should have let go?',
      'Where did most of the space get surrounded: corners, sides or the middle?',
      'Was there a ko? What happened?',
    ],

    engine,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-' + ID)) document.head.appendChild(h('style', { id: 'css-' + ID }, CSS));
      const timers = [];
      const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

      // options
      const opt = Object.assign({ mode: 'capture', target: 1, N: 9, komi9: 3.5, komi13: 6.5, handicap: 0, atari: true, wExtra: 0, start: 'empty' },
        TD.store.get('go:opts', {}));
      const saveOpt = () => TD.store.set('go:opts', opt);
      if (opt.face == null) opt.face = true;
      // Atari check is set for each player by name. A name not seen yet uses the older shared setting.
      const aids = TD.store.get('go:aids', {}) || {};
      const aidOf = (name) => (name in aids ? !!aids[name] : !!opt.atari);
      const setAid = (name, v) => { aids[name] = v; TD.store.set('go:aids', aids); };
      let guideNext = false; // "Show me how" on the setup screen: start the game with the guided first turn
      // Remove a guide card or a running guide left from an earlier screen.
      const clearGuide = () => {
        if (TD.guideCancel) { TD.guideCancel(); return; }
        document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };

      function segRow(items, cur, onPick) {
        const seg = h('div', { class: 'seg' });
        items.forEach(([v, label]) => seg.appendChild(h('button', {
          class: 'seg-btn' + (v === cur ? ' on' : ''), onclick: () => onPick(v),
        }, label)));
        return seg;
      }
      function buildExtra() {
        const box = h('div', { class: 'go-opts' });
        const liveNames = TD.names();
        // Name the players in the head-start options as the names are typed (the first name plays black).
        setTimeout(() => root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); draw(); })));
        const nm = (i) => liveNames[i] || ['Player 1', 'Player 2'][i];
        const draw = () => {
          TD.clear(box);
          box.appendChild(h('div', { class: 'go-first' }, h('span', null, 'New to Go?'),
            h('button', { class: 'btn ghost', onclick: () => { guideNext = true; const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); } }, '👀 Show me how')));
          box.appendChild(h('h3', null, 'Game'));
          box.appendChild(segRow([['capture', 'Capture Go (learn)'], ['full', 'Full game']], opt.mode, (v) => { opt.mode = v; saveOpt(); draw(); }));
          box.appendChild(h('p', { class: 'small muted' }, opt.mode === 'capture'
            ? 'Capture stones to win. The usual way to learn Go.'
            : 'Surround space. Count it when both players pass.'));
          if (opt.mode === 'capture') {
            box.appendChild(h('h3', null, 'Captures to win'));
            box.appendChild(segRow([[1, '1 stone'], [3, '3 stones'], [5, '5 stones']], opt.target, (v) => { opt.target = v; saveOpt(); draw(); }));
            box.appendChild(h('p', { class: 'small muted' }, opt.target === 1 ? 'The first capture wins. Start here.' : 'Keep capturing until someone has ' + opt.target + ' stones.'));
            box.appendChild(h('h3', null, 'Start'));
            box.appendChild(segRow([['empty', 'Empty board'], ['cross', 'Crossed stones']], opt.start, (v) => { opt.start = v; saveOpt(); draw(); }));
            box.appendChild(h('p', { class: 'small muted' }, opt.start === 'cross'
              ? 'Two black and two white stones start crossed in the middle. Every stone is in danger from the first move.'
              : 'The board starts empty.'));
          }
          box.appendChild(h('h3', null, 'Board'));
          box.appendChild(segRow([[9, '9×9'], [13, '13×13']], opt.N, (v) => { opt.N = v; saveOpt(); draw(); }));
          box.appendChild(h('p', { class: 'small muted' }, opt.N === 9 ? 'Small board: quick games, good for learning.' : 'Bigger board: longer games with more space.'));
          if (opt.mode === 'full') {
            const kk = opt.N === 9 ? 'komi9' : 'komi13';
            box.appendChild(h('h3', null, 'Komi (extra points for white)'));
            box.appendChild(segRow([[0, '0'], [3.5, '3.5'], [6.5, '6.5']], opt[kk], (v) => { opt[kk] = v; saveOpt(); draw(); }));
            box.appendChild(h('p', { class: 'small muted' }, 'White gets these points because black goes first.'));
          }
          box.appendChild(h('h3', { class: 'go-hs' }, 'Head start for ' + nm(0) + ' (black)'));
          box.appendChild(h('p', { class: 'small go-sub' }, 'Stones already on the board'));
          box.appendChild(segRow([[0, 'None'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], opt.handicap, (v) => { opt.handicap = v; saveOpt(); draw(); }));
          if (opt.handicap) box.appendChild(h('p', { class: 'small muted' }, nm(0) + ' starts with stones on the star points, so ' + nm(1) + ' moves first. Put the stronger player second.' + (opt.mode === 'full' ? ' Komi 0 is usual with a head start.' : '')));
          if (opt.mode === 'capture') {
            box.appendChild(h('p', { class: 'small go-sub' }, nm(1) + ' (white) must capture'));
            box.appendChild(segRow([[0, 'The same'], [2, '2 more'], [4, '4 more']], opt.wExtra, (v) => { opt.wExtra = v; saveOpt(); draw(); }));
            box.appendChild(h('p', { class: 'small muted' }, opt.wExtra
              ? nm(0) + ' wins with ' + opt.target + (opt.target > 1 ? ' captures' : ' capture') + ', ' + nm(1) + ' needs ' + (opt.target + opt.wExtra) + '. Put the stronger player second.'
              : 'Both players need the same number of captures.'));
          }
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
        const sv0 = TD.store.get(SAVE, null);
        if (sv0 && sv0.players && sv0.cfg && Array.isArray(sv0.moves)) {
          let st = null;
          try { st = replay(sv0.cfg, sv0.moves); } catch (e) { st = null; }
          if (st && st.phase !== 'over') {
            root.appendChild(h('div', { class: 'card go-resume center' },
              h('h2', null, 'A game is still going'),
              h('p', null, sv0.players[0].name + ' (black) vs ' + sv0.players[1].name + ' (white), ' +
                sv0.cfg.N + '×' + sv0.cfg.N + ', ' + (sv0.cfg.mode === 'capture' ? 'Capture Go' : 'full game') + ', move ' + st.moveNo + '.'),
              h('div', { class: 'row center mt' },
                h('button', { class: 'btn primary big', onclick: () => start(sv0.players, sv0.cfg, sv0.moves, sv0.dead || [], { face: sv0.face, far: sv0.far }) }, 'Continue'),
                h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); newSetup(); } }, 'New game'))));
            return;
          }
        }
        newSetup();
      }
      function newSetup() {
        TD.clear(root);
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra: buildExtra() }, (ps) => {
          const cfg = { N: opt.N, mode: opt.mode, komi: opt.mode === 'full' ? opt[opt.N === 9 ? 'komi9' : 'komi13'] : 0,
            handicap: opt.handicap, target: opt.mode === 'capture' ? opt.target : 1,
            wExtra: opt.mode === 'capture' ? opt.wExtra : 0, start: opt.mode === 'capture' ? opt.start : 'empty' };
          start(ps, cfg, [], [], { face: opt.face, far: ps[1].name });
        });
      }

      // ---------- play ----------
      let G = null; // { players, cfg, moves, dead }
      // seat: { face, far } — face to face, and the name of the player at the top (kept when Play again swaps colours).
      function start(players, cfg, moves, dead, seat) {
        seat = seat || {};
        G = { players, cfg, moves: moves.slice(), dead: dead.slice(), face: !!seat.face, far: seat.far || players[1].name };
        playScreen();
      }
      const persist = () => TD.store.set(SAVE, G);

      function playScreen() {
        TD.clear(root);
        clearGuide();
        window.scrollTo(0, 0); // a long setup screen leaves the page scrolled; start every game at the top
        const { players, cfg } = G;
        const face = G.face, farName = G.far;
        // The start-of-game goal card names this game's goal, not both.
        if (TD.setGoal) TD.setGoal(cfg.mode === 'capture'
          ? 'Capture Go: be the first to capture' + (cfg.target > 1 ? ' ' + cfg.target + ' stones' : ' a stone') + '. Surround a stone on every side to take it.'
          : 'Surround the most space. Empty points you fence in, plus stones you capture, count for you.');
        const N = cfg.N, SP = 100, M = 62, W = (N - 1) * SP + 2 * M;
        const pOf = (color) => players[color - 1];
        const xy = (p) => [M + (p % N) * SP, M + ((p / N) | 0) * SP];
        let st = replay(cfg, G.moves);
        let pending = -1, msg = '', msgWarn = false, asking = false, prevBoard = null, celebrated = false, reveal = false;

        const bar = TD.scorebar(players);
        Array.from(bar.children).forEach((c, i) => {
          c.querySelector('span').prepend(h('i', { class: 'go-st ' + (i === 0 ? 'b' : 'w') }));
        });
        const banner = TD.turnBanner();
        const status = h('div', { class: 'go-status' });
        const ctrl = h('div', { class: 'go-ctrl' });
        const over = h('div', { class: 'game-over hidden' });
        const farEl = face ? h('div', { class: 'go-far' }) : null;
        const FX = TD.fx;
        let farArmed = false, farT = 0; // the far player's own Take back: tap twice
        // Face to face, counting ends when both players have tapped Done marking (names). Any change clears it.
        let agreed = new Set();
        const nearName = () => (players.find((x) => x.name !== farName) || players[0]).name;
        let gen = 0; // goes up on every move and take back, so an ending still playing out can tell it is stale
        let shownCaps = null; // the capture counts on screen, so a new capture can count up when its stones arrive
        const atariOn = () => aidOf(pOf(st.turn).name); // the Atari check of the player to move

        const svg = sv('svg', { viewBox: `0 0 ${W} ${W}`, role: 'img', 'aria-label': 'Go board' });
        const defs = sv('defs', {});
        defs.innerHTML = `
          <radialGradient id="go-gb" cx="35%" cy="32%" r="70%"><stop offset="0" stop-color="#6b6b6b"/><stop offset=".55" stop-color="#1a1a1a"/><stop offset="1" stop-color="#000"/></radialGradient>
          <linearGradient id="go-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8c27a"/><stop offset=".5" stop-color="#dcb066"/><stop offset="1" stop-color="#cf9f55"/></linearGradient>
          <pattern id="go-grain" width="${W}" height="90" patternUnits="userSpaceOnUse">
            <path d="M0 20 C ${W * .25} 6, ${W * .5} 34, ${W} 18" fill="none" stroke="#a8742f" stroke-opacity=".16" stroke-width="5"/>
            <path d="M0 52 C ${W * .3} 64, ${W * .6} 40, ${W} 56" fill="none" stroke="#a8742f" stroke-opacity=".11" stroke-width="9"/>
            <path d="M0 76 C ${W * .2} 70, ${W * .7} 86, ${W} 74" fill="none" stroke="#fff3d6" stroke-opacity=".18" stroke-width="4"/>
          </pattern>
          <radialGradient id="go-gw" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e9e9e4"/><stop offset="1" stop-color="#bdbdb5"/></radialGradient>`;
        svg.appendChild(defs);
        svg.appendChild(sv('rect', { x: 0, y: 0, width: W, height: W, rx: 24, fill: 'url(#go-wood)' }));
        svg.appendChild(sv('rect', { x: 0, y: 0, width: W, height: W, rx: 24, fill: 'url(#go-grain)' }));
        svg.appendChild(sv('rect', { x: 6, y: 6, width: W - 12, height: W - 12, rx: 20, fill: 'none', stroke: 'rgba(255,240,200,.35)', 'stroke-width': 4 }));
        for (let i = 0; i < N; i++) {
          const a = M + i * SP, edge = i === 0 || i === N - 1;
          svg.appendChild(sv('line', { x1: M, y1: a, x2: M + (N - 1) * SP, y2: a, stroke: '#4a3410', 'stroke-width': edge ? 5 : 3 }));
          svg.appendChild(sv('line', { x1: a, y1: M, x2: a, y2: M + (N - 1) * SP, stroke: '#4a3410', 'stroke-width': edge ? 5 : 3 }));
        }
        starPoints(N).forEach(([r, c]) => svg.appendChild(sv('circle', { cx: M + c * SP, cy: M + r * SP, r: 11, fill: '#4a3410' })));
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
          let e = svg.querySelector('.go-spot');
          if (e && e.dataset.k === key) return e;
          if (e) e.remove();
          const p = getP();
          if (p == null || p < 0) return null;
          const [x, y] = xy(p);
          e = sv('rect', { class: 'go-spot', 'data-k': key, x: x - SP / 2, y: y - SP / 2, width: SP, height: SP, fill: 'transparent' });
          svg.appendChild(e);
          return e;
        };
        // The allowed point nearest the middle: a natural first stone.
        const nearMiddle = () => {
          const c = (N - 1) / 2;
          const pts = legalPoints(st).map((p) => [Math.abs((p % N) - c) + Math.abs(((p / N) | 0) - c) + ((p % N) < c ? 0.1 : 0), p]).sort((a, b) => a[0] - b[0]);
          return pts.length ? pts[0][1] : -1;
        };
        function runGuide() {
          if (st.phase !== 'play' || G.moves.length) return;
          const a = pOf(st.turn), b = pOf(other(st.turn));
          const two = svg.getBoundingClientRect().width / N < 40; // small screens place a stone with two taps
          const again = (key) => (two ? [{ target: () => spot(key, nearMiddle), text: 'The see-through stone shows where it goes. Tap the same point again to place it.' }] : []);
          TD.guide([
            { target: () => spot('a', nearMiddle), text: a.name + ' plays ' + CNAME[st.turn] + ' and goes first. Tap the glowing point. Stones go where the lines cross.' },
            ...again('a'),
            { target: () => status, next: true, text: 'The empty points next to a stone, along the lines, are its liberties. A group with no liberties left is captured.' },
            { target: () => spot('b', nearMiddle), text: 'Now ' + b.name + ' plays ' + CNAME[other(st.turn)] + '. Tap the glowing point.' },
            ...again('b'),
            { text: 'Your go. ' + (cfg.mode === 'capture'
              ? (st.targetW !== st.target ? pOf(BLACK).name + ' wins with ' + plural(st.target, 'capture') + ', ' + pOf(WHITE).name + ' needs ' + st.targetW + '.'
                : st.target > 1 ? 'The first to capture ' + st.target + ' stones wins.' : 'The first capture wins.')
              : 'Surround more space than the other player. When you both pass, count.') },
          ], { id: ID }).then(() => svg.querySelectorAll('.go-spot').forEach((n) => n.remove()));
        }
        // The first move answers the "guided turn?" card: they chose to play.
        const dropOffer = () => { const c = document.querySelector('.td-guide-offer'); if (c) { c.remove(); TD.store.set('guide:' + ID, true); } };

        function setMsg(t, warn) { msg = t; msgWarn = !!warn; }

        // Not allowed: the reason line, a soft "nope" and a small shake on the point (a see-through stone shows where).
        function refuse(p, text) {
          pending = -1; TD.sound('nope'); setMsg(text, true); render();
          let el = layer.querySelector('[data-p="' + p + '"]'), temp = null;
          if (!el) { temp = el = stone(p, st.turn, '', { opacity: 0.5 }); el.firstChild.setAttribute('opacity', 0); }
          FX.shake(el, { px: 6 }).then(() => { if (temp) temp.remove(); });
        }
        function tap(p, cellPx) {
          if (asking) return;
          FX.skip(); // a quick tap finishes the last move's effects first; the board is already up to date
          if (st.phase === 'mark') { toggleDead(p); return; }
          if (st.phase !== 'play') return;
          if (st.b[p] !== EMPTY) { refuse(p, 'That point already has a stone. Tap an empty point.'); return; }
          // On small screens, the first tap shows a see-through stone; the second tap places it.
          if (cellPx < 40 && pending !== p) {
            const r = play(st, p);
            if (!r.ok) { refuse(p, whyText(r.why)); return; }
            pending = p; setMsg('Tap the same point again to place your stone.'); TD.beep('tick'); render(); return;
          }
          pending = -1;
          const r = play(st, p);
          if (!r.ok) { refuse(p, whyText(r.why)); return; }
          prevBoard = st.b;
          gen++; farArmed = false;
          st = r.st; G.moves.push(p); G.dead = []; reveal = false; dropOffer();
          setMsg(r.st.lastCaptured.length ? pOf(other(st.turn)).name + ' captured ' + plural(r.st.lastCaptured.length, 'stone') + '. ' + pOf(st.turn).name + ', tap a point.' : '');
          persist(); render();
        }
        function whyText(why) {
          if (why === 'ko') return 'Ko: you cannot take back straight away. Tap a point somewhere else.';
          if (why === 'suicide') return 'Your stone would have no liberties there. Tap another point.';
          return '';
        }
        const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

        function doPass() {
          if (st.phase !== 'play' || asking) return;
          pending = -1; prevBoard = null;
          const who = pOf(st.turn);
          FX.skip(); gen++; farArmed = false;
          st = pass(st); G.moves.push('pass'); G.dead = []; reveal = false; agreed = new Set();
          TD.beep('tick');
          if (st.phase === 'play') setMsg(who.name + ' passed. ' + pOf(st.turn).name + ', tap a point. If you pass too, the game ends.');
          else if (st.phase === 'mark') setMsg('');
          else setMsg('');
          persist(); render();
        }

        function toggleDead(p) {
          if (st.b[p] === EMPTY) return;
          const g = groupAt(st.b, N, p);
          const dead = new Set(G.dead);
          const isDead = dead.has(p);
          g.stones.forEach((s) => (isDead ? dead.delete(s) : dead.add(s)));
          G.dead = [...dead]; agreed = new Set();
          TD.beep('tick'); persist(); render();
        }

        function undo() {
          if (!G.moves.length) return;
          FX.skip(); gen++; farArmed = false;
          G.moves.pop(); G.dead = []; pending = -1; prevBoard = null; reveal = false; agreed = new Set();
          st = replay(cfg, G.moves);
          setMsg('Move taken back.');
          persist(); render();
        }
        function ask(text, yes, onYes) {
          asking = true;
          TD.clear(ctrl);
          ctrl.appendChild(h('div', { class: 'ask' }, text));
          ctrl.appendChild(h('button', { class: 'btn primary', onclick: () => { asking = false; onYes(); } }, yes));
          ctrl.appendChild(h('button', { class: 'btn ghost', onclick: () => { asking = false; render(); } }, 'No'));
        }

        // Face to face: one player says the marking is right. When both have, the game is counted.
        function agree(name) {
          if (st.phase !== 'mark') return;
          if (agreed.has(name)) agreed.delete(name); else agreed.add(name);
          TD.beep('tick');
          if (players.every((x) => agreed.has(x.name))) { agreed = new Set(); finish(); return; }
          render();
        }
        function finish() {
          const sc = score(st, G.dead, cfg.komi);
          st = Object.assign({}, st, { phase: 'over', winner: sc.winner });
          TD.store.del(SAVE);
          render();
        }

        function resultText() {
          if (cfg.mode === 'capture') {
            if (!st.winner) return { title: 'A draw', sub: 'Both players passed and nobody captured a stone.' };
            const w = pOf(st.winner);
            const need = st.winner === BLACK ? st.target : st.targetW;
            const n = st.lastCaptured.length, lost = CNAME[other(st.winner)];
            const last = n ? ' (' + (n > 1 ? 'red rings' : 'red ring') + ')' : '';
            return { title: w.name + ' wins!', sub: w.name + ' (' + CNAME[st.winner] + ') ' + (need > 1 ? 'captured ' + st.caps[st.winner] + ' stones first' : 'made the first capture') + last + '.', p: w };
          }
          const sc = score(st, G.dead, cfg.komi);
          const line = 'Black ' + sc.black + ', white ' + (sc.white - cfg.komi) + (cfg.komi ? ' + ' + cfg.komi + ' komi = ' + sc.white : '') + '.';
          if (!sc.winner) return { title: 'A tie', sub: line };
          const w = pOf(sc.winner);
          const by = Math.abs(sc.black - sc.white);
          return { title: w.name + ' wins!', sub: w.name + ' (' + CNAME[sc.winner] + ') wins by ' + by + '. ' + line, p: w };
        }

        function render() {
          // scores: stones captured
          bar.update([st.caps[1], st.caps[2]], st.phase === 'play' ? st.turn - 1 : -1);
          // Each count sits in its own span, so a capture can count up when its stones land in the pot.
          const pots = Array.from(bar.querySelectorAll('b'));
          pots.forEach((b, i) => { b.textContent = ''; b.append(h('small', null, 'captured'), h('span', { class: 'go-n' }, String(shownCaps && prevBoard ? shownCaps[i] : st.caps[i + 1]))); });
          const fromCaps = shownCaps; shownCaps = [st.caps[1], st.caps[2]];
          const moved = !!prevBoard; // a stone was just placed (drawBoard clears prevBoard)
          // banner
          if (st.phase === 'play') {
            const p = pOf(st.turn);
            banner.set(p, p.name + "'s turn");
            banner.prepend(h('i', { class: 'go-st ' + (st.turn === BLACK ? 'b' : 'w') }));
          } else if (st.phase === 'mark') {
            banner.set(null, 'Counting');
            banner.style.setProperty('--pc', '#1f4e5f');
          } else {
            const r = resultText();
            banner.set(r.p || null, r.title);
          }
          const fly = drawBoard();
          drawStatus();
          drawCtrl();
          // The new stone settles; captured stones fly to the capturer's pot and its count goes up as they land.
          let effects = Promise.resolve();
          if (moved && st.last >= 0) {
            const newSt = layer.querySelector('[data-p="' + st.last + '"]');
            if (fly.length) {
              const who = st.b[st.last] - 1, pot = pots[who];
              FX.land(newSt);
              effects = Promise.all(fly.map((el, i) => FX.capture(el, pot, { remove: true, sound: i ? null : 'capture' })))
                .then(() => FX.count(pot.querySelector('.go-n'), fromCaps ? fromCaps[who] : st.caps[who + 1], st.caps[who + 1]))
                .catch(() => {});
            } else FX.land(newSt, { sound: 'place' });
            // With the one-liberty check on, the new stone's group shows its liberties as small dots for a moment:
            // the guide's lesson ("empty points next to a stone are its liberties"), seen again in play.
            const mover = st.b[st.last];
            if (mover && st.phase === 'play' && aidOf(pOf(mover).name)) {
              const dots = [...groupAt(st.b, N, st.last).libs].map((q) => { const [x, y] = xy(q);
                return layer.appendChild(sv('circle', { class: 'go-lib', cx: x, cy: y, r: 13, fill: '#2a9d8f', stroke: '#fff', 'stroke-width': 3, 'pointer-events': 'none' })); });
              setTimeout(() => dots.forEach((d) => d.remove()), 1100);
            }
          }
          if (st.phase === 'over' && !celebrated) {
            celebrated = true;
            const r = resultText(), g0 = gen;
            // Capture Go: after the stones land in the pot, the rings where they stood light up in the winner's
            // colour; then the card, at least 0.9 s after the move.
            const rings = Array.from(layer.querySelectorAll('.go-lostring'));
            const lit = effects.then(() => (rings.length && r.p ? Promise.all([FX.glowLine(rings, r.p.color, { sound: 'chime', gap: 0.01 }), FX.burst(rings[0], r.p.color)]) : null)).catch(() => {});
            Promise.all([lit, new Promise((ok) => setTimeout(ok, FX.still() || !moved ? 0 : 900))]).then(() => {
              if (g0 === gen && svg.isConnected) TD.gameOver({ title: r.title, sub: r.sub, color: r.p ? r.p.color : '#1f4e5f', winner: r.p || null, players,
                questions: cfg.mode === 'capture' ? TD.shuffle(CAPTURE_DEBRIEF).slice(0, 2) : undefined });
            });
            TD.clear(over);
            over.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn primary big', onclick: () => start(cfg.handicap || cfg.wExtra ? players : players.slice(1).concat(players[0]), cfg, [], [], { face, far: farName }) }, 'Play again'),
              h('button', { class: 'btn ghost', onclick: newSetup }, 'Change players')));
            over.classList.remove('hidden');
          }
        }

        function stone(p, color, cls, extra) {
          const [x, y] = xy(p);
          const g = sv('g', { class: cls || '', 'data-td-shape': 'circle' });
          g.appendChild(sv('circle', { cx: x + 3, cy: y + 5, r: 46, fill: 'rgba(0,0,0,.22)' }));
          g.appendChild(sv('circle', Object.assign({ cx: x, cy: y, r: 46, fill: color === BLACK ? 'url(#go-gb)' : 'url(#go-gw)',
            stroke: color === BLACK ? '#000' : '#8d8d86', 'stroke-width': 2 }, extra || {})));
          layer.appendChild(g);
          return g;
        }

        function drawBoard() {
          TD.clear(layer);
          const markMode = st.phase === 'mark' || (st.phase === 'over' && cfg.mode === 'full');
          const dead = new Set(markMode ? G.dead : []);
          const sc = markMode ? score(st, G.dead, cfg.komi) : null;
          // Stones that were just captured are drawn once more, to fly to the pot (returned to render).
          const fly = [];
          for (let p = 0; p < N * N; p++) {
            const c = st.b[p];
            if (!c) continue;
            const g = stone(p, c, '', dead.has(p) ? { opacity: 0.38 } : null);
            g.setAttribute('data-p', p);
            if (dead.has(p)) {
              const [x, y] = xy(p);
              g.appendChild(sv('path', { d: `M${x - 22} ${y - 22} L${x + 22} ${y + 22} M${x + 22} ${y - 22} L${x - 22} ${y + 22}`,
                stroke: '#c0392b', 'stroke-width': 9, 'stroke-linecap': 'round' }));
            }
          }
          // Capture Go is over: show the stones whose capture won it, as faint stones with red rings.
          if (st.phase === 'over' && cfg.mode === 'capture' && st.winner && st.lastCaptured.length) {
            st.lastCaptured.forEach((p) => {
              stone(p, other(st.winner), '', { opacity: 0.35 }).firstChild.setAttribute('opacity', 0);
              const [x, y] = xy(p);
              layer.appendChild(sv('circle', { class: 'go-lostring', cx: x, cy: y, r: 46, fill: 'none', stroke: '#e0312b', 'stroke-width': 8, 'stroke-dasharray': '18 9' }));
            });
          }
          if (prevBoard && st.lastCaptured.length) st.lastCaptured.forEach((p) => fly.push(stone(p, prevBoard[p], '')));
          prevBoard = null;
          if (sc) {
            for (let p = 0; p < N * N; p++) {
              if ((st.b[p] === EMPTY || dead.has(p)) && sc.owner[p]) {
                const [x, y] = xy(p);
                layer.appendChild(sv('rect', { x: x - 16, y: y - 16, width: 32, height: 32, rx: 4,
                  fill: sc.owner[p] === BLACK ? '#111' : '#fff', stroke: sc.owner[p] === BLACK ? '#000' : '#777', 'stroke-width': 2, 'pointer-events': 'none' }));
              }
            }
          }
          // last move marker
          if (st.last >= 0 && st.b[st.last]) {
            const [x, y] = xy(st.last);
            layer.appendChild(sv('circle', { cx: x, cy: y, r: 16, fill: 'none', stroke: st.b[st.last] === BLACK ? '#fff' : '#111', 'stroke-width': 6 }));
          }
          // Atari rings only after "Show me": the player looks first.
          if (st.phase === 'play' && atariOn() && reveal) {
            allGroups(st.b, N).forEach((g) => {
              if (g.libs.size !== 1) return;
              g.stones.forEach((p) => {
                const [x, y] = xy(p);
                layer.appendChild(sv('circle', { cx: x, cy: y, r: 44, fill: 'none', stroke: '#e0312b', 'stroke-width': 8, 'stroke-dasharray': '18 9' }));
              });
            });
          }
          // The ko point is a rule, not a hint, so it is always marked.
          if (st.phase === 'play' && st.ko >= 0) {
            const [x, y] = xy(st.ko);
            layer.appendChild(sv('rect', { x: x - 20, y: y - 20, width: 40, height: 40, fill: 'none', stroke: '#e0312b', 'stroke-width': 6 }));
          }
          if (pending >= 0 && st.phase === 'play') {
            const g = stone(pending, st.turn, '', { opacity: 0.55 });
            g.firstChild.setAttribute('opacity', 0);
          }
          return fly;
        }

        function drawStatus() {
          let t = msg, warn = msgWarn;
          if (st.phase === 'play' && !t) {
            const me = st.turn;
            const groups = allGroups(st.b, N).filter((g) => g.libs.size === 1);
            const mineA = groups.some((g) => g.color === me), theirsA = groups.some((g) => g.color !== me);
            const atari = atariOn();
            if (atari && (mineA || theirsA) && !reveal) {
              // Question first; Show me rings the groups.
              t = mineA && theirsA ? 'Some groups have one liberty left. Can you find them? Capture, or save yours?'
                : mineA ? 'Careful: one of your groups has only one liberty left. Can you find it?'
                : 'A ' + CNAME[other(me)] + ' group has only one liberty left. Can you find it?';
              warn = mineA;
            } else if (atari && mineA && theirsA) { t = 'Red rings: both sides have a group in atari. Capture, or save your own?'; warn = true; }
            else if (atari && mineA) { t = 'Red ring: your group has one liberty left. Save it or let it go.'; warn = true; }
            else if (atari && theirsA) t = 'Red ring: that ' + CNAME[other(me)] + ' group has one liberty left.';
            else if (st.ko >= 0) t = 'Ko: you may not play on the red square now. ' + pOf(me).name + ', tap another point.';
            else if (st.lastPass) t = pOf(st.lastPass).name + ' passed. ' + pOf(me).name + ', tap a point or Pass.';
            else if (st.moveNo === 0) t = (cfg.mode === 'capture'
              ? (st.targetW !== st.target ? 'Capture Go: ' + pOf(BLACK).name + ' wins with ' + st.target + (st.target > 1 ? ' captures' : ' capture') + ', ' + pOf(WHITE).name + ' needs ' + st.targetW + '. '
                : st.target > 1 ? 'Capture Go: the first to capture ' + st.target + ' stones wins. ' : 'Capture Go: the first capture wins. ')
              : '') + pOf(me).name + ', tap a point to start.';
            else t = pOf(me).name + ', tap an empty point.';
          }
          if (st.phase === 'mark') {
            const sc = score(st, G.dead, cfg.komi);
            const waitFor = players.filter((x) => !agreed.has(x.name)).map((x) => x.name);
            t = face
              ? 'Both passed. Tap any dead groups. Then each player taps Done marking' + (agreed.size ? ' (waiting for ' + waitFor.join(' and ') + ')' : '') + '. Black ' + sc.black + ', white ' + sc.white + (cfg.komi ? ' (with ' + cfg.komi + ' komi)' : '') + '.'
              : 'Both passed. Tap any dead groups, then tap Done counting. Black ' + sc.black + ', white ' + sc.white + (cfg.komi ? ' (with ' + cfg.komi + ' komi)' : '') + '.';
            warn = false;
          }
          if (st.phase === 'over') { t = resultText().sub; warn = false; }
          status.textContent = t;
          status.classList.toggle('warn', warn);
          msg = ''; // messages show once
          if (farEl) { // the same words, turned to face the player at the top; their colour when it is their turn
            const tp = st.phase === 'play' ? pOf(st.turn) : st.phase === 'over' ? resultText().p : null;
            TD.clear(farEl);
            farEl.append(h('div', { class: 'go-far-t', 'aria-hidden': 'true' }, h('b', null, banner.textContent), h('span', null, t)));
            // The far player's own Pass (full game, their turn) and Done marking (counting), facing them.
            if (st.phase === 'play' && cfg.mode === 'full' && pOf(st.turn).name === farName && !asking)
              farEl.append(h('button', { class: 'btn ghost', onclick: doPass }, 'Pass'));
            if (st.phase === 'mark') farEl.append(h('button', { class: 'btn ' + (agreed.has(farName) ? 'ghost on' : 'primary'), onclick: () => agree(farName) },
              agreed.has(farName) ? '✓ Done marking' : 'Done marking'));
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
        }

        function drawCtrl() {
          if (asking) return;
          TD.clear(ctrl);
          const btn = (label, cls, fn) => ctrl.appendChild(h('button', { class: 'btn ' + cls, onclick: fn }, label));
          if (st.phase === 'play') {
            const atari = atariOn(), nm = pOf(st.turn).name;
            const anyAtari = atari && !reveal && allGroups(st.b, N).some((g) => g.libs.size === 1);
            if (anyAtari) btn('Show me', 'sun', () => { reveal = true; TD.beep('tick'); render(); });
            // Full game: Pass is a real choice, so it sits up front (face to face, only on the near player's turn; the
            // far player has their own). Capture Go: passing never helps, so it is a quiet button at the end.
            const nearTurn = !face || pOf(st.turn).name === nearName();
            if (cfg.mode === 'full' && nearTurn) btn('Pass', anyAtari ? 'ghost' : 'sun', doPass);
            btn('↶ Take back', 'ghost', () => {
              if (G.moves.length) ask('Take back the last move?', 'Yes, take it back', undo);
              else { setMsg('Nothing to take back yet. ' + nm + ', tap a point.'); render(); }
            });
            btn((atari ? '✓ ' : '') + 'One-liberty check for ' + nm, atari ? 'ghost on' : 'ghost', () => { setAid(nm, !atari); render(); });
            if (cfg.mode === 'capture') btn('Pass', 'ghost', doPass);
            btn('New game', 'ghost', () => ask('End this game and set up a new one?', 'Yes, new game', () => { TD.store.del(SAVE); newSetup(); }));
          } else if (st.phase === 'mark' && face) {
            const me = nearName(), ok = agreed.has(me);
            btn(ok ? '✓ Done marking' : 'Done marking', ok ? 'ghost on' : 'primary', () => agree(me));
          }
          if (st.phase === 'mark' && !face) btn('Done counting', 'primary', () => ask('Is everyone happy with the dead stones?', 'Yes, finish', finish));
          if (st.phase === 'mark') {
            btn('Keep playing', 'ghost', () => { st = resume(st); G.moves.push('resume'); G.dead = []; agreed = new Set(); setMsg('Play goes on. ' + pOf(st.turn).name + ', tap a point.'); persist(); render(); });
            btn('↶ Take back the pass', 'ghost', () => ask('Take back the last pass?', 'Yes, take it back', undo));
          }
          if (st.phase !== 'over') over.classList.add('hidden');
        }

        const side = [farEl, bar, banner, h('div', { class: 'go-board' }, svg), status, ctrl];
        side.push(over);
        root.appendChild(h('div', { class: 'go-layout' + (face ? ' face' : '') }, side));
        if (st.phase === 'over') { TD.store.del(SAVE); celebrated = true; }
        persist();
        render();
        if (st.phase === 'play' && !G.moves.length) {
          if (guideNext) { guideNext = false; setTimeout(() => { if (svg.isConnected) runGuide(); }, 300); }
          else TD.offerGuide(ID, runGuide);
        }
      }

      setupScreen();
      return () => { timers.forEach(clearTimeout); clearGuide(); };
    },
  });
})();
