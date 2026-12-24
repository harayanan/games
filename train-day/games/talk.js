// games/talk.js — Table Talk: conversation question deck for the whole family.
TD.register({
  id: 'talk',
  title: 'Table Talk',
  icon: '💬',
  kind: 'table',
  coop: true,
  players: '2–3',
  time: 'any time',
  blurb: 'Question cards for chatting. Everyone answers, grown-ups too.',
  skills: ['words', 'teamwork'],
  coach: [
    'Ask one follow-up question: "Why?" or "What happened next?"',
    'Listen to the whole answer before you start yours.',
    'Can you give an example from your own life?',
    'Grown-ups: give a real answer, not a quick one.',
    'Guessing: what do you know about this person that helps you guess?',
  ],
  debrief: [
    'Which answer surprised you most today?',
    'What did you learn about someone at this table?',
    'Which question would you like to ask again another day?',
    'Who guessed other people’s answers best? How did they know?',
    'Make up a new question card for next time. What is it?',
  ],
  rules: `
    <h3>Goal</h3>
    <p class="goal">Have a good chat. Find out new things about each other.</p>
    <h3>What you need</h3>
    <p>Just the people at your table. Type everyone’s names, then tap <b>Draw a question</b>.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Read the card out loud.</li>
      <li>The person named on the card answers first.</li>
      <li>Then everyone else answers too, grown-ups as well.</li>
      <li>Ask “Why?” if you want to hear more.</li>
      <li>Tap <b>Next question</b>. Someone new answers first.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Nobody wins. No answer is wrong. You can always say “pass”.</p>
    <h3>Example</h3>
    <div class="rd-talk">
      <svg viewBox="0 0 320 170" role="img" aria-label="A question card and the order of answers">
        <defs><filter id="rdtk-sh" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-opacity=".2"/></filter></defs>
        <rect x="18" y="20" width="170" height="130" rx="14" fill="#f9d7c9" transform="rotate(-4 100 85)"/>
        <g filter="url(#rdtk-sh)"><rect x="14" y="14" width="170" height="130" rx="14" fill="#fff" stroke="#23303a" stroke-width="2.5"/>
        <path d="M14 28 a14 14 0 0 1 14 -14 h142 a14 14 0 0 1 14 14 v12 h-170 z" fill="#e4572e"/></g>
        <text x="99" y="35" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">🤪 SILLY</text>
        <text x="99" y="72" text-anchor="middle" font-size="12.5" font-weight="800" fill="#23303a">What would be the worst</text>
        <text x="99" y="89" text-anchor="middle" font-size="12.5" font-weight="800" fill="#23303a">flavour of ice cream?</text>
        <circle cx="52" cy="120" r="6" fill="#e4572e"/><text x="64" y="124" font-size="11.5" font-weight="700" fill="#23303a">Shakti answers first</text>
        <g font-size="12" font-weight="800">
          <circle cx="250" cy="38" r="17" fill="#e4572e"/><text x="250" y="42" text-anchor="middle" fill="#fff">1</text>
          <circle cx="285" cy="118" r="17" fill="#2a9d8f"/><text x="285" y="122" text-anchor="middle" fill="#fff">2</text>
          <circle cx="215" cy="118" r="17" fill="#7b5ea7"/><text x="215" y="122" text-anchor="middle" fill="#fff">3</text>
          <text x="250" y="68" text-anchor="middle" font-size="10" fill="#66707a">Shakti</text>
          <text x="285" y="150" text-anchor="middle" font-size="10" fill="#66707a">Appa</text>
          <text x="215" y="150" text-anchor="middle" font-size="10" fill="#66707a">Amma</text>
        </g>
        <path d="M265 52 Q283 75 285 96" fill="none" stroke="#66707a" stroke-width="2" marker-end="url(#rdtk-ar)"/>
        <path d="M266 122 H236" fill="none" stroke="#66707a" stroke-width="2" marker-end="url(#rdtk-ar)"/>
        <defs><marker id="rdtk-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#66707a"/></marker></defs>
      </svg>
      <p class="small">Shakti answers first: “Broccoli and jam.” Then Appa, then Amma. On the next card, Appa goes first.</p>
    </div>
    <hr>
    <h3>Guess first</h3>
    <p>Turn on <b>🔮 Guess first</b> for a harder game. Before someone answers, the others guess out loud. Who was closest? Why did you guess that?</p>
    <p>Tap the name of the closest guesser under the card. At the end you see the best guessers.</p>
    <h3>More buttons</h3>
    <ul>
      <li><b>Dig deeper</b> gives a follow-up question for a good answer.</li>
      <li>The <b>categories</b> at the top pick a kind of question. <b>Mix</b> uses all of them.</li>
      <li>Tap the heart to keep a question. Find it under <b>Favourites</b>.</li>
      <li><b>Ask a parent</b> cards are for the grown-ups to answer. The youngest asks. Tap the name on the card to change who asks.</li>
      <li><b>↻ Turn card</b> turns the card round for the person across the table.</li>
      <li>Tap <b>Back</b> to see the card before.</li>
      <li>Done? Tap <b>We’re done talking</b>.</li>
    </ul>
    <h3>Make it yours</h3>
    <ul>
      <li>Each person makes up one new question and asks it.</li>
      <li>Play “two truths and a fib”. Say three things, one made up. Find the fib.</li>
    </ul>`,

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
    })('talk');
    const { h } = TD;
    if (!document.getElementById('css-talk')) {
      document.head.appendChild(h('style', { id: 'css-talk' }, `
.game-talk { overflow-x: clip; }
.game-talk .talk-cats { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.game-talk .talk-cat { --cc: var(--rail); border: 2px solid color-mix(in srgb, var(--cc) 35%, white); background: var(--paper); border-radius: 999px; padding: 8px 14px; min-height: 44px; font-weight: 800; font-size: .95rem; }
.game-talk .talk-cat.on { background: var(--cc); border-color: var(--cc); color: #fff; box-shadow: 0 3px 0 color-mix(in srgb, var(--cc) 70%, black); }
.game-talk .talk-first { display: flex; align-items: center; gap: 10px; justify-content: center; font-weight: 800; margin-bottom: 14px; font-size: 1.1rem; }
.game-talk .talk-first .dot { width: 20px; height: 20px; box-shadow: 0 0 0 3px #fff, 0 0 0 5px var(--line); }
.game-talk .talk-deck { position: relative; perspective: 1200px; margin: 6px 6px 0 0; }
.game-talk .talk-deck::before, .game-talk .talk-deck::after { content: ''; position: absolute; inset: 0; border-radius: 24px; border: 3px solid var(--ink);
  background: repeating-linear-gradient(135deg, var(--cc) 0 14px, color-mix(in srgb, var(--cc) 82%, white) 14px 28px); }
.game-talk .talk-deck::before { transform: rotate(2.5deg) translate(6px, 6px); opacity: .55; }
.game-talk .talk-deck::after { transform: rotate(-1.5deg) translate(3px, 3px); opacity: .8; }
.game-talk .tk-qcard { --cc: var(--rail); position: relative; z-index: 1; background: #fff; border: 3px solid var(--ink); border-radius: 24px; box-shadow: 0 6px 0 var(--ink);
  min-height: 300px; display: flex; flex-direction: column; overflow: hidden; transform-origin: 50% 50%; }
.game-talk .talk-band { background: linear-gradient(180deg, color-mix(in srgb, var(--cc) 88%, white), var(--cc)); color: #fff; padding: 12px 70px 12px 14px; display: flex; align-items: center; gap: 12px; }
.game-talk .talk-band .tag { font-weight: 800; letter-spacing: .08em; text-transform: uppercase; font-size: .78rem; opacity: .92; }
.game-talk .tk-btxt { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; min-width: 0; }
.game-talk .tk-who { --pc: #888; display: inline-flex; align-items: center; gap: 8px; border: 2px solid #fff; border-radius: 999px; padding: 4px 14px 4px 6px; min-height: 40px;
  background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; font-weight: 800; font-size: 1.15rem; line-height: 1.15; text-align: left; box-shadow: 0 2px 0 rgba(0,0,0,.18); }
.game-talk .tk-who .dot { width: 22px; height: 22px; border-radius: 50%; background: var(--pc); box-shadow: 0 0 0 2px #fff; flex: none; }
.game-talk button.tk-who { cursor: pointer; }
.game-talk .tk-top { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; margin-bottom: 8px; }
.game-talk .tk-top .btn { min-height: 44px; padding: 6px 14px; font-size: .95rem; }
.game-talk .talk-deck { transition: transform .45s cubic-bezier(.3,.8,.3,1); }
.game-talk .talk-deck.tk-turned { transform: rotate(180deg); }
.game-talk .tk-best { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin-top: 18px; font-weight: 800; }
.game-talk .tk-best .btn { --pc: #888; min-height: 44px; padding: 6px 14px; border: 3px solid var(--pc); background: #fff; color: var(--ink); box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 40%, white); }
.game-talk .tk-best .btn.on { background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 60%, black); }
.game-talk .tk-short { display: none; }
@media (max-width: 420px) { .game-talk .tk-long { display: none; } .game-talk .tk-short { display: inline; } }
@media (prefers-reduced-motion: reduce) { .game-talk .talk-deck { transition: none; } }
.game-talk .talk-emoji { width: 52px; height: 52px; border-radius: 50%; background: rgba(255,255,255,.95); display: flex; align-items: center; justify-content: center; font-size: 1.8rem; box-shadow: inset 0 -3px 0 rgba(0,0,0,.08), 0 2px 4px rgba(0,0,0,.15); flex: none; }
.game-talk .talk-body { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 22px 22px 26px; gap: 12px;
  background: radial-gradient(circle at 85% 110%, color-mix(in srgb, var(--cc) 12%, white) 0 30%, transparent 31%), radial-gradient(circle at 8% 100%, color-mix(in srgb, var(--cc) 8%, white) 0 18%, transparent 19%); }
.game-talk .talk-q { font-size: 1.75rem; font-weight: 800; line-height: 1.3; }
.game-talk .talk-body .sub { font-size: 1rem; font-weight: 600; color: var(--muted); }
.game-talk .talk-heart { position: absolute; top: 12px; right: 12px; z-index: 2; width: 52px; height: 52px; border-radius: 50%; border: 2px solid rgba(255,255,255,.7); background: rgba(255,255,255,.95); font-size: 1.6rem; display: flex; align-items: center; justify-content: center; transition: transform .15s; }
.game-talk .talk-heart.on { background: #ffe3ea; border-color: #e88aa0; }
.game-talk .talk-heart.pop { transform: scale(1.25); }
.game-talk .talk-actions { display: flex; gap: 10px; margin-top: 22px; }
.game-talk .talk-actions .btn { flex: 1; }
.game-talk .talk-dig { background: color-mix(in srgb, var(--cc) 12%, white); border: 2px dashed color-mix(in srgb, var(--cc) 45%, white); border-radius: 14px; padding: 8px 14px; font-weight: 800; font-size: 1.1rem; }
.game-talk .talk-fav { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-top: 1px solid var(--line); }
.game-talk .talk-fav span { flex: 1; }
.game-talk .talk-fav .btn { min-height: 44px; padding: 6px 12px; }
.game-talk .talk-anim { animation: talk-deal .42s cubic-bezier(.2,.8,.3,1); }
@keyframes talk-deal { 0% { transform: translate(40px, -18px) rotateY(-70deg) rotate(6deg); opacity: .2; } 100% { transform: none; opacity: 1; } }
.rd-talk svg { width: 100%; max-width: 420px; height: auto; display: block; margin: 8px auto; }
@media (min-width: 700px) { .game-talk .tk-qcard { min-height: min(38vh, 420px); } .game-talk .talk-q { font-size: 2.1rem; max-width: 30ch; } .game-talk .talk-body { padding: 28px 34px 32px; gap: 16px; } .game-talk .talk-body .sub { font-size: 1.08rem; } }
@media (min-width: 700px) and (max-height: 860px) { .game-talk .tk-qcard { min-height: 300px; } }
@media (max-width: 520px) { .game-talk .talk-cats { flex-wrap: nowrap; overflow-x: auto; margin: 0 -16px 12px; padding: 2px 16px 6px; -webkit-overflow-scrolling: touch; } .game-talk .talk-cat { flex: none; } .game-talk .talk-q { font-size: 1.35rem; } .game-talk .tk-qcard { min-height: 250px; } .game-talk .talk-emoji { width: 44px; height: 44px; font-size: 1.5rem; } }
`));
    }

    const CATS = {
      imagine: { color: '#7b5ea7', label: 'Imagine', icon: '🌈', qs: [
        'If you could add one new room to our home, what would it be for?',
        'If animals could talk, which animal would have the most interesting stories?',
        'If you could shrink to the size of an ant for a day, where would you go?',
        'If this train could go anywhere in the world, where should it go next?',
        'If you could invent a new holiday, what would people do on that day?',
        'If you had a robot helper, what is the first job you would give it?',
        'If you could live inside any book, which one would you pick?',
        'If you could have any animal as a pet, with no rules, what would you choose?',
        'If you opened a shop, what would you sell?',
        'If you could make one rule for the whole world, what would it be?',
        'If you could be invisible for one hour, what would you do?',
        'If you could talk to one plant or tree, what would you ask it?',
        'If clouds were made of something you could eat, what would they be?',
        'If you could design your own school day, what would the timetable look like?',
        'If you could visit any time in the past for one day, when would you go?',
        'If you could have one superpower that only works on Tuesdays, what would it be?',
        'If you built a treehouse, what would be inside it?',
        'If you could swap lives with someone in this family for a day, who would it be?',
        'If you could make up a new sport, how would you play it?',
        'If our family had a flag, what would be on it?',
        'If you could build a train with any kind of carriage, what would the carriages be?',
        'If you could talk to animals for one day, which animal would you visit first?',
        'If you could make one thing in the world twice as big, what would it be?',
        'If you lived on a boat, where would you sail it?',
        'If you could have a conversation with your future self, what would you ask?',
        'If you could make up a new colour, what would it look like and what would you call it?',
        'If you could be any age for one week, what age would you pick?',
        'If you could ask a mountain a question, what would it be?',
        'If you designed a new animal, what would it look like and where would it live?',
        'If you could spend a day inside a painting, which one would you choose?',
        'If you could make your bedroom anywhere in the world, where would it be?',
        'If you ran a café, what would be on the menu?',
        'If you could learn any skill overnight, what would it be?',
        'If you could swap places with a bird for an hour, what would you look at?',
        'If you could make it snow anywhere for one day, where would you choose?',
      ] },
      remember: { color: '#2a9d8f', label: 'Remember', icon: '📸', qs: [
        'What is the best thing that happened this week?',
        'What is a smell that reminds you of somewhere special?',
        'What is the funniest thing you remember from a trip?',
        'What is a meal you remember really enjoying?',
        'What is something you learned this year that surprised you?',
        'What is a game you loved playing when you were little?',
        'When did you feel really proud of yourself?',
        'What is a time you laughed so much it hurt?',
        'What is the best present you ever gave someone?',
        'What is a place you visited that you would like to go back to?',
        'What is a song that you remember from a long car or train ride?',
        'Who was the first friend you can remember?',
        'What is something kind someone did for you that you still remember?',
        'What is the bravest thing you have done?',
        'What is your favourite photo of our family, and why?',
        'What was the best part of your last birthday?',
        'What is a time something went wrong but turned out fine?',
        'What is a time you tried something new and liked it?',
        'What is the best thing you have eaten on this trip so far?',
        'What is something that made you laugh today?',
        'What is a time you helped someone and it felt good?',
        'What is the most beautiful place you have ever seen?',
        'What is a time you changed your mind about something?',
        'What is a book or story you remember from when you were little?',
        'What is a time you were surprised in a good way?',
        'What is a day you would like to live again?',
        'What is something you made that you were proud of?',
        'What is the best rainy day you can remember?',
        'What is a time you got lost or nearly lost? What happened?',
        'What is a new word you learned recently?',
        'What is a smell or sound from home that you miss right now?',
        'What is a time someone made you feel really welcome?',
      ] },
      family: { color: '#1f4e5f', label: 'Family', icon: '🏡', qs: [
        'What is one thing our family is really good at?',
        'What is your favourite thing to do together on a weekend?',
        'If our family were a team, what would our team name be?',
        'What is a family tradition you would never want to stop?',
        'What is a new tradition we could start?',
        'What is your favourite meal that someone in this family makes?',
        'What is something you would like to learn from someone in this family?',
        'What makes our home feel like home?',
        'Which family member would be best on a desert island, and why?',
        'What is a family story you like to hear again and again?',
        'If we had a family holiday with no plan, what would you want to do first?',
        'What is a word or phrase our family says a lot?',
        'What is one thing you want to say thank you for today?',
        'What job would each person in this family be good at?',
        'What would a perfect day at home look like?',
        'Which animal is each person in this family most like?',
        'What is one thing that always makes someone here smile?',
        'What should our family try together this year?',
        'What is something our family does that other families might not?',
        'What is a recipe our family should keep forever?',
        'Who in our family is the best at making people laugh? How do they do it?',
        'If our family started a band, who would play what?',
        'What is one thing each person here does that makes life easier for everyone?',
        'What is a family rule you think is fair? Which one would you change?',
        'What would our family motto be?',
        'Which grandparent story would you like to hear more about?',
        'What is a place our family should visit together one day?',
        'What is something you have learned from a grandparent?',
        'If we made a family museum, what three things would go in it?',
        'What is your favourite thing about our home in the morning?',
        'What is a game our family plays best together?',
        'What is one thing we could do to make our evenings even better?',
      ] },
      big: { color: '#c9911a', label: 'Big questions', icon: '🤔', qs: [
        'What makes someone a good friend?',
        'Is it ever OK to break a rule? When?',
        'What is the difference between being brave and not being scared?',
        'Would you rather be really clever or really kind? Why?',
        'What do you think makes people happy?',
        'If you could ask the whole world one question, what would it be?',
        'Is it better to be first or to be fair?',
        'What is something that is hard to do but worth it?',
        'How do you know when you have done your best?',
        'What would you change about how grown-ups do things?',
        'Do you think animals have feelings like ours? Why?',
        'What is something you believe that other people might not?',
        'Is it more fun to win or to play a close game?',
        'What is one thing everyone should learn to do?',
        'What does it mean to be a good team-mate?',
        'Why do you think people like stories so much?',
        'If you could fix one problem in your town, what would it be?',
        'What is the difference between a want and a need?',
        'What is the difference between a fact and an opinion? Give an example of each.',
        'Is it better to have a few close friends or lots of friends?',
        'What makes a place feel like home?',
        'Why do you think people in different countries speak different languages?',
        'What is something that is fair but does not feel fair?',
        'Is it ever kind to tell someone something they do not want to hear?',
        'What do you think people will find normal in 100 years that we find strange now?',
        'What makes a good leader?',
        'Is it more important to be honest or to be polite?',
        'Why do you think people travel to new places?',
        'What is something small that can make a big difference?',
        'If everyone in the world did one thing every day, what should it be?',
        'How do you know if you really understand something?',
        'Why do you think people make art and music?',
        'What do you think it means to be wise?',
      ] },
      wyr: { color: '#3a7bd5', label: 'Would you rather', icon: '⚖️', qs: [
        'Would you rather live by the sea or in the mountains?',
        'Would you rather be able to fly or breathe under water?',
        'Would you rather have a pet dragon or a pet unicorn?',
        'Would you rather always be a little too hot or a little too cold?',
        'Would you rather read minds or see the future?',
        'Would you rather eat only sweet food or only salty food for a week?',
        'Would you rather travel by train or by hot-air balloon?',
        'Would you rather speak every language or play every instrument?',
        'Would you rather live in a castle or a treehouse?',
        'Would you rather have a day with no homework or a day with no chores?',
        'Would you rather be the youngest or the oldest in a family?',
        'Would you rather explore space or the deep ocean?',
        'Would you rather have a talking cat or a dog that can do maths?',
        'Would you rather be famous for a song or for an invention?',
        'Would you rather have breakfast for dinner or dinner for breakfast?',
        'Would you rather go back in time or forward in time?',
        'Would you rather have a giant library or a giant garden?',
        'Would you rather be a chef or a pilot for a day?',
        'Would you rather visit a desert or a rainforest?',
        'Would you rather ride a camel or ride an elephant?',
        'Would you rather have a house in a city or on a farm?',
        'Would you rather know every animal language or every human language?',
        'Would you rather have a long holiday with no plan or a short one with lots of plans?',
        'Would you rather be really good at drawing or really good at singing?',
        'Would you rather sleep under the stars or in a treehouse?',
        'Would you rather live where it is always summer or where there are four seasons?',
        'Would you rather invent a game or write a book?',
        'Would you rather have a robot that cooks or a robot that tidies?',
        'Would you rather explore an old castle or a deep cave?',
        'Would you rather be able to stop time or rewind it?',
        'Would you rather eat the same breakfast every day or a surprise breakfast every day?',
        'Would you rather have a slow train with a great view or a fast train with no windows?',
        'Would you rather meet a dinosaur or an alien?',
      ] },
      silly: { color: '#e4572e', label: 'Silly', icon: '🤪', qs: [
        'What would a dog say about our family if it could talk?',
        'What is the silliest name you can think of for a pet fish?',
        'If your shoes could talk, what would they complain about?',
        'What would happen if everyone had to hop instead of walk for a day?',
        'If vegetables had a party, which one would be the life of the party?',
        'What sound would a giraffe make if it could sing?',
        'If you had a tail, what would you use it for?',
        'What would be the worst flavour of ice cream?',
        'If the moon had a shop, what would it sell?',
        'What would you name a very small elephant?',
        'If your teddy bear had a job, what would it be?',
        'What would a snail do on holiday?',
        'If spoons could dance, what dance would they do?',
        'What is the funniest way to say good morning?',
        'If you were a sandwich, what would be inside you?',
        'What would happen if it rained jelly for a day?',
        'If you could only talk in rhymes for a day, how would breakfast go?',
        'Which animal would be the worst at hide and seek?',
        'If a camel could talk, what would it complain about?',
        'What would a cloud say if it could talk to the train?',
        'If socks had feelings, how would they feel about being lost?',
        'What would be the silliest job for a robot?',
        'If you could only move like an animal for a day, which animal would you pick?',
        'What would happen if cats ran the school?',
        'If chairs could walk, where would they go at night?',
        'What would a penguin pack for a holiday in the desert?',
        'If you had a pet cloud, how would you look after it?',
        'What would the world be like if everyone had to sing instead of talk?',
        'If your toothbrush went on strike, what would its demands be?',
        'What is the funniest sound a train could make?',
        'If a goat climbed a tree, what would it say to the people below?',
        'What would a dragon order at a café?',
        'If you were a tea pot, what would you think about all day?',
      ] },
      trip: { color: '#b8322a', label: 'On this trip', icon: '🐪', qs: [
        'What is the most interesting thing you have seen out of the window today?',
        'What is one thing in Morocco that is different from home? What is the same?',
        'What Moroccan food would you like to try next?',
        'If you could take one thing home from Morocco, what would it be?',
        'What is a word you have learned on this trip? What does it mean?',
        'If you lived in one of the towns we are passing, what would your day be like?',
        'What do you think this train does after it reaches the last station?',
        'What would you put in a postcard from this train ride?',
        'Which place on this trip would you like to come back to?',
        'What is the best thing about travelling by train?',
        'What is the hardest thing about a long journey? How do you make it easier?',
        'If you were the train driver, what would you see that we cannot?',
        'What do you think it was like to cross the desert by camel long ago?',
        'What is a sound you have heard in Morocco that you do not hear at home?',
        'If you could ask someone who lives here one question, what would it be?',
        'What colours do you think of when you think of Morocco?',
        'If you made a map of this trip, what would you draw on it?',
        'What would a guidebook for children about this trip say?',
        'What is something you were nervous about before this trip? How is it going?',
        'If our train could stop anywhere for an hour, where would you choose?',
        'What is a smell you will remember from the markets?',
        'What job on this train would you like to do for a day?',
        'What would you tell a friend at home about Morocco in three sentences?',
        'What are three things you can see right now that you could not see at home?',
        'Where do you think the people on this train are going? Make up a story for one of them.',
        'If you were a camel, what would you think of tourists?',
        'What is something you have noticed about how people greet each other here?',
        'What would you like to remember about today when you are grown up?',
        'If you could learn one thing from Moroccan children, what would it be?',
        'What is your favourite moment of the trip so far?',
        'What would make tomorrow a great day?',
      ] },
      parent: { color: '#b5487a', label: 'Ask a parent', icon: '🙋', parent: true, qs: [
        'What were you like at nine?',
        'What was your favourite game when you were a child?',
        'What did you want to be when you grew up?',
        'What was your best subject at school?',
        'What was your favourite toy or book as a kid?',
        'What is the naughtiest (but harmless) thing you did as a child?',
        'Who was your best friend at school, and what did you do together?',
        'What food did you hate as a child but like now?',
        'What was your first job?',
        'What was a typical weekend like when you were little?',
        'What is something you were scared of as a kid that seems funny now?',
        'What was your favourite trip as a child?',
        'What is a skill you learned as a kid that you still use?',
        'What did you do in the school holidays?',
        'What songs or shows did you love when you were my age?',
        'What is the best advice your parents gave you?',
        'What do you remember about the day I was born?',
        'What is something you still want to learn?',
        'What was the first long journey you remember?',
        'What is a mistake you made that taught you something?',
        'What is your favourite memory of your own grandparents?',
        'What is something you were proud of when you were at school?',
        'What did your home look like when you were a child?',
        'What is a place you went to before I was born that you would like to show me?',
        'What is something you were good at as a child that you have forgotten how to do?',
        'What is the best trip you ever took with friends?',
        'What did you and your friends do after school?',
        'What is a book that changed how you think?',
        'What is a job you would like to try for one day?',
        'What were you most excited about at my age?',
        'What is a family recipe you learned to cook, and who taught you?',
        'What is something you hope I will always remember about this trip?',
      ] },
    };
    const ALL = [];
    for (const [k, c] of Object.entries(CATS)) c.qs.forEach((q) => ALL.push({ cat: k, q }));

    const decks = {};
    const deckFor = (cat) => {
      if (!decks[cat]) decks[cat] = TD.deck('talk:' + cat, cat === 'all' ? ALL : ALL.filter((x) => x.cat === cat));
      return decks[cat];
    };
    let favs = TD.store.get('talk:favs', []);
    const saveFavs = () => TD.store.set('talk:favs', favs);
    const isFav = (q) => favs.indexOf(q) >= 0;

    let guess = TD.store.get('talk:guess', false);
    const FOLLOW = [
      'Why?', 'Can you give an example?', 'Would you have said the same a year ago?',
      'What would make you change your mind?', 'Has that ever really happened to you? Tell the story.',
      'What is the opposite answer? Can someone argue for it?', 'Which answer at the table surprised you most?',
      'Pick one detail and say more about it.', 'Who at this table agrees with you, and who does not?',
      'What would a grandparent say to this question?', 'What would you ask next, if you were the interviewer?',
    ];
    const guessSeg = (onChange) => {
      const s = h('div', { class: 'seg' });
      const draw = () => {
        TD.clear(s);
        [[false, '💬 Just talk'], [true, '🔮 Guess first']].forEach(([v, l]) => s.appendChild(h('button', {
          class: 'seg-btn' + (guess === v ? ' on' : ''),
          onclick: () => { guess = v; TD.store.set('talk:guess', v); draw(); if (onChange) onChange(); },
        }, l)));
      };
      draw();
      return s;
    };
    // Round 6: the current card, who answers first, the best guessers and this session's hearts are saved in
    // 'talk:state', so leaving and coming back reopens the same card ("Continue" on the setup screen).
    const STATE = 'talk:state';
    const loadState = () => {
      const s = TD.store.get(STATE, null);
      return s && Array.isArray(s.players) && s.players.length >= 2 && s.card && s.card.q ? s : null;
    };
    const setup = () => {
      TD.clear(root);
      const saved = loadState();
      if (saved) {
        root.appendChild(h('div', { class: 'card stack mb' },
          h('h3', null, 'Carry on talking?'),
          h('p', { class: 'small' }, saved.players.map((p) => p.name).join(', ') + ' · ' + saved.seen + ' question' + (saved.seen === 1 ? '' : 's') + ' so far'),
          h('div', { class: 'row' }, h('button', { class: 'btn primary big', onclick: () => play(saved.players, saved) }, 'Continue'))));
      }
      const extra = h('div', { class: 'stack' }, h('h3', null, 'How to play'), guessSeg(),
        h('p', { class: 'muted small' }, 'Guess first: before someone answers, the others guess what they will say.'),
        h('p', { class: 'muted small' }, 'Ask a parent cards: the youngest asks. You can change who asks on the card.'));
      TD.playerSetup(root, { id: 'talk', min: 2, max: 3, extra, startLabel: 'Draw a question' }, (ps) => { TD.store.del(STATE); play(ps); });
      root.appendChild(tour.button());
    };

    // Round 5 motion (td-fx): the card that was read slides off to the left, the next one deals in from the deck,
    // and Back brings the old card back from the left. With reduced motion the card just changes.
    const fxOn = () => !!(TD.fx && !TD.fx.still() && window.gsap);
    const sfx = (n) => { if (TD.sound) TD.sound(n); };
    function play(players, resume) {
      TD.clear(root);
      window.scrollTo(0, 0);
      let cat = TD.store.get('talk:cat', 'all');
      if (cat !== 'all' && cat !== 'favs' && !CATS[cat]) cat = 'all';
      let first = TD.store.get('talk:first', 0) % players.length;
      let card = null;
      const history = [];
      let favPos = 0;
      let seen = 0;
      // Guess first: one "closest guess" per card, counted per name. Hearts tapped in this session, for the end card.
      let best = {};
      let savedNow = [];
      // Ask-a-parent cards: the youngest asks. Stored by name; first choice is a player called Shakti, else seat 1.
      const askerOf = () => {
        const nm = TD.store.get('talk:asker', null);
        return players.find((p) => p.name === nm) || players.find((p) => p.name === 'Shakti') || players[0];
      };
      if (resume) {
        cat = resume.cat && (resume.cat === 'all' || resume.cat === 'favs' || CATS[resume.cat]) ? resume.cat : cat;
        first = (resume.first || 0) % players.length;
        seen = resume.seen || 0;
        best = resume.best || {};
        savedNow = resume.saved || [];
      }
      const saveState = () => {
        if (!card) return;
        const cur = history[history.length - 1];
        TD.store.set(STATE, { players, cat, first, card, seen, best, saved: savedNow, closest: (cur && cur.closest) || null });
      };

      const catsEl = h('div', { class: 'talk-cats' });
      const qEl = h('div', { class: 'talk-q' });
      const tagEl = h('span', { class: 'tag' });
      const emojiEl = h('span', { class: 'talk-emoji' });
      // Who answers first (or who asks) sits in the card's band, in that person's colour.
      let whoEl = h('span', { class: 'tk-who' });
      const subEl = h('div', { class: 'sub' });
      const digEl = h('div', { class: 'talk-dig hidden' });
      let digPool = [];
      const heart = h('button', { class: 'talk-heart', 'aria-label': 'Save to favourites', onclick: () => toggleFav() });
      const bandTxt = h('div', { class: 'tk-btxt' }, whoEl, tagEl);
      const promptEl = h('div', { class: 'tk-qcard' }, heart, h('div', { class: 'talk-band' }, emojiEl, bandTxt), h('div', { class: 'talk-body' }, qEl, subEl, digEl));
      const deckEl = h('div', { class: 'talk-deck', 'data-turn-card': '' }, promptEl); // turned only for reading: not face to face
      const bestEl = h('div', { class: 'tk-best hidden' });
      const backBtn = h('button', { class: 'btn ghost big', onclick: () => back() }, '‹ Back');
      const nextBtn = h('button', { class: 'btn primary big', onclick: () => next() }, h('span', { class: 'tk-long' }, 'Next question'), h('span', { class: 'tk-short' }, 'Next'));
      const turnBtn = h('button', { class: 'btn ghost tk-turn', 'aria-label': 'Turn the card round for the person across the table', onclick: () => {
        deckEl.classList.toggle('tk-turned'); sfx('tap');
      } }, '↻ Turn card');
      const favList = h('div');
      const favCard = h('details', { class: 'card mt' }, h('summary', null, '❤️ Favourites'), favList);

      const drawCats = () => {
        TD.clear(catsEl);
        const opts = [['all', '🎲 Mix']].concat(Object.entries(CATS).map(([k, c]) => [k, c.icon + ' ' + c.label]), [['favs', '❤️ Favourites']]);
        opts.forEach(([k, label]) => catsEl.appendChild(h('button', {
          class: 'talk-cat' + (k === cat ? ' on' : ''),
          style: '--cc:' + (CATS[k] ? CATS[k].color : k === 'favs' ? '#b5487a' : '#1f4e5f'),
          onclick: () => { cat = k; TD.store.set('talk:cat', k); drawCats(); next(true); },
        }, label)));
      };

      // The people who guess on this card: everyone but the answerer, or the asker on an Ask-a-parent card.
      const guessers = (c) => (CATS[c.cat].parent ? [askerOf()] : players.filter((_, i) => i !== first));
      function drawBest() {
        TD.clear(bestEl);
        const cur = history[history.length - 1];
        if (!guess || !card || !cur) { bestEl.classList.add('hidden'); return; }
        bestEl.classList.remove('hidden');
        const gs = guessers(card);
        bestEl.appendChild(h('span', null, gs.length > 1 ? 'Closest guess:' : 'Good guess?'));
        gs.forEach((p) => bestEl.appendChild(h('button', {
          class: 'btn' + (cur.closest === p.name ? ' on' : ''), style: '--pc:' + p.color,
          'aria-pressed': cur.closest === p.name ? 'true' : 'false',
          onclick: (e) => {
            const btn = e.currentTarget;
            if (cur.closest) best[cur.closest] = Math.max(0, (best[cur.closest] || 0) - 1);
            if (cur.closest === p.name) cur.closest = null;
            else { cur.closest = p.name; best[p.name] = (best[p.name] || 0) + 1; }
            saveState(); drawBest();
            const nb = bestEl.querySelector('.btn.on');
            if (nb && TD.fx) TD.fx.pop(nb, { scale: 1.15, sound: 'pop' }); else if (!nb) sfx('tap');
            void btn;
          },
        }, (cur.closest === p.name ? '💗 ' : '') + p.name + (best[p.name] ? ' · ' + best[p.name] : ''))));
      }

      function show(c, animate) {
        card = c;
        deckEl.classList.remove('tk-turned');
        if (!c) {
          tagEl.textContent = 'Favourites'; emojiEl.textContent = '❤️';
          deckEl.style.setProperty('--cc', '#b5487a'); promptEl.style.setProperty('--cc', '#b5487a');
          qEl.textContent = 'No favourites yet.';
          subEl.textContent = 'Tap the heart on a question you like to keep it here.';
          heart.classList.add('hidden');
          whoEl.classList.add('hidden');
          drawBest();
          return;
        }
        const meta = CATS[c.cat];
        heart.classList.remove('hidden');
        whoEl.classList.remove('hidden');
        tagEl.textContent = meta.label;
        emojiEl.textContent = meta.icon;
        deckEl.style.setProperty('--cc', meta.color); promptEl.style.setProperty('--cc', meta.color);
        qEl.textContent = c.q;
        const p = players[first];
        const asker = askerOf();
        if (guess) subEl.textContent = meta.parent
          ? asker.name + ': before each grown-up answers, guess what they will say.'
          : 'Before ' + p.name + ' answers, everyone else guesses what ' + p.name + ' will say. Then ' + p.name + ' answers. Who was closest?';
        else subEl.textContent = meta.parent ? 'Grown-ups answer this one. Each of them, in turn.' : 'Then everyone else answers too.';
        digEl.classList.add('hidden'); digPool = [];
        // The name in the band: a plain label, or on Ask-a-parent cards a button that changes who asks.
        const who = meta.parent
          ? h('button', { class: 'tk-who', style: '--pc:' + asker.color, 'aria-label': asker.name + ' asks the grown-ups. Tap to change who asks.', onclick: () => {
            const k = players.indexOf(askerOf());
            TD.store.set('talk:asker', players[(k + 1) % players.length].name);
            sfx('tap'); show(card, false); saveState();
          } }, h('span', { class: 'dot' }), '🗣️ ' + asker.name + ' asks')
          : h('span', { class: 'tk-who', style: '--pc:' + p.color }, h('span', { class: 'dot' }), p.name + ' answers first');
        whoEl.replaceWith(who);
        whoEl = who;
        paintHeart();
        if (animate === 'back') {
          promptEl.classList.remove('talk-anim');
          if (fxOn()) gsap.fromTo(promptEl, { x: -Math.min(360, promptEl.offsetWidth * 0.6), rotation: -5, opacity: 0.2 },
            { x: 0, rotation: 0, opacity: 1, duration: 0.36, ease: 'power2.out', clearProps: 'transform,opacity' });
        } else if (animate) { promptEl.classList.remove('talk-anim'); void promptEl.offsetWidth; promptEl.classList.add('talk-anim'); }
        backBtn.disabled = history.length < 2;
        drawBest();
        saveState();
      }
      // A copy of the card on screen slides off to the left and fades: it has been read.
      function discard() {
        if (!fxOn() || !card || !promptEl.isConnected) return;
        const r = promptEl.getBoundingClientRect();
        const ghost = promptEl.cloneNode(true);
        ghost.classList.remove('talk-anim');
        ghost.setAttribute('aria-hidden', 'true');
        const d = deckEl.getBoundingClientRect();
        Object.assign(ghost.style, { position: 'absolute', left: (r.left - d.left) + 'px', top: (r.top - d.top) + 'px', width: r.width + 'px', height: r.height + 'px',
          margin: '0', zIndex: '5', pointerEvents: 'none', animation: 'none' });
        deckEl.appendChild(ghost);
        sfx('page');
        gsap.to(ghost, { x: -Math.min(420, r.width * 0.75), y: 24, rotation: -9, opacity: 0, duration: 0.34, ease: 'power2.in', onComplete: () => ghost.remove() });
      }

      function next(catChanged) {
        let c;
        if (cat === 'favs') {
          const list = ALL.filter((x) => isFav(x.q));
          if (!list.length) { show(null); return; }
          if (catChanged) favPos = 0;
          c = list[favPos % list.length]; favPos++;
        } else {
          c = deckFor(cat).next();
          // The first card of a session names someone who answers, so the guide's first line is true.
          if (!history.length && cat === 'all') for (let k = 0; k < 12 && CATS[c.cat].parent; k++) c = deckFor(cat).next();
        }
        if (card && !catChanged) { first = (first + 1) % players.length; TD.store.set('talk:first', first); }
        history.push({ c, first });
        seen++;
        if (history.length > 50) history.shift();
        discard();
        show(c, true);
      }

      function back() {
        if (history.length < 2) return;
        history.pop();
        const prev = history[history.length - 1];
        first = prev.first;
        sfx('page');
        show(prev.c, 'back');
      }

      function paintHeart() {
        const on = card && isFav(card.q);
        heart.classList.toggle('on', !!on);
        heart.textContent = on ? '❤️' : '🤍';
        heart.setAttribute('aria-label', on ? 'Remove from favourites' : 'Save to favourites');
      }

      function toggleFav(q) {
        q = q || (card && card.q);
        if (!q) return;
        if (isFav(q)) { favs = favs.filter((x) => x !== q); savedNow = savedNow.filter((x) => x !== q); }
        else { favs.push(q); if (savedNow.indexOf(q) < 0) savedNow.push(q); if (TD.fx) TD.fx.pop(heart, { scale: 1.3, sound: 'pop' }); }
        saveFavs();
        paintHeart();
        drawFavs();
        saveState();
      }

      function drawFavs() {
        TD.clear(favList);
        const list = ALL.filter((x) => isFav(x.q));
        favCard.querySelector('summary').textContent = '❤️ Favourites (' + list.length + ')';
        if (!list.length) { favList.appendChild(h('p', { class: 'muted mt' }, 'Nothing saved yet. Tap the heart on a card.')); return; }
        list.forEach((x) => favList.appendChild(h('div', { class: 'talk-fav' },
          h('span', null, CATS[x.cat].icon + ' ' + x.q),
          h('button', { class: 'btn ghost', onclick: () => { first = (first + 1) % players.length; history.push({ c: x, first }); seen++; show(x, true); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, 'Ask'),
          h('button', { class: 'btn ghost', 'aria-label': 'Remove', onclick: () => toggleFav(x.q) }, '✕'))));
      }

      // The end card names what the family kept and who guessed best: the end has something to look back at.
      function finish() {
        const parts = ['You talked about ' + seen + ' question' + (seen === 1 ? '' : 's') + '.'];
        const bg = Object.entries(best).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
        if (bg.length) parts.push('Best guessers: ' + bg.map(([nm, n]) => nm + ' ' + n).join(', ') + '.');
        if (savedNow.length) parts.push('You saved: ' + savedNow.slice(0, 3).map((q) => '“' + q + '”').join(' ')
          + (savedNow.length > 3 ? ' and ' + (savedNow.length - 3) + ' more.' : ''));
        TD.store.del(STATE);
        TD.gameOver({ title: 'Thanks for talking', sub: parts.join(' '), color: '#2a9d8f' });
      }

      root.appendChild(h('div', { class: 'tk-top' },
        h('button', { class: 'btn ghost', onclick: setup }, 'Change players'),
        h('button', { class: 'btn sun tk-done', onclick: finish }, "We're done talking")));
      root.appendChild(catsEl);
      root.appendChild(deckEl);
      root.appendChild(bestEl);
      root.appendChild(h('div', { class: 'talk-actions' }, backBtn, nextBtn));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn ghost tk-dig', onclick: () => {
          if (!card) return;
          if (!digPool.length) digPool = TD.shuffle(FOLLOW);
          digEl.textContent = '🔁 ' + digPool.pop();
          digEl.classList.remove('hidden');
          if (TD.fx) TD.fx.land(digEl, { sound: 'tap' });
        } }, '🔁 Dig deeper'),
        turnBtn,
        guessSeg(() => { if (card) show(card, false); })));
      root.appendChild(favCard);
      drawCats();
      drawFavs();
      if (resume) {
        history.push({ c: resume.card, first, closest: resume.closest || null });
        show(resume.card, true);
      } else next(true);
      tour.start([
        { target: () => root.querySelector('.tk-qcard'), text: 'Read the question out loud. The name on the card says who answers first.', next: true },
        { target: () => root.querySelector('.tk-dig'), text: 'Tap Dig deeper for a follow-up question.' },
        { target: () => root.querySelector('.talk-heart'), text: 'Like this question? Tap the heart to keep it.', next: true },
        { target: () => nextBtn, text: 'When everyone has answered, tap Next question. Your go.', next: true },
      ]);
    }

    setup();
    return () => tour.stop();
  },
});
