// games/fiveletters.js — Five-Letter Detective: find a secret word from colour-and-symbol clues. 2–3 players.
// Modes: Team (one iPad word, everyone agrees), Duel (one player sets the word in secret), Race (shared board, first to find it).
const FL_RULES = (() => {
  // A small solved board: secret PLANT. Inline attributes so it renders in the rules panel and the rule book.
  const rows = [
    { w: 'crane', m: [0, 0, 2, 2, 0], who: 'Shakti', col: '#e4572e' },
    { w: 'about', m: [1, 0, 0, 0, 2], who: 'Appa', col: '#2a9d8f' },
    { w: 'plant', m: [2, 2, 2, 2, 2], who: 'Amma', col: '#7b5ea7' },
  ];
  const FILL = ['#d9d4cb', '#8ecae6', '#f2b632'], SYM = ['', '🔄', '🎯'];
  const T = 44, G = 6, X0 = 80;
  let out = `<rect x="0" y="0" width="330" height="${rows.length * (T + G) + 16}" rx="12" fill="#fffdf8" stroke="#e4dccd" stroke-width="2"/>`;
  rows.forEach((r, i) => {
    const y = 8 + i * (T + G);
    out += `<circle cx="16" cy="${y + T / 2}" r="6" fill="${r.col}"/><text x="26" y="${y + T / 2 + 5}" font-size="13" font-weight="700" fill="#23303a">${r.who}</text>`;
    [...r.w].forEach((ch, k) => {
      const x = X0 + k * (T + G);
      out += `<rect x="${x}" y="${y}" width="${T}" height="${T}" rx="8" fill="${FILL[r.m[k]]}" stroke="${r.m[k] ? '#23303a' : '#b9b2a6'}" stroke-width="${r.m[k] ? 2 : 1}"/>`;
      out += `<text x="${x + T / 2}" y="${y + 31}" font-size="22" font-weight="900" fill="#23303a" text-anchor="middle">${ch.toUpperCase()}</text>`;
      if (SYM[r.m[k]]) out += `<text x="${x + T - 9}" y="${y + 13}" font-size="10" text-anchor="middle">${SYM[r.m[k]]}</text>`;
    });
  });
  return `<svg class="rd-fiveletters" viewBox="0 0 330 ${rows.length * (T + G) + 16}" width="330" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="Example board: CRANE, ABOUT, then PLANT">${out}</svg>`;
})();

