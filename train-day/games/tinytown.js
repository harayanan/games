// games/tinytown.js — Tiny Town: a co-operative planning puzzle. Put every piece from the tray on the map so that
// every rule card is true. Levels: Try a quick one → Starter 3×3 → Bigger 4×4 → Big 5×5 (tight tray) → Make your own
// (pick a map, rule cards and a tray; the iPad searches for a town to prove it works; the others solve it).
// Puzzles: 36 hand-picked ones (each checked by a full search) plus a generator. Saved in 'tinytown:state'.
(function () {
  'use strict';
  const ID = 'tinytown';

  // ---------- engine (no DOM): rules, checks, search ----------
  const TTE = (() => {
    const KINDS = ['house', 'tree', 'park', 'school', 'shop', 'road', 'well'];
    const CODE = { h: 'house', t: 'tree', p: 'park', s: 'school', o: 'shop', r: 'road', w: 'well' };
    const UNCODE = Object.fromEntries(Object.entries(CODE).map(([k, v]) => [v, k]));
    const NAME = { house: ['house', 'houses'], tree: ['tree', 'trees'], park: ['park', 'parks'], school: ['school', 'schools'],
      shop: ['shop', 'shops'], road: ['road', 'roads'], well: ['well', 'wells'] };
    const nb = (i, n) => {
      const r = Math.floor(i / n), c = i % n, out = [];
      if (r > 0) out.push(i - n);
      if (c > 0) out.push(i - 1);
      if (c < n - 1) out.push(i + 1);
      if (r < n - 1) out.push(i + n);
      return out;
    };
    const dist = (i, j, n) => Math.abs(Math.floor(i / n) - Math.floor(j / n)) + Math.abs((i % n) - (j % n));
    const onEdge = (i, n) => { const r = Math.floor(i / n), c = i % n; return r === 0 || c === 0 || r === n - 1 || c === n - 1; };
    const within = (i, n, d) => { const out = []; for (let j = 0; j < n * n; j++) if (j !== i && dist(i, j, n) <= d) out.push(j); return out; };

    // rule: { t:'touch'|'apart'|'near'|'edge'|'join', a, b, d, on }
    function check(rule, g, n) {
      const bad = [];
      const N = n * n;
      if (rule.t === 'touch') {
        for (let i = 0; i < N; i++) if (g[i] === rule.a && !nb(i, n).some((j) => g[j] === rule.b)) bad.push(i);
      } else if (rule.t === 'apart') {
        for (let i = 0; i < N; i++) if (g[i] === rule.a && nb(i, n).some((j) => g[j] === rule.b)) {
          bad.push(i);
          nb(i, n).forEach((j) => { if (g[j] === rule.b && !bad.includes(j)) bad.push(j); });
        }
      } else if (rule.t === 'near') {
        for (let i = 0; i < N; i++) if (g[i] === rule.a && !within(i, n, rule.d).some((j) => g[j] === rule.b)) bad.push(i);
      } else if (rule.t === 'edge') {
        for (let i = 0; i < N; i++) if (g[i] === rule.a && onEdge(i, n) !== !!rule.on) bad.push(i);
      } else if (rule.t === 'join') {
        const roads = []; for (let i = 0; i < N; i++) if (g[i] === 'road') roads.push(i);
        if (roads.length > 1) {
          // keep the biggest group of joined roads; the others break the rule
          const seen = new Set(); let best = [];
          const groups = [];
          for (const s of roads) {
            if (seen.has(s)) continue;
            const grp = [], st = [s]; seen.add(s);
            while (st.length) { const x = st.pop(); grp.push(x); nb(x, n).forEach((j) => { if (g[j] === 'road' && !seen.has(j)) { seen.add(j); st.push(j); } }); }
            groups.push(grp); if (grp.length > best.length) best = grp;
          }
          groups.forEach((grp) => { if (grp !== best) bad.push(...grp); });
        }
      }
      return { ok: bad.length === 0, bad };
    }

    // Wording. `one` = the town has exactly one piece of kind a (then "The school ..." reads better).
    function text(rule, one) {
      const A = NAME[rule.a] || [], B = NAME[rule.b] || [];
      const art = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
      if (rule.t === 'touch') {
        if (rule.a === rule.b) return 'Every ' + A[0] + ' touches another ' + A[0];
        return (one ? 'The ' + A[0] : 'Every ' + A[0]) + ' touches ' + art(B[0]);
      }
      if (rule.t === 'apart') {
        if (rule.a === rule.b) return 'No two ' + A[1] + ' side by side';
        return (one ? 'The ' + A[0] + ' does not touch ' : 'No ' + A[0] + ' touches ') + art(B[0]);
      }
      if (rule.t === 'near') return (one ? 'The ' + A[0] + ' is' : 'Every ' + A[0] + ' is') + ' at most ' + rule.d + ' steps from ' + art(B[0]);
      if (rule.t === 'edge') return rule.on ? (one ? 'The ' + A[0] + ' is on the edge' : 'Every ' + A[0] + ' is on the edge')
        : (one ? 'The ' + A[0] + ' is not on the edge' : 'No ' + A[0] + ' on the edge');
      if (rule.t === 'join') return 'All the roads join up';
      return '?';
    }

    // What a broken rule asks (a question first; Show me points at the pieces).
    function question(rule, bad, one) {
      const A = NAME[rule.a] || [];
      const k = bad.length;
      const a1 = k === 1 ? 'One ' + A[0] : k + ' ' + A[1];
      if (rule.t === 'touch') return a1 + (k === 1 ? ' does not touch ' : ' do not touch ') + (rule.a === rule.b ? 'another ' + A[0] : 'a ' + NAME[rule.b][0]) + '. Can you find ' + (k === 1 ? 'it' : 'them') + '?';
      if (rule.t === 'apart') return rule.a === rule.b ? 'Two ' + A[1] + ' are side by side. Which ones?' : 'A ' + A[0] + ' touches a ' + NAME[rule.b][0] + '. Where?';
      if (rule.t === 'near') return a1 + ' ' + (k === 1 ? 'is' : 'are') + ' too far from a ' + NAME[rule.b][0] + '. Count the steps. Which one?';
      if (rule.t === 'edge') return a1 + ' ' + (k === 1 ? 'is' : 'are') + (rule.on ? ' not on the edge' : ' on the edge') + '. Which?';
      if (rule.t === 'join') return 'Some roads are not joined to the others. Which ones?';
      return '';
    }

    // Does this rule talk about kinds that are in the town?
    const kindsOf = (rule) => (rule.t === 'join' ? ['road'] : [rule.a, rule.b].filter(Boolean));

    // ---- compact data: "4|h2 t2 s1|r5 r6|T.h.t A.o.o N.h.p.2 E.s.0 J"
    function parse(str) {
      const [ns, trayS, fixS, ruleS, nameS] = str.split('|');
      const n = +ns, tray = {}, fixed = {};
      (trayS || '').trim().split(/\s+/).filter(Boolean).forEach((x) => { tray[CODE[x[0]]] = +x.slice(1); });
      (fixS || '').trim().split(/\s+/).filter(Boolean).forEach((x) => { fixed[+x.slice(1)] = CODE[x[0]]; });
      const rules = (ruleS || '').trim().split(/\s+/).filter(Boolean).map((x) => {
        const p = x.split('.');
        if (p[0] === 'T') return { t: 'touch', a: CODE[p[1]], b: CODE[p[2]] };
        if (p[0] === 'A') return { t: 'apart', a: CODE[p[1]], b: CODE[p[2]] };
        if (p[0] === 'N') return { t: 'near', a: CODE[p[1]], b: CODE[p[2]], d: +p[3] };
        if (p[0] === 'E') return { t: 'edge', a: CODE[p[1]], on: p[2] === '1' };
        return { t: 'join' };
      });
      return { n, tray, fixed, rules, name: nameS || '' };
    }
    function stringify(pz) {
      const tray = KINDS.filter((k) => pz.tray[k]).map((k) => UNCODE[k] + pz.tray[k]).join(' ');
      const fix = Object.keys(pz.fixed).map((i) => UNCODE[pz.fixed[i]] + i).join(' ');
      const rules = pz.rules.map((r) => r.t === 'touch' ? 'T.' + UNCODE[r.a] + '.' + UNCODE[r.b]
        : r.t === 'apart' ? 'A.' + UNCODE[r.a] + '.' + UNCODE[r.b]
          : r.t === 'near' ? 'N.' + UNCODE[r.a] + '.' + UNCODE[r.b] + '.' + r.d
            : r.t === 'edge' ? 'E.' + UNCODE[r.a] + '.' + (r.on ? 1 : 0) : 'J').join(' ');
      return pz.n + '|' + tray + '|' + fix + '|' + rules + (pz.name ? '|' + pz.name : '');
    }

    const countOf = (pz, k) => (pz.tray[k] || 0) + Object.values(pz.fixed).filter((x) => x === k).length;

    // Search: fill the cells in order, each gets a tray piece or stays empty. Prune as soon as a rule must fail.
    // opts: { cap (stop after this many towns), budget (nodes), random }
    function solve(pz, opts) {
      opts = opts || {};
      const cap = opts.cap || 1, budget = opts.budget || 2e6;
      const n = pz.n, N = n * n;
      const g = new Array(N).fill(null);
      const fixedSet = new Set(Object.keys(pz.fixed).map(Number));
      fixedSet.forEach((i) => { g[i] = pz.fixed[i]; });
      const left = Object.assign({}, pz.tray);
      const free = []; for (let i = 0; i < N; i++) if (!fixedSet.has(i)) free.push(i);
      const W = {}; // neighbourhoods
      const nbr = []; for (let i = 0; i < N; i++) nbr.push(nb(i, n));
      const rad = {}; for (const r of pz.rules) if (r.t === 'near' && !rad[r.d]) { rad[r.d] = []; for (let i = 0; i < N; i++) rad[r.d].push(within(i, n, r.d)); }
      let pos = 0; // free[0..pos-1] decided
      const decidedIdx = new Array(N).fill(false);
      fixedSet.forEach((i) => { decidedIdx[i] = true; });
      let nodes = 0, count = 0, first = null, out = false;
      const towns = [];
      function okAround(cells) {
        for (const r of pz.rules) {
          if (r.t === 'touch' || r.t === 'near') {
            const area = r.t === 'touch' ? nbr : rad[r.d];
            for (const x of cells) {
              if (g[x] !== r.a || !decidedIdx[x]) continue;
              let has = false, maybe = false;
              for (const j of area[x]) {
                if (g[j] === r.b && decidedIdx[j]) { has = true; break; }
                if (!decidedIdx[j] && left[r.b] > 0) maybe = true;
              }
              if (!has && !maybe) return false;
            }
          } else if (r.t === 'apart') {
            for (const x of cells) {
              if (!decidedIdx[x]) continue;
              if (g[x] === r.a) { for (const j of nbr[x]) if (decidedIdx[j] && g[j] === r.b) return false; }
              if (g[x] === r.b) { for (const j of nbr[x]) if (decidedIdx[j] && g[j] === r.a) return false; }
            }
          } else if (r.t === 'edge') {
            for (const x of cells) if (decidedIdx[x] && g[x] === r.a && onEdge(x, n) !== !!r.on) return false;
          }
        }
        return true;
      }
      // cells whose verdict may have changed when cell i was decided
      const touched = []; for (let i = 0; i < N; i++) { const s = new Set([i, ...nbr[i]]); Object.values(rad).forEach((R) => R[i].forEach((j) => s.add(j))); touched.push([...s]); }
      // all fixed pieces must be fine with everything decided around them at the end; check at the leaf too
      const allCells = []; for (let i = 0; i < N; i++) allCells.push(i);
      function leafOk() {
        for (const r of pz.rules) if (!check(r, g, n).ok) return false;
        return true;
      }
      function rec() {
        if (out) return;
        if (++nodes > budget) { out = true; return; }
        const remainPieces = Object.values(left).reduce((a, b) => a + b, 0);
        if (remainPieces > free.length - pos) return;
        if (pos === free.length) {
          if (leafOk()) { count++; if (!first) first = g.slice(); if (opts.keep && towns.length < opts.keep) towns.push(g.slice()); if (count >= cap) out = true; }
          return;
        }
        const i = free[pos];
        let choices = Object.keys(left).filter((k) => left[k] > 0);
        choices.push(null);
        if (opts.random) choices = shuffle(choices);
        for (const k of choices) {
          if (k === null && remainPieces > free.length - pos - 1) continue;
          g[i] = k; decidedIdx[i] = true; if (k) left[k]--; pos++;
          if (okAround(touched[i])) rec();
          pos--; if (k) left[k]++; g[i] = null; decidedIdx[i] = false;
          if (out) return;
        }
      }
      if (okAround(allCells)) rec();
      return { count, first, nodes, exhausted: !(nodes > budget), towns };
    }
    function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

    // ---- generator ----
    const POOL = [
      { t: 'touch', a: 'house', b: 'tree' }, { t: 'touch', a: 'school', b: 'road' }, { t: 'apart', a: 'shop', b: 'shop' },
      { t: 'near', a: 'house', b: 'park', d: 2 }, { t: 'touch', a: 'shop', b: 'road' }, { t: 'apart', a: 'house', b: 'house' },
      { t: 'near', a: 'house', b: 'well', d: 2 }, { t: 'apart', a: 'tree', b: 'road' }, { t: 'touch', a: 'park', b: 'school' },
      { t: 'edge', a: 'school', on: false }, { t: 'edge', a: 'tree', on: true }, { t: 'apart', a: 'shop', b: 'school' },
      { t: 'touch', a: 'well', b: 'park' }, { t: 'near', a: 'school', b: 'house', d: 2 }, { t: 'join' }, { t: 'apart', a: 'well', b: 'road' },
      { t: 'touch', a: 'house', b: 'road' }, { t: 'edge', a: 'house', on: true }, { t: 'apart', a: 'park', b: 'park' },
    ];
    const LEVELS = {
      1: { n: 3, rules: 2, pieces: [3, 4], fixed: [0, 1], max: 12 },
      2: { n: 4, rules: 3, pieces: [5, 6], fixed: [1, 2], max: 12 },
      3: { n: 5, rules: 4, pieces: [7, 9], fixed: [1, 3], max: 10 },
    };
    const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    function generate(level, tries) {
      const L = LEVELS[level];
      for (let t = 0; t < (tries || 400); t++) {
        const rules = shuffle(POOL).slice(0, L.rules);
        const need = new Set(); rules.forEach((r) => kindsOf(r).forEach((k) => need.add(k)));
        const size = ri(L.pieces[0], L.pieces[1]);
        if (need.size > size + 1) continue;
        const tray = {}; need.forEach((k) => { tray[k] = 1; });
        let total = need.size;
        const pool = [...need, 'house', 'house', 'tree'];
        while (total < size) { const k = pool[Math.floor(Math.random() * pool.length)]; tray[k] = (tray[k] || 0) + 1; total++; }
        if (rules.some((r) => r.t === 'join') && (tray.road || 0) < 2) { tray.road = (tray.road || 0) + 1; }
        // fixed pieces: take some tray roads/trees out and pin them
        const fixed = {};
        const nf = ri(L.fixed[0], L.fixed[1]);
        for (let f = 0; f < nf; f++) {
          const ks = Object.keys(tray).filter((k) => tray[k] > 0 && (k === 'road' || k === 'tree' || k === 'well' || k === 'park'));
          if (!ks.length) break;
          const k = ks[Math.floor(Math.random() * ks.length)];
          let cell; do { cell = Math.floor(Math.random() * L.n * L.n); } while (fixed[cell]);
          fixed[cell] = k; tray[k]--; if (!tray[k]) delete tray[k];
        }
        const pz = { n: L.n, tray, fixed, rules };
        const s = solve(pz, { cap: L.max + 1, budget: 4e5 });
        if (!s.exhausted || s.count < 1 || s.count > L.max) continue;
        // every rule must matter: without it there are more towns
        let matters = true;
        for (let k = 0; k < rules.length && matters; k++) {
          const s2 = solve(Object.assign({}, pz, { rules: rules.filter((_, j) => j !== k) }), { cap: s.count + 1, budget: 4e5 });
          if (s2.count <= s.count && s2.exhausted) matters = false;
        }
        if (!matters) continue;
        pz.count = s.count;
        return pz;
      }
      return null;
    }

    return { KINDS, NAME, CODE, check, text, question, parse, stringify, solve, generate, countOf, kindsOf, nb, dist, onEdge, POOL, LEVELS };
  })();

  const SETS = {
    1: [
      "3|h2 t1 s1|r1|T.h.t T.s.r",
      "3|h1 t1|w6|T.h.t N.h.w.2",
      "3|h1 p1|t0|T.h.t N.h.p.2",
      "3|p1 s1 w1|p2|T.p.s T.w.p",
      "3|s1 o1|p2|A.o.s T.p.s",
      "3|h2 t1 s1||T.h.t E.s.0",
      "3|t1 r1|r8|A.t.r J",
      "3|h2|p6|N.h.p.2 A.h.h",
      "3|p1 s1|p0|A.p.p E.s.0",
      "3|h3 r1||E.h.1 T.h.r",
      "3|s2 o1|r1|T.s.r T.o.r",
      "3|h1 s1|r2|T.h.r T.s.r",
    ],
    2: [
      "4|h2 t1 o3|r5 r6 r9 r10|A.o.o T.o.r T.h.t",
      "4|h3 t1 w1|w7|T.h.t E.t.1 N.h.w.2",
      "4|h2 r1|p1 w12|N.h.w.2 A.w.r N.h.p.2",
      "4|h3 s1|w3|N.s.h.2 N.h.w.2 A.h.h",
      "4|p1 s2 o1|r8 w12|T.s.r A.o.s T.w.p",
      "4|h1 s1 o1|r12 p13|T.p.s N.h.p.2 T.o.r",
      "4|h4 t1|t7|E.h.1 A.h.h T.h.t",
      "4|h2 t1 w1|p12|T.w.p N.h.p.2 T.h.t",
      "4|h3 s1 r1|r0|E.s.0 J T.h.r",
      "4|h2 s1 r1|r0|T.h.r T.s.r J",
      "4|h2 s1|p7 t14|N.h.p.2 T.h.t T.p.s",
      "4|h1 s3|r6|T.h.r T.s.r E.h.1",
      "4|s1 o2|r13 t15|T.o.r E.s.0 T.s.r",
    ],
    3: [
      "5|h4 t2 o3 p1|r2 r7 r12 r17 r22|A.o.o T.h.t N.h.p.2 T.o.r",
      "5|h2 s1 w2|p7 t8 t9|E.h.1 T.p.s N.h.p.2 T.w.p",
      "5|h2 p1 s1 w1|w4 p7 r15|E.s.0 T.w.p T.s.r T.h.r",
      "5|h1 s2 r1|t13 p18 w24|N.h.w.2 T.s.r T.p.s T.h.t",
      "5|h2 s2 o1|r11 r16 t20|T.s.r T.o.r T.h.t A.o.s",
      "5|h2 t1 r1|t5 r18 p22|E.t.1 J N.h.p.2 T.h.t",
      "5|h4 s2|p14|T.p.s E.h.1 N.h.p.2 N.s.h.2",
      "5|h2 t1 o2|r11 w20|T.h.t A.t.r T.o.r N.h.w.2",
      "5|h3 o2 r1|r1|T.o.r T.h.r A.h.h J",
      "5|h3 t2 s1|p23 r24|N.h.p.2 T.s.r E.t.1 T.h.t",
      "5|h1 s3|w16 t17 w22|N.h.w.2 E.s.0 E.h.1 N.s.h.2",
    ],
  };
  const SPARE3 = ["5|h2 s3 r1|p3 t18|T.s.r T.h.t T.p.s E.h.1", "5|h2 s1 o1|t18 r20 p21|T.p.s N.h.p.2 T.h.t T.o.r", "5|h2 s1 r1|w4 r8 p9|N.h.w.2 J T.p.s T.h.r", "5|h3 s1 r1 w2|r0 t10 p21|T.p.s J T.h.r T.w.p", "5|h3 s1 r1 w1|p0 r7 t18|T.h.r N.h.p.2 T.s.r N.h.w.2", "5|h3 r1 w1|w1 r11 t23|T.h.r N.h.w.2 E.h.1 J", "5|h4 t1 s1 r1|r14 t23|T.h.t T.s.r N.s.h.2 T.h.r", "5|h2 p1 o2|w10 r20|N.h.w.2 T.o.r E.h.1 T.w.p", "5|h3 s1 w1|r1 r4|T.s.r N.h.w.2 T.h.r E.s.0", "5|h2 t1 s1|t0 r11 p21|T.p.s T.h.r T.h.t T.s.r", "5|h2 s2 o2|t6 r16|T.o.r N.s.h.2 T.h.r E.h.1", "5|h4 t2 s1|p15|A.h.h T.p.s N.h.p.2 T.h.t", "5|h2 s2|p9 p13 t19|E.h.1 E.s.0 T.p.s T.h.t", "5|h4 t2 w1|p18|N.h.p.2 T.h.t N.h.w.2 T.w.p", "5|h1 s1 o2|r19 t20 p22|T.p.s T.h.r T.o.r E.h.1", "5|h4 r2 w3|p11|T.h.r T.w.p J N.h.w.2", "5|s1 o2 r1 w1|p5 w10 r20|J T.p.s T.o.r T.w.p", "5|h4 s1 o1|r3 t13 w20|N.h.w.2 E.s.0 T.o.r T.s.r", "5|h3 s1 w1|r2 p15|N.h.p.2 T.s.r N.h.w.2 E.h.1", "5|h3 t1 s1|t21 p23|T.p.s T.h.t N.h.p.2 E.s.0", "5|h3 p1 s1|w0 t16 p17|A.h.h N.h.w.2 T.p.s E.s.0", "5|h3 s1 w1|p4 r8|T.h.r N.s.h.2 E.s.0 T.w.p", "5|h3 t2 s1|r0 r13 p19|T.h.t E.t.1 T.h.r T.p.s", "5|h3 s1 o3|p17 r21|E.h.1 N.h.p.2 T.o.r E.s.0", "5|h3 r1 w1|r17 t24|E.h.1 T.h.r N.h.w.2 A.h.h", "5|h2 s2|p7 t15 p21|N.s.h.2 N.h.p.2 T.h.t E.s.0", "5|h2 o1 r1|r3 t6 w17|J T.h.t N.h.w.2 T.o.r", "5|h3 s1 r2|t21|T.s.r E.s.0 T.h.t T.h.r", "5|h2 t1 o2|t4 r18|E.t.1 T.h.t T.h.r T.o.r", "5|h4 s1 r1|p1 t12 r16|J N.h.p.2 T.s.r T.p.s", "5|h3 t1 r1|r13 r19 t22|E.t.1 T.h.t J T.h.r", "5|h1 s1 o2|t2 r10 t17|E.s.0 T.h.t T.o.r T.s.r", "5|h2 t1 p1|t2 p17 w19|N.h.p.2 N.h.w.2 E.t.1 T.h.t", "5|h3 w1|p3 t18 t24|T.w.p A.h.h N.h.w.2 E.h.1", "5|s1 o2 w2|r2 p22|T.s.r E.s.0 T.w.p T.o.r"]; // more checked 5×5 puzzles, used when the generator is slow
  const LEVELS = [
    { lv: 1, id: 'a', icon: '🏡', title: 'Starter', size: '3×3', what: 'Small map, 2 rule cards.' },
    { lv: 2, id: 'b', icon: '🏘️', title: 'Bigger', size: '4×4', what: 'Bigger map, 3 rule cards.' },
    { lv: 3, id: 'c', icon: '🏙️', title: 'Big', size: '5×5', what: '4 rule cards and only just enough pieces.' },
  ];
  const ORDER = ['house', 'tree', 'park', 'school', 'shop', 'road', 'well'];
  const LABEL = { house: 'House', tree: 'Tree', park: 'Park', school: 'School', shop: 'Shop', road: 'Road', well: 'Well' };
  const QUICK = '3|h1 t1 s1|r4|T.h.t T.s.r';
  const QUICK_CARD = { t: 'apart', a: 'house', b: 'house' }; // the card the quick one makes for the next puzzle

  // ---------- piece pictures (100×100 cell units) ----------
  function piece(k, roadNb) {
    switch (k) {
      case 'house': return `<g><rect x="27" y="46" width="46" height="38" rx="3" fill="#f6d7a7" stroke="#6b4a2a" stroke-width="3"/>
        <path d="M18 50 50 20 82 50z" fill="#e4572e" stroke="#8a2d0e" stroke-width="3" stroke-linejoin="round"/>
        <rect x="44" y="62" width="13" height="22" rx="2" fill="#7a4b2a"/><rect x="31" y="54" width="10" height="10" rx="1.5" fill="#bfe3f2" stroke="#6b4a2a" stroke-width="2"/>
        <rect x="60" y="54" width="10" height="10" rx="1.5" fill="#bfe3f2" stroke="#6b4a2a" stroke-width="2"/></g>`;
      case 'tree': return `<g><rect x="45" y="56" width="10" height="28" rx="3" fill="#8a5a33"/>
        <circle cx="50" cy="42" r="24" fill="#2f9e5b" stroke="#1d6b3b" stroke-width="3"/><circle cx="40" cy="36" r="9" fill="#55c07c"/><circle cx="60" cy="48" r="5" fill="#55c07c"/></g>`;
      case 'park': return `<g><rect x="14" y="14" width="72" height="72" rx="14" fill="#a6dc8c" stroke="#4f9a3a" stroke-width="3"/>
        <path d="M30 62h40M32 54h36" stroke="#8a5a33" stroke-width="5" stroke-linecap="round"/><path d="M36 62v10M64 62v10" stroke="#8a5a33" stroke-width="4"/>
        <circle cx="28" cy="30" r="5" fill="#f2b632"/><circle cx="44" cy="26" r="5" fill="#e4572e"/><circle cx="70" cy="32" r="5" fill="#7b5ea7"/><circle cx="58" cy="24" r="4" fill="#fff"/></g>`;
      case 'school': return `<g><rect x="16" y="44" width="68" height="40" rx="3" fill="#f2e3c6" stroke="#6b4a2a" stroke-width="3"/>
        <path d="M38 44 50 26 62 44z" fill="#2a9d8f" stroke="#17675d" stroke-width="3" stroke-linejoin="round"/>
        <path d="M50 26V12" stroke="#23303a" stroke-width="3"/><path d="M50 12h14l-4 5 4 5H50z" fill="#f2b632"/>
        <rect x="44" y="64" width="12" height="20" fill="#2a9d8f"/><rect x="22" y="54" width="12" height="10" fill="#bfe3f2" stroke="#6b4a2a" stroke-width="2"/><rect x="66" y="54" width="12" height="10" fill="#bfe3f2" stroke="#6b4a2a" stroke-width="2"/></g>`;
      case 'shop': return `<g><rect x="20" y="40" width="60" height="44" rx="3" fill="#fff6e8" stroke="#6b4a2a" stroke-width="3"/>
        <path d="M16 40h68l-6 14H22z" fill="#7b5ea7" stroke="#4d3870" stroke-width="3" stroke-linejoin="round"/>
        <path d="M30 40l-2 14M44 40v14M57 40v14M70 40l2 14" stroke="#fff" stroke-width="5"/>
        <rect x="28" y="60" width="20" height="16" fill="#bfe3f2" stroke="#6b4a2a" stroke-width="2"/><rect x="56" y="60" width="14" height="24" fill="#7a4b2a"/>
        <circle cx="38" cy="30" r="0"/></g>`;
      case 'well': return `<g><path d="M30 34V60M70 34V60" stroke="#6b4a2a" stroke-width="5"/><path d="M22 36 50 18 78 36z" fill="#b0563a" stroke="#6b2f1d" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="50" cy="70" rx="28" ry="14" fill="#9aa5ab" stroke="#4d5960" stroke-width="3"/><ellipse cx="50" cy="66" rx="20" ry="8" fill="#3a86ff"/>
        <path d="M24 70v8a26 12 0 0 0 52 0v-8" fill="#9aa5ab" stroke="#4d5960" stroke-width="3"/></g>`;
      case 'road': {
        const n = roadNb || {};
        let s = `<rect x="30" y="30" width="40" height="40" fill="#6c757d"/>`;
        if (n.u) s += `<rect x="30" y="0" width="40" height="32" fill="#6c757d"/><path d="M50 4v22" stroke="#f6f1e7" stroke-width="3" stroke-dasharray="7 6"/>`;
        if (n.d) s += `<rect x="30" y="68" width="40" height="32" fill="#6c757d"/><path d="M50 74v22" stroke="#f6f1e7" stroke-width="3" stroke-dasharray="7 6"/>`;
        if (n.l) s += `<rect x="0" y="30" width="32" height="40" fill="#6c757d"/><path d="M4 50h22" stroke="#f6f1e7" stroke-width="3" stroke-dasharray="7 6"/>`;
        if (n.r) s += `<rect x="68" y="30" width="32" height="40" fill="#6c757d"/><path d="M74 50h22" stroke="#f6f1e7" stroke-width="3" stroke-dasharray="7 6"/>`;
        if (!n.u && !n.d && !n.l && !n.r) s = `<rect x="14" y="30" width="72" height="40" rx="8" fill="#6c757d"/><path d="M22 50h56" stroke="#f6f1e7" stroke-width="3" stroke-dasharray="7 6"/>`;
        return '<g>' + s + '</g>';
      }
    }
    return '';
  }
  const pieceSvg = (k, size) => `<svg viewBox="0 0 100 100" width="${size || 40}" height="${size || 40}" aria-hidden="true">${piece(k)}</svg>`;
  // A small picture of a town: grid = kinds or null per square; pins = squares with a 📌 piece. No ids inside.
  function townSvg(g, n, width, o) {
    o = o || {};
    const pins = new Set(o.pins || []);
    let s = `<svg viewBox="0 0 ${n * 50 + 4} ${n * 50 + 4}" width="${width}" height="${width}" role="img" aria-label="${TD.esc(o.label || 'A tiny town')}"><rect width="${n * 50 + 4}" height="${n * 50 + 4}" rx="10" fill="#bfdca8"/>`;
    g.forEach((k, i) => {
      const r = Math.floor(i / n), c = i % n;
      s += `<rect x="${c * 50 + 3}" y="${r * 50 + 3}" width="48" height="48" rx="7" fill="${(r + c) % 2 ? '#d5ecc0' : '#cde7b6'}"/>`;
      if (k) s += `<g transform="translate(${c * 50 + 2} ${r * 50 + 2}) scale(.5)">${piece(k, k === 'road' ? { u: r > 0 && g[i - n] === 'road', d: r < n - 1 && g[i + n] === 'road', l: c > 0 && g[i - 1] === 'road', r: c < n - 1 && g[i + 1] === 'road' } : null)}</g>`;
      if (k && pins.has(i) && o.showPins) s += `<text x="${c * 50 + 44}" y="${r * 50 + 16}" font-size="11" text-anchor="middle">📌</text>`;
    });
    return s + '</svg>';
  }
  // The empty map of a puzzle: only its pinned pieces.
  function pinsGrid(pz) { const g = new Array(pz.n * pz.n).fill(null); Object.keys(pz.fixed).forEach((i) => { g[i] = pz.fixed[i]; }); return g; }
  const stampOf = (id) => { const t = parseInt(String(id).slice(1), 36); return t > 1.5e12 && t < 4e12 ? t : undefined; };
  // Everything the family made here, newest first, read straight from storage (for a shelf outside the game).
  function madeItems() {
    const S = TD.store.get(ID + ':state', null) || {};
    const names = (S.players || []).map((p) => p.name);
    const out = [];
    (S.mine || []).forEach((m) => {
      let pz; try { pz = TTE.parse(m.s); } catch (e) { return; }
      const solved = m.solved && m.solved.length === pz.n * pz.n;
      out.push({ key: 'puzzle:' + m.id, title: m.title, by: m.byName || names[m.by] || TD.names()[m.by] || '', date: m.date || stampOf(m.id),
        svg: townSvg(solved ? m.solved : pinsGrid(pz), pz.n, 160, { pins: Object.keys(pz.fixed).map(Number), label: m.title }) });
    });
    (S.album || []).forEach((a) => out.push({ key: 'album:' + a.id, title: a.title, by: a.by, date: a.date, svg: townSvg(a.grid, a.n, 160, { label: a.title }) }));
    return out.sort((a, b) => (b.date || 0) - (a.date || 0));
  }

  // A rule card's little picture: the two pieces with a sign between them.
  function ruleIcon(rule) {
    const sign = { touch: '+', apart: '✕', near: '≤2', edge: rule.on ? '▭' : '◻', join: '⇆' }[rule.t];
    if (rule.t === 'join') return pieceSvg('road', 26) + '<b>' + sign + '</b>' + pieceSvg('road', 26);
    if (rule.t === 'edge') return pieceSvg(rule.a, 26) + '<b>' + (rule.on ? 'edge' : 'middle') + '</b>';
    return pieceSvg(rule.a, 26) + '<b>' + sign + '</b>' + pieceSvg(rule.b, 26);
  }

  // ---------- rule book picture: a finished 3×3 town and its two ticked rule cards ----------
  const RULES_SVG = (() => {
    const town = [['house', 'road', 'school'], ['tree', 'house', null], [null, null, null]];
    let cells = '';
    town.forEach((row, r) => row.forEach((k, c) => {
      cells += `<rect x="${c * 50 + 2}" y="${r * 50 + 2}" width="46" height="46" rx="6" fill="#cfe8b6" stroke="#9cc98a" stroke-width="1.5"/>`;
      if (k) cells += `<g transform="translate(${c * 50 + 2} ${r * 50 + 2}) scale(.46)">${piece(k, k === 'road' ? {} : null)}</g>`;
    }));
    const card = (y, text) => `<g transform="translate(176 ${y})"><rect width="150" height="44" rx="10" fill="#fffdf6" stroke="#23303a" stroke-width="2"/>
      <text x="10" y="18" font-size="11" font-weight="800" fill="#23303a">${text[0]}</text><text x="10" y="33" font-size="11" font-weight="800" fill="#23303a">${text[1]}</text>
      <circle cx="132" cy="22" r="11" fill="#2a9d8f"/><path d="M126 22l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    return `<svg class="rd-tinytown" viewBox="0 0 330 156" width="330" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="A finished 3 by 3 town: two houses touch the tree, the school touches the road. Both rule cards have a tick.">
      <rect x="0" y="0" width="154" height="154" rx="10" fill="#e3f1d4"/>${cells}
      ${card(14, ['Every house', 'touches a tree'])}${card(70, ['The school', 'touches a road'])}
    </svg>`;
  })();

  TD.register({
    id: ID,
    title: 'Tiny Town',
    icon: '🏘️',
    kind: 'board',
    coop: true,
    players: '1–3',
    time: '10–30 min',
    blurb: 'Plan a tiny town together. Place houses, trees, shops and roads so every rule card is true.',
    skills: ['logic', 'teamwork', 'creativity'],
    made: madeItems,
    coach: [
      'Which rule card is the hardest? Place those pieces first.',
      'Where can the school NOT go? Cross those squares out in your head.',
      'Count the trees and the houses. Can one tree help two houses?',
      'Before you place it: say which rule this piece helps.',
      'Is there a piece that could break two rules at once?',
      'Look at the corners and edges. Which pieces fit there?',
    ],
    debrief: [
      'Which rule card made you think the hardest?',
      'Did someone move a piece another player placed? Why?',
      'What did you place first, and why that piece?',
      'If you made a puzzle for the others, which rule would you use to make it tricky?',
      'Was there a moment when one piece fixed a lot of things?',
    ],
    rules: `
    <h3>Goal</h3>
    <p class="goal">Put every piece on the map so every rule card is true.</p>
    <h3>Setting up</h3>
    <p>Everyone looks at the same map. Read the rule cards out loud first.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Tap a piece in the tray.</li>
      <li>Tap a square on the map to place it. Or drag the piece there.</li>
      <li>Say why you put it there.</li>
      <li>Tap a placed piece to pick it up again. That is your turn too.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">The tray is empty and every rule card has a tick.</p>
    <h3>Picture</h3>
    ${RULES_SVG}
    <p class="small">Both houses touch the tree. The school touches the road. Every card has a tick.</p>
    <hr>
    <h3>Words on the rule cards</h3>
    <ul>
      <li><b>Touches</b> means side by side. Corners do not count.</li>
      <li><b>Steps</b> means moves from square to square, side by side. No slanted steps.</li>
      <li><b>The edge</b> means the squares around the outside of the map.</li>
      <li>A piece with a 📌 pin was already there. You cannot move it.</li>
      <li>In Take turns, a dot in your colour shows the pieces you placed.</li>
    </ul>
    <h3>When a rule is broken</h3>
    <p>Its card turns orange. Tap the card. The iPad asks you to find the piece. Still stuck? Tap <b>Show me</b>.</p>
    <h3>The levels</h3>
    <ul>
      <li><b>Starter</b>: a 3×3 map and 2 rule cards.</li>
      <li><b>Bigger</b>: a 4×4 map and 3 rule cards.</li>
      <li><b>Big</b>: a 5×5 map, 4 rule cards, and a tray with only just enough pieces.</li>
      <li><b>Make your own</b>: five short steps: map, cards, pieces, pins, check. The iPad checks there is a way. Then the others solve it.</li>
    </ul>
    <p>A card about pieces the town does not have is true already, so it is no puzzle. The iPad tells you.</p>
    <p>Finished a town you like? Tap <b>📸 Keep this town</b> and give it a name. It goes in the town album.</p>
    <h3>Tips</h3>
    <ul>
      <li>Start with the piece that has the fewest places it can go.</li>
      <li>One tree can touch two or three houses at once.</li>
      <li>Leave a little room. Empty squares are allowed.</li>
    </ul>
    <h3>Head start</h3>
    <p>Grown-ups place their pieces without talking. The child must say why for every piece.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Draw a 4×4 grid on paper and make up a new rule card, like "every shop is next to a house". Try it with paper pieces.</li>
      <li>In Make your own, find a puzzle with only one answer. Fewer ways means a harder puzzle.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Town planners really do this. They decide where schools, parks and roads go, so people can walk to what they need.</p>`,

    mount(root) {
      const { h } = TD;
      injectCss();
      const KEY = ID + ':state';
      let S = TD.store.get(KEY, null);
      if (!S || S.v !== 1) S = { v: 1, players: null, turns: true, solved: {}, mine: [], cur: null };
      const save = () => TD.store.set(KEY, S);
      const players = () => S.players || TD.names().slice(0, TD.store.get('count:' + ID, 3)).map((name, i) => ({ name, color: TD.COLORS[i], index: i }));
      let G = null; // guided first round
      let P = null; // the puzzle on screen: { id, title, pz, grid, fixed:Set, hist:[], turn, sel, ask, showBad }
      const top = () => window.scrollTo(0, 0);
      // Local GSAP timelines (TD.fx.wait resolves at once while GSAP is loaded, so pauses are made here).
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
      const pause = (ms) => play((tl) => tl.to({}, { duration: ms / 1000 }));

      root.addEventListener('click', (e) => {
        if (!G || !G.step) return;
        if (e.target.closest('.tt-guide')) return;
        const t = G.step.target && G.step.target();
        if (!t || !t.contains(e.target)) { e.stopPropagation(); e.preventDefault(); return; }
        setTimeout(() => guideNext(), 0);
      }, true);

      // ---------- home ----------
      function home() {
        G = null; P = null;
        TD.clear(root); top();
        const ps = players();
        root.appendChild(h('div', { class: 'card center tt-home' },
          h('div', { class: 'tt-hero', html: heroSvg() }),
          h('p', { class: 'tt-goal' }, 'Build a tiny town where every rule card is true.'),
          h('button', { class: 'btn primary big tt-quick', 'data-quick': '', onclick: quickOne }, '▶ Try a quick one'),
          h('p', { class: 'muted small mt' }, 'One minute. The iPad shows you each tap.')));
        if (S.cur) {
          root.appendChild(h('div', { class: 'card tt-resume row between' },
            h('div', null, h('b', null, 'Carry on: '), S.cur.title),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => openPuzzle(S.cur.id, S.cur.title, S.cur.s, S.cur) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { S.cur = null; save(); home(); } }, 'Drop it'))));
        }
        const lv = h('div', { class: 'tt-levels' });
        LEVELS.forEach((L, i) => {
          const done = SETS[L.lv].filter((_, j) => S.solved[L.id + (j + 1)]).length;
          lv.appendChild(h('button', { class: 'tt-level', onclick: () => levelView(L) },
            h('span', { class: 'tt-lv-n' }, String(i + 1)), h('span', { class: 'tt-lv-ic' }, L.icon),
            h('span', { class: 'tt-lv-tx' }, h('b', null, L.title + ' · ' + L.size), h('span', null, L.what)),
            h('span', { class: 'tt-lv-done' }, done + ' of ' + SETS[L.lv].length)));
        });
        lv.appendChild(h('button', { class: 'tt-level', onclick: makeView },
          h('span', { class: 'tt-lv-n' }, '4'), h('span', { class: 'tt-lv-ic' }, '📐'),
          h('span', { class: 'tt-lv-tx' }, h('b', null, 'Make your own'), h('span', null, 'Pick the map, the rule cards and the pieces. The others solve it.')),
          h('span', { class: 'tt-lv-done' }, (S.mine || []).length + ' made')));
        root.appendChild(lv);
        const nm = (S.mine || []).length, na = (S.album || []).length;
        if (nm || na) {
          const items = madeItems().slice(0, 4);
          root.appendChild(h('button', { class: 'card tt-shelf', onclick: () => galleryView() },
            h('span', { class: 'tt-shelf-t' }, h('b', null, '🗂️ Our puzzles and towns'),
              h('span', { class: 'small muted' }, [nm ? nm + ' puzzle' + (nm === 1 ? '' : 's') + ' made' : '', na ? na + ' town' + (na === 1 ? '' : 's') + ' in the album' : ''].filter(Boolean).join(' · '))),
            h('span', { class: 'tt-shelf-pics', html: items.map((x) => x.svg.replace('width="160" height="160"', 'width="64" height="64"')).join('') })));
        }
        root.appendChild(h('div', { class: 'card tt-players' },
          h('div', { class: 'row between' },
            h('div', null, h('b', null, 'Players: '), ps.map((p) => h('span', { class: 'tt-pchip', style: '--pc:' + p.color }, p.name))),
            h('button', { class: 'btn ghost', onclick: changePlayers }, 'Change')),
          ps.length > 1 ? h('label', { class: 'tt-check' }, h('input', { type: 'checkbox', checked: S.turns, onchange: (e) => { S.turns = e.target.checked; save(); } }),
            ' Take turns: one piece each, and say why') : null));
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost big', onclick: finish }, '🏁 We\'re done')));
        TD.offerGuide(ID, () => quickOne());
      }
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
      function heroSvg() {
        const t = [['tree', 'house', 'road'], ['house', 'park', 'road'], ['shop', 'road', 'road']];
        let s = '<svg viewBox="0 0 156 156" width="150" height="150" aria-hidden="true"><rect width="156" height="156" rx="12" fill="#e3f1d4"/>';
        t.forEach((row, r) => row.forEach((k, c) => {
          s += `<rect x="${c * 50 + 4}" y="${r * 50 + 4}" width="48" height="48" rx="6" fill="#cfe8b6"/>`;
          const nb = { u: r > 0 && t[r - 1][c] === 'road', d: r < 2 && t[r + 1][c] === 'road', l: c > 0 && t[r][c - 1] === 'road', r: c < 2 && t[r][c + 1] === 'road' };
          s += `<g transform="translate(${c * 50 + 4} ${r * 50 + 4}) scale(.48)">${piece(k, nb)}</g>`;
        }));
        return s + '</svg>';
      }
      function changePlayers() {
        dropOffer(); TD.clear(root);
        TD.playerSetup(root, { id: ID, min: 1, max: 3, title: 'Who is building?', startLabel: 'Save' }, (ps) => { S.players = ps; save(); home(); });
      }
      function finish() {
        dropOffer();
        const n = Object.keys(S.solved).length, m = (S.mine || []).length;
        TD.gameOver({ title: n ? 'A busy day of building' : 'See you next time',
          sub: '🏘️ ' + n + ' town' + (n === 1 ? '' : 's') + ' finished. 📐 ' + m + ' puzzle' + (m === 1 ? '' : 's') + ' made by you.', color: '#2a9d8f' });
      }

      // ---------- level list ----------
      function levelView(L) {
        G = null; dropOffer();
        TD.clear(root); top();
        root.appendChild(h('div', { class: 'row between mb', 'data-menu': '' },
          h('button', { class: 'btn ghost', onclick: home }, '‹ Levels'),
          h('h2', { class: 'tt-h' }, L.icon + ' ' + L.title + ' · ' + L.size)));
        root.appendChild(h('p', { class: 'tt-goal' }, L.what));
        const grid = h('div', { class: 'tt-pgrid' });
        SETS[L.lv].forEach((s, j) => {
          const id = L.id + (j + 1), pz = TTE.parse(s);
          // Solved ones show the town that solved them (older saves only kept "true": they show the tray).
          const sv = S.solved[id], town = sv && sv.grid && sv.grid.length === pz.n * pz.n ? sv.grid : null;
          grid.appendChild(h('button', { class: 'tt-pz' + (sv ? ' done' : ''), 'aria-label': 'Puzzle ' + (j + 1) + (sv ? ', solved' : ''), onclick: () => openPuzzle(id, L.title + ' ' + (j + 1), s) },
            h('b', null, (sv ? '✓ ' : '') + (j + 1)),
            town ? h('span', { class: 'tt-pz-town', html: townSvg(town, pz.n, 60, { label: 'Your solved town' }) })
              : h('span', { class: 'tt-pz-tray', html: ORDER.filter((k) => pz.tray[k]).map((k) => pieceSvg(k, 22) + '<i>' + pz.tray[k] + '</i>').join('') })));
        });
        root.appendChild(grid);
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary big', onclick: (e) => newPuzzle(L, e.currentTarget) }, '🎲 A new puzzle')));
        root.appendChild(h('p', { class: 'muted small center' }, 'Easier ones first. The iPad can also make a new one; it checks there is a way.'));
      }
      function newPuzzle(L, btn) {
        btn.disabled = true; btn.textContent = 'Making a puzzle…';
        setTimeout(() => {
          let pz = null;
          const t0 = Date.now();
          while (!pz && Date.now() - t0 < (L.lv === 3 ? 1500 : 3000)) pz = TTE.generate(L.lv, L.lv === 3 ? 6 : 40);
          const s = pz ? TTE.stringify(pz) : TD.pick(SPARE3);
          openPuzzle('gen', 'New ' + L.size + ' puzzle', s);
        }, 30);
      }

      // ---------- guided first round ----------
      function quickOne() {
        dropOffer(); TD.store.set('guide:' + ID, true);
        const cell = (i) => () => root.querySelector('.tt-cell[data-i="' + i + '"]');
        const tray = (k) => () => root.querySelector('.tt-tray [data-k="' + k + '"]');
        G = { i: -1, steps: [
          { text: 'Rule 1 says every house touches a tree. Tap the house.', target: tray('house') },
          { text: 'Tap the glowing square to put it there.', target: cell(0) },
          { text: 'Rule 1 is not true yet: the house has no tree. Tap the tree.', target: tray('tree') },
          { text: 'Put it next to the house.', target: cell(1) },
          { text: 'Rule 1 has a tick. Now the school must touch the road. Tap the school.', target: tray('school') },
          { text: 'Put it next to the road.', target: cell(5) },
          // The making half: one rule card for someone else's puzzle.
          { text: 'Your town is done. Now make a card for ' + otherName() + '. Tap “No two houses side by side”.', target: () => root.querySelector('.tt-guide .tt-qcard'), card: true },
        ] };
        openPuzzle('quick', 'Your first town', QUICK, null, true);
        guideNext();
      }
      function guideNext() { if (!G) return; G.i++; G.step = G.steps[G.i] || null; paintGuide(); }
      function paintGuide() {
        root.querySelectorAll('.tt-glow').forEach((n) => n.classList.remove('tt-glow'));
        const bar = root.querySelector('.tt-guide');
        if (!G) { if (bar) bar.remove(); return; }
        if (!bar) return;
        TD.clear(bar);
        if (G.step) {
          bar.appendChild(h('span', { class: 'tt-guide-n' }, (G.i + 1) + ' of ' + G.steps.length));
          bar.appendChild(h('span', { class: 'tt-guide-t' }, G.step.text));
          bar.appendChild(h('button', { class: 'btn ghost', onclick: () => { G = null; home(); } }, 'Skip'));
          if (G.step.card) {
            const r = QUICK_CARD;
            bar.appendChild(h('div', { class: 'tt-qmake' },
              h('button', { class: 'tt-card wait tt-qcard', onclick: () => { addDraftCard(r); TD.sound('place'); guideNext(); } },
                h('span', { class: 'tt-card-ic', html: ruleIcon(r) }), h('span', { class: 'tt-card-t' }, TTE.text(r, false)), h('span', { class: 'tt-badge' }, '+'))));
          }
          const t = G.step.target && G.step.target();
          if (t) { t.classList.add('tt-glow'); if (t.scrollIntoView) t.scrollIntoView({ block: 'nearest' }); }
        } else {
          bar.appendChild(h('span', { class: 'tt-guide-t' }, '✓ Your card waits in 📐 Make your own. Add pieces there, and the iPad checks it. Your go.'));
          bar.appendChild(h('div', { class: 'tt-guide-end' },
            h('button', { class: 'btn primary', onclick: () => { G = null; levelView(LEVELS[0]); } }, '▶ Starter puzzles'),
            h('button', { class: 'btn sun', onclick: () => { G = null; makeView(); } }, '📐 Make your own')));
        }
      }
      // Appa if he is playing, else the second player.
      function otherName() {
        const ps = players();
        const a = ps.find((p) => p.name === 'Appa') || ps[1];
        return a ? a.name : 'the others';
      }

      // ---------- playing a puzzle ----------
      function openPuzzle(id, title, s, saved, noSave) {
        const pz = TTE.parse(s);
        const N = pz.n * pz.n;
        const grid = new Array(N).fill(null);
        Object.keys(pz.fixed).forEach((i) => { grid[i] = pz.fixed[i]; });
        P = { id, title, s, pz, grid, by: new Array(N).fill(null), fixed: new Set(Object.keys(pz.fixed).map(Number)), hist: [], turn: 0, sel: null, ask: null, showBad: null, noSave, done: false, last: null };
        if (saved && saved.grid && saved.grid.length === N) {
          P.grid = saved.grid.slice(); P.hist = saved.hist || []; P.turn = saved.turn || 0;
          if (saved.by && saved.by.length === N) P.by = saved.by.slice(); // older saves have no "who placed it"
        }
        P.sel = firstLeft();
        persist();
        draw();
      }
      function persist() {
        if (!P || P.noSave) return;
        S.cur = P.done ? null : { id: P.id, title: P.title, s: P.s, grid: P.grid, by: P.by, hist: P.hist.slice(-40), turn: P.turn };
        save();
      }
      const left = (k) => (P.pz.tray[k] || 0) - P.grid.filter((x, i) => x === k && !P.fixed.has(i)).length;
      const firstLeft = () => ORDER.find((k) => left(k) > 0) || null;
      const trayEmpty = () => ORDER.every((k) => left(k) <= 0);
      const turnPlayer = () => { const ps = players(); return ps[P.turn % ps.length]; };
      const turnsOn = () => S.turns && players().length > 1 && !G;
      function ruleStates() {
        return P.pz.rules.map((r) => {
          const c = TTE.check(r, P.grid, P.pz.n);
          const kinds = TTE.kindsOf(r);
          const waiting = kinds.some((k) => left(k) > 0);
          // A missing tree or road can still come from the tray, so that card waits instead of turning orange.
          const helper = (r.t === 'touch' || r.t === 'near') ? left(r.b) > 0 : r.t === 'join' ? left('road') > 0 : false;
          const state = c.bad.length ? (helper ? 'wait' : 'bad') : waiting ? 'wait' : 'ok';
          return { r, bad: state === 'bad' ? c.bad : [], state, one: TTE.countOf(P.pz, r.a) === 1 };
        });
      }

      function draw() {
        TD.clear(root);
        const pz = P.pz, ps = players();
        const head = h('div', { class: 'tt-head' },
          h('button', { class: 'btn ghost', 'aria-label': 'Back', onclick: () => (P.id.startsWith('m') ? galleryView() : home()) }, '‹'),
          h('div', { class: 'tt-head-t' }, h('b', null, P.title), h('span', { class: 'small muted' }, pz.n + '×' + pz.n + ' map · ' + pz.rules.length + ' rule cards')),
          turnsOn() && !P.done ? h('span', { class: 'tt-turnchip', style: '--pc:' + turnPlayer().color }, turnPlayer().name + '’s turn') : null);
        root.appendChild(head);
        // A hidden .td-guide marker tells app.js a guided round is running, so it skips its goal card.
        if (G) { root.appendChild(h('div', { class: 'tt-guide' })); root.appendChild(h('i', { class: 'td-guide', hidden: true, 'aria-hidden': 'true' })); }
        const states = ruleStates();
        const cards = h('div', { class: 'tt-cards' }, states.map((st, i) => h('button', {
          class: 'tt-card ' + st.state + (P.ask === i ? ' on' : ''),
          onclick: () => { P.ask = st.state === 'bad' ? i : null; P.showBad = null; draw(); },
        }, h('span', { class: 'tt-card-ic', html: ruleIcon(st.r) }),
        h('span', { class: 'tt-card-t' }, TTE.text(st.r, st.one)),
        h('span', { class: 'tt-badge' }, st.state === 'ok' ? '✓' : st.state === 'bad' ? '!' : '…'))));
        const board = h('div', { class: 'tt-board' }, boardSvg(states));
        const side = h('div', { class: 'tt-side' });
        side.appendChild(cards);
        side.appendChild(h('div', { class: 'tt-status' + (P.done ? ' good' : P.ask != null ? ' ask' : '') }, statusText(states)));
        if (P.ask != null && !P.done) {
          const st = states[P.ask];
          side.appendChild(h('div', { class: 'row' },
            h('button', { class: 'btn sun', onclick: () => { P.showBad = st.bad.slice(); draw(); } }, '👀 Show me'),
            h('button', { class: 'btn ghost', onclick: () => { P.ask = null; P.showBad = null; draw(); } }, 'OK')));
        }
        if (!P.done) side.appendChild(trayEl());
        side.appendChild(controls());
        root.appendChild(h('div', { class: 'tt-lay' }, board, side));
        paintGuide();
        enableDrag();
      }
      function statusText(states) {
        if (P.done) return '✓ Every rule card is true and the tray is empty. A finished town!';
        if (P.ask != null) { const st = states[P.ask]; return TTE.question(st.r, st.bad, st.one); }
        const who = turnsOn() ? turnPlayer().name + ': ' : '';
        const stuck = trayEmpty() ? 'The tray is empty, but a card is orange. Tap it. ' : '';
        if (P.last && turnsOn()) return P.last + ' ' + stuck + who + 'your turn. Place or pick up one piece.';
        if (stuck) return who + stuck + 'Which piece must move?';
        if (P.sel) return who + 'tap a square for the ' + LABEL[P.sel].toLowerCase() + '. Say why there.';
        return who + 'tap a piece in the tray.';
      }
      function boardSvg(states) {
        const n = P.pz.n, C = 100, pad = 10, V = n * C + 2 * pad;
        const badSet = new Set(P.showBad || []);
        const ps = players();
        const wrap = h('div', { class: 'tt-svgwrap' });
        let s = `<svg class="tt-svg" viewBox="0 0 ${V} ${V}" role="img" aria-label="Town map">
          <defs><filter id="tt-sh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-opacity=".25"/></filter></defs>
          <rect width="${V}" height="${V}" rx="18" fill="#bfdca8"/>`;
        for (let i = 0; i < n * n; i++) {
          const r = Math.floor(i / n), c = i % n, x = pad + c * C, y = pad + r * C;
          s += `<g class="tt-cell${P.grid[i] ? ' full' : ''}${P.fixed.has(i) ? ' fixed' : ''}" data-i="${i}" transform="translate(${x} ${y})">
            <rect x="3" y="3" width="${C - 6}" height="${C - 6}" rx="10" fill="${(r + c) % 2 ? '#d5ecc0' : '#cde7b6'}" stroke="#a9cf92" stroke-width="2"/>`;
          if (P.grid[i]) {
            const k = P.grid[i];
            const nb = k === 'road' ? { u: r > 0 && P.grid[i - n] === 'road', d: r < n - 1 && P.grid[i + n] === 'road', l: c > 0 && P.grid[i - 1] === 'road', r: c < n - 1 && P.grid[i + 1] === 'road' } : null;
            s += `<g filter="url(#tt-sh)" class="tt-piece">${piece(k, nb)}</g>`;
            if (P.fixed.has(i)) s += `<text x="84" y="22" font-size="18" text-anchor="middle">📌</text>`;
            // In Take turns, a dot in the placer's colour shows who put the piece there.
            else if (turnsOn() && P.by[i] != null && ps[P.by[i] % ps.length]) s += `<circle class="tt-who" cx="15" cy="15" r="8" fill="${ps[P.by[i] % ps.length].color}" stroke="#fff" stroke-width="2.5"/>`;
          }
          if (badSet.has(i)) s += `<rect class="tt-bad" x="6" y="6" width="${C - 12}" height="${C - 12}" rx="10"/>`;
          s += `<rect class="tt-hit" width="${C}" height="${C}" fill="transparent"/></g>`;
        }
        s += '</svg>';
        wrap.innerHTML = s;
        wrap.querySelectorAll('.tt-cell').forEach((g) => g.addEventListener('click', () => cellTap(+g.dataset.i)));
        return wrap;
      }
      function trayEl() {
        const t = h('div', { class: 'tt-tray' });
        ORDER.filter((k) => P.pz.tray[k]).forEach((k) => {
          const n = left(k);
          t.appendChild(h('button', { class: 'tt-tp' + (P.sel === k ? ' on' : ''), 'data-k': k, disabled: n <= 0, onclick: () => { P.sel = k; P.ask = null; P.showBad = null; draw(); } },
            h('span', { html: pieceSvg(k, 40) }), h('span', { class: 'tt-tp-w' }, LABEL[k]), h('b', { class: 'tt-tp-n' }, '×' + n)));
        });
        return t;
      }
      function controls() {
        const row = h('div', { class: 'row tt-ctrl' });
        if (P.done) {
          const nxt = nextOf(P.id);
          if (P.id !== 'quick') row.appendChild(P.kept ? h('button', { class: 'btn ghost', onclick: () => showItem('album:' + P.kept) }, '✓ In the town album')
            : h('button', { class: 'btn sun big', onclick: keepTown }, '📸 Keep this town'));
          if (nxt) row.appendChild(h('button', { class: 'btn primary big', onclick: () => openPuzzle(nxt.id, nxt.title, nxt.s) }, 'Next puzzle ›'));
          row.appendChild(h('button', { class: 'btn ghost', onclick: () => (P.id.startsWith('m') ? galleryView() : home()) }, P.id.startsWith('m') ? 'Back to our puzzles' : 'Back to the levels'));
          return row;
        }
        row.appendChild(h('button', { class: 'btn ghost', disabled: !P.hist.length, onclick: undo }, '↶ Take back'));
        row.appendChild(h('button', { class: 'btn ghost', disabled: !P.hist.length, onclick: (e) => {
          const b = e.currentTarget;
          if (b.dataset.sure) { P.hist.push({ grid: P.grid.slice(), by: P.by.slice(), turn: P.turn }); P.grid = P.grid.map((x, i) => (P.fixed.has(i) ? x : null)); P.by = P.grid.map(() => null); P.ask = null; P.showBad = null; P.last = null; P.sel = firstLeft(); persist(); draw(); }
          else { b.dataset.sure = '1'; b.textContent = 'Sure? Clear the map'; }
        } }, 'Start over'));
        return row;
      }
      function nextOf(id) {
        const m = /^([abc])(\d+)$/.exec(id);
        if (!m) return null;
        const L = LEVELS.find((x) => x.id === m[1]);
        const j = +m[2];
        if (j < SETS[L.lv].length) return { id: L.id + (j + 1), title: L.title + ' ' + (j + 1), s: SETS[L.lv][j] };
        const L2 = LEVELS[LEVELS.indexOf(L) + 1];
        return L2 ? { id: L2.id + '1', title: L2.title + ' 1', s: SETS[L2.lv][0] } : null;
      }
      const cellEl = (i) => root.querySelector('.tt-cell[data-i="' + i + '"]');
      const trayBtn = (k) => root.querySelector('.tt-tray [data-k="' + k + '"]');
      // fromEl: where a placed piece flies in from (the tray button, or the spot a drag let go).
      function cellTap(i, kind, fromPt) {
        settle();
        if (P.done) return;
        if (P.fixed.has(i)) { setStatus('This piece has a 📌 pin. It stays where it is.'); const c = cellEl(i); if (c) TD.fx.shake(c.querySelector('.tt-piece') || c, { sound: 'nope' }); return; }
        const who = turnPlayer().name;
        if (P.grid[i] && !kind) {
          // pick it up: the piece flies back to its tray button
          const k = P.grid[i];
          const pc = cellEl(i) && cellEl(i).querySelector('.tt-piece');
          const from = pc ? TD.fx.where(pc) : null;
          P.hist.push({ grid: P.grid.slice(), by: P.by.slice(), turn: P.turn });
          P.grid[i] = null; P.by[i] = null; P.sel = k;
          P.last = who + ' picked up a ' + LABEL[k].toLowerCase() + '.';
          afterMove(i);
          const tb = trayBtn(k);
          if (from && tb) TD.fx.arc({ html: pieceSvg(k, 40), size: 40, cls: 'tt-tok' }, from, tb, { height: 30, duration: 0.36, sound: 'slide' }).then(() => { if (tb.isConnected) TD.fx.pop(tb, { scale: 1.08 }); });
          return;
        }
        if (P.grid[i]) { setStatus('That square is full. Drop it on an empty square.'); return; }
        const k = kind || P.sel;
        if (!k || left(k) <= 0) { setStatus('First tap a piece in the tray.'); return; }
        const tb = trayBtn(k);
        const from = fromPt || (tb ? TD.fx.where(tb) : null);
        P.hist.push({ grid: P.grid.slice(), by: P.by.slice(), turn: P.turn });
        P.grid[i] = k; P.by[i] = turnsOn() ? P.turn : null;
        P.last = who + ' placed a ' + LABEL[k].toLowerCase() + '. ' + who + ', say why!';
        if (left(k) <= 0 || kind) P.sel = left(k) > 0 ? k : firstLeft();
        afterMove(i);
        // The piece travels from the tray to its square and settles.
        const pc = cellEl(i) && cellEl(i).querySelector('.tt-piece');
        if (pc) {
          if (from && !fromPt) TD.fx.move(pc, null, { from, duration: 0.34, sound: 'place' }).then(() => { if (pc.isConnected) TD.fx.land(pc); });
          else TD.fx.land(pc, { sound: 'place' });
        }
      }
      function afterMove(i) {
        P.ask = null; P.showBad = null; P.lastCell = i;
        if (turnsOn()) P.turn++;
        const states = ruleStates();
        let finished = false;
        if (trayEmpty() && states.every((s) => s.state === 'ok')) {
          P.done = true; P.last = null; finished = true;
          // Keep the solving town: the level list and Our puzzles show it as a picture.
          if (P.id !== 'quick') S.solved[P.id] = { grid: P.grid.slice() };
          const mine = (S.mine || []).find((m) => m.id === P.id);
          if (mine) mine.solved = P.grid.slice();
        }
        persist();
        draw();
        if (finished) townDone();
      }
      // A finished town shows on the map first: the pieces light up in turn, then the card.
      function townDone() {
        const mine = P;
        const pcs = Array.from(root.querySelectorAll('.tt-cell .tt-piece'));
        const gap = Math.min(0.12, 0.7 / Math.max(1, pcs.length));
        TD.sound('chime');
        TD.fx.glowLine(pcs, '#2a9d8f', { gap }).then(() => {
          const svg = root.querySelector('.tt-svg');
          if (svg && P === mine) TD.fx.burst(svg, '#2a9d8f', { n: 14, spread: 80 });
          return G ? null : pause(800);
        }).then(() => {
          if (G || P !== mine || !mine.done || !root.isConnected) return;
          const placed = P.grid.filter((x, j) => x && !P.fixed.has(j)).length;
          TD.celebrate('Town finished', '✓ All ' + P.pz.rules.length + ' rule cards are true. 🏠 ' + placed + ' pieces placed.', '#2a9d8f');
        });
      }
      function undo() {
        settle();
        const o = P.hist.pop();
        if (!o) return;
        P.grid = o.grid; P.by = o.by && o.by.length === P.grid.length ? o.by : P.grid.map(() => null);
        P.turn = o.turn; P.ask = null; P.showBad = null; P.last = null; P.done = false; P.lastCell = null;
        if (!P.sel || left(P.sel) <= 0) P.sel = firstLeft();
        persist(); draw();
      }
      // Drag a tray piece onto an empty square. Tapping the piece, then the square, still works.
      function enableDrag() {
        TD.fx.undrag();
        if (G || !P || P.done) return;
        root.querySelectorAll('.tt-tray .tt-tp:not(:disabled)').forEach((btn) => {
          TD.fx.drag(btn, {
            targets: () => Array.from(root.querySelectorAll('.tt-cell')),
            legal: (t) => !P.grid[+t.dataset.i] && !P.fixed.has(+t.dataset.i),
            dropSound: null,
            onDrop: (t) => { cellTap(+t.dataset.i, btn.dataset.k, TD.fx.where(btn)); return true; },
            onCancel: () => setStatus('Drop it on an empty square of the map.'),
          });
        });
      }
      function setStatus(t) { const el = root.querySelector('.tt-status'); if (el) { el.textContent = t; el.className = 'tt-status ask'; } }

      // ---------- make your own: five short steps, one screen each ----------
      let M = null; // { n, rules: [], tray: {}, fixed: {}, pinKind, step, result }
      const MSTEPS = ['Map', 'Cards', 'Pieces', 'Pins', 'Check'];
      function loadMake() {
        if (!M) M = TD.store.get(ID + ':make', null) || { n: 4, rules: [], tray: { house: 2, tree: 1 }, fixed: {}, pinKind: 'road' };
        if (!M.step || M.step < 1 || M.step > 5) M.step = 1;
        return M;
      }
      // The quick one leaves its card here, so Make your own starts with it.
      function addDraftCard(r) {
        loadMake();
        if (!M.rules.some((x) => JSON.stringify(x) === JSON.stringify(r))) { if (M.rules.length >= 4) M.rules.shift(); M.rules.push(r); }
        M.step = 2; M.result = null; saveMake();
      }
      function makeView() {
        G = null; P = null; dropOffer();
        loadMake();
        M.result = null;
        drawMake();
      }
      const saveMake = () => TD.store.set(ID + ':make', { n: M.n, rules: M.rules, tray: M.tray, fixed: M.fixed, pinKind: M.pinKind, step: M.step });
      const redo = () => { M.result = null; saveMake(); drawMake(); };
      const goStep = (k) => { M.step = k; saveMake(); drawMake(); };
      const pieceCount = () => Object.values(M.tray).reduce((a, b) => a + b, 0);
      const draftGrid = () => { const g = new Array(M.n * M.n).fill(null); Object.keys(M.fixed).forEach((i) => { if (+i < g.length) g[i] = M.fixed[i]; }); return g; };
      function drawMake() {
        TD.clear(root); top();
        const any = (S.mine || []).length || (S.album || []).length;
        root.appendChild(h('div', { class: 'row between tt-mk-head', 'data-menu': '' },
          h('button', { class: 'btn ghost', onclick: home }, '‹ Levels'),
          h('h2', { class: 'tt-h' }, '📐 Make your own'),
          any ? h('button', { class: 'btn ghost', onclick: () => galleryView() }, '🗂️ Our puzzles') : h('span')));
        root.appendChild(h('p', { class: 'tt-goal tt-mk-goal' }, 'Make a town puzzle. The iPad checks there is a way. Then the others solve it.'));
        root.appendChild(h('div', { class: 'tt-steps' }, MSTEPS.map((l, i) => h('button', {
          class: 'tt-stp' + (M.step === i + 1 ? ' on' : '') + ((i === 1 && M.rules.length) || (i === 2 && pieceCount()) ? ' ok' : ''),
          'aria-current': M.step === i + 1 ? 'step' : null, onclick: () => goStep(i + 1) }, h('b', null, String(i + 1)), ' ' + l))));
        const body = h('div', { class: 'card tt-mk-body' });
        [null, stepMap, stepCards, stepTray, stepPins, stepCheck][M.step](body);
        root.appendChild(body);
        root.appendChild(h('div', { class: 'row between tt-mk-nav' },
          M.step > 1 ? h('button', { class: 'btn ghost', onclick: () => goStep(M.step - 1) }, '‹ Back') : h('span'),
          h('span', { class: 'small muted' }, 'Step ' + M.step + ' of 5'),
          M.step < 5 ? h('button', { class: 'btn primary', onclick: () => goStep(M.step + 1) }, 'Next: ' + MSTEPS[M.step] + ' ›') : h('span')));
      }
      function stepMap(c) {
        c.appendChild(h('h3', null, '1. Pick the map'));
        c.appendChild(h('p', { class: 'small muted' }, 'A small map is quick. A big map gives the others more to think about.'));
        c.appendChild(h('div', { class: 'seg' }, [3, 4, 5].map((n) => h('button', { class: 'seg-btn' + (M.n === n ? ' on' : ''), onclick: () => { M.n = n; M.fixed = {}; redo(); } }, n + '×' + n))));
        c.appendChild(h('div', { class: 'tt-mk-prev', html: townSvg(draftGrid(), M.n, 220, { label: 'Your empty map' }) }));
      }
      function stepCards(c) {
        c.appendChild(h('h3', null, '2. Pick 1 to 4 rule cards'));
        const why = trivialCards(makePz());
        const chosen = h('div', { class: 'tt-mk-rules' });
        M.rules.forEach((r, i) => chosen.appendChild(h('div', { class: 'tt-mk-chosen' },
          h('div', { class: 'tt-card ' + (why[i] ? 'wait' : 'ok') },
            h('span', { class: 'tt-card-ic', html: ruleIcon(r) }), h('span', { class: 'tt-card-t' }, (i + 1) + '. ' + TTE.text(r, false)),
            h('button', { class: 'btn ghost tt-x', 'aria-label': 'Remove this card', onclick: () => { M.rules.splice(i, 1); redo(); } }, '✕')),
          why[i] ? h('p', { class: 'tt-mk-warn' }, 'True already: ' + why[i] + '. Add them in step 3.') : null)));
        if (!M.rules.length) chosen.appendChild(h('p', { class: 'muted' }, 'No cards yet.'));
        c.appendChild(chosen);
        if (M.rules.length < 4) {
          const ideas = TD.shuffle(TTE.POOL.filter((r) => !M.rules.some((x) => JSON.stringify(x) === JSON.stringify(r)))).slice(0, 3);
          c.appendChild(h('p', { class: 'small muted mt' }, 'Tap one of these three:'));
          c.appendChild(h('div', { class: 'tt-mk-ideas' }, ideas.map((r) => h('button', { class: 'tt-card wait', onclick: () => { M.rules.push(r); redo(); } },
            h('span', { class: 'tt-card-ic', html: ruleIcon(r) }), h('span', { class: 'tt-card-t' }, TTE.text(r, false)), h('span', { class: 'tt-badge' }, '+')))));
          c.appendChild(builder());
        }
      }
      function stepTray(c) {
        c.appendChild(h('h3', null, '3. Fill the tray'));
        c.appendChild(h('p', { class: 'small muted' }, 'The others must place all of these.'));
        const tr = h('div', { class: 'tt-mk-tray' });
        ORDER.forEach((k) => tr.appendChild(h('div', { class: 'tt-mk-t' },
          h('span', { html: pieceSvg(k, 34) }), h('span', null, LABEL[k]),
          h('button', { class: 'btn ghost', disabled: !M.tray[k], 'aria-label': 'One fewer ' + k, onclick: () => { M.tray[k] = (M.tray[k] || 0) - 1; if (!M.tray[k]) delete M.tray[k]; redo(); } }, '−'),
          h('b', null, String(M.tray[k] || 0)),
          h('button', { class: 'btn ghost', disabled: (M.tray[k] || 0) >= 6, 'aria-label': 'One more ' + k, onclick: () => { M.tray[k] = (M.tray[k] || 0) + 1; redo(); } }, '+'))));
        c.appendChild(tr);
        const why = trivialCards(makePz());
        why.forEach((w, i) => { if (w) c.appendChild(h('p', { class: 'tt-mk-warn' }, 'Card ' + (i + 1) + ' is true already: ' + w + '.')); });
      }
      function stepPins(c) {
        c.appendChild(h('h3', null, '4. Pin pieces on the map (if you like)'));
        c.appendChild(h('p', { class: 'small muted' }, 'Pinned pieces stay put. A road down the middle makes a good start. Pick a piece, then tap squares.'));
        c.appendChild(h('div', { class: 'tt-chips' }, ORDER.map((k) => h('button', { class: 'tt-chip' + (M.pinKind === k ? ' on' : ''), 'aria-pressed': String(M.pinKind === k), onclick: () => { M.pinKind = k; saveMake(); drawMake(); } },
          h('span', { html: pieceSvg(k, 22) }), LABEL[k]))));
        const n = M.n, mini = h('div', { class: 'tt-mk-map', style: 'grid-template-columns:repeat(' + n + ',1fr)' });
        for (let i = 0; i < n * n; i++) mini.appendChild(h('button', { class: 'tt-mk-cell', 'aria-label': 'Square ' + (i + 1) + (M.fixed[i] ? ': ' + M.fixed[i] : ''), html: M.fixed[i] ? pieceSvg(M.fixed[i], 44) : '', onclick: () => {
          if (M.fixed[i] === M.pinKind) delete M.fixed[i]; else M.fixed[i] = M.pinKind;
          redo();
        } }));
        c.appendChild(mini);
      }
      function stepCheck(c) {
        c.appendChild(h('h3', null, '5. Check it'));
        const pz = makePz(), pcs = pieceCount();
        c.appendChild(h('div', { class: 'tt-mk-sum' },
          h('span', { html: townSvg(draftGrid(), M.n, 130, { label: 'Your map with its pins' }) }),
          h('div', { class: 'tt-mk-sumt' },
            M.rules.length ? h('ol', null, M.rules.map((r) => h('li', null, TTE.text(r, false)))) : h('p', { class: 'muted' }, 'No rule cards yet (step 2).'),
            pcs ? h('span', { class: 'tt-pz-tray', html: ORDER.filter((k) => pz.tray[k]).map((k) => pieceSvg(k, 24) + '<i>' + pz.tray[k] + '</i>').join('') }) : h('p', { class: 'muted' }, 'The tray is empty (step 3).'))));
        const btn = h('button', { class: 'btn primary big', disabled: !M.rules.length || !pcs, onclick: () => runCheck(btn) }, '🔍 Does it have a way?');
        c.appendChild(h('div', { class: 'row center' }, btn));
        if (M.result) c.appendChild(resultEl());
      }
      // A card that cannot be broken is no puzzle: it talks about pieces the town does not have.
      function trivialCards(pz) {
        const cnt = (k) => TTE.countOf(pz, k);
        const none = (ks) => 'there are no ' + ks.map((k) => TTE.NAME[k][1]).join(' or ');
        return pz.rules.map((r) => {
          if (r.t === 'join') return cnt('road') >= 2 ? null : cnt('road') ? 'there is only one road' : none(['road']);
          if (r.t === 'apart' && r.a === r.b) return cnt(r.a) >= 2 ? null : cnt(r.a) ? 'there is only one ' + TTE.NAME[r.a][0] : none([r.a]);
          if (r.t === 'apart') { const miss = [r.a, r.b].filter((k) => !cnt(k)); return miss.length ? none(miss) : null; }
          return cnt(r.a) ? null : none([r.a]);
        });
      }
      // Fill-in-the-blank rule maker: "Every [house] [touches] a [park]", all with big chips.
      function builder() {
        const st = M.b || (M.b = { t: 'touch', a: 'house', b: 'park' });
        const types = [['touch', 'touches'], ['apart', 'does not touch'], ['near', 'is at most 2 steps from'], ['edgeOn', 'is on the edge'], ['edgeOff', 'is not on the edge']];
        const cur = st.t === 'edge' ? (st.on ? 'edgeOn' : 'edgeOff') : st.t;
        const kindRow = (val, set) => h('div', { class: 'tt-chips' }, ORDER.map((k) => h('button', { class: 'tt-chip' + (val === k ? ' on' : ''), 'aria-pressed': String(val === k), onclick: () => { set(k); drawMake(); } },
          h('span', { html: pieceSvg(k, 22) }), LABEL[k].toLowerCase())));
        const rule = st.t === 'edge' ? { t: 'edge', a: st.a, on: !!st.on } : st.t === 'near' ? { t: 'near', a: st.a, b: st.b, d: 2 } : { t: st.t, a: st.a, b: st.b };
        return h('div', { class: 'tt-build' },
          h('p', { class: 'small muted' }, 'Or write your own card. Every…'),
          kindRow(st.a, (v) => { st.a = v; }),
          h('div', { class: 'tt-chips' }, types.map(([v, l]) => h('button', { class: 'tt-chip' + (cur === v ? ' on' : ''), 'aria-pressed': String(cur === v), onclick: () => { if (v.startsWith('edge')) { st.t = 'edge'; st.on = v === 'edgeOn'; } else st.t = v; drawMake(); } }, l))),
          st.t !== 'edge' ? kindRow(st.b, (v) => { st.b = v; }) : null,
          h('div', { class: 'row tt-bprev' },
            h('span', { class: 'tt-card wait' }, h('span', { class: 'tt-card-ic', html: ruleIcon(rule) }), h('span', { class: 'tt-card-t' }, TTE.text(rule, false))),
            h('button', { class: 'btn primary', onclick: () => {
              if (!M.rules.some((x) => JSON.stringify(x) === JSON.stringify(rule))) M.rules.push(rule);
              redo();
            } }, '+ Add card')));
      }
      function makePz() { return { n: M.n, tray: Object.assign({}, M.tray), fixed: Object.assign({}, M.fixed), rules: M.rules.slice() }; }
      function runCheck(btn) {
        const pz0 = makePz();
        const tv = trivialCards(pz0);
        if (tv.some(Boolean)) { M.result = { trivial: tv }; drawMake(); return; }
        btn.disabled = true; btn.textContent = 'Searching…';
        setTimeout(() => {
          const pz = makePz();
          const pcs = Object.values(pz.tray).reduce((a, b) => a + b, 0);
          const free = pz.n * pz.n - Object.keys(pz.fixed).length;
          let res;
          if (pcs > free) res = { count: 0, exhausted: true, tooMany: true };
          else res = TTE.solve(pz, { cap: 40, budget: 1200000, keep: 1 });
          M.result = res;
          drawMake();
          const el = root.querySelector('.tt-mk-result');
          if (el) el.scrollIntoView({ block: 'nearest' });
        }, 40);
      }
      function resultEl() {
        const r = M.result;
        if (r.trivial) {
          return h('div', { class: 'tt-mk-result bad' },
            r.trivial.map((why, i) => (why ? h('p', null, h('b', null, 'Card ' + (i + 1) + ' is true already: '), why + '. ' + (/only one/.test(why) ? 'Add another to the tray' : 'Add one to the tray') + ', or pick another card.') : null)),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn', onclick: () => goStep(3) }, '3. Pieces ›'),
              h('button', { class: 'btn ghost', onclick: () => goStep(2) }, '2. Cards ›')));
        }
        if (r.count > 0) {
          const hint = r.count >= 40 ? 'Lots of ways: easy' : r.count > 8 ? 'Some ways: medium' : r.count > 1 ? 'Only ' + r.count + ' ways: hard' : 'Only one way: very hard';
          const box = h('div', { class: 'tt-mk-result good' },
            h('p', null, h('b', null, '✓ The iPad found a way. '), hint + '.'),
            h('details', null, h('summary', null, 'Maker only: peek at one answer'), h('div', { class: 'tt-peek', html: miniTown(r.first, M.n) })),
            players().length > 1 ? h('div', { class: 'row center mt' }, h('b', null, 'Made by:'),
              h('div', { class: 'seg' }, players().map((pl, i) => h('button', { class: 'seg-btn' + ((S.maker || 0) === i ? ' on' : ''), onclick: () => { S.maker = i; save(); drawMake(); } }, pl.name)))) : null,
            h('div', { class: 'row center mt' }, h('button', { class: 'btn sun big', onclick: () => handOver(hint) }, 'Give it to the others ›')));
          return box;
        }
        if (!r.exhausted) return h('div', { class: 'tt-mk-result bad' }, h('p', null, h('b', null, 'Too big to check. '), 'Try a smaller map, fewer pieces, or one card fewer.'));
        return h('div', { class: 'tt-mk-result bad' }, h('p', null, h('b', null, '✗ There is no way. '),
          r.tooMany ? 'There are more pieces than squares.' : 'Change one thing: fewer pieces, one card fewer, a bigger map, or move a pin.'));
      }
      const miniTown = (g, n) => townSvg(g, n, n * 40, { label: 'One answer' });
      function handOver(hint) {
        const ps = players();
        const mi = Math.min(S.maker || 0, ps.length - 1);
        const id = 'm' + Date.now().toString(36);
        const title = ps[mi].name + '’s town';
        const s = TTE.stringify(makePz());
        S.mine = (S.mine || []).concat([{ id, title, s, hint, by: mi, byName: ps[mi].name, date: Date.now() }]).slice(-20);
        save();
        openPuzzle(id, title, s);
        P.turn = mi + 1; // the maker sits out first
        persist(); draw();
      }

      // ---------- our puzzles and the town album ----------
      const joinNames = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
      const makerName = (m) => m.byName || (players()[m.by] || {}).name || '';
      const dayOf = (t) => (t ? new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '');
      function galleryView() {
        G = null; P = null; dropOffer();
        TD.clear(root); top();
        root.appendChild(h('div', { class: 'row between mb', 'data-menu': '' },
          h('button', { class: 'btn ghost', onclick: home }, '‹ Levels'),
          h('h2', { class: 'tt-h' }, '🗂️ Our puzzles and towns'),
          h('button', { class: 'btn ghost', onclick: makeView }, '📐 Make one')));
        const mine = (S.mine || []).slice().reverse();
        root.appendChild(h('h3', null, 'Puzzles we made'));
        if (!mine.length) root.appendChild(h('p', { class: 'muted' }, 'None yet. Make one in 📐 Make your own.'));
        const g1 = h('div', { class: 'tt-gal' });
        mine.forEach((m) => {
          let pz; try { pz = TTE.parse(m.s); } catch (e) { return; }
          const solved = m.solved && m.solved.length === pz.n * pz.n;
          g1.appendChild(h('div', { class: 'tt-gcard' },
            h('button', { class: 'tt-gpic', 'aria-label': 'Show ' + m.title + ' large', onclick: () => showItem('puzzle:' + m.id), html: townSvg(solved ? m.solved : pinsGrid(pz), pz.n, 150, { label: m.title }) }),
            h('b', null, m.title),
            h('span', { class: 'small muted' }, (solved ? '✓ Solved · ' : '') + m.hint),
            h('span', { class: 'tt-gcards', html: pz.rules.map((r) => '<span>' + ruleIcon(r) + '</span>').join('') }),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => openPuzzle(m.id, m.title, m.s) }, 'Play'),
              h('button', { class: 'btn ghost', 'aria-label': 'Delete ' + m.title, onclick: (e) => {
                const b = e.currentTarget;
                if (b.dataset.sure) { S.mine = S.mine.filter((x) => x.id !== m.id); save(); galleryView(); } else { b.dataset.sure = '1'; b.textContent = 'Sure?'; }
              } }, '🗑'))));
        });
        root.appendChild(g1);
        const al = (S.album || []).slice().reverse();
        root.appendChild(h('h3', { class: 'mt' }, '📸 Town album'));
        if (!al.length) root.appendChild(h('p', { class: 'muted' }, 'Finish a town, then tap 📸 Keep this town.'));
        const g2 = h('div', { class: 'tt-gal' });
        al.forEach((a) => g2.appendChild(h('div', { class: 'tt-gcard' },
          h('button', { class: 'tt-gpic', 'aria-label': 'Show ' + a.title + ' large', onclick: () => showItem('album:' + a.id), html: townSvg(a.grid, a.n, 150, { label: a.title }) }),
          h('b', null, a.title),
          h('span', { class: 'small muted' }, 'Built by ' + a.by + (a.date ? ' · ' + dayOf(a.date) : '')))));
        root.appendChild(g2);
      }
      // A full-screen look at one puzzle or town, to show someone.
      function showItem(key) {
        key = String(key);
        const kind = key.split(':')[0], id = key.slice(kind.length + 1);
        let title, by, g, n, sub, playIt = null, date, del = null, cards = [];
        if (kind === 'puzzle') {
          const m = (S.mine || []).find((x) => x.id === id); if (!m) return;
          const pz = TTE.parse(m.s); n = pz.n;
          const solved = m.solved && m.solved.length === n * n;
          g = solved ? m.solved : pinsGrid(pz); title = m.title; by = 'Made by ' + makerName(m); date = m.date || stampOf(m.id);
          sub = (solved ? 'Solved. ' : 'Not solved yet. ') + m.hint + '.';
          playIt = () => openPuzzle(m.id, m.title, m.s);
          cards = pz.rules.map((r) => TTE.text(r, false));
        } else {
          const a = (S.album || []).find((x) => x.id === id); if (!a) return;
          g = a.grid; n = a.n; title = a.title; by = 'Built by ' + a.by; date = a.date; cards = a.cards || [];
          sub = a.from ? 'From ' + a.from + '.' : '';
          del = () => { S.album = S.album.filter((x) => x.id !== id); save(); };
        }
        overlay((inner, close) => {
          inner.appendChild(h('h2', null, title));
          inner.appendChild(h('p', { class: 'muted' }, by + (date ? ' · ' + dayOf(date) : '')));
          inner.appendChild(h('div', { class: 'tt-big', html: townSvg(g, n, 560, { label: title }) }));
          if (cards && cards.length) inner.appendChild(h('ul', { class: 'tt-bigcards' }, cards.map((t) => h('li', null, '✓ ' + t))));
          if (sub) inner.appendChild(h('p', { class: 'small muted' }, sub));
          inner.appendChild(h('div', { class: 'row center' },
            playIt ? h('button', { class: 'btn primary big', onclick: () => { close(); playIt(); } }, 'Play it') : null,
            del ? h('button', { class: 'btn ghost', onclick: (e) => { const b = e.currentTarget; if (b.dataset.sure) { del(); close(); galleryView(); } else { b.dataset.sure = '1'; b.textContent = 'Sure? Take it out'; } } }, '🗑') : null,
            h('button', { class: 'btn ghost big', onclick: close }, 'Close')));
        });
      }
      function overlay(build) {
        root.querySelectorAll('.tt-ov').forEach((x) => x.remove());
        const inner = h('div', { class: 'tt-ov-in' });
        const ov = h('div', { class: 'tt-ov', role: 'dialog', 'aria-modal': 'true' }, inner);
        const close = () => ov.remove();
        ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
        build(inner, close);
        root.appendChild(ov);
        return close;
      }
      // Three name ideas from the pieces in the town, one with the builder's name.
      function townNames(grid, first) {
        const W1 = { house: 'Cosy', tree: 'Leafy', park: 'Park', school: 'School', shop: 'Market', road: 'Crossroad', well: 'Well' };
        const W2 = TD.shuffle(['Corner', 'Square', 'Lane', 'Village', 'Green', 'Street', 'Hill']);
        const ks = TD.shuffle(ORDER.filter((k) => grid.includes(k)));
        const out = [W1[ks[0]] + ' ' + W2[0], (W1[ks[1]] || 'Sunny') + ' ' + W2[1], first + '’s ' + W2[2]];
        return out.filter((x, i) => out.indexOf(x) === i);
      }
      function keepTown() {
        if (!P || !P.done) return;
        const mine = P, ps = players();
        let names = [];
        mine.by.forEach((t) => { const p = t != null ? ps[t % ps.length] : null; if (p && !names.includes(p.name)) names.push(p.name); });
        names = ps.map((p) => p.name).filter((nm) => !names.length || names.includes(nm)); // in seat order
        const by = joinNames(names);
        const ideas = townNames(mine.grid, names[0]);
        let name = ideas[0];
        const n = mine.pz.n;
        overlay((inner, close) => {
          const saveBtn = h('button', { class: 'btn primary big', onclick: () => {
            if (!name) return;
            const id = 't' + Date.now().toString(36);
            S.album = (S.album || []).concat([{ id, title: name, n, grid: mine.grid.slice(), by, date: Date.now(), cards: mine.pz.rules.map((r) => TTE.text(r, TTE.countOf(mine.pz, r.a) === 1)), from: mine.title }]).slice(-30);
            save(); mine.kept = id; close(); TD.sound('chime');
            if (P === mine) draw();
          } }, '💾 Keep it');
          inner.appendChild(h('h2', null, '📸 Keep this town'));
          inner.appendChild(h('div', { class: 'tt-big tt-big-s', html: townSvg(mine.grid, n, 300, { label: 'Your finished town' }) }));
          inner.appendChild(h('p', null, h('b', null, 'Give it a name. '), 'Tap one, or spell your own.'));
          inner.appendChild(namePicker(ideas, name, (v) => { name = v; saveBtn.disabled = !name; }));
          inner.appendChild(h('p', { class: 'small muted' }, 'Built by ' + by + '. It goes in the 📸 Town album.'));
          inner.appendChild(h('div', { class: 'row center' }, saveBtn, h('button', { class: 'btn ghost', onclick: close }, 'Not now')));
        });
      }
      // Name ideas plus "✏️ Spell our own name" on the on-screen keyboard (as in Story Chain and Creature Lab).
      function namePicker(ideas, initial, onChange) {
        let picked = initial, typed = '';
        const list = h('div', { class: 'tt-names' });
        const kbw = h('div', { class: 'hidden' });
        const drawList = () => {
          TD.clear(list);
          ideas.forEach((t) => list.appendChild(h('button', { class: 'tt-name' + (picked === t ? ' on' : ''), onclick: () => { picked = t; onChange(t); TD.sound('tap'); drawList(); } }, t)));
          list.appendChild(h('button', { class: 'tt-name' + (typed && picked === typed ? ' on' : ''), onclick: () => { kbw.classList.remove('hidden'); if (typed) { picked = typed; onChange(typed); drawList(); } } }, '✏️ ' + (typed || 'Spell our own name')));
        };
        kbw.appendChild(keyboard('', 24, (v) => {
          typed = v.trim();
          if (typed) { picked = typed; onChange(typed); } else if (!ideas.includes(picked)) { picked = ideas[0]; onChange(picked); }
          if (list.childNodes.length) drawList();
        }));
        drawList();
        return h('div', null, list, kbw);
      }
      // On-screen keyboard (no system keyboard covering half the screen).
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

      // Opened from a shelf outside the game: show that puzzle or town large.
      const showKey = TD.store.get(ID + ':showMade', null);
      if (showKey) { TD.store.del(ID + ':showMade'); galleryView(); showItem(showKey); } else home();
      return () => {
        G = null; dropOffer(); TD.fx.undrag(root); settle();
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };
    },
  });

  function injectCss() {
    if (document.getElementById('css-' + ID)) return;
    const css = `
.game-tinytown .tt-home { max-width: 640px; margin: 0 auto 14px; }
.game-tinytown .tt-hero svg { display: block; margin: 0 auto 6px; }
.game-tinytown .tt-goal { font-size: 1.2rem; font-weight: 800; margin: 4px 0 12px; }
.game-tinytown .tt-resume { max-width: 640px; margin: 0 auto 14px; }
.game-tinytown .tt-levels { display: grid; gap: 10px; max-width: 640px; margin: 0 auto; }
.game-tinytown .tt-level { display: flex; align-items: center; gap: 12px; text-align: left; padding: 12px 14px; min-height: 72px; border-radius: 16px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); }
.game-tinytown .tt-lv-n { width: 30px; height: 30px; border-radius: 50%; background: var(--rail); color: #fff; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.game-tinytown .tt-lv-ic { font-size: 1.8rem; flex: none; }
.game-tinytown .tt-lv-tx { flex: 1; display: flex; flex-direction: column; }
.game-tinytown .tt-lv-tx b { font-size: 1.15rem; }
.game-tinytown .tt-lv-tx span { color: var(--muted); font-size: .92rem; }
.game-tinytown .tt-lv-done { font-weight: 800; color: var(--leaf); font-size: .9rem; white-space: nowrap; }
.game-tinytown .tt-players { max-width: 640px; margin: 14px auto 0; }
.game-tinytown .tt-pchip { display: inline-block; border-radius: 999px; padding: 2px 10px; margin: 2px 4px 2px 0; color: #fff; font-weight: 800; background: var(--pc); font-size: .9rem; }
.game-tinytown .tt-check { display: flex; align-items: center; gap: 10px; margin-top: 10px; font-weight: 700; min-height: 44px; }
.game-tinytown .tt-check input { width: 24px; height: 24px; flex: none; }
.game-tinytown .tt-h { margin: 0; }
.game-tinytown .tt-pgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; }
.game-tinytown .tt-pz { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px; min-height: 84px; border-radius: 16px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); }
.game-tinytown .tt-pz b { font-size: 1.3rem; }
.game-tinytown .tt-pz.done { border-color: #9ed3c9; background: #f2fbf8; }
.game-tinytown .tt-pz-tray { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 2px; }
.game-tinytown .tt-pz-tray i { font-style: normal; font-weight: 800; font-size: .8rem; margin-right: 4px; color: var(--muted); }
.game-tinytown .tt-head { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.game-tinytown .tt-head > .btn { min-width: 48px; padding: 8px 12px; }
.game-tinytown .tt-head-t { flex: 1; display: flex; flex-direction: column; line-height: 1.25; }
.game-tinytown .tt-head-t b { font-size: 1.15rem; }
.game-tinytown .tt-turnchip { background: var(--pc); color: #fff; border-radius: 12px; padding: 6px 12px; font-weight: 800; white-space: nowrap; }
.game-tinytown .tt-guide { display: flex; align-items: center; gap: 10px; background: #fff3cf; border: 2px solid #e0b94a; border-radius: 14px; padding: 8px 10px 8px 14px; margin-bottom: 8px; min-height: 60px; font-weight: 800; font-size: 1.08rem; }
.game-tinytown .tt-guide-n { background: #e0b94a; color: #3b2a00; border-radius: 8px; padding: 2px 8px; font-size: .85rem; }
.game-tinytown .tt-guide-t { flex: 1; }
.game-tinytown .tt-lay { display: flex; flex-direction: column; gap: 10px; }
.game-tinytown .tt-board { display: flex; justify-content: center; }
.game-tinytown .tt-svg { width: min(92vw, 46vh, 560px); height: auto; display: block; touch-action: manipulation; }
@media (orientation: landscape) and (min-width: 900px) {
  .game-tinytown .tt-lay { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 16px; align-items: start; }
  .game-tinytown .tt-svg { width: min(50vw, calc(100vh - 160px), 620px); }
}
.game-tinytown .tt-cell { cursor: pointer; }
.game-tinytown .tt-cell.fixed > rect:first-child { fill: #c3dcae; }
.td-fx-token.tt-tok { border-radius: 0; box-shadow: none; }
.td-fx-token.tt-tok svg { width: 100%; height: 100%; display: block; }
.game-tinytown .tt-bad { fill: none; stroke: #e4572e; stroke-width: 7; stroke-dasharray: 14 8; animation: tt-blink 1s ease-in-out infinite; }
@keyframes tt-blink { 50% { opacity: .35; } }
.game-tinytown .tt-cell.tt-glow > rect:first-child { stroke: #f2b632; stroke-width: 8; animation: tt-blink 1s ease-in-out infinite; }
.game-tinytown .tt-side { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.game-tinytown .tt-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 8px; }
.game-tinytown .tt-card { display: flex; align-items: center; gap: 8px; text-align: left; padding: 8px 10px; min-height: 58px; border-radius: 14px; border: 3px solid var(--line); background: #fffdf6; color: var(--ink); font-weight: 800; font-size: 1rem; line-height: 1.25; box-shadow: 0 3px 0 var(--line); }
.game-tinytown .tt-card-ic { display: inline-flex; align-items: center; gap: 1px; flex: none; }
.game-tinytown .tt-card-ic b { font-size: .8rem; color: var(--muted); padding: 0 2px; }
.game-tinytown .tt-card-t { flex: 1; }
.game-tinytown .tt-badge { width: 30px; height: 30px; border-radius: 50%; flex: none; display: inline-flex; align-items: center; justify-content: center; font-weight: 900; background: #ece4d5; color: var(--muted); }
.game-tinytown .tt-card.ok { border-color: #8fcfc3; background: #effaf6; box-shadow: 0 3px 0 #8fcfc3; }
.game-tinytown .tt-card.ok .tt-badge { background: var(--leaf); color: #fff; }
.game-tinytown .tt-card.bad { border-color: #f0a07f; background: #fff1ea; box-shadow: 0 3px 0 #f0a07f; }
.game-tinytown .tt-card.bad .tt-badge { background: var(--coral); color: #fff; }
.game-tinytown .tt-card.on { outline: 4px solid var(--coral); }
.game-tinytown .tt-status { min-height: 3.1em; font-weight: 800; font-size: 1.05rem; line-height: 1.35; padding: 6px 12px; border-radius: 12px; background: #fff; border: 2px solid var(--line); display: flex; align-items: center; }
.game-tinytown .tt-status.good { background: #e3f4ef; border-color: #9ed3c9; color: #14584f; }
.game-tinytown .tt-status.ask { background: #fff8e3; border-color: #e7cf8a; }
.game-tinytown .tt-tray { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px; background: #fff; border: 2px solid var(--line); border-radius: 14px; }
.game-tinytown .tt-tp { display: flex; flex-direction: column; align-items: center; width: 76px; min-height: 84px; padding: 4px; border-radius: 14px; border: 3px solid var(--line); background: #f6fbf1; color: var(--ink); box-shadow: 0 3px 0 var(--line); position: relative; }
.game-tinytown .tt-tp.on { border-color: var(--rail); background: #e6f0f3; box-shadow: 0 3px 0 var(--rail); }
.game-tinytown .tt-tp:disabled { opacity: .35; }
.game-tinytown .tt-tp-w { font-size: .78rem; font-weight: 800; }
.game-tinytown .tt-tp-n { position: absolute; top: 2px; right: 6px; font-size: .9rem; }
.game-tinytown .tt-tp.tt-glow, .game-tinytown .tt-glow { animation: tt-glow 1.1s ease-in-out infinite; }
@keyframes tt-glow { 0%,100% { box-shadow: 0 0 0 3px #f2b632, 0 0 14px 4px rgba(242,182,50,.8); } 50% { box-shadow: 0 0 0 6px #f2b632, 0 0 22px 8px rgba(242,182,50,.45); } }
.game-tinytown .tt-ctrl .btn { min-height: 48px; }
.game-tinytown .tt-mk-rules, .game-tinytown .tt-mk-ideas { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px; }
.game-tinytown .tt-x { min-height: 40px; padding: 4px 10px; }
.game-tinytown .tt-build { margin-top: 12px; padding-top: 8px; border-top: 2px dashed var(--line); }
.game-tinytown .tt-build > p { margin: 0; }
.game-tinytown .tt-mk-tray { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 6px 14px; }
.game-tinytown .tt-mk-t { display: flex; align-items: center; gap: 8px; font-weight: 800; }
.game-tinytown .tt-mk-t > span:nth-child(2) { flex: 1; }
.game-tinytown .tt-mk-t .btn { min-height: 44px; min-width: 44px; padding: 4px 10px; }
.game-tinytown .tt-mk-t b { min-width: 22px; text-align: center; }
.game-tinytown .tt-mk-map { display: grid; gap: 4px; max-width: 320px; margin: 10px auto 0; }
.game-tinytown .tt-mk-cell { aspect-ratio: 1; min-height: 44px; border-radius: 8px; border: 2px solid #a9cf92; background: #cde7b6; display: flex; align-items: center; justify-content: center; padding: 0; }
.game-tinytown .tt-mk-cell svg { width: 80%; height: 80%; }
.game-tinytown .tt-mk-result { margin-top: 12px; border-radius: 14px; padding: 12px; }
.game-tinytown .tt-mk-result.good { background: #e3f4ef; }
.game-tinytown .tt-mk-result.bad { background: #fdeae3; }
.game-tinytown .tt-peek { display: flex; justify-content: center; margin-top: 8px; }
.game-tinytown .tt-mine + .tt-mine { border-top: 1px solid var(--line); padding-top: 8px; margin-top: 8px; }
.game-tinytown .tt-guide { flex-wrap: wrap; }
.game-tinytown .tt-qmake { flex-basis: 100%; display: flex; gap: 8px; }
.game-tinytown .tt-qmake .tt-card { flex: 1; max-width: 420px; }
.game-tinytown .tt-guide-end { display: flex; flex-wrap: wrap; gap: 8px; }
@media (orientation: landscape) and (min-width: 900px) {
  .game-tinytown .tt-guide { flex-wrap: nowrap; }
  .game-tinytown .tt-qmake { flex: 0 1 380px; order: 2; }
  .game-tinytown .tt-guide > .btn.ghost { order: 3; }
}
.game-tinytown .tt-guide-end .btn { min-height: 48px; }
.game-tinytown .tt-shelf { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; max-width: 640px; margin: 14px auto 0; text-align: left; color: var(--ink); cursor: pointer; }
.game-tinytown .tt-shelf-t { display: flex; flex-direction: column; }
.game-tinytown .tt-shelf-pics { display: flex; gap: 4px; flex: none; }
.game-tinytown .tt-pz-town svg { display: block; }
.game-tinytown .tt-mk-head { margin-bottom: 4px; }
.game-tinytown .tt-mk-goal { font-size: 1.05rem; margin: 0 0 8px; }
.game-tinytown .tt-steps { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin-bottom: 10px; }
.game-tinytown .tt-stp { min-height: 48px; border-radius: 12px; border: 2px solid var(--line); background: #fff; color: var(--ink); font-weight: 800; padding: 4px; }
.game-tinytown .tt-stp b { display: inline-flex; width: 24px; height: 24px; border-radius: 50%; background: #ece4d5; align-items: center; justify-content: center; font-size: .85rem; }
.game-tinytown .tt-stp.ok b { background: var(--leaf); color: #fff; }
.game-tinytown .tt-stp.on { border-color: var(--rail); background: #e6f0f3; box-shadow: 0 3px 0 var(--rail); }
.game-tinytown .tt-mk-body h3 { margin-top: 0; }
.game-tinytown .tt-mk-nav { margin-top: 10px; align-items: center; }
.game-tinytown .tt-mk-nav .btn { min-height: 48px; }
.game-tinytown .tt-mk-prev { display: flex; justify-content: center; margin-top: 12px; }
.game-tinytown .tt-mk-chosen { display: flex; flex-direction: column; gap: 4px; }
.game-tinytown .tt-mk-warn { margin: 0; padding: 6px 10px; border-radius: 10px; background: #fff1ea; color: #8a2d0e; font-weight: 800; font-size: .95rem; }
.game-tinytown .tt-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.game-tinytown .tt-chip { display: inline-flex; align-items: center; gap: 4px; min-height: 44px; padding: 3px 10px 3px 6px; border-radius: 12px; border: 2px solid var(--line); background: #fff; color: var(--ink); font-weight: 800; font-size: .92rem; }
.game-tinytown .tt-chip.on { border-color: var(--rail); background: #e6f0f3; box-shadow: inset 0 0 0 2px var(--rail); }
.game-tinytown .tt-chip span { display: inline-flex; }
.game-tinytown .tt-bprev { margin-top: 8px; align-items: center; }
.game-tinytown .tt-bprev .tt-card { flex: 1; box-shadow: none; }
.game-tinytown .tt-mk-sum { display: flex; gap: 14px; align-items: center; margin-bottom: 10px; }
.game-tinytown .tt-mk-sumt { flex: 1; min-width: 0; font-weight: 700; }
.game-tinytown .tt-mk-sumt ol { margin: 0 0 6px; padding-left: 22px; }
.game-tinytown .tt-mk-sumt .tt-pz-tray { justify-content: flex-start; }
.game-tinytown .tt-gal { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; }
.game-tinytown .tt-gcard { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; background: #fff; border: 2px solid var(--line); border-radius: 16px; padding: 10px; }
.game-tinytown .tt-gpic { padding: 0; border: 0; background: none; cursor: zoom-in; }
.game-tinytown .tt-gpic svg { display: block; }
.game-tinytown .tt-gcards { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; }
.game-tinytown .tt-gcards > span { display: inline-flex; align-items: center; background: #fffdf6; border: 1px solid var(--line); border-radius: 8px; padding: 1px 3px; }
.game-tinytown .tt-gcards svg { width: 18px; height: 18px; }
.game-tinytown .tt-gcards b { font-size: .7rem; color: var(--muted); }
.game-tinytown .tt-ov { position: fixed; inset: 0; z-index: 70; background: rgba(20, 32, 40, .6); display: flex; align-items: center; justify-content: center; padding: 14px; }
.game-tinytown .tt-ov-in { background: #fffdf6; border-radius: 20px; width: 100%; max-width: 720px; max-height: 100%; overflow-y: auto; padding: 16px 18px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,.3); }
.game-tinytown .tt-ov-in h2 { margin: 0 0 2px; }
.game-tinytown .tt-big { display: flex; justify-content: center; margin: 10px 0; }
.game-tinytown .tt-big svg { width: min(100%, 62vh, 560px); height: auto; }
.game-tinytown .tt-big-s svg { width: min(100%, 30vh, 300px); }
.game-tinytown .tt-bigcards { list-style: none; padding: 0; margin: 0 0 6px; font-weight: 800; }
.game-tinytown .tt-names { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 6px 0; }
.game-tinytown .tt-name { min-height: 48px; padding: 6px 14px; border-radius: 14px; border: 2px solid var(--line); background: #fff; font-weight: 800; color: var(--ink); font-size: 1.05rem; }
.game-tinytown .tt-name.on { border-color: var(--leaf); background: #e3f4ef; box-shadow: inset 0 0 0 2px var(--leaf); }
.game-tinytown .kb { max-width: 620px; margin: 8px auto 0; }
.game-tinytown .kb-out { min-height: 50px; border: 3px solid var(--line); border-radius: 14px; background: #fff; font-size: 1.3rem; font-weight: 800; padding: 6px 14px; margin-bottom: 6px; text-align: center; }
.game-tinytown .kb-row { display: flex; gap: 5px; justify-content: center; margin-top: 5px; }
.game-tinytown .kb-row button { flex: 1 1 0; max-width: 54px; min-height: 48px; border-radius: 10px; border: 2px solid var(--line); background: #fff; font-weight: 800; font-size: 1.1rem; box-shadow: 0 2px 0 var(--line); padding: 0; color: var(--ink); }
.game-tinytown .kb-row button.w { max-width: 200px; flex-grow: 4; font-size: .95rem; }
.game-tinytown .kb-row button.m { max-width: 90px; flex-grow: 1.6; font-size: .95rem; }
@media (max-width: 520px) {
  .game-tinytown .tt-steps { gap: 3px; }
  .game-tinytown .tt-stp { font-size: .78rem; padding: 2px; }
  .game-tinytown .tt-gal { grid-template-columns: 1fr 1fr; }
  .game-tinytown .tt-gpic svg { width: 130px; height: 130px; }
  .game-tinytown .kb-row { gap: 3px; }
  .game-tinytown .kb-row button { min-height: 44px; font-size: 1rem; }
  .game-tinytown .tt-shelf-pics svg:nth-child(n+3) { display: none; }
}
@media (max-width: 520px) {
  .game-tinytown .tt-svg { width: min(88vw, 34vh); }
  .game-tinytown .tt-tp { width: 60px; min-height: 68px; }
  .game-tinytown .tt-lay, .game-tinytown .tt-side { gap: 6px; }
  .game-tinytown .tt-head { margin-bottom: 6px; }
  .game-tinytown .tt-tp svg { width: 32px; height: 32px; }
  .game-tinytown .tt-card { font-size: .9rem; min-height: 44px; padding: 5px 8px; }
  .game-tinytown .tt-cards { grid-template-columns: 1fr; gap: 6px; }
  .game-tinytown .tt-status { font-size: .95rem; min-height: 2.6em; padding: 4px 10px; }
  .game-tinytown .tt-guide { font-size: .95rem; min-height: 0; padding: 6px 8px 6px 10px; gap: 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .game-tinytown .tt-glow, .game-tinytown .tt-tp.tt-glow { animation: none; box-shadow: 0 0 0 5px #f2b632, 0 0 16px 6px rgba(242,182,50,.7); }
  .game-tinytown .tt-cell.tt-glow > rect:first-child, .game-tinytown .tt-bad { animation: none; }
}`;
    document.head.appendChild(TD.h('style', { id: 'css-' + ID }, css));
  }
})();
