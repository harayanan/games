// core.js — shared helpers for Train Day. Every game file calls TD.register({...}).
// No dependencies, no network. Loaded before games/*.js and app.js.
(function () {
  'use strict';

  const TD = (window.TD = { games: [] });

  // ---------- registry ----------
  // game = { id, title, icon, kind: 'board'|'table', players: '2–3', time: '20 min',
  //          needs: 'pencil and paper' (optional), blurb, rules: '<p>html</p>',
  //          mount(root, api) -> optional cleanup function }
  TD.register = function (game) {
    if (!game || !game.id || typeof game.mount !== 'function') {
      console.error('TD.register: game needs id and mount()', game);
      return;
    }
    TD.games.push(game);
  };
  TD.get = (id) => TD.games.find((g) => g.id === id);

  // ---------- DOM builder ----------
  // h('div', {class: 'x', onclick: fn, style: 'color:red', html: '<b>raw</b>'}, 'text', childNode, [more])
  TD.h = function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
      kids.unshift(attrs);
      attrs = null;
    }
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'style' && typeof v === 'string') el.style.cssText = v;
        else if (k === 'style') Object.assign(el.style, v);
        else if (k === 'html') el.innerHTML = v;
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k in el && k !== 'list' && k !== 'type') el[k] = v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    const add = (k) => {
      if (k == null || k === false) return;
      if (Array.isArray(k)) k.forEach(add);
      else el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
    };
    kids.forEach(add);
    return el;
  };
  TD.clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };

  // ---------- randomness ----------
  TD.rand = (n) => Math.floor(Math.random() * n);
  TD.pick = (arr) => arr[TD.rand(arr.length)];
  TD.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = TD.rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // ---------- storage (localStorage, namespaced) ----------
  TD.store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem('td:' + key);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, val) {
      try { localStorage.setItem('td:' + key, JSON.stringify(val)); } catch (e) { /* full or private */ }
    },
    del(key) { try { localStorage.removeItem('td:' + key); } catch (e) { /* ignore */ } },
  };

  // ---------- deck: draw items without repeats; remembers what was drawn across visits ----------
  // const d = TD.deck('goodguess', QUESTIONS); d.next() -> item; d.left() -> count before reshuffle
  TD.deck = function (key, items) {
    const k = 'deck:' + key;
    let st = TD.store.get(k, null);
    const fresh = () => ({ order: TD.shuffle(items.map((_, i) => i)), pos: 0, n: items.length });
    if (!st || st.n !== items.length) st = fresh();
    const save = () => TD.store.set(k, st);
    return {
      next() {
        if (st.pos >= st.order.length) st = fresh();
        const item = items[st.order[st.pos++]];
        save();
        return item;
      },
      left() { return st.order.length - st.pos; },
      reset() { st = fresh(); save(); },
    };
  };

  // ---------- players ----------
  TD.COLORS = ['#e4572e', '#2a9d8f', '#7b5ea7'];
  TD.COLOR_NAMES = ['orange', 'green', 'purple'];
  const DEFAULT_NAMES = ['Shakti', 'Appa', 'Amma'];
  TD.names = () => {
    const saved = TD.store.get('names', null);
    // Older versions defaulted to Dad and Mum; the family uses Appa and Amma.
    const OLD = { Dad: 'Appa', Mum: 'Amma', Mom: 'Amma' };
    return DEFAULT_NAMES.map((d, i) => { const n = saved && saved[i]; return (n && (OLD[n] || n)) || d; });
  };
  TD.saveNames = (arr) => TD.store.set('names', arr);

  // Shows a "who's playing" picker, then calls onStart(players).
  // players = [{ name, color, index }]
  // opts: { min: 2, max: 3, title, extra: Node (optional extra settings), startLabel }
  TD.playerSetup = function (root, opts, onStart) {
    const { h } = TD;
    const min = opts.min || 2, max = opts.max || 3;
    let count = TD.store.get('count:' + (opts.id || 'x'), Math.min(max, Math.max(min, 3)));
    count = Math.min(max, Math.max(min, count));
    const names = TD.names();
    const wrap = h('div', { class: 'setup card' });
    const draw = () => {
      TD.clear(wrap);
      wrap.appendChild(h('h2', null, opts.title || "Who's playing?"));
      if (max > min) {
        const seg = h('div', { class: 'seg' });
        for (let n = min; n <= max; n++) {
          seg.appendChild(h('button', {
            class: 'seg-btn' + (n === count ? ' on' : ''),
            onclick: () => { count = n; draw(); },
          }, n + ' players'));
        }
        wrap.appendChild(seg);
      }
      const inputs = [];
      for (let i = 0; i < count; i++) {
        const inp = h('input', { class: 'name-input', value: names[i], maxLength: 14, 'aria-label': 'Player ' + (i + 1) + ' name' });
        inp.addEventListener('input', () => { names[i] = inp.value; });
        inputs.push(inp);
        wrap.appendChild(h('label', { class: 'name-row' },
          h('span', { class: 'dot', style: 'background:' + TD.COLORS[i] }), inp));
      }
      if (opts.extra) wrap.appendChild(opts.extra);
      wrap.appendChild(h('button', {
        class: 'btn primary big',
        onclick: () => {
          const ps = [];
          for (let i = 0; i < count; i++) {
            const nm = (names[i] || '').trim() || DEFAULT_NAMES[i];
            names[i] = nm;
            ps.push({ name: nm, color: TD.COLORS[i], index: i });
          }
          const all = TD.names(); for (let i = 0; i < count; i++) all[i] = names[i];
          TD.saveNames(all);
          TD.store.set('count:' + (opts.id || 'x'), count);
          onStart(ps);
        },
      }, opts.startLabel || 'Start'));
    };
    draw();
    root.appendChild(wrap);
    return wrap;
  };

  // A coloured "It's X's turn" banner. Returns element; call .set(player, text?) to update.
  TD.turnBanner = function () {
    const el = TD.h('div', { class: 'turn' });
    el.set = (p, text) => {
      el.style.setProperty('--pc', p ? p.color : '#888');
      el.textContent = text || (p ? p.name + "'s turn" : '');
    };
    return el;
  };

  // Score strip: TD.scorebar(players) -> el; el.update(scores[], activeIndex)
  TD.scorebar = function (players) {
    const el = TD.h('div', { class: 'scorebar' });
    const cells = players.map((p) => {
      const n = TD.h('b', null, '0');
      const c = TD.h('div', { class: 'pscore', style: '--pc:' + p.color }, TD.h('span', null, p.name), n);
      el.appendChild(c);
      return { c, n };
    });
    el.update = (scores, active) => {
      cells.forEach((x, i) => {
        x.n.textContent = scores[i];
        x.c.classList.toggle('active', i === active);
      });
    };
    return el;
  };

  // ---------- sound ----------
  let actx = null;
  TD.beep = function (kind) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const seq = {
        tick: [[880, 0.05]],
        good: [[660, 0.1], [880, 0.15]],
        bad: [[300, 0.2]],
        done: [[784, 0.15], [659, 0.15], [523, 0.3]],
        win: [[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.35]],
      }[kind || 'tick'] || [[880, 0.05]];
      let t = actx.currentTime;
      for (const [f, d] of seq) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.frequency.value = f; o.type = 'sine';
        g.gain.setValueAtTime(0.15, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + d + 0.02);
        t += d;
      }
    } catch (e) { /* no audio */ }
  };
  TD.muted = () => TD.store.get('muted', false);
  const rawBeep = TD.beep;
  TD.beep = (k) => { if (!TD.muted()) rawBeep(k); };

  // ---------- timer ----------
  // TD.timer({ seconds: 300, label: 'Design time', onDone }) -> element with .start() .stop() .reset(s)
  TD.timer = function (opts) {
    const { h } = TD;
    let total = opts.seconds, left = total, iv = null;
    const digits = h('div', { class: 'timer-digits' });
    const bar = h('div', { class: 'timer-bar' }, h('i'));
    const startBtn = h('button', { class: 'btn primary' }, 'Start');
    const resetBtn = h('button', { class: 'btn ghost' }, 'Reset');
    const el = h('div', { class: 'timer' + (opts.small ? ' small' : '') },
      opts.label ? h('div', { class: 'timer-label' }, opts.label) : null,
      digits, bar, h('div', { class: 'row center' }, startBtn, resetBtn));
    const fmt = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    const paint = () => {
      digits.textContent = fmt(left);
      bar.firstChild.style.width = (100 * left / total) + '%';
      el.classList.toggle('low', left <= 10 && left > 0);
      el.classList.toggle('over', left === 0);
      startBtn.textContent = iv ? 'Pause' : (left === total ? 'Start' : left === 0 ? 'Again' : 'Resume');
    };
    const stop = () => { if (iv) { clearInterval(iv); iv = null; } paint(); };
    const start = () => {
      if (iv) return;
      if (left === 0) left = total;
      iv = setInterval(() => {
        left--;
        if (left <= 5 && left > 0) TD.beep('tick');
        if (left <= 0) {
          left = 0; stop(); TD.beep('done');
          if (opts.onDone) opts.onDone();
        }
        paint();
      }, 1000);
      paint();
      if (opts.onStart) opts.onStart();
    };
    startBtn.onclick = () => (iv ? stop() : start());
    resetBtn.onclick = () => { stop(); left = total; paint(); };
    el.start = start;
    el.stop = stop;
    el.reset = (s) => { stop(); if (s) total = s; left = total; paint(); };
    el.running = () => !!iv;
    el.cleanup = stop;
    paint();
    return el;
  };

  // ---------- small UI helpers ----------
  // Full-screen "pass the iPad to X" cover. Resolves when tapped.
  TD.passTo = function (player, message) {
    return new Promise((resolve) => {
      const cover = TD.h('div', { class: 'pass-cover', style: '--pc:' + (player ? player.color : '#333') },
        TD.h('div', { class: 'pass-in' },
          TD.h('div', { class: 'pass-emoji' }, '🙈'),
          TD.h('h2', null, player ? 'Pass to ' + player.name : 'Pass the iPad'),
          TD.h('p', null, message || 'Everyone else, look away.'),
          TD.h('button', { class: 'btn big' }, player ? "I'm " + player.name + ', show me' : 'Show me')));
      cover.querySelector('button').onclick = () => { cover.remove(); resolve(); };
      document.body.appendChild(cover);
    });
  };

  // Celebrate: brief overlay with a message.
  TD.celebrate = function (title, sub, color) {
    TD.beep('win');
    const ov = TD.h('div', { class: 'celebrate', style: '--pc:' + (color || '#f2b632') },
      TD.h('div', { class: 'celebrate-in' },
        TD.h('div', { class: 'celebrate-emoji' }, '🎉'),
        TD.h('h2', null, title), sub ? TD.h('p', null, sub) : null,
        TD.h('button', { class: 'btn big' }, 'OK')));
    ov.querySelector('button').onclick = () => ov.remove();
    document.body.appendChild(ov);
  };

  // ---------- thinking principles (see DESIGN-PRINCIPLES.md) ----------
  TD.SKILLS = {
    strategy: ['♟️', 'Strategy'], logic: ['🔎', 'Logic'], numbers: ['🔢', 'Numbers'], observation: ['👀', 'Noticing'],
    creativity: ['🎨', 'Creativity'], words: ['💬', 'Words'], teamwork: ['🤝', 'Teamwork'],
  };
  TD.COACH = [
    'What is the other player trying to do right now?',
    'Find two good moves. Which one is better, and why?',
    'What will the board look like after your move? And after their reply?',
    'Is there a move that helps you AND blocks them?',
    'What is the most dangerous thing they could do next?',
    'Say your plan out loud before you move.',
    'Grown-ups: say why you are making your move.',
    'Which part of the board matters most right now? Why?',
    'If you were the other player, what would you do now?',
    'Is there a trap here? For you or for them?',
  ];
  TD.DEBRIEF = [
    'What was the turning point of the game?',
    'What would you do differently next time?',
    'Which move are you proudest of? Why?',
    'What did the winner do well?',
    'Did anyone notice a pattern or a trick?',
    'If you could change one rule, what would it be? Try it next game.',
    'What surprised you in this game?',
  ];

  // Thinking-cap overlay: one coaching question at a time.
  TD.coach = function (game) {
    const own = (game && game.coach) || [];
    const pool = own.concat(own, TD.COACH); // game-specific questions come up more often
    const q = TD.h('div', { class: 'prompt coach-q' });
    let lastQ = TD.coach.lastQ;
    const next = () => { // never the same question twice in a row
      const opts = pool.filter((x) => x !== lastQ);
      lastQ = TD.coach.lastQ = TD.pick(opts.length ? opts : pool);
      q.textContent = lastQ;
    };
    next();
    const ov = TD.h('div', { class: 'celebrate', style: '--pc:#1f4e5f' },
      TD.h('div', { class: 'celebrate-in' },
        TD.h('div', { class: 'celebrate-emoji' }, '🧢'),
        TD.h('h2', null, 'Thinking cap'), q,
        TD.h('div', { class: 'row center' },
          TD.h('button', { class: 'btn ghost', onclick: next }, 'Another question'),
          TD.h('button', { class: 'btn big', onclick: () => ov.remove() }, 'Back to the game'))));
    document.body.appendChild(ov);
  };

  // Call once when a whole game is over (not for a round or a line). Shows a short celebration,
  // then two Talk-about-it questions, then (after 3 games of the same thing in a row) a nudge to switch.
  // opts: { title, sub, color }
  // streakN counts games of the same game in a row; boardRun counts pass-the-iPad games in a row of any kind.
  // Both live only in memory: nothing about play history is stored.
  let streakId = null, streakN = 0, boardRun = 0;
  TD.gameOver = function (opts) {
    opts = opts || {};
    const g = TD.current || {};
    // A second call while the first card is still up (e.g. undo, then win again) replaces the card and
    // doesn't count as another game in a row.
    const prev = document.querySelector('.celebrate.td-over');
    if (prev) prev.remove();
    else {
      if (g.id === streakId) streakN++; else { streakId = g.id; streakN = 1; }
      boardRun = g.kind === 'board' ? boardRun + 1 : 0;
    }
    TD.beep('win');
    const own = TD.shuffle(g.debrief || []);
    // The game's own questions first; general ones only fill gaps. opts.questions overrides both.
    const generic = TD.shuffle(TD.DEBRIEF.filter((x) => !/winner/i.test(x) || !g.coop));
    const qs = (opts.questions || own.concat(generic)).slice(0, 2);
    const others = TD.games.filter((x) => x.kind === 'table' && x.id !== g.id);
    const sugg = others.length ? TD.pick(others) : null;
    const ov = TD.h('div', { class: 'celebrate td-over', style: '--pc:' + (opts.color || '#f2b632') },
      TD.h('div', { class: 'celebrate-in' },
        TD.h('div', { class: 'celebrate-emoji' }, '🎉'),
        TD.h('h2', null, opts.title || 'Game over'), opts.sub ? TD.h('p', null, opts.sub) : null,
        TD.h('div', { class: 'talk-card' },
          TD.h('h3', null, '💬 Talk about it'),
          TD.h('p', { class: 'small' }, g.coop ? 'Everyone answers.' : 'Everyone answers, winner and loser.'),
          TD.h('ol', null, qs.map((x) => TD.h('li', null, x)))),
        streakN >= 3 || boardRun >= 4 ? TD.h('div', { class: 'talk-card switch' },
          TD.h('b', null, streakN >= 3 ? 'That was ' + streakN + ' games of ' + (g.title || 'this') + ' in a row. '
            : 'That was ' + boardRun + ' board games in a row. '),
          'Time to switch: ',
          sugg ? TD.h('a', { href: '#/g/' + sugg.id, onclick: () => ov.remove() }, sugg.icon + ' ' + sugg.title) : 'a Play-together game',
          ', or put the iPad away and look out of the window for a while.') : null,
        // A link, not a button, placed before Done in the page but shown under it: Done stays the first and the
        // last button of the card, which scripts and tests rely on.
        TD.h('a', { class: 'peek-link', href: '#', role: 'button', onclick: (e) => { e.preventDefault(); ov.classList.add('peek'); } }, '👀 Look at the board first'),
        TD.h('button', { class: 'btn big', onclick: () => ov.remove() }, 'Done')),
      // "See the board" folds the card into this bar, so the table can talk while looking at the final position.
      TD.h('div', { class: 'peek-bar' },
        TD.h('span', null, opts.title || 'Game over'),
        TD.h('button', { class: 'btn', onclick: () => ov.classList.remove('peek') }, '💬 Talk about it'),
        TD.h('button', { class: 'btn', onclick: () => ov.remove(), 'aria-label': 'Close' }, '✕')));
    document.body.appendChild(ov);
    const done = ov.querySelector('.celebrate-in .btn.big');
    if (done && document.activeElement && document.activeElement !== document.body) done.focus({ preventScroll: true });
  };

  // ---------- guided first turn ----------
  // TD.guide(steps, opts) → Promise<boolean> (true if finished, false if skipped).
  // steps: [{ target: selector | Element | () => Element, text: 'Tap the glowing square.',
  //           next: false (default: wait for a tap on the target) | true (show a Next button instead),
  //           wait: ms to pause after the tap before the next step (default 450, lets the game repaint) }]
  // Everything except the target is dimmed and blocked; the target glows and stays tappable, so the game's own
  // click handler runs. A Skip button is always visible. Targets are looked up again for every step, so games may
  // repaint freely. opts: { id } marks the guide as seen (TD.guideSeen(id)).
  TD.guideSeen = (id) => !!TD.store.get('guide:' + id, false);
  TD.guide = function (steps, opts) {
    opts = opts || {};
    const { h } = TD;
    return new Promise((resolve) => {
      let i = -1, done = false, raf = 0, curEl = null;
      const layer = h('div', { class: 'td-guide' });
      const blocks = [0, 1, 2, 3].map(() => h('div', { class: 'td-guide-dim' }));
      const ring = h('div', { class: 'td-guide-ring' });
      const bubble = h('div', { class: 'td-guide-bubble', role: 'status' });
      const skip = h('button', { class: 'btn ghost td-guide-skip' }, 'Skip');
      blocks.forEach((b) => layer.appendChild(b));
      layer.appendChild(ring); layer.appendChild(bubble); layer.appendChild(skip);
      document.body.appendChild(layer);
      const find = (t) => (typeof t === 'function' ? t() : typeof t === 'string' ? document.querySelector(t) : t);
      const finish = (ok) => {
        if (done) return; done = true;
        cancelAnimationFrame(raf); document.removeEventListener('click', onClick, true);
        layer.remove(); if (opts.id) TD.store.set('guide:' + opts.id, true); resolve(ok);
      };
      skip.onclick = (e) => { e.stopPropagation(); finish(false); };
      const place = () => {
        if (done) return;
        const st = steps[i];
        if (st && st.target) {
          const el = find(st.target);
          if (el !== curEl) curEl = el;
        }
        const r = curEl && curEl.isConnected ? curEl.getBoundingClientRect() : null;
        const W = innerWidth, H = innerHeight, pad = 6;
        if (r) {
          const x0 = Math.max(0, r.left - pad), y0 = Math.max(0, r.top - pad), x1 = Math.min(W, r.right + pad), y1 = Math.min(H, r.bottom + pad);
          const set = (b, l, t, w, hh) => { b.style.left = l + 'px'; b.style.top = t + 'px'; b.style.width = Math.max(0, w) + 'px'; b.style.height = Math.max(0, hh) + 'px'; };
          set(blocks[0], 0, 0, W, y0); set(blocks[1], 0, y1, W, H - y1); set(blocks[2], 0, y0, x0, y1 - y0); set(blocks[3], x1, y0, W - x1, y1 - y0);
          ring.style.display = ''; Object.assign(ring.style, { left: x0 + 'px', top: y0 + 'px', width: (x1 - x0) + 'px', height: (y1 - y0) + 'px' });
          const below = y1 + 140 < H;
          bubble.style.top = (below ? y1 + 12 : Math.max(8, y0 - 12 - bubble.offsetHeight)) + 'px';
        } else {
          blocks.forEach((b, k) => { b.style.left = '0px'; b.style.top = k ? '0px' : '0px'; b.style.width = k ? '0px' : W + 'px'; b.style.height = k ? '0px' : H + 'px'; });
          ring.style.display = 'none';
          bubble.style.top = Math.round(H * 0.35) + 'px';
        }
        raf = requestAnimationFrame(place);
      };
      const show = () => {
        i++;
        if (i >= steps.length) return finish(true);
        const st = steps[i];
        curEl = st.target ? find(st.target) : null;
        if (curEl && curEl.scrollIntoView) curEl.scrollIntoView({ block: 'nearest', behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
        TD.clear(bubble);
        bubble.appendChild(h('p', null, st.text));
        if (st.next || !st.target) bubble.appendChild(h('button', { class: 'btn primary', onclick: (e) => { e.stopPropagation(); show(); } }, i === steps.length - 1 ? 'Got it' : 'Next'));
        bubble.appendChild(h('div', { class: 'td-guide-count' }, (i + 1) + ' of ' + steps.length));
      };
      // Taps on the target pass through to the game; we only watch them to move on.
      function onClick(e) {
        const st = steps[i];
        if (!st || st.next || !st.target || !curEl) return;
        if (curEl.contains(e.target)) setTimeout(show, st.wait == null ? 450 : st.wait);
      }
      document.addEventListener('click', onClick, true);
      show(); place();
    });
  };
  // A small "Show me how?" card for a game's first play. Calls run() if they say yes.
  TD.offerGuide = function (id, run, label) {
    if (TD.guideSeen(id)) return;
    const { h } = TD;
    const card = h('div', { class: 'td-guide-offer card' },
      h('p', null, label || 'First time? Want a quick guided turn?'),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => { card.remove(); run(); } }, 'Show me how'),
        h('button', { class: 'btn ghost', onclick: () => { card.remove(); TD.store.set('guide:' + id, true); } }, 'Skip')));
    document.body.appendChild(card);
    return card;
  };

  // Escape text for innerHTML use.
  TD.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
})();
