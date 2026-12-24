// games/seabattle.js — Sea Battle: hide a fleet on a secret 8x8 sea, take turns firing. 2–3 players, pass-the-iPad.
// Saves itself in TD.store after every move, so a game can be paused and carried on later.
// Rules-manual diagrams: small inline SVG seas, drawn with inline attributes so they work in the rules panel.
const SB_RULES = (() => {
  const C = 22, P = 18;
  const COLS = 'ABCDEFGH';
  const water = (x, y) => `<rect x="${x + 1}" y="${y + 1}" width="${C - 2}" height="${C - 2}" rx="3" fill="#cfe9f2"/>`;
  function sea(n, items, opt) {
    opt = opt || {};
    const W = P + n * C + 6, ox = P, oy = P, VW = W + (opt.extra || 0);
    let out = `<rect x="0" y="0" width="${W}" height="${W}" rx="10" fill="#1f5d75"/>`;
    for (let i = 0; i < n; i++) {
      out += `<text x="${ox + i * C + C / 2}" y="13" font-size="11" font-weight="800" fill="#d8eef5" text-anchor="middle">${COLS[i]}</text>`;
      out += `<text x="9" y="${oy + i * C + C / 2 + 4}" font-size="11" font-weight="800" fill="#d8eef5" text-anchor="middle">${i + 1}</text>`;
      for (let j = 0; j < n; j++) out += water(ox + j * C, oy + i * C);
    }
    for (const it of items) {
      const x = ox + it.c * C, y = oy + it.r * C;
      if (it.boat) {
        const w = it.v ? C : it.len * C, hh = it.v ? it.len * C : C;
        out += `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${hh - 6}" rx="8" fill="${it.color}" stroke="${it.bad ? '#b3261e' : 'rgba(0,0,0,.25)'}" stroke-width="${it.bad ? 2.5 : 1}" opacity="${it.ghost ? 0.75 : 1}"/>`;
        if (it.sunk) out += `<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${hh - 6}" rx="8" fill="#23303a" opacity=".35"/>`;
      }
      if (it.miss) out += `<circle cx="${x + C / 2}" cy="${y + C / 2}" r="5" fill="#fff" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`;
      if (it.hit) out += `<circle cx="${x + C / 2}" cy="${y + C / 2}" r="8" fill="#e4572e" stroke="#fff" stroke-width="1.5"/><text x="${x + C / 2}" y="${y + C / 2 + 4}" font-size="11" font-weight="900" fill="#fff" text-anchor="middle">✖</text>`;
      if (it.dot) out += `<circle cx="${x + C / 2}" cy="${y + C / 2}" r="3" fill="#1f5d75" opacity=".45"/>`;
    }
    if (opt.mark) out += `<text x="${W - 4}" y="${W - 6}" font-size="22" text-anchor="end">${opt.mark}</text>`;
    return `<svg viewBox="0 0 ${VW} ${W}" width="${VW}" height="${W}" style="max-width:100%;height:auto" role="img" aria-label="${opt.label || ''}">${out}</svg>`;
  }
  const fig = (svg, cap) => `<figure style="margin:0;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;font-size:.9rem;flex:1 1 140px">${svg}<figcaption>${cap}</figcaption></figure>`;
  const row = (figs) => `<div class="rd-seabattle" style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:10px 0">${figs.join('')}</div>`;
  const Y = '#f2b632', O = '#e8875f', G = '#8cc0a0', B = '#c39a7a';
  const placing = row([
    fig(sea(5, [{ boat: 1, r: 1, c: 0, len: 4, color: Y }, { boat: 1, r: 2, c: 1, len: 2, v: 1, color: B }], { mark: '✅', label: 'Allowed' }),
      '<b>Allowed.</b> Boats may touch.'),
    fig(sea(5, [{ boat: 1, r: 2, c: 0, len: 3, color: O }, { boat: 1, r: 0, c: 1, len: 3, v: 1, color: G, bad: 1, ghost: 1 }], { mark: '❌', label: 'Not allowed' }),
      '<b>Not allowed.</b> Boats can\'t overlap.'),
    fig(sea(5, [{ boat: 1, r: 1, c: 3, len: 4, color: Y, bad: 1 }], { mark: '❌', label: 'Not allowed', extra: 46 }),
      '<b>Not allowed.</b> No hanging off the edge.'),
  ]);
  const reading = row([
    fig(sea(6, [
      { miss: 1, r: 1, c: 1 }, { miss: 1, r: 4, c: 4 },
      { hit: 1, r: 2, c: 3 },
      { dot: 1, r: 1, c: 3 }, { dot: 1, r: 3, c: 3 }, { dot: 1, r: 2, c: 2 }, { dot: 1, r: 2, c: 4 },
      { boat: 1, sunk: 1, r: 5, c: 0, len: 2, color: B }, { hit: 1, r: 5, c: 0 }, { hit: 1, r: 5, c: 1 },
    ], { label: 'A sea after some shots' }), 'Part of Appa\'s sea after a few turns.'),
  ]);
  return { placing, reading };
})();

