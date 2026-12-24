// games/factorgrab.js — Factor Grab: a two-player version of the "Taxman" factor game.
// Numbers 1..N. On your turn take a number that still has at least one OTHER factor on the board;
// the other player gets all of its factors that are still on the board. When no number with a factor
// left remains, the game ends and the leftover numbers go to nobody. Highest total wins.
(function () {
  'use strict';

  const LEVELS = {
    medium: { label: 'Medium', desc: 'Numbers 1 to 20. A game takes about 10 minutes.' },
    advanced: { label: 'Advanced', desc: 'Pick 1 to 36 or 1 to 48. More factors to keep track of.' },
  };
  const divisorsOf = (x) => { const d = []; for (let k = 1; k < x; k++) if (x % k === 0) d.push(k); return d; };

  // Pure game logic (used by the page and by the self-test).
  // hs: the player with a head start (or -1). Their first take gives nothing away: its factors stay on the board.
  function replay(N, starter, hist, hs) {
    const owner = Array(N + 1).fill(-1);
    const given = [];
    let free = hs == null ? -1 : hs;
    hist.forEach((x, i) => {
      const p = (starter + i) % 2;
      owner[x] = p;
      if (p === free) { free = -1; given.push([]); return; }
      const g = divisorsOf(x).filter((d) => owner[d] === -1);
      g.forEach((d) => { owner[d] = 1 - p; });
      given.push(g);
    });
    return { owner, given };
  }
  const freeFactors = (owner, x) => divisorsOf(x).filter((d) => owner[d] === -1);
  const isLegal = (owner, x) => owner[x] === -1 && freeFactors(owner, x).length > 0;
  const legalMoves = (owner, N) => { const a = []; for (let x = 1; x <= N; x++) if (isLegal(owner, x)) a.push(x); return a; };
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  // iPad: greedy, biggest (number − factors given away); ties go to the bigger number.
  function aiPick(owner, N) {
    let best = -Infinity, pick = 0;
    for (const x of legalMoves(owner, N)) {
      const net = x - sum(freeFactors(owner, x));
      if (net > best || (net === best && x > pick)) { best = net; pick = x; }
    }
    return pick;
  }

  const CSS = `
.game-factorgrab .fg-play { display: flex; flex-direction: column; gap: 8px; }
.game-factorgrab .turn, .game-factorgrab .scorebar { margin-bottom: 0; }
.game-factorgrab .fg-status { text-align: center; font-weight: 700; min-height: 3em; display: flex; align-items: center; justify-content: center; }
/* Face to face: each player has a panel on their own edge; the far one is turned to face them. */
.game-factorgrab .fg-play.face { display: grid; grid-template-columns: 1fr; gap: 8px; }
.game-factorgrab .fg-panel { --pc:#888; border: 3px solid color-mix(in srgb, var(--pc) 35%, white); border-radius: 18px; background: #fff; padding: 8px 12px;
  display: flex; flex-direction: column; gap: 6px; height: 228px; overflow: hidden; }
.game-factorgrab .fg-panel.far { transform: rotate(180deg); }
.game-factorgrab .fg-panel.on { border-color: var(--pc); box-shadow: 0 0 0 3px color-mix(in srgb, var(--pc) 30%, white); }
.game-factorgrab .fg-phead { display: flex; align-items: center; gap: 10px; font-weight: 900; font-size: 1.15rem; color: var(--pc); }
.game-factorgrab .fg-phead b { margin-left: auto; font-size: 1.5rem; }
.game-factorgrab .fg-phead .yt { background: var(--pc); color: #fff; border-radius: 999px; padding: 2px 10px; font-size: .85rem; }
.game-factorgrab .fg-pslot { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.game-factorgrab .fg-panel .fg-controls { min-height: 0; }
.game-factorgrab .fg-wait { text-align: center; color: #5b6770; font-weight: 700; }
.game-factorgrab .fg-tile.u69 span { text-decoration: underline; text-underline-offset: .12em; text-decoration-thickness: .08em; }
@media (min-aspect-ratio: 5/4) and (min-width: 900px) {
  .game-factorgrab .fg-play.face { grid-template-columns: minmax(220px, 1fr) auto minmax(220px, 1fr); align-items: start; column-gap: 16px; }
  .game-factorgrab .fg-play.face .fg-panel { height: auto; min-height: 300px; }
  .game-factorgrab .fg-play.face .fg-panel.far { align-self: start; }
  .game-factorgrab .fg-play.face .fg-panel:not(.far) { align-self: end; }
  .game-factorgrab .fg-play.face > .game-over { grid-column: 1 / -1; }
}
@media (max-width: 520px) { .game-factorgrab .fg-panel { height: 206px; padding: 6px 10px; } .game-factorgrab .fg-panel .fg-status { min-height: 2.6em; } .game-factorgrab .fg-phead { font-size: 1rem; } }
.game-factorgrab .fg-statusrow { display: flex; align-items: center; justify-content: center; gap: 6px 12px; flex-wrap: wrap; }
.game-factorgrab .fg-board { align-self: center; padding: 12px; border-radius: 22px;
  background: repeating-linear-gradient(93deg, rgba(255,255,255,.06) 0 3px, rgba(0,0,0,.05) 3px 8px, rgba(255,255,255,0) 8px 14px), linear-gradient(160deg, #c98b4f, #94592a);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.3), inset 0 -5px 0 rgba(0,0,0,.22), 0 10px 22px rgba(60,35,10,.3); }
.game-factorgrab .fg-grid { display: grid; gap: var(--gap, 8px); justify-content: center; }
.game-factorgrab .fg-tile { --pc:#888; position: relative; width: var(--ts); height: var(--ts); border: 0; border-radius: calc(var(--ts) * .18);
  font-weight: 900; font-size: calc(var(--ts) * .42); color: #4a2c10; background: linear-gradient(160deg, #fff7e6, #f0d3a2);
  box-shadow: inset 0 -4px 0 rgba(140,85,30,.35), 0 3px 5px rgba(50,28,8,.35); transition: transform .18s, opacity .25s, filter .25s; padding: 0; }
/* "Can take" mark: a neutral white dot with a dark ring, so it is nobody's colour and shows across a table. */
.game-factorgrab .fg-tile.legal::before { content: ''; position: absolute; top: 5px; left: 5px; width: 13px; height: 13px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2.5px #23303a; }
.game-factorgrab .fg-tile > span { display: inline-block; transition: transform .3s ease; }
/* Face to face: every number is underlined (the line shows which way is down) and the labels turn to face the
   player whose turn it is. */
.game-factorgrab .fg-grid.face .fg-tile > span { text-decoration: underline; text-underline-offset: .12em; text-decoration-thickness: .08em; }
.game-factorgrab .fg-grid.flip .fg-tile > span { transform: rotate(180deg); }
.game-factorgrab .fg-net { font-size: .95rem; margin-top: 2px; }
.game-factorgrab .fg-hsnote { font-size: .9rem; color: #6b4a00; }
.game-factorgrab .fg-moves { margin-top: 8px; }
.game-factorgrab .fg-moves summary { cursor: pointer; font-weight: 800; }
.game-factorgrab .fg-moves ol { margin: 6px 0 0; padding-left: 1.6em; }
.game-factorgrab .fg-moves li { margin: 2px 0; padding: 1px 6px; border-radius: 8px; }
.game-factorgrab .fg-moves li.big { background: #ffe9a8; box-shadow: 0 0 0 2px #d9b14a; }
.game-factorgrab .fg-tile.stuck { filter: saturate(.3); opacity: .55; }
.game-factorgrab .fg-tile.own { color: #fff; background: var(--pc); background: linear-gradient(160deg, color-mix(in srgb, var(--pc) 68%, white), var(--pc));
  box-shadow: inset 0 -4px 0 rgba(0,0,0,.25), 0 2px 3px rgba(50,28,8,.25); }
.game-factorgrab .fg-tile.gone { background: #d9cbb3; color: #8d7b62; box-shadow: inset 0 2px 4px rgba(0,0,0,.2); }
.game-factorgrab .fg-tile.gone::after { content: ''; position: absolute; left: 18%; right: 18%; top: 50%; height: 3px; background: #8d7b62; border-radius: 2px; transform: rotate(-20deg); }
.game-factorgrab .fg-tile.sel { transform: translateY(-5px) scale(1.06); box-shadow: 0 0 0 4px #ffd23f, 0 8px 12px rgba(50,28,8,.4); z-index: 2; }
.game-factorgrab .fg-tile.give { box-shadow: 0 0 0 4px var(--oc), 0 0 10px 2px color-mix(in srgb, var(--oc) 45%, transparent), inset 0 -4px 0 rgba(140,85,30,.35); }
.td-fx-token.fg-fly { box-shadow: none; border-radius: 0; display: flex; align-items: center; justify-content: center; overflow: visible; }
.td-fx-token.fg-fly .fg-fly-in { color: #fff; font-weight: 900; font-size: 1.2rem; min-width: 40px; height: 40px; padding: 0 8px; border-radius: 10px; display: flex;
  align-items: center; justify-content: center; box-shadow: inset 0 -3px 0 rgba(0,0,0,.22), 0 3px 6px rgba(0,0,0,.3); font-family: inherit; }
.game-factorgrab .pscore.td-fx-glow, .game-factorgrab .fg-panel.td-fx-glow { box-shadow: 0 0 0 4px var(--td-glow), 0 0 16px 3px color-mix(in srgb, var(--td-glow) 55%, transparent); }
.game-factorgrab .fg-tile.last-take::after { content: ''; position: absolute; inset: -5px; border: 3px solid #fff; border-radius: calc(var(--ts) * .22); }
.game-factorgrab .fg-tile.last-give::after { content: ''; position: absolute; inset: -5px; border: 3px dashed #fff; border-radius: calc(var(--ts) * .22); }
.game-factorgrab .fg-controls { min-height: 140px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.game-factorgrab .fg-preview { background: #fff8e3; border: 2px solid #d9b14a; border-radius: 14px; padding: 8px 14px; text-align: center; font-weight: 700; max-width: 560px; }
.game-factorgrab .fg-preview b.mine { color: var(--mc); }
.game-factorgrab .fg-preview b.theirs { color: var(--oc); }
.game-factorgrab .fg-toggle { display: inline-flex; align-items: center; gap: 8px; font-weight: 800; }
.game-factorgrab .fg-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-factorgrab .fg-summary { max-width: 560px; margin: 0 auto; text-align: left; }
.game-factorgrab .fg-summary p { margin-top: 6px; }
.rd-factorgrab { display: block; width: 100%; max-width: 440px; height: auto; margin: 10px auto; background: #fffdf8; border: 2px solid #e4dccd; border-radius: 14px; }
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-factorgrab *, .game-factorgrab *::before, .game-factorgrab *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
/* level badge (same look in every maths game) */
.game-factorgrab .lvl { display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px 3px 9px; border-radius: 999px; font-size: .82rem; font-weight: 800; white-space: nowrap; line-height: 1.5; }
.game-factorgrab .lvl.medium { background: #fbeccd; color: #6b4a00; }
.game-factorgrab .lvl.advanced { background: var(--rail); color: #fff; }
.game-factorgrab .lvl i { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
.game-factorgrab .lvl i b { width: 4px; border-radius: 1px; background: currentColor; opacity: .3; }
.game-factorgrab .lvl i b:nth-child(1) { height: 5px; } .game-factorgrab .lvl i b:nth-child(2) { height: 8px; } .game-factorgrab .lvl i b:nth-child(3) { height: 12px; }
.game-factorgrab .lvl.medium i b:nth-child(-n+2), .game-factorgrab .lvl.advanced i b { opacity: 1; }
`;

  // Manual diagram: numbers 1–10, Shakti (orange) takes 9, Appa (green) gets 1 and 3.
  const RULE_SVG = (() => {
    let s = '';
    for (let v = 1; v <= 10; v++) {
      const x = 12 + (v - 1) * 42;
      const fill = v === 9 ? '#e4572e' : (v === 1 || v === 3) ? '#2a9d8f' : '#f6e2bd';
      s += `<rect x="${x}" y="40" width="36" height="36" rx="7" fill="${fill}"/>`;
      s += `<text x="${x + 18}" y="64" text-anchor="middle" font-size="17" font-weight="800" fill="${fill === '#f6e2bd' ? '#4a2c10' : '#fff'}">${v}</text>`;
    }
    return `<svg class="rd-factorgrab" viewBox="0 0 440 150" role="img" aria-label="Example: Shakti takes 9, Appa gets its factors 1 and 3">
      <text x="220" y="20" text-anchor="middle" font-size="13" fill="#66707a">Shakti takes 9. Its factors 1 and 3 are still on the board.</text>
      ${s}
      <path d="M366 82 C 330 118, 150 118, 116 82" fill="none" stroke="#2a9d8f" stroke-width="3" marker-end="url(#rdfg-a)"/>
      <path d="M366 82 C 300 132, 60 132, 32 82" fill="none" stroke="#2a9d8f" stroke-width="3" marker-end="url(#rdfg-a)"/>
      <defs><marker id="rdfg-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#2a9d8f"/></marker></defs>
      <text x="220" y="145" text-anchor="middle" font-size="14" font-weight="800" fill="#23303a">Shakti scores 9. Appa scores 1 + 3 = 4.</text>
    </svg>`;
  })();

  TD.register({
    id: 'factorgrab',
    title: 'Factor Grab',
    icon: '➗',
    kind: 'board',
    players: '2 (or 1 vs iPad)',
    time: '15 min',
    skills: ['numbers', 'strategy'],
    blurb: 'Grab a number, but the other player gets all its factors. Biggest total wins.',
    coach: [
      'Which factors of this number are still on the board? Add them up. Is it worth it?',
      'Is 1 still on the board? What does that mean for the primes?',
      'Which number gives away the least compared with what you get?',
      'If you take this, which numbers will the other player be able to take next?',
      'Which numbers are stuck now, with no factors left? Who do they help?',
      'Can you take a number so that a big number the other player wants becomes stuck?',
    ],
    debrief: [
      'Which move gave away the most points? Would you make it again?',
      'What happened to the prime numbers in this game?',
      'Was it better to take big numbers early or late?',
      'How many numbers went to nobody at the end? Could someone have used them?',
    ],
    rules: `
    <h3>Goal</h3>
    <p class="goal">Finish with the biggest total of numbers.</p>
    <h3>Setting up</h3>
    <p>Two players share the iPad. Or play one against the iPad.</p>
    <p><b>Medium</b> uses the numbers 1 to 20. <b>Advanced</b> uses 1 to 36 or 1 to 48.</p>
    <p>A <b>factor</b> divides into a number with nothing left over. The factors of 12 are 1, 2, 3, 4 and 6.</p>
    <p>Sitting across a table? Pick <b>Face to face</b>. Each player gets a panel on their own side.</p>
    <p>First game? Tap <b>👀 Show me how</b> for a guided first turn.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap a number. It must still have a factor on the board.</li>
      <li>Read the yellow box. It shows what each player gets.</li>
      <li>Tap <b>Take</b>, or tap a different number instead.</li>
      <li>Your number turns your colour.</li>
      <li>The other player gets all its factors still on the board.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">When nobody can take a number, add up. The bigger total wins.</p>
    <h3>Example</h3>
    ${RULE_SVG}
    <ul>
      <li>Shakti taps 9. Its factors are 1 and 3.</li>
      <li>Both are still on the board, so Appa gets them.</li>
      <li>Shakti scores 9. Appa scores 1 + 3 = 4.</li>
      <li>Now 1 is gone too. From now on, 7 or 13 can never be taken.</li>
    </ul>
    <hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">
    <h3>Tips</h3>
    <ul>
      <li>1 is a factor of every number.</li>
      <li>A <b>prime</b> has only two factors: 1 and itself. 7 and 19 are primes.</li>
      <li>While 1 is free, a prime gives away only 1. Which prime is best?</li>
      <li>When 1 is gone, primes can never be taken.</li>
      <li>Add up what you give away first. Taking 12 can give away 16.</li>
      <li>A white dot marks the numbers you may take. The <b>Dots</b> button shows them for everyone, for one player, or for nobody.</li>
      <li>Numbers left at the end go to nobody.</li>
    </ul>
    <h3>Head starts</h3>
    <ul>
      <li>Pick <b>Head start</b> and the child's name. Her first take gives nothing away: its factors stay on the board.</li>
      <li>Type the child's name first. She goes first in game one.</li>
      <li>After that, players take turns going first.</li>
      <li>Set <b>Dots</b> to the child's name. Then only the child sees the dots.</li>
      <li>Against the iPad: it only looks one move ahead. Plan two.</li>
    </ul>
    <h3>The maths inside</h3>
    <p>Every move asks: what divides into this number? You also see why primes are special. Once 1 is gone, a prime has no factor left on the board.</p>
    <h3>Did you know?</h3>
    <p>The one-player game is called <b>Taxman</b>. The "taxman" takes your factors. Teachers often use it in class.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Leftover numbers go to the player who did not move last. Keep that score on paper.</li>
      <li>Play on paper. Write 1 to 20 and use two colours.</li>
    </ul>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-factorgrab')) document.head.appendChild(h('style', { id: 'css-factorgrab' }, CSS));
      const SAVE = 'factorgrab:game';
      let level = TD.store.get('factorgrab:level', 'medium');
      let advN = TD.store.get('factorgrab:advN', 36);
      let vsAI = TD.store.get('factorgrab:ai', false);
      // Who sees the dots: 'all', 'none' or one player's name. Older versions stored a true/false switch.
      let hintsFor = TD.store.get('factorgrab:hintsFor', TD.store.get('factorgrab:show', true) === false ? 'none' : 'all');
      let face = TD.store.get('factorgrab:face', false);
      // Head start, stored by name (the seat is a fallback when names are typed again).
      let hs = TD.store.get('factorgrab:hs', { name: null, seat: -1 });
      let guideNow = false, playGen = 0;
      const dropGuide = () => { if (TD.guideCancel) { TD.guideCancel(); return; } document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove()); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };
      let timers = [], onResize = null;
      const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
      let killPlay = null; // ends the last game's flights without letting them finish its turn
      const stopAll = () => {
        dropGuide();
        if (killPlay) { killPlay(); killPlay = null; }
        timers.forEach(clearTimeout); timers = [];
        if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
      };
      const seg = (options, value, onPick) => {
        const el = h('div', { class: 'seg' });
        options.forEach(([v, label]) => el.appendChild(h('button', { class: 'seg-btn' + (v === value ? ' on' : ''), onclick: () => onPick(v) }, label)));
        return el;
      };

      function setup() {
        stopAll();
        // Names typed but not started yet survive a tap on an option (each option redraws the setup screen).
        { const all = TD.names(); root.querySelectorAll('.setup .name-input').forEach((inp, i) => { if (inp.value.trim()) all[i] = inp.value.trim(); }); TD.saveNames(all); }
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.hist && saved.N) {
          root.appendChild(h('div', { class: 'card fg-resume' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players[0].name + ' and ' + saved.players[1].name + ', numbers 1 to ' + saved.N + ', ' + saved.hist.length + (saved.hist.length === 1 ? ' move' : ' moves') + ' so far.'),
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
            seg([[-1, 'Nobody']].concat(seats.map((i) => [i, nm[i]])), cur, (v) => { hs = v < 0 ? { name: null, seat: -1 } : { name: nm[v], seat: v }; TD.store.set('factorgrab:hs', hs); paintHs(live); }),
            h('p', { class: 'muted small mt' }, cur < 0 ? 'Every take gives its factors away.' : nm[cur] + '\'s first take gives nothing away. Its factors stay on the board.'));
        };
        paintHs();
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], level, (v) => { level = v; TD.store.set('factorgrab:level', v); setup(); }),
            level === 'advanced' ? h('div', { class: 'mt' }, seg([[36, '1 to 36'], [48, '1 to 48']], advN, (v) => { advN = v; TD.store.set('factorgrab:advN', v); setup(); })) : null,
            h('p', { class: 'muted small mt' }, LEVELS[level].desc)),
          h('div', null, h('h3', null, 'Play against'),
            seg([[false, 'Each other'], [true, 'The iPad']], vsAI, (v) => { vsAI = v; TD.store.set('factorgrab:ai', v); setup(); }),
            h('p', { class: 'muted small mt' }, vsAI ? 'The iPad grabs the best points right now. It never plans ahead.' : 'Two players take turns on this iPad.')),
          vsAI ? null : h('div', null, h('h3', null, 'How are you sitting?'),
            seg([[true, 'Face to face'], [false, 'Side by side']], face, (v) => { face = v; TD.store.set('factorgrab:face', v); setup(); }),
            h('p', { class: 'muted small mt' }, face ? 'Lay the iPad flat between you. The second name gets the top panel, turned to face them. The numbers turn to face whoever\'s turn it is.' : 'Both players look at the iPad from the same side.')),
          hsBox);
        const wrap = TD.playerSetup(root, { id: 'factorgrab', min: vsAI ? 1 : 2, max: vsAI ? 1 : 2, extra, onCount: (n, names) => paintHs(names), title: vsAI ? 'Who is playing the iPad?' : "Who's playing?" }, (ps) => {
          const players = vsAI ? [ps[0], { name: 'iPad', color: TD.COLORS[1], index: 1 }] : ps;
          let hsName = null;
          if (hs && hs.name != null) { const p = ps.find((x) => x.name === hs.name) || ps[hs.seat]; if (p) hsName = p.name; }
          play({ N: level === 'medium' ? 20 : advN, players, ai: vsAI ? 1 : -1, starter: 0, hist: [], face: !vsAI && face, hs: hsName });
        });
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { guideNow = true; wrap.querySelector('.btn.primary.big').click(); } }, '👀 Show me how')));
      }

      function play(cfg) {
        stopAll();
        TD.clear(root);
        const { N, players, ai, starter } = cfg;
        const hist = cfg.hist.slice();
        const gen = ++playGen;
        const hsI = cfg.hs ? players.findIndex((p, i) => i !== ai && p.name === cfg.hs) : -1;
        let sel = 0, confirming = false, thinking = false, msg = '', winAt = 0;
        const replayNow = () => replay(N, starter, hist, hsI);
        let st = replayNow();
        // True while player t still has their head start (their first take gives nothing away).
        const hsLeft = (t) => t === hsI && !hist.some((_, i) => ownerAt(i) === t);
        const ownerAt = (i) => (starter + i) % 2;
        const turnOf = () => ownerAt(hist.length);
        const scores = () => { const s = [0, 0]; for (let x = 1; x <= N; x++) if (st.owner[x] >= 0) s[st.owner[x]] += x; return s; };
        const isOver = () => legalMoves(st.owner, N).length === 0;
        const faceOn = !!cfg.face && ai < 0;
        const save = () => TD.store.set(SAVE, { N, players, ai, starter, hist, face: faceOn, hs: hsI >= 0 ? players[hsI].name : null });
        const isAITurn = () => ai >= 0 && turnOf() === ai;

        const bar = TD.scorebar(players);
        const banner = TD.turnBanner();
        const status = h('div', { class: 'fg-status' });
        const grid = h('div', { class: 'fg-grid' });
        const board = h('div', { class: 'fg-board' }, grid);
        const controls = h('div', { class: 'fg-controls' });
        const over = h('div', { class: 'game-over hidden' });
        const lv = N === 20 ? 'medium' : 'advanced';
        const statusRow = h('div', { class: 'fg-statusrow' },
          h('span', { class: 'lvl ' + lv }, h('i', null, h('b'), h('b'), h('b')), (lv === 'medium' ? 'Medium' : 'Advanced') + ' · 1 to ' + N), status);
        // Face to face: players[1] sits across the table and gets the top panel, turned 180°. The active player's
        // panel holds the status line and the buttons; the other shows whose turn it is.
        const panels = faceOn ? [0, 1].map((i) => {
          const score = h('b', null, '0'), tag = h('span', { class: 'yt' }, 'Your turn'), slot = h('div', { class: 'fg-pslot' });
          const wait = h('div', { class: 'fg-wait' });
          const el = h('div', { class: 'fg-panel' + (i === 1 ? ' far' : ''), style: '--pc:' + players[i].color }, h('div', { class: 'fg-phead' }, players[i].name, tag, score), slot);
          return { el, score, tag, slot, wait };
        }) : null;
        if (faceOn) root.appendChild(h('div', { class: 'fg-play face' }, panels[1].el, board, panels[0].el, over));
        else root.appendChild(h('div', { class: 'fg-play' }, bar, banner, statusRow, board, controls, over));

        const tiles = [];
        // Face to face: every number is underlined, and the labels turn to face the player whose turn it is.
        if (faceOn) grid.classList.add('face');
        for (let x = 1; x <= N; x++) {
          const b = h('button', { class: 'fg-tile', 'aria-label': 'Number ' + x, onclick: () => tap(x) }, h('span', null, String(x)));
          tiles[x] = b; grid.appendChild(b);
        }
        function paintPanels(t, over_) {
          if (!faceOn) return;
          const sc = scores();
          panels.forEach((P, i) => {
            P.score.textContent = sc[i];
            const on = !over_ && i === t;
            P.el.classList.toggle('on', on);
            P.tag.style.visibility = on ? '' : 'hidden';
            TD.clear(P.slot);
            if (on) { if (!sel || msg) P.slot.appendChild(status); P.slot.appendChild(controls); }
            else { P.wait.textContent = over_ ? status.textContent : players[t].name + ' is choosing a number. Help them check the factors.'; P.slot.appendChild(P.wait); }
          });
        }

        function fit() {
          const W = Math.min(root.clientWidth || window.innerWidth - 32, 900) - 24;
          const top = board.getBoundingClientRect().top + window.scrollY;
          const sideBySide = faceOn && window.matchMedia('(min-aspect-ratio: 5/4) and (min-width: 900px)').matches;
          const below = faceOn ? (sideBySide ? 0 : panels[0].el.offsetHeight + 8) : (window.innerWidth <= 520 ? 168 : 148) + 12;
          const H = Math.max(200, window.innerHeight - top - 24 - below);
          const Wa = sideBySide ? W - 2 * 236 : W;
          const opts = { 20: [5, 4, 10], 36: [6, 9, 4, 12], 48: [8, 6, 12] }[N] || [Math.ceil(Math.sqrt(N))];
          let best = 0, bc = opts[0], bg = 8;
          for (const c of opts) {
            const r = Math.ceil(N / c);
            const gap = c >= 8 ? 6 : 8;
            const s = Math.min((Wa - gap * (c - 1)) / c, (H - gap * (r - 1)) / r, 136);
            if (s > best + 0.5) { best = s; bc = c; bg = gap; }
          }
          best = Math.max(40, Math.floor(best));
          grid.style.gridTemplateColumns = `repeat(${bc}, ${best}px)`;
          grid.style.setProperty('--ts', best + 'px');
          grid.style.setProperty('--gap', bg + 'px');
        }

        function paint() {
          const over_ = isOver(), t = turnOf();
          const lastI = hist.length - 1;
          const lastX = lastI >= 0 ? hist[lastI] : 0, lastG = lastI >= 0 ? st.given[lastI] : [];
          const give = sel && !hsLeft(t) ? freeFactors(st.owner, sel) : [];
          const legal = new Set(legalMoves(st.owner, N));
          const showMoves = hintsOn(t);
          grid.style.setProperty('--oc', players[1 - t].color);
          for (let x = 1; x <= N; x++) {
            const b = tiles[x], o = st.owner[x];
            const cls = ['fg-tile'];
            if (o >= 0) {
              cls.push('own');
              b.style.setProperty('--pc', players[o].color);
              if (x === lastX && !over_) cls.push('last-take');
              if (lastG.includes(x) && !over_) cls.push('last-give');
            } else {
              b.style.removeProperty('--pc');
              if (over_) cls.push('gone');
              if (x === sel) cls.push('sel');
              if (give.includes(x)) cls.push('give');
              else if (!over_ && showMoves && !isAITurn()) cls.push(legal.has(x) ? 'legal' : 'stuck');
            }
            b.className = cls.join(' ');
            b.disabled = over_ || o >= 0 || thinking || isAITurn();
          }
          if (faceOn) grid.classList.toggle('flip', !over_ && t === 1);
          const sc = scores();
          bar.update(sc, over_ ? -1 : t);
          paintPanels(t, over_);
          if (over_) return;
          banner.set(players[t], thinking ? 'The iPad is choosing…' : players[t].name + "'s turn: tap a number");
          const them = players[1 - t].name;
          if (msg) status.textContent = msg;
          else if (thinking) status.textContent = 'Wait for the iPad to take a number.';
          else if (sel) status.textContent = 'Tap Take ' + sel + ', or tap another number.';
          else if (lastX) status.textContent = players[ownerAt(lastI)].name + ' took ' + lastX + '. ' + (lastG.length ? players[1 - ownerAt(lastI)].name + ' got ' + lastG.join(', ') + '.' : 'Head start: its factors stay on the board.') + ' Now tap a number.';
          else if (hsLeft(t)) status.textContent = 'Head start: ' + players[t].name + '\'s first take gives nothing away. Tap a number.';
          else status.textContent = 'Tap a number to take it. ' + them + ' gets its factors.';
          drawControls();
        }

        // Dots can be on for everyone, for one player, or for nobody. Tied to the name, so swapping seats is fine.
        const humans = players.filter((_, i) => i !== ai);
        const knownHint = () => hintsFor === 'all' || hintsFor === 'none' || humans.some((p) => p.name === hintsFor);
        const hintsOn = (pi) => (knownHint() ? hintsFor === 'all' || hintsFor === players[pi].name : true);
        const hintsLabel = () => (!knownHint() || hintsFor === 'all' ? (ai >= 0 ? 'on' : 'everyone') : hintsFor === 'none' ? (ai >= 0 ? 'off' : 'nobody') : hintsFor);
        function cycleHints() {
          const order = ai >= 0 ? ['all', 'none'] : ['all', players[0].name, players[1].name, 'none'];
          const k = order.indexOf(knownHint() ? hintsFor : 'all');
          hintsFor = order[(k + 1) % order.length];
          TD.store.set('factorgrab:hintsFor', hintsFor);
          paint();
        }

        function drawControls() {
          TD.clear(controls);
          const t = turnOf();
          if (sel) {
            const free = hsLeft(t);
            const give = free ? [] : freeFactors(st.owner, sel);
            const g = sum(give), diff = sel - g;
            const box = h('div', { class: 'fg-preview', style: '--mc:' + players[t].color + ';--oc:' + players[1 - t].color },
              free ? h('div', null, players[t].name + ' takes ', h('b', { class: 'mine' }, String(sel)), '. Head start: ' + players[1 - t].name + ' gets nothing this time.')
                : h('div', null, players[t].name + ' takes ', h('b', { class: 'mine' }, String(sel)), '. ',
                  players[1 - t].name + ' gets ', h('b', { class: 'theirs' }, give.join(' + ') + (give.length > 1 ? ' = ' + g : '')), '.'),
              // The trade in one line: what each player adds to their score.
              h('div', { class: 'fg-net' }, h('b', { class: 'mine' }, players[t].name + ' +' + sel), ', ', h('b', { class: 'theirs' }, players[1 - t].name + ' +' + g), ': ',
                diff === 0 ? 'even' : (diff > 0 ? players[t].name : players[1 - t].name) + ' gains ' + Math.abs(diff) + ' more'));
            controls.appendChild(box);
            if (!thinking) controls.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn primary', onclick: () => commit(sel) }, 'Take ' + sel),
              h('button', { class: 'btn ghost', onclick: () => { sel = 0; paint(); } }, 'Cancel')));
            return;
          }
          if (confirming) {
            controls.appendChild(h('div', { class: 'row center' },
              h('b', null, 'Take back the last move?'),
              h('button', { class: 'btn primary', onclick: undo }, 'Yes, take it back'),
              h('button', { class: 'btn ghost', onclick: () => { confirming = false; drawControls(); } }, 'No')));
            return;
          }
          const humanMoves = hist.some((_, i) => ownerAt(i) !== ai);
          const toggle = h('button', { class: 'btn ghost fg-toggle', onclick: cycleHints }, (hintsFor === 'none' ? '○' : '●') + ' Dots: ' + hintsLabel());
          controls.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn ghost', disabled: !humanMoves || thinking, onclick: () => { confirming = true; drawControls(); } }, '↶ Take back'),
            toggle));
        }

        // Moves are seen: the number taken flies to its taker's score, its factors fly to the other player's score,
        // and both scores roll up. A tap while numbers fly finishes the flight first, so no tap acts on a stale board.
        let pending = null;
        killPlay = () => { pending = null; if (TD.fx) TD.fx.skip(); };
        const hurry = () => { if (!pending) return; const f = pending; pending = null; if (TD.fx) TD.fx.skip(); f(); };
        const scoreEl = (i) => (faceOn ? panels[i].score : bar.querySelectorAll('.pscore b')[i]);
        const scoreBox = (i) => (faceOn ? panels[i].el : bar.querySelectorAll('.pscore')[i]);
        function fly(x, i, delay) {
          const col = players[i].color;
          return TD.fx.wait(delay).then(() => TD.fx.arc({ html: '<span class="fg-fly-in" style="background:' + col + (faceOn && i === 1 ? ';transform:rotate(180deg)' : '') + '">' + x + '</span>', size: 44, cls: 'fg-fly' },
            tiles[x], scoreEl(i), { duration: 0.45, height: 36, scale: 1.08 }));
        }

        function tap(x) {
          hurry();
          if (thinking || isAITurn() || isOver()) return;
          confirming = false;
          if (st.owner[x] >= 0) return;
          if (!isLegal(st.owner, x)) {
            sel = 0;
            msg = x === 1 ? 'Nobody can take 1. It has no smaller factor. Tap another number.'
              : x + ' has no factors left on the board. Tap another number.';
            paint();
            if (TD.fx) TD.fx.shake(tiles[x], { sound: 'nope' });
            return;
          }
          msg = '';
          sel = x;
          if (TD.sound) TD.sound('tap');
          paint();
        }

        function commit(x) {
          hurry();
          if (!isLegal(st.owner, x)) return;
          const from = hist.length, taker = turnOf();
          const before = scores();
          hist.push(x);
          st = replayNow();
          sel = 0; msg = '';
          const over_ = isOver();
          if (over_) { TD.store.del(SAVE); winAt = performance.now(); } else save();
          paint();
          const given = st.given[from];
          const done = () => { [0, 1].forEach((i) => { scoreEl(i).textContent = scores()[i]; }); if (over_) finish(); else maybeAI(); };
          if (!TD.fx) { done(); return; }
          pending = done;
          // The scores wait at their old values until the numbers land.
          [0, 1].forEach((i) => { scoreEl(i).textContent = before[i]; });
          const gap = Math.min(0.09, 0.4 / Math.max(1, given.length));
          const mine = fly(x, taker, 0).then(() => { if (pending !== done) return null; if (TD.sound) TD.sound('place'); return TD.fx.count(scoreEl(taker), before[taker], before[taker] + x, { duration: 0.3 }); });
          const theirs = Promise.all(given.map((d, k) => fly(d, 1 - taker, 120 + k * gap * 1000)))
            .then(() => (pending !== done || !given.length ? null : TD.fx.count(scoreEl(1 - taker), before[1 - taker], before[1 - taker] + sum(given), { duration: 0.3 })));
          const land = () => { if (pending === done) { pending = null; done(); } };
          Promise.all([mine, theirs]).then(land);
          // If animation frames are slow (Low Power Mode, a throttled tab), the game goes on anyway.
          later(land, 1500);
        }

        function undo() {
          hurry();
          confirming = false;
          if (ai >= 0) { while (hist.length) { const who = ownerAt(hist.length - 1); hist.pop(); if (who !== ai) break; } }
          else hist.pop();
          st = replayNow();
          sel = 0; msg = '';
          if (TD.sound) TD.sound('slide');
          save();
          paint();
          maybeAI();
        }

        function maybeAI() {
          if (!isAITurn() || isOver()) return;
          thinking = true; paint();
          later(() => {
            sel = aiPick(st.owner, N);
            paint();
            later(() => { thinking = false; commit(sel); }, 1300);
          }, 600);
        }

        function finish() {
          TD.store.del(SAVE);
          paint();
          const sc = scores();
          const left = []; for (let x = 1; x <= N; x++) if (st.owner[x] === -1) left.push(x);
          let title, color;
          if (sc[0] === sc[1]) { title = 'A draw: ' + sc[0] + ' each'; banner.set(null, title); color = '#1f4e5f'; }
          else {
            const w = sc[0] > sc[1] ? 0 : 1;
            title = players[w].name + ' wins!';
            banner.set(players[w], players[w].name + ' wins, ' + sc[w] + ' to ' + sc[1 - w]);
            color = players[w].color;
          }
          status.textContent = sc[0] === sc[1] ? 'No number left has a factor on the board. The totals are equal.'
            : 'No number left has a factor on the board. ' + title.replace('!', ', ') + sc[sc[0] > sc[1] ? 0 : 1] + ' to ' + sc[sc[0] > sc[1] ? 1 : 0] + '.';
          TD.clear(controls);
          controls.classList.add('hidden');
          paintPanels(-1, true);
          if (faceOn && sc[0] !== sc[1]) panels[sc[0] > sc[1] ? 0 : 1].el.classList.add('on');
          let sub = players[0].name + ' ' + sc[0] + ', ' + players[1].name + ' ' + sc[1] + '. Leftovers for nobody: ' + (left.length ? left.join(', ') + ' (' + sum(left) + ')' : 'none') + '.';
          if (hsI >= 0) sub += ' Head start: ' + players[hsI].name + '\'s first take gave nothing away.';
          const w = sc[0] === sc[1] ? null : players[sc[0] > sc[1] ? 0 : 1];
          const endLen = hist.length;
          // Questions that fit the game just played.
          const own = TD.shuffle(TD.get('factorgrab').debrief.slice());
          if (hsI >= 0) own.splice(1, 0, 'Was the head start fair? Should ' + players[hsI].name + ' keep it next time?');
          if (ai >= 0) own.splice(1, 0, 'The iPad only looks one move ahead. Where did that cost it points?');
          let shown = false;
          const card = () => {
            if (shown || gen !== playGen || !root.isConnected || !isOver() || hist.length !== endLen) return;
            shown = true;
            TD.gameOver({ title, sub, color, winner: w, players, questions: own.concat(TD.shuffle(TD.DEBRIEF)) });
          };
          if (TD.fx && w && !resumed) {
            const box = scoreBox(players.indexOf(w));
            TD.fx.glowLine([box], w.color, { sound: 'chime' });
            TD.fx.burst(box, w.color);
            TD.fx.wait(900).then(card);
            // The card comes within 2.5 s of the last take even if a tween stalls.
            later(card, Math.max(300, 2500 - (winAt ? performance.now() - winAt : 0)));
          } else card();
          const listOf = (p) => { const a = []; for (let x = 1; x <= N; x++) if (st.owner[x] === p) a.push(x); return a; };
          TD.clear(over);
          over.classList.remove('hidden');
          // Buttons first, so Play again is on screen on a phone; the summary and the move list follow.
          over.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => play({ N, players, ai, starter: 1 - starter, hist: [], face: faceOn, hs: hsI >= 0 ? players[hsI].name : null }) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players')));
          // Move by move: what each take gave away. The biggest give-away is marked only when someone asks.
          const rows = hist.map((x, i) => {
            const p = ownerAt(i), g = st.given[i], gv = sum(g);
            const txt = players[p].name + ' took ' + x + ' → ' + (g.length ? players[1 - p].name + ' got ' + g.join(' + ') + (g.length > 1 ? ' = ' + gv : '') : (p === hsI ? 'head start, nothing given' : 'nothing'))
              + ' (' + (x - gv >= 0 ? '+' : '−') + Math.abs(x - gv) + ')';
            return { li: h('li', null, txt), gv };
          });
          const maxG = Math.max(0, ...rows.map((r) => r.gv));
          const which = h('button', { class: 'btn ghost mt', onclick: () => { rows.forEach((r) => r.li.classList.toggle('big', r.gv === maxG && maxG > 0)); which.remove(); } }, 'Which take gave away the most?');
          over.appendChild(h('div', { class: 'card fg-summary mt' },
            players.map((p, i) => h('p', null, h('b', { style: 'color:' + p.color }, p.name + ': ' + sc[i]), ' (' + listOf(i).join(', ') + ')')),
            h('p', { class: 'muted' }, 'Nobody: ' + (left.length ? left.join(', ') + ' = ' + sum(left) : 'none')),
            hsI >= 0 ? h('p', { class: 'fg-hsnote' }, 'Head start: ' + players[hsI].name + '\'s first take gave nothing away.') : null,
            h('details', { class: 'fg-moves' }, h('summary', null, 'Move by move (' + hist.length + ')'), h('ol', null, rows.map((r) => r.li)), which)));
        }

        onResize = () => { if (root.isConnected) fit(); };
        window.addEventListener('resize', onResize);
        paint();
        fit();
        let resumed = isOver();
        if (isOver()) finish();
        else if (!hist.length && !isAITurn()) {
          if (guideNow) { guideNow = false; runGuide(); } else TD.offerGuide('factorgrab', runGuide);
        } else maybeAI();
        resumed = false;

        // Guided first turn: take 9, see 1 + 3 go to the other player. 9, 3 and 1 are on the board at every level.
        function runGuide() {
          const a = players[turnOf()].name, b = ai >= 0 ? 'the iPad' : players[1 - turnOf()].name;
          TD.guide([
            { target: () => tiles[9], text: a + ': tap 9.' },
            { target: () => controls.querySelector('.fg-preview'), next: true, text: hsLeft(turnOf()) ? 'The factors of 9 are 1 and 3. Head start: this time they stay on the board, so ' + b + ' gets nothing.'
              : 'The factors of 9 are 1 and 3. They are still on the board, so ' + b + ' gets them: 1 + 3 = 4.' },
            { target: () => controls.querySelector('.btn.primary'), text: 'Tap Take 9. You score 9.' },
            { next: true, text: ai >= 0 ? 'Now the iPad takes a number, and you get its factors. Then it is your go again.'
              : 'Now ' + b + ' takes a number, and ' + a + ' gets its factors. ' + b + ', your go.' },
          ], { id: 'factorgrab' });
        }
      }

      setup();
      return stopAll;
    },
  });

  TD._factorgrab = { replay, legalMoves, isLegal, freeFactors, aiPick, divisorsOf };
})();
