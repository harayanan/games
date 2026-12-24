// games/hangman.js — Hangman with a melting snowman: guess letters of a hidden word or phrase. 2–3 players.
// Modes: the iPad picks (topics from TD.WORDS.topics, Easy/Medium/Hard) or one player types a secret word.
// The snowman loses one part per wrong letter; at the last one it is a puddle.
const HM_SNOW = (k, lives, opts) => {
  // k = wrong letters so far, lives = wrong letters allowed. Returns an inline SVG string (inline attributes only).
  const stage = lives ? Math.min(8, Math.round((k * 8) / lives)) : 0;
  const s = 1 - stage * 0.035;
  const sunR = 14 + stage * 1.8;
  const o = opts || {};
  let g = '';
  g += `<rect x="0" y="0" width="200" height="220" rx="16" fill="#dff1fb"/>`;
  g += `<circle cx="168" cy="34" r="${sunR}" fill="#f2b632"/><circle cx="168" cy="34" r="${sunR + 6}" fill="none" stroke="#f2b632" stroke-width="2" stroke-dasharray="4 6" opacity=".7"/>`;
  g += `<circle cx="162" cy="31" r="2" fill="#6b4a00"/><circle cx="173" cy="31" r="2" fill="#6b4a00"/><path d="M161 39 q7 5 13 0" stroke="#6b4a00" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  g += `<path d="M0 186 q50 -16 100 -6 q60 10 100 -4 v44 h-200z" fill="#ffffff"/>`;
  // puddle
  g += `<ellipse cx="100" cy="202" rx="${18 + stage * 9}" ry="${5 + stage * 1.2}" fill="#9fd3ec" opacity=".85"/>`;
  const by = 160, my = 160 - 62 * s, hy = my - 46 * s;
  if (stage < 8) {
    g += `<circle cx="100" cy="${by}" r="${40 * s}" fill="#fff" stroke="#b8d4e3" stroke-width="2"/>`;
    g += `<circle cx="100" cy="${my}" r="${29 * s}" fill="#fff" stroke="#b8d4e3" stroke-width="2"/>`;
    if (stage < 2) g += `<path d="M${100 - 27 * s} ${my} l-26 -18 m10 7 l-6 -12" stroke="#7a4b24" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    if (stage < 1) g += `<path d="M${100 + 27 * s} ${my} l26 -18 m-10 7 l6 -12" stroke="#7a4b24" stroke-width="4" stroke-linecap="round" fill="none"/>`;
    if (stage < 4) for (let i = -1; i <= 1; i++) g += `<circle cx="100" cy="${my + i * 10 * s}" r="3.2" fill="#23303a"/>`;
    if (stage < 7) {
      g += `<circle cx="100" cy="${hy}" r="${21 * s}" fill="#fff" stroke="#b8d4e3" stroke-width="2"/>`;
      g += `<circle cx="93" cy="${hy - 4}" r="2.8" fill="#23303a"/><circle cx="107" cy="${hy - 4}" r="2.8" fill="#23303a"/>`;
      g += `<path d="M91 ${hy + 8} q9 6 18 0" stroke="#23303a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      if (stage < 6) g += `<path d="M100 ${hy + 1} l18 4 l-18 3z" fill="#f07c1b"/>`;
      if (stage < 5) g += `<rect x="84" y="${hy - 22 * s - 4}" width="32" height="5" rx="2" fill="#23303a"/><rect x="89" y="${hy - 22 * s - 26}" width="22" height="23" rx="3" fill="#23303a"/><rect x="89" y="${hy - 22 * s - 9}" width="22" height="4" fill="#e4572e"/>`;
    }
    if (stage < 3) g += `<path d="M${100 - 22 * s} ${hy + 18 * s} q22 10 44 0 l-2 7 q-20 8 -40 0z" fill="#e4572e"/><path d="M${106} ${hy + 22 * s} l6 20 l7 -2 l-5 -19z" fill="#c74624"/>`;
    if (stage > 0) g += `<path d="M${100 + 30 * s} ${by + 26 * s} q3 6 0 9 q-3 -3 0 -9z" fill="#9fd3ec"/><path d="M${100 - 34 * s} ${by + 18 * s} q3 6 0 9 q-3 -3 0 -9z" fill="#9fd3ec"/>`;
  }
  // fallen things lie in the puddle
  if (stage >= 5) g += `<g transform="translate(40 190) rotate(-18)"><rect x="0" y="0" width="28" height="4" rx="2" fill="#23303a"/><rect x="4" y="-18" width="20" height="18" rx="3" fill="#23303a"/><rect x="4" y="-6" width="20" height="3" fill="#e4572e"/></g>`;
  if (stage >= 6) g += `<path d="M128 196 l16 3 l-16 4z" fill="#f07c1b"/>`;
  if (stage >= 8) g += `<circle cx="93" cy="198" r="3" fill="#23303a"/><circle cx="107" cy="198" r="3" fill="#23303a"/><path d="M91 204 q9 6 18 0" stroke="#23303a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M60 204 l-20 -6" stroke="#7a4b24" stroke-width="4" stroke-linecap="round"/><path d="M142 205 l20 -7" stroke="#7a4b24" stroke-width="4" stroke-linecap="round"/>`;
  const label = stage >= 8 ? 'The snowman has melted into a puddle' : 'A snowman with ' + (lives - k) + ' wrong letters to spare';
  return `<svg class="${o.cls || 'rd-hangman'}" viewBox="0 0 200 220" ${o.size ? `width="${o.size}"` : ''} style="${o.style || 'max-width:100%;height:auto;display:block;margin:10px auto'}" role="img" aria-label="${label}">${g}</svg>`;
};

const HM_RULES_PIC = (() => {
  // Example: CAMEL, wrong letters S and T, so two parts have melted (7 allowed: arms first).
  const word = 'camel', shown = 'ca_el', wrong = 'ST';
  let tiles = '';
  [...shown].forEach((ch, i) => {
    const x = 214 + i * 38;
    tiles += `<rect x="${x}" y="70" width="32" height="40" rx="6" fill="${ch === '_' ? '#fffdf8' : '#2b3944'}" stroke="#2b3944" stroke-width="2"/>`;
    if (ch !== '_') tiles += `<text x="${x + 16}" y="98" font-size="22" font-weight="900" fill="#fff" text-anchor="middle">${ch.toUpperCase()}</text>`;
  });
  tiles += `<text x="214" y="56" font-size="14" font-weight="800" fill="#66707a">Topic: Animals · 5 letters</text>`;
  tiles += `<text x="214" y="140" font-size="14" font-weight="800" fill="#8a2d0e">Not in it: ${wrong.split('').join(', ')}</text>`;
  tiles += `<text x="214" y="164" font-size="14" font-weight="800" fill="#145c41">Found: C, A, E, L</text>`;
  void word;
  const snow = HM_SNOW(2, 7, { style: '' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return `<svg class="rd-hangman" viewBox="0 0 410 220" width="410" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="Example: CA_EL with two wrong letters"><g>${snow}</g>${tiles}</svg>`;
})();

TD.register({
  id: 'hangman',
  title: 'Hangman',
  icon: '⛄',
  kind: 'board',
  players: '2–3',
  time: '15 min',
  skills: ['words', 'strategy', 'logic'],
  coach: [
    'Which vowel have you not tried yet?',
    'The most common letters in English are E, T, A, O, I, N, S, R. Which are left?',
    'Look at the shape. How long is each word? Say a few words that fit.',
    'Which letters often end a word? Think of S, E, D, Y.',
    'Is it time to solve? Or is one more letter safer?',
    'Which letter would show up most in this word, if it is there?',
  ],
  debrief: [
    'Which letter helped the most? Why did you pick it?',
    'When did you first know the answer?',
    'Which letters would you try first next time?',
    'Was the snowman ever in danger? What saved it?',
  ],
  blurb: 'Guess the hidden word one letter at a time. Each wrong letter melts a bit of the snowman.',
  rules: `
    <h3>Goal</h3>
    <p class="goal">Find the hidden word before the snowman melts.</p>
    <h3>Setting up</h3>
    <p>2 or 3 players share the iPad. Pick <b>iPad picks</b>, a topic and <b>Easy</b> for a first game. New to it? Tap <b>🧭 Show me how</b> for a guided first turn.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Look at the blanks. Each blank is one letter.</li>
      <li>Tap one letter on the keyboard.</li>
      <li>In the word? It appears in every place it belongs. You score 1 point for each.</li>
      <li>Not in the word? A part of the snowman melts.</li>
      <li>Know the answer? Tap <b>Solve it</b>, type the whole word and tap <b>Guess</b>.</li>
    </ol>
    <p>Then it is the next player's turn. A right solve scores 1 point for each blank still left. A wrong solve melts a part.</p>
    <h3>How to win</h3>
    <p class="win">After the last puzzle, the most points wins.</p>
    <h3>Picture</h3>
    ${HM_RULES_PIC}
    <ul>
      <li>The topic is Animals. The word has 5 letters.</li>
      <li>S and T were wrong, so two parts melted.</li>
      <li>The word shows C A _ E L. Which animal fits? Tap <b>Solve it</b>.</li>
    </ul>
    <hr>
    <h3>Other ways to play</h3>
    <ul>
      <li><b>One player sets</b>: one person types a secret word or short phrase where nobody can see. The others guess. The word maker scores 1 point for each part that melts, and 2 more if the snowman melts away. Everyone sets once.</li>
      <li><b>Easy</b> allows 8 wrong letters, <b>Medium</b> 7 and <b>Hard</b> 6. Hard words use rarer letters.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Start with vowels: A, E, I, O, U. They are the gold keys.</li>
      <li>Common letters first: E, T, A, O, I, N, S, R.</li>
      <li>Say the pattern out loud: "C, A, blank, E, L".</li>
      <li>The 💡 Hint button asks a question first. Tap again to see the common letters left.</li>
    </ul>
    <h3>Head start (adult vs child)</h3>
    <p>Adults pick Hard words for the child to set, or give the child the first turn of every puzzle. In One player sets, adults can agree not to use vowels until a consonant is found (check by eye).</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Vowels cost 1 point to buy. Does that change what you pick?</li>
      <li>Draw your own picture on paper instead of a snowman. How many parts does it need?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Guessing a word from blanks and letters is an old pencil game, more than 100 years old. Here a snowman melts instead.</p>`,

  mount(root) {
    const { h } = TD;
    const KEY = 'hangman:game', OKEY = 'hangman:opts';
    const W = TD.WORDS;
    let S = null, alive = true, gen = 0; // gen: which puzzle a delayed end card belongs to
    let topicsOpen = false, endUndoArmed = false;
    const opts = Object.assign({ mode: 'ipad', topic: 'Any', level: 'easy', each: 1 }, TD.store.get(OKEY, {}));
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
    // Letters pop into their tiles one after another.
    const popIn = (tiles, delay) => play((tl) => {
      Array.from(tiles).forEach((t, i) => tl.fromTo(t, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(2)' }, (delay || 0) + i * 0.09));
    });
    // A wrong letter: the old snowman lies over the new one and sinks into the puddle as it fades, so the part that
    // melted slides away, the puddle grows and anything that fell draws itself in underneath.
    function melt(scene, fromWrong) {
      if (!scene) return Promise.resolve();
      return play((tl) => {
        const now = scene.querySelector('svg.hm-pic');
        const ov = h('div', { class: 'hm-ghost', html: HM_SNOW(fromWrong, S.lives, { cls: 'hm-pic', style: '' }) });
        scene.appendChild(ov);
        tl.fromTo(ov, { opacity: 1, y: 0 }, { opacity: 0, y: 12, duration: 0.6, ease: 'power1.in' }, 0)
          .call(() => ov.remove(), null, 0.6);
        if (now) tl.fromTo(now, { scaleY: 1.03, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.6, ease: 'power1.out' }, 0);
      });
    }
    const save = () => { if (S) TD.store.set(KEY, S); };
    const P = (i) => S.players[i];
    const up = (w) => w.toUpperCase();
    const LIVES = { easy: 8, medium: 7, hard: 6 };
    const FREQ = 'etaoinsrhldcumwfgypbvkjxqz';
    const VOWELS = 'aeiou';
    const topics = W.topics;
    const topicNames = Object.keys(topics);

    // ---------- guided first turn (TD.guide) ----------
    let wantGuide = false, guideTried = false;
    function maybeGuide() {
      if (S.log.length || S.round || (guideTried && !wantGuide)) return;
      guideTried = true;
      const steps = () => {
        const nx = P(nextTurn(S.turn)).name;
        return [
          { target: () => root.querySelector('.hm-kb'), text: 'Tap one letter. A vowel (A, E, I, O, U) is a good start.', wait: 600 },
          { target: () => root.querySelector('.hm-right .hm-word'), text: 'A right letter shows in every place it belongs. A wrong letter melts the snowman a little.', next: true },
          { target: () => root.querySelector('.hm-tools .btn.sun'), text: 'Know the word? Tap Solve it on your turn. Your go, ' + nx + '.', next: true },
        ];
      };
      const run = () => TD.guide(steps(), { id: 'hangman' });
      if (wantGuide) { wantGuide = false; run(); }
      else TD.offerGuide('hangman', run);
    }

    // ---------- choosing puzzles ----------
    const hardness = (e) => {
      const u = new Set(e.replace(/ /g, ''));
      let s = u.size;
      for (const ch of u) s += 'jqxz'.includes(ch) ? 3 : 'kvwyb'.includes(ch) ? 1.5 : 'fgpmh'.includes(ch) ? 0.5 : 0;
      return s;
    };
    function listFor(topic, level) {
      const items = topic === 'Any' ? topicNames.flatMap((t) => topics[t].map((e) => [t, e])) : (topics[topic] || []).map((e) => [topic, e]);
      const sorted = items.slice().sort((a, b) => hardness(a[1]) - hardness(b[1]));
      const n = sorted.length, third = Math.ceil(n / 3);
      return level === 'easy' ? sorted.slice(0, third) : level === 'medium' ? sorted.slice(third, 2 * third) : sorted.slice(2 * third);
    }
    const pickPuzzle = (topic, level) => TD.deck('hangman:' + topic + ':' + level, listFor(topic, level)).next();

    // ---------- setup ----------
    function setup() {
      alive = true;
      TD.clear(root);
      const saved = TD.store.get(KEY, null);
      if (saved && saved.v === 1 && ['enter', 'play', 'roundover'].includes(saved.phase) && Array.isArray(saved.players)) {
        root.appendChild(h('div', { class: 'card hm-resume mb' },
          h('h2', null, 'A game is saved'),
          h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + ' · puzzle ' + (saved.round + 1) + ' of ' + saved.total),
          h('div', { class: 'row mt' },
            h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game'))));
      }
      const extra = h('div', { class: 'hm-opts' });
      const seg = (items, key) => h('div', { class: 'seg' }, items.map(([v, label]) => h('button', {
        class: 'seg-btn' + (opts[key] === v ? ' on' : ''),
        onclick: () => { opts[key] = v; TD.store.set(OKEY, opts); drawOpts(); },
      }, label)));
      const drawOpts = () => {
        TD.clear(extra);
        extra.appendChild(h('h3', null, 'Who makes the puzzle?'));
        extra.appendChild(seg([['ipad', '🤖 iPad picks'], ['set', '🙈 One player sets']], 'mode'));
        if (opts.mode === 'ipad') {
          // One row that opens the topic chips, so Start stays on screen.
          extra.appendChild(h('h3', { class: 'mt' }, 'Topic'));
          extra.appendChild(h('button', { class: 'hm-topic hm-topicrow' + (topicsOpen ? ' open' : ''), 'aria-expanded': String(topicsOpen),
            onclick: () => { topicsOpen = !topicsOpen; drawOpts(); } }, (opts.topic === 'Any' ? '🎲 Any topic' : opts.topic) + (topicsOpen ? ' ▴' : ' ▾  change')));
          if (topicsOpen) extra.appendChild(h('div', { class: 'hm-topics' }, ['Any', ...topicNames].map((t) => h('button', {
            class: 'hm-topic' + (opts.topic === t ? ' on' : ''), onclick: () => { opts.topic = t; topicsOpen = false; TD.store.set(OKEY, opts); drawOpts(); },
          }, t === 'Any' ? '🎲 Any topic' : t))));
          extra.appendChild(h('h3', { class: 'mt' }, 'Puzzles'));
          extra.appendChild(seg([[1, 'One each'], [2, 'Two each']], 'each'));
        } else extra.appendChild(h('p', { class: 'muted small' }, 'Each player types one secret word or phrase. The others guess it.'));
        extra.appendChild(h('h3', { class: 'mt' }, 'Level'));
        extra.appendChild(seg([['easy', 'Easy · 8'], ['medium', 'Medium · 7'], ['hard', 'Hard · 6']], 'level'));
        extra.appendChild(h('p', { class: 'muted small' }, 'The number is how many wrong letters the snowman can take.'));
        extra.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => {
          wantGuide = true; const go = root.querySelector('.setup .btn.primary.big'); if (go) go.click();
        } }, '🧭 Show me how (a guided first turn)')));
      };
      drawOpts();
      TD.playerSetup(root, { id: 'hangman', min: 2, max: 3, title: "Who's guessing?", extra }, startNew);
    }

    function startNew(players) {
      const total = opts.mode === 'set' ? players.length : players.length * opts.each;
      S = { v: 1, players, mode: opts.mode, topic: opts.topic, level: opts.level, lives: LIVES[opts.level], total,
        round: 0, scores: players.map(() => 0), answer: '', hint: '', guessed: [], wrong: 0, log: [], turn: 0, setter: -1, phase: 'play' };
      startRound();
    }
    function startRound() {
      S.guessed = []; S.wrong = 0; S.log = [];
      if (S.mode === 'set') {
        S.setter = S.round % S.players.length; S.answer = ''; S.hint = ''; S.phase = 'enter';
        S.turn = (S.setter + 1) % S.players.length;
        save(); goEnter();
      } else {
        const [t, e] = pickPuzzle(S.topic, S.level);
        S.answer = e; S.hint = t; S.setter = -1; S.turn = S.round % S.players.length; S.phase = 'play';
        save(); renderPlay();
      }
    }
    function resume() { if (S.phase === 'enter') goEnter(); else if (S.phase === 'roundover') renderRoundEnd(); else renderPlay(); }
    const nextTurn = (from) => {
      for (let k = 1; k <= S.players.length; k++) { const j = (from + k) % S.players.length; if (j !== S.setter) return j; }
      return from;
    };
    const letters = () => S.answer.replace(/ /g, '');
    const blanksLeft = () => [...letters()].filter((ch) => !S.guessed.includes(ch)).length;

    // ---------- keyboards ----------
    // The same QWERTY layout and key size as the other word games (Five-Letter Detective, Jotto, Ghost, Word Ladder).
    function abcKeys(onKey, stateOf) {
      const kb = h('div', { class: 'hm-kb' });
      ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach((r) => {
        kb.appendChild(h('div', { class: 'hm-kr' }, [...r].map((ch) => {
          const st = stateOf ? stateOf(ch) : '';
          return h('button', { class: 'hm-k' + (VOWELS.includes(ch) ? ' vow' : '') + (st ? ' ' + st : ''), 'data-k': ch, disabled: !!st,
            'aria-label': ch + (st === 'hit' ? ' found' : st === 'miss' ? ' not in it' : ''), onclick: () => onKey(ch) }, up(ch));
        })));
      });
      return kb;
    }
    function typeKeys(onKey, onBack, onSpace, onGo, goLabel, goOk) {
      const kb = h('div', { class: 'hm-kb typing' });
      ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach((r, ri) => {
        const row = h('div', { class: 'hm-kr' });
        if (ri === 2) row.appendChild(h('button', { class: 'hm-k wide back', 'aria-label': 'Delete', onclick: onBack }, '⌫'));
        for (const ch of r) row.appendChild(h('button', { class: 'hm-k', 'data-k': ch, onclick: () => onKey(ch) }, up(ch)));
        if (ri === 2) row.appendChild(h('button', { class: 'hm-k wide go', disabled: !goOk, onclick: onGo }, goLabel));
        kb.appendChild(row);
      });
      if (onSpace) kb.appendChild(h('div', { class: 'hm-kr' }, h('button', { class: 'hm-k space', 'aria-label': 'Space', onclick: onSpace }, 'space')));
      return kb;
    }
    // clsOf(j): an extra class for the j-th letter (spaces not counted), e.g. the solve cursor.
    function wordTiles(text, show, extraCls, clsOf) {
      const box = h('div', { class: 'hm-word' + (extraCls ? ' ' + extraCls : '') });
      let j = 0;
      text.split(' ').forEach((wd) => {
        box.appendChild(h('div', { class: 'hm-wd' }, [...wd].map((ch) => {
          const vis = show(ch), extra = clsOf ? clsOf(j) : '';
          j++;
          return h('div', { class: 'hm-t' + (vis ? ' on' : '') + (extra ? ' ' + extra : ''), 'data-ch': ch }, vis ? up(vis === true ? ch : vis) : '');
        })));
      });
      return box;
    }
    // The key just tapped gives a small press, since every tap repaints the keyboard (iPad Safari shows no :active).
    const pressed = (ch) => { const k = root.querySelector('.hm-kb [data-k="' + ch + '"]'); if (k) TD.fx.pop(k, { scale: 0.9 }); };

    // ---------- one player sets ----------
    async function goEnter() {
      const p = P(S.setter);
      TD.clear(root);
      root.appendChild(h('div', { class: 'card center hm-wait' }, h('div', { class: 'hm-wait-emoji' }, '⛄'), h('p', null, p.name + ' is choosing a secret word.')));
      await TD.passTo(p, 'Type a secret word or short phrase. Everyone else, look away.');
      if (!alive) return;
      renderEnter();
    }
    function renderEnter() {
      const p = P(S.setter);
      let entry = '', hint = '', step = 'word', anyway = false; // anyway: "Use anyway" was tapped once for a word not in the list
      const clean = () => entry.trim().replace(/ +/g, ' ');
      const paint = () => {
        TD.clear(root);
        const banner = TD.turnBanner(); banner.set(p, p.name + ': choose a secret word');
        const wrap = h('div', { class: 'hm-enter' }, banner);
        const c = clean();
        const odd = c.split(' ').filter((w) => w && !W.isWord(w));
        const rude = c.split(' ').some((w) => w && !W.isKidSafe(w));
        if (step === 'word') {
          wrap.appendChild(h('div', { class: 'hm-entry' }, c ? wordTiles(c, () => true, 'small') : h('span', { class: 'muted' }, 'Your word appears here')));
          const short = c.replace(/ /g, '').length < 3;
          // Checked as you type against the word list. A word not in the list needs a second tap ("Use anyway"), so
          // names still work but a typo like GIRAF doesn't slip through.
          wrap.appendChild(h('p', { class: 'hm-status' + (short ? '' : rude || odd.length ? ' bad' : ' ok') }, rude ? '❌ Choose a different word. Tap ⌫.' : short ? 'Type a word or a short phrase. At least 3 letters.'
            : odd.length ? (anyway ? 'Is ' + up(odd[0]) + ' a name, or spelt right? Tap Use anyway again to keep it.' : '❌ ' + up(odd[0]) + ' is not in the word list. Is it spelt right?')
              : '✅ Good. Tap Next to choose a hint.'));
          wrap.appendChild(typeKeys((ch) => { if (entry.length < 24) { entry += ch; anyway = false; TD.sound('tap'); paint(); pressed(ch); } },
            () => { entry = entry.slice(0, -1); anyway = false; paint(); }, () => { if (entry && !entry.endsWith(' ') && entry.length < 23) { entry += ' '; paint(); } },
            () => {
              if (rude || (odd.length && !anyway)) { anyway = !rude; paint(); TD.fx.shake(root.querySelector('.hm-entry'), { px: 9, sound: 'nope' }); return; }
              step = 'hint'; paint();
            }, odd.length && !rude ? 'Use anyway' : 'Next', !short));
        } else {
          wrap.appendChild(h('div', { class: 'hm-entry' }, wordTiles(c, () => true, 'small')));
          wrap.appendChild(h('p', { class: 'hm-status' }, 'Which topic is it from? Tap one, or No hint.'));
          wrap.appendChild(h('div', { class: 'hm-topics' }, ['', ...topicNames].map((t) => h('button', {
            class: 'hm-topic' + (hint === t ? ' on' : ''), onclick: () => { hint = t; paint(); },
          }, t || 'No hint'))));
          wrap.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn ghost', onclick: () => { step = 'word'; paint(); } }, '← Change word'),
            h('button', { class: 'btn primary big', onclick: lock }, '🔒 Lock')));
        }
        root.appendChild(wrap);
      };
      async function lock() {
        S.answer = clean(); S.hint = hint; S.phase = 'play'; save(); TD.sound('place');
        TD.clear(root);
        root.appendChild(h('div', { class: 'card center hm-wait' }, h('div', { class: 'hm-wait-emoji' }, '🔒'), h('p', null, 'The word is locked.')));
        await TD.passTo(P(S.turn), p.name + ' has chosen a word. Time to guess.');
        if (!alive) return;
        renderPlay();
      }
      paint();
    }

    // ---------- play ----------
    // Take back the last try in S.log (a letter, a wrong solve, or the solve that ended the puzzle). Returns it.
    function undoTry() {
      const last = S.log.pop();
      if (!last) return null;
      if (last.solve) {
        if (!last.ok) { S.wrong--; if (S.mode === 'set') S.scores[S.setter] -= 1; }
        else { S.scores[last.p] -= last.n; if (last.before) S.guessed = last.before.slice(); delete S.solvedBy; }
      } else {
        S.guessed = S.guessed.filter((x) => x !== last.l);
        if (last.n) S.scores[last.p] -= last.n; else { S.wrong--; if (S.mode === 'set') S.scores[S.setter] -= 1; }
      }
      S.turn = last.p;
      return last;
    }
    function renderPlay(msg0) {
      let msg = msg0 || '', hintStep = 0, undoArmed = false, solving = false;
      // Solve it: a cursor walks every letter of the answer. A typed letter that matches a shown letter at the cursor
      // steps over it (she typed the whole word); any other letter goes into the next blank (she typed only the
      // missing letters). Both ways work. fillv: blank position -> letter; trail: what each tap did, for ⌫.
      let fillv = {}, cur = 0, trail = [];
      const L = () => [...letters()];
      const shownAt = (j) => S.guessed.includes(L()[j]);
      const blanks = () => L().map((_, j) => j).filter((j) => !shownAt(j));
      const solveReady = () => blanks().every((j) => fillv[j]);
      function solveKey(ch) {
        const n = L().length;
        if (cur >= n) return false;
        if (shownAt(cur) && ch === L()[cur]) { trail.push({ j: cur, from: cur, step: true }); cur++; return true; }
        let j = cur;
        while (j < n && shownAt(j)) j++;
        if (j >= n) return false;
        fillv[j] = ch; trail.push({ j, from: cur }); cur = j + 1;
        return true;
      }
      function solveBack() {
        const t = trail.pop();
        if (!t) return;
        if (!t.step) delete fillv[t.j];
        cur = t.from;
      }

      function finished() {
        if (blanksLeft() === 0) return 'solved';
        if (S.wrong >= S.lives) return 'melted';
        return '';
      }
      function pickLetter(ch) {
        settle();
        if (S.guessed.includes(ch)) return;
        const n = [...letters()].filter((x) => x === ch).length;
        const p = S.turn, before = { guessed: S.guessed.slice(), wrong: S.wrong };
        S.guessed.push(ch);
        S.log.push({ p, l: ch, n });
        hintStep = 0; undoArmed = false;
        if (n) { S.scores[p] += n; TD.sound('pop'); msg = up(ch) + ' is in it ' + (n === 1 ? 'once' : n + ' times') + '. ' + P(p).name + ' scores ' + n + '.'; }
        else { S.wrong++; if (S.mode === 'set') S.scores[S.setter] += 1; TD.sound('splash'); msg = 'No ' + up(ch) + '. The snowman melts a little.'; }
        after(before, n ? ch : null);
      }
      // before: the puzzle as it was, so the change can be shown on the new board. hit: the letter just found.
      function after(before, hit) {
        const f = finished();
        if (f) { endPuzzle(f, before); return; }
        S.turn = nextTurn(S.turn);
        save(); paint();
        if (hit) popIn(root.querySelectorAll('.hm-right .hm-word .hm-t[data-ch="' + hit + '"]'));
        else if (before && S.wrong > before.wrong) melt(root.querySelector('.hm-scene'), before.wrong);
      }
      function trySolve() {
        settle();
        if (!solveReady()) { TD.fx.shake(root.querySelector('.hm-right .hm-word'), { px: 9, sound: 'nope' }); return; }
        const before = { guessed: S.guessed.slice(), wrong: S.wrong };
        const target = letters();
        const guess = L().map((ch, j) => (shownAt(j) ? ch : fillv[j] || '')).join('');
        const p = S.turn;
        solving = false; hintStep = 0; undoArmed = false;
        if (guess === target) {
          const left = blanksLeft();
          S.scores[p] += left;
          S.log.push({ p, solve: true, ok: true, n: left, before: S.guessed.slice() });
          [...target].forEach((ch) => { if (!S.guessed.includes(ch)) S.guessed.push(ch); });
          S.solvedBy = p;
          TD.sound('chime');
          endPuzzle('solved', before);
        } else {
          S.wrong++; if (S.mode === 'set') S.scores[S.setter] += 1;
          S.log.push({ p, solve: true, ok: false });
          TD.sound('splash');
          msg = 'Not ' + up(guess) + '. The snowman melts a little.';
          after(before, null);
        }
      }
      function undo() {
        settle();
        const last = undoTry();
        if (!last) return;
        msg = 'Took back ' + P(last.p).name + "'s last try.";
        save(); paint();
      }

      function paint() {
        TD.clear(root);
        const p = S.turn, pl = P(p);
        const banner = TD.turnBanner();
        banner.set(pl, solving ? pl.name + ': type the answer' : pl.name + "'s turn");
        const sb = TD.scorebar(S.players); sb.update(S.scores, p);
        const left = h('div', { class: 'hm-left' }, banner, sb);
        const spare = S.lives - S.wrong;
        const picHtml = HM_SNOW(S.wrong, S.lives, { cls: 'hm-pic', style: '' });
        left.appendChild(h('div', { class: 'hm-scene', html: picHtml }));
        left.appendChild(h('div', { class: 'hm-spare' }, '⛄ ' + spare + ' wrong letter' + (spare === 1 ? '' : 's') + ' to spare'));
        const right = h('div', { class: 'hm-right' });
        const nLet = letters().length, nW = S.answer.split(' ').length;
        right.appendChild(h('div', { class: 'hm-info' }, (S.hint ? 'Topic: ' + S.hint + ' · ' : '') + (nW > 1 ? nW + ' words, ' : '') + nLet + ' letters' +
          (S.mode === 'set' ? ' · ' + P(S.setter).name + "'s word" : '') + ' · puzzle ' + (S.round + 1) + ' of ' + S.total));
        if (solving) {
          let idx = 0;
          right.appendChild(wordTiles(S.answer, (ch) => {
            const j = idx++;
            if (shownAt(j)) return true;
            return fillv[j] || '';
          }, 'solving', (j) => (j === cur ? 'cur' : '')));
          const ready = solveReady();
          right.appendChild(h('div', { class: 'hm-status' }, ready ? pl.name + ': tap Guess.' : trail.length ? pl.name + ': keep typing.' : pl.name + ': type the whole word. Typing only the missing letters works too.'));
          right.appendChild(typeKeys((ch) => { settle(); if (solveKey(ch)) { TD.sound('tap'); paint(); pressed(ch); } }, () => { settle(); solveBack(); paint(); }, null,
            trySolve, 'Guess', ready));
          right.appendChild(h('div', { class: 'hm-tools' }, h('button', { class: 'btn ghost', onclick: () => { settle(); solving = false; paint(); } }, 'Cancel')));
        } else {
          right.appendChild(wordTiles(S.answer, (ch) => S.guessed.includes(ch)));
          const miss = S.guessed.filter((ch) => !letters().includes(ch));
          right.appendChild(h('div', { class: 'hm-miss' + (miss.length ? '' : ' none') }, miss.length ? 'Not in it: ' + miss.map(up).join(' ') : 'No wrong letters yet.'));
          right.appendChild(h('div', { class: 'hm-status' + (msg ? ' news' : '') }, (msg ? msg + ' ' : '') + pl.name + ': tap a letter, or Solve it.'));
          if (hintStep) {
            const tried = new Set(S.guessed);
            const vow = [...VOWELS].filter((ch) => !tried.has(ch));
            right.appendChild(h('div', { class: 'hm-hint' },
              h('p', null, 'Which vowels have you not tried? Which common letters are left?'),
              hintStep === 1 ? h('button', { class: 'btn ghost', onclick: () => { hintStep = 2; paint(); } }, 'Show me')
                : h('p', { class: 'hm-yes' }, 'Vowels not tried: ' + (vow.map(up).join(' ') || 'none') + '. Common letters left: ' + [...FREQ].filter((ch) => !tried.has(ch)).slice(0, 4).map(up).join(' ') + '.')));
          }
          right.appendChild(abcKeys((ch) => { pickLetter(ch); pressed(ch); }, (ch) => (S.guessed.includes(ch) ? (letters().includes(ch) ? 'hit' : 'miss') : '')));
          right.appendChild(h('div', { class: 'hm-tools' },
            h('button', { class: 'btn sun', onclick: () => { settle(); solving = true; fillv = {}; cur = 0; trail = []; paint(); } }, '✍️ Solve it'),
            h('button', { class: 'btn ghost', onclick: () => { settle(); hintStep = hintStep ? 0 : 1; paint(); } }, '💡 Hint'),
            S.log.length ? h('button', { class: 'btn ghost', onclick: () => { settle(); if (!undoArmed) { undoArmed = true; paint(); return; } undoArmed = false; undo(); } }, undoArmed ? 'Tap again to take back' : '↶ Take back') : null));
        }
        root.appendChild(h('div', { class: 'hm-play' + (hintStep ? ' hinting' : '') }, left, right));
        if (!solving) maybeGuide();
      }
      paint();
    }

    // before: the puzzle just before the last try (not given on a resume). The result shows on the board first:
    // the missing letters pop in and the word lights up (on a solve the melted parts come back one by one), or the
    // snowman melts and the answer appears. A card comes only at the end of the whole game.
    function endPuzzle(how, before) {
      S.result = how;
      if (how === 'melted' && S.mode === 'set') S.scores[S.setter] += 2;
      S.round++;
      S.phase = S.round >= S.total ? 'over' : 'roundover';
      save();
      const g0 = ++gen;
      endUndoArmed = false;
      renderRoundEnd();
      const ans = up(S.answer);
      const lastBy = S.log.length ? P(S.log[S.log.length - 1].p) : null;
      let card = null;
      if (S.phase === 'over') {
        const best = Math.max(...S.scores), win = S.players.filter((_, i) => S.scores[i] === best);
        card = () => TD.gameOver({ title: win.length > 1 ? 'A tie: ' + win.map((p) => p.name).join(' and ') : win[0].name + ' wins!',
          sub: (win.length > 1 ? 'They scored' : win[0].name + ' scored') + ' the most points' + (S.mode === 'set' ? '.' : ' for letters found and solves.') + ' ' +
            S.players.map((p, i) => p.name + ' ' + S.scores[i]).join(' · ') + '. ' +
            (how === 'solved' ? 'Last word: ' + ans + '.' : 'The snowman melted. It was ' + ans + '.'), color: win.length > 1 ? '#1f4e5f' : win[0].color,
          winner: win.length > 1 ? win : win[0], players: S.players });
      }
      if (!before) { if (card) card(); return; }
      const tiles = Array.from(root.querySelectorAll('.hm-right .hm-word .hm-t'));
      const fresh = tiles.filter((t) => !before.guessed.includes(t.getAttribute('data-ch')));
      const col = lastBy ? lastBy.color : '#2a9d8f';
      const show = how === 'solved'
        ? Promise.all([restore(root.querySelector('.hm-scene'), before.wrong), popIn(fresh).then(() => {
          if (g0 !== gen) return;
          TD.fx.glowLine(tiles, col, { gap: 0.04 }); TD.fx.burst(root.querySelector('.hm-right .hm-word'), col, { n: 14, spread: 80 });
        })]).then(() => pause(card ? 800 : 0))
        : Promise.all([melt(root.querySelector('.hm-scene'), before.wrong), popIn(fresh, 0.3)]).then(() => pause(card ? 600 : 0));
      if (how !== 'solved') TD.sound('splash');
      show.then(() => { if (alive && g0 === gen && card) card(); });
    }
    // Saved: the melted parts pop back on one at a time and the sun shrinks. The page already shows the whole snowman.
    function restore(scene, from) {
      if (!scene || !from) return Promise.resolve();
      if (!TD.fx.still()) scene.innerHTML = HM_SNOW(from, S.lives, { cls: 'hm-pic', style: '' });
      return play((tl) => {
        for (let k = from; k >= 0; k--) {
          tl.call(() => {
            if (!scene.isConnected) return;
            scene.innerHTML = HM_SNOW(k, S.lives, { cls: 'hm-pic', style: '' });
            if (k < from) TD.fx.pop(scene.querySelector('svg'), { scale: 1.04 });
          }, null, (from - k) * 0.26);
        }
      });
    }
    // One line on what the last try did: "Appa solved it: +4 (1 for each blank left)."
    function roundLine() {
      const last = S.log[S.log.length - 1], by = last ? P(last.p) : null;
      if (S.result !== 'solved') return 'The snowman melted' + (S.mode === 'set' ? ': ' + P(S.setter).name + ' +2' : '');
      if (!by) return 'Found it';
      if (last.solve) return by.name + ' solved it: +' + last.n + ' (1 for each blank left)';
      return by.name + ' found the last letter: +' + last.n;
    }
    // Take back on the result screen: the puzzle opens again just before the last try.
    function undoRoundEnd() {
      settle(); gen++;
      if (!S.log.length) return;
      if (S.result === 'melted' && S.mode === 'set') S.scores[S.setter] -= 2;
      S.round--; S.phase = 'play'; delete S.result;
      document.querySelectorAll('.celebrate.td-over').forEach((n) => n.remove());
      const last = undoTry();
      save();
      renderPlay('Took back ' + P(last.p).name + "'s last try.");
    }

    function renderRoundEnd() {
      TD.clear(root);
      const banner = TD.turnBanner();
      const over = S.phase === 'over';
      const line = roundLine();
      if (over) {
        const best = Math.max(...S.scores), win = S.players.filter((_, i) => S.scores[i] === best);
        banner.set(win.length > 1 ? { color: '#1f4e5f' } : win[0], win.length > 1 ? 'A tie on ' + best + ' points' : win[0].name + ' wins with ' + best + ' points');
      } else {
        const last = S.log[S.log.length - 1];
        banner.set(S.result === 'solved' && last ? P(last.p) : { color: '#1f4e5f' }, line);
      }
      const sb = TD.scorebar(S.players); sb.update(S.scores, -1);
      const saved = S.result === 'solved';
      const left = h('div', { class: 'hm-left' }, banner, sb, h('div', { class: 'hm-scene', html: HM_SNOW(saved ? 0 : S.wrong, S.lives, { cls: 'hm-pic', style: '' }) }));
      const right = h('div', { class: 'hm-right' });
      right.appendChild(h('div', { class: 'hm-info' }, (S.hint ? 'Topic: ' + S.hint : 'The answer')));
      right.appendChild(wordTiles(S.answer, () => true, saved ? 'done' : 'lost'));
      // The debrief question "Which letter helped the most?", answered from the log.
      const hits = S.log.filter((x) => !x.solve && x.n > 0);
      const bestL = hits.reduce((b, x) => (!b || x.n > b.n ? x : b), null);
      const first = S.log.find((x) => !x.solve);
      right.appendChild(h('p', { class: 'hm-status' }, (over ? line + '. ' : '') +
        (saved ? 'The snowman is saved, with ' + (S.lives - S.wrong) + ' wrong letters to spare. ' : '') +
        (bestL ? 'Best letter: ' + up(bestL.l) + ' (in it ' + (bestL.n === 1 ? 'once' : bestL.n + ' times') + ', found by ' + P(bestL.p).name + ').'
          : first ? 'The first letter tried was ' + up(first.l) + '.' : '')));
      const btns = h('div', { class: 'row center' });
      if (!over) {
        const nxt = S.mode === 'set' ? P(S.round % S.players.length).name + ' sets the next word' : 'Next puzzle: ' + P(S.round % S.players.length).name + ' starts';
        btns.appendChild(h('button', { class: 'btn primary big', onclick: () => { settle(); gen++; startRound(); } }, nxt));
      } else {
        const players = S.players;
        btns.appendChild(h('button', { class: 'btn primary big', onclick: () => { settle(); gen++; TD.store.del(KEY); startNew(players.slice(1).concat(players[0])); } }, 'Play again'));
        btns.appendChild(h('button', { class: 'btn ghost', onclick: () => { settle(); gen++; TD.store.del(KEY); S = null; setup(); } }, 'Change setup'));
      }
      if (S.log.length) btns.appendChild(h('button', { class: 'btn ghost', onclick: () => {
        if (!endUndoArmed) { endUndoArmed = true; settle(); renderRoundEnd(); return; }
        endUndoArmed = false; undoRoundEnd();
      } }, endUndoArmed ? 'Tap again to take back' : '↶ Take back'));
      right.appendChild(h('div', { class: 'game-over mt' }, btns));
      root.appendChild(h('div', { class: 'hm-play' }, left, right));
    }

    function injectCss() {
      if (document.getElementById('css-hangman')) return;
      const css = `
.game-hangman .hm-wait { max-width: 520px; margin: 40px auto; }
.game-hangman .hm-wait-emoji { font-size: 3.5rem; }
.game-hangman .hm-resume { max-width: 520px; margin-left: auto; margin-right: auto; }
.game-hangman .hm-topics { display: flex; flex-wrap: wrap; gap: 6px; }
.game-hangman .hm-topic { min-height: 44px; padding: 6px 12px; border-radius: 99px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: .92rem; }
.game-hangman .hm-topic.on { background: var(--rail); border-color: var(--rail); color: #fff; }
.game-hangman .hm-opts .seg { margin-bottom: 4px; }
.game-hangman .turn { margin: 0; }
.game-hangman .scorebar { margin: 0; }
.game-hangman .hm-play { display: flex; flex-direction: column; gap: 8px; }
.game-hangman .hm-left, .game-hangman .hm-right { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.game-hangman .hm-scene { display: flex; justify-content: center; position: relative; }
.game-hangman .hm-ghost { position: absolute; inset: 0; display: flex; justify-content: center; pointer-events: none; }
.game-hangman .hm-pic { width: min(100%, 300px, calc(100dvh - 640px)); min-width: 130px; height: auto; display: block; border-radius: 16px; box-shadow: 0 3px 0 #b8d4e3; }
.game-hangman .hm-spare { text-align: center; font-weight: 800; color: #1f4e5f; font-size: .95rem; }
.game-hangman .hm-info { text-align: center; font-weight: 800; color: var(--muted); font-size: .95rem; }
.game-hangman .hm-word { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; }
.game-hangman .hm-wd { display: flex; gap: 4px; }
.game-hangman .hm-t {
  width: 40px; height: 48px; border-radius: 8px; display: flex; align-items: center; justify-content: center;
  font-size: 1.6rem; font-weight: 900; background: #fffdf8; border: 2px solid #2b3944; border-bottom-width: 5px; color: #fff;
}
.game-hangman .hm-t.on { background: #2b3944; }
.game-hangman .hm-word.small .hm-t { width: 30px; height: 36px; font-size: 1.2rem; }
.game-hangman .hm-word.solving .hm-t:not(.on) { background: #fff4c9; }
.game-hangman .hm-word.solving .hm-t.on { background: #2b3944; }
.game-hangman .hm-word.lost .hm-t { background: #6c7a85; }
.game-hangman .hm-word.done .hm-t { background: #2a9d8f; border-color: #1d6f65; }
.game-hangman .hm-miss { text-align: center; font-weight: 800; color: #8a2d0e; min-height: 1.4em; letter-spacing: .06em; }
.game-hangman .hm-miss.none { color: var(--muted); letter-spacing: 0; }
.game-hangman .hm-word.solving .hm-t.cur { border-color: #e4572e; box-shadow: 0 0 0 3px rgba(228,87,46,.35); }
.game-hangman .hm-status.bad { color: #8a2d0e; }
.game-hangman .hm-status.ok { color: #145c41; }
.game-hangman .hm-topicrow { display: block; width: 100%; text-align: left; padding: 8px 16px; }
.game-hangman .hm-topicrow.open { border-color: var(--rail); }
.game-hangman .hm-topicrow + .hm-topics { margin-top: 8px; }
.game-hangman .hm-status { text-align: center; font-weight: 800; min-height: 2.8em; display: flex; align-items: center; justify-content: center; line-height: 1.3; }
.game-hangman .hm-status.news { background: #fff4c9; border-radius: 12px; padding: 4px 10px; }
.game-hangman .hm-hint { text-align: center; background: #fffdf8; border: 2px dashed var(--line); border-radius: 14px; padding: 6px 10px; }
.game-hangman .hm-hint .btn { min-height: 44px; padding: 4px 14px; margin-top: 4px; }
.game-hangman .hm-yes { color: #145c41; font-weight: 800; }
.game-hangman .hm-kb { display: flex; flex-direction: column; gap: 6px; }
.game-hangman .hm-kr { display: flex; gap: 5px; justify-content: center; }
.game-hangman .hm-k {
  position: relative; flex: 1 1 0; max-width: 60px; min-width: 0; min-height: 52px; border: 0; border-radius: 10px; padding: 0;
  font-weight: 900; font-size: 1.25rem; color: var(--ink); background: linear-gradient(180deg, #fff, #f1ebdf); box-shadow: 0 3px 0 #cfc4b0;
}
.game-hangman .hm-k.vow { background: linear-gradient(180deg, #fff3d6, #fde2a6); box-shadow: 0 3px 0 #d9a93a; }
.game-hangman .hm-k:active { transform: translateY(2px); box-shadow: 0 1px 0 #cfc4b0; }
.game-hangman .hm-k.wide { flex: 1.6 1 0; max-width: 96px; font-size: 1rem; }
.game-hangman .hm-k.go { background: linear-gradient(180deg, #3bb3a4, #2a9d8f); color: #fff; box-shadow: 0 3px 0 #1d6f65; }
.game-hangman .hm-k.go:disabled { opacity: .4; }
.game-hangman .hm-kb:not(.typing) .hm-k { flex: 0 1 calc((100% - 45px) / 10); }
.game-hangman .hm-k.space { flex: 0 1 300px; max-width: 300px; font-size: 1rem; color: var(--muted); }
.game-hangman .hm-k.hit { background: #2a9d8f; color: #fff; box-shadow: 0 3px 0 #1d6f65; opacity: 1; }
.game-hangman .hm-k.miss { background: #ddd6ca; color: #8f887d; box-shadow: none; opacity: 1; }
.game-hangman .hm-k.miss::after { content: ''; position: absolute; left: 22%; right: 22%; top: 50%; height: 3px; background: #c0392b; transform: rotate(-35deg); border-radius: 2px; }
.game-hangman .hm-tools { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; }
.game-hangman .hm-tools .btn { min-height: 44px; padding: 6px 12px; font-size: .92rem; }
.game-hangman .hm-enter { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
.game-hangman .hm-entry { min-height: 60px; display: flex; align-items: center; justify-content: center; background: #fffdf8; border: 2px solid var(--line); border-radius: 14px; padding: 8px; }
@media (max-width: 520px) {
  .game-hangman .hm-pic { width: min(100%, 170px, calc(100dvh - 700px)); min-width: 96px; }
  .game-hangman .hm-play.hinting .hm-pic { width: 92px; min-width: 0; }
  .game-hangman .hm-hint { padding: 4px 8px; font-size: .85rem; line-height: 1.25; }
  .game-hangman .hm-hint .btn { min-height: 40px; }
  .game-hangman .hm-t { width: 30px; height: 38px; font-size: 1.25rem; }
  .game-hangman .hm-word { gap: 4px 12px; }
  .game-hangman .hm-wd { gap: 3px; }
  .game-hangman .hm-k { min-height: 46px; font-size: 1.05rem; border-radius: 8px; }
  .game-hangman .hm-kr { gap: 4px; }
  .game-hangman .hm-kb { gap: 5px; }
  .game-hangman .hm-play, .game-hangman .hm-left, .game-hangman .hm-right { gap: 6px; }
  .game-hangman .hm-status { font-size: .92rem; min-height: 2.6em; }
  .game-hangman .hm-tools .btn { font-size: .85rem; padding: 4px 10px; }
  .game-hangman .hm-info, .game-hangman .hm-spare { font-size: .85rem; }
}
@media (min-width: 760px) and (min-height: 1000px) {
  .game-hangman .hm-k { min-height: 70px; font-size: 1.6rem; max-width: 74px; }
  .game-hangman .hm-k.wide { max-width: 110px; font-size: 1.1rem; }
  .game-hangman .hm-k.space { max-width: 340px; font-size: 1.1rem; }
  .game-hangman .hm-t { width: 50px; height: 60px; font-size: 2rem; }
  .game-hangman .hm-pic { width: min(100%, 320px, calc(100dvh - 760px)); }
  .game-hangman .hm-tools .btn { min-height: 56px; font-size: 1rem; padding: 8px 18px; }
}
@media (min-width: 900px) and (max-height: 900px) {
  .game-hangman .hm-play { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); gap: 18px; align-items: start; }
  .game-hangman .hm-pic { width: min(100%, 330px, calc(100dvh - 300px)); }
  .game-hangman .hm-k { min-height: 60px; font-size: 1.4rem; max-width: 64px; }
}
/* landscape setup: names and Start on the left, this game's options on the right, so Start stays on screen */
@media (min-width: 900px) and (max-height: 900px) {
  .game-hangman .setup.card { max-width: 980px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 28px; align-content: start; }
  .game-hangman .setup.card > * { grid-column: 1; }
  .game-hangman .setup.card > .hm-opts { grid-column: 2; grid-row: 1 / span 12; }
}`;
      document.head.appendChild(h('style', { id: 'css-hangman' }, css));
    }

    setup();
    return () => {
      alive = false; gen++; settle();
      if (TD.guideCancel) TD.guideCancel(); // a guide or a "Show me how" card never follows the family out of the game
      else document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
    };
  },
});
