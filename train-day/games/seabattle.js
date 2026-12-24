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
    <h3>Goal</h3>
    <p class="goal">Sink every boat on the other seas before yours are sunk.</p>
    <h3>Setting up</h3>
    <p>2 or 3 players share this iPad. Each player hides 4 boats on a secret sea.</p>
    <p><b>Face to face</b> (2 players): lay the iPad flat between you. Each half of the screen faces its player. You both hide your boats at the same time. Eyes on your own side! <b>Pass the iPad</b>: take turns hiding while everyone else looks away.</p>
    <ol>
      <li>Tap a boat in the list. Then tap a square on your sea.</li>
      <li>Hold your finger down to see the boat first. Green fits. Red has no room.</li>
      <li>To turn a boat, tap it again. It turns around the square you tap. <b>↻ Turn</b> also works.</li>
      <li>To move a boat, tap it, then tap a new square. <b>🎲 Random</b> places all four for you.</li>
      <li>Press <b>Ready</b> and pass the iPad on.</li>
    </ol>
    ${SB_RULES.placing}
    <h3>On your turn</h3>
    <ol>
      <li>The big sea is the one you fire at. With 3 players, tap a name in the fleet strip to choose whose sea.</li>
      <li>Say a square out loud, like "C4". Tap it to aim. A crosshair appears.</li>
      <li>Tap <b>🔥 Fire</b>, or tap the same square again.</li>
      <li>Read the result out loud. <b>Splash</b> is water. <b>Hit</b> is a boat. <b>Sunk</b> means every square of that boat is hit.</li>
      <li>Tap <b>Done, pass on</b>. Fired at the wrong square? Tap <b>↶ Take back</b> first.</li>
    </ol>
    <p>Face to face: only the player whose turn it is can tap. A shell flies over the middle, and both halves show the result. The turn then passes by itself. Your fleet turns red where it is hit.</p>
    <p>The fleet strip shows every player's 4 boats. A sunk boat turns dark. 🎯 counts shots fired, 💥 counts hits.</p>
    <p>Everyone can watch your turn. Your own boats stay covered. To check them, say "look away" and hold down <b>🙈 Hold to peek</b>. They hide again when you let go.</p>
    <h3>How to win</h3>
    <p class="win">All your boats sunk? You are out. The last player with a boat wins.</p>
    <h3>Picture</h3>
    ${SB_RULES.reading}
    <p>White rings at B2 and E5 are splashes. The red mark at D3 is a hit. The faint dots around it are helper dots. The boat must go on into one of them. The dark canoe at A6 and B6 is sunk.</p>
    <hr>
    <h3>Tips</h3>
    <ul>
      <li>After a hit, try the squares above, below, left and right.</li>
      <li>Boats are straight. Two hits side by side show which way it lies.</li>
      <li>The smallest boat is 2 long. Fire at every other square, like a chessboard, to find them all.</li>
      <li>Spread your own boats out. Don't line them all along the edge.</li>
    </ul>
    <h3>Helper dots</h3>
    <p><b>🔍 Helper dots</b> puts faint dots next to each hit. Each player turns it on or off. It starts on for Shakti.</p>
    <h3>Playing an adult vs a child</h3>
    <p>Turn helper dots on for the child. Let her go first. For more help, the adult uses Random and keeps it. The child chooses every boat's place.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>A hit earns one more shot straight away. Faster or less fair?</li>
      <li>Play on paper with a 10×10 sea and a fifth boat. Which is more fun?</li>
    </ul>
    <h3>Fun fact</h3>
    <p>Families played this with pencil and squared paper long before computers. Draw two 8×8 grids: one for your boats, one for your shots.</p>
    <h3>First game?</h3>
    <p>Press <b>🧭 Show me how</b> on the setup screen. It walks you through hiding one boat and firing one shot.</p>
    <h3>Saving</h3>
    <p>The game saves after every shot. Close the app and press <b>Continue</b> later.</p>`,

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
    // Guided turns: one for hiding boats, one for the first shot. "Show me how" on setup runs both in the next game.
    const G_PLACE = 'seabattle', G_FIRE = 'seabattle-fire';
    const SKEY = 'seabattle:sit';
    const sitPick = () => (TD.store.get(SKEY, 'face') === 'pass' ? 'pass' : 'face');
    const forceGuide = new Set();
    let offerCard = null;
    const dropOffer = () => { if (offerCard) { offerCard.remove(); offerCard = null; } };
    function maybeGuide(id, steps) {
      dropOffer();
      if (forceGuide.has(id)) { forceGuide.delete(id); TD.guide(steps(), { id }); return; }
      offerCard = TD.offerGuide(id, () => { offerCard = null; TD.guide(steps(), { id }); }) || null;
    }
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
    // A boat is sunk when every one of its squares has been fired at. Boats never overlap, so each square
    // belongs to one boat only, and a square can be fired at once only.
    const isSunk = (p, i) => S.fleets[p][i].every(([r, c]) => !!S.shots[p][idx(r, c)]);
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
    // shots fired and hits scored by player p, on every other sea
    function stats(p) {
      let shots = 0, hits = 0;
      S.shots.forEach((sea) => sea.forEach((sh) => { if (sh && sh[0] === p) { shots++; if (sh[1]) hits++; } }));
      return { shots, hits };
    }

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
    // Turn boat t around the square (pr, pc), which stays inside the boat. Tries the same spot along the boat
    // first, then slides it (still covering that square) until it fits. Returns the new place or null.
    function turnAround(draft, t, pr, pc) {
      const d = draft[t], len = SHIPS[t].len;
      const cells = cellsOf(d, len);
      let k = cells.findIndex(([a, b]) => a === pr && b === pc);
      if (k < 0) k = 0;
      const [r0, c0] = cells[k];
      const order = [k];
      for (let s = 1; s < len; s++) { if (k + s < len) order.push(k + s); if (k - s >= 0) order.push(k - s); }
      for (const j of order) {
        const pl = d.v ? { v: false, r: r0, c: c0 - j } : { v: true, r: r0 - j, c: c0 };
        if (fits(draft, t, pl)) return pl;
      }
      return null;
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
    // drawSea({ cls, ships: [{ si, cells, sunk, picked }], shots: Array(64), onTap(r,c), tapAll, hint: Set,
    //           last: [r,c], aim: cell index, aimColor, byColor })
    // Water cells are the tap targets; boats and shot marks are layered on top as spanning grid items.
    const placeAtGrid = (el, r, c, rs, cs) => { el.style.gridRow = (r + 2) + ' / span ' + (rs || 1); el.style.gridColumn = (c + 2) + ' / span ' + (cs || 1); return el; };
    function drawSea(o) {
      const g = h('div', { class: 'sb-grid ' + (o.cls || '') });
      const at = placeAtGrid;
      const lab = (t, r, c) => { const e = h('div', { class: 'sb-lab' }, t); e.style.gridRow = String(r); e.style.gridColumn = String(c); return e; };
      for (let c = 0; c < N; c++) g.appendChild(lab(COLS[c], 1, c + 2));
      for (let r = 0; r < N; r++) g.appendChild(lab(String(r + 1), r + 2, 1));
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const k = idx(r, c), sh = o.shots[k];
        const tap = o.onTap && (!sh || o.tapAll);
        g.appendChild(at(h(tap ? 'button' : 'div', {
          class: 'sb-cell' + (tap && !sh ? ' tap' : '') + (o.hint && o.hint.has(k) ? ' hint' : '') + (o.aim === k ? ' aimed' : ''),
          'aria-label': coord(r, c), 'data-rc': String(k),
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
        }, h('span', { class: 'sb-ship-ico' }, SHIPS[sp.si].icon),
          // the boat that Turn (or tapping it again) would turn wears a ↻ badge
          sp.turnable ? h('span', { class: 'sb-turnbadge', 'aria-hidden': 'true' }, '↻') : null), r, c, v ? len : 1, v ? 1 : len));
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
      if (o.aim != null && o.aim >= 0) {
        g.appendChild(at(h('div', { class: 'sb-aim', style: '--ac:' + (o.aimColor || '#e4572e'), 'aria-hidden': 'true' }),
          Math.floor(o.aim / N), o.aim % N));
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
        cls: opts.cls, ships, shots: S.shots[p], onTap: opts.onTap, tapAll: opts.tapAll, hint, last: opts.last,
        aim: opts.aim, aimColor: opts.aimColor, byColor: mode !== 'own' && S.players.length > 2,
      });
    }

    // One row of the fleet strip: name, the 4 boats as silhouettes in the player's colour (dark once sunk),
    // and shots fired / hits scored. role: 'firing' | 'target' | 'wait'. onPick makes the row a button.
    function fleetRow(p, role, onPick) {
      const st = stats(p), out = isOut(p);
      const tag = role === 'firing' ? '🎯 firing' : role === 'target' ? 'target' : out ? 'out' : '';
      return h(onPick ? 'button' : 'div', {
        class: 'sb-fl ' + (role || '') + (out ? ' out' : ''), style: '--pc:' + P(p).color, onclick: onPick || null,
        'aria-label': onPick ? 'Fire at ' + P(p).name + "'s sea" : null,
      },
        h('span', { class: 'sb-fl-name' }, h('span', { class: 'dot', style: 'background:' + P(p).color }), h('span', null, P(p).name)),
        h('span', { class: 'sb-fl-boats', title: afloat(p) + ' of 4 boats afloat' }, S.fleets[p].map((_, i) => h('span', {
          class: 'sb-sil' + (isSunk(p, i) ? ' sunk' : ''), style: '--len:' + SHIPS[i].len,
          title: SHIPS[i].label + (isSunk(p, i) ? ', sunk' : ''),
        }))),
        h('span', { class: 'sb-fl-stat' }, '🎯 ' + st.shots, h('small', null, ' shots'), ' · 💥 ' + st.hits, h('small', null, ' hits')),
        tag ? h('span', { class: 'sb-fl-tag' }, tag) : null);
    }

    function waiting(text) {
      TD.clear(root);
      root.appendChild(h('div', { class: 'card center sb-wait' },
        h('div', { class: 'sb-wait-emoji' }, '🚢'), h('p', null, text)));
    }

    // ---------- setup ----------
    function setup() {
      alive = true; FF = null;
      dropOffer();
      TD.clear(root);
      const saved = TD.store.get(KEY, null);
      if (saved && saved.v === 1 && (saved.phase !== 'over' || saved.pending) && Array.isArray(saved.players)) {
        const where = saved.phase === 'place' ? 'hiding boats' : 'shot ' + saved.shotCount;
        root.appendChild(h('div', { class: 'card sb-resume mb' },
          h('h2', null, 'A game is saved'),
          h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + ' · ' + where),
          h('div', { class: 'row mt' },
            h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue' + (saved.face ? ' (face to face)' : '')),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game'))));
      }
      const showMe = h('button', { class: 'btn ghost sb-showme' }, '🧭 Show me how');
      const showNote = h('p', { class: 'muted small sb-shownote' }, 'A guided turn walks you through hiding a boat and firing a shot.');
      showMe.onclick = () => {
        const on = !forceGuide.size;
        forceGuide.clear();
        if (on) { forceGuide.add(G_PLACE); forceGuide.add(G_FIRE); }
        showMe.classList.toggle('on', on);
        showMe.textContent = on ? '🧭 Show me how: on' : '🧭 Show me how';
        showNote.textContent = on ? 'The guided turn starts when you hide your boats.' : 'A guided turn walks you through hiding a boat and firing a shot.';
        TD.beep('tick');
      };
      // How are you sitting? Face to face (2 players, iPad flat between them) or pass the iPad (2 or 3 players).
      const sitSeg = h('div', { class: 'seg' });
      const drawSit = () => {
        TD.clear(sitSeg);
        [['face', 'Face to face'], ['pass', 'Pass the iPad']].forEach(([v, label]) => sitSeg.appendChild(h('button', {
          class: 'seg-btn' + (sitPick() === v ? ' on' : ''), onclick: () => { TD.store.set(SKEY, v); TD.beep('tick'); drawSit(); },
        }, label)));
      };
      drawSit();
      TD.playerSetup(root, {
        id: 'seabattle', min: 2, max: 3, title: "Who's playing Sea Battle?", startLabel: 'Hide the boats',
        extra: h('div', null,
          h('h3', { class: 'mt' }, 'How are you sitting?'), sitSeg,
          h('p', { class: 'muted small mt' }, 'Face to face: lay the iPad flat between 2 players. Each half of the screen faces its player. No passing. Pass the iPad: for 3 players, or sitting side by side.'),
          h('p', { class: 'muted small' }, 'Each player hides a ferry, a speedboat, a fishing boat and a canoe. Starting a new game replaces any saved game.'),
          h('div', { class: 'row sb-showrow' }, showMe, showNote)),
      }, (ps) => startNew(ps));
    }

    function startNew(players, face) {
      const ff = players.length === 2 && (face == null ? sitPick() === 'face' : !!face);
      S = {
        v: 1, players, phase: 'place', placeIdx: 0, draft: [],
        fleets: players.map(() => []), shots: players.map(() => Array(N * N).fill(null)),
        turn: 0, aim: players.map(() => -1), log: [], shotCount: 0, pending: null, winner: -1,
      };
      if (ff) { S.face = true; S.drafts = [[], []]; S.ready = [false, false]; }
      save();
      if (ff) renderFace(); else goPlace();
    }

    function resume() {
      if (S.face) { renderFace(); return; }
      if (S.phase === 'place') goPlace();
      else if (S.pending) showResult();
      else goTurn();
    }

    // ---------- placement ----------
    async function goPlace() {
      dropOffer();
      const p = P(S.placeIdx);
      waiting(p.name + ' is hiding boats.');
      await TD.passTo(p, 'Time to hide your boats. Everyone else, look away.');
      if (!alive) return;
      renderPlace();
    }

    // One player's boat-placing tools, used by the pass-the-iPad screen and by each face-to-face half.
    // draft: array of { r, c, v } per ship (edited in place). repaint(): redraw the screen that shows it.
    function makePlacer(draft, repaint) {
      const st = { sel: SHIPS.findIndex((_, i) => !draft[i]), vert: false, last: -1, ghost: null,
        msg: 'Tap a boat, then tap a square on your sea. Hold to see it first.' };
      const turnableNow = () => ((st.sel >= 0 && draft[st.sel]) ? st.sel : (st.last >= 0 && draft[st.last] ? st.last : -1));
      const occDraft = () => {
        const o = Array(N * N).fill(-1);
        draft.forEach((d, i) => { if (d) cellsOf(d, SHIPS[i].len).forEach(([a, b]) => { o[idx(a, b)] = i; }); });
        return o;
      };
      // What a tap on (r, c) would do, as a boat outline: green if it fits, red if not. null: nothing to show.
      function previewAt(r, c) {
        const here = occDraft()[idx(r, c)];
        if (here >= 0 && here === turnableNow()) {
          const pl = turnAround(draft, here, r, c);
          if (pl) return { si: here, pl, ok: true };
          const len = SHIPS[here].len;
          return { si: here, ok: false, pl: draft[here].v ? { v: false, r, c: Math.min(c, N - len) } : { v: true, r: Math.min(r, N - len), c } };
        }
        if (here >= 0 || st.sel < 0) return null;
        const pl = clampPl(r, c, st.vert, SHIPS[st.sel].len);
        return { si: st.sel, pl, ok: fits(draft, st.sel, pl) };
      }
      function placeAt(r, c) {
        st.ghost = null;
        const here = occDraft()[idx(r, c)];
        if (here >= 0 && here === turnableNow()) { turn(here, r, c); return; } // tap the boat with ↻ again to turn it
        if (here >= 0 && here !== st.sel) { // pick up a placed boat
          st.sel = here; st.vert = draft[here].v; st.last = here;
          st.msg = 'Picked up the ' + SHIPS[here].name + '. Tap it again to turn it ↻, or tap a new square to move it.';
          TD.beep('tick'); repaint(); return;
        }
        if (st.sel < 0) { st.msg = 'All four boats are on your sea. Tap a boat to move or turn it, or press Ready.'; TD.beep('bad'); repaint(); return; }
        const pl = clampPl(r, c, st.vert, SHIPS[st.sel].len);
        if (!fits(draft, st.sel, pl)) {
          st.ghost = { si: st.sel, pl };
          st.msg = 'No room: the red outline overlaps another boat. Try another square.';
          TD.beep('bad'); repaint(); return;
        }
        draft[st.sel] = pl; TD.beep('tick'); st.last = st.sel;
        const nxt = SHIPS.findIndex((_, i) => !draft[i]);
        st.sel = nxt;
        st.msg = (nxt >= 0 ? 'To turn the ' + SHIPS[st.last].name + ', tap it again. Or tap a square for the ' + SHIPS[nxt].name + '.'
          : 'All four boats are hidden. Tap a boat with ↻ to turn it, or press Ready.');
        save(); repaint();
      }
      function turn(target, pr, pc) {
        // Turn the boat tapped (around the tapped square), else the picked boat if it is on the sea, else the one
        // just placed (around its first square).
        st.ghost = null;
        const t = typeof target === 'number' ? target : turnableNow();
        if (t >= 0) {
          const d = draft[t];
          const pl = pr == null ? turnAround(draft, t, d.r, d.c) : turnAround(draft, t, pr, pc);
          if (pl) { draft[t] = pl; st.vert = pl.v; save(); st.msg = 'Turned the ' + SHIPS[t].name + (pl.v ? ' to go down.' : ' to go across.'); TD.beep('tick'); }
          else { st.msg = 'No room to turn the ' + SHIPS[t].name + ' here. Move it first.'; TD.beep('bad'); }
        } else { st.vert = !st.vert; st.msg = 'Boats will now go ' + (st.vert ? 'down.' : 'across.'); TD.beep('tick'); }
        repaint();
      }
      function sea(cls) {
        const turnable = turnableNow();
        let upAt = 0; // a drag that ended on another square already placed the boat; ignore the click that follows
        const g = drawSea({
          cls, shots: Array(N * N).fill(null), onTap: (r, c) => { if (Date.now() - upAt > 400) placeAt(r, c); },
          ships: draft.map((d, si) => (d ? { si, cells: cellsOf(d, SHIPS[si].len), picked: si === st.sel, turnable: si === turnable } : null)).filter(Boolean),
        });
        g.classList.add('sb-placing');
        // Preview outline: shown while a finger is down (and follows it), or under a mouse pointer.
        let pvEl = null;
        const outline = (pv, extra) => {
          const len = SHIPS[pv.si].len;
          return placeAtGrid(h('div', { class: 'sb-prev ' + (pv.ok ? 'ok' : 'bad') + (extra || ''), 'aria-hidden': 'true' }),
            pv.pl.r, pv.pl.c, pv.pl.v ? len : 1, pv.pl.v ? 1 : len);
        };
        const showPv = (k) => {
          if (pvEl) { pvEl.remove(); pvEl = null; }
          if (k == null) return;
          const pv = previewAt(Math.floor(k / N), k % N);
          if (pv) { pvEl = outline(pv); g.appendChild(pvEl); }
        };
        if (st.ghost) g.appendChild(outline({ si: st.ghost.si, pl: st.ghost.pl, ok: false }, ' ghost'));
        const cellAt = (e) => {
          const el = document.elementFromPoint(e.clientX, e.clientY);
          const cell = el && el.closest ? el.closest('.sb-cell') : null;
          return cell && g.contains(cell) ? +cell.dataset.rc : null;
        };
        let downK = null;
        g.addEventListener('pointerdown', (e) => {
          // touch pointers are captured by the first square; release so the outline can follow the finger
          try { if (e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          downK = cellAt(e); showPv(downK);
        });
        g.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || downK != null) showPv(cellAt(e)); });
        g.addEventListener('pointerup', (e) => {
          const k = cellAt(e), d = downK; downK = null;
          if (k != null && d != null && k !== d) { upAt = Date.now(); placeAt(Math.floor(k / N), k % N); }
        });
        g.addEventListener('pointerleave', () => { if (downK == null) showPv(null); });
        g.addEventListener('pointercancel', () => { downK = null; showPv(null); });
        return g;
      }
      const shipList = () => h('div', { class: 'sb-shiplist' }, SHIPS.map((s, i) => h('button', {
        class: 'sb-shipbtn' + (i === st.sel ? ' on' : '') + (draft[i] ? ' done' : ''),
        style: '--sc:' + s.color,
        onclick: () => { st.ghost = null; st.sel = i; if (draft[i]) st.vert = draft[i].v; st.msg = draft[i] ? 'Tap a new square to move the ' + s.name + ', or press Turn.' : 'Tap a square for the ' + s.name + '.'; TD.beep('tick'); repaint(); },
      }, h('span', { class: 'sb-ico' }, s.icon),
        h('span', { class: 'sb-nm' }, s.label, h('span', { class: 'sb-boxes' }, '■'.repeat(s.len))),
        draft[i] ? h('span', { class: 'sb-tick' }, '✓') : null)));
      const buttons = () => h('div', { class: 'sb-btnrow' },
        h('button', { class: 'btn', onclick: () => turn() }, '↻ Turn ' + (st.vert ? '⬇️' : '➡️')),
        h('button', { class: 'btn', onclick: () => {
          const d = randomDraft(); d.forEach((x, i) => { draft[i] = x; });
          st.ghost = null; st.sel = -1; st.last = -1; st.msg = 'Boats placed at random. Press Random again for a new mix.'; TD.beep('tick'); save(); repaint();
        } }, '🎲 Random'),
        h('button', { class: 'btn ghost', onclick: () => {
          draft.length = 0; st.ghost = null; st.sel = 0; st.last = -1; st.msg = 'Sea cleared. Tap a boat, then a square.'; TD.beep('tick'); save(); repaint();
        } }, 'Clear'));
      const left = () => SHIPS.length - draft.filter(Boolean).length;
      return { st, sea, shipList, buttons, left };
    }
    const placeSteps = (scope) => {
      const cellBtn = (k) => () => root.querySelector(scope + ' .sb-placing .sb-cell[data-rc="' + k + '"]');
      return [
        { target: () => root.querySelector(scope + ' .sb-shipbtn'), text: 'These are your 4 boats. Tap the ferry. It is 4 squares long.' },
        { target: cellBtn(idx(1, 1)), text: 'Now tap B2. The ferry drops onto your sea there.' },
        { target: cellBtn(idx(1, 1)), text: 'Tap the ferry again. It turns around the square you tap.' },
        { target: () => root.querySelector(scope + ' .sb-btnrow'), next: true, text: 'Your go. Hide the other 3 boats, or tap 🎲 Random. Then press Ready.' },
      ];
    };

    function renderPlace() {
      TD.clear(root);
      window.scrollTo(0, 0);
      const pi = S.placeIdx, p = P(pi);
      const draft = S.draft;
      const banner = TD.turnBanner();
      banner.classList.add('sb-banner');
      banner.set(p, p.name + ': hide your boats');
      const wrap = h('div', { class: 'sb-place' });
      root.appendChild(banner);
      root.appendChild(wrap);
      const pl = makePlacer(draft, () => paint());
      function paint() {
        TD.clear(wrap);
        wrap.appendChild(h('div', { class: 'sb-bigwrap' }, pl.sea('sb-big')));
        const left = pl.left();
        wrap.appendChild(h('div', { class: 'sb-controls' },
          pl.shipList(),
          h('p', { class: 'sb-msg' }, pl.st.msg),
          pl.buttons(),
          h('button', { class: 'btn primary big wide sb-ready', disabled: left > 0, onclick: done }, left ? 'Place ' + left + ' more ⛵' : 'Ready, hide my sea')));
      }
      function done() {
        dropOffer();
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
      if (pi === 0 && !draft.some(Boolean)) maybeGuide(G_PLACE, () => placeSteps('.sb-place'));
    }

    // ---------- face to face: two players, the iPad flat between them, no passing ----------
    // The screen splits into two halves, each turned to face its player (portrait: the far half is turned 180°;
    // landscape: left and right halves turn toward their edges). Both hide their boats at the same time on their
    // own half. While firing, each half shows only its own shots at the other sea, its own fleet (hits in red,
    // no positions), and its own buttons. Only the player whose turn it is can tap the sea.
    let FF = null;
    const ffTimers = [];
    function renderFace() {
      dropOffer();
      TD.clear(root);
      window.scrollTo(0, 0);
      if (!S.drafts) S.drafts = [[], []];
      if (!S.ready) S.ready = [false, false];
      const halves = [0, 1].map((i) => {
        const body = h('div', { class: 'ff-body' });
        const half = h('div', { class: 'ff-half p' + i, style: '--pc:' + P(i).color }, h('div', { class: 'ff-in' }, body));
        return { half, body };
      });
      const seam = h('div', { class: 'ff-seam', 'aria-hidden': 'true' });
      root.appendChild(h('div', { class: 'ff' }, halves[1].half, seam, halves[0].half));
      FF = { halves, seam, busy: false, news: null,
        ui: [0, 1].map((i) => ({ placer: S.phase === 'place' ? makePlacer(S.drafts[i], () => ffPaint(i)) : null, hide: false, aim: -1, msg: '', peek: false })) };
      ffPaint(0); ffPaint(1);
      if (S.phase === 'place' && !S.drafts[0].some(Boolean) && !S.ready[0]) maybeGuide(G_PLACE, () => placeSteps('.ff-half.p0'));
      else if (S.phase === 'play' && S.shotCount === 0) ffFireGuide();
    }
    function ffPaint(i) {
      if (!FF) return;
      const { half, body } = FF.halves[i];
      half.classList.remove('active', 'win', 'wait');
      TD.clear(body);
      if (S.phase === 'place') ffPlace(i, half, body);
      else if (S.phase === 'play') ffFire(i, half, body);
      else ffOver(i, half, body);
    }
    function ffPlace(i, half, body) {
      const u = FF.ui[i], p = P(i), other = P(1 - i);
      body.appendChild(h('div', { class: 'ff-head' }, h('b', null, p.name + ': hide your boats'), h('span', { class: 'ff-eyes' }, '👀 Eyes on your own side!')));
      if (S.ready[i]) {
        half.classList.add('wait');
        body.appendChild(h('div', { class: 'ff-sea-slot' }, h('div', { class: 'ff-cover' }, h('span', null, '✅'), h('span', null, 'Ready'))));
        body.appendChild(h('div', { class: 'ff-panel' },
          h('p', { class: 'ff-msg' }, 'Your boats are hidden. Waiting for ' + other.name + ' to press Ready.'),
          h('button', { class: 'btn ghost', onclick: () => { S.ready[i] = false; save(); TD.beep('tick'); ffPaint(i); } }, 'Wait, change my boats')));
        return;
      }
      const pl = u.placer, left = pl.left();
      body.appendChild(h('div', { class: 'ff-sea-slot' }, u.hide
        ? h('div', { class: 'ff-cover' }, h('span', null, '🙈'), h('span', null, 'Hidden'))
        : pl.sea('ff-sea')));
      body.appendChild(h('div', { class: 'ff-panel' },
        pl.shipList(),
        h('p', { class: 'sb-msg ff-msg' }, u.hide ? 'Your sea is hidden. Tap Show my sea to carry on.' : pl.st.msg),
        pl.buttons(),
        h('div', { class: 'ff-row' },
          h('button', { class: 'btn ghost ff-hide' + (u.hide ? ' on' : ''), onclick: () => { u.hide = !u.hide; TD.beep('tick'); ffPaint(i); } }, u.hide ? '👀 Show my sea' : '🙈 Hide my sea'),
          h('button', { class: 'btn primary ff-ready', disabled: left > 0, onclick: () => ffReady(i) }, left ? 'Place ' + left + ' more ⛵' : 'Ready'))));
    }
    function ffReady(i) {
      S.ready[i] = true; TD.beep('good');
      if (i === 0) dropOffer();
      if (S.ready[0] && S.ready[1]) {
        S.fleets = [0, 1].map((k) => SHIPS.map((s, j) => cellsOf(S.drafts[k][j], s.len)));
        S.drafts = [[], []]; S.phase = 'play'; S.turn = 0;
        save();
        FF.ui.forEach((u) => { u.placer = null; u.hide = false; });
        FF.news = { kind: 'start', text: 'Both fleets are hidden. ' + P(0).name + ' fires first.' };
        FF.halves.forEach((x) => { x.half.classList.remove('ff-go'); void x.half.offsetWidth; x.half.classList.add('ff-go'); });
        ffPaint(0); ffPaint(1);
        ffFireGuide();
        return;
      }
      save(); ffPaint(i);
    }
    // own fleet: silhouettes in the player's colour; squares turn red when hit, the whole boat dark when sunk
    function ownFleet(p) {
      return h('span', { class: 'sb-fl-boats' }, S.fleets[p].map((cells, si) => h('span', {
        class: 'sb-sil cells' + (isSunk(p, si) ? ' sunk' : ''), style: '--len:' + SHIPS[si].len, title: SHIPS[si].label,
      }, cells.map(([r, c]) => h('i', { class: S.shots[p][idx(r, c)] ? 'hit' : '' })))));
    }
    // the other fleet: only which boats are sunk
    const otherFleet = (p) => h('span', { class: 'sb-fl-boats', style: '--pc:' + P(p).color }, S.fleets[p].map((_, si) => h('span', {
      class: 'sb-sil' + (isSunk(p, si) ? ' sunk' : ''), style: '--len:' + SHIPS[si].len, title: SHIPS[si].label + (isSunk(p, si) ? ', sunk' : ''),
    })));
    function ffFire(i, half, body) {
      const u = FF.ui[i], p = P(i), opp = 1 - i, mine = S.turn === i && !FF.busy;
      u.peek = false;
      half.classList.add(S.turn === i ? 'active' : 'wait');
      const st = stats(i);
      body.appendChild(h('div', { class: 'ff-head' },
        h('b', null, S.turn === i ? (FF.busy ? '🔥 ' + p.name + ' fired' : '🎯 ' + p.name + ', your turn') : P(S.turn).name + ' is aiming…'),
        h('span', { class: 'ff-count' }, '🎯 ' + st.shots, h('small', null, ' shots'), ' · 💥 ' + st.hits, h('small', null, ' hits'))));
      const slot = h('div', { class: 'ff-sea-slot' });
      const lastE = S.log[S.log.length - 1];
      const drawSlot = () => {
        TD.clear(slot);
        slot.appendChild(u.peek
          ? grid(i, 'own', { cls: 'ff-sea ff-own', last: lastE && lastE.t === i ? lastE.rc : null })
          : grid(opp, 'target', {
            cls: 'ff-sea', tapAll: true, helper: helperOn(p), onTap: mine ? (r, c) => ffCell(i, r, c) : null,
            aim: mine ? u.aim : -1, aimColor: p.color, last: lastE && lastE.by === i ? lastE.rc : null,
          }));
      };
      drawSlot();
      body.appendChild(slot);
      const at = u.aim >= 0 ? coord(Math.floor(u.aim / N), u.aim % N) : '';
      const news = FF.news;
      const peekBtn = h('button', { class: 'btn ghost sb-peek' }, '🙈 Hold to peek');
      let lastPtr = 0, peekT = 0;
      const setPeek = (v) => { clearTimeout(peekT); if (u.peek === v) return; u.peek = v; if (v) TD.beep('tick'); peekBtn.textContent = v ? 'Let go to hide' : '🙈 Hold to peek'; peekBtn.classList.toggle('on', v); drawSlot(); };
      peekBtn.addEventListener('pointerdown', (e) => { lastPtr = Date.now(); e.preventDefault(); try { peekBtn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } setPeek(true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => peekBtn.addEventListener(t, () => { lastPtr = Date.now(); setPeek(false); }));
      peekBtn.addEventListener('contextmenu', (e) => e.preventDefault());
      peekBtn.addEventListener('click', () => { if (Date.now() - lastPtr < 1000) return; setPeek(true); peekT = setTimeout(() => setPeek(false), 3000); });
      let undoBtn = null;
      if (lastE && lastE.by === i && !FF.busy) {
        let armed = false;
        undoBtn = h('button', { class: 'btn ghost ff-undo', onclick: () => {
          if (!armed) { armed = true; undoBtn.textContent = 'Tap again to take back ' + lastE.at; return; }
          ffTakeBack();
        } }, '↶ Take back ' + lastE.at);
      }
      body.appendChild(h('div', { class: 'ff-panel' },
        h('p', { class: 'ff-news' + (news ? ' n-' + news.kind : '') }, news ? news.text : ''),
        h('p', { class: 'ff-msg' }, !mine ? (S.turn === i ? '' : 'Wait for ' + P(S.turn).name + '. Hold to peek at your boats if you like.')
          : u.msg || (u.aim >= 0 ? 'Aiming at ' + at + '. Tap 🔥 Fire, or tap ' + at + ' again.' : 'Say a square out loud, like "C4". Tap it on ' + P(opp).name + '\'s sea to aim.')),
        mine ? h('button', { class: 'btn big sb-fire', style: '--pc:' + p.color, disabled: u.aim < 0, onclick: () => { if (u.aim >= 0) ffShoot(i); } }, u.aim >= 0 ? '🔥 Fire at ' + at : '🔥 Fire') : null,
        h('div', { class: 'ff-fleet' }, h('span', { class: 'ff-fl-lab' }, 'Your fleet'), ownFleet(i)),
        h('div', { class: 'ff-fleet' }, h('span', { class: 'ff-fl-lab' }, P(opp).name + "'s fleet"), otherFleet(opp)),
        h('div', { class: 'ff-row' }, peekBtn,
          h('button', { class: 'btn ghost sb-helper' + (helperOn(p) ? ' on' : ''), onclick: () => { setHelper(p, !helperOn(p)); TD.beep('tick'); ffPaint(i); } }, '🔍 Dots: ' + (helperOn(p) ? 'on' : 'off')),
          undoBtn)));
    }
    function ffCell(i, r, c) {
      const u = FF.ui[i], k = idx(r, c), opp = 1 - i;
      if (S.turn !== i || FF.busy) return;
      const sh = S.shots[opp][k];
      if (sh) { u.msg = coord(r, c) + ' was already fired at (' + (sh[1] ? 'a hit' : 'a splash') + '). Pick a square with no mark.'; TD.beep('bad'); ffPaint(i); return; }
      u.msg = '';
      if (u.aim === k) { ffShoot(i); return; }
      u.aim = k; TD.beep('tick'); ffPaint(i);
    }
    const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function ffShoot(i) {
      const u = FF.ui[i], k = u.aim, opp = 1 - i;
      if (S.turn !== i || FF.busy || k < 0 || S.shots[opp][k]) return;
      FF.busy = true; u.aim = -1;
      ffPaint(0); ffPaint(1);
      TD.beep('tick');
      // a shell arcs over the seam from the shooter's half toward the other player's half
      const a = FF.halves[i].half.getBoundingClientRect(), b = FF.halves[opp].half.getBoundingClientRect();
      const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
      const ms = still() ? 0 : 650;
      if (ms) {
        const shell = h('div', { class: 'ff-shell', style: '--pc:' + P(i).color });
        document.body.appendChild(shell);
        const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, bend = 0.22 * len;
        const mx = (x0 + x1) / 2 - (dy / len) * bend, my = (y0 + y1) / 2 + (dx / len) * bend;
        try {
          shell.animate([
            { transform: `translate(${x0}px, ${y0}px) scale(.7)` },
            { transform: `translate(${mx}px, ${my}px) scale(1.5)` },
            { transform: `translate(${x1}px, ${y1}px) scale(.6)`, opacity: 0.2 },
          ], { duration: ms, easing: 'ease-in-out' });
        } catch (err) { /* ignore */ }
        ffTimers.push(setTimeout(() => shell.remove(), ms));
      }
      ffTimers.push(setTimeout(() => ffLand(i, Math.floor(k / N), k % N), ms));
    }
    function ffLand(i, r, c) {
      if (!alive || !FF) return;
      const opp = 1 - i, k = idx(r, c);
      const si = occ(opp)[k];
      S.shots[opp][k] = [i, si >= 0 ? 1 : 0];
      S.shotCount++;
      let res = 'miss';
      if (si >= 0) res = isSunk(opp, si) ? 'sunk' : 'hit';
      const e = { by: i, t: opp, rc: [r, c], at: coord(r, c), res, ship: si >= 0 ? SHIPS[si].name : null };
      S.log.push(e);
      if (S.log.length > 12) S.log.shift();
      const out = res === 'sunk' && isOut(opp);
      const tp = P(opp);
      FF.news = res === 'miss' ? { kind: 'miss', text: '💦 Splash at ' + e.at + '. No boat there.' }
        : res === 'hit' ? { kind: 'hit', text: '💥 Hit at ' + e.at + '!' }
          : { kind: 'sunk', text: '⚓ Sunk: ' + tp.name + "'s " + e.ship + '!' + (out ? ' That was the last boat.' : '') };
      if (out) { S.phase = 'over'; S.winner = i; } else S.turn = opp;
      FF.busy = false;
      TD.beep(res === 'miss' ? 'bad' : res === 'hit' ? 'good' : 'done');
      if (out) {
        TD.store.del(KEY);
        ffPaint(0); ffPaint(1);
        const fin = e;
        // let the table see both fleets for a moment before the game-over card
        ffTimers.push(setTimeout(() => {
          if (!alive) return;
          TD.gameOver({ title: P(i).name + ' wins!', sub: P(i).name + ' sank ' + tp.name + "'s last boat, the " + fin.ship + ', at ' + fin.at + '. Shots fired: ' + S.players.map((p, j) => p.name + ' ' + stats(j).shots).join(', ') + '.', color: P(i).color });
        }, 1200));
        return;
      }
      save();
      ffPaint(0); ffPaint(1);
      // on a phone the halves don't both fit: bring the next player's half into view if it is off screen
      const ah = FF.halves[S.turn].half.getBoundingClientRect();
      if (ah.bottom < 80 || ah.top > innerHeight - 80) FF.halves[S.turn].half.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
    }
    function ffTakeBack() {
      const e = S.log[S.log.length - 1];
      if (!e || S.phase !== 'play' || FF.busy) return;
      S.shots[e.t][idx(e.rc[0], e.rc[1])] = null;
      S.shotCount--; S.log.pop(); S.turn = e.by;
      FF.news = { kind: 'back', text: P(e.by).name + ' took back the shot at ' + e.at + '.' };
      save(); TD.beep('tick');
      ffPaint(0); ffPaint(1);
    }
    function ffOver(i, half, body) {
      const w = S.winner, p = P(i), opp = 1 - i, fin = S.log[S.log.length - 1];
      if (w === i) half.classList.add('win');
      body.appendChild(h('div', { class: 'ff-head' }, h('b', null, w === i ? '🏆 You win, ' + p.name + '!' : P(w).name + ' wins.'),
        h('span', { class: 'ff-count' }, '🎯 ' + stats(i).shots + ' shots · 💥 ' + stats(i).hits + ' hits')));
      body.appendChild(h('div', { class: 'ff-sea-slot ff-reveal' },
        h('div', null, h('div', { class: 'ff-fl-lab' }, 'Your fleet'), grid(i, 'reveal', { cls: 'ff-rev' })),
        h('div', null, h('div', { class: 'ff-fl-lab' }, P(opp).name + "'s fleet"), grid(opp, 'reveal', { cls: 'ff-rev' }))));
      const players = S.players;
      body.appendChild(h('div', { class: 'ff-panel' },
        h('p', { class: 'ff-news n-sunk' }, fin ? P(fin.by).name + ' sank ' + P(fin.t).name + "'s last boat, the " + fin.ship + ', at ' + fin.at + '.' : ''),
        h('p', { class: 'ff-msg' }, 'Both fleets are shown. Dark boats were sunk.'),
        h('div', { class: 'ff-row' },
          h('button', { class: 'btn primary', onclick: () => startNew(players.slice(1).concat(players[0]), true) }, 'Play again (' + players[1].name + ' first)'),
          h('button', { class: 'btn ghost', onclick: () => { S = null; FF = null; setup(); } }, 'Change players'))));
    }
    function ffFireGuide() {
      const k0 = [idx(3, 3), idx(2, 4), idx(4, 2)].find((k) => !S.shots[1][k]);
      const sq = coord(Math.floor(k0 / N), k0 % N);
      maybeGuide(G_FIRE, () => [
        { target: () => root.querySelector('.ff-half.p0 .ff-sea .sb-cell[data-rc="' + k0 + '"]'), text: 'Say a square out loud, like "' + sq + '". Then tap it to aim.' },
        { target: () => root.querySelector('.ff-half.p0 .sb-fire'), text: 'The crosshair shows your aim. Tap 🔥 Fire.', wait: 1000 },
        { target: () => root.querySelector('.ff-half.p0 .ff-news'), next: true, text: 'Splash means water. Hit means a boat. Sunk means every square of that boat is hit. Now it is ' + P(1).name + '\'s go.' },
      ]);
    }

    // ---------- turns ----------
    // Firing turns are public: the screen shows only shots and sunk boats, so everyone can watch, call out
    // squares and groan at a splash together. Your own boats stay hidden; "Hold to peek" shows them while held.
    function goTurn() {
      if (!alive) return;
      renderTurn();
    }

    function logLine(e) {
      const by = P(e.by).name, me = S.turn;
      const sea = e.t === me ? 'you' : P(e.t).name;
      // A hit doesn't name the boat here: the screen is public, and the shooter only learns the boat when it sinks.
      const res = e.res === 'miss' ? 'Splash' : e.res === 'hit' ? 'Hit' : 'Sunk: the ' + e.ship;
      return h('div', { class: 'sb-logline' + (e.t === me && e.res !== 'miss' ? ' me' : '') },
        h('span', { class: 'dot', style: 'background:' + P(e.by).color }),
        h('span', null, by + ' → ' + sea + ', ' + e.at + ': ', h('b', null, res)));
    }

    function renderTurn() {
      dropOffer();
      TD.clear(root);
      const me = S.turn, p = P(me);
      const opps = opponents(me);
      let target = opps.includes(S.aim[me]) ? S.aim[me] : opps.find((i) => i === nextAlive(me)) ?? opps[0];
      let aim = -1, msg = '';
      const helper = () => helperOn(p);

      const banner = TD.turnBanner();
      banner.classList.add('sb-banner');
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

      // My own sea: covered, shown only while "Hold to peek" is held down (or for 3 seconds from the keyboard).
      let peek = false, peekT = 0, lastPtr = 0;
      const seaBox = h('div', { class: 'sb-ownsea' });
      const peekNote = h('div', { class: 'muted small sb-peeknote' }, '');
      const peekBtn = h('button', { class: 'btn ghost sb-peek' }, '🙈 Hold to peek');
      const own = h('div', { class: 'sb-own' },
        h('div', { class: 'sb-label' }, 'Your sea: ' + afloat(me) + ' ⛵ afloat'), seaBox, peekBtn, peekNote);
      function drawOwn() {
        TD.clear(seaBox);
        seaBox.appendChild(peek ? grid(me, 'own', { cls: 'sb-small', last: lastAtMe ? lastAtMe.rc : null })
          : h('div', { class: 'sb-hidden-sea' }, h('span', null, '🙈'), h('span', { class: 'small' }, 'Hidden')));
        own.classList.toggle('peek', peek);
        peekBtn.classList.toggle('on', peek);
        peekBtn.textContent = peek ? 'Let go to hide' : '🙈 Hold to peek';
        peekNote.textContent = peek ? 'Everyone else, look away.' : 'Say "look away" first.';
      }
      const setPeek = (v) => { clearTimeout(peekT); if (peek === v) return; peek = v; if (v) TD.beep('tick'); drawOwn(); };
      peekBtn.addEventListener('pointerdown', (e) => {
        lastPtr = Date.now(); e.preventDefault();
        try { peekBtn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        setPeek(true);
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => peekBtn.addEventListener(t, () => { lastPtr = Date.now(); setPeek(false); }));
      peekBtn.addEventListener('contextmenu', (e) => e.preventDefault());
      peekBtn.addEventListener('click', () => { // keyboard: show for 3 seconds
        if (Date.now() - lastPtr < 1000) return;
        setPeek(true); peekT = setTimeout(() => setPeek(false), 3000);
      });
      drawOwn();

      function onCell(r, c) {
        const k = idx(r, c);
        if (S.shots[target][k]) {
          const sh = S.shots[target][k];
          msg = coord(r, c) + ' was already fired at (' + (sh[1] ? 'a hit' : 'a splash') + '). Pick a square with no mark.';
          TD.beep('bad'); paint(); return;
        }
        if (aim === k) { fire(target, r, c); return; }
        aim = k; msg = ''; TD.beep('tick'); paint();
      }

      function paint() {
        TD.clear(play);
        banner.set(p, '🎯 ' + p.name + ' is firing at ' + P(target).name + "'s sea");
        const pick = opps.length > 1;
        play.appendChild(h('div', { class: 'sb-strip' }, S.players.map((_, i) => fleetRow(i,
          i === me ? 'firing' : i === target ? 'target' : 'wait',
          pick && opps.includes(i) && i !== target ? () => { target = i; S.aim[me] = i; aim = -1; msg = ''; save(); TD.beep('tick'); paint(); } : null))));

        const at = aim >= 0 ? coord(Math.floor(aim / N), aim % N) : '';
        const aimBox = h('div', { class: 'sb-aimbox', style: '--pc:' + p.color },
          h('p', { class: 'sb-aimmsg' }, msg || (aim >= 0 ? 'Aiming at ' + at + '. Tap 🔥 Fire, or tap ' + at + ' again. Or aim somewhere else.'
            : 'Say a square out loud, like "C4". Tap it to aim.' + (pick ? ' Tap a name above to pick a sea.' : ''))),
          h('div', { class: 'sb-firerow' },
            h('button', {
              class: 'btn big sb-fire', disabled: aim < 0,
              onclick: () => { if (aim >= 0) fire(target, Math.floor(aim / N), aim % N); },
            }, aim >= 0 ? '🔥 Fire at ' + at : '🔥 Fire'),
            h('button', {
              class: 'btn ghost sb-helper' + (helper() ? ' on' : ''),
              onclick: () => { setHelper(p, !helper()); TD.beep('tick'); paint(); },
            }, '🔍 Helper dots: ' + (helper() ? 'on' : 'off'))));

        const info = h('div', { class: 'sb-info' });
        if (recent.length) info.appendChild(h('div', { class: 'sb-log' }, h('div', { class: 'sb-label' }, 'Since your last turn'), recent.map(logLine)));

        const big = h('div', { class: 'sb-bigwrap' },
          grid(target, 'target', { cls: 'sb-big', helper: helper(), onTap: onCell, tapAll: true, aim, aimColor: p.color }));

        play.appendChild(own);
        play.appendChild(aimBox);
        play.appendChild(info);
        play.appendChild(big);
      }
      paint();
      if (S.shotCount === 0 && me === 0) {
        const cellIn = (k) => () => root.querySelector('.sb-play .sb-big .sb-cell[data-rc="' + k + '"]');
        const k0 = [idx(3, 3), idx(2, 4), idx(4, 2)].find((k) => !S.shots[target][k]);
        const sq = coord(Math.floor(k0 / N), k0 % N);
        maybeGuide(G_FIRE, () => [
          { target: cellIn(k0), text: 'Say a square out loud, like "' + sq + '". Then tap it to aim.' },
          { target: () => root.querySelector('.sb-fire'), text: 'The crosshair shows your aim. Tap 🔥 Fire.' },
          { target: () => document.querySelector('.sb-result-in h2'), next: true, text: 'Splash means water. Hit means a boat. Sunk means every square of that boat is hit.' },
          { target: () => document.querySelector('.sb-result .sb-next'), text: 'Tap Done, pass on. Then the next player fires. Your go comes round again.' },
        ]);
      }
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
      showResult(true);
    }

    function showResult(fresh) {
      dropOffer();
      const { e, knockedOut } = S.pending;
      const shooter = P(e.by), tp = P(e.t);
      TD.clear(root);
      let emoji = '💦', title = 'Splash', sub = e.at + ' is water. No boat there.';
      if (e.res === 'hit') { emoji = '💥'; title = 'Hit!'; sub = e.at + ' hit one of ' + tp.name + "'s boats. Which way does it go?"; }
      if (e.res === 'sunk') {
        emoji = '⚓'; title = 'Sunk: ' + tp.name + "'s " + e.ship + '!';
        const n = afloat(e.t);
        sub = 'Every square of the ' + e.ship + ' is hit. ' + n + ' ⛵ left on ' + tp.name + "'s sea.";
        if (knockedOut) sub = 'That was ' + tp.name + "'s last boat. " + tp.name + ' is out.';
      }
      const over = S.phase === 'over';
      let armed = false;
      const undoBtn = h('button', { class: 'btn ghost sb-undo', onclick: () => {
        if (!armed) { armed = true; undoBtn.textContent = 'Tap again to take back ' + e.at; return; }
        const [r, c] = e.rc;
        S.shots[e.t][idx(r, c)] = null;
        S.shotCount--; S.log.pop(); S.pending = null; S.phase = 'play'; S.winner = -1; S.turn = e.by;
        save(); TD.beep('tick'); renderTurn();
      } }, '↶ Take back this shot');
      const ov = h('div', { class: 'sb-result r-' + e.res + (fresh ? ' fresh' : ''), style: '--pc:' + shooter.color },
        h('div', { class: 'sb-result-in' },
          h('div', { class: 'sb-result-emoji' }, emoji),
          h('h2', null, title),
          h('p', null, sub),
          h('div', { class: 'sb-result-grid' }, grid(e.t, 'target', { cls: 'sb-mid', last: e.rc })),
          h('div', { class: 'sb-strip sb-strip-one' }, fleetRow(e.t, 'target')),
          h('button', { class: 'btn big sb-next', onclick: next }, over ? 'See who won' : 'Done, pass on'),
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
      dropOffer();
      TD.clear(root);
      window.scrollTo(0, 0);
      const w = P(S.winner);
      const fin = S.log[S.log.length - 1];
      const why = fin ? P(fin.by).name + ' sank ' + P(fin.t).name + "'s last boat, the " + fin.ship + ', at ' + fin.at + '.' : '';
      const banner = TD.turnBanner();
      banner.classList.add('sb-banner');
      banner.set(w, '🏆 ' + w.name + "'s fleet is the last one afloat");
      root.appendChild(banner);
      if (why) root.appendChild(h('p', { class: 'sb-why' }, why));
      root.appendChild(h('div', { class: 'sb-reveal' }, S.players.map((p, i) => {
        const st = stats(i);
        return h('div', { class: 'sb-reveal-one card', style: '--pc:' + p.color },
          h('div', { class: 'sb-reveal-name' }, h('span', { class: 'dot', style: 'background:' + p.color }), ' ' + p.name, i === S.winner ? ' 🏆' : ''),
          grid(i, 'reveal', { cls: 'sb-rev' }),
          h('div', { class: 'sb-reveal-stat' }, '⛵ ' + afloat(i) + ' of 4 afloat · 🎯 ' + st.shots + ' shots · 💥 ' + st.hits + ' hits'));
      })));
      const players = S.players;
      const nextFirst = players[1];
      root.appendChild(h('div', { class: 'game-over mt' },
        h('p', { class: 'muted' }, 'Both fleets are shown. Dark boats were sunk. ' + S.shotCount + ' shots in all.'),
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => startNew(players.slice(1).concat(players[0])) }, 'Play again (' + nextFirst.name + ' goes first)'),
          h('button', { class: 'btn ghost', onclick: () => { S = null; setup(); } }, 'Change players'))));
      const shotLine = players.map((p, i) => p.name + ' ' + stats(i).shots).join(', ');
      TD.gameOver({ title: w.name + ' wins!', sub: why + ' Shots fired: ' + shotLine + '.', color: w.color });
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
.game-seabattle .sb-ship.sunk { background: linear-gradient(180deg, #5b6872, #34414b 50%, #232d35); filter: none; }
.game-seabattle .sb-ship.sunk .sb-ship-ico { opacity: .45; filter: grayscale(1); }
.game-seabattle .sb-turnbadge { position: absolute; right: -1.4cqw; top: -1.4cqw; z-index: 2; width: 6.4cqw; height: 6.4cqw; border-radius: 50%;
  background: #fff; color: #23303a; font-weight: 900; font-size: 4.4cqw; line-height: 1; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 0 0 .5cqw #23303a, 0 .5cqw 1cqw rgba(0,0,0,.35); animation: sb-badge .3s ease-out; }
@keyframes sb-badge { from { transform: scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }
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
.game-seabattle .sb-big { width: min(calc(100vw - 32px), calc(100vh - 450px), 720px); width: min(calc(100vw - 32px), calc(100dvh - 450px), 720px); }
.game-seabattle .sb-cell.aimed { background: #fff1b8; }
.game-seabattle .sb-aim { pointer-events: none; z-index: 3; position: relative; margin: 14%; border-radius: 50%;
  border: 1cqw solid var(--ac); box-shadow: 0 0 0 .5cqw #fff, inset 0 0 0 .5cqw #fff; animation: sb-aim .25s ease-out; }
.game-seabattle .sb-aim::before, .game-seabattle .sb-aim::after { content: ''; position: absolute; background: var(--ac); box-shadow: 0 0 0 .3cqw #fff; border-radius: 2px; }
.game-seabattle .sb-aim::before { left: 50%; top: -34%; bottom: -34%; width: .9cqw; transform: translateX(-50%); }
.game-seabattle .sb-aim::after { top: 50%; left: -34%; right: -34%; height: .9cqw; transform: translateY(-50%); }
@keyframes sb-aim { from { transform: scale(1.8); opacity: 0; } to { transform: none; opacity: 1; } }
.game-seabattle .sb-prev { pointer-events: none; z-index: 4; border-radius: 1.6cqw; margin: .4cqw; }
.game-seabattle .sb-prev.ok { border: 1cqw solid #1f9d55; background: rgba(60, 200, 110, .35); }
.game-seabattle .sb-prev.bad { border: 1cqw dashed #c62828; background: rgba(230, 60, 50, .3); }
.game-seabattle .sb-banner { font-size: 1.45rem; padding: 12px 14px; background: color-mix(in srgb, var(--pc) 85%, black); }
.game-seabattle .sb-why { text-align: center; font-weight: 800; font-size: 1.1rem; margin: 0 0 12px; }
.game-seabattle .sb-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 370px), 1fr)); gap: 12px 8px; padding-top: 8px; }
.game-seabattle .sb-fl { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; width: 100%; text-align: left; font: inherit; color: inherit; position: relative;
  container-type: inline-size; background: #fff; border: 3px solid color-mix(in srgb, var(--pc) 35%, white); border-radius: 14px; padding: 6px 10px; min-height: 48px; margin: 0; }
@container (max-width: 440px) { .game-seabattle .sb-fl-stat small { display: none; } }
.game-seabattle .sb-fl.target { border-color: var(--pc); box-shadow: 0 0 0 2px var(--pc); }
.game-seabattle .sb-fl.wait, .game-seabattle .sb-fl.out { opacity: .55; }
.game-seabattle button.sb-fl { cursor: pointer; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 40%, #ccc); }
.game-seabattle .sb-fl-name { display: flex; align-items: center; gap: 6px; font-weight: 800; min-width: 0; max-width: 9em; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.game-seabattle .sb-fl-name .dot { width: 14px; height: 14px; flex: none; }
.game-seabattle .sb-fl-boats { display: flex; align-items: center; gap: 6px; }
.game-seabattle .sb-sil { --len: 2; display: inline-block; position: relative; height: 18px; width: calc(var(--len) * 13px);
  border-radius: 10px 4px 4px 10px;
  background: linear-gradient(90deg, transparent calc(100% - 2px), rgba(255,255,255,.55) 0) 0 0 / calc(100% / var(--len)) 100%, var(--pc); }
.game-seabattle .sb-sil.sunk { background: linear-gradient(90deg, transparent calc(100% - 2px), rgba(255,255,255,.18) 0) 0 0 / calc(100% / var(--len)) 100%, #2b3640; }
.game-seabattle .sb-sil.sunk::after { content: '✖'; position: absolute; inset: 0; color: #fff; font-size: 12px; font-weight: 900; line-height: 18px; text-align: center; }
.game-seabattle .sb-fl-stat { font-weight: 800; white-space: nowrap; font-size: .95rem; }
.game-seabattle .sb-fl-stat small { font-weight: 600; color: var(--muted); font-size: .8rem; }
.game-seabattle .sb-fl-tag { position: absolute; top: -11px; right: 10px; font-size: .78rem; line-height: 1.2; border: 2px solid #fff; font-weight: 800; padding: 2px 8px; border-radius: 10px; background: color-mix(in srgb, var(--pc) 15%, white); color: color-mix(in srgb, var(--pc) 65%, black); }
.game-seabattle .sb-fl.firing .sb-fl-tag { background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; }
.game-seabattle .sb-aimbox { display: flex; flex-direction: column; gap: 8px; }
.game-seabattle .sb-aimmsg { margin: 0; font-weight: 700; min-height: 2.6em; line-height: 1.3; }
.game-seabattle .sb-firerow { display: flex; gap: 8px; align-items: stretch; }
.game-seabattle .sb-firerow .sb-fire { flex: 1 1 auto; min-width: 0; }
.game-seabattle .sb-firerow .sb-helper { flex: 0 1 auto; align-self: stretch; }
.game-seabattle .sb-fire { background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; border-color: transparent; box-shadow: 0 4px 0 color-mix(in srgb, var(--pc) 50%, black); }
.game-seabattle .sb-fire:disabled { background: #e7e2d8; color: #6b7177; box-shadow: none; }
.game-seabattle .sb-own:not(.peek) .sb-ownsea { opacity: .6; }
.game-seabattle .sb-strip-one { width: min(420px, 90vw); color: var(--ink); }
.game-seabattle .sb-result.fresh.r-hit .sb-result-grid, .game-seabattle .sb-result.fresh.r-sunk .sb-result-grid { animation: sb-shake .4s ease-in-out; }
@keyframes sb-shake { 0%, 100% { transform: none; } 20% { transform: translateX(-8px); } 40% { transform: translateX(7px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(3px); } }
.game-seabattle .sb-reveal-stat { font-weight: 700; font-size: .95rem; }
.game-seabattle .sb-showrow { align-items: center; gap: 10px; margin: 6px 0 12px; flex-wrap: wrap; }
.game-seabattle .sb-showme.on { background: #fff4c9; border-color: #d9b14a; box-shadow: 0 3px 0 #d9b14a; }
.game-seabattle .sb-shownote { margin: 0; flex: 1 1 200px; }
.game-seabattle .sb-peek { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; touch-action: none; }
@media (min-width: 700px) { .game-seabattle .sb-place .sb-grid { touch-action: none; } }
.game-seabattle .sb-small { width: min(38vw, 240px); }
.game-seabattle .sb-mid { width: min(78vw, 46vh, 340px); }
.game-seabattle .sb-rev { width: 100%; }
.game-seabattle .sb-bigwrap { display: flex; justify-content: center; }

.game-seabattle .sb-play { display: grid; gap: 10px 14px; align-items: start; grid-template-columns: auto minmax(0, 1fr); grid-template-areas: "strip strip" "own aim" "own info" "big big"; }
.game-seabattle .sb-play > .sb-strip { grid-area: strip; }
.game-seabattle .sb-aimbox { grid-area: aim; }
.game-seabattle .sb-own { grid-area: own; }
.game-seabattle .sb-info { grid-area: info; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.game-seabattle .sb-play .sb-bigwrap { grid-area: big; }
.game-seabattle .sb-label { font-weight: 800; font-size: .85rem; color: var(--muted); margin-bottom: 2px; }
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
.game-seabattle .sb-hidden-sea { width: min(38vw, 240px); border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  background: repeating-linear-gradient(135deg, #2f7c99 0 10px, #2a7390 10px 20px); color: #d8eef5; font-weight: 800; font-size: 2rem;
  box-shadow: 0 5px 0 #163a47, inset 0 2px 0 rgba(255,255,255,.18); height: 84px; }
.game-seabattle .sb-hidden-sea .small { font-size: .85rem; }
.game-seabattle .sb-peek { min-height: 48px; padding: 6px 12px; font-size: .95rem; width: min(38vw, 240px); }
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

/* ---------- face to face ---------- */
.game-seabattle .ff { display: grid; grid-template-rows: minmax(0, 1fr) 10px minmax(0, 1fr); grid-template-areas: "far" "seam" "near";
  height: calc(100vh - 100px); height: calc(100dvh - 100px); min-height: 640px; gap: 4px; }
.game-seabattle .ff-half { position: relative; container: ffh / size; overflow: hidden; border-radius: 18px;
  background: color-mix(in srgb, var(--pc) 9%, #f7f3ea); border: 3px solid color-mix(in srgb, var(--pc) 35%, white); transition: box-shadow .3s, border-color .3s; }
.game-seabattle .ff-half.p0 { grid-area: near; --rot: 0deg; }
.game-seabattle .ff-half.p1 { grid-area: far; --rot: 180deg; }
.game-seabattle .ff-half.active { border-color: var(--pc); box-shadow: 0 0 0 3px var(--pc), 0 6px 18px color-mix(in srgb, var(--pc) 35%, transparent); }
.game-seabattle .ff-half.wait .ff-body > * { opacity: .62; }
.game-seabattle .ff-half.wait .ff-body > .ff-panel { opacity: 1; }
.game-seabattle .ff-half.win { border-color: #f2b632; box-shadow: 0 0 0 4px #f2b632, 0 0 34px 10px rgba(242,182,50,.65); }
.game-seabattle .ff-half.ff-go { animation: ff-go .5s ease-out; }
@keyframes ff-go { 0% { transform: scale(.96); opacity: .3; } 100% { transform: none; opacity: 1; } }
.game-seabattle .ff-in { position: absolute; left: 50%; top: 50%; width: 100cqw; height: 100cqh; transform: translate(-50%, -50%) rotate(var(--rot));
  container: ffin / size; overflow-y: auto; overscroll-behavior: contain; }
.game-seabattle .ff-seam { grid-area: seam; border-radius: 5px; background: repeating-linear-gradient(90deg, #1f5d75 0 14px, #8fc9dc 14px 28px); }
.game-seabattle .ff-body { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr);
  grid-template-areas: "head head" "sea panel"; gap: 6px 12px; padding: 8px 10px; align-items: start; min-height: 100%; box-sizing: border-box; }
.game-seabattle .ff-head { grid-area: head; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 2px 10px; font-size: 1.1rem; }
.game-seabattle .ff-head b { color: color-mix(in srgb, var(--pc) 75%, black); }
.game-seabattle .ff-eyes, .game-seabattle .ff-count { font-weight: 800; font-size: .95rem; }
.game-seabattle .ff-count small { font-weight: 600; color: var(--muted); }
.game-seabattle .ff-sea-slot { grid-area: sea; display: flex; gap: 8px; }
.game-seabattle .ff-sea, .game-seabattle .ff-cover { width: min(calc(100cqh - 62px), calc(100cqw - 290px)); min-width: 200px; }
.game-seabattle .ff-cover { aspect-ratio: 1; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  background: repeating-linear-gradient(135deg, #2f7c99 0 12px, #2a7390 12px 24px); color: #d8eef5; font-weight: 800; font-size: 2.4rem; }
.game-seabattle .ff-cover span + span { font-size: 1.1rem; }
.game-seabattle .ff-panel { grid-area: panel; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.game-seabattle .ff-panel .sb-shiplist { gap: 6px; }
.game-seabattle .ff-panel .sb-shipbtn { min-height: 46px; padding: 4px 8px; gap: 6px; }
.game-seabattle .ff-panel .sb-nm { font-size: .88rem; }
.game-seabattle .ff-panel .sb-btnrow .btn, .game-seabattle .ff-row .btn { min-height: 46px; padding: 6px 10px; font-size: .92rem; }
.game-seabattle .ff-msg { margin: 0; font-weight: 700; font-size: .95rem; line-height: 1.3; }
.game-seabattle .ff-msg:empty { display: none; }
.game-seabattle .ff-news { margin: 0; font-weight: 900; font-size: 1.2rem; line-height: 1.25; min-height: 1.25em; }
.game-seabattle .ff-news.n-hit { color: #b3261e; }
.game-seabattle .ff-news.n-sunk { color: #23303a; background: #ffe9a8; border-radius: 10px; padding: 4px 8px; }
.game-seabattle .ff-news.n-miss { color: #1f5d75; }
.game-seabattle .ff-row { display: flex; flex-wrap: wrap; gap: 6px; }
.game-seabattle .ff-row .sb-peek { width: auto; }
.game-seabattle .ff-hide.on { background: #23303a; color: #fff; }
.game-seabattle .ff-ready { flex: 1 1 auto; }
.game-seabattle .ff-panel .sb-fire { min-height: 54px; }
.game-seabattle .ff-fleet { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
.game-seabattle .ff-fl-lab { font-weight: 800; font-size: .85rem; color: var(--muted); min-width: 6.5em; }
.game-seabattle .sb-sil.cells { display: inline-flex; background: none; overflow: hidden; }
.game-seabattle .sb-sil.cells i { flex: 1; background: var(--pc); border-right: 2px solid rgba(255,255,255,.6); }
.game-seabattle .sb-sil.cells i:last-child { border-right: 0; }
.game-seabattle .sb-sil.cells i.hit { background: #d93025; }
.game-seabattle .sb-sil.cells.sunk i { background: #2b3640; }
.game-seabattle .ff-reveal { gap: 10px; }
.game-seabattle .ff-reveal > div { display: flex; flex-direction: column; gap: 4px; }
.game-seabattle .ff-rev { width: min(calc(100cqh - 90px), calc((100cqw - 300px) / 2)); min-width: 150px; }
.ff-shell { position: fixed; left: -14px; top: -14px; width: 28px; height: 28px; border-radius: 50%; z-index: 70; pointer-events: none;
  background: radial-gradient(circle at 35% 30%, #fff 0 12%, #4a5862 30%, #1d252b 100%); box-shadow: 0 0 0 3px var(--pc), 0 6px 12px rgba(0,0,0,.35); }
/* a half that is taller than wide (phone, or landscape halves): sea on top, buttons below */
@container ffin (max-aspect-ratio: 5/4) {
  .game-seabattle .ff-body { grid-template-columns: minmax(0, 1fr); grid-template-areas: "head" "sea" "panel"; }
  .game-seabattle .ff-sea-slot { justify-content: center; }
  .game-seabattle .ff-sea, .game-seabattle .ff-cover { width: min(calc(100cqw - 20px), calc(100cqh - 200px)); min-width: 250px; }
  .game-seabattle .ff-rev { width: min(calc((100cqw - 34px) / 2), calc(100cqh - 230px)); min-width: 140px; }
}
@media (min-aspect-ratio: 5/4) {
  .game-seabattle .ff { grid-template-rows: none; grid-template-columns: minmax(0, 1fr) 10px minmax(0, 1fr); grid-template-areas: "near seam far"; min-height: 560px; }
  .game-seabattle .ff-half.p0 { --rot: 90deg; }
  .game-seabattle .ff-half.p1 { --rot: -90deg; }
  .game-seabattle .ff-in { width: 100cqh; height: 100cqw; }
  .game-seabattle .ff-seam { background: repeating-linear-gradient(180deg, #1f5d75 0 14px, #8fc9dc 14px 28px); }
}
@media (max-width: 520px) {
  .game-seabattle .ff { height: auto; min-height: 0; grid-template-rows: 740px 10px 740px; }
  .game-seabattle .ff-head { font-size: 1rem; }
}
main#app:has(> .game-seabattle .ff) { max-width: none; }
@media (min-aspect-ratio: 5/4) {
  .game-seabattle .sb-play { grid-template-columns: auto minmax(240px, 360px); grid-template-rows: auto auto auto 1fr; grid-template-areas: "big strip" "big aim" "big info" "big own"; justify-content: center; }
  .game-seabattle .sb-big { width: min(calc(100vh - 200px), calc(100vw - 420px), 660px); width: min(calc(100dvh - 200px), calc(100vw - 420px), 660px); }
  .game-seabattle .sb-small, .game-seabattle .sb-hidden-sea, .game-seabattle .sb-peek { width: min(220px, 100%); }
  .game-seabattle .sb-hidden-sea { height: 80px; }
  .game-seabattle .sb-banner { margin-bottom: 8px; }
  .game-seabattle .sb-place { grid-template-columns: auto minmax(260px, 380px); justify-content: center; align-items: start; }
  .game-seabattle .sb-place .sb-big { width: min(calc(100vh - 150px), calc(100vw - 440px), 640px); width: min(calc(100dvh - 150px), calc(100vw - 440px), 640px); }
}
@media (max-width: 520px) {
  .game-seabattle .sb-btnrow .btn { font-size: .9rem; }
  .game-seabattle .sb-shipbtn { min-height: 48px; }
  .game-seabattle .sb-play .sb-info { font-size: .95rem; gap: 6px; }
  .game-seabattle .sb-fl { gap: 2px 8px; padding: 4px 8px; }
  .game-seabattle .sb-fl-name { min-width: 0; }
  .game-seabattle .sb-sil { height: 15px; width: calc(var(--len) * 11px); }
  .game-seabattle .sb-sil.sunk::after { line-height: 15px; font-size: 10px; }
  .game-seabattle .sb-fl-stat small { display: none; }
  .game-seabattle .sb-banner { font-size: 1.15rem; }
  .game-seabattle .sb-aimmsg { font-size: .92rem; }
  .game-seabattle .sb-log { font-size: .85rem; padding: 4px 8px; }
  .game-seabattle .sb-chip { font-size: .85rem; padding: 1px 4px; }
}`;
      document.head.appendChild(h('style', { id: 'css-seabattle' }, css));
    }

    setup();
    return () => {
      alive = false; dropOffer(); ffTimers.forEach(clearTimeout); FF = null;
      const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
    };
  },
});
