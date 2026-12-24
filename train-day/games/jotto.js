// games/jotto.js — Jotto: each player hides a five-letter word; guesses only learn HOW MANY letters are shared. 2–3 players.
const JT_RULES = (() => {
  // Example log: Appa's secret is PLANT. Inline attributes so it renders in the rules panel and the rule book.
  const rows = [
    ['ghost', 1, 'T'], ['chimp', 1, 'P'], ['brown', 1, 'N'], ['plant', 5, 'all'],
  ];
  const T = 34, G = 4, X0 = 16;
  let out = `<rect x="0" y="0" width="330" height="${rows.length * 42 + 40}" rx="12" fill="#fffdf8" stroke="#e4dccd" stroke-width="2"/>`;
  out += `<text x="16" y="24" font-size="13" font-weight="800" fill="#66707a">Shakti's guesses at Appa's word</text>`;
  rows.forEach(([w, c], i) => {
    const y = 34 + i * 42;
    [...w].forEach((ch, k) => {
      const x = X0 + k * (T + G);
      out += `<rect x="${x}" y="${y}" width="${T}" height="${T}" rx="7" fill="${c === 5 ? '#d8f0e6' : '#2b3944'}"/>`;
      out += `<text x="${x + T / 2}" y="${y + 24}" font-size="18" font-weight="900" fill="${c === 5 ? '#145c41' : '#fff'}" text-anchor="middle">${ch.toUpperCase()}</text>`;
    });
    out += `<rect x="220" y="${y + 3}" width="94" height="28" rx="14" fill="#fbe7b0"/><text x="267" y="${y + 22}" font-size="14" font-weight="800" fill="#6b4a00" text-anchor="middle">${c === 5 ? 'Jotto!' : c + ' shared'}</text>`;
  });
  return `<svg class="rd-jotto" viewBox="0 0 330 ${rows.length * 42 + 44}" width="330" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="Example log of guesses and shared-letter counts">${out}</svg>`;
})();

