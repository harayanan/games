// games/spotter.js — Window Spotter: bingo with things seen out of the train window. Lasts all day (saved).
(function () {
  'use strict';

  // [emoji, label, tier] tier 1 = often, 2 = sometimes, 3 = rare
  const ITEMS = [
    // often
    ['🐄', 'Cow', 1, 'Are the cows all facing the same way? Why might that be?'], ['🐑', 'Sheep', 1, 'Can you see coloured marks on the sheep? Why might a farmer put them there?'], ['🐎', 'Horse', 1, 'Is the horse wearing a coat? Why might a horse need one in winter?'], ['🚜', 'Tractor', 1, 'What job do you think the tractor is doing today?'], ['🌉', 'Bridge', 1, 'What goes under that bridge: a road, a river, or nothing at all?'],
    ['🏞️', 'River', 1, 'Which way is the river flowing? Where do you think it ends?'], ['⛪', 'Church tower or spire', 1, 'Why do you think old churches were built with tall towers?'], ['🚗', 'Red car', 1, 'Which car colour do you think is most common here? Count the next ten cars.'], ['🚲', 'Bicycle', 1, 'Is there a path just for bikes? Would you like to cycle here?'], ['🐕', 'Dog', 1, 'What is the dog doing: walking, working or playing?'],
    ['🐦', 'Bird on a wire', 1, 'Why don\'t birds get a shock when they sit on electric wires? Ask a parent.'], ['🌾', 'Field of crops', 1, 'What do you think grows in that field? What might it end up as?'], ['🚚', 'Lorry', 1, 'What do you think the lorry is carrying, and where to?'], ['🚌', 'Bus', 1, 'Where do you think this bus is going?'],
    ['🚆', 'Train going the other way', 1, 'Where do you think that train is going? Can the people on it see you?'], ['🌲', 'Forest', 1, 'Are the trees green or bare? Why do some trees keep their leaves in winter?'], ['🏡', 'Farmhouse', 1, 'What would you do all day if you lived in that farmhouse?'], ['🛣️', 'Motorway', 1, 'Are the cars faster than our train, or slower? Watch one car to find out.'],
    ['⚡', 'Electricity pylon', 1, 'Where do you think those wires are carrying electricity to?'], ['🚦', 'Traffic lights', 1, 'How do you think traffic lights know when to change? Ask a parent.'], ['🚐', 'White van', 1, 'Why do you think so many vans are white?'], ['🏗️', 'Crane', 1, 'What do you think they are building?'],
    ['⛰️', 'Hill', 1, 'What do you think you could see from the top of that hill?'], ['🌳', 'One tree alone in a field', 1, 'Why do you think the farmer left that one tree standing?'], ['🅿️', 'Car park', 1, 'How many cars are in the car park? Guess first, then count one row and multiply.'], ['🚉', 'Station we don\'t stop at', 1, 'Did you catch the station\'s name? Why do you think the train didn\'t stop?'],
    ['✈️', 'Plane in the sky', 1, 'Where do you think that plane is flying to?'], ['🕊️', 'Flock of birds', 1, 'Do the birds all turn at once? How do you think they know when to turn?'], ['🚶', 'Someone walking', 1, 'Where do you think that person is walking to?'], ['📡', 'Satellite dish', 1, 'Do the dishes all point the same way? Why might that be?'],
    ['🚇', 'Tunnel', 1, 'What do you think is above the tunnel right now: a hill, a town, a field?'], ['🎨', 'Graffiti', 1, 'Can you read any of the graffiti? Why do you think people paint near railways?'], ['🏭', 'Factory chimney', 1, 'What do you think they make in that factory?'], ['🚃', 'Parked train', 1, 'Why do you think that train is parked? Is anyone on it?'],
    // sometimes
    ['🚧', 'Level crossing', 2, 'Who was waiting at the crossing for our train to pass?'], ['🕰️', 'Station clock', 2, 'Does the station clock match a parent\'s watch?'], ['⛵', 'Boat', 2, 'Is the boat moving? Where could it go from here?'], ['🌬️', 'Wind turbine', 2, 'Why do you think wind turbines are often on hills or near the sea?'],
    ['☀️', 'Solar panels', 2, 'Which way do the solar panels face? Why that way?'], ['🦅', 'Bird of prey', 2, 'What do you think it is hunting for?'], ['👋', 'Someone waving', 2, 'Did you wave back? Why do you think people wave at trains?'], ['🐐', 'Goat', 2, 'What do you think makes goats such good climbers?'],
    ['🐖', 'Pig', 2, 'Is the pig in a field or a shed? Which would you choose if you were a pig?'], ['🐔', 'Chickens', 2, 'Can you see a hen house? What keeps chickens safe at night?'], ['🦢', 'Swan', 2, 'Is the swan alone or with others? How do swans stay warm on cold water?'], ['🏍️', 'Motorbike', 2, 'Do you think the motorbike is faster than our train?'], ['🚓', 'Police car', 2, 'Where do you think the police car is going?'],
    ['🚑', 'Ambulance', 2, 'Why does a siren sound different as it comes towards you and then goes away?'], ['🏫', 'School', 2, 'Is anyone at the school today? How can you tell?'], ['⚽', 'Football pitch', 2, 'Is anyone playing? How many goals can you see?'], ['🍇', 'Vineyard', 2, 'Why do you think grapes are often grown in rows on hillsides?'],
    ['🍎', 'Fruit trees in rows', 2, 'What fruit do you think grows there? When would it be ready to pick?'], ['⛽', 'Petrol station', 2, 'Can you read the prices? Are they higher or lower than at home?'], ['🐈', 'Cat', 2, 'Is the cat hunting, sleeping or watching the train?'], ['🎄', 'Christmas tree', 2, 'How many Christmas trees do you think you will spot today? Make a guess.'],
    ['❄️', 'Snow on the ground', 2, 'Why does snow stay longer in some places than others? Look at the shady spots.'], ['🌊', 'Lake', 2, 'Is the lake frozen? How could you tell from here?'], ['🏃', 'Someone running', 2, 'Why do you think they are running?'], ['🧥', 'Person in a red coat', 2, 'Why do you think people wear bright coats in winter?'],
    ['🌂', 'Someone with an umbrella', 2, 'Is it raining where you are? Look at the window for drops.'], ['👕', 'Washing on a line', 2, 'Can washing dry outside in winter? What do you think?'], ['🪵', 'Pile of logs', 2, 'What do you think the logs will be used for?'],
    ['🗼', 'Tall tower', 2, 'What do you think that tall tower is for?'], ['🔤', 'Sign you can\'t read', 2, 'Can you guess what the sign says from its pictures or colours?'], ['7️⃣', 'Number 7 on something', 2, 'What other numbers can you spot? What is the biggest one?'], ['🚩', 'Flag', 2, 'Whose flag is it? Ask a parent if they know the country.'],
    ['🌁', 'Fog or mist', 2, 'Fog is a cloud near the ground. Where do you think it goes when it disappears?'], ['🦆', 'Duck', 2, 'How do you think ducks keep their feet warm in cold water?'],
    // rare
    ['🏰', 'Castle', 3, 'Who do you think lived in that castle? How would you defend it?'], ['🏔️', 'Snow on a mountain', 3, 'Why is there snow on the top of the mountain but not at the bottom?'], ['🎈', 'Hot-air balloon', 3, 'How do you think a hot-air balloon goes up? And how does it come down?'], ['🦌', 'Deer', 3, 'Where do you think the deer go at night?'],
    ['🐇', 'Rabbit or hare', 3, 'Hares have longer ears and legs than rabbits. Which one did you see?'], ['🦊', 'Fox', 3, 'Where do you think the fox lives? What does it eat?'], ['🏇', 'Horse with a rider', 3, 'Where do you think they are riding to?'], ['🚒', 'Fire engine', 3, 'Is it going to a fire? Can you see smoke anywhere?'],
    ['🚁', 'Helicopter', 3, 'What job do you think that helicopter is doing?'], ['🎡', 'Big wheel', 3, 'What do you think you could see from the top of the big wheel?'], ['🗿', 'Statue', 3, 'Who do you think the statue shows? Why did people make it?'], ['⛄', 'Snowman', 3, 'How long do you think the snowman will last?'], ['🦙', 'Llama or alpaca', 3, 'Why do you think a farmer keeps llamas or alpacas? Ask a parent.'],
    ['🌈', 'Rainbow', 3, 'Where is the Sun? You only see a rainbow with the Sun behind you. Check.'], ['☁️', 'Cloud shaped like an animal', 3, 'Does everyone see the same animal in it? What does each person see?'], ['🏟️', 'Stadium', 3, 'What sport do you think is played there? How many people might fit inside?'], ['⛲', 'Fountain', 3, 'Where do you think the fountain\'s water comes from?'],
    ['🐿️', 'Squirrel', 3, 'Where do you think squirrels keep food for the winter?'], ['🛶', 'Canoe or kayak', 3, 'Would you like to paddle here? Where would you go?'], ['🚂', 'Steam train', 3, 'Why do you think some old steam trains still run today?'], ['🎅', 'Someone dressed as Father Christmas', 3, 'Why do you think they are dressed up? Where could they be going?'],
  ];
  const MIX = { 4: [7, 6, 3], 5: [10, 9, 5] };
  // Spotter challenges: guess a number about the world outside, then count it together. [text, minutes or 0, count text]
  // Race: the closest guess earns a wild stamp. Team: agree a range (highest at most 2 x lowest + 1); inside it earns one.
  const CHALLENGES = [
    ['The next field with animals in it: how many animals are in it?', 0],
    ['The next train that passes going the other way: how many carriages will it have?', 0],
    ['How many minutes until the train next stops at a station? Look at a watch or clock now, and check when it stops.', 0, 'When the train stops, look at the clock again. How many minutes was it?'],
    ['How many bridges will you go under or over in the next 10 minutes?', 10],
    ['How many tunnels will you go through before the next station?', 0],
    ['How many red cars will you see in the next 5 minutes?', 5],
    ['How many birds will you see in the next 3 minutes? Count each bird, even in a flock if you can.', 3],
    ['The next big building you pass: how many windows are on the side facing you?', 0],
    ['How many pylons, wind turbines and tall towers will you see in the next 5 minutes? Count them all.', 5],
    ['How many people will you see outside in the next 3 minutes?', 3],
    ['The next station you stop at: how many people are waiting on the platform? Guess as the train slows down.', 0],
    ['How many rivers or streams will you cross in the next 15 minutes?', 15],
    ['How many lorries and vans will you see in the next 5 minutes?', 5],
    ['The next town or village: how many church towers or spires can you see?', 0],
    ['How many level crossings will you pass in the next 15 minutes?', 15],
    ['The next water you see: how many boats are on it?', 0],
    ['How many houses with solar panels will you see in the next 5 minutes?', 5],
    ['How many horses, cows and sheep will you see in the next 5 minutes? Count every animal.', 5],
  ];
  const KEY = 'spotter:state';

  function makeCard(size) {
    const [a, b, c] = MIX[size];
    const tier = (t, n) => TD.shuffle(ITEMS.filter((x) => x[2] === t)).slice(0, n);
    const picks = TD.shuffle(tier(1, a).concat(tier(2, b), tier(3, c))).map(([e, l, t, w]) => ({ e, l, t, w }));
    if (size === 5) picks.splice(12, 0, null); // free centre
    return { cells: picks, marks: picks.map((x) => (x ? -1 : -2)), lines: [], full: false };
  }

  function allLines(size) {
    const L = [];
    for (let r = 0; r < size; r++) L.push(Array.from({ length: size }, (_, c) => r * size + c));
    for (let c = 0; c < size; c++) L.push(Array.from({ length: size }, (_, r) => r * size + c));
    L.push(Array.from({ length: size }, (_, i) => i * size + i));
    L.push(Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)));
    return L;
  }

  const CSS = `
  .game-spotter .sp-tabs { display:flex; gap:8px; margin-bottom:10px; }
  .game-spotter .sp-tab { flex:1; min-height:52px; border-radius:14px; border:3px solid var(--pc); background:#fff; color:var(--ink);
    font-weight:800; padding:4px 8px; display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1.15; opacity:.7; }
  .game-spotter .sp-tab small { font-weight:700; color:var(--muted); font-size:.78rem; }
  .game-spotter .sp-tab.on { opacity:1; background:var(--pc); color:#fff; box-shadow:0 4px 0 color-mix(in srgb, var(--pc) 65%, black); }
  .game-spotter .sp-tab.on small { color:rgba(255,255,255,.85); }
  .game-spotter .sp-rule { text-align:center; font-weight:700; color:var(--muted); font-size:.92rem; margin:0 0 8px; }
  .game-spotter .sp-ticket { --pc:var(--rail); width:min(100%, 640px, calc(100vh - 300px)); margin:0 auto; border-radius:22px; padding:10px;
    background:linear-gradient(160deg, color-mix(in srgb, var(--pc) 85%, white), color-mix(in srgb, var(--pc) 75%, black));
    box-shadow:0 8px 0 color-mix(in srgb, var(--pc) 55%, black), 0 18px 30px rgba(0,0,0,.18); position:relative; }
  @supports (height: 100dvh) { .game-spotter .sp-ticket { width:min(100%, 640px, calc(100dvh - 300px)); } }
  .game-spotter .sp-head { color:#fff; font-weight:800; display:flex; justify-content:space-between; align-items:center; padding:0 6px 8px; font-size:1rem; }
  .game-spotter .sp-head span:last-child { font-size:.85rem; opacity:.9; }
  .game-spotter .sp-grid { container-type:inline-size; display:grid; grid-template-columns:repeat(var(--n), 1fr); gap:6px;
    background:repeating-linear-gradient(45deg, rgba(255,255,255,.06) 0 8px, transparent 8px 16px); border-radius:14px; }
  .game-spotter .sp-cell { position:relative; aspect-ratio:1; border:0; border-radius:12px; padding:3px; overflow:hidden;
    background:linear-gradient(180deg, #fffdf8, #f3ecdf); box-shadow:inset 0 -3px 0 rgba(0,0,0,.08), 0 2px 3px rgba(0,0,0,.15);
    display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; color:var(--ink); transition:transform .12s; }
  .game-spotter .sp-cell:active { transform:scale(.95); }
  .game-spotter .sp-cell .e { font-size:calc(100cqw / var(--n) * .36); line-height:1; filter:drop-shadow(0 2px 1px rgba(0,0,0,.18)); }
  .game-spotter .sp-cell .l { font-size:max(9px, calc(100cqw / var(--n) * .115)); font-weight:800; line-height:1.1; text-align:center;
    display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .game-spotter .sp-cell .tier { position:absolute; top:3px; right:5px; font-size:max(8px, calc(100cqw / var(--n) * .09)); color:#c89a1d; letter-spacing:-1px; }
  .game-spotter .sp-cell.free { background:radial-gradient(circle at 50% 40%, #fff3c4, #f2b632); }
  .game-spotter .sp-cell.marked { background:linear-gradient(180deg, color-mix(in srgb, var(--mc) 16%, white), color-mix(in srgb, var(--mc) 28%, white)); }
  .game-spotter .sp-cell.marked .e { opacity:.55; }
  .game-spotter .sp-stamp { position:absolute; top:5%; left:20%; width:60%; aspect-ratio:1; border-radius:50%; border:4px solid var(--mc); color:var(--mc);
    display:flex; align-items:center; justify-content:center; font-size:calc(100cqw / var(--n) * .3); font-weight:900;
    transform:rotate(-14deg); background:color-mix(in srgb, var(--mc) 12%, transparent); pointer-events:none; }
  .game-spotter .sp-stamp.new { animation:sp-stamp .35s cubic-bezier(.2,1.6,.4,1); }
  @keyframes sp-stamp { from { transform:rotate(-14deg) scale(2.2); opacity:0; } to { transform:rotate(-14deg) scale(1); opacity:1; } }
  .game-spotter .sp-cell.inline { box-shadow:0 0 0 3px #f2b632, 0 0 14px 2px rgba(242,182,50,.9); }
  .game-spotter .sp-wonder { max-width:640px; margin:8px auto 0; display:flex; gap:12px; align-items:center; text-align:left;
    background:linear-gradient(135deg, #eef6f8, #f4effb); border:2px solid #c9d9e4; border-radius:16px; padding:10px 14px; animation:sp-up .3s ease-out; }
  .game-spotter .sp-wonder .we { font-size:2.2rem; line-height:1; }
  .game-spotter .sp-status { text-align:center; font-weight:800; margin:14px 0 6px; }
  .game-spotter .sp-sheet { position:fixed; inset:0; z-index:95; background:rgba(20,30,38,.45); display:flex; align-items:flex-end; justify-content:center; }
  .game-spotter .sp-sheet-in { background:#fff; width:min(560px, 100%); border-radius:22px 22px 0 0; padding:20px 18px calc(22px + env(safe-area-inset-bottom));
    display:flex; flex-direction:column; gap:12px; text-align:center; animation:sp-up .22s ease-out; }
  @keyframes sp-up { from { transform:translateY(100%); } to { transform:none; } }
  .game-spotter .sp-sheet-in .big-e { font-size:3.4rem; line-height:1; }
  .game-spotter .sp-who { display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:10px; }
  .game-spotter .sp-who .btn { background:var(--pc); border-color:var(--pc); color:#fff; box-shadow:0 3px 0 color-mix(in srgb, var(--pc) 60%, black); }
  .game-spotter .sp-confetti { position:fixed; inset:0; pointer-events:none; z-index:120; overflow:hidden; }
  .game-spotter .sp-confetti i { position:absolute; top:-40px; font-style:normal; font-size:28px; animation:sp-fall linear forwards; }
  @keyframes sp-fall { to { transform:translateY(110vh) rotate(540deg); } }
  .game-spotter .sp-chal { max-width:640px; margin:10px auto 0; background:#fffaf0; border:2px solid #e0c98a; border-radius:16px; padding:12px 14px; box-shadow:0 3px 0 #e0c98a; }
  .game-spotter .sp-chal h3 { margin:0 0 6px; font-size:1.05rem; }
  .game-spotter .sp-chal .q { font-weight:800; font-size:1.1rem; line-height:1.35; }
  .game-spotter .sp-chal .clock { font-size:1.6rem; font-weight:800; font-variant-numeric:tabular-nums; text-align:center; margin:6px 0; }
  .game-spotter .sp-chal .sp-who .btn { opacity:.6; }
  .game-spotter .sp-chal .sp-who .btn.on { opacity:1; outline:3px solid var(--ink); outline-offset:2px; }
  .game-spotter .sp-cell.wildable { animation:sp-glow 1.4s ease-in-out infinite; }
  @keyframes sp-glow { 50% { box-shadow:0 0 0 3px #f2b632, 0 0 12px rgba(242,182,50,.8); } }
  .rd-spotter { display:block; width:100%; max-width:340px; height:auto; margin:10px auto; }
  @media (max-width:520px) { .game-spotter .sp-tab { min-height:48px; font-size:.95rem; } }`;

  const COACH = [
    'Which squares on your card could you see in a town? Which only in the countryside?',
    'Which squares are you closest to a line with? What do you need to spot next?',
    'What could you see coming next: a station, a river, a town? Which squares might that give you?',
    'Is there a square you have stopped looking for? Look again.',
    'You have a wild stamp. Which square is hardest to see? Which one would finish a line?',
    'Before you guess a number: what do you already know? How many did you see last time?',
  ];

  TD.register({
    id: 'spotter',
    title: 'Window Spotter',
    icon: '🔭',
    kind: 'table',
    players: '2–3',
    time: 'all day',
    skills: ['observation', 'teamwork'],
    coach: COACH,
    debrief: [
      'What was the hardest square to find? Where did you finally see it?',
      'What did you spot out of the window that was not on any card?',
      'Which Wonder question did you want to know more about?',
      'What would you put on a card for a train ride at home?',
      'In the challenges, whose guesses were closest? How did they work out their guess?',
    ],
    blurb: 'Bingo with the window. Spot a cow, a castle or a rainbow and mark it on your card.',
    rules: `
      <h3>What you need</h3>
      <p>A train window and sharp eyes. The iPad holds the cards. Your cards are saved all day, so you can play other games and come back.</p>
      <h3>Goal</h3>
      <p>Spot the things on your card out of the window and fill a whole line, then the whole card.</p>
      <h3>Setting up</h3>
      <ol>
        <li>Type in the players' names.</li>
        <li>Choose <b>Team</b> (one card for everyone, you spot together) or <b>Race</b> (everyone has their own card).</li>
        <li>Choose a small card (4 by 4) or a big card (5 by 5). The big card has a free square in the middle.</li>
      </ol>
      <h3>When you spot something</h3>
      <ol>
        <li>Point at it and say what it is, like "Cow, there!"</li>
        <li>Someone else has to see it too. If nobody else sees it, it does not count. This is the spotter's rule.</li>
        <li>Tap the square. In Race, first tap your own name at the top to show your card. In Team, the iPad asks who spotted it.</li>
        <li>The square gets a stamp in your colour.</li>
      </ol>
      <p>Tapped the wrong square? Tap it again to take the stamp off.</p>
      <h3>How to win</h3>
      <ul>
        <li>A <b>line</b> is a whole row across, a whole column down, or a corner-to-corner diagonal.</li>
        <li>In Race, the first person to get a line wins the line. Keep going: the first full card wins the day.</li>
        <li>In Team, try to fill the whole card before the train arrives.</li>
        <li>Near the end of the ride, tap <b>Finish for today</b>. In Race, if nobody has a full card, the most lines wins. If lines are level, the most stamped squares wins.</li>
      </ul>
      <h3>Example</h3>
      <p>On this 4 by 4 card the top row is all stamped. That is a line.</p>
      <svg class="rd-spotter" viewBox="0 0 340 340" role="img" aria-label="A card with the top row complete">
        <rect x="0" y="0" width="340" height="340" rx="22" fill="#1f4e5f"/>
        <g font-size="34" text-anchor="middle">
          ${[['🐄', 1], ['🌉', 1], ['🚜', 1], ['🐑', 1], ['🏰', 0], ['🚗', 1], ['🌈', 0], ['⛪', 0], ['🐕', 0], ['🚲', 0], ['🦊', 0], ['🚆', 1], ['⛵', 0], ['🌲', 0], ['🎈', 0], ['🐎', 0]]
            .map(([e, m], i) => {
              const x = 14 + (i % 4) * 80, y = 14 + Math.floor(i / 4) * 80;
              const hi = i < 4;
              return `<rect x="${x}" y="${y}" width="72" height="72" rx="12" fill="${m ? '#fde3d8' : '#fffdf8'}" ${hi ? 'stroke="#f2b632" stroke-width="5"' : ''}/>`
                + `<text x="${x + 36}" y="${y + 48}" opacity="${m ? 0.5 : 1}">${e}</text>`
                + (m ? `<circle cx="${x + 36}" cy="${y + 36}" r="24" fill="none" stroke="#e4572e" stroke-width="4"/><text x="${x + 36}" y="${y + 47}" font-size="30" font-weight="900" fill="#e4572e">✓</text>` : '');
            }).join('')}
        </g>
      </svg>
      <p>Look at the left column too: the cow is stamped, but the castle, the dog and the boat are not. Spot those three and the column is a second line.</p>
      <h3>Tips</h3>
      <ul>
        <li>Squares with ★ are harder to find. Squares with ★★ are rare: you might see them only once all day.</li>
        <li>Look out of both sides of the train if you can see across.</li>
        <li>Snow, castles and hot-air balloons depend on the country. That is part of the luck.</li>
      </ul>
      <h3>Spotter challenges</h3>
      <p>Tap <b>Challenge</b> for a guessing job, like "How many carriages will the next train have?" Everyone guesses first, then you count together out of the window.</p>
      <ul>
        <li><b>Race:</b> say your guesses out loud before anyone counts. The closest guess earns a <b>wild stamp</b>. If two guesses are equally close, both earn one.</li>
        <li><b>Team:</b> agree a range together, a lowest and a highest number. Double the lowest and add one: the highest can be no more than that. So 5 to 11 is fine, 5 to 20 is not, and 0 to 1 is fine. If the real count is inside your range, the team earns a wild stamp.</li>
        <li>A wild stamp goes on any empty square, without spotting it. Choose carefully: a rare ★★ square, or the one that finishes a line?</li>
      </ul>
      <h3>Wonder questions</h3>
      <p>Every time you stamp a square, the iPad asks a Wonder question about it, like "Why are wind turbines often on hills?" Talk about it, or ask a parent what they think. There is no right answer to look up.</p>
      <h3>For a younger player</h3>
      <p>Play Team on a 4 by 4 card first. Grown-ups can say "I think I see something on our card" as a hint.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Add a "Spot it first" rule: in Team, whoever spots the most squares chooses the next game.</li>
        <li>Make your own card on paper: draw a 4 by 4 grid and fill it with things you think you will see. Score a point for every square you were right about.</li>
      </ul>
      <h3>Fun fact</h3>
      <p>Bingo started as a lottery game in Italy about 500 years ago. Spotting games like this one are played on car and train trips all over the world.</p>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-spotter')) document.head.appendChild(h('style', { id: 'css-spotter' }, CSS));
      let st = TD.store.get(KEY, null);
      let mode = TD.store.get('spotter:mode', 'team');
      let size = TD.store.get('spotter:size', 5);
      const save = () => TD.store.set(KEY, st);
      const timeouts = [], extras = [];
      const chDeck = TD.deck('spotter:challenge', CHALLENGES);
      let wildMode = false, chIv = null;
      const WILD = -3, WILD_C = '#c9911a';
      const stamped = (m) => m >= 0 || m === WILD;
      const slot = () => (st.mode === 'race' ? st.tab : 0);
      const wildLeft = () => (st.wild && st.wild[slot()]) || 0;

      function setup() {
        TD.clear(root);
        const modeSeg = h('div', { class: 'seg' }), sizeSeg = h('div', { class: 'seg' });
        const draw = () => {
          TD.clear(modeSeg); TD.clear(sizeSeg);
          [['team', '🤝 Team: one card'], ['race', '🏁 Race: a card each']].forEach(([k, l]) =>
            modeSeg.appendChild(h('button', { class: 'seg-btn' + (mode === k ? ' on' : ''), onclick: () => { mode = k; TD.store.set('spotter:mode', k); draw(); } }, l)));
          [[4, 'Small 4×4'], [5, 'Big 5×5']].forEach(([n, l]) =>
            sizeSeg.appendChild(h('button', { class: 'seg-btn' + (size === n ? ' on' : ''), onclick: () => { size = n; TD.store.set('spotter:size', n); draw(); } }, l)));
        };
        draw();
        const extra = h('div', { class: 'stack' }, h('h3', null, 'How to play'), modeSeg, h('h3', null, 'Card size'), sizeSeg,
          h('p', { class: 'muted small' }, 'Your cards are saved. You can play other games and come back all day.'));
        TD.playerSetup(root, { id: 'spotter', min: 2, max: 3, extra, startLabel: 'Make the cards' }, (players) => {
          const n = mode === 'race' ? players.length : 1;
          st = { mode, size, players, cards: Array.from({ length: n }, () => makeCard(size)), tab: 0, wild: Array(n).fill(0), ch: null };
          save();
          play();
        });
      }

      function sheet(...kids) {
        const s = h('div', { class: 'sp-sheet', onclick: (e) => { if (e.target === s) s.remove(); } }, h('div', { class: 'sp-sheet-in' }, kids));
        root.appendChild(s);
        return s;
      }

      function confetti() {
        const box = h('div', { class: 'sp-confetti' });
        const pieces = ['🎉', '⭐', '🚆', '🔭', '🌈', '✨'];
        for (let i = 0; i < 40; i++) {
          box.appendChild(h('i', { style: `left:${Math.random() * 100}%;animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random() * 1.2}s` }, TD.pick(pieces)));
        }
        // Lives on body (inside a .game-spotter wrapper for the scoped CSS) so card redraws don't remove it.
        const wrap = h('div', { class: 'game-spotter' }, box);
        document.body.appendChild(wrap);
        extras.push(wrap);
        timeouts.push(setTimeout(() => wrap.remove(), 6000));
      }

      function checkWins(card, ownerColor, who) {
        const lines = allLines(st.size);
        const done = (i) => card.marks[i] !== -1;
        let newLine = null;
        lines.forEach((ln) => {
          const k = ln.join(',');
          if (!card.lines.includes(k) && ln.every(done)) { card.lines.push(k); newLine = ln; }
        });
        if (!card.full && card.marks.every((m) => m !== -1)) {
          card.full = true;
          // Race: only the first full card wins the day; later ones are still worth a cheer.
          const firstFull = st.mode === 'race' && !st.dayWinner;
          if (firstFull) st.dayWinner = who;
          save();
          confetti();
          if (st.mode !== 'race') TD.gameOver({ title: 'You filled the whole card!', sub: 'Every square spotted. Well done, team.', color: ownerColor });
          else if (firstFull) TD.gameOver({ title: who + ' filled the whole card!', sub: 'The first full card. ' + who + ' wins the day.', color: ownerColor });
          else TD.celebrate(who + ' filled the whole card too', st.dayWinner + ' was first, but every square is spotted.', ownerColor);
          return;
        }
        if (newLine) {
          save();
          const first = st.mode === 'race' && st.cards.filter((c) => c.lines.length).length === 1 && card.lines.length === 1;
          TD.celebrate(st.mode === 'race' ? who + ' has a line!' : 'A line!',
            first ? 'First line of the day. Now go for a full card.' : 'Lines so far: ' + card.lines.length + '. Keep going for a full card.', ownerColor);
        }
      }

      function play() {
        TD.clear(root);
        const multi = st.mode === 'race';
        const card = st.cards[multi ? st.tab : 0];
        const owner = multi ? st.players[st.tab] : null;
        const color = owner ? owner.color : '#1f4e5f';

        if (multi) {
          root.appendChild(h('div', { class: 'sp-tabs' }, st.players.map((p, i) => {
            const c = st.cards[i];
            const got = c.marks.filter(stamped).length;
            return h('button', { class: 'sp-tab' + (i === st.tab ? ' on' : ''), style: '--pc:' + p.color,
              onclick: () => { st.tab = i; wildMode = false; save(); TD.beep('tick'); play(); } },
              p.name, h('small', null, got + ' spotted' + (c.lines.length ? ' · ' + c.lines.length + ' line' + (c.lines.length > 1 ? 's' : '') : '')));
          })));
        }
        root.appendChild(h('p', { class: 'sp-rule' }, '👉 Point and say it. Someone else has to see it too.'));

        const grid = h('div', { class: 'sp-grid', style: '--n:' + st.size });
        const inLine = new Set();
        card.lines.forEach((k) => k.split(',').forEach((i) => inLine.add(+i)));
        card.cells.forEach((cell, i) => {
          if (!cell) {
            grid.appendChild(h('div', { class: 'sp-cell free' + (inLine.has(i) ? ' inline' : '') },
              h('span', { class: 'e' }, '🚆'), h('span', { class: 'l' }, 'Free')));
            return;
          }
          const m = card.marks[i];
          const mc = m >= 0 ? st.players[m].color : m === WILD ? WILD_C : null;
          const btn = h('button', {
            class: 'sp-cell' + (stamped(m) ? ' marked' : '') + (inLine.has(i) ? ' inline' : '') + (wildMode && m === -1 ? ' wildable' : ''),
            style: mc ? '--mc:' + mc : null,
            'aria-label': cell.l + (m >= 0 ? ', spotted' : m === WILD ? ', wild stamp' : ''),
            onclick: () => tap(i),
          },
          cell.t > 1 ? h('span', { class: 'tier' }, cell.t === 3 ? '★★' : '★') : null,
          h('span', { class: 'e' }, cell.e), h('span', { class: 'l' }, cell.l),
          stamped(m) ? h('span', { class: 'sp-stamp' + (i === play.justMarked ? ' new' : '') }, m === WILD ? '★' : '✓') : null);
          grid.appendChild(btn);
        });
        play.justMarked = -1;

        const got = card.marks.filter(stamped).length;
        const total = card.cells.filter(Boolean).length;
        root.appendChild(h('div', { class: 'sp-ticket', style: '--pc:' + color },
          h('div', { class: 'sp-head' }, h('span', null, '🔭 ' + (owner ? owner.name + "'s card" : 'Team card')),
            h('span', null, got + ' of ' + total)),
          grid));

        let status;
        if (wildMode) status = '⭐ Tap an empty square for your wild stamp. Which is hardest to see? Which finishes a line?';
        else if (card.full) status = '🎉 Full card! ' + (multi ? (st.dayWinner === owner.name ? owner.name + ' wins the day.' : st.dayWinner + ' was first to a full card.') : 'Every square spotted.');
        else if (card.lines.length) status = '⭐ Lines: ' + card.lines.length + '. Keep going for a full card.';
        else status = 'Fill a row, a column or a diagonal to make a line.';
        root.appendChild(h('div', { class: 'sp-status' }, status));
        if (st.wonder && st.wonder.card === (multi ? st.tab : 0)) {
          root.appendChild(h('div', { class: 'sp-wonder' }, h('span', { class: 'we' }, st.wonder.e),
            h('div', null, h('b', null, '🔭 Wonder: '), st.wonder.w)));
        }
        if (!multi) {
          const counts = st.players.map((p) => card.marks.filter((m) => m === p.index).length);
          root.appendChild(h('p', { class: 'center muted small' }, st.players.map((p, i) => p.name + ' spotted ' + counts[i]).join(' · ')));
        }
        if (st.ch) root.appendChild(challengePanel());
        const w = wildLeft();
        root.appendChild(h('div', { class: 'row center mt' },
          w && !card.full ? h('button', { class: 'btn sun', onclick: () => { wildMode = !wildMode; TD.beep('tick'); play(); } },
            wildMode ? 'Cancel wild stamp' : '⭐ Use a wild stamp (' + w + ')') : null,
          st.ch ? null : h('button', { class: 'btn primary', onclick: newChallenge }, '🎯 Challenge'),
          h('button', { class: w ? 'btn ghost' : 'btn sun', onclick: finishDay }, 'Finish for today'),
          h('button', { class: 'btn ghost', onclick: askNew }, 'New cards')));
      }

      // ---------- spotter challenges: guess, then count out of the window; good guessing earns a wild stamp
      function newChallenge() {
        const i = CHALLENGES.indexOf(chDeck.next());
        st.ch = { i, phase: 'guess', end: 0, rang: false, picks: [] };
        save(); TD.beep('tick'); play();
        const el = root.querySelector('.sp-chal');
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      function endChallenge(winners) {
        if (chIv) { clearInterval(chIv); chIv = null; }
        if (!st.wild) st.wild = Array(st.cards.length).fill(0);
        winners.forEach((k) => { st.wild[k] = (st.wild[k] || 0) + 1; });
        st.ch = null; save();
        TD.beep(winners.length ? 'good' : 'tick');
        if (winners.length) {
          const names = st.mode === 'race' ? winners.map((k) => st.players[k].name).join(' and ') : 'The team';
          TD.celebrate(names + (winners.length > 1 || st.mode !== 'race' ? ' earn' : ' earns') + ' a wild stamp', 'Put it on any empty square. Choose carefully.', WILD_C);
        }
        play();
      }
      function challengePanel() {
        if (chIv) { clearInterval(chIv); chIv = null; }
        const c = st.ch;
        const [q, mins, countText] = CHALLENGES[c.i] || CHALLENGES[0];
        const race = st.mode === 'race';
        const box = h('div', { class: 'sp-chal' }, h('h3', null, '🎯 Spotter challenge'), h('div', { class: 'q' }, q));
        if (c.phase === 'guess') {
          box.appendChild(h('p', { class: 'small mt' }, race
            ? 'Everyone says a guess out loud before you count. Write the guesses down so nobody can change theirs.'
            : 'Agree a range together: a lowest and a highest number. Double the lowest and add one: the highest can be no more than that. Write it down.'));
          box.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary', onclick: () => {
              c.phase = 'count'; if (mins) c.end = Date.now() + mins * 60000; save(); TD.beep('good'); play();
            } }, mins ? 'Guesses made: start the ' + mins + '-minute count' : 'Guesses made: count now'),
            h('button', { class: 'btn ghost', onclick: () => endChallenge([]) }, 'Skip')));
          return box;
        }
        if (mins) {
          const clock = h('div', { class: 'clock' });
          const tick = () => {
            const left = Math.max(0, Math.round((c.end - Date.now()) / 1000));
            clock.textContent = left ? '⏱️ ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') + ' left' : '⏱️ Time is up. Stop counting.';
            if (!left && !c.rang) { c.rang = true; save(); TD.beep('done'); }
            if (!left && chIv) { clearInterval(chIv); chIv = null; }
          };
          tick();
          if (Date.now() < c.end) chIv = setInterval(tick, 1000);
          box.appendChild(clock);
        }
        box.appendChild(h('p', { class: 'small' }, countText || 'Count together. Point and say each one out loud, so everyone agrees on the number.'));
        if (race) {
          const pick = h('div', { class: 'sp-who mt' });
          const give = h('button', { class: 'btn primary' });
          const draw = () => {
            TD.clear(pick);
            st.players.forEach((p, k) => pick.appendChild(h('button', {
              class: 'btn' + (c.picks.includes(k) ? ' on' : ''), style: '--pc:' + p.color,
              onclick: () => { c.picks = c.picks.includes(k) ? c.picks.filter((x) => x !== k) : c.picks.concat(k); save(); TD.beep('tick'); draw(); },
            }, p.name)));
            give.disabled = !c.picks.length;
            give.textContent = c.picks.length ? 'Give the wild stamp' + (c.picks.length > 1 ? 's' : '') : 'Tap who was closest';
          };
          give.onclick = () => endChallenge(c.picks.slice());
          draw();
          box.appendChild(h('p', { class: 'small mt' }, h('b', null, 'Who guessed closest? '), 'Tap one name, or two if they were equally close.'));
          box.appendChild(pick);
          box.appendChild(h('div', { class: 'row center mt' }, give, h('button', { class: 'btn ghost', onclick: () => endChallenge([]) }, 'Skip')));
        } else {
          box.appendChild(h('p', { class: 'small mt' }, h('b', null, 'Was the real count inside your range?')));
          box.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary', onclick: () => endChallenge([0]) }, 'Yes, inside'),
            h('button', { class: 'btn ghost', onclick: () => endChallenge([]) }, 'No, not this time')));
        }
        return box;
      }

      function mark(i, who) {
        const card = st.cards[st.mode === 'race' ? st.tab : 0];
        card.marks[i] = who.index;
        const cell = card.cells[i];
        st.wonder = cell.w ? { e: cell.e, w: cell.w, card: st.mode === 'race' ? st.tab : 0 } : null;
        save();
        TD.beep('good');
        play.justMarked = i;
        checkWins(card, who.color, who.name);
        play();
      }

      function tap(i) {
        const multi = st.mode === 'race';
        const card = st.cards[multi ? st.tab : 0];
        const cell = card.cells[i];
        if (wildMode && card.marks[i] === -1 && wildLeft()) {
          wildMode = false;
          st.wild[slot()]--;
          card.marks[i] = WILD;
          save(); TD.beep('good');
          play.justMarked = i;
          const owner = multi ? st.players[st.tab] : null;
          checkWins(card, owner ? owner.color : WILD_C, owner ? owner.name : 'The team');
          play();
          return;
        }
        if (stamped(card.marks[i])) {
          const s = sheet(h('div', { class: 'big-e' }, cell.e), h('h2', null, 'Take the stamp off "' + cell.l + '"?'),
            h('div', { class: 'row center' },
              h('button', { class: 'btn primary big', onclick: () => {
                if (card.marks[i] === WILD) { if (!st.wild) st.wild = Array(st.cards.length).fill(0); st.wild[slot()]++; }
                card.marks[i] = -1;
                // A removed stamp can break lines; recount them.
                card.lines = card.lines.filter((k) => k.split(',').every((x) => card.marks[+x] !== -1));
                if (card.full && st.mode === 'race' && st.dayWinner === st.players[st.tab].name) st.dayWinner = null;
                card.full = false;
                save(); s.remove(); TD.beep('bad'); play();
              } }, 'Yes, take it off'),
              h('button', { class: 'btn ghost big', onclick: () => s.remove() }, 'Keep it')));
          return;
        }
        if (multi) { mark(i, st.players[st.tab]); return; }
        const s = sheet(h('div', { class: 'big-e' }, cell.e), h('h2', null, 'Who spotted the ' + cell.l.toLowerCase() + '?'),
          h('p', { class: 'muted' }, 'Did someone else see it too?'),
          h('div', { class: 'sp-who' }, st.players.map((p) =>
            h('button', { class: 'btn big', style: '--pc:' + p.color, onclick: () => { s.remove(); mark(i, p); } }, p.name))),
          h('button', { class: 'btn ghost', onclick: () => s.remove() }, 'Cancel'));
      }

      // The train has arrived (or you have had enough): end with the Talk-about-it card even if no card is full.
      function finishDay() {
        const total = st.cards[0].cells.filter(Boolean).length;
        const spotted = (c) => c.marks.filter(stamped).length;
        let title, sub, color = '#1f4e5f';
        if (st.mode === 'race') {
          const score = st.cards.map((c, i) => ({ i, l: c.lines.length, n: spotted(c), full: c.full }));
          const best = score.slice().sort((a, b) => (b.full - a.full) || (b.l - a.l) || (b.n - a.n))[0];
          const tied = score.filter((x) => x.full === best.full && x.l === best.l && x.n === best.n);
          if (st.dayWinner) { title = st.dayWinner + ' wins the day'; color = (st.players.find((p) => p.name === st.dayWinner) || {}).color || color; }
          else if (tied.length > 1) title = 'A tie between ' + tied.map((x) => st.players[x.i].name).join(' and ');
          else { title = st.players[best.i].name + ' wins the day'; color = st.players[best.i].color; }
          sub = st.players.map((p, i) => p.name + ': ' + score[i].n + ' of ' + total + (score[i].l ? ', ' + score[i].l + ' line' + (score[i].l > 1 ? 's' : '') : '')).join(' · ') + '. Most lines wins, then most squares.';
        } else {
          title = 'Window Spotter done for today';
          sub = 'Your team spotted ' + spotted(st.cards[0]) + ' of ' + total + ' squares.';
        }
        const s = sheet(h('div', { class: 'big-e' }, '🔭'), h('h2', null, 'Finish for today?'),
          h('p', { class: 'muted' }, 'You will see the result and two questions to talk about. Your cards stay saved.'),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { s.remove(); TD.gameOver({ title, sub, color }); } }, 'Yes, finish'),
            h('button', { class: 'btn ghost big', onclick: () => s.remove() }, 'Keep playing')));
      }

      function askNew() {
        const s = sheet(h('div', { class: 'big-e' }, '🔭'), h('h2', null, 'Start new cards?'),
          h('p', { class: 'muted' }, 'The cards you have now will be cleared.'),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { s.remove(); if (chIv) { clearInterval(chIv); chIv = null; } wildMode = false; TD.store.del(KEY); st = null; setup(); } }, 'Yes, new cards'),
            h('button', { class: 'btn ghost big', onclick: () => s.remove() }, 'Keep playing')));
      }

      if (st && st.cards && st.players) play(); else setup();
      return () => { if (chIv) clearInterval(chIv); timeouts.forEach(clearTimeout); extras.forEach((x) => x.remove()); };
    },
  });
})();
