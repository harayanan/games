// games/cubettt.js — Cube Tic-Tac-Toe: 4x4x4, shown as four layers. Pass-the-iPad, 2 players.
// Cell index i = layer*16 + row*4 + col. Layer 0 is the top layer.
(function () {
  'use strict';
  const ID = 'cubettt', SAVE = ID + ':game', SHOW = ID + ':show';
  const NS = 'http://www.w3.org/2000/svg';

  // ---------- the 76 lines ----------
  const LINES = [];
  (() => {
    const dirs = [];
    for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy && !dz) continue;
      const first = [dz, dy, dx].find((v) => v);
      if (first > 0) dirs.push([dz, dy, dx]); // one of each opposite pair
    }
    for (const [dz, dy, dx] of dirs) for (let z = 0; z < 4; z++) for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const e = [z + 3 * dz, y + 3 * dy, x + 3 * dx];
      if (e.some((v) => v < 0 || v > 3)) continue;
      LINES.push([0, 1, 2, 3].map((s) => (z + s * dz) * 16 + (y + s * dy) * 4 + (x + s * dx)));
    }
  })();
  const LINES_AT = Array.from({ length: 64 }, () => []);
  LINES.forEach((l, k) => l.forEach((i) => LINES_AT[i].push(k)));

  // Who places mark number k (0-based). With a head start (extra > 0) seat 0 places 1 + extra marks on the first turn.
  const whoAt = (k, extra) => (k <= (extra || 0) ? 0 : (k - (extra || 0)) % 2);
  // Replay moves (cell indices) into a state. Throws on an illegal list.
  function compute(moves, extra) {
    const b = Array(64).fill(-1);
    let winner = -1, win = null;
    moves.forEach((i, k) => {
      if (winner >= 0 || !(i >= 0 && i < 64) || b[i] >= 0) throw new Error('bad move');
      const p = whoAt(k, extra);
      b[i] = p;
      for (const li of LINES_AT[i]) if (LINES[li].every((j) => b[j] === p)) { winner = p; win = LINES[li]; break; }
    });
    const full = moves.length === 64;
    return { b, winner, win, draw: winner < 0 && full, over: winner >= 0 || full, turn: whoAt(moves.length, extra) };
  }
  // Lines with three of one colour and one empty cell: [{ p, gap }]
  function threats(b) {
    const out = [];
    for (const l of LINES) {
      let e = -1, ne = 0;
      const cnt = [0, 0];
      for (const j of l) { if (b[j] < 0) { e = j; ne++; } else cnt[b[j]]++; }
      if (ne === 1) for (const p of [0, 1]) if (cnt[p] === 3) out.push({ p, gap: e, line: l });
    }
    return out;
  }
  // How a winning line runs, in words.
  function lineWords(l) {
    const z = l.map((i) => (i / 16) | 0), k = l.map((i) => i % 16);
    if (z.every((v) => v === z[0])) return 'inside layer ' + (z[0] + 1);
    if (k.every((v) => v === k[0])) return 'straight down through all four layers';
    return 'on a slope through all four layers';
  }
  const legal = (st) => (st.over ? [] : st.b.map((v, i) => (v < 0 ? i : -1)).filter((i) => i >= 0));

  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = (v) => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, '0')).join('');
  };
  // Seat 0 colour slot draws a cross, slot 1 a ring (the shape follows the person).
  const markSVG = (shape, color) => {
    const dk = shade(color, -0.3), lt = shade(color, 0.45);
    return shape === 0
      ? `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(0,4)" opacity=".18"><path d="M26 26 L74 74 M74 26 L26 74" stroke="#000" stroke-width="20" stroke-linecap="round"/></g>` +
        `<path d="M26 26 L74 74 M74 26 L26 74" stroke="${dk}" stroke-width="20" stroke-linecap="round"/>` +
        `<path d="M26 26 L74 74 M74 26 L26 74" stroke="${color}" stroke-width="14" stroke-linecap="round"/>` +
        `<path d="M30 28 L46 44 M70 28 L58 40" stroke="${lt}" stroke-width="4" stroke-linecap="round" opacity=".8"/></svg>`
      : `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="54" r="26" fill="none" stroke="#000" stroke-width="18" opacity=".18"/>` +
        `<circle cx="50" cy="50" r="26" fill="none" stroke="${dk}" stroke-width="19"/>` +
        `<circle cx="50" cy="50" r="26" fill="none" stroke="${color}" stroke-width="13"/>` +
        `<path d="M32 38 A 22 22 0 0 1 50 28" fill="none" stroke="${lt}" stroke-width="4" stroke-linecap="round" opacity=".85"/></svg>`;
  };
  // Small stacked-layers icon with one layer lit.
  const stackIcon = (z) => {
    let s = '<svg viewBox="0 0 40 34" class="ct-stack" aria-hidden="true">';
    for (let k = 0; k < 4; k++) {
      const y = 4 + k * 7;
      s += `<path d="M8 ${y} L32 ${y} L38 ${y + 6} L2 ${y + 6} Z" fill="${k === z ? '#f2b632' : '#d8cdb8'}" stroke="${k === z ? '#b9860f' : '#b5a98f'}" stroke-width="1.2"/>`;
    }
    return s + '</svg>';
  };

  const CSS = `
.game-cubettt .ct-status { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px 8px; text-align: center; font-weight: 700; color: var(--muted); min-height: 48px; margin: -6px 0 4px; font-size: .98rem; line-height: 1.25; }
.game-cubettt .ct-show { margin-left: 6px; border: 2px solid var(--rail); background: #fff; color: var(--rail); border-radius: 10px; padding: 4px 12px; min-height: 44px; font-weight: 800; font-size: .95rem; }
.game-cubettt .ct-layers { --L: 300px; display: grid; gap: 12px; justify-content: center; grid-template-columns: repeat(2, var(--L)); }
.game-cubettt .ct-layers.row { grid-template-columns: repeat(4, var(--L)); }
.game-cubettt .ct-layer { width: var(--L); }
.game-cubettt .ct-label { display: flex; align-items: center; gap: 6px; font-weight: 800; font-size: .9rem; color: var(--rail-dark); height: 24px; }
.game-cubettt .ct-stack { width: 26px; height: 22px; flex: none; }
.game-cubettt .ct-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-template-rows: repeat(4, minmax(0, 1fr)); width: var(--L); height: var(--L); gap: calc(var(--L) * .022); padding: calc(var(--L) * .035);
  aspect-ratio: 1; border-radius: 14px;
  background: radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.25), rgba(255,255,255,0) 60%),
    repeating-linear-gradient(97deg, rgba(120,72,24,.10) 0 3px, rgba(255,255,255,0) 3px 11px, rgba(120,72,24,.06) 11px 13px, rgba(255,255,255,0) 13px 23px),
    linear-gradient(160deg, #e7c48e, #c9975a);
  box-shadow: 0 6px 0 #9c6b35, 0 10px 18px rgba(60,35,10,.28); }
.game-cubettt .ct-cell { border: 0; padding: 0; border-radius: 22%; min-width: 0; min-height: 0; position: relative;
  background: radial-gradient(circle at 50% 35%, #fffaf0, #f1e6d2 70%, #e2d3b8);
  box-shadow: inset 0 3px 5px rgba(90,55,20,.28), inset 0 -2px 0 rgba(255,255,255,.6);
  display: flex; align-items: center; justify-content: center; touch-action: manipulation; transition: transform .1s, opacity .25s, filter .25s; }
.game-cubettt .ct-cell:active { transform: scale(.94); }
.game-cubettt .ct-cell svg { position: absolute; left: 7%; top: 7%; width: 86%; height: 86%; pointer-events: none; }
.game-cubettt .ct-cell.last { box-shadow: inset 0 0 0 3px rgba(35,48,58,.6), inset 0 3px 5px rgba(90,55,20,.28); }
.game-cubettt .ct-cell.inline.inline { outline: 3px dashed var(--hc); outline-offset: -3px; }
.game-cubettt .ct-cell.strong:empty::before { content: ''; width: 16%; height: 16%; border-radius: 50%; border: 2px solid rgba(150,110,60,.5); box-sizing: border-box; }
/* Column guide: the same position in the other layers (the last mark's, or a cell held down). */
.game-cubettt .ct-cell.col { outline: 3px dashed rgba(31,78,95,.55); outline-offset: -4px; }
.game-cubettt .ct-legend { text-align: center; font-size: .85rem; color: var(--muted); margin: 6px 0 0; display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
.game-cubettt .ct-legend i { display: inline-block; width: 12px; height: 12px; border-radius: 50%; border: 2px solid rgba(150,110,60,.6); vertical-align: -1px; margin-right: 4px; }
.game-cubettt .ct-legend s { display: inline-block; width: 14px; height: 14px; border: 2px dashed rgba(31,78,95,.7); border-radius: 3px; vertical-align: -2px; margin-right: 4px; text-decoration: none; }
.game-cubettt .ct-winpic { display: block; width: 130px; height: auto; flex: none; }
.game-cubettt .ct-cell.hint { box-shadow: inset 0 0 0 4px var(--hc), inset 0 3px 5px rgba(90,55,20,.28); }
.game-cubettt .ct-cell.hint::after { content: attr(data-h); position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  font-weight: 900; color: var(--hc); font-size: calc(var(--L) * .11); }
.game-cubettt .ct-layers.won .ct-cell:not(.win):not(.td-fx-glow) { opacity: .45; filter: saturate(.6); }
/* While the winning line lights up (TD.fx.glowLine), each cell takes the win look as it is reached. */
.game-cubettt .ct-cell.td-fx-glow { background: radial-gradient(circle at 50% 35%, #fff6d8, #f7d77a); box-shadow: 0 0 0 3px var(--td-glow), 0 0 14px var(--td-glow); z-index: 1; }
.game-cubettt .ct-cell.win { background: radial-gradient(circle at 50% 35%, #fff6d8, #f7d77a); box-shadow: 0 0 0 3px #f2b632, 0 0 14px #f2b632; z-index: 1; }
.game-cubettt .ct-game.side { display: flex; align-items: flex-start; gap: 20px; }
.game-cubettt .ct-game.side .ct-layers-wrap { flex: 1; min-width: 0; order: 0; }
.game-cubettt .ct-game.side .ct-side { width: 270px; flex: none; padding-top: 26px; }
.game-cubettt .ct-game.side .ct-status { justify-content: flex-start; text-align: left; margin: 0 0 6px; min-height: 4em; }
.game-cubettt .ct-game.side .ct-ctrl { justify-content: flex-start; margin-top: 8px; }
.game-cubettt .ct-game.side .game-over .row { justify-content: flex-start; }
.game-cubettt .ct-game.side .turn { margin-bottom: 10px; }
.game-cubettt .ct-ctrl { display: flex; gap: 10px; justify-content: center; align-items: center; flex-wrap: wrap; margin-top: 16px; }
.game-cubettt .ct-ctrl .btn { min-height: 46px; padding: 8px 16px; }
.game-cubettt .btn.tgl.on { background: #dcecf0; }
.game-cubettt .btn.armed { background: var(--coral); color: #fff; border-color: #a73a18; box-shadow: 0 3px 0 #a73a18; }
.game-cubettt .ct-resume { max-width: 520px; margin: 0 auto 14px; }
/* Face to face: the far player's line, turned to face them. Fixed height so the layers never move. */
.game-cubettt .ct-far { --pc: #888; height: 64px; margin-bottom: 8px; display: flex; align-items: center; gap: 8px;
  border-radius: 14px; padding: 4px 8px 4px 12px; background: #ece6da; color: #6b6255; transform: rotate(180deg);
  font-weight: 700; font-size: .92rem; line-height: 1.2; overflow: hidden; transition: background .25s, color .25s; }
.game-cubettt .ct-far-t { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.game-cubettt .ct-far .btn { flex: none; min-height: 46px; padding: 6px 12px; font-size: .9rem; color: var(--ink, #23303a); }
/* Face to face: each layer also has its name under it, turned to face the far player. */
.game-cubettt .ct-label.far { transform: rotate(180deg); margin-top: 8px; }
.game-cubettt .ct-far b { font-size: 1.05rem; font-weight: 800; }
.game-cubettt .ct-far.on { background: var(--pc); color: #fff; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 70%, black); }
.game-cubettt .ct-game.side .ct-far { height: 86px; margin-bottom: 10px; }
.game-cubettt .ct-first { display: flex; align-items: center; gap: 10px; margin-top: 14px; }
.game-cubettt .ct-first .btn { min-height: 44px; }
.game-cubettt .turn { display: flex; align-items: center; justify-content: center; gap: 8px; }
.game-cubettt .ct-bm { display: inline-flex; width: 1.5em; height: 1.5em; background: #fff; border-radius: 8px; }
.game-cubettt .ct-bm svg { width: 100%; height: 100%; }
@media (max-width: 520px) {
  .game-cubettt .ct-layers-wrap { margin: 0 -14px; }
  .game-cubettt .ct-layers { gap: 6px; }
  .game-cubettt .ct-grid { border-radius: 10px; }
  .game-cubettt .ct-ctrl { gap: 6px; }
  .game-cubettt .ct-ctrl .btn { padding: 7px 9px; font-size: .86rem; }
}
svg.rd-cubettt, .rules-body svg.rd-cubettt { display: block; width: 100%; max-width: 440px; height: auto; margin: 10px auto 2px; }
.rdc-cubettt { font-size: .9rem; color: var(--muted); text-align: center; margin-bottom: 10px; }
`;
  const injectCSS = () => {
    if (document.getElementById('css-' + ID)) return;
    const s = document.createElement('style');
    s.id = 'css-' + ID; s.textContent = CSS;
    document.head.appendChild(s);
  };
  if (document.head) injectCSS(); // also styles the rules diagrams when the manual is opened first

  // Rules diagram: four little layers side by side with marked cells.
  function layersDiagram(cells, label, color) {
    const G = 22, P = 6, LW = 4 * G + P * 2, GAP = 14, W = 4 * LW + 3 * GAP, H = LW + 22;
    let s = `<svg class="rd-cubettt" viewBox="0 0 ${W} ${H}" xmlns="${NS}" role="img" aria-label="${label}">`;
    const centres = [];
    for (let z = 0; z < 4; z++) {
      const ox = z * (LW + GAP);
      s += `<text x="${ox + LW / 2}" y="13" text-anchor="middle" font-size="12" font-weight="700" fill="#163a47">Layer ${z + 1}</text>`;
      s += `<rect x="${ox}" y="18" width="${LW}" height="${LW}" rx="8" fill="#d9ae72"/>`;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        const i = z * 16 + y * 4 + x, on = cells.includes(i);
        const cx = ox + P + x * G + G / 2, cy = 18 + P + y * G + G / 2;
        s += `<rect x="${cx - G / 2 + 1.5}" y="${cy - G / 2 + 1.5}" width="${G - 3}" height="${G - 3}" rx="5" fill="${on ? '#fff3cf' : '#f6eee0'}" stroke="${on ? '#f2b632' : 'none'}" stroke-width="2"/>`;
        if (on) { s += `<circle cx="${cx}" cy="${cy}" r="6.5" fill="${color}"/>`; centres.push([cx, cy]); }
      }
    }
    for (let k = 0; k + 1 < centres.length; k++) {
      s += `<line x1="${centres[k][0]}" y1="${centres[k][1]}" x2="${centres[k + 1][0]}" y2="${centres[k + 1][1]}" stroke="${color}" stroke-width="2" stroke-dasharray="4 4" opacity=".55"/>`;
    }
    return s + '</svg>';
  }
  // The cube in 3D with a line of four cells drawn through it (the winning line at the end of a game).
  function cubeLine(cells, color) {
    const W = 330, H = 232, pt = (x, y, z) => [96 + x * 34 + y * 22, 14 + y * 12 + z * 46];
    let s = `<svg class="ct-winpic" viewBox="0 0 ${W} ${H}" xmlns="${NS}" role="img" aria-label="The winning line in the cube">`;
    for (let z = 0; z < 4; z++) {
      const a = pt(0, 0, z), b = pt(4, 0, z), c = pt(4, 4, z), d = pt(0, 4, z);
      s += `<path d="M${a} L${b} L${c} L${d} Z" fill="${z % 2 ? '#e2bf88' : '#d6ad6f'}" stroke="#9c6b35" stroke-width="2" opacity=".95"/>`;
      s += `<text x="4" y="${pt(0, 2, z)[1] + 6}" font-size="20" font-weight="800" fill="#163a47">${z + 1}</text>`;
    }
    const pts = cells.slice().sort((a, b) => a - b).map((i) => pt((i % 4) + 0.5, ((i % 16) >> 2) + 0.5, i >> 4));
    s += `<polyline points="${pts.map((q) => q.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/>`;
    pts.forEach((q) => { s += `<ellipse cx="${q[0]}" cy="${q[1]}" rx="12" ry="7" fill="${color}" stroke="#fff" stroke-width="2.5"/>`; });
    return s + '</svg>';
  }
  const cubeDiagram = (() => {
    // A small 3D picture: four stacked layers with a corner-to-corner line through them.
    const W = 330, H = 232;
    let s = `<svg class="rd-cubettt" style="max-width:330px" viewBox="0 0 ${W} ${H}" xmlns="${NS}" role="img" aria-label="Four layers stacked into a cube">`;
    const pt = (x, y, z) => [96 + x * 34 + y * 22, 14 + y * 12 + z * 46];
    const pts = [];
    for (let z = 0; z < 4; z++) {
      const a = pt(0, 0, z), b = pt(4, 0, z), c = pt(4, 4, z), d = pt(0, 4, z);
      s += `<path d="M${a} L${b} L${c} L${d} Z" fill="${z % 2 ? '#e2bf88' : '#d6ad6f'}" stroke="#9c6b35" stroke-width="1.5" opacity=".95"/>`;
      for (let k = 1; k < 4; k++) {
        s += `<line x1="${pt(k, 0, z)[0]}" y1="${pt(k, 0, z)[1]}" x2="${pt(k, 4, z)[0]}" y2="${pt(k, 4, z)[1]}" stroke="#9c6b35" stroke-width=".8" opacity=".6"/>`;
        s += `<line x1="${pt(0, k, z)[0]}" y1="${pt(0, k, z)[1]}" x2="${pt(4, k, z)[0]}" y2="${pt(4, k, z)[1]}" stroke="#9c6b35" stroke-width=".8" opacity=".6"/>`;
      }
      s += `<text x="4" y="${pt(0, 2, z)[1] + 4}" font-size="13" font-weight="700" fill="#163a47">Layer ${z + 1}</text>`;
      pts.push(pt(z + 0.5, z + 0.5, z));
    }
    s += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#e4572e" stroke-width="3" stroke-dasharray="5 4"/>`;
    pts.forEach((p) => { s += `<ellipse cx="${p[0]}" cy="${p[1]}" rx="9" ry="5.5" fill="#e4572e" stroke="#fff" stroke-width="1.5"/>`; });
    return s + '</svg>';
  })();

  TD.register({
    id: ID,
    title: 'Cube Tic-Tac-Toe',
    icon: '🧊',
    kind: 'board',
    players: '2',
    time: '15 min',
    blurb: 'Tic-tac-toe in a 4 by 4 by 4 cube. Lines can run down through all four layers.',
    skills: ['strategy', 'observation', 'logic'],
    coach: [
      'Find a line with three of the same mark. Is the fourth cell empty?',
      'Take one cell. How many lines go through it? Try a corner and an edge.',
      'Can you start two lines that share one empty cell?',
      'Which line could the other player finish next? Check straight down through the layers too.',
      'If you play here, where will the other player have to block?',
      'Look at the same spot in all four layers. Is anything building up there?',
    ],
    debrief: [
      'Which line won the game? Did it go through more than one layer?',
      'Was there a line someone missed? Where was it?',
      'Did anyone make two threats at once? How did it happen?',
      'Which cells felt strongest to own? Why?',
    ],
    rules: `
      <h3>Goal</h3>
      <p class="goal">Get four of your marks in a straight line inside the cube.</p>
      <h3>Setup</h3>
      <p>The cube is 4 flat boards stacked up. Each board is a <b>layer</b>. Layer 1 is the top, layer 4 the bottom. The first name plays crosses (✕) and goes first.</p>
      <h3>On your turn</h3>
      <ol>
        <li>Look at the coloured bar. It shows whose turn it is.</li>
        <li>Tap any empty cell in any layer.</li>
        <li>Pass the iPad, or play face to face.</li>
      </ol>
      <h3>How to win</h3>
      <p class="win">Four in a line wins: in one layer, straight down, or on a slope. A full cube with no line is a draw.</p>
      ${cubeDiagram}
      <p class="rdc-cubettt">The four layers stacked up. The dashed line runs from a top corner, through the middle, to the opposite bottom corner.</p>
      ${layersDiagram([1, 17, 33, 49], 'Straight down', '#2a9d8f')}
      <p class="rdc-cubettt">Straight down: the same cell in every layer.</p>
      ${layersDiagram([0, 21, 42, 63], 'Corner to corner', '#e4572e')}
      <p class="rdc-cubettt">Corner to corner: one step right and one row lower in each layer.</p>
      ${layersDiagram([12, 29, 46, 63], 'Along the bottom row', '#7b5ea7')}
      <p class="rdc-cubettt">On a slope: the bottom row, one step right in each layer.</p>
      <hr>
      <h3>All the lines</h3>
      <p>The cube has 76 lines of four:</p>
      <ul>
        <li>Inside one layer: across, up and down, or corner to corner.</li>
        <li>Straight down: the same spot in all four layers.</li>
        <li>On a slope: one cell in each layer, one step along each time you go down.</li>
      </ul>
      <h3>Helpers on the screen</h3>
      <ul>
        <li><b>Line helper</b>: if anyone has three in a line with a gap, a question appears. Look for it first. Each player turns it on or off for their own turns.</li>
        <li>Stuck? Tap <b>Show me</b>. A star shows where you can win. A ! shows where you must block. Dashed rings show the other three marks of that line.</li>
        <li>The last mark played has a dark frame.</li>
        <li><b>↶ Take back</b>: tap it twice, so nobody does it by mistake.</li>
        <li><b>Hold a cell</b>: the same spot lights up with a dashed outline in all four layers. Nothing is placed. The last mark's spot is outlined the same way.</li>
        <li><b>New game</b>: go back with the arrow at the top, then tap New game on the card.</li>
        <li><b>Face to face</b> (setup): lay the iPad flat between you. The far player gets their own turn line at the top, turned to face them, with their own <b>↶ Take back</b> (tap it twice). Each layer's name is also written under it, turned for them.</li>
        <li><b>Show me how</b> (setup): a guided first turn.</li>
        <li>Close the app and the game waits. Tap Continue next time.</li>
      </ul>
      <h3>Tips</h3>
      <ul>
        <li>Small rings mark the 16 strongest cells. They are the 8 corners and the 8 middle cells. Each is on 7 lines. Other cells are on only 4.</li>
        <li>Before every move, check the other player's lines. Lines straight down are easy to miss.</li>
        <li>Make two lines that each need one more cell. The other player can block only one.</li>
      </ul>
      <h3>Head start</h3>
      <ul>
        <li>Going first helps. On the setup screen, under <b>Head start for</b>, tap the child's name.</li>
        <li><b>Goes first</b>: she starts every game.</li>
        <li><b>Goes first + 1 extra mark</b>: she places two marks on her first turn. Try two dotted cells on one line.</li>
        <li>Everyone keeps their mark. Without a head start, Play again lets the other player start.</li>
      </ul>
      <h3>Make it yours</h3>
      <ul>
        <li><b>Flat-only rule</b>: lines must stay inside one layer, except straight down. Is that easier or harder?</li>
        <li><b>Say-it rule</b>: turn Line helper off. Before each move, say one line the other player is building.</li>
      </ul>
      <h3>Where it comes from</h3>
      <p>In 1980 Oren Patashnik used a computer to study this game. He showed the first player can always win with perfect play. The winning plan is far too long to remember. So people still play it for fun.</p>`,

    engine: { compute, threats, legal, LINES, whoAt },

    mount(root) {
      const { h } = TD;
      injectCSS();
      let onResize = null;
      const unbind = () => { if (onResize) { window.removeEventListener('resize', onResize); onResize = null; } };
      // Line helper is set per player, by name. A name not set yet uses the older shared setting.
      const helperAll = TD.store.get(SHOW, true);
      const aids = TD.store.get(ID + ':aids', {});
      const aidOn = (name) => (Object.prototype.hasOwnProperty.call(aids, name) ? !!aids[name] : helperAll);
      let face = TD.store.get(ID + ':face', true) !== false;
      let guideNext = false; // "Show me how" on the setup screen: run the guided turn as soon as the game opens
      const dropGuide = () => {
        if (TD.guideCancel) { TD.guideCancel(); return; }
        document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };

      const loadSaved = () => {
        const s = TD.store.get(SAVE, null);
        if (!s || !Array.isArray(s.players) || s.players.length !== 2 || !Array.isArray(s.moves)) return null;
        try { if (compute(s.moves, s.extra || 0).over) return null; } catch (e) { return null; }
        return s;
      };

      function setup() {
        unbind();
        TD.clear(root);
        const saved = loadSaved();
        if (saved) {
          root.appendChild(h('div', { class: 'card ct-resume center' },
            h('h3', null, 'A game is still going'),
            h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(' and ') + ': ' + saved.moves.length + ' marks placed.'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.moves, saved.hs || null, saved.face == null ? face : saved.face, saved.far) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
          return; // while a game is saved, only its card shows: Continue, or New game for the setup
        }
        // Head start: hs.slot = colour slot of the player who gets it (-1 nobody). That player always goes first;
        // with hs.extra = 1 they also place two marks on their first turn.
        const hs = Object.assign({ slot: -1, extra: 0 }, TD.store.get(ID + ':hs', {}));
        const liveNames = TD.names();
        const whoSeg = h('div', { class: 'seg' }), howSeg = h('div', { class: 'seg' }), hsNote = h('p', { class: 'small muted' });
        const drawHs = () => {
          TD.clear(whoSeg); TD.clear(howSeg);
          [[-1, 'Nobody'], [0, liveNames[0] || 'Player 1'], [1, liveNames[1] || 'Player 2']].forEach(([v, label]) => whoSeg.appendChild(h('button', {
            class: 'seg-btn' + (hs.slot === v ? ' on' : ''), onclick: () => { hs.slot = v; TD.store.set(ID + ':hs', hs); drawHs(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          [[0, 'Goes first'], [1, 'Goes first + 1 extra mark']].forEach(([v, label]) => howSeg.appendChild(h('button', {
            class: 'seg-btn' + (hs.extra === v ? ' on' : ''), onclick: () => { hs.extra = v; TD.store.set(ID + ':hs', hs); drawHs(); },
          }, label)));
          howSeg.classList.toggle('hidden', hs.slot < 0);
          const nm = liveNames[hs.slot] || 'Player ' + (hs.slot + 1);
          hsNote.textContent = hs.slot < 0 ? 'Going first is an advantage. Give it to the newer player in every game.'
            : nm + ' goes first in every game' + (hs.extra ? ' and places 2 marks on the first turn.' : '.');
        };
        drawHs();
        const faceSeg = h('div', { class: 'seg' });
        const drawFace = () => {
          TD.clear(faceSeg);
          [[true, 'Face to face'], [false, 'Side by side']].forEach(([v, label]) => faceSeg.appendChild(h('button', {
            class: 'seg-btn' + (face === v ? ' on' : ''), onclick: () => { face = v; TD.store.set(ID + ':face', v); drawFace(); },
          }, label)));
        };
        drawFace();
        const extra = h('div', null,
          h('div', { class: 'ct-first' }, h('span', { class: 'small muted' }, 'First time?'),
            h('button', { class: 'btn ghost', onclick: () => { guideNext = true; const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); } }, '👀 Show me how')),
          h('h3', null, 'How are you sitting?'), faceSeg,
          h('p', { class: 'small muted' }, 'Face to face: lay the iPad flat between you. The second name sits at the top. Their turn line is turned to face them.'),
          h('h3', null, 'Head start for'), whoSeg, hsNote, howSeg);
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra }, (ps) => {
          TD.store.del(SAVE);
          play(ps, [], hs.slot >= 0 ? { slot: hs.slot, extra: hs.extra } : null, face, ps[1].name);
        });
        root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); drawHs(); }));
      }

      // hs: { slot, extra } head start or null. The head-start player sits in seat 0 (goes first).
      // faceOn: face-to-face view. far: name of the player at the top edge (keeps their seat after Play again).
      function play(players, startMoves, hs, faceOn, far) {
        unbind();
        dropGuide();
        TD.clear(root);
        faceOn = faceOn !== false;
        if (!players.some((q) => q.name === far)) far = players[1].name;
        window.scrollTo(0, 0); // a long setup screen leaves the page scrolled; start every game at the top
        if (hs) {
          const k = players.findIndex((p) => p.index === hs.slot);
          if (k === 1) players = [players[1], players[0]];
          else if (k < 0) hs = null;
        }
        const extra = hs ? hs.extra || 0 : 0;
        const moves = startMoves.slice();
        let st = compute(moves, extra), celebrated = st.over, ended = false, reveal = false;
        const save = () => TD.store.set(SAVE, { players, moves, hs, extra, face: faceOn, far });
        const farSeat = players.findIndex((q) => q.name === far);
        const farEl = faceOn ? h('div', { class: 'ct-far' }) : null;
        let farArmed = false, farT = 0; // the far player's own Take back: tap twice
        let gen = 0; // goes up on every move and take back, so a win still playing out can tell it is stale
        const FX = TD.fx;
        let note = '';
        const shapeOf = (seat) => players[seat].index % 2;

        const banner = TD.turnBanner();
        const status = h('div', { class: 'ct-status', 'aria-live': 'polite' });
        const layersEl = h('div', { class: 'ct-layers' });
        const cellEls = [];
        const strongCount = LINES_AT.map((a) => a.length);
        for (let z = 0; z < 4; z++) {
          const grid = h('div', { class: 'ct-grid' });
          for (let k = 0; k < 16; k++) {
            const i = z * 16 + k;
            const cell = h('button', { class: 'ct-cell' + (strongCount[i] === 7 ? ' strong' : ''), 'data-i': i, 'aria-label': 'Layer ' + (z + 1) + ' cell ' + (k + 1),
              onclick: () => { if (held === i) { held = -1; return; } tap(i); } });
            // Press and hold a cell: the same spot lights up in the other three layers, and nothing is placed.
            cell.addEventListener('pointerdown', () => { clearTimeout(holdT); held = -1; holdT = setTimeout(() => { held = i; showColumn(i, true); }, 420); });
            const letGo = () => { clearTimeout(holdT); if (held === i) setTimeout(() => showColumn(moves[moves.length - 1], false), 1200); };
            cell.addEventListener('pointerup', letGo); cell.addEventListener('pointercancel', letGo); cell.addEventListener('pointerleave', () => clearTimeout(holdT));
            cellEls[i] = cell;
            grid.appendChild(cell);
          }
          const name = stackIcon(z) + 'Layer ' + (z + 1) + (z === 0 ? ' (top)' : z === 3 ? ' (bottom)' : '');
          layersEl.appendChild(h('div', { class: 'ct-layer' },
            h('div', { class: 'ct-label', html: name }), grid,
            faceOn ? h('div', { class: 'ct-label far', 'aria-hidden': 'true', html: name }) : null));
        }
        const wrap = h('div', { class: 'ct-layers-wrap' }, layersEl,
          h('p', { class: 'ct-legend' }, h('span', null, h('i'), 'cells on the most lines'),
            h('span', null, h('s'), 'same spot in every layer (hold a cell to see)')));
        const ctrl = h('div', { class: 'ct-ctrl' });
        const over = h('div', { class: 'game-over hidden mt' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => play(hs ? players : players.slice(1).concat(players[0]), [], hs, faceOn, far) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
        // Portrait: banner, status, layers, buttons from top to bottom. Landscape: the layers on the left, two by
        // two and as big as the height allows, with turn, status and buttons in a side panel.
        const sidePanel = h('div', { class: 'ct-side' });
        const game = h('div', { class: 'ct-game' }, wrap, sidePanel);
        root.appendChild(game);
        const place = (wide) => {
          if (wide) { if (farEl) sidePanel.append(farEl); sidePanel.append(banner, status, ctrl, over); }
          else { game.insertBefore(status, wrap); game.insertBefore(banner, status); if (farEl) game.insertBefore(farEl, banner); game.append(ctrl, over); }
          sidePanel.classList.toggle('hidden', !wide);
        };

        let held = -1, holdT = 0; // a cell held down for the column guide
        // Outline position i (its row and column) in every layer except its own. strong: a held cell (also its own).
        function showColumn(i, strong) {
          cellEls.forEach((c) => c.classList.remove('col'));
          if (i == null || i < 0) return;
          const k = i % 16;
          for (let z = 0; z < 4; z++) { const j = z * 16 + k; if (j !== i || strong) cellEls[j].classList.add('col'); }
        }
        let armed = null, armT = 0;
        const disarm = () => { armed = null; clearTimeout(armT); paintCtrl(); };
        const arm = (k) => { armed = k; clearTimeout(armT); armT = setTimeout(disarm, 3500); paintCtrl(); };
        function paintCtrl() {
          TD.clear(ctrl);
          // After the win the row holds nothing: Play again sits right under the board. New game is not in the play
          // row either (two armed buttons side by side were easy to mix up); the header's back button and the
          // "A game is still going" card offer it.
          if (st.over) return;
          ctrl.appendChild(h('button', {
            class: 'btn ghost' + (armed === 'undo' ? ' armed' : ''), disabled: !moves.length,
            onclick: () => (armed === 'undo' ? (disarm(), undo()) : arm('undo')),
          }, armed === 'undo' ? 'Tap again to take back' : '↶ Take back'));
          if (!st.over) {
            const me = players[st.turn].name, on = aidOn(me);
            ctrl.appendChild(h('button', {
              class: 'btn ghost tgl' + (on ? ' on' : ''), 'aria-pressed': String(on),
              onclick: () => { aids[me] = !on; TD.store.set(ID + ':aids', aids); paint(false); },
            }, (on ? '✓ ' : '') + 'Line helper for ' + me));
          }
        }

        function layout() {
          if (!layersEl.isConnected) return;
          // Landscape: four layers in one row, so "down through the layers" is a straight path left to right. The side
          // panel (layers two by two) only when a row would make the layers small.
          const rowGuess = Math.min((window.innerWidth - 68) / 4, window.innerHeight - 330 - (faceOn ? 56 : 24));
          const wide = window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.15 && rowGuess < 200;
          if (wide !== game.classList.contains('side') || !banner.parentNode) { game.classList.toggle('side', wide); place(wide); }
          const narrow = window.innerWidth <= 520;
          const gap = narrow ? 6 : 12;
          const availW = wrap.clientWidth;
          const top = layersEl.getBoundingClientRect().top + window.scrollY;
          const legendH = (wrap.querySelector('.ct-legend') || { offsetHeight: 0 }).offsetHeight + 6;
          const availH = window.innerHeight - top - legendH - (wide ? 20 : Math.max(ctrl.offsetHeight, over.offsetHeight) + 30);
          const label = faceOn ? 56 : 24, shadow = 10; // face to face: a second, turned name under each layer
          // Four layers in a row, or two by two: whichever gives bigger cells on this screen.
          const Lrow = Math.min((availW - 3 * gap) / 4, availH - label - shadow);
          const Lgrid = Math.min((availW - gap) / 2, (availH - gap - 2 * (label + shadow)) / 2);
          const rowMode = Lrow * 1.1 > Lgrid; // a row shows the stacking order best, so it wins ties
          layersEl.classList.toggle('row', rowMode);
          const L = rowMode ? Lrow : Lgrid;
          layersEl.style.setProperty('--L', Math.floor(Math.max(150, Math.min(L, 420))) + 'px');
        }
        onResize = layout;
        window.addEventListener('resize', onResize);

        function paint(newMove) {
          const last = moves[moves.length - 1];
          const winSet = new Set(st.win || []);
          for (let i = 0; i < 64; i++) {
            const cell = cellEls[i], v = st.b[i];
            const want = v >= 0 ? String(v) : '';
            if (cell.dataset.v !== want) {
              cell.innerHTML = v >= 0 ? markSVG(shapeOf(v), players[v].color) : '';
              if (v >= 0) cell.dataset.v = want; else delete cell.dataset.v;
            }
            cell.classList.toggle('last', i === last && !st.over);
            cell.classList.toggle('win', winSet.has(i));
            cell.classList.remove('hint', 'inline');
          }
          layersEl.classList.toggle('won', !!st.win);
          let text = '', showBtn = false;
          if (st.over) {
            over.classList.remove('hidden');
            requestAnimationFrame(() => over.scrollIntoView({ block: 'nearest' }));
            TD.store.del(SAVE);
            if (st.winner >= 0) {
              const w = players[st.winner];
              banner.set(w, w.name + ' wins!');
              const how = lineWords(st.win);
              text = w.name + ' made four ' + how + '. The glowing cells show it.';
              if (!celebrated) {
                // The board shows the win first: the four cells light up in order, a few dots in the winner's colour,
                // then the card about a second later. A take back in between cancels it (gen changes).
                const g0 = gen, line = st.win.map((j) => cellEls[j]);
                line.forEach((c) => c.classList.remove('win'));
                const lit = FX.sequence([newMove ? () => FX.land(cellEls[last].querySelector('svg')) : null, [() => FX.glowLine(line, '#f2b632', { sound: 'chime', gap: 0.01 }), () => FX.burst(line[3], w.color)]])
                  .then(() => line.forEach((c) => { c.classList.remove('td-fx-glow'); if (g0 === gen) c.classList.add('win'); }))
                  .catch(() => {});
                // The card comes when the line is lit and at least 0.9 s have passed.
                Promise.all([lit, new Promise((r) => setTimeout(r, FX.still() ? 0 : 900))])
                  .then(() => { if (g0 === gen && layersEl.isConnected) end(w.name + ' wins!', w.name + ' made four in a line ' + how + '.', w.color, w); });
              }
            } else {
              banner.set(null, "It's a draw.");
              text = 'All 64 cells are full and nobody made a line.';
              if (!celebrated) { const g0 = gen; setTimeout(() => { if (g0 === gen && layersEl.isConnected) end("It's a draw", 'All 64 cells are full.', '#7a8791'); }, FX.still() ? 0 : 700); }
            }
            celebrated = true;
          } else {
            celebrated = false;
            over.classList.add('hidden');
            if (newMove && last != null) FX.land(cellEls[last].querySelector('svg'), { sound: 'place' });
            const p = players[st.turn];
            banner.set(p, p.name + "'s turn");
            banner.appendChild(h('span', { class: 'ct-bm', html: markSVG(shapeOf(st.turn), p.color) }));
            text = extra && moves.length <= extra
              ? 'Head start: ' + p.name + ' places 2 marks. Tap a cell for mark ' + (moves.length + 1) + ' of 2.'
              : 'Tap any empty cell in any layer.';
            if (note) text = note;
            else if (aidOn(p.name)) {
              const th = threats(st.b);
              const mine = th.filter((t) => t.p === st.turn), theirs = th.filter((t) => t.p !== st.turn);
              if (th.length && !reveal) {
                text = 'Someone has three in a line. Can you find it? Then tap a cell.';
                showBtn = true;
              } else if (th.length) {
                const mark = (t, sym, col) => {
                  const c = cellEls[t.gap]; c.classList.add('hint'); c.dataset.h = sym; c.style.setProperty('--hc', col);
                  // Ring the three marks too, so the line through the layers can be followed.
                  for (const j of t.line) if (j !== t.gap) { cellEls[j].classList.add('inline'); cellEls[j].style.setProperty('--hc', col); }
                };
                theirs.forEach((t) => mark(t, '!', '#c0392b'));
                mine.forEach((t) => mark(t, '★', '#d89b0b'));
                text = (mine.length ? 'Tap the star to make four.' : 'Tap the red ! to block their four.') + ' Dashed rings show the line.';
              }
            }
          }
          note = '';
          status.textContent = text;
          if (st.over && st.winner >= 0 && st.win) status.insertAdjacentHTML('afterbegin', cubeLine(st.win, players[st.winner].color));
          showColumn(st.over ? -1 : moves[moves.length - 1], false);
          if (farEl) {
            TD.clear(farEl);
            farEl.classList.toggle('on', st.over ? st.winner === farSeat : st.turn === farSeat);
            farEl.style.setProperty('--pc', players[farSeat].color);
            farEl.append(h('div', { class: 'ct-far-t', 'aria-hidden': 'true' }, h('b', null, banner.textContent), h('span', null, text)));
            if (moves.length && !st.over) {
              farEl.append(h('button', { class: 'btn ghost' + (farArmed ? ' armed' : ''), onclick: () => {
                clearTimeout(farT);
                if (farArmed) { farArmed = false; undo(); return; }
                farArmed = true; paint(false);
                farT = setTimeout(() => { if (farArmed) { farArmed = false; if (layersEl.isConnected) paint(false); } }, 3500);
              } }, farArmed ? 'Tap again to take back' : '↶ Take back'));
            } else farArmed = false;
          }
          requestAnimationFrame(layout);
          if (showBtn) status.appendChild(h('button', { class: 'ct-show', onclick: () => { reveal = true; TD.beep('tick'); paint(false); } }, 'Show me'));
          paintCtrl();
        }

        function end(title, sub, color, winner) {
          if (ended) TD.celebrate(title, sub, color);
          else TD.gameOver({ title, sub, color, winner: winner || null, players });
          ended = true;
        }

        function tap(i) {
          if (st.over) return;
          FX.skip(); // a quick tap finishes the last mark's landing first; the board is already up to date
          if (st.b[i] >= 0) { TD.sound('nope'); note = 'That cell is taken. Tap an empty one.'; paint(false); FX.shake(cellEls[i], { px: 5 }); return; }
          farArmed = false;
          disarm();
          // The first mark answers the "First time?" card.
          const oc = document.querySelector('.td-guide-offer');
          if (oc) { oc.remove(); TD.store.set('guide:' + ID, true); }
          reveal = false;
          moves.push(i);
          gen++;
          st = compute(moves, extra);
          if (!st.over) save();
          paint(true);
        }

        function undo() {
          if (!moves.length) return;
          FX.skip();
          FX.unglow(layersEl);
          gen++;
          moves.pop();
          reveal = false;
          st = compute(moves, extra);
          save();
          TD.sound('slide');
          paint(false);
        }

        // Guided first turn. With a head start the first player takes two opposite corners of the cube, and the other
        // player blocks the long line between them through the middle.
        function runGuide() {
          const p0 = players[0].name, p1 = players[1].name;
          const cell = (i) => () => cellEls[i];
          const steps = [{ target: cell(0), text: p0 + ': tap the glowing cell in layer 1, the top layer.' }];
          if (extra) steps.push({ target: cell(63), text: 'Head start: ' + p0 + ' places a second mark. Tap the glowing corner of layer 4.' });
          steps.push({ target: cell(21), text: p1 + ', your turn: tap the glowing cell in layer 2.' +
            (extra ? ' It blocks the line from corner to corner.' : '') });
          // The whole cube when there is room for the bubble under it; on a phone only layer 1, so Next stays on screen.
          steps.push({ next: true, target: () => (layersEl.getBoundingClientRect().bottom + 230 < innerHeight ? layersEl : layersEl.querySelector('.ct-layer')), text: 'Lines can stay in one layer. They can also go down through all four layers: straight down, or on a slope. Check every layer.' });
          steps.push({ next: true, text: 'Your go, ' + p0 + '. Four in a line wins. Cells with a small ring are on the most lines. Hold a cell to see the same spot in every layer.' });
          TD.guide(steps, { id: ID });
        }

        paint(false);
        layout();
        requestAnimationFrame(layout);
        if (!moves.length && !st.over) {
          if (guideNext) { guideNext = false; setTimeout(() => { if (layersEl.isConnected) runGuide(); }, 300); }
          else TD.offerGuide(ID, runGuide);
        }
      }

      setup();
      return () => { unbind(); dropGuide(); };
    },
  });
})();
