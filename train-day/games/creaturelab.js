// games/creaturelab.js — Creature Lab: spin for parts, everyone draws the creature on paper, each player presents it
// and the others ask field-scientist questions. Named creatures go into the Creature Book.
// Levels: Starter (head + body), Full (head, body, legs, power, home), Make your own (design for a habitat card and
// explain how each part meets a challenge). Game: TD.store 'creaturelab:game'. Book: 'creaturelab:book'.
(function () {
  'use strict';

  // [emoji, name, name start, name end] — the start and end make names like Owl + fish = Owlfish
  const ANIMALS = [
    ['🦉', 'an owl', 'Owl', 'owl'], ['🦅', 'an eagle', 'Eag', 'eagle'], ['🦁', 'a lion', 'Li', 'lion'], ['🐘', 'an elephant', 'Ele', 'phant'],
    ['🐊', 'a crocodile', 'Croco', 'dile'], ['🐸', 'a frog', 'Frog', 'frog'], ['🦜', 'a parrot', 'Par', 'rot'], ['🦒', 'a giraffe', 'Gira', 'raffe'],
    ['🦈', 'a shark', 'Shar', 'shark'], ['🐰', 'a rabbit', 'Rab', 'bit'], ['🐱', 'a cat', 'Cat', 'cat'], ['🐫', 'a camel', 'Cam', 'mel'],
    ['🦊', 'a fennec fox', 'Fen', 'fox'], ['🐐', 'a goat', 'Goa', 'goat'], ['🐙', 'an octopus', 'Octo', 'pus'], ['🦏', 'a rhino', 'Rhi', 'no'],
    ['🦛', 'a hippo', 'Hip', 'po'], ['🦇', 'a bat', 'Bat', 'bat'], ['🦎', 'a lizard', 'Liz', 'zard'], ['🐍', 'a snake', 'Sna', 'snake'],
    ['🦩', 'a flamingo', 'Flami', 'mingo'], ['🐧', 'a penguin', 'Pen', 'guin'], ['🐴', 'a horse', 'Hor', 'horse'], ['🐷', 'a pig', 'Pig', 'pig'],
    ['🐢', 'a tortoise', 'Tor', 'toise'], ['🐬', 'a dolphin', 'Dol', 'phin'], ['🐒', 'a monkey', 'Mon', 'key'], ['🦔', 'a hedgehog', 'Hedge', 'hog'],
    ['🐝', 'a bee', 'Bee', 'bee'], ['🐟', 'a fish', 'Fish', 'fish'], ['🦓', 'a zebra', 'Ze', 'bra'], ['🐻‍❄️', 'a polar bear', 'Polar', 'bear'],
    ['🦌', 'a deer', 'Dee', 'deer'], ['🐌', 'a snail', 'Snai', 'snail'], ['🦦', 'an otter', 'Ot', 'otter'], ['🐼', 'a panda', 'Pan', 'da'],
  ];
  const LEGS = [
    ['🦘', 'a kangaroo', 'big jumps'], ['🕷️', 'a spider', 'eight legs'], ['🐙', 'an octopus', 'eight arms'], ['🐴', 'a horse', 'hooves'],
    ['🦆', 'a duck', 'webbed feet'], ['🐔', 'a chicken', 'two scratchy feet'], ['🐘', 'an elephant', 'thick strong legs'], ['🦎', 'a gecko', 'sticky toes'],
    ['🦀', 'a crab', 'sideways walking'], ['🦩', 'a flamingo', 'long thin legs'], ['🦗', 'a grasshopper', 'spring legs'], ['🐫', 'a camel', 'wide padded feet'],
    ['🐟', 'a fish', 'fins, no legs'], ['🐍', 'a snake', 'no legs at all'], ['🐸', 'a frog', 'long jumping legs'], ['🦍', 'a gorilla', 'strong arms'],
    ['🐻', 'a bear', 'big clawed paws'], ['🐧', 'a penguin', 'short waddling legs'], ['🐛', 'a caterpillar', 'many tiny legs'], ['🐐', 'a goat', 'climbing hooves'],
  ];
  const POWERS = [
    ['💡', 'glows in the dark'], ['🎨', 'changes colour'], ['👀', 'sees behind itself'], ['💤', 'sleeps all winter'], ['🌊', 'breathes underwater'],
    ['🌬️', 'glides on the wind'], ['💧', 'stores water in its body'], ['👅', 'has a long sticky tongue'], ['👂', 'hears tiny sounds far away'], ['⛱️', 'makes its own shade'],
    ['⛏️', 'digs very fast'], ['🏜️', 'hides in sand'], ['⚽', 'rolls into a ball'], ['🎵', 'sings to talk to friends'], ['👃', 'smells food from far away'],
    ['🧗', 'climbs walls'], ['🕸️', 'spins silk'], ['🎈', 'puffs up like a balloon'], ['💨', 'runs very fast'], ['🐚', 'hides in a shell'],
    ['🔦', 'shines a light'], ['🧭', 'never gets lost'], ['👜', 'carries babies in a pouch'], ['🖋️', 'squirts ink'], ['🦎', 'grows back a lost tail'],
    ['❄️', 'never feels cold'], ['🔥', 'never feels hot'], ['🤫', 'moves without a sound'], ['🌈', 'has see-through skin'], ['🪞', 'copies any sound'],
  ];
  // [emoji, name, what it is like, three challenges, Morocco?, short name for creature names]
  const HOMES = [
    ['🏜️', 'the Sahara desert', 'Hot sand dunes in Morocco', ['Hot days and cold nights', 'Very little water', 'Soft sand that slips'], true, 'Desert'],
    ['🏔️', 'the Atlas mountains', 'High snowy peaks in Morocco', ['Snow and freezing winters', 'Steep rocky slopes', 'Little food in winter'], true, 'Mountain'],
    ['🌊', 'the Atlantic coast', 'Morocco’s windy western shore', ['Strong wind and waves', 'Salty water', 'Tides that come and go'], true, 'Coast'],
    ['🌴', 'a desert oasis', 'A pool and palm trees in the desert', ['Many animals come to drink', 'Hot sun all day', 'Desert all around'], true, 'Oasis'],
    ['🌳', 'an argan forest', 'Spiky trees with goats in the branches', ['Spiky branches', 'Dry, hot summers', 'Goats eat everything'], true, 'Argan'],
    ['🧱', 'the rooftops of an old city', 'Towers and flat roofs above busy streets', ['Busy, noisy streets below', 'Hot flat roofs', 'Very few plants'], true, 'Rooftop'],
    ['🌲', 'a cedar forest', 'Tall trees in the Middle Atlas', ['Cold, snowy winters', 'Very tall trees', 'Food hidden under snow'], true, 'Cedar'],
    ['🌿', 'a rainforest', 'Wet, warm and green', ['Rain almost every day', 'Dark under the leaves', 'Lots of hungry animals'], false, 'Jungle'],
    ['🧊', 'the Arctic ice', 'Frozen sea near the North Pole', ['Freezing cold', 'Everything is white', 'Months of darkness'], false, 'Ice'],
    ['🐟', 'the deep ocean', 'Far down where no light reaches', ['Totally dark', 'Very cold water', 'Food is hard to find'], false, 'Deep-sea'],
    ['🐠', 'a coral reef', 'Warm shallow sea full of fish', ['Lots of hungry fish', 'Bright colours everywhere', 'Strong currents'], false, 'Reef'],
    ['🦓', 'a grassy savanna', 'Wide plains with a few trees', ['Long dry season', 'Few places to hide', 'Fast hunters'], false, 'Savanna'],
    ['🐸', 'a pond', 'Still water with reeds', ['Half water, half land', 'Herons hunting from above', 'Ice in winter'], false, 'Pond'],
    ['🦇', 'a deep cave', 'Rock tunnels under a hill', ['No light at all', 'No plants grow', 'Cold, damp walls'], false, 'Cave'],
    ['🌋', 'a volcano island', 'A hot island far out at sea', ['Hot rocks', 'Far from other land', 'Ash falls from the sky'], false, 'Island'],
    ['🚂', 'a long-distance train', 'A train that never stops for long', ['Always shaking', 'Tunnels go dark', 'Crumbs are the only food'], false, 'Train'],
  ];
  // Field-scientist questions: [topic emoji, question, answer starter, starter level?]
  const QUESTIONS = [
    ['🍽️', 'What does it eat?', 'It eats … because …', 1], ['🍽️', 'How does it find its food?', 'It finds food by …', 1],
    ['💧', 'How does it drink? Where does it find water?', 'It drinks … from …', 0], ['🛡️', 'What might try to eat it? How does it stay safe?', 'It stays safe by …', 1],
    ['🏠', 'How does its body help it live in its home?', 'Its … helps it … ', 0], ['☀️', 'How does it stay cool on a hot day?', 'It stays cool by …', 0],
    ['❄️', 'How does it stay warm on a cold night?', 'It stays warm because …', 0], ['😴', 'Where does it sleep?', 'It sleeps in … so that …', 1],
    ['🏃', 'How does it move around?', 'It moves by …', 1], ['🔊', 'What sound does it make? What does the sound mean?', 'It says … when …', 1],
    ['👪', 'How does it find its family?', 'It finds them by …', 0], ['📏', 'How big is it? Bigger than a cat?', 'It is as big as …', 1],
    ['✨', 'What does its special power help it do?', 'Its power helps it …', 0], ['⭐', 'Which part of its body is most useful? Why?', 'The most useful part is … because …', 1],
    ['🚫', 'What is one thing it cannot do?', 'It cannot … because …', 1], ['🥚', 'How do its babies grow up?', 'Its babies …', 0],
    ['🧳', 'What would happen if it moved to a different home?', 'If it moved to …, it would …', 0], ['🌙', 'Is it awake in the day or at night? Why?', 'It is awake at … because …', 1],
    ['🫥', 'How does it hide?', 'It hides by …', 1], ['🤝', 'Who are its friends where it lives?', 'Its friend is … because …', 1],
    ['⛈️', 'What does it do in a storm?', 'In a storm it …', 1], ['👁️', 'How does it keep sand, water or snow out of its eyes?', 'It keeps its eyes safe with …', 0],
    ['🍼', 'What did it eat when it was a baby?', 'When it was a baby it ate …', 1], ['🗺️', 'How far does it travel in a day?', 'It travels … because …', 0],
  ];
  const ADAPT_PARTS = [['👂', 'ears'], ['🦶', 'feet'], ['🧥', 'fur or skin'], ['👁️', 'eyes'], ['👃', 'nose'], ['🦷', 'mouth or teeth'],
    ['🐾', 'claws'], ['🎨', 'colour'], ['🐚', 'shell'], ['🦎', 'tail'], ['🦋', 'wings'], ['💧', 'a water store'], ['🧠', 'the way it behaves'], ['✨', 'a special power']];
  // Real animals for the debrief. [emoji or svg, name, where, fact, question]
  const STORK = '<svg viewBox="0 0 60 60" width="1em" height="1em" aria-hidden="true"><path d="M30 40 L27 58 M34 40 L37 58" stroke="#d9452b" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="32" cy="32" rx="14" ry="9" fill="#fff" stroke="#23303a" stroke-width="2"/><path d="M38 28 Q48 32 46 38 Q40 36 36 34Z" fill="#23303a"/><path d="M22 30 Q16 18 18 10" stroke="#23303a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M22 30 Q16 18 18 10" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="18" cy="9" r="4" fill="#fff" stroke="#23303a" stroke-width="2"/><path d="M15 9 L3 13" stroke="#d9452b" stroke-width="3" stroke-linecap="round"/><circle cx="18.5" cy="8" r="1" fill="#23303a"/></svg>';
  const REAL = {
    camel: ['🐫', 'Dromedary camel', 'The Sahara', 'Its hump stores fat, not water. Two rows of eyelashes and nostrils it can close keep the sand out. Wide, padded feet stop it sinking into sand.', 'Which part of your creature does a job like the camel’s feet?'],
    fennec: ['🦊', 'Fennec fox', 'The Sahara', 'The smallest fox in the world, with the biggest ears for its size. The ears let out heat and hear insects moving under the sand. Fur on its feet protects them from hot sand.', 'Does your creature have a part that helps it stay cool?'],
    stork: [STORK, 'White stork', 'Morocco’s old cities and fields', 'White storks build huge nests on old walls and towers, as in Marrakech and Rabat. Long legs and a long bill help them catch frogs and insects in wet fields. Many fly between Europe and Africa every year.', 'Where would your creature build its home?'],
    macaque: ['🐒', 'Barbary macaque', 'The Atlas mountains', 'The only wild monkey in North Africa. Thick fur keeps it warm in the snowy cedar forests of the Middle Atlas.', 'How does your creature stay warm?'],
    ibis: ['🐦', 'Northern bald ibis', 'The Atlantic coast', 'Most of the wild ones in the world live on Morocco’s Atlantic coast, near Agadir. They nest on sea cliffs and use their long curved bills to find insects in the ground.', 'What would your creature use to find food in the ground?'],
  };
  const SLOTS = {
    head: { label: 'Head of', color: '#e07a2e' }, body: { label: 'Body of', color: '#2a6f97' }, legs: { label: 'Legs of', color: '#5f8a2a' },
    power: { label: 'Special power', color: '#7b5ea7' }, home: { label: 'Lives in', color: '#b23a6b' },
  };
  const LEVELS = [
    { id: 'starter', step: 'Starter', name: '2 parts', icon: '🧪', line: 'Head and body. Quick to draw.', parts: ['head', 'body'] },
    { id: 'full', step: 'Bigger', name: '5 parts', icon: '🔬', line: 'Head, body, legs, a power and a home.', parts: ['head', 'body', 'legs', 'power', 'home'] },
    { id: 'own', step: 'Make your own', name: 'Design for a home', icon: '🧬', line: 'Pick a home. Design a creature that can live there.', parts: [] },
  ];
  const GUIDE_PARTS = { head: 0, body: ANIMALS.findIndex((a) => a[1] === 'a fish') };

  const noArt = (t) => t.replace(/^(a|an|the)\s+/i, '');
  // Book entries for the cross-game shelf: date in ms (old entries: from the id 'c' + 8 base-36 digits), a small
  // specimen picture, and the photo of the paper drawing when there is one.
  const bookDate = (b) => b.t || (/^c[0-9a-z]{8}/.test(b.id || '') ? parseInt(b.id.slice(1, 9), 36) : undefined);
  const specSvg = (parts) => {
    const e = (parts && parts.head != null && ANIMALS[parts.head] && ANIMALS[parts.body]) ? [ANIMALS[parts.head][0], ANIMALS[parts.body][0], parts.legs != null && LEGS[parts.legs] ? LEGS[parts.legs][0] : '']
      : [parts && parts.home != null && HOMES[parts.home] ? HOMES[parts.home][0] : '🧬', '✏️', ''];
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" role="img" aria-label="A creature"><rect width="120" height="140" rx="16" fill="#eaf3ec" stroke="#b9d3c3" stroke-width="2"/>' +
      '<text x="60" y="58" text-anchor="middle" font-size="42">' + e[0] + '</text><text x="60" y="104" text-anchor="middle" font-size="44">' + e[1] + '</text>' +
      (e[2] ? '<text x="60" y="132" text-anchor="middle" font-size="24">' + e[2] + '</text>' : '') + '</svg>';
  };
  const partText = (k, i) => {
    if (k === 'head' || k === 'body') return ANIMALS[i][1];
    if (k === 'legs') return LEGS[i][1];
    if (k === 'power') return POWERS[i][1];
    return HOMES[i][1];
  };
  const partEmoji = (k, i) => (k === 'head' || k === 'body' ? ANIMALS[i][0] : k === 'legs' ? LEGS[i][0] : k === 'power' ? POWERS[i][0] : HOMES[i][0]);
  const poolSize = (k) => (k === 'head' || k === 'body' ? ANIMALS.length : k === 'legs' ? LEGS.length : k === 'power' ? POWERS.length : HOMES.length);

  // Example drawing of an Owlfish (the guided round and the rule book).
  const OWLFISH = `<svg viewBox="0 0 220 140" style="display:block;width:100%;max-width:260px;height:auto;margin:6px auto" role="img" aria-label="A quick pencil drawing of an Owlfish: a fish body with an owl head">
    <g fill="none" stroke="#3a3f44" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M70 78 Q110 40 160 70 Q170 76 160 84 Q110 112 70 86 Z"/><path d="M160 76 L196 54 L190 78 L198 102 Z"/>
      <path d="M100 88 Q112 100 124 90"/><path d="M118 62 Q128 48 140 62"/>
      <circle cx="58" cy="70" r="30"/><circle cx="48" cy="66" r="9"/><circle cx="70" cy="66" r="9"/>
      <path d="M58 74 L54 82 L62 82 Z"/><path d="M34 44 L40 30 L48 42"/><path d="M70 42 L78 30 L82 46"/>
      <path d="M86 58 Q96 52 104 60" stroke-dasharray="3 5"/>
    </g>
    <circle cx="48" cy="66" r="3" fill="#3a3f44"/><circle cx="70" cy="66" r="3" fill="#3a3f44"/>
  </svg>`;
  const reelSvg = (x, y, lab, col, e, t) => `<g transform="translate(${x} ${y})"><rect width="96" height="104" rx="12" fill="#fff" stroke="#23303a" stroke-width="2"/>` +
    `<path d="M0 12 a12 12 0 0 1 12 -12 h72 a12 12 0 0 1 12 12 v8 h-96z" fill="${col}"/><text x="48" y="14" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${lab}</text>` +
    `<text x="48" y="62" text-anchor="middle" font-size="30">${e}</text><text x="48" y="90" text-anchor="middle" font-size="11" font-weight="800" fill="#23303a">${t}</text></g>`;
  const DIAGRAM = `<svg class="rd-creaturelab" style="display:block;width:100%;max-width:400px;height:auto;margin:10px auto;background:#fffdf8;border:2px solid #e4dccd;border-radius:14px" viewBox="0 0 340 200" role="img" aria-label="The lab machine shows head of an owl and body of a fish. A question card asks what does it eat?">
    <rect x="12" y="12" width="222" height="128" rx="16" fill="#1f4e5f"/>
    ${reelSvg(22, 24, 'HEAD OF', '#e07a2e', '🦉', 'an owl')}${reelSvg(128, 24, 'BODY OF', '#2a6f97', '🐟', 'a fish')}
    <g transform="translate(242 22)"><rect width="90" height="112" rx="12" fill="#fff8e3" stroke="#d9b14a" stroke-width="2"/><text x="45" y="30" text-anchor="middle" font-size="22">🍽️</text>
    <text x="45" y="58" text-anchor="middle" font-size="10" font-weight="800" fill="#23303a">What does</text><text x="45" y="72" text-anchor="middle" font-size="10" font-weight="800" fill="#23303a">it eat?</text>
    <text x="45" y="94" text-anchor="middle" font-size="7.5" font-weight="700" fill="#66707a">It eats …</text><text x="45" y="104" text-anchor="middle" font-size="7.5" font-weight="700" fill="#66707a">because …</text></g>
    <text x="170" y="166" text-anchor="middle" font-size="12" font-weight="800" fill="#23303a">Everyone draws it. Then each one presents.</text>
    <text x="170" y="186" text-anchor="middle" font-size="11" font-weight="700" fill="#66707a">“My Owlfish eats moths. Its owl eyes see at night.”</text>
  </svg>`;

  TD.register({
    id: 'creaturelab',
    title: 'Creature Lab',
    icon: '🦎',
    kind: 'table',
    coop: true,
    players: '2–3',
    time: '15–30 min',
    needs: 'paper and pencils',
    blurb: 'Spin for a head, a body and a home. Draw the creature, then answer the scientists’ questions.',
    skills: ['creativity', 'words', 'logic'],
    // Creature Book entries for the cross-game "Made on the train" shelf. Reads the saved book; no mount needed.
    made: () => (TD.store.get('creaturelab:book', []) || []).filter((b) => b && b.id && b.parts).map((b) => ({ key: b.id, title: b.name, by: b.by, date: bookDate(b), svg: specSvg(b.parts), img: b.photo || undefined })),
    coach: [
      'Look at the home. What is hard about living there?',
      'Which part of your creature helps with that? How?',
      'What would happen to your creature in a different home?',
      'Think of a real animal from that home. What does its body have?',
      'Ask a “why” question about the other creature, not just a “what”.',
      'Is there a part that does two jobs?',
    ],
    debrief: [
      'Which creature would really survive in its home? Why?',
      'How were your drawings different, from the same parts?',
      'Which question was the hardest to answer? Why?',
      'Which real animal has a body part like one of yours?',
      'If you could change one part of your creature, which would it be?',
    ],
    rules: `
    <h3>Goal</h3><p class="goal">Invent a creature and explain how its body helps it live.</p>
    <h3>Setting up</h3><p>Each player needs paper and a pencil. Put the iPad in the middle.</p>
    <h3>On your turn</h3>
    <ol>
      <li><b>Spin</b> the lab machine. It picks the parts of a new creature.</li>
      <li><b>Draw</b> the creature on your own paper. Everyone draws the same parts.</li>
      <li><b>Present</b> your drawing. Say its name and where it lives.</li>
      <li><b>Answer</b> the scientist questions the others read out.</li>
      <li><b>Name</b> it and save it in the Creature Book. You can add a photo of the drawing.</li>
    </ol>
    <h3>How to win</h3><p class="win">Everyone wins when every creature has a name, a home and a good answer.</p>
    <h3>Picture</h3>${DIAGRAM}
    ${OWLFISH}
    <hr>
    <h3>Levels</h3>
    <ul>
      <li><b>Starter:</b> two parts, a head and a body.</li>
      <li><b>Bigger:</b> five parts. Legs, a special power and a home join in.</li>
      <li><b>Make your own:</b> pick a home card. It has three challenges. Design a creature that solves each one, then explain it part by part.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Quick drawings are fine. Labels help: write “big ears” with an arrow.</li>
      <li>Answer like a scientist: “It has … so that it can …”.</li>
      <li>One re-spin per round, for the part you like least.</li>
      <li>The timer is optional. Three minutes is usually enough.</li>
    </ul>
    <h3>Head start</h3>
    <p>Grown-ups never use “A different question”. Shakti may use it once on her turn. Grown-ups must name a real animal with a part like theirs.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Draw with your other hand for a funny round.</li>
      <li>Swap drawings and present someone else’s creature.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Scientists who find a new animal draw it, name it and describe where it lives. Old stories are full of mixed creatures too, like the griffin: an eagle’s head on a lion’s body.</p>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-creaturelab')) {
        document.head.appendChild(h('style', { id: 'css-creaturelab' }, `
  .game-creaturelab .cl-goal { font-size: 1.2rem; font-weight: 800; text-align: center; margin: 4px 0 14px; }
  .game-creaturelab .cl-levels { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
  .game-creaturelab .cl-level { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; padding: 12px 14px; min-height: 96px; border-radius: 16px; border: 3px solid var(--line); background: #fff; box-shadow: 0 4px 0 var(--line); color: var(--ink); }
  .game-creaturelab .cl-level .st { font-size: .75rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
  .game-creaturelab .cl-level b { font-size: 1.1rem; }
  .game-creaturelab .cl-level span.l { font-size: .9rem; color: var(--muted); line-height: 1.3; }
  .game-creaturelab .cl-level.on { border-color: var(--rail); background: #e9f1f4; box-shadow: 0 4px 0 var(--rail); }
  .game-creaturelab .cl-machine { background: linear-gradient(180deg, #2c6276, #1f4e5f); border-radius: 22px; padding: 14px; box-shadow: 0 6px 0 #163a47, inset 0 2px 0 rgba(255,255,255,.15); position: relative; }
  .game-creaturelab .cl-machine::before { content: ''; position: absolute; left: 18px; right: 18px; top: 6px; height: 4px; border-radius: 2px; background: repeating-linear-gradient(90deg, #f2b632 0 10px, transparent 10px 18px); opacity: .7; }
  .game-creaturelab .cl-reels { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 10px; margin-top: 8px; }
  .game-creaturelab .cl-reel { background: #fff; border-radius: 14px; border: 3px solid #163a47; overflow: hidden; display: flex; flex-direction: column; align-items: center; text-align: center; min-height: 150px; position: relative; }
  .game-creaturelab .cl-reel .lab { width: 100%; color: #fff; font-weight: 800; font-size: .72rem; letter-spacing: .08em; text-transform: uppercase; padding: 5px 2px; }
  .game-creaturelab .cl-reel .e { font-size: 3rem; line-height: 1; margin: 12px 0 6px; }
  .game-creaturelab .cl-reel .t { font-weight: 800; font-size: 1rem; line-height: 1.15; padding: 0 6px 10px; }
  .game-creaturelab .cl-reel .t small { display: block; font-weight: 700; color: var(--muted); font-size: .78rem; }
  .game-creaturelab .cl-reel .re { border: 0; background: #f2ead9; border-radius: 10px; font-weight: 800; font-size: .8rem; min-height: 40px; margin: 0 6px 8px; padding: 4px 8px; color: var(--ink); }
  .game-creaturelab .cl-lever { display: block; margin: 0; min-height: 64px; font-size: 1.25rem; }
  .game-creaturelab .cl-made-row { display: flex; align-items: center; justify-content: center; gap: 18px; margin-top: 12px; }
  .game-creaturelab .cl-made { width: 78px; height: 96px; }
  .td-fx-token.cl-tok { background: none; box-shadow: none; border-radius: 0; display: flex; align-items: center; justify-content: center; font-size: 34px; line-height: 1; }
  .game-creaturelab .glow { animation: cl-glow 1.4s ease-in-out infinite; }
  @keyframes cl-glow { 0%, 100% { box-shadow: 0 3px 0 var(--rail), 0 0 0 0 rgba(242,182,50,0); } 50% { box-shadow: 0 3px 0 var(--rail), 0 0 0 10px rgba(242,182,50,.6); } }
  .game-creaturelab .cl-status { font-size: 1.15rem; font-weight: 800; text-align: center; min-height: 3.2em; display: flex; align-items: center; justify-content: center; margin: 8px 0; }
  .game-creaturelab .cl-recipe { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin: 6px 0 10px; }
  .game-creaturelab .cl-chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 999px; font-weight: 800; background: color-mix(in srgb, var(--kc) 14%, white); border: 2px solid color-mix(in srgb, var(--kc) 45%, white); }
  .game-creaturelab .cl-chip small { color: var(--muted); font-weight: 800; }
  .game-creaturelab .cl-q { perspective: 900px; width: min(440px, 100%); height: 210px; margin: 6px auto; }
  .game-creaturelab .cl-q-in { position: relative; width: 100%; height: 100%; transition: transform .55s; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; }
  .game-creaturelab .cl-q.up .cl-q-in { transform: rotateY(180deg); }
  .game-creaturelab .cl-q-f { position: absolute; inset: 0; border-radius: 18px; border: 3px solid var(--ink); box-shadow: 0 6px 0 var(--ink); backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 14px; }
  .game-creaturelab .cl-q-back { background: repeating-linear-gradient(45deg, #2a6f97 0 12px, #3b7fa6 12px 24px); color: #fff; font-weight: 800; letter-spacing: .1em; }
  .game-creaturelab .cl-q-back span { font-size: 3rem; letter-spacing: 0; }
  .game-creaturelab .cl-q-front { background: #fff8e3; transform: rotateY(180deg); border-color: #b9860f; box-shadow: 0 6px 0 #b9860f; }
  .game-creaturelab .cl-q-front .tp { font-size: 2rem; }
  .game-creaturelab .cl-q-front .qq { font-size: 1.35rem; font-weight: 800; line-height: 1.25; margin: 4px 0 8px; }
  .game-creaturelab .cl-q-front .aa { font-size: .95rem; font-weight: 700; color: var(--muted); }
  .game-creaturelab .cl-q.glowq .cl-q-back { animation: cl-glow2 1.4s ease-in-out infinite; }
  @keyframes cl-glow2 { 0%, 100% { box-shadow: 0 6px 0 var(--ink), 0 0 0 0 rgba(242,182,50,0); } 50% { box-shadow: 0 6px 0 var(--ink), 0 0 0 12px rgba(242,182,50,.6); } }
  .game-creaturelab button.cl-q { border: 0; background: none; padding: 0; display: block; }
  .game-creaturelab .cl-ex { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 14px; padding: 10px 14px; margin: 8px auto; max-width: 560px; font-weight: 700; }
  .game-creaturelab .cl-guide { background: #fff3cf; border: 2px solid #e0b94a; border-radius: 14px; padding: 10px 14px 14px; }
  .game-creaturelab .cl-guide-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px; }
  .game-creaturelab .cl-guide-n { background: #e0b94a; color: #3b2a00; border-radius: 8px; padding: 2px 8px; font-size: .85rem; font-weight: 800; }
  .game-creaturelab .cl-guide .cl-ex { background: #fffdf6; }
  @media (prefers-reduced-motion: reduce) { .game-creaturelab .glow, .game-creaturelab .cl-q.glowq .cl-q-back { animation: none; box-shadow: 0 0 0 5px rgba(242,182,50,.7); } }
  .game-creaturelab .cl-names { display: grid; gap: 8px; max-width: 560px; margin: 0 auto; }
  .game-creaturelab .cl-opt { min-height: 56px; padding: 10px 16px; border-radius: 14px; border: 3px solid var(--line); background: #fff; font-weight: 800; font-size: 1.1rem; text-align: left; color: var(--ink); box-shadow: 0 3px 0 var(--line); display: flex; align-items: center; gap: 10px; }
  .game-creaturelab .cl-opt.on { border-color: var(--rail); background: #e9f1f4; box-shadow: 0 3px 0 var(--rail); }
  .game-creaturelab .cl-opt.glow { border-color: var(--sun); }
  .game-creaturelab .cl-opt small { display: block; font-weight: 700; color: var(--muted); font-size: .85rem; }
  .game-creaturelab .cl-spec { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; width: 86px; height: 104px; border-radius: 14px; background: radial-gradient(circle at 50% 35%, #ffffff, #e6f0e9); border: 2px solid #b9d3c3; flex: none; line-height: 1; }
  .game-creaturelab .cl-spec .h { font-size: 2rem; }
  .game-creaturelab .cl-spec .b { font-size: 2.1rem; margin-top: -6px; }
  .game-creaturelab .cl-spec .l { font-size: 1.2rem; margin-top: -4px; }
  .game-creaturelab .cl-spec.big { width: 140px; height: 168px; }
  .game-creaturelab .cl-spec.big .h { font-size: 3.4rem; } .game-creaturelab .cl-spec.big .b { font-size: 3.6rem; } .game-creaturelab .cl-spec.big .l { font-size: 2rem; }
  .game-creaturelab .cl-book-item { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 10px; border: 2px solid var(--line); border-radius: 16px; background: #fff; box-shadow: 0 3px 0 var(--line); }
  .game-creaturelab .cl-book-item + .cl-book-item { margin-top: 8px; }
  .game-creaturelab .cl-book-item b { display: block; font-size: 1.1rem; }
  .game-creaturelab .cl-page { background: #fffdf6; border: 3px solid var(--ink); border-radius: 20px; box-shadow: 0 6px 0 var(--ink); padding: 20px; }
  .game-creaturelab .cl-page h2 { font-size: 1.8rem; margin: 6px 0 2px; }
  .game-creaturelab .cl-page .grid { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; justify-content: center; }
  .game-creaturelab .cl-page ul { list-style: none; padding: 0; }
  .game-creaturelab .cl-page li { padding: 6px 0; border-top: 1px solid var(--line); font-weight: 700; }
  .game-creaturelab .cl-home-card { display: flex; gap: 14px; align-items: center; background: #fff; border: 3px solid #b23a6b; border-radius: 18px; padding: 14px; box-shadow: 0 5px 0 #b23a6b; max-width: 600px; margin: 0 auto; }
  .game-creaturelab .cl-home-card .e { font-size: 3.4rem; }
  .game-creaturelab .cl-home-card b { font-size: 1.3rem; display: block; }
  .game-creaturelab .cl-home-card ol { margin: 6px 0 0 20px; font-weight: 700; }
  .game-creaturelab .cl-homes { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
  .game-creaturelab .cl-parts { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 8px; }
  .game-creaturelab .cl-part { min-height: 52px; border-radius: 12px; border: 2px solid var(--line); background: #fff; font-weight: 800; padding: 6px 10px; text-align: left; color: var(--ink); }
  .game-creaturelab .cl-part.on { border-color: var(--pc, var(--rail)); background: color-mix(in srgb, var(--pc, var(--rail)) 14%, white); }
  .game-creaturelab .cl-ch { font-weight: 800; font-size: 1.15rem; margin: 4px 0 8px; }
  .game-creaturelab .cl-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; }
  .game-creaturelab .cl-fact { background: #fff; border: 2px solid var(--line); border-radius: 16px; padding: 12px 14px; box-shadow: 0 3px 0 var(--line); }
  .game-creaturelab .cl-fact .fe { font-size: 2.6rem; line-height: 1; }
  .game-creaturelab .cl-fact b { display: block; font-size: 1.1rem; margin-top: 4px; }
  .game-creaturelab .cl-fact .wh { font-size: .85rem; font-weight: 800; color: var(--muted); }
  .game-creaturelab .cl-fact p { font-size: .95rem; margin-top: 4px; }
  .game-creaturelab .cl-fact .q { font-weight: 800; color: var(--rail); }
  .game-creaturelab .cl-saved { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 8px; }
  .game-creaturelab .cl-saved .cl-chip { --kc: var(--pc); }
  .game-creaturelab .cl-q:not(.up) .cl-q-front { visibility: hidden; }
  .game-creaturelab .cl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(165px, 1fr)); gap: 12px; }
  .game-creaturelab .cl-tile { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 10px 12px; border: 2px solid var(--line); border-radius: 16px; background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); text-align: center; min-width: 0; }
  .game-creaturelab .cl-tile .pic { width: 100%; aspect-ratio: 1; border-radius: 12px; overflow: hidden; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 35%, #ffffff, #e6f0e9); }
  .game-creaturelab .cl-tile .pic img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .game-creaturelab .cl-tile .pic .cl-spec { border: 0; background: none; }
  .game-creaturelab .cl-tile .pic .cl-spec.big { width: 100%; height: 100%; }
  .game-creaturelab .cl-tile b { font-size: 1.05rem; line-height: 1.2; overflow-wrap: anywhere; }
  .game-creaturelab .cl-tile small { color: var(--muted); font-weight: 700; }
  .game-creaturelab .cl-photo { display: block; width: auto; max-width: min(100%, 480px); max-height: 60vh; border-radius: 14px; border: 3px solid var(--ink); margin: 10px auto 0; }
  .game-creaturelab .cl-thumb { width: 84px; height: 84px; object-fit: cover; border-radius: 10px; border: 2px solid var(--ink); }
  .game-creaturelab .cl-photo-row { display: flex; gap: 10px; align-items: center; justify-content: center; flex-wrap: wrap; margin-top: 10px; }
  .game-creaturelab .cl-note { text-align: center; font-weight: 700; color: #7a4b00; min-height: 1.4em; margin-top: 6px; }
  .game-creaturelab .cl-notes { margin-top: 10px; }
  .game-creaturelab .cl-notes b { display: block; }
  .cl-show { position: fixed; inset: 0; z-index: 80; background: rgba(18,32,40,.95); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 20px; text-align: center; }
  .cl-show img { max-width: min(92vw, 720px); max-height: 66vh; border-radius: 16px; border: 4px solid #fff; }
  .cl-show .cl-spec { width: 220px; height: 264px; background: radial-gradient(circle at 50% 35%, #ffffff, #e6f0e9); border-radius: 22px; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1; }
  .cl-show .cl-spec .h { font-size: 5.4rem; } .cl-show .cl-spec .b { font-size: 5.6rem; margin-top: -10px; } .cl-show .cl-spec .l { font-size: 3rem; }
  .cl-show h2 { font-size: 2.2rem; margin: 0; color: #fff; }
  .cl-show p { margin: 0; font-weight: 700; color: #d8e6ea; }
  .game-creaturelab .kb { max-width: 620px; margin: 8px auto 0; }
  .game-creaturelab .kb-out { min-height: 54px; border: 3px solid var(--line); border-radius: 14px; background: #fffdf8; font-size: 1.4rem; font-weight: 800; padding: 8px 14px; margin-bottom: 8px; text-align: center; }
  .game-creaturelab .kb-row { display: flex; gap: 5px; justify-content: center; margin-top: 5px; }
  .game-creaturelab .kb-row button { flex: 1 1 0; max-width: 54px; min-height: 50px; border-radius: 10px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: 1.1rem; box-shadow: 0 2px 0 var(--line); padding: 0; }
  .game-creaturelab .kb-row button.w { max-width: 200px; flex-grow: 4; font-size: .95rem; }
  .game-creaturelab .kb-row button.m { max-width: 90px; flex-grow: 1.6; font-size: .95rem; }
  @media (max-width: 520px) {
    .game-creaturelab .cl-reels { gap: 6px; }
    .game-creaturelab .cl-reels.n5 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .game-creaturelab .cl-reel { min-height: 128px; }
    .game-creaturelab .cl-reel .e { font-size: 2.2rem; margin: 8px 0 4px; }
    .game-creaturelab .cl-reel .t { font-size: .82rem; }
    .game-creaturelab .cl-reel .lab { font-size: .6rem; }
    .game-creaturelab .cl-q { height: 190px; }
    .game-creaturelab .cl-q-front .qq { font-size: 1.15rem; }
    .game-creaturelab .kb-row { gap: 3px; }
    .game-creaturelab .kb-row button { min-height: 46px; font-size: 1rem; }
    .game-creaturelab .cl-home-card .e { font-size: 2.4rem; }
  }
  `));
      }

      const top = () => window.scrollTo(0, 0);
      let st = TD.store.get('creaturelab:game', null);
      if (st && st.v !== 1) st = null;
      let book = TD.store.get('creaturelab:book', []);
      // localStorage writes that report a full store (TD.store.set hides it). Photos make the book big.
      const put = (k, v) => { try { localStorage.setItem('td:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
      let fullNote = ''; // shown once on the next screen when a photo could not be kept
      const save = () => {
        if (!st || put('creaturelab:game', st)) return;
        if (st.photo) { st.photo = null; fullNote = 'This iPad has no room for the photo. The creature is still here.'; put('creaturelab:game', st); }
      };
      // At most 30 photos: the oldest photo goes first and its creature stays. If the store is full, older photos go
      // until the book fits. Returns false only if the book cannot be saved even with no photos.
      const MAX_PHOTOS = 30;
      let dropped = 0; // photos taken out by the last saveBook()
      const phAge = (b) => b.pt || bookDate(b) || 0;
      const oldestPhoto = () => book.filter((b) => b.photo).sort((a, b) => phAge(a) - phAge(b))[0];
      const saveBook = () => {
        dropped = 0;
        while (book.filter((b) => b.photo).length > MAX_PHOTOS) { delete oldestPhoto().photo; dropped++; }
        for (;;) {
          if (put('creaturelab:book', book)) return true;
          const old = oldestPhoto();
          if (!old) return false;
          delete old.photo; dropped++;
        }
      };
      const droppedNote = () => (dropped && book.some((b) => b.photo) ? ' To make room, the oldest photo was taken out.' : '');
      // A photo of the paper drawing: camera or library, made small (about 480 px, JPEG) so it fits on the device.
      function shrink(file) {
        return new Promise((res, rej) => {
          const url = URL.createObjectURL(file), img = new Image();
          img.onload = () => {
            URL.revokeObjectURL(url);
            let out = null;
            for (const [side, q] of [[480, 0.7], [400, 0.6], [320, 0.5]]) {
              const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
              const c = document.createElement('canvas');
              c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
              const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
              out = c.toDataURL('image/jpeg', q);
              if (out.length < 60000) break;
            }
            res(out);
          };
          img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('not a picture')); };
          img.src = url;
        });
      }
      // "📷 Add a photo" button with its hidden file input. onPhoto(dataUrl) is called with the small picture.
      function photoBtn(label, onPhoto, note) {
        const inp = h('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'cl-file', style: 'display:none', 'aria-hidden': 'true' });
        inp.addEventListener('change', () => {
          const f = inp.files && inp.files[0];
          inp.value = '';
          if (!f) return;
          if (note) note.textContent = 'Making the photo small…';
          shrink(f).then((url) => { if (alive) onPhoto(url); }).catch(() => { if (note) note.textContent = 'That file is not a picture. Try again.'; });
        });
        return h('span', null, inp, h('button', { class: 'btn', onclick: () => inp.click() }, label));
      }
      // Full-screen view to show a creature to someone.
      function showBig(b) {
        document.querySelectorAll('.cl-show').forEach((n) => n.remove());
        const close = () => { ov.remove(); document.removeEventListener('keydown', esc); };
        const esc = (e) => { if (e.key === 'Escape') close(); };
        const ov = h('div', { class: 'cl-show', role: 'dialog', 'aria-label': b.name },
          b.photo ? h('img', { src: b.photo, alt: 'Drawing of ' + b.name }) : specimen(b.parts, true),
          h('h2', null, b.name),
          h('p', null, 'Discovered by ' + b.by + (b.parts.home != null ? ' · lives in ' + HOMES[b.parts.home][1] : '') + (b.date ? ' · ' + b.date : '')),
          h('button', { class: 'btn big', onclick: close }, 'Close'));
        document.addEventListener('keydown', esc);
        document.body.appendChild(ov);
      }
      const qDeck = TD.deck('creaturelab:q', QUESTIONS.map((_, i) => i));
      const qDeckEasy = TD.deck('creaturelab:qe', QUESTIONS.map((q, i) => (q[3] ? i : -1)).filter((i) => i >= 0));
      let timerEl = null, alive = true, again = 0;
      const rotate = (ps) => { const k = again % ps.length; return ps.slice(k).concat(ps.slice(0, k)); };
      const timers = [];
      const later = (fn, ms) => { const t = setTimeout(() => { if (alive) fn(); }, ms); timers.push(t); };
      // Local GSAP timelines (the reels) that TD.fx has no verb for. Tracked so a tap or leaving can finish them.
      const LIVE = new Set();
      const play = (build) => new Promise((res) => {
        const g = window.gsap;
        if (!g) { res(); return; }
        const t = g.timeline({ onComplete: () => { LIVE.delete(t); res(); } });
        build(t);
        LIVE.add(t);
        if (TD.fx.still() || !t.duration()) t.progress(1);
      });
      // Reels first (their last step starts a hop), then TD.fx.skip() finishes the hops at once.
      const settle = () => { for (const t of Array.from(LIVE)) t.progress(1); TD.fx.skip(); };
      root.addEventListener('click', settle, true);
      const stopAll = () => { settle(); timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers.length = 0; if (timerEl) timerEl.stop(); };
      // First visit: offer the quick one. Any tap in the game drops the offer card (without marking it seen).
      let offered = false;
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
      root.addEventListener('click', dropOffer, true);

      function keyboard(initial, max, onChange) {
        let val = initial || '';
        const out = h('div', { class: 'kb-out' });
        const paint = () => { out.textContent = val || ' '; onChange(val); };
        const key = (label, fn, cls) => h('button', { class: cls || '', onclick: () => { fn(); TD.sound('tap'); paint(); } }, label);
        const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, ri) => h('div', { class: 'kb-row' },
          r.split('').map((ch) => key(ch, () => { if (val.length < max) { const prev = val.slice(-1); val += (!val || prev === ' ' || prev === '-') ? ch : ch.toLowerCase(); } })),
          ri === 2 ? key('⌫', () => { val = val.slice(0, -1); }, 'm') : null));
        rows.push(h('div', { class: 'kb-row' }, key('space', () => { if (val && val.length < max && val.slice(-1) !== ' ') val += ' '; }, 'w'), key('-', () => { if (val && val.length < max) val += '-'; }, ''), key('Clear', () => { val = ''; }, 'm')));
        const el = h('div', { class: 'kb' }, out, rows);
        paint();
        return el;
      }

      // ---------- shared pieces ----------
      function reelEl(k, i, opts) {
        opts = opts || {};
        const S = SLOTS[k];
        const extra = i == null ? null : k === 'legs' ? LEGS[i][2] : k === 'home' ? HOMES[i][2] : null;
        return h('div', { class: 'cl-reel' + (opts.cls ? ' ' + opts.cls : ''), 'data-k': k },
          h('div', { class: 'lab', style: 'background:' + S.color }, S.label),
          h('div', { class: 'e' }, i == null ? '❔' : partEmoji(k, i)),
          h('div', { class: 't' }, i == null ? '?' : partText(k, i), extra && i != null ? h('small', null, extra) : null),
          opts.re || null);
      }
      function specimen(parts, big) {
        if (!parts || parts.head == null) return h('div', { class: 'cl-spec' + (big ? ' big' : '') }, h('div', { class: 'b' }, parts && parts.home != null ? HOMES[parts.home][0] : '🧬'), h('div', { class: 'l' }, '✏️'));
        return h('div', { class: 'cl-spec' + (big ? ' big' : '') }, h('div', { class: 'h' }, ANIMALS[parts.head][0]), h('div', { class: 'b' }, ANIMALS[parts.body][0]), parts.legs != null ? h('div', { class: 'l' }, LEGS[parts.legs][0]) : null);
      }
      function recipe(parts) {
        return h('div', { class: 'cl-recipe' }, Object.keys(SLOTS).filter((k) => parts[k] != null).map((k) =>
          h('span', { class: 'cl-chip', style: '--kc:' + SLOTS[k].color }, h('small', null, SLOTS[k].label), partEmoji(k, parts[k]) + ' ' + partText(k, parts[k]))));
      }
      function nameIdeas(parts) {
        if (parts.head == null) {
          const w = HOMES[parts.home][5];
          return [w + ' Creeper', w + ' Dweller', 'The ' + w + ' Wonder'];
        }
        const a = ANIMALS[parts.head], b = ANIMALS[parts.body];
        const out = [a[2] + b[3], b[2] + a[3]];
        if (parts.home != null) out.push(HOMES[parts.home][5] + ' ' + a[2] + b[3]);
        else out.push('Little ' + a[2] + b[3]);
        return out.map((n) => n.charAt(0).toUpperCase() + n.slice(1));
      }
      const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
      function qCard(qi, up, onFlip, glow) {
        const q = QUESTIONS[qi];
        const el = h(onFlip ? 'button' : 'div', { class: 'cl-q' + (up ? ' up' : '') + (glow ? ' glowq' : ''), onclick: onFlip || null, 'aria-label': up ? q[1] : 'Question card, face down' },
          h('div', { class: 'cl-q-in' },
            h('div', { class: 'cl-q-f cl-q-back' }, h('span', null, '🔬'), 'FIELD SCIENTIST', h('div', { class: 'small', style: 'letter-spacing:0;margin-top:6px' }, 'Tap to ask')),
            h('div', { class: 'cl-q-f cl-q-front' }, h('div', { class: 'tp' }, q[0]), h('div', { class: 'qq' }, q[1]), h('div', { class: 'aa' }, 'Answer like this: “' + q[2] + '”'))));
        return el;
      }
      function guideBox(n, total) {
        const box = h('div', { class: 'cl-guide' });
        box.appendChild(h('div', { class: 'cl-guide-top' },
          h('span', { class: 'cl-guide-n' }, (n + 1) + ' of ' + total),
          h('button', { class: 'btn ghost', onclick: () => { stopAll(); G = null; home(); } }, n >= total - 1 ? 'Close' : 'Skip')));
        root.appendChild(box);
        return box;
      }

      // ---------- home ----------
      function home() {
        stopAll();
        TD.clear(root); top();
        const demo = h('div', { class: 'cl-machine', style: 'max-width:420px;margin:0 auto 12px', 'aria-hidden': 'true' },
          h('div', { class: 'cl-reels', style: '--n:3' }, reelEl('head', 0), reelEl('body', GUIDE_PARTS.body), reelEl('home', 0)));
        const card = h('div', { class: 'card center' }, demo, h('p', { class: 'cl-goal' }, 'Invent a creature, draw it, and explain how its body helps it live.'));
        if (st) {
          card.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => go() }, resumeLabel()),
            h('button', { class: 'btn ghost', onclick: () => { st = null; TD.store.del('creaturelab:game'); home(); } }, 'Start a new one')));
        } else {
          card.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn primary big', 'data-quick': true, onclick: guideStart }, '▶ Try a quick one')));
          card.appendChild(h('p', { class: 'small muted mt' }, 'One creature, about two minutes. Have a pencil ready.'));
        }
        root.appendChild(card);
        // After the card is on the page, so the offer finds the Try button (data-quick) and glows it instead.
        if (!st && !offered) { offered = true; TD.offerGuide('creaturelab', () => guideStart()); }
        let chosen = TD.store.get('creaturelab:level', 'starter');
        const lv = h('div', { class: 'cl-levels' });
        const drawLv = () => {
          TD.clear(lv);
          LEVELS.forEach((l, i) => lv.appendChild(h('button', { class: 'cl-level' + (chosen === l.id ? ' on' : ''), onclick: () => { chosen = l.id; TD.store.set('creaturelab:level', l.id); drawLv(); } },
            h('span', { class: 'st' }, (i + 1) + ' · ' + l.step), h('b', null, l.icon + ' ' + l.name), h('span', { class: 'l' }, l.line))));
        };
        drawLv();
        root.appendChild(h('div', { class: 'card' }, h('h2', null, 'Pick a level'), lv,
          h('div', { class: 'row center mt' }, h('button', { class: 'btn sun big', onclick: () => setup(chosen) }, 'Next: who is playing ›'))));
        root.appendChild(bookCard());
      }
      // The home's Continue button names what happens next.
      function resumeLabel() {
        const n = Math.min(st.round + 1, st.rounds), who = st.players[presenterIdx(st.pres)] || st.players[0];
        if (st.phase === 'debrief' || st.round >= st.rounds) return 'Continue: real creatures';
        if (st.phase === 'spin') return 'Continue: creature ' + n + ' of ' + st.rounds;
        if (st.phase === 'home') return 'Continue: pick a home';
        if (st.phase === 'draw') return 'Continue: drawing creature ' + n;
        if (st.phase === 'name') return 'Continue: ' + who.name + ' names it';
        return 'Continue: ' + who.name + ' presents';
      }
      function bookCard() {
        const c = h('div', { class: 'card' }, h('h2', null, '📗 Creature Book'));
        if (!book.length) { c.appendChild(h('p', { class: 'muted' }, 'Creatures you name are kept here, on this device.')); return c; }
        c.appendChild(h('p', { class: 'small muted mb' }, book.length + ' creature' + (book.length > 1 ? 's' : '') + ' discovered. Tap one to open its page.'));
        c.appendChild(h('div', { class: 'cl-grid' }, book.slice().reverse().map((b) => h('button', { class: 'cl-tile', onclick: () => pageView(b.id), 'aria-label': b.name + ', by ' + b.by },
          h('span', { class: 'pic' }, b.photo ? h('img', { src: b.photo, alt: '' }) : specimen(b.parts, true)),
          h('b', null, b.name), h('small', null, 'by ' + b.by + ' · ' + b.date)))));
        return c;
      }
      function pageView(id) {
        const b = book.find((x) => x.id === id);
        if (!b) return home();
        TD.clear(root); top();
        const msg = h('div');
        const lv = LEVELS.find((l) => l.id === b.level);
        const page = h('div', { class: 'cl-page', 'data-menu': true }, h('div', { class: 'small muted center' }, 'Creature Book'),
          h('div', { class: 'grid' }, specimen(b.parts, true), h('div', null, h('h2', null, b.name), h('div', { class: 'muted' }, 'Discovered by ' + b.by + ' · ' + b.date + (lv ? ' · ' + lv.step : '')))),
          recipe(b.parts));
        if (b.photo) page.appendChild(h('img', { class: 'cl-photo', src: b.photo, alt: 'Drawing of ' + b.name }));
        if (b.adapt && b.adapt.length) page.appendChild(h('ul', null, b.adapt.map((a) => h('li', null, '✅ ' + a.ch + ': ', h('span', null, ADAPT_PARTS[a.p][0] + ' its ' + ADAPT_PARTS[a.p][1])))));
        const qs = (b.qs || []).filter((q) => QUESTIONS[q]);
        if (qs.length) page.appendChild(h('div', { class: 'cl-notes' }, h('b', null, '📝 Field notes'), h('ul', null, qs.map((q) => h('li', null, '✔ ' + QUESTIONS[q][1])))));
        if (b.parts.head == null && !b.photo) page.appendChild(h('p', { class: 'small muted mt' }, 'Drawn on paper. Add a photo so you remember what it looked like.'));
        const note = h('div', { class: 'cl-note', role: 'status' });
        page.appendChild(h('div', { class: 'cl-photo-row' },
          h('button', { class: 'btn primary', onclick: () => showBig(b) }, '🔍 Show it'),
          photoBtn(b.photo ? '📷 Take a new photo' : '📷 Add a photo of my drawing', (url) => {
            b.photo = url; b.pt = Date.now();
            const ok = saveBook();
            pageView(id);
            const n = root.querySelector('.cl-note');
            if (n) n.textContent = !ok ? 'This iPad is full. Nothing could be saved.' : b.photo ? 'Photo saved in the book.' + droppedNote() : 'This iPad has no room for the photo. The creature is still in the book.';
          }, note),
          b.photo ? h('button', { class: 'btn ghost', onclick: () => { delete b.photo; saveBook(); pageView(id); } }, 'Remove the photo') : null));
        page.appendChild(note);
        root.appendChild(page);
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: home }, '‹ Back'),
          h('button', { class: 'btn ghost', onclick: () => { TD.clear(msg); msg.appendChild(h('div', { class: 'row center mt' }, h('b', null, 'Delete ' + b.name + '?'),
            h('button', { class: 'btn', onclick: () => { book = book.filter((x) => x.id !== id); saveBook(); home(); } }, 'Yes, delete'), h('button', { class: 'btn ghost', onclick: () => TD.clear(msg) }, 'No'))); } }, '🗑️ Delete')));
        root.appendChild(msg);
      }

      // ---------- guided quick one ----------
      let G = null;
      function guideStart() { TD.store.set('guide:creaturelab', true); dropOffer(); G = { step: 0, spun: false, up: false, name: null }; guideView(); }
      function guideView() {
        stopAll();
        TD.clear(root); top();
        const n = G.step, me = { name: TD.names()[0], color: TD.COLORS[0] };
        const box = guideBox(n, 5);
        const status = h('div', { class: 'cl-status' });
        box.appendChild(status);
        if (n === 0) {
          status.textContent = 'Tap the glowing lever to spin for a creature.';
          const reels = h('div', { class: 'cl-reels', style: '--n:2' }, reelEl('head', null), reelEl('body', null));
          const lever = h('button', { class: 'btn sun big cl-lever glow', onclick: () => {
            lever.disabled = true; lever.classList.remove('glow');
            spinAnim(reels, { head: GUIDE_PARTS.head, body: GUIDE_PARTS.body }, spec).then(() => { if (G && G.step === 0) { G.step = 1; later(guideView, 700); } });
          } }, '🎰 Spin');
          const spec = specSlots(null, ['head', 'body']);
          box.appendChild(h('div', { class: 'cl-machine' }, reels, h('div', { class: 'cl-made-row' }, spec, lever)));
        } else if (n === 1) {
          status.textContent = 'Everyone: draw it on paper. Just 30 seconds. A quick sketch is fine.';
          box.appendChild(recipe({ head: GUIDE_PARTS.head, body: GUIDE_PARTS.body }));
          box.appendChild(h('div', { class: 'cl-ex' }, h('div', null, '💡 For example, a quick one:'), h('div', { html: OWLFISH })));
          timerEl = TD.timer({ seconds: 30, label: 'Optional timer', small: true });
          box.appendChild(timerEl);
          box.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big glow', onclick: () => { G.step = 2; TD.sound('chime'); guideView(); } }, 'Done drawing ›')));
        } else if (n === 2) {
          const qi = 0;
          status.textContent = G.up ? me.name + ': answer out loud. Use the starter.' : me.name + ': hold up your drawing. Tap the glowing card for a question.';
          status.style.color = me.color;
          const qc = qCard(qi, G.up, G.up ? null : () => { G.up = true; TD.sound('tap'); qc.classList.add('up'); qc.classList.remove('glowq'); later(guideView, 550); }, !G.up);
          box.appendChild(qc);
          if (G.up) {
            box.appendChild(h('div', { class: 'cl-ex' }, '💡 For example: “My Owlfish eats moths at night, because its big owl eyes see in the dark.”'));
            box.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big glow', onclick: () => { G.step = 3; TD.sound('chime'); guideView(); } }, 'I answered ›')));
          }
        } else if (n === 3) {
          status.textContent = 'Pick a name for it. Tap one.';
          const parts = { head: GUIDE_PARTS.head, body: GUIDE_PARTS.body };
          const ideas = nameIdeas(parts);
          box.appendChild(h('div', { class: 'cl-names' }, ideas.map((nm, i) => h('button', { class: 'cl-opt' + (i === 0 ? ' glow' : ''), onclick: () => {
            G.name = nm;
            // A second quick one doesn't fill the book with the same practice creature.
            if (!book.some((b) => b.guide && b.name === nm)) { book.push({ id: 'c' + Date.now().toString(36), name: nm, by: me.name, date: today(), parts, guide: true }); saveBook(); }
            TD.sound('chime'); G.step = 4; guideView();
          } }, specimen(parts), nm))));
        } else {
          status.textContent = 'You made 1 creature and answered 1 question. ' + G.name + ' is in the 📗 Creature Book. Your go.';
          box.appendChild(h('p', { class: 'center' }, 'In a real round, everyone presents their own drawing and answers 2 ❓ questions. The Bigger level adds legs, a special power and a home.'));
          box.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => { G = null; setup('starter'); } }, '▶ Play Starter'),
            h('button', { class: 'btn ghost', onclick: () => { G = null; home(); } }, 'See all the levels')));
        }
      }
      const today = () => new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

      // Spin animation. The reels are painted with their result first (so a skip or a reload is always right), then
      // each one rolls through a few parts and settles on its own, one after another. When a reel lands, its part
      // hops into the creature (spec) if there is one. A tap anywhere finishes it.
      function spinAnim(reels, result, spec) {
        const keys = Object.keys(result), hops = [];
        return Promise.all(keys.map((k, i) => {
          const old = reels.querySelector('[data-k="' + k + '"]');
          if (!old) return null;
          const r = reelEl(k, result[k]);
          old.replaceWith(r);
          const e = r.querySelector('.e'), t = r.querySelector('.t');
          const fin = partEmoji(k, result[k]);
          const slot = spec ? spec.querySelector('[data-part="' + k + '"]') : null;
          if (slot && !TD.fx.still()) slot.style.visibility = 'hidden';
          const steps = 4 + i;
          return play((tl) => {
            tl.set(t, { opacity: 0 });
            for (let j = 0; j < steps; j++) {
              tl.call(() => { e.textContent = partEmoji(k, TD.rand(poolSize(k))); });
              tl.fromTo(e, { y: -22, opacity: 0.45 }, { y: 16, opacity: 0.85, duration: 0.07 + j * 0.008, ease: 'none' });
            }
            tl.call(() => { e.textContent = fin; TD.sound('tap'); });
            tl.fromTo(e, { y: -24, scale: 1.25, opacity: 1 }, { y: 0, scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(2.2)' });
            tl.to(t, { opacity: 1, duration: 0.2 }, '<0.08');
            tl.call(() => { if (slot) hops.push(flyPart(e, slot, fin)); });
          });
        })).then(() => Promise.all(hops));
      }
      // A part hops from its reel onto the creature, then settles there.
      function flyPart(fromEl, slot, emoji) {
        const show = () => { slot.textContent = emoji; slot.style.visibility = ''; slot.style.opacity = ''; };
        if (!slot.isConnected || !fromEl.isConnected) { show(); return null; }
        return TD.fx.arc({ html: '<span>' + emoji + '</span>', size: 44, cls: 'cl-tok' }, fromEl, slot, { sound: 'place', height: 50 })
          .then(() => { show(); return TD.fx.land(slot); });
      }
      // The creature being made: a head, a body and (on the Bigger level) legs, stacked like the book's specimens.
      function specSlots(parts, keys) {
        const slot = (k, cls) => (keys.includes(k) ? h('div', { class: cls, 'data-part': k, style: parts && parts[k] != null ? null : 'opacity:.3' }, parts && parts[k] != null ? partEmoji(k, parts[k]) : '❔') : null);
        return h('div', { class: 'cl-spec cl-made', 'aria-label': 'Your creature' }, slot('head', 'h'), slot('body', 'b'), slot('legs', 'l'));
      }

      // ---------- setup ----------
      function setup(level) {
        stopAll();
        TD.clear(root); top();
        const L = LEVELS.find((x) => x.id === level);
        let rounds = TD.store.get('creaturelab:rounds', 1);
        let qn = TD.store.get('creaturelab:qn', 2);
        const extra = h('div', { class: 'stack' });
        const drawExtra = () => {
          TD.clear(extra);
          const s1 = h('div', { class: 'seg' });
          [[1, '1 creature'], [2, '2 creatures'], [3, '3 creatures']].forEach(([n, l]) => s1.appendChild(h('button', { class: 'seg-btn' + (rounds === n ? ' on' : ''), onclick: () => { rounds = n; TD.store.set('creaturelab:rounds', n); drawExtra(); } }, l)));
          const s2 = h('div', { class: 'seg' });
          [[1, '1 question'], [2, '2 questions'], [3, '3 questions']].forEach(([n, l]) => s2.appendChild(h('button', { class: 'seg-btn' + (qn === n ? ' on' : ''), onclick: () => { qn = n; TD.store.set('creaturelab:qn', n); drawExtra(); } }, l)));
          extra.appendChild(h('div', null, h('b', null, 'Rounds'), s1));
          extra.appendChild(h('div', null, h('b', null, 'Questions for each presenter'), s2));
        };
        drawExtra();
        root.appendChild(h('p', { class: 'center' }, h('b', null, L.icon + ' ' + L.step + ': ' + L.name), ' · ', L.line));
        TD.playerSetup(root, { id: 'creaturelab', min: 2, max: 3, extra, startLabel: level === 'own' ? 'Deal home cards' : 'Go to the lab machine' }, (ps) => {
          st = { v: 1, level, players: rotate(ps).map((p) => ({ name: p.name, color: p.color })), rounds, qn, round: 0,
            phase: level === 'own' ? 'home' : 'spin', parts: null, respun: false, homeOpts: null, pres: 0, qs: [], qUp: false, swapQ: false,
            named: [], adapt: [], made: [] };
          save(); go();
        });
      }
      const presenterIdx = (k) => (st.round + k) % st.players.length;
      function go() {
        stopAll();
        ({ spin: spinView, draw: drawView, home: homePick, present: presentView, name: nameView, explain: explainView, debrief: debriefView })[st.phase]();
      }

      // ---------- spin ----------
      function spinView() {
        TD.clear(root); top();
        const L = LEVELS.find((x) => x.id === st.level);
        root.appendChild(h('div', { class: 'turn', style: '--pc:#1f4e5f' }, 'Creature ' + (st.round + 1) + ' of ' + st.rounds));
        const status = h('div', { class: 'cl-status' });
        root.appendChild(status);
        const reels = h('div', { class: 'cl-reels n' + L.parts.length, style: '--n:' + L.parts.length });
        const paint = () => {
          TD.clear(reels);
          L.parts.forEach((k) => reels.appendChild(reelEl(k, st.parts ? st.parts[k] : null, {
            re: st.parts && !st.respun ? h('button', { class: 're', onclick: () => {
              st.respun = true; const old = st.parts[k];
              let v = old; for (let i = 0; i < 20 && (v === old || (k === 'body' && v === st.parts.head) || (k === 'head' && v === st.parts.body)); i++) v = TD.rand(poolSize(k));
              st.parts[k] = v; save();
              const obj = {}; obj[k] = v;
              reels.querySelectorAll('.re').forEach((b) => b.remove());
              spinAnim(reels, obj, spec).then(() => { if (st && st.phase === 'spin' && reels.isConnected) spinView(); });
            } }, '🔄 Re-spin') : null,
          })));
        };
        paint();
        const lever = h('button', { class: 'btn sun big cl-lever' + (st.parts ? '' : ' glow') }, '🎰 Spin');
        lever.onclick = () => {
          if (st.parts) return;
          lever.disabled = true; lever.classList.remove('glow');
          const p = {};
          L.parts.forEach((k) => { p[k] = TD.rand(poolSize(k)); });
          while (p.body === p.head) p.body = TD.rand(ANIMALS.length);
          st.parts = p; save();
          status.textContent = 'Spinning…';
          spinAnim(reels, p, spec).then(() => { if (st && st.phase === 'spin' && reels.isConnected) spinView(); });
        };
        const spec = specSlots(st.parts, L.parts);
        root.appendChild(h('div', { class: 'cl-machine' }, reels, h('div', { class: 'cl-made-row' }, spec, st.parts ? null : lever)));
        if (!st.parts) status.textContent = 'Tap Spin to make a new creature.';
        else {
          status.textContent = st.respun ? 'This is your creature. Get your pencils ready.' : 'Like it? You may re-spin one part, once.';
          root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big', onclick: () => { st.phase = 'draw'; save(); go(); } }, 'Everyone draw it ›')));
        }
      }

      // ---------- draw ----------
      function drawView() {
        TD.clear(root); top();
        root.appendChild(h('div', { class: 'turn', style: '--pc:#1f4e5f' }, '✏️ Everyone draws'));
        root.appendChild(h('div', { class: 'cl-status' }, 'Everyone: draw this creature on your own paper. Label one part.'));
        if (st.level === 'own') {
          root.appendChild(homeCard(st.home));
          root.appendChild(h('p', { class: 'center mt' }, 'Design a creature that solves all three challenges. Draw an arrow to the part that solves each one.'));
        } else root.appendChild(recipe(st.parts));
        timerEl = TD.timer({ seconds: 180, label: 'Calm timer (optional)', small: true });
        root.appendChild(h('div', { style: 'max-width:420px;margin:10px auto' }, timerEl));
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { st.phase = st.level === 'own' ? 'home' : 'spin'; save(); go(); } }, '‹ Back'),
          h('button', { class: 'btn primary big', onclick: () => { st.phase = st.level === 'own' ? 'explain' : 'present'; st.pres = 0; st.qs = []; st.qUp = false; st.adapt = []; save(); go(); } }, 'We are done drawing ›')));
      }

      // ---------- present + questions ----------
      function nextQ() {
        const d = st.level === 'starter' ? qDeckEasy : qDeck;
        let q = d.next();
        if (st.level === 'starter') return q;
        // Questions about a home only make sense when the creature has one.
        for (let i = 0; i < 5 && st.qs.includes(q); i++) q = d.next();
        return q;
      }
      function presentView() {
        TD.clear(root); top();
        const pi = presenterIdx(st.pres), p = st.players[pi];
        const banner = TD.turnBanner();
        banner.set(p, p.name + ' presents · 🎤 ' + (st.pres + 1) + ' of ' + st.players.length);
        root.appendChild(banner);
        if (st.parts) root.appendChild(recipe(st.parts));
        const others = st.players.filter((_, i) => i !== pi).map((x) => x.name).join(' and ');
        const status = h('div', { class: 'cl-status', style: 'color:' + p.color });
        root.appendChild(status);
        const asked = st.qs.length;
        if (asked === 0 && !st.qUp) {
          status.textContent = p.name + (st.level === 'own' ? ': hold up your drawing. Say where it lives.' : ': show your drawing. Say one thing it can do.');
          root.appendChild(h('p', { class: 'center' }, others + ': then tap the card and read the question out loud.'));
        } else status.textContent = st.qUp ? p.name + ': answer like a scientist. ' + others + ': listen.' : others + ': tap the card for question ' + (asked + 1) + '.';
        let qi = st.qUp ? st.qs[st.qs.length - 1] : null;
        const qc = st.qUp ? qCard(qi, true) : qCard(0, false, () => {
          const q = nextQ(); st.qs.push(q); st.qUp = true; save(); TD.sound('tap');
          const fresh = qCard(q, false); qc.replaceWith(fresh); void fresh.offsetWidth; fresh.classList.add('up'); later(presentView, 600);
        }, true);
        root.appendChild(qc);
        const btns = h('div', { class: 'row center mt' });
        if (st.qUp) {
          btns.appendChild(h('button', { class: 'btn ghost', disabled: st.swapQ, onclick: () => { st.swapQ = true; st.qs.pop(); st.qUp = false; save(); presentView(); } }, st.swapQ ? 'Swap used' : '🔄 A different question'));
          const more = st.qs.length < st.qn;
          btns.appendChild(h('button', { class: 'btn primary big', onclick: () => {
            st.qUp = false;
            if (!more) { st.phase = 'name'; }
            save(); TD.sound('chime'); go();
          } }, more ? 'Answered. Next: ❓ ' + (st.qs.length + 1) + ' of ' + st.qn + ' ›' : 'Answered. Name it ›'));
        }
        root.appendChild(btns);
        root.appendChild(savedRow());
      }
      function savedRow() {
        const n = fullNote ? h('div', { class: 'cl-note', role: 'status' }, fullNote) : null;
        fullNote = '';
        if (!st.made.length) return h('div', null, n);
        return h('div', null, n, h('div', { class: 'cl-saved' }, st.made.map((m) => h('span', { class: 'cl-chip', style: '--pc:' + m.color }, '📗 ' + m.name))));
      }
      function nameView() {
        TD.clear(root); top();
        const pi = presenterIdx(st.pres), p = st.players[pi];
        const banner = TD.turnBanner();
        banner.set(p, p.name + ' names the creature');
        root.appendChild(banner);
        const parts = st.parts || { home: st.home };
        // Everyone drew the same recipe, so don't offer a name someone already took this round.
        const used = st.made.map((m) => m.name), all = nameIdeas(parts), fresh = all.filter((nm) => !used.includes(nm));
        // One idea carries the presenter's name, so two creatures from one spin get different names.
        const mine = p.name + '’s ' + all[0].replace(/^The /, '');
        const ideas = [mine].concat(fresh.length ? fresh : all.map((nm) => nm + ' Junior')).filter((nm, i, a) => !used.includes(nm) && a.indexOf(nm) === i).slice(0, 4);
        let picked = st.pickName || null;
        let typed = picked && !ideas.includes(picked) ? picked : '';
        root.appendChild(h('div', { class: 'cl-status', style: 'color:' + p.color }, p.name + ': tap a name, or spell your own.'));
        const list = h('div', { class: 'cl-names' });
        const saveBtn = h('button', { class: 'btn primary big' }, '📗 Save in the Creature Book');
        const drawList = () => {
          TD.clear(list);
          const spell = h('button', { class: 'cl-opt' + (typed && picked === typed ? ' on' : ''), onclick: () => { kbw.classList.remove('hidden'); if (typed) { picked = typed; drawList(); } } }, '✏️ ' + (typed || 'Spell our own name'));
          // After the first creature this round the leftover ideas are similar, so spelling comes first.
          if (st.made.length) list.appendChild(spell);
          ideas.forEach((nm) => list.appendChild(h('button', { class: 'cl-opt' + (picked === nm ? ' on' : ''), onclick: () => { picked = nm; st.pickName = nm; save(); TD.sound('tap'); drawList(); } }, specimen(parts), nm)));
          if (!st.made.length) list.appendChild(spell);
          saveBtn.disabled = !picked;
        };
        const kbw = h('div', { class: typed ? '' : 'hidden' }, keyboard(typed, 24, (v) => { typed = v.trim(); if (typed) { picked = typed; st.pickName = typed; } else if (!ideas.includes(picked)) picked = null; save(); if (list.childNodes.length) drawList(); }));
        drawList();
        root.appendChild(list);
        root.appendChild(kbw);
        // Optional photo of the paper drawing; it is kept with this creature's page.
        const note = h('div', { class: 'cl-note', role: 'status' }, fullNote);
        fullNote = '';
        const phRow = h('div', { class: 'cl-photo-row' });
        const drawPh = () => {
          TD.clear(phRow);
          if (st.photo) phRow.appendChild(h('img', { class: 'cl-thumb', src: st.photo, alt: 'Photo of the drawing' }));
          phRow.appendChild(photoBtn(st.photo ? '📷 Take another photo' : '📷 Add a photo of the drawing', (url) => {
            st.photo = url; save();
            note.textContent = st.photo ? 'Photo added. It goes in the book with the name.' : fullNote; fullNote = '';
            drawPh();
          }, note));
          if (st.photo) phRow.appendChild(h('button', { class: 'btn ghost', onclick: () => { st.photo = null; save(); note.textContent = ''; drawPh(); } }, 'Remove'));
        };
        drawPh();
        root.appendChild(phRow);
        root.appendChild(note);
        saveBtn.onclick = () => {
          if (!picked) return;
          const entry = { id: 'c' + Date.now().toString(36) + TD.rand(100), name: picked, by: p.name, date: today(), t: Date.now(), level: st.level, qs: st.qs.slice(),
            parts: Object.assign({}, parts), adapt: st.level === 'own' ? st.adapt.slice() : null };
          if (st.photo) { entry.photo = st.photo; entry.pt = Date.now(); }
          book.push(entry); book = book.slice(-80);
          if (!saveBook()) fullNote = 'This iPad is full, so the book could not be saved. Delete an old creature to make room.';
          else if (st.photo && !entry.photo) fullNote = 'This iPad has no room for the photo. ' + picked + ' is saved without it.';
          else if (st.photo && dropped) fullNote = picked + ' is saved with its photo.' + droppedNote();
          st.photo = null;
          st.made.push({ name: picked, color: p.color });
          st.pickName = null; st.adapt = [];
          TD.sound('chime');
          st.pres++; st.qs = []; st.qUp = false; st.swapQ = false;
          if (st.pres >= st.players.length) {
            st.round++;
            if (st.round >= st.rounds) st.phase = 'debrief';
            else { st.parts = null; st.respun = false; st.home = null; st.homeOpts = null; st.phase = st.level === 'own' ? 'home' : 'spin'; }
          } else st.phase = st.level === 'own' ? 'explain' : 'present';
          save(); go();
          // The new name lands in the row of creatures made today.
          const chip = root.querySelector('.cl-saved .cl-chip:last-child');
          if (chip) TD.fx.land(chip);
        };
        root.appendChild(h('div', { class: 'row center mt' }, saveBtn));
        root.appendChild(savedRow());
      }

      // ---------- Make your own: home card, then explain each part ----------
      function homeCard(hi) {
        const hm = HOMES[hi];
        return h('div', { class: 'cl-home-card' }, h('div', { class: 'e' }, hm[0]),
          h('div', null, h('b', null, cap(hm[1])), h('div', { class: 'small muted' }, hm[2]), h('ol', null, hm[3].map((c) => h('li', null, c)))));
      }
      function homePick() {
        TD.clear(root); top();
        root.appendChild(h('div', { class: 'turn', style: '--pc:#b23a6b' }, '🧬 Creature ' + (st.round + 1) + ' of ' + st.rounds + ': pick a home'));
        if (!st.homeOpts) {
          const mor = HOMES.map((x, i) => (x[4] ? i : -1)).filter((i) => i >= 0), rest = HOMES.map((x, i) => (x[4] ? -1 : i)).filter((i) => i >= 0);
          st.homeOpts = TD.shuffle([TD.pick(mor), ...TD.shuffle(mor).slice(0, 1), TD.pick(rest)].filter((v, i, a) => a.indexOf(v) === i));
          while (st.homeOpts.length < 3) { const x = TD.rand(HOMES.length); if (!st.homeOpts.includes(x)) st.homeOpts.push(x); }
          save();
        }
        const p = st.players[presenterIdx(0)];
        root.appendChild(h('div', { class: 'cl-status', style: 'color:' + p.color }, p.name + ': pick the home everyone designs for. Each has three challenges.'));
        root.appendChild(h('div', { class: 'cl-homes' }, st.homeOpts.map((hi) => {
          const hm = HOMES[hi];
          return h('button', { class: 'cl-opt', style: 'align-items:flex-start', onclick: () => { st.home = hi; st.phase = 'draw'; save(); TD.sound('chime'); go(); } },
            h('span', { style: 'font-size:2.2rem;line-height:1' }, hm[0]), h('span', null, cap(hm[1]), h('small', null, hm[3].join(' · '))));
        })));
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => { st.homeOpts = null; save(); homePick(); } }, '🔄 Three other homes')));
      }
      function explainView() {
        TD.clear(root); top();
        const pi = presenterIdx(st.pres), p = st.players[pi];
        const hm = HOMES[st.home];
        const banner = TD.turnBanner();
        banner.set(p, p.name + ' presents · ' + (st.pres + 1) + ' of ' + st.players.length);
        root.appendChild(banner);
        const k = st.adapt.length;
        if (k < 3) {
          const ch = hm[3][k];
          root.appendChild(h('div', { class: 'cl-status', style: 'color:' + p.color }, p.name + ': challenge ' + (k + 1) + ' of 3. Which part of your creature solves it? Tap it, then explain.'));
          root.appendChild(h('div', { class: 'cl-home-card', style: 'margin-bottom:10px' }, h('div', { class: 'e' }, hm[0]), h('div', null, h('div', { class: 'small muted' }, cap(hm[1])), h('div', { class: 'cl-ch' }, '⚠️ ' + ch))));
          const sel = st.adaptSel;
          root.appendChild(h('div', { class: 'cl-parts', style: '--pc:' + p.color }, ADAPT_PARTS.map(([e, t], i) => h('button', { class: 'cl-part' + (sel === i ? ' on' : ''), onclick: () => { st.adaptSel = i; save(); TD.sound('tap'); explainView(); } }, e + ' ' + t))));
          root.appendChild(h('div', { class: 'cl-ex center' }, sel != null ? 'Say: “My creature has ' + ADAPT_PARTS[sel][1] + ' that … so that it can …”' : 'Say: “My creature has … so that it can …”'));
          root.appendChild(h('div', { class: 'row center mt' },
            k > 0 ? h('button', { class: 'btn ghost', onclick: () => { const last = st.adapt.pop(); st.adaptSel = last ? last.p : null; save(); explainView(); } }, '↶ Take back') : null,
            h('button', { class: 'btn primary big', disabled: sel == null, onclick: () => { st.adapt.push({ ch, p: sel }); st.adaptSel = null; save(); TD.sound('chime'); explainView(); } }, 'Explained ›')));
        } else {
          root.appendChild(h('div', { class: 'cl-status', style: 'color:' + p.color }, 'Now the others ask a scientist question.'));
          root.appendChild(h('div', { class: 'cl-page' }, h('ul', null, st.adapt.map((a) => h('li', null, '✅ ' + a.ch + ': ' + ADAPT_PARTS[a.p][0] + ' ' + ADAPT_PARTS[a.p][1])))));
          root.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn ghost', onclick: () => { const last = st.adapt.pop(); st.adaptSel = last.p; save(); explainView(); } }, '↶ Take back'),
            h('button', { class: 'btn primary big', onclick: () => { st.phase = 'present'; st.qs = []; st.qUp = false; save(); go(); } }, 'Questions ›')));
        }
        root.appendChild(savedRow());
      }

      // ---------- debrief: real adaptations, then game over ----------
      function debriefView() {
        TD.clear(root); top();
        const ids = ['camel', 'fennec', 'stork'];
        const homes = [st.parts && st.parts.home, st.home].filter((x) => x != null);
        if (homes.some((x) => HOMES[x][1].includes('Atlas') || HOMES[x][1].includes('cedar'))) ids.push('macaque');
        else if (homes.some((x) => HOMES[x][1].includes('Atlantic'))) ids.push('ibis');
        if (fullNote) { root.appendChild(h('div', { class: 'cl-note', role: 'status' }, fullNote)); fullNote = ''; }
        root.appendChild(h('h2', { class: 'center' }, '🔬 Real creatures that do this'));
        root.appendChild(h('p', { class: 'center' }, 'Read one each, out loud. Then answer its question about your creature.'));
        root.appendChild(h('div', { class: 'cl-facts' }, ids.map((id) => {
          const r = REAL[id];
          return h('div', { class: 'cl-fact' }, h('div', { class: 'fe', html: r[0] }), h('b', null, r[1]), h('div', { class: 'wh' }, '📍 ' + r[2]), h('p', null, r[3]), h('p', { class: 'q' }, '❓ ' + r[4]));
        })));
        root.appendChild(h('div', { class: 'cl-saved mt' }, st.made.map((m) => h('span', { class: 'cl-chip', style: '--pc:' + m.color }, '📗 ' + m.name))));
        const done = st;
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big', onclick: () => {
          st = null; again++; TD.store.del('creaturelab:game');
          TD.clear(root);
          root.appendChild(h('div', { class: 'card center' }, h('h2', null, '📗 ' + done.made.length + ' new creature' + (done.made.length === 1 ? '' : 's') + ' in the book'),
            h('div', { class: 'cl-saved' }, done.made.map((m) => h('span', { class: 'cl-chip', style: '--pc:' + m.color }, m.name))),
            h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big', onclick: () => setup(done.level) }, 'Another round'), h('button', { class: 'btn ghost', onclick: home }, 'Creature Book'))));
          TD.gameOver({ title: 'Lab closed', sub: done.made.length + ' 📗 new: ' + done.made.map((m) => m.name).join(', ') + '. Everyone explained how their creature lives, so everyone wins.', color: '#2a6f97' });
        } }, 'We talked about it. Close the lab ›')));
      }

      // Opened from the "Made on the train" shelf: show that creature's page.
      const want = TD.store.get('creaturelab:showMade', null);
      if (want) TD.store.del('creaturelab:showMade');
      if (want && book.some((x) => x.id === want)) pageView(want); else home();
      return () => {
        alive = false; stopAll(); document.querySelectorAll('.cl-show').forEach((n) => n.remove());
        dropOffer(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
    },
  });
})();
