// games/poker.js — Poker Table: the chips, blinds and bets for a real pack of cards. 2–10 players round one iPad.
// Texas Hold'em or Five-card draw, no limit or fixed limit. The players deal real cards; the iPad prompts each deal,
// runs the betting (order, minimum raises, all-ins, side pots) and pays each pot to the winners the players tap.
// The betting engine is pure functions over a plain state object, separate from the DOM (exposed as _test).
(function () {
  'use strict';

  // ======================================================================================================
  // Engine
  // ======================================================================================================
  // Blind levels as multiples of the starting blinds: roughly doubling each level.
  const LEVELS = [1, 2, 4, 8, 15, 30, 60, 100, 200, 400, 800, 1500, 3000, 6000];
  const DEFAULTS = { variant: 'holdem', limit: 'nl', start: 1000, sb: 5, bb: 10, ante: false, up: 'h10', rebuy: false };
  const CAP = 4; // fixed limit: a bet and three raises per betting round

  function blindsAt(cfg, level) {
    const last = LEVELS.length - 1;
    const m = LEVELS[Math.min(level, last)] * Math.pow(2, Math.max(0, level - last));
    const sb = cfg.sb * m, bb = cfg.bb * m;
    return { sb, bb, ante: cfg.ante ? Math.max(1, Math.round(bb / 10)) : 0 };
  }
  // cfg.up: 'never' | 'h<N>' (every N hands) | 'm<N>' (every N minutes)
  function upRule(cfg) {
    const m = /^([hm])(\d+)$/.exec((cfg && cfg.up) || '');
    return m ? { by: m[1] === 'h' ? 'hands' : 'minutes', n: +m[2] } : null;
  }
  // The level the next hand should be played at (never goes down).
  function levelFor(S) {
    const r = upRule(S.cfg);
    if (!r) return S.level;
    const lv = r.by === 'hands' ? Math.floor(S.handNo / r.n) : Math.floor((S.clockMs || 0) / (r.n * 60000));
    return Math.max(S.level, lv);
  }
  // How long until the next level: { hands } or { ms }, or null when blinds never go up.
  function untilNext(S) {
    const r = upRule(S.cfg);
    if (!r) return null;
    const lv = levelFor(S);
    if (r.by === 'hands') return { hands: (lv + 1) * r.n - S.handNo };
    return { ms: Math.max(0, (lv + 1) * r.n * 60000 - (S.clockMs || 0)) };
  }

  function newGame(cfg, players, opts) {
    cfg = Object.assign({}, DEFAULTS, cfg || {});
    const o = opts || {};
    return {
      v: 1, cfg,
      players: players.map((p) => ({ name: p.name, color: p.color, chips: cfg.start, out: false, busted: false, rebuys: 0, outAt: 0 })),
      level: 0, handNo: 0, button: -1, first: o.first || 0, clockMs: 0, clockPaused: false,
      hand: null, over: false, endedEarly: false, stats: { biggest: 0, biggestHand: 0, biggestWho: [] },
    };
  }

  const nOf = (S) => S.players.length;
  const live = (h, i) => h.seats[i].in && !h.seats[i].folded;
  const canAct = (h, i) => live(h, i) && !h.seats[i].allIn;
  const needs = (h, i) => canAct(h, i) && (!h.seats[i].acted || h.seats[i].bet < h.curBet);
  function nextIdx(S, from, pred) {
    const n = nOf(S);
    for (let k = 1; k <= n; k++) { const i = (from + k) % n; if (pred(i)) return i; }
    return -1;
  }
  // Seats from `start` (inclusive) round the table.
  function seek(S, start, pred) {
    const n = nOf(S);
    for (let k = 0; k < n; k++) { const i = (start + k) % n; if (pred(i)) return i; }
    return -1;
  }
  const activeP = (S, i) => !S.players[i].out && S.players[i].chips > 0;
  const activeCount = (S) => S.players.filter((p, i) => activeP(S, i)).length;
  const pending = (S) => S.players.some((p) => p.busted);

  // Puts chips from a player's stack into the hand. dead: an ante (counts in the pot, not as a bet this round).
  function put(S, i, amt, dead) {
    const p = S.players[i], s = S.hand.seats[i];
    amt = Math.max(0, Math.min(amt, p.chips));
    p.chips -= amt; s.total += amt;
    if (!dead) s.bet += amt;
    if (p.chips === 0) s.allIn = true;
    return amt;
  }

  // Starts the next hand: level, button, antes and blinds. Returns { levelUp }.
  function startHand(S) {
    const ev = { levelUp: false };
    if (S.over) return ev;
    const lv = levelFor(S);
    if (lv > S.level) { ev.levelUp = true; S.level = lv; }
    if (activeCount(S) < 2) { S.over = true; S.hand = null; return ev; }
    const n = nOf(S);
    const act = (i) => activeP(S, i);
    const button = S.button < 0 ? seek(S, S.first || 0, act) : nextIdx(S, S.button, act);
    S.button = button;
    const bl = blindsAt(S.cfg, S.level);
    const h = {
      no: S.handNo + 1, button, bl, street: 'pre', phase: 'deal', seats: [], curBet: 0, minRaise: bl.bb, fullLevel: 0, raises: 0,
      toAct: -1, pots: null, order: null, potStep: 0, awards: [], returned: [], runout: false, foldWin: false, heads: false,
    };
    for (let i = 0; i < n; i++) h.seats.push({ in: act(i), folded: !act(i), allIn: false, bet: 0, total: 0, acted: false, actedAt: 0, last: '' });
    S.hand = h;
    h.heads = activeCount(S) === 2;
    // Heads-up: the dealer posts the small blind and acts first before the flop.
    h.sbSeat = h.heads ? button : nextIdx(S, button, (i) => h.seats[i].in);
    h.bbSeat = nextIdx(S, h.sbSeat, (i) => h.seats[i].in);
    if (bl.ante) for (let i = 0; i < n; i++) if (h.seats[i].in) put(S, i, bl.ante, true);
    const sbPut = put(S, h.sbSeat, bl.sb), bbPut = put(S, h.bbSeat, bl.bb);
    h.seats[h.sbSeat].last = sbPut ? 'Blind ' + sbPut : '';
    h.seats[h.bbSeat].last = bbPut ? 'Blind ' + bbPut : '';
    // The bet to call is the full big blind, even when the big blind is short.
    h.curBet = bl.bb; h.minRaise = bl.bb; h.fullLevel = bl.bb; h.raises = 1;
    return ev;
  }

  // Cards are dealt: the first betting round starts.
  function dealt(S) {
    const h = S.hand;
    if (!h || h.phase !== 'deal') throw new Error('not dealing');
    startBetting(S);
  }

  function roundDone(S) {
    const h = S.hand, n = nOf(S);
    let liveN = 0; const actors = [];
    for (let i = 0; i < n; i++) { if (live(h, i)) liveN++; if (canAct(h, i)) actors.push(i); }
    if (liveN <= 1 || !actors.length) return true;
    if (actors.length === 1 && h.seats[actors[0]].bet >= h.curBet) return true;
    return !actors.some((i) => needs(h, i));
  }
  function startBetting(S) {
    const h = S.hand;
    h.phase = 'bet';
    if (roundDone(S)) return endRound(S);
    let start;
    if (h.street === 'pre') start = h.heads ? h.button : nextIdx(S, h.bbSeat, (i) => h.seats[i].in);
    else start = nextIdx(S, h.button, (i) => h.seats[i].in);
    h.toAct = seek(S, start, (i) => needs(h, i));
  }
  const bigStreet = (st) => st === 'turn' || st === 'river' || st === 'post';
  const betSize = (S) => (bigStreet(S.hand.street) ? 2 : 1) * S.hand.bl.bb;
  const potAll = (h) => h.seats.reduce((a, s) => a + s.total, 0);
  const betsNow = (h) => h.seats.reduce((a, s) => a + s.bet, 0);

  // What the player to act may do now.
  function legal(S) {
    const h = S.hand;
    if (!h || h.phase !== 'bet' || h.toAct < 0) return null;
    const i = h.toAct, s = h.seats[i], p = S.players[i];
    const toCall = Math.max(0, h.curBet - s.bet);
    const stack = p.chips, maxTo = s.bet + stack;
    const fl = S.cfg.limit === 'fl';
    let others = 0;
    for (let j = 0; j < nOf(S); j++) if (j !== i && canAct(h, j)) others++;
    const opened = h.curBet > 0;
    let minTo, open, why = '';
    if (fl) {
      const size = betSize(S);
      minTo = h.fullLevel + size;
      open = !s.acted && h.raises < CAP;
      if (h.raises >= CAP) why = 'cap';
    } else {
      minTo = opened ? Math.max(h.curBet, h.bl.bb) + h.minRaise : h.bl.bb;
      open = !s.acted || h.curBet - s.actedAt >= h.minRaise;
    }
    if (!open && !why) why = 'closed';
    if (!others) { open = false; why = 'allin'; }
    if (stack <= toCall) { open = false; if (!why) why = 'short'; }
    const canRaise = open && maxTo >= minTo;
    // All in: a call for less (short stack), or (no limit) any raise, or (fixed limit) a raise short of the full size.
    const canAllIn = stack > 0 && (stack <= toCall || (open && (!fl || maxTo < minTo)));
    return {
      seat: i, toCall, callAmt: Math.min(toCall, stack), callAllIn: toCall > 0 && stack <= toCall,
      canCheck: toCall === 0, canFold: toCall > 0, canCall: toCall > 0,
      canRaise, minTo: Math.min(minTo, maxTo), maxTo, fixedTo: fl ? minTo : null, canAllIn, allInTo: maxTo,
      isBet: !opened, fl, why, stack, pot: potAll(h), bets: betsNow(h),
    };
  }

  // Raise (or bet) the player to a street total of `to`. Returns true when it was a full raise.
  function raiseTo(S, i, to) {
    const h = S.hand, s = h.seats[i], prev = h.curBet;
    put(S, i, to - s.bet);
    let full;
    if (S.cfg.limit === 'fl') {
      const size = betSize(S);
      // A short all-in of at least half a bet counts as a full raise (it reopens and counts toward the cap).
      full = to - h.fullLevel >= size / 2;
      if (full) { h.fullLevel += size; h.raises++; }
    } else {
      const base = prev === 0 ? 0 : Math.max(prev, h.bl.bb);
      full = to >= (prev === 0 ? h.bl.bb : base + h.minRaise);
      if (full) { h.minRaise = to - base; h.raises++; }
    }
    h.curBet = Math.max(h.curBet, to);
    if (full) for (let j = 0; j < nOf(S); j++) if (j !== i && canAct(h, j)) h.seats[j].acted = false;
    return full;
  }

  // act(S, 'fold' | 'check' | 'call' | 'raise' | 'allin', raiseTo) -> { type, seat, put, full }
  function act(S, type, amount) {
    const L = legal(S);
    if (!L) throw new Error('nobody to act');
    const h = S.hand, i = L.seat, s = h.seats[i], p = S.players[i];
    const before = s.total;
    const ev = { type, seat: i, put: 0, full: false };
    if (type === 'fold') {
      if (!L.canFold) throw new Error('nothing to fold to: check');
      s.folded = true; s.last = 'Folded';
    } else if (type === 'check') {
      if (!L.canCheck) throw new Error('cannot check');
      s.last = 'Check';
    } else if (type === 'call') {
      if (!L.canCall) throw new Error('nothing to call');
      put(S, i, L.callAmt);
      s.last = s.allIn ? 'All in ' + s.bet : 'Call ' + s.bet;
    } else if (type === 'raise' || type === 'allin') {
      let to;
      if (type === 'allin') {
        if (!L.canAllIn) throw new Error('all in not allowed here');
        to = L.allInTo;
      } else {
        if (!L.canRaise) throw new Error('cannot raise');
        to = L.fl ? L.fixedTo : Math.round(+amount);
        if (!(to >= L.minTo && to <= L.maxTo)) throw new Error('raise must be ' + L.minTo + ' to ' + L.maxTo);
      }
      if (to <= h.curBet) put(S, i, to - s.bet); // an all-in call for less
      else ev.full = raiseTo(S, i, to);
      s.last = s.allIn ? 'All in ' + s.bet : (L.isBet ? 'Bet ' : 'Raise to ') + s.bet;
    } else throw new Error('unknown action ' + type);
    s.acted = true; s.actedAt = h.curBet;
    ev.put = s.total - before;
    // Next to act, or the end of the round.
    if (roundDone(S)) endRound(S);
    else h.toAct = nextIdx(S, i, (j) => needs(h, j));
    return ev;
  }

  // A betting round is over: an uncalled bet goes back, bets join the pot, then the next street (or the win).
  function endRound(S) {
    const h = S.hand, n = nOf(S);
    let top = -1;
    for (let i = 0; i < n; i++) if (top < 0 || h.seats[i].bet > h.seats[top].bet) top = i;
    let second = 0;
    for (let i = 0; i < n; i++) if (i !== top) second = Math.max(second, h.seats[i].bet);
    if (top >= 0 && h.seats[top].bet > second) {
      const back = h.seats[top].bet - second, s = h.seats[top];
      S.players[top].chips += back; s.bet -= back; s.total -= back;
      if (S.players[top].chips > 0) s.allIn = false;
      h.returned.push({ seat: top, amount: back, street: h.street });
    }
    h.seats.forEach((s) => { s.bet = 0; s.acted = false; s.actedAt = 0; if (!s.folded && !s.allIn) s.last = ''; });
    h.curBet = 0; h.minRaise = h.bl.bb; h.fullLevel = 0; h.raises = 0; h.toAct = -1;
    const lives = []; let actors = 0;
    for (let i = 0; i < n; i++) { if (live(h, i)) lives.push(i); if (canAct(h, i)) actors++; }
    if (lives.length === 1) return winByFold(S, lives[0]);
    if (actors <= 1) h.runout = true;
    advanceStreet(S);
  }
  const STREETS = { holdem: ['pre', 'flop', 'turn', 'river'], draw: ['pre', 'draw', 'post'] };
  function advanceStreet(S) {
    const h = S.hand, seq = STREETS[S.cfg.variant] || STREETS.holdem;
    const k = seq.indexOf(h.street);
    if (k >= seq.length - 1) return showdown(S);
    h.street = seq[k + 1];
    h.phase = h.street === 'draw' ? 'drawing' : 'board';
  }
  // The dealer has put out the cards (flop, turn, river) or everyone has swapped (draw).
  function boardDone(S) {
    const h = S.hand;
    if (!h || (h.phase !== 'board' && h.phase !== 'drawing')) throw new Error('no cards to deal now');
    if (h.phase === 'drawing') {
      h.street = 'post';
      if (h.runout) return showdown(S);
      return startBetting(S);
    }
    if (h.runout) return advanceStreet(S);
    startBetting(S);
  }

  // Pots from what each player put in: [main, side 1, side 2, ...], each { amount, eligible: [seats] }.
  function computePots(h) {
    const c = h.seats.map((s) => s.total);
    const pots = [];
    for (let guard = 0; guard < 64; guard++) {
      const rest = c.reduce((a, b) => a + b, 0);
      if (!rest) break;
      const lv = [];
      c.forEach((v, i) => { if (v > 0 && live(h, i)) lv.push(i); });
      if (!lv.length) { // only folded chips are left: they join the last pot
        if (pots.length) pots[pots.length - 1].amount += rest;
        else pots.push({ amount: rest, eligible: h.seats.map((s, i) => i).filter((i) => live(h, i)) });
        break;
      }
      const m = Math.min(...lv.map((i) => c[i]));
      let amt = 0;
      c.forEach((v, i) => { const t = Math.min(v, m); amt += t; c[i] -= t; });
      const last = pots[pots.length - 1];
      if (last && last.eligible.join() === lv.join()) last.amount += amt;
      else pots.push({ amount: amt, eligible: lv });
    }
    return pots;
  }
  function showdown(S) {
    const h = S.hand;
    h.phase = 'showdown';
    h.street = h.street === 'draw' ? 'post' : h.street;
    h.pots = computePots(h);
    h.order = h.pots.map((p, k) => k).reverse(); // side pots first, then the main pot
    h.potStep = 0;
    autoAward(S);
  }
  // A pot only one player can win goes to them at once.
  function autoAward(S) {
    const h = S.hand;
    while (h.potStep < h.order.length) {
      const k = h.order[h.potStep], pot = h.pots[k];
      if (pot.eligible.length !== 1) return;
      pay(S, k, pot.eligible, true);
    }
    finishHand(S);
  }
  // Order of seats starting left of the button (for the odd chip).
  const fromButton = (S, seats) => seats.slice().sort((a, b) => ((a - S.hand.button - 1 + nOf(S)) % nOf(S)) - ((b - S.hand.button - 1 + nOf(S)) % nOf(S)));
  function shares(S, amount, winners) {
    const ws = fromButton(S, winners);
    const each = Math.floor(amount / ws.length), odd = amount - each * ws.length;
    return ws.map((w, k) => ({ seat: w, amount: each + (k < odd ? 1 : 0) }));
  }
  function pay(S, k, winners, auto) {
    const h = S.hand, pot = h.pots[k];
    const sh = shares(S, pot.amount, winners);
    sh.forEach((x) => { S.players[x.seat].chips += x.amount; });
    h.awards.push({ pot: k, amount: pot.amount, winners: sh.map((x) => x.seat), shares: sh, auto: !!auto });
    h.potStep++;
  }
  // The players tapped who won the pot now being shown.
  function award(S, winners) {
    const h = S.hand;
    if (!h || h.phase !== 'showdown' || h.potStep >= h.order.length) throw new Error('no pot to award');
    const k = h.order[h.potStep], pot = h.pots[k];
    const ws = Array.from(new Set(winners || [])).filter((w) => pot.eligible.includes(w));
    if (!ws.length || ws.length !== new Set(winners).size) throw new Error('winners must be players in this pot');
    pay(S, k, ws, false);
    autoAward(S);
  }
  function winByFold(S, w) {
    const h = S.hand;
    h.foldWin = true;
    h.pots = [{ amount: potAll(h), eligible: [w] }];
    h.order = [0]; h.potStep = 0;
    pay(S, 0, [w], true);
    finishHand(S);
  }
  function finishHand(S) {
    const h = S.hand;
    h.phase = 'done'; h.toAct = -1;
    const total = h.pots.reduce((a, p) => a + p.amount, 0);
    h.potTotal = total;
    if (total > S.stats.biggest) {
      const who = [];
      h.awards.forEach((a) => a.winners.forEach((w) => { if (!who.includes(w)) who.push(w); }));
      S.stats = { biggest: total, biggestHand: h.no, biggestWho: who.map((w) => S.players[w].name) };
    }
    S.handNo = h.no;
    S.players.forEach((p, i) => {
      if (h.seats[i].in && p.chips === 0 && !p.out) {
        if (S.cfg.rebuy) p.busted = true;
        else { p.out = true; p.outAt = h.no; }
      }
    });
    checkOver(S);
  }
  function checkOver(S) {
    if (!pending(S) && activeCount(S) <= 1) S.over = true;
  }
  function rebuy(S, i) {
    const p = S.players[i];
    if (!p.busted) throw new Error('no rebuy needed');
    p.busted = false; p.chips = S.cfg.start; p.rebuys++;
  }
  function goOut(S, i) {
    const p = S.players[i];
    if (!p.busted) throw new Error('not out of chips');
    p.busted = false; p.out = true; p.outAt = S.handNo;
    checkOver(S);
  }
  function nextHand(S) {
    if (S.over) throw new Error('the game is over');
    if (S.hand && S.hand.phase !== 'done') throw new Error('the hand is not finished');
    if (pending(S)) throw new Error('rebuy or out first');
    return startHand(S);
  }
  // Stop now: a hand in play is called off (everyone takes back what they put in). Most chips wins.
  function endGame(S) {
    const h = S.hand;
    if (h && h.phase !== 'done') {
      h.seats.forEach((s, i) => { S.players[i].chips += s.total; s.total = 0; s.bet = 0; });
      h.cancelled = true; h.phase = 'done';
    }
    S.players.forEach((p) => { if (p.busted) { p.busted = false; p.out = true; p.outAt = S.handNo; } });
    S.over = true; S.endedEarly = true;
  }
  // Fix chips: set a player's stack by hand.
  function fixChips(S, i, value) {
    const p = S.players[i];
    p.chips = Math.max(0, Math.round(+value || 0));
    if (p.chips > 0) { p.out = false; p.busted = false; }
    else if (!S.hand || S.hand.phase === 'done') { if (S.cfg.rebuy) p.busted = !p.out; else if (!p.out) { p.out = true; p.outAt = S.handNo; } }
    if (S.hand && S.hand.phase === 'done') { S.over = false; checkOver(S); }
  }
  // Final order: most chips first; among players who are out, the later one ranks higher.
  function standings(S) {
    return S.players.map((p, i) => ({ i, name: p.name, color: p.color, chips: p.chips, rebuys: p.rebuys, out: p.out, outAt: p.outAt }))
      .sort((a, b) => b.chips - a.chips || (b.out ? b.outAt : 1e9) - (a.out ? a.outAt : 1e9) || a.i - b.i);
  }

  // Undo history: G = { S, hist: [JSON of S before each step] }.
  const HIST_MAX = 80;
  function perform(G, fn, opts) {
    const before = JSON.stringify(G.S);
    const r = fn(G.S);
    if (opts && opts.reset) G.hist = [];
    G.hist.push(before);
    if (G.hist.length > HIST_MAX) G.hist.splice(0, G.hist.length - HIST_MAX);
    return r;
  }
  function undo(G) {
    if (!G.hist.length) return false;
    const clock = G.S.clockMs;
    G.S = JSON.parse(G.hist.pop());
    G.S.clockMs = clock; // the blinds clock is real time: Take back does not wind it back
    return true;
  }

  // Pot maths: a simple "about 1 time in N" for the share of the time a call has to win.
  function potOdds(call, pot) {
    if (!(call > 0)) return null;
    const total = call + pot, need = call / total;
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const g = gcd(call, total), a = call / g, b = total / g;
    const say = (x, y, about) => (about ? 'about ' : '') + x + (x === 1 ? ' time' : ' times') + ' in ' + y;
    if (b <= 10) return { need, text: say(a, b, false) };            // exact: 1 time in 5, 2 times in 5
    if (need <= 0.5) return { need, text: say(1, Math.max(2, Math.round(1 / need)), true) };
    let best = [1, 2];
    for (let y = 2; y <= 6; y++) for (let x = 1; x < y; x++) if (Math.abs(x / y - need) < Math.abs(best[0] / best[1] - need)) best = [x, y];
    return { need, text: say(best[0], best[1], true) };
  }

  const ENGINE = {
    LEVELS, DEFAULTS, CAP, blindsAt, upRule, levelFor, untilNext, newGame, startHand, dealt, legal, act, boardDone, computePots,
    award, shares, rebuy, goOut, nextHand, endGame, fixChips, standings, perform, undo, potOdds, activeCount,
  };

  // ======================================================================================================
  // Words, rules and pictures
  // ======================================================================================================
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const PALETTE = ['#e4572e', '#2a9d8f', '#7b5ea7', '#2f6fb0', '#b0711a', '#c2427a', '#5f7d1e', '#50606e', '#8b5a2b', '#0f7c8c'];
  const RED = { '♥': 1, '♦': 1 };
  // A small text playing card with inline styles (so it also looks right in the rule book).
  const cardHtml = (c) => {
    const suit = c.slice(-1);
    return `<span style="display:inline-block;min-width:1.9em;padding:1px 3px;margin:0 1px;border:1.5px solid #cdbd9f;border-radius:5px;background:#fff;text-align:center;font-weight:800;line-height:1.3;color:${RED[suit] ? '#c8321f' : '#23303a'}">${c}</span>`;
  };
  const RANKS = [
    ['Royal flush', 'A♠ K♠ Q♠ J♠ 10♠', 'A, K, Q, J and 10, all one suit.'],
    ['Straight flush', '9♥ 8♥ 7♥ 6♥ 5♥', 'Five in a row, all one suit.'],
    ['Four of a kind', '7♣ 7♦ 7♥ 7♠ K♦', 'Four cards of the same rank.'],
    ['Full house', 'Q♠ Q♥ Q♦ 4♣ 4♠', 'Three of one rank and two of another.'],
    ['Flush', 'K♦ J♦ 8♦ 5♦ 2♦', 'Five of one suit, not in a row.'],
    ['Straight', '10♣ 9♦ 8♠ 7♥ 6♣', 'Five in a row, mixed suits. An ace can be high or low.'],
    ['Three of a kind', '8♠ 8♥ 8♦ K♣ 3♠', 'Three cards of the same rank.'],
    ['Two pair', 'J♣ J♥ 5♦ 5♠ A♣', 'Two pairs.'],
    ['One pair', '10♥ 10♠ K♦ 7♣ 2♥', 'Two cards of the same rank.'],
    ['High card', 'A♦ J♣ 8♥ 6♠ 3♦', 'None of the above: the highest card wins.'],
  ];
  const ranksHtml = () => '<ol>' + RANKS.map(([n, cs, d]) => `<li><b>${n}</b> ${cs.split(' ').map(cardHtml).join('')}<br><span style="color:#5c6670">${d}</span></li>`).join('') + '</ol>';

  // Chip colours by value (a few denominations), for the pot picture.
  const DENOMS = [[1000, '#c9a227', '#7a5f0c'], [500, '#7b5ea7', '#4d3672'], [100, '#2b3640', '#11181e'], [25, '#2a9d8f', '#17675d'], [5, '#e4572e', '#9e3218'], [1, '#f4efe4', '#a99c80']];
  function chipSvg(x, y, col, edge, r) {
    r = r || 13;
    const ry = r * 0.42;
    return `<g transform="translate(${x},${y})"><ellipse cx="0" cy="3" rx="${r}" ry="${ry}" fill="${edge}"/><rect x="${-r}" y="0" width="${2 * r}" height="3" fill="${edge}"/>` +
      `<ellipse cx="0" cy="0" rx="${r}" ry="${ry}" fill="${col}" stroke="${edge}" stroke-width="1"/>` +
      `<ellipse cx="0" cy="0" rx="${r * 0.68}" ry="${ry * 0.68}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3" opacity=".85"/></g>`;
  }
  // Stacks of chips for an amount: one stack per denomination used, each at most 8 high.
  function stacksSvg(amount, opts) {
    const o = opts || {};
    const r = o.r || 13, gap = r * 2 + 4;
    const stacks = [];
    let left = Math.max(0, Math.round(amount));
    for (const [v, col, edge] of DENOMS) {
      const k = Math.floor(left / v);
      if (k) { stacks.push({ k: Math.min(8, k), col, edge }); left -= k * v; }
      if (stacks.length >= (o.max || 4)) break;
    }
    if (!stacks.length) return '';
    const W = stacks.length * gap + 4, H = 8 * 4 + r + 10;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W * (o.scale || 1)}" height="${H * (o.scale || 1)}" aria-hidden="true">`;
    stacks.forEach((st, j) => { for (let q = 0; q < st.k; q++) s += chipSvg(r + 2 + j * gap, H - r * 0.5 - 6 - q * 4, st.col, st.edge, r); });
    return s + '</svg>';
  }
  const denomOf = (amount) => DENOMS.find(([v]) => amount >= v) || DENOMS[DENOMS.length - 1];
  const oneChip = (amount, size) => { const [, col, edge] = denomOf(amount); return `<svg viewBox="0 0 30 22" width="${size || 30}" height="${Math.round((size || 30) * 22 / 30)}" aria-hidden="true">${chipSvg(15, 9, col, edge, 13)}</svg>`; };

  // Rules picture: three seats, the button and the blinds, and the way play goes round.
  const RULES_SVG = `<svg class="rd-poker" viewBox="0 0 340 230" role="img" aria-label="A table of three with the dealer button and the blinds" style="display:block;width:100%;max-width:340px;height:auto;margin:8px 0;font-family:inherit">
    <ellipse cx="170" cy="112" rx="132" ry="74" fill="#2f8a6a" stroke="#7a4b22" stroke-width="10"/>
    <text x="170" y="106" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">Pot 15</text>
    <text x="170" y="124" text-anchor="middle" font-size="12" fill="#e7f3ec">play goes to the left</text>
    <path d="M 120 150 A 70 40 0 0 1 100 86" fill="none" stroke="#fff" stroke-width="2.5" marker-end="url(#pk-ar)"/>
    <defs><marker id="pk-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#fff"/></marker></defs>
    <rect x="125" y="188" width="90" height="36" rx="9" fill="#fffaf0" stroke="#e4572e" stroke-width="3"/><text x="170" y="211" text-anchor="middle" font-size="14" font-weight="800" fill="#e4572e">Shakti</text>
    <circle cx="214" cy="188" r="11" fill="#fff" stroke="#23303a" stroke-width="2"/><text x="214" y="193" text-anchor="middle" font-size="12" font-weight="800" fill="#23303a">D</text>
    <rect x="4" y="60" width="78" height="36" rx="9" fill="#fffaf0" stroke="#2a9d8f" stroke-width="3"/><text x="43" y="83" text-anchor="middle" font-size="14" font-weight="800" fill="#1f7a6e">Appa</text>
    <text x="43" y="112" text-anchor="middle" font-size="12" font-weight="800" fill="#23303a">small blind 5</text>
    <rect x="258" y="60" width="78" height="36" rx="9" fill="#fffaf0" stroke="#7b5ea7" stroke-width="3"/><text x="297" y="83" text-anchor="middle" font-size="14" font-weight="800" fill="#7b5ea7">Amma</text>
    <text x="297" y="112" text-anchor="middle" font-size="12" font-weight="800" fill="#23303a">big blind 10</text>
    <text x="170" y="22" text-anchor="middle" font-size="12" fill="#5c6670">Before the flop, Shakti acts first (left of the big blind).</text>
  </svg>`;
  const HR = '<hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">';
  const RULES = `
    <h3>Goal</h3>
    <p class="goal">Win all the chips, or have the most chips when you stop.</p>
    <h3>Setting up</h3>
    <p>You need a pack of 52 cards (no jokers) and this iPad. The iPad keeps the chips, the blinds and the bets. You deal and hold real cards.</p>
    <p>Type the names in the order you sit, going round to the left. The first name deals first. Pick Texas Hold'em or Five-card draw.</p>
    <h3>How a hand goes (Texas Hold'em)</h3>
    <ol>
      <li>The iPad moves the dealer button (D) and puts in the blinds.</li>
      <li>The dealer deals 2 cards to each player, face down. Tap <b>Done</b>.</li>
      <li>Betting: the iPad shows whose turn it is. They tap Fold, Check, Call, Bet or Raise, or All in.</li>
      <li>The dealer puts out the flop (3 cards), the turn (1 card) and the river (1 card). Each one has its own betting round.</li>
      <li>Showdown: everyone left turns their cards over. Tap who won each pot.</li>
    </ol>
    <p><b>Five-card draw:</b> deal 5 cards each. Bet. Each player swaps up to 3 cards. Bet again. Then showdown.</p>
    <p>Hold'em: make your best 5-card hand from your 2 cards and the 5 in the middle.</p>
    <h3>Betting words</h3>
    <ul>
      <li><b>Blind:</b> chips two players must put in before the cards come, so there is something to win.</li>
      <li><b>Check:</b> stay in without adding chips. Only when nobody has bet.</li>
      <li><b>Call:</b> put in enough to match the bet.</li>
      <li><b>Raise:</b> put in more than the bet. Everyone else must match it or fold.</li>
      <li><b>Fold:</b> give up this hand. Your chips in the pot stay there.</li>
      <li><b>All in:</b> put in all your chips. You can still win the part of the pot you matched.</li>
      <li><b>Side pot:</b> the extra chips other players bet after someone is all in. Only they can win it.</li>
    </ul>
    <h3>How to win</h3>
    <p class="win">The best hand at the showdown wins the pot. Or bet so that everyone else folds. The game ends when one player has all the chips, or when you tap Menu, then End game: most chips wins.</p>
    <h3>Hand ranks, best first</h3>
    ${ranksHtml()}
    <h3>Picture</h3>
    ${RULES_SVG}
    <ul>
      <li>Shakti has the dealer button. Appa, on her left, puts in the small blind (5). Amma puts in the big blind (10).</li>
      <li>Before the flop, the player left of the big blind acts first: here, Shakti. After the flop, the first player left of the dealer acts first.</li>
      <li>With two players, the dealer puts in the small blind and acts first before the flop.</li>
    </ul>
    ${HR}
    <h3>The iPad's rules</h3>
    <ul>
      <li>A raise must be at least as big as the last raise. No limit: up to all your chips.</li>
      <li>Fixed limit: bets and raises are one size (the big blind; twice that on the turn and river, or after the draw). At most 4 bets in a round.</li>
      <li>An all-in that is smaller than a full raise does not let players who already acted raise again.</li>
      <li>A split pot is shared equally. An odd chip goes to the first winner left of the dealer.</li>
      <li>Blinds go up on the schedule you choose. They roughly double each time.</li>
    </ul>
    <h3>Pot maths</h3>
    <p>When you face a bet, the iPad says what calling costs and what you could win. "Call 20 to win 80" means you put in 20 and the pot holds 80. Out of 100 chips, 20 are yours: you need to win 1 time in 5 to break even.</p>
    <h3>Mistakes</h3>
    <p><b>↶ Take back</b> undoes the last step, as many times as you need, back to the start of the hand. <b>Menu → Fix chips</b> sets anyone's chips by hand, when the table and the iPad disagree.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Open hands: for the first few hands, play with all cards face up and talk about each choice.</li>
      <li>Short game: 500 chips and blinds up every 5 hands.</li>
      <li>Wild cards: say all 2s are wild. Check the winner by eye; the iPad only pays the pot.</li>
    </ul>`;

  const COACH = [
    'What is in the pot now? What does it cost you to call?',
    'How many players are still in this hand? Does that change how good your cards need to be?',
    'What could the other player have, from the way they bet?',
    'Is this a good time to fold and wait for a better hand?',
    'How many cards in the pack would help you? Count them.',
    'If you raise, what will the others do?',
  ];
  const DEBRIEF = [
    'Which hand was the turning point of the game?',
    'Did anyone fold a hand that would have won? Was it still a good fold?',
    'When did the pot maths help you decide?',
    'Who raised most often? Did it work?',
    'Was there a hand you won without the best cards? How?',
  ];

  // ======================================================================================================
  // Game page
  // ======================================================================================================
  TD.register({
    id: 'poker',
    title: 'Poker Table',
    shortTitle: 'Poker',
    icon: '🪙',
    kind: 'board',
    players: '2–10',
    time: '30–90 min',
    needs: 'a pack of playing cards',
    blurb: 'Bring a pack of cards. The iPad keeps the chips, blinds and bets for 2 to 10 players.',
    goal: 'Win all the chips, or have the most chips when you stop.',
    rules: RULES,
    skills: ['numbers', 'strategy'],
    coach: COACH,
    debrief: DEBRIEF,
    _test: ENGINE,
    mount,
  });

  function mount(root) {
    const { h } = TD;
    const SAVE = 'poker:game';
    let G = null, endPlay = null, guideNow = false;
    let aid = TD.store.get('poker:maths', 'all'); // pot maths for: 'all' | a name | 'none'
    let turnPanel = !!TD.store.get('poker:turn', false);
    injectCss();
    const dropGuide = () => { if (TD.guideCancel) TD.guideCancel(); };
    const load = () => {
      const s = TD.store.get(SAVE, null);
      return s && s.S && s.S.v === 1 && Array.isArray(s.S.players) && Array.isArray(s.hist) ? s : null;
    };
    const closeSheets = () => document.querySelectorAll('.pk-sheet-wrap').forEach((n) => n.remove());

    // ---------- setup ----------
    function setup() {
      dropGuide();
      if (endPlay) endPlay();
      TD.clear(root);
      const saved = load();
      const live = !!(saved && !saved.S.over);
      if (live) {
        TD.resumeCard(root, {
          summary: summary(saved.S),
          onContinue: () => play(saved, false),
          onNew: () => { TD.store.del(SAVE); setup(); },
        });
      }
      const cfg = Object.assign({}, DEFAULTS, TD.store.get('poker:cfg', {}));
      const keep = () => TD.store.set('poker:cfg', cfg);
      const scheduleNote = h('p', { class: 'muted small mt' });
      const paintSchedule = () => {
        scheduleNote.textContent = 'They roughly double each time: ' + [0, 1, 2, 3, 4].map((k) => { const b = blindsAt(cfg, k); return b.sb + '/' + b.bb; }).join(', ') + ' …';
      };
      const seg = (label, options, get, set, note) => {
        const el = h('div', { class: 'seg' });
        const draw = () => {
          TD.clear(el);
          options.forEach(([k, txt]) => el.appendChild(h('button', {
            type: 'button', class: 'seg-btn' + (get() === k ? ' on' : ''), 'data-opt': label + ':' + k,
            onclick: () => { set(k); keep(); draw(); paintSchedule(); },
          }, txt)));
        };
        draw();
        return h('div', { class: 'pk-opt' }, h('h3', null, label), el, note || null);
      };
      paintSchedule();
      const extra = h('div', { class: 'stack pk-opts' },
        h('p', { class: 'muted small' }, 'Type the names in the order you sit, going round to the left. The first name deals first.'),
        seg('Game', [['holdem', "Texas Hold'em"], ['draw', 'Five-card draw']], () => cfg.variant, (v) => { cfg.variant = v; }),
        seg('Betting', [['nl', 'No limit'], ['fl', 'Fixed limit']], () => cfg.limit, (v) => { cfg.limit = v; },
          h('p', { class: 'muted small mt' }, 'No limit: bet any amount, up to all your chips. Fixed limit: every bet is one set size.')),
        seg('Starting chips', [[500, '500'], [1000, '1,000'], [2000, '2,000']], () => cfg.start, (v) => { cfg.start = v; }),
        seg('Blinds', [['5/10', '5 / 10'], ['10/20', '10 / 20'], ['25/50', '25 / 50']], () => cfg.sb + '/' + cfg.bb, (v) => { const [a, b] = v.split('/').map(Number); cfg.sb = a; cfg.bb = b; }),
        seg('Ante', [[false, 'No ante'], [true, 'Ante: everyone adds a tenth of the big blind']], () => !!cfg.ante, (v) => { cfg.ante = v; }),
        seg('Blinds go up', [['h5', 'Every 5 hands'], ['h10', 'Every 10 hands'], ['m15', 'Every 15 min'], ['m30', 'Every 30 min'], ['never', 'Never']], () => cfg.up, (v) => { cfg.up = v; }, scheduleNote),
        seg('Rebuys', [[false, 'Off'], [true, 'On']], () => !!cfg.rebuy, (v) => { cfg.rebuy = v; },
          h('p', { class: 'muted small mt' }, 'On: a player with no chips left can start again with the starting chips.')));
      // TD.playerSetup has names and colours for three seats: seats 4 to 10 get theirs here.
      const extraNames = TD.store.get('poker:names', []);
      let fixing = false;
      const fixRows = () => {
        if (fixing) return;
        fixing = true;
        try {
          root.querySelectorAll('.setup .name-row').forEach((row, i) => {
            const dot = row.querySelector('.dot'), inp = row.querySelector('input');
            if (dot) dot.style.background = PALETTE[i % PALETTE.length];
            if (inp && i >= 3) {
              inp.placeholder = 'Player ' + (i + 1);
              if (!inp.value && !inp.__pk && extraNames[i]) { inp.value = extraNames[i]; inp.dispatchEvent(new Event('input')); }
              inp.__pk = true;
            }
          });
        } finally { fixing = false; }
      };
      TD.playerSetup(root, { id: 'poker', min: 2, max: 10, defaultCount: 3, extra, saved: live, guide: true, onCount: () => Promise.resolve().then(fixRows) },
        (ps, info) => {
          const players = ps.map((p, i) => ({ name: String(p.name || '').trim() || 'Player ' + (i + 1), color: PALETTE[i % PALETTE.length] }));
          TD.store.set('poker:names', players.map((p) => p.name));
          newPlay(players, cfg, 0, info && info.guide);
        });
    }
    function summary(S) {
      const b = S.hand ? S.hand.bl : blindsAt(S.cfg, S.level);
      return 'Hand ' + (S.hand ? S.hand.no : S.handNo) + '. ' + S.players.filter((p) => !p.out).map((p) => p.name + ' ' + fmt(p.chips)).join(' · ') + '. Blinds ' + b.sb + '/' + b.bb + '.';
    }
    function newPlay(players, cfg, first, guide) {
      const S = newGame(cfg, players, { first });
      startHand(S);
      TD.store.del(SAVE);
      guideNow = !!guide;
      play({ S, hist: [] }, true);
    }

    // ---------- play ----------
    function play(g, fresh) {
      dropGuide();
      if (endPlay) endPlay();
      closeSheets();
      G = g;
      let alive = true, mode = 'main', raiseAmt = 0, picks = [], overShown = false;
      const timers = [];
      const later = (fn, ms) => timers.push(setTimeout(() => { if (alive) fn(); }, ms));
      TD.clear(root);
      window.scrollTo(0, 0);

      const takeBtn = h('button', { class: 'btn ghost pk-tb', 'data-act': 'undo', 'aria-label': 'Take back the last step' }, TD.takeBackLabel());
      TD.takeBack(takeBtn, () => doUndo(), { note: true });
      const ranksBtn = h('button', { class: 'btn ghost', 'data-act': 'ranks', 'aria-label': 'Hand ranks', onclick: () => showRanks() }, '🃏', h('span', { class: 'pk-lbl' }, ' Hand ranks'));
      const menuBtn = h('button', { class: 'btn ghost', 'data-act': 'menu', onclick: () => showMenu() }, '☰ Menu');
      const strip = h('div', { class: 'pk-strip' }, ranksBtn, takeBtn, h('span', { class: 'pk-sp' }), menuBtn);
      const table = h('div', { class: 'pk-table' });
      const panel = h('div', { class: 'pk-panel', 'aria-live': 'polite' });
      const playEl = h('div', { class: 'pk-play' }, strip, table, panel);
      root.appendChild(playEl);
      let clockEl = null;

      const save = () => { if (G.S.over) TD.store.del(SAVE); else TD.store.set(SAVE, { S: G.S, hist: G.hist }); };
      const fit = () => {
        const r = playEl.getBoundingClientRect();
        const pb = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
        const hgt = Math.max(360, Math.floor(window.innerHeight - (r.top + window.scrollY) - 20 - pb));
        playEl.style.height = hgt + 'px';
      };
      const onResize = () => { if (alive) paint(); };
      window.addEventListener('resize', onResize);

      // The blinds clock (Blinds go up every N minutes): real time while this page is open and on screen.
      let last = performance.now(), sinceSave = 0;
      const tick = setInterval(() => {
        const now = performance.now(), dt = Math.min(3000, now - last);
        last = now;
        const S = G.S, r = upRule(S.cfg);
        if (!alive || !r || r.by !== 'minutes' || S.over || S.clockPaused || document.visibilityState !== 'visible') return;
        S.clockMs = (S.clockMs || 0) + dt;
        sinceSave += dt;
        if (sinceSave > 10000) { sinceSave = 0; save(); }
        if (clockEl && clockEl.isConnected) clockEl.textContent = nextText(S);
      }, 1000);
      endPlay = () => {
        alive = false; endPlay = null;
        timers.forEach(clearTimeout); clearInterval(tick);
        window.removeEventListener('resize', onResize);
        closeSheets();
        if (TD.fx) TD.fx.skip();
        if (G && !G.S.over) save();
      };

      // ---- one step of play: save first, then repaint, then let the chips fly ----
      function step(fn, opts) {
        if (!alive) return null;
        if (TD.fx) TD.fx.skip();
        const before = grab();
        const h0 = G.S.hand ? JSON.parse(JSON.stringify(G.S.hand)) : null;
        const chips0 = G.S.players.map((p) => p.chips);
        let r;
        try { r = perform(G, fn, opts); } catch (e) { console.warn('poker: ' + e.message); paint(); return null; }
        mode = 'main'; picks = [];
        save();
        paint();
        fly(before, h0, chips0);
        if (G.S.over && !overShown) later(showEnd, 950);
        return r;
      }
      function doUndo() {
        if (TD.fx) TD.fx.skip();
        if (!undo(G)) return;
        mode = 'main'; picks = [];
        closeSheets();
        document.querySelectorAll('.celebrate.td-over').forEach((n) => n.remove());
        save();
        paint();
      }
      function grab() {
        const out = { seat: {}, bet: {}, pot: null };
        table.querySelectorAll('[data-seat]').forEach((el) => { out.seat[el.dataset.seat] = el.getBoundingClientRect(); });
        table.querySelectorAll('[data-bet]').forEach((el) => { out.bet[el.dataset.bet] = el.getBoundingClientRect(); });
        const pot = table.querySelector('.pk-pot');
        if (pot) out.pot = pot.getBoundingClientRect();
        return out;
      }
      const token = (amount) => ({ html: oneChip(amount, 30), size: 30, cls: 'pk-fly' });
      function fly(before, h0, chips0) {
        const FX = TD.fx, S = G.S, h1 = S.hand;
        if (!FX || !h0 || !h1 || h1.no !== h0.no) return;
        const potEl = table.querySelector('.pk-pot');
        const seatEl = (i) => table.querySelector('[data-seat="' + i + '"]');
        const putIn = [], gather = [];
        h1.seats.forEach((s, i) => {
          const add = s.total - h0.seats[i].total;
          const betEl = table.querySelector('[data-bet="' + i + '"]');
          if (add > 0 && before.seat[i]) putIn.push(() => FX.arc(token(add), before.seat[i], betEl || potEl, { duration: 0.34, sound: 'place' }));
          if (h0.seats[i].bet > 0 && s.bet === 0 && before.bet[i] && potEl) gather.push(() => FX.arc(token(h0.seats[i].bet), before.bet[i], potEl, { duration: 0.4, height: 20 }));
        });
        const pays = [];
        h1.awards.slice(h0.awards.length).forEach((a) => a.shares.forEach((x) => {
          const el = seatEl(x.seat);
          if (!el || !x.amount) return;
          pays.push(() => FX.arc(token(x.amount), potEl || before.pot, el, { duration: 0.55, height: 40 }).then(() => {
            const n = el.querySelector('.pk-chips');
            if (n) FX.count(n, chips0[x.seat], S.players[x.seat].chips, { duration: 0.45, format: fmt });
            FX.pop(el, { scale: 1.06 });
          }));
        }));
        // An award repaints the winner's chips at once; they count up when the chips land.
        pays.length && h1.awards.slice(h0.awards.length).forEach((a) => a.shares.forEach((x) => {
          const n = seatEl(x.seat) && seatEl(x.seat).querySelector('.pk-chips');
          if (n) n.textContent = fmt(chips0[x.seat] + (S.players[x.seat].chips - chips0[x.seat] - x.amount));
        }));
        FX.sequence([
          () => Promise.all(putIn.map((f) => f())),
          () => { if (gather.length && TD.sound) TD.sound('slide'); return Promise.all(gather.map((f) => f())); },
          () => { if (pays.length && TD.sound) TD.sound('chime'); return Promise.all(pays.map((f) => f())); },
        ]).catch(() => {});
      }

      // ---- painting ----
      function paint() {
        if (!alive) return;
        fit();
        paintTable();
        paintPanel();
        takeBtn.disabled = !G.hist.length;
      }
      const seatAngle = (i, n) => Math.PI / 2 + i * 2 * Math.PI / n; // seat 0 at the bottom, then round to the left
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

      function paintTable() {
        TD.clear(table);
        const S = G.S, hd = S.hand;
        if (S.over) { table.appendChild(standingsEl()); return; }
        const W = table.clientWidth || 360, H = table.clientHeight || 400, n = S.players.length;
        const sw = Math.round(clamp(W * (n <= 4 ? 0.26 : n <= 6 ? 0.22 : 0.2), 74, 150));
        const sh = Math.round(clamp(H * 0.14, W < 500 ? 62 : 68, 80));
        const rx = (W - sw) / 2 - 2, ry = (H - sh) / 2 - 2, cx = W / 2, cy = H / 2;
        table.style.setProperty('--sw', sw + 'px');
        // A crowded small table: bets sit closer to the seats and the middle shows less.
        const crowd = W < 560 && n >= 7;
        table.classList.toggle('pk-crowd', crowd);
        table.appendChild(h('div', { class: 'pk-felt', style: `left:${cx - rx}px;top:${cy - ry}px;width:${2 * rx}px;height:${2 * ry}px` }));
        // centre: level, the cards in the middle, the pot
        const bl = hd ? hd.bl : blindsAt(S.cfg, S.level);
        const potIn = hd ? potAll(hd) - betsNow(hd) : 0, bets = hd ? betsNow(hd) : 0;
        clockEl = h('div', { class: 'pk-next' }, nextText(S));
        const centre = h('div', { class: 'pk-center', style: `left:${cx}px;top:${cy}px;max-width:${Math.max(120, Math.min(300, rx * 1.1))}px` },
          h('div', { class: 'pk-lvl' }, 'Hand ' + (hd ? hd.no : S.handNo + 1) + ' · Blinds ' + bl.sb + '/' + bl.bb + (bl.ante ? ' · Ante ' + bl.ante : '')),
          clockEl,
          boardEl(S),
          h('div', { class: 'pk-pot', html: stacksSvg(hd && hd.phase === 'done' ? 0 : potIn, { scale: W < 500 ? 0.8 : 1 }) || '<span class="pk-pot-empty"></span>' }),
          h('div', { class: 'pk-potn' }, hd && hd.phase === 'done' ? 'Pot paid' : 'Pot ' + fmt(potIn + bets)),
          potLines(S));
        table.appendChild(centre);
        // seats
        S.players.forEach((p, i) => {
          const a = seatAngle(i, n), x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
          const s = hd ? hd.seats[i] : null;
          let tag = '', cls = '';
          if (p.out) { tag = 'Out'; cls += ' pk-out'; }
          else if (p.busted) { tag = 'No chips'; cls += ' pk-out'; }
          else if (s && !s.in) { tag = 'Sitting out'; cls += ' pk-out'; }
          else if (s && s.folded) { tag = 'Folded'; cls += ' pk-fold'; }
          else if (s && s.allIn) { tag = 'All in'; cls += ' pk-allin'; }
          else if (s && s.last) tag = s.last;
          if (hd && hd.phase === 'bet' && hd.toAct === i) cls += ' pk-turn';
          const pickable = hd && hd.phase === 'showdown' && curPot(hd) && curPot(hd).eligible.includes(i);
          if (pickable) cls += ' pk-pick' + (picks.includes(i) ? ' pk-sel' : '');
          const marks = [];
          if (hd && hd.button === i) marks.push(h('span', { class: 'pk-mk pk-d', title: 'Dealer' }, 'D'));
          if (hd && hd.sbSeat === i) marks.push(h('span', { class: 'pk-mk pk-b', title: 'Small blind' }, 'SB'));
          if (hd && hd.bbSeat === i) marks.push(h('span', { class: 'pk-mk pk-b', title: 'Big blind' }, 'BB'));
          const seat = h('div', {
            class: 'pk-seat' + cls, 'data-seat': i, role: pickable ? 'button' : null, 'aria-pressed': pickable ? String(picks.includes(i)) : null,
            style: `--pc:${p.color};left:${Math.round(x - sw / 2)}px;top:${Math.round(y - sh / 2)}px;width:${sw}px;height:${sh}px`,
            onclick: pickable ? () => togglePick(i) : null,
          },
          marks.length ? h('div', { class: 'pk-mks' }, marks) : null,
          h('div', { class: 'pk-name' }, pickable && picks.includes(i) ? '✓ ' + p.name : p.name),
          h('div', { class: 'pk-chips' }, fmt(p.chips)),
          h('div', { class: 'pk-tag' }, tag || ' '));
          table.appendChild(seat);
          if (s && s.bet > 0) {
            const ux = (cx - x), uy = (cy - y), len = Math.hypot(ux, uy) || 1;
            const vx = ux / len, vy = uy / len;
            const off = Math.abs(vx) * sw / 2 + Math.abs(vy) * sh / 2 + (crowd ? 12 : 22);
            table.appendChild(h('div', { class: 'pk-bet', 'data-bet': i, style: `left:${Math.round(x + vx * off)}px;top:${Math.round(y + vy * off)}px` },
              h('span', { class: 'pk-bet-c', html: oneChip(s.bet, 22) }), fmt(s.bet)));
          }
        });
      }
      function nextText(S) {
        const u = untilNext(S);
        if (!u) return 'Blinds stay the same';
        const nb = blindsAt(S.cfg, levelFor(S) + 1);
        if (u.hands != null) return 'Blinds ' + nb.sb + '/' + nb.bb + ' in ' + TD.plural(u.hands, 'hand');
        const sec = Math.ceil(u.ms / 1000);
        return (S.clockPaused ? '⏸ ' : '') + 'Blinds ' + nb.sb + '/' + nb.bb + ' in ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
      }
      function boardEl(S) {
        const hd = S.hand;
        if (!hd || S.cfg.variant !== 'holdem') return h('div', { class: 'pk-board pk-board-draw' }, S.cfg.variant === 'draw' ? 'Five-card draw' : '');
        const order = ['pre', 'flop', 'turn', 'river'], k = order.indexOf(hd.street);
        const cnt = [0, 3, 4, 5][k] || 0;
        const out = hd.phase === 'board' ? [0, 0, 3, 4][k] : cnt; // during a deal prompt, the new cards are still to come
        const slots = [];
        for (let j = 0; j < 5; j++) slots.push(h('span', { class: 'pk-slot' + (j < out ? ' on' : j < cnt ? ' next' : '') }));
        return h('div', { class: 'pk-board', 'aria-label': out + ' cards in the middle' }, slots);
      }
      const curPot = (hd) => (hd && hd.pots && hd.potStep < hd.order.length ? hd.pots[hd.order[hd.potStep]] : null);
      const potName = (hd, k) => (hd.pots.length === 1 ? 'The pot' : k === 0 ? 'Main pot' : 'Side pot ' + (hd.pots.length > 2 ? k : '')).trim();
      const names = (seats) => TD.list(seats.map((i) => G.S.players[i].name));
      // Side pots during play: worked out from what everyone has put in so far.
      function potLines(S) {
        const hd = S.hand;
        if (!hd || hd.phase === 'done') return null;
        // Before the showdown, side pots show only once someone is all in (unmatched bets are not side pots).
        if (!hd.pots && !hd.seats.some((s) => s.in && !s.folded && s.allIn)) return null;
        const pots = hd.pots || computePots(hd);
        if (pots.length < 2) return null;
        return h('div', { class: 'pk-sides' }, pots.map((p, k) => h('div', { class: 'pk-side' + (hd.phase === 'showdown' && hd.order[hd.potStep] === k ? ' on' : '') },
          h('b', null, (k === 0 ? 'Main ' : 'Side ' + (pots.length > 2 ? k + ' ' : '')) + fmt(p.amount)), ': ' + p.eligible.map((i) => S.players[i].name).join(', '))));
      }
      function togglePick(i) {
        const k = picks.indexOf(i);
        if (k >= 0) picks.splice(k, 1); else picks.push(i);
        if (TD.sound) TD.sound('tap');
        paint();
      }

      // ---- the action panel ----
      function paintPanel() {
        TD.clear(panel);
        panel.classList.remove('pk-turned');
        const S = G.S, hd = S.hand;
        const banner = h('div', { class: 'pk-banner' }), info = h('div', { class: 'pk-info' }), rows = h('div', { class: 'pk-rows' });
        panel.append(h('div', { class: 'pk-head' }, banner, info), rows);
        const setBanner = (color, big, small) => {
          banner.style.setProperty('--pc', color || '#1f4e5f');
          banner.appendChild(h('span', { class: 'pk-b-big' }, big));
          if (small) banner.appendChild(h('span', { class: 'pk-b-small' }, small));
        };
        const row = (...kids) => { const r = h('div', { class: 'pk-row' }, kids); rows.appendChild(r); return r; };
        const btn = (label, act, cls, fn, more) => h('button', Object.assign({ type: 'button', class: 'btn ' + (cls || ''), 'data-act': act, onclick: () => fn() }, more || {}), label);
        if (S.over) {
          const st = standings(S), w = st[0];
          setBanner(w.color, w.name + (S.endedEarly ? ' has the most chips' : ' has all the chips'), 'Game over');
          info.appendChild(h('p', null, TD.plural(S.handNo, 'hand') + ' played. ' + biggestText(S)));
          row(btn('Play again', 'again', 'primary big', () => playAgain()), btn('Change players', 'change', 'ghost big', () => { TD.store.del(SAVE); setup(); }));
          return;
        }
        const dealer = S.players[hd.button];
        if (hd.phase === 'deal') {
          setBanner(dealer.color, S.cfg.variant === 'draw' ? 'Deal 5 cards each' : 'Deal 2 cards to each player', 'Dealer: ' + dealer.name);
          const ante = hd.bl.ante ? ' Everyone put in an ante of ' + hd.bl.ante + '.' : '';
          info.append(h('p', null, 'Face down, one at a time, starting on the dealer\'s left.'),
            h('p', { class: 'muted' }, 'Blinds are in: ' + S.players[hd.sbSeat].name + ' ' + hd.seats[hd.sbSeat].bet + ', ' + S.players[hd.bbSeat].name + ' ' + hd.seats[hd.bbSeat].bet + '.' + ante));
          row(btn('Done: cards are dealt', 'done', 'primary big', () => step((s) => dealt(s))));
          return;
        }
        if (hd.phase === 'board' || hd.phase === 'drawing') {
          const P = { flop: ['Burn one, deal the flop (3 cards)', 'Done: the flop is out'], turn: ['Turn (1 card)', 'Done: the turn is out'],
            river: ['River (1 card)', 'Done: the river is out'], draw: ['Swap up to 3 cards', 'Done: everyone has swapped'] }[hd.street];
          setBanner(dealer.color, P[0], 'Dealer: ' + dealer.name);
          if (hd.street === 'draw') info.appendChild(h('p', null, 'Start on the dealer\'s left. Put down 0 to 3 cards face down. The dealer gives back the same number.'));
          else info.appendChild(h('p', null, hd.street === 'flop' ? 'Burn: put the top card aside, face down. Then deal 3 cards face up in the middle.' : 'Burn one card, face down. Then deal 1 card face up in the middle.'));
          if (hd.runout) info.appendChild(h('p', { class: 'pk-note' }, 'Everyone left is all in: no more betting. Deal the rest of the cards.'));
          row(btn(P[1], 'done', 'primary big', () => step((s) => boardDone(s))));
          return;
        }
        if (hd.phase === 'bet') return panelBet(S, hd, setBanner, info, row, btn);
        if (hd.phase === 'showdown') {
          const pot = curPot(hd), k = hd.order[hd.potStep];
          setBanner('#1f4e5f', 'Showdown: turn your cards over', '');
          info.append(h('p', null, h('b', null, potName(hd, k) + ' ' + fmt(pot.amount)), ': ' + names(pot.eligible) + '.'),
            h('p', null, 'Who won this pot? Tap one, or tap several to split.'));
          picks = picks.filter((i) => pot.eligible.includes(i));
          // Big targets in the panel too, for up to four players; seats on the table always work.
          if (pot.eligible.length <= 4) row(...pot.eligible.map((i) => h('button', { type: 'button', class: 'btn pk-who' + (picks.includes(i) ? ' on' : ''), 'data-win': i, style: '--pc:' + S.players[i].color, 'aria-pressed': String(picks.includes(i)), onclick: () => togglePick(i) }, (picks.includes(i) ? '✓ ' : '') + S.players[i].name)));
          else row(h('p', { class: 'muted pk-hint' }, picks.length ? 'Picked: ' + names(picks) : 'Tap the winner\'s seat on the table.'));
          const sh = picks.length ? shares(S, pot.amount, picks) : [];
          const label = !picks.length ? 'Tap who won' : picks.length === 1 ? 'Give ' + fmt(pot.amount) + ' to ' + S.players[picks[0]].name
            : 'Split ' + fmt(pot.amount) + ': ' + sh.map((x) => S.players[x.seat].name + ' ' + fmt(x.amount)).join(', ');
          row(btn(label, 'give', 'primary big', () => { const ws = picks.slice(); step((s) => award(s, ws)); }, { disabled: !picks.length }));
          return;
        }
        if (hd.phase === 'done') {
          const lines = resultLines(S);
          const top = hd.awards.length ? S.players[hd.awards[hd.awards.length - 1].winners[0]] : null;
          setBanner(top ? top.color : '#1f4e5f', lines[0] || 'Hand over', 'Hand ' + hd.no);
          lines.slice(1).forEach((t) => info.appendChild(h('p', null, t)));
          if (levelFor(S) > S.level) { const nb = blindsAt(S.cfg, levelFor(S)); info.appendChild(h('p', { class: 'pk-note' }, 'Blinds go up next hand: ' + nb.sb + '/' + nb.bb + (nb.ante ? ', ante ' + nb.ante : '') + '.')); }
          const bi = S.players.findIndex((p) => p.busted);
          if (bi >= 0) {
            const p = S.players[bi];
            info.appendChild(h('p', { class: 'pk-note' }, p.name + ' has no chips left. Rebuy for ' + fmt(S.cfg.start) + ' chips, or go out?'));
            row(btn('Rebuy: ' + p.name, 'rebuy', 'sun big', () => step((s) => rebuy(s, bi))), btn(p.name + ' is out', 'out', 'ghost big', () => step((s) => goOut(s, bi))));
            return;
          }
          row(btn('Next hand', 'next', 'primary big', () => {
            const ev = step((s) => nextHand(s), { reset: true });
            if (ev && ev.levelUp) toast('Blinds go up: ' + G.S.hand.bl.sb + '/' + G.S.hand.bl.bb);
          }));
        }
      }
      function resultLines(S) {
        const hd = S.hand;
        if (hd.cancelled) return ['Hand called off'];
        if (hd.foldWin) {
          const a = hd.awards[0];
          return [S.players[a.winners[0]].name + ' wins ' + fmt(a.amount), 'Everyone else folded, so no cards are shown.'];
        }
        const out = [];
        hd.awards.slice().reverse().forEach((a) => {
          const nm = potName(hd, a.pot);
          if (a.winners.length === 1) out.push(S.players[a.winners[0]].name + ' wins ' + fmt(a.amount) + (hd.pots.length > 1 ? ' (' + nm.toLowerCase() + ')' : ''));
          else out.push(TD.list(a.winners.map((w) => S.players[w].name)) + ' split ' + fmt(a.amount) + (hd.pots.length > 1 ? ' (' + nm.toLowerCase() + ')' : '') + ': ' + a.shares.map((x) => fmt(x.amount)).join(' + '));
        });
        return out;
      }
      function biggestText(S) {
        const b = S.stats;
        return b.biggest ? 'Biggest pot: ' + fmt(b.biggest) + ' (hand ' + b.biggestHand + ', ' + TD.list(b.biggestWho) + ').' : '';
      }

      function panelBet(S, hd, setBanner, info, row, btn) {
        const L = legal(S), p = S.players[L.seat];
        const bl = hd.bl;
        setBanner(p.color, p.name + "'s turn", fmt(p.chips) + ' chips');
        info.appendChild(h('p', { class: 'pk-facts' },
          h('span', null, L.toCall ? 'To call ' : 'Nothing to call', L.toCall ? h('b', null, fmt(L.callAmt)) : null),
          h('span', null, 'Pot ', h('b', null, fmt(L.pot)))));
        const mathsOn = aid === 'all' || aid === p.name || (aid !== 'none' && !S.players.some((q) => q.name === aid));
        if (mathsOn && L.toCall > 0) {
          const odds = potOdds(L.callAmt, L.pot);
          const before = L.pot - L.bets;
          const parts = before > 0 && L.bets > 0 ? ' (' + fmt(before) + ' already in the pot plus ' + (L.bets === hd.curBet ? 'the ' : '') + fmt(L.bets) + ' bet)' : '';
          info.appendChild(h('p', { class: 'pk-maths' }, '🧮 Call ' + fmt(L.callAmt) + ' to win ' + fmt(L.pot) + parts + '. You need to win ' + odds.text + ' to break even.'));
        } else if (mathsOn) info.appendChild(h('p', { class: 'pk-maths muted' }, 'Nobody has bet. Checking is free.'));
        // Turn to the player: the panel faces a player across the table.
        if (turnPanel && Math.sin(seatAngle(L.seat, S.players.length)) < -0.25) panel.classList.add('pk-turned');
        const go = (type, amt) => step((s) => act(s, type, amt));
        if (mode === 'raise' && L.canRaise && !L.fl) {
          raiseAmt = clamp(raiseAmt || L.minTo, L.minTo, L.maxTo);
          const unit = bl.sb;
          const roundUp = (v) => clamp(Math.ceil(v / unit) * unit, L.minTo, L.maxTo);
          const potTo = roundUp(hd.curBet + L.pot + L.toCall), halfTo = roundUp(hd.curBet + (L.pot + L.toCall) / 2);
          const set = (v) => { raiseAmt = clamp(Math.round(v), L.minTo, L.maxTo); paint(); };
          row(btn('Min', 'q-min', 'ghost', () => set(L.minTo)), btn('½ pot', 'q-half', 'ghost', () => set(halfTo)), btn('Pot', 'q-pot', 'ghost', () => set(potTo)), btn('+' + fmt(bl.bb), 'q-bb', 'ghost', () => set(raiseAmt + bl.bb)));
          const all = raiseAmt >= L.maxTo;
          const s = hd.seats[L.seat];
          row(btn('‹', 'back', 'ghost pk-narrow', () => { mode = 'main'; paint(); }, { 'aria-label': 'Back' }),
            btn('−', 'minus', 'ghost pk-narrow', () => set(raiseAmt - unit), { disabled: raiseAmt <= L.minTo, 'aria-label': 'Less' }),
            h('button', { type: 'button', class: 'btn sun pk-go', 'data-act': 'raise-go', onclick: () => go(all ? 'allin' : 'raise', raiseAmt) },
              h('span', null, all ? 'All in ' + fmt(raiseAmt) : (L.isBet ? 'Bet ' : 'Raise to ') + fmt(raiseAmt)),
              h('small', null, 'puts in ' + fmt(raiseAmt - s.bet))),
            btn('+', 'plus', 'ghost pk-narrow', () => set(raiseAmt + unit), { disabled: raiseAmt >= L.maxTo, 'aria-label': 'More' }));
          return;
        }
        mode = 'main';
        const r1 = [];
        if (L.canFold) r1.push(btn('Fold', 'fold', 'pk-fold-b', () => go('fold')));
        if (L.canCheck) r1.push(btn('Check', 'check', 'primary', () => go('check')));
        else if (L.callAllIn) r1.push(btn('All in ' + fmt(L.callAmt), 'call', 'primary', () => go('call')));
        else r1.push(btn('Call ' + fmt(L.callAmt), 'call', 'primary', () => go('call')));
        row(...r1);
        const r2 = [];
        if (L.canRaise) {
          if (L.fl) r2.push(btn((L.isBet ? 'Bet ' : 'Raise to ') + fmt(L.fixedTo), 'raise', 'sun', () => go('raise')));
          else r2.push(btn(L.isBet ? 'Bet…' : 'Raise…', 'raise', 'sun', () => { mode = 'raise'; raiseAmt = L.minTo; paint(); }));
        }
        if (L.canAllIn && !L.callAllIn) r2.push(btn('All in ' + fmt(L.allInTo), 'allin', 'pk-allin-b', () => go('allin')));
        if (r2.length) row(...r2);
        else row(h('p', { class: 'muted pk-hint' }, L.why === 'cap' ? 'No more raises: 4 bets is the most in one round.'
          : L.why === 'allin' ? 'Everyone else is all in: call or fold.' : L.why === 'closed' ? 'The all-in was less than a full raise, so you may call or fold, not raise.' : ''));
      }

      // ---- end of the game ----
      function standingsEl() {
        const S = G.S, st = standings(S);
        return h('div', { class: 'card pk-stand' },
          h('h2', null, 'Standings'),
          h('table', { class: 'pk-st' },
            h('tr', null, h('th', null, ''), h('th', null, 'Player'), h('th', null, 'Chips'), S.cfg.rebuy ? h('th', null, 'Rebuys') : null),
            st.map((r, k) => h('tr', null, h('td', null, String(k + 1)), h('td', null, h('i', { class: 'dot', style: 'background:' + r.color }), ' ' + r.name),
              h('td', null, r.chips ? fmt(r.chips) : 'Out' + (r.outAt ? ' (hand ' + r.outAt + ')' : '')), S.cfg.rebuy ? h('td', null, String(r.rebuys)) : null))),
          h('p', { class: 'muted' }, TD.plural(S.handNo, 'hand') + ' played. ' + biggestText(S)));
      }
      function showEnd() {
        const S = G.S;
        if (!S.over || overShown) return;
        overShown = true;
        const st = standings(S), w = st[0];
        const tie = st.length > 1 && st[1].chips === w.chips;
        const players = S.players.map((p) => ({ name: p.name, color: p.color }));
        TD.gameOver({
          title: tie ? 'A tie for the most chips' : w.name + (S.endedEarly ? ' has the most chips' : ' wins all the chips'),
          sub: 'Final chips: ' + st.map((r) => r.name + ' ' + (r.chips ? fmt(r.chips) : 'out')).join(', ') + '. ' + TD.plural(S.handNo, 'hand') + ' played. ' + biggestText(S),
          winner: tie ? null : players[w.i], players, color: tie ? '#1f4e5f' : w.color, emoji: tie ? '🤝' : '🪙',
          again: () => playAgain(), settings: { variant: S.cfg.variant },
        });
      }
      function playAgain() {
        const S = G.S;
        newPlay(S.players.map((p) => ({ name: p.name, color: p.color })), S.cfg, ((S.first || 0) + 1) % S.players.length, false);
      }

      // ---- sheets: hand ranks, menu, fix chips ----
      function sheet(title, body, cls) {
        closeSheets();
        const close = () => wrap.remove();
        const card = h('div', { class: 'card pk-sheet ' + (cls || ''), role: 'dialog', 'aria-label': title },
          h('div', { class: 'row between pk-sheet-head' }, h('h2', null, title), h('button', { type: 'button', class: 'btn ghost', 'data-act': 'close', onclick: () => close() }, 'Close')),
          body);
        const wrap = h('div', { class: 'pk-sheet-wrap', onclick: (e) => { if (e.target === wrap) close(); } }, card);
        document.body.appendChild(wrap);
        return close;
      }
      function showRanks() {
        sheet('Hand ranks', h('div', { class: 'pk-ranks' },
          h('p', { class: 'muted small' }, 'Best first. In Hold\'em, use your 2 cards and the 5 in the middle: the best 5 of the 7 count.'),
          h('ol', null, RANKS.map(([n, cs, d]) => h('li', null, h('b', null, n), h('span', { class: 'pk-cards', html: cs.split(' ').map(cardHtml).join('') }), h('div', { class: 'muted small' }, d))))), 'pk-sheet-ranks');
      }
      function showMenu() {
        const S = G.S;
        const items = h('div', { class: 'stack pk-menu' });
        let close = null;
        items.appendChild(h('button', { type: 'button', class: 'btn', 'data-act': 'fix', onclick: () => { close(); showFix(); } }, '✋ Fix chips'));
        items.appendChild(TD.helpToggle('Pot maths', S.players.map((p) => p.name), aid, (v) => { aid = v; TD.store.set('poker:maths', v); paint(); }, { icon: '🧮' }));
        const turnB = h('button', { type: 'button', class: 'btn ghost', 'data-act': 'turn', onclick: () => { turnPanel = !turnPanel; TD.store.set('poker:turn', turnPanel); turnB.textContent = turnText(); paint(); } }, '');
        const turnText = () => '↻ Turn the buttons to the player across: ' + (turnPanel ? 'on' : 'off');
        turnB.textContent = turnText();
        items.appendChild(turnB);
        const r = upRule(S.cfg);
        if (r && r.by === 'minutes' && !S.over) {
          const pz = h('button', { type: 'button', class: 'btn ghost', 'data-act': 'pause', onclick: () => { S.clockPaused = !S.clockPaused; save(); pz.textContent = pzText(); paint(); } });
          const pzText = () => (S.clockPaused ? '▶ Start the blinds clock again' : '⏸ Pause the blinds clock');
          pz.textContent = pzText();
          items.appendChild(pz);
        }
        if (!S.over) {
          const endB = h('button', { type: 'button', class: 'btn pk-danger', 'data-act': 'end' }, '■ End game');
          TD.confirmTap(endB, 'Tap again: end the game now' + (S.hand && S.hand.phase !== 'done' ? ' (this hand is called off)' : ''), () => { close(); step((s) => endGame(s)); });
          items.appendChild(endB);
          items.appendChild(h('p', { class: 'muted small' }, 'End game: most chips wins. A hand in play is called off and everyone takes back what they put in. Take back can undo it.'));
        }
        items.appendChild(h('button', { type: 'button', class: 'btn primary', onclick: () => close() }, 'Back to the game'));
        close = sheet('Menu', items);
      }
      function showFix() {
        const S = G.S;
        const vals = S.players.map((p) => p.chips);
        let stepV = 10;
        const body = h('div', { class: 'pk-fix' });
        let close = null;
        const draw = () => {
          TD.clear(body);
          body.appendChild(h('p', { class: 'muted small' }, 'Set each player\'s chips in front of them (not counting chips already in the pot this hand).'));
          const sg = h('div', { class: 'seg' }, [1, 10, 100].map((v) => h('button', { type: 'button', class: 'seg-btn' + (v === stepV ? ' on' : ''), onclick: () => { stepV = v; draw(); } }, 'Step ' + v)));
          body.appendChild(sg);
          S.players.forEach((p, i) => body.appendChild(h('div', { class: 'pk-fixrow', style: '--pc:' + p.color },
            h('b', { class: 'pk-fixname' }, p.name),
            h('button', { type: 'button', class: 'btn ghost pk-narrow', 'data-fix-minus': i, 'aria-label': 'Fewer chips for ' + p.name, onclick: () => { vals[i] = Math.max(0, vals[i] - stepV); draw(); } }, '−'),
            h('span', { class: 'pk-fixv' + (vals[i] !== p.chips ? ' ch' : ''), 'data-fix-v': i }, fmt(vals[i])),
            h('button', { type: 'button', class: 'btn ghost pk-narrow', 'data-fix-plus': i, 'aria-label': 'More chips for ' + p.name, onclick: () => { vals[i] += stepV; draw(); } }, '+'))));
          const was = S.players.reduce((a, p) => a + p.chips, 0), now = vals.reduce((a, b) => a + b, 0);
          body.appendChild(h('p', { class: 'small' }, 'Chips in front of players: ' + fmt(now) + (now !== was ? ' (was ' + fmt(was) + ')' : '')));
          const saveB = h('button', { type: 'button', class: 'btn primary', 'data-act': 'fix-save', disabled: now === was && vals.every((v, i) => v === S.players[i].chips) }, 'Save the changes');
          TD.confirmTap(saveB, 'Tap again to save the chips', () => { close(); const v = vals.slice(); step((s) => v.forEach((x, i) => { if (x !== s.players[i].chips) fixChips(s, i, x); })); toast('Chips fixed. Take back undoes it.'); });
          body.appendChild(h('div', { class: 'row' }, saveB, h('button', { type: 'button', class: 'btn ghost', onclick: () => close() }, 'Cancel')));
        };
        draw();
        close = sheet('Fix chips', body);
      }
      function toast(text) {
        document.querySelectorAll('.td-toast').forEach((n) => n.remove());
        const t = h('div', { class: 'td-toast', role: 'status' }, text);
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 2600);
      }

      paint();
      save();
      if (G.S.over) later(showEnd, 300);

      // ---- guided first hand ----
      const runGuide = () => {
        const S = G.S, hd = S.hand;
        if (!hd || hd.phase !== 'deal') return Promise.resolve(false);
        const P = (i) => S.players[i].name;
        const seatEls = (...is) => is.map((i) => table.querySelector('[data-seat="' + i + '"]'));
        return TD.guide([
          { target: () => seatEls(hd.button), next: true, text: P(hd.button) + ' has the dealer button (D), so ' + P(hd.button) + ' deals the real cards this hand.' },
          { target: () => seatEls(hd.sbSeat, hd.bbSeat), next: true, text: 'The blinds are already in: ' + P(hd.sbSeat) + ' ' + hd.bl.sb + ' and ' + P(hd.bbSeat) + ' ' + hd.bl.bb + '. Now there is something to win.' },
          { target: () => panel.querySelector('[data-act="done"]'), text: (S.cfg.variant === 'draw' ? 'Deal 5 cards each' : 'Deal 2 cards to each player') + ', face down. Then tap Done.', until: () => G.S.hand && G.S.hand.phase !== 'deal', wait: 300 },
          { target: () => panel.querySelector('.pk-banner'), next: true, get text() { const L = legal(G.S); return L ? G.S.players[L.seat].name + ' acts first. The panel shows their chips, what they need to call, and the pot.' : 'The panel shows whose turn it is.'; } },
          { target: () => panel.querySelector('.pk-rows'), next: true, text: 'Fold drops out. Call matches the bet. Raise bets more. The chips move to the pot by themselves.' },
          { target: () => takeBtn, next: true, text: 'Tapped the wrong thing? Take back undoes it. Menu → Fix chips sets anyone\'s chips by hand.' },
        ], { id: 'poker' });
      };
      if (fresh) {
        if (guideNow) { guideNow = false; later(runGuide, 350); }
        else TD.offerGuide('poker', runGuide, 'First time? A guided first hand?', { anchor: () => table });
      } else if (TD.setGuide) TD.setGuide(runGuide, 'poker');
    }

    setup();
    return () => { dropGuide(); if (endPlay) endPlay(); closeSheets(); };
  }

  function injectCss() {
    if (document.getElementById('css-poker')) return;
    const st = document.createElement('style');
    st.id = 'css-poker';
    st.textContent = `
.game-poker .pk-opts h3 { margin-bottom: 6px; }
.game-poker .pk-play { display: flex; flex-direction: column; gap: 8px; height: 80vh; min-height: 0; }
.game-poker .pk-strip { display: flex; gap: 8px; align-items: center; flex: none; }
.game-poker .pk-strip .btn { min-height: 48px; padding: 6px 14px; }
.game-poker .pk-sp { flex: 1; }
.game-poker .pk-table { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; }
.game-poker .pk-felt { position: absolute; border-radius: 50%; border: 12px solid #7a4b22;
  background: radial-gradient(ellipse at 50% 40%, #3a9a78, #23705a 62%, #185443);
  box-shadow: inset 0 6px 18px rgba(0,0,0,.45), 0 5px 0 #5a3618, 0 10px 20px rgba(0,0,0,.2); box-sizing: border-box; }
.game-poker .pk-center { position: absolute; transform: translate(-50%, -50%); text-align: center; color: #fff; display: flex; flex-direction: column; align-items: center; gap: 2px; width: max-content; pointer-events: none; }
.game-poker .pk-lvl { font-weight: 800; font-size: .9rem; opacity: .95; }
.game-poker .pk-next { font-size: .8rem; opacity: .85; font-variant-numeric: tabular-nums; }
.game-poker .pk-board { display: flex; gap: 4px; margin: 4px 0 2px; min-height: 30px; align-items: center; font-size: .8rem; opacity: .9; }
.game-poker .pk-slot { width: 21px; height: 30px; border-radius: 4px; border: 2px dashed rgba(255,255,255,.35); }
.game-poker .pk-slot.on { background: #fffaf0; border: 2px solid #fff; box-shadow: 0 2px 0 rgba(0,0,0,.3); }
.game-poker .pk-slot.next { border-color: #f2b632; border-style: solid; }
.game-poker .pk-pot { min-height: 30px; display: flex; justify-content: center; }
.game-poker .pk-pot svg { display: block; }
.game-poker .pk-potn { font-weight: 800; font-size: 1.35rem; line-height: 1.1; text-shadow: 0 2px 0 rgba(0,0,0,.3); font-variant-numeric: tabular-nums; }
.game-poker .pk-potb { font-size: .8rem; opacity: .9; }
.game-poker .pk-sides { font-size: .78rem; line-height: 1.25; margin-top: 2px; background: rgba(0,0,0,.22); border-radius: 8px; padding: 3px 7px; max-width: 100%; }
.game-poker .pk-side { white-space: normal; }
.game-poker .pk-side.on { color: #ffe08a; }
.game-poker .pk-seat { --pc: #888; position: absolute; box-sizing: border-box; display: flex; flex-direction: column; justify-content: center; background: #fffaf0; border: 3px solid var(--pc); border-radius: 14px;
  text-align: center; padding: 4px 4px 3px; line-height: 1.12; box-shadow: 0 3px 0 rgba(0,0,0,.18); }
.game-poker .pk-name { font-weight: 800; color: var(--pc); font-size: .92rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; filter: brightness(.8); }
.game-poker .pk-chips { font-weight: 800; font-size: 1.15rem; font-variant-numeric: tabular-nums; }
.game-poker .pk-tag { font-size: .72rem; font-weight: 700; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-height: 1em; }
.game-poker .pk-seat.pk-fold { opacity: .5; }
.game-poker .pk-seat.pk-out { opacity: .35; border-style: dashed; }
.game-poker .pk-seat.pk-allin { background: #fff1d6; }
.game-poker .pk-seat.pk-allin .pk-tag { color: #9e3218; }
.game-poker .pk-seat.pk-turn { box-shadow: 0 0 0 4px #fff, 0 0 0 8px var(--pc), 0 6px 14px rgba(0,0,0,.3); z-index: 2; }
.game-poker .pk-seat.pk-pick { cursor: pointer; outline: 3px dashed #f2b632; outline-offset: 2px; }
.game-poker .pk-seat.pk-sel { background: color-mix(in srgb, var(--pc) 22%, white); outline: 4px solid #f2b632; }
.game-poker .pk-mks { position: absolute; top: -13px; left: -6px; display: flex; gap: 2px; }
.game-poker .pk-mk { display: inline-flex; align-items: center; justify-content: center; min-width: 24px; height: 24px; border-radius: 12px; font-size: .7rem; font-weight: 800; padding: 0 4px; box-shadow: 0 2px 0 rgba(0,0,0,.25); }
.game-poker .pk-d { background: #fff; color: #23303a; border: 2px solid #23303a; }
.game-poker .pk-b { background: #23303a; color: #fff; }
.game-poker .pk-bet { position: absolute; transform: translate(-50%, -50%); display: flex; align-items: center; gap: 3px; background: rgba(0,0,0,.38); color: #fff;
  font-weight: 800; font-size: .9rem; border-radius: 999px; padding: 1px 8px 1px 3px; white-space: nowrap; font-variant-numeric: tabular-nums; pointer-events: none; }
.game-poker .pk-bet-c svg { display: block; }
.game-poker .pk-crowd .pk-next { display: none; }
.game-poker .pk-crowd .pk-board { min-height: 22px; margin: 2px 0 0; }
.game-poker .pk-crowd .pk-slot { width: 15px; height: 21px; }
.game-poker .pk-crowd .pk-bet { font-size: .8rem; padding: 0 6px 0 2px; }
.game-poker .pk-panel { flex: none; height: 262px; box-sizing: border-box; background: var(--paper); border: 2px solid var(--line); border-radius: 18px; padding: 10px;
  display: flex; flex-direction: column; gap: 8px; overflow: hidden; }
.game-poker .pk-panel.pk-turned { transform: rotate(180deg); }
.game-poker .pk-head { display: flex; flex-direction: column; gap: 6px; flex: 1 1 auto; min-height: 0; overflow: hidden; }
.game-poker .pk-banner { --pc: #1f4e5f; background: color-mix(in srgb, var(--pc) 78%, black); color: #fff; border-radius: 12px; padding: 6px 14px;
  display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex: none; }
.game-poker .pk-b-big { font-weight: 800; font-size: 1.55rem; line-height: 1.15; }
.game-poker .pk-b-small { font-weight: 800; font-size: 1.05rem; white-space: nowrap; opacity: .95; font-variant-numeric: tabular-nums; }
.game-poker .pk-info { font-size: .98rem; line-height: 1.3; overflow: hidden; }
.game-poker .pk-info p + p { margin-top: 3px; }
.game-poker .pk-facts { display: flex; gap: 18px; font-size: 1.15rem; }
.game-poker .pk-facts b { font-size: 1.35rem; margin-left: 4px; font-variant-numeric: tabular-nums; }
.game-poker .pk-maths { font-size: .95rem; color: #1f5e55; font-weight: 700; }
.game-poker .pk-note { font-weight: 800; color: #9e3218; }
.game-poker .pk-rows { display: flex; flex-direction: column; gap: 8px; flex: none; }
.game-poker .pk-row { display: flex; gap: 8px; min-height: 56px; align-items: stretch; }
.game-poker .pk-row > .btn { flex: 1 1 0; min-width: 0; min-height: 56px; font-size: 1.1rem; padding: 6px 8px; }
.game-poker .pk-row > .btn.pk-narrow { flex: 0 0 56px; font-size: 1.5rem; }
.game-poker .pk-row > .pk-go { flex: 2 1 0; flex-direction: column; gap: 0; line-height: 1.1; }
.game-poker .pk-go small { font-size: .78rem; font-weight: 700; }
.game-poker .pk-hint { align-self: center; margin: 0; flex: 1; text-align: center; }
.game-poker .btn.pk-fold-b { border-color: #c2401f; color: #9e3218; box-shadow: 0 3px 0 #c2401f; }
.game-poker .btn.pk-allin-b { background: #c2401f; border-color: #8f2c14; color: #fff; box-shadow: 0 3px 0 #8f2c14; }
.game-poker .btn.pk-who { --pc: #1f4e5f; border-color: var(--pc); color: var(--ink); box-shadow: 0 3px 0 var(--pc); }
.game-poker .btn.pk-who.on { background: color-mix(in srgb, var(--pc) 78%, black); color: #fff; }
.game-poker .pk-stand { position: absolute; inset: 0; overflow: auto; margin: 0; }
.game-poker .pk-st { width: 100%; border-collapse: collapse; margin: 6px 0 10px; font-size: 1.05rem; }
.game-poker .pk-st th, .game-poker .pk-st td { text-align: left; padding: 6px 8px; border-bottom: 1.5px solid var(--line); }
.game-poker .pk-st td:nth-child(3) { font-weight: 800; font-variant-numeric: tabular-nums; }
.game-poker .pk-st .dot { width: 14px; height: 14px; vertical-align: -1px; }
.btn.pk-danger { border-color: #c2401f; color: #9e3218; box-shadow: 0 3px 0 #c2401f; }
.pk-sheet-wrap { position: fixed; inset: 0; z-index: 70; background: rgba(20,30,36,.45); display: flex; align-items: center; justify-content: center; padding: 14px; }
.pk-sheet { width: min(560px, 100%); max-height: calc(100dvh - 28px); overflow: auto; box-sizing: border-box; }
.pk-sheet .pk-sheet-head { margin-bottom: 8px; }
.pk-sheet .pk-sheet-head h2 { margin: 0; }
.pk-sheet .pk-menu .btn { width: 100%; }
.pk-ranks ol { padding-left: 1.4em; margin: 6px 0 0; }
.pk-ranks li { margin-bottom: 8px; }
.pk-ranks .pk-cards { margin-left: 8px; white-space: nowrap; }
.pk-fix { display: flex; flex-direction: column; gap: 8px; }
.pk-fixrow { display: flex; align-items: center; gap: 8px; border-left: 6px solid var(--pc); padding-left: 8px; }
.pk-fixname { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pk-fixv { min-width: 5ch; text-align: center; font-weight: 800; font-size: 1.2rem; font-variant-numeric: tabular-nums; }
.pk-fixv.ch { color: #9e3218; }
.pk-fix .btn.pk-narrow, .pk-fixrow .btn { min-width: 52px; font-size: 1.4rem; padding: 4px 10px; }
.td-fx-token.pk-fly { background: none; box-shadow: none; border-radius: 0; overflow: visible; display: flex; align-items: center; justify-content: center; }
.td-fx-token.pk-fly svg { display: block; }
@media (max-width: 520px) {
  .game-poker .pk-lbl { display: none; }
  .game-poker .pk-strip .btn { padding: 6px 10px; }
  .game-poker .pk-panel { height: 250px; padding: 8px; gap: 6px; }
  .game-poker .pk-b-big { font-size: 1.3rem; }
  .game-poker .pk-b-small { font-size: .95rem; }
  .game-poker .pk-info { font-size: .88rem; }
  .game-poker .pk-facts { font-size: 1rem; }
  .game-poker .pk-facts b { font-size: 1.15rem; }
  .game-poker .pk-maths { font-size: .84rem; }
  .game-poker .pk-row > .btn { font-size: 1rem; padding: 4px 4px; }
  .game-poker .pk-name { font-size: .8rem; }
  .game-poker .pk-chips { font-size: 1rem; }
  .game-poker .pk-tag { font-size: .66rem; }
  .game-poker .pk-felt { border-width: 9px; }
  .game-poker .pk-potn { font-size: 1.1rem; }
  .game-poker .pk-lvl { font-size: .78rem; }
  .game-poker .pk-next { font-size: .72rem; }
}
@media (min-width: 700px) {
  .game-poker .pk-panel { height: 278px; }
  .game-poker .pk-b-big { font-size: 1.85rem; }
  .game-poker .pk-seat .pk-name { font-size: 1rem; }
  .game-poker .pk-chips { font-size: 1.3rem; }
}
@media (min-width: 900px) and (orientation: landscape) {
  .game-poker .pk-panel { height: 214px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); align-items: stretch; }
  .game-poker .pk-rows { justify-content: flex-end; }
}
@media (prefers-reduced-motion: reduce) {
  .game-poker *, .game-poker *::before, .game-poker *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
`;
    document.head.appendChild(st);
  }
})();
