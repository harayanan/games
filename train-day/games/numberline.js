// games/numberline.js — Number Line. Everyone sees a number; each player marks it on a ruler in secret;
// then all marks are shown with the true spot. Positions are stored as whole steps of 1/1000 of the line,
// and distances are compared exactly as fractions.
(function () {
  'use strict';

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const R = (n, d) => { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
  const M = '−';
  const ri = (a, b) => a + TD.rand(b - a + 1);
  const terminates = (d) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
  const sgn = (x) => (x < 0 ? M : '');
  function decExact(r) {
    let k = 0; while (k < 8 && (r.d / gcd(r.d, Math.pow(10, k))) !== 1) k++;
    let s = String(Math.round(Math.abs(r.n) * Math.pow(10, k) / r.d)).padStart(k + 1, '0');
    if (k) s = s.slice(0, -k) + '.' + s.slice(-k);
    return sgn(r.n) + s;
  }
  const decStr = (r) => (terminates(r.d) ? decExact(r) : '≈ ' + sgn(r.n) + (Math.abs(r.n) / r.d).toFixed(3).replace(/0+$/, ''));
  const fracStr = (r) => sgn(r.n) + Math.abs(r.n) + '/' + r.d;
  const mixedStr = (r) => { const w = Math.floor(Math.abs(r.n) / r.d), rem = Math.abs(r.n) % r.d; return sgn(r.n) + w + (rem ? ' ' + rem + '/' + r.d : ''); };
  const pctStr = (r) => { const p = R(r.n * 100, r.d); return (p.d === 1 || terminates(p.d) ? decExact(p) : '≈ ' + sgn(p.n) + (Math.abs(p.n) / p.d).toFixed(1)) + '%'; };
  const intStr = (n) => sgn(n) + Math.abs(n);

  // HTML for the number card
  const fracH = (a, b) => `<span class="nl-fr"><i>${a}</i><i>${b}</i></span>`;
  function showH(v, kind, disp) {
    const s = v.n < 0 ? M : '';
    if (kind === 'frac' && disp) return s + fracH(disp[0], disp[1]);
    if (kind === 'frac') return s + fracH(Math.abs(v.n), v.d);
    if (kind === 'mixed') { const w = Math.floor(Math.abs(v.n) / v.d), rem = Math.abs(v.n) % v.d; return s + w + ' ' + fracH(rem, v.d); }
    if (kind === 'pct') return pctStr(v);
    if (kind === 'int') return intStr(v.n);
    return decExact(v);
  }
  const showText = (v, kind) => (kind === 'frac' ? fracStr(v) : kind === 'mixed' ? mixedStr(v) : kind === 'pct' ? pctStr(v) : kind === 'int' ? intStr(v.n) : decExact(v));

  // Line types: [lo, hi], tick step and label step (as fractions) for the full scale shown after the reveal.
  const LINES = {
    unit: { lo: 0, hi: 1, tick: R(1, 20), label: R(1, 10) },
    hundred: { lo: 0, hi: 100, tick: R(5), label: R(10) },
    thousand: { lo: 0, hi: 1000, tick: R(50), label: R(100) },
    ten: { lo: -10, hi: 10, tick: R(1), label: R(2) },
    two: { lo: 0, hi: 2, tick: R(1, 10), label: R(1, 2) },
    pm1: { lo: -1, hi: 1, tick: R(1, 10), label: R(1, 2) },
    unitA: { lo: 0, hi: 1, tick: R(1, 20), label: R(1, 10) },
    tenA: { lo: 0, hi: 10, tick: R(1, 2), label: R(1) },
  };
  const LEVEL_LINES = { medium: ['unit', 'hundred', 'thousand', 'unit', 'hundred', 'thousand'], advanced: ['ten', 'two', 'pm1', 'unitA', 'tenA'] };

  const pickOne = (a) => TD.pick(a);
  // Each returns { v, kind }
  const GEN = {
    unit() {
      const f = ri(0, 2);
      if (f === 0) { const v = pickOne([R(1, 2), R(1, 4), R(3, 4)]); return { v, kind: pickOne(['frac', 'dec']) }; }
      if (f === 1) { let k; do { k = ri(1, 9); } while (k === 5); return { v: R(k, 10), kind: pickOne(['frac', 'dec']), disp: [k, 10] }; }
      return { v: pickOne([R(1, 4), R(3, 4), R(1, 2), R(1, 10), R(9, 10), R(3, 10), R(7, 10)]), kind: 'dec' };
    },
    hundred() { let k; do { k = ri(3, 97); } while (k === 50); return { v: R(k), kind: 'int' }; },
    thousand() { let k; do { k = Math.random() < 0.5 ? ri(1, 99) * 10 : ri(12, 988); } while (k === 500); return { v: R(k), kind: 'int' }; },
    ten() {
      const f = ri(0, 2);
      if (f === 0) { let k; do { k = ri(-9, 9); } while (!k); return { v: R(k), kind: 'int' }; }
      if (f === 1) { const k = ri(-19, 19) | 1; return { v: R(k, 2), kind: 'dec' }; }
      let k; do { k = ri(-39, 39); } while (k % 2 === 0); return { v: R(k, 4), kind: 'dec' };
    },
    two() {
      const f = ri(0, 3);
      if (f === 0) { const d = pickOne([3, 4, 5, 8]); let t; do { t = ri(1, d - 1); } while (gcd(t, d) !== 1); return { v: R(d + t, d), kind: 'mixed' }; }
      if (f === 1) { const d = pickOne([3, 4, 5]); let t; do { t = ri(d + 1, 2 * d - 1); } while (gcd(t, d) !== 1); return { v: R(t, d), kind: 'frac' }; }
      if (f === 2) { let k; do { k = ri(5, 195); } while (k % 10 === 0); return { v: R(k, 100), kind: 'dec' }; }
      return { v: R(pickOne([110, 120, 125, 140, 150, 160, 175, 180, 30, 45, 60, 85]), 100), kind: 'pct' };
    },
    pm1() {
      const f = ri(0, 2);
      if (f === 0) { let k; do { k = ri(-9, 9); } while (!k || k === 5 || k === -5); return { v: R(k, 10), kind: 'dec' }; }
      if (f === 1) { const d = pickOne([3, 4, 5]); let t; do { t = ri(1, d - 1); } while (gcd(t, d) !== 1); return { v: R(Math.random() < 0.7 ? -t : t, d), kind: 'frac' }; }
      let k; do { k = ri(-95, 95); } while (k % 5 !== 0 || k % 10 === 0); return { v: R(k, 100), kind: 'dec' };
    },
    unitA() {
      const f = ri(0, 3);
      if (f === 0) { let k; do { k = ri(3, 97); } while (k % 10 === 0 || k === 25 || k === 75); return { v: R(k, 100), kind: 'pct' }; }
      if (f === 1) { let k; do { k = ri(1, 99); } while (k % 10 === 0); return { v: R(k, 100), kind: 'dec' }; }
      if (f === 2) return { v: pickOne([R(1, 3), R(2, 3), R(1, 8), R(3, 8), R(5, 8), R(7, 8), R(1, 6), R(5, 6), R(2, 5), R(3, 5), R(7, 20), R(9, 20)]), kind: 'frac' };
      return { v: R(ri(1, 9), 100), kind: 'dec' }; // 0.01 to 0.09
    },
    tenA() {
      const f = ri(0, 2);
      if (f === 0) { const d = pickOne([2, 3, 4, 5]); let t; do { t = ri(d + 1, 10 * d - 1); } while (gcd(t, d) !== 1); return { v: R(t, d), kind: 'frac' }; }
      if (f === 1) { const d = pickOne([3, 4, 5]), w = ri(1, 9); let t; do { t = ri(1, d - 1); } while (gcd(t, d) !== 1); return { v: R(w * d + t, d), kind: 'mixed' }; }
      let k; do { k = ri(11, 989); } while (k % 100 === 0); return { v: R(k, 100), kind: 'dec' };
    },
  };

  function makeItem(type) {
    const L = LINES[type];
    for (let t = 0; t < 50; t++) {
      const it = GEN[type]();
      const x = it.v.n / it.v.d;
      if (x > L.lo && x < L.hi) return Object.assign({ type }, it);
    }
    return { type, v: R(L.lo + L.hi, 2), kind: 'dec' };
  }

  // Exact geometry. Position k is an integer 0..1000 along the line.
  // True position K = 1000 (v - lo) / (hi - lo) = num / den.
  function truePos(item) {
    const L = LINES[item.type];
    return { num: 1000 * (item.v.n - L.lo * item.v.d), den: item.v.d * (L.hi - L.lo) };
  }
  const TOL = 10; // within 1% of the line counts as spot on
  const WIDE = 30; // the handicap zone for player 1: within 3% of the line
  // tols (optional): each player's spot-on zone in thousandths of the line; default TOL for everyone.
  function scoreMarks(item, ks, tols) {
    const T = truePos(item);
    const off = ks.map((k) => Math.abs(k * T.den - T.num)); // distance in units, times den (exact integers)
    const min = Math.min(...off);
    const pts = off.map((o, i) => (o <= ((tols && tols[i]) || TOL) * T.den ? 3 : o === min ? 2 : 0));
    return { off, den: T.den, pts };
  }

  function ways(item) {
    const v = item.v, out = [];
    if (v.d === 1) {
      const n = v.n;
      if (item.type === 'hundred' || item.type === 'thousand') {
        const parts = []; const hu = Math.floor(n / 100), te = Math.floor((n % 100) / 10), on = n % 10;
        if (hu) parts.push(hu + ' hundred' + (hu > 1 ? 's' : ''));
        if (te) parts.push(te + ' ten' + (te > 1 ? 's' : ''));
        if (on) parts.push(on + ' one' + (on > 1 ? 's' : ''));
        out.push(n + ' = ' + parts.join(' + '));
        const L = LINES[item.type];
        out.push(n + ' is ' + pctStr(R(n - L.lo, L.hi - L.lo)) + ' of the way along this line');
      } else {
        out.push(n < 0 ? intStr(n) + ' is ' + -n + ' below zero' : n + ' is ' + n + ' above zero');
        out.push(intStr(n) + ' is ' + (n + 10) + ' more than ' + M + '10');
      }
      return out;
    }
    let forms = [];
    if (item.disp && item.disp[1] !== v.d) forms.push(item.disp[0] + '/' + item.disp[1]);
    forms.push(fracStr(v));
    if (Math.abs(v.n) > v.d) forms.push(mixedStr(v));
    forms.push(decStr(v));
    const L = LINES[item.type];
    // A percent helps on a 0 to 1 ruler (or when the number was a percent); 166.7% does not help on a 0 to 2 ruler.
    if (item.kind === 'pct' || (L.lo === 0 && L.hi === 1)) forms.push(pctStr(v));
    // the form that was shown goes first
    const shown = item.disp && item.kind === 'frac' ? item.disp[0] + '/' + item.disp[1] : showText(v, item.kind);
    forms = [shown].concat(forms.filter((x) => x !== shown));
    out.push(forms.join(' = ').replace(/= ≈/g, '≈'));
    if ((item.kind === 'frac' || item.kind === 'mixed') && L.lo === 0 && L.hi === 2) {
      const way = R(v.n - L.lo * v.d, v.d * (L.hi - L.lo));
      out.push(shown + ' is ' + (way.n * 2 === way.d ? 'halfway' : fracStr(way) + ' of the way') + ' along this line.');
    }
    const fp = fracParts(item);
    if (fp) out.push(fp.text);
    const x = v.n / v.d, lo = Math.floor(x), hi = lo + 1;
    if (!fp && (Math.abs(x) >= 1 || x < 0)) out.push('It is between ' + intStr(lo) + ' and ' + intStr(hi) + '.');
    return out;
  }

  // Equal parts for a fraction: { parts: [[k0, k1, shaded]], text } with every part 1/d long, or null when there
  // would be too many to count (more than 40) or the number is not a fraction.
  function fracParts(item) {
    if (item.kind !== 'frac' && item.kind !== 'mixed') return null;
    const L = LINES[item.type], v = item.v, d = item.disp ? item.disp[1] : v.d, span = L.hi - L.lo, n = span * d;
    if (n > 40 || d < 2) return null;
    const num = item.disp ? item.disp[0] * Math.sign(v.n || 1) : v.n * d / v.d; // the number in d-ths (whole)
    if (!Number.isInteger(num)) return null;
    const zero = -L.lo * d; // index of the part boundary at 0
    const parts = [];
    for (let i = 0; i < n; i++) {
      const shaded = num >= 0 ? i >= zero && i < zero + num : i < zero && i >= zero + num;
      parts.push([1000 * i / n, 1000 * (i + 1) / n, shaded]);
    }
    const a = Math.abs(num), whole = L.lo === 0 && L.hi === 1 ? 'the line' : 'each 1';
    const text = (item.disp ? item.disp[0] + '/' + item.disp[1] : showText(v, item.kind)) + ': split ' + whole + ' into ' + d + ' equal parts and count ' + a + (num < 0 ? ' back from 0.' : ' from 0.');
    return { parts, text, d };
  }

  // Tick positions for a line (k units) with labels.
  function scale(type) {
    const L = LINES[type], ticks = [];
    const span = L.hi - L.lo;
    const step = L.tick, lab = L.label;
    // k = 1000 * i * step / span
    const nSteps = span * step.d / step.n;
    for (let i = 0; i <= nSteps; i++) {
      const val = R(L.lo * step.d + i * step.n, step.d);
      const k = 1000 * i * step.n / (step.d * span);
      const q = R(val.n * lab.d, val.d * lab.n); // val / labelStep
      const isLab = q.d === 1;
      let text = null;
      if (isLab) text = val.d === 1 ? intStr(val.n) : decExact(val);
      ticks.push({ k, text, major: isLab, q: isLab ? q.n : null });
    }
    return ticks;
  }

  const NS = 'http://www.w3.org/2000/svg';
  // W is the drawing width. Phones use a narrower drawing so labels and pins stay big enough to read and tap.
  let W = 1000, X0 = 50, X1 = 950;
  const kx = (k) => X0 + (X1 - X0) * k / 1000;
  const setWidth = () => { W = window.innerWidth < 600 ? 520 : 1000; X0 = W * 0.05; X1 = W * 0.95; };
  const sx = (x) => (x * W / 1000).toFixed(1);
  function svgEl(tag, attrs) { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); return e; }

  // Builds the ruler. Returns { svg, layer, setMark(k, color, label), kFromEvent(e) }
  function ruler(type, full, quarters) {
    const L = LINES[type];
    setWidth();
    const svg = svgEl('svg', { viewBox: full ? `0 -50 ${W} 302` : `0 0 ${W} 250`, class: 'nl-svg' });
    svg.innerHTML = `<defs>
      <linearGradient id="nlwood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f0cf96"/><stop offset=".55" stop-color="#ddb174"/><stop offset="1" stop-color="#c4914f"/></linearGradient>
      <linearGradient id="nlgrain" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="nlshadow" x="-5%" y="-20%" width="110%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#5a3d1a" flood-opacity=".35"/></filter>
    </defs>
    <rect x="6" y="120" width="${W - 12}" height="96" rx="14" fill="url(#nlwood)" filter="url(#nlshadow)"/>
    <path d="M${sx(30)} 150 C ${sx(200)} 140, ${sx(380)} 160, ${sx(560)} 148 S ${sx(860)} 140, ${sx(970)} 152" stroke="#b07d40" stroke-opacity=".35" stroke-width="3" fill="none"/>
    <path d="M${sx(30)} 188 C ${sx(240)} 196, ${sx(420)} 178, ${sx(640)} 190 S ${sx(880)} 198, ${sx(970)} 186" stroke="#b07d40" stroke-opacity=".3" stroke-width="2" fill="none"/>
    <rect x="6" y="120" width="${W - 12}" height="30" rx="12" fill="url(#nlgrain)"/>
    <line x1="${X0}" y1="120" x2="${X1}" y2="120" stroke="#5a3d1a" stroke-width="5" stroke-linecap="round"/>`;
    const ticks = svgEl('g', { class: 'nl-ticks' });
    // End labels: where they sit and how wide they are (bold digits are about 0.7 of the font size each).
    const narrow = W < 1000;
    const ends = [[0, L.lo], [1000, L.hi]].map(([k, v]) => {
      const text = intStr(v), edge = narrow || text.length > 2, w = text.length * 0.7 * 34;
      const x = edge ? (k ? W - 14 : 14) : kx(k);
      const a = edge ? (k ? 'end' : 'start') : 'middle';
      const x0 = a === 'start' ? x : a === 'end' ? x - w : x - w / 2;
      return { k, text, x, a, x0, x1: x0 + w };
    });
    if (full) {
      const all = scale(type);
      const inner = all.filter((t) => t.text != null && t.k > 0 && t.k < 1000);
      // On a phone, label every second number when there are many, so the labels stay big enough to read.
      const thin = narrow && inner.length > 5;
      const fs = narrow ? 27 : 24;
      for (const t of all) {
        ticks.appendChild(svgEl('line', { x1: kx(t.k), y1: 120, x2: kx(t.k), y2: t.major ? 152 : 138, stroke: '#5a3d1a', 'stroke-width': t.major ? 3 : 2 }));
        if (t.text == null || t.k <= 0 || t.k >= 1000) continue;
        if (thin && t.q % 2 !== 0) continue;
        const x = kx(t.k), w = t.text.length * 0.66 * fs;
        if (ends.some((e) => x + w / 2 > e.x0 - 10 && x - w / 2 < e.x1 + 10)) continue; // would touch an end label
        const tx = svgEl('text', { x, y: 184, class: 'nl-lab sm' }); tx.textContent = t.text; ticks.appendChild(tx);
      }
      ticks.setAttribute('class', 'nl-ticks nl-fade');
    } else {
      ticks.appendChild(svgEl('line', { x1: kx(500), y1: 120, x2: kx(500), y2: 146, stroke: '#5a3d1a', 'stroke-width': 3 }));
      // R4 aid: quarter ticks, shown only to the players the family picked
      if (quarters) [250, 750].forEach((q) => ticks.appendChild(svgEl('line', { x1: kx(q), y1: 120, x2: kx(q), y2: 138, stroke: '#5a3d1a', 'stroke-width': 2.5, class: 'nl-q' })));
    }
    svg.appendChild(ticks);
    for (const e of ends) {
      svg.appendChild(svgEl('line', { x1: kx(e.k), y1: 112, x2: kx(e.k), y2: 160, stroke: '#5a3d1a', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      const tx = svgEl('text', { x: e.x, y: 204, class: 'nl-lab', 'text-anchor': e.a }); tx.textContent = e.text; svg.appendChild(tx); // long labels hug the ends
    }
    if (W < 1000) svg.classList.add('narrow');
    const layer = svgEl('g', {});
    svg.appendChild(layer);
    const kFromEvent = (e) => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      return Math.max(0, Math.min(1000, Math.round((p.x - X0) / (X1 - X0) * 1000)));
    };
    return { svg, layer, kFromEvent };
  }

  function pin(k, color, label, headY, cls) {
    const g = svgEl('g', { class: 'nl-pin' + (cls ? ' ' + cls : '') });
    const x = kx(k);
    g.appendChild(svgEl('line', { x1: x, y1: headY + 18, x2: x, y2: 120, stroke: color, 'stroke-width': 5 }));
    g.appendChild(svgEl('path', { d: `M${x} 124 l-9 -16 h18 z`, fill: color }));
    g.appendChild(svgEl('circle', { cx: x, cy: headY, r: 24, fill: color, stroke: '#fff', 'stroke-width': 4 }));
    g.appendChild(svgEl('circle', { cx: x - 8, cy: headY - 8, r: 7, fill: '#fff', 'fill-opacity': '.35' }));
    const t = svgEl('text', { x, y: headY + (label.length > 1 ? 8 : 9), class: 'nl-pinlab' + (label.length > 1 ? ' two' : '') }); t.textContent = label; g.appendChild(t);
    return g;
  }
  // Pin letters: the first letter of the name, or the first two when two names start the same (Appa, Amma).
  function pinTag(players, p) {
    const f = (q) => q.name.trim().charAt(0).toUpperCase();
    const clash = players.some((q) => q !== p && f(q) === f(p));
    return clash ? f(p) + p.name.trim().charAt(1).toLowerCase() : f(p);
  }
  function star(x, y) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 28, a = Math.PI / 5 * i - Math.PI / 2; pts.push((x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1)); }
    return svgEl('polygon', { points: pts.join(' '), fill: '#f2b632', stroke: '#8a6100', 'stroke-width': 3, 'stroke-linejoin': 'round' });
  }

  const CSS = `
.game-numberline .nl-meta { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.game-numberline .nl-tag { position: relative; margin: 6px auto 14px; width: max-content; max-width: 100%; min-width: 200px; background: linear-gradient(#fffaf0, #f5e8cc);
  border: 3px solid #b9860f; border-radius: 18px 18px 18px 18px; padding: 14px 34px; text-align: center; box-shadow: 0 6px 0 #b9860f, 0 10px 18px rgba(0,0,0,.1);
  animation: nl-swing .6s cubic-bezier(.3,1.5,.5,1); transform-origin: 50% -20px; }
.game-numberline .nl-tag .lbl { font-size: .8rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: #8a6100; }
.game-numberline .nl-num { font-size: 3rem; font-weight: 900; line-height: 1.1; color: var(--ink); font-variant-numeric: tabular-nums; }
@keyframes nl-swing { 0% { transform: rotate(-8deg); } 60% { transform: rotate(3deg); } 100% { transform: none; } }
.game-numberline .nl-fr { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; line-height: 1; font-size: .78em; margin: 0 2px; }
.game-numberline .nl-fr i { font-style: normal; padding: 0 4px; }
.game-numberline .nl-fr i:first-child { border-bottom: 4px solid currentColor; }
.game-numberline .nl-svg { display: block; width: 100%; max-width: 940px; margin: 0 auto; height: auto; touch-action: none; -webkit-user-select: none; user-select: none; }
.game-numberline .nl-svg.live { cursor: crosshair; }
.game-numberline .nl-lab { font: 800 34px var(--font); fill: #3b2a12; }
.game-numberline .nl-lab.sm { text-anchor: middle; }
.game-numberline .nl-lab.sm { font-size: 24px; fill: #5a3d1a; }
.game-numberline .nl-svg.narrow .nl-lab.sm { font-size: 27px; }
.game-numberline .nl-lab.sm { paint-order: stroke; stroke: #e0b77c; stroke-width: 4px; stroke-linejoin: round; }
.game-numberline .nl-pinlab { font: 900 26px var(--font); fill: #fff; text-anchor: middle; pointer-events: none; }
.game-numberline .nl-pinlab.two { font-size: 21px; }
.game-numberline .nl-pin { animation: nl-drop .45s cubic-bezier(.3,1.5,.5,1) both; }
.game-numberline .nl-pin.live { animation: none; }
@keyframes nl-drop { from { transform: translateY(-80px); opacity: 0; } to { transform: none; opacity: 1; } }
.game-numberline .nl-true { animation: nl-pop .5s cubic-bezier(.3,1.6,.5,1) both; transform-box: fill-box; transform-origin: center; }
@keyframes nl-pop { from { transform: scale(0); } to { transform: scale(1); } }
.game-numberline .nl-gap { stroke-dasharray: 8 6; animation: nl-fadein .4s ease-out both; }
.game-numberline .nl-fade { animation: nl-fadein .6s ease-out both; }
@keyframes nl-fadein { from { opacity: 0; } to { opacity: 1; } }
.game-numberline .nl-ctrl { display: flex; justify-content: center; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
.game-numberline .nl-nudge { min-width: 64px; }
.game-numberline .nl-help { text-align: center; color: var(--muted); font-weight: 700; margin-top: 4px; min-height: 1.5em; }
.game-numberline .nl-res { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.game-numberline .nl-pr { display: grid; grid-template-columns: 1fr auto auto; gap: 10px; align-items: center; background: #fff; border-left: 8px solid var(--pc);
  border-radius: 12px; padding: 8px 14px; box-shadow: 0 2px 0 var(--line); font-weight: 800; animation: nl-fadein .4s ease-out both; }
.game-numberline .nl-pr .d { color: var(--muted); font-weight: 700; font-size: .92rem; }
.game-numberline .nl-pr .pts { background: var(--pc); color: #fff; border-radius: 99px; padding: 2px 12px; }
.game-numberline .nl-pr .pts.zero { background: #ddd5c6; color: var(--ink); }
.game-numberline .nl-ways { margin-top: 12px; }
.game-numberline .nl-ways .big { font-size: 1.35rem; font-weight: 900; }
@media (min-width: 900px) and (min-aspect-ratio: 1/1) {
  .game-numberline .nl-after { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; align-items: start; max-width: 1000px; margin: 0 auto; }
  .game-numberline .nl-after .nl-ways { margin-top: 0; }
  .game-numberline .nl-after .nl-res { margin-top: 8px; }
  .game-numberline .nl-after .nl-help { font-size: .9rem; }
  .game-numberline .nl-after .nl-pr { padding: 6px 12px; }
  .game-numberline .nl-tag { margin: 2px auto 8px; padding: 10px 30px; }
  .game-numberline .nl-num { font-size: 2.5rem; }
  .game-numberline .nl-svg { max-width: 880px; }
}
@media (max-width: 520px) {
  .game-numberline .nl-num { font-size: 2.3rem; }
  .game-numberline .nl-tag { padding: 10px 22px; }
  .game-numberline .nl-pr { grid-template-columns: 1fr auto; }
  .game-numberline .nl-pr .d { grid-column: 1 / -1; grid-row: 2; font-size: .85rem; }
  .game-numberline .nl-pr { padding: 6px 12px; gap: 2px 10px; }
  .game-numberline .nl-ways { padding: 10px 12px; }
  .game-numberline .nl-ways .big { font-size: 1.15rem; }
}
.game-numberline .nl-pr .pts i { font-style: normal; }
.game-numberline .nl-aid { margin-top: 4px; }
.game-numberline .nl-final { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; max-width: 460px; margin: 12px auto 0; }
.game-numberline .nl-final li { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; align-items: center; background: #fff; border-left: 8px solid var(--pc);
  border-radius: 12px; padding: 8px 14px; box-shadow: 0 2px 0 var(--line); text-align: left; }
.game-numberline .nl-final li b { color: var(--pc); font-size: 1.1rem; }
.game-numberline .nl-final li .pts { font-weight: 900; font-size: 1.1rem; }
.game-numberline .nl-final li .why { grid-column: 1 / -1; color: var(--muted); font-weight: 700; font-size: .92rem; }
.rd-numberline { display: block; width: 100%; max-width: 440px; height: auto; margin: 8px 0; }
.rd-numberline text { font-family: var(--font); font-weight: 800; }
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-numberline *, .game-numberline *::before, .game-numberline *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
/* level badge (same look in every maths game) */
.game-numberline .lvl { display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px 3px 9px; border-radius: 999px; font-size: .82rem; font-weight: 800; white-space: nowrap; line-height: 1.5; }
.game-numberline .lvl.medium { background: #fbeccd; color: #6b4a00; }
.game-numberline .lvl.advanced { background: var(--rail); color: #fff; }
.game-numberline .lvl i { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
.game-numberline .lvl i b { width: 4px; border-radius: 1px; background: currentColor; opacity: .3; }
.game-numberline .lvl i b:nth-child(1) { height: 5px; } .game-numberline .lvl i b:nth-child(2) { height: 8px; } .game-numberline .lvl i b:nth-child(3) { height: 12px; }
.game-numberline .lvl.medium i b:nth-child(-n+2), .game-numberline .lvl.advanced i b { opacity: 1; }
`;

  const COACH = [
    'Where is halfway along this line? Is your number more or less than that?',
    'Is the number nearer the start or the end of the line?',
    'Split the line into quarters in your head. Which quarter is your number in?',
    'For a fraction: how many equal pieces does the line need? How many do you count?',
    'Is the number more than 1 or less than 1? More than 0 or less than 0?',
    'Can you write the number another way that is easier to picture?',
  ];

  // Rules diagram: 0 to 1 line, target 3/4, two marks
  const RD = (() => {
    const x = (f) => 30 + 380 * f;
    return `<svg class="rd-numberline" viewBox="0 0 440 170" role="img" aria-label="A line from 0 to 1 with marks near three quarters">
      <rect x="14" y="82" width="412" height="46" rx="8" fill="#e2b777"/>
      <line x1="30" y1="82" x2="410" y2="82" stroke="#5a3d1a" stroke-width="3"/>
      <line x1="30" y1="76" x2="30" y2="104" stroke="#5a3d1a" stroke-width="3"/><line x1="410" y1="76" x2="410" y2="104" stroke="#5a3d1a" stroke-width="3"/>
      <line x1="220" y1="82" x2="220" y2="98" stroke="#5a3d1a" stroke-width="2"/>
      <text x="30" y="120" text-anchor="middle" font-size="16" fill="#3b2a12">0</text><text x="410" y="120" text-anchor="middle" font-size="16" fill="#3b2a12">1</text>
      <text x="220" y="22" text-anchor="middle" font-size="19" fill="#23303a">The number: 3/4</text>
      <line x1="${x(0.74)}" y1="44" x2="${x(0.74)}" y2="82" stroke="#e4572e" stroke-width="3"/><circle cx="${x(0.74)}" cy="44" r="11" fill="#e4572e"/><text x="${x(0.74)}" y="49" text-anchor="middle" font-size="13" fill="#fff">S</text>
      <line x1="${x(0.62)}" y1="58" x2="${x(0.62)}" y2="82" stroke="#2a9d8f" stroke-width="3"/><circle cx="${x(0.62)}" cy="58" r="11" fill="#2a9d8f"/><text x="${x(0.62)}" y="63" text-anchor="middle" font-size="13" fill="#fff">A</text>
      <polygon points="${x(0.75)},66 ${x(0.75) + 4},76 ${x(0.75) + 12},76 ${x(0.75) + 6},82 ${x(0.75) + 8},92 ${x(0.75)},86 ${x(0.75) - 8},92 ${x(0.75) - 6},82 ${x(0.75) - 12},76 ${x(0.75) - 4},76" fill="#f2b632" stroke="#8a6100" stroke-width="1.5"/>
      <text x="20" y="150" font-size="16" fill="#e4572e">Shakti: 0.01 away, spot on: 3 points</text>
      <text x="20" y="168" font-size="16" fill="#2a9d8f">Appa: 0.13 away: 0 points</text>
    </svg>`;
  })();

  TD.register({
    id: 'numberline',
    title: 'Number Line',
    icon: '📏',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    skills: ['numbers', 'observation'],
    blurb: 'Everyone marks the same number on a ruler in secret. Then see whose mark is closest.',
    coach: COACH,
    debrief: [
      'Which number was hardest to place? Why?',
      'How did you find halfway, or a quarter, on the line?',
      'Which way of writing a number (fraction, decimal, percent) is easiest for you to picture?',
      'Did anyone use a trick for negative numbers? Share it.',
    ],
    rules: `
      <h3>Goal</h3>
      <p class="goal">Put your mark on the ruler as close to the number as you can.</p>
      <h3>Setting up</h3>
      <p>You need the iPad and 2 or 3 players. Type your names, pick a level and the number of rounds.</p>
      <ul>
        <li><b>Medium</b>: rulers from 0 to 1, 0 to 100 and 0 to 1000.</li>
        <li><b>Advanced</b>: rulers with negative numbers, fractions, decimals and percents.</li>
      </ul>
      <h3>Each round</h3>
      <ol>
        <li>Everyone reads the number on the gold tag.</li>
        <li>Pass the iPad to the first player. The others look away.</li>
        <li>Tap the ruler where the number belongs. Drag, or use ◀ ▶ for tiny steps.</li>
        <li>Tap <b>Lock it in</b> and pass the iPad on.</li>
        <li>When all have marked, put the iPad in the middle. A gold star shows the right spot.</li>
      </ol>
      <p>Points: very close (<b>spot on</b>) scores 3 🎯. If nobody is spot on, the closest player scores 2 📍.</p>
      <p>First time? Tap <b>Show me how</b> on the setup screen for one guided turn.</p>
      <h3>How to win</h3>
      <p class="win">After the last round, the most points wins.</p>
      <h3>Example</h3>
      ${RD}
      <p>The number is 3/4. The ruler goes from 0 to 1.</p>
      <p>Halfway is 1/2. Halfway from 1/2 to 1 is 3/4.</p>
      <p>Shakti marks 0.74. She is 0.01 away. That is spot on: 3 points.</p>
      <p>Appa marks 0.62. He is 0.13 away. He scores 0.</p>
      <hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">
      <h3>Tips</h3>
      <ul>
        <li>Find halfway first. Halfway again gives you quarters.</li>
        <li>Write the number another way. 75% is 3/4, and 3/4 is 0.75.</li>
        <li>On a ruler from −10 to 10, zero is in the middle.</li>
      </ul>
      <h3>Head starts</h3>
      <p>On the setup screen, under <b>Spot-on zone</b>, tap the child's name.</p>
      <p>Her spot-on zone is 3 times wider in every round. The iPad draws it as a dashed band in her colour.</p>
      <p>Before each round, tap <b>Quarter ticks for</b> until it shows the child's name. Her ruler then shows ¼ and ¾.</p>
      <p>Another idea: the adult may not use the ◀ ▶ buttons.</p>
      <h3>The maths inside</h3>
      <p>A ruler shows how big numbers are next to each other.</p>
      <p>Fractions, decimals and percents are three ways to write one amount. After each round, the iPad shows the number written several ways.</p>
      <p><b>Spot on</b> means within 1% of the ruler's length. On a 0 to 100 ruler, that is 1 either side.</p>
      <h3>Did you know?</h3>
      <p>Children who place numbers well on a line often do well in other maths too.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Before the star appears, everyone says how they found their spot.</li>
        <li>Make your own ruler on paper, like 0 to 24 for the hours in a day.</li>
      </ul>`,
    _test: { R, makeItem, truePos, scoreMarks, ways, scale, LINES, LEVEL_LINES, TOL, WIDE },

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-numberline')) document.head.appendChild(h('style', { id: 'css-numberline' }, CSS));
      const SAVE = 'numberline:game';
      let level = TD.store.get('numberline:level', 'medium');
      let rounds = TD.store.get('numberline:rounds', 6);
      // Head start: the seat whose name gets a spot-on zone 3 times wider (-1 nobody). The game keeps the name.
      // Older versions kept a true/false 'numberline:wide' for the first player.
      let wideSlot = TD.store.get('numberline:wideSlot', null);
      if (wideSlot === null) wideSlot = TD.store.get('numberline:wide', false) ? 0 : -1;
      const fx = TD.fx;
      // Quarter ticks on the marking ruler: 'all' | 'none' | a player's name.
      let hintsFor = TD.store.get('numberline:hintsFor', 'none');
      let guideNow = false;
      let alive = true;
      const dropOffer = () => document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove());
      const dropGuide = () => { if (TD.guideCancel) TD.guideCancel(); else { dropOffer(); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); } };
      const aidOn = (g, p) => hintsFor === 'all' || hintsFor === p.name || (hintsFor !== 'none' && !g.players.some((q) => q.name === hintsFor));
      const self = TD.get('numberline');

      const seg = (opts, get, set) => {
        const el = h('div', { class: 'seg' });
        const draw = () => { TD.clear(el); opts.forEach(([v, label]) => el.appendChild(h('button', { class: 'seg-btn' + (get() === v ? ' on' : ''), onclick: () => { set(v); draw(); } }, label))); };
        draw();
        return el;
      };

      function setup() {
        dropGuide();
        TD.clear(root);
        // "Spot-on zone: Same for all / name / name": the buttons read the names as they are typed.
        const wideSeg = h('div', { class: 'seg' }), wideNote = h('p', { class: 'muted small mt' });
        let wrap = null;
        const liveNames = () => {
          const ins = wrap ? Array.from(wrap.querySelectorAll('.name-input')) : [];
          const saved = TD.names();
          return ins.length ? ins.map((x, i) => x.value.trim() || saved[i] || 'Player ' + (i + 1)) : saved.slice(0, 2);
        };
        const drawWide = () => {
          const names = liveNames();
          if (wideSlot >= names.length) wideSlot = -1;
          TD.clear(wideSeg);
          [[-1, 'Same for all']].concat(names.map((n, i) => [i, n])).forEach(([v, label]) => wideSeg.appendChild(h('button', {
            class: 'seg-btn' + (wideSlot === v ? ' on' : ''), onclick: () => { wideSlot = v; TD.store.set('numberline:wideSlot', v); drawWide(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:12px;height:12px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          wideNote.textContent = wideSlot < 0 ? 'Tap a name to give that player a spot-on zone 3 times wider. A good head start for a child.'
            : names[wideSlot] + ' gets a spot-on zone 3 times wider in every round.';
        };
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.round <= saved.rounds) {
          root.appendChild(h('div', { class: 'card setup mb' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(', ') + '. Round ' + saved.round + ' of ' + saved.rounds + ' is next.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => round(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], () => level, (v) => { level = v; TD.store.set('numberline:level', v); }),
            h('p', { class: 'muted small mt' }, 'Medium: rulers 0 to 1, 0 to 100, 0 to 1000. Advanced: negatives, fractions, decimals and percents.')),
          h('div', null, h('h3', null, 'Rounds'),
            seg([[4, '4'], [6, '6'], [8, '8']], () => rounds, (v) => { rounds = v; TD.store.set('numberline:rounds', v); }),
            h('p', { class: 'muted small mt' }, 'One number per round. Everyone marks it.')),
          h('div', null, h('h3', null, 'Spot-on zone'), wideSeg, wideNote),
          h('div', { class: 'row' },
            h('button', { class: 'btn ghost', onclick: () => { guideNow = true; wrap.querySelector('.btn.primary.big').click(); } }, '👀 Show me how'),
            h('span', { class: 'muted small' }, 'Starts the game with one guided turn.')));
        wrap = TD.playerSetup(root, { id: 'numberline', min: 2, max: 3, extra }, (players) => {
          const types = TD.shuffle(LEVEL_LINES[level]);
          const wideFor = wideSlot >= 0 && players[wideSlot] ? players[wideSlot].name : null;
          round({ players, level, rounds, wideFor, round: 1, scores: players.map(() => 0), starter: 0, types, fresh: true });
        });
        // Typing a name or changing the number of players redraws the head-start buttons.
        wrap.addEventListener('input', drawWide);
        wrap.addEventListener('click', () => setTimeout(drawWide, 0));
        drawWide();
      }

      function header(g, active) {
        const bar = TD.scorebar(g.players); bar.update(g.scores, active);
        const L = LINES[g.item.type];
        return h('div', null, bar, h('div', { class: 'nl-meta' },
          h('span', { class: 'chip' }, 'Round ' + g.round + ' of ' + g.rounds),
          h('span', { class: 'lvl ' + g.level }, h('i', null, h('b'), h('b'), h('b')), g.level === 'advanced' ? 'Advanced' : 'Medium'),
          h('span', { class: 'chip' }, 'Line: ' + intStr(L.lo) + ' to ' + intStr(L.hi))));
      }
      const tag = (item) => h('div', { class: 'nl-tag' }, h('div', { class: 'lbl' }, 'Find this number'), h('div', { class: 'nl-num', html: showH(item.v, item.kind, item.disp) }));

      function round(g) {
        if (!alive) return;
        // Older saves kept `wide: true` for the first player; now the head start belongs to a name.
        if (g.wideFor === undefined) g.wideFor = g.wide ? g.players[0].name : null;
        delete g.wide;
        TD.clear(root);
        const types = g.types && g.types.length ? g.types : TD.shuffle(LEVEL_LINES[g.level]);
        g.item = makeItem(types[(g.round - 1) % types.length]);
        g.types = types;
        self._current = g.item; // read by the self-test only
        const n = g.players.length;
        const order = Array.from({ length: n }, (_, i) => (g.starter + g.round - 1 + i) % n);
        const marks = [];
        root.appendChild(header(g, -1));
        root.appendChild(tag(g.item));
        root.appendChild(ruler(g.item.type, false).svg);
        const aidLabel = () => '📏 Quarter ticks for: ' + (hintsFor === 'all' ? 'everyone' : hintsFor === 'none' ? 'nobody' : hintsFor);
        const aidBtn = h('button', { class: 'btn ghost small nl-aid', onclick: () => {
          const opts = ['none', 'all'].concat(g.players.map((p) => p.name));
          const at = opts.indexOf(hintsFor);
          hintsFor = opts[(at + 1) % opts.length]; TD.store.set('numberline:hintsFor', hintsFor);
          aidBtn.textContent = aidLabel();
        } }, aidLabel());
        root.appendChild(h('div', { class: 'card center mt stack' },
          h('p', null, 'Read the number together. Then tap Start marking and give the iPad to ' + g.players[order[0]].name + '.'),
          h('button', { class: 'btn primary big nl-start', onclick: () => { dropOffer(); next(0); } }, 'Start marking'),
          aidBtn,
          h('p', { class: 'muted small' }, 'Quarter ticks mark ¼ and ¾ of the ruler, for whoever needs a helping hand.')));
        const fresh = g.fresh; delete g.fresh;
        // The guide comes in two parts, so it never sits over the pass cover: Start marking, then (once the first
        // player has the iPad) the ruler, the fine steps and Lock it in.
        let guideMark = false;
        const runGuide = () => {
          guideMark = true;
          return TD.guide([
            { target: () => root.querySelector('.nl-start'), text: 'Read the number out loud together. Then tap Start marking and pass the iPad.' },
          ], { id: 'numberline' }).then((ok) => { if (!ok && !root.querySelector('.nl-svg.live')) guideMark = false; });
        };
        const runGuide2 = () => TD.guide([
          { target: () => root.querySelector('.nl-svg.live'), text: 'Tap the ruler where you think the number goes.' },
          { target: () => root.querySelector('.nl-help'), text: 'Drag your mark, or tap ◀ ▶ to move it a tiny step. Nobody else sees it.', next: true },
          { target: () => root.querySelector('.nl-lock'), text: 'Your go. Tap Lock it in and pass the iPad on. Then a gold star shows the right spot.' },
        ], { id: 'numberline' });
        if (fresh && guideNow) { guideNow = false; runGuide(); } else if (fresh) TD.offerGuide('numberline', runGuide);

        async function next(j) {
          if (!alive) return;
          if (j >= n) {
            TD.clear(root);
            await TD.passTo(null, 'Everyone has marked. Put the iPad in the middle, then tap Show me.');
            if (alive) reveal();
            return;
          }
          const p = g.players[order[j]];
          TD.clear(root);
          await TD.passTo(p, 'Everyone else, look away while ' + p.name + ' marks the line.');
          if (!alive) return;
          mark(p, (k) => { marks[order[j]] = k; TD.sound('place'); next(j + 1); });
          if (guideMark) { guideMark = false; runGuide2(); }
        }

        function mark(p, done) {
          TD.clear(root);
          root.appendChild(header(g, p.index));
          const banner = TD.turnBanner(); banner.set(p, p.name + ': tap the ruler where the number goes');
          root.appendChild(banner);
          root.appendChild(tag(g.item));
          const r = ruler(g.item.type, false, aidOn(g, p));
          r.svg.classList.add('live');
          root.appendChild(r.svg);
          let k = null, down = false, pinEl = null;
          const lock = h('button', { class: 'btn primary big nl-lock', disabled: true, onclick: () => { if (k != null) done(k); } }, 'Lock it in');
          const help = h('div', { class: 'nl-help' }, 'Tap the ruler. You can move your mark after.');
          // glide: 'land' (first mark), 'slide' (a tap somewhere else) or nothing (dragging, ◀ ▶)
          const draw = (glide) => {
            const was = pinEl && glide === 'slide' ? fx.where(pinEl) : null;
            TD.clear(r.layer);
            if (k == null) return;
            pinEl = pin(k, p.color, pinTag(g.players, p), 50, 'live');
            r.layer.appendChild(pinEl);
            if (glide === 'land') fx.land(pinEl, { sound: 'place' });
            else if (was) fx.move(pinEl, null, { from: was, duration: 0.24, lift: 1, sound: 'slide' });
            lock.disabled = false;
            help.textContent = 'Drag your mark, or tap ◀ ▶ for tiny steps. Then tap Lock it in.';
          };
          const set = (e, glide) => { k = r.kFromEvent(e); draw(glide); };
          r.svg.addEventListener('pointerdown', (e) => {
            down = true; try { r.svg.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
            const nk = r.kFromEvent(e);
            set(e, k == null ? 'land' : Math.abs(nk - k) > 12 ? 'slide' : null);
          });
          r.svg.addEventListener('pointermove', (e) => { if (down) set(e); });
          const up = () => { down = false; };
          r.svg.addEventListener('pointerup', up);
          r.svg.addEventListener('pointercancel', up);
          const nudge = (d) => { const first = k == null; if (first) k = 500; k = Math.max(0, Math.min(1000, k + d)); draw(first ? 'land' : null); TD.sound('tap'); };
          root.appendChild(help);
          root.appendChild(h('div', { class: 'nl-ctrl' },
            h('button', { class: 'btn ghost nl-nudge', 'aria-label': 'Move left', onclick: () => nudge(-2) }, '◀'),
            lock,
            h('button', { class: 'btn ghost nl-nudge', 'aria-label': 'Move right', onclick: () => nudge(2) }, '▶')));
        }

        function reveal() {
          TD.clear(root);
          const wideP = g.players.find((p) => p.name === g.wideFor) || null;
          const tols = g.players.map((p) => (p === wideP ? WIDE : TOL));
          const { off, den, pts } = scoreMarks(g.item, g.players.map((_, i) => marks[i]), tols);
          pts.forEach((x, i) => { g.scores[i] += x; });
          // why someone wins: how often each player was spot on (3) or closest (2); older saves start at 0
          g.spot = g.players.map((_, i) => ((g.spot && g.spot[i]) || 0) + (pts[i] === 3 ? 1 : 0));
          g.close = g.players.map((_, i) => ((g.close && g.close[i]) || 0) + (pts[i] === 2 ? 1 : 0));
          const last = g.round >= g.rounds;
          if (!last) TD.store.set(SAVE, { players: g.players, level: g.level, rounds: g.rounds, wideFor: g.wideFor, round: g.round + 1, scores: g.scores, starter: g.starter, types: g.types, spot: g.spot, close: g.close });
          else TD.store.del(SAVE);
          root.appendChild(header(g, -1));
          root.appendChild(tag(g.item));
          const r = ruler(g.item.type, true);
          root.appendChild(r.svg);
          const T = truePos(g.item), tk = T.num / T.den;
          // spot-on zone, gaps, pins, star
          // The reveal plays on the ruler: each pin lands, then the gold star pops up with a ring, then the gaps
          // and the points. Everything is built first and shown in turn (at once with reduced motion).
          const still = fx.still();
          const hide = (e) => { if (!still) e.style.opacity = '0'; return e; };
          const zones = [];
          const zone = svgEl('rect', { x: kx(Math.max(0, tk - TOL)), y: 112, width: kx(Math.min(1000, tk + TOL)) - kx(Math.max(0, tk - TOL)), height: 104, fill: '#f2b632', 'fill-opacity': '.28' });
          if (wideP) {
            zones.push(r.layer.appendChild(hide(svgEl('rect', { x: kx(Math.max(0, tk - WIDE)), y: 112, width: kx(Math.min(1000, tk + WIDE)) - kx(Math.max(0, tk - WIDE)), height: 104,
              fill: wideP.color, 'fill-opacity': '.14', stroke: wideP.color, 'stroke-opacity': '.5', 'stroke-dasharray': '6 5' }))));
          }
          zones.push(r.layer.appendChild(hide(zone)));
          const pins = [], gaps = [];
          const L = LINES[g.item.type], span = L.hi - L.lo;
          const dp = span <= 2 ? 2 : span <= 20 ? 1 : 0;
          order.forEach((i, j) => {
            const p = g.players[i], kk = marks[i];
            const headY = -18 + j * 50;
            const gy = 228 + j * 9;
            gaps.push(r.layer.appendChild(hide(svgEl('line', { x1: kx(kk), y1: gy, x2: kx(tk), y2: gy, stroke: p.color, 'stroke-width': 6, 'stroke-dasharray': '8 6' }))));
            pins.push(r.layer.appendChild(hide(pin(kk, p.color, pinTag(g.players, p), headY, 'live'))));
          });
          const st = star(kx(tk), 120);
          st.setAttribute('class', 'nl-star');
          st.setAttribute('data-td-shape', 'circle');
          // the gold line runs from the star down to the gap lines, with a break where the labels are
          const goldA = r.layer.appendChild(hide(svgEl('line', { x1: kx(tk), y1: 96, x2: kx(tk), y2: 160, stroke: '#8a6100', 'stroke-width': 3 })));
          const goldB = r.layer.appendChild(hide(svgEl('line', { x1: kx(tk), y1: 194, x2: kx(tk), y2: 226, stroke: '#8a6100', 'stroke-width': 3 })));
          r.layer.appendChild(hide(st));
          // A fraction shows its equal parts: dividers across the ruler, and the parts up to the number shaded.
          const fp = fracParts(g.item), partEls = [];
          if (fp) {
            const pg = svgEl('g', { class: 'nl-parts', 'pointer-events': 'none' });
            r.layer.insertBefore(pg, r.layer.firstChild);
            fp.parts.forEach(([a, b, on]) => {
              if (a > 0) pg.appendChild(svgEl('line', { x1: kx(a), y1: 122, x2: kx(a), y2: 214, stroke: '#8a6100', 'stroke-width': 2, 'stroke-opacity': '.55', 'stroke-dasharray': '5 4' }));
              if (on) partEls.push(pg.appendChild(hide(svgEl('rect', { x: kx(a) + 3, y: 124, width: Math.max(2, kx(b) - kx(a) - 6), height: 88, rx: 6, fill: '#f2b632', 'fill-opacity': '.42', stroke: '#b9860f', 'stroke-width': 2 }))));
            });
          }

          const fmtD = (o) => { const units = o / den; const val = units * span / 1000; return val === 0 ? '0' : (Math.round(val * Math.pow(10, dp)) / Math.pow(10, dp)).toString(); };
          const markVal = (kk) => {
            const val = L.lo + kk * span / 1000;
            const dec = (Math.round(val * Math.pow(10, dp)) / Math.pow(10, dp)).toString().replace('-', M);
            const it = g.item;
            // Marks read in the number's own form: a percent as a percent, a fraction next to the nearest fraction
            // with the same bottom number.
            if (it.kind === 'pct') return sgn(val) + Math.abs(Math.round(val * 100)) + '%';
            if (it.kind === 'frac' || it.kind === 'mixed') {
              const d = it.disp ? it.disp[1] : it.v.d, nn = Math.round(val * d);
              const near = it.kind === 'mixed' && Math.abs(nn) > d ? mixedStr({ n: nn, d }) : nn === 0 ? '0' : fracStr({ n: nn, d });
              return dec + ' (near ' + near + ')';
            }
            return dec;
          };
          const list = h('div', { class: 'nl-res' });
          const pills = [];
          order.forEach((i, j) => {
            const p = g.players[i], spot = pts[i] === 3;
            const pill = h('span', { class: 'pts' + (pts[i] ? '' : ' zero') }, '+' + pts[i] + (pts[i] === 3 ? ' 🎯' : pts[i] === 2 ? ' 📍' : ''));
            if (pts[i]) pills.push([pill, p]);
            list.appendChild(h('div', { class: 'nl-pr', style: '--pc:' + p.color + ';animation-delay:' + (0.6 + j * 0.15) + 's' },
              h('span', null, p.name),
              h('span', { class: 'd' }, 'about ' + markVal(marks[i]) + ' · ' + (spot ? 'spot on' : fmtD(off[i]) + ' away')),
              pill));
          });
          const ws = ways(g.item);
          const nextRow = h('div', { class: 'row center mt' }, last
            ? h('button', { class: 'btn primary big', onclick: () => over(g) }, 'Final scores')
            : h('button', { class: 'btn primary big', onclick: () => round(Object.assign({}, g, { round: g.round + 1 })) }, 'Next round'));
          // On a landscape iPad the results sit beside the explanation, so Next round needs no scrolling.
          root.appendChild(h('div', { class: 'nl-after' },
            h('div', null, h('div', { class: 'nl-help' }, 'The gold star shows the right spot. The dotted lines show each gap. 🎯 spot on: 3 points. 📍 closest: 2.'
              + (wideP ? ' The dashed band is ' + wideP.name + "'s wider zone." : '')), list),
            h('div', { class: 'nl-right' }, h('div', { class: 'reveal nl-ways' },
              h('div', { class: 'big' }, ws[0]),
              ws.slice(1).map((w) => h('div', null, w))), nextRow)));
          const anySpot = pts.includes(3);
          const spotP = g.players.find((_, i) => pts[i] === 3);
          fx.sequence([
            pins.map((pg, j) => () => fx.wait(j * 160).then(() => fx.land(pg, { sound: j ? null : 'place' }))),
            150,
            () => Promise.all([fx.land(st, { sound: anySpot ? 'chime' : 'pop' }), ...zones.concat([goldA, goldB]).map((e) => fx.land(e))]),
            () => Promise.all([fx.glowLine([st], '#f2b632'), spotP ? fx.burst(st, spotP.color) : null, ...gaps.map((e) => fx.land(e))]),
            () => Promise.all(pills.map(([pill]) => fx.pop(pill, { scale: 1.2 }))),
            // the shaded parts appear one by one, so they can be counted (at most about 1.5 s in all)
            () => Promise.all(partEls.map((e, i) => fx.wait(i * Math.min(220, 1500 / Math.max(1, partEls.length))).then(() => fx.land(e, { sound: i ? null : 'tick' })))),
          ]);

        }
      }

      function over(g) {
        TD.store.del(SAVE);
        TD.clear(root);
        const best = Math.max(...g.scores);
        const winners = g.players.filter((_, i) => g.scores[i] === best);
        const bar = TD.scorebar(g.players); bar.update(g.scores, -1);
        const nm = winners.map((p) => p.name);
        const title = winners.length > 1 ? 'A tie: ' + nm.slice(0, -1).join(', ') + ' and ' + nm[nm.length - 1] : winners[0].name + ' wins!';
        const spot = g.spot || g.players.map(() => 0), close = g.close || g.players.map(() => 0);
        const why = (i) => '🎯 ' + spot[i] + ' spot on · 📍 ' + close[i] + ' closest';
        const ranked = g.players.map((p, i) => [p, g.scores[i], i]).sort((a, b) => b[1] - a[1]);
        root.appendChild(bar);
        root.appendChild(h('div', { class: 'card game-over' },
          h('h2', { style: winners.length > 1 ? '' : 'color:' + winners[0].color }, title),
          h('ul', { class: 'nl-final' }, ranked.map(([p, s, i]) => h('li', { style: '--pc:' + p.color },
            h('b', null, p.name), h('span', { class: 'pts' }, s + (s === 1 ? ' point' : ' points')), h('span', { class: 'why' }, why(i))))),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn primary big', onclick: () => round({ players: g.players, level: g.level, rounds: g.rounds, wideFor: g.wideFor, round: 1, scores: g.players.map(() => 0), starter: (g.starter + 1) % g.players.length, types: TD.shuffle(LEVEL_LINES[g.level]) }) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change players'))));
        const subWhy = winners.map((p) => { const i = g.players.indexOf(p); return p.name + ': ' + spot[i] + ' spot on, ' + close[i] + ' closest'; }).join('. ');
        // Talk-about-it questions that fit the level played: Medium has no negative numbers.
        const own = TD.shuffle((self.debrief || []).filter((q) => g.level === 'advanced' || !/negative/i.test(q)));
        TD.gameOver({ title, sub: ranked.map(([p, s]) => p.name + ' ' + s).join(', ') + ' after ' + g.rounds + ' rounds. ' + subWhy + '.', color: winners.length > 1 ? '#1f4e5f' : winners[0].color, winner: winners.length > 1 ? winners : winners[0], players: g.players,
          questions: own.concat(TD.shuffle(TD.DEBRIEF || [])) });
      }

      setup();
      return () => { alive = false; dropGuide(); };
    },
  });
})();