TD.register({
  id: 'seabattle',
  title: 'Sea Battle',
  icon: '🚢',
  kind: 'board',
  players: '2–3',
  time: '25 min',
  skills: ['logic', 'strategy'],
  coach: [
    'Where could the boat you just hit carry on? Name the squares.',
    'You have two hits side by side. Which way does that boat lie?',
    'Which boats are still afloat on that sea? How long is the shortest one?',
    'Is there a gap of water too small for any boat left? Then skip it.',
    'With 3 players: whose sea is closest to being sunk? Should you finish it or slow down the leader?',
    'Where would you hide boats if you were them? Why?',
  ],
  debrief: [
    'Which shot told you the most? Why?',
    'Where did you hide your boats, and would you hide them there again?',
    'Did the boats along the edge last longer or shorter than the boats in the middle?',
    'What was your plan when you had no hits yet?',
  ],
  blurb: 'Hide four boats on a secret sea. Take turns firing at the other seas. The last fleet afloat wins.',
  rules: `
    <h3>What you need</h3>
    <p>This iPad and 2 or 3 players. No pencil needed. The iPad keeps every sea secret.</p>
    <h3>Goal</h3>
    <p>Sink every boat on the other players' seas before they sink yours.</p>
    <h3>Words to know</h3>
    <ul>
      <li><b>Sea</b>: your secret 8×8 grid of squares. Columns are letters A to H. Rows are numbers 1 to 8, so each square has a name like C4.</li>
      <li><b>Fleet</b>: all four of your boats.</li>
      <li><b>Sunk</b>: every square of a boat has been hit. <b>Afloat</b> means not sunk yet.</li>
    </ul>
    <h3>Setting up</h3>
    <ol>
      <li>Type the players' names and press <b>Hide the boats</b>.</li>
      <li>The iPad says who to pass it to. Everyone else looks away.</li>
      <li>Hide your fleet: a ferry ⛴️ (4 squares long), a speedboat 🚤 (3), a fishing boat 🎣 (3) and a canoe 🛶 (2). Tap a boat, then tap a square. Press <b>↻ Turn</b> to switch between across ➡️ and down ⬇️. Tap a boat on the sea to pick it up and move it. <b>Random</b> places all four for you. <b>Clear</b> starts again.</li>
      <li>Press <b>Ready</b> and pass the iPad to the next player.</li>
    </ol>
    ${SB_RULES.placing}
    <h3>On your turn</h3>
    <ol>
      <li>Everyone can watch your turn. The screen only shows shots and sunk boats, never anyone's hidden boats.</li>
      <li>Your own sea stays covered. To check your boats, say "look away", tap <b>🙈 Peek at my boats</b>, then <b>Hide my boats</b>.</li>
      <li>The big sea is the one you are firing at. With 3 players, tap a name at the top to choose whose sea.</li>
      <li>Say the square out loud, like "C4", then tap it to fire. You get one shot each turn.</li>
      <li>Read the result out loud: <b>Splash</b> means empty water, <b>Hit</b> means you hit a boat, and <b>You sank…</b> means you hit its last square.</li>
      <li>Tap <b>Done, pass on</b>. If you tapped the wrong square by mistake, tap <b>Undo</b> first.</li>
    </ol>
    <h3>How to win</h3>
    <p>When all your boats are sunk, you are out. The last player with a boat afloat wins.</p>
    <h3>Example</h3>
    ${SB_RULES.reading}
    <p>The white rings at B2 and E5 were splashes. The red mark at D3 is a hit on a boat that is still afloat. The faint dots around it are the helper dots: the boat must carry on into one of those squares. The dark boat at A6 and B6 is a sunk canoe. Sunk boats are shown in full.</p>
    <h3>Tips</h3>
    <ul>
      <li>After a hit, try the squares above, below, left and right of it.</li>
      <li>Boats are straight. Two hits side by side tell you which way the boat lies.</li>
      <li>The smallest boat is 2 long, so you can fire at every other square, like the dark squares of a chessboard, and still find every boat.</li>
      <li>Spread your own boats out. Don't put them all along the edge.</li>
    </ul>
    <h3>Shakti's helper</h3>
    <p>The <b>🔍 Helper dots</b> button puts a faint dot on the squares next to a hit, so you can see where to try next. Each player turns it on or off for their own turns. It starts on for a player called Shakti.</p>
    <h3>Playing an adult vs a child</h3>
    <p>Turn on helper dots for the child, and let the child go first (the first name on the list fires first). For a bigger head start, the adult presses Random once and keeps that layout, while the child chooses where to hide every boat.</p>
    <h3>Saving</h3>
    <p>The game saves after every shot. You can close the app and press <b>Continue</b> later.</p>
    <h3>Fun fact</h3>
    <p>Families played this game with pencil and squared paper long before computers. You can still play it that way: draw two 8×8 grids, one for your boats and one for your shots.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Try a rule where a hit earns you one more shot straight away. Does the game get faster or less fair?</li>
      <li>Or play on paper with a bigger sea (10×10) and a fifth boat. Which is more fun?</li>
    </ul>`,

  mount(root) {
    const { h } = TD;
    const N = 8, KEY = 'seabattle:game', HKEY = 'seabattle:helper';
    const COLS = 'ABCDEFGH';
    const SHIPS = [
      { name: 'ferry', label: 'Ferry', len: 4, icon: '⛴️', color: '#f2b632' },
      { name: 'speedboat', label: 'Speedboat', len: 3, icon: '🚤', color: '#e8875f' },
      { name: 'fishing boat', label: 'Fishing boat', len: 3, icon: '🎣', color: '#8cc0a0' },
      { name: 'canoe', label: 'Canoe', len: 2, icon: '🛶', color: '#c39a7a' },
    ];
    let S = null;
    let alive = true;

    injectCss();

    const save = () => { if (S) TD.store.set(KEY, S); };
    const idx = (r, c) => r * N + c;
    const coord = (r, c) => COLS[c] + (r + 1);
    const cellsOf = (pl, len) => {
      const out = [];
      for (let k = 0; k < len; k++) out.push(pl.v ? [pl.r + k, pl.c] : [pl.r, pl.c + k]);
      return out;
    };
    const P = (i) => S.players[i];

    // helper-dot preference, per player name
    const helperPrefs = () => TD.store.get(HKEY, {});
    const helperOn = (p) => {
      const pr = helperPrefs();
      return p.name in pr ? !!pr[p.name] : p.name.trim().toLowerCase() === 'shakti';
    };
    const setHelper = (p, on) => { const pr = helperPrefs(); pr[p.name] = on; TD.store.set(HKEY, pr); };

    // ---------- fleet / shot queries ----------
    function occ(p) { // 64 cells -> ship index or -1
      const o = Array(N * N).fill(-1);
      (S.fleets[p] || []).forEach((cells, i) => cells.forEach(([r, c]) => { o[idx(r, c)] = i; }));
      return o;
    }
    const isSunk = (p, i) => S.fleets[p][i].every(([r, c]) => S.shots[p][idx(r, c)]);
    const afloat = (p) => S.fleets[p].filter((_, i) => !isSunk(p, i)).length;
    const isOut = (p) => afloat(p) === 0;
    const alivePlayers = () => S.players.map((_, i) => i).filter((i) => !isOut(i));
    const nextAlive = (from) => {
      for (let k = 1; k <= S.players.length; k++) {
        const j = (from + k) % S.players.length;
        if (!isOut(j)) return j;
      }
      return from;
    };
    const opponents = (p) => alivePlayers().filter((i) => i !== p);

    // ---------- placement helpers ----------
    function fits(draft, i, pl) {
      const cs = cellsOf(pl, SHIPS[i].len);
      if (cs.some(([r, c]) => r < 0 || c < 0 || r >= N || c >= N)) return false;
      const taken = new Set();
      draft.forEach((d, j) => { if (d && j !== i) cellsOf(d, SHIPS[j].len).forEach(([r, c]) => taken.add(idx(r, c))); });
      return !cs.some(([r, c]) => taken.has(idx(r, c)));
    }
    function clampPl(r, c, v, len) {
      if (v) r = Math.min(r, N - len); else c = Math.min(c, N - len);
      return { r, c, v };
    }
    function randomDraft() {
      for (;;) {
        const d = [];
        let ok = true;
        for (let i = 0; i < SHIPS.length && ok; i++) {
          let pl, tries = 0;
          do {
            const v = Math.random() < 0.5, len = SHIPS[i].len;
            pl = { v, r: TD.rand(v ? N - len + 1 : N), c: TD.rand(v ? N : N - len + 1) };
            tries++;
          } while (!fits(d, i, pl) && tries < 300);
          if (tries >= 300) ok = false; else d[i] = pl;
        }
        if (ok) return d;
      }
    }

    // ---------- sea drawing ----------
    // drawSea({ cls, ships: [{ si, cells, sunk, picked }], shots: Array(64), onTap(r,c), hint: Set, last: [r,c], byColor })
    // Water cells are the tap targets; boats and shot marks are layered on top as spanning grid items.
    function drawSea(o) {
      const g = h('div', { class: 'sb-grid ' + (o.cls || '') });
      const at = (el, r, c, rs, cs) => { el.style.gridRow = (r + 2) + ' / span ' + (rs || 1); el.style.gridColumn = (c + 2) + ' / span ' + (cs || 1); return el; };
      const lab = (t, r, c) => { const e = h('div', { class: 'sb-lab' }, t); e.style.gridRow = String(r); e.style.gridColumn = String(c); return e; };
      for (let c = 0; c < N; c++) g.appendChild(lab(COLS[c], 1, c + 2));
      for (let r = 0; r < N; r++) g.appendChild(lab(String(r + 1), r + 2, 1));
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const k = idx(r, c), sh = o.shots[k];
        const tap = o.onTap && !sh;
        g.appendChild(at(h(tap ? 'button' : 'div', {
          class: 'sb-cell' + (tap ? ' tap' : '') + (o.hint && o.hint.has(k) ? ' hint' : ''),
          'aria-label': coord(r, c),
          onclick: tap ? () => o.onTap(r, c) : null,
        }), r, c));
      }
      (o.ships || []).forEach((sp) => {
        const [r, c] = sp.cells[0];
        const v = sp.cells.length > 1 && sp.cells[1][0] !== r;
        const len = sp.cells.length;
        g.appendChild(at(h('div', {
          class: 'sb-ship ' + (v ? 'v' : 'h') + (sp.sunk ? ' sunk' : '') + (sp.picked ? ' picked' : ''),
          style: '--sc:' + SHIPS[sp.si].color,
        }, h('span', { class: 'sb-ship-ico' }, SHIPS[sp.si].icon)), r, c, v ? len : 1, v ? 1 : len));
      });
      for (let k = 0; k < N * N; k++) {
        const sh = o.shots[k];
        if (!sh) continue;
        const r = Math.floor(k / N), c = k % N;
        const last = o.last && o.last[0] === r && o.last[1] === c;
        g.appendChild(at(h('div', {
          class: 'sb-mark ' + (sh[1] ? 'hit' : 'miss') + (last ? ' last' : ''),
          style: o.byColor && sh[0] != null ? '--by:' + S.players[sh[0]].color : null,
        }, h('i')), r, c));
      }
      return g;
    }

    // mode: 'own' (my boats + shots at me), 'target' (shots + sunk boats only), 'reveal' (everything)
    function grid(p, mode, opts) {
      opts = opts || {};
      const o = occ(p);
      const ships = S.fleets[p].map((cells, si) => ({ si, cells, sunk: isSunk(p, si) }))
        .filter((sp) => mode !== 'target' || sp.sunk);
      let hint = null;
      if (opts.helper) {
        hint = new Set();
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const sh = S.shots[p][idx(r, c)];
          if (!sh || !sh[1] || isSunk(p, o[idx(r, c)])) continue;
          [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([a, b]) => {
            if (a >= 0 && b >= 0 && a < N && b < N && !S.shots[p][idx(a, b)]) hint.add(idx(a, b));
          });
        }
      }
      return drawSea({
        cls: opts.cls, ships, shots: S.shots[p], onTap: opts.onTap, hint, last: opts.last,
        byColor: mode !== 'own' && S.players.length > 2,
      });
    }

    function fleetChips(p, showAll) {
      return h('div', { class: 'sb-chips' }, S.fleets[p].map((_, i) => {
        const s = isSunk(p, i);
        return h('span', { class: 'sb-chip' + (s ? ' gone' : ''), title: SHIPS[i].label },
          SHIPS[i].icon, showAll ? ' ' + SHIPS[i].label : '', h('span', { class: 'sb-len' }, String(SHIPS[i].len)));
      }));
    }

    function waiting(text) {
      TD.clear(root);
      root.appendChild(h('div', { class: 'card center sb-wait' },
        h('div', { class: 'sb-wait-emoji' }, '🚢'), h('p', null, text)));
    }

    // ---------- setup ----------
    function setup() {
      alive = true;
      TD.clear(root);
      const saved = TD.store.get(KEY, null);
      if (saved && saved.v === 1 && (saved.phase !== 'over' || saved.pending) && Array.isArray(saved.players)) {
        const where = saved.phase === 'place' ? 'hiding boats' : 'shot ' + saved.shotCount;
        root.appendChild(h('div', { class: 'card sb-resume mb' },
          h('h2', null, 'A game is saved'),
          h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + ' · ' + where),
          h('div', { class: 'row mt' },
            h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game'))));
      }
      TD.playerSetup(root, {
        id: 'seabattle', min: 2, max: 3, title: "Who's playing Sea Battle?", startLabel: 'Hide the boats',
        extra: h('p', { class: 'muted small' }, 'Each player hides a ferry, a speedboat, a fishing boat and a canoe. Starting a new game replaces any saved game.'),
      }, startNew);
    }

    function startNew(players) {
      S = {
        v: 1, players, phase: 'place', placeIdx: 0, draft: [],
        fleets: players.map(() => []), shots: players.map(() => Array(N * N).fill(null)),
        turn: 0, aim: players.map(() => -1), log: [], shotCount: 0, pending: null, winner: -1,
      };
      save();
      goPlace();
    }

    function resume() {
      if (S.phase === 'place') goPlace();
      else if (S.pending) showResult();
      else goTurn();
    }

    // ---------- placement ----------
    async function goPlace() {
      const p = P(S.placeIdx);
      waiting(p.name + ' is hiding boats.');
      await TD.passTo(p, 'Time to hide your boats. Everyone else, look away.');
      if (!alive) return;
      renderPlace();
    }

    function renderPlace() {
      TD.clear(root);
      const pi = S.placeIdx, p = P(pi);
      const draft = S.draft;
      let sel = SHIPS.findIndex((_, i) => !draft[i]);
      let vert = false;
      let last = -1; // the boat placed most recently: Turn turns it
      let msg = 'Tap a boat, then tap a square on your sea.';

      const banner = TD.turnBanner();
      banner.set(p, p.name + ': hide your boats');
      const wrap = h('div', { class: 'sb-place' });
      root.appendChild(banner);
      root.appendChild(wrap);

      function placeAt(r, c) {
        const o = Array(N * N).fill(-1);
        draft.forEach((d, i) => { if (d) cellsOf(d, SHIPS[i].len).forEach(([a, b]) => { o[idx(a, b)] = i; }); });
        const here = o[idx(r, c)];
        if (here >= 0 && (here === sel || here === last)) { // tap a picked boat again to turn it
          turn(here); return;
        }
        if (here >= 0 && here !== sel) { // pick up a placed boat
          sel = here; vert = draft[here].v; last = here;
          msg = 'Tap it again to turn it, or tap a new square to move it.';
          TD.beep('tick'); paint(); return;
        }
        if (sel < 0) { msg = 'Tap a boat first.'; paint(); return; }
        const pl = clampPl(r, c, vert, SHIPS[sel].len);
        if (!fits(draft, sel, pl)) {
          msg = 'That would overlap another boat. Try another square.';
          TD.beep('bad'); paint(); return;
        }
        draft[sel] = pl; TD.beep('tick'); last = sel;
        const nxt = SHIPS.findIndex((_, i) => !draft[i]);
        sel = nxt;
        msg = (nxt >= 0 ? 'To turn the ' + SHIPS[last].name + ', tap it again or press Turn. Or tap a square for the ' + SHIPS[nxt].name + '.'
          : 'All four boats are hidden. Tap a boat to turn it, or press Ready.');
        save(); paint();
      }

      function turn(target) {
        // Turn the boat tapped, else the picked boat if it is on the sea, else the one just placed.
        const t = typeof target === 'number' ? target : (sel >= 0 && draft[sel]) ? sel : (last >= 0 && draft[last] ? last : -1);
        if (t >= 0) {
          const d = draft[t];
          const pl = clampPl(d.r, d.c, !d.v, SHIPS[t].len);
          if (fits(draft, t, pl)) { draft[t] = pl; vert = pl.v; save(); msg = 'Turned the ' + SHIPS[t].name + '.'; TD.beep('tick'); }
          else { msg = 'No room to turn the ' + SHIPS[t].name + ' here. Move it first.'; TD.beep('bad'); }
        } else { vert = !vert; msg = 'Boats will now go ' + (vert ? 'down.' : 'across.'); }
        paint();
      }

      function paint() {
        TD.clear(wrap);
        const g = drawSea({
          cls: 'sb-big', shots: Array(N * N).fill(null), onTap: placeAt,
          ships: draft.map((d, si) => (d ? { si, cells: cellsOf(d, SHIPS[si].len), picked: si === sel } : null)).filter(Boolean),
        });
        wrap.appendChild(h('div', { class: 'sb-bigwrap' }, g));

        const ships = h('div', { class: 'sb-shiplist' }, SHIPS.map((s, i) => h('button', {
          class: 'sb-shipbtn' + (i === sel ? ' on' : '') + (draft[i] ? ' done' : ''),
          style: '--sc:' + s.color,
          onclick: () => { sel = i; if (draft[i]) vert = draft[i].v; msg = draft[i] ? 'Tap a new square to move it, or press Turn.' : 'Tap a square for the ' + s.name + '.'; paint(); },
        }, h('span', { class: 'sb-ico' }, s.icon),
          h('span', { class: 'sb-nm' }, s.label, h('span', { class: 'sb-boxes' }, '■'.repeat(s.len))),
          draft[i] ? h('span', { class: 'sb-tick' }, '✓') : null)));

        const ready = draft.filter(Boolean).length === SHIPS.length;
        wrap.appendChild(h('div', { class: 'sb-controls' },
          ships,
          h('p', { class: 'sb-msg' }, msg),
          h('div', { class: 'sb-btnrow' },
            h('button', { class: 'btn', onclick: () => turn() }, '↻ Turn ' + (vert ? '⬇️' : '➡️')),
            h('button', { class: 'btn', onclick: () => {
              const d = randomDraft(); d.forEach((x, i) => { draft[i] = x; });
              sel = -1; last = -1; msg = 'Boats placed at random. Press Random again for a new mix.'; TD.beep('tick'); save(); paint();
            } }, '🎲 Random'),
            h('button', { class: 'btn ghost', onclick: () => {
              draft.length = 0; sel = 0; last = -1; msg = 'Sea cleared. Tap a boat, then a square.'; save(); paint();
            } }, 'Clear')),
          h('button', { class: 'btn primary big wide', disabled: !ready, onclick: done }, ready ? 'Ready, hide my sea' : 'Place all 4 boats')));
      }

      function done() {
        S.fleets[pi] = SHIPS.map((s, i) => cellsOf(draft[i], s.len));
        S.draft = [];
        S.placeIdx++;
        TD.beep('good');
        if (S.placeIdx < S.players.length) { save(); goPlace(); return; }
        S.phase = 'play'; S.turn = 0;
        save();
        goTurn();
      }
      paint();
    }

    // ---------- turns ----------
    // Firing turns are public: the screen shows only shots and sunk boats, so everyone can watch, call out
    // squares and groan at a splash together. Your own boats stay hidden behind "Peek at my boats".
    function goTurn() {
      if (!alive) return;
      renderTurn();
    }

    function logLine(e) {
      const by = P(e.by).name, me = S.turn;
      const sea = e.t === me ? 'you' : P(e.t).name;
      // A hit doesn't name the boat here: the screen is public, and the shooter only learns the boat when it sinks.
      const res = e.res === 'miss' ? 'Splash' : e.res === 'hit' ? 'Hit' : 'Sank the ' + e.ship;
      return h('div', { class: 'sb-logline' + (e.t === me && e.res !== 'miss' ? ' me' : '') },
        h('span', { class: 'dot', style: 'background:' + P(e.by).color }),
        h('span', null, by + ' → ' + sea + ', ' + e.at + ': ', h('b', null, res)));
    }

    function renderTurn() {
      TD.clear(root);
      const me = S.turn, p = P(me);
      const opps = opponents(me);
      let target = opps.includes(S.aim[me]) ? S.aim[me] : opps.find((i) => i === nextAlive(me)) ?? opps[0];
      const helper = () => helperOn(p);

      const banner = TD.turnBanner();
      const play = h('div', { class: 'sb-play' });
      root.appendChild(banner);
      root.appendChild(play);

      // shots since my last turn (up to one per other player)
      const recent = [];
      for (let k = S.log.length - 1; k >= 0 && recent.length < S.players.length - 1; k--) {
        if (S.log[k].by === me) break;
        recent.unshift(S.log[k]);
      }
      const lastAtMe = recent.filter((e) => e.t === me).pop();
      let peek = false;

      function paint() {
        TD.clear(play);
        banner.set(p, p.name + ': fire at ' + P(target).name + "'s sea");
        const info = h('div', { class: 'sb-info' });
        if (opps.length > 1) {
          play.appendChild(h('div', { class: 'seg sb-tabs' }, opps.map((i) => h('button', {
            class: 'seg-btn' + (i === target ? ' on' : ''), style: '--pc:' + P(i).color,
            onclick: () => { target = i; S.aim[me] = i; save(); TD.beep('tick'); paint(); },
          }, h('span', { class: 'dot', style: 'background:' + P(i).color }), ' ' + P(i).name))));
        }
        info.appendChild(h('div', { class: 'sb-target-head' },
          h('b', null, P(target).name + "'s boats"), fleetChips(target)));
        info.appendChild(h('p', { class: 'muted small sb-howto' }, 'Say the square out loud, like "C4", then tap it to fire.'));
        if (recent.length) info.appendChild(h('div', { class: 'sb-log' }, h('div', { class: 'sb-label' }, 'Since your last turn'), recent.map(logLine)));
        info.appendChild(h('button', {
          class: 'btn ghost sb-helper' + (helper() ? ' on' : ''),
          onclick: () => { setHelper(p, !helper()); TD.beep('tick'); paint(); },
        }, '🔍 Helper dots: ' + (helper() ? 'on' : 'off')));

        const own = h('div', { class: 'sb-own' + (peek ? ' peek' : '') },
          h('div', { class: 'sb-label' }, 'Your sea (' + afloat(me) + ' afloat)'),
          peek ? grid(me, 'own', { cls: 'sb-small', last: lastAtMe ? lastAtMe.rc : null })
            : h('div', { class: 'sb-hidden-sea' }, h('span', null, '🙈'), h('span', { class: 'small' }, 'Hidden')),
          h('button', {
            class: 'btn ghost sb-peek' + (peek ? ' on' : ''),
            onclick: () => { peek = !peek; TD.beep('tick'); paint(); },
          }, peek ? 'Hide my boats' : '🙈 Peek at my boats'),
          peek ? h('div', { class: 'muted small sb-peeknote' }, 'Everyone else, look away.') : null);

        const big = h('div', { class: 'sb-bigwrap' },
          grid(target, 'target', { cls: 'sb-big', helper: helper(), onTap: (r, c) => fire(target, r, c) }));

        play.appendChild(own);
        play.appendChild(info);
        play.appendChild(big);
      }
      paint();
    }

    function fire(t, r, c) {
      if (S.pending || S.shots[t][idx(r, c)]) return;
      const me = S.turn;
      const si = occ(t)[idx(r, c)];
      S.shots[t][idx(r, c)] = [me, si >= 0 ? 1 : 0];
      S.shotCount++;
      let res = 'miss';
      if (si >= 0) res = isSunk(t, si) ? 'sunk' : 'hit';
      const knockedOut = res === 'sunk' && isOut(t);
      const e = { by: me, t, rc: [r, c], at: coord(r, c), res, ship: si >= 0 ? SHIPS[si].name : null };
      S.log.push(e);
      if (S.log.length > 12) S.log.shift();
      S.pending = { e, knockedOut };
      const left = alivePlayers();
      if (left.length === 1) { S.phase = 'over'; S.winner = left[0]; }
      save();
      TD.beep(res === 'miss' ? 'bad' : res === 'hit' ? 'good' : 'done');
      showResult();
    }

    function showResult() {
      const { e, knockedOut } = S.pending;
      const shooter = P(e.by), tp = P(e.t);
      TD.clear(root);
      let emoji = '💦', title = 'Splash', sub = e.at + ' was empty water.';
      if (e.res === 'hit') { emoji = '💥'; title = 'Hit'; sub = e.at + ' hit one of ' + tp.name + "'s boats."; }
      if (e.res === 'sunk') {
        emoji = '🌊'; title = 'You sank ' + tp.name + "'s " + e.ship;
        sub = 'That was the last square of the ' + e.ship + '.';
        if (knockedOut) sub = tp.name + ' has no boats left and is out.';
      }
      const over = S.phase === 'over';
      let armed = false;
      const undoBtn = h('button', { class: 'btn ghost sb-undo', onclick: () => {
        if (!armed) { armed = true; undoBtn.textContent = 'Tap again to undo the shot at ' + e.at; return; }
        const [r, c] = e.rc;
        S.shots[e.t][idx(r, c)] = null;
        S.shotCount--; S.log.pop(); S.pending = null; S.phase = 'play'; S.winner = -1; S.turn = e.by;
        save(); TD.beep('tick'); renderTurn();
      } }, '↩ Undo this shot');
      const ov = h('div', { class: 'sb-result r-' + e.res, style: '--pc:' + shooter.color },
        h('div', { class: 'sb-result-in' },
          h('div', { class: 'sb-result-emoji' }, emoji),
          h('h2', null, title),
          h('p', null, sub),
          h('div', { class: 'sb-result-grid' }, grid(e.t, 'target', { cls: 'sb-mid', last: e.rc })),
          h('button', { class: 'btn big', onclick: next }, over ? 'See who won' : 'Done, pass on'),
          undoBtn));
      root.appendChild(ov);

      function next() {
        S.pending = null;
        if (over) { TD.store.del(KEY); renderOver(); return; }
        S.turn = nextAlive(S.turn);
        save();
        goTurn();
      }
    }

    function renderOver() {
      TD.clear(root);
      const w = P(S.winner);
      const banner = TD.turnBanner();
      banner.set(w, w.name + "'s fleet is the last one afloat");
      root.appendChild(banner);
      root.appendChild(h('div', { class: 'sb-reveal' }, S.players.map((p, i) => h('div', { class: 'sb-reveal-one card' },
        h('div', { class: 'sb-reveal-name' }, h('span', { class: 'dot', style: 'background:' + p.color }), ' ' + p.name, i === S.winner ? ' 🏆' : ''),
        grid(i, 'reveal', { cls: 'sb-rev' }),
        h('div', { class: 'muted small' }, afloat(i) + ' of 4 boats afloat')))));
      const players = S.players;
      root.appendChild(h('div', { class: 'game-over mt' },
        h('p', { class: 'muted' }, S.shotCount + ' shots fired in this game.'),
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => startNew(players.slice(1).concat(players[0])) }, 'Play again'),
          h('button', { class: 'btn ghost', onclick: () => { S = null; setup(); } }, 'Change players'))));
      TD.gameOver({ title: w.name + ' wins!', sub: 'The last fleet afloat, after ' + S.shotCount + ' shots.', color: w.color });
    }

    function injectCss() {
      if (document.getElementById('css-seabattle')) return;
      const css = `
.game-seabattle .sb-wait { max-width: 520px; margin: 40px auto; }
.game-seabattle .sb-wait-emoji { font-size: 3.5rem; }
.game-seabattle .sb-resume { max-width: 520px; margin-left: auto; margin-right: auto; }
.game-seabattle .sb-grid {
  display: grid; grid-template-columns: 6% repeat(8, 1fr); gap: 2px; padding: 1.6cqw 1.6cqw 1.6cqw .6cqw;
  background: linear-gradient(160deg, #2f7c99, #1f5d75 60%, #194d61); border-radius: 14px;
  box-shadow: 0 5px 0 #163a47, 0 10px 18px rgba(22,58,71,.25), inset 0 2px 0 rgba(255,255,255,.18);
  container-type: inline-size; touch-action: manipulation; position: relative;
}
.game-seabattle .sb-lab { color: #d8eef5; font-weight: 800; font-size: 3.8cqw; display: flex; align-items: center; justify-content: center; }
.game-seabattle .sb-cell {
  aspect-ratio: 1; border: 0; border-radius: 4px; padding: 0; min-width: 0; position: relative;
  background:
    radial-gradient(120% 60% at 30% 25%, rgba(255,255,255,.55), rgba(255,255,255,0) 60%),
    linear-gradient(165deg, #d9f0f6, #b3dbe8);
  box-shadow: inset 0 -2px 0 rgba(31,93,117,.18);
}
.game-seabattle button.sb-cell.tap:active { background: #fff1b8; }
.game-seabattle .sb-cell.hint::after {
  content: ''; position: absolute; left: 39%; top: 39%; width: 22%; height: 22%; border-radius: 50%;
  background: #1f5d75; opacity: .35;
}
.game-seabattle .sb-ship {
  pointer-events: none; z-index: 1; margin: 1cqw .9cqw; position: relative;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 .8cqw 1cqw rgba(10,40,55,.45), inset 0 .5cqw 0 rgba(255,255,255,.45), inset 0 -.6cqw 0 rgba(0,0,0,.18);
  transition: transform .2s, filter .3s;
}
.game-seabattle .sb-ship.h {
  border-radius: 50% 18% 18% 50% / 50% 40% 40% 50%;
  background: linear-gradient(180deg, color-mix(in srgb, var(--sc) 55%, white), var(--sc) 45%, color-mix(in srgb, var(--sc) 70%, #3b2a00));
}
.game-seabattle .sb-ship.v {
  border-radius: 50% 50% 40% 40% / 50% 50% 18% 18%;
  background: linear-gradient(90deg, color-mix(in srgb, var(--sc) 55%, white), var(--sc) 45%, color-mix(in srgb, var(--sc) 70%, #3b2a00));
}
.game-seabattle .sb-ship::after {
  content: ''; position: absolute; border-radius: 1.2cqw; background: rgba(255,255,255,.35);
  box-shadow: inset 0 0 0 .3cqw rgba(0,0,0,.08);
}
.game-seabattle .sb-ship.h::after { left: 30%; right: 18%; top: 30%; bottom: 30%; }
.game-seabattle .sb-ship.v::after { top: 30%; bottom: 18%; left: 30%; right: 30%; }
.game-seabattle .sb-ship-ico { position: relative; z-index: 1; font-size: 5.5cqw; line-height: 1; filter: drop-shadow(0 1px 0 rgba(255,255,255,.6)); }
.game-seabattle .sb-ship.sunk { filter: saturate(.35) brightness(.72); }
.game-seabattle .sb-ship.picked { transform: translateY(-.8cqw) scale(1.03); box-shadow: 0 0 0 .7cqw #fff, 0 0 0 1.2cqw #23303a, 0 1.6cqw 2cqw rgba(10,40,55,.5); }
.game-seabattle .sb-mark { pointer-events: none; z-index: 2; display: flex; align-items: center; justify-content: center; position: relative; }
.game-seabattle .sb-mark i { display: block; border-radius: 50%; }
.game-seabattle .sb-mark.miss i {
  width: 50%; height: 50%; background: radial-gradient(circle, #2f7c99 0 26%, #fff 29% 52%, #7fc3d9 55% 100%);
  box-shadow: 0 0 0 .4cqw rgba(255,255,255,.9), 0 .3cqw .6cqw rgba(10,40,55,.3);
}
.game-seabattle .sb-mark.hit i {
  width: 66%; height: 66%;
  background: radial-gradient(circle at 38% 34%, #ffe08a 0 14%, #f29a3a 32%, #e4572e 58%, #a3261b 100%);
  box-shadow: 0 .4cqw .8cqw rgba(120,20,10,.5), 0 0 0 .35cqw rgba(255,255,255,.85);
}
.game-seabattle .sb-mark.hit i::after { content: '✖'; display: flex; align-items: center; justify-content: center; height: 100%; color: #fff; font-weight: 900; font-size: 4.4cqw; line-height: 1; }
.game-seabattle .sb-mark::before {
  content: ''; position: absolute; left: 22%; right: 22%; bottom: 4%; height: 9%; border-radius: 9px; background: var(--by, transparent);
}
.game-seabattle .sb-mark.last i { animation: sb-pop .45s cubic-bezier(.3,1.6,.5,1) both; }
.game-seabattle .sb-mark.last::after {
  content: ''; position: absolute; inset: -6%; border-radius: 8px; border: .7cqw solid #f2b632;
  animation: sb-ring 1.2s ease-out both;
}
@keyframes sb-pop { 0% { transform: scale(.1); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
@keyframes sb-ring { 0% { transform: scale(1.6); opacity: 0; } 40% { opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
.game-seabattle .sb-big { width: min(calc(100vw - 32px), calc(100vh - 420px), 640px); width: min(calc(100vw - 32px), calc(100dvh - 420px), 640px); }
.game-seabattle .sb-small { width: min(38vw, 240px); }
.game-seabattle .sb-mid { width: min(78vw, 46vh, 340px); }
.game-seabattle .sb-rev { width: 100%; }
.game-seabattle .sb-bigwrap { display: flex; justify-content: center; }

.game-seabattle .sb-play { display: grid; gap: 10px 12px; align-items: start; grid-template-columns: auto minmax(0, 1fr); grid-template-areas: "own info" "tabs tabs" "big big"; }
.game-seabattle .sb-play > .sb-tabs { grid-area: tabs; }
.game-seabattle .sb-own { grid-area: own; }
.game-seabattle .sb-info { grid-area: info; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.game-seabattle .sb-play .sb-bigwrap { grid-area: big; }
.game-seabattle .sb-label { font-weight: 800; font-size: .85rem; color: var(--muted); margin-bottom: 2px; }
.game-seabattle .sb-tabs { display: flex; flex-wrap: wrap; }
.game-seabattle .sb-tabs .seg-btn { flex: 1 1 120px; min-width: 0; padding: 8px 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.game-seabattle .sb-tabs .seg-btn.on { box-shadow: 0 0 0 3px var(--pc); }
.game-seabattle .sb-target-head { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.game-seabattle .sb-chips { display: flex; gap: 4px; flex-wrap: wrap; }
.game-seabattle .sb-chip { background: #fff; border: 2px solid var(--line); border-radius: 10px; padding: 2px 6px; font-size: .95rem; white-space: nowrap; }
.game-seabattle .sb-chip.gone { opacity: .45; text-decoration: line-through; background: #eee; }
.game-seabattle .sb-len { font-size: .7rem; font-weight: 800; color: var(--muted); margin-left: 2px; vertical-align: super; }
.game-seabattle .sb-log { background: #fff; border: 2px solid var(--line); border-radius: 12px; padding: 6px 10px; font-size: .9rem; }
.game-seabattle .sb-logline { display: flex; gap: 6px; align-items: baseline; line-height: 1.3; }
.game-seabattle .sb-logline + .sb-logline { margin-top: 4px; }
.game-seabattle .sb-logline .dot { width: 12px; height: 12px; flex: none; }
.game-seabattle .sb-logline.me b { color: #b3261e; }
.game-seabattle .sb-own { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
.game-seabattle .sb-hidden-sea { width: min(38vw, 240px); aspect-ratio: 1; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  background: repeating-linear-gradient(135deg, #2f7c99 0 10px, #2a7390 10px 20px); color: #d8eef5; font-weight: 800; font-size: 2.2rem;
  box-shadow: 0 5px 0 #163a47, inset 0 2px 0 rgba(255,255,255,.18); }
.game-seabattle .sb-hidden-sea .small { font-size: .85rem; }
.game-seabattle .sb-peek { min-height: 44px; padding: 6px 12px; font-size: .9rem; }
.game-seabattle .sb-peek.on { background: #23303a; color: #fff; border-color: #23303a; }
.game-seabattle .sb-peeknote { font-weight: 700; }
.game-seabattle .sb-helper { min-height: 44px; padding: 6px 12px; font-size: .9rem; align-self: flex-start; }
.game-seabattle .sb-helper.on { background: #fff4c9; border-color: #d9b14a; box-shadow: 0 3px 0 #d9b14a; }

.game-seabattle .sb-place { display: grid; gap: 12px; grid-template-columns: 1fr; }
.game-seabattle .sb-place .sb-big { width: min(calc(100vw - 32px), calc(100vh - 470px), 640px); width: min(calc(100vw - 32px), calc(100dvh - 470px), 640px); }
.game-seabattle .sb-controls { display: flex; flex-direction: column; gap: 10px; max-width: 640px; width: 100%; margin: 0 auto; }
.game-seabattle .sb-shiplist { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.game-seabattle .sb-shipbtn {
  display: flex; align-items: center; gap: 8px; min-height: 52px; padding: 6px 10px; text-align: left;
  border: 3px solid var(--line); border-radius: 14px; background: #fff; font-weight: 800;
}
.game-seabattle .sb-shipbtn.on { border-color: #23303a; background: color-mix(in srgb, var(--sc) 30%, white); }
.game-seabattle .sb-shipbtn.done:not(.on) { opacity: .7; }
.game-seabattle .sb-ico { font-size: 1.5rem; }
.game-seabattle .sb-nm { display: flex; flex-direction: column; line-height: 1.1; flex: 1; font-size: .95rem; }
.game-seabattle .sb-boxes { color: var(--sc); font-size: .8rem; letter-spacing: 1px; }
.game-seabattle .sb-tick { color: #2a9d8f; font-size: 1.2rem; }
.game-seabattle .sb-msg { font-weight: 700; min-height: 1.5em; font-size: .95rem; }
.game-seabattle .sb-btnrow { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 8px; }
.game-seabattle .sb-btnrow .btn { padding: 8px 8px; }

.game-seabattle .sb-result {
  position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center;
  background: color-mix(in srgb, var(--pc) 85%, black 10%); color: #fff; text-align: center; padding: 20px; overflow-y: auto;
}
.game-seabattle .sb-result.r-miss { background: #2c6e8a; }
.game-seabattle .sb-result-in { display: flex; flex-direction: column; align-items: center; gap: 10px; max-width: 520px; }
.game-seabattle .sb-result-emoji { font-size: 4rem; line-height: 1; }
.game-seabattle .sb-result h2 { font-size: 2.2rem; margin: 0; }
.game-seabattle .sb-result .sb-undo { background: transparent; color: #fff; border-color: rgba(255,255,255,.6); box-shadow: none; font-size: .95rem; min-height: 44px; }
.game-seabattle .sb-result .btn:not(.sb-undo) { background: #fff; color: var(--ink); border-color: #fff; box-shadow: 0 4px 0 rgba(0,0,0,.25); }

.game-seabattle .sb-reveal { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
.game-seabattle .sb-reveal-one { display: flex; flex-direction: column; gap: 8px; margin: 0 !important; padding: 12px; }
.game-seabattle .sb-reveal-name { font-weight: 800; font-size: 1.1rem; display: flex; align-items: center; gap: 4px; }

@media (min-aspect-ratio: 5/4) {
  .game-seabattle .sb-play { grid-template-columns: auto minmax(220px, 340px); grid-template-rows: auto auto 1fr; grid-template-areas: "big tabs" "big info" "big own"; justify-content: center; }
  .game-seabattle .sb-big { width: min(calc(100vh - 175px), calc(100vw - 400px), 660px); width: min(calc(100dvh - 175px), calc(100vw - 400px), 660px); }
  .game-seabattle .sb-small, .game-seabattle .sb-hidden-sea { width: min(220px, 100%); }
  .game-seabattle .sb-hidden-sea { aspect-ratio: auto; height: 120px; }
  .game-seabattle .sb-place { grid-template-columns: auto minmax(260px, 380px); justify-content: center; align-items: start; }
  .game-seabattle .sb-place .sb-big { width: min(calc(100vh - 150px), calc(100vw - 440px), 640px); width: min(calc(100dvh - 150px), calc(100vw - 440px), 640px); }
}
@media (max-width: 520px) {
  .game-seabattle .sb-btnrow .btn { font-size: .9rem; }
  .game-seabattle .sb-shipbtn { min-height: 48px; }
  .game-seabattle .sb-tabs .seg-btn { font-size: .9rem; padding: 6px 6px; }
  .game-seabattle .sb-play .sb-info { font-size: .95rem; gap: 6px; }
  .game-seabattle .sb-howto { display: none; }
  .game-seabattle .sb-log { font-size: .85rem; padding: 4px 8px; }
  .game-seabattle .sb-chip { font-size: .85rem; padding: 1px 4px; }
}`;
      document.head.appendChild(h('style', { id: 'css-seabattle' }, css));
    }

    setup();
    return () => { alive = false; };
  },
});
