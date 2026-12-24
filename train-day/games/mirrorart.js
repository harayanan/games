// games/mirrorart.js — Mirror Art: symmetry drawing on a square grid, 2–3 players around one iPad.
// Ways to play, in ramp order: Mirror pen (warm-up), Finish my half, Take turns, Pattern puzzles, Make your own.
// Game in progress: 'mirrorart:game' (v: 1). Saved designs: 'mirrorart:gallery'.
// Grids are always even (8, 10, 12) so the mirror lines run between squares and no square sits on a line.
(function () {
  'use strict';
  const PAL = ['#e4572e', '#f2b632', '#2a9d8f', '#2f6fb3', '#7b5ea7', '#23303a'];
  const PAL_NAMES = ['orange', 'yellow', 'green', 'blue', 'purple', 'black'];
  const KEY = 'mirrorart:game', GKEY = 'mirrorart:gallery', OKEY = 'mirrorart:opts';

  // ---------- grid geometry ----------
  // sym: 'v' = one up-and-down mirror line (left matches right), 'h' = one side-to-side line (top matches bottom),
  // 'vh' = both lines, 'star' = both lines and both diagonals (8 copies), 'none' = no mirror.
  function images(i, sym, n) {
    const r = Math.floor(i / n), c = i % n, R = n - 1 - r, C = n - 1 - c;
    let pts;
    if (sym === 'v') pts = [[r, c], [r, C]];
    else if (sym === 'h') pts = [[r, c], [R, c]];
    else if (sym === 'vh') pts = [[r, c], [r, C], [R, c], [R, C]];
    else if (sym === 'star') pts = [[r, c], [r, C], [R, c], [R, C], [c, r], [c, R], [C, r], [C, R]];
    else pts = [[r, c]];
    const out = [];
    for (const [a, b] of pts) { const k = a * n + b; if (!out.includes(k)) out.push(k); }
    return out;
  }
  const SYM_LABEL = { none: 'No mirror', v: 'Left–right', h: 'Top–bottom', vh: 'Both lines', star: 'Star (8 ways)' };
  const SYM_ICON = { none: '▫️', v: '◫', h: '⊟', vh: '⊞', star: '✳️' };

  // ---------- seeded random numbers (puzzles and starter designs) ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- fewest taps for a pattern puzzle ----------
  // The tools only ever touch one group of four squares at a time (a square and its three mirror twins), so the
  // fewest taps for the whole picture is the sum over groups. For one group there are 7^4 colourings; a
  // breadth-first search from blank finds the fewest taps to reach each one with the allowed tools.
  const SUBSETS = { none: [[0], [1], [2], [3]], v: [[0, 1], [2, 3]], h: [[0, 2], [1, 3]], vh: [[0, 1, 2, 3]] };
  const distCache = {};
  function tapDist(tools) {
    const k = tools.join('');
    if (distCache[k]) return distCache[k];
    const subs = [].concat(...tools.map((t) => SUBSETS[t]));
    const N = 2401, dist = new Int8Array(N).fill(-1);
    const dig = (s, p) => Math.floor(s / Math.pow(7, p)) % 7;
    dist[0] = 0;
    let q = [0];
    while (q.length) {
      const nq = [];
      for (const s of q) {
        for (const sub of subs) for (let col = 0; col < 7; col++) {
          let t = s;
          for (const p of sub) t += (col - dig(s, p)) * Math.pow(7, p);
          if (dist[t] < 0) { dist[t] = dist[s] + 1; nq.push(t); }
        }
      }
      q = nq;
    }
    return (distCache[k] = dist);
  }
  function fewestTaps(cells, n, tools) {
    const dist = tapDist(tools);
    let sum = 0;
    for (let r = 0; r < n / 2; r++) for (let c = 0; c < n / 2; c++) {
      const g = [r * n + c, r * n + (n - 1 - c), (n - 1 - r) * n + c, (n - 1 - r) * n + (n - 1 - c)];
      let s = 0;
      g.forEach((i, p) => { s += cells[i] * Math.pow(7, p); });
      sum += dist[s];
    }
    return sum;
  }
  // Which mirror lines does a picture have?
  function linesOf(cells, n) {
    const ok = (sym) => cells.every((v, i) => images(i, sym, n).every((j) => cells[j] === v));
    return { v: ok('v'), h: ok('h') };
  }

  // ---------- puzzle maker ----------
  // Starter: 8×8, left matches right, two colours, tools: one square or left–right.
  // Bigger: 10×10, both lines, three colours, all four tools.
  // Tricky: 12×12, both lines, then a few pairs recoloured so one tool alone won't do.
  const LEVELS = [
    { name: 'Starter', n: 8, tools: ['none', 'v'], blurb: '8×8, one mirror line' },
    { name: 'Bigger', n: 10, tools: ['none', 'v', 'h', 'vh'], blurb: '10×10, two mirror lines' },
    { name: 'Tricky', n: 12, tools: ['none', 'v', 'h', 'vh'], blurb: '12×12, lines with surprises' },
  ];
  function makePuzzle(level, seed) {
    const R = rng(seed), L = LEVELS[level], n = L.n, half = n / 2;
    for (let attempt = 0; attempt < 50; attempt++) {
      const cells = new Array(n * n).fill(0);
      const rows = level === 0 ? n : half;
      const cols = TD.shuffle([1, 2, 3, 4, 5, 6]);
      const ncol = level === 0 ? 2 : 3;
      const blobs = level === 0 ? 3 + Math.floor(R() * 2) : 3 + Math.floor(R() * 3);
      for (let b = 0; b < blobs; b++) {
        const col = cols[b % ncol];
        let r = Math.floor(R() * rows), c = Math.floor(R() * half);
        const size = 2 + Math.floor(R() * (level === 0 ? 4 : 5));
        for (let k = 0; k < size; k++) {
          cells[r * n + c] = col;
          const d = Math.floor(R() * 4);
          r = Math.max(0, Math.min(rows - 1, r + [1, -1, 0, 0][d]));
          c = Math.max(0, Math.min(half - 1, c + [0, 0, 1, -1][d]));
        }
      }
      // mirror the drawn region to the rest
      for (let r = 0; r < rows; r++) for (let c = 0; c < half; c++) {
        const v = cells[r * n + c];
        if (v) images(r * n + c, level === 0 ? 'v' : 'vh', n).forEach((j) => { cells[j] = v; });
      }
      if (level === 2) {
        // two pairs that only match left–right, and one that only matches top–bottom
        const filled = []; for (let r = 0; r < half; r++) for (let c = 0; c < half; c++) if (cells[r * n + c]) filled.push(r * n + c);
        const pickF = () => filled.splice(Math.floor(R() * filled.length), 1)[0];
        for (let k = 0; k < 3 && filled.length; k++) {
          const i = pickF();
          const other = cols.find((x) => x !== cells[i] && cols.indexOf(x) < 4);
          const pair = images(i, k < 2 ? 'v' : 'h', n);
          pair.forEach((j) => { cells[j] = other; });
        }
      }
      const count = cells.filter(Boolean).length;
      if (count >= n * n * 0.18 && count <= n * n * 0.5) return { n, cells, tools: L.tools, level };
    }
    return null;
  }

  // ---------- starter designs for Make your own (zellige-style) ----------
  function seedDesign(kind, n) {
    const cells = new Array(n * n).fill(0), m = (n - 1) / 2;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const dr = Math.abs(r - m), dc = Math.abs(c - m), i = r * n + c;
      if (kind === 'star') {
        // an eight-point star (a square and a diamond laid on top of each other) inside a border
        if (Math.max(dr, dc) >= m - 0.01) cells[i] = 3;
        else if (dr + dc <= 1) cells[i] = 2;
        else if (Math.max(dr, dc) <= n / 4 - 0.5 || dr + dc <= n / 2 - 2) cells[i] = 4;
        else if (Math.abs(dr - dc) < 0.1) cells[i] = 1;
      } else if (kind === 'lattice') {
        if ((r + c) % 4 === 1 || (r - c + 4 * n) % 4 === 2) cells[i] = 3;
        if (Math.max(dr, dc) < 1) cells[i] = 2;
      } else if (kind === 'rose') {
        if (Math.max(dr, dc) <= 1) cells[i] = 2;
        else if (Math.abs(dr - dc) < 1 && dr < n / 2 - 1) cells[i] = 1;
        else if (Math.min(dr, dc) < 1 && Math.max(dr, dc) < n / 2 - 1) cells[i] = 5;
      }
    }
    return cells;
  }
  const SEEDS = [['star', '⭐ Eight-point star'], ['lattice', '🔷 Diamond lattice'], ['rose', '🌸 Rosette']];

  const PROMPTS = ['butterfly', 'robot face', 'rocket', 'beetle', 'lantern', 'crown', 'owl', 'flower', 'tree',
    'arched door', 'castle', 'spaceship', 'fish seen from above', 'heart', 'cat face', 'teapot', 'mosque window',
    'kite', 'tortoise from above', 'snowflake', 'mask', 'bee', 'house', 'train front'];
  const aN = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  const NAME_A = ['Blue', 'Sunny', 'Fes', 'Midnight', 'Garden', 'Desert', 'Lantern', 'Spinning', 'Secret', 'Ocean', 'Mint', 'Saffron'];
  const NAME_B = ['Star', 'Fountain', 'Window', 'Flower', 'Door', 'Rose', 'Butterfly', 'Tile', 'Gate', 'Wheel', 'Kite', 'Lamp'];

  // ---------- drawing the grid ----------
  // o: { n, cells, sym, lines: {v,h}, glow: [i], rings: [i], ringCol, lock: (i)=>bool, line: bool (highlight lines), small }
  // One square's shapes (used for the whole grid, and to repaint single squares while a finger drags).
  function cellInner(o, i, v) {
    const n = o.n, S = 40, P = 10, r = Math.floor(i / n), c = i % n, x = P + c * S, y = P + r * S;
    const locked = o.lock && o.lock(i);
    let s = '';
    if (v) {
      s += `<rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7" fill="${PAL[v - 1]}"${locked ? ' opacity=".9"' : ''}/>`;
      s += `<rect x="${x + 6}" y="${y + 5}" width="${S - 12}" height="${(S - 10) / 2.6}" rx="5" fill="#fff" opacity=".28"/>`;
    } else {
      s += `<rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7" fill="${locked ? '#e4d6bb' : '#fffaf0'}"/>`;
      if (locked && !o.small) s += `<path d="M${x + 10} ${y + S - 10} L${x + S - 10} ${y + 10}" stroke="#d3c19e" stroke-width="2"/>`;
    }
    return s;
  }
  function gridSvg(o) {
    const n = o.n, S = 40, P = 10, W = n * S + 2 * P;
    let s = `<svg class="${o.small ? 'ma-thumb' : 'board-svg ma-board'}" viewBox="0 0 ${W} ${W}" role="img" aria-label="${o.label || 'Drawing grid'}">`;
    s += `<rect x="2" y="2" width="${W - 4}" height="${W - 4}" rx="14" fill="#efe3cc" stroke="#d8c7a6" stroke-width="2"/>`;
    for (let i = 0; i < n * n; i++) {
      s += o.small ? cellInner(o, i, o.cells[i]) : `<g data-i="${i}">${cellInner(o, i, o.cells[i])}</g>`;
    }
    const lines = o.lines || {};
    const mid = P + (n / 2) * S;
    const lineEl = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="${o.small ? 6 : 9}" stroke-linecap="round" opacity=".85"/>` +
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.line ? '#e4572e' : '#5b8fa8'}" stroke-width="${o.small ? 3 : 4}" stroke-dasharray="${o.small ? '6 5' : '10 7'}" stroke-linecap="round" class="${o.line ? 'ma-linepulse' : ''}"/>`;
    if (lines.v) s += lineEl(mid, 4, mid, W - 4);
    if (lines.h) s += lineEl(4, mid, W - 4, mid);
    if (lines.d) s += lineEl(P, P, W - P, W - P) + lineEl(W - P, P, P, W - P);
    for (const i of o.glow || []) {
      const r = Math.floor(i / n), c = i % n;
      s += `<rect class="ma-glow" x="${P + c * S + 1}" y="${P + r * S + 1}" width="${S - 2}" height="${S - 2}" rx="8" fill="none" stroke="#f2b632" stroke-width="5"/>`;
    }
    for (const i of o.rings || []) {
      const r = Math.floor(i / n), c = i % n;
      s += `<circle cx="${P + c * S + S / 2}" cy="${P + r * S + S / 2}" r="${S / 2 - 1}" fill="none" stroke="${o.ringCol || '#e4572e'}" stroke-width="4"/>`;
    }
    return s + '</svg>';
  }
  const symLines = (sym) => ({ v: sym === 'v' || sym === 'vh' || sym === 'star', h: sym === 'h' || sym === 'vh' || sym === 'star', d: sym === 'star' });
  const decode = (s) => [...String(s)].map(Number);
  // The mirror setting a saved design really has: star if it also folds on the diagonals, else both lines, one, or none.
  function symOf(cells, n) {
    const L = linesOf(cells, n);
    const diag = cells.every((v, i) => cells[(i % n) * n + Math.floor(i / n)] === v);
    return L.v && L.h && diag ? 'star' : L.v && L.h ? 'vh' : L.v ? 'v' : L.h ? 'h' : 'none';
  }
  // The colour used most in a design (purple if it is blank).
  function mainColour(cells) {
    const k = [0, 0, 0, 0, 0, 0, 0];
    cells.forEach((v) => { k[v]++; });
    let best = 4;
    for (let c = 1; c <= 6; c++) if (k[c] > k[best]) best = c;
    return best;
  }
  // A wall of 4×4 copies of a tile, like a zellige wall. One <pattern> repeats the tile.
  function wallSvg(g, uid) {
    const n = g.n, S = 40, T = n * S, cells = decode(g.cells);
    let tile = `<rect width="${T}" height="${T}" fill="#efe3cc"/>`;
    cells.forEach((v, i) => {
      const x = (i % n) * S, y = Math.floor(i / n) * S;
      tile += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${S - 3}" height="${S - 3}" rx="6" fill="${v ? PAL[v - 1] : '#fffaf0'}"/>`;
      if (v) tile += `<rect x="${x + 5}" y="${y + 4}" width="${S - 10}" height="${(S - 10) / 2.6}" rx="4" fill="#fff" opacity=".25"/>`;
    });
    return `<svg class="ma-wall" viewBox="0 0 ${4 * T} ${4 * T}" role="img" aria-label="${TD.esc(g.name)} as a wall of 16 tiles"><defs><pattern id="${uid}" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${tile}</pattern></defs><rect width="${4 * T}" height="${4 * T}" rx="${T * 0.08}" fill="url(#${uid})"/></svg>`;
  }
  // Name ideas for a design: three made-up pairs.
  function nameIdeas(not) {
    const out = [];
    while (out.length < 3) { const nm = TD.pick(NAME_A) + ' ' + TD.pick(NAME_B); if (!out.includes(nm) && nm !== not) out.push(nm); }
    return out;
  }
  // On-screen keyboard (the same one Story Chain and Creature Lab use), so naming never opens the iPad keyboard.
  function keyboard(initial, max, onChange) {
    const h = TD.h;
    let val = initial || '';
    const out = h('div', { class: 'kb-out' });
    const paint = () => { out.textContent = val || ' '; onChange(val); };
    const key = (label, fn, cls) => h('button', { class: cls || '', onclick: () => { fn(); TD.sound('tap'); paint(); } }, label);
    const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, ri) => h('div', { class: 'kb-row' },
      r.split('').map((ch) => key(ch, () => { if (val.length < max) { const prev = val.slice(-1); val += (!val || prev === ' ' || prev === '-') ? ch : ch.toLowerCase(); } })),
      ri === 2 ? key('⌫', () => { val = val.slice(0, -1); }, 'm') : null));
    rows.push(h('div', { class: 'kb-row' }, key('space', () => { if (val && val.length < max && val.slice(-1) !== ' ') val += ' '; }, 'w'), key('-', () => { if (val && val.length < max) val += '-'; }, ''), key('Clear', () => { val = ''; }, 'm')));
    const el = h('div', { class: 'kb' }, out, rows);
    paint();
    return el;
  }

  // Rules picture: a 6×4 grid with one mirror line, three squares and their twins counted from the line.
  const RULES_PIC = (() => {
    const n = 6, rows = 4, S = 40, P = 10, W = n * S + 2 * P, H = rows * S + 2 * P + 30;
    const cells = { '0,1': 4, '0,4': 4, '1,2': 1, '1,3': 1, '2,0': 3, '2,5': 3, '3,2': 2 };
    let s = `<svg class="rd-mirrorart" viewBox="0 0 ${W} ${H}" width="300" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="A grid with a mirror line down the middle. Each coloured square has a twin the same distance from the line. One yellow square is still missing its twin.">`;
    s += `<rect x="2" y="2" width="${W - 4}" height="${rows * S + 2 * P - 4}" rx="12" fill="#efe3cc" stroke="#d8c7a6" stroke-width="2"/>`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) {
      const v = cells[r + ',' + c], x = P + c * S, y = P + r * S;
      s += `<rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="7" fill="${v ? PAL[v - 1] : '#fffaf0'}"/>`;
      if (v) s += `<rect x="${x + 6}" y="${y + 5}" width="${S - 12}" height="11" rx="4" fill="#fff" opacity=".28"/>`;
    }
    s += `<rect x="${P + 3 * S + 2}" y="${P + 3 * S + 2}" width="${S - 4}" height="${S - 4}" rx="7" fill="none" stroke="#f2b632" stroke-width="4" stroke-dasharray="6 4"/>`;
    s += `<text x="${P + 3.5 * S}" y="${P + 3.5 * S + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#b9860f">?</text>`;
    const mid = P + 3 * S;
    s += `<line x1="${mid}" y1="4" x2="${mid}" y2="${rows * S + 2 * P - 4}" stroke="#5b8fa8" stroke-width="4" stroke-dasharray="10 7"/>`;
    ['3', '2', '1', '1', '2', '3'].forEach((t, c) => { s += `<text x="${P + c * S + S / 2}" y="${rows * S + 2 * P + 20}" text-anchor="middle" font-size="15" font-weight="800" fill="#5c6670">${t}</text>`; });
    s += `<text x="${mid}" y="${rows * S + 2 * P + 20}" text-anchor="middle" font-size="12" fill="#5b8fa8">|</text>`;
    return s + '</svg>';
  })();

  TD.register({
    id: 'mirrorart',
    title: 'Mirror Art',
    icon: '🪞',
    kind: 'board',
    players: '2–3',
    time: '10–30 min',
    blurb: 'Draw pictures that match across a mirror line. Finish each other’s halves, solve tile puzzles, make your own.',
    // Saved designs, for a shelf of everything made on the train. Reads the gallery straight from storage.
    made: () => (TD.store.get(GKEY, []) || []).map((g) => ({
      key: String(g.id), title: g.name, by: g.by, date: g.t || (g.id > 1.5e12 && g.id < 4e12 ? g.id : undefined),
      svg: gridSvg({ n: g.n, cells: decode(g.cells), small: true, label: TD.esc(g.name) }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '),
    })),
    skills: ['observation', 'creativity', 'logic'],
    coach: [
      'Count the squares from the mirror line. Where is the twin?',
      'Is the twin in the same row, or the same column?',
      'Which squares are on the line’s edge? Start there.',
      'Look at the target. How many mirror lines does it have?',
      'Can one tap colour four squares here? Which tool does that?',
      'If you mirror it, will a square of the wrong colour appear? Can you paint over it later?',
      'Where would a square be hardest to mirror? Far from the line, or close?',
    ],
    debrief: [
      'Which picture looked best with a mirror line? Why?',
      'What trick helped you find the twin squares?',
      'How many taps did the mirror tools save you in the puzzles?',
      'Where have you seen mirror patterns today? On a tile, a door, a face?',
      'Which mistake was the easiest to make? Why do you think so?',
    ],
    rules: `
    <h3>Goal</h3>
    <p class="goal">Make pictures that match on both sides of a mirror line.</p>
    <h3>Setting up</h3>
    <p>Lay the iPad flat between you. For your first go, tap <b>Try a quick one</b>. Then pick a way to play.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap a colour. Then tap a square to colour it.</li>
      <li>Find its <b>twin</b>: same row, same count of squares from the line.</li>
      <li>Tap the twin. In Mirror pen the iPad does it for you.</li>
      <li>Tap <b>Check</b>, or say whose turn is next.</li>
    </ol>
    <p>The <b>mirror line</b> is the dashed blue line. A picture with a mirror line is <b>symmetrical</b>: fold it on the line and the two halves match.</p>
    <h3>How to win</h3>
    <p class="win">Finish my half: fewest differences. Take turns: most points. Puzzles: fewest extra taps.</p>
    <h3>Picture</h3>
    ${RULES_PIC}
    <p class="small">Each square has a twin the same count from the line. The yellow square is 1 from the line. Its twin goes in the box with the <b>?</b>.</p>
    <hr>
    <h3>Five ways to play</h3>
    <ul>
      <li><b>🖊️ Mirror pen.</b> A warm-up. Draw on one side. The iPad mirrors it as you go. Try one line, then both.</li>
      <li><b>🙈 Finish my half.</b> One player draws half a picture while the others look away. The next player says what it is, then draws the mirror half by hand. The iPad counts the differences and asks you to find them first.</li>
      <li><b>🔁 Take turns.</b> Add one square. The next player must tap its twin. A wrong tap gives the player who added it a point. Then they add a square of their own.</li>
      <li><b>🧩 Pattern puzzles.</b> Copy the target picture in as few taps as you can. A mirror tool colours 2 or 4 squares with one tap.</li>
      <li><b>🎨 Make your own.</b> Design a tile pattern and save it to the gallery. Tap it in the gallery to see it big, or as a wall of tiles. Turn it into a puzzle for the others.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Count from the line, not from the edge. Say the numbers out loud.</li>
      <li>When you draw freely, drag your finger to colour a row of squares.</li>
      <li>In puzzles, look for the mirror lines in the target first.</li>
      <li>Painting over a square is allowed. Sometimes one big tap and one fix is quicker.</li>
    </ul>
    <h3>Head start</h3>
    <p>Check these by eye. In Finish my half, each grown-up difference counts as 2. In Take turns, a child’s first mistake gives no point.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Take turns with a twist: you may only add a square that touches another one.</li>
      <li>Draw a Mirror Art tile on paper. Can someone fold the paper to check it?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>In Morocco, <b>zellige</b> walls are made of small tiles. Craftspeople cut each piece by hand from glazed clay squares. They fit the pieces into star patterns with many mirror lines. Fes is famous for it. Look for zellige on fountains and walls, and count the mirror lines.</p>`,

    mount(root) {
      const { h } = TD;
      injectCss();
      let S = null;          // the game in progress (saved)
      let alive = true;
      let viewId = 0;        // bumped by home(), so a pending quick-one step can't paint over it
      // First visit: offer the quick one. Any tap in the game drops the offer card (without marking it seen).
      let offered = false;
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((x) => x.remove());
      root.addEventListener('click', dropOffer, true);
      const timers = [];
      const later = (fn, ms) => { const t = setTimeout(() => { if (alive) fn(); }, ms); timers.push(t); };
      const opts = Object.assign({ n: 10, sym: 'v', rounds: 6, level: 0, prounds: 2 }, TD.store.get(OKEY, {}));
      const saveOpts = () => TD.store.set(OKEY, opts);
      const save = () => { if (S) TD.store.set(KEY, S); };
      const enc = (cells) => cells.join('');
      const dec = (s) => [...s].map(Number);
      let gallery = TD.store.get(GKEY, []);
      const saveGallery = () => TD.store.set(GKEY, gallery);
      const top = () => window.scrollTo(0, 0);

      // ---------- motion ----------
      // Every tap repaints the board from S. A tap handler sets FXN = { before, src, origin, miss } just before the
      // repaint; the new board then shows the change in place: the tapped square lands and its mirror twins glide
      // out of it to their own places. State is saved first, so a skip or a reload is always right.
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
      // A pause that settle() ends early. (TD.fx.wait resolves at once while GSAP is loaded: its delayedCall has no duration.)
      const pause = (ms) => play((tl) => tl.to({}, { duration: ms / 1000 }));
      // A tap anywhere in the game finishes what is still moving, then counts.
      root.addEventListener('click', settle, true);
      let FXN = null;
      function showPaint(svg, job, after) {
        const g = (i) => svg.querySelector('g[data-i="' + i + '"]');
        const before = job.before || after;
        const changed = job.before ? after.map((v, i) => (v !== before[i] ? i : -1)).filter((i) => i >= 0) : job.src != null ? [job.src] : [];
        const src = job.src != null && changed.includes(job.src) ? job.src : null;
        const origin = job.origin != null ? job.origin : src;
        const from = origin != null && g(origin) ? TD.fx.where(g(origin)) : null;
        const steps = [];
        if (src != null) steps.push(TD.fx.land(g(src), { sound: job.sound === undefined ? (after[src] ? 'place' : 'tap') : job.sound }));
        changed.forEach((i, k) => {
          if (i === src || !g(i)) return;
          if (from && after[i]) steps.push(TD.fx.move(g(i), null, { from, duration: 0.36, sound: src == null && k === 0 ? 'slide' : null }));
          else steps.push(TD.fx.land(g(i)));
        });
        if (job.miss != null && g(job.miss)) steps.push(TD.fx.shake(g(job.miss), { sound: 'nope' }));
        return Promise.all(steps).then(() => { if (job.burst && svg.isConnected) { TD.sound('chime'); return TD.fx.burst(svg, job.burst, { n: 12, spread: 60 }); } });
      }
      // The end of a scored game: the board stays in view with a few dots in the winner's colour, then the card.
      let ending = false;
      function finale(color, fn) {
        const s0 = S, svg = root.querySelector('.ma-board');
        if (!svg || ending) { if (!ending) fn(); return; }
        ending = true; root.classList.add('ma-ending');
        TD.fx.burst(svg, color, { n: 14, spread: 70 });
        pause(900).then(() => { ending = false; root.classList.remove('ma-ending'); if (alive && S === s0) fn(); });
      }

      // ---------- shared widgets ----------
      // A board element that reports taps on squares.
      // stroke (optional): drag a finger to paint. { col(), can(i), images(i), commit(cells) }. A tap stays a tap
      // (with its landing motion). The first square of a drag decides: paint, or clear if it already has the colour.
      function board(o, onTap, stroke) {
        const wrap = h('div', { class: 'board-wrap td-board', html: gridSvg(o) });
        const svg = wrap.firstChild;
        const job = FXN; FXN = null;
        if (job) queueMicrotask(() => { if (svg.isConnected) showPaint(svg, job, o.cells); });
        const cellAt = (e) => {
          const r = svg.getBoundingClientRect();
          const W = o.n * 40 + 20;
          const x = ((e.clientX - r.left) / r.width) * W - 10, y = ((e.clientY - r.top) / r.height) * W - 10;
          const c = Math.floor(x / 40), rr = Math.floor(y / 40);
          return c < 0 || rr < 0 || c >= o.n || rr >= o.n ? -1 : rr * o.n + c;
        };
        let lastStroke = 0;
        svg.addEventListener('click', (e) => {
          if (Date.now() - lastStroke < 600) return; // the click that ends a drag
          const i = cellAt(e);
          if (i >= 0) onTap(i);
        });
        if (stroke) {
          svg.classList.add('ma-drawable');
          let st = null;
          const paintCell = (i) => {
            if (!stroke.can(i)) return;
            stroke.images(i).forEach((j) => {
              if (st.work[j] === st.val) return;
              st.work[j] = st.val;
              const g = svg.querySelector('g[data-i="' + j + '"]');
              if (g) g.innerHTML = cellInner(o, j, st.val);
            });
          };
          svg.addEventListener('pointerdown', (e) => {
            if (e.button > 0 || ending) return;
            const i = cellAt(e);
            st = i >= 0 ? { id: e.pointerId, start: i, last: i, moved: false } : null;
          });
          svg.addEventListener('pointermove', (e) => {
            if (!st || e.pointerId !== st.id) return;
            const i = cellAt(e);
            if (i < 0 || i === st.last) return;
            if (!st.moved) {
              st.moved = true;
              settle();
              try { svg.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
              st.work = o.cells.slice();
              const col = stroke.col();
              st.val = col !== 0 && st.work[st.start] === col ? 0 : col;
              paintCell(st.start);
            }
            st.last = i;
            paintCell(i);
          });
          const end = (e) => {
            if (!st || e.pointerId !== st.id) return;
            const s0 = st; st = null;
            if (!s0.moved) return;
            lastStroke = Date.now();
            if (s0.work.some((v, i) => v !== o.cells[i])) { TD.sound(s0.val ? 'place' : 'tap'); stroke.commit(s0.work); }
          };
          svg.addEventListener('pointerup', end);
          svg.addEventListener('pointercancel', end);
        }
        return wrap;
      }
      function palette(sel, onPick, withEraser) {
        const row = h('div', { class: 'ma-pal', role: 'group', 'aria-label': 'Colours' });
        PAL.forEach((col, k) => row.appendChild(h('button', {
          class: 'ma-sw' + (sel === k + 1 ? ' on' : ''), style: '--sw:' + col, 'aria-label': PAL_NAMES[k], 'aria-pressed': sel === k + 1 ? 'true' : 'false',
          onclick: () => { onPick(k + 1); },
        })));
        if (withEraser !== false) row.appendChild(h('button', {
          class: 'ma-sw ma-eraser' + (sel === 0 ? ' on' : ''), 'aria-label': 'Eraser', 'aria-pressed': sel === 0 ? 'true' : 'false', onclick: () => onPick(0),
        }, '⌫'));
        return row;
      }
      function symSeg(cur, allowed, onPick) {
        return h('div', { class: 'seg ma-symseg' }, allowed.map((s) => h('button', {
          class: 'seg-btn' + (cur === s ? ' on' : ''), onclick: () => onPick(s), 'aria-label': SYM_LABEL[s],
        }, SYM_ICON[s] + ' ' + SYM_LABEL[s])));
      }
      const seg = (items, cur, onPick) => h('div', { class: 'seg' }, items.map(([v, label]) => h('button', {
        class: 'seg-btn' + (cur === v ? ' on' : ''), onclick: () => onPick(v),
      }, label)));
      const banner = (p, text) => { const b = TD.turnBanner(); b.set(p, text); return b; };
      const status = (text) => h('div', { class: 'ma-status', 'aria-live': 'polite' }, text);
      // A button that needs a second tap (Clear, New game).
      function confirmBtn(label, again, fn, cls) {
        let armed = false, t = 0;
        const b = h('button', { class: 'btn ' + (cls || 'ghost'), onclick: () => {
          if (armed) { clearTimeout(t); fn(); return; }
          armed = true; b.textContent = again; b.classList.add('ma-armed');
          t = setTimeout(() => { armed = false; b.textContent = label; b.classList.remove('ma-armed'); }, 3000); timers.push(t);
        } }, label);
        return b;
      }
      // Paint with toggle: tapping a square that already has the chosen colour clears it (and its twins).
      function paintAt(cells, i, sym, n, col) {
        const imgs = images(i, sym, n);
        const v = cells[i] === col && col !== 0 ? 0 : col;
        imgs.forEach((j) => { cells[j] = v; });
        return imgs;
      }
      const choose3 = (arr, not) => TD.shuffle(arr.filter((x) => !(not || []).includes(x))).slice(0, 3);
      const winnersOf = (scores, low) => {
        const best = low ? Math.min(...scores) : Math.max(...scores);
        return scores.map((s, i) => (s === best ? i : -1)).filter((i) => i >= 0);
      };

      // ---------- home ----------
      function home(note) {
        alive = true; viewId++;
        TD.clear(root); top();
        const saved = TD.store.get(KEY, null);
        const hero = h('div', { class: 'card center ma-hero' },
          h('div', { class: 'ma-hero-pic', html: gridSvg({ n: 12, cells: seedDesign('star', 12), lines: { v: 1, h: 1 }, small: true, label: 'A star tile with two mirror lines' }) }),
          h('h2', null, 'Mirror Art'),
          h('p', { class: 'ma-goal' }, 'Make pictures that match on both sides of a mirror line.'),
          h('button', { class: 'btn primary big', 'data-quick': '', onclick: quick }, '▶ Try a quick one'),
          h('p', { class: 'muted small' }, 'One minute. The iPad shows you how mirrors work.'));
        if (note) hero.appendChild(h('p', { class: 'ma-note' }, note));
        root.appendChild(hero);
        // After the card is on the page, so the offer finds the Try button (data-quick) and glows it instead.
        if (!offered && !(saved && saved.v === 1 && saved.mode)) { offered = true; TD.offerGuide('mirrorart', () => quick()); }
        if (saved && saved.v === 1 && saved.mode) {
          const what = { pen: 'Mirror pen', half: 'Finish my half', turns: 'Take turns', puzzle: 'Pattern puzzles', make: 'Make your own' }[saved.mode];
          root.appendChild(h('div', { class: 'card ma-resume' },
            h('h3', null, 'Carry on: ' + what),
            saved.players ? h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ')) : null,
            h('div', { class: 'row mt' },
              h('button', { class: 'btn sun big', onclick: () => { S = saved; resume(); } }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); home(); } }, 'Throw it away'))));
        }
        const step = (n, icon, title, sub, fn) => h('button', { class: 'ma-step', onclick: fn },
          h('span', { class: 'ma-step-n' }, String(n)), h('span', { class: 'ma-step-i' }, icon),
          h('span', { class: 'ma-step-t' }, h('b', null, title), h('small', null, sub)));
        root.appendChild(h('div', { class: 'card', 'data-menu': '' },
          h('h3', null, 'Ways to play, easiest first'),
          h('div', { class: 'ma-steps' },
            step(1, '🖊️', 'Mirror pen', 'Warm-up. The iPad mirrors what you draw.', () => setupPen()),
            step(2, '🙈', 'Finish my half', 'Draw half a picture. Someone else draws the mirror half.', () => setupGame('half')),
            step(3, '🔁', 'Take turns', 'Add a square. The next player taps its twin.', () => setupGame('turns')),
            step(4, '🧩', 'Pattern puzzles', 'Copy a tile in as few taps as you can.', () => setupGame('puzzle')),
            step(5, '🎨', 'Make your own', 'Design a tile pattern. Make it a puzzle for the others.', () => setupMake())),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn ghost', onclick: galleryView }, '🖼️ Gallery (' + gallery.length + ')'))));
      }

      function resume() {
        if (S.mode === 'pen' || S.mode === 'make') drawView();
        else if (S.mode === 'half') halfStep();
        else if (S.mode === 'turns') turnsView();
        else if (S.mode === 'puzzle') puzzleView();
        else home();
      }

      // ---------- Try a quick one: a guided first round ----------
      function quick() {
        TD.store.set('guide:mirrorart', true); dropOffer();
        TD.clear(root); top();
        const me = ++viewId;
        const after = (fn, ms) => later(() => { if (viewId === me) fn(); }, ms);
        const n = 8;
        const cells = new Array(n * n).fill(0);
        let step = 0, taps = 0, made = 0, msg = '', busy = false;
        const STEPS = [
          { sym: 'v', glow: [2 * n + 1], say: 'Tap the glowing square.' },
          { sym: 'v', glow: [], say: 'Now you be the mirror. The green square has no twin yet. Tap where its twin goes.' },
          { sym: 'vh', glow: [1 * n + 2], say: 'Now there are two mirror lines. Tap the glowing square.' },
          { sym: 'vh', glow: [], say: 'Your turn. Tap any 3 squares and watch the mirrors.' },
          { sym: 'vh', glow: [], say: '' },
        ];
        const paint = () => {
          TD.clear(root);
          const st = STEPS[step], done = step === 4;
          const lines = symLines(st.sym);
          const b = board({ n, cells, lines, glow: st.glow, line: step === 1 && /Count/.test(msg), label: 'Practice grid' }, tap);
          const box = h('div', { class: 'ma-guide' },
            h('div', { class: 'ma-guide-top' }, h('span', { class: 'ma-guide-n' }, (step + 1) + ' of ' + STEPS.length),
              h('button', { class: 'btn ghost ma-skip', onclick: () => home() }, done ? 'Close' : 'Skip')),
            h('div', { class: 'ma-say' }, done
              ? 'You tapped ' + made + ' times and made ' + cells.filter(Boolean).length + ' 🟦 squares. The mirrors did the rest. Your go.'
              : msg || st.say));
          if (done) box.appendChild(h('div', { class: 'row ma-btns' },
            h('button', { class: 'btn primary big', onclick: () => setupPen() }, '▶ Play Mirror pen'),
            h('button', { class: 'btn ghost', onclick: () => home() }, 'All the ways to play')));
          root.appendChild(h('div', { class: 'td-lay ma-lay' }, h('div', { class: 'td-side' }, box), b));
        };
        function tap(i) {
          const st = STEPS[step];
          if (busy || step === 4) return;
          if (step === 0 || step === 2) {
            if (!st.glow.includes(i)) { msg = 'Tap the square with the yellow glow.'; FXN = { miss: i }; paint(); return; }
            FXN = { before: cells.slice(), src: i };
            images(i, st.sym, n).forEach((j) => { cells[j] = step === 0 ? 4 : 2; });
            made++;
            msg = step === 0 ? 'Its twin appeared on the other side. Both are 3 squares from the line.' : 'One tap made 4 squares. Mirrors save work.';
            paint();
            busy = true;
            after(() => {
              busy = false; step++; msg = '';
              if (step === 1) { FXN = { before: cells.slice(), src: 5 * n + 2 }; cells[5 * n + 2] = 3; }
              paint();
            }, 2200);
            return;
          }
          if (step === 1) {
            const want = 5 * n + 5;
            if (i === want) {
              FXN = { before: cells.slice(), src: want, sound: 'chime' };
              cells[want] = 3; made++;
              msg = 'Right. Same row, and 2 squares from the line on both sides.';
              paint();
              busy = true;
              after(() => { busy = false; step = 2; msg = ''; paint(); }, 2400);
            } else if (i !== 5 * n + 2) {
              FXN = { miss: i };
              msg = 'Count from the line: the green square is 2 squares away. Find the square 2 away on the other side, in the same row.';
              paint();
            }
            return;
          }
          if (step === 3) {
            if (cells[i]) { msg = 'That square is coloured. Tap a plain one.'; FXN = { miss: i }; paint(); return; }
            FXN = { before: cells.slice(), src: i };
            images(i, 'vh', n).forEach((j) => { cells[j] = [1, 5, 4][taps % 3]; });
            taps++; made++;
            msg = taps < 3 ? (3 - taps) + ' more.' : 'Done. Every square has three twins.';
            paint();
            if (taps >= 3) { busy = true; after(() => { busy = false; step = 4; TD.sound('chime'); paint(); }, 1600); }
          }
        }
        paint();
      }

      // ---------- Mirror pen and Make your own (free drawing) ----------
      function setupPen() {
        TD.clear(root); top();
        const card = h('div', { class: 'card setup' });
        const draw = () => {
          TD.clear(card);
          card.appendChild(h('h2', null, '🖊️ Mirror pen'));
          card.appendChild(h('p', null, 'Draw on one side. The iPad draws the mirror side as you go. Take turns adding squares.'));
          card.appendChild(h('h3', null, 'Grid'));
          card.appendChild(seg([[8, '8×8'], [10, '10×10'], [12, '12×12']], opts.n, (v) => { opts.n = v; saveOpts(); draw(); }));
          card.appendChild(h('button', { class: 'btn primary big', onclick: () => {
            S = { v: 1, mode: 'pen', n: opts.n, sym: 'v', col: 4, cells: enc(new Array(opts.n * opts.n).fill(0)), hist: [], prompts: choose3(PROMPTS), prompt: '' };
            save(); drawView();
          } }, 'Start drawing'));
          card.appendChild(h('button', { class: 'btn ghost', onclick: () => home() }, '‹ Back'));
        };
        draw();
        root.appendChild(card);
      }
      function setupMake() {
        TD.clear(root); top();
        const card = h('div', { class: 'card setup' });
        let n = 12, startWith = 'blank';
        const draw = () => {
          TD.clear(card);
          card.appendChild(h('h2', null, '🎨 Make your own tile'));
          card.appendChild(zelligeFact());
          card.appendChild(h('h3', null, 'Start from'));
          card.appendChild(h('div', { class: 'ma-seeds' },
            [['blank', '⬜ A blank grid']].concat(SEEDS).map(([k, label]) => h('button', {
              class: 'ma-seed' + (startWith === k ? ' on' : ''), onclick: () => { startWith = k; draw(); },
            }, k === 'blank' ? null : h('span', { html: gridSvg({ n: 12, cells: seedDesign(k, 12), small: true }) }), h('b', null, label)))));
          card.appendChild(h('h3', null, 'Grid'));
          card.appendChild(seg([[8, '8×8'], [10, '10×10'], [12, '12×12']], n, (v) => { n = v; draw(); }));
          card.appendChild(h('button', { class: 'btn primary big', onclick: () => {
            const cells = startWith === 'blank' ? new Array(n * n).fill(0) : seedDesign(startWith, n);
            S = { v: 1, mode: 'make', n, sym: 'star', col: 4, cells: enc(cells), hist: [], editing: null };
            save(); drawView();
          } }, 'Start designing'));
          card.appendChild(h('button', { class: 'btn ghost', onclick: () => home() }, '‹ Back'));
        };
        draw();
        root.appendChild(card);
      }
      function zelligeFact() {
        return h('div', { class: 'ma-fact' },
          h('b', null, '🇲🇦 Zellige'),
          h('p', null, 'Zellige walls in Morocco are made of small hand-cut tiles of glazed clay. The pieces fit into stars and diamonds. Many patterns have 4 or 8 mirror lines.'),
          h('p', { class: 'small' }, 'Next time you see a tiled wall or fountain, count its mirror lines. Is there a star in the middle?'));
      }

      function drawView(msg) {
        TD.clear(root);
        const n = S.n, cells = dec(S.cells);
        const make = S.mode === 'make';
        // An opened design with no mirror line keeps "No mirror", so the next tap does not copy it 8 ways.
        const allowed = make ? (S.sym === 'none' ? ['none', 'v', 'h', 'vh', 'star'] : ['v', 'h', 'vh', 'star']) : ['v', 'h', 'vh'];
        const side = h('div', { class: 'td-side' });
        if (make) {
          // Whose tile it is, in her colour. Tap to pass the credit to the next person.
          const mk = makerOf();
          side.appendChild(h('button', { class: 'turn ma-maker', style: '--pc:' + mk.color, 'aria-label': mk.name + '’s tile. Tap to change who is making it.',
            onclick: () => { const ns = TD.names(); S.maker = ns[(ns.indexOf(mk.name) + 1) % ns.length]; save(); TD.sound('tap'); drawView(msg); } },
          '🎨 ' + mk.name + '’s tile', h('span', { class: 'ma-maker-sw', 'aria-hidden': 'true' }, '⇄')));
          side.appendChild(status(msg || 'Tap a colour, then tap squares. Tap a square again to clear it. Save it when you like it.'));
        } else {
          side.appendChild(banner(null, '🖊️ Mirror pen'));
          if (!S.prompt) {
            side.appendChild(status(msg || 'Pick something to draw, or just draw. Take turns adding squares.'));
            side.appendChild(h('div', { class: 'ma-prompts' }, h('span', { class: 'small muted' }, 'Draw a…'),
              S.prompts.map((p) => h('button', { class: 'btn ghost ma-pr', onclick: () => { S.prompt = p; save(); drawView(); } }, p)),
              h('button', { class: 'btn ghost ma-pr', onclick: () => { S.prompts = choose3(PROMPTS, S.prompts); save(); drawView(); }, 'aria-label': 'Three more ideas' }, '🔄')));
          } else {
            side.appendChild(status(msg || 'Draw ' + aN(S.prompt) + '. Tap a colour, then tap squares on either side.'));
          }
        }
        const b = board({ n, cells, lines: symLines(S.sym), label: 'Drawing grid' }, (i) => {
          S.hist.push(S.cells); if (S.hist.length > 60) S.hist.shift();
          FXN = { before: cells.slice(), src: i };
          paintAt(cells, i, S.sym, n, S.col);
          S.cells = enc(cells); save(); drawView();
        }, { col: () => S.col, can: () => true, images: (i) => images(i, S.sym, n),
          commit: (work) => { S.hist.push(S.cells); if (S.hist.length > 60) S.hist.shift(); S.cells = enc(work); save(); drawView(); } });
        const tools = h('div', { class: 'td-bot ma-tools' },
          palette(S.col, (c) => { S.col = c; save(); drawView(); }),
          symSeg(S.sym, allowed, (s) => { S.sym = s; save(); drawView(); }),
          h('div', { class: 'row ma-btns' },
            h('button', { class: 'btn ghost', disabled: !S.hist.length, onclick: () => { S.cells = S.hist.pop(); save(); drawView(); } }, '↶ Take back'),
            confirmBtn('Clear', 'Tap again to clear', () => { S.hist.push(S.cells); S.cells = enc(new Array(n * n).fill(0)); save(); drawView(); }),
            h('button', { class: 'btn ghost', disabled: !cells.some(Boolean), onclick: () => saveDesign(cells, n, (g) => { S.savedAs = S.cells; S.from = { id: g.id, name: g.name }; save(); drawView('Saved to the gallery as “' + g.name + '”.'); }) }, '💾 Save'),
            (make && cells.some(Boolean) && S.savedAs !== S.cells ? (fn) => confirmBtn('We’re done', 'Not saved. Tap again', fn, 'primary')
              : (fn) => h('button', { class: 'btn primary', onclick: fn }, 'We’re done'))(() => {
              TD.store.del(KEY);
              const lines = linesOf(cells, n);
              const count = (lines.v ? 1 : 0) + (lines.h ? 1 : 0);
              TD.gameOver({ title: make ? 'A new tile' : 'Mirror pen done', sub: cells.some(Boolean)
                ? (count === 0 ? 'Your picture has no mirror line yet.' : count === 1 ? 'Your picture has one mirror line.' : 'Your picture has two mirror lines.') : 'Try it again with a picture idea.', color: '#2f6fb3' });
              home(make ? 'Saved designs are in the gallery. Try one as a puzzle.' : 'Next step: Finish my half.');
            })));
        root.appendChild(h('div', { class: 'td-lay ma-lay' }, side, b, tools));
      }

      // Whose tile is being made: S.maker (a name), else the first name.
      function makerOf() {
        const ns = TD.names();
        const k = Math.max(0, ns.indexOf(S && S.maker));
        return { name: ns[k] || 'Me', color: TD.COLORS[k % TD.COLORS.length] };
      }
      // Save a design: who made it, then a name (three ideas or spelled on the keyboard), then Save.
      function saveDesign(cells, n, after) {
        const names = TD.names();
        const making = S && S.mode === 'make';
        let by = making ? makerOf().name : names[0];
        const own = making && S.from && S.from.name;
        const ideas = own ? [own].concat(nameIdeas(own).slice(0, 2)) : nameIdeas();
        let pick = ideas[0], typed = '';
        document.querySelectorAll('.ma-save, .ma-big').forEach((x) => x.remove());
        const ov = h('div', { class: 'celebrate ma-save', style: '--pc:#2f6fb3', role: 'dialog', 'aria-label': 'Save to the gallery' });
        const whoRow = h('div', { class: 'ma-chips' }), nameRow = h('div', { class: 'ma-chips' });
        const saveBtn = h('button', { class: 'btn big ma-save-go' }, '💾 Save');
        const kbw = h('div', { class: 'ma-kbw hidden' }, keyboard('', 24, (v) => {
          typed = v.trim();
          if (typed) pick = typed; else if (!ideas.includes(pick)) pick = ideas[0];
          if (nameRow.childNodes.length) drawRows();
        }));
        function drawRows() {
          TD.clear(whoRow); TD.clear(nameRow);
          names.forEach((nm, k) => whoRow.appendChild(h('button', { class: 'ma-chip who' + (nm === by ? ' on' : ''), style: '--cc:' + TD.COLORS[k % TD.COLORS.length], 'aria-pressed': nm === by ? 'true' : 'false',
            onclick: () => { by = nm; if (making) { S.maker = nm; save(); } TD.sound('tap'); drawRows(); } }, nm)));
          ideas.forEach((nm) => nameRow.appendChild(h('button', { class: 'ma-chip' + (pick === nm ? ' on' : ''), 'aria-pressed': pick === nm ? 'true' : 'false',
            onclick: () => { pick = nm; TD.sound('tap'); drawRows(); } }, nm)));
          nameRow.appendChild(h('button', { class: 'ma-chip' + (typed && pick === typed ? ' on' : ''), onclick: () => {
            kbw.classList.remove('hidden'); ov.classList.add('typing'); if (typed) pick = typed; drawRows();
          } }, '✏️ ' + (typed || 'Spell our own name')));
          saveBtn.textContent = '💾 Save “' + pick + '”';
        }
        saveBtn.onclick = () => {
          if (!pick) return;
          const g = { id: Date.now(), t: Date.now(), name: pick, by, n, cells: enc(cells) };
          gallery.unshift(g);
          if (gallery.length > 40) gallery.length = 40;
          saveGallery(); ov.remove(); TD.sound('chime'); after(g);
        };
        drawRows();
        ov.appendChild(h('div', { class: 'celebrate-in' },
          h('h2', null, 'Save to the gallery'),
          h('div', { class: 'ma-save-pic', html: gridSvg({ n, cells, small: true }) }),
          h('p', { class: 'ma-lab' }, 'Made by'), whoRow,
          h('p', { class: 'ma-lab' }, 'Its name'), nameRow, kbw,
          h('div', { class: 'row center' }, saveBtn, h('button', { class: 'btn ghost', onclick: () => ov.remove() }, 'Cancel'))));
        document.body.appendChild(ov);
      }

      // Open a saved design to change it: with its own mirror setting and its main colour.
      function openDesign(g) {
        const cells = dec(g.cells);
        S = { v: 1, mode: 'make', n: g.n, sym: symOf(cells, g.n), col: mainColour(cells), cells: g.cells, hist: [], maker: g.by, from: { id: g.id, name: g.name } };
        save(); drawView('Opened “' + g.name + '”. Mirror: ' + SYM_LABEL[S.sym] + '.');
      }
      // The big view: one tile large, or 16 tiles as a wall.
      let wallN = 0;
      function bigView(g) {
        document.querySelectorAll('.ma-save, .ma-big').forEach((x) => x.remove());
        const cells = dec(g.cells);
        const ov = h('div', { class: 'celebrate ma-big', style: '--pc:#2f6fb3', role: 'dialog', 'aria-label': g.name });
        const pic = h('div', { class: 'ma-big-pic' });
        let wall = false;
        const wallBtn = h('button', { class: 'btn' });
        const paint = () => {
          pic.innerHTML = wall ? wallSvg(g, 'ma-wall-' + (++wallN)) : gridSvg({ n: g.n, cells, small: true, label: TD.esc(g.name) });
          wallBtn.textContent = wall ? '🖼️ See one tile' : '🧱 See it as a wall';
        };
        wallBtn.onclick = () => { wall = !wall; TD.sound('tap'); paint(); };
        paint();
        const when = g.t || (g.id > 1.5e12 && g.id < 4e12 ? g.id : 0);
        ov.appendChild(h('div', { class: 'celebrate-in ma-big-in' },
          h('h2', null, g.name),
          h('p', { class: 'ma-big-by' }, 'by ' + g.by + (when ? ' · ' + new Date(when).toLocaleDateString() : '')),
          pic,
          h('div', { class: 'row center' }, wallBtn,
            h('button', { class: 'btn', onclick: () => { ov.remove(); openDesign(g); } }, '✏️ Open'),
            h('button', { class: 'btn', onclick: () => ov.remove() }, 'Close'))));
        document.body.appendChild(ov);
      }

      function galleryView() {
        TD.clear(root); top();
        root.appendChild(h('div', { class: 'row between mb', 'data-menu': '' }, h('h2', null, '🖼️ Gallery'), h('button', { class: 'btn ghost', onclick: () => home() }, '‹ Back')));
        if (!gallery.length) {
          root.appendChild(h('div', { class: 'card center' }, h('p', null, 'No designs yet. Make one in Mirror pen or Make your own, then tap Save.')));
          return;
        }
        root.appendChild(h('p', { class: 'muted small ma-gal-tip' }, 'Tap a picture to see it big, or as a wall of tiles.'));
        const grid = h('div', { class: 'ma-gal' });
        gallery.forEach((g, k) => {
          const cells = dec(g.cells);
          const lines = linesOf(cells, g.n);
          grid.appendChild(h('div', { class: 'card ma-gal-item' },
            h('button', { class: 'ma-gal-pic', 'aria-label': 'Show ' + g.name + ' big', onclick: () => bigView(g), html: gridSvg({ n: g.n, cells, small: true }) }),
            h('b', null, g.name), h('span', { class: 'small muted' }, 'by ' + g.by),
            h('div', { class: 'row center' },
              h('button', { class: 'btn ghost', onclick: () => openDesign(g) }, 'Open'),
              h('button', { class: 'btn ghost', disabled: !(lines.v || lines.h), title: 'Needs at least one mirror line',
                onclick: () => setupGame('puzzle', g) }, '🧩 Puzzle'),
              confirmBtn('🗑', 'Delete?', () => { gallery.splice(k, 1); saveGallery(); galleryView(); }))));
        });
        root.appendChild(grid);
        root.appendChild(h('p', { class: 'muted small mt center' }, 'A design with a mirror line can be a puzzle: the others copy it in as few taps as they can.'));
      }

      // ---------- setup for the people games ----------
      function setupGame(mode, custom) {
        TD.clear(root); top();
        const extra = h('div', { class: 'ma-opts' });
        const drawOpts = () => {
          TD.clear(extra);
          if (mode === 'half' || mode === 'turns') {
            extra.appendChild(h('h3', null, 'Mirror line'));
            extra.appendChild(seg([['v', '◫ Left–right'], ['h', '⊟ Top–bottom'], ['vh', '⊞ Both (harder)']], opts.sym, (v) => { opts.sym = v; saveOpts(); drawOpts(); }));
            extra.appendChild(h('h3', { class: 'mt' }, 'Grid'));
            extra.appendChild(seg([[8, '8×8'], [10, '10×10'], [12, '12×12']], opts.n, (v) => { opts.n = v; saveOpts(); drawOpts(); }));
          }
          if (mode === 'turns') {
            extra.appendChild(h('h3', { class: 'mt' }, 'Squares each'));
            extra.appendChild(seg([[4, '4'], [6, '6'], [8, '8']], opts.rounds, (v) => { opts.rounds = v; saveOpts(); drawOpts(); }));
          }
          if (mode === 'puzzle' && !custom) {
            extra.appendChild(h('h3', null, 'Level'));
            extra.appendChild(seg(LEVELS.map((L, k) => [k, L.name]), opts.level, (v) => { opts.level = v; saveOpts(); drawOpts(); }));
            extra.appendChild(h('p', { class: 'muted small' }, LEVELS[opts.level].blurb));
            extra.appendChild(h('h3', { class: 'mt' }, 'Puzzles each'));
            extra.appendChild(seg([[1, '1'], [2, '2'], [3, '3']], opts.prounds, (v) => { opts.prounds = v; saveOpts(); drawOpts(); }));
          }
          if (custom) extra.appendChild(h('div', { class: 'ma-custom' }, h('span', { html: gridSvg({ n: custom.n, cells: dec(custom.cells), small: true }) }),
            h('p', null, h('b', null, custom.name), ' by ' + custom.by + '. Everyone copies it in as few taps as they can.')));
          extra.appendChild(h('button', { class: 'btn ghost mt', onclick: () => home() }, '‹ Back'));
        };
        drawOpts();
        const title = { half: '🙈 Finish my half', turns: '🔁 Take turns', puzzle: custom ? '🧩 ' + custom.name : '🧩 Pattern puzzles' }[mode];
        TD.playerSetup(root, { id: 'mirrorart', min: custom ? 1 : 2, max: 3, title, extra }, (ps) => {
          if (mode === 'half') startHalf(ps);
          else if (mode === 'turns') startTurns(ps);
          else startPuzzles(ps, custom);
        });
      }

      // ---------- Finish my half ----------
      // Regions: the artist draws in one half (or a quarter with both lines); the finisher draws the rest by hand.
      const artistRegion = (i, n, sym) => {
        const r = Math.floor(i / n), c = i % n;
        return sym === 'v' ? c < n / 2 : sym === 'h' ? r < n / 2 : r < n / 2 && c < n / 2;
      };
      const sourceOf = (i, n) => { // the artist square this square should copy
        const r = Math.floor(i / n), c = i % n;
        return (r < n / 2 ? r : n - 1 - r) * n + (c < n / 2 ? c : n - 1 - c);
      };
      const diffsOf = (cells, n, sym) => {
        const out = [];
        for (let i = 0; i < n * n; i++) {
          if (artistRegion(i, n, sym)) continue;
          let src = sourceOf(i, n);
          if (sym === 'v') src = Math.floor(i / n) * n + (i % n < n / 2 ? i % n : n - 1 - (i % n));
          if (sym === 'h') { const r = Math.floor(i / n); src = (r < n / 2 ? r : n - 1 - r) * n + (i % n); }
          if (cells[i] !== cells[src]) out.push(i);
        }
        return out;
      };
      function startHalf(players) {
        S = { v: 1, mode: 'half', players, n: opts.n, sym: opts.sym, round: 0, scores: players.map(() => 0),
          rounds: players.length, phase: 'draw', col: 4, cells: enc(new Array(opts.n * opts.n).fill(0)), hist: [],
          prompts: choose3(PROMPTS), prompt: '', first: null, shown: false, covered: true };
        save(); halfStep();
      }
      const artistOf = () => S.round % S.players.length;
      const finisherOf = () => (S.round + 1) % S.players.length;
      async function halfStep() {
        const P = S.players;
        if (S.covered) {
          TD.clear(root);
          root.appendChild(h('div', { class: 'card center' }, h('p', null, S.phase === 'draw' ? P[artistOf()].name + ' is drawing.' : P[finisherOf()].name + ' is finishing the picture.')));
          if (S.phase === 'draw') await TD.passTo(P[artistOf()], 'Draw half a picture. Everyone else, look away.');
          else await TD.passTo(P[finisherOf()], P[artistOf()].name + ' drew half a picture. Your job: draw the mirror half.');
          if (!alive) return;
          S.covered = false; save();
        }
        halfView();
      }
      function halfView(msg) {
        TD.clear(root);
        const n = S.n, cells = dec(S.cells), P = S.players, sym = S.sym;
        const artist = P[artistOf()], fin = P[finisherOf()];
        const isDraw = S.phase === 'draw';
        const me = isDraw ? artist : fin;
        const mine = (i) => (isDraw ? artistRegion(i, n, sym) : !artistRegion(i, n, sym));
        const count = cells.filter((v, i) => v && artistRegion(i, n, sym)).length;
        const diffs = S.phase === 'checked' ? diffsOf(cells, n, sym) : [];
        const side = h('div', { class: 'td-side' }, TD.scorebar(P), banner(me));
        side.querySelector('.scorebar').update(S.scores, finisherOf());
        side.appendChild(h('p', { class: 'small muted ma-scorenote' }, 'Scores count differences. Fewest wins.'));
        const regionWord = sym === 'vh' ? 'top-left quarter' : sym === 'v' ? 'left half' : 'top half';
        if (isDraw) {
          if (!S.prompt) {
            side.appendChild(status(msg || artist.name + ': pick what to draw. Draw half of it in the ' + regionWord + '.'));
            side.appendChild(h('div', { class: 'ma-prompts' }, h('span', { class: 'small muted' }, 'Half of a…'),
              S.prompts.map((p) => h('button', { class: 'btn ghost ma-pr', onclick: () => { S.prompt = p; save(); halfView(); } }, p)),
              h('button', { class: 'btn ghost ma-pr', 'aria-label': 'Three more ideas', onclick: () => { S.prompts = choose3(PROMPTS, S.prompts); save(); halfView(); } }, '🔄')));
          } else {
            side.appendChild(status(msg || artist.name + ': draw half of ' + aN(S.prompt) + ' in the ' + regionWord + '. Use at least 6 squares.'));
          }
        } else if (S.phase === 'finish') {
          side.appendChild(status(msg || fin.name + ': first say what you think it is. Then draw the mirror half by hand and tap Check.'));
        } else {
          const k = diffs.length;
          side.appendChild(status(msg || (S.first === 0 ? 'A perfect mirror. 0 differences.'
            : k === 0 ? 'Fixed. It matches now. The score counts the first check: ' + S.first + '.'
            : S.shown ? 'The circles show the ' + k + ' squares that do not match.'
            : k + (k === 1 ? ' square does not match' : ' squares do not match') + ' yet. Can you find ' + (k === 1 ? 'it' : 'them') + '? Count from the line.')));
          if (S.prompt) side.appendChild(h('p', { class: 'small muted' }, artist.name + ' drew ' + aN(S.prompt) + '.'));
        }
        const b = board({ n, cells, lines: symLines(sym), lock: (i) => !mine(i), rings: S.shown ? diffs : [], label: 'Drawing grid' }, (i) => {
          if (S.phase === 'checked' && !S.first) return;
          if (!mine(i)) { FXN = { miss: i }; halfView(isDraw ? 'Draw in the ' + regionWord + '. The other side is for ' + fin.name + '.' : 'That side is ' + artist.name + '’s. Draw on the plain squares.'); return; }
          S.hist.push(S.cells); if (S.hist.length > 60) S.hist.shift();
          FXN = { before: cells.slice(), src: i };
          paintAt(cells, i, 'none', n, S.col);
          S.cells = enc(cells); S.shown = false; save(); halfView();
        }, S.phase === 'checked' && !S.first ? null : { col: () => S.col, can: mine, images: (i) => [i],
          commit: (work) => { S.hist.push(S.cells); if (S.hist.length > 60) S.hist.shift(); S.cells = enc(work); S.shown = false; save(); halfView(); } });
        const btns = h('div', { class: 'row ma-btns' });
        if (S.phase !== 'checked' || S.first) btns.appendChild(h('button', { class: 'btn ghost', disabled: !S.hist.length, onclick: () => { S.cells = S.hist.pop(); save(); halfView(); } }, '↶ Take back'));
        if (isDraw) {
          btns.appendChild(h('button', { class: 'btn primary', disabled: count < 6, onclick: () => {
            S.phase = 'finish'; S.hist = []; S.covered = true; save(); halfStep();
          } }, count < 6 ? 'Done (🟦 ' + count + ' of 6)' : 'Done: pass to ' + fin.name));
        } else if (S.phase === 'finish') {
          btns.appendChild(h('button', { class: 'btn primary', onclick: () => {
            const k = diffsOf(cells, n, sym).length;
            S.first = k; S.scores[finisherOf()] += k; S.phase = 'checked'; S.shown = false; save();
            TD.sound(k === 0 ? 'chime' : 'tap'); halfView();
            const sb = root.querySelectorAll('.scorebar > *')[finisherOf()];
            if (k === 0) { const b = root.querySelector('.ma-board'); if (b) TD.fx.burst(b, fin.color, { n: 12, spread: 60 }); } else if (sb) TD.fx.count(sb.querySelector('b'), S.scores[finisherOf()] - k, S.scores[finisherOf()]);
          } }, '✓ Check'));
        } else {
          if (diffs.length && !S.shown) btns.appendChild(h('button', { class: 'btn ghost', onclick: () => { S.shown = true; save(); halfView(); } }, '👀 Show me'));
          btns.appendChild(h('button', { class: 'btn ghost', onclick: () => saveDesign(cells, n, () => halfView('Saved to the gallery.')) }, '💾 Save'));
          const last = S.round + 1 >= S.rounds;
          btns.appendChild(h('button', { class: 'btn primary', onclick: () => {
            if (last) return halfOver();
            S.round++; S.phase = 'draw'; S.cells = enc(new Array(n * n).fill(0)); S.hist = []; S.prompt = ''; S.prompts = choose3(PROMPTS);
            S.first = null; S.shown = false; S.covered = true; save(); halfStep();
          } }, last ? 'Finish' : 'Next picture'));
        }
        const tools = h('div', { class: 'td-bot ma-tools' }, S.phase === 'checked' && !S.first ? null : palette(S.col, (c) => { S.col = c; save(); halfView(); }), btns);
        root.appendChild(h('div', { class: 'td-lay ma-lay' }, side, b, tools));
      }
      function halfOver() {
        const P = S.players, sc = S.scores.slice();
        TD.store.del(KEY);
        const w = winnersOf(sc, true);
        const title = w.length > 1 ? 'A tie: ' + w.map((i) => P[i].name).join(' and ') : P[w[0]].name + ' made the best mirror';
        const why = 'Fewest wrong squares wins. ' + P.map((p, i) => p.name + ' ' + sc[i] + ' ✗').join(', ') + '.';
        finale(P[w[0]].color, () => {
          TD.gameOver({ title, sub: why, color: P[w[0]].color, winner: w.length > 1 ? w.map((i) => P[i]) : P[w[0]], players: P });
          overScreen(title, P, () => startHalf(P.slice(1).concat(P[0])), sc, ' ✗');
        });
      }
      function overScreen(title, P, again, scores, unit) {
        TD.clear(root);
        root.appendChild(h('div', { class: 'card game-over' },
          h('h2', null, title),
          scores ? h('div', { class: 'row center' }, P.map((p, i) => h('span', { class: 'chip', style: 'border:3px solid ' + p.color + ';color:' + p.color + ';font-weight:800' }, p.name + ' ' + scores[i] + unit))) : null,
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: again }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => home() }, 'Other ways to play')),
          h('p', { class: 'muted small mt' }, 'Play again lets the next player start.')));
      }

      // ---------- Take turns ----------
      function startTurns(players) {
        S = { v: 1, mode: 'turns', players, n: opts.n, sym: opts.sym, perPlayer: opts.rounds, col: pcol(players[0]),
          cells: enc(new Array(opts.n * opts.n).fill(0)), t: 0, placed: 0, phase: 'place', pending: null, preview: -1,
          scores: players.map(() => 0), undo: null, msg: '' };
        save(); turnsView();
      }
      // Each player's squares start in their own colour (they may pick another).
      const pcol = (p) => ({ '#e4572e': 1, '#2a9d8f': 3, '#7b5ea7': 5 })[p && p.color] || 1;
      const canPlace = (cells, i) => images(i, S.sym, S.n).every((j) => !cells[j]);
      function turnsView() {
        TD.clear(root);
        const n = S.n, cells = dec(S.cells), P = S.players, me = P[S.t];
        if (S.phase === 'place' && !cells.some((v, i) => canPlace(cells, i))) { turnsOver('The grid is full.'); return; }
        const total = S.perPlayer * P.length;
        const side = h('div', { class: 'td-side' }, TD.scorebar(P));
        side.firstChild.update(S.scores, S.t);
        const twins = images(0, S.sym, n).length - 1;
        let text = S.msg; S.msg = '';
        let glow = [], rings = [];
        if (S.phase === 'mirror') {
          const pd = S.pending;
          glow = [pd.idx];
          side.appendChild(banner(me, me.name + ': mirror ' + P[pd.by].name + '’s square'));
          if (!text) text = 'Tap the ' + (twins === 1 ? 'twin' : twins + ' twins') + ' of the glowing square.' + (pd.got.length ? ' ' + (pd.need.length - pd.got.length) + ' to go.' : '');
        } else if (S.phase === 'result') {
          rings = S.pending.need;
          side.appendChild(banner(me, me.name + ': mirror ' + P[S.pending.by].name + '’s square'));
        } else {
          side.appendChild(banner(me, me.name + ': add a square'));
          if (S.preview >= 0) glow = [S.preview];
          if (!text) text = S.preview >= 0 ? 'Tap Add it (or the square again), or tap another square. The next player will mirror it.'
            : 'Pick a colour and tap an empty square. Choose one that is hard to mirror.';
        }
        side.appendChild(status(text));
        side.appendChild(h('p', { class: 'small muted' }, '🟦 ' + S.placed + ' of ' + total + ' squares added. A wrong twin gives a point to the player who added the square.'));
        const b = board({ n, cells: S.phase === 'place' && S.preview >= 0 ? cells.map((v, i) => (i === S.preview ? S.col : v)) : cells,
          lines: symLines(S.sym), glow, rings, ringCol: '#2a9d8f', label: 'Take turns grid' }, tap);
        const btns = h('div', { class: 'row ma-btns' });
        if (S.phase === 'place') {
          btns.appendChild(h('button', { class: 'btn primary', disabled: S.preview < 0, onclick: addIt }, '＋ Add it'));
        }
        if (S.phase === 'result') btns.appendChild(h('button', { class: 'btn primary', onclick: afterMirror }, 'OK'));
        if (S.undo && S.phase === 'mirror' && !S.pending.got.length) btns.appendChild(h('button', { class: 'btn ghost', onclick: () => {
          const u = S.undo; S = u; S.undo = null; save(); turnsView();
        } }, '↶ Take back (' + P[S.pending.by].name + ')'));
        btns.appendChild(confirmBtn('We’re done', 'Tap again to finish', turnsOver));
        const tools = h('div', { class: 'td-bot ma-tools' }, S.phase === 'place' ? palette(S.col, (c) => { S.col = c; save(); turnsView(); }, false) : null, btns);
        root.appendChild(h('div', { class: 'td-lay ma-lay' }, side, b, tools));

        function tap(i) {
          if (S.phase === 'place') {
            if (!canPlace(cells, i)) { FXN = { miss: i }; S.msg = 'Pick an empty square whose twin' + (twins > 1 ? 's are' : ' is') + ' empty too.'; turnsView(); return; }
            if (S.preview === i) { addIt(); return; }
            S.preview = i; FXN = { src: i, sound: 'tap' };
            save(); turnsView();
          } else if (S.phase === 'mirror') {
            const pd = S.pending;
            if (i === pd.idx || pd.got.includes(i)) return;
            if (pd.need.includes(i)) {
              pd.got.push(i); cells[i] = pd.col; S.cells = enc(cells); S.undo = null;
              const all = pd.got.length === pd.need.length;
              FXN = { src: i, sound: all ? 'chime' : 'place' };
              if (all) { S.msg = 'Right. Now add a square of your own.'; S.phase = 'place'; S.pending = null; S.preview = -1; }
              save(); turnsView();
              if (all && S.placed >= total) turnsOver();
            } else {
              S.undo = null;
              S.scores[pd.by]++;
              FXN = { before: cells.slice(), origin: pd.idx, miss: i };
              pd.need.forEach((j) => { cells[j] = pd.col; }); S.cells = enc(cells);
              S.phase = 'result';
              S.msg = 'Not there. The circle' + (twins > 1 ? 's show' : ' shows') + ' where it goes. ' + P[pd.by].name + ' gets a point.';
              save(); turnsView();
              const sc = root.querySelectorAll('.scorebar .pscore b')[pd.by];
              if (sc) TD.fx.count(sc, S.scores[pd.by] - 1, S.scores[pd.by]);
            }
          }
        }
        function addIt() {
          if (S.preview < 0) return;
          const snap = JSON.parse(JSON.stringify(S));
          cells[S.preview] = S.col;
          S.pending = { by: S.t, idx: S.preview, col: S.col, need: images(S.preview, S.sym, n).filter((j) => j !== S.preview), got: [] };
          S.cells = enc(cells); S.placed++; S.preview = -1;
          S.t = (S.t + 1) % P.length; S.phase = 'mirror'; S.undo = snap; snap.undo = null; S.col = pcol(P[S.t]);
          FXN = { src: snap.preview, sound: 'place' };
          save(); turnsView();
        }
      }
      function afterMirror() {
        const total = S.perPlayer * S.players.length;
        S.phase = 'place'; S.pending = null; S.preview = -1;
        if (S.placed >= total) return turnsOver();
        save(); turnsView();
      }
      function turnsOver(why) {
        if (S.over) return;
        S.over = true;
        const P = S.players, sc = S.scores.slice(), n = S.n, cells = dec(S.cells);
        TD.store.del(KEY);
        const w = winnersOf(sc, false);
        const title = w.length > 1 ? 'A tie: ' + w.map((i) => P[i].name).join(' and ') : P[w[0]].name + ' wins';
        finale(P[w[0]].color, () => {
        TD.gameOver({ title, sub: (typeof why === 'string' ? why + ' ' : '') + 'Most points wins: you score when someone misses your twin. ' + P.map((p, i) => p.name + ' ' + sc[i] + ' ⭐').join(', ') + '.', color: P[w[0]].color,
          winner: w.length > 1 ? w.map((i) => P[i]) : P[w[0]], players: P });
        TD.clear(root);
        root.appendChild(h('div', { class: 'card game-over' },
          h('h2', null, title),
          h('div', { class: 'row center' }, P.map((p, i) => h('span', { class: 'chip', style: 'border:3px solid ' + p.color + ';color:' + p.color + ';font-weight:800' }, p.name + ' ' + sc[i] + ' ⭐'))),
          h('div', { class: 'ma-final', html: gridSvg({ n, cells, lines: symLines(S.sym), small: true }) }),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => startTurns(P.slice(1).concat(P[0])) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => saveDesign(cells, n, () => {}) }, '💾 Save the picture'),
            h('button', { class: 'btn ghost', onclick: () => home() }, 'Other ways to play')),
          h('p', { class: 'muted small mt' }, 'Play again lets the next player start.')));
        });
      }

      // ---------- Pattern puzzles ----------
      function startPuzzles(players, custom) {
        const seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
        S = { v: 1, mode: 'puzzle', players, level: opts.level, custom: custom ? { name: custom.name, by: custom.by, n: custom.n, cells: custom.cells } : null,
          per: custom ? 1 : opts.prounds, k: 0, seed, extra: players.map(() => 0), hintStep: 0 };
        newPuzzle(); save(); puzzleView();
      }
      function newPuzzle() {
        let pz;
        if (S.custom) {
          const cells = dec(S.custom.cells);
          pz = { n: S.custom.n, cells, tools: ['none', 'v', 'h', 'vh'] };
        } else pz = makePuzzle(S.level, S.seed + S.k * 7919) || makePuzzle(S.level, S.seed + S.k * 7919 + 1);
        S.target = enc(pz.cells); S.n = pz.n; S.tools = pz.tools; S.par = fewestTaps(pz.cells, pz.n, pz.tools);
        S.plain = pz.cells.filter(Boolean).length;
        S.cells = enc(new Array(pz.n * pz.n).fill(0)); S.hist = []; S.taps = 0; S.tool = pz.tools[pz.tools.length - 1];
        S.col = pz.cells.find(Boolean) || 1; S.solved = false; S.reveal = false; S.hintStep = 0;
      }
      function puzzleView(msg) {
        TD.clear(root);
        const P = S.players, total = S.per * P.length, who = S.k % P.length, me = P[who];
        const n = S.n, cells = dec(S.cells), target = dec(S.target);
        const side = h('div', { class: 'td-side' });
        if (P.length > 1) { const sb = TD.scorebar(P); sb.update(S.extra, who); side.appendChild(sb); }
        side.appendChild(banner(me, me.name + ': copy the target' + (total > 1 ? ' (' + (S.k + 1) + ' of ' + total + ')' : '')));
        const tl = linesOf(target, n);
        const tgt = h('div', { class: 'ma-target' },
          h('div', { html: gridSvg({ n, cells: target, small: true, lines: S.hintStep >= 2 ? tl : null, label: 'Target picture' }) }),
          h('div', { class: 'ma-target-t' }, h('b', null, 'Target'), h('span', { class: 'ma-taps' }, '👆 ' + S.taps + (S.taps === 1 ? ' tap' : ' taps'))));
        side.appendChild(tgt);
        let text = msg;
        if (!text) {
          if (S.solved) text = S.reveal
            ? 'Done in ' + S.taps + ' taps. The fewest possible is ' + S.par + '. Without mirror tools it takes ' + S.plain + '.'
            : 'Done in ' + S.taps + ' taps. Guess first: what is the fewest taps it could take? Say a number, then tap Show.';
          else if (S.hintStep === 1) text = 'Hint: how many mirror lines does the target have? Pick the tool that matches. Tap Hint again to see them.';
          else if (S.hintStep >= 2) text = 'The target has ' + (tl.v && tl.h ? 'two mirror lines' : tl.v || tl.h ? 'one mirror line' : 'no full mirror line, but parts of it mirror') + '. Look for squares that break the pattern.';
          else text = 'Pick a tool and a colour. Each tap counts. Painting over a square is allowed.';
        }
        side.appendChild(status(text));
        if (P.length > 1) side.appendChild(h('p', { class: 'small muted ma-hide-phone' }, 'Scores are extra taps over the fewest. Lowest wins.'));
        const b = board({ n, cells, lines: symLines(S.tool === 'none' ? 'x' : S.tool), label: 'Your copy' }, (i) => {
          if (S.solved) return;
          S.hist.push(S.cells);
          FXN = { before: cells.slice(), src: i };
          paintAt(cells, i, S.tool, n, S.col);
          S.cells = enc(cells); S.taps++;
          if (S.cells === S.target) { S.solved = true; FXN.burst = me.color; }
          save(); puzzleView();
        });
        const btns = h('div', { class: 'row ma-btns' });
        if (!S.solved) {
          btns.appendChild(h('button', { class: 'btn ghost', disabled: !S.hist.length, onclick: () => { S.cells = S.hist.pop(); S.taps--; save(); puzzleView(); } }, '↶ Take back'));
          btns.appendChild(confirmBtn('Start over', 'Tap again', () => { S.cells = enc(new Array(n * n).fill(0)); S.hist = []; S.taps = 0; save(); puzzleView(); }));
          btns.appendChild(h('button', { class: 'btn ghost', onclick: () => { S.hintStep = Math.min(2, S.hintStep + 1); save(); puzzleView(); } }, '💡 Hint'));
        } else if (!S.reveal) {
          btns.appendChild(h('button', { class: 'btn primary', onclick: () => {
            S.reveal = true; S.extra[who] += Math.max(0, S.taps - S.par); save();
            TD.sound(S.taps <= S.par ? 'chime' : 'tap'); puzzleView();
            TD.fx.pop(root.querySelector('.ma-status'), { scale: 1.04 });
          } }, 'Show the fewest'));
        } else {
          const last = S.k + 1 >= total;
          btns.appendChild(h('button', { class: 'btn primary', onclick: () => {
            if (last) return puzzlesOver();
            S.k++; newPuzzle(); save(); puzzleView();
          } }, last ? 'Finish' : 'Next puzzle: ' + P[(S.k + 1) % P.length].name));
        }
        const tools = h('div', { class: 'td-bot ma-tools' },
          S.solved ? null : palette(S.col, (c) => { S.col = c; save(); puzzleView(); }),
          S.solved ? null : symSeg(S.tool, S.tools, (t) => { S.tool = t; save(); puzzleView(); }),
          btns);
        root.appendChild(h('div', { class: 'td-lay ma-lay' }, side, b, tools));
      }
      function puzzlesOver() {
        const P = S.players, ex = S.extra.slice(), custom = S.custom;
        TD.store.del(KEY);
        if (P.length === 1) {
          TD.gameOver({ title: 'Puzzle done', sub: ex[0] === 0 ? 'You found the fewest taps.' : ex[0] + ' taps more than the fewest. Can you see where?', color: P[0].color });
          overScreen('Puzzles done', P, () => startPuzzles(P.slice(1).concat(P[0]), custom), null, ' extra 👆');
          return;
        }
        const w = winnersOf(ex, true);
        const title = w.length > 1 ? 'A tie: ' + w.map((i) => P[i].name).join(' and ') : P[w[0]].name + ' wins';
        finale(P[w[0]].color, () => {
          TD.gameOver({ title, sub: 'Fewest extra taps wins. ' + P.map((p, i) => p.name + ' 👆 ' + ex[i]).join(', ') + '.', color: P[w[0]].color,
            winner: w.length > 1 ? w.map((i) => P[i]) : P[w[0]], players: P });
          overScreen(title, P, () => startPuzzles(P.slice(1).concat(P[0]), custom), ex, ' extra 👆');
        });
      }

      // A shelf of everything made on the train can open one design here.
      const showKey = TD.store.get('mirrorart:showMade', null);
      const shown = showKey != null && gallery.find((g) => String(g.id) === String(showKey));
      if (showKey != null) TD.store.del('mirrorart:showMade');
      if (shown) { offered = true; galleryView(); bigView(shown); } else home();
      return () => {
        alive = false; settle(); timers.forEach(clearTimeout); document.querySelectorAll('.ma-save, .ma-big').forEach((x) => x.remove());
        dropOffer(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
    },
  });

  function injectCss() {
    if (document.getElementById('css-mirrorart')) return;
    document.head.appendChild(TD.h('style', { id: 'css-mirrorart' }, `
.game-mirrorart .ma-hero { max-width: 620px; margin: 0 auto 14px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.game-mirrorart .ma-hero h2 { margin: 0; }
.game-mirrorart .ma-hero-pic .ma-thumb { width: 120px; }
.game-mirrorart .ma-goal { font-size: 1.2rem; font-weight: 700; }
.game-mirrorart .ma-note { background: #e3f3ee; border-radius: 12px; padding: 8px 14px; font-weight: 700; }
.game-mirrorart .ma-resume { max-width: 620px; margin: 0 auto 14px; }
.game-mirrorart .card { max-width: 620px; margin-left: auto; margin-right: auto; }
.game-mirrorart .ma-steps { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.game-mirrorart .ma-step { display: flex; align-items: center; gap: 12px; text-align: left; min-height: 64px; padding: 8px 14px; border: 2px solid var(--line); border-radius: 14px; background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); }
.game-mirrorart .ma-step:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--line); }
.game-mirrorart .ma-step-n { width: 28px; height: 28px; border-radius: 50%; background: var(--rail); color: #fff; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex: none; font-size: .9rem; }
.game-mirrorart .ma-step-i { font-size: 1.6rem; flex: none; }
.game-mirrorart .ma-step-t { display: flex; flex-direction: column; line-height: 1.25; }
.game-mirrorart .ma-step-t small { color: var(--muted); font-size: .9rem; font-weight: 600; }
.game-mirrorart .ma-lay { max-width: none; }
.game-mirrorart .ma-status { min-height: 4.6em; font-weight: 700; font-size: 1.05rem; line-height: 1.35; margin: 0 0 6px; }
.game-mirrorart .turn { margin-bottom: 8px; }
.game-mirrorart .scorebar { margin-bottom: 8px; }
.game-mirrorart .ma-say { font-size: 1.2rem; font-weight: 800; min-height: 4.4em; line-height: 1.35; background: #fff8e3; border-radius: 14px; padding: 10px 14px; margin-bottom: 8px; }
.game-mirrorart .ma-guide { background: #fff3cf; border: 2px solid #e0b94a; border-radius: 14px; padding: 10px 14px 12px; margin-bottom: 8px; }
.game-mirrorart .ma-guide-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px; }
.game-mirrorart .ma-guide-n { background: #e0b94a; color: #3b2a00; border-radius: 8px; padding: 2px 8px; font-size: .85rem; font-weight: 800; }
.game-mirrorart .ma-guide .ma-say { background: none; padding: 4px 0; margin: 0; }
.game-mirrorart .ma-guide .ma-btns { margin-top: 8px; }
.game-mirrorart .ma-skip { min-height: 44px; padding: 6px 16px; }
.game-mirrorart .ma-board { touch-action: manipulation; }
.game-mirrorart .ma-tools { display: flex; flex-direction: column; gap: 8px; align-items: center; margin-top: 8px; }
.game-mirrorart .ma-btns { justify-content: center; }
.game-mirrorart .ma-btns .btn { min-height: 46px; padding: 8px 14px; }
.game-mirrorart .ma-armed { border-color: var(--coral) !important; color: var(--coral) !important; }
.game-mirrorart .ma-pal { display: flex; gap: 6px; flex-wrap: nowrap; justify-content: center; }
.game-mirrorart .ma-sw { width: 46px; height: 46px; border-radius: 12px; border: 3px solid #fff; background: var(--sw); box-shadow: 0 0 0 2px var(--line), 0 3px 0 rgba(0,0,0,.15); font-weight: 800; color: var(--ink); flex: none; }
.game-mirrorart .ma-sw.on { box-shadow: 0 0 0 3px var(--ink), 0 3px 0 rgba(0,0,0,.2); transform: translateY(-2px); }
.game-mirrorart .ma-eraser { background: #fffaf0; font-size: 1.1rem; }
.game-mirrorart .ma-symseg { justify-content: center; }
.game-mirrorart .ma-symseg .seg-btn { padding: 8px 10px; font-size: .92rem; }
.game-mirrorart .ma-prompts { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 6px; }
.game-mirrorart .ma-pr { min-height: 44px; padding: 6px 12px; font-size: .95rem; }
.game-mirrorart .ma-target { display: flex; align-items: center; gap: 12px; background: #fff; border: 2px solid var(--line); border-radius: 14px; padding: 8px; margin-bottom: 8px; }
.game-mirrorart .ma-target .ma-thumb { width: 140px; display: block; }
.game-mirrorart .ma-target-t { display: flex; flex-direction: column; gap: 4px; }
.game-mirrorart .ma-taps { font-size: 1.4rem; font-weight: 800; color: var(--rail); }
.game-mirrorart .ma-thumb { width: 100%; max-width: 160px; height: auto; display: block; margin: 0 auto; }
.game-mirrorart .ma-fact { background: #e9f1f8; border-left: 6px solid #2f6fb3; border-radius: 12px; padding: 10px 14px; }
.game-mirrorart .ma-seeds { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.game-mirrorart .ma-seed { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px; border: 2px solid var(--line); border-radius: 14px; background: #fff; min-height: 64px; justify-content: center; color: var(--ink); }
.game-mirrorart .ma-seed .ma-thumb { width: 70px; }
.game-mirrorart .ma-seed.on { border-color: var(--rail); background: #e6f0f3; }
.game-mirrorart .ma-gal { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
@media (max-width: 600px) { .game-mirrorart .ma-gal { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; } }
.game-mirrorart .ma-gal-item { display: flex; flex-direction: column; align-items: center; gap: 4px; margin: 0 !important; text-align: center; }
.game-mirrorart .ma-gal-item .btn { min-height: 44px; padding: 6px 10px; }
.game-mirrorart .ma-gal-item .row { gap: 6px; }
.game-mirrorart .ma-custom { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
.game-mirrorart .ma-custom .ma-thumb { width: 90px; }
.game-mirrorart .ma-final .ma-thumb { max-width: 220px; margin: 10px auto; }
.game-mirrorart .ma-scorenote { margin: -2px 0 6px; }
.ma-save .ma-save-pic .ma-thumb { width: 140px; height: auto; display: block; }
.ma-save .row { justify-content: center; }
.ma-save, .ma-big { padding: 14px; }
.ma-save .celebrate-in, .ma-big .celebrate-in { max-width: 660px; width: 100%; gap: 10px; }
.ma-save h2, .ma-big h2 { margin: 0; font-size: 1.7rem; }
.ma-save .ma-lab, .ma-big .ma-big-by { margin: 0; font-weight: 800; }
.ma-save .ma-chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.ma-save .ma-chip { min-height: 48px; padding: 6px 16px; border-radius: 999px; border: 3px solid #fff; background: rgba(255,255,255,.14); color: #fff; font: inherit; font-weight: 800; font-size: 1.05rem; }
.ma-save .ma-chip.on { background: #fff; color: #1d4f80; box-shadow: 0 0 0 3px var(--pc), 0 0 0 6px #fff; }
.ma-save .ma-chip.who.on { background: var(--cc); color: #fff; }
.ma-save .hidden { display: none; }
.ma-save .ma-kbw { width: 100%; }
.ma-save .kb { max-width: 620px; margin: 0 auto; }
.ma-save .kb-out { min-height: 50px; border: 3px solid #fff; border-radius: 14px; background: #fffdf8; color: var(--ink); font-size: 1.35rem; font-weight: 800; padding: 6px 14px; margin-bottom: 6px; text-align: center; }
.ma-save .kb-row { display: flex; gap: 5px; justify-content: center; margin-top: 5px; }
.ma-save .kb-row button { flex: 1 1 0; max-width: 54px; min-height: 48px; border-radius: 10px; border: 2px solid #fff; background: #fff; color: var(--ink); font: inherit; font-weight: 800; font-size: 1.1rem; box-shadow: 0 2px 0 rgba(0,0,0,.25); padding: 0; }
.ma-save .kb-row button.w { max-width: 200px; flex-grow: 4; font-size: .95rem; }
.ma-save .kb-row button.m { max-width: 90px; flex-grow: 1.6; font-size: .95rem; }
.ma-big .ma-big-pic svg { width: min(88vw, calc(100vh - 250px), 660px); max-width: none; height: auto; display: block; margin: 0 auto; border-radius: 16px; box-shadow: 0 6px 20px rgba(0,0,0,.3); }
@media (max-width: 520px), (max-height: 760px) {
  .ma-save h2, .ma-big h2 { font-size: 1.35rem; }
  .ma-save .celebrate-in { gap: 8px; }
  .ma-save.typing .ma-save-pic { display: none; }
  .ma-save .ma-chip { min-height: 44px; padding: 4px 12px; font-size: .98rem; }
  .ma-save .kb-row { gap: 3px; }
  .ma-save .kb-row button { min-height: 44px; font-size: 1rem; }
}
.game-mirrorart .ma-maker { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; border: 0; font: inherit; font-weight: 800; font-size: 1.2rem; color: #fff; cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.2); }
.game-mirrorart .ma-maker-sw { background: rgba(255,255,255,.25); border-radius: 8px; padding: 0 8px; font-size: 1rem; }
.game-mirrorart .ma-drawable { touch-action: none; }
.game-mirrorart .ma-gal-tip { margin: -4px 0 8px; }
.game-mirrorart .ma-gal-pic { padding: 0; border: 0; background: none; width: 100%; display: block; border-radius: 12px; }
.game-mirrorart .ma-gal-pic .ma-thumb { max-width: 100%; width: 100%; }
.ma-ending .ma-lay { pointer-events: none; }
.game-mirrorart .ma-glow { animation: ma-pulse 1.1s ease-in-out infinite; }
.game-mirrorart .ma-linepulse { animation: ma-pulse 0.9s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .game-mirrorart .ma-glow, .game-mirrorart .ma-linepulse { animation: none; } }
@keyframes ma-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
@media (orientation: landscape) and (min-width: 900px) {
  .game-mirrorart .ma-lay .ma-tools { align-items: stretch; margin-top: 4px; }
  .game-mirrorart .ma-lay .ma-pal { flex-wrap: wrap; justify-content: flex-start; }
  .game-mirrorart .ma-lay .ma-symseg, .game-mirrorart .ma-lay .ma-btns { justify-content: flex-start; }
}
@media (max-width: 520px) {
  .game-mirrorart .ma-sw { width: 42px; height: 42px; border-radius: 10px; }
  .game-mirrorart .ma-pal { gap: 4px; }
  .game-mirrorart .ma-symseg .seg-btn { padding: 6px 7px; font-size: .82rem; }
  .game-mirrorart .ma-status { font-size: .98rem; min-height: 4.2em; }
  .game-mirrorart .ma-say { font-size: 1.05rem; }
  .game-mirrorart .ma-target .ma-thumb { width: 84px; }
  .game-mirrorart .ma-btns .btn { padding: 6px 10px; font-size: .92rem; }
  .game-mirrorart .ma-hide-phone { display: none; }
  .game-mirrorart .ma-target { padding: 4px 8px; }
}
`));
  }
})();
