// games/turtlecode.js — Turtle Code: build a program from big tiles; a turtle walks it and draws on a grid.
// Levels: Try a quick one (guided) → Starter → Repeat → Fix the bug → Make your own (gallery, challenges).
// Family play: one player codes, the others tap where they think the turtle will stop before it runs.
// Saved: 'turtlecode:state' (players, coder, solved, work in progress), 'turtlecode:gallery' (her designs).
(function () {
  'use strict';
  const ID = 'turtlecode';

  // ---------- simulator (no DOM) ----------
  const TCS = (() => {
    const DX = [0, 1, 1, 1, 0, -1, -1, -1], DY = [-1, -1, 0, 1, 1, 1, 0, -1];
    const SIZE = 10; // 10 squares, points 0..10
    function parse(src) {
      const toks = src.replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').trim().split(/\s+/).filter(Boolean);
      let i = 0;
      function block() {
        const out = [];
        while (i < toks.length) {
          const t = toks[i++];
          if (t === ']') return out;
          if (/^\d+$/.test(t) && toks[i] === '[') { i++; out.push({ k: 'REP', n: +t, body: block() }); continue; }
          if (/^F\d$/.test(t)) out.push({ k: 'F', n: +t[1] });
          else if (/^C\d$/.test(t)) out.push({ k: 'C', c: +t[1] });
          else if (t.length === 1 && 'LRlrUD'.includes(t)) out.push({ k: t });
        }
        return out;
      }
      return block();
    }
    const fmt = (prog) => prog.map((it) => it.k === 'REP' ? it.n + '[' + fmt(it.body) + ']' : it.k === 'F' ? 'F' + it.n : it.k === 'C' ? 'C' + it.c : it.k).join(' ');
    const count = (prog) => prog.reduce((a, it) => a + 1 + (it.k === 'REP' ? count(it.body) : 0), 0);
    function flat(prog, out) {
      out = out || [];
      prog.forEach((it) => { out.push(it.k === 'REP' ? 'REP' + it.n : it.k === 'F' ? 'F' + it.n : it.k === 'C' ? 'C' : it.k); if (it.k === 'REP') flat(it.body, out); });
      return out;
    }
    const key = (x1, y1, x2, y2) => (x1 < x2 || (x1 === x2 && y1 < y2)) ? x1 + ',' + y1 + ',' + x2 + ',' + y2 : x2 + ',' + y2 + ',' + x1 + ',' + y1;
    // events: one per tile as it runs: { f (reading-order index), k, n, rep: [{f, i, n}], moves, x, y, h, pen, col, bump }
    function run(prog, start, maxEvents) {
      maxEvents = maxEvents || 600;
      let x = start[0], y = start[1], h = start[2], pen = true, col = 0;
      const events = [], segs = new Map(), loops = [];
      let stop = null;
      function exec(list, base) {
        let f = base;
        for (const it of list) {
          if (stop) return;
          const me = f, size = 1 + (it.k === 'REP' ? count(it.body) : 0);
          if (it.k === 'REP') {
            for (let i = 0; i < it.n && !stop; i++) {
              loops.push({ f: me, i: i + 1, n: it.n });
              events.push({ f: me, k: 'REP', rep: loops.map((l) => Object.assign({}, l)), moves: [], x, y, h, pen, col });
              exec(it.body, me + 1);
              loops.pop();
            }
          } else {
            const ev = { f: me, k: it.k, n: it.n, rep: loops.map((l) => Object.assign({}, l)), moves: [] };
            if (it.k === 'F') {
              for (let s = 0; s < it.n; s++) {
                const nx = x + DX[h], ny = y + DY[h];
                if (nx < 0 || ny < 0 || nx > SIZE || ny > SIZE) { ev.bump = true; stop = 'bump'; break; }
                ev.moves.push([x, y, nx, ny, pen, col]);
                if (pen) segs.set(key(x, y, nx, ny), col);
                x = nx; y = ny;
              }
            } else if (it.k === 'L') h = (h + 6) % 8;
            else if (it.k === 'R') h = (h + 2) % 8;
            else if (it.k === 'l') h = (h + 7) % 8;
            else if (it.k === 'r') h = (h + 1) % 8;
            else if (it.k === 'U') pen = false;
            else if (it.k === 'D') pen = true;
            else if (it.k === 'C') col = it.c;
            Object.assign(ev, { x, y, h, pen, col });
            events.push(ev);
            if (events.length > maxEvents) stop = 'long';
          }
          f += size;
        }
      }
      exec(prog, 0);
      return { events, segs, end: [x, y, h], stop };
    }
    function compare(segs, target) {
      const missing = [], extra = [];
      target.forEach((k) => { if (!segs.has(k)) missing.push(k); });
      segs.forEach((_, k) => { if (!target.has(k)) extra.push(k); });
      return { missing, extra, match: !missing.length && !extra.length };
    }
    return { parse, fmt, count, flat, run, compare, key, SIZE };
  })();

  // ---------- puzzles ----------
  // start: [x, y, heading]; heading 0 = up, 2 = right, 4 = down, 6 = left (1, 3, 5, 7 are the slants).
  const MOVE = ['F1', 'F2', 'F3', 'L', 'R'];
  const PEN = ['U', 'D'];
  const LEVELS = [
    { id: 'starter', icon: '🐢', title: 'Starter', what: 'Match the dashed lines. Tiles one by one.', puzzles: [
      { id: 's1', name: 'A straight line', start: [5, 7, 0], sol: 'F3', tiles: MOVE, tip: 'Which Forward tile goes the right number of squares?' },
      { id: 's2', name: 'A corner', start: [3, 7, 0], sol: 'F3 R F3', tiles: MOVE, tip: 'Go up first. Then which way does the turtle turn?' },
      { id: 's3', name: 'An L', start: [3, 3, 4], sol: 'F3 L F2', tiles: MOVE, tip: 'The turtle faces down. Is its left the same as your left?' },
      { id: 's4', name: 'A cup', start: [3, 4, 4], sol: 'F3 L F3 L F3', tiles: MOVE, tip: 'Count the squares on each side of the cup.' },
      { id: 's5', name: 'A square', start: [4, 6, 0], sol: 'F2 R F2 R F2 R F2', tiles: MOVE, tip: 'What do you do at every corner?' },
      { id: 's6', name: 'A staircase', start: [2, 8, 0], sol: 'F1 R F1 L F1 R F1 L F1 R F1', tiles: MOVE, tip: 'Say each step out loud: up, turn, along, turn…' },
      { id: 's7', name: 'A dashed line', start: [1, 5, 2], sol: 'F2 U F1 D F2 U F1 D F2', tiles: MOVE.concat(PEN), tip: 'Lift the pen to walk without drawing. Then put it down again.' },
      { id: 's8', name: 'A flag', start: [3, 8, 0], sol: 'F3 F2 R F2 R F1 R F2', tiles: MOVE.concat(PEN, ['C']), tip: 'Draw the pole first. A Colour tile can make the flag bright.' },
    ] },
    { id: 'repeat', icon: '🔁', title: 'Repeat', what: 'Same pictures, fewer tiles. Can you reach the fewest?', puzzles: [
      { id: 'r1', name: 'Square in 3 tiles', start: [4, 6, 0], sol: '4[F2 R]', tiles: MOVE.concat(['REP']), tip: 'The square was Forward, Right, four times. What tile says "four times"?' },
      { id: 'r2', name: 'Short stairs', start: [2, 8, 0], sol: '3[F1 R F1 L]', tiles: MOVE.concat(['REP']), tip: 'Which part of the staircase happens again and again?' },
      { id: 'r3', name: 'A plus star', start: [5, 5, 0], sol: '4[F2 R R F2 R]', tiles: MOVE.concat(['REP']), tip: 'Draw one arm and walk back. How do you turn all the way around?' },
      { id: 'r4', name: 'A window', start: [5, 5, 0], sol: '4[4[F2 R] R]', tiles: MOVE.concat(['REP']), tip: 'A window is four small squares. Can a Repeat go inside a Repeat?' },
      { id: 'r5', name: 'A zigzag', start: [1, 6, 2], sol: 'l 4[F1 R F1 L]', tiles: MOVE.concat(['l', 'r', 'REP']), tip: 'Tilt makes half a turn, so the turtle walks on a slant.' },
      { id: 'r6', name: 'A row of houses', start: [2, 7, 0], sol: '3[F2 r F1 R F1 r F2 L L] L F3 F3', tiles: MOVE.concat(['l', 'r', 'REP', 'U', 'D', 'C']), tip: 'Code one house first. Where must the turtle stand to start the next one?' },
      { id: 'r7', name: 'A sparkle', start: [5, 5, 0], sol: '8[F2 R R F2 r]', tiles: MOVE.concat(['l', 'r', 'REP']), tip: 'Out and back is one arm. How much do you turn before the next arm?' },
    ] },
    { id: 'debug', icon: '🐞', title: 'Fix the bug', what: 'The program is broken. Find the bug and fix it.', puzzles: [
      { id: 'd1', name: 'Wonky square', of: 's5', bug: 'F2 R F2 L F2 R F2' },
      { id: 'd2', name: 'Open square', of: 'r1', bug: '3[F2 R]' },
      { id: 'd3', name: 'Back-to-front L', of: 's3', bug: 'F3 R F2' },
      { id: 'd4', name: 'Stairs going round', of: 'r2', bug: '3[F1 R F1 R]' },
      { id: 'd5', name: 'Dashes gone wrong', of: 's7', bug: 'F2 U F1 F2 U F1 D F2' },
      { id: 'd6', name: 'Star in a muddle', of: 'r3', bug: '4[F2 R F2 R]' },
      { id: 'd7', name: 'Zigzag into the edge', of: 'r5', bug: 'r 4[F1 R F1 L]' },
      { id: 'd8', name: 'Houses on the run', of: 'r6', bug: '3[F2 r F1 R F1 r F2 L] L F3 F3' },
    ] },
  ];
  const ALL = {};
  LEVELS.forEach((L) => L.puzzles.forEach((p) => { p.level = L.id; ALL[p.id] = p; }));
  LEVELS[2].puzzles.forEach((p) => { const o = ALL[p.of]; p.start = o.start; p.sol = o.sol; p.tiles = o.tiles; p.tip = 'Press Steps. Watch which tile makes the turtle leave the dashed line.'; });
  Object.values(ALL).forEach((p) => { p.fewest = TCS.count(TCS.parse(p.sol)); p.target = new Set(TCS.run(TCS.parse(p.sol), p.start).segs.keys()); });
  const QUICK = { id: 'q', name: 'Your first program', start: [3, 7, 0], sol: 'F3 R F2', tiles: MOVE, level: 'quick' };
  QUICK.fewest = 3; QUICK.target = new Set(TCS.run(TCS.parse(QUICK.sol), QUICK.start).segs.keys());
  const ALL_TILES = ['F1', 'F2', 'F3', 'L', 'R', 'l', 'r', 'U', 'D', 'C', 'REP'];

  const PENS = ['#1f4e5f', '#e4572e', '#2a9d8f', '#7b5ea7', '#d99a00', '#3a86ff'];
  const PEN_NAMES = ['Dark', 'Orange', 'Green', 'Purple', 'Gold', 'Blue'];
  const WORD = { F: 'Forward', L: 'Left', R: 'Right', l: 'Tilt', r: 'Tilt', U: 'Lift', D: 'Draw', C: 'Colour', REP: 'Repeat' };
  // The palette says which way a Tilt goes; the strip keeps the short word and the arrow.
  const PAL_WORD = Object.assign({}, WORD, { l: 'Tilt left', r: 'Tilt right' });
  const SAY = { F: (n) => 'Forward ' + n, L: () => 'Turn left', R: () => 'Turn right', l: () => 'Tilt left (half a turn)', r: () => 'Tilt right (half a turn)',
    U: () => 'Lift the pen', D: () => 'Put the pen down', C: () => 'Change colour', REP: (n) => 'Repeat ' + n + ' times' };
  const IDEAS = [
    ['🏠', 'A house with a door'], ['🪜', 'Stairs that go up and then down'], ['🔤', 'The first letter of your name'],
    ['🪟', 'A window with four panes'], ['🐍', 'A snake that zigzags'], ['🏰', 'A castle wall with towers'],
    ['🚂', 'A train: boxes in a row'], ['⭐', 'A star with eight points'], ['🌀', 'A square inside a square'],
    ['🧱', 'A wall of bricks'], ['🌵', 'A cactus with two arms'], ['🏁', 'A checked flag'],
  ];
  const NAMES = ['Castle', 'Rocket', 'Robot', 'Maze', 'Snake', 'Tower', 'Garden', 'Train', 'Star', 'Bridge', 'Kite', 'Palace'];

  // ---------- drawing helpers (strings, so the rule book can use them too) ----------
  function tileIcon(k, c) {
    const s = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
    if (k === 'F') return `<svg viewBox="0 0 24 24" ${s}><path d="M12 21V5M6 11l6-6 6 6"/></svg>`;
    if (k === 'L') return `<svg viewBox="0 0 24 24" ${s}><path d="M18 21v-8a5 5 0 0 0-5-5H5M9 4 5 8l4 4"/></svg>`;
    if (k === 'R') return `<svg viewBox="0 0 24 24" ${s}><path d="M6 21v-8a5 5 0 0 1 5-5h8M15 4l4 4-4 4"/></svg>`;
    if (k === 'l') return `<svg viewBox="0 0 24 24" ${s}><path d="M18 20 7 9M7 16V9h7"/></svg>`;
    if (k === 'r') return `<svg viewBox="0 0 24 24" ${s}><path d="M6 20 17 9M10 9h7v7"/></svg>`;
    if (k === 'U') return `<svg viewBox="0 0 24 24" ${s}><path d="M9 14 17 6l2 2-8 8H9z" fill="currentColor" fill-opacity=".2"/><path d="M3 22h18" stroke-dasharray="2 3"/><path d="M6 13V7m-2 2 2-2 2 2"/></svg>`;
    if (k === 'D') return `<svg viewBox="0 0 24 24" ${s}><path d="M7 19 17 9l2 2-10 10H7z" fill="currentColor" fill-opacity=".2"/><path d="M2 22h8"/></svg>`;
    if (k === 'C') return `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="${c || '#e4572e'}" stroke="#23303a" stroke-width="2"/><circle cx="9" cy="9" r="2.2" fill="#fff" opacity=".55"/></svg>`;
    if (k === 'REP') return `<svg viewBox="0 0 24 24" ${s}><path d="M20 11a8 8 0 1 0-2.3 6M20 4v7h-7"/></svg>`;
    return '';
  }
  const TURTLE = `<g class="tc-t-body">
      <ellipse cx="-.25" cy="-.2" rx=".11" ry=".08" fill="#86c9a8"/><ellipse cx=".25" cy="-.2" rx=".11" ry=".08" fill="#86c9a8"/>
      <ellipse cx="-.25" cy=".22" rx=".11" ry=".08" fill="#86c9a8"/><ellipse cx=".25" cy=".22" rx=".11" ry=".08" fill="#86c9a8"/>
      <path d="M-.05 .32 0 .44 .05 .32z" fill="#86c9a8"/>
      <circle cx="0" cy="-.42" r=".13" fill="#86c9a8" stroke="#2f6b55" stroke-width=".03"/>
      <circle cx="-.05" cy="-.46" r=".022" fill="#23303a"/><circle cx=".05" cy="-.46" r=".022" fill="#23303a"/>
      <ellipse cx="0" cy="0" rx=".3" ry=".34" fill="#2a9d8f" stroke="#17675d" stroke-width=".04"/>
      <path d="M0-.17.13-.08V.09L0 .18-.13.09V-.08z" fill="#3fb5a6" stroke="#9bdcd2" stroke-width=".025"/>
    </g>`;
  // A small static picture of a puzzle: dashed target (optional), drawn lines, the turtle at the start.
  function pictureSvg(o) {
    const pad = 0.7, V = TCS.SIZE + 2 * pad;
    let s = `<svg viewBox="${-pad} ${-pad} ${V} ${V}" ${o.attrs || ''}>`;
    s += `<rect x="${-pad + .1}" y="${-pad + .1}" width="${V - .2}" height="${V - .2}" rx=".5" fill="#fffdf6" stroke="#e4dccd" stroke-width=".08"/>`;
    for (let i = 0; i <= TCS.SIZE; i++) s += `<path d="M${i} 0V${TCS.SIZE}M0 ${i}H${TCS.SIZE}" stroke="${i % 5 ? '#efe7d6' : '#e2d6bf'}" stroke-width=".04"/>`;
    if (o.target) o.target.forEach((k) => { const [a, b, c, d] = k.split(',').map(Number); s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#9fb7c0" stroke-width=".2" stroke-linecap="round" stroke-dasharray=".26 .2"/>`; });
    if (o.segs) o.segs.forEach((col, k) => { const [a, b, c, d] = k.split(',').map(Number); s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${PENS[col] || PENS[0]}" stroke-width=".22" stroke-linecap="round"/>`; });
    if (o.start) s += `<g transform="translate(${o.start[0]} ${o.start[1]}) rotate(${o.start[2] * 45}) scale(${o.small ? 1.3 : 1})" opacity="${o.ghost ? .55 : 1}">${TURTLE}</g>`;
    return s + '</svg>';
  }

  // A bold gallery picture: no grid, thick lines, cropped to the drawing plus one square.
  function boundsOf(pts) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    if (!isFinite(x0)) { x0 = y0 = 0; x1 = y1 = TCS.SIZE; }
    // square view, centred on the drawing, one square of margin
    const side = Math.max(x1 - x0, y1 - y0, 2) + 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return { x: cx - side / 2, y: cy - side / 2, side };
  }
  function galleryPic(d, attrs) {
    const res = TCS.run(TCS.parse(d.prog), d.start);
    const pts = [];
    res.segs.forEach((_, k) => { const [a, b, c, e] = k.split(',').map(Number); pts.push([a, b], [c, e]); });
    const B = boundsOf(pts), sw = Math.max(0.3, B.side * 0.045);
    let s = `<svg viewBox="${B.x} ${B.y} ${B.side} ${B.side}" ${attrs || ''}>`;
    s += `<rect x="${B.x}" y="${B.y}" width="${B.side}" height="${B.side}" rx="${B.side * 0.06}" fill="#fffdf6"/>`;
    res.segs.forEach((col, k) => { const [a, b, c, e] = k.split(',').map(Number); s += `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" stroke="${PENS[col] || PENS[0]}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round"/>`; });
    return s + '</svg>';
  }
  // A saved design's date: new ones keep t (ms); old ones have a base-36 time as their id.
  const designTime = (d) => {
    if (d.t) return d.t;
    const ms = parseInt(String(d.id), 36);
    return ms > 1.5e12 && ms < 4e12 ? ms : undefined;
  };
  // Name ideas from the drawing idea she picked ("🧱 A wall of bricks" gives "Wall of bricks").
  function ideaName(idea, by) {
    if (!idea) return '';
    let t = idea.replace(/^✏️ Changing /, '');
    if (t !== idea) return t.slice(0, 24);
    t = t.replace(/^[^A-Za-z]+/, '').replace(/^(a|an|the) /i, '');
    if (/letter of your name/i.test(t)) return 'Letter ' + ((by || 'A')[0] || 'A').toUpperCase();
    t = t.split(':')[0].split(' that ')[0];
    if (t.length > 24) t = t.split(' with ')[0];
    return (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 24);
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

  // ---------- rule book picture: a program strip and what it draws ----------
  const RULES_SVG = (() => {
    const sq = TCS.run(TCS.parse('4[F2 R]'), [6, 7, 0]);
    let tiles = '';
    const tile = (x, k, num, label, col) => `<g transform="translate(${x} 28)"><rect width="62" height="60" rx="10" fill="${col}" stroke="#23303a" stroke-width="2"/>`
      + tileIcon(k).replace('<svg ', '<svg x="19" y="8" width="24" height="24" style="color:#23303a" ')
      + (num ? `<text x="54" y="20" text-anchor="end" font-size="14" font-weight="900" fill="#23303a">${num}</text>` : '')
      + `<text x="31" y="50" text-anchor="middle" font-size="11" font-weight="800" fill="#23303a">${label}</text></g>`;
    tiles += `<rect x="4" y="20" width="160" height="76" rx="12" fill="#e3f4ea" stroke="#2a9d8f" stroke-width="2.5"/>`;
    tiles += `<text x="14" y="14" font-size="12" font-weight="800" fill="#17675d">Repeat 4 times:</text>`;
    tiles += tile(14, 'F', '2', 'Forward', '#d8ecf2');
    tiles += tile(92, 'R', '', 'Right', '#fbe9b9');
    let grid = '';
    for (let i = 0; i <= 4; i++) grid += `<path d="M${i * 24} 0V96M0 ${i * 24}H96" stroke="#e7dfcd" stroke-width="1.5"/>`;
    let lines = '';
    sq.segs.forEach((c, k) => { const [a, b, cc, d] = k.split(',').map(Number); lines += `<line x1="${(a - 5) * 24}" y1="${(b - 4) * 24}" x2="${(cc - 5) * 24}" y2="${(d - 4) * 24}" stroke="#1f4e5f" stroke-width="5" stroke-linecap="round"/>`; });
    const turtle = `<g transform="translate(24 72) scale(22)">${TURTLE}</g>`;
    return `<svg class="rd-turtlecode" viewBox="0 0 330 130" width="330" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="Repeat 4 times: Forward 2, Right. The turtle draws a square.">
      ${tiles}
      <text x="172" y="66" font-size="26" fill="#5c6670">→</text>
      <g transform="translate(212 16)"><rect x="-8" y="-8" width="112" height="112" rx="10" fill="#fffdf6" stroke="#e4dccd" stroke-width="2"/>${grid}${lines}${turtle}</g>
    </svg>`;
  })();

  TD.register({
    id: ID,
    title: 'Turtle Code',
    icon: '🐢',
    kind: 'board',
    coop: true,
    players: '1–3',
    time: '15–40 min',
    blurb: 'Build a program from big tiles. The turtle walks it and draws. Match the picture, fix bugs, make your own.',
    // Saved designs, for a shelf of everything made on the train. Reads the gallery straight from storage.
    made: () => (TD.store.get(ID + ':gallery', []) || []).map((d) => ({
      key: String(d.id), title: d.name, by: d.by, date: designTime(d),
      svg: galleryPic(d, 'xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + TD.esc(d.name) + '"'),
    })).reverse(),
    skills: ['logic', 'creativity', 'teamwork'],
    coach: [
      'Point to where the turtle is. Which way is it facing?',
      'Stand up in your head and turn like the turtle. Is that its left or its right?',
      'Which part of the picture happens more than once? Could a Repeat do it?',
      'Run it with Steps. Which tile is the first one that goes wrong?',
      'Before you run it: where do you think the turtle will stop?',
      'Can you do it with one tile fewer?',
    ],
    debrief: [
      'Which program was the hardest to get right? What fixed it?',
      'How did a Repeat make a program shorter?',
      'When the turtle faced down, how did you work out its left and right?',
      'Who guessed where the turtle would stop? How did you work it out?',
      'What would you draw next if you had one more tile?',
    ],
    rules: `
    <h3>Goal</h3>
    <p class="goal">Build a program from tiles so the turtle draws the dashed picture.</p>
    <h3>Setting up</h3>
    <p>Sit side by side so everyone sees the iPad. One player codes. The others guess.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap tiles, or drag them, into the program strip.</li>
      <li>Say out loud what the turtle will do.</li>
      <li>The others tap the board where they think it stops.</li>
      <li>Tap <b>Run</b>. Watch the turtle walk and draw.</li>
      <li>Wrong? Tap <b>Steps</b> to go one tile at a time. Fix it.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">The drawing matches the dashed lines. Then try the fewest tiles.</p>
    <h3>Picture</h3>
    ${RULES_SVG}
    <p class="small">Repeat 4 times: Forward 2, then turn Right. That makes a square with 3 tiles.</p>
    <hr>
    <h3>The tiles</h3>
    <ul>
      <li><b>Forward 1, 2, 3</b>: walk that many squares and draw.</li>
      <li><b>Left</b> and <b>Right</b>: turn a quarter turn. It is the turtle's left, not yours.</li>
      <li><b>Tilt left</b> and <b>Tilt right</b>: half of a turn, to walk on a slant.</li>
      <li><b>Lift</b> and <b>Draw</b>: lift the pen to walk without a line. Draw puts it down.</li>
      <li><b>Colour</b>: change the pen colour. Tap the tile in the strip to pick a colour.</li>
      <li><b>Repeat</b>: do the tiles inside it again. A new Repeat does it 2 times. Tap − or + to change it. Later, tap the Repeat tile in the strip to change it again.</li>
    </ul>
    <h3>Changing the program</h3>
    <ul>
      <li>Tap a tile in the strip. You can take it out, swap it, or add tiles after it.</li>
      <li><b>↶ Take back</b> undoes your last change. <b>Clear</b> empties the strip.</li>
      <li>Drop a dragged tile on a tile in the strip to put it just after that one.</li>
      <li>While the turtle walks, <b>⏩ Skip to the end</b> shows the finished drawing at once.</li>
    </ul>
    <h3>The levels</h3>
    <ul>
      <li><b>Starter</b>: lines, corners, a square, stairs.</li>
      <li><b>Repeat</b>: the same kind of picture in fewer tiles.</li>
      <li><b>Fix the bug</b>: the iPad shows a broken program. Find the bug together.</li>
      <li><b>Make your own</b>: draw anything and save it with your name. Tap a picture in the gallery to watch the turtle draw it again. Then challenge the others to copy it with your number of tiles.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Turn your body like the turtle before you pick Left or Right.</li>
      <li>Find the part that happens again. Put it inside a Repeat.</li>
      <li>A bug is usually one tile. Steps shows you where.</li>
    </ul>
    <h3>Head start</h3>
    <p>Grown-ups can code with no talking. Then the child must guess where the turtle stops.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Play turtle on paper: draw a grid, use a coin as the turtle, and read a program out loud. Someone else moves the coin and draws.</li>
      <li>Make a design, then challenge everyone to code it with one tile fewer than you.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>In the 1960s, Seymour Papert and his team made a language called Logo for children. Its turtle was first a real robot on the floor that drew with a pen.</p>`,

    mount(root) {
      const { h } = TD;
      injectCss();
      const KEY = ID + ':state', GKEY = ID + ':gallery';
      let S = TD.store.get(KEY, null);
      if (!S || S.v !== 1) S = { v: 1, players: null, coder: 0, solved: {}, guess: true, speed: 'calm', work: {}, right: {} };
      let gallery = TD.store.get(GKEY, []);
      const save = () => TD.store.set(KEY, S);
      const saveGallery = () => TD.store.set(GKEY, gallery);
      const players = () => S.players || TD.names().slice(0, TD.store.get('count:' + ID, 3)).map((name, i) => ({ name, color: TD.COLORS[i], index: i }));
      const coder = () => { const ps = players(); return ps[S.coder % ps.length]; };
      // Make your own has its own maker (S.maker, a name), so puzzle turns never decide who made a drawing.
      const maker = () => { const ps = players(); return ps.find((p) => p.name === S.maker) || coder(); };
      const overlays = () => document.querySelectorAll('.tc-ov').forEach((n) => { if (n.stop) n.stop(); n.remove(); });
      let alive = true;
      let play = null; // running playback
      let G = null; // guided first round
      const top = () => window.scrollTo(0, 0);
      const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

      // The guide accepts only the glowing tap.
      root.addEventListener('click', (e) => {
        if (!G || !G.step) return;
        if (e.target.closest('.tc-guide')) return;
        const t = G.step.target && G.step.target();
        if (!t || !t.contains(e.target)) { e.stopPropagation(); e.preventDefault(); return; }
        if (!G.step.wait) setTimeout(() => guideNext(), 0);
      }, true);

      // ---------- home ----------
      function home() {
        stopPlay(); G = null;
        TD.clear(root); top();
        const ps = players();
        const head = h('div', { class: 'card center tc-home' },
          h('div', { class: 'tc-hero', html: pictureSvg({ segs: TCS.run(TCS.parse('4[4[F2 R] R]'), [5, 5, 0]).segs, start: [5, 5, 1], attrs: 'aria-hidden="true"' }) }),
          h('p', { class: 'tc-goal' }, 'Build a program from tiles. The turtle walks it and draws.'),
          h('button', { class: 'btn primary big tc-quick', 'data-quick': '', onclick: () => quickOne() }, '▶ Try a quick one'),
          h('p', { class: 'muted small mt' }, 'One minute. The iPad shows you each tap.'));
        root.appendChild(head);
        const lv = h('div', { class: 'tc-levels', 'data-menu': '' });
        LEVELS.forEach((L, i) => {
          const done = L.puzzles.filter((p) => S.solved[p.id]).length;
          lv.appendChild(h('button', { class: 'tc-level', onclick: () => levelView(L) },
            h('span', { class: 'tc-lv-n' }, String(i + 1)),
            h('span', { class: 'tc-lv-ic' }, L.icon),
            h('span', { class: 'tc-lv-tx' }, h('b', null, L.title), h('span', null, L.what)),
            h('span', { class: 'tc-lv-done' }, done + ' of ' + L.puzzles.length)));
        });
        lv.appendChild(h('button', { class: 'tc-level', onclick: () => makeHome() },
          h('span', { class: 'tc-lv-n' }, '4'), h('span', { class: 'tc-lv-ic' }, '🎨'),
          h('span', { class: 'tc-lv-tx' }, h('b', null, 'Make your own'), h('span', null, 'Draw anything. Save it. Challenge the others.')),
          h('span', { class: 'tc-lv-done' }, gallery.length + ' saved')));
        root.appendChild(lv);
        root.appendChild(h('div', { class: 'card tc-players' },
          h('div', { class: 'row between' },
            h('div', null, h('b', null, 'Players: '), ps.map((p, i) => h('span', { class: 'tc-pchip', style: '--pc:' + p.color }, p.name))),
            h('button', { class: 'btn ghost', onclick: changePlayers }, 'Change')),
          h('label', { class: 'tc-check' }, h('input', { type: 'checkbox', checked: S.guess, onchange: (e) => { S.guess = e.target.checked; save(); } }),
            ' Before each run, the others guess where the turtle stops')));
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost big', onclick: finish }, '🏁 We\'re done')));
        TD.offerGuide(ID, () => quickOne());
      }
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());

      function changePlayers() {
        dropOffer(); TD.clear(root);
        TD.playerSetup(root, { id: ID, min: 1, max: 3, title: 'Who is coding today?', startLabel: 'Save' }, (ps) => {
          S.players = ps; S.coder = 0; save(); home();
        });
      }

      function finish() {
        stopPlay(); dropOffer();
        const solved = Object.keys(S.solved).length;
        const fewest = Object.keys(S.solved).filter((id) => ALL[id] && S.solved[id] <= ALL[id].fewest).length;
        const ps = players();
        const guesses = ps.filter((p) => S.right[p.name]).map((p) => p.name + ' ' + S.right[p.name]).join(', ');
        TD.gameOver({
          title: solved ? 'Good coding' : 'See you next time',
          sub: '🖼️ ' + solved + ' picture' + (solved === 1 ? '' : 's') + ' matched' + (fewest ? ' (⭐ ' + fewest + ' with the fewest tiles)' : '') + '. 💾 ' + gallery.length + ' design' + (gallery.length === 1 ? '' : 's') + ' saved.'
            + (guesses ? ' 🎯 Right guesses: ' + guesses + '.' : ''),
          color: '#2a9d8f',
        });
      }

      // ---------- level list ----------
      function levelView(L) {
        stopPlay(); G = null; dropOffer();
        TD.clear(root); top();
        root.appendChild(h('div', { class: 'row between mb' },
          h('button', { class: 'btn ghost', onclick: home }, '‹ Levels'),
          h('h2', { class: 'tc-h' }, L.icon + ' ' + L.title)));
        root.lastChild.setAttribute('data-menu', '');
        root.appendChild(h('p', { class: 'tc-goal' }, L.what));
        const grid = h('div', { class: 'tc-pgrid' });
        L.puzzles.forEach((p, i) => {
          const best = S.solved[p.id];
          grid.appendChild(h('button', { class: 'tc-pz' + (best ? ' done' : ''), onclick: () => puzzleView(p) },
            h('span', { class: 'tc-pz-pic', html: pictureSvg({ target: p.target, start: p.start, ghost: true, attrs: 'aria-hidden="true"' }) }),
            h('b', null, (i + 1) + '. ' + p.name),
            h('span', { class: 'small muted' }, best ? (best <= p.fewest ? '⭐ ' : '✓ ') + best + ' tiles · fewest ' + p.fewest : 'Fewest: ' + p.fewest + ' tiles')));
        });
        root.appendChild(grid);
      }

      // ---------- guided first round ----------
      function quickOne() {
        dropOffer(); TD.store.set('guide:' + ID, true);
        const pal = (t) => () => root.querySelector('.tc-pal [data-t="' + t + '"]');
        const run = () => root.querySelector('.tc-run-btn');
        G = { i: -1, steps: [
          { text: 'The turtle draws when it walks. Tap Forward 3.', target: pal('F3') },
          { text: 'Now tap Run. Watch the turtle.', target: run, wait: 'run' },
          { text: 'It drew a line up. Now it must turn. Tap Right.', target: pal('R') },
          { text: 'Tap Forward 2.', target: pal('F2') },
          { text: 'Tap Run again. The turtle always starts from the beginning.', target: run, wait: 'run' },
          { text: 'It matches. Keep it: tap Save it to the gallery.', target: () => root.querySelector('.tc-qsave') },
        ] };
        puzzleView(QUICK, { fresh: true });
        guideNext();
      }
      const QUICK_NAME = 'My first corner';
      // The quick one ends by keeping her program: it goes into the gallery under the coder's name (once).
      function quickSave(btn) {
        const prog = TCS.fmt(W.prog), by = coder().name;
        if (!gallery.some((d) => d.prog === prog && d.name === QUICK_NAME && d.by === by)) {
          gallery.push({ id: Date.now().toString(36), t: Date.now(), name: QUICK_NAME, by, start: W.p.start.slice(), prog, tiles: TCS.count(W.prog), date: new Date().toLocaleDateString() });
          saveGallery();
        }
        TD.sound('chime');
        if (btn) { btn.disabled = true; btn.textContent = '✓ Saved by ' + by; TD.fx.pop(btn); }
      }
      function guideNext() {
        if (!G) return;
        G.i++;
        G.step = G.steps[G.i] || null;
        paintGuide();
      }
      function guideEvent(name) {
        if (G && G.step && G.step.wait === name) guideNext();
      }
      function paintGuide() {
        root.querySelectorAll('.tc-glow').forEach((n) => n.classList.remove('tc-glow'));
        const bar = root.querySelector('.tc-guide');
        if (!G) { if (bar) bar.remove(); return; }
        if (!bar) return;
        TD.clear(bar);
        if (G.step) {
          bar.appendChild(h('span', { class: 'tc-guide-n' }, (G.i + 1) + ' of ' + G.steps.length));
          bar.appendChild(h('span', { class: 'tc-guide-t' }, G.step.text));
          bar.appendChild(h('button', { class: 'btn ghost', onclick: () => { G = null; home(); } }, 'Skip'));
          const t = G.step.target && G.step.target();
          if (t) { t.classList.add('tc-glow'); if (t.scrollIntoView) t.scrollIntoView({ block: 'nearest' }); }
        } else {
          bar.classList.add('end');
          bar.appendChild(h('span', { class: 'tc-guide-t' }, '✓ "' + QUICK_NAME + '" is in the gallery. Next: copy pictures, or draw your own.'));
          bar.appendChild(h('div', { class: 'tc-guide-btns' },
            h('button', { class: 'btn primary', onclick: () => { G = null; levelView(LEVELS[0]); } }, 'Starter puzzles ›'),
            h('button', { class: 'btn sun', onclick: () => { G = null; makeHome(); } }, '🎨 Make your own')));
        }
      }

      // ---------- the workbench: board + program strip + tiles ----------
      // puz: { id, name, start, target?, fewest?, tiles, sol?, bug?, level, tip }  mode: 'puzzle' | 'make' | 'challenge'
      let W = null;
      function puzzleView(p, o) {
        o = o || {};
        const mode = o.mode || (p.level === 'make' ? 'make' : 'puzzle');
        const wid = p.id;
        let progSrc = o.fresh ? (p.bug || '') : (S.work[wid] != null ? S.work[wid] : (p.bug || ''));
        W = { p, mode, prog: TCS.parse(progSrc), cursor: { path: [], pos: 0 }, sel: null, hist: [], guesses: [], phase: 'edit', result: null, showMe: false };
        W.cursor.pos = W.prog.length;
        drawBench();
      }
      const listAt = (path) => { let l = W.prog; for (const i of path) l = l[i].body; return l; };
      function edit(fn, keepSel) {
        W.hist.push(JSON.stringify({ prog: W.prog, cursor: W.cursor }));
        if (W.hist.length > 60) W.hist.shift();
        fn();
        if (!keepSel) W.sel = null; W.repNote = null; W.result = null; W.verdict = null; W.showMe = false; W.guesses = []; W.phase = 'edit';
        S.work[W.p.id] = TCS.fmt(W.prog); save();
        clearDrawing();
        drawBench();
      }
      function undo() {
        const last = W.hist.pop();
        if (!last) return;
        const o = JSON.parse(last);
        W.prog = o.prog; W.cursor = o.cursor; W.sel = null; W.result = null; W.verdict = null; W.showMe = false; W.guesses = []; W.phase = 'edit';
        S.work[W.p.id] = TCS.fmt(W.prog); save();
        clearDrawing(); drawBench();
      }
      // at: where the tile goes ({ path, pos }; default the caret). from: the palette tile it flies in from.
      function addTile(t, at, quiet) {
        if (play) return;
        TD.fx.skip();
        if (TCS.count(W.prog) >= 40) { setStatus('That is 40 tiles, the most a program can have.'); return; }
        if (!quiet) TD.sound('tap');
        const src = root.querySelector('.tc-pal [data-t="' + t + '"]');
        const from = src ? TD.fx.where(src) : null;
        let placed = null;
        edit(() => {
          if (at) W.cursor = { path: at.path.slice(), pos: at.pos };
          const list = listAt(W.cursor.path);
          let item;
          if (t === 'REP') item = { k: 'REP', n: 2, body: [] };
          else if (t[0] === 'F') item = { k: 'F', n: +t[1] };
          else if (t === 'C') item = { k: 'C', c: nextColour() };
          else item = { k: t };
          list.splice(W.cursor.pos, 0, item);
          placed = { path: W.cursor.path.join('.'), idx: W.cursor.pos };
          if (t === 'REP') {
            // A new Repeat is selected at once, so its − 2 times + control shows. Tiles tapped next go inside it.
            W.sel = { path: W.cursor.path.slice(), idx: W.cursor.pos };
            W.cursor = { path: W.cursor.path.concat(W.cursor.pos), pos: 0 };
          } else W.cursor = { path: W.cursor.path, pos: W.cursor.pos + 1 };
        }, t === 'REP');
        if (t === 'REP') {
          W.repNote = S.repTip ? 'Repeat 2 times. Tap − or + to change it. Then add the tiles to repeat.'
            : 'New Repeat: 2 times. Tap − or + to change it. Later, tap the Repeat tile to change how many times.';
          if (!S.repTip) { S.repTip = true; save(); }
          setStatus(W.repNote, 'ask');
        }
        // The new tile travels from the palette into its place in the strip. A copy flies over the page, because
        // the strip scrolls and would clip the real tile on its way in.
        const el = placed && root.querySelector('.tc-strip [data-path="' + placed.path + '"][data-idx="' + placed.idx + '"]');
        if (el && from && !TD.fx.still()) {
          el.style.visibility = 'hidden';
          TD.fx.arc({ html: el.outerHTML.replace('<button', '<button style="width:' + el.offsetWidth + 'px;min-height:' + el.offsetHeight + 'px"'), size: el.offsetWidth, cls: 'tc-tok' }, from, el, { height: 24, duration: 0.3, scale: 1.08 })
            .then(() => { el.style.visibility = ''; });
        }
      }
      // Drag a palette tile into the program: drop it on a tile (it goes after that one), on a + slot, or on the
      // caret. Tapping still adds it at the caret.
      function dropSpot(t) {
        if (t.classList.contains('tc-caret')) return { path: W.cursor.path, pos: W.cursor.pos };
        if (t.classList.contains('tc-strip')) return { path: [], pos: W.prog.length };
        const path = t.dataset.path ? t.dataset.path.split('.').map(Number) : [];
        const idx = +t.dataset.idx;
        if (t.classList.contains('tc-slot')) return { path, pos: idx };
        if (t.classList.contains('t-rep') && t.dataset.f != null) { const it = listAt(path)[idx]; return { path: path.concat(idx), pos: it.body.length }; }
        return { path, pos: idx + 1 };
      }
      function enableDrag() {
        TD.fx.undrag();
        if (G || play) return; // the guided round teaches taps
        root.querySelectorAll('.tc-pal .tc-tile:not(:disabled)').forEach((tile) => {
          TD.fx.drag(tile, {
            targets: () => {
              const strip = root.querySelector('.tc-strip');
              if (!strip) return [];
              const list = Array.from(strip.querySelectorAll('.tc-tile, .tc-slot, .tc-caret'));
              if (!TCS.count(W.prog)) list.push(strip);
              return list;
            },
            legal: (t) => {
              if (tile.dataset.t !== 'REP') return true;
              const spot = dropSpot(t); // a Repeat can sit at most 2 deep
              return spot.path.length < 2;
            },
            dropSound: null,
            onDrop: (t) => {
              if (play) return false;
              if (TCS.count(W.prog) >= 40) { setStatus('That is 40 tiles, the most a program can have.', 'bad'); return false; }
              TD.sound('place');
              addTile(tile.dataset.t, dropSpot(t), true);
              return true;
            },
          });
        });
      }
      function nextColour() {
        let last = 0;
        (function walk(l) { l.forEach((it) => { if (it.k === 'C') last = it.c; if (it.k === 'REP') walk(it.body); }); })(W.prog);
        return (last % (PENS.length - 1)) + 1;
      }

      function drawBench() {
        stopPlay();
        TD.clear(root);
        const p = W.p, ps = players(), cd = coder();
        const isMake = W.mode === 'make';
        const head = h('div', { class: 'tc-head' },
          h('button', { class: 'btn ghost', onclick: () => (isMake ? makeHome() : p.level === 'quick' ? home() : W.mode === 'challenge' ? makeHome() : levelView(LEVELS.find((L) => L.id === p.level))) }, '‹'),
          h('div', { class: 'tc-head-t' },
            h('b', null, (p.level === 'debug' ? '🐞 ' : '') + p.name),
            h('span', { class: 'small muted' }, isMake ? 'Free drawing. Any tiles.' : (p.level === 'debug' ? 'Find the bug. ' : '') + 'Match the dashed lines' + (p.fewest ? ' · fewest ' + p.fewest + ' tiles' : ''))),
          // One button shows the speed and switches it (it used to be a second row of buttons under Run).
          h('button', { class: 'btn ghost tc-spd', 'aria-label': 'Turtle speed: ' + (S.speed === 'quick' ? 'quick' : 'calm') + '. Tap to change.',
            onclick: () => { if (play) return; S.speed = S.speed === 'quick' ? 'calm' : 'quick'; save(); drawBench(); } }, S.speed === 'quick' ? '🐇 Quick' : '🐢 Calm'),
          ps.length > 1 && isMake ? makerChip()
            : ps.length > 1 ? h('span', { class: 'tc-coder', style: '--pc:' + cd.color }, '🧑‍💻 ' + cd.name) : null);
        root.appendChild(head);
        // A hidden .td-guide marker tells app.js a guided round is running, so it skips its goal card.
        if (G) { root.appendChild(h('div', { class: 'tc-guide' })); root.appendChild(h('i', { class: 'td-guide', hidden: true, 'aria-hidden': 'true' })); }
        const board = h('div', { class: 'tc-board' });
        board.appendChild(boardSvg());
        const side = h('div', { class: 'tc-side' });
        side.appendChild(h('div', { class: 'tc-status' }));
        side.appendChild(h('div', { class: 'tc-strip-wrap' }, stripEl()));
        side.appendChild(actionBar());
        side.appendChild(paletteEl());
        side.appendChild(runBar());
        root.appendChild(h('div', { class: 'tc-lay' }, board, side));
        setStatus(statusText());
        if (W.result) paintResult();
        paintGuide();
        enableDrag();
      }

      // In Make your own the chip says whose drawing it is. Tap it to pass the credit to the next player.
      function makerChip() {
        const ps = players(), mk = maker();
        return h('button', { class: 'tc-coder tc-maker', style: '--pc:' + mk.color, 'aria-label': 'Drawing by ' + mk.name + '. Tap to change who is drawing.',
          onclick: () => {
            if (play) return;
            const i = ps.findIndex((p) => p.name === mk.name);
            S.maker = ps[(i + 1) % ps.length].name; save(); TD.sound('tap'); drawBench();
          } }, '🎨 ' + mk.name + ' ⇄');
      }
      function statusText() {
        const n = TCS.count(W.prog), cd = W.mode === 'make' ? maker() : coder(), ps = players();
        const who = ps.length > 1 ? cd.name + ': ' : '';
        if (W.p.level === 'debug' && !W.hist.length) return 'This program has a bug. Tap Run to see what it draws.';
        if (!n) return who + (W.mode === 'make' ? 'tap tiles to start your drawing.' : 'tap a tile to start your program.');
        if (W.repNote) return W.repNote;
        if (W.cursor.path.length) return who + 'add tiles inside the Repeat. Tap "Done with Repeat" when it is ready.';
        return who + 'add more tiles, or tap Run. (' + n + ' tile' + (n > 1 ? 's' : '') + ')';
      }
      function setStatus(t, kind) {
        const el = root.querySelector('.tc-status');
        if (!el) return;
        el.className = 'tc-status' + (kind ? ' ' + kind : '');
        el.textContent = t;
      }

      // ----- board -----
      let svg = null, drawLayer = null, turtleG = null, markLayer = null, heading = 0, turnDeg = 0;
      function boardSvg() {
        const NS = 'http://www.w3.org/2000/svg';
        const pad = 0.7, V = TCS.SIZE + 2 * pad;
        const wrap = h('div', { class: 'tc-svgwrap' });
        wrap.innerHTML = `<svg class="tc-svg" viewBox="${-pad} ${-pad} ${V} ${V}" role="img" aria-label="Drawing grid">
          <defs><filter id="tc-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy=".06" stdDeviation=".05" flood-opacity=".3"/></filter>
          <pattern id="tc-paper" width="1" height="1" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#fffdf6"/></pattern></defs>
          <rect x="${-pad + .08}" y="${-pad + .08}" width="${V - .16}" height="${V - .16}" rx=".45" fill="#fffdf6" stroke="#d9cdb5" stroke-width=".08"/>
          <g class="tc-grid"></g><g class="tc-target"></g><g class="tc-marks"></g><g class="tc-draw"></g><g class="tc-guess"></g>
          <g class="tc-turtle" filter="url(#tc-sh)">${TURTLE}<circle class="tc-pen" r=".085" cx="0" cy="0"/></g>
          <rect class="tc-hit" x="${-pad}" y="${-pad}" width="${V}" height="${V}" fill="transparent"/>
        </svg>`;
        svg = wrap.firstChild;
        const grid = svg.querySelector('.tc-grid');
        let gs = '';
        for (let i = 0; i <= TCS.SIZE; i++) gs += `<path d="M${i} 0V${TCS.SIZE}M0 ${i}H${TCS.SIZE}" stroke="${i % 5 ? '#ece3d1' : '#ddd0b6'}" stroke-width=".035"/>`;
        for (let x = 0; x <= TCS.SIZE; x++) for (let y = 0; y <= TCS.SIZE; y++) gs += `<circle cx="${x}" cy="${y}" r=".05" fill="#cdbf9f"/>`;
        grid.innerHTML = gs;
        if (W.p.target) {
          let ts = '';
          W.p.target.forEach((k) => { const [a, b, c, d] = k.split(',').map(Number); ts += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#9fb7c0" stroke-width=".22" stroke-linecap="round" stroke-dasharray=".26 .2"/>`; });
          // a faint ghost of the turtle where it starts
          ts += `<g transform="translate(${W.p.start[0]} ${W.p.start[1]}) rotate(${W.p.start[2] * 45})" opacity=".18">${TURTLE}</g>`;
          svg.querySelector('.tc-target').innerHTML = ts;
        }
        drawLayer = svg.querySelector('.tc-draw');
        markLayer = svg.querySelector('.tc-marks');
        turtleG = svg.querySelector('.tc-turtle');
        heading = W.p.start[2]; turnDeg = heading * 45;
        placeTurtle(W.p.start[0], W.p.start[1], 0, true, 0);
        paintGuesses();
        svg.querySelector('.tc-hit').addEventListener('click', boardTap);
        return wrap;
      }
      // The turtle's place is set straight on its transform; runs move it with GSAP (glide/turn below).
      function setT(x, y, deg) {
        turtleG.style.transition = 'none';
        turtleG.style.transform = `translate(${x}px, ${y}px) rotate(${deg}deg) scale(1.3)`;
      }
      function penDot(pen, col) {
        const dot = turtleG.querySelector('.tc-pen');
        dot.setAttribute('fill', pen ? PENS[col] : '#fff');
        dot.setAttribute('stroke', pen ? '#fff' : PENS[col]);
        dot.setAttribute('stroke-width', '.035');
      }
      function placeTurtle(x, y, ms, pen, col) {
        setT(x, y, turnDeg);
        penDot(pen, col);
        turtleG.dataset.x = x; turtleG.dataset.y = y;
      }
      // One tween at a time during a run, kept in play.tw so Stop and Skip can finish it at once.
      function tweenTo(obj, vars, end, update) {
        return new Promise((res) => {
          const g = window.gsap, me = play;
          const fin = () => { if (me) me.tw = null; res(); };
          if (!g || RM() || TD.fx.still() || !vars.duration || (me && me.fast)) {
            // No motion: jump, then pause as long as the move would take, so each step can still be followed.
            Object.assign(obj, end); update();
            if (me && !me.fast && vars.duration) wait(vars.duration * 1000).then(fin); else fin();
            return;
          }
          const t = g.to(obj, Object.assign({}, vars, { onUpdate: update, onComplete: () => { Object.assign(obj, end); update(); fin(); } }));
          if (me) me.tw = t;
        });
      }
      // Forward: the turtle glides along its squares (MotionPathPlugin) and the pen line grows behind it.
      function glide(pts, ms, ln) {
        const p = { x: pts[0][0], y: pts[0][1] };
        const last = pts[pts.length - 1];
        const path = pts.map(([x, y]) => ({ x, y }));
        const vars = window.MotionPathPlugin ? { motionPath: { path, curviness: 0 }, duration: ms / 1000, ease: 'power1.inOut' }
          : { x: last[0], y: last[1], duration: ms / 1000, ease: 'power1.inOut' };
        return tweenTo(p, vars, { x: last[0], y: last[1] }, () => {
          setT(p.x, p.y, turnDeg);
          if (ln) { ln.setAttribute('x2', p.x); ln.setAttribute('y2', p.y); }
        });
      }
      function turn(from, to, ms, x, y) {
        const r = { d: from };
        return tweenTo(r, { d: to, duration: ms / 1000, ease: 'power2.inOut' }, { d: to }, () => setT(x, y, r.d));
      }
      function clearDrawing() { if (drawLayer) TD.clear(drawLayer); if (markLayer) TD.clear(markLayer); }
      function addLine(m) {
        const NS = 'http://www.w3.org/2000/svg';
        const ln = document.createElementNS(NS, 'line');
        ln.setAttribute('x1', m[0]); ln.setAttribute('y1', m[1]); ln.setAttribute('x2', m[2]); ln.setAttribute('y2', m[3]);
        ln.setAttribute('stroke', PENS[m[5]]); ln.setAttribute('stroke-width', '.22'); ln.setAttribute('stroke-linecap', 'round');
        drawLayer.appendChild(ln);
        return ln;
      }
      function paintGuesses() {
        const g = svg && svg.querySelector('.tc-guess');
        if (!g) return;
        let s = '';
        W.guesses.forEach((q, i) => {
          const dx = [-.18, .18, 0][i % 3], dy = [-.12, -.12, .2][i % 3];
          s += `<g transform="translate(${q.x + dx} ${q.y + dy})"><circle r=".26" fill="${q.color}" stroke="#fff" stroke-width=".07"/><text y=".09" text-anchor="middle" font-size=".24" font-weight="800" fill="#fff">${TD.esc(q.name.slice(0, 2))}</text></g>`;
        });
        g.innerHTML = s;
      }
      function boardTap(e) {
        if (W.phase !== 'guess') return;
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const m = pt.matrixTransform(svg.getScreenCTM().inverse());
        const x = Math.max(0, Math.min(TCS.SIZE, Math.round(m.x))), y = Math.max(0, Math.min(TCS.SIZE, Math.round(m.y)));
        const who = W.guessers[W.guesses.length];
        W.guesses.push({ name: who.name, color: who.color, x, y });
        TD.sound('tap');
        paintGuesses();
        const dots = svg.querySelectorAll('.tc-guess > g');
        if (dots.length) TD.fx.land(dots[dots.length - 1]);
        if (W.guesses.length >= W.guessers.length) { W.phase = 'edit'; startRun('run'); }
        else askGuess();
      }
      function askGuess() {
        const who = W.guessers[W.guesses.length];
        setStatus(who.name + ': tap the board where the turtle will stop.', 'ask');
        const rb = root.querySelector('.tc-runbar');
        if (rb) { TD.clear(rb); rb.appendChild(h('button', { class: 'btn ghost', onclick: () => { W.phase = 'edit'; startRun('run'); } }, 'Skip guessing, run it')); }
      }
      function highlightSegs(list, cls) {
        let s = '';
        list.forEach((k) => { const [a, b, c, d] = k.split(',').map(Number); s += `<line class="${cls}" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`; });
        markLayer.insertAdjacentHTML('beforeend', s);
      }

      // ----- program strip -----
      let flatEls = {};
      function stripEl() {
        flatEls = {};
        const strip = h('div', { class: 'tc-strip' + (TCS.count(W.prog) ? '' : ' empty') });
        let f = 0;
        const render = (list, path, into) => {
          list.forEach((it, idx) => {
            if (W.cursor.path.join() === path.join() && W.cursor.pos === idx) into.appendChild(caret());
            const me = f++;
            const isSel = W.sel && W.sel.path.join() === path.join() && W.sel.idx === idx;
            if (it.k === 'REP') {
              const box = h('div', { class: 'tc-rep' + (isSel ? ' sel' : '') + (W.cursor.path.join() === path.concat(idx).join() ? ' open' : '') });
              const lab = h('button', { class: 'tc-tile t-rep', 'data-f': me, 'data-path': path.join('.'), 'data-idx': idx, onclick: () => select(path, idx) },
                h('span', { class: 'ic', html: tileIcon('REP') }), h('span', { class: 'num' }, it.n + '×'), h('span', { class: 'w' }, 'Repeat'));
              flatEls[me] = lab;
              box.appendChild(lab);
              const inner = h('div', { class: 'tc-rep-in' });
              render(it.body, path.concat(idx), inner);
              if (W.cursor.path.join() === path.concat(idx).join() && W.cursor.pos === it.body.length) inner.appendChild(caret());
              else inner.appendChild(h('button', { class: 'tc-slot', 'data-path': path.concat(idx).join('.'), 'data-idx': it.body.length, 'aria-label': 'Add tiles inside this Repeat', onclick: () => { W.cursor = { path: path.concat(idx), pos: it.body.length }; W.sel = null; drawBench(); } }, '+'));
              box.appendChild(inner);
              into.appendChild(box);
            } else {
              const el = h('button', { class: 'tc-tile t-' + tileClass(it.k) + (isSel ? ' sel' : ''), 'data-f': me, 'data-path': path.join('.'), 'data-idx': idx, onclick: () => select(path, idx) },
                h('span', { class: 'ic', html: tileIcon(it.k, PENS[it.c]) }),
                it.k === 'F' ? h('span', { class: 'num' }, String(it.n)) : null,
                h('span', { class: 'w' }, it.k === 'C' ? PEN_NAMES[it.c] : WORD[it.k]));
              flatEls[me] = el;
              into.appendChild(el);
            }
          });
        };
        render(W.prog, [], strip);
        if (!W.cursor.path.length && W.cursor.pos === W.prog.length) strip.appendChild(caret());
        else strip.appendChild(h('button', { class: 'tc-slot end', 'data-path': '', 'data-idx': W.prog.length, 'aria-label': 'Add tiles at the end', onclick: () => { W.cursor = { path: [], pos: W.prog.length }; W.sel = null; drawBench(); } }, '+'));
        if (!TCS.count(W.prog)) strip.appendChild(h('span', { class: 'tc-empty' }, 'Your program goes here'));
        return strip;
      }
      const caret = () => h('span', { class: 'tc-caret', 'aria-hidden': 'true' });
      const tileClass = (k) => (k === 'F' ? 'go' : k === 'L' || k === 'R' || k === 'l' || k === 'r' ? 'turn' : k === 'U' || k === 'D' ? 'pen' : k === 'C' ? 'col' : 'rep');
      function select(path, idx) {
        if (play) return;
        const same = W.sel && W.sel.path.join() === path.join() && W.sel.idx === idx;
        W.sel = same ? null : { path, idx };
        drawBench();
      }
      function actionBar() {
        const bar = h('div', { class: 'tc-actions' });
        if (W.sel) {
          const list = listAt(W.sel.path), it = list[W.sel.idx];
          bar.appendChild(h('span', { class: 'small muted tc-sel-name' }, (SAY[it.k] ? SAY[it.k](it.n) : '') + ':'));
          if (it.k === 'F') [1, 2, 3].forEach((n) => bar.appendChild(h('button', { class: 'btn' + (it.n === n ? ' primary' : ''), onclick: () => edit(() => { it.n = n; }, true) }, String(n))));
          if (it.k === 'L' || it.k === 'R') bar.appendChild(h('button', { class: 'btn', onclick: () => edit(() => { it.k = it.k === 'L' ? 'R' : 'L'; }, true) }, '⇄ Swap to ' + (it.k === 'L' ? 'Right' : 'Left')));
          if (it.k === 'l' || it.k === 'r') bar.appendChild(h('button', { class: 'btn', onclick: () => edit(() => { it.k = it.k === 'l' ? 'r' : 'l'; }, true) }, '⇄ Tilt the other way'));
          if (it.k === 'U' || it.k === 'D') bar.appendChild(h('button', { class: 'btn', onclick: () => edit(() => { it.k = it.k === 'U' ? 'D' : 'U'; }, true) }, '⇄ Swap to ' + (it.k === 'U' ? 'Draw' : 'Lift')));
          if (it.k === 'C') PENS.forEach((c, i) => bar.appendChild(h('button', { class: 'tc-swatch' + (it.c === i ? ' on' : ''), style: 'background:' + c, 'aria-label': PEN_NAMES[i], onclick: () => edit(() => { it.c = i; }, true) })));
          if (it.k === 'REP') {
            bar.appendChild(h('button', { class: 'btn', disabled: it.n <= 2, onclick: () => edit(() => { it.n--; }, true) }, '−'));
            bar.appendChild(h('b', { class: 'tc-repn' }, it.n + ' times'));
            bar.appendChild(h('button', { class: 'btn', disabled: it.n >= 9, onclick: () => edit(() => { it.n++; }, true) }, '+'));
          }
          bar.appendChild(h('button', { class: 'btn', onclick: () => { const path = W.sel.path, idx = W.sel.idx; W.cursor = it.k === 'REP' ? { path: path.concat(idx), pos: it.body.length } : { path, pos: idx + 1 }; W.sel = null; drawBench(); } }, it.k === 'REP' ? '➕ Add inside' : '➕ Add after it'));
          bar.appendChild(h('button', { class: 'btn tc-del', onclick: () => edit(() => {
            const removed = list.splice(W.sel.idx, 1)[0];
            if (removed.k === 'REP') list.splice(W.sel.idx, 0, ...removed.body); // its tiles stay
            W.cursor = { path: W.sel.path, pos: W.sel.idx };
          }) }, '✕ Take out'));
        } else if (W.cursor.path.length) {
          bar.appendChild(h('button', { class: 'btn', onclick: () => { const path = W.cursor.path; W.cursor = { path: path.slice(0, -1), pos: path[path.length - 1] + 1 }; drawBench(); } }, 'Done with Repeat ›'));
        }
        return bar;
      }
      function paletteEl() {
        const pal = h('div', { class: 'tc-pal' });
        const depth = W.cursor.path.length;
        (W.p.tiles || ALL_TILES).forEach((t) => {
          const k = t[0] === 'F' ? 'F' : t;
          pal.appendChild(h('button', {
            class: 'tc-tile big t-' + tileClass(k), 'data-t': t, disabled: t === 'REP' && depth >= 2,
            onclick: () => addTile(t), 'aria-label': SAY[k](t[1] || 2),
          }, h('span', { class: 'ic', html: tileIcon(k, t === 'C' ? PENS[1] : null) }),
          k === 'F' ? h('span', { class: 'num' }, t[1]) : null,
          h('span', { class: 'w' }, PAL_WORD[k])));
        });
        return pal;
      }
      function runBar() {
        const bar = h('div', { class: 'tc-runbar' });
        const n = TCS.count(W.prog);
        bar.appendChild(h('button', { class: 'btn primary big tc-run-btn', disabled: !n, onclick: () => beginRun('run') }, '▶ Run'));
        bar.appendChild(h('button', { class: 'btn big tc-step-btn', disabled: !n, onclick: () => beginRun('step') }, '👣 Steps'));
        bar.appendChild(h('button', { class: 'btn ghost', disabled: !W.hist.length, onclick: undo }, '↶ Take back'));
        bar.appendChild(h('button', { class: 'btn ghost', disabled: !n, onclick: () => edit(() => { W.prog = []; W.cursor = { path: [], pos: 0 }; }) }, 'Clear'));
        if (W.mode === 'make') bar.appendChild(h('button', { class: 'btn sun', disabled: !n, onclick: saveDesign }, '💾 Save'));
        if (W.p.tip && W.mode !== 'make') bar.appendChild(h('button', { class: 'btn ghost', onclick: () => setStatus('🧢 ' + W.p.tip, 'ask') }, '🧢 Hint'));
        return bar;
      }

      // ----- running -----
      function beginRun(how) {
        if (play) return;
        const ps = players(), cd = coder();
        if (how === 'run' && S.guess && W.mode !== 'make' && !G && ps.length > 1 && !W.guesses.length) {
          W.guessers = ps.filter((p) => p !== cd && p.name !== cd.name);
          if (W.guessers.length) { W.phase = 'guess'; clearDrawing(); resetTurtle(); askGuess(); return; }
        }
        startRun(how);
      }
      function resetTurtle() { heading = W.p.start[2]; turnDeg = heading * 45; placeTurtle(W.p.start[0], W.p.start[1], 0, true, 0); }
      function stopPlay() {
        if (!play) return;
        const me = play;
        me.cancel = true; me.fast = true; play = null;
        clearTimeout(me.t);
        if (me.tw) me.tw.progress(1);
        if (me.wake) me.wake();
      }
      const wait = (ms) => { const me = play; return new Promise((r) => { if (!me || me.fast) { r(); return; } me.wake = () => { me.wake = null; r(); }; me.t = setTimeout(me.wake, ms); }); };
      async function startRun(how) {
        const res = TCS.run(W.prog, W.p.start);
        clearDrawing(); resetTurtle();
        W.result = null; W.verdict = null; W.showMe = false;
        const me = play = { res, i: 0, how, cancel: false, t: null };
        root.querySelector('.tc-lay').classList.add('busy');
        const rb = root.querySelector('.tc-runbar');
        TD.clear(rb);
        const stepBtn = h('button', { class: 'btn big primary tc-next' }, '👣 Next step');
        const goBtn = h('button', { class: 'btn big' }, '▶ Run the rest');
        const stopBtn = h('button', { class: 'btn ghost', onclick: () => { stopPlay(); drawBench(); } }, '⏹ Stop');
        // Skip: the turtle jumps to the end and the finished picture shows at once (same verdict as a full run).
        const skipBtn = h('button', { class: 'btn ghost tc-skip', onclick: () => { if (play !== me) return; stopPlay(); endRun(me); } }, '⏩ Skip to the end');
        if (how === 'step') rb.append(stepBtn, goBtn, stopBtn); else rb.append(skipBtn, stopBtn);
        const T = runSpeed(res);
        let stepGo = null;
        stepBtn.onclick = () => { if (stepGo) { const g = stepGo; stepGo = null; g(); } };
        goBtn.onclick = () => { me.how = 'run'; stepBtn.remove(); goBtn.remove(); if (stepGo) { const g = stepGo; stepGo = null; g(); } };
        for (; me.i < res.events.length; me.i++) {
          if (me.cancel || !alive) return;
          const ev = res.events[me.i];
          if (me.how === 'step') {
            markTile(ev);
            setStatus('Next: ' + describe(ev) + '. Tap Next step.', 'run');
            await new Promise((r) => { stepGo = r; });
            if (me.cancel || !alive) return;
          }
          markTile(ev);
          setStatus(describe(ev), 'run');
          await playEvent(ev, T);
          if (me.cancel || !alive) return;
          await wait(T.gap);
        }
        if (me.cancel || !alive) return;
        play = null;
        endRun(me);
      }
      function endRun(me) {
        if (!alive || !W) return;
        clearDrawing(); // the finished picture is drawn again, square by square, by paintResult()
        W.result = { res: me.res, cmp: W.p.target ? TCS.compare(me.res.segs, W.p.target) : null };
        root.querySelector('.tc-lay').classList.remove('busy');
        Object.values(flatEls).forEach((el) => el.classList.remove('running'));
        finishRun();
      }
      // Calm is slow enough to follow one tile at a time, but a long program would take a minute.
      // Squeeze every run into a time budget (Calm about 12 s, Quick about 5 s), never faster than a floor.
      function runSpeed(res) {
        const base = S.speed === 'quick' ? { mv: 220, turn: 200, other: 160, gap: 60 } : { mv: 520, turn: 460, other: 380, gap: 140 };
        let est = 0;
        res.events.forEach((ev) => {
          est += base.gap + (ev.k === 'F' ? ev.moves.length * base.mv : ev.k in { L: 1, R: 1, l: 1, r: 1 } ? base.turn : base.other);
        });
        const budget = S.speed === 'quick' ? 5000 : 12000;
        const f = Math.max(S.speed === 'quick' ? 0.4 : 0.3, Math.min(1, budget / Math.max(1, est)));
        const T = {};
        Object.keys(base).forEach((k) => { T[k] = Math.round(base[k] * f); });
        return T;
      }
      function describe(ev) {
        if (ev.k === 'REP') return 'Repeat: time ' + ev.rep[ev.rep.length - 1].i + ' of ' + ev.rep[ev.rep.length - 1].n;
        return SAY[ev.k](ev.n) + (ev.k === 'C' ? ' to ' + PEN_NAMES[ev.col].toLowerCase() : '');
      }
      function markTile(ev) {
        Object.values(flatEls).forEach((el) => el.classList.remove('running'));
        const el = flatEls[ev.f];
        if (el) { el.classList.add('running'); el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
        ev.rep.forEach((r) => { const re = flatEls[r.f]; if (re) { re.classList.add('running'); const num = re.querySelector('.num'); if (num) num.textContent = r.i + '/' + r.n; } });
      }
      async function playEvent(ev, T) {
        if (ev.k === 'F') {
          if (ev.moves.length) {
            const m0 = ev.moves[0];
            const pts = [[m0[0], m0[1]]].concat(ev.moves.map((m) => [m[2], m[3]]));
            penDot(m0[4], m0[5]);
            // One growing line for the whole Forward; the finished picture is redrawn square by square later.
            const ln = m0[4] ? addLine([m0[0], m0[1], m0[0], m0[1], true, m0[5]]) : null;
            await glide(pts, T.mv * ev.moves.length, ln);
            const end = pts[pts.length - 1];
            turtleG.dataset.x = end[0]; turtleG.dataset.y = end[1];
            if (play && play.cancel) return;
          }
          if (ev.bump) { turtleG.classList.add('bump'); setTimeout(() => turtleG && turtleG.classList.remove('bump'), 500); TD.sound('nope'); await wait(400); }
        } else if (ev.k === 'L' || ev.k === 'R' || ev.k === 'l' || ev.k === 'r') {
          const from = turnDeg;
          turnDeg += { L: -90, R: 90, l: -45, r: 45 }[ev.k];
          await turn(from, turnDeg, T.turn, ev.x, ev.y);
          placeTurtle(ev.x, ev.y, 0, ev.pen, ev.col);
        } else {
          placeTurtle(ev.x, ev.y, 0, ev.pen, ev.col);
          if (ev.k === 'U' || ev.k === 'D' || ev.k === 'C') TD.fx.pop(turtleG.querySelector('.tc-pen'), { scale: 1.6 });
          await wait(T.other);
        }
      }
      // Work out the verdict once, when a run ends. paintResult() only shows it (it runs again after any repaint).
      function finishRun() {
        const r = W.result;
        const end = r.res.end;
        let gtext = '';
        if (W.guesses.length) {
          const right = W.guesses.filter((q) => q.x === end[0] && q.y === end[1]);
          right.forEach((q) => { S.right[q.name] = (S.right[q.name] || 0) + 1; });
          save();
          gtext = right.length ? ' ' + right.map((q) => q.name).join(' and ') + ' guessed the spot.' : ' Nobody guessed the spot this time.';
        }
        const n = TCS.count(W.prog);
        let v;
        if (G) guideEvent('run');
        if (G && G.step && G.i < 4) v = { text: 'Half done. The dashed line turns at the top.', kind: 'run' };
        else if (r.res.stop === 'bump') { v = { text: 'Bump! The turtle reached the edge of the grid. Which tile sent it there?' + gtext, kind: 'bad', bump: true }; }
        else if (r.res.stop === 'long') v = { text: 'That program runs a very long time. Try smaller Repeat numbers.', kind: 'bad' };
        else if (W.mode === 'make') v = { text: 'Done: ' + n + ' tiles.' + gtext + ' Change it, or tap Save to keep it.', kind: 'good' };
        else if (r.cmp.match) {
          TD.sound('chime');
          const prev = S.solved[W.p.id];
          const firstTime = !prev;
          if (W.p.level !== 'quick') S.solved[W.p.id] = Math.min(prev || 99, n);
          let msg = '✓ It matches! ' + n + ' tiles.';
          if (W.p.fewest) msg += n < W.p.fewest ? ' That beats our fewest (' + W.p.fewest + '). You found a shorter way.' : n === W.p.fewest ? ' ⭐ That is the fewest.' : ' Fewest is ' + W.p.fewest + '. Can you find a shorter way?';
          if (W.mode === 'challenge' && W.p.by) msg += ' ' + W.p.by + ' used ' + W.p.fewest + '.';
          if (firstTime && players().length > 1 && W.p.level !== 'quick') S.coder = (S.coder + 1) % players().length;
          save();
          v = { text: msg + gtext, kind: 'good', next: !G && W.p.level !== 'quick', newCoder: firstTime && players().length > 1 };
        } else {
          const c = r.cmp, parts = [];
          if (c.missing.length) parts.push(c.missing.length + ' dashed ' + (c.missing.length === 1 ? 'line is' : 'lines are') + ' not drawn');
          if (c.extra.length) parts.push(c.extra.length + (c.extra.length === 1 ? ' line is' : ' lines are') + ' off the dashes');
          v = { text: 'Not yet: ' + parts.join(', and ') + '. Can you see where?' + gtext, kind: 'ask', showMe: true };
        }
        W.verdict = v;
        drawBench(); // back to the normal buttons; the finished picture is drawn again at once
        // A match shows on the board: the lines swell once and a few green dots drift from the turtle.
        if (r.cmp && r.cmp.match && drawLayer) {
          TD.fx.pop(drawLayer, { scale: 1.03 });
          if (turtleG) TD.fx.burst(turtleG, '#2a9d8f');
        }
      }
      function paintResult() {
        const r = W.result, v = W.verdict;
        if (!r || !v) return;
        // after a repaint of the screen, draw the finished picture again without animation
        if (!play && drawLayer && !drawLayer.childNodes.length) {
          r.res.events.forEach((ev) => ev.moves.forEach((m) => { if (m[4]) addLine(m, 0); }));
          let t = W.p.start[2] * 45;
          r.res.events.forEach((ev) => { if (ev.k in { L: 1, R: 1, l: 1, r: 1 }) t += { L: -90, R: 90, l: -45, r: 45 }[ev.k]; });
          turnDeg = t;
          const last = r.res.events[r.res.events.length - 1];
          placeTurtle(r.res.end[0], r.res.end[1], 0, last ? last.pen : true, last ? last.col : 0);
        }
        paintGuesses();
        setStatus(v.text, v.kind);
        const rb = root.querySelector('.tc-runbar');
        if (v.bump) markTile(r.res.events[r.res.events.length - 1]);
        if (W.p.level === 'quick' && r.cmp && r.cmp.match) {
          const qs = h('button', { class: 'btn sun big tc-qsave', onclick: (e) => quickSave(e.currentTarget) }, '💾 Save it to the gallery');
          rb.insertBefore(qs, rb.firstChild);
        }
        if (v.next) {
          TD.clear(rb);
          const nextP = nextPuzzle(W.p);
          if (nextP) rb.appendChild(h('button', { class: 'btn primary big', onclick: () => puzzleView(nextP) }, 'Next puzzle ›'));
          else rb.appendChild(h('button', { class: 'btn primary big', onclick: () => (W.mode === 'challenge' ? makeHome() : home()) }, W.mode === 'challenge' ? 'Back to the gallery' : 'Back to the levels'));
          rb.appendChild(h('button', { class: 'btn ghost', onclick: () => { v.next = false; drawBench(); } }, 'Try fewer tiles'));
          if (v.newCoder) rb.appendChild(h('span', { class: 'small muted' }, 'Next coder: ' + coder().name));
        }
        if (v.showMe) {
          const c = r.cmp;
          const show = () => {
            highlightSegs(c.missing, 'tc-miss'); highlightSegs(c.extra, 'tc-extra');
            if (W.p.level === 'debug') pointAtBug();
            setStatus((c.missing.length ? 'Gold: lines still to draw. ' : '') + (c.extra.length ? 'Red: lines that should not be there. ' : '')
              + (W.p.level === 'debug' ? 'The glowing tile is the first one that is different.' : 'Press Steps to see which tile goes wrong.'), 'ask');
          };
          if (W.showMe) show();
          else {
            const sm = h('button', { class: 'btn sun tc-showme', onclick: () => { W.showMe = true; sm.remove(); show(); } }, '👀 Show me');
            rb.insertBefore(sm, rb.firstChild);
          }
        }
      }
      function pointAtBug() {
        const a = TCS.flat(W.prog), b = TCS.flat(TCS.parse(W.p.sol));
        let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
        const el = flatEls[Math.min(i, a.length - 1)];
        if (el) el.classList.add('tc-glow');
      }
      function nextPuzzle(p) {
        if (W.mode === 'challenge') return null;
        const L = LEVELS.find((x) => x.id === p.level);
        if (!L) return null;
        const i = L.puzzles.indexOf(p);
        return L.puzzles.slice(i + 1).find((q) => !S.solved[q.id]) || L.puzzles[i + 1] || null;
      }

      // ---------- make your own + gallery ----------
      const FREE = { id: 'free', name: 'Free drawing', start: [5, 5, 0], tiles: ALL_TILES, level: 'make' };
      function makeHome() {
        stopPlay(); G = null; dropOffer();
        TD.clear(root); top();
        root.appendChild(h('div', { class: 'row between mb' },
          h('button', { class: 'btn ghost', onclick: home }, '‹ Levels'),
          h('h2', { class: 'tc-h' }, '🎨 Make your own')));
        const ideas = TD.shuffle(IDEAS).slice(0, 3);
        root.appendChild(h('div', { class: 'card' },
          h('p', { class: 'tc-goal' }, 'Draw anything with tiles. Save it. Then the others try to copy it.'),
          h('p', { class: 'small muted' }, 'Need an idea? Pick one, or draw your own thing.'),
          h('div', { class: 'tc-ideas' }, ideas.map(([e, t]) => h('button', { class: 'tc-idea', onclick: () => { S.idea = e + ' ' + t; save(); startFree(); } }, h('span', null, e), h('b', null, t)))),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => { S.idea = ''; save(); startFree(); } }, S.work.free ? 'Carry on drawing ›' : 'Start drawing ›'),
            S.work.free ? h('button', { class: 'btn ghost', onclick: () => { S.work.free = ''; S.idea = ''; save(); startFree(); } }, 'Blank page') : null)));
        const c = h('div', { class: 'card', 'data-menu': '' }, h('h2', null, '🖼️ Gallery'));
        if (!gallery.length) c.appendChild(h('p', { class: 'muted' }, 'Designs you save go here, on this iPad.'));
        else c.appendChild(h('p', { class: 'small muted' }, 'Tap a picture to see it big and watch the turtle draw it.'));
        const g = h('div', { class: 'tc-gal' });
        gallery.slice().reverse().forEach((d) => {
          const card = h('div', { class: 'tc-gcard' },
            h('button', { class: 'tc-gpic', 'aria-label': 'Show ' + d.name + ' big', onclick: () => bigView(d), html: galleryPic(d, 'aria-hidden="true"') }),
            h('b', null, d.name), h('span', { class: 'small muted' }, 'by ' + d.by + ' · ' + d.tiles + ' tiles'),
            h('div', { class: 'row center' },
              h('button', { class: 'btn primary', onclick: () => challenge(d) }, '🎯 Copy it'),
              h('button', { class: 'btn ghost', onclick: () => { S.work.free = d.prog; S.idea = '✏️ Changing ' + d.name; save(); startFree(); } }, 'Change'),
              h('button', { class: 'btn ghost', 'aria-label': 'Delete ' + d.name, onclick: (e) => {
                const b = e.currentTarget;
                if (b.dataset.sure) { gallery = gallery.filter((x) => x.id !== d.id); saveGallery(); makeHome(); } else { b.dataset.sure = '1'; b.textContent = 'Sure? Delete'; }
              } }, '🗑')));
          g.appendChild(card);
        });
        c.appendChild(g);
        root.appendChild(c);
      }
      function startFree() {
        puzzleView(FREE, { mode: 'make' });
        if (S.idea) setStatus('Idea: ' + S.idea + '. ' + statusText(), '');
      }
      function challenge(d) {
        const res = TCS.run(TCS.parse(d.prog), d.start);
        const p = { id: 'g' + d.id, name: d.by + '’s ' + d.name, start: d.start, target: new Set(res.segs.keys()), fewest: d.tiles, by: d.by, tiles: ALL_TILES, level: 'make', sol: d.prog,
          tip: 'Find the corners first. Which part happens again?' };
        // the maker sits out the coding
        const ps = players();
        const mi = ps.findIndex((x) => x.name === d.by);
        if (ps.length > 1 && mi >= 0 && S.coder % ps.length === mi) { S.coder = (mi + 1) % ps.length; save(); }
        S.work[p.id] = S.work[p.id] || '';
        puzzleView(p, { mode: 'challenge', fresh: true });
      }
      // The big view: the picture fills the screen and the turtle draws it again at Calm speed.
      function bigView(d) {
        overlays();
        const ov = h('div', { class: 'celebrate tc-ov tc-big', style: '--pc:#1f4e5f', role: 'dialog', 'aria-label': d.name });
        const pic = h('div', { class: 'tc-big-pic' });
        let gen = 0, tw = null, tm = 0;
        const stop = () => { gen++; clearTimeout(tm); if (tw) { tw.kill(); tw = null; } };
        ov.stop = stop;
        function replay() {
          stop();
          const me = gen;
          const res = TCS.run(TCS.parse(d.prog), d.start);
          const moves = [];
          res.events.forEach((ev) => ev.moves.forEach((m) => moves.push(m)));
          const pts = [[d.start[0], d.start[1]]];
          moves.forEach((m) => pts.push([m[2], m[3]]));
          const B = boundsOf(pts), sw = Math.max(0.24, B.side * 0.03);
          pic.innerHTML = `<svg viewBox="${B.x} ${B.y} ${B.side} ${B.side}" role="img" aria-label="${TD.esc(d.name)}"><rect x="${B.x}" y="${B.y}" width="${B.side}" height="${B.side}" rx="${B.side * 0.04}" fill="#fffdf6"/><g class="tcb-lines"></g><g class="tcb-t">${TURTLE}</g></svg>`;
          const lines = pic.querySelector('.tcb-lines'), tg = pic.querySelector('.tcb-t');
          const sc = Math.max(0.6, B.side * 0.09);
          let deg = d.start[2] * 45;
          const put = (x, y) => tg.setAttribute('transform', `translate(${x} ${y}) rotate(${deg}) scale(${sc})`);
          const line = (m) => {
            const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            ['x1', 'y1', 'x2', 'y2'].forEach((k, i) => ln.setAttribute(k, m[i]));
            ln.setAttribute('stroke', PENS[m[5]] || PENS[0]); ln.setAttribute('stroke-width', sw.toFixed(2)); ln.setAttribute('stroke-linecap', 'round');
            lines.appendChild(ln); return ln;
          };
          put(d.start[0], d.start[1]);
          const g = window.gsap;
          if (RM() || TD.fx.still() || !g || !moves.length) {
            moves.forEach((m) => { if (m[4]) line(m); });
            const last = moves[moves.length - 1];
            if (last) { deg = Math.atan2(last[3] - last[1], last[2] - last[0]) * 180 / Math.PI + 90; put(last[2], last[3]); }
            return;
          }
          // Calm speed, squeezed into about 10 s for a long drawing.
          const per = Math.max(0.12, Math.min(0.5, 10 / moves.length));
          let k = 0;
          const next = () => {
            if (me !== gen || !ov.isConnected) return;
            if (k >= moves.length) { tw = null; return; }
            const m = moves[k++];
            deg = Math.atan2(m[3] - m[1], m[2] - m[0]) * 180 / Math.PI + 90;
            const ln = m[4] ? line([m[0], m[1], m[0], m[1], true, m[5]]) : null;
            const o = { x: m[0], y: m[1] };
            tw = g.to(o, { x: m[2], y: m[3], duration: per, ease: 'none', onUpdate: () => { put(o.x, o.y); if (ln) { ln.setAttribute('x2', o.x); ln.setAttribute('y2', o.y); } },
              onComplete: () => { put(m[2], m[3]); if (ln) { ln.setAttribute('x2', m[2]); ln.setAttribute('y2', m[3]); } tm = setTimeout(next, 40); } });
          };
          tm = setTimeout(next, 350);
        }
        const close = () => { stop(); ov.remove(); };
        const when = designTime(d);
        ov.appendChild(h('div', { class: 'celebrate-in tc-big-in' },
          h('h2', null, d.name),
          h('p', { class: 'tc-big-by' }, 'by ' + d.by + ' · ' + d.tiles + ' tiles' + (when ? ' · ' + new Date(when).toLocaleDateString() : '')),
          pic,
          h('div', { class: 'row center' },
            h('button', { class: 'btn big', onclick: () => { TD.sound('tap'); replay(); } }, '▶ Watch it again'),
            h('button', { class: 'btn', onclick: () => { close(); challenge(d); } }, '🎯 Copy it'),
            h('button', { class: 'btn', onclick: close }, 'Close'))));
        document.body.appendChild(ov);
        replay();
      }
      // Save box: an overlay, so nothing scrolls. Who made it (chips), then a name: one from her idea, two more,
      // or spelled on the on-screen keyboard.
      function saveDesign() {
        const res = TCS.run(W.prog, W.p.start);
        if (!res.segs.size) { setStatus('Nothing is drawn yet. Is the pen lifted?', 'bad'); return; }
        overlays();
        const ps = players();
        let by = maker().name;
        const extra = TD.shuffle(NAMES).slice(0, 3);
        const ideasFor = (who) => {
          const first = ideaName(S.idea, who) || extra[2];
          return [first, who + '’s ' + extra[0], extra[1]].filter((x, i, a) => a.indexOf(x) === i);
        };
        let ideas = ideasFor(by), pick = ideas[0], typed = '';
        const draft = { id: Date.now().toString(36), start: W.p.start.slice(), prog: TCS.fmt(W.prog), tiles: TCS.count(W.prog) };
        const ov = h('div', { class: 'celebrate tc-ov tc-save', style: '--pc:#2a9d8f', role: 'dialog', 'aria-label': 'Save to the gallery' });
        const whoRow = h('div', { class: 'tc-chips' });
        const nameRow = h('div', { class: 'tc-chips' });
        const saveBtn = h('button', { class: 'btn big tc-save-go' }, '💾 Save');
        const kbw = h('div', { class: 'tc-kbw hidden' }, keyboard('', 24, (v) => {
          typed = v.trim();
          if (typed) pick = typed; else if (!ideas.includes(pick)) pick = ideas[0];
          if (nameRow.childNodes.length) drawRows();
        }));
        function drawRows() {
          TD.clear(whoRow); TD.clear(nameRow);
          if (ps.length > 1) ps.forEach((p) => whoRow.appendChild(h('button', { class: 'tc-chip' + (p.name === by ? ' on' : ''), style: '--pc:' + p.color, 'aria-pressed': p.name === by ? 'true' : 'false',
            onclick: () => { const wasIdea = ideas.indexOf(pick); by = p.name; S.maker = by; save(); ideas = ideasFor(by); if (wasIdea >= 0) pick = ideas[wasIdea] || ideas[0]; TD.sound('tap'); drawRows(); } }, p.name)));
          ideas.forEach((nm) => nameRow.appendChild(h('button', { class: 'tc-chip name' + (pick === nm ? ' on' : ''), 'aria-pressed': pick === nm ? 'true' : 'false',
            onclick: () => { pick = nm; TD.sound('tap'); drawRows(); } }, nm)));
          nameRow.appendChild(h('button', { class: 'tc-chip name' + (typed && pick === typed ? ' on' : ''), onclick: () => {
            kbw.classList.remove('hidden'); ov.classList.add('typing'); if (typed) pick = typed; drawRows();
          } }, '✏️ ' + (typed || 'Spell our own name')));
          saveBtn.textContent = '💾 Save “' + pick + '”';
          saveBtn.disabled = !pick;
        }
        saveBtn.onclick = () => {
          if (!pick) return;
          gallery.push(Object.assign(draft, { t: Date.now(), name: pick, by, date: new Date().toLocaleDateString() }));
          saveGallery(); TD.sound('chime');
          S.work.free = ''; S.idea = ''; save();
          ov.remove();
          makeHome();
          const first = root.querySelector('.tc-gcard');
          if (first) TD.fx.land(first);
        };
        drawRows();
        ov.appendChild(h('div', { class: 'celebrate-in tc-save-in' },
          h('h2', null, 'Save to the gallery'),
          h('div', { class: 'tc-save-pic', html: galleryPic(draft, 'aria-hidden="true"') }),
          ps.length > 1 ? h('p', { class: 'tc-lab' }, 'Made by') : null, ps.length > 1 ? whoRow : null,
          h('p', { class: 'tc-lab' }, 'Its name'), nameRow, kbw,
          h('div', { class: 'row center' }, saveBtn, h('button', { class: 'btn ghost', onclick: () => ov.remove() }, 'Cancel'))));
        document.body.appendChild(ov);
      }

      // A shelf of everything made on the train can open one design here.
      const showKey = TD.store.get(ID + ':showMade', null);
      if (showKey != null) {
        TD.store.del(ID + ':showMade');
        const d = gallery.find((x) => String(x.id) === String(showKey));
        if (d) { makeHome(); bigView(d); } else home();
      } else
      home();
      return () => {
        alive = false; stopPlay(); dropOffer(); overlays(); TD.fx.undrag(root); TD.fx.skip();
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
    },
  });

  function injectCss() {
    if (document.getElementById('css-' + ID)) return;
    const css = `
.game-turtlecode .tc-home { max-width: 640px; margin: 0 auto 14px; }
.td-fx-token.tc-tok { border-radius: 0; box-shadow: none; background: none; display: flex; align-items: center; justify-content: center; overflow: visible; }
.td-fx-token.tc-tok .tc-tile { flex: none; position: relative; width: 58px; min-height: 62px; border-radius: 12px; border: 2px solid rgba(35,48,58,.55); box-shadow: 0 6px 8px rgba(35,48,58,.3); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 3px 2px; color: #23303a; background: #fff; font: 800 1rem var(--td-font, inherit); }
.td-fx-token.tc-tok .tc-tile .ic { width: 24px; height: 24px; display: block; }
.td-fx-token.tc-tok .tc-tile .ic svg { width: 100%; height: 100%; display: block; }
.td-fx-token.tc-tok .tc-tile .num { position: absolute; top: 2px; right: 5px; font-weight: 900; font-size: .95rem; }
.td-fx-token.tc-tok .tc-tile .w { font-size: .72rem; font-weight: 800; line-height: 1.1; margin-top: 3px; }
.td-fx-token.tc-tok .t-go { background: #d8ecf2; } .td-fx-token.tc-tok .t-turn { background: #fbe9b9; } .td-fx-token.tc-tok .t-pen { background: #ece3f6; }
.td-fx-token.tc-tok .t-col { background: #fde3d8; } .td-fx-token.tc-tok .t-rep { background: #cfeedd; }
.game-turtlecode .tc-hero svg { width: 150px; height: 150px; display: block; margin: 0 auto 6px; }
.game-turtlecode .tc-goal { font-size: 1.2rem; font-weight: 800; margin: 4px 0 12px; }
.game-turtlecode .tc-levels { display: grid; gap: 10px; max-width: 640px; margin: 0 auto; }
.game-turtlecode .tc-level { display: flex; align-items: center; gap: 12px; text-align: left; padding: 12px 14px; min-height: 72px; border-radius: 16px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); }
.game-turtlecode .tc-lv-n { width: 30px; height: 30px; border-radius: 50%; background: var(--rail); color: #fff; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.game-turtlecode .tc-lv-ic { font-size: 1.8rem; flex: none; }
.game-turtlecode .tc-lv-tx { flex: 1; display: flex; flex-direction: column; }
.game-turtlecode .tc-lv-tx b { font-size: 1.15rem; }
.game-turtlecode .tc-lv-tx span { color: var(--muted); font-size: .92rem; }
.game-turtlecode .tc-lv-done { font-weight: 800; color: var(--leaf); font-size: .9rem; white-space: nowrap; }
.game-turtlecode .tc-players { max-width: 640px; margin: 14px auto 0; }
.game-turtlecode .tc-pchip { display: inline-block; border-radius: 999px; padding: 2px 10px; margin: 2px 4px 2px 0; color: #fff; font-weight: 800; background: var(--pc); font-size: .9rem; }
.game-turtlecode .tc-check { display: flex; align-items: center; gap: 10px; margin-top: 10px; font-weight: 700; min-height: 44px; }
.game-turtlecode .tc-check input { width: 24px; height: 24px; flex: none; }
.game-turtlecode .tc-h { margin: 0; }
.game-turtlecode .tc-pgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }
.game-turtlecode .tc-pz { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px; border-radius: 16px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); text-align: center; }
.game-turtlecode .tc-pz.done { border-color: #9ed3c9; background: #f2fbf8; }
.game-turtlecode .tc-pz-pic svg { width: 120px; height: 120px; display: block; }
.game-turtlecode .tc-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.game-turtlecode .tc-head > .btn { min-width: 48px; padding: 8px 12px; }
.game-turtlecode .tc-head-t { flex: 1; display: flex; flex-direction: column; line-height: 1.25; min-width: 0; }
.game-turtlecode .tc-head-t b { font-size: 1.15rem; }
.game-turtlecode .tc-coder { background: var(--pc); color: #fff; border-radius: 12px; padding: 6px 12px; font-weight: 800; white-space: nowrap; }
.game-turtlecode .tc-guide { display: flex; align-items: center; gap: 10px; background: #fff3cf; border: 2px solid #e0b94a; border-radius: 14px; padding: 8px 10px 8px 14px; margin-bottom: 8px; min-height: 60px; font-weight: 800; font-size: 1.08rem; }
.game-turtlecode .tc-guide-n { background: #e0b94a; color: #3b2a00; border-radius: 8px; padding: 2px 8px; font-size: .85rem; }
.game-turtlecode .tc-guide-t { flex: 1; }
.game-turtlecode .tc-lay { display: flex; flex-direction: column; gap: 10px; }
.game-turtlecode .tc-board { display: flex; justify-content: center; }
.game-turtlecode .tc-svg { width: min(92vw, 44vh, 560px); height: auto; display: block; touch-action: manipulation; }
@media (orientation: landscape) and (min-width: 900px) {
  .game-turtlecode .tc-lay { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 16px; align-items: start; }
  .game-turtlecode .tc-svg { width: min(46vw, calc(100vh - 222px), 640px); }
}
.game-turtlecode .tc-turtle { transform-origin: 0 0; }
.game-turtlecode .tc-turtle.bump .tc-t-body { animation: tc-bump .4s; }
@keyframes tc-bump { 0%,100% { transform: none; } 30% { transform: translateY(-.12px); } 60% { transform: translateY(.08px); } }
@keyframes tc-draw { to { stroke-dashoffset: 0; } }
.game-turtlecode .tc-miss { stroke: #f2b632; stroke-width: .42; stroke-linecap: round; opacity: .8; animation: tc-blink 1.2s ease-in-out infinite; }
.game-turtlecode .tc-extra { stroke: #e4572e; stroke-width: .44; stroke-linecap: round; opacity: .45; }
@keyframes tc-blink { 50% { opacity: .3; } }
.game-turtlecode .tc-side { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.game-turtlecode .tc-status { min-height: 3.1em; font-weight: 800; font-size: 1.05rem; line-height: 1.35; padding: 6px 12px; border-radius: 12px; background: #fff; border: 2px solid var(--line); display: flex; align-items: center; }
.game-turtlecode .tc-status.good { background: #e3f4ef; border-color: #9ed3c9; color: #14584f; }
.game-turtlecode .tc-status.bad { background: #fdeae3; border-color: #f0b49f; color: #8a2d0e; }
.game-turtlecode .tc-status.ask { background: #fff8e3; border-color: #e7cf8a; }
.game-turtlecode .tc-status.run { background: #e8f0f3; border-color: #b9cfd8; color: var(--rail-dark); }
.game-turtlecode .tc-strip-wrap { background: #f3ecdf; border-radius: 14px; padding: 6px; max-height: 34vh; overflow-y: auto; }
.game-turtlecode .tc-strip { display: flex; flex-wrap: wrap; gap: 5px; align-items: stretch; min-height: 68px; position: relative; }
.game-turtlecode .tc-empty { color: var(--muted); font-weight: 700; align-self: center; padding-left: 6px; }
.game-turtlecode .tc-tile { position: relative; width: 58px; min-height: 62px; border-radius: 12px; border: 2px solid rgba(35,48,58,.55); box-shadow: 0 3px 0 rgba(35,48,58,.35); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 3px 2px; color: var(--ink); background: #fff; gap: 0; }
.game-turtlecode .tc-tile .ic { width: 24px; height: 24px; display: block; }
.game-turtlecode .tc-tile .ic svg { width: 100%; height: 100%; display: block; }
.game-turtlecode .tc-tile .num { position: absolute; top: 2px; right: 5px; font-weight: 900; font-size: .95rem; }
.game-turtlecode .tc-tile .w { font-size: .72rem; font-weight: 800; line-height: 1.1; margin-top: 3px; }
.game-turtlecode .tc-tile.big { width: 70px; min-height: 70px; }
.game-turtlecode .tc-tile.big .ic { width: 30px; height: 30px; }
.game-turtlecode .tc-tile.big .w { font-size: .8rem; }
.game-turtlecode .tc-tile.big .num { font-size: 1.15rem; }
.game-turtlecode .t-go { background: #d8ecf2; }
.game-turtlecode .t-turn { background: #fbe9b9; }
.game-turtlecode .t-pen { background: #ece3f6; }
.game-turtlecode .t-col { background: #fde3d8; }
.game-turtlecode .t-rep { background: #cfeedd; }
.game-turtlecode .tc-tile.sel { outline: 4px solid var(--rail); outline-offset: 1px; }
.game-turtlecode .tc-tile.running { transform: translateY(-3px); box-shadow: 0 0 0 4px #f2b632, 0 5px 0 rgba(35,48,58,.35); }
.game-turtlecode .tc-tile:disabled { opacity: .4; }
.game-turtlecode .tc-rep { display: flex; align-items: stretch; gap: 4px; padding: 4px; border-radius: 14px; border: 3px solid #2a9d8f; background: #e9f7ef; }
.game-turtlecode .tc-rep.open { border-style: dashed; background: #f3fbf6; }
.game-turtlecode .tc-rep.sel { outline: 4px solid var(--rail); }
.game-turtlecode .tc-rep-in { display: flex; flex-wrap: wrap; gap: 5px; align-items: stretch; min-width: 40px; }
.game-turtlecode .tc-rep .tc-tile.t-rep .num { position: static; font-size: .9rem; }
.game-turtlecode .tc-rep .tc-tile.t-rep .ic { width: 18px; height: 18px; }
.game-turtlecode .tc-slot { width: 34px; min-height: 62px; border-radius: 10px; border: 2px dashed #c9bea8; background: transparent; color: #9a8e78; font-weight: 900; font-size: 1.2rem; }
.game-turtlecode .tc-caret { width: 6px; min-height: 62px; border-radius: 3px; background: var(--coral); animation: tc-caret 1s steps(2) infinite; }
@keyframes tc-caret { 50% { opacity: .25; } }
.game-turtlecode .tc-actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; min-height: 0; }
.game-turtlecode .tc-actions:empty { display: none; }
.game-turtlecode .tc-actions .btn { min-height: 44px; padding: 6px 12px; }
.game-turtlecode .tc-del { border-color: var(--coral); color: #a8361a; box-shadow: 0 3px 0 var(--coral); }
.game-turtlecode .tc-swatch { width: 44px; height: 44px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 0 2px var(--line); }
.game-turtlecode .tc-swatch.on { box-shadow: 0 0 0 4px var(--ink); }
.game-turtlecode .tc-repn { min-width: 70px; text-align: center; }
.game-turtlecode .tc-pal { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px; background: #fff; border: 2px solid var(--line); border-radius: 14px; }
.game-turtlecode .tc-runbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.game-turtlecode .tc-runbar .btn.big { min-height: 56px; padding: 8px 18px; }
.game-turtlecode .tc-spd { min-height: 44px; padding: 6px 10px; white-space: nowrap; flex: none; }
.game-turtlecode .tc-lay.busy .tc-pal, .game-turtlecode .tc-lay.busy .tc-strip, .game-turtlecode .tc-lay.busy .tc-actions { pointer-events: none; }
.game-turtlecode .tc-lay.busy .tc-pal { opacity: .5; }
.game-turtlecode .tc-glow { position: relative; z-index: 2; animation: tc-glow 1.1s ease-in-out infinite !important; }
@keyframes tc-glow { 0%,100% { box-shadow: 0 0 0 3px #f2b632, 0 0 14px 4px rgba(242,182,50,.8); } 50% { box-shadow: 0 0 0 6px #f2b632, 0 0 22px 8px rgba(242,182,50,.45); } }
.game-turtlecode .tc-ideas { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 8px; margin-top: 8px; }
.game-turtlecode .tc-idea { display: flex; align-items: center; gap: 10px; min-height: 60px; padding: 8px 12px; border-radius: 14px; border: 2px solid var(--line); background: #fffdf6; text-align: left; box-shadow: 0 3px 0 var(--line); color: var(--ink); }
.game-turtlecode .tc-idea span { font-size: 1.6rem; }
.game-turtlecode .tc-gal { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 10px; }
.game-turtlecode .tc-gcard { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px; border: 2px solid var(--line); border-radius: 16px; text-align: center; }
.game-turtlecode .tc-gcard .btn { min-height: 44px; padding: 6px 10px; }
.game-turtlecode .tc-gcard .row { gap: 6px; }
.game-turtlecode .tc-gpic { padding: 0; border: 2px solid #e4dccd; border-radius: 12px; background: #fffdf6; width: 100%; max-width: 160px; aspect-ratio: 1; overflow: hidden; }
.game-turtlecode .tc-gpic svg { width: 100%; height: 100%; display: block; }
.game-turtlecode .tc-maker { border: 0; font: inherit; font-weight: 800; min-height: 44px; box-shadow: 0 3px 0 rgba(0,0,0,.25); }
.game-turtlecode .tc-guide.end { flex-wrap: wrap; }
.game-turtlecode .tc-guide-btns { display: flex; flex-wrap: wrap; gap: 8px; }
.game-turtlecode .tc-guide.end .tc-guide-btns { flex: 1 1 auto; justify-content: flex-end; }
@media (max-width: 520px) { .game-turtlecode .tc-guide.end .tc-guide-btns { flex-basis: 100%; flex-wrap: nowrap; justify-content: flex-start; } .game-turtlecode .tc-guide-btns .btn { padding: 6px 12px; font-size: .95rem; } }
.tc-ov { padding: 14px; }
.tc-ov .celebrate-in { max-width: 640px; width: 100%; gap: 10px; }
.tc-ov h2 { margin: 0; font-size: 1.7rem; }
.tc-ov .tc-lab { margin: 0; font-weight: 800; }
.tc-ov .tc-chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.tc-ov .tc-chip { min-height: 48px; padding: 6px 16px; border-radius: 999px; border: 3px solid #fff; background: rgba(255,255,255,.14); color: #fff; font: inherit; font-weight: 800; font-size: 1.05rem; }
.tc-ov .tc-chip.on { background: #fff; color: #17675d; box-shadow: 0 0 0 3px var(--pc), 0 0 0 6px #fff; }
.tc-ov .tc-chip:not(.name).on { background: var(--pc); color: #fff; }
.tc-ov .tc-save-pic svg { width: 120px; height: 120px; display: block; border-radius: 12px; }
.tc-ov .tc-save-go:disabled { opacity: .6; }
.tc-ov .hidden { display: none; }
.tc-ov .tc-kbw { width: 100%; }
.tc-ov .kb { max-width: 620px; margin: 0 auto; }
.tc-ov .kb-out { min-height: 50px; border: 3px solid #fff; border-radius: 14px; background: #fffdf8; color: var(--ink); font-size: 1.35rem; font-weight: 800; padding: 6px 14px; margin-bottom: 6px; text-align: center; }
.tc-ov .kb-row { display: flex; gap: 5px; justify-content: center; margin-top: 5px; }
.tc-ov .kb-row button { flex: 1 1 0; max-width: 54px; min-height: 48px; border-radius: 10px; border: 2px solid #fff; background: #fff; color: var(--ink); font: inherit; font-weight: 800; font-size: 1.1rem; box-shadow: 0 2px 0 rgba(0,0,0,.25); padding: 0; }
.tc-ov .kb-row button.w { max-width: 200px; flex-grow: 4; font-size: .95rem; }
.tc-ov .kb-row button.m { max-width: 90px; flex-grow: 1.6; font-size: .95rem; }
.tc-ov .tc-big-by { margin: 0; font-weight: 700; }
.tc-ov .tc-big-pic svg { width: min(86vw, calc(100vh - 260px), 640px); height: auto; display: block; border-radius: 18px; box-shadow: 0 6px 20px rgba(0,0,0,.3); }
@media (max-width: 520px), (max-height: 760px) {
  .tc-ov h2 { font-size: 1.35rem; }
  .tc-ov .celebrate-in { gap: 8px; }
  .tc-ov.typing .tc-save-pic { display: none; }
  .tc-ov .tc-chip { min-height: 44px; padding: 4px 12px; font-size: .98rem; }
  .tc-ov .kb-row { gap: 3px; }
  .tc-ov .kb-row button { min-height: 44px; font-size: 1rem; }
}
@media (max-width: 520px) {
  .game-turtlecode .tc-tile { width: 50px; min-height: 56px; }
  .game-turtlecode .tc-tile.big { width: 52px; min-height: 60px; }
  .game-turtlecode .tc-tile.big .ic { width: 24px; height: 24px; }
  .game-turtlecode .tc-tile .w, .game-turtlecode .tc-tile.big .w { font-size: .66rem; }
  .game-turtlecode .tc-pal { gap: 5px; padding: 6px; }
  .game-turtlecode .tc-slot, .game-turtlecode .tc-caret { min-height: 56px; }
  .game-turtlecode .tc-status { font-size: .95rem; }
  .game-turtlecode .tc-svg { width: min(80vw, 30vh); }
  .game-turtlecode .tc-spd { padding: 4px 8px; font-size: .9rem; }
  .game-turtlecode .tc-coder { padding: 6px 9px; font-size: .9rem; }
  .game-turtlecode .tc-guide { font-size: .95rem; min-height: 0; padding: 6px 8px 6px 10px; gap: 8px; }
  .game-turtlecode .tc-head { margin-bottom: 6px; }
  .game-turtlecode .tc-head-t > span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: .8rem; }
  .game-turtlecode .tc-head-t b { font-size: 1.05rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .game-turtlecode .tc-lay, .game-turtlecode .tc-side { gap: 6px; }
  .game-turtlecode .tc-status { min-height: 2.8em; padding: 4px 10px; }
  .game-turtlecode .tc-strip-wrap { max-height: 15vh; padding: 4px; }
  .game-turtlecode .tc-strip { min-height: 58px; }
  .game-turtlecode .tc-runbar { gap: 6px; }
  .game-turtlecode .tc-runbar .btn.big { min-height: 48px; padding: 6px 14px; font-size: 1.05rem; }
  .game-turtlecode .tc-runbar .btn { padding: 6px 10px; }
}
@media (orientation: landscape) and (min-width: 900px) {
  .game-turtlecode .tc-strip-wrap { max-height: 24vh; }
  .game-turtlecode .tc-tile.big { width: 62px; min-height: 64px; }
  .game-turtlecode .tc-runbar .btn.big { min-height: 50px; padding: 6px 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .game-turtlecode .tc-glow { animation: none !important; box-shadow: 0 0 0 5px #f2b632, 0 0 16px 6px rgba(242,182,50,.7); }
  .game-turtlecode .tc-miss, .game-turtlecode .tc-caret { animation: none; }
}`;
    document.head.appendChild(TD.h('style', { id: 'css-' + ID }, css));
  }
})();
