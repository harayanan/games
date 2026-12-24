// games/popchain.js — Pop Chain: a chain-reaction territory game. Pass-the-iPad, 2–3 players.
// Each square has as many holes as it has neighbours (corner 2, edge 3, middle 4).
// Fill the last hole and the square pops, sending one orb to each neighbour and taking it over.
(function () {
  'use strict';
  const ID = 'popchain';
  const SAVE = 'popchain:save';
  const SIZES = {
    small: { rows: 7, cols: 5, label: 'Small 5×7' },
    large: { rows: 9, cols: 6, label: 'Large 6×9' },
  };
  // Pacing: the first waves of a chain are slow enough to follow with a finger; long chains speed up a little.
  const waveMs = (w) => Math.max(200, 460 - 45 * (w - 1));
  const MAX_WAVES = 3000;   // hard safety stop

  // Hole positions (percent of the square) for 2, 3 and 4 holes.
  const SLOTS = {
    2: [[32, 50], [68, 50]],
    3: [[50, 31], [30, 67], [70, 67]],
    4: [[32, 32], [68, 32], [32, 68], [68, 68]],
  };

  const CSS = `
.game-popchain .pc-frame { --pc: #888; margin: 0 auto; width: max-content; max-width: 100%; padding: 9px;
  border-radius: 26px; border: 6px solid var(--pc);
  background: repeating-linear-gradient(97deg, rgba(255,255,255,.025) 0 5px, rgba(0,0,0,0) 5px 13px),
    linear-gradient(160deg, #2f414e 0%, #22303a 55%, #1b262e 100%);
  box-shadow: 0 0 0 5px rgba(255,255,255,.92), 0 0 24px 5px var(--pc), inset 0 2px 8px rgba(0,0,0,.5);
  transition: border-color .35s, box-shadow .35s; }
.game-popchain .pc-grid { position: relative; display: grid; gap: 5px; --cs: 60px; }
.game-popchain .pc-cell { --oc: transparent; position: relative; width: var(--cs); height: var(--cs); padding: 0;
  border: 0; border-radius: 30%; overflow: visible; touch-action: manipulation;
  background: linear-gradient(170deg, #4a5d6b 0%, #3a4b58 55%, #33424e 100%);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.12), 0 3px 0 #18222a, 0 4px 6px rgba(0,0,0,.3);
  transition: transform .12s; }
.game-popchain .pc-cell:active { transform: translateY(2px); }
.game-popchain .pc-cell::before { content: ''; position: absolute; inset: 0; border-radius: inherit;
  background: radial-gradient(circle at 50% 35%, rgba(255,255,255,.18), rgba(255,255,255,0) 70%), var(--oc);
  opacity: 0; transition: opacity .2s; }
.game-popchain .pc-cell.own::before { opacity: .32; }
.game-popchain .pc-cell.ready::before { opacity: .6; }
.game-popchain .pc-cell.ready { box-shadow: inset 0 0 0 3px rgba(255,255,255,.55), 0 3px 0 #18222a, 0 0 14px var(--oc);
  rotate: -4deg; }
/* a square wobbles once when it gets to one hole left, then stays tilted (no motion while nobody plays) */
.game-popchain .pc-cell.ready.wob { animation: pc-wobble .7s ease-in-out 1; }
.game-popchain .pc-cell.full::before { opacity: .9; }
.game-popchain .pc-slot { position: absolute; width: 27%; height: 27%; border-radius: 50%; transform: translate(-50%, -50%);
  background: radial-gradient(circle at 50% 38%, rgba(0,0,0,.5), rgba(0,0,0,.22) 70%);
  box-shadow: inset 0 2px 3px rgba(0,0,0,.45), 0 1px 0 rgba(255,255,255,.14); transition: transform .15s; }
.game-popchain .pc-slot.on, .pc-orbtok-in { background: var(--oc);
  background-image: radial-gradient(circle at 34% 30%, rgba(255,255,255,.95) 0 13%, rgba(255,255,255,0) 45%),
    radial-gradient(circle at 60% 72%, rgba(0,0,0,0) 38%, rgba(0,0,0,.38) 100%);
  box-shadow: 0 2px 3px rgba(0,0,0,.45); }
.game-popchain .pc-cell.ready .pc-slot:not(.on) { box-shadow: inset 0 0 0 2.5px #fff, 0 0 8px #fff; background: rgba(255,255,255,.12); }
.game-popchain .pc-cell.pop::after { content: ''; position: absolute; inset: -7px; border-radius: 34%;
  border: 4px solid #fff; animation: pc-burst .32s ease-out forwards; pointer-events: none; }
.game-popchain .pc-cell.got { animation: pc-got .22s ease-out; }
.pc-orbtok-in { display: block; width: 100%; height: 100%; border-radius: 50%; }
.td-fx-token.pc-orbtok { background: none; }
.game-popchain .pc-cell.td-fx-glow { box-shadow: 0 0 0 4px var(--td-glow), 0 0 18px 4px var(--td-glow), 0 3px 0 #18222a; }
.game-popchain .pc-ctrl .pc-skip { background: #fff4c9; border-color: #d9b14a; box-shadow: 0 3px 0 #d9b14a; }.game-popchain .pc-grid.busy .pc-cell { cursor: wait; }
.game-popchain .pc-cell.last::after { content: ''; position: absolute; inset: -4px; border-radius: 32%; border: 3px dashed var(--lc, rgba(255,255,255,.85)); pointer-events: none;
  box-shadow: 0 0 0 1px rgba(255,255,255,.5); }
/* squares she called before the pop (Mark my call) */
.game-popchain .pc-cell.guess { box-shadow: inset 0 0 0 4px #fff, inset 0 0 0 7px var(--gc, #fff), 0 3px 0 #18222a; }
/* at the end, full squares the chain never reached (it stops once one player owns every orb) */
.game-popchain .pc-grid[data-winner] .pc-cell.full { box-shadow: inset 0 0 0 3px rgba(255,255,255,.75), 0 3px 0 #18222a; }
.game-popchain .pscore .pc-unit { display: inline-block; width: .7em; height: .7em; border-radius: 50%; margin-left: 4px; vertical-align: .05em;
  background: radial-gradient(circle at 34% 30%, rgba(255,255,255,.9) 0 18%, rgba(255,255,255,0) 50%), var(--pc); }
.game-popchain .pc-mark { margin-left: 10px; min-height: 40px; padding: 4px 12px; font-size: .9rem; }
.game-popchain .pc-mark.on { background: #fff4c9; border-color: #d9b14a; box-shadow: 0 3px 0 #d9b14a; }
.game-popchain .pc-ctrl .btn.primary { min-height: 52px; }
/* Face to face: the far player's banner, orbs and message above the board, turned to face them */
.game-popchain .pc-far { transform: rotate(180deg); margin-bottom: 8px; }
.game-popchain .pc-far .turn { margin-bottom: 4px; }
.game-popchain .pc-far .pc-msg { margin-top: 0; min-height: 2.7em; }
.game-popchain .pc-fscore { display: flex; gap: 14px; justify-content: center; font-weight: 800; margin-bottom: 4px; }
.game-popchain .pc-fscore span { color: var(--pc); }
.game-popchain .pc-face .scorebar { margin: 10px 0 8px; }
.game-popchain .seg-btn.dim { opacity: .55; }
@media (orientation: landscape) and (min-width: 900px) {
  .game-popchain .pc-far { display: flex; align-items: center; gap: 14px; }
  .game-popchain .pc-far .turn { flex: none; margin: 0; padding-left: 22px; padding-right: 22px; }
  .game-popchain .pc-far .pc-fscore { flex: none; margin: 0; flex-direction: column; gap: 0; text-align: left; }
  .game-popchain .pc-far .pc-msg { flex: 1; margin: 0; min-height: 2.7em; justify-content: flex-start; text-align: left; }
  .game-popchain .pc-face > .scorebar { margin-top: 8px; }
}
.game-popchain .pc-ctrl { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 8px; }
.game-popchain .pc-ctrl .btn { min-height: 46px; padding: 8px 16px; }
.game-popchain .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; box-shadow: 0 3px 0 #a73a18; }
.game-popchain .pc-msg { text-align: center; margin-top: 10px; font-weight: 800; min-height: 2.7em; line-height: 1.35; color: var(--muted);
  display: flex; align-items: center; justify-content: center; }
.game-popchain .pc-msg.ask { color: var(--ink); }
.game-popchain .pc-cell.call { animation: none; box-shadow: 0 0 0 4px #fff, 0 0 0 8px var(--oc), 0 0 22px var(--oc); z-index: 2; }
.game-popchain .pc-cell.took { outline: 3px solid rgba(255,255,255,.85); outline-offset: -6px; }
.game-popchain .pc-resume { max-width: 520px; margin: 0 auto 14px; }
.game-popchain .pscore.out { opacity: .35; text-decoration: line-through; }
@keyframes pc-wobble { 0% { rotate: 0deg; } 30% { rotate: -7deg; } 60% { rotate: 3deg; } 100% { rotate: -4deg; } }
@keyframes pc-burst { 0% { transform: scale(.7); opacity: 1; } 100% { transform: scale(1.35); opacity: 0; } }
@keyframes pc-got { 0% { transform: scale(1.14); } 100% { transform: scale(1); } }
.rd-popchain { margin: 12px 0 16px; text-align: center; }
.rd-popchain svg { width: 100%; max-width: 380px; height: auto; display: block; margin: 0 auto; }
.rd-popchain figcaption { font-size: .92rem; color: var(--muted); margin-top: 6px; line-height: 1.4; text-align: left; }
.rd-popchain-note { background: #fff8e3; border-radius: 12px; padding: 10px 14px; margin: 10px 0; }
`;

  // ---------- manual diagrams (inline SVG strings, no CSS needed for the drawing itself) ----------
  const OR = '#e4572e', GR = '#2a9d8f';
  function dTile(x, y, sz, holes, color, orbs, ready) {
    let o = `<rect x="${x}" y="${y + 3}" width="${sz}" height="${sz}" rx="${sz * 0.3}" fill="#18222a"/>` +
      `<rect x="${x}" y="${y}" width="${sz}" height="${sz}" rx="${sz * 0.3}" fill="#40525f"/>`;
    if (color) o += `<rect x="${x}" y="${y}" width="${sz}" height="${sz}" rx="${sz * 0.3}" fill="${color}" opacity="${ready ? 0.6 : 0.33}"/>`;
    if (ready) o += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${sz - 3}" height="${sz - 3}" rx="${sz * 0.29}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`;
    const r = sz * 0.135;
    SLOTS[holes].forEach(([px, py], j) => {
      const cx = x + sz * px / 100, cy = y + sz * py / 100;
      if (j < orbs) {
        o += `<circle cx="${cx}" cy="${cy + 1.5}" r="${r}" fill="#000" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>` +
          `<circle cx="${cx - r * 0.32}" cy="${cy - r * 0.36}" r="${r * 0.34}" fill="#fff" opacity=".85"/>`;
      } else {
        o += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#000" opacity=".38"/>` +
          (ready ? `<circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="none" stroke="#fff" stroke-width="2.5"/>` : '');
      }
    });
    return o;
  }
  const dText = (x, y, t, size, weight, fill) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="${size || 13}" font-weight="${weight || 700}" fill="${fill || '#23303a'}">${t}</text>`;

  const DIAG_HOLES = (() => {
    const items = [[2, null, 0, false, 'Corner', '2 holes'], [3, null, 0, false, 'Edge', '3 holes'],
      [4, null, 0, false, 'Middle', '4 holes'], [2, OR, 1, true, 'Wobbly', '1 hole left']];
    let o = '<svg viewBox="0 0 360 140" role="img" aria-label="Corner squares have 2 holes, edge squares 3, middle squares 4. A square with one hole left wobbles.">';
    items.forEach(([holes, c, n, rd, a, b], i) => {
      const x = 12 + i * 88;
      o += `<rect x="${x - 6}" y="4" width="82" height="82" rx="20" fill="#263540"/>` + dTile(x, 10, 70, holes, c, n, rd) +
        dText(x + 35, 108, a, 14, 800) + dText(x + 35, 126, b, 12, 600, '#66707a');
    });
    return o + '</svg>';
  })();

  const DIAG_POP = (() => {
    const S = 60, G = 6;
    const panel = (x0, y0, cells) => {
      let o = `<rect x="${x0}" y="${y0}" width="${2 * S + G + 12}" height="${2 * S + G + 12}" rx="22" fill="#263540"/>`;
      cells.forEach(([holes, c, n, rd], k) => {
        o += dTile(x0 + 6 + (k % 2) * (S + G), y0 + 6 + Math.floor(k / 2) * (S + G), S, holes, c, n, rd);
      });
      return o;
    };
    let o = '<svg viewBox="0 0 360 200" role="img" aria-label="Before and after a pop in a corner.">' +
      '<defs><marker id="rdpcArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#23303a"/></marker>' +
      `<marker id="rdpcArrowO" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="${OR}"/></marker></defs>` +
      dText(75, 18, 'Before', 15, 800) + dText(285, 18, 'After the pop', 15, 800);
    // Before: orange corner with 1 orb (1 hole left), green edge with 1, empty edge, green middle with 2.
    o += panel(6, 30, [[2, OR, 1, true], [3, GR, 1, false], [3, null, 0, false], [4, GR, 2, false]]);
    o += `<circle cx="42" cy="66" r="36" fill="none" stroke="${OR}" stroke-width="3" stroke-dasharray="6 5"/>` + dText(75, 192, 'Orange taps here', 12, 800, OR);
    o += `<path d="M156 98 L200 98" stroke="#23303a" stroke-width="4" marker-end="url(#rdpcArrow)"/>`;
    // After: corner empty, its two neighbours are orange now.
    o += panel(216, 30, [[2, null, 0, false], [3, OR, 2, true], [3, OR, 1, false], [4, GR, 2, false]]);
    o += `<path d="M254 66 L276 66" stroke="${OR}" stroke-width="4" marker-end="url(#rdpcArrowO)"/>` +
      `<path d="M252 76 L252 98" stroke="${OR}" stroke-width="4" marker-end="url(#rdpcArrowO)"/>`;
    return o + '</svg>';
  })();

  // Manual styles must exist even before the game is opened, because the "How to play" panel sits outside the game.
  function injectCss() {
    if (document.getElementById('css-' + ID)) return;
    const st = document.createElement('style');
    st.id = 'css-' + ID; st.textContent = CSS;
    document.head.appendChild(st);
  }
  injectCss();

  TD.register({
    id: ID,
    title: 'Pop Chain',
    icon: '💥',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    blurb: 'Fill a square and it pops, grabbing the squares next to it. Pops can set off more pops.',
    skills: ['strategy', 'observation'],
    coach: [
      'Which squares are wobbling? Whose are they?',
      'If you tap that square, which squares turn your colour? Trace the chain with your finger first.',
      "Is one of your squares next to someone else's wobbling square? Who should pop first?",
      'Where could the next player start a chain that takes your squares?',
      'Corner, edge or middle: which is the best place to add an orb right now? Why?',
      'Your square is next to theirs. Which one has fewer holes left? That one pops first.',
      'Count the orbs. Who is ahead, and could one chain change that?',
    ],
    debrief: [
      'Which chain changed the game the most? Who started it?',
      'Did anyone fill a square next to a wobbling square and lose it? What happened?',
      'Which squares would you start in next time: corners, edges or the middle?',
      'Which call was hardest to get right? What made it hard to see?',
      'Was the player who was ahead halfway through the winner at the end? Why or why not?',
    ],
    rules: `
      <h3>Goal</h3>
      <p class="goal">Be the last player with orbs on the board.</p>
      <h3>Setting up</h3>
      <p>2 or 3 players share this iPad. Pick a board and tap Start. Small is quicker. Keep <b>Call your pops</b> on.</p>
      <p>An <b>orb</b> is a shiny ball in your colour. Each square has dark <b>holes</b> for orbs.</p>
      <figure class="rd-popchain">${DIAG_HOLES}
        <figcaption>Corners have 2 holes. Edges have 3. Middle squares have 4. A square with one hole left wobbles.</figcaption></figure>
      <h3>On your turn</h3>
      <ol>
        <li>Tap an empty square or one of your own. One orb drops in.</li>
        <li>You can't tap another player's square.</li>
        <li>Filled the last hole? The square <b>pops</b>. The iPad waits first.</li>
        <li>Point to the squares that will turn your colour. Say it out loud. Then tap the square again.</li>
        <li>Watch the pops. Was your call right? Pass the iPad on.</li>
      </ol>
      <p>Want proof? Tap <b>🎯 Mark my call</b>, tap the squares you think will turn your colour, then tap the glowing square. The iPad says how many you got right.</p>
      <p>The numbers at the top count each player's orbs.</p>
      <h3>What a pop does</h3>
      <ol>
        <li>The full square empties.</li>
        <li>One orb flies to each square next to it: up, down, left and right.</li>
        <li>Each of those squares turns your colour, with all its orbs.</li>
        <li>Is one of them full now? It pops too. This is a <b>chain</b>.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">No orbs left after everyone has had a turn? You are out. The last player left wins.</p>
      <h3>Picture</h3>
      <figure class="rd-popchain">${DIAG_POP}
        <figcaption>Orange taps the wobbling corner. It pops. One orb goes right and one goes down. The green square on the right turns orange, with both its orbs. The empty square below gets one orange orb.</figcaption></figure>
      <hr>
      <h3>Tips</h3>
      <ul>
        <li>Look for wobbling squares. One more orb makes them pop.</li>
        <li>Your square is next to someone else's. Count the holes left in each. Who can pop first?</li>
        <li>Two wobbling squares side by side? Pop yours first. The chain carries on in your colour.</li>
        <li>Careful next to someone's wobbling square. They can pop and take yours.</li>
        <li>Corners need only 2 orbs. They are good places to start.</li>
        <li>Big chains come near the end. A player who is behind can still win.</li>
      </ul>
      <h3>Playing an adult vs a child</h3>
      <ul>
        <li>Use the small board first. The child goes first.</li>
        <li>Before her turn, the adult points to a wobbling square. "What happens if this pops?"</li>
        <li>For more help, the adult doesn't pop into her squares for 5 turns.</li>
      </ul>
      <h3>Make it yours</h3>
      <p>Try a house rule. Play a game, then decide together if it is better.</p>
      <ul>
        <li><b>Corner start:</b> everyone's first orb goes in a corner.</li>
        <li><b>Bonus call:</b> use 🎯 Mark my call and keep a tally on paper. A call that is exactly right scores a point. Does the best caller also win?</li>
      </ul>
      <h3>Sitting</h3>
      <p><b>Face to face</b> (2 players, on the setup screen): lay the iPad flat between you. The top player's banner, orbs and messages are turned to face them. Play again keeps your seats and lets the other player start.</p>
      <h3>Fun fact</h3>
      <p>One thing sets off the next, and that sets off the next. That is a chain reaction. A row of falling dominoes is one.</p>`,

    mount(root) {
      const { h } = TD;
      injectCss();

      let dead = false;
      const timers = new Set();
      const sleep = (ms) => new Promise((res) => {
        const t = setTimeout(() => { timers.delete(t); res(); }, ms);
        timers.add(t);
      });
      let onResize = null;
      const unbindResize = () => { if (onResize) { window.removeEventListener('resize', onResize); onResize = null; } };

      let sizeKey = TD.store.get('popchain:size', 'small');
      if (!SIZES[sizeKey]) sizeKey = 'small';
      const sizes = h('div', { class: 'seg' });
      const drawSizes = () => {
        TD.clear(sizes);
        Object.entries(SIZES).forEach(([k, s]) => sizes.appendChild(h('button', {
          class: 'seg-btn' + (k === sizeKey ? ' on' : ''),
          onclick: () => { sizeKey = k; TD.store.set('popchain:size', k); drawSizes(); },
        }, s.label)));
      };
      drawSizes();
      // "Call your pops": a square that will pop needs two taps, and the player says what will happen in between.
      let callOn = TD.store.get('popchain:call', true) !== false;
      const calls = h('div', { class: 'seg' });
      const drawCalls = () => {
        TD.clear(calls);
        [[true, 'Call your pops'], [false, 'Just tap']].forEach(([v, label]) => calls.appendChild(h('button', {
          class: 'seg-btn' + (v === callOn ? ' on' : ''),
          onclick: () => { callOn = v; TD.store.set('popchain:call', v); drawCalls(); },
        }, label)));
      };
      drawCalls();
      let guideAsk = false, guideCard = null;
      const gd = h('input', { type: 'checkbox', style: 'width:24px;height:24px;accent-color:var(--leaf);flex:none' });
      gd.addEventListener('change', () => { guideAsk = gd.checked; });
      // Close a running guide or its offer card without marking anything as seen.
      const endGuide = () => { if (guideCard) { guideCard.remove(); guideCard = null; } if (TD.guideCancel) TD.guideCancel(); };
      // How are you sitting? Face to face needs exactly 2 players: with 3 it is greyed out, and tapping it switches to 2.
      let face = TD.store.get('popchain:face', true);
      if (TD.store.get('count:' + ID, null) == null) TD.store.set('count:' + ID, 2);
      const faceSeg = h('div', { class: 'seg' }), faceNote = h('p', { class: 'muted small' });
      const nPlayers = () => root.querySelectorAll('.setup .name-input').length || 2;
      const drawFace = () => {
        TD.clear(faceSeg);
        const three = nPlayers() > 2;
        [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, l]) => faceSeg.appendChild(h('button', {
          class: 'seg-btn' + ((three ? !v : face === v) ? ' on' : '') + (three && v ? ' dim' : ''), 'aria-disabled': three && v ? 'true' : null,
          onclick: () => {
            face = v; TD.store.set('popchain:face', v);
            if (v && three) { const two = [...root.querySelectorAll('.setup > .seg .seg-btn')].find((b) => /^2 /.test(b.textContent)); if (two) two.click(); }
            drawFace();
          },
        }, l + (three && v ? ' (2 players)' : ''))));
        faceNote.textContent = three ? 'Face to face is for 2 players. Tap it to switch to 2 players.'
          : 'Face to face (2 players): lay the iPad flat between you. The second player sits at the top. Their banner and messages face them.';
      };
      drawFace();
      root.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.setup > .seg')) setTimeout(() => { if (faceSeg.isConnected) drawFace(); }, 0); }, true);
      const extra = h('div', null, h('h3', null, 'Board size'), sizes,
        h('h3', { class: 'mt' }, 'How are you sitting?'), faceSeg, faceNote,
        h('h3', { class: 'mt' }, 'Before a pop'), calls,
        h('p', { class: 'muted small' }, 'Call your pops: when your tap will make a square pop, the iPad waits. Say which squares will turn your colour, then tap again and watch.'),
        h('label', { style: 'display:flex;align-items:center;gap:10px;font-weight:700;min-height:44px;cursor:pointer;margin-top:10px' }, gd, h('span', null, '👋 Show me how: start with a guided turn')));

      function setup() {
        unbindResize();
        endGuide();
        gd.checked = guideAsk;
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && SIZES[saved.size] && Array.isArray(saved.owner)) {
          const orbs = saved.players.map(() => 0);
          saved.owner.forEach((o, k) => { if (o >= 0 && orbs[o] != null) orbs[o] += saved.n[k] || 0; });
          root.appendChild(h('div', { class: 'card pc-resume center' },
            h('h3', null, 'A game is still going'),
            h('p', { class: 'muted' }, saved.players.map((p, i) => p.name + ' ' + orbs[i]).join(' · ') + ' orbs. ' +
              (saved.players[saved.turn] ? saved.players[saved.turn].name + "'s turn on the " : 'On the ') + SIZES[saved.size].label.toLowerCase() + ' board.'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        TD.playerSetup(root, { id: ID, min: 2, max: 3, extra }, (ps) => { TD.store.del(SAVE); play(ps, null, 0, ps.length === 2 && face); });
        drawFace();
      }

      // first: who starts a new game. sitFace: 2 players face to face; seats stay with the person on Play again.
      function play(players, saved, first, sitFace) {
        unbindResize();
        endGuide();
        if (TD.fx) { if (TD.fx.busy()) TD.fx.skip(); } // no sparks from the last win on the new board
        TD.clear(root);
        first = (first || 0) % players.length;
        sitFace = saved ? !!saved.face && players.length === 2 : !!sitFace && players.length === 2;
        const size = saved ? saved.size : sizeKey;
        const R = SIZES[size].rows, C = SIZES[size].cols, N = R * C;
        const nb = [], limit = [];
        for (let i = 0; i < N; i++) {
          const r = Math.floor(i / C), c = i % C, list = [];
          if (r > 0) list.push(i - C);
          if (r < R - 1) list.push(i + C);
          if (c > 0) list.push(i - 1);
          if (c < C - 1) list.push(i + 1);
          nb.push(list); limit.push(list.length);
        }
        const P = players.length;
        const call = saved ? saved.call !== false : callOn;
        let called = -1; // square waiting for its second tap in "Call your pops"
        let took = [];   // squares the last chain took from other players (outlined until the next tap)
        let owner = saved ? saved.owner.slice() : Array(N).fill(-1);
        let n = saved ? saved.n.slice() : Array(N).fill(0);
        let turn = saved ? saved.turn : first;
        let moved = saved ? saved.moved.slice() : Array(P).fill(false);
        let alive = saved ? saved.alive.slice() : Array(P).fill(true);
        let busy = false, over = false;
        // Undo history: the board before each turn (kept short so the save stays small).
        let hist = saved && Array.isArray(saved.hist) ? saved.hist.slice() : [];
        let lastTap = saved && saved.last != null ? saved.last : -1;
        let lastBy = saved && saved.lastBy != null ? saved.lastBy : -1; // who tapped lastTap (older saves: unknown)
        let guess = []; // squares marked during a call ("Mark my call")
        let marking = false;
        const snap = () => ({ owner: owner.slice(), n: n.slice(), turn, moved: moved.slice(), alive: alive.slice(), last: lastTap, lastBy });
        const persist = () => TD.store.set(SAVE, { size, players, owner, n, turn, moved, alive, hist, last: lastTap, lastBy, call, face: sitFace, first });

        const bar = TD.scorebar(players);
        const banner = TD.turnBanner();
        const grid = h('div', { class: 'pc-grid', 'data-turn': turn, 'data-busy': '0' });
        const frame = h('div', { class: 'pc-frame' }, grid);
        const msg = h('div', { class: 'pc-msg' });
        // Face to face: a copy of the banner, orb counts and message for the player at the top, turned to face them.
        const farBanner = TD.turnBanner(), farMsg = h('div', { class: 'pc-msg' }), farScore = h('div', { class: 'pc-fscore' });
        const far = h('div', { class: 'pc-far' }, farScore, farBanner, farMsg);
        const cellEls = [];
        for (let i = 0; i < N; i++) {
          const el = h('button', { class: 'pc-cell', 'aria-label': 'square', onclick: () => tap(i) });
          SLOTS[limit[i]].forEach(([x, y]) => el.appendChild(h('i', { class: 'pc-slot', style: `left:${x}%;top:${y}%` })));
          cellEls.push(el);
          grid.appendChild(el);
        }

        // Play again: the other player starts. Face to face keeps the seats; otherwise the list turns round as before.
        const startedBy = saved && saved.first != null ? saved.first : first;
        const nextFirst = sitFace ? players[(startedBy + 1) % P] : players[1];
        const again = () => { sizeKey = size; callOn = call; if (sitFace) play(players, null, (startedBy + 1) % P, true); else play(players.slice(1).concat(players[0]), null, 0, false); };
        const ctrl = h('div', { class: 'pc-ctrl' });
        if (sitFace) {
          root.appendChild(h('div', { class: 'pc-face' }, far, frame, bar, banner, msg, ctrl));
        } else {
          root.appendChild(bar);
          root.appendChild(banner);
          root.appendChild(frame);
          root.appendChild(msg);
          root.appendChild(ctrl);
        }
        let armed = null, armT = 0;
        const disarm = () => { armed = null; clearTimeout(armT); timers.delete(armT); paintCtrl(); };
        const arm = (k) => { armed = k; clearTimeout(armT); armT = setTimeout(disarm, 3500); timers.add(armT); paintCtrl(); };
        function paintCtrl() {
          TD.clear(ctrl);
          // At the end, Play again takes the place of the play buttons in the same row, so it is on screen.
          if (over && !busy) {
            ctrl.appendChild(h('button', { class: 'btn primary', onclick: again }, 'Play again (' + nextFirst.name + ' first)'));
            ctrl.appendChild(h('button', { class: 'btn ghost', onclick: setup }, 'Change players'));
          }
          // While a chain runs, Skip takes Take back's place (so nothing shifts); it shows the end of the chain at once.
          if (busy) ctrl.appendChild(h('button', { class: 'btn ghost pc-skip', onclick: rushNow }, '⏩ Skip to the end'));
          else ctrl.appendChild(h('button', {
            class: 'btn ghost' + (armed === 'undo' ? ' armed' : ''), disabled: !hist.length,
            onclick: () => (armed === 'undo' ? (disarm(), undo()) : arm('undo')),
          }, armed === 'undo' ? 'Tap again to take back' : '↶ Take back'));
          if (!over) ctrl.appendChild(h('button', {
            class: 'btn ghost' + (armed === 'new' ? ' armed' : ''), disabled: busy,
            onclick: () => (armed === 'new' ? (disarm(), TD.store.del(SAVE), setup()) : arm('new')),
          }, armed === 'new' ? 'Tap again: new game' : 'New game'));
        }
        function undo() {
          if (busy || !hist.length) return;
          if (TD.fx) { if (TD.fx.busy()) TD.fx.skip(); TD.fx.unglow(grid); }
          clearTimeout(endT); endGen++;
          const b = hist.pop();
          owner = b.owner; n = b.n; turn = b.turn; moved = b.moved; alive = b.alive; lastTap = b.last;
          called = -1; took = [];
          if (over) { over = false; delete grid.dataset.winner; }
          guess = []; marking = false;
          snd('tap');
          say('Took back the last turn. ' + players[turn].name + ', tap a square.');
          busyQuiet = true; paintAll(); busyQuiet = false;
          persist();
          paintCtrl();
        }

        // ----- layout: portrait board, turned sideways on wide screens -----
        let cs = 60;
        function layout() {
          if (dead) return;
          const land = window.innerWidth > window.innerHeight * 1.05;
          const dr = land ? C : R, dc = land ? R : C;
          for (let i = 0; i < N; i++) {
            const r = Math.floor(i / C), c = i % C;
            cellEls[i].style.gridRow = String((land ? c : r) + 1);
            cellEls[i].style.gridColumn = String((land ? r : c) + 1);
          }
          const gap = 5, pad = 14 + 6; // frame padding + border, plus a little room for the glow
          const top = frame.getBoundingClientRect().top + window.scrollY;
          // room left under the board: everything after the frame (message, and face to face also scores and banner)
          let below = 0;
          for (let e = frame.nextElementSibling; e; e = e.nextElementSibling) below += e.offsetHeight + 10;
          if (!below) below = 52 + 54;
          const availH = window.innerHeight - top - 2 * pad - Math.max(below, 52 + (ctrl.offsetHeight || 54)) - 8;
          const availW = root.clientWidth - 2 * pad;
          cs = Math.floor(Math.min((availW - gap * (dc - 1)) / dc, (availH - gap * (dr - 1)) / dr, 104));
          cs = Math.max(cs, 40);
          grid.style.setProperty('--cs', cs + 'px');
          grid.style.gridTemplateColumns = `repeat(${dc}, var(--cs))`;
          grid.style.gridTemplateRows = `repeat(${dr}, var(--cs))`;
        }
        onResize = () => layout();
        window.addEventListener('resize', onResize);

        const colorOf = (o) => (o >= 0 ? players[o].color : 'transparent');
        const colourWord = (t) => players[t].name + "'s colour";
        const wasReady = [];
        function paintCell(i) {
          const el = cellEls[i], o = owner[i], k = n[i], L = limit[i];
          el.style.setProperty('--oc', colorOf(o));
          el.classList.toggle('own', o >= 0);
          const ready = o >= 0 && k === L - 1;
          el.classList.toggle('ready', ready);
          // one wobble when a square gets to one hole left (not on the first paint or on Take back)
          if (ready && wasReady[i] === false && !busyQuiet) { el.classList.remove('wob'); void el.offsetWidth; el.classList.add('wob'); }
          else if (!ready) el.classList.remove('wob');
          wasReady[i] = ready;
          el.classList.toggle('full', k >= L);
          el.classList.toggle('last', i === lastTap);
          if (i === lastTap && lastBy >= 0 && players[lastBy]) el.style.setProperty('--lc', players[lastBy].color); else el.style.removeProperty('--lc');
          el.classList.toggle('guess', guess.includes(i));
          if (guess.includes(i)) el.style.setProperty('--gc', players[turn].color);
          el.classList.toggle('call', i === called);
          el.classList.toggle('took', took.includes(i));
          el.dataset.owner = String(o);
          const slots = el.children;
          for (let j = 0; j < slots.length; j++) slots[j].classList.toggle('on', j < k);
        }
        const counts = () => {
          const c = Array(P).fill(0);
          for (let i = 0; i < N; i++) if (owner[i] >= 0) c[owner[i]] += n[i];
          return c;
        };
        function paintStatus() {
          const c = counts();
          bar.update(c.map((x, i) => (alive[i] ? x : 'out')), over ? -1 : turn);
          // the number is orbs: a small orb in the player's colour after it
          bar.querySelectorAll('.pscore').forEach((el, i) => {
            el.classList.toggle('out', !alive[i]);
            const b = el.querySelector('b');
            if (b && alive[i]) { b.appendChild(h('i', { class: 'pc-unit', 'aria-hidden': 'true' })); b.setAttribute('aria-label', c[i] + ' orbs'); }
          });
          if (sitFace) {
            TD.clear(farScore);
            [1, 0].forEach((k) => farScore.appendChild(h('span', { style: '--pc:' + players[k].color }, players[k].name + ' ' + (alive[k] ? c[k] + ' orbs' : 'out'))));
          }
          if (!over) {
            const p = players[turn];
            banner.set(p, p.name + "'s turn");
            frame.style.setProperty('--pc', p.color);
          }
          if (sitFace) { farBanner.textContent = banner.textContent; farBanner.style.cssText = banner.style.cssText; }
          grid.dataset.turn = String(turn);
          hint();
        }
        // The line under the board, and its turned copy for the far player. withMark adds the "Mark my call" button.
        function setMsg(text, ask, withMark) {
          [msg].concat(sitFace ? [farMsg] : []).forEach((m) => {
            TD.clear(m);
            if (text) m.appendChild(h('span', null, text));
            m.classList.toggle('ask', !!ask);
            if (withMark) m.appendChild(h('button', { class: 'btn ghost pc-mark' + (marking ? ' on' : ''), onclick: (e) => { e.stopPropagation(); marking = !marking; snd('tap'); askCall(); } },
              marking ? '🎯 Marking: tap squares' : '🎯 Mark my call'));
          });
        }
        // When nothing else is being said, the line under the board says what to tap, so the first glance is clear.
        function hint() {
          if (msg.textContent || busy || over || dead) return;
          setMsg(moved[turn] ? 'Tap an empty square or one of your own to add an orb.'
            : 'Tap any empty square to put down your first orb. The number by each name counts orbs.');
        }
        function paintAll() { for (let i = 0; i < N; i++) paintCell(i); paintStatus(); }

        function flash(el, cls, ms) {
          el.classList.remove(cls);
          void el.offsetWidth;
          el.classList.add(cls);
          const t = setTimeout(() => { timers.delete(t); el.classList.remove(cls); }, ms);
          timers.add(t);
        }
        // ----- motion (td-fx.js) -----
        // A chain pops one square after another; each pop sends one orb hopping to each square next door. Long chains
        // speed up, and "Skip to the end" (or a tap on the board) shows the result at once. Reduced motion: no hops.
        const fxOn = () => !!(TD.fx && !TD.fx.still());
        const snd = (nm, v) => { if (TD.sound) TD.sound(nm, v ? { volume: v } : undefined); };
        let rush = false, busyQuiet = false, endT = 0, endGen = 0;
        function rushNow() { if (!busy || rush) return; rush = true; if (TD.fx) TD.fx.skip(); }
        // TD.fx.pop leaves an inline transform behind; clear it so the square's own :active press still works.
        const bump = (el, o) => (TD.fx ? TD.fx.pop(el, o).then(() => { el.style.transform = ''; }) : Promise.resolve());
        function hop(from, to, color, dur) {
          if (rush || !fxOn()) return Promise.resolve();
          const d = Math.max(12, Math.round(cs * 0.27));
          // A hop that runs up or down the screen goes straight: an arc bulges up and can leave the frame at the edge.
          const a = cellEls[from].getBoundingClientRect(), b = cellEls[to].getBoundingClientRect();
          // (A negative height puts the middle point halfway down the line, so the path stays on it.)
          const dy = Math.abs(b.top - a.top), vertical = dy > Math.abs(b.left - a.left);
          return TD.fx.arc({ cls: 'pc-orbtok', size: d, html: '<i class="pc-orbtok-in" style="--oc:' + color + '"></i>' },
            cellEls[from], cellEls[to], { duration: dur, height: vertical ? -dy / 2 : Math.round(cs * 0.35) });
        }

        const allMine = () => {
          for (let i = 0; i < N; i++) if (owner[i] >= 0 && owner[i] !== turn) return false;
          return true;
        };

        let msgTimer = null;
        // say(text) fades after a few seconds; mode 'stay' keeps it until the next message, 'ask' also makes it dark.
        function say(text, mode) {
          setMsg(text, mode === 'ask');
          if (msgTimer) { clearTimeout(msgTimer); timers.delete(msgTimer); msgTimer = null; }
          if (mode) return;
          msgTimer = setTimeout(() => { timers.delete(msgTimer); setMsg(''); hint(); }, 4500);
          timers.add(msgTimer);
        }
        // The call pause. "Mark my call" lets her tap the squares she thinks will turn her colour before the pop.
        function askCall() {
          if (msgTimer) { clearTimeout(msgTimer); timers.delete(msgTimer); msgTimer = null; }
          setMsg(marking ? 'Tap each square that will turn ' + colourWord(turn) + '. Then tap the glowing square to pop it.'
            : 'This square will pop. Say which squares will turn ' + colourWord(turn) + ', then tap it again.', true, true);
        }
        const unCall = () => {
          const c = called, g = guess; called = -1; guess = []; marking = false;
          if (c >= 0) paintCell(c); g.forEach(paintCell);
        };

        async function tap(i) {
          if (busy) { rushNow(); return; } // a tap during a chain finishes it
          if (over || dead) return;
          // Marking a call: taps on other squares mark or unmark them; the glowing square still pops.
          if (called >= 0 && marking && i !== called) {
            guess = guess.includes(i) ? guess.filter((x) => x !== i) : guess.concat(i);
            paintCell(i); snd('tick');
            return;
          }
          if (owner[i] >= 0 && owner[i] !== turn) {
            if (TD.fx) TD.fx.shake(cellEls[i], { sound: 'nope' }).then(() => { cellEls[i].style.transform = ''; });
            say("That square belongs to " + players[owner[i]].name + '. Tap an empty square or one of yours.');
            return;
          }
          if (armed) disarm();
          const willPop = n[i] + 1 >= limit[i];
          if (call && willPop && called !== i) {
            unCall();
            called = i;
            paintCell(i);
            bump(cellEls[i], { scale: 1.08, sound: 'tap' });
            askCall();
            return;
          }
          const myGuess = called === i ? guess.slice() : null;
          unCall();
          say('', 'stay');
          const before = owner.slice();
          const oldTook = took; took = [];
          oldTook.forEach(paintCell);
          hist.push(snap());
          if (hist.length > 40) hist.shift();
          const prevLast = lastTap;
          lastTap = i; lastBy = turn;
          if (prevLast >= 0) paintCell(prevLast);
          busy = true; rush = !fxOn(); grid.classList.add('busy'); grid.dataset.busy = '1';
          paintCtrl();
          moved[turn] = true;
          owner[i] = turn; n[i]++;
          paintCell(i); flash(cellEls[i], 'got', 220);
          snd('place');
          paintStatus();

          // The chain: each wave pops every full square, one after another. State changes as each square pops (the
          // same result as popping a wave all at once); the squares next door repaint as their orb lands.
          let waves = 0, popCount = 0, stopped = false;
          const t0 = performance.now();
          const color = players[turn].color;
          // The 6 s budget runs on the clock, not on frames: a slow device lands the rest of the chain at once.
          const deadline = setTimeout(() => { timers.delete(deadline); if (busy && !dead) rushNow(); }, 6000);
          timers.add(deadline);
          const tell = () => { if (!rush) say(players[turn].name + "'s chain: " + popCount + (popCount === 1 ? ' pop' : ' pops') + '… Tap the board to skip.', 'stay'); };
          while (!dead) {
            const pops = [];
            for (let k = 0; k < N; k++) if (n[k] >= limit[k]) pops.push(k);
            if (!pops.length) break;
            if (allMine()) { stopped = true; break; } // one player owns everything: stop the chain
            if (++waves > MAX_WAVES) break;  // safety stop
            // long chains speed up: full pace for 2.5 s, then twice as fast, then (after 6 s) straight to the end
            const el = performance.now() - t0;
            if (el > 6000) rush = true;
            const pace = el > 2500 ? 0.5 : 1;
            const ms = waveMs(waves) * pace;
            if (!rush) await TD.fx.wait(waves === 1 ? 260 : 60 * pace);
            if (dead) return;
            const gap = Math.max(50, Math.min(150, 560 / pops.length)) * pace;
            const flights = [];
            for (const p of pops) {
              n[p] -= limit[p];
              if (n[p] === 0) owner[p] = -1;
              popCount++;
              paintCell(p);
              tell();
              if (performance.now() - t0 > 6000) rushNow();
              if (!rush) { flash(cellEls[p], 'pop', 300); bump(cellEls[p], { scale: 1.12 }); if (popCount <= 16) snd('pop', 0.7); }
              for (const q of nb[p]) {
                n[q]++; owner[q] = turn;
                if (rush) paintCell(q);
                else flights.push(hop(p, q, color, Math.max(0.16, (ms - 60) / 1000)).then(() => { if (dead) return; paintCell(q); if (!rush) flash(cellEls[q], 'got', 200); }));
              }
              if (!rush) await TD.fx.wait(gap);
              if (dead) return;
            }
            await Promise.all(flights);
            if (dead) return;
            if (rush) { busyQuiet = true; for (let k = 0; k < N; k++) paintCell(k); busyQuiet = false; }
            paintStatus();
          }
          clearTimeout(deadline); timers.delete(deadline);
          if (dead) return;
          // Outline the squares this turn took from other players, and say what happened, so the table can check the call.
          const fromWho = Array(P).fill(0), turned = [];
          for (let k = 0; k < N; k++) {
            if (owner[k] === turn && before[k] >= 0 && before[k] !== turn) { took.push(k); fromWho[before[k]]++; }
            if (owner[k] === turn && before[k] !== turn && k !== i) turned.push(k);
          }
          paintAll();
          if (popCount) {
            const parts = fromWho.map((x, j) => (x ? x + ' from ' + players[j].name : '')).filter(Boolean);
            let callLine = call ? ' Was the call right?' : '';
            if (myGuess && myGuess.length) {
              const right = myGuess.filter((k) => turned.includes(k)).length, extra = myGuess.length - right;
              callLine = ' Your call: ' + right + ' of the ' + turned.length + ' squares that turned ' + colourWord(turn) + (extra ? ', plus ' + extra + " that didn't." : '.');
            }
            say(players[turn].name + ': ' + popCount + (popCount === 1 ? ' pop' : ' pops') + ', ' +
              (took.length ? took.length + (took.length === 1 ? ' square' : ' squares') + ' taken (' + parts.join(', ') + ').' : 'no squares taken from anyone.') +
              (stopped ? ' The chain stopped: ' + players[turn].name + ' owns every orb.' : '') + callLine, 'stay');
          }
          endTurn();
        }

        function endTurn() {
          const c = counts();
          const out = [];
          if (moved.every((m, i) => m || !alive[i])) {
            for (let i = 0; i < P; i++) if (alive[i] && c[i] === 0) { alive[i] = false; out.push(players[i].name); }
          }
          if (out.length) { say((msg.textContent ? msg.textContent + ' ' : '') + out.join(' and ') + (out.length > 1 ? ' are' : ' is') + ' out.', 'stay'); }
          const left = alive.map((a, i) => (a ? i : -1)).filter((i) => i >= 0);
          busy = false; rush = false; grid.classList.remove('busy'); grid.dataset.busy = '0';
          if (left.length === 1) { finish(left[0], out); paintCtrl(); return; }
          do { turn = (turn + 1) % P; } while (!alive[turn]);
          paintStatus();
          persist();
          paintCtrl();
        }

        function finish(w, outNow) {
          over = true;
          TD.store.del(SAVE);
          const p = players[w];
          grid.dataset.winner = String(w);
          paintStatus();
          banner.set(p, p.name + ' wins!');
          if (sitFace) { farBanner.textContent = banner.textContent; farBanner.style.cssText = banner.style.cssText; }
          frame.style.setProperty('--pc', p.color);
          const orbs = counts()[w];
          const why = outNow && outNow.length ? p.name + "'s last chain took every square from " + outNow.join(' and ') + '. ' : '';
          // the board first: the winner's squares light up one after another, a soft burst, then the card
          const mine = cellEls.filter((_, k) => owner[k] === w);
          const gen = ++endGen;
          if (TD.fx && mine.length) {
            TD.fx.glowLine(mine, p.color, { gap: Math.min(0.14, 0.6 / mine.length), sound: 'chime' });
            TD.fx.burst(frame, p.color, { n: 14, spread: 90 });
          }
          clearTimeout(endT);
          endT = setTimeout(() => {
            if (dead || !over || gen !== endGen) return;
            TD.gameOver({ title: p.name + ' wins!', sub: why + p.name + ' is the last player with orbs on the board: ' + orbs + ' orbs. Everyone else: next time, look for wobbling squares next to yours before you tap.', color: p.color, winner: p, players });
          }, fxOn() ? 1300 : 300);
          timers.add(endT);
        }

        paintAll();
        paintCtrl();
        layout();
        requestAnimationFrame(layout);
        // Guided first turn: one orb in a corner, then the pop rule and the goal.
        if (!saved) {
          endGuide();
          const steps = () => [
            { target: () => cellEls[0], text: players[turn].name + ' goes first. Tap this corner square to put down an orb.' },
            { target: () => cellEls[1], next: true, text: 'Count the holes: this edge square has 3. A full square pops: its orbs jump next door and turn your colour.' },
            { target: () => frame, next: true, text: 'Take every square from the others to win. Your go, ' + players[(turn + 1) % P].name + '.' },
          ];
          if (guideAsk) { guideAsk = false; setTimeout(() => TD.guide(steps(), { id: ID }), 300); }
          else guideCard = TD.offerGuide(ID, () => { guideCard = null; TD.guide(steps(), { id: ID }); }) || null;
          // Face to face: the card sits over the board's centre, not over the far player's banner.
          if (guideCard && sitFace) requestAnimationFrame(() => {
            if (!guideCard || !guideCard.isConnected) return;
            const r = frame.getBoundingClientRect();
            guideCard.style.top = Math.max(70, Math.round(r.top + r.height / 2 - guideCard.offsetHeight / 2)) + 'px';
          });
        }
      }

      setup();
      return () => {
        endGuide();
        dead = true;
        timers.forEach((t) => clearTimeout(t));
        timers.clear();
        unbindResize();
      };
    },
  });
})();
