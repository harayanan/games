// games/describedraw.js — Describe and Draw: the iPad makes a simple picture from shapes on a grid. The describer sees it
// in private and describes it in words only; the others draw it on paper. Reveal, compare, and tick an agreed checklist
// (right shape, right place, right size, right colour). Cooperative: the table scores together.
// Levels: Easy (3 shapes, grid), Medium (5 shapes, no grid), Hard (7 shapes, overlaps, turned shapes), Make your own
// (the describer builds the picture by tapping shapes onto a grid). Game: TD.store 'describedraw:game'.
(function () {
  'use strict';

  const COLS = { red: '#d93a2b', blue: '#2a6fdb', green: '#2e9e4f', yellow: '#f2b632' };
  const COLNAMES = Object.keys(COLS);
  const SHAPES = ['circle', 'square', 'triangle', 'star', 'line'];
  const DIRS = { triangle: ['up', 'down', 'left', 'right'], line: ['across', 'up and down', 'slanting up /', 'slanting down \\'] };
  const LEVELS = [
    { id: 'easy', step: 'Starter', name: 'Easy', icon: '🟢', line: '3 shapes on a 3×3 grid. Draw the grid first.', n: 3, k: 3, grid: true },
    { id: 'medium', step: 'Bigger', name: 'Medium', icon: '🟡', line: '5 shapes. No grid: use words like “under” and “next to”.', n: 4, k: 5, grid: false },
    { id: 'hard', step: 'Bigger', name: 'Hard', icon: '🔴', line: '7 shapes. Some sit on top of others. Some are turned.', n: 4, k: 7, grid: false, hard: true },
    { id: 'own', step: 'Make your own', name: 'Make your own', icon: '🎨', line: 'The describer builds the picture by tapping shapes onto a grid.', grid: true },
  ];
  const CHECKS = ['Shape', 'Place', 'Size', 'Colour'];
  const GUIDE_PIC = [{ s: 'circle', r: 0, c: 0, big: true, col: 'red', d: 0 }, { s: 'square', r: 1, c: 1, big: false, col: 'blue', d: 0 }];
  const GUIDE_EX = ['“In the top-left square, draw a big red circle.”', '“In the middle square, draw a small blue square.”'];
  const STARTERS = ['In the top-left square there is…', 'Next to it, on the right…', 'Under that…', 'It is big and coloured…', 'In the very middle…', 'On top of it, a small…'];

  // ---------- drawing ----------
  const r1 = (x) => Math.round(x * 10) / 10;
  function shapeSvg(sh, n, opts) {
    opts = opts || {};
    const W = 400, cs = W / n, cx = (sh.c + 0.5) * cs, cy = (sh.r + 0.5) * cs, f = sh.big ? 1 : 0.5, col = COLS[sh.col];
    const stroke = 'stroke="#23303a" stroke-width="3" stroke-linejoin="round"';
    let out = '';
    if (sh.s === 'circle') out = `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(0.38 * cs * f)}" fill="${col}" ${stroke}/>`;
    else if (sh.s === 'square') { const a = 0.68 * cs * f; out = `<rect x="${r1(cx - a / 2)}" y="${r1(cy - a / 2)}" width="${r1(a)}" height="${r1(a)}" rx="3" fill="${col}" ${stroke}/>`; }
    else if (sh.s === 'triangle') {
      const a = 0.4 * cs * f, ang = [0, 180, 270, 90][sh.d || 0] * Math.PI / 180;
      const pts = [[0, -a], [a * 0.95, a * 0.72], [-a * 0.95, a * 0.72]].map(([x, y]) => [cx + x * Math.cos(ang) - y * Math.sin(ang), cy + x * Math.sin(ang) + y * Math.cos(ang) + (sh.d === 0 ? a * 0.1 : 0)]);
      out = `<polygon points="${pts.map((p) => r1(p[0]) + ',' + r1(p[1])).join(' ')}" fill="${col}" ${stroke}/>`;
    } else if (sh.s === 'star') {
      const R = 0.44 * cs * f, ri = R * 0.45, pts = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? ri : R; pts.push(r1(cx + rr * Math.cos(a)) + ',' + r1(cy + rr * Math.sin(a) + R * 0.06)); }
      out = `<polygon points="${pts.join(' ')}" fill="${col}" ${stroke}/>`;
    } else {
      const L = 0.4 * cs * f, d = sh.d || 0;
      const [dx, dy] = [[L, 0], [0, L], [L * 0.72, -L * 0.72], [L * 0.72, L * 0.72]][d];
      out = `<line x1="${r1(cx - dx)}" y1="${r1(cy - dy)}" x2="${r1(cx + dx)}" y2="${r1(cy + dy)}" stroke="#23303a" stroke-width="${sh.big ? 16 : 12}" stroke-linecap="round"/>` +
        `<line x1="${r1(cx - dx)}" y1="${r1(cy - dy)}" x2="${r1(cx + dx)}" y2="${r1(cy + dy)}" stroke="${col}" stroke-width="${sh.big ? 10 : 6}" stroke-linecap="round"/>`;
    }
    if (opts.hl) out = `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(0.48 * cs)}" fill="none" stroke="#f2b632" stroke-width="8" class="dd-ring"/>` + out;
    if (opts.num != null) {
      const bx = r1(sh.c * cs + (sh.big ? 16 : cs - 16)), by = r1(sh.r * cs + (sh.big ? 16 : cs - 16));
      out += `<circle cx="${bx}" cy="${by}" r="13" fill="#23303a"/><text x="${bx}" y="${by + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff">${opts.num}</text>`;
    }
    return out;
  }
  function picSvg(pic, n, opts) {
    opts = opts || {};
    const W = 400, cs = W / n;
    let g = '';
    if (opts.grid !== false) for (let i = 1; i < n; i++) g += `<path d="M${r1(i * cs)} 8 V392 M8 ${r1(i * cs)} H392" stroke="${opts.grid === 'faint' ? '#e6dfd0' : '#b8ad99'}" stroke-width="3" stroke-linecap="round"${opts.grid === 'faint' ? ' stroke-dasharray="6 8"' : ''}/>`;
    let cells = '';
    if (opts.cells) for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells += `<rect data-cell="${r},${c}" x="${r1(c * cs)}" y="${r1(r * cs)}" width="${r1(cs)}" height="${r1(cs)}" fill="transparent"/>`;
    const shapes = pic.map((s, i) => `<g data-i="${i}">${shapeSvg(s, n, { num: opts.nums ? i + 1 : null, hl: opts.hl === i })}</g>`).join('');
    // opts.ring: a still ring around one shape (the one being checked); it slides when the focus moves.
    const ring = opts.ring != null && pic[opts.ring] ? ringAttrs(pic[opts.ring], n) : null;
    const ringSvg = ring ? `<circle class="dd-focus-ring" cx="${ring.cx}" cy="${ring.cy}" r="${ring.r}" fill="none" stroke="#f2b632" stroke-width="7" opacity=".95" style="pointer-events:none"/>` : '';
    return `<svg class="dd-pic" viewBox="0 0 400 400" role="img" aria-label="${opts.label || 'The picture'}"><rect x="2" y="2" width="396" height="396" rx="18" fill="#fffdf8" stroke="#e4dccd" stroke-width="3"/>${g}${ringSvg}<g style="pointer-events:none">${shapes}</g>${cells}</svg>`;
  }
  function ringAttrs(s, n) {
    const cs = 400 / n;
    return { cx: r1((s.c + 0.5) * cs), cy: r1((s.r + 0.5) * cs), r: r1(0.47 * cs * (s.big ? 1 : 0.62)) };
  }
  const iconSvg = (s, col, d) => `<svg viewBox="0 0 100 100" width="34" height="34" aria-hidden="true">${shapeSvg({ s, r: 0, c: 0, big: true, col: col || 'blue', d: d || 0 }, 4)}</svg>`;

  // Words for a shape: "big red circle", and where it is.
  const ROWW3 = ['top', 'middle', 'bottom'], COLW3 = ['left', 'middle', 'right'];
  function placeWords(s, n) {
    if (n === 3) { if (s.r === 1 && s.c === 1) return 'the middle'; return ROWW3[s.r] + ' ' + COLW3[s.c]; }
    return ['top row', 'row 2', 'row 3', 'bottom row'][s.r] + ', ' + ['far left', 'left of middle', 'right of middle', 'far right'][s.c];
  }
  function shapeWords(s) {
    const dir = s.s === 'triangle' && s.d ? ' pointing ' + DIRS.triangle[s.d] : s.s === 'line' ? ' (' + DIRS.line[s.d || 0] + ')' : '';
    return (s.big ? 'big ' : 'small ') + s.col + ' ' + s.s + dir;
  }

  // A random picture for a level. No two shapes exactly alike, so "the big red circle" always means one shape.
  function makePic(L) {
    let pic = rawPic(L);
    const key = (p) => p.s + p.col + p.big;
    for (let i = 0; i < 30 && new Set(pic.map(key)).size < pic.length; i++) pic = rawPic(L);
    return pic;
  }
  function rawPic(L) {
    const n = L.n, cells = TD.shuffle(Array.from({ length: n * n }, (_, i) => i));
    const pic = [];
    const one = (cell, big) => {
      const s = TD.pick(SHAPES);
      const d = s === 'triangle' ? (L.hard ? TD.rand(4) : 0) : s === 'line' ? (L.hard ? TD.rand(4) : TD.rand(2)) : 0;
      return { s, r: Math.floor(cell / n), c: cell % n, big, col: TD.pick(COLNAMES), d };
    };
    const overlaps = L.hard ? 2 : 0;
    let ci = 0;
    while (pic.length < L.k - overlaps) pic.push(one(cells[ci++], TD.rand(3) > 0));
    // Hard: put a small shape on top of two big ones, in a different colour.
    for (let o = 0; o < overlaps; o++) {
      const hosts = pic.filter((p) => p.big && p.s !== 'line' && !pic.some((q) => q !== p && q.r === p.r && q.c === p.c));
      const host = hosts.length ? TD.pick(hosts) : null;
      if (!host) { pic.push(one(cells[ci++], false)); continue; }
      let small = one(host.r * n + host.c, false);
      for (let t = 0; t < 10 && (small.col === host.col || small.s === 'line'); t++) small = one(host.r * n + host.c, false);
      if (small.col === host.col) small.col = COLNAMES.find((c) => c !== host.col);
      pic.push(small);
    }
    return pic;
  }

  const GRID_EX = `<svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true" style="display:block;margin:6px auto"><rect x="4" y="4" width="112" height="112" rx="8" fill="#fff" stroke="#e4dccd" stroke-width="2"/><path d="M42 10 V110 M78 10 V110 M10 42 H110 M10 78 H110" stroke="#6b6f74" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  const GRID_EX4 = `<svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true" style="display:block;margin:6px auto"><rect x="4" y="4" width="112" height="112" rx="8" fill="#fff" stroke="#e4dccd" stroke-width="2"/><path d="M33 10 V110 M60 10 V110 M87 10 V110 M10 33 H110 M10 60 H110 M10 87 H110" stroke="#6b6f74" stroke-width="2.5" stroke-linecap="round"/></svg>`;

  // ---------- the picture box: Make your own pictures, kept after the game ----------
  // 'describedraw:box' = [{ key, pic, n, by, color, title, date (ms), photos: [dataURL] }], newest last, at most 30.
  // Photos are kept on the newest 12 entries only; when the iPad's storage is full the oldest photos go first.
  const BOX = 'describedraw:box';
  const BOX_MAX = 30, PHOTO_KEEP = 12;
  const getBox = () => { const b = TD.store.get(BOX, []); return Array.isArray(b) ? b.filter((x) => x && Array.isArray(x.pic)) : []; };
  // localStorage.setItem without the silent catch, so a full store can be noticed.
  const trySet = (key, val) => { try { localStorage.setItem('td:' + key, JSON.stringify(val)); return true; } catch (e) { return false; } };
  // Save the box; returns how many photos had to be dropped to make it fit.
  function putBox(box) {
    box = box.slice(-BOX_MAX);
    let dropped = 0;
    const withPhoto = () => box.filter((x) => x.photos && x.photos.length);
    withPhoto().slice(0, -PHOTO_KEEP).forEach((x) => { dropped += x.photos.length; x.photos = []; });
    while (!trySet(BOX, box)) {
      const old = withPhoto()[0];
      if (!old) { TD.store.set(BOX, box); break; }
      dropped += old.photos.length; old.photos = [];
    }
    return dropped;
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const FUN = ['Shape Party', 'Busy Grid', 'Colour Puzzle', 'Secret Pattern', 'Shape Town', 'Tidy Corners', 'Picture Puzzle', 'Bright Grid'];
  function nameIdeas(pic, by) {
    const first = pic.find((s) => s.big) || pic[0];
    const seed = pic.reduce((a, s) => a + s.r * 7 + s.c * 3 + s.s.length + s.col.length, 0);
    const out = [by + '’s picture'];
    if (first) out.push('The ' + cap(first.col) + ' ' + cap(first.s));
    out.push(FUN[seed % FUN.length]);
    return out;
  }
  const fmtDate = (ms) => { try { return new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };

  // A photo from the iPad camera (or the photo library), made small: at most 480 px, JPEG, about 40 KB.
  function shrinkPhoto(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const k = Math.min(1, 480 / Math.max(img.naturalWidth, img.naturalHeight));
          const w = Math.max(1, Math.round(img.naturalWidth * k)), hh = Math.max(1, Math.round(img.naturalHeight * k));
          const cv = document.createElement('canvas'); cv.width = w; cv.height = hh;
          cv.getContext('2d').drawImage(img, 0, 0, w, hh);
          URL.revokeObjectURL(url);
          res(cv.toDataURL('image/jpeg', 0.7));
        } catch (e) { URL.revokeObjectURL(url); rej(e); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('not an image')); };
      img.src = url;
    });
  }
  const DIAGRAM = (() => {
    const pic = [{ s: 'circle', r: 0, c: 0, big: true, col: 'red' }, { s: 'triangle', r: 1, c: 2, big: false, col: 'green', d: 0 }, { s: 'star', r: 2, c: 1, big: true, col: 'yellow' }];
    const inner = picSvg(pic, 3, { nums: true }).replace('<svg class="dd-pic" viewBox="0 0 400 400"', '<svg x="10" y="34" width="150" height="150" viewBox="0 0 400 400"');
    const sketch = `<g transform="translate(184 34)"><rect width="150" height="150" rx="8" fill="#fff" stroke="#e4dccd" stroke-width="2"/>
      <path d="M50 8 V142 M100 8 V142 M8 50 H142 M8 100 H142" stroke="#8a8f94" stroke-width="1.6"/>
      <circle cx="25" cy="25" r="18" fill="none" stroke="#3a3f44" stroke-width="2"/><text x="25" y="30" text-anchor="middle" font-size="12" font-weight="800" fill="#d93a2b">R</text>
      <path d="M125 66 L136 84 L114 84 Z" fill="none" stroke="#3a3f44" stroke-width="2"/><text x="125" y="82" text-anchor="middle" font-size="9" font-weight="800" fill="#2e9e4f">G</text>
      <path d="M75 108 L80 120 L93 120 L83 128 L87 140 L75 133 L63 140 L67 128 L57 120 L70 120 Z" fill="none" stroke="#3a3f44" stroke-width="2"/><text x="75" y="130" text-anchor="middle" font-size="9" font-weight="800" fill="#b7800f">Y</text></g>`;
    return `<svg class="rd-describedraw" style="display:block;width:100%;max-width:400px;height:auto;margin:10px auto;background:#fffdf8;border:2px solid #e4dccd;border-radius:14px" viewBox="0 0 344 236" role="img" aria-label="Left: the iPad picture with a big red circle top left, a small green triangle middle right and a big yellow star bottom middle. Right: a drawing on paper that matches, with colour letters.">
      <text x="85" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#66707a">THE IPAD (DESCRIBER ONLY)</text>
      <text x="259" y="22" text-anchor="middle" font-size="11" font-weight="800" fill="#66707a">APPA’S DRAWING</text>
      ${inner}${sketch}
      <text x="172" y="206" text-anchor="middle" font-size="11" font-weight="700" fill="#23303a">“In the top-left square, draw a big red circle.”</text>
      <text x="172" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="#2a9d8f">Circle 1: shape ✓ place ✓ size ✓ colour ✓ = 4 points</text>
    </svg>`;
  })();

  TD.register({
    id: 'describedraw',
    title: 'Describe and Draw',
    icon: '🖍️',
    kind: 'table',
    coop: true,
    players: '2–3',
    time: '10–25 min',
    needs: 'paper and pencils (coloured ones help)',
    blurb: 'One player describes a secret picture in words. The others draw it without looking.',
    skills: ['words', 'observation', 'teamwork'],
    // Things the family made, for a shelf across games: Make your own pictures from the picture box.
    made: () => getBox().slice().reverse().map((x) => ({
      key: x.key, title: x.title || nameIdeas(x.pic, x.by || 'Our')[0], by: x.by || '', date: x.date || 0,
      svg: picSvg(x.pic, x.n || 3, { grid: 'faint', label: TD.esc(x.title || 'A picture') }),
      img: x.photos && x.photos[0] ? x.photos[0] : undefined,
    })),
    coach: [
      'Which word helped the most? Where did a word mean two things?',
      'Say where first, then what, then how big, then what colour.',
      'Which shape should you describe first? Why that one?',
      'Use a shape you already described as a landmark: “under the red circle”.',
      'Drawers: you may ask one question per shape. What is the best question?',
      'Is “big” big enough? Compare it: “as wide as one square”.',
    ],
    debrief: [
      'Which word helped the most? Where did a word mean two things?',
      'Which shape was hardest to describe? Why?',
      'Did the drawers ask good questions? Which one helped?',
      'If you described it again, what would you say first?',
      'Was it easier to describe or to draw? Why?',
    ],
    rules: `
    <h3>Goal</h3><p class="goal">Describe a secret picture so well that the others draw it right.</p>
    <h3>Setting up</h3><p>Drawers need paper and a pencil. On Easy, drawers draw a 3×3 grid first.</p>
    <h3>On your turn</h3>
    <ol>
      <li><b>Tap</b> “Pass to” and look at the picture alone.</li>
      <li><b>Describe</b> each shape: where, what, how big, what colour. Words only, no pointing.</li>
      <li><b>Tap</b> Reveal and turn the iPad round when everyone is done.</li>
      <li><b>Tick</b> what each drawer got right. Agree together.</li>
    </ol>
    <h3>How to win</h3><p class="win">You win together: get more ticks than last time.</p>
    <h3>Picture</h3>${DIAGRAM}
    <hr>
    <h3>Levels</h3>
    <ul>
      <li><b>Easy:</b> 3 shapes on a 3×3 grid.</li>
      <li><b>Medium:</b> 5 shapes and no grid lines. Say “next to”, “under”, “in the corner”.</li>
      <li><b>Hard:</b> 7 shapes. Some sit on top of others, and some are turned.</li>
      <li><b>Make your own:</b> the describer picks the grid size, so the drawers can draw the grid. Then they tap shapes onto the grid in secret and describe the picture. Each picture is kept in the 📦 picture box.</li>
    </ul>
    <h3>The picture box</h3>
    <p>Make your own pictures stay in the 📦 picture box after the game. A describer can use one again. On the reveal, tap 📷 to keep a photo of a drawing next to the picture.</p>
    <h3>The checklist</h3>
    <p>Each shape can score 4 ticks: right shape, right place, right size, right colour. No coloured pencils? Write the first letter of the colour inside the shape.</p>
    <h3>Tips</h3>
    <ul>
      <li>Say where first, then what, then how big, then what colour.</li>
      <li>Describe the biggest shape first. Use it as a landmark.</li>
      <li>Drawers may ask one question per shape. The describer answers in words only.</li>
    </ul>
    <h3>Head start</h3>
    <p>When a grown-up describes, they may not use the words left or right. When Shakti describes, drawers may ask two questions per shape.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>The describer sits back to back with the drawers.</li>
      <li>Drawers may not ask any questions at all.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Teachers and engineers use this game to practise clear instructions. Pilots and air traffic controllers also have to describe things in words only.</p>`,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-describedraw')) {
        document.head.appendChild(h('style', { id: 'css-describedraw' }, `
  .game-describedraw .dd-goal { font-size: 1.2rem; font-weight: 800; text-align: center; margin: 4px 0 14px; }
  .game-describedraw .dd-levels { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; }
  .game-describedraw .dd-level { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; padding: 12px 14px; min-height: 96px; border-radius: 16px; border: 3px solid var(--line); background: #fff; box-shadow: 0 4px 0 var(--line); color: var(--ink); }
  .game-describedraw .dd-level .st { font-size: .75rem; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
  .game-describedraw .dd-level b { font-size: 1.1rem; }
  .game-describedraw .dd-level span.l { font-size: .9rem; color: var(--muted); line-height: 1.3; }
  .game-describedraw .dd-level.on { border-color: var(--rail); background: #e9f1f4; box-shadow: 0 4px 0 var(--rail); }
  .game-describedraw .dd-pic { display: block; width: min(100%, 52vh, 460px); height: auto; margin: 6px auto; filter: drop-shadow(0 4px 0 #e4dccd); }
  .game-describedraw .dd-pic.sm { width: min(100%, 34vh, 300px); }
  .game-describedraw .dd-hero { display: flex; gap: 14px; justify-content: center; align-items: center; }
  .game-describedraw .dd-hero .dd-pic { width: 150px; margin: 0; }
  .game-describedraw .dd-hero .arrow { font-size: 1.8rem; color: var(--muted); }
  .game-describedraw .dd-status { font-size: 1.15rem; font-weight: 800; text-align: center; min-height: 3.2em; display: flex; align-items: center; justify-content: center; margin: 6px 0; }
  .game-describedraw .dd-ex { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 14px; padding: 10px 14px; margin: 8px auto; max-width: 560px; font-weight: 700; text-align: center; }
  .game-describedraw .glow { animation: dd-glow 1.4s ease-in-out infinite; }
  @keyframes dd-glow { 0%, 100% { box-shadow: 0 3px 0 var(--rail), 0 0 0 0 rgba(242,182,50,0); } 50% { box-shadow: 0 3px 0 var(--rail), 0 0 0 10px rgba(242,182,50,.6); } }
  .game-describedraw .dd-ring { animation: dd-ring 1.2s ease-in-out infinite; }
  @keyframes dd-ring { 0%, 100% { opacity: .35; } 50% { opacity: 1; } }
  .game-describedraw .dd-guide { background: #fff3cf; border: 2px solid #e0b94a; border-radius: 14px; padding: 10px 14px 14px; }
  .game-describedraw .dd-guide-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 4px; }
  .game-describedraw .dd-guide-n { background: #e0b94a; color: #3b2a00; border-radius: 8px; padding: 2px 8px; font-size: .85rem; font-weight: 800; }
  .game-describedraw .dd-guide .dd-ex { background: #fffdf6; }
  @media (prefers-reduced-motion: reduce) { .game-describedraw .glow, .game-describedraw .dd-ring { animation: none; } .game-describedraw .glow { box-shadow: 0 0 0 5px rgba(242,182,50,.7); } }
  .game-describedraw .dd-starters { display: flex; flex-wrap: wrap; gap: 4px 16px; justify-content: center; align-items: baseline; margin: 6px auto; max-width: 640px; }
  .game-describedraw .dd-starters b { font-size: 1rem; color: var(--muted); }
  .game-describedraw .dd-starters span { font-weight: 700; font-size: 1rem; color: var(--ink); }
  .game-describedraw .dd-reveal { grid-template-columns: minmax(0, 1fr); }
  .game-describedraw .dd-reveal > * { min-width: 0; }
  .game-describedraw .dd-pair { display: flex; gap: 8px; align-items: flex-start; justify-content: center; }
  .game-describedraw .dd-pair .dd-pic { flex: 1 1 0; min-width: 0; margin: 6px 0; }
  .game-describedraw .dd-photo { display: block; flex: 1 1 0; min-width: 0; max-width: 460px; height: auto; border-radius: 14px; border: 3px solid #e4dccd; background: #fff; margin: 6px 0; object-fit: contain; }
  .game-describedraw .dd-photo-btn { position: relative; overflow: hidden; }
  .game-describedraw .dd-photo-btn input { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
  .game-describedraw .dd-sumpic { display: flex; gap: 10px; justify-content: center; align-items: flex-start; flex-wrap: wrap; }
  .game-describedraw .dd-sumpic .dd-pic { width: min(100%, 34vh, 320px); margin: 0; }
  .game-describedraw .dd-sumpic .dd-photo { width: min(100%, 34vh, 320px); flex: none; margin: 0; }
  .game-describedraw .dd-names { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0; }
  .game-describedraw .dd-names button { min-height: 46px; border-radius: 12px; border: 2px solid var(--line); background: #fff; font-weight: 800; padding: 4px 12px; color: var(--ink); }
  .game-describedraw .dd-names button.on { border-color: var(--rail); background: #e9f1f4; box-shadow: 0 0 0 3px #f2b632; }
  .game-describedraw .kb { max-width: 620px; margin: 8px auto 0; }
  .game-describedraw .kb-out { min-height: 50px; border: 3px solid var(--line); border-radius: 14px; background: #fffdf8; font-size: 1.3rem; font-weight: 800; padding: 8px 14px; margin-bottom: 6px; text-align: center; }
  .game-describedraw .kb-row { display: flex; gap: 5px; justify-content: center; margin-top: 5px; }
  .game-describedraw .kb-row button { flex: 1 1 0; max-width: 54px; min-height: 48px; border-radius: 10px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: 1.1rem; box-shadow: 0 2px 0 var(--line); padding: 0; color: var(--ink); }
  .game-describedraw .kb-row button.w { max-width: 200px; flex-grow: 4; font-size: .95rem; }
  .game-describedraw .kb-row button.m { max-width: 90px; flex-grow: 1.6; font-size: .95rem; }
  .game-describedraw .dd-endlog { list-style: none; padding: 0; margin: 0 auto; max-width: 560px; text-align: left; }
  .game-describedraw .dd-endlog li { display: flex; align-items: center; gap: 12px; padding: 8px 0; border-top: 1px solid var(--line); font-weight: 700; }
  .game-describedraw .dd-endlog .dd-pic { width: 120px; margin: 0; flex: none; filter: none; }
  .game-describedraw .dd-endlog img { width: 120px; height: auto; border-radius: 10px; border: 2px solid #e4dccd; flex: none; }
  .game-describedraw .dd-endlog .who { flex: 1; }
  .game-describedraw .dd-boxgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
  .game-describedraw .dd-boxcard { display: flex; flex-direction: column; align-items: stretch; gap: 4px; padding: 8px; border-radius: 16px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); text-align: center; }
  .game-describedraw .dd-boxcard .dd-pic { width: 100%; margin: 0; filter: none; }
  .game-describedraw .dd-boxcard b { font-size: .98rem; line-height: 1.2; }
  .game-describedraw .dd-boxcard small { color: var(--muted); font-weight: 700; }
  .game-describedraw .dd-show { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; align-items: flex-start; }
  .game-describedraw .dd-show > div { width: min(100%, 62vh, 560px); }
  .game-describedraw .dd-show .dd-pic { width: 100%; margin: 0; }
  .game-describedraw .dd-show .dd-photo { width: min(100%, 62vh, 560px); flex: none; margin: 0; }
  .game-describedraw .dd-show.two > div, .game-describedraw .dd-show.two .dd-photo { width: min(calc(50% - 6px), 62vh); }
  .game-describedraw .dd-boxhome { display: flex; align-items: center; gap: 12px; }
  .game-describedraw .dd-boxhome .mini { display: flex; gap: 6px; }
  .game-describedraw .dd-boxhome .mini .dd-pic { width: 64px; margin: 0; filter: none; }
  .game-describedraw .dd-bar { position: sticky; bottom: 0; z-index: 3; background: var(--bg, #f5f0e6); padding: 8px 0 10px; margin-top: 6px; }
  .game-describedraw .dd-reveal { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; align-items: start; }
  .game-describedraw .dd-reveal .dd-pic { width: min(100%, 44vh, 460px); }
  @media (orientation: landscape) and (min-width: 900px) { .game-describedraw .dd-reveal { grid-template-columns: minmax(280px, 420px) minmax(0, 520px); justify-content: center; } .game-describedraw .dd-reveal .dd-pic { width: 100%; } }
  .game-describedraw .dd-side { display: grid; gap: 8px; max-width: 560px; width: 100%; margin: 0 auto; }
  .game-describedraw .dd-chips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
  .game-describedraw .dd-chip { min-width: 54px; min-height: 46px; border-radius: 12px; border: 2px solid var(--line); background: #fff; display: inline-flex; align-items: center; gap: 3px; padding: 2px 6px; font-weight: 800; color: var(--ink); }
  .game-describedraw .dd-chip svg { display: block; }
  .game-describedraw .dd-chip small { font-size: .78rem; color: var(--muted); font-weight: 800; }
  .game-describedraw .dd-chip.full { background: color-mix(in srgb, var(--pc) 16%, white); border-color: var(--pc); }
  .game-describedraw .dd-chip.full small { color: var(--ink); }
  .game-describedraw .dd-chip.on { box-shadow: 0 0 0 3px #f2b632; border-color: #b9860f; }
  .game-describedraw .dd-what { display: flex; align-items: center; gap: 10px; min-height: 52px; background: #fff; border: 2px solid var(--line); border-radius: 14px; padding: 6px 10px; }
  .game-describedraw .dd-what .num { width: 30px; height: 30px; border-radius: 50%; background: var(--ink); color: #fff; font-weight: 800; display: flex; align-items: center; justify-content: center; flex: none; }
  .game-describedraw .dd-what b { display: block; line-height: 1.2; }
  .game-describedraw .dd-what small { display: block; color: var(--muted); font-weight: 700; }
  .game-describedraw .dd-ticks { display: grid; grid-template-columns: repeat(4, 1fr) auto; gap: 6px; }
  .game-describedraw .dd-tick { min-height: 50px; border-radius: 10px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: .92rem; color: var(--muted); padding: 2px 4px; }
  .game-describedraw .dd-tick.on { background: color-mix(in srgb, var(--pc) 16%, white); border-color: var(--pc); color: var(--ink); }
  .game-describedraw .dd-tick.all { padding: 2px 10px; }
  .game-describedraw .dd-total { font-size: 1.3rem; font-weight: 800; text-align: center; }
  .game-describedraw .dd-tabs { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; margin-bottom: 8px; }
  .game-describedraw .dd-tabs button { min-height: 44px; border-radius: 12px; border: 3px solid var(--pc); background: #fff; font-weight: 800; padding: 4px 14px; color: var(--ink); }
  .game-describedraw .dd-tabs button.on { background: var(--pc); color: #fff; }
  .game-describedraw .dd-pal { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0; }
  .game-describedraw .dd-pal button { min-width: 50px; min-height: 50px; border-radius: 12px; border: 3px solid var(--line); background: #fff; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; padding: 2px 8px; color: var(--ink); }
  .game-describedraw .dd-pal button.on { border-color: var(--rail); background: #e9f1f4; box-shadow: 0 0 0 3px #f2b632; }
  .game-describedraw .dd-pal .wd { margin-left: 4px; }
  .game-describedraw .dd-pal .sw { width: 28px; height: 28px; border-radius: 50%; border: 2px solid #23303a; display: block; }
  .game-describedraw .dd-builder { display: grid; grid-template-columns: 1fr; gap: 8px; }
  @media (orientation: landscape) and (min-width: 900px) { .game-describedraw .dd-builder { grid-template-columns: minmax(300px, 1fr) 420px; align-items: start; } }
  .game-describedraw .dd-builder .dd-pic { cursor: pointer; }
  .game-describedraw .dd-log { list-style: none; padding: 0; }
  .game-describedraw .dd-log li { padding: 6px 0; border-top: 1px solid var(--line); font-weight: 700; display: flex; justify-content: space-between; gap: 8px; }
  .game-describedraw .dd-msg { min-height: 1.5em; text-align: center; font-weight: 800; color: var(--coral); }
  @media (max-width: 520px) {
    .game-describedraw .dd-tick { font-size: .8rem; min-height: 48px; padding: 2px; }
    .game-describedraw .dd-tick.all { padding: 2px 6px; }
    .game-describedraw .dd-chips { gap: 4px; }
    .game-describedraw .dd-chip { min-width: 44px; min-height: 44px; padding: 2px 5px; justify-content: center; }
    .game-describedraw .dd-chip span { display: none; }
    .game-describedraw .dd-reveal .dd-pic { width: min(100%, 36vh); }
    .game-describedraw .dd-total { font-size: 1.1rem; }
    .game-describedraw .dd-status { min-height: 2.4em; font-size: 1.02rem; margin: 2px 0; }
    .game-describedraw .dd-hero .dd-pic { width: 120px; }
    .game-describedraw .dd-pal button { min-width: 46px; min-height: 46px; }
    .game-describedraw .dd-pal { gap: 5px; margin: 3px 0; }
    .game-describedraw .dd-pal .wd { display: none; }
    .game-describedraw .dd-builder .dd-pic { width: min(100%, 37vh); }
    .game-describedraw .lg { display: none; }
    .game-describedraw .dd-pic { width: min(100%, 40vh); }
    .game-describedraw .dd-sumpic { flex-wrap: nowrap; gap: 6px; }
    .game-describedraw .dd-sumpic > div { flex: 1 1 0; min-width: 0; }
    .game-describedraw .dd-sumpic .dd-pic { width: 100%; }
    .game-describedraw .dd-sumpic .dd-photo { flex: 1 1 0; min-width: 0; width: auto; }
    .game-describedraw .dd-builder { gap: 2px; }
    .game-describedraw .dd-bar .btn { padding-left: 14px; padding-right: 14px; }
    .game-describedraw .dd-msg { min-height: 1.3em; font-size: .92rem; }
    .game-describedraw .dd-builder ~ .dd-bar { padding-top: 4px; }
    .game-describedraw .dd-endlog .dd-pic, .game-describedraw .dd-endlog img { width: 84px; }
    .game-describedraw .kb-row { gap: 3px; }
    .game-describedraw .kb-row button { min-height: 44px; font-size: 1rem; }
  }
  .game-describedraw .turn { margin-bottom: 6px; }
  @media (orientation: landscape) and (max-height: 900px) { .game-describedraw .dd-pic { width: min(100%, 47vh, 460px); } }
  `));
      }

      const top = () => window.scrollTo(0, 0);
      // Local GSAP timelines for effects TD.fx has no verb for. Tracked so a tap or leaving can finish them.
      const LIVE = new Set();
      const play = (build) => new Promise((res) => {
        const g = window.gsap;
        if (!g) { res(); return; }
        const t = g.timeline({ onComplete: () => { LIVE.delete(t); res(); } });
        build(t);
        LIVE.add(t);
        if (TD.fx.still() || !t.duration()) t.progress(1);
      });
      let settles = 0, anim = 0; // settles: a tap finished the effects; anim: the summary's landing chain (kill switch)
      const settle = () => { settles++; TD.fx.skip(); for (const t of Array.from(LIVE)) t.progress(1); };
      // A pause that settle() ends early. (TD.fx.wait resolves at once while GSAP is loaded: its delayedCall has no duration.)
      const pause = (ms) => play((tl) => tl.to({}, { duration: ms / 1000 }));
      let st = TD.store.get('describedraw:game', null);
      if (st && st.v !== 1) st = null;
      // Photos make the save big: when the iPad's storage is full, the game keeps going without them.
      const save = () => {
        if (!st || trySet('describedraw:game', st)) return;
        (st.log || []).forEach((x) => { x.photos = []; }); st.photos = {};
        TD.store.set('describedraw:game', st);
      };
      let alive = true, timerEl = null, again = 0;
      const rotate = (ps) => { const k = again % ps.length; return ps.slice(k).concat(ps.slice(0, k)); };
      const stop = () => { if (timerEl) timerEl.stop(); };
      const svgEl = (html) => h('div', { html });
      // First visit: offer the quick one. Any tap in the game drops the offer card (without marking it seen).
      let offered = false;
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
      root.addEventListener('click', dropOffer, true);

      // ---------- home ----------
      function home() {
        anim++; stop(); TD.clear(root); top();
        const demo = [{ s: 'circle', r: 0, c: 0, big: true, col: 'red' }, { s: 'star', r: 1, c: 2, big: false, col: 'yellow' }, { s: 'triangle', r: 2, c: 1, big: true, col: 'green', d: 0 }];
        const hero = h('div', { class: 'dd-hero', 'aria-hidden': 'true' }, svgEl(picSvg(demo, 3)), h('span', { class: 'arrow' }, '💬 → ✏️'));
        const card = h('div', { class: 'card center' }, hero, h('p', { class: 'dd-goal' }, 'Describe a secret picture in words. The others draw it.'));
        if (st) card.appendChild(h('div', { class: 'row center' },
          h('button', { class: 'btn primary big', onclick: resume }, 'Continue (picture ' + (st.round + 1) + ' of ' + st.total + ')'),
          h('button', { class: 'btn ghost', onclick: () => { st = null; TD.store.del('describedraw:game'); home(); } }, 'Start a new one')));
        else {
          card.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn primary big', 'data-quick': '', onclick: guideStart }, '▶ Try a quick one')));
          card.appendChild(h('p', { class: 'small muted mt' }, 'Two shapes, about two minutes. Have paper and a pencil ready.'));
        }
        root.appendChild(card);
        // After the card is on the page, so the offer finds the Try button (data-quick) and glows it instead.
        if (!st && !offered) { offered = true; TD.offerGuide('describedraw', () => guideStart()); }
        const box = getBox();
        if (box.length) root.appendChild(h('div', { class: 'card dd-boxhome' },
          h('div', { class: 'mini', 'aria-hidden': 'true', onclick: () => boxView() }, box.slice(-3).reverse().map((x) => svgEl(picSvg(x.pic, x.n || 3, { grid: 'faint' })))),
          h('div', { style: 'flex:1' }, h('b', null, '📦 Picture box'), h('div', { class: 'small muted' }, box.length + ' picture' + (box.length === 1 ? '' : 's') + ' you made.')),
          h('button', { class: 'btn', onclick: () => boxView() }, 'Open ›')));
        let chosen = TD.store.get('describedraw:level', 'easy');
        const lv = h('div', { class: 'dd-levels' });
        const drawLv = () => {
          TD.clear(lv);
          LEVELS.forEach((l, i) => lv.appendChild(h('button', { class: 'dd-level' + (chosen === l.id ? ' on' : ''), onclick: () => { chosen = l.id; TD.store.set('describedraw:level', l.id); drawLv(); } },
            h('span', { class: 'st' }, (i + 1) + ' · ' + l.step), h('b', null, l.icon + ' ' + l.name), h('span', { class: 'l' }, l.line))));
        };
        drawLv();
        root.appendChild(h('div', { class: 'card', 'data-menu': '' }, h('h2', null, 'Pick a level'), lv,
          h('div', { class: 'row center mt' }, h('button', { class: 'btn sun big', onclick: () => setup(chosen) }, 'Next: who is playing ›'))));
      }

      // ---------- guided quick one ----------
      let G = null;
      function guideStart() { TD.store.set('guide:describedraw', true); dropOffer(); G = { step: 0, ticks: [[false, false, false, false], [false, false, false, false]] }; guideView(); }
      function guideView(keep) {
        const y = window.scrollY;
        TD.clear(root);
        const names = TD.names();
        const me = { name: names[0], color: TD.COLORS[0] }, dr = { name: names[1], color: TD.COLORS[1] };
        const n = G.step;
        const box = h('div', { class: 'dd-guide' });
        box.appendChild(h('div', { class: 'dd-guide-top' },
          h('span', { class: 'dd-guide-n' }, (n + 1) + ' of 6'),
          h('button', { class: 'btn ghost', onclick: () => { G = null; home(); } }, n >= 5 ? 'Close' : 'Skip')));
        root.appendChild(box);
        window.scrollTo(0, keep === true ? y : 0);
        const status = h('div', { class: 'dd-status' });
        box.appendChild(status);
        const next = (label) => h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big glow', onclick: () => { G.step++; TD.sound('chime'); guideView(); } }, label));
        if (n === 0) {
          status.textContent = dr.name + ': draw a 3×3 grid on paper, like noughts and crosses.'; status.style.color = dr.color;
          box.appendChild(h('div', { html: GRID_EX }));
          box.appendChild(next('Grid drawn ›'));
        } else if (n === 1) {
          status.textContent = me.name + ': hold the iPad so only you can see it. Tap the glowing eye.'; status.style.color = me.color;
          box.appendChild(h('div', { class: 'row center' }, h('button', { class: 'btn primary big glow', onclick: () => { G.step = 2; TD.sound('tap'); guideView(); } }, '👁️ Show me the picture')));
        } else if (n === 2 || n === 3) {
          const k = n - 2;
          status.textContent = me.name + ': describe shape ' + (k + 1) + '. Say where, what, how big, what colour.'; status.style.color = me.color;
          box.appendChild(svgEl(picSvg(GUIDE_PIC, 3, { hl: k })));
          box.appendChild(h('div', { class: 'dd-ex' }, '💡 Say: ' + GUIDE_EX[k]));
          box.appendChild(next(k === 0 ? 'I said it. Next shape ›' : 'I said it ›'));
        } else if (n === 4) {
          status.textContent = 'Turn the iPad round. Tick what ' + dr.name + ' got right, shape by shape.';
          box.appendChild(checkPanel(GUIDE_PIC, 3, G.ticks, dr.color, { focus: G.focus || 0, onFocus: (i) => { G.focus = i; }, onChange: () => {}, name: dr.name, glow: true }));
          box.appendChild(next('We checked ›'));
        } else {
          const got = G.ticks.flat().filter(Boolean).length;
          status.textContent = dr.name + ' got ✓ ' + got + ' of 8 ticks. That is the whole game. Your go.';
          box.appendChild(h('div', { class: 'dd-ex' }, '💬 Talk: which word helped the most? Where did a word mean two things?'));
          box.appendChild(h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => { G = null; setup('easy'); } }, '▶ Play Easy'),
            h('button', { class: 'btn ghost', onclick: () => { G = null; home(); } }, 'See all the levels')));
        }
      }

      // Checklist for one drawer: one shape at a time, so it fits a phone with 7 shapes. The chips show every shape's
      // ticks; the ring in the picture marks the shape being checked and slides to the next one.
      // o: { focus, onFocus(i), onChange(), name, glow }. ticks[shape][check] booleans, changed in place.
      function checkPanel(pic, n, ticks, color, o) {
        let f = Math.max(0, Math.min(pic.length - 1, o.focus || 0));
        const max = pic.length * 4;
        const count = () => ticks.flat().filter(Boolean).length;
        const wrap = svgEl(picSvg(pic, n, { nums: true, grid: 'faint', ring: f, label: 'The picture. Tap a shape to check it.' }));
        const svg = wrap.querySelector('svg');
        // A photo of this drawer's paper goes beside the secret picture, to compare.
        if (o.photo) { wrap.classList.add('dd-pair'); wrap.appendChild(h('img', { class: 'dd-photo', src: o.photo, alt: 'Photo of ' + (o.name || 'the') + '’s drawing' })); }
        const chips = h('div', { class: 'dd-chips', role: 'group', 'aria-label': 'Shapes' });
        const what = h('div', { class: 'dd-what' });
        const tickRow = h('div', { class: 'dd-ticks' });
        const total = h('div', { class: 'dd-total', style: 'color:' + color }, (o.name ? o.name + ': ' : ''), '✓ ', h('span', { class: 'dd-got' }, String(count())), ' of ' + max + ' ticks');
        const gotEl = total.querySelector('.dd-got');
        let wait = 0;
        const chipEls = pic.map((s, i) => {
          const b = h('button', { class: 'dd-chip', onclick: () => focus(i) }, h('b', null, String(i + 1)), h('span', { html: iconSvg(s.s, s.col, s.d).replace('width="34" height="34"', 'width="22" height="22"') }), h('small', null, ''));
          chips.appendChild(b);
          return b;
        });
        const paintChip = (i) => {
          const k = ticks[i].filter(Boolean).length;
          chipEls[i].querySelector('small').textContent = '✓' + k;
          chipEls[i].classList.toggle('full', k === 4);
          chipEls[i].classList.toggle('on', i === f);
          chipEls[i].setAttribute('aria-label', 'Shape ' + (i + 1) + ', ' + k + ' of 4 ticks');
        };
        const tickEls = CHECKS.map((c, k) => h('button', { class: 'dd-tick', onclick: () => {
          const t = ticks[f]; t[k] = !t[k];
          changed([tickEls[k]], t[k]);
        } }, c));
        const allEl = h('button', { class: 'dd-tick all', onclick: () => {
          const t = ticks[f], v = !t.every(Boolean);
          const flipped = tickEls.filter((_, k) => t[k] !== v);
          for (let k = 0; k < 4; k++) t[k] = v;
          changed(flipped.length ? flipped : [allEl], v);
          // A full shape moves the ring on to the next shape that still needs checking.
          if (v) {
            const next = pic.map((_, j) => (f + 1 + j) % pic.length).find((j) => !ticks[j].every(Boolean));
            if (next != null) { const my = ++wait; pause(420).then(() => { if (my === wait && wrap.isConnected) focus(next); }); }
          }
        } }, '');
        tickEls.forEach((b) => tickRow.appendChild(b));
        tickRow.appendChild(allEl);
        function paintTicks() {
          const t = ticks[f], s = pic[f], all = t.every(Boolean);
          tickEls.forEach((b, k) => { b.classList.toggle('on', t[k]); b.setAttribute('aria-pressed', t[k] ? 'true' : 'false'); b.textContent = (t[k] ? '✓ ' : '') + CHECKS[k]; });
          allEl.classList.toggle('on', all);
          allEl.classList.toggle('glow', !!o.glow && f === 0 && !all);
          allEl.textContent = all ? 'Clear' : '✓ All 4';
          TD.clear(what);
          what.appendChild(h('span', { class: 'num' }, String(f + 1)));
          what.appendChild(h('span', null, h('b', null, shapeWords(s)), h('small', null, placeWords(s, n) + (pic.some((q, j) => j !== f && q.r === s.r && q.c === s.c) ? (s.big ? ', underneath' : ', on top') : ''))));
        }
        function changed(els, on) {
          wait++;
          const before = +gotEl.textContent;
          paintTicks(); paintChip(f);
          TD.sound(on ? 'pop' : 'tap');
          els.forEach((e) => TD.fx.pop(e, { scale: 1.1 }));
          TD.fx.count(gotEl, before, count(), { duration: 0.35 });
          o.onChange();
        }
        function focus(i) {
          if (i === f) return;
          wait++;
          const old = f; f = i;
          pic.forEach((_, j) => paintChip(j));
          paintTicks();
          o.onFocus(i);
          const ring = svg.querySelector('.dd-focus-ring');
          if (ring) {
            const a = ringAttrs(pic[old], n), z = ringAttrs(pic[i], n);
            ring.setAttribute('cx', z.cx); ring.setAttribute('cy', z.cy); ring.setAttribute('r', z.r);
            play((tl) => tl.fromTo(ring, { attr: a }, { attr: z, duration: 0.3, ease: 'power2.inOut' }));
          }
          TD.sound('slide');
        }
        // Tapping a shape in the picture checks that shape (the top one first when two share a square).
        svg.addEventListener('click', (e) => {
          const r = svg.getBoundingClientRect();
          const c = Math.floor(((e.clientX - r.left) / r.width) * n), rr = Math.floor(((e.clientY - r.top) / r.height) * n);
          const here = pic.map((s, j) => (s.r === rr && s.c === c ? j : -1)).filter((j) => j >= 0);
          if (!here.length) return;
          focus(here.length > 1 && here[here.length - 1] === f ? here[0] : here[here.length - 1]);
        });
        pic.forEach((_, j) => paintChip(j));
        paintTicks();
        return h('div', { class: 'dd-reveal', style: '--pc:' + color }, wrap, h('div', { class: 'dd-side' }, chips, what, tickRow, total));
      }

      // ---------- setup ----------
      function setup(level) {
        stop(); TD.clear(root); top();
        const L = LEVELS.find((x) => x.id === level);
        let laps = TD.store.get('describedraw:laps', 1);
        const extra = h('div', { class: 'stack' });
        const drawExtra = () => {
          TD.clear(extra);
          const s1 = h('div', { class: 'seg' });
          [[1, 'Everyone describes once'], [2, 'Twice each']].forEach(([n, l]) => s1.appendChild(h('button', { class: 'seg-btn' + (laps === n ? ' on' : ''), onclick: () => { laps = n; TD.store.set('describedraw:laps', n); drawExtra(); } }, l)));
          extra.appendChild(h('div', null, h('b', null, 'How many pictures'), s1));
        };
        drawExtra();
        root.appendChild(h('p', { class: 'center' }, h('b', null, L.icon + ' ' + L.name), ' · ', L.line));
        TD.playerSetup(root, { id: 'describedraw', min: 2, max: 3, extra, startLabel: 'Start' }, (ps) => {
          const players = rotate(ps).map((p) => ({ name: p.name, color: p.color }));
          st = { v: 1, gid: Date.now().toString(36), level, players, total: players.length * laps, round: 0, phase: 'ready', pic: null, n: L.n || 3, ticks: null, tab: 0, log: [], build: null, photos: {} };
          save(); go();
        });
      }
      const L = () => LEVELS.find((x) => x.id === st.level);
      const describer = () => st.round % st.players.length;
      const drawers = () => st.players.map((_, i) => i).filter((i) => i !== describer());
      function go() { anim++; stop(); ({ ready: readyView, build: buildView, describe: describeView, reveal: revealView, summary: summaryView })[st.phase](); }
      function resume() {
        if (st.phase === 'build' || st.phase === 'describe') {
          const d = st.players[describer()];
          TD.clear(root);
          TD.passTo(d, 'Only ' + d.name + ' looks. Everyone else, look away.').then(() => { if (alive) go(); });
        } else go();
      }

      function readyView() {
        TD.clear(root); top();
        const d = st.players[describer()], ds = drawers().map((i) => st.players[i]);
        const lv = L();
        const banner = TD.turnBanner();
        banner.set(d, 'Picture ' + (st.round + 1) + ' of ' + st.total + ': ' + d.name + ' describes');
        root.appendChild(banner);
        const own = st.level === 'own';
        // Make your own: the grid size is picked here, in front of everyone, so the drawers draw the grid while the
        // describer builds.
        if (own && st.n !== 3 && st.n !== 4) st.n = 3;
        const sizeSeg = own ? h('div', { class: 'seg', style: 'justify-content:center' }, [3, 4].map((v) => h('button', { class: 'seg-btn' + (st.n === v ? ' on' : ''), onclick: () => { st.n = v; save(); TD.sound('tap'); readyView(); } }, v + '×' + v + ' grid'))) : null;
        st.photos = st.photos || {};
        root.appendChild(h('div', { class: 'card center' },
          h('div', { class: 'dd-status' }, own ? d.name + ': pick the grid size, then pass.' : ds.map((x) => x.name).join(' and ') + ': get paper and a pencil.' + (lv.grid ? ' Draw a 3×3 grid.' : ' No grid this time.')),
          sizeSeg,
          own ? h('p', { style: 'font-weight:800;margin:8px 0 0' }, ds.map((x) => x.name).join(' and ') + ': get paper and a pencil. Draw a ' + st.n + '×' + st.n + ' grid.') : null,
          lv.grid || own ? h('div', { html: own && st.n === 4 ? GRID_EX4 : GRID_EX }) : null,
          h('p', null, own ? d.name + ' builds a secret picture on the same grid, then describes it.' : d.name + ' will see a secret picture with ' + lv.k + ' shapes.'),
          h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big', onclick: () => {
            st.photos = {};
            if (own) { st.phase = 'build'; st.build = { n: st.n, shape: 'circle', col: 'red', big: true, d: 0, mode: 'add' }; st.pic = []; }
            else { st.pic = makePic(lv); st.n = lv.n; st.phase = 'describe'; }
            save(); TD.clear(root);
            TD.passTo(d, 'Only ' + d.name + ' looks. Everyone else, look away.').then(() => { if (alive) go(); });
          } }, 'Pass to ' + d.name))));
        if (st.log.length) root.appendChild(logCard());
      }

      function describeView() {
        TD.clear(root); top();
        const d = st.players[describer()], lv = L();
        const banner = TD.turnBanner();
        banner.set(d, '🙈 ' + d.name + ' only');
        root.appendChild(banner);
        const gridShown = st.level === 'own' || lv.grid;
        root.appendChild(h('div', { class: 'dd-status', style: 'color:' + d.color }, d.name + ': describe it in words only. ' + (gridShown ? 'The others have a ' + st.n + '×' + st.n + ' grid.' : 'They have no grid.')));
        root.appendChild(svgEl(picSvg(st.pic, st.n, { grid: gridShown ? true : false, label: 'The secret picture' })));
        root.appendChild(h('div', { class: 'dd-starters' }, h('b', null, 'Say it like this:'), TD.shuffle(STARTERS).slice(0, 3).map((s) => h('span', null, '“' + s + '”'))));
        timerEl = TD.timer({ seconds: 180, label: 'Calm timer (optional)', small: true });
        root.appendChild(h('details', { class: 'card', style: 'max-width:420px;margin:8px auto' }, h('summary', null, '⏱️ Timer'), timerEl));
        root.appendChild(h('div', { class: 'row center mt' },
          st.level === 'own' ? h('button', { class: 'btn ghost', onclick: () => { st.phase = 'build'; save(); go(); } }, '‹ Change my picture') : null,
          h('button', { class: 'btn primary big', onclick: () => {
            st.phase = 'reveal'; st.tab = 0; st.focus = 0; st.ticks = {};
            drawers().forEach((i) => { st.ticks[i] = st.pic.map(() => [false, false, false, false]); });
            save(); go();
          } }, 'Everyone is done. Reveal ›')));
      }

      function revealView() {
        TD.clear(root); top();
        const ds = drawers(), di = ds[Math.min(st.tab, ds.length - 1)], dp = st.players[di];
        root.appendChild(h('div', { class: 'dd-status' }, 'Turn the iPad round. Tick what ' + dp.name + ' got right, shape by shape.'));
        if (ds.length > 1) root.appendChild(h('div', { class: 'dd-tabs' }, ds.map((i, k) => h('button', { class: k === st.tab ? 'on' : '', style: '--pc:' + st.players[i].color, onclick: () => { st.tab = k; st.focus = 0; save(); revealView(); } }, st.players[i].name))));
        st.photos = st.photos || {};
        root.appendChild(checkPanel(st.pic, st.n, st.ticks[di], dp.color, { focus: st.focus || 0, onFocus: (i) => { st.focus = i; save(); }, onChange: save, name: dp.name, photo: st.photos[di] }));
        const last = st.tab >= ds.length - 1;
        const note = h('div', { class: 'dd-msg' });
        root.appendChild(note);
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { st.phase = 'describe'; save(); const d = st.players[describer()]; TD.clear(root); TD.passTo(d, 'Back to ' + d.name + '. Everyone else, look away.').then(() => { if (alive) go(); }); } }, '‹ Not', h('span', { class: 'lg' }, ' done'), ' yet'),
          photoButton(['📷', h('span', { class: 'lg' }, st.photos[di] ? ' New photo' : ' Photo of ' + dp.name + '’s drawing')], (url) => {
            st.photos[di] = url;
            if (!trySet('describedraw:game', st)) { delete st.photos[di]; save(); note.textContent = 'The iPad is full, so the photo was not kept.'; return; }
            revealView();
          }, note),
          h('button', { class: 'btn primary big', onclick: () => { if (!last) { st.tab++; st.focus = 0; save(); revealView(); top(); return; } finishRound(); } }, last ? 'We agree. Done ›' : 'Next: ' + st.players[ds[st.tab + 1]].name + ' ›')));
      }
      function finishRound() {
        const ds = drawers();
        const got = ds.reduce((a, i) => a + st.ticks[i].flat().filter(Boolean).length, 0);
        const max = ds.length * st.pic.length * 4;
        const photos = ds.map((i) => (st.photos || {})[i]).filter(Boolean);
        st.log = st.log.filter((x) => x.round !== st.round).concat([{ round: st.round, by: describer(), got, max, level: st.level, pic: st.pic, n: st.n, photos }]);
        st.phase = 'summary';
        st.boxNote = '';
        if (st.level === 'own') keepInBox(photos);
        save(); TD.sound('chime'); go();
      }
      // Make your own: the picture goes into the picture box (or updates its entry when Change ticks comes back here).
      // A picture taken from the box and not changed is not stored twice.
      function boxKey() { if (!st.gid) st.gid = Date.now().toString(36); return st.gid + '-' + st.round; }
      function keepInBox(photos) {
        const d = st.players[describer()];
        let box = getBox();
        const b = st.build || {};
        const src = b.fromKey ? box.find((x) => x.key === b.fromKey) : null;
        const same = src && JSON.stringify(src.pic) === JSON.stringify(st.pic) && src.n === st.n;
        const key = same ? src.key : boxKey();
        let e = box.find((x) => x.key === key);
        if (!e) { e = { key, pic: st.pic.map((s) => Object.assign({}, s)), n: st.n, by: d.name, color: d.color, title: nameIdeas(st.pic, d.name)[0], date: Date.now(), photos: [] }; box.push(e); }
        else { box = box.filter((x) => x !== e).concat([e]); }
        if (photos.length) e.photos = photos.concat((e.photos || []).filter((u) => !photos.includes(u))).slice(0, 3);
        st.boxKeyNow = key;
        if (putBox(box)) st.boxNote = 'The iPad was full, so the oldest photos were taken out of the box.';
      }
      function renameBox(title) {
        const box = getBox(), e = box.find((x) => x.key === st.boxKeyNow);
        if (!e) return;
        e.title = title; putBox(box);
      }
      // Name the picture for the box: three ideas, or spell your own on the on-screen keyboard (as Story Chain and
      // Creature Lab do). The first idea is already saved, so naming is optional.
      function namePicker(d) {
        const e = getBox().find((x) => x.key === st.boxKeyNow);
        const wrap = h('div', { class: 'mt' });
        if (!e) return wrap;
        const ideas = nameIdeas(e.pic, d.name);
        let picked = e.title || ideas[0];
        let typed = ideas.includes(picked) ? '' : picked;
        const list = h('div', { class: 'dd-names' });
        const kbw = h('div', { class: typed ? '' : 'hidden' });
        const drawList = () => {
          TD.clear(list);
          ideas.forEach((nm) => list.appendChild(h('button', { class: picked === nm ? 'on' : '', onclick: () => { picked = nm; renameBox(nm); TD.sound('tap'); drawList(); } }, nm)));
          list.appendChild(h('button', { class: typed && picked === typed ? 'on' : '', onclick: () => { kbw.classList.remove('hidden'); if (typed) { picked = typed; renameBox(typed); drawList(); } } }, '✏️ ' + (typed || 'Spell our own name')));
        };
        kbw.appendChild(keyboard(typed, 24, (v) => { typed = v.trim(); if (typed) { picked = typed; renameBox(typed); } else if (!ideas.includes(picked)) { picked = ideas[0]; renameBox(picked); } if (list.childNodes.length) drawList(); }));
        drawList();
        wrap.appendChild(h('p', { style: 'font-weight:800;margin:0' }, '📦 Kept in the picture box. Its name:'));
        wrap.appendChild(list);
        wrap.appendChild(kbw);
        if (st.boxNote) wrap.appendChild(h('p', { class: 'small muted' }, st.boxNote));
        return wrap;
      }
      function keyboard(initial, max, onChange) {
        let val = initial || '';
        const out = h('div', { class: 'kb-out' });
        const paint = (quiet) => { out.textContent = val || ' '; if (!quiet) onChange(val); };
        const key = (label, fn, cls) => h('button', { class: cls || '', onclick: () => { fn(); TD.sound('tap'); paint(); } }, label);
        const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, ri) => h('div', { class: 'kb-row' },
          r.split('').map((ch) => key(ch, () => { if (val.length < max) { const prev = val.slice(-1); val += (!val || prev === ' ' || prev === '-') ? ch : ch.toLowerCase(); } })),
          ri === 2 ? key('⌫', () => { val = val.slice(0, -1); }, 'm') : null));
        rows.push(h('div', { class: 'kb-row' }, key('space', () => { if (val && val.length < max && val.slice(-1) !== ' ') val += ' '; }, 'w'), key('-', () => { if (val && val.length < max) val += '-'; }, ''), key('Clear', () => { val = ''; }, 'm')));
        const el = h('div', { class: 'kb' }, out, rows);
        paint(true);
        return el;
      }
      // "📷 Photo": a label around a file input, so one tap opens the camera (or the photo library) on the iPad.
      function photoButton(label, onUrl, note) {
        const inp = h('input', { type: 'file', accept: 'image/*', class: 'dd-photo-in', 'aria-label': 'Take a photo of the drawing' });
        inp.setAttribute('capture', 'environment');
        inp.addEventListener('change', () => {
          const f = inp.files && inp.files[0];
          if (!f) return;
          shrinkPhoto(f).then((u) => { if (alive) onUrl(u); }, () => { if (note) note.textContent = 'That photo did not open. Try again.'; });
        });
        return h('label', { class: 'btn dd-photo-btn' }, label, inp);
      }

      // ---------- the picture box ----------
      function boxView() {
        anim++; stop(); TD.clear(root); top(); dropOffer();
        const box = getBox().slice().reverse();
        const wrap = h('div', { class: 'card', 'data-menu': '' }, h('h2', null, '📦 Picture box'),
          h('p', { class: 'muted', style: 'margin-top:0' }, 'Pictures you made in Make your own. Tap one to see it big.'));
        if (!box.length) wrap.appendChild(h('p', null, 'Nothing here yet. Play Make your own to fill it.'));
        wrap.appendChild(h('div', { class: 'dd-boxgrid' }, box.map((x) => h('button', { class: 'dd-boxcard', onclick: () => showBox(x.key) },
          svgEl(picSvg(x.pic, x.n || 3, { grid: 'faint', label: TD.esc(x.title || 'A picture') })),
          h('b', null, x.title || nameIdeas(x.pic, x.by || 'Our')[0]),
          h('small', { style: x.color ? 'color:' + x.color : '' }, (x.by ? 'by ' + x.by : '') + (x.date ? ' · ' + fmtDate(x.date) : '') + (x.photos && x.photos.length ? ' · 📷' : ''))))));
        wrap.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: home }, '‹ Back')));
        root.appendChild(wrap);
      }
      // One picture, big: to show someone. Photos of the drawings sit beside it.
      function showBox(key) {
        anim++; stop(); TD.clear(root); top(); dropOffer();
        const box = getBox(), x = box.find((e) => e.key === key);
        if (!x) { boxView(); return; }
        const del = h('button', { class: 'btn ghost', onclick: (ev) => {
          const b = ev.currentTarget;
          if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Sure? Take it out'; return; }
          putBox(getBox().filter((e) => e.key !== key)); boxView();
        } }, '🗑️ Take it out');
        root.appendChild(h('div', { class: 'card center', 'data-menu': '' },
          h('h2', { style: 'margin-bottom:2px' }, x.title || nameIdeas(x.pic, x.by || 'Our')[0]),
          h('p', { style: 'margin-top:0;font-weight:800;' + (x.color ? 'color:' + x.color : '') }, (x.by ? 'Made by ' + x.by : '') + (x.date ? ' · ' + fmtDate(x.date) : '')),
          h('div', { class: 'dd-show' + (x.photos && x.photos.length ? ' two' : '') }, svgEl(picSvg(x.pic, x.n || 3, { nums: true, grid: true, label: TD.esc(x.title || 'A picture') })), (x.photos || []).map((u) => h('img', { class: 'dd-photo', src: u, alt: 'Photo of a drawing' }))),
          h('p', { class: 'small muted' }, 'The numbers show the order the shapes were put in.'),
          h('div', { class: 'row center mt' }, h('button', { class: 'btn primary', onclick: boxView }, '‹ The box'), del)));
      }
      function logCard() {
        return h('div', { class: 'card mt' }, h('h3', null, 'Pictures so far'), h('ul', { class: 'dd-log' }, st.log.map((x) => h('li', null,
          h('span', { style: 'color:' + st.players[x.by].color }, st.players[x.by].name + ' described'), h('span', null, x.got + ' of ' + x.max + ' ticks')))));
      }
      function summaryView() {
        TD.clear(root); top();
        const x = st.log[st.log.length - 1];
        const d = st.players[x.by];
        const my = ++anim;
        // The secret picture again: its shapes land one by one, in the order they were made (Make your own) or
        // numbered (other levels), so the table sees the order next to their drawings.
        const pw = svgEl(picSvg(x.pic, x.n, { nums: true, grid: 'faint', label: 'The secret picture, shape by shape' }));
        const shapes = Array.from(pw.querySelectorAll('[data-i]'));
        const still = TD.fx.still();
        if (!still) shapes.forEach((g) => { g.style.opacity = '0'; });
        const card = h('div', { class: 'card center' },
          h('h2', null, '✓ ', h('span', { class: 'dd-sum' }, '0'), ' of ' + x.max + ' ticks'),
          h('p', null, 'from ', h('b', { style: 'color:' + d.color }, d.name + '’s'), ' description.'),
          h('div', { class: 'dd-sumpic' }, pw, (x.photos || []).map((u) => h('img', { class: 'dd-photo', src: u, alt: 'Photo of a drawing' }))),
          h('p', { class: 'small muted', style: 'margin:4px 0 0' }, st.level === 'own' ? 'The numbers show the order ' + d.name + ' put the shapes in.' : 'Which shape did ' + d.name + ' describe first?'),
          h('div', { class: 'dd-ex' }, '💬 Talk first: which word helped the most? Where did a word mean two things?'));
        card.addEventListener('click', settle);
        root.appendChild(card);
        if (st.level === 'own') card.appendChild(namePicker(d));
        root.appendChild(logCard());
        TD.fx.count(root.querySelector('.dd-sum'), 0, x.got, { duration: 0.6 });
        if (!still) (async () => {
          const gap = Math.min(250, 1800 / Math.max(1, shapes.length));
          const s0 = settles;
          for (const g of shapes) {
            if (my !== anim || !g.isConnected || s0 !== settles) break;
            TD.fx.land(g, { sound: 'place' });
            await pause(gap);
          }
          shapes.forEach((g) => { if (my !== anim || g.style.opacity === '0') g.style.opacity = '1'; });
        })();
        const more = st.round + 1 < st.total;
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { st.phase = 'reveal'; st.log.pop(); save(); go(); } }, '‹ Change ticks'),
          h('button', { class: 'btn primary big', onclick: () => {
            if (more) { st.round++; st.phase = 'ready'; st.pic = null; save(); go(); return; }
            endGame();
          } }, more ? 'Next picture ›' : 'Finish ›')));
      }
      function endGame() {
        const got = st.log.reduce((a, x) => a + x.got, 0), max = st.log.reduce((a, x) => a + x.max, 0);
        const done = st;
        again++;
        st = null; TD.store.del('describedraw:game');
        TD.clear(root); top();
        const best = done.log.reduce((a, x) => (!a || x.got / x.max > a.got / a.max ? x : a), null);
        const bestLine = best && done.log.length > 1 ? ' Most ticks: ' + done.players[best.by].name + '’s description, ✓ ' + best.got + ' of ' + best.max + '.' : '';
        root.appendChild(h('div', { class: 'card center' }, h('h2', null, 'Together: ✓ ' + got + ' of ' + max + ' ticks'),
          h('ul', { class: 'dd-endlog' }, done.log.map((x) => h('li', null,
            svgEl(picSvg(x.pic, x.n, { grid: 'faint', label: 'The picture ' + done.players[x.by].name + ' described' })).firstChild,
            (x.photos || []).slice(0, 1).map((u) => h('img', { src: u, alt: 'Photo of a drawing' })),
            h('span', { class: 'who', style: 'color:' + done.players[x.by].color }, done.players[x.by].name + ' described'), h('span', null, '✓ ' + x.got + ' of ' + x.max)))),
          done.level === 'own' ? h('p', { class: 'small muted mt' }, '📦 These pictures are in the picture box on the first screen.') : null,
          h('p', { class: 'small muted mt' }, 'Next time, try to beat ' + got + ', or move up a level.'),
          h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big', onclick: () => setup(done.level) }, 'Play again'), h('button', { class: 'btn ghost', onclick: home }, 'Levels'))));
        TD.gameOver({ title: '✓ ' + got + ' of ' + max + ' ticks together', sub: done.log.length + ' 🖼️ picture' + (done.log.length === 1 ? '' : 's') + ', ' + LEVELS.find((l) => l.id === done.level).name + ' level.' + bestLine + ' Beat ' + got + ' next time to win together.', color: '#1f4e5f' });
      }

      // ---------- Make your own: build the picture ----------
      function buildView(keep) {
        const y = window.scrollY;
        TD.clear(root);
        const d = st.players[describer()], b = st.build;
        const banner = TD.turnBanner();
        banner.set(d, '🙈 ' + d.name + ' builds a picture');
        root.appendChild(banner);
        if (b.picking) { boxPicker(d, b); window.scrollTo(0, 0); return; }
        const count = st.pic.length;
        const msg = h('div', { class: 'dd-msg' });
        root.appendChild(h('div', { class: 'dd-status', style: 'color:' + d.color }, d.name + ': ' + (count < 3 ? 'pick a shape, colour and size. Then tap a square.' : 'add more shapes, or tap Done.') + ' 🔷 ' + count + ' shapes (3 to 7).'));
        const pal = h('div');
        const seg = (items, cur, set) => h('div', { class: 'dd-pal' }, items.map(([v, label]) => h('button', { class: v === cur ? 'on' : '', onclick: () => { set(v); save(); TD.sound('tap'); buildView(true); }, 'aria-label': typeof label === 'string' ? label : String(v) }, typeof label === 'string' ? label : label)));
        // Shapes, with the eraser at the end of the same row; colours and size share the next row. The grid size was
        // picked in front of everyone on the Ready screen.
        pal.appendChild(h('div', { class: 'dd-pal' }, SHAPES.map((s) => h('button', { class: s === b.shape && b.mode !== 'remove' ? 'on' : '', 'aria-label': s, onclick: () => { b.shape = s; b.d = 0; b.mode = 'add'; save(); buildView(true); }, html: iconSvg(s, b.col, 0) })),
          h('button', { class: b.mode === 'remove' ? 'on' : '', 'aria-label': 'Remove a shape', onclick: () => { b.mode = b.mode === 'remove' ? 'add' : 'remove'; save(); TD.sound('tap'); buildView(true); } }, '🧽', h('span', { class: 'wd' }, ' Remove'))));
        pal.appendChild(h('div', { class: 'dd-pal' }, COLNAMES.map((c) => h('button', { class: c === b.col ? 'on' : '', 'aria-label': c, onclick: () => { b.col = c; b.mode = 'add'; save(); buildView(true); } }, h('span', { class: 'sw', style: 'background:' + COLS[c] }), h('span', { class: 'wd' }, c))),
          [[true, 'Big'], [false, 'Small']].map(([v, l]) => h('button', { class: v === b.big ? 'on' : '', 'aria-label': l, onclick: () => { b.big = v; b.mode = 'add'; save(); TD.sound('tap'); buildView(true); } }, l))));
        if (DIRS[b.shape]) pal.appendChild(seg(DIRS[b.shape].map((w, i) => [i, b.shape === 'triangle' ? '▲▼◀▶'[i] + ' ' + w : w]), b.d, (v) => { b.d = v; b.mode = 'add'; }));
        if (b.mode === 'remove') msg.textContent = 'Tap a shape to take it off.';
        st.n = b.n;
        const board = svgEl(picSvg(st.pic, b.n, { cells: true, label: 'Your picture. Tap a square.' }));
        board.addEventListener('click', (e) => {
          settle();
          const cell = e.target.closest && e.target.closest('[data-cell]');
          if (!cell) return;
          const [r, c] = cell.getAttribute('data-cell').split(',').map(Number);
          const here = st.pic.filter((s) => s.r === r && s.c === c);
          // Not allowed: the shape already there gives a small shake, and the line says why.
          const no = (text) => {
            msg.textContent = text; TD.sound('nope');
            const el = here.length ? board.querySelector('[data-i="' + st.pic.indexOf(here[here.length - 1]) + '"]') : null;
            if (el) TD.fx.shake(el);
          };
          if (b.mode === 'remove') {
            if (!here.length) { msg.textContent = 'Nothing to remove there.'; return; }
            const k = st.pic.lastIndexOf(here[here.length - 1]);
            const gone = board.querySelector('[data-i="' + k + '"]');
            st.pic.splice(k, 1);
            save();
            // The shape fades off the grid, then the picture repaints.
            TD.fx.capture(gone, null, { sound: 'tap' }).then(() => { if (st && st.phase === 'build' && board.isConnected) buildView(true); });
            return;
          }
          if (st.pic.length >= 7) return no('7 shapes is the most.');
          if (here.length >= 2) return no('Two shapes per square at most.');
          if (here.length === 1 && (b.big || !here[0].big)) return no('To overlap, put a small shape on a big one.');
          st.pic.push({ s: b.shape, r, c, big: b.big, col: b.col, d: DIRS[b.shape] ? b.d : 0 });
          save(); buildView(true);
          const el = root.querySelector('.dd-builder [data-i="' + (st.pic.length - 1) + '"]');
          if (el) TD.fx.land(el, { sound: 'place' });
        });
        root.appendChild(h('div', { class: 'dd-builder' }, board, h('div', null, pal, msg)));
        // An empty grid offers a saved picture from the box (same grid size) where Take back will be.
        const saved = getBox().filter((x) => (x.n || 3) === b.n);
        root.appendChild(h('div', { class: 'row center dd-bar' },
          !count && saved.length ? h('button', { class: 'btn', onclick: () => { b.picking = true; save(); buildView(); } }, '📦 Use one from the box')
            : h('button', { class: 'btn ghost', disabled: !count, onclick: () => { st.pic.pop(); save(); TD.sound('tap'); buildView(true); } }, '↶ Take back'),
          h('button', { class: 'btn primary big', disabled: count < 3, onclick: () => { st.phase = 'describe'; save(); go(); } }, 'Done: describe it ›')));
        window.scrollTo(0, keep === true ? y : 0);
      }

      // Private, inside the build step: pick a picture from the box to describe again.
      function boxPicker(d, b) {
        const saved = getBox().filter((x) => (x.n || 3) === b.n).reverse();
        root.appendChild(h('div', { class: 'dd-status', style: 'color:' + d.color }, d.name + ': pick a picture to describe. You can change it after.'));
        root.appendChild(h('div', { class: 'dd-boxgrid' }, saved.map((x) => h('button', { class: 'dd-boxcard', onclick: () => {
          st.pic = x.pic.map((s) => Object.assign({}, s)); b.fromKey = x.key; b.picking = false; save(); TD.sound('place'); buildView();
        } }, svgEl(picSvg(x.pic, x.n || 3, { grid: 'faint' })), h('b', null, x.title || 'A picture'), h('small', null, x.by ? 'by ' + x.by : '')))));
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => { b.picking = false; save(); buildView(); } }, '‹ Build a new one')));
      }

      // Opened from a shelf of made things: show that picture big.
      const want = TD.store.get('describedraw:showMade', null);
      if (want != null) { TD.store.del('describedraw:showMade'); if (getBox().some((x) => x.key === want)) { showBox(want); } else home(); } else home();
      return () => {
        alive = false; stop(); settle(); document.querySelectorAll('.pass-cover').forEach((c) => c.remove());
        dropOffer(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
    },
  });
})();
