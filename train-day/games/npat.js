// games/npat.js — Name Place Animal Thing: the classic paper game. The iPad picks letters, keeps time and adds up scores.
(function () {
  'use strict';

  const CATS = [
    ['name', 'Name', '🙂', '#e4572e'], ['place', 'Place', '🗺️', '#1f4e5f'], ['animal', 'Animal', '🐾', '#2a9d8f'],
    ['thing', 'Thing', '🧸', '#7b5ea7'], ['food', 'Food', '🍎', '#c2410c'], ['colour', 'Colour', '🎨', '#d1495b'],
    ['job', 'Job', '👷', '#b9860f'], ['body', 'Body part', '🦶', '#a0522d'], ['sport', 'Sport', '⚽', '#2f7d4f'],
    ['country', 'Country', '🌍', '#3b6ea8'], ['famous', 'Famous person', '⭐', '#8a5a00'], ['kitchen', 'Something in a kitchen', '🍳', '#5a6b7a'],
    ['city', 'City or town', '🏙️', '#1f6f8b'], ['lang', 'Word in French or Arabic', '🗣️', '#7b5ea7'], ['market', 'Something at a market', '🛍️', '#b8322a'],
    ['fruitveg', 'Fruit or vegetable', '🥕', '#c2410c'], ['wear', 'Something you wear', '👕', '#2a6f97'], ['travel', 'Way to travel', '🚲', '#16846f'],
    ['nature', 'Something in nature', '🌿', '#3f8f4f'], ['action', 'Action word', '🏃', '#c0392b'], ['school', 'Something at school', '🎒', '#7a7a2a'],
    ['window', 'Something out of the window', '👀', '#5d6d7e'],
  ];
  // Ready-made heading sets. Players can still change any heading after picking a set.
  const SETS = [
    ['🧸 Classic', ['name', 'place', 'animal', 'thing']],
    ['🐪 Morocco trip', ['city', 'food', 'lang', 'market', 'animal']],
    ['👀 On the journey', ['window', 'travel', 'nature', 'wear']],
    ['🍳 Food and home', ['food', 'fruitveg', 'kitchen', 'colour', 'thing']],
    ['🎒 School day', ['school', 'action', 'job', 'body', 'sport']],
    ['🌍 Around the world', ['country', 'city', 'animal', 'famous', 'food']],
  ];
  const CLASSIC = ['name', 'place', 'animal', 'thing'];
  const HARD = ['Q', 'X', 'Z', 'Y'];
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const KEY = 'npat:game';
  const cat = (k) => CATS.find((c) => c[0] === k);

  const COACH = [
    'Stuck on Name? Think of your class, your cousins, then people in books and films.',
    'For Place, try countries, then cities, then rivers and mountains.',
    'Which answer would nobody else think of? Unusual answers score 10.',
    'Stuck on Animal? Think of a zoo, a farm, the sea, then insects.',
    'For Thing, look around the train. Is there something here starting with the letter?',
    'Fill in the easy ones first, then come back to the hard ones.',
  ];

  const CSS = `
  .game-npat .np-head { display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
  .game-npat .np-stage { display:flex; flex-direction:column; align-items:center; gap:14px; }
  .game-npat .np-tile { width:min(46vw, 200px); aspect-ratio:1; border-radius:28px; display:flex; align-items:center; justify-content:center;
    font-size:min(30vw, 130px); font-weight:900; color:#fff; line-height:1; position:relative;
    background:radial-gradient(circle at 30% 25%, rgba(255,255,255,.35), transparent 45%), linear-gradient(160deg, #2b6b80, #163a47);
    box-shadow:0 10px 0 #0f2a33, 0 22px 30px rgba(0,0,0,.25); text-shadow:0 4px 0 rgba(0,0,0,.25); }
  .game-npat .np-tile.q { color:rgba(255,255,255,.55); }
  /* A small copy of the letter turned round in the corner, like a playing card, so the far side of the table can read it.
     M and W are underlined, because each looks like the other upside down. */
  .game-npat .np-tile .np-corner { position:absolute; top:10px; left:14px; font-size:clamp(1.4rem, 5vw, 2rem); transform:rotate(180deg); opacity:.85; text-shadow:none; }
  .game-npat .np-tile .np-ul { text-decoration:underline; text-decoration-thickness:.07em; text-underline-offset:.08em; }
  .game-npat .np-tile .np-down { position:absolute; inset:0; border-radius:inherit; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px;
    background:var(--coral); color:#fff; font-size:clamp(1.2rem, 4.4vw, 1.9rem); line-height:1.15; text-align:center; padding:10px; animation:np-flipin .35s ease-out; }
  .game-npat .np-tile .np-down b { font-size:2.4em; }
  @keyframes np-flipin { from { transform:perspective(500px) rotateY(90deg); } to { transform:none; } }
  .game-npat .np-stars { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; align-items:center; margin:-4px auto 12px; }
  .game-npat .np-star { --pc:#888; border:2px solid var(--pc); background:#fff; color:var(--ink); border-radius:999px; padding:6px 14px; min-height:44px; font-weight:800; }
  .game-npat .np-star.on { background:color-mix(in srgb, var(--pc) 18%, white); }
  .game-npat .np-byhead { --cc:#1f4e5f; border:3px solid var(--cc); border-radius:18px; background:#fffdf8; overflow:hidden; }
  .game-npat .np-bh-h { background:var(--cc); color:#fff; font-weight:800; padding:8px 12px; display:flex; justify-content:space-between; align-items:center; font-size:1.15rem; }
  .game-npat .np-bh-h .small { font-size:.8rem; opacity:.9; }
  .game-npat .np-bh-row .lab { font-size:1rem; }
  .game-npat .np-bh-row .np-tot { font-weight:900; min-width:30px; text-align:right; margin-right:4px; font-variant-numeric:tabular-nums; }
  .game-npat .np-bh-nav { padding:8px; }
  .game-npat .np-bh-nav .btn { flex:1; min-height:48px; }
  .game-npat .np-more { display:block; margin:10px auto 0; min-height:44px; font-size:.95rem; }
  .game-npat .btn.armed { background:#23303a; color:#fff; border-color:#23303a; box-shadow:0 3px 0 #000; }
  .game-npat .np-fix { display:block; margin:10px auto 0; }
  .game-npat .np-tile.tick { animation:np-tick .09s ease-out; }
  @keyframes np-tick { from { transform:translateY(-6px) scale(.96); } to { transform:none; } }
  .game-npat .np-tile.land { animation:np-land .6s cubic-bezier(.2,1.5,.4,1); background:radial-gradient(circle at 30% 25%, rgba(255,255,255,.4), transparent 45%), linear-gradient(160deg, #f2b632, #c98b0b); box-shadow:0 10px 0 #8d6006, 0 22px 30px rgba(0,0,0,.25); }
  .game-npat .np-tile.land.np-still { animation:none; }
  @keyframes np-land { 0% { transform:perspective(500px) rotateY(90deg) scale(.8); } 100% { transform:none; } }
  .game-npat .np-spinner { font-weight:800; color:var(--muted); }
  .game-npat .np-col { display:flex; flex-direction:column; align-items:center; gap:14px; width:100%; }
  .game-npat .np-stage .timer .btn.primary { min-height:60px; padding:12px 38px; font-size:1.2rem; }
  @media (min-width:900px) and (orientation:landscape) {
    .game-npat .np-stage.np-split { display:grid; grid-template-columns:auto 1fr; gap:28px; align-items:center; }
    .game-npat .np-split .np-tile { width:240px; font-size:150px; }
  }
  @media (prefers-reduced-motion: reduce) { .game-npat * { animation:none !important; transition:none !important; } }
  .game-npat .np-spinner b { color:var(--pc); }
  .game-npat .np-cats { display:grid; grid-template-columns:repeat(auto-fit, minmax(118px, 1fr)); gap:10px; width:100%; }
  .game-npat .np-cat { --cc:#1f4e5f; border-radius:16px; overflow:hidden; background:#fff; border:3px solid var(--cc); text-align:center;
    box-shadow:0 4px 0 color-mix(in srgb, var(--cc) 70%, black); animation:np-deal .4s ease-out backwards; }
  .game-npat .np-cat .ce { font-size:2rem; padding:8px 0 2px; background:linear-gradient(180deg, color-mix(in srgb, var(--cc) 18%, white), #fff); }
  .game-npat .np-cat .cn { font-weight:800; padding:0 6px 8px; font-size:.95rem; line-height:1.15; }
  @keyframes np-deal { from { opacity:0; transform:translateY(-20px) rotate(-6deg); } to { opacity:1; transform:none; } }
  .game-npat .np-timeup { background:#fff0ea; border:3px solid var(--coral); color:#8a2d0e; border-radius:14px; padding:10px 14px; font-weight:800; text-align:center; font-size:1.2rem; }
  .game-npat .np-picks { display:flex; flex-wrap:wrap; gap:8px; }
  .game-npat .np-pick { --cc:#1f4e5f; border:2px solid var(--line); background:#fff; border-radius:999px; padding:8px 14px; min-height:44px; font-weight:800; }
  .game-npat .np-pick.on { background:color-mix(in srgb, var(--cc) 16%, white); border-color:var(--cc); }
  .game-npat .np-toggle { display:flex; align-items:center; gap:10px; min-height:44px; font-weight:700; border:2px solid var(--line); border-radius:12px; padding:6px 12px; background:#fff; text-align:left; width:100%; }
  .game-npat .np-toggle .box { width:26px; height:26px; border-radius:8px; border:2px solid var(--rail); display:flex; align-items:center; justify-content:center; flex:none; font-weight:900; color:#fff; }
  .game-npat .np-toggle.on .box { background:var(--rail); }
  .game-npat .np-sheets { display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:12px; }
  .game-npat .np-sheet { --pc:#888; border:3px solid var(--pc); border-radius:18px; background:#fffdf8; overflow:hidden;
    background-image:repeating-linear-gradient(180deg, transparent 0 51px, #e9e2d3 51px 52px); }
  .game-npat .np-sheet-h { background:var(--pc); color:#fff; font-weight:800; padding:8px 12px; display:flex; justify-content:space-between; align-items:center; }
  .game-npat .np-sheet-h .tot { font-size:1.5rem; }
  .game-npat .np-row { display:flex; align-items:center; gap:6px; padding:4px 8px; min-height:52px; }
  .game-npat .np-row .lab { flex:1; font-weight:800; font-size:.92rem; line-height:1.1; min-width:0; }
  .game-npat .np-pts { display:flex; gap:4px; }
  .game-npat .np-pts button { width:46px; height:44px; border-radius:10px; border:2px solid var(--line); background:#fff; font-weight:900; font-size:1rem; }
  .game-npat .np-pts button.on { background:var(--pc); border-color:var(--pc); color:#fff; }
  .game-npat .np-sheet-f { padding:6px 8px 10px; display:flex; gap:8px; }
  .game-npat .np-sheet-f .btn { min-height:44px; padding:6px 12px; font-size:.9rem; flex:1; }
  .game-npat .np-key { display:flex; flex-wrap:wrap; gap:8px 16px; justify-content:center; font-size:.92rem; margin:0 0 12px; }
  .game-npat .np-key b { display:inline-block; min-width:30px; text-align:center; border-radius:8px; background:var(--rail); color:#fff; padding:0 6px; }
  .game-npat .np-table { width:100%; border-collapse:collapse; margin:10px 0; font-variant-numeric:tabular-nums; }
  .game-npat .np-table th, .game-npat .np-table td { padding:6px 8px; border-bottom:1px solid var(--line); text-align:center; }
  .game-npat .np-table tfoot td { font-weight:900; font-size:1.2rem; border-bottom:0; }
  .game-npat .np-talk { font-weight:700; background:#eef6f8; border:2px solid #b9d7df; border-radius:14px; padding:8px 12px; margin:0 auto 12px; max-width:640px; }
  .rd-npat { display:block; width:100%; max-width:480px; height:auto; margin:10px auto; }
  @media (max-width:520px) { .game-npat .np-key { gap:2px 10px; font-size:.85rem; } .game-npat .np-talk { font-size:.95rem; } }
  @media (max-width:520px) { .game-npat .np-cats { grid-template-columns:repeat(3, 1fr); gap:8px; } .game-npat .np-cat .ce { font-size:1.6rem; } .game-npat .np-cat .cn { font-size:.82rem; } .game-npat .np-cats.n4 { grid-template-columns:repeat(4, 1fr); gap:6px; } }`;

  TD.register({
    id: 'npat',
    title: 'Name Place Animal Thing',
    icon: '📝',
    kind: 'table',
    players: '2–3',
    time: '15 min',
    needs: 'pencil and paper',
    skills: ['words', 'creativity'],
    coach: COACH,
    debrief: [
      'Which answer today was the most surprising?',
      'Which letter was the hardest? Can you think of more answers for it now?',
      'Did anyone have an answer the family voted on? Was the vote fair?',
      'Which category would you add next time?',
    ],
    blurb: 'A letter, a timer, and a race to write a name, a place, an animal and a thing that start with it.',
    rules: `
      <h3>Goal</h3>
      <p class="goal">Write a word for each heading. Every word starts with the same letter.</p>
      <h3>What you need</h3>
      <p>Paper and a pencil for each player. Write the headings across the top: Name, Place, Animal, Thing.</p>
      <h3>Each round</h3>
      <ol>
        <li>The <b>spinner</b> taps <b>Spin for a letter</b>. The iPad shows who spins.</li>
        <li>Tap <b>Start</b> on the clock. Everyone writes, quietly.</li>
        <li>Write one word under each heading. For B: Bella, Berlin, Bear, Ball.</li>
        <li>Time's up? Pencils down. Read your words out loud.</li>
        <li>Tap <b>Score this round</b>. Tap 10, 5 or 0 for each word.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">10 points if nobody else wrote it. 5 if someone did. 0 for a blank. Most points after the last round wins.</p>
      <svg class="rd-npat" style="display:block;width:100%;max-width:480px;height:auto;margin:10px auto;background:#fffdf8;border:2px solid #e4dccd;border-radius:14px" viewBox="0 0 480 210" role="img" aria-label="Example score sheet for the letter B">
        <rect x="1" y="1" width="478" height="208" rx="16" fill="#fffdf8" stroke="#e4dccd" stroke-width="2"/>
        <g font-size="15" font-weight="800" fill="#66707a" text-anchor="middle">
          <text x="140" y="30">🙂 Name</text><text x="230" y="30">🗺️ Place</text><text x="320" y="30">🐾 Animal</text><text x="410" y="30">🧸 Thing</text>
        </g>
        <rect x="14" y="10" width="44" height="30" rx="8" fill="#f2b632"/><text x="36" y="32" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">B</text>
        <g font-size="15" text-anchor="middle" fill="#23303a">
          <text x="14" y="78" text-anchor="start" font-weight="800" fill="#e4572e">Shakti</text>
          <text x="140" y="70">Bella</text><text x="230" y="70">Berlin</text><text x="320" y="70">Bear</text><text x="410" y="70">Ball</text>
          <text x="14" y="148" text-anchor="start" font-weight="800" fill="#2a9d8f">Appa</text>
          <text x="140" y="140">Ben</text><text x="230" y="140">Brazil</text><text x="320" y="140">Bear</text><text x="410" y="140" fill="#9aa3ab">(blank)</text>
        </g>
        <g font-size="16" font-weight="900" text-anchor="middle" fill="#fff">
          <rect x="122" y="80" width="36" height="24" rx="7" fill="#e4572e"/><text x="140" y="98">10</text>
          <rect x="212" y="80" width="36" height="24" rx="7" fill="#e4572e"/><text x="230" y="98">10</text>
          <rect x="302" y="80" width="36" height="24" rx="7" fill="#e4572e"/><text x="320" y="98">5</text>
          <rect x="392" y="80" width="36" height="24" rx="7" fill="#e4572e"/><text x="410" y="98">10</text>
          <rect x="122" y="150" width="36" height="24" rx="7" fill="#2a9d8f"/><text x="140" y="168">10</text>
          <rect x="212" y="150" width="36" height="24" rx="7" fill="#2a9d8f"/><text x="230" y="168">10</text>
          <rect x="302" y="150" width="36" height="24" rx="7" fill="#2a9d8f"/><text x="320" y="168">5</text>
          <rect x="392" y="150" width="36" height="24" rx="7" fill="#2a9d8f"/><text x="410" y="168">0</text>
        </g>
        <line x1="14" y1="118" x2="466" y2="118" stroke="#e4dccd" stroke-width="2"/>
        <text x="466" y="200" text-anchor="end" font-size="15" font-weight="800" fill="#23303a">Shakti 35 · Appa 25</text>
      </svg>
      <p class="small">Both wrote Bear, so each gets 5. Every other word was different: 10 each. Appa left Thing blank: 0.</p>
      <hr style="border:0;border-top:2px solid #e4dccd;margin:20px 0">
      <h3>Is it allowed?</h3>
      <p>Not sure about a word? Everyone votes. The writer says why it fits first. Agree these before you start:</p>
      <ul>
        <li>The word must start with the letter. "The Beach" does not count for T.</li>
        <li>Small spelling mistakes are fine.</li>
        <li>One word can't go under two headings.</li>
        <li>No made-up words. Names from books and films count if everyone knows them.</li>
      </ul>
      <h3>Tips</h3>
      <ul>
        <li>Fill in the easy headings first.</li>
        <li>Unusual words score more. Everyone writes Bear. Who writes Beaver?</li>
        <li>For Place, a town, river, mountain or country all count.</li>
        <li>Try the <b>🐪 Morocco trip</b> set: a city or town, a food, a word in French or Arabic you know, something at a market, and an animal.</li>
        <li>After scoring, name the cleverest word someone else wrote.</li>
        <li>Tap 🧢 for a thinking question to ask out loud.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>A child can leave out hard letters. Or grown-ups must write words of 5 letters or more. Check it by eye.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Make up a heading, like "Something on this train".</li>
        <li>Try a bonus: 5 extra points for the first to fill every box.</li>
      </ul>
      <h3>Fun fact</h3>
      <p>Families play this all over the world. In France it is Le Petit Bac. In many Spanish-speaking countries it is Stop or Basta. The first to finish shouts it.</p>`,

    mount(root) {
      // Round 4: a guided first turn, offered once. "👀 Show me how" on the setup screen plays it again.
      // tour.start(steps, next) on the first play screen; tour.part(key, steps, next) on a later screen continues it.
      const tour = (function (id) {
        let card = null, more = null, want = false, offered = false;
        const away = (e) => { if (card && !card.contains(e.target)) drop(); };
        function drop() { if (card) card.remove(); card = null; document.removeEventListener('pointerdown', away, true); }
        function go(steps, next) {
          drop(); more = next || null;
          TD.guide(steps, { id }).then((ok) => { if (!ok) more = null; });
        }
        return {
          start(steps, next) {
            if (want) { want = false; offered = true; setTimeout(() => go(steps, next), 350); return; }
            if (offered || TD.guideSeen(id)) return;
            offered = true;
            card = TD.offerGuide(id, () => go(steps, next)) || null;
            if (card) setTimeout(() => document.addEventListener('pointerdown', away, true), 0);
          },
          part(key, steps, next) {
            if (more !== key) return;
            more = null;
            // Start only if the screen is still showing the first target (a quick tap may have moved on).
            setTimeout(() => { const t = steps[0].target; if (typeof t === 'function' ? t() : document.querySelector(t)) go(steps, next); }, 600);
          },
          button(onStart) {
            return TD.h('div', { class: 'row center mt' }, TD.h('button', { class: 'btn ghost', onclick: () => {
              want = true;
              if (onStart) onStart(); else { const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); }
            } }, '👀 Show me how'));
          },
          // Move a waiting continuation on (the family skipped the screen it was waiting for).
          jump(from, to) { if (more === from) more = to; },
          stop() { drop(); more = null; want = false; const s = document.querySelector('.td-guide-skip'); if (s) s.click(); },
        };
      })('npat');
      const { h } = TD;
      // Round 5 motion (td-fx). Each effect shows its end state at once with reduced motion or without td-fx.
      const fxOn = () => !!(TD.fx && !TD.fx.still());
      const sfx = (n) => { if (TD.sound) TD.sound(n); };
      // A pause, instant with reduced motion.
      const pause = (ms) => (TD.fx && !TD.fx.still() && window.gsap ? new Promise((res) => window.gsap.to({}, { duration: ms / 1000, onComplete: res })) : Promise.resolve());
      let landFrom = null; // where the letter tile was when the spin ended, so it can glide to its new place
      let busy = false;    // true while round totals fly to the scorebar; taps wait
      if (!document.getElementById('css-npat')) document.head.appendChild(h('style', { id: 'css-npat' }, CSS));

      let opts = Object.assign({ cats: CLASSIC.slice(), secs: 90, rounds: 3, skipHard: true, noRepeat: true }, TD.store.get('npat:opts', {}));
      let game = null;
      let spinT = null, timerEl = null, downT = null;
      const save = () => game && TD.store.set(KEY, game);
      const saveOpts = () => TD.store.set('npat:opts', opts);
      const stopAll = () => { if (spinT) { clearTimeout(spinT); spinT = null; } if (downT) { clearTimeout(downT); downT = null; } if (timerEl) { timerEl.stop(); timerEl = null; } };

      function settings() {
        const box = h('div', { class: 'stack' });
        const draw = () => {
          TD.clear(box);
          const picks = h('div', { class: 'np-picks' }, CATS.map(([k, label, e, c]) => h('button', {
            class: 'np-pick' + (opts.cats.includes(k) ? ' on' : ''), style: '--cc:' + c,
            onclick: () => {
              if (opts.cats.includes(k)) { if (opts.cats.length > 4) opts.cats = opts.cats.filter((x) => x !== k); else return TD.beep('bad'); }
              else { if (opts.cats.length < 6) opts.cats = opts.cats.concat(k); else return TD.beep('bad'); }
              saveOpts(); draw();
            },
          }, e + ' ' + label)));
          const seg = (vals, key, fmt) => h('div', { class: 'seg' }, vals.map((v) => h('button', {
            class: 'seg-btn' + (opts[key] === v ? ' on' : ''), onclick: () => { opts[key] = v; saveOpts(); draw(); },
          }, fmt(v))));
          const toggle = (key, label) => h('button', { class: 'np-toggle' + (opts[key] ? ' on' : ''), onclick: () => { opts[key] = !opts[key]; saveOpts(); draw(); } },
            h('span', { class: 'box' }, opts[key] ? '✓' : ''), label);
          const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
          const sets = h('div', { class: 'np-picks' }, SETS.map(([label, cats]) => h('button', {
            class: 'np-pick' + (same(opts.cats, cats) ? ' on' : ''),
            onclick: () => { opts.cats = cats.slice(); saveOpts(); draw(); },
          }, label)));
          box.append(
            h('h3', null, 'Quick heading sets'), sets,
            h('h3', null, 'Headings (' + opts.cats.length + ' chosen, pick 4 to 6)'), picks,
            h('h3', null, 'Time for each round'), seg([60, 90, 120], 'secs', (v) => v + ' seconds'),
            h('h3', null, 'Rounds'), seg([3, 5, 8], 'rounds', (v) => v + ' rounds'),
            toggle('skipHard', 'Leave out the hard letters Q, X, Z and Y'),
            toggle('noRepeat', 'No letter twice in one game'));
        };
        draw();
        return box;
      }

      function setup() {
        stopAll();
        TD.clear(root);
        TD.playerSetup(root, { id: 'npat', min: 2, max: 3, extra: settings() }, (players) => start(players));
        root.appendChild(tour.button());
      }

      function start(players) {
        game = Object.assign({}, opts, { cats: opts.cats.slice(), players, totals: players.map(() => 0), used: [], history: [], round: 1, letter: null, phase: 'spin' });
        save();
        roundScreen();
      }

      function pool() {
        let p = ABC.filter((l) => !(game.skipHard && HARD.includes(l)));
        if (game.noRepeat) {
          const left = p.filter((l) => !game.used.includes(l));
          if (left.length) p = left;
        }
        return p;
      }

      function top() {
        const bar = TD.scorebar(game.players);
        bar.update(game.totals, -1); // no highlight: it read as "this player is winning"; the spinner is named under it
        return bar;
      }

      function roundScreen() {
        stopAll();
        TD.clear(root);
        window.scrollTo(0, 0);
        const spinner = game.players[(game.round - 1) % game.players.length];
        root.appendChild(top());
        const last = game.history[game.history.length - 1];
        root.appendChild(h('div', { class: 'np-head' },
          h('span', { class: 'chip' }, 'Round ' + game.round + ' of ' + game.rounds),
          last ? h('span', { class: 'muted small' }, 'Last round (' + last.letter + '): ' + game.players.map((p, i) => p.name + ' ' + last.scores[i]).join(' · ') + ' points') : null));

        const stage = h('div', { class: 'np-stage' });
        root.appendChild(stage);
        const ul = game.letter === 'M' || game.letter === 'W' ? 'np-ul' : '';
        const tile = h('div', { class: 'np-tile' + (game.letter ? ' land' : ' q') + (game.letter && landFrom ? ' np-still' : '') },
          game.letter ? [h('span', { class: 'np-l ' + ul }, game.letter), h('span', { class: 'np-corner ' + ul, 'aria-hidden': 'true' }, game.letter)] : '?');
        stage.appendChild(h('div', { class: 'np-spinner', style: '--pc:' + spinner.color }, h('b', null, spinner.name), game.letter ? ' spun the letter' : ': tap Spin for a letter'));
        stage.appendChild(tile);

        const cats = h('div', { class: 'np-cats n' + game.cats.length }, game.cats.map((k, i) => {
          const [, label, e, c] = cat(k);
          return h('div', { class: 'np-cat', style: '--cc:' + c + ';animation-delay:' + (i * 0.07) + 's' }, h('div', { class: 'ce' }, e), h('div', { class: 'cn' }, label));
        }));

        if (!game.letter) {
          stage.appendChild(h('p', { class: 'center muted' }, 'Write these headings across the top of your paper while you wait:'));
          stage.appendChild(cats);
          const btn = h('button', { class: 'btn sun big wide' }, '🎲 Spin for a letter');
          btn.onclick = () => { btn.disabled = true; game.fixable = false; save(); const f = stage.querySelector('.np-fix'); if (f) f.remove(); spin(tile); };
          stage.appendChild(btn);
          // A slip on the last score sheet can be put right until the next spin.
          if (game.fixable && last && last.pts) {
            stage.appendChild(h('button', { class: 'btn ghost np-fix', onclick: fixLast }, '✏️ Fix last round (' + last.letter + ')'));
          }
          tour.start([
            { target: () => root.querySelector('.np-cats'), text: 'Everyone writes these headings across the top of the paper.', next: true },
            { target: () => root.querySelector('.np-stage .btn.sun'), text: spinner.name + ', tap Spin to get a letter.', wait: 0 },
          ], 'np-letter');
          return;
        }

        // Letter on one side, headings and the clock on the other: on an iPad held sideways this keeps
        // "Score this round" on screen.
        const leftCol = h('div', { class: 'np-col' }), rightCol = h('div', { class: 'np-col' });
        while (stage.firstChild) leftCol.appendChild(stage.firstChild);
        stage.classList.add('np-split');
        stage.append(leftCol, rightCol);
        rightCol.appendChild(cats);
        const up = h('div', { class: 'np-timeup hidden' }, "⏰ Time's up. Pencils down.");
        let started = false;
        const again = h('button', { class: 'btn ghost', onclick: () => {
          game.used = game.used.filter((l) => l !== game.letter);
          game.letter = null; save(); roundScreen();
        } }, 'Different letter');
        timerEl = TD.timer({ seconds: game.secs, label: 'Ready? Tap Start, then everyone writes', onStart: () => {
          started = true; again.classList.add('hidden');
          const lb = timerEl && timerEl.querySelector('.timer-label'); if (lb) lb.textContent = 'Writing time';
        },
          onDone: () => {
            up.classList.remove('hidden');
            pencilsDown(tile);
            tour.part('np-timeup', [
              { target: () => root.querySelector('.np-col .btn.primary.big'), text: 'Time is up. Read your words out loud, then tap Score this round. Your go.', next: true },
            ], 'np-score');
          } });
        rightCol.appendChild(h('div', { style: 'width:100%' }, timerEl));
        rightCol.appendChild(up);
        rightCol.appendChild(h('div', { class: 'row center' },
          again,
          h('button', { class: 'btn primary big', onclick: () => { stopAll(); tour.jump('np-timeup', 'np-score'); scoreScreen(); } }, 'Score this round')));
        if (started) again.classList.add('hidden');
        // The letter that was just spun glides from where it stopped to its place beside the headings.
        if (landFrom) {
          const from = landFrom; landFrom = null;
          if (TD.fx) TD.fx.move(tile, null, { from, duration: 0.42 }).then(() => TD.fx.pop(tile, { scale: 1.08, sound: 'chime' }));
        }
        tour.part('np-letter', [
          { target: () => root.querySelector('.np-tile'), text: 'Every word must start with ' + game.letter + '. One word for each heading.', next: true },
          { target: () => root.querySelector('.timer .btn.primary'), text: 'Now everyone writes. Tap Start when ready. When the time is up, the letter turns over.' },
        ], 'np-timeup');
      }

      function spin(tile) {
        const p = pool();
        const final = TD.pick(p);
        // With reduced motion the letter shows at once; otherwise the tile flicks through letters and slows down.
        const steps = fxOn() ? 16 : 1;
        let i = 0;
        tile.classList.remove('q'); // the flicking letters in full white; only the tile colour changes when it lands
        const step = () => {
          i++;
          if (i >= steps) {
            game.letter = final;
            if (!game.used.includes(final)) game.used.push(final);
            save();
            tile.textContent = final;
            landFrom = fxOn() && tile.isConnected ? TD.fx.where(tile) : null;
            roundScreen();
            if (!landFrom) sfx('chime');
            return;
          }
          tile.textContent = TD.pick(p);
          tile.classList.remove('tick'); void tile.offsetWidth; tile.classList.add('tick');
          if (i % 2) sfx('wood-click');
          spinT = setTimeout(step, 50 + i * i * 1.6);
        };
        step();
      }

      // Time's up: the letter turns over to "Pencils down" for a moment, then back. (The clock's own time-up signal
      // is TD.timer's job; this is the table's cue on the one thing everyone looks at.)
      function pencilsDown(tile) {
        if (!tile || !tile.isConnected) return;
        const card = h('span', { class: 'np-down', role: 'status' }, h('b', null, '✏️'), 'Pencils down');
        tile.appendChild(card);
        sfx('chime');
        if (downT) clearTimeout(downT);
        downT = setTimeout(() => { downT = null; card.remove(); }, 2200);
      }

      // Put the last round's score sheet back on screen, with its scores, so a slip can be fixed.
      function fixLast() {
        const last = game.history[game.history.length - 1];
        if (!last || !last.pts || busy) return;
        game.history.pop();
        last.scores.forEach((v, i) => { game.totals[i] -= v; });
        game.letter = last.letter;
        game.round = Math.max(1, game.round - 1);
        game.pending = last.pts.map((r) => r.slice());
        game.pendingStars = (last.stars || game.players.map(() => 0)).slice();
        game.fixable = false;
        save();
        sfx('tap');
        scoreScreen();
      }

      function scoreScreen() {
        stopAll();
        TD.clear(root);
        window.scrollTo(0, 0);
        root.appendChild(top());
        root.appendChild(h('div', { class: 'np-head' },
          h('span', { class: 'chip' }, 'Round ' + game.round + ' of ' + game.rounds),
          h('span', { class: 'chip' }, 'Letter ' + game.letter)));
        root.appendChild(h('h2', { class: 'center' }, 'Score this round'));
        root.appendChild(h('p', { class: 'center muted small' }, 'Read your words out loud, one heading at a time. Then tap 10, 5 or 0.'));
        root.appendChild(h('p', { class: 'center np-talk' }, '💬 Each player names the cleverest answer someone else wrote, and says why. Give it a star:'));
        // Stars are for talking about later; they are shown in the final table but never added to the points.
        const stars = game.pendingStars || game.players.map(() => 0);
        root.appendChild(h('div', { class: 'np-stars' }, game.players.map((p, pi) => {
          const b = h('button', { class: 'np-star' + (stars[pi] ? ' on' : ''), style: '--pc:' + p.color, 'aria-pressed': String(!!stars[pi]), onclick: () => {
            stars[pi] = stars[pi] ? 0 : 1; game.pendingStars = stars; save();
            b.classList.toggle('on', !!stars[pi]); b.setAttribute('aria-pressed', String(!!stars[pi]));
            b.firstChild.textContent = stars[pi] ? '⭐ ' : '☆ ';
            if (stars[pi] && TD.fx) TD.fx.pop(b, { scale: 1.12, sound: 'pop' });
          } }, h('span', null, stars[pi] ? '⭐ ' : '☆ '), p.name);
          return b;
        })));
        root.appendChild(h('div', { class: 'np-key' },
          h('span', null, h('b', null, '10'), ' nobody else wrote it'),
          h('span', null, h('b', null, '5'), ' someone else wrote it too'),
          h('span', null, h('b', null, '0'), ' blank or voted out')));

        const pts = game.pending || game.players.map(() => game.cats.map(() => null));
        const persist = () => { game.pending = pts; save(); };
        const totalOf = (i) => pts[i].reduce((a, b) => a + (b || 0), 0);
        // On a phone, score one heading at a time with everyone's row under it (the sheets would stack and need scrolling).
        if (window.innerWidth < 600) {
          let hi = 0;
          const box = h('div', { class: 'np-byhead' });
          const drawHead = () => {
            TD.clear(box);
            const [, label, e, c] = cat(game.cats[hi]);
            box.style.setProperty('--cc', c);
            box.appendChild(h('div', { class: 'np-bh-h' }, h('span', null, e + ' ' + label), h('span', { class: 'small' }, 'Heading ' + (hi + 1) + ' of ' + game.cats.length)));
            game.players.forEach((p, pi) => {
              const tot = h('span', { class: 'np-tot', style: 'color:' + p.color }, String(totalOf(pi)));
              const btns = [10, 5, 0].map((v) => h('button', { class: pts[pi][hi] === v ? 'on' : '', 'aria-label': p.name + ' ' + label + ' ' + v + ' points', onclick: () => {
                pts[pi][hi] = v; sfx('tap'); persist();
                btns.forEach((x, k) => x.classList.toggle('on', [10, 5, 0][k] === v));
                const now = totalOf(pi), was = Number(tot.textContent);
                if (now !== was && TD.fx) { TD.fx.count(tot, was, now, { duration: 0.3 }); } else tot.textContent = String(now);
              } }, String(v)));
              box.appendChild(h('div', { class: 'np-row np-bh-row', style: '--pc:' + p.color }, h('span', { class: 'lab', style: 'color:' + p.color }, p.name), tot, h('span', { class: 'np-pts' }, btns)));
            });
            box.appendChild(h('div', { class: 'row np-bh-nav' },
              h('button', { class: 'btn ghost', disabled: hi === 0, onclick: () => { hi--; drawHead(); } }, '‹ Back'),
              h('button', { class: 'btn ' + (hi < game.cats.length - 1 ? 'primary' : 'ghost'), disabled: hi === game.cats.length - 1, onclick: () => { hi++; drawHead(); } }, 'Next heading ›')));
          };
          drawHead();
          root.appendChild(box);
        } else {
          const sheets = h('div', { class: 'np-sheets' });
          game.players.forEach((p, pi) => {
            const tot = h('span', { class: 'tot' }, String(totalOf(pi)));
            const rows = game.cats.map((k, ci) => {
              const [, label, e] = cat(k);
              const btns = [10, 5, 0].map((v) => h('button', { 'aria-label': label + ' ' + v + ' points', onclick: () => {
                pts[pi][ci] = v; sfx('tap'); paint(); persist();
              } }, String(v)));
              return { btns, el: h('div', { class: 'np-row' }, h('span', { class: 'lab' }, e + ' ' + label), h('span', { class: 'np-pts' }, btns)) };
            });
            let shown = totalOf(pi);
            const paint = () => {
              rows.forEach((r, ci) => r.btns.forEach((b, bi) => b.classList.toggle('on', pts[pi][ci] === [10, 5, 0][bi])));
              const now = totalOf(pi);
              if (now !== shown && TD.fx) { TD.fx.count(tot, shown, now, { duration: 0.3 }); TD.fx.pop(tot, { scale: 1.15 }); } else tot.textContent = String(now);
              shown = now;
            };
            const all = (v) => { pts[pi] = game.cats.map(() => v); sfx('tap'); paint(); persist(); };
            sheets.appendChild(h('div', { class: 'np-sheet', style: '--pc:' + p.color },
              h('div', { class: 'np-sheet-h' }, h('span', null, p.name), tot),
              rows.map((r) => r.el),
              h('div', { class: 'np-sheet-f' },
                h('button', { class: 'btn ghost', onclick: () => all(10) }, 'All 10'),
                h('button', { class: 'btn ghost', onclick: () => all(null) }, 'Clear'))));
            paint();
          });
          root.appendChild(sheets);
        }
        root.appendChild(h('p', { class: 'center muted small mt' }, 'Any square left empty counts as 0.'));
        const lastRound = game.round >= game.rounds;
        const saveLabel = lastRound ? 'Save and see the winner' : 'Save scores and start round ' + (game.round + 1);
        const saveBtn = h('button', { class: 'btn primary big wide mt np-save' }, saveLabel);
        // An empty square is often a slip, not a blank word: the first tap names it, a second tap saves anyway.
        let armed = 0;
        const disarm = () => { clearTimeout(armed); armed = 0; saveBtn.textContent = saveLabel; saveBtn.classList.remove('armed'); };
        saveBtn.onclick = () => {
          if (busy) return;
          let empty = null;
          game.players.forEach((p, pi) => game.cats.forEach((k, ci) => { if (!empty && pts[pi][ci] == null) empty = p.name + "'s " + cat(k)[1]; }));
          if (empty && !armed) {
            saveBtn.textContent = empty + ' is empty. Tap again to count it as 0.';
            saveBtn.classList.add('armed'); TD.beep('tick');
            armed = setTimeout(() => { if (saveBtn.isConnected) disarm(); }, 4000);
            return;
          }
          disarm();
          const scores = game.players.map((_, i) => totalOf(i));
          const before = game.totals.slice();
          scores.forEach((s, i) => { game.totals[i] += s; });
          game.history.push({ letter: game.letter, scores, pts: pts.map((r) => r.slice()), stars: stars.slice() });
          game.pending = null;
          game.pendingStars = null;
          game.letter = null;
          game.fixable = !lastRound;
          if (lastRound) game.phase = 'done'; else game.round++;
          save();
          // Each sheet's round total flies up to that player's score and the scores roll on. Then the next screen.
          busy = true;
          root.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          if (fxOn()) window.scrollTo(0, 0);
          const bar = root.querySelector('.scorebar'), cells = bar ? bar.querySelectorAll('.pscore') : [];
          const tots = root.querySelectorAll('.np-sheet-h .tot, .np-bh-row .np-tot');
          const flights = fxOn() && bar ? game.players.map((p, i) => (scores[i] && tots[i] && cells[i]
            ? TD.fx.arc({ size: 38, html: '<b style="display:flex;width:100%;height:100%;border-radius:50%;align-items:center;justify-content:center;background:' + p.color + ';color:#fff;font-size:14px">+' + scores[i] + '</b>' }, tots[i], cells[i], { duration: 0.42, sound: 'place' })
              .then(() => Promise.all([TD.fx.count(cells[i].querySelector('b'), before[i], game.totals[i], { duration: 0.35 }), TD.fx.pop(cells[i], { scale: 1.08 })]))
            : null)) : [];
          Promise.all(flights).then(() => (flights.length ? pause(250) : null)).then(() => {
            busy = false;
            if (!root.isConnected) return;
            if (lastRound) finish(); else roundScreen();
          });
        };
        root.appendChild(saveBtn);
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { persist(); roundScreen(); } }, 'Back to the letter')));
        tour.part('np-score', [
          { target: () => root.querySelector('.np-sheet, .np-byhead'), text: 'Read your words out loud. Tap 10 if nobody else wrote it, 5 if someone did, 0 if it is blank.', next: true },
          { target: () => root.querySelector('.np-save'), text: 'When every square is scored, tap here. Your go.', next: true },
        ]);
      }

      function finish() {
        stopAll();
        TD.store.del(KEY);
        TD.clear(root);
        window.scrollTo(0, 0);
        const best = Math.max(...game.totals);
        const winners = game.players.filter((_, i) => game.totals[i] === best);
        const msg = winners.length > 1 ? 'A tie: ' + winners.map((p) => p.name).join(', ').replace(/, (?=[^,]*$)/, ' and ') : winners[0].name + ' wins';
        const g = game;
        const starSum = g.players.map((_, i) => g.history.reduce((a, r) => a + ((r.stars && r.stars[i]) || 0), 0));
        root.appendChild(h('div', { class: 'card game-over' },
          h('div', { style: 'font-size:3.5rem' }, '📝'),
          h('h2', null, msg + '!'),
          h('table', { class: 'np-table' },
            h('thead', null, h('tr', null, h('th', null, 'Letter'), g.players.map((p) => h('th', { style: 'color:' + p.color }, p.name)))),
            h('tbody', null, g.history.map((r) => h('tr', null, h('td', null, h('b', null, r.letter)), r.scores.map((s) => h('td', null, String(s)))))),
            h('tfoot', null, h('tr', null, h('td', null, 'Total'), g.totals.map((t, i) => h('td', { style: 'color:' + g.players[i].color }, String(t)))),
              starSum.some((n) => n) ? h('tr', { class: 'np-starrow' }, h('td', null, '⭐ clever'), starSum.map((n) => h('td', { style: 'font-size:1rem' }, n ? '⭐'.repeat(Math.min(n, 5)) + (n > 5 ? ' ' + n : '') : '·'))) : null)),
          starSum.some((n) => n) ? h('p', { class: 'small muted' }, 'Stars are for the cleverest words. They do not add to the points.') : null,
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => start(g.players.slice(1).concat(g.players[0])) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change settings')),
          h('button', { class: 'btn ghost small np-more', onclick: () => {
            game = g; game.rounds++; game.round++; game.phase = 'spin'; save(); roundScreen();
          } }, '+ One more round')));
        // Say why: every player's total, highest first.
        const why = g.players.map((p, i) => ({ p, t: g.totals[i] })).sort((a, b) => b.t - a.t).map((x) => x.p.name + ' ' + x.t).join(' · ');
        // The winning total lights up in the table first; the end card follows.
        const foot = root.querySelectorAll('.np-table tfoot td');
        const lit = g.players.map((p, i) => (g.totals[i] === best ? foot[i + 1] : null)).filter(Boolean);
        if (TD.fx && lit.length) { TD.fx.glowLine(lit, winners.length === 1 ? winners[0].color : null, { sound: 'win-soft' }); if (winners.length === 1) TD.fx.burst(lit[0], winners[0].color); }
        const here = root.querySelector('.np-table');
        (TD.fx && lit.length ? pause(900) : Promise.resolve()).then(() => {
          if (!here.isConnected) return;
          TD.gameOver({ title: msg + '!', sub: 'Points: ' + why + ', after ' + g.history.length + ' round' + (g.history.length === 1 ? '' : 's') + '.', color: winners[0].color,
            winner: winners.length === 1 ? winners[0] : winners, players: g.players });
        });
      }

      const saved = TD.store.get(KEY, null);
      if (saved && saved.players && saved.phase !== 'done') {
        TD.clear(root);
        root.appendChild(h('div', { class: 'setup card center' },
          h('h2', null, 'Carry on?'),
          h('p', null, 'A game is in progress: round ' + saved.round + ' of ' + saved.rounds + '.'),
          h('p', { class: 'muted' }, saved.players.map((p, i) => p.name + ' ' + saved.totals[i]).join(' · ')),
          h('button', { class: 'btn primary big', onclick: () => { game = saved; if (game.pending) scoreScreen(); else roundScreen(); } }, 'Carry on'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game')));
      } else {
        setup();
      }
      return () => { stopAll(); tour.stop(); };
    },
  });
})();
