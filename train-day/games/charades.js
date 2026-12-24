// games/charades.js — Seated Charades: act out a secret word using only face, hands and arms, sitting down.
// The iPad holds the secret word, keeps time and score. 2 players play together against the clock.
(function () {
  'use strict';
  const andList = (a) => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  // [category, emoji, colour, { e: easy, m: medium, h: hard }]
  const CATS = [
    ['Animal', '🐾', '#2a9d8f', {
      e: ['cat', 'dog', 'fish', 'bird', 'snake', 'monkey', 'elephant', 'rabbit', 'lion', 'crab', 'chicken', 'owl'],
      m: ['giraffe', 'crocodile', 'penguin', 'butterfly', 'octopus', 'hamster', 'turtle', 'koala', 'bee', 'spider', 'mouse', 'horse', 'cow', 'frog', 'duck', 'pig'],
      h: ['peacock', 'jellyfish', 'sloth', 'woodpecker', 'chameleon', 'squirrel', 'bat', 'hedgehog', 'parrot', 'snail'] }],
    ['Feeling', '🙂', '#e4572e', {
      e: ['happy', 'sad', 'angry', 'scared', 'sleepy', 'surprised'],
      m: ['bored', 'proud', 'shy', 'excited', 'confused', 'grumpy', 'worried', 'silly', 'disgusted', 'nervous', 'cold', 'hungry'],
      h: ['jealous', 'embarrassed', 'homesick', 'disappointed', 'curious', 'calm', 'guilty', 'relieved', 'impatient', 'thankful'] }],
    ['Job', '🧑‍🔧', '#2a6f97', {
      e: ['doctor', 'chef', 'teacher', 'painter', 'singer', 'drummer'],
      m: ['firefighter', 'pilot', 'hairdresser', 'photographer', 'dentist', 'magician', 'farmer', 'astronaut', 'waiter', 'builder', 'train driver', 'police officer directing traffic', 'lifeguard', 'juggler'],
      h: ['orchestra conductor', 'scientist', 'librarian', 'tailor', 'news reader', 'sculptor', 'judge', 'surgeon', 'dog groomer', 'window cleaner'] }],
    ['Action', '👐', '#7b5ea7', {
      e: ['brushing teeth', 'eating', 'drinking', 'sleeping', 'waving', 'blowing your nose', 'yawning', 'sneezing', 'reading', 'writing', 'combing hair', 'washing hands'],
      m: ['rowing a boat', 'blowing up a balloon', 'typing', 'texting', 'peeling a banana', 'taking a photo', 'blowing out candles', 'wrapping a present',
        'tying shoelaces', 'putting on a hat', 'knocking on a door', 'opening a jar', 'stroking a dog', 'threading a needle', 'flipping a pancake',
        'putting on glasses', 'shuffling cards', 'painting nails', 'making a phone call', 'licking an ice cream', 'steering a car', 'rocking a baby'],
      h: ['knitting', 'juggling', 'building a sandcastle', 'folding a paper plane', 'popping bubble wrap', 'untangling a knot', 'catching a fly',
        'trying to stay awake', 'hiccupping', 'telling a secret', 'carrying a full cup of hot tea', 'sewing on a button', 'taking a selfie',
        'testing if the bath is too hot', 'holding an umbrella in strong wind', 'pushing a door that says pull', 'eating something too spicy'] }],
    ['Sport', '🏅', '#d07a12', {
      e: ['swimming', 'darts', 'tennis', 'rowing', 'fishing'],
      m: ['basketball', 'badminton', 'cricket batting', 'motor racing', 'table tennis', 'archery', 'weightlifting', 'golf', 'skiing', 'cycling',
        'kayaking', 'sailing', 'baseball', 'rock climbing', 'volleyball'],
      h: ['chess', 'surfing', 'fencing', 'ice hockey', 'tug of war', 'goalkeeping', 'snooker', 'horse riding', 'water polo', 'bobsleigh'] }],
    ['Object', '🧰', '#3f8f4f', {
      e: ['umbrella', 'scissors', 'telephone', 'camera', 'toothbrush', 'spoon', 'hammer', 'guitar'],
      m: ['hairdryer', 'binoculars', 'mirror', 'sunglasses', 'watch', 'kite', 'balloon', 'piano', 'violin', 'drum', 'trumpet', 'paintbrush', 'key',
        'torch', 'remote control', 'newspaper'],
      h: ['telescope', 'microscope', 'magnifying glass', 'typewriter', 'steering wheel', 'hand fan', 'rubber stamp', 'sewing machine', 'map on a windy day', 'vacuum cleaner'] }],
    ['Food', '🍦', '#c2477a', {
      e: ['ice cream cone', 'banana', 'spaghetti', 'soup', 'apple', 'popcorn'],
      m: ['corn on the cob', 'lemon', 'very hot chilli', 'hot chocolate', 'sandwich', 'slice of pizza', 'noodles with chopsticks', 'lollipop', 'cereal',
        'cracking an egg', 'candy floss', 'slice of watermelon', 'coconut'],
      h: ['sticky toffee', 'a burger too big for your mouth', 'jelly', 'cutting a birthday cake', 'peeling an orange', 'pomegranate', 'a very sour sweet', 'crab legs'] }],
  ];
  const LV = { easy: 'e', medium: 'm', hard: 'h' };
  function flatten(level) {
    const out = [];
    CATS.forEach(([cat, emoji, color, lists]) => lists[LV[level]].forEach((w) => out.push({ w, cat, emoji, color })));
    return out;
  }

  const DIAGRAM = `<svg class="rd-charades" style="display:block;width:100%;max-width:380px;height:auto;margin:10px auto;background:#fffdf8;border:2px solid #e4dccd;border-radius:14px" viewBox="0 0 360 190" role="img" aria-label="Example: Shakti sits and pretends to row a boat while Amma guesses">
    <defs><filter id="rdch-sh" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-opacity=".2"/></filter></defs>
    <g filter="url(#rdch-sh)"><rect x="14" y="20" width="96" height="130" rx="12" fill="#fff" stroke="#23303a" stroke-width="2"/>
    <path d="M14 32 a12 12 0 0 1 12 -12 h72 a12 12 0 0 1 12 12 v10 h-96 z" fill="#7b5ea7"/></g>
    <text x="62" y="36" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">ACTION</text>
    <text x="62" y="88" text-anchor="middle" font-size="30">👐</text>
    <text x="62" y="118" text-anchor="middle" font-size="13" font-weight="800" fill="#23303a">rowing</text>
    <text x="62" y="134" text-anchor="middle" font-size="13" font-weight="800" fill="#23303a">a boat</text>
    <text x="62" y="170" text-anchor="middle" font-size="10" font-weight="700" fill="#66707a">Only the actor sees</text>
    <rect x="140" y="110" width="80" height="12" rx="4" fill="#1f4e5f"/><rect x="198" y="58" width="14" height="64" rx="5" fill="#1f4e5f"/>
    <rect x="146" y="122" width="8" height="40" fill="#163a47"/><rect x="204" y="122" width="8" height="40" fill="#163a47"/>
    <g stroke="#e4572e" stroke-width="5" stroke-linecap="round" fill="none">
      <circle cx="178" cy="56" r="13" fill="#fff"/><path d="M178 69 v38"/><path d="M178 80 l-22 10 l-6 -6"/><path d="M178 80 l-18 14 l-10 -2"/>
    </g>
    <path d="M146 100 l14 -30" stroke="#8a6400" stroke-width="4" stroke-linecap="round"/><path d="M152 108 l12 -28" stroke="#8a6400" stroke-width="4" stroke-linecap="round"/>
    <path d="M128 92 q-6 -14 8 -22" stroke="#66707a" stroke-width="2" fill="none" stroke-dasharray="3 3"/><path d="M128 92 l-3 -6 M128 92 l6 -3" stroke="#66707a" stroke-width="2"/>
    <text x="178" y="180" text-anchor="middle" font-size="10" font-weight="700" fill="#66707a">stays in the seat</text>
    <g filter="url(#rdch-sh)"><path d="M256 26 h90 a8 8 0 0 1 8 8 v36 a8 8 0 0 1 -8 8 h-58 l-12 12 v-12 h-20 a8 8 0 0 1 -8 -8 v-36 a8 8 0 0 1 8 -8 z" fill="#fff" stroke="#7b5ea7" stroke-width="2"/></g>
    <text x="303" y="48" text-anchor="middle" font-size="12" font-weight="800" fill="#23303a">Rowing</text>
    <text x="303" y="64" text-anchor="middle" font-size="12" font-weight="800" fill="#23303a">a boat!</text>
    <circle cx="290" cy="106" r="15" fill="#7b5ea7"/><text x="290" y="110" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">Amma</text>
    <text x="306" y="130" text-anchor="middle" font-size="12" font-weight="800" fill="#7b5ea7">+1 Amma</text>
    <text x="306" y="148" text-anchor="middle" font-size="12" font-weight="800" fill="#e4572e">+1 Shakti</text>
  </svg>`;

  const COACH = [
    'Actor: what does your face do when you feel this?',
    'Actor: show the size of the thing with your hands first.',
    'Guessers: is it an animal, a feeling, a job or an action? Ask with your eyes, guess out loud.',
    'Actor: if they are close, nod fast and do that part again, slower.',
    'Which part of the action is the one nobody could mistake?',
    'How could you act a long word one piece at a time?',
  ];

  TD.register({
    id: 'charades',
    title: 'Seated Charades',
    icon: '🎭',
    kind: 'table',
    players: '2–3',
    time: '15 min',
    blurb: 'Act out a secret word with your face and hands, quietly, without leaving your seat.',
    skills: ['creativity', 'observation', 'words'],
    coach: COACH,
    debrief: [
      'Which acting was the clearest? What made it easy to guess?',
      'Which word was hardest to act sitting down? How else could you show it?',
      'Did faces or hands help more today?',
      'Was a wrong guess ever useful? How?',
    ],
    rules: `
      <h3>What you need</h3>
      <p>Just your seats and the iPad. You stay sitting down the whole time, and the game is silent, so it works in a quiet carriage.</p>
      <h3>Goal</h3>
      <p>Act out a secret word so the others guess it before time runs out.</p>
      <h3>Setting up</h3>
      <ul>
        <li>Pick <b>Easy</b>, <b>Medium</b> or <b>Hard</b> words and how long each turn lasts.</li>
        <li>Each player can have their own level. Before your turn, tap Easy, Medium or Hard under your name. The iPad remembers it.</li>
        <li>With 3 players you take turns and score points. With 2 players you work together: how many words can you get in 5 minutes?</li>
      </ul>
      <h3>On your turn</h3>
      <ol>
        <li>The iPad says who acts. That person is the <b>actor</b>. Pass the iPad to them.</li>
        <li>The actor reads the secret word. Everyone else looks away.</li>
        <li>The actor taps <b>Start the clock</b> and acts. Use only your face, hands and arms. Stay in your seat and keep your hands in your own space.</li>
        <li>No talking, no mouthing words and no sounds, so no clapping or tapping on the table. Nodding and pointing are fine.</li>
        <li>The others guess in a quiet voice.</li>
        <li>When someone says the word, tap <b>Guessed by</b> and their name. Stuck? Tap <b>Skip</b> for a new word. The clock keeps going.</li>
        <li>Before the next turn, the guesser says what gave it away. The iPad shows a question to help.</li>
      </ol>
      <h3>How to win</h3>
      <p>Each correct guess gives 1 point to the guesser and 1 point to the actor. After everyone has acted the same number of times, the most points wins. With 2 players, try to beat the number of words you got last time.</p>
      <h3>Example</h3>
      ${DIAGRAM}
      <p class="small">Shakti gets "rowing a boat". She sits still, holds two pretend oars and pulls them back again and again. Amma says "Rowing a boat!" Amma and Shakti both get 1 point. Then Amma says what gave it away: pulling both arms back together.</p>
      <h3>Tips</h3>
      <ul>
        <li>Tap 🧢 at the top of the screen for a thinking question to ask out loud. They are also listed at the end of these rules.</li>
        <li>Agree on category signs before you start, then show the category first: hands like paws for an animal, point at your face for a feeling.</li>
        <li>Your face is your best tool. Show how the thing feels: a chilli that is too hot, a bag that is too heavy, a drink that is too cold.</li>
        <li>Keep actions slow and clear. Small is fine: everyone is sitting close to you.</li>
        <li>For a big thing, like a giraffe, show one small part of it with your hands: the long neck.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>Grown-ups act Hard words. The child picks her own level and can change it before any turn. Everyone sees the levels, so nobody has to "let her win".</p>
      <h3>Fun fact</h3>
      <p>Charades started in France about 250 years ago as a word riddle. Acting it out without words came later, as a party game in Britain.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Act with one hand only, or with your face only.</li>
        <li>Make up your own word cards on paper and mix them in.</li>
      </ul>`,
    _cats: CATS,

    mount(root) {
      return guessEngine(root, {
        id: 'charades', verb: 'act', role: 'actor', back: '🎭', words: flatten,
        ruleLine: () => 'Stay seated. Face, hands and arms only. No talking, no sounds.',
      });
    },
  });

  // ---------- engine ----------
  function guessEngine(root, cfg) {
    const { h } = TD;
    const ID = cfg.id;
    if (!document.getElementById('css-' + ID)) {
      const g = '.game-' + ID;
      document.head.appendChild(h('style', { id: 'css-' + ID }, `
${g} .gx-layout { display:grid; gap:14px; }
@media (min-width: 760px) { ${g} .gx-layout { grid-template-columns: 1fr 1fr; align-items:start; } }
${g} .gx-card { position:relative; border-radius:22px; min-height:230px; display:flex; flex-direction:column; align-items:center; justify-content:center;
  text-align:center; padding:52px 18px 22px; background:var(--paper); border:3px solid var(--ink); box-shadow:0 6px 0 var(--ink), 0 12px 20px rgba(0,0,0,.12);
  overflow:hidden; width:100%; animation: gx-flip .4s ease-out; font:inherit; color:inherit; }
${g} .gx-card .band { position:absolute; left:0; right:0; top:0; height:40px; color:#fff; font-weight:800; letter-spacing:.08em; text-transform:uppercase; font-size:.85rem;
  display:flex; align-items:center; justify-content:center; background-image: repeating-linear-gradient(45deg, rgba(255,255,255,.12) 0 8px, transparent 8px 16px); }
${g} .gx-card .art { width:84px; height:84px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:2.8rem;
  background: radial-gradient(circle at 35% 30%, #fff, #f1ead9); box-shadow: inset 0 -3px 0 rgba(0,0,0,.08); margin-bottom:8px; }
${g} .gx-card .word { font-size:2.3rem; font-weight:800; line-height:1.15; }
${g} .gx-card .rule { font-size:.95rem; color:var(--muted); font-weight:700; margin-top:10px; }
${g} .gx-back { background: radial-gradient(circle at 30% 20%, rgba(255,255,255,.18), transparent 60%), repeating-linear-gradient(45deg, #24607a 0 14px, #1f4e5f 14px 28px);
  border-color:#163a47; box-shadow:0 6px 0 #163a47, 0 12px 20px rgba(0,0,0,.15); color:#fff; padding-top:22px; animation: gx-deal .35s ease-out; }
${g} .gx-back .art { background: radial-gradient(circle at 35% 30%, #fff8e3, #f2b632); }
${g} .gx-back .hint { font-weight:800; opacity:.9; }
${g} .gx-ring { width:96px; height:96px; border-radius:50%; border:6px dashed rgba(255,255,255,.55); display:flex; align-items:center; justify-content:center; font-size:2.6rem; margin-bottom:10px;
  background: radial-gradient(circle at 35% 30%, #fff8e3, #f2b632); }
${g} .gx-who { display:grid; gap:10px; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
${g} .gx-who .btn { min-height:64px; font-size:1.15rem; }
${g} .gx-count { font-size:4rem; font-weight:800; line-height:1; color:var(--leaf); }
${g} .gx-msg { font-size:1.2rem; font-weight:800; }
${g} .gx-seg-note { margin-top:6px; }
${g} .gx-talk { font-weight:700; background:#eef6f8; border:2px solid #b9d7df; border-radius:14px; padding:8px 12px; text-align:left; }
@keyframes gx-flip { from { transform: perspective(800px) rotateY(85deg); opacity:.3; } to { transform:none; opacity:1; } }
@keyframes gx-deal { from { transform: translateY(-30px) rotate(-4deg); opacity:0; } to { transform:none; opacity:1; } }
@media (max-width: 520px) { ${g} .gx-card { min-height:190px; padding-top:48px; } ${g} .gx-back { min-height:140px; padding-top:14px; } ${g} .gx-ring { width:72px; height:72px; font-size:2rem; margin-bottom:6px; } ${g} .gx-card .word { font-size:1.9rem; } ${g} .gx-card .art { width:64px; height:64px; font-size:2.1rem; } }
.rd-${ID} { display:block; width:100%; max-width:380px; height:auto; margin:10px auto; background:#fffdf8; border:2px solid #e4dccd; border-radius:14px; }
`));
    }

    let timer = null, peekT = null, tickT = null, token = 0;
    const stopAll = () => {
      if (timer) { timer.stop(); timer = null; }
      if (peekT) { clearTimeout(peekT); peekT = null; }
      if (tickT) { clearInterval(tickT); tickT = null; }
      token++;
    };

    const K = (k) => ID + ':' + k;
    const SAVE = K('save');
    let level = TD.store.get(K('level'), 'easy');
    let secs = TD.store.get(K('secs'), 60);
    let turnsEach = TD.store.get(K('turns'), 2);
    // Each player's word level, remembered by name, so a child can act Easy words while grown-ups take Hard ones.
    const lvMap = TD.store.get(K('lvByName'), {});
    const lvOf = (p) => lvMap[p.name] || level;
    const setLv = (p, v) => { lvMap[p.name] = v; TD.store.set(K('lvByName'), lvMap); };
    const LVN = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

    const extra = h('div', { class: 'stack' });
    const seg = (opts, cur, set, after) => h('div', { class: 'seg' }, opts.map(([v, label]) =>
      h('button', { class: 'seg-btn' + (cur === v ? ' on' : ''), onclick: () => { set(v); (after || drawExtra)(); } }, label)));
    const lvSeg = (cur, set, after) => seg([['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']], cur, set, after);
    function drawExtra() {
      TD.clear(extra);
      extra.appendChild(h('div', null, h('h3', null, 'Words'),
        lvSeg(level, (v) => { level = v; TD.store.set(K('level'), v); Object.keys(lvMap).forEach((k) => delete lvMap[k]); TD.store.set(K('lvByName'), lvMap); }),
        h('p', { class: 'small muted gx-seg-note' }, 'Each player can change their own level before their turn.')));
      extra.appendChild(h('div', null, h('h3', null, 'Time for each turn (3 players)'),
        seg([[60, '60 seconds'], [90, '90 seconds']], secs, (v) => { secs = v; TD.store.set(K('secs'), v); })));
      extra.appendChild(h('div', null, h('h3', null, 'Turns each (3 players)'),
        seg([[2, '2'], [3, '3'], [4, '4']], turnsEach, (v) => { turnsEach = v; TD.store.set(K('turns'), v); }),
        h('p', { class: 'small muted gx-seg-note' }, 'With 2 players you work together: how many words can you get in 5 minutes?')));
    }
    drawExtra();

    function setup() {
      stopAll();
      TD.clear(root);
      TD.playerSetup(root, { id: ID, min: 2, max: 3, extra }, (ps) => (ps.length === 2 ? coop(ps) : versus(ps)));
    }

    const decks = {};
    const deckFor = (lv) => decks[lv] || (decks[lv] = TD.deck(ID + '-' + lv, cfg.words(lv)));
    const ruleLine = () => cfg.ruleLine();

    function faceCard(item) {
      return h('div', { class: 'gx-card' },
        h('div', { class: 'band', style: 'background-color:' + item.color }, item.cat),
        h('div', { class: 'art' }, item.emoji),
        h('div', { class: 'word' }, item.w),
        h('div', { class: 'rule' }, ruleLine()));
    }
    function backCard(item, sub) {
      const el = h('button', { class: 'gx-card gx-back', 'aria-label': 'Secret word. Tap to peek.' },
        h('div', { class: 'gx-ring' }, cfg.back),
        h('div', { class: 'hint' }, sub || 'Secret word'),
        h('div', { class: 'small', style: 'opacity:.85;margin-top:4px' }, 'Only the ' + cfg.role + ': tap to peek'));
      el.onclick = () => {
        const f = faceCard(item);
        el.replaceWith(f);
        if (peekT) clearTimeout(peekT);
        peekT = setTimeout(() => { peekT = null; if (f.isConnected) f.replaceWith(backCard(item, sub)); }, 2500);
      };
      return el;
    }

    // ===== 3 players: take turns, score points =====
    // Saved between turns (SAVE key): { mode:'versus', players, secs, scores, turn, total }.
    // A turn cut off by a reload starts again with a new word.
    function versus(players, saved) {
      stopAll();
      const vsecs = saved ? saved.secs : secs;
      const G = saved ? { scores: saved.scores, turn: saved.turn, total: saved.total }
        : { scores: players.map(() => 0), turn: 0, total: players.length * turnsEach };
      const save = () => TD.store.set(SAVE, { mode: 'versus', players, secs: vsecs, scores: G.scores, turn: G.turn, total: G.total });
      intro();

      function head(active, text, p) {
        TD.clear(root);
        const sb = TD.scorebar(players); sb.update(G.scores, active); root.appendChild(sb);
        const b = TD.turnBanner(); b.set(p, text); root.appendChild(b);
      }

      function intro() {
        stopAll();
        if (G.turn >= G.total) return over();
        save();
        const di = G.turn % players.length, d = players[di];
        head(di, d.name + ' ' + cfg.verb + 's next', d);
        const hint = h('div', { class: 'hint' }, 'Turn ' + (G.turn + 1) + ' of ' + G.total + ' · ' + LVN[lvOf(d)] + ' words');
        const lvBox = h('div');
        const drawLv = () => { TD.clear(lvBox); lvBox.appendChild(lvSeg(lvOf(d), (v) => setLv(d, v), () => { drawLv(); hint.textContent = 'Turn ' + (G.turn + 1) + ' of ' + G.total + ' · ' + LVN[lvOf(d)] + ' words'; })); };
        drawLv();
        root.appendChild(h('div', { class: 'gx-layout' },
          h('div', { class: 'gx-card gx-back' }, h('div', { class: 'gx-ring' }, cfg.back), hint),
          h('div', { class: 'card stack center' },
            h('div', null, h('h3', null, d.name + "'s words"), lvBox),
            h('p', null, 'Everyone else, look away while ' + d.name + ' reads the secret word.'),
            h('button', { class: 'btn primary big wide', onclick: () => { const t = token; TD.passTo(d, 'Only you look. Everyone else, look away.').then(() => { if (t === token) ready(di, deckFor(lvOf(d)).next(), true); }); } }, 'Pass to ' + d.name))));
      }

      // pre: the clock has not started yet
      function ready(di, item, pre) {
        const d = players[di];
        head(di, d.name + ': ' + cfg.verb + ' this', d);
        const side = h('div', { class: 'card stack center' });
        if (pre) {
          side.appendChild(h('p', null, 'Ready? When you start the clock, the word hides. Tap the card to peek.'));
          side.appendChild(h('button', { class: 'btn primary big wide', onclick: () => playing(di, item) }, '⏱ Start the clock'));
          side.appendChild(h('button', { class: 'btn ghost', onclick: () => ready(di, deckFor(lvOf(d)).next(), true) }, 'Different word'));
        } else {
          side.appendChild(h('p', null, 'Here is your new word. The clock is still running.'));
          side.appendChild(h('button', { class: 'btn primary big wide', onclick: () => playing(di, item) }, 'Hide it and go'));
        }
        root.appendChild(h('div', { class: 'gx-layout' }, faceCard(item), side));
      }

      function playing(di, item) {
        const d = players[di];
        if (!timer) {
          const t = token;
          timer = TD.timer({ seconds: vsecs, label: d.name + ' is ' + (cfg.verb === 'draw' ? 'drawing' : 'acting'), onDone: () => { if (t === token) timeUp(di, item); } });
          timer.start();
        }
        head(di, d.name + ' ' + cfg.verb + 's. Everyone else, guess.', d);
        const cur = { item };
        const who = h('div', { class: 'gx-who' }, players.map((p, i) => i === di ? null :
          h('button', { class: 'btn', style: 'border-color:' + p.color + ';box-shadow:0 3px 0 ' + p.color, onclick: () => guessed(di, i, cur.item) }, '✅ Guessed by ' + p.name)));
        root.appendChild(h('div', { class: 'gx-layout' },
          h('div', { class: 'stack' }, backCard(item), timer),
          h('div', { class: 'stack' }, who,
            h('button', { class: 'btn ghost wide', onclick: () => {
              const t = token;
              TD.passTo(d, 'New word for ' + d.name + '. Everyone else, look away.').then(() => { if (t === token) ready(di, deckFor(lvOf(d)).next(), false); });
            } }, '⏭ Skip (new word)'),
            h('p', { class: 'small muted center' }, ruleLine()))));
      }

      function guessed(di, gi, item) {
        stopAll();
        G.scores[gi]++; G.scores[di]++;
        TD.beep('good');
        G.turn++;
        save();
        result(di, item, players[gi].name + ' guessed it.', '+1 ' + players[gi].name + ', +1 ' + players[di].name,
          players[gi].name + ', what gave it away? ' + players[di].name + ', what did you ' + cfg.verb + ' first?');
      }
      function timeUp(di, item) {
        document.querySelectorAll('.pass-cover').forEach((n) => n.remove());
        stopAll();
        G.turn++;
        save();
        result(di, item, "Time's up.", 'No points this turn.',
          'Everyone: how else could ' + players[di].name + ' have shown "' + item.w + '"? Try one idea each.');
      }
      function result(di, item, title, sub, talk) {
        head(-1, title, null);
        root.appendChild(h('div', { class: 'gx-layout' }, faceCard(item),
          h('div', { class: 'card stack center' },
            h('div', { class: 'gx-msg' }, title), h('p', null, sub),
            talk ? h('p', { class: 'gx-talk' }, '💬 ' + talk) : null,
            h('button', { class: 'btn primary big wide', onclick: intro }, G.turn >= G.total ? 'See results' : 'Next turn ›'))));
      }
      function over() {
        stopAll();
        TD.store.del(SAVE);
        head(-1, 'Game over', null);
        const best = Math.max(...G.scores);
        const win = players.filter((_, i) => G.scores[i] === best);
        const msg = best === 0 ? 'No words guessed this time' : win.length > 1 ? 'A tie: ' + andList(win.map((p) => p.name)) : win[0].name + ' wins!';
        root.appendChild(h('div', { class: 'card game-over' }, h('h2', null, msg),
          h('p', { class: 'muted' }, best === 0 ? 'Try Easy words, or the longer turn time.' : 'Every point needed a good ' + (cfg.verb === 'draw' ? 'drawer' : 'actor') + ' and a good guesser.'),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => versus(players.slice(1).concat(players[0])) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players'))));
        TD.gameOver({ title: msg, sub: best + (best === 1 ? ' point' : ' points'), color: win.length === 1 && best > 0 ? win[0].color : null });
      }
    }

    // ===== 2 players: together against a 5-minute clock =====
    // Saved (SAVE key): { mode:'coop', players, got, skipped, di, words, left (seconds on the clock), started }.
    function coop(players, saved) {
      stopAll();
      const C = saved
        ? { got: saved.got, skipped: saved.skipped, di: saved.di, words: saved.words, left: saved.left, started: saved.started }
        : { got: 0, skipped: 0, di: 0, words: [], left: 300, started: false };
      const T = token;
      const save = () => TD.store.set(SAVE, Object.assign({ mode: 'coop', players }, C));
      // Keep the saved clock in step while it runs, so a reload carries on with the time that was left.
      const readClock = () => {
        const d = timer && timer.querySelector('.timer-digits');
        const m = d && /^(\d+):(\d\d)$/.exec(d.textContent);
        if (m) C.left = Math.max(0, +m[1] * 60 + +m[2]);
      };
      tickT = setInterval(() => { if (timer && T === token) { readClock(); save(); } }, 1000);
      const makeTimer = () => {
        timer = TD.timer({ seconds: C.left, label: C.left < 300 ? 'Together: time left' : 'Together', onDone: () => { if (T === token) done(); } });
      };
      save();

      function head(text, p) {
        TD.clear(root);
        const b = TD.turnBanner(); b.set(p, text); root.appendChild(b);
      }
      const counter = () => h('div', { class: 'card center' }, h('div', { class: 'gx-count' }, String(C.got)), h('div', { class: 'muted' }, C.got === 1 ? 'word guessed' : 'words guessed'));

      if (C.started) {
        head('Together: ' + C.got + (C.got === 1 ? ' word' : ' words') + ' so far', null);
        root.appendChild(h('div', { class: 'gx-layout' },
          h('div', { class: 'gx-card gx-back' }, h('div', { class: 'gx-ring' }, cfg.back), h('div', { class: 'hint' }, Math.floor(C.left / 60) + ':' + String(C.left % 60).padStart(2, '0') + ' left on the clock')),
          h('div', { class: 'card stack center' },
            h('p', null, 'Next, ' + players[C.di].name + ' ' + cfg.verb + 's. The clock starts again when you tap Start.'),
            h('button', { class: 'btn primary big wide', onclick: () => pass() }, 'Pass to ' + players[C.di].name))));
      } else {
        const lvRows = h('div', { class: 'stack' });
        const drawRows = () => {
          TD.clear(lvRows);
          players.forEach((p) => lvRows.appendChild(h('div', null, h('h3', null, p.name + "'s words"), lvSeg(lvOf(p), (v) => setLv(p, v), drawRows))));
        };
        drawRows();
        head('Together: 5 minutes', null);
        root.appendChild(h('div', { class: 'gx-layout' },
          h('div', { class: 'gx-card gx-back' }, h('div', { class: 'gx-ring' }, cfg.back), h('div', { class: 'hint' }, 'How many words in 5 minutes?')),
          h('div', { class: 'card stack center' },
            h('p', null, 'Take turns: ' + players[0].name + ' ' + cfg.verb + 's the first word, ' + players[1].name + ' the next, and so on.'),
            lvRows,
            h('p', { class: 'small muted' }, ruleLine()),
            h('button', { class: 'btn primary big wide', onclick: () => pass() }, 'Pass to ' + players[0].name))));
      }

      function pass() {
        const d = players[C.di];
        TD.passTo(d, 'Only you look. ' + players[1 - C.di].name + ', look away.').then(() => { if (T === token) ready(deckFor(lvOf(d)).next()); });
      }
      function ready(item) {
        const d = players[C.di];
        head(d.name + ': ' + cfg.verb + ' this', d);
        const side = h('div', { class: 'card stack center' });
        if (!timer) {
          side.appendChild(h('p', null, 'When you start the clock, the word hides. Tap the card to peek.'));
          side.appendChild(h('button', { class: 'btn primary big wide', onclick: () => {
            makeTimer();
            C.started = true; save();
            timer.start();
            playing(item);
          } }, C.started ? '⏱ Start the clock again' : '⏱ Start the clock'));
          side.appendChild(h('button', { class: 'btn ghost', onclick: () => ready(deckFor(lvOf(d)).next()) }, 'Different word'));
        } else {
          side.appendChild(h('p', null, 'The clock is running. Read it, then hide it.'));
          side.appendChild(h('button', { class: 'btn primary big wide', onclick: () => playing(item) }, 'Hide it and go'));
          side.appendChild(timer);
        }
        root.appendChild(h('div', { class: 'gx-layout' }, faceCard(item), side));
      }
      function playing(item) {
        const d = players[C.di], o = players[1 - C.di];
        head(d.name + ' ' + cfg.verb + 's, ' + o.name + ' guesses', d);
        root.appendChild(h('div', { class: 'gx-layout' },
          h('div', { class: 'stack' }, backCard(item), timer),
          h('div', { class: 'stack' }, counter(),
            h('button', { class: 'btn primary big wide', onclick: () => {
              C.got++; C.words.push(item.w); TD.beep('good'); C.di = 1 - C.di; readClock(); save(); pass();
            } }, '✅ ' + o.name + ' got it'),
            h('button', { class: 'btn ghost wide', onclick: () => { C.skipped++; TD.beep('tick'); readClock(); save(); pass(); } }, '⏭ Skip (same ' + cfg.role + ', new word)'),
            h('p', { class: 'small muted center' }, ruleLine()))));
      }
      function done() {
        document.querySelectorAll('.pass-cover').forEach((n) => n.remove());
        stopAll();
        TD.store.del(SAVE);
        head("Time's up", null);
        const msg = C.got === 0 ? 'No words this time' : 'You got ' + C.got + (C.got === 1 ? ' word' : ' words') + ' together!';
        root.appendChild(h('div', { class: 'card game-over' }, h('h2', null, msg),
          C.words.length ? h('p', null, C.words.join(' · ')) : null,
          C.words.length ? h('p', { class: 'gx-talk' }, '💬 Pick one word each. How did the other person show it?') : null,
          h('p', { class: 'muted' }, C.got === 0 ? 'Try Easy words and keep each one simple.' : 'Play again and try to beat ' + C.got + '.'),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => coop(players.slice(1).concat(players[0])) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players'))));
        TD.gameOver({ title: msg, sub: C.skipped ? C.skipped + ' skipped' : 'No skips', color: '#2a9d8f' });
      }
    }

    // Resume a game in progress, if there is one.
    const saved = TD.store.get(SAVE, null);
    if (saved && saved.players && (saved.mode === 'versus' || saved.mode === 'coop')) {
      TD.clear(root);
      const what = saved.mode === 'versus'
        ? 'Turn ' + Math.min(saved.turn + 1, saved.total) + ' of ' + saved.total + '. ' + saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(' · ')
        : saved.players.map((p) => p.name).join(' and ') + ' together: ' + saved.got + (saved.got === 1 ? ' word' : ' words') + ', ' + Math.floor(saved.left / 60) + ':' + String(saved.left % 60).padStart(2, '0') + ' left on the clock.';
      root.appendChild(h('div', { class: 'setup card center' },
        h('h2', null, 'Continue your game?'),
        h('p', null, what),
        h('button', { class: 'btn primary big', onclick: () => (saved.mode === 'versus' ? versus(saved.players, saved) : coop(saved.players, saved)) }, 'Continue'),
        h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game')));
    } else {
      setup();
    }
    return stopAll;
  }
})();
