// games/storychain.js — Story Chain: picture cards, one shared story, one or two sentences each.
// Modes: Picture chain (starter), Fortunately/Unfortunately, Story in 6 (a six-part frame), Make your own
// (one player picks the six cards and a twist; the others tell it). The cards used form a "story strip" for the
// retelling at the end. Game in progress: TD.store 'storychain:game'. Finished stories: 'storychain:shelf'.
(function () {
  'use strict';

  // ---------- the deck: [emoji, words] by kind ----------
  const KINDS = {
    who: { label: 'Who', color: '#2a6f97', tint: '#e5eff6' },
    where: { label: 'Where', color: '#5f8a2a', tint: '#eef4e4' },
    thing: { label: 'Thing', color: '#b7800f', tint: '#fbf1d9' },
    event: { label: 'What happens', color: '#b23a6b', tint: '#f8e6ee' },
  };
  const RAW = {
    who: [
      ['🦊', 'a clever fox'], ['🐢', 'a slow turtle'], ['🐉', 'a sleepy dragon'], ['🤖', 'a helpful robot'], ['🧙', 'a forgetful wizard'],
      ['👸', 'a brave princess'], ['🤴', 'a lonely prince'], ['🧜', 'a mermaid'], ['🦄', 'a unicorn'], ['👻', 'a shy ghost'],
      ['👽', 'a lost alien'], ['🧑‍🚀', 'an astronaut'], ['🧑‍🍳', 'a chef'], ['🕵️', 'a detective'], ['🦜', 'a talking parrot'],
      ['🐫', 'a camel'], ['🐒', 'a cheeky monkey'], ['🦉', 'a wise owl'], ['🐘', 'an elephant'], ['🐧', 'a penguin'],
      ['🐙', 'an octopus'], ['🦖', 'a dinosaur'], ['🐝', 'a busy bee'], ['🐌', 'a snail'], ['🦔', 'a hedgehog'],
      ['🐸', 'a frog'], ['🦒', 'a giraffe'], ['🐼', 'a panda'], ['🐨', 'a koala'], ['🦓', 'a zebra'],
      ['🐊', 'a crocodile'], ['🦈', 'a shark'], ['🐳', 'a whale'], ['🦀', 'a crab'], ['🐞', 'a ladybird'],
      ['🦋', 'a butterfly'], ['🐭', 'a mouse'], ['🐱', 'a cat'], ['🐶', 'a dog'], ['🐰', 'a rabbit'],
      ['🐻', 'a bear'], ['🐯', 'a tiger'], ['🦅', 'an eagle'], ['🦩', 'a flamingo'], ['🦦', 'an otter'],
      ['🦥', 'a sloth'], ['🐐', 'a goat that climbs trees'], ['🐑', 'a sheep'], ['🧚', 'a fairy'], ['🧞', 'a genie'],
      ['🧑‍🌾', 'a farmer'], ['🧑‍🚒', 'a firefighter'], ['🧑‍🏫', 'a teacher'], ['👵', 'a grandmother'], ['👴', 'a grandfather'],
      ['👶', 'a baby'], ['🦸', 'a superhero'], ['🧑‍🎨', 'an artist'], ['🐿️', 'a squirrel'], ['🦭', 'a seal'],
      ['🦂', 'a scorpion'], ['🧑‍✈️', 'a pilot'],
    ],
    where: [
      ['🏰', 'a castle'], ['🏝️', 'an island'], ['🌋', 'a volcano'], ['🏜️', 'the Sahara desert'], ['🌲', 'a forest'],
      ['🏔️', 'the snowy Atlas mountains'], ['🌊', 'the open sea'], ['🚂', 'a night train'], ['🚀', 'a rocket'], ['🌕', 'the moon'],
      ['🏫', 'a school'], ['🏥', 'a hospital'], ['🏪', 'a corner shop'], ['🏟️', 'a stadium'], ['🎡', 'a fair'],
      ['🎪', 'a circus'], ['🏛️', 'a museum'], ['📚', 'a library'], ['🥐', 'a bakery'], ['🏡', 'a house with a garden'],
      ['⛺', 'a tent'], ['🌉', 'a long bridge'], ['🏙️', 'a big city'], ['🌃', 'a city at night'], ['🏕️', 'a campsite'],
      ['🏖️', 'a sandy beach'], ['🛍️', 'a busy market'], ['🧱', 'an old walled city'], ['🌴', 'an oasis'], ['🚉', 'a train station'],
      ['✈️', 'an airport'], ['🚢', 'a big ship'], ['🛸', 'a flying saucer'], ['🌌', 'outer space'], ['🏞️', 'a valley with a river'],
      ['🌳', 'a park'], ['🧊', 'an iceberg'], ['🦇', 'a dark cave'], ['🗼', 'a tall tower'], ['🎢', 'a theme park'],
      ['🌾', 'a farm'], ['🍳', 'a kitchen'], ['🛏️', 'a bedroom'], ['🏯', 'a palace'], ['🪐', 'a ringed planet'],
      ['🐠', 'a coral reef'], ['🌈', 'the end of a rainbow'], ['🚌', 'a school bus'], ['🛗', 'a lift that goes up forever'], ['🚇', 'an underground tunnel'],
    ],
    thing: [
      ['🔑', 'a key'], ['🗺️', 'a map'], ['🧭', 'a compass'], ['🔦', 'a torch'], ['☂️', 'an umbrella'],
      ['🎒', 'a backpack'], ['📦', 'a box'], ['🎁', 'a present'], ['🧸', 'a teddy bear'], ['🪁', 'a kite'],
      ['🎈', 'a balloon'], ['🥚', 'a giant egg'], ['🍎', 'an apple'], ['🍕', 'a pizza'], ['🍩', 'a doughnut'],
      ['🧁', 'a cupcake'], ['🍯', 'a pot of honey'], ['🫖', 'a teapot'], ['🕯️', 'a candle'], ['💎', 'a jewel'],
      ['👑', 'a crown'], ['🪄', 'a magic wand'], ['🔮', 'a crystal ball'], ['📜', 'an old scroll'], ['✉️', 'a letter'],
      ['📷', 'a camera'], ['🔭', 'a telescope'], ['🔬', 'a microscope'], ['🧲', 'a magnet'], ['⏰', 'an alarm clock'],
      ['🎺', 'a trumpet'], ['🥁', 'a drum'], ['🎻', 'a violin'], ['🪜', 'a ladder'], ['🧶', 'a ball of wool'],
      ['👟', 'a pair of trainers'], ['🎩', 'a top hat'], ['🕶️', 'sunglasses'], ['🧦', 'odd socks'], ['🪨', 'a talking rock'],
      ['🌻', 'a sunflower'], ['🌱', 'a tiny seed'], ['🍄', 'a mushroom'], ['🧩', 'a puzzle piece'], ['🎲', 'a dice'],
      ['🪙', 'a gold coin'], ['🛼', 'roller skates'], ['🚲', 'a bicycle'], ['🛶', 'a canoe'], ['🧺', 'a basket'],
      ['🪣', 'a bucket'], ['🧳', 'a suitcase'], ['🏮', 'a paper lantern'], ['🪞', 'a mirror'], ['🛎️', 'a bell'],
      ['🧪', 'a bubbling potion'], ['🥾', 'muddy boots'], ['🍵', 'a glass of mint tea'], ['🍊', 'an orange'], ['🫒', 'a bowl of olives'],
    ],
    event: [
      ['🌧️', 'it starts to rain'], ['⛈️', 'a thunderstorm'], ['🌪️', 'a whirlwind'], ['❄️', 'it snows'], ['🥵', 'a very hot day'],
      ['🎂', 'a birthday party'], ['🎉', 'a surprise party'], ['🏆', 'a big contest'], ['😴', 'everyone falls asleep'], ['🤧', 'a giant sneeze'],
      ['💥', 'a loud bang'], ['🌑', 'the lights go out'], ['😵‍💫', 'someone gets lost'], ['🕳️', 'someone falls into a hole'], ['🌊', 'a huge wave'],
      ['🚨', 'an alarm goes off'], ['🐾', 'strange footprints'], ['📢', 'an announcement'], ['🐣', 'an egg hatches'], ['🎭', 'someone wears a disguise'],
      ['🤝', 'a new friend'], ['😱', 'a scary noise'], ['🎶', 'music starts playing'], ['🧊', 'everything freezes'], ['🔥', 'a campfire'],
      ['🌈', 'a rainbow appears'], ['🫨', 'the ground shakes'], ['💨', 'the wind blows something away'], ['🍽️', 'the food disappears'], ['🤫', 'a secret is told'],
      ['🔄', 'two things swap places'], ['🐥', 'a baby animal follows them'], ['🚪', 'a locked door'], ['🏃', 'a chase'], ['🛑', 'the train stops suddenly'],
      ['📞', 'a phone call'], ['💌', 'a letter arrives'], ['✨', 'a spell goes wrong'], ['🤏', 'something shrinks'], ['🌱', 'something grows huge'],
      ['🙃', 'everything turns upside down'], ['⏳', 'time runs out'], ['🌙', 'night falls'], ['🌅', 'the sun rises'], ['🎁', 'a mystery gift'],
    ],
  };
  const CARDS = [];
  Object.keys(RAW).forEach((k) => RAW[k].forEach(([e, t]) => CARDS.push({ e, t, k })));
  const BYKIND = {};
  Object.keys(RAW).forEach((k) => { BYKIND[k] = CARDS.map((c, i) => (c.k === k ? i : -1)).filter((i) => i >= 0); });

  const TWISTS = [
    'Suddenly, everyone can fly.', 'A character finds out they have a twin.', 'Everything starts talking.',
    'Someone shrinks to the size of a pea.', 'It was a dream, but the dream is still going.', 'The baddie needs help.',
    'Everyone swaps voices.', 'It starts raining sweets.', 'A door appears in a tree.', 'The map was upside down all along.',
    'Gravity switches off for one minute.', 'A message arrives from the future.', 'The smallest character saves the day.',
    'The weather does the opposite of what you want.', 'Someone remembers a very old promise.', 'Every animal starts to dance.',
    'Night and day swap.', 'A friend turns out to be a secret helper.', 'Everything turns purple.',
    'The ground becomes soft like jelly.', 'A giant wakes up.', 'Someone sneezes and things change colour.',
    'All the clocks stop.', 'The story moves to the moon.', 'A tiny door opens in the floor.', 'Everyone has to whisper.',
    'Something lost comes back.', 'Two characters swap bodies.', 'A storm carries them somewhere new.', 'The hero gets the hiccups.',
  ];

  const STARTERS = {
    first: ['Once upon a time…', 'Long ago…', 'One morning…'],
    mid: ['Then…', 'Suddenly…', 'Because of that…', 'Meanwhile…', 'But…', 'Luckily…', 'After that…', 'Just then…'],
    last: ['In the end…', 'Finally…', 'And from that day on…'],
    fortunately: ['Fortunately…', 'Luckily…', 'Just in time…'],
    unfortunately: ['Unfortunately…', 'Oh no…', 'But then…'],
    fuLast: ['Fortunately, in the end…', 'Luckily, at last…', 'And so, happily…'],
  };
  const SIX = [
    { k: 'Beginning', kind: 'who', s: ['Once upon a time there was…', 'This is the story of…', 'Long ago, in a faraway place, lived…'], help: 'Who is the story about?' },
    { k: 'Problem', kind: 'event', s: ['One day, a problem came:', 'Everything was fine until…', 'But then something went wrong:'], help: 'What goes wrong? What do they want?' },
    { k: 'Try 1', kind: 'thing', s: ['First, they tried…', 'So they decided to…', 'Their first idea was…'], help: 'How do they try to fix it? It does not work.' },
    { k: 'Try 2', kind: 'where', s: ['That did not work, so…', 'Next, they went to…', 'Then they had a new idea:'], help: 'A second try. Make things a bit worse.' },
    { k: 'Try 3', kind: 'thing', s: ['Last of all, they tried…', 'At the very last moment…', 'Then, with help from a friend…'], help: 'The last try. This one works.' },
    { k: 'Ending', kind: 'any', s: ['In the end…', 'And from that day on…', 'Finally, everyone…'], help: 'How does it end? How do they feel?' },
  ];
  const MODES = [
    { id: 'chain', step: 'Starter', name: 'Picture chain', icon: '🔗', line: 'Each card adds the next part of the story.' },
    { id: 'fu', step: 'Bigger', name: 'Fortunately, Unfortunately', icon: '🌗', line: 'Good news, then bad news, then good news.' },
    { id: 'six', step: 'Bigger', name: 'Story in 6', icon: '🗺️', line: 'A beginning, a problem, three tries, an ending.' },
    { id: 'own', step: 'Make your own', name: 'Story maker', icon: '🎬', line: 'One player picks six cards and a twist. The others tell it.' },
  ];
  const GUIDE = [
    { c: 0, s: 'Once upon a time…', ex: 'Once upon a time, a clever fox lived under a train seat.' },
    { c: 1, s: 'Then…', ex: 'Then the train stopped in the Sahara, and the fox jumped out.' },
    { c: 2, s: 'In the end…', ex: 'In the end, the fox found a key in the sand and unlocked a secret garden.' },
  ];
  const GUIDE_CARDS = [CARDS.findIndex((c) => c.t === 'a clever fox'), CARDS.findIndex((c) => c.t === 'the Sahara desert'), CARDS.findIndex((c) => c.t === 'a key')];

  const noun = (t) => t.replace(/^(a|an|the|some)\s+/i, '');
  const SMALL = ['of', 'a', 'an', 'the', 'that', 'and', 'in', 'on', 'to', 'with', 'at', 'by', 'for', 'from', 'up'];
  const cap = (s) => s.split(' ').map((w, i) => (i && SMALL.includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
  const plainCap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // Shelf entries: credit line, a date in ms (old entries: from the id 's' + base-36 time) and a small picture.
  const credit = (s) => (s.maker ? 'Made by ' + s.maker + ' · told by ' + (s.told || s.by) : 'Told by ' + s.by);
  const dateOf = (s) => s.t || (/^s[0-9a-z]+$/.test(s.id || '') ? parseInt(s.id.slice(1), 36) : undefined);
  const thumbSvg = (s) => {
    const cs = (s.cards || []).filter((x) => CARDS[x.c]).slice(0, 3);
    const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 136" role="img" aria-label="' + esc(s.title || 'A story') + '"><rect width="260" height="136" rx="14" fill="#fffdf8"/>' +
      cs.map((x, i) => { const c = CARDS[x.c]; return cardSvg(12 + i * 82, 12, c.e, esc(c.t.length > 16 ? noun(c.t).slice(0, 16) : c.t), c.k, x.col || '#23303a'); }).join('') + '</svg>';
  };
  const cardSvg = (x, y, e, label, kind, col) => {
    const K = KINDS[kind];
    return `<g transform="translate(${x} ${y})"><rect width="74" height="96" rx="9" fill="#fff" stroke="#23303a" stroke-width="2"/>` +
      `<path d="M0 9 a9 9 0 0 1 9 -9 h56 a9 9 0 0 1 9 9 v9 h-74z" fill="${K.color}"/>` +
      `<text x="37" y="13" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">${K.label.toUpperCase()}</text>` +
      `<circle cx="37" cy="48" r="20" fill="${K.tint}"/><text x="37" y="56" text-anchor="middle" font-size="22">${e}</text>` +
      `<text x="37" y="84" text-anchor="middle" font-size="8.5" font-weight="800" fill="#23303a">${label}</text>` +
      `<rect x="10" y="100" width="54" height="5" rx="2.5" fill="${col}"/></g>`;
  };
  const DIAGRAM = `<svg class="rd-storychain" style="display:block;width:100%;max-width:400px;height:auto;margin:10px auto;background:#fffdf8;border:2px solid #e4dccd;border-radius:14px" viewBox="0 0 340 190" role="img" aria-label="A story strip of three cards: a clever fox told by Shakti, the Sahara told by Appa, a key told by Amma">
    <text x="14" y="22" font-size="11" font-weight="800" fill="#66707a">THE STORY STRIP</text>
    ${cardSvg(20, 34, '🦊', 'a clever fox', 'who', '#e4572e')}
    <path d="M100 82 h12" stroke="#c9bfae" stroke-width="3" stroke-linecap="round"/>
    ${cardSvg(126, 34, '🏜️', 'the Sahara', 'where', '#2a9d8f')}
    <path d="M206 82 h12" stroke="#c9bfae" stroke-width="3" stroke-linecap="round"/>
    ${cardSvg(232, 34, '🔑', 'a key', 'thing', '#7b5ea7')}
    <text x="57" y="160" text-anchor="middle" font-size="10" font-weight="800" fill="#e4572e">Shakti</text>
    <text x="163" y="160" text-anchor="middle" font-size="10" font-weight="800" fill="#2a9d8f">Appa</text>
    <text x="269" y="160" text-anchor="middle" font-size="10" font-weight="800" fill="#7b5ea7">Amma</text>
    <text x="170" y="180" text-anchor="middle" font-size="10" font-weight="700" fill="#23303a">“…and the fox found a key in the sand.”</text>
  </svg>`;

  TD.register({
    id: 'storychain',
    title: 'Story Chain',
    icon: '📖',
    kind: 'table',
    coop: true,
    players: '2–3',
    time: '10–20 min',
    blurb: 'Picture cards, one story. Each player adds a sentence or two using their card.',
    skills: ['creativity', 'words', 'teamwork'],
    // Finished stories for the cross-game "Made on the train" shelf. Reads the saved shelf; no mount needed.
    made: () => (TD.store.get('storychain:shelf', []) || []).filter((s) => s && s.id && s.cards).map((s) => ({ key: s.id, title: s.title, by: s.maker || s.by, date: dateOf(s), svg: thumbSvg(s) })),
    coach: [
      'How can your card connect to the part just before?',
      'What does the main character want right now?',
      'Can you make the problem a little bit worse before it gets better?',
      'Use your card in a surprising way. A key could be a character.',
      'Who has not been in the story for a while? Bring them back.',
      'How does the character feel right now? Say it.',
    ],
    debrief: [
      'Which card was the hardest to fit in? How did you do it?',
      'Which part of the story surprised you most?',
      'Who was the main character in the end? Did that change on the way?',
      'If you told this story again, what would you change?',
      'Which sentence made the story go in a new direction?',
    ],
    rules: `
    <h3>Goal</h3><p class="goal">Make up one story together, one card at a time.</p>
    <h3>Setting up</h3><p>Sit so everyone can see the iPad. Pick a way to play. Nothing else is needed.</p>
    <h3>On your turn</h3>
    <ol>
      <li><b>Look</b> at your picture card. It is a who, a where, a thing or a what happens.</li>
      <li><b>Tap</b> one of the three ways to start your sentence.</li>
      <li><b>Say</b> one or two sentences out loud. Use your card.</li>
      <li><b>Tap</b> Done. The card joins the story strip.</li>
    </ol>
    <h3>How to win</h3><p class="win">Everyone wins when the story has an ending and a name.</p>
    <h3>Picture</h3>${DIAGRAM}
    <hr>
    <h3>Ways to play</h3>
    <ul>
      <li><b>Picture chain:</b> each card adds the next part.</li>
      <li><b>Fortunately, Unfortunately:</b> turns swap between good news and bad news.</li>
      <li><b>Story in 6:</b> a beginning, a problem, three tries and an ending. The frame shows where you are.</li>
      <li><b>Story maker:</b> one player secretly picks six cards and a twist. The others tell the story. The maker says when the twist comes.</li>
    </ul>
    <h3>At the end</h3>
    <p>One player retells the whole story from the strip. Then you name the story and each pick a favourite moment.</p>
    <h3>Tips</h3>
    <ul>
      <li>Listen to the sentence before yours. Start from where it stopped.</li>
      <li>A problem makes a story. Do not fix it too soon.</li>
      <li>Twist cards (if you turn them on) must go into your sentence too.</li>
      <li>You can swap your card once in each story.</li>
    </ul>
    <h3>Head start</h3>
    <p>Grown-ups must use their card in an unusual way, like a teapot as a house. Grown-ups never swap a card. Shakti may swap once per story.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Every sentence must have a colour word in it.</li>
      <li>Tell the whole story as if you were the main character: “I…”.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>People have told stories in a circle for thousands of years. In Marrakech, storytellers still tell tales to crowds in the big square, Jemaa el-Fnaa.</p>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-storychain')) {
        document.head.appendChild(h('style', { id: 'css-storychain' }, `
  .game-storychain .sc-hero { display: flex; justify-content: center; margin: 2px 0 10px; }
  .game-storychain .sc-hero .sc-card { margin: 0 -8px; }
  .game-storychain .sc-goal { font-size: 1.2rem; font-weight: 800; text-align: center; margin: 4px 0 14px; }
  .game-storychain .sc-modes { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
  .game-storychain .sc-mode { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; padding: 12px 14px; min-height: 96px; border-radius: 16px; border: 3px solid var(--line); background: #fff; box-shadow: 0 4px 0 var(--line); color: var(--ink); }
  .game-storychain .sc-mode .st { font-size: .75rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
  .game-storychain .sc-mode b { font-size: 1.1rem; }
  .game-storychain .sc-mode span.l { font-size: .9rem; color: var(--muted); line-height: 1.3; }
  .game-storychain .sc-mode.on { border-color: var(--rail); background: #e9f1f4; box-shadow: 0 4px 0 var(--rail); }
  .game-storychain .sc-card { --kc: #2a6f97; --kt: #e5eff6; position: relative; width: 190px; height: 248px; flex: none; perspective: 900px; }
  .game-storychain .sc-card.sm { width: 120px; height: 156px; }
  .game-storychain .sc-in { position: absolute; inset: 0; transition: transform .55s; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; }
  .game-storychain .sc-card.down .sc-in { transform: rotateY(180deg); }
  .game-storychain .sc-face { position: absolute; inset: 0; border-radius: 18px; border: 3px solid var(--ink); box-shadow: 0 6px 0 var(--ink); background: #fff; overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; }
  .game-storychain .sc-face .band { width: 100%; background: var(--kc); color: #fff; font-weight: 800; font-size: .8rem; letter-spacing: .1em; text-transform: uppercase; text-align: center; padding: 6px 0; }
  .game-storychain .sc-face .pic { margin: 18px 0 10px; width: 64%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff 0, var(--kt) 60%); border: 2px solid color-mix(in srgb, var(--kc) 30%, white); display: flex; align-items: center; justify-content: center; font-size: 4.2rem; line-height: 1; }
  .game-storychain .sc-card.sm .pic { margin: 10px 0 6px; font-size: 2.6rem; }
  .game-storychain .sc-face .txt { font-weight: 800; font-size: 1.2rem; line-height: 1.2; text-align: center; padding: 0 10px; }
  .game-storychain .sc-card.sm .txt { font-size: .8rem; }
  .game-storychain .sc-card.sm .band { font-size: .6rem; padding: 4px 0; }
  .game-storychain .sc-back { transform: rotateY(180deg); background: repeating-linear-gradient(45deg, #1f4e5f 0 12px, #2c6276 12px 24px); justify-content: center; color: #fff; }
  .game-storychain .sc-back span { font-size: 3.4rem; filter: drop-shadow(0 2px 2px rgba(0,0,0,.3)); }
  .game-storychain .sc-back b { letter-spacing: .12em; font-size: .85rem; margin-top: 8px; }
  .game-storychain .sc-card.down .sc-front { visibility: hidden; }
  .game-storychain .sc-twist .sc-face { --kc: #1f4e5f; background: #f1f6f8; }
  .game-storychain .sc-twist .txt { font-size: .95rem; line-height: 1.2; }
  .game-storychain .sc-twist .pic { width: 44%; margin: 12px 0 8px; font-size: 2.8rem; }
  .game-storychain button.sc-card { border: 0; background: none; padding: 0; display: block; }
  .game-storychain .glow { animation: sc-glow 1.4s ease-in-out infinite; border-radius: 18px; }
  @keyframes sc-glow { 0%, 100% { box-shadow: 0 0 0 0 rgba(242,182,50,.0); } 50% { box-shadow: 0 0 0 10px rgba(242,182,50,.55); } }
  .game-storychain .sc-card.glow { box-shadow: none; animation: none; }
  .game-storychain .sc-card.glow .sc-face { animation: sc-glow2 1.4s ease-in-out infinite; }
  @keyframes sc-glow2 { 0%, 100% { box-shadow: 0 6px 0 var(--ink), 0 0 0 0 rgba(242,182,50,0); } 50% { box-shadow: 0 6px 0 var(--ink), 0 0 0 12px rgba(242,182,50,.6); } }
  .game-storychain .sc-table { display: flex; gap: 16px; justify-content: center; align-items: center; flex-wrap: wrap; margin: 6px 0 14px; }
  .game-storychain .sc-status { font-size: 1.15rem; font-weight: 800; text-align: center; min-height: 3.2em; display: flex; align-items: center; justify-content: center; }
  .game-storychain .sc-starters { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 4px 0 10px; }
  .game-storychain .sc-st { min-height: 52px; padding: 8px 16px; border-radius: 999px; border: 3px solid var(--line); background: #fff; font-weight: 800; font-size: 1.05rem; color: var(--ink); }
  .game-storychain .sc-st.on { border-color: var(--pc, var(--rail)); background: color-mix(in srgb, var(--pc, var(--rail)) 14%, white); }
  .game-storychain .sc-say { text-align: center; font-size: 1.35rem; font-weight: 800; min-height: 1.6em; color: var(--pc, var(--ink)); }
  .game-storychain .sc-ex { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 14px; padding: 10px 14px; margin: 8px auto; max-width: 560px; font-weight: 700; }
  .game-storychain .sc-strip { display: flex; gap: 6px; overflow-x: auto; padding: 6px 2px 10px; -webkit-overflow-scrolling: touch; }
  .game-storychain .sc-strip.wrap { flex-wrap: wrap; justify-content: center; overflow: visible; }
  .game-storychain .sc-mini { flex: none; width: 62px; border-radius: 10px; border: 2px solid var(--ink); background: #fff; text-align: center; padding: 3px 2px 4px; position: relative; box-shadow: 0 3px 0 var(--ink); }
  .game-storychain .sc-mini .e { font-size: 1.7rem; line-height: 1.2; }
  .game-storychain .sc-mini .t { font-size: .6rem; font-weight: 800; line-height: 1.1; min-height: 2.2em; overflow: hidden; }
  .game-storychain .sc-mini .who { height: 6px; border-radius: 3px; margin: 3px 6px 0; }
  .game-storychain .sc-mini.back { background: repeating-linear-gradient(45deg, #1f4e5f 0 8px, #2c6276 8px 16px); color: #fff; }
  .game-storychain .sc-mini.tw { border-color: #1f4e5f; background: #eaf2f5; }
  .game-storychain .sc-mini.cur { outline: 4px solid var(--sun); outline-offset: 2px; }
  .game-storychain .sc-mini.big { width: 92px; }
  .game-storychain .sc-mini.big .e { font-size: 2.4rem; }
  .game-storychain .sc-mini.big .t { font-size: .72rem; }
  .game-storychain button.sc-mini { cursor: pointer; font: inherit; color: inherit; }
  .game-storychain .sc-mini .favs { position: absolute; top: -8px; right: -6px; display: flex; gap: 2px; }
  .game-storychain .sc-mini .favs i { width: 16px; height: 16px; border-radius: 50%; border: 2px solid #fff; display: block; }
  .game-storychain .sc-frame { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; margin: 0 0 10px; }
  .game-storychain .sc-frame div { text-align: center; font-size: .78rem; font-weight: 800; padding: 6px 2px; border-radius: 10px; background: #ece4d5; color: var(--muted); }
  .game-storychain .sc-frame div.done { background: #dcefe9; color: #14584f; }
  .game-storychain .sc-frame div.now { background: var(--rail); color: #fff; }
  .game-storychain .sc-fu { display: inline-block; padding: 4px 12px; border-radius: 999px; font-weight: 800; font-size: .95rem; }
  .game-storychain .sc-fu.good { background: #fff1c7; color: #7a5400; }
  .game-storychain .sc-fu.bad { background: #e3e8f0; color: #33415a; }
  .game-storychain .sc-guide { background: #fff3cf; border: 2px solid #e0b94a; border-radius: 14px; padding: 10px 14px 14px; }
  .game-storychain .sc-guide-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px; }
  .game-storychain .sc-guide-n { background: #e0b94a; color: #3b2a00; border-radius: 8px; padding: 2px 8px; font-size: .85rem; font-weight: 800; }
  .game-storychain .sc-guide .sc-card .sc-face, .game-storychain .sc-guide .sc-mini { background-color: #fff; }
  @media (prefers-reduced-motion: reduce) { .game-storychain .glow, .game-storychain .sc-card.glow .sc-face { animation: none; box-shadow: 0 0 0 5px rgba(242,182,50,.7); } }
  .game-storychain .sc-shelf-item { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; padding: 10px 12px; border: 2px solid var(--line); border-radius: 14px; background: #fff; min-height: 60px; }
  .game-storychain .sc-shelf-item + .sc-shelf-item { margin-top: 8px; }
  .game-storychain .sc-shelf-item .em { font-size: 1.3rem; letter-spacing: 2px; white-space: nowrap; overflow: hidden; max-width: 40%; }
  .game-storychain .sc-shelf-item b { display: block; }
  .game-storychain .sc-titles { display: grid; gap: 8px; }
  .game-storychain .sc-title-opt { min-height: 56px; padding: 10px 16px; border-radius: 14px; border: 3px solid var(--line); background: #fff; font-weight: 800; font-size: 1.1rem; text-align: left; color: var(--ink); box-shadow: 0 3px 0 var(--line); }
  .game-storychain .sc-title-opt.on { border-color: var(--rail); background: #e9f1f4; box-shadow: 0 3px 0 var(--rail); }
  .game-storychain .sc-booktitle { font-size: 1.9rem; text-align: center; font-weight: 800; margin: 8px 0; }
  .game-storychain .sc-pick3 { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
  .game-storychain .sc-pick3 button.sc-card { border: 0; background: none; padding: 0; }
  .game-storychain .sc-pick3 button.sc-card.on .sc-face { border-color: var(--sun); box-shadow: 0 6px 0 #b9860f, 0 0 0 5px var(--sun); }
  .game-storychain .sc-twopts { display: grid; gap: 8px; max-width: 560px; margin: 0 auto; }
  .game-storychain .kb { max-width: 620px; margin: 8px auto 0; }
  .game-storychain .kb-out { min-height: 54px; border: 3px solid var(--line); border-radius: 14px; background: #fffdf8; font-size: 1.4rem; font-weight: 800; padding: 8px 14px; margin-bottom: 8px; text-align: center; }
  .game-storychain .kb-row { display: flex; gap: 5px; justify-content: center; margin-top: 5px; }
  .game-storychain .kb-row button { flex: 1 1 0; max-width: 54px; min-height: 50px; border-radius: 10px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: 1.1rem; box-shadow: 0 2px 0 var(--line); padding: 0; }
  .game-storychain .kb-row button.w { max-width: 200px; flex-grow: 4; font-size: .95rem; }
  .game-storychain .kb-row button.m { max-width: 90px; flex-grow: 1.6; font-size: .95rem; }
  .game-storychain .sc-book { background: #fffdf6; border: 3px solid var(--ink); border-radius: 20px; box-shadow: 0 6px 0 var(--ink); padding: 14px 18px 16px; max-width: 760px; margin: 0 auto; text-align: left; }
  .game-storychain .sc-book .sc-booktitle { margin: 2px 0 0; }
  .game-storychain .sc-book .by { text-align: center; color: var(--muted); font-weight: 700; margin-bottom: 6px; }
  .game-storychain .sc-row { display: flex; gap: 12px; align-items: center; padding: 8px 0; border-top: 2px dashed #e4dccd; }
  .game-storychain .sc-row .sc-mini { width: 66px; }
  .game-storychain .sc-row .ln { flex: 1; min-width: 0; font-size: 1.1rem; font-weight: 700; line-height: 1.35; }
  .game-storychain .sc-row .ln .s { font-weight: 800; color: var(--pc); }
  .game-storychain .sc-row .ln .q { display: block; font-weight: 700; color: var(--ink); font-size: 1.15rem; }
  .game-storychain .sc-row .ln .tw { display: block; font-size: .95rem; color: #1f4e5f; font-weight: 800; }
  .game-storychain .sc-row .ln .tb { display: block; font-size: .8rem; color: var(--muted); font-weight: 800; }
  .game-storychain .sc-book .fv { list-style: none; padding: 8px 0 0; margin: 0; border-top: 2px dashed #e4dccd; font-weight: 700; }
  .game-storychain .sc-book .fv li { padding: 2px 0; }
  .game-storychain .sc-line { max-width: 620px; margin: 6px auto 0; text-align: center; }
  .game-storychain .sc-line .q { font-size: 1.2rem; font-weight: 800; margin: 4px 0; }
  @media (min-width: 700px) {
    .game-storychain .sc-card { width: 240px; height: 314px; }
    .game-storychain .sc-card .sc-face .pic { font-size: 5.2rem; }
    .game-storychain .sc-card .sc-face .txt { font-size: 1.45rem; }
    .game-storychain .sc-twist .sc-face .txt { font-size: 1.15rem; }
    .game-storychain .sc-twist .sc-face .pic { font-size: 3.4rem; }
    .game-storychain .sc-card.sm { width: 120px; height: 156px; }
    .game-storychain .sc-card.sm .sc-face .pic { font-size: 2.6rem; }
    .game-storychain .sc-card.sm .sc-face .txt { font-size: .8rem; }
    .game-storychain .sc-mini { width: 76px; }
    .game-storychain .sc-mini .e { font-size: 2.1rem; }
    .game-storychain .sc-mini .t { font-size: .7rem; }
    .game-storychain .sc-mini.big { width: 100px; }
    .game-storychain .sc-mini.big .e { font-size: 2.6rem; }
    .game-storychain .sc-mini.big .t { font-size: .78rem; }
  }
  @media (min-width: 700px) and (max-height: 900px) {
    .game-storychain .sc-card { width: 200px; height: 262px; }
    .game-storychain .sc-card .sc-face .pic { font-size: 4.6rem; margin: 12px 0 8px; }
  }
  @media (max-width: 520px) {
    .game-storychain .sc-card { width: 150px; height: 200px; }
    .game-storychain .sc-face .pic { font-size: 3.2rem; margin: 12px 0 8px; }
    .game-storychain .sc-face .txt { font-size: 1rem; }
    .game-storychain .sc-twist .txt { font-size: .8rem; }
    .game-storychain .sc-card.sm { width: 104px; height: 138px; }
    .game-storychain .sc-frame div { font-size: .62rem; padding: 5px 1px; }
    .game-storychain .sc-st { font-size: .95rem; padding: 6px 12px; }
    .game-storychain .kb-row { gap: 3px; }
    .game-storychain .kb-row button { min-height: 46px; font-size: 1rem; }
  }
  `));
      }

      const top = () => window.scrollTo(0, 0);
      let st = TD.store.get('storychain:game', null);
      if (st && st.v !== 1) st = null;
      let shelf = TD.store.get('storychain:shelf', []);
      const save = () => { if (st) TD.store.set('storychain:game', st); };
      const decks = {};
      Object.keys(BYKIND).forEach((k) => { decks[k] = TD.deck('storychain:' + k, BYKIND[k]); });
      const twistDeck = TD.deck('storychain:twist', TWISTS.map((_, i) => i));
      let alive = true, again = 0; // again: stories finished this visit, so the next one starts with the next player
      // First visit: offer the quick one. Any tap in the game drops the offer card (without marking it seen).
      let offered = false;
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
      root.addEventListener('click', dropOffer, true);
      // ---------- motion ----------
      // Views repaint from st; these show how the cards got there. A tap anywhere finishes what is moving first.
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
      root.addEventListener('click', settle, true);
      const bigCard = () => root.querySelector('.sc-table .sc-card');
      // A card turns face up where it lies (slide: it is dealt in from the left first).
      function flipIn(card, slide) {
        const inn = card && card.querySelector('.sc-in');
        if (!inn) return null;
        TD.sound('page');
        return play((tl) => {
          tl.set(inn, { transition: 'none' });
          if (slide) tl.fromTo(card, { x: -56, opacity: 0 }, { x: 0, opacity: 1, duration: 0.28, ease: 'power2.out' }, 0);
          tl.fromTo(inn, { rotationY: 180 }, { rotationY: 0, duration: 0.5, ease: 'power2.inOut' }, slide ? 0.08 : 0);
          tl.set(inn, { clearProps: 'transform,transition' });
          tl.set(card, { clearProps: 'transform,opacity' });
        });
      }
      // The card just told glides from the table into its place on the story strip.
      function toStrip(from, k) {
        const m = root.querySelector('.sc-mini[data-k="' + k + '"]');
        if (m && from) return TD.fx.move(m, null, { from, duration: 0.45, sound: 'slide' });
        return null;
      }
      const rotate = (ps) => { const k = again % ps.length; return ps.slice(k).concat(ps.slice(0, k)); };

      // Draw one card of a kind that is not already in this story.
      function draw(kind, avoid) {
        if (kind === 'any') kind = TD.pick(['who', 'where', 'thing', 'event']);
        const used = new Set(avoid || []);
        for (let i = 0; i < 12; i++) { const c = decks[kind].next(); if (!used.has(c)) return c; }
        return BYKIND[kind].find((c) => !used.has(c));
      }
      const usedCards = () => (st ? st.cards.map((x) => x.c).concat(st.cur ? [st.cur.c] : []).concat(st.own ? st.own.plan : []) : []);

      function cardEl(ci, opts) {
        opts = opts || {};
        const c = CARDS[ci], K = KINDS[c.k];
        return h(opts.button ? 'button' : 'div', { class: 'sc-card' + (opts.sm ? ' sm' : '') + (opts.down ? ' down' : '') + (opts.glow ? ' glow' : '') + (opts.on ? ' on' : ''), style: '--kc:' + K.color + ';--kt:' + K.tint, onclick: opts.onclick, 'aria-label': opts.down ? 'Face-down card' : c.t },
          // The back comes first and the face last: where backface-visibility is ignored (Playwright's WebKit), the
          // later face paints on top, and a face-down card hides its face with visibility (CSS below).
          h('div', { class: 'sc-in' },
            h('div', { class: 'sc-face sc-back' }, h('span', null, '📖'), h('b', null, 'STORY CHAIN')),
            h('div', { class: 'sc-face sc-front' }, h('div', { class: 'band' }, K.label), h('div', { class: 'pic' }, c.e), h('div', { class: 'txt' }, c.t))));
      }
      function twistEl(ti) {
        return h('div', { class: 'sc-card sc-twist' }, h('div', { class: 'sc-in' },
          h('div', { class: 'sc-face' }, h('div', { class: 'band' }, 'Twist'), h('div', { class: 'pic', style: '--kt:#dbe8ee' }, '🌀'), h('div', { class: 'txt' }, TWISTS[ti]))));
      }
      function mini(x, opts) {
        opts = opts || {};
        const c = CARDS[x.c];
        const kids = [h('div', { class: 'e' }, opts.back ? '📖' : c.e), h('div', { class: 't' }, opts.back ? (opts.label || '') : c.t),
          h('div', { class: 'who', style: 'background:' + (x.col || 'transparent') })];
        if (opts.favs && opts.favs.length) kids.push(h('div', { class: 'favs' }, opts.favs.map((col) => h('i', { style: 'background:' + col }))));
        return h(opts.onclick ? 'button' : 'div', { class: 'sc-mini' + (opts.back ? ' back' : '') + (opts.cur ? ' cur' : '') + (opts.big ? ' big' : ''), onclick: opts.onclick, title: opts.back ? null : c.t, 'data-k': opts.k != null ? String(opts.k) : null }, kids);
      }
      function stripEl(opts) {
        opts = opts || {};
        const s = h('div', { class: 'sc-strip wrap' });
        st.cards.forEach((x, i) => {
          if (x.tw != null) s.appendChild(h('div', { class: 'sc-mini tw', title: TWISTS[x.tw] }, h('div', { class: 'e' }, '🌀'), h('div', { class: 't' }, 'Twist'), h('div', { class: 'who', style: 'background:' + st.players[x.p].color })));
          s.appendChild(mini({ c: x.c, col: st.players[x.p].color }, { k: i, cur: opts.cur === i, big: opts.big, onclick: opts.onclick ? () => opts.onclick(i) : null, favs: opts.favs ? opts.favs(i) : null }));
        });
        if (st.own && opts.backs) for (let i = st.cards.length; i < 6; i++) s.appendChild(mini({ c: st.own.plan[i] }, { back: true, label: SIX[i].k }));
        return s;
      }
      function frameEl(pos) {
        return h('div', { class: 'sc-frame', 'aria-label': 'Story frame' }, SIX.map((s, i) => h('div', { class: i < pos ? 'done' : i === pos ? 'now' : '' }, (i < pos ? '✓ ' : '') + s.k)));
      }

      // ---------- on-screen keyboard (no system keyboard) ----------
      // Titles: Every Word Starts Big. Sentences (sentence = true): only the first word and the word after . ? !
      function keyboard(initial, max, onChange, sentence) {
        let val = initial || '';
        const out = h('div', { class: 'kb-out' });
        const paint = () => { out.textContent = val || ' '; onChange(val); };
        const key = (label, fn, cls) => h('button', { class: cls || '', onclick: () => { fn(); TD.sound('tap'); paint(); } }, label);
        const big = () => (sentence ? !val.trim() || /[.?!]\s$/.test(val) : !val || val.slice(-1) === ' ');
        const add = (ch) => { if (val.length < max) val += ch; };
        const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, ri) => h('div', { class: 'kb-row' },
          r.split('').map((ch) => key(ch, () => add(big() ? ch : ch.toLowerCase()))),
          ri === 2 ? key('⌫', () => { val = val.slice(0, -1); }, 'm') : null));
        rows.push(h('div', { class: 'kb-row' }, key('space', () => { if (val && val.length < max && val.slice(-1) !== ' ') val += ' '; }, 'w'), key("'", () => add("'"), ''),
          sentence ? key(',', () => add(','), '') : null, sentence ? key('.', () => add('.'), '') : null, sentence ? key('?', () => add('?'), '') : null,
          key('Clear', () => { val = ''; }, 'm')));
        const el = h('div', { class: 'kb' }, out, rows);
        paint();
        return el;
      }

      // ---------- home ----------
      function home() {
        TD.clear(root); top();
        if (st && st.phase === 'guide') { st = null; TD.store.del('storychain:game'); }
        const hero = h('div', { class: 'sc-hero', 'aria-hidden': 'true' },
          [GUIDE_CARDS[0], GUIDE_CARDS[1], GUIDE_CARDS[2]].map((ci, i) => { const e = cardEl(ci, { sm: true }); e.style.transform = 'rotate(' + [-9, 0, 9][i] + 'deg) translateY(' + [8, 0, 8][i] + 'px)'; return e; }));
        const card = h('div', { class: 'card center' }, hero,
          h('p', { class: 'sc-goal' }, 'Take turns adding to one story, using picture cards.'));
        if (st) {
          card.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: resume }, resumeLabel()),
            h('button', { class: 'btn ghost', onclick: () => { st = null; TD.store.del('storychain:game'); home(); } }, 'Start a new one')));
        } else {
          card.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn primary big', 'data-quick': true, onclick: guideStart }, '▶ Try a quick one')));
          card.appendChild(h('p', { class: 'small muted mt' }, 'Three cards, about two minutes. It shows you how.'));
        }
        root.appendChild(card);
        // After the card is on the page, so the offer finds the Try button (data-quick) and glows it instead.
        if (!st && !offered) { offered = true; TD.offerGuide('storychain', () => guideStart()); }
        let chosen = TD.store.get('storychain:mode', 'chain');
        const modes = h('div', { class: 'sc-modes' });
        const drawModes = () => {
          TD.clear(modes);
          MODES.forEach((m, i) => modes.appendChild(h('button', { class: 'sc-mode' + (chosen === m.id ? ' on' : ''), onclick: () => { chosen = m.id; TD.store.set('storychain:mode', m.id); drawModes(); } },
            h('span', { class: 'st' }, (i + 1) + ' · ' + m.step), h('b', null, m.icon + ' ' + m.name), h('span', { class: 'l' }, m.line))));
        };
        drawModes();
        root.appendChild(h('div', { class: 'card' }, h('h2', null, 'Pick a way to play'), modes,
          h('div', { class: 'row center mt' }, h('button', { class: 'btn sun big', onclick: () => setup(chosen) }, 'Next: who is playing ›'))));
        root.appendChild(shelfCard());
      }

      // What the home's Continue button says depends on what happens next, not on the card count alone.
      function resumeLabel() {
        if (st.phase === 'build') return 'Continue: ' + st.players[st.own.maker].name + ' picks the cards';
        if (st.phase === 'retell') return 'Continue: retell it';
        if (st.phase === 'name') return 'Continue: name the story';
        if (st.phase === 'fav') return 'Continue: favourite moments';
        return 'Continue the story (card ' + Math.min(st.cards.length + 1, st.len) + ')';
      }
      // A finished story as a page of a picture book: one line per card in the teller's colour, the twist inline,
      // then the favourites. Old shelf entries (no starters saved) show their cards only.
      function bookPage(s, label) {
        const favCols = (k) => (s.favK || []).map((f, j) => (f === k ? (s.favCol || [])[j] : null)).filter(Boolean);
        const rows = s.cards.some((x) => x.s) ? s.cards.map((x, k) => {
          const c = CARDS[x.c];
          if (!c) return null;
          return h('div', { class: 'sc-row', style: '--pc:' + (x.col || 'var(--ink)') }, mini({ c: x.c, col: x.col }, { favs: favCols(k) }),
            h('div', { class: 'ln' }, h('span', { class: 's' }, x.s || ''), ' ' + c.t,
              x.tw != null && TWISTS[x.tw] ? h('span', { class: 'tw' }, '🌀 Twist: ' + TWISTS[x.tw]) : null,
              x.line ? h('span', { class: 'q' }, '“' + x.line + '”') : null,
              x.who ? h('span', { class: 'tb' }, 'told by ' + x.who) : null));
        }) : [h('div', { class: 'sc-strip wrap' }, s.cards.map((x) => mini({ c: x.c, col: x.col }, { big: true })))];
        return h('div', { class: 'sc-book' }, h('div', { class: 'small muted center' }, label || 'From the story shelf'),
          h('div', { class: 'sc-booktitle' }, s.title), h('div', { class: 'by' }, credit(s) + (s.date ? ' · ' + s.date : '')), rows,
          s.favs && s.favs.length ? h('ul', { class: 'fv' }, s.favs.map((f) => h('li', null, '⭐ ' + f))) : null);
      }
      function shelfCard() {
        const c = h('div', { class: 'card' }, h('h2', null, '📚 Story shelf'));
        if (!shelf.length) { c.appendChild(h('p', { class: 'muted' }, 'Stories you finish and name are kept here, on this device.')); return c; }
        shelf.slice().reverse().forEach((s) => c.appendChild(h('button', { class: 'sc-shelf-item', onclick: () => shelfView(s.id) },
          h('span', { class: 'em' }, s.cards.map((x) => CARDS[x.c] ? CARDS[x.c].e : '').join('')),
          h('span', { style: 'flex:1;min-width:0' }, h('b', null, s.title), h('span', { class: 'small muted' }, credit(s) + ' · ' + s.date)), h('span', { class: 'muted' }, '›'))));
        return c;
      }
      function shelfView(id) {
        const s = shelf.find((x) => x.id === id);
        if (!s) return home();
        TD.clear(root); top();
        const msg = h('div');
        root.appendChild(h('div', { 'data-menu': true }, bookPage(s),
          h('p', { class: 'mt center' }, s.cards.some((x) => x.s) ? 'Read it out loud, or retell it in your own words.' : 'Can you retell it from the cards?'),
          h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: home }, '‹ Back'),
            h('button', { class: 'btn ghost', onclick: () => {
              TD.clear(msg);
              msg.appendChild(h('div', { class: 'row center mt' }, h('b', null, 'Delete this story?'),
                h('button', { class: 'btn', onclick: () => { shelf = shelf.filter((x) => x.id !== id); TD.store.set('storychain:shelf', shelf); home(); } }, 'Yes, delete'),
                h('button', { class: 'btn ghost', onclick: () => TD.clear(msg) }, 'No')));
            } }, '🗑️ Delete')), msg));
      }

      // ---------- guided first round ----------
      let G = null;
      function guideStart() {
        TD.store.set('guide:storychain', true); dropOffer();
        const names = TD.names();
        const players = [0, 1].map((i) => ({ name: names[i], color: TD.COLORS[i] }));
        G = { step: 0, players, flipped: false, said: false, starter: null };
        guideView();
      }
      function guideView() {
        TD.clear(root); top();
        const n = G.step; // 0..2 = cards, 3 = retell, 4 = done
        const box = h('div', { class: 'sc-guide' });
        box.appendChild(h('div', { class: 'sc-guide-top' },
          h('span', { class: 'sc-guide-n' }, (n + 1) + ' of 5'),
          h('button', { class: 'btn ghost', onclick: () => { G = null; home(); } }, n >= 4 ? 'Close' : 'Skip')));
        root.appendChild(box);
        if (n < 3) {
          const g = GUIDE[n], p = G.players[n % 2];
          const status = h('div', { class: 'sc-status', style: 'color:' + p.color });
          box.appendChild(status);
          const table = h('div', { class: 'sc-table' });
          const ce = cardEl(GUIDE_CARDS[g.c], { down: !G.flipped, glow: !G.flipped, button: true, onclick: () => { if (G.flipped) return; G.flipped = true; guideView(); flipIn(bigCard()); } });
          table.appendChild(ce);
          box.appendChild(table);
          if (!G.flipped) status.textContent = p.name + ': tap the glowing card to turn it over.';
          else if (!G.starter) {
            status.textContent = p.name + ': tap a way to start your sentence.';
            const opts = n === 0 ? STARTERS.first : n === 2 ? STARTERS.last : ['Then…', 'Suddenly…', 'Because of that…'];
            box.appendChild(h('div', { class: 'sc-starters' }, opts.map((s) => h('button', { class: 'sc-st' + (s === g.s ? ' glow' : ''), onclick: () => { G.starter = s; TD.sound('tap'); guideView(); } }, s))));
          } else {
            status.textContent = p.name + ': say one or two sentences out loud. Use the card.';
            box.appendChild(h('div', { class: 'sc-say', style: '--pc:' + p.color }, G.starter));
            box.appendChild(h('div', { class: 'sc-ex' }, '💡 For example: “' + g.ex + '”'));
            box.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big glow', onclick: () => {
              const from = TD.fx.where(bigCard()), k = G.step;
              G.step++; G.flipped = false; G.starter = null; guideView(); toStrip(from, k);
            } }, 'I said it ›')));
          }
          if (n > 0) box.appendChild(h('div', { class: 'mt' }, h('div', { class: 'small muted center' }, 'The story strip so far'),
            h('div', { class: 'sc-strip wrap' }, GUIDE.slice(0, n).map((x, i) => mini({ c: GUIDE_CARDS[x.c], col: G.players[i % 2].color }, { k: i })))));
        } else if (n === 3) {
          box.appendChild(h('div', { class: 'sc-status' }, 'Everyone: look at the strip. Tell the whole story again, card by card.'));
          box.appendChild(h('div', { class: 'sc-strip wrap glow', style: 'padding:10px' }, GUIDE.map((x, i) => mini({ c: GUIDE_CARDS[x.c], col: G.players[i % 2].color }, { big: true, k: i }))));
          box.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big glow', onclick: () => { G.step = 4; TD.sound('chime'); guideView(); } }, 'We told it ›')));
        } else {
          box.appendChild(h('div', { class: 'sc-status' }, 'You told a 3-card story together. That is the whole game. Your go.'));
          box.appendChild(h('p', { class: 'center' }, 'A real story has 6 to 12 📖 cards. At the end you name it and pick favourite moments.'));
          box.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => { G = null; setup('chain'); } }, '▶ Play Picture chain'),
            h('button', { class: 'btn ghost', onclick: () => { G = null; home(); } }, 'See all the ways to play')));
        }
      }

      // ---------- setup ----------
      function setup(mode) {
        TD.clear(root); top();
        const m = MODES.find((x) => x.id === mode);
        let len = TD.store.get('storychain:len', 9);
        let twists = TD.store.get('storychain:twists', false);
        const extra = h('div', { class: 'stack' });
        const drawExtra = () => {
          TD.clear(extra);
          if (mode === 'chain' || mode === 'fu') {
            const seg = h('div', { class: 'seg' });
            [[6, 'Short · 6 cards'], [9, 'Medium · 9'], [12, 'Long · 12']].forEach(([n, l]) => seg.appendChild(h('button', { class: 'seg-btn' + (len === n ? ' on' : ''), onclick: () => { len = n; TD.store.set('storychain:len', n); drawExtra(); } }, l)));
            extra.appendChild(h('div', null, h('b', null, 'Story length'), seg));
          } else extra.appendChild(h('p', { class: 'small muted' }, 'This story always has 6 cards.'));
          if (mode !== 'own') {
            const seg2 = h('div', { class: 'seg' });
            [[false, 'No twists'], [true, '🌀 Twist cards now and then']].forEach(([v, l]) => seg2.appendChild(h('button', { class: 'seg-btn' + (twists === v ? ' on' : ''), onclick: () => { twists = v; TD.store.set('storychain:twists', v); drawExtra(); } }, l)));
            extra.appendChild(h('div', null, h('b', null, 'Twists'), seg2));
          } else extra.appendChild(h('p', { class: 'small muted' }, 'Player 1 is the story maker and picks the cards in secret.'));
        };
        drawExtra();
        root.appendChild(h('p', { class: 'center' }, h('b', null, m.icon + ' ' + m.name), ' · ', m.line));
        TD.playerSetup(root, { id: 'storychain', min: 2, max: 3, extra, startLabel: mode === 'own' ? 'Start: the maker picks cards' : 'Deal the first card' }, (ps) => {
          const players = rotate(ps).map((p) => ({ name: p.name, color: p.color }));
          st = { v: 1, mode, players, len: (mode === 'six' || mode === 'own') ? 6 : len, twists: mode === 'own' ? false : twists,
            cards: [], cur: null, swaps: players.map(() => 0), phase: 'turn', starter: null, nTw: 0, lastTw: -9,
            title: '', favs: [], favTurn: 0, retell: null, own: null, id: 's' + Date.now().toString(36) };
          if (mode === 'own') {
            st.own = { maker: 0, plan: [], offers: [], twistOpts: [], twist: null, twistAt: null, rerolls: 0 };
            st.phase = 'build';
            save();
            TD.passTo(st.players[0], st.players[0].name + ' picks the cards in secret. Everyone else, look away.').then(() => { if (alive) buildView(); });
            return;
          }
          deal(); save(); turnView();
        });
      }
      function resume() {
        if (st.phase === 'build') return TD.passTo(st.players[st.own.maker], st.players[st.own.maker].name + ' is picking cards. Everyone else, look away.').then(() => { if (alive) buildView(); });
        if (st.phase === 'turn') return turnView();
        endView();
      }

      // ---------- turns ----------
      const tellers = () => (st.own ? st.players.map((_, i) => i).filter((i) => i !== st.own.maker) : st.players.map((_, i) => i));
      const turnPlayer = (n) => { const t = tellers(); return t[n % t.length]; };
      function kindFor(n) {
        if (st.mode === 'six') return SIX[n].kind;
        if (n === 0) return 'who';
        const prev = st.cards.length ? CARDS[st.cards[st.cards.length - 1].c].k : null;
        const w = [['who', 2], ['where', 2], ['thing', 3], ['event', 3]].filter(([k]) => k !== prev);
        let r = Math.random() * w.reduce((a, b) => a + b[1], 0);
        for (const [k, x] of w) { r -= x; if (r < 0) return k; }
        return 'thing';
      }
      function deal() {
        const n = st.cards.length;
        if (st.own) { st.cur = { c: st.own.plan[n], tw: null, shown: false }; st.starter = null; return; }
        const c = draw(kindFor(n), usedCards());
        let tw = null;
        if (st.twists && n >= 2 && n < st.len - 1 && st.nTw < 2 && n - st.lastTw > 2 && Math.random() < 0.3) { tw = twistDeck.next(); st.nTw++; st.lastTw = n; }
        st.cur = { c, tw, shown: false };
        st.starter = null;
      }
      function startersFor(n) {
        if (st.mode === 'six' || st.mode === 'own') return SIX[n].s;
        if (n === 0) return STARTERS.first;
        if (n === st.len - 1) return st.mode === 'fu' ? STARTERS.fuLast : STARTERS.last;
        if (st.mode === 'fu') return n % 2 ? STARTERS.fortunately : STARTERS.unfortunately;
        if (!st.cur.mid) st.cur.mid = TD.shuffle(STARTERS.mid).slice(0, 3);
        return st.cur.mid;
      }
      function turnView() {
        TD.clear(root); top();
        const n = st.cards.length, pi = turnPlayer(n), p = st.players[pi];
        const banner = TD.turnBanner();
        banner.set(p, p.name + (st.own ? ' tells part ' + (n + 1) + ' of 6' : ' · 📖 card ' + (n + 1) + ' of ' + st.len));
        root.appendChild(banner);
        if (st.mode === 'six' || st.mode === 'own') root.appendChild(frameEl(n));
        if (st.mode === 'fu' && n > 0 && n < st.len - 1) root.appendChild(h('div', { class: 'center mb' }, n % 2 ? h('span', { class: 'sc-fu good' }, '☀️ Good news turn') : h('span', { class: 'sc-fu bad' }, '🌧️ Bad news turn')));
        const status = h('div', { class: 'sc-status', style: 'color:' + p.color });
        root.appendChild(status);
        const table = h('div', { class: 'sc-table' });
        const showing = st.cur.shown || !st.own;
        const ce = cardEl(st.cur.c, { down: !showing, glow: !showing, button: !showing, onclick: !showing ? () => { st.cur.shown = true; save(); turnView(); flipIn(bigCard()); } : null });
        table.appendChild(ce);
        const tw = st.cur.tw != null ? st.cur.tw : (st.own && st.own.twistAt === n ? st.own.twist : null);
        if (tw != null && showing) table.appendChild(twistEl(tw));
        root.appendChild(table);
        if (!showing) { status.textContent = p.name + ': tap the card to turn it over.'; }
        else {
          const what = (st.mode === 'six' || st.mode === 'own') ? SIX[n].help : (st.mode === 'fu' && n > 0 && n < st.len - 1) ? (n % 2 ? 'Something good happens.' : 'Something bad happens.') : n === 0 ? 'Start the story.' : n === st.len - 1 ? 'Last card: end the story.' : 'Add the next part.';
          status.textContent = p.name + ': ' + (st.starter ? 'say one or two sentences. Use the card' + (tw != null ? ' and the twist.' : '.') : 'tap a way to start. ' + what);
          root.appendChild(h('div', { class: 'sc-starters', style: '--pc:' + p.color }, startersFor(n).map((s) => h('button', { class: 'sc-st' + (st.starter === s ? ' on' : ''), onclick: () => { st.starter = s; save(); turnView(); TD.fx.pop(root.querySelector('.sc-say'), { scale: 1.06, sound: 'tap' }); } }, s))));
          root.appendChild(h('div', { class: 'sc-say', style: '--pc:' + p.color }, st.starter ? st.starter : ''));
        }
        const maxSwaps = 1;
        const btns = h('div', { class: 'row center mt' });
        if (n > 0) btns.appendChild(h('button', { class: 'btn ghost', onclick: undo }, '↶ Take back'));
        if (!st.own && showing) btns.appendChild(h('button', { class: 'btn ghost', disabled: st.swaps[pi] >= maxSwaps, onclick: () => {
          st.swaps[pi]++; const k = CARDS[st.cur.c].k; st.cur.c = draw(k, usedCards()); st.cur.mid = null; st.cur.line = null; save(); turnView(); flipIn(bigCard(), true);
        } }, st.swaps[pi] >= maxSwaps ? 'Swap used' : '🔄 Swap card (1 left)'));
        if (st.own && showing && st.own.twist != null && st.own.twistAt == null && n > 0) {
          const mk = st.players[st.own.maker];
          btns.appendChild(h('button', { class: 'btn', style: 'border-color:' + mk.color + ';color:' + mk.color + ';box-shadow:0 3px 0 ' + mk.color, onclick: () => { st.own.twistAt = n; save(); TD.sound('chime'); turnView(); } }, '🌀 ' + mk.name + ': play the twist now'));
        }
        btns.appendChild(h('button', { class: 'btn primary big', disabled: !showing || !st.starter, onclick: doneTurn }, n === st.len - 1 ? 'Done: the end ›' : 'Done, next player ›'));
        root.appendChild(btns);
        if (st.cards.length) root.appendChild(h('div', { class: 'mt' }, h('div', { class: 'small muted center' }, 'Story strip'), stripEl({ backs: !!st.own })));
        else if (st.own) root.appendChild(h('div', { class: 'mt' }, stripEl({ backs: true })));
      }
      function doneTurn() {
        const n = st.cards.length, pi = turnPlayer(n);
        const tw = st.cur.tw != null ? st.cur.tw : (st.own && st.own.twistAt === n ? st.own.twist : null);
        st.cards.push({ c: st.cur.c, p: pi, s: st.starter, tw, line: st.cur.line || null });
        const from = TD.fx.where(bigCard());
        if (st.cards.length >= st.len) { st.cur = null; st.phase = 'retell'; st.retell = { by: null, pos: 0 }; save(); endView(); toStrip(from, n); return; }
        deal(); save(); turnView();
        toStrip(from, n);
        // The next card is dealt face down and turns over (in Story maker it waits for a tap).
        if (st.cur.shown || !st.own) flipIn(bigCard(), true);
      }
      function undo() {
        const last = st.cards.pop();
        if (!last) return;
        if (st.own && st.own.twistAt === st.cards.length) { /* keep the twist on this card */ }
        else if (st.own && st.own.twistAt != null && st.own.twistAt > st.cards.length) st.own.twistAt = null;
        st.cur = { c: last.c, tw: st.own ? null : last.tw, shown: true, line: last.line || null }; // a written line comes back with its card
        st.starter = last.s;
        st.phase = 'turn';
        save(); TD.sound('tap'); turnView();
      }

      // ---------- Story maker: build in secret ----------
      function buildView() {
        TD.clear(root); top();
        const o = st.own, mk = st.players[o.maker], pos = o.plan.length;
        const banner = TD.turnBanner();
        banner.set(mk, mk.name + ' is the story maker');
        root.appendChild(banner);
        root.appendChild(h('div', { class: 'row center mb' }, h('span', { class: 'chip' }, '🙈 Keep it secret')));
        if (pos < 6) {
          root.appendChild(frameEl(pos));
          const slot = SIX[pos];
          if (!o.offers[pos]) {
            const avoid = o.plan.slice();
            const offer = [];
            for (let i = 0; i < 3; i++) { const c = draw(slot.kind, avoid.concat(offer)); offer.push(c); }
            o.offers[pos] = offer; save();
          }
          root.appendChild(h('div', { class: 'sc-status', style: 'color:' + mk.color }, mk.name + ': pick the ' + slot.k + ' card. ' + slot.help));
          root.appendChild(h('div', { class: 'sc-pick3' }, o.offers[pos].map((ci) => cardEl(ci, { sm: true, button: true, onclick: (e) => {
            const from = TD.fx.where(e.currentTarget);
            o.plan.push(ci); save(); buildView();
            const m = root.querySelector('.sc-plan .sc-mini:last-child');
            if (m) TD.fx.move(m, null, { from, duration: 0.42, sound: 'place' });
          } }))));
          root.appendChild(h('div', { class: 'row center mt' },
            pos > 0 ? h('button', { class: 'btn ghost', onclick: () => { o.plan.pop(); o.offers.length = o.plan.length + 1; save(); buildView(); } }, '↶ Take back') : null,
            h('button', { class: 'btn ghost', disabled: o.rerolls >= 3, onclick: () => { o.rerolls++; o.offers[pos] = null; save(); buildView(); } }, '🔄 Show 3 others (' + (3 - o.rerolls) + ' left)')));
          if (pos) root.appendChild(h('div', { class: 'mt' }, h('div', { class: 'small muted center' }, 'Your plan so far'), h('div', { class: 'sc-strip wrap sc-plan' }, o.plan.map((c) => mini({ c })))));
        } else if (o.twist === null && !o.twistDone) {
          if (!o.twistOpts.length) { o.twistOpts = [twistDeck.next(), twistDeck.next(), twistDeck.next()]; save(); }
          root.appendChild(h('div', { class: 'sc-status', style: 'color:' + mk.color }, mk.name + ': pick a secret twist. You say when it happens.'));
          root.appendChild(h('div', { class: 'sc-twopts' },
            o.twistOpts.map((ti) => h('button', { class: 'sc-title-opt', onclick: () => { o.twist = ti; o.twistDone = true; save(); TD.sound('chime'); buildView(); } }, '🌀 ' + TWISTS[ti])),
            h('button', { class: 'sc-title-opt', onclick: () => { o.twistDone = true; save(); buildView(); } }, 'No twist this time')));
          root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => { o.plan.pop(); o.offers.length = o.plan.length + 1; save(); buildView(); } }, '↶ Take back')));
        } else {
          root.appendChild(h('div', { class: 'sc-status', style: 'color:' + mk.color }, 'Your story is ready. The others will see one card at a time.'));
          root.appendChild(h('div', { class: 'sc-strip wrap' }, o.plan.map((c, i) => h('div', { class: 'center' }, mini({ c }, { big: true }), h('div', { class: 'small muted' }, SIX[i].k)))));
          if (o.twist != null) root.appendChild(h('div', { class: 'sc-ex center' }, '🌀 Your twist: ' + TWISTS[o.twist] + ' Tap “play the twist” on the turn you choose.'));
          const others = tellers().map((i) => st.players[i].name);
          root.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn ghost', onclick: () => { o.twist = null; o.twistDone = false; save(); buildView(); } }, '↶ Change the twist'),
            h('button', { class: 'btn primary big', onclick: () => { st.phase = 'turn'; deal(); save(); turnViewCover(others); } }, 'Hide my plan ›')));
        }
      }
      function turnViewCover(others) {
        TD.clear(root);
        TD.passTo(st.players[turnPlayer(0)], 'Put the iPad in the middle. ' + others.join(' and ') + ' tell' + (others.length === 1 ? 's' : '') + ' the story.').then(() => { if (alive) turnView(); });
      }

      // ---------- the end: retell, name, favourite moment ----------
      function titleIdeas() {
        const cs = st.cards.map((x) => CARDS[x.c]);
        const who = cs.find((c) => c.k === 'who'), thing = cs.find((c) => c.k === 'thing'), where = cs.find((c) => c.k === 'where'), ev = cs.find((c) => c.k === 'event');
        const out = [];
        if (who && thing) out.push('The ' + cap(noun(who.t)) + ' and the ' + cap(noun(thing.t)));
        if (who) out.push('The ' + cap(noun(who.t)) + "'s Big Day");
        if (where) out.push('Trouble at the ' + cap(noun(where.t)));
        if (ev && out.length < 3) out.push('The Day ' + plainCap(ev.t));
        if (out.length < 3) out.push('Our Train Story');
        return out.slice(0, 3);
      }
      // Retelling: the big card rises out of its place on the strip.
      function fromStrip() {
        const m = root.querySelector('.sc-mini[data-k="' + st.retell.pos + '"]'), c = bigCard();
        if (m && c) TD.fx.move(c, null, { from: m, duration: 0.4, sound: 'slide' });
      }
      function endView() {
        TD.clear(root); top();
        const r = st.retell;
        if (st.phase === 'retell') {
          if (r.by == null) {
            root.appendChild(h('h2', { class: 'center' }, '📖 The end. Now retell it.'));
            root.appendChild(h('p', { class: 'center' }, 'Who will tell the whole story again, from the strip? Tap a name.'));
            root.appendChild(stripEl({ wrap: true, big: true }));
            root.appendChild(h('div', { class: 'row center mt' }, st.players.map((p, i) => h('button', { class: 'btn big', style: 'border-color:' + p.color + ';color:' + p.color + ';box-shadow:0 3px 0 ' + p.color, onclick: () => { r.by = i; r.pos = 0; save(); endView(); } }, p.name)),
              h('button', { class: 'btn ghost', onclick: () => { st.phase = 'name'; save(); endView(); } }, 'Skip the retelling')));
            root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: undo }, '↶ Take back the last card')));
            return;
          }
          const p = st.players[r.by];
          root.appendChild(h('div', { class: 'sc-status', style: 'color:' + p.color }, p.name + ': tell this part, then tap Next.'));
          const x = st.cards[r.pos];
          const table = h('div', { class: 'sc-table' }, cardEl(x.c), x.tw != null ? twistEl(x.tw) : null);
          root.appendChild(table);
          root.appendChild(h('p', { class: 'center muted' }, 'Part ' + (r.pos + 1) + ' of ' + st.cards.length + ' · first told by ' + st.players[x.p].name + ' (“' + x.s + '”)'));
          // Optional: one written line per card goes into the story book. The game stays a spoken one.
          const lineBox = h('div', { class: 'sc-line' });
          const drawLine = (open) => {
            TD.clear(lineBox);
            if (open) {
              lineBox.appendChild(h('div', { class: 'small muted' }, 'One line for this card, up to 60 letters. It goes in the story book.'));
              lineBox.appendChild(keyboard(x.line || '', 60, (v) => { x.line = v.trim() || null; save(); }, true));
              lineBox.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn', onclick: () => drawLine(false) }, '✓ Done writing')));
              return;
            }
            if (x.line) lineBox.appendChild(h('div', { class: 'q', style: 'color:' + st.players[x.p].color }, '“' + x.line + '”'));
            lineBox.appendChild(h('button', { class: 'btn ghost', onclick: () => drawLine(true) }, x.line ? '✏️ Change the line' : '✏️ Write one line for this card'));
          };
          drawLine(false);
          root.appendChild(stripEl({ wrap: true, cur: r.pos, onclick: (i) => { r.pos = i; save(); endView(); fromStrip(); } }));
          root.appendChild(h('div', { class: 'row center mt' },
            r.pos > 0 ? h('button', { class: 'btn ghost', onclick: () => { r.pos--; save(); endView(); fromStrip(); } }, '‹ Back') : null,
            h('button', { class: 'btn primary big glow', onclick: () => { if (r.pos < st.cards.length - 1) { r.pos++; save(); endView(); fromStrip(); return; } st.phase = 'name'; save(); TD.sound('page'); endView(); } }, r.pos < st.cards.length - 1 ? 'Next card ›' : 'The end ›')));
          root.appendChild(lineBox);
          return;
        }
        if (st.phase === 'name') {
          const ideas = titleIdeas();
          root.appendChild(h('h2', { class: 'center' }, '🏷️ Name your story'));
          root.appendChild(h('p', { class: 'center' }, 'Talk it over. Tap one, or spell your own.'));
          let typed = st.title && !ideas.includes(st.title) ? st.title : '';
          const list = h('div', { class: 'sc-titles' });
          const go = h('button', { class: 'btn primary big', disabled: !st.title, onclick: () => { st.phase = 'fav'; st.favs = []; save(); endView(); } }, 'Next: favourite moments ›');
          const drawList = () => {
            TD.clear(list);
            ideas.forEach((t) => list.appendChild(h('button', { class: 'sc-title-opt' + (st.title === t ? ' on' : ''), onclick: () => { st.title = t; save(); TD.sound('tap'); drawList(); } }, t)));
            list.appendChild(h('button', { class: 'sc-title-opt' + (typed && st.title === typed ? ' on' : ''), onclick: () => { kbWrap.classList.remove('hidden'); if (typed) { st.title = typed; save(); drawList(); } } }, '✏️ ' + (typed || 'Spell our own name')));
            go.disabled = !st.title;
          };
          const kbWrap = h('div', { class: (typed ? '' : 'hidden') }, keyboard(typed, 34, (v) => { typed = v.trim(); if (typed) st.title = typed; else if (!ideas.includes(st.title)) st.title = ''; save(); if (list.childNodes.length) drawList(); }));
          drawList();
          root.appendChild(h('div', { class: 'card' }, list, kbWrap));
          root.appendChild(stripEl({ wrap: true }));
          root.appendChild(h('div', { class: 'row center mt' }, go));
          return;
        }
        // favourite moments, one player at a time, in public
        const i = st.favs.length;
        if (i < st.players.length) {
          const p = st.players[i];
          root.appendChild(h('div', { class: 'sc-booktitle' }, st.title));
          root.appendChild(h('div', { class: 'sc-status', style: 'color:' + p.color }, p.name + ': tap the card with your favourite moment. Say why.'));
          root.appendChild(stripEl({ wrap: true, big: true, onclick: (k) => {
            st.favs.push(k); save(); endView();
            const dot = root.querySelector('.sc-mini[data-k="' + k + '"] .favs i:last-child');
            if (dot) TD.fx.land(dot, { sound: 'pop' }); else TD.sound('pop');
          }, favs: (k) => st.favs.map((f, j) => (f === k ? st.players[j].color : null)).filter(Boolean) }));
          root.appendChild(h('div', { class: 'row center mt' }, i > 0 ? h('button', { class: 'btn ghost', onclick: () => { st.favs.pop(); save(); endView(); } }, '↶ Take back') : h('button', { class: 'btn ghost', onclick: () => { st.phase = 'name'; save(); endView(); } }, '‹ Back to the name')));
          return;
        }
        finish();
      }
      const andList = (a) => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
      function finish() {
        const by = st.players.map((p) => p.name);
        const entry = { id: st.id, title: st.title, by: andList(by), t: Date.now(), date: new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
          cards: st.cards.map((x) => ({ c: x.c, col: st.players[x.p].color, s: x.s, tw: x.tw != null ? x.tw : null, line: x.line || null, who: st.players[x.p].name })),
          favs: st.favs.map((k, j) => st.players[j].name + ': ' + CARDS[st.cards[k].c].t), favK: st.favs.slice(), favCol: st.favs.map((_, j) => st.players[j].color) };
        // Story maker: the maker planned it in secret, so the credit says so.
        if (st.own) { entry.maker = st.players[st.own.maker].name; entry.told = andList(tellers().map((i) => st.players[i].name)); }
        shelf = shelf.filter((x) => x.id !== entry.id).concat([entry]).slice(-30);
        TD.store.set('storychain:shelf', shelf);
        const done = st;
        again++;
        st = null; TD.store.del('storychain:game');
        TD.clear(root); top();
        // The page is the whole screen behind the Talk card, so "Look at the board first" shows the book page.
        root.appendChild(h('div', null, bookPage(entry, 'Saved to the story shelf'),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => setup(done.mode) }, 'Tell another story'),
            h('button', { class: 'btn ghost', onclick: home }, 'All ways to play'))));
        TD.gameOver({ title: 'The end: ' + entry.title, sub: done.cards.length + ' 📖 cards. ' + credit(entry) + '. It has an ending and a name, so everyone wins.', color: '#1f4e5f' });
      }

      // Opened from the "Made on the train" shelf: show that story's page.
      const want = TD.store.get('storychain:showMade', null);
      if (want) TD.store.del('storychain:showMade');
      if (want && shelf.some((x) => x.id === want)) shelfView(want); else home();
      return () => {
        alive = false; settle(); document.querySelectorAll('.pass-cover').forEach((c) => c.remove());
        dropOffer(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
    },
  });
})();
