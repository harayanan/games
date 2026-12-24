// games/target.js — Target Number. Six tiles and a target; everyone works on paper against a timer,
// then each player shows their working on a tile keypad and the iPad checks it.
// Every puzzle is checked by a solver before it is dealt, so it always has an exact answer.
(function () {
  'use strict';

  const SMALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const BIG = [25, 50, 75, 100];
  const SAVE = 'target:game';

  const pop = (m) => { let c = 0; while (m) { m &= m - 1; c++; } return c; };

  // One step of working. Results must be whole numbers bigger than 0.
  function applyOp(a, op, b) {
    if (op === '+') return a + b;
    if (op === '−') return a - b > 0 ? a - b : null;
    if (op === '×') return a * b;
    if (op === '÷') return b > 0 && a % b === 0 ? a / b : null;
    return null;
  }

  // Exact solver: for every subset of tiles, every value it can make (whole numbers > 0 only).
  // vals[mask] : Map value -> null (single tile) or [op, maskP, p, maskQ, q]
  // best       : Map value -> smallest mask that makes it (fewest tiles, so fewest steps)
  function solve(tiles, cap) {
    cap = cap || 60000;
    const n = tiles.length, full = (1 << n) - 1;
    const vals = new Array(full + 1);
    const order = [];
    for (let m = 1; m <= full; m++) order.push(m);
    order.sort((a, b) => pop(a) - pop(b) || a - b);
    const best = new Map();
    for (const m of order) {
      const map = new Map();
      if (pop(m) === 1) {
        map.set(tiles[31 - Math.clz32(m)], null);
      } else {
        for (let a = (m - 1) & m; a > 0; a = (a - 1) & m) {
          const b = m ^ a;
          if (a < b) continue; // each split once
          const A = Array.from(vals[a].keys()), B = Array.from(vals[b].keys());
          for (let i = 0; i < A.length; i++) {
            const x = A[i];
            for (let j = 0; j < B.length; j++) {
              const y = B[j];
              let p = x, q = y, mp = a, mq = b;
              if (y > x) { p = y; q = x; mp = b; mq = a; }
              let v = p + q;
              if (v <= cap && !map.has(v)) map.set(v, ['+', mp, p, mq, q]);
              if (p > q) { v = p - q; if (!map.has(v)) map.set(v, ['−', mp, p, mq, q]); }
              if (q > 1) {
                v = p * q;
                if (v <= cap && !map.has(v)) map.set(v, ['×', mp, p, mq, q]);
                if (p % q === 0) { v = p / q; if (!map.has(v)) map.set(v, ['÷', mp, p, mq, q]); }
              }
            }
          }
        }
      }
      vals[m] = map;
      for (const v of map.keys()) if (!best.has(v)) best.set(v, m);
    }
    return { tiles, vals, best };
  }

  function stepsFor(sol, mask, v) {
    const out = [];
    const walk = (m, val) => {
      const node = sol.vals[m].get(val);
      if (!node) return;
      walk(node[1], node[2]);
      walk(node[3], node[4]);
      out.push({ a: node[2], op: node[0], b: node[4], r: val });
    };
    walk(mask, v);
    return out;
  }

  // Independent check: each step uses numbers still available (tiles or earlier results), once each.
  function verify(tiles, steps, target) {
    const avail = tiles.slice();
    const take = (x) => { const i = avail.indexOf(x); if (i < 0) return false; avail.splice(i, 1); return true; };
    for (const s of steps) {
      if (!take(s.a) || !take(s.b)) return false;
      const r = applyOp(s.a, s.op, s.b);
      if (r == null || r !== s.r || !Number.isInteger(r) || r <= 0) return false;
      avail.push(r);
    }
    if (target == null) return true;
    return steps.length > 0 && steps[steps.length - 1].r === target;
  }

  function dealTiles(level) {
    const small = TD.shuffle(SMALL.concat(SMALL));
    if (level === 'advanced') {
      const nb = TD.pick([2, 2, 2, 3, 3, 4]);
      return TD.shuffle(BIG).slice(0, nb).sort((a, b) => b - a).concat(small.slice(0, 6 - nb));
    }
    return [TD.pick([25, 50])].concat(small.slice(0, 5));
  }

  // Returns { tiles, target, way, sol, hard }. Only targets the solver can make exactly.
  // withHard (Medium only): also a harder target from the same tiles for players 2 and 3 (a handicap):
  // three digits, and the shortest way needs at least four tiles. hard = { target, way } or null.
  function makePuzzle(level, withHard) {
    const [lo, hi] = level === 'advanced' ? [101, 999] : [20, 200];
    for (let t = 0; t < 60; t++) {
      const tiles = dealTiles(level);
      const sol = solve(tiles);
      const any = [], easy = [];
      for (let v = lo; v <= hi; v++) {
        const m = sol.best.get(v);
        if (m == null || tiles.includes(v)) continue;
        const st = pop(m) - 1;
        if (st < 2) continue;
        any.push(v);
        if (st <= 3) easy.push(v);
      }
      const pool = level === 'advanced' ? any : (easy.length ? easy : any);
      if (!pool.length) continue;
      const target = TD.pick(pool);
      let hard = null;
      if (withHard && level !== 'advanced') {
        const hp = [];
        for (let v = 101; v <= 999; v++) {
          const m = sol.best.get(v);
          if (m != null && pop(m) >= 4 && v !== target && !tiles.includes(v)) hp.push(v);
        }
        if (!hp.length) continue;
        const ht = TD.pick(hp);
        hard = { target: ht, way: stepsFor(sol, sol.best.get(ht), ht) };
      }
      return { tiles, target, way: stepsFor(sol, sol.best.get(target), target), sol, hard };
    }
    throw new Error('Target: could not make a puzzle');
  }

  // target: one number for everyone, or an array with each player's own target.
  function scoreRound(target, values) {
    const d = values.map((v, i) => (v == null ? Infinity : Math.abs(v - (Array.isArray(target) ? target[i] : target))));
    const min = Math.min(...d);
    const band = min === 0 ? 10 : min <= 5 ? 7 : min <= 10 ? 5 : 0;
    return { dist: d, pts: d.map((x) => (x === min && band ? band : 0)) };
  }

  const stepText = (s) => s.a + ' ' + s.op + ' ' + s.b + ' = ' + s.r;

  const CSS = `
.game-target .tg-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
.game-target .tg-board { background: linear-gradient(#26404c, #15242c); border-radius: 18px; padding: 12px 16px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.08), 0 6px 0 #0d1a20; display: flex; align-items: center; justify-content: center;
  gap: 16px; color: #cfdde2; max-width: 640px; margin: 0 auto 14px; }
.game-target .tg-board .lbl { font-weight: 800; letter-spacing: .14em; font-size: .78rem; text-transform: uppercase; line-height: 1.3; }
.game-target .tg-flaps { display: flex; gap: 6px; }
.game-target .tg-board.two { gap: 22px; flex-wrap: wrap; }
.game-target .tg-tgt { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.game-target .tg-tgt .lbl { letter-spacing: .06em; max-width: 220px; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.game-target .tg-flap { width: 58px; height: 78px; border-radius: 8px; position: relative; overflow: hidden;
  background: linear-gradient(#34505d 0, #243a45 49%, #0b161b 49%, #0b161b 51%, #213641 51%, #1b2e37 100%);
  color: #f2b632; font: 800 3.1rem/78px ui-monospace, Menlo, Consolas, monospace; text-align: center;
  text-shadow: 0 0 10px rgba(242,182,50,.45); box-shadow: inset 0 -3px 0 rgba(0,0,0,.35), 0 2px 0 rgba(0,0,0,.4); }
.game-target .tg-flap.spin { animation: tg-flip .09s linear infinite; }
@keyframes tg-flip { 50% { transform: scaleY(.82); } }
.game-target .tg-tiles { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; perspective: 900px; max-width: 640px; margin: 0 auto 16px; }
.game-target .tg-tile { aspect-ratio: 1 / 1.08; position: relative; transform-style: preserve-3d;
  transition: transform .55s cubic-bezier(.3,1.35,.5,1); }
.game-target .tg-tile.down { transform: rotateY(180deg); }
.game-target .tg-face { position: absolute; inset: 0; border-radius: 14px; backface-visibility: hidden; -webkit-backface-visibility: hidden;
  display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: clamp(1.3rem, 5.2vw, 2.4rem); }
.game-target .tg-front { background: linear-gradient(#fffdf7, #f0e4cb); border: 2px solid #d8c7a1; box-shadow: 0 4px 0 #c2ad84, 0 6px 10px rgba(0,0,0,.08); color: var(--ink); }
.game-target .tg-front.big { background: linear-gradient(#3a7d92, #1f4e5f); border-color: #163a47; color: #fff; box-shadow: 0 4px 0 #0f2c36, 0 6px 10px rgba(0,0,0,.12); }
.game-target .tg-back { transform: rotateY(180deg); border: 3px solid #fff; box-shadow: 0 4px 0 #a8391a;
  background: radial-gradient(circle at 50% 50%, rgba(255,255,255,.25) 0 18%, transparent 19%), repeating-linear-gradient(45deg, #e4572e 0 7px, #cf4a24 7px 14px); }
.game-target .tg-mid { max-width: 640px; margin: 0 auto; }
.game-target .tg-ring { display: block; margin: 0 auto; width: 170px; height: 170px; }
.game-target .tg-ring text { font: 800 44px var(--font); fill: var(--ink); }
.game-target .tg-ring.low text { fill: var(--coral); }
.game-target .tg-ring .arc { transition: stroke-dashoffset .25s linear, stroke .3s; }
.game-target .tg-pad, .game-target .tg-padL, .game-target .tg-padR { display: flex; flex-direction: column; gap: 10px; }
@media (min-width: 900px) and (max-height: 900px) {
  .game-target .tg-compact .tg-mid { max-width: 940px; }
  .game-target .tg-pad:not(.typing) { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .game-target .tg-pad > .turn { grid-column: 1 / -1; }
}
.game-target .tg-nums { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
.game-target .tg-num { min-height: 54px; border-radius: 12px; border: 2px solid #d8c7a1; background: linear-gradient(#fffdf7, #f0e4cb);
  box-shadow: 0 3px 0 #c2ad84; font-weight: 900; font-size: 1.35rem; color: var(--ink); transition: transform .12s, opacity .2s; }
.game-target .tg-num.big { background: linear-gradient(#3a7d92, #1f4e5f); border-color: #163a47; color: #fff; box-shadow: 0 3px 0 #0f2c36; }
.game-target .tg-num.made { background: linear-gradient(#fff1c4, #f2c94c); border-color: #c79a1c; box-shadow: 0 3px 0 #a87f10; }
.game-target .tg-num.new { animation: tg-pop .3s ease-out; }
.game-target .tg-num.sel { transform: translateY(-4px); outline: 4px solid var(--pc, var(--coral)); outline-offset: 2px; }
.game-target .tg-num:disabled { opacity: .25; box-shadow: none; }
@keyframes tg-pop { from { transform: scale(.4); } to { transform: scale(1); } }
.game-target .tg-ops { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.game-target .tg-op { min-height: 54px; border-radius: 50px; border: 2px solid var(--rail); background: #fff; color: var(--rail);
  font-size: 1.7rem; font-weight: 900; box-shadow: 0 3px 0 var(--rail); }
.game-target .tg-op.on { background: var(--rail); color: #fff; }
.game-target .tg-op:disabled { opacity: .35; }
.game-target .tg-work { min-height: 48px; border: 2px dashed var(--line); border-radius: 12px; padding: 8px 12px; text-align: center;
  font-size: 1.3rem; font-weight: 800; background: #fffdf8; }
.game-target .tg-work .q { color: var(--muted); }
.game-target .tg-steps { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 4px; }
.game-target .tg-steps li { background: #f4eee2; border-radius: 10px; padding: 4px 12px; font-weight: 800; font-variant-numeric: tabular-nums; }
.game-target .tg-steps li b { color: #a87f10; }
.game-target .tg-msg { min-height: 1.4em; color: var(--coral); font-weight: 700; text-align: center; font-size: .95rem; }
.game-target .tg-field { font-size: 2rem; font-weight: 900; text-align: center; min-height: 60px; border: 2px solid var(--line); border-radius: 12px; background: #fffdf8; padding: 4px; }
.game-target .tg-digits { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.game-target .tg-res { display: flex; flex-direction: column; gap: 8px; }
.game-target .tg-pr { border-left: 8px solid var(--pc); background: #fff; border-radius: 12px; padding: 10px 14px; box-shadow: 0 2px 0 var(--line);
  display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; align-items: center; animation: tg-slide .35s ease-out both; }
.game-target .tg-pr .nm { font-weight: 800; }
.game-target .tg-pr .val { font-size: 1.5rem; font-weight: 900; color: var(--pc); }
.game-target .tg-pr .how { grid-column: 1 / -1; font-size: .9rem; color: var(--muted); }
.game-target .tg-pr .pts { font-weight: 900; font-size: 1.1rem; background: var(--pc); color: #fff; border-radius: 99px; padding: 2px 12px; justify-self: end; }
.game-target .tg-pr .pts.zero { background: #ddd5c6; color: var(--ink); }
@keyframes tg-slide { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: none; } }
.game-target .tg-way { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 14px; padding: 12px 16px; }
.game-target .tg-way ol { padding-left: 26px; }
.game-target .tg-way li { animation: tg-slide .35s ease-out both; }
.game-target .tg-compact .tg-board { padding: 8px 12px; margin-bottom: 10px; }
.game-target .tg-compact .tg-flap { width: 42px; height: 56px; font-size: 2.2rem; line-height: 56px; }
@media (max-width: 520px) {
  .game-target .tg-flap { width: 46px; height: 62px; font-size: 2.4rem; line-height: 62px; }
  .game-target .tg-tiles { gap: 7px; }
  .game-target .tg-nums { gap: 6px; }
  .game-target .tg-num { min-height: 48px; font-size: 1.15rem; }
  .game-target .tg-op { min-height: 46px; }
  .game-target .tg-pad { gap: 8px; }
  .game-target .tg-work { font-size: 1.1rem; min-height: 42px; padding: 6px 10px; }
  .game-target .tg-steps li { padding: 2px 10px; }
  .game-target .tg-compact .tg-board { padding: 6px 10px; }
  .game-target .tg-compact .tg-flap { width: 36px; height: 46px; font-size: 1.9rem; line-height: 46px; }
  .game-target .tg-pad .btn.big { min-height: 52px; font-size: 1.1rem; }
  .game-target .tg-pad .row .btn { padding: 8px 12px; min-height: 44px; font-size: .92rem; }
  .game-target .turn { padding: 8px 10px; font-size: 1.05rem; margin-bottom: 8px; }
}
.rd-target { display: block; width: 100%; max-width: 420px; height: auto; margin: 8px 0; }
.rd-target text { font-family: var(--font); font-weight: 800; }
`;

  const COACH = [
    'Which big tile gets you near the target fastest?',
    'How far is your best number from the target? Can the small tiles make that gap?',
    'Work backwards: what two numbers could make the target?',
    'Is there a times fact close to the target, like 7 × 25?',
    'Which tiles have you not used yet? Could one of them fix the last step?',
  ];
  function COACH_LIST() { return COACH.map((c) => '<li>' + c + '</li>').join(''); }

  const RULES = `
    <h3>What you need</h3>
    <p>The iPad, plus a pencil and some paper for each player.</p>
    <h3>Goal</h3>
    <p>Use the six number tiles to make the target number, or get as close to it as you can.</p>
    <h3>Setting up</h3>
    <ul>
      <li>Type your names. Pick a level, how long the timer runs (or no timer) and how many rounds to play.</li>
      <li><b>Medium</b>: one big tile (25 or 50) and five small ones. The target is from 20 to 200.</li>
      <li><b>Advanced</b>: two or more big tiles (25, 50, 75, 100). The target has three digits.</li>
    </ul>
    <h3>Each round</h3>
    <ol>
      <li>Tap <b>Deal</b>. The tiles turn over, the target appears and the timer starts.</li>
      <li>Everyone works on their own paper at the same time.</li>
      <li>You can add, take away, times and share (+ − × ÷). Use each tile once at most. You don't have to use them all.</li>
      <li>Every number you make must be a whole number bigger than 0. No fractions, no minus numbers.</li>
      <li>When time is up, take turns to show your working on the iPad. Tap a number, a sign, then another number. The iPad works out each step for you.</li>
      <li>Didn't hit the target? You can type the number you got instead. The iPad checks it can really be made from the tiles.</li>
    </ol>
    <h3>Scoring</h3>
    <p>Only the closest player scores. If two players are equally close, both score.</p>
    <ul>
      <li>Exactly on target: <b>10</b> points.</li>
      <li>1 to 5 away: <b>7</b> points.</li>
      <li>6 to 10 away: <b>5</b> points.</li>
      <li>More than 10 away: nobody scores.</li>
    </ul>
    <h3>How to win</h3>
    <p>After the last round, the player with the most points wins.</p>
    <h3>Example</h3>
    <svg class="rd-target" viewBox="0 0 420 250" role="img" aria-label="Tiles 25, 4, 7, 2, 9, 3 and target 107">
      <defs><linearGradient id="rdtg-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#efe2c6"/></linearGradient></defs>
      <rect x="130" y="4" width="160" height="50" rx="10" fill="#1b2e37"/>
      <text x="210" y="42" text-anchor="middle" font-size="34" fill="#f2b632">107</text>
      ${[25, 4, 7, 2, 9, 3].map((v, i) => `<rect x="${12 + i * 68}" y="66" width="56" height="52" rx="9" fill="${i ? 'url(#rdtg-t)' : '#1f4e5f'}" stroke="${i ? '#c9b58c' : '#163a47'}" stroke-width="2"/>
      <text x="${40 + i * 68}" y="101" text-anchor="middle" font-size="24" fill="${i ? '#23303a' : '#fff'}">${v}</text>`).join('')}
      <text x="12" y="150" font-size="15" fill="#23303a">Shakti: 25 × 4 = 100, then 100 + 7 = 107</text>
      <text x="12" y="172" font-size="15" fill="#2a9d8f">Exactly on target: 10 points</text>
      <text x="12" y="204" font-size="15" fill="#23303a">Appa: 9 × 3 = 27, 27 × 4 = 108, 108 − 2 = 106</text>
      <text x="12" y="226" font-size="15" fill="#e4572e">1 away, but Shakti is closer: 0 points</text>
    </svg>
    <h3>Tips</h3>
    <ul>
      <li>Try getting near the target with a big tile first, like 25 × 4 = 100. Then fix the gap with small tiles.</li>
      <li>Work backwards: 107 is 100 + 7. Can you make 100 and keep the 7?</li>
      <li>Write each step on its own line. Then it is easy to type in.</li>
      <li>If you can't hit it, get close. 3 away still scores 7 if nobody does better.</li>
    </ul>
    <h3>The maths inside</h3>
    <p>This game trains <b>number sense</b>: knowing roughly how big an answer will be before you work it out. You also use <b>inverse operations</b> (an inverse undoes another one, like − undoes +) when you work backwards from the target.</p>
    <h3>Thinking questions</h3>
    <p>Tap 🧢 during the timer for one of these.</p>
    <ul>${COACH_LIST()}</ul>
    <h3>Playing an adult vs a child</h3>
    <p>On the setup screen, pick Medium and <b>Grown-ups: Harder target</b>, and type the child's name first. Everyone uses the same six tiles. The child aims for the usual target. The grown-ups aim for a 3-digit target that needs at least four tiles. Each player's distance is measured from their own target, and the closest player still scores.</p>
    <p>Another open handicap: the adult only scores for an exact answer.</p>
    <h3>Did you know?</h3>
    <p>Six tiles can be put together in millions of different ways. Before the iPad deals a round, it works out every number the tiles can make and keeps one way that hits the target, so every puzzle can be solved.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Allow only + and −. Does the game get easier or harder?</li>
      <li>Everyone must use all six tiles. Score 5 bonus points if you manage it.</li>
    </ul>`;


  TD.register({
    id: 'target',
    title: 'Target Number',
    icon: '🎯',
    kind: 'table',
    players: '2–3',
    time: '15 min',
    needs: 'pencil and paper',
    skills: ['numbers', 'logic'],
    blurb: 'Six number tiles and a target. Work on paper to hit it, then show your working to the iPad.',
    coach: COACH,
    debrief: [
      'Which round had the cleverest working? Explain it to everyone.',
      'Did anyone work backwards from the target? Did it help?',
      'Which tile was the most useful in the game, a big one or a small one?',
      'Was there a round where you got stuck? What would you try now?',
    ],
    rules: RULES,
    _test: { solve, stepsFor, verify, makePuzzle, scoreRound, applyOp },

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-target')) document.head.appendChild(h('style', { id: 'css-target' }, CSS));
      let level = TD.store.get('target:level', 'medium');
      let secs = TD.store.get('target:secs', 90);
      let rounds = TD.store.get('target:rounds', 5);
      let hcap = TD.store.get('target:hcap', false);
      let iv = null;
      const timeouts = [];
      const later = (fn, ms) => timeouts.push(setTimeout(fn, ms));
      const stopAll = () => { if (iv) { clearInterval(iv); iv = null; } while (timeouts.length) clearTimeout(timeouts.pop()); };

      const seg = (opts, get, set) => {
        const el = h('div', { class: 'seg' });
        const draw = () => {
          TD.clear(el);
          opts.forEach(([v, label]) => el.appendChild(h('button', {
            class: 'seg-btn' + (get() === v ? ' on' : ''), onclick: () => { set(v); draw(); },
          }, label)));
        };
        draw();
        return el;
      };

      function setup() {
        stopAll();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.round <= saved.rounds) {
          root.appendChild(h('div', { class: 'card setup mb' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(', ') + '. Round ' + saved.round + ' of ' + saved.rounds + ' is next.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => round(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], () => level, (v) => { level = v; TD.store.set('target:level', v); })),
          h('div', null, h('h3', null, 'Thinking time'),
            seg([[60, '60 s'], [90, '90 s'], [120, '120 s'], [0, 'No timer']], () => secs, (v) => { secs = v; TD.store.set('target:secs', v); })),
          h('div', null, h('h3', null, 'Rounds'),
            seg([[3, '3'], [5, '5'], [7, '7']], () => rounds, (v) => { rounds = v; TD.store.set('target:rounds', v); })),
          h('div', null, h('h3', null, 'Grown-ups (Medium)'),
            seg([[false, 'Same target'], [true, 'Harder target']], () => hcap, (v) => { hcap = v; TD.store.set('target:hcap', v); }),
            h('p', { class: 'muted small mt' }, 'Harder target: same tiles, but players 2 and 3 aim for a 3-digit number that needs at least four tiles. Type the child\'s name first.')));
        TD.playerSetup(root, { id: 'target', min: 2, max: 3, extra }, (players) => {
          round({ players, level, secs, rounds, hcap: hcap && level !== 'advanced', round: 1, scores: players.map(() => 0), starter: 0 });
        });
      }

      // ---------- one round ----------
      function round(g) {
        stopAll();
        TD.clear(root);
        const pz = makePuzzle(g.level, g.hcap);
        const n = g.players.length;
        const tgtOf = (i) => (pz.hard && i > 0 ? pz.hard.target : pz.target); // player 1 (position 0) is the child
        const order = Array.from({ length: n }, (_, i) => (g.starter + g.round - 1 + i) % n);
        const bar = TD.scorebar(g.players);
        bar.update(g.scores, -1);
        const top = h('div', { class: 'tg-top' },
          h('span', { class: 'chip' }, 'Round ' + g.round + ' of ' + g.rounds),
          h('span', { class: 'chip' }, g.level === 'advanced' ? 'Advanced' : 'Medium'));
        const digits = String(pz.target).split('').concat(pz.hard ? String(pz.hard.target).split('') : []);
        const flapEls = digits.map(() => h('div', { class: 'tg-flap' }, '–'));
        const nA = String(pz.target).length;
        const flaps = h('div', { class: 'tg-flaps' }, flapEls.slice(0, nA));
        const board = pz.hard
          ? h('div', { class: 'tg-board two' },
            h('div', { class: 'tg-tgt' }, h('div', { class: 'lbl' }, g.players[0].name), flaps),
            h('div', { class: 'tg-tgt' }, h('div', { class: 'lbl' }, g.players.slice(1).map((p) => p.name).join(' and ')), h('div', { class: 'tg-flaps' }, flapEls.slice(nA))))
          : h('div', { class: 'tg-board' }, h('div', { class: 'lbl' }, 'Target', h('br'), 'number'), flaps);
        const tileEls = pz.tiles.map((v) => h('div', { class: 'tg-tile down' },
          h('div', { class: 'tg-face tg-front' + (v >= 25 ? ' big' : '') }, String(v)),
          h('div', { class: 'tg-face tg-back' })));
        const tilesRow = h('div', { class: 'tg-tiles' }, tileEls);
        const mid = h('div', { class: 'tg-mid' });
        const wrap = h('div', null, bar, top, board, tilesRow, mid);
        root.appendChild(wrap);
        root.dataset.target = pz.target; // read by the self-test only
        if (pz.hard) root.dataset.hard = pz.hard.target; else delete root.dataset.hard;

        TD.clear(mid);
        mid.appendChild(h('div', { class: 'center stack' },
          h('p', null, g.secs ? 'Pencils ready. You will have ' + g.secs + ' seconds.' : 'Pencils ready. There is no timer: tap "We\'re all done" when everyone has finished.'),
          h('button', { class: 'btn sun big', onclick: deal }, 'Deal')));

        function deal() {
          TD.clear(mid);
          tileEls.forEach((t, i) => later(() => { t.classList.remove('down'); TD.beep('tick'); }, 150 + i * 170));
          const t0 = 150 + 6 * 170 + 200;
          later(() => {
            flapEls.forEach((f) => f.classList.add('spin'));
            const spin = setInterval(() => flapEls.forEach((f) => { if (f.classList.contains('spin')) f.textContent = TD.rand(10); }), 70);
            digits.forEach((d, i) => later(() => {
              flapEls[i].classList.remove('spin');
              flapEls[i].textContent = d;
              if (i === digits.length - 1) { clearInterval(spin); TD.beep('good'); runTimer(); }
            }, 500 + i * 260));
            timeouts.push(setTimeout(() => clearInterval(spin), 500 + digits.length * 260 + 50));
          }, t0);
        }

        function runTimer() {
          if (!g.secs) {
            TD.clear(mid);
            mid.appendChild(h('div', { class: 'center stack' },
              h('p', null, 'Work on your paper. Take the time you need.'),
              h('div', { class: 'row center' },
                h('button', { class: 'btn primary', onclick: () => finish(false) }, "We're all done"),
                h('button', { class: 'btn ghost', onclick: () => TD.coach(TD.get('target')) }, '🧢 Stuck?'))));
            return;
          }
          const R = 70, C = 2 * Math.PI * R;
          const NS = 'http://www.w3.org/2000/svg';
          const svg = document.createElementNS(NS, 'svg');
          svg.setAttribute('viewBox', '0 0 170 170');
          svg.setAttribute('class', 'tg-ring');
          svg.innerHTML = `<circle cx="85" cy="85" r="${R}" fill="#fff" stroke="#eee6d6" stroke-width="14"/>
            <circle class="arc" cx="85" cy="85" r="${R}" fill="none" stroke="#2a9d8f" stroke-width="14" stroke-linecap="round"
              stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 85 85)"/>
            <text x="85" y="101" text-anchor="middle"></text>`;
          const arc = svg.querySelector('.arc'), txt = svg.querySelector('text');
          let left = g.secs * 1000, last = Date.now(), paused = false, lastSec = null;
          const pauseBtn = h('button', { class: 'btn ghost', onclick: () => { paused = !paused; pauseBtn.textContent = paused ? 'Resume' : 'Pause'; } }, 'Pause');
          const doneBtn = h('button', { class: 'btn primary', onclick: () => finish(false) }, "We're all done");
          const capBtn = h('button', { class: 'btn ghost', onclick: () => TD.coach(TD.get('target')) }, '🧢 Stuck?');
          TD.clear(mid);
          mid.appendChild(h('div', { class: 'center stack' }, svg, h('div', { class: 'row center' }, pauseBtn, doneBtn, capBtn)));
          const paint = () => {
            const s = Math.ceil(left / 1000);
            txt.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
            arc.setAttribute('stroke-dashoffset', String(C * (1 - left / (g.secs * 1000))));
            arc.setAttribute('stroke', s <= 10 ? '#e4572e' : '#2a9d8f');
            svg.classList.toggle('low', s <= 10);
            if (s !== lastSec) { if (s <= 5 && s > 0 && lastSec != null) TD.beep('tick'); lastSec = s; }
          };
          paint();
          iv = setInterval(() => {
            const now = Date.now();
            if (!paused) left -= now - last;
            last = now;
            if (left <= 0) { left = 0; paint(); finish(true); return; }
            paint();
          }, 200);
        }

        function finish(timeUp) {
          stopAll();
          TD.beep('done');
          TD.clear(mid);
          mid.appendChild(h('div', { class: 'center stack card' },
            h('h2', null, timeUp ? "Time's up. Pencils down." : 'Pencils down.'),
            h('p', null, 'Now take turns to show your working. ' + g.players[order[0]].name + ' goes first.'),
            h('button', { class: 'btn primary big', onclick: () => enter(0, []) }, 'Show working')));
        }

        // ---------- entering working ----------
        function enter(k, entries) {
          if (k >= n) return reveal(entries);
          const p = g.players[order[k]];
          tilesRow.classList.add('hidden');
          wrap.classList.add('tg-compact');
          TD.clear(mid);
          const banner = TD.turnBanner();
          banner.set(p, p.name + ': show your working');
          mid.appendChild(banner);
          mid.appendChild(pad(p, tgtOf(order[k]), (entry) => { TD.beep('good'); entries[order[k]] = entry; enter(k + 1, entries); }));
        }

        function pad(p, myTarget, onDone) {
          const items = pz.tiles.map((v, i) => ({ id: i, v, used: false, made: false }));
          let steps = [], sel = null, op = null, msg = '', typing = false, typed = '', fresh = -1;
          const el = h('div', { class: 'tg-pad', style: '--pc:' + p.color });
          const finalItem = () => (sel != null && op == null ? items[sel] : (steps.length ? items[steps[steps.length - 1].ri] : null));

          function tapNum(it) {
            msg = ''; fresh = -1;
            if (sel == null) sel = it.id;
            else if (op == null) sel = sel === it.id ? null : it.id;
            else if (it.id === sel) { op = null; }
            else {
              const a = items[sel], r = applyOp(a.v, op, it.v);
              if (r == null) {
                TD.beep('bad');
                msg = op === '−' ? 'Take the smaller number from the bigger one. The answer must be more than 0.'
                  : 'That does not share exactly. Numbers must stay whole.';
              } else {
                a.used = true; it.used = true;
                const ni = { id: items.length, v: r, used: false, made: true };
                items.push(ni);
                fresh = ni.id;
                steps.push({ a: a.v, op, b: it.v, r, ai: a.id, bi: it.id, ri: ni.id });
                TD.beep('tick');
                sel = null; op = null;
              }
            }
            draw();
          }
          function undo() {
            const s = steps.pop();
            if (!s) return;
            items.pop();
            items[s.ai].used = false; items[s.bi].used = false;
            sel = null; op = null; msg = '';
            draw();
          }

          function draw() {
            TD.clear(el);
            el.classList.toggle('typing', typing);
            if (typing) return drawTyping();
            const elL = h('div', { class: 'tg-padL' }), elR = h('div', { class: 'tg-padR' });
            el.appendChild(elL); el.appendChild(elR);
            elL.appendChild(h('div', { class: 'tg-nums' }, items.map((it) => h('button', {
              class: 'tg-num' + (it.made ? ' made' : it.v >= 25 ? ' big' : '') + (sel === it.id ? ' sel' : '') + (it.id === fresh ? ' new' : ''),
              disabled: it.used, onclick: () => tapNum(it),
            }, String(it.v)))));
            elL.appendChild(h('div', { class: 'tg-ops' }, ['+', '−', '×', '÷'].map((o) => h('button', {
              class: 'tg-op' + (op === o ? ' on' : ''), disabled: sel == null,
              onclick: () => { op = op === o ? null : o; msg = ''; draw(); },
            }, o))));
            const work = h('div', { class: 'tg-work' });
            if (sel == null) work.appendChild(h('span', { class: 'q' }, steps.length ? 'Next step: tap a number' : 'Tap a number to start'));
            else work.appendChild(h('span', null, items[sel].v + ' ', op || h('span', { class: 'q' }, '?'), ' ', op ? h('span', { class: 'q' }, '?') : null));
            elL.appendChild(work);
            if (steps.length) elR.appendChild(h('ol', { class: 'tg-steps' }, steps.map((s) => h('li', null, s.a + ' ' + s.op + ' ' + s.b + ' = ', h('b', null, String(s.r))))));
            if (msg) elR.appendChild(h('div', { class: 'tg-msg' }, msg));
            const fin = finalItem();
            elR.appendChild(h('button', {
              class: 'btn primary big wide', disabled: !fin,
              onclick: () => onDone({ value: fin.v, steps: steps.map(({ a, op: o, b, r }) => ({ a, op: o, b, r })), typed: false }),
            }, fin ? 'Done: my number is ' + fin.v : 'Done'));
            elR.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn ghost', disabled: !steps.length, onclick: undo }, 'Undo'),
              h('button', { class: 'btn ghost', onclick: () => { typing = true; typed = ''; msg = ''; draw(); } }, 'Type number'),
              h('button', { class: 'btn ghost', onclick: () => onDone({ value: null, steps: null, typed: false }) }, 'No number')));
          }

          function drawTyping() {
            const field = h('div', { class: 'tg-field' }, typed || ' ');
            el.appendChild(h('p', { class: 'center small' }, 'Type the number you made on paper. The iPad checks it can be made from these tiles.'));
            el.appendChild(field);
            el.appendChild(h('div', { class: 'tg-digits' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) =>
              h('button', { class: 'tg-num', onclick: () => { if (typed.length < 4) typed = (typed === '0' ? '' : typed) + d; msg = ''; draw(); } }, d))));
            el.appendChild(h('div', { class: 'tg-msg' }, msg));
            el.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn ghost', onclick: () => { typed = typed.slice(0, -1); draw(); } }, '⌫ Delete'),
              h('button', { class: 'btn ghost', onclick: () => { typing = false; msg = ''; draw(); } }, 'Back to tiles'),
              h('button', {
                class: 'btn primary', disabled: !typed,
                onclick: () => {
                  const v = parseInt(typed, 10);
                  if (v === myTarget) { msg = 'That is the target. Show your working with the tiles to score 10.'; TD.beep('bad'); return draw(); }
                  if (!pz.sol.best.has(v)) { msg = v + ' cannot be made from these tiles. Check your working.'; TD.beep('bad'); return draw(); }
                  onDone({ value: v, steps: null, typed: true });
                },
              }, 'OK')));
          }
          draw();
          return el;
        }

        // ---------- reveal and score ----------
        function reveal(entries) {
          const vals = g.players.map((_, i) => (entries[i] ? entries[i].value : null));
          const { dist, pts } = scoreRound(g.players.map((_, i) => tgtOf(i)), vals);
          pts.forEach((x, i) => { g.scores[i] += x; });
          bar.update(g.scores, -1);
          const nextRound = g.round + 1;
          const last = g.round >= g.rounds;
          if (!last) TD.store.set(SAVE, { players: g.players, level: g.level, secs: g.secs, rounds: g.rounds, hcap: g.hcap, round: nextRound, scores: g.scores, starter: g.starter });
          else TD.store.del(SAVE);
          tilesRow.classList.remove('hidden');
          wrap.classList.remove('tg-compact');
          TD.clear(mid);
          const list = h('div', { class: 'tg-res' });
          order.forEach((i, k) => {
            const e = entries[i], p = g.players[i];
            const how = !e || e.value == null ? 'No number this round.'
              : e.typed ? 'Typed in. Show your paper to the others.'
                : e.steps.length ? e.steps.map(stepText).join(';  ') : 'Used one tile.';
            const dtxt = !e || e.value == null ? '' : (dist[i] === 0 ? 'on target' : dist[i] + ' away') + (pz.hard ? ' (target ' + tgtOf(i) + ')' : '');
            list.appendChild(h('div', { class: 'tg-pr', style: '--pc:' + p.color + ';animation-delay:' + (k * 0.15) + 's' },
              h('div', null, h('span', { class: 'nm' }, p.name), ' ', h('span', { class: 'muted small' }, dtxt)),
              h('div', { class: 'val' }, e && e.value != null ? String(e.value) : '–'),
              h('div', { class: 'how' }, how),
              h('div', { class: 'pts' + (pts[i] ? '' : ' zero'), style: 'grid-column:1/-1' }, '+' + pts[i])));
          });
          const best = Math.min(...dist);
          const head = best === 0 ? 'On target.' : best === Infinity ? 'Nobody had a number this round.'
            : best <= 10 ? 'Closest: ' + best + ' away.' : 'Nobody got within 10. No points this round.';
          if (best === 0) TD.beep('win'); else TD.beep(best <= 10 ? 'good' : 'bad');
          const wayList = (t, w) => [h('b', null, 'One way to make ' + t + ':'),
            h('ol', { class: 'mt' }, w.map((s, i) => h('li', { style: 'animation-delay:' + (i * 0.25) + 's' }, stepText(s))))];
          const way = h('div', { class: 'tg-way hidden' },
            wayList(pz.target, pz.way),
            pz.hard ? h('div', { class: 'mt' }, wayList(pz.hard.target, pz.hard.way)) : null,
            h('p', { class: 'small muted' }, 'There are often other ways. Did anyone find a different one?'));
          const showWay = h('button', { class: 'btn sun', onclick: () => { way.classList.remove('hidden'); showWay.classList.add('hidden'); } }, 'Show a way');
          mid.appendChild(h('div', { class: 'stack' },
            h('h2', { class: 'center' }, head),
            list,
            h('div', { class: 'row center' }, showWay),
            way,
            h('div', { class: 'row center' }, last
              ? h('button', { class: 'btn primary big', onclick: () => gameOver(g) }, 'Final scores')
              : h('button', { class: 'btn primary big', onclick: () => round(Object.assign({}, g, { round: nextRound })) }, 'Next round'))));
        }
      }

      function gameOver(g) {
        stopAll();
        TD.store.del(SAVE);
        TD.clear(root);
        const bar = TD.scorebar(g.players);
        const best = Math.max(...g.scores);
        const winners = g.players.filter((_, i) => g.scores[i] === best);
        bar.update(g.scores, winners.length === 1 ? winners[0].index : -1);
        const title = winners.length > 1 ? 'A tie: ' + winners.map((p) => p.name).join(' and ') : winners[0].name + ' wins!';
        const ranked = g.players.map((p, i) => [p, g.scores[i]]).sort((a, b) => b[1] - a[1]);
        root.appendChild(bar);
        root.appendChild(h('div', { class: 'card game-over' },
          h('h2', null, title),
          h('ol', { class: 'stack mt', style: 'list-style:none' }, ranked.map(([p, s]) =>
            h('li', { style: 'font-weight:800;color:' + p.color }, p.name + ': ' + s + ' points'))),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => round({ players: g.players, level: g.level, secs: g.secs, rounds: g.rounds, hcap: g.hcap, round: 1, scores: g.players.map(() => 0), starter: (g.starter + 1) % g.players.length }) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players'))));
        TD.gameOver({ title, sub: best + ' points after ' + g.rounds + ' rounds', color: winners[0].color });
      }

      setup();
      return stopAll;
    },
  });
})();
