// games/inventor.js — Game Inventor: deal a kit, design a game, playtest it, revise, write the rulebook.
// Saved games live in a library (TD.store 'inventor:lib'); the design in progress in 'inventor:draft'.
TD.register({
  id: 'inventor',
  title: 'Game Inventor',
  icon: '🛠️',
  kind: 'table',
  coop: true,
  players: '3',
  time: '30–40 min',
  needs: 'deck of cards, paper, coins',
  blurb: 'Deal a kit, design a brand new game, then the grown-ups playtest it.',
  skills: ['creativity', 'logic', 'words'],
  coach: [
    'What is the one thing players are trying to do?',
    'What choice does a player make on each turn? Is it a real choice?',
    'How could the player who is behind still catch up?',
    'What happens if two players tie?',
    'How long will one game take? Try three turns on your own and see.',
    'Where does the twist come in? Does it change what players do?',
  ],
  debrief: [
    'What was the best moment in the playtest?',
    'Which rule caused the most confusion? How did you fix it?',
    'If you made version 2, what would you add or take away?',
    'Testers: which part felt fair, and which felt unfair?',
    'What other game does yours remind you of? How is it different?',
  ],
  rules: `
    <h3>What you need</h3>
    <p>A deck of cards, paper, a pencil and a few coins. Three people: one <b>designer</b> (the person who makes up the game) and two <b>playtesters</b> (people who try it out).</p>
    <h3>Goal</h3>
    <p>Make up a new game, test it with your family, make it better, and write down the rules.</p>
    <h3>Setting up</h3>
    <ul>
      <li>Tap <b>Deal a kit</b>. You get three cards: <b>Materials</b> (what you play with), <b>Goal</b> (how to win) and <b>Twist</b> (one odd rule). You can add a <b>Theme</b> card too.</li>
      <li>Don't like a card? Tap <b>Re-deal</b>. Each card can be re-dealt twice.</li>
    </ul>
    <h3>Step by step</h3>
    <ol>
      <li><b>Design</b> (15 minutes). Make up the rules on paper. Tick off the checklist: setup, a turn, how to win, what happens if… Meanwhile, each tester writes one <b>wish</b> on a scrap of paper (something they hope the game has) and folds it.</li>
      <li><b>Playtest</b>. Teach the rules. Play one whole game. Then answer the playtest questions together, and open the wishes.</li>
      <li><b>Revise</b> (5 minutes). Change one or two things that didn't work. The <b>designer's toolbox</b> lists fixes real designers try. Playtest again if you want.</li>
      <li><b>Write it down</b>. Fill in the rulebook and tap <b>Save</b>. It goes into your games library.</li>
    </ol>
    <h3>How to win</h3>
    <p>Nobody wins this one. You finish with a new game that has a name, a rulebook and your name on it.</p>
    <h3>Example</h3>
    <div class="rd-inventor">
      <svg viewBox="0 0 330 140" role="img" aria-label="An example kit of three cards">
        <defs><filter id="rdi-sh" x="-10%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="1.5" flood-opacity=".2"/></filter></defs>
        <g filter="url(#rdi-sh)"><g transform="translate(8 10)"><rect width="96" height="118" rx="10" fill="#fff" stroke="#23303a" stroke-width="2.5"/><rect width="96" height="26" rx="10" fill="#2a9d8f"/><rect y="14" width="96" height="12" fill="#2a9d8f"/><text x="48" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">MATERIALS</text><text x="48" y="56" text-anchor="middle" font-size="22">🧰</text><text x="48" y="82" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">A deck</text><text x="48" y="96" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">of cards</text></g><g transform="translate(117 10)"><rect width="96" height="118" rx="10" fill="#fff" stroke="#23303a" stroke-width="2.5"/><rect width="96" height="26" rx="10" fill="#e4572e"/><rect y="14" width="96" height="12" fill="#e4572e"/><text x="48" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">GOAL</text><text x="48" y="56" text-anchor="middle" font-size="22">🏁</text><text x="48" y="82" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">Collect</text><text x="48" y="96" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">a set</text></g><g transform="translate(226 10)"><rect width="96" height="118" rx="10" fill="#fff" stroke="#23303a" stroke-width="2.5"/><rect width="96" height="26" rx="10" fill="#7b5ea7"/><rect y="14" width="96" height="12" fill="#7b5ea7"/><text x="48" y="18" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">TWIST</text><text x="48" y="56" text-anchor="middle" font-size="22">🌀</text><text x="48" y="82" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">Players</text><text x="48" y="96" text-anchor="middle" font-size="10.5" font-weight="800" fill="#23303a">can trade</text></g></g>
      </svg>
      <p class="small"><b>Station Swap</b>, made from this kit. Deal 5 cards each. On your turn, take a card from the pile or swap one card with another player. When the train stops at a station, everyone passes one card to the left. The first to hold three cards of the same number wins.</p>
    </div>
    <h3>Tips</h3>
    <ul>
      <li>Small is good. One goal and one or two rules is enough for version 1.</li>
      <li>Try three turns on your own before the playtest.</li>
      <li>Playtesters: play the rules as written, even the odd bits. Say what you liked first.</li>
      <li>In the library you can open a game, edit it, share it or delete it.</li>
    </ul>
    <h3>Fun fact</h3>
    <p>Game designers playtest their games many times before they are finished. Every playtest finds something to change.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Swap jobs: a parent designs a game and you playtest it.</li>
      <li>Design in a pair: you and one grown-up design together, and the other grown-up is the tester.</li>
      <li>Pick an old game from your library and make version 2 with one new rule.</li>
    </ul>`,

  mount(root) {
    const { h } = TD;
    if (!document.getElementById('css-inventor')) {
      document.head.appendChild(h('style', { id: 'css-inventor' }, `
.rd-inventor svg { width: 100%; max-width: 420px; height: auto; display: block; margin: 8px auto; }
.game-inventor .inv-kit { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; max-width: 640px; margin: 0 auto; }
.game-inventor .inv-kit[data-n="3"] { grid-template-columns: repeat(3, 1fr); max-width: 820px; }
@media (min-width: 1000px) { .game-inventor .inv-kit[data-n="4"] { grid-template-columns: repeat(4, 1fr); max-width: none; } }
.game-inventor .inv-slot { display: flex; flex-direction: column; gap: 8px; }
.game-inventor .inv-flip { perspective: 900px; height: 190px; }
.game-inventor .inv-inner { position: relative; width: 100%; height: 100%; transition: transform .6s; transform-style: preserve-3d; -webkit-transform-style: preserve-3d; }
.game-inventor .inv-flip.up .inv-inner { transform: rotateY(180deg); }
.game-inventor .inv-face { position: absolute; inset: 0; border-radius: 18px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 14px; backface-visibility: hidden; -webkit-backface-visibility: hidden; border: 3px solid var(--ink); box-shadow: 0 5px 0 var(--ink); }
.game-inventor .inv-back { background: repeating-linear-gradient(45deg, var(--kc) 0 12px, color-mix(in srgb, var(--kc) 80%, white) 12px 24px); color: #fff; }
.game-inventor .inv-back b { font-size: 1.1rem; letter-spacing: .08em; text-shadow: 0 1px 2px rgba(0,0,0,.3); }
.game-inventor .inv-back span { font-size: 3rem; }
.game-inventor .inv-front { background: #fff; transform: rotateY(180deg); }
.game-inventor .inv-front .k { font-size: .8rem; font-weight: 800; letter-spacing: .08em; color: var(--kc); text-transform: uppercase; }
.game-inventor .inv-front .t { font-size: 1.25rem; font-weight: 800; line-height: 1.25; margin-top: 6px; }
.game-inventor .inv-front .e { font-size: 1.8rem; }
.game-inventor .inv-strip { display: flex; gap: 6px; margin-bottom: 14px; }
.game-inventor .inv-strip button { flex: 1; min-height: 52px; border-radius: 12px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: .95rem; padding: 4px 6px; line-height: 1.15; }
.game-inventor .inv-strip button.done { background: #e3f4f1; border-color: var(--leaf); color: #14584f; }
.game-inventor .inv-strip button.on { background: var(--rail); border-color: var(--rail); color: #fff; }
.game-inventor .inv-strip button:disabled { opacity: .5; }
.game-inventor .inv-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.game-inventor .inv-chip { border-radius: 10px; padding: 6px 10px; font-weight: 700; font-size: .92rem; background: color-mix(in srgb, var(--kc) 14%, white); border: 2px solid color-mix(in srgb, var(--kc) 45%, white); }
.game-inventor .inv-check { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 52px; text-align: left; padding: 8px 12px; border: 2px solid var(--line); border-radius: 12px; background: #fff; font-weight: 700; font-size: 1rem; }
.game-inventor .inv-check + .inv-check { margin-top: 8px; }
.game-inventor .inv-check .box { width: 28px; height: 28px; border-radius: 8px; border: 3px solid var(--rail); flex: none; display: flex; align-items: center; justify-content: center; font-size: 1rem; color: #fff; }
.game-inventor .inv-check.on { border-color: var(--leaf); background: #effaf7; }
.game-inventor .inv-check.on .box { background: var(--leaf); border-color: var(--leaf); }
.game-inventor .inv-check small { display: block; color: var(--muted); font-weight: 600; }
.game-inventor label.inv-l { display: block; font-weight: 800; margin: 14px 0 6px; }
.game-inventor label.inv-l small { font-weight: 600; color: var(--muted); }
.game-inventor textarea.field { min-height: 90px; }
.game-inventor .inv-lib-item { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 14px; border: 2px solid var(--line); border-radius: 16px; background: #fff; box-shadow: 0 3px 0 var(--line); min-height: 64px; }
.game-inventor .inv-lib-item + .inv-lib-item { margin-top: 10px; }
.game-inventor .inv-lib-item .ic { font-size: 2rem; }
.game-inventor .inv-lib-item .tx { flex: 1; }
.game-inventor .inv-lib-item b { display: block; font-size: 1.15rem; }
.game-inventor .inv-book { background: #fffdf6; border: 3px solid var(--ink); border-radius: 20px; box-shadow: 0 6px 0 var(--ink); padding: 26px 24px; -webkit-user-select: text; user-select: text; }
.game-inventor .inv-crest svg { width: 180px; height: auto; display: block; margin: -6px auto 4px; }
.game-inventor .inv-book h1 { font-size: 2.2rem; text-align: center; line-height: 1.15; }
.game-inventor .inv-book .by { text-align: center; color: var(--muted); font-weight: 700; margin-top: 6px; }
.game-inventor .inv-book .meta { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; margin: 14px 0 6px; }
.game-inventor .inv-book .meta span { background: #f2ead9; border-radius: 999px; padding: 4px 12px; font-weight: 800; font-size: .9rem; }
.game-inventor .inv-book h3 { margin-top: 18px; color: var(--rail); border-bottom: 2px solid var(--line); padding-bottom: 4px; }
.game-inventor .inv-book p { white-space: pre-wrap; margin-top: 6px; }
.game-inventor .inv-book .note { background: #fff3cf; border-radius: 12px; padding: 12px 14px; margin-top: 18px; font-style: italic; }
.game-inventor .inv-msg { text-align: center; font-weight: 800; color: var(--leaf); min-height: 1.5em; margin-top: 8px; }
.game-inventor .inv-confirm { background: #fff0ea; border: 2px solid var(--coral); border-radius: 14px; padding: 14px; text-align: center; margin-top: 12px; }
.game-inventor .inv-fb { padding: 8px 0; border-top: 1px solid var(--line); }
.game-inventor .inv-fb:first-child { border-top: 0; }
.game-inventor .inv-fb b { display: block; font-size: .9rem; color: var(--muted); }
@media (max-width: 520px) {
  .game-inventor .inv-kit, .game-inventor .inv-kit[data-n="3"] { grid-template-columns: 1fr 1fr; gap: 10px; }
  .game-inventor .inv-flip { height: 160px; }
  .game-inventor .inv-front .t { font-size: 1.02rem; }
  .game-inventor .inv-strip button { font-size: .8rem; }
  .game-inventor .inv-book { padding: 20px 16px; }
  .game-inventor .inv-crest svg { width: 180px; height: auto; display: block; margin: -6px auto 4px; }
.game-inventor .inv-book h1 { font-size: 1.7rem; }
}
`));
    }

    const KIT = {
      materials: { label: 'Materials', icon: '🧰', color: '#2a9d8f', opts: [
        'A deck of cards', 'Paper and a pencil', 'Five coins', 'Coins and a deck of cards',
        'Up to six small things from your bags', 'Just your hands and voices', 'Paper, a pencil and two coins',
        'Only the red cards', 'Ten scraps of torn paper', 'A pencil and one coin',
        'Only the picture cards and the aces', 'Things you can see out of the window', 'A grid drawn on paper',
        'Cards and paper', 'A bottle cap and some coins', 'Your fingers, counting one to five',
      ] },
      goal: { label: 'Goal', icon: '🏁', color: '#e4572e', opts: [
        'Collect a set', 'Race to a number', 'Capture the other players’ pieces', 'Build the tallest tower',
        'Make the longest line', 'Guess a secret', 'Get rid of everything first', 'Be the last one still in',
        'Get from one side to the other', 'Score the most points in five rounds', 'Surround a space',
        'Find something hidden', 'Match pairs', 'Work together: everyone wins or everyone loses',
        'Have the fewest points at the end', 'Make a pattern before anyone else',
      ] },
      twist: { label: 'Twist', icon: '🌀', color: '#7b5ea7', opts: [
        'Nobody may talk', 'Every third turn, the direction changes', 'The youngest player has one special power',
        'You must use the number 7', 'Players can trade', 'You may only use one hand',
        'Something happens when the train stops at a station', 'Each turn has a 10-second limit',
        'One rule changes halfway through', 'Once per game you can help another player',
        'Everyone plays at the same time', 'The loser of each round makes up a new rule',
        'One card or object is secret until the end', 'Once per game you can shout "Swap!"',
        'Every turn you must say a word that rhymes with the last one', 'Count in twos',
        'The leader has to give something away',
      ] },
      theme: { label: 'Theme', icon: '🎨', color: '#c9911a', opts: [
        'Space', 'Jungle', 'Train', 'Ocean', 'Kitchen', 'Castle', 'Dinosaurs', 'Robots', 'Weather', 'Farm',
        'City at night', 'Pirates', 'Ice and snow', 'Insects', 'Sports day', 'Mountains', 'Market',
      ] },
    };
    const KIT_KEYS = ['materials', 'goal', 'twist', 'theme'];
    // Some materials have no pieces to move or stack; don't pair them with goals that need pieces.
    const NO_PIECES = ['Just your hands and voices', 'Your fingers, counting one to five', 'Things you can see out of the window'];
    const NEEDS_PIECES = ['Capture the other players’ pieces', 'Build the tallest tower', 'Make the longest line', 'Get from one side to the other', 'Surround a space'];
    const fits = (kit) => !(NO_PIECES.includes(kit.materials) && NEEDS_PIECES.includes(kit.goal));
    const TOOLBOX = [
      ['⏳ Too long?', 'Lower the winning number, or play fewer rounds.'],
      ['🏃 One player ran away with it?', 'Make the leader give something away, or give the player at the back an extra choice.'],
      ['🤔 No real choices?', 'Give each turn two options, each with a good side and a bad side.'],
      ['🎲 Too much luck?', 'Let players keep a card back, or pick which of two things to do.'],
      ['😵 Confusing?', 'Cut one rule. Does the game still work without it?'],
      ['😴 Boring while you wait?', 'Give everyone something to do or watch for on each turn, or make turns quicker.'],
      ['🤝 Lots of ties?', 'Add a tie-break rule, like the player with fewer cards wins.'],
    ];
    const CREST = `<svg viewBox="0 0 200 70" aria-hidden="true">
      <defs><linearGradient id="inv-coin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe39a"/><stop offset="1" stop-color="#d9a92c"/></linearGradient></defs>
      <path d="M10 54 H190" stroke="#e4dccd" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>
      <g transform="rotate(-14 84 40)"><rect x="66" y="10" width="36" height="50" rx="5" fill="#fff" stroke="#23303a" stroke-width="2.5"/><text x="84" y="42" text-anchor="middle" font-size="20" fill="#d03a2a">♥</text></g>
      <g transform="rotate(10 116 40)"><rect x="98" y="10" width="36" height="50" rx="5" fill="#fff" stroke="#23303a" stroke-width="2.5"/><text x="116" y="42" text-anchor="middle" font-size="20" fill="#23303a">♠</text></g>
      <circle cx="148" cy="50" r="11" fill="url(#inv-coin)" stroke="#9a7a1c" stroke-width="2"/><circle cx="52" cy="50" r="11" fill="url(#inv-coin)" stroke="#9a7a1c" stroke-width="2"/>
    </svg>`;
    const STEPS = ['Design', 'Playtest', 'Revise', 'Write it down'];
    const CHECKS = [
      ['setup', 'How to set up', 'What goes where at the start'],
      ['turn', 'What you do on your turn', 'One or two actions'],
      ['win', 'How to win', 'And when the game ends'],
      ['whatif', 'What happens if…', 'A tie, the cards run out, someone can’t move'],
      ['twist', 'Where the twist comes in', 'Make sure the twist matters'],
      ['who', 'Who goes first', 'And which way turns go'],
    ];
    const FIELDS = [
      ['name', 'Name of the game', 'input', 'Something short and catchy'],
      ['players', 'Players', 'input', 'For example: 2 or 3'],
      ['needs', 'You need', 'input', ''],
      ['setup', 'How to set up', 'textarea', 'What goes where at the start'],
      ['turn', 'On your turn', 'textarea', 'What a player does, step by step'],
      ['win', 'How to win', 'textarea', 'When the game ends and who wins'],
      ['special', 'Special rules', 'textarea', 'The twist, and what happens if…'],
      ['note', 'Designer’s note', 'textarea', 'What gave you the idea? What would you add next?'],
      ['by', 'Designed by', 'input', ''],
      ['date', 'Date', 'input', ''],
    ];

    let lib = TD.store.get('inventor:lib', []);
    const saveLib = () => TD.store.set('inventor:lib', lib);
    let draft = TD.store.get('inventor:draft', null);
    const saveDraft = () => TD.store.set('inventor:draft', draft);
    let timers = [];
    const stopTimers = () => { timers.forEach((t) => t.stop()); timers = []; };
    const mkTimer = (o) => { const t = TD.timer(o); timers.push(t); return t; };
    const today = () => new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
    const designer = () => TD.names()[0];
    const top = () => window.scrollTo(0, 0);

    // ---------- home: start / continue + library ----------
    function home() {
      stopTimers();
      TD.clear(root);
      top();
      const start = h('div', { class: 'card center' },
        h('div', { style: 'font-size:3rem' }, '🛠️'),
        h('h2', null, 'Invent a new game'),
        h('p', { class: 'muted' }, 'Deal a kit of three cards. Design a game with them. Then the grown-ups playtest it.'));
      if (draft) {
        const name = draft.form && draft.form.name ? '“' + draft.form.name + '”' : 'your game';
        start.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn sun big', onclick: () => (draft.step ? stepView(draft.step) : dealView()) },
            'Carry on with ' + name + (draft.step ? ' (step ' + draft.step + ')' : '')),
          h('button', { class: 'btn ghost', onclick: () => confirmBox(start, 'Throw away the design in progress?', () => { draft = null; TD.store.del('inventor:draft'); home(); }) }, 'Start again')));
      } else {
        start.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn primary big', onclick: () => { newDraft(); dealView(); } }, 'Deal a kit')));
      }
      root.appendChild(start);
      root.appendChild(libraryCard());
    }

    function libraryCard() {
      const c = h('div', { class: 'card' }, h('h2', null, '📚 ' + designer() + '’s Games'));
      if (!lib.length) {
        c.appendChild(h('p', { class: 'muted' }, 'No games yet. Finished games are saved here, on this device.'));
        return c;
      }
      c.appendChild(h('p', { class: 'muted small mb' }, lib.length + ' game' + (lib.length > 1 ? 's' : '') + ' saved on this device.'));
      lib.slice().sort((a, b) => b.updated - a.updated).forEach((g) => c.appendChild(h('button', { class: 'inv-lib-item', onclick: () => readView(g.id) },
        h('span', { class: 'ic' }, '🎲'),
        h('span', { class: 'tx' }, h('b', null, g.name || 'Untitled game'), h('span', { class: 'muted small' }, 'by ' + (g.by || '?') + (g.date ? ' · ' + g.date : ''))),
        h('span', { class: 'muted' }, '›'))));
      return c;
    }

    function confirmBox(parent, text, yes) {
      const old = parent.querySelector('.inv-confirm');
      if (old) old.remove();
      const box = h('div', { class: 'inv-confirm' },
        h('p', null, h('b', null, text)),
        h('div', { class: 'row center mt' },
          h('button', { class: 'btn', style: 'background:var(--coral);color:#fff;border-color:#a8361a;box-shadow:0 3px 0 #a8361a', onclick: yes }, 'Yes'),
          h('button', { class: 'btn ghost', onclick: () => box.remove() }, 'No, keep it')));
      parent.appendChild(box);
      box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    function newDraft() {
      draft = { kit: {}, redeals: { materials: 2, goal: 2, twist: 2, theme: 2 }, useTheme: TD.store.get('inventor:theme', true), dealt: false,
        step: 0, maxStep: 0, checks: {}, notes: '', fb: { best: '', confused: '', choice: '', length: '', change: '' }, changes: '', tests: 0, form: null };
      do { KIT_KEYS.forEach((k) => { draft.kit[k] = TD.pick(KIT[k].opts); }); } while (!fits(draft.kit));
      saveDraft();
    }

    // ---------- kit deal ----------
    function dealView() {
      stopTimers();
      TD.clear(root);
      top();
      root.appendChild(h('h2', { class: 'center' }, 'Your kit'));
      root.appendChild(h('p', { class: 'center muted mb' }, draft.dealt ? 'Not keen on a card? Re-deal it. Each card can be re-dealt twice.' : 'Tap Deal to turn the cards over.'));
      const grid = h('div', { class: 'inv-kit' });
      const slots = {};
      const keys = () => KIT_KEYS.filter((k) => k !== 'theme' || draft.useTheme);
      const build = () => {
        TD.clear(grid);
        grid.setAttribute('data-n', keys().length);
        keys().forEach((k) => {
          const meta = KIT[k];
          const t = h('div', { class: 't' }, draft.kit[k]);
          const flip = h('div', { class: 'inv-flip' + (draft.dealt ? ' up' : ''), style: '--kc:' + meta.color },
            h('div', { class: 'inv-inner' },
              h('div', { class: 'inv-face inv-back', style: '--kc:' + meta.color }, h('span', null, meta.icon), h('b', null, meta.label.toUpperCase())),
              h('div', { class: 'inv-face inv-front', style: '--kc:' + meta.color }, h('div', { class: 'e' }, meta.icon), h('div', { class: 'k' }, meta.label), t)));
          const re = h('button', { class: 'btn ghost' + (draft.dealt ? '' : ' hidden') }, '');
          const paintRe = () => {
            const n = draft.redeals[k];
            re.textContent = n ? '🔄 Re-deal (' + n + ' left)' : 'No re-deals left';
            re.disabled = !n;
          };
          paintRe();
          re.onclick = () => {
            if (!draft.redeals[k]) return;
            draft.redeals[k]--;
            let v; do { v = TD.pick(meta.opts); } while (v === draft.kit[k] || !fits(Object.assign({}, draft.kit, { [k]: v })));
            draft.kit[k] = v;
            saveDraft();
            paintRe();
            flip.classList.remove('up');
            TD.beep('tick');
            setTimeout(() => { t.textContent = v; flip.classList.add('up'); }, 450);
          };
          slots[k] = { flip, re };
          grid.appendChild(h('div', { class: 'inv-slot' }, flip, re));
        });
      };
      build();
      root.appendChild(grid);

      const themeSeg = h('div', { class: 'seg' });
      const drawTheme = () => {
        TD.clear(themeSeg);
        [[true, '🎨 With a theme'], [false, 'No theme']].forEach(([v, label]) => themeSeg.appendChild(h('button', {
          class: 'seg-btn' + (draft.useTheme === v ? ' on' : ''),
          onclick: () => { draft.useTheme = v; TD.store.set('inventor:theme', v); saveDraft(); drawTheme(); build(); },
        }, label)));
      };
      drawTheme();
      root.appendChild(h('div', { class: 'row center mt' }, themeSeg));

      const dealBtn = h('button', { class: 'btn primary big' + (draft.dealt ? ' hidden' : '') }, 'Deal');
      const useBtn = h('button', { class: 'btn sun big' + (draft.dealt ? '' : ' hidden'), onclick: () => { draft.step = Math.max(draft.step, 1); draft.maxStep = Math.max(draft.maxStep, 1); saveDraft(); stepView(1); } }, 'Use this kit ›');
      dealBtn.onclick = () => {
        dealBtn.classList.add('hidden');
        keys().forEach((k, i) => setTimeout(() => { slots[k].flip.classList.add('up'); TD.beep('tick'); }, 250 + i * 380));
        setTimeout(() => {
          draft.dealt = true; saveDraft();
          keys().forEach((k) => slots[k].re.classList.remove('hidden'));
          useBtn.classList.remove('hidden');
          root.querySelector('p.muted').textContent = 'Not keen on a card? Re-deal it. Each card can be re-dealt twice.';
          TD.beep('good');
        }, 250 + keys().length * 380 + 300);
      };
      root.appendChild(h('div', { class: 'row center mt' }, dealBtn, useBtn,
        h('button', { class: 'btn ghost', onclick: home }, 'Back')));
    }

    // ---------- the four steps ----------
    function kitChips() {
      return h('div', { class: 'inv-chips' }, KIT_KEYS.filter((k) => k !== 'theme' || draft.useTheme).map((k) =>
        h('span', { class: 'inv-chip', style: '--kc:' + KIT[k].color }, KIT[k].icon + ' ' + draft.kit[k])));
    }

    function strip(cur) {
      return h('div', { class: 'inv-strip' }, STEPS.map((s, i) => {
        const n = i + 1;
        return h('button', {
          class: (n === cur ? 'on' : n <= draft.maxStep ? 'done' : ''),
          disabled: n > draft.maxStep,
          onclick: () => stepView(n),
        }, (n < cur || (n <= draft.maxStep && n !== cur) ? '✓ ' : n + ' ') + s);
      }));
    }

    function area(obj, key, placeholder, rows) {
      const ta = h('textarea', { class: 'field', placeholder: placeholder || '', rows: rows || 3 });
      ta.value = obj[key] || '';
      ta.addEventListener('input', () => { obj[key] = ta.value; saveDraft(); });
      return ta;
    }

    function stepView(n) {
      stopTimers();
      TD.clear(root);
      top();
      draft.step = n;
      draft.maxStep = Math.max(draft.maxStep, n);
      saveDraft();
      root.appendChild(strip(n));
      root.appendChild(kitChips());
      const go = (m) => () => { draft.maxStep = Math.max(draft.maxStep, m); stepView(m); };

      if (n === 1) {
        root.appendChild(h('h2', null, '1 · Design'));
        root.appendChild(h('p', { class: 'mb' }, 'Use the kit to make up a game for three players. Work it out on paper. Try a few turns on your own.'));
        root.appendChild(mkTimer({ seconds: 15 * 60, label: 'Design time', small: true }));
        const coachList = TD.get('inventor').coach;
        let ci = TD.rand(coachList.length);
        const cq = h('span', null, coachList[ci]);
        root.appendChild(h('div', { class: 'card mt row' }, h('span', { style: 'font-size:1.8rem' }, '🧢'),
          h('div', { style: 'flex:1 1 200px' }, h('b', { class: 'small muted' }, 'Thinking cap'), h('br'), cq),
          h('button', { class: 'btn ghost', onclick: () => { ci = (ci + 1) % coachList.length; cq.textContent = coachList[ci]; } }, 'Another')));
        const list = h('div', { class: 'card mt' }, h('h3', null, 'A rulebook needs…'));
        CHECKS.forEach(([k, label, sub]) => {
          const b = h('button', { class: 'inv-check' + (draft.checks[k] ? ' on' : '') },
            h('span', { class: 'box' }, draft.checks[k] ? '✓' : ''), h('span', null, label, h('small', null, sub)));
          b.onclick = () => {
            draft.checks[k] = !draft.checks[k]; saveDraft();
            b.classList.toggle('on', draft.checks[k]);
            b.querySelector('.box').textContent = draft.checks[k] ? '✓' : '';
            TD.beep('tick');
          };
          list.appendChild(b);
        });
        root.appendChild(list);
        root.appendChild(h('div', { class: 'card' }, h('h3', null, '📜 Testers, while you wait'),
          h('p', null, 'Each tester writes one wish on a scrap of paper: something you hope this game will have, like a surprise, a hard choice or a race at the end. Fold it and keep it secret. You open the wishes after the playtest.')));
        root.appendChild(h('div', { class: 'card' }, h('label', { class: 'inv-l' }, 'Rough notes ', h('small', null, '(optional, the paper works too)')),
          area(draft, 'notes', 'Ideas, rules, a name…', 4)));
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: dealView }, '‹ Kit'),
          h('button', { class: 'btn primary big', onclick: go(2) }, 'Ready to playtest ›')));
      }

      if (n === 2) {
        draft.tests = Math.max(draft.tests, 1);
        root.appendChild(h('h2', null, '2 · Playtest' + (draft.tests > 1 ? ' (round ' + draft.tests + ')' : '')));
        root.appendChild(h('div', { class: 'card' },
          h('ol', { style: 'padding-left:22px' },
            h('li', null, 'The designer explains the rules. Testers can ask questions.'),
            h('li', null, 'Play one whole game. The designer can play too, or watch.'),
            h('li', null, 'Testers: play the rules as written, even the odd bits.'),
            h('li', null, 'Then answer the questions below together.'))));
        root.appendChild(h('div', { class: 'mt' }, mkTimer({ seconds: 10 * 60, label: 'Playtest timer (if you want one)', small: true })));
        const fb = h('div', { class: 'card mt' }, h('h3', null, '🗒️ Playtest questions'));
        fb.appendChild(h('label', { class: 'inv-l' }, '⭐ What was the best moment?'));
        fb.appendChild(area(draft.fb, 'best', ''));
        fb.appendChild(h('label', { class: 'inv-l' }, '❓ Where did someone get confused?'));
        fb.appendChild(area(draft.fb, 'confused', ''));
        fb.appendChild(h('label', { class: 'inv-l' }, '🤔 Did players make real choices, or did the game play itself?'));
        fb.appendChild(area(draft.fb, 'choice', 'For example: I could choose to trade or draw, and it mattered'));
        fb.appendChild(h('label', { class: 'inv-l' }, '📜 Testers, open your wishes. Did the game have them?'));
        fb.appendChild(area(draft.fb, 'wish', 'For example: I wished for a surprise. The Swap! card was one'));
        fb.appendChild(h('label', { class: 'inv-l' }, '⏱️ Was it too long or too short?'));
        const seg = h('div', { class: 'seg' });
        const drawSeg = () => {
          TD.clear(seg);
          ['Too short', 'Just right', 'Too long'].forEach((v) => seg.appendChild(h('button', {
            class: 'seg-btn' + (draft.fb.length === v ? ' on' : ''),
            onclick: () => { draft.fb.length = v; saveDraft(); drawSeg(); TD.beep('tick'); },
          }, v)));
        };
        drawSeg();
        fb.appendChild(seg);
        fb.appendChild(h('label', { class: 'inv-l' }, '🔧 One change to try'));
        fb.appendChild(area(draft.fb, 'change', ''));
        root.appendChild(fb);
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn primary big', onclick: go(3) }, 'Time to revise ›')));
      }

      if (n === 3) {
        root.appendChild(h('h2', null, '3 · Revise'));
        root.appendChild(h('p', { class: 'mb' }, 'Read what the testers said. Change one or two things. Keep what worked.'));
        root.appendChild(mkTimer({ seconds: 5 * 60, label: 'Revise time', small: true }));
        const f = draft.fb;
        const recap = h('div', { class: 'card mt' }, h('h3', null, 'The testers said'));
        [['⭐ Best moment', f.best], ['❓ Confusing', f.confused], ['🤔 Real choices?', f.choice], ['📜 Wishes', f.wish], ['⏱️ Length', f.length], ['🔧 Try', f.change]].forEach(([k, v]) =>
          recap.appendChild(h('div', { class: 'inv-fb' }, h('b', null, k), v ? v : h('span', { class: 'muted' }, '(nothing written)'))));
        root.appendChild(recap);
        root.appendChild(h('details', { class: 'card', open: true }, h('summary', null, h('b', null, '🧰 Designer’s toolbox: fixes real designers try')),
          h('p', { class: 'small muted mt' }, 'Find the problem your testers had. Try one fix, not all of them.'),
          TOOLBOX.map(([q, a]) => h('div', { class: 'inv-fb' }, h('b', null, q), a))));
        root.appendChild(h('div', { class: 'card' }, h('label', { class: 'inv-l' }, 'What I changed'), area(draft, 'changes', 'For example: you can only trade once per turn', 3)));
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { draft.tests++; saveDraft(); stepView(2); } }, '🔁 Playtest again'),
          h('button', { class: 'btn primary big', onclick: go(4) }, 'Write it down ›')));
      }

      if (n === 4) {
        if (!draft.form) {
          draft.form = { name: '', players: '3', needs: draft.kit.materials, setup: '', turn: '', win: '',
            special: 'Twist: ' + draft.kit.twist + '.', note: '', by: designer(), date: today() };
          saveDraft();
        }
        root.appendChild(h('h2', null, '4 · Write it down'));
        root.appendChild(h('p', { class: 'muted' }, 'Write it so someone who has never played could learn it.'));
        if ((draft.notes || '').trim() || (draft.changes || '').trim()) {
          const det = h('details', { class: 'card', open: true }, h('summary', null, '🗒️ Your notes from earlier'));
          if ((draft.notes || '').trim()) det.appendChild(h('div', { class: 'inv-fb' }, h('b', null, 'Rough notes'), h('span', { style: 'white-space:pre-wrap' }, draft.notes)));
          if ((draft.changes || '').trim()) det.appendChild(h('div', { class: 'inv-fb' }, h('b', null, 'What I changed'), h('span', { style: 'white-space:pre-wrap' }, draft.changes)));
          root.appendChild(det);
        }
        root.appendChild(formEl(draft.form, saveDraft));
        const msg = h('div', { class: 'inv-msg' });
        root.appendChild(msg);
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn sun big', onclick: () => {
            if (!draft.form.name.trim()) { msg.style.color = 'var(--coral)'; msg.textContent = 'Give your game a name first.'; root.querySelector('[data-k=name]').focus(); return; }
            const now = Date.now();
            const g = Object.assign({ id: 'g' + now.toString(36) + TD.rand(1000), created: now, updated: now,
              kit: Object.assign({}, draft.kit, draft.useTheme ? {} : { theme: null }),
              playtest: Object.assign({}, draft.fb, { changes: draft.changes, tests: draft.tests }) }, trimForm(draft.form));
            lib.push(g); saveLib();
            draft = null; TD.store.del('inventor:draft');
            readView(g.id);
            TD.gameOver({ title: 'Saved to the library!', sub: g.name + ', by ' + g.by, color: '#2a9d8f' });
          } }, '💾 Save to the library')));
      }
    }

    const trimForm = (f) => { const o = {}; FIELDS.forEach(([k]) => { o[k] = (f[k] || '').trim(); }); return o; };

    function formEl(obj, onChange) {
      const wrap = h('div', { class: 'card' });
      FIELDS.forEach(([k, label, type, ph]) => {
        wrap.appendChild(h('label', { class: 'inv-l', for: 'inv-' + k }, label));
        const el = type === 'input' ? h('input', { class: 'field', id: 'inv-' + k, placeholder: ph, maxLength: k === 'name' ? 40 : 120 })
          : h('textarea', { class: 'field', id: 'inv-' + k, placeholder: ph, rows: 3 });
        el.setAttribute('data-k', k);
        el.value = obj[k] || '';
        el.addEventListener('input', () => { obj[k] = el.value; onChange(); });
        wrap.appendChild(el);
      });
      return wrap;
    }

    // ---------- read / edit / delete / share ----------
    const findGame = (id) => lib.find((g) => g.id === id);

    function shareText(g) {
      const lines = [g.name.toUpperCase(), 'A game by ' + (g.by || '?') + (g.date ? ', ' + g.date : ''), ''];
      if (g.players) lines.push('Players: ' + g.players);
      if (g.needs) lines.push('You need: ' + g.needs);
      [['How to set up', g.setup], ['On your turn', g.turn], ['How to win', g.win], ['Special rules', g.special], ['Designer’s note', g.note]]
        .forEach(([k, v]) => { if (v) lines.push('', k + ':', v); });
      return lines.join('\n');
    }

    async function share(g, msg) {
      const text = shareText(g);
      msg.style.color = '';
      if (navigator.share) {
        try { await navigator.share({ title: g.name, text }); msg.textContent = 'Shared.'; return; } catch (e) {
          if (e && e.name === 'AbortError') return;
        }
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); msg.textContent = 'Copied. Paste it into a message or note.'; return; }
      } catch (e) { /* fall through */ }
      const ta = h('textarea', { class: 'field', style: 'position:fixed;top:0;left:0;opacity:0' });
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      if (ok) { msg.textContent = 'Copied. Paste it into a message or note.'; return; }
      // Last resort: show the text so it can be selected by hand.
      const box = h('textarea', { class: 'field mt', rows: 8, readOnly: true });
      box.value = text;
      msg.textContent = 'Copy this text:';
      msg.after(box);
    }

    function readView(id) {
      stopTimers();
      const g = findGame(id);
      if (!g) return home();
      TD.clear(root);
      top();
      const book = h('article', { class: 'inv-book' },
        h('div', { class: 'inv-crest', html: CREST }),
        h('h1', null, g.name || 'Untitled game'),
        h('div', { class: 'by' }, 'A game by ' + (g.by || '?') + (g.date ? ' · ' + g.date : '')),
        h('div', { class: 'meta' }, g.players ? h('span', null, '👥 ' + g.players + ' players') : null, g.needs ? h('span', null, '🧰 ' + g.needs) : null));
      [['How to set up', g.setup], ['On your turn', g.turn], ['How to win', g.win], ['Special rules', g.special]].forEach(([k, v]) => {
        if (v) { book.appendChild(h('h3', null, k)); book.appendChild(h('p', null, v)); }
      });
      if (g.note) book.appendChild(h('div', { class: 'note' }, h('b', null, 'Designer’s note: '), g.note));
      root.appendChild(book);
      const msg = h('div', { class: 'inv-msg' });
      const actions = h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: () => share(g, msg) }, '📤 Share'),
        h('button', { class: 'btn', onclick: () => editView(id) }, '✏️ Edit'),
        h('button', { class: 'btn ghost', onclick: () => confirmBox(after, 'Delete “' + (g.name || 'this game') + '” for good?', () => {
          lib = lib.filter((x) => x.id !== id); saveLib(); TD.beep('bad'); home();
        }) }, '🗑️ Delete'));
      const after = h('div', null, actions, msg);
      root.appendChild(after);
      if (g.playtest && (g.playtest.best || g.playtest.confused || g.playtest.choice || g.playtest.wish || g.playtest.change || g.playtest.changes)) {
        const p = g.playtest;
        const det = h('details', { class: 'card mt' }, h('summary', null, '🗒️ Playtest notes'));
        [['⭐ Best moment', p.best], ['❓ Confusing', p.confused], ['🤔 Real choices?', p.choice], ['📜 Wishes', p.wish], ['⏱️ Length', p.length], ['🔧 Change to try', p.change], ['✅ What changed', p.changes]]
          .forEach(([k, v]) => { if (v) det.appendChild(h('div', { class: 'inv-fb' }, h('b', null, k), v)); });
        if (g.kit) det.appendChild(h('div', { class: 'inv-fb' }, h('b', null, '🧰 The kit'),
          [g.kit.materials, g.kit.goal, g.kit.twist, g.kit.theme].filter(Boolean).join(' · ')));
        root.appendChild(det);
      }
      root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: home }, '‹ All games')));
    }

    function editView(id) {
      stopTimers();
      const g = findGame(id);
      if (!g) return home();
      TD.clear(root);
      top();
      const copy = Object.assign({}, g);
      root.appendChild(h('h2', null, '✏️ Edit ' + (g.name || 'game')));
      root.appendChild(formEl(copy, () => {}));
      const msg = h('div', { class: 'inv-msg' });
      root.appendChild(msg);
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn sun big', onclick: () => {
          if (!(copy.name || '').trim()) { msg.style.color = 'var(--coral)'; msg.textContent = 'The game needs a name.'; return; }
          Object.assign(g, trimForm(copy), { updated: Date.now() });
          saveLib(); TD.beep('good'); readView(id);
        } }, '💾 Save changes'),
        h('button', { class: 'btn ghost', onclick: () => readView(id) }, 'Cancel')));
    }

    home();
    return stopTimers;
  },
});
