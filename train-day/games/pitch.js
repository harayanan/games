// games/pitch.js — Inventor's Pitch: draw a problem, sketch an invention, pitch it, give awards.
// Voting: secret by default (each voter gets the iPad behind TD.passTo); open voting is an option.
TD.register({
  id: 'pitch',
  title: 'Inventor’s Pitch',
  icon: '💡',
  kind: 'table',
  players: '2–3',
  time: '20 min',
  needs: 'pencil and paper',
  blurb: 'Draw a problem, sketch an invention that fixes it, then pitch it in one minute.',
  skills: ['creativity', 'words'],
  coach: [
    'What exactly is the problem? Who has it, and when?',
    'Think of three ideas before you draw one. Which is best?',
    'What is it made of? Could you build a small one at home?',
    'What could go wrong with your invention? How would you fix that?',
    'Can you explain how it works in three steps?',
    'How does the twist change your idea? Can you use it to make the invention better, not just harder?',
  ],
  debrief: [
    'Which invention would you most like to really build? Why?',
    'What made a pitch easy to understand?',
    'Which question from a listener made you think hardest?',
    'Pick someone else’s invention. How could you make it even better?',
    'Which “build on it” addition was the best? Would the first inventor keep it?',
  ],
  rules: `
    <h3>Goal</h3>
    <p class="goal">Invent something that fixes a problem. Then explain it well.</p>
    <h3>What you need</h3>
    <p>A pencil and paper each. Two or three players.</p>
    <p>On the first screen, type the names. Choose the sketch time and how to vote.</p>
    <h3>Each round</h3>
    <ol>
      <li>Turn over a problem card. Read it out loud.</li>
      <li>Everyone draws an <b>invention</b> that fixes it. Add a name and labels.</li>
      <li>Take turns to <b>pitch</b>: talk about your idea for one minute.</li>
      <li>Vote. Give each award to someone else, never yourself.</li>
      <li>Pass your sketch to the left. Add one thing that makes it better.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Each vote is one point. Most points wins when you tap Finish game.</p>
    <h3>Example</h3>
    <div class="rd-pitch">
      <svg viewBox="0 0 340 190" role="img" aria-label="A sketch of an invention with labels">
        <rect x="4" y="4" width="332" height="182" rx="12" fill="#fffdf6" stroke="#e4dccd" stroke-width="2"/>
        <g stroke="#e9e1cf" stroke-width="1">${[30, 52, 74, 96, 118, 140, 162].map((y) => `<line x1="14" y1="${y}" x2="326" y2="${y}"/>`).join('')}</g>
        <text x="20" y="24" font-size="10.5" font-weight="800" fill="#66707a">PROBLEM: Drinks slide on the tray when the train brakes.</text>
        <text x="96" y="52" font-size="17" font-weight="800" fill="#e4572e" font-family="ui-rounded, system-ui">The Cup Hugger</text>
        <path d="M60 150 H200" stroke="#23303a" stroke-width="4" stroke-linecap="round"/>
        <path d="M95 150 V120 Q95 112 103 112 H157 Q165 112 165 120 V150" fill="#dcecf0" stroke="#23303a" stroke-width="3"/>
        <path d="M112 112 L116 70 H144 L148 112" fill="#fff" stroke="#23303a" stroke-width="3" stroke-linejoin="round"/>
        <path d="M118 86 H142" stroke="#2a9d8f" stroke-width="5"/>
        <circle cx="100" cy="152" r="4" fill="#7b5ea7"/><circle cx="160" cy="152" r="4" fill="#7b5ea7"/>
        <g font-size="11.5" font-weight="700" fill="#23303a">
          <path d="M215 80 L170 100" stroke="#23303a" stroke-width="1.6" marker-end="url(#rdp-ar)"/>
          <text x="218" y="78">soft rubber ring</text>
          <path d="M215 130 L168 140" stroke="#23303a" stroke-width="1.6" marker-end="url(#rdp-ar)"/>
          <text x="218" y="128">sticky feet so it</text><text x="218" y="142">can't slide</text>
          <path d="M60 88 L112 90" stroke="#23303a" stroke-width="1.6" marker-end="url(#rdp-ar)"/>
          <text x="16" y="80">your</text><text x="16" y="93">drink</text>
        </g>
        <defs><marker id="rdp-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#23303a"/></marker></defs>
      </svg>
      <p class="small">Shakti’s pitch: “The Cup Hugger is a rubber ring with sticky feet. Put your cup in it. It stays put when the train brakes.”</p>
      <div class="rdp-votes">
        <div><b>Votes after one problem</b></div>
        <div>🔧 Most likely to work: Shakti 2 votes. Shakti gets the medal.</div>
        <div>😂 Funniest: Shakti 1, Appa 1, Amma 1. Shared by everyone, so no medal.</div>
        <div>Points: Shakti 6 · Appa 5 · Amma 4</div>
      </div>
    </div>
    <hr>
    <h3>Medals</h3>
    <p>A medal goes to whoever gets the most votes for an award. If everyone gets the same, the award is shared and nobody gets the medal. The votes still count as points.</p>
    <h3>Twist cards</h3>
    <p>A twist is one extra rule for every invention this round. For example: “It must not need electricity.”</p>
    <h3>Two players</h3>
    <p>Each of you picks the 3 awards that fit the other’s invention best. Nobody wins on points. Talk about which medals you each got.</p>
    <h3>Voting</h3>
    <p><b>Secret</b>: each person votes alone on the iPad. <b>Open</b>: you decide together.</p>
    <h3>Tips</h3>
    <ul>
      <li>A good pitch says what it is, how it works and who would use it.</li>
      <li>Your drawing does not need to be neat. Labels matter more.</li>
      <li>Listeners: ask the questions on the screen.</li>
    </ul>
    <h3>Make it yours</h3>
    <ul>
      <li>Make up your own award, like “Best name”.</li>
      <li>Swap sketches. Pitch someone else’s invention instead of your own.</li>
      <li>Write your own twist cards on scraps of paper.</li>
    </ul>
    <h3>Fun fact</h3>
    <p>Inventors often start with a quick sketch on scrap paper.</p>
    <p>Things like the paper clip were made better by many people over many years.</p>`,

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
    })('pitch');
    const { h } = TD;
    if (!document.getElementById('css-pitch')) {
      document.head.appendChild(h('style', { id: 'css-pitch' }, `
.game-pitch .pitch-q { font-size: 1.7rem; }
.game-pitch .pitch-step { font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; font-size: .85rem; margin-bottom: 8px; text-align: center; }
.game-pitch .pc-flip { perspective: 1100px; height: 330px; max-width: 620px; margin: 0 auto; cursor: pointer; }
.game-pitch .pc-inner { position: relative; height: 100%; transition: transform .7s cubic-bezier(.3,.7,.3,1); transform-style: preserve-3d; -webkit-transform-style: preserve-3d; }
.game-pitch .pc-flip.up .pc-inner { transform: rotateY(180deg); }
.game-pitch .pc-face { position: absolute; inset: 0; border: 3px solid var(--ink); border-radius: 24px; box-shadow: 0 6px 0 var(--ink); backface-visibility: hidden; -webkit-backface-visibility: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px; padding: 22px; overflow: hidden; }
.game-pitch .pc-back { background: radial-gradient(circle at 50% 42%, #fff6cf 0 22%, transparent 23%), repeating-conic-gradient(from 0deg at 50% 42%, #f2b632 0 10deg, #f7c95a 10deg 20deg); }
.game-pitch .pc-back b { background: var(--ink); color: #fff; padding: 6px 14px; border-radius: 999px; letter-spacing: .1em; font-size: .95rem; margin-top: 18px; }
.game-pitch .pc-bulb { font-size: 4.2rem; filter: drop-shadow(0 4px 4px rgba(0,0,0,.15)); }
.game-pitch .pc-front { background: linear-gradient(180deg, #fffdf6, #fff6e0); transform: rotateY(180deg); }
.game-pitch .pc-ribbon { position: absolute; top: 14px; left: 14px; background: var(--coral); color: #fff; font-weight: 800; font-size: .85rem; letter-spacing: .06em; text-transform: uppercase; padding: 4px 12px; border-radius: 8px; }
.game-pitch .pc-emoji { width: 96px; height: 96px; border-radius: 50%; background: #fff; border: 3px solid #f0dca0; display: flex; align-items: center; justify-content: center; font-size: 3.2rem; box-shadow: 0 4px 0 #f0dca0; }
.game-pitch .pc-front .pitch-q { font-weight: 800; font-size: 1.55rem; line-height: 1.3; }
.game-pitch .pc-front .sub { color: var(--muted); font-weight: 600; }
.game-pitch .pc-mini { display: flex; align-items: center; gap: 12px; background: #fffdf6; border: 2px solid var(--ink); border-radius: 16px; box-shadow: 0 3px 0 var(--ink); padding: 10px 14px; font-weight: 800; font-size: 1.1rem; }
.game-pitch .pc-mini-e { font-size: 2rem; flex: none; }
.game-pitch .pc-medal { --mc: #c9911a; position: relative; display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 50%; flex: none; margin-right: 8px; vertical-align: middle;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--mc) 30%, white), var(--mc) 70%); box-shadow: 0 0 0 3px #fff, 0 0 0 5px color-mix(in srgb, var(--mc) 60%, black), 0 3px 4px 3px rgba(0,0,0,.15); }
.game-pitch .pc-medal i { font-style: normal; font-size: 1.2rem; }
.game-pitch .pc-medal.sm { width: 28px; height: 28px; margin: 0 6px 4px 0; box-shadow: 0 0 0 2px #fff, 0 0 0 3px color-mix(in srgb, var(--mc) 60%, black); }
.game-pitch .pc-medal.sm i { font-size: .85rem; }
.game-pitch .pc-tick { width: 28px; height: 28px; border-radius: 8px; border: 3px solid var(--leaf); display: inline-flex; align-items: center; justify-content: center; color: #fff; margin-right: 10px; flex: none; }
.game-pitch .pitch-toggle.on .pc-tick { background: var(--leaf); }
.game-pitch .pitch-toggle { display: flex; align-items: center; }
.game-pitch .pitch-award h3 { display: flex; align-items: center; }
.game-pitch .pitch-res .aw { display: flex; align-items: center; }
.game-pitch .pc-twist { max-width: 620px; margin-left: auto; margin-right: auto; background: #f1ecfa; border: 2px solid #7b5ea7; border-radius: 14px; padding: 10px 14px; font-weight: 700; font-size: 1.1rem; text-align: center; }
.game-pitch .pc-twist b { color: #5a3f8a; }
.rd-pitch svg { width: 100%; max-width: 440px; height: auto; display: block; margin: 8px auto; }
.rd-pitch .rdp-votes { background: #f4f0e8; border-radius: 12px; padding: 10px 14px; font-size: .92rem; margin-top: 8px; }
.game-pitch .pitch-qs { list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px; }
.game-pitch .pitch-qs li { background: #fff8e3; border: 2px solid #f0dca0; border-radius: 12px; padding: 10px 12px; font-weight: 700; }
.game-pitch .pitch-award { border: 2px solid var(--line); border-radius: 14px; padding: 12px; background: var(--paper); }
.game-pitch .pitch-award + .pitch-award { margin-top: 10px; }
.game-pitch .pitch-award h3 { margin: 0 0 8px; }
.game-pitch .pitch-pick { flex: 1; min-height: 52px; border-radius: 12px; border: 3px solid var(--pc); background: #fff; font-weight: 800; font-size: 1.05rem; }
.game-pitch .pitch-pick.on { background: var(--pc); color: #fff; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 60%, black); }
.game-pitch .pitch-pick.on::before { content: '✓ '; }
.game-pitch .pitch-award { padding: 12px 14px; }
.game-pitch .pitch-res.split .pitch-who { opacity: .8; }
.game-pitch .pitch-res .row { gap: 8px; justify-content: flex-end; }
.game-pitch .pc-shared { font-weight: 800; color: var(--ink); background: #f4f0e8; border-radius: 999px; padding: 4px 12px; font-size: .95rem; }
.game-pitch .pitch-tally tr.td-fx-glow { outline-offset: -2px; }
.game-pitch .pc-inv-row { display: flex; align-items: center; gap: 10px; max-width: 520px; margin-left: auto; margin-right: auto; }
.game-pitch .pc-inv-row .name-input { flex: 1; }
.game-pitch .pc-allin { background: var(--sun); border: 3px solid var(--ink); border-radius: 24px; box-shadow: 0 6px 0 var(--ink); padding: 24px 18px; text-align: center; max-width: 640px; margin: 0 auto; }
.game-pitch .pc-allin h2 { font-size: clamp(1.8rem, 5vw, 2.6rem); }
.game-pitch .pc-allin > p { font-weight: 700; font-size: 1.15rem; }
.game-pitch .pc-allin-e { font-size: 4rem; line-height: 1.1; }
.game-pitch .pc-allin .card h3 { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; }
.game-pitch .pc-allin .row .pitch-pick { min-width: 110px; }
.game-pitch .pc-guess { font-weight: 700; }
@media (max-width: 520px) { .game-pitch .pitch-res { flex-wrap: wrap; } .game-pitch .pitch-res .aw { flex-basis: 100%; } .game-pitch .pitch-res > :last-child { margin-left: 48px; } .game-pitch .pitch-res .row { justify-content: flex-start; } }
.game-pitch .pitch-toggle { width: 100%; min-height: 56px; text-align: left; padding: 10px 14px; border-radius: 14px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: 1.05rem; }
.game-pitch .pitch-toggle + .pitch-toggle { margin-top: 8px; }
.game-pitch .pitch-toggle.on { border-color: var(--leaf); background: #e3f4f1; }
.game-pitch .pitch-res { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-top: 1px solid var(--line); }
.game-pitch .pitch-res:first-child { border-top: 0; }
.game-pitch .pitch-res .aw { flex: 1; font-weight: 800; }
.game-pitch .pitch-who { display: inline-flex; align-items: center; gap: 6px; font-weight: 800; }
.game-pitch .pitch-badges { font-size: 1.3rem; letter-spacing: 2px; }
.game-pitch .pitch-tally td { padding: 8px 6px; border-top: 1px solid var(--line); vertical-align: middle; }
.game-pitch .pitch-tally { width: 100%; border-collapse: collapse; }
.game-pitch .pitch-tally td:last-child { text-align: right; font-size: 1.4rem; font-weight: 800; }
@media (max-width: 520px) { .game-pitch .pitch-q { font-size: 1.3rem; } .game-pitch .pc-flip { height: 300px; } .game-pitch .pc-emoji { width: 76px; height: 76px; font-size: 2.5rem; } }
`));
    }

    const PROBLEMS = [
      ['🥤', 'Your drink slides across the tray table when the train brakes.'],
      ['🧦', 'Socks always lose their partner in the wash.'],
      ['🩹', 'You can never find the end of the sticky tape.'],
      ['🎧', 'Your earphone wires get tangled in your bag.'],
      ['🪟', 'The window blind on the train will not stay up.'],
      ['🍪', 'Crumbs from your snack go everywhere on the seat.'],
      ['🚉', 'You forget which station you need to get off at.'],
      ['🎒', 'Your backpack is too heavy to carry up the stairs.'],
      ['👟', 'Shoelaces keep coming undone.'],
      ['🪞', 'The bathroom mirror steams up after a shower.'],
      ['✏️', 'Pencils roll off the table.'],
      ['🪴', 'You can never remember to water the plants.'],
      ['🍦', 'Your ice cream melts and drips down your hand.'],
      ['🧸', 'Toys get left all over the floor.'],
      ['🥣', 'The cereal goes soft before you finish the bowl.'],
      ['📺', 'You lose the TV remote in the sofa.'],
      ['🧳', 'Your suitcase wheel gets stuck on bumpy ground.'],
      ['🌧️', 'Rain gets in your shoes on the walk to school.'],
      ['📚', 'You can never reach the top shelf.'],
      ['🥪', 'Your sandwich gets squashed in your lunch box.'],
      ['🪥', 'The last bit of toothpaste is stuck in the tube.'],
      ['😴', 'You fall asleep on the train and your head flops sideways.'],
      ['💧', 'Your water bottle leaks in your bag.'],
      ['🍽️', 'Nobody remembers whose turn it is to do the dishes.'],
      ['🐕', 'The dog walks mud into the house.'],
      ['🧤', 'Your hands get cold but gloves make it hard to use a phone.'],
      ['🍌', 'Bananas go brown too quickly.'],
      ['🖊️', 'You can never find a pen that works.'],
      ['💨', 'Your hair gets tangled in the wind.'],
      ['🎫', 'Seat tickets fall out of your pocket.'],
      ['🧱', 'Little brothers or sisters knock over your block tower.'],
      ['📝', 'You forget your homework at home.'],
      ['🛏️', 'The bed sheet keeps slipping off the corner of the mattress.'],
      ['☔', 'Your book bag gets wet when it rains.'],
      ['🔊', 'It is too noisy to read on a busy train.'],
      ['🍲', 'You spill soup when you carry the bowl.'],
      ['🧊', 'The fridge door is left open by mistake.'],
      ['🚲', 'Your bike gets a flat tyre far from home.'],
      ['🧩', 'Puzzle pieces go missing under the table.'],
      ['☂️', 'Your umbrella turns inside out in the wind.'],
      ['🔌', 'You cannot tell which charger cable belongs to which device.'],
      ['🦵', 'Long train rides make your legs feel stiff.'],
      ['🍵', 'Mint tea is too hot to drink and too sweet to stop.'],
      ['🐪', 'Camels are bumpy to ride and hard to climb onto.'],
      ['🏜️', 'Sand gets into your shoes, your bag and your sandwich in the desert.'],
      ['🗺️', 'It is easy to get lost in the narrow streets of an old town.'],
      ['🛍️', 'You cannot carry all your shopping back from the market.'],
      ['🧭', 'You cannot remember which way the hotel is.'],
      ['☀️', 'Your seat on the train is in the hot sun.'],
      ['🧳', 'Your suitcase is too full to close.'],
      ['🕰️', 'You never know how long it is until the next station.'],
      ['🎫', 'Passports and tickets get lost in big bags.'],
      ['🥵', 'The car is boiling hot when you get in on a sunny day.'],
      ['🍽️', 'A fly keeps landing on your food.'],
      ['🦟', 'Mosquitoes bite you at night.'],
      ['🌙', 'You cannot sleep because the room is too bright.'],
      ['😪', 'Someone is snoring and you cannot sleep.'],
      ['⏰', 'You do not hear your alarm in the morning.'],
      ['🧦', 'Your feet get cold in bed.'],
      ['🍝', 'Spaghetti slides off your fork.'],
      ['🥄', 'Your spoon falls into the jar of honey.'],
      ['🥛', 'Milk spills when you pour it from a full carton.'],
      ['🍊', 'Peeling an orange makes your fingers sticky.'],
      ['🥚', 'Bits of shell get into your egg.'],
      ['🍞', 'The bread goes hard before you finish it.'],
      ['🧅', 'Cutting onions makes your eyes water.'],
      ['🍉', 'Watermelon seeds are annoying to spit out.'],
      ['🧃', 'You squeeze your drink carton and it squirts everywhere.'],
      ['🍿', 'The last bits of popcorn are stuck at the bottom of the bag.'],
      ['🧁', 'Cupcake icing gets on your nose.'],
      ['🎂', 'Birthday candles drip wax onto the cake.'],
      ['🪥', 'Your toothbrush falls on the floor at a campsite.'],
      ['🧴', 'Sun cream gets in your eyes.'],
      ['🧼', 'The soap keeps slipping out of your hands.'],
      ['🛁', 'The bath gets cold before you are ready to get out.'],
      ['🚿', 'You can never get the shower temperature right.'],
      ['🧹', 'Sweeping up crumbs always leaves a little line of dust.'],
      ['🗑️', 'The bin is always full.'],
      ['🧺', 'Washing takes ages to dry on a rainy day.'],
      ['👕', 'Your T-shirt gets creased in the suitcase.'],
      ['🧥', 'Your coat is too hot to wear and too big to carry.'],
      ['🧢', 'Your hat blows away in the wind.'],
      ['👓', 'Your glasses steam up when you drink something hot.'],
      ['🕶️', 'You keep sitting on your sunglasses.'],
      ['💇', 'Brushing tangled hair hurts.'],
      ['🎒', 'You can never find anything at the bottom of your bag.'],
      ['✂️', 'Scissors are never where you left them.'],
      ['📏', 'Your ruler is too short to draw a long line.'],
      ['🖍️', 'Crayons break when you press too hard.'],
      ['📒', 'You run out of pages in your notebook.'],
      ['🧮', 'You lose count when counting a big pile of things.'],
      ['📖', 'You lose your place in your book.'],
      ['🔦', 'Your torch runs out of battery in the dark.'],
      ['🎈', 'Balloons float away.'],
      ['🪁', 'Your kite gets stuck in a tree.'],
      ['⚽', 'The ball keeps rolling into the road.'],
      ['🏓', 'Table tennis balls get squashed when you step on them.'],
      ['🧩', 'It is hard to find the edge pieces of a big puzzle.'],
      ['🃏', 'Playing cards blow away when you play outside.'],
      ['🎲', 'Dice roll off the table.'],
      ['🎮', 'It is hard to share one toy between three people.'],
      ['🛝', 'The slide at the park is wet after rain.'],
      ['🌱', 'Seeds do not grow because you forget where you planted them.'],
      ['🐦', 'Birds eat all the fruit from the tree.'],
      ['🐌', 'Snails eat the vegetables in the garden.'],
      ['🐈', 'The cat sits on your homework.'],
      ['🐟', 'You forget whether the fish has been fed.'],
      ['🐾', 'Your pet is lonely when you go on holiday.'],
      ['🍂', 'Leaves cover the garden every autumn.'],
      ['❄️', 'Icy steps are slippery in winter.'],
      ['🌬️', 'The door slams shut in the wind.'],
      ['💡', 'You cannot find the light switch in a dark room.'],
      ['🔑', 'You forget your keys when you go out.'],
      ['🚪', 'You cannot hear the doorbell from the garden.'],
      ['📦', 'Parcels are left outside in the rain.'],
      ['🚗', 'Long car rides make some people feel sick.'],
      ['🚦', 'Waiting at traffic lights is boring.'],
      ['🚌', 'You cannot see out of the bus window because it is steamy.'],
      ['🛴', 'Your scooter is heavy to carry when you are tired.'],
      ['🚰', 'Little children cannot reach the sink to wash their hands.'],
      ['👵', 'Grandparents find it hard to read small writing.'],
      ['📞', 'You want to say goodnight to family in another country.'],
      ['🎁', 'Wrapping a round present is very tricky.'],
      ['🥾', 'New shoes give you blisters.'],
      ['☕', 'A grown-up keeps forgetting where they put their cup of tea.'],
      ['🌧️', 'Your washing gets wet when it suddenly rains.'],
    ];
    const LISTENER_QS = [
      'What is it made of?', 'What could go wrong?', 'How much would it cost?', 'Who would use it?',
      'How big is it?', 'Does it need power? Where from?', 'How do you clean it?', 'What is it called?',
      'Could a little child use it safely?', 'What would you change in version two?', 'Where would you keep it?',
      'How long would it last?', 'What colours does it come in?', 'How does it work, step by step?',
    ];
    const TWISTS = [
      'It must not need electricity.', 'It must fit in a pocket.', 'It must be made from things you find in a kitchen.',
      'It must be safe for a toddler to use.', 'It must work without anyone touching it.', 'It must be made for a grandparent.',
      'It must cost less than a sandwich to make.', 'It must use a spring, a magnet or a wheel.', 'It must be useful in two different places.',
      'It must make a sound.', 'It must fold flat.', 'You must be able to wear it.', 'It must work in the rain.',
      'It must be made only from paper, string and tape.', 'Two people must be able to use it at the same time.',
      'It must also help an animal.',
      'It must be made from things you can find at a market.',
      'It must work in the desert.',
      'It must be useful on a train.',
      'It must be small enough to carry on a camel.',
      'It must be quiet enough to use in a library.',
      'It must work in the dark.',
      'It must be made from recycled things.',
      'It must be usable with one hand.',
      'It must be safe for a pet.',
      'It must be fun to use as well as useful.',
      'It must be bright and easy to see.',
      'It must work without words, so anyone in any country can use it.',
      'It must weigh less than an apple.',
      'It must be able to float.',
      'It must work at the bottom of a bag.',
      'It must last for 100 years.',
      'It must cost nothing to make.',
      'It must be made by a child in under 10 minutes.',
      'It must use the wind or the sun.',
      'It must be useful for three people at once.',
      'It must fit on a tray table.',
      'It must be invisible when you are not using it.',
      'It must also help keep the planet clean.',
      'It must be something you could build with a grown-up this week.',
      'It must work in very cold weather.',
      'It must be shaped like an animal.',
      'It must use a string or a rope.',
      'It must change colour.',
      'It must be useful at breakfast time.',
      'It must work while you are asleep.',
      'It must be stretchy.',
      'It must be useful for a teacher.',
    ];
    const twistDeck = TD.deck('pitch:twist', TWISTS);
    let useTwist = TD.store.get('pitch:twist', true);
    let curTwist = null;
    const AWARDS = [
      { id: 'work', icon: '🔧', label: 'Most likely to work', c: '#2a9d8f' },
      { id: 'clever', icon: '🧠', label: 'Cleverest', c: '#7b5ea7' },
      { id: 'funny', icon: '😂', label: 'Funniest', c: '#e4572e' },
      { id: 'draw', icon: '🎨', label: 'Best drawing', c: '#3a7bd5' },
      { id: 'buy', icon: '🛒', label: "I'd buy it", c: '#c9911a' },
    ];
    const deck = TD.deck('pitch', PROBLEMS);
    // Round 5 motion (td-fx). Each effect shows its end state at once with reduced motion or without td-fx.
    const fxOn = () => !!(TD.fx && !TD.fx.still());
    const sfx = (n) => { if (TD.sound) TD.sound(n); };
    // A pause, instant with reduced motion.
    const pause = (ms) => (fxOn() && window.gsap ? new Promise((res) => window.gsap.to({}, { duration: ms / 1000, onComplete: res })) : Promise.resolve());
    const medal = (a, small) => h('span', { class: 'pc-medal' + (small ? ' sm' : ''), style: '--mc:' + a.c, title: a.label }, h('i', null, a.icon));
    const awardById = (id) => AWARDS.find((a) => a.id === id);
    let timers = [], ivs = [];
    const stopTimers = () => { timers.forEach((t) => t.stop()); timers = []; ivs.forEach((f) => f()); ivs = []; };
    // The round in progress is saved with its phase (problem, twist, invention names, time left), so leaving the
    // page during a round and coming back reopens it where it was.
    const readLeft = (t) => {
      const m = /^(\d+):(\d\d)$/.exec(((t && t.querySelector('.timer-digits')) || {}).textContent || '');
      return m ? +m[1] * 60 + +m[2] : null;
    };
    const keepCur = (o) => { if (!G) return; G.cur = Object.assign({}, G.cur || {}, o); save(); };
    // Saves the time left on t every 2 s and when the screen closes.
    const watchLeft = (t) => {
      const put = () => { const l = readLeft(t); if (l != null && G && G.cur) { G.cur.left = l; save(); } };
      const iv = setInterval(put, 2000);
      ivs.push(() => { clearInterval(iv); put(); });
    };
    const mkTimer = (opts) => { const t = TD.timer(opts); timers.push(t); return t; };

    let sketchMin = TD.store.get('pitch:sketch', 5);
    let voting = TD.store.get('pitch:voting', 'secret');
    const seg = (opts, val, onPick) => {
      const s = h('div', { class: 'seg' });
      const draw = () => {
        TD.clear(s);
        opts.forEach(([v, label]) => s.appendChild(h('button', { class: 'seg-btn' + (v === val() ? ' on' : ''), onclick: () => { onPick(v); draw(); } }, label)));
      };
      draw();
      return s;
    };

    // Game state, saved so a long game survives a closed tab.
    let G = null;
    const save = () => G && TD.store.set('pitch:game', G);

    function setup() {
      stopTimers();
      TD.clear(root);
      const saved = TD.store.get('pitch:game', null);
      const mid = saved && saved.cur && saved.cur.problem;
      if (saved && (saved.round > 1 || mid)) {
        root.appendChild(h('div', { class: 'card center mb' },
          h('p', null, 'You have a game going: ' + saved.players.map((p) => p.name).join(', ')
            + (saved.round > 1 ? ', ' + (saved.round - 1) + ' problem' + (saved.round === 2 ? '' : 's') + ' done.' : '.')
            + (mid ? ' You were in the middle of problem ' + saved.round + '.' : '')),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn sun', onclick: () => { G = saved; if (mid) resumeCur(); else newRound(); } }, 'Carry on'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del('pitch:game'); setup(); } }, 'Start fresh'))));
      }
      const extra = h('div', { class: 'stack' },
        h('h3', null, 'Sketch time'),
        seg([[3, '3 min'], [5, '5 min'], [8, '8 min']], () => sketchMin, (v) => { sketchMin = v; TD.store.set('pitch:sketch', v); }),
        h('h3', null, 'Voting'),
        seg([['secret', '🙈 Secret'], ['open', '👀 Open']], () => voting, (v) => { voting = v; TD.store.set('pitch:voting', v); }),
        h('h3', null, 'Twist cards'),
        seg([[true, '🌀 With a twist'], [false, 'No twist']], () => useTwist, (v) => { useTwist = v; TD.store.set('pitch:twist', v); }),
        h('p', { class: 'muted small' }, 'A twist adds one rule for every invention, like "It must fold flat".'));
      TD.playerSetup(root, { id: 'pitch', min: 2, max: 3, extra, startLabel: 'Start' }, (players) => {
        G = { players, start: 0, round: 1, first: 0, tally: players.map(() => 0), badges: players.map(() => []), history: [] };
        save();
        newRound();
      });
      root.appendChild(tour.button());
    }

    const who = (p) => h('span', { class: 'pitch-who' }, h('span', { class: 'dot', style: 'background:' + p.color }), p.name);
    const invOf = (p) => (G && G.cur && G.cur.inv && G.cur.inv[p.index]) || '';
    const stepLabel = (t) => h('div', { class: 'pitch-step' }, 'Problem ' + G.round + ' · ' + t);

    function problemCard(pr, opts) {
      opts = opts || {};
      const em = h('div', { class: 'pc-emoji' }, pr ? pr[0] : '');
      const tx = h('div', { class: 'pitch-q' }, pr ? pr[1] : '');
      const flip = h('div', { class: 'pc-flip' + (opts.up ? ' up' : '') },
        h('div', { class: 'pc-inner' },
          h('div', { class: 'pc-face pc-back' }, h('div', { class: 'pc-bulb' }, '💡'), h('b', null, 'PROBLEM CARD')),
          h('div', { class: 'pc-face pc-front' }, h('div', { class: 'pc-ribbon' }, '🧩 Problem'), em, tx,
            h('div', { class: 'sub' }, 'Invent something that fixes it.'))));
      flip.set = (p2) => { em.textContent = p2[0]; tx.textContent = p2[1]; };
      return flip;
    }
    const miniProblem = (pr) => h('div', null, h('div', { class: 'pc-mini' }, h('span', { class: 'pc-mini-e' }, pr[0]), h('span', null, pr[1])),
      curTwist ? h('div', { class: 'pc-twist mt' }, h('b', null, '🌀 Twist: '), curTwist) : null);

    function newRound() {
      stopTimers();
      TD.clear(root);
      if (G && G.cur) { G.cur = null; save(); }
      let problem = deck.next();
      curTwist = useTwist ? twistDeck.next() : null;
      // The face-down card holds no text: the problem is written on just before it turns over.
      const card = problemCard(null);
      root.appendChild(stepLabel('The problem'));
      root.appendChild(card);
      const twistText = h('span', null, curTwist || '');
      const twistBox = curTwist ? h('div', { class: 'pc-twist mt hidden' }, h('b', null, '🌀 Twist: '), twistText) : null;
      if (twistBox) root.appendChild(twistBox);
      const drawBtn = h('button', { class: 'btn sun big' }, 'Turn over the card');
      const after = h('div', { class: 'stack center mt hidden' });
      after.appendChild(h('button', { class: 'btn primary big', onclick: () => sketch(problem) }, 'Start sketching ›'));
      after.appendChild(h('div', { class: 'row center' },
        h('button', { class: 'btn ghost', onclick: () => {
          problem = deck.next(); card.classList.remove('up'); TD.beep('tick');
          setTimeout(() => { card.set(problem); card.classList.add('up'); }, 420);
        } }, '🔄 Different problem'),
        curTwist ? h('button', { class: 'btn ghost', onclick: () => { curTwist = twistDeck.next(); twistText.textContent = curTwist; TD.beep('tick'); } }, '🌀 Different twist') : null));
      drawBtn.onclick = () => {
        card.set(problem); card.classList.add('up'); drawBtn.parentNode.classList.add('hidden'); after.classList.remove('hidden'); TD.beep('good');
        if (twistBox) setTimeout(() => twistBox.classList.remove('hidden'), 600);
      };
      card.onclick = () => { if (!card.classList.contains('up')) drawBtn.onclick(); };
      root.appendChild(h('div', { class: 'row center mt' }, drawBtn));
      root.appendChild(after);
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn ghost', onclick: finish }, G.round > 1 ? 'Finish game' : 'Back to setup')));
      tour.start([
        { target: () => drawBtn, text: 'Tap to turn over the problem card.', wait: 800 },
        { target: () => card, text: 'Read the problem out loud. Everyone invents something that fixes it.', next: true },
        { target: () => after.querySelector('.btn.primary'), text: 'Tap Start sketching when everyone has paper.', wait: 0 },
      ], 'pc-sketch');
    }

    function resumeCur() {
      const c = G.cur;
      curTwist = c.twist || null;
      if (c.phase === 'pitch') pitchTurn(c.problem, c.k || 0);
      else if (c.phase === 'vote') vote(c.problem);
      else sketch(c.problem, c.left);
    }

    function sketch(problem, leftSaved) {
      stopTimers();
      TD.clear(root);
      const secs = leftSaved > 0 ? leftSaved : sketchMin * 60;
      keepCur({ phase: 'sketch', problem, twist: curTwist, left: secs, inv: (G.cur && G.cur.inv) || {} });
      root.appendChild(stepLabel('Sketch'));
      root.appendChild(miniProblem(problem));
      root.appendChild(h('p', { class: 'center mt mb' }, 'Everyone draws an invention on paper. Give it a name. Add labels and arrows.'));
      const t = mkTimer({ seconds: secs, total: Math.max(secs, sketchMin * 60), doneText: 'Pencils down', label: leftSaved > 0 ? 'Sketch time (time left)' : 'Sketch time' });
      root.appendChild(t);
      watchLeft(t);
      const coachList = TD.get('pitch').coach;
      let ci = TD.rand(coachList.length);
      const cq = h('span', null, coachList[ci]);
      root.appendChild(h('div', { class: 'card mt row' }, h('span', { style: 'font-size:1.8rem' }, '🧢'),
        h('div', { style: 'flex:1 1 200px' }, h('b', { class: 'small muted' }, 'Thinking cap'), h('br'), cq),
        h('button', { class: 'btn ghost', onclick: () => { ci = (ci + 1) % coachList.length; cq.textContent = coachList[ci]; } }, 'Another')));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big pc-ready', onclick: () => pitchTurn(problem, 0) }, 'Ready to pitch ›')));
      // A fresh sketch time starts at once; after a break (resume) it waits for Start.
      if (!(leftSaved > 0)) t.start();
      tour.part('pc-sketch', [
        { target: () => root.querySelector('.timer'), text: 'Everyone draws an invention on paper. Give it a name and labels. The clock is running.', next: true },
        { target: () => root.querySelector('.pc-ready'), text: 'Then tap here. Each inventor shows their sketch for one minute. Your go.', next: true },
      ]);
    }

    function pitchTurn(problem, k) {
      stopTimers();
      TD.clear(root);
      const n = G.players.length;
      const p = G.players[(G.first + k) % n];
      keepCur({ phase: 'pitch', problem, twist: curTwist, k, inv: (G.cur && G.cur.inv) || {} });
      root.appendChild(stepLabel('Pitch ' + (k + 1) + ' of ' + n));
      // The problem and the twist stay in view, so listeners can hold the pitch to them.
      root.appendChild(miniProblem(problem));
      const banner = TD.turnBanner();
      banner.classList.add('mt');
      banner.set(p, p.name + ' pitches');
      root.appendChild(banner);
      root.appendChild(h('p', { class: 'center mb' }, 'Show your sketch. Say what it is, how it works and who would use it.'));
      // The minute starts with the screen, like the sketch time: the pitcher is holding a sketch, not the iPad.
      // mirror: a read-only copy of the clock turned for the listeners across the table
      const t = mkTimer({ seconds: 60, label: 'One minute', small: true, mirror: true, doneText: 'Pitch over' });
      root.appendChild(t);
      // Optional: the invention's name, so the ballot can say "Appa · Soap Glove".
      const nm = h('input', { class: 'name-input pc-inv', maxLength: 24, placeholder: 'Invention name (optional), like Soap Glove', 'aria-label': p.name + '’s invention name', value: G.cur.inv[p.index] || '' });
      nm.addEventListener('input', () => { G.cur.inv[p.index] = nm.value.trim(); save(); });
      root.appendChild(h('label', { class: 'pc-inv-row mt' }, h('span', { class: 'dot', style: 'background:' + p.color }), nm));
      const qs = TD.shuffle(LISTENER_QS).slice(0, curTwist ? 3 : 4).concat(curTwist ? ['How does it follow the twist?'] : []);
      root.appendChild(h('div', { class: 'card mt' },
        h('h3', null, '🙋 Listeners, you can ask'),
        h('ul', { class: 'pitch-qs mt' }, qs.map((x) => h('li', null, x)))));
      const last = k === n - 1;
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: () => (last ? vote(problem) : pitchTurn(problem, k + 1)) },
          last ? 'Time to vote ›' : 'Next pitch: ' + G.players[(G.first + k + 1) % n].name + ' ›')));
      t.start();
    }

    async function vote(problem) {
      stopTimers();
      keepCur({ phase: 'vote', problem, twist: curTwist });
      const n = G.players.length;
      const votes = []; // { voter, award, to }
      for (let k = 0; k < n; k++) {
        const vi = (G.first + k) % n;
        const voter = G.players[vi];
        if (voting === 'secret') {
          TD.clear(root);
          await TD.passTo(voter, 'Your votes are secret. Everyone else, look away.');
        }
        const picks = await ballot(vi, k, problem);
        picks.forEach((x) => votes.push(x));
        TD.beep('good');
      }
      // Secret votes end on a gather-round card (not a pass cover): everyone looks now. One guess first.
      const guess = voting === 'secret' && root.isConnected ? await allIn() : null;
      if (!root.isConnected) return;
      results(problem, votes, guess);
    }

    // "All the votes are in": put the iPad in the middle, guess who won Funniest, then show the awards.
    function allIn() {
      return new Promise((resolve) => {
        TD.clear(root);
        const a = awardById('funny');
        let pick = null;
        const go = h('button', { class: 'btn primary big', onclick: () => resolve(pick) }, 'Show the awards');
        const chips = h('div', { class: 'row center' });
        const draw = () => {
          TD.clear(chips);
          G.players.forEach((p) => chips.appendChild(h('button', {
            class: 'pitch-pick' + (pick === p.index ? ' on' : ''), style: '--pc:' + p.color + ';flex:0 1 160px',
            onclick: () => { pick = pick === p.index ? null : p.index; draw(); },
          }, p.name)));
        };
        draw();
        root.appendChild(h('div', { class: 'pc-allin' },
          h('div', { class: 'pc-allin-e' }, '🏅'),
          h('h2', null, 'All the votes are in'),
          h('p', null, 'Put the iPad in the middle, where everyone can see it.'),
          h('div', { class: 'card mt' },
            h('h3', { class: 'center' }, medal(a), 'Before you look: who won ' + a.label + '?'),
            h('p', { class: 'small muted center' }, 'Say your guess out loud. Tap one name for the table, or skip.'),
            chips),
          h('div', { class: 'row center mt' }, go)));
        sfx('chime');
      });
    }

    function ballot(vi, k, problem) {
      return new Promise((resolve) => {
        TD.clear(root);
        const n = G.players.length;
        const voter = G.players[vi];
        const others = G.players.filter((_, i) => i !== vi);
        root.appendChild(stepLabel('Votes ' + (k + 1) + ' of ' + n));
        const banner = TD.turnBanner();
        banner.set(voter, voter.name + ' votes');
        root.appendChild(banner);
        const done = h('button', { class: 'btn primary big wide mt' }, 'Done');
        const list = h('div');
        let picks;
        let why = null; // the reason line under the awards when a tap is not allowed
        if (others.length === 1) {
          // Two players: choose the 3 awards that best fit the other invention.
          const other = others[0];
          const chosen = new Set();
          root.appendChild(h('p', { class: 'center mb' }, 'Pick the 3 awards that fit ', h('b', null, other.name + "'s"), ' invention' + (invOf(other) ? ', the ' + invOf(other) + ',' : '') + ' best.'));
          why = h('p', { class: 'small center', style: 'min-height:1.4em;margin:6px 0 0;font-weight:700;color:#8a2d0e' });
          const draw = () => {
            TD.clear(list);
            AWARDS.forEach((a) => list.appendChild(h('button', {
              class: 'pitch-toggle' + (chosen.has(a.id) ? ' on' : ''),
              onclick: () => {
                const was = chosen.has(a.id);
                if (was) chosen.delete(a.id);
                else if (chosen.size < 3) chosen.add(a.id);
                else { const b = list.querySelectorAll('.pitch-toggle')[AWARDS.indexOf(a)]; if (TD.fx && b) TD.fx.shake(b, { sound: 'nope' }); why.textContent = 'You have picked 3. Untick one to change it.'; return; }
                why.textContent = '';
                draw();
                const tick = list.querySelectorAll('.pitch-toggle .pc-tick')[AWARDS.indexOf(a)];
                if (!was && tick && TD.fx) TD.fx.pop(tick, { scale: 1.3, sound: 'tap' });
              },
            }, h('span', { class: 'pc-tick' }, chosen.has(a.id) ? '✓' : ''), medal(a), a.label)));
            done.disabled = chosen.size !== 3;
            done.textContent = chosen.size === 3 ? 'Done' : 'Pick ' + (3 - chosen.size) + ' more';
          };
          draw();
          picks = () => [...chosen].map((id) => ({ voter: vi, award: id, to: other.index }));
        } else {
          const choice = {};
          root.appendChild(h('p', { class: 'center mb' }, 'Give each award to someone else. Tap a name.'));
          const draw = () => {
            TD.clear(list);
            AWARDS.forEach((a) => list.appendChild(h('div', { class: 'pitch-award' },
              h('h3', null, medal(a), a.label),
              h('div', { class: 'row' }, others.map((o) => h('button', {
                class: 'pitch-pick' + (choice[a.id] === o.index ? ' on' : ''),
                style: '--pc:' + o.color,
                onclick: () => {
                  choice[a.id] = o.index; draw();
                  const on = list.querySelectorAll('.pitch-award')[AWARDS.indexOf(a)].querySelector('.pitch-pick.on');
                  if (on && TD.fx) TD.fx.pop(on, { scale: 1.1, sound: 'tap' });
                },
              }, o.name + (invOf(o) ? ' · ' + invOf(o) : '')))))));
            const left = AWARDS.filter((a) => choice[a.id] == null).length;
            done.disabled = left > 0;
            done.textContent = left ? left + ' award' + (left > 1 ? 's' : '') + ' left' : 'Done';
          };
          draw();
          picks = () => AWARDS.map((a) => ({ voter: vi, award: a.id, to: choice[a.id] }));
        }
        root.appendChild(list);
        if (why) root.appendChild(why);
        root.appendChild(done);
        done.onclick = () => resolve(picks());
      });
    }

    function results(problem, votes, guess) {
      TD.clear(root);
      const n = G.players.length;
      const before = G.tally.slice();
      const round = G.players.map(() => 0);
      votes.forEach((v) => { round[v.to]++; G.tally[v.to]++; });
      const rows = AWARDS.map((a) => {
        const cnt = G.players.map((p) => votes.filter((v) => v.award === a.id && v.to === p.index).length);
        const best = Math.max(...cnt);
        const top = best > 0 ? G.players.filter((p) => cnt[p.index] === best) : [];
        const winners = top.length === 1 || G.players.length === 2 ? top : [];
        winners.forEach((p) => G.badges[p.index].push(a.id));
        return { a, winners, best, top, split: top.length > 1 };
      });
      const inv = (G.cur && G.cur.inv) || {};
      G.history.push({ problem: problem[1], round, inv });
      G.round++;
      G.first = (G.first + 1) % n;
      G.cur = null;
      save();

      root.appendChild(h('div', { class: 'pitch-step' }, 'Problem ' + (G.round - 1) + ' · Awards'));
      root.appendChild(miniProblem(problem));
      const awardsCard = h('div', { class: 'card mt' }, h('h3', null, '🏅 This round'));
      // A split shows who tied, so the table can see where the votes went.
      rows.forEach(({ a, winners, best, top, split }) => awardsCard.appendChild(h('div', { class: 'pitch-res' + (winners.length ? '' : ' split') },
        h('span', { class: 'aw' }, medal(a), a.label),
        winners.length ? h('span', { class: 'row' }, winners.map(who), h('span', { class: 'muted small' }, best + ' vote' + (best > 1 ? 's' : '')))
          : split && top.length === n ? h('span', { class: 'pc-shared' }, '🤝 Shared by everyone, ' + best + ' vote' + (best > 1 ? 's' : '') + ' each')
          : split ? h('span', { class: 'row' }, top.map(who), h('span', { class: 'muted small' }, 'tied, ' + best + ' each: no medal'))
            : h('span', { class: 'muted small' }, 'No votes'))));
      root.appendChild(awardsCard);
      if (guess != null) {
        const fr = rows.find((r) => r.a.id === 'funny');
        const gp = G.players[guess];
        const right = fr.top.some((p) => p.index === guess) && fr.best > 0;
        awardsCard.appendChild(h('p', { class: 'small center mt pc-guess' }, 'Your guess for Funniest: ', h('b', { style: 'color:' + gp.color }, gp.name), '. ',
          right ? (fr.top.length === G.players.length && G.players.length > 2 ? 'Everyone shared it this time.' : fr.top.length > 1 ? 'Right, ' + gp.name + ' shared it.' : 'Right.') : (fr.best ? 'It went to ' + fr.top.map((p) => p.name).join(' and ') + '. What made that one funnier?' : 'Nobody picked Funniest this time.')));
      }
      root.appendChild(h('div', { class: 'card mt' }, h('h3', null, '🔧 Build on it'),
        h('p', null, 'Pass your sketch to the ' + (n === 2 ? 'other inventor' : 'left') + '. Add one thing that makes that invention better, then say what you added and why.'),
        h('p', { class: 'small muted' }, 'Inventors build on each other’s ideas. Which addition would the first inventor keep?')));
      root.appendChild(tallyCard('Points so far'));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: newRound }, 'Next problem ›'),
        h('button', { class: 'btn ghost', onclick: finish }, 'Finish game')));
      // The awards are read out one at a time: each row lands, its medal pops onto the winner, then the points roll on.
      if (!TD.fx) return;
      const resRows = Array.from(awardsCard.querySelectorAll('.pitch-res'));
      const nums = Array.from(root.querySelectorAll('.pitch-tally td[data-i]'));
      if (fxOn()) resRows.forEach((r) => { r.style.opacity = '0'; });
      if (fxOn()) nums.forEach((td) => { td.textContent = String(before[+td.dataset.i]); });
      // Rows start 0.18 s apart and overlap, so all five land within about 1.2 s. The card clips them while they slide.
      const gl = awardsCard.querySelector('.pc-guess');
      if (fxOn()) { awardsCard.style.overflow = 'hidden'; if (gl) gl.style.opacity = '0'; }
      Promise.all(resRows.map((r, k) => pause(k * 180).then(() => {
        r.style.opacity = '';
        const won = !r.classList.contains('split');
        return Promise.all([TD.fx.land(r, { sound: won ? 'place' : null }), won ? TD.fx.pop(r.querySelector('.pc-medal'), { scale: 1.25 }) : null]);
      }))).then(() => {
        awardsCard.style.overflow = '';
        if (gl) { gl.style.opacity = ''; TD.fx.pop(gl, { scale: 1.08 }); }
        return Promise.all(nums.map((td) => TD.fx.count(td, before[+td.dataset.i], G.tally[+td.dataset.i])));
      });
    }

    function tallyCard(title) {
      const tbody = h('tbody');
      const duo = G.players.length === 2;
      const order = G.players.slice().sort((a, b) => G.tally[b.index] - G.tally[a.index]);
      order.forEach((p) => tbody.appendChild(h('tr', null,
        h('td', null, who(p)),
        h('td', { class: 'pitch-badges' }, G.badges[p.index].map((id) => awardById(id)).filter(Boolean).map((a) => medal(a, true))),
        duo ? null : h('td', { style: 'color:' + p.color, 'data-i': p.index }, String(G.tally[p.index])))));
      return h('div', { class: 'card mt' }, h('h3', null, '📊 ' + (duo ? 'Medals so far' : title)), h('table', { class: 'pitch-tally' }, tbody),
        h('p', { class: 'muted small mt' }, duo ? 'With two players you always give each other three awards, so the points stay level. Look at which medals each of you has.'
          : 'One point for each vote. A medal means you had the most votes for that award.'));
    }

    function finish() {
      stopTimers();
      if (!G || G.round <= 1) { TD.store.del('pitch:game'); setup(); return; }
      TD.clear(root);
      const best = Math.max(...G.tally);
      const winners = G.players.filter((p) => G.tally[p.index] === best);
      const duo = G.players.length === 2;
      const msg = duo ? 'Two inventors' : winners.length > 1 ? 'A tie: ' + winners.map((p) => p.name).join(', ').replace(/, (?=[^,]*$)/, ' and ') : winners[0].name + ' wins';
      const played = G.round - 1;
      root.appendChild(h('div', { class: 'game-over' },
        h('h2', null, '💡 ' + msg),
        h('p', { class: 'muted' }, played + ' problem' + (played > 1 ? 's' : '') + ' solved. Keep your sketches.')));
      root.appendChild(tallyCard('Final points'));
      const players = G.players;
      const start = ((G.start || 0) + 1) % players.length;
      root.appendChild(h('div', { class: 'game-over mt' }, h('div', { class: 'row center' },
        h('button', { class: 'btn primary big', onclick: () => {
          G = { players, start, round: 1, first: start, tally: players.map(() => 0), badges: players.map(() => []), history: [] };
          save(); newRound();
        } }, 'Play again'),
        h('button', { class: 'btn ghost', onclick: () => { TD.store.del('pitch:game'); G = null; setup(); } }, 'Change players'))));
      TD.store.del('pitch:game');
      // Two players give each other three awards, so nobody wins: no tally. With three, the top row lights up first.
      if (duo) { TD.gameOver({ title: 'Two inventors, ' + played * 2 + ' inventions', sub: 'Which medal are you proudest of?', color: '#c9911a' }); return; }
      const rowsEl = Array.from(root.querySelectorAll('.pitch-tally tr')).slice(0, winners.length);
      if (TD.fx && rowsEl.length) { TD.fx.glowLine(rowsEl, winners.length === 1 ? winners[0].color : null, { sound: 'win-soft' }); if (winners.length === 1) TD.fx.burst(rowsEl[0], winners[0].color); }
      const here = rowsEl[0];
      const sub = 'Votes: ' + G.players.slice().sort((a, b) => G.tally[b.index] - G.tally[a.index]).map((p) => p.name + ' ' + G.tally[p.index]).join(' · ') + '. One point for each vote.';
      // The buttons wait for the end card, so a quick second tap on Finish cannot start a new game under it.
      const btns = Array.from(root.querySelectorAll('button'));
      if (fxOn()) btns.forEach((x) => { x.disabled = true; });
      pause(900).then(() => {
        btns.forEach((x) => { x.disabled = false; });
        if (here && !here.isConnected) return;
        TD.gameOver({ title: msg + '!', sub, color: winners[0].color, winner: winners.length === 1 ? winners[0] : winners, players });
        // The winner's row glow belongs to the end moment: clear it when the end card closes.
        const card = document.querySelector('.celebrate.td-over');
        if (card && window.MutationObserver) {
          const mo = new MutationObserver(() => { if (!card.isConnected) { mo.disconnect(); if (TD.fx) TD.fx.unglow(root); } });
          mo.observe(document.body, { childList: true });
        }
      });
    }

    setup();
    return () => { stopTimers(); tour.stop(); };
  },
});
