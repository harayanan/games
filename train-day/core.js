// core.js — shared helpers for Train Day. Every game file calls TD.register({...}).
// No dependencies, no network. Loaded before games/*.js and app.js.
//
// Shared helpers added in round 6 (games adopt them one at a time; games that don't use them work as before):
//   TD.faceToFace()                 true when the game is face to face (declared, or a 180°-turned panel is found).
//   TD.faceToFace({ far: player })  declare it (and the far seat); TD.faceToFace(false) declare not; null: detect.
//   TD.farSeat()                    the declared far player (or name), else null.
//   TD.setGoal(text, { icon })      this mode's one-line goal for the start-of-game goal card (else the rules' goal);
//                                   icon: an emoji or SVG string for the card's picture. TD.goalIcon(game) reads it.
//                                   TD.register({ goal: 'text' | (game) => 'text' }) does the same per game.
//   TD.confirmTap(btn, sure, act, ms | { ms, when })  two taps for an action that ends a round: the first tap shows
//                                   `sure` (style .btn.armed). Without act, it gates the button's own click handler.
//                                   when(): ask only when it returns true (e.g. only once a move has been made).
//   TD.takeBack(btn, undo, { mover, note, ask })   the one Take back pattern: two taps for the mover ("Tap again to
//                                   take back"), then a one-line note for the other ("↶ Shakti took back a move.").
//                                   ask: 'Appa' asks the other player first instead. TD.takeBackLabel() -> icon + words.
//   TD.resumeCard(root, { summary, onContinue, onNew, continueLabel, newLabel })   "Finish your last game?" card.
//   TD.helpToggle(label, names, value, onChange, { icon })   one aid toggle: "💡 Show moves for: everyone" and so on.
//                                   Cycles everyone → each name → nobody. Labels: "Show moves", "Hints", "Count first".
//   TD.nameSeg(label, names, value, onChange, { none })  /  TD.headStart(names, value, onChange)
//                                   "Head start for: Nobody / Shakti / Appa". The empty choice is always "Nobody".
//   TD.seatingSeg(value, onChange, { extra, pass, count })   "How are you sitting?": Face to face first, then Side by
//                                   side (or "Pass the iPad" with pass: true), then any extra [key, label] pairs.
//   TD.playerSetup opts: goal (true | text: a goal line under the title), guide (true | fn: a "First time? 🧭 Show me
//                                   how" row; true starts with onStart(players, { guide: true })), saved (summary of a
//                                   saved game: Start becomes "Start a new game" with a second-tap confirm), seating
//                                   ({ key, extra, pass }: the sitting choice, passed as onStart(players, { face, seat })),
//                                   defaultCount, onCount(count, names) on every redraw and keystroke, face (same
//                                   as seating, plus note and minWidth: below it Face to face is greyed).
//   TD.gameOver opts: again (a function: Play again on the card and its peek bar; left out, it taps the page's own
//                                   "Play again" button if there is one; false: none), coop (co-op wording), emoji,
//                                   lost (a co-op "next time"), settings (filters debrief items { q, when(settings) }),
//                                   peekLabel, face (false: no turned strip for the far player).
//   TD.guide steps: far: true (or facing: 'far', or rot: 180) turns the bubble to the far player; target may return an
//                                   array; also: extra elements to light; avoid: elements the bubble must not cover;
//                                   dim: false. Guide opts: scope (an element: dim and place only inside it, e.g. one
//                                   half), rot, acted() (a value that changes when the game acted; a tap that changes
//                                   nothing does not move the guide on), avoid.
//   TD.offerGuide(id, run, label, { anchor, replay })  stores run for "🧭 Show me how" in How to play (replay: false
//                                   opts out); TD.setGuide(run | null) changes it. TD.GUIDE_LABEL is the one label.
//   TD.timer opts: doneText ("⏰ Time's up" by default), mirror (a turned copy of digits and bar for the far side,
//                                   iPad portrait), controls ('all' | 'pause' | 'none'), autostart, total, endsAt
//                                   (wall clock, to resume), wall: true (never pauses under overlays), onStart, onPause,
//                                   onResume, onDone, bell (default: the timer's own 🔔 switch, TD.timerBell(); rings
//                                   even with sound off). el.left() / el.remaining(), el.running(), start/stop/reset,
//                                   cleanup. Timers pause under How to play, the Thinking cap, a guide and when hidden.
//   TD.passTo(player, message, { button })  the cover's button takes taps 600 ms after it appears (a double tap can't
//                                   reveal a secret; a script's el.click() still works at once); "‹ Games" exits.
//   TD.coach(game)                  the Thinking cap card, docked under the header (co-op questions for co-op games).
//   TD.ask(items, settings)         debrief or coach items as strings or { q, when(settings) } -> the strings that apply.
//   TD.keyboard({ onKey, back, action, states, pick, disabled })   the shared on-screen keyboard (.td-kb); .update().
//   TD.farRow(player, buttons) / TD.seats(save, players) / TD.endRow(row, { again, change, hide })   face-to-face rows,
//                                   the far seat kept by name across Play again, and the end-of-game button row.
//   TD.guiding(on)                  a game's own guided round is running (the goal card waits).
//   TD.store.set(key, value)        returns true when saved, false when storage is full or blocked.
//   TD.reveal(title, line, button, { emoji })  a "gather round" cover (not a pass): sun colour, no secret wording.
//   TD.facing(textOrEl)             a read-only copy turned 180° (a label the far side can read); follows an element.
//   TD.turnable(card, key)          adds a "↻ Turn" button that turns the card 180°; remembered per key.
//   TD.made.register(id, () => [{ title, by, date, thumb, key }])   "Made on the train" shelf on the home page;
//                                   a game can instead carry g.made() returning [{ key, title, by, date?, svg?, img? }].
//                                   TD.made.take(id) -> the key of the item tapped on home (open it on mount); the same
//                                   key is also in TD.store id + ':showMade'.
//   TD.madeBy(players, value, onChange)   "Made by" chips in the players' colours.
//   TD.plural(n, 'move') -> '1 move' / '2 moves';  TD.list(['a', 'b', 'c']) (also TD.names.join) -> 'a, b and c'.
//   TD.scorebar(players, { unit })  a unit after each number ('pts', or (i) => text).
//   TD.freeSpot(w, h, opts) / TD.boardRect(root)   where a card can sit without covering the board or controls.
//   TD.onWhite(color)               a darker shade of color that white text reads on at 4.5:1 (AA).
// Marks a game can put on its own elements: data-turn-card (turned only for reading: not "face to face"),
// data-own-goal (the game shows its goal itself: no goal card), data-menu (a menu screen: the goal card waits),
// data-guided (the game runs its own guided round), data-quick (its own "Try a quick one" button: the offer card glows it).
(function () {
  'use strict';

  const TD = (window.TD = { games: [] });

  // ---------- registry ----------
  // game = { id, title, icon, kind: 'board'|'table', players: '2–3', time: '20 min',
  //          needs: 'pencil and paper' (optional), blurb, rules: '<p>html</p>',
  //          mount(root, api) -> optional cleanup function,
  //          optional: goal ('text' | (game) => 'text', the goal card's line), shortTitle (the phone header),
  //          made() (things made, for the home shelf), coach / debrief items as strings or { q, when(settings) } }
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
    // Returns true when saved, false when the storage is full or blocked (callers that store photos can react).
    set(key, val) {
      try { localStorage.setItem('td:' + key, JSON.stringify(val)); return true; } catch (e) { console.warn('TD.store: could not save ' + key, e && e.name); return false; }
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

  // ---------- words ----------
  // TD.plural(1, 'move') -> '1 move'; TD.plural(3, 'move') -> '3 moves'; TD.plural(2, 'box', 'boxes').
  TD.plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));
  // TD.list(['Shakti', 'Appa', 'Amma']) -> 'Shakti, Appa and Amma' (player objects work too).
  TD.list = (arr, and) => {
    const a = (arr || []).map((x) => (x && typeof x === 'object' ? x.name : String(x)));
    return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' ' + (and || 'and') + ' ' + a[a.length - 1];
  };
  TD.names.join = TD.list;
  // The one label for a guided first turn, everywhere (offer card, setup row, How to play).
  TD.GUIDE_LABEL = '🧭 Show me how';

  // ---------- colour ----------
  const hexRgb = (c) => {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c || '').trim());
    if (!m) return null;
    let x = m[1]; if (x.length === 3) x = x.split('').map((ch) => ch + ch).join('');
    return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
  };
  const lum = (rgb) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]); };
  // A shade of color (80% of it, darker if needed) that white text reads on at `ratio` (default 4.5:1, AA).
  // The three player colours keep their 80% shade; the sun gold becomes a deep amber.
  TD.onWhite = (color, ratio) => {
    const rgb = hexRgb(color);
    if (!rgb) return null;
    for (let k = 0.8; k >= 0.15; k -= 0.05) {
      const m = rgb.map((v) => Math.round(v * k));
      if (1.05 / (lum(m) + 0.05) >= (ratio || 4.5)) return '#' + m.map((v) => v.toString(16).padStart(2, '0')).join('');
    }
    return '#1f2a30';
  };
  const bgVars = (color) => { const d = TD.onWhite(color); return '--pc:' + color + (d ? ';--pcbg:' + d : ''); };

  // ---------- face to face ----------
  // A game can declare it: TD.faceToFace({ far: player }) or TD.faceToFace(true); TD.faceToFace(false) says it is not;
  // TD.faceToFace(null) goes back to detecting. Without a declaration, a game is face to face when its page holds a
  // visible panel turned 180° (CSS transform or rotate). Mark a card that is turned only for reading (Talk's card,
  // TD.turnable, TD.facing) with data-turn-card so it doesn't count. app.js clears the declaration on page change.
  let faceDecl = null;
  const turned180 = (el) => {
    if (!el.offsetWidth) return false;
    const cs = getComputedStyle(el);
    const r = cs.rotate;
    if (r && r !== 'none' && Math.abs(Math.abs(parseFloat(r)) - 180) < 1) return true;
    const t = cs.transform;
    if (!t || t === 'none') return false;
    const m = /matrix\(([^,]+),\s*([^,]+),\s*([^,]+),\s*([^,]+)/.exec(t);
    return !!m && +m[1] < -0.99 && +m[4] < -0.99;
  };
  TD.faceToFace = function (decl) {
    if (arguments.length) { faceDecl = decl === undefined ? null : decl; return TD.faceToFace(); }
    if (faceDecl !== null) return faceDecl !== false;
    const root = document.querySelector('main#app > .game');
    if (!root) return false;
    // Elements marked data-turn-card (a card turned for the other side, a turned copy of a label) don't count.
    for (const el of root.querySelectorAll('*')) if (!(el instanceof SVGElement) && turned180(el) && !el.closest('[data-turn-card]')) return true;
    return false;
  };
  TD.farSeat = () => (faceDecl && typeof faceDecl === 'object' ? faceDecl.far || null : null);

  // ---------- where a card can sit ----------
  // TD.boardRect(root): the screen rect of the biggest board (svg, canvas, table, *board*, *grid*) in root, or null.
  TD.boardRect = function (root) {
    root = root || document.querySelector('main#app > .game') || document.body;
    let best = null, area = 0;
    root.querySelectorAll('svg, canvas, table, [class*="board"], [class*="grid"]').forEach((el) => {
      if (el.closest('.td-hint, .td-guide-offer, .td-guide') || (el.tagName.toLowerCase() === 'svg' && el.parentElement && el.parentElement.closest('svg'))) return;
      const r = el.getBoundingClientRect();
      if (r.width < 120 || r.height < 120 || r.height > innerHeight * 0.92) return;
      const vis = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) * Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
      if (vis > area) { area = vis; best = r; }
    });
    return best;
  };
  const OBST = 'button, input, select, textarea, a.btn, .turn, .scorebar, .timer, [class*="status"], [role="button"], .seg, .chip, [data-avoid], .fg-statusrow, .pf-strip, .pf-side, .gh-clue';
  const TEXT = 'p, h2, h3, li, label';
  const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  // Things on the page a card should not cover, with a weight each: turn banners and turned panels (60), the board
  // (20), controls and status lines (4), text (1). Elements inside skip (the card itself) are left out.
  TD.obstacles = function (root, skip) {
    root = root || document.querySelector('main#app') || document.body;
    const out = [], W = innerWidth, H = innerHeight;
    const b = TD.boardRect(root.matches && root.matches('main#app') ? root.querySelector('.game') || root : root);
    if (b) out.push({ r: b, w: 20 });
    const add = (sel, w) => root.querySelectorAll(sel).forEach((el) => {
      if (skip && skip.some((s) => s && s.contains(el))) return;
      if (el.closest('.td-hint-wrap, .td-guide-offer, .td-guide, .td-coach')) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) return;
      if (r.width * r.height > W * H * 0.4) return; // a page-sized wrapper is not an obstacle
      out.push({ r, w });
    });
    add(OBST, 4); add(TEXT, 1);
    // Turn banners and panels turned for the far player: a card never sits on them (weight 60, above the board).
    add('.turn', 56);
    const game = root.matches && root.matches('main#app') ? root.querySelector('.game') : root;
    if (game) for (const el of game.querySelectorAll('*')) {
      if (el instanceof SVGElement || !turned180(el) || el.closest('[data-turn-card]')) continue;
      if (skip && skip.some((s) => s && s.contains(el))) continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.height && r.width * r.height < W * H * 0.4) out.push({ r, w: 60 });
    }
    return out;
  };
  // TD.freeSpot(w, h, opts) -> { x, y, cost }: the best top-left corner for a fixed card of size w × h.
  // opts: region { top, bottom, left, right } (default: under the header to the bottom of the screen), prefer
  // ('bottom' | 'top' | 'center': which end of the region wins a tie), obstacles (default TD.obstacles()), skip.
  TD.freeSpot = function (w, h, opts) {
    const o = opts || {};
    const W = innerWidth, H = innerHeight, gap = 10;
    const head = document.querySelector('.topbar');
    const R = Object.assign({ top: (head ? head.getBoundingClientRect().bottom : 0) + gap, bottom: H - gap, left: gap, right: W - gap }, o.region || {});
    const obs = o.obstacles || TD.obstacles(null, o.skip);
    const xs = [Math.max(R.left, (R.left + R.right - w) / 2)];
    if (R.right - R.left - w > 80) xs.push(R.left, R.right - w);
    let best = null;
    const ymax = Math.max(R.top, R.bottom - h);
    for (const x of xs) {
      for (let y = R.top; y <= ymax + 0.5; y += 8) {
        const yy = Math.min(y, ymax);
        const c = { left: x, top: yy, right: x + w, bottom: yy + h };
        let cost = 0;
        for (const ob of obs) cost += ob.w * overlap(c, ob.r);
        // Tie-break: the preferred end of the region, then the middle column.
        const pref = o.prefer === 'top' ? yy - R.top : o.prefer === 'center' ? Math.abs(yy + h / 2 - (R.top + R.bottom) / 2) : ymax - yy;
        const score = cost + pref * 4 + (x === xs[0] ? 0 : 400);
        if (!best || score < best.score) best = { x, y: yy, cost, score };
      }
    }
    return best || { x: R.left, y: R.top, cost: 0, score: 0 };
  };

  // Shows a "who's playing" picker, then calls onStart(players, info).
  // players = [{ name, color, index }]; info = { face, seat, guide } (see the options at the top of this file).
  // opts: { min: 2, max: 3, title, extra: Node (optional extra settings), startLabel, id,
  //         goal, guide, saved, seating (or face: { key, note, minWidth, default }), defaultCount, onCount }
  // Empty choices in setup rows are called "Nobody" (head start, hints for), never "Off" or "None".
  TD.playerSetup = function (root, opts, onStart) {
    const { h } = TD;
    opts = opts || {};
    const min = opts.min || 2, max = opts.max || 3;
    const idKey = opts.id || 'x';
    let count = TD.store.get('count:' + idKey, opts.defaultCount != null ? opts.defaultCount : Math.min(max, Math.max(min, 3)));
    count = Math.min(max, Math.max(min, count));
    const names = TD.names();
    // opts.face { key, note, minWidth, default } is the same as opts.seating (the name some games use).
    const seating = opts.seating || (opts.face && typeof opts.face === 'object' ? opts.face : null);
    const narrow = !!(seating && seating.minWidth && innerWidth < seating.minWidth);
    const seatKey = seating ? 'seat:' + (seating.key || idKey) : null;
    let seat = seatKey ? TD.store.get(seatKey, seating.default || (narrow ? 'side' : 'face')) : null;
    let armed = 0;
    const wrap = h('div', { class: 'setup card' });
    const go = (guide) => {
      const ps = [];
      for (let i = 0; i < count; i++) {
        const nm = (names[i] || '').trim() || DEFAULT_NAMES[i];
        names[i] = nm;
        ps.push({ name: nm, color: TD.COLORS[i], index: i });
      }
      const all = TD.names(); for (let i = 0; i < count; i++) all[i] = names[i];
      TD.saveNames(all);
      TD.store.set('count:' + idKey, count);
      if (seatKey) TD.store.set(seatKey, seat);
      onStart(ps, { face: seat === 'face' && count === 2, seat, guide: !!guide });
    };
    const draw = () => {
      TD.clear(wrap);
      clearTimeout(armed); armed = 0;
      wrap.appendChild(h('h2', null, opts.title || "Who's playing?"));
      if (opts.goal) {
        const g = TD.current || {};
        const text = typeof opts.goal === 'string' ? opts.goal : TD.goalText(g);
        if (text) wrap.appendChild(h('p', { class: 'setup-goal' }, h('b', null, 'Goal: '), text,
          g.needs ? h('span', { class: 'setup-needs' }, ' ✏️ You need: ' + g.needs + '.') : null));
      }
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
      for (let i = 0; i < count; i++) {
        const inp = h('input', { class: 'name-input', value: names[i], maxLength: 10, 'aria-label': 'Player ' + (i + 1) + ' name' });
        inp.addEventListener('input', () => { names[i] = inp.value; tellCount(); });
        wrap.appendChild(h('label', { class: 'name-row' },
          h('span', { class: 'dot', style: 'background:' + TD.COLORS[i] }), inp));
      }
      if (seatKey) {
        wrap.appendChild(TD.seatingSeg(seat, (v) => {
          seat = v;
          if (v === 'face' && count !== 2 && min <= 2) count = 2;
          TD.store.set(seatKey, seat); draw();
        }, { extra: seating.extra, pass: seating.pass, count, note: seating.note, narrow }));
      }
      if (opts.guide) {
        wrap.appendChild(h('div', { class: 'setup-guide row' }, h('span', { class: 'muted' }, 'First time?'),
          h('button', { class: 'btn ghost', type: 'button', onclick: () => (typeof opts.guide === 'function' ? opts.guide(() => go(true)) : go(true)) }, TD.GUIDE_LABEL)));
      }
      if (opts.extra) wrap.appendChild(opts.extra);
      const label = opts.saved ? 'Start a new game' : (opts.startLabel || 'Start');
      const start = h('button', { class: 'btn primary big' }, label);
      start.onclick = () => {
        // With a saved game, the first tap asks: a new game ends the saved one.
        if (opts.saved && !armed) {
          start.textContent = 'Tap again: the saved game ends';
          start.classList.add('td-armed');
          armed = setTimeout(() => { armed = 0; if (start.isConnected) { start.textContent = label; start.classList.remove('td-armed'); } }, 3000);
          return;
        }
        clearTimeout(armed); armed = 0;
        go(false);
      };
      wrap.appendChild(start);
      tellCount();
    };
    // opts.onCount(count, names): the count and the live names, on every redraw and every keystroke, so options that
    // name people ("Head start for") can follow.
    function tellCount() { if (opts.onCount) { try { opts.onCount(count, names.slice(0, count).map((n, i) => (n || '').trim() || DEFAULT_NAMES[i])); } catch (e) { console.warn(e); } } }
    draw();
    root.appendChild(wrap);
    return wrap;
  };

  // "How are you sitting?" with the same words and order in every game: Face to face first. Face to face needs two
  // players: with count > 2 it shows greyed and a tap still picks it (playerSetup then switches to 2 players).
  TD.seatingSeg = function (value, onChange, opts) {
    const { h } = TD;
    const o = opts || {};
    const choices = [['face', 'Face to face'], ['side', o.pass ? 'Pass the iPad' : 'Side by side']].concat(o.extra || []);
    const box = h('div', { class: 'td-seating' }, h('div', { class: 'td-row-label' }, 'How are you sitting?'));
    const seg = h('div', { class: 'seg' });
    choices.forEach(([k, label]) => seg.appendChild(h('button', {
      type: 'button', class: 'seg-btn' + (value === k ? ' on' : '') + (k === 'face' && (o.count > 2 || o.narrow) ? ' td-dim' : ''),
      onclick: () => onChange(k),
    }, label)));
    box.appendChild(seg);
    if (o.count > 2) box.appendChild(h('div', { class: 'muted small' }, 'Face to face is for 2 players.'));
    else if (o.narrow) box.appendChild(h('div', { class: 'muted small' }, 'Face to face works best on the iPad.'));
    if (o.note) box.appendChild(h('div', { class: 'muted small' }, o.note));
    return box;
  };
  // A choice of one player or nobody: TD.nameSeg('Head start for', names, value, onChange) -> element.
  // value: a name, or null for nobody. opts.none: the word for nobody (default "Nobody").
  TD.nameSeg = function (label, names, value, onChange, opts) {
    const { h } = TD;
    const o = opts || {};
    const seg = h('div', { class: 'seg' });
    const box = h('div', { class: 'td-nameseg' }, label ? h('div', { class: 'td-row-label' }, label) : null, seg);
    const paint = (v) => {
      TD.clear(seg);
      [[null, o.none || 'Nobody']].concat(names.map((n) => [typeof n === 'object' ? n.name : n, typeof n === 'object' ? n.name : n])).forEach(([k, txt]) =>
        seg.appendChild(h('button', { type: 'button', class: 'seg-btn' + (v === k ? ' on' : ''), onclick: () => { value = k; paint(k); onChange(k); } }, txt)));
    };
    // An old save may hold a seat number: read it as that seat's name.
    const asName = (v) => (typeof v === 'number' ? ((n) => (n && typeof n === 'object' ? n.name : n))(names[v]) || null : v);
    value = asName(value);
    paint(value == null ? null : value);
    box.set = (v) => { value = asName(v); paint(value); };
    // Follow live names (from playerSetup's onCount): a chosen name that is gone becomes nobody.
    box.setNames = (list) => {
      const old = names.map((n) => (typeof n === 'object' ? n.name : n));
      names = list.slice();
      const now = names.map((n) => (typeof n === 'object' ? n.name : n));
      if (value != null && !now.includes(value)) { const k = old.indexOf(value); value = k >= 0 && k < now.length ? now[k] : null; onChange(value); }
      paint(value);
    };
    return box;
  };
  // "Head start for": the named player gets the help (extra stones, goes first). Never tied to a seat.
  TD.headStart = (names, value, onChange, opts) => TD.nameSeg('Head start for', names, value, onChange, opts);

  // One aid toggle for every game: TD.helpToggle('Show moves', names, value, onChange) -> <button>.
  // value: 'all' (everyone), a name, or 'none' (nobody); old true/false values read as all/none. Each tap goes
  // everyone → each name in turn → nobody → everyone. The label reads "💡 Show moves for: Shakti".
  TD.helpToggle = function (label, names, value, onChange, opts) {
    const o = opts || {};
    const list = (names || []).map((n) => (typeof n === 'object' ? n.name : n));
    const norm = (v) => (v === true || v == null ? 'all' : v === false ? 'none' : v);
    let v = norm(value);
    const btn = TD.h('button', { type: 'button', class: 'btn ghost td-help' });
    const paint = () => {
      const who = v === 'all' ? 'everyone' : v === 'none' ? 'nobody' : v;
      btn.textContent = (o.icon || '💡') + ' ' + label + ' for: ' + who;
      btn.setAttribute('aria-pressed', String(v !== 'none'));
      btn.classList.toggle('off', v === 'none');
    };
    btn.onclick = () => {
      const order = ['all'].concat(list, ['none']);
      v = order[(order.indexOf(v) + 1) % order.length] || 'all';
      paint(); onChange(v);
    };
    btn.set = (x) => { v = norm(x); paint(); };
    btn.value = () => v;
    btn.on = (name) => v === 'all' || v === name; // is the aid on for this player?
    paint();
    return btn;
  };

  // A coloured "It's X's turn" banner. Returns element; call .set(player, text?) to update.
  // With no player the banner is the rail blue (a neutral message), not grey, which reads as "disabled".
  TD.turnBanner = function () {
    const el = TD.h('div', { class: 'turn' });
    el.set = (p, text) => {
      el.style.setProperty('--pc', p ? p.color : '#1f4e5f');
      el.textContent = text || (p && p.name ? p.name + "'s turn" : '');
    };
    return el;
  };

  // Score strip: TD.scorebar(players, { unit }) -> el; el.update(scores[], activeIndex)
  // unit: a word after each number ('pts'), or (i) => text for player i.
  TD.scorebar = function (players, opts) {
    const o = opts || {};
    const el = TD.h('div', { class: 'scorebar' });
    const unitOf = (i) => (typeof o.unit === 'function' ? o.unit(i) : o.unit);
    const cells = players.map((p, i) => {
      const n = TD.h('b', null, '0');
      const u = o.unit ? TD.h('small', { class: 'unit' }, unitOf(i) || '') : null;
      const c = TD.h('div', { class: 'pscore', style: '--pc:' + p.color }, TD.h('span', null, p.name), TD.h('span', { class: 'pscore-n' }, n, u));
      el.appendChild(c);
      return { c, n, u };
    });
    el.update = (scores, active) => {
      cells.forEach((x, i) => {
        x.n.textContent = scores[i];
        if (x.u && typeof o.unit === 'function') { const t = o.unit(i, scores[i]); x.u.textContent = t == null ? '' : t; }
        x.c.classList.toggle('active', i === active);
      });
    };
    return el;
  };

  // ---------- sound ----------
  // td-fx.js maps these names to its soft sounds at one volume (TD.sound.applyToBeep, called by app.js).
  let actx = null;
  TD.beep = function (kind) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state !== 'running') actx.resume();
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
        g.gain.setValueAtTime(0.05, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + d + 0.02);
        t += d;
      }
    } catch (e) { /* no audio */ }
  };
  TD.muted = () => TD.store.get('muted', true); // sound starts off: a quiet carriage
  const rawBeep = TD.beep;
  TD.beep = (k) => { if (!TD.muted()) rawBeep(k); };

  // ---------- timer ----------
  // TD.timer({ seconds: 300, label: 'Design time', onDone }) -> element with .start() .stop() .reset(s) .running()
  //   .remaining(). More opts: small, onStart, onPause, onResume, doneText ("Pens down"; default "Time's up"),
  //   mirror (a turned copy of the digits and bar for the far side, iPad portrait), controls ('all': Start and Reset,
  //   'pause': Start/Pause only, 'none': no buttons), autostart, bell (true/false; default: this device's Bell switch,
  //   on), total (the full time, when a timer is rebuilt with seconds: what was left), wall (true: never paused by
  //   overlays or by the app being hidden, for counts out of the window), endsAt (ms timestamp: a wall-clock timer that
  //   counts down to that moment, e.g. a saved end time; implies wall). el.left() / el.remaining(): seconds left.
  //   onPause / onResume fire whenever the clock stops or restarts for any reason other than reaching 0.
  // The end is seen and heard: the last 10 s turn the card coral, 0 gives a colour wash and a big "⏰ Time's up" line,
  // and the 🔔 Bell (its own switch, on by default, separate from game sounds) rings. Running clocks pause while How to
  // play, the Thinking cap or a guided turn is open (and go on when it closes), and while the app is hidden (they wait
  // for Resume). The turned mirror copy carries data-turn-card, so it does not make the page count as face to face.
  const liveTimers = new Set();
  TD.timerBell = (on) => { if (on !== undefined) TD.store.set('timerBell', !!on); return TD.store.get('timerBell', true); };
  TD.timer = function (opts) {
    const { h } = TD;
    opts = opts || {};
    const wall = !!(opts.wall || opts.endsAt);
    let total = opts.total || opts.seconds, left = opts.seconds != null ? opts.seconds : total, iv = null, pausedBy = null, msgT = 0;
    let endsAt = opts.endsAt || 0;
    if (endsAt) { left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)); if (!total) total = Math.max(left, 1); }
    if (!total) total = Math.max(1, left || 60);
    const controls = opts.controls || 'all';
    const digits = h('div', { class: 'timer-digits' });
    const bar = h('div', { class: 'timer-bar' }, h('i'));
    const startBtn = h('button', { class: 'btn primary' }, 'Start');
    const resetBtn = h('button', { class: 'btn ghost' }, 'Reset');
    const bellBtn = h('button', { class: 'timer-bell', type: 'button' });
    const msg = h('div', { class: 'timer-msg', 'aria-live': 'polite' });
    const mirrorDigits = h('div', { class: 'timer-mirror-d' }), mirrorBar = h('div', { class: 'timer-bar' }, h('i'));
    const mirror = opts.mirror ? h('div', { class: 'timer-mirror', 'aria-hidden': 'true', 'data-turn-card': '' }, mirrorDigits, mirrorBar) : null;
    const el = h('div', { class: 'timer' + (opts.small ? ' small' : '') + (mirror ? ' mirrored' : '') },
      mirror,
      opts.label ? h('div', { class: 'timer-label' }, opts.label) : null,
      digits, bar, msg,
      controls === 'none' ? null : h('div', { class: 'row center' }, startBtn, controls === 'all' ? resetBtn : null, bellBtn));
    const bellIsOn = () => (opts.bell != null ? !!opts.bell : TD.timerBell());
    const paintBell = () => {
      bellBtn.textContent = bellIsOn() ? '🔔 Bell' : '🔕 No bell';
      bellBtn.setAttribute('aria-pressed', String(bellIsOn()));
      bellBtn.title = bellIsOn() ? 'A bell rings when the time is up' : 'No bell at the end';
    };
    bellBtn.onclick = () => { if (opts.bell != null) opts.bell = !opts.bell; else TD.timerBell(!TD.timerBell()); paintBell(); if (bellIsOn() && TD.sound && TD.sound.unlock) TD.sound.unlock(); };
    const fmt = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    const say = (text, big, ms) => {
      clearTimeout(msgT);
      msg.textContent = text || '';
      msg.classList.toggle('big', !!big);
      if (ms) msgT = setTimeout(() => { msg.classList.remove('big'); }, ms);
    };
    const paint = () => {
      digits.textContent = fmt(left);
      bar.firstChild.style.width = Math.min(100, 100 * left / total) + '%';
      if (mirror) { mirrorDigits.textContent = fmt(left); mirrorBar.firstChild.style.width = bar.firstChild.style.width; }
      el.classList.toggle('low', left <= 10 && left > 0);
      el.classList.toggle('over', left === 0);
      el.classList.toggle('running', !!iv);
      startBtn.textContent = iv ? 'Pause' : (left === total ? 'Start' : left === 0 ? 'Again' : 'Resume');
    };
    const ring = () => {
      if (!bellIsOn()) return;
      if (TD.sound && TD.sound.names && TD.sound.names.includes('bell')) TD.sound('bell', { force: true });
      else rawBeep('done');
    };
    const halt = () => { if (iv) { clearInterval(iv); iv = null; } liveTimers.delete(el); };
    const finish = () => {
      left = 0; halt();
      ring();
      el.classList.remove('washed'); void el.offsetWidth; el.classList.add('washed');
      say('⏰ ' + (opts.doneText || "Time's up"), true, 5000);
      paint();
      if (opts.onDone) opts.onDone();
    };
    const stop = (why) => {
      const was = !!iv;
      halt();
      if (!opts.endsAt) endsAt = 0;
      pausedBy = typeof why === 'string' ? why : null;
      paint();
      if (was && left > 0 && opts.onPause) opts.onPause();
    };
    const start = () => {
      if (iv) return;
      const resuming = left > 0 && left < total;
      if (left === 0) left = total;
      pausedBy = null;
      el.classList.remove('washed');
      if (msg.textContent) say('');
      if (!wall) liveTimers.add(el);
      el.__startedAt = performance.now();
      // Counted against the wall clock, so a busy page or a slow device does not stretch the time.
      if (!opts.endsAt || !endsAt) endsAt = Date.now() + left * 1000;
      iv = setInterval(() => {
        const now = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000 - 0.05));
        if (now === left) return;
        left = now;
        if (left <= 5 && left > 0) TD.beep('tick');
        if (left <= 0) return finish();
        paint();
      }, 250);
      paint();
      if (resuming && opts.onResume) opts.onResume();
      if (opts.onStart) opts.onStart();
    };
    el.__pause = (why) => { if (iv) { stop(why); if (why === 'away') say('Paused while you were away. Tap Resume.'); return true; } return false; };
    el.__resume = (why) => { if (pausedBy === why && !iv && left > 0) start(); };
    startBtn.onclick = () => {
      if (bellIsOn() && TD.sound && TD.sound.unlock) TD.sound.unlock(); // iPad: audio starts only inside a tap
      if (iv) stop(); else start();
    };
    resetBtn.onclick = () => { stop(); left = total; el.classList.remove('washed'); say(''); paint(); };
    el.start = start;
    el.stop = () => stop();
    el.reset = (s) => { stop(); if (s) total = s; left = total; el.classList.remove('washed'); say(''); paint(); };
    el.running = () => !!iv;
    el.remaining = () => left;
    el.left = () => left;
    el.cleanup = () => { stop(); };
    paintBell();
    paint();
    if (opts.endsAt) { if (left > 0) start(); else { setTimeout(() => { if (opts.onDone) opts.onDone(); }, 0); el.classList.add('washed'); say('⏰ ' + (opts.doneText || "Time's up"), true, 5000); } }
    else if (opts.autostart) setTimeout(() => { if (el.isConnected) start(); }, 0);
    return el;
  };
  // Pause running clocks under How to play and the Thinking cap, and while the app is hidden.
  const OVER = '.rules-panel, .td-coach, .td-guide';
  const pauseCheck = () => {
    for (const t of Array.from(liveTimers)) if (!t.isConnected) liveTimers.delete(t);
    const ov = document.querySelector('.rules-panel, .td-coach') || document.querySelector(OVER);
    if (ov) {
      let any = false;
      // A guided turn pauses only clocks that were already running when it began (a guide step may start one).
      const since = ov.classList.contains('td-guide') ? ov.__t0 || 0 : Infinity;
      for (const t of Array.from(liveTimers)) if ((t.__startedAt || 0) < since) any = t.__pause('overlay') || any;
      if (any) {
        const host = ov.querySelector('.rules-in, .td-coach-in, .td-guide-bubble') || ov;
        if (!host.querySelector('.td-paused-note')) host.insertBefore(TD.h('div', { class: 'td-paused-note', role: 'status' }, '⏸ Clock paused. It goes on when you close this.'), host.firstChild && host.firstChild.nextSibling);
      }
    } else {
      document.querySelectorAll('main .timer').forEach((t) => t.__resume && t.__resume('overlay'));
    }
  };
  if (window.MutationObserver) {
    const startObs = () => new MutationObserver(pauseCheck).observe(document.body, { childList: true });
    if (document.body) startObs(); else document.addEventListener('DOMContentLoaded', startObs);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') for (const t of Array.from(liveTimers)) t.__pause('away');
  });

  // ---------- small UI helpers ----------
  // A cover button arms 600 ms after the cover appears: a quick double tap on the button that opened the cover
  // ("Lock it in") must not also open the next player's secret. Programmatic clicks (tests, keyboard) are not delayed.
  const armButton = (btn, ms) => {
    const t0 = performance.now();
    let downOk = false;
    btn.classList.add('td-arming');
    setTimeout(() => btn.classList.remove('td-arming'), ms);
    btn.addEventListener('pointerdown', () => { downOk = performance.now() - t0 >= ms; }, true);
    return (e) => !(e && e.isTrusted && e.detail > 0) || (downOk && performance.now() - t0 >= ms);
  };
  // Full-screen "pass the iPad to X" cover. Resolves when tapped.
  // TD.passTo(player, message, { button }): button is the reveal's words ("I'm Shakti, show me the target").
  TD.passTo = function (player, message, opts) {
    const o = opts || {};
    return new Promise((resolve) => {
      const { h } = TD;
      const btn = h('button', { class: 'btn big' }, o.button || (player ? "I'm " + player.name + ', show me' : 'Show me'));
      const cover = h('div', { class: 'pass-cover', style: bgVars(player ? player.color : '#333333') },
        h('div', { class: 'pass-in' },
          h('div', { class: 'pass-emoji' }, '🙈'),
          h('h2', null, player ? [h('i', { class: 'pass-dot', 'aria-hidden': 'true' }), 'Pass to ' + player.name] : 'Pass the iPad'),
          h('p', null, message || 'Everyone else, look away.'),
          btn),
        // A way out that is not the reveal (a link, so the cover's first button stays the reveal).
        h('a', { class: 'pass-exit', href: '#/', 'aria-label': 'Back to all games' }, '‹ Games'));
      const ok = armButton(btn, 600);
      btn.onclick = (e) => { if (!ok(e)) return; cover.remove(); resolve(); };
      document.body.appendChild(cover);
    });
  };
  // "Gather round" cover for a moment everyone sees together (awards, a reveal): not a pass, no secret wording.
  // TD.reveal(title, line, buttonLabel, { emoji }) -> Promise (resolves when tapped).
  TD.reveal = function (title, line, button, opts) {
    const o = opts || {};
    return new Promise((resolve) => {
      const { h } = TD;
      const btn = h('button', { class: 'btn big' }, button || 'Show it');
      const cover = h('div', { class: 'pass-cover td-reveal' },
        h('div', { class: 'pass-in' }, h('div', { class: 'pass-emoji' }, o.emoji || '👀'), h('h2', null, title || 'Everyone look'),
          line ? h('p', null, line) : null, btn));
      const ok = armButton(btn, 400);
      btn.onclick = (e) => { if (!ok(e)) return; cover.remove(); resolve(); };
      document.body.appendChild(cover);
    });
  };

  // Celebrate: brief overlay with a message. TD.celebrate(title, sub, color, { emoji })
  TD.celebrate = function (title, sub, color, opts) {
    TD.beep('win');
    const ov = TD.h('div', { class: 'celebrate', style: bgVars(color || '#1f4e5f') },
      TD.h('div', { class: 'celebrate-in' },
        TD.h('div', { class: 'celebrate-emoji' }, (opts && opts.emoji) || '🎉'),
        TD.h('h2', null, title), sub ? TD.h('p', null, sub) : null,
        TD.h('button', { class: 'btn big' }, 'OK')));
    ov.querySelector('button').onclick = () => ov.remove();
    document.body.appendChild(ov);
  };

  // TD.confirmTap(btn, sure, act, opts) -> btn. The first tap swaps the label to `sure` for ms (default 3000) and adds
  // the classes armed and td-armed; the second tap calls act(e). opts: a number (ms) or { ms, when }: when() returns
  // false to act at once with no confirm, or a string to use as the label this time. Without act, the button's own
  // click handlers run on the second tap only.
  TD.confirmTap = function (btn, sure, act, opts) {
    const o = typeof opts === 'number' ? { ms: opts } : (opts || {});
    const ms = o.ms || 3000;
    let armed = 0, kids = null;
    const disarm = () => { clearTimeout(armed); armed = 0; btn.classList.remove('td-armed', 'armed'); if (kids) { TD.clear(btn); kids.forEach((n) => btn.appendChild(n)); kids = null; } };
    const own = act ? null : btn.onclick;
    if (own) btn.onclick = null;
    btn.addEventListener('click', (e) => {
      let label = sure;
      if (!armed && typeof o.when === 'function') {
        const w = o.when();
        if (w === false || w == null) { if (act) act(e); else if (own) own.call(btn, e); return; }
        if (typeof w === 'string') label = w;
      }
      if (armed) { disarm(); if (act) act(e); else if (own) own.call(btn, e); return; }
      if (!act) e.stopImmediatePropagation();
      kids = Array.from(btn.childNodes);
      btn.textContent = label; btn.classList.add('td-armed', 'armed'); TD.beep('tick');
      armed = setTimeout(() => { if (btn.isConnected) disarm(); else armed = 0; }, ms);
    }, true);
    btn.disarm = disarm;
    return btn;
  };
  // The Take back label: the undo icon and the words.
  TD.takeBackLabel = (text) => TD.h('span', { class: 'td-tb' }, TD.icon ? TD.icon('undo', { size: 20 }) : '↶ ', text || 'Take back');
  // The one Take back pattern: TD.takeBack(btn, undo, opts) -> btn. Two taps for the mover ("Tap again to take
  // back", 3 s), then a one-line note for the other player ("↶ Shakti took back a move.", 2.5 s at the bottom).
  // opts.mover: who takes it back (a name, or a function returning one); opts.note: false for no note; opts.sure:
  // the second-tap label. opts.ask (the other player's name) is for games that want a question to them instead.
  const tbNote = (o) => {
    if (o.note === false) return;
    const mover = typeof o.mover === 'function' ? o.mover() : o.mover;
    const t = TD.h('div', { class: 'td-toast', role: 'status' }, '↶ ' + (mover ? mover + ' took back a move.' : 'A move was taken back.'));
    document.querySelectorAll('.td-toast').forEach((n) => n.remove());
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
  };
  TD.takeBack = function (btn, undo, opts) {
    const o = opts || {};
    if (!o.ask) return TD.confirmTap(btn, o.sure || 'Tap again to take back', () => { undo(); tbNote(o); });
    btn.addEventListener('click', () => {
      document.querySelectorAll('.td-ask').forEach((n) => n.remove());
      const { h } = TD;
      const ask = typeof o.ask === 'function' ? o.ask() : o.ask;
      const mover = typeof o.mover === 'function' ? o.mover() : o.mover;
      const box = h('div', { class: 'td-ask card', role: 'dialog' },
        h('p', null, (mover ? mover + ' wants' : 'Someone wants') + ' to take back the last move. ' + (ask ? ask + ', is that OK?' : 'Is that OK?')),
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary', onclick: () => { box.remove(); undo(); } }, 'Yes, take it back'),
          h('button', { class: 'btn ghost', onclick: () => box.remove() }, 'No')));
      document.body.appendChild(box);
    });
    return btn;
  };
  // One card for a saved game: "Finish your last game?", the summary, [Continue] [New game]. Returns the card.
  // TD.resumeCard(root, { summary, onContinue, onNew, continueLabel, newLabel, title })
  // Continue also tells app.js not to show the start-of-game goal card over the resumed position.
  TD.resumeCard = function (root, opts) {
    const { h } = TD;
    const o = opts || {};
    const card = h('div', { class: 'card td-resume', 'data-resume': '' },
      h('h2', null, o.title || 'Finish your last game?'),
      o.summary ? h('p', { class: 'td-resume-sum' }, o.summary) : null,
      h('div', { class: 'row' },
        h('button', { class: 'btn primary big', 'data-continue': '', onclick: () => { TD.resumed = true; card.remove(); if (o.onContinue) o.onContinue(); } }, o.continueLabel || 'Continue'),
        h('button', { class: 'btn ghost big', onclick: () => { card.remove(); if (o.onNew) o.onNew(); } }, o.newLabel || 'New game')));
    if (root) root.appendChild(card);
    return card;
  };
  // "Made by" chips: TD.madeBy(players, value, onChange) -> element; the chosen chip fills with that player's colour.
  TD.madeBy = function (players, value, onChange) {
    const { h } = TD;
    const box = h('div', { class: 'td-madeby row' }, h('span', { class: 'td-row-label' }, 'Made by'));
    const ps = (players || []).map((p) => (typeof p === 'object' ? p : { name: p, color: '#1f4e5f' }));
    const paint = () => {
      box.querySelectorAll('button').forEach((b) => b.remove());
      ps.forEach((p) => box.appendChild(h('button', { type: 'button', class: 'chip td-madeby-c' + (p.name === value ? ' on' : ''), style: '--pc:' + p.color, 'aria-pressed': String(p.name === value),
        onclick: () => { value = p.name; paint(); onChange(p.name); } }, p.name)));
    };
    paint();
    box.set = (v) => { value = v; paint(); };
    return box;
  };
  // A read-only copy of a short label, turned 180° for the far side of the table. TD.facing('Letter: M') or
  // TD.facing(el): the copy follows el's text.
  TD.facing = function (src) {
    const el = TD.h('div', { class: 'td-facing', 'aria-hidden': 'true', 'data-turn-card': '' });
    if (src && src.nodeType === 1) {
      const sync = () => { el.textContent = src.textContent; };
      sync();
      if (window.MutationObserver) new MutationObserver(sync).observe(src, { childList: true, subtree: true, characterData: true });
    } else el.textContent = src == null ? '' : String(src);
    el.set = (t) => { el.textContent = t; };
    return el;
  };
  // TD.turnable(card, key) -> the "↻ Turn" button it adds to card: turns the card 180° for the far side. Remembered
  // per key on this device.
  TD.turnable = function (card, key) {
    const k = key ? 'turn:' + key : null;
    card.setAttribute('data-turn-card', ''); // a turned card is not "face to face" (TD.faceToFace ignores it)
    const set = (on) => { card.classList.toggle('td-turned', !!on); btn.setAttribute('aria-pressed', String(on)); if (k) TD.store.set(k, on); };
    const btn = TD.h('button', { type: 'button', class: 'td-turn-btn', 'aria-label': 'Turn for the other side', onclick: (e) => { e.stopPropagation(); set(!card.classList.contains('td-turned')); } }, '↻ Turn');
    card.appendChild(btn);
    set(k ? !!TD.store.get(k, false) : false);
    return btn;
  };

  // ---------- "Made on the train" ----------
  // Games list what the family made: TD.made.register('storychain', () => [{ title, by, date, thumb, key }]), or a
  // made() function on the registry entry returning [{ key, title, by, date, svg, img }].
  // by: a name (the shelf groups by person); date: ms or ISO; thumb/svg: SVG markup, img: an image URL (optional);
  // key: anything the game needs to open it. Tapping it on home opens the game; the game calls TD.made.take(id) in
  // mount() to get that key. Only what the family made is listed: no counts, no history of play.
  const madeReg = new Map();
  let madePending = null;
  TD.made = {
    register(id, fn) { if (id && typeof fn === 'function') madeReg.set(id, fn); },
    list() {
      const out = [];
      // Games can also carry made(): [{ key, title, by, date, svg, img }] on their registry entry.
      (TD.games || []).forEach((g) => { if (typeof g.made === 'function' && !madeReg.has(g.id)) madeReg.set(g.id, () => g.made()); });
      madeReg.forEach((fn, id) => {
        let items = [];
        try { items = fn() || []; } catch (e) { console.warn('TD.made', id, e); }
        items.forEach((it) => { if (it && it.title) out.push(Object.assign({ game: id }, it, { t: +new Date(it.date || 0) || 0 })); });
      });
      return out.sort((a, b) => b.t - a.t);
    },
    // Open an item: the game reads TD.made.take(id), or its own stored '<id>:showMade' key.
    open(id, key) { madePending = { id, key }; TD.store.set(id + ':showMade', key); location.hash = '#/g/' + id; },
    take(id) { if (madePending && madePending.id === id) { const k = madePending.key; madePending = null; return k; } return null; },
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
  // For co-op and Play-together games: questions about working together, not about beating someone.
  TD.COACH_COOP = [
    'What do we know for sure?',
    'What would make this better?',
    'Who has not had a say yet?',
    'Say your idea out loud before you choose.',
    'What is the next small step?',
    'Is there another way to do this? Which way is better?',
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
  // Coach and debrief items may be strings or { q, when(settings) }: TD.ask(items, settings) -> the strings that apply.
  TD.ask = (items, settings) => (items || []).map((x) => {
    if (x && typeof x === 'object') {
      if (typeof x.when === 'function') { try { if (!x.when(settings || {})) return null; } catch (e) { return null; } }
      return x.q || null;
    }
    return x;
  }).filter(Boolean);
  // The game's one-line goal: TD.setGoal(text) for this mode, else game.goal (text or function), else the rules'
  // first <p class="goal">, the paragraph under "Goal", or the blurb.
  // TD.setGoal(text, { icon }): icon is an emoji or an SVG string (e.g. the chosen piece style) for the goal card.
  TD.setGoal = (text, o) => {
    if (TD.current) { TD.current.__goal = text || null; TD.current.__goalIcon = (o && o.icon) || null; }
    if (TD.onGoal) TD.onGoal(text, o && o.icon);
  };
  TD.goalIcon = (g) => (g && (g.__goalIcon || g.icon)) || '🎯';
  TD.goalText = function (g) {
    if (!g) return '';
    if (g.__goal) return String(g.__goal);
    if (g.goal) { try { const t = typeof g.goal === 'function' ? g.goal(g) : g.goal; if (t) return String(t); } catch (e) { /* fall through */ } }
    const t = document.createElement('template');
    t.innerHTML = g.rules || '';
    let p = t.content.querySelector('p.goal');
    if (!p) {
      const head = [...t.content.querySelectorAll('h3')].find((x) => /^\s*goal\s*$/i.test(x.textContent));
      const n = head && head.nextElementSibling;
      if (n && n.tagName === 'P') p = n;
    }
    return ((p && p.textContent) || g.blurb || '').replace(/\s+/g, ' ').trim();
  };
  // "10 min or less": the longest time is 10 minutes or less ('5 min', '10 min', not '10–30 min').
  TD.quick = (g) => { const m = ((g && g.time) || '').match(/\d+/g); return !!m && /min/.test(g.time) && +m[m.length - 1] <= 10; };

  // Thinking cap: one coaching question at a time, on a card docked under the header so the board stays in view.
  // Co-op and Play-together games get co-op questions. ↻ Turn faces it to the other side of the table.
  // Calling it again while it is open closes it.
  TD.coach = function (game) {
    const { h } = TD;
    const open = document.querySelector('.td-coach');
    if (open) { open.remove(); return; }
    const own = TD.ask((game && game.coach) || []);
    const coop = !!(game && (game.coop || game.kind === 'table'));
    const pool = own.concat(own, coop ? TD.COACH_COOP : TD.COACH); // game-specific questions come up more often
    const q = h('p', { class: 'coach-q', 'aria-live': 'polite' });
    let lastQ = TD.coach.lastQ;
    const next = () => { // never the same question twice in a row
      const opts = pool.filter((x) => x !== lastQ);
      lastQ = TD.coach.lastQ = TD.pick(opts.length ? opts : pool);
      q.textContent = lastQ;
    };
    next();
    const close = () => { card.remove(); removeEventListener('resize', place); };
    const card = h('div', { class: 'td-coach', role: 'dialog', 'aria-label': 'Thinking cap', 'data-turn-card': '' },
      h('div', { class: 'td-coach-in' },
        h('div', { class: 'td-coach-head' },
          h('span', { class: 'td-coach-cap', 'aria-hidden': 'true' }, '🧢'), h('b', null, 'Thinking cap'),
          TD.faceToFace() && h('button', { class: 'td-turn-btn', type: 'button', 'aria-label': 'Turn for the other side', onclick: () => card.classList.toggle('is-turned') }, '↻ Turn'),
          h('button', { class: 'td-coach-x', type: 'button', 'aria-label': 'Close', onclick: close }, '✕')),
        q,
        h('div', { class: 'row' },
          h('button', { class: 'btn ghost', onclick: next }, 'Another question'),
          h('button', { class: 'btn primary', onclick: close }, 'Back to the game'))));
    const place = () => { const hd = document.querySelector('.topbar'); card.style.top = Math.round((hd ? hd.getBoundingClientRect().bottom : 0) + 8) + 'px'; };
    document.body.appendChild(card);
    place();
    addEventListener('resize', place);
    return card;
  };

  // ---------- today's tally ----------
  // Wins per game for today, so "Play again" shows how the rounds are going. It lives in this tab's sessionStorage
  // with today's date (so an update reload or Safari reloading the app keeps it), and is gone when the tab closes
  // or the date changes. No history across days. tallies: gameId -> [{ name, color, n }] in order of first appearance.
  const tallies = new Map();
  const TKEY = 'td:tally';
  const today = () => new Date().toDateString();
  try {
    const t = JSON.parse(sessionStorage.getItem(TKEY) || 'null');
    if (t && t.d === today() && t.v) Object.entries(t.v).forEach(([id, rows]) => { if (Array.isArray(rows)) tallies.set(id, rows); });
  } catch (e) { /* private mode */ }
  const tallySave = () => { try { sessionStorage.setItem(TKEY, JSON.stringify({ d: today(), v: Object.fromEntries(tallies) })); } catch (e) { /* full */ } };
  let lastWin = null; // { id, name } counted by the last game-over card, so a replaced card can take it back
  const tallyName = (w) => (w && typeof w === 'object' ? w.name : w);
  // TD.tally(gameId) -> [{ name, color, n }] (a copy); TD.tallyText(gameId) -> 'Today: Shakti 2 · Appa 1' or ''.
  TD.tally = (id) => (tallies.get(id) || []).map((x) => Object.assign({}, x));
  TD.tallyText = (id) => {
    const t = tallies.get(id) || [];
    return t.length ? 'Today: ' + t.map((x) => x.name + ' ' + x.n).join(' · ') : '';
  };
  const tallyAdd = (id, players, winner) => {
    if (!tallies.has(id)) tallies.set(id, []);
    const t = tallies.get(id);
    const row = (p) => {
      const name = String(tallyName(p) || '').trim();
      if (!name) return null;
      let r = t.find((x) => x.name === name);
      if (!r) { r = { name, color: (p && p.color) || null, n: 0 }; t.push(r); }
      else if (p && p.color) r.color = p.color;
      return r;
    };
    (players || []).forEach(row);
    // An array of winners: each of them gets a win, unless it names every player (a tie between all, which adds
    // nothing). Without a players list, two or more names count as a tie.
    let ws = Array.isArray(winner) ? winner.filter((x) => x != null) : (winner != null ? [winner] : []);
    const nPlayers = (players || []).length;
    if (ws.length > 1 && (!nPlayers || ws.length >= nPlayers)) ws = [];
    const rs = ws.map(row).filter(Boolean);
    rs.forEach((r) => r.n++);
    tallySave();
    return rs.length ? { id, name: rs.map((r) => r.name).join(' & '), names: rs.map((r) => r.name) } : null;
  };

  // Call once when a whole game is over (not for a round or a line). Shows a short celebration as a sheet at the
  // bottom (the board stays in view above it; beside it in iPad landscape), then two Talk-about-it questions, then
  // (after 3 games of the same thing in a row) a nudge to switch.
  // opts: { title, sub, color, questions,
  //         winner,   optional: the winning player object ({ name, color }) or name. Pass null for a draw, or an
  //                   array of the tied players. When the key is present the card shows today's running tally for
  //                   this game ("Today: Shakti 2 · Appa 1"). Games that leave it out show no tally and the co-op
  //                   wording.
  //         players,  optional: everyone in this game, so players with no wins yet show as 0.
  //         again,    optional function: "Play again" on the card and on its peek bar. Left out, the card's Play
  //                   again taps the game's own "Play again" button when the page shows one; false: none.
  //         coop, lost, emoji, settings, peekLabel, face } (see the top of this file)
  // Face to face, a strip at the top faces the far player with the title and tally.
  // streakN counts games of the same game in a row; boardRun counts pass-the-iPad games in a row of any kind.
  // Both live only in memory.
  let streakId = null, streakN = 0, boardRun = 0;
  const nudgeFor = new Map(); // gameId -> the Play-together game suggested after it (kept the same all day)
  TD.gameOver = function (opts) {
    opts = opts || {};
    const { h } = TD;
    const g = TD.current || {};
    // A second call while the first card is still up (e.g. undo, then win again) replaces the card and
    // doesn't count as another game in a row, or as another win.
    const prev = document.querySelector('.celebrate.td-over');
    if (prev) {
      prev.remove();
      if (lastWin) {
        (lastWin.names || [lastWin.name]).forEach((nm) => {
          const r = (tallies.get(lastWin.id) || []).find((x) => x.name === nm);
          if (r && r.n > 0) r.n--;
        });
        tallySave();
      }
    } else {
      if (g.id === streakId) streakN++; else { streakId = g.id; streakN = 1; }
      boardRun = g.kind === 'board' ? boardRun + 1 : 0;
    }
    lastWin = null;
    const hasWinner = 'winner' in opts;
    const tallyOn = hasWinner && g.id;
    if (tallyOn) lastWin = tallyAdd(g.id, opts.players, opts.winner);
    const tallyText = tallyOn ? TD.tallyText(g.id) : '';
    const wl = Array.isArray(opts.winner) ? opts.winner.filter((x) => x != null) : null;
    const draw = hasWinner && (opts.winner === null || (wl && wl.length !== 1));
    const coop = !!(g.coop || opts.coop || !hasWinner);
    const kind = opts.lost ? 'lost' : draw ? 'draw' : 'win';
    TD.beep(kind === 'win' ? 'win' : 'done');
    // The game's own questions first; general ones only fill gaps. opts.questions overrides both.
    const own = TD.shuffle(TD.ask(g.debrief || [], opts.settings));
    const generic = TD.shuffle(TD.DEBRIEF.filter((x) => !/winner/i.test(x) || !(coop || draw)));
    // A draw or a co-op game has no winner: no question asks about one, also in a list the game passed in.
    const qs = (opts.questions ? TD.ask(opts.questions, opts.settings) : own.concat(generic)).filter((x) => !(coop || draw) || !/\bwinner\b/i.test(x)).slice(0, 2);
    let sugg = nudgeFor.has(g.id) ? TD.get(nudgeFor.get(g.id)) : null;
    if (!sugg) {
      const table = TD.games.filter((x) => x.kind === 'table' && x.id !== g.id);
      const short = table.filter(TD.quick);
      sugg = (short.length ? TD.pick(short) : table.length ? TD.pick(table) : null);
      if (sugg && g.id) nudgeFor.set(g.id, sugg.id);
    }
    const color = opts.color || '#1f4e5f';
    const emoji = opts.emoji || (kind === 'win' ? '🎉' : '🤝');
    const tallyRow = () => h('p', { class: 'td-tally', 'aria-label': tallyText },
      h('span', { class: 'td-tally-k' }, 'Today:'), (tallies.get(g.id) || []).map((x) =>
        h('span', { class: 'td-tally-p' }, x.color ? h('i', { class: 'dot', style: 'background:' + x.color }) : null, x.name + ' ' + x.n)));
    // Third game in a row: say the run as a match result.
    const rows = tallyOn ? (tallies.get(g.id) || []).slice().sort((a, b) => b.n - a.n) : [];
    const match = streakN === 3 && rows.length >= 2 && rows[0].n > rows[1].n ? 'Three games: ' + rows.map((r) => r.name + ' ' + r.n).join(', ') + '. ' : '';
    const peekLabel = opts.peekLabel || (g.kind === 'table' ? '👀 Look back at the game' : '👀 See the whole board');
    // Play again: opts.again (a function). A game that leaves it out but shows its own "Play again" button on the page
    // gets a card Play again that taps that button; it shows once the button is there. opts.again: false turns it off.
    const pageAgain = () => {
      const bs = Array.from(document.querySelectorAll('main#app button, main#app a.btn')).filter((b) => b.offsetWidth && !b.disabled && /^\s*play again\b/i.test(b.textContent || ''));
      return bs.length ? bs[bs.length - 1] : null;
    };
    const autoAgain = typeof opts.again !== 'function' && opts.again !== false;
    const againFn = typeof opts.again === 'function' ? opts.again : autoAgain ? () => { const b = pageAgain(); if (b) b.click(); } : null;
    const again = againFn ? () => { ov.remove(); if (TD.fx && TD.fx.skip) TD.fx.skip(); againFn(); } : null;
    const peek = (e) => { e.preventDefault(); ov.classList.add('peek'); };
    // Face to face the card comes in two halves: the top half, turned for the far player, holds the title and
    // question 1; the bottom half holds the tally, question 2, Done and the peek.
    const face = opts.face !== false && TD.faceToFace();
    const nearQs = face && qs.length > 1 ? qs.slice(1) : qs;
    const ov = h('div', { class: 'celebrate td-over td-' + kind + (again ? ' has-again' : ''), style: bgVars(color) },
      h('div', { class: 'celebrate-in' },
        h('div', { class: 'celebrate-emoji' }, emoji),
        h('h2', null, opts.title || 'Game over'), opts.sub ? h('p', null, opts.sub) : null,
        tallyText ? tallyRow() : null,
        h('div', { class: 'talk-card' },
          h('h3', null, '💬 Talk about it'),
          h('p', { class: 'small' }, coop || draw ? 'Everyone answers.' : 'Everyone answers, winner and loser.'),
          h('ol', { start: face && qs.length > 1 ? 2 : null }, nearQs.map((x) => h('li', null, x)))),
        streakN >= 3 || boardRun >= 4 ? h('div', { class: 'talk-card switch' },
          h('b', null, match || (streakN >= 3 ? 'That was ' + streakN + ' games of ' + (g.title || 'this') + ' in a row. '
            : 'That was ' + boardRun + ' board games in a row. ')),
          'Time for a short break: ',
          sugg ? h('a', { href: '#/g/' + sugg.id, onclick: () => ov.remove() }, sugg.icon + ' ' + sugg.title) : 'a Play-together game',
          ', or put the iPad away and look out of the window for a while.') : null,
        // Done is the only <button> of the card, so it stays its first and last button (scripts and tests rely on
        // that). Play again and the peek are links styled as buttons.
        h('div', { class: 'td-over-btns' },
          h('button', { class: 'btn big', onclick: () => ov.remove() }, 'Done'),
          again ? h('a', { class: 'btn big td-again', href: '#', role: 'button', onclick: (e) => { e.preventDefault(); again(); } }, 'Play again') : null,
          h('a', { class: 'peek-link', href: '#', role: 'button', onclick: peek }, peekLabel))),
      // The peek folds the card into this bar, so the table can talk while looking at the final position.
      h('div', { class: 'peek-bar' },
        h('span', null, opts.title || 'Game over'),
        again ? h('a', { class: 'btn td-again', href: '#', role: 'button', onclick: (e) => { e.preventDefault(); again(); } }, 'Play again') : null,
        h('button', { class: 'btn', onclick: () => ov.classList.remove('peek') }, '💬 Talk about it'),
        h('button', { class: 'btn', onclick: () => ov.remove(), 'aria-label': 'Close' }, '✕')));
    // Face to face: the far player reads the result the right way up.
    if (face) {
      ov.classList.add('face');
      ov.insertBefore(h('div', { class: 'td-over-far', 'aria-hidden': 'true' },
        h('div', { class: 'td-over-far-in' }, h('b', null, emoji + ' ' + (opts.title || 'Game over')), opts.sub ? h('span', null, opts.sub) : null,
          qs.length > 1 ? h('div', { class: 'td-over-far-q' }, h('span', { class: 'td-over-far-k' }, '💬 Talk about it'), h('p', null, '1. ' + qs[0])) : null)), ov.firstChild);
    }
    document.body.appendChild(ov);
    if (autoAgain) {
      const showAgain = () => {
        if (!ov.isConnected) return;
        const on = !!pageAgain();
        ov.querySelectorAll('.td-again').forEach((a) => { a.style.display = on ? '' : 'none'; });
        ov.classList.toggle('has-again', on);
      };
      showAgain();
      [150, 600, 1500, 3000].forEach((ms) => setTimeout(showAgain, ms));
    }
    const done = ov.querySelector('.celebrate-in .btn.big');
    if (done && document.activeElement && document.activeElement !== document.body) done.focus({ preventScroll: true });
    try { window.dispatchEvent(new CustomEvent('td:gameover', { detail: { id: g.id } })); } catch (e) { /* old browser */ }
  };

  // ---------- guided first turn ----------
  // TD.guide(steps, opts) → Promise<boolean> (true if finished, false if skipped).
  // steps: [{ target: selector | Element | () => Element (or an array of Elements: their union is lit),
  //           text: 'Tap the glowing square.',
  //           next: false (default: wait for a tap on the target) | true (show a Next button instead; the ring is then
  //                 a still dashed "look" ring, not the pulsing "tap" ring),
  //           wait: ms to pause after the tap before the next step (default 450, lets the game repaint),
  //           until: optional () => bool. The step moves on only once it returns true: checked after each tap inside
  //                  the target and every 250 ms. With until, there is no Next button unless next: true. (A non-function
  //                  until is ignored here, so games that keep their own string names for it work as before.)
  //           far: true (or facing: 'far', or rot: 180 / 90 / -90): the bubble turns to face that player,
  //           also: more elements to light with the target, avoid: elements the bubble must not cover,
  //           place: 'opposite' (the bubble goes to the other half of the screen from the target),
  //           dim: false (nothing dimmed or blocked), acted: () => value (see opts.acted) }]
  // Everything except the target is dimmed and blocked; the target glows and stays tappable, so the game's own
  // click handler runs. The bubble goes where it covers neither the target nor the board: below or above the target,
  // in the band beside the board, else beside the target, always inside the screen; it holds a Skip button next to
  // the step counter. Targets are looked up again for every step, so games may repaint freely.
  // opts: { id } marks the guide as seen (TD.guideSeen(id)) when it finishes or is skipped; scope (an Element or
  // () => Element): dim and place only inside it, so the other half of a face-to-face board stays live; rot (the
  // default turn of the bubble); acted: () => value, read before and after a tap on the target: a tap that leaves it
  // unchanged (the game did nothing) does not move the guide on; avoid; dim: false; cheer: false (no "Your game now"
  // at the end). Clocks that were running when a guide starts pause until it ends; while a clock runs, nothing is
  // dimmed. TD.guide.facing is true: games that turned the bubble themselves can stop doing so.
  // TD.guideCancel() closes a running guide (its promise resolves false) and removes any "Show me how?" card, without
  // marking anything seen; app.js calls it when the page changes, so a guide never follows the family into another
  // game. Games may also call it, e.g. when they unmount.
  TD.guideSeen = (id) => !!TD.store.get('guide:' + id, false);
  let guideStop = null;
  TD.guideCancel = () => {
    if (guideStop) guideStop();
    document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
  };
  const listOf = (v) => (Array.isArray(v) || (v && typeof v.length === 'number' && !v.nodeType && typeof v !== 'string') ? Array.from(v).filter(Boolean) : v ? [v] : []);
  const unionRect = (list) => {
    let r = null;
    for (const el of list) {
      if (!el || !el.isConnected || !el.getBoundingClientRect) continue;
      const q = el.getBoundingClientRect();
      if (!q.width && !q.height) continue;
      r = r ? { left: Math.min(r.left, q.left), top: Math.min(r.top, q.top), right: Math.max(r.right, q.right), bottom: Math.max(r.bottom, q.bottom) } : { left: q.left, top: q.top, right: q.right, bottom: q.bottom };
    }
    return r;
  };
  const toast = (text) => {
    const t = TD.h('div', { class: 'td-toast', role: 'status' }, text);
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1600);
  };
  TD.guide = function (steps, opts) {
    opts = opts || {};
    const { h } = TD;
    if (guideStop) guideStop(); // only one guide at a time
    return new Promise((resolve) => {
      let i = -1, done = false, raf = 0, curEls = [], moving = false, poll = 0, sig, boardR = null;
      const untilOf = (st) => (st && typeof st.until === 'function' ? st.until : null);
      const untilOk = (st) => { try { return !!untilOf(st)(); } catch (e) { return false; } };
      const actedOf = (st) => (st && typeof st.acted === 'function' ? st.acted : typeof opts.acted === 'function' ? opts.acted : null);
      const sigOf = (st) => { const a = actedOf(st); if (!a) return undefined; try { return JSON.stringify(a()); } catch (e) { return undefined; } };
      // Move on after a short pause (lets the game repaint). A quick double tap moves on one step, not two.
      const advance = (ms) => {
        if (moving || done) return;
        moving = true;
        setTimeout(() => { moving = false; if (!done) show(); }, ms);
      };
      const layer = h('div', { class: 'td-guide' });
      layer.__t0 = performance.now();
      const blocks = [0, 1, 2, 3].map(() => h('div', { class: 'td-guide-dim' }));
      const ring = h('div', { class: 'td-guide-ring' });
      const bubble = h('div', { class: 'td-guide-bubble', role: 'status' });
      const skip = h('button', { class: 'td-guide-skip', type: 'button' }, 'Skip');
      // Reads the safe-area insets (notch, home indicator) so the bubble stays clear of them.
      const safe = h('div', { style: 'position:fixed;inset:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)' });
      blocks.forEach((b) => layer.appendChild(b));
      layer.appendChild(safe); layer.appendChild(ring); layer.appendChild(bubble);
      document.body.appendChild(layer);
      let ins = { t: 0, r: 0, b: 0, l: 0 };
      const readInsets = () => { const cs = getComputedStyle(safe); ins = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 }; };
      readInsets();
      // A target function that throws (the game repainted mid-step) counts as "not there yet".
      const find = (t) => { try { return listOf(typeof t === 'function' ? t() : typeof t === 'string' ? document.querySelector(t) : t); } catch (e) { return []; } };
      const rotOf = (st) => (st && st.rot != null ? +st.rot : st && (st.far || st.facing === 'far') ? 180 : +(opts.rot || 0));
      const replace = () => { if (!done) place(); };
      const onResize = () => { boardR = null; replace(); };
      const stop = () => {
        if (done) return false; done = true;
        guideStop = null;
        cancelAnimationFrame(raf); clearInterval(poll); document.removeEventListener('click', onClick, true);
        document.removeEventListener('pointerdown', guardHole, true); document.removeEventListener('click', guardHole, true);
        removeEventListener('resize', onResize); removeEventListener('scroll', replace, true);
        layer.remove();
        return true;
      };
      guideStop = () => { if (stop()) resolve(false); }; // cancel: closes, resolves false, marks nothing
      const finish = (ok) => {
        if (!stop()) return;
        if (opts.id) TD.store.set('guide:' + opts.id, true);
        if (ok && opts.cheer !== false) { toast('👍 Your game now.'); if (TD.sound) TD.sound('chime'); }
        resolve(ok);
      };
      skip.onclick = (e) => { e.stopPropagation(); finish(false); };
      const setBox = (b, l, t, w, hh) => { b.style.left = l + 'px'; b.style.top = t + 'px'; b.style.width = Math.max(0, w) + 'px'; b.style.height = Math.max(0, hh) + 'px'; };
      function place() {
        if (done) return;
        cancelAnimationFrame(raf);
        const st = steps[i];
        if (st && st.target) curEls = find(st.target);
        const lit = st && st.also ? curEls.concat(find(st.also)) : curEls;
        const r = unionRect(lit);
        // A step whose target is not on screen yet while a pass cover is up waits behind the cover, so the cover's
        // own button stays usable; the guide comes back when the target appears.
        const behind = !!(st && st.target && !r && document.querySelector('.pass-cover'));
        layer.style.display = behind ? 'none' : '';
        if (behind) { raf = requestAnimationFrame(place); return; }
        const W = innerWidth, H = innerHeight, pad = 6;
        const sc = opts.scope ? unionRect(find(opts.scope)) : null;
        const S = sc ? { left: Math.max(0, sc.left), top: Math.max(0, sc.top), right: Math.min(W, sc.right), bottom: Math.min(H, sc.bottom) } : { left: 0, top: 0, right: W, bottom: H };
        layer.classList.toggle('clear', !!(st && st.dim === false) || opts.dim === false || !!document.querySelector('main .timer.running'));
        const rot = rotOf(st);
        bubble.style.rotate = rot ? rot + 'deg' : '';
        const side = Math.abs(rot % 180) === 90;
        const bw0 = bubble.offsetWidth, bh0 = bubble.offsetHeight;
        const sw = side ? bh0 : bw0, sh = side ? bw0 : bh0; // the bubble's size on screen
        const T = Math.max(S.top, ins.t) + 8, B = Math.min(S.bottom, H - ins.b) - 8, L = Math.max(S.left, ins.l) + 8, R = Math.min(S.right, W - ins.r) - 8;
        const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, Math.max(lo, hi)));
        let box; // where the bubble goes on screen (top-left of its turned box)
        if (r) {
          const x0 = clamp(r.left - pad, S.left, S.right), y0 = clamp(r.top - pad, S.top, S.bottom), x1 = clamp(r.right + pad, S.left, S.right), y1 = clamp(r.bottom + pad, S.top, S.bottom);
          setBox(blocks[0], S.left, S.top, S.right - S.left, y0 - S.top); setBox(blocks[1], S.left, y1, S.right - S.left, S.bottom - y1);
          setBox(blocks[2], S.left, y0, x0 - S.left, y1 - y0); setBox(blocks[3], x1, y0, S.right - x1, y1 - y0);
          ring.style.display = ''; Object.assign(ring.style, { left: x0 + 'px', top: y0 + 'px', width: (x1 - x0) + 'px', height: (y1 - y0) + 'px' });
          ring.classList.toggle('look', !!(st && st.next));
          const m = 12, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          const midX = clamp(cx - sw / 2, L, R - sw), midY = clamp(cy - sh / 2, T, B - sh);
          if (!boardR) boardR = TD.boardRect() || 'none';
          const bd = boardR === 'none' ? null : boardR;
          const tgt = { left: x0, top: y0, right: x1, bottom: y1 };
          const avoid = listOf(st && st.avoid).concat(listOf(opts.avoid)).map((e) => (typeof e === 'function' ? e() : e)).filter((e) => e && e.getBoundingClientRect).map((e) => e.getBoundingClientRect());
          // Candidates in order of preference for an upright bubble; a turned bubble prefers the mirrored order.
          let cands = [
            { k: 'below', x: midX, y: y1 + m }, { k: 'above', x: midX, y: y0 - m - sh },
            { k: 'right', x: x1 + m, y: midY }, { k: 'left', x: x0 - m - sw, y: midY },
          ];
          if (bd) cands.push({ k: 'bbelow', x: midX, y: bd.bottom + m }, { k: 'babove', x: midX, y: bd.top - m - sh },
            { k: 'bright', x: bd.right + m, y: midY }, { k: 'bleft', x: bd.left - m - sw, y: midY });
          if (rot === 180 || rot === -180) cands = cands.map((c) => Object.assign({}, c, { rank: { below: 1, above: 0, right: 3, left: 2, bbelow: 5, babove: 4, bright: 7, bleft: 6 }[c.k] }));
          else if (side) cands = cands.map((c) => Object.assign({}, c, { rank: { right: 0, left: 1, below: 2, above: 3, bright: 4, bleft: 5, bbelow: 6, babove: 7 }[c.k] }));
          else cands = cands.map((c, n) => Object.assign({}, c, { rank: n }));
          if ((st && st.place === 'opposite') || opts.place === 'opposite') cands.push({ k: 'opp', x: midX, y: cy < (T + B) / 2 ? B - sh : T, rank: -1 });
          let best = null;
          for (const c of cands) {
            if (c.x < L - 0.5 || c.x + sw > R + 0.5 || c.y < T - 0.5 || c.y + sh > B + 0.5) continue;
            const q = { left: c.x, top: c.y, right: c.x + sw, bottom: c.y + sh };
            let cost = overlap(q, tgt) * 1000 + c.rank * 60 + Math.hypot(c.x + sw / 2 - cx, c.y + sh / 2 - cy) * 0.3;
            if (bd) cost += overlap(q, bd) * 10;
            for (const a of avoid) cost += overlap(q, a) * 10;
            if (!best || cost < best.cost) best = { x: c.x, y: c.y, cost };
          }
          // No room anywhere: the bigger side of the target, clamped.
          box = best || { x: midX, y: (H - y1 > y0) ? clamp(y1 + m, T, B - sh) : clamp(y0 - m - sh, T, B - sh) };
        } else {
          setBox(blocks[0], S.left, S.top, S.right - S.left, S.bottom - S.top);
          [1, 2, 3].forEach((k) => setBox(blocks[k], 0, 0, 0, 0));
          ring.style.display = 'none';
          box = { x: clamp((S.left + S.right - sw) / 2, L, R - sw), y: clamp(S.top + (S.bottom - S.top) * 0.35, T, B - sh) };
        }
        // left/top place the unturned bubble; it turns about its centre, so match the centres.
        bubble.style.left = Math.round(box.x + sw / 2 - bw0 / 2) + 'px';
        bubble.style.top = Math.round(box.y + sh / 2 - bh0 / 2) + 'px';
        raf = requestAnimationFrame(place);
      }
      const show = () => {
        i++;
        if (i >= steps.length) return finish(true);
        const st = steps[i];
        boardR = null;
        curEls = st.target ? find(st.target) : [];
        const first = curEls[0];
        if (first && first.scrollIntoView) first.scrollIntoView({ block: 'nearest', behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
        sig = sigOf(st);
        TD.clear(bubble);
        bubble.appendChild(h('p', null, st.text));
        if (st.next || (!st.target && !untilOf(st))) bubble.appendChild(h('button', { class: 'btn primary', onclick: (e) => { e.stopPropagation(); show(); } }, i === steps.length - 1 ? 'Got it' : 'Next'));
        bubble.appendChild(h('div', { class: 'td-guide-foot' }, h('span', { class: 'td-guide-count' }, (i + 1) + ' of ' + steps.length), skip));
        readInsets();
        place();
      };
      // Taps on the target pass through to the game; we only watch them to move on.
      function onClick(e) {
        const st = steps[i];
        setTimeout(replace, 0); // headless WebKit runs frames rarely: move the ring after every tap too
        if (moving || !st || !curEls.length || !curEls.some((el) => el.contains && el.contains(e.target))) return;
        const ms = st.wait == null ? 450 : st.wait;
        if (untilOf(st)) { setTimeout(() => { if (!done && steps[i] === st && untilOk(st)) advance(0); }, Math.min(ms, 300)); return; }
        if (st.next || !st.target) return;
        if (actedOf(st)) { setTimeout(() => { if (!done && steps[i] === st && sigOf(st) !== sig) advance(Math.max(0, ms - 250)); }, 250); return; }
        advance(ms);
      }
      // A step with `also` opens a larger hole (target + also). Taps inside that hole but on none of the target
      // elements are stopped, so the only move the step allows is the one it names.
      function guardHole(e) {
        const st = steps[i];
        if (done || !st || !st.also || !curEls.length || e.clientX == null) return;
        if (e.target && e.target.closest && e.target.closest('.td-guide-bubble, .td-guide')) return;
        if (curEls.some((el) => el.contains && el.contains(e.target))) return;
        const r = unionRect(curEls.concat(find(st.also)));
        if (!r || e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
        e.preventDefault(); e.stopPropagation();
      }
      document.addEventListener('pointerdown', guardHole, true);
      document.addEventListener('click', guardHole, true);
      document.addEventListener('click', onClick, true);
      addEventListener('resize', onResize); addEventListener('scroll', replace, true);
      poll = setInterval(() => { const st = steps[i]; if (untilOf(st) && untilOk(st)) advance(st.wait == null ? 300 : st.wait); }, 250);
      show();
    });
  };
  TD.guide.facing = true; // steps may say far: true / facing: 'far'; games stop turning the bubble themselves
  // TD.guiding(true) while a game runs its own guided round (not TD.guide), TD.guiding(false) when it ends;
  // TD.guiding() reads it. app.js keeps the start-of-game goal card hidden while it is on. Setting data-guided on the
  // game's root element does the same. The flag is cleared when the page changes.
  let guidingOn = false;
  TD.guiding = (on) => { if (on !== undefined) guidingOn = !!on; return guidingOn; };
  // The guide that How to play offers as "🧭 Show me how": TD.offerGuide stores it; TD.setGuide(run | null) changes it
  // (null when a guide would make no sense, e.g. after the game is over).
  TD.setGuide = (run, id) => { if (TD.current) TD.current.__guide = typeof run === 'function' ? { id: id || TD.current.id, run } : null; };
  // Where the offer card sits: centred on opts.anchor, else in the free band that covers least of the board and the
  // controls (the near player's half, face to face), nearest the bottom.
  const placeOffer = (card, anchor) => {
    if (!card.isConnected) return false;
    const W = innerWidth, H = innerHeight, w = Math.min(440, W - 24);
    card.style.transform = 'none'; card.style.width = w + 'px';
    const ch = card.offsetHeight;
    const head = document.querySelector('.topbar');
    const top0 = (head ? head.getBoundingClientRect().bottom : 0) + 10;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, Math.max(lo, hi)));
    let x, y;
    const a = anchor ? unionRect(listOf(typeof anchor === 'function' ? anchor() : anchor)) : null;
    // A turned block for the far player (a far row of pits or buttons) sits above the board: centre the card on the
    // board instead, so it reads from either side and covers neither player's controls.
    const farBlock = !a && W > 520 && document.querySelector('main .bg-far, main .pz-far, main .ow-far, main .mo-far, main .far, main .td-far, main [data-far]');
    const board = farBlock ? TD.boardRect() : null;
    if (a) { x = clamp((a.left + a.right - w) / 2, 12, W - 12 - w); y = clamp((a.top + a.bottom - ch) / 2, top0, H - 10 - ch); }
    else if (board) { x = clamp((board.left + board.right - w) / 2, 12, W - 12 - w); y = clamp((board.top + board.bottom - ch) / 2, Math.max(70, top0), H - 10 - ch); }
    else {
      const face = TD.faceToFace();
      let sp = TD.freeSpot(w, ch, { prefer: 'bottom', region: face ? { top: Math.max(top0, H / 2) } : null, skip: [card] });
      // Landscape: if the best spot still covers the board and there is a band of 300 px or more beside it, the card
      // goes in that band, narrowed to fit.
      const bd = !face && W > H ? TD.boardRect() : null;
      const band = bd ? W - bd.right - 24 : 0;
      if (bd && band >= 300 && overlap({ left: sp.x, top: sp.y, right: sp.x + w, bottom: sp.y + ch }, bd) > 0) {
        const cw = Math.min(w, band);
        card.style.width = cw + 'px';
        sp = TD.freeSpot(cw, card.offsetHeight, { prefer: 'bottom', region: { left: bd.right + 12 }, skip: [card] });
      }
      x = sp.x; y = sp.y;
    }
    card.style.left = Math.round(x) + 'px'; card.style.top = Math.round(y) + 'px';
    return true;
  };
  // A small "First time?" card for a game's first play. Calls run() if they say yes. Returns the card (or nothing).
  // TD.offerGuide(id, run, label, { anchor, replay })
  TD.offerGuide = function (id, run, label, opts) {
    const o = opts || {};
    if (TD.current && o.replay !== false && typeof run === 'function') TD.current.__guide = { id, run };
    if (TD.guideSeen(id)) return;
    const { h } = TD;
    document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
    // A game with its own "▶ Try a quick one" button (data-quick): glow that button once instead of a second offer.
    const quick = document.querySelector('main [data-quick]');
    if (quick) {
      quick.classList.add('glow', 'td-glow-once');
      setTimeout(() => quick.classList.remove('glow', 'td-glow-once'), 3600);
      TD.store.set('guide:' + id, true);
      return;
    }
    const shown = performance.now();
    const card = h('div', { class: 'td-guide-offer card' },
      h('p', null, label || 'First time? Want a quick guided turn?'),
      h('div', { class: 'row' },
        h('button', { class: 'btn primary', onclick: () => { card.remove(); run(); } }, TD.GUIDE_LABEL),
        h('button', { class: 'btn ghost', onclick: () => { card.remove(); TD.store.set('guide:' + id, true); } }, 'Skip')));
    document.body.appendChild(card);
    const place = () => { if (!placeOffer(card, o.anchor)) removeEventListener('resize', place); };
    place();
    addEventListener('resize', place);
    // Playing instead of answering closes the card (and lets the tap through). It counts as "seen" only when the
    // card had been up for 3 s: a child's first tap on the board is not an answer. How to play still offers it.
    const away = (e) => {
      if (!card.isConnected) { document.removeEventListener('pointerdown', away, true); return; }
      if (card.contains(e.target)) return;
      document.removeEventListener('pointerdown', away, true);
      card.remove();
      if (performance.now() - shown >= 3000) TD.store.set('guide:' + id, true);
    };
    setTimeout(() => document.addEventListener('pointerdown', away, true), 400);
    return card;
  };

  // ---------- on-screen keyboard (word games) ----------
  // TD.keyboard({ onKey(letter), back(), action: { label, ok, onTap }, states, pick, disabled }) -> element with
  // .update({ states, action, disabled }). Three QWERTY rows; row 3 has ⌫ on the left and the action key on the right
  // (pick: true for a letter-pick board: no ⌫, no action key, the tap is the move). states: { A: 'hit' | 'near' |
  // 'miss' | 'noteOk' | 'sel' }; disabled: letters that cannot be tapped (only where a tap would waste a move).
  // action.ok false greys the key (only while the entry is incomplete). Action words: Guess (tested against a secret
  // word), Add (goes on the board), Check (word list only), 🔒 Lock (locks a secret), Next.
  TD.keyboard = function (o) {
    const { h } = TD;
    o = o || {};
    const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
    const el = h('div', { class: 'td-kb' + (o.pick ? ' pick' : ''), role: 'group', 'aria-label': 'Keyboard' });
    let st = o.states || {}, act = o.action || null, dis = o.disabled || [];
    const draw = () => {
      TD.clear(el);
      ROWS.forEach((row, r) => {
        const line = h('div', { class: 'td-kb-row' });
        if (r === 2 && !o.pick && o.back) line.appendChild(h('button', { type: 'button', class: 'td-k wide back', 'aria-label': 'Delete', onclick: () => o.back() }, '⌫'));
        for (const L of row) {
          const s = st[L] || '';
          const lab = s === 'miss' ? L + ' not in it' : s === 'noteOk' ? L + ' marked in it' : L;
          line.appendChild(h('button', { type: 'button', class: 'td-k' + (s ? ' ' + s : ''), 'data-k': L, 'aria-label': lab, disabled: dis.includes(L),
            onclick: (e) => { if (TD.fx && TD.fx.pop) TD.fx.pop(e.currentTarget, { scale: 0.9 }); o.onKey && o.onKey(L); } }, L));
        }
        if (r === 2 && !o.pick && act) line.appendChild(h('button', { type: 'button', class: 'td-k wide go', disabled: act.ok === false, onclick: () => act.onTap && act.onTap() }, act.label || 'Guess'));
        el.appendChild(line);
      });
    };
    el.update = (u) => { u = u || {}; if (u.states) st = u.states; if (u.action) act = Object.assign({}, act, u.action); if (u.disabled) dis = u.disabled; draw(); };
    draw();
    return el;
  };

  // ---------- face-to-face rows and seats ----------
  // TD.farRow(player, buttons) -> a row turned 180° for the far player: their colour, name and own buttons (Take
  // back, Show moves). row.show(on) keeps its height but hides it off-turn (visibility), so the board does not move.
  TD.farRow = function (player, buttons) {
    const { h } = TD;
    const row = h('div', { class: 'td-far' },
      player ? h('span', { class: 'chip td-far-who', style: '--pc:' + player.color }, h('i', { class: 'dot', style: 'background:' + player.color }), player.name) : null,
      listOf(buttons));
    row.show = (on) => { row.style.visibility = on === false ? 'hidden' : ''; };
    return row;
  };
  // TD.seats(save, players) -> { far, near, farName }: the far seat by name, so Play again keeps the same person at
  // the top (the first time: players[1]). It writes save.farName. TD.seats.next(save, n) flips save.first for the next
  // game (who goes first changes, the seats do not).
  TD.seats = function (save, players) {
    save = save || {};
    const far = players.find((p) => p.name === save.farName) || players[1] || players[0];
    const near = players.find((p) => p !== far) || players[0];
    save.farName = far && far.name;
    return { far, near, farName: save.farName, first: save.first || 0 };
  };
  TD.seats.next = (save, n) => { save.first = ((save.first || 0) + 1) % (n || 2); return save.first; };
  // TD.endRow(row, { again, change, hide }) : at game over, the play controls in row give way to [Play again]
  // [Change players] in the same place (hide: extra elements to hide, e.g. aid toggles). Returns the new buttons.
  TD.endRow = function (row, o) {
    o = o || {};
    const { h } = TD;
    Array.from(row.children).forEach((c) => { c.dataset.tdEndHidden = '1'; c.classList.add('hidden'); });
    listOf(o.hide).forEach((e) => e && e.classList && e.classList.add('hidden'));
    const out = [];
    if (o.again) out.push(h('button', { class: 'btn primary td-end-btn', onclick: () => { if (TD.fx && TD.fx.skip) TD.fx.skip(); o.again(); } }, o.againLabel || 'Play again'));
    if (o.change) out.push(h('button', { class: 'btn ghost td-end-btn', onclick: o.change }, o.changeLabel || 'Change players'));
    out.forEach((b) => row.appendChild(b));
    return out;
  };

  // Escape text for innerHTML use.
  TD.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
})();