TD.register({
  id: 'jotto',
  title: 'Jotto',
  icon: '🔡',
  kind: 'board',
  players: '2–3',
  time: '20 min',
  skills: ['words', 'logic', 'strategy'],
  coach: [
    'Which word could rule out five letters at once?',
    'A guess shared 0 letters. Which letters can you cross out now?',
    'Find two guesses that differ by one letter. What does the change in the count tell you?',
    'Before you guess: does your word share the right number of letters with every line?',
    'Which letters are you sure about? Which word uses all of them?',
    'What is the other player finding out about your word?',
  ],
  debrief: [
    'Which guess taught you the most? Why?',
    'Was a 0 ever a good answer? Why?',
    'What made your own secret word easy or hard to find?',
    'Which notes on paper or on the letter board helped most?',
  ],
  blurb: 'Hide a five-letter word. Guess the other word. The iPad only says how many letters you share.',
  rules: `
    <h3>Goal</h3>
    <p class="goal">Find the other player's secret word before they find yours.</p>
    <h3>Setting up</h3>
    <p>Each player chooses a secret word in private. It must have 5 different letters, like PLANT (not HELLO). Forgot your word? Tap <b>👀 My word</b>: only you look. New to it? Tap <b>🧭 Show me how</b> for a guided first turn.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Type a real word with 5 different letters. Tap <b>Guess</b>.</li>
      <li>The iPad says how many letters it shares with the secret word. It never says which ones.</li>
      <li>Mark your <b>notes</b>: tap a letter once for ✕ (not in the word), twice for ✓ (sure), three times to clear. Then tap <b>Done</b>.</li>
      <li>With 3 players, first tap whose word you are guessing.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Guess the exact secret word. The others finish the round, so everyone gets the same number of turns.</p>
    <h3>Picture</h3>
    ${JT_RULES}
    <ul>
      <li>GHOST shares 1 letter with PLANT (the T). Shakti doesn't know which one yet.</li>
      <li>CHIMP shares 1 (the P). BROWN shares 1 (the N).</li>
      <li>After more guesses she finds PLANT: Jotto!</li>
    </ul>
    <p>A word with the same letters in a new order (like LEAST and STEAL) shares 5, but you still need the exact word.</p>
    <hr>
    <h3>Tips</h3>
    <ul>
      <li>A guess that shares <b>0</b> letters is great news. Cross out all five.</li>
      <li>Change one letter at a time. If the count goes up, the new letter is in. If it goes down, the old one was.</li>
      <li>Tap <b>Does it fit?</b> to check a word against every clue. It asks a question first.</li>
    </ul>
    <h3>Head start (adult vs child)</h3>
    <p>Choose a <b>Head start</b> player in setup. They go first, and the iPad shows them one letter of each other word.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play with 4-letter words on paper. Is it easier or harder?</li>
      <li>Allow only 10 guesses each. Who gets closest?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Jotto was a pencil-and-paper game from the 1950s. Some people played it by post, one guess per letter.</p>`,

  mount(root) {
    const { h } = TD;
    const KEY = 'jotto:game', OKEY = 'jotto:opts';
    const W = TD.WORDS;
    let S = null, alive = true, peekTimer = null, gen = 0; // gen: which game a delayed end card belongs to
    const opts = Object.assign({ head: '' }, TD.store.get(OKEY, {}));
    injectCss();

    // ---------- motion (R5) ----------
    // The page is always painted in its end state first; these timelines only animate from the older look, so a tap,
    // Take back, reduced motion or no GSAP all leave it right.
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
    // TD.fx.wait resolves at once while GSAP is loaded (td-fx bug, reported), so pauses use a tracked empty tween.
    const pause = (ms) => play((tl) => tl.to({}, { duration: ms / 1000 }));
    const save = () => { if (S) TD.store.set(KEY, S); };
    const P = (i) => S.players[i];
    const up = (w) => w.toUpperCase();
    const unique = (w) => new Set(w).size === w.length;
    const shared = (a, b) => [...new Set(a)].filter((ch) => b.includes(ch)).length;
    let poolCache = null;
    const pool = () => (poolCache = poolCache || W.answers(5).filter(unique));
    const others = (p) => S.players.map((_, i) => i).filter((i) => i !== p);

    // ---------- guided first turn (TD.guide) ----------
    // A step with `until: 'name'` waits for guideEvent('name') from the game; its Next button stays hidden.
    let gWait = null, wantGuide = false, guideTried = false;
    const setWait = (w) => { gWait = w; document.body.classList.toggle('jt-gwait', !!w); };
    function runGuide(steps) {
      const st = steps.map((s) => Object.assign({}, s, { next: s.next || !!s.until,
        target: () => { setWait(s.until || null); return typeof s.target === 'function' ? s.target() : root.querySelector(s.target); } }));
      return TD.guide(st, { id: 'jotto' }).then(() => setWait(null));
    }
    function guideEvent(name) {
      if (gWait !== name) return;
      setWait(null);
      const b = document.querySelector('.td-guide-bubble .btn.primary');
      if (b) b.click();
    }
    function maybeGuide() {
      if (S.guesses.length || (guideTried && !wantGuide)) return;
      guideTried = true;
      const steps = () => {
        const nx = P((S.turn + 1) % S.players.length).name;
        const st = [];
        if (S.players.length === 3) st.push({ target: '.jt-targets', text: 'Tap whose word you will guess.' });
        st.push(
          { target: '.jt-kb', text: 'Type a real word with 5 different letters. ⌫ fixes a mistake.', until: 'typed' },
          { target: '.jt-k.go', text: 'Tap Guess.', wait: 600 },
          { target: '.jt-shown', text: 'This number is how many letters the guess shares with the secret word. It never says which ones.', next: true },
          { target: '.jt-paper', text: 'These are your notes. Tap a letter once for ✕ (not in it), twice for ✓ (sure). The keyboard shows them too.', next: true },
          { target: '.jt-done', text: 'Tap Done when your notes are ready. Then it is ' + nx + "'s go.", next: true });
        return st;
      };
      if (wantGuide) { wantGuide = false; runGuide(steps()); }
      else TD.offerGuide('jotto', () => runGuide(steps()));
    }

    function setup() {
      alive = true;
      TD.clear(root);
      const saved = TD.store.get(KEY, null);
      if (saved && saved.v === 1 && ['enter', 'play'].includes(saved.phase) && Array.isArray(saved.players)) {
        root.appendChild(h('div', { class: 'card jt-resume mb' },
          h('h2', null, 'A game is saved'),
          h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + ' · ' + saved.guesses.length + ' guess' + (saved.guesses.length === 1 ? '' : 'es') + ' so far'),
          h('div', { class: 'row mt' },
            h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game'))));
      }
      const extra = h('div', { class: 'jt-opts' });
      const drawOpts = () => {
        TD.clear(extra);
        extra.appendChild(h('h3', null, 'Head start'));
        // Only the people in this game: a stored name that isn't playing shows as Nobody.
        const names = setupNames(), head = names.includes(opts.head) ? opts.head : '';
        extra.appendChild(h('div', { class: 'seg' }, [['', 'Nobody'], ...names.map((n) => [n, n])].map(([v, label]) => h('button', {
          class: 'seg-btn' + (head === v ? ' on' : ''),
          onclick: () => { opts.head = v; TD.store.set(OKEY, opts); drawOpts(); },
        }, label))));
        extra.appendChild(h('p', { class: 'muted small' }, head ? head + ' goes first and sees one letter of each other word.' : 'Everyone starts equal.'));
        extra.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => {
          wantGuide = true; const go = root.querySelector('.setup .btn.primary.big'); if (go) go.click();
        } }, '🧭 Show me how (a guided first turn)')));
      };
      drawOpts();
      TD.playerSetup(root, { id: 'jotto', min: 2, max: 3, title: "Who's playing Jotto?", extra }, startNew);
      optsSync = drawOpts; seenNames = ''; syncOpts();
    }
    // The setup card's people right now. TD.playerSetup has no count callback yet, so read its name boxes and redraw
    // the options when the count or a name changes.
    let optsSync = null, seenNames = '';
    function setupNames() {
      const ins = root.querySelectorAll('.setup .name-input'), d = TD.names();
      return ins.length ? Array.from(ins).map((x, i) => x.value.trim() || d[i]) : d;
    }
    function syncOpts() {
      if (!optsSync || !root.querySelector('.setup')) return;
      const k = setupNames().join('|');
      if (k !== seenNames) { seenNames = k; optsSync(); }
    }
    root.addEventListener('click', syncOpts);
    root.addEventListener('input', syncOpts);

    function startNew(players) {
      const head = players.findIndex((p) => p.name === opts.head);
      S = { v: 1, players, secrets: players.map(() => ''), setIdx: 0, phase: 'enter', head,
        first: head >= 0 ? head : 0, turn: head >= 0 ? head : 0, target: -1, guesses: [], notes: {}, found: [], lastRound: false, gifts: [] };
      save(); goEnter();
    }
    function resume() { if (S.phase === 'enter') goEnter(); else renderPlay(); }

    // ---------- keyboard (letters, delete, action) ----------
    const KROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    function keyboard(states, onKey, onBack, onGo, goLabel, goOk) {
      const kb = h('div', { class: 'jt-kb' });
      KROWS.forEach((r, ri) => {
        const row = h('div', { class: 'jt-kr' });
        if (ri === 2) row.appendChild(h('button', { class: 'jt-k wide back', 'aria-label': 'Delete', onclick: onBack }, '⌫'));
        for (const ch of r) row.appendChild(h('button', { class: 'jt-k' + (states[ch] ? ' n' + states[ch] : ''), 'data-k': ch,
          'aria-label': ch + (states[ch] === 1 ? ' crossed out' : states[ch] === 2 ? ' sure' : ''), onclick: () => onKey(ch) }, up(ch)));
        if (ri === 2) row.appendChild(h('button', { class: 'jt-k wide go', disabled: !goOk, onclick: onGo }, goLabel));
        kb.appendChild(row);
      });
      return kb;
    }
    // The key just tapped gives a small press, since every tap repaints the keyboard (iPad Safari shows no :active).
    const pressed = (ch) => { const k = root.querySelector('.jt-kb [data-k="' + ch + '"]'); if (k) TD.fx.pop(k, { scale: 0.9 }); };
    const tiles = (w, cls) => h('div', { class: 'jt-tiles' + (cls ? ' ' + cls : '') }, [0, 1, 2, 3, 4].map((i) => h('div', { class: 'jt-t' + (w[i] ? ' set' : '') }, w[i] ? up(w[i]) : '')));
    const checkSecret = (w) => w.length < 5 ? 'Type a real 5-letter word with 5 different letters.'
      : !unique(w) ? up(w) + ' has a letter twice. Use 5 different letters.'
        : !W.isKidSafe(w) ? 'Choose a different word.' : !W.isWord(w) ? up(w) + ' is not in the word list. Try another word.' : '';

    // ---------- secret words ----------
    async function goEnter() {
      const p = P(S.setIdx);
      TD.clear(root);
      root.appendChild(h('div', { class: 'card center jt-wait' }, h('div', { class: 'jt-wait-emoji' }, '🔡'), h('p', null, p.name + ' is choosing a secret word.')));
      await TD.passTo(p, 'Choose a secret word. Everyone else, look away.');
      if (!alive) return;
      renderEnter();
    }
    function renderEnter() {
      const p = P(S.setIdx);
      let entry = '';
      const paint = () => {
        TD.clear(root);
        const banner = TD.turnBanner(); banner.set(p, p.name + ': choose your secret word');
        const bad = checkSecret(entry), full = entry.length === 5;
        root.appendChild(h('div', { class: 'jt-enter' }, banner, tiles(entry, 'big'),
          h('p', { class: 'jt-status' + (full ? (bad ? ' bad' : ' ok') : '') }, full ? (bad ? '❌ ' + bad : '✅ Remember it. You can peek later with 👀 My word. Tap Lock.') : bad),
          keyboard({}, (ch) => { if (entry.length < 5) { entry += ch; TD.sound('tap'); paint(); pressed(ch); } }, () => { entry = entry.slice(0, -1); paint(); },
            () => { if (bad) { TD.fx.shake(root.querySelector('.jt-enter .jt-tiles'), { px: 9, sound: 'nope' }); return; } lock(); }, '🔒 Lock', full),
          h('div', { class: 'row center' }, h('button', { class: 'btn ghost', onclick: () => { entry = TD.pick(pool()); paint(); } }, '🎲 Pick one for me'))));
      };
      async function lock() {
        S.secrets[S.setIdx] = entry; S.setIdx++;
        TD.sound('place');
        if (S.setIdx < S.players.length) { save(); TD.clear(root); goEnter(); return; }
        S.phase = 'play';
        if (S.head >= 0) {
          for (const t of others(S.head)) {
            const ch = TD.pick([...S.secrets[t]]);
            S.gifts.push({ p: S.head, t, ch });
            notesFor(S.head, t)[ch] = 2;
          }
        }
        save();
        TD.clear(root);
        root.appendChild(h('div', { class: 'card center jt-wait' }, h('div', { class: 'jt-wait-emoji' }, '🔒'),
          h('p', null, 'Every secret word is locked.'),
          h('button', { class: 'btn primary big mt', onclick: () => renderPlay() }, P(S.turn).name + ' goes first')));
      }
      paint();
    }
    function notesFor(p, t) { const k = p + '-' + t; return (S.notes[k] = S.notes[k] || {}); }

    // ---------- play ----------
    // A turn has two screens. Typing: the keyboard (✏️ Notes swaps it for the notes card). After a guess that doesn't
    // end the game: the guesser stays on a review screen with the count and their notes, and Done passes the turn.
    // S.review is saved, so a reload returns to the review.
    function renderPlay() {
      let entry = '', msg = '', fitStep = 0, undoArmed = false, notesOpen = false;
      let shown = null; // the guess just made: it stays in the tiles with its count until the turn passes
      const lastG = S.guesses[S.guesses.length - 1];
      if (S.review && lastG && lastG.p === S.turn) { S.target = lastG.t; shown = lastG; msg = resultLine(lastG, false); }
      else S.review = false;
      if (S.players.length === 2) S.target = others(S.turn)[0];
      else if (!others(S.turn).includes(S.target)) S.target = -1;
      const badOf = (w) => w.length < 5 ? '' : !unique(w) ? up(w) + ' has a letter twice. Jotto words use 5 different letters.'
        : !W.isKidSafe(w) ? 'That word is not allowed here. Try another word.' : !W.isWord(w) ? up(w) + ' is not in the word list. Try another word.' : '';

      function guess() {
        settle();
        const p = S.turn, t = S.target, w = entry;
        const why = badOf(w) || (S.guesses.some((g) => g.p === p && g.t === t && g.w === w) ? 'You already tried ' + up(w) + '. Pick a new word.' : '');
        if (why) {
          msg = why; paint();
          TD.fx.shake(root.querySelector('.jt-left .jt-tiles'), { px: 9, sound: 'nope' }); return;
        }
        const c = shared(w, S.secrets[t]), hit = w === S.secrets[t];
        S.guesses.push({ p, t, w, c, hit });
        entry = ''; fitStep = 0; undoArmed = false; notesOpen = false;
        shown = { p, t, w, c, hit };
        if (hit) {
          if (!S.found.includes(p)) S.found.push(p);
          S.lastRound = true;
          msg = 'Jotto! ' + up(w) + ' is ' + P(t).name + "'s word.";
          nextTurn();
          return;
        }
        // The last guess of the game goes straight to the end screen; any other guess stays here for notes.
        if (S.lastRound && (S.turn + 1) % S.players.length === S.first) { nextTurn(); return; }
        S.review = true;
        msg = resultLine(shown, false);
        save(); paint(); showResult();
      }
      function done() {
        settle();
        const g = shown || S.guesses[S.guesses.length - 1];
        S.review = false; undoArmed = false;
        msg = g ? resultLine(g, true) : '';
        shown = null;
        nextTurn();
      }
      function nextTurn() {
        let n = (S.turn + 1) % S.players.length;
        if (S.lastRound && n === S.first) { S.phase = 'over'; S.review = false; save(); finish(shown); return; }
        S.turn = n;
        S.target = S.players.length === 2 ? others(n)[0] : -1;
        // A find ends the game after this round: the rest get a last turn to tie.
        if (S.lastRound && shown && shown.hit) msg += ' ' + S.found.map((i) => P(i).name).join(' and ') + ' found a word. ' + P(S.turn).name + ' gets a last turn to tie.';
        save();
        paint();
        if (shown) showResult();
      }
      // The guess stays in the tiles, and its count rolls up from 0 beside it. A find flips the five tiles one by one
      // into the finder's colour.
      function showResult() {
        const box = root.querySelector('.jt-shown'), badge = box && box.querySelector('.jt-badge');
        if (!box || !shown) return;
        if (shown.hit) {
          const col = P(shown.p).color, ts = Array.from(box.querySelectorAll('.jt-t'));
          play((tl) => {
            ts.forEach((el) => el.classList.add('unf'));
            ts.forEach((el, i) => {
              const at = i * 0.12;
              tl.to(el, { rotationX: 90, transformPerspective: 500, duration: 0.13, ease: 'power1.in' }, at)
                .call(() => el.classList.remove('unf'), null, at + 0.13)
                .to(el, { rotationX: 0, duration: 0.13, ease: 'power1.out' }, at + 0.13);
            });
          }).then(() => { if (box.isConnected) { TD.fx.burst(box, col, { n: 14, spread: 80 }); TD.sound('chime'); } });
          return;
        }
        TD.fx.count(badge, 0, shown.c, { duration: 0.2 + shown.c * 0.12 }).then(() => TD.fx.pop(badge, { scale: 1.25, sound: shown && shown.c ? 'pop' : 'tap' }));
      }

      // The notes card: paper, round pencil marks, never the cream keycaps of the keyboard.
      function notesCard(p, t) {
        const notes = notesFor(p, t);
        const card = h('div', { class: 'jt-paper' },
          h('div', { class: 'jt-paper-head' }, '✏️ ' + P(p).name + "'s notes on " + P(t).name + "'s word"),
          h('div', { class: 'jt-paper-help' }, 'Tap once: ✕ not in it. Twice: ✓ sure. Three times: clear.'),
          h('div', { class: 'jt-abc' }, [...'abcdefghijklmnopqrstuvwxyz'].map((ch) => h('button', {
            class: 'jt-n n' + (notes[ch] || 0), 'aria-label': ch + (notes[ch] === 1 ? ' crossed out' : notes[ch] === 2 ? ' sure' : ''),
            onclick: () => { settle(); notes[ch] = ((notes[ch] || 0) + 1) % 3; save(); TD.sound('tap'); paint(); },
          }, up(ch)))));
        // A count of 0: one tap crosses out all five letters, which is what the 0 means.
        if (S.review && shown && !shown.hit && shown.c === 0) {
          const todo = [...shown.w].filter((ch) => notes[ch] !== 1);
          if (todo.length) card.appendChild(h('button', { class: 'btn ghost jt-allx', onclick: () => { settle(); todo.forEach((ch) => { notes[ch] = 1; }); save(); TD.sound('tap'); paint(); } }, '✕ Cross out ' + [...shown.w].map(up).join(' ')));
        }
        return card;
      }

      function paint() {
        TD.clear(root);
        const p = S.turn, pl = P(p), t = S.target, review = S.review && shown;
        const banner = TD.turnBanner();
        banner.set(pl, review ? pl.name + ': your notes on ' + P(t).name + "'s word" : t >= 0 ? pl.name + ": guess " + P(t).name + "'s word" : pl.name + ': whose word will you guess?');
        const left = h('div', { class: 'jt-left' }, banner);
        if (S.players.length === 3 && !review) {
          left.appendChild(h('div', { class: 'jt-targets' }, others(p).map((i) => h('button', {
            class: 'btn jt-target' + (i === t ? ' on' : ''), style: '--pc:' + P(i).color,
            onclick: () => { settle(); S.target = i; fitStep = 0; save(); paint(); },
          }, P(i).name + "'s word"))));
        }
        const ready = t >= 0;
        const bad = ready ? badOf(entry) : '';
        let status, cls = '';
        if (review) status = msg + ' Mark your notes, then tap Done.';
        else if (msg && !entry) { status = msg + ' ' + (ready ? pl.name + ': type your guess.' : pl.name + ': tap whose word to guess.'); cls = ' news'; }
        else if (!ready) status = pl.name + ': tap whose word to guess.';
        else if (entry.length === 5) { status = bad ? '❌ ' + bad : '✅ ' + pl.name + ': tap Guess, or Does it fit? first.'; cls = bad ? ' bad' : ' ok'; }
        else status = entry.length ? (5 - entry.length) + ' more letter' + (entry.length === 4 ? '' : 's') + '.' : pl.name + ': type a word with 5 different letters.';
        if (review || (!entry && shown)) {
          left.appendChild(h('div', { class: 'jt-shown', style: '--pc:' + P(shown.p).color, 'aria-label': up(shown.w) + ': ' + (shown.hit ? 'Jotto' : shown.c + ' shared') },
            tiles(shown.w, 'was' + (shown.hit ? ' found' : '')), shown.hit ? h('span', { class: 'jt-badge hit' }, '🎯') : h('span', { class: 'jt-badge' + (shown.c ? '' : ' zero') }, String(shown.c))));
        } else left.appendChild(tiles(entry));
        left.appendChild(h('div', { class: 'jt-status' + (review ? ' news' : cls) }, status));
        const fit = h('div', { class: 'jt-fit' });
        if (!review && ready && entry.length === 5 && !bad && S.guesses.some((g) => g.t === t)) {
          if (fitStep === 0) fit.appendChild(h('button', { class: 'btn ghost', onclick: () => { fitStep = 1; paint(); } }, '🧐 Does it fit?'));
          else {
            fit.appendChild(h('p', null, 'If ' + up(entry) + ' were the word, would every line share the same number of letters with it?'));
            if (fitStep === 1) fit.appendChild(h('button', { class: 'btn ghost', onclick: () => { fitStep = 2; paint(); } }, 'Show me the answer'));
            else fit.appendChild(fitAnswer(entry, t));
          }
        }
        left.appendChild(fit);
        if (ready) left.appendChild(logFor(t));

        const right = h('div', { class: 'jt-right' });
        if (review) {
          right.appendChild(notesCard(p, t));
          const nx = P((p + 1) % S.players.length).name;
          right.appendChild(h('button', { class: 'btn primary big jt-done', onclick: done }, 'Done: ' + nx + "'s turn"));
        } else if (ready && notesOpen) {
          right.appendChild(notesCard(p, t));
          right.appendChild(h('button', { class: 'btn primary jt-done', onclick: () => { settle(); notesOpen = false; paint(); } }, '⌨️ Back to typing'));
        } else if (ready) {
          const notes = notesFor(p, t);
          right.appendChild(keyboard(notes, (ch) => { settle(); if (entry.length < 5) { entry += ch; msg = ''; shown = null; fitStep = 0; TD.sound('tap'); paint(); pressed(ch); } },
            () => { settle(); entry = entry.slice(0, -1); fitStep = 0; paint(); }, guess, 'Guess', entry.length === 5));
        }
        else right.appendChild(h('div', { class: 'card center muted jt-pick' }, 'Tap whose word to guess. The keyboard appears here.'));
        const last = S.guesses[S.guesses.length - 1];
        right.appendChild(h('div', { class: 'jt-tools' },
          ready && !review && !notesOpen ? h('button', { class: 'btn ghost', onclick: () => { settle(); notesOpen = true; paint(); } }, '✏️ Notes') : null,
          h('button', { class: 'btn ghost', onclick: peek }, '👀 My word'),
          h('button', { class: 'btn ghost', onclick: showTips }, '💡 How to think'),
          last && !S.lastRound ? h('button', { class: 'btn ghost', onclick: () => {
            settle();
            if (!undoArmed) { undoArmed = true; paint(); return; }
            S.guesses.pop(); S.turn = last.p; S.target = last.t; S.review = false; undoArmed = false; entry = ''; shown = null; notesOpen = false;
            msg = 'Took back ' + up(last.w) + '.'; save(); paint();
          } }, undoArmed ? 'Tap again to take back' : '↶ Take back') : null));
        root.appendChild(h('div', { class: 'jt-play' + (review ? ' review' : '') }, left, right));
        if (ready && entry.length === 5 && !bad) guideEvent('typed');
        maybeGuide();
      }

      function fitAnswer(cand, t) {
        const lines = S.guesses.filter((g) => g.t === t);
        for (const g of lines) {
          const c = shared(cand, g.w);
          if (g.hit ? cand !== g.w : (c !== g.c || cand === g.w)) {
            return h('p', { class: 'jt-no' }, '❌ Not quite. ' + up(g.w) + ' shared ' + g.c + ' with the word, but it shares ' + c + ' with ' + up(cand) + '.');
          }
        }
        const gifts = S.gifts.filter((x) => x.p === S.turn && x.t === t);
        for (const x of gifts) if (!cand.includes(x.ch)) return h('p', { class: 'jt-no' }, '❌ Not quite. The head start letter ' + up(x.ch) + ' is missing.');
        const n = pool().filter((w) => lines.every((g) => shared(w, g.w) === g.c && w !== g.w) && gifts.every((x) => w.includes(x.ch))).length;
        return h('p', { class: 'jt-yes' }, '✅ It fits every line. ' + (n > 1 ? 'About ' + n + ' common words still fit.' : 'Very few common words fit now.'));
      }
      paint();
      if (shown && S.review) showResult();
    }
    // "Shakti's CRANE shares 1 letter with Appa's word." named: always name the guesser (the next player reads it).
    function resultLine(g, named) {
      const who = named ? P(g.p).name + "'s " : '', tn = P(g.t).name;
      if (g.c === 0) return 'Zero! None of ' + [...g.w].map(up).join(' ') + ' are in ' + tn + "'s word" + (named ? ' (' + P(g.p).name + "'s guess)." : '.');
      return who + up(g.w) + ' shares ' + g.c + ' letter' + (g.c === 1 ? '' : 's') + ' with ' + tn + "'s word." + (g.c === 5 ? ' Same letters, new order!' : '');
    }

    function logFor(t) {
      const box = h('div', { class: 'jt-log' });
      const lines = S.guesses.map((g, i) => [g, i]).filter(([g]) => g.t === t);
      box.appendChild(h('div', { class: 'jt-log-head' }, h('span', null, 'Guesses at ' + P(t).name + "'s word"), h('span', { class: 'muted' }, String(lines.length))));
      const list = h('div', { class: 'jt-log-list' });
      const gifts = S.gifts.filter((x) => x.t === t && x.p === S.turn);
      for (const x of gifts) list.appendChild(h('div', { class: 'jt-row gift' }, '🎁 Head start: ' + P(t).name + "'s word has " + up(x.ch) + '.'));
      if (!lines.length) list.appendChild(h('p', { class: 'muted small' }, 'No guesses yet. Try a word with common letters, like E, A, R, T, S.'));
      for (let k = lines.length - 1; k >= 0; k--) {
        const [g] = lines[k];
        list.appendChild(h('div', { class: 'jt-row' + (g.hit ? ' hit' : '') + (k === lines.length - 1 ? ' newest' : '') },
          h('span', { class: 'jt-who', style: '--pc:' + P(g.p).color }, P(g.p).name),
          h('span', { class: 'jt-g' }, [...g.w].map((ch) => h('i', null, up(ch)))),
          h('span', { class: 'jt-c' + (g.c === 0 ? ' zero' : '') }, g.hit ? 'Jotto!' : g.c + ' shared')));
      }
      box.appendChild(list);
      return box;
    }

    // 👀 My word: ask whose word, cover the screen for that person, and only then put the word on the page.
    function peek() {
      settle();
      const ov = h('div', { class: 'jt-tips-ov', onclick: (e) => { if (e.target === ov) ov.remove(); } }, h('div', { class: 'jt-tips card center' },
        h('h2', null, '👀 Whose word?'),
        h('p', { class: 'muted small' }, 'Only the owner looks at a secret word.'),
        h('div', { class: 'jt-targets jt-peekwho' }, S.players.map((pl, i) => h('button', {
          class: 'btn jt-target', style: '--pc:' + pl.color, onclick: () => { ov.remove(); showSecret(i); },
        }, pl.name))),
        h('button', { class: 'btn ghost wide mt', onclick: () => ov.remove() }, 'Cancel')));
      root.appendChild(ov);
    }
    async function showSecret(i) {
      const g0 = gen;
      await TD.passTo(P(i), 'Only ' + P(i).name + ' looks at the secret word. Everyone else, look away.');
      if (!alive || g0 !== gen || !S) return;
      const ov = h('div', { class: 'jt-tips-ov jt-peek' }, h('div', { class: 'jt-tips card center' },
        h('h2', null, P(i).name + "'s secret word"),
        tiles(S.secrets[i], 'big'),
        h('p', { class: 'muted small' }, 'It hides itself in 4 seconds.'),
        h('button', { class: 'btn primary wide mt', onclick: () => { clearTimeout(peekTimer); ov.remove(); } }, 'Hide it')));
      root.appendChild(ov);
      clearTimeout(peekTimer);
      peekTimer = setTimeout(() => ov.remove(), 4000);
    }
    function showTips() {
      const ov = h('div', { class: 'jt-tips-ov', onclick: (e) => { if (e.target === ov) ov.remove(); } },
        h('div', { class: 'jt-tips card' },
          h('h2', null, '💡 How to think'),
          h('ul', null,
            h('li', null, 'Which word could rule out five letters at once?'),
            h('li', null, 'A count of 0 means none of those 5 letters are in the word.'),
            h('li', null, 'Swap one letter. Did the count go up, down or stay the same?'),
            h('li', null, 'Mark ✓ only when you are sure. Mark ✕ only when you are sure.'),
            h('li', null, 'Keep notes on paper too: write each guess and its count.')),
          h('button', { class: 'btn primary wide', onclick: () => ov.remove() }, 'Back to the game')));
      root.appendChild(ov);
    }

    // last: the guess that ended the game, made just now (not given on a resume).
    function finish(last) {
      const g0 = ++gen;
      renderEnd();
      const win = S.found.map((i) => P(i));
      const how = S.found.map((i) => {
        const g = S.guesses.find((x) => x.p === i && x.hit);
        const n = S.guesses.filter((x) => x.p === i && x.t === g.t).length;
        return P(i).name + ' found ' + P(g.t).name + "'s word " + up(g.w) + ' in ' + n + ' guess' + (n === 1 ? '' : 'es') + '.';
      }).join(' ');
      const card = () => TD.gameOver({ title: win.length > 1 ? 'A tie: ' + win.map((p) => p.name).join(' and ') : win[0].name + ' wins!',
        sub: how + ' Secret words: ' + S.players.map((p, i) => p.name + ' ' + up(S.secrets[i])).join(' · ') + '.', color: win.length > 1 ? '#1f4e5f' : win[0].color,
        winner: win.length > 1 ? win : win[0], players: S.players });
      if (!last) { card(); return; }
      // The found words light up on their cards first, in the finder's colour.
      const cards = root.querySelectorAll('.jt-endcard');
      const lit = [];
      S.found.forEach((i) => { const g = S.guesses.find((x) => x.p === i && x.hit); if (g && cards[g.t]) lit.push([cards[g.t], P(i).color]); });
      Promise.all(lit.map(([c, col]) => TD.fx.glowLine(c.querySelectorAll('.jt-t'), col, { gap: 0.06 })))
        .then(() => { lit.forEach(([c, col]) => TD.fx.burst(c, col, { n: 12, spread: 70 })); TD.sound('chime'); return pause(500); })
        .then(() => { if (alive && g0 === gen) card(); });
    }
    function renderEnd() {
      TD.clear(root);
      const banner = TD.turnBanner();
      const win = S.found.map((i) => P(i));
      banner.set(win.length === 1 ? win[0] : { color: '#1f4e5f' }, win.length > 1 ? 'A tie: ' + win.map((p) => p.name).join(' and ') : win[0].name + ' found a word');
      const wrap = h('div', { class: 'jt-end' }, banner);
      S.players.forEach((pl, i) => {
        const n = S.guesses.filter((g) => g.t === i).length;
        wrap.appendChild(h('div', { class: 'card jt-endcard', style: '--pc:' + pl.color },
          h('h3', null, pl.name + "'s word"), tiles(S.secrets[i]),
          h('p', { class: 'muted small' }, n + ' guess' + (n === 1 ? '' : 'es') + ' at it.' +
            S.guesses.filter((g) => g.t === i && g.hit).map((g) => ' ' + P(g.p).name + ' found it. 🎯').join(''))));
      });
      const players = S.players;
      wrap.appendChild(h('div', { class: 'game-over row center mt' },
        h('button', { class: 'btn primary big', onclick: () => { settle(); gen++; TD.store.del(KEY); startNew(players.slice(1).concat(players[0])); } }, 'Play again'),
        h('button', { class: 'btn ghost', onclick: () => { settle(); gen++; TD.store.del(KEY); S = null; setup(); } }, 'Change setup')));
      root.appendChild(wrap);
    }

    function injectCss() {
      if (document.getElementById('css-jotto')) return;
      const css = `
.game-jotto .jt-wait { max-width: 520px; margin: 40px auto; }
.game-jotto .jt-wait-emoji { font-size: 3.5rem; }
.game-jotto .jt-resume { max-width: 520px; margin-left: auto; margin-right: auto; }
.game-jotto .jt-play { display: flex; flex-direction: column; gap: 8px; }
.game-jotto .jt-left, .game-jotto .jt-right { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.game-jotto .turn { margin: 0; }
.game-jotto .jt-targets { display: flex; gap: 8px; }
.game-jotto .jt-target { flex: 1; border-color: var(--pc); color: var(--ink); box-shadow: 0 3px 0 var(--pc); min-height: 48px; }
.game-jotto .jt-target.on { background: var(--pc); color: #fff; }
.game-jotto .jt-tiles { display: flex; gap: 6px; justify-content: center; }
.game-jotto .jt-t {
  width: 54px; height: 58px; border-radius: 12px; display: flex; align-items: center; justify-content: center;
  font-size: 1.9rem; font-weight: 900; color: #fff; background: linear-gradient(180deg, #121a20, #26333d 45%, #121a20);
  box-shadow: inset 0 3px 6px rgba(0,0,0,.6), 0 0 0 3px #b9860f;
}
.game-jotto .jt-tiles.big .jt-t { width: 62px; height: 68px; font-size: 2.2rem; }
.game-jotto .jt-t.set { animation: jt-pop .12s ease-out; }
@keyframes jt-pop { 0% { transform: scale(.85); } 100% { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .game-jotto .jt-t.set { animation: none; } }
.game-jotto .jt-shown { display: flex; justify-content: center; align-items: center; gap: 10px; }
.game-jotto .jt-tiles.was .jt-t { box-shadow: inset 0 3px 6px rgba(0,0,0,.6), 0 0 0 3px var(--pc); }
.game-jotto .jt-badge { flex: none; min-width: 52px; height: 52px; padding: 0 8px; border-radius: 99px; display: flex; align-items: center; justify-content: center;
  font-size: 1.8rem; font-weight: 900; background: #fbe7b0; color: #6b4a00; box-shadow: 0 3px 0 #d9b75c; }
.game-jotto .jt-badge.zero { background: #d6eaf2; color: #1f4e5f; box-shadow: 0 3px 0 #9cc3d3; }
.game-jotto .jt-badge.hit { background: #d8f0e6; box-shadow: 0 3px 0 #2a9d8f; }
.game-jotto .jt-status { text-align: center; font-weight: 800; min-height: 2.8em; display: flex; align-items: center; justify-content: center; line-height: 1.3; }
.game-jotto .jt-status.news { background: #fff4c9; border-radius: 12px; padding: 4px 10px; }
.game-jotto .jt-fit { text-align: center; }
.game-jotto .jt-fit:empty { display: none; }
.game-jotto .jt-fit .btn { min-height: 44px; padding: 6px 14px; }
.game-jotto .jt-fit p { font-size: .95rem; line-height: 1.3; margin-top: 4px; }
.game-jotto .jt-yes { color: #145c41; font-weight: 800; }
.game-jotto .jt-no { color: #8a2d0e; font-weight: 800; }
.game-jotto .jt-log { background: #fffdf8; border: 2px solid var(--line); border-radius: 16px; padding: 8px 10px; }
.game-jotto .jt-log-head { display: flex; justify-content: space-between; font-weight: 800; margin-bottom: 4px; }
.game-jotto .jt-log-list { max-height: 210px; overflow-y: auto; -webkit-overflow-scrolling: touch; }
.game-jotto .jt-row { display: flex; align-items: center; gap: 8px; padding: 4px; border-radius: 10px; }
.game-jotto .jt-row + .jt-row { border-top: 1px dashed var(--line); }
.game-jotto .jt-row.newest { background: #fff4c9; }
.game-jotto .jt-row.hit { background: #d8f0e6; }
.game-jotto .jt-row.gift { font-weight: 800; font-size: .92rem; }
.game-jotto .jt-who { flex: 0 1 4.8em; min-width: 0; font-weight: 800; font-size: .88rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 5px; }
.game-jotto .jt-who::before { content: ''; width: 10px; height: 10px; border-radius: 50%; background: var(--pc); flex: none; }
.game-jotto .jt-g { display: flex; gap: 3px; }
.game-jotto .jt-g i { font-style: normal; width: 28px; height: 32px; border-radius: 7px; display: flex; align-items: center; justify-content: center; background: #2b3944; color: #fff; font-weight: 900; }
.game-jotto .jt-c { margin-left: auto; border-radius: 99px; padding: 2px 10px; font-weight: 900; background: #fbe7b0; color: #6b4a00; white-space: nowrap; }
.game-jotto .jt-c.zero { background: #d6eaf2; color: #1f4e5f; }
.game-jotto .jt-paper { border-radius: 6px 6px 16px 16px; padding: 10px 12px 12px; border: 1px solid #e2d6b8;
  background: repeating-linear-gradient(180deg, #fffdf3 0 27px, #d7e6ef 27px 28px), #fffdf3; box-shadow: 0 2px 6px rgba(60,40,0,.12); }
.game-jotto .jt-paper-head { font-weight: 900; font-size: 1rem; color: #3a4650; }
.game-jotto .jt-paper-help { font-size: .82rem; color: var(--muted); font-weight: 700; margin: 2px 0 8px; }
.game-jotto .jt-abc { display: grid; grid-template-columns: repeat(13, minmax(0, 1fr)); gap: 6px; justify-items: center; }
.game-jotto .jt-n { position: relative; width: 44px; max-width: 100%; aspect-ratio: 1; min-height: 0; border-radius: 50%; border: 2px dashed #9aa8b2; background: transparent;
  font-family: 'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', inherit; font-weight: 700; font-size: 1.15rem; color: #3a4650; padding: 0; }
.game-jotto .jt-n.n1 { border-style: solid; border-color: #c0392b; color: #9a948b; background: #f6efe6; }
.game-jotto .jt-n.n1::after { content: ''; position: absolute; left: 14%; right: 14%; top: 50%; height: 3px; background: #c0392b; transform: rotate(-35deg); border-radius: 2px; }
.game-jotto .jt-n.n2 { border-style: solid; border-color: #2a9d8f; background: #d8f0e6; color: #145c41; }
.game-jotto .jt-n.n2::after { content: '✓'; position: absolute; top: -6px; right: -4px; font-size: .8rem; font-weight: 900; color: #145c41; }
.game-jotto .jt-allx { margin-top: 8px; width: 100%; min-height: 44px; }
.game-jotto .jt-done { min-height: 56px; width: 100%; }
/* key states shared by the word-game keyboards: n1 = crossed out (miss), n2 = sure */
.game-jotto .jt-k.n1 { background: #ddd6ca; color: #8f887d; box-shadow: none; }
.game-jotto .jt-k.n1::after { content: ''; position: absolute; left: 22%; right: 22%; top: 50%; height: 3px; background: #c0392b; transform: rotate(-35deg); border-radius: 2px; }
.game-jotto .jt-k.n2 { background: #d8f0e6; color: #145c41; box-shadow: 0 3px 0 #2a9d8f; }
.game-jotto .jt-k.n2::after { content: '✓'; position: absolute; top: 1px; right: 3px; font-size: .65rem; }
.game-jotto .jt-tiles.was .jt-t.set { animation: none; }
.game-jotto .jt-tiles.found .jt-t { background: color-mix(in srgb, var(--pc) 80%, black); box-shadow: inset 0 2px 4px rgba(0,0,0,.25), 0 0 0 3px var(--pc); }
.game-jotto .jt-tiles.found .jt-t.unf { background: linear-gradient(180deg, #121a20, #26333d 45%, #121a20); box-shadow: inset 0 3px 6px rgba(0,0,0,.6), 0 0 0 3px var(--pc); }
.game-jotto .jt-status.bad { color: #8a2d0e; }
.game-jotto .jt-status.ok { color: #145c41; }
.game-jotto .jt-kb { display: flex; flex-direction: column; gap: 6px; }
.game-jotto .jt-kr { display: flex; gap: 5px; justify-content: center; }
.game-jotto .jt-k {
  position: relative; flex: 1 1 0; max-width: 60px; min-width: 0; min-height: 52px; border: 0; border-radius: 10px; padding: 0;
  font-weight: 900; font-size: 1.25rem; color: var(--ink); background: linear-gradient(180deg, #fff, #f1ebdf); box-shadow: 0 3px 0 #cfc4b0;
}
.game-jotto .jt-k:active { transform: translateY(2px); box-shadow: 0 1px 0 #cfc4b0; }
.game-jotto .jt-kb { gap: 6px; }
.game-jotto .jt-k.wide { flex: 1.6 1 0; max-width: 96px; font-size: 1rem; }
.game-jotto .jt-k.go { background: linear-gradient(180deg, #3bb3a4, #2a9d8f); color: #fff; box-shadow: 0 3px 0 #1d6f65; }
.game-jotto .jt-k:disabled { opacity: .4; }
.game-jotto .jt-tools { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; }
.game-jotto .jt-tools .btn { min-height: 44px; padding: 6px 12px; font-size: .9rem; }
.game-jotto .jt-enter { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
.game-jotto .jt-end { max-width: 640px; margin: 0 auto; display: flex; flex-direction: column; gap: 10px; }
.game-jotto .jt-endcard { border-left: 8px solid var(--pc); text-align: center; }
.game-jotto .jt-endcard + .jt-endcard { margin-top: 0; }
.game-jotto .jt-tips-ov { position: fixed; inset: 0; z-index: 60; background: rgba(20,30,38,.55); display: flex; align-items: center; justify-content: center; padding: 16px; }
.game-jotto .jt-tips { max-width: 520px; width: 100%; }
.game-jotto .jt-tips ul { padding-left: 20px; margin: 6px 0 14px; text-align: left; }
.game-jotto .jt-tips li + li { margin-top: 6px; }
@media (max-width: 520px) {
  .game-jotto .jt-t { width: 46px; height: 48px; font-size: 1.6rem; }
  .game-jotto .jt-abc { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px 4px; }
  .game-jotto .jt-n { width: 44px; font-size: 1.1rem; }
  .game-jotto .jt-paper { padding: 8px; }
  .game-jotto .jt-k { min-height: 46px; font-size: 1.05rem; border-radius: 8px; }
  .game-jotto .jt-kr { gap: 4px; }
  .game-jotto .jt-kb { gap: 5px; }
  .game-jotto .jt-play, .game-jotto .jt-left, .game-jotto .jt-right { gap: 6px; }
  .game-jotto .jt-log-list { max-height: 130px; }
  .game-jotto .jt-status { font-size: .92rem; min-height: 2.6em; }
  .game-jotto .jt-tools { flex-wrap: nowrap; }
  .game-jotto .jt-tools .btn { font-size: .8rem; padding: 4px 8px; white-space: nowrap; }
  .game-jotto .jt-g i { width: 24px; height: 28px; }
}
@media (min-width: 760px) and (min-height: 1000px) {
  .game-jotto .jt-k { min-height: 70px; font-size: 1.6rem; max-width: 74px; }
  .game-jotto .jt-k.wide { max-width: 110px; font-size: 1.1rem; }
  .game-jotto .jt-n { width: 50px; font-size: 1.3rem; }
  .game-jotto .jt-log-list { max-height: 300px; }
  .game-jotto .jt-t { width: 64px; height: 70px; font-size: 2.3rem; }
}
@media (min-width: 900px) and (max-height: 900px) {
  .game-jotto .jt-play { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 16px; align-items: start; }
  .game-jotto .jt-log-list { max-height: calc(100dvh - 420px); }
  .game-jotto .jt-k { min-height: 60px; font-size: 1.4rem; max-width: 64px; }
}`;
      document.head.appendChild(h('style', { id: 'css-jotto' }, css + '\nbody.jt-gwait .td-guide-bubble .btn.primary { display: none; }'));
    }

    setup();
    return () => {
      alive = false; gen++; settle(); clearTimeout(peekTimer); setWait(null);
      if (TD.guideCancel) TD.guideCancel(); // a guide or a "Show me how" card never follows the family out of the game
      else document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
    };
  },
});
