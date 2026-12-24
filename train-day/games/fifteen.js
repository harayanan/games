// games/fifteen.js — Fifteen (a number-picking game that hides a magic square). 2 players, or 1 against the iPad.
// Medium: tiles 1–9, win with three of your numbers that add up to 15 (same as tic-tac-toe on the Lo Shu square).
// Advanced: tiles 1–16, win with four of your numbers that add up to 34. There are 86 such sets but only 10 lines
// in a 4×4 magic square, so Advanced is NOT the same as 4×4 tic-tac-toe; the Secret screen says so.
(function () {
  'use strict';

  const LEVELS = {
    medium: { n: 9, k: 3, t: 15, label: 'Medium', desc: 'Numbers 1 to 9. Make 15 with three of your numbers.' },
    advanced: { n: 16, k: 4, t: 34, label: 'Advanced', desc: 'Numbers 1 to 16. Make 34 with four of your numbers.' },
  };
  const SQUARES = {
    medium: [[2, 7, 6], [9, 5, 1], [4, 3, 8]], // Lo Shu
    advanced: [[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]], // Dürer, 1514
  };

  // All k-subsets of 1..n that add to t, as bitmasks (bit v-1 for number v).
  const SETS = {};
  function buildSets(key) {
    const { n, k, t } = LEVELS[key];
    const out = [];
    const rec = (start, left, sum, mask) => {
      if (left === 0) { if (sum === t) out.push(mask); return; }
      for (let v = start; v <= n; v++) { if (sum + v > t) break; rec(v + 1, left - 1, sum + v, mask | (1 << (v - 1))); }
    };
    rec(1, k, 0, 0);
    return out;
  }
  Object.keys(LEVELS).forEach((k) => { SETS[k] = buildSets(k); });
  const bitsOf = (mask, n) => { const a = []; for (let v = 1; v <= n; v++) if (mask & (1 << (v - 1))) a.push(v); return a; };
  const winSetOf = (key, mask) => SETS[key].find((s) => (s & mask) === s) || 0;

  // Lines of a magic square as masks (rows, columns, two diagonals).
  function squareLines(key) {
    const sq = SQUARES[key], m = sq.length, lines = [];
    const mk = (cells) => ({ cells, mask: cells.reduce((a, [r, c]) => a | (1 << (sq[r][c] - 1)), 0) });
    for (let i = 0; i < m; i++) {
      lines.push(mk(sq.map((_, j) => [i, j])));
      lines.push(mk(sq.map((_, j) => [j, i])));
    }
    lines.push(mk(sq.map((_, j) => [j, j])));
    lines.push(mk(sq.map((_, j) => [j, m - 1 - j])));
    return lines;
  }

  // ---------- iPad player ----------
  // Medium: full minimax (perfect play). Value is from the point of view of the player to move.
  const memo = new Map();
  function solve(me, them) {
    const key = me * 512 + them;
    if (memo.has(key)) return memo.get(key);
    const all = me | them;
    let free = 0; for (let v = 0; v < 9; v++) if (!(all & (1 << v))) free++;
    let val;
    if (winSetOf('medium', them)) val = -(1 + free); // lost; losing later is less bad
    else if (free === 0) val = 0;
    else {
      val = -Infinity;
      for (let v = 0; v < 9; v++) if (!(all & (1 << v))) val = Math.max(val, -solve(them, me | (1 << v)));
    }
    memo.set(key, val);
    return val;
  }
  function aiMedium(me, them) {
    let best = -Infinity, moves = [];
    for (let v = 0; v < 9; v++) {
      if ((me | them) & (1 << v)) continue;
      const s = -solve(them, me | (1 << v));
      if (s > best) { best = s; moves = [v + 1]; } else if (s === best) moves.push(v + 1);
    }
    return TD.pick(moves);
  }
  // Advanced: win if you can, block if you must, otherwise build where sets are still open.
  function aiAdvanced(me, them) {
    const sets = SETS.advanced, n = 16;
    const free = []; for (let v = 1; v <= n; v++) if (!((me | them) & (1 << (v - 1)))) free.push(v);
    const pc = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
    const win = free.filter((v) => winSetOf('advanced', me | (1 << (v - 1))));
    if (win.length) return TD.pick(win);
    const block = free.filter((v) => winSetOf('advanced', them | (1 << (v - 1))));
    if (block.length) return TD.pick(block);
    let best = -1, moves = [];
    for (const v of free) {
      const b = 1 << (v - 1);
      let score = 0;
      for (const s of sets) {
        if (!(s & b)) continue;
        if (!(s & them)) score += 1 + pc(s & me) * pc(s & me) * 3;
        if (!(s & me)) score += pc(s & them) * pc(s & them) * 2;
      }
      score += Math.random() * 2;
      if (score > best) { best = score; moves = [v]; }
    }
    return moves[0];
  }

  // The iPad's level. Expert plays the best move it can find (perfect at Medium). Beginner always takes a win in
  // one move; otherwise it plays the best move two times in three and any free number the third time.
  function aiPick(key, lvl, me, them) {
    const n = LEVELS[key].n, free = [];
    for (let v = 1; v <= n; v++) if (!((me | them) & (1 << (v - 1)))) free.push(v);
    const win = free.filter((v) => winSetOf(key, me | (1 << (v - 1))));
    if (win.length) return TD.pick(win);
    const best = key === 'medium' ? aiMedium(me, them) : aiAdvanced(me, them);
    if (lvl === 'expert' || Math.random() < 2 / 3) return best;
    return TD.pick(free);
  }

  const CSS = `
.game-fifteen .ff-play { display: flex; flex-direction: column; align-items: stretch; gap: 10px; }
.game-fifteen .turn { margin-bottom: 0; }
.game-fifteen .ff-trays { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.game-fifteen .ff-tray { --pc:#888; border: 3px solid var(--pc); border-radius: 14px; background: var(--paper); padding: 6px 8px; min-height: 64px; opacity: .8; transition: opacity .2s, box-shadow .2s; }
.game-fifteen .ff-tray.on { opacity: 1; box-shadow: 0 3px 0 var(--pc); background: #fff; background: color-mix(in srgb, var(--pc) 10%, white); }
.game-fifteen .ff-tray-h { font-weight: 800; display: flex; justify-content: space-between; gap: 6px; white-space: nowrap; overflow: hidden; }
.game-fifteen .ff-tray-h span { overflow: hidden; text-overflow: ellipsis; }
.game-fifteen .ff-tray-tiles { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; min-height: 30px; }
.game-fifteen .ff-mini { --pc:#888; min-width: 30px; height: 30px; padding: 0 4px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; color: #fff; background: var(--pc); box-shadow: inset 0 -3px 0 rgba(0,0,0,.2); }
.game-fifteen .ff-mini.win { background: #ffd23f; color: #3b2a00; box-shadow: 0 0 0 2px var(--pc), inset 0 -3px 0 rgba(0,0,0,.15); }
.game-fifteen .ff-goal { display: flex; align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap; font-weight: 700; color: var(--muted); font-size: .95rem; }
.game-fifteen .ff-goal b { color: var(--ink); font-size: 1.15rem; }
@media (min-width: 521px) {
  .game-fifteen .ff-tray-tiles { gap: 6px; min-height: 42px; }
  .game-fifteen .ff-mini { min-width: 42px; height: 42px; border-radius: 10px; font-size: 1.3rem; }
  .game-fifteen .ff-tray { min-height: 82px; }
}
.game-fifteen .ff-status { text-align: center; font-weight: 700; min-height: 1.5em; color: var(--ink); }
/* Face to face: each player's tray, status and buttons sit on their own edge; the far one is turned to face them. */
.game-fifteen .ff-panel { --pc:#888; display: flex; flex-direction: column; gap: 6px; height: 214px; overflow: hidden; }
@media (min-height: 1000px) { .game-fifteen .ff-panel { height: 240px; } }
.game-fifteen .ff-panel.far { transform: rotate(180deg); }
.game-fifteen .ff-play.face { min-height: calc(100dvh - 124px); }
.game-fifteen .ff-play.face > .ff-panel:not(.far) { margin-top: auto; }
.game-fifteen .ff-panel .ff-tray { flex: none; }
.game-fifteen .ff-pslot { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.game-fifteen .ff-panel .ff-controls { min-height: 0; }
.game-fifteen .ff-panel .ff-hint { padding: 6px 10px; font-size: .95rem; }
.game-fifteen .ff-wait { text-align: center; color: #5b6770; font-weight: 700; }
.game-fifteen .u69 { text-decoration: underline; text-underline-offset: .12em; text-decoration-thickness: .08em; }
@media (max-width: 520px) { .game-fifteen .ff-panel { height: 246px; } .game-fifteen .ff-panel .ff-controls { gap: 6px; } .game-fifteen .ff-panel .ff-controls .btn { padding: 6px 10px; min-height: 44px; font-size: .9rem; } .game-fifteen .ff-play.face .ff-goal .lvl { display: none; } }
.game-fifteen .ff-rack { align-self: center; padding: 14px; border-radius: 22px;
  background: repeating-linear-gradient(97deg, rgba(255,255,255,.06) 0 3px, rgba(0,0,0,.05) 3px 8px, rgba(255,255,255,0) 8px 13px), linear-gradient(160deg, #c98b4f, #94592a);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.3), inset 0 -5px 0 rgba(0,0,0,.22), 0 10px 22px rgba(60,35,10,.3); }
.game-fifteen .ff-grid { display: flex; flex-wrap: wrap; gap: var(--gap, 10px); justify-content: center; margin: 0 auto; }
.game-fifteen .ff-tile { --pc: #888; position: relative; width: var(--ts); height: var(--ts); border: 0; border-radius: 14px; font-weight: 900; font-size: calc(var(--ts) * .46); color: #4a2c10;
  background: linear-gradient(160deg, #fff7e6, #f0d3a2); box-shadow: inset 0 -5px 0 rgba(140,85,30,.35), 0 4px 6px rgba(50,28,8,.35); transition: transform .15s; }
.game-fifteen .ff-tile:active { transform: translateY(2px); }
.game-fifteen .ff-tile.own { color: #fff; background: var(--pc); background: linear-gradient(160deg, color-mix(in srgb, var(--pc) 70%, white), var(--pc)); box-shadow: inset 0 -5px 0 rgba(0,0,0,.25), 0 2px 3px rgba(50,28,8,.3); }
.game-fifteen .ff-tile.own.old { opacity: .9; }
.game-fifteen .ff-tile.last::after { content: ''; position: absolute; inset: -5px; border: 3px solid #fff; border-radius: 17px; }
.game-fifteen .ff-tile.win { background: linear-gradient(160deg, #fff1b0, #ffd23f); color: #3b2a00; box-shadow: 0 0 0 6px var(--pc), 0 0 16px 2px var(--pc); }
.game-fifteen .ff-tile.td-fx-glow { box-shadow: 0 0 0 4px var(--td-glow), 0 0 16px 3px color-mix(in srgb, var(--td-glow) 55%, transparent); }
.game-fifteen .ff-tile.win.td-fx-glow { box-shadow: 0 0 0 6px var(--pc), 0 0 18px 4px color-mix(in srgb, var(--pc) 60%, transparent); }
/* The winning sum, large and in the winner's colour, between the board and the buttons. */
.game-fifteen .ff-sum { text-align: center; font-weight: 900; font-size: clamp(2rem, 6vw, 2.8rem); line-height: 1.15; color: var(--pc); margin: 4px 0; }
.game-fifteen .ff-sum small { display: block; font-size: .95rem; color: var(--muted); font-weight: 700; }
.game-fifteen .ff-panel .ff-sum { font-size: 2rem; margin: 0; }
.game-fifteen .ff-hs { text-align: center; font-weight: 700; color: var(--muted); font-size: .92rem; }
.game-fifteen .ff-tile.dim { opacity: .45; }
.game-fifteen .ff-tile.hint-win { box-shadow: 0 0 0 4px #ffd23f, inset 0 -5px 0 rgba(140,85,30,.35); }
.game-fifteen .ff-tile.hint-block { outline: 4px dashed #23303a; outline-offset: 3px; }
.game-fifteen .ff-tile .ff-badge { position: absolute; top: -8px; right: -8px; font-size: 14px; background: #fff; color: var(--ink); border-radius: 99px; padding: 1px 6px; box-shadow: 0 1px 3px rgba(0,0,0,.3); }
.game-fifteen .ff-tile.hint-block .ff-badge { background: #23303a; color: #fff; }
.game-fifteen .ff-hint ol { margin: 0; padding-left: 1.4em; text-align: left; display: inline-block; }
.game-fifteen .ff-hint li + li { margin-top: 4px; }
.game-fifteen .ff-controls { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; align-items: center; min-height: 56px; }
.game-fifteen .ff-hint { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 14px; padding: 10px 14px; text-align: center; font-weight: 700; }
.game-fifteen .ff-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-fifteen .ff-over { text-align: center; }
.ff-secret-ov { position: fixed; inset: 0; z-index: 95; background: rgba(20,30,38,.6); display: flex; align-items: center; justify-content: center; padding: 16px; }
.ff-secret-in { background: var(--paper); border-radius: 22px; padding: 20px; max-width: 520px; width: 100%; max-height: 100%; overflow-y: auto; text-align: center; box-shadow: 0 12px 30px rgba(0,0,0,.3); }
.ff-secret-in h2 { margin-bottom: 6px; }
.ff-secret-in p { text-align: left; }
.ff-sq { width: min(78vw, 46vh, 340px); height: auto; display: block; margin: 10px auto; }
.ff-sq .ff-disc { transform-box: fill-box; transform-origin: center; animation: ff-pop .35s ease-out both; }
.ff-sq .ff-line { stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: ff-draw .8s ease-out forwards; }
@keyframes ff-pop { from { transform: scale(.2); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@keyframes ff-draw { to { stroke-dashoffset: 0; } }
.rd-fifteen { display: block; width: 100%; max-width: 440px; height: auto; margin: 10px auto; background: #fffdf8; border: 2px solid #e4dccd; border-radius: 14px; }
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-fifteen *, .game-fifteen *::before, .game-fifteen *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
/* level badge (same look in every maths game) */
.game-fifteen .lvl { display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px 3px 9px; border-radius: 999px; font-size: .82rem; font-weight: 800; white-space: nowrap; line-height: 1.5; }
.game-fifteen .lvl.medium { background: #fbeccd; color: #6b4a00; }
.game-fifteen .lvl.advanced { background: var(--rail); color: #fff; }
.game-fifteen .lvl i { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
.game-fifteen .lvl i b { width: 4px; border-radius: 1px; background: currentColor; opacity: .3; }
.game-fifteen .lvl i b:nth-child(1) { height: 5px; } .game-fifteen .lvl i b:nth-child(2) { height: 8px; } .game-fifteen .lvl i b:nth-child(3) { height: 12px; }
.game-fifteen .lvl.medium i b:nth-child(-n+2), .game-fifteen .lvl.advanced i b { opacity: 1; }
`;

  // Example diagram for the manual: Shakti (orange) holds 3, 8, 9; Appa (green) holds 1, 5, 6 (three each, so it is
  // Shakti's turn); Shakti takes 4.
  const RULE_SVG = (() => {
    const own = { 3: 0, 8: 0, 9: 0, 1: 1, 5: 1, 6: 1, 4: 2 };
    const col = ['#e4572e', '#2a9d8f', '#e4572e'];
    let s = '';
    for (let v = 1; v <= 9; v++) {
      const x = 14 + (v - 1) * 46, o = own[v];
      const fill = o == null ? '#f6e2bd' : col[o];
      s += `<rect x="${x}" y="22" width="40" height="40" rx="8" fill="${fill}" stroke="${o === 2 ? '#ffd23f' : 'none'}" stroke-width="4"/>`;
      s += `<text x="${x + 20}" y="49" text-anchor="middle" font-size="20" font-weight="800" fill="${o == null ? '#4a2c10' : '#fff'}">${v}</text>`;
    }
    return `<svg class="rd-fifteen" viewBox="0 0 440 150" role="img" aria-label="Example: Shakti takes 4 and makes 3 + 4 + 8 = 15">
      <text x="220" y="14" text-anchor="middle" font-size="12" fill="#66707a">Shakti has 3, 8, 9. Appa has 1, 5, 6. Shakti takes 4 (gold ring).</text>
      ${s}
      <text x="220" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#e4572e">3 + 4 + 8 = 15</text>
      <text x="220" y="122" text-anchor="middle" font-size="13" fill="#66707a">Shakti wins. The 9 does not matter:</text>
      <text x="220" y="140" text-anchor="middle" font-size="13" fill="#66707a">only three numbers need to make 15.</text>
    </svg>`;
  })();

  TD.register({
    id: 'fifteen',
    title: 'Fifteen',
    icon: '🔢',
    kind: 'board',
    players: '2 (or 1 vs iPad)',
    time: '5 min',
    skills: ['numbers', 'strategy', 'logic'],
    blurb: 'Take turns picking numbers. First to hold three that add up to exactly 15 wins. It hides a secret.',
    coach: [
      'Add up two of your numbers. What third number would make 15? Is it still free?',
      'Add up two of the other player\'s numbers. What do they need? Can you take it first?',
      'Can you pick a number that gives you two different ways to make 15 next turn?',
      'Which number is part of the most ways to make 15? How could you check?',
      'If you take this number, what will the other player take next?',
    ],
    debrief: [
      'Which number was the most useful to have? Why do you think so?',
      'Was there a moment when one player had two ways to win at once?',
      'Now that you know (or guess) the secret, how would you play differently?',
      'Did the person who went first have an advantage?',
    ],
    rules: `
    <h3>Goal</h3>
    <p class="goal">Be first to hold three numbers that add up to exactly 15.</p>
    <h3>Setting up</h3>
    <p>Two players share the iPad. Or play one against the iPad, at <b>Beginner</b> or <b>Expert</b>.</p>
    <p><b>Medium</b> uses 1 to 9. Make 15 with three numbers. <b>Advanced</b> uses 1 to 16. Make 34 with four numbers.</p>
    <p>Sitting across a table? Pick <b>Face to face</b>. Each player's tray is on their own side.</p>
    <p>First game? Tap <b>👀 Show me how</b> for a guided first turn.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Look at the numbers nobody has taken.</li>
      <li>Tap one. It turns your colour.</li>
      <li>It also goes into your tray.</li>
      <li>Now it is the other player's turn.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Any three of your numbers make 15: you win. The iPad checks.</p>
    <h3>Example</h3>
    ${RULE_SVG}
    <ul>
      <li>Shakti has 3, 8 and 9. Appa has 1, 5 and 6.</li>
      <li>Shakti takes 4.</li>
      <li>3 + 4 + 8 = 15, so Shakti wins.</li>
      <li>Her 9 does not matter. Only three numbers need to make 15.</li>
    </ul>
    <hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">
    <h3>Tips</h3>
    <ul>
      <li>Every turn, ask: can I make 15 now?</li>
      <li>Then ask: can the other player make 15 next turn?</li>
      <li>Missing number: with 9 and 4, you need 15 − 9 − 4 = 2.</li>
      <li>Try to make two threats at once. Only one can be blocked.</li>
      <li>Tap <b>Hint</b> for a question. Tap <b>Show me</b> for the answer.</li>
      <li>A gold ring wins for you. A dashed ring is what the other player needs.</li>
      <li>All numbers gone and nobody made 15? It is a draw.</li>
    </ul>
    <h3>Head starts</h3>
    <ul>
      <li>Pick <b>Head start</b> and the child's name. She takes two numbers on her first turn.</li>
      <li>Set <b>Hints for</b> to the child's name. Then only the child gets the Hint button.</li>
      <li>Type the child's name first. She goes first in game one. After that, players take turns going first.</li>
      <li>Against the iPad, pick <b>Beginner</b>. It sometimes slips, so it can be beaten. <b>Expert</b> on Medium never makes a mistake: a draw is a good result.</li>
    </ul>
    <h3>The maths inside</h3>
    <p>You add three numbers and find the missing one. There is also a hidden pattern. Play a few games. Then tap <b>Secret</b> at the end.</p>
    <details><summary><b>For grown-ups (spoiler)</b></summary>
    <p>There are exactly 8 ways to pick three different numbers from 1 to 9 that make 15, and they are the 8 lines of the Lo Shu magic square (2 7 6 / 9 5 1 / 4 3 8). So Medium is tic-tac-toe in disguise, and perfect play is a draw. Advanced is different: 86 sets of four numbers from 1 to 16 make 34, but a 4×4 magic square has only 10 lines, so it is not the same as 4×4 tic-tac-toe.</p></details>
    <h3>Did you know?</h3>
    <p>An old Chinese story tells of a turtle from the river Lo. Its shell had a square of dots. Every row added up to 15.</p>
    <p>The artist Albrecht Dürer carved a 4×4 magic square in 1514. Look for the year in its bottom row.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play "Fifteen to lose": make 15 and you lose.</li>
      <li>Play on paper. Write 1 to 9 in a row and cross numbers out.</li>
    </ul>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-fifteen')) document.head.appendChild(h('style', { id: 'css-fifteen' }, CSS));
      const SAVE = 'fifteen:game';
      let level = TD.store.get('fifteen:level', 'medium');
      let vsAI = TD.store.get('fifteen:ai', false);
      let face = TD.store.get('fifteen:face', false);
      // Who may use the Hint button: 'all', 'none' or one player's name.
      let hintsFor = TD.store.get('fifteen:hintsFor', 'all');
      // The iPad's level, and who gets a head start (two numbers on their first turn). The head start is stored
      // by name, with the seat as a fallback when the names are typed again.
      let aiLevel = TD.store.get('fifteen:aiLevel', 'beginner');
      let hs = TD.store.get('fifteen:hs', { name: null, seat: -1 });
      let guideNow = false, playGen = 0;
      const dropGuide = () => { if (TD.guideCancel) { TD.guideCancel(); return; } document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove()); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };
      let timers = [], onResize = null, secretOv = null;
      const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
      let killPlay = null; // ends the last game's flights without letting them finish its turn
      const stopAll = () => {
        if (killPlay) { killPlay(); killPlay = null; }
        dropGuide();
        timers.forEach(clearTimeout); timers = [];
        if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
        if (secretOv) { secretOv.remove(); secretOv = null; }
      };

      function seg(options, value, onPick) {
        const el = h('div', { class: 'seg' });
        options.forEach(([v, label]) => el.appendChild(h('button', { class: 'seg-btn' + (v === value ? ' on' : ''), onclick: () => onPick(v) }, label)));
        return el;
      }

      function setup() {
        stopAll();
        // Names typed but not started yet survive a tap on an option (each option redraws the setup screen).
        { const all = TD.names(); root.querySelectorAll('.setup .name-input').forEach((inp, i) => { if (inp.value.trim()) all[i] = inp.value.trim(); }); TD.saveNames(all); }
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.hist && LEVELS[saved.level]) {
          root.appendChild(h('div', { class: 'card ff-resume' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players[0].name + ' and ' + saved.players[1].name + ', ' + LEVELS[saved.level].label + ', ' + saved.hist.length + (saved.hist.length === 1 ? ' number' : ' numbers') + ' taken.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        // Head start: the buttons carry the names as they are typed (playerSetup's onCount).
        const hsBox = h('div');
        const paintHs = (live) => {
          const nm = TD.names().slice(); (live || []).forEach((n, i) => { nm[i] = n; });
          const seats = vsAI ? [0] : [0, 1];
          const cur = hs && hs.name != null ? (seats.find((i) => nm[i] === hs.name) ?? (seats.includes(hs.seat) ? hs.seat : -1)) : -1;
          TD.clear(hsBox);
          hsBox.append(h('h3', null, 'Head start'),
            seg([[-1, 'Nobody']].concat(seats.map((i) => [i, nm[i]])), cur, (v) => { hs = v < 0 ? { name: null, seat: -1 } : { name: nm[v], seat: v }; TD.store.set('fifteen:hs', hs); paintHs(live); }),
            h('p', { class: 'muted small mt' }, cur < 0 ? 'Everyone takes one number a turn.' : nm[cur] + ' takes two numbers on the first turn.'));
        };
        paintHs();
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], level, (v) => { level = v; TD.store.set('fifteen:level', v); setup(); }),
            h('p', { class: 'muted small mt' }, LEVELS[level].desc)),
          h('div', null, h('h3', null, 'Play against'),
            seg([[false, 'Each other'], [true, 'The iPad']], vsAI, (v) => { vsAI = v; TD.store.set('fifteen:ai', v); setup(); }),
            h('p', { class: 'muted small mt' }, !vsAI ? 'Two players take turns on this iPad.' : 'You play against the iPad.')),
          vsAI ? h('div', null, h('h3', null, 'iPad level'),
            seg([['beginner', 'Beginner'], ['expert', 'Expert']], aiLevel, (v) => { aiLevel = v; TD.store.set('fifteen:aiLevel', v); setup(); }),
            h('p', { class: 'muted small mt' }, aiLevel === 'beginner' ? 'The iPad always takes a win it can see, but it sometimes slips. You can beat it.'
              : level === 'medium' ? 'The iPad never makes a mistake. Aim for a draw.' : 'The iPad plays well, but you can beat it.')) : null,
          hsBox,
          vsAI ? null : h('div', null, h('h3', null, 'How are you sitting?'),
            seg([[true, 'Face to face'], [false, 'Side by side']], face, (v) => { face = v; TD.store.set('fifteen:face', v); setup(); }),
            h('p', { class: 'muted small mt' }, face ? 'Lay the iPad flat between you. The second name gets the top tray, turned to face them.' : 'Both players look at the iPad from the same side.')));
        const wrap = TD.playerSetup(root, { id: 'fifteen', min: vsAI ? 1 : 2, max: vsAI ? 1 : 2, extra, onCount: (n, names) => paintHs(names), title: vsAI ? 'Who is playing the iPad?' : "Who's playing?" }, (ps) => {
          const players = vsAI ? [ps[0], { name: 'iPad', color: TD.COLORS[1], index: 1 }] : ps;
          // Head start by name; if the names were changed, by seat.
          let hsName = null;
          if (hs && hs.name != null) {
            const p = ps.find((x) => x.name === hs.name) || ps[hs.seat];
            if (p) hsName = p.name;
          }
          play({ level, players, ai: vsAI ? 1 : -1, starter: 0, hist: [], face: !vsAI && face, aiLevel: vsAI ? aiLevel : null, hs: hsName });
        });
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { guideNow = true; wrap.querySelector('.btn.primary.big').click(); } }, '👀 Show me how')));
      }

      function play(cfg) {
        stopAll();
        TD.clear(root);
        const L = LEVELS[cfg.level], key = cfg.level, N = L.n;
        const players = cfg.players, ai = cfg.ai, starter = cfg.starter;
        const hist = cfg.hist.slice();
        const gen = ++playGen;
        // Older saves have no iPad level: they were made against the Expert iPad.
        const aiLvl = ai >= 0 ? (cfg.aiLevel || 'expert') : null;
        const hsI = cfg.hs ? players.findIndex((p, i) => i !== ai && p.name === cfg.hs) : -1;
        const square = !!cfg.square;
        let confirming = false, hintStep = 0, thinking = false, winAt = 0;

        // Who takes the i-th number. Players alternate; a head start gives one player two numbers on their first turn.
        const order = [];
        for (let p = starter, dbl = hsI; order.length <= N; p = 1 - p) { order.push(p); if (p === dbl) { order.push(p); dbl = -1; } }
        const ownerAt = (i) => order[i];
        const secondPick = () => hsI >= 0 && hist.length > 0 && order[hist.length] === order[hist.length - 1] && hist.length <= 2;
        const turnOf = () => ownerAt(hist.length);
        const masks = () => {
          const m = [0, 0];
          hist.forEach((v, i) => { m[ownerAt(i)] |= 1 << (v - 1); });
          return m;
        };
        const result = () => {
          const m = masks();
          for (let p = 0; p < 2; p++) { const s = winSetOf(key, m[p]); if (s) return { winner: p, set: s }; }
          if (hist.length === N) return { winner: -1, set: 0 };
          return null;
        };
        const faceOn = !!cfg.face && ai < 0;
        const save = () => TD.store.set(SAVE, { level: key, players, ai, starter, hist, face: faceOn, aiLevel: aiLvl, hs: hsI >= 0 ? players[hsI].name : null, square });
        const numText = (v) => (faceOn && (v === 6 || v === 9) ? h('span', { class: 'u69' }, String(v)) : String(v));

        const trays = players.map((p) => {
          const tiles = h('div', { class: 'ff-tray-tiles' });
          const cnt = h('b');
          const el = h('div', { class: 'ff-tray', style: '--pc:' + p.color }, h('div', { class: 'ff-tray-h' }, h('span', null, p.name), cnt), tiles);
          return { el, tiles, cnt };
        });
        const banner = TD.turnBanner();
        const status = h('div', { class: 'ff-status' });
        const grid = h('div', { class: 'ff-grid' });
        const rack = h('div', { class: 'ff-rack' }, grid);
        const controls = h('div', { class: 'ff-controls' });
        const hintBox = h('div', { class: 'ff-hint hidden' });
        const over = h('div', { class: 'ff-over hidden' });
        const sumEl = h('div', { class: 'ff-sum hidden' });
        const hsNote = h('div', { class: 'ff-hs' + (hsI >= 0 ? '' : ' hidden') }, hsI >= 0 ? 'Head start: ' + players[hsI].name + ' takes two numbers on the first turn.' : '');
        const goal = h('div', { class: 'ff-goal' }, h('span', { class: 'lvl ' + key }, h('i', null, h('b'), h('b'), h('b')), L.label),
          h('span', null, 'Goal: ' + L.k + ' numbers that make ', h('b', null, String(L.t))));
        // Face to face: players[1] sits across the table. Each panel holds that player's tray; the active one also
        // holds the status line, hint and buttons. The far panel is turned 180°.
        const panels = faceOn ? [0, 1].map((i) => {
          const slot = h('div', { class: 'ff-pslot' }), wait = h('div', { class: 'ff-wait' });
          const el = h('div', { class: 'ff-panel' + (i === 1 ? ' far' : ''), style: '--pc:' + players[i].color }, trays[i].el, slot);
          return { el, slot, wait };
        }) : null;
        if (faceOn) root.appendChild(h('div', { class: 'ff-play face' }, goal, hsNote, panels[1].el, rack, panels[0].el, over));
        else root.appendChild(h('div', { class: 'ff-play' }, h('div', { class: 'ff-trays' }, trays.map((t) => t.el)), goal, hsNote, banner, status, rack, sumEl, hintBox, controls, over));
        // The winning sum, large and in the winner's colour. Face to face, each player's panel holds its own copy.
        const bigSum = (res) => {
          const w = players[res.winner];
          return h('div', { class: 'ff-sum', style: '--pc:' + w.color }, bitsOf(res.set, N).join(' + ') + ' = ' + L.t, h('small', null, w.name + ' wins'));
        };
        function paintPanels(res, t) {
          if (!faceOn) return;
          panels.forEach((P, i) => {
            TD.clear(P.slot);
            if (!res && i === t) { if (!hintStep) P.slot.appendChild(status); P.slot.appendChild(hintBox); P.slot.appendChild(controls); }
            else if (res && res.winner >= 0) P.slot.appendChild(bigSum(res));
            else { P.wait.textContent = res ? status.textContent : players[t].name + ' is picking. Which number does ' + players[t].name + ' need?'; P.slot.appendChild(P.wait); }
          });
          if (res && res.winner >= 0) trays[res.winner].el.classList.add('on');
        }

        const tiles = [];
        for (let v = 1; v <= N; v++) tiles[v] = h('button', { class: 'ff-tile', 'aria-label': 'Number ' + v, onclick: () => take(v) }, String(v));
        // "Play it on the square" (offered after the Secret) lays the numbers out as the magic square.
        (square ? SQUARES[key].flat() : tiles.map((_, v) => v).filter(Boolean)).forEach((v) => grid.appendChild(tiles[v]));

        function fit() {
          const full = Math.min(root.clientWidth || window.innerWidth - 32, 1100) - 28;
          const top = rack.getBoundingClientRect().top + window.scrollY;
          const extra = (sumEl.classList.contains('hidden') ? 0 : sumEl.offsetHeight + 10) + (over.classList.contains('hidden') ? 0 : over.offsetHeight + 10);
          const below = faceOn ? panels[0].el.offsetHeight + 32 : 76 + (hintBox.classList.contains('hidden') ? 0 : 60) + 10 + extra;
          const H = Math.max(160, window.innerHeight - top - 28 - below);
          // On an iPad (side by side) 1 to 9 sit in one row, like a number line. Phones and face to face use two rows
          // (5 and 4, centred), so the tiles stay big. No 3×3: in a square, 1 to 9 would look like noughts and crosses,
          // unless the players chose "Play it on the square" after seeing the Secret.
          const m = SQUARES[key].length;
          const oneRow = N === 9 && !faceOn && full >= 560;
          const opts = square ? [m] : oneRow ? [9] : N === 9 ? [9, 5] : [8, 4];
          let best = 0, bc = opts[0], bg = 10;
          for (const c of opts) {
            const r = Math.ceil(N / c), gap = c >= 8 ? 8 : 10;
            const W = c >= 8 ? full : Math.min(full, 760 - 28);
            const s = Math.min((W - gap * (c - 1)) / c, (H - gap * (r - 1)) / r, faceOn ? 160 : 144);
            if (s > best + 0.5) { best = s; bc = c; bg = gap; }
          }
          best = Math.max(44, Math.floor(best));
          grid.style.width = (bc * best + (bc - 1) * bg) + 'px';
          grid.style.setProperty('--gap', bg + 'px');
          grid.style.setProperty('--ts', best + 'px');
        }

        const hints = () => {
          const t = turnOf(), m = masks();
          const win = [], block = [];
          for (let v = 1; v <= N; v++) {
            const b = 1 << (v - 1);
            if ((m[0] | m[1]) & b) continue;
            if (winSetOf(key, m[t] | b)) win.push(v);
            if (winSetOf(key, m[1 - t] | b)) block.push(v);
          }
          return { win, block };
        };

        function paint(animLast) {
          const m = masks(), res = result(), t = turnOf();
          const winBits = res && res.winner >= 0 ? res.set : 0;
          const lastV = hist.length ? hist[hist.length - 1] : 0;
          const hs = !res && hintStep === 2 ? hints() : { win: [], block: [] };
          for (let v = 1; v <= N; v++) {
            const b = tiles[v], bit = 1 << (v - 1);
            const o = m[0] & bit ? 0 : m[1] & bit ? 1 : -1;
            b.className = 'ff-tile';
            b.innerHTML = '';
            b.append(numText(v));
            if (o >= 0) {
              b.classList.add('own');
              b.style.setProperty('--pc', players[o].color);
              if (!(animLast && v === lastV)) b.classList.add('old');
            } else b.style.removeProperty('--pc');
            if (v === lastV && !res) b.classList.add('last');
            if (winBits & bit) b.classList.add('win');
            else if (res && res.winner >= 0) b.classList.add('dim');
            if (hs.win.includes(v)) { b.classList.add('hint-win'); b.appendChild(h('span', { class: 'ff-badge' }, '★')); }
            else if (hs.block.includes(v)) { b.classList.add('hint-block'); b.appendChild(h('span', { class: 'ff-badge' }, '!')); }
            b.disabled = !!res || o >= 0 || thinking || (ai >= 0 && t === ai);
          }
          trays.forEach((tr, p) => {
            TD.clear(tr.tiles);
            bitsOf(m[p], N).forEach((v) => tr.tiles.appendChild(h('span', { class: 'ff-mini' + (animLast && v === lastV ? ' new' : '') + (winBits & (1 << (v - 1)) && res.winner === p ? ' win' : ''), style: '--pc:' + players[p].color }, numText(v))));
            tr.cnt.textContent = '';
            tr.el.classList.toggle('on', !res && p === t);
          });
          // banner + status
          if (res) {
            if (res.winner >= 0) {
              const nums = bitsOf(res.set, N);
              banner.set(players[res.winner], players[res.winner].name + ' wins!');
              status.textContent = faceOn ? nums.join(' + ') + ' = ' + L.t : L.k === 3 ? 'Three of ' + players[res.winner].name + '\'s numbers make ' + L.t + '.' : 'Four of ' + players[res.winner].name + '\'s numbers make ' + L.t + '.';
              TD.clear(sumEl); sumEl.appendChild(bigSum(res)); sumEl.classList.remove('hidden');
            } else {
              banner.set(null, 'A draw');
              status.textContent = 'All the numbers are taken and nobody made ' + L.t + '.';
            }
          } else {
            const p = players[t];
            sumEl.classList.add('hidden');
            const two = secondPick();
            banner.set(p, thinking ? 'The iPad is thinking…' : two ? p.name + ': head start, pick one more' : hsI === t && !hist.length ? p.name + "'s turn: pick two numbers" : p.name + "'s turn: pick a number");
            if (thinking) status.textContent = 'Wait for the iPad to pick.';
            else if (two) status.textContent = p.name + ' took ' + lastV + '. Head start: ' + p.name + ', take one more number.';
            else if (lastV) status.textContent = players[ownerAt(hist.length - 1)].name + ' took ' + lastV + '. ' + p.name + ', tap a free number.';
            else status.textContent = 'Tap a number to take it. Aim for ' + L.k + ' that make ' + L.t + '.';
          }
          drawHint();
          drawControls();
          paintPanels(res, t);
        }

        function drawHint() {
          const res = result();
          if (res || hintStep === 0 || thinking) { hintBox.classList.add('hidden'); return; }
          hintBox.classList.remove('hidden');
          TD.clear(hintBox);
          const t = turnOf(), other = players[1 - t];
          const them = 1 - t === ai ? 'the iPad' : other.name;
          if (hintStep === 1) {
            // Two questions, one per line: first your own 15, then theirs.
            hintBox.appendChild(h('ol', null,
              h('li', null, 'Can you make ' + L.t + ' now? Add ' + (L.k - 1) + ' of your numbers.'),
              h('li', null, 'What does ' + them + ' need to make ' + L.t + '? Add ' + (L.k - 1) + ' of ' + (1 - t === ai ? 'its' : other.name + '\'s') + ' numbers.')));
            hintBox.appendChild(h('div', { class: 'small mt' }, 'Then tap Show me.'));
          } else {
            const hs = hints();
            const bits = [];
            if (hs.win.length) bits.push('★ Gold ring: ' + hs.win.join(' or ') + ' makes ' + L.t + ' for you.');
            if (hs.block.length) bits.push('! Dashed ring: ' + them + ' needs ' + hs.block.join(' or ') + '.');
            if (!bits.length) bits.push('Nobody can make ' + L.t + ' on the next pick. Look for a number that sets up two ways for you.');
            hintBox.appendChild(h('div', null, bits.join(' ')));
          }
        }

        function drawControls() {
          TD.clear(controls);
          const res = result();
          if (res) return;
          if (confirming) {
            controls.appendChild(h('span', { style: 'font-weight:800' }, 'Take back the last move?'));
            controls.appendChild(h('button', { class: 'btn primary', onclick: undo }, 'Yes, take it back'));
            controls.appendChild(h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No'));
            return;
          }
          const humanMoves = hist.some((_, i) => ownerAt(i) !== ai);
          controls.appendChild(h('button', { class: 'btn ghost', disabled: !humanMoves || thinking, onclick: () => { confirming = true; drawControls(); } }, '↶ Take back'));
          const humanTurn = !(ai >= 0 && turnOf() === ai);
          if (hintStep === 0 && !hintsOn(turnOf())) { /* hints are off for this player */ }
          else if (hintStep === 0) controls.appendChild(h('button', { class: 'btn ghost', disabled: !humanTurn || thinking, onclick: () => { hintStep = 1; paint(); fit(); } }, '💡 Hint'));
          else if (hintStep === 1) controls.appendChild(h('button', { class: 'btn sun', onclick: () => { hintStep = 2; paint(); } }, 'Show me'));
          else controls.appendChild(h('button', { class: 'btn ghost', onclick: () => { hintStep = 0; paint(); fit(); } }, 'Hide hint'));
          if (hintStep === 0) controls.appendChild(h('button', { class: 'btn ghost ff-hfor', onclick: cycleHints }, 'Hints for: ' + hintsLabel()));
        }

        // The Hint button can be there for everyone, for one player, or for nobody. Tied to the name, so swapping
        // seats in "Play again" keeps it with the right person.
        const humans = players.filter((_, i) => i !== ai);
        const knownHint = () => hintsFor === 'all' || hintsFor === 'none' || humans.some((p) => p.name === hintsFor);
        const hintsOn = (pi) => (knownHint() ? hintsFor === 'all' || hintsFor === players[pi].name : true);
        const hintsLabel = () => (!knownHint() || hintsFor === 'all' ? (ai >= 0 ? 'on' : 'everyone') : hintsFor === 'none' ? (ai >= 0 ? 'off' : 'nobody') : hintsFor);
        function cycleHints() {
          const order = ai >= 0 ? ['all', 'none'] : ['all', players[0].name, players[1].name, 'none'];
          const k = order.indexOf(knownHint() ? hintsFor : 'all');
          hintsFor = order[(k + 1) % order.length];
          TD.store.set('fifteen:hintsFor', hintsFor);
          paint();
        }

        // The picked number flies from the board into the player's tray. A tap while it flies finishes the flight
        // first, so no tap acts on a stale board.
        let pending = null;
        killPlay = () => { pending = null; if (TD.fx) TD.fx.skip(); };
        const hurry = () => { if (!pending) return; const f = pending; pending = null; if (TD.fx) TD.fx.skip(); f(); };

        function undo() {
          hurry();
          confirming = false;
          if (ai >= 0) {
            while (hist.length) { const who = ownerAt(hist.length - 1); hist.pop(); if (who !== ai) break; }
          } else hist.pop();
          if (TD.sound) TD.sound('slide');
          save();
          hintStep = 0;
          paint(); fit();
          maybeAI();
        }

        function take(v, fromAI) {
          hurry();
          if (result() || thinking && !fromAI) return;
          const m = masks();
          if ((m[0] | m[1]) & (1 << (v - 1))) return;
          if (!fromAI && ai >= 0 && turnOf() === ai) return;
          const who = turnOf();
          const from = TD.fx ? TD.fx.where(tiles[v]) : null;
          hist.push(v);
          hintStep = 0; confirming = false;
          const res = result();
          if (res) { TD.store.del(SAVE); winAt = performance.now(); } else save();
          paint(true); fit();
          const done = () => { if (res) finish(res); else maybeAI(); };
          const mini = trays[who].tiles.querySelector('.ff-mini.new');
          if (!TD.fx || !mini) { done(); return; }
          pending = done;
          const land = () => { if (pending === done) { pending = null; done(); } };
          TD.fx.move(mini, null, { from, duration: 0.42, lift: 1.15, sound: 'place' }).then(land);
          // If animation frames are slow (Low Power Mode, a throttled tab), the turn goes on anyway.
          later(land, 900);
        }

        function maybeAI() {
          if (ai < 0 || result() || turnOf() !== ai) return;
          thinking = true; paint();
          later(() => {
            const m = masks();
            const v = aiPick(key, aiLvl, m[ai], m[1 - ai]);
            thinking = false;
            take(v, true);
          }, 800);
        }

        function finish(res) {
          TD.store.del(SAVE);
          paint(true); fit();
          const nums = res.winner >= 0 ? bitsOf(res.set, N) : [];
          let title, sub;
          if (res.winner >= 0) {
            const w = players[res.winner];
            title = w.name + ' wins!';
            sub = w.name + ' holds ' + nums.slice(0, -1).join(', ') + ' and ' + nums[nums.length - 1] + ': ' + nums.join(' + ') + ' = ' + L.t + '.';
            if (ai >= 0 && res.winner === ai) sub += ' Tap Secret on the board to see how the iPad thinks.';
          } else {
            title = 'A draw';
            sub = 'Nobody made ' + L.t + '. ' + (key === 'medium' && hsI < 0 && aiLvl !== 'beginner' ? 'When both players make no mistakes, this game is always a draw.' : '');
          }
          if (hsI >= 0) sub += ' Head start: ' + players[hsI].name + ' took two numbers on the first turn.';
          if (ai >= 0) sub += ' iPad level: ' + (aiLvl === 'beginner' ? 'Beginner.' : 'Expert.');
          const w = res.winner >= 0 ? players[res.winner] : null;
          const endLen = hist.length;
          // Questions that fit the game just played.
          const own = TD.shuffle(TD.get('fifteen').debrief.filter((q) => !(hsI >= 0 && /went first/.test(q))));
          if (hsI >= 0) own.unshift('Was the head start fair? Should ' + players[hsI].name + ' keep it next time?');
          if (ai >= 0) own.unshift(aiLvl === 'beginner' ? 'When did the iPad slip? How did you spot it?' : 'Which of your moves did the iPad block? How did it know?');
          let shown = false;
          const card = () => {
            if (shown || gen !== playGen || !root.isConnected || hist.length !== endLen || !result()) return;
            shown = true;
            TD.gameOver({ title, sub: sub.trim(), color: w ? w.color : '#1f4e5f', winner: w, players, questions: own.slice(0, 1).concat(TD.shuffle(own.slice(1)), TD.shuffle(TD.DEBRIEF)) });
          };
          // The three numbers that make the total light up on the board first, then the card comes. If a tween
          // stalls (Low Power Mode, a throttled tab), the card still comes within 2.5 s.
          if (TD.fx && w && !resumed) {
            const lit = nums.map((v) => tiles[v]);
            TD.fx.glowLine(lit, w.color, { sound: 'chime' })
              .then(() => { TD.fx.burst(lit[lit.length - 1], w.color); return TD.fx.wait(900); })
              .then(card);
            later(card, Math.max(300, 2500 - (winAt ? performance.now() - winAt : 0)));
          } else card();
          TD.clear(over);
          over.classList.remove('hidden');
          const again = (sq) => play({ level: key, players, ai, starter: 1 - starter, hist: [], face: faceOn, aiLevel: aiLvl, hs: hsI >= 0 ? players[hsI].name : null, square: sq });
          over.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => again(square) }, 'Play again'),
            h('button', { class: 'btn sun big', onclick: () => secretAsk(res) }, '🤫 Secret'),
            square ? h('button', { class: 'btn ghost', onclick: () => again(false) }, 'Play with the number row') : null,
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players')));
          fit();
        }

        // ---------- the secret ----------
        function secretAsk(res) {
          if (secretOv) secretOv.remove();
          const inner = h('div', { class: 'ff-secret-in' },
            h('div', { style: 'font-size:3rem' }, '🤫'),
            h('h2', null, 'Want to see the secret?'),
            h('p', { class: 'center' }, 'This game hides a pattern. Once you see it, you might never play it the same way again. Do you want to guess first?'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary big', onclick: () => secretShow(inner, res) }, 'Yes, show me'),
              h('button', { class: 'btn ghost', onclick: () => { secretOv.remove(); secretOv = null; } }, 'Not yet')));
          secretOv = h('div', { class: 'ff-secret-ov', onclick: (e) => { if (e.target === secretOv) { secretOv.remove(); secretOv = null; } } }, inner);
          document.body.appendChild(secretOv);
        }

        function secretShow(inner, res) {
          TD.clear(inner);
          const NS = 'http://www.w3.org/2000/svg';
          const sq = SQUARES[key], m = sq.length, C = 100, P = 12, W = m * C + 2 * P;
          const svg = document.createElementNS(NS, 'svg');
          svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
          svg.setAttribute('class', 'ff-sq');
          const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); (parent || svg).appendChild(e); return e; };
          const defs = el('defs', {});
          const g = el('linearGradient', { id: 'ff-wood', x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
          el('stop', { offset: 0, 'stop-color': '#c98b4f' }, g); el('stop', { offset: 1, 'stop-color': '#94592a' }, g);
          el('rect', { x: 0, y: 0, width: W, height: W, rx: 18, fill: 'url(#ff-wood)' });
          const where = {};
          for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) {
            where[sq[r][c]] = [P + c * C + C / 2, P + r * C + C / 2];
            el('rect', { x: P + c * C + 5, y: P + r * C + 5, width: C - 10, height: C - 10, rx: 12, fill: '#fff4dc' });
            const tx = el('text', { x: P + c * C + C / 2, y: P + r * C + C / 2 + 12, 'text-anchor': 'middle', 'font-size': 36, 'font-weight': 800, fill: '#b08a5a' });
            tx.textContent = sq[r][c];
          }
          const lines = squareLines(key);
          const winLine = res.winner >= 0 ? lines.find((ln) => ln.mask === res.set) : null;
          const sum = key === 'medium' ? 15 : 34;
          const caption = h('p', { class: 'center', style: 'font-weight:800;min-height:1.5em' }, 'Watch your game again, on this square.');
          const again = h('button', { class: 'btn ghost' }, '▶ Replay');
          const body = h('div');
          inner.appendChild(h('h2', null, key === 'medium' ? 'It is tic-tac-toe in disguise' : 'A magic square, and a surprise'));
          inner.appendChild(svg);
          inner.appendChild(caption);
          inner.appendChild(body);
          inner.appendChild(h('div', { class: 'row center mt' }, again, h('button', { class: 'btn primary', onclick: () => { secretOv.remove(); secretOv = null; } }, 'Close')));
          // Test the discovery: the next game lays the numbers out as this square.
          if (!square) inner.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn sun', onclick: () => { secretOv.remove(); secretOv = null; play({ level: key, players, ai, starter: 1 - starter, hist: [], face: faceOn, aiLevel: aiLvl, hs: hsI >= 0 ? players[hsI].name : null, square: true }); } },
              'Next game: put the numbers in this square')));
          if (key === 'medium') {
            body.appendChild(h('p', null, 'In this square every row, every column and both diagonals add up to 15. Check one: 2 + 7 + 6 = 15.'));
            body.appendChild(h('p', null, 'There are exactly 8 ways to pick three different numbers from 1 to 9 that make 15, and they are the 8 lines of this square. So picking numbers that make 15 is the same as getting three in a row. 5 sits in the middle, on 4 lines.'));
          } else {
            body.appendChild(h('p', null, 'In this square every row, every column and both diagonals add up to 34. That is 10 lines.'));
            body.appendChild(h('p', null, 'But there are 86 different sets of four numbers from 1 to 16 that add up to 34, and only 10 of them are lines. So the Advanced game is not quite 4×4 tic-tac-toe: there are many more ways to win. Can you find a set that makes 34 but is not a line? Try the four corners.'));
          }
          const layer = el('g', {});
          const run = () => {
            timers.forEach(clearTimeout); timers = [];
            while (layer.firstChild) layer.removeChild(layer.firstChild);
            hist.forEach((v, i) => later(() => {
              const [x, y] = where[v], col = players[ownerAt(i)].color;
              const d = el('g', { class: 'ff-disc' }, layer);
              el('circle', { cx: x + 2, cy: y + 4, r: 36, fill: '#000', 'fill-opacity': 0.2 }, d);
              el('circle', { cx: x, cy: y, r: 36, fill: col }, d);
              el('ellipse', { cx: x - 10, cy: y - 14, rx: 14, ry: 8, fill: '#fff', 'fill-opacity': 0.35 }, d);
              const tx = el('text', { x, y: y + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 800, fill: '#fff' }, d);
              tx.textContent = v;
              caption.textContent = (i + 1) + '. ' + players[ownerAt(i)].name + ' takes ' + v;
              TD.beep('tick');
            }, 300 + i * 650));
            later(() => {
              if (winLine) {
                const a = winLine.cells[0], b = winLine.cells[winLine.cells.length - 1];
                const ln = el('line', { class: 'ff-line', x1: P + a[1] * C + C / 2, y1: P + a[0] * C + C / 2, x2: P + b[1] * C + C / 2, y2: P + b[0] * C + C / 2, stroke: '#ffd23f', 'stroke-width': 16, 'stroke-linecap': 'round' }, layer);
                layer.insertBefore(ln, layer.firstChild);
                bitsOf(res.set, N).forEach((v) => { const [x, y] = where[v]; el('circle', { cx: x, cy: y, r: 40, fill: 'none', stroke: '#ffd23f', 'stroke-width': 6 }, layer); });
                caption.textContent = players[res.winner].name + ' got ' + m + ' in a row: ' + bitsOf(res.set, N).join(' + ') + ' = ' + sum;
              } else if (res.winner >= 0) {
                bitsOf(res.set, N).forEach((v) => { const [x, y] = where[v]; el('circle', { cx: x, cy: y, r: 42, fill: 'none', stroke: '#ffd23f', 'stroke-width': 8 }, layer); });
                caption.textContent = bitsOf(res.set, N).join(' + ') + ' = ' + sum + ', but it is not a line on the square.';
              } else caption.textContent = 'Nobody got a line: a draw, just like tic-tac-toe.';
              TD.beep('good');
            }, 300 + hist.length * 650 + 200);
          };
          again.onclick = run;
          run();
        }

        onResize = () => { if (root.isConnected) fit(); };
        window.addEventListener('resize', onResize);
        paint();
        fit();
        const res0 = result();
        let resumed = !!res0;
        if (res0) finish(res0);
        else if (!hist.length && !(ai >= 0 && turnOf() === ai)) {
          if (guideNow) { guideNow = false; runGuide(); } else TD.offerGuide('fifteen', runGuide);
        } else maybeAI();
        resumed = false;

        // Guided first turn: take 2, see it land in the tray, then the other player takes 9.
        function runGuide() {
          const a = players[turnOf()].name, b = players[1 - turnOf()].name;
          const steps = [
            { target: () => tiles[2], text: a + ': tap 2 to take it.' },
            { target: () => trays[starter].el, next: true,
              text: '2 is yours now. It sits in your tray. You need ' + L.k + ' of your numbers that make ' + L.t + '.' },
          ];
          if (order[1] === order[0]) steps.push({ target: () => tiles[9], text: 'Head start: ' + a + ', tap 9 to take it too.' });
          else if (ai < 0) steps.push({ target: () => tiles[9], text: b + ': tap 9 to take it.' });
          steps.push({ next: true, text: ai >= 0 ? 'Now the iPad picks. Then you pick again. Take turns until someone makes ' + L.t + '.'
            : 'Each number can be taken once. First to make ' + L.t + ' wins. ' + players[order[2]].name + ', your go.' });
          TD.guide(steps, { id: 'fifteen' });
        }
      }

      setup();
      return stopAll;
    },
  });

  // exposed for self-tests only
  TD._fifteen = { SETS, LEVELS, SQUARES, squareLines, winSetOf, aiMedium, aiAdvanced, aiPick, solve };
})();
