// games/treasureisland.js — Treasure Island: one player is the Pirate. They hide treasure on an island map
// (A–H across, 1–8 down) and give 3 clues. The others dig; the iPad says warmer or colder. Fewest digs wins.
// Levels: Starter (6×6, the iPad writes the clues), Pirate (8×8, you write them), Expert (squares and compass
// directions only), Make your own (draw the island on paper; the iPad only keeps the secret and says warmer/colder).
// Game in progress: 'treasureisland:game' (v: 1). Every island comes from a seeded generator.
(function () {
  'use strict';
  const KEY = 'treasureisland:game', OKEY = 'treasureisland:opts';
  const LET = 'ABCDEFGH';
  const DIRS = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
  const DNAME = { N: 'north', E: 'east', S: 'south', W: 'west' };
  const FEAT = {
    palm: { name: 'palm tree', from: 'a palm tree', with: 'a palm tree', any: 'any palm trees', icon: '🌴' },
    hill: { name: 'hill', from: 'a hill', with: 'a hill', any: 'any hills', icon: '⛰️' },
    rocks: { name: 'rocks', from: 'a rock', with: 'rocks', any: 'any rocks', icon: '🪨' },
    river: { name: 'river', from: 'the river', with: 'the river', any: 'the river', icon: '〰️' },
    cave: { name: 'cave', from: 'the cave', with: 'the cave', any: 'the cave', icon: '🕳️', unique: true },
    lighthouse: { name: 'lighthouse', from: 'the lighthouse', with: 'the lighthouse', any: 'the lighthouse', icon: '🗼', unique: true },
    lagoon: { name: 'lagoon', from: 'the lagoon', with: 'the lagoon', any: 'the lagoon', icon: '💧', unique: true },
    wreck: { name: 'shipwreck', from: 'the shipwreck', with: 'the shipwreck', any: 'the shipwreck', icon: '⚓', unique: true },
  };
  const LEVELS = {
    starter: { name: 'Starter', n: 6, sub: '6×6 island. The iPad writes the clues.' },
    pirate: { name: 'Pirate', n: 8, sub: '8×8 island. The Pirate writes the clues.' },
    expert: { name: 'Expert', n: 8, sub: 'Clues may only use squares and compass directions.' },
    paper: { name: 'Make your own', n: 8, sub: 'Draw your own island on paper. The iPad keeps the secret.' },
  };
  const NAME_A = ['Coconut', 'Turtle', 'Parrot', 'Crab', 'Mango', 'Seagull', 'Dolphin', 'Pepper', 'Starfish', 'Lantern', 'Saffron', 'Mint', 'Pelican', 'Octopus', 'Sunset', 'Barnacle'];
  const NAME_B = ['Island', 'Isle', 'Key', 'Island', 'Cay', 'Island'];

  // ---------- seeded random numbers ----------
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

  // ---------- the island generator ----------
  // map = { n, name, land: [0/1], feat: [key|null], river: [indices from hill to sea], seed, paper }
  function genMap(n, seed) {
    const R = rng(seed);
    const pick = (arr) => arr[Math.floor(R() * arr.length)];
    const nb4 = (i) => { const r = Math.floor(i / n), c = i % n; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]; };
    const inG = (r, c) => r >= 0 && c >= 0 && r < n && c < n;
    for (let tries = 0; tries < 400; tries++) {
      const land = new Array(n * n).fill(0);
      const m = (n - 1) / 2, cx = m + (R() - 0.5) * 0.9, cy = m + (R() - 0.5) * 0.9;
      const rx = n * (0.34 + R() * 0.12), ry = n * (0.34 + R() * 0.12);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const d = Math.sqrt(((c - cx) / rx) ** 2 + ((r - cy) / ry) ** 2);
        land[r * n + c] = 1 - d + (R() - 0.5) * 0.6 > 0.12 ? 1 : 0;
      }
      [0, n - 1, n * (n - 1), n * n - 1].forEach((i) => { land[i] = 0; });
      // keep the biggest piece of land
      const seen = new Array(n * n).fill(-1);
      let best = -1, bestSize = 0;
      for (let i = 0; i < n * n; i++) {
        if (!land[i] || seen[i] >= 0) continue;
        const q = [i]; seen[i] = i; let size = 0;
        while (q.length) {
          const j = q.pop(); size++;
          for (const [a, b] of nb4(j)) if (inG(a, b) && land[a * n + b] && seen[a * n + b] < 0) { seen[a * n + b] = i; q.push(a * n + b); }
        }
        if (size > bestSize) { bestSize = size; best = i; }
      }
      for (let i = 0; i < n * n; i++) if (seen[i] !== best) land[i] = 0;
      const lo = n === 6 ? 15 : 26, hi = n === 6 ? 23 : 40;
      if (bestSize < lo || bestSize > hi) continue;

      const feat = new Array(n * n).fill(null);
      const isSea = (r, c) => !inG(r, c) || !land[r * n + c];
      const coastal = (i) => land[i] && nb4(i).some(([a, b]) => isSea(a, b));
      const free = (i) => land[i] && !feat[i];
      const landCells = () => land.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
      const corner = (i) => [0, n - 1, n * (n - 1), n * n - 1].includes(i);
      const seaByLand = () => land.map((v, i) => (!v && !corner(i) && !feat[i] && nb4(i).some(([a, b]) => inG(a, b) && land[a * n + b]) ? i : -1)).filter((i) => i >= 0);
      const dist = (a, b) => Math.abs(Math.floor(a / n) - Math.floor(b / n)) + Math.abs((a % n) - (b % n));

      // hills, away from the coast if possible
      const nHills = n === 6 ? 1 + Math.floor(R() * 2) : 2 + Math.floor(R() * 2);
      for (let k = 0; k < nHills; k++) {
        const inner = landCells().filter((i) => free(i) && !coastal(i));
        const pool = inner.length ? inner : landCells().filter(free);
        if (pool.length) feat[pick(pool)] = 'hill';
      }
      // a river from a hill down to the sea (shortest way over free land)
      let river = [];
      if (n === 8 || R() < 0.6) {
        const hills = landCells().filter((i) => feat[i] === 'hill');
        for (const hl of TD.shuffle(hills)) {
          const prev = new Array(n * n).fill(-2); prev[hl] = -1;
          const q = [hl]; let end = -1;
          while (q.length && end < 0) {
            const j = q.shift();
            for (const [a, b] of TD.shuffle(nb4(j))) {
              if (!inG(a, b)) continue;
              const k = a * n + b;
              if (prev[k] !== -2 || !free(k)) continue;
              prev[k] = j;
              if (coastal(k)) { end = k; break; }
              q.push(k);
            }
          }
          if (end < 0) continue;
          const path = []; for (let k = end; k !== hl; k = prev[k]) path.unshift(k);
          if (path.length < 1 || path.length > (n === 6 ? 3 : 5)) continue;
          path.forEach((k) => { feat[k] = 'river'; });
          const r = Math.floor(end / n), c = end % n;
          const mouth = nb4(end).find(([a, b]) => isSea(a, b));
          river = [hl].concat(path).concat([mouth ? (inG(mouth[0], mouth[1]) ? mouth[0] * n + mouth[1] : -1 - (mouth[0] < 0 ? 0 : mouth[0] >= n ? 1 : mouth[1] < 0 ? 2 : 3) * 100 - (r * n + c)) : end]);
          break;
        }
      }
      // lagoon: a pool inside the land
      const inner = landCells().filter((i) => free(i) && !coastal(i));
      const lagPool = inner.length ? inner : landCells().filter((i) => free(i));
      if (!lagPool.length) continue;
      feat[pick(lagPool)] = 'lagoon';
      // cave, next to a hill if possible
      const hillsNow = landCells().filter((i) => feat[i] === 'hill');
      const byHill = landCells().filter((i) => free(i) && hillsNow.some((hl) => Math.abs(Math.floor(hl / n) - Math.floor(i / n)) <= 1 && Math.abs((hl % n) - (i % n)) <= 1));
      const cavePool = byHill.length ? byHill : landCells().filter(free);
      if (!cavePool.length) continue;
      const cave = pick(cavePool); feat[cave] = 'cave';
      // lighthouse on the coast, far from the cave
      const coast = landCells().filter((i) => free(i) && coastal(i)).sort((a, b) => dist(b, cave) - dist(a, cave));
      if (!coast.length) continue;
      feat[coast[Math.floor(R() * Math.min(3, coast.length))]] = 'lighthouse';
      // palm trees, mostly on the coast
      const nPalms = n === 6 ? 3 : 4 + Math.floor(R() * 3);
      for (let k = 0; k < nPalms; k++) {
        const cs = landCells().filter((i) => free(i) && coastal(i));
        const pool = cs.length && R() < 0.75 ? cs : landCells().filter(free);
        if (pool.length) feat[pick(pool)] = 'palm';
      }
      // rocks and a shipwreck in the sea next to the land
      const nRocks = n === 6 ? 2 : 3 + Math.floor(R() * 2);
      for (let k = 0; k < nRocks; k++) { const pool = seaByLand(); if (pool.length) feat[pick(pool)] = 'rocks'; }
      const wp = seaByLand(); if (!wp.length) continue;
      feat[pick(wp)] = 'wreck';
      const diggable = landCells().filter((i) => feat[i] !== 'lagoon' && feat[i] !== 'river');
      if (diggable.length < (n === 6 ? 11 : 18)) continue;
      return { n, name: pick(NAME_A) + ' ' + pick(NAME_B), land, feat, river, seed, paper: false };
    }
    return null;
  }
  function paperMap(n) {
    return { n, name: 'Your paper island', land: new Array(n * n).fill(1), feat: new Array(n * n).fill(null), river: [], seed: 0, paper: true };
  }
  // The island for "Try a quick one": made by hand so the steps always work.
  const QUICK = (() => {
    const rows = ['~~~r~~', '~.h.l~', '~c.p.~', '..g.pw', '~p.v.~', '~~~v~~'];
    const n = 6, land = [], feat = [];
    const code = { h: 'hill', l: 'lighthouse', c: 'cave', p: 'palm', g: 'lagoon', v: 'river', r: 'rocks', w: 'wreck' };
    rows.forEach((row) => [...row].forEach((ch) => {
      const sea = ch === '~' || ch === 'r' || ch === 'w';
      land.push(sea ? 0 : 1); feat.push(code[ch] || null);
    }));
    land[5 * n + 3] = 1; // the river mouth square at D6 is land
    return { n, name: 'Practice Island', land, feat, river: [4 * n + 3, 5 * n + 3, -1 - 100 - (5 * n + 3)], seed: 1, paper: false };
  })();

  // ---------- clues ----------
  const coord = (i, n) => LET[i % n] + (Math.floor(i / n) + 1);
  const diggable = (map, i) => map.land[i] && map.feat[i] !== 'lagoon' && map.feat[i] !== 'river';
  const steps = (a, b, n) => Math.abs(Math.floor(a / n) - Math.floor(b / n)) + Math.abs((a % n) - (b % n));
  const present = (map) => Object.keys(FEAT).filter((k) => map.feat.includes(k));
  const sqOf = (cl, n) => (cl.sc != null && cl.sr != null ? cl.sr * n + cl.sc : null);
  // Every square (that can hold treasure) that fits one clue.
  function fits(cl, map) {
    const n = map.n, out = [];
    const all = []; for (let i = 0; i < n * n; i++) if (diggable(map, i)) all.push(i);
    const R = (i) => Math.floor(i / n), C = (i) => i % n;
    if (cl.t === 'walk') {
      const sq = sqOf(cl, n);
      const srcs = sq != null ? [sq] : map.feat.map((f, i) => (f === cl.f ? i : -1)).filter((i) => i >= 0);
      const [dr, dc] = DIRS[cl.d];
      for (const s of srcs) {
        const r = R(s) + dr * cl.n, c = C(s) + dc * cl.n;
        if (r >= 0 && c >= 0 && r < n && c < n && diggable(map, r * n + c) && !out.includes(r * n + c)) out.push(r * n + c);
      }
      return out;
    }
    if (cl.t === 'notnear') return all.filter((i) => !map.feat.some((f, j) => f === cl.f && Math.abs(R(i) - R(j)) <= 1 && Math.abs(C(i) - C(j)) <= 1));
    if (cl.t === 'with') return all.filter((i) => map.feat[i] === cl.f);
    if (cl.t === 'dir') {
      const ref = cl.f ? map.feat.indexOf(cl.f) : sqOf(cl, n);
      if (ref == null || ref < 0) return [];
      return all.filter((i) => (cl.d === 'N' ? R(i) < R(ref) : cl.d === 'S' ? R(i) > R(ref) : cl.d === 'E' ? C(i) > C(ref) : C(i) < C(ref)));
    }
    if (cl.t === 'line') return all.filter((i) => (cl.line.type === 'col' ? C(i) === cl.line.v : R(i) === cl.line.v));
    if (cl.t === 'steps') { const sq = sqOf(cl, n); return all.filter((i) => steps(i, sq, n) === cl.n); }
    return [];
  }
  const isTrue = (cl, map, T) => fits(cl, map).includes(T);
  function fitAll(clues, map) {
    let set = null;
    for (const cl of clues) { const f = fits(cl, map); set = set ? set.filter((i) => f.includes(i)) : f; }
    return set || [];
  }
  const B = '___';
  function clueText(cl, n) {
    const sq = sqOf(cl, n);
    const sqT = sq != null ? coord(sq, n) : (cl.sc != null ? LET[cl.sc] : B) + (cl.sr != null ? cl.sr + 1 : (cl.sc != null ? B : ''));
    const num = cl.n != null ? cl.n : B;
    const dir = cl.d ? DNAME[cl.d] : B;
    if (cl.t === 'walk') {
      const from = cl.f ? FEAT[cl.f].from : cl.expert ? sqT : 'the ' + B;
      return 'From ' + from + ', walk ' + num + ' square' + (cl.n === 1 ? '' : 's') + ' ' + dir + '.';
    }
    if (cl.t === 'notnear') return 'It is not near ' + (cl.f ? FEAT[cl.f].any : 'any ' + B) + '.';
    if (cl.t === 'with') return 'It is in a square with ' + (cl.f ? FEAT[cl.f].with : 'a ' + B) + '.';
    if (cl.t === 'dir') return 'It is ' + dir + ' of ' + (cl.expert ? sqT : cl.f ? FEAT[cl.f].from : 'the ' + B) + '.';
    if (cl.t === 'line') return cl.line ? (cl.line.type === 'col' ? 'It is in column ' + LET[cl.line.v] + '.' : 'It is in row ' + (cl.line.v + 1) + '.') : 'It is in column ' + B + ' or row ' + B + '.';
    if (cl.t === 'steps') return 'It is ' + num + ' step' + (cl.n === 1 ? '' : 's') + ' from ' + sqT + '.';
    return '';
  }
  // Which blanks each clue starter has, for the Pirate and Expert levels.
  const TPLS = {
    pirate: [['walk', 'From the ___, walk ___ squares ___'], ['notnear', 'It is not near any ___'], ['with', 'It is in a square with a ___'], ['dir', 'It is ___ of the ___']],
    expert: [['walk', 'From ___, walk ___ squares ___'], ['dir', 'It is ___ of square ___'], ['line', 'It is in column ___ or row ___'], ['steps', 'It is ___ steps from square ___']],
  };
  function blanksOf(cl) {
    if (cl.t === 'walk') return cl.expert ? ['sc', 'sr', 'n', 'd'] : ['f', 'n', 'd'];
    if (cl.t === 'notnear' || cl.t === 'with') return ['f'];
    if (cl.t === 'dir') return cl.expert ? ['d', 'sc', 'sr'] : ['d', 'f'];
    if (cl.t === 'line') return ['line'];
    if (cl.t === 'steps') return ['n', 'sc', 'sr'];
    return [];
  }
  const complete = (cl) => !!cl && !!cl.t && blanksOf(cl).every((k) => cl[k] != null);
  function featOpts(cl, map) {
    const pr = present(map);
    if (cl.t === 'walk') return pr.filter((k) => k !== 'river');
    if (cl.t === 'with') return pr.filter((k) => ['palm', 'hill', 'cave', 'lighthouse'].includes(k));
    if (cl.t === 'dir') return pr.filter((k) => FEAT[k].unique);
    return pr;
  }
  // All true clues the iPad can think of for treasure square T.
  function trueClues(map, T, level, R) {
    const n = map.n, out = [];
    const add = (cl) => { if (isTrue(cl, map, T)) out.push(cl); };
    if (level !== 'expert') {
      for (const f of featOpts({ t: 'walk' }, map)) for (const d of 'NESW') for (let k = 1; k < n; k++) add({ t: 'walk', f, n: k, d });
      for (const f of featOpts({ t: 'notnear' }, map)) add({ t: 'notnear', f });
      for (const f of featOpts({ t: 'with' }, map)) add({ t: 'with', f });
      for (const f of featOpts({ t: 'dir' }, map)) for (const d of 'NESW') add({ t: 'dir', f, d });
    } else {
      const r = Math.floor(T / n), c = T % n;
      for (const d of 'NESW') for (let k = 1; k <= 4; k++) {
        const sr = r - DIRS[d][0] * k, sc = c - DIRS[d][1] * k;
        if (sr >= 0 && sc >= 0 && sr < n && sc < n) add({ t: 'walk', expert: true, sc, sr, n: k, d });
      }
      for (let k = 0; k < 10; k++) {
        const sc = Math.floor(R() * n), sr = Math.floor(R() * n);
        for (const d of 'NESW') add({ t: 'dir', expert: true, sc, sr, d });
        const st = steps(T, sr * n + sc, n);
        if (st >= 2 && st <= 6) add({ t: 'steps', expert: true, sc, sr, n: st });
      }
      add({ t: 'line', line: { type: 'col', v: c } });
      add({ t: 'line', line: { type: 'row', v: r } });
    }
    const seenT = new Set();
    return out.filter((cl) => { const k = clueText(cl, n); if (seenT.has(k)) return false; seenT.add(k); return true; });
  }
  // The iPad picks 3 clues that point to one square if it can. Starter prefers one "walk" clue to count along.
  function autoClues(map, T, level, R) {
    const all = trueClues(map, T, level, R).slice(0, 60);
    let best = null, bestScore = -1e9;
    const N = all.length, NN = map.n * map.n;
    const F = all.map((cl) => { const m = new Uint8Array(NN); fits(cl, map).forEach((i) => { m[i] = 1; }); return m; });
    const sizes = F.map((m) => m.reduce((x, y) => x + y, 0));
    for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) for (let c = b + 1; c < N; c++) {
      const set = [all[a], all[b], all[c]];
      let size = 0;
      for (let i = 0; i < NN; i++) size += F[a][i] & F[b][i] & F[c][i];
      const types = new Set(set.map((x) => x.t)).size;
      const walks = set.filter((x) => x.t === 'walk').length;
      const solo = [a, b, c].filter((k) => all[k].t !== 'walk' && sizes[k] === 1).length;
      let sc = -size * 10 + types * 3 + (level === 'starter' ? (walks === 1 ? 6 : -4 * walks) : (walks <= 1 ? 2 : -3)) - solo * 3 + R() * 2.5;
      if (size === 1) sc += 20;
      if (sc > bestScore) { bestScore = sc; best = set; }
    }
    return best || all.slice(0, 3);
  }

  // ---------- drawing the map ----------
  const S0 = 50, ML = 26, MT = 26;
  function featSvg(f, x, y) {
    switch (f) {
      case 'palm': return `<g><ellipse cx="${x + 26}" cy="${y + 44}" rx="11" ry="3" fill="#000" opacity=".12"/>` +
        `<path d="M${x + 25} ${y + 44} Q${x + 21} ${y + 31} ${x + 27} ${y + 17}" stroke="#8a5a2b" stroke-width="4.5" fill="none" stroke-linecap="round"/>` +
        `<path d="M${x + 27} ${y + 17} q-9 -7 -18 1 M${x + 27} ${y + 17} q9 -8 18 0 M${x + 27} ${y + 17} q-4 -11 -13 -10 M${x + 27} ${y + 17} q6 -11 14 -9 M${x + 27} ${y + 17} q-12 2 -14 11 M${x + 27} ${y + 17} q12 1 14 11" stroke="#2e7d32" stroke-width="4.5" fill="none" stroke-linecap="round"/>` +
        `<circle cx="${x + 25}" cy="${y + 20}" r="2.6" fill="#6d4c2f"/><circle cx="${x + 29.5}" cy="${y + 20.5}" r="2.6" fill="#6d4c2f"/></g>`;
      case 'hill': return `<g><path d="M${x + 4} ${y + 43} Q${x + 16} ${y + 8} ${x + 26} ${y + 9} Q${x + 36} ${y + 8} ${x + 46} ${y + 43} Z" fill="#7d9a4c" stroke="#5f7a37" stroke-width="2"/>` +
        `<path d="M${x + 17} ${y + 22} Q${x + 26} ${y + 6} ${x + 35} ${y + 22} Q${x + 26} ${y + 17} ${x + 17} ${y + 22} Z" fill="#b6cc7a"/></g>`;
      case 'lagoon': return `<g><ellipse cx="${x + 25}" cy="${y + 26}" rx="19" ry="14" fill="#7fd3e6" stroke="#3f9fc2" stroke-width="2.5"/>` +
        `<path d="M${x + 15} ${y + 25} q5 -4 10 0 t10 0 M${x + 19} ${y + 31} q4 -3 8 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/></g>`;
      case 'cave': return `<g><path d="M${x + 5} ${y + 43} Q${x + 8} ${y + 12} ${x + 25} ${y + 10} Q${x + 42} ${y + 12} ${x + 45} ${y + 43} Z" fill="#938d83" stroke="#6e6960" stroke-width="2"/>` +
        `<path d="M${x + 16} ${y + 43} Q${x + 16} ${y + 24} ${x + 25} ${y + 24} Q${x + 34} ${y + 24} ${x + 34} ${y + 43} Z" fill="#2b2622"/>` +
        `<path d="M${x + 12} ${y + 20} q6 -6 12 -6" stroke="#b9b3a8" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>`;
      case 'lighthouse': return `<g><path d="M${x + 12} ${y + 12} L${x + 3} ${y + 7} M${x + 38} ${y + 12} L${x + 47} ${y + 7}" stroke="#f2b632" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M${x + 18} ${y + 45} L${x + 21} ${y + 17} L${x + 29} ${y + 17} L${x + 32} ${y + 45} Z" fill="#fff" stroke="#23303a" stroke-width="2"/>` +
        `<path d="M${x + 19.6} ${y + 30} L${x + 30.4} ${y + 30} L${x + 31} ${y + 37} L${x + 19} ${y + 37} Z M${x + 20.8} ${y + 20} L${x + 29.2} ${y + 20} L${x + 29.6} ${y + 24} L${x + 20.4} ${y + 24} Z" fill="#e4572e"/>` +
        `<rect x="${x + 19}" y="${y + 9}" width="12" height="8" rx="2" fill="#f2b632" stroke="#23303a" stroke-width="2"/>` +
        `<path d="M${x + 18} ${y + 9} L${x + 25} ${y + 3} L${x + 32} ${y + 9} Z" fill="#e4572e" stroke="#23303a" stroke-width="2"/></g>`;
      case 'rocks': return `<g><path d="M${x + 8} ${y + 36} q12 -4 22 0 M${x + 22} ${y + 26} q10 -3 20 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>` +
        `<ellipse cx="${x + 19}" cy="${y + 31}" rx="11" ry="8" fill="#7d8188" stroke="#55595f" stroke-width="2"/>` +
        `<ellipse cx="${x + 33}" cy="${y + 22}" rx="8" ry="6.5" fill="#8f939a" stroke="#55595f" stroke-width="2"/>` +
        `<ellipse cx="${x + 16}" cy="${y + 28}" rx="4" ry="2.5" fill="#b4b8be"/></g>`;
      case 'wreck': return `<g transform="rotate(-14 ${x + 25} ${y + 30})"><path d="M${x + 6} ${y + 30} L${x + 44} ${y + 30} L${x + 38} ${y + 40} L${x + 12} ${y + 40} Z" fill="#8a5a2b" stroke="#5a3a1a" stroke-width="2"/>` +
        `<path d="M${x + 12} ${y + 34} H${x + 38}" stroke="#5a3a1a" stroke-width="1.5"/>` +
        `<path d="M${x + 24} ${y + 30} L${x + 22} ${y + 9}" stroke="#5a3a1a" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M${x + 22.5} ${y + 12} L${x + 34} ${y + 19} L${x + 27} ${y + 21} L${x + 31} ${y + 25} L${x + 23.5} ${y + 25} Z" fill="#f5ecd9" stroke="#8a7a5a" stroke-width="1.5"/></g>`;
      default: return '';
    }
  }
  // o: { aim, digs: [{i, kind}], treasure, glow: [i], fits: [i], path: [i], blank, label }
  // Drawn round (0, 0), the centre of its square; it stands a little to the left so the dig mark still shows.
  const EXPLORER = (col) => `<g transform="translate(-14 -4)"><ellipse cx="0" cy="17" rx="9" ry="3" fill="#000" opacity=".2"/>` +
    `<path d="M-6 16 L-5 4 Q0 -1 5 4 L6 16 Z" fill="${col || '#2f6fb3'}" stroke="#23303a" stroke-width="1.6"/>` +
    `<circle cx="0" cy="-3" r="6" fill="#f5cfa6" stroke="#23303a" stroke-width="1.6"/>` +
    `<path d="M-10 -6 L10 -6 L6 -9 Q0 -16 -6 -9 Z" fill="${col || '#2f6fb3'}" stroke="#23303a" stroke-width="1.6"/></g>`;
  function mapSvg(map, o) {
    o = o || {};
    const n = map.n, W = ML + n * S0 + 8, H = MT + n * S0 + 8;
    const X = (i) => ML + (i % n) * S0, Y = (i) => MT + Math.floor(i / n) * S0;
    const R = rng(map.seed + 99);
    let s = `<svg class="board-svg ti-map" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label || 'Island map'}">`;
    s += `<defs><linearGradient id="ti-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc0e0"/><stop offset="1" stop-color="#3f97c4"/></linearGradient></defs>`;
    s += `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="#f3e6c8" stroke="#c9b27f" stroke-width="2"/>`;
    s += `<rect x="${ML}" y="${MT}" width="${n * S0}" height="${n * S0}" rx="6" fill="${map.paper ? '#fbf6e8' : 'url(#ti-sea)'}"/>`;
    if (!map.paper) {
      for (let k = 0; k < n * 2; k++) { // little waves
        const x = ML + R() * (n * S0 - 20), y = MT + R() * (n * S0 - 10);
        s += `<path d="M${x} ${y} q5 -4 10 0 t10 0" stroke="#fff" stroke-width="1.8" fill="none" opacity=".45"/>`;
      }
      // sand under the land, then grass (overlapping squares make one coastline)
      for (let i = 0; i < n * n; i++) if (map.land[i]) s += `<rect x="${X(i) - 6}" y="${Y(i) - 6}" width="${S0 + 12}" height="${S0 + 12}" rx="18" fill="#efd89f"/>`;
      for (let i = 0; i < n * n; i++) if (map.land[i]) s += `<rect x="${X(i) - 0.5}" y="${Y(i) - 0.5}" width="${S0 + 1}" height="${S0 + 1}" fill="#93c66e"/>`;
      for (let i = 0; i < n * n; i++) if (map.land[i] && !map.feat[i]) {
        for (let k = 0; k < 3; k++) s += `<path d="M${X(i) + 8 + R() * 30} ${Y(i) + 12 + R() * 28} l2 -5 l2 5" stroke="#6fa64e" stroke-width="1.6" fill="none"/>`;
      }
      // river: through the middle of its squares, from the hill to the sea
      if (map.river && map.river.length > 1) {
        const pts = map.river.map((i, k) => {
          if (i >= 0) return [X(i) + S0 / 2, Y(i) + S0 / 2];
          const code = -1 - i, side = Math.floor(code / 100), from = code % 100; // a mouth off the edge of the grid
          const fx = X(from) + S0 / 2, fy = Y(from) + S0 / 2;
          return side === 0 ? [fx, fy - S0 * 0.7] : side === 1 ? [fx, fy + S0 * 0.7] : side === 2 ? [fx - S0 * 0.7, fy] : [fx + S0 * 0.7, fy];
        });
        const d = pts.map((p, k) => (k ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
        s += `<path d="${d}" stroke="#3f97c4" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
        s += `<path d="${d}" stroke="#7fd3e6" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="8 7"/>`;
      }
      for (let i = 0; i < n * n; i++) if (map.feat[i] && map.feat[i] !== 'river') s += featSvg(map.feat[i], X(i), Y(i));
    }
    // grid lines and labels
    for (let k = 0; k <= n; k++) {
      s += `<line x1="${ML + k * S0}" y1="${MT}" x2="${ML + k * S0}" y2="${MT + n * S0}" stroke="${map.paper ? '#c9b27f' : '#fff'}" stroke-width="1.2" opacity="${map.paper ? 1 : 0.45}"/>`;
      s += `<line x1="${ML}" y1="${MT + k * S0}" x2="${ML + n * S0}" y2="${MT + k * S0}" stroke="${map.paper ? '#c9b27f' : '#fff'}" stroke-width="1.2" opacity="${map.paper ? 1 : 0.45}"/>`;
    }
    for (let k = 0; k < n; k++) {
      s += `<text x="${ML + k * S0 + S0 / 2}" y="${MT - 8}" text-anchor="middle" font-size="17" font-weight="800" fill="#6b4a1f">${LET[k]}</text>`;
      s += `<text x="${ML / 2}" y="${MT + k * S0 + S0 / 2 + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#6b4a1f">${k + 1}</text>`;
    }
    // compass rose in the top-right corner square
    const cx = ML + (n - 1) * S0 + S0 / 2, cy = MT + S0 / 2 + 3;
    s += `<g pointer-events="none"><circle cx="${cx}" cy="${cy}" r="17" fill="#fff" opacity=".85" stroke="#6b4a1f" stroke-width="1.5"/>` +
      `<path d="M${cx} ${cy - 15} L${cx + 4} ${cy} L${cx} ${cy + 15} L${cx - 4} ${cy} Z" fill="#23303a"/>` +
      `<path d="M${cx} ${cy - 15} L${cx + 4} ${cy} L${cx - 4} ${cy} Z" fill="#e4572e"/>` +
      `<path d="M${cx - 15} ${cy} L${cx} ${cy - 3.5} L${cx + 15} ${cy} L${cx} ${cy + 3.5} Z" fill="#6b4a1f" opacity=".7"/>` +
      `<text x="${cx}" y="${cy - 19}" text-anchor="middle" font-size="11" font-weight="900" fill="#e4572e">N</text></g>`;
    for (const i of o.fits || []) s += `<rect class="ti-fit" x="${X(i) + 4}" y="${Y(i) + 4}" width="${S0 - 8}" height="${S0 - 8}" rx="8" fill="#fff3b0" opacity=".55" stroke="#c9911a" stroke-width="2.5" stroke-dasharray="5 4"/>`;
    if (o.treasure != null && o.treasure >= 0) {
      const x = X(o.treasure), y = Y(o.treasure);
      s += `<g class="ti-chest"><rect x="${x + 9}" y="${y + 22}" width="32" height="20" rx="3" fill="#8a5a2b" stroke="#4a2f12" stroke-width="2"/>` +
        `<path d="M${x + 9} ${y + 24} Q${x + 25} ${y + 8} ${x + 41} ${y + 24} Z" fill="#a8703a" stroke="#4a2f12" stroke-width="2"/>` +
        `<rect x="${x + 22}" y="${y + 25}" width="6" height="8" rx="1" fill="#f2b632" stroke="#4a2f12" stroke-width="1.5"/>` +
        `<circle cx="${x + 15}" cy="${y + 20}" r="3" fill="#f2b632"/><circle cx="${x + 35}" cy="${y + 19}" r="3" fill="#f2b632"/></g>`;
    }
    (o.path || []).forEach((i, k) => {
      s += `<g class="ti-stepmark"><circle cx="${X(i) + S0 / 2}" cy="${Y(i) + S0 / 2}" r="12" fill="#fff" stroke="#2f6fb3" stroke-width="3"/>` +
        `<text x="${X(i) + S0 / 2}" y="${Y(i) + S0 / 2 + 5}" text-anchor="middle" font-size="14" font-weight="900" fill="#2f6fb3">${k}</text></g>`;
    });
    for (const dg of o.digs || []) {
      const i = dg.i, col = { warmer: '#e4572e', colder: '#2f6fb3', same: '#c9911a', first: '#6b4a1f', hot: '#d03a2a' }[dg.kind] || '#6b4a1f';
      s += `<g class="ti-dig" data-i="${i}"><rect x="${X(i) + 2}" y="${Y(i) + 2}" width="${S0 - 4}" height="${S0 - 4}" rx="7" fill="${col}" opacity=".28"/>` +
        `<ellipse cx="${X(i) + S0 / 2}" cy="${Y(i) + S0 / 2 + 6}" rx="13" ry="7" fill="#4a3418" stroke="${col}" stroke-width="3"/>` +
        `<text x="${X(i) + S0 / 2}" y="${Y(i) + 17}" text-anchor="middle" font-size="12" font-weight="900" fill="${col}" stroke="#fff" stroke-width="3" paint-order="stroke">${{ warmer: 'WARM', colder: 'COLD', same: 'SAME', hot: 'HOT', first: dg.n || '' }[dg.kind] || ''}</text></g>`;
    }
    for (const i of o.glow || []) s += `<rect class="ti-glow" x="${X(i) + 1}" y="${Y(i) + 1}" width="${S0 - 2}" height="${S0 - 2}" rx="8" fill="none" stroke="#f2b632" stroke-width="5"/>`;
    if (o.aim != null && o.aim >= 0) s += `<rect class="ti-glow" x="${X(o.aim) + 1}" y="${Y(o.aim) + 1}" width="${S0 - 2}" height="${S0 - 2}" rx="8" fill="#fff" fill-opacity=".25" stroke="${o.aimCol || '#f2b632'}" stroke-width="5"/>` +
      `<text x="${X(o.aim) + S0 / 2}" y="${Y(o.aim) + S0 / 2 + 8}" text-anchor="middle" font-size="22">⛏️</text>`;
    // The explorer: a small figure with a hat in the last digger's colour. It walks the steps between digs.
    if (o.exp && o.exp.i >= 0) s += `<g class="ti-exp" transform="translate(${X(o.exp.i) + S0 / 2} ${Y(o.exp.i) + S0 / 2})"><g class="ti-exp-in">${EXPLORER(o.exp.color)}</g></g>`;
    return s + '</svg>';
  }

  // ---------- the map log: every finished round, kept small ----------
  // An island is stored as one letter per square (the generator uses Math.random, so a seed alone can't rebuild it).
  const LOGKEY = 'treasureisland:log';
  const FCODE = { hill: 'h', lighthouse: 'l', cave: 'c', palm: 'p', lagoon: 'g', river: 'v', rocks: 'r', wreck: 'w' };
  const FDECODE = Object.fromEntries(Object.entries(FCODE).map(([k, v]) => [v, k]));
  function encMap(map) {
    if (map.paper) return { n: map.n, paper: 1, name: map.name };
    return { n: map.n, name: map.name, seed: map.seed, river: map.river, m: map.land.map((l, i) => (map.feat[i] ? FCODE[map.feat[i]] : l ? '.' : '~')).join('') };
  }
  function decMap(e) {
    if (!e || e.paper) return paperMap((e && e.n) || 8);
    const land = [], feat = [];
    for (const ch of e.m) { land.push('~rw'.includes(ch) ? 0 : 1); feat.push(FDECODE[ch] || null); }
    return { n: e.n, name: e.name, land, feat, river: e.river || [], seed: e.seed || 1, paper: false };
  }
  const logGet = () => { const l = TD.store.get(LOGKEY, []); return Array.isArray(l) ? l : []; };
  // A picture of a logged round: the island, the dig holes and the chest. Ids are made unique for each picture.
  function logSvg(e, width, label) {
    const map = decMap(e.map);
    const digs = (e.digs || []).slice(0, -1).map(([i, kind, n]) => ({ i, kind, n }));
    const uid = 'tis-' + String(e.id).replace(/\W/g, '') + '-' + width;
    return mapSvg(map, { digs, treasure: e.treasure, label: label || (e.title || map.name) })
      .replace('class="board-svg ti-map"', 'class="ti-logmap" width="' + width + '" height="' + width + '"')
      .replace(/id="ti-sea"/g, 'id="' + uid + '"').replace(/url\(#ti-sea\)/g, 'url(#' + uid + ')');
  }
  function madeItems() {
    return logGet().slice().reverse().map((e) => ({ key: e.id, title: e.title || (e.map && e.map.name) || 'Treasure map', by: e.pirate || '', date: e.date, svg: logSvg(e, 160) }));
  }

  // Rules picture: a small island, two clues, and the walk from the cave.
  const RULES_PIC = (() => {
    const svg = mapSvg(QUICK, { path: [2 * 6 + 1, 2 * 6 + 2, 2 * 6 + 3], treasure: 2 * 6 + 3, label: 'A 6 by 6 island. From the cave at B3, walk 2 squares east to D3, which has a palm tree. The treasure is there.' });
    return svg.replace('class="board-svg ti-map"', 'class="rd-treasureisland" width="320" style="max-width:100%;height:auto;display:block;margin:10px auto"')
      .replace(/id="ti-sea"/g, 'id="tir-sea"').replace(/url\(#ti-sea\)/g, 'url(#tir-sea)');
  })();

  TD.register({
    id: 'treasureisland',
    title: 'Treasure Island',
    icon: '🏝️',
    kind: 'board',
    players: '2–3',
    time: '15–30 min',
    blurb: 'The Pirate hides treasure on an island map and writes 3 clues. The others dig. Fewest digs wins.',
    skills: ['logic', 'words', 'creativity'],
    made: madeItems,
    coach: [
      'Which clue cuts out the most squares? Start with that one.',
      'Put your finger on the cave. Count the squares out loud as you walk.',
      'Which way is north? Find the compass.',
      'Which squares fit ALL the clues, not just one?',
      'Warmer means closer than the last dig. Which squares are closer?',
      'Pirate: is every clue true? Check each one on the map.',
      'Pirate: which clue would make the diggers think hardest?',
    ],
    debrief: [
      'Which clue helped the most? Why?',
      'Was there a clue that was hard to understand? How would you say it better?',
      'Pirate: did they find it faster or slower than you thought?',
      'What did warmer and colder tell you that the clues did not?',
      'If you drew your own island, what would you put on it?',
    ],
    rules: `
    <h3>Goal</h3>
    <p class="goal">Find the Pirate’s treasure in as few digs as you can.</p>
    <h3>Setting up</h3>
    <p>For your first go, tap <b>Try a quick one</b>. In a game, one player is the <b>Pirate</b>. Everyone has a turn as the Pirate.</p>
    <h3>On your turn</h3>
    <ol>
      <li><b>Pirate:</b> take the iPad. Tap a land square to hide the treasure.</li>
      <li><b>Pirate:</b> make 3 clues. Fill in the gaps, like “From the cave, walk 2 squares east.”</li>
      <li><b>Pirate:</b> read the clues out loud. Then put the iPad in the middle.</li>
      <li><b>Diggers:</b> take turns. Tap a square, then tap <b>Dig</b>.</li>
      <li>A wrong dig says <b>warmer</b> (closer than the last dig) or <b>colder</b> (further away).</li>
    </ol>
    <p>Squares have names: a letter for the column, a number for the row, like <b>C4</b>. North is up. Steps go north, east, south or west, never corner to corner. <b>Near</b> means touching, even at a corner.</p>
    <h3>How to win</h3>
    <p class="win">When everyone has been the Pirate, the player with the fewest digs wins.</p>
    <h3>Picture</h3>
    ${RULES_PIC}
    <p class="small">Clue 1: “From the cave, walk 2 squares east.” Start at the cave, B3. Walk C3 (1), D3 (2). Clue 2: “It is in a square with a palm tree.” D3 has one. Dig there.</p>
    <hr>
    <h3>Levels</h3>
    <ul>
      <li><b>Starter:</b> a 6×6 island. The iPad writes the clues. The Pirate can swap one.</li>
      <li><b>Pirate:</b> an 8×8 island. The Pirate writes the clues. They must all be true, and fit 3 squares or fewer.</li>
      <li><b>Expert:</b> clues may only use squares and compass directions, like “It is 3 steps from C4.”</li>
      <li><b>Make your own:</b> draw an island on paper with the same grid. The iPad keeps the secret and says warmer or colder.</li>
    </ul>
    <p>Every found treasure goes into <b>🗺️ Our treasure maps</b>, with the Pirate’s clues. Tap one to see it large or give it a name.</p>
    <h3>Tips</h3>
    <ul>
      <li>Diggers: say which squares fit each clue before you dig.</li>
      <li>Pirate: the iPad tells you if a clue is not true. Count again before you look.</li>
      <li>A clue like “not near any rocks” cuts out lots of squares at once.</li>
    </ul>
    <h3>Head start</h3>
    <p>Check these by eye. A grown-up Pirate’s clues must fit 1 square only (tap <b>Squares that fit</b> to see). A grown-up digger adds 2 to their digs at the end.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Add a new thing to your paper island, like a volcano. Make a clue about it.</li>
      <li>Try 2 clues instead of 3. Is it still fair?</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Map grids with letters and numbers help people find places. Sailors used a <b>compass rose</b> on charts to show north. Most maps today put north at the top, as this one does.</p>`,

    mount(root) {
      const { h } = TD;
      injectCss();
      let S = null, alive = true;
      const timers = [];
      const later = (fn, ms) => { const t = setTimeout(() => { if (alive) fn(); }, ms); timers.push(t); };
      const opts = Object.assign({ times: 1 }, TD.store.get(OKEY, {}));
      const save = () => { if (S) TD.store.set(KEY, S); };
      const top = () => window.scrollTo(0, 0);
      const newSeed = () => ((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
      const P = (i) => S.players[i];
      const pirateIdx = () => S.round % S.players.length;
      const diggers = () => { const out = []; for (let k = 1; k < S.players.length; k++) out.push((pirateIdx() + k) % S.players.length); return out; };
      const digger = () => diggers()[S.digs.length % diggers().length];

      // A board element that reports taps on squares.
      function mapEl(map, o, onTap) {
        const wrap = h('div', { class: 'board-wrap td-board', html: mapSvg(map, o) });
        const svg = wrap.firstChild;
        if (onTap) svg.addEventListener('click', (e) => {
          settle();
          const r = svg.getBoundingClientRect(), n = map.n;
          const W = ML + n * S0 + 8, H = MT + n * S0 + 8;
          const x = ((e.clientX - r.left) / r.width) * W - ML, y = ((e.clientY - r.top) / r.height) * H - MT;
          const c = Math.floor(x / S0), rr = Math.floor(y / S0);
          if (c < 0 || rr < 0 || c >= n || rr >= n) return;
          onTap(rr * n + c);
        });
        return wrap;
      }
      const status = (text, cls) => h('div', { class: 'ti-status' + (cls ? ' ' + cls : ''), 'aria-live': 'polite' }, text);
      const banner = (p, text) => { const b = TD.turnBanner(); b.set(p, text); return b; };
      // Local GSAP timelines (TD.fx.wait resolves at once while GSAP is loaded). A tap finishes them: settle().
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
      const cxy = (i, n) => ({ x: ML + (i % n) * S0 + S0 / 2, y: MT + Math.floor(i / n) * S0 + S0 / 2 });
      // Add the explorer's walk to a timeline: one hop per square, east-west first, then north-south.
      // The whole walk takes about a second at most, however far it is.
      function addWalk(tl, from, to, n) {
        const ex = root.querySelector('.ti-exp');
        if (!ex || from == null || from < 0 || from === to) return;
        const pts = [cxy(from, n)];
        let r = Math.floor(from / n), c = from % n;
        const tr = Math.floor(to / n), tc = to % n;
        while (c !== tc) { c += Math.sign(tc - c); pts.push(cxy(r * n + c, n)); }
        while (r !== tr) { r += Math.sign(tr - r); pts.push(cxy(r * n + c, n)); }
        const per = Math.min(0.2, 1.1 / (pts.length - 1));
        const p = Object.assign({}, pts[0]);
        const upd = () => ex.setAttribute('transform', `translate(${p.x} ${p.y})`);
        tl.call(upd);
        for (let k = 1; k < pts.length; k++) {
          const a = pts[k - 1], b = pts[k];
          tl.to(p, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 9, duration: per / 2, ease: 'sine.out', onUpdate: upd })
            .to(p, { x: b.x, y: b.y, duration: per / 2, ease: 'sine.in', onUpdate: upd });
        }
      }
      // After a dig is painted: the explorer walks there, then the hole (or the chest) appears and the status shows.
      function arrive(from, to, found, nn) {
        const n = nn || S.map.n;
        const mark = found ? root.querySelector('.ti-chest') : root.querySelector('.ti-dig[data-i="' + to + '"]');
        const st = root.querySelector('.ti-status');
        const exIn = root.querySelector('.ti-exp-in');
        return play((tl) => {
          if (mark) tl.set(mark, { autoAlpha: 0 }, 0);
          if (st) tl.set(st, { autoAlpha: 0 }, 0);
          if (from == null || from < 0) { if (exIn) tl.fromTo(exIn, { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }); }
          else addWalk(tl, from, to, n);
          tl.call(() => TD.sound(found ? 'chime' : 'place'));
          if (mark) tl.fromTo(mark, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: found ? 0.45 : 0.3, ease: 'back.out(2)', transformOrigin: '50% 50%' });
          if (st) tl.to(st, { autoAlpha: 1, duration: 0.2 }, '<');
        }).then(() => { if (found && mark && mark.isConnected) TD.fx.burst(mark, '#f2b632', { n: 12 }); });
      }
      const chip = (label, on, fn, extra) => h('button', { class: 'ti-chip' + (on ? ' on' : '') + (extra ? ' ' + extra : ''), onclick: fn }, label);

      // ---------- home ----------
      function home(note) {
        alive = true;
        TD.clear(root); top();
        const saved = TD.store.get(KEY, null);
        const hero = h('div', { class: 'card center ti-hero' },
          h('div', { class: 'ti-hero-pic', html: mapSvg(QUICK, { treasure: 2 * 6 + 3, label: 'A small island with a treasure chest' }) }),
          h('h2', null, 'Treasure Island'),
          h('p', { class: 'ti-goal' }, 'Find the Pirate’s treasure in as few digs as you can.'),
          h('button', { class: 'btn primary big', 'data-quick': '', onclick: quick }, '▶ Try a quick one'),
          h('p', { class: 'muted small' }, 'Two minutes. Follow two clues to the treasure, then hide one.'));
        if (note) hero.appendChild(h('p', { class: 'ti-note' }, note));
        root.appendChild(hero);
        if (saved && saved.v === 1 && saved.players && saved.map) {
          root.appendChild(h('div', { class: 'card ti-resume' },
            h('h3', null, 'Carry on: ' + LEVELS[saved.level].name + ' on ' + saved.map.name),
            h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + ' · Pirate ' + (saved.round + 1) + ' of ' + saved.players.length * saved.times),
            h('div', { class: 'row mt' },
              h('button', { class: 'btn sun big', onclick: () => { S = saved; if (S.phase === 'hide') S.covered = true; resume(); } }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); home(); } }, 'Throw it away'))));
        }
        const step = (n, key, icon) => h('button', { class: 'ti-step', onclick: () => setup(key) },
          h('span', { class: 'ti-step-n' }, String(n)), h('span', { class: 'ti-step-i' }, icon),
          h('span', { class: 'ti-step-t' }, h('b', null, LEVELS[key].name), h('small', null, LEVELS[key].sub)));
        root.appendChild(h('div', { class: 'card' },
          h('h3', null, 'Levels, easiest first'),
          h('div', { class: 'ti-steps' }, step(1, 'starter', '🐣'), step(2, 'pirate', '🏴‍☠️'), step(3, 'expert', '🧭'), step(4, 'paper', '✏️'))));
        const log = logGet();
        if (log.length) {
          root.appendChild(h('button', { class: 'card ti-shelf', onclick: () => logView() },
            h('span', { class: 'ti-shelf-t' }, h('b', null, '🗺️ Our treasure maps'), h('span', { class: 'small muted' }, log.length + ' map' + (log.length === 1 ? '' : 's') + ' with the Pirate’s clues')),
            h('span', { class: 'ti-shelf-pics', html: log.slice(-3).reverse().map((e) => logSvg(e, 64)).join('') })));
        }
        TD.offerGuide('treasureisland', () => quick());
      }
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());

      // ---------- Try a quick one: dig with two clues, then be the Pirate for one hide ----------
      function quick() {
        dropOffer(); TD.store.set('guide:treasureisland', true); top();
        const n = 6, cave = 2 * n + 1, T = 2 * n + 3;
        let step = 0, msg = '', path = [], dug = false, myT = -1, myClues = [];
        const STEPS = [
          'Clue 1: “From the cave, walk 2 squares east.” Tap the cave.',
          'East is to the right. Look at the compass: N is up. Tap the next square east.',
          'That is 1 step. Tap the next square east.',
          'That is 2 steps. Clue 2: “It is in a square with a palm tree.” Is there one here? Tap Dig.',
          '💰 Found in 1 dig. A wrong dig hears “warmer” (closer) or “colder”. Now you be the Pirate: tap a land square to hide it.',
          'The iPad wrote 3 clues for your square. Tap 🔄 Swap on the clue you like least.',
          'That is how a Pirate starts: hide it, then check the clues. Your go.',
        ];
        const last = STEPS.length - 1;
        const glowFor = () => (step === 0 ? [cave] : step === 1 ? [cave + 1] : step === 2 ? [cave + 2] : []);
        const paint = () => {
          TD.clear(root);
          const pirate = step >= 5;
          const m = mapEl(QUICK, { glow: glowFor(), path: pirate ? [] : path, treasure: pirate ? myT : dug ? T : -1, aim: step === 3 ? T : -1,
            exp: { i: pirate ? -1 : path.length ? path[path.length - 1] : -1 }, label: 'Practice island' }, tap);
          const btn = step === 3 ? h('button', { class: 'btn sun big ti-pulse', onclick: () => { settle(); dug = true; step = 4; paint(); arrive(T, T, true, QUICK.n); } }, '⛏️ Dig at D3')
            : step === last ? h('button', { class: 'btn primary big', onclick: () => setup('starter') }, 'Play Starter ›') : null;
          const clues = pirate
            ? h('div', { class: 'ti-clues ti-clues-st' }, h('b', null, 'Your clues for ' + coord(myT, n)),
              h('ol', null, myClues.map((cl, k) => h('li', null, h('span', null, (k + 1) + '. ' + clueText(cl, n)),
                step === 5 ? h('button', { class: 'btn ghost ti-swap ti-glowbtn', onclick: () => qSwap(k) }, '🔄 Swap') : null))))
            : h('div', { class: 'ti-clues small' }, h('b', null, 'Clues'), h('ol', null, h('li', null, 'From the cave, walk 2 squares east.'), h('li', null, 'It is in a square with a palm tree.')));
          root.appendChild(h('div', { class: 'td-lay ti-lay' },
            h('div', { class: 'td-side' },
              h('div', { class: 'ti-guide' },
                h('span', { class: 'ti-guide-n' }, Math.min(step + 1, STEPS.length) + ' of ' + STEPS.length),
                h('span', { class: 'ti-say' }, msg || STEPS[step]),
                step < last ? h('button', { class: 'btn ghost ti-skip', onclick: () => home() }, 'Skip') : null,
                // hidden marker: app.js skips its goal card while a guided round runs
                h('i', { class: 'td-guide', hidden: true, 'aria-hidden': 'true' })),
              clues),
            m,
            h('div', { class: 'td-bot ti-bot' }, btn)));
        };
        // The making half: swap one clue for another true one that still points the same way.
        function qSwap(k) {
          settle();
          const texts = myClues.map((cl) => clueText(cl, n));
          const others = myClues.filter((_, j) => j !== k);
          const pool = TD.shuffle(trueClues(QUICK, myT, 'starter', rng(newSeed())).filter((cl) => !texts.includes(clueText(cl, n))));
          const now = fitAll(myClues, QUICK).length;
          const better = pool.find((cl) => fitAll(others.concat([cl]), QUICK).length <= Math.max(1, now)) || pool[0];
          if (better) myClues[k] = better;
          TD.sound('tap'); msg = ''; step = last; paint();
          const li = root.querySelectorAll('.ti-clues-st li')[k];
          if (li) TD.fx.pop(li, { scale: 1.04 });
        }
        function tap(i) {
          if (step === 4) {
            if (!diggable(QUICK, i)) { TD.sound('nope'); msg = QUICK.land[i] ? 'Not in the ' + FEAT[QUICK.feat[i]].name + '. Tap a land square.' : 'That is the sea. Tap a land square.'; paint(); return; }
            msg = ''; myT = i; myClues = autoClues(QUICK, i, 'starter', rng(newSeed())); step = 5; paint();
            const ch = root.querySelector('.ti-chest');
            if (ch) TD.fx.land(ch, { sound: 'place' });
            return;
          }
          const g = glowFor();
          if (!g.length) return;
          if (!g.includes(i)) {
            TD.sound('nope');
            msg = step === 0 ? 'The cave is the grey rock with a dark door, in square B3.' : 'East is to the right of the last square, in the same row.';
            paint(); return;
          }
          msg = '';
          path.push(i); step++;
          const prev = path.length > 1 ? path[path.length - 2] : -1;
          paint();
          // The explorer appears at the cave, then hops one square east per tap.
          const mk = root.querySelectorAll('.ti-stepmark');
          play((tl) => {
            if (prev < 0) { const exIn = root.querySelector('.ti-exp-in'); if (exIn) tl.fromTo(exIn, { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }); }
            else addWalk(tl, prev, i, QUICK.n);
            tl.call(() => TD.sound('tap'));
            if (mk.length) tl.fromTo(mk[mk.length - 1], { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.22, ease: 'back.out(2)', transformOrigin: '50% 50%' });
          });
        }
        paint();
      }

      // ---------- setup ----------
      function setup(level) {
        dropOffer(); TD.clear(root); top();
        if (level === 'paper') root.appendChild(paperCard());
        const extra = h('div', null);
        const drawOpts = () => {
          TD.clear(extra);
          extra.appendChild(h('h3', null, 'Turns as the Pirate'));
          extra.appendChild(h('div', { class: 'seg' }, [[1, 'Once each'], [2, 'Twice each']].map(([v, l]) => h('button', {
            class: 'seg-btn' + (opts.times === v ? ' on' : ''), onclick: () => { opts.times = v; TD.store.set(OKEY, opts); drawOpts(); },
          }, l))));
          extra.appendChild(h('button', { class: 'btn ghost mt', onclick: () => home() }, '‹ Back'));
        };
        drawOpts();
        TD.playerSetup(root, { id: 'treasureisland', min: 2, max: 3, title: (level === 'paper' ? '✏️ ' : '🏝️ ') + LEVELS[level].name + ": who's playing?", extra }, (ps) => {
          S = { v: 1, level, players: ps, times: opts.times, round: 0, scores: ps.map(() => 0), seed: newSeed() };
          newRound(); save(); resume();
        });
      }
      function paperCard() {
        const blank = paperMap(8);
        return h('div', { class: 'card ti-paper' },
          h('h2', null, '✏️ Draw your own island'),
          h('ol', { class: 'ti-howto' },
            h('li', null, 'Draw a big square. Split it into 8 columns and 8 rows.'),
            h('li', null, 'Write A to H across the top and 1 to 8 down the side. Draw N for north at the top.'),
            h('li', null, 'Draw your island. Add a cave, palm trees, a hill, rocks and one new thing of your own.'),
            h('li', null, 'Pirate: tap your treasure square on the iPad, in secret. Write 3 clues on the paper.'),
            h('li', null, 'Diggers say a square, like “C4”. Tap it on the iPad. It says warmer or colder.')),
          h('div', { class: 'ti-paper-pic', html: mapSvg(blank, { label: 'An empty 8 by 8 grid with letters A to H and numbers 1 to 8' }) }),
          h('div', { class: 'ti-starters' }, h('b', null, 'Clue starters'),
            h('ul', null, h('li', null, 'From the ___, walk ___ squares ___ (N, E, S or W).'), h('li', null, 'It is not near any ___.'),
              h('li', null, 'It is in a square with a ___.'), h('li', null, 'It is ___ of the ___.'))));
      }

      function newRound() {
        const n = LEVELS[S.level].n;
        S.map = S.level === 'paper' ? paperMap(n) : genMap(n, S.seed + S.round * 104729) || genMap(n, S.seed + S.round * 104729 + 7);
        S.treasure = -1; S.clues = [null, null, null]; S.slot = 0; S.showFits = false; S.showMe = -1;
        S.phase = 'hide'; S.covered = true; S.digs = []; S.aim = -1; S.lastMsg = ''; S.logged = null;
      }
      async function resume() {
        dropOffer();
        if (S.phase === 'hide' && S.covered) {
          TD.clear(root);
          root.appendChild(h('div', { class: 'card center' }, h('p', null, P(pirateIdx()).name + ' is the Pirate.')));
          await TD.passTo(P(pirateIdx()), 'You are the Pirate. Hide the treasure in secret. Everyone else, look away.');
          if (!alive) return;
          S.covered = false; save();
        }
        if (S.phase === 'dig' && S.covered) {
          TD.clear(root);
          root.appendChild(h('div', { class: 'card center' }, h('p', null, 'The treasure is hidden.')));
          await TD.passTo(P(digger()), P(pirateIdx()).name + ' has hidden the treasure. Put the iPad in the middle so everyone can see.');
          if (!alive) return;
          S.covered = false; save();
        }
        if (S.phase === 'hide') hideView();
        else if (S.phase === 'dig') digView();
        else foundView();
      }

      // ---------- the Pirate hides the treasure ----------
      function hideView(msg) {
        TD.clear(root);
        const map = S.map, n = map.n, pir = P(pirateIdx()), T = S.treasure;
        const lvl = S.level;
        const side = h('div', { class: 'td-side' }, banner(pir, '🏴‍☠️ ' + pir.name + ' is the Pirate'));
        const bot = h('div', { class: 'td-bot ti-bot' });
        const trueOnes = S.clues.filter((cl) => complete(cl) && T >= 0 && isTrue(cl, map, T));
        const fitSet = trueOnes.length ? fitAll(trueOnes, map) : [];
        let text = msg;
        if (!text) {
          if (T < 0) text = 'Tap a land square to hide the treasure. Nobody else is looking.';
          else if (lvl === 'paper') text = 'Treasure hidden at ' + coord(T, n) + '. Write your 3 clues on the paper. Then tap Hide it.';
          else if (lvl === 'starter') text = 'The iPad wrote 3 clues for ' + coord(T, n) + '. Swap any you don’t like. Then tap Hide it.';
          else if (trueOnes.length < 3) text = 'Treasure at ' + coord(T, n) + '. Make clue ' + (S.slot + 1) + ': pick a starter, then fill the gaps.';
          else if (fitSet.length > 3) text = 'All 3 clues are true. They fit ' + fitSet.length + ' squares. Change one so 3 or fewer fit.';
          else text = 'All 3 clues are true. They fit ' + fitSet.length + (fitSet.length === 1 ? ' square' : ' squares') + '. Tap Hide it when you are ready.';
        }
        side.appendChild(status(text));
        const showMeCl = S.showMe >= 0 ? S.clues[S.showMe] : null;
        const path = showMeCl && showMeCl.t === 'walk' ? walkPath(showMeCl, map, T) : [];
        const m = mapEl(map, {
          treasure: T, fits: S.showFits ? fitSet : (showMeCl && showMeCl.t !== 'walk' ? fits(showMeCl, map) : []), path,
          label: map.name + ', the Pirate’s private view',
        }, (i) => {
          if (!diggable(map, i)) { TD.sound('nope'); hideView(map.land[i] ? 'Not in the ' + FEAT[map.feat[i]].name + '. Pick a land square.' : 'That is the sea. Pick a land square.'); return; }
          S.treasure = i; S.showMe = -1;
          if (lvl === 'starter') S.clues = autoClues(map, i, 'starter', rng(newSeed()));
          save(); hideView();
          const ch = root.querySelector('.ti-chest');
          if (ch) TD.fx.land(ch, { sound: 'place' });
        });
        if (T >= 0 && lvl === 'starter') {
          bot.appendChild(h('div', { class: 'ti-clues ti-clues-st' }, h('b', null, 'Your clues'),
            h('ol', null, S.clues.map((cl, k) => h('li', null, h('span', null, (k + 1) + '. ' + clueText(cl, n)),
              h('button', { class: 'btn ghost ti-swap', onclick: () => swapClue(k) }, '🔄 Swap'))))));
          const fs = fitAll(S.clues, map).length;
          bot.appendChild(h('p', { class: 'small muted' }, fs === 1 ? 'These clues point to one square only.' : 'These clues fit ' + fs + ' squares.'));
        }
        if (T >= 0 && (lvl === 'pirate' || lvl === 'expert')) bot.appendChild(clueBuilder(map, T, fitSet));
        const ready = T >= 0 && (lvl === 'paper' || lvl === 'starter' || (trueOnes.length === 3 && fitSet.length <= 3));
        bot.appendChild(h('div', { class: 'row ti-btns' },
          lvl === 'pirate' || lvl === 'expert' ? h('button', { class: 'btn ghost', disabled: !trueOnes.length, onclick: () => { S.showFits = !S.showFits; S.showMe = -1; save(); hideView(); } }, S.showFits ? 'Hide the squares' : '👀 Squares that fit') : null,
          h('button', { class: 'btn primary', disabled: !ready, onclick: () => {
            if (lvl === 'pirate' || lvl === 'expert') S.clues = S.clues.filter(Boolean);
            S.phase = 'dig'; S.covered = true; S.showFits = false; S.showMe = -1; save(); resume();
          } }, '🔒 Hide it')));
        const writing = T >= 0 && (lvl === 'pirate' || lvl === 'expert');
        root.appendChild(h('div', { class: 'td-lay ti-lay' + (writing ? ' ti-writing' : '') }, side, m, bot));
      }
      // "Show me" for a walking clue: the numbered steps appear one after another, from the start square.
      function revealSteps() {
        const mk = Array.from(root.querySelectorAll('.ti-stepmark'));
        if (!mk.length) return;
        play((tl) => mk.forEach((m, k) => tl.fromTo(m, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.2, ease: 'back.out(2)', transformOrigin: '50% 50%' }, k * 0.16)));
      }
      function walkPath(cl, map, T) {
        const n = map.n;
        const src = cl.expert ? sqOf(cl, n) : map.feat.indexOf(cl.f);
        if (src == null || src < 0) return [];
        // with several palm trees, show the walk from the one nearest the treasure
        let s = src;
        if (!cl.expert && !FEAT[cl.f].unique) {
          const all = map.feat.map((f, i) => (f === cl.f ? i : -1)).filter((i) => i >= 0);
          s = all.sort((a, b) => steps(a, T, n) - steps(b, T, n))[0];
        }
        const out = [s]; let r = Math.floor(s / n), c = s % n;
        for (let k = 0; k < cl.n; k++) { r += DIRS[cl.d][0]; c += DIRS[cl.d][1]; if (r < 0 || c < 0 || r >= n || c >= n) break; out.push(r * n + c); }
        return out;
      }
      function swapClue(k) {
        const map = S.map, T = S.treasure;
        const others = S.clues.filter((_, j) => j !== k);
        const texts = S.clues.map((cl) => clueText(cl, map.n));
        const pool = TD.shuffle(trueClues(map, T, 'starter', rng(newSeed())).filter((cl) => !texts.includes(clueText(cl, map.n))));
        const now = fitAll(S.clues, map).length;
        const better = pool.find((cl) => fitAll(others.concat([cl]), map).length <= Math.max(1, now)) || pool[0];
        if (better) { S.clues[k] = better; TD.beep('tick'); save(); hideView(); }
        else hideView('No other clue fits here. Keep this one.');
      }

      // Fill-in-the-blank clue maker (Pirate and Expert levels).
      function clueBuilder(map, T, fitSet) {
        const n = map.n, lvl = S.level, wrap = h('div', { class: 'ti-builder' });
        const expert = lvl === 'expert';
        // the three slots
        wrap.appendChild(h('div', { class: 'ti-slots' }, S.clues.map((cl, k) => {
          const done = complete(cl), ok = done && isTrue(cl, map, T);
          return h('button', { class: 'ti-slot' + (k === S.slot ? ' on' : '') + (done ? (ok ? ' ok' : ' bad') : ''), onclick: () => { S.slot = k; S.showMe = -1; save(); hideView(); } },
            h('b', null, (k + 1) + '. '), cl && cl.t ? clueText(cl, n) : 'Tap to write this clue', done ? h('span', { class: 'ti-mark' }, ok ? ' ✅' : ' ❌') : null);
        })));
        const cl = S.clues[S.slot];
        const ed = h('div', { class: 'ti-editor' });
        const set = (k, v) => { const c = S.clues[S.slot]; c[k] = v; S.showMe = -1; TD.beep('tick');
          save(); hideView(); };
        if (!cl || !cl.t) {
          ed.appendChild(h('p', { class: 'ti-ed-t' }, 'Clue ' + (S.slot + 1) + ': pick a starter'));
          ed.appendChild(h('div', { class: 'ti-tpls' }, TPLS[expert ? 'expert' : 'pirate'].map(([t, label]) => h('button', {
            class: 'btn ghost ti-tpl', onclick: () => { S.clues[S.slot] = { t, expert: expert || undefined }; save(); hideView(); },
          }, label))));
        } else {
          const done = complete(cl), ok = done && isTrue(cl, map, T);
          ed.appendChild(h('p', { class: 'ti-ed-t' }, h('span', { class: 'ti-sentence' }, clueText(cl, n))));
          for (const k of blanksOf(cl)) {
            let row;
            if (k === 'f') row = featOpts(cl, map).map((f) => chip(FEAT[f].icon + ' ' + FEAT[f].name, cl.f === f, () => set('f', f)));
            else if (k === 'n') { const max = cl.t === 'steps' ? 10 : n - 1; row = []; for (let v = 1; v <= max; v++) row.push(chip(String(v), cl.n === v, () => set('n', v), 'num')); }
            else if (k === 'd') row = 'NESW'.split('').map((d) => chip(d + ' ' + DNAME[d], cl.d === d, () => set('d', d)));
            else if (k === 'sc') row = LET.slice(0, n).split('').map((L, v) => chip(L, cl.sc === v, () => set('sc', v), 'num'));
            else if (k === 'sr') { row = []; for (let v = 0; v < n; v++) row.push(chip(String(v + 1), cl.sr === v, () => set('sr', v), 'num')); }
            else if (k === 'line') {
              row = LET.slice(0, n).split('').map((L, v) => chip('Column ' + L, cl.line && cl.line.type === 'col' && cl.line.v === v, () => set('line', { type: 'col', v })))
                .concat(Array.from({ length: n }, (_, v) => chip('Row ' + (v + 1), cl.line && cl.line.type === 'row' && cl.line.v === v, () => set('line', { type: 'row', v }))));
            }
            const lab = { f: 'Thing on the map', n: cl.t === 'steps' ? 'Steps' : 'Squares', d: 'Direction', sc: 'Column', sr: 'Row', line: 'Column or row' }[k];
            ed.appendChild(h('div', { class: 'ti-blank' }, h('span', { class: 'ti-blank-l' }, lab), h('div', { class: 'ti-chips' }, row)));
          }
          if (done) {
            const nf = fits(cl, map).length;
            ed.appendChild(h('div', { class: 'ti-verdict ' + (ok ? 'ok' : 'bad') }, ok
              ? '✅ True. ' + nf + (nf === 1 ? ' square fits' : ' squares fit') + ' this clue.'
              : '❌ Not true for ' + coord(T, n) + ' yet. ' + (cl.t === 'walk' ? 'Put your finger on the start and count the squares again.' : 'Check it on the map again.'),
            !ok && S.showMe !== S.slot ? h('button', { class: 'btn ghost ti-showme', onclick: () => { settle(); S.showMe = S.slot; S.showFits = false; save(); hideView(); revealSteps(); } }, 'Show me') : null));
          }
        }
        ed.appendChild(h('div', { class: 'row ti-ed-btns' },
          cl && cl.t ? h('button', { class: 'btn ghost', onclick: () => { S.clues[S.slot] = null; S.showMe = -1; save(); hideView(); } }, 'Change starter') : null,
          h('button', { class: 'btn ghost', onclick: () => ideas(map, T) }, '💡 Ideas'),
          cl && complete(cl) && isTrue(cl, map, T) && S.clues.some((x) => !complete(x)) ? h('button', { class: 'btn', onclick: () => { S.slot = S.clues.findIndex((x) => !complete(x)); save(); hideView(); } }, 'Next clue ›') : null));
        wrap.appendChild(ed);
        return wrap;
      }
      // Three true clues to choose from, for a Pirate who is stuck.
      function ideas(map, T) {
        const n = map.n;
        const have = S.clues.filter(complete).map((cl) => clueText(cl, n));
        const others = S.clues.filter((cl, j) => j !== S.slot && complete(cl) && isTrue(cl, map, T));
        const pool = TD.shuffle(trueClues(map, T, S.level, rng(newSeed())).filter((cl) => !have.includes(clueText(cl, n))));
        // prefer ones that cut the squares down
        const base = others.length ? fitAll(others, map).length : n * n;
        pool.sort((a, b) => (fitAll(others.concat([b]), map).length < base) - (fitAll(others.concat([a]), map).length < base));
        const three = pool.slice(0, 3);
        const ov = h('div', { class: 'celebrate ti-ideas', style: '--pc:#1f4e5f' },
          h('div', { class: 'celebrate-in' },
            h('h2', null, '💡 Pick a clue'),
            h('p', null, 'All of these are true for ' + coord(T, n) + '.'),
            three.map((cl) => h('button', { class: 'btn ti-idea', onclick: () => { S.clues[S.slot] = cl; S.showMe = -1; ov.remove(); TD.beep('tick'); save(); hideView(); } }, clueText(cl, n))),
            h('button', { class: 'btn ghost', onclick: () => ov.remove() }, 'I’ll write my own')));
        document.body.appendChild(ov);
      }

      // ---------- digging ----------
      function digView(msg) {
        TD.clear(root);
        const map = S.map, n = map.n, pir = P(pirateIdx()), me = P(digger());
        const sb = TD.scorebar(S.players); sb.update(scoreLabels(), digger());
        const side = h('div', { class: 'td-side' }, sb, banner(me, '⛏️ ' + me.name + ': your dig'));
        if (S.level !== 'paper') side.appendChild(h('div', { class: 'ti-clues' }, h('b', null, '🏴‍☠️ ' + pir.name + '’s clues'),
          h('ol', null, S.clues.map((cl) => h('li', null, clueText(cl, n))))));
        else side.appendChild(h('div', { class: 'ti-clues' }, h('b', null, '🏴‍☠️ ' + pir.name + '’s clues are on the paper.')));
        const last = S.digs[S.digs.length - 1];
        let text = msg || S.lastMsg || '';
        if (!msg) {
          const ask = S.aim >= 0 ? 'Tap Dig, or tap another square.' : me.name + ': tap a square, then tap Dig.';
          text = (text ? text + ' ' : '') + ask;
        }
        side.appendChild(status(text, last ? 'k-' + last.kind : ''));
        side.appendChild(h('p', { class: 'small muted ti-hide-phone' }, '⛏️ ' + S.digs.length + ' dig' + (S.digs.length === 1 ? '' : 's') + ' this round. Fewest digs in the end wins.'));
        const m = mapEl(map, { digs: S.digs, aim: S.aim, aimCol: me.color, exp: last ? { i: last.i, color: P(last.by).color } : null, label: map.name + ', tap a square to dig' }, (i) => {
          if (S.level !== 'paper' && !diggable(map, i)) { TD.sound('nope'); digView(map.land[i] ? 'You can’t dig in the ' + FEAT[map.feat[i]].name + '. Pick a land square.' : 'That is the sea. The treasure is on land.'); return; }
          if (S.digs.some((d) => d.i === i)) { TD.sound('nope'); digView('Someone already dug at ' + coord(i, n) + '. Pick a new square.'); return; }
          if (S.aim === i) { dig(); return; }
          S.aim = i; TD.sound('tap'); save(); digView();
        });
        const bot = h('div', { class: 'td-bot ti-bot' },
          h('div', { class: 'row ti-btns' },
            h('button', { class: 'btn sun big ti-digbtn', disabled: S.aim < 0, onclick: () => dig() }, S.aim >= 0 ? '⛏️ Dig at ' + coord(S.aim, n) : '⛏️ Dig')),
          S.digs.length ? h('div', { class: 'ti-log' }, S.digs.map((d) => h('span', { class: 'ti-logc k-' + d.kind, style: '--pc:' + P(d.by).color },
            coord(d.i, n) + ' ' + ({ first: '·', warmer: 'warmer', colder: 'colder', same: 'same', hot: 'hot' }[d.kind])))) : null);
        root.appendChild(h('div', { class: 'td-lay ti-lay' }, side, m, bot));
      }
      function dig() {
        settle();
        if (S.aim < 0) return;
        const n = S.map.n, i = S.aim, by = digger();
        const d = steps(i, S.treasure, n);
        const from = S.digs.length ? S.digs[S.digs.length - 1].i : -1;
        S.aim = -1;
        if (d === 0) {
          S.digs.push({ i, by, kind: 'found' });
          const k = S.digs.length;
          diggers().forEach((j) => { S.scores[j] += k; });
          S.phase = 'found'; S.lastMsg = '';
          logRound();
          save(); foundView(); arrive(from, i, true); return;
        }
        const prev = S.digs.length ? S.digs[S.digs.length - 1].d : null;
        const kind = d === 1 ? 'hot' : prev == null ? 'first' : d < prev ? 'warmer' : d > prev ? 'colder' : 'same';
        S.digs.push({ i, by, d, kind, n: S.digs.length + 1 });
        const pir = P(pirateIdx()).name;
        S.lastMsg = coord(i, n) + ': no treasure. ' + (kind === 'hot' ? pir + ' says: “Very hot! It is right next to here.”'
          : kind === 'first' ? pir + ' will say warmer or colder after the next dig.'
          : pir + ' says: “' + { warmer: 'Warmer!', colder: 'Colder!', same: 'Same as last time.' }[kind] + '”');
        save(); digView(); arrive(from, i, false);
      }
      // Scores count only rounds that are over. Before a player's first dig round ends they show "–", and the
      // Pirate's tile says so, so a Pirate's 0 never reads as winning.
      function scoreLabels() {
        const len = S.players.length, over = S.round + (S.phase === 'found' ? 1 : 0), narrow = !(window.innerWidth >= 700 && window.innerHeight > window.innerWidth); // the word fits only on the wide portrait scorebar
        return S.players.map((_, j) => {
          let dugIn = false;
          for (let r = 0; r < over; r++) if (r % len !== j) dugIn = true;
          const sc = dugIn ? '⛏️ ' + S.scores[j] : '⛏️ –';
          return j === pirateIdx() ? (narrow ? '🏴‍☠️' : '🏴‍☠️ Pirate') + (dugIn ? ' · ' + sc : '') : sc;
        });
      }
      // Keep the finished round in the map log (once), newest last, at most 20.
      function logRound() {
        if (S.logged) return;
        const id = 'k' + Date.now().toString(36);
        const last = S.digs[S.digs.length - 1];
        const e = { id, date: Date.now(), level: S.level, map: encMap(S.map), title: S.map.paper ? 'Paper island' : S.map.name, treasure: S.treasure,
          clues: S.level === 'paper' ? [] : S.clues, digs: S.digs.map((d) => [d.i, d.kind, d.n]), pirate: P(pirateIdx()).name, foundBy: P(last.by).name };
        const log = logGet().concat([e]).slice(-20);
        TD.store.set(LOGKEY, log);
        S.logged = id;
      }
      // One clue at a time: which squares are still possible, and the walk for walking clues.
      function clueStep(map, clues, T, k) {
        const cl = clues[k], set = fitAll(clues.slice(0, k + 1), map), n = map.n;
        const path = cl.t === 'walk' ? walkPath(cl, map, T) : [];
        const lastOne = k === clues.length - 1;
        const text = 'Clue ' + (k + 1) + ': “' + clueText(cl, n) + '” '
          + (lastOne ? (set.length === 1 ? 'Only ' + coord(T, n) + ' fits all ' + clues.length + ' clues. That is the treasure.'
            : set.length + ' squares fit all ' + clues.length + ' clues. Warmer and colder had to find the right one.')
            : set.length + (set.length === 1 ? ' square fits' : ' squares fit') + (k ? ' clues 1 to ' + (k + 1) : ' this clue') + '.');
        return { fits: set, path, text };
      }
      // Fade the squares in, and number the walk one step at a time (instant with reduced motion).
      function showStep(scope) {
        const fitsEls = Array.from(scope.querySelectorAll('.ti-fit'));
        const mk = Array.from(scope.querySelectorAll('.ti-stepmark'));
        play((tl) => {
          mk.forEach((m, k) => tl.fromTo(m, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.18, ease: 'back.out(2)', transformOrigin: '50% 50%' }, k * 0.14));
          if (fitsEls.length) tl.fromTo(fitsEls, { autoAlpha: 0 }, { autoAlpha: 0.55, duration: 0.3, stagger: Math.min(0.03, 0.6 / fitsEls.length) }, mk.length ? '>-0.05' : 0);
        });
      }
      function foundView(rep) {
        TD.clear(root);
        const map = S.map, n = map.n, pir = P(pirateIdx()), k = S.digs.length, last = S.digs[k - 1];
        const total = S.players.length * S.times, isLast = S.round + 1 >= total;
        const sb = TD.scorebar(S.players); sb.update(scoreLabels(), -1);
        const side = h('div', { class: 'td-side' }, sb, banner(P(last.by), '💰 ' + P(last.by).name + ' found it at ' + coord(S.treasure, n)));
        const ds = diggers().map((j) => P(j).name);
        const replay = rep != null && S.level !== 'paper' && S.clues.length ? clueStep(map, S.clues, S.treasure, rep) : null;
        side.appendChild(status(replay ? replay.text : 'Found on dig ' + k + '. ' + (ds.length === 1 ? ds[0] + ' adds ' + k : ds.join(' and ') + ' each add ' + k) + '. ' + pir.name + ', which clue did you think was hardest?'));
        // The replay control sits on the clue list, where the eyes already are.
        const showBtn = S.level === 'paper' || !S.clues.length ? null
          : rep == null ? h('button', { class: 'btn sun ti-repbtn', onclick: () => { settle(); foundView(0); } }, '🗺️ How they lead here')
            : rep < S.clues.length - 1 ? h('button', { class: 'btn sun ti-repbtn', onclick: () => { settle(); foundView(rep + 1); } }, 'Clue ' + (rep + 2) + ' ›')
              : h('button', { class: 'btn ghost ti-repbtn', onclick: () => { settle(); foundView(); } }, 'Done');
        if (S.level !== 'paper') side.appendChild(h('div', { class: 'ti-clues' }, h('div', { class: 'ti-clueshead' }, h('b', null, pir.name + '’s clues'), showBtn),
          h('ol', null, S.clues.map((cl, j) => h('li', { class: replay && j === rep ? 'ti-now' : replay && j > rep ? 'ti-later' : '' }, clueText(cl, n) + ' ✅')))));
        const m = mapEl(map, { digs: S.digs.slice(0, -1), treasure: S.treasure, exp: replay ? null : { i: S.treasure, color: P(last.by).color },
          fits: replay ? replay.fits : [], path: replay ? replay.path : [], label: map.name + ' with the treasure found' });
        const bot = h('div', { class: 'td-bot ti-bot' },
          h('div', { class: 'row ti-btns' },
            h('button', { class: 'btn primary big', onclick: () => {
              settle();
              if (isLast) return gameEnd();
              S.round++; newRound(); save(); resume();
            } }, isLast ? 'Finish' : 'Next Pirate: ' + P((S.round + 1) % S.players.length).name)),
          S.logged ? h('p', { class: 'small muted center ti-kept ti-hide-phone' }, '🗺️ Kept in Our treasure maps.') : null);
        root.appendChild(h('div', { class: 'td-lay ti-lay' }, side, m, bot));
        if (replay) showStep(m);
      }
      function gameEnd() {
        const ps = S.players, sc = S.scores.slice(), lvl = S.level;
        TD.store.del(KEY);
        const best = Math.min(...sc), w = ps.filter((_, i) => sc[i] === best);
        const title = w.length > 1 ? 'A tie: ' + w.map((p) => p.name).join(' and ') : w[0].name + ' wins';
        const why = (w.length > 1 ? (w.length === 2 ? 'Both' : 'All three') + ' took the fewest digs: ⛏️ ' + best + '. ' : w[0].name + ' took the fewest digs: ⛏️ ' + best + '. ')
          + 'Total digs: ' + ps.map((p, i) => p.name + ' ⛏️ ' + sc[i]).join(', ') + '.';
        TD.gameOver({ title, sub: why, color: w[0].color, winner: w.length > 1 ? w : w[0], players: ps });
        TD.clear(root);
        root.appendChild(h('div', { class: 'card game-over' },
          h('h2', null, title),
          h('p', null, 'Total digs: ' + ps.map((p, i) => p.name + ' ⛏️ ' + sc[i]).join(', ') + '. Fewest wins.'),
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => {
              const nps = ps.slice(1).concat(ps[0]);
              S = { v: 1, level: lvl, players: nps, times: S ? S.times : opts.times, round: 0, scores: nps.map(() => 0), seed: newSeed() };
              newRound(); save(); resume();
            } }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => home() }, 'Other levels')),
          h('p', { class: 'muted small mt' }, 'Play again makes new islands. The next player is the first Pirate.')));
      }

      // ---------- Our treasure maps: every found treasure, with the Pirate's clues ----------
      const dayOf = (t) => (t ? new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '');
      function logView() {
        alive = true; dropOffer();
        TD.clear(root); top();
        const log = logGet().slice().reverse();
        root.appendChild(h('div', { class: 'row between mb ti-loghead', 'data-menu': '' },
          h('button', { class: 'btn ghost', onclick: () => home() }, '‹ Back'),
          h('h2', { class: 'ti-h' }, '🗺️ Our treasure maps')));
        if (!log.length) root.appendChild(h('p', { class: 'muted center' }, 'No maps yet. Each found treasure is kept here.'));
        const g = h('div', { class: 'ti-gal' });
        log.forEach((e) => g.appendChild(h('button', { class: 'ti-gcard', 'aria-label': 'Show ' + (e.title || 'this map') + ' large', onclick: () => showLog(e.id) },
          h('span', { html: logSvg(e, 150) }),
          h('b', null, e.title || 'Treasure map'),
          h('span', { class: 'small muted' }, '🏴‍☠️ ' + e.pirate + ' · found by ' + e.foundBy + ' on dig ' + (e.digs || []).length))));
        root.appendChild(g);
      }
      // One map large, to show someone: the island, the digs, the chest and the clues, step by step if you like.
      function showLog(id, rep) {
        const e = logGet().find((x) => x.id === id);
        if (!e) return;
        const map = decMap(e.map), n = map.n, clues = (e.clues || []).filter(complete);
        const digs = (e.digs || []).slice(0, -1).map(([i, kind, nn]) => ({ i, kind, n: nn }));
        overlay((inner, close) => {
          const step = rep != null && clues.length ? clueStep(map, clues, e.treasure, rep) : null;
          const pic = h('div', { class: 'ti-big', html: mapSvg(map, { digs, treasure: e.treasure, fits: step ? step.fits : [], path: step ? step.path : [], label: (e.title || map.name) + ', treasure at ' + coord(e.treasure, n) })
            .replace(/id="ti-sea"/g, 'id="ti-sea-big"').replace(/url\(#ti-sea\)/g, 'url(#ti-sea-big)') });
          inner.appendChild(h('h2', null, e.title || 'Treasure map'));
          inner.appendChild(h('p', { class: 'muted' }, '🏴‍☠️ Pirate: ' + e.pirate + ' · 💰 found by ' + e.foundBy + ' on dig ' + (e.digs || []).length + (e.date ? ' · ' + dayOf(e.date) : '')));
          inner.appendChild(pic);
          if (step) inner.appendChild(h('p', { class: 'ti-status' }, step.text));
          if (clues.length) inner.appendChild(h('ol', { class: 'ti-bigclues' }, clues.map((cl, j) => h('li', { class: step && j === rep ? 'ti-now' : '' }, clueText(cl, n)))));
          else inner.appendChild(h('p', { class: 'small muted' }, 'The clues were on paper. The treasure was at ' + coord(e.treasure, n) + '.'));
          inner.appendChild(h('div', { class: 'row center' },
            clues.length ? (rep == null ? h('button', { class: 'btn sun', onclick: () => showLog(id, 0) }, '🗺️ Show how the clues lead here')
              : rep < clues.length - 1 ? h('button', { class: 'btn sun', onclick: () => showLog(id, rep + 1) }, 'Clue ' + (rep + 2) + ' ›')
                : h('button', { class: 'btn ghost', onclick: () => showLog(id) }, 'Done')) : null,
            h('button', { class: 'btn ghost', onclick: () => nameLog(e) }, '🏷️ Name it'),
            h('button', { class: 'btn ghost', 'aria-label': 'Delete this map', onclick: (ev) => {
              const b = ev.currentTarget;
              if (b.dataset.sure) { TD.store.set(LOGKEY, logGet().filter((x) => x.id !== id)); close(); logView(); } else { b.dataset.sure = '1'; b.textContent = 'Sure? Take it out'; }
            } }, '🗑'),
            h('button', { class: 'btn primary', onclick: close }, 'Close')));
          if (step) showStep(pic);
        });
      }
      function nameLog(e) {
        const map = decMap(e.map);
        const feat = present(map).filter((k) => FEAT[k].unique);
        const ideas = [map.paper ? 'Paper island' : map.name, e.pirate + '’s ' + (feat.length ? FEAT[TD.pick(feat)].name.replace(/^./, (c) => c.toUpperCase()) : 'Island') + ' Map', 'Treasure at ' + coord(e.treasure, map.n)];
        let name = e.title || ideas[0];
        overlay((inner, close) => {
          const saveBtn = h('button', { class: 'btn primary big', onclick: () => {
            if (!name) return;
            TD.store.set(LOGKEY, logGet().map((x) => (x.id === e.id ? Object.assign({}, x, { title: name }) : x)));
            close(); TD.sound('tap'); if (root.querySelector('.ti-gal')) logView(); showLog(e.id);
          } }, '💾 Save the name');
          inner.appendChild(h('h2', null, '🏷️ Name this map'));
          inner.appendChild(h('p', null, 'Tap one, or spell your own.'));
          inner.appendChild(namePicker(ideas.filter((x, i) => ideas.indexOf(x) === i), name, (v) => { name = v; saveBtn.disabled = !name; }));
          inner.appendChild(h('div', { class: 'row center mt' }, saveBtn, h('button', { class: 'btn ghost', onclick: () => { close(); showLog(e.id); } }, 'Not now')));
        });
      }
      function overlay(build) {
        root.querySelectorAll('.ti-ov').forEach((x) => x.remove());
        const inner = h('div', { class: 'ti-ov-in' });
        const ov = h('div', { class: 'ti-ov', role: 'dialog', 'aria-modal': 'true' }, inner);
        const close = () => { settle(); ov.remove(); };
        ov.addEventListener('click', (ev) => { if (ev.target === ov) close(); });
        build(inner, close);
        root.appendChild(ov);
        return close;
      }
      // Name ideas plus "✏️ Spell our own name" on the on-screen keyboard (as in Story Chain and Creature Lab).
      function namePicker(ideas, initial, onChange) {
        let picked = initial, typed = ideas.includes(initial) ? '' : initial;
        const list = h('div', { class: 'ti-names' });
        const kbw = h('div', { class: typed ? '' : 'hidden' });
        const drawList = () => {
          TD.clear(list);
          ideas.forEach((t) => list.appendChild(h('button', { class: 'ti-name' + (picked === t ? ' on' : ''), onclick: () => { picked = t; onChange(t); TD.sound('tap'); drawList(); } }, t)));
          list.appendChild(h('button', { class: 'ti-name' + (typed && picked === typed ? ' on' : ''), onclick: () => { kbw.classList.remove('hidden'); if (typed) { picked = typed; onChange(typed); drawList(); } } }, '✏️ ' + (typed || 'Spell our own name')));
        };
        kbw.appendChild(keyboard(typed, 28, (v) => {
          typed = v.trim();
          if (typed) { picked = typed; onChange(typed); } else if (!ideas.includes(picked)) { picked = ideas[0]; onChange(picked); }
          if (list.childNodes.length) drawList();
        }));
        drawList();
        return h('div', null, list, kbw);
      }
      function keyboard(initial, max, onChange) {
        let val = initial || '';
        const out = h('div', { class: 'kb-out' });
        const paint = () => { out.textContent = val || ' '; onChange(val); };
        const key = (label, fn, cls) => h('button', { class: cls || '', onclick: () => { fn(); TD.sound('tap'); paint(); } }, label);
        const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, ri) => h('div', { class: 'kb-row' },
          r.split('').map((ch) => key(ch, () => { if (val.length < max) { const prev = val.slice(-1); val += (!val || prev === ' ') ? ch : ch.toLowerCase(); } })),
          ri === 2 ? key('⌫', () => { val = val.slice(0, -1); }, 'm') : null));
        rows.push(h('div', { class: 'kb-row' }, key('space', () => { if (val && val.length < max && val.slice(-1) !== ' ') val += ' '; }, 'w'), key("'", () => { if (val.length < max) val += "'"; }, ''), key('Clear', () => { val = ''; }, 'm')));
        const el = h('div', { class: 'kb' }, out, rows);
        paint();
        return el;
      }

      // Opened from a shelf outside the game: show that map large.
      const showKey = TD.store.get('treasureisland:showMade', null);
      if (showKey) { TD.store.del('treasureisland:showMade'); logView(); showLog(String(showKey)); } else home();
      return () => {
        alive = false; timers.forEach(clearTimeout); settle(); document.querySelectorAll('.ti-ideas').forEach((x) => x.remove()); dropOffer();
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
    },
  });

  function injectCss() {
    if (document.getElementById('css-treasureisland')) return;
    document.head.appendChild(TD.h('style', { id: 'css-treasureisland' }, `
.game-treasureisland .card { max-width: 620px; margin-left: auto; margin-right: auto; }
.game-treasureisland .ti-hero { display: flex; flex-direction: column; align-items: center; gap: 8px; margin-bottom: 14px; }
.game-treasureisland .ti-hero h2 { margin: 0; }
.game-treasureisland .ti-hero-pic .ti-map { width: 200px; }
.game-treasureisland .ti-goal { font-size: 1.2rem; font-weight: 700; }
.game-treasureisland .ti-note { background: #e3f3ee; border-radius: 12px; padding: 8px 14px; font-weight: 700; }
.game-treasureisland .ti-resume { margin-bottom: 14px; }
.game-treasureisland .ti-steps { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.game-treasureisland .ti-step { display: flex; align-items: center; gap: 12px; text-align: left; min-height: 64px; padding: 8px 14px; border: 2px solid var(--line); border-radius: 14px; background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); }
.game-treasureisland .ti-step:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--line); }
.game-treasureisland .ti-step-n { width: 28px; height: 28px; border-radius: 50%; background: var(--rail); color: #fff; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex: none; font-size: .9rem; }
.game-treasureisland .ti-step-i { font-size: 1.6rem; flex: none; }
.game-treasureisland .ti-step-t { display: flex; flex-direction: column; line-height: 1.25; }
.game-treasureisland .ti-step-t small { color: var(--muted); font-size: .9rem; font-weight: 600; }
.game-treasureisland .ti-map { touch-action: manipulation; }
.game-treasureisland .ti-status { min-height: 3.2em; font-weight: 700; font-size: 1.05rem; line-height: 1.35; margin: 0 0 6px; border-radius: 12px; padding: 6px 10px; background: #fff; border: 2px solid var(--line); }
.game-treasureisland .ti-status.k-warmer, .game-treasureisland .ti-status.k-hot { border-color: #e4572e; background: #fff0ea; }
.game-treasureisland .ti-status.k-colder { border-color: #2f6fb3; background: #eaf2fb; }
.game-treasureisland .turn { margin-bottom: 8px; }
.game-treasureisland .scorebar { margin-bottom: 8px; }
.game-treasureisland .ti-guide { display: flex; align-items: flex-start; gap: 10px; background: #fff3cf; border: 2px solid #e0b94a; border-radius: 14px; padding: 8px 10px 8px 14px; margin-bottom: 8px; min-height: 4.6em; }
.game-treasureisland .ti-guide-n { flex: none; background: #e0b94a; color: #3b2a00; border-radius: 8px; padding: 2px 8px; font-size: .85rem; font-weight: 800; margin-top: 3px; }
.game-treasureisland .ti-say { flex: 1; font-size: 1.12rem; font-weight: 800; line-height: 1.35; }
.game-treasureisland .ti-skip { min-height: 44px; padding: 6px 16px; }
.game-treasureisland .ti-clues { background: #fffdf6; border: 2px solid #d9c59a; border-radius: 14px; padding: 8px 12px; margin-bottom: 8px; }
.game-treasureisland .ti-clues ol { padding-left: 22px; margin-top: 4px; font-weight: 700; }
.game-treasureisland .ti-clues li + li { margin-top: 4px; }
.game-treasureisland .ti-clues li { line-height: 1.3; }
.game-treasureisland .ti-swap { min-height: 40px; padding: 4px 10px; margin-left: 8px; font-size: .9rem; }
.game-treasureisland .ti-bot { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.game-treasureisland .ti-btns { justify-content: center; }
.game-treasureisland .ti-log { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
.game-treasureisland .ti-logc { border-radius: 999px; padding: 3px 10px; font-weight: 800; font-size: .88rem; border: 2px solid var(--pc); background: #fff; }
.game-treasureisland .ti-logc.k-warmer, .game-treasureisland .ti-logc.k-hot { background: #fff0ea; }
.game-treasureisland .ti-logc.k-colder { background: #eaf2fb; }
.game-treasureisland .ti-builder { background: #fff; border: 2px solid var(--line); border-radius: 14px; padding: 10px; }
.game-treasureisland .ti-slots { display: flex; flex-direction: column; gap: 6px; }
.game-treasureisland .ti-slot { text-align: left; min-height: 44px; padding: 6px 10px; border-radius: 10px; border: 2px solid var(--line); background: #fffdf8; font-weight: 700; color: var(--ink); line-height: 1.3; }
.game-treasureisland .ti-slot.on { border-color: var(--rail); background: #e6f0f3; }
.game-treasureisland .ti-slot.ok { border-left: 6px solid var(--leaf); }
.game-treasureisland .ti-slot.bad { border-left: 6px solid var(--coral); }
.game-treasureisland .ti-editor { margin-top: 10px; border-top: 2px dashed var(--line); padding-top: 8px; }
.game-treasureisland .ti-ed-t { font-weight: 800; margin-bottom: 6px; }
.game-treasureisland .ti-sentence { font-size: 1.12rem; background: #fff8e3; border-radius: 8px; padding: 2px 8px; display: inline-block; }
.game-treasureisland .ti-tpls { display: flex; flex-direction: column; gap: 6px; }
.game-treasureisland .ti-tpl { justify-content: flex-start; text-align: left; min-height: 48px; }
.game-treasureisland .ti-blank { margin-top: 6px; }
.game-treasureisland .ti-blank-l { display: block; font-size: .85rem; font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
.game-treasureisland .ti-chips { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 3px; }
.game-treasureisland .ti-chip { min-height: 44px; min-width: 44px; padding: 4px 10px; border-radius: 10px; border: 2px solid var(--line); background: #fff; font-weight: 800; color: var(--ink); }
.game-treasureisland .ti-chip.on { background: var(--rail); border-color: var(--rail); color: #fff; }
.game-treasureisland .ti-verdict { margin-top: 8px; border-radius: 10px; padding: 8px 10px; font-weight: 700; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.game-treasureisland .ti-verdict.ok { background: #e3f3ee; }
.game-treasureisland .ti-verdict.bad { background: #fff0ea; }
.game-treasureisland .ti-showme { min-height: 40px; padding: 4px 12px; }
.game-treasureisland .ti-ed-btns { margin-top: 8px; }
.game-treasureisland .ti-ed-btns .btn { min-height: 44px; padding: 6px 12px; }
.game-treasureisland .ti-paper { margin-bottom: 14px; }
.game-treasureisland .ti-howto { padding-left: 22px; }
.game-treasureisland .ti-howto li + li { margin-top: 4px; }
.game-treasureisland .ti-paper-pic .ti-map { width: min(100%, 300px); margin: 10px auto; }
.game-treasureisland .ti-starters { background: #fffdf6; border: 2px dashed #d9c59a; border-radius: 12px; padding: 8px 12px; }
.game-treasureisland .ti-starters ul { padding-left: 20px; }
.ti-ideas .ti-idea { width: 100%; text-align: left; justify-content: flex-start; line-height: 1.3; }
.game-treasureisland .ti-glow { animation: ti-pulse 1.1s ease-in-out infinite; }
.game-treasureisland .ti-pulse { animation: ti-pulse 1.1s ease-in-out infinite; }
@keyframes ti-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
@media (prefers-reduced-motion: reduce) { .game-treasureisland .ti-glow, .game-treasureisland .ti-pulse { animation: none; } }
@media (orientation: landscape) and (min-width: 900px) {
  .game-treasureisland .ti-lay .ti-btns, .game-treasureisland .ti-lay .ti-log { justify-content: flex-start; }
}
@media (max-width: 520px) {
  .game-treasureisland .ti-status { font-size: .98rem; }
  .game-treasureisland .ti-say { font-size: 1.02rem; }
  .game-treasureisland .ti-clues { font-size: .95rem; }
  .game-treasureisland .ti-chip { padding: 4px 8px; font-size: .92rem; }
  .game-treasureisland .ti-hide-phone { display: none; }
  .game-treasureisland .ti-digbtn { min-height: 50px; padding: 6px 22px; font-size: 1.1rem; }
  .game-treasureisland .ti-lay .scorebar { margin-bottom: 6px; }
  .game-treasureisland .ti-lay .turn { padding: 7px 12px; margin-bottom: 6px; }
  .game-treasureisland .ti-lay .ti-clues { padding: 6px 10px; margin-bottom: 6px; }
  .game-treasureisland .ti-lay .ti-clues ol { font-size: .9rem; }
  .game-treasureisland .ti-lay .ti-status { min-height: 0; padding: 4px 8px; font-size: .92rem; }
  .game-treasureisland .ti-bot { margin-top: 4px; gap: 6px; }
}
.game-treasureisland .ti-glowbtn { animation: ti-glowb 1.1s ease-in-out infinite; }
@keyframes ti-glowb { 0%,100% { box-shadow: 0 0 0 3px #f2b632, 0 0 12px 3px rgba(242,182,50,.75); } 50% { box-shadow: 0 0 0 5px #f2b632, 0 0 18px 6px rgba(242,182,50,.4); } }
@media (prefers-reduced-motion: reduce) { .game-treasureisland .ti-glowbtn { animation: none; box-shadow: 0 0 0 4px #f2b632; } }
.game-treasureisland .ti-shelf { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; text-align: left; color: var(--ink); cursor: pointer; }
.game-treasureisland .ti-shelf-t { display: flex; flex-direction: column; }
.game-treasureisland .ti-shelf-pics { display: flex; gap: 4px; flex: none; }
.game-treasureisland .ti-h { margin: 0; }
.game-treasureisland .ti-gal { display: grid; grid-template-columns: repeat(auto-fill, minmax(176px, 1fr)); gap: 10px; }
.game-treasureisland .ti-gcard { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px; border-radius: 16px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); text-align: center; cursor: zoom-in; }
.game-treasureisland .ti-gcard svg, .game-treasureisland .ti-shelf-pics svg { display: block; }
.game-treasureisland .ti-ov { position: fixed; inset: 0; z-index: 70; background: rgba(20, 32, 40, .6); display: flex; align-items: center; justify-content: center; padding: 12px; }
.game-treasureisland .ti-ov-in { background: #fffdf6; border-radius: 20px; width: 100%; max-width: 760px; max-height: 100%; overflow-y: auto; padding: 14px 18px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,.3); }
.game-treasureisland .ti-ov-in h2 { margin: 0 0 2px; }
.game-treasureisland .ti-big { display: flex; justify-content: center; margin: 8px 0; }
.game-treasureisland .ti-big svg { width: min(100%, 56vh, 600px); height: auto; }
.game-treasureisland .ti-bigclues { text-align: left; display: inline-block; margin: 0 auto 8px; font-weight: 700; padding-left: 22px; }
.game-treasureisland .ti-ov-in .ti-status { text-align: left; }
.game-treasureisland .ti-now { background: #fff3b0; border-radius: 6px; }
.game-treasureisland .ti-later { opacity: .45; }
.game-treasureisland .ti-kept { margin: 0; }
.game-treasureisland .ti-clueshead { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.game-treasureisland .ti-repbtn { min-height: 44px; padding: 4px 12px; font-size: .95rem; }
.game-treasureisland .ti-names { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 6px 0; }
.game-treasureisland .ti-name { min-height: 48px; padding: 6px 14px; border-radius: 14px; border: 2px solid var(--line); background: #fff; font-weight: 800; color: var(--ink); font-size: 1.05rem; }
.game-treasureisland .ti-name.on { border-color: var(--leaf); background: #e3f4ef; box-shadow: inset 0 0 0 2px var(--leaf); }
.game-treasureisland .kb { max-width: 620px; margin: 8px auto 0; }
.game-treasureisland .kb-out { min-height: 50px; border: 3px solid var(--line); border-radius: 14px; background: #fff; font-size: 1.3rem; font-weight: 800; padding: 6px 14px; margin-bottom: 6px; text-align: center; }
.game-treasureisland .kb-row { display: flex; gap: 5px; justify-content: center; margin-top: 5px; }
.game-treasureisland .kb-row button { flex: 1 1 0; max-width: 54px; min-height: 48px; border-radius: 10px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: 1.1rem; box-shadow: 0 2px 0 var(--line); padding: 0; color: var(--ink); }
.game-treasureisland .kb-row button.w { max-width: 200px; flex-grow: 4; font-size: .95rem; }
.game-treasureisland .kb-row button.m { max-width: 90px; flex-grow: 1.6; font-size: .95rem; }
/* Writing clues: a smaller map in portrait, and Hide it stays on screen. */
.game-treasureisland .ti-writing .ti-btns { position: sticky; bottom: 0; z-index: 3; background: var(--bg); padding: 8px 0 calc(8px + env(safe-area-inset-bottom)); margin: 0; }
@media (orientation: portrait), (max-width: 899px) {
  .game-treasureisland .ti-writing .board-svg { width: min(92vw, 36vh, 480px); }
}
/* Landscape iPad: the island takes the full height next to the panel. */
@media (orientation: landscape) and (min-width: 900px) {
  .game-treasureisland .ti-lay .board-svg { width: min(calc(100vh - 110px), 58vw, 760px); }
  .game-treasureisland .ti-lay { grid-template-columns: auto minmax(280px, 340px); }
}
@media (max-width: 520px) {
  .game-treasureisland .ti-gal { grid-template-columns: 1fr 1fr; }
  .game-treasureisland .ti-gcard svg { width: 140px; height: 140px; }
  .game-treasureisland .kb-row { gap: 3px; }
  .game-treasureisland .kb-row button { min-height: 44px; font-size: 1rem; }
  .game-treasureisland .ti-shelf-pics svg:nth-child(n+3) { display: none; }
}
.game-treasureisland .ti-clues-st ol { list-style: none; padding-left: 0; }
.game-treasureisland .ti-clues-st li { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.game-treasureisland .ti-clues-st .ti-swap { flex: none; }
`));
  }
})();
