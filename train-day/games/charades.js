// games/charades.js — Seated Charades: act out a secret word using only face, hands and arms, sitting down.
// The iPad holds the secret word, keeps time and score. 2 players play together against the clock.
(function () {
  'use strict';
  const andList = (a) => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  // [category, emoji, colour, { e: easy, m: medium, h: hard }]
  const CATS = [
    ['Animal', '🐾', '#2a9d8f', {
      e: ['cat', 'dog', 'fish', 'bird', 'snake', 'monkey', 'elephant', 'rabbit', 'lion', 'crab', 'chicken', 'owl', 'bear', 'tiger', 'kangaroo', 'shark', 'dinosaur', 'gorilla', 'goat', 'sheep', 'camel', 'zebra', 'whale', 'seal', 'eagle', 'worm'],
      m: ['giraffe', 'crocodile', 'penguin', 'butterfly', 'octopus', 'hamster', 'turtle', 'koala', 'bee', 'spider', 'mouse', 'horse', 'cow', 'frog', 'duck', 'pig', 'flamingo', 'tortoise', 'seahorse', 'lobster', 'ostrich', 'dolphin', 'panda', 'fox'],
      h: ['peacock', 'jellyfish', 'sloth', 'woodpecker', 'chameleon', 'squirrel', 'bat', 'hedgehog', 'parrot', 'snail', 'scorpion', 'porcupine', 'hummingbird', 'meerkat', 'pufferfish', 'swan', 'vulture', 'owl turning its head'] }],
    ['Feeling', '🙂', '#e4572e', {
      e: ['happy', 'sad', 'angry', 'scared', 'sleepy', 'surprised', 'tired', 'hot', 'thirsty', 'giggly', 'shocked', 'dizzy', 'brave', 'poorly', 'loving', 'full up'],
      m: ['bored', 'proud', 'shy', 'excited', 'confused', 'grumpy', 'worried', 'silly', 'disgusted', 'nervous', 'cold', 'hungry', 'lonely', 'stubborn', 'dreamy', 'sulky', 'determined'],
      h: ['jealous', 'embarrassed', 'homesick', 'disappointed', 'curious', 'calm', 'guilty', 'relieved', 'impatient', 'thankful', 'suspicious', 'amazed', 'overwhelmed', 'sorry', 'hopeful', 'frustrated', 'satisfied', 'confident'] }],
    ['Job', '🧑‍🔧', '#2a6f97', {
      e: ['doctor', 'chef', 'teacher', 'painter', 'singer', 'drummer', 'baker', 'nurse', 'bus driver', 'gardener', 'vet', 'clown', 'guitarist', 'cleaner', 'postal worker', 'ice cream seller', 'sailor', 'boxer'],
      m: ['firefighter', 'pilot', 'hairdresser', 'photographer', 'dentist', 'magician', 'farmer', 'astronaut', 'waiter', 'builder', 'train driver', 'police officer directing traffic', 'lifeguard', 'juggler', 'mechanic', 'plumber', 'carpenter', 'taxi driver', 'shopkeeper', 'tour guide'],
      h: ['orchestra conductor', 'scientist', 'librarian', 'tailor', 'news reader', 'sculptor', 'judge', 'surgeon', 'dog groomer', 'window cleaner', 'puppeteer', 'referee', 'beekeeper', 'archaeologist', 'potter', 'radio presenter', 'weather presenter', 'spice seller'] }],
    ['Action', '👐', '#7b5ea7', {
      e: ['brushing teeth', 'eating', 'drinking', 'sleeping', 'waving', 'blowing your nose', 'yawning', 'sneezing', 'reading', 'writing', 'combing hair', 'washing hands', 'clapping', 'crying', 'laughing', 'thinking', 'whispering', 'listening', 'hugging', 'scratching your head', 'biting an apple', 'cutting with scissors', 'putting on a scarf', 'counting on your fingers', 'shaking hands', 'pointing', 'stretching', 'saluting', 'thumbs up', 'blowing a kiss', 'drinking through a straw', 'sniffing a flower', 'covering your ears', 'opening a present', 'stirring a pot', 'drawing a picture', 'zipping up a coat', 'turning a key'],
      m: ['rowing a boat', 'blowing up a balloon', 'typing', 'texting', 'peeling a banana', 'taking a photo', 'blowing out candles', 'wrapping a present',
        'tying shoelaces', 'putting on a hat', 'knocking on a door', 'opening a jar', 'stroking a dog', 'threading a needle', 'flipping a pancake',
        'putting on glasses', 'shuffling cards', 'painting nails', 'making a phone call', 'licking an ice cream', 'steering a car', 'rocking a baby', 'playing the piano', 'sharpening a pencil', 'washing your face', 'counting money', 'feeding a baby', 'making a sandwich', 'pouring a cup of tea', 'putting on gloves', 'looking through binoculars', 'cleaning your glasses', 'tying a tie'],
      h: ['knitting', 'juggling', 'building a sandcastle', 'folding a paper plane', 'popping bubble wrap', 'untangling a knot', 'catching a fly',
        'trying to stay awake', 'hiccupping', 'telling a secret', 'carrying a full cup of hot tea', 'sewing on a button', 'taking a selfie',
        'testing if the bath is too hot', 'holding an umbrella in strong wind', 'pushing a door that says pull', 'eating something too spicy', 'reading someone’s mind', 'losing your keys', 'feeling for a light switch in the dark', 'washing an elephant', 'peeling off a sticker', 'putting on a tight glove', 'catching a soap bubble', 'swatting a mosquito', 'blowing on hot soup', 'doing a jigsaw', 'trying to remember something', 'counting stars', 'winding up a clock', 'tasting something new and not liking it', 'writing with the wrong hand', 'checking if it is raining'] }],
    ['Sport', '🏅', '#d07a12', {
      e: ['swimming', 'darts', 'tennis', 'rowing', 'fishing', 'boxing', 'bowling', 'karate', 'skipping', 'throwing a ball', 'catching a ball', 'yoga', 'diving', 'hula hoop'],
      m: ['basketball', 'badminton', 'cricket batting', 'motor racing', 'table tennis', 'archery', 'weightlifting', 'golf', 'skiing', 'cycling',
        'kayaking', 'sailing', 'baseball', 'rock climbing', 'volleyball', 'javelin', 'shot put', 'rugby', 'hockey', 'squash', 'bowling a cricket ball'],
      h: ['chess', 'surfing', 'fencing', 'ice hockey', 'tug of war', 'goalkeeping', 'snooker', 'horse riding', 'water polo', 'bobsleigh', 'synchronised swimming', 'sumo wrestling', 'pole vault', 'curling', 'arm wrestling', 'discus', 'high diving', 'gymnastics'] }],
    ['Object', '🧰', '#3f8f4f', {
      e: ['umbrella', 'scissors', 'telephone', 'camera', 'toothbrush', 'spoon', 'hammer', 'guitar', 'book', 'cup', 'pen', 'hat', 'clock', 'bell', 'ball', 'knife and fork', 'door', 'tap', 'bag'],
      m: ['hairdryer', 'binoculars', 'mirror', 'sunglasses', 'watch', 'kite', 'balloon', 'piano', 'violin', 'drum', 'trumpet', 'paintbrush', 'key',
        'torch', 'remote control', 'newspaper', 'stapler', 'calculator', 'kettle', 'hosepipe', 'whistle', 'headphones'],
      h: ['telescope', 'microscope', 'magnifying glass', 'typewriter', 'steering wheel', 'hand fan', 'rubber stamp', 'sewing machine', 'map on a windy day', 'vacuum cleaner', 'abacus', 'kaleidoscope', 'hourglass', 'periscope', 'accordion', 'harp', 'fishing rod', 'pepper grinder'] }],
    ['Food', '🍦', '#c2477a', {
      e: ['ice cream cone', 'banana', 'spaghetti', 'soup', 'apple', 'popcorn', 'cake', 'carrot', 'grapes', 'biscuit', 'chocolate bar', 'toast', 'orange juice', 'burger', 'chips', 'cheese'],
      m: ['corn on the cob', 'lemon', 'very hot chilli', 'hot chocolate', 'sandwich', 'slice of pizza', 'noodles with chopsticks', 'lollipop', 'cereal',
        'cracking an egg', 'candy floss', 'slice of watermelon', 'coconut', 'mango', 'boiled egg', 'chewing gum', 'soup that is too hot', 'milkshake', 'cupcake'],
      h: ['sticky toffee', 'a burger too big for your mouth', 'jelly', 'cutting a birthday cake', 'peeling an orange', 'pomegranate', 'a very sour sweet', 'crab legs', 'spaghetti that slides off the fork', 'a melting ice lolly', 'a nut that will not crack', 'a crunchy apple', 'a fizzy drink', 'popcorn popping', 'a very hot curry', 'mint tea that is too hot'] }],
    ['Character', '🎭', '#8a5a00', {
      e: ['king', 'queen', 'robot', 'ghost', 'monster', 'superhero', 'pirate', 'wizard', 'baby', 'mermaid'],
      m: ['giant', 'fairy', 'knight', 'cowboy', 'ninja', 'scarecrow', 'snowman'],
      h: ['a statue', 'a puppet on strings', 'a robot running out of battery', 'a magician whose trick goes wrong', 'a sleepy dragon', 'a shy monster', 'a queen waving from a carriage', 'a mirror copying you', 'a grumpy giant', 'a ghost who is scared of people'] }],
    ['Saying', '💬', '#2a9d8f', {
      e: [], m: [],
      h: ['butterflies in your tummy', 'all ears', 'head in the clouds', 'over the moon', 'raining cats and dogs', 'piece of cake', 'zip your lips', 'time flies', 'break the ice'] }],
  ];
  // The Morocco trip set is a fourth word list with its own categories, for any player to choose.
  const MOROCCO = [
    ['In Morocco', '🕌', '#b8322a', ['riding a camel', 'pouring mint tea from high up', 'drinking hot mint tea', 'eating couscous with a spoon', 'bargaining at a market stall', 'playing a drum', 'weaving a carpet', 'shaking a tambourine', 'a cheeky monkey', 'a stork in its nest', 'a camel chewing', 'a donkey carrying bags', 'a goat climbing a tree', 'a fennec fox listening', 'a lizard in the sun', 'climbing a sand dune', 'wind blowing sand in your face', 'wrapping a scarf round your head', 'a very hot day', 'a cold night in the desert', 'looking at the stars', 'taking a photo of a beautiful door', 'getting lost in narrow streets', 'baking round bread', 'squeezing oranges for juice', 'eating sticky dates', 'smelling spices', 'sneezing from pepper', 'dipping bread in soup', 'cooking in a tagine', 'lighting a lantern', 'a carpet seller unrolling a carpet', 'a potter shaping a pot', 'painting henna on a hand', 'saying hello with a hand on your heart', 'carrying a basket of fruit']],
    ['Travel', '🧳', '#1f4e5f', ['buying a ticket', 'showing your passport', 'packing a suitcase', 'pulling a heavy suitcase', 'waving from a train window', 'sleeping on a train', 'eating a snack on a train', 'looking out of the window', 'the train going into a dark tunnel', 'ticket inspector', 'train driver', 'taxi driver', 'reading a map', 'putting on sun cream', 'taking a selfie at a famous place', 'sending a postcard', 'a bumpy bus ride', 'a seasick ferry ride', 'carrying a backpack', 'missing the train', 'checking the time again and again', 'a plane taking off', 'unpacking at the hotel', 'jet lag']],
  ];
  const LV = { easy: 'e', medium: 'm', hard: 'h' };
  function flatten(level) {
    const out = [];
    if (level === 'morocco') { MOROCCO.forEach(([cat, emoji, color, list]) => list.forEach((w) => out.push({ w, cat, emoji, color }))); return out; }
    CATS.forEach(([cat, emoji, color, lists]) => lists[LV[level]].forEach((w) => out.push({ w, cat, emoji, color })));
    return out;
  }

  const DIAGRAM = `<svg class="rd-charades" style="display:block;width:100%;max-width:380px;height:auto;margin:10px auto;background:#fffdf8;border:2px solid #e4dccd;border-radius:14px" viewBox="0 0 360 190" role="img" aria-label="Example: Shakti sits and pretends to row a boat while Amma guesses">
    <defs><filter id="rdch-sh" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-opacity=".2"/></filter></defs>
    <g filter="url(#rdch-sh)"><rect x="14" y="20" width="96" height="130" rx="12" fill="#fff" stroke="#23303a" stroke-width="2"/>
    <path d="M14 32 a12 12 0 0 1 12 -12 h72 a12 12 0 0 1 12 12 v10 h-96 z" fill="#7b5ea7"/></g>
    <text x="62" y="36" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">👐 ACTION</text>
    <text x="62" y="88" text-anchor="middle" font-size="17" font-weight="800" fill="#23303a">rowing</text>
    <text x="62" y="110" text-anchor="middle" font-size="17" font-weight="800" fill="#23303a">a boat</text>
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
      <h3>Goal</h3>
      <p class="goal">Act out a secret word. The others guess it before time runs out.</p>
      <h3>What you need</h3>
      <p>Just the iPad and your seats. Each player picks Easy, Medium or Hard words. 3 players score points. 2 players work together for 5 minutes.</p>
      <h3>On your turn</h3>
      <ol>
        <li>Pass the iPad to the <b>actor</b>. Everyone else looks away.</li>
        <li>The actor reads the word and taps <b>Start the clock</b>.</li>
        <li>Act with your face, hands and arms. Stay in your seat.</li>
        <li>No talking and no sounds. Nodding and pointing are fine.</li>
        <li>Everyone else guesses in a quiet voice. Someone got it? Tap <b>Guessed by</b> and their name.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">A right guess gives 1 point to the guesser and 1 to the actor. Most points wins. With 2 players, beat your last total.</p>
      ${DIAGRAM}
      <p class="small">Shakti acts "rowing a boat". She pulls two pretend oars back, again and again. Amma says "Rowing a boat!" They both get 1 point.</p>
      <hr style="border:0;border-top:2px solid #e4dccd;margin:20px 0">
      <h3>Tips</h3>
      <ul>
        <li>Agree on signs first. Paws for an animal. Point at your face for a feeling.</li>
        <li>Your face is your best tool. Show a chilli that is too hot.</li>
        <li>Go slow. Small is fine: everyone is close to you.</li>
        <li>For a big thing, show one part. A giraffe: the long neck.</li>
        <li>Keep your hands in your own space. No clapping or tapping.</li>
        <li>Stuck? Tap <b>Skip</b> for a new word. The clock keeps going.</li>
        <li>Tapped the wrong name? Tap <b>Wrong name?</b> before Next turn. With 2 players, tapped <b>got it</b> too soon? Tap <b>Not yet</b> on the next screen.</li>
        <li>Tap 🧢 for a thinking question to ask out loud.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <p>Grown-ups act Hard words. The child picks her own level before each turn. Everyone can see the levels.</p>
      <p><b>🐪 Morocco trip</b> words are things from this journey: riding a camel, pouring mint tea, showing your passport. Anyone can choose them.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Act with one hand only, or with your face only.</li>
        <li>Write your own words on paper and mix them in.</li>
      </ul>
      <h3>Fun fact</h3>
      <p>Charades began in France about 250 years ago as a word riddle. Acting it out came later, as a party game in Britain.</p>`,
    _cats: CATS,

    mount(root) {
      return guessEngine(root, {
        id: 'charades', verb: 'act', role: 'actor', back: '🎭', words: flatten,
        ruleLine: () => 'Stay seated. Face, hands and arms only. No talking, no sounds.',
        after: 'Now everyone acts it once more, all together. Stay seated, no sounds.', doneText: 'Stop acting',
      });
    },
  });

  // ---------- engine ----------
  function guessEngine(root, cfg) {
    const { h } = TD;
    const ID = cfg.id;
    // Round 5 motion (td-fx). Each helper shows its end state at once with reduced motion or without td-fx.
    const fxOn = () => !!(TD.fx && !TD.fx.still());
    const sfx = (n) => { if (TD.sound) TD.sound(n); };
    // A pause, instant with reduced motion.
    const pause = (ms) => (TD.fx && !TD.fx.still() && window.gsap ? new Promise((res) => window.gsap.to({}, { duration: ms / 1000, onComplete: res })) : Promise.resolve());
    // Roll the scorebar numbers that changed, with a small pop on each changed cell.
    const rollScores = (sb, before, after) => Promise.all(after.map((v, i) => {
      const c = sb && sb.querySelectorAll('.pscore')[i], b = c && c.querySelector('b');
      if (!b || before[i] === v) return null;
      if (!TD.fx) { b.textContent = String(v); return null; }
      return Promise.all([TD.fx.count(b, before[i], v), TD.fx.pop(c, { scale: 1.08 })]);
    }));
    // Turn a card over in place: el turns edge-on, next takes its place and turns face-on (about 0.4 s).
    function flipCard(el, next) {
      const g = window.gsap;
      if (!el || !el.parentNode) return Promise.resolve(next);
      next.style.animation = 'none';
      if (!g || !fxOn()) { el.replaceWith(next); return Promise.resolve(next); }
      el.style.animation = 'none';
      sfx('page');
      return new Promise((res) => {
        g.to(el, { rotationY: 90, duration: 0.18, ease: 'power1.in', transformPerspective: 900, onComplete: () => {
          if (!el.parentNode) return res(next);
          el.replaceWith(next);
          g.fromTo(next, { rotationY: -90, transformPerspective: 900 }, { rotationY: 0, duration: 0.22, ease: 'power2.out', clearProps: 'transform', onComplete: () => res(next) });
        } });
      });
    }
    // The card from the screen before (old, now off the page) turns over into el, which is already in its place.
    const flipFrom = (old, el) => { if (!old || !el || !el.parentNode || !fxOn()) return Promise.resolve(el); el.replaceWith(old); return flipCard(old, el); };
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
        stop() { drop(); more = null; want = false; const s = document.querySelector('.td-guide-skip'); if (s) s.click(); },
      };
    })(ID);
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
${g} .gx-card .word { font-size:2.8rem; font-weight:800; line-height:1.1; overflow-wrap:anywhere; }
${g} .gx-card .band .be { font-size:1.15rem; margin-right:8px; letter-spacing:0; }
${g} .gx-card .lock { margin-top:12px; font-size:.9rem; font-weight:800; color:var(--muted); }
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
${g} .gx-gain { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:0; }
${g} .gx-plus { display:inline-block; background:var(--pc); color:#fff; font-weight:800; border-radius:999px; padding:4px 12px; }
${g} .gx-talk { font-weight:700; background:#eef6f8; border:2px solid #b9d7df; border-radius:14px; padding:8px 12px; text-align:left; }
@keyframes gx-flip { from { transform: perspective(800px) rotateY(85deg); opacity:.3; } to { transform:none; opacity:1; } }
@keyframes gx-deal { from { transform: translateY(-30px) rotate(-4deg); opacity:0; } to { transform:none; opacity:1; } }
${g} .gx-who .btn { background:color-mix(in srgb, var(--pc) 10%, white); border-color:var(--pc); box-shadow:0 3px 0 var(--pc); color:var(--ink); }
${g} .timer .btn.ghost { display:none; } /* no Reset mid-turn: it would hand out extra time */
/* Round 6: a paused clock shows on the card, so the whole table can see it */
${g} .gx-back.gx-paused::after { content:'⏸ Paused'; position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
  background:rgba(15,30,38,.78); color:#fff; font-size:2.4rem; font-weight:800; border-radius:19px; }
${g} .gx-fix { display:grid; gap:8px; }
${g} .gx-fix .row { gap:8px; flex-wrap:wrap; justify-content:center; }
${g} .gx-fix .btn { min-height:52px; }
${g} .gx-fixname { background:color-mix(in srgb, var(--pc) 12%, white); border-color:var(--pc); box-shadow:0 3px 0 var(--pc); color:var(--ink); }
${g} .gx-after { font-weight:800; margin:0; }
${g} .gx-beat { font-weight:800; color:var(--rail); margin-top:4px; }
${g} .gx-log { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; list-style:none; padding:0; margin:6px 0 0; }
${g} .gx-log li { border:2px solid var(--line); border-radius:999px; padding:4px 10px; font-weight:700; font-size:.95rem; background:var(--paper); }
${g} .gx-log li b { color:var(--pc); }
${g} .gx-log li.miss { color:var(--muted); border-style:dashed; }
${g} .gx-lastword { font-size:1.15rem; }
.pass-cover .btn.gx-undo { background:transparent; color:#fff; border-color:rgba(255,255,255,.75); box-shadow:none; font-size:1rem; min-height:48px; }
/* iPad portrait: one full-width column (card, then clock, then the buttons near the bottom edge) */
@media (min-width: 600px) and (orientation: portrait) {
  ${g} .gx-layout { grid-template-columns: 1fr; }
  ${g} .gx-card { min-height:300px; }
  ${g} .gx-back { min-height:260px; }
  ${g} .gx-card .word { font-size:4.5rem; }
  ${g} .gx-play .timer-digits { font-size:5rem; }
}
/* iPad landscape: the card on the left, a big clock top-right above the buttons */
@media (min-width: 1000px) and (orientation: landscape) {
  ${g} .gx-play { grid-template-columns: 1fr 1fr; grid-template-rows: auto 1fr; }
  ${g} .gx-play > .gx-timer { display:contents; }
  ${g} .gx-play > .gx-timer > .gx-card { grid-column:1; grid-row:1 / span 2; align-self:stretch; max-height:520px; }
  ${g} .gx-play > .gx-timer > .timer { grid-column:2; grid-row:1; }
  ${g} .gx-play > :not(.gx-timer) { grid-column:2; grid-row:2; }
  ${g} .gx-play .timer-digits { font-size:6rem; }
}
@media (prefers-reduced-motion: reduce) { ${g} * { animation:none !important; transition:none !important; } }
@media (max-width: 520px) { ${g} .gx-card { min-height:190px; padding-top:48px; } ${g} .gx-back { min-height:140px; padding-top:14px; } ${g} .gx-ring { width:72px; height:72px; font-size:2rem; margin-bottom:6px; } ${g} .gx-card .word { font-size:2.2rem; } ${g} .gx-card .art { width:64px; height:64px; font-size:2.1rem; }
  ${g} .gx-ruleline { display:none; } }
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
    const LVN = { easy: 'Easy', medium: 'Medium', hard: 'Hard', morocco: 'Morocco trip' };

    const extra = h('div', { class: 'stack' });
    const seg = (opts, cur, set, after) => h('div', { class: 'seg' }, opts.map(([v, label]) =>
      h('button', { class: 'seg-btn' + (cur === v ? ' on' : ''), onclick: () => { set(v); (after || drawExtra)(); } }, label)));
    const lvSeg = (cur, set, after) => seg([['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['morocco', '🐪 Morocco']], cur, set, after);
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
      root.appendChild(tour.button());
    }

    const decks = {};
    const deckFor = (lv) => decks[lv] || (decks[lv] = TD.deck(ID + '-' + lv, cfg.words(lv)));
    const ruleLine = () => cfg.ruleLine();

    // A pass cover like TD.passTo, with its own title and button, and an optional small second button
    // (resolves false when that one is tapped).
    function cover(p, title, line, label, link) {
      return new Promise((resolve) => {
        const go = h('button', { class: 'btn big' }, label);
        const back = link ? h('button', { class: 'btn gx-undo' }, link) : null;
        const c = h('div', { class: 'pass-cover', style: '--pc:' + p.color },
          h('div', { class: 'pass-in' }, h('div', { class: 'pass-emoji' }, '🙈'), h('h2', null, title), h('p', null, line), go, back));
        go.onclick = () => { c.remove(); resolve(true); };
        if (back) back.onclick = () => { c.remove(); resolve(false); };
        document.body.appendChild(c);
      });
    }
    // The turn banner remembers its player and text, so a pause can borrow it and give it back.
    const banner = (p, text) => { const b = TD.turnBanner(); b.set(p, text); b._p = p; b._say = text; return b; };
    // When the clock is paused, the card and the banner say so, for everyone at the table.
    const showPause = () => {
      const on = !!(timer && !timer.running() && !timer.classList.contains('over'));
      const card = root.querySelector('.gx-timer .gx-card.gx-back');
      if (card) card.classList.toggle('gx-paused', on);
      const b = root.querySelector('.turn');
      if (b && b._say !== undefined && root.querySelector('.gx-timer .timer')) b.set(b._p, on ? 'Paused: tap Resume' : b._say);
    };
    // Every turn clock. doneText, mirror and controls are asked of TD.timer (round 6 cross-app C1–C3); until
    // TD.timer reads them, the Reset button is hidden by this game's CSS and the clock ends as before.
    const makeClock = (o) => {
      const t = TD.timer(Object.assign({ doneText: cfg.doneText, mirror: true, controls: 'pause', onPause: showPause, onResume: showPause }, o));
      t.addEventListener('click', () => setTimeout(showPause, 0));
      return t;
    };

    // The category's emoji sits in the band, not next to the word: a 🍎 beside "watermelon" would mislead.
    function faceCard(item, who) {
      return h('div', { class: 'gx-card' },
        h('div', { class: 'band', style: 'background-color:' + item.color }, h('span', { class: 'be' }, item.emoji), item.cat),
        h('div', { class: 'word' }, item.w),
        h('div', { class: 'rule' }, ruleLine()),
        who ? h('div', { class: 'lock' }, '🔒 Only ' + who.name + ' looks') : null);
    }
    function backCard(item, sub) {
      const el = h('button', { class: 'gx-card gx-back', 'aria-label': 'Secret word. Tap to peek.' },
        h('div', { class: 'gx-ring' }, cfg.back),
        h('div', { class: 'hint' }, sub || 'Secret word'),
        h('div', { class: 'small', style: 'opacity:.85;margin-top:4px' }, 'Only the ' + cfg.role + ': tap to peek'));
      el.onclick = () => {
        if (el.dataset.turning) return;
        el.dataset.turning = '1';
        const f = faceCard(item);
        flipCard(el, f);
        if (peekT) clearTimeout(peekT);
        peekT = setTimeout(() => { peekT = null; if (f.isConnected) flipCard(f, backCard(item, sub)); }, 2500);
      };
      return el;
    }

    // ===== 3 players: take turns, score points =====
    // Saved between turns (SAVE key): { mode:'versus', players, secs, scores, turn, total }.
    // A turn cut off by a reload starts again with a new word.
    function versus(players, saved) {
      stopAll();
      const vsecs = saved ? saved.secs : secs;
      // log: one entry per word, { w, d: drawer index, g: guesser index or -1, s: 1 if skipped }. Older saves have none.
      const G = saved ? { scores: saved.scores, turn: saved.turn, total: saved.total, log: saved.log || [] }
        : { scores: players.map(() => 0), turn: 0, total: players.length * turnsEach, log: [] };
      const save = () => TD.store.set(SAVE, { mode: 'versus', players, secs: vsecs, scores: G.scores, turn: G.turn, total: G.total, log: G.log });
      intro();

      function head(active, text, p) {
        TD.clear(root);
        const sb = TD.scorebar(players); sb.update(G.scores, active); root.appendChild(sb);
        root.appendChild(banner(p, text));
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
            h('p', null, 'Pass the iPad to ' + d.name + '. Everyone else, look away.'),
            h('button', { class: 'btn primary big wide', onclick: () => { const t = token; TD.passTo(d, 'Only you look. Everyone else, look away.').then(() => { if (t === token) ready(di, deckFor(lvOf(d)).next(), true); }); } }, 'Pass to ' + d.name))));
        tour.start([
          { target: () => root.querySelector('.scorebar'), text: 'A right guess scores 1 point for the guesser and 1 for the ' + cfg.role + '.', next: true },
          { target: () => root.querySelector('.gx-layout .btn.primary'), text: 'Everyone else looks away. Tap here and give the iPad to ' + d.name + '.', wait: 0 },
        ], 'gx-ready');
      }

      // pre: the clock has not started yet
      function ready(di, item, pre) {
        const d = players[di];
        head(di, d.name + ': ' + cfg.verb + ' this', d);
        const side = h('div', { class: 'card stack center' });
        if (pre) {
          side.appendChild(h('p', null, 'Read the word. Then tap Start the clock. The word hides, and you can tap the card to peek.'));
          side.appendChild(h('button', { class: 'btn primary big wide', onclick: () => playing(di, item) }, '⏱ Start the clock'));
          side.appendChild(h('button', { class: 'btn ghost', onclick: () => ready(di, deckFor(lvOf(d)).next(), true) }, 'Different word'));
        } else {
          side.appendChild(h('p', null, 'Here is your new word. The clock is still running.'));
          side.appendChild(h('button', { class: 'btn primary big wide', onclick: () => playing(di, item) }, 'Hide it and go'));
        }
        root.appendChild(h('div', { class: 'gx-layout' }, faceCard(item, d), side));
        tour.part('gx-ready', [
          { target: () => root.querySelector('.gx-card'), text: 'This is your secret word. Read it, but do not say it.', next: true },
          { target: () => side.querySelector('.btn.primary'), text: 'Tap here. The word hides and the clock starts. Then ' + cfg.verb + ' it.', wait: 0 },
        ], 'gx-play');
      }

      function playing(di, item) {
        const d = players[di];
        const old = root.querySelector('.gx-card:not(.gx-back)');
        if (!timer) {
          const t = token;
          timer = makeClock({ seconds: vsecs, label: d.name + ' is ' + (cfg.verb === 'draw' ? 'drawing' : 'acting'), onDone: () => { if (t === token) timeUp(di, item); } });
          timer.start();
        }
        head(di, d.name + ' ' + cfg.verb + 's. Everyone else, guess.', d);
        const who = h('div', { class: 'gx-who' }, players.map((p, i) => i === di ? null :
          h('button', { class: 'btn', style: '--pc:' + p.color, onclick: () => guessed(di, i, item) }, '✅ Guessed by ' + p.name)));
        const back = backCard(item);
        root.appendChild(h('div', { class: 'gx-layout gx-play' },
          h('div', { class: 'stack gx-timer' }, back, timer),
          h('div', { class: 'stack' }, who,
            h('button', { class: 'btn ghost wide', onclick: () => {
              const t = token;
              G.log.push({ w: item.w, d: di, g: -1, s: 1 }); save();
              // The drawer already holds the iPad: the cover only hides the new word from the others.
              cover(d, 'New word for ' + d.name, 'Everyone else, look away.', 'Show me').then(() => { if (t === token) ready(di, deckFor(lvOf(d)).next(), false); });
            } }, '⏭ Skip (new word)'),
            h('p', { class: 'small muted center gx-ruleline' }, ruleLine()))));
        flipFrom(old, back);
        showPause();
        tour.part('gx-play', [
          { target: () => root.querySelector('.gx-who'), text: 'Everyone else guesses out loud. When someone gets it, tap their name. Your go.', next: true },
        ]);
      }

      function guessed(di, gi, item) {
        const before = G.scores.slice();
        stopAll();
        G.scores[gi]++; G.scores[di]++;
        sfx('chime');
        G.turn++;
        G.log.push({ w: item.w, d: di, g: gi });
        save();
        result(di, item, gi, true, before);
      }
      function timeUp(di, item) {
        document.querySelectorAll('.pass-cover').forEach((n) => n.remove());
        stopAll();
        G.turn++;
        G.log.push({ w: item.w, d: di, g: -1 });
        save();
        sfx('nope');
        result(di, item, -1, false, G.scores.slice());
      }
      // The side panel of a result: who scored, a question for the table, and (after a "Guessed by" tap) a way
      // to correct the name until Next turn is tapped. gi is the guesser's index, or -1 for no guess.
      function resultSide(di, item, gi, tapped) {
        const d = players[di];
        const title = gi >= 0 ? players[gi].name + ' guessed it.' : tapped ? 'Nobody guessed it.' : "Time's up.";
        const sub = gi >= 0 ? h('p', { class: 'gx-gain' }, [players[gi], d].map((p) => h('span', { class: 'gx-plus', style: '--pc:' + p.color }, '+1 ' + p.name)))
          : h('p', null, 'No points this turn.');
        const talk = gi >= 0 ? players[gi].name + ', what gave it away? ' + d.name + ', what did you ' + cfg.verb + ' first?'
          : 'Everyone: how else could ' + d.name + ' have shown "' + item.w + '"? Try one idea each.';
        const fix = h('div', { class: 'gx-fix' });
        const drawFix = (open) => {
          TD.clear(fix);
          if (!tapped) return;
          if (!open) { fix.appendChild(h('button', { class: 'btn ghost', onclick: () => drawFix(true) }, gi >= 0 ? 'Wrong name?' : 'Someone did guess it?')); return; }
          const opts = players.map((p, i) => (i === di || i === gi ? null
            : h('button', { class: 'btn gx-fixname', style: '--pc:' + p.color, onclick: () => fixGuess(di, item, gi, i) }, p.name + ' guessed it')));
          fix.appendChild(h('p', { class: 'small' }, 'Who really guessed it?'));
          fix.appendChild(h('div', { class: 'row' }, opts,
            gi >= 0 ? h('button', { class: 'btn ghost', onclick: () => fixGuess(di, item, gi, -1) }, 'Nobody') : null,
            h('button', { class: 'btn ghost', onclick: () => drawFix(false) }, 'Cancel')));
        };
        drawFix(false);
        const side = h('div', { class: 'card stack center' },
          h('div', { class: 'gx-msg' }, title), sub,
          gi >= 0 && cfg.after ? h('p', { class: 'gx-after' }, cfg.after) : null,
          h('p', { class: 'gx-talk' }, '💬 ' + talk),
          h('button', { class: 'btn primary big wide', onclick: () => { if (TD.fx) TD.fx.skip(); intro(); } }, G.turn >= G.total ? 'See results' : 'Next turn ›'),
          fix);
        return { side, sub, title, color: gi >= 0 ? players[gi] : null };
      }
      // A slip on "Guessed by": move the point to the right person (or take both points back), save, show it.
      function fixGuess(di, item, gi, ni) {
        const before = G.scores.slice();
        if (gi >= 0) G.scores[gi]--; else G.scores[di]++;
        if (ni >= 0) G.scores[ni]++; else G.scores[di]--;
        const last = G.log[G.log.length - 1];
        if (last && last.w === item.w && last.d === di) last.g = ni;
        save();
        const R = resultSide(di, item, ni, true);
        const lay = root.querySelector('.gx-layout'), bn = root.querySelector('.turn'), sb = root.querySelector('.scorebar');
        if (bn) bn.set(R.color, R.title);
        if (lay && lay.children[1]) lay.children[1].replaceWith(R.side);
        if (sb) { sb.update(before, -1); rollScores(sb, before, G.scores); }
        sfx(ni >= 0 ? 'chime' : 'tap');
        if (TD.fx) R.sub.querySelectorAll('.gx-plus').forEach((x) => TD.fx.pop(x, { scale: 1.2 }));
      }
      // The result shows on the same screen: the card turns over to show the word, the points roll up on the
      // scorebar and the buttons make way for the result. No extra screen.
      function result(di, item, gi, tapped, before) {
        const sb = root.querySelector('.scorebar'), bn = root.querySelector('.turn'), lay = root.querySelector('.gx-layout');
        const R = resultSide(di, item, gi, tapped);
        if (!sb || !bn || !lay || lay.children.length < 2) {
          head(-1, R.title, R.color);
          root.appendChild(h('div', { class: 'gx-layout' }, faceCard(item), R.side));
          return;
        }
        bn.set(R.color, R.title); bn._say = undefined;
        sb.update(before, -1);
        lay.querySelectorAll('.timer').forEach((t) => t.remove());
        const card = lay.querySelector('.gx-card');
        if (card && card.classList.contains('gx-back')) { card.classList.remove('gx-paused'); flipCard(card, faceCard(item)); }
        else if (card && TD.fx) TD.fx.pop(card, { scale: 1.04 });
        lay.children[1].replaceWith(R.side);
        if (TD.fx) TD.fx.land(R.side);
        rollScores(sb, before, G.scores);
        if (TD.fx) R.sub.querySelectorAll('.gx-plus').forEach((x) => TD.fx.pop(x, { scale: 1.2 }));
      }
      // Every word of the game, so each person can hold up (or act again) the one they liked best.
      function logList() {
        if (!G.log.length) return null;
        return h('ul', { class: 'gx-log', 'aria-label': 'Every word this game' }, G.log.map((x) => {
          const d = players[x.d] || {}, g = players[x.g];
          return h('li', { class: g ? '' : 'miss', style: '--pc:' + (d.color || '#888') }, x.w + ' · ', h('b', null, d.name || ''),
            g ? [' → ', h('b', { style: 'color:' + g.color }, g.name)] : x.s ? ' · skipped' : " · time's up");
        }));
      }
      function over() {
        stopAll();
        TD.store.del(SAVE);
        const best = Math.max(...G.scores);
        const win = players.filter((_, i) => G.scores[i] === best);
        const msg = best === 0 ? 'No words guessed this time' : win.length > 1 ? 'A tie: ' + andList(win.map((p) => p.name)) : win[0].name + ' wins!';
        head(-1, 'Game over', best > 0 && win.length === 1 ? win[0] : null);
        const list = logList();
        root.appendChild(h('div', { class: 'card game-over' }, h('h2', null, msg),
          h('p', { class: 'muted' }, best === 0 ? 'Try Easy words, or the longer turn time.' : 'Every point needed a good ' + (cfg.verb === 'draw' ? 'drawer' : 'actor') + ' and a good guesser.'),
          list ? h('p', { class: 'small', style: 'margin:0' }, cfg.verb === 'draw' ? 'Every word this game. Find each drawing on the paper:' : 'Every word this game. Which one was acted best?') : null,
          list,
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => versus(players.slice(1).concat(players[0])) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players'))));
        // The winner's score lights up on the scorebar first; the end card follows.
        const cells = root.querySelectorAll('.scorebar .pscore');
        const lit = best > 0 ? players.map((p, i) => (G.scores[i] === best ? cells[i] : null)).filter(Boolean) : [];
        if (lit.length && TD.fx) { TD.fx.glowLine(lit, win.length === 1 ? win[0].color : null, { sound: 'win-soft' }); if (win.length === 1) TD.fx.burst(lit[0], win[0].color); }
        const t = token;
        (lit.length && TD.fx ? pause(900) : Promise.resolve()).then(() => {
          if (t !== token || !root.isConnected) return;
          TD.gameOver({ title: msg, sub: 'Points: ' + players.map((p, i) => ({ p, s: G.scores[i] })).sort((a, b) => b.s - a.s).map((x) => x.p.name + ' ' + x.s).join(' · ') + '. A right guess scores 1 for the guesser and 1 for the ' + cfg.role + '.',
            color: win.length === 1 && best > 0 ? win[0].color : null, winner: best > 0 ? (win.length === 1 ? win[0] : win) : null, players, peekLabel: '👀 Look back at the words' });
        });
      }
    }

    // ===== 2 players: together against a 5-minute clock =====
    // Saved (SAVE key): { mode:'coop', players, got, skipped, di, words, left (seconds on the clock), started, best }.
    // best: the total to beat, from the round before in this sitting (Play again). Older saves have none.
    function coop(players, saved, best) {
      stopAll();
      const C = saved
        ? { got: saved.got, skipped: saved.skipped, di: saved.di, words: saved.words, left: saved.left, started: saved.started, best: saved.best || 0 }
        : { got: 0, skipped: 0, di: 0, words: [], left: 300, started: false, best: best || 0 };
      // The word on the iPad right now (not saved: after a reload the next player gets a new word).
      let cur = null;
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
        timer = makeClock({ seconds: C.left, label: C.left < 300 ? 'Together: time left' : 'Together', onDone: () => { if (T === token) done(); } });
      };
      save();

      function head(text, p) {
        TD.clear(root);
        root.appendChild(banner(p, text));
      }
      const label = () => (C.got === 1 ? 'word guessed' : 'words guessed');
      const counter = () => h('div', { class: 'card center' }, h('div', { class: 'gx-count' }, String(C.got)), h('div', { class: 'muted gx-cl' }, label()),
        C.best ? h('div', { class: 'gx-beat' }, C.got > C.best ? 'You beat ' + C.best : 'Beat ' + C.best) : null);

      if (C.started) {
        head('Together: ' + C.got + (C.got === 1 ? ' word' : ' words') + ' so far', players[C.di]);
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
        head('Together: 5 minutes', players[0]);
        root.appendChild(h('div', { class: 'gx-layout' },
          h('div', { class: 'gx-card gx-back' }, h('div', { class: 'gx-ring' }, cfg.back), h('div', { class: 'hint' }, C.best ? 'Last time: ' + C.best + '. Can you beat it?' : 'How many words in 5 minutes?')),
          h('div', { class: 'card stack center' },
            h('p', null, 'Take turns: ' + players[0].name + ' ' + cfg.verb + 's the first word, ' + players[1].name + ' the next, and so on.'),
            lvRows,
            h('p', { class: 'small muted' }, ruleLine()),
            h('button', { class: 'btn primary big wide', onclick: () => pass() }, 'Pass to ' + players[0].name))));
        tour.start([
          { target: () => root.querySelector('.gx-layout .card'), text: 'You play as a team. Take turns: one ' + cfg.verb + 's, the other guesses.', next: true },
          { target: () => root.querySelector('.gx-layout .btn.primary'), text: players[1].name + ' looks away. Tap here and give the iPad to ' + players[0].name + '.', wait: 0 },
        ], 'gx-ready');
      }

      // undo: the word just counted. Its cover offers "Not yet", which takes the point back and returns to that word.
      // same: Skip, so the same player keeps the iPad and only needs the new word hidden from the other.
      function pass(undo, same) {
        const d = players[C.di], o = players[1 - C.di];
        cur = null;
        const shown = same ? cover(d, 'New word for ' + d.name, o.name + ', look away.', 'Show me')
          : undo ? cover(d, 'Pass to ' + d.name, 'Only you look. ' + o.name + ', look away.', "I'm " + d.name + ', show me', '↶ Not yet: ' + o.name + ' is still ' + (cfg.verb === 'draw' ? 'drawing' : 'acting'))
            : TD.passTo(d, 'Only you look. ' + o.name + ', look away.');
        shown.then((ok) => {
          if (T !== token) return;
          if (ok === false && undo) {
            C.got--; C.words.pop(); C.di = 1 - C.di; save();
            sfx('tap');
            return playing(undo);
          }
          ready(deckFor(lvOf(d)).next());
        });
      }
      function ready(item) {
        const d = players[C.di];
        cur = item;
        head(d.name + ': ' + cfg.verb + ' this', d);
        const side = h('div', { class: 'card stack center' });
        if (!timer) {
          side.appendChild(h('p', null, 'Read the word. Then tap Start the clock. The word hides, and you can tap the card to peek.'));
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
        root.appendChild(h('div', { class: 'gx-layout' }, faceCard(item, d), side));
        tour.part('gx-ready', [
          { target: () => root.querySelector('.gx-card'), text: 'This is your secret word. Read it, but do not say it.', next: true },
          { target: () => side.querySelector('.btn.primary'), text: 'Tap here. The word hides and the clock starts. Then ' + cfg.verb + ' it.', wait: 0 },
        ], 'gx-play');
      }
      function playing(item) {
        const d = players[C.di], o = players[1 - C.di];
        cur = item;
        const old = root.querySelector('.gx-card:not(.gx-back)');
        head(d.name + ' ' + cfg.verb + 's, ' + o.name + ' guesses', d);
        const back = backCard(item), count = counter();
        let gone = false;
        const gotBtn = h('button', { class: 'btn primary big wide', onclick: () => {
          if (gone) return;
          gone = true; gotBtn.disabled = skipBtn.disabled = true;
          C.got++; C.words.push(item.w); sfx('chime'); C.di = 1 - C.di; readClock(); save();
          cur = null;
          // The word turns over and the count rolls up here, then the iPad goes to the next player.
          const num = count.querySelector('.gx-count'), card = root.querySelector('.gx-timer .gx-card');
          count.querySelector('.gx-cl').textContent = label();
          const beat = count.querySelector('.gx-beat');
          if (beat && C.got > C.best) beat.textContent = 'You beat ' + C.best;
          const T2 = T;
          Promise.all([card && card.classList.contains('gx-back') ? (card.classList.remove('gx-paused'), flipCard(card, faceCard(item))) : null,
            TD.fx ? TD.fx.count(num, C.got - 1, C.got) : null, TD.fx ? TD.fx.pop(num, { scale: 1.2 }) : null])
            .then(() => (fxOn() ? pause(450) : null)).then(() => { if (T2 === token) pass(item); });
        } }, '✅ ' + o.name + ' got it');
        const skipBtn = h('button', { class: 'btn ghost wide', onclick: () => { if (gone) return; gone = true; C.skipped++; sfx('tap'); readClock(); save(); pass(null, true); } }, '⏭ Skip (same ' + cfg.role + ', new word)');
        root.appendChild(h('div', { class: 'gx-layout gx-play' },
          h('div', { class: 'stack gx-timer' }, back, timer),
          h('div', { class: 'stack' }, count, gotBtn, skipBtn,
            h('p', { class: 'small muted center gx-ruleline' }, ruleLine()))));
        flipFrom(old, back);
        showPause();
        tour.part('gx-play', [
          { target: () => root.querySelector('.gx-layout > .stack:not(.gx-timer) .btn.primary'), text: 'When ' + o.name + ' guesses it, tap here. Then the iPad goes to ' + o.name + '. Your go.', next: true },
        ]);
      }
      function done() {
        document.querySelectorAll('.pass-cover').forEach((n) => n.remove());
        const last = cur;
        stopAll();
        TD.store.del(SAVE);
        head("Time's up", null);
        const target = Math.max(C.got, C.best);
        const msg = C.got === 0 ? 'No words this time' : 'You got ' + C.got + (C.got === 1 ? ' word' : ' words') + ' together!';
        // The word that was being played when time ran out turns over first: "What was it?" is the first question.
        const back = last ? h('div', { class: 'gx-card gx-back' }, h('div', { class: 'gx-ring' }, cfg.back), h('div', { class: 'hint' }, 'The last word was…')) : null;
        const end = h('div', { class: 'card game-over' }, h('h2', null, msg),
          C.best ? h('p', { class: 'gx-beat' }, C.got > C.best ? 'You beat ' + C.best + '.' : C.got === C.best ? 'Level with last time: ' + C.best + '.' : 'Last time: ' + C.best + '.') : null,
          last ? h('p', { class: 'gx-lastword' }, 'Last word: ', h('b', null, last.w)) : null,
          C.words.length ? h('p', null, C.words.join(' · ')) : null,
          C.words.length ? h('p', { class: 'gx-talk' }, '💬 Pick one word each. How did the other person show it?') : null,
          h('p', { class: 'muted' }, C.got === 0 ? 'Try Easy words and keep each one simple.' : 'Play again and try to beat ' + target + '.'),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => coop(players.slice(1).concat(players[0]), null, target) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players')));
        root.appendChild(back ? h('div', { class: 'gx-layout' }, back, end) : end);
        if (back) flipCard(back, faceCard(last));
        // Two players work together against the clock: no winner, so no tally.
        TD.gameOver({ title: msg, sub: (last ? 'Last word: ' + last.w + '. ' : '') + (C.skipped ? C.skipped + ' skipped' : 'No skips'), color: '#2a9d8f', coop: true, peekLabel: '👀 Look back at the words' });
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
    return () => { stopAll(); tour.stop(); };
  }
})();