TD.register({
  id: 'fiveletters',
  title: 'Five-Letter Detective',
  icon: '🔍',
  kind: 'board',
  players: '2–3',
  time: '10 min',
  skills: ['words', 'logic', 'teamwork'],
  coach: [
    'Which guess would test the most new letters?',
    'Which letters are crossed out? Can your next word avoid all of them?',
    'A blue letter is in the word but not there. Where else could it go?',
    'Most words have a vowel in the middle. Which vowels have you tried?',
    'Say three words that fit every clue. Which one tests the most new letters?',
    'Could a letter appear twice? Which words would that make?',
  ],
  debrief: [
    'Which guess taught you the most? Why?',
    'Was there a moment when you knew the word? Which clue did it?',
    'Which first word would you choose next time? Why?',
    'Did anyone want a different guess? Who was right?',
  ],
  blurb: 'Find a secret word in six guesses. Each letter shows 🎯 right place, 🔄 in the word, or grey not in it.',
  rules: `
    <h3>Goal</h3>
    <p class="goal">Find the secret word in six guesses or fewer.</p>
    <h3>Setting up</h3>
    <p>2 or 3 players share the iPad. For a first game pick <b>Team</b> and <b>5 letters</b>. New to it? Tap <b>🧭 Show me how</b> for a guided first turn.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Talk together and agree on a real word with the right number of letters.</li>
      <li>Tap the letters on the keyboard. Tap <b>⌫</b> to fix a mistake.</li>
      <li>Tap <b>Guess</b>. Each letter changes colour.</li>
      <li>Read the colours out loud. Then the next player types.</li>
    </ol>
    <p><b>🎯 Gold</b>: right letter, right place. <b>🔄 Blue</b>: the letter is in the word, but in another place. <b>Grey</b>: the letter is not in the word. The keyboard keeps the same colours, and crosses out grey letters.</p>
    <h3>How to win</h3>
    <p class="win">Get every letter gold before the rows run out.</p>
    <h3>Picture</h3>
    ${FL_RULES}
    <ul>
      <li><b>CRANE</b>: A and N are gold. C, R and E are grey.</li>
      <li><b>ABOUT</b>: A is blue, because it belongs in place 3. T is gold. B, O and U are grey.</li>
      <li>So the word is _ _ A N T, with no C, R, E, B, O or U. <b>PLANT</b> fits. Found in 3.</li>
    </ul>
    <hr>
    <h3>Other ways to play</h3>
    <ul>
      <li><b>Duel</b>: one player types a secret word where nobody can see. The others find it. The word maker scores 1 point for each guess used, and 7 if it isn't found. Everyone makes one word. Most points wins.</li>
      <li><b>Race</b> (2 or 3 players): one shared board and one secret word. Take turns to guess. Each row starts with the guesser's initial. You can use other people's clues. The first to find the word wins.</li>
      <li><b>4 letters</b> is easier. <b>6 letters</b> is harder.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>The first guess: use common letters like E, A, R, T, O, S.</li>
      <li>Early on, a word with 5 new letters often teaches you more than a word that fits.</li>
      <li>A letter can appear twice, like the two Ls in HELLO.</li>
      <li>Not sure? Tap <b>Does it fit?</b> It asks a question first, then shows the answer.</li>
    </ul>
    <h3>Head start (adult vs child)</h3>
    <p>Team: the child makes the final call on each guess. Race: the child takes the first guess, and the adult must use every clue so far in each guess (check by eye).</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Allow only five guesses. Does it change your first word?</li>
      <li>Play on paper: one person writes the clues by hand. Use symbols instead of colours.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Word guessing with right-place and wrong-place clues is an old pencil game. It is like Code Breaker, but with letters and real words.</p>`,

  mount(root) {
    const { h } = TD;
    const KEY = 'fiveletters:game', OKEY = 'fiveletters:opts';
    const W = TD.WORDS;
    let S = null, alive = true, gen = 0; // gen: which game a delayed end card belongs to
    const opts = Object.assign({ mode: 'team', len: 5 }, TD.store.get(OKEY, {}));
    injectCss();

    // ---------- motion (R5) ----------
    // Local GSAP timelines for the tile flip and the win bounce. The page is always painted in its end state first;
    // these only animate from the older look, so a tap, Take back, reduced motion or no GSAP all leave it right.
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
    // Flip the tiles of a new row one by one: each shows its colour at the half-turn. Changed keyboard keys take their
    // colour when the last tile lands. win: the row then bounces letter by letter. after: a row that fades in last.
    // The letter just typed pops into its tile.
    const popLast = () => { const t = root.querySelectorAll('.fl-row.cur .fl-t.set'); if (t.length) TD.fx.pop(t[t.length - 1], { scale: 1.12 }); };
    function revealRow(row, o) {
      o = o || {};
      const tiles = row ? Array.from(row.querySelectorAll('.fl-t')) : [];
      const n = tiles.length, gap = Math.min(0.16, 0.64 / Math.max(1, n - 1)), half = 0.13;
      return play((tl) => {
        tiles.forEach((t) => t.classList.add('pend'));
        tiles.forEach((t, i) => {
          const at = i * gap;
          tl.to(t, { rotationX: 90, transformPerspective: 500, duration: half, ease: 'power1.in' }, at)
            .call(() => t.classList.remove('pend'), null, at + half)
            .to(t, { rotationX: 0, duration: half, ease: 'power1.out' }, at + half);
        });
        const end = n ? (n - 1) * gap + 2 * half : 0;
        if (o.kb && o.old) {
          const now = keyStates(), keys = [];
          Object.keys(now).forEach((ch) => {
            if (now[ch] === o.old[ch]) return;
            const k = o.kb.querySelector('[data-k="' + ch + '"]');
            if (!k) return;
            const fin = { c: k.className, html: k.innerHTML }, was = o.old[ch];
            k.className = 'fl-k' + (was == null ? '' : ' m' + was);
            k.innerHTML = up(ch) + (was === 2 ? '<i>🎯</i>' : was === 1 ? '<i>🔄</i>' : '');
            keys.push(k);
            tl.call(() => { k.className = fin.c; k.innerHTML = fin.html; }, null, end);
          });
          if (keys.length) tl.fromTo(keys, { scale: 1.14 }, { scale: 1, duration: 0.22, ease: 'power2.out', immediateRender: false }, end);
        }
        if (o.win) tiles.forEach((t, i) => {
          const at = end + 0.06 + i * 0.08;
          tl.to(t, { y: -16, duration: 0.14, ease: 'power2.out' }, at).to(t, { y: 0, duration: 0.3, ease: 'bounce.out' }, at + 0.14);
        });
        if (o.after) tl.fromTo(o.after, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(1.6)' }, end + 0.12);
      });
    }

    // ---------- guided first turn (TD.guide) ----------
    // A step with `until: 'name'` waits for guideEvent('name') from the game; its Next button stays hidden.
    let gWait = null, wantGuide = false, guideTried = false;
    const setWait = (w) => { gWait = w; document.body.classList.toggle('fl-gwait', !!w); };
    function runGuide(steps) {
      const st = steps.map((s) => Object.assign({}, s, { next: s.next || !!s.until,
        target: () => { setWait(s.until || null); return typeof s.target === 'function' ? s.target() : root.querySelector(s.target); } }));
      return TD.guide(st, { id: 'fiveletters' }).then(() => setWait(null));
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
      const n = S.len;
      const steps = () => [
        { target: '.fl-kb', text: 'Tap ' + n + ' letters to make a real word. ⌫ fixes a mistake.', until: 'typed' },
        { target: '.fl-k.go', text: 'Tap Guess.', wait: 1000 },
        { target: () => root.querySelector('.fl-board .fl-row'), text: '🎯 Gold: right letter, right place. 🔄 Blue: in the word, wrong place. Grey: not in the word.', next: true },
        { target: '.fl-kb', text: 'The keyboard keeps the same colours. Your go: talk, agree on a word, and type it.', next: true },
      ];
      if (wantGuide) { wantGuide = false; runGuide(steps()); }
      else TD.offerGuide('fiveletters', () => runGuide(steps()));
    }
    const save = () => { if (S) TD.store.set(KEY, S); };
    const P = (i) => S.players[i];
    const up = (w) => w.toUpperCase();

    // marks: 2 right place, 1 in word elsewhere, 0 not in word (handles repeated letters)
    const mark = (secret, g) => {
      const m = Array(g.length).fill(0), left = {};
      for (let i = 0; i < g.length; i++) { if (g[i] === secret[i]) m[i] = 2; else left[secret[i]] = (left[secret[i]] || 0) + 1; }
      for (let i = 0; i < g.length; i++) if (m[i] !== 2 && left[g[i]]) { m[i] = 1; left[g[i]]--; }
      return m;
    };
    const fits = (cand) => S.guesses.every((q) => mark(cand, q.w).join('') === q.m.join(''));
    const pool = (len) => W.answers(len);
    const pickSecret = (len) => {
      const list = pool(len).filter((w) => W.level(w) <= (len === 6 ? 3 : 2));
      return TD.deck('fiveletters:' + len, list).next();
    };
    const rowsFor = (mode, n) => (mode === 'race' ? (n === 2 ? 8 : 9) : 6);

    // ---------- setup ----------
    function setup() {
      alive = true;
      TD.clear(root);
      const saved = TD.store.get(KEY, null);
      if (saved && saved.v === 1 && ['enter', 'play', 'roundover'].includes(saved.phase) && Array.isArray(saved.players)) {
        root.appendChild(h('div', { class: 'card fl-resume mb' },
          h('h2', null, 'A game is saved'),
          h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + ' · ' + saved.guesses.length + ' guess' + (saved.guesses.length === 1 ? '' : 'es') + ' so far'),
          h('div', { class: 'row mt' },
            h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game'))));
      }
      const extra = h('div', { class: 'fl-opts' });
      const seg = (items, key) => h('div', { class: 'seg' }, items.map(([v, label]) => h('button', {
        class: 'seg-btn' + (opts[key] === v ? ' on' : ''),
        onclick: () => { opts[key] = v; TD.store.set(OKEY, opts); drawOpts(); },
      }, label)));
      const drawOpts = () => {
        TD.clear(extra);
        extra.appendChild(h('h3', null, 'How do you play?'));
        extra.appendChild(seg([['team', '🤝 Team'], ['duel', '🙈 Duel'], ['race', '🏁 Race']], 'mode'));
        extra.appendChild(h('p', { class: 'muted small' }, {
          team: 'The iPad picks a word. Take turns typing. Agree on each guess together.',
          duel: 'Each player types a secret word once. The others find it. The word maker scores the guesses used.',
          race: 'The iPad picks a word. Take turns on one shared board. The first to find it wins.',
        }[opts.mode]));
        extra.appendChild(h('h3', { class: 'mt' }, 'Word length'));
        extra.appendChild(seg([[4, '4 (easier)'], [5, '5 letters'], [6, '6 (harder)']], 'len'));
        extra.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => {
          wantGuide = true; const go = root.querySelector('.setup .btn.primary.big'); if (go) go.click();
        } }, '🧭 Show me how (a guided first turn)')));
      };
      drawOpts();
      TD.playerSetup(root, { id: 'fiveletters', min: 2, max: 3, title: "Who's playing detective?", extra }, startNew);
    }

    function startNew(players) {
      S = { v: 1, players, mode: opts.mode, len: opts.len, rows: rowsFor(opts.mode, players.length),
        round: 0, scores: players.map(() => 0), secret: '', guesses: [], turn: 0, setter: -1, phase: 'play' };
      startRound();
    }

    function startRound() {
      S.guesses = [];
      if (S.mode === 'duel') {
        S.setter = S.round; S.secret = ''; S.phase = 'enter'; S.turn = nextGuesser(S.setter);
        save(); goEnter();
      } else {
        S.secret = pickSecret(S.len); S.setter = -1; S.turn = 0; S.phase = 'play';
        save(); renderPlay();
      }
    }
    function resume() { if (S.phase === 'enter') goEnter(); else if (S.phase === 'roundover') renderEnd(); else renderPlay(); }
    const nextGuesser = (from) => {
      for (let k = 1; k <= S.players.length; k++) { const j = (from + k) % S.players.length; if (j !== S.setter) return j; }
      return from;
    };

    // ---------- shared widgets ----------
    const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    function keyStates() {
      const st = {};
      for (const q of S.guesses) [...q.w].forEach((ch, i) => { st[ch] = Math.max(st[ch] == null ? -1 : st[ch], q.m[i]); });
      return st;
    }
    function keyboard(st, onKey, onBack, onEnter, enterLabel, enterOk) {
      const kb = h('div', { class: 'fl-kb' });
      ROWS.forEach((r, ri) => {
        const row = h('div', { class: 'fl-kr' });
        if (ri === 2) row.appendChild(h('button', { class: 'fl-k wide back', 'aria-label': 'Delete', onclick: onBack }, '⌫'));
        for (const ch of r) {
          const s = st[ch];
          row.appendChild(h('button', { class: 'fl-k' + (s == null ? '' : ' m' + s), 'data-k': ch, 'aria-label': ch + (s === 2 ? ' right place' : s === 1 ? ' in the word' : s === 0 ? ' not in the word' : ''),
            onclick: () => onKey(ch) }, up(ch), s === 2 ? h('i', null, '🎯') : s === 1 ? h('i', null, '🔄') : null));
        }
        if (ri === 2) row.appendChild(h('button', { class: 'fl-k wide go', disabled: !enterOk, onclick: onEnter }, enterLabel));
        kb.appendChild(row);
      });
      return kb;
    }
    // A short tag for a player: the first letter, or two letters when names share one (Appa and Amma: Ap, Am).
    const initial = (who) => {
      const one = (n) => n.slice(0, 1).toUpperCase();
      return S.players.filter((q) => one(q.name) === one(who.name)).length > 1 ? one(who.name) + who.name.slice(1, 2).toLowerCase() : one(who.name);
    };
    // The key just tapped gives a small press, since every tap repaints the keyboard (iPad Safari shows no :active).
    const pressed = (ch) => { const k = root.querySelector('.fl-kb [data-k="' + ch + '"]'); if (k) TD.fx.pop(k, { scale: 0.9 }); };
    function tileRow(word, marks, len, cls, who) {
      const row = h('div', { class: 'fl-row' + (cls ? ' ' + cls : ''), style: who ? '--pc:' + who.color : null, 'data-who': who ? initial(who) : null });
      for (let i = 0; i < len; i++) {
        const ch = word[i];
        const m = marks ? marks[i] : null;
        row.appendChild(h('div', { class: 'fl-t' + (ch ? ' set' : '') + (m != null ? ' m' + m : '') },
          ch ? up(ch) : '', m === 2 ? h('i', null, '🎯') : m === 1 ? h('i', null, '🔄') : null));
      }
      return row;
    }

    // ---------- duel: one player sets the word ----------
    async function goEnter() {
      const p = P(S.setter);
      TD.clear(root);
      root.appendChild(h('div', { class: 'card center fl-wait' }, h('div', { class: 'fl-wait-emoji' }, '🔍'), h('p', null, p.name + ' is choosing a secret word.')));
      await TD.passTo(p, 'Choose a secret ' + S.len + '-letter word. Everyone else, look away.');
      if (!alive) return;
      renderEnter();
    }
    function renderEnter() {
      const p = P(S.setter);
      let entry = '', msg = '';
      const paint = () => {
        TD.clear(root);
        const banner = TD.turnBanner(); banner.set(p, p.name + ': choose a secret word');
        const full = entry.length === S.len;
        const ok = full && W.isWord(entry) && W.isKidSafe(entry);
        root.appendChild(h('div', { class: 'fl-enter' }, banner,
          h('div', { class: 'fl-board' }, tileRow(entry, null, S.len, 'cur')),
          h('p', { class: 'fl-status' + (full ? (ok ? ' ok' : ' bad') : '') }, msg || (ok ? '✅ Remember it. Don\'t say it. Tap Lock.' : full ? '❌ ' + (W.isKidSafe(entry) ? up(entry) + ' is not in the word list.' : 'Choose a different word.') + ' Tap ⌫ and try another.' : 'Type a real ' + S.len + '-letter word.')),
          keyboard({}, (ch) => { if (entry.length < S.len) { entry += ch; msg = ''; TD.sound('tap'); paint(); popLast(); pressed(ch); } },
            () => { entry = entry.slice(0, -1); msg = ''; paint(); }, () => { if (!ok) { TD.fx.shake(root.querySelector('.fl-row.cur'), { px: 9, sound: 'nope' }); return; } lock(); }, '🔒 Lock', full),
          h('div', { class: 'row center' }, h('button', { class: 'btn ghost', onclick: () => { entry = TD.pick(pool(S.len).filter((w) => W.level(w) <= 2)); msg = ''; paint(); } }, '🎲 Pick one for me'))));
      };
      async function lock() {
        S.secret = entry; S.phase = 'play'; save(); TD.sound('place');
        TD.clear(root);
        root.appendChild(h('div', { class: 'card center fl-wait' }, h('div', { class: 'fl-wait-emoji' }, '🔒'), h('p', null, 'The word is locked.')));
        await TD.passTo(P(S.turn), p.name + ' has chosen a secret word. Time to find it.');
        if (!alive) return;
        renderPlay();
      }
      paint();
    }

    // ---------- guessing ----------
    // The Duel score strip: active = the card to light (the guesser, or -1); the word maker gets a ✏️ label.
    function duelBar(active) {
      const sb = TD.scorebar(S.players); sb.update(S.scores, active);
      const cell = sb.querySelectorAll('.pscore')[S.setter];
      if (cell) { cell.classList.add('fl-maker'); cell.querySelector('span').appendChild(h('small', null, '✏️ word maker')); }
      return sb;
    }
    function renderPlay() {
      let entry = '', msg = '', fitStep = 0, undoArmed = false, giveArmed = false;

      function submit() {
        settle();
        if (entry.length !== S.len) return;
        if (!W.isWord(entry) || !W.isKidSafe(entry)) { paint(); TD.fx.shake(root.querySelector('.fl-row.cur'), { px: 9, sound: 'nope' }); return; }
        const old = keyStates();
        const m = mark(S.secret, entry);
        S.guesses.push({ p: S.turn, w: entry, m });
        const g = entry; entry = ''; fitStep = 0; undoArmed = false; giveArmed = false;
        if (m.every((x) => x === 2)) { S.phase = 'solved'; save(); endRound(true); return; }
        if (S.guesses.length >= S.rows) { S.phase = 'missed'; save(); TD.sound('nope'); endRound(true); return; }
        TD.sound(m.some((x) => x) ? 'pop' : 'tap');
        S.turn = S.mode === 'duel' ? nextGuesser(S.turn) : (S.turn + 1) % S.players.length;
        msg = S.guesses.length === 1 ? explain(g, m) : '';
        save(); paint();
        const rows = root.querySelectorAll('.fl-board .fl-row.who');
        revealRow(rows[S.guesses.length - 1], { kb: root.querySelector('.fl-kb'), old });
      }
      function explain(g, m) {
        const gold = [...g].filter((_, i) => m[i] === 2).map(up), blue = [...g].filter((_, i) => m[i] === 1).map(up);
        let s = '';
        if (gold.length) s += gold.join(', ') + ' 🎯 right place. ';
        if (blue.length) s += blue.join(', ') + ' 🔄 in the word, another place. ';
        if (m.includes(0)) s += 'Grey letters are not in it. ';
        return s + P(S.turn).name + ': type the next guess.';
      }

      function paint() {
        TD.clear(root);
        const p = P(S.turn);
        const banner = TD.turnBanner();
        const left = S.rows - S.guesses.length;
        banner.set(p, S.mode === 'team' ? p.name + ' types · guess ' + (S.guesses.length + 1) + ' of ' + S.rows
          : S.mode === 'duel' ? p.name + "'s guess at " + P(S.setter).name + "'s word"
            : p.name + "'s turn · " + left + ' rows left');
        const play = h('div', { class: 'fl-play' });
        const side = h('div', { class: 'fl-side' }, banner);
        // Duel: the strip lights the guesser (whose turn it is); the word maker is labelled.
        if (S.mode === 'duel') side.appendChild(duelBar(S.turn));
        // Race: a colour key for the initials at the start of each row.
        if (S.mode === 'race') side.appendChild(h('div', { class: 'fl-key' }, S.players.map((pl) => h('span', { style: '--pc:' + pl.color }, h('i', null, initial(pl)), pl.name))));

        const board = h('div', { class: 'fl-board' + (S.mode === 'race' ? ' race' : ''), style: '--len:' + S.len + ';--rows:' + S.rows });
        S.guesses.forEach((q) => board.appendChild(tileRow(q.w, q.m, S.len, 'who', P(q.p))));
        if (S.guesses.length < S.rows) board.appendChild(tileRow(entry, null, S.len, 'cur who', p));
        for (let i = S.guesses.length + 1; i < S.rows; i++) board.appendChild(tileRow('', null, S.len, 'empty'));

        const full = entry.length === S.len;
        // Checked against the word list as soon as the row is full (never against the secret word).
        const real = full && W.isWord(entry) && W.isKidSafe(entry);
        const why = full && !real ? '❌ ' + (W.isKidSafe(entry) ? up(entry) + ' is not in the word list.' : 'That word is not allowed here.') + ' Tap ⌫ and try another word.' : '';
        const status = why || msg || (full ? '✅ ' + p.name + ': tap Guess, or Does it fit? first.'
          : entry.length ? p.name + ': ' + (S.len - entry.length) + ' more letter' + (S.len - entry.length === 1 ? '' : 's') + '.'
            : S.guesses.length === 0 ? p.name + ': type any ' + S.len + '-letter word, then tap Guess.'
              : p.name + ': type a ' + S.len + '-letter word. ' + (S.mode === 'team' ? 'Agree on it first.' : 'Use the clues.'));
        const right = h('div', { class: 'fl-right' });
        right.appendChild(h('div', { class: 'fl-status' + (why ? ' bad' : full && !msg ? ' ok' : '') }, status));
        right.appendChild(h('div', { class: 'fl-legend' }, h('span', { class: 'lg m2' }, '🎯 right place'), h('span', { class: 'lg m1' }, '🔄 in the word'), h('span', { class: 'lg m0' }, 'grey: not in it')));
        const fit = h('div', { class: 'fl-fit' });
        if (real && S.guesses.length) {
          if (fitStep === 0) fit.appendChild(h('button', { class: 'btn ghost', onclick: () => { fitStep = 1; paint(); } }, '🧐 Does it fit?'));
          else {
            fit.appendChild(h('p', null, 'Look at each row. If ' + up(entry) + ' were the word, would every row get the same colours?'));
            if (fitStep === 1) fit.appendChild(h('button', { class: 'btn ghost', onclick: () => { fitStep = 2; paint(); } }, 'Show me the answer'));
            else fit.appendChild(fitAnswer(entry));
          }
        }
        right.appendChild(fit);
        right.appendChild(keyboard(keyStates(),
          (ch) => { settle(); if (entry.length < S.len) { entry += ch; msg = ''; fitStep = 0; TD.sound('tap'); paint(); popLast(); pressed(ch); } },
          () => { settle(); entry = entry.slice(0, -1); msg = ''; fitStep = 0; paint(); }, submit, 'Guess', full));
        const last = S.guesses[S.guesses.length - 1];
        right.appendChild(h('div', { class: 'fl-tools' },
          h('button', { class: 'btn ghost', onclick: showTips }, '💡 How to think'),
          last ? h('button', { class: 'btn ghost', onclick: () => {
            settle();
            if (!undoArmed) { undoArmed = true; paint(); return; }
            S.guesses.pop(); S.turn = last.p; undoArmed = false; msg = 'Took back ' + up(last.w) + '. ' + P(last.p).name + ': type a guess.';
            save(); paint();
          } }, undoArmed ? 'Tap again to take back' : '↶ Take back') : null,
          h('button', { class: 'btn ghost', onclick: () => {
            settle();
            if (!giveArmed) { giveArmed = true; paint(); return; }
            S.phase = 'gaveup'; save(); TD.sound('nope'); endRound(true);
          } }, giveArmed ? 'Tap again to give up' : '🏳️ Give up')));
        side.appendChild(board);
        play.appendChild(side); play.appendChild(right);
        root.appendChild(play);
        if (real) guideEvent('typed');
        maybeGuide();
      }

      function fitAnswer(cand) {
        for (let i = 0; i < S.guesses.length; i++) {
          const q = S.guesses[i], m = mark(cand, q.w);
          if (m.join('') !== q.m.join('')) {
            const k = m.findIndex((x, j) => x !== q.m[j]);
            const why = q.m[k] === 2 ? up(q.w[k]) + ' must be in place ' + (k + 1)
              : q.m[k] === 1 ? up(q.w[k]) + ' must be in the word, but not in place ' + (k + 1)
                : up(q.w[k]) + (q.w.split(q.w[k]).length > 2 ? ' is not in the word that many times' : ' is not in the word');
            return h('p', { class: 'fl-no' }, '❌ Not quite. Row ' + (i + 1) + ' (' + up(q.w) + ') says ' + why + '.');
          }
        }
        const n = pool(S.len).filter(fits).length;
        return h('p', { class: 'fl-yes' }, '✅ It fits every row. ' + (n <= 1 ? 'Few common words fit now.' : 'About ' + n + ' common words still fit.'));
      }
      paint();
    }

    function showTips() {
      const ov = h('div', { class: 'fl-tips-ov', onclick: (e) => { if (e.target === ov) ov.remove(); } },
        h('div', { class: 'fl-tips card' },
          h('h2', null, '💡 How to think'),
          h('ul', null,
            h('li', null, 'Which guess would test the most new letters?'),
            h('li', null, 'Common letters first: E, A, R, I, O, T, N, S.'),
            h('li', null, 'Grey letters are out. Try not to use them again.'),
            h('li', null, 'A 🔄 blue letter needs a new place. Which places are still open?'),
            h('li', null, 'Say the pattern out loud: "something, A, N, something".')),
          h('button', { class: 'btn primary wide', onclick: () => ov.remove() }, 'Back to the board')));
      root.appendChild(ov);
    }

    // ---------- end ----------
    // anim: the round ended on this device just now (not a resume), so the last row flips and the card waits for it.
    function endRound(anim) {
      const n = S.guesses.length, solved = S.phase === 'solved', gave = S.phase === 'gaveup';
      const last = S.guesses[n - 1];
      S.found = solved;
      const g0 = ++gen;
      let card;
      if (S.mode === 'duel') {
        const pts = solved ? n : S.rows + 1;
        S.scores[S.setter] += pts; S.lastPts = pts; S.round++;
        S.phase = S.round >= S.players.length ? 'over' : 'roundover';
        if (S.phase === 'over') {
          const best = Math.max(...S.scores), win = S.players.filter((_, i) => S.scores[i] === best);
          card = () => TD.gameOver({ title: win.length > 1 ? 'A tie: ' + win.map((p) => p.name).join(' and ') : win[0].name + ' wins!',
            sub: (win.length > 1 ? 'Their words' : win[0].name + "'s word") + ' took the most guesses to find: ' + best + ' points. ' +
              S.players.map((p, i) => p.name + ' ' + S.scores[i]).join(' · '), color: win.length > 1 ? '#1f4e5f' : win[0].color,
            winner: win.length > 1 ? win : win[0], players: S.players });
        } else card = () => {}; // the round's result shows on the board and in the status line, not on a card
      } else {
        S.phase = 'over';
        const race = S.mode === 'race' ? { winner: solved ? P(last.p) : null, players: S.players } : {};
        if (!solved) card = () => TD.gameOver(Object.assign({ title: 'The word was ' + up(S.secret), sub: gave ? 'You stopped after ' + n + ' guesses.' : 'All ' + S.rows + ' rows were used. Which clue was hardest to use?', color: '#1f4e5f' }, race));
        else if (S.mode === 'race') card = () => TD.gameOver(Object.assign({ title: P(last.p).name + ' found it!', sub: P(last.p).name + ' typed ' + up(S.secret) + ' first, on guess ' + n + ' of the shared board.', color: P(last.p).color }, race));
        else card = () => TD.gameOver({ title: 'Found together in ' + n + ' guess' + (n === 1 ? '' : 'es'), sub: 'The word was ' + up(S.secret) + '. ' + (S.rows - n) + ' row' + (S.rows - n === 1 ? '' : 's') + ' to spare. ' + trailText(), color: '#2a9d8f', coop: true });
      }
      save();
      const board = renderEnd();
      if (!anim) { card(); return; }
      // The result shows on the board first: the last row flips (and bounces on a win), or the answer row appears.
      const rows = board.querySelectorAll('.fl-row');
      const row = gave ? null : rows[n - 1], ans = board.querySelector('.fl-row.answer');
      revealRow(row, { win: solved, after: ans })
        .then(() => { if (solved && row) TD.fx.burst(row, P(last.p).color, { n: 14, spread: 70 }); return pause(solved ? 700 : 500); })
        .then(() => { if (alive && g0 === gen) card(); });
    }

    // Everyday words that fit the clues: before any guess, then after each one.
    function trail() {
      const words = pool(S.len), out = [words.length];
      let left = words;
      for (const q of S.guesses) { left = left.filter((w) => mark(w, q.w).join('') === q.m.join('')); out.push(left.length); }
      return out;
    }
    const trailText = () => { const t = trail(); return t.length > 1 ? 'Words that fitted: ' + t.join(' → ') + '.' : ''; };
    function renderEnd() {
      TD.clear(root);
      const last = S.guesses[S.guesses.length - 1];
      const banner = TD.turnBanner();
      if (S.mode === 'duel' && S.phase === 'over') {
        const best = Math.max(...S.scores), win = S.players.filter((_, i) => S.scores[i] === best);
        banner.set(win.length > 1 ? { color: '#1f4e5f' } : win[0], win.length > 1 ? 'A tie on ' + best + ' points' : win[0].name + ' wins with ' + best + ' points');
      } else if (S.found && last && S.mode === 'team') banner.set({ color: '#2a9d8f' }, 'Found together: ' + up(S.secret) + ' in ' + S.guesses.length);
      else if (S.found && last) banner.set(P(last.p), P(last.p).name + ' found ' + up(S.secret));
      else banner.set({ color: '#1f4e5f' }, 'The word was ' + up(S.secret));
      const side = h('div', { class: 'fl-side' }, banner);
      if (S.mode === 'duel') side.appendChild(S.phase === 'roundover' ? duelBar(-1) : (() => { const sb = TD.scorebar(S.players); sb.update(S.scores, -1); return sb; })());
      const board = h('div', { class: 'fl-board' + (S.mode === 'race' ? ' race' : ''), style: '--len:' + S.len + ';--rows:' + (S.guesses.length + 1) });
      S.guesses.forEach((q) => board.appendChild(tileRow(q.w, q.m, S.len, 'who', P(q.p))));
      if (!S.found) board.appendChild(tileRow(S.secret, Array(S.len).fill(2), S.len, 'answer'));
      side.appendChild(board);
      const right = h('div', { class: 'fl-right' });
      right.appendChild(h('div', { class: 'fl-status' }, (S.found ? 'Found in ' + S.guesses.length + ' of ' + S.rows + ' rows.' : 'Not found. The last row shows the word.') +
        (S.mode === 'duel' && S.lastPts != null ? ' ' + P(S.setter).name + ' scores ' + S.lastPts + '.' : '')));
      // The detective's trail: how many everyday words still fitted after each guess. Which guess taught the most?
      const tr = trail();
      if (tr.length > 1) right.appendChild(h('div', { class: 'fl-trail' }, h('b', null, '🔎 Detective\'s trail'),
        h('div', { class: 'fl-trail-n' }, tr.map((n, i) => [i ? h('span', { class: 'fl-arrow' }, '→') : null, h('span', { class: 'fl-tn' + (i === 0 ? ' start' : '') }, String(n))])),
        h('p', { class: 'muted small' }, 'Everyday words that could still be the answer, at the start and after each guess. Which guess taught you the most?')));
      const btns = h('div', { class: 'row center' });
      if (S.mode === 'duel' && S.phase === 'roundover') {
        btns.appendChild(h('button', { class: 'btn primary big', onclick: () => { settle(); gen++; startRound(); } }, 'Next: ' + P(S.round).name + ' chooses a word'));
      } else {
        const players = S.players;
        btns.appendChild(h('button', { class: 'btn primary big', onclick: () => { settle(); gen++; TD.store.del(KEY); startNew(players.slice(1).concat(players[0])); } }, 'Play again'));
        btns.appendChild(h('button', { class: 'btn ghost', onclick: () => { settle(); gen++; TD.store.del(KEY); S = null; setup(); } }, 'Change setup'));
      }
      right.appendChild(h('div', { class: 'game-over mt' }, btns));
      root.appendChild(h('div', { class: 'fl-play' }, side, right));
      return board;
    }

    function injectCss() {
      if (document.getElementById('css-fiveletters')) return;
      const css = `
.game-fiveletters .fl-wait { max-width: 520px; margin: 40px auto; }
.game-fiveletters .fl-wait-emoji { font-size: 3.5rem; }
.game-fiveletters .fl-resume { max-width: 520px; margin-left: auto; margin-right: auto; }
.game-fiveletters .fl-opts .seg { margin-bottom: 6px; }
.game-fiveletters .fl-play { display: flex; flex-direction: column; gap: 8px; }
.game-fiveletters .fl-side { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.game-fiveletters .fl-side .turn, .game-fiveletters .fl-enter .turn { margin: 0; }
.game-fiveletters .fl-side .scorebar { margin: 0; }
.game-fiveletters .fl-right { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.game-fiveletters .fl-board {
  --t: min(calc((100vw - 64px) / var(--len, 5) - 6px), calc((100dvh - 500px) / var(--rows, 6) - 6px), 64px);
  display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px; border-radius: 18px;
  background: linear-gradient(180deg, #2b3944, #1f2b33); box-shadow: inset 0 2px 8px rgba(0,0,0,.4), 0 3px 0 #141c22;
}
.game-fiveletters .fl-row { display: flex; gap: 6px; position: relative; }
.game-fiveletters .fl-row.who::before { content: ''; position: absolute; left: -14px; top: 50%; width: 9px; height: 9px; margin-top: -5px; border-radius: 50%; background: var(--pc); box-shadow: 0 0 0 2px #fff; }
/* Race: whose guess each row was, as an initial in the guesser's colour (80% colour + 20% black keeps white text readable) */
.game-fiveletters .fl-board.race { --t: min(calc((100vw - 110px) / var(--len, 5) - 6px), calc((100dvh - 540px) / var(--rows, 6) - 6px), 64px); padding-left: 40px; padding-right: 40px; }
.game-fiveletters .fl-board.race .fl-row.who::before { content: attr(data-who); left: -35px; width: 29px; height: 26px; margin-top: -13px; border-radius: 99px; letter-spacing: -.02em; display: flex; align-items: center; justify-content: center;
  font-size: .9rem; font-weight: 900; color: #fff; background: color-mix(in srgb, var(--pc) 80%, black); box-shadow: 0 0 0 2px #fff; }
.game-fiveletters .fl-key { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; font-weight: 800; font-size: .9rem; }
.game-fiveletters .fl-key span { display: inline-flex; align-items: center; gap: 5px; }
.game-fiveletters .fl-key i { font-style: normal; min-width: 24px; height: 24px; padding: 0 4px; border-radius: 99px; display: inline-flex; align-items: center; justify-content: center; color: #fff; font-size: .8rem; background: color-mix(in srgb, var(--pc) 80%, black); }
.game-fiveletters .pscore.fl-maker span small { display: block; font-size: .72rem; font-weight: 800; color: var(--muted); }
.game-fiveletters .fl-status.bad { color: #8a2d0e; }
.game-fiveletters .fl-status.ok { color: #145c41; }
.game-fiveletters .fl-trail { text-align: center; background: #fffdf8; border: 2px solid var(--line); border-radius: 14px; padding: 8px 10px; }
.game-fiveletters .fl-trail-n { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 4px 6px; margin: 4px 0; font-weight: 900; font-size: 1.25rem; }
.game-fiveletters .fl-tn { background: #fbe7b0; color: #6b4a00; border-radius: 99px; padding: 0 10px; }
.game-fiveletters .fl-tn.start { background: #ece6dc; color: #4b545c; }
.game-fiveletters .fl-arrow { color: var(--muted); }
.game-fiveletters .fl-t {
  width: max(30px, var(--t)); height: max(30px, var(--t)); border-radius: 10px; position: relative;
  display: flex; align-items: center; justify-content: center; font-weight: 900; color: #fff;
  font-size: calc(max(30px, var(--t)) * .55); background: #3a4a56; border: 2px solid #52636f;
}
.game-fiveletters .fl-row.empty .fl-t { background: #2f3d47; border-color: #3a4a56; }
.game-fiveletters .fl-row.cur .fl-t { border-color: #9fb2bf; }
.game-fiveletters .fl-row.cur .fl-t.set { background: #fffdf8; color: var(--ink); border-color: #fff; }
.game-fiveletters .fl-t.m0 { background: #d9d4cb; color: #4b545c; border-color: #b9b2a6; }
.game-fiveletters .fl-t.m1 { background: #8ecae6; color: #10303f; border-color: #fff; }
.game-fiveletters .fl-t.m2 { background: #f2b632; color: #3b2a00; border-color: #fff; }
.game-fiveletters .fl-t i { position: absolute; top: 1px; right: 3px; font-style: normal; font-size: calc(max(30px, var(--t)) * .22); line-height: 1; }
.game-fiveletters .fl-row .fl-t.pend { background: #fffdf8; color: var(--ink); border-color: #fff; }
.game-fiveletters .fl-row .fl-t.pend i { visibility: hidden; }
.game-fiveletters .fl-row.answer .fl-t { box-shadow: 0 0 0 3px #2a9d8f; }
.game-fiveletters .fl-status { text-align: center; font-weight: 800; min-height: 3em; display: flex; align-items: center; justify-content: center; line-height: 1.3; font-size: 1rem; }
.game-fiveletters .fl-legend { display: flex; justify-content: center; gap: 6px; flex-wrap: wrap; font-size: .82rem; font-weight: 800; }
.game-fiveletters .lg { border-radius: 99px; padding: 2px 10px; }
.game-fiveletters .lg.m2 { background: #f2b632; color: #3b2a00; }
.game-fiveletters .lg.m1 { background: #8ecae6; color: #10303f; }
.game-fiveletters .lg.m0 { background: #d9d4cb; color: #4b545c; }
.game-fiveletters .fl-fit { text-align: center; }
.game-fiveletters .fl-fit:empty { display: none; }
.game-fiveletters .fl-fit .btn { min-height: 44px; padding: 6px 14px; }
.game-fiveletters .fl-fit p { font-size: .95rem; margin-top: 4px; line-height: 1.3; }
.game-fiveletters .fl-yes { color: #145c41; font-weight: 800; }
.game-fiveletters .fl-no { color: #8a2d0e; font-weight: 800; }
.game-fiveletters .fl-kb { display: flex; flex-direction: column; gap: 6px; }
.game-fiveletters .fl-kr { display: flex; gap: 5px; justify-content: center; }
.game-fiveletters .fl-k {
  flex: 1 1 0; max-width: 60px; min-width: 0; min-height: 52px; border: 0; border-radius: 10px; position: relative;
  font-weight: 900; font-size: 1.25rem; color: var(--ink); padding: 0;
  background: linear-gradient(180deg, #fff, #f1ebdf); box-shadow: 0 3px 0 #cfc4b0;
}
.game-fiveletters .fl-k:active { transform: translateY(2px); box-shadow: 0 1px 0 #cfc4b0; }
.game-fiveletters .fl-k.wide { flex: 1.6 1 0; max-width: 96px; font-size: 1rem; }
.game-fiveletters .fl-k.go { background: linear-gradient(180deg, #3bb3a4, #2a9d8f); color: #fff; box-shadow: 0 3px 0 #1d6f65; }
.game-fiveletters .fl-k:disabled { opacity: .4; }
/* key states shared by the word-game keyboards: m0 = not in it (crossed out), m1 = in it elsewhere, m2 = right place */
.game-fiveletters .fl-k.m0 { background: #ddd6ca; color: #8f887d; box-shadow: none; }
.game-fiveletters .fl-k.m0::after { content: ''; position: absolute; left: 22%; right: 22%; top: 50%; height: 3px; background: #c0392b; transform: rotate(-35deg); border-radius: 2px; }
.game-fiveletters .fl-k.m1 { background: #8ecae6; color: #10303f; box-shadow: 0 3px 0 #5c9fbf; }
.game-fiveletters .fl-k.m2 { background: #f2b632; color: #3b2a00; box-shadow: 0 3px 0 #b9860f; }
.game-fiveletters .fl-k i { position: absolute; top: 1px; right: 2px; font-style: normal; font-size: .55rem; }
.game-fiveletters .fl-tools { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; }
.game-fiveletters .fl-tools .btn { min-height: 44px; padding: 6px 12px; font-size: .9rem; }
.game-fiveletters .fl-enter { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
.game-fiveletters .fl-enter .fl-board { --t: 60px; }
@media (max-width: 520px) {
  .game-fiveletters .fl-board { --t: min(calc((100vw - 64px) / var(--len, 5) - 6px), calc((100dvh - 520px) / var(--rows, 6) - 6px), 56px); padding: 8px; gap: 5px; }
  .game-fiveletters .fl-board.race { --t: min(calc((100vw - 110px) / var(--len, 5) - 6px), calc((100dvh - 545px) / var(--rows, 6) - 6px), 56px); padding-left: 38px; padding-right: 38px; }
  .game-fiveletters .fl-row { gap: 5px; }
  .game-fiveletters .fl-k { min-height: 46px; font-size: 1.05rem; border-radius: 8px; }
  .game-fiveletters .fl-kr { gap: 4px; }
  .game-fiveletters .fl-kb { gap: 5px; }
  .game-fiveletters .fl-status { font-size: .9rem; min-height: 2.7em; }
  .game-fiveletters .fl-tools { flex-wrap: nowrap; }
  .game-fiveletters .fl-tools .btn { font-size: .8rem; padding: 4px 8px; white-space: nowrap; }
  .game-fiveletters .fl-legend { font-size: .75rem; }
  .game-fiveletters .fl-play, .game-fiveletters .fl-right, .game-fiveletters .fl-side { gap: 6px; }
}
@media (min-width: 760px) and (min-height: 1000px) {
  .game-fiveletters .fl-k { min-height: 70px; font-size: 1.6rem; max-width: 74px; }
  .game-fiveletters .fl-k.wide { max-width: 110px; font-size: 1.1rem; }
  .game-fiveletters .fl-board { --t: min(calc((100vw - 64px) / var(--len, 5) - 6px), calc((100dvh - 580px) / var(--rows, 6) - 6px), 80px); }
  .game-fiveletters .fl-board.race { --t: min(calc((100vw - 110px) / var(--len, 5) - 6px), calc((100dvh - 620px) / var(--rows, 6) - 6px), 80px); }
}
/* landscape: board on the left, clues and keyboard on the right */
@media (min-width: 900px) and (max-height: 900px) {
  .game-fiveletters .fl-play { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); gap: 16px; align-items: start; }
  .game-fiveletters .fl-board { --t: min(calc((44vw - 40px) / var(--len, 5) - 6px), calc((100dvh - 250px) / var(--rows, 6) - 6px), 72px); }
  .game-fiveletters .fl-board.race { --t: min(calc((44vw - 110px) / var(--len, 5) - 6px), calc((100dvh - 290px) / var(--rows, 6) - 6px), 66px); }
  .game-fiveletters .fl-k { min-height: 72px; font-size: 1.5rem; max-width: 70px; }
  .game-fiveletters .fl-right { align-self: center; }
}
.game-fiveletters .fl-tips-ov { position: fixed; inset: 0; z-index: 60; background: rgba(20,30,38,.5); display: flex; align-items: center; justify-content: center; padding: 16px; }
.game-fiveletters .fl-tips { max-width: 520px; width: 100%; }
.game-fiveletters .fl-tips ul { padding-left: 20px; margin: 6px 0 14px; }
.game-fiveletters .fl-tips li + li { margin-top: 6px; }
body.fl-gwait .td-guide-bubble .btn.primary { display: none; }`;
      document.head.appendChild(h('style', { id: 'css-fiveletters' }, css));
    }

    setup();
    return () => {
      alive = false; gen++; settle(); setWait(null);
      if (TD.guideCancel) TD.guideCancel(); // a guide or a "Show me how" card never follows the family out of the game
      else document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
    };
  },
});
