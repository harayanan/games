// games/twenty.js — 20 Questions. Mode A: a person holds a secret card and answers yes/no.
// Mode B: the iPad holds the secret and answers from a table; players see the field of possible things shrink.
(function () {
  'use strict';
  const andList = (a) => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  // ---------- Mode A cards ----------
  const CARDS = {
    Animal: ['🐾', '#2a9d8f', [['🐶', 'dog'], ['🐱', 'cat'], ['🐘', 'elephant'], ['🦒', 'giraffe'], ['🦁', 'lion'], ['🐯', 'tiger'], ['🐻', 'bear'],
      ['🐼', 'panda'], ['🐨', 'koala'], ['🦘', 'kangaroo'], ['🐒', 'monkey'], ['🐴', 'horse'], ['🐄', 'cow'], ['🐷', 'pig'], ['🐑', 'sheep'],
      ['🐔', 'chicken'], ['🦆', 'duck'], ['🦉', 'owl'], ['🦅', 'eagle'], ['🐧', 'penguin'], ['🦜', 'parrot'], ['🐍', 'snake'], ['🐢', 'turtle'],
      ['🐊', 'crocodile'], ['🐸', 'frog'], ['🐝', 'bee'], ['🦋', 'butterfly'], ['🕷️', 'spider'], ['🐙', 'octopus'], ['🦈', 'shark'],
      ['🐳', 'whale'], ['🐬', 'dolphin'], ['🦀', 'crab'], ['🐌', 'snail'], ['🦔', 'hedgehog']]],
    Object: ['🧸', '#e4572e', [['☂️', 'umbrella'], ['🔑', 'key'], ['✏️', 'pencil'], ['📖', 'book'], ['⏰', 'alarm clock'], ['📱', 'mobile phone'],
      ['💻', 'laptop'], ['🎒', 'school bag'], ['🪑', 'chair'], ['🛏️', 'bed'], ['🚲', 'bicycle'], ['🚗', 'car'], ['🚂', 'train'], ['✈️', 'plane'],
      ['🚀', 'rocket'], ['⛵', 'sailing boat'], ['🎈', 'balloon'], ['🪁', 'kite'], ['⚽', 'football'], ['🧸', 'teddy bear'], ['🪥', 'toothbrush'],
      ['✂️', 'scissors'], ['🥄', 'spoon'], ['🕯️', 'candle'], ['💡', 'light bulb'], ['🎸', 'guitar'], ['🥁', 'drum'], ['🔦', 'torch'],
      ['🪞', 'mirror'], ['🧦', 'sock'], ['👓', 'glasses'], ['🧲', 'magnet'], ['🪣', 'bucket'], ['🎁', 'present'], ['👑', 'crown']]],
    Place: ['🗺️', '#2a6f97', [['🏖️', 'beach'], ['🏫', 'school'], ['🏥', 'hospital'], ['🏰', 'castle'], ['🏜️', 'desert'], ['🌋', 'volcano'],
      ['🏝️', 'island'], ['🏔️', 'mountain'], ['🌲', 'forest'], ['🦓', 'zoo'], ['🛝', 'playground'], ['🛫', 'airport'], ['🚉', 'train station'],
      ['🏊', 'swimming pool'], ['🛒', 'supermarket'], ['🏛️', 'museum'], ['📚', 'library'], ['🌕', 'the Moon'], ['❄️', 'the North Pole'],
      ['🎪', 'circus'], ['🥐', 'bakery'], ['🌊', 'the ocean'], ['🚜', 'farm'], ['🏟️', 'stadium'], ['🎡', 'funfair'], ['🌌', 'outer space'],
      ['🍳', 'kitchen'], ['🛁', 'bathroom'], ['🦇', 'cave'], ['🌴', 'jungle'], ['🏕️', 'campsite'], ['🎭', 'theatre'], ['⚓', 'harbour']]],
    Food: ['🍎', '#d07a12', [['🍎', 'apple'], ['🍌', 'banana'], ['🥕', 'carrot'], ['🍕', 'pizza'], ['🍦', 'ice cream'], ['🍞', 'bread'],
      ['🧀', 'cheese'], ['🥚', 'egg'], ['🍫', 'chocolate'], ['🍓', 'strawberry'], ['🍉', 'watermelon'], ['🥔', 'potato'], ['🍝', 'spaghetti'],
      ['🍚', 'rice'], ['🥭', 'mango'], ['🍋', 'lemon'], ['🍇', 'grapes'], ['🥥', 'coconut'], ['🍿', 'popcorn'], ['🥞', 'pancakes'],
      ['🍪', 'biscuit'], ['🍔', 'burger'], ['🥪', 'sandwich'], ['🍩', 'doughnut'], ['🍯', 'honey'], ['🥜', 'peanut'], ['🍅', 'tomato'],
      ['🌽', 'sweetcorn'], ['🍍', 'pineapple'], ['🥒', 'cucumber']]],
    Job: ['🧑‍🔧', '#7b5ea7', [['🧑‍⚕️', 'doctor'], ['🧑‍🍳', 'chef'], ['🧑‍🏫', 'teacher'], ['🧑‍🚒', 'firefighter'], ['🧑‍✈️', 'pilot'],
      ['🧑‍🚀', 'astronaut'], ['🧑‍🌾', 'farmer'], ['👮', 'police officer'], ['🧑‍🔬', 'scientist'], ['🧑‍🎨', 'artist'], ['💇', 'hairdresser'],
      ['🦷', 'dentist'], ['📮', 'postal worker'], ['🧑‍🔧', 'mechanic'], ['🎤', 'singer'], ['🧑‍⚖️', 'judge'], ['🦺', 'builder'],
      ['🚌', 'bus driver'], ['📸', 'photographer'], ['🎩', 'magician'], ['🐾', 'vet'], ['🧑‍💻', 'computer programmer']]],
  };
  const CAT_NAMES = Object.keys(CARDS);
  const ARTICLE = { Animal: 'an animal', Object: 'an object', Place: 'a place', Food: 'a food', Job: 'a job' };
  const allCards = (cat) => {
    const out = [];
    (cat === 'Mixed' ? CAT_NAMES : [cat]).forEach((c) => CARDS[c][2].forEach(([e, w]) => out.push({ e, w, cat: c })));
    return out;
  };

  // ---------- Mode B: the iPad's table ----------
  const QS = [
    ['animal', 'Is it an animal?'],
    ['mammal', 'Is it a mammal?'],
    ['feathers', 'Does it have feathers?'],
    ['legs4', 'Does it have four legs?'],
    ['pet', 'Do people keep it as a pet?'],
    ['meat', 'Does it eat other animals?'],
    ['climb', 'Can it climb trees?'],
    ['plant', 'Is it a plant, or part of a plant?'],
    ['food', 'Is it a food?'],
    ['sweet', 'Does it taste sweet?'],
    ['oven', 'Is it usually baked in an oven?'],
    ['made', 'Is it made by people?'],
    ['toy', 'Is it a toy?'],
    ['money', 'Is it money?'],
    ['new', 'Was it invented less than 100 years ago?'],
    ['power', 'Does it need electricity or a battery?'],
    ['metal', 'Is it mostly made of metal?'],
    ['wheels', 'Does it roll along on wheels?'],
    ['ride', 'Can people ride in it or on it?'],
    ['fly', 'Can it fly?'],
    ['water', 'Does it live in water, or travel on water?'],
    ['bigcar', 'Is it bigger than a car?'],
    ['hand', 'Can it fit in your hand?'],
    ['kitchen', 'Would you usually find it in a kitchen?'],
    ['green', 'Is it usually green?'],
    ['red', 'Is it usually red?'],
  ];
  // y = yes, s = sometimes / it depends, anything else = no.
  const ITEMS_RAW = [
    ['🐶', 'dog', 'animal mammal legs4 pet meat', ''],
    ['🐱', 'cat', 'animal mammal legs4 pet meat climb', ''],
    ['🐘', 'elephant', 'animal mammal legs4 ride bigcar', ''],
    ['🦒', 'giraffe', 'animal mammal legs4 bigcar', ''],
    ['🦁', 'lion', 'animal mammal legs4 meat', 'climb'],
    ['🐴', 'horse', 'animal mammal legs4 ride', 'pet'],
    ['🐰', 'rabbit', 'animal mammal legs4 pet', ''],
    ['🐭', 'mouse', 'animal mammal legs4 hand', 'pet meat climb'],
    ['🦅', 'eagle', 'animal feathers fly meat', ''],
    ['🦜', 'parrot', 'animal feathers fly pet', 'hand green climb red'],
    ['🐧', 'penguin', 'animal feathers meat water', ''],
    ['🐝', 'bee', 'animal fly hand', ''],
    ['🦋', 'butterfly', 'animal fly hand', 'green'],
    ['🐍', 'snake', 'animal meat', 'pet hand green climb'],
    ['🦈', 'shark', 'animal water meat', 'bigcar hand'],
    ['🐳', 'whale', 'animal mammal water bigcar meat', ''],
    ['🐬', 'dolphin', 'animal mammal water meat', ''],
    ['🐠', 'goldfish', 'animal pet water hand', 'meat red'],
    ['🌳', 'tree', 'plant bigcar green', ''],
    ['🌻', 'sunflower', 'plant', 'food'],
    ['🌵', 'cactus', 'plant green', 'bigcar hand'],
    ['🍎', 'apple', 'plant food sweet hand kitchen', 'green red'],
    ['🍌', 'banana', 'plant food sweet hand kitchen', ''],
    ['🥕', 'carrot', 'plant food hand kitchen', 'sweet'],
    ['🥔', 'potato', 'plant food hand kitchen', 'oven'],
    ['🍓', 'strawberry', 'plant food sweet hand kitchen red', ''],
    ['🍉', 'watermelon', 'plant food sweet kitchen', 'green red'],
    ['🍞', 'bread', 'food made kitchen oven', 'hand'],
    ['🍕', 'pizza', 'food made kitchen oven', ''],
    ['🍦', 'ice cream', 'food sweet made kitchen', 'hand'],
    ['🥚', 'egg', 'food hand kitchen', ''],
    ['🧀', 'cheese', 'food made kitchen', 'hand'],
    ['🍫', 'chocolate', 'food sweet made hand kitchen', ''],
    ['🚗', 'car', 'made metal wheels ride', 'power'],
    ['🚲', 'bicycle', 'made metal wheels ride', ''],
    ['🚂', 'train', 'made metal wheels ride bigcar', 'power'],
    ['✈️', 'plane', 'made metal ride fly bigcar', 'wheels power'],
    ['🚢', 'ship', 'made metal ride water bigcar', 'power'],
    ['🛹', 'skateboard', 'made new wheels ride', 'toy'],
    ['📱', 'mobile phone', 'made new power hand', 'metal'],
    ['💻', 'laptop', 'made new power', 'metal'],
    ['🍴', 'fork', 'made metal hand kitchen', ''],
    ['🍳', 'frying pan', 'made metal kitchen', ''],
    ['🫖', 'teapot', 'made kitchen', 'metal'],
    ['🔦', 'torch', 'made power hand', 'metal'],
    ['☂️', 'umbrella', 'made', 'metal'],
    ['📖', 'book', 'made', 'hand'],
    ['✏️', 'pencil', 'made hand', ''],
    ['🔑', 'key', 'made metal hand', ''],
    ['🪙', 'coin', 'made metal hand money', ''],
    ['⚽', 'football', 'made', 'toy'],
    ['🪁', 'kite', 'made fly toy', ''],
    ['🪑', 'chair', 'made', 'legs4 metal wheels kitchen'],
    ['🛏️', 'bed', 'made', 'legs4 metal'],
    ['🧸', 'teddy bear', 'made toy', 'hand'],
  ];

  // ---------- Mode B, second set: animals only ----------
  // Answers are for the usual kind of each animal. 's' marks real "it depends" cases (some kinds do, some don't).
  const QS_A = [
    ['mammal', 'Is it a mammal?'],
    ['bird', 'Is it a bird?'],
    ['insect', 'Is it an insect?'],
    ['fish', 'Is it a fish?'],
    ['reptile', 'Is it a reptile?'],
    ['legs4', 'Does it have four legs?'],
    ['nolegs', 'Does it have no legs at all?'],
    ['morelegs', 'Does it have more than four legs?'],
    ['fur', 'Does it have fur or hair?'],
    ['shell', 'Does it have a shell?'],
    ['eggs', 'Does it lay eggs?'],
    ['fly', 'Can it fly?'],
    ['water', 'Does it live in water?'],
    ['climb', 'Can it climb trees?'],
    ['meat', 'Does it eat other animals?'],
    ['pet', 'Do people keep it as a pet?'],
    ['farm', 'Is it a farm animal?'],
    ['wild', 'Does it usually live in the wild, not with people?'],
    ['big', 'Is it bigger than a grown-up?'],
    ['bigcar', 'Is it bigger than a car?'],
    ['hand', 'Is it smaller than your hand?'],
    ['stripes', 'Does it have stripes or spots?'],
    ['bw', 'Is it black and white?'],
    ['tail', 'Does it have a long tail?'],
    ['night', 'Is it mostly awake at night?'],
    ['desert', 'Can it live in a desert?'],
  ];
  const ITEMS_A = [
    ['🐶', 'dog', 'mammal legs4 fur meat pet', 'farm stripes bw tail'],
    ['🐱', 'cat', 'mammal legs4 fur meat pet climb tail', 'stripes bw night'],
    ['🐴', 'horse', 'mammal legs4 fur farm big tail', 'pet stripes bw'],
    ['🐄', 'cow', 'mammal legs4 fur farm big tail', 'stripes bw'],
    ['🐑', 'sheep', 'mammal legs4 fur farm', 'bw tail'],
    ['🐐', 'goat', 'mammal legs4 fur farm climb', 'pet bw desert'],
    ['🐷', 'pig', 'mammal legs4 farm', 'fur pet meat stripes big'],
    ['🐔', 'chicken', 'bird eggs farm', 'fly meat pet'],
    ['🦆', 'duck', 'bird eggs fly', 'water meat pet farm wild'],
    ['🐰', 'rabbit', 'mammal legs4 fur pet', 'farm wild stripes bw night'],
    ['🐭', 'mouse', 'mammal legs4 fur hand tail night wild', 'pet climb meat desert'],
    ['🐪', 'camel', 'mammal legs4 fur big desert', 'farm tail'],
    ['🐘', 'elephant', 'mammal legs4 big bigcar wild', 'fur tail'],
    ['🦒', 'giraffe', 'mammal legs4 fur big wild stripes tail', 'bigcar'],
    ['🦁', 'lion', 'mammal legs4 fur meat big wild tail', 'climb night'],
    ['🐯', 'tiger', 'mammal legs4 fur meat big wild tail stripes', 'climb night water'],
    ['🦓', 'zebra', 'mammal legs4 fur big wild tail stripes bw', ''],
    ['🐒', 'monkey', 'mammal fur climb wild tail', 'meat'],
    ['🦍', 'gorilla', 'mammal fur big wild climb', 'meat'],
    ['🐻', 'bear', 'mammal legs4 fur meat big wild', 'climb night'],
    ['🐼', 'panda', 'mammal legs4 fur climb wild bw', 'big meat'],
    ['🦘', 'kangaroo', 'mammal fur wild tail', 'big desert'],
    ['🦏', 'rhino', 'mammal legs4 big wild', 'fur bigcar'],
    ['🦌', 'deer', 'mammal legs4 fur wild', 'big stripes'],
    ['🐺', 'wolf', 'mammal legs4 fur meat wild tail', 'night'],
    ['🦊', 'fox', 'mammal legs4 fur meat wild tail', 'night climb desert'],
    ['🦔', 'hedgehog', 'mammal legs4 meat night', 'fur pet wild'],
    ['🦇', 'bat', 'mammal fur fly wild night', 'meat hand'],
    ['🐳', 'whale', 'mammal nolegs water meat big bigcar wild', 'tail'],
    ['🐬', 'dolphin', 'mammal nolegs water meat big wild', 'tail'],
    ['🦈', 'shark', 'fish nolegs water meat wild', 'eggs big bigcar stripes tail'],
    ['🐠', 'goldfish', 'fish nolegs water eggs pet hand', 'meat'],
    ['🐙', 'octopus', 'water eggs meat wild', 'morelegs night hand'],
    ['🦀', 'crab', 'morelegs shell eggs water meat wild', 'hand'],
    ['🐧', 'penguin', 'bird eggs meat wild bw', 'water'],
    ['🦉', 'owl', 'bird eggs fly meat wild night', 'stripes'],
    ['🦅', 'eagle', 'bird eggs fly meat wild', ''],
    ['🦜', 'parrot', 'bird eggs fly pet climb', 'wild tail'],
    ['🐍', 'snake', 'reptile nolegs meat wild', 'eggs climb pet water stripes night desert tail'],
    ['🐊', 'crocodile', 'reptile legs4 eggs meat big wild tail', 'water bigcar'],
    ['🐢', 'tortoise', 'reptile legs4 shell eggs', 'pet wild desert'],
    ['🦎', 'lizard', 'reptile legs4 eggs meat climb wild tail desert', 'pet hand stripes'],
    ['🐸', 'frog', 'legs4 eggs meat wild', 'water climb hand stripes night'],
    ['🐝', 'bee', 'insect morelegs fly hand stripes', 'eggs farm wild fur'],
    ['🦋', 'butterfly', 'insect morelegs fly hand eggs wild', 'stripes'],
    ['🐜', 'ant', 'insect morelegs hand climb wild', 'eggs fly meat desert'],
    ['🐞', 'ladybird', 'insect morelegs fly hand eggs meat wild stripes climb', ''],
    ['🕷️', 'spider', 'morelegs hand meat eggs climb wild', 'night fur pet desert'],
    ['🦂', 'scorpion', 'morelegs meat wild night desert tail', 'hand pet'],
    ['🐌', 'snail', 'nolegs shell hand eggs wild', 'climb night water'],
  ];
  const mkItems = (list, qs) => list.map(([e, w, y, s]) => {
    const ys = y.split(' ').filter(Boolean), ss = s.split(' ').filter(Boolean);
    const a = {};
    qs.forEach(([k]) => { a[k] = ys.includes(k) ? 'y' : ss.includes(k) ? 's' : 'n'; });
    return { e, w, a, bad: ys.concat(ss).filter((k) => !qs.some((q) => q[0] === k)) };
  });
  const ITEMS = mkItems(ITEMS_RAW, QS);
  // The iPad's picture sets. Saved games without a set are 'mixed'.
  const SETS = {
    mixed: { label: '🎲 Mixed things', qs: QS, items: ITEMS, deck: 'twenty-ipad' },
    animals: { label: '🐾 Animals', qs: QS_A, items: mkItems(ITEMS_A, QS_A), deck: 'twenty-ipad-animals' },
  };
  const setOf = (k) => SETS[k] || SETS.mixed;
  const ANS = { y: ['Yes', '#2a9d8f'], n: ['No', '#e4572e'], s: ['Sometimes / it depends', '#d09a12'] };

  const COACH = [
    'Which question would split the things into two equal piles?',
    'What do we know for sure so far? Say it out loud.',
    'Is it time to guess, or is one more question safer?',
    'A question that rules out only one thing is a weak question. Can you find a stronger one?',
    'Build on a yes: if it is an animal, what is the next big split?',
    'What would a "sometimes" answer tell you?',
    'Which pictures are hard to mark Yes or No for this question? Is there a clearer question?',
  ];
  const TIPS = [
    'Start big. "Is it alive?" or "Is it bigger than me?" splits things roughly in half.',
    'Build on a yes. If it is an animal, ask "Does it live in water?"',
    'Guessing one thing too early ("Is it a cat?") only rules out one thing.',
    'Say what you know out loud: "So it is an animal, it is small, it can\'t fly."',
    'Answerer: if a question has no clear answer, tap Sometimes.',
    'Ask about size, where it lives or what it is made of.',
    'Guessers: write each question on paper with ✅ or ❌ next to it. The numbers on the dots match your list.',
  ];

  const DIAGRAM = (() => {
    const dot = (x, y, on) => `<circle cx="${x}" cy="${y}" r="7" fill="${on ? '#2a9d8f' : '#e4dccd'}"/>`;
    const grid = (ox, n) => { let s = ''; for (let i = 0; i < 16; i++) s += dot(ox + (i % 4) * 18, 62 + Math.floor(i / 4) * 18, i < n); return s; };
    return `<svg class="rd-twenty" style="display:block;width:100%;max-width:380px;height:auto;margin:10px auto;background:#fffdf8;border:2px solid #e4dccd;border-radius:14px" viewBox="0 0 360 170" role="img" aria-label="Example: a good question halves the possible things">
      <text x="14" y="22" font-size="12" font-weight="800" fill="#66707a">START: 16 THINGS</text>
      <text x="200" y="22" font-size="12" font-weight="800" fill="#66707a">"Is it an animal?"</text>
      <text x="200" y="38" font-size="12" font-weight="800" fill="#e4572e">Answer: No</text>
      ${grid(24, 16)}
      <path d="M110 90 h70" stroke="#1f4e5f" stroke-width="3" marker-end="url(#rdtw-ar)"/>
      <defs><marker id="rdtw-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#1f4e5f"/></marker></defs>
      ${grid(212, 8)}
      <text x="24" y="150" font-size="12" font-weight="700" fill="#23303a">16 possible</text>
      <text x="212" y="150" font-size="12" font-weight="700" fill="#23303a">8 possible</text>
      <text x="212" y="164" font-size="11" font-weight="700" fill="#2a9d8f">cut in half</text>
    </svg>`;
  })();

  TD.register({
    id: 'twenty',
    title: '20 Questions',
    icon: '❓',
    kind: 'table',
    players: '2–3',
    time: '10 min',
    blurb: 'Find the secret thing with 20 yes-or-no questions. A person or the iPad holds the secret.',
    skills: ['logic', 'words', 'teamwork'],
    coach: COACH,
    debrief: [
      'Which question cut the most things out?',
      'Was there a question that told you almost nothing? What would have been better?',
      'When did you know you were close?',
      'Answerers: which question was hardest to answer with yes or no?',
      'Was there a picture the team argued about? Who changed their mind, and why?',
    ],
    rules: `
      <h3>Goal</h3>
      <p class="goal">Find the secret thing. Ask yes-or-no questions, 20 at most.</p>
      <h3>What you need</h3>
      <p>Just the iPad. At the start, choose who holds the secret: a person or the iPad.</p>
      <h3>When a person holds the card</h3>
      <ol>
        <li>Pass the iPad to the answerer. Only they look at the card.</li>
        <li>They tap <b>Hide card and start</b>.</li>
        <li>Everyone else takes turns asking, like "Is it alive?"</li>
        <li>The answerer says the answer, then taps <b>Yes</b>, <b>No</b> or <b>Sometimes</b>.</li>
        <li>Think you know? Ask "Is it a cat?" That counts as a question too.</li>
      </ol>
      <h3>When the iPad holds the card</h3>
      <ol>
        <li>You are one team. Choose the pictures: mixed things or animals. The iPad picks one of them.</li>
        <li>Tap <b>Our own question</b>. Say a yes-or-no question out loud.</li>
        <li>Together, tap every picture where the answer is Yes. Tap twice for Sometimes.</li>
        <li>Tap <b>Ask the iPad</b>. Pictures that don't match fade out.</li>
        <li>Think you know? Tap <b>Make a guess</b>. A wrong guess uses a question.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">Person mode: the guesser scores 1 point. If nobody guesses in 20, the answerer scores. iPad mode: find it in time and you all win.</p>
      ${DIAGRAM}
      <p class="small">16 things are left. "Is it an animal?" No. Now only 8 are left. One good question cut them in half.</p>
      <hr style="border:0;border-top:2px solid #e4dccd;margin:20px 0">
      <h3>Tips</h3>
      <ul>${TIPS.map((t) => '<li>' + TD.esc(t) + '</li>').join('')}<li>Mark the pictures carefully. A wrong mark gives a wrong answer.</li><li>Stuck? Tap <b>Question list</b> and pick a question.</li><li>Tap 🧢 for a thinking question to ask out loud.</li></ul>
      <h3>"Sometimes"</h3>
      <p>Is an apple red? Some are, some are green. So the answer is <b>Sometimes</b>. That still rules out things that are always yes or always no.</p>
      <h3>Playing an adult vs a child</h3>
      <p>A grown-up may only name a thing after question 10. A child can name one any time.</p>
      <p>When the iPad holds the card, you are one team. Let the child think of the question and mark the pictures. Grown-ups check the marks and ask "Why?"</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Allow only 10 questions. iPad mode has a button for this. Do you need better questions?</li>
        <li>The answerer thinks of their own secret thing instead of using a card.</li>
      </ul>
      <h3>Fun fact</h3>
      <p>20 questions that each cut the choices in half can find one thing out of over a million (1,048,576).</p>`,
    _items: ITEMS,
    _qs: QS,
    _sets: SETS,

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
          stop() { drop(); more = null; want = false; const s = document.querySelector('.td-guide-skip'); if (s) s.click(); },
        };
      })('twenty');
      const { h } = TD;
      if (!document.getElementById('css-twenty')) {
        document.head.appendChild(h('style', { id: 'css-twenty' }, `
.game-twenty .tw-layout { display:grid; gap:14px; }
@media (min-width: 760px) { .game-twenty .tw-layout { grid-template-columns: 1fr 1fr; align-items:start; }
  .game-twenty .tw-marklayout { grid-template-columns: minmax(250px, 1fr) 2fr; } }
.game-twenty .tw-card { position:relative; border-radius:22px; min-height:220px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center;
  padding:52px 18px 22px; background:var(--paper); border:3px solid var(--ink); box-shadow:0 6px 0 var(--ink), 0 12px 20px rgba(0,0,0,.12); overflow:hidden; animation: tw-flip .4s ease-out; }
.game-twenty .tw-card .band { position:absolute; left:0; right:0; top:0; height:40px; color:#fff; font-weight:800; letter-spacing:.08em; text-transform:uppercase; font-size:.85rem;
  display:flex; align-items:center; justify-content:center; background-image: repeating-linear-gradient(45deg, rgba(255,255,255,.12) 0 8px, transparent 8px 16px); }
.game-twenty .tw-card .art { width:96px; height:96px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:3.2rem;
  background: radial-gradient(circle at 35% 30%, #fff, #f1ead9); box-shadow: inset 0 -3px 0 rgba(0,0,0,.08); margin-bottom:8px; }
.game-twenty .tw-card .word { font-size:2.2rem; font-weight:800; line-height:1.15; }
.game-twenty .tw-back { background: radial-gradient(circle at 30% 20%, rgba(255,255,255,.18), transparent 60%), repeating-linear-gradient(45deg, #24607a 0 14px, #1f4e5f 14px 28px);
  border-color:#163a47; box-shadow:0 6px 0 #163a47, 0 12px 20px rgba(0,0,0,.15); color:#fff; padding-top:22px; min-height:150px; animation: tw-deal .35s ease-out; }
.game-twenty .tw-back .ring { width:78px; height:78px; border-radius:50%; border:5px dashed rgba(255,255,255,.55); display:flex; align-items:center; justify-content:center; font-size:2.3rem; margin-bottom:8px;
  background: radial-gradient(circle at 35% 30%, #fff8e3, #f2b632); }
.game-twenty .tw-count { display:flex; align-items:center; justify-content:center; gap:14px; }
.game-twenty .tw-num { font-size:4.4rem; font-weight:800; line-height:1; font-variant-numeric: tabular-nums; color:var(--rail); }
.game-twenty .tw-of { font-weight:800; color:var(--muted); }
.game-twenty .tw-pips { display:grid; grid-template-columns: repeat(10, 1fr); gap:5px; margin:10px auto 0; max-width:320px; }
.game-twenty .tw-pips i { height:18px; border-radius:9px; background:#ece4d5; transition: background .3s; font-style:normal; font-size:.62rem; font-weight:800; line-height:18px; text-align:center; color:#8a8170; }
.game-twenty .tw-pips i.y, .game-twenty .tw-pips i.n, .game-twenty .tw-pips i.g { color:#fff; } .game-twenty .tw-pips i.s { color:#3b2a00; }
.game-twenty .btn.tw-armed { background:var(--coral); border-color:#a63c1c; color:#fff; box-shadow:0 3px 0 #a63c1c; }
.game-twenty .tw-far { display:none; }
.game-twenty .tw-lastmk { display:none; font-weight:800; }
.game-twenty .tw-trail li.best { font-weight:800; }
.game-twenty .tw-trail .cut { color:var(--muted); font-variant-numeric: tabular-nums; }
.game-twenty .tw-trail li.best .cut { color:var(--ink); }
.game-twenty .tw-pips i.y { background:#2a9d8f; } .game-twenty .tw-pips i.n { background:#e4572e; } .game-twenty .tw-pips i.s { background:#f2b632; } .game-twenty .tw-pips i.g { background:#7b5ea7; }
.game-twenty .tw-answers { display:grid; grid-template-columns: 1fr 1fr 1fr; gap:10px; }
.game-twenty .tw-answers .btn { min-height:84px; flex-direction:column; gap:0; font-size:1.15rem; }
.game-twenty .tw-answers .btn b { font-size:1.6rem; }
.game-twenty .tw-yes { background:#dff3ec; border-color:#2a9d8f; color:#145c41; box-shadow:0 4px 0 #2a9d8f; }
.game-twenty .tw-no { background:#fde3d8; border-color:#e4572e; color:#8a2d0e; box-shadow:0 4px 0 #e4572e; }
.game-twenty .tw-some { background:#fdf0cc; border-color:#d09a12; color:#6b4a00; box-shadow:0 4px 0 #d09a12; }
.game-twenty .tw-tip { background:#fff8e3; border:2px dashed #d9b14a; border-radius:16px; padding:10px 14px; font-weight:700; display:flex; gap:10px; }
.game-twenty .tw-field { display:grid; grid-template-columns: repeat(auto-fill, minmax(62px, 1fr)); gap:6px; }
.game-twenty .tw-it { border:2px solid var(--line); background:var(--paper); border-radius:12px; padding:4px 2px; text-align:center; transition: opacity .4s, transform .4s, filter .4s; min-height:58px; }
.game-twenty .tw-it .e { font-size:1.6rem; line-height:1.2; display:block; }
.game-twenty .tw-it .n { font-size:.66rem; font-weight:800; display:block; line-height:1.1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.game-twenty .tw-it.out { opacity:.18; transform:scale(.88); filter:grayscale(1); }
.game-twenty button.tw-mk { position:relative; font:inherit; color:inherit; cursor:pointer; box-shadow:0 3px 0 var(--line); padding:4px 2px; }
.game-twenty .tw-mk .mk { position:absolute; top:2px; right:2px; font-size:.8rem; line-height:1; }
.game-twenty .tw-mk.y { border-color:#2a9d8f; background:#dff3ec; box-shadow:0 3px 0 #2a9d8f; }
.game-twenty .tw-mk.s { border-color:#d09a12; background:#fdf0cc; box-shadow:0 3px 0 #d09a12; }
.game-twenty .tw-markbar { position:sticky; bottom:0; z-index:5; margin-top:12px; padding:10px 12px calc(10px + env(safe-area-inset-bottom)); background:var(--paper);
  border:2px solid var(--line); border-radius:18px; box-shadow:0 -6px 16px rgba(0,0,0,.08); display:grid; gap:8px; text-align:center; }
.game-twenty .tw-mcount { font-weight:800; font-size:1.05rem; font-variant-numeric: tabular-nums; }
.game-twenty .tw-markbar .tw-actions { flex-wrap:wrap; }
.game-twenty .tw-markbar .sm { display:none; }
@media (max-width: 520px) {
  .game-twenty .tw-lastmk { display:block; }
  .game-twenty .tw-markbar { padding:8px 8px calc(8px + env(safe-area-inset-bottom)); gap:6px; margin-top:8px; }
  .game-twenty .tw-markbar .lg { display:none; } .game-twenty .tw-markbar .sm { display:inline; }
  .game-twenty .tw-markbar .tw-actions { flex-wrap:nowrap; gap:6px; } .game-twenty .tw-markbar .btn { min-height:46px; padding:6px 8px; }
}
.game-twenty .tw-last { border-radius:16px; padding:12px 14px; background:var(--paper); border:2px solid var(--line); animation: tw-pop .3s ease-out; }
.game-twenty .tw-last .a { font-size:1.6rem; font-weight:800; }
.game-twenty .tw-bar { height:12px; border-radius:6px; background:#ece4d5; overflow:hidden; margin-top:8px; }
.game-twenty .tw-bar i { display:block; height:100%; background:var(--leaf); transition: width .6s ease; }
.game-twenty .tw-actions { display:flex; gap:10px; }
.game-twenty .tw-actions .btn { flex:1; }
.tw-sheet { position:fixed; inset:0; z-index:95; background:rgba(20,30,38,.55); display:flex; align-items:flex-end; justify-content:center; }
.tw-sheet-in { background:var(--paper); width:min(720px, 100%); max-height:88vh; overflow-y:auto; border-radius:22px 22px 0 0; padding:18px 16px calc(20px + env(safe-area-inset-bottom)); -webkit-overflow-scrolling:touch; animation: tw-up .25s ease-out; }
.tw-sheet .tw-tip { background:#fff8e3; border:2px dashed #d9b14a; border-radius:16px; padding:10px 14px; font-weight:700; display:flex; gap:10px; }
.tw-sheet h2 { font-size:1.25rem; flex:1; }
.tw-qs { display:grid; gap:8px; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
.tw-qs .btn { justify-content:flex-start; text-align:left; font-size:1rem; min-height:52px; }
.tw-qs .btn.best { border-color:#d09a12; box-shadow:0 3px 0 #d09a12; background:#fff6dc; }
.tw-qs .btn .ans { margin-left:auto; font-size:.85rem; padding:2px 8px; border-radius:99px; color:#fff; }
.tw-guess { display:grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr)); gap:8px; }
.tw-guess .btn { flex-direction:column; min-height:84px; gap:2px; font-size:.9rem; padding:6px; }
.tw-guess .btn span { font-size:2rem; }
@keyframes tw-flip { from { transform: perspective(800px) rotateY(85deg); opacity:.3; } to { transform:none; opacity:1; } }
@keyframes tw-deal { from { transform: translateY(-30px) rotate(-4deg); opacity:0; } to { transform:none; opacity:1; } }
@keyframes tw-pop { from { transform:scale(.92); opacity:0; } to { transform:none; opacity:1; } }
@keyframes tw-up { from { transform:translateY(40px); opacity:0; } to { transform:none; opacity:1; } }
@media (max-width: 520px) {
  .game-twenty .tw-field { grid-template-columns: repeat(auto-fill, minmax(48px, 1fr)); gap:4px; }
  .game-twenty .tw-it { min-height:46px; } .game-twenty .tw-it .e { font-size:1.3rem; } .game-twenty .tw-it .n { display:none; }
  .game-twenty .tw-num { font-size:3.4rem; } .game-twenty .tw-card { min-height:180px; }
}
.rd-twenty { display:block; width:100%; max-width:380px; height:auto; margin:10px auto; background:#fffdf8; border:2px solid #e4dccd; border-radius:14px; }
/* iPad mode: the team's buttons, then the field of pictures */
.game-twenty .tw-acts { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.game-twenty .tw-acts .tw-guessbtn { grid-column:1 / -1; }
.game-twenty .tw-it .n { white-space:normal; overflow-wrap:normal; -webkit-hyphens:auto; hyphens:auto; letter-spacing:-.01em; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; }
@media (max-width: 520px) {
  .game-twenty .tw-it .n { display:none; }
  .game-twenty .tw-acts .btn { font-size:1.05rem; min-height:54px; padding:8px 10px; }
}
.game-twenty .tw-it.out.gone { animation: tw-out .45s ease-in .12s backwards; }
@keyframes tw-out { from { opacity:1; transform:none; filter:none; } to { opacity:.18; transform:scale(.88); filter:grayscale(1); } }
.game-twenty .tw-mk .mk { top:-7px; right:-7px; width:22px; height:22px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:.8rem; }
.game-twenty .tw-mk.y .mk { background:#2a9d8f; color:#fff; box-shadow:0 2px 0 #1d6f65; }
.game-twenty .tw-mk.s .mk { background:#d09a12; color:#fff; box-shadow:0 2px 0 #8d6006; }
.game-twenty button.tw-mk:active { transform:translateY(2px); box-shadow:0 1px 0 var(--line); }
.game-twenty .tw-mark-steps h3 { font-size:1.05rem; margin:0; }
.game-twenty .tw-mark-steps .tw-step { display:grid; gap:6px; }
.game-twenty .tw-mark-steps { display:grid; gap:12px; }
/* The secret card is the hero while only the answerer looks */
.game-twenty .tw-card.tw-big { min-height:300px; }
.game-twenty .tw-card.tw-big .art { width:128px; height:128px; font-size:4.4rem; }
.game-twenty .tw-card.tw-big .word { font-size:2.8rem; }
.game-twenty .tw-card .lock { margin-top:10px; font-size:.9rem; font-weight:800; color:var(--muted); }
@media (min-width: 760px) and (orientation: landscape) {
  .game-twenty .tw-layout.tw-ipadlayout { grid-template-columns: minmax(280px, 1fr) 1.7fr; }
}
/* iPad portrait: one column, so the 55 pictures get the full width */
@media (min-width: 600px) and (orientation: portrait) {
  .game-twenty .tw-layout.tw-ipadlayout { grid-template-columns: 1fr; }
  .game-twenty .tw-side { display:grid; grid-template-columns: 1fr 1fr; gap:12px; align-items:stretch; }
  .game-twenty .tw-side > * + * { margin-top:0; }
  .game-twenty .tw-side > .tw-wide { grid-column: 1 / -1; }
  .game-twenty .tw-side > .card, .game-twenty .tw-side > .tw-last, .game-twenty .tw-side > .tw-tip { display:flex; flex-direction:column; justify-content:center; }
  .game-twenty .tw-side > .tw-tip { flex-direction:row; align-items:center; }
  .game-twenty .tw-acts { grid-template-columns: 1fr 1fr 1fr; }
  .game-twenty .tw-acts .tw-guessbtn { grid-column:auto; }
  .game-twenty .tw-field { grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); gap:8px; }
  .game-twenty .tw-it { min-height:72px; }
  .game-twenty .tw-it .e { font-size:2rem; }
  .game-twenty .tw-it .n { font-size:.74rem; }
  .game-twenty .tw-mark-steps { grid-template-columns: 1fr 1fr; align-items:start; }
  .game-twenty .tw-mark-steps .tw-step3 { grid-column: 1 / -1; }
  .game-twenty .tw-card.tw-big { min-height:380px; }
  .game-twenty .tw-card.tw-big .art { width:150px; height:150px; font-size:5rem; }
  .game-twenty .tw-card.tw-big .word { font-size:3.2rem; }
  /* the count again, turned to face the guessers across a flat iPad */
  .game-twenty .tw-far { display:block; transform:rotate(180deg); font-weight:800; font-size:1.4rem; color:var(--muted); margin-bottom:6px; font-variant-numeric: tabular-nums; }
}
/* iPad landscape: the side column is narrow, so the team's buttons stack instead of wrapping to three lines */
@media (min-width: 760px) and (orientation: landscape) {
  .game-twenty .tw-ipadlayout .tw-acts { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .game-twenty *, .tw-sheet-in { animation:none !important; transition:none !important; }
}
`));
      }

      let mode = TD.store.get('twenty:mode', 'person');
      let cat = TD.store.get('twenty:cat', 'Mixed');
      let turnsEach = TD.store.get('twenty:turns', 1);
      let maxQ = TD.store.get('twenty:maxq', 20);
      let pset = TD.store.get('twenty:set', 'mixed');
      if (!SETS[pset]) pset = 'mixed';
      const SAVE = 'twenty:save';
      // Round 5 motion (td-fx). Each effect shows its end state at once with reduced motion or without td-fx.
      const fxOn = () => !!(TD.fx && !TD.fx.still());
      const sfx = (n) => { if (TD.sound) TD.sound(n); };
      // A pause, instant with reduced motion.
      const pause = (ms) => (fxOn() && window.gsap ? new Promise((res) => window.gsap.to({}, { duration: ms / 1000, onComplete: res })) : Promise.resolve());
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
      // Roll the scorebar numbers that changed, with a small pop on each changed cell.
      const rollScores = (sb, before, after) => Promise.all(after.map((v, i) => {
        const c = sb && sb.querySelectorAll('.pscore')[i], b = c && c.querySelector('b');
        if (!b || before[i] === v) return null;
        if (!TD.fx) { b.textContent = String(v); return null; }
        return Promise.all([TD.fx.count(b, before[i], v), TD.fx.pop(c, { scale: 1.08 })]);
      }));
      const closeSheets = () => document.querySelectorAll('.tw-sheet').forEach((n) => n.remove());
      // A bottom sheet over the visible game (no secret, nothing to pass).
      function sheet(title, body) {
        closeSheets();
        const ov = h('div', { class: 'tw-sheet', onclick: (e) => { if (e.target === ov) ov.remove(); } },
          h('div', { class: 'tw-sheet-in' }, h('div', { class: 'row between mb' }, h('h2', null, title), h('button', { class: 'btn ghost', onclick: () => ov.remove() }, 'Close')), body));
        document.body.appendChild(ov);
        return ov;
      }
      // Two taps for a button that ends a round: the first tap changes the label to `sure` for ms, the second acts.
      // Same shape as the shared TD.confirmTap asked for in round 6 (cross-app C5), so it can be swapped for it.
      const confirmTap = (btn, sure, act, ms = 3000) => {
        const label = Array.from(btn.childNodes);
        let armed = null;
        const disarm = () => { clearTimeout(armed); armed = null; btn.classList.remove('tw-armed'); TD.clear(btn); label.forEach((n) => btn.appendChild(n)); };
        btn.addEventListener('click', () => {
          if (armed) { disarm(); act(); return; }
          TD.clear(btn); btn.textContent = sure; btn.classList.add('tw-armed');
          armed = setTimeout(() => { if (btn.isConnected) disarm(); else armed = null; }, ms);
        });
        return btn;
      };

      const extra = h('div', { class: 'stack' });
      const seg = (opts, cur, set) => h('div', { class: 'seg' }, opts.map(([v, label]) =>
        h('button', { class: 'seg-btn' + (cur === v ? ' on' : ''), onclick: () => { set(v); drawExtra(); } }, label)));
      function drawExtra() {
        TD.clear(extra);
        extra.appendChild(h('div', null, h('h3', null, 'Who holds the secret?'),
          seg([['person', '🧑 A person holds the card'], ['ipad', '📱 The iPad holds the card']], mode, (v) => { mode = v; TD.store.set('twenty:mode', v); })));
        if (mode === 'person') {
          extra.appendChild(h('div', null, h('h3', null, 'Cards'),
            seg([['Mixed', '🎲 Mixed']].concat(CAT_NAMES.map((c) => [c, CARDS[c][0] + ' ' + c + (c === 'Food' ? '' : 's')])), cat, (v) => { cat = v; TD.store.set('twenty:cat', v); })));
          extra.appendChild(h('div', null, h('h3', null, 'Turns as answerer'),
            seg([[1, 'Each answers once'], [2, 'Each answers twice']], turnsEach, (v) => { turnsEach = v; TD.store.set('twenty:turns', v); })));
        } else {
          extra.appendChild(h('div', null, h('h3', null, 'Pictures'),
            seg(Object.keys(SETS).map((k) => [k, SETS[k].label + ' (' + SETS[k].items.length + ')']), pset, (v) => { pset = v; TD.store.set('twenty:set', v); })));
          extra.appendChild(h('div', null, h('h3', null, 'Questions allowed'),
            seg([[20, '20 questions'], [10, '10 questions (harder)']], maxQ, (v) => { maxQ = v; TD.store.set('twenty:maxq', v); })));
          extra.appendChild(h('p', { class: 'small muted' }, 'You play as a team against the iPad. Take turns asking. Make up your own questions or pick one from a list. Watch how many things are still possible after each answer.'));
        }
      }
      drawExtra();

      function setup() {
        closeSheets();
        TD.clear(root);
        TD.playerSetup(root, { id: 'twenty', min: 2, max: 3, extra }, (ps) => (mode === 'person' ? person(ps) : ipad(ps)));
        root.appendChild(tour.button());
      }
      const againRow = (players, fn) => h('div', { class: 'row center' },
        h('button', { class: 'btn primary big', onclick: () => fn(players.slice(1).concat(players[0])) }, 'Play again'),
        h('button', { class: 'btn ghost', onclick: setup }, 'Change players'));

      // ================= Mode A: a person holds the card =================
      // Saved state (SAVE key): { mode:'person', players, cat, scores, turn, total, play: { ai, card, log } or null }
      function person(players, saved) {
        const pcat = saved ? saved.cat : cat;
        const deck = TD.deck('twenty-' + pcat, allCards(pcat));
        const G = saved ? { scores: saved.scores, turn: saved.turn, total: saved.total }
          : { scores: players.map(() => 0), turn: 0, total: players.length * turnsEach };
        const save = (play) => TD.store.set(SAVE, { mode: 'person', players, cat: pcat, scores: G.scores, turn: G.turn, total: G.total, play: play || null });
        if (saved && saved.play) play(saved.play.ai, saved.play.card, saved.play.log);
        else intro();

        function head(active, text, p) {
          TD.clear(root);
          const sb = TD.scorebar(players); sb.update(G.scores, active); root.appendChild(sb);
          const b = TD.turnBanner(); b.set(p, text); root.appendChild(b);
        }
        const face = (c, lock) => h('div', { class: 'tw-card' + (lock ? ' tw-big' : '') },
          h('div', { class: 'band', style: 'background-color:' + CARDS[c.cat][1] }, CARDS[c.cat][0] + ' ' + c.cat),
          h('div', { class: 'art' }, c.e), h('div', { class: 'word' }, c.w),
          lock ? h('div', { class: 'lock' }, '🔒 ' + lock) : null);

        function intro() {
          if (G.turn >= G.total) return over();
          save();
          const ai = G.turn % players.length, a = players[ai];
          head(ai, a.name + ' holds the card', a);
          root.appendChild(h('div', { class: 'tw-layout' },
            h('div', { class: 'tw-card tw-back' }, h('div', { class: 'ring' }, '❓'), h('b', null, 'Round ' + (G.turn + 1) + ' of ' + G.total)),
            h('div', { class: 'card stack center' },
              h('p', null, 'Pass the iPad to ' + a.name + '. Everyone else, look away.'),
              h('button', { class: 'btn primary big wide', onclick: () => TD.passTo(a, 'Only you look at the card.').then(() => show(ai, deck.next())) }, 'Pass to ' + a.name))));
          tour.start([
            { target: () => root.querySelector('.tw-layout .btn.primary'), text: 'Everyone else looks away. Tap here and give the iPad to ' + a.name + '.', wait: 0 },
          ], 'tw-show');
        }
        function show(ai, c) {
          const a = players[ai];
          head(ai, 'Secret: only ' + a.name + ' looks', a);
          root.appendChild(h('div', { class: 'tw-layout' }, face(c, 'Only ' + a.name + ' looks'),
            h('div', { class: 'card stack center' },
              h('p', null, 'Answer every question truthfully. If there is no clear answer, say "sometimes" or "it depends".'),
              h('button', { class: 'btn primary big wide', onclick: () => play(ai, c) }, 'Hide card and start'),
              h('button', { class: 'btn ghost', onclick: () => show(ai, deck.next()) }, "I don't know this one: new card"))));
          tour.part('tw-show', [
            { target: () => root.querySelector('.tw-card'), text: 'This is your secret card. Only you see it.', next: true },
            { target: () => root.querySelector('.tw-layout .btn.primary'), text: 'Tap here to hide it. Then put the iPad in the middle.', wait: 0 },
          ], 'tw-play');
        }
        function play(ai, c, log) {
          const a = players[ai];
          const R = { log: log || [] };
          const others = players.filter((_, i) => i !== ai);
          const draw = () => {
            const n = R.log.length;
            save({ ai, card: c, log: R.log });
            head(ai, n >= 20 ? 'That was question 20' : others.map((p) => p.name).join(' and ') + (others.length === 1 ? ' asks. ' : ' ask. ') + a.name + ' answers.', a);
            const pips = h('div', { class: 'tw-pips' });
            for (let i = 0; i < 20; i++) pips.appendChild(h('i', { class: R.log[i] || '' }, String(i + 1)));
            const tally = (k) => R.log.filter((x) => x === k).length;
            const left = h('div', { class: 'stack' },
              h('div', { class: 'card center' },
                h('div', { class: 'tw-far', 'aria-hidden': 'true' }, n + ' of 20 questions'),
                h('div', { class: 'muted small' }, 'It is ' + ARTICLE[c.cat] + '.'),
                h('div', { class: 'tw-count' }, h('div', { class: 'tw-num' }, String(n)), h('div', { class: 'tw-of' }, 'of 20', h('br'), 'questions')),
                pips,
                h('div', { class: 'small muted', style: 'margin-top:8px' }, '✅ ' + tally('y') + '   ❌ ' + tally('n') + '   〰️ ' + tally('s'))),
              h('div', { class: 'tw-tip' }, h('span', null, '💡'), h('span', null, TIPS[n % TIPS.length])));
            const right = h('div', { class: 'stack' });
            if (n < 20) {
              right.appendChild(h('p', { class: 'small muted center' }, a.name + ': say the answer, then tap it.'));
              right.appendChild(h('div', { class: 'tw-answers' },
                h('button', { class: 'btn tw-yes', onclick: (e) => tap('y', e) }, h('b', null, '✅'), 'Yes'),
                h('button', { class: 'btn tw-no', onclick: (e) => tap('n', e) }, h('b', null, '❌'), 'No'),
                h('button', { class: 'btn tw-some', onclick: (e) => tap('s', e) }, h('b', null, '〰️'), 'Sometimes')));
            } else {
              right.appendChild(h('div', { class: 'card center' }, h('h3', null, 'No questions left'), h('p', null, 'Did the last question guess it? If not, ' + a.name + ' wins the round.')));
            }
            right.appendChild(h('div', { class: 'tw-actions' },
              h('button', { class: 'btn ghost', disabled: !n, onclick: () => { R.log.pop(); draw(); const num = root.querySelector('.tw-num'); if (TD.fx && num) TD.fx.count(num, R.log.length + 1, R.log.length); } }, '↶ Take back'),
              h('button', { class: 'btn ghost', onclick: () => TD.passTo(a, 'Only ' + a.name + ' looks.').then(peek) }, '👀 Peek')));
            right.appendChild(h('div', { class: 'tw-actions' },
              h('button', { class: 'btn primary', onclick: guessed }, '🙋 Someone guessed it'),
              n >= 20 ? h('button', { class: 'btn sun', onclick: () => end(-1) }, 'Show the card')
                : confirmTap(h('button', { class: 'btn sun' }, 'Give up: show it'), 'Sure? Show the card', () => end(-1))));
            root.appendChild(h('div', { class: 'tw-layout' }, left, right));
            tour.part('tw-play', [
              { target: () => root.querySelector('.tw-answers'), text: 'The others ask yes-or-no questions and write each one on paper. ' + a.name + ' says the answer out loud, then taps it. Write ✅ or ❌ next to the question.', next: true },
              { target: () => root.querySelector('.tw-actions + .tw-actions .btn.primary'), text: 'When someone names the thing, tap here. Your go.', next: true },
            ]);
          };
          // The answer's colour flies from the button into its pip, and the question count rolls on.
          const tap = (k, e) => {
            if (R.log.length >= 20) return;
            const from = e && fxOn() ? TD.fx.where(e.currentTarget) : null;
            R.log.push(k); draw();
            const n = R.log.length, pip = root.querySelectorAll('.tw-pips i')[n - 1], num = root.querySelector('.tw-num');
            if (!TD.fx) return;
            if (pip) (from ? TD.fx.move(pip, null, { from, duration: 0.34 }) : Promise.resolve()).then(() => TD.fx.pop(pip, { scale: 1.3, sound: k === 'n' ? 'tap' : 'pop' }));
            if (num) TD.fx.count(num, n - 1, n);
          };
          const peek = () => {
            const cov = h('div', { class: 'pass-cover', style: '--pc:' + a.color },
              h('div', { class: 'pass-in' }, h('div', { class: 'pass-emoji' }, c.e), h('h2', null, c.w),
                h('button', { class: 'btn big', onclick: () => cov.remove() }, 'Hide it')));
            document.body.appendChild(cov);
          };
          const guessed = () => {
            sheet('🙋 Who named it?', h('div', { class: 'row center', style: 'gap:10px;flex-wrap:wrap' }, others.map((p) =>
              h('button', { class: 'btn big', style: 'background:' + p.color + ';color:#fff;border-color:' + p.color + ';min-width:140px', onclick: () => { closeSheets(); end(players.indexOf(p)); } }, p.name))));
          };
          const end = (gi) => {
            const n = R.log.length;
            const before = G.scores.slice();
            let msg;
            if (gi >= 0) { G.scores[gi]++; msg = players[gi].name + ' guessed it in ' + n + (n === 1 ? ' question.' : ' questions.') + ' +1 point.'; sfx('chime'); }
            else if (n >= 20) { G.scores[ai]++; msg = 'Nobody guessed it in 20 questions. +1 point for ' + a.name + '.'; sfx('chime'); }
            else msg = 'Nobody guessed it this time. No points.';
            G.turn++;
            save();
            // The secret card turns over where everyone can see it, and the point rolls onto the scorebar.
            head(-1, 'The card was…', gi >= 0 ? players[gi] : n >= 20 ? a : null);
            const sb = root.querySelector('.scorebar');
            if (sb) sb.update(before, -1);
            const back = h('div', { class: 'tw-card tw-back' }, h('div', { class: 'ring' }, '❓'), h('b', null, 'The card was…'));
            const side = h('div', { class: 'card stack center' }, h('p', { style: 'font-weight:800;font-size:1.15rem' }, msg),
              h('p', { class: 'muted' }, 'Which question helped the most?'),
              h('p', { class: 'muted' }, a.name + ', which question was hardest to answer?'),
              h('button', { class: 'btn primary big wide', onclick: () => { if (TD.fx) TD.fx.skip(); intro(); } }, G.turn >= G.total ? 'See results' : 'Next round ›'));
            root.appendChild(h('div', { class: 'tw-layout' }, back, side));
            flipCard(back, face(c)).then(() => rollScores(sb, before, G.scores));
          };
          draw();
        }
        function over() {
          TD.store.del(SAVE);
          head(-1, 'Game over', null);
          const best = Math.max(...G.scores);
          const win = players.filter((_, i) => G.scores[i] === best);
          const msg = best === 0 ? 'Nobody scored this time' : win.length > 1 ? 'A tie: ' + andList(win.map((p) => p.name)) : win[0].name + ' wins!';
          root.appendChild(h('div', { class: 'card game-over' }, h('h2', null, msg), againRow(players, person)));
          // The winner's score lights up first; the end card follows.
          const cells = root.querySelectorAll('.scorebar .pscore');
          const lit = best > 0 ? players.map((p, i) => (G.scores[i] === best ? cells[i] : null)).filter(Boolean) : [];
          if (TD.fx && lit.length) { TD.fx.glowLine(lit, win.length === 1 ? win[0].color : null, { sound: 'win-soft' }); if (win.length === 1) TD.fx.burst(lit[0], win[0].color); }
          const here = root.querySelector('.game-over');
          // The buttons wait for the end card, so a quick second tap cannot start a new game under it.
          const btns = Array.from(root.querySelectorAll('button'));
          if (lit.length && fxOn()) btns.forEach((x) => { x.disabled = true; });
          (lit.length ? pause(900) : Promise.resolve()).then(() => {
            btns.forEach((x) => { x.disabled = false; });
            if (!here.isConnected) return;
            TD.gameOver({ title: msg, sub: 'Points: ' + players.map((p, i) => ({ p, s: G.scores[i] })).sort((a, b) => b.s - a.s).map((x) => x.p.name + ' ' + x.s).join(' · ') + '. A right guess scores 1. So does a card nobody guesses in 20.',
              color: win.length === 1 && best > 0 ? win[0].color : null, winner: best > 0 ? (win.length === 1 ? win[0] : win) : null, players });
          });
        }
      }

      // ================= Mode B: the iPad holds the card =================
      // Saved state (SAVE key): { mode:'ipad', players, maxQ, secret: word, asked:[{k?, q, ans, own?}], guesses:[word],
      //   alive:[word], turn, last }. Items are stored by word and looked up again on resume.
      const byWIn = (S, w) => S.items.find((it) => it.w === w);
      function ipad(players, saved) {
        const setKey = saved ? (saved.set || 'mixed') : pset;
        const S = setOf(setKey), ITEMS = S.items, QS = S.qs;
        const byW = (w) => byWIn(S, w);
        const secret = saved ? byW(saved.secret) : TD.deck(S.deck, ITEMS).next();
        const B = saved
          ? { asked: saved.asked, guesses: saved.guesses.map(byW), alive: saved.alive.map(byW), turn: saved.turn, last: saved.last, maxQ: saved.maxQ || 20, hint: 0, mark: null }
          : { asked: [], guesses: [], alive: ITEMS.slice(), turn: 0, last: null, maxQ, hint: 0, mark: null };
        if (B.last && B.last.guess) B.last.guess = byW(B.last.guess.w || B.last.guess);
        const used = () => B.asked.length + B.guesses.length;
        const save = () => TD.store.set(SAVE, { mode: 'ipad', set: setKey, players, maxQ: B.maxQ, secret: secret.w, asked: B.asked,
          guesses: B.guesses.map((x) => x.w), alive: B.alive.map((x) => x.w), turn: B.turn,
          last: B.last && B.last.guess ? { guess: { w: B.last.guess.w } } : B.last });
        save();
        draw();

        function counterCard() {
          const n = used();
          return h('div', { class: 'card center' },
            h('div', { class: 'tw-count' }, h('div', { class: 'tw-num' }, String(n)), h('div', { class: 'tw-of' }, 'of ' + B.maxQ, h('br'), 'questions')),
            h('div', { class: 'tw-left', style: 'font-weight:800;margin-top:6px' }, 'Still possible: ' + B.alive.length + ' of ' + ITEMS.length),
            h('div', { class: 'tw-bar' }, h('i', { style: 'width:' + (100 * B.alive.length / ITEMS.length) + '%' })));
        }

        function draw() {
          closeSheets();
          if (B.mark) return drawMark();
          TD.clear(root);
          const p = players[B.turn];
          const b = TD.turnBanner(); b.set(p, p.name + "'s turn: ask a question or make a guess"); root.appendChild(b);
          const n = used();
          const left = h('div', { class: 'stack tw-side' }, counterCard());
          if (B.last) left.appendChild(lastPanel());
          else left.appendChild(h('div', { class: 'tw-tip' }, h('span', null, '💡'), h('span', null, 'The iPad has picked one of these things. Think of a yes-or-no question that would fade out about half of them.')));
          left.appendChild(h('div', { class: 'tw-acts tw-wide' },
            h('button', { class: 'btn primary big', onclick: startMark }, '✍️ Our own question'),
            h('button', { class: 'btn ghost big', onclick: askSheet }, '📋 Question list'),
            h('button', { class: 'btn sun big tw-guessbtn', onclick: guessSheet }, '🎯 Make a guess')));
          if (B.alive.length === 1) left.appendChild(h('p', { class: 'center tw-wide', style: 'font-weight:800' }, 'Only one thing is left. Make your guess.'));
          else if (n === B.maxQ - 1) left.appendChild(h('p', { class: 'center tw-wide', style: 'font-weight:800' }, 'One question left. Use it for your guess.'));
          // Pictures ruled out by the last answer fade out now, so everyone sees what the answer did.
          const gone = B.justOut || [];
          B.justOut = null;
          const field = h('div', { class: 'tw-field', 'aria-label': 'Possible things' }, ITEMS.map((it) =>
            h('div', { class: 'tw-it' + (B.alive.includes(it) ? '' : ' out' + (gone.includes(it.w) ? ' gone' : '')), title: it.w }, h('span', { class: 'e' }, it.e), h('span', { class: 'n' }, it.w))));
          root.appendChild(h('div', { class: 'tw-layout tw-ipadlayout' }, left, h('div', { class: 'card' }, field)));
          tour.start([
            { target: () => root.querySelector('.tw-field'), text: 'The iPad has picked one of these things. Find it in ' + B.maxQ + ' questions or fewer.', next: true },
            { target: () => root.querySelector('.tw-acts .btn.ghost'), text: 'Tap Question list, then pick a question. A good one fades out about half the pictures.', wait: 0 },
          ], 'tw-ans');
          if (B.last) tour.part('tw-ans', [
            { target: () => root.querySelector('.tw-last'), text: 'The iPad answered. The faded pictures are out. Your go.', next: true },
          ]);
        }

        // ----- our own question: the team marks which pictures would get Yes (or Sometimes) -----
        function startMark() { B.mark = { m: {}, text: '' }; B.justOut = null; draw(); window.scrollTo(0, 0); }
        function drawMark() {
          TD.clear(root);
          const p = players[B.turn], M = B.mark;
          const b = TD.turnBanner(); b.set(p, p.name + ': say your question, then mark the pictures'); root.appendChild(b);
          const input = h('input', { class: 'field', value: M.text, maxLength: 60, placeholder: 'Type your question (you can skip this)', 'aria-label': 'Your question' });
          input.addEventListener('input', () => { M.text = input.value; });
          const left = h('div', { class: 'stack' },
            h('div', { class: 'card tw-mark-steps' },
              h('div', { class: 'tw-step' },
                h('h3', null, '1. Say your question out loud'),
                h('p', { class: 'small muted' }, 'Any yes-or-no question, like "Is it soft?" or "Would it fit in a school bag?"'),
                input),
              h('div', { class: 'tw-step' },
                h('h3', null, '2. Mark the pictures'),
                h('p', { class: 'small' }, 'Talk it over. Tap every bright picture where the answer is ', h('b', null, 'Yes'), '. Tap it again for ', h('b', null, 'Sometimes'), '. Leave the ', h('b', null, 'No'), ' pictures alone.')),
              h('p', { class: 'small muted tw-step3' }, '3. Tap Ask the iPad. It answers about its secret thing, using your marks.')));
          const cells = [];
          const field = h('div', { class: 'tw-field', 'aria-label': 'Mark the pictures' }, ITEMS.map((it) => {
            if (!B.alive.includes(it)) return h('div', { class: 'tw-it out', title: it.w }, h('span', { class: 'e' }, it.e), h('span', { class: 'n' }, it.w));
            const el = h('button', { class: 'tw-it tw-mk', 'aria-label': it.w, onclick: () => { M.m[it.w] = M.m[it.w] === 'y' ? 's' : M.m[it.w] === 's' ? undefined : 'y'; M.lastTap = it; TD.beep('tick'); paint(); } },
              h('span', { class: 'e' }, it.e), h('span', { class: 'n' }, it.w), h('span', { class: 'mk' }));
            cells.push([it, el]);
            return el;
          }));
          const counts = h('div', { class: 'tw-mcount' });
          // On a phone the names are hidden under the pictures: say which picture the last tap marked.
          const lastMk = h('div', { class: 'tw-lastmk', 'aria-live': 'polite' });
          const askBtn = h('button', { class: 'btn primary', onclick: askOwn }, h('span', { class: 'lg' }, '❔ Ask the iPad'), h('span', { class: 'sm' }, '❔ Ask'));
          const note = h('div', { class: 'small muted' });
          const bar = h('div', { class: 'tw-markbar' }, counts, lastMk,
            h('div', { class: 'tw-actions' },
              h('button', { class: 'btn ghost', onclick: () => { B.alive.forEach((it) => { const v = M.m[it.w]; M.m[it.w] = v === 'y' ? undefined : v === 's' ? 's' : 'y'; }); paint(); } }, h('span', { class: 'lg' }, '⇄ Swap Yes and No'), h('span', { class: 'sm' }, '⇄ Swap')),
              h('button', { class: 'btn ghost', onclick: () => { B.mark = null; draw(); window.scrollTo(0, 0); } }, 'Cancel'),
              askBtn), note);
          function paint() {
            const c = { y: 0, s: 0, n: 0 };
            cells.forEach(([it, el]) => {
              const v = M.m[it.w] || 'n'; c[v]++;
              el.classList.toggle('y', v === 'y'); el.classList.toggle('s', v === 's');
              el.lastChild.textContent = v === 'y' ? '✓' : v === 's' ? '~' : '';
            });
            TD.clear(counts);
            counts.append(h('span', { class: 'lg' }, '✅ Yes ' + c.y + '  ·  〰️ Sometimes ' + c.s + '  ·  ❌ No ' + c.n),
              h('span', { class: 'sm' }, '✅ ' + c.y + '  ·  〰️ ' + c.s + '  ·  ❌ ' + c.n));
            const L = M.lastTap, lv = L && M.m[L.w];
            lastMk.textContent = L ? L.e + ' ' + L.w + ': ' + (lv === 'y' ? '✅ Yes' : lv === 's' ? '〰️ Sometimes' : '❌ No') : 'Tap a picture to mark it.';
            const allSame = Math.max(c.y, c.s, c.n) === B.alive.length;
            askBtn.disabled = allSame;
            note.textContent = allSame
              ? (c.n === B.alive.length ? 'Mark the pictures where the answer is Yes.' : 'Every picture has the same answer, so this question would tell you nothing.')
              : Math.max(c.y, c.n, c.s) <= Math.ceil(B.alive.length / 2) + 1 ? 'Close to half and half. A strong question.' : 'One answer would leave most pictures in. Is there a stronger question?';
          }
          paint();
          root.appendChild(h('div', { class: 'tw-layout tw-marklayout tw-ipadlayout' }, left, h('div', { class: 'card' }, field)));
          root.appendChild(bar);
        }
        function askOwn() {
          const M = B.mark;
          if (used() >= B.maxQ) return;
          const sp = { y: 0, n: 0, s: 0 };
          B.alive.forEach((it) => sp[M.m[it.w] || 'n']++);
          const ans = M.m[secret.w] || 'n';
          // An untyped question is described by its marks, so the trail at the end can still be read.
          const said = (k, label) => {
            const ws = B.alive.filter((it) => M.m[it.w] === k).map((it) => it.w);
            return ws.length ? label + ' for ' + ws.length + ' (' + ws.slice(0, 3).join(', ') + (ws.length > 3 ? '…' : '') + ')' : null;
          };
          const q = M.text.trim() ? '“' + M.text.trim() + '”' : 'Own question: ' + [said('y', 'Yes'), said('s', 'Sometimes')].filter(Boolean).join(', ');
          B.mark = null;
          record({ q, ans, own: true, yes: B.alive.filter((it) => M.m[it.w] === 'y').map((it) => it.w) }, sp, (it) => (M.m[it.w] || 'n') === ans);
        }

        function split(k, pool) {
          const c = { y: 0, n: 0, s: 0 };
          (pool || B.alive).forEach((it) => c[it.a[k]]++);
          return c;
        }
        function lastPanel() {
          const L = B.last;
          if (L.guess) {
            return h('div', { class: 'tw-last' }, h('div', { class: 'small muted' }, 'Guess: is it the ' + L.guess.w + '?'),
              h('div', { class: 'a', style: 'color:#e4572e' }, 'No ' + L.guess.e), h('div', { class: 'small' }, 'One thing ruled out. A wrong guess still uses a question.'));
          }
          const [label, col] = ANS[L.ans];
          const parts = [['y', 'Yes'], ['n', 'No'], ['s', 'Sometimes']].filter(([k]) => L.split[k] > 0).map(([k, nm]) => nm + ' would leave ' + L.split[k]);
          const half = Math.abs(L.split.y - L.split.n) <= Math.max(2, L.before * 0.2);
          return h('div', { class: 'tw-last' },
            h('div', { class: 'small muted' }, L.q),
            h('div', { class: 'a', style: 'color:' + col }, label),
            h('div', null, 'That cut the field from ' + L.before + ' to ' + L.after + '.'),
            h('div', { class: 'small muted' }, parts.join(' · ') + '.'),
            h('div', { class: 'small', style: 'font-weight:800;margin-top:4px' }, half ? 'A good split: close to half and half.' : 'Lopsided: one answer would have left most things in.'));
        }

        function bestQ() {
          let best = null, bestScore = Infinity;
          QS.forEach(([k]) => {
            if (B.asked.some((x) => x.k === k)) return;
            const c = split(k);
            const score = Math.max(c.y, c.n, c.s);
            if (score < bestScore) { best = k; bestScore = score; }
          });
          return best;
        }
        function askSheet() {
          const best = B.hint >= 2 ? bestQ() : null;
          const list = h('div', { class: 'tw-qs' }, QS.map(([k, q]) => {
            const prev = B.asked.find((x) => x.k === k);
            return h('button', { class: 'btn ghost' + (k === best ? ' best' : ''), disabled: !!prev, onclick: () => ask(k, q) },
              q, prev ? h('span', { class: 'ans', style: 'background:' + ANS[prev.ans][1] }, ANS[prev.ans][0]) : null);
          }));
          const hintBox = h('div', { class: 'tw-tip mb' }, h('span', null, '🧢'), h('span', null,
            B.hint === 0 ? 'Need a hint? Tap the button below.' : B.hint === 1 ? 'Look at the pictures that are still bright. Which question would fade out about half of them?' : 'The highlighted question splits the field most evenly.'));
          const hintBtn = B.hint < 2 ? h('button', { class: 'btn ghost mb', onclick: () => { B.hint++; askSheet(); } }, B.hint === 0 ? 'Give me a hint question' : 'Show me the best question') : null;
          sheet(players[B.turn].name + ', choose a question', h('div', null,
            h('p', { class: 'small muted mb' }, 'These are ideas to help. Your own questions work too: close this and tap Our own question.'),
            hintBox, hintBtn, list));
          const b = list.querySelector('.best');
          if (b && b.scrollIntoView) b.scrollIntoView({ block: 'center' });
        }
        function ask(k, q) {
          if (used() >= B.maxQ) return;
          record({ k, q, ans: secret.a[k] }, split(k), (it) => it.a[k] === secret.a[k]);
        }
        function record(entry, sp, keep) {
          closeSheets();
          const before = B.alive.length;
          B.asked.push(entry);
          B.justOut = B.alive.filter((it) => !keep(it)).map((it) => it.w);
          B.alive = B.alive.filter(keep);
          entry.from = before; entry.to = B.alive.length;
          B.last = { q: entry.q, ans: entry.ans, before, after: B.alive.length, split: sp };
          B.hint = 0;
          B.turn = (B.turn + 1) % players.length;
          if (used() >= B.maxQ) return finish(false);
          save();
          draw();
          window.scrollTo(0, 0);
          rollCounts(before);
        }
        // The question count goes up and "Still possible" counts down while the ruled-out pictures fade.
        function rollCounts(before) {
          if (!TD.fx) return;
          sfx('page');
          const num = root.querySelector('.tw-side .tw-num');
          if (num) TD.fx.count(num, used() - 1, used());
          const left = root.querySelector('.tw-side .tw-left');
          if (left) TD.fx.count(left, before, B.alive.length, { format: (v) => 'Still possible: ' + Math.round(v) + ' of ' + ITEMS.length });
          const last = root.querySelector('.tw-last');
          if (last) TD.fx.land(last);
        }
        function guessSheet() {
          const grid = h('div', { class: 'tw-guess' }, B.alive.map((it) => h('button', { class: 'btn ghost', onclick: () => guess(it) }, h('span', null, it.e), it.w)));
          sheet('Which one is it?', h('div', null, h('p', { class: 'muted mb' }, 'Agree as a team, then tap your guess. A wrong guess uses up a question.'), grid));
        }
        function guess(it) {
          closeSheets();
          if (it === secret) return found();
          const before = B.alive.length;
          B.guesses.push(it);
          B.alive = B.alive.filter((x) => x !== it);
          B.justOut = [it.w];
          B.last = { guess: it };
          B.turn = (B.turn + 1) % players.length;
          if (used() >= B.maxQ) return finish(false);
          save();
          draw();
          window.scrollTo(0, 0);
          // Not this one: the picture gives a small shake as it fades out.
          const el = Array.from(root.querySelectorAll('.tw-field .tw-it')).find((x) => x.title === it.w);
          if (el && TD.fx) TD.fx.shake(el, { sound: 'nope' });
          rollCounts(before);
        }
        // Found it: the picture lights up in the field first, then the reveal page and the end card.
        let finding = false;
        function found() {
          if (finding) return;
          const el = Array.from(root.querySelectorAll('.tw-field .tw-it')).find((x) => x.title === secret.w);
          if (!el || !TD.fx || !fxOn()) return finish(true);
          finding = true;
          TD.store.del(SAVE);
          root.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          TD.fx.glowLine([el], '#2a9d8f', { sound: 'win-soft' });
          TD.fx.burst(el, '#2a9d8f');
          pause(900).then(() => { finding = false; if (el.isConnected) finish(true); });
        }
        function finish(won) {
          TD.store.del(SAVE);
          const n = used() + (won ? 1 : 0);
          TD.clear(root);
          const b = TD.turnBanner(); b.set(null, won ? 'Found it' : 'The iPad wins this time'); root.appendChild(b);
          b.style.setProperty('--pc', won ? '#2a9d8f' : '#1f4e5f');
          window.scrollTo(0, 0);
          const msg = won ? 'You found it in ' + n + (n === 1 ? ' question!' : ' questions!') : 'Out of questions.';
          // Each answer with what it did to the field; the biggest cut is in bold. Older saves have no sizes.
          const cuts = B.asked.map((x) => (x.from != null ? x.from - x.to : -1));
          const top = Math.max(0, ...cuts);
          const trail = h('ol', { class: 'small tw-trail', style: 'padding-left:22px' }, B.asked.map((x, i) => h('li', { class: top > 0 && cuts[i] === top ? 'best' : '' },
            x.q + ' ', h('b', { style: 'color:' + ANS[x.ans][1] }, ANS[x.ans][0]),
            x.from != null ? h('span', { class: 'cut' }, ' · ' + x.from + ' → ' + x.to + (top > 0 && cuts[i] === top ? ' (biggest cut)' : '')) : null)));
          root.appendChild(h('div', { class: 'tw-layout' },
            h('div', { class: 'tw-card' }, h('div', { class: 'band', style: 'background-color:#1f4e5f' }, "The iPad's secret"),
              h('div', { class: 'art' }, secret.e), h('div', { class: 'word' }, secret.w)),
            h('div', { class: 'card stack' }, h('h2', null, msg),
              h('p', { class: 'muted' }, won ? 'Look at your questions. Which one cut out the most things?' : 'Look at your questions. Which one would you swap for a better split?'),
              B.asked.length ? trail : null,
              h('p', { class: 'tw-tip' }, h('span', null, '🔢'), h('span', null, 'Something to think about: there are ' + ITEMS.length + ' things. If every question cut the field exactly in half, how many questions would leave just one? (Try it: ' + ITEMS.length + ', then about ' + Math.round(ITEMS.length / 2) + ', then…)')),
              againRow(players, (ps) => ipad(ps)))));
          // The team plays against the iPad's secret: no winner among the players, so no tally.
          TD.gameOver({ title: msg, sub: won ? 'It was the ' + secret.w + ' ' + secret.e : 'It was the ' + secret.w + ' ' + secret.e + '. Try questions that split the field in half.', color: won ? '#2a9d8f' : '#1f4e5f', coop: true, peekLabel: '👀 Look back at our questions' });
        }
      }

      // Resume a game in progress, if there is one.
      const saved = TD.store.get(SAVE, null);
      if (saved && saved.players && (saved.mode === 'person' ? saved.scores : saved.secret && byWIn(setOf(saved.set), saved.secret))) {
        TD.clear(root);
        const what = saved.mode === 'person'
          ? 'A person holds the card. Round ' + Math.min(saved.turn + 1, saved.total) + ' of ' + saved.total + '. ' + saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(' · ')
          : 'The iPad holds the card. ' + (saved.asked.length + saved.guesses.length) + ' of ' + (saved.maxQ || 20) + ' questions used, ' + saved.alive.length + ' things still possible.';
        root.appendChild(h('div', { class: 'setup card center' },
          h('h2', null, 'Continue your game?'),
          h('p', null, what),
          h('button', { class: 'btn primary big', onclick: () => (saved.mode === 'person' ? person(saved.players, saved) : ipad(saved.players, saved)) }, 'Continue'),
          h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game')));
      } else {
        setup();
      }
      return () => { closeSheets(); tour.stop(); };
    },
  });
})();
