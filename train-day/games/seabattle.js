// games/seabattle.js — Sea Battle: hide a fleet on a secret 8x8 sea, take turns firing. 2–3 players, pass-the-iPad.
// Saves itself in TD.store after every move, so a game can be paused and carried on later.
// Sounds go through TD.sound (quiet unless sound is on); TD.beep is the old fallback.
const sbSnd = (n, old) => { if (TD.sound) TD.sound(n); else if (old) TD.beep(old); };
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
    <p><b>Face to face</b> (2 players, on the iPad): lay the iPad flat between you. Each half of the screen faces its player. You both hide your boats at the same time. Eyes on your own side! <b>Pass the iPad</b>: take turns hiding while everyone else looks away. On a phone, pass it: the screen is too small for two halves.</p>
    <ol>
      <li>Tap a boat in the list. Then tap a square on your sea. Or drag the boat onto your sea.</li>
      <li>While you drag or hold, an outline shows where it goes. Green fits. Red has no room.</li>
      <li>To turn a boat, tap it again. It turns around the square you tap. <b>↻ Turn</b> also works.</li>
      <li>To move a boat, drag it. Or tap it, then tap a new square. <b>🎲 Random</b> places all four for you.</li>
      <li>Press <b>Ready</b>. Pass the iPad on, or wait for the other player.</li>
    </ol>
    ${SB_RULES.placing}
    <h3>On your turn</h3>
    <ol>
      <li>The big sea is the one you fire at. With 3 players, tap a name in the fleet strip to choose whose sea.</li>
      <li>Say a square out loud, like "C4". Tap it to aim. A crosshair appears.</li>
      <li>Tap <b>🔥 Fire</b>, or tap the same square again.</li>
      <li>The shell lands on the square. Read the result out loud. <b>Splash</b> is water. <b>Hit</b> is a boat. <b>Sunk</b> means every square of that boat is hit.</li>
      <li>Tap <b>Done, pass on</b>. Fired at the wrong square? Tap <b>↶ Take back</b> and ask the others. They say yes or no.</li>
    </ol>
    <p>Face to face: only the player whose turn it is can tap. The shell flies onto your aim, and both halves show the result. The turn then passes by itself.</p>
    <p>The fleet strip shows every player's 4 boats. A sunk boat turns dark. 🎯 counts shots fired, 💥 counts hits. Your fleet shows how many hits you have taken. Hold <b>🙈 Peek</b> to see which boats are hit.</p>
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
      <li>House rule <b>Say which boat is hit</b> (on the setup screen): a hit names the boat, like "Hit: Appa's ferry". The fleet strip counts the hits on each boat. It never shows the square. Easier for a younger player.</li>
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
    const SKEY = 'seabattle:sit', SAYKEY = 'seabattle:sayboat';
    // Face to face needs two halves of a big screen. On a phone (under 600 px wide) the halves don't fit: pass it.
    const narrow = () => innerWidth < 600;
    const sitPick = () => (narrow() || TD.store.get(SKEY, 'face') === 'pass' ? 'pass' : 'face');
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
    // hits on boat si of player p (only shown with the house rule "Say which boat is hit"), and all hits taken by p
    const hitsOn = (p, si) => S.fleets[p][si].filter(([r, c]) => !!S.shots[p][idx(r, c)]).length;
    const hitsTaken = (p) => S.shots[p].filter((sh) => sh && sh[1]).length;
    // shots fired and hits scored by player p, on every other sea
    function stats(p) {
      let shots = 0, hits = 0;
      S.shots.forEach((sea) => sea.forEach((sh) => { if (sh && sh[0] === p) { shots++; if (sh[1]) hits++; } }));
      return { shots, hits };
    }

    // ---------- motion (td-fx.js) ----------
    // A shot is seen where it lands: a splash ring on water, a soft burst on a hit, and a sunk boat darkens with a
    // short pop. Every effect shows its end state at once with reduced motion. Nothing here changes the game state.
    const fxOn = () => !!(TD.fx && !TD.fx.still());
    const snd = (n) => { if (TD.sound) TD.sound(n); };
    function splash(grid, k) {
      if (!fxOn() || !window.gsap) return Promise.resolve();
      const ring = placeAtGrid(h('div', { class: 'sb-splash', 'aria-hidden': 'true' }), Math.floor(k / N), k % N);
      grid.appendChild(ring);
      return new Promise((res) => {
        window.gsap.fromTo(ring, { scale: 0.35, opacity: 0.95 }, { scale: 1.9, opacity: 0, duration: 0.62, ease: 'power2.out',
          onComplete: () => { ring.remove(); res(); }, onInterrupt: () => { ring.remove(); res(); } });
      });
    }
    // The shot that just landed on a drawn sea: the mark lands, then a splash or a burst; a new sunk boat pops.
    function showShot(grid, e) {
      if (!grid || !TD.fx) return Promise.resolve();
      const k = idx(e.rc[0], e.rc[1]);
      const mark = grid.querySelector('.sb-mark.last');
      const steps = [];
      if (mark) steps.push(() => TD.fx.land(mark.firstChild || mark, { sound: e.res === 'miss' ? 'splash' : 'boom-soft' }));
      steps.push(() => (e.res === 'miss' ? splash(grid, k) : mark ? TD.fx.burst(mark, '#e4572e', { n: 9, spread: 34 }) : null));
      return TD.fx.sequence(steps);
    }
    // A boat that just sank: its silhouette (on every strip that shows it) and its drawn boat pop once.
    function popSunk(scope, si) {
      if (!scope || !TD.fx || si == null) return;
      scope.querySelectorAll('.sb-sil[data-si="' + si + '"].sunk, .sb-ship[data-si="' + si + '"].sunk').forEach((el) => TD.fx.pop(el, { scale: 1.25 }));
    }
    // The sinking moment: on the sea it was fired at, the sunk boat's icon tips and slides down, and one ring spreads
    // from the boat's middle (about 0.6 s). The tipped icon is the CSS end state, so reduced motion shows it at once.
    function sinkFx(g, p, si) {
      if (!g || si == null) return;
      const ship = g.querySelector('.sb-ship.sunk[data-si="' + si + '"]');
      if (!ship || !fxOn() || !window.gsap) return;
      const ico = ship.querySelector('.sb-ship-ico');
      if (ico) window.gsap.from(ico, { rotation: -20, y: '-=6', opacity: 1, duration: 0.6, ease: 'power2.in' });
      window.gsap.from(ship, { opacity: 0.55, duration: 0.6, ease: 'power1.out' });
      const cells = S.fleets[p][si], mid = cells[Math.floor((cells.length - 1) / 2)];
      splash(g, idx(mid[0], mid[1]));
    }
    // One line per boat of player p for the end board: when it was first hit and when it sank. viewer: the player
    // reading it (face to face: "your shot 6"), or null (pass the iPad: the shooter's name). Shots saved by older
    // versions have no shot number; their lines leave the numbers out.
    function boatLines(p, viewer) {
      const who = (by) => (by === viewer ? 'your' : P(by).name + "'s");
      return h('ul', { class: 'sb-boatlines' }, SHIPS.map((sp, si) => {
        const hits = S.fleets[p][si].map(([r, c]) => S.shots[p][idx(r, c)]).filter(Boolean);
        const nums = hits.every((x) => x[2] != null);
        const sorted = hits.slice().sort((a, b) => a[2] - b[2]);
        let txt;
        if (!hits.length) txt = 'never found';
        else {
          const f = sorted[0], l = sorted[sorted.length - 1], sunk = hits.length === sp.len;
          const found = nums ? 'found on ' + who(f[0]) + ' shot ' + f[2] : 'found';
          txt = found + (sunk ? (nums ? ', sunk on ' + (l[0] === f[0] ? '' : who(l[0]) + ' ') + 'shot ' + l[2] : ', sunk') : ', still afloat');
        }
        return h('li', null, sp.icon + ' ' + (viewer === p ? 'Your ' + sp.name : viewer == null ? sp.label : P(p).name + "'s " + sp.name) + ': ' + txt);
      }));
    }
    // Screen point -> sea square (row, col as decimals). Measured from three squares, so it works on a half that is
    // turned 90° or 180°.
    function seaBasis(g) {
      const c = (k) => TD.fx.where(g.querySelector('.sb-cell[data-rc="' + k + '"]'));
      const o = c(0), a = c(1), b = c(N);
      const ex = { x: a.x - o.x, y: a.y - o.y }, ey = { x: b.x - o.x, y: b.y - o.y }, det = ex.x * ey.y - ex.y * ey.x || 1;
      return (pt) => { const dx = pt.x - o.x, dy = pt.y - o.y; return { c: (dx * ey.y - dy * ey.x) / det, r: (ex.x * dy - ex.y * dx) / det }; };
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
          style: '--sc:' + SHIPS[sp.si].color, 'data-si': String(sp.si),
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

    // One boat silhouette: public information only. Sunk boats are dark. With the house rule "Say which boat is hit",
    // a boat that is hit but afloat shows how many hits it has taken (never which square).
    function sil(p, si) {
      const sunk = isSunk(p, si), n = S.sayBoat && !sunk ? hitsOn(p, si) : 0;
      return h('span', {
        class: 'sb-sil' + (sunk ? ' sunk' : ''), style: '--len:' + SHIPS[si].len, 'data-si': String(si),
        title: SHIPS[si].label + (sunk ? ', sunk' : n ? ', ' + n + (n > 1 ? ' hits' : ' hit') : ''),
      }, n ? h('b', { class: 'sb-sil-n' }, '💥' + n) : null);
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
        h('span', { class: 'sb-fl-boats', title: afloat(p) + ' of 4 boats afloat' }, S.fleets[p].map((_, i) => sil(p, i))),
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
        root.appendChild(h('div', { class: 'card sb-resume mb' },
          h('h2', null, 'A game is saved'),
          h('p', { class: 'muted' }, resumeLine(saved)),
          h('div', { class: 'row mt' },
            h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue' + (saved.face && !narrow() ? ' (face to face)' : '')),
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
        sbSnd('tap', 'tick');
      };
      // A fresh setup starts at 2 players: face to face on the iPad, the way the family plays it most.
      if (TD.store.get('count:seabattle', null) == null) TD.store.set('count:seabattle', 2);
      // How are you sitting? Face to face (2 players, iPad flat between them) or pass the iPad (2 or 3 players).
      // Face to face is greyed out for 3 players and on a phone; tapping it with 3 players switches to 2.
      const sitSeg = h('div', { class: 'seg' });
      const sitNote = h('p', { class: 'muted small mt sb-sitnote' });
      let form = null;
      const count = () => (form ? form.querySelectorAll('.name-input').length : 2);
      const drawSit = () => {
        TD.clear(sitSeg);
        const n = count(), phone = narrow();
        const faceOk = n === 2 && !phone;
        const pick = faceOk ? sitPick() : 'pass';
        [['face', 'Face to face'], ['pass', 'Pass the iPad']].forEach(([v, label]) => sitSeg.appendChild(h('button', {
          class: 'seg-btn' + (pick === v ? ' on' : '') + (v === 'face' && !faceOk ? ' sb-off' : ''),
          disabled: v === 'face' && phone, 'aria-disabled': v === 'face' && !faceOk ? 'true' : null,
          onclick: () => {
            if (v === 'face' && n !== 2) { // with 3 players, Face to face switches to 2 players
              const two = form && Array.from(form.querySelectorAll('.seg-btn')).find((b) => b.textContent === '2 players');
              if (two) two.click();
            }
            TD.store.set(SKEY, v); sbSnd('tap', 'tick'); drawSit();
          },
        }, label, v === 'face' && n !== 2 && !phone ? h('small', null, ' (2 players only)') : null)));
        sitNote.textContent = phone ? 'Face to face needs the iPad: each player gets half the screen, and a phone is too small for two halves. On a phone, pass it.'
          : 'Face to face: lay the iPad flat between 2 players. Each half of the screen faces its player. No passing. Pass the iPad: for 3 players, or sitting side by side.';
      };
      // House rule, off unless chosen: a hit names the boat (never the square).
      const sayBtn = h('button', { class: 'btn ghost sb-sayboat' });
      const drawSay = () => { const on = !!TD.store.get(SAYKEY, false); sayBtn.classList.toggle('on', on); sayBtn.textContent = '📣 Say which boat is hit: ' + (on ? 'on' : 'off'); };
      sayBtn.onclick = () => { TD.store.set(SAYKEY, !TD.store.get(SAYKEY, false)); sbSnd('tap', 'tick'); drawSay(); };
      drawSay();
      form = TD.playerSetup(root, {
        id: 'seabattle', min: 2, max: 3, title: "Who's playing Sea Battle?", startLabel: 'Hide the boats',
        extra: h('div', null,
          h('h3', { class: 'mt' }, 'How are you sitting?'), sitSeg, sitNote,
          h('p', { class: 'muted small' }, 'Each player hides a ferry, a speedboat, a fishing boat and a canoe. Starting a new game replaces any saved game.'),
          h('h3', { class: 'mt' }, 'Make it yours'),
          h('div', { class: 'row sb-showrow' }, sayBtn, h('p', { class: 'muted small sb-shownote' }, 'House rule for an easier game: a hit names the boat, like "Hit: Appa\'s ferry". It never shows the square.')),
          h('div', { class: 'row sb-showrow' }, showMe, showNote)),
      }, (ps) => startNew(ps));
      // the player count lives in TD.playerSetup: redraw the sitting choice after any tap on the form
      if (form) form.addEventListener('click', () => setTimeout(() => { if (sitSeg.isConnected) drawSit(); }, 0));
      drawSit();
    }
    // The resume card says who is playing, whose turn it is and how many boats each fleet has left.
    function resumeLine(sv) {
      const names = sv.players.map((p) => p.name).join(', ');
      if (sv.phase === 'place') return names + ' · hiding boats';
      const afl = sv.players.map((_, p) => (sv.fleets[p] || []).filter((cells) => !cells.every(([r, c]) => sv.shots[p][r * N + c])).length);
      const who = sv.players[sv.turn] ? sv.players[sv.turn].name : '';
      const turn = sv.phase === 'over' ? 'last shot fired' : sv.pending ? who + ' fired, pass on next' : who + ' to fire';
      return names + ' · ' + turn + ' · boats afloat ' + afl.join(' v ') + ' · shot ' + sv.shotCount;
    }

    // first: face to face only. The players stay in their seats (index 0 near, 1 far) and `first` says who fires
    // first, so Play again keeps each person on their own edge.
    function startNew(players, face, first) {
      const ff = players.length === 2 && !narrow() && (face == null ? sitPick() === 'face' : !!face);
      S = {
        v: 1, players, phase: 'place', placeIdx: 0, draft: [],
        fleets: players.map(() => []), shots: players.map(() => Array(N * N).fill(null)),
        turn: 0, aim: players.map(() => -1), log: [], shotCount: 0, pending: null, winner: -1,
      };
      if (TD.store.get(SAYKEY, false)) S.sayBoat = true;
      if (ff) { S.face = true; S.drafts = [[], []]; S.ready = [false, false]; S.first = first ? 1 : 0; S.plan = [-1, -1]; }
      save();
      if (ff) renderFace(); else goPlace();
    }

    // A face-to-face save opened on a phone plays on in the pass-the-iPad layout (the halves don't fit).
    function faceToPass() {
      if (S.phase === 'place') {
        [0, 1].forEach((k) => { if (S.ready && S.ready[k] && S.drafts[k].filter(Boolean).length === SHIPS.length) S.fleets[k] = SHIPS.map((sh, j) => cellsOf(S.drafts[k][j], sh.len)); });
        S.placeIdx = S.fleets[0].length ? (S.fleets[1].length ? 2 : 1) : 0;
        S.draft = S.placeIdx < 2 ? (S.drafts[S.placeIdx] || []) : [];
        if (S.placeIdx >= 2) { S.phase = 'play'; S.turn = S.first || 0; }
      }
      S.face = false; delete S.drafts; delete S.ready; delete S.plan;
      save();
    }

    function resume() {
      if (S.face && narrow()) faceToPass();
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
    // onAct(kind, si): told about 'pick', 'place', 'turn', 'random' and 'clear' (the in-half guided turn listens).
    // Taps on boats are read on pointerup (a press that moved less than 8 px): Draggable on a boat swallows the
    // browser's click and, in WebKit, may send its own click late (over 700 ms seen under load). After a pointerup
    // handles a tap, the next click on that element is ignored; the next pointerdown clears that flag.
    function makePlacer(draft, repaint, onAct) {
      const st = { sel: SHIPS.findIndex((_, i) => !draft[i]), vert: false, last: -1, ghost: null, turns: 0, dragging: 0, picked: {},
        msg: 'Tap a boat, then tap a square on your sea. Hold to see it first.' };
      const act = (k, si) => { if (onAct) onAct(k, si); };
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
          sbSnd('tap', 'tick'); act('pick', here); repaint(); return;
        }
        if (st.sel < 0) { st.msg = 'All four boats are on your sea. Tap a boat to move or turn it, or press Ready.'; sbSnd('nope', 'bad'); repaint(); return; }
        const pl = clampPl(r, c, st.vert, SHIPS[st.sel].len);
        if (!fits(draft, st.sel, pl)) {
          st.ghost = { si: st.sel, pl };
          st.msg = 'No room: the red outline overlaps another boat. Try another square.';
          sbSnd('nope', 'bad'); repaint(); return;
        }
        draft[st.sel] = pl; sbSnd('place', 'tick'); st.last = st.sel;
        const nxt = SHIPS.findIndex((_, i) => !draft[i]);
        st.sel = nxt;
        st.msg = (nxt >= 0 ? 'To turn the ' + SHIPS[st.last].name + ', tap it again. Or tap a square for the ' + SHIPS[nxt].name + '.'
          : 'All four boats are hidden. Tap a boat with ↻ to turn it, or press Ready.');
        save(); act('place', st.last); repaint();
      }
      function turn(target, pr, pc) {
        // Turn the boat tapped (around the tapped square), else the picked boat if it is on the sea, else the one
        // just placed (around its first square).
        st.ghost = null;
        const t = typeof target === 'number' ? target : turnableNow();
        if (t >= 0) {
          const d = draft[t];
          const pl = pr == null ? turnAround(draft, t, d.r, d.c) : turnAround(draft, t, pr, pc);
          if (pl) { draft[t] = pl; st.vert = pl.v; st.turns++; save(); st.msg = 'Turned the ' + SHIPS[t].name + (pl.v ? ' to go down.' : ' to go across.'); sbSnd('tap', 'tick'); act('turn', t); }
          else { st.msg = 'No room to turn the ' + SHIPS[t].name + ' here. Move it first.'; sbSnd('nope', 'bad'); }
        } else { st.vert = !st.vert; st.msg = 'Boats will now go ' + (st.vert ? 'down.' : 'across.'); sbSnd('tap', 'tick'); }
        repaint();
      }
      let placeDrag = null; // set by sea(): drags a boat from the list onto the sea drawn last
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
        // Drag a boat (on the sea, or from the list) to place it: a green outline shows where it fits, a red one where
        // it doesn't. A boat dropped where it doesn't fit glides back. Taps work as before. A boat dragged from the list
        // fades (sb-lifted), so the outline on the sea is what she watches.
        const dragPlace = (el, si, vert) => {
          if (!TD.fx || !TD.fx.drag) return;
          let base = null, dg = null;
          const where = () => {
            const len = SHIPS[si].len, m = base(TD.fx.where(el));
            let r = Math.round(vert ? m.r - (len - 1) / 2 : m.r), c = Math.round(vert ? m.c : m.c - (len - 1) / 2);
            const inside = m.r > -1 && m.c > -1 && m.r < N && m.c < N;
            r = Math.max(0, Math.min(vert ? N - len : N - 1, r)); c = Math.max(0, Math.min(vert ? N - 1 : N - len, c));
            const pl = { r, c, v: vert };
            return { si, pl, ok: inside && fits(draft, si, pl), inside };
          };
          const show = () => {
            if (dg) { dg.remove(); dg = null; }
            const pv = where();
            if (pv.inside) { dg = outline(pv, ' drag'); g.appendChild(dg); }
          };
          const ctl = TD.fx.drag(el, {
            targets: [g], snap: false, liftScale: 1.06,
            bounds: g.closest('.ff-half') || null,
            onStart: () => { st.dragging++; base = seaBasis(g); st.ghost = null; if (el.classList.contains('sb-shipbtn')) el.classList.add('sb-lifted'); if (pvEl) { pvEl.remove(); pvEl = null; } show(); },
            onDrop: () => {
              st.dragging = Math.max(0, st.dragging - 1);
              el.classList.remove('sb-lifted');
              const pv = where();
              if (dg) { dg.remove(); dg = null; }
              if (!pv.ok) {
                st.msg = pv.inside ? 'No room there: it would overlap another boat. Try another spot.' : 'Drop the boat on your sea.';
                snd('nope');
                return false;
              }
              draft[si] = pv.pl; st.last = si; st.vert = vert;
              const nxt = SHIPS.findIndex((_, i) => !draft[i]);
              st.sel = nxt;
              st.msg = nxt >= 0 ? 'To turn the ' + SHIPS[si].name + ', tap it again. Or drag the ' + SHIPS[nxt].name + ' onto your sea.'
                : 'All four boats are hidden. Tap a boat with ↻ to turn it, or press Ready.';
              snd('place'); save(); act('place', si); repaint();
              return true;
            },
            onCancel: () => { st.dragging = Math.max(0, st.dragging - 1); el.classList.remove('sb-lifted'); if (dg) { dg.remove(); dg = null; } repaint(); },
          });
          if (ctl.draggable) {
            ctl.draggable.vars.dragClickables = true; // the boat list holds buttons
            ctl.draggable.addEventListener('drag', show);
          }
          return ctl;
        };
        // Boats on the sea: drag to move; a tap still goes to the square under it (tap again to turn).
        g.querySelectorAll('.sb-ship').forEach((el) => {
          const si = +el.dataset.si;
          let down = null, eatClick = false;
          const tapHere = (x, y) => {
            const m = seaBasis(g)({ x, y }), r = Math.round(m.r), c = Math.round(m.c);
            if (r >= 0 && c >= 0 && r < N && c < N) placeAt(r, c);
          };
          el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; eatClick = false; });
          el.addEventListener('pointerup', (e) => {
            const d = down; down = null;
            if (d && !st.dragging && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) { eatClick = true; tapHere(e.clientX, e.clientY); }
          });
          el.addEventListener('pointercancel', () => { down = null; });
          // the click after a handled pointerup is the same tap; a click at (0, 0) carries no position
          el.addEventListener('click', (e) => {
            if (eatClick) { eatClick = false; return; }
            if (e.clientX === 0 && e.clientY === 0 && !e.isTrusted) return;
            tapHere(e.clientX, e.clientY);
          });
          dragPlace(el, si, draft[si].v);
        });
        placeDrag = (btn, si) => dragPlace(btn, si, draft[si] ? draft[si].v : st.vert);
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
        g.addEventListener('pointermove', (e) => { if (st.dragging) return; if (e.pointerType === 'mouse' || downK != null) showPv(cellAt(e)); });
        g.addEventListener('pointerup', (e) => {
          const k = cellAt(e), d = downK; downK = null;
          if (k != null && d != null && k !== d) { upAt = Date.now(); placeAt(Math.floor(k / N), k % N); }
        });
        g.addEventListener('pointerleave', () => { if (downK == null) showPv(null); });
        g.addEventListener('pointercancel', () => { downK = null; showPv(null); });
        return g;
      }
      // The boat list: tap a boat, then a square. A boat not yet on the sea can also be dragged onto it.
      const choose = (i) => {
        const s = SHIPS[i];
        st.ghost = null; st.sel = i; if (draft[i]) st.vert = draft[i].v;
        st.msg = draft[i] ? 'Tap a new square to move the ' + s.name + ', or press Turn.' : 'Tap a square for the ' + s.name + ', or drag it onto your sea.';
        st.picked[i] = true; snd('tap'); act('pick', i); repaint();
      };
      const shipList = () => {
        const list = h('div', { class: 'sb-shiplist' }, SHIPS.map((s, i) => {
          let down = null, eatClick = false;
          return h('button', {
            class: 'sb-shipbtn' + (i === st.sel ? ' on' : '') + (draft[i] ? ' done' : ''),
            style: '--sc:' + s.color, 'data-si': String(i),
            onpointerdown: (e) => { down = { x: e.clientX, y: e.clientY }; eatClick = false; },
            onpointerup: (e) => {
              const d = down; down = null;
              if (d && !st.dragging && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) { eatClick = true; choose(i); }
            },
            onpointercancel: () => { down = null; },
            onclick: () => { if (eatClick) { eatClick = false; return; } choose(i); },
          }, h('span', { class: 'sb-ico' }, s.icon),
            h('span', { class: 'sb-nm' }, s.label, h('span', { class: 'sb-boxes' }, '■'.repeat(s.len))),
            draft[i] ? h('span', { class: 'sb-tick' }, '✓') : null);
        }));
        // the sea is drawn first, so placeDrag knows it; wire the buttons once they are on the page
        requestAnimationFrame(() => { if (!list.isConnected || !placeDrag) return; list.querySelectorAll('.sb-shipbtn:not(.done)').forEach((b) => placeDrag(b, +b.dataset.si)); });
        return list;
      };
      const buttons = () => h('div', { class: 'sb-btnrow' },
        h('button', { class: 'btn', onclick: () => turn() }, '↻ Turn ' + (st.vert ? '⬇️' : '➡️')),
        h('button', { class: 'btn', onclick: () => {
          const d = randomDraft(); d.forEach((x, i) => { draft[i] = x; });
          st.ghost = null; st.sel = -1; st.last = -1; st.msg = 'Boats placed at random. Press Random again for a new mix.'; sbSnd('tap', 'tick'); save(); act('random'); repaint();
        } }, '🎲 Random'),
        h('button', { class: 'btn ghost', onclick: () => {
          draft.length = 0; st.ghost = null; st.sel = 0; st.last = -1; st.msg = 'Sea cleared. Tap a boat, then a square.'; sbSnd('tap', 'tick'); save(); act('clear'); repaint();
        } }, 'Clear'));
      const left = () => SHIPS.length - draft.filter(Boolean).length;
      return { st, sea, shipList, buttons, left };
    }
    // The guided turn for hiding boats (pass the iPad, with TD.guide). Steps that need a result wait for it: the
    // ferry on the sea, then the ferry turned.
    const PLACE_TEXT = [
      'These are your 4 boats. Tap the ferry. It is 4 squares long.',
      'Now tap B2. The ferry drops onto your sea there.',
      'Tap the ferry again. It turns around the square you tap. You can also drag a boat to move it.',
      'Your go. Hide the other 3 boats, or tap 🎲 Random. Then press Ready.',
    ];
    const placeSteps = (scope, pl, draft) => {
      const cellBtn = (k) => () => root.querySelector(scope + ' .sb-placing .sb-cell[data-rc="' + k + '"]');
      return [
        { target: () => root.querySelector(scope + ' .sb-shipbtn'), text: PLACE_TEXT[0], until: () => !!pl.st.picked[0] || !!draft[0] },
        { target: cellBtn(idx(1, 1)), text: PLACE_TEXT[1], until: () => !!draft[0] },
        { target: () => root.querySelector(scope + ' .sb-placing .sb-ship[data-si="0"]'), text: PLACE_TEXT[2], until: () => pl.st.turns > 0 },
        { target: () => root.querySelector(scope + ' .sb-btnrow'), next: true, text: PLACE_TEXT[3] },
      ];
    };
    // The offer card sits under the turn banner, not over it (pass the iPad).
    const offerBelow = (banner) => {
      if (!offerCard || !banner) return;
      const b = banner.getBoundingClientRect();
      if (b.bottom > 0) offerCard.style.top = Math.round(b.bottom + 8) + 'px';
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
          h('button', { class: 'btn primary big wide sb-ready', disabled: left > 0, onclick: done }, left ? 'Place ' + left + ' more ⛵' : 'Ready')));
      }
      function done() {
        dropOffer();
        S.fleets[pi] = SHIPS.map((s, i) => cellsOf(draft[i], s.len));
        S.draft = [];
        S.placeIdx++;
        while (S.placeIdx < S.players.length && S.fleets[S.placeIdx] && S.fleets[S.placeIdx].length) S.placeIdx++;
        sbSnd('pop', 'good');
        if (S.placeIdx < S.players.length) { save(); goPlace(); return; }
        S.phase = 'play'; S.turn = 0;
        save();
        goTurn();
      }
      paint();
      if (pi === 0 && !draft.some(Boolean)) { maybeGuide(G_PLACE, () => placeSteps('.sb-place', pl, draft)); offerBelow(banner); }
    }

    // ---------- face to face: two players, the iPad flat between them, no passing ----------
    // The screen splits into two halves, each turned to face its player (portrait: the far half is turned 180°;
    // landscape: left and right halves turn toward their edges). Both hide their boats at the same time on their
    // own half. While firing, each half shows only its own shots at the other sea, its own fleet as public
    // information (silhouettes, sunk boats, a hit count), and its own buttons. Damage per boat shows only while
    // Hold to peek is held, as a small map at that player's edge. Only the player whose turn it is can tap the sea.
    // The players keep their seats: index 0 is the near half (bottom, or left in landscape), 1 the far half.
    let FF = null;
    const ffTimers = [];
    function renderFace() {
      dropOffer();
      TD.clear(root);
      window.scrollTo(0, 0);
      if (!S.drafts) S.drafts = [[], []];
      if (!S.ready) S.ready = [false, false];
      if (!S.plan) S.plan = [-1, -1];
      if (S.first == null) S.first = 0;
      const halves = [0, 1].map((i) => {
        const body = h('div', { class: 'ff-body' });
        const half = h('div', { class: 'ff-half p' + i, style: '--pc:' + P(i).color }, h('div', { class: 'ff-in' }, body));
        return { half, body };
      });
      const seam = h('div', { class: 'ff-seam', 'aria-hidden': 'true' });
      root.appendChild(h('div', { class: 'ff' }, halves[1].half, seam, halves[0].half));
      // offer: a "Show me how" button in each half while it has placed nothing yet (first game, or asked for)
      const forced = forceGuide.has(G_PLACE); forceGuide.delete(G_PLACE);
      const forcedFire = forceGuide.has(G_FIRE); forceGuide.delete(G_FIRE);
      FF = { halves, seam, busy: false, flyK: -1, news: [null, null], ask: null, forceFire: forcedFire,
        offerPlace: !TD.guideSeen(G_PLACE) || forced, offerFire: !TD.guideSeen(G_FIRE) || forcedFire,
        ui: [0, 1].map((i) => ({ placer: S.phase === 'place' ? makePlacer(S.drafts[i], () => ffPaint(i)) : null,
          hide: false, aim: S.phase === 'play' && S.shotCount === 0 ? (S.plan[i] >= 0 ? S.plan[i] : -1) : -1, msg: '', peek: false, tour: null })) };
      if (S.phase === 'place' && forced) [0, 1].forEach((i) => { if (!S.ready[i] && !S.drafts[i].some(Boolean)) tourStart(i, 'place'); });
      if (S.phase === 'play' && S.shotCount === 0 && forcedFire) tourStart(S.first, 'fire');
      ffPaint(0); ffPaint(1);
    }
    function ffPaint(i) {
      if (!FF) return;
      const { half, body } = FF.halves[i];
      half.classList.remove('active', 'win', 'wait');
      tourCheck(i);
      TD.clear(body);
      if (S.phase === 'place') ffPlace(i, half, body);
      else if (S.phase === 'play') ffFire(i, half, body);
      else ffOver(i, half, body);
      tourDraw(i);
    }

    // ---------- the guided turn inside one half ----------
    // Face to face, each half runs its own guided turn: a tip box at the top of that half's panel (facing its player)
    // and a glow on the thing to tap. Nothing is dimmed, so the other player can hide boats or play at the same time.
    // A step moves on when the game shows its result (done()), or with Next.
    function tourSteps(i, kind) {
      const u = FF.ui[i], q = (sel) => () => FF.halves[i].half.querySelector(sel);
      if (kind === 'place') {
        const draft = S.drafts[i], pl = () => u.placer || { st: { picked: {}, turns: 0 } };
        return [
          { text: PLACE_TEXT[0], target: q('.sb-shipbtn[data-si="0"]'), done: () => !!pl().st.picked[0] || !!draft[0] },
          { text: PLACE_TEXT[1], target: q('.sb-placing .sb-cell[data-rc="' + idx(1, 1) + '"]'), done: () => !!draft[0] },
          { text: PLACE_TEXT[2], target: q('.sb-placing .sb-ship[data-si="0"]'), done: () => pl().st.turns > 0 },
          { text: PLACE_TEXT[3], target: q('.sb-btnrow'), next: true },
        ];
      }
      const opp = 1 - i;
      const k0 = [idx(3, 3), idx(2, 4), idx(4, 2)].find((k) => !S.shots[opp][k]);
      const sq = coord(Math.floor(k0 / N), k0 % N);
      return [
        { text: 'Say a square out loud, like "' + sq + '". Then tap it to aim.', target: q('.ff-sea .sb-cell[data-rc="' + k0 + '"]'), done: () => u.aim >= 0 || S.shotCount > 0 },
        { text: 'The crosshair shows your aim. Tap 🔥 Fire.', target: q('.sb-fire'), done: () => S.shotCount > 0 && !FF.busy },
        { text: 'Splash means water. Hit means a boat. Sunk means every square of that boat is hit. Now it is ' + P(opp).name + "'s go.", target: q('.ff-news'), next: true },
      ];
    }
    function tourStart(i, kind) {
      FF.ui[i].tour = { kind, id: kind === 'place' ? G_PLACE : G_FIRE, steps: tourSteps(i, kind), k: 0 };
      if (kind === 'place') FF.offerPlace = false; else FF.offerFire = false;
    }
    function tourEnd(i) {
      const t = FF.ui[i].tour;
      if (!t) return;
      TD.store.set('guide:' + t.id, true);
      FF.ui[i].tour = null;
    }
    function tourCheck(i) {
      const t = FF.ui[i].tour;
      if (!t) return;
      if ((t.kind === 'place' && S.phase !== 'place') || (t.kind === 'fire' && S.phase !== 'play')) { tourEnd(i); return; }
      while (t.k < t.steps.length && t.steps[t.k].done && t.steps[t.k].done()) t.k++;
      if (t.k >= t.steps.length) tourEnd(i);
    }
    function tourDraw(i) {
      const u = FF.ui[i], t = u.tour, half = FF.halves[i].half;
      half.querySelectorAll('.sb-glow').forEach((el) => el.classList.remove('sb-glow'));
      const panel = half.querySelector('.ff-panel');
      if (!t || !panel) return;
      const st = t.steps[t.k];
      const tgt = st.target();
      if (tgt) tgt.classList.add('sb-glow');
      const last = t.k === t.steps.length - 1;
      panel.prepend(h('div', { class: 'sb-tip', role: 'status' },
        h('p', null, '🧭 ' + st.text),
        h('div', { class: 'sb-tip-foot' },
          h('span', null, (t.k + 1) + ' of ' + t.steps.length),
          st.next ? h('button', { class: 'btn primary sb-tip-next', onclick: () => { t.k++; if (t.k >= t.steps.length) tourEnd(i); sbSnd('tap', 'tick'); ffPaint(i); } }, last ? 'Got it' : 'Next') : null,
          h('button', { class: 'btn ghost sb-tip-skip', onclick: () => { tourEnd(i); sbSnd('tap', 'tick'); ffPaint(i); } }, 'Skip'))));
    }
    const showMeBtn = (i, kind) => h('button', { class: 'btn ghost sb-showme-half', onclick: () => { tourStart(i, kind); sbSnd('tap', 'tick'); ffPaint(i); } }, '🧭 Show me how');

    function ffPlace(i, half, body) {
      const u = FF.ui[i], p = P(i), other = P(1 - i);
      body.appendChild(h('div', { class: 'ff-head' }, h('b', null, S.ready[i] ? '✅ ' + p.name + ': ready' : p.name + ': hide your boats'), h('span', { class: 'ff-eyes' }, '👀 Eyes on your own side!')));
      if (S.ready[i]) {
        // Ready first: plan the first shot on the other player's (still empty) sea, eyes on your own half.
        const plan = S.plan[i];
        body.appendChild(h('div', { class: 'ff-sea-slot' }, h('div', { class: 'ff-seawrap' }, grid(1 - i, 'target', {
          cls: 'ff-sea ff-plan', tapAll: true, aim: plan, aimColor: p.color,
          onTap: (r, c) => { const k = idx(r, c); S.plan[i] = S.plan[i] === k ? -1 : k; save(); sbSnd('tap', 'tick'); ffPaint(i); },
        }))));
        body.appendChild(h('div', { class: 'ff-panel' },
          h('div', { class: 'ff-stack' },
            h('p', { class: 'ff-msg' }, 'Your boats are hidden. While ' + other.name + ' hides: plan your first shot. Tap a square on ' + other.name + "'s sea."),
            h('p', { class: 'ff-news' }, plan >= 0 ? '🎯 First shot: ' + coord(Math.floor(plan / N), plan % N) + '. Tap it again to clear it.' : '')),
          h('button', { class: 'btn ghost', onclick: () => { S.ready[i] = false; save(); sbSnd('tap', 'tick'); ffPaint(i); } }, 'Wait, change my boats')));
        return;
      }
      const pl = u.placer, left = pl.left();
      body.appendChild(h('div', { class: 'ff-sea-slot' }, u.hide
        ? h('div', { class: 'ff-cover' }, h('span', null, '🙈'), h('span', null, 'Hidden'))
        : pl.sea('ff-sea')));
      const offer = FF.offerPlace && !u.tour && !S.drafts[i].some(Boolean);
      body.appendChild(h('div', { class: 'ff-panel' },
        h('div', { class: 'ff-stack' },
          offer ? h('div', { class: 'ff-offer' }, h('span', null, 'First time?'), showMeBtn(i, 'place')) : null,
          pl.shipList(),
          h('p', { class: 'sb-msg ff-msg' }, u.hide ? 'Your sea is hidden. Tap Show my sea to carry on.' : pl.st.msg),
          pl.buttons()),
        h('div', { class: 'ff-row' },
          h('button', { class: 'btn ghost ff-hide' + (u.hide ? ' on' : ''), onclick: () => { u.hide = !u.hide; sbSnd('tap', 'tick'); ffPaint(i); } }, u.hide ? '👀 Show my sea' : '🙈 Hide my sea'),
          h('button', { class: 'btn primary ff-ready', disabled: left > 0, onclick: () => ffReady(i) }, left ? 'Place ' + left + ' more ⛵' : 'Ready'))));
    }
    function ffReady(i) {
      S.ready[i] = true; sbSnd('pop', 'good');
      if (FF.ui[i].tour) tourEnd(i);
      if (S.ready[0] && S.ready[1]) {
        S.fleets = [0, 1].map((k) => SHIPS.map((s, j) => cellsOf(S.drafts[k][j], s.len)));
        S.drafts = [[], []]; S.phase = 'play'; S.turn = S.first || 0;
        save();
        // a first shot planned while waiting becomes the first crosshair
        FF.ui.forEach((u, k) => { u.placer = null; u.hide = false; u.aim = S.plan[k] >= 0 ? S.plan[k] : -1; });
        const f = P(S.turn);
        FF.news = [0, 1].map((k) => ({ kind: 'start', text: 'Both fleets are hidden. ' + (k === S.turn ? 'You fire first, ' + f.name + '.' : f.name + ' fires first.') }));
        FF.halves.forEach((x) => { x.half.classList.remove('ff-go'); void x.half.offsetWidth; x.half.classList.add('ff-go'); });
        if (FF.forceFire) { FF.forceFire = false; tourStart(S.turn, 'fire'); }
        ffPaint(0); ffPaint(1);
        return;
      }
      save(); ffPaint(i);
    }
    // own fleet: public information only (the other player sees this half too). Damage per boat is in Hold to peek.
    const ownFleet = (p) => h('span', { class: 'sb-fl-boats' }, S.fleets[p].map((_, si) => sil(p, si)));
    const otherFleet = (p) => h('span', { class: 'sb-fl-boats', style: '--pc:' + P(p).color }, S.fleets[p].map((_, si) => sil(p, si)));
    const atK = (k) => coord(Math.floor(k / N), k % N);
    function ffFire(i, half, body) {
      const u = FF.ui[i], p = P(i), opp = 1 - i, mine = S.turn === i && !FF.busy;
      if (u.peek) lookAway(opp, null);
      u.peek = false;
      half.classList.add(S.turn === i ? 'active' : 'wait');
      const st = stats(i), shooter = P(S.turn);
      const aimOther = FF.ui[S.turn].aim;
      body.appendChild(h('div', { class: 'ff-head' },
        h('b', { class: 'ff-who' }, S.turn === i ? (FF.busy ? '🔥 ' + p.name + ' fired' : '🎯 ' + p.name + ', your turn')
          : FF.busy ? '🔥 ' + shooter.name + ' fired' : shooter.name + ' is aiming' + (aimOther >= 0 ? ' at ' + atK(aimOther) : '') + '…'),
        h('span', { class: 'ff-count' }, '🎯 ' + st.shots, h('small', null, ' shots'), ' · 💥 ' + st.hits, h('small', null, ' hits'))));
      const lastE = S.log[S.log.length - 1];
      const aimNow = S.turn === i ? (FF.busy ? FF.flyK : u.aim) : -1;
      const seaWrap = h('div', { class: 'ff-seawrap' }, grid(opp, 'target', {
        cls: 'ff-sea', tapAll: true, helper: helperOn(p), onTap: mine ? (r, c) => ffCell(i, r, c) : (r, c) => ffWaitTap(i, r, c),
        aim: aimNow, aimColor: p.color, last: lastE && lastE.by === i ? lastE.rc : null,
      }));
      body.appendChild(h('div', { class: 'ff-sea-slot' }, seaWrap));
      const at = u.aim >= 0 ? atK(u.aim) : '';
      const news = FF.news[i];
      // Hold to peek: a small map of your own sea at your edge of the half; the other half is told to look away.
      const peekBtn = h('button', { class: 'btn ghost sb-peek' }, '🙈 Hold to peek');
      let lastPtr = 0, peekT = 0;
      const setPeek = (v) => {
        clearTimeout(peekT); if (u.peek === v) return; u.peek = v; if (v) sbSnd('tap', 'tick');
        peekBtn.textContent = v ? 'Let go to hide' : '🙈 Hold to peek'; peekBtn.classList.toggle('on', v);
        const old = seaWrap.querySelector('.ff-peekmap'); if (old) old.remove();
        const lastAtMe = [...S.log].reverse().find((e) => e.t === i);
        if (v) seaWrap.appendChild(h('div', { class: 'ff-peekmap' }, h('div', { class: 'ff-peeklab' }, 'Your sea'), grid(i, 'own', { cls: 'ff-own', last: lastAtMe ? lastAtMe.rc : null })));
        lookAway(1 - i, v ? p.name : null);
      };
      peekBtn.addEventListener('pointerdown', (e) => { lastPtr = Date.now(); e.preventDefault(); try { peekBtn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } setPeek(true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => peekBtn.addEventListener(t, () => { lastPtr = Date.now(); setPeek(false); }));
      peekBtn.addEventListener('contextmenu', (e) => e.preventDefault());
      peekBtn.addEventListener('click', () => { if (Date.now() - lastPtr < 1000) return; setPeek(true); peekT = setTimeout(() => setPeek(false), 3000); });
      // Take back asks the other player first: the shooter has already seen the result.
      let undoBtn = null;
      if (lastE && lastE.by === i && !FF.busy) {
        const asking = FF.ask && FF.ask.by === i;
        undoBtn = h('button', { class: 'btn ghost ff-undo', disabled: asking, onclick: () => {
          FF.ask = { by: i, at: lastE.at }; sbSnd('tap', 'tick');
          FF.news[i] = { kind: 'back', text: 'Asking ' + P(opp).name + ': can you take back ' + lastE.at + '?' };
          ffPaint(0); ffPaint(1);
        } }, asking ? 'Asking ' + P(opp).name + '…' : '↶ Take back ' + lastE.at);
      }
      const ask = FF.ask && FF.ask.by === opp ? h('div', { class: 'ff-ask' },
        h('p', null, P(opp).name + ' wants to take back the shot at ' + FF.ask.at + '. OK?'),
        h('div', { class: 'ff-row' },
          h('button', { class: 'btn primary', onclick: () => ffTakeBack() }, '✓ OK'),
          h('button', { class: 'btn ghost', onclick: () => {
            const a = FF.ask; FF.ask = null; sbSnd('tap', 'tick');
            FF.news = [0, 1].map((k) => ({ kind: 'back', text: (k === i ? 'You said no.' : P(i).name + ' said no.') + ' The shot at ' + a.at + ' stays.' }));
            ffPaint(0); ffPaint(1);
          } }, '✗ No'))) : null;
      const waitMsg = S.turn === i ? '' : 'Wait for ' + shooter.name + '. Hold to peek at your boats if you like.';
      const offer = FF.offerFire && !u.tour && S.shotCount === 0 && mine ? h('div', { class: 'ff-offer' }, h('span', null, 'First time?'), showMeBtn(i, 'fire')) : null;
      body.appendChild(h('div', { class: 'ff-panel' },
        h('div', { class: 'ff-stack' },
          offer,
          h('p', { class: 'ff-news' + (news ? ' n-' + news.kind : '') }, news ? news.text : ''),
          ask,
          h('p', { class: 'ff-msg' }, !mine ? waitMsg
            : u.msg || (u.aim >= 0 ? 'Aiming at ' + at + '. Tap 🔥 Fire, or tap ' + at + ' again.' : 'Say a square out loud, like "C4". Tap it on ' + P(opp).name + '\'s sea to aim.')),
          h('div', { class: 'ff-fleet own' }, h('span', { class: 'ff-fl-lab' }, 'Your fleet'), ownFleet(i),
            h('span', { class: 'ff-taken' }, '💥 ' + hitsTaken(i) + (hitsTaken(i) === 1 ? ' hit' : ' hits') + ' on your sea')),
          h('div', { class: 'ff-fleet' }, h('span', { class: 'ff-fl-lab' }, P(opp).name + "'s fleet"), otherFleet(opp)),
          h('div', { class: 'ff-row' }, peekBtn,
            h('button', { class: 'btn ghost sb-helper' + (helperOn(p) ? ' on' : ''), onclick: () => { setHelper(p, !helperOn(p)); sbSnd('tap', 'tick'); ffPaint(i); } }, '🔍 Helper dots: ' + (helperOn(p) ? 'on' : 'off')),
            undoBtn)),
        // the main button sits last, at the player's own edge
        S.turn === i ? h('button', { class: 'btn big sb-fire', style: '--pc:' + p.color, disabled: !mine || u.aim < 0, onclick: () => { if (mine && u.aim >= 0) ffShoot(i); } }, FF.busy ? '🔥 Firing…' : u.aim >= 0 ? '🔥 Fire at ' + at : '🔥 Fire') : null));
    }
    // "Look away" on the other half while a player holds Peek
    function lookAway(j, name) {
      if (!FF) return;
      const wrap = FF.halves[j].half.querySelector('.ff-seawrap');
      if (!wrap) return;
      const old = wrap.querySelector('.ff-lookaway'); if (old) old.remove();
      if (name) wrap.appendChild(h('div', { class: 'ff-lookaway', 'aria-live': 'polite' }, h('span', null, '🙈'), h('span', null, name + ' is peeking. Look away.')));
    }
    // A tap on your sea while the other player aims: a gentle shake and a word, no change.
    function ffWaitTap(i) {
      if (!FF || S.turn === i) return;
      const half = FF.halves[i].half, m = half.querySelector('.ff-msg');
      if (m) m.textContent = "It's " + P(S.turn).name + "'s turn. Watch where " + P(S.turn).name + ' aims.';
      const g = half.querySelector('.ff-sea');
      if (g && TD.fx) TD.fx.shake(g, { px: 4, sound: 'nope' });
    }
    function ffCell(i, r, c) {
      const u = FF.ui[i], k = idx(r, c), opp = 1 - i;
      if (S.turn !== i || FF.busy) return;
      const sh = S.shots[opp][k];
      if (sh) {
        u.msg = coord(r, c) + ' was already fired at (' + (sh[1] ? 'a hit' : 'a splash') + '). Pick a square with no mark.'; ffPaint(i);
        const m = FF.halves[i].half.querySelector('.ff-sea .sb-cell[data-rc="' + k + '"]');
        if (m && TD.fx) TD.fx.shake(m, { sound: 'nope' });
        return;
      }
      u.msg = '';
      if (u.aim === k) { ffShoot(i); return; }
      u.aim = k; snd('tap'); ffPaint(i);
      // the other half sees the aim live: the square is said out loud anyway
      const who = FF.halves[opp].half.querySelector('.ff-who');
      if (who) who.textContent = P(i).name + ' is aiming at ' + coord(r, c) + '…';
    }
    const still = () => !(TD.fx ? fxOn() : !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches));
    // The shell: a token in the shooter's colour, flown by TD.fx.arc from the shooter's Fire button (at their edge)
    // onto the aimed square of their own sea. It lands, then both halves show the result at the same moment.
    const shellTok = (color, size) => ({ cls: 'sb-shelltok', size: size || 28, html: '<i class="sb-shell-in" style="--pc:' + color + '"></i>' });
    function ffShoot(i) {
      const u = FF.ui[i], k = u.aim, opp = 1 - i;
      if (S.turn !== i || FF.busy || k < 0 || S.shots[opp][k]) return;
      const from = FF.halves[i].half.querySelector('.sb-fire') || FF.halves[i].half;
      const fromPt = TD.fx ? TD.fx.where(from) : null;
      FF.busy = true; FF.flyK = k; u.aim = -1; FF.ask = null;
      FF.news = [0, 1].map(() => ({ kind: 'fly', text: '🔥 ' + P(i).name + ' fires at ' + atK(k) + '…' }));
      ffPaint(0); ffPaint(1);
      const to = FF.halves[i].half.querySelector('.ff-sea .sb-cell[data-rc="' + k + '"]') || FF.halves[i].half;
      const fly = TD.fx && fromPt && fxOn() ? TD.fx.arc(shellTok(P(i).color), fromPt, to, { duration: 0.6, height: 80, scale: 1.4 }) : Promise.resolve();
      fly.then(() => ffLand(i, Math.floor(k / N), k % N));
    }
    // The news for each half: the shooter reads "You…", the other player reads what happened on their sea.
    function ffNews(e, out) {
      const sh = P(e.by), tp = P(e.t), say = !!S.sayBoat;
      const forShooter = e.res === 'miss' ? { kind: 'miss', text: '💦 You fired at ' + e.at + ': splash.' }
        : e.res === 'hit' ? { kind: 'hit', text: say ? '💥 Hit: ' + tp.name + "'s " + e.ship + ' at ' + e.at + '!' : '💥 You fired at ' + e.at + ': hit!' }
          : { kind: 'sunk', text: '⚓ You sank ' + tp.name + "'s " + e.ship + '!' + (out ? ' That was the last boat.' : '') };
      const forTarget = e.res === 'miss' ? { kind: 'miss', text: '💦 ' + sh.name + ' fired at ' + e.at + ' on your sea: splash.' }
        : e.res === 'hit' ? { kind: 'hit', text: '💥 ' + sh.name + ' hit your ' + (say ? e.ship : 'sea') + ' at ' + e.at + '.' }
          : { kind: 'sunk', text: '⚓ Your ' + e.ship + ' sank.' + (out ? ' That was your last boat.' : '') };
      const n = [null, null]; n[e.by] = forShooter; n[e.t] = forTarget;
      return n;
    }
    function ffLand(i, r, c) {
      if (!alive || !FF) return;
      const opp = 1 - i, k = idx(r, c);
      const si = occ(opp)[k];
      S.shots[opp][k] = [i, si >= 0 ? 1 : 0, stats(i).shots + 1];
      S.shotCount++;
      let res = 'miss';
      if (si >= 0) res = isSunk(opp, si) ? 'sunk' : 'hit';
      const e = { by: i, t: opp, rc: [r, c], at: coord(r, c), res, ship: si >= 0 ? SHIPS[si].name : null };
      S.log.push(e);
      if (S.log.length > 12) S.log.shift();
      const out = res === 'sunk' && isOut(opp);
      const tp = P(opp);
      FF.news = ffNews(e, out);
      if (out) { S.phase = 'over'; S.winner = i; } else S.turn = opp;
      FF.busy = false; FF.flyK = -1;
      if (out) {
        TD.store.del(KEY);
        ffPaint(0); ffPaint(1);
        if (si >= 0) sinkFx(FF.halves[i].half.querySelector('.ff-sea'), opp, si);
        const fin = e;
        // both fleets are revealed on the board; a soft burst on the winner's half, then the game-over card
        const wh = FF.halves[i].half;
        if (TD.fx) { snd('chime'); TD.fx.burst(wh, P(i).color, { n: 14, spread: 90 }); }
        ffTimers.push(setTimeout(() => {
          if (!alive || !FF) return;
          TD.gameOver({ title: P(i).name + ' wins!', sub: P(i).name + ' sank ' + tp.name + "'s last boat, the " + fin.ship + ', at ' + fin.at + '. Shots fired: ' + S.players.map((p, j) => p.name + ' ' + stats(j).shots).join(', ') + '.', color: P(i).color, winner: P(i), players: S.players });
          faceCard(i);
        }, still() ? 400 : 1100));
        return;
      }
      save();
      ffPaint(0); ffPaint(1);
      // the result on the board: the mark lands on the shooter's sea (splash or burst). The other player's half gets
      // a shake along "Your fleet" on a hit, and a sunk boat darkens with a pop on both halves.
      showShot(FF.halves[i].half.querySelector('.ff-sea'), e);
      if (si >= 0) {
        const row = FF.halves[opp].half.querySelector('.ff-fleet.own');
        if (row && TD.fx) TD.fx.shake(row, { px: 6 });
        if (res === 'sunk') { popSunk(FF.halves[0].half, si); popSunk(FF.halves[1].half, si); sinkFx(FF.halves[i].half.querySelector('.ff-sea'), opp, si); }
      }
    }
    // The end card faces the winner: turned 180° when the far player wins (portrait), ±90° toward the winner in
    // landscape. (Shared fix wanted: a turned copy of the card for each half.)
    function faceCard(w) {
      const card = document.querySelector('.celebrate.td-over .celebrate-in');
      if (!card || !FF) return;
      const land = matchMedia('(min-aspect-ratio: 5/4)').matches;
      const deg = land ? (w === 0 ? 90 : -90) : (w === 1 ? 180 : 0);
      if (deg) card.style.rotate = deg + 'deg';
    }
    function ffTakeBack() {
      const e = S.log[S.log.length - 1];
      FF.ask = null;
      if (!e || S.phase !== 'play' || FF.busy) return;
      if (TD.fx && TD.fx.busy()) TD.fx.skip();
      S.shots[e.t][idx(e.rc[0], e.rc[1])] = null;
      S.shotCount--; S.log.pop(); S.turn = e.by;
      FF.news = [0, 1].map((k) => ({ kind: 'back', text: (k === e.by ? 'You took back' : P(e.by).name + ' took back') + ' the shot at ' + e.at + '.' }));
      save(); snd('tap');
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
      const players = S.players, nextFirst = 1 - (S.first || 0);
      body.appendChild(h('div', { class: 'ff-panel' },
        h('div', { class: 'ff-stack' },
          h('p', { class: 'ff-news n-sunk' }, fin ? P(fin.by).name + ' sank ' + P(fin.t).name + "'s last boat, the " + fin.ship + ', at ' + fin.at + '.' : ''),
          boatLines(opp, i),
          h('p', { class: 'ff-msg' }, 'Both fleets are shown. Dark boats were sunk.')),
        h('div', { class: 'ff-row' },
          h('button', { class: 'btn primary', onclick: () => startNew(players, true, nextFirst) }, 'Play again (' + players[nextFirst].name + ' first)'),
          h('button', { class: 'btn ghost', onclick: () => { S = null; FF = null; setup(); } }, 'Change players'))));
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
      // A hit doesn't name the boat here: the screen is public, and the shooter only learns the boat when it sinks
      // (unless the house rule "Say which boat is hit" is on).
      const res = e.res === 'miss' ? 'Splash' : e.res === 'hit' ? (S.sayBoat ? 'Hit: the ' + e.ship : 'Hit') : 'Sunk: the ' + e.ship;
      return h('div', { class: 'sb-logline' + (e.t === me && e.res !== 'miss' ? ' me' : '') },
        h('span', { class: 'dot', style: 'background:' + P(e.by).color }),
        h('span', null, by + ' → ' + sea + ', ' + e.at + ': ', h('b', null, res)));
    }

    // One screen for the whole turn, results included. Aim and fire; the shell flies to the square; the result shows
    // on this sea and beside it ("Splash", "Hit!", "Sunk"); then "Done, pass on". No separate result screen: the
    // target sea is public, and the shooter's own sea stays covered. S.pending (saved) means "fired, not passed on".
    function renderTurn() {
      dropOffer();
      TD.clear(root);
      const me = S.turn, p = P(me);
      const opps = opponents(me);
      const pend = S.pending;
      let target = pend ? pend.e.t : opps.includes(S.aim[me]) ? S.aim[me] : opps.find((i) => i === nextAlive(me)) ?? opps[0];
      let aim = -1, msg = '', flying = false, landedAt = 0, asking = false;
      const helper = () => helperOn(p);

      const banner = TD.turnBanner();
      banner.classList.add('sb-banner');
      const play = h('div', { class: 'sb-play' });
      root.appendChild(banner);
      root.appendChild(play);

      // shots since my last turn (up to one per other player)
      const recent = [];
      for (let k = S.log.length - (pend ? 2 : 1); k >= 0 && recent.length < S.players.length - 1; k--) {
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
        h('div', { class: 'sb-label' }, 'Your sea: ' + afloat(me) + ' ⛵ afloat'), peekBtn, seaBox, peekNote);
      function drawOwn() {
        TD.clear(seaBox);
          // the hidden box keeps its place while peeking; the map lies over it, so nothing on the page moves
        seaBox.appendChild(h('div', { class: 'sb-hidden-sea' }, h('span', null, '🙈'), h('span', { class: 'small' }, 'Hidden')));
        if (peek) seaBox.appendChild(grid(me, 'own', { cls: 'sb-small sb-peekmap', last: lastAtMe ? lastAtMe.rc : null }));
        own.classList.toggle('peek', peek);
        peekBtn.classList.toggle('on', peek);
        peekBtn.textContent = peek ? 'Let go to hide' : '🙈 Hold to peek';
        peekNote.textContent = peek ? 'Everyone else, look away.' : 'Say "look away" first.';
      }
      const setPeek = (v) => { clearTimeout(peekT); if (peek === v) return; peek = v; if (v) snd('tap'); drawOwn(); };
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

      let bigGrid = null;
      function onCell(r, c) {
        if (flying || S.pending) return;
        const k = idx(r, c);
        if (S.shots[target][k]) {
          const sh = S.shots[target][k];
          msg = coord(r, c) + ' was already fired at (' + (sh[1] ? 'a hit' : 'a splash') + '). Pick a square with no mark.';
          paint();
          const cell = bigGrid && bigGrid.querySelector('.sb-cell[data-rc="' + k + '"]');
          if (cell && TD.fx) TD.fx.shake(cell, { sound: 'nope' });
          return;
        }
        if (aim === k) { fire(r, c); return; }
        aim = k; msg = ''; snd('tap'); paint();
      }

      // the result of the shot just fired, in words
      function resultWords(e, knockedOut) {
        const tp = P(e.t);
        if (e.res === 'miss') return { emoji: '💦', title: 'Splash at ' + e.at, sub: 'Water. No boat there.' };
        if (e.res === 'hit') return S.sayBoat ? { emoji: '💥', title: 'Hit: ' + tp.name + "'s " + e.ship + ' at ' + e.at + '!', sub: 'Which way does it go?' }
          : { emoji: '💥', title: 'Hit at ' + e.at + '!', sub: 'One of ' + tp.name + "'s boats. Which way does it go?" };
        return { emoji: '⚓', title: 'Sunk: ' + tp.name + "'s " + e.ship + '!',
          sub: knockedOut ? 'That was ' + tp.name + "'s last boat. " + tp.name + ' is out.' : 'Every square of the ' + e.ship + ' is hit. ' + afloat(e.t) + ' ⛵ left on ' + tp.name + "'s sea." };
      }

      function paint() {
        TD.clear(play);
        const pd = flying ? null : S.pending;
        banner.set(p, pd ? '🔥 ' + p.name + ' fired at ' + P(target).name + "'s sea" : '🎯 ' + p.name + ' is firing at ' + P(target).name + "'s sea");
        const pick = opps.length > 1 && !pd && !flying;
        play.appendChild(h('div', { class: 'sb-strip' }, S.players.map((_, i) => fleetRow(i,
          i === me ? 'firing' : i === target ? 'target' : 'wait',
          pick && opps.includes(i) && i !== target ? () => { target = i; S.aim[me] = i; aim = -1; msg = ''; save(); snd('tap'); paint(); } : null))));

        const at = aim >= 0 ? coord(Math.floor(aim / N), aim % N) : '';
        let aimBox;
        if (pd) {
          const wd = resultWords(pd.e, pd.knockedOut), over = S.phase === 'over';
          // Take back asks the others first: the result is already on the screen.
          const others = opps.length > 1 || over ? S.players.filter((_, j) => j !== me).map((x) => x.name) : [P(pd.e.t).name];
          const otherNames = others.join(' and ');
          const takeBack = () => {
            if (TD.fx && TD.fx.busy()) TD.fx.skip();
            const [r, c] = pd.e.rc;
            S.shots[pd.e.t][idx(r, c)] = null;
            S.shotCount--; S.log.pop(); S.pending = null; S.phase = 'play'; S.winner = -1; S.turn = pd.e.by;
            save(); snd('tap'); renderTurn();
          };
          const undoBtn = h('button', { class: 'btn ghost sb-undo', onclick: () => { asking = true; snd('tap'); paint(); } }, '↶ Take back ' + pd.e.at);
          aimBox = h('div', { class: 'sb-aimbox', style: '--pc:' + p.color },
            h('div', { class: 'sb-resline r-' + pd.e.res, 'aria-live': 'polite' },
              h('span', { class: 'sb-res-emoji', 'aria-hidden': 'true' }, wd.emoji),
              h('span', null, h('b', null, wd.title), h('span', null, wd.sub))),
            asking ? h('div', { class: 'sb-ask' },
              h('p', null, 'Ask ' + otherNames + ': can ' + p.name + ' take back ' + pd.e.at + '?'),
              h('div', { class: 'sb-firerow' },
                h('button', { class: 'btn primary', onclick: takeBack }, '✓ ' + (others.length > 1 ? 'They say' : otherNames + ' says') + ' OK'),
                h('button', { class: 'btn ghost', onclick: () => { asking = false; snd('tap'); paint(); } }, 'Keep the shot')))
              : h('div', { class: 'sb-firerow' },
                // a tap meant for Fire that arrives as the shell lands must not skip past the result
                h('button', { class: 'btn big sb-next', onclick: () => { if (Date.now() - landedAt > 450) next(); } }, over ? 'See who won' : 'Done, pass on'),
                undoBtn));
        } else {
          aimBox = h('div', { class: 'sb-aimbox', style: '--pc:' + p.color },
            h('p', { class: 'sb-aimmsg' }, flying ? '🔥 Firing at ' + at + '…' : msg || (aim >= 0 ? 'Aiming at ' + at + '. Tap 🔥 Fire, or tap ' + at + ' again. Or aim somewhere else.'
              : 'Say a square out loud, like "C4". Tap it to aim.' + (pick ? ' Tap a name above to pick a sea.' : ''))),
            h('div', { class: 'sb-firerow' },
              h('button', {
                class: 'btn big sb-fire', disabled: aim < 0 || flying,
                onclick: () => { if (aim >= 0) fire(Math.floor(aim / N), aim % N); },
              }, aim >= 0 ? '🔥 Fire at ' + at : '🔥 Fire'),
              h('button', {
                class: 'btn ghost sb-helper' + (helper() ? ' on' : ''),
                onclick: () => { setHelper(p, !helper()); snd('tap'); paint(); },
              }, '🔍 Helper dots: ' + (helper() ? 'on' : 'off'))));
        }

        const info = h('div', { class: 'sb-info' });
        if (recent.length) info.appendChild(h('div', { class: 'sb-log' }, h('div', { class: 'sb-label' }, 'Since your last turn'), recent.map(logLine)));

        bigGrid = grid(target, 'target', { cls: 'sb-big', helper: helper() && !pd, onTap: pd || flying ? null : onCell, tapAll: true,
          aim: pd ? -1 : aim, aimColor: p.color, last: pd ? pd.e.rc : null });
        const big = h('div', { class: 'sb-bigwrap' }, bigGrid);

        play.appendChild(own);
        play.appendChild(aimBox);
        play.appendChild(info);
        play.appendChild(big);
      }

      // Fire: the state is decided and saved at once (S.pending); the shell flies, then the result shows here.
      function fire(r, c) {
        const t = target;
        if (S.pending || flying || S.shots[t][idx(r, c)]) return;
        const k = idx(r, c);
        const si = occ(t)[k];
        S.shots[t][k] = [me, si >= 0 ? 1 : 0, stats(me).shots + 1];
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
        // the shell: from the Fire button to the square (the crosshair stays until it lands)
        const btn = play.querySelector('.sb-fire'), cell = bigGrid && bigGrid.querySelector('.sb-cell[data-rc="' + k + '"]');
        const land = () => { if (!alive) return; flying = false; aim = -1; landedAt = Date.now(); paint(); landFx(); };
        if (TD.fx && fxOn() && btn && cell) {
          const fromPt = TD.fx.where(btn);
          flying = true; paint();
          TD.fx.arc(shellTok(p.color, 26), fromPt, cell, { duration: 0.55, height: 90, scale: 1.4 }).then(() => { if (alive && root.contains(play)) land(); });
        } else land();
        function landFx() {
          showShot(bigGrid, e);
          if (si >= 0 && res === 'sunk') { popSunk(play, si); sinkFx(bigGrid, t, si); }
          if (S.phase === 'over' && TD.fx) { snd('chime'); TD.fx.burst(bigGrid, p.color, { n: 14, spread: 90 }); }
        }
      }

      function next() {
        if (TD.fx && TD.fx.busy()) TD.fx.skip();
        const over = S.phase === 'over';
        S.pending = null;
        if (over) { TD.store.del(KEY); renderOver(); return; }
        S.turn = nextAlive(S.turn);
        save();
        goTurn();
      }

      paint();
      if (S.shotCount === 0 && me === 0 && !S.pending) {
        const cellIn = (k) => () => root.querySelector('.sb-play .sb-big .sb-cell[data-rc="' + k + '"]');
        const k0 = [idx(3, 3), idx(2, 4), idx(4, 2)].find((k) => !S.shots[target][k]);
        const sq = coord(Math.floor(k0 / N), k0 % N);
        maybeGuide(G_FIRE, () => [
          { target: cellIn(k0), text: 'Say a square out loud, like "' + sq + '". Then tap it to aim.' },
          { target: () => root.querySelector('.sb-fire'), wait: 1000, text: 'The crosshair shows your aim. Tap 🔥 Fire.' },
          { target: () => root.querySelector('.sb-resline'), next: true, text: 'Splash means water. Hit means a boat. Sunk means every square of that boat is hit. The mark stays on the sea.' },
          { target: () => root.querySelector('.sb-next'), text: 'Tap Done, pass on. Then the next player fires. Your go comes round again.' },
        ]);
        offerBelow(banner);
      }
    }

    // A saved game that was fired but not passed on opens on the same turn screen, showing the result.
    function showResult() { renderTurn(); }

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
          h('div', { class: 'sb-reveal-stat' }, '⛵ ' + afloat(i) + ' of 4 afloat · 🎯 ' + st.shots + ' shots · 💥 ' + st.hits + ' hits'),
          boatLines(i, null));
      })));
      const players = S.players;
      const nextFirst = players[1];
      root.appendChild(h('div', { class: 'game-over mt' },
        h('p', { class: 'muted' }, 'Both fleets are shown. Dark boats were sunk. ' + S.shotCount + ' shots in all.'),
        h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: () => startNew(players.slice(1).concat(players[0])) }, 'Play again (' + nextFirst.name + ' goes first)'),
          h('button', { class: 'btn ghost', onclick: () => { S = null; setup(); } }, 'Change players'))));
      const shotLine = players.map((p, i) => p.name + ' ' + stats(i).shots).join(', ');
      TD.gameOver({ title: w.name + ' wins!', sub: why + ' Shots fired: ' + shotLine + '.', color: w.color, winner: w, players });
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
.game-seabattle .sb-mark.last::after { content: ''; position: absolute; inset: -6%; border-radius: 8px; border: .7cqw solid #f2b632; }
/* a splash: a white ring that spreads on the water and fades (td-fx motion; not drawn with reduced motion) */
.game-seabattle .sb-splash { pointer-events: none; z-index: 3; margin: 6%; border-radius: 50%; border: .9cqw solid rgba(255,255,255,.95); box-shadow: 0 0 0 .4cqw rgba(127,195,217,.7); }
/* boats being placed can be dragged */
.game-seabattle .sb-placing .sb-ship { pointer-events: auto; touch-action: none; }
.game-seabattle .sb-placing .sb-ship.td-fx-dragging { z-index: 6; }
.game-seabattle .sb-shipbtn.td-fx-dragging { z-index: 20; position: relative; }
/* the result of a shot, beside the sea (pass the iPad) */
.game-seabattle .sb-resline { display: flex; align-items: center; gap: 10px; min-height: 2.6em; border-radius: 14px; padding: 8px 12px; background: #e3f1f6; color: #1f5d75; }
.game-seabattle .sb-resline b { display: block; font-size: 1.3rem; font-weight: 900; line-height: 1.2; }
.game-seabattle .sb-resline span span { display: block; font-weight: 700; color: var(--ink); line-height: 1.3; }
.game-seabattle .sb-resline.r-hit { background: #fde3dc; color: #b3261e; }
.game-seabattle .sb-resline.r-sunk { background: #ffe9a8; color: #23303a; }
.game-seabattle .sb-res-emoji { font-size: 2.2rem; line-height: 1; flex: none; }
.game-seabattle .sb-firerow .sb-undo { flex: 0 1 auto; min-height: 44px; font-size: .95rem; }
.game-seabattle .sb-firerow .sb-next { flex: 1 1 auto; min-width: 0; background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; border-color: transparent; box-shadow: 0 4px 0 color-mix(in srgb, var(--pc) 50%, black); }
/* the shell in flight (it travels in td-fx's overlay layer, outside the game) */
.td-fx-token.sb-shelltok { background: none; box-shadow: none; }
.sb-shell-in { display: block; width: 100%; height: 100%; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff 0 12%, #4a5862 30%, #1d252b 100%); box-shadow: 0 0 0 3px var(--pc), 0 6px 12px rgba(0,0,0,.35); }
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
/* pass the iPad: the hidden box keeps its size; the peek map lies over it and below it, so nothing moves */
.game-seabattle .sb-ownsea { position: relative; width: 100%; }
.game-seabattle .sb-ownsea .sb-peekmap { position: absolute; left: 0; top: 0; z-index: 8; box-shadow: 0 5px 0 #163a47, 0 12px 28px rgba(0,0,0,.4); }
/* public fleet strip: with the house rule, a hit count on a boat that is still afloat */
.game-seabattle .sb-sil-n { position: absolute; inset: -3px 0 auto auto; transform: translate(40%, -45%); background: #fff; color: #b3261e; border-radius: 9px;
  font-size: 10px; font-weight: 900; line-height: 1; padding: 2px 3px; box-shadow: 0 0 0 1.5px #b3261e; white-space: nowrap; }
.game-seabattle .sb-sayboat.on { background: #fff4c9; border-color: #d9b14a; box-shadow: 0 3px 0 #d9b14a; }
.game-seabattle .seg-btn.sb-off { opacity: .5; }
.game-seabattle .seg-btn small { font-weight: 600; }
/* a boat dragged from the list fades: the outline on the sea shows the boat */
.game-seabattle .sb-shipbtn.sb-lifted { opacity: .25; }
/* a sunk boat's icon tips and settles lower (td-fx animates into this) */
.game-seabattle .sb-ship.sunk .sb-ship-ico { rotate: 20deg; translate: 0 12%; }
.game-seabattle .sb-boatlines { margin: 0; padding-left: 0; list-style: none; font-size: .9rem; font-weight: 700; line-height: 1.35; }
.game-seabattle .sb-boatlines li + li { margin-top: 2px; }
.game-seabattle .sb-ask { background: #fff4c9; border: 2px solid #d9b14a; border-radius: 12px; padding: 8px 10px; }
.game-seabattle .sb-ask p { margin: 0 0 6px; font-weight: 800; }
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
.game-seabattle .ff-peekmap .ff-own { min-width: 0; }
.game-seabattle .ff-cover { aspect-ratio: 1; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  background: repeating-linear-gradient(135deg, #2f7c99 0 12px, #2a7390 12px 24px); color: #d8eef5; font-weight: 800; font-size: 2.4rem; }
.game-seabattle .ff-cover span + span { font-size: 1.1rem; }
.game-seabattle .ff-panel { grid-area: panel; display: flex; flex-direction: column; justify-content: space-between; align-self: stretch; gap: 8px; min-width: 0; }
.game-seabattle .ff-stack { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
/* the guided turn inside one half: a tip box in that half's panel and a glow on the thing to tap */
.game-seabattle .sb-tip { background: #fff; border: 3px solid #f2b632; border-radius: 14px; padding: 8px 10px; box-shadow: 0 4px 12px rgba(0,0,0,.12); }
.game-seabattle .sb-tip p { margin: 0 0 6px; font-weight: 800; font-size: 1rem; line-height: 1.3; }
.game-seabattle .sb-tip-foot { display: flex; align-items: center; gap: 8px; font-size: .8rem; color: var(--muted); font-weight: 700; }
.game-seabattle .sb-tip-foot span { flex: 1; }
.game-seabattle .sb-tip-foot .btn { min-height: 40px; padding: 4px 12px; font-size: .9rem; }
.game-seabattle .sb-glow { outline: 4px solid #f2b632; outline-offset: 2px; box-shadow: 0 0 0 9px rgba(242,182,50,.35) !important; z-index: 5; position: relative; }
.game-seabattle .sb-ship.sb-glow { position: relative; }
.game-seabattle .ff-offer { display: flex; align-items: center; gap: 8px; font-weight: 800; }
.game-seabattle .ff-offer .btn { min-height: 40px; padding: 4px 12px; font-size: .9rem; }
.game-seabattle .ff-seawrap { position: relative; }
.game-seabattle .ff-peekmap { position: absolute; left: 0; bottom: 0; width: 46%; z-index: 7; background: #23303a; border-radius: 14px; padding: 4px;
  box-shadow: 0 8px 26px rgba(0,0,0,.45); }
.game-seabattle .ff-peekmap .sb-grid { width: 100%; box-shadow: none; }
.game-seabattle .ff-peeklab { color: #fff; font-weight: 800; font-size: .8rem; padding: 0 4px 3px; }
.game-seabattle .ff-lookaway { position: absolute; inset: 0; z-index: 7; border-radius: 14px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  background: repeating-linear-gradient(135deg, #2f7c99 0 12px, #2a7390 12px 24px); color: #fff; font-weight: 900; font-size: 1.3rem; text-align: center; padding: 12px; }
.game-seabattle .ff-lookaway span:first-child { font-size: 3rem; }
.game-seabattle .ff-ask { background: #fff4c9; border: 2px solid #d9b14a; border-radius: 12px; padding: 8px 10px; }
.game-seabattle .ff-ask p { margin: 0 0 6px; font-weight: 800; }
.game-seabattle .ff-taken { font-weight: 800; font-size: .85rem; color: #b3261e; }
.game-seabattle .ff-news.n-fly { color: #23303a; }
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
  .game-seabattle .sb-play { grid-template-columns: auto minmax(240px, 360px); grid-template-rows: auto auto auto 1fr; grid-template-areas: "big strip" "big aim" "big own" "big info"; justify-content: center; }
  .game-seabattle .sb-big { width: min(calc(100vh - 200px), calc(100vw - 420px), 660px); width: min(calc(100dvh - 200px), calc(100vw - 420px), 660px); }
  .game-seabattle .sb-small, .game-seabattle .sb-hidden-sea, .game-seabattle .sb-peek { width: min(220px, 100%); }
  .game-seabattle .sb-hidden-sea { height: 80px; }
  /* landscape: the peek button sits under the box and the map grows upward, so it stays on screen */
  .game-seabattle .sb-own > .sb-peek { order: 3; }
  .game-seabattle .sb-own > .sb-peeknote { order: 4; }
  .game-seabattle .sb-ownsea .sb-peekmap { top: auto; bottom: 0; }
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
  /* phone, pass the iPad: the sea to fire at comes right after the fleet strip, then Fire or the result, then your
     own sea and the log */
  .game-seabattle .sb-play { grid-template-columns: minmax(0, 1fr); grid-template-areas: "strip" "big" "aim" "own" "info"; gap: 8px; }
  .game-seabattle .sb-play > .sb-strip { padding-top: 4px; gap: 10px 8px; }
  .game-seabattle .sb-own { display: grid; grid-template-columns: 1fr 1fr; grid-template-areas: "lab lab" "btn box" "note note"; gap: 4px 8px; align-items: center; }
  .game-seabattle .sb-own > .sb-label { grid-area: lab; }
  .game-seabattle .sb-own > .sb-peek { grid-area: btn; width: 100%; }
  .game-seabattle .sb-own > .sb-ownsea { grid-area: box; }
  .game-seabattle .sb-own > .sb-peeknote { grid-area: note; }
  .game-seabattle .sb-hidden-sea { width: 100%; height: 48px; font-size: 1.3rem; flex-direction: row; gap: 6px; }
  .game-seabattle .sb-ownsea .sb-peekmap { width: min(70vw, 260px); left: auto; right: 0; top: auto; bottom: calc(100% + 4px); }
  .game-seabattle .sb-big { width: calc(100vw - 24px); }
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
