// games/target.js — Target Number. Six tiles and a target; everyone works on paper against a timer,
// then each player shows their working on a tile keypad and the iPad checks it.
// Every puzzle is checked by a solver before it is dealt, so it always has an exact answer.
(function () {
  'use strict';

  const SMALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const BIG = [25, 50, 75, 100];
  const SAVE = 'target:game';

  const pop = (m) => { let c = 0; while (m) { m &= m - 1; c++; } return c; };

  // One step of working. Results must be whole numbers bigger than 0.
  function applyOp(a, op, b) {
    if (op === '+') return a + b;
    if (op === '−') return a - b > 0 ? a - b : null;
    if (op === '×') return a * b;
    if (op === '÷') return b > 0 && a % b === 0 ? a / b : null;
    return null;
  }

  // Exact solver: for every subset of tiles, every value it can make (whole numbers > 0 only).
  // vals[mask] : Map value -> null (single tile) or [op, maskP, p, maskQ, q]
  // best       : Map value -> smallest mask that makes it (fewest tiles, so fewest steps)
  function solve(tiles, cap) {
    cap = cap || 60000;
    const n = tiles.length, full = (1 << n) - 1;
    const vals = new Array(full + 1);
    const order = [];
    for (let m = 1; m <= full; m++) order.push(m);
    order.sort((a, b) => pop(a) - pop(b) || a - b);
    const best = new Map();
    for (const m of order) {
      const map = new Map();
      if (pop(m) === 1) {
        map.set(tiles[31 - Math.clz32(m)], null);
      } else {
        for (let a = (m - 1) & m; a > 0; a = (a - 1) & m) {
          const b = m ^ a;
          if (a < b) continue; // each split once
          const A = Array.from(vals[a].keys()), B = Array.from(vals[b].keys());
          for (let i = 0; i < A.length; i++) {
            const x = A[i];
            for (let j = 0; j < B.length; j++) {
              const y = B[j];
              let p = x, q = y, mp = a, mq = b;
              if (y > x) { p = y; q = x; mp = b; mq = a; }
              let v = p + q;
              if (v <= cap && !map.has(v)) map.set(v, ['+', mp, p, mq, q]);
              if (p > q) { v = p - q; if (!map.has(v)) map.set(v, ['−', mp, p, mq, q]); }
              if (q > 1) {
                v = p * q;
                if (v <= cap && !map.has(v)) map.set(v, ['×', mp, p, mq, q]);
                if (p % q === 0) { v = p / q; if (!map.has(v)) map.set(v, ['÷', mp, p, mq, q]); }
              }
            }
          }
        }
      }
      vals[m] = map;
      for (const v of map.keys()) if (!best.has(v)) best.set(v, m);
    }
    return { tiles, vals, best };
  }

  function stepsFor(sol, mask, v) {
    const out = [];
    const walk = (m, val) => {
      const node = sol.vals[m].get(val);
      if (!node) return;
      walk(node[1], node[2]);
      walk(node[3], node[4]);
      out.push({ a: node[2], op: node[0], b: node[4], r: val });
    };
    walk(mask, v);
    return out;
  }

  // Independent check: each step uses numbers still available (tiles or earlier results), once each.
  function verify(tiles, steps, target) {
    const avail = tiles.slice();
    const take = (x) => { const i = avail.indexOf(x); if (i < 0) return false; avail.splice(i, 1); return true; };
    for (const s of steps) {
      if (!take(s.a) || !take(s.b)) return false;
      const r = applyOp(s.a, s.op, s.b);
      if (r == null || r !== s.r || !Number.isInteger(r) || r <= 0) return false;
      avail.push(r);
    }
    if (target == null) return true;
    return steps.length > 0 && steps[steps.length - 1].r === target;
  }

  function dealTiles(level) {
    const small = TD.shuffle(SMALL.concat(SMALL));
    if (level === 'advanced') {
      const nb = TD.pick([2, 2, 2, 3, 3, 4]);
      return TD.shuffle(BIG).slice(0, nb).sort((a, b) => b - a).concat(small.slice(0, 6 - nb));
    }
    return [TD.pick([25, 50])].concat(small.slice(0, 5));
  }

  // Returns { tiles, target, way, sol, hard }. Only targets the solver can make exactly.
  // withHard (Medium only): also a harder target from the same tiles for players 2 and 3 (a handicap):
  // three digits, and the shortest way needs at least four tiles. hard = { target, way } or null.
  function makePuzzle(level, withHard) {
    const [lo, hi] = level === 'advanced' ? [101, 999] : [20, 200];
    for (let t = 0; t < 60; t++) {
      const tiles = dealTiles(level);
      const sol = solve(tiles);
      const any = [], easy = [];
      for (let v = lo; v <= hi; v++) {
        const m = sol.best.get(v);
        if (m == null || tiles.includes(v)) continue;
        const st = pop(m) - 1;
        if (st < 2) continue;
        any.push(v);
        if (st <= 3) easy.push(v);
      }
      const pool = level === 'advanced' ? any : (easy.length ? easy : any);
      if (!pool.length) continue;
      const target = TD.pick(pool);
      let hard = null;
      if (withHard && level !== 'advanced') {
        const hp = [];
        for (let v = 101; v <= 999; v++) {
          const m = sol.best.get(v);
          if (m != null && pop(m) >= 4 && v !== target && !tiles.includes(v)) hp.push(v);
        }
        if (!hp.length) continue;
        const far = hp.filter((v) => v >= target + 100); // R6: the harder target is clearly bigger, never 182 next to 183
        const ht = TD.pick(far.length ? far : hp);
        hard = { target: ht, way: stepsFor(sol, sol.best.get(ht), ht) };
      }
      return { tiles, target, way: stepsFor(sol, sol.best.get(target), target), sol, hard };
    }
    throw new Error('Target: could not make a puzzle');
  }

  // target: one number for everyone, or an array with each player's own target.
  function scoreRound(target, values) {
    const d = values.map((v, i) => (v == null ? Infinity : Math.abs(v - (Array.isArray(target) ? target[i] : target))));
    const min = Math.min(...d);
    const band = min === 0 ? 10 : min <= 5 ? 7 : min <= 10 ? 5 : 0;
    return { dist: d, pts: d.map((x) => (x === min && band ? band : 0)) };
  }

  const stepText = (s) => s.a + ' ' + s.op + ' ' + s.b + ' = ' + s.r;

  // R6: up to `max` different ways to make v, fewest steps first (each uses a different set of tiles or joins).
  function waysFor(sol, v, max) {
    const masks = [];
    for (let m = 1; m < sol.vals.length; m++) if (sol.vals[m] && sol.vals[m].has(v) && sol.vals[m].get(v)) masks.push(m);
    masks.sort((a, b) => pop(a) - pop(b) || a - b);
    const out = [], seen = new Set();
    for (const m of masks) {
      const w = stepsFor(sol, m, v);
      const key = w.map(stepText).sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key); out.push(w);
      if (out.length >= (max || 3)) break;
    }
    return out;
  }

  // R6: the distances on a short number line: the target as a gold star, each player's number as a pin in their
  // colour, and a bar from the star to the pin. Shaded bands show "within 5" and "within 10". Numbers far away
  // stop at the end of the line with an arrow and the number.
  function stripSvg(tgt, pins) {
    const W = 640, P = 34, ROW = 26, top = 34;
    const fin = pins.filter((q) => q.v != null).map((q) => Math.abs(q.v - tgt));
    const span = Math.max(12, Math.min(30, fin.length ? Math.max(...fin) : 0)) + 2;
    const lo = tgt - span, hi = tgt + span;
    const X = (v) => P + ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (W - 2 * P);
    const H = top + 46 + pins.length * ROW;
    let o = `<svg class="tg-strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="Number line around ${tgt}">`;
    o += `<rect x="${X(tgt - 10)}" y="${top - 12}" width="${X(tgt + 10) - X(tgt - 10)}" height="24" rx="6" fill="#fbeccd"/>`;
    o += `<rect x="${X(tgt - 5)}" y="${top - 12}" width="${X(tgt + 5) - X(tgt - 5)}" height="24" rx="6" fill="#f5d58a"/>`;
    o += `<line x1="${P}" y1="${top}" x2="${W - P}" y2="${top}" stroke="#23303a" stroke-width="3" stroke-linecap="round"/>`;
    const step = span <= 16 ? 1 : 5, lab = span <= 16 ? 5 : 10;
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
      const big = v % lab === 0;
      o += `<line x1="${X(v)}" y1="${top - (big ? 8 : 4)}" x2="${X(v)}" y2="${top + (big ? 8 : 4)}" stroke="#23303a" stroke-width="${big ? 2 : 1}"/>`;
      if (big && v !== tgt && v > 0) o += `<text x="${X(v)}" y="${top + 24}" text-anchor="middle" class="tk">${v}</text>`;
    }
    o += `<text x="${X(tgt)}" y="${top + 11}" text-anchor="middle" class="star">★</text>`;
    o += `<text x="${X(tgt)}" y="${top - 16}" text-anchor="middle" class="tv">${tgt}</text>`;
    pins.forEach((q, k) => {
      const y = top + 46 + k * ROW;
      if (q.v == null) { o += `<text x="${X(tgt)}" y="${y + 5}" text-anchor="middle" class="pl" fill="${q.color}">${TD.esc(q.name)}: no number</text>`; return; }
      const d = Math.abs(q.v - tgt), out = q.v < lo || q.v > hi, xv = X(q.v), xt = X(tgt), left = q.v < tgt;
      o += `<line x1="${xv}" y1="${top}" x2="${xv}" y2="${y}" stroke="${q.color}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
      if (d) o += `<line x1="${xt}" y1="${y}" x2="${xv}" y2="${y}" stroke="${q.color}" stroke-width="6" stroke-linecap="round" opacity=".85"/>`;
      o += `<circle cx="${xv}" cy="${top}" r="7" fill="${q.color}" stroke="#fff" stroke-width="2"/>`;
      o += `<circle cx="${xv}" cy="${y}" r="5" fill="${q.color}"/>`;
      const txt = TD.esc(q.name) + ' ' + (out ? (left ? '◀ ' : '') + q.v + (left ? '' : ' ▶') : q.v) + (d ? ': ' + d + ' away' : ': on target');
      const anchor = !d ? 'start' : left ? 'end' : 'start';
      const tx = !d ? xt + 10 : left ? Math.max(xv - 8, 8) : Math.min(xv + 8, W - 8);
      // Keep labels on the screen: a label that would run off one end goes on the other side of the bar.
      const room = left ? tx : W - tx, need = txt.length * 7.5;
      const a2 = d && room < need ? (left ? 'start' : 'end') : anchor;
      const x2 = d && room < need ? (left ? xt + 8 : xt - 8) : tx;
      o += `<text x="${x2}" y="${y + 5}" text-anchor="${a2}" class="pl" fill="${q.color}">${txt}</text>`;
    });
    return o + '</svg>';
  }

  const CSS = `
.game-target .tg-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
.game-target .tg-board { background: linear-gradient(#26404c, #15242c); border-radius: 18px; padding: 12px 16px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.08), 0 6px 0 #0d1a20; display: flex; align-items: center; justify-content: center;
  gap: 16px; color: #cfdde2; max-width: 640px; margin: 0 auto 14px; }
.game-target .tg-board .lbl { font-weight: 800; letter-spacing: .14em; font-size: .78rem; text-transform: uppercase; line-height: 1.3; }
.game-target .tg-flaps { display: flex; gap: 6px; }
.game-target .tg-board.two { gap: 22px; flex-wrap: wrap; }
.game-target .tg-tgt { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.game-target .tg-tgt .lbl { letter-spacing: .06em; max-width: 220px; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.game-target .tg-flap { width: 58px; height: 78px; border-radius: 8px; position: relative; overflow: hidden;
  background: linear-gradient(#34505d 0, #243a45 49%, #0b161b 49%, #0b161b 51%, #213641 51%, #1b2e37 100%);
  color: #f2b632; font: 800 3.1rem/78px ui-monospace, Menlo, Consolas, monospace; text-align: center;
  text-shadow: 0 0 10px rgba(242,182,50,.45); box-shadow: inset 0 -3px 0 rgba(0,0,0,.35), 0 2px 0 rgba(0,0,0,.4); }
.game-target .tg-flap.spin { animation: tg-flip .09s linear infinite; }
@keyframes tg-flip { 50% { transform: scaleY(.82); } }
.game-target .tg-tiles { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; perspective: 900px; max-width: 640px; margin: 0 auto 16px; }
.game-target .tg-tile { aspect-ratio: 1 / 1.08; position: relative; transform-style: preserve-3d;
  transition: transform .55s cubic-bezier(.3,1.35,.5,1); }
.game-target .tg-tile.down { transform: rotateY(180deg); }
/* R5: each tile sits in a slot; the mover flies in from the Deal button, then the tile turns over */
.game-target .tg-slot { border-radius: 14px; }
.game-target .tg-mv { perspective: 900px; }
.game-target .tg-slot.pre { outline: 2px dashed #d8c7a1; outline-offset: -2px; }
.game-target .tg-slot.pre .tg-mv { visibility: hidden; }
.td-fx-token .tg-tok { display: flex; width: 100%; height: 100%; border-radius: 50%; align-items: center; justify-content: center;
  color: #fff; font: 900 15px/1 var(--td-font, system-ui, sans-serif); }
.game-target .tg-face { position: absolute; inset: 0; border-radius: 14px; backface-visibility: hidden; -webkit-backface-visibility: hidden;
  display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: clamp(1.3rem, 5.2vw, 2.4rem); }
.game-target .tg-front { background: linear-gradient(#fffdf7, #f0e4cb); border: 2px solid #d8c7a1; box-shadow: 0 4px 0 #c2ad84, 0 6px 10px rgba(0,0,0,.08); color: var(--ink); }
.game-target .tg-front.big { background: linear-gradient(#3a7d92, #1f4e5f); border-color: #163a47; color: #fff; box-shadow: 0 4px 0 #0f2c36, 0 6px 10px rgba(0,0,0,.12); }
.game-target .tg-back { transform: rotateY(180deg); border: 3px solid #fff; box-shadow: 0 4px 0 #a8391a;
  background: radial-gradient(circle at 50% 50%, rgba(255,255,255,.25) 0 18%, transparent 19%), repeating-linear-gradient(45deg, #e4572e 0 7px, #cf4a24 7px 14px); }
.game-target .tg-mid { max-width: 640px; margin: 0 auto; }
.game-target .tg-ring { display: block; margin: 0 auto; width: 170px; height: 170px; }
.game-target .tg-ring text { font: 800 44px var(--font); fill: var(--ink); }
.game-target .tg-ring.low text { fill: var(--coral); }
.game-target .tg-ring .arc { transition: stroke-dashoffset .25s linear, stroke .3s; }
.game-target .tg-pad, .game-target .tg-padL, .game-target .tg-padR { display: flex; flex-direction: column; gap: 10px; }
@media (min-width: 900px) and (max-height: 900px) {
  .game-target .tg-compact .tg-mid { max-width: 940px; }
  .game-target .tg-pad:not(.typing) { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
  .game-target .tg-pad > .turn { grid-column: 1 / -1; }
}
.game-target .tg-nums { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
.game-target .tg-num { min-height: 70px; border-radius: 14px; border: 2px solid #d8c7a1; background: linear-gradient(#fffdf7, #f0e4cb);
  box-shadow: 0 4px 0 #c2ad84, 0 6px 8px rgba(0,0,0,.06); font-weight: 900; font-size: 1.9rem; color: var(--ink); transition: transform .12s, opacity .2s; font-variant-numeric: tabular-nums; }
.game-target .tg-num:active { transform: translateY(3px); box-shadow: 0 1px 0 #c2ad84; }
.game-target .tg-num.big { background: linear-gradient(#3a7d92, #1f4e5f); border-color: #163a47; color: #fff; box-shadow: 0 4px 0 #0f2c36; }
.game-target .tg-num.made { background: linear-gradient(#fff1c4, #f2c94c); border-color: #c79a1c; box-shadow: 0 4px 0 #a87f10; }
.game-target .tg-num.new { animation: tg-pop .3s ease-out; }
.game-target .tg-pr.ontgt { box-shadow: 0 0 0 3px var(--pc), 0 2px 0 var(--line); }
.game-target .tg-num.sel { transform: translateY(-4px); outline: 4px solid var(--pc, var(--coral)); outline-offset: 2px; }
.game-target .tg-num:disabled { opacity: .22; box-shadow: none; transform: translateY(3px); }
@keyframes tg-pop { from { transform: scale(.4); } to { transform: scale(1); } }
.game-target .tg-ops { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.game-target .tg-op { min-height: 62px; border-radius: 50px; border: 2px solid var(--rail); background: #fff; color: var(--rail);
  font-size: 2rem; font-weight: 900; box-shadow: 0 3px 0 var(--rail); }
.game-target .tg-op.on { background: var(--rail); color: #fff; }
.game-target .tg-op:disabled { opacity: .35; }
/* working paper: lined, with a margin; each step is one line, the step being built is the last line */
.game-target .tg-paper { --lh: 44px; position: relative; border-radius: 6px 6px 14px 14px; padding: 8px 14px 10px 52px; min-height: calc(var(--lh) * 3 + 40px);
  background: linear-gradient(90deg, transparent 40px, #f0a6a0 40px, #f0a6a0 42px, transparent 42px),
    repeating-linear-gradient(#fffdf6 0, #fffdf6 calc(var(--lh) - 2px), #d6e4ec calc(var(--lh) - 2px), #d6e4ec var(--lh)) 0 30px / 100% calc(100% - 30px) no-repeat, #fffdf6;
  box-shadow: 0 2px 0 #e4dccd, 0 6px 14px rgba(60,40,10,.10); border: 1px solid #e8dfcc; }
.game-target .tg-paper-h { height: 30px; font-size: .78rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: #8a7a5c; }
.game-target .tg-steps { list-style: none; padding: 0; margin: 0; counter-reset: st; }
.game-target .tg-steps li { counter-increment: st; position: relative; height: var(--lh); line-height: calc(var(--lh) - 4px); font-size: 1.55rem; font-weight: 800;
  font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.game-target .tg-steps li::before { content: counter(st); position: absolute; left: -40px; width: 30px; text-align: right; font-size: .95rem; color: #b9a98a; }
.game-target .tg-steps li b { color: #a87f10; }
.game-target .tg-steps li.cur { color: var(--pc, var(--ink)); }
.game-target .tg-steps li .q { color: #b9a98a; }
.game-target .tg-steps li.hint { font-size: 1.05rem; color: var(--muted); font-weight: 700; white-space: normal; height: auto; min-height: var(--lh); line-height: 1.3; padding-top: 10px; }
.game-target .tg-steps li.hint::before { content: ''; }
.game-target .tg-msg { min-height: 1.4em; color: var(--coral); font-weight: 700; text-align: center; font-size: .95rem; }
.game-target .tg-field { font-size: 2.4rem; font-weight: 900; text-align: center; min-height: 70px; border: 3px solid var(--pc, var(--line)); border-radius: 14px; background: #fffdf8; padding: 4px;
  font-variant-numeric: tabular-nums; max-width: 420px; width: 100%; margin: 0 auto; }
.game-target .tg-digits { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; max-width: 420px; width: 100%; margin: 0 auto; }
.game-target .tg-digits .tg-num { min-height: 64px; }
.game-target .tg-digits .tg-key-fn { background: linear-gradient(#e6eef0, #d3e2e6); border-color: #a9c0c7; box-shadow: 0 4px 0 #a9c0c7; color: var(--rail-dark); font-size: 1.4rem; }
.game-target .tg-digits .tg-key-ok { background: linear-gradient(#2f6d82, #1f4e5f); border-color: #163a47; box-shadow: 0 4px 0 #0f2c36; color: #fff; font-size: 1.4rem; }
.game-target .tg-res { display: flex; flex-direction: column; gap: 8px; }
.game-target .tg-pr { border-left: 8px solid var(--pc); background: #fff; border-radius: 12px; padding: 10px 14px; box-shadow: 0 2px 0 var(--line);
  display: grid; grid-template-columns: 1fr auto; gap: 2px 12px; align-items: center; animation: tg-slide .35s ease-out both; }
.game-target .tg-pr .nm { font-weight: 800; }
.game-target .tg-pr .val { font-size: 1.5rem; font-weight: 900; color: var(--pc); }
.game-target .tg-pr .how { grid-column: 1 / -1; font-size: .9rem; color: var(--muted); }
.game-target .tg-pr .pts { font-weight: 900; font-size: 1.1rem; background: var(--pc); color: #fff; border-radius: 99px; padding: 2px 12px; justify-self: end; }
.game-target .tg-pr .pts.zero { background: #ddd5c6; color: var(--ink); }
@keyframes tg-slide { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: none; } }
.game-target .tg-way { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 14px; padding: 12px 16px; }
.game-target .tg-way ol { padding-left: 26px; }
.game-target .tg-way li { animation: tg-slide .35s ease-out both; }
.game-target .tg-compact .tg-board { padding: 8px 12px; margin-bottom: 10px; }
.game-target .tg-compact .tg-flap { width: 42px; height: 56px; font-size: 2.2rem; line-height: 56px; }
@media (max-width: 520px) {
  .game-target .tg-flap { width: 46px; height: 62px; font-size: 2.4rem; line-height: 62px; }
  .game-target .tg-tiles { gap: 7px; }
  .game-target .tg-nums { gap: 6px; }
  .game-target .tg-num { min-height: 52px; font-size: 1.3rem; border-radius: 12px; }
  .game-target .tg-op { min-height: 48px; font-size: 1.7rem; }
  .game-target .tg-pad { gap: 8px; }
  .game-target .tg-paper { --lh: 36px; padding-left: 42px; min-height: calc(var(--lh) * 2 + 36px); }
  .game-target .tg-paper { background: linear-gradient(90deg, transparent 32px, #f0a6a0 32px, #f0a6a0 34px, transparent 34px),
    repeating-linear-gradient(#fffdf6 0, #fffdf6 calc(var(--lh) - 2px), #d6e4ec calc(var(--lh) - 2px), #d6e4ec var(--lh)) 0 30px / 100% calc(100% - 30px) no-repeat, #fffdf6; }
  .game-target .tg-steps li { font-size: 1.25rem; }
  .game-target .tg-steps li::before { left: -34px; width: 24px; }
  .game-target .tg-steps li.hint { font-size: .95rem; }
  .game-target .tg-digits .tg-num { min-height: 54px; }
  .game-target .tg-compact .tg-board { padding: 6px 10px; }
  .game-target .tg-compact .tg-flap { width: 36px; height: 46px; font-size: 1.9rem; line-height: 46px; }
  .game-target .tg-pad .btn.big { min-height: 52px; font-size: 1.1rem; }
  .game-target .tg-pad .row .btn { padding: 8px 12px; min-height: 44px; font-size: .92rem; }
  .game-target .turn { padding: 8px 10px; font-size: 1.05rem; margin-bottom: 8px; }
}
.game-target .tg-strip { display: block; width: 100%; max-width: 640px; height: auto; margin: 0 auto; background: #fff; border-radius: 14px; box-shadow: 0 2px 0 var(--line); }
.game-target .tg-strip text { font-family: var(--font); font-weight: 800; }
.game-target .tg-strip .tk { font-size: 13px; fill: #66707a; }
.game-target .tg-strip .tv { font-size: 16px; fill: #a87f10; }
.game-target .tg-strip .star { font-size: 30px; fill: #f2b632; stroke: #a87f10; stroke-width: 1; }
.game-target .tg-strip .pl { font-size: 14px; }
.game-target .tg-bands { text-align: center; font-size: .85rem; color: var(--muted); font-weight: 700; margin-top: 2px; }
.game-target .tg-bands i { display: inline-block; width: 14px; height: 10px; border-radius: 3px; vertical-align: 0; margin: 0 4px 0 8px; }
/* R6: each step of working on its own ruled line, like the paper */
.game-target .tg-wk { grid-column: 1 / -1; list-style: none; margin: 2px 0 0; padding: 0 0 0 10px; border-left: 2px solid #f0a6a0;
  background: repeating-linear-gradient(#fffdf6 0, #fffdf6 25px, #d6e4ec 25px, #d6e4ec 26px); }
.game-target .tg-wk li { font-size: 18px; line-height: 26px; height: 26px; font-weight: 800; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.game-target .tg-wk li b { color: #a87f10; }
.game-target .tg-revbtns { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.game-target .tg-pad .tg-lead { text-align: center; font-weight: 800; margin: 0; }
.game-target .tg-strips { max-width: 640px; margin: 0 auto 12px; gap: 8px; }
.game-target .tg-strips h2 { margin: 0; }
@media (min-width: 900px) and (max-height: 900px) {
  /* landscape: target, tiles and number lines on the left, result cards and buttons on the right, so nothing scrolls */
  .game-target .tg-revealing { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 18px; align-items: start; max-width: 1140px; margin: 0 auto;
    grid-template-rows: auto auto auto auto auto 1fr; }
  .game-target .tg-revealing > .scorebar, .game-target .tg-revealing > .tg-top { grid-column: 1 / -1; }
  .game-target .tg-revealing > .tg-board, .game-target .tg-revealing > .tg-tiles, .game-target .tg-revealing > .tg-strips { grid-column: 1; width: 100%; }
  .game-target .tg-revealing > .tg-mid { grid-column: 2; grid-row: 3 / 7; max-width: none; width: 100%; }
  .game-target .tg-revealing .tg-board { padding: 8px 12px; margin-bottom: 10px; }
  .game-target .tg-revealing .tg-flap { width: 42px; height: 56px; font-size: 2.2rem; line-height: 56px; }
  .game-target .tg-revealing .tg-tiles { gap: 8px; margin-bottom: 8px; }
  .game-target .tg-revealing .tg-face { font-size: 1.6rem; }
  .game-target .tg-revealing .tg-tile { aspect-ratio: 1 / .8; }
  .game-target .tg-revealing .tg-rev { gap: 8px; }
  .game-target .tg-revealing .tg-strips h2 { font-size: 1.3rem; }
  .game-target .tg-revealing .tg-wk li { font-size: 16px; }
}
.rd-target { display: block; width: 100%; max-width: 420px; height: auto; margin: 8px 0; }
.rd-target text { font-family: var(--font); font-weight: 800; }
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-target *, .game-target *::before, .game-target *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
/* level badge (same look in every maths game) */
.game-target .lvl { display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px 3px 9px; border-radius: 999px; font-size: .82rem; font-weight: 800; white-space: nowrap; line-height: 1.5; }
.game-target .lvl.medium { background: #fbeccd; color: #6b4a00; }
.game-target .lvl.advanced { background: var(--rail); color: #fff; }
.game-target .lvl i { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
.game-target .lvl i b { width: 4px; border-radius: 1px; background: currentColor; opacity: .3; }
.game-target .lvl i b:nth-child(1) { height: 5px; } .game-target .lvl i b:nth-child(2) { height: 8px; } .game-target .lvl i b:nth-child(3) { height: 12px; }
.game-target .lvl.medium i b:nth-child(-n+2), .game-target .lvl.advanced i b { opacity: 1; }
`;

  const COACH = [
    'Which big tile gets you near the target fastest?',
    'How far is your best number from the target? Can the small tiles make that gap?',
    'Work backwards: what two numbers could make the target?',
    'Is there a times fact close to the target, like 7 × 25?',
    'Which tiles have you not used yet? Could one of them fix the last step?',
  ];

  const RULES = `
    <h3>Goal</h3>
    <p class="goal">Use the number tiles to make the target number, or get close.</p>
    <h3>Setting up</h3>
    <p>You need the iPad, plus a pencil and paper for each player. Type your names. Pick a level, a timer and how many rounds.</p>
    <p><b>Medium</b>: one big tile (25 or 50) and five small tiles. The target is 20 to 200. <b>Advanced</b>: two to four big tiles (25, 50, 75, 100). The target has three digits.</p>
    <h3>Each round</h3>
    <ol>
      <li>Tap <b>Deal</b>. Six tiles turn over and the target appears.</li>
      <li>Everyone works on their own paper until the timer ends. Use + − × ÷. Use each tile once at most.</li>
      <li>Every answer must be a whole number above 0. No fractions, no minus numbers.</li>
      <li>Take turns to show your working on the iPad. Tap a tile, a sign, then a tile. Tap <b>Done</b>.</li>
      <li>Missed the target? Tap <b>Type number</b> and type the closest number you made.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Only the closest player scores each round. Most points after the last round wins.</p>
    <p>Exactly on target: <b>10</b> points. 1 to 5 away: <b>7</b>. 6 to 10 away: <b>5</b>. More than 10 away: 0.</p>
    <h3>Example</h3>
        <svg class="rd-target" viewBox="0 0 420 250" role="img" aria-label="Tiles 25, 4, 7, 2, 9, 3 and target 107">
      <defs><linearGradient id="rdtg-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#efe2c6"/></linearGradient></defs>
      <rect x="130" y="4" width="160" height="50" rx="10" fill="#1b2e37"/>
      <text x="210" y="42" text-anchor="middle" font-size="34" fill="#f2b632">107</text>
      ${[25, 4, 7, 2, 9, 3].map((v, i) => `<rect x="${12 + i * 68}" y="66" width="56" height="52" rx="9" fill="${i ? 'url(#rdtg-t)' : '#1f4e5f'}" stroke="${i ? '#c9b58c' : '#163a47'}" stroke-width="2"/>
      <text x="${40 + i * 68}" y="101" text-anchor="middle" font-size="24" fill="${i ? '#23303a' : '#fff'}">${v}</text>`).join('')}
      <text x="12" y="150" font-size="15" fill="#23303a">Shakti: 25 × 4 = 100, then 100 + 7 = 107</text>
      <text x="12" y="172" font-size="15" fill="#2a9d8f">Exactly on target: 10 points</text>
      <text x="12" y="204" font-size="15" fill="#23303a">Appa: 9 × 3 = 27, 27 × 4 = 108, 108 − 2 = 106</text>
      <text x="12" y="226" font-size="15" fill="#e4572e">1 away, but Shakti is closer: 0 points</text>
    </svg>
    <ol>
      <li>The tiles are 25, 4, 7, 2, 9 and 3. The target is 107.</li>
      <li>Shakti does 25 × 4 = 100. Then 100 + 7 = 107. She is exactly on target.</li>
      <li>Appa does 9 × 3 = 27, 27 × 4 = 108, then 108 − 2 = 106. He is 1 away.</li>
      <li>Shakti is closer, so she scores 10. Appa scores 0.</li>
    </ol>
    <hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">
    <h3>Tips</h3>
    <p>First game? Tap <b>👀 Show me how</b> on the setup screen. It guides the first round and shows how to enter your steps.</p>
    <ul>
      <li>Get near the target with a big tile first, like 25 × 4 = 100.</li>
      <li>Then fix the gap with small tiles.</li>
      <li>Work backwards: 107 is 100 + 7. Can you make 100 and keep the 7?</li>
      <li>Write each step on its own line. Then it is easy to tap in.</li>
      <li>Can't hit it? Get close. 3 away still scores 7.</li>
    </ul>
    <h3>Head starts</h3>
    <p>Pick Medium and the button <b>Harder target</b>. Type the child's name first.</p>
    <p>Everyone gets the same six tiles. The child aims for the usual target. The grown-ups aim for a bigger three-digit target. It needs at least four tiles.</p>
    <h3>The maths inside</h3>
    <p>This game trains <b>number sense</b> (knowing roughly how big an answer will be). Working backwards uses <b>inverse operations</b> (one sign undoes another, like − undoes +).</p>
    <h3>Did you know?</h3>
    <p>Before each round, the iPad tries every way to join the six tiles. It only picks a target it knows can be made exactly.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Allow only + and −. Is the game easier or harder?</li>
      <li>Everyone must use all six tiles. Score 5 extra points if you do it.</li>
    </ul>`;


  TD.register({
    id: 'target',
    title: 'Target Number',
    icon: '🧮',
    kind: 'table',
    players: '2–3',
    time: '15 min',
    needs: 'pencil and paper',
    skills: ['numbers', 'logic'],
    blurb: 'Six number tiles and a target. Work on paper to hit it, then show your working to the iPad.',
    coach: COACH,
    debrief: [
      'Which round had the cleverest working? Explain it to everyone.',
      'Did anyone work backwards from the target? Did it help?',
      'Which tile was the most useful in the game, a big one or a small one?',
      'Was there a round where you got stuck? What would you try now?',
    ],
    rules: RULES,
    _test: { solve, stepsFor, verify, makePuzzle, scoreRound, applyOp, waysFor, stripSvg },

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-target')) document.head.appendChild(h('style', { id: 'css-target' }, CSS));
      let level = TD.store.get('target:level', 'medium');
      let secs = TD.store.get('target:secs', 90);
      let rounds = TD.store.get('target:rounds', 5);
      // Head start (Medium): the seat whose name keeps the usual target; everyone else aims for a harder one.
      // -1: same target for all. Older versions kept true/false 'target:hcap' for the first player.
      let easySlot = TD.store.get('target:easySlot', null);
      if (easySlot === null) easySlot = TD.store.get('target:hcap', false) ? 0 : -1;
      let iv = null;
      const timeouts = [];
      const later = (fn, ms) => timeouts.push(setTimeout(fn, ms));
      const stopAll = () => { if (iv) { clearInterval(iv); iv = null; } while (timeouts.length) clearTimeout(timeouts.pop()); };
      // Guided first round (R4). guideNow: "Show me how" was tapped on setup. guiding: the clock waits while the
      // guide talks. padGuide: show the working pad's guide to the first player of the guided round.
      let guideNow = false, guiding = false, padGuide = false;
      const dropGuide = () => {
        guiding = false; padGuide = false;
        if (TD.guideCancel) TD.guideCancel();
        else document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove());
      };
      // R5: every screen change first finishes any motion still running, so nothing animates a stale screen.
      const leave = () => { if (TD.fx) TD.fx.skip(); stopAll(); dropGuide(); };
      const snd = (n) => { if (TD.sound) TD.sound(n); };
      // R5: a "+n" chip in the player's colour flies from `from` to their score, which then rolls up.
      const award = (bar, i, from, oldV, newV, color) => {
        const cell = bar.querySelectorAll('.pscore')[i], num = cell && cell.querySelector('b');
        if (!num) return Promise.resolve();
        num.textContent = String(oldV);
        const chip = '<span class="tg-tok" style="background:color-mix(in srgb, ' + color + ' 80%, #000)">+' + (newV - oldV) + '</span>';
        return TD.fx.sequence([
          () => (from ? TD.fx.arc({ html: chip, size: 46 }, from, num, { height: 70 }) : null),
          () => TD.fx.count(num, oldV, newV),
          () => TD.fx.pop(cell, { scale: 1.06, sound: 'pop' }),
        ]);
      };

      const seg = (opts, get, set) => {
        const el = h('div', { class: 'seg' });
        const draw = () => {
          TD.clear(el);
          opts.forEach(([v, label]) => el.appendChild(h('button', {
            class: 'seg-btn' + (get() === v ? ' on' : ''), onclick: () => { set(v); draw(); },
          }, label)));
        };
        draw();
        return el;
      };

      function setup() {
        leave();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.round <= saved.rounds) {
          root.appendChild(h('div', { class: 'card setup mb' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(', ') + '. Round ' + saved.round + ' of ' + saved.rounds + ' is next.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => round(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const easySeg = h('div', { class: 'seg' }), easyNote = h('p', { class: 'muted small mt' });
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], () => level, (v) => { level = v; TD.store.set('target:level', v); }),
            h('p', { class: 'muted small mt' }, 'Medium: one big tile, target 20 to 200. Advanced: more big tiles, a three-digit target.')),
          h('div', null, h('h3', null, 'Thinking time'),
            seg([[60, '60 s'], [90, '90 s'], [120, '120 s'], [0, 'No timer']], () => secs, (v) => { secs = v; TD.store.set('target:secs', v); }),
            h('p', { class: 'muted small mt' }, 'How long everyone works on paper each round.')),
          h('div', null, h('h3', null, 'Rounds'),
            seg([[3, '3'], [5, '5'], [7, '7']], () => rounds, (v) => { rounds = v; TD.store.set('target:rounds', v); }),
            h('p', { class: 'muted small mt' }, 'Each round has new tiles and a new target.')),
          h('div', null, h('h3', null, 'Head start (Medium): usual target for'), easySeg, easyNote));
        let sw = null;
        const liveNames = () => {
          const ins = sw ? Array.from(sw.querySelectorAll('.name-input')) : [];
          const sv = TD.names();
          return ins.length ? ins.map((x, i) => x.value.trim() || sv[i] || 'Player ' + (i + 1)) : sv.slice(0, 2);
        };
        function drawEasy() {
          const names = liveNames();
          if (easySlot >= names.length) easySlot = -1;
          TD.clear(easySeg);
          [[-1, 'Same for all']].concat(names.map((nm, i) => [i, nm])).forEach(([v, label]) => easySeg.appendChild(h('button', {
            class: 'seg-btn' + (easySlot === v ? ' on' : ''), onclick: () => { easySlot = v; TD.store.set('target:easySlot', v); drawEasy(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:12px;height:12px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          const others = names.filter((_, i) => i !== easySlot);
          easyNote.textContent = easySlot < 0 ? 'Everyone aims for the same target. Tap a name to give that player the usual target and the others a harder one.'
            : names[easySlot] + ' aims for the usual target. ' + others.join(' and ') + ' aim for a bigger number from the same tiles. Medium only.';
        }
        sw = TD.playerSetup(root, { id: 'target', min: 2, max: 3, extra }, (players) => {
          const easyFor = level !== 'advanced' && easySlot >= 0 && players[easySlot] ? players[easySlot].name : null;
          round({ players, level, secs, rounds, hcap: !!easyFor, easyFor, round: 1, scores: players.map(() => 0), spot: players.map(() => 0), starter: 0 });
        });
        // Typing a name or changing the number of players redraws the head-start buttons.
        sw.addEventListener('input', drawEasy);
        sw.addEventListener('click', () => setTimeout(drawEasy, 0));
        drawEasy();
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { guideNow = true; const b = sw.querySelector('.btn.primary.big'); if (b) b.click(); } }, '👀 Show me how')));
      }

      // ---------- one round ----------
      function round(g) {
        leave();
        TD.clear(root);
        if (!g.spot) g.spot = g.players.map(() => 0); // saves from before R4 have no spot-on count
        const pz = makePuzzle(g.level, g.hcap);
        const n = g.players.length;
        // The named player keeps the usual target (older saves: the first player).
        const easyName = g.easyFor || g.players[0].name;
        const isEasy = (i) => g.players[i].name === easyName;
        const tgtOf = (i) => (pz.hard && !isEasy(i) ? pz.hard.target : pz.target);
        const order = Array.from({ length: n }, (_, i) => (g.starter + g.round - 1 + i) % n);
        const bar = TD.scorebar(g.players);
        bar.update(g.scores, -1);
        const top = h('div', { class: 'tg-top' },
          h('span', { class: 'chip' }, 'Round ' + g.round + ' of ' + g.rounds),
          h('span', { class: 'lvl ' + g.level }, h('i', null, h('b'), h('b'), h('b')), g.level === 'advanced' ? 'Advanced' : 'Medium'));
        const digits = String(pz.target).split('').concat(pz.hard ? String(pz.hard.target).split('') : []);
        const flapEls = digits.map(() => h('div', { class: 'tg-flap' }, '–'));
        const nA = String(pz.target).length;
        const flaps = h('div', { class: 'tg-flaps' }, flapEls.slice(0, nA));
        const board = pz.hard
          ? h('div', { class: 'tg-board two' },
            h('div', { class: 'tg-tgt' }, h('div', { class: 'lbl' }, easyName), flaps),
            h('div', { class: 'tg-tgt' }, h('div', { class: 'lbl' }, g.players.filter((_, i) => !isEasy(i)).map((p) => p.name).join(' and ')), h('div', { class: 'tg-flaps' }, flapEls.slice(nA))))
          : h('div', { class: 'tg-board' }, h('div', { class: 'lbl' }, 'Target', h('br'), 'number'), flaps);
        const tileEls = pz.tiles.map((v) => h('div', { class: 'tg-tile down' },
          h('div', { class: 'tg-face tg-front' + (v >= 25 ? ' big' : '') }, String(v)),
          h('div', { class: 'tg-face tg-back' })));
        const movers = tileEls.map((t) => h('div', { class: 'tg-mv' }, t));
        const slotEls = movers.map((m) => h('div', { class: 'tg-slot pre' }, m));
        const tilesRow = h('div', { class: 'tg-tiles' }, slotEls);
        const mid = h('div', { class: 'tg-mid' });
        const wrap = h('div', null, bar, top, board, tilesRow, mid);
        root.appendChild(wrap);
        root.dataset.target = pz.target; // read by the self-test only
        if (pz.hard) root.dataset.hard = pz.hard.target; else delete root.dataset.hard;

        TD.clear(mid);
        mid.appendChild(h('div', { class: 'center stack' },
          h('p', null, 'Pencils ready. Tap Deal to deal the six tiles. ' + (g.secs ? 'You will have ' + g.secs + ' seconds.' : 'There is no timer.')),
          h('button', { class: 'btn sun big', onclick: deal }, 'Deal')));

        // Guided first round: Deal, the target, the paper, then the pad (see enter()).
        const DEAL_MS = 900; // the six tiles fly in and turn over, then the target flaps
        const dealMs = DEAL_MS + 500 + digits.length * 260 + 250;
        const runGuide = () => {
          guiding = true; padGuide = true;
          return TD.guide([
            { target: () => mid.querySelector('.btn.sun'), text: 'Tap Deal. Six tiles turn over and a target number appears.', wait: dealMs },
            { target: () => board, text: 'This is the target. Make it from the tiles with + − × ÷. Use each tile once at most.', next: true },
            { target: () => tilesRow, text: 'Everyone works on paper, one step per line, like 6 × 4 = 24. The clock waits while I talk.', next: true },
            { target: () => mid.querySelector('.btn.primary'), text: 'When everyone has a number, tap We\'re all done. Then I show you how to enter your steps. Your go.', next: true },
          ], { id: 'target' }).then((ok) => { guiding = false; if (!ok) padGuide = false; });
        };
        if (g.round === 1) {
          if (guideNow) { guideNow = false; runGuide(); } else TD.offerGuide('target', runGuide);
        }

        function deal() {
          // R5: the tiles are dealt from the Deal button into their slots, one after another, and turn over as they land.
          const btn = mid.querySelector('.btn.sun');
          const from = btn ? TD.fx.where(btn) : null;
          TD.clear(mid);
          movers.forEach((m, i) => {
            TD.fx.sequence([i * 70, () => { slotEls[i].classList.remove('pre'); return from ? TD.fx.move(m, null, { from, duration: 0.34, lift: 1.1 }) : null; }])
              .then(() => { tileEls[i].classList.remove('down'); snd('page'); });
          });
          const t0 = DEAL_MS;
          later(() => {
            flapEls.forEach((f) => f.classList.add('spin'));
            const spin = setInterval(() => flapEls.forEach((f) => { if (f.classList.contains('spin')) f.textContent = TD.rand(10); }), 70);
            digits.forEach((d, i) => later(() => {
              flapEls[i].classList.remove('spin');
              flapEls[i].textContent = d;
              if (i === digits.length - 1) { clearInterval(spin); snd('chime'); runTimer(); }
            }, 500 + i * 260));
            timeouts.push(setTimeout(() => clearInterval(spin), 500 + digits.length * 260 + 50));
          }, t0);
        }

        function runTimer() {
          if (!g.secs) {
            TD.clear(mid);
            mid.appendChild(h('div', { class: 'center stack' },
              h('p', null, 'Make the target on your paper. Tap "We\'re all done" when everyone is ready.'),
              h('div', { class: 'row center' },
                h('button', { class: 'btn primary', onclick: () => finish(false) }, "We're all done"),
                h('button', { class: 'btn ghost', onclick: () => TD.coach(TD.get('target')) }, '🧢 Stuck?'))));
            return;
          }
          const R = 70, C = 2 * Math.PI * R;
          const NS = 'http://www.w3.org/2000/svg';
          const svg = document.createElementNS(NS, 'svg');
          svg.setAttribute('viewBox', '0 0 170 170');
          svg.setAttribute('class', 'tg-ring');
          svg.innerHTML = `<circle cx="85" cy="85" r="${R}" fill="#fff" stroke="#eee6d6" stroke-width="14"/>
            <circle class="arc" cx="85" cy="85" r="${R}" fill="none" stroke="#2a9d8f" stroke-width="14" stroke-linecap="round"
              stroke-dasharray="${C}" stroke-dashoffset="0" transform="rotate(-90 85 85)"/>
            <text x="85" y="101" text-anchor="middle"></text>`;
          const arc = svg.querySelector('.arc'), txt = svg.querySelector('text');
          let left = g.secs * 1000, last = Date.now(), paused = false, lastSec = null;
          const pauseBtn = h('button', { class: 'btn ghost', onclick: () => { paused = !paused; pauseBtn.textContent = paused ? 'Resume' : 'Pause'; } }, 'Pause');
          const doneBtn = h('button', { class: 'btn primary', onclick: () => finish(false) }, "We're all done");
          const capBtn = h('button', { class: 'btn ghost', onclick: () => TD.coach(TD.get('target')) }, '🧢 Stuck?');
          TD.clear(mid);
          mid.appendChild(h('div', { class: 'center stack' }, h('p', null, 'Make the target on your paper. Write one step per line.'), svg, h('div', { class: 'row center' }, pauseBtn, doneBtn, capBtn)));
          const paint = () => {
            const s = Math.ceil(left / 1000);
            txt.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
            arc.setAttribute('stroke-dashoffset', String(C * (1 - left / (g.secs * 1000))));
            arc.setAttribute('stroke', s <= 10 ? '#e4572e' : '#2a9d8f');
            svg.classList.toggle('low', s <= 10);
            if (s !== lastSec) { if (s <= 5 && s > 0 && lastSec != null) TD.beep('tick'); lastSec = s; }
          };
          paint();
          iv = setInterval(() => {
            const now = Date.now();
            if (!paused && !guiding) left -= now - last;
            last = now;
            if (left <= 0) { left = 0; paint(); finish(true); return; }
            paint();
          }, 200);
        }

        // R6: "We're all done" (or the clock) opens the first player's pad at once: no extra card to tap through.
        function finish(timeUp) {
          stopAll();
          TD.beep('done');
          enter(0, [], (timeUp ? "Time's up. Pencils down." : 'Pencils down.') + ' Take turns to show your number.');
        }

        // ---------- entering working ----------
        // R6: each player first types the number they made on the big keypad. Only an exact hit asks for the steps,
        // so the round needs a few taps each instead of copying every line of working.
        let stepsGuide = false; // guided round: show how to enter steps the first time the tiles open
        function enter(k, entries, lead) {
          if (k >= n) return reveal(entries);
          const p = g.players[order[k]];
          tilesRow.classList.add('hidden');
          wrap.classList.add('tg-compact');
          TD.clear(mid);
          const banner = TD.turnBanner();
          banner.set(p, p.name + ': show your number');
          if (lead) mid.appendChild(h('p', { class: 'tg-lead center' }, lead));
          mid.appendChild(banner);
          mid.appendChild(pad(p, tgtOf(order[k]), (entry) => { TD.beep('good'); entries[order[k]] = entry; enter(k + 1, entries); }, banner));
          if (k === 0 && padGuide) {
            padGuide = false; stepsGuide = true;
            setTimeout(() => {
              if (!root.isConnected || !root.querySelector('.tg-pad')) return;
              TD.guide([
                { target: () => root.querySelector('.tg-pad .tg-digits'), text: p.name + ', type the number on your paper, then tap OK. If it is the target, I ask for your steps to check them. Your go.', next: true },
              ]);
            }, 250);
          }
        }
        function runStepsGuide(p) {
          stepsGuide = false;
          const free = (i) => () => root.querySelectorAll('.tg-pad .tg-nums .tg-num:not([disabled])')[i];
          setTimeout(() => {
            if (!root.isConnected || !root.querySelector('.tg-pad .tg-nums')) return;
            TD.guide([
              { target: free(0), text: p.name + ', copy your paper. Tap the first number of a step, like this tile.', wait: 300 },
              { target: () => root.querySelector('.tg-ops .tg-op'), text: 'Tap a sign.', wait: 300 },
              { target: free(1), text: 'Tap the second number.', wait: 400 },
              { target: () => [...root.querySelectorAll('.tg-pad button')].find((b) => /Take back/.test(b.textContent)), text: 'The step is on your sheet. Its answer is a new tile. Now tap ↶ Take back, then enter your own steps. Your go.', wait: 200 },
            ]);
          }, 250);
        }

        function pad(p, myTarget, onDone, banner) {
          const items = pz.tiles.map((v, i) => ({ id: i, v, used: false, made: false }));
          let steps = [], sel = null, op = null, msg = '', typing = true, typed = '', fresh = -1;
          const toTiles = (m) => {
            typing = false; msg = m || ''; draw();
            if (banner) banner.set(p, p.name + ': tap your steps, then Done');
            if (stepsGuide) runStepsGuide(p);
          };
          let flyFrom = null, shakeId = -1; // R5: where the new tile flies in from; which tile shakes
          const el = h('div', { class: 'tg-pad', style: '--pc:' + p.color });
          const finalItem = () => (sel != null && op == null ? items[sel] : (steps.length ? items[steps[steps.length - 1].ri] : null));

          const numBtn = (id) => el.querySelector('.tg-num[data-id="' + id + '"]');
          function tapNum(it) {
            TD.fx.skip();
            msg = ''; fresh = -1;
            if (sel == null) sel = it.id;
            else if (op == null) sel = sel === it.id ? null : it.id;
            else if (it.id === sel) { op = null; }
            else {
              const a = items[sel], r = applyOp(a.v, op, it.v);
              if (r == null) {
                shakeId = it.id; snd('nope');
                msg = op === '−' ? 'Take the smaller number from the bigger one. The answer must be more than 0.'
                  : 'That does not share out exactly. Try another number.';
              } else {
                a.used = true; it.used = true;
                const ni = { id: items.length, v: r, used: false, made: true };
                items.push(ni);
                fresh = ni.id;
                const src = numBtn(it.id);
                flyFrom = src ? TD.fx.where(src) : null;
                steps.push({ a: a.v, op, b: it.v, r, ai: a.id, bi: it.id, ri: ni.id });
                sel = null; op = null;
              }
            }
            draw();
          }
          function undo() {
            TD.fx.skip();
            const s = steps.pop();
            if (!s) return;
            items.pop();
            items[s.ai].used = false; items[s.bi].used = false;
            sel = null; op = null; msg = '';
            draw();
          }

          function draw() {
            TD.clear(el);
            el.classList.toggle('typing', typing);
            if (typing) return drawTyping();
            const elL = h('div', { class: 'tg-padL' }), elR = h('div', { class: 'tg-padR' });
            el.appendChild(elL); el.appendChild(elR);
            elL.appendChild(h('div', { class: 'tg-nums' }, items.map((it) => h('button', {
              class: 'tg-num' + (it.made ? ' made' : it.v >= 25 ? ' big' : '') + (sel === it.id ? ' sel' : '') + (it.id === fresh && !flyFrom ? ' new' : ''),
              'data-id': it.id, disabled: it.used, onclick: () => tapNum(it),
            }, String(it.v)))));
            elL.appendChild(h('div', { class: 'tg-ops' }, ['+', '−', '×', '÷'].map((o) => h('button', {
              class: 'tg-op' + (op === o ? ' on' : ''), disabled: sel == null,
              onclick: () => { op = op === o ? null : o; msg = ''; draw(); },
            }, o))));
            // The working paper: one line per step, and the step being built on the next line.
            const lines = steps.map((s) => h('li', null, s.a + ' ' + s.op + ' ' + s.b + ' = ', h('b', null, String(s.r))));
            if (sel == null) lines.push(h('li', { class: 'hint' }, steps.length ? 'Next: tap a number, or tap Done.' : 'Tap a tile, then a sign, then another tile.'));
            else lines.push(h('li', { class: 'cur' }, items[sel].v + ' ', op || h('span', { class: 'q' }, '?'), ' ', op ? h('span', { class: 'q' }, '?') : null));
            elR.appendChild(h('div', { class: 'tg-paper' }, h('div', { class: 'tg-paper-h' }, p.name + "'s working"), h('ol', { class: 'tg-steps' }, lines)));
            elR.appendChild(h('div', { class: 'tg-msg' }, msg));
            const fin = finalItem();
            elR.appendChild(h('button', {
              class: 'btn primary big wide', disabled: !fin,
              onclick: () => onDone({ value: fin.v, steps: steps.map(({ a, op: o, b, r }) => ({ a, op: o, b, r })), typed: false }),
            }, fin ? 'Done: my number is ' + fin.v : 'Done'));
            elR.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn ghost', disabled: !steps.length, onclick: undo }, '↶ Take back'),
              h('button', { class: 'btn ghost', onclick: () => { typing = true; typed = ''; msg = ''; draw(); if (banner) banner.set(p, p.name + ': show your number'); } }, 'Type my number'),
              h('button', { class: 'btn ghost', onclick: () => onDone({ value: null, steps: null, typed: false }) }, 'No number')));
            // R5: the answer of a step flies from the second number into its new place; a refused step shakes.
            if (fresh >= 0 && flyFrom) { const nb = numBtn(fresh); if (nb) TD.fx.move(nb, null, { from: flyFrom, duration: 0.32, sound: 'place' }); }
            flyFrom = null;
            if (shakeId >= 0) { const sb = numBtn(shakeId); if (sb) TD.fx.shake(sb); shakeId = -1; }
          }

          function drawTyping() {
            const field = h('div', { class: 'tg-field' }, typed || ' ');
            el.appendChild(h('p', { class: 'center small' }, 'Type the number you made, or the closest one. Then tap OK.'));
            el.appendChild(field);
            const key = (d) => h('button', { class: 'tg-num', onclick: () => { if (typed.length < 4) typed = (typed === '0' ? '' : typed) + d; msg = ''; draw(); } }, d);
            el.appendChild(h('div', { class: 'tg-digits' }, ['7', '8', '9', '4', '5', '6', '1', '2', '3'].map(key),
              h('button', { class: 'tg-num tg-key-fn', 'aria-label': 'Delete', onclick: () => { typed = typed.slice(0, -1); msg = ''; draw(); } }, '⌫'),
              key('0'),
              h('button', {
                class: 'tg-num tg-key-ok', disabled: !typed,
                onclick: () => {
                  const v = parseInt(typed, 10);
                  const no = (m) => { msg = m; snd('nope'); draw(); const f = el.querySelector('.tg-field'); if (f) TD.fx.shake(f); };
                  if (v === myTarget) { snd('chime'); return toTiles('On target. Show your steps to score 10: tap a tile, a sign, then a tile.'); }
                  if (!pz.sol.best.has(v)) return no(v + ' cannot be made from these tiles. Check your paper and type again.');
                  onDone({ value: v, steps: null, typed: true });
                },
              }, 'OK')));
            el.appendChild(h('div', { class: 'tg-msg' }, msg));
            el.appendChild(h('div', { class: 'row center' },
              h('button', { class: 'btn ghost', onclick: () => toTiles('') }, 'Show my steps instead'),
              h('button', { class: 'btn ghost', onclick: () => onDone({ value: null, steps: null, typed: false }) }, 'No number')));
          }
          draw();
          return el;
        }

        // ---------- reveal and score ----------
        function reveal(entries) {
          const vals = g.players.map((_, i) => (entries[i] ? entries[i].value : null));
          const { dist, pts } = scoreRound(g.players.map((_, i) => tgtOf(i)), vals);
          const before = g.scores.slice();
          pts.forEach((x, i) => { g.scores[i] += x; if (dist[i] === 0) g.spot[i]++; });
          bar.update(g.scores, -1);
          const nextRound = g.round + 1;
          const last = g.round >= g.rounds;
          if (!last) TD.store.set(SAVE, { players: g.players, level: g.level, secs: g.secs, rounds: g.rounds, hcap: g.hcap, easyFor: g.easyFor, round: nextRound, scores: g.scores, spot: g.spot, starter: g.starter });
          else TD.store.del(SAVE);
          tilesRow.classList.remove('hidden');
          wrap.classList.remove('tg-compact');
          wrap.classList.add('tg-revealing');
          TD.clear(mid);
          const list = h('div', { class: 'tg-res' });
          const ptsEls = [], valEls = [];
          const closest = Math.min(...dist);
          order.forEach((i, k) => {
            const e = entries[i], p = g.players[i];
            // R6: shown steps go on ruled lines, one step per line, like the paper.
            const how = !e || e.value == null ? h('div', { class: 'how' }, 'No number this round.')
              : e.typed ? h('div', { class: 'how' }, 'Typed in. ' + (dist[i] === closest && closest <= 10 ? 'Closest: show your paper to the others.' : 'Show your paper to the others.'))
                : e.steps.length ? h('ol', { class: 'tg-wk' }, e.steps.map((s) => h('li', null, s.a + ' ' + s.op + ' ' + s.b + ' = ', h('b', null, String(s.r)))))
                  : h('div', { class: 'how' }, 'Used one tile.');
            const dtxt = !e || e.value == null ? '' : (dist[i] === 0 ? '🎯 on target' : dist[i] + ' away') + (pz.hard ? ' (target ' + tgtOf(i) + ')' : '');
            valEls[i] = h('div', { class: 'val' }, e && e.value != null ? String(e.value) : '–');
            ptsEls[i] = h('div', { class: 'pts' + (pts[i] ? '' : ' zero'), style: 'grid-column:1/-1' }, '+' + pts[i]);
            list.appendChild(h('div', { class: 'tg-pr' + (dist[i] === 0 ? ' ontgt' : ''), style: '--pc:' + p.color + ';animation-delay:' + (k * 0.15) + 's' },
              h('div', null, h('span', { class: 'nm' }, p.name), ' ', h('span', { class: 'muted small' }, dtxt)),
              valEls[i], how, ptsEls[i]));
          });
          // R6: the distances on a number line, one line per target.
          const tgts = Array.from(new Set(order.map(tgtOf)));
          const strips = tgts.map((t) => h('div', { html: stripSvg(t, order.filter((i) => tgtOf(i) === t).map((i) => ({
            name: g.players[i].name, color: g.players[i].color, v: entries[i] ? entries[i].value : null }))) }));
          const bands = h('div', { class: 'tg-bands' }, h('i', { style: 'background:#f5d58a' }), 'within 5: 7 points', h('i', { style: 'background:#fbeccd' }), 'within 10: 5 points', ' · ★ on target: 10');
          const best = Math.min(...dist);
          const head = best === 0 ? 'On target.' : best === Infinity ? 'Nobody had a number this round.'
            : best <= 10 ? 'Closest: ' + best + ' away.' : 'Nobody got within 10. No points this round.';
          if (best !== 0) TD.beep(best <= 10 ? 'good' : 'bad');
          // R6: up to three different ways, one at a time, so the table can compare methods.
          const ways = tgts.map((t) => (t === pz.target ? [pz.way] : [pz.hard.way]).concat(waysFor(pz.sol, t, 4)).reduce((acc, w) => {
            const key = w.map(stepText).sort().join('|');
            if (!acc.some((x) => x.map(stepText).sort().join('|') === key) && acc.length < 3) acc.push(w);
            return acc;
          }, []));
          let wi = 0;
          const way = h('div', { class: 'tg-way hidden' });
          const maxW = Math.max(...ways.map((w) => w.length));
          const drawWay = () => {
            TD.clear(way);
            tgts.forEach((t, k) => {
              const w = ways[k][Math.min(wi, ways[k].length - 1)];
              way.appendChild(h('div', { class: k ? 'mt' : null }, h('b', null, (wi && ways[k].length > wi ? 'Way ' + (wi + 1) : 'One way') + ' to make ' + t + ':'),
                h('ol', { class: 'mt' }, w.map((s, i) => h('li', { style: 'animation-delay:' + (i * 0.25) + 's' }, stepText(s))))));
            });
            way.appendChild(h('p', { class: 'small muted' }, maxW > wi + 1 ? 'Did anyone find a different one? Tap Another way to see more.' : 'Did anyone find a different way?'));
            another.classList.toggle('hidden', wi + 1 >= maxW);
          };
          const another = h('button', { class: 'btn ghost hidden', onclick: () => { wi++; drawWay(); } }, 'Another way');
          const showWay = h('button', { class: 'btn sun', onclick: () => { way.classList.remove('hidden'); showWay.classList.add('hidden'); drawWay(); } }, 'Show a way');
          // The heading and the number lines sit under the tiles; on a landscape iPad they form the left column.
          wrap.insertBefore(h('div', { class: 'stack tg-strips' }, h('h2', { class: 'center' }, head), strips, bands), mid);
          mid.appendChild(h('div', { class: 'stack tg-rev' },
            list,
            h('div', { class: 'tg-revbtns' }, showWay, another, last
              ? h('button', { class: 'btn primary big', onclick: () => gameOver(g) }, 'Final scores')
              : h('button', { class: 'btn primary big', onclick: () => round(Object.assign({}, g, { round: nextRound })) }, 'Next round')),
            h('p', { class: 'center muted small' }, 'Check each other\'s paper. Tap Show a way to see one answer.'),
            way));
          // R5: once the rows have slid in, an exact hit sparkles, and each point chip flies up into the score.
          const won = order.filter((i) => pts[i]);
          const steps = [450,
            won.filter((i) => dist[i] === 0).map((i) => () => { snd('chime'); return TD.fx.burst(valEls[i], g.players[i].color); }),
            won.map((i) => () => award(bar, i, TD.fx.where(ptsEls[i]), before[i], g.scores[i], g.players[i].color))];
          order.forEach((i) => { if (pts[i]) { const c = bar.querySelectorAll('.pscore b')[i]; if (c) c.textContent = String(before[i]); } });
          TD.fx.sequence(steps);
        }
      }

      function gameOver(g) {
        leave();
        TD.store.del(SAVE);
        TD.clear(root);
        const bar = TD.scorebar(g.players);
        const best = Math.max(...g.scores);
        const winners = g.players.filter((_, i) => g.scores[i] === best);
        bar.update(g.scores, winners.length === 1 ? g.players.indexOf(winners[0]) : -1);
        const wn = winners.map((p) => p.name);
        const title = winners.length > 1 ? 'A tie: ' + wn.slice(0, -1).join(', ') + ' and ' + wn[wn.length - 1] : winners[0].name + ' wins!';
        const ranked = g.players.map((p, i) => [p, g.scores[i]]).sort((a, b) => b[1] - a[1]);
        // Why: every score, then who hit a target exactly.
        const spots = g.players.map((p, i) => [p, g.spot ? g.spot[i] : 0]).filter((x) => x[1] > 0);
        const why = ranked.map(([p, s]) => p.name + ' ' + s).join(', ') + ' after ' + g.rounds + ' rounds. '
          + (spots.length ? '🎯 On target: ' + spots.map(([p, k]) => p.name + ' ' + k + (k > 1 ? ' times' : ' time')).join(', ') + '.' : (best > 0 ? 'Nobody hit a target exactly. The closest each round scored.' : 'Nobody got within 10 of a target, so nobody scored.'));
        root.appendChild(bar);
        root.appendChild(h('div', { class: 'card game-over' },
          h('h2', null, title),
          h('p', { class: 'muted' }, why),
          h('ol', { class: 'stack mt', style: 'list-style:none' }, ranked.map(([p, s]) =>
            h('li', { style: 'font-weight:800;color:' + p.color }, p.name + ': ' + s + ' points' + (g.spot[g.players.indexOf(p)] ? ', ' + g.spot[g.players.indexOf(p)] + ' 🎯 on target' : '')))),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => round({ players: g.players, level: g.level, secs: g.secs, rounds: g.rounds, hcap: g.hcap, easyFor: g.easyFor, round: 1, scores: g.players.map(() => 0), spot: g.players.map(() => 0), starter: (g.starter + 1) % g.players.length }) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players'))));
        // R5: the winner's score lights up on the board first, then the end card.
        const cells = bar.querySelectorAll('.pscore');
        const wEls = winners.map((p) => cells[g.players.indexOf(p)]).filter(Boolean);
        TD.fx.glowLine(wEls, winners[0].color);
        if (wEls[0] && winners.length === 1) TD.fx.burst(wEls[0], winners[0].color);
        later(() => TD.gameOver({ title, sub: why, color: winners[0].color, winner: winners.length > 1 ? winners : winners[0], players: g.players }), TD.fx.still() ? 0 : 900);
      }

      setup();
      return leave;
    },
  });
})();
