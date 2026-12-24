// games/gridhunt.js — Grid Hunt: find a hidden treasure on a coordinate grid. 2–3 players, pass the iPad.
// Medium: 0..10 on both axes, clue = hotter/colder plus steps along the streets (taxicab distance).
// Advanced: -10..10, clue = exact steps, or straight-line distance rounded to 1 decimal.
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  // ---------- pure helpers (exposed for tests) ----------
  const steps = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  const sq = (a, b) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
  // Clue value stored as an integer: steps, or the squared straight-line distance.
  const clueVal = (metric, a, b) => (metric === 'line' ? sq(a, b) : steps(a, b));
  function showDist(metric, v) {
    if (metric !== 'line') return v + (v === 1 ? ' step' : ' steps');
    const r = Math.round(Math.sqrt(v));
    if (r * r === v) return String(r);
    return (Math.round(Math.sqrt(v) * 10) / 10).toFixed(1);
  }
  function parsePoint(text) {
    const t = String(text).replace(/[−–—]/g, '-');
    const m = t.match(/^\s*\(?\s*(-?\d{1,3})\s*(?:,|\s)\s*(-?\d{1,3})\s*\)?\s*$/);
    return m ? { x: parseInt(m[1], 10), y: parseInt(m[2], 10) } : null;
  }
  // All grid points that fit every clue so far.
  function candidates(G) {
    const out = [];
    for (let x = G.min; x <= G.max; x++) for (let y = G.min; y <= G.max; y++) {
      const p = { x, y };
      if (G.guesses.every((g) => clueVal(G.metric, g, p) === g.d)) out.push(p);
    }
    return out;
  }
  const fmtPt = (p) => '(' + String(p.x).replace('-', '−') + ', ' + String(p.y).replace('-', '−') + ')';

  // ---------- rules diagram ----------
  function rulesSvg() {
    const c = 34, L = 30, T = 12, n = 6;
    const X = (x) => L + x * c, Y = (y) => T + (n - y) * c;
    let s = `<svg class="rd-gridhunt" viewBox="0 0 270 260" role="img" aria-label="A guess 5 steps from the treasure">
      <rect x="${L - 10}" y="${T - 10}" width="${n * c + 20}" height="${n * c + 20}" rx="10" fill="#f3e5c4" stroke="#b08a50"/>`;
    for (let i = 0; i <= n; i++) {
      s += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(n)}" stroke="#c9ad7a"/><line x1="${X(0)}" y1="${Y(i)}" x2="${X(n)}" y2="${Y(i)}" stroke="#c9ad7a"/>`;
      s += `<text x="${X(i)}" y="${Y(0) + 26}" text-anchor="middle" class="rd-n">${i}</text><text x="${X(0) - 18}" y="${Y(i) + 5}" text-anchor="middle" class="rd-n">${i}</text>`;
    }
    // diamond of radius 5 around (1,2), clipped
    s += `<clipPath id="rdgh-clip"><rect x="${X(0)}" y="${Y(n)}" width="${n * c}" height="${n * c}"/></clipPath>
      <polygon clip-path="url(#rdgh-clip)" points="${X(6)},${Y(2)} ${X(1)},${Y(7)} ${X(-4)},${Y(2)} ${X(1)},${Y(-3)}" fill="rgba(228,87,46,.08)" stroke="#e4572e" stroke-width="2" stroke-dasharray="6 5"/>
      <polyline points="${X(1)},${Y(2)} ${X(4)},${Y(2)} ${X(4)},${Y(4)}" fill="none" stroke="#2a9d8f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${X(1)}" cy="${Y(2)}" r="9" fill="#e4572e" stroke="#fff" stroke-width="2"/>
      <text x="${X(1) + 12}" y="${Y(2) - 12}" class="rd-b" style="fill:#e4572e">(1, 2): 5 steps</text>
      <text x="${X(4)}" y="${Y(4) + 6}" text-anchor="middle" font-size="18">💰</text>
      <text x="${X(4) + 4}" y="${Y(4) - 14}" class="rd-b">(4, 4)</text>
    </svg>`;
    return s;
  }

  const RULES = `
    <h3>Goal</h3>
    <p class="goal">Dig on the hidden treasure before anyone else. When a player hides it, hide it well, then find the other treasures in few digs.</p>
    <h3>Setting up</h3>
    <p>You need this iPad and 2 or 3 players. Choose who hides the treasure: <b>The iPad</b> or <b>A player</b>.</p>
    <p><b>Medium</b>: the map goes from 0 to 10. <b>Advanced</b>: it goes from −10 to 10, with negative numbers.</p>
    <p>A point has two numbers, like (3, 7). These are its <b>coordinates</b>. The first number (<b>x</b>) says how far across. The second (<b>y</b>) says how far up.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Read the clues on the map and in the list.</li>
      <li>Tap a point on the map. The arrow buttons move it one step.</li>
      <li>Tap <b>Dig here</b>.</li>
      <li>The iPad says how many <b>steps</b> away the treasure is. Steps go along the lines, like streets.</li>
      <li>In Medium it also says <b>hotter</b> (closer than the last guess) or <b>colder</b> (farther).</li>
    </ol>
    <p>Then the next player digs. Everyone can use everyone's clues.</p>
    <p>First time? Tap <b>Show me how</b> on the setup screen for one guided dig.</p>
    <h3>How to win</h3>
    <p class="win"><b>The iPad hides</b>: 3 treasures. Find one to win it. Most treasures wins.</p>
    <p><b>A player hides</b>: you take turns to hide one. The hider scores 1 point per guess. Most points wins.</p>
    <h3>Example</h3>
    ${rulesSvg()}
    <ul>
      <li>The treasure is at (4, 4). Shakti digs at (1, 2).</li>
      <li>From (1, 2) to (4, 4) is 3 steps across and 2 steps up.</li>
      <li>3 + 2 = 5, so the iPad says "5 steps".</li>
      <li>The dashed diamond shows every point 5 steps from (1, 2). The treasure is on it.</li>
    </ul>
    <hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">
    <h3>Tips</h3>
    <ul>
      <li>Leave the diamonds on. Where two diamonds cross, the treasure might be.</li>
      <li>Try a first guess in a corner, then in the middle. Which leaves fewer places?</li>
      <li>Stuck? Tap <b>Hint</b> for a question. Tap again to see every place that fits.</li>
      <li>Everyone shares the clues. Will your miss tell the next player where to dig?</li>
      <li>In Advanced you can type a point, like (−3, 4), and tap Go.</li>
    </ul>
    <h3>Head starts</h3>
    <p>On the setup screen, pick a name under <b>Head start</b>. That player digs twice before anyone else on every treasure. The end screen says who had it.</p>
    <p>You can also tap <b>Hints for</b> until it shows the child's name. Then only she can use Hint.</p>
    <h3>The maths inside</h3>
    <p>Steps from (a, b) to (c, d) = steps across + steps up. All the points the same number of steps away make a diamond, not a circle.</p>
    <p>Advanced can use <b>Straight line</b> clues instead. That is how a bird flies. Square the steps across, square the steps up, add them, then take the square root. This is called Pythagoras. All the points the same straight-line distance away make a circle.</p>
    <h3>Did you know?</h3>
    <p>Steps-along-the-streets distance is also called "Manhattan distance", after the streets of New York. Coordinates like (3, 7) are named after René Descartes. He was a French thinker who lived about 400 years ago.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Hotter or colder only: one player hides the numbers with a finger. Only say "hotter" or "colder". Is it much harder?</li>
      <li>Play on paper: draw a 0 to 10 grid each, hide a treasure and give clues out loud.</li>
    </ul>`;

  TD.register({
    id: 'gridhunt',
    title: 'Grid Hunt',
    icon: '🗺️',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    blurb: 'Dig for treasure on a map. Every miss tells you how far away it is.',
    rules: RULES,
    skills: ['logic', 'numbers'],
    coach: [
      'The last clue gives a distance. Point to three places that are exactly that far from the guess.',
      'Which places fit every clue so far? Can you count them?',
      'Where could you dig to learn the most, even if you miss?',
      'Is there a part of the map you can rule out? Why?',
      'What shape do all the places at the same distance make?',
      'Hider: where would be hardest to find? Why?',
      'Everyone shares the clues. If you miss here, will the next player know exactly where to dig?',
    ],
    debrief: [
      'Which clue helped you most? Why?',
      'Was there a moment you knew exactly where the treasure was? How did you know?',
      'Which first guess was best: a corner, an edge or the middle?',
      'Hiders: was your hiding place a good one? What made it hard to find?',
    ],
    _test: { steps, sq, clueVal, showDist, parsePoint, candidates },

    mount(root) {
      const { h } = TD;
      const SAVE = 'gridhunt:game';
      let level = TD.store.get('gridhunt:level', 'medium');
      let mode = TD.store.get('gridhunt:mode', 'ipad');
      let metric = TD.store.get('gridhunt:metric', 'steps');
      let shapes = TD.store.get('gridhunt:shapes', 'all');
      // Who may use the Hint button: 'all' | 'none' | a player's name.
      let hintsFor = TD.store.get('gridhunt:hintsFor', 'all');
      // Head start: the setup row (seat) whose name digs twice first on every treasure (-1 nobody).
      let headSlot = TD.store.get('gridhunt:headSlot', -1);
      let headFor = null;
      let guideNow = false;
      let token = { dead: false };
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove());
      const dropGuide = () => { if (TD.guideCancel) TD.guideCancel(); else { dropOffer(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); } };
      injectCss();

      function seg(options, value, onPick) {
        const el = h('div', { class: 'seg' });
        const draw = (v) => {
          TD.clear(el);
          options.forEach(([k, label]) => el.appendChild(h('button', { class: 'seg-btn' + (k === v ? ' on' : ''), onclick: () => { onPick(k); draw(k); } }, label)));
        };
        draw(value);
        return el;
      }

      function setup() {
        token.dead = true; token = { dead: false };
        dropGuide();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && !saved.over) {
          root.appendChild(h('div', { class: 'card gh-resume' },
            h('h2', null, 'Finish your last hunt?'),
            h('p', null, 'Treasure ' + (saved.round + 1) + ' of ' + saved.rounds + '. ' + saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(', ') + '.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        // "Head start: Nobody / name / name": the buttons read the names as they are typed. The game keeps the name.
        const headSeg = h('div', { class: 'seg' }), headNote = h('p', { class: 'muted small mt' });
        let wrap0 = null;
        const liveNames = () => {
          const ins = wrap0 ? Array.from(wrap0.querySelectorAll('.name-input')) : [];
          const savedN = TD.names();
          return ins.length ? ins.map((x, i) => x.value.trim() || savedN[i] || 'Player ' + (i + 1)) : savedN.slice(0, 3);
        };
        const drawHead = () => {
          wrap0 = root.querySelector('.setup.card:not(.gh-resume)') || wrap0;
          const names = liveNames();
          if (headSlot >= names.length) headSlot = -1;
          TD.clear(headSeg);
          [[-1, 'Nobody']].concat(names.map((n, i) => [i, n])).forEach(([v, label]) => headSeg.appendChild(h('button', {
            class: 'seg-btn' + (headSlot === v ? ' on' : ''), onclick: () => { headSlot = v; TD.store.set('gridhunt:headSlot', v); drawHead(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:12px;height:12px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          headNote.textContent = headSlot < 0 ? 'Tap a name: that player digs twice before anyone else on every treasure. A good head start for a child.'
            : names[headSlot] + ' digs twice before anyone else on every treasure.';
        };
        const metricBox = h('div', { class: level === 'advanced' ? '' : 'hidden' }, h('h3', null, 'Clue'),
          seg([['steps', 'Steps along the streets'], ['line', 'Straight line']], metric, (v) => { metric = v; TD.store.set('gridhunt:metric', v); }),
          h('p', { class: 'muted small mt' }, 'Steps: walk along the lines. Straight line: how a bird flies.'));
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium: 0 to 10'], ['advanced', 'Advanced: −10 to 10']], level, (v) => {
              level = v; TD.store.set('gridhunt:level', v); metricBox.classList.toggle('hidden', v !== 'advanced');
            }),
            h('p', { class: 'muted small mt' }, 'Medium gives hotter or colder clues. Advanced adds negative numbers.')),
          metricBox,
          h('div', null, h('h3', null, 'Who hides the treasure?'),
            seg([['ipad', 'The iPad'], ['player', 'A player']], mode, (v) => { mode = v; TD.store.set('gridhunt:mode', v); }),
            h('p', { class: 'muted small mt' }, 'The iPad: 3 treasures, and the finder wins each one. A player: take turns to hide; the hider scores 1 point per guess.')),
          h('div', null, h('h3', null, 'Head start'), headSeg, headNote),
          h('div', { class: 'row' },
            h('button', { class: 'btn ghost', onclick: () => { guideNow = true; wrap.querySelector('.btn.primary.big').click(); } }, '👀 Show me how'),
            h('span', { class: 'muted small' }, 'Starts the game with one guided dig.')));
        const wrap = TD.playerSetup(root, { id: 'gridhunt', min: 2, max: 3, extra }, (ps) => {
          headFor = headSlot >= 0 && ps[headSlot] ? ps[headSlot].name : null;
          play(ps, null);
        });
        // Typing a name or changing the number of players redraws the head-start buttons.
        wrap.addEventListener('input', drawHead);
        wrap.addEventListener('click', () => setTimeout(drawHead, 0));
        drawHead();
      }

      function newRound(G) {
        const n = G.players.length;
        G.guesses = []; G.found = null;
        const first = (G.starter + G.round) % n;
        if (G.mode === 'player') {
          G.hider = first; G.turn = (first + 1) % n; G.phase = 'hide'; G.treasure = null;
        } else {
          G.hider = -1; G.turn = first; G.phase = 'guess';
          G.treasure = { x: G.min + TD.rand(G.max - G.min + 1), y: G.min + TD.rand(G.max - G.min + 1) };
        }
        const hs = headIdx(G);
        if (hs >= 0 && hs !== G.hider) G.turn = hs;
      }
      // The player with the head start this treasure (-1: nobody, or they are hiding it).
      function headIdx(G) {
        if (!G.headFor) return -1;
        const i = G.players.findIndex((p) => p.name === G.headFor);
        return i >= 0 && i !== G.hider ? i : -1;
      }

      function play(players, saved) {
        token.dead = true; token = { dead: false };
        const my = token;
        dropGuide();
        TD.clear(root);
        let G = saved;
        if (!G) {
          const adv = level === 'advanced';
          G = { players, level, mode, metric: adv ? metric : 'steps', min: adv ? -10 : 0, max: 10, starter: 0,
            rounds: mode === 'player' ? players.length : 3, round: 0, scores: players.map(() => 0), over: false, headFor };
          newRound(G);
        }
        G.players = players;
        if (!G.log) G.log = []; // one entry per treasure found (older saves have none)
        let freshGuide = !saved;
        const adv = G.level === 'advanced';
        const save = () => (G.over ? TD.store.del(SAVE) : TD.store.set(SAVE, G));
        let sel = { x: Math.round((G.min + G.max) / 2), y: Math.round((G.min + G.max) / 2) };
        let hint = 0;
        // A dig is saved at once, then shown (the mark lands, the clue shape spreads out). Taps wait for it.
        const fx = TD.fx;
        let showing = false, lastDig = 0;
        save();

        // --- geometry ---
        const VB = 700, L = 66, T = 40, SIZE = 596;
        const span = G.max - G.min, cell = SIZE / span;
        const X = (x) => L + (x - G.min) * cell, Y = (y) => T + (G.max - y) * cell;
        const el = (tag, attrs, parent) => {
          const e = document.createElementNS(NS, tag);
          for (const k in attrs) e.setAttribute(k, attrs[k]);
          if (parent) parent.appendChild(e);
          return e;
        };
        const svg = el('svg', { viewBox: `0 0 ${VB} ${VB}`, class: 'gh-svg' + (adv ? ' adv' : ''), role: 'img', 'aria-label': 'Treasure map' });
        svg.innerHTML = baseMap();
        const gShapes = el('g', { 'clip-path': 'url(#gh-clip)' }, svg);
        const gCands = el('g', {}, svg);
        const gMarks = el('g', {}, svg);
        const gSel = el('g', { 'pointer-events': 'none' }, svg);
        const gTreasure = el('g', { 'pointer-events': 'none' }, svg);
        let gMeet = null;

        function baseMap() {
          let s = `<defs>
            <radialGradient id="gh-parch" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#fbf1d6"/><stop offset=".65" stop-color="#f1deb0"/><stop offset="1" stop-color="#d9b97a"/></radialGradient>
            <filter id="gh-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .15  0 0 0 .10 0"/></filter>
            <filter id="gh-stain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .38  0 0 0 0 .16  0 0 0 .55 -.18"/></filter>
            <filter id="gh-drop" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#3b2a10" flood-opacity=".45"/></filter>
            <clipPath id="gh-clip"><rect x="${X(G.min)}" y="${Y(G.max)}" width="${SIZE}" height="${SIZE}"/></clipPath>
          </defs>
          <rect x="4" y="4" width="${VB - 8}" height="${VB - 8}" rx="22" fill="#9c7440"/>
          <rect x="8" y="8" width="${VB - 16}" height="${VB - 16}" rx="18" fill="url(#gh-parch)"/>
          <rect x="8" y="8" width="${VB - 16}" height="${VB - 16}" rx="18" filter="url(#gh-stain)"/>
          <rect x="8" y="8" width="${VB - 16}" height="${VB - 16}" rx="18" filter="url(#gh-grain)"/>
          <rect x="16" y="16" width="${VB - 32}" height="${VB - 32}" rx="12" fill="none" stroke="#8a6331" stroke-width="2"/>
          <rect x="22" y="22" width="${VB - 44}" height="${VB - 44}" rx="9" fill="none" stroke="#8a6331" stroke-width=".8"/>`;
          s += compass(30, VB - 24, 13); // in the frame margin, clear of every playable point
          const every = adv ? 2 : 1;
          for (let v = G.min; v <= G.max; v++) {
            const axis = v === 0;
            const w = axis ? 2.6 : (v % 5 === 0 ? 1.3 : .8);
            const col = axis ? '#5b3d1a' : '#a98652';
            s += `<line x1="${X(v)}" y1="${Y(G.min)}" x2="${X(v)}" y2="${Y(G.max)}" stroke="${col}" stroke-width="${w}" stroke-opacity="${axis ? 1 : .75}"/>`;
            s += `<line x1="${X(G.min)}" y1="${Y(v)}" x2="${X(G.max)}" y2="${Y(v)}" stroke="${col}" stroke-width="${w}" stroke-opacity="${axis ? 1 : .75}"/>`;
            if ((v - G.min) % every === 0 || v === 0) {
              const lab = String(v).replace('-', '−');
              s += `<text x="${X(v)}" y="${Y(G.min) + 25}" text-anchor="middle" class="gh-lab">${lab}</text>`;
              s += `<text x="${X(G.min) - 14}" y="${Y(v) + 6}" text-anchor="end" class="gh-lab">${lab}</text>`;
            }
          }
          s += `<text x="${X(G.max) - 8}" y="${Y(0) - 10}" text-anchor="end" class="gh-axis">x</text><text x="${X(0) + 10}" y="${Y(G.max) + 24}" class="gh-axis">y</text>`;
          return s;
        }
        function compass(cx, cy, r) {
          const pt = (a, rr) => (cx + rr * Math.sin(a)).toFixed(1) + ',' + (cy - rr * Math.cos(a)).toFixed(1);
          let s = `<g opacity="${r < 20 ? .8 : .5}" pointer-events="none"><circle cx="${cx}" cy="${cy}" r="${r * .78}" fill="none" stroke="#7a5426" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="${r * .7}" fill="none" stroke="#7a5426" stroke-width=".6"/>`;
          for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4, long = i % 2 === 0, rr = long ? r : r * .55, wa = long ? .26 : .3;
            s += `<polygon points="${pt(a, rr)} ${pt(a + wa, r * .16)} ${pt(a - wa, r * .16)}" fill="${long ? '#7a5426' : '#b08a50'}"/>`;
            s += `<polygon points="${pt(a, rr)} ${pt(a + wa, r * .16)} ${cx},${cy}" fill="${long ? '#c9a46a' : '#e2c896'}"/>`;
          }
          s += `<text x="${cx}" y="${cy - r - 4}" text-anchor="middle" font-weight="800" font-size="${Math.max(11, Math.round(r * .75))}" fill="#5b3d1a">N</text></g>`;
          return s;
        }

        // --- UI ---
        const bar = TD.scorebar(players);
        const banner = TD.turnBanner();
        const clue = h('div', { class: 'gh-clue' });
        const selLab = h('b', { class: 'gh-sel-lab' });
        const nudge = (dx, dy, lab) => h('button', { class: 'btn ghost gh-nudge', 'aria-label': lab, onclick: () => moveSel(sel.x + dx, sel.y + dy) }, lab);
        const digBtn = h('button', { class: 'btn primary gh-dig', onclick: dig }, 'Dig here');
        const typeIn = h('input', { class: 'field gh-type', placeholder: 'Type (x, y)', inputmode: 'text', 'aria-label': 'Type a point', autocomplete: 'off' });
        typeIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') typedGo(); });
        const typeBtn = h('button', { class: 'btn ghost', onclick: typedGo }, 'Go');
        const typeRow = adv ? h('div', { class: 'row gh-typerow' }, typeIn, typeBtn) : null;
        const hintBtn = h('button', { class: 'btn ghost gh-hint', onclick: () => { hint = Math.min(2, hint + 1); paint(); } });
        const hintText = h('div', { class: 'gh-hinttext hidden' });
        const hintsLabel = () => '💡 Hints for: ' + (hintsFor === 'all' ? 'everyone' : hintsFor === 'none' ? 'nobody' : hintsFor);
        const hintsForBtn = h('button', { class: 'btn ghost small gh-hintsfor', onclick: () => {
          const opts = ['all'].concat(players.map((p) => p.name), ['none']);
          hintsFor = opts[(opts.indexOf(hintsFor) + 1) % opts.length]; TD.store.set('gridhunt:hintsFor', hintsFor); paint();
        } });
        const hintOK = () => hintsFor === 'all' || (hintsFor !== 'none' && (players[G.turn].name === hintsFor || !players.some((p) => p.name === hintsFor)));
        const track = h('div', { class: 'gh-track', 'aria-label': 'Treasures' });
        const shapeSeg = seg([['off', 'Off'], ['last', 'Last guess'], ['all', 'All']], shapes, (v) => { shapes = v; TD.store.set('gridhunt:shapes', v); paint(); });
        const list = h('div', { class: 'gh-list' });
        // On a portrait iPad the guesses list folds behind a button, so the map and every control fit the screen.
        // (The map already shows each guess and its distance.)
        const listBtn = h('button', { class: 'btn ghost small gh-listbtn', onclick: () => { listBox.classList.toggle('open'); paint(); } });
        const listBox = h('div', { class: 'gh-listbox' }, list);
        const next = h('div', { class: 'gh-next hidden' });
        const controls = h('div', { class: 'gh-controls' },
          h('div', { class: 'gh-selrow' }, selLab,
            h('div', { class: 'gh-nudges' }, nudge(-1, 0, '←'), nudge(0, 1, '↑'), nudge(0, -1, '↓'), nudge(1, 0, '→')), digBtn),
          typeRow);
        const side = h('div', { class: 'gh-side' }, track, clue, controls, next,
          h('div', { class: 'gh-tools' }, h('div', { class: 'gh-tool' }, h('span', { class: 'small muted' }, G.metric === 'line' ? 'Distance circles' : 'Distance diamonds'), shapeSeg),
            h('div', { class: 'gh-tool gh-hintbox' }, hintBtn, hintsForBtn)),
          hintText, listBox);

        root.appendChild(h('div', { class: 'gh-play' },
          h('div', { class: 'gh-top' }, bar, banner),
          h('div', { class: 'gh-board' }, svg),
          side));

        svg.addEventListener('click', (e) => {
          if (G.over || G.phase === 'found') return;
          const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
          const m = svg.getScreenCTM(); if (!m) return;
          const p = pt.matrixTransform(m.inverse());
          const x = Math.round((p.x - L) / cell) + G.min, y = G.max - Math.round((p.y - T) / cell);
          if (x < G.min - 1 || x > G.max + 1 || y < G.min - 1 || y > G.max + 1) return;
          moveSel(x, y);
          TD.beep('tick');
        });

        // The selection ring slides to the new point.
        function moveSel(x, y) {
          const ring = gSel.querySelector('circle');
          const was = ring ? fx.where(ring) : null;
          sel = { x: Math.max(G.min, Math.min(G.max, x)), y: Math.max(G.min, Math.min(G.max, y)) };
          paint();
          const now = gSel.querySelector('circle');
          if (was && now) {
            const c = fx.where(now), mid = fx.where(gSel);
            if (Math.hypot(c.x - was.x, c.y - was.y) > 2) fx.move(gSel, null, { from: { x: mid.x + was.x - c.x, y: mid.y + was.y - c.y }, duration: 0.18, lift: 1 });
          }
        }
        function typedGo() {
          const p = parsePoint(typeIn.value);
          if (!p || p.x < G.min || p.x > G.max || p.y < G.min || p.y > G.max) {
            fx.shake(typeIn); TD.sound('nope');
            clue.className = 'gh-clue warn';
            clue.textContent = 'Type a point like (−3, 4). Both numbers go from ' + G.min + ' to ' + G.max + '.';
            return;
          }
          typeIn.value = '';
          moveSel(p.x, p.y);
        }

        function guessersLeft() { return G.players.map((_, i) => i).filter((i) => i !== G.hider); }
        // Who digs after the current turn. A head start is a second dig before anyone else.
        function nextTurn() {
          const hs = headIdx(G);
          if (hs >= 0 && G.turn === hs && G.guesses.length === 1 && G.guesses[0].p === hs) return hs;
          const order = guessersLeft();
          return order[(order.indexOf(G.turn) + 1) % order.length];
        }
        const headDig = () => { const hs = headIdx(G); return hs >= 0 && G.turn === hs && G.guesses.length < 2 && G.guesses.every((g) => g.p === hs) ? G.guesses.length + 1 : 0; };
        function advanceTurn() { G.turn = nextTurn(); }

        let lastClue = null;
        function dig() {
          if (G.over || showing) return;
          if (G.phase === 'hide') {
            G.treasure = { x: sel.x, y: sel.y }; G.phase = 'guess';
            save(); TD.sound('place');
            sel = { x: Math.round((G.min + G.max) / 2), y: Math.round((G.min + G.max) / 2) };
            TD.passTo(players[G.turn], 'The treasure is hidden. ' + players[G.hider].name + ', give the iPad to ' + players[G.turn].name + '.').then(() => { if (!my.dead) { paint(); maybeGuide(); } });
            paint();
            return;
          }
          if (G.phase !== 'guess') return;
          const dup = G.guesses.find((g) => g.x === sel.x && g.y === sel.y);
          // A quick second tap on Dig here (a double tap) is not a new dig: keep the clue on screen.
          if (dup && dup === G.guesses[G.guesses.length - 1] && Date.now() - lastDig < 800) return;
          if (dup) {
            clue.className = 'gh-clue warn';
            clue.textContent = fmtPt(dup) + ' was already tried: ' + showDist(G.metric, dup.d) + '. Pick another point.';
            const old = gMarks.children[G.guesses.indexOf(dup)];
            fx.shake(old || digBtn, { px: 6 }); TD.sound('nope');
            return;
          }
          const d = clueVal(G.metric, sel, G.treasure);
          const prev = G.guesses[G.guesses.length - 1];
          G.guesses.push({ p: G.turn, x: sel.x, y: sel.y, d });
          lastDig = Date.now();
          hint = 0;
          if (d === 0) {
            const finder = G.turn;
            G.phase = 'found';
            G.found = { p: finder, n: G.guesses.length };
            G.log.push({ r: G.round, p: finder, n: G.guesses.length, x: G.treasure.x, y: G.treasure.y, hider: G.hider });
            if (G.mode === 'player') G.scores[G.hider] += G.guesses.length; else G.scores[finder] += 1;
            const last = G.round + 1 >= G.rounds;
            if (last) G.over = true;
            save();
            paint();
            // The find shows on the map: the chest pops up, a burst in the finder's colour, their chip on the
            // treasure track pops. The clue box says the rest; the end card comes after a short look.
            const chest = gTreasure.querySelector('.gh-chest');
            const chip = track.querySelectorAll('.gh-chip')[G.round];
            showing = true;
            // Every clue's diamond (or circle) is drawn again so they visibly meet at the treasure.
            const meet = Array.from(gShapes.children).concat(gMeet ? [gMeet] : []);
            let ended = false;
            const end = () => {
              showing = false;
              if (ended || my.dead || !last) return;
              ended = true;
              const best = Math.max(...G.scores);
              const win = players.filter((_, i) => G.scores[i] === best);
              const title = win.length > 1 ? 'A tie: ' + nameList(win) : win[0].name + ' wins!';
              TD.gameOver({ title, sub: whyText(), color: win.length > 1 ? '#1f4e5f' : win[0].color, winner: win.length > 1 ? win : win[0], players, questions: questions() });
            };
            // The end card never waits on a stalled tween: it comes within about 2.5 s whatever happens.
            if (last) setTimeout(end, 2200);
            fx.sequence([
              () => Promise.all([fx.land(chest, { sound: 'chime' }), fx.burst(chest, players[finder].color, { n: 12, spread: 56 })]),
              () => Promise.all([fx.pop(chip, { scale: 1.2 }), ...meet.map((e, i) => fx.wait(i * 90).then(() => fx.land(e)))]),
              last ? 500 : 0,
            ]).then(end);
            return;
          }
          let txt = fmtPt(sel) + ' is ' + showDist(G.metric, d) + (G.metric === 'line' ? ' away in a straight line.' : ' from the treasure.');
          if (G.level === 'medium' && prev) {
            txt = (d < prev.d ? '🔥 Hotter. ' : d > prev.d ? '🧊 Colder. ' : 'Same distance as last time. ') + txt;
          }
          lastClue = { p: G.turn, txt };
          advanceTurn();
          save();
          paint();
          // The new mark lands, its clue shape spreads out from it, and the clue line gives a small pop.
          const newMark = gMarks.lastElementChild;
          const shape = shapes !== 'off' ? gShapes.lastElementChild : null;
          showing = true;
          Promise.all([fx.land(newMark, { sound: 'place' }), shape ? fx.land(shape) : null, fx.pop(clue, { scale: 1.03 })])
            .then(() => { showing = false; });
        }

        function nextRound() {
          if (G.over) return;
          G.round++;
          newRound(G);
          sel = { x: Math.round((G.min + G.max) / 2), y: Math.round((G.min + G.max) / 2) };
          lastClue = null; hint = 0;
          save();
          if (G.phase === 'hide') startHide(); else paint();
        }
        function startHide() {
          paint();
          TD.passTo(players[G.hider], 'Everyone else, look away. ' + players[G.hider].name + ' hides the treasure.').then(() => { if (!my.dead) paint(); });
        }
        // Why the game was won, one line per treasure: who found it and in how many digs.
        const digs = (n) => '⛏️ ' + n + (n === 1 ? ' dig' : ' digs');
        const nameList = (ps) => { const n = ps.map((p) => p.name); return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; };
        // Talk-about-it questions that fit this game: the hider question only when a player hid the treasure.
        function questions() {
          const own = TD.shuffle((TD.get('gridhunt').debrief || []).filter((q) => G.mode === 'player' || !/^Hiders/.test(q)));
          return own.concat(TD.shuffle(TD.DEBRIEF || []));
        }
        const headLine = () => (G.headFor && G.players.some((p) => p.name === G.headFor) ? G.headFor + ' had a head start: two digs first on every treasure.' : '');
        function whyText() {
          const per = G.log.map((e) => G.mode === 'player'
            ? players[e.hider].name + ' hid it at ' + fmtPt(e) + ': ' + digs(e.n) + ' to find'
            : 'Treasure ' + (e.r + 1) + ': ' + players[e.p].name + ', ' + digs(e.n));
          const tot = players.map((p, i) => p.name + ' ' + (G.mode === 'player' ? '⛏️ ' : '💰 ') + G.scores[i]).join(', ');
          return tot + '. ' + per.join('. ') + '.' + (headLine() ? ' ' + headLine() : '');
        }
        // Guided first dig. Runs on the first treasure of a new game, after any hiding cover.
        function runGuide() {
          const hsNow = headIdx(G) === G.turn;
          const nxt = players[hsNow ? G.turn : guessersLeft()[(guessersLeft().indexOf(G.turn) + 1) % guessersLeft().length]];
          const line = G.metric === 'line';
          let scrolled = false;
          return TD.guide([
            { target: () => root.querySelector('.gh-svg'), text: 'Tap any point on the map. A point is where two lines cross.' },
            { target: () => root.querySelector('.gh-dig'), text: 'Now tap Dig here.' },
            // The bubble sits under its target; scroll once so the clue leaves room for it near the bottom of the screen.
            { target: () => { const c = root.querySelector('.gh-clue'); if (c && !scrolled) { scrolled = true; const r = c.getBoundingClientRect(); if (r.bottom + 200 > innerHeight) window.scrollBy(0, r.bottom + 200 - innerHeight); } return c; }, next: true,
              text: line ? 'The clue says how far away the treasure is, as a bird flies. The dashed circle shows every point that far.'
                : 'The clue says how many steps away the treasure is. The dashed diamond shows every point that far.' },
            { text: 'The treasure is somewhere on that ' + (line ? 'circle' : 'diamond') + '.' + (G.level === 'medium' ? ' Later clues also say hotter or colder.' : '') + (hsNow ? ' ' + nxt.name + ' has a head start, so ' + nxt.name + ' digs again.' : ' Now ' + nxt.name + ' digs. Your go, ' + nxt.name + '.') },
          ], { id: 'gridhunt' });
        }
        function maybeGuide() {
          if (!freshGuide || my.dead || G.phase !== 'guess' || G.guesses.length) return;
          freshGuide = false;
          if (guideNow) { guideNow = false; runGuide(); } else TD.offerGuide('gridhunt', runGuide);
        }

        // --- painting ---
        function mark(parent, x, y, color, label, latest) {
          const g = el('g', { filter: 'url(#gh-drop)' }, parent);
          const k = svg.clientWidth && svg.clientWidth < 480 ? 1.45 : 1;
          const r = Math.max(9, Math.min(15, cell * .3)) * (k > 1 ? 1.2 : 1);
          if (latest) el('circle', { cx: X(x), cy: Y(y), r: r + 7, fill: 'none', stroke: color, 'stroke-width': 3, class: 'gh-pulse' }, g);
          el('circle', { cx: X(x), cy: Y(y), r, fill: color, stroke: '#fff', 'stroke-width': 3 }, g);
          if (label) {
            const tx = X(x) + r + 4, ty = Y(y) - r - 2;
            const w = (12 + label.length * 9.5) * k;
            const flip = tx + w > VB - 24;
            const bx = flip ? X(x) - r - 4 - w : tx;
            el('rect', { x: bx, y: ty - 16 * k, width: w, height: 24 * k, rx: 12 * k, fill: '#fffaf0', stroke: color, 'stroke-width': 2 }, g);
            const t = el('text', { x: bx + w / 2, y: ty + 2 * k, 'text-anchor': 'middle', class: 'gh-dl', fill: color, 'font-size': 16 * k }, g);
            t.textContent = label;
          }
        }
        function paint() {
          if (my.dead) return;
          const inHide = G.phase === 'hide';
          // Pair the score with its icon where there is room (three names on a phone have none).
          const roomy = window.innerWidth >= 560 || players.length < 3;
          bar.update(G.scores.map((v) => (roomy ? (G.mode === 'player' ? '⛏️ ' : '💰 ') : '') + v), G.over || G.phase === 'found' ? -1 : G.turn);
          // treasure track: one chest per treasure, coloured by who found it
          TD.clear(track);
          track.appendChild(h('span', { class: 'gh-track-lab' }, 'Treasures'));
          for (let r = 0; r < G.rounds; r++) {
            const e = G.log.find((x) => x.r === r);
            const cur = r === G.round && !e;
            const col = e ? players[e.p].color : cur ? (G.mode === 'player' ? players[G.hider].color : '#b9860f') : '';
            track.appendChild(h('span', { class: 'gh-chip' + (e ? ' done' : cur ? ' cur' : ''), style: col ? '--pc:' + col : '',
              title: e ? players[e.p].name + ' found it' : '' }, '💰', e ? h('small', null, players[e.p].name + ' · ⛏️' + e.n) : cur ? h('small', null, 'now') : null));
          }
          track.appendChild(listBtn); // portrait iPad only (CSS): it sits at the end of the treasures row
          // banner
          if (G.over) {
            const best = Math.max(...G.scores);
            const win = players.filter((_, i) => G.scores[i] === best);
            banner.set(win.length > 1 ? null : win[0], win.length > 1 ? 'A tie: ' + nameList(win) : win[0].name + ' wins!');
          } else if (G.phase === 'found') {
            banner.set(players[G.found.p], players[G.found.p].name + ' found the treasure');
          } else if (inHide) {
            banner.set(players[G.hider], players[G.hider].name + ': tap where to hide the treasure');
          } else {
            const hd = headDig();
            banner.set(players[G.turn], players[G.turn].name + (hd ? ': head start, dig ' + hd + ' of 2' : ': pick a spot to dig'));
          }
          // clue
          clue.style.setProperty('--pc', lastClue ? players[lastClue.p].color : '#a98652');
          if (G.phase === 'found') {
            clue.className = 'gh-clue found';
            clue.textContent = '💰 ' + players[G.found.p].name + ' dug at ' + fmtPt(G.treasure) + ' and found it: ' + digs(G.found.n) + '.'
              + (G.mode === 'player' ? ' ' + players[G.hider].name + ' scores ' + G.found.n + '.' : '')
              + (G.guesses.length > 1 ? ' Every clue meets here.' : '') + (G.over ? '' : ' Tap Next treasure.');
          } else if (inHide) {
            clue.className = 'gh-clue';
            clue.textContent = 'Tap a hiding place, then tap Hide it here. Nobody else is looking.';
          } else if (lastClue) {
            clue.className = 'gh-clue on';
            clue.textContent = lastClue.txt + ' ' + players[G.turn].name + ', your turn to dig.';
          } else {
            clue.className = 'gh-clue';
            clue.textContent = G.guesses.length ? 'Look at the clues on the map. Then tap a point and Dig here.' : 'Treasure ' + (G.round + 1) + ' of ' + G.rounds + ' is hidden where two lines cross. Tap a point, then Dig here.'
              + (headDig() ? ' ' + players[G.turn].name + ' has a head start: two digs first.' : '');
          }
          // controls
          controls.classList.toggle('hidden', G.phase === 'found' || G.over);
          selLab.textContent = fmtPt(sel);
          digBtn.textContent = inHide ? 'Hide it here' : 'Dig here';
          digBtn.style.setProperty('--pc', inHide ? players[G.hider].color : players[G.turn].color);
          // next / game over buttons
          TD.clear(next);
          next.classList.toggle('hidden', G.phase !== 'found');
          if (G.phase === 'found') {
            if (G.over) {
              next.appendChild(h('div', { class: 'gh-sum' },
                h('div', { class: 'gh-sum-h' }, 'How the hunt went'),
                G.log.map((e) => h('div', { class: 'gh-sum-r', style: '--pc:' + players[e.p].color },
                  h('span', null, '💰 ' + (e.r + 1)),
                  h('span', null, fmtPt(e)),
                  h('b', null, G.mode === 'player' ? players[e.hider].name + ' hid' : players[e.p].name),
                  h('span', null, digs(e.n)))),
                h('div', { class: 'gh-sum-t' }, players.map((p, i) => h('span', { style: 'color:' + p.color },
                  p.name + ' ' + (G.mode === 'player' ? '⛏️ ' : '💰 ') + G.scores[i]))),
                G.mode === 'player' ? h('p', { class: 'muted small' }, 'Hiders score one point per dig. The hardest place to find wins.') : null,
                headLine() ? h('p', { class: 'muted small' }, headLine()) : null));
              next.appendChild(h('div', { class: 'row center' },
                h('button', { class: 'btn primary big', onclick: () => { TD.store.del(SAVE); play(players.slice(1).concat(players[0]), null); } }, 'Play again'),
                h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
            } else {
              const nh = G.mode === 'player' ? players[(G.starter + G.round + 1) % players.length].name + ' hides next.' : '';
              next.appendChild(h('button', { class: 'btn primary big wide', onclick: nextRound }, 'Next treasure (' + (G.round + 2) + ' of ' + G.rounds + ')'));
              if (nh) next.appendChild(h('p', { class: 'muted small center mt' }, nh));
            }
          }
          // hint
          const cands = !inHide && G.phase === 'guess' ? candidates(G).filter((p) => !G.guesses.some((g) => g.x === p.x && g.y === p.y)) : [];
          const canHint = !inHide && G.phase === 'guess' && hintOK();
          if (!canHint && hint) hint = 0;
          hintBtn.classList.toggle('hidden', !canHint);
          hintsForBtn.textContent = hintsLabel();
          hintsForBtn.classList.toggle('hidden', inHide || G.phase !== 'guess');
          hintBtn.textContent = hint === 0 ? '💡 Hint' : hint === 1 ? '💡 Show where it could be' : '💡 Hint shown';
          hintBtn.disabled = hint >= 2;
          hintText.classList.toggle('hidden', hint === 0 || G.phase !== 'guess');
          if (hint === 1) {
            const lg = G.guesses[G.guesses.length - 1];
            hintText.textContent = lg
              ? 'Think first: which points are exactly ' + showDist(G.metric, lg.d) + ' from ' + fmtPt(lg) + '? Which of those also fit the other clues?'
              : 'Think first: if you dig in a corner and miss, how many places could the treasure still be? What about the middle?';
          } else if (hint === 2) {
            hintText.textContent = cands.length === 1 ? 'Only 1 place fits every clue so far. It is the gold dot.' : cands.length + ' places fit every clue so far. They are the gold dots.';
          }
          // guess list
          TD.clear(list);
          listBtn.classList.toggle('hidden', !G.guesses.length);
          listBtn.textContent = (listBox.classList.contains('open') ? '▾ Hide guesses' : '▸ Show guesses') + ' (' + G.guesses.length + ')';
          if (G.guesses.length) {
            list.appendChild(h('div', { class: 'small muted' }, 'Treasure ' + (G.round + 1) + ' of ' + G.rounds + ': guesses'));
            G.guesses.slice().reverse().forEach((g, k) => {
              const i = G.guesses.length - k;
              list.appendChild(h('div', { class: 'gh-li', style: '--pc:' + players[g.p].color },
                h('span', { class: 'gh-li-n' }, i), h('b', null, players[g.p].name), h('span', null, fmtPt(g)),
                h('span', { class: 'gh-li-d' }, g.d === 0 ? 'found it' : showDist(G.metric, g.d))));
            });
          }
          // SVG layers
          TD.clear(gShapes); TD.clear(gCands); TD.clear(gMarks); TD.clear(gSel); TD.clear(gTreasure);
          const shown = G.phase === 'found' ? G.guesses : shapes === 'off' ? [] : shapes === 'last' ? G.guesses.slice(-1) : G.guesses;
          gMeet = null;
          shown.forEach((g) => {
            if (g.d === 0) return;
            const col = players[g.p].color;
            if (G.metric === 'line') {
              el('circle', { cx: X(g.x), cy: Y(g.y), r: Math.sqrt(g.d) * cell, fill: col, 'fill-opacity': .05, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': '8 6', 'stroke-opacity': .8 }, gShapes);
            } else {
              const d = g.d;
              el('polygon', { points: `${X(g.x + d)},${Y(g.y)} ${X(g.x)},${Y(g.y + d)} ${X(g.x - d)},${Y(g.y)} ${X(g.x)},${Y(g.y - d)}`,
                fill: col, 'fill-opacity': .05, stroke: col, 'stroke-width': 2.5, 'stroke-dasharray': '8 6', 'stroke-opacity': .8, 'stroke-linejoin': 'round' }, gShapes);
            }
          });
          if (hint >= 2 && canHint) cands.forEach((p) => el('circle', { cx: X(p.x), cy: Y(p.y), r: Math.max(5, cell * .16), fill: '#f2b632', stroke: '#8a6331', 'stroke-width': 1.5 }, gCands));
          G.guesses.forEach((g, i) => mark(gMarks, g.x, g.y, players[g.p].color, g.d === 0 ? '' : (G.metric === 'line' ? showDist('line', g.d) : String(g.d)), i === G.guesses.length - 1 && G.phase === 'guess'));
          if (G.phase === 'found' && G.treasure) {
            const tx = X(G.treasure.x), ty = Y(G.treasure.y);
            el('path', { d: `M${tx - 16},${ty - 16}L${tx + 16},${ty + 16}M${tx + 16},${ty - 16}L${tx - 16},${ty + 16}`, stroke: '#b3261e', 'stroke-width': 6, 'stroke-linecap': 'round' }, gTreasure);
            // Near the top edge the chest sits under the cross, so the frame never cuts it off.
            const below = ty < T + 60;
            const t = el('text', { x: tx, y: below ? ty + 52 : ty - 18, 'text-anchor': 'middle', 'font-size': 38, class: 'gh-chest' }, gTreasure);
            t.textContent = '💰';
            if (G.guesses.length > 1) {
              const k = svg.clientWidth && svg.clientWidth < 480 ? 1.6 : 1; // bigger on phones, where the map is small
              const w = 236 * k, bx = Math.max(24, Math.min(VB - 24 - w, tx - w / 2)), by = below ? ty + 66 : ty + 26;
              const gm = el('g', { class: 'gh-meet' }, gTreasure);
              el('rect', { x: bx, y: by, width: w, height: 32 * k, rx: 16 * k, fill: '#fffaf0', stroke: '#b3261e', 'stroke-width': 2 }, gm);
              const mt = el('text', { x: bx + w / 2, y: by + 22 * k, 'text-anchor': 'middle', class: 'gh-dl', fill: '#7a1d16', 'font-size': 18 * k }, gm);
              mt.textContent = 'Every clue meets here';
              gMeet = gm;
            }
          }
          if (!G.over && G.phase !== 'found') {
            const col = inHide ? players[G.hider].color : players[G.turn].color;
            const sx = X(sel.x), sy = Y(sel.y);
            el('line', { x1: sx, y1: sy, x2: sx, y2: Y(G.min), stroke: col, 'stroke-width': 2, 'stroke-dasharray': '3 5', opacity: .8 }, gSel);
            el('line', { x1: sx, y1: sy, x2: X(G.min), y2: sy, stroke: col, 'stroke-width': 2, 'stroke-dasharray': '3 5', opacity: .8 }, gSel);
            el('circle', { cx: sx, cy: sy, r: Math.max(13, cell * .38), fill: 'rgba(255,255,255,.55)', stroke: col, 'stroke-width': 4 }, gSel);
            el('circle', { cx: sx, cy: sy, r: 4, fill: col }, gSel);
          }
        }

        if (G.phase === 'hide') startHide(); else { paint(); maybeGuide(); }
      }

      setup();
      return () => { token.dead = true; dropGuide(); };
    },
  });

  function injectCss() {
    if (document.getElementById('css-gridhunt')) return;
    const st = document.createElement('style');
    st.id = 'css-gridhunt';
    st.textContent = `
.game-gridhunt .gh-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-gridhunt .gh-play { display: grid; grid-template-columns: 1fr; gap: 10px; justify-items: center; }
.game-gridhunt .gh-top { width: 100%; }
.game-gridhunt .gh-top .turn { margin-bottom: 0; }
.game-gridhunt .gh-board { width: 100%; display: flex; justify-content: center; }
.game-gridhunt .gh-svg { display: block; width: min(100%, calc(100dvh - 380px), 720px); height: auto; touch-action: manipulation; cursor: crosshair;
  border-radius: 22px; box-shadow: 0 8px 20px rgba(60,40,10,.25); }
.game-gridhunt .gh-lab { font-size: 19px; font-weight: 800; fill: #5b3d1a; font-family: var(--font); }
.game-gridhunt .gh-axis { font-size: 22px; font-weight: 800; font-style: italic; fill: #5b3d1a; font-family: var(--font); }
.game-gridhunt .gh-dl { font-weight: 800; font-family: var(--font); }
.game-gridhunt .gh-pulse { animation: gh-pulse 1.4s ease-out 2; transform-box: fill-box; transform-origin: center; }
@keyframes gh-pulse { 0% { opacity: .9; transform: scale(.8); } 100% { opacity: 0; transform: scale(1.6); } }
.game-gridhunt .gh-side { width: 100%; max-width: 640px; display: flex; flex-direction: column; gap: 10px; }
.game-gridhunt .gh-clue { --pc: #a98652; min-height: 50px; border-radius: 14px; padding: 10px 14px; font-weight: 800; line-height: 1.3;
  background: #f6ead0; color: #5b3d1a; border: 2.5px solid #e0c893; }
.game-gridhunt .gh-clue.on { border-color: var(--pc); background: color-mix(in srgb, var(--pc) 10%, white); color: var(--ink); }
.game-gridhunt .gh-clue.warn { border-color: #e4572e; background: #fff1ea; color: #8a2d0e; }
.game-gridhunt .gh-clue.found { border-color: #d9a21b; background: #fff6d6; color: #5b3d1a; }
.game-gridhunt .gh-selrow { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.game-gridhunt .gh-sel-lab { font-size: 1.35rem; min-width: 5.2em; font-variant-numeric: tabular-nums; }
.game-gridhunt .gh-nudges { display: flex; gap: 4px; }
.game-gridhunt .gh-nudge { min-width: 46px; padding: 0 8px; font-size: 1.2rem; }
.game-gridhunt .gh-dig { --pc: var(--rail); flex: 1; min-width: 130px; background: var(--pc); border-color: color-mix(in srgb, var(--pc) 70%, black); box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 70%, black); }
.game-gridhunt .gh-typerow { margin-top: 8px; flex-wrap: nowrap; }
.game-gridhunt .gh-type { min-height: 48px; }
.game-gridhunt .gh-tools { display: flex; gap: 10px; align-items: center; justify-content: space-between; flex-wrap: wrap; }
.game-gridhunt .gh-tool { display: flex; flex-direction: column; gap: 2px; }
.game-gridhunt .gh-hintbox { flex-direction: row; flex-wrap: wrap; gap: 8px; align-items: center; }
.game-gridhunt .gh-hintsfor { font-size: .9rem; min-height: 44px; }
.game-gridhunt .gh-track { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.game-gridhunt .gh-track-lab { font-size: .85rem; font-weight: 800; color: var(--muted); margin-right: 2px; }
.game-gridhunt .gh-chip { --pc: #cdbb94; display: inline-flex; align-items: center; gap: 5px; min-height: 34px; padding: 3px 10px 3px 7px; border-radius: 999px;
  background: #efe6d2; border: 2px solid transparent; font-size: 1.05rem; filter: grayscale(.85); opacity: .7; }
.game-gridhunt .gh-chip small { font-size: .82rem; font-weight: 800; }
.game-gridhunt .gh-chip.cur { filter: none; opacity: 1; background: #fff8e3; border: 2px dashed var(--pc); }
.game-gridhunt .gh-chip.done { filter: none; opacity: 1; background: var(--pc); border-color: color-mix(in srgb, var(--pc) 70%, black); color: #fff; }
.game-gridhunt .gh-sum { background: #fffaf0; border: 2.5px solid #e0c893; border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px; }
.game-gridhunt .gh-sum-h { font-weight: 900; color: #5b3d1a; }
.game-gridhunt .gh-sum-r { --pc: #888; display: grid; grid-template-columns: 3em 5.2em minmax(0, 1fr) auto; gap: 8px; align-items: center; background: #fff;
  border-left: 6px solid var(--pc); border-radius: 10px; padding: 5px 10px; font-variant-numeric: tabular-nums; }
.game-gridhunt .gh-sum-r b { color: var(--pc); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.game-gridhunt .gh-sum-t { display: flex; gap: 14px; flex-wrap: wrap; font-weight: 900; font-size: 1.1rem; padding-top: 4px; }
.game-gridhunt .gh-hinttext { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 14px; padding: 10px 12px; font-weight: 700; }
.game-gridhunt .gh-list { display: flex; flex-direction: column; gap: 4px; }
.game-gridhunt .gh-li { --pc: #888; display: grid; grid-template-columns: 2em minmax(0, 1fr) auto auto; gap: 8px; align-items: center; background: #fff;
  border: 1.5px solid var(--line); border-left: 6px solid var(--pc); border-radius: 10px; padding: 4px 10px; font-size: .95rem; }
.game-gridhunt .gh-li b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.game-gridhunt .gh-li-n { color: var(--muted); font-weight: 800; }
.game-gridhunt .gh-li-d { font-weight: 800; color: var(--pc); min-width: 5em; text-align: right; }
@media (min-width: 900px) and (min-aspect-ratio: 1/1) {
  .game-gridhunt .gh-play { grid-template-columns: auto 330px; align-items: start; justify-content: center; }
  .game-gridhunt .gh-top { grid-column: 1 / -1; display: flex; gap: 10px; align-items: stretch; }
  .game-gridhunt .gh-top .scorebar { flex: 1.4; margin-bottom: 0; }
  .game-gridhunt .gh-top .turn { flex: 1; display: flex; align-items: center; justify-content: center; }
  .game-gridhunt .gh-svg { width: min(calc(100vw - 420px), calc(100dvh - 170px), 700px); }
  .game-gridhunt .gh-side { max-width: 330px; }
}
.game-gridhunt .gh-listbtn { display: none; margin-left: auto; }
@media (min-width: 600px) and (max-aspect-ratio: 1/1) {
  .game-gridhunt .gh-svg { width: min(100%, calc(100dvh - 504px), 720px); }
  .game-gridhunt .gh-side { max-width: 720px; }
  .game-gridhunt .gh-listbtn { display: inline-flex; }
  .game-gridhunt .gh-listbox:not(.open) .gh-list { display: none; }
}
@media (max-width: 520px) {
  .game-gridhunt .gh-svg { width: min(100%, calc(100dvh - 300px)); border-radius: 16px; }
  .game-gridhunt .gh-sel-lab { font-size: 1.15rem; min-width: 4.6em; }
  .game-gridhunt .gh-lab { font-size: 30px; }
  .game-gridhunt .gh-axis { font-size: 30px; }
  .game-gridhunt .gh-svg.adv .gh-lab { font-size: 25px; }
  .game-gridhunt .gh-sum-r { grid-template-columns: 2.6em 4.8em minmax(0, 1fr) auto; gap: 6px; padding: 5px 8px; font-size: .92rem; }
  .game-gridhunt .gh-nudge { min-width: 44px; padding: 0 6px; }
  .game-gridhunt .gh-dig { min-width: 100%; }
}
.rd-gridhunt { display: block; width: 100%; max-width: 300px; height: auto; margin: 8px 0; font-family: inherit; }
.rd-gridhunt .rd-n { font-size: 13px; font-weight: 700; fill: #5b3d1a; }
.rd-gridhunt .rd-b { font-size: 13px; font-weight: 800; fill: #23303a; }
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-gridhunt *, .game-gridhunt *::before, .game-gridhunt *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
`;
    document.head.appendChild(st);
  }
})();
