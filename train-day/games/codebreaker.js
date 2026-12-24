// games/codebreaker.js — Code Breaker: crack a secret code of different digits from 🎯 and 🔄 clues. 2–3 players.
// Modes: Family vs iPad (team or race) and One sets, others break (rounds, code maker scores).
const CB_RULES = (() => {
  // Example score sheet drawn as inline SVG (inline attributes so it renders in the rules panel).
  const rows = [
    { g: '123', b: 0, c: 1, who: 'Shakti', col: '#e4572e' },
    { g: '456', b: 1, c: 0, who: 'Appa', col: '#2a9d8f' },
    { g: '427', b: 1, c: 2, who: 'Amma', col: '#7b5ea7' },
    { g: '472', b: 3, c: 0, who: 'Shakti', col: '#e4572e' },
  ];
  const W = 330, RH = 42;
  let out = `<rect x="0" y="0" width="${W}" height="${rows.length * RH + 40}" rx="12" fill="#fffdf8" stroke="#e4dccd" stroke-width="2"/>`;
  out += `<text x="16" y="24" font-size="13" font-weight="800" fill="#66707a">Secret code: 4 7 2 (hidden)</text>`;
  rows.forEach((r, i) => {
    const y = 34 + i * RH;
    out += `<circle cx="20" cy="${y + 18}" r="6" fill="${r.col}"/>`;
    out += `<text x="32" y="${y + 23}" font-size="13" font-weight="700" fill="#23303a">${r.who}</text>`;
    [...r.g].forEach((d, k) => {
      const x = 92 + k * 32;
      out += `<rect x="${x}" y="${y + 4}" width="28" height="30" rx="6" fill="#2b3944"/>`;
      out += `<text x="${x + 14}" y="${y + 25}" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">${d}</text>`;
    });
    out += `<rect x="200" y="${y + 6}" width="56" height="26" rx="13" fill="#fbe7b0"/><text x="228" y="${y + 24}" font-size="14" font-weight="800" fill="#6b4a00" text-anchor="middle">🎯 ${r.b}</text>`;
    out += `<rect x="262" y="${y + 6}" width="56" height="26" rx="13" fill="#d6eaf2"/><text x="290" y="${y + 24}" font-size="14" font-weight="800" fill="#1f4e5f" text-anchor="middle">🔄 ${r.c}</text>`;
  });
  const svg = `<svg class="rd-codebreaker" viewBox="0 0 ${W} ${rows.length * RH + 44}" width="${W}" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="Example score sheet">${out}</svg>`;
  return { sheet: svg };
})();

