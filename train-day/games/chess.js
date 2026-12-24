// games/chess.js — Chess, pass-the-iPad, 2 players. Full rules: check, castling, en passant,
// promotion, checkmate, stalemate, insufficient material, threefold repetition and the 50-move rule.
// Draw rules: stalemate, too-little-material, fivefold repetition and 75 moves are declared by the app.
// Threefold repetition and 50 moves give a "Claim draw" button (as in real chess).
(function () {
  'use strict';
  const ID = 'chess';
  const SAVE = 'chess:game';
  const OPTS = 'chess:opts';
  const AIDS = 'chess:aids'; // { [player name]: { show, teach } }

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
    // The attacker of each piece in danger: the cheapest piece of the other side that can take it.
    const theirs = legal(n);
    const attackers = list.slice(0, 2).map(([sq]) => {
      const by = theirs.filter((x) => x.to === sq && x.cap && !x.ep).sort((a, b) => VAL[typeOf(a.piece)] - VAL[typeOf(b.piece)])[0];
      return by ? { from: by.from, piece: typeOf(by.piece), to: sq } : null;
    });
    // squares: where the pieces in danger would stand after the move; attackers: who could take them
    return { text: 'Your ' + parts.join(' and your ') + ' could be taken for free. Still move?', squares: list.slice(0, 2).map((x) => x[0]),
      pieces: list.slice(0, 2).map((x) => x[1]), attackers };
  }
  // Squares of `by`'s pieces that attack square sq (for check: the pieces giving check).
  function attackersOf(b, sq, by) {
    const out = new Set();
    for (const m of pseudo({ b, turn: by, cas: '', ep: -1 })) if (m.to === sq) out.add(m.from);
    return [...out];
  }

  const ENGINE = { START, HC_OFF, startState, fromFEN, legal, make, inCheck, attacked, attackersOf, insufficient, replay, newRecord, push, findMove, status, hanging, hangWarning, sqName, san };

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
  // Top-down pieces, seen from above like a magnetic travel set. They look the same from both ends of the table.
  const TOP = {
    p: '<circle cx="50" cy="50" r="17"/>',
    r: '<path d="M20 20 L34 20 L34 27 L44 27 L44 20 L56 20 L56 27 L66 27 L66 20 L80 20 L80 34 L73 34 L73 44 L80 44 L80 56 L73 56 L73 66 L80 66 L80 80 L66 80 L66 73 L56 73 L56 80 L44 80 L44 73 L34 73 L34 80 L20 80 L20 66 L27 66 L27 56 L20 56 L20 44 L27 44 L27 34 L20 34 Z"/><rect class="dl" x="33" y="33" width="34" height="34" rx="2" fill="none"/>',
    n: '<path d="M29.7 74 A33 33 0 1 1 70.3 74 L60.5 61.4 A17 17 0 1 0 39.5 61.4 Z"/><circle class="df" cx="28.3" cy="60.5" r="2.8"/><circle class="df" cx="25.9" cy="41.5" r="2.8"/><circle class="df" cx="37.5" cy="26.3" r="2.8"/><circle class="df" cx="62.5" cy="26.3" r="2.8"/><circle class="df" cx="74.1" cy="41.5" r="2.8"/><circle class="df" cx="71.7" cy="60.5" r="2.8"/>',
    b: '<path d="M50 11 C75 33 79 62 50 89 C21 62 25 33 50 11 Z"/><path class="dw" d="M40 63 L60 41" fill="none"/>',
    q: '<path d="M50 9 L60.3 25.1 L79 21 L74.9 39.7 L91 50 L74.9 60.3 L79 79 L60.3 74.9 L50 91 L39.7 74.9 L21 79 L25.1 60.3 L9 50 L25.1 39.7 L21 21 L39.7 25.1 Z"/><circle class="dl" cx="50" cy="50" r="12" fill="none"/><circle class="df" cx="50" cy="50" r="4.5"/>',
    k: '<circle cx="50" cy="50" r="37"/><path class="df" d="M44 19 H56 V44 H81 V56 H56 V81 H44 V56 H19 V44 H44 Z"/>',
  };
  // Piece styles. classic: the standing pieces; topdown: seen from above; double: drawn twice, like a court card.
  const STYLES = [
    ['classic', 'Classic', 'Standing pieces. Face to face turns the far pieces to face their player.'],
    ['topdown', 'Top-down', 'Pieces seen from above. They look the same from both sides.'],
    ['double', 'Double-ended', 'Each piece is drawn twice, like a playing card. Both players can read it.'],
  ];
  const STYLE_IDS = STYLES.map((x) => x[0]);
  let STYLE = 'classic'; // the style being drawn now; play() sets it
  let RULE_STYLE = 'classic'; // the style of the rule-book pictures: the style picked on the setup screen
  let RULE_MODE = 'full'; // the goal at the top of the rule book (and the start-of-game goal card) follows the game picked
  let LIVE_MODE = null; // the mode of the game on screen; null on the setup screen (then the stored setup choice counts)
  const styleFor = (s, view) => (STYLE_IDS.includes(s) ? s : view === 'face' ? 'topdown' : 'classic');
  // A piece in a 100×100 box. flip: the piece is shown turned 180° on screen, so its light is turned too and
  // still comes from the top left. style: one of STYLE_IDS (default: the style in use).
  function classicInner(p, plain, flip, sw, light) {
    const W = colOf(p) === 'w';
    const fill = plain ? (W ? '#fbf6ea' : '#2c3238') : W ? (flip ? 'url(#chGW2)' : 'url(#chGW)') : (flip ? 'url(#chGB2)' : 'url(#chGB)');
    const stroke = W ? '#3a3026' : light ? '#cfd6dc' : '#0c0f12';
    const detail = W ? '#3a3026' : '#cfd6dc';
    return `<g fill="${fill}" stroke="${stroke}" stroke-width="${sw || 3.6}" stroke-linejoin="round" stroke-linecap="round">` +
      SHAPES[typeOf(p)].replace(/class="dl"/g, `stroke="${detail}"`).replace(/class="df"/g, `fill="${detail}" stroke="none"`) + '</g>';
  }
  function topInner(p, plain) {
    const W = colOf(p) === 'w', sh = TOP[typeOf(p)];
    const fill = plain ? (W ? '#fbf6ea' : '#2c3238') : W ? 'url(#chTW)' : 'url(#chTB)';
    const line = W ? '#2a2219' : '#efe7d6'; // the outline is in the opposite tone
    const body = sh.match(/^<[^>]+>/)[0]; // the outline shape, also used for the shadow
    return `<g transform="translate(2.5 3.5)" fill="#2b1a0a" opacity=".3" stroke="none">${body}</g>` +
      `<g fill="${fill}" stroke="${line}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">` +
      sh.replace(/class="dl"/g, `stroke="${line}" stroke-width="3"`).replace(/class="dw"/g, `stroke="${line}" stroke-width="7"`)
        .replace(/class="df"/g, `fill="${line}" stroke="none"`) + '</g>';
  }
  // Double-ended: a rounded card with the figure drawn twice, big and flat with a thick outline, so each half reads
  // from its own end of the table. White: pale figures on a tan card. Black: near-black figures on a slate card.
  function doubleInner(p) {
    const W = colOf(p) === 'w';
    const fig = (flip) => classicInner(p, true, flip, 9, true).replace(/fill="#(fbf6ea|2c3238)"/, W ? 'fill="#fffaf0"' : 'fill="#15191d"');
    const half = (flip) => `<g transform="translate(22 46) scale(.56)">${fig(flip)}</g>`;
    return `<rect x="3" y="3" width="94" height="94" rx="18" fill="${W ? '#dcc79f' : '#68727c'}" stroke="${W ? '#7a6546' : '#20262b'}" stroke-width="3"/>` +
      `<path d="M12 50 H88" stroke="${W ? '#a88d62' : '#46505a'}" stroke-width="1.6"/>` +
      half(false) + `<g transform="rotate(180 50 50)">${half(true)}</g>`;
  }
  function pieceInner(p, plain, flip, style) {
    const st = style || STYLE;
    if (st === 'topdown') return topInner(p, plain);
    if (st === 'double') return doubleInner(p);
    return classicInner(p, plain, flip);
  }
  const miniPiece = (p, size, style) =>
    `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${pieceInner(p, false, false, style)}</svg>`;
  // The six top-down pieces with their names, for the setup screen and the rule book. Sizes are inline so the
  // picture also renders in the rule book, where the game's CSS is not loaded.
  const LEGEND_T = ['k', 'q', 'r', 'b', 'n', 'p'];
  function legendSVG() {
    let s = '';
    LEGEND_T.forEach((t, i) => {
      const x = i * 108;
      s += `<rect x="${x}" y="0" width="100" height="100" rx="10" fill="${i % 2 ? '#c49a6c' : '#f1e0c0'}"/>` +
        `<g transform="translate(${x} 0)">${topInner(t.toUpperCase(), true)}</g>` +
        `<rect x="${x}" y="108" width="100" height="100" rx="10" fill="${i % 2 ? '#f1e0c0' : '#c49a6c'}"/>` +
        `<g transform="translate(${x} 108)">${topInner(t, true)}</g>` +
        `<text x="${x + 50}" y="240" text-anchor="middle" font-size="26" font-weight="800" fill="#3a3026" font-family="system-ui, sans-serif">${NAME[t]}</text>`;
    });
    return `<svg class="rd-chess-legend" viewBox="-4 -4 652 256" role="img" aria-label="Top-down pieces: king, queen, rook, bishop, knight, pawn" style="display:block;width:100%;max-width:520px;height:auto;margin:8px 0 12px">${s}</svg>`;
  }

  // The setup screen's short legend: one row of the six white top-down pieces with their names.
  function legendRow() {
    let s = '';
    LEGEND_T.forEach((t, i) => {
      const x = i * 108;
      s += `<rect x="${x}" y="0" width="100" height="100" rx="10" fill="${i % 2 ? '#c49a6c' : '#f1e0c0'}"/>` +
        `<g transform="translate(${x} 0)">${topInner(t.toUpperCase(), true)}</g>` +
        `<text x="${x + 50}" y="132" text-anchor="middle" font-size="25" font-weight="800" fill="#3a3026" font-family="system-ui, sans-serif">${NAME[t]}</text>`;
    });
    return `<svg viewBox="-4 -4 652 146" role="img" aria-label="Top-down pieces: king, queen, rook, bishop, knight, pawn" style="display:block;width:100%;max-width:400px;height:auto;margin:6px 0 4px">${s}</svg>`;
  }

  const DEFS = `
<linearGradient id="chGW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f4ecdc"/><stop offset="1" stop-color="#d3c3a4"/></linearGradient>
<linearGradient id="chGB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#77808a"/><stop offset=".45" stop-color="#363e46"/><stop offset="1" stop-color="#14181c"/></linearGradient>
<linearGradient id="chSqL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e7cb"/><stop offset="1" stop-color="#ead4ad"/></linearGradient>
<linearGradient id="chSqD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bf9162"/><stop offset="1" stop-color="#a7784b"/></linearGradient>
<linearGradient id="chGW2" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f4ecdc"/><stop offset="1" stop-color="#d3c3a4"/></linearGradient>
<linearGradient id="chGB2" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#77808a"/><stop offset=".45" stop-color="#363e46"/><stop offset="1" stop-color="#14181c"/></linearGradient>
<radialGradient id="chTW" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f3ead8"/><stop offset="1" stop-color="#d6c6a6"/></radialGradient>
<radialGradient id="chTB" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#6d7781"/><stop offset=".55" stop-color="#333b43"/><stop offset="1" stop-color="#171b1f"/></radialGradient>
<radialGradient id="chFrame" cx=".5" cy=".5" r=".71"><stop offset=".62" stop-color="#6e4526"/><stop offset=".86" stop-color="#5a371c"/><stop offset="1" stop-color="#43280f"/></radialGradient>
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

  // Square drawing. Board area 0..800 with white's home row at the bottom, frame around it. The frame is the
  // same from both ends; the squares, marks, pieces and coordinates sit in one group that turns 180° when black
  // is at the bottom of the screen.
  const SQ = 100, FR = 34;
  function boardFrame() {
    return `<rect x="${-FR}" y="${-FR}" width="${800 + 2 * FR}" height="${800 + 2 * FR}" rx="22" fill="url(#chFrame)"/>` +
      `<rect x="${-FR}" y="${-FR}" width="${800 + 2 * FR}" height="${800 + 2 * FR}" rx="22" fill="url(#chGrain)"/>` +
      `<rect x="-5" y="-5" width="810" height="810" rx="4" fill="#2e1b0b" opacity=".55"/>`;
  }
  function boardSquares() {
    let s = '';
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const light = (r + c) % 2 === 0;
      s += `<rect class="ch-sq" data-sq="${r * 8 + c}" x="${c * SQ}" y="${r * SQ}" width="${SQ}" height="${SQ}" fill="url(#${light ? 'chSqL' : 'chSqD'})"/>`;
    }
    return s + `<rect width="800" height="800" fill="url(#chGrain)"/>`;
  }
  // Coordinates on all four edges. Each label belongs to the player whose edge it is on: white reads the files
  // under rank 1 and the ranks on the a-file side, black the files above rank 8 and the ranks on the h-file side.
  const LABELS = [];
  for (let i = 0; i < 8; i++) LABELS.push(
    { t: FILES[i], x: i * SQ + 50, y: 800 + FR / 2, own: 'w' }, { t: FILES[i], x: i * SQ + 50, y: -FR / 2, own: 'b' },
    { t: String(8 - i), x: -FR / 2, y: i * SQ + 50, own: 'w' }, { t: String(8 - i), x: 800 + FR / 2, y: i * SQ + 50, own: 'b' });
  // How the board faces the players. Stored in the setup and in each saved game.
  const VIEWS = [
    ['face', 'Face to face', 'Lay the iPad flat between you. Each side faces its player.'],
    ['turn', 'Turn the board', 'The board turns after each move. Your pieces stay at the bottom.'],
    ['one', 'One side', 'The board stays still. You pick the colour at the bottom.'],
  ];
  const VIEW_IDS = VIEWS.map((v) => v[0]);
  const reducedMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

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
    for (const [a, b] of o.checkLines || []) {
      const [x1, y1] = at(a), [x2, y2] = at(b);
      s += `<line x1="${x1 + 50}" y1="${y1 + 50}" x2="${x2 + 50}" y2="${y2 + 50}" stroke="#c0392b" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
    }
    for (const [a, b] of o.arrows || []) {
      const [x1, y1] = at(a), [x2, y2] = at(b), L = Math.hypot(x2 - x1, y2 - y1), k = (L - 38) / L;
      s += `<line x1="${x1 + 50}" y1="${y1 + 50}" x2="${x1 + 50 + (x2 - x1) * k}" y2="${y1 + 50 + (y2 - y1) * k}" stroke="#1f4e5f" stroke-width="10" stroke-linecap="round" opacity=".8" marker-end="url(#rdArrow)"/>`;
    }
    for (const [n, p] of Object.entries(pieces)) { const [x, y] = at(n); s += `<g transform="translate(${x},${y})">${pieceInner(p, true, false, RULE_STYLE)}</g>`; }
    for (const n of o.check || []) { const [x, y] = at(n); s += `<rect x="${x + 5}" y="${y + 5}" width="90" height="90" rx="8" fill="none" stroke="#c0392b" stroke-width="9"/>`; }
    for (const n of o.dots || []) { const [x, y] = at(n); s += `<circle cx="${x + 50}" cy="${y + 50}" r="18" fill="#123540" fill-opacity=".75" stroke="#f6e7cb" stroke-opacity=".85" stroke-width="4"/>`; }
    for (const n of o.rings || []) { const [x, y] = at(n); s += `<circle cx="${x + 50}" cy="${y + 50}" r="44" fill="none" stroke="#e4572e" stroke-width="8"/>`; }
    const lab = (o.labels || []);
    for (const [n, text] of lab) { const [x, y] = at(n); s += `<text x="${x + 50}" y="${y + 62}" text-anchor="middle" font-size="34" font-weight="800" fill="#1f4e5f">${text}</text>`; }
    return `<figure class="rd-chess"><svg viewBox="-6 -6 ${w + 12} ${hh + 12}" role="img" aria-label="${TD_esc(o.cap || 'diagram')}">` +
      `<defs><marker id="rdArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#1f4e5f"/></marker></defs>` +
      `<rect x="-6" y="-6" width="${w + 12}" height="${hh + 12}" rx="8" fill="#5e3a1f"/>${s}</svg>` +
      (o.cap ? `<figcaption>${o.cap}</figcaption>` : '') + '</figure>';
  }
  function TD_esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  // What each piece looks like, by style, for "How each piece moves".
  const LOOKS = {
    classic: { k: 'cross on top', q: 'crown', r: 'the castle', b: 'pointed hat', n: 'the horse' },
    topdown: { k: 'the big cross', q: 'the star', r: 'the battlements', b: 'the slash', n: 'the horseshoe', p: 'the small plain disc' },
  };
  LOOKS.double = LOOKS.classic;
  const pieceLi = (t, words) => {
    const look = (LOOKS[RULE_STYLE] || LOOKS.classic)[t];
    return `<li><span style="display:inline-block;vertical-align:middle;width:30px;height:30px;margin-right:6px">${miniPiece(t.toUpperCase(), 30, RULE_STYLE)}</span>` +
      `<b>${NAME[t].charAt(0).toUpperCase() + NAME[t].slice(1)}</b>${look ? ' (' + look + ')' : ''}: ${words}</li>`;
  };
  const rulesHtml = () => `
<h3>Goal</h3>
${RULE_MODE === 'pawns'
    ? '<p class="goal">Get one of your pawns to the far end first. This is <b>Pawn battle</b>.</p>'
    : '<p class="goal">Trap the other king so it cannot escape. This is <b>checkmate</b>.</p>'}
<h3>Setup</h3>
<p>The app sets up the pieces. Player 1 plays white and goes first.</p>
<p>The setup screen asks how you are sitting:</p>
<ul>
${VIEWS.map((v) => `<li><b>${v[1]}</b>: ${v[2].charAt(0).toLowerCase() + v[2].slice(1)}</li>`).join('\n')}
</ul>
<h3>On your turn</h3>
<ol>
<li>Tap one of your pieces. Dots show where it can go.</li>
<li>Tap a dot to move there. A ring means you take a piece.</li>
<li>Or drag the piece to a glowing square.</li>
<li>Changed your mind? Tap a different piece of yours.</li>
<li>Now it is the other player's turn. Their name lights up.</li>
</ol>
<h3>How to win</h3>
<p class="win">Checkmate the other king. If nobody can, it is a draw.</p>
${diagram({ a8: 'r', b8: 'n', c8: 'b', d8: 'q', e8: 'k', f8: 'b', g8: 'n', h8: 'r', a7: 'p', b7: 'p', c7: 'p', d7: 'p', e7: 'p', f7: 'p', g7: 'p', h7: 'p', a2: 'P', b2: 'P', c2: 'P', d2: 'P', e2: 'P', f2: 'P', g2: 'P', h2: 'P', a1: 'R', b1: 'N', c1: 'B', d1: 'Q', e1: 'K', f1: 'B', g1: 'N', h1: 'R' }, { cap: 'The start. Each side has 8 pawns, 2 rooks, 2 knights, 2 bishops, a queen and a king.' })}
<h3>How each piece moves</h3>
<ul>
${pieceLi('k', 'one step any way.')}
${pieceLi('q', 'as far as she likes, in any straight line.')}
${pieceLi('r', 'as far as it likes, up, down or sideways.')}
${pieceLi('b', 'as far as it likes, only on the slant.')}
${pieceLi('n', 'two steps, then one to the side. It jumps over pieces.')}
${pieceLi('p', 'one step forward, or two on its first move. It takes one step forward on the slant.')}
</ul>
<div class="rd-row">
${diagram({ d4: 'N' }, { cols: [1, 6], rows: [2, 7], dots: ['c6', 'e6', 'b5', 'f5', 'b3', 'f3', 'c2', 'e2'], cap: 'The knight can reach 8 squares from here.' })}
${diagram({ e2: 'P', d3: 'n' }, { cols: [2, 7], rows: [3, 8], dots: ['e3', 'e4'], rings: ['d3'], cap: 'This pawn can go one or two steps, or take the knight.' })}
</div>
<h3>Piece style</h3>
<p>The setup screen offers three piece styles. <b>Classic</b> pieces stand up. <b>Top-down</b> pieces are seen from above, so they look the same from both sides of a flat iPad. <b>Double-ended</b> pieces are drawn twice, like a playing card. These are the top-down pieces:</p>
${legendSVG()}
<p><b>Taking</b>: move onto the other player's piece. It leaves the board and flies to the tray by your name.</p>
<p><b>Check</b>: your king is under attack. A red square marks it, and a red line runs from the attacker. You must save it at once. Move the king, block the attack, or take the attacker. With Dots on, the pieces that can help get a ring.</p>
<hr>
<h3>Three special moves</h3>
<ul>
<li><b>Castling</b>: tap the king, then the square two steps toward a rook. A small rook shows where the rook will land. The rook jumps over the king. You may do it once. The king and that rook must not have moved. The squares between them must be empty. The king may not be in check. It may not pass through or land in check.</li>
<li><b>Promotion</b>: a pawn that reaches the far end changes. It becomes a queen, rook, bishop or knight. You pick. Most people pick a queen.</li>
<li><b>En passant</b> (French for "in passing"): a pawn jumps two steps. It lands beside your pawn. Your pawn may take it, going on the slant behind it. Only on your very next move.</li>
</ul>
<div class="rd-row">
${diagram({ e1: 'K', h1: 'R' }, { cols: [3, 8], rows: [6, 8], cap: 'Before castling.' })}
${diagram({ g1: 'K', f1: 'R' }, { cols: [3, 8], rows: [6, 8], marks: ['e1', 'h1'], cap: 'After: the king went two steps. The rook jumped over.' })}
${diagram({ e5: 'P', d5: 'p' }, { cols: [2, 7], rows: [1, 4], marks: ['d7'], dots: ['d6'], rings: ['d5'], cap: 'Black just jumped d7 to d5. White on e5 may take it by going to d6.' })}
</div>
<h3>Example: a quick checkmate</h3>
<p>Black moved two pawns away from the king. The white queen slides to h5.</p>
${diagram({ a8: 'r', b8: 'n', c8: 'b', d8: 'q', e8: 'k', f8: 'b', g8: 'n', h8: 'r', a7: 'p', b7: 'p', c7: 'p', d7: 'p', e7: 'p', h7: 'p', f6: 'p', g5: 'p', h5: 'Q', d4: 'P', e4: 'P', a2: 'P', b2: 'P', c2: 'P', f2: 'P', g2: 'P', h2: 'P', a1: 'R', b1: 'N', c1: 'B', e1: 'K', f1: 'B', g1: 'N', h1: 'R' }, { check: ['e8'], marks: ['d1', 'h5'], arrows: [['d1', 'h5']], checkLines: [['h5', 'e8']], cap: 'The queen attacks the king on the slant (red line). The king cannot step to f7. Nothing can block or take the queen. Checkmate.' })}
<h3>Draws</h3>
<p>A draw means nobody wins. The app calls a draw when:</p>
<ul>
<li>The player to move cannot move, but is not in check. This is <b>stalemate</b>.</li>
<li>Nobody has enough pieces left to checkmate. King against king is one example.</li>
<li>The same position comes five times.</li>
<li>75 moves each go by with no pawn move and no taking.</li>
</ul>
<p>Sometimes a <b>Claim draw</b> button shows up. This happens after 3 repeats, or 50 quiet moves each. Tap it only if you want a draw. You can also both agree a draw at any time.</p>
<h3>Buttons on the screen</h3>
<ul>
<li><b>Dots</b>: dots for the piece you tapped. It starts on. Each player turns their own dots and teaching on or off. Face to face, these buttons sit by your name.</li>
<li><b>Teaching</b>: the app checks each move first. Does it leave a piece free to take? Then it asks you. Look first. Tap <b>Show me</b> only if stuck: a dashed line runs from the attacker to your piece. You may still make the move.</li>
<li><b>↶ Take back</b> undoes your last move. The other player says yes first.</li>
<li>The tray by each name shows what that player took. "+3" means 3 points ahead.</li>
<li>Face to face: each player has their own Take back, Draw and Resign buttons.</li>
<li>The move list uses short letters: K king, Q queen, R rook, B bishop, N knight. A pawn has no letter. "x" means took. "+" means check.</li>
</ul>
<h3>Tips</h3>
<ul>
<li>Move your middle pawns first. Then bring out knights and bishops.</li>
<li>Castle early to keep your king safe.</li>
<li>Before every move, ask: "What is the other player trying to do?"</li>
<li>Points: pawn 1, knight 3, bishop 3, rook 5, queen 9. Do not swap a big piece for a small one.</li>
</ul>
<h3>Your first game: Pawn battle</h3>
<p>Pick <b>Pawn battle</b> on the setup screen. Each side has a king and 8 pawns. The first pawn to reach the far end wins. Kings can help by blocking or taking pawns.</p>
${diagram({ e1: 'K', e8: 'k', a2: 'P', b2: 'P', c2: 'P', d2: 'P', e2: 'P', f2: 'P', g2: 'P', h2: 'P', a7: 'p', b7: 'p', c7: 'p', d7: 'p', e7: 'p', f7: 'p', g7: 'p', h7: 'p' }, { cap: 'The start of Pawn battle.' })}
<p>Find out: what happens when two pawns meet head on? When is a pawn safe? Can you make a pawn nobody can stop? A pawn battle takes about 10 minutes. Play two or three. Then try the full game.</p>
<h3>Head start</h3>
<ul>
<li>On the setup screen, under <b>Head start for</b>, tap the newer player's name. The other player starts with fewer pieces.</li>
<li>Full game: the other player plays without a knight, a rook or the queen. Or the queen and a rook, or the queen and both rooks.</li>
<li>Pawn battle: the other player starts with one or two pawns fewer.</li>
<li>For a beginner, take off the queen and both rooks. After two wins in a row, make it one step smaller.</li>
<li>The child may use Take back. The grown-up may not. The grown-up says out loud what they attack.</li>
</ul>
<h3>Make it yours</h3>
<ul>
<li><b>Pawn race</b>: play with all the pieces. The first pawn to reach the far end wins. Does it change which pieces you move first? Check the far end by eye.</li>
<li><b>Touch and move</b>: once you tap a piece, you must move it. Turn Dots off. Real tournament players use this rule.</li>
</ul>
<p>Try your rule for one game. Then decide together if it made the game better.</p>
<h3>Where it comes from</h3>
<p>Chess grew out of a game from India called chaturanga. People played it about 1,500 years ago. Its pieces were an army: foot soldiers, horses, elephants and chariots.</p>`;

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
.game-chess .sel-sq { animation: ch-pulse 1.4s ease-in-out infinite; }
@keyframes ch-pulse { 0%,100% { opacity: .62; } 50% { opacity: .42; } }
/* Check: the glow under the king breathes three times, then stays lit. */
.game-chess .ch-chk { animation: ch-breathe 1.5s ease-in-out 3; }
@keyframes ch-breathe { 0%,100% { opacity: 1; } 50% { opacity: .45; } }
/* A piece just taken waits, hidden, in the tray until its flight lands there. */
.game-chess .ch-caps svg.new { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { .game-chess .ch-chk, .game-chess .sel-sq { animation: none; } }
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
.game-chess .ch-first { margin: 0 0 6px; font-weight: 700; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.game-chess .ch-first .btn { min-height: 44px; }
.game-chess .ch-stylebtn { display: inline-flex; align-items: center; gap: 6px; }
.game-chess .ch-stylebtn span { display: inline-flex; }
/* Setup: the three styles share one row; Start stays in reach at the bottom of the screen. */
.game-chess .ch-styleseg { flex-wrap: nowrap; }
.game-chess .ch-styleseg .ch-stylebtn { flex: 1 1 0; min-width: 0; flex-direction: column; gap: 2px; padding: 6px; }
.game-chess .setup > .btn.primary.big { position: sticky; bottom: 10px; z-index: 2; box-shadow: 0 4px 14px rgba(20,30,38,.28); }
.game-chess .ch-cols, .game-chess .ch-col { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
@media (min-width: 760px) { .game-chess .setup { max-width: 820px; }
  .game-chess .ch-cols { display: grid; grid-template-columns: 1fr 1fr; column-gap: 28px; align-items: start; } }
/* A dragged piece: the squares it may go to get a thick ring. */
.game-chess .td-fx-mark { stroke-width: 6px; }
.game-chess .ch-legend svg { max-width: 420px; }
.game-chess .ch-views { margin: 2px 0 0; padding-left: 1.2em; font-size: .9rem; color: var(--muted); line-height: 1.35; }
.game-chess .ch-views li.on { color: var(--ink); }
/* Face to face: each player has a panel on their own edge. The far one is turned to face its player. Panels
   have a fixed height so the board never moves when the turn passes. */
.game-chess .ch-game.face { --ph: 210px; grid-template-areas: "ptop" "main" "pbot" "settings" "moves"; }
.game-chess .ch-game.face.notes { --ph: 240px; }
.game-chess .ch-game.face.side { grid-template-columns: minmax(230px, 1fr) auto minmax(230px, 1fr); column-gap: 16px;
  grid-template-rows: auto 1fr auto auto auto; grid-template-areas: "ptop main ." ". main ." ". main settings" ". main pbot" "moves moves moves"; }
.game-chess .ch-panel { display: flex; flex-direction: column; gap: 6px; height: var(--ph); min-width: 0; }
.game-chess .ch-game.face.side .ch-panel { height: auto; }
.game-chess .ch-ptop { grid-area: ptop; align-self: start; transform: rotate(180deg); }
.game-chess .ch-pbot { grid-area: pbot; align-self: end; }
.game-chess .ch-line { font-weight: 800; text-align: center; min-height: 2.7em; display: flex; align-items: center; justify-content: center;
  padding: 4px 8px; border-radius: 12px; line-height: 1.25; }
.game-chess .ch-line.alert { background: #fde3d8; color: #8a2d0e; }
.game-chess .ch-line.info { background: #fff6dd; color: #6b4a00; }
.game-chess .ch-line.wait { color: var(--muted); font-weight: 700; }
.game-chess .ch-row, .game-chess .ch-settings, .game-chess .ch-notes { display: flex; gap: 8px; justify-content: center; align-items: center; flex-wrap: wrap; }
.game-chess .ch-row { min-height: 46px; }
.game-chess .ch-aids { display: flex; gap: 8px; justify-content: center; align-items: center; }
.game-chess .ch-aids .btn { min-height: 44px; padding: 4px 12px; font-size: .88rem; white-space: nowrap; }
.game-chess .ch-settings { grid-area: settings; }
.game-chess .ch-row .btn, .game-chess .ch-settings .btn { min-height: 46px; padding: 6px 12px; font-size: .95rem; }
.game-chess .ch-notes .chip { white-space: normal; text-align: center; }
.game-chess .ch-strip .yt { background: var(--pc); color: #fff; border-radius: 999px; padding: 2px 10px; font-size: .8rem; white-space: nowrap; }
.game-chess .ch-game.side .ch-strip { flex-wrap: wrap; }
main#app:has(> .game-chess .ch-game.face.side) { max-width: none; }
@media (max-width: 520px) { .game-chess .ch-game.face { --ph: 204px; } .game-chess .ch-game.face.notes { --ph: 234px; }
  .game-chess .ch-line { font-size: .92rem; } .game-chess .ch-game.face .ch-panel { gap: 4px; }
  .game-chess .ch-game.face .ch-row { gap: 6px; flex-wrap: nowrap; }
  .game-chess .ch-game.face .ch-row .btn { padding: 6px 9px; font-size: .86rem; white-space: nowrap; } }
/* The promotion picker opens on the promoting player's half of the board, facing them. */
.game-chess .ch-promo.half { top: auto; height: 50%; gap: 8px; font-size: 1rem; }
.game-chess .ch-promo.half.far { top: 0; bottom: auto; transform: rotate(180deg); }
.game-chess .ch-promo.half button { width: 72px; height: 88px; }
.game-chess .ch-promo.half .opts svg { width: 48px; height: 48px; }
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
    icon: '♟️',
    kind: 'board',
    players: '2',
    time: '30–60 min',
    blurb: 'Trap the other king. The iPad knows every rule and shows the moves. Start with Pawn battle.',
    get rules() {
      RULE_STYLE = styleFor(TD.store.get('chess:style', null), TD.store.get('chess:view', 'face'));
      RULE_MODE = (LIVE_MODE || (TD.store.get('chess:hc', {}) || {}).mode) === 'pawns' ? 'pawns' : 'full';
      return rulesHtml();
    },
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
      let onResize = null, stopSpin = null;
      const unbind = () => {
        if (onResize) { window.removeEventListener('resize', onResize); onResize = null; }
        if (stopSpin) { stopSpin(); stopSpin = null; }
      };
      let opts = Object.assign({ show: true, teach: false }, TD.store.get(OPTS, {}));
      const saveOpts = () => TD.store.set(OPTS, opts);
      // How you are sitting: 'face' | 'turn' | 'one'; for 'one', which colour is at the bottom.
      let viewPick = TD.store.get('chess:view', 'face');
      if (!VIEW_IDS.includes(viewPick)) viewPick = 'face';
      let bottomPick = TD.store.get('chess:bottom', 'w') === 'b' ? 'b' : 'w';
      let guideNow = false; // "Show me how" on the setup screen: run the guided first turn as soon as the game opens
      const dropGuide = () => {
        document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
        const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click();
      };

      function setup() {
        unbind();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && Array.isArray(saved.players) && saved.players.length === 2 && Array.isArray(saved.moves)) {
          // Older saves have no view: use the choice below, and keep the player who sat at the bottom there.
          const resumeView = () => { const view = VIEW_IDS.includes(saved.view) ? saved.view : viewPick;
            return { view, style: styleFor(saved.style, view),
              bottom: saved.bottom === 'b' || saved.bottom === 'w' ? saved.bottom : saved.players[1].index === 0 ? 'b' : 'w' }; };
          root.appendChild(h('div', { class: 'card ch-resume center' },
            h('h3', null, 'A game is still going'),
            h('p', { class: 'muted' }, (saved.hc && saved.hc.mode === 'pawns' ? 'Pawn battle. ' : '') + saved.players[0].name + ' (white) and ' + saved.players[1].name + ' (black), ' +
              Math.ceil(saved.moves.length / 2) + ' moves played.'),
            h('div', { class: 'row center mt' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved.moves, saved.hc || null, resumeView()) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
          return; // while a game is saved, only its card shows: Continue, or New game for the setup
        }
        LIVE_MODE = null;
        const teachSeg = h('div', { class: 'seg' });
        const drawSeg = () => {
          TD.clear(teachSeg);
          [[false, 'Off'], [true, 'On']].forEach(([v, label]) => teachSeg.appendChild(h('button', {
            class: 'seg-btn' + (opts.teach === v ? ' on' : ''), onclick: () => { opts.teach = v; saveOpts(); drawSeg(); },
          }, label)));
        };
        drawSeg();
        // Piece style: stored once picked; until then Top-down for Face to face and Classic for the other views.
        let stylePick = TD.store.get('chess:style', null);
        const styleSeg = h('div', { class: 'seg ch-styleseg' }), styleNote = h('p', { class: 'small muted' }), legendBox = h('div', { class: 'ch-legend' });
        const drawStyle = () => {
          TD.clear(styleSeg); TD.clear(legendBox);
          const cur = styleFor(stylePick, viewPick);
          STYLES.forEach(([v, label, line]) => {
            styleSeg.appendChild(h('button', { class: 'seg-btn ch-stylebtn' + (cur === v ? ' on' : ''), 'aria-pressed': String(cur === v),
              onclick: () => { stylePick = v; TD.store.set('chess:style', v); drawStyle(); } },
              h('span', { html: miniPiece('N', 30, v) + miniPiece('q', 30, v) }), label));
            if (cur === v) styleNote.textContent = line;
          });
          if (cur === 'topdown') legendBox.innerHTML = legendRow();
        };
        const viewSeg = h('div', { class: 'seg' }), viewList = h('ul', { class: 'ch-views' });
        // One line about colours and seats, true for the view picked.
        const seatLine = h('p', { class: 'small muted' });
        const SEAT_LINE = {
          face: 'Player 1 plays white and goes first. Play again swaps colours; you keep your seats.',
          turn: 'Player 1 plays white and goes first. The board turns after every move, so the player to move is at the bottom.',
          one: 'Player 1 plays white and goes first. The board stays still. Play again swaps colours.',
        };
        const bottomBox = h('div', { class: 'ch-setopt' }), bottomSeg = h('div', { class: 'seg' });
        const drawView = () => {
          TD.clear(viewSeg); TD.clear(viewList); TD.clear(bottomSeg);
          VIEWS.forEach(([v, label, line]) => {
            viewSeg.appendChild(h('button', { class: 'seg-btn' + (viewPick === v ? ' on' : ''),
              onclick: () => { viewPick = v; TD.store.set('chess:view', v); drawView(); } }, label));
            viewList.appendChild(h('li', { class: viewPick === v ? 'on' : '' }, h('b', null, label + ': '), line));
          });
          [['w', 'White at the bottom'], ['b', 'Black at the bottom']].forEach(([v, label]) => bottomSeg.appendChild(h('button', {
            class: 'seg-btn' + (bottomPick === v ? ' on' : ''), onclick: () => { bottomPick = v; TD.store.set('chess:bottom', v); drawView(); },
          }, label)));
          bottomBox.classList.toggle('hidden', viewPick !== 'one');
          seatLine.textContent = SEAT_LINE[viewPick];
          drawStyle();
        };
        bottomBox.append(bottomSeg);
        drawView();
        // Game: the full game, or Pawn battle (a first game: kings and pawns, first pawn to the far end wins).
        // Head start for a player (by colour slot): the OTHER player starts without some pieces. Stored as forSlot;
        // older settings stored slot = the player who gave the pieces.
        let hc = Object.assign({ slot: -1, piece: 'q', pawns: 'p1', mode: 'full' }, TD.store.get('chess:hc', {}));
        if (hc.forSlot == null) hc.forSlot = hc.slot >= 0 ? 1 - hc.slot : -1;
        delete hc.slot;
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
            ? 'Kings and pawns only. First pawn to the far end wins. About 10 minutes.'
            : 'All the pieces. Trap the king to win.';
          [[-1, 'Nobody'], [0, liveNames[0] || 'Player 1'], [1, liveNames[1] || 'Player 2']].forEach(([v, label]) => whoSeg.appendChild(h('button', {
            class: 'seg-btn' + (hc.forSlot === v ? ' on' : ''), onclick: () => { hc.forSlot = v; keepHc(); drawHc(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:14px;height:14px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          const pawnMode = hc.mode === 'pawns';
          const choices = pawnMode ? [['p1', '1 pawn'], ['p2', '2 pawns']]
            : [['n', 'Knight'], ['r', 'Rook'], ['q', 'Queen'], ['qr', 'Queen + rook'], ['qrr', 'Queen + 2 rooks']];
          const cur = pawnMode ? hc.pawns : hc.piece;
          choices.forEach(([v, label]) => pieceSeg.appendChild(h('button', {
            class: 'seg-btn' + (cur === v ? ' on' : ''), onclick: () => { if (pawnMode) hc.pawns = v; else hc.piece = v; keepHc(); drawHc(); },
          }, label)));
          pieceSeg.classList.toggle('hidden', hc.forSlot < 0);
          const giver = 1 - hc.forSlot;
          hcNote.textContent = hc.forSlot < 0 ? 'Tap the newer player. The other player then starts with fewer pieces.'
            : (liveNames[giver] || 'Player ' + (giver + 1)) + ' plays without:';
        };
        drawHc();
        // Two columns from 760 px wide: how you sit and the pieces on the left, the game and its helps on the right.
        const extra = h('div', { class: 'ch-setopt ch-cols' },
          h('div', { class: 'ch-col' },
            h('p', { class: 'ch-first' }, 'First time? ', h('button', { class: 'btn ghost', onclick: () => {
              guideNow = true; const go = root.querySelector('.setup .btn.primary.big'); if (go) go.click(); } }, '👀 Show me how')),
            h('h3', null, 'How are you sitting?'), viewSeg, viewList, bottomBox, seatLine,
            h('h3', { class: 'mt' }, 'Piece style'), styleSeg, styleNote, legendBox),
          h('div', { class: 'ch-col' },
            h('h3', null, 'Game'), modeSeg, modeNote,
            h('h3', { class: 'mt' }, 'Teaching mode'),
            h('p', { class: 'small muted' }, 'On: the app asks "are you sure?" before you leave a piece free to take. In the game, each player can turn it off for themselves.'),
            teachSeg,
            h('h3', { class: 'mt' }, 'Head start for'),
            whoSeg, hcNote, pieceSeg));
        TD.playerSetup(root, { id: ID, min: 2, max: 2, extra, startLabel: 'Start' }, (ps) => {
          TD.store.del(SAVE);
          // The setup's teaching choice applies to both players; each can change their own in the game.
          const aids = TD.store.get(AIDS, {});
          ps.forEach((q) => { aids[q.name] = Object.assign({}, aids[q.name], { teach: opts.teach }); });
          TD.store.set(AIDS, aids);
          // Saved games keep the old meaning: slot = the colour slot of the player who starts without pieces.
          play(ps, [], { slot: hc.forSlot >= 0 ? 1 - hc.forSlot : -1, piece: hc.mode === 'pawns' ? hc.pawns : hc.piece, mode: hc.mode },
            { view: viewPick, bottom: viewPick === 'one' ? bottomPick : 'w', style: styleFor(stylePick, viewPick) });
        });
        root.querySelectorAll('.name-input').forEach((inp, i) => inp.addEventListener('input', () => { liveNames[i] = inp.value.trim(); drawHc(); }));
      }

      // players[0] plays white, players[1] plays black.
      // hc: { slot, piece, mode } — the player with colour slot `slot` starts without `piece`.
      // vw: { view, bottom } — 'face' (face to face), 'turn' (the board turns to the player to move) or 'one'
      // (fixed); bottom = the colour whose home row is at the bottom of the screen (face and one).
      function play(players, startMoves, hc, vw) {
        unbind();
        dropGuide();
        const wantGuide = guideNow; guideNow = false;
        TD.clear(root);
        window.scrollTo(0, 0); // a long setup screen leaves the page scrolled; start every game at the top
        // hc: { slot, piece, mode } (older saves: { slot, piece } or null).
        const mode = hc && hc.mode === 'pawns' ? 'pawns' : 'full';
        LIVE_MODE = mode; // the rule book and the start-of-game goal card show this game's goal
        if (TD.setGoal) TD.setGoal(mode === 'pawns' ? 'Get one of your pawns to the far end first. This is Pawn battle.' : 'Trap the other king so it cannot escape. This is checkmate.');
        const hcColor = !hc ? null : players[0].index === hc.slot ? 'w' : players[1].index === hc.slot ? 'b' : null;
        const hcInfo = { color: hcColor, piece: hcColor ? hc.piece : null, mode };
        let rec = ENGINE.replay(startMoves, hcInfo);
        let st = ENGINE.status(rec);
        let ended = null;          // { winner: 'w'|'b'|null, reason }
        let sel = -1, note = '', ask = null, promo = null, celebrated = false;
        // Motion: gen counts moves and take-backs, so an animation that finishes late never acts on a newer board.
        // endGen does the same for the end-of-game card. While animating, taps only finish the animation.
        const fx = TD.fx || null;
        const snd = (n) => { if (TD.sound) TD.sound(n); };
        let gen = 0, endGen = 0, endShown = false, animating = false, capNew = null, waitNote = '';
        const dragging = new Set(); let dragEndT = 0;
        const dragsLive = () => { for (const e of Array.from(dragging)) if (!e.isConnected) dragging.delete(e); return dragging.size; };
        const view = VIEW_IDS.includes(vw && vw.view) ? vw.view : 'face';
        const bottom = vw && vw.bottom === 'b' ? 'b' : 'w';
        const face = view === 'face';
        const style = styleFor(vw && vw.style, view);
        STYLE = style; // trays, the promotion picker and the banner draw in this style too
        const seatOf = (c) => (c === 'w' ? 0 : 1);
        const save = () => TD.store.set(SAVE, { players, moves: rec.moves, hc: hc || null, view, bottom, style });
        const hasNotes = !!(hcInfo.color && HC_LABEL[hcInfo.piece]) || mode === 'pawns';
        // Aids (dots, teaching) are set per player, by name. A name with no setting uses the old shared option.
        const aids = TD.store.get(AIDS, {});
        const aidOf = (c, k) => { const a = aids[players[seatOf(c)].name]; return a && typeof a[k] === 'boolean' ? a[k] : !!opts[k]; };
        const setAid = (c, k, v) => { const n = players[seatOf(c)].name; aids[n] = Object.assign({}, aids[n], { [k]: v }); TD.store.set(AIDS, aids); };

        // Board angle on screen: 0 puts white's home row at the bottom, 180 puts black's there.
        // rot is where the board is (or is turning to); shown is the angle drawn right now.
        const wantRot = () => ((view === 'turn' ? rec.s.turn : bottom) === 'b' ? 180 : 0);
        let rot = wantRot(), shown = rot, spinT = 0, spinRaf = 0, busyUntil = 0;
        const topC = () => (rot ? 'w' : 'b'); // the colour whose home row is at the top of the screen
        // Screen angle of a piece or coordinate of colour c. Face to face turns the far player's to face them.
        // Coordinates always face their player; pieces only in the Classic style (the others read from both sides).
        const labelAng = (c) => (face && c === topC() ? 180 : 0);
        const faceAng = (c) => (style === 'classic' ? labelAng(c) : 0);

        const banner = TD.turnBanner();
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', `${-FR} ${-FR} ${800 + 2 * FR} ${800 + 2 * FR}`);
        svg.setAttribute('class', 'ch-board');
        svg.innerHTML = `<g>${boardFrame()}</g><g class="ch-rot"><g>${boardSquares()}</g><g class="lb"></g><g class="hl"></g><g class="pcs"></g><g class="mk"></g></g><g class="ch-fly"></g>`;
        const rotG = svg.querySelector('.ch-rot'), lb = svg.querySelector('.lb'), flyG = svg.querySelector('.ch-fly');
        const hl = svg.querySelector('.hl'), pcs = svg.querySelector('.pcs'), mk = svg.querySelector('.mk');
        const boardBox = h('div', { class: 'ch-boardbox' }, svg);
        const strip = (pos) => h('div', { class: 'ch-strip ch-' + pos });
        const topStrip = strip('top'), botStrip = strip('bot');
        const panelTop = h('div', { class: 'ch-panel ch-ptop' }), panelBot = h('div', { class: 'ch-panel ch-pbot' });
        const main = h('div', { class: 'ch-main' }, face ? boardBox : [topStrip, boardBox, botStrip]);
        const statusEl = h('div', { class: 'ch-status' });
        const controls = h('div', { class: 'ch-controls' });
        const extraEl = h('div', { class: 'ch-extra' });
        const settingsEl = h('div', { class: 'ch-settings' });
        const movesBox = h('details', { class: 'card ch-moves', open: TD.store.get('chess:movesOpen', false),
          ontoggle: (e) => TD.store.set('chess:movesOpen', e.target.open) });
        // Play again swaps colours; everyone keeps their seat, so the colour at the bottom swaps too.
        const again = () => { TD.store.del(SAVE); play([players[1], players[0]], [], hc, { view, bottom: other(bottom), style }); };
        const change = () => { TD.store.del(SAVE); setup(); };
        const overBox = h('div', { class: 'game-over hidden' },
          h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: again }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: change }, 'Change players')));
        const game = face
          ? h('div', { class: 'ch-game face' + (hasNotes ? ' notes' : ''), 'data-view': view }, panelTop, main, panelBot, settingsEl, movesBox)
          : h('div', { class: 'ch-game', 'data-view': view }, banner, main, statusEl, controls, extraEl, overBox, movesBox);
        root.appendChild(game);

        // Taps are read on pointerup. A touch on a draggable piece would otherwise reach us as a click made by the drag
        // code on its next animation frame; on a slow device that can come after the following tap and swap their order.
        // The click that follows a tap read this way is ignored: after a pointerup the next click is swallowed, and the
        // next pointerdown clears that. WebKit can send that click 700 ms or more later, so a time window is not enough.
        // A click with no pointer before it (keyboard) still works. On a slow device the late click can even come after
        // the next pointerdown: a click at the very spot of a tap handled in the last second is that tap's click too.
        const presses = new Map(); let swallowClick = false, lastTap = null;
        const tapAt = (cx, cy) => {
          // A tap while pieces are moving finishes the move at once and does nothing else. A tap during a shake or a
          // glow (no piece moving) finishes that effect and still counts, so a quick second try is never lost.
          if (animating) { if (fx) fx.skip(); return; }
          if (fx && fx.busy()) fx.skip();
          const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
          const m = svg.getScreenCTM(); if (!m) return;
          const p = pt.matrixTransform(m.inverse());
          if (p.x < 0 || p.y < 0 || p.x >= 800 || p.y >= 800) return;
          // The squares are drawn white-at-the-bottom and turned with the board: undo the turn.
          const x = rot ? 800 - p.x : p.x, y = rot ? 800 - p.y : p.y;
          tap(Math.min(7, Math.floor(y / SQ)) * 8 + Math.min(7, Math.floor(x / SQ)));
        };
        // The tap itself runs when its click arrives (at most 90 ms later), so the piece under the finger is still in
        // the page when the browser sends that click; a repaint at pointerup would remove it and the click would be lost.
        let pendTap = null, pendT = 0;
        const runTap = () => { clearTimeout(pendT); const q = pendTap; pendTap = null; if (q) tapAt(q.x, q.y); };
        svg.addEventListener('pointerdown', (e) => { runTap(); swallowClick = false; presses.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
        svg.addEventListener('pointercancel', (e) => { presses.delete(e.pointerId); });
        svg.addEventListener('pointerup', (e) => {
          const pr = presses.get(e.pointerId);
          presses.delete(e.pointerId);
          if (!pr) return;
          swallowClick = true; lastTap = { x: e.clientX, y: e.clientY, t: performance.now() };
          if (dragsLive() || Math.hypot(e.clientX - pr.x, e.clientY - pr.y) > 12) return; // a drag, not a tap
          runTap();
          pendTap = { x: e.clientX, y: e.clientY };
          pendT = setTimeout(runTap, 90);
        });
        svg.addEventListener('click', (e) => {
          if (swallowClick) { swallowClick = false; runTap(); return; }
          if (lastTap && performance.now() - lastTap.t < 1000 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 3) return;
          if (dragsLive() || performance.now() - dragEndT < 350) return;
          tapAt(e.clientX, e.clientY);
        });

        function layout() {
          const side = window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.15;
          game.classList.toggle('side', side);
          let availW, availH;
          if (face) {
            const top = game.getBoundingClientRect().top + window.scrollY;
            if (side) {
              availH = window.innerHeight - top - 18;
              availW = game.clientWidth - 2 * 230 - 2 * 16;
            } else {
              // On a phone the settings row and the move list may sit below the fold; on an iPad everything fits on
              // one screen, the closed move list included (a palm on a flat iPad must not scroll the board).
              const phone = window.innerWidth < 600;
              const set = phone ? 0 : settingsEl.offsetHeight + 8;
              const sum = movesBox.querySelector('summary');
              const list = phone ? 0 : (sum ? sum.offsetHeight : 24) + 20 + 8 + 16;
              availH = window.innerHeight - top - panelTop.offsetHeight - panelBot.offsetHeight - set - list - 2 * 8 - 18;
              availW = root.clientWidth;
            }
          } else {
            const top = main.getBoundingClientRect().top + window.scrollY;
            const strips = topStrip.offsetHeight + botStrip.offsetHeight + 12;
            availH = window.innerHeight - top - strips - 18;
            if (!side) availH -= statusEl.offsetHeight + Math.max(50, controls.offsetHeight) + 22;
            availW = side ? root.clientWidth - 290 : root.clientWidth;
          }
          const S = Math.round(Math.max(260, Math.min(availW, availH, 760)));
          main.style.width = S + 'px';
        }

        function paintStrip(el, c) {
          const seat = seatOf(c), p = players[seat];
          TD.clear(el);
          el.style.setProperty('--pc', p.color);
          const myTurn = !isOver() && rec.s.turn === c;
          el.classList.toggle('active', myTurn);
          const newest = capNew === c ? rec.caps[c].length - 1 : -1;
          const caps = rec.caps[c].map((x, k) => [x, k]).sort((a, b) => VAL[typeOf(b[0])] - VAL[typeOf(a[0])]);
          const mine = rec.caps[c].reduce((t, x) => t + VAL[typeOf(x)], 0);
          const theirs = rec.caps[other(c)].reduce((t, x) => t + VAL[typeOf(x)], 0);
          const capBox = h('div', { class: 'ch-caps', html: caps.map(([x, k]) => miniPiece(x, 24).replace('<svg ', k === newest ? '<svg class="new" ' : '<svg ')).join('') });
          if (mine > theirs) capBox.appendChild(h('span', { class: 'lead' }, '+' + (mine - theirs)));
          el.append(h('span', { class: 'dot', style: 'background:' + p.color }), h('span', { class: 'nm' }, p.name),
            h('span', { class: 'side-tag' }, c === 'w' ? 'white' : 'black'), ...(face && myTurn ? [h('span', { class: 'yt' }, 'Your turn')] : []), capBox);
        }
        function paintStrips() {
          if (face) return;
          paintStrip(topStrip, topC());
          paintStrip(botStrip, other(topC()));
        }

        const isOver = () => !!ended || st.over;

        // Each piece and coordinate has its own turn (data-a = its screen angle) inside the board group.
        // The outer group is left free for motion (GSAP x/y); the inner group holds the square. abs: the piece is drawn
        // outside the turning board group (the fly layer), so its own turn is its screen angle.
        const pieceG = (p, x, y, cls, extra, abs) => {
          const a = faceAng(colOf(p));
          // The see-through square makes the whole square a handle (the top-down knight has an empty middle).
          return `<g class="${cls}"${extra || ''}><g transform="translate(${x} ${y})"><rect x="4" y="4" width="92" height="92" fill="transparent"/><g class="${abs ? 'pr0' : 'pr'}" data-a="${a}" transform="rotate(${abs ? a : a - shown} 50 50)">` +
            (style === 'classic' ? `<ellipse cx="52" cy="88" rx="27" ry="7" fill="#2b1a0a" opacity=".28"/>` : '') + `${pieceInner(p, false, a === 180)}</g></g></g>`;
        };
        const pcEl = (sq) => pcs.querySelector('.pc[data-sq="' + sq + '"]');
        const ptOf = (sq) => { const e = pcEl(sq); return fx && e ? fx.where(e) : null; };
        const shakeSq = (sq) => { const e = sq >= 0 ? pcEl(sq) : null; if (fx && e) fx.shake(e); };
        function setAngles(th) {
          shown = th;
          rotG.setAttribute('transform', `rotate(${th} 400 400)`);
          svg.querySelectorAll('.pr').forEach((g) => g.setAttribute('transform', `rotate(${g.dataset.a - th} 50 50)`));
          svg.querySelectorAll('.lr').forEach((g) => g.setAttribute('transform', `rotate(${g.dataset.a - th})`));
        }
        function haltSpin() { clearTimeout(spinT); cancelAnimationFrame(spinRaf); spinT = spinRaf = 0; }
        stopSpin = haltSpin;
        // "Turn the board": after `delay` ms (the move slides first) the board turns so the player to move has
        // their pieces at the bottom. Pieces and coordinates turn back as it goes, so they stay upright.
        function turnBoard(delay) {
          haltSpin();
          const target = wantRot();
          if (target === rot && shown === rot) { busyUntil = 0; return; }
          const quick = reducedMotion();
          busyUntil = performance.now() + delay + (quick ? 40 : 560);
          spinT = setTimeout(() => {
            spinT = 0;
            rot = target;
            paintStrips();
            const from = shown, t0 = performance.now();
            if (quick) { setAngles(target); busyUntil = 0; return; }
            const frame = (now) => {
              const k = Math.min(1, (now - t0) / 500), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2;
              setAngles(from + (target - from) * e);
              if (k < 1) spinRaf = requestAnimationFrame(frame);
              else { spinRaf = 0; busyUntil = 0; }
            };
            spinRaf = requestAnimationFrame(frame);
          }, delay);
        }

        function paintBoard(anim) {
          const s = rec.s, last = rec.log[rec.log.length - 1];
          const xy = (sq) => [(sq & 7) * SQ, (sq >> 3) * SQ];
          rotG.setAttribute('transform', `rotate(${shown} 400 400)`);
          lb.innerHTML = LABELS.map((l) => { const a = labelAng(l.own);
            return `<g transform="translate(${l.x} ${l.y})"><text class="ch-coord lr" data-a="${a}" transform="rotate(${a - shown})" text-anchor="middle" y="7.5">${l.t}</text></g>`; }).join('');
          let H = '';
          if (last) for (const q of [last.from, last.to]) { const [x, y] = xy(q); H += `<rect x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#f2b632" opacity=".42"/>`; }
          if (sel >= 0) { const [x, y] = xy(sel); H += `<rect class="sel-sq" x="${x}" y="${y}" width="${SQ}" height="${SQ}" fill="#2a9d8f" opacity=".55"/>`; }
          // Check glows under the king; the red square and the attack line are drawn over the pieces (below), so they
          // show in every piece style. At checkmate the trapped king keeps them and gets a red ring.
          const mate = !ended && st.over && st.reason === 'checkmate';
          const showCheck = (!isOver() || mate) && rec.check;
          const kSq = showCheck ? kingSq(s.b, s.turn) : -1;
          if (showCheck) { const [x, y] = xy(kSq); H += `<circle class="ch-chk" cx="${x + 50}" cy="${y + 50}" r="52" fill="url(#chCheck)"/>`; }
          hl.innerHTML = H;
          let P = '';
          for (let i = 0; i < 64; i++) {
            const p = s.b[i];
            if (!p) continue;
            const [x, y] = xy(i);
            // A promoting pawn arrives as a pawn and changes once it lands. Pawn battle has no queens: the pawn that
            // reached the far end stays a pawn (the engine still records it as a promotion, which ends the game).
            const shownP = mode === 'pawns' && /q/i.test(p) ? (colOf(p) === 'w' ? 'P' : 'p') : p;
            P += pieceG(anim && anim.promo && anim.promo.sq === i ? anim.promo.pawn : shownP, x, y, 'pc', ` data-sq="${i}"`);
          }
          pcs.innerHTML = P;
          // A taken piece waits on its square in the fly layer (not turned with the board), then flies to the tray.
          let F = '';
          if (anim && anim.gone) {
            const [x, y] = xy(anim.gone.sq), flip = shown % 360 === 180;
            F = pieceG(anim.gone.p, flip ? 700 - x : x, flip ? 700 - y : y, 'gone', '', true);
          }
          flyG.innerHTML = F;
          let M = '';
          const dotsOn = aidOf(rec.s.turn, 'show') && !isOver();
          // A line between two square centres, stopping short of both pieces.
          const lineBetween = (a, b, attrs) => {
            const [x1, y1] = xy(a), [x2, y2] = xy(b), L = Math.hypot(x2 - x1, y2 - y1) || 1, k = 30 / L;
            return `<line x1="${x1 + 50 + (x2 - x1) * k}" y1="${y1 + 50 + (y2 - y1) * k}" x2="${x2 + 50 - (x2 - x1) * k}" y2="${y2 + 50 - (y2 - y1) * k}" stroke-linecap="round" ${attrs}/>`;
          };
          // In check with Dots on: a thin ring on every piece that can save the king ("tap a ringed piece").
          if (showCheck && dotsOn && !mate) {
            for (const f of new Set(rec.lg.map((m) => m.from))) {
              if (f === sel) continue;
              const [x, y] = xy(f);
              M += `<circle cx="${x + 50}" cy="${y + 50}" r="46" fill="none" stroke="#2a9d8f" stroke-opacity=".75" stroke-width="5"/>`;
            }
          }
          if (sel >= 0 && dotsOn) {
            const seen = new Set();
            for (const m of rec.lg) {
              if (m.from !== sel || seen.has(m.to)) continue;
              seen.add(m.to);
              const [x, y] = xy(m.to);
              // Dots and rings have a cream edge so they read on dark and light squares alike.
              M += m.cap && !m.ep
                ? `<circle cx="${x + 50}" cy="${y + 50}" r="44" fill="none" stroke="#f6e7cb" stroke-opacity=".8" stroke-width="13"/><circle cx="${x + 50}" cy="${y + 50}" r="44" fill="none" stroke="#123540" stroke-opacity=".75" stroke-width="7"/>`
                : `<circle cx="${x + 50}" cy="${y + 50}" r="18" fill="#123540" fill-opacity=".7" stroke="#f6e7cb" stroke-opacity=".8" stroke-width="4"/>`;
              // Castling: a small rook where the rook will land, so the second piece that moves is no surprise.
              if (m.castle) {
                const [rx, ry] = xy(CASTLE_ROOK[m.to][1]), rp = rec.s.turn === 'w' ? 'R' : 'r', a = faceAng(rec.s.turn);
                // In the square's corner, so a king's own dot on that square stays visible.
                M += `<g opacity=".8" transform="translate(${rx + 2} ${ry + 2}) scale(.42)"><g class="pr" data-a="${a}" transform="rotate(${a - shown} 50 50)">${pieceInner(rp, false, a === 180)}</g></g>`;
              }
            }
          }
          if (ask && ask.target != null) { const [x, y] = xy(ask.target); M += `<rect x="${x + 4}" y="${y + 4}" width="${SQ - 8}" height="${SQ - 8}" rx="10" fill="none" stroke="#1f4e5f" stroke-width="8" stroke-dasharray="16 10"/>`; }
          if (ask && ask.danger) for (const q of ask.danger) { const [x, y] = xy(q); M += `<circle cx="${x + 50}" cy="${y + 50}" r="46" fill="none" stroke="#e4572e" stroke-width="9"/>`; }
          // Show me: the attacker gets a dashed ring in its player's colour and a dashed line to the piece in danger.
          if (ask && ask.attackers) for (const at of ask.attackers) {
            if (!at) continue;
            const [x, y] = xy(at.from), col = players[seatOf(other(ask.side || rec.s.turn))].color;
            M += lineBetween(at.from, at.to, `stroke="${col}" stroke-width="8" stroke-dasharray="16 12"`) +
              `<circle cx="${x + 50}" cy="${y + 50}" r="46" fill="none" stroke="${col}" stroke-width="8" stroke-dasharray="16 10"/>`;
          }
          if (showCheck) {
            // The red square sits on top of the king, and a red line runs from each checking piece.
            for (const f of ENGINE.attackersOf(s.b, kSq, other(s.turn))) M += lineBetween(f, kSq, 'stroke="#c0392b" stroke-width="7" stroke-opacity=".85"');
            const [x, y] = xy(kSq);
            M += `<rect x="${x + 4}" y="${y + 4}" width="${SQ - 8}" height="${SQ - 8}" rx="8" fill="none" stroke="#c0392b" stroke-width="8"/>`;
          }
          if (mate) {
            // Why it is mate: a small red cross on every square around the king that is attacked or blocked.
            const kr = kSq >> 3, kc = kSq & 7, opp = other(s.turn), noKing = s.b.slice(); noKing[kSq] = null;
            for (const [dr, dc] of ALL) {
              const r = kr + dr, c = kc + dc;
              if (r < 0 || r > 7 || c < 0 || c > 7) continue;
              const q = r * 8 + c, own = s.b[q] && colOf(s.b[q]) === s.turn;
              if (!own && !ENGINE.attacked(noKing, q, opp)) continue;
              const [x, y] = xy(q);
              M += `<path d="M${x + 36} ${y + 36} L${x + 64} ${y + 64} M${x + 64} ${y + 36} L${x + 36} ${y + 64}" stroke="#fff" stroke-opacity=".8" stroke-width="13" stroke-linecap="round"/>` +
                `<path d="M${x + 36} ${y + 36} L${x + 64} ${y + 64} M${x + 64} ${y + 36} L${x + 36} ${y + 64}" stroke="#c0392b" stroke-width="7" stroke-linecap="round"/>`;
            }
            const [x, y] = xy(kSq); M += `<circle cx="${x + 50}" cy="${y + 50}" r="47" fill="none" stroke="#c0392b" stroke-width="9"/>`;
          }
          mk.innerHTML = M;
        }

        function describe(m, byC) {
          const nm = players[seatOf(byC)].name, t = NAME[typeOf(m.piece)];
          if (m.castle) return nm + ' castled. The rook jumped over the king.';
          let s = nm + "'s " + t + (m.cap ? ' took the ' + NAME[typeOf(m.cap)] + (m.ep ? ' en passant' : '') + ' on ' + sqName(m.ep ? m.to + (byC === 'w' ? 8 : -8) : m.to) : ' moved to ' + sqName(m.to));
          if (m.promo && mode === 'pawns') s += ' and reached the far end';
          else if (m.promo) s += ' and became a ' + NAME[m.promo];
          return s + '.';
        }

        // The message for the player to move, and its colour class.
        function turnMsg() {
          const c = rec.s.turn, p = players[seatOf(c)];
          let msg = note;
          if (!msg && rec.check) msg = 'Check! ' + p.name + ', tap a ' + (aidOf(c, 'show') ? 'ringed piece' : 'piece') + ' that can save your king.';
          if (!msg && sel >= 0 && aidOf(c, 'show') && rec.lg.some((m) => m.from === sel && m.castle))
            msg = 'Now tap where your king goes. The dot two steps over castles: the rook jumps across.';
          if (!msg && sel >= 0) msg = 'Now tap where your ' + NAME[typeOf(rec.s.b[sel])] + ' goes. Or tap another piece.';
          if (!msg && rec.log.length) msg = describe(rec.log[rec.log.length - 1], other(c)) + ' ' + p.name + ', tap a piece.';
          if (!msg) msg = mode === 'pawns' ? 'Get a pawn to the far end first. Tap a pawn, then tap where it goes.' : p.name + ', tap a piece, then tap where it goes.';
          return { msg, cls: rec.check ? 'alert' : note ? 'info' : '' };
        }
        function overInfo() {
          const r = ended ? ended.reason : st.reason;
          const win = ended ? ended.winner : st.winner;
          if (win) {
            const w = players[seatOf(win)], l = players[seatOf(other(win))];
            return { win: w, title: w.name + ' wins!', color: w.color,
              sub: r === 'checkmate' ? 'Checkmate. ' + l.name + "'s king is in check and has no safe square." : r === 'race' ? w.name + "'s pawn reached the far end." : l.name + ' resigned.' };
          }
          const p = players[seatOf(rec.s.turn)];
          return { win: null, title: "It's a draw", color: '#7a8791',
            sub: { stalemate: 'Stalemate: ' + p.name + ' has no allowed move but is not in check.',
              material: 'Neither side has enough pieces left to checkmate.',
              fivefold: 'The same position came up five times.',
              seventyfive: '75 moves each with no capture and no pawn move.',
              threefold: 'The same position came up three times, and a draw was claimed.',
              fifty: '50 moves each with no capture and no pawn move, and a draw was claimed.',
              agreed: 'Both players agreed.' }[r] || '' };
        }

        function paint(anim) {
          if (promo) { promo.remove(); promo = null; } // a choice box must never outlive the position it was made for
          const c = rec.s.turn, p = players[seatOf(c)];
          capNew = anim && anim.newCap ? anim.newCap : null;
          paintBoard(anim);
          paintStrips();
          const over = isOver() ? overInfo() : null;
          if (over) {
            // After a move the card waits for the board to show the end (see afterMove); otherwise it comes now.
            if (!celebrated) { celebrated = true; if (!animating) announce(over, 0); }
            TD.store.del(SAVE);
          }
          if (face) {
            paintPanel(panelTop, topC(), over);
            paintPanel(panelBot, other(topC()), over);
            TD.clear(settingsEl); // each player's aids sit in their own panel
          } else {
            TD.clear(statusEl);
            statusEl.className = 'ch-status';
            if (over) {
              banner.set(over.win, over.win ? over.title : over.title + '.');
              statusEl.textContent = over.sub;
              statusEl.classList.add('info');
              overBox.classList.remove('hidden');
            } else {
              banner.set(p, p.name + "'s turn");
              banner.insertBefore(h('span', { html: miniPiece(c === 'w' ? 'K' : 'k', 28), style: 'display:flex' }), banner.firstChild);
              overBox.classList.add('hidden');
              const t = turnMsg();
              statusEl.appendChild(h('span', null, t.msg));
              if (t.cls) statusEl.classList.add(t.cls);
              if (st.claim) {
                statusEl.classList.add('info');
                statusEl.appendChild(h('span', { class: 'small' }, st.claim === 'threefold'
                  ? 'This position has come up three times.' : '50 moves each with no capture or pawn move.'));
                statusEl.appendChild(h('button', { class: 'btn sun', onclick: claimDraw }, 'Claim draw'));
              }
            }
            paintControls();
          }
          paintMoves();
          capNew = null;
          if (!animating) bindDrags();
        }
        // The end-of-game card, ms after the board has shown the end. A take-back or a new game cancels it.
        function announce(over, ms) {
          const my = ++endGen;
          const go = () => {
            if (my !== endGen || !svg.isConnected) return;
            TD.gameOver({ title: over.title, sub: over.sub, color: over.color, winner: over.win || null, players,
              questions: mode === 'pawns' ? TD.shuffle(PAWN_DEBRIEF).slice(0, 2) : undefined });
          };
          if (ms && !(fx && fx.still())) setTimeout(go, ms); else go();
        }
        const claimDraw = () => { ended = { winner: null, reason: st.claim }; paint(); };

        const sanShown = (x) => (mode === 'pawns' ? x.replace('=Q', '') : x);
        function paintMoves() {
          TD.clear(movesBox);
          movesBox.appendChild(h('summary', null, 'Move list (' + Math.ceil(rec.sans.length / 2) + ')'));
          const ol = h('ol');
          for (let i = 0; i < rec.sans.length; i += 2)
            ol.appendChild(h('li', null, h('span', null, sanShown(rec.sans[i])), ' ', h('span', null, sanShown(rec.sans[i + 1] || ''))));
          movesBox.appendChild(rec.sans.length ? ol : h('p', { class: 'small muted mt' }, 'No moves yet.'));
        }

        // The aid buttons belong to the player to move and name them.
        // own: the buttons sit in that player's own panel (face to face), so they need no name.
        const toggles = (cc, own) => {
          const c = cc || rec.s.turn, nm = own ? '' : ' for ' + players[seatOf(c)].name, sh = aidOf(c, 'show'), te = aidOf(c, 'teach');
          return [
            h('button', { class: 'btn ghost tog' + (sh ? ' on' : ''), 'aria-pressed': String(sh),
              onclick: () => { setAid(c, 'show', !sh); paint(); } }, (sh ? '✓ ' : '') + 'Dots' + nm),
            h('button', { class: 'btn ghost tog' + (te ? ' on' : ''), 'aria-pressed': String(te),
              onclick: () => { setAid(c, 'teach', !te); paint(); } }, (te ? '✓ ' : '') + 'Teaching' + nm)];
        };
        const chips = () => [
          hcInfo.color && HC_LABEL[hcInfo.piece] ? h('span', { class: 'chip' }, 'Head start for ' + players[seatOf(other(hcInfo.color))].name + ': ' + players[seatOf(hcInfo.color)].name + ' plays without ' + HC_LABEL[hcInfo.piece]) : null,
          mode === 'pawns' ? h('span', { class: 'chip' }, 'Pawn battle: first pawn to the far end wins') : null];
        const askButtons = () => {
          const out = [
            h('button', { class: 'btn primary', onclick: () => { const a = ask; ask = null; a.yes(); } }, ask.yesLabel),
            h('button', { class: 'btn ghost', onclick: () => { const a = ask; ask = null; if (a.no) a.no(); paint(); } }, ask.noLabel || 'No')];
          if (ask.more) out.push(h('button', { class: 'btn sun', onclick: () => ask.more() }, ask.moreLabel));
          return out;
        };

        // Face to face: the panel on colour c's edge. Its line faces that player; questions for them open here.
        function paintPanel(el, c, over) {
          TD.clear(el);
          const me = players[seatOf(c)], opp = players[seatOf(other(c))];
          const stripEl = h('div', { class: 'ch-strip' });
          paintStrip(stripEl, c);
          const line = h('div', { class: 'ch-line' }), row = h('div', { class: 'ch-row' });
          const mine = !over && ask && (ask.side || rec.s.turn) === c;
          if (over) {
            line.textContent = over.title + ' ' + over.sub;
            line.classList.add('info');
            // Both players can start the next game from their own side.
            row.append(h('button', { class: 'btn primary', onclick: again }, 'Play again'),
              h('button', { class: 'btn ghost', onclick: change }, 'Change players'));
          } else if (mine) {
            line.textContent = ask.text;
            line.classList.add('info');
            row.append(...askButtons());
          } else {
            if (rec.s.turn === c) {
              const t = turnMsg();
              line.textContent = t.msg;
              if (t.cls) line.classList.add(t.cls);
            } else {
              line.textContent = waitNote || 'Wait for ' + opp.name + "'s move.";
              line.classList.add(waitNote ? 'info' : 'wait');
            }
            // Undo sits with the player who just moved; the other player is asked to agree.
            if (rec.moves.length && rec.s.turn !== c) row.append(h('button', { class: 'btn ghost', onclick: () => {
              ask = { side: other(c), text: me.name + ' wants to take back the last move. Is that OK?', yesLabel: 'Yes, take it back', yes: undo };
              paint();
            } }, '↶ Take back'));
            if (rec.s.turn === c && st.claim) row.append(h('button', { class: 'btn sun', onclick: claimDraw },
              st.claim === 'threefold' ? 'Claim draw (3 repeats)' : 'Claim draw (50 moves)'));
            row.append(h('button', { class: 'btn ghost', onclick: () => {
              ask = { side: other(c), text: me.name + ' offers a draw. Do you agree?', yesLabel: 'Yes, draw', noLabel: 'No, play on',
                yes: () => { ended = { winner: null, reason: 'agreed' }; paint(); } };
              paint();
            } }, '½ Offer draw'));
            row.append(h('button', { class: 'btn ghost', onclick: () => {
              ask = { side: c, text: me.name + ', do you want to give up this game?', yesLabel: 'Yes, I give up',
                yes: () => { ended = { winner: other(c), reason: 'resign' }; TD.beep('done'); paint(); } };
              paint();
            } }, '🏳 Resign'));
          }
          el.append(stripEl, line, row);
          if (!over) el.append(h('div', { class: 'ch-aids' }, toggles(c, true)));
          if (hasNotes) el.append(h('div', { class: 'ch-notes' }, chips()));
        }

        function paintControls() {
          TD.clear(controls); TD.clear(extraEl);
          if (isOver()) return;
          if (ask) {
            controls.appendChild(h('span', { class: 'ch-ask' }, ask.text));
            controls.append(...askButtons());
            return;
          }
          controls.appendChild(h('button', { class: 'btn ghost', disabled: !rec.moves.length, onclick: () => {
            const who = players[seatOf(other(rec.s.turn))].name, okBy = players[seatOf(rec.s.turn)].name;
            ask = { text: who + ', take back your last move? ' + okBy + ' says yes.', yesLabel: 'Yes, take it back', yes: undo };
            paintControls();
          } }, '↶ Take back'));
          controls.append(...toggles());
          extraEl.appendChild(h('button', { class: 'btn ghost', onclick: () => {
            ask = { text: 'Do both players agree to a draw?', yesLabel: 'Yes, draw', yes: () => { ended = { winner: null, reason: 'agreed' }; paint(); } };
            paintControls();
          } }, '½ Agree a draw'));
          extraEl.appendChild(h('button', { class: 'btn ghost', onclick: () => {
            const c = rec.s.turn, who = players[seatOf(c)].name;
            ask = { text: 'Does ' + who + ' give up this game?', yesLabel: 'Yes, ' + who + ' resigns', yes: () => { ended = { winner: other(c), reason: 'resign' }; TD.beep('done'); paint(); } };
            paintControls();
          } }, '🏳 Resign'));
          extraEl.append(...chips().filter(Boolean));
        }

        function tap(sq) {
          if (isOver() || promo || performance.now() < busyUntil) return;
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
            note = n ? '' : rec.check ? 'That piece cannot save your king. Tap another piece.' : 'That ' + NAME[typeOf(p)] + ' cannot move now. Tap another piece.';
            snd(n ? 'tap' : 'nope');
            paint();
            if (!n) shakeSq(sq);
            return;
          }
          if (sel >= 0) {
            const was = sel;
            snd('nope');
            note = (rec.check ? 'That move does not save your king.' : 'That ' + NAME[typeOf(rec.s.b[sel])] + ' cannot go there.') + ' Tap a piece, then a dot.';
            sel = -1;
            paint();
            shakeSq(was);
            return;
          }
          snd('nope');
          if (p) { note = 'That piece belongs to ' + players[seatOf(colOf(p))].name + '. Tap one of yours.'; paint(); shakeSq(sq); }
          else { note = 'That square is empty. Tap one of your pieces first.'; paint(); }
        }

        // ---- drag: every piece can be picked up; only the player to move can put one down somewhere new ----
        const canMove = (sq, p) => !isOver() && !promo && !animating && performance.now() >= busyUntil &&
          rec.s.b[sq] === p && colOf(p) === rec.s.turn;
        function bindDrags() {
          if (!fx || !fx.drag) return;
          fx.undrag(svg);
          if (isOver()) return;
          pcs.querySelectorAll('.pc').forEach((el) => {
            const sq = +el.dataset.sq, p = rec.s.b[sq];
            if (!p) return;
            fx.drag(el, {
              liftScale: 1.25, // bigger than the finger on it, so she can see what she carries
              targets: () => rotG.querySelectorAll('.ch-sq'),
              // Its own square glows too: putting a piece back is not a mistake.
              legal: (t) => { const to = +t.dataset.sq; return canMove(sq, p) && (to === sq || rec.lg.some((m) => m.from === sq && m.to === to)); },
              onStart: () => { dragging.add(el); },
              onDrop: (t) => { dragging.delete(el); dragEndT = performance.now(); return dropOn(el, sq, p, +t.dataset.sq); },
              onCancel: () => { dragging.delete(el); dragEndT = performance.now(); dragRefused(el, sq, p); },
            });
          });
        }
        function dropOn(el, sq, p, to) {
          if (!el.isConnected) return true; // the board changed while it was held
          if (to === sq) { if (!dragsLive()) paint(); return true; }
          const ms = rec.lg.filter((m) => m.from === sq && m.to === to);
          if (!ms.length || !canMove(sq, p)) return false;
          const oc = document.querySelector('.td-guide-offer');
          if (oc) { oc.remove(); TD.store.set('guide:' + ID, true); }
          ask = null; sel = -1; note = '';
          tryMove(ms);
          return true;
        }
        // The piece has glided back and shaken; say why.
        function dragRefused(el, sq, p) {
          if (!el.isConnected || isOver() || promo || animating) return;
          const c = colOf(p), turnName = players[seatOf(rec.s.turn)].name;
          if (c !== rec.s.turn) {
            if (face) waitNote = 'Not yet. It is ' + turnName + "'s turn.";
            else note = 'That piece belongs to ' + players[seatOf(c)].name + '. It is ' + turnName + "'s turn.";
          } else if (!rec.lg.some((m) => m.from === sq)) {
            note = rec.check ? 'That piece cannot save your king. Try another piece.' : 'That ' + NAME[typeOf(p)] + ' cannot move now. Try another piece.';
          } else {
            note = (rec.check ? 'That move does not save your king.' : 'That ' + NAME[typeOf(p)] + ' cannot go there.') + ' Drop it on a glowing square.';
          }
          snd('nope');
          if (!dragsLive()) paint();
        }

        function tryMove(ms) {
          if (ms[0].promo && mode === 'pawns') { commit(ms.find((m) => m.promo === 'q')); return; }
          if (ms[0].promo) { showPromo(ms); return; }
          checkThenCommit(ms[0]);
        }
        function checkThenCommit(m) {
          if (aidOf(rec.s.turn, 'teach')) {
            const w = ENGINE.hangWarning(rec.s, m);
            if (w) {
              // Question first. The answer (which piece, ringed) only comes with a second tap.
              const side = rec.s.turn, opp = players[seatOf(other(side))].name;
              ask = { side, text: 'Stop and check: after this move, can ' + opp + ' take one of your pieces for free?',
                target: m.to, yesLabel: 'Move anyway', noLabel: 'Think again', yes: () => commit(m), no: () => { sel = -1; },
                moreLabel: 'Show me', more: () => {
                  // Name the attacker as well as the piece in danger: "Appa's bishop on c8 could take your queen on g4."
                  const parts = w.squares.map((sq, k) => {
                    const at = w.attackers && w.attackers[k], mine = NAME[w.pieces ? w.pieces[k] : 'p'] + ' on ' + sqName(sq);
                    return at ? opp + "'s " + NAME[at.piece] + ' on ' + sqName(at.from) + ' could take your ' + mine : 'Your ' + mine + ' could be taken';
                  });
                  const text = parts.join('. ') + ' for free. Still move?';
                  ask = { side, text, target: m.to, danger: w.squares, attackers: w.attackers, yesLabel: 'Yes, move', noLabel: 'No, think again', yes: () => commit(m), no: () => { sel = -1; } };
                  paint();
                } };
              paint();
              return;
            }
          }
          commit(m);
        }
        function showPromo(ms) {
          const c = rec.s.turn, W = c === 'w';
          // The player's own line says what to do while the picker is open.
          note = players[seatOf(c)].name + ', pick what your pawn becomes.';
          paint();
          // Face to face: on the promoting player's half of the board, turned to face them.
          const where = face ? (c === topC() ? ' half far' : ' half near') : '';
          promo = h('div', { class: 'ch-promo' + where }, h('div', null, players[seatOf(c)].name + ', your pawn becomes a…'),
            h('div', { class: 'opts' }, ['q', 'r', 'b', 'n'].map((t) => h('button', {
              onclick: () => { promo.remove(); promo = null; note = ''; checkThenCommit(ms.find((m) => m.promo === t)); },
            }, h('span', { html: miniPiece(W ? t.toUpperCase() : t, 60) }), NAME[t]))),
            h('button', { class: 'btn ghost', style: 'width:auto;height:auto;background:#fff', onclick: () => { promo.remove(); promo = null; sel = -1; note = ''; paint(); } }, 'Cancel'));
          boardBox.appendChild(promo);
        }

        function commit(m) {
          // Playing a move answers the "First time?" card: they know how.
          const oc = document.querySelector('.td-guide-offer');
          if (oc) { oc.remove(); TD.store.set('guide:' + ID, true); }
          if (fx) fx.skip();
          const s = rec.s;
          // Where the moving pieces are on screen now (a dragged piece is already on its new square).
          const moves = [[m.to, ptOf(m.from), typeOf(m.piece) === 'n']];
          if (m.castle) { const [rf, rt] = CASTLE_ROOK[m.to]; moves.push([rt, ptOf(rf), false]); } // the rook moves too
          const gone = m.cap ? { sq: m.ep ? m.to + (s.turn === 'w' ? 8 : -8) : m.to, p: m.cap } : null; // en passant: the pawn beside
          const by = s.turn;
          ENGINE.push(rec, m);
          st = ENGINE.status(rec);
          sel = -1; note = ''; ask = null; waitNote = '';
          save();
          const my = ++gen;
          setAnimating(true);
          paint({ gone, newCap: gone ? by : null, promo: m.promo ? { sq: m.to, pawn: m.piece } : null });
          animateMove({ moves, gone: gone ? flyG.querySelector('.gone') : null, promoSq: m.promo ? m.to : -1 }, my).then(() => afterMove(my));
        }

        // Take back plays the move backwards: the piece glides home and a taken piece comes back.
        function undo() {
          if (!rec.moves.length) return;
          if (fx) fx.skip();
          const m = rec.log[rec.log.length - 1];
          const moves = [[m.from, ptOf(m.to), typeOf(m.piece) === 'n']];
          if (m.castle) { const [rf, rt] = CASTLE_ROOK[m.to]; moves.push([rf, ptOf(rt), false]); }
          const back = m.cap ? (m.ep ? m.to + (rec.s.turn === 'b' ? 8 : -8) : m.to) : -1;
          rec = ENGINE.replay(rec.moves.slice(0, -1), hcInfo);
          st = ENGINE.status(rec);
          sel = -1; note = ''; ask = null; waitNote = '';
          save();
          const my = ++gen; endGen++;
          setAnimating(true);
          paint();
          animateMove({ moves, landSq: back }, my).then(() => afterMove(my, true));
        }

        // spec: { moves: [[square now, screen point it comes from, jumps]], gone: element in the fly layer,
        //         promoSq: square where a pawn turns into its new piece, landSq: square of a piece coming back }
        async function animateMove(spec, my) {
          if (!fx) return;
          const capturing = !!spec.gone;
          const one = ([to, from, jump], k) => {
            const el = pcEl(to);
            if (!el || !from) return null;
            const dest = fx.where(el), dist = Math.hypot(dest.x - from.x, dest.y - from.y);
            if (dist < 3) return null; // dropped there by hand
            const dur = Math.min(0.5, 0.22 + dist / 1800);
            const sound = k === 0 && !capturing ? 'slide' : null;
            // A knight hops (it jumps over pieces); everything else slides.
            return jump ? fx.arc(el, from, dest, { duration: dur + 0.05, height: Math.min(36, dist * 0.22), scale: 1.12, sound })
              : fx.move(el, null, { from, duration: dur, sound });
          };
          const moving = spec.moves.map(one).filter(Boolean);
          let capP = null;
          if (capturing) {
            const fly = () => {
              if (my !== gen) return null;
              const tray = game.querySelector('.ch-caps svg.new');
              return fx.capture(spec.gone, tray || null).then(() => {
                if (!tray) return null;
                tray.classList.remove('new');
                return fx.pop(tray, { scale: 1.3 });
              });
            };
            // The taken piece lifts off as the mover arrives.
            capP = moving.length && !fx.still() ? new Promise((r) => setTimeout(r, 150)).then(fly) : fly();
          }
          await Promise.all(moving);
          // The game is over: show it on the board now; the taken piece can finish its flight meanwhile.
          if (my === gen && isOver() && spec.promoSq < 0) boardEnd();
          if (capP) await capP;
          if (my !== gen) return;
          if (spec.promoSq >= 0 && mode !== 'pawns') {
            const old = pcEl(spec.promoSq), p = rec.s.b[spec.promoSq];
            if (old && p) {
              const tmp = document.createElementNS(NS, 'g');
              tmp.innerHTML = pieceG(p, (spec.promoSq & 7) * SQ, (spec.promoSq >> 3) * SQ, 'pc', ` data-sq="${spec.promoSq}"`);
              const nu = tmp.firstChild;
              old.replaceWith(nu);
              await fx.land(nu, { sound: 'pop' });
            }
          }
          if (my !== gen) return;
          if (spec.landSq >= 0) { const e = pcEl(spec.landSq); if (e) await fx.land(e); }
        }
        // data-busy marks the board while pieces move (tests wait for it to clear).
        function setAnimating(v) { animating = v; if (v) game.dataset.busy = '1'; else delete game.dataset.busy; }
        function afterMove(my, undone) {
          if (my !== gen) return;
          setAnimating(false);
          if (isOver()) { if (!undone && !endShown) boardEnd(); return; }
          bindDrags();
          if (view === 'turn') turnBoard(undone ? 0 : 60);
        }
        // The end shows on the board first: the trapped king (or the winning pawn) and a few dots in the winner's
        // colour. The card comes about a second later.
        function boardEnd() {
          endShown = true;
          const over = overInfo(), r = ended ? ended.reason : st.reason;
          let el = null;
          if (r === 'checkmate') el = pcEl(kingSq(rec.s.b, rec.s.turn));
          else if (r === 'race') el = pcEl(rec.log[rec.log.length - 1].to);
          if (fx && el) {
            if (r === 'race') fx.glowLine([el], over.color, { sound: 'chime' });
            else { fx.pop(el, { scale: 1.12 }); snd('chime'); }
            fx.burst(el, over.color);
          }
          // Checkmate: the red lines and crosses stay on the board about 2.5 s before the card, so everyone can see
          // how the king got trapped. The same picture is there under "Look at the board first".
          announce(over, !el ? 500 : r === 'checkmate' ? 2400 : 900);
        }

        // Guided first turn: one real move for each side, then the goal. Each target is a see-through square
        // on top of the turning board group, so it turns with the board and the tap reaches the board's handler.
        function runGuide() {
          if (!svg.isConnected || rec.moves.length || isOver()) return;
          const spot = (sq) => {
            let e = rotG.querySelector('.ch-spot[data-sq="' + sq + '"]');
            if (!e) {
              rotG.querySelectorAll('.ch-spot').forEach((x) => x.remove());
              e = document.createElementNS(NS, 'rect');
              const at = { class: 'ch-spot', 'data-sq': sq, x: (sq & 7) * SQ, y: (sq >> 3) * SQ, width: SQ, height: SQ, fill: 'transparent' };
              for (const k in at) e.setAttribute(k, at[k]);
              rotG.appendChild(e);
            }
            return e;
          };
          const pick = (prefs) => {
            for (const [f, t] of prefs) { const m = rec.lg.find((x) => x.from === sqIdx(f) && x.to === sqIdx(t)); if (m) return m; }
            return rec.lg.find((x) => typeOf(x.piece) === 'p' && Math.abs(x.to - x.from) === 16) || rec.lg[0];
          };
          const W = players[seatOf('w')], B = players[seatOf('b')];
          const gw = pick([['e2', 'e4'], ['d2', 'd4']]);
          const knight = mode === 'full' && rec.s.b[sqIdx('g8')] === 'n';
          let gb = null;
          const bMove = () => gb || (gb = pick(knight ? [['g8', 'f6']] : [['e7', 'e5'], ['d7', 'd5']]));
          const spin = view === 'turn' ? 1100 : 450;
          // Each step moves on only when the game has acted on the tap (the piece is picked up, the move is made).
          const steps = [
            { target: () => spot(gw.from), text: W.name + ' plays white and goes first. Tap the glowing ' + NAME[typeOf(gw.piece)] + '.', until: () => sel === gw.from },
            { target: () => spot(gw.to), text: 'Dots show where it can go. Tap the glowing square.', wait: spin, until: () => rec.moves.length >= 1 && !animating && performance.now() >= busyUntil },
            { target: () => spot(bMove().from), text: B.name + ' plays black. Tap the glowing ' + (knight ? 'knight' : 'pawn') + '.', until: () => sel === bMove().from },
            { target: () => spot(bMove().to), text: knight ? 'A knight jumps in an L shape. Tap the glowing square.' : 'Tap the glowing square.', wait: spin, until: () => rec.moves.length >= 2 && !animating && performance.now() >= busyUntil },
            { next: true, text: mode === 'pawns' ? 'To win, get a pawn to the far end first.'
              : 'To win, trap the other king so it cannot escape. That is checkmate.' },
            { next: true, text: 'Your go, ' + W.name + '. Tap a piece, then a dot.' },
          ];
          TD.guide(steps, { id: ID }).then(() => { rotG.querySelectorAll('.ch-spot').forEach((x) => x.remove()); });
        }

        onResize = layout;
        window.addEventListener('resize', onResize);
        paint();
        if (isOver()) celebrated = true;
        layout();
        requestAnimationFrame(layout);
        if (!rec.moves.length && !isOver()) {
          if (wantGuide) setTimeout(runGuide, 300);
          else TD.offerGuide(ID, runGuide);
        }
      }

      setup();
      return () => { unbind(); dropGuide(); document.querySelectorAll('.ch-promo').forEach((n) => n.remove()); if (TD.fx && TD.fx.undrag) TD.fx.undrag(root); };
    },
  });
})();
