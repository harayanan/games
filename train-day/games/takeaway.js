// games/takeaway.js — Take-Away: three maths strategy games (Race to 21, Matchsticks, Nim).
// Pass-the-iPad for 2–3 players, or 1 player against the iPad (perfect play, with a Beginner setting).
// Each game has a hidden winning trick. After a game, "Want a clue?" gives stepwise hints (questions first,
// the full trick only after a second tap).
(function () {
  'use strict';
  const LET = 'ABCD';
  const BOT_COLOR = '#3d5a80';

  // ---------- pure game logic (the self-play test uses this too: TD.get('takeaway').logic) ----------
  // g = { mode: 'race'|'sticks'|'nim', T, step, lastWins }
  function makeEngine(g) {
    const race = g.mode === 'race', nim = g.mode === 'nim';
    const lastWins = race ? true : !!g.lastWins;
    const E = {
      lastWins,
      moves(pos) {
        const out = [];
        if (nim) pos.forEach((s, hp) => { for (let n = 1; n <= s; n++) out.push({ h: hp, n }); });
        else if (race) for (let n = 1; n <= Math.min(g.step, g.T - pos); n++) out.push({ n });
        else for (let n = 1; n <= Math.min(3, pos); n++) out.push({ n });
        return out;
      },
      legal(pos, m) { return E.moves(pos).some((x) => x.n === m.n && (!nim || x.h === m.h)); },
      apply(pos, m) {
        if (nim) { const p = pos.slice(); p[m.h] -= m.n; return p; }
        return race ? pos + m.n : pos - m.n;
      },
      done(pos) { return nim ? pos.every((s) => s === 0) : race ? pos >= g.T : pos <= 0; },
      key(pos) { return nim ? pos.slice().sort((a, b) => a - b).join(',') : String(pos); },
    };
    const memo = new Map();
    // true if the player about to move can force a win (2 players, perfect play)
    E.wins = function wins(pos) {
      const k = E.key(pos);
      if (memo.has(k)) return memo.get(k);
      const r = E.done(pos) ? !lastWins : E.moves(pos).some((m) => !wins(E.apply(pos, m)));
      memo.set(k, r);
      return r;
    };
    E.goodMoves = (pos) => E.moves(pos).filter((m) => !E.wins(E.apply(pos, m)));
    E.botMove = function (pos, level, rnd) {
      rnd = rnd || Math.random;
      const ms = E.moves(pos);
      const any = (a) => a[Math.floor(rnd() * a.length)];
      if (level !== 'expert' && rnd() < 0.4) return any(ms);
      const good = E.goodMoves(pos);
      return good.length ? any(good) : any(ms);
    };
    return E;
  }

  // ---------- drawing helpers ----------
  const NS = 'http://www.w3.org/2000/svg';
  // Matchstick as an SVG string: top of the stick at (x, y), length L.
  function stickStr(x, y, L, opt) {
    opt = opt || {};
    const id = opt.ids || 'ta';
    const cls = (opt.cls ? ` class="${opt.cls}"` : '') + (opt.attr || '');
    const ring = opt.ring ? `<rect class="ta-ring" x="${x - 15}" y="${y - 9}" width="30" height="${L + 16}" rx="15" fill="${opt.soft ? opt.ring : 'none'}" fill-opacity="${opt.soft ? '.22' : '0'}" stroke="${opt.ring}" stroke-width="${opt.soft ? 2 : 4}" stroke-opacity="${opt.soft ? '.6' : '.9'}"/>` : '';
    if (opt.ghost) {
      return `<g${cls}><rect x="${x - 6}" y="${y + 6}" width="12" height="${L - 6}" rx="5" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="5 5"/>` +
        `<ellipse cx="${x}" cy="${y + 8}" rx="9.5" ry="12" fill="none" stroke="#ffffff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="4 4"/></g>`;
    }
    return `<g${cls}>${ring}<rect x="${x - 3}" y="${y + 12}" width="12" height="${L - 8}" rx="5" fill="#000" fill-opacity=".22"/>` +
      `<rect x="${x - 6}" y="${y + 6}" width="12" height="${L - 6}" rx="5" fill="${opt.tint || `url(#${id}-wood)`}" stroke="${opt.tint ? '#fffdf8' : '#a8743a'}" stroke-width="${opt.tint ? 1.5 : 1}"/>` +
      `<ellipse cx="${x}" cy="${y + 8}" rx="9.5" ry="12.5" fill="url(#${id}-head)" stroke="#7d1d12" stroke-width="1"/>` +
      `<ellipse cx="${x - 3}" cy="${y + 2}" rx="3" ry="4.2" fill="#fff" fill-opacity=".45"/></g>`;
  }
  function defsStr(id) {
    return `<defs>
      <linearGradient id="${id}-wood" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#f7dfae"/><stop offset=".55" stop-color="#e9c384"/><stop offset="1" stop-color="#c99a5a"/></linearGradient>
      <radialGradient id="${id}-head" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ff7a5c"/><stop offset=".6" stop-color="#d63a24"/><stop offset="1" stop-color="#9e2414"/></radialGradient>
      <linearGradient id="${id}-felt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b6a7c"/><stop offset="1" stop-color="#1b4553"/></linearGradient>
      <linearGradient id="${id}-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c98b4f"/><stop offset=".5" stop-color="#a86a33"/><stop offset="1" stop-color="#8a5427"/></linearGradient>
    </defs>`;
  }
  function trayStr(W, H, id) {
    return `<rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="26" fill="url(#${id}-frame)" stroke="#6e4020" stroke-width="3"/>` +
      `<rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="16" fill="url(#${id}-felt)"/>` +
      `<rect x="14" y="14" width="${W - 28}" height="10" rx="5" fill="#000" fill-opacity=".14"/>`;
  }

  // ---------- rules diagrams (static SVG strings) ----------
  function ruleRace() {
    // number line 13..21 showing key numbers 13, 17, 21
    let s = `<svg class="rd-takeaway" viewBox="0 0 470 120" role="img" aria-label="Race to 21 example">`;
    for (let i = 0; i < 9; i++) {
      const n = 13 + i, x = 12 + i * 51, key = n % 4 === 1, mid = n === 19;
      s += `<rect x="${x}" y="30" width="44" height="44" rx="10" fill="${key ? '#f2b632' : mid ? '#bfe3dd' : '#fffdf8'}" stroke="${key ? '#b9860f' : mid ? '#2a9d8f' : '#d8ccb6'}" stroke-width="2"/>` +
        `<text x="${x + 22}" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#23303a">${n}</text>`;
    }
    s += `<path d="M 240 80 q 50 26 100 0" fill="none" stroke="#2a9d8f" stroke-width="3"/><text x="290" y="114" text-anchor="middle" font-size="15" font-weight="700" fill="#2a9d8f">they add 2</text>` +
      `<path d="M 342 80 q 50 26 100 0" fill="none" stroke="#e4572e" stroke-width="3"/><text x="392" y="114" text-anchor="middle" font-size="15" font-weight="700" fill="#e4572e">you add 2</text>` +
      `<text x="235" y="20" text-anchor="middle" font-size="15" font-weight="700" fill="#66707a">You say 17. They say 19. You say 21 and win.</text></svg>`;
    return s;
  }
  function ruleSticks() {
    let s = `<svg class="rd-takeaway" viewBox="0 0 470 170" role="img" aria-label="Matchsticks example">${defsStr('tar')}${trayStr(470, 150, 'tar')}`;
    for (let i = 0; i < 9; i++) {
      const x = 44 + i * 44;
      s += i >= 6 ? stickStr(x, 34, 92, { ids: 'tar', ring: '#f2b632' }) : stickStr(x, 34, 92, { ids: 'tar' });
    }
    s += `<text x="235" y="167" text-anchor="middle" font-size="15" font-weight="700" fill="#66707a">Take the 3 ringed sticks and 6 are left.</text></svg>`;
    return s;
  }
  function ruleNim() {
    const heaps = [3, 4, 5];
    let s = `<svg class="rd-takeaway" viewBox="0 0 470 300" role="img" aria-label="Nim example">${defsStr('tan')}${trayStr(470, 276, 'tan')}`;
    heaps.forEach((n, r) => {
      const y = 26 + r * 82;
      s += `<circle cx="48" cy="${y + 34}" r="18" fill="#fffdf8"/><text x="48" y="${y + 41}" text-anchor="middle" font-size="18" font-weight="800" fill="#23303a">${LET[r]}</text>`;
      for (let j = 0; j < n; j++) {
        const x = 100 + j * 46;
        s += stickStr(x, y, 68, { ids: 'tan', ring: r === 2 && j >= 2 ? '#f2b632' : null });
      }
    });
    s += `<text x="235" y="294" text-anchor="middle" font-size="15" font-weight="700" fill="#66707a">Tap the third stick in row C to take 3 sticks.</text></svg>`;
    return s;
  }

  const RULES = `
    <h3>Goal</h3>
    <p class="goal">Make the winning last move in one of three small games.</p>
    <h3>Setting up</h3>
    <p>Pick a game: <b>Race to 21</b>, <b>Matchsticks</b> or <b>Nim</b>. Then pick who you play: each other (2 or 3 players) or <b>The iPad</b>.</p>
    <p>Each game hides a trick. Find it, and you can win almost every time.</p>
    <h3>On your turn</h3>
    <p><b>Race to 21</b></p>
    <ol>
      <li>The total starts at 0.</li>
      <li>Add 1, 2 or 3. Tap +1, +2 or +3, or tap the number you reach.</li>
      <li>Say the new total out loud.</li>
    </ol>
    <p><b>Matchsticks</b></p>
    <ol>
      <li>There is one pile of sticks.</li>
      <li>Take 1, 2 or 3 sticks. Tap Take 1, Take 2 or Take 3.</li>
    </ol>
    <p><b>Nim</b></p>
    <ol>
      <li>There are 3 or 4 rows of sticks.</li>
      <li>Tap a stick in one row. You take it and every stick to its right.</li>
      <li>Tap Take to finish your move, or Cancel to choose again.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Race: say 21. Matchsticks: make the other player take the last stick. Nim: take the last stick.</p>
    <p class="small">You can change these in the settings, like Race to 30, or "last stick wins".</p>
    <h3>Example</h3>
    ${ruleRace()}
    <ul>
      <li>Race to 21: the total is 15. Shakti adds 2 and says 17.</li>
      <li>Appa adds 2 and says 19.</li>
      <li>Shakti adds 2 and says 21. She wins.</li>
    </ul>
    ${ruleSticks()}
    <ul>
      <li>Matchsticks: there are 9 sticks. Shakti takes 3, so 6 are left.</li>
    </ul>
    ${ruleNim()}
    <ul>
      <li>Nim: the rows have 3, 4 and 5 sticks. Shakti taps the third stick in row C.</li>
      <li>She takes 3 sticks from row C. Now the rows have 3, 4 and 2.</li>
    </ul>
    <hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">
    <h3>Tips</h3>
    <ul>
      <li>Think about the end first. What do you want to leave on the last turn?</li>
      <li>Write down the totals you say when you win. Do you see a pattern?</li>
      <li>In Nim, try leaving two rows of the same size. What happens next?</li>
      <li>After each game, tap <b>Want a clue?</b>. Each clue is one step toward the trick.</li>
      <li>Playing the iPad? <b>Beginner</b> sometimes slips. <b>Expert</b> never misses a winning move. Watch what it does.</li>
      <li>With three players, the tricks do not always work. Can you see why?</li>
    </ul>
    <h3>Head starts</h3>
    <p>Take-Away has no head-start button. Let the child choose who goes first. Once she knows the trick, the grown-up goes first even when that is the bad choice.</p>
    <p>Tap <b>Show moves for</b> until it says the child's name. Then only she sees the rings on her turns.</p>
    <h3>The maths inside</h3>
    <p>Each game has <b>key numbers</b> (good totals or piles to leave). Work backwards from the end to find them.</p>
    <p>Some settings say "last stick loses". People call that version <b>misère</b> (say "miz-AIR"). It is a French word for bad luck.</p>
    <h3>Did you know?</h3>
    <p>Charles Bouton, an American mathematician, wrote down the full Nim trick in 1901. He gave Nim its name. Computers use the same idea today.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Race to 30, adding 1 to 5. Does the trick still work? What changes?</li>
      <li>Matchsticks on paper: you may not take what the other player just took. Is there a new trick?</li>
    </ul>`;

  // ---------- clues ----------
  const listNums = (a) => a.length <= 1 ? String(a[0]) : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  function blocksPic(heaps, note) {
    const BL = [[4, '#7b5ea7'], [2, '#2a9d8f'], [1, '#e4572e']];
    let s = '<div class="ta-blocks">';
    heaps.forEach((n, i) => {
      s += `<div class="ta-brow"><span class="ta-bl">${LET[i]}: ${n}</span>`;
      if (!n) s += '<span class="muted small">empty</span>';
      BL.forEach(([b, c]) => { if (n & b) s += `<span class="ta-block" style="--bc:${c};width:${b * 24 + 8}px">${b}</span>`; });
      s += '</div>';
    });
    s += '<div class="ta-bcount">';
    BL.forEach(([b, c]) => {
      const k = heaps.filter((n) => n & b).length;
      if (!k && b === 4 && Math.max(...heaps) < 4) return;
      s += `<span><i style="background:${c}"></i>Blocks of ${b}: <b>${k}</b> ${k % 2 ? '(one has no partner)' : '(all in pairs)'}</span>`;
    });
    s += '</div>' + (note ? `<p class="small muted">${note}</p>` : '') + '</div>';
    return s;
  }

  function cluesFor(G) {
    const two = G.players.length === 3 ? '<p class="small muted">These clues are for 2 players. With 3 players the trick does not always work.</p>' : '';
    if (G.mode === 'race') {
      const T = G.T, m = G.step, k = m + 1;
      const near = m <= 3 ? listNums(Array.from({ length: m }, (_, i) => T - m + i)).replace(/ and (\d+)$/, ' or $1') : `${T - m} to ${T - 1}`;
      const keys = []; for (let x = T % k; x <= T; x += k) if (x > 0) keys.push(x);
      const first = T % k ? `<p>Who should go first? Go first and say <b>${T % k}</b>. Then you can say every key number.</p>`
        : `<p>Who should go first? Let the other player go first. Whatever they say, you can reach <b>${k}</b>, which is a key number.</p>`;
      return {
        key: `race-${T}-${m}`, intro: two,
        list: [
          `<p>Start from the end. If someone says ${near}, can the next player reach ${T} straight away?</p><p>So do you want to say those numbers?</p>`,
          `<p>What if you say <b>${T - k}</b>? The other player can only reach ${T - k + 1} to ${T - 1}. Can you reach ${T} from there?</p>`,
          `<p>So ${T - k} is a <b>key number</b>: say it and you can win. Which number lets you reach ${T - k} for sure? Count back the same way.</p>`,
          `<p>Look at one round: their number, then your number. After you say a key number, can you always make the round add up to <b>${k}</b>?</p>`,
        ],
        trick: `<p>The key numbers are <b>${listNums(keys)}</b>. Each one is ${k} more than the one before.</p>
          <p>Once you say a key number, add ${k} minus what the other player just added. You will say every key number, and the last one is ${T}.</p>${first}`,
      };
    }
    if (G.mode === 'sticks') {
      const L = G.lastWins, N = G.start;
      const keys = []; for (let x = L ? 4 : 1; x <= 25; x += 4) keys.push(x);
      const x = L ? N % 4 : (N - 1) % 4;
      const first = x ? `<p>This game started with ${N} sticks. Go first and take <b>${x}</b>, so ${N - x} are left. ${N - x} is a key number.</p>`
        : `<p>This game started with ${N} sticks. ${N} is already a key number, so let the other player go first.</p>`;
      return {
        key: 'sticks-' + (L ? 'w' : 'l'), intro: two,
        list: L ? [
          '<p>Think about the very end. If you leave 4 sticks, can the other player take the last one?</p>',
          '<p>If you leave 4, they take 1, 2 or 3, and you take the rest. Now try leaving <b>8</b>. Whatever they take, can you leave 4?</p>',
          '<p>Look at one round: what they take, then what you take. Can you always make the round add up to <b>4</b>?</p>',
        ] : [
          '<p>Think about the very end. How many sticks would you like to leave the other player on their last turn?</p>',
          '<p>If you leave 1 stick, they must take it and lose. Now try leaving <b>5</b>. Whatever they take, can you leave 1?</p>',
          '<p>Look at one round: what they take, then what you take. Can you always make the round add up to <b>4</b>?</p>',
        ],
        trick: `<p>Leave the other player one of these numbers: <b>${listNums(keys)}</b>. Each is 4 more than the one before.</p>
          <p>Then, each turn, take 4 minus what they just took.</p>${first}`,
      };
    }
    // nim
    const M = !G.lastWins, H0 = G.start;
    const E = makeEngine(G);
    const good = E.goodMoves(H0);
    const start = good.length
      ? `<p>From this game's start (${H0.join(', ')}), the first player can win: take <b>${good[0].n}</b> from row <b>${LET[good[0].h]}</b>.</p>`
      : `<p>This game's start (${H0.join(', ')}) is already all in pairs, so the second player can win.</p>`;
    return {
      key: 'nim-' + (M ? 'l' : 'w'), intro: two,
      list: [
        '<p>Start tiny. Draw two rows of 2 sticks on paper. Play it a few times. Who wins: the first player or the second?</p>',
        '<p>Two equal rows are good to leave for the other player. Whatever they take from one row, take the same from the other row. Try it.</p>' +
          (M ? '<p>In this game the last stick loses, so be careful at the very end. Do you still copy them on the last move?</p>' : ''),
        '<p>Now play with rows of 1, 2 and 3 (pick it in the settings). Whatever the first player does, can the second player make two equal rows?</p>',
        '<p>Here is a way to see why. Break every row into blocks of 4, 2 and 1. For example, 3 is 2 + 1, 5 is 4 + 1, 6 is 4 + 2 and 7 is 4 + 2 + 1.</p>' +
          blocksPic([1, 2, 3], 'Rows of 1, 2 and 3: every block has a partner.'),
        '<p>Now look at the rows this game started with. Which blocks have no partner? Could one move pair them all up?</p>' + blocksPic(H0),
      ],
      trick: `<p>Count the blocks of 4, of 2 and of 1 in all the rows. If every count is even, every block has a partner: that is a good position to leave.</p>
        <p>On your turn, change one row so that every count is even again. The other player must then break a pair, and you can fix it next turn.</p>
        ${M ? '<p><b>Last stick loses:</b> play the same way until your move would leave only rows of 1 stick. Then leave an <b>odd</b> number of those single sticks (1 or 3).</p>' : ''}
        ${start}
        <p class="small muted">Mathematicians call this the nim-sum. Computer people call it XOR, and they write numbers in blocks of 1, 2, 4 and 8. That is called binary.</p>`,
    };
  }

  // ---------- CSS ----------
  const CSS = `
.game-takeaway .ta-wrap { max-width: 980px; margin: 0 auto; }
.game-takeaway .ta-cfg h3 { margin-top: 4px; }
.game-takeaway .ta-cfg .seg { margin-bottom: 4px; }
.game-takeaway .ta-modes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.game-takeaway .ta-mode { border: 2px solid var(--line); border-radius: 16px; background: #fffdf8; padding: 10px 8px; font-weight: 800;
  display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 92px; box-shadow: 0 3px 0 var(--line); }
.game-takeaway .ta-mode .e { font-size: 1.8rem; line-height: 1; }
.game-takeaway .ta-mode.on { border-color: var(--rail); background: #e6f1f3; box-shadow: 0 3px 0 var(--rail); }
.game-takeaway .ta-resume { max-width: 520px; margin: 0 auto 14px; }
.game-takeaway .setup { margin-top: 14px; }
.game-takeaway .ta-setup .ta-cfg { border-top: 2px dashed var(--line); padding-top: 12px; }
.game-takeaway .ta-setup .ta-pick { font-size: 1.25rem; }
.game-takeaway .ta-setup > .btn.primary.big { position: sticky; bottom: 12px; z-index: 3; box-shadow: 0 4px 0 var(--rail-dark), 0 6px 18px rgba(0,0,0,.25); }
.game-takeaway .ta-play { --bh: calc(100dvh - 420px); display: flex; flex-direction: column; align-items: center; gap: 10px; }
.game-takeaway .ta-side { display: contents; }
.game-takeaway .ta-side > *, .game-takeaway .ta-board { width: 100%; max-width: 760px; }
.game-takeaway .turn { margin: 0; order: 1; }
.game-takeaway .ta-status { order: 2; text-align: center; background: #fffaf0; border: 2px solid var(--line); border-radius: 14px; padding: 8px 12px; line-height: 1.3; min-height: 64px;
  display: flex; flex-direction: column; justify-content: center; }
.game-takeaway .ta-status .lm { font-size: .92rem; color: var(--muted); font-weight: 700; }
.game-takeaway .ta-status .ins { font-weight: 800; font-size: 1.08rem; }
.game-takeaway .ta-board { order: 3; display: flex; justify-content: center; }
.game-takeaway .ta-actions { order: 4; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center; min-height: 52px; }
.game-takeaway .ta-actions .btn { min-width: 60px; padding: 8px 14px; }
.game-takeaway .ta-actions .btn.ta-add { min-width: 88px; min-height: 64px; font-size: 1.5rem; border-radius: 16px; box-shadow: 0 4px 0 var(--rail-dark); }
.game-takeaway .ta-tools { order: 5; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; align-items: center; }
.game-takeaway .ta-status .lm .dot { display: inline-block; width: 11px; height: 11px; border-radius: 50%; margin: 0 6px 0 0; vertical-align: 0; }
.game-takeaway .ta-tools .btn { min-height: 44px; padding: 6px 14px; font-size: .95rem; }
.game-takeaway .ta-over { order: 6; }
.game-takeaway .ta-svg { display: block; touch-action: manipulation; height: auto; }
.game-takeaway .ta-hit { cursor: pointer; }
.game-takeaway .ta-lift { transform: translateY(-12px); transition: transform .15s; }
/* race grid */
.game-takeaway .ta-grid { display: grid; gap: 6px; padding: 10px; border-radius: 20px;
  background: linear-gradient(135deg, #c98b4f, #a86a33 55%, #8a5427); box-shadow: inset 0 2px 0 rgba(255,255,255,.25), 0 4px 0 #6e4020; }
.game-takeaway .ta-cell { position: relative; aspect-ratio: 1; min-width: 0; border: 0; border-radius: 10px; padding: 0;
  background: linear-gradient(#fffdf8, #efe5d2); box-shadow: 0 3px 0 #6e4020, inset 0 -2px 0 rgba(0,0,0,.06);
  font-weight: 800; color: #5a3a1c; display: flex; align-items: center; justify-content: center; font-size: clamp(1.25rem, 3.1vw, 1.9rem); font-variant-numeric: tabular-nums; }
.game-takeaway .ta-grid.many .ta-cell { font-size: clamp(.95rem, 2vw, 1.3rem); border-radius: 7px; }
.game-takeaway .ta-cell.cov { background: linear-gradient(color-mix(in srgb, var(--oc) 22%, white), color-mix(in srgb, var(--oc) 34%, white)); color: color-mix(in srgb, var(--oc) 70%, black); }
.game-takeaway .ta-cell.said { background: linear-gradient(color-mix(in srgb, var(--oc) 80%, white), var(--oc)); color: #fff; }
.game-takeaway .ta-cell.goal:not(.said) { background: linear-gradient(#ffe8a3, #f2b632); color: #5a3a00; }
.game-takeaway .ta-cell.td-fx-glow { box-shadow: 0 0 0 4px var(--td-glow), 0 0 18px 4px color-mix(in srgb, var(--td-glow) 60%, transparent); z-index: 1; }
.game-takeaway .ta-cell.can { outline: 4px solid var(--pc); outline-offset: -4px; animation: ta-glow 1.6s ease-in-out infinite; }
@keyframes ta-glow { 50% { outline-color: color-mix(in srgb, var(--pc) 40%, white); } }
.game-takeaway .ta-cell .tr { position: absolute; top: -16px; right: -10px; font-size: clamp(1.7rem, 3.2vw, 2.3rem); line-height: 1; filter: drop-shadow(0 2px 0 rgba(0,0,0,.25)); pointer-events: none; }
.game-takeaway .ta-cell .ta-star { position: absolute; left: 3px; bottom: 1px; font-size: clamp(.7rem, 1.4vw, 1rem); line-height: 1; pointer-events: none; }
.game-takeaway .ta-grid.many .ta-cell .tr { font-size: 1.15rem; top: -10px; right: -7px; }
/* trail of numbers at the end */
.game-takeaway .ta-trail { text-align: left; margin-top: 12px; background: #fffdf8; border: 2px solid var(--line); border-radius: 16px; padding: 10px 14px; }
.game-takeaway .ta-trail h4 { font-size: .85rem; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); margin-bottom: 4px; }
.game-takeaway .ta-trow { display: flex; gap: 8px; align-items: baseline; flex-wrap: wrap; font-variant-numeric: tabular-nums; line-height: 1.5; }
.game-takeaway .ta-trow .dot { width: 12px; height: 12px; flex: none; align-self: center; }
/* clues */
.game-takeaway .ta-over { text-align: center; }
.game-takeaway .ta-over .ta-msg { font-weight: 800; font-size: 1.2rem; margin-bottom: 4px; }
.game-takeaway .ta-clues { text-align: left; margin-top: 12px; display: flex; flex-direction: column; gap: 10px; }
.game-takeaway .ta-clue { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 16px; padding: 12px 14px; }
.game-takeaway .ta-clue h4 { font-size: .85rem; text-transform: uppercase; letter-spacing: .06em; color: #8a6a10; margin-bottom: 4px; }
.game-takeaway .ta-clue.trick { background: #e8f4ef; border: 2px solid #2a9d8f; }
.game-takeaway .ta-clue.trick h4 { color: #1d6f65; }
.game-takeaway .ta-clue p + p { margin-top: 6px; }
.game-takeaway .ta-blocks { margin-top: 8px; display: flex; flex-direction: column; gap: 6px; }
.game-takeaway .ta-brow { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.game-takeaway .ta-bl { font-weight: 800; min-width: 3.2em; }
.game-takeaway .ta-block { --bc: #888; display: inline-flex; height: 30px; align-items: center; justify-content: center; color: #fff; font-weight: 800;
  border-radius: 8px; background: linear-gradient(color-mix(in srgb, var(--bc) 75%, white), var(--bc)); box-shadow: 0 2px 0 color-mix(in srgb, var(--bc) 60%, black); }
.game-takeaway .ta-bcount { display: flex; flex-direction: column; gap: 2px; font-size: .92rem; margin-top: 4px; }
.game-takeaway .ta-bcount i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
@media (orientation: landscape) and (min-width: 960px) {
  .game-takeaway .ta-play { --bh: calc(100dvh - 130px); display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 16px; align-items: start; }
  .game-takeaway .ta-side { display: flex; flex-direction: column; gap: 10px; grid-column: 2; grid-row: 1; }
  .game-takeaway .ta-board { grid-column: 1; grid-row: 1; }
  /* Race to 21 or 30 (3 rows): the board spans the width and the panel sits under it in two columns. */
  .game-takeaway .ta-play.race { --bh: calc(100dvh - 300px); --bw: 1100px; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px 18px; }
  .game-takeaway .ta-play.race .ta-board { grid-column: 1 / -1; grid-row: 1; max-width: none; }
  .game-takeaway .ta-play.race .ta-side { display: contents; }
  .game-takeaway .ta-play.race .ta-side > * { max-width: none; }
  .game-takeaway .ta-play.race .turn { grid-column: 1; grid-row: 2; }
  .game-takeaway .ta-play.race .ta-status { grid-column: 1; grid-row: 3; }
  .game-takeaway .ta-play.race .ta-actions { grid-column: 2; grid-row: 2 / 4; width: auto; align-self: center; flex-wrap: nowrap; }
  .game-takeaway .ta-play.race .ta-actions .btn.ta-add { min-width: 104px; min-height: 84px; font-size: 1.8rem; }
  .game-takeaway .ta-play.race .ta-tools { grid-column: 1 / -1; grid-row: 4; }
  .game-takeaway .ta-play.race .ta-over { grid-column: 1 / -1; grid-row: 5; }
}
@media (max-width: 520px) {
  .game-takeaway .ta-play { --bh: calc(100dvh - 400px); gap: 8px; }
  .game-takeaway .ta-mode { font-size: .9rem; min-height: 80px; }
  .game-takeaway .ta-cell { font-size: 1.05rem; border-radius: 8px; }
  .game-takeaway .ta-grid { gap: 4px; padding: 7px; }
  .game-takeaway .ta-grid.many .ta-cell { font-size: .78rem; border-radius: 5px; }
  .game-takeaway .ta-status { min-height: 56px; padding: 6px 10px; }
  .game-takeaway .ta-status .ins { font-size: 1rem; }
  .game-takeaway .ta-actions .btn.ta-add { min-width: 74px; min-height: 56px; font-size: 1.3rem; }
}
.rd-takeaway { display: block; width: 100%; max-width: 470px; height: auto; margin: 10px auto 14px; }
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-takeaway *, .game-takeaway *::before, .game-takeaway *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
`;

  // ---------- talk-about-it questions: `when` keeps each one to the game and settings it fits ----------
  const DEBRIEF = [
    { q: 'Did you find any key numbers? Say them and explain why they work.', when: (o) => o.mode !== 'nim' },
    { q: 'Who should go first in this game, and why?' },
    { q: 'Was there a moment when you knew you would win or lose? What was the total then?', when: (o) => o.mode === 'race' },
    { q: 'Was there a moment when you knew you would win or lose? How many sticks were left?', when: (o) => o.mode === 'sticks' },
    { q: 'Was there a moment when you knew you would win or lose? What did the rows look like?', when: (o) => o.mode === 'nim' },
    { q: 'Does the trick change if the biggest step is 5 instead of 3? How?', when: (o) => o.mode === 'race' && o.step === 3 },
    { q: 'With bigger steps, how far apart were the key numbers? Why that gap?', when: (o) => o.mode === 'race' && o.step !== 3 },
    { q: 'Does the trick change if you may take 1 to 4 sticks? How?', when: (o) => o.mode === 'sticks' },
    { q: 'Look at the sticks grouped by round. What do you notice about the winner\'s rounds?', when: (o) => o.mode === 'sticks' },
    { q: 'Did anyone leave two rows the same size? What happened next?', when: (o) => o.mode === 'nim' },
    { q: 'Could you explain the trick to someone who has never played?' },
    { q: 'What did the iPad do that you could copy next game?', when: (o) => o.bot },
    { q: 'With three players, did a trick still work? Why or why not?', when: (o) => o.n === 3 },
  ];
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  // ---------- the game ----------
  TD.register({
    id: 'takeaway',
    title: 'Take-Away',
    icon: '🪵',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    skills: ['strategy', 'numbers', 'logic'],
    blurb: 'Race to 21, Matchsticks and Nim. Each game has a hidden winning trick. Can you find it?',
    rules: RULES,
    coach: [
      'Think about the very end. What do you want to leave the other player on their last turn?',
      'Which totals have you said when you won? Do they make a pattern?',
      'If you make this move, what can the other player do next? Check every choice they have.',
      'Is there a number you never want to leave for the other player? Why?',
      'In Nim: can you make two rows the same size?',
      'What did the iPad do last time it won? Can you copy it?',
    ],
    debrief: DEBRIEF.map((x) => x.q),
    logic: { makeEngine },

    mount(root) {
      const { h } = TD;
      const SAVE = 'takeaway:game';
      if (!document.getElementById('css-takeaway')) document.head.appendChild(h('style', { id: 'css-takeaway' }, CSS));

      const cfg = Object.assign({
        mode: 'race', T: 21, step: 3, pile: 20, sticksLastWins: false, heaps: '345', nimMisere: false,
        opp: 'people', level: 'beginner', botFirst: false,
      }, TD.store.get('takeaway:cfg', {}));
      const saveCfg = () => TD.store.set('takeaway:cfg', cfg);
      // Show moves per player: 'all' | 'none' | a player's name. Older versions kept a true/false 'takeaway:show'.
      let hintsFor = TD.store.get('takeaway:hintsFor', null);
      if (hintsFor === null) hintsFor = TD.store.get('takeaway:show', true) ? 'all' : 'none';
      let guideNow = false;
      // Close a running guide or its offer card without marking it seen (core's TD.guideCancel; older cores: Skip).
      const dropGuide = () => { if (TD.guideCancel) { TD.guideCancel(); return; } document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove()); const sk = document.querySelector('.td-guide-skip'); if (sk) sk.click(); };
      let timers = [];
      const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
      const stopTimers = () => { timers.forEach(clearTimeout); timers = []; };

      const MODE_NAMES = { race: 'Race to ', sticks: 'Matchsticks', nim: 'Nim' };
      const modeName = (G) => G.mode === 'race' ? 'Race to ' + G.T : MODE_NAMES[G.mode];

      function heapsFor(key) {
        if (key === '1357') return [1, 3, 5, 7];
        if (key === '123') return [1, 2, 3];
        if (key === 'rand') {
          for (;;) {
            const n = 3 + TD.rand(2), a = Array.from({ length: n }, () => 1 + TD.rand(7));
            if (new Set(a).size > 1 && a.reduce((x, y) => x + y, 0) >= 8) return a;
          }
        }
        return [3, 4, 5];
      }

      // ---------- setup ----------
      function setup() {
        stopTimers();
        dropGuide();
        TD.clear(root);
        const wrap = h('div', { class: 'ta-wrap' });
        root.appendChild(wrap);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && saved.hist) {
          wrap.appendChild(h('div', { class: 'card ta-resume stack' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, modeName(saved) + ': ' + saved.players.map((p) => p.name).join(' vs ') + ', ' + plural(saved.hist.length, 'move') + ' so far.'),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        // One card, in the same order as the other games: who is playing, then the game and its settings, then Start
        // (which stays in reach at the bottom of the screen while the settings are long).
        const box = h('div', { class: 'ta-cfg stack' });
        const seg = (items, cur, onPick) => h('div', { class: 'seg' }, items.map(([v, label]) =>
          h('button', { class: 'seg-btn' + (v === cur ? ' on' : ''), onclick: () => onPick(v) }, label)));
        const drawCfg = () => {
          TD.clear(box);
          box.appendChild(h('h3', { class: 'ta-pick' }, 'Pick a game'));
          box.appendChild(h('div', { class: 'ta-modes' }, [['race', '🏁', 'Race to ' + cfg.T], ['sticks', '🔥', 'Matchsticks'], ['nim', '🪵', 'Nim']].map(([m, e, label]) =>
            h('button', { class: 'ta-mode' + (cfg.mode === m ? ' on' : ''), onclick: () => { cfg.mode = m; saveCfg(); drawCfg(); } },
              h('span', { class: 'e' }, e), label))));
          const set = (k) => (v) => { cfg[k] = v; saveCfg(); drawCfg(); };
          if (cfg.mode === 'race') {
            box.appendChild(h('p', { class: 'muted small' }, 'Start at 0. Take turns adding to the total. Whoever says the goal number wins.'));
            box.appendChild(h('div', null, h('h3', null, 'Goal'), seg([[21, '21'], [30, '30'], [100, '100']], cfg.T, set('T')), h('p', { class: 'muted small mt' }, 'Whoever says this number wins.')));
            box.appendChild(h('div', null, h('h3', null, 'Each turn, add'), seg([[3, '1 to 3'], [5, '1 to 5'], [10, '1 to 10']], cfg.step, set('step')), h('p', { class: 'muted small mt' }, 'The most you may add on one turn.')));
          } else if (cfg.mode === 'sticks') {
            box.appendChild(h('p', { class: 'muted small' }, 'One pile of sticks. Take 1, 2 or 3 on your turn.'));
            box.appendChild(h('div', null, h('h3', null, 'Sticks'), seg([[15, '15'], [20, '20'], [25, '25'], ['r', 'Surprise me']], cfg.pile, set('pile')), h('p', { class: 'muted small mt' }, 'How many sticks are in the pile at the start.')));
            box.appendChild(h('div', null, h('h3', null, 'Whoever takes the last stick'), seg([[false, 'loses'], [true, 'wins']], cfg.sticksLastWins, set('sticksLastWins')), h('p', { class: 'muted small mt' }, '"Loses" is the usual game.')));
          } else {
            box.appendChild(h('p', { class: 'muted small' }, 'Rows of sticks. Take as many as you like from one row.'));
            box.appendChild(h('div', null, h('h3', null, 'Rows'), seg([['345', '3, 4, 5'], ['1357', '1, 3, 5, 7'], ['123', '1, 2, 3'], ['rand', 'Surprise me']], cfg.heaps, set('heaps')), h('p', { class: 'muted small mt' }, 'How many sticks each row starts with. 1, 2, 3 is the easiest.')));
            box.appendChild(h('div', null, h('h3', null, 'Whoever takes the last stick'), seg([[false, 'wins'], [true, 'loses']], cfg.nimMisere, set('nimMisere')), h('p', { class: 'muted small mt' }, '"Wins" is the usual game. "Loses" is harder at the end.')));
          }
          box.appendChild(h('div', null, h('h3', null, 'Play against'),
            seg([['people', 'Each other'], ['ipad', 'The iPad']], cfg.opp, (v) => { cfg.opp = v; saveCfg(); setup(); }),
            h('p', { class: 'muted small mt' }, 'Each other: pass the iPad. The iPad: one player against the iPad.')));
          if (cfg.opp === 'ipad') {
            box.appendChild(h('div', null, h('h3', null, 'iPad level'), seg([['beginner', 'Beginner'], ['expert', 'Expert']], cfg.level, set('level')), h('p', { class: 'muted small mt' }, 'Beginner sometimes slips. Expert never misses a winning move.')));
            box.appendChild(h('div', null, h('h3', null, 'Who goes first'), seg([[false, 'Me'], [true, 'The iPad']], cfg.botFirst, set('botFirst'))));
            box.appendChild(h('p', { class: 'muted small' }, 'The iPad knows the trick. Lose a few games and watch what it does. Then ask for a clue. Keep a grown-up next to you.'));
          } else {
            box.appendChild(h('p', { class: 'muted small' }, 'The tricks are made for 2 players. With 3 players the game still works, but a trick may let you down.'));
          }
        };
        drawCfg();
        const bot = cfg.opp === 'ipad';
        // The tricks are made for two players, so two is the first choice here (a 3 picked before is kept).
        if (!bot && TD.store.get('count:takeaway', null) === null) TD.store.set('count:takeaway', 2);
        const ps0 = TD.playerSetup(wrap, {
          id: bot ? 'takeaway-bot' : 'takeaway', min: bot ? 1 : 2, max: bot ? 1 : 3,
          title: bot ? 'Your name' : "Who's playing?", extra: box,
        }, (ps) => play(newGame(ps, null), true));
        ps0.classList.add('ta-setup');
        ps0.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => { guideNow = true; const st = ps0.querySelector('.btn.primary.big'); if (st) st.click(); } }, '👀 Show me how')));
      }

      function newGame(ps, prev) {
        const c = prev || {
          mode: cfg.mode, T: cfg.T, step: cfg.step, pile: cfg.pile, heapsKey: cfg.heaps, level: cfg.level,
          lastWins: cfg.mode === 'sticks' ? cfg.sticksLastWins : cfg.mode === 'nim' ? !cfg.nimMisere : true,
        };
        const bot = prev ? prev.players.some((p) => p.bot) : cfg.opp === 'ipad';
        const players = prev ? prev.players : bot ? [ps[0], { name: 'iPad', color: BOT_COLOR, index: 1, bot: true }] : ps;
        const G = {
          mode: c.mode, T: c.T, step: c.step, pile: c.pile, heapsKey: c.heapsKey, level: c.level, lastWins: c.lastWins,
          players, hist: [],
          starter: prev ? (prev.starter + 1) % players.length : (bot && cfg.botFirst ? 1 : 0),
        };
        G.start = G.mode === 'sticks' ? (G.pile === 'r' ? 15 + TD.rand(11) : G.pile) : G.mode === 'nim' ? heapsFor(G.heapsKey) : 0;
        return G;
      }

      // ---------- play ----------
      function play(G, fresh) {
        stopTimers();
        dropGuide();
        TD.clear(root);
        const E = makeEngine(G);
        const P = G.players, NP = P.length;
        const botIdx = P.findIndex((p) => p.bot);
        const clone = (x) => Array.isArray(x) ? x.slice() : x;
        let pos = G.hist.reduce((p, m) => E.apply(p, m), clone(G.start));
        let sel = null, thinking = false, undoArm = false, ended = false, guideAsked = false;
        // A move is saved at once, then shown: the train hops along, or the sticks fly to the mover. Input waits
        // until it has finished; Take back and the hint button finish it at once (settle).
        let animating = false, gen = 0;
        const fx = TD.fx;
        const turnOf = (k) => (G.starter + k) % NP;
        const turn = () => turnOf(G.hist.length);
        const over = () => E.done(pos);
        const canAct = () => !over() && !thinking && !animating && !P[turn()].bot;
        const save = () => (over() ? TD.store.del(SAVE) : TD.store.set(SAVE, G));
        // Rings and dots for the player to move? A name nobody here has counts as everyone.
        const showMoves0 = () => hintsFor === 'all' || (hintsFor !== 'none' && (P[turn()].name === hintsFor || !P.some((q) => !q.bot && q.name === hintsFor)));
        let showMoves = showMoves0();
        const nm = (i) => (P[i].bot ? 'The iPad' : P[i].name);

        const banner = TD.turnBanner();
        const status = h('div', { class: 'ta-status' });
        const board = h('div', { class: 'ta-board' });
        const actions = h('div', { class: 'ta-actions' });
        const tools = h('div', { class: 'ta-tools' });
        const overBox = h('div', { class: 'ta-over hidden' });
        const raceWide = G.mode === 'race' && G.T <= 30; // 3 rows: in iPad landscape the board spans the width
        root.appendChild(h('div', { class: 'ta-play' + (raceWide ? ' race' : '') }, board, h('div', { class: 'ta-side' }, banner, status, actions, tools, overBox)));

        function move(m) {
          if (over() || animating || !E.legal(pos, m)) return;
          const before = clone(pos);
          const taken = G.mode === 'race' ? [] : takenSticks(m, before);
          G.hist.push(m);
          pos = E.apply(pos, m);
          sel = null; undoArm = false;
          save();
          const my = ++gen;
          animating = true;
          // If animation frames stall (Low Power Mode, a half-hidden tab), finish the move anyway, so the next turn
          // and the end card never wait on a tween.
          later(() => { if (my === gen && animating) settle(); }, 1300);
          let shown;
          if (G.mode === 'race') { paint(); shown = hopTrain(before, m.n); } else { paintStatus(); paintActions(); paintTools(); shown = flySticks(taken); }
          shown.then(() => { if (my === gen) moved(); });
        }
        // After a move has been shown: the next turn, or the end.
        function moved() {
          animating = false;
          if (over()) { finish(); return; }
          paint();
          maybeBot();
        }
        // Finish a move that is still being shown, at once (before Take back or a repaint).
        function settle() {
          if (!animating) return;
          gen++;
          fx.skip();
          moved();
        }
        function maybeBot() {
          if (botIdx < 0 || turn() !== botIdx || over()) return;
          thinking = true;
          paint();
          later(() => { thinking = false; if (turn() === botIdx && !over() && !animating) move(E.botMove(pos, G.level)); else paint(); }, 1100);
        }
        // The 🚂 hops from the old total through each number it covers (about 0.6 s in all).
        function hopTrain(from, n) {
          const train = board.querySelector('.ta-cell .tr');
          const cells = Array.from(board.querySelectorAll('.ta-cell'));
          if (!train || fx.still()) return Promise.resolve();
          TD.sound('slide');
          const home = fx.where(train), here = fx.where(cells[pos - 1]);
          const off = { x: home.x - here.x, y: home.y - here.y };
          const spot = (k) => {
            if (k > 0) { const c = fx.where(cells[k - 1]); return { x: c.x + off.x, y: c.y + off.y }; }
            const c = fx.where(cells[0]), w = cells[0].getBoundingClientRect().width;
            return { x: c.x + off.x - w, y: c.y + off.y };
          };
          const per = Math.max(0.12, Math.min(0.22, 0.6 / n));
          const steps = [];
          for (let k = from + 1; k <= from + n; k++) {
            steps.push(() => Promise.all([
              fx.arc(train, spot(k - 1), spot(k), { height: 16, duration: per, scale: 1.12 }),
              fx.wait(per * 700).then(() => fx.pop(cells[k - 1], { scale: 1.07 })),
            ]));
          }
          return fx.sequence(steps);
        }
        // The SVG sticks a move takes, from the end of the row inward.
        function takenSticks(m, before) {
          const svg = board.querySelector('svg');
          if (!svg) return [];
          const out = [];
          if (G.mode === 'sticks') for (let i = before - 1; i >= before - m.n; i--) out.push(svg.querySelector(`g[data-i="${i}"]`));
          else for (let j = before[m.h] - 1; j >= before[m.h] - m.n; j--) out.push(svg.querySelector(`g[data-r="${m.h}"][data-j="${j}"]`));
          return out.filter(Boolean);
        }
        // Taken sticks fly to the mover's dot in the status line, a little apart (about 0.6 s in all).
        function flySticks(els) {
          if (!els.length) return Promise.resolve();
          const to = status.querySelector('.lm .dot') || status;
          const gap = els.length > 4 ? 40 : 60;
          TD.sound('pick');
          els.forEach((el) => el.querySelectorAll('.ta-ring').forEach((r) => r.remove()));
          return Promise.all(els.map((el, i) => fx.wait(i * gap).then(() => fx.capture(el, to, { sound: i === els.length - 1 ? 'capture' : null }))));
        }
        // Not allowed: the thing shakes and the status line says why.
        function nope(el, why) {
          fx.shake(el);
          TD.sound('nope');
          const ins = status.querySelector('.ins');
          if (ins) ins.textContent = why;
        }

        function lastText() {
          const k = G.hist.length - 1;
          if (k < 0) return '';
          const m = G.hist[k], who = P[turnOf(k)].bot ? 'The iPad' : P[turnOf(k)].name;
          if (G.mode === 'race') {
            const tot = G.hist.reduce((a, x) => a + x.n, 0);
            return `${who} added ${m.n} and said ${tot}.`;
          }
          if (G.mode === 'sticks') return `${who} took ${m.n} ${m.n === 1 ? 'stick' : 'sticks'}.`;
          return `${who} took ${m.n} from row ${LET[m.h]}.`;
        }
        function winnersNow() {
          const mover = turnOf(G.hist.length - 1);
          return E.lastWins ? [mover] : P.map((_, i) => i).filter((i) => i !== mover);
        }
        function overText() {
          const mover = turnOf(G.hist.length - 1), name = P[mover].bot ? 'The iPad' : P[mover].name;
          const ws = winnersNow().map((i) => P[i].bot ? 'the iPad' : P[i].name);
          const wtxt = ws.length > 1 ? ws.join(' and ') + ' win' : ws[0].replace(/^the/, 'The') + ' wins';
          if (G.mode === 'race') return `${name} said ${G.T}. ${wtxt}.`;
          return E.lastWins ? `${name} took the last stick. ${wtxt}.` : `${name} took the last stick, so ${name === 'The iPad' ? 'the iPad' : name} loses. ${wtxt}.`;
        }

        function paintStatus() {
          TD.clear(status);
          if (over()) { status.appendChild(h('div', { class: 'ins' }, overText())); return; }
          const lm = lastText();
          let ins;
          if (thinking) ins = 'The iPad is thinking…';
          else if (G.mode === 'race') {
            const mx = Math.min(G.step, G.T - pos);
            const btns = mx === 1 ? '+1' : mx === 2 ? '+1 or +2' : mx === 3 ? '+1, +2 or +3' : '+1 to +' + mx;
            ins = `🚂 The total is ${pos}. Tap ${btns}, then say the new total.`;
          } else if (G.mode === 'sticks') {
            const opts = pos === 1 ? 'Take 1' : pos === 2 ? 'Take 1 or Take 2' : 'Take 1, 2 or 3';
            ins = sel ? `Take ${sel.n}? Tap the stick again, or tap Take ${sel.n}.` : `${pos} 🔥 ${pos === 1 ? 'stick' : 'sticks'} left. Tap ${opts}.`;
            if (pos <= 4 && !sel) ins += G.lastWins ? ' The last stick wins.' : ' The last stick loses.';
          } else {
            ins = sel ? `Take ${sel.n} from row ${LET[sel.h]}? Tap Take, or tap the stick again.` : 'Tap a stick in one row. You take it and every stick to its right.';
          }
          if (lm) status.appendChild(h('div', { class: 'lm' }, h('span', { class: 'dot', style: 'background:' + P[turnOf(G.hist.length - 1)].color }), lm));
          status.appendChild(h('div', { class: 'ins' }, ins));
        }

        // ----- boards -----
        function boardRace() {
          const T = G.T, cols = T <= 21 ? 7 : 10, rows = Math.ceil(T / cols);
          const pc = P[turn()].color;
          const grid = h('div', {
            class: 'ta-grid' + (T > 30 ? ' many' : ''),
            style: `--pc:${pc};grid-template-columns:repeat(${cols},1fr);width:min(100%, var(--bw, 720px), calc(var(--bh) * ${(cols / rows).toFixed(3)}))`,
          });
          const own = Array(T + 1).fill(-1), said = Array(T + 1).fill(false);
          // Key numbers marked with a star, only after the family asked for it under the whole trick.
          const kStep = G.step + 1;
          const starOn = !!TD.store.get(`takeaway:stars:race-${T}-${G.step}`, false);
          const isKey = (i) => starOn && i % kStep === T % kStep;
          let t = 0;
          G.hist.forEach((m, k) => { for (let i = t + 1; i <= t + m.n; i++) own[i] = turnOf(k); t += m.n; said[t] = true; });
          for (let i = 1; i <= T; i++) {
            const can = canAct() && i > pos && i - pos <= G.step;
            const cls = ['ta-cell'];
            if (own[i] >= 0) cls.push(said[i] ? 'said' : 'cov');
            if (i === T) cls.push('goal');
            if (can && showMoves) cls.push('can');
            const cell = h('button', {
              class: cls.join(' '), style: own[i] >= 0 ? '--oc:' + P[own[i]].color : null,
              'aria-label': String(i), onclick: () => {
                if (!canAct()) return;
                if (can) { move({ n: i - pos }); return; }
                const mx = Math.min(G.step, T - pos);
                nope(cell, i <= pos ? i + ' is already said. Add 1 to ' + mx + ': tap ' + (pos + 1) + (mx > 1 ? ' to ' + (pos + mx) : '') + '.'
                  : i + ' is too far. You may add 1 to ' + mx + ', up to ' + (pos + mx) + '.');
              },
            }, i === T && own[i] < 0 ? '🏁' : String(i));
            if (i === pos) cell.appendChild(h('span', { class: 'tr' }, '🚂'));
            if (isKey(i)) cell.appendChild(h('span', { class: 'ta-star', 'aria-hidden': 'true' }, '⭐'));
            grid.appendChild(cell);
          }
          return grid;
        }

        function svgBox(W, H, inner) {
          const svg = document.createElementNS(NS, 'svg');
          svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
          svg.setAttribute('class', 'ta-svg');
          svg.style.width = `min(100%, 720px, calc(var(--bh) * ${(W / H).toFixed(3)}))`;
          svg.innerHTML = defsStr('ta') + trayStr(W, H, 'ta') + inner;
          return svg;
        }
        function hitRect(svg, x, y, w, hh, fn, data) {
          const r = document.createElementNS(NS, 'rect');
          if (data) Object.keys(data).forEach((k) => r.setAttribute('data-' + k, data[k]));
          r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', hh);
          r.setAttribute('fill', 'transparent'); r.setAttribute('class', 'ta-hit');
          r.addEventListener('click', fn);
          svg.appendChild(r);
        }

        function boardSticks() {
          if (over()) return sticksByRound();
          const N = G.start, cols = N <= 13 ? N : Math.ceil(N / 2), rows = N <= 13 ? 1 : 2;
          const SP = 40, L = 96, CW = 108, W = cols * SP + 44 + CW, H = rows * 128 + 32;
          const last = G.hist.length ? G.hist[G.hist.length - 1].n : 0;
          const ring = canAct() && showMoves ? P[turn()].color : null;
          const xy = (i) => [22 + SP / 2 + (i % cols) * SP, 26 + Math.floor(i / cols) * 128];
          let inner = '';
          for (let i = 0; i < N; i++) {
            const [x, y] = xy(i);
            if (i >= pos) { if (i < pos + last) inner += stickStr(x, y, L, { ghost: true }); continue; }
            const pick = sel && i >= pos - sel.n;
            const can = i >= pos - 3;
            inner += stickStr(x, y, L, { cls: pick ? 'ta-lift' : '', ring: pick ? '#f2b632' : can ? ring : null, attr: ` data-i="${i}"` });
          }
          // How many are left, large at the tray's edge, so nobody has to count up to 25 sticks every turn.
          const cx = W - 14 - CW / 2;
          inner += `<line x1="${W - 14 - CW}" y1="26" x2="${W - 14 - CW}" y2="${H - 26}" stroke="#ffffff" stroke-opacity=".25" stroke-width="2" stroke-dasharray="6 6"/>` +
            `<text class="ta-left-n" x="${cx}" y="${H / 2 + 14}" text-anchor="middle" font-size="64" font-weight="800" fill="#fffdf8">${pos}</text>` +
            `<text x="${cx}" y="${H / 2 + 42}" text-anchor="middle" font-size="19" font-weight="800" fill="#e9f3f5">left</text>`;
          const svg = svgBox(W, H, inner);
          for (let i = 0; i < pos; i++) {
            const [x, y] = xy(i), n = pos - i;
            hitRect(svg, x - SP / 2, y - 12, SP, L + 24, () => {
              if (!canAct()) return;
              if (n > 3) { nope(svg.querySelector(`g[data-i="${i}"]`), 'You may take 1, 2 or 3 sticks. Tap one of the last 3.'); return; }
              if (sel && sel.n === n) move({ n }); else { sel = { n }; TD.sound('tap'); paint(); }
            });
          }
          return svg;
        }

        // Matchsticks, at the end: every stick again, coloured by who took it, one group per round. A round ends with
        // the winner's move (2 players), so when the winner used the trick, each full round adds up to 4.
        function sticksByRound() {
          const ws = winnersNow();
          const closer = NP === 2 && ws.length === 1 ? ws[0] : -1;
          const groups = [];
          let cur = [];
          G.hist.forEach((m, k) => {
            const who = turnOf(k);
            cur.push({ who, n: m.n });
            const close = closer >= 0 ? who === closer : (k + 1) % NP === 0;
            if (close) { groups.push(cur); cur = []; }
          });
          if (cur.length) groups.push(cur);
          const SP = 24, L = 74, GAP = 26, LINE = 640, RH = L + 58;
          const place = [];
          let x = 0, line = 0;
          groups.forEach((g) => {
            const n = g.reduce((a, t) => a + t.n, 0);
            const label = g.length > 1 ? g.map((t) => t.n).join(' + ') + ' = ' + n : String(n);
            const w = Math.max(n * SP, label.length * 9 + 6);
            if (x && x + w > LINE) { x = 0; line++; }
            place.push({ g, x, line, w, label });
            x += w + GAP;
          });
          const lines = line + 1;
          const W = Math.max(...place.map((q) => q.x + q.w)) + 64, H = lines * RH + 70;
          let inner = `<text x="32" y="46" font-size="16" font-weight="800" fill="#e9f3f5">Who took each stick, one round per group</text>`;
          place.forEach((q) => {
            let sx = 32 + q.x + (q.w - q.g.reduce((a, t) => a + t.n, 0) * SP) / 2 + SP / 2;
            const y = 62 + q.line * RH;
            q.g.forEach((t) => { for (let j = 0; j < t.n; j++) { inner += stickStr(sx, y, L, { tint: P[t.who].color }); sx += SP; } });
            inner += `<text x="${32 + q.x + q.w / 2}" y="${y + L + 30}" text-anchor="middle" font-size="16" font-weight="800" fill="#fffdf8">${q.label}</text>`;
          });
          return svgBox(W, H, inner);
        }

        function boardNim() {
          const H0 = G.start, maxS = Math.max(...H0), RH = 96, SP = 48, L = 74;
          const W = 100 + maxS * SP + 20, H = H0.length * RH + 36;
          const lm = G.hist.length ? G.hist[G.hist.length - 1] : null;
          const ring = canAct() && showMoves ? P[turn()].color : null;
          let inner = '';
          H0.forEach((_, r) => {
            const y = 26 + r * RH, size = pos[r];
            inner += `<circle cx="52" cy="${y + 38}" r="21" fill="#fffdf8" stroke="#d8ccb6" stroke-width="2"/>` +
              `<text x="52" y="${y + 45}" text-anchor="middle" font-size="20" font-weight="800" fill="#23303a">${LET[r]}</text>` +
              `<text x="52" y="${y + 80}" text-anchor="middle" font-size="15" font-weight="800" fill="#e9f3f5">${size}</text>`;
            for (let j = 0; j < H0[r]; j++) {
              const x = 108 + j * SP;
              if (j >= size) {
                if (lm && lm.h === r && j < size + lm.n) inner += stickStr(x, y, L, { ghost: true });
                continue;
              }
              const pick = sel && sel.h === r && j >= size - sel.n;
              inner += stickStr(x, y, L, { cls: pick ? 'ta-lift' : '', ring: pick ? '#f2b632' : ring, soft: !pick, attr: ` data-r="${r}" data-j="${j}"` });
            }
          });
          const svg = svgBox(W, H, inner);
          H0.forEach((_, r) => {
            const y = 26 + r * RH, size = pos[r];
            for (let j = 0; j < size; j++) {
              const x = 108 + j * SP, n = size - j;
              hitRect(svg, x - SP / 2, y - 10, SP, RH - 4, () => {
                if (!canAct()) return;
                if (sel && sel.h === r && sel.n === n) move({ h: r, n }); else { sel = { h: r, n }; TD.sound('tap'); paint(); }
              }, { r, n });
            }
          });
          return svg;
        }

        function paintActions() {
          TD.clear(actions);
          actions.classList.toggle('hidden', over());
          if (over()) return;
          const ok = canAct();
          if (G.mode === 'race') {
            for (let n = 1; n <= G.step; n++) {
              actions.appendChild(h('button', { class: 'btn primary ta-add', disabled: !ok || pos + n > G.T, onclick: () => move({ n }) }, '+' + n));
            }
          } else if (G.mode === 'sticks') {
            for (let n = 1; n <= 3; n++) {
              actions.appendChild(h('button', {
                class: 'btn ' + (sel && sel.n === n ? 'sun' : 'primary'), disabled: !ok || n > pos, onclick: () => move({ n }),
              }, 'Take ' + n));
            }
          } else if (sel && ok) {
            actions.appendChild(h('button', { class: 'btn sun', onclick: () => move(sel) }, `Take ${sel.n} from row ${LET[sel.h]}`));
            actions.appendChild(h('button', { class: 'btn ghost', onclick: () => { sel = null; paint(); } }, 'Cancel'));
          } else {
            actions.appendChild(h('span', { class: 'muted small' }, ok ? 'Tap a stick to choose.' : ''));
          }
        }

        // The tool buttons are made once and only updated: a tap that lands while a move finishes (and the board
        // repaints) still reaches the same button.
        const tbBtn = h('button', { class: 'btn ghost', onclick: () => { settle(); if (over()) return; undoArm = true; paint(); } }, '↶ Take back');
        const showBtn = h('button', { class: 'btn ghost', onclick: () => {
          settle();
          const opts = ['all', ...P.filter((q) => !q.bot).map((q) => q.name), 'none']; // everyone → each player → nobody
          const k = opts.indexOf(hintsFor); hintsFor = opts[(k < 0 ? 0 : k + 1) % opts.length]; TD.store.set('takeaway:hintsFor', hintsFor); paint();
        } });
        const askEl = h('b', { class: 'ta-ask' }, 'Take back the last move?');
        const yesBtn = h('button', { class: 'btn sun', onclick: () => {
          settle();
          if (over()) return;
          undoArm = false;
          stopTimers(); thinking = false;
          G.hist.pop();
          while (botIdx >= 0 && G.hist.length && turn() === botIdx) G.hist.pop();
          pos = G.hist.reduce((p, m) => E.apply(p, m), clone(G.start));
          sel = null;
          save(); paint(); maybeBot();
        } }, 'Yes, take it back');
        const noBtn = h('button', { class: 'btn ghost', onclick: () => { undoArm = false; paint(); } }, 'No');
        function paintTools() {
          const want = over() ? [] : undoArm ? [askEl, yesBtn, noBtn] : [tbBtn, showBtn];
          if (want.length !== tools.children.length || want.some((el, i) => tools.children[i] !== el)) { TD.clear(tools); want.forEach((el) => tools.appendChild(el)); }
          const humanMoves = G.hist.some((_, k) => !P[turnOf(k)].bot);
          tbBtn.disabled = !humanMoves || thinking;
          showBtn.textContent = 'Show moves for: ' + (hintsFor === 'all' ? 'everyone' : hintsFor === 'none' ? 'nobody' : hintsFor);
        }

        function paint() {
          const p = P[turn()];
          showMoves = showMoves0();
          if (over()) {
            const ws = winnersNow();
            banner.set(ws.length === 1 ? P[ws[0]] : null, ws.length === 1 ? (P[ws[0]].bot ? 'The iPad wins' : P[ws[0]].name + ' wins') : 'Game over');
          } else banner.set(p, p.bot ? "The iPad's turn" : p.name + "'s turn");
          paintStatus();
          TD.clear(board);
          board.appendChild(G.mode === 'race' ? boardRace() : G.mode === 'sticks' ? boardSticks() : boardNim());
          paintActions();
          paintTools();
          maybeGuide();
        }

        // The numbers each player said (Race) or left behind (sticks), in order. This is the raw data for
        // spotting the key numbers; it does not say which ones they are.
        function trailBox() {
          const rows = P.map(() => []);
          let q = clone(G.start);
          G.hist.forEach((m, k) => { q = E.apply(q, m); rows[turnOf(k)].push(Array.isArray(q) ? q.join(' ') : String(q)); });
          return h('div', { class: 'ta-trail' },
            h('h4', null, G.mode === 'race' ? 'Totals each player said' : G.mode === 'nim' ? 'Rows each player left (A B C…)' : 'Sticks each player left'),
            P.map((p, i) => h('div', { class: 'ta-trow' }, h('span', { class: 'dot', style: 'background:' + p.color }),
              h('b', null, (p.bot ? 'iPad' : p.name) + ':'), h('span', null, rows[i].join(G.mode === 'nim' ? '  →  ' : ', ') || 'no moves'))),
            h('p', { class: 'small muted' }, 'Look at the winner’s numbers. Do you see a pattern? Write them down and test your idea next game.'));
        }

        function finish() {
          if (ended) return;
          ended = true;
          TD.store.del(SAVE);
          paint();
          const ws = winnersNow();
          const botWon = ws.length === 1 && P[ws[0]].bot;
          TD.clear(overBox);
          overBox.classList.remove('hidden');
          if (botWon) overBox.appendChild(h('div', { class: 'ta-msg' }, 'The iPad won this time. Each loss shows you a bit more of the trick.'));
          overBox.appendChild(h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => play(newGame(null, G)) }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: setup }, 'Change game')));
          overBox.appendChild(trailBox());
          overBox.appendChild(clueBox(G, () => { if (G.mode === 'race') { TD.clear(board); board.appendChild(boardRace()); } }));
          const col = ws.length === 1 ? P[ws[0]].color : '#b9860f';
          const title = botWon ? 'The iPad wins' : ws.map((i) => P[i].name).join(' and ') + (ws.length > 1 ? ' win' : ' wins');
          // The win shows on the board first: Race lights up the totals the winner said; the sticks games give a
          // small burst in the winner's colour. Then the end card.
          if (G.mode === 'race' && ws.length === 1) {
            const said = [];
            let t = 0;
            G.hist.forEach((m, k) => { t += m.n; if (turnOf(k) === ws[0]) said.push(board.querySelectorAll('.ta-cell')[t - 1]); });
            fx.glowLine(said.slice(-6), col, { gap: 0.08, sound: 'chime' });
            fx.burst(said[said.length - 1], col);
          } else {
            TD.sound('chime');
            fx.burst(board, col, { n: 14, spread: 70 });
          }
          const o = { mode: G.mode, step: G.step, bot: botIdx >= 0, n: NP };
          const own = DEBRIEF.filter((x) => !x.when || x.when(o)).map((x) => x.q);
          later(() => TD.gameOver({ title, sub: botWon ? 'Tap "Want a clue?" under the board when you are ready.' : overText(), color: col,
            winner: ws.length === 1 ? P[ws[0]] : ws.map((i) => P[i]), players: P,
            questions: TD.shuffle(own).concat(TD.shuffle(TD.DEBRIEF || [])) }), fx.still() ? 0 : 900);
        }

        // Guided first turn: one real move, then the rule that decides the game. Starts on the first human turn.
        const guideSteps = () => {
          const lw = E.lastWins ? 'wins' : 'loses';
          const after = { next: true, get text() { return (canAct() ? P[turn()].name + ', your go.' : 'Now the iPad plays. Then it is your go.') + ' Keep taking turns.'; } };
          if (G.mode === 'race') return [
            { target: () => actions.querySelector('.ta-add:nth-child(2)'), text: 'Tap +2. You add 2 to the total, and say it out loud.' },
            { target: () => board, next: true, get text() { return 'The 🚂 moved to ' + G.hist.reduce((a, x) => a + x.n, 0) + '. Whoever says ' + G.T + ' wins.'; } },
            after];
          if (G.mode === 'sticks') return [
            { target: () => [...actions.querySelectorAll('.btn')].find((b) => /Take 1/.test(b.textContent)), text: 'Tap Take 1. You take 1 stick from the pile.' },
            { target: () => board, next: true, get text() { return pos + ' 🔥 sticks left. You may take 1, 2 or 3. Whoever takes the last stick ' + lw + '.'; } },
            after];
          const row = () => Math.max(0, pos.findIndex((x) => x > 0));
          return [
            { target: () => board.querySelector(`.ta-hit[data-r="${row()}"][data-n="1"]`), get text() { return 'Tap the last stick in row ' + LET[row()] + '.'; } },
            { target: () => actions.querySelector('.btn.sun'), get text() { return 'Tap Take to take it. You may take as many as you like, but from one row only.'; } },
            { target: () => board, next: true, text: 'Whoever takes the very last stick ' + lw + '.' },
            after];
        };
        function maybeGuide() {
          if (guideAsked || !fresh || !canAct() || G.hist.length > 1) return;
          guideAsked = true;
          const run = () => TD.guide(guideSteps(), { id: 'takeaway' });
          if (guideNow) { guideNow = false; run(); } else TD.offerGuide('takeaway', run);
        }

        paint();
        if (over()) finish(); else maybeBot();
        if (!fresh) guideNow = false;
      }

      function clueBox(G, onStars) {
        const info = cluesFor(G);
        const KEY = 'takeaway:clue:' + info.key;
        const st = TD.store.get(KEY, { n: 0, trick: false });
        const box = h('div', { class: 'ta-clues' });
        let arm = false;
        const draw = () => {
          TD.clear(box);
          if (st.n > 0 && info.intro) box.appendChild(h('div', { html: info.intro }));
          for (let i = 0; i < Math.min(st.n, info.list.length); i++) {
            box.appendChild(h('div', { class: 'ta-clue' }, h('h4', null, 'Clue ' + (i + 1) + ' of ' + info.list.length), h('div', { html: info.list[i] })));
          }
          if (st.trick) {
            const tk = h('div', { class: 'ta-clue trick' }, h('h4', null, 'The whole trick'), h('div', { html: info.trick }));
            // Race only: put a small star on the key numbers, so the next game can test the trick on the board.
            if (G.mode === 'race') {
              const SK = 'takeaway:stars:' + info.key, on = !!TD.store.get(SK, false);
              tk.appendChild(h('div', { class: 'row mt' }, h('button', { class: 'btn ghost', onclick: () => { TD.store.set(SK, !on); draw(); if (onStars) onStars(); } },
                on ? 'Take the ⭐ off the key numbers' : '⭐ Mark the key numbers on the board')));
            }
            box.appendChild(tk);
          }
          const row = h('div', { class: 'row center' });
          if (st.n < info.list.length) {
            row.appendChild(h('button', { class: 'btn sun', onclick: () => { st.n++; TD.store.set(KEY, st); draw(); } }, st.n ? 'Another clue' : 'Want a clue?'));
          } else if (!st.trick) {
            if (!arm) row.appendChild(h('button', { class: 'btn ghost', onclick: () => { arm = true; draw(); } }, 'Show me the whole trick'));
            else {
              box.appendChild(h('p', { class: 'center small' }, 'Are you sure? Finding it yourself is the best part. Try one more game with the clues first.'));
              row.appendChild(h('button', { class: 'btn sun', onclick: () => { st.trick = true; TD.store.set(KEY, st); draw(); } }, 'Yes, show me the trick'));
              row.appendChild(h('button', { class: 'btn ghost', onclick: () => { arm = false; draw(); } }, 'Not yet'));
            }
          }
          if (st.n > 0) row.appendChild(h('button', { class: 'btn ghost', onclick: () => { st.n = 0; st.trick = false; TD.store.set(KEY, st); draw(); } }, 'Hide clues'));
          box.appendChild(row);
        };
        draw();
        return box;
      }

      setup();
      return () => { stopTimers(); dropGuide(); };
    },
  });
})();