TD.register({
  id: 'codebreaker',
  title: 'Code Breaker',
  icon: '🔐',
  kind: 'board',
  players: '2–3',
  time: '10 min',
  skills: ['logic', 'numbers', 'teamwork'],
  coach: [
    'Which digits can you cross out for sure? Which line tells you?',
    'Add the 🎯 and 🔄 on each line. What does the total tell you?',
    'Find two guesses that differ by one digit. What changed in the clues?',
    'Before you press Guess: would your guess get the same clues as every line in the log?',
    'Which digit do you know is in the code? Which places can it not be in?',
    'Is there a guess that would split the possible codes in half?',
  ],
  debrief: [
    'Which guess taught you the most? Why?',
    'Is there a guess you would change now that you know the code?',
    'Did someone spot a clue the others missed?',
    'If you were making a code, what kind of code is hardest to break?',
  ],
  blurb: 'Crack a secret code of different digits. Each guess gets clues: 🎯 for right place, 🔄 for wrong place.',
  rules: `
    <h3>Goal</h3>
    <p class="goal">Find the secret code in as few guesses as you can.</p>
    <h3>Setting up</h3>
    <p>2 or 3 players share this iPad. Pick <b>Family vs iPad</b> and <b>Team</b> for your first game. Pick <b>3 digits</b> to start.</p>
    <p>The <b>code</b> has 3 or 4 different digits, like 4 7 2. A digit can be 0.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Read the log out loud. Each line is a guess and its clue.</li>
      <li>Tap 3 or 4 different digits on the keypad.</li>
      <li>Not sure? Tap <b>Does it fit?</b> first. It asks a question, then shows the answer.</li>
      <li>Press <b>Guess</b>. The iPad gives the clue.</li>
    </ol>
    <p>The clue has two numbers. <b>🎯</b> counts right digits in the right place. <b>🔄</b> counts right digits in the wrong place. They don't say which digits. That is the puzzle.</p>
    <p>The little pegs say the same thing. A gold peg is a 🎯. A ringed peg is a 🔄. They drop in one at a time.</p>
    <p>Use the <b>Notes</b> slip. Tap a digit once to cross it out (✗ not in the code). Tap again to mark it ✓ in the code. Tap a third time to clear it. In Race, each player's notes stay folded until they tap Show.</p>
    <h3>How to win</h3>
    <p class="win">Get all 🎯 to crack the code. Team: fewer guesses is better. Race: the first to crack it wins.</p>
    <h3>Picture</h3>
    ${CB_RULES.sheet}
    <ul>
      <li><b>1 2 3 → 🎯0 🔄1.</b> One of 1, 2, 3 is in the code, but in another place.</li>
      <li><b>4 5 6 → 🎯1 🔄0.</b> One of 4, 5, 6 is in the code, in the right place.</li>
      <li><b>4 2 7 → 🎯1 🔄2.</b> 1 + 2 = 3. So 4, 2 and 7 are all in the code. Only the order is left.</li>
      <li><b>4 7 2 → 🎯3.</b> Cracked.</li>
    </ul>
    <hr>
    <h3>Other ways to play</h3>
    <ul>
      <li><b>Race</b>: you each guess in turn. The first to crack the code wins.</li>
      <li><b>One sets, others break</b>: one player makes the code in secret. The others break it.</li>
      <li>The code maker locks the code and passes the iPad. The code maker scores 1 point for each guess the others need. A give-up scores 10, or the number of guesses if that is more. Everyone makes one code. The most points wins.</li>
    </ul>
    <p>At the end, the log shows how many codes still fitted after each guess, like 5040 → 1440 → 264 → 18 → 1. The biggest drop is the guess that taught you the most.</p>
    <h3>Tips</h3>
    <ul>
      <li>A guess gets 🎯0 and 🔄0? Cross out all its digits.</li>
      <li>Do 🎯 and 🔄 add up to the code length? You have every digit. Only the order is left.</li>
      <li>A 🔄 digit is in the code somewhere else. Try it in a new place.</li>
      <li>Change one digit at a time. Watch how the clue changes.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>Play Team and let the child make the final call on each guess. In Race, the adult can play without the Notes strip and without Does it fit?</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Allow a digit twice, like 3 3 7 1. Play on paper. Is it harder?</li>
      <li>Use letters instead, and make the code a real 4-letter word.</li>
    </ul>
    <h3>Fun fact</h3>
    <p>This is an old pencil-and-paper game. With 4 different digits there are 5,040 codes. Careful thinkers crack one in under 10 guesses. It was one of the first games written for computers, over 50 years ago.</p>`,

  mount(root) {
    const { h } = TD;
    const KEY = 'codebreaker:game', OKEY = 'codebreaker:opts';
    let S = null;
    let alive = true;
    let guideAsk = false, guideCard = null;
    // Close a running guide or its offer card without marking anything as seen.
    const endGuide = () => { if (guideCard) { guideCard.remove(); guideCard = null; } if (TD.guideCancel) TD.guideCancel(); };
    const opts = Object.assign({ mode: 'ipad', style: 'team', len: 4 }, TD.store.get(OKEY, {}));
    injectCss();

    const save = () => { if (S) TD.store.set(KEY, S); };
    const P = (i) => S.players[i];
    const score = (sec, g) => {
      let b = 0, c = 0;
      for (let i = 0; i < g.length; i++) { if (sec[i] === g[i]) b++; else if (sec.includes(g[i])) c++; }
      return { b, c };
    };
    const randomCode = (len) => TD.shuffle([...'0123456789']).slice(0, len).join('');
    let allCache = {};
    const allCodes = (len) => {
      if (allCache[len]) return allCache[len];
      const out = [];
      const rec = (pre) => {
        if (pre.length === len) { out.push(pre); return; }
        for (const d of '0123456789') if (!pre.includes(d)) rec(pre + d);
      };
      rec('');
      return (allCache[len] = out);
    };
    const fitsAll = (cand) => S.guesses.every((q) => { const s = score(cand, q.g); return s.b === q.b && s.c === q.c; });
    const spaced = (code) => [...code].join(' ');

    // ---------- setup ----------
    function setup() {
      alive = true;
      endGuide();
      TD.clear(root);
      const saved = TD.store.get(KEY, null);
      if (saved && saved.v === 1 && (saved.phase === 'enter' || saved.phase === 'break' || saved.phase === 'roundover') && Array.isArray(saved.players)) {
        root.appendChild(h('div', { class: 'card cb-resume mb' },
          h('h2', null, 'A game is saved'),
          h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + ' · ' + saved.guesses.length + ' guess' + (saved.guesses.length === 1 ? '' : 'es') + ' so far' +
            (saved.phase === 'break' && saved.players[saved.turn] ? ' · ' + saved.players[saved.turn].name + ' to guess' : '')),
          h('div', { class: 'row mt' },
            h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game'))));
      }
      const extra = h('div', { class: 'cb-opts' });
      const seg = (items, key) => h('div', { class: 'seg' }, items.map(([v, label]) => h('button', {
        class: 'seg-btn' + (opts[key] === v ? ' on' : ''),
        onclick: () => { opts[key] = v; TD.store.set(OKEY, opts); drawOpts(); },
      }, label)));
      const drawOpts = () => {
        TD.clear(extra);
        extra.appendChild(h('h3', null, 'Who makes the code?'));
        extra.appendChild(seg([['ipad', '🤖 Family vs iPad'], ['set', '🙈 One sets, others break']], 'mode'));
        if (opts.mode === 'ipad') {
          extra.appendChild(h('h3', { class: 'mt' }, 'How do you play?'));
          extra.appendChild(seg([['team', '🤝 Team'], ['race', '🏁 Race']], 'style'));
          extra.appendChild(h('p', { class: 'muted small' }, opts.style === 'team'
            ? 'Take turns and think together. Count how many guesses the team needs.'
            : 'Take turns guessing. Everyone sees every clue. The first to crack it wins.'));
        } else {
          extra.appendChild(h('p', { class: 'muted small' }, 'Each player makes a code once. The code maker scores a point for every guess the others need.'));
        }
        extra.appendChild(h('h3', { class: 'mt' }, 'Code length'));
        extra.appendChild(seg([[3, '3 digits (easier)'], [4, '4 digits']], 'len'));
        const gd = h('input', { type: 'checkbox', style: 'width:24px;height:24px;accent-color:var(--leaf);flex:none' });
        gd.checked = guideAsk;
        gd.addEventListener('change', () => { guideAsk = gd.checked; });
        extra.appendChild(h('label', { style: 'display:flex;align-items:center;gap:10px;font-weight:700;min-height:44px;cursor:pointer;margin-top:10px' }, gd, h('span', null, '👋 Show me how: start with a guided first guess')));
      };
      drawOpts();
      TD.playerSetup(root, { id: 'codebreaker', min: 2, max: 3, title: "Who's breaking codes?", extra }, startNew);
    }

    function startNew(players) {
      S = {
        v: 1, players, mode: opts.mode, style: opts.style, len: opts.len,
        round: 0, scores: players.map(() => 0), notes: {},
        secret: '', guesses: [], turn: 0, setter: -1, phase: 'break',
      };
      startRound();
    }

    function startRound() {
      S.guesses = []; S.notes = {};
      if (S.mode === 'ipad') {
        S.secret = randomCode(S.len); S.setter = -1; S.turn = 0; S.phase = 'break';
        save(); renderBreak();
      } else {
        S.setter = S.round; S.secret = ''; S.phase = 'enter';
        S.turn = nextBreaker(S.setter);
        save(); goEnter();
      }
    }

    function resume() {
      if (S.phase === 'enter') goEnter();
      else if (S.phase === 'roundover') renderEnd();
      else renderBreak();
    }

    const nextBreaker = (from) => {
      for (let k = 1; k <= S.players.length; k++) {
        const j = (from + k) % S.players.length;
        if (j !== S.setter) return j;
      }
      return from;
    };

    // ---------- shared widgets ----------
    let popSlot = -1, shownLog = -1; // animate only what just changed
    function safePanel(entry, len, label, open) {
      const slots = h('div', { class: 'cb-slots' });
      const pop = popSlot; popSlot = -1;
      for (let i = 0; i < len; i++) {
        const d = entry[i];
        slots.appendChild(h('div', { class: 'cb-slot' + (d != null ? ' set' : '') + (i === pop ? ' pop' : '') }, d != null ? d : ''));
      }
      return h('div', { class: 'cb-safe' + (open ? ' open' : '') },
        h('div', { class: 'cb-safe-top' }, h('span', { class: 'cb-lock' }, open ? '🔓' : '🔐'), h('span', null, label)),
        slots);
    }

    function keypad(entry, len, onChange, submit) {
      const pad = h('div', { class: 'cb-pad' });
      const key = (d) => h('button', {
        class: 'cb-key', disabled: entry.includes(d) || entry.length >= len,
        onclick: () => { entry.push(d); popSlot = entry.length - 1; if (TD.sound) TD.sound('tap'); onChange(); },
      }, d);
      ['1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach((d) => pad.appendChild(key(d)));
      pad.appendChild(h('button', {
        class: 'cb-key back', disabled: !entry.length, 'aria-label': 'Delete',
        onclick: () => { entry.pop(); onChange(); },
      }, '⌫'));
      pad.appendChild(key('0'));
      pad.appendChild(h('button', { class: 'cb-key go', disabled: entry.length < len, onclick: submit.fn }, submit.label));
      return pad;
    }

    // ---------- code maker enters a secret ----------
    async function goEnter() {
      const p = P(S.setter);
      TD.clear(root);
      root.appendChild(h('div', { class: 'card center cb-wait' }, h('div', { class: 'cb-wait-emoji' }, '🔐'), h('p', null, p.name + ' is making a code.')));
      await TD.passTo(p, 'Make up a secret code. Everyone else, look away.');
      if (!alive) return;
      renderEnter();
    }

    function renderEnter() {
      const p = P(S.setter);
      const entry = [];
      const paint = () => {
        TD.clear(root);
        const banner = TD.turnBanner();
        banner.set(p, p.name + ': make a secret code');
        const full = entry.length === S.len;
        root.appendChild(h('div', { class: 'cb-enter' },
          banner,
          safePanel(entry, S.len, 'Your secret code'),
          h('p', { class: 'cb-status' }, full
            ? 'Remember it, but don\'t say it. Press Lock.'
            : 'Choose ' + S.len + ' different digits. 0 is allowed.'),
          keypad(entry, S.len, paint, { label: '🔒 Lock', fn: lock }),
          h('div', { class: 'row center' },
            h('button', { class: 'btn ghost', onclick: () => { entry.length = 0; entry.push(...randomCode(S.len)); TD.beep('tick'); paint(); } }, '🎲 Pick one for me'))));
      };
      function lock() {
        S.secret = entry.join(''); S.phase = 'break';
        save(); TD.beep('good');
        // Nothing secret is on screen any more, so no second cover: a short card, then the breakers start.
        TD.clear(root);
        const first = P(S.turn);
        root.appendChild(h('div', { class: 'card center cb-wait cb-locked-card' }, h('div', { class: 'cb-wait-emoji' }, '🔒'),
          h('h2', null, 'Code locked'),
          h('p', null, 'Pass the iPad to ' + first.name + '. ' + first.name + ' guesses first.'),
          h('button', { class: 'btn primary big', onclick: () => { if (alive) renderBreak(); } }, 'Start breaking')));
      }
      paint();
    }

    // ---------- breaking ----------
    function renderBreak() {
      const entry = [];
      let fitStep = 0;      // 0 = button, 1 = question shown, 2 = answer shown
      let undoArmed = false, giveArmed = false;
      let msg = '';
      let cracked = null;   // the winning guess while the crack plays on the safe
      const race = S.mode === 'ipad' && S.style === 'race';
      const notesKey = () => (race ? 'p' + S.turn : 'team');
      const notes = () => (S.notes[notesKey()] = S.notes[notesKey()] || Array(10).fill(0));
      // Notes fold away in Race (they are one player's private thinking) and on phones (room for the log).
      // In Race they fold again at every new turn.
      let notesOpen = false, notesTurn = -1;
      const phone = () => window.innerWidth <= 520;

      function submit() {
        if (entry.length < S.len) return;
        const g = entry.join('');
        const { b, c } = score(S.secret, g);
        S.guesses.push({ p: S.turn, g, b, c });
        entry.length = 0; fitStep = 0; undoArmed = false; giveArmed = false;
        if (b === S.len) {
          // Cracked: the result is saved at once. The safe opens with the code in it and the banner names the
          // breaker; the pegs drop, the row lights, then the end screen. The whole crack is capped at 1.6 s.
          S.phase = 'solved'; save();
          endState();
          cracked = { g, p: P(S.turn) };
          root.classList.add('cb-locked');
          paint();
          if (TD.sound) TD.sound('chime');
          let done = false;
          const finish = () => {
            if (done || !alive) return; done = true;
            if (TD.fx && TD.fx.busy()) TD.fx.skip();
            root.classList.remove('cb-locked'); endShow();
          };
          runPegs().then(() => {
            if (!alive || done) return null;
            const rowEl = root.querySelector('.cb-row.newest');
            if (rowEl) rowEl.classList.add('win');
            const row = rowEl && rowEl.querySelector('.cb-g');
            if (row && TD.fx) {
              TD.fx.glowLine(row.children, '#2a9d8f', {});
              TD.fx.burst(root.querySelector('.cb-safe') || row, '#2a9d8f', { n: 14, spread: 70 });
            }
            return TD.fx ? TD.fx.wait(700) : null;
          }).then(finish);
          setTimeout(finish, TD.fx && !TD.fx.still() ? 1600 : 300);
          return;
        }
        msg = '';
        S.turn = S.mode === 'set' ? nextBreaker(S.turn) : (S.turn + 1) % S.players.length;
        save(); paint(); runPegs();
      }

      function paint() {
        TD.clear(root);
        const p = P(S.turn);
        const banner = TD.turnBanner();
        if (cracked) banner.set(cracked.p, 'Cracked by ' + cracked.p.name + '!');
        else banner.set(p, p.name + "'s guess" + (S.mode === 'set' ? ' · ' + P(S.setter).name + "'s code" : ''));
        const play = h('div', { class: 'cb-play' + (S.mode === 'set' ? ' scored' : '') });
        play.appendChild(h('div', { class: 'cb-banner' }, banner));
        if (S.mode === 'set') {
          const sb = TD.scorebar(S.players); sb.classList.add('cb-score'); sb.update(S.scores, S.setter);
          play.appendChild(sb);
        }

        // safe + status
        const full = entry.length === S.len;
        let status = msg || (full ? 'Ready. Press Guess, or tap Does it fit? first.' : entry.length ? 'Tap ' + (S.len - entry.length) + ' more digit' + (S.len - entry.length === 1 ? '' : 's') + '. All different.' : 'Tap ' + S.len + ' different digits on the keypad.');
        if (cracked) status = 'All ' + S.len + ' digits in the right place.';
        const statusEl = fitStep ? null : h('div', { class: 'cb-status' }, status);
        const fitBox = h('div', { class: 'cb-fit' });
        let badRow = -1;
        if (full && S.guesses.length) {
          if (fitStep === 0) fitBox.appendChild(h('button', { class: 'btn ghost cb-fitbtn', onclick: () => { fitStep = 1; paint(); } }, '🧐 Does it fit?'));
          else {
            fitBox.appendChild(h('p', null, 'Check each line in the log. If ' + spaced(entry.join('')) + ' were the code, would every old guess get the same 🎯 and 🔄?'));
            if (fitStep === 1) fitBox.appendChild(h('button', { class: 'btn ghost cb-fitbtn', onclick: () => { fitStep = 2; paint(); } }, 'Show me the answer'));
            else { const a = fitAnswer(entry.join('')); badRow = a.bad; fitBox.appendChild(a.el); }
          }
        }
        const safe = cracked ? safePanel([...cracked.g], S.len, 'Cracked!', true)
          : safePanel(entry, S.len, 'Your guess at ' + (S.mode === 'set' ? P(S.setter).name + "'s code" : "the iPad's code"));
        play.appendChild(h('div', { class: 'cb-top' }, safe, h('div', { class: 'cb-under' }, statusEl, fitBox)));

        // notes strip: paper chips, so they don't look like a second keypad
        const n = notes();
        if (race && notesTurn !== S.turn) { notesOpen = false; notesTurn = S.turn; }
        const fold = race || phone();
        const marked = n.filter((x) => x).length;
        const who = notesKey() === 'team' ? 'Notes' : p.name + "'s notes";
        const strip = h('div', { class: 'cb-strip' + (fold && !notesOpen ? ' folded' : '') });
        if (fold && !notesOpen) {
          strip.appendChild(h('button', { class: 'btn ghost cb-notesbtn', onclick: () => { notesOpen = true; TD.beep('tick'); paint(); } },
            '📝 ' + who + ': ' + (marked ? marked + ' marked' : 'none yet') + ' · Show'));
        } else {
          strip.appendChild(h('div', { class: 'cb-strip-label' },
            h('span', null, who + ' · tap: ✗ not in code · again: ✓ in code · again: clear'),
            fold ? h('button', { class: 'cb-hide', onclick: () => { notesOpen = false; paint(); } }, 'Hide') : null));
          strip.appendChild(h('div', { class: 'cb-digits' }, [...'0123456789'].map((d, i) => h('button', {
            class: 'cb-dg s' + n[i], 'aria-label': 'Note for digit ' + d + (n[i] === 1 ? ': not in code' : n[i] === 2 ? ': in code' : ''),
            onclick: () => { n[i] = (n[i] + 1) % 3; save(); TD.beep('tick'); paint(); },
          }, d))));
        }
        play.appendChild(strip);

        // keypad
        play.appendChild(h('div', { class: 'cb-padwrap' }, keypad(entry, S.len, () => { msg = ''; fitStep = 0; paint(); }, { label: 'Guess', fn: submit })));

        // tools (armed labels stay short so the row does not wrap under the finger)
        const last = S.guesses[S.guesses.length - 1];
        play.appendChild(h('div', { class: 'cb-tools' },
          h('button', { class: 'btn ghost', onclick: showTips }, '💡 How to think'),
          last ? h('button', { class: 'btn ghost' + (undoArmed ? ' armed' : ''), onclick: () => {
            if (!undoArmed) { undoArmed = true; paint(); return; }
            if (TD.fx && TD.fx.busy()) TD.fx.skip();
            S.guesses.pop(); S.turn = last.p; undoArmed = false; msg = 'Took back ' + P(last.p).name + "'s guess " + spaced(last.g) + '.';
            shownLog = S.guesses.length;
            save(); paint();
          } }, undoArmed ? '↶ Tap again' : '↶ Take back') : null,
          h('button', { class: 'btn ghost' + (giveArmed ? ' armed' : ''), onclick: () => {
            if (!giveArmed) { giveArmed = true; paint(); return; }
            if (TD.fx && TD.fx.busy()) TD.fx.skip();
            S.phase = 'gaveup'; save(); endRound();
          } }, giveArmed ? '🏳️ Tap again' : '🏳️ Give up')));

        // log
        play.appendChild(logPanel(false, badRow));
        root.appendChild(play);
        if (badRow >= 0) requestAnimationFrame(() => {
          const r = root.querySelector('.cb-row.bad'), l = r && r.parentNode;
          if (l && (r.offsetTop < l.scrollTop || r.offsetTop + r.offsetHeight > l.scrollTop + l.clientHeight)) l.scrollTop = Math.max(0, r.offsetTop - 8);
        });
      }
      // Guided first guess: tap the digits, press Guess, then read the real clue on the new log row.
      if (!S.guesses.length && S.phase === 'break') {
        const digits = '1234'.slice(0, S.len).split('');
        const clueText = () => {
          const q = S.guesses[0];
          if (!q) return 'Each 🎯 peg is a right digit in the right place. Each 🔄 peg is a right digit in the wrong place.';
          const { b, c } = q;
          const what = b + c === 0 ? 'none of these digits is in the code. Cross them all out in the notes.'
            : (b ? (b === 1 ? 'one of these digits is' : b + ' of these digits are') + ' in the code in the right place' : '') + (b && c ? ', and ' : '') +
              (c ? (c === 1 ? (b ? 'one more is' : 'one of these digits is') : c + (b ? ' more are' : ' of these digits are')) + ' in the code in another place' : '') + '. The clue never says which digits.';
          const next = S.players.length > 1 ? ' Your go, ' + P(S.turn).name + '.' : '';
          return spaced(q.g) + ' got 🎯' + b + ' 🔄' + c + ': ' + what + next;
        };
        const steps = () => [
          { target: () => root.querySelector('.cb-pad'), wait: 250, until: () => entry.length >= S.len,
            text: 'A guess is ' + S.len + ' different digits. Tap ' + digits.join(', ') + ' on the keypad.' },
          { target: () => root.querySelector('.cb-key.go'), wait: 900, until: () => S.guesses.length > 0, text: 'Now tap Guess.' },
          { target: () => root.querySelector('.cb-row.newest'), next: true, get text() { return clueText(); } },
        ];
        if (guideAsk) { guideAsk = false; setTimeout(() => TD.guide(steps(), { id: 'codebreaker' }), 300); }
        else guideCard = TD.offerGuide('codebreaker', () => { guideCard = null; TD.guide(steps(), { id: 'codebreaker' }); }) || null;
      }

      // Returns { el, bad }: bad is the index of the first log line the candidate breaks (outlined in the log), or -1.
      function fitAnswer(cand) {
        for (let i = 0; i < S.guesses.length; i++) {
          const q = S.guesses[i], s = score(cand, q.g);
          if (s.b !== q.b || s.c !== q.c) {
            return { bad: i, el: h('p', { class: 'cb-no' }, '❌ It doesn\'t fit guess ' + (i + 1) + ' (' + P(q.p).name + "'s " + spaced(q.g) + ', outlined in red). That guess would get 🎯' + s.b + ' 🔄' + s.c + ', not 🎯' + q.b + ' 🔄' + q.c + '.') };
          }
        }
        const left = allCodes(S.len).filter(fitsAll).length;
        return { bad: -1, el: h('p', { class: 'cb-yes' }, '✅ It fits every clue so far. ' + (left === 1 ? 'It is the only code that does.' : left + ' codes still fit all the clues.')) };
      }
      paint();
    }

    // How many codes still fitted the clues after each guess (end screen: which guess taught the most?).
    const fitCounts = () => {
      const all = allCodes(S.len), out = [];
      let pool = all;
      S.guesses.forEach((q) => { pool = pool.filter((c) => { const s = score(c, q.g); return s.b === q.b && s.c === q.c; }); out.push(pool.length); });
      return out;
    };
    function logPanel(reveal, badRow) {
      const box = h('div', { class: 'cb-log' });
      const left = reveal ? fitCounts() : null;
      box.appendChild(h('div', { class: 'cb-log-head' }, h('span', null, 'Log'), h('span', { class: 'muted' }, S.guesses.length + ' guess' + (S.guesses.length === 1 ? '' : 'es'))));
      if (!S.guesses.length) box.appendChild(h('p', { class: 'muted small cb-empty' }, 'No guesses yet. Any guess is a good start: every clue teaches you something.'));
      const list = h('div', { class: 'cb-log-list' });
      const fresh = S.guesses.length > shownLog;
      shownLog = S.guesses.length;
      for (let i = S.guesses.length - 1; i >= 0; i--) {
        const q = S.guesses[i], pl = P(q.p);
        const win = q.b === S.len;
        // feedback pegs: one solid peg per 🎯, one ringed peg per 🔄, empty holes for the rest
        const pegs = [];
        for (let k = 0; k < S.len; k++) pegs.push(h('i', { class: 'pg' + (k < q.b ? ' b' : k < q.b + q.c ? ' c' : '') }));
        const bN = h('b', { class: 'cb-n' }, String(q.b)), cN = h('b', { class: 'cb-n' }, String(q.c));
        const newest = i === S.guesses.length - 1;
        // A winning row turns green only after its pegs have dropped (the crack adds it).
        const holdWin = win && newest && fresh && !reveal;
        list.appendChild(h('div', { class: 'cb-row' + (newest ? ' newest' + (fresh ? ' anim' : '') : '') + (win && !holdWin ? ' win' : '') + (i === badRow ? ' bad' : '') },
          h('span', { class: 'cb-num' }, String(i + 1)),
          h('span', { class: 'cb-who', style: '--pc:' + pl.color }, pl.name),
          h('span', { class: 'cb-g' }, [...q.g].map((d) => h('i', null, d))),
          h('span', { class: 'cb-pegs', 'aria-hidden': 'true' }, pegs),
          h('span', { class: 'cb-clue' },
            h('span', { class: 'cb-b' }, '🎯 ', bN),
            h('span', { class: 'cb-c' }, '🔄 ', cN)),
          left ? h('span', { class: 'cb-left', title: 'Codes that still fitted after this guess' }, '→ ' + left[i]) : null));
        if (newest && fresh && !reveal) {
          const drop = pegs.slice(0, q.b + q.c);
          if (TD.fx && !TD.fx.still() && drop.length) { drop.forEach((pg) => { pg.style.visibility = 'hidden'; }); bN.textContent = '0'; cN.textContent = '0'; }
          pendingPegs = { drop, bN, cN, q };
        }
      }
      box.appendChild(list);
      // While the log is short, its spare room on the iPad explains the clue (hidden on phones).
      if (!reveal && S.guesses.length < 3) box.appendChild(h('div', { class: 'cb-legend' },
        h('p', null, h('span', { class: 'cb-b' }, '🎯'), ' a right digit in the right place (gold peg).'),
        h('p', null, h('span', { class: 'cb-c' }, '🔄'), ' a right digit in the wrong place (ringed peg).'),
        h('p', { class: 'muted' }, 'Example: code 4 7 2, guess 4 2 9 gets 🎯1 (the 4) and 🔄1 (the 2).')));
      return box;
    }

    // The newest clue's pegs drop in one by one and the 🎯 / 🔄 numbers count up with them (about 0.7 s).
    let pendingPegs = null;
    function runPegs() {
      const a = pendingPegs; pendingPegs = null;
      if (!a) return Promise.resolve();
      const { drop, bN, cN, q } = a;
      const fin = () => { drop.forEach((pg) => { pg.style.visibility = ''; }); bN.textContent = String(q.b); cN.textContent = String(q.c); };
      if (!TD.fx || TD.fx.still() || !drop.length) { fin(); return Promise.resolve(); }
      let b = 0, c = 0;
      // pegs start 110 ms apart and overlap: 4 pegs take about 0.65 s
      const steps = [120], moves = [];
      drop.forEach((pg, k) => {
        if (k) steps.push(110);
        steps.push(() => {
          if (!pg.isConnected) return null;
          pg.style.visibility = '';
          const isB = pg.classList.contains('b');
          if (isB) bN.textContent = String(++b); else cN.textContent = String(++c);
          const w = TD.fx.where(pg);
          moves.push(TD.fx.move(pg, null, { from: { x: w.x, y: w.y - 22 }, duration: 0.2, lift: 1, sound: isB ? 'place' : 'tap' }));
          return null;
        });
      });
      return TD.fx.sequence(steps).then(() => Promise.all(moves)).then(fin);
    }

    function showTips() {
      const ov = h('div', { class: 'cb-tips-ov', onclick: (e) => { if (e.target === ov) ov.remove(); } },
        h('div', { class: 'cb-tips card' },
          h('h2', null, '💡 How to think'),
          h('ul', null,
            h('li', null, 'If a guess gets 0 🎯 and 0 🔄, cross out all those digits.'),
            h('li', null, 'Add 🎯 and 🔄. If they make ' + S.len + ', you have every digit. Only the order is left.'),
            h('li', null, 'A 🔄 digit is in the code, but somewhere else. Try it in a new place.'),
            h('li', null, 'Change one digit at a time. If the clue changes, that digit made the difference.'),
            h('li', null, 'Before you press Guess, ask: would my guess get the same clues as every line in the log?')),
          h('button', { class: 'btn primary wide', onclick: () => ov.remove() }, 'Back to the code')));
      root.appendChild(ov);
    }

    // ---------- end of a round / game ----------
    // endState() records the round (and saves); endShow() shows the end screen. A cracked code runs the board's
    // motion between the two, so a reload in that moment still finds the round finished.
    function endRound() { endState(); endShow(); }
    function endState() {
      if (S.ended === S.round + ':' + S.guesses.length) return;
      S.ended = S.round + ':' + S.guesses.length;
      const n = S.guesses.length;
      const solved = S.phase === 'solved';
      S.cracked = solved;
      if (S.mode === 'set') {
        const pts = solved ? n : Math.max(10, n);
        S.scores[S.setter] += pts;
        S.lastPts = pts;
        S.round++;
        S.phase = S.round >= S.players.length ? 'over' : 'roundover';
      }
      save();
    }
    function endShow() {
      const n = S.guesses.length;
      const solved = !!S.cracked;
      const last = S.guesses[n - 1];
      renderEnd();
      if (S.mode === 'set') {
        const maker = P(S.setter), pts = S.lastPts;
        if (S.phase === 'over') finalOver();
        // The card is the code maker's: their colour, their points.
        else TD.celebrate(solved ? P(last.p).name + ' cracked ' + maker.name + "'s code" : 'The code was ' + spaced(S.secret),
          solved ? 'On guess ' + n + '. ' + maker.name + ' scores ' + pts + ' (1 point per guess).'
            : 'Nobody cracked it. ' + maker.name + ' scores ' + pts + ' (10 for a give-up, or 1 per guess if that is more).', maker.color);
        return;
      }
      // Race: the breaker who cracks it wins (a give-up has no winner). Team play is shared, so it keeps no tally.
      const race = S.style === 'race' ? { winner: solved ? P(last.p) : null, players: S.players } : {};
      if (!solved) TD.gameOver(Object.assign({ title: 'The code was ' + spaced(S.secret), sub: 'After ' + n + ' guesses. Look back at the log: which clue was the hardest to use?', color: '#1f4e5f' }, race));
      else if (S.style === 'race') TD.gameOver(Object.assign({ title: P(last.p).name + ' cracked it!', sub: 'The code was ' + spaced(S.secret) + ', found on guess ' + n + '.', color: P(last.p).color }, race));
      else TD.gameOver({ title: 'Cracked in ' + n + ' guesses', sub: 'The code was ' + spaced(S.secret) + '. ' + P(last.p).name + ' made the last guess.', color: '#2a9d8f', coop: true });
    }

    function finalOver() {
      const best = Math.max(...S.scores);
      const winners = S.players.filter((_, i) => S.scores[i] === best);
      const title = winners.length > 1 ? 'A tie: ' + winners.map((p) => p.name).join(' and ') : winners[0].name + ' wins!';
      TD.gameOver({ title, sub: 'The hardest code to crack scored ' + best + ' points.', color: winners[0].color, winner: winners.length > 1 ? winners : winners[0], players: S.players });
    }

    function renderEnd() {
      TD.clear(root);
      const solved = !!S.cracked;
      const banner = TD.turnBanner();
      const last = S.guesses[S.guesses.length - 1];
      if (S.mode === 'set' && S.phase === 'over') {
        const best = Math.max(...S.scores), win = S.players.filter((_, i) => S.scores[i] === best);
        banner.set(win.length > 1 ? null : win[0], win.length > 1 ? 'A tie on ' + best + ' points' : win[0].name + ' wins with ' + best + ' points');
      } else if (solved && last) banner.set(P(last.p), P(last.p).name + ' cracked the code');
      else banner.set(null, 'The code was not cracked');
      root.appendChild(banner);
      if (S.mode === 'set') {
        const sb = TD.scorebar(S.players); sb.update(S.scores, -1); root.appendChild(sb);
      }
      const wrap = h('div', { class: 'cb-end' });
      const counts = fitCounts();
      wrap.appendChild(h('div', { class: 'cb-endtop' }, safePanel([...S.secret], S.len, 'The secret code', solved),
        h('p', { class: 'cb-status' }, S.guesses.length + ' guess' + (S.guesses.length === 1 ? '' : 'es') + ' in the log.'),
        counts.length ? h('div', { class: 'cb-funnel' },
          h('p', null, 'Codes that still fitted after each guess:'),
          h('p', { class: 'cb-chain' }, [allCodes(S.len).length].concat(counts).join(' → ')),
          h('p', { class: 'muted small' }, 'The biggest drop is the guess that taught you the most.')) : null));
      wrap.appendChild(logPanel(true));
      root.appendChild(wrap);
      const players = S.players;
      const btns = h('div', { class: 'row center' });
      if (S.mode === 'set' && S.phase === 'roundover') {
        btns.appendChild(h('button', { class: 'btn primary big', onclick: () => startRound() }, 'Next round: ' + P(S.round).name + ' makes a code'));
      } else {
        btns.appendChild(h('button', { class: 'btn primary big', onclick: () => { TD.store.del(KEY); startNew(players.slice(1).concat(players[0])); } }, 'Play again'));
        btns.appendChild(h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); S = null; setup(); } }, 'Change players'));
      }
      root.appendChild(h('div', { class: 'game-over mt' }, btns));
    }

    function injectCss() {
      if (document.getElementById('css-codebreaker')) return;
      const css = `
.game-codebreaker .cb-wait { max-width: 520px; margin: 40px auto; }
.game-codebreaker .cb-wait-emoji { font-size: 3.5rem; }
.game-codebreaker .cb-resume { max-width: 520px; margin-left: auto; margin-right: auto; }
.game-codebreaker .cb-opts h3 { margin-top: 4px; }
.game-codebreaker .cb-opts .seg { margin-bottom: 6px; }

.game-codebreaker .cb-safe {
  position: relative; border-radius: 18px; padding: 10px 14px 14px;
  background: linear-gradient(160deg, #4a5b68, #2b3944 55%, #1d2830);
  box-shadow: 0 5px 0 #141c22, 0 10px 18px rgba(20,28,34,.3), inset 0 2px 0 rgba(255,255,255,.18);
}
.game-codebreaker .cb-safe::before, .game-codebreaker .cb-safe::after {
  content: ''; position: absolute; top: 10px; width: 10px; height: 10px; border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fbe7b0, #b9860f 70%);
}
.game-codebreaker .cb-safe::before { left: 10px; }
.game-codebreaker .cb-safe::after { right: 10px; }
.game-codebreaker .cb-safe-top { display: flex; align-items: center; justify-content: center; gap: 8px; color: #d8e2e8; font-weight: 800; font-size: .9rem; margin-bottom: 8px; }
.game-codebreaker .cb-lock { font-size: 1.1rem; }
.game-codebreaker .cb-slots { display: flex; justify-content: center; gap: 10px; }
.game-codebreaker .cb-slot {
  width: 64px; height: 76px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
  font-size: 2.6rem; font-weight: 900; color: #fff; font-variant-numeric: tabular-nums;
  background: linear-gradient(180deg, #121a20, #26333d 45%, #121a20);
  box-shadow: inset 0 3px 6px rgba(0,0,0,.6), 0 0 0 3px #b9860f, 0 0 0 5px #6b4a00;
}
.game-codebreaker .cb-slot:not(.set)::after { content: ''; width: 26px; height: 4px; border-radius: 3px; background: rgba(255,255,255,.25); margin-top: 40px; }
.game-codebreaker .cb-slot.pop { animation: cb-flip .28s ease-out; }
@keyframes cb-flip { 0% { transform: rotateX(80deg); opacity: .2; } 100% { transform: rotateX(0); opacity: 1; } }

.game-codebreaker .cb-status { text-align: center; font-weight: 700; min-height: 1.5em; margin: 8px 0 0; font-size: .98rem; }
.game-codebreaker .cb-fit { text-align: center; }
.game-codebreaker .cb-fit p { font-size: .95rem; margin-top: 6px; }
.game-codebreaker .cb-fitbtn { min-height: 44px; padding: 6px 14px; margin-top: 6px; }
.game-codebreaker .cb-yes { color: #145c41; font-weight: 800; }
.game-codebreaker .cb-no { color: #8a2d0e; font-weight: 800; }

/* notes: paper chips on a lined slip, so they don't read as a second keypad */
.game-codebreaker .cb-strip { background: #fffaf0; border: 2px dashed #e0d3b8; border-radius: 14px; padding: 6px 8px 8px; }
.game-codebreaker .cb-strip.folded { background: none; border: 0; padding: 0; }
.game-codebreaker .cb-notesbtn { width: 100%; min-height: 44px; padding: 6px 12px; font-size: .95rem; justify-content: flex-start; }
.game-codebreaker .cb-strip-label { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-weight: 700; font-size: .8rem; color: var(--muted); margin-bottom: 4px; }
.game-codebreaker .cb-hide { border: 0; background: none; font-weight: 800; color: #3d4b55; text-decoration: underline; min-height: 32px; padding: 0 4px; font-size: .9rem; }
.game-codebreaker .cb-digits { display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px; }
.game-codebreaker .cb-dg {
  position: relative; min-height: 40px; border-radius: 8px; border: 1.5px dashed #cdbd9c; background: #fffdf6;
  font-weight: 800; font-size: 1.05rem; color: #5a4a2a; padding: 0; font-family: inherit;
}
.game-codebreaker .cb-dg.s1 { background: #f1ebe0; color: #a39a8c; border-style: solid; }
.game-codebreaker .cb-dg.s1::after { content: ''; position: absolute; left: 18%; right: 18%; top: 50%; height: 3px; background: #c0392b; transform: rotate(-35deg); border-radius: 2px; }
.game-codebreaker .cb-dg.s2 { background: #e3f4ec; border: 2px solid #2a9d8f; color: #145c41; }
.game-codebreaker .cb-dg.s2::after { content: '✓'; position: absolute; top: -2px; right: 2px; font-size: .7rem; color: #145c41; }
.game-codebreaker .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; box-shadow: 0 3px 0 #a73a18; }
.game-codebreaker .cb-row.bad { outline: 3px solid #c0392b; outline-offset: -3px; background: #fde4dc; }
.game-codebreaker .cb-left { flex: none; font-size: .8rem; font-weight: 800; color: #5b6770; min-width: 3.4em; text-align: right; }
.game-codebreaker .cb-legend { border-top: 1px dashed var(--line); margin-top: auto; padding: 10px 4px 2px; font-size: .92rem; }
.game-codebreaker .cb-legend p { margin: 4px 0; font-weight: 600; }
.game-codebreaker .cb-funnel { text-align: center; margin-top: 8px; }
.game-codebreaker .cb-funnel p { margin: 2px 0; }
.game-codebreaker .cb-chain { font-weight: 900; font-size: 1.1rem; font-variant-numeric: tabular-nums; }
/* the crack: the safe opens with the code in it */
.game-codebreaker .cb-safe.open { background: linear-gradient(160deg, #3f8f84, #2a6f66 55%, #1d4f49); transform-origin: 0 50%; animation: cb-swing .45s ease-out; }
.game-codebreaker .cb-safe.open .cb-slot { box-shadow: inset 0 3px 6px rgba(0,0,0,.5), 0 0 0 3px #f2c94c, 0 0 0 5px #8a6100; }
@keyframes cb-swing { 0% { transform: perspective(700px) rotateY(0); } 45% { transform: perspective(700px) rotateY(-22deg); } 100% { transform: perspective(700px) rotateY(0); } }
@media (prefers-reduced-motion: reduce) { .game-codebreaker .cb-safe.open { animation: none; } }
.game-codebreaker .cb-locked-card .btn { margin-top: 10px; }

.game-codebreaker .cb-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.game-codebreaker .cb-key {
  min-height: 54px; border-radius: 16px; border: 0; font-size: 1.7rem; font-weight: 900; color: var(--ink);
  background: linear-gradient(180deg, #ffffff, #f1ebdf); box-shadow: 0 4px 0 #cfc4b0, inset 0 1px 0 #fff;
  transition: transform .05s;
}
.game-codebreaker .cb-key:active { transform: translateY(3px); box-shadow: 0 1px 0 #cfc4b0; }
.game-codebreaker .cb-key:disabled { opacity: .35; }
.game-codebreaker .cb-key.back { background: linear-gradient(180deg, #f6efe2, #e6dccb); font-size: 1.4rem; }
.game-codebreaker .cb-key.go { background: linear-gradient(180deg, #3bb3a4, #2a9d8f); color: #fff; font-size: 1.2rem; box-shadow: 0 4px 0 #1d6f65; }

.game-codebreaker .cb-tools { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
@media (max-width: 759px) { .game-codebreaker .cb-legend { display: none; } }
.game-codebreaker .cb-tools .btn { min-height: 44px; padding: 6px 12px; font-size: .92rem; }

.game-codebreaker .cb-log { background: #fffdf8; border: 2px solid var(--line); border-radius: 16px; padding: 8px 10px; display: flex; flex-direction: column; min-height: 0; }
.game-codebreaker .cb-log-head { display: flex; justify-content: space-between; font-weight: 800; margin-bottom: 4px; }
.game-codebreaker .cb-log-list { position: relative; overflow-y: auto; -webkit-overflow-scrolling: touch; min-height: 0; flex: 1; }
.game-codebreaker .cb-empty { padding: 6px 0; }
.game-codebreaker .cb-row { display: flex; align-items: center; gap: 5px; padding: 5px 4px; border-radius: 10px; }
.game-codebreaker .cb-row + .cb-row { border-top: 1px dashed var(--line); }
.game-codebreaker .cb-row.newest { background: #fff4c9; }
.game-codebreaker .cb-row.anim { animation: cb-in .35s ease-out; }
.game-codebreaker .cb-row.win { background: #d8f0e6; }
@keyframes cb-in { 0% { transform: translateY(-8px); opacity: 0; } 100% { transform: none; opacity: 1; } }
.game-codebreaker .cb-num { width: 1.6em; text-align: right; color: var(--muted); font-weight: 800; font-size: .85rem; }
.game-codebreaker .cb-who { flex: 0 1 4.5em; min-width: 0; font-weight: 800; font-size: .9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 5px; }
.game-codebreaker .cb-who::before { content: ''; width: 10px; height: 10px; border-radius: 50%; background: var(--pc); flex: none; }
.game-codebreaker .cb-g { display: flex; gap: 3px; }
.game-codebreaker .cb-g i { font-style: normal; width: 28px; height: 32px; border-radius: 7px; display: flex; align-items: center; justify-content: center; background: #2b3944; color: #fff; font-weight: 900; font-size: 1.1rem; }
.game-codebreaker .cb-clue { margin-left: auto; display: flex; gap: 5px; }
.game-codebreaker .cb-pegs { display: grid; grid-template-columns: repeat(2, 8px); gap: 2px; flex: none; padding: 3px; border-radius: 6px; background: #e9e1d2; }
.game-codebreaker .cb-pegs .pg { display: block; width: 8px; height: 8px; border-radius: 50%; background: #cdbfa6; box-shadow: inset 0 1px 2px rgba(0,0,0,.35); }
.game-codebreaker .cb-pegs .pg.b { background: radial-gradient(circle at 35% 30%, #ffe9a0, #c9901a 70%); box-shadow: 0 1px 1px rgba(0,0,0,.35); }
.game-codebreaker .cb-pegs .pg.c { background: #fff; box-shadow: inset 0 0 0 2px #2c7a97, 0 1px 1px rgba(0,0,0,.3); }
.game-codebreaker .cb-n { font-weight: 900; }
.game-codebreaker.cb-locked .cb-play, .game-codebreaker .cb-locked .cb-play, .cb-locked .cb-play { pointer-events: none; }
.game-codebreaker .cb-b, .game-codebreaker .cb-c { border-radius: 99px; padding: 2px 9px; font-weight: 900; font-size: .95rem; white-space: nowrap; }
.game-codebreaker .cb-b { background: #fbe7b0; color: #6b4a00; }
.game-codebreaker .cb-c { background: #d6eaf2; color: #1f4e5f; }

/* layout: phone first, one column with the log taking the spare height */
.game-codebreaker .cb-play {
  display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr);
  grid-template-areas: "banner" "score" "top" "log" "strip" "pad" "tools";
  grid-template-rows: auto auto auto minmax(150px, 1fr) auto auto auto;
  height: calc(100vh - 112px); height: calc(100dvh - 112px); min-height: 600px;
}
.game-codebreaker .cb-banner { grid-area: banner; }
.game-codebreaker .cb-banner .turn { margin: 0; }
.game-codebreaker .cb-score { grid-area: score; margin: 0; }
.game-codebreaker .cb-top { grid-area: top; }
.game-codebreaker .cb-strip { grid-area: strip; }
.game-codebreaker .cb-padwrap { grid-area: pad; }
.game-codebreaker .cb-tools { grid-area: tools; }
.game-codebreaker .cb-play > .cb-log { grid-area: log; }
.game-codebreaker .cb-play:not(.scored) { grid-template-areas: "banner" "top" "log" "strip" "pad" "tools"; grid-template-rows: auto auto minmax(150px, 1fr) auto auto auto; }
@media (max-width: 520px) {
  .game-codebreaker .cb-slot { width: 50px; height: 56px; font-size: 2rem; }
  .game-codebreaker .cb-slot:not(.set)::after { margin-top: 26px; }
  .game-codebreaker .cb-safe { padding: 8px 10px 12px; }
  .game-codebreaker .cb-safe-top { margin-bottom: 6px; }
  .game-codebreaker .cb-key { min-height: 46px; font-size: 1.5rem; }
  .game-codebreaker .cb-play { gap: 8px; }
  .game-codebreaker .cb-pad { gap: 6px; }
  .game-codebreaker .cb-status { margin-top: 4px; font-size: .92rem; }
  .game-codebreaker .cb-fit p { font-size: .88rem; margin-top: 4px; line-height: 1.3; }
  .game-codebreaker .cb-tools { flex-wrap: nowrap; gap: 6px; }
  .game-codebreaker .cb-tools .btn { font-size: .84rem; padding: 4px 8px; white-space: nowrap; }
  .game-codebreaker .cb-strip-label { margin-bottom: 2px; }
  .game-codebreaker .cb-digits { gap: 3px; }
  .game-codebreaker .cb-dg { font-size: 1.05rem; border-radius: 10px; }
  .game-codebreaker .cb-g i { width: 24px; height: 28px; font-size: 1rem; }
  .game-codebreaker .cb-who { flex-basis: 5.3em; font-size: .85rem; }
  .game-codebreaker .cb-row { gap: 5px; }
  .game-codebreaker .cb-b, .game-codebreaker .cb-c { padding: 2px 6px; font-size: .85rem; }
}
@media (min-width: 760px) {
  /* iPad: safe, keypad and tools on the left; notes above the log on the right */
  .game-codebreaker .cb-play, .game-codebreaker .cb-play:not(.scored) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 16px;
    grid-template-areas: "banner banner" "score score" "top strip" "top log" "pad log" "tools log" ". log";
    grid-template-rows: auto auto auto auto auto auto 1fr; min-height: 560px;
  }
  .game-codebreaker .cb-play:not(.scored) { grid-template-areas: "banner banner" "top strip" "top log" "pad log" "tools log" ". log"; grid-template-rows: auto auto auto auto auto 1fr; }
  /* Does it fit? keeps its room, so the keypad never moves under the finger */
  .game-codebreaker .cb-under { min-height: 8.6em; }
  .game-codebreaker .cb-tools { flex-wrap: nowrap; }
  .game-codebreaker .cb-tools .btn { white-space: nowrap; padding: 6px 10px; }
  .game-codebreaker .cb-key { min-height: 66px; }
  .game-codebreaker .cb-slot { width: 72px; height: 84px; font-size: 3rem; }
}
/* tall iPad portrait: bigger keys so the keypad, not empty space, fills the left column */
@media (min-width: 760px) and (min-height: 1000px) {
  .game-codebreaker .cb-key { min-height: 76px; font-size: 2rem; border-radius: 18px; }
  .game-codebreaker .cb-pad { gap: 10px; }
  .game-codebreaker .cb-dg { min-height: 46px; font-size: 1.2rem; }
  .game-codebreaker .cb-tools .btn { min-height: 48px; font-size: .95rem; }
}
.game-codebreaker .cb-enter { max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
.game-codebreaker .cb-enter .turn { margin: 0; }
.game-codebreaker .cb-end { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); max-width: 720px; margin: 0 auto; }
.game-codebreaker .cb-end .cb-log-list { max-height: 50vh; }
@media (min-width: 760px) { .game-codebreaker .cb-end { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); align-items: start; } }
.game-codebreaker .cb-tips-ov { position: fixed; inset: 0; z-index: 60; background: rgba(20,30,38,.5); display: flex; align-items: center; justify-content: center; padding: 16px; }
.game-codebreaker .cb-tips { max-width: 520px; width: 100%; }
.game-codebreaker .cb-tips ul { padding-left: 20px; margin: 6px 0 14px; }
.game-codebreaker .cb-tips li + li { margin-top: 6px; }`;
      document.head.appendChild(h('style', { id: 'css-codebreaker' }, css));
    }

    setup();
    return () => { alive = false; endGuide(); };
  },
});
