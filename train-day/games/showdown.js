// games/showdown.js — Maths Showdown. Turn-based quiz: each player answers their own question on a number pad.
// Questions are made from templates (never run out). Answers are checked exactly as fractions.
(function () {
  'use strict';

  // ---------- exact fractions ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const R = (n, d) => { d = d == null ? 1 : d; if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
  const eqR = (x, y) => x.n === y.n && x.d === y.d;
  const MINUS = '−';
  const terminates = (d) => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; };
  function decStr(r) { // exact decimal for terminating fractions
    let k = 0, d = r.d;
    while (d !== 1 && k < 12) { k++; d = r.d / gcd(r.d, Math.pow(10, k)); }
    const scaled = Math.abs(r.n) * (Math.pow(10, k) / r.d);
    let s = String(Math.round(scaled)).padStart(k + 1, '0');
    if (k) s = s.slice(0, -k) + '.' + s.slice(-k);
    return (r.n < 0 ? MINUS : '') + s;
  }
  const fmtInt = (n) => (n < 0 ? MINUS : '') + (Math.abs(n) >= 10000 ? Math.abs(n).toLocaleString('en-US') : String(Math.abs(n)));
  const fmtR = (r, asFrac) => (r.d === 1 ? fmtInt(r.n) : terminates(r.d) && !asFrac ? decStr(r) : (r.n < 0 ? MINUS : '') + Math.abs(r.n) + '/' + r.d);
  // Parse what was typed: 12, -3, 2.5, .5, 3/4, -7/2
  function parse(s) {
    s = String(s).replace(/−/g, '-').replace(/\s+/g, '');
    let m;
    if ((m = s.match(/^(-?)(\d+)$/))) return R((m[1] ? -1 : 1) * parseInt(m[2], 10));
    if ((m = s.match(/^(-?)(\d*)\.(\d+)$/))) {
      const k = m[3].length;
      const n = parseInt((m[2] || '0') + m[3], 10);
      return R((m[1] ? -1 : 1) * n, Math.pow(10, k));
    }
    if ((m = s.match(/^(-?)(\d+)\/(\d+)$/))) {
      const d = parseInt(m[3], 10);
      if (!d) return null;
      return R((m[1] ? -1 : 1) * parseInt(m[2], 10), d);
    }
    return null;
  }

  // ---------- helpers for templates ----------
  const ri = (a, b) => a + TD.rand(b - a + 1);
  const pick = (a) => TD.pick(a);
  const n = fmtInt;
  const neg = (x) => (x < 0 ? '(' + n(x) + ')' : n(x)); // bracket a negative in the middle of a sum
  const fr = (a, b) => `<span class="sd-fr"><i>${a}</i><i>${b}</i></span>`;
  const box = '<span class="sd-box"></span>';
  const X = '<i class="sd-x">x</i>';
  const sup = (k) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[k];
  const comma = (v) => (v >= 1000 ? v.toLocaleString('en-US') : String(v));
  function splitParts(b) { // 285 -> [200, 80, 5] without zeros
    const out = [], s = String(b);
    for (let i = 0; i < s.length; i++) { const v = +s[i] * Math.pow(10, s.length - 1 - i); if (v) out.push(v); }
    return out;
  }
  function chain(a, op, parts) { // "347 + 200 = 547, 547 + 80 = 627, ..."
    let cur = a; const bits = [];
    for (const p of parts) { const nx = op === '+' ? cur + p : cur - p; bits.push(cur + ' ' + (op === '+' ? '+' : MINUS) + ' ' + p + ' = ' + nx); cur = nx; }
    return bits.join(', ');
  }
  function rectSvg(L, W, unit) {
    const sc = 150 / Math.max(L, W), w = Math.max(40, L * sc), hh = Math.max(30, W * sc);
    return `<svg class="sd-fig" viewBox="0 0 ${w + 150} ${hh + 52}" aria-hidden="true">
      <rect x="80" y="10" width="${w}" height="${hh}" rx="3" fill="#dcecf0" stroke="#1f4e5f" stroke-width="3"/>
      <text x="${80 + w / 2}" y="${hh + 40}" text-anchor="middle">${L} ${unit}</text>
      <text x="72" y="${10 + hh / 2 + 8}" text-anchor="end">${W} ${unit}</text></svg>`;
  }
  function triSvg(b, ht) {
    const sc = 150 / Math.max(b, ht), w = Math.max(60, b * sc), hh = Math.max(40, ht * sc), apex = 40 + w * (0.25 + Math.random() * 0.5);
    return `<svg class="sd-fig" viewBox="0 0 ${w + 100} ${hh + 52}" aria-hidden="true">
      <polygon points="40,${hh + 10} ${40 + w},${hh + 10} ${apex},10" fill="#fbeccd" stroke="#b9860f" stroke-width="3" stroke-linejoin="round"/>
      <line x1="${apex}" y1="10" x2="${apex}" y2="${hh + 10}" stroke="#e4572e" stroke-width="2" stroke-dasharray="6 5"/>
      <rect x="${apex}" y="${hh}" width="10" height="10" fill="none" stroke="#e4572e" stroke-width="2"/>
      <text x="${apex + 8}" y="${10 + hh / 2}" fill="#e4572e">${ht} cm</text>
      <text x="${40 + w / 2}" y="${hh + 40}" text-anchor="middle">${b} cm</text></svg>`;
  }
  // R6: the iPad's way drawn, for the commonest Grade 4 topics: times as an area model, a fraction of an amount as
  // a bar in equal parts, a percent as a strip of ten 10% parts.
  function methodSvg(d) {
    if (!d) return '';
    const T = (x, y, t, cls, anc) => `<text x="${x}" y="${y}" text-anchor="${anc || 'middle'}" class="${cls || ''}">${t}</text>`;
    if (d.k === 'area') {
      const W = 400, wo = Math.max(124, Math.round(W * d.o / (d.t + d.o))), wt = W - wo, x0 = 50, y0 = 34, hh = 80;
      return `<svg class="sd-draw" viewBox="0 0 ${x0 + wt + wo + 20} ${y0 + hh + 46}" role="img" aria-label="Area model">
        ${T(x0 + wt / 2, y0 - 10, d.t, 'lab')}${T(x0 + wt + wo / 2, y0 - 10, d.o, 'lab')}${T(x0 - 12, y0 + hh / 2 + 7, d.b, 'lab', 'end')}
        <rect x="${x0}" y="${y0}" width="${wt}" height="${hh}" fill="#dcecf0" stroke="#1f4e5f" stroke-width="3"/>
        <rect x="${x0 + wt}" y="${y0}" width="${wo}" height="${hh}" fill="#fbeccd" stroke="#b9860f" stroke-width="3"/>
        ${T(x0 + wt / 2, y0 + hh / 2 + 7, d.t + ' × ' + d.b + ' = ' + d.t * d.b)}${T(x0 + wt + wo / 2, y0 + hh / 2 + 7, d.o + ' × ' + d.b + ' = ' + d.o * d.b)}
        ${T(x0 + (wt + wo) / 2, y0 + hh + 34, d.t * d.b + ' + ' + d.o * d.b + ' = ' + (d.t + d.o) * d.b, 'sum')}</svg>`;
    }
    if (d.k === 'bar') {
      const W = 420, x0 = 14, y0 = 34, hh = 54, pw = W / d.d;
      let o = `<svg class="sd-draw" viewBox="0 0 ${W + 28} ${y0 + hh + 46}" role="img" aria-label="Bar in ${d.d} equal parts">`;
      o += T(x0 + W / 2, y0 - 12, 'All of it: ' + d.amt, 'lab');
      for (let i = 0; i < d.d; i++) {
        o += `<rect x="${x0 + i * pw}" y="${y0}" width="${pw}" height="${hh}" fill="${i < d.t ? '#f5d58a' : '#fff'}" stroke="#b9860f" stroke-width="2.5"/>`;
        o += T(x0 + i * pw + pw / 2, y0 + hh / 2 + 7, d.each, pw < 40 ? 'sm' : '');
      }
      o += T(x0 + W / 2, y0 + hh + 34, d.amt + ' ÷ ' + d.d + ' = ' + d.each + ' in each part. ' + d.t + (d.t > 1 ? ' parts' : ' part') + ' = ' + d.t * d.each, 'sum');
      return o + '</svg>';
    }
    if (d.k === 'pct') {
      const W = 420, x0 = 14, y0 = 34, hh = 50, pw = W / 10, ten = d.N / 10, v = d.p * d.N / 100;
      let o = `<svg class="sd-draw" viewBox="0 0 ${W + 28} ${y0 + hh + 46}" role="img" aria-label="Ten parts of 10 percent">`;
      o += T(x0 + W / 2, y0 - 12, '100% = ' + d.N + '. Each part is 10% = ' + ten, 'lab');
      o += `<rect x="${x0}" y="${y0}" width="${W * d.p / 100}" height="${hh}" fill="#f5d58a"/>`;
      for (let i = 0; i < 10; i++) {
        o += `<rect x="${x0 + i * pw}" y="${y0}" width="${pw}" height="${hh}" fill="none" stroke="#b9860f" stroke-width="2.5"/>`;
        if (String(ten).length <= 3) o += T(x0 + i * pw + pw / 2, y0 + hh / 2 + 6, ten, 'sm');
      }
      o += T(x0 + W / 2, y0 + hh + 34, 'The shaded part: ' + d.p + '% = ' + v, 'sum');
      return o + '</svg>';
    }
    return '';
  }

  const ITEMS = [['pens', 'pen'], ['notebooks', 'notebook'], ['mangoes', 'mango'], ['train tickets', 'train ticket'], ['samosas', 'samosa'], ['stickers', 'sticker'],
    ['postcards', 'postcard'], ['bottles of water', 'bottle of water'], ['erasers', 'eraser'], ['glasses of mint tea', 'glass of mint tea'], ['balloons', 'balloon'], ['bracelets', 'bracelet']];

  // Each template: gen() -> { q (html), a (fraction), m (method, plain text), fig?, pre?, post?, hint? }
  const MEDIUM = [
    { id: 'add', topic: 'Adding', icon: '➕', hint: 'Can you add the hundreds first, then the tens, then the ones?', gen() {
      const a = ri(150, 780), b = ri(105, 999 - a);
      return { q: `${a} + ${b}`, a: R(a + b), m: `${a} + ${b}: ${chain(a, '+', splitParts(b))}.` };
    } },
    { id: 'sub', topic: 'Taking away', icon: '➖', hint: 'Can you take away the hundreds first, then the tens, then the ones?', gen() {
      const a = ri(400, 999), b = ri(120, a - 60);
      return { q: `${a} ${MINUS} ${b}`, a: R(a - b), m: `${a} ${MINUS} ${b}: ${chain(a, '-', splitParts(b))}.` };
    } },
    { id: 'mul', topic: 'Times', icon: '✖️', hint: 'Can you split the big number into tens and ones?', gen() {
      let a = ri(13, 99); if (a % 10 === 0) a++;
      const b = ri(3, 9), t = a - (a % 10), o = a % 10;
      return { q: `${a} × ${b}`, a: R(a * b), m: `${a} × ${b} = ${t} × ${b} + ${o} × ${b} = ${t * b} + ${o * b} = ${a * b}.`, d: { k: 'area', t, o, b } };
    } },
    { id: 'div', topic: 'Sharing', icon: '➗', hint: 'How many tens of the small number fit in the big one?', gen() {
      const d = ri(3, 9), q = ri(12, 40), a = d * q, t = q - (q % 10), o = q % 10;
      const m = o ? `${d} × ${t} = ${d * t}. ${a} ${MINUS} ${d * t} = ${a - d * t}, and ${a - d * t} ÷ ${d} = ${o}. So ${t} + ${o} = ${q}.`
        : `${d} × ${t} = ${a}, so ${a} ÷ ${d} = ${q}.`;
      return { q: `${a} ÷ ${d}`, a: R(q), m };
    } },
    { id: 'tables', topic: 'Times tables', icon: '🔢', hint: 'Do you know a nearby fact, like double or one less?', gen() {
      const a = ri(3, 12), b = ri(3, 12);
      const m = b % 2 === 0 ? `${a} × ${b / 2} = ${a * b / 2}. Double it: ${a * b / 2} + ${a * b / 2} = ${a * b}.`
        : `${a} × ${b - 1} = ${a * (b - 1)}. Add one more ${a}: ${a * (b - 1)} + ${a} = ${a * b}.`;
      return { q: `${a} × ${b}`, a: R(a * b), m };
    } },
    { id: 'missing', topic: 'Missing number', icon: '❓', hint: 'Which opposite sum undoes this one?', gen() {
      const f = ri(0, 3);
      if (f === 0) { const b = ri(15, 80), c = b + ri(12, 90); return { q: `${box} + ${b} = ${c}`, a: R(c - b), m: `The box is ${c} ${MINUS} ${b} = ${c - b}.` }; }
      if (f === 1) { const a = ri(3, 12), x = ri(3, 12); return { q: `${a} × ${box} = ${a * x}`, a: R(x), m: `The box is ${a * x} ÷ ${a} = ${x}, because ${a} × ${x} = ${a * x}.` }; }
      if (f === 2) { const b = ri(12, 60), c = ri(10, 80); return { q: `${box} ${MINUS} ${b} = ${c}`, a: R(b + c), m: `The box is ${c} + ${b} = ${b + c}.` }; }
      const q = ri(3, 12), x = ri(3, 9); return { q: `${q * x} ÷ ${box} = ${q}`, a: R(x), m: `${q} × ${x} = ${q * x}, so the box is ${x}.` };
    } },
    { id: 'place', topic: 'Place value', icon: '🏠', hint: 'Which column is the digit in: ones, tens, hundreds or thousands?', gen() {
      const f = ri(0, 3);
      if (f === 0) {
        const ds = TD.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), num = +ds.join(''), p = ri(1, 3), dig = ds[3 - p];
        const names = ['ones', 'tens', 'hundreds', 'thousands'];
        return { q: `What is the
          <b>${dig}</b> worth in ${comma(num)}?`, a: R(dig * Math.pow(10, p)), m: `In ${comma(num)} the ${dig} is in the ${names[p]} place, so it is worth ${comma(dig * Math.pow(10, p))}.` };
      }
      if (f === 1) {
        const th = ri(1, 9), hu = ri(0, 9), te = ri(1, 9), on = ri(0, 9);
        const parts = TD.shuffle([[th, 'thousands'], [hu, 'hundreds'], [te, 'tens'], [on, 'ones']].filter((x) => x[0]));
        const v = th * 1000 + hu * 100 + te * 10 + on;
        return { q: `Write the number: ${parts.map((x) => x[0] + ' ' + x[1]).join(', ')}`, a: R(v), m: `${th} thousands, ${hu} hundreds, ${te} tens and ${on} ones make ${comma(v)}.` };
      }
      if (f === 2) { const t = ri(12, 99); return { q: `How many tens are in ${t * 10}?`, a: R(t), m: `${t} × 10 = ${t * 10}, so there are ${t} tens in ${t * 10}.` }; }
      const v = ri(12, 98) * 100, k = pick([10, 100]);
      return { q: `${comma(v)} ÷ ${k}`, a: R(v / k), m: `Dividing by ${k} moves every digit ${k === 10 ? 'one place' : 'two places'} to the right: ${comma(v / k)}.` };
    } },
    { id: 'round', topic: 'Rounding', icon: '🎯', hint: 'Which two round numbers is it between? Which is nearer?', gen() {
      const unit = pick([10, 100, 1000]);
      let N; do { N = ri(1001, 9999); } while (N % unit === 0);
      const lo = Math.floor(N / unit) * unit, hi = lo + unit, dig = Math.floor((N % unit) / (unit / 10));
      const up = dig >= 5;
      return { q: `Round ${comma(N)} to the nearest ${unit === 10 ? 'ten' : unit === 100 ? 'hundred' : 'thousand'}.`, a: R(up ? hi : lo),
        m: `${comma(N)} is between ${comma(lo)} and ${comma(hi)}. The next digit is ${dig}, ${up ? 'which is 5 or more, so round up' : 'which is less than 5, so round down'} to ${comma(up ? hi : lo)}.` };
    } },
    { id: 'fracof', topic: 'Fractions', icon: '🍕', hint: 'What is one part? Then how many parts do you need?', gen() {
      const d = pick([2, 3, 4, 5, 6, 8, 10]);
      let t; do { t = ri(1, d - 1); } while (gcd(t, d) !== 1);
      const k = ri(2, 12), amt = d * k;
      return { q: `What is ${fr(t, d)} of ${amt}?`, a: R(t * k), m: t === 1 ? `${amt} ÷ ${d} = ${k}.` : `${amt} ÷ ${d} = ${k}, and ${t} × ${k} = ${t * k}.`, d: { k: 'bar', d, t, amt, each: k } };
    } },
    { id: 'fracadd', topic: 'Fractions', icon: '🍰', frac: true, hint: 'The bottom numbers are the same. What happens to the top numbers?', gen() {
      const d = ri(5, 12), a = ri(1, d - 2), b = ri(1, d - 1 - a), add = Math.random() < 0.6;
      const top = add ? a + b : b; // subtract: (a+b)/d − a/d = b/d
      const ans = R(top, d), simp = ans.d !== d ? ` This is the same as ${ans.n}/${ans.d}.` : '';
      if (add) return { q: `${fr(a, d)} + ${fr(b, d)}`, a: ans, m: `The denominators (bottom numbers) match, so add the tops: ${a} + ${b} = ${a + b}. The answer is ${a + b}/${d}.${simp}` };
      return { q: `${fr(a + b, d)} ${MINUS} ${fr(a, d)}`, a: ans, m: `The denominators (bottom numbers) match, so take away the tops: ${a + b} ${MINUS} ${a} = ${b}. The answer is ${b}/${d}.${simp}` };
    } },
    { id: 'time', topic: 'Time', icon: '🕒', post: 'minutes', hint: 'How long until the next o’clock? Then how much more?', gen() {
      const f = ri(0, 2);
      if (f === 0) {
        const sh = ri(1, 10), sm = pick([30, 35, 40, 45, 50, 55]);
        const toHr = 60 - sm, dur = toHr + ri(1, 18) * 5, end = sh * 60 + sm + dur;
        let eh = Math.floor(end / 60); const em = end % 60; if (eh > 12) eh -= 12;
        const t = (hh, mm) => hh + ':' + String(mm).padStart(2, '0');
        return { q: `The train leaves at ${t(sh, sm)} and arrives at ${t(eh, em)}. How many minutes is the trip?`, a: R(dur),
          m: `${t(sh, sm)} to ${t(sh + 1 > 12 ? 1 : sh + 1, 0)} is ${toHr} minutes. Then ${dur - toHr} more minutes to ${t(eh, em)}. ${toHr} + ${dur - toHr} = ${dur}.` };
      }
      if (f === 1) { const hrs = ri(1, 5); return { q: `How many minutes are in ${hrs} and a half hours?`, a: R(hrs * 60 + 30), m: `${hrs} × 60 = ${hrs * 60}, and half an hour is 30 more: ${hrs * 60 + 30}.` }; }
      const k = ri(0, 2);
      if (k === 0) { const mins = ri(2, 9); return { q: `How many seconds are in ${mins} minutes?`, a: R(mins * 60), m: `Each minute is 60 seconds: ${mins} × 60 = ${mins * 60}.`, post: 'seconds' }; }
      if (k === 1) { const w = ri(2, 9); return { q: `How many days are in ${w} weeks?`, a: R(w * 7), m: `Each week is 7 days: ${w} × 7 = ${w * 7}.`, post: 'days' }; }
      const dd = ri(2, 5); return { q: `How many hours are in ${dd} days?`, a: R(dd * 24), m: `Each day is 24 hours: ${dd} × 24 = ${dd * 24}.`, post: 'hours' };
    } },
    { id: 'money', topic: 'Money', icon: '🪙', pre: '₹', hint: 'Do you need to add, take away, times or share?', gen() {
      const f = ri(0, 2);
      if (f === 0) { const p = ri(21, 99) * 5; return { q: `You pay with a ₹500 note for a book that costs ₹${p}. How much change do you get?`, a: R(500 - p), m: `500 ${MINUS} ${p} = ${500 - p}. Check: ${p} + ${500 - p} = 500.` }; }
      if (f === 1) { const [pl] = pick(ITEMS), c = ri(3, 9), each = ri(3, 19) * 5; return { q: `${c} ${pl} cost ₹${each} each. How much is that altogether?`, a: R(c * each), m: `${c} × ${each} = ${c * each}.` }; }
      const k = ri(2, 6), each = ri(4, 30) * 5;
      return { q: `₹${k * each} is shared equally between ${k} friends. How much does each friend get?`, a: R(each), m: `${k * each} ÷ ${k} = ${each}. Check: ${k} × ${each} = ${k * each}.` };
    } },
    { id: 'rect', topic: 'Shapes', icon: '📐', hint: 'Perimeter is the distance all the way round. Area is how many squares fit inside.', gen() {
      const L = ri(4, 15), W = ri(2, L - 1);
      if (Math.random() < 0.5) return { q: 'Find the perimeter.', fig: rectSvg(L, W, 'cm'), a: R(2 * (L + W)), post: 'cm', m: `Perimeter = ${L} + ${W} + ${L} + ${W} = 2 × ${L + W} = ${2 * (L + W)} cm.` };
      return { q: 'Find the area.', fig: rectSvg(L, W, 'cm'), a: R(L * W), post: 'square cm', m: `Area = length × width = ${L} × ${W} = ${L * W} square cm.` };
    } },
  ];

  const ADVANCED = [
    { id: 'bodmas', topic: 'Order of operations', icon: '🧮', hint: 'Brackets first, then × and ÷, then + and −. Which part goes first here?', gen() {
      const f = ri(0, 3);
      if (f === 0) { const a = ri(2, 20), b = ri(2, 9), c = ri(2, 9); return { q: `${a} + ${b} × ${c}`, a: R(a + b * c), m: `Times first: ${b} × ${c} = ${b * c}. Then ${a} + ${b * c} = ${a + b * c}.` }; }
      if (f === 1) { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 6), d = ri(1, 20); const v = (a + b) * c - d; return { q: `(${a} + ${b}) × ${c} ${MINUS} ${d}`, a: R(v), m: `Brackets first: ${a} + ${b} = ${a + b}. Then ${a + b} × ${c} = ${(a + b) * c}. Then ${MINUS} ${d} = ${fmtInt(v)}.` }; }
      if (f === 2) { const a = ri(3, 9), b = ri(3, 9), d = ri(2, 6), k = ri(2, 9), c = d * k; const v = a * b - k; return { q: `${a} × ${b} ${MINUS} ${c} ÷ ${d}`, a: R(v), m: `${a} × ${b} = ${a * b} and ${c} ÷ ${d} = ${k}. Then ${a * b} ${MINUS} ${k} = ${fmtInt(v)}.` }; }
      const a = ri(5, 20), b = ri(3, 9), c = ri(2, 6); const v = a - b * c; return { q: `${a} ${MINUS} ${b} × ${c}`, a: R(v), m: `Times first: ${b} × ${c} = ${b * c}. Then ${a} ${MINUS} ${b * c} = ${fmtInt(v)}.` };
    } },
    { id: 'neg', topic: 'Negative numbers', icon: '🌡️', hint: 'Picture a number line. Which way do you move, and how far?', gen() {
      const f = ri(0, 4), a = ri(2, 15), b = ri(2, 15);
      if (f === 0) return { q: `${MINUS}${a} + ${b}`, a: R(-a + b), m: `Start at ${MINUS}${a} and move ${b} up the number line: ${fmtInt(b - a)}.` };
      if (f === 1) { const big = a + b; return { q: `${a} ${MINUS} ${big}`, a: R(-b), m: `${a} ${MINUS} ${a} = 0, then ${b} more below 0: ${MINUS}${b}.` }; }
      if (f === 2) return { q: `${MINUS}${a} ${MINUS} ${b}`, a: R(-a - b), m: `Start at ${MINUS}${a} and move ${b} further down: ${MINUS}${a + b}.` };
      if (f === 3) { const x = ri(2, 9), y = ri(2, 9), bothNeg = Math.random() < 0.5; return bothNeg
        ? { q: `(${MINUS}${x}) × (${MINUS}${y})`, a: R(x * y), m: `${x} × ${y} = ${x * y}. Negative times negative is positive: ${x * y}.` }
        : { q: `(${MINUS}${x}) × ${y}`, a: R(-x * y), m: `${x} × ${y} = ${x * y}. Negative times positive is negative: ${MINUS}${x * y}.` }; }
      return { q: `${a} ${MINUS} (${MINUS}${b})`, a: R(a + b), m: `Taking away a negative is the same as adding: ${a} + ${b} = ${a + b}.` };
    } },
    { id: 'dec', topic: 'Decimals', icon: '🔟', hint: 'Line up the decimal points. How many decimal places will the answer have?', gen() {
      const f = ri(0, 3);
      if (f === 0) { const a = ri(105, 899), b = ri(15, 95) * 10 + ri(0, 9); const A = R(a, 100), B = R(b, 100), s = R(a + b, 100);
        return { q: `${fmtR(A)} + ${fmtR(B)}`, a: s, m: `Line up the points: ${fmtR(A)} + ${fmtR(B)} = ${fmtR(s)}.` }; }
      if (f === 1) { const a = ri(300, 999), b = ri(105, a - 50); const A = R(a, 100), B = R(b, 100), s = R(a - b, 100);
        return { q: `${fmtR(A)} ${MINUS} ${fmtR(B)}`, a: s, m: `Line up the points: ${fmtR(A)} ${MINUS} ${fmtR(B)} = ${fmtR(s)}.` }; }
      if (f === 2) { const a = ri(2, 9), b = ri(2, 9), w = Math.random() < 0.5; const s = w ? R(a * b, 10) : R(a * b, 100);
        // Write a*b with k decimal places (20 -> 2.0 or 0.20), then name the simpler form if there is one.
        const placed = (v, k) => { const t = String(v).padStart(k + 1, '0'); return t.slice(0, -k) + '.' + t.slice(-k); };
        const said = (k) => { const raw = placed(a * b, k); return raw === fmtR(s) ? raw : raw + ', which is ' + fmtR(s); };
        return w ? { q: `0.${a} × ${b}`, a: s, m: `${a} × ${b} = ${a * b}, and 0.${a} has one decimal place, so ${said(1)}.` }
          : { q: `0.${a} × 0.${b}`, a: s, m: `${a} × ${b} = ${a * b}. There are two decimal places in total, so ${said(2)}.` }; }
      const d = ri(2, 6), q = ri(11, 49); const A = R(d * q, 10), s = R(q, 10);
      return { q: `${fmtR(A)} ÷ ${d}`, a: s, m: `${d * q} ÷ ${d} = ${q}, so ${fmtR(A)} ÷ ${d} = ${fmtR(s)}.` };
    } },
    { id: 'pct', topic: 'Percentages', icon: '💯', hint: 'What is 10% of the number? Can you build the answer from that?', gen() {
      const f = ri(0, 2);
      if (f === 0) {
        const p = pick([10, 20, 30, 40, 60, 25, 50, 75, 5, 15]);
        const N = p === 5 || p === 15 ? ri(2, 20) * 20 : p % 25 === 0 ? ri(2, 40) * 4 : ri(2, 30) * 10;
        const v = p * N / 100, ten = N / 10;
        const m = p === 50 ? `50% is half: ${N} ÷ 2 = ${v}.` : p === 25 ? `25% is a quarter: ${N} ÷ 4 = ${v}.` : p === 75 ? `25% is ${N / 4}, so 75% is 3 × ${N / 4} = ${v}.`
          : p === 5 ? `10% is ${ten}, so 5% is half of that: ${v}.` : p === 15 ? `10% is ${ten} and 5% is ${ten / 2}, so 15% is ${v}.`
            : `10% of ${N} is ${ten}, so ${p}% is ${p / 10} × ${ten} = ${v}.`;
        return { q: `What is ${p}% of ${N}?`, a: R(v), m, d: { k: 'pct', p, N } };
      }
      if (f === 1) {
        const [whole, part, p] = pick([[40, 10, 25], [50, 10, 20], [80, 20, 25], [200, 50, 25], [25, 5, 20], [60, 15, 25], [20, 5, 25], [40, 30, 75], [50, 35, 70], [80, 60, 75], [30, 6, 20], [120, 30, 25]]);
        return { q: `What percentage of ${whole} is ${part}?`, a: R(p), post: '%', m: `${part} out of ${whole} is ${part}/${whole} = ${p}/100 = ${p}%.` };
      }
      const p = pick([10, 20, 25, 50]), N = ri(2, 20) * 20, up = Math.random() < 0.6, ch = p * N / 100;
      return { q: `${up ? 'Increase' : 'Decrease'} ${N} by ${p}%.`, a: R(up ? N + ch : N - ch), m: `${p}% of ${N} is ${ch}. ${N} ${up ? '+' : MINUS} ${ch} = ${up ? N + ch : N - ch}.` };
    } },
    { id: 'pow', topic: 'Powers and roots', icon: '🌱', hint: 'A power means multiply the same number again and again. What times itself gives the number under √?', gen() {
      const f = ri(0, 2);
      if (f === 0) { const [b, e] = pick([[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9], [3, 3], [3, 4], [3, 5], [4, 3], [5, 3], [5, 4], [6, 3], [10, 4], [10, 5], [7, 3]]);
        const v = Math.pow(b, e); return { q: `${b}${sup(e)}`, a: R(v), m: `${Array(e).fill(b).join(' × ')} = ${comma(v)}.` }; }
      if (f === 1) { const r = ri(4, 20); return { q: `√${r * r}`, a: R(r), m: `${r} × ${r} = ${r * r}, so √${r * r} = ${r}.` }; }
      const r = ri(3, 12), a = ri(2, 5), e = a <= 3 ? 3 : 2, p = Math.pow(a, e), plus = Math.random() < 0.6, v = plus ? r + p : r - p;
      return { q: `√${r * r} ${plus ? '+' : MINUS} ${a}${sup(e)}`, a: R(v), m: `√${r * r} = ${r} and ${a}${sup(e)} = ${p}. ${r} ${plus ? '+' : MINUS} ${p} = ${fmtInt(v)}.` };
    } },
    { id: 'ratio', topic: 'Ratio', icon: '⚖️', hint: 'How many parts are there in total? How much is one part?', gen() {
      const f = ri(0, 2);
      if (f === 0) { let a = ri(1, 5), b = ri(2, 7); if (a === b) b++; const k = ri(2, 12), tot = (a + b) * k, big = Math.max(a, b);
        return { q: `Share ${tot} sweets in the ratio ${a} : ${b}. How many are in the bigger share?`, a: R(big * k), m: `${a} + ${b} = ${a + b} parts. ${tot} ÷ ${a + b} = ${k} per part. Bigger share: ${big} × ${k} = ${big * k}.` }; }
      if (f === 1) { const a = ri(2, 5), b = ri(2, 7), k = ri(2, 9);
        return { q: `The ratio of red beads to blue beads is ${a} : ${b}. There are ${a * k} red beads. How many blue beads are there?`, a: R(b * k), m: `${a * k} ÷ ${a} = ${k}, so blue = ${b} × ${k} = ${b * k}.` }; }
      const people = pick([2, 4, 5]), want = pick([3, 6, 8, 10].filter((x) => x !== people)), per = ri(2, 12) * 10 / (people === 4 ? 2 : 1);
      const total = per * people;
      return { q: `A recipe for ${people} people uses ${total} g of flour. How much flour is needed for ${want} people?`, a: R(per * want), post: 'g', m: `${total} ÷ ${people} = ${per} g for each person. ${per} × ${want} = ${per * want} g.` };
    } },
    { id: 'mean', topic: 'Average', icon: '📊', hint: 'Add them all up. Then share the total equally.', gen() {
      if (Math.random() < 0.65) {
        const k = ri(4, 5), mean = ri(5, 30); const xs = Array.from({ length: k - 1 }, () => ri(Math.max(1, mean - 8), mean + 8));
        let last = mean * k - xs.reduce((s, x) => s + x, 0); if (last < 1) last = 1;
        xs.push(last); const sum = xs.reduce((s, x) => s + x, 0);
        const ans = R(sum, k);
        return { q: `What is the mean (average) of ${TD.shuffle(xs).join(', ')}?`, a: ans, m: `Add them: ${sum}. Share by ${k}: ${sum} ÷ ${k} = ${fmtR(ans)}.` };
      }
      const mean = ri(8, 20); let a, b, c; do { a = ri(mean - 6, mean + 6); b = ri(mean - 6, mean + 6); c = 3 * mean - a - b; } while (c < 1);
      return { q: `The mean of three numbers is ${mean}. Two of them are ${a} and ${b}. What is the third?`, a: R(c), m: `The total must be 3 × ${mean} = ${3 * mean}. ${3 * mean} ${MINUS} ${a} ${MINUS} ${b} = ${c}.` };
    } },
    { id: 'eq', topic: 'Equations', icon: '🔐', hint: 'What do you do to both sides to get x on its own?', gen() {
      const f = ri(0, 3);
      if (f === 0) { const a = ri(2, 9), x = ri(-4, 12) || 5, b = ri(1, 20), c = a * x + b;
        return { q: `${a}${X} + ${b} = ${fmtInt(c)}`, a: R(x), pre: 'x = ', m: `Take ${b} from both sides: ${a}x = ${fmtInt(c - b)}. Divide by ${a}: x = ${fmtInt(x)}.` }; }
      if (f === 1) { const a = ri(2, 9), x = ri(2, 12), b = ri(1, 20), c = a * x - b;
        return { q: `${a}${X} ${MINUS} ${b} = ${fmtInt(c)}`, a: R(x), pre: 'x = ', m: `Add ${b} to both sides: ${a}x = ${a * x}. Divide by ${a}: x = ${x}.` }; }
      if (f === 2) { const a = ri(2, 6), k = ri(2, 10), b = ri(1, 12), x = a * k, c = k + b;
        return { q: `${X} ÷ ${a} + ${b} = ${c}`, a: R(x), pre: 'x = ', m: `Take ${b} from both sides: x ÷ ${a} = ${k}. Times by ${a}: x = ${x}.` }; }
      const a = ri(2, 5), x = ri(1, 10), b = ri(1, 9), c = a * (x + b);
      return { q: `${a}(${X} + ${b}) = ${c}`, a: R(x), pre: 'x = ', m: `Divide both sides by ${a}: x + ${b} = ${x + b}. Take ${b}: x = ${x}.` };
    } },
    { id: 'tri', topic: 'Area of triangles', icon: '🔺', hint: 'A triangle is half of a rectangle. Which rectangle?', gen() {
      const b = ri(4, 18), ht = ri(3, 14), A = R(b * ht, 2);
      return { q: 'Find the area.', fig: triSvg(b, ht), a: A, post: 'square cm', m: `Area = half of base × height = ${b} × ${ht} ÷ 2 = ${b * ht} ÷ 2 = ${fmtR(A)} square cm.` };
    } },
    { id: 'seq', topic: 'Sequences', icon: '🪜', hint: 'What changes from one number to the next? Is it the same each time?', gen() {
      const f = ri(0, 4);
      if (f === 0) { const s = ri(-5, 20), d = pick([-7, -6, -5, -4, -3, 3, 4, 6, 7, 8, 9, 11]); const xs = [0, 1, 2, 3].map((i) => s + i * d);
        return { q: `What comes next? ${xs.map(fmtInt).join(', ')}, …`, a: R(s + 4 * d), m: `Each step ${d > 0 ? 'adds ' + d : 'takes away ' + -d}: ${fmtInt(xs[3])} ${d > 0 ? '+' : MINUS} ${Math.abs(d)} = ${fmtInt(s + 4 * d)}.` }; }
      if (f === 1) { const s = ri(1, 5), r = pick([2, 3]); const xs = [0, 1, 2, 3].map((i) => s * Math.pow(r, i));
        return { q: `What comes next? ${xs.join(', ')}, …`, a: R(xs[3] * r), m: `Each number is ${r} times the one before: ${xs[3]} × ${r} = ${xs[3] * r}.` }; }
      if (f === 2) { const s = ri(1, 5); const xs = [0, 1, 2, 3].map((i) => (s + i) * (s + i));
        return { q: `What comes next? ${xs.join(', ')}, …`, a: R((s + 4) * (s + 4)), m: `These are square numbers: ${s + 4} × ${s + 4} = ${(s + 4) * (s + 4)}.` }; }
      if (f === 3) { const a = ri(1, 4), b = ri(a, 6); const xs = [a, b]; while (xs.length < 6) xs.push(xs[xs.length - 1] + xs[xs.length - 2]);
        return { q: `What comes next? ${xs.slice(0, 5).join(', ')}, …`, a: R(xs[5]), m: `Each number is the two before added: ${xs[3]} + ${xs[4]} = ${xs[5]}.` }; }
      const s = ri(2, 9), d = ri(3, 8), k = pick([10, 12, 15, 20]);
      return { q: `The sequence ${s}, ${s + d}, ${s + 2 * d}, … goes up by ${d} each time. What is term number ${k}?`, a: R(s + (k - 1) * d), m: `Term ${k} is ${k - 1} steps after the first: ${s} + ${k - 1} × ${d} = ${s + (k - 1) * d}.` };
    } },
    { id: 'word', topic: 'Word problem', icon: '🚆', hint: 'What do you need to find first? Write the steps in order.', gen() {
      const f = ri(0, 5);
      if (f === 0) { const P = ri(4, 15) * 20, A = ri(1, 3), C = ri(1, 3), tot = A * P + C * P / 2;
        return { q: `A train ticket costs ₹${P} for an adult. A child pays half. How much for ${A} adult${A > 1 ? 's' : ''} and ${C} child${C > 1 ? 'ren' : ''}?`, pre: '₹', a: R(tot),
          m: `Adults: ${A} × ${P} = ${A * P}. A child pays ${P / 2}, so ${C} × ${P / 2} = ${C * P / 2}. Total ${tot}.` }; }
      if (f === 1) { const S = ri(4, 12) * 10, T = pick([R(3, 2), R(2), R(5, 2), R(3), R(7, 2)]), D = R(S * T.n, T.d);
        return { q: `A train travels at ${S} km per hour for ${fmtR(T)} hours. How far does it go?`, post: 'km', a: D, m: `Distance = speed × time = ${S} × ${fmtR(T)} = ${fmtR(D)} km.` }; }
      if (f === 2) { const d = ri(12, 30), days = ri(5, 9), left = ri(10, 80), B = d * days + left;
        return { q: `A book has ${B} pages. Shakti reads ${d} pages a day. How many pages are left after ${days} days?`, a: R(left), m: `${d} × ${days} = ${d * days} pages read. ${B} ${MINUS} ${d * days} = ${left}.` }; }
      if (f === 3) { const s = ri(3, 12) * 10, wk = ri(3, 9), have = ri(1, 15) * 10, G = have + s * wk;
        return { q: `A game costs ₹${G}. You have ₹${have} and save ₹${s} a week. How many weeks until you can buy it?`, post: 'weeks', a: R(wk), m: `You still need ${G} ${MINUS} ${have} = ${G - have}. ${G - have} ÷ ${s} = ${wk} weeks.` }; }
      if (f === 4) { const C = ri(4, 9), S = pick([40, 48, 50, 60, 64, 72]), P = ri(Math.floor(C * S / 2), C * S - 5);
        return { q: `A train has ${C} carriages with ${S} seats in each. ${P} people are sitting down. How many seats are empty?`, a: R(C * S - P), m: `${C} × ${S} = ${C * S} seats. ${C * S} ${MINUS} ${P} = ${C * S - P}.` }; }
      const N = ri(2, 10) * 12, eat = N / 4, rest = N - eat, give = rest / 3;
      return { q: `There are ${N} grapes. Shakti eats ${fr(1, 4)} of them. Then she gives ${fr(1, 3)} of the rest to Appa. How many grapes are left?`, a: R(rest - give),
        m: `She eats ${N} ÷ 4 = ${eat}, leaving ${rest}. Appa gets ${rest} ÷ 3 = ${give}. ${rest} ${MINUS} ${give} = ${rest - give}.` };
    } },
    { id: 'fracx', topic: 'Fractions', icon: '🥧', frac: true, hint: 'Can you make the bottom numbers the same first?', gen() {
      let b = ri(2, 6), d = ri(2, 6); if (b === d) d = b === 6 ? 5 : b + 1;
      const a = ri(1, b - 1), c = ri(1, d - 1), L = b * d / gcd(b, d), A1 = a * L / b, C1 = c * L / d;
      const sub = Math.random() < 0.4 && A1 > C1;
      const top = sub ? A1 - C1 : A1 + C1, ans = R(top, L);
      const simp = ans.d !== L ? ' = ' + (ans.d === 1 ? String(ans.n) : ans.n + '/' + ans.d) : '';
      return { q: `${fr(a, b)} ${sub ? MINUS : '+'} ${fr(c, d)}`, a: ans,
        m: `Use ${L} as the bottom number: ${a}/${b} = ${A1}/${L} and ${c}/${d} = ${C1}/${L}. ${A1} ${sub ? MINUS : '+'} ${C1} = ${top}, so the answer is ${top}/${L}${simp}.` };
    } },
    { id: 'factor', topic: 'Factors and multiples', icon: '🧩', hint: 'List the factors (or multiples) of each number. Which ones are on both lists?', gen() {
      if (Math.random() < 0.5) {
        const g = pick([2, 3, 4, 5, 6, 7, 8, 9]); let p, q; do { p = ri(2, 7); q = ri(2, 7); } while (p === q || gcd(p, q) !== 1);
        const a = g * p, b = g * q;
        return { q: `What is the highest common factor of ${a} and ${b}?`, a: R(g), m: `${a} = ${g} × ${p} and ${b} = ${g} × ${q}. ${p} and ${q} share no factor, so the highest common factor is ${g}.` };
      }
      let a = ri(3, 10), b = ri(3, 12); if (a === b) b++;
      const l = a * b / gcd(a, b);
      const mult = []; for (let k = Math.max(a, b); k <= l; k += Math.max(a, b)) mult.push(k);
      return { q: `What is the smallest number that both ${a} and ${b} divide into exactly?`, a: R(l), m: `Multiples of ${Math.max(a, b)}: ${mult.join(', ')}. The first one that ${Math.min(a, b)} also divides into is ${l}.` };
    } },
  ];

  const LEVELS = { medium: { name: 'Medium', list: MEDIUM }, advanced: { name: 'Advanced', list: ADVANCED } };
  // Seconds per question for each time setting. 'off' means no timer at all.
  const TIMES = { relaxed: { medium: 60, advanced: 90 }, quick: { medium: 30, advanced: 45 }, off: null };
  const secsFor = (time, lvKey) => { const t = time in TIMES ? TIMES[time] : TIMES.relaxed; return t ? t[lvKey] : 0; };
  const SAVE = 'showdown:game';
  const BASE = 2; // 2 points for a correct answer. No bonus for speed or for answers in a row.
  const RANK = { medium: 0, advanced: 1 }; // who may take a second chance: your level must not be above the question's

  function makeQ(level, seen) {
    const L = LEVELS[level].list;
    for (let t = 0; t < 30; t++) {
      const tpl = TD.pick(L), q = tpl.gen();
      const key = tpl.id + '|' + q.q + '|' + (q.fig ? q.fig.replace(/<[^>]*>/g, '|') : '');
      if (seen && seen.has(key)) continue;
      if (seen) seen.add(key);
      return Object.assign({ tpl: tpl.id, topic: tpl.topic, icon: tpl.icon, hint: tpl.hint, frac: !!tpl.frac, pre: tpl.pre, post: tpl.post }, q);
    }
    const tpl = TD.pick(L);
    return Object.assign({ tpl: tpl.id, topic: tpl.topic, icon: tpl.icon, hint: tpl.hint, frac: !!tpl.frac, pre: tpl.pre, post: tpl.post }, tpl.gen());
  }

  const CSS = `
.game-showdown .sd-wrap { display: grid; gap: 12px; }
@media (min-width: 900px) and (orientation: landscape) {
  .game-showdown .sd-wrap.playing { grid-template-columns: 1.1fr 1fr; align-items: start; }
  .game-showdown .sd-wrap.playing .sd-head { grid-column: 1 / -1; }
}
.game-showdown .sd-head .turn { margin-bottom: 0; }
.game-showdown .sd-meta { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
.game-showdown .sd-card { position: relative; background: #fff; border-radius: 22px; padding: 18px 18px 22px; border: 3px solid var(--pc);
  box-shadow: 0 6px 0 var(--pc), 0 12px 24px rgba(0,0,0,.08); text-align: center; animation: sd-deal .35s cubic-bezier(.3,1.3,.5,1); overflow: hidden; }
.game-showdown .sd-card::before { content: ''; position: absolute; inset: 0 0 auto 0; height: 8px; background: repeating-linear-gradient(90deg, var(--pc) 0 18px, transparent 18px 28px); opacity: .35; }
@keyframes sd-deal { from { transform: translateY(30px) rotate(-3deg); opacity: 0; } to { transform: none; opacity: 1; } }
.game-showdown .sd-tag { font-size: .85rem; font-weight: 800; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); display: flex; align-items: center; justify-content: center; gap: 6px; }
.game-showdown .sd-tag .ic { font-size: 1.6rem; }
.game-showdown .sd-text { font-size: 1.7rem; font-weight: 800; line-height: 1.35; margin-top: 8px; }
.game-showdown .sd-text.long { font-size: 1.3rem; }
.game-showdown .sd-text.short { font-size: 2.6rem; }
.game-showdown .sd-fr { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; line-height: 1.05; margin: 0 2px; }
.game-showdown .sd-fr i { font-style: normal; padding: 0 3px; }
.game-showdown .sd-fr i:first-child { border-bottom: 3px solid currentColor; }
.game-showdown .sd-box { display: inline-block; width: 1.3em; height: 1.2em; border: 3px solid var(--coral); border-radius: 6px; vertical-align: -0.2em; background: #fff3ee; }
.game-showdown .sd-x { font-family: Georgia, 'Times New Roman', serif; font-weight: 700; }
.game-showdown .sd-fig { display: block; margin: 8px auto 0; max-width: min(260px, 70%); max-height: 20vh; width: auto; height: auto; }
@media (max-width: 520px) { .game-showdown .sd-fig { max-height: 120px; } }
.game-showdown .sd-fig text { font: 800 21px var(--font); fill: var(--ink); }
.game-showdown .sd-track { position: relative; height: 34px; margin: 12px 0 0 64px; }
.game-showdown .sd-rail { position: absolute; left: 0; right: 0; top: 22px; height: 6px; border-radius: 3px; background: repeating-linear-gradient(90deg, #b8ab94 0 4px, transparent 4px 14px), #e8dfcf; }
.game-showdown .sd-fill { position: absolute; left: 0; top: 22px; height: 6px; border-radius: 3px; background: var(--leaf); transition: width .25s linear, background .3s; }
.game-showdown .sd-train { position: absolute; top: -4px; font-size: 26px; line-height: 1; transform: scaleX(-1); transition: left .25s linear; }
.game-showdown .sd-secs { position: absolute; left: -64px; top: 8px; width: 56px; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--muted); }
.game-showdown .sd-track.low .sd-fill { background: var(--coral); }
.game-showdown .sd-track.low .sd-secs { color: var(--coral); }
.game-showdown .sd-ans { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 66px; background: #fffdf8; border: 3px solid var(--line);
  border-radius: 16px; font-size: 2.2rem; font-weight: 900; font-variant-numeric: tabular-nums; }
.game-showdown .sd-ans .unit { font-size: 1.1rem; color: var(--muted); font-weight: 800; }
.game-showdown .sd-ans .cur { display: inline-block; width: 3px; height: 1em; background: var(--pc); animation: sd-blink 1s steps(1) infinite; }
@keyframes sd-blink { 50% { opacity: 0; } }
.game-showdown .sd-ans.shake { animation: sd-shake .3s; border-color: var(--coral); }
.game-showdown .sd-ans.nope { border-color: var(--coral); }
.td-fx-token .sd-tok { display: flex; width: 100%; height: 100%; border-radius: 50%; align-items: center; justify-content: center;
  color: #fff; font: 900 15px/1 var(--td-font, system-ui, sans-serif); }
@keyframes sd-shake { 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); } }
.game-showdown .sd-right { display: flex; flex-direction: column; gap: 10px; }
.game-showdown .sd-hintrow { display: flex; align-items: center; gap: 10px; }
.game-showdown .sd-note { flex: 1; font-size: .92rem; color: var(--muted); font-weight: 700; line-height: 1.3; }
.game-showdown .sd-hintbtn { min-height: 44px; padding: 6px 16px; flex: none; }
.game-showdown .sd-pad { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.game-showdown .sd-key { min-height: 58px; font-variant-numeric: tabular-nums; border-radius: 14px; border: 0; background: linear-gradient(#fff, #f1ebe0); box-shadow: 0 3px 0 #d6ccb9;
  font-size: 1.6rem; font-weight: 900; color: var(--ink); }
.game-showdown .sd-key:active { transform: translateY(3px); box-shadow: none; }
.game-showdown .sd-key.fn { background: linear-gradient(#e6eef0, #d3e2e6); box-shadow: 0 3px 0 #a9c0c7; color: var(--rail-dark); font-size: 1.3rem; }
.game-showdown .sd-key.ok { grid-column: span 2; background: linear-gradient(#2f6d82, #1f4e5f); color: #fff; box-shadow: 0 3px 0 #0f2c36; }
.game-showdown .sd-result { border-radius: 18px; padding: 16px; text-align: center; animation: sd-deal .3s ease-out; }
.game-showdown .sd-result.good { background: #e3f4ef; border: 3px solid var(--leaf); }
.game-showdown .sd-result.bad { background: #fff0ea; border: 3px solid var(--coral); }
.game-showdown .sd-result h2 { margin-bottom: 4px; }
.game-showdown .sd-method { background: #fff; border-radius: 12px; padding: 10px 14px; margin: 10px 0; text-align: left; font-weight: 600; }
.game-showdown .sd-2nd { font-weight: 800; margin: 10px 0; }
.game-showdown .sd-steal { --pc: #888; background: var(--pc); color: #fff; border-color: var(--pc); box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 60%, black); }
.game-showdown .sd-right > .turn { margin: 0; }
.game-showdown .sd-method b { color: var(--rail); }
/* R6: the answer big, the method behind a button and drawn where it helps */
.game-showdown .sd-bigans { font-size: 2.5rem; font-weight: 900; line-height: 1.15; margin: 4px 0 8px; font-variant-numeric: tabular-nums; }
.game-showdown .sd-result .sd-ask { font-size: 1.1rem; font-weight: 700; }
.game-showdown .sd-method { font-size: 1.25rem; line-height: 1.4; }
.game-showdown .sd-draw { display: block; width: 100%; max-width: 440px; height: auto; margin: 8px auto 0; }
.game-showdown .sd-draw text { font: 800 18px var(--font); fill: var(--ink); }
.game-showdown .sd-draw text.lab { font-size: 17px; fill: #1f4e5f; }
.game-showdown .sd-draw text.sm { font-size: 14px; }
.game-showdown .sd-draw text.sum { font-size: 19px; fill: #a87f10; }
.game-showdown .sd-ans .sd-fr { font-size: .8em; }
.game-showdown .sd-ans .sd-fr i:last-child:empty::before { content: ''; display: inline-block; width: .7em; height: .9em; border: 2px dashed var(--muted); border-radius: 4px; vertical-align: middle; }
.game-showdown .sd-levels .name-row { justify-content: space-between; flex-wrap: wrap; }
.game-showdown .sd-levels .who { font-weight: 800; display: flex; align-items: center; gap: 10px; }
@media (max-width: 520px) {
  .game-showdown .sd-text { font-size: 1.4rem; }
  .game-showdown .sd-text.long { font-size: 1.08rem; }
  .game-showdown .sd-text.short { font-size: 2rem; }
  .game-showdown .sd-key { min-height: 50px; }
  .game-showdown .sd-meta { display: none; }
  .game-showdown .sd-wrap.playing .scorebar { display: none; }
  .game-showdown .sd-note { font-size: .85rem; }
  .game-showdown .sd-wrap { gap: 8px; }
  .game-showdown .sd-right { gap: 8px; }
  .game-showdown .sd-track { margin-top: 8px; }
  .game-showdown .sd-card { padding: 14px 12px 16px; }
  .game-showdown .sd-ans { min-height: 56px; font-size: 1.9rem; }
}
.rd-showdown { display: block; width: 100%; max-width: 420px; height: auto; margin: 8px 0; }
.rd-showdown text { font-family: var(--font); font-weight: 800; }
/* iPad portrait: a bigger keypad and answer box, easy to hit and read at arm's length */
@media (min-width: 700px) and (min-height: 1000px) and (orientation: portrait) {
  .game-showdown .sd-pad { gap: 12px; }
  .game-showdown .sd-key { min-height: 80px; font-size: 2rem; border-radius: 18px; box-shadow: 0 4px 0 #d6ccb9; }
  .game-showdown .sd-key.fn { font-size: 1.6rem; box-shadow: 0 4px 0 #a9c0c7; }
  .game-showdown .sd-key.ok { box-shadow: 0 4px 0 #0f2c36; }
  .game-showdown .sd-ans { min-height: 88px; font-size: 2.8rem; }
  .game-showdown .sd-result { padding: 22px; }
  .game-showdown .sd-bigans { font-size: 3rem; }
  .game-showdown .sd-result h2 { font-size: 1.6rem; }
  .game-showdown .sd-result p { font-size: 1.15rem; }
}
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-showdown *, .game-showdown *::before, .game-showdown *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
/* level badge (same look in every maths game) */
.game-showdown .lvl { display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px 3px 9px; border-radius: 999px; font-size: .82rem; font-weight: 800; white-space: nowrap; line-height: 1.5; }
.game-showdown .lvl.medium { background: #fbeccd; color: #6b4a00; }
.game-showdown .lvl.advanced { background: var(--rail); color: #fff; }
.game-showdown .lvl i { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
.game-showdown .lvl i b { width: 4px; border-radius: 1px; background: currentColor; opacity: .3; }
.game-showdown .lvl i b:nth-child(1) { height: 5px; } .game-showdown .lvl i b:nth-child(2) { height: 8px; } .game-showdown .lvl i b:nth-child(3) { height: 12px; }
.game-showdown .lvl.medium i b:nth-child(-n+2), .game-showdown .lvl.advanced i b { opacity: 1; }
`;

  const COACH = [
    'Say the question back in your own words. What is it asking for?',
    'Before you work it out, guess roughly how big the answer will be.',
    'Is there an easier number nearby you could start from?',
    'Which do you do first here, and why?',
    'How could you check your answer in a different way?',
    'Not your turn? Work it out on paper anyway. You might get a second chance.',
  ];

  TD.register({
    id: 'showdown',
    title: 'Maths Showdown',
    icon: '⚡',
    kind: 'board',
    players: '2–3',
    time: '15 min',
    skills: ['numbers', 'words'],
    blurb: 'Take turns answering maths questions. Everyone works on paper too: miss one, and someone else gets a second chance.',
    coach: COACH,
    debrief: [
      'Which question was the hardest? Show everyone how you would work it out now.',
      'Did anyone use a different method from the one the iPad showed?',
      'Which topic do you want more practice in?',
      'Was there a question you got wrong but now understand? What changed?',
      'Who took a second chance? How did they work it out when the first answer was wrong?',
    ],
    rules: `
      <h3>Goal</h3>
      <p class="goal">Answer maths questions right to score the most points.</p>
      <h3>Setting up</h3>
      <p>You need the iPad. Paper and a pencil help. Type your names, then pick rounds and time.</p>
      <p>Each player picks a level. <b>Medium</b> is about Grade 4–5. <b>Advanced</b> is about Grade 6–7.</p>
      <h3>On your turn</h3>
      <ol>
        <li>Tap <b>Show my question</b>. Read it out loud.</li>
        <li>Work it out. You can use paper. A small train shows the time left.</li>
        <li>Type your answer on the number pad. Tap <b>OK</b>.</li>
        <li>Say how you worked it out. Then tap <b>Compare with the iPad's way</b>. Was it the same?</li>
        <li>Pass the iPad to the next player.</li>
      </ol>
      <p><b>Second chance</b>: if you miss, the answer stays hidden. Another player can tap their name and try. They need a level the same as the question's, or easier.</p>
      <h3>How to win</h3>
      <p class="win">Right on your turn: <b>2</b> points. Right on a second chance: <b>1</b>. Most points at the end wins.</p>
      <h3>Example</h3>
      <svg class="rd-showdown" viewBox="0 0 420 200" role="img" aria-label="An order of operations question and its method">
        <rect x="6" y="6" width="408" height="110" rx="18" fill="#fff" stroke="#2a9d8f" stroke-width="3"/>
        <text x="210" y="34" text-anchor="middle" font-size="13" fill="#66707a">🧮 ORDER OF OPERATIONS</text>
        <text x="210" y="78" text-anchor="middle" font-size="34" fill="#23303a">6 + 4 × 5</text>
        <rect x="120" y="128" width="180" height="40" rx="12" fill="#e3f4ef" stroke="#2a9d8f" stroke-width="2"/>
        <text x="210" y="155" text-anchor="middle" font-size="22" fill="#23303a">26 ✓</text>
        <text x="210" y="190" text-anchor="middle" font-size="14" fill="#1f4e5f">Times first: 4 × 5 = 20. Then 6 + 20 = 26.</text>
      </svg>
      <ol>
        <li>Appa's Advanced question is 6 + 4 × 5.</li>
        <li>Times comes first: 4 × 5 = 20.</li>
        <li>Then 6 + 20 = 26. Appa types 26 and scores 2.</li>
        <li>Typing 50 would be wrong. That comes from doing 6 + 4 first.</li>
      </ol>
      <hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">
      <h3>Tips</h3>
      <ul>
        <li>Guess roughly how big the answer is first.</li>
        <li>If your answer is far from your guess, check again.</li>
        <li>Stuck? Tap <b>💡 Hint</b>. It asks a question that points the way. On the levels screen, <b>Hints for</b> picks who sees it.</li>
        <li>First game? Tap <b>👀 Show me how</b> on the levels screen for a guided first question.</li>
        <li>Speed never scores. Take your time and check.</li>
        <li>Type <b>−</b> for a minus number, <b>.</b> for a decimal, <b>/</b> for a fraction like 3/4.</li>
      </ul>
      <h3>Head starts</h3>
      <p>Give the grown-ups <b>Advanced</b> and the child <b>Medium</b>. Keep <b>Second chance</b> on.</p>
      <p>Then the child can try the grown-ups' questions. The grown-ups cannot try hers.</p>
      <p>Still uneven? The grown-up answers without paper and says each step out loud.</p>
      <h3>The maths inside</h3>
      <ul>
        <li><b>Medium</b>: adding, taking away and times tables.</li>
        <li>Also place value (what each digit is worth) and rounding.</li>
        <li>Also fractions, time, money, perimeter and area.</li>
        <li><b>Advanced</b>: order of operations (which sign comes first).</li>
        <li>Also negative numbers, decimals, percentages and powers.</li>
        <li>Also ratio, averages, equations and number patterns.</li>
      </ul>
      <h3>Did you know?</h3>
      <p>The iPad makes new questions every time, so they never run out.</p>
      <h3>Make it yours</h3>
      <ul>
        <li>Say your method out loud before you type. A clear method earns 1 extra point.</li>
        <li>Play as a team. Answer 10 questions together. How many can you get right?</li>
      </ul>`,
    _test: { MEDIUM, ADVANCED, parse, fmtR, R, eqR, makeQ, methodSvg },

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-showdown')) document.head.appendChild(h('style', { id: 'css-showdown' }, CSS));
      let rounds = TD.store.get('showdown:rounds', 5);
      let time = TD.store.get('showdown:time', 'relaxed');
      let steal = TD.store.get('showdown:steal', true);
      let iv = null, keyFn = null;
      let overT = null; // R5: the end card waits for the winner's glow
      const stop = () => { if (iv) { clearInterval(iv); iv = null; } if (overT) { clearTimeout(overT); overT = null; } };
      const cleanup = () => { stop(); if (keyFn) { document.removeEventListener('keydown', keyFn); keyFn = null; } };
      const snd = (n) => { if (TD.sound) TD.sound(n); };
      // R5: a "+n" chip in the player's colour flies from `from` to their score, which then rolls up.
      const award = (bar, i, from, oldV, newV, color) => {
        const cell = bar && bar.querySelectorAll('.pscore')[i], num = cell && cell.querySelector('b');
        if (!num) return Promise.resolve();
        num.textContent = String(oldV);
        const chip = '<span class="sd-tok" style="background:color-mix(in srgb, ' + color + ' 80%, #000)">+' + (newV - oldV) + '</span>';
        return TD.fx.sequence([
          () => (from ? TD.fx.arc({ html: chip, size: 46 }, from, num, { height: 70 }) : null),
          () => TD.fx.count(num, oldV, newV),
          () => TD.fx.pop(cell, { scale: 1.06, sound: 'pop' }),
        ]);
      };
      // Guided first question (R4). guiding: the clock waits while the guide talks.
      let guideNow = false, guiding = false;
      const dropGuide = () => {
        guiding = false;
        if (TD.guideCancel) TD.guideCancel();
        else document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove());
      };
      // R5: every screen change first finishes any motion still running.
      const leave = () => { if (TD.fx) TD.fx.skip(); cleanup(); dropGuide(); };
      // Hints for: 'all' | 'none' | a player's name (tied to the person, not the seat).
      let hintsFor = TD.store.get('showdown:hintsFor', 'all');
      const hintOK = (players, pi) => hintsFor === 'all' || hintsFor === players[pi].name || (hintsFor !== 'none' && !players.some((q) => q.name === hintsFor));
      const self = TD.get('showdown');

      const seg = (opts, get, set) => {
        const el = h('div', { class: 'seg' });
        const draw = () => { TD.clear(el); opts.forEach(([v, label]) => el.appendChild(h('button', { class: 'seg-btn' + (get() === v ? ' on' : ''), onclick: () => { set(v); draw(); } }, label))); };
        draw();
        return el;
      };

      function setup() {
        leave();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.q < saved.rounds * saved.players.length) {
          root.appendChild(h('div', { class: 'card setup mb' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(', ') + '. Round ' + (Math.floor(saved.q / saved.players.length) + 1) + ' of ' + saved.rounds + '.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Rounds'),
            seg([[3, '3'], [5, '5'], [8, '8']], () => rounds, (v) => { rounds = v; TD.store.set('showdown:rounds', v); }),
            h('p', { class: 'muted small mt' }, 'Each round, every player answers one question. Next you pick each player’s level.')),
          h('div', null, h('h3', null, 'Time for each question'),
            seg([['relaxed', 'Relaxed'], ['quick', 'Quick'], ['off', 'No timer']], () => time, (v) => { time = v; TD.store.set('showdown:time', v); }),
            h('p', { class: 'muted small mt' }, 'Relaxed: 60 seconds (Advanced 90). Quick: 30 seconds (Advanced 45). Speed never scores.')),
          h('div', null, h('h3', null, 'Second chances'),
            seg([[true, 'On'], [false, 'Off']], () => steal, (v) => { steal = v; TD.store.set('showdown:steal', v); }),
            h('p', { class: 'muted small mt' }, 'If a player misses, someone else may try for 1 point. They need the same level or an easier one.')));
        TD.playerSetup(root, { id: 'showdown', min: 2, max: 3, extra, startLabel: 'Next: pick levels' }, levelsScreen);
      }

      function levelsScreen(players) {
        TD.clear(root);
        const levels = TD.store.get('showdown:levels', ['medium', 'advanced', 'advanced']).slice();
        if (hintsFor !== 'all' && hintsFor !== 'none' && !players.some((q) => q.name === hintsFor)) hintsFor = 'all';
        const hintSeg = seg([['all', 'Everyone']].concat(players.map((q) => [q.name, q.name]), [['none', 'Nobody']]), () => hintsFor, (v) => { hintsFor = v; TD.store.set('showdown:hintsFor', v); });
        const box = h('div', { class: 'card setup sd-levels' }, h('h2', null, 'Pick a level for each player'),
          players.map((p, i) => h('div', { class: 'name-row' },
            h('span', { class: 'who' }, h('span', { class: 'dot', style: 'background:' + p.color }), p.name),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], () => levels[i], (v) => { levels[i] = v; TD.store.set('showdown:levels', levels); }))),
          h('p', { class: 'muted small' }, 'Medium is about Grade 4–5. Advanced is about Grade 6–7. Then tap Start.'),
          h('div', null, h('h3', null, '💡 Hints for'), hintSeg,
            h('p', { class: 'muted small mt' }, 'Who sees the Hint button. A grown-up can play without hints.')),
          h('button', { class: 'btn primary big', onclick: () => play({ players, levels: players.map((_, i) => levels[i]), rounds, time, steal, q: 0, scores: players.map(() => 0), right: players.map(() => 0), stole: players.map(() => 0), starter: 0 }) }, 'Start'),
          h('div', { class: 'row center' },
            h('button', { class: 'btn ghost', onclick: () => { guideNow = true; const b = box.querySelector('.btn.primary.big'); if (b) b.click(); } }, '👀 Show me how'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Back')));
        root.appendChild(box);
      }

      function play(g) {
        cleanup();
        if (!g.stole) g.stole = g.players.map(() => 0);
        const seen = new Set();
        const total = g.rounds * g.players.length;
        const save = () => TD.store.set(SAVE, g);
        if (g.q < total) save(); // R6: saved from Start, so leaving during the first question still offers Continue

        function turn() {
          leave();
          if (g.q >= total) return over();
          TD.clear(root);
          const pi = (g.starter + g.q) % g.players.length, p = g.players[pi], lv = LEVELS[g.levels[pi]];
          const secs = secsFor(g.time, g.levels[pi]);
          const bar = TD.scorebar(g.players); bar.update(g.scores, pi);
          const banner = TD.turnBanner(); banner.set(p, p.name + '’s question (' + lv.name + ')');
          const meta = h('div', { class: 'sd-meta' }, h('span', { class: 'chip' }, 'Round ' + (Math.floor(g.q / g.players.length) + 1) + ' of ' + g.rounds), h('span', { class: 'row', style: 'gap:6px' }, h('span', { class: 'lvl ' + (lv.name === 'Advanced' ? 'advanced' : 'medium') }, h('i', null, h('b'), h('b'), h('b')), lv.name), h('span', { class: 'chip' }, secs ? secs + ' s' : 'no timer')));
          const head = h('div', { class: 'sd-head' }, bar, meta, banner);
          const wrap = h('div', { class: 'sd-wrap', style: '--pc:' + p.color }, head);
          root.appendChild(wrap);
          wrap.appendChild(h('div', { class: 'card center stack', style: 'grid-column:1/-1' },
            h('div', { style: 'font-size:3rem' }, '⚡'),
            h('h2', null, p.name + ', ready?'),
            h('p', { class: 'muted' }, 'Round ' + (Math.floor(g.q / g.players.length) + 1) + ' of ' + g.rounds),
            h('p', null, 'A ' + lv.name + ' question. ' + (secs ? 'You have ' + secs + ' seconds. ' : 'There is no timer. ') + 'Speed does not score.'),
            h('p', { class: 'muted small' }, 'Tap Show my question and read it out loud. Everyone else works it out on paper too.' + (g.steal === false ? '' : ' If ' + p.name + ' misses, someone else gets a second chance.')),
            h('button', { class: 'btn primary big', onclick: () => ask(wrap, pi) }, 'Show my question')));
          if (g.q === 0) {
            const runGuide = () => {
              guiding = true;
              const hint = hintOK(g.players, pi);
              return TD.guide([
                { target: () => wrap.querySelector('.btn.primary.big'), text: 'Tap Show my question.', wait: 500 },
                { target: () => wrap.querySelector('.sd-card'), text: p.name + ', read it out loud. Everyone else works it out on paper too. The clock waits while I talk.', next: true },
                { target: () => wrap.querySelector('.sd-ans'), text: 'Your answer shows here. Type it on the keys below, then tap OK. A right answer scores 2. Speed never scores.' + (hint ? '' : ' Your go.'), next: true },
                hint ? { target: () => wrap.querySelector('.sd-hintbtn'), text: 'Stuck? Tap Hint. It asks a question that helps. Your go.', next: true } : null,
              ].filter(Boolean), { id: 'showdown' }).then(() => { guiding = false; });
            };
            if (guideNow) { guideNow = false; runGuide(); } else TD.offerGuide('showdown', runGuide);
          }
        }

        // Answer box + number pad. onOk(value, typed) runs once, with a parsed answer.
        function entryPad(Q, onOk) {
          let input = '', locked = false;
          const ans = h('div', { class: 'sd-ans' });
          const note = h('div', { class: 'sd-note' }, Q.frac ? 'Type a fraction with the / key, like 3/4. Then tap OK.' : 'Type your answer, then tap OK.');
          const paintAns = () => {
            TD.clear(ans);
            if (Q.pre) ans.appendChild(h('span', { class: 'unit' }, Q.pre));
            // R6: once "/" is typed, the answer is drawn as a stacked fraction, like the question.
            const sl = input.indexOf('/');
            if (sl >= 0) {
              const top = input.slice(0, sl), neg2 = top.startsWith('-');
              if (neg2) ans.appendChild(h('span', null, MINUS));
              ans.appendChild(h('span', { class: 'sd-fr' }, h('i', null, neg2 ? top.slice(1) : top), h('i', null, input.slice(sl + 1))));
            } else ans.appendChild(h('span', null, input.replace(/-/g, MINUS)));
            ans.appendChild(h('span', { class: 'cur' }));
            if (Q.post) ans.appendChild(h('span', { class: 'unit' }, Q.post));
          };
          const press = (k) => {
            if (locked) return;
            if (k === 'ok') {
              if (!input) return;
              const val = parse(input);
              if (!val) {
                snd('nope');
                note.textContent = 'Type a number like 12, ' + MINUS + '3, 2.5 or 3/4.';
                ans.classList.add('nope'); TD.fx.shake(ans);
                return;
              }
              locked = true;
              onOk(val, input);
              return;
            }
            if (k === 'del') input = input.slice(0, -1);
            else if (k === '-') input = input.startsWith('-') ? input.slice(1) : '-' + input;
            else if (input.replace('-', '').length < 9) {
              if (k === '.' && /[./]/.test(input)) return;
              if (k === '/' && (/[./]/.test(input) || !/\d$/.test(input))) return;
              input += k;
            }
            ans.classList.remove('nope');
            snd('tap');
            paintAns();
          };
          const K = (label, k, cls) => h('button', { class: 'sd-key' + (cls ? ' ' + cls : ''), onclick: () => press(k), 'aria-label': k }, label);
          const pad = h('div', { class: 'sd-pad' },
            K('7', '7'), K('8', '8'), K('9', '9'), K('⌫', 'del', 'fn'),
            K('4', '4'), K('5', '5'), K('6', '6'), K(MINUS, '-', 'fn'),
            K('1', '1'), K('2', '2'), K('3', '3'), K('/', '/', 'fn'),
            K('0', '0'), K('.', '.', 'fn'), K('OK', 'ok', 'ok'));
          if (keyFn) document.removeEventListener('keydown', keyFn);
          keyFn = (e) => {
            const map = { Backspace: 'del', Enter: 'ok', '-': '-', '.': '.', '/': '/' };
            const k = /^[0-9]$/.test(e.key) ? e.key : map[e.key];
            if (k) { e.preventDefault(); press(k); }
          };
          document.addEventListener('keydown', keyFn);
          paintAns();
          return { ans, note, pad, lock: () => { locked = true; } };
        }

        function ask(wrap, pi) {
          const lvKey = g.levels[pi], secs = secsFor(g.time, lvKey);
          const showBtn = wrap.querySelector('.btn.primary.big');
          const dealFrom = showBtn ? TD.fx.where(showBtn) : null;
          const Q = makeQ(lvKey, seen);
          self._current = Q; // read by the self-test only
          while (wrap.children.length > 1) wrap.removeChild(wrap.lastChild);
          wrap.classList.add('playing');
          const plain = Q.q.replace(/<[^>]+>/g, '');
          const card = h('div', { class: 'sd-card' },
            h('div', { class: 'sd-tag' }, h('span', { class: 'ic' }, Q.icon), Q.topic),
            h('div', { class: 'sd-text' + (plain.length > 40 ? ' long' : plain.length <= 18 ? ' short' : ''), html: Q.q }),
            Q.fig ? h('div', { html: Q.fig }) : null);
          const fill = h('div', { class: 'sd-fill' }), train = h('div', { class: 'sd-train' }, '🚂'), secsEl = h('div', { class: 'sd-secs' });
          const track = h('div', { class: 'sd-track' }, h('div', { class: 'sd-rail' }), fill, train, secsEl);
          const left = h('div', null, card, track);
          let done = false;
          const E = entryPad(Q, (val, typed) => submit(false, val, typed));
          let hintShown = false;
          const hintBtn = hintOK(g.players, pi) ? h('button', { class: 'btn ghost sd-hintbtn', onclick: () => { if (!hintShown) { hintShown = true; E.note.textContent = '🧢 ' + Q.hint; } } }, '💡 Hint') : null;
          const right = h('div', { class: 'sd-right' }, E.ans, h('div', { class: 'sd-hintrow' }, E.note, hintBtn), E.pad);
          wrap.appendChild(left);
          wrap.appendChild(right);
          // R5: the question card is dealt from the button that asked for it. The clock starts once it has landed.
          let dealing = !!dealFrom && !TD.fx.still();
          if (dealing) card.style.animation = 'none'; // the CSS deal would fight the flight
          if (dealing) TD.fx.move(card, null, { from: dealFrom, duration: 0.38, lift: 1.04, sound: 'page' }).then(() => { dealing = false; });

          // used: time spent on this question; it does not grow while the guide is open.
          const ms = secs * 1000; let used = 0, tLast = Date.now(), lastS = null;
          const paintT = () => {
            const now = Date.now(); if (!guiding && !dealing) used += now - tLast; tLast = now;
            const leftMs = Math.max(0, ms - used), frac = leftMs / ms, s = Math.ceil(leftMs / 1000);
            fill.style.width = (frac * 100) + '%';
            train.style.left = 'calc(' + (frac * 100) + '% - ' + (frac * 30) + 'px)';
            secsEl.textContent = s + ' s';
            track.classList.toggle('low', s <= 5);
            if (s !== lastS) { if (s <= 5 && s > 0 && lastS != null) TD.beep('tick'); lastS = s; }
            if (leftMs <= 0) submit(true);
          };
          if (secs) { paintT(); iv = setInterval(paintT, 200); } else track.classList.add('hidden');

          const p = g.players[pi];
          const unit = (Q.pre && Q.pre !== 'x = ' ? Q.pre : '') + fmtR(Q.a, Q.frac) + (Q.post ? ' ' + Q.post : '');
          const shown = (Q.pre === 'x = ' ? 'x = ' : '') + unit;
          // R6: the big answer on the result card: a fraction answer is drawn stacked, like the question.
          const fracAns = Q.a.d !== 1 && (Q.frac || !terminates(Q.a.d));
          const shownHtml = !fracAns ? TD.esc(shown) : (Q.pre === 'x = ' ? 'x = ' : Q.pre ? TD.esc(Q.pre) : '') + (Q.a.n < 0 ? MINUS : '') + fr(Math.abs(Q.a.n), Q.a.d) + (Q.post ? ' ' + TD.esc(Q.post) : '');
          const typedTxt = (t) => t.replace(/-/g, MINUS);
          const repaintBar = () => { const bar = wrap.querySelector('.scorebar'); if (bar && bar.update) bar.update(g.scores, pi); };
          const nextLabel = () => { const nextP = g.q < total ? g.players[(g.starter + g.q) % g.players.length] : null; return nextP ? 'Next: ' + nextP.name : 'Final scores'; };

          // R5: points fly from the answer box to the scorer's score, which rolls up. The new score is saved first.
          const flyPoints = (i, from, oldV) => {
            const bar = wrap.querySelector('.scorebar');
            award(bar, i, from, oldV, g.scores[i], g.players[i].color);
          };
          function submit(timeUp, val, typed) {
            if (done) return;
            done = true;
            E.lock();
            cleanup();
            TD.fx.skip();
            track.classList.add('hidden');
            const ok = !!val && eqR(val, Q.a);
            const was = g.scores[pi], from = TD.fx.where(E.ans);
            if (ok) { g.right[pi]++; g.scores[pi] += BASE; snd('chime'); } else TD.beep('bad');
            g.q++;
            save();
            repaintBar();
            if (ok) flyPoints(pi, from, was);
            const said = timeUp ? 'Time is up.' : p.name + ' said ' + typedTxt(typed) + '.';
            if (ok) return result(true, timeUp, said, []);
            // Second chance: another player who worked it out on paper may try, for 1 point. Only players at the
            // same level as the question or lower (a Medium player may try an Advanced question, not the other way).
            const can = g.steal === false ? [] : g.players.map((_, i) => i).filter((i) => i !== pi && RANK[g.levels[i]] <= RANK[lvKey]);
            if (can.length) second(can, timeUp, said, []); else result(false, timeUp, said, []);
          }

          function second(can, timeUp, said, tries) {
            TD.clear(right);
            const left2 = can.filter((i) => !tries.some((t) => t.i === i));
            right.appendChild(h('div', { class: 'sd-result bad' },
              h('h2', null, tries.length ? 'Not that either' : timeUp ? 'Time is up' : 'Not this time'),
              h('p', null, said + ' ' + tries.map((t) => g.players[t.i].name + ' said ' + typedTxt(t.typed) + '.').join(' ')),
              h('p', { class: 'sd-2nd' }, '🔁 Second chance for 1 point. Worked it out on paper? Keep it secret. Tap your name and type it.'),
              h('div', { class: 'row center' }, left2.map((i) => h('button', {
                class: 'btn sd-steal', style: '--pc:' + g.players[i].color,
                onclick: () => tryIt(i, can, timeUp, said, tries),
              }, g.players[i].name + ' tries'))),
              h('button', { class: 'btn ghost wide mt', onclick: () => result(false, timeUp, said, tries) }, 'Nobody: show the answer')));
          }

          function tryIt(i, can, timeUp, said, tries) {
            TD.clear(right);
            const who = g.players[i];
            const banner = TD.turnBanner(); banner.set(who, who.name + ': type your answer, then tap OK');
            const E2 = entryPad(Q, (val, typed) => {
              const ok2 = eqR(val, Q.a);
              tries = tries.concat([{ i, typed, ok: ok2 }]);
              if (ok2) {
                const was = g.scores[i], from = TD.fx.where(E2.ans);
                g.scores[i] += 1; g.stole[i] = (g.stole[i] || 0) + 1;
                save(); repaintBar(); snd('chime');
                result(false, timeUp, said, tries);
                flyPoints(i, from, was);
                return;
              }
              TD.beep('bad');
              if (can.some((j) => !tries.some((t) => t.i === j))) second(can, timeUp, said, tries);
              else result(false, timeUp, said, tries);
            });
            right.appendChild(banner);
            right.appendChild(E2.ans);
            right.appendChild(h('div', { class: 'sd-hintrow' }, E2.note, h('button', { class: 'btn ghost sd-hintbtn', onclick: () => second(can, timeUp, said, tries) }, 'Back')));
            right.appendChild(E2.pad);
          }

          function result(ok, timeUp, said, tries) {
            if (keyFn) { document.removeEventListener('keydown', keyFn); keyFn = null; }
            const got = tries.find((t) => t.ok);
            const gp = got ? g.players[got.i] : null;
            TD.clear(right);
            // R6: the family explains first; the iPad's method waits behind a button (say it, then check it).
            const method = h('div', { class: 'sd-method hidden' }, h('b', null, 'The iPad\'s way: '), Q.m, Q.d ? h('div', { html: methodSvg(Q.d) }) : null);
            const cmpBtn = h('button', { class: 'btn ghost wide sd-cmp', onclick: () => { method.classList.remove('hidden'); cmpBtn.classList.add('hidden'); } },
              ok || got ? 'Compare with the iPad\'s way' : 'Show the iPad\'s way');
            right.appendChild(h('div', { class: 'sd-result ' + (ok || got ? 'good' : 'bad') },
              h('h2', null, ok ? 'Correct' : got ? gp.name + ' got it' : timeUp && !tries.length ? 'Time is up' : 'Not this time'),
              h('div', { class: 'sd-bigans', html: shownHtml }),
              ok ? null : h('p', null, said + ' ' + tries.map((t) => g.players[t.i].name + ' said ' + typedTxt(t.typed) + '.').join(' ')),
              h('p', { class: 'sd-ask' }, ok ? p.name + ', tell the others how you did it.'
                : got ? gp.name + ', tell the others how you did it. Then find the step that went wrong for ' + p.name + '.'
                  : 'Who can find a way to get ' + shown + '? Say it out loud first.'),
              cmpBtn, method,
              h('p', { class: 'small' }, (ok ? '+' + BASE + ' points.' : got ? '+1 point for ' + gp.name + '.' : 'No points this time.') + ' Then pass the iPad on.'),
              h('button', { class: 'btn primary big wide mt', onclick: turn }, nextLabel())));
          }
        }

        function over() {
          leave();
          TD.store.del(SAVE);
          TD.clear(root);
          const best = Math.max(...g.scores);
          const winners = g.players.filter((_, i) => g.scores[i] === best);
          const bar = TD.scorebar(g.players); bar.update(g.scores, -1);
          const nm = winners.map((p) => p.name);
          const title = winners.length > 1 ? 'A tie: ' + nm.slice(0, -1).join(', ') + ' and ' + nm[nm.length - 1] : winners[0].name + ' wins!';
          const ranked = g.players.map((p, i) => [p, i]).sort((a, b) => g.scores[b[1]] - g.scores[a[1]]);
          root.appendChild(bar);
          root.appendChild(h('div', { class: 'card game-over' },
            h('h2', null, title),
            h('ul', { class: 'stack mt', style: 'list-style:none' }, ranked.map(([p, i]) => h('li', { style: 'font-weight:800;color:' + p.color },
              p.name + ': ' + g.scores[i] + ' points. ' + (g.right[i] ? '✅ ' : '') + g.right[i] + ' of ' + g.rounds + ' right (' + LEVELS[g.levels[i]].name + ')' + (g.stole[i] ? '. 🔁 ' + g.stole[i] + ' second chance' + (g.stole[i] > 1 ? 's' : '') : '')))),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary big', onclick: () => play({ players: g.players, levels: g.levels, rounds: g.rounds, time: g.time, steal: g.steal, q: 0, scores: g.players.map(() => 0), right: g.players.map(() => 0), stole: g.players.map(() => 0), starter: (g.starter + 1) % g.players.length }) }, 'Play again'),
              h('button', { class: 'btn ghost', onclick: setup }, 'Change players'))));
          // Why: each player's points, made of right answers (2 each) and second chances (1 each).
          const why = ranked.map(([p, i]) => p.name + ' ' + g.scores[i] + ' (' + (g.right[i] ? g.right[i] + ' ✅' : 'none right') + (g.stole[i] ? ', ' + g.stole[i] + ' 🔁' : '') + ')').join(', ')
            + '. ✅ right answer: 2 points.' + (g.steal === false ? '' : ' 🔁 second chance: 1 point.');
          // R5: the winner's score lights up on the board first, then the end card.
          const cells = bar.querySelectorAll('.pscore');
          const wEls = winners.map((p) => cells[g.players.indexOf(p)]).filter(Boolean);
          TD.fx.glowLine(wEls, winners[0].color);
          if (wEls[0] && winners.length === 1) TD.fx.burst(wEls[0], winners[0].color);
          // R6: talk-about-it questions that fit this game's settings (no second-chance question when they were off).
          const own = (self.debrief || []).filter((q) => g.steal !== false || !/second chance/i.test(q));
          const questions = TD.shuffle(own).concat(TD.shuffle(TD.DEBRIEF || []));
          const end = () => { overT = null; TD.gameOver({ title, sub: why, color: winners[0].color, winner: winners.length > 1 ? winners : winners[0], players: g.players, questions }); };
          if (TD.fx.still()) end(); else overT = setTimeout(end, 900);
        }

        turn();
      }

      setup();
      return leave;
    },
  });
})();
