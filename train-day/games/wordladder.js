// games/wordladder.js — Word Ladder: change one letter at a time to climb from a start word to a goal word.
// Modes: Team (one ladder, take turns adding rungs), Race (same puzzle, a ladder each, take turns),
// Make your own (one player picks start and goal, the iPad checks it can be done, the others solve it).
// Puzzles come from a breadth-first search over the kid-safe common list (TD.WORDS.answers); rungs players
// type are checked with TD.WORDS.isWord.
(function () {
  'use strict';

  // ---------- word graph (cached per length) ----------
  const WL_CACHE = {};
  function wlGraph(len) {
    const W = TD.WORDS || { common: [], answers: () => [] };
    const key = len + ':' + W.common.length;
    if (WL_CACHE[key]) return WL_CACHE[key];
    const words = [...new Set(W.answers(len).filter((w) => /^[a-z]+$/.test(w) && w.length === len))];
    const buckets = new Map();
    for (const w of words) {
      for (let i = 0; i < len; i++) {
        const k = w.slice(0, i) + '_' + w.slice(i + 1);
        let b = buckets.get(k);
        if (!b) buckets.set(k, (b = []));
        b.push(w);
      }
    }
    const set = new Set(words);
    // neighbours of any word of this length (it need not be in the list itself)
    const nb = (w) => {
      const out = [];
      for (let i = 0; i < w.length; i++) {
        const b = buckets.get(w.slice(0, i) + '_' + w.slice(i + 1));
        if (b) for (const x of b) if (x !== w) out.push(x);
      }
      return out;
    };
    return (WL_CACHE[key] = { words, set, nb, len });
  }
  const oneApart = (a, b) => {
    if (a.length !== b.length) return false;
    let d = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
    return d === 1;
  };
  // Distances from `from` to every list word. `from` may be outside the list.
  function bfs(g, from) {
    const dist = new Map([[from, 0]]);
    const q = [from];
    for (let qi = 0; qi < q.length; qi++) {
      const w = q[qi], d = dist.get(w);
      for (const n of g.nb(w)) if (!dist.has(n)) { dist.set(n, d + 1); q.push(n); }
    }
    return dist;
  }
  // Steps from word w to the goal, using list words in between. Infinity if there is no way.
  function stepsToGoal(g, distGoal, w) {
    if (w === g.goalWord) return 0;
    if (distGoal.has(w)) return distGoal.get(w);
    let best = Infinity;
    for (const n of g.nb(w)) if (distGoal.has(n)) best = Math.min(best, distGoal.get(n) + 1);
    return best;
  }
  // One shortest ladder from a to b through list words (array of words), or null.
  function shortestPath(g, a, b) {
    if (a === b) return [a];
    if (oneApart(a, b)) return [a, b];
    const dist = bfs(g, b); // distances to b
    const d0 = (w) => (w === b ? 0 : dist.has(w) ? dist.get(w) : Infinity);
    let best = Infinity;
    for (const n of g.nb(a)) best = Math.min(best, d0(n) + 1);
    if (best === Infinity) return null;
    const path = [a];
    let cur = a, left = best;
    while (cur !== b && left > 0) {
      const next = left === 1 && oneApart(cur, b) ? b : g.nb(cur).find((n) => d0(n) === left - 1);
      if (!next) return null;
      path.push(next); cur = next; left--;
    }
    if (cur !== b) path.push(b);
    return path;
  }
  // One shortest ladder from a to b that uses none of the words in `avoid` (BFS), or null.
  function pathAvoid(g, a, b, avoid) {
    const prev = new Map([[a, null]]);
    const q = [a];
    for (let qi = 0; qi < q.length; qi++) {
      const w = q[qi];
      if (oneApart(w, b)) { const path = [b]; for (let x = w; x != null; x = prev.get(x)) path.unshift(x); return path; }
      for (const n of g.nb(w)) if (!prev.has(n) && !avoid.has(n) && n !== b) { prev.set(n, w); q.push(n); }
    }
    return null;
  }
  const RANGE = { 3: [3, 4], 4: [4, 5], 5: [4, 6] };
  function makePuzzle(len, avoid) {
    const g = wlGraph(len);
    if (g.words.length < 30) return null;
    const [lo, hi] = RANGE[len];
    // Start and goal should be words a 9-year-old knows: the most frequent ones when the list says so.
    const lv = TD.WORDS.level ? (w) => TD.WORDS.level(w) : () => 1;
    const easy = g.words.filter((w) => lv(w) <= (len === 3 ? 2 : 1));
    const starts = easy.length > 40 ? easy : g.words;
    const easySet = new Set(starts);
    for (let t = 0; t < 120; t++) {
      const s = TD.pick(starts);
      if (avoid && avoid.includes(s)) continue;
      if (g.nb(s).length < 2) continue;
      const dist = bfs(g, s);
      const cands = [];
      for (const [w, d] of dist) if (d >= lo && d <= hi && easySet.has(w) && !(avoid && avoid.includes(w))) cands.push(w);
      if (!cands.length) continue;
      const goal = TD.pick(cands);
      return { start: s, goal, target: dist.get(goal) };
    }
    return null;
  }

  // ---------- rules picture ----------
  const WL_SVG = (() => {
    const rungs = [['c', 'a', 't', -1], ['c', 'o', 't', 1], ['d', 'o', 't', 0], ['d', 'o', 'g', 2]];
    const who = [null, '#e4572e', '#2a9d8f', '#e4572e'];
    let out = '<rect x="0" y="0" width="300" height="250" rx="14" fill="#fffdf8" stroke="#e4dccd" stroke-width="2"/>';
    out += '<rect x="58" y="14" width="10" height="222" rx="4" fill="#b07a45"/><rect x="232" y="14" width="10" height="222" rx="4" fill="#b07a45"/>';
    rungs.forEach((r, i) => {
      const y = 22 + i * 56;
      out += `<rect x="62" y="${y + 18}" width="176" height="8" rx="4" fill="#d9a066"/>`;
      for (let k = 0; k < 3; k++) {
        const x = 96 + k * 38, ch = r[k];
        const changed = r[3] === k;
        out += `<rect x="${x}" y="${y}" width="32" height="42" rx="7" fill="${i === 0 ? '#1f4e5f' : i === 3 ? '#2a9d8f' : '#fff'}" stroke="${changed ? '#f2b632' : '#cfc4b0'}" stroke-width="${changed ? 4 : 2}"/>`;
        out += `<text x="${x + 16}" y="${y + 30}" font-size="22" font-weight="800" text-anchor="middle" fill="${i === 0 || i === 3 ? '#fff' : '#23303a'}">${ch.toUpperCase()}</text>`;
      }
      const lab = i === 0 ? 'start' : i === 3 ? 'goal!' : 'step ' + i;
      out += `<text x="252" y="${y + 27}" font-size="13" font-weight="700" fill="#5c6670">${lab}</text>`;
      if (who[i]) out += `<circle cx="40" cy="${y + 21}" r="7" fill="${who[i]}"/>`;
    });
    return `<svg class="rd-wordladder" viewBox="0 0 300 250" width="300" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="Example ladder: CAT, COT, DOT, DOG">${out}</svg>`;
  })();

  TD.register({
    id: 'wordladder',
    title: 'Word Ladder',
    icon: '🪜',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    skills: ['words', 'logic', 'teamwork'],
    coach: [
      'Which letters of your word already match the goal? Keep those.',
      'Which letter is the hardest to change? Plan for it early.',
      'Say three words that are one letter away from your word.',
      'Is there a vowel in the goal word? Try to get that vowel early.',
      'If you are stuck, try changing a different letter first.',
      'Work backwards: what word comes just before the goal?',
    ],
    debrief: [
      'Which step was the hardest to find? How did you find it?',
      'Did you beat the target, match it or need more steps?',
      'Did working backwards from the goal help?',
      'Which letter did you change first? Would you change it first again?',
    ],
    blurb: 'Change one letter at a time to climb from CAT to DOG. Every step must be a real word.',
    rules: `
    <h3>Goal</h3>
    <p class="goal">Get from the start word to the goal word, one letter at a time.</p>
    <h3>Setting up</h3>
    <p>2 or 3 players share this iPad. Pick <b>Team</b> and <b>3 letters</b> for your first game. New to it? Tap <b>🧭 Show me how</b> for a guided first turn.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap the letter you want to change in the top word.</li>
      <li>Tap a new letter on the keyboard.</li>
      <li>Is the new word real? Tap the green <b>Add</b> key. That adds a rung, one step of the ladder.</li>
      <li>Pass the iPad to the next player.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Reach the goal word. Try to match the target number of steps.</p>
    <h3>Picture</h3>
    <p>CAT to DOG in 3 steps. The yellow box shows the letter that changed.</p>
    ${WL_SVG}
    <hr>
    <h3>Other ways to play</h3>
    <ul>
      <li><b>Race</b>: everyone gets the same puzzle and their own ladder. Take turns adding one rung. The other ladders stay hidden (• • •) until the end. Fewest steps wins.</li>
      <li><b>Make your own</b>: one player types a start and a goal. The iPad checks it can be done. The maker guesses how many steps the others will need. The others solve it.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Look for letters that already match the goal. They turn green. Keep them.</li>
      <li>Work backwards. Which word is one step before the goal?</li>
      <li>Stuck? Change a different letter. Sometimes you need a step sideways.</li>
      <li>The 💡 button asks a question first. Tap again to see a good next word.</li>
    </ul>
    <h3>Head start</h3>
    <p>Play Team, and the child says the final word each turn. In Race, an adult must beat the child by one step to win. Check it by eye.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>A step may add or take away one letter, like CAT to CART. Play it on paper.</li>
      <li>Make a ladder from a word to its opposite, like WARM to COLD.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Lewis Carroll invented this puzzle in 1877. He wrote Alice in Wonderland. He called it Doublets.</p>
    <h3>Take back and saving</h3>
    <p>Tap <b>↶ Take back</b> twice to take back the last rung. If you close the app, tap Continue next time.</p>`,

    mount(root) {
      const { h } = TD;
      const KEY = 'wordladder:game', OKEY = 'wordladder:opts';
      const opts = Object.assign({ mode: 'team', len: 3 }, TD.store.get(OKEY, {}));
      let S = null;
      let alive = true;
      let edit = { pos: -1, ch: null };
      let hintStep = 0, undoArmed = false, giveArmed = false, msg = '';
      let overShown = false;
      // `make` phase scratch (not saved until checked)
      let mk = { a: '', b: '', sel: 'a', result: null, predict: null };
      let gen = 0; // which puzzle a delayed end card belongs to
      injectCss();

      // ---------- motion (R5) ----------
      // The page is always painted in its end state first; these timelines only animate from the older look, so a tap,
      // Take back, reduced motion or no GSAP all leave it right.
      const LIVE = new Set();
      const play = (build) => new Promise((res) => {
        const g = window.gsap;
        if (!g) { res(); return; }
        const t = g.timeline({ onComplete: () => { LIVE.delete(t); res(); } });
        build(t);
        LIVE.add(t);
        if (TD.fx.still() || !t.duration()) t.progress(1);
      });
      const settle = () => { for (const t of Array.from(LIVE)) t.progress(1); TD.fx.skip(); };
      // TD.fx.wait resolves at once while GSAP is loaded (td-fx bug, reported), so pauses use a tracked empty tween.
      const pause = (ms) => play((tl) => tl.to({}, { duration: ms / 1000 }));
      // The newest rung of ladder k slides in from the side, then its changed letter swells and settles.
      function slideRung(k) {
        const lads = root.querySelectorAll('.wl-ladder');
        const lad = lads[k] || lads[0];
        if (!lad) return Promise.resolve();
        const rung = lad.querySelector('.wl-rung.newest') || lad.querySelector('.wl-rung.goal:not(.far)');
        if (!rung) return Promise.resolve();
        const ch = rung.querySelector('.wl-t.changed');
        return play((tl) => {
          tl.fromTo(rung, { x: 48, opacity: 0 }, { x: 0, opacity: 1, duration: 0.34, ease: 'power2.out' }, 0);
          if (ch) tl.fromTo(ch, { scale: 1.45 }, { scale: 1, duration: 0.32, ease: 'back.out(2.2)', immediateRender: false }, 0.24);
        });
      }

      const save = () => { if (S) TD.store.set(KEY, S); };
      const P = (i) => S.players[i];
      const U = (w) => w.toUpperCase();
      const wordsReady = () => TD.WORDS && TD.WORDS.common && TD.WORDS.common.length > 200;
      const solvers = () => S.players.map((_, i) => i).filter((i) => S.mode !== 'make' || i !== S.maker);
      const ladderOf = (i) => (S.mode === 'race' ? S.ladders[i] : S.ladders[0]);
      const top = (i) => { const l = ladderOf(i); return l[l.length - 1]; };
      // who added each rung (Team and Make your own share one ladder). Older saves have no S.who.
      const whoOf = (i) => { const k = S.mode === 'race' ? i : 0; S.who = S.who || []; return (S.who[k] = S.who[k] || []); };

      // ---------- guided first turn (TD.guide) ----------
      // A step with `until: 'name'` waits for guideEvent('name') from the game; its Next button stays hidden.
      let gWait = null, wantGuide = false, guideTried = false;
      const setWait = (w) => { gWait = w; document.body.classList.toggle('wl-gwait', !!w); };
      function runGuide(steps) {
        const st = steps.map((x) => Object.assign({}, x, { next: x.next || !!x.until,
          target: () => { setWait(x.until || null); return typeof x.target === 'function' ? x.target() : root.querySelector(x.target); } }));
        return TD.guide(st, { id: 'wordladder' }).then(() => setWait(null));
      }
      function guideEvent(name) {
        if (gWait !== name) return;
        setWait(null);
        const b = document.querySelector('.td-guide-bubble .btn.primary');
        if (b) b.click();
      }
      function maybeGuide() {
        if (S.hist.length || (guideTried && !wantGuide)) return;
        guideTried = true;
        const steps = () => {
          const me = P(S.turn).name, sv = solvers(), nx = P(sv[(sv.indexOf(S.turn) + 1) % sv.length]).name;
          return [
            { target: '.wl-edit .wl-word', text: me + ': tap the letter of ' + U(top(S.turn)) + ' you want to change.', wait: 400 },
            { target: '.wl-kb', text: 'Tap a new letter for that place.', wait: 400 },
            { target: '.wl-right', text: 'Is it a real word? The line at the top says. Then tap Add. Not a word? Tap another letter.', until: 'rung' },
            { target: () => root.querySelector('.wl-left'), text: 'Your word is a new rung. Green letters already match the goal.', next: true },
            { target: () => root.querySelector('.wl-target'), text: 'Try to reach the goal in this many steps. Your go, ' + nx + '.', next: true },
          ];
        };
        if (wantGuide) { wantGuide = false; runGuide(steps()); }
        else TD.offerGuide('wordladder', () => runGuide(steps()));
      }

      let goalDist = null; // distances to the goal, rebuilt per puzzle
      const graph = () => {
        const g = wlGraph(S.len);
        if (!goalDist || goalDist.goal !== S.goal) { goalDist = { goal: S.goal, d: bfs(g, S.goal) }; }
        g.goalWord = S.goal;
        return g;
      };

      // ---------- setup ----------
      function setup() {
        alive = true;
        TD.clear(root);
        const saved = TD.store.get(KEY, null);
        if (saved && saved.v === 1 && Array.isArray(saved.players) && (saved.phase === 'play' || saved.phase === 'make')) {
          root.appendChild(h('div', { class: 'card wl-resume mb' },
            h('h2', null, 'A game is saved'),
            h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + (saved.start ? ' · ' + U(saved.start) + ' to ' + U(saved.goal) : '')),
            h('div', { class: 'row mt' },
              h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'wl-opts' });
        const seg = (items, key) => h('div', { class: 'seg' }, items.map(([v, label]) => h('button', {
          class: 'seg-btn' + (opts[key] === v ? ' on' : ''),
          onclick: () => { opts[key] = v; TD.store.set(OKEY, opts); drawOpts(); },
        }, label)));
        const drawOpts = () => {
          TD.clear(extra);
          extra.appendChild(h('h3', null, 'How do you play?'));
          extra.appendChild(seg([['team', '🤝 Team'], ['race', '🏁 Race'], ['make', '✏️ Make your own']], 'mode'));
          extra.appendChild(h('p', { class: 'muted small' }, {
            team: 'One ladder. Take turns adding a rung. Think out loud together.',
            race: 'Same puzzle, a ladder each. Take turns. Fewest steps wins.',
            make: 'One player picks a start and a goal word. The others solve it.',
          }[opts.mode]));
          if (opts.mode !== 'make') {
            extra.appendChild(h('h3', { class: 'mt' }, 'Word length'));
            extra.appendChild(seg([[3, '3 letters'], [4, '4 letters'], [5, '5 letters']], 'len'));
          }
          if (!wordsReady()) extra.appendChild(h('p', { class: 'muted small' }, 'The word list is still loading.'));
          if (opts.mode !== 'make') extra.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => {
            wantGuide = true; const go = root.querySelector('.setup .btn.primary.big'); if (go) go.click();
          } }, '🧭 Show me how (a guided first turn)')));
        };
        drawOpts();
        TD.playerSetup(root, { id: 'wordladder', min: 2, max: 3, title: "Who's climbing?", extra }, startNew);
      }

      function startNew(players, makerIdx) {
        S = { v: 1, players, mode: opts.mode, len: opts.len, start: '', goal: '', target: 0, ladders: [], turn: 0,
          turnsTaken: [], reached: [], finishTurn: null, maker: makerIdx || 0, phase: 'play', hist: [], gaveUp: false, recent: (S && S.recent) || [] };
        overShown = false;
        if (S.mode === 'make') { S.phase = 'make'; mk = { a: '', b: '', sel: 'a', result: null, predict: null }; save(); renderMake(); return; }
        const pz = makePuzzle(S.len, S.recent);
        if (!pz) { TD.clear(root); root.appendChild(h('div', { class: 'card' }, h('p', null, 'The word list is not ready yet. Try again in a moment.'), h('button', { class: 'btn', onclick: setup }, 'Back'))); return; }
        beginPuzzle(pz);
      }

      function beginPuzzle(pz) {
        Object.assign(S, { start: pz.start, goal: pz.goal, target: pz.target, phase: 'play', hist: [], gaveUp: false, finishTurn: null, predict: pz.predict || null });
        S.recent = (S.recent || []).concat([pz.start, pz.goal]).slice(-30);
        const n = S.players.length;
        S.ladders = S.mode === 'race' ? S.players.map(() => [pz.start]) : [[pz.start]];
        S.who = S.ladders.map(() => [-1]);
        S.turnsTaken = Array(n).fill(0);
        S.reached = Array(n).fill(null);
        S.turn = solvers()[0];
        resetEdit();
        save();
        renderPlay();
      }

      function resume() {
        overShown = true; // a finished game reloads to its end screen without a second celebration
        if (S.phase === 'make') { mk = { a: '', b: '', sel: 'a', result: null, predict: null }; renderMake(); }
        else if (S.phase === 'over') renderOver();
        else { overShown = false; resetEdit(); renderPlay(); }
      }
      const resetEdit = () => { edit = { pos: -1, ch: null }; hintStep = 0; undoArmed = false; giveArmed = false; msg = ''; };

      // ---------- keyboard ----------
      // The same QWERTY layout and key size as the other word games: ⌫ on the left of the bottom row, the action key on the right.
      function keyboard(onKey, extraKeys, pulse) {
        const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
        return h('div', { class: 'wl-kb' + (pulse ? ' pulse' : '') }, rows.map((r, ri) => h('div', { class: 'wl-kbrow' },
          ri === 2 ? extraKeys[0] : null,
          [...r].map((c) => h('button', { class: 'wl-key', 'data-k': c, onclick: () => onKey(c) }, U(c))),
          ri === 2 ? extraKeys[1] : null)));
      }

      // The key just tapped gives a small press, since every tap repaints the keyboard (iPad Safari shows no :active).
      const pressed = (ch) => { const k = root.querySelector('.wl-kb [data-k="' + ch + '"]'); if (k) TD.fx.pop(k, { scale: 0.9 }); };
      // ---------- tiles ----------
      const tiles = (w, o = {}) => h('div', { class: 'wl-word' + (o.cls ? ' ' + o.cls : '') }, [...w].map((c, i) => h(o.tap ? 'button' : 'span', {
        class: 'wl-t' + (o.changed === i ? ' changed' : '') + (o.match && S.goal[i] === c ? ' match' : '') + (o.sel === i ? ' sel' : ''),
        onclick: o.tap ? () => o.tap(i) : null, 'aria-label': o.tap ? 'Change letter ' + (i + 1) : null,
      }, c === '?' ? '' : U(c))));
      const changedAt = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return i; return -1; };

      // o.hide: someone else's Race ladder during play. Its middle rungs show as dots, so nobody copies the leader.
      function ladderEl(lad, o = {}) {
        const who = o.who || [];
        const box = h('div', { class: 'wl-ladder' + (o.small ? ' small' : '') + (o.color ? ' own' : '') + (o.hide ? ' hid' : ''), style: (o.color ? '--pc:' + o.color + ';' : '') + '--len:' + S.len });
        if (o.label) box.appendChild(h('div', { class: 'wl-lab' }, o.label));
        const list = h('div', { class: 'wl-rungs' });
        lad.forEach((w, i) => {
          const isGoal = w === S.goal && i > 0;
          list.appendChild(h('div', { class: 'wl-rung' + (i === 0 ? ' start' : '') + (isGoal ? ' goal' : '') + (i === lad.length - 1 && i > 0 && !isGoal ? ' newest' : '') },
            h('span', { class: 'wl-num' + (who[i] >= 0 && S.players[who[i]] ? ' by' : ''), style: who[i] >= 0 && S.players[who[i]] ? '--pc:' + S.players[who[i]].color : null,
              title: who[i] >= 0 && S.players[who[i]] ? S.players[who[i]].name : null }, i === 0 ? '' : String(i)),
            o.hide && i > 0 && !isGoal ? tiles('•'.repeat(w.length), { cls: 'hid' }) : tiles(w, { changed: i ? changedAt(lad[i - 1], w) : -1, match: i > 0 && !isGoal }),
            h('span', { class: 'wl-num' }, '')));
        });
        const done = lad[lad.length - 1] === S.goal && lad.length > 1;
        if (!done) {
          const blanks = Math.max(0, S.target - lad.length);
          for (let i = 0; i < blanks && !o.small; i++) list.appendChild(h('div', { class: 'wl-rung blank' }, h('span', { class: 'wl-num' }), tiles('?'.repeat(S.len)), h('span', { class: 'wl-num' })));
          if (!o.small || true) list.appendChild(h('div', { class: 'wl-rung goal far' }, h('span', { class: 'wl-num' }, '🏁'), tiles(S.goal), h('span', { class: 'wl-num' })));
        }
        box.appendChild(list);
        return box;
      }

      // ---------- play ----------
      function candidate() {
        if (edit.pos < 0 || !edit.ch) return null;
        const t = top(S.turn);
        return t.slice(0, edit.pos) + edit.ch + t.slice(edit.pos + 1);
      }
      function checkCand(c) {
        const t = top(S.turn);
        if (!c) return { ok: false };
        if (c === t) return { ok: false, why: 'That is the same letter. Pick a different one.' };
        if (ladderOf(S.turn).includes(c)) return { ok: false, why: U(c) + ' is already on the ladder. Try another letter.' };
        if (!(TD.WORDS.isWord(c) || wlGraph(S.len).set.has(c) || c === S.goal)) return { ok: false, why: '❌ ' + U(c) + ' is not in the word list. Try another letter.' };
        return { ok: true, why: (c === S.goal ? '🏁 ' + U(c) + ' is the goal. ' : '✅ ' + U(c) + ' is a word. ') + 'Tap Add.' };
      }

      function snapshot() {
        S.hist.push(JSON.stringify({ ladders: S.ladders, who: S.who, turn: S.turn, turnsTaken: S.turnsTaken, reached: S.reached, finishTurn: S.finishTurn }));
        if (S.hist.length > 60) S.hist.shift();
      }

      function addRung() {
        settle();
        const c = candidate();
        if (!c) return;
        if (!checkCand(c).ok) { TD.fx.shake(root.querySelector('.wl-edit .wl-word'), { px: 9, sound: 'nope' }); return; }
        snapshot();
        const k = S.mode === 'race' ? S.turn : 0;
        ladderOf(S.turn).push(c);
        whoOf(S.turn)[ladderOf(S.turn).length - 1] = S.turn;
        guideEvent('rung');
        TD.sound(c === S.goal ? 'chime' : 'slide');
        added = k;
        afterTurn(c === S.goal);
        if (added != null && S.phase !== 'over') slideRung(added);
        added = null;
      }
      let added = null; // the ladder that just got a rung, so finish() can show it arriving
      function passTurn() {
        settle();
        snapshot();
        TD.sound('tap');
        msg = P(S.turn).name + ' passed.';
        afterTurn(false, true);
      }
      function afterTurn(reachedGoal, passed) {
        const i = S.turn;
        S.turnsTaken[i]++;
        const keepMsg = passed ? msg : '';
        resetEdit();
        msg = keepMsg;
        if (S.mode !== 'race') {
          if (reachedGoal) { finish(); return; }
          const sv = solvers();
          S.turn = sv[(sv.indexOf(i) + 1) % sv.length];
          save(); renderPlay(); return;
        }
        if (reachedGoal) {
          S.reached[i] = S.ladders[i].length - 1;
          if (S.finishTurn == null) S.finishTurn = S.turnsTaken[i];
        }
        const n = S.players.length;
        let next = -1;
        for (let k = 1; k <= n; k++) {
          const j = (i + k) % n;
          if (S.reached[j] != null) continue;
          if (S.finishTurn != null && S.turnsTaken[j] >= S.finishTurn) continue;
          next = j; break;
        }
        if (next < 0) { finish(); return; }
        if (reachedGoal) msg = P(i).name + ' reached ' + U(S.goal) + ' in ' + S.reached[i] + ' steps. ' + P(next).name + ' has one more turn to tie.';
        S.turn = next;
        save(); renderPlay();
      }

      function undo() {
        settle();
        if (!S.hist.length) return;
        const st = JSON.parse(S.hist.pop());
        Object.assign(S, st);
        resetEdit();
        msg = 'Took back the last turn.';
        save(); renderPlay();
      }

      function hintBox() {
        const t = top(S.turn);
        if (hintStep === 0) return null;
        const box = h('div', { class: 'wl-hint' }, h('h2', null, '💡 Hint'));
        const matches = [...t].filter((c, i) => S.goal[i] === c).length;
        box.appendChild(h('p', null, matches
          ? U(t) + ' already has ' + matches + ' letter' + (matches > 1 ? 's' : '') + ' in the right place. Which letter could change next, and still make a word?'
          : 'No letter of ' + U(t) + ' matches ' + U(S.goal) + ' yet. Which goal letter could you fit in first?'));
        if (hintStep === 1) box.appendChild(h('button', { class: 'btn ghost wl-small', onclick: () => { hintStep = 2; renderPlay(); } }, 'Show me a good next word'));
        else {
          const g = graph();
          const d = goalDist.d;
          const left = stepsToGoal(g, d, t);
          if (left === Infinity) box.appendChild(h('p', { class: 'wl-no' }, 'From ' + U(t) + ' I can\'t find a way with everyday words. Take back a step and try another way.'));
          else {
            const nexts = left === 1 ? [S.goal] : g.nb(t).filter((n) => d.get(n) === left - 1 && !ladderOf(S.turn).includes(n));
            box.appendChild(h('p', { class: 'wl-yes' }, 'From ' + U(t) + ', the goal is ' + left + ' step' + (left > 1 ? 's' : '') + ' away.' +
              (nexts.length ? ' One good next word: ' + U(TD.pick(nexts)) + '.' : '')));
          }
        }
        box.appendChild(h('button', { class: 'btn primary wide mt', onclick: () => { hintStep = 0; renderPlay(); } }, 'Back to the ladder'));
        return h('div', { class: 'wl-hint-ov', onclick: (e) => { if (e.target === e.currentTarget) { hintStep = 0; renderPlay(); } } }, box);
      }

      function renderPlay() {
        if (!alive) return;
        TD.clear(root);
        const p = P(S.turn);
        const t = top(S.turn);
        const c = candidate();
        const chk = c ? checkCand(c) : null;
        const banner = TD.turnBanner();
        banner.set(p, p.name + (S.mode === 'race' ? "'s ladder" : "'s turn") + (S.mode === 'make' ? ' · puzzle by ' + P(S.maker).name : ''));
        const steps = ladderOf(S.turn).length - 1;
        const goalbar = h('div', { class: 'wl-goalbar' },
          h('div', { class: 'wl-gb-w' }, h('span', { class: 'wl-gb-l' }, 'Start'), tiles(S.start, { cls: 'mini start' })),
          h('span', { class: 'wl-arrow' }, '→'),
          h('div', { class: 'wl-gb-w' }, h('span', { class: 'wl-gb-l' }, 'Goal'), tiles(S.goal, { cls: 'mini goal' })),
          h('div', { class: 'wl-target' }, h('b', null, 'Can you do it in ' + S.target + '?'), h('span', null, (S.mode === 'race' ? p.name + ': ' : '') + steps + ' step' + (steps === 1 ? '' : 's') + ' so far')));

        // status line: says exactly what to do next
        let status;
        if (msg && edit.pos < 0) status = msg + ' ' + p.name + ': tap a letter of ' + U(t) + ' to change.';
        else if (edit.pos < 0) status = p.name + ': tap the letter of ' + U(t) + ' you want to change.';
        else if (!edit.ch) status = p.name + ': now tap a new letter on the keyboard.';
        else status = chk.why;
        const statusEl = h('div', { class: 'wl-status' + (chk && !chk.ok ? ' bad' : chk && chk.ok ? ' ok' : '') }, status);

        const editRow = h('div', { class: 'wl-edit' },
          h('div', { class: 'wl-edit-lab' }, 'Next rung'),
          tiles(c || t, { tap: (i) => {
            settle(); edit = { pos: i, ch: null }; msg = ''; TD.sound('tap'); renderPlay();
            TD.fx.pop(root.querySelectorAll('.wl-edit .wl-t')[i], { scale: 1.12 });
          }, sel: edit.pos, match: true, cls: 'big' + (edit.pos < 0 ? ' pulse' : '') }));
        const kb = keyboard((k) => {
          settle();
          if (edit.pos < 0) { msg = 'First tap a letter in the word.'; renderPlay(); TD.fx.shake(root.querySelector('.wl-edit .wl-word'), { sound: 'nope' }); return; }
          const key = root.querySelector('.wl-kb .wl-key[data-k="' + k + '"]'), at = key ? TD.fx.where(key) : null;
          edit.ch = k; renderPlay(); pressed(k);
          // The new letter flies up from its key into the word; a word that isn't allowed then shakes.
          const tile = root.querySelectorAll('.wl-edit .wl-t')[edit.pos];
          const ok = checkCand(candidate()).ok;
          TD.fx.move(tile, null, { from: at, duration: 0.3, lift: 1.12, sound: ok ? 'tap' : null })
            .then(() => { if (!ok && tile.isConnected) TD.fx.shake(root.querySelector('.wl-edit .wl-word'), { sound: 'nope' }); });
        }, [h('button', { class: 'wl-key wide back', 'aria-label': 'Clear', onclick: () => { settle(); resetEdit(); renderPlay(); } }, '⌫'), addBtnKey(chk)], edit.pos >= 0 && !edit.ch);

        const tools = h('div', { class: 'wl-tools' },
          h('button', { class: 'btn ghost', onclick: () => { settle(); hintStep = 1; renderPlay(); } }, '💡 Hint'),
          S.hist.length ? h('button', { class: 'btn ghost', onclick: () => { settle(); if (!undoArmed) { undoArmed = true; renderPlay(); return; } undo(); } }, undoArmed ? 'Tap again to take back' : '↶ Take back') : null,
          S.mode === 'race' ? h('button', { class: 'btn ghost', onclick: passTurn }, '⏭ Pass') : null,
          h('button', { class: 'btn ghost', onclick: () => { settle(); if (!giveArmed) { giveArmed = true; renderPlay(); return; } S.gaveUp = true; finish(); } }, giveArmed ? 'Tap again to stop' : '🏳️ Give up'));

        let ladders;
        if (S.mode === 'race') {
          ladders = h('div', { class: 'wl-ladders n' + S.players.length }, S.players.map((pl, i) => ladderEl(S.ladders[i], {
            small: true, color: pl.color, hide: i !== S.turn, label: pl.name + (S.reached[i] != null ? ' 🏁 ' + S.reached[i] : ' · ' + (S.ladders[i].length - 1) + ' 🪜'),
          })));
        } else ladders = ladderEl(S.ladders[0], { who: whoOf(0) });

        const play = h('div', { class: 'wl-play' + (S.mode === 'race' ? ' race' : '') },
          h('div', { class: 'wl-head' }, banner, goalbar),
          h('div', { class: 'wl-left' }, ladders),
          h('div', { class: 'wl-right' }, statusEl, editRow, kb, tools), hintBox());
        root.appendChild(play);
        maybeGuide();
        const rungs = play.querySelectorAll('.wl-rungs');
        rungs.forEach((r) => { const nw = r.querySelector('.newest, .goal:not(.far)'); if (nw && r.scrollHeight > r.clientHeight) r.scrollTop = Math.max(0, nw.offsetTop - r.clientHeight / 2); });
      }
      function addBtnKey(chk) {
        return h('button', { class: 'wl-key wide go wl-add' + (chk && chk.ok ? ' ready' : ''), disabled: !chk, 'aria-label': 'Add rung', onclick: addRung }, 'Add');
      }

      // ---------- finish ----------
      function finish() {
        S.phase = 'over';
        save();
        const g0 = ++gen, fresh = added;
        renderOver();
        if (overShown) return;
        overShown = true;
        let card;
        if (S.gaveUp) {
          card = () => TD.gameOver(Object.assign({ title: 'The ladder is unfinished', sub: 'Look at the shortest ladder on the screen. Which step would you have found?', color: '#1f4e5f' },
            S.mode === 'race' ? { winner: null, players: S.players } : {}));
        } else if (S.mode === 'race') {
          const done = S.players.map((_, i) => i).filter((i) => S.reached[i] != null);
          const best = Math.min(...done.map((i) => S.reached[i]));
          const win = done.filter((i) => S.reached[i] === best);
          const title = win.length > 1 ? 'A tie: ' + win.map((i) => P(i).name).join(' and ') : P(win[0]).name + ' wins!';
          const each = S.players.map((pl, i) => pl.name + (S.reached[i] != null ? ' ' + S.reached[i] + ' 🪜' : ' did not reach it')).join(' · ');
          card = () => TD.gameOver({ title, sub: 'Fewest steps from ' + U(S.start) + ' to ' + U(S.goal) + ': ' + each + '. The target was ' + S.target + '.', color: win.length > 1 ? '#1f4e5f' : P(win[0]).color,
            winner: win.length > 1 ? win.map(P) : P(win[0]), players: S.players });
        } else {
          const n = S.ladders[0].length - 1;
          const sub = (n < S.target ? 'Shorter than the iPad\'s ladder of ' + S.target + '. How did you find it?'
            : n === S.target ? 'Right on the target of ' + S.target + '.'
              : 'The target was ' + S.target + '. Which step could you skip?') + (S.mode === 'make' && S.predict ? ' ' + predictLine(n) : '');
          card = () => TD.gameOver({ title: 'You reached ' + U(S.goal) + ' in ' + n + ' steps', sub, color: '#2a9d8f', coop: true });
        }
        if (fresh == null || S.gaveUp) { card(); return; }
        // On the board first: the last rung slides in, then every finished ladder's goal rung lights up.
        slideRung(fresh).then(() => {
          const lads = root.querySelectorAll('.wl-ladder');
          const lit = S.mode === 'race' ? S.players.map((pl, i) => [lads[i], pl.color]).filter(([l], i) => l && S.reached[i] != null) : [[lads[0], '#2a9d8f']];
          return Promise.all(lit.map(([l, col]) => {
            const g = l && l.querySelector('.wl-rung.goal:not(.far)');
            if (!g) return null;
            TD.fx.burst(g, col, { n: 12, spread: 70 });
            return TD.fx.glowLine(g.querySelectorAll('.wl-t'), col, { gap: 0.06 });
          })).then(() => pause(500));
        }).then(() => { if (alive && g0 === gen) card(); });
      }

      // Make your own: the maker's guess against the result.
      function predictLine(n) {
        const m = P(S.maker).name;
        return m + ' guessed ' + S.predict + ' steps. ' + (n === S.predict ? 'Exactly right!' : 'It took ' + n + '. ' + (Math.abs(n - S.predict) === 1 ? 'Very close.' : 'What made it ' + (n > S.predict ? 'harder' : 'easier') + '?'));
      }
      function renderOver() {
        if (!alive) return;
        TD.clear(root);
        const banner = TD.turnBanner();
        let winner = null;
        if (S.mode === 'race' && !S.gaveUp) {
          const done = S.players.map((_, i) => i).filter((i) => S.reached[i] != null);
          const best = Math.min(...done.map((i) => S.reached[i]));
          const win = done.filter((i) => S.reached[i] === best);
          winner = win.length === 1 ? P(win[0]) : null;
          banner.set(winner || { color: '#1f4e5f' }, winner ? winner.name + ' wins in ' + best + ' steps' : 'A tie in ' + best + ' steps');
        } else banner.set({ color: S.gaveUp ? '#1f4e5f' : '#2a9d8f' }, S.gaveUp ? 'Ladder unfinished' : 'You reached ' + U(S.goal));
        const g = wlGraph(S.len);
        const best = shortestPath(g, S.start, S.goal);
        // When a finished ladder is already as short as mine, show a different shortest ladder instead of repeating it.
        const done = S.mode === 'race' ? S.players.map((_, i) => i).filter((i) => S.reached[i] != null) : S.gaveUp ? [] : [0];
        const bestN = best ? best.length - 1 : Infinity;
        const top = done.filter((i) => S.ladders[i].length - 1 <= bestN);
        let head = 'A shortest ladder', show = best, foot = best ? bestN + ' steps. Other ladders of the same length may exist. Can you find one?' : '';
        if (best && top.length) {
          const names = top.map((i) => P(i).name), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
          const shorter = top.some((i) => S.ladders[i].length - 1 < bestN);
          const alt = pathAvoid(g, S.start, S.goal, new Set(top.flatMap((i) => S.ladders[i].slice(1, -1))));
          head = S.mode !== 'race' ? (shorter ? 'Your ladder is shorter than mine!' : 'Your ladder is one of the shortest')
            : top.length > 1 ? list + (shorter ? ' beat my ladder' : ' all found a shortest ladder') : list + (shorter ? '\'s ladder is shorter than mine!' : '\'s ladder is one of the shortest');
          if (shorter) foot = 'My shortest used ' + bestN + ' steps with everyday words.';
          else if (alt && alt.length === best.length) { show = alt; foot = 'Another ladder of ' + bestN + ' steps, with different words.'; }
          else { show = null; foot = 'I can\'t find another ladder this short with different words.'; }
        }
        const ladders = S.mode === 'race'
          ? h('div', { class: 'wl-ladders n' + S.players.length }, S.players.map((pl, i) => ladderEl(S.ladders[i], { small: true, color: pl.color, label: pl.name })))
          : ladderEl(S.ladders[0], { who: whoOf(0) });
        const wrap = h('div', { class: 'wl-over' },
          h('div', null, ladders),
          h('div', { class: 'card wl-best' },
            h('h3', null, head),
            show ? h('div', { class: 'wl-bestlist' }, show.map((w, i) => [i ? h('span', { class: 'wl-arrow' }, '→') : null, tiles(w, { cls: 'mini' })])) : best ? null : h('p', null, 'I could not find one with everyday words.'),
            h('p', { class: 'muted small mt' }, foot),
            S.mode === 'make' && S.predict && !S.gaveUp ? h('p', { class: 'wl-predict' }, '🔮 ' + predictLine(S.ladders[0].length - 1)) : null));
        const btns = h('div', { class: 'row center' },
          S.mode === 'make'
            ? h('button', { class: 'btn primary big', onclick: () => { settle(); gen++; const ps = S.players; const nm = (S.maker + 1) % ps.length; startNew(ps, nm); } }, 'Next: ' + P((S.maker + 1) % S.players.length).name + ' makes one')
            : h('button', { class: 'btn primary big', onclick: () => { settle(); gen++; const ps = S.players; startNew(ps.slice(1).concat(ps[0])); } }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { settle(); gen++; TD.store.del(KEY); S = null; setup(); } }, 'Change players'));
        root.appendChild(h('div', { class: 'wl-overwrap' }, banner, wrap, h('div', { class: 'game-over mt' }, btns)));
      }

      // ---------- make your own ----------
      function renderMake() {
        if (!alive) return;
        TD.clear(root);
        const p = P(S.maker);
        const banner = TD.turnBanner();
        banner.set(p, p.name + ': make a ladder puzzle');
        const aOk = mk.a.length >= 3 && TD.WORDS.isWord(mk.a), ready = mk.a.length >= 3 && mk.b.length === mk.a.length;
        // After a real start word, the Goal row pulses once to show where to tap next.
        const nudge = mk.sel === 'a' && aOk && !mk.b;
        const slotRow = (key, label) => {
          const w = mk[key];
          const cells = [];
          for (let i = 0; i < 5; i++) cells.push(h('span', { class: 'wl-t' + (i < w.length ? '' : ' empty') + (mk.sel === key && i === w.length ? ' cursor' : '') }, w[i] ? U(w[i]) : ''));
          return h('button', { class: 'wl-mkrow' + (mk.sel === key ? ' on' : '') + (key === 'b' && nudge ? ' nudge' : ''), onclick: () => { mk.sel = key; mk.result = null; renderMake(); } },
            h('span', { class: 'wl-mklab' }, label), h('span', { class: 'wl-word big' }, cells));
        };
        let status, cls = '';
        if (mk.result && mk.result.ok) { status = '✅ It can be done in ' + mk.result.target + ' steps. How many steps will the others need?'; cls = ' ok'; }
        else if (mk.result) { status = mk.result.why; cls = ' bad'; }
        else if (mk.sel === 'a') {
          status = mk.a.length < 3 ? p.name + ': type a start word of 3, 4 or 5 letters.'
            : aOk ? U(mk.a) + '. Tap Goal and type the goal word.' : U(mk.a) + ' is not a word yet. Keep typing, or tap ⌫.';
        } else status = mk.a.length < 3 ? 'Tap Start and type the start word first.' : ready ? U(mk.a) + ' to ' + U(mk.b) + '. Tap Check.' : p.name + ': type a goal word of ' + mk.a.length + ' letters.';
        const kb = keyboard((k) => {
          mk.result = null;
          const cap = mk.sel === 'b' && mk.a.length >= 3 ? mk.a.length : 5;
          if (mk[mk.sel].length < cap) mk[mk.sel] += k;
          if (mk.sel === 'a' && mk.a.length >= 5) mk.sel = 'b';
          TD.sound('tap'); renderMake(); pressed(k);
        }, [h('button', { class: 'wl-key wide back', 'aria-label': 'Delete', onclick: () => { mk.result = null; mk[mk.sel] = mk[mk.sel].slice(0, -1); renderMake(); } }, '⌫'),
          h('button', { class: 'wl-key wide go', 'aria-label': 'Check', disabled: !ready, onclick: checkMake }, 'Check')]);
        const solversNames = solvers().map((i) => P(i).name).join(' and ');
        const ok = mk.result && mk.result.ok;
        // The maker's prediction gives them a job while the others climb; it is shown against the result at the end.
        const predict = ok ? h('div', { class: 'wl-guess' }, h('span', null, '🔮 Your guess:'),
          [0, 1, 2, 3, 4].map((d) => mk.result.target + d).map((n) => h('button', { class: 'seg-btn' + (mk.predict === n ? ' on' : ''), onclick: () => { mk.predict = n; renderMake(); } }, String(n)))) : null;
        root.appendChild(h('div', { class: 'wl-make' },
          banner,
          h('p', { class: 'wl-status' + cls }, status),
          slotRow('a', 'Start'), slotRow('b', 'Goal'),
          ok ? predict : kb,
          h('div', { class: 'wl-tools' },
            ok ? h('button', { class: 'btn primary big', onclick: () => { beginPuzzle({ start: mk.a, goal: mk.b, target: mk.result.target, predict: mk.predict }); } }, 'Challenge ' + solversNames) : null,
            ok ? h('button', { class: 'btn ghost', onclick: () => { mk.result = null; renderMake(); } }, '✏️ Change it') : null,
            h('button', { class: 'btn ghost', onclick: () => {
              const pz = makePuzzle(TD.pick([3, 4]), S.recent);
              if (pz) { mk.a = pz.start; mk.b = pz.goal; mk.sel = 'b'; mk.result = null; renderMake(); }
            } }, '🎲 Give me an idea')),
          h('p', { class: 'muted small center' }, 'Tip: short words with common letters make the best ladders. Try CAT to DOG.')));
      }
      function checkMake() {
        const a = mk.a, b = mk.b;
        const bad = (why) => { mk.result = { ok: false, why }; renderMake(); TD.fx.shake(root.querySelector('.wl-make .wl-status'), { sound: 'nope' }); };
        if (a.length < 3) return bad('The start word needs 3, 4 or 5 letters.');
        if (b.length !== a.length) return bad('The goal needs ' + a.length + ' letters, like ' + U(a) + '.');
        if (!TD.WORDS.isWord(a)) return bad('❌ ' + U(a) + ' is not in the word list.');
        if (!TD.WORDS.isWord(b)) return bad('❌ ' + U(b) + ' is not in the word list.');
        if (a === b) return bad('Pick two different words.');
        if (oneApart(a, b)) return bad('Those are only one step apart. Pick a goal further away.');
        const path = shortestPath(wlGraph(a.length), a, b);
        if (!path) return bad('I can\'t find a ladder from ' + U(a) + ' to ' + U(b) + ' with everyday words. Try another goal.');
        mk.result = { ok: true, target: path.length - 1 };
        TD.sound('chime');
        S.len = a.length;
        renderMake();
      }

      function injectCss() {
        if (document.getElementById('css-wordladder')) return;
        const css = `
.game-wordladder .wl-resume { max-width: 520px; margin-left: auto; margin-right: auto; }
.game-wordladder .wl-opts h3 { margin-top: 4px; }
.game-wordladder .wl-word { display: inline-flex; gap: 5px; }
.game-wordladder .wl-t {
  width: 40px; height: 46px; border-radius: 9px; display: inline-flex; align-items: center; justify-content: center;
  background: #fff; border: 2px solid #cfc4b0; font-weight: 900; font-size: 1.5rem; color: var(--ink); padding: 0;
  box-shadow: 0 2px 0 #cfc4b0;
}
.game-wordladder .wl-t.match { background: #d8f0e6; border-color: #2a9d8f; color: #145c41; }
.game-wordladder .wl-t.changed { border-color: #f2b632; border-width: 3px; box-shadow: 0 2px 0 #b9860f; }
.game-wordladder .wl-word.mini .wl-t { width: 28px; height: 32px; font-size: 1.05rem; border-radius: 7px; }
.game-wordladder .wl-word.start .wl-t, .game-wordladder .wl-rung.start .wl-t { background: #1f4e5f; border-color: #163a47; color: #fff; }
.game-wordladder .wl-word.goal .wl-t, .game-wordladder .wl-rung.goal .wl-t { background: #2a9d8f; border-color: #1d6f65; color: #fff; }
.game-wordladder .wl-rung.goal.far .wl-t { background: #e3f3ee; border: 2px dashed #2a9d8f; color: #1d6f65; box-shadow: none; }
.game-wordladder .wl-word.big .wl-t { width: 62px; height: 70px; font-size: 2.3rem; border-radius: 14px; }
.game-wordladder button.wl-t { cursor: pointer; }
.game-wordladder .wl-t.sel { border-color: #e4572e; border-width: 4px; background: #fff4c9; transform: translateY(-4px); }
.game-wordladder .wl-word.pulse .wl-t { animation: wl-pulse 1.4s ease-in-out 3; }
@keyframes wl-pulse { 0%,100% { box-shadow: 0 2px 0 #cfc4b0; } 50% { box-shadow: 0 0 0 5px rgba(242,182,50,.55); } }

.game-wordladder .wl-head { display: flex; flex-direction: column; gap: 8px; }
.game-wordladder .wl-head .turn { margin: 0; }
.game-wordladder .wl-goalbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px 12px; }
.game-wordladder .wl-gb-w { display: flex; align-items: center; gap: 6px; }
.game-wordladder .wl-gb-l { font-weight: 800; font-size: .85rem; color: var(--muted); }
.game-wordladder .wl-arrow { font-weight: 900; color: var(--muted); font-size: 1.2rem; }
.game-wordladder .wl-target { display: flex; flex-direction: column; align-items: center; line-height: 1.2; background: #fff4d6; border-radius: 12px; padding: 4px 12px; }
.game-wordladder .wl-target span { font-size: .85rem; color: var(--muted); font-weight: 700; }

.game-wordladder .wl-ladder {
  position: relative; border-radius: 16px; padding: 8px 6px; background:
  linear-gradient(90deg, transparent 18px, #b07a45 18px, #c48a52 26px, #9a6636 30px, transparent 30px, transparent calc(100% - 30px), #9a6636 calc(100% - 30px), #c48a52 calc(100% - 26px), #b07a45 calc(100% - 18px), transparent calc(100% - 18px)),
  #fffdf8; border: 2px solid var(--line);
}
.game-wordladder .wl-ladder.own { border-color: var(--pc); border-width: 3px; }
.game-wordladder .wl-lab { text-align: center; font-weight: 800; color: var(--pc, var(--ink)); background: #fffdf8; position: relative; z-index: 1; font-size: .95rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.game-wordladder .wl-rungs { display: flex; flex-direction: column; gap: 6px; max-height: calc(100dvh - 520px); min-height: 150px; overflow-y: auto; -webkit-overflow-scrolling: touch; position: relative; }
.game-wordladder .wl-rung { position: relative; display: flex; align-items: center; justify-content: center; gap: 8px; padding: 2px 0; }
.game-wordladder .wl-rung::before { content: ''; position: absolute; left: 22px; right: 22px; top: 50%; height: 8px; margin-top: -4px; border-radius: 4px; background: linear-gradient(180deg, #e0ac74, #c48a52); z-index: 0; }
.game-wordladder .wl-rung > * { position: relative; z-index: 1; }
.game-wordladder .wl-rung.blank .wl-t { background: #f6f1e7; border-style: dashed; box-shadow: none; }
.game-wordladder .wl-num { width: 22px; font-size: .8rem; font-weight: 800; color: #6b4a00; text-align: center; }
.game-wordladder .wl-ladder.small .wl-t { width: 26px; height: 30px; font-size: 1rem; border-radius: 6px; border-width: 2px; }
.game-wordladder .wl-ladder.small .wl-num { width: 14px; font-size: .7rem; }
.game-wordladder .wl-ladder.small { padding: 6px 2px; background:
  linear-gradient(90deg, transparent 6px, #b07a45 6px, #9a6636 12px, transparent 12px, transparent calc(100% - 12px), #9a6636 calc(100% - 12px), #b07a45 calc(100% - 6px), transparent calc(100% - 6px)), #fffdf8; }
.game-wordladder .wl-ladder.small .wl-rung::before { left: 8px; right: 8px; height: 6px; margin-top: -3px; }
.game-wordladder .wl-ladder.small .wl-word { gap: 3px; }
.game-wordladder .wl-ladders { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.game-wordladder .wl-ladders.n3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }

.game-wordladder .wl-status { min-height: 3em; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 800; font-size: 1.02rem; line-height: 1.3; }
.game-wordladder .wl-status.bad { color: #8a2d0e; }
.game-wordladder .wl-status.ok { color: #145c41; }
.game-wordladder .wl-edit { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.game-wordladder .wl-edit-lab { font-size: .8rem; font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; }

.game-wordladder .wl-kb { display: flex; flex-direction: column; gap: 6px; width: 100%; }
.game-wordladder .wl-kbrow { display: flex; gap: 5px; justify-content: center; }
.game-wordladder .wl-key {
  position: relative; flex: 1 1 0; max-width: 60px; min-width: 0; min-height: 52px; border-radius: 10px; border: 0; font-size: 1.25rem; font-weight: 900; color: var(--ink);
  background: linear-gradient(180deg, #ffffff, #f1ebdf); box-shadow: 0 3px 0 #cfc4b0; padding: 0;
}
.game-wordladder .wl-key.wide { flex: 1.6 1 0; max-width: 96px; font-size: 1rem; }
.game-wordladder .wl-key:active { transform: translateY(2px); box-shadow: 0 1px 0 #cfc4b0; }
.game-wordladder .wl-key.back { background: linear-gradient(180deg, #f6efe2, #e6dccb); }
.game-wordladder .wl-key.go { background: linear-gradient(180deg, #3bb3a4, #2a9d8f); color: #fff; box-shadow: 0 3px 0 #1d6f65; }
.game-wordladder .wl-key.go.ready { animation: wl-pulse 1.4s ease-in-out 3; }
.game-wordladder .wl-key:disabled { opacity: .4; }
.game-wordladder .wl-kb.pulse .wl-key:not(.back):not(.go) { animation: wl-pulse 1.4s ease-in-out 3; }
@media (prefers-reduced-motion: reduce) { .game-wordladder .wl-key, .game-wordladder .wl-word.pulse .wl-t, .game-wordladder .wl-rung.newest .wl-word { animation: none !important; } }
.game-wordladder .wl-num.by { color: var(--pc); }
.game-wordladder .wl-num.by::before { content: ''; display: block; width: 10px; height: 10px; margin: 0 auto 1px; border-radius: 50%; background: var(--pc); }
body.wl-gwait .td-guide-bubble .btn.primary { display: none; }

.game-wordladder .wl-tools { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.game-wordladder .wl-tools .btn { min-height: 46px; padding: 6px 12px; font-size: .95rem; }
.game-wordladder .wl-hint-ov { position: fixed; inset: 0; z-index: 60; background: rgba(20,30,38,.5); display: flex; align-items: center; justify-content: center; padding: 16px; }
.game-wordladder .wl-hint { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 18px; padding: 18px; text-align: center; max-width: 480px; width: 100%; }
.game-wordladder .wl-hint p { font-weight: 700; font-size: 1.05rem; }
.game-wordladder .wl-hint p + p { margin-top: 10px; }
.game-wordladder .wl-small { min-height: 44px; padding: 4px 12px; margin-top: 6px; font-size: .92rem; }
.game-wordladder .wl-yes { color: #145c41; }
.game-wordladder .wl-no { color: #8a2d0e; }

.game-wordladder .wl-play { display: flex; flex-direction: column; gap: 8px; }
.game-wordladder .wl-right { display: flex; flex-direction: column; gap: 8px; }
@media (max-width: 520px) {
  .game-wordladder .wl-word.big .wl-t { width: 50px; height: 54px; font-size: 1.8rem; }
  .game-wordladder .wl-key { min-height: 46px; font-size: 1.05rem; border-radius: 8px; }
  .game-wordladder .wl-kb { gap: 5px; }
  .game-wordladder .wl-kbrow { gap: 4px; }
  .game-wordladder .wl-play, .game-wordladder .wl-right { gap: 6px; }
  .game-wordladder .wl-rungs { max-height: calc(100dvh - 584px); min-height: 110px; gap: 3px; }
  .game-wordladder .wl-ladder.small .wl-t { width: 21px; height: 26px; font-size: .85rem; }
  .game-wordladder .wl-ladder.small .wl-word { gap: 2px; }
  .game-wordladder .wl-tools .btn { font-size: .85rem; padding: 4px 9px; }
  .game-wordladder .wl-status { font-size: .95rem; min-height: 2.7em; }
  .game-wordladder .wl-goalbar { gap: 4px 6px; }
  .game-wordladder .wl-gb-l { font-size: .75rem; }
  .game-wordladder .wl-gb-w { gap: 4px; }
  .game-wordladder .wl-word.mini { gap: 2px; }
  .game-wordladder .wl-word.mini .wl-t { width: 22px; height: 27px; font-size: .9rem; border-radius: 6px; }
  .game-wordladder .wl-target { flex-direction: row; gap: 8px; padding: 2px 10px; }
  .game-wordladder .wl-target b { font-size: .95rem; }
  .game-wordladder .wl-t { width: 31px; height: 37px; font-size: 1.2rem; }
}
@media (min-width: 760px) and (min-height: 1000px) {
  .game-wordladder .wl-key { min-height: 70px; font-size: 1.6rem; max-width: 74px; }
  .game-wordladder .wl-key.wide { max-width: 110px; font-size: 1.1rem; }
  .game-wordladder .wl-rungs { max-height: calc(100dvh - 700px); min-height: 240px; }
}
@media (orientation: landscape) and (min-width: 900px) {
  .game-wordladder .wl-play { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); grid-template-areas: "head head" "left right"; gap: 10px 20px; align-items: start; }
  .game-wordladder .wl-head { grid-area: head; }
  .game-wordladder .wl-left { grid-area: left; }
  .game-wordladder .wl-right { grid-area: right; }
  .game-wordladder .wl-rungs { max-height: calc(100dvh - 300px); }
  .game-wordladder .wl-head { flex-direction: row; align-items: center; }
  .game-wordladder .wl-head .turn { flex: 0 1 auto; padding-left: 18px; padding-right: 18px; }
  .game-wordladder .wl-goalbar { flex: 1; }
  /* Race: bigger tiles in the small ladders, rails clear of the labels, and the ladders use the height */
  .game-wordladder .wl-ladder.small { container-type: inline-size; padding: 6px 12px; background:
    linear-gradient(90deg, transparent 3px, #b07a45 3px, #9a6636 9px, transparent 9px, transparent calc(100% - 9px), #9a6636 calc(100% - 9px), #b07a45 calc(100% - 3px), transparent calc(100% - 3px)), #fffdf8; }
  .game-wordladder .wl-ladder.small .wl-rung { gap: 4px; }
  .game-wordladder .wl-ladder.small .wl-rung::before { left: -6px; right: -6px; }
  .game-wordladder .wl-play.race { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); }
  .game-wordladder .wl-ladder.small .wl-t { width: max(22px, min(34px, calc((100cqw - 4px) / var(--len, 4) - 3px))); height: 38px; font-size: 1.2rem; }
  .game-wordladder .wl-ladder.small .wl-num { display: none; }
  .game-wordladder .wl-ladder.small .wl-rungs { min-height: calc(100dvh - 330px); max-height: calc(100dvh - 330px); }
}
@media (min-width: 900px) and (max-height: 900px) { .game-wordladder .wl-key { min-height: 60px; font-size: 1.4rem; max-width: 64px; } }
.game-wordladder .wl-make { max-width: 600px; margin: 0 auto; display: flex; flex-direction: column; gap: 10px; }
.game-wordladder .wl-make .turn { margin: 0; }
.game-wordladder .wl-mkrow { display: flex; align-items: center; gap: 12px; justify-content: center; background: #fffdf8; border: 3px solid var(--line); border-radius: 16px; padding: 8px; }
.game-wordladder .wl-mkrow.on { border-color: var(--rail); background: #eef5f6; }
.game-wordladder .wl-mklab { width: 3.2em; font-weight: 800; text-align: right; }
.game-wordladder .wl-t.empty { background: #f6f1e7; border-style: dashed; box-shadow: none; }
.game-wordladder .wl-t.cursor { border-color: var(--rail); border-style: solid; }
.game-wordladder .wl-mkrow.nudge { animation: wl-nudge 1.2s ease-in-out 1; }
@keyframes wl-nudge { 0%,100% { box-shadow: none; } 50% { box-shadow: 0 0 0 6px rgba(242,182,50,.6); } }
@media (prefers-reduced-motion: reduce) { .game-wordladder .wl-mkrow.nudge { animation: none; border-color: #f2b632; } }
.game-wordladder .wl-guess { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: center; font-weight: 800; }
.game-wordladder .wl-guess .seg-btn { min-width: 52px; min-height: 52px; font-size: 1.2rem; border-radius: 12px; border: 2px solid var(--line); background: #fff; }
.game-wordladder .wl-guess .seg-btn.on { background: var(--rail); border-color: var(--rail); color: #fff; }
.game-wordladder .wl-predict { font-weight: 800; color: #6b4a00; background: #fff4c9; border-radius: 12px; padding: 6px 12px; margin-top: 8px; }
.game-wordladder .wl-word.hid .wl-t { background: #ece6dc; color: #9a948b; border-style: dashed; box-shadow: none; }
.game-wordladder .wl-overwrap { display: flex; flex-direction: column; gap: 10px; }
.game-wordladder .wl-overwrap .turn { margin: 0; }
.game-wordladder .wl-over { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); }
.game-wordladder .wl-over .wl-rungs { max-height: none; }
@media (min-width: 760px) { .game-wordladder .wl-over { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start; } }
.game-wordladder .wl-bestlist { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: center; }`;
        document.head.appendChild(h('style', { id: 'css-wordladder' }, css));
      }

      setup();
      return () => {
        alive = false; gen++; settle(); setWait(null);
        if (TD.guideCancel) TD.guideCancel(); // a guide or a "Show me how" card never follows the family out of the game
        else document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
      };
    },
  });
})();
