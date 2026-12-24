// games/secretcodes.js — Secret Codes: make and break ciphers, taking turns as code-maker and code-breaker.
// Levels: Try a quick one → 1 Shift code (cipher wheel) → 2 Symbol code (pigpen key) → 3 Crack it (no key: short
// words and letter counts) → 4 Your own alphabet (drawn on paper; three clue letters; the iPad checks the answer).
// Each level: the iPad's message first (everyone together), then each player makes one for the others.
// Saved in 'secretcodes:state'.
(function () {
  'use strict';
  const ID = 'secretcodes';
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const shiftL = (ch, k) => (ABC.includes(ch) ? ABC[(ABC.indexOf(ch) + k + 26) % 26] : ch);
  const encode = (msg, k) => [...msg].map((c) => shiftL(c, k)).join('');

  // ---------- messages (kid-safe, some about the Morocco train trip) ----------
  const SHORT = [
    'HELLO FROM THE TRAIN', 'MINT TEA IS SWEET', 'LOOK OUT OF THE WINDOW', 'I CAN SEE A DONKEY', 'TAP YOUR NOSE TWICE',
    'WAVE AT APPA', 'GIVE AMMA A HIGH FIVE', 'THE SNACKS ARE IN MY BAG', 'YOU ARE A GREAT SPY', 'MEET ME BY THE DOOR',
    'COUNT THE PALM TREES', 'WHO ATE ALL THE DATES', 'SAY SALAM TO SOMEONE', 'DRAW A CAMEL', 'THE OWL IS A SPY',
    'PANCAKES FOR DINNER', 'HIDE THE RED PEN', 'THE CAT CAN DANCE', 'SING A SONG VERY QUIETLY', 'BLINK THREE TIMES',
    'THE MOON IS MADE OF CHEESE', 'LOOK FOR A CAMEL', 'ORANGE JUICE PLEASE', 'THE TRAIN IS IN MOROCCO', 'HOP ON ONE FOOT',
    'MAKE A FUNNY FACE', 'THE PASSWORD IS BANANA', 'SPIES LOVE SOCKS', 'WHERE IS THE MAP', 'TELL A JOKE NOW',
  ];
  const LONG = [
    'THE TRAIN IS FAST AND THE HILLS ARE GREEN', 'WHEN THE TRAIN STOPS READ THE NAME OF THE STATION',
    'THE BEST SPY ON THIS TRAIN SEES EVERYTHING', 'THERE ARE THREE PEOPLE HERE WHO LOVE MINT TEA',
    'THE SECRET TREASURE IS UNDER THE SEAT', 'LOOK OUT OF THE WINDOW AND FIND THE TALLEST TREE',
    'THE CAMEL AND THE DONKEY ARE THE BEST OF FRIENDS', 'EVERY SECRET CODE HAS A KEY SOMEWHERE',
    'THE ELEPHANT ATE THE CAKE AND THEN SLEPT', 'PLEASE PASS THE SNACKS TO THE PERSON NEXT TO YOU',
    'THE SUN SETS IN THE WEST OVER THE SEA', 'WHAT HAS KEYS BUT CANNOT OPEN THE DOOR',
    'THE QUEEN BEE LIVES IN THE MIDDLE OF THE HIVE', 'EAT THE GREEN SWEETS FIRST THEN THE RED ONES',
    'THE TEA IS HOT SO WAIT BEFORE THE FIRST SIP', 'THE SHEEP ON THE HILL ARE EATING THE GREEN GRASS',
  ];
  const BLANKS = [
    ['MEET ME AT THE ', ['DOOR', 'WINDOW', 'TRAIN', 'MARKET']], ['I WANT ', ['PIZZA', 'SOUP', 'PANCAKES', 'DATES'], ' FOR DINNER'],
    ['THE PASSWORD IS ', ['BANANA', 'TEAPOT', 'PENGUIN', 'ROCKET']], ['MY FAVOURITE ANIMAL IS A ', ['CAMEL', 'DONKEY', 'TIGER', 'OWL']],
    ['LOOK UNDER THE ', ['SEAT', 'TABLE', 'BAG', 'BOOK']], ['TODAY I SAW A ', ['CAMEL', 'GOAT', 'STORK', 'PALM TREE']],
  ].map((b) => ({ pre: b[0], opts: b[1], post: b[2] || '' }));

  // ---------- pigpen-style symbols ----------
  // A–I in a # grid, J–R the same with a dot, S–V in an X, W–Z the same with a dot.
  function glyphPath(ch) {
    const i = ABC.indexOf(ch);
    if (i < 0) return '';
    const dot = (i >= 9 && i < 18) || i >= 22;
    let p = '';
    if (i < 18) {
      const j = i % 9, r = Math.floor(j / 3), c = j % 3;
      const L = 8, R = 32, T = 8, B = 32;
      if (r > 0) p += `M${L} ${T}H${R}`;
      if (r < 2) p += `M${L} ${B}H${R}`;
      if (c > 0) p += `M${L} ${T}V${B}`;
      if (c < 2) p += `M${R} ${T}V${B}`;
    } else {
      const j = (i - 18) % 4; // 0 top, 1 left, 2 right, 3 bottom
      p = ['M8 8 20 30 32 8', 'M8 8 30 20 8 32', 'M32 8 10 20 32 32', 'M8 32 20 10 32 32'][j];
    }
    const dpos = i < 18 ? [20, 20] : [[20, 16], [16, 20], [24, 20], [20, 24]][(i - 18) % 4];
    return `<path d="${p}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>` + (dot ? `<circle cx="${dpos[0]}" cy="${dpos[1]}" r="3.2" fill="currentColor"/>` : '');
  }
  const glyph = (ch, size) => `<svg viewBox="0 0 40 40" width="${size || 30}" height="${size || 30}" aria-label="symbol">${glyphPath(ch)}</svg>`;
  // The key: two grids and two Xs with their letters.
  function keySvg(w) {
    const grid = (x0, letters, dot) => {
      let s = `<g transform="translate(${x0} 6)" stroke="#23303a" stroke-width="3" stroke-linecap="round">
        <path d="M30 0V90M60 0V90M0 30H90M0 60H90" fill="none"/></g>`;
      [...letters].forEach((ch, k) => {
        const r = Math.floor(k / 3), c = k % 3, x = x0 + c * 30 + 15, y = 6 + r * 30 + 15;
        s += `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#1f4e5f">${ch}</text>`;
        if (dot) s += `<circle cx="${x + 9}" cy="${y - 7}" r="2.6" fill="#23303a"/>`;
      });
      return s;
    };
    const ex = (x0, letters, dot) => {
      let s = `<g transform="translate(${x0} 6)" stroke="#23303a" stroke-width="3" stroke-linecap="round"><path d="M0 0 80 80M80 0 0 80" fill="none"/></g>`;
      const pos = [[40, 18], [16, 44], [64, 44], [40, 70]];
      [...letters].forEach((ch, k) => {
        const [x, y] = pos[k];
        s += `<text x="${x0 + x}" y="${6 + y + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#1f4e5f">${ch}</text>`;
        if (dot) s += `<circle cx="${x0 + x + (k === 1 ? 10 : k === 2 ? -10 : 0)}" cy="${6 + y + (k === 0 ? 12 : k === 3 ? -12 : 0) + (k === 1 || k === 2 ? 0 : 0)}" r="2.6" fill="#23303a"/>`;
      });
      return s;
    };
    return `<svg viewBox="0 0 410 100" width="${w || 410}" style="max-width:100%;height:auto;display:block" role="img" aria-label="Symbol key">
      ${grid(0, 'ABCDEFGHI', false)}${grid(104, 'JKLMNOPQR', true)}${ex(208, 'STUV', false)}${ex(312, 'WXYZ', true)}</svg>`;
  }

  // ---------- cipher wheel: outer ring = message letters, inner ring = code letters ----------
  // Letters are drawn large (outer 16, inner 14 units): at 300 px that is 24 px and 21 px, at 240 px 19 px and 17 px.
  // Tapping a letter turns it to the top (see wheelTap in mount).
  function wheelSvg(k, size) {
    const C = 100;
    let s = `<svg class="sc-wheel" viewBox="0 0 200 200" width="${size || 240}" height="${size || 240}" role="img" aria-label="Cipher wheel, key ${k}">
      <circle cx="${C}" cy="${C}" r="99" fill="#f2b632" stroke="#9a6d00" stroke-width="2"/>
      <circle cx="${C}" cy="${C}" r="79" fill="#fffdf6" stroke="#9a6d00" stroke-width="2"/>
      <rect x="${C - 12}" y="3" width="24" height="73" rx="9" fill="#e4572e" opacity=".22"/>
      <path d="M${C - 6} 0h12l-6 6z" fill="#e4572e"/>`;
    for (let i = 0; i < 26; i++) {
      const a = (i * 360) / 26;
      s += `<text transform="rotate(${a} ${C} ${C})" x="${C}" y="${C - 83}" text-anchor="middle" font-size="16" font-weight="900" fill="#3b2a00">${ABC[i]}</text>`;
    }
    s += `<g class="sc-inner" style="transform-origin:${C}px ${C}px;transform:rotate(${(-k * 360) / 26}deg)">`;
    for (let i = 0; i < 26; i++) {
      const a = (i * 360) / 26;
      s += `<text transform="rotate(${a} ${C} ${C})" x="${C}" y="${C - 62}" text-anchor="middle" font-size="14" font-weight="900" fill="#1f4e5f">${ABC[i]}</text>`;
    }
    s += `</g><circle cx="${C}" cy="${C}" r="33" fill="#1f4e5f"/><text x="${C}" y="${C - 7}" text-anchor="middle" font-size="10" font-weight="800" fill="#cfe3ea">KEY</text>
      <text class="sc-keyn" x="${C}" y="${C + 17}" text-anchor="middle" font-size="25" font-weight="900" fill="#fff">${k}</text></svg>`;
    return s;
  }
  // A coded line as boxed letters (code letter over an empty line), for the code book and the shelf of made things.
  function bookSvg(e, opts) {
    opts = opts || {};
    const words = e.msg.split(' ').filter(Boolean);
    const cw = 26, gap = 14, rowMax = opts.rowMax || 12;
    const rows = [[]];
    let len = 0;
    words.forEach((w) => { if (len && len + w.length > rowMax) { rows.push([]); len = 0; } rows[rows.length - 1].push(w); len += w.length + 1; });
    const W = Math.max(...rows.map((r) => r.reduce((a, w) => a + w.length * cw, 0) + (r.length - 1) * gap)) + 16;
    const H = rows.length * 52 + 12;
    let out = '';
    rows.forEach((r, ri) => {
      let x = 8;
      const y = 10 + ri * 52;
      r.forEach((w) => {
        [...w].forEach((ch) => {
          if (e.paper) out += `<rect x="${x + 3}" y="${y + 4}" width="${cw - 6}" height="26" rx="4" fill="#fff4d6"/>`;
          else if (e.sym) out += `<g transform="translate(${x + 1} ${y + 2}) scale(.6)" color="#1f4e5f">${glyphPath(ch)}</g>`;
          else out += `<text x="${x + cw / 2}" y="${y + 24}" text-anchor="middle" font-size="22" font-weight="900" fill="#1f4e5f">${shiftL(ch, e.shift || 0)}</text>`;
          out += `<path d="M${x + 3} ${y + 42} H${x + cw - 3}" stroke="#23303a" stroke-width="2.5" stroke-linecap="round"/>`;
          x += cw;
        });
        x += gap;
      });
    });
    return `<svg viewBox="0 0 ${W} ${H}" width="${opts.width || W}" style="max-width:100%;height:auto;display:block" role="img" aria-label="A message in code"><rect width="${W}" height="${H}" rx="10" fill="#fffdf6"/>${out}</svg>`;
  }
  const BOOK = ID + ':book';
  const getBook = () => { const b = TD.store.get(BOOK, []); return Array.isArray(b) ? b.filter((x) => x && typeof x.msg === 'string') : []; };
  const fmtDate = (ms) => { try { return new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };

  // ---------- rule book picture ----------
  const RULES_SVG = `<svg class="rd-secretcodes" viewBox="0 0 330 134" width="330" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="With key 3, CAT becomes FDW">
    <g font-weight="900" font-size="22" text-anchor="middle">
      ${['C', 'A', 'T'].map((ch, i) => `<rect x="${8 + i * 40}" y="14" width="34" height="38" rx="8" fill="#fff4d6" stroke="#d9b14a" stroke-width="2"/><text x="${25 + i * 40}" y="41" fill="#23303a">${ch}</text>`).join('')}
      <text x="165" y="40" font-size="15" fill="#5c6670">key 3 →</text>
      ${['F', 'D', 'W'].map((ch, i) => `<rect x="${206 + i * 40}" y="14" width="34" height="38" rx="8" fill="#1f4e5f"/><text x="${223 + i * 40}" y="41" fill="#fff">${ch}</text>`).join('')}
    </g>
    <g font-size="12" font-weight="700" fill="#23303a" text-anchor="middle">
      <text x="165" y="80">Each letter moves 3 steps along.</text>
      <text x="165" y="100">C becomes F, A becomes D, T becomes W.</text>
      <text x="165" y="120">To read it, go back 3 steps.</text></g></svg>`;

  TD.register({
    id: ID,
    title: 'Secret Codes',
    icon: '📜',
    kind: 'table',
    coop: true,
    players: '2–3',
    time: '20–40 min',
    needs: 'paper and pencil',
    blurb: 'Make secret messages for each other and crack them: a cipher wheel, a symbol code, and your own alphabet.',
    skills: ['logic', 'words', 'creativity'],
    // Things the family made, for a shelf across games: messages from the code book, drawn in code.
    made: () => getBook().slice().reverse().map((e) => ({ key: e.id, title: e.msg, by: e.by || '', date: e.date || 0, svg: bookSvg(e, { rowMax: 12 }) })),
    coach: [
      'Find a word with one letter. In English it is almost always A or I.',
      'Which code letter shows up most? It could be E, the most common letter.',
      'Is there a three-letter word that comes back again and again? Try THE.',
      'If you know one letter, you know the key. How far did it move?',
      'Does the answer make real words? If not, which letter looks wrong?',
      'Code-makers: which message would be hardest to crack? Why?',
    ],
    debrief: [
      'Which clue cracked the code: a short word, a common letter, or the wheel?',
      'What made a message easy or hard to crack?',
      'How would you make a code that is harder to break?',
      'If you found one letter, how did it help with the rest?',
      'What would you write in code to a friend at school?',
    ],
    rules: `
    <h3>Goal</h3>
    <p class="goal">Make secret messages, and crack the messages the others make.</p>
    <h3>Setting up</h3>
    <p>Two or three players. Paper and a pencil help. Start with level 1, the iPad's message.</p>
    <h3>On your turn</h3>
    <ol>
      <li><b>Breaking:</b> tap a box under a code letter.</li>
      <li>Use the wheel or the key. Tap the real letter on the keyboard.</li>
      <li>When every box is full, tap <b>Check</b>.</li>
      <li><b>Making:</b> pick a message and a key. Then pass the iPad on.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Everyone wins when the message is cracked. Then the next player makes one.</p>
    <h3>Picture</h3>
    ${RULES_SVG}
    <hr>
    <h3>The four levels</h3>
    <ul>
      <li><b>1. Shift code.</b> Every letter moves the same number of steps. Turn the wheel to the key: tap a letter and it turns to the top (key 3 is D). Find the code letter on the inner ring. The real letter is just outside it.</li>
      <li><b>2. Symbol code.</b> Each letter is a little shape. Find the shape in the key. A dot is part of the shape.</li>
      <li><b>3. Crack it.</b> A shift code, but nobody tells you the key. Look for short words and the letter that comes most often.</li>
      <li><b>4. Your own alphabet.</b> The code-maker draws 26 symbols on paper and writes a message. The others get 3 to 5 letters as clues. Stuck? Tap <b>💡 One more letter</b>.</li>
    </ul>
    <h3>The code book</h3>
    <p>Every message you make goes into the 📜 code book once it is cracked. Open it on the first screen to read your messages again.</p>
    <h3>Code-breaking tricks</h3>
    <ul>
      <li>A word with one letter is almost always A or I.</li>
      <li>E is the most common letter in English. T is next.</li>
      <li>THE is the most common word. Look for a three-letter word that comes back.</li>
      <li>In a shift code, one right letter gives you the whole key.</li>
    </ul>
    <h3>Head start</h3>
    <p>Grown-ups crack level 3 messages without the letter count. The child may use every tool.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Make a code where the key changes every word: 1, then 2, then 3. Is it harder to crack?</li>
      <li>Write a message in code on paper and hide it in a bag for later.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Julius Caesar used a shift code with a key of 3 over 2,000 years ago. The symbol code is very old too: people wrote it in the 1700s. About 1,100 years ago, the scholar Al-Kindi wrote how to crack codes by counting letters.</p>`,

    mount(root) {
      const { h } = TD;
      injectCss();
      const KEY = ID + ':state';
      let S = TD.store.get(KEY, null);
      if (!S || S.v !== 1) S = { v: 1, players: null, lv: 1, round: 0, cur: null, made: 0, cracked: 0, done: {} };
      const save = () => TD.store.set(KEY, S);
      const players = () => S.players || TD.names().slice(0, Math.max(2, TD.store.get('count:' + ID, 3))).map((name, i) => ({ name, color: TD.COLORS[i], index: i }));
      let alive = true;
      let G = null;
      const top = () => window.scrollTo(0, 0);
      // Local GSAP timelines, tracked so the next tap finishes them (settle) before it acts.
      const LIVE = new Set();
      const play = (build) => new Promise((res) => {
        const g = window.gsap;
        if (!g) { res(); return; }
        const t = g.timeline({ onComplete: () => { LIVE.delete(t); res(); } });
        build(t);
        LIVE.add(t);
        if (TD.fx.still() || !t.duration()) t.progress(1);
      });
      const settle = () => { TD.fx.skip(); for (const t of Array.from(LIVE)) t.progress(1); };
      // Letters appear in their boxes one after another, left to right (about 0.9 s at most for a whole message).
      function decode(idx, o) {
        o = o || {};
        const els = idx.map((i) => root.querySelector('.sc-cell[data-i="' + i + '"] .sc-ans')).filter((e) => e && e.textContent);
        if (!els.length) return Promise.resolve();
        const gap = Math.min(0.07, 0.6 / els.length);
        return play((tl) => els.forEach((e, k) => tl.fromTo(e, { autoAlpha: 0, rotationX: -90, y: -6 }, { autoAlpha: 1, rotationX: 0, y: 0, duration: 0.24, ease: 'back.out(1.8)' }, k * gap)));
      }
      const LV = [
        null,
        { icon: '🎡', title: 'Shift code', what: 'Turn the wheel to the key. Every letter moves the same number of steps.' },
        { icon: '✳️', title: 'Symbol code', what: 'Each letter is a shape. Use the key to read it.' },
        { icon: '🔍', title: 'Crack it', what: 'A shift code with no key. Use short words and letter counts.' },
        { icon: '✏️', title: 'Your own alphabet', what: 'Draw 26 symbols on paper. The others crack them with clue letters.' },
      ];

      root.addEventListener('click', (e) => {
        if (!G || !G.step) return;
        if (e.target.closest('.sc-guide')) return;
        const t = G.step.target && G.step.target();
        if (!t || !t.contains(e.target)) { e.stopPropagation(); e.preventDefault(); return; }
        // A step with `until` stays until it is true (the wheel may need a few taps).
        setTimeout(() => { if (G && G.step && G.step.until && !G.step.until()) { paintGuide(); return; } guideNext(); }, 0);
      }, true);

      // ---------- home ----------
      function home() {
        G = null;
        // A quick one left half-way (the family went back) is not a game to carry on.
        if (S.cur && S.cur.quick) { S.cur = null; S.lv = S.quickFrom || S.lv; save(); }
        TD.clear(root); top();
        const ps = players();
        root.appendChild(h('div', { class: 'card center sc-home' },
          h('div', { class: 'sc-hero', html: wheelSvg(3, 150) }),
          h('p', { class: 'sc-goal' }, 'Make secret messages and crack each other’s codes.'),
          h('button', { class: 'btn primary big sc-quick', 'data-quick': '', onclick: quickOne }, '▶ Try a quick one'),
          h('p', { class: 'muted small mt' }, 'Two minutes. Crack one, then make one. The iPad shows you each tap.')));
        if (S.cur && S.cur.phase && S.cur.phase !== 'intro') {
          root.appendChild(h('div', { class: 'card sc-resume row between' },
            h('div', null, h('b', null, 'Carry on: '), 'level ' + S.lv + ', ' + LV[S.lv].title),
            h('button', { class: 'btn primary', onclick: resume }, 'Continue')));
        }
        const lv = h('div', { class: 'sc-levels', 'data-menu': '' });
        for (let i = 1; i <= 4; i++) {
          lv.appendChild(h('button', { class: 'sc-level', onclick: () => startLevel(i) },
            h('span', { class: 'sc-lv-n' }, String(i)), h('span', { class: 'sc-lv-ic' }, LV[i].icon),
            h('span', { class: 'sc-lv-tx' }, h('b', null, LV[i].title), h('span', null, LV[i].what)),
            h('span', { class: 'sc-lv-done' }, S.done[i] ? '✓' : '')));
        }
        root.appendChild(lv);
        const book = getBook();
        if (book.length) {
          const last = book[book.length - 1];
          root.appendChild(h('div', { class: 'card sc-bookhome row between' },
            h('div', { class: 'sc-bookmini', 'aria-hidden': 'true', html: bookSvg(last, { rowMax: 10 }) }),
            h('div', { style: 'flex:1;min-width:140px' }, h('b', null, '📜 Code book'), h('div', { class: 'small muted' }, book.length + ' message' + (book.length === 1 ? '' : 's') + ' you made and cracked.')),
            h('button', { class: 'btn', onclick: bookView }, 'Open ›')));
        }
        root.appendChild(h('div', { class: 'card sc-players' },
          h('div', { class: 'row between' },
            h('div', null, h('b', null, 'Players: '), ps.map((p) => h('span', { class: 'sc-pchip', style: '--pc:' + p.color }, p.name))),
            h('button', { class: 'btn ghost', onclick: changePlayers }, 'Change'))));
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost big', onclick: finish }, '🏁 We\'re done')));
        TD.offerGuide(ID, () => quickOne());
      }
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
      function changePlayers() {
        dropOffer(); TD.clear(root);
        TD.playerSetup(root, { id: ID, min: 2, max: 3, title: 'Who is playing spies?', startLabel: 'Save' }, (ps) => { S.players = ps; save(); home(); });
      }
      function finish() {
        dropOffer();
        TD.gameOver({ title: S.cracked ? 'Codes cracked' : 'See you next time',
          sub: '🔓 ' + S.cracked + ' message' + (S.cracked === 1 ? '' : 's') + ' cracked. ✉️ ' + S.made + ' made by you.', color: '#1f4e5f' });
      }

      // ---------- the code book: messages you made, kept after they were cracked ----------
      function bookView() {
        G = null; dropOffer(); TD.clear(root); top();
        const book = getBook().slice().reverse();
        const wrap = h('div', { class: 'sc-book', 'data-menu': '' }, h('h2', { class: 'center' }, '📜 Code book'),
          h('p', { class: 'center muted' }, 'Every message you made, in code. Tap one to see it big and read it.'));
        if (!book.length) wrap.appendChild(h('p', { class: 'center' }, 'Nothing here yet. Make a message in level 1 to start it.'));
        book.forEach((e) => wrap.appendChild(h('button', { class: 'sc-bookrow', onclick: () => bookShow(e.id) },
          h('div', { class: 'sc-bookcode', html: bookSvg(e, { rowMax: 14 }) }),
          h('div', { class: 'sc-bookby' }, h('b', { style: 'color:' + (e.color || 'var(--ink)') }, 'by ' + e.by), ' · ', (e.gaveUp ? 'too hard for ' : 'cracked by ') + (e.crackedBy || []).join(' and '), e.date ? ' · ' + fmtDate(e.date) : ''))));
        wrap.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: home }, '‹ Back')));
        root.appendChild(wrap);
      }
      // One message, big: the code first, then a tap reads it.
      function bookShow(id) {
        G = null; dropOffer(); TD.clear(root); top();
        const e = getBook().find((x) => x.id === id);
        if (!e) { bookView(); return; }
        const plain = h('div', { class: 'sc-reveal hidden' }, e.msg);
        const how = e.paper ? 'Written on paper in ' + e.by + '’s own alphabet. Clue letters: ' + (e.clues || []).join(', ') + '.'
          : e.sym ? 'Symbol code (level 2).' : 'Shift code, key ' + e.shift + '.';
        const readBtn = h('button', { class: 'btn primary big', onclick: () => { plain.classList.remove('hidden'); readBtn.remove(); TD.sound('chime'); TD.fx.pop(plain); } }, '👀 Read it');
        root.appendChild(h('div', { class: 'card center sc-bookbig', 'data-menu': '' },
          h('h2', { style: 'margin-bottom:2px' }, 'A message from ' + e.by),
          h('p', { class: 'muted', style: 'margin-top:0' }, how + (e.date ? ' · ' + fmtDate(e.date) : '')),
          h('div', { class: 'sc-bookcode big', html: bookSvg(e, { rowMax: 12 }) }),
          plain,
          h('div', { class: 'row center mt' }, readBtn, h('button', { class: 'btn ghost', onclick: bookView }, '‹ Code book'))));
      }

      // ---------- rounds: the iPad's message, then each player makes one ----------
      function startLevel(lv) {
        dropOffer();
        S.lv = lv; S.round = 0; S.cur = { phase: 'intro' }; save();
        intro();
      }
      const rounds = () => 1 + players().length;
      const makerOf = (round) => (round === 0 ? -1 : (round - 1) % players().length);
      function intro() {
        G = null;
        TD.clear(root); top();
        const lv = S.lv, r = S.round, m = makerOf(r), ps = players();
        const card = h('div', { class: 'card center sc-intro' },
          h('div', { class: 'small muted' }, 'Level ' + lv + ' · round ' + (r + 1) + ' of ' + rounds()),
          h('h2', null, LV[lv].icon + ' ' + LV[lv].title),
          h('p', { class: 'sc-goal' }, LV[lv].what));
        if (m < 0) {
          card.appendChild(h('p', null, 'First, everyone cracks the iPad’s message together.'));
          card.appendChild(h('button', { class: 'btn primary big', onclick: ipadRound }, 'Show the iPad’s message ›'));
        } else {
          const p = ps[m];
          card.appendChild(h('p', null, h('b', { style: 'color:' + p.color }, p.name), ' makes a secret message. The others crack it.'));
          card.appendChild(h('button', { class: 'btn primary big', onclick: () => makeRound(m) }, p.name + ' is ready ›'));
        }
        card.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: home }, '‹ Levels'),
          r > 0 || m >= 0 ? h('button', { class: 'btn ghost', onclick: () => nextRound() }, 'Skip this round') : null));
        root.appendChild(card);
        if (lv === 2) root.appendChild(h('div', { class: 'card center' }, h('b', null, 'The symbol key'), h('div', { class: 'sc-keywrap', html: keySvg(380) })));
      }
      function nextRound() {
        S.round++;
        if (S.round >= rounds()) { S.done[S.lv] = true; S.cur = null; save(); levelDone(); return; }
        S.cur = { phase: 'intro' }; save(); intro();
      }
      function levelDone() {
        TD.clear(root); top();
        TD.beep('done');
        root.appendChild(h('div', { class: 'card center sc-intro' },
          h('div', { class: 'sc-big' }, '🎉'),
          h('h2', null, 'Level ' + S.lv + ' done'),
          h('p', null, 'Everyone made a message and cracked the others.'),
          h('div', { class: 'row center mt' },
            S.lv < 4 ? h('button', { class: 'btn primary big', onclick: () => startLevel(S.lv + 1) }, 'Level ' + (S.lv + 1) + ': ' + LV[S.lv + 1].title + ' ›') : null,
            h('button', { class: 'btn ghost big', onclick: finish }, '🏁 We\'re done'),
            h('button', { class: 'btn ghost', onclick: home }, 'Levels'))));
      }
      function resume() {
        const c = S.cur;
        if (!c || c.phase === 'intro') return intro();
        if (c.phase === 'make') return makeRound(c.maker, true);
        if (c.phase === 'break') return breakView();
        if (c.phase === 'paper') return paperSteps(true);
        intro();
      }
      function ipadRound() {
        const lv = S.lv;
        const msg = lv === 3 ? TD.deck(ID + ':long', LONG).next() : TD.deck(ID + ':short', SHORT).next();
        const key = lv === 2 ? 0 : 1 + TD.rand(25);
        if (lv === 4) { // the iPad has no paper: a short symbol message with three clue letters
          S.cur = { phase: 'break', msg, key: 0, sym: true, maker: -1, typed: blankTyped(msg), wheel: 0, tries: 0, clues: clueLetters(msg), showKey: false, ipad4: true };
        } else {
          S.cur = { phase: 'break', msg, key, sym: lv === 2, maker: -1, typed: blankTyped(msg), wheel: 0, tries: 0, showKey: lv === 2 };
        }
        save();
        breakView();
      }
      const blankTyped = (msg) => [...msg].map((c) => (ABC.includes(c) ? '' : c));
      function clueLetters(msg) {
        const cnt = {};
        [...msg].forEach((c) => { if (ABC.includes(c)) cnt[c] = (cnt[c] || 0) + 1; });
        return Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 3);
      }

      // ---------- making a message ----------
      async function makeRound(m, resumed) {
        const p = players()[m];
        if (!resumed) {
          S.cur = { phase: 'make', maker: m, step: 'msg', msg: '', key: 3 + TD.rand(20), opts: null, blank: null, own: '' };
          save();
          TD.clear(root);
          root.appendChild(h('div', { class: 'card center sc-wait' }, h('div', { class: 'sc-big' }, '🤫'), h('p', null, p.name + ' is making a secret message.')));
          await TD.passTo(p, 'Make a secret message. Everyone else, look away.');
          if (!alive) return;
        }
        if (S.lv === 4) return paperSteps(resumed);
        makeMsgView();
      }
      function messageChooser(onPick, long, redraw) {
        const c = S.cur;
        if (!c.opts) { c.opts = TD.shuffle(long ? LONG : SHORT).slice(0, 3); c.blank = TD.pick(BLANKS); save(); }
        const box = h('div', { class: 'sc-choose' });
        box.appendChild(h('p', { class: 'sc-do' }, c.quick ? '1. Pick a message.' : '1. Pick a message (or fill in the gap, or write your own).'));
        c.opts.forEach((m) => box.appendChild(h('button', { class: 'sc-opt', 'data-m': m, onclick: () => onPick(m) }, m)));
        if (c.quick) return box;
        const b = c.blank;
        box.appendChild(h('div', { class: 'sc-opt blank' },
          h('span', null, b.pre.trim() + ' ___ ' + b.post.trim()),
          h('div', { class: 'row' }, b.opts.map((w) => h('button', { class: 'btn ghost', onclick: () => onPick((b.pre + w + b.post).trim()) }, w)))));
        box.appendChild(h('button', { class: 'btn ghost', onclick: () => { c.step = 'own'; save(); makeMsgView(); } }, '⌨️ Write my own'));
        box.appendChild(h('button', { class: 'btn ghost', onclick: () => { c.opts = null; save(); redraw(); } }, '🔄 Three other messages'));
        return box;
      }
      // The message as the breakers will see it: each code letter (or shape) over an empty line.
      function codeRow(msg, key, sym) {
        return h('div', { class: 'sc-msg sc-preview', 'aria-label': 'The message in code' }, msg.split(' ').filter(Boolean).map((w) => h('span', { class: 'sc-word' },
          [...w].map((ch) => h('span', { class: 'sc-cell' }, h('span', { class: 'sc-top', html: sym ? glyph(ch, 30) : TD.esc(shiftL(ch, key)) }), h('span', { class: 'sc-ans' }))))));
      }
      function makeMsgView() {
        const c = S.cur, p = players()[c.maker], lv = S.lv;
        TD.clear(root); top();
        if (G) { root.appendChild(h('div', { class: 'sc-guide' })); root.appendChild(h('i', { class: 'td-guide', hidden: true, 'aria-hidden': 'true' })); }
        const banner = TD.turnBanner(); banner.set(p, p.name + ': make a secret message');
        if (!c.quick) root.appendChild(banner);
        if (c.step === 'own') {
          root.appendChild(h('p', { class: 'sc-do' }, 'Type your message. Letters and spaces only.'));
          const shown = h('div', { class: 'sc-own' }, c.own || ' ');
          root.appendChild(shown);
          root.appendChild(keyboard((ch) => {
            if (ch === '⌫') c.own = c.own.slice(0, -1);
            else if (ch === ' ') { if (c.own && !c.own.endsWith(' ')) c.own += ' '; }
            else if (c.own.length < 48) c.own += ch;
            save(); shown.textContent = c.own || ' ';
          }, true));
          root.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn ghost', onclick: () => { c.step = 'msg'; save(); if (lv === 4) paperSteps(); else makeMsgView(); } }, '‹ Back'),
            h('button', { class: 'btn primary big', onclick: () => {
              const m = c.own.trim();
              if (m.replace(/ /g, '').length < 2) return;
              c.msg = m; c.step = lv === 4 ? 'write' : lv === 2 ? 'lock' : 'key'; save();
              if (lv === 4) paperSteps(); else makeMsgView();
            } }, 'Use this ›')));
          return;
        }
        if (c.step === 'msg') {
          root.appendChild(messageChooser((m) => { c.msg = m; c.step = lv === 2 ? 'lock' : 'key'; save(); makeMsgView(); }, lv === 3, makeMsgView));
          paintGuide();
          return;
        }
        // key + lock
        root.appendChild(h('p', { class: 'sc-msg-plain' }, h('span', { class: 'small muted' }, 'Your message: '), c.msg));
        if (lv !== 2) {
          root.appendChild(h('p', { class: 'sc-do' }, '2. Turn the wheel to pick a secret key. Tap a letter or ◀ ▶.' + (lv === 3 ? ' Don’t tell anyone.' : '')));
          const wrap = h('div', { class: 'sc-wheelbox sc-makewheel' });
          const setK = (k, from) => { c.key = k; save(); paint(); TD.sound('wood-click'); spin(wrap, from, k); };
          const paint = () => {
            TD.clear(wrap);
            wrap.appendChild(h('div', { class: 'sc-wheelrow' },
              h('button', { class: 'btn big sc-turn', 'data-dir': 'l', 'aria-label': 'Turn left', onclick: () => setK((c.key + 24) % 25 + 1, c.key) }, '◀'),
              h('div', { class: 'sc-wheelhost', html: wheelSvg(c.key, 300) }),
              h('button', { class: 'btn big sc-turn', 'data-dir': 'r', 'aria-label': 'Turn right', onclick: () => setK(c.key % 25 + 1, c.key) }, '▶')));
            TD.clear(prev); prev.appendChild(codeRow(c.msg, c.key, false));
            paintGuide();
          };
          wheelTap(wrap, () => c.key, setK, (k) => k !== 0);
          const prev = h('div');
          root.appendChild(wrap);
          root.appendChild(h('p', { class: 'small muted center', style: 'margin:6px 0 2px' }, 'This is what the others will see:'));
          root.appendChild(prev);
          paint();
        } else {
          root.appendChild(h('p', { class: 'sc-do' }, '2. In the symbol code the others will see this:'));
          root.appendChild(codeRow(c.msg, 0, true));
        }
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { c.step = 'msg'; save(); makeMsgView(); } }, '‹ Change the message'),
          h('button', { class: 'btn primary big sc-lock', onclick: () => (c.quick ? quickLocked() : lockIt()) }, '🔒 Lock it ›')));
        paintGuide();
      }
      async function lockIt() {
        const c = S.cur, maker = c.maker;
        S.cur = { phase: 'break', msg: c.msg, key: S.lv === 2 ? 0 : c.key, sym: S.lv === 2, maker, typed: blankTyped(c.msg), wheel: 0, tries: 0, showKey: S.lv === 2 };
        S.made++; save();
        const ps = players();
        const breakers = ps.filter((_, i) => i !== maker);
        TD.clear(root);
        await TD.passTo(breakers[0], breakers.map((b) => b.name).join(' and ') + ': crack ' + ps[maker].name + '’s message.');
        if (!alive) return;
        breakView();
      }

      // ---------- level 4: your own alphabet, on paper ----------
      const STYLES = [
        ['Shapes', '▲ ● ■ ◆ ✚ ★'], ['Arrows and lines', '↑ ↗ → ↘ ⇄ ≡'], ['Tiny pictures', '☀ ☂ ♥ ✿ ☾ ♪'],
      ];
      function paperSteps() {
        const c = S.cur, p = players()[c.maker];
        TD.clear(root); top();
        const banner = TD.turnBanner(); banner.set(p, p.name + ': make your own alphabet');
        root.appendChild(banner);
        const steps = ['style', 'msg', 'write', 'clues'];
        const n = steps.indexOf(c.step === 'own' ? 'msg' : c.step) + 1;
        root.appendChild(h('div', { class: 'small muted center mb' }, 'Step ' + Math.max(1, n) + ' of 4'));
        if (!c.step || c.step === 'msg' && !c.styled) c.step = c.styled ? 'msg' : 'style';
        if (c.step === 'style') {
          root.appendChild(h('p', { class: 'sc-do' }, 'Pick a kind of symbol. Then, on paper, write A to Z in a row. Draw one new symbol under each letter. Keep it hidden.'));
          root.appendChild(h('div', { class: 'sc-styles' }, STYLES.map(([t, ex]) => h('button', { class: 'sc-opt' + (c.style === t ? ' on' : ''), onclick: () => { c.style = t; save(); paperSteps(); } }, h('b', null, t), h('span', { class: 'sc-ex' }, ex)))));
          root.appendChild(h('div', { class: 'sc-abc' }, [...ABC].map((ch) => h('span', null, h('b', null, ch), h('i'))))); // a template to copy
          root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big', disabled: !c.style, onclick: () => { c.styled = true; c.step = 'msg'; save(); paperSteps(); } }, 'My 26 symbols are drawn ›')));
          return;
        }
        if (c.step === 'msg' || c.step === 'own') {
          if (c.step === 'own') { makeMsgView(); return; }
          root.appendChild(messageChooser((m) => { c.msg = m; c.step = 'write'; save(); paperSteps(); }, false, paperSteps));
          return;
        }
        if (c.step === 'write') {
          root.appendChild(h('p', { class: 'sc-msg-plain' }, h('span', { class: 'small muted' }, 'Your message: '), c.msg));
          root.appendChild(h('p', { class: 'sc-do' }, 'On a new piece of paper, write this message in your symbols. Leave a gap between words.'));
          root.appendChild(h('div', { class: 'sc-boxes', html: c.msg.split(' ').map((w) => '<span>' + [...w].map(() => '<i></i>').join('') + '</span>').join('') }));
          root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big', onclick: () => { c.step = 'clues'; c.clues = clueLetters(c.msg); save(); paperSteps(); } }, 'It is written ›')));
          return;
        }
        if (c.step === 'clues') {
          const nc = c.clues.length;
          const letters = [...new Set([...c.msg].filter((ch) => ABC.includes(ch)))].sort();
          root.appendChild(h('p', { class: 'sc-do' }, 'Pick 3 clue letters, or 4 or 5 to make it easier. Under the code on the paper, write each clue symbol and its letter.'));
          root.appendChild(h('div', { class: 'sc-clues' }, letters.map((ch) => h('button', { class: 'sc-cl' + (c.clues.includes(ch) ? ' on' : ''), onclick: () => {
            if (c.clues.includes(ch)) c.clues = c.clues.filter((x) => x !== ch); else if (c.clues.length < 5) c.clues.push(ch);
            save(); paperSteps();
          } }, ch))));
          root.appendChild(h('p', { class: 'small muted center' }, '🔑 ' + nc + ' picked (3 to 5). Letters that come up a lot make it easier. Rare letters make it harder.'));
          root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big', disabled: nc < 3, onclick: async () => {
            const maker = c.maker;
            S.cur = { phase: 'break', msg: c.msg, key: 0, paper: true, maker, typed: blankTyped(c.msg), tries: 0, clues: c.clues.slice() };
            S.made++; save();
            const ps = players(), breakers = ps.filter((_, i) => i !== maker);
            TD.clear(root);
            await TD.passTo(breakers[0], 'Give ' + breakers.map((b) => b.name).join(' and ') + ' the paper. Crack it there, then type the answer here.');
            if (!alive) return;
            breakView();
          } }, 'Give it to the others ›')));
        }
      }

      // ---------- breaking a message ----------
      function breakView() {
        const c = S.cur, ps = players(), lv = S.lv;
        TD.clear(root); top();
        // A hidden .td-guide marker tells app.js a guided round is running, so it skips its goal card.
        if (G) { root.appendChild(h('div', { class: 'sc-guide' })); root.appendChild(h('i', { class: 'td-guide', hidden: true, 'aria-hidden': 'true' })); }
        const maker = c.maker >= 0 ? ps[c.maker] : null;
        const breakers = maker ? ps.filter((_, i) => i !== c.maker) : ps;
        const banner = TD.turnBanner();
        banner.set(maker ? breakers[0] : { color: '#1f4e5f' }, (maker ? breakers.map((b) => b.name).join(' and ') + ': crack ' + maker.name + '’s message' : c.quick ? 'Crack the code' : 'Everyone: crack the iPad’s message'));
        // In the quick one the guide box already says what to do, so the banner is left out (it pushed the
        // keyboard below the fold on a phone).
        // On a phone the iPad's own round drops the banner (the clue line below says the same), so the wheel,
        // keyboard and Check fit on one screen.
        if (!maker) banner.classList.add('sc-ipadbanner');
        if (!c.quick) root.appendChild(banner);
        // what you know
        let clue;
        if (c.paper) clue = 'The code is on ' + maker.name + '’s paper. Clue letters: ' + c.clues.join(', ') + '. Type your answer in the boxes.';
        else if (c.ipad4) clue = 'A symbol code with no key. Clues: ' + c.clues.map((ch) => ch).join(', ') + ' are shown. Find the other letters from the words.';
        else if (c.sym) clue = 'Symbol code. Find each shape in the key below.';
        else if (lv === 3 && !c.quick) clue = 'No key this time. Look for short words, and the letter that comes most often.';
        else clue = 'The key is ' + c.key + '. Turn the wheel to ' + c.key + '. Find each code letter on the inner ring.';
        // In the quick one the guide box says the same thing, so the clue line is left out.
        if (!c.quick) root.appendChild(h('p', { class: 'sc-clue' }, clue));
        // the message
        if (c.sel == null || c.typed[c.sel] === undefined || !ABC.includes(c.msg[c.sel])) c.sel = firstEmpty();
        const msgEl = h('div', { class: 'sc-msg' });
        const words = [];
        let cur = [];
        [...c.msg].forEach((ch, i) => { if (ch === ' ') { if (cur.length) words.push(cur); cur = []; } else cur.push(i); });
        if (cur.length) words.push(cur);
        const codeCh = (i) => (c.sym || c.ipad4 ? c.msg[i] : shiftL(c.msg[i], c.key));
        words.forEach((w) => {
          const we = h('span', { class: 'sc-word' });
          w.forEach((i) => {
            const isLetter = ABC.includes(c.msg[i]);
            const given = c.ipad4 && c.clues.includes(c.msg[i]);
            const top = c.paper ? '' : (c.sym || c.ipad4) ? glyph(c.msg[i], 30) : codeCh(i);
            const bad = c.wrong && c.wrong.includes(i);
            we.appendChild(h('button', {
              class: 'sc-cell' + (i === c.sel ? ' sel' : '') + (bad ? ' bad' : '') + (given ? ' given' : '') + (c.paper ? ' paper' : ''),
              'data-i': i, disabled: !isLetter || given || c.solved,
              onclick: () => { settle(); c.sel = i; save(); breakView(); },
            }, c.paper ? null : h('span', { class: 'sc-top', html: (c.sym || c.ipad4) ? top : TD.esc(top) }), h('span', { class: 'sc-ans' }, given ? c.msg[i] : c.typed[i] || '')));
          });
          msgEl.appendChild(we);
        });
        root.appendChild(msgEl);
        // status
        const status = h('div', { class: 'sc-status' + (c.solved ? ' good' : c.wrong ? ' ask' : '') + (c.quick && !c.solved ? ' sc-qstatus' : '') });
        root.appendChild(status);
        if (c.solved) {
          status.textContent = '✓ Cracked! ' + (c.tries ? 'Tries with the key finder: ' + c.tries + '. ' : '') + 'Read it out loud together.';
          root.appendChild(h('div', { class: 'sc-reveal' }, c.msg));
          root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big sc-next', onclick: () => (c.quick ? quickMake() : nextRound()) }, c.quick ? 'Now make one ›' : 'Next round ›')));
          paintGuide();
          return;
        }
        // What to do next. Boxes are mentioned only when none is picked; typing works at once when one is.
        const todo = c.sel == null ? 'Tap a box, then tap the real letter.'
          : c.paper || c.ipad4 ? 'Work out the letter for the yellow box. Tap it on the keyboard.'
          : c.sym ? 'Find the shape in the key. Tap the letter for it.'
          : 'Find the code letter on the inner ring. Tap the real letter outside it.';
        status.textContent = c.msgText || (c.wrong ? '' : todo);
        // tools + keyboard
        const tools = h('div', { class: 'sc-tools' });
        if (!c.paper && !c.sym && !c.ipad4) tools.appendChild(wheelTool());
        // Level 4 says "no key": the shape key only comes back as the last help.
        if ((c.sym && !c.ipad4) || (c.ipad4 && c.showKey)) tools.appendChild(h('div', { class: 'sc-keywrap', html: keySvg(360) }));
        const right = h('div', { class: 'sc-right' });
        right.appendChild(keyboard((ch) => typeLetter(ch)));
        const acts = h('div', { class: 'row sc-acts' });
        const full = c.typed.every((x, i) => x || !ABC.includes(c.msg[i]) || (c.ipad4 && c.clues.includes(c.msg[i])));
        acts.appendChild(h('button', { class: 'btn primary big sc-check', disabled: !full, onclick: check }, '✓ Check'));
        if (lv === 3 && !c.paper && !c.quick) {
          acts.appendChild(h('button', { class: 'btn', onclick: countTool }, '📊 Count letters'));
          const sel = c.lastTyped, t = sel != null ? c.typed[sel] : '';
          if (t) {
            const k = (ABC.indexOf(codeCh(sel)) - ABC.indexOf(t) + 26) % 26;
            acts.appendChild(h('button', { class: 'btn sun', onclick: () => tryKey(k) }, 'If ' + codeCh(sel) + ' is ' + t + ', the key is ' + k + '. Fill it all in?'));
          }
        }
        // Phone labels are shorter (the sc-lg parts hide), so the buttons fit on one or two rows.
        if ((c.ipad4 || c.paper) && !c.quick) acts.appendChild(h('button', { class: 'btn sun', onclick: helpMe }, '💡 One more', h('span', { class: 'sc-lg' }, ' letter'), c.helps ? h('span', null, ' (' + c.helps, h('span', { class: 'sc-lg' }, ' used'), ')') : null));
        if (c.ipad4 && (c.helps || 0) >= 2 && !c.showKey) acts.appendChild(h('button', { class: 'btn ghost', onclick: () => { c.showKey = true; c.msgText = 'These are the shapes from level 2. Find each one in the key.'; save(); breakView(); } }, '✳️ ', h('span', { class: 'sc-lg' }, 'Show the '), 'shape key'));
        if (c.wrong && !c.showWrong) acts.appendChild(h('button', { class: 'btn sun', onclick: () => { c.showWrong = true; save(); breakView(); } }, '👀 Show me'));
        acts.appendChild(h('button', { class: 'btn ghost', onclick: (e) => {
          const b = e.currentTarget;
          if (b.dataset.sure) { settle(); c.typed = [...c.msg]; c.solved = true; c.gaveUp = true; keepInBook(c); save(); breakView(); decode([...c.msg].map((_, i) => i)); } else { b.dataset.sure = '1'; b.textContent = 'Sure? Show the answer'; }
        } }, 'Give up'));
        right.appendChild(acts);
        tools.appendChild(right);
        root.appendChild(tools);
        if (c.wrong) {
          const n = c.wrong.length;
          status.textContent = c.showWrong ? 'The red boxes are not right yet.' : n + (n === 1 ? ' letter is' : ' letters are') + ' not right yet. Can you find ' + (n === 1 ? 'it' : 'them') + '? Read each word out loud.';
          if (c.showWrong) root.querySelectorAll('.sc-cell').forEach((el) => { if (c.wrong.includes(+el.dataset.i)) el.classList.add('show'); });
        }
        if (c.countShown) root.appendChild(countEl());
        paintGuide();
      }
      // A player-made message goes into the code book once it is cracked (or given up), so it can be read again.
      function keepInBook(c) {
        if (c.quick || c.maker == null || c.maker < 0 || c.booked) return;
        const ps = players(), m = ps[c.maker];
        if (!m) return;
        c.booked = true;
        const e = { id: Date.now().toString(36) + TD.rand(100), msg: c.msg, shift: c.sym || c.paper ? 0 : c.key, sym: !!c.sym, paper: !!c.paper, clues: c.clues ? c.clues.slice() : null,
          lv: S.lv, by: m.name, color: m.color, crackedBy: ps.filter((_, i) => i !== c.maker).map((p) => p.name), tries: c.checks || 0, gaveUp: !!c.gaveUp, date: Date.now() };
        TD.store.set(BOOK, getBook().concat([e]).slice(-40));
      }
      function firstEmpty(from) {
        const c = S.cur;
        const ok = (i) => ABC.includes(c.msg[i]) && !c.typed[i] && !(c.ipad4 && c.clues.includes(c.msg[i]));
        for (let i = from || 0; i < c.msg.length; i++) if (ok(i)) return i;
        for (let i = 0; i < c.msg.length; i++) if (ok(i)) return i;
        return null;
      }
      function typeLetter(ch) {
        settle();
        const c = S.cur;
        if (c.solved) return;
        if (ch === '⌫') { if (c.sel != null) c.typed[c.sel] = ''; c.wrong = null; c.showWrong = false; save(); breakView(); return; }
        if (c.sel == null) return;
        TD.sound('tap');
        const codeOf = (i) => (c.paper ? null : c.msg[i]); // same code letter → same real letter
        const me = codeOf(c.sel);
        const filled = [];
        if (me && !c.paper) c.msg.split('').forEach((x, i) => { if (x === me) { c.typed[i] = ch; filled.push(i); } });
        else { c.typed[c.sel] = ch; filled.push(c.sel); }
        c.wrong = null; c.showWrong = false; c.msgText = null; c.lastTyped = c.sel;
        c.sel = firstEmpty(c.sel + 1);
        if (c.sel == null) c.sel = null;
        save(); breakView();
        // The same code letter fills in everywhere it appears, one box after another.
        decode(filled);
      }
      function check() {
        settle();
        const c = S.cur;
        const wrong = [];
        [...c.msg].forEach((ch, i) => { if (ABC.includes(ch) && !(c.ipad4 && c.clues.includes(ch)) && c.typed[i] !== ch) wrong.push(i); });
        c.checks = (c.checks || 0) + 1;
        if (!wrong.length) {
          c.solved = true; c.wrong = null;
          if (!c.quick) S.cracked++;
          keepInBook(c);
        } else { c.wrong = wrong; c.showWrong = false; }
        save(); breakView();
        if (c.solved) cracked();
        else TD.fx.shake(root.querySelector('.sc-msg'), { sound: 'nope' });
      }
      // Cracked: each box gives a small hop in turn, then the plain message types itself out below.
      function cracked() {
        const c = S.cur;
        const cells = Array.from(root.querySelectorAll('.sc-cell .sc-ans'));
        const rv = root.querySelector('.sc-reveal');
        const gap = Math.min(0.05, 0.4 / Math.max(1, cells.length));
        TD.sound('chime');
        play((tl) => {
          cells.forEach((e, k) => tl.fromTo(e, { y: 0 }, { y: -7, duration: 0.12, ease: 'power1.out', yoyo: true, repeat: 1 }, k * gap));
          if (rv) {
            const o = { n: 0 }, txt = c.msg;
            tl.fromTo(o, { n: 0 }, { n: txt.length, duration: Math.min(0.5, txt.length * 0.03), ease: 'none', onUpdate: () => { rv.textContent = txt.slice(0, Math.round(o.n)); } }, 0.15);
          }
        }).then(() => { if (rv && rv.isConnected) { rv.textContent = c.msg; TD.fx.burst(rv, '#2a9d8f'); } });
      }
      function tryKey(k) {
        settle();
        const c = S.cur;
        c.tries = (c.tries || 0) + 1;
        [...c.msg].forEach((ch, i) => { if (ABC.includes(ch)) c.typed[i] = shiftL(shiftL(ch, c.key), -k); });
        c.wheel = k; c.wrong = null;
        c.msgText = 'Key ' + k + ' is filled in. Does it make real words? If not, try another letter.';
        save(); breakView();
        decode([...c.msg].map((_, i) => i));
      }
      // Level 4 is the hardest. Help comes as a question first, then one clue letter per tap.
      function helpMe() {
        settle();
        const c = S.cur, ps = players();
        let shown = null;
        if (!c.helpAsked) {
          c.helpAsked = true;
          c.msgText = 'First: find the shortest word. Which letters could it be? Say them out loud. Tap 💡 again for a letter.';
        } else if (c.ipad4) {
          const cnt = {};
          [...c.msg].forEach((ch) => { if (ABC.includes(ch) && !c.clues.includes(ch)) cnt[ch] = (cnt[ch] || 0) + 1; });
          const next = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
          if (!next) return;
          c.clues.push(next); c.helps = (c.helps || 0) + 1; c.wrong = null; c.showWrong = false; shown = next;
          c.msgText = 'One more clue: ' + next + '. It is filled in everywhere.';
          c.sel = firstEmpty();
        } else {
          c.helps = (c.helps || 0) + 1;
          const maker = c.maker >= 0 ? ps[c.maker] : null;
          c.msgText = (maker ? maker.name : 'Code-maker') + ': write one more symbol and its letter on the paper.';
        }
        TD.sound('tap'); save(); breakView();
        if (shown) decode([...c.msg].map((x, i) => (x === shown ? i : -1)).filter((i) => i >= 0));
      }
      function countTool() {
        const c = S.cur;
        if (!c.countAsked) { c.countAsked = true; c.msgText = 'Guess first: which code letter shows up most? Point to it. Then tap Count letters again.'; save(); breakView(); return; }
        c.countShown = !c.countShown; c.msgText = null; save(); breakView();
      }
      function countEl() {
        const c = S.cur, cnt = {};
        [...c.msg].forEach((ch) => { if (ABC.includes(ch)) { const k = shiftL(ch, c.key); cnt[k] = (cnt[k] || 0) + 1; } });
        const top6 = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 6);
        const max = cnt[top6[0]];
        return h('div', { class: 'card sc-count' },
          h('b', null, 'Code letters that come most often'),
          h('div', { class: 'sc-bars' }, top6.map((k) => h('div', { class: 'sc-bar' }, h('span', null, k), h('i', { style: 'width:' + Math.round((100 * cnt[k]) / max) + '%' }), h('b', null, String(cnt[k]))))),
          h('p', { class: 'small muted' }, 'In English, E is the most common letter. Then T, A and O.'));
      }
      // Tap a letter on the wheel (either ring): the inner letter at that spot turns to the top, under the red
      // window, so the key becomes its place in the alphabet (D = 3). ok(k) can refuse a key.
      function wheelTap(host, getK, setK, ok) {
        host.addEventListener('click', (e) => {
          const svg = host.querySelector('svg.sc-wheel');
          if (!svg || !svg.contains(e.target)) return;
          const r = svg.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * 200 - 100, y = ((e.clientY - r.top) / r.height) * 200 - 100;
          const d = Math.hypot(x, y);
          if (d < 34 || d > 102) return;
          let a = (Math.atan2(x, -y) * 180) / Math.PI;
          if (a < 0) a += 360;
          const k0 = getK(), k = (Math.round(a / (360 / 26)) % 26 + k0) % 26;
          if (k === k0 || (ok && !ok(k))) return;
          setK(k, k0);
        });
      }
      // The inner ring turns the short way round from key `from` to the key it now shows.
      function spin(host, from, to) {
        const inner = host.querySelector('.sc-inner');
        if (!inner) return;
        let d = ((to - from) % 26 + 26) % 26;
        if (d > 13) d -= 26;
        const end = (-to * 360) / 26, o = { a: end + (d * 360) / 26 };
        const set = () => { inner.style.transform = 'rotate(' + o.a + 'deg)'; };
        play((tl) => { tl.call(set); tl.to(o, { a: end, duration: Math.min(0.55, 0.25 + 0.025 * Math.abs(d)), ease: 'power2.out', onUpdate: set }); });
      }
      function wheelTool() {
        const c = S.cur;
        const box = h('div', { class: 'sc-wheelbox' });
        const setK = (k, from) => { settle(); c.wheel = k; save(); paint(); TD.sound('wood-click'); spin(box, from, k); };
        const paint = () => {
          TD.clear(box);
          box.appendChild(h('div', { class: 'sc-wheelrow' },
            h('button', { class: 'btn sc-turn', 'data-dir': 'l', 'aria-label': 'Turn the wheel left', onclick: () => setK(((c.wheel || 0) + 25) % 26, c.wheel || 0) }, '◀'),
            h('div', { class: 'sc-wheelhost', html: wheelSvg(c.wheel || 0, 300) }),
            h('button', { class: 'btn sc-turn', 'data-dir': 'r', 'aria-label': 'Turn the wheel right', onclick: () => setK(((c.wheel || 0) + 1) % 26, c.wheel || 0) }, '▶')));
          box.appendChild(h('p', { class: 'small muted center sc-wheelhelp' }, 'Outside: real letters. Inside: code letters. Tap a letter to turn it to the top.'));
          paintGuide();
        };
        wheelTap(box, () => c.wheel || 0, setK);
        paint();
        return box;
      }
      function keyboard(onKey, withSpace) {
        const kb = h('div', { class: 'sc-kb' });
        ['ABCDEFG', 'HIJKLMN', 'OPQRSTU', 'VWXYZ'].forEach((row, r) => {
          const re = h('div', { class: 'sc-kb-row' });
          [...row].forEach((ch) => re.appendChild(h('button', { class: 'sc-key', 'data-k': ch, onclick: () => onKey(ch) }, ch)));
          if (r === 3) {
            if (withSpace) re.appendChild(h('button', { class: 'sc-key wide', onclick: () => onKey(' ') }, 'space'));
            re.appendChild(h('button', { class: 'sc-key wide', 'aria-label': 'Delete', onclick: () => onKey('⌫') }, '⌫'));
          }
          kb.appendChild(re);
        });
        return kb;
      }

      // ---------- guided first round ----------
      function quickOne() {
        dropOffer(); TD.store.set('guide:' + ID, true);
        S.cur = { phase: 'break', msg: 'HI', key: 1, sym: false, maker: -1, typed: ['', ''], wheel: 0, tries: 0, quick: true, sel: 0 };
        const prevLv = S.lv;
        S.lv = 1;
        S.quickFrom = prevLv;
        const key = (k) => () => root.querySelector('.sc-key[data-k="' + k + '"]');
        G = { i: -1, steps: [
          { text: 'The code is I J. The key is 1. Tap ▶ to turn the wheel to 1.', target: () => root.querySelector('.sc-turn[data-dir="r"]') },
          { text: 'Find I on the inner ring. Just outside it is H. Tap H.', target: key('H') },
          { text: 'Now J. Outside it is I. Tap I.', target: key('I') },
          { text: 'Every box is full. Tap Check.', target: () => root.querySelector('.sc-check') },
          { text: '✓ You cracked HI. Now you make one for ' + other() + '. Tap “Now make one”.', target: () => root.querySelector('.sc-next') },
          { text: 'Pick a message for ' + other() + ': tap MEET ME.', target: () => root.querySelector('.sc-opt[data-m="MEET ME"]') },
          { text: 'Pick a key: turn the wheel to 3. Tap D on the inner ring, or tap ▶ twice.', target: () => root.querySelector('.sc-makewheel'), until: () => !!(S.cur && S.cur.key === 3) },
          { text: 'Key 3: every letter moves 3 steps. M becomes P. Tap 🔒 Lock it.', target: () => root.querySelector('.sc-lock') },
        ] };
        breakView();
        guideNext();
      }
      const other = () => (players()[1] || { name: 'Appa' }).name;
      // The quick one's making half: pick a message, set the key, lock it. It stops before the pass cover.
      function quickMake() {
        settle();
        S.cur = { phase: 'make', maker: 0, step: 'msg', msg: '', key: 1, opts: ['MEET ME', 'HIDE THE RED PEN', 'WAVE AT APPA'], blank: null, own: '', quick: true };
        save();
        makeMsgView();
      }
      function quickLocked() {
        const c = S.cur;
        TD.clear(root); top();
        root.appendChild(h('div', { class: 'sc-guide' }));
        root.appendChild(h('i', { class: 'td-guide', hidden: true, 'aria-hidden': 'true' }));
        root.appendChild(h('div', { class: 'card center' },
          h('div', { class: 'sc-big' }, '🔒'),
          h('p', { class: 'sc-do' }, 'Locked. ' + other() + ' will see this:'),
          codeRow(c.msg, c.key, false),
          h('p', null, 'In a real round you pass the iPad now, and ' + other() + ' cracks it with the wheel.')));
        TD.sound('chime');
        G.i = G.steps.length; G.step = null; paintGuide();
      }
      function quickDone() {
        G = null; S.cur = null; S.lv = S.quickFrom || 1; save();
        startLevel(1);
      }
      function guideNext() { if (!G) return; G.i++; G.step = G.steps[G.i] || null; paintGuide(); }
      function paintGuide() {
        root.querySelectorAll('.sc-glow').forEach((n) => n.classList.remove('sc-glow'));
        const bar = root.querySelector('.sc-guide');
        if (!G) { if (bar) bar.remove(); return; }
        if (!bar) return;
        TD.clear(bar);
        if (G.step) {
          bar.appendChild(h('span', { class: 'sc-guide-n' }, (G.i + 1) + ' of ' + G.steps.length));
          bar.appendChild(h('span', { class: 'sc-guide-t' }, G.step.text));
          bar.appendChild(h('button', { class: 'btn ghost', onclick: () => { G = null; S.cur = null; save(); home(); } }, 'Skip'));
          const t = G.step.target && G.step.target();
          if (t) { t.classList.add('sc-glow'); if (t.scrollIntoView) t.scrollIntoView({ block: 'nearest' }); }
        } else {
          bar.appendChild(h('span', { class: 'sc-guide-t' }, '✓ You cracked a code and made one. That is the whole game: ' + other() + ' cracks it next.'));
          bar.appendChild(h('button', { class: 'btn primary', onclick: quickDone }, 'Play level 1 ›'));
        }
      }

      // Opened from a shelf of made things: show that message big.
      const want = TD.store.get(ID + ':showMade', null);
      if (want != null) { TD.store.del(ID + ':showMade'); if (getBook().some((x) => x.id === want)) bookShow(want); else home(); } else home();
      return () => {
        alive = false; dropOffer(); settle();
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
    },
  });

  function injectCss() {
    if (document.getElementById('css-' + ID)) return;
    const css = `
.game-secretcodes .sc-home, .game-secretcodes .sc-intro { max-width: 640px; margin: 0 auto 14px; }
.game-secretcodes .sc-hero svg { display: block; margin: 0 auto 6px; }
.game-secretcodes .sc-goal { font-size: 1.2rem; font-weight: 800; margin: 4px 0 12px; }
.game-secretcodes .sc-resume { max-width: 640px; margin: 0 auto 14px; }
.game-secretcodes .sc-levels { display: grid; gap: 10px; max-width: 640px; margin: 0 auto; }
.game-secretcodes .sc-level { display: flex; align-items: center; gap: 12px; text-align: left; padding: 12px 14px; min-height: 72px; border-radius: 16px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); }
.game-secretcodes .sc-lv-n { width: 30px; height: 30px; border-radius: 50%; background: var(--rail); color: #fff; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.game-secretcodes .sc-lv-ic { font-size: 1.8rem; flex: none; }
.game-secretcodes .sc-lv-tx { flex: 1; display: flex; flex-direction: column; }
.game-secretcodes .sc-lv-tx b { font-size: 1.15rem; }
.game-secretcodes .sc-lv-tx span { color: var(--muted); font-size: .92rem; }
.game-secretcodes .sc-lv-done { font-weight: 900; color: var(--leaf); font-size: 1.2rem; }
.game-secretcodes .sc-players { max-width: 640px; margin: 14px auto 0; }
.game-secretcodes .sc-pchip { display: inline-block; border-radius: 999px; padding: 2px 10px; margin: 2px 4px 2px 0; color: #fff; font-weight: 800; background: var(--pc); font-size: .9rem; }
.game-secretcodes .sc-big { font-size: 3rem; }
.game-secretcodes .sc-wait { max-width: 520px; margin: 40px auto; }
.game-secretcodes .sc-keywrap { display: flex; justify-content: center; padding: 6px; background: #fff; border-radius: 12px; }
.game-secretcodes .sc-guide { display: flex; align-items: center; gap: 10px; background: #fff3cf; border: 2px solid #e0b94a; border-radius: 14px; padding: 8px 10px 8px 14px; margin-bottom: 8px; min-height: 60px; font-weight: 800; font-size: 1.08rem; }
.game-secretcodes .sc-guide-n { background: #e0b94a; color: #3b2a00; border-radius: 8px; padding: 2px 8px; font-size: .85rem; }
.game-secretcodes .sc-guide-t { flex: 1; }
.game-secretcodes .sc-glow { position: relative; z-index: 2; animation: sc-glow 1.1s ease-in-out infinite !important; }
@keyframes sc-glow { 0%,100% { box-shadow: 0 0 0 3px #f2b632, 0 0 14px 4px rgba(242,182,50,.8); } 50% { box-shadow: 0 0 0 6px #f2b632, 0 0 22px 8px rgba(242,182,50,.45); } }
.game-secretcodes .sc-clue { font-weight: 800; font-size: 1.05rem; margin: 0 0 8px; }
.game-secretcodes .sc-msg { display: flex; flex-wrap: wrap; gap: 10px 18px; justify-content: center; padding: 12px; background: #fffdf6; border: 3px solid var(--ink); border-radius: 18px; box-shadow: 0 5px 0 var(--ink); margin-bottom: 10px; }
.game-secretcodes .sc-word { display: inline-flex; gap: 4px; }
.game-secretcodes .sc-cell { width: 40px; min-height: 78px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 4px 0 2px; border-radius: 10px; border: 2px solid transparent; background: transparent; color: var(--ink); }
.game-secretcodes .sc-cell .sc-top { font-weight: 900; font-size: 1.35rem; color: var(--rail); height: 32px; display: flex; align-items: center; }
.game-secretcodes .sc-cell .sc-ans { width: 34px; height: 36px; border-bottom: 3px solid var(--ink); font-weight: 900; font-size: 1.4rem; display: flex; align-items: center; justify-content: center; color: var(--coral); }
.game-secretcodes .sc-cell.paper { min-height: 50px; }
.game-secretcodes .sc-cell.sel { background: #fff3cf; border-color: #e0b94a; }
.game-secretcodes .sc-cell.given .sc-ans { color: var(--leaf); }
.game-secretcodes .sc-cell.show .sc-ans { background: #fdeae3; color: #a8361a; border-radius: 6px 6px 0 0; }
.game-secretcodes .sc-cell:disabled { opacity: 1; }
.game-secretcodes .sc-status { min-height: 2.8em; font-weight: 800; font-size: 1.05rem; line-height: 1.35; padding: 6px 12px; border-radius: 12px; background: #fff; border: 2px solid var(--line); display: flex; align-items: center; margin-bottom: 10px; }
.game-secretcodes .sc-status.good { background: #e3f4ef; border-color: #9ed3c9; color: #14584f; }
.game-secretcodes .sc-status.ask { background: #fff8e3; border-color: #e7cf8a; }
.game-secretcodes .sc-reveal { text-align: center; font-size: 1.6rem; font-weight: 900; letter-spacing: .06em; color: var(--rail); padding: 14px; background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 16px; }
.game-secretcodes .sc-tools { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; align-items: flex-start; }
.game-secretcodes .sc-right { display: flex; flex-direction: column; gap: 10px; flex: 1 1 340px; max-width: 520px; }
.game-secretcodes .sc-wheelbox { flex: 0 0 auto; }
.game-secretcodes .sc-wheelrow { display: flex; align-items: center; justify-content: center; gap: 8px; }
.game-secretcodes .sc-wheelhost { line-height: 0; }
.game-secretcodes .sc-wheelhost .sc-wheel { width: 300px; height: auto; aspect-ratio: 1; cursor: pointer; touch-action: manipulation; }
.game-secretcodes .sc-wheelhelp { max-width: 420px; margin: 4px auto 0; }
.game-secretcodes .sc-preview { pointer-events: none; max-width: 720px; margin-left: auto; margin-right: auto; }
.game-secretcodes .sc-preview .sc-cell { min-height: 70px; }
.game-secretcodes .sc-book { max-width: 720px; margin: 0 auto; }
.game-secretcodes .sc-bookrow { display: flex; flex-direction: column; align-items: stretch; gap: 6px; width: 100%; text-align: left; padding: 10px 12px; border-radius: 16px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); margin-bottom: 10px; color: var(--ink); }
.game-secretcodes .sc-bookcode svg { margin: 0 auto; }
.game-secretcodes .sc-bookcode.big { margin: 8px 0 12px; }
.game-secretcodes .sc-bookcode.big svg { width: 100%; max-width: 700px; }
.game-secretcodes .sc-bookby { font-size: .95rem; color: var(--muted); font-weight: 700; }
.game-secretcodes .sc-bookbig { max-width: 760px; margin: 0 auto; }
.game-secretcodes .sc-bookhome { max-width: 640px; margin: 14px auto 0; gap: 12px; align-items: center; flex-wrap: wrap; }
.game-secretcodes .sc-bookmini svg { width: 170px; max-height: 90px; }
/* the cells flip their letters in from above (td-fx decode) */
.game-secretcodes .sc-msg { perspective: 400px; }
.game-secretcodes .sc-turn { min-width: 52px; min-height: 52px; font-size: 1.2rem; }
.game-secretcodes .sc-kb { display: flex; flex-direction: column; gap: 6px; }
.game-secretcodes .sc-kb-row { display: flex; gap: 6px; justify-content: center; }
.game-secretcodes .sc-key { flex: 1 1 0; max-width: 64px; min-height: 52px; border-radius: 12px; border: 2px solid var(--rail); background: #fff; color: var(--rail); font-weight: 900; font-size: 1.25rem; box-shadow: 0 3px 0 var(--rail); }
.game-secretcodes .sc-key.wide { max-width: 110px; flex: 1.6 1 0; font-size: 1rem; }
.game-secretcodes .sc-key:active { transform: translateY(3px); box-shadow: none; }
.game-secretcodes .sc-acts { justify-content: center; }
.game-secretcodes .sc-count { margin-top: 12px; }
.game-secretcodes .sc-bars { display: grid; gap: 4px; margin: 8px 0; }
.game-secretcodes .sc-bar { display: grid; grid-template-columns: 30px 1fr 30px; align-items: center; gap: 8px; font-weight: 900; }
.game-secretcodes .sc-bar i { display: block; height: 18px; border-radius: 9px; background: var(--leaf); }
.game-secretcodes .sc-do { font-weight: 800; font-size: 1.1rem; margin: 8px 0; }
.game-secretcodes .sc-choose { display: flex; flex-direction: column; gap: 8px; max-width: 640px; margin: 0 auto; }
.game-secretcodes .sc-opt { text-align: left; padding: 12px 16px; min-height: 56px; border-radius: 14px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); font-weight: 800; font-size: 1.1rem; color: var(--ink); letter-spacing: .03em; }
.game-secretcodes .sc-opt.on { border-color: var(--rail); background: #e6f0f3; }
.game-secretcodes .sc-opt.blank { display: flex; flex-direction: column; gap: 8px; }
.game-secretcodes .sc-opt.blank .btn { min-height: 44px; padding: 6px 12px; }
.game-secretcodes .sc-ex { display: block; font-size: 1.4rem; letter-spacing: .2em; margin-top: 4px; }
.game-secretcodes .sc-styles { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; }
.game-secretcodes .sc-abc { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; margin-top: 12px; }
.game-secretcodes .sc-abc span { display: flex; flex-direction: column; align-items: center; width: 34px; }
.game-secretcodes .sc-abc i { display: block; width: 28px; height: 28px; border: 2px dashed #c9bea8; border-radius: 6px; margin-top: 2px; }
.game-secretcodes .sc-boxes { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; }
.game-secretcodes .sc-boxes span { display: inline-flex; gap: 4px; }
.game-secretcodes .sc-boxes i { width: 30px; height: 36px; border-bottom: 3px solid var(--ink); }
.game-secretcodes .sc-clues { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.game-secretcodes .sc-cl { width: 54px; height: 54px; border-radius: 12px; border: 2px solid var(--line); background: #fff; font-weight: 900; font-size: 1.3rem; }
.game-secretcodes .sc-cl.on { background: var(--leaf); border-color: var(--leaf); color: #fff; }
.game-secretcodes .sc-msg-plain { font-weight: 900; font-size: 1.2rem; letter-spacing: .04em; }
.game-secretcodes .sc-own { min-height: 60px; font-weight: 900; font-size: 1.4rem; letter-spacing: .05em; background: #fff; border: 2px solid var(--line); border-radius: 12px; padding: 12px; margin-bottom: 10px; white-space: pre-wrap; }
.game-secretcodes .sc-code-prev { text-align: center; font-weight: 900; font-size: 1.3rem; letter-spacing: .08em; color: var(--rail); background: #e8f0f3; border-radius: 12px; padding: 10px; }
.game-secretcodes .sc-sym-prev { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; color: var(--rail); background: #fff; border-radius: 12px; padding: 10px; }
.game-secretcodes .sc-sym-prev i { width: 16px; }
@media (max-width: 520px) {
  .game-secretcodes .sc-cell { width: 30px; min-height: 66px; }
  .game-secretcodes .sc-cell .sc-ans { width: 26px; height: 30px; font-size: 1.15rem; }
  .game-secretcodes .sc-cell .sc-top { font-size: 1.1rem; height: 28px; }
  .game-secretcodes .sc-cell .sc-top svg { width: 24px; height: 24px; }
  .game-secretcodes .sc-msg { gap: 8px 12px; padding: 8px; }
  .game-secretcodes .sc-key { min-height: 46px; font-size: 1.05rem; border-radius: 10px; }
  .game-secretcodes .sc-kb-row { gap: 4px; }
  .game-secretcodes .sc-wheelhost .sc-wheel { width: min(240px, calc(100vw - 148px)); }
  .game-secretcodes .sc-wheelhelp { display: none; }
  .game-secretcodes .sc-ipadbanner { display: none; }
  .game-secretcodes .sc-qstatus { display: none; }
  .game-secretcodes .sc-wheelbox { max-width: 100%; }
  .game-secretcodes .sc-acts { position: sticky; bottom: 0; z-index: 3; background: var(--bg); padding: 6px 0 8px; margin-bottom: -8px; }
  .game-secretcodes .sc-preview .sc-cell { min-height: 60px; }
  .game-secretcodes .sc-turn { min-width: 46px; min-height: 46px; }
  .game-secretcodes .sc-clue { font-size: .95rem; margin-bottom: 6px; }
  .game-secretcodes .sc-status { min-height: 2.4em; font-size: .95rem; padding: 4px 10px; margin-bottom: 8px; }
  .game-secretcodes .sc-tools { gap: 8px; }
  .game-secretcodes .sc-wheelbox p { margin: 2px 0 0; }
  .game-secretcodes .sc-guide { font-size: .95rem; min-height: 0; padding: 6px 8px 6px 10px; gap: 8px; }
  .game-secretcodes .sc-acts .btn.big { min-height: 48px; padding: 6px 16px; }
  .game-secretcodes .sc-acts { gap: 6px; }
  .game-secretcodes .sc-acts .btn { min-height: 46px; padding: 6px 11px; font-size: .98rem; }
  .game-secretcodes .sc-acts .btn.big { font-size: 1.05rem; }
  .game-secretcodes .sc-lg { display: none; }
  .game-secretcodes .sc-keywrap svg { max-height: 78px; width: auto; }
  .game-secretcodes .sc-keywrap { padding: 4px; }
  .game-secretcodes .sc-right { gap: 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .game-secretcodes .sc-glow { animation: none !important; box-shadow: 0 0 0 5px #f2b632, 0 0 16px 6px rgba(242,182,50,.7); }
}`;
    document.head.appendChild(TD.h('style', { id: 'css-' + ID }, css));
  }
})();
