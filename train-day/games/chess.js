// games/chess.js — Chess, pass-the-iPad, 2 players. Full rules: check, castling, en passant,
// promotion, checkmate, stalemate, insufficient material, threefold repetition and the 50-move rule.
// Draw rules: stalemate, too-little-material, fivefold repetition and 75 moves are declared by the app.
// Threefold repetition and 50 moves give a "Claim draw" button (as in real chess).
(function () {
  'use strict';
  const ID = 'chess';
  const SAVE = 'chess:game';
  const OPTS = 'chess:opts';

  // ======================= engine =======================
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
  const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const ALL = DIAG.concat(ORTH);
  const FILES = 'abcdefgh';
  const sqName = (i) => FILES[i & 7] + (8 - (i >> 3));
  const sqIdx = (s) => (8 - +s[1]) * 8 + FILES.indexOf(s[0]);
  const colOf = (p) => (p === p.toUpperCase() ? 'w' : 'b');
  const other = (c) => (c === 'w' ? 'b' : 'w');
  const typeOf = (p) => p.toLowerCase();

  function fromFEN(fen) {
    const [pos, turn, cas, ep, half, full] = fen.split(' ');
    const b = [];
    for (const ch of pos.replace(/\//g, '')) {
      if (/\d/.test(ch)) for (let k = 0; k < +ch; k++) b.push(null);
      else b.push(ch);
    }
    return { b, turn: turn || 'w', cas: !cas || cas === '-' ? '' : cas, ep: !ep || ep === '-' ? -1 : sqIdx(ep), half: +half || 0, full: +full || 1 };
  }

  function attacked(b, sq, by) {
    const r = sq >> 3, c = sq & 7, W = by === 'w';
    const P = W ? 'P' : 'p', N = W ? 'N' : 'n', K = W ? 'K' : 'k', B = W ? 'B' : 'b', R = W ? 'R' : 'r', Q = W ? 'Q' : 'q';
    const pr = W ? r + 1 : r - 1;
    if (pr >= 0 && pr < 8) {
      if (c > 0 && b[pr * 8 + c - 1] === P) return true;
      if (c < 7 && b[pr * 8 + c + 1] === P) return true;
    }
    for (const [dr, dc] of KN) {
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === N) return true;
    }
    for (const [dr, dc] of ALL) {
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === K) return true;
    }
    for (const [dr, dc] of DIAG) {
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr * 8 + cc];
        if (p) { if (p === B || p === Q) return true; break; }
        rr += dr; cc += dc;
      }
    }
    for (const [dr, dc] of ORTH) {
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr * 8 + cc];
        if (p) { if (p === R || p === Q) return true; break; }
        rr += dr; cc += dc;
      }
    }
    return false;
  }

  function pseudo(s) {
    const out = [], b = s.b, me = s.turn, W = me === 'w', opp = other(me);
    const add = (from, to, extra) => out.push(Object.assign({ from, to, piece: b[from], cap: b[to] || null }, extra));
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p || colOf(p) !== me) continue;
      const t = typeOf(p), r = i >> 3, c = i & 7;
      if (t === 'p') {
        const d = W ? -1 : 1, start = W ? 6 : 1, last = W ? 0 : 7, r1 = r + d;
        const pushP = (to, extra) => {
          if ((to >> 3) === last) for (const q of 'qrbn') add(i, to, Object.assign({ promo: q }, extra));
          else add(i, to, extra);
        };
        if (r1 >= 0 && r1 < 8) {
          if (!b[r1 * 8 + c]) {
            pushP(r1 * 8 + c);
            if (r === start && !b[(r + 2 * d) * 8 + c]) add(i, (r + 2 * d) * 8 + c, { dbl: true });
          }
          for (const dc of [-1, 1]) {
            const cc = c + dc;
            if (cc < 0 || cc > 7) continue;
            const to = r1 * 8 + cc, q = b[to];
            if (q && colOf(q) === opp) pushP(to);
            else if (!q && to === s.ep) add(i, to, { ep: true, cap: W ? 'p' : 'P' });
          }
        }
      } else if (t === 'n' || t === 'k') {
        for (const [dr, dc] of t === 'n' ? KN : ALL) {
          const rr = r + dr, cc = c + dc;
          if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
          const q = b[rr * 8 + cc];
          if (!q || colOf(q) === opp) add(i, rr * 8 + cc);
        }
        if (t === 'k') {
          const home = W ? 60 : 4;
          if (i === home && !attacked(b, home, opp)) {
            const kS = W ? 'K' : 'k', qS = W ? 'Q' : 'q', R = W ? 'R' : 'r';
            if (s.cas.includes(kS) && b[home + 3] === R && !b[home + 1] && !b[home + 2] &&
                !attacked(b, home + 1, opp) && !attacked(b, home + 2, opp)) add(i, home + 2, { castle: 'K' });
            if (s.cas.includes(qS) && b[home - 4] === R && !b[home - 1] && !b[home - 2] && !b[home - 3] &&
                !attacked(b, home - 1, opp) && !attacked(b, home - 2, opp)) add(i, home - 2, { castle: 'Q' });
          }
        }
      } else {
        for (const [dr, dc] of t === 'b' ? DIAG : t === 'r' ? ORTH : ALL) {
          let rr = r + dr, cc = c + dc;
          while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
            const q = b[rr * 8 + cc];
            if (q) { if (colOf(q) === opp) add(i, rr * 8 + cc); break; }
            add(i, rr * 8 + cc);
            rr += dr; cc += dc;
          }
        }
      }
    }
    return out;
  }

  // Rook squares for castling: [from, to] by king destination.
  const CASTLE_ROOK = { 62: [63, 61], 58: [56, 59], 6: [7, 5], 2: [0, 3] };

  function make(s, m) {
    const b = s.b.slice(), p = b[m.from], W = s.turn === 'w';
    b[m.to] = m.promo ? (W ? m.promo.toUpperCase() : m.promo) : p;
    b[m.from] = null;
    if (m.ep) b[m.to + (W ? 8 : -8)] = null;
    if (m.castle) { const [rf, rt] = CASTLE_ROOK[m.to]; b[rt] = b[rf]; b[rf] = null; }
    let cas = s.cas;
    const strip = (ch) => { cas = cas.replace(ch, ''); };
    if (p === 'K') { strip('K'); strip('Q'); }
    if (p === 'k') { strip('k'); strip('q'); }
    if (m.from === 63 || m.to === 63) strip('K');
    if (m.from === 56 || m.to === 56) strip('Q');
    if (m.from === 7 || m.to === 7) strip('k');
    if (m.from === 0 || m.to === 0) strip('q');
    return {
      b, turn: other(s.turn), cas, ep: m.dbl ? (m.from + m.to) / 2 : -1,
      half: typeOf(p) === 'p' || m.cap ? 0 : s.half + 1,
      full: s.full + (W ? 0 : 1),
    };
  }

  const kingSq = (b, c) => b.indexOf(c === 'w' ? 'K' : 'k');
  const inCheck = (s) => attacked(s.b, kingSq(s.b, s.turn), other(s.turn));
  function legal(s) {
    return pseudo(s).filter((m) => {
      const n = make(s, m);
      return !attacked(n.b, kingSq(n.b, s.turn), n.turn);
    });
  }

  function posKey(s, lg) {
    return s.b.map((p) => p || '.').join('') + s.turn + s.cas + (lg.some((m) => m.ep) ? s.ep : '');
  }

  function insufficient(b) {
    const minors = [];
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p) continue;
      const t = typeOf(p);
      if (t === 'k') continue;
      if (t === 'p' || t === 'r' || t === 'q') return false;
      minors.push([t, ((i >> 3) + (i & 7)) % 2]);
    }
    if (minors.length <= 1) return true;
    return minors.every((m) => m[0] === 'b' && m[1] === minors[0][1]);
  }

  function san(s, m, lg, nextLg, nextCheck) {
    let base;
    const t = typeOf(m.piece);
    if (m.castle) base = m.castle === 'K' ? 'O-O' : 'O-O-O';
    else if (t === 'p') base = (m.cap ? FILES[m.from & 7] + 'x' : '') + sqName(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '');
    else {
      const rivals = lg.filter((o) => o.piece === m.piece && o.to === m.to && o.from !== m.from);
      let dis = '';
      if (rivals.length) {
        const sameFile = rivals.some((o) => (o.from & 7) === (m.from & 7));
        const sameRank = rivals.some((o) => (o.from >> 3) === (m.from >> 3));
        dis = !sameFile ? FILES[m.from & 7] : !sameRank ? String(8 - (m.from >> 3)) : sqName(m.from);
      }
      base = t.toUpperCase() + dis + (m.cap ? 'x' : '') + sqName(m.to);
    }
    return base + (nextCheck ? (nextLg.length ? '+' : '#') : '');
  }

  // A record of a whole game, built by replaying moves [{f, t, p}] from the start.
  // hc = { color, piece, mode }. mode 'pawns' is Pawn battle: kings and pawns only, the first pawn to reach
  // the far end wins. Head start ("odds"): side `color` starts without some pieces (HC_OFF lists the squares,
  // white's then black's).
  const HC_OFF = {
    n: [[57], [1]], r: [[56], [0]], q: [[59], [3]], qr: [[59, 56], [3, 0]], qrr: [[59, 56, 63], [3, 0, 7]],
    p1: [[48], [8]], p2: [[48, 55], [8, 15]],
  };
  // Talk-about-it questions for Pawn battle (the general chess ones talk about pieces and points).
  const PAWN_DEBRIEF = [
    'Which pawn got through? Why could nobody stop it?',
    'When two pawns met head on, what happened next?',
    'Did a king help in this game? How?',
    'Was there a moment when a pawn could not be stopped any more? When did you notice?',
  ];
  const HC_LABEL = { n: 'a knight', r: 'a rook', q: 'the queen', qr: 'the queen and a rook', qrr: 'the queen and both rooks',
    p1: 'one pawn', p2: 'two pawns' };
  function startState(hc) {
    const s = fromFEN(START);
    if (hc && hc.mode === 'pawns') {
      for (let i = 0; i < 64; i++) if (s.b[i] && !/[pk]/i.test(s.b[i])) s.b[i] = null;
      s.cas = '';
    }
    if (hc && hc.color && HC_OFF[hc.piece]) {
      const W = hc.color === 'w';
      for (const sq of HC_OFF[hc.piece][W ? 0 : 1]) {
        s.b[sq] = null;
        if (sq === 56 || sq === 0) s.cas = s.cas.replace(W ? 'Q' : 'q', '');
        if (sq === 63 || sq === 7) s.cas = s.cas.replace(W ? 'K' : 'k', '');
      }
    }
    return s;
  }
  function newRecord(hc) {
    const s = startState(hc), lg = legal(s);
    return { s, lg, check: false, keys: [posKey(s, lg)], sans: [], caps: { w: [], b: [] }, log: [], moves: [], mode: (hc && hc.mode) || 'full' };
  }
  function findMove(rec, mv) {
    return rec.lg.find((o) => o.from === mv.f && o.to === mv.t && (o.promo || '') === (mv.p || '')) || null;
  }
  function push(rec, m) {
    const s = rec.s, n = make(s, m), nl = legal(n), chk = inCheck(n);
    rec.sans.push(san(s, m, rec.lg, nl, chk));
    if (m.cap) rec.caps[s.turn].push(m.cap);
    rec.log.push(m);
    rec.moves.push(m.promo ? { f: m.from, t: m.to, p: m.promo } : { f: m.from, t: m.to });
    rec.s = n; rec.lg = nl; rec.check = chk;
    rec.keys.push(posKey(n, nl));
    return rec;
  }
  function replay(moves, hc) {
    const rec = newRecord(hc);
    for (const mv of moves || []) {
      const m = findMove(rec, mv);
      if (!m) break;
      push(rec, m);
    }
    return rec;
  }
  // { over, winner ('w'|'b'), draw, reason, claim, check }
  function status(rec) {
    const s = rec.s, lastM = rec.log[rec.log.length - 1];
    if (rec.mode === 'pawns' && lastM && lastM.promo) return { over: true, winner: colOf(lastM.piece), reason: 'race' };
    if (!rec.lg.length) return rec.check
      ? { over: true, winner: other(s.turn), reason: 'checkmate' }
      : { over: true, draw: true, reason: 'stalemate' };
    if (insufficient(s.b)) return { over: true, draw: true, reason: 'material' };
    const k = rec.keys[rec.keys.length - 1];
    const rep = rec.keys.filter((x) => x === k).length;
    if (rep >= 5) return { over: true, draw: true, reason: 'fivefold' };
    if (s.half >= 150) return { over: true, draw: true, reason: 'seventyfive' };
    return { over: false, check: rec.check, claim: rep >= 3 ? 'threefold' : s.half >= 100 ? 'fifty' : null };
  }

  // Teaching mode: squares of `me`'s knights, bishops, rooks and queens that the other side can win.
  function hanging(s, me) {
    const opp = other(me);
    const t = s.turn === opp ? s : Object.assign({}, s, { turn: opp, ep: -1 });
    const res = new Map();
    for (const x of legal(t)) {
      if (!x.cap || x.ep) continue;
      const v = VAL[typeOf(x.cap)];
      if (v < 3) continue;
      const av = VAL[typeOf(x.piece)];
      if (!attacked(s.b, x.to, me) || av < v) res.set(x.to, typeOf(x.cap));
    }
    return res;
  }
  function hangWarning(s, m) {
    const n = make(s, m);
    if (!legal(n).length) return null;
    const before = hanging(s, s.turn), after = hanging(n, s.turn);
    const list = [];
    for (const [sq, t] of after) {
      if (sq === m.to) {
        const mine = VAL[m.promo || typeOf(m.piece)];
        if (m.cap && VAL[typeOf(m.cap)] >= mine) continue;
        list.push([sq, t]);
      } else if (!before.has(sq)) list.push([sq, t]);
    }
    if (!list.length) return null;
    list.sort((a, b) => VAL[b[1]] - VAL[a[1]]);
    const parts = list.slice(0, 2).map(([sq, t]) => NAME[t] + ' on ' + sqName(sq));
    // squares: where the pieces in danger would stand after the move
    return { text: 'Your ' + parts.join(' and your ') + ' could be taken for free. Still move?', squares: list.slice(0, 2).map((x) => x[0]) };
  }

  const ENGINE = { START, HC_OFF, startState, fromFEN, legal, make, inCheck, attacked, insufficient, replay, newRecord, push, findMove, status, hanging, hangWarning, sqName, san };

  // ======================= drawing =======================
  // Pieces are drawn in a 100×100 box. Shapes are original, simple and solid.
  const SHAPES = {
    p: '<circle cx="50" cy="31" r="12.5"/><path d="M39 47 Q50 41 61 47 L66 75 H34 Z"/><path d="M23 89 Q23 75 37 75 H63 Q77 75 77 89 Z"/>',
    r: '<path d="M29 42 V18 H39 V26 H45.5 V18 H54.5 V26 H61 V18 H71 V42 Z"/><path d="M34 42 H66 L69 76 H31 Z"/><path d="M23 89 V81 Q23 76 28 76 H72 Q77 76 77 81 V89 Z"/><path class="dl" d="M35 52 H65" fill="none"/>',
    n: '<path d="M33 77 C33 64 39 58 47 51 C40 54 33 57 27 58 C20 59 15 53 18 46 L29 31 C31 25 36 20 42 18 L45 9 L51 17 C65 18 75 31 75 49 C75 61 71 69 71 77 Z"/><path d="M23 89 Q23 77 36 77 H66 Q77 77 77 89 Z"/><circle class="df" cx="40" cy="31" r="3.4"/><path class="dl" d="M53 22 C64 28 69 40 68 58" fill="none"/>',
    b: '<circle cx="50" cy="14" r="6.5"/><path d="M50 21 C35 33 31 49 38 63 H62 C69 49 65 33 50 21 Z"/><path d="M35 63 H65 L67 76 H33 Z"/><path d="M23 89 Q23 76 36 76 H64 Q77 76 77 89 Z"/><path class="dl" d="M55 34 L46 47" fill="none"/>',
    q: '<path d="M28 75 L16 35 L33 51 L35 23 L45 47 L50 19 L55 47 L65 23 L67 51 L84 35 L72 75 Z"/><circle cx="16" cy="33" r="5.5"/><circle cx="35" cy="21" r="5.5"/><circle cx="50" cy="16" r="5.5"/><circle cx="65" cy="21" r="5.5"/><circle cx="84" cy="33" r="5.5"/><path d="M23 89 Q23 75 36 75 H64 Q77 75 77 89 Z"/>',
    k: '<path d="M46 6 H54 V14 H62 V22 H54 V31 H46 V22 H38 V14 H46 Z"/><path d="M27 75 C12 58 19 37 37 42 C41 36 45 33 50 33 C55 33 59 36 63 42 C81 37 88 58 73 75 Z"/><path d="M23 89 Q23 75 36 75 H64 Q77 75 77 89 Z"/><path class="dl" d="M50 40 V72" fill="none"/>',
  };
  function pieceInner(p, plain) {
    const W = colOf(p) === 'w';
    const fill = plain ? (W ? '#fbf6ea' : '#2c3238') : (W ? 'url(#chGW)' : 'url(#chGB)');
    const stroke = W ? '#3a3026' : '#0c0f12';
    const detail = W ? '#3a3026' : '#cfd6dc';
    return `<g fill="${fill}" stroke="${stroke}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">` +
      SHAPES[typeOf(p)].replace(/class="dl"/g, `stroke="${detail}"`).replace(/class="df"/g, `fill="${detail}" stroke="none"`) + '</g>';
  }
  const miniPiece = (p, size) =>
    `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${pieceInner(p, false)}</svg>`;

  const DEFS = `
<linearGradient id="chGW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f4ecdc"/><stop offset="1" stop-color="#d3c3a4"/></linearGradient>
<linearGradient id="chGB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#77808a"/><stop offset=".45" stop-color="#363e46"/><stop offset="1" stop-color="#14181c"/></linearGradient>
<linearGradient id="chSqL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e7cb"/><stop offset="1" stop-color="#ead4ad"/></linearGradient>
<linearGradient id="chSqD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bf9162"/><stop offset="1" stop-color="#a7784b"/></linearGradient>
<linearGradient id="chFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4f2c"/><stop offset=".5" stop-color="#5e3a1f"/><stop offset="1" stop-color="#43280f"/></linearGradient>
<radialGradient id="chCheck"><stop offset="0" stop-color="#ff5a3c" stop-opacity=".95"/><stop offset=".6" stop-color="#e4572e" stop-opacity=".55"/><stop offset="1" stop-color="#e4572e" stop-opacity="0"/></radialGradient>
<pattern id="chGrain" width="160" height="40" patternUnits="userSpaceOnUse">
  <path d="M0 8 C40 2 80 14 160 6 M0 22 C50 16 100 30 160 20 M0 34 C40 30 110 40 160 33" stroke="#5a3a1c" stroke-opacity=".08" stroke-width="2" fill="none"/>
</pattern>`;
  function ensureDefs() {
    if (document.getElementById('ch-defs')) return;
    const d = document.createElement('div');
    d.id = 'ch-defs';
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = `<svg width="0" height="0"><defs>${DEFS}</defs></svg>`;
    document.body.appendChild(d);
  }

  // Square drawing. Board area 0..800, frame around it.
  const SQ = 100, FR = 34;
  function boardBase(flip) {
    let s = `<rect x="${-FR}" y="${-FR}" width="${800 + 2 * FR}" height="${800 + 2 * FR}" rx="22" fill="url(#chFrame)"/>` +
      `<rect x="${-FR}" y="${-FR}" width="${800 + 2 * FR}" height="${800 + 2 * FR}" rx="22" fill="url(#chGrain)"/>` +
      `<rect x="-5" y="-5" width="810" height="810" rx="4" fill="#2e1b0b" opacity=".55"/>`;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const light = (r + c) % 2 === 0;
      s += `<rect x="${c * SQ}" y="${r * SQ}" width="${SQ}" height="${SQ}" fill="url(#${light ? 'chSqL' : 'chSqD'})"/>`;
    }
    s += `<rect width="800" height="800" fill="url(#chGrain)"/>`;
    for (let i = 0; i < 8; i++) {
      const file = FILES[flip ? 7 - i : i], rank = flip ? i + 1 : 8 - i;
      s += `<text x="${i * SQ + 50}" y="${800 + FR - 9}" text-anchor="middle" class="ch-coord">${file}</text>`;
      s += `<text x="${-FR / 2}" y="${i * SQ + 58}" text-anchor="middle" class="ch-coord">${rank}</text>`;
    }
    return s;
  }
  // display position of real square
  const dpos = (sq, flip) => { const r = sq >> 3, c = sq & 7; return flip ? [7 - c, 7 - r] : [c, r]; };

  // Small static diagram for the rules manual. pieces: {e4:'P', ...}; dots/rings/marks: square names.
  function diagram(pieces, o = {}) {
    const cols = o.cols || [0, 8], rows = o.rows || [0, 8]; // display columns a..h index range, rows rank8..rank1 index range
    const w = (cols[1] - cols[0]) * SQ, hh = (rows[1] - rows[0]) * SQ;
    let s = '';
    for (let r = rows[0]; r < rows[1]; r++) for (let c = cols[0]; c < cols[1]; c++) {
      const light = (r + c) % 2 === 0;
      s += `<rect x="${(c - cols[0]) * SQ}" y="${(r - rows[0]) * SQ}" width="${SQ}" height="${SQ}" fill="${light ? '#f3e2c4' : '#b88a5c'}"/>`;
    }
    const at = (name) => { const i = sqIdx(name); return [((i & 7) - cols[0]) * SQ, ((i >> 3) - rows[0]) * SQ]; };
    for (const n of o.marks || []) { const [x, y] = at(n); s += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#f2b632" opacity=".55"/>`; }
    for (const n of o.check || []) { const [x, y] = at(n); s += `<circle cx="${x + 50}" cy="${y + 50}" r="50" fill="#e4572e" opacity=".75"/>`; }
    for (const [a, b] of o.arrows || []) {
      const [x1, y1] = at(a), [x2, y2] = at(b), L = Math.hypot(x2 - x1, y2 - y1), k = (L - 38) / L;
      s += `<line x1="${x1 + 50}" y1="${y1 + 50}" x2="${x1 + 50 + (x2 - x1) * k}" y2="${y1 + 50 + (y2 - y1) * k}" stroke="#1f4e5f" stroke-width="10" stroke-linecap="round" opacity=".8" marker-end="url(#rdArrow)"/>`;
    }
    for (const [n, p] of Object.entries(pieces)) { const [x, y] = at(n); s += `<g transform="translate(${x},${y})">${pieceInner(p, true)}</g>`; }
    for (const n of o.dots || []) { const [x, y] = at(n); s += `<circle cx="${x + 50}" cy="${y + 50}" r="15" fill="#1f4e5f" opacity=".75"/>`; }
    for (const n of o.rings || []) { const [x, y] = at(n); s += `<circle cx="${x + 50}" cy="${y + 50}" r="44" fill="none" stroke="#e4572e" stroke-width="8"/>`; }
    const lab = (o.labels || []);
    for (const [n, text] of lab) { const [x, y] = at(n); s += `<text x="${x + 50}" y="${y + 62}" text-anchor="middle" font-size="34" font-weight="800" fill="#1f4e5f">${text}</text>`; }
    return `<figure class="rd-chess"><svg viewBox="-6 -6 ${w + 12} ${hh + 12}" role="img" aria-label="${TD_esc(o.cap || 'diagram')}">` +
      `<defs><marker id="rdArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#1f4e5f"/></marker></defs>` +
      `<rect x="-6" y="-6" width="${w + 12}" height="${hh + 12}" rx="8" fill="#5e3a1f"/>${s}</svg>` +
      (o.cap ? `<figcaption>${o.cap}</figcaption>` : '') + '</figure>';
  }
  function TD_esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  const RULES = `
<h3>What you need</h3>
<p>Two players and this iPad. Pass it across the table after each move. The board never turns round.</p>
<h3>Goal</h3>
<p>Trap the other player's king so it cannot escape. This is called <b>checkmate</b>.</p>
<h3>Setting up</h3>
<p>The app sets up the board for you. White is at one end and Black at the other. Each side has 8 pawns, 2 rooks, 2 knights, 2 bishops, a queen and a king. White always moves first.</p>
${diagram({ a8: 'r', b8: 'n', c8: 'b', d8: 'q', e8: 'k', f8: 'b', g8: 'n', h8: 'r', a7: 'p', b7: 'p', c7: 'p', d7: 'p', e7: 'p', f7: 'p', g7: 'p', h7: 'p', a2: 'P', b2: 'P', c2: 'P', d2: 'P', e2: 'P', f2: 'P', g2: 'P', h2: 'P', a1: 'R', b1: 'N', c1: 'B', d1: 'Q', e1: 'K', f1: 'B', g1: 'N', h1: 'R' }, { cap: 'The start. The white queen sits on a light square, the black queen on a dark one.' })}
<h3>How the pieces move</h3>
<ul>
<li><b>King</b>: one square in any direction.</li>
<li><b>Queen</b>: any number of squares in a straight line: up, down, sideways or diagonal.</li>
<li><b>Rook</b>: any number of squares up, down or sideways.</li>
<li><b>Bishop</b>: any number of squares diagonally. It stays on its colour all game.</li>
<li><b>Knight</b>: an L shape: two squares one way, then one square to the side. It is the only piece that can jump over others.</li>
<li><b>Pawn</b>: one square forward. On its very first move it may go two. It takes pieces one square diagonally forward.</li>
</ul>
<div class="rd-row">
${diagram({ d4: 'N' }, { cols: [1, 6], rows: [2, 7], dots: ['c6', 'e6', 'b5', 'f5', 'b3', 'f3', 'c2', 'e2'], cap: 'A knight in the middle can reach 8 squares.' })}
${diagram({ e2: 'P', d3: 'n' }, { cols: [2, 7], rows: [3, 8], dots: ['e3', 'e4'], rings: ['d3'], cap: 'This pawn can go one or two squares, or take the knight.' })}
</div>
<p><b>Taking</b> (capturing): move onto a square with the other player's piece. That piece is out of the game. You never take your own pieces.</p>
<h3>On your turn</h3>
<ol>
<li>Tap one of your pieces. Dots show where it can go. Rings show pieces it can take.</li>
<li>Tap a dot or ring to move there. Tap a different piece of yours to change your mind.</li>
<li>Pass the iPad. The coloured banner shows whose turn it is.</li>
</ol>
<h3>Check</h3>
<p>When a piece attacks the king, that is <b>check</b>. The king glows red. You must get out of check at once: move the king, block the attack, or take the attacker. The app only lets you make moves that are allowed.</p>
<h3>Three special moves</h3>
<ul>
<li><b>Castling</b>: once a game, the king moves two squares towards a rook, and the rook jumps to the king's other side. Tap the king, then the square two steps away. You can only castle if the king and that rook have not moved, the squares between them are empty, and the king is not in check, does not pass through check and does not land in check.</li>
<li><b>Promotion</b>: a pawn that reaches the far end turns into a queen, rook, bishop or knight. You choose. Most players pick a queen.</li>
<li><b>En passant</b> ("in passing"): if a pawn moves two squares and lands beside your pawn, your pawn may take it as if it had moved one square. You must do it straight away, on your next move, or the chance is gone.</li>
</ul>
<div class="rd-row">
${diagram({ e1: 'K', h1: 'R' }, { cols: [3, 8], rows: [6, 8], cap: 'Before castling.' })}
${diagram({ g1: 'K', f1: 'R' }, { cols: [3, 8], rows: [6, 8], marks: ['e1', 'h1'], cap: 'After: the king went from e1 to g1, the rook jumped from h1 to f1.' })}
${diagram({ e5: 'P', d5: 'p' }, { cols: [2, 7], rows: [1, 4], marks: ['d7'], dots: ['d6'], rings: ['d5'], cap: 'Black just moved d7 to d5. White\'s pawn on e5 may take it by moving to d6.' })}
</div>
<h3>How to win</h3>
<ul>
<li><b>Checkmate</b>: the king is in check and has no way out. That player loses.</li>
<li>A player may also <b>resign</b> (give up) with the Resign button.</li>
</ul>
<h3>Draws</h3>
<p>A <b>draw</b> means nobody wins. The app ends the game as a draw when:</p>
<ul>
<li><b>Stalemate</b>: the player to move is not in check but has no allowed move.</li>
<li>Neither side has enough pieces left to checkmate (for example, king against king, or king and knight against king).</li>
<li>The same position comes up five times, or 75 moves each pass with no pawn move and no capture.</li>
</ul>
<p>The <b>Claim draw</b> button appears when the same position has come up three times, or after 50 moves each with no pawn move and no capture. Tap it only if you want the draw. Both players can also agree a draw at any time.</p>
<h3>Example: a quick checkmate</h3>
<p>Black moved two pawns that guarded the king (f7 to f6 and g7 to g5). White's queen goes from d1 to h5.</p>
${diagram({ a8: 'r', b8: 'n', c8: 'b', d8: 'q', e8: 'k', f8: 'b', g8: 'n', h8: 'r', a7: 'p', b7: 'p', c7: 'p', d7: 'p', e7: 'p', h7: 'p', f6: 'p', g5: 'p', h5: 'Q', d4: 'P', e4: 'P', a2: 'P', b2: 'P', c2: 'P', f2: 'P', g2: 'P', h2: 'P', a1: 'R', b1: 'N', c1: 'B', e1: 'K', f1: 'B', g1: 'N', h1: 'R' }, { check: ['e8'], marks: ['d1', 'h5'], arrows: [['d1', 'h5']], cap: 'Check from h5, along the diagonal to e8. The king cannot step to f7 (the queen covers it). Nothing can block on g6 or f7, and nothing can take the queen. Checkmate.' })}
<h3>Helpers on the screen</h3>
<ul>
<li><b>Show moves</b> (on to start): dots for where the chosen piece can go.</li>
<li><b>Teaching mode</b>: if your move leaves one of your bigger pieces where it can be taken for free, the app stops you with a question: can the other player take something? Look for it yourself. Tap <b>Show me</b> only if you are stuck. You can still make the move.</li>
<li><b>Undo</b> takes back the last move, after you both agree.</li>
<li>The move list uses chess shorthand: K king, Q queen, R rook, B bishop, N knight, nothing for a pawn. "x" means a capture and "+" means check.</li>
</ul>
<h3>Tips</h3>
<ul>
<li>Move your middle pawns first, then bring out knights and bishops.</li>
<li>Castle early to keep your king safe.</li>
<li>Before every move, ask: "What is my opponent threatening?"</li>
<li>Pieces are worth points: pawn 1, knight 3, bishop 3, rook 5, queen 9. Do not swap a big piece for a small one.</li>
</ul>
<h3>Your first game: Pawn battle</h3>
<p>Pick <b>Pawn battle</b> on the setup screen. Each side has only a king and 8 pawns. The first player to get a pawn to the far end wins. Pawns move and take as usual, and en passant works too. Kings can help by stepping in front of pawns or taking them.</p>
${diagram({ e1: 'K', e8: 'k', a2: 'P', b2: 'P', c2: 'P', d2: 'P', e2: 'P', f2: 'P', g2: 'P', h2: 'P', a7: 'p', b7: 'p', c7: 'p', d7: 'p', e7: 'p', f7: 'p', g7: 'p', h7: 'p' }, { cap: 'The start of Pawn battle.' })}
<p>Things to find out: what happens when two pawns meet head on? When is a pawn safe from being taken? Can you make a pawn that no other pawn can stop? A pawn battle takes about 10 minutes. Play two or three, then try the full game.</p>
<h3>Playing an adult vs a child</h3>
<ul>
<li>Use <b>Head start</b> on the setup screen and pick the stronger player. In the full game they play without a knight, a rook, the queen, the queen and a rook, or the queen and both rooks. In Pawn battle they start with one or two pawns fewer.</li>
<li>For a beginner against an adult, start with the queen and both rooks off. When the child wins two games in a row, make the head start one step smaller.</li>
<li>The child may use Undo; the adult may not.</li>
<li>The adult says out loud what they are threatening before each move.</li>
</ul>
<h3>Fun fact</h3>
<p>Chess grew out of a game from India called chaturanga, played about 1,500 years ago. Its pieces stood for parts of an army: foot soldiers, horses, elephants and chariots.</p>
<h3>Make it yours</h3>
<ul>
<li><b>Pawn race</b>: play the full game, but the first player to get a pawn to the far end wins, even before checkmate. Does it change which pieces you move first? Check the far end by eye.</li>
<li><b>Touch and move</b>: once you tap a piece, you must move that piece. Turn Show moves off. Real tournament players use this rule.</li>
</ul>
<p>Try your rule for one game, then decide together if it made the game better.</p>`;

  const CSS = `
.game-chess .ch-game { display: grid; grid-template-columns: 100%; gap: 8px;
  grid-template-areas: "banner" "main" "status" "controls" "extra" "over" "moves"; }
.game-chess .ch-game.side { grid-template-columns: auto minmax(270px, 1fr); column-gap: 18px; align-items: start;
  grid-template-areas: "main banner" "main status" "main controls" "main extra" "main over" "main moves" "main .";
  grid-template-rows: auto auto auto auto auto auto 1fr; }
.game-chess .turn { grid-area: banner; margin: 0; display: flex; align-items: center; justify-content: center; gap: 8px; }
.game-chess .turn svg { background: rgba(255,255,255,.85); border-radius: 8px; padding: 1px; }
.game-chess .ch-main { grid-area: main; display: flex; flex-direction: column; align-items: stretch; gap: 6px; margin: 0 auto; }
.game-chess .ch-strip { --pc: #888; display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 3px 10px;
  border-radius: 12px; background: var(--paper); border: 2px solid var(--line); font-weight: 800; transition: border-color .2s, box-shadow .2s; }
.game-chess .ch-strip.active { border-color: var(--pc); box-shadow: 0 3px 0 var(--pc); }
.game-chess .ch-strip .nm { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 45%; }
.game-chess .ch-strip .side-tag { font-size: .8rem; color: var(--muted); white-space: nowrap; }
.game-chess .ch-caps { display: flex; flex-wrap: wrap; flex: 1; justify-content: flex-end; align-items: center; min-width: 0; }
.game-chess .ch-caps svg { margin-left: -5px; }
.game-chess .ch-caps .lead { margin-left: 6px; color: var(--muted); font-size: .9rem; }
.game-chess .ch-boardbox { position: relative; }
.game-chess .ch-board { display: block; width: 100%; height: auto; touch-action: manipulation; filter: drop-shadow(0 6px 8px rgba(40,25,10,.28)); }
.game-chess .ch-coord { font: 800 21px var(--font); fill: #f3e2c4; opacity: .85; }
.game-chess .pc { transition: transform .24s cubic-bezier(.3,.7,.3,1); }
.game-chess .pc.lift { transition: none; }
.game-chess .gone { animation: ch-fade .35s ease-out forwards; }
.game-chess .sel-sq { animation: ch-pulse 1.4s ease-in-out infinite; }
@keyframes ch-fade { from { opacity: 1; } to { opacity: 0; } }
@keyframes ch-pulse { 0%,100% { opacity: .62; } 50% { opacity: .42; } }
.game-chess .ch-status { grid-area: status; text-align: center; font-weight: 800; min-height: 2.7em; display: flex; flex-wrap: wrap;
  align-items: center; justify-content: center; gap: 8px; padding: 4px 8px; border-radius: 12px; line-height: 1.25; }
.game-chess .ch-status.alert { background: #fde3d8; color: #8a2d0e; }
.game-chess .ch-status.info { background: #fff6dd; color: #6b4a00; }
.game-chess .ch-controls, .game-chess .ch-extra { display: flex; gap: 8px; justify-content: center; align-items: center; flex-wrap: wrap; }
.game-chess .ch-controls { grid-area: controls; min-height: 50px; }
.game-chess .ch-extra { grid-area: extra; }
.game-chess .ch-controls .btn, .game-chess .ch-extra .btn, .game-chess .ch-status .btn { min-height: 46px; padding: 6px 14px; font-size: .95rem; }
.game-chess .ch-ask { font-weight: 800; text-align: center; flex-basis: 100%; }
.game-chess .btn.tog.on { background: #dcecf0; border-color: var(--rail); }
.game-chess .game-over { grid-area: over; }
.game-chess .ch-moves { grid-area: moves; padding: 10px 14px; }
.game-chess .ch-moves summary { font-size: 1rem; }
.game-chess .ch-moves ol { margin: 8px 0 0 0; padding-left: 2.4em; columns: 2; column-gap: 18px; font-variant-numeric: tabular-nums; font-size: .95rem; }
.game-chess .ch-game.side .ch-moves ol { columns: 1; max-height: 34vh; overflow-y: auto; }
.game-chess .ch-moves li span { display: inline-block; min-width: 4.2em; }
.game-chess .ch-promo { position: absolute; inset: 0; background: rgba(20,30,38,.6); border-radius: 18px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 14px; color: #fff; font-weight: 800; font-size: 1.2rem; z-index: 3; }
.game-chess .ch-promo .opts { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
.game-chess .ch-promo button { width: 84px; height: 104px; border-radius: 16px; border: 3px solid #fff; background: #f6e7cb;
  display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: .85rem; font-weight: 800; color: var(--ink); }
.game-chess .ch-resume { max-width: 520px; margin: 0 auto 14px; }
.game-chess .ch-setopt { display: flex; flex-direction: column; gap: 6px; }
.rd-chess { margin: 10px 0 14px; max-width: 280px; }
.rd-chess svg { width: 100%; height: auto; display: block; filter: drop-shadow(0 3px 4px rgba(40,25,10,.25)); }
.rd-chess figcaption { font-size: .88rem; color: var(--muted); margin-top: 6px; line-height: 1.35; }
.rd-row { display: flex; gap: 14px; flex-wrap: wrap; }
.rd-row .rd-chess { flex: 1 1 180px; max-width: 240px; }
`;

  // ======================= game UI =======================
  TD.register({
    id: ID,
    title: 'Chess',
    icon: '♞',
    kind: 'board',
    players: '2',
    time: '30–60 min',
    blurb: 'The classic battle of kings. The iPad knows every rule, shows the moves and warns about free pieces.',
    rules: RULES,
    skills: ['strategy', 'logic'],
    coach: [
      'Which of your pieces can be taken right now? Is it protected?',
      'What did the last move attack? What is the threat?',
      'Can you give check, take something, or threaten something? Look at all three.',
      'Which of your pieces has not moved yet? How can it join the game?',
      'Is your king safe? Have you castled?',
      'If you take that piece, what can they take back?',
      'Which pawn has no pawn of the other side in front of it or beside it? How far can it run?',
    ],
    debrief: [
      'Which move lost the most points? Could you have seen it coming?',
      'Which piece did the most work for the winner?',
      'Was there a moment when someone had a free piece and nobody noticed?',
      'How did the king get trapped (or how did it escape)?',
    ],
    _engine: ENGINE,

    mount(root) {
      const { h } = TD;
      if (!document.getElementById('css-' + ID)) {
        const st = document.createElement('style');
        st.id = 'css-' + ID; st.textContent = CSS;
        document.head.appendChild(st);
      }
      ensureDefs();
      let onResize = null;
      const unbind = () => { if (onResize) { window.removeEventListener('resize', onResize); onResize = null; } };
      let opts = Object.assign({ show: true, teach: false }, TD.store.get(OPTS, {}));
      const saveOpts = () => TD.store.set(OPTS, opts);

      function setup() {
        unbind();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && Array.isArray(saved.players) && saved.players.length === 2 && Array.isArray(saved.moves)) {
          root.appendChild(h('div', { class: 'card ch-resume center' },
            h('h3', null, 'A game is still going'),
            h('p', { class: 'muted' }, (saved.hc && saved.hc.mode === 'pawns' ? 'Pawn battle. ' : '') + saved.players[0].name + ' (white) and ' + saved.players[1].name + ' (black), ' +
              Math.ceil(saved.moves.length / 2) + ' moves played.'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.moves, saved.hc || null) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const teachSeg = h('div', { class: 'seg' });
        const drawSeg = () => {
          TD.clear(teachSeg);
          [[false, 'Off'], [true, 'On']].forEach(([v, label]) => teachSeg.appendChild(h('button', {
            class: 'seg-btn' + (opts.teach === v ? ' on' : ''), onclick: () => { opts.teach = v; saveOpts(); drawSeg(); },
          }, label)));
        };
        drawSeg();
        // Game: the full game, or Pawn battle (a first game: kings and pawns, first pawn to the far end wins).
        // Head start: the chosen player (by colour slot) starts without some pieces.
        let hc = Object.assign({ slot: -1, piece: 'q', pawns: 'p1', mode: 'full' }, TD.store.get('chess:hc', {}));
        if (!HC_OFF[hc.piece] || /p/.test(hc.piece)) hc.piece = 'q';
        let liveNames = TD.names();
        const modeSeg = h('div', { class: 'seg' }), whoSeg = h('div', { class: 'seg' }), pieceSeg = h('div', { class: 'seg' });
        const modeNote = h('p', { class: 'small muted' }), hcNote = h('p', { class: 'small muted' });
        const keepHc = () => TD.store.set('chess:hc', hc);
        const drawHc = () => {
          TD.clear(modeSeg); TD.clear(whoSeg); TD.clear(pieceSeg);
          [['full', 'Full game'], ['pawns', 'Pawn battle (first game)']].forEach(([v, label]) => modeSeg.appendChild(h('button', {
            class: 'seg-btn' + (hc.mode === v ? ' on' : ''), onclick: () => { hc.mode = v; keepHc(); drawHc(); },
          }, label)));
          modeNote.textContent = hc.mode === 'pawns'
            ? 'Only kings and pawns. The first pawn to reach the far end wins. A quick game for learning how pawns move, block and take.'
            : 'All the pieces. Checkmate wins.';
          [[-1, 'Nobody'], [0, liveNames[0] || 'Player 1'], [1, liveNames[1] || 'Player 2']].forEach(([v, label]) => whoSeg.appendChild(h('button', {
            class: 'seg-btn' + (hc.slot === v ? ' on' : ''), onclick: () => { hc.slot = v; keepHc(); drawHc(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          const pawnMode = hc.mode === 'pawns';
          const choices = pawnMode ? [['p1', '1 pawn'], ['p2', '2 pawns']]
            : [['n', 'Knight'], ['r', 'Rook'], ['q', 'Queen'], ['qr', 'Queen + rook'], ['qrr', 'Queen + 2 rooks']];
          const cur = pawnMode ? hc.pawns : hc.piece;
          choices.forEach(([v, label]) => pieceSeg.appendChild(h('button', {
            class: 'seg-btn' + (cur === v ? ' on' : ''), onclick: () => { if (pawnMode) hc.pawns = v; else hc.piece = v; keepHc(); drawHc(); },
          }, label)));
          pieceSeg.classList.toggle('hidden', hc.slot < 0);
          hcNote.textContent = hc.slot < 0 ? 'The stronger player can start with fewer pieces.'
            : (liveNames[hc.slot] || 'Player ' + (hc.slot + 1)) + ' plays without:';
        };
        drawHc();
        const extra = h('div', { class: 'ch-setopt' },
          h('p', { class: 'small muted' }, 'Player 1 plays white and moves first. "Play again" swaps colours.'),
          h('h3', null, 'Game'), modeSeg, modeNote,
          h('h3', { class: 'mt' }, 'Teaching mode'),
          h('p', { class: 'small muted' }, 'Before a move that leaves a piece where it can be taken for free, asks you to check first.'),
          teachSeg,
          h('h3', { class: 'mt' }, 'Head start'),
          whoSeg, hcNote, pieceSeg);
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra, startLabel: 'Start' }, (ps) => {
          TD.store.del(SAVE);
          play(ps, [], { slot: hc.slot, piece: hc.mode === 'pawns' ? hc.pawns : hc.piece, mode: hc.mode });
        });
        root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); drawHc(); }));
      }

      // players[0] plays white, players[1] plays black.
      // hc: { slot, piece } — the player with colour slot `slot` starts without `piece`.
      function play(players, startMoves, hc) {
        unbind();
        TD.clear(root);
        // hc: { slot, piece, mode } (older saves: { slot, piece } or null).
        const mode = hc && hc.mode === 'pawns' ? 'pawns' : 'full';
        const hcColor = !hc ? null : players[0].index === hc.slot ? 'w' : players[1].index === hc.slot ? 'b' : null;
        const hcInfo = { color: hcColor, piece: hcColor ? hc.piece : null, mode };
        let rec = ENGINE.replay(startMoves, hcInfo);
        let st = ENGINE.status(rec);
        let ended = null;          // { winner: 'w'|'b'|null, reason }
        let sel = -1, note = '', ask = null, promo = null, celebrated = false;
        // Player 1 of the setup (colour slot 0) keeps the bottom end of the board.
        const flip = players[1].index === 0;
        const seatOf = (c) => (c === 'w' ? 0 : 1);
        const save = () => TD.store.set(SAVE, { players, moves: rec.moves, hc: hc || null });

        const banner = TD.turnBanner();
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', `${-FR} ${-FR} ${800 + 2 * FR} ${800 + 2 * FR}`);
        svg.setAttribute('class', 'ch-board');
        svg.innerHTML = `<g>${boardBase(flip)}</g><g class="hl"></g><g class="pcs"></g><g class="mk"></g>`;
        const hl = svg.querySelector('.hl'), pcs = svg.querySelector('.pcs'), mk = svg.querySelector('.mk');
        const boardBox = h('div', { class: 'ch-boardbox' }, svg);
        const strip = (pos) => h('div', { class: 'ch-strip ch-' + pos });
        const topStrip = strip('top'), botStrip = strip('bot');
        const main = h('div', { class: 'ch-main' }, topStrip, boardBox, botStrip);
        const statusEl = h('div', { class: 'ch-status' });
        const controls = h('div', { class: 'ch-controls' });
        const extraEl = h('div', { class: 'ch-extra' });
        const movesBox = h('details', { class: 'card ch-moves', open: TD.store.get('chess:movesOpen', false),
          ontoggle: (e) => TD.store.set('chess:movesOpen', e.target.open) });
        const overBox = h('div', { class: 'game-over hidden' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { TD.store.del(SAVE); play([players[1], players[0]], [], hc); } }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players')));
        const game = h('div', { class: 'ch-game' }, banner, main, statusEl, controls, extraEl, overBox, movesBox);
        root.appendChild(game);

        svg.addEventListener('click', (e) => {
          const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
          const m = svg.getScreenCTM(); if (!m) return;
          const p = pt.matrixTransform(m.inverse());
          if (p.x < 0 || p.y < 0 || p.x >= 800 || p.y >= 800) return;
          const dc = Math.floor(p.x / SQ), dr = Math.floor(p.y / SQ);
          tap(flip ? (7 - dr) * 8 + (7 - dc) : dr * 8 + dc);
        });

        function layout() {
          const side = window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.15;
          game.classList.toggle('side', side);
          const top = main.getBoundingClientRect().top + window.scrollY - (window.scrollY > 0 ? 0 : 0);
          const strips = topStrip.offsetHeight + botStrip.offsetHeight + 12;
          let availH = window.innerHeight - top - strips - 18;
          if (!side) availH -= statusEl.offsetHeight + Math.max(50, controls.offsetHeight) + 22;
          const availW = side ? root.clientWidth - 290 : root.clientWidth;
          const S = Math.round(Math.max(260, Math.min(availW, availH, 760)));
          main.style.width = S + 'px';
        }

        function paintStrip(el, c) {
          const seat = seatOf(c), p = players[seat];
          TD.clear(el);
          el.style.setProperty('--pc', p.color);
          el.classList.toggle('active', !isOver() && rec.s.turn === c);
          const caps = rec.caps[c].slice().sort((a, b) => VAL[typeOf(b)] - VAL[typeOf(a)]);
          const mine = rec.caps[c].reduce((t, x) => t + VAL[typeOf(x)], 0);
          const theirs = rec.caps[other(c)].reduce((t, x) => t + VAL[typeOf(x)], 0);
          const capBox = h('div', { class: 'ch-caps', html: caps.map((x) => miniPiece(x, 24)).join('') });
          if (mine > theirs) capBox.appendChild(h('span', { class: 'lead' }, '+' + (mine - theirs)));
          el.append(h('span', { class: 'dot', style: 'background:' + p.color }), h('span', { class: 'nm' }, p.name),
            h('span', { class: 'side-tag' }, c === 'w' ? 'white' : 'black'), capBox);
        }

        const isOver = () => !!ended || st.over;

        function paintBoard(anim) {
          const s = rec.s, last = rec.log[rec.log.length - 1];
          const xy = (sq) => { const [c, r] = dpos(sq, flip); return [c * SQ, r * SQ]; };
          let H = '';
          if (last) for (const q of [last.from, last.to]) { const [x, y] = xy(q); H += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#f2b632" opacity=".42"/>`; }
          if (sel >= 0) { const [x, y] = xy(sel); H += `<rect class="sel-sq" x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#2a9d8f" opacity=".55"/>`; }
          if (!isOver() && rec.check) { const [x, y] = xy(kingSq(s.b, s.turn)); H += `<circle cx="${x + 50}" cy="${y + 50}" r="52" fill="url(#chCheck)"/>`; }
          if (ended && ended.winner && ended.reason !== 'resign') { /* nothing extra */ }
          hl.innerHTML = H;
          let P = '', moving = [];
          const animTo = new Map();
          if (anim) for (const [f, t] of anim.moves) animTo.set(t, f);
          for (let i = 0; i < 64; i++) {
            const p = s.b[i];
            if (!p) continue;
            const [x, y] = xy(i);
            const from = animTo.has(i) ? xy(animTo.get(i)) : null;
            const g = `<g class="pc${from ? ' lift' : ''}" data-sq="${i}" style="transform:translate(${from ? from[0] : x}px,${from ? from[1] : y}px)">` +
              `<ellipse cx="52" cy="88" rx="27" ry="7" fill="#2b1a0a" opacity=".28"/>${pieceInner(p)}</g>`;
            if (from) moving.push([g, x, y]); else P += g;
          }
          if (anim && anim.gone) { const [x, y] = xy(anim.gone.sq); P += `<g class="gone" style="transform:translate(${x}px,${y}px)">${pieceInner(anim.gone.p)}</g>`; }
          P += moving.map((m) => m[0]).join('');
          pcs.innerHTML = P;
          if (moving.length) {
            pcs.getBoundingClientRect();
            requestAnimationFrame(() => requestAnimationFrame(() => {
              pcs.querySelectorAll('.pc.lift').forEach((g, k) => {
                g.classList.remove('lift');
                const [, x, y] = moving[k];
                g.style.transform = `translate(${x}px,${y}px)`;
              });
            }));
          }
          let M = '';
          if (sel >= 0 && opts.show && !isOver()) {
            const seen = new Set();
            for (const m of rec.lg) {
              if (m.from !== sel || seen.has(m.to)) continue;
              seen.add(m.to);
              const [x, y] = xy(m.to);
              M += m.cap && !m.ep
                ? `<circle cx="${x + 50}" cy="${y + 50}" r="44" fill="none" stroke="#1f4e5f" stroke-opacity=".6" stroke-width="8"/>`
                : `<circle cx="${x + 50}" cy="${y + 50}" r="15" fill="#1f4e5f" fill-opacity=".6"/>`;
            }
          }
          if (ask && ask.target != null) { const [x, y] = xy(ask.target); M += `<rect x="${x + 4}" y="${y + 4}" width="${SQ - 8}" height="${SQ - 8}" rx="10" fill="none" stroke="#1f4e5f" stroke-width="8" stroke-dasharray="16 10"/>`; }
          if (ask && ask.danger) for (const q of ask.danger) { const [x, y] = xy(q); M += `<circle cx="${x + 50}" cy="${y + 50}" r="46" fill="none" stroke="#e4572e" stroke-width="9"/>`; }
          mk.innerHTML = M;
        }

        function describe(m, byC) {
          const nm = players[seatOf(byC)].name, t = NAME[typeOf(m.piece)];
          if (m.castle) return nm + ' castled.';
          let s = nm + "'s " + t + (m.cap ? ' took the ' + NAME[typeOf(m.cap)] + (m.ep ? ' en passant' : '') + ' on ' + sqName(m.ep ? m.to + (byC === 'w' ? 8 : -8) : m.to) : ' moved to ' + sqName(m.to));
          if (m.promo) s += ' and became a ' + NAME[m.promo];
          return s + '.';
        }

        function paint(anim) {
          if (promo) { promo.remove(); promo = null; } // a choice box must never outlive the position it was made for
          const s = rec.s, c = s.turn, p = players[seatOf(c)];
          paintBoard(anim);
          paintStrip(flip ? botStrip : topStrip, 'b');
          paintStrip(flip ? topStrip : botStrip, 'w');
          TD.clear(statusEl);
          statusEl.className = 'ch-status';
          if (isOver()) {
            let title, sub, color = '#7a8791';
            const r = ended ? ended.reason : st.reason;
            const win = ended ? ended.winner : st.winner;
            if (win) {
              const w = players[seatOf(win)], l = players[seatOf(other(win))];
              title = w.name + ' wins!'; color = w.color;
              sub = r === 'checkmate' ? 'Checkmate.' : r === 'race' ? w.name + "'s pawn reached the far end." : l.name + ' resigned.';
              banner.set(w, title);
            } else {
              title = "It's a draw";
              sub = { stalemate: 'Stalemate: ' + p.name + ' has no allowed move but is not in check.',
                material: 'Neither side has enough pieces left to checkmate.',
                fivefold: 'The same position came up five times.',
                seventyfive: '75 moves each with no capture and no pawn move.',
                threefold: 'The same position came up three times, and a draw was claimed.',
                fifty: '50 moves each with no capture and no pawn move, and a draw was claimed.',
                agreed: 'Both players agreed.' }[r] || '';
              banner.set(null, title + '.');
            }
            statusEl.textContent = sub;
            statusEl.classList.add('info');
            if (!celebrated) TD.gameOver({ title, sub, color, questions: mode === 'pawns' ? TD.shuffle(PAWN_DEBRIEF).slice(0, 2) : undefined });
            celebrated = true;
            overBox.classList.remove('hidden');
            TD.store.del(SAVE);
          } else {
            banner.set(p, p.name + "'s turn");
            banner.insertBefore(h('span', { html: miniPiece(c === 'w' ? 'K' : 'k', 28), style: 'display:flex' }), banner.firstChild);
            overBox.classList.add('hidden');
            let msg = note;
            if (!msg && rec.check) msg = 'Check! ' + p.name + ', protect your king.';
            if (!msg && rec.log.length) msg = describe(rec.log[rec.log.length - 1], other(c));
            if (!msg) msg = mode === 'pawns' ? 'Pawn battle: get a pawn to the far end first. Tap a pawn, then tap where it should go.' : 'Tap a piece, then tap where it should go.';
            statusEl.appendChild(h('span', null, msg));
            if (rec.check || note) statusEl.classList.add(rec.check ? 'alert' : 'info');
            if (st.claim) {
              statusEl.classList.add('info');
              statusEl.appendChild(h('span', { class: 'small' }, st.claim === 'threefold'
                ? 'This position has come up three times.' : '50 moves each with no capture or pawn move.'));
              statusEl.appendChild(h('button', { class: 'btn sun', onclick: () => { ended = { winner: null, reason: st.claim }; paint(); } }, 'Claim draw'));
            }
          }
          paintControls();
          paintMoves();
        }

        function paintMoves() {
          TD.clear(movesBox);
          movesBox.appendChild(h('summary', null, 'Move list (' + Math.ceil(rec.sans.length / 2) + ')'));
          const ol = h('ol');
          for (let i = 0; i < rec.sans.length; i += 2)
            ol.appendChild(h('li', null, h('span', null, rec.sans[i]), ' ', h('span', null, rec.sans[i + 1] || '')));
          movesBox.appendChild(rec.sans.length ? ol : h('p', { class: 'small muted mt' }, 'No moves yet.'));
        }

        function paintControls() {
          TD.clear(controls); TD.clear(extraEl);
          if (isOver()) return;
          if (ask) {
            controls.appendChild(h('span', { class: 'ch-ask' }, ask.text));
            controls.appendChild(h('button', { class: 'btn primary', onclick: () => { const a = ask; ask = null; a.yes(); } }, ask.yesLabel));
            controls.appendChild(h('button', { class: 'btn ghost', onclick: () => { const a = ask; ask = null; if (a.no) a.no(); paint(); } }, ask.noLabel || 'No'));
            if (ask.more) controls.appendChild(h('button', { class: 'btn sun', onclick: () => ask.more() }, ask.moreLabel));
            return;
          }
          controls.appendChild(h('button', { class: 'btn ghost', disabled: !rec.moves.length, onclick: () => {
            const who = players[seatOf(other(rec.s.turn))].name;
            ask = { text: 'Take back ' + who + "'s last move?", yesLabel: 'Yes, take it back', yes: undo };
            paintControls();
          } }, '↩ Undo'));
          controls.appendChild(h('button', { class: 'btn ghost tog' + (opts.show ? ' on' : ''), 'aria-pressed': String(opts.show),
            onclick: () => { opts.show = !opts.show; saveOpts(); paint(); } }, 'Show moves: ' + (opts.show ? 'on' : 'off')));
          controls.appendChild(h('button', { class: 'btn ghost tog' + (opts.teach ? ' on' : ''), 'aria-pressed': String(opts.teach),
            onclick: () => { opts.teach = !opts.teach; saveOpts(); paint(); } }, 'Teaching: ' + (opts.teach ? 'on' : 'off')));
          extraEl.appendChild(h('button', { class: 'btn ghost', onclick: () => {
            ask = { text: 'Do both players agree to a draw?', yesLabel: 'Yes, draw', yes: () => { ended = { winner: null, reason: 'agreed' }; paint(); } };
            paintControls();
          } }, '½ Agree a draw'));
          extraEl.appendChild(h('button', { class: 'btn ghost', onclick: () => {
            const c = rec.s.turn, who = players[seatOf(c)].name;
            ask = { text: 'Does ' + who + ' give up this game?', yesLabel: 'Yes, ' + who + ' resigns', yes: () => { ended = { winner: other(c), reason: 'resign' }; TD.beep('done'); paint(); } };
            paintControls();
          } }, '🏳 Resign'));
          if (hcInfo.color && HC_LABEL[hcInfo.piece]) extraEl.appendChild(h('span', { class: 'chip' }, 'Head start: ' + players[seatOf(hcInfo.color)].name + ' plays without ' + HC_LABEL[hcInfo.piece]));
          if (mode === 'pawns') extraEl.appendChild(h('span', { class: 'chip' }, 'Pawn battle: first pawn to the far end wins'));
        }

        function tap(sq) {
          if (isOver() || promo) return;
          if (ask) { ask = null; }
          const p = rec.s.b[sq];
          if (sel >= 0) {
            const ms = rec.lg.filter((m) => m.from === sel && m.to === sq);
            if (ms.length) { tryMove(ms); return; }
          }
          if (p && colOf(p) === rec.s.turn) {
            if (sel === sq) { sel = -1; note = ''; paint(); return; }
            sel = sq;
            const n = rec.lg.filter((m) => m.from === sq).length;
            note = n ? '' : rec.check ? 'That piece cannot stop the check. Find another move.' : 'That ' + NAME[typeOf(p)] + ' has no moves right now.';
            TD.beep(n ? 'tick' : 'bad');
            paint();
            return;
          }
          if (sel >= 0) {
            TD.beep('bad');
            note = rec.check ? 'That move does not get your king out of check.' : 'That ' + NAME[typeOf(rec.s.b[sel])] + ' cannot go there.';
            sel = -1;
            paint();
            return;
          }
          if (p) { note = 'That piece belongs to ' + players[seatOf(colOf(p))].name + '. Tap one of yours.'; TD.beep('bad'); paint(); }
        }

        function tryMove(ms) {
          if (ms[0].promo && mode === 'pawns') { commit(ms.find((m) => m.promo === 'q')); return; }
          if (ms[0].promo) { showPromo(ms); return; }
          checkThenCommit(ms[0]);
        }
        function checkThenCommit(m) {
          if (opts.teach) {
            const w = ENGINE.hangWarning(rec.s, m);
            if (w) {
              // Question first. The answer (which piece, ringed) only comes with a second tap.
              const opp = players[seatOf(other(rec.s.turn))].name;
              ask = { text: 'Stop and check: after this move, can ' + opp + ' take one of your pieces for free?',
                target: m.to, yesLabel: 'Move anyway', noLabel: 'Think again', yes: () => commit(m), no: () => { sel = -1; },
                moreLabel: 'Show me', more: () => {
                  ask = { text: w.text, target: m.to, danger: w.squares, yesLabel: 'Yes, move', noLabel: 'No, think again', yes: () => commit(m), no: () => { sel = -1; } };
                  paint();
                } };
              paint();
              return;
            }
          }
          commit(m);
        }
        function showPromo(ms) {
          const W = rec.s.turn === 'w';
          promo = h('div', { class: 'ch-promo' }, h('div', null, 'Your pawn becomes a…'),
            h('div', { class: 'opts' }, ['q', 'r', 'b', 'n'].map((t) => h('button', {
              onclick: () => { promo.remove(); promo = null; checkThenCommit(ms.find((m) => m.promo === t)); },
            }, h('span', { html: miniPiece(W ? t.toUpperCase() : t, 60) }), NAME[t]))),
            h('button', { class: 'btn ghost', style: 'width:auto;height:auto;background:#fff', onclick: () => { promo.remove(); promo = null; sel = -1; paint(); } }, 'Cancel'));
          boardBox.appendChild(promo);
        }

        function commit(m) {
          const s = rec.s;
          const anim = { moves: [[m.from, m.to]] };
          if (m.castle) anim.moves.push(CASTLE_ROOK[m.to]);
          if (m.cap) anim.gone = { sq: m.ep ? m.to + (s.turn === 'w' ? 8 : -8) : m.to, p: m.cap };
          ENGINE.push(rec, m);
          st = ENGINE.status(rec);
          sel = -1; note = ''; ask = null;
          save();
          if (!st.over) TD.beep(rec.check || m.cap ? 'good' : 'tick');
          paint(anim);
        }

        function undo() {
          if (!rec.moves.length) return;
          rec = ENGINE.replay(rec.moves.slice(0, -1), hcInfo);
          st = ENGINE.status(rec);
          sel = -1; note = ''; ask = null;
          save();
          TD.beep('tick');
          paint();
        }

        onResize = layout;
        window.addEventListener('resize', onResize);
        paint();
        if (isOver()) celebrated = true;
        layout();
        requestAnimationFrame(layout);
      }

      setup();
      return () => { unbind(); document.querySelectorAll('.ch-promo').forEach((n) => n.remove()); };
    },
  });
})();
