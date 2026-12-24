// games/digitdash.js — Digit Dash: place-value strategy. 2–3 players, pass the iPad (or play on paper).
// Each round has a goal and a row of boxes. The iPad spins digits 0–9 one at a time; every player puts
// each digit in one of their empty boxes. Digits never move. Afterwards the iPad shows the best
// possible placement for that sequence of digits, worked out exactly.
(function () {
  'use strict';

  // ---------- goals ----------
  const MINUS = '−';
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const numOf = (d, i, j) => { let v = 0; for (let k = i; k < j; k++) v = v * 10 + d[k]; return v; };
  const strOf = (d, i, j) => d.slice(i, j).join('');
  const sgn = (v) => (v < 0 ? MINUS + Math.abs(v) : String(v));
  const away = (off, target) => (off === 0 ? 'exactly ' + target : off + ' away from ' + target);

  // Each goal: n boxes (not counting the reject box), a template, and ev(digits) -> { bad: [num, den], line }.
  // "bad" is an exact fraction: lower is better. den 0 means "no answer" (worst).
  const GOALS = {
    big4: {
      pv: true, // R6: Th H T O labels above the boxes
      short: 'Biggest 4-digit number.',
      level: 'medium', icon: '⬆️', title: 'Biggest number', n: 4, tpl: [[0, 1, 2, 3]],
      text: 'Make the biggest 4-digit number you can.',
      hint: 'Say the first digit is a 6. Is 6 big enough for the first box, or could a bigger digit still come?',
      ev: (d) => { const v = numOf(d, 0, 4); return { bad: [-v, 1], line: strOf(d, 0, 4) + (d[0] === 0 ? ' (that is ' + v + ')' : '') }; },
    },
    small4: {
      pv: true, // R6: Th H T O labels above the boxes
      short: 'Smallest number. A 0 first is allowed.',
      level: 'medium', icon: '⬇️', title: 'Smallest number', n: 4, tpl: [[0, 1, 2, 3]],
      text: 'Make the smallest number you can with 4 boxes. A 0 in the first box is allowed.',
      hint: 'Where should a 0 go? Where should a 9 go? What about a 5?',
      ev: (d) => { const v = numOf(d, 0, 4); return { bad: [v, 1], line: strOf(d, 0, 4) + (d[0] === 0 ? ' (that is ' + v + ')' : '') }; },
    },
    sum3: {
      pv: true, // R6: Th H T O labels above the boxes
      short: 'Two 3-digit numbers. Biggest total.',
      level: 'medium', icon: '➕', title: 'Biggest sum', n: 6, tpl: [[0, 1, 2], '+', [3, 4, 5]],
      text: 'Make two 3-digit numbers. Their total should be as big as you can make it.',
      hint: 'There are two hundreds boxes now. Does it matter which number a big digit goes in?',
      ev: (d) => { const a = numOf(d, 0, 3), b = numOf(d, 3, 6), v = a + b; return { bad: [-v, 1], line: strOf(d, 0, 3) + ' + ' + strOf(d, 3, 6) + ' = ' + v }; },
    },
    close500: {
      pv: true, // R6: Th H T O labels above the boxes
      short: 'A 3-digit number closest to 500.',
      level: 'medium', icon: '🎯', title: 'Close to 500', n: 3, tpl: [[0, 1, 2], '≈ 500'],
      text: 'Make a 3-digit number as close to 500 as you can. Just above or just below both count.',
      hint: 'Which digits are good for the first box? What do you want in the tens box if you start with a 4? With a 5?',
      ev: (d) => { const v = numOf(d, 0, 3), off = Math.abs(v - 500); return { bad: [off, 1], line: strOf(d, 0, 3) + ' is ' + away(off, 500) }; },
    },
    prod2: {
      pv: true, // R6: Th H T O labels above the boxes
      short: '2-digit × 2-digit. Biggest answer.',
      level: 'advanced', icon: '✖️', title: 'Biggest product', n: 4, tpl: [[0, 1], '×', [2, 3]],
      text: 'Make two 2-digit numbers. Multiply them. The answer should be as big as you can make it.',
      hint: 'Say the two tens boxes hold the two biggest digits. Where should the next digit go: with the bigger tens digit or the smaller one?',
      ev: (d) => { const a = numOf(d, 0, 2), b = numOf(d, 2, 4), v = a * b; return { bad: [-v, 1], line: strOf(d, 0, 2) + ' × ' + strOf(d, 2, 4) + ' = ' + v }; },
    },
    frac1: {
      short: 'One box over two boxes. Closest to 1.',
      level: 'advanced', icon: '½', title: 'Close to 1', n: 3, tpl: [{ frac: [[0], [1, 2]] }, '≈ 1'],
      text: 'Make a fraction: one box on top, two boxes below. Get it as close to 1 as you can. A 0 in the first bottom box is allowed: 7 over 07 is 7/7.',
      hint: 'A fraction is 1 when the top and bottom are equal. What must the first bottom box be for that to happen?',
      ev: (d) => {
        const top = d[0], bot = numOf(d, 1, 3), f = d[0] + '/' + strOf(d, 1, 3);
        if (bot === 0) return { bad: [1, 0], line: f + ': you cannot divide by 0, so no answer' };
        const off = Math.abs(top - bot), g = gcd(off, bot) || 1;
        const offS = off === 0 ? '' : (bot / g === 1 ? String(off / g) : off / g + '/' + bot / g);
        return { bad: [off, bot], line: f + (off === 0 ? ' is exactly 1' : ' is ' + offS + ' away from 1') };
      },
    },
    dec3: {
      short: 'Biggest decimal 0.□□□',
      level: 'advanced', icon: '🔹', title: 'Biggest decimal', n: 3, tpl: ['0.', [0, 1, 2]],
      text: 'Make the biggest decimal you can: 0 point, then three digits.',
      hint: 'Which box is worth the most: tenths, hundredths or thousandths?',
      ev: (d) => { const v = numOf(d, 0, 3); return { bad: [-v, 1], line: '0.' + strOf(d, 0, 3) }; },
    },
    diff1000: {
      pv: true, // R6: Th H T O labels above the boxes
      short: '4-digit minus 3-digit. Closest to 1000.',
      level: 'advanced', icon: '➖', title: 'Difference of 1000', n: 7, tpl: [[0, 1, 2, 3], MINUS, [4, 5, 6], '≈ 1000'],
      text: 'Make a 4-box number and take away a 3-box number. Get the answer as close to 1000 as you can. A 0 in a first box is allowed.',
      hint: 'If the top number starts with 1, what must the bottom number be close to? What if it starts with 2?',
      ev: (d) => {
        const a = numOf(d, 0, 4), b = numOf(d, 4, 7), v = a - b, off = Math.abs(v - 1000);
        return { bad: [off, 1], line: strOf(d, 0, 4) + ' ' + MINUS + ' ' + strOf(d, 4, 7) + ' = ' + sgn(v) + ', ' + away(off, 1000) };
      },
    },
  };
  const ORDER = { medium: ['big4', 'small4', 'sum3', 'close500'], advanced: ['prod2', 'frac1', 'dec3', 'diff1000'] };

  // Compare two "bad" fractions exactly. Negative: a is better.
  function cmp(a, b) {
    if (a[1] === 0 || b[1] === 0) return (a[1] === 0 ? 1 : 0) - (b[1] === 0 ? 1 : 0);
    return Math.sign(a[0] * b[1] - b[0] * a[1]);
  }
  const evaluate = (id, slots) => GOALS[id].ev(slots.slice(0, GOALS[id].n));
  // R6: how far an answer is from the best one, in the goal's own words (", 225 less than the best"). '' when equal.
  function gapText(id, bad, best) {
    if (!bad || !best || bad[1] !== 1 || best[1] !== 1) return '';
    const d = bad[0] - best[0];
    if (d <= 0) return '';
    if (id === 'small4') return ', ' + d + ' more than the best';
    if (id === 'close500') return ', ' + d + ' further from 500 than the best';
    if (id === 'diff1000') return ', ' + d + ' further from 1000 than the best';
    if (id === 'dec3') return ', ' + ('0.' + String(d).padStart(3, '0')).replace(/0+$/, '') + ' less than the best';
    return ', ' + d + ' less than the best';
  }

  // ---------- solvers ----------
  // Smart solver: exact. Closed-form placements where a rule is known, otherwise a search over the
  // multiset of digits (each distinct value tried once per box). With a reject box, tries each distinct digit to reject.
  function solveSmart(id, digits, reject) {
    const G = GOALS[id];
    if (reject) {
      let best = null;
      for (let v = 0; v <= 9; v++) {
        const i = digits.indexOf(v);
        if (i < 0) continue;
        const rest = digits.slice(0, i).concat(digits.slice(i + 1));
        const r = solveSmart(id, rest, false);
        if (!best || cmp(r.bad, best.bad) < 0) best = { bad: r.bad, slots: r.slots.concat([v]) };
      }
      return best;
    }
    const desc = digits.slice().sort((a, b) => b - a), asc = desc.slice().reverse();
    let slots = null;
    if (id === 'big4' || id === 'dec3') slots = desc;
    else if (id === 'small4') slots = asc;
    else if (id === 'sum3') slots = [desc[0], desc[2], desc[4], desc[1], desc[3], desc[5]];
    else if (id === 'prod2') slots = [desc[0], desc[3], desc[1], desc[2]]; // (10a+d)(10b+c) for a>=b>=c>=d
    if (slots) return { bad: G.ev(slots).bad, slots };
    const cnt = Array(10).fill(0); digits.forEach((d) => cnt[d]++);
    const cur = []; let best = null;
    (function rec(i) {
      if (i === G.n) { const e = G.ev(cur); if (!best || cmp(e.bad, best.bad) < 0) best = { bad: e.bad, slots: cur.slice() }; return; }
      for (let v = 0; v <= 9; v++) if (cnt[v]) { cnt[v]--; cur[i] = v; rec(i + 1); cnt[v]++; }
    })(0);
    return best;
  }
  // Brute force: every ordering of the rolled digits into the boxes (last box = reject box if used).
  function solveBrute(id, digits, reject) {
    const G = GOALS[id], N = digits.length, used = Array(N).fill(false), cur = [];
    let best = null;
    (function rec(i) {
      if (i === N) { const e = G.ev(cur); if (!best || cmp(e.bad, best.bad) < 0) best = { bad: e.bad, slots: cur.slice() }; return; }
      for (let k = 0; k < N; k++) if (!used[k]) { used[k] = true; cur[i] = digits[k]; rec(i + 1); used[k] = false; }
    })(0);
    return best;
  }

  // ---------- rules diagram ----------
  function rulesSvg() {
    const box = (x, y, v, fill, stroke) => `<rect x="${x}" y="${y}" width="34" height="40" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2"/>` +
      (v === '' ? '' : `<text x="${x + 17}" y="${y + 28}" text-anchor="middle" class="rd-d">${v}</text>`);
    const row = (y, label, vals, fill, stroke, note) => `<text x="0" y="${y + 26}" class="rd-l">${label}</text>` +
      vals.map((v, i) => box(92 + i * 40, y, v, fill, stroke)).join('') + (note ? `<text x="258" y="${y + 26}" class="rd-l">${note}</text>` : '');
    return `<svg class="rd-digitdash" viewBox="0 0 340 276" role="img" aria-label="Biggest number example">
      <text x="0" y="16" class="rd-h">Goal: biggest number. Digits spun: 6, 2, 9, 4</text>
      ${row(30, 'After 6', [6, '', '', ''], '#fffaf0', '#c9b48d', 'risky?')}
      ${row(78, 'After 2', [6, '', '', 2], '#fffaf0', '#c9b48d', '2 is small')}
      ${row(126, 'After 9', [6, 9, '', 2], '#fffaf0', '#c9b48d', '')}
      ${row(182, 'Shakti', [6, 9, 4, 2], '#e8f5f2', '#2a9d8f', '= 6942')}
      ${row(230, 'Best', [9, 6, 4, 2], '#fff3cf', '#d9a21b', '= 9642')}
    </svg>`;
  }

  const RULES = `
    <h3>Goal</h3>
    <p class="goal">Put spun digits (0 to 9) in boxes to make the best number.</p>
    <h3>Setting up</h3>
    <p>You need the iPad. Paper is optional. Type your names. A game has 4 rounds, each with a new goal.</p>
    <p><b>Medium</b>: biggest, smallest, biggest total, close to 500. <b>Advanced</b>: times, fractions, decimals, close to 1000.</p>
    <h3>Each round</h3>
    <ol>
      <li>Read the goal. Look at the empty boxes.</li>
      <li>Tap <b>Spin</b>. The wheel picks a digit. Digits can come up again.</li>
      <li>Each player taps one empty box in their own row for that digit.</li>
      <li>A placed digit never moves. <b>↶ Take back</b> works until the next spin.</li>
      <li>Spin again until every box is full. Then compare.</li>
    </ol>
    <p>While you place, the other rows are covered, so nobody can copy.</p>
    <h3>How to win</h3>
    <p class="win">Best answer each round: <b>2</b> points. With 3 players, second best: <b>1</b>. Matching the iPad's best: <b>1</b> more. Most points after 4 rounds wins.</p>
    <h3>Example</h3>
    ${rulesSvg()}
    <ol>
      <li>The goal is the biggest 4-digit number.</li>
      <li>The first digit is 6. Shakti risks it in the first box.</li>
      <li>Then 2 (last box), 9 and 4 come. Shakti makes 6942.</li>
      <li>Knowing all four digits, the best was 9642. Could she have known?</li>
    </ol>
    <hr style="border:0;border-top:2px dashed #e4dccd;margin:20px 0">
    <h3>Tips</h3>
    <ul><li>First game? Tap <b>👀 Show me how</b> on the setup screen for a guided first spin.</li>
    <li><b>💡 Think</b> asks a question about the goal. <b>Hints for</b> under the boxes picks who sees it: everyone, one player or nobody.</li>
      <li>Count what could still beat your digit.</li>
      <li>With a 7, only 8 and 9 are bigger. That is 2 digits out of 10.</li>
      <li>Middle digits are the hardest. Keep the middle boxes for them.</li>
      <li>In Advanced, ask: which box changes the answer the most?</li>
    </ul>
    <h3>Head starts</h3>
    <p>Under <b>Head start: 3 points</b>, tap the child's name.</p>
    <p>She starts with 3 points. Everyone sees it on the scoreboard. Play again keeps the head start with her name.</p>
    <p>The <b>Reject box 🗑</b> gives one extra spin. You may throw one digit away. It is on at first in Advanced.</p>
    <h3>The maths inside</h3>
    <p><b>Place value</b> (where a digit sits sets its worth). In 952 the 9 is worth 900. In 295 it is worth 90.</p>
    <p><b>Chance</b>: 3 of the 10 digits are bigger than 6. So a bigger digit comes 3 times in 10.</p>
    <h3>Did you know?</h3>
    <p>The digits 0 to 9 we use first came from India. Brahmagupta wrote rules for zero about 1,400 years ago.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Invent a goal, like "closest to 250". Use the iPad only to spin.</li>
      <li>Each player may swap two of their own digits once per game.</li>
    </ul>`;

  TD.register({
    id: 'digitdash',
    title: 'Digit Dash',
    icon: '🎲',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    needs: 'pencil and paper (optional)',
    blurb: 'Spin a digit, pick a box, no moving it later. Can you build the biggest number?',
    rules: RULES,
    skills: ['numbers', 'strategy'],
    coach: [
      'Which digits could still come? Could a better one come later?',
      'Is this digit big, small or in the middle? Where do middle digits go?',
      'If you use this box now, which boxes are left for the next digits?',
      'What is the worst digit that could come next? Would your plan still work?',
      'Should this one go in the reject box? Why?',
      'Which box changes the answer the most?',
    ],
    debrief: [
      'Which placement was the hardest choice? Why?',
      'Look at the best you could have done. Could you have known that at the time?',
      'Is it ever smart to put a 5 in the first box? When?',
      'Which goal was hardest? What made it hard?',
    ],
    _test: { GOALS, ORDER, cmp, evaluate, solveSmart, solveBrute, gapText },

    mount(root) {
      const { h } = TD;
      const SAVE = 'digitdash:game';
      let level = TD.store.get('digitdash:level', 'medium');
      let mode = TD.store.get('digitdash:mode', 'screen');
      // Head start (3 points) for one named player: the seat picked on setup, kept in the game as a name.
      // Older versions stored 'digitdash:head' = 3 for the first player.
      let headSlot = TD.store.get('digitdash:headSlot', null);
      if (headSlot === null) headSlot = TD.store.get('digitdash:head', 0) ? 0 : -1;
      const HEAD = 3;
      const rejectFor = (lv) => TD.store.get('digitdash:reject:' + lv, lv === 'advanced');
      const timers = [];
      const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
      const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      let token = { dead: false };
      injectCss();
      // Guided first round (R4) and per-player hints.
      let guideNow = false;
      const dropGuide = () => {
        if (TD.guideCancel) TD.guideCancel();
        else document.querySelectorAll('.td-guide-offer').forEach((e) => e.remove());
      };
      const snd = (n) => { if (TD.sound) TD.sound(n); };
      // R5: a "+n" chip in the player's colour flies from `from` to their score, which then rolls up.
      const award = (bar, i, from, oldV, newV, color) => {
        const cell = bar && bar.querySelectorAll('.pscore')[i], num = cell && cell.querySelector('b');
        if (!num) return Promise.resolve();
        num.textContent = String(oldV);
        const chip = '<span class="dd-ptok" style="background:color-mix(in srgb, ' + color + ' 80%, #000)">+' + (newV - oldV) + '</span>';
        return TD.fx.sequence([
          () => (from ? TD.fx.arc({ html: chip, size: 46 }, from, num, { height: 70 }) : null),
          () => TD.fx.count(num, oldV, newV),
          () => TD.fx.pop(cell, { scale: 1.06, sound: 'pop' }),
        ]);
      };
      // Hints for: 'all' | 'none' | a player's name (tied to the person, not the seat).
      let hintsFor = TD.store.get('digitdash:hintsFor', 'all');

      function seg(options, value, onPick) {
        const el = h('div', { class: 'seg' });
        const draw = (v) => {
          TD.clear(el);
          options.forEach(([k, label]) => el.appendChild(h('button', { class: 'seg-btn' + (k === v ? ' on' : ''), onclick: () => { onPick(k); draw(k); } }, label)));
        };
        draw(value);
        return el;
      }

      function setup() {
        token.dead = true; token = { dead: false };
        if (TD.fx) TD.fx.skip();
        dropGuide();
        TD.clear(root);
        const saved = TD.store.get(SAVE, null);
        if (saved && saved.players && !saved.over) {
          root.appendChild(h('div', { class: 'card dd-resume' },
            h('h2', null, 'Finish your last game?'),
            h('p', null, 'Round ' + (saved.round + 1) + ' of ' + saved.goals.length + '. ' +
              (saved.mode === 'screen' ? saved.players.map((p, i) => p.name + ' ' + saved.scores[i]).join(', ') + '.' : 'Playing on paper.')),
            h('div', { class: 'row' },
              h('button', { class: 'btn primary', onclick: () => play(saved.players, saved) }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'New game'))));
        }
        const goalsNote = h('p', { class: 'muted small mt' });
        const rejWrap = h('div');
        const drawLevelBits = () => {
          goalsNote.textContent = 'Goals: ' + ORDER[level].map((id) => GOALS[id].title.toLowerCase()).join(', ') + '.';
          TD.clear(rejWrap);
          rejWrap.appendChild(h('h3', null, 'Reject box 🗑'));
          rejWrap.appendChild(seg([[false, 'Off'], [true, 'On']], rejectFor(level), (v) => TD.store.set('digitdash:reject:' + level, v)));
          rejWrap.appendChild(h('p', { class: 'muted small mt' }, 'One extra spin and a bin box. Throw away one digit you don\'t want.'));
        };
        drawLevelBits();
        // "Head start: Nobody / name / name": the buttons read the names as they are typed.
        const headSeg = h('div', { class: 'seg' }), headNote = h('p', { class: 'muted small mt' });
        const liveNames = () => {
          const ins = sw ? Array.from(sw.querySelectorAll('.name-input')) : [];
          const sv = TD.names();
          return ins.length ? ins.map((x, i) => x.value.trim() || sv[i] || 'Player ' + (i + 1)) : sv.slice(0, 2);
        };
        function drawHead() {
          const names = liveNames();
          if (headSlot >= names.length) headSlot = -1;
          TD.clear(headSeg);
          [[-1, 'Nobody']].concat(names.map((nm, i) => [i, nm])).forEach(([v, label]) => headSeg.appendChild(h('button', {
            class: 'seg-btn' + (headSlot === v ? ' on' : ''), onclick: () => { headSlot = v; TD.store.set('digitdash:headSlot', v); drawHead(); },
          }, v >= 0 ? h('span', { class: 'dot', style: 'width:12px;height:12px;margin-right:6px;vertical-align:-1px;background:' + TD.COLORS[v] }) : null, label)));
          headNote.textContent = headSlot < 0 ? 'Tap a name to give that player 3 points before the first spin. A good head start for a child.'
            : names[headSlot] + ' starts with 3 points. Everyone sees it on the scoreboard.';
        }
        const extra = h('div', { class: 'stack' },
          h('div', null, h('h3', null, 'Level'),
            seg([['medium', 'Medium'], ['advanced', 'Advanced']], level, (v) => { level = v; TD.store.set('digitdash:level', v); drawLevelBits(); }), goalsNote),
          rejWrap,
          h('div', null, h('h3', null, 'Where do you write?'),
            seg([['screen', 'On the iPad'], ['paper', 'On paper']], mode, (v) => { mode = v; TD.store.set('digitdash:mode', v); }),
            h('p', { class: 'muted small mt' }, 'On the iPad: tap boxes, the iPad keeps score. On paper: copy the boxes, the iPad only spins.')),
          h('div', null, h('h3', null, 'Head start: 3 points'), headSeg, headNote));
        const sw = TD.playerSetup(root, { id: 'digitdash', min: 2, max: 3, extra }, (ps) => {
          const headFor = headSlot >= 0 && ps[headSlot] ? ps[headSlot].name : null;
          play(ps, null, headFor);
        });
        // Typing a name or changing the number of players redraws the head-start buttons.
        sw.addEventListener('input', drawHead);
        sw.addEventListener('click', () => setTimeout(drawHead, 0));
        drawHead();
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn ghost', onclick: () => { guideNow = true; const b = sw.querySelector('.btn.primary.big'); if (b) b.click(); } }, '👀 Show me how')));
      }

      function startRound(D) {
        const id = D.goals[D.round], N = GOALS[id].n + (D.reject ? 1 : 0);
        const n = D.players.length, first = (D.starter + D.round) % n;
        D.order = D.players.map((_, i) => (first + i) % n);
        D.rolls = []; D.boards = D.players.map(() => Array(N).fill(null));
        D.pi = 0; D.placed = []; D.phase = 'intro'; D.N = N;
      }

      function play(players, saved, headFor) {
        token.dead = true; token = { dead: false };
        const my = token;
        if (TD.fx) TD.fx.skip();
        dropGuide();
        TD.clear(root);
        let D = saved;
        if (!D) {
          // The head start follows the named person, even after Play again rotates the seats.
          D = { players, level, mode, reject: rejectFor(level), goals: ORDER[level].slice(), round: 0, starter: 0,
            head: headFor ? HEAD : 0, headFor: headFor || null,
            scores: players.map((p) => (headFor && p.name === headFor ? HEAD : 0)), results: [], over: false };
          startRound(D);
        }
        D.players = players;
        const paper = D.mode === 'paper';
        // Who has the head start: a name (R6), or in older saves the person typed first.
        const headName = () => D.headFor || (D.head ? (players.find((p, i) => (p.index != null ? p.index : i) === 0) || {}).name || null : null);
        const joinNames = (ps) => { const nm = ps.map((p) => p.name); return nm.length < 2 ? nm.join('') : nm.slice(0, -1).join(', ') + ' and ' + nm[nm.length - 1]; };
        let endShown = false; // the end card shows once per game
        let busy = false, hintOpen = false, popNext = false, confirming = false;
        if (hintsFor !== 'all' && hintsFor !== 'none' && !players.some((q) => q.name === hintsFor)) hintsFor = 'all';
        // The player the hint is for: the one placing now, or the first to place this digit.
        const hintOK = () => {
          if (hintsFor === 'all') return true;
          if (hintsFor === 'none' || paper) return hintsFor !== 'none';
          const who = D.phase === 'place' ? D.order[D.pi] : D.order[0];
          return players[who] && players[who].name === hintsFor;
        };
        const hintsBtn = h('button', { class: 'btn ghost dd-hintsfor', onclick: () => {
          const opts = ['all'].concat(players.map((q) => q.name), ['none']);
          hintsFor = opts[(opts.indexOf(hintsFor) + 1) % opts.length];
          TD.store.set('digitdash:hintsFor', hintsFor); hintOpen = false; paint();
        } });
        const save = () => (D.over ? TD.store.del(SAVE) : TD.store.set(SAVE, D));
        save();

        // --- spinner wheel ---
        const COLS = ['#e4572e', '#f2b632', '#2a9d8f', '#7b5ea7', '#1f4e5f'];
        let wheelSvg = '<svg viewBox="-100 -100 200 200" class="dd-wheel-svg" aria-hidden="true"><defs>' +
          '<radialGradient id="dd-rim" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#c18a52"/><stop offset="1" stop-color="#6e4420"/></radialGradient>' +
          '<radialGradient id="dd-gloss" cx="40%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
          '<radialGradient id="dd-hub" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#e0b44a"/><stop offset="1" stop-color="#8f6614"/></radialGradient></defs>' +
          '<circle r="98" fill="url(#dd-rim)"/>';
        for (let k = 0; k < 10; k++) {
          const a0 = (k * 36 - 18) * Math.PI / 180, a1 = (k * 36 + 18) * Math.PI / 180, R = 88;
          const p = (a, r) => (r * Math.sin(a)).toFixed(2) + ',' + (-r * Math.cos(a)).toFixed(2);
          wheelSvg += `<path d="M0,0 L${p(a0, R)} A${R},${R} 0 0 1 ${p(a1, R)} Z" fill="${COLS[k % 5]}" stroke="#fffaf0" stroke-width="1.5"/>`;
          // 6 and 9 get a bar underneath so they can be told apart when the wheel is turned.
          wheelSvg += `<g transform="rotate(${k * 36})"><text x="0" y="-53" text-anchor="middle" class="dd-wd">${k}</text>` +
            (k === 6 || k === 9 ? '<rect x="-7" y="-48" width="14" height="3.5" rx="1.5" fill="#fff"/>' : '') + '</g>';
        }
        wheelSvg += '<circle r="88" fill="url(#dd-gloss)"/><circle r="17" fill="url(#dd-hub)" stroke="#6e4420" stroke-width="1.5"/></svg>';
        const wheel = h('div', { class: 'dd-wheel', html: wheelSvg });
        let rot = 0;
        const spinTo = (k, animate) => {
          const target = -36 * k;
          if (animate && !reduce) rot = rot + 360 * 3 + ((((target - rot) % 360) + 360) % 360);
          else rot = target;
          wheel.style.transition = animate && !reduce ? '' : 'none';
          wheel.style.transform = `rotate(${rot}deg)`;
        };
        if (D.rolls.length) spinTo(D.rolls[D.rolls.length - 1], false);
        const wheelBox = h('div', { class: 'dd-wheelbox' }, wheel, h('div', { class: 'dd-pointer' }));

        const bar = TD.scorebar(players);
        const banner = TD.turnBanner();
        const goalBox = h('div', { class: 'dd-goal dd-a-goal' });
        const digitTile = h('div', { class: 'dd-digit' }, '?');
        const seqBox = h('div', { class: 'dd-seq' });
        const spinBtn = h('button', { class: 'btn primary big dd-spin', onclick: spin }, 'Spin');
        const undoBtn = h('button', { class: 'btn ghost dd-undo', onclick: () => { if (!busy) { confirming = true; paint(); } } }, '↶ Take back');
        const confirmQ = h('b', null, 'Take back the last digit?');
        const confirmRow = h('div', { class: 'dd-confirm hidden' }, confirmQ,
          h('div', { class: 'row' },
            h('button', { class: 'btn primary', onclick: () => { confirming = false; undo(); } }, 'Yes, take it back'),
            h('button', { class: 'btn ghost', onclick: () => { confirming = false; paint(); } }, 'No')));
        const rowsBox = h('div', { class: 'dd-rows dd-a-main' });
        const resultBox = h('div', { class: 'dd-result dd-a-main' });
        bar.classList.add('dd-a-top');
        banner.classList.add('dd-a-banner');
        const spinArea = h('div', { class: 'dd-spinarea dd-a-spin' }, wheelBox,
          h('div', { class: 'dd-spinside' }, h('div', { class: 'row dd-digitrow' }, digitTile, seqBox), h('div', { class: 'row dd-spinbtns' }, spinBtn, undoBtn), confirmRow));

        root.appendChild(h('div', { class: 'dd-play' + (paper ? ' paper' : '') },
          paper ? null : bar, goalBox, spinArea, banner, rowsBox, resultBox, h('div', { class: 'row center dd-a-rest' }, hintsBtn)));

        function spin() {
          TD.fx.skip();
          if (busy || D.over) return;
          if (!(D.phase === 'intro' || D.phase === 'ready')) return;
          const k = TD.rand(10);
          D.rolls.push(k);
          D.pi = 0; D.placed = []; D.lastSlot = null;
          D.phase = paper ? 'ready' : 'place';
          save();
          busy = true;
          spinTo(k, true);
          snd('slide');
          digitTile.classList.add('spinning');
          paint();
          later(() => {
            if (my.dead) return;
            busy = false;
            digitTile.classList.remove('spinning');
            digitTile.classList.remove('pop'); void digitTile.offsetWidth; digitTile.classList.add('pop');
            snd('pop');
            if (paper && D.rolls.length >= D.N) { finishRound(); save(); }
            paint();
            if (D.over) endGame();
          }, reduce ? 80 : 1350);
        }

        // R5 helper: a digit tile that flies between two places.
        const digitFly = (v, from, to, hideTo, size) => {
          if (!from || !to || TD.fx.still()) return Promise.resolve();
          const sz = size || Math.round(to.getBoundingClientRect ? to.getBoundingClientRect().width : 48) || 48;
          if (hideTo) to.style.visibility = 'hidden';
          return TD.fx.sequence([
            () => TD.fx.arc({ html: '<span class="dd-tok" style="font-size:' + Math.round(sz * 0.6) + 'px">' + v + '</span>', size: sz, cls: 'dd-tokw' }, from, to, { duration: 0.42, height: 50, sound: 'place' }),
            () => { if (hideTo) to.style.visibility = ''; },
          ]);
        };

        function place(pIdx, slot) {
          TD.fx.skip();
          if (busy || D.phase !== 'place') return;
          if (D.order[D.pi] !== pIdx) return;
          const b = D.boards[pIdx];
          if (b[slot] != null) return;
          const v = D.rolls[D.rolls.length - 1];
          const from = TD.fx.where(digitTile);
          b[slot] = v;
          D.placed.push([pIdx, slot]);
          D.lastSlot = [pIdx, slot];
          popNext = TD.fx.still(); // with motion on, the digit flies in instead of the box popping
          D.pi++;
          let before = null;
          if (D.pi >= D.order.length) {
            if (D.rolls.length >= D.N) { before = D.scores.slice(); finishRound(); }
            else D.phase = 'ready';
          }
          save();
          paint();
          if (D.phase !== 'done') {
            // R6: the spun digit flies to the placer's name, not into the box: the next player must not see where
            // it went. Their row is covered from now on, and the name chip pops when the digit lands.
            const nameEl = rowsBox.querySelector('.dd-prow[data-pi="' + pIdx + '"] .dd-pname');
            if (TD.fx.still() || !nameEl) return;
            digitFly(v, from, nameEl.querySelector('.dot') || nameEl, false, 44).then(() => { if (!my.dead && nameEl.isConnected) TD.fx.pop(nameEl, { scale: 1.08 }); });
            return;
          }
          // R5: the round is over. Result rows come in one by one, then each player's points fly into their score.
          const rows = Array.from(resultBox.querySelectorAll('.dd-prow'));
          const steps = [rows.map((r, k) => () => TD.fx.wait(k * 70).then(() => TD.fx.land(r)))];
          if (before && !paper) {
            const cells = bar.querySelectorAll('.pscore b');
            players.forEach((_, i) => { if (cells[i]) cells[i].textContent = String(before[i]); });
            // All the points fly at once, so the round's end stays short.
            steps.push(D.order.filter((i) => D.scores[i] !== before[i]).map((i) => () =>
              award(bar, i, TD.fx.where(resultBox.querySelector('.dd-prow[data-pi="' + i + '"] .dd-pts')), before[i], D.scores[i], players[i].color)));
          }
          TD.fx.sequence(steps).then(() => { if (D.over && !my.dead) endGame(); });
          // R6: if a tween stalls (Low Power Mode, a throttled tab), the end card still comes within about 2.5 s.
          if (D.over) later(() => { if (!my.dead) endGame(); }, 1500);
        }

        function undo() {
          TD.fx.skip();
          if (busy || !D.placed || !D.placed.length) return;
          if (!(D.phase === 'place' || D.phase === 'ready')) return;
          const [p, s] = D.placed.pop();
          const v = D.boards[p][s];
          // From the name, as the row was covered: the box it came from stays secret until the row opens.
          const old = rowsBox.querySelector('.dd-prow[data-pi="' + p + '"] .dd-pname');
          const from = old ? TD.fx.where(old) : null;
          D.boards[p][s] = null;
          D.pi--;
          D.phase = 'place';
          D.lastSlot = null;
          save();
          paint();
          // R5: the digit goes back from the box to its tile.
          if (from) digitFly(v, from, digitTile, false);
        }

        // R5: a tap on a box that can't take the digit: the row or box wobbles and the banner says why.
        function notAllowed(pi, rowEl, e) {
          if (busy || D.phase === 'done' || paper) return;
          const lastD = D.rolls[D.rolls.length - 1];
          let msg = null, who = null, el = rowEl;
          if (D.phase === 'intro' || D.phase === 'ready') { msg = 'Tap Spin first. Then place the new digit.'; }
          else if (D.order[D.pi] !== pi) { who = players[D.order[D.pi]]; msg = 'It is ' + who.name + '\'s turn to place the ' + lastD + '.'; }
          else {
            const hit = Array.from(rowEl.querySelectorAll('.dd-slot.full')).find((b) => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
            if (!hit) return;
            who = players[pi]; el = hit; msg = 'That box is full. A placed digit never moves. Tap an empty box.';
          }
          snd('nope');
          TD.fx.shake(el);
          banner.set(who, msg);
        }

        function endGame() {
          if (endShown || my.dead) return;
          endShown = true;
          if (paper) {
            later(() => { if (!my.dead) TD.gameOver({ title: 'All ' + D.goals.length + ' rounds done', sub: 'Compare your papers with the best answers.', color: '#1f4e5f' }); }, 400);
            return;
          }
          const top = Math.max(...D.scores), win = players.filter((_, i) => D.scores[i] === top);
          // R5: the winner's score lights up on the board first, then the end card.
          const cells = bar.querySelectorAll('.pscore');
          const wEls = win.map((p) => cells[players.indexOf(p)]).filter(Boolean);
          TD.fx.glowLine(wEls, win[0].color);
          if (wEls[0] && win.length === 1) TD.fx.burst(wEls[0], win[0].color);
          later(() => {
            if (my.dead) return;
            TD.gameOver({ title: win.length > 1 ? 'A tie: ' + joinNames(win) : win[0].name + ' wins!',
              sub: whyLine() + ' 🏆 best answer in a round: 2 points.' + (players.length >= 3 ? ' 🥈 second best: 1 point.' : '') + ' ⭐ matched the best: 1 more.', color: win[0].color,
              winner: win.length > 1 ? win : win[0], players });
          }, TD.fx.still() ? 0 : 900);
        }

        function finishRound() {
          const id = D.goals[D.round];
          const best = solveSmart(id, D.rolls, D.reject);
          const res = { id, rolls: D.rolls.slice(), best: best.slots, bestLine: evaluate(id, best.slots).line, players: [] };
          if (!paper) {
            const ev = D.boards.map((b) => evaluate(id, b));
            let top = null;
            ev.forEach((e) => { if (!top || cmp(e.bad, top) < 0) top = e.bad; });
            // R6: with 3 players the second-best answer scores 1, so a close second still counts. Ties share a place.
            const better = (e) => ev.filter((o, k) => cmp(o.bad, e.bad) < 0 && ev.findIndex((q) => cmp(q.bad, o.bad) === 0) === k).length;
            ev.forEach((e, i) => {
              const win = cmp(e.bad, top) === 0, perfect = cmp(e.bad, best.bad) === 0;
              const second = !win && ev.length >= 3 && better(e) === 1;
              const pts = (win ? 2 : second ? 1 : 0) + (perfect ? 1 : 0);
              D.scores[i] += pts;
              res.players.push({ line: e.line, pts, win, second, perfect, board: D.boards[i].slice() });
            });
          }
          D.results.push(res);
          D.phase = 'done';
          if (D.round + 1 >= D.goals.length) D.over = true; // the caller runs endGame() once the results are shown
        }

        // Each player's points with where they came from: best answers (🏆), matches with the best (⭐), head start.
        function whyLine() {
          const ranked = players.map((p, i) => i).sort((a, b) => D.scores[b] - D.scores[a]);
          return ranked.map((i) => {
            const wins = D.results.filter((r) => r.players[i] && r.players[i].win).length;
            const perf = D.results.filter((r) => r.players[i] && r.players[i].perfect).length;
            const secs = D.results.filter((r) => r.players[i] && r.players[i].second).length;
            const bits = [wins + ' 🏆'].concat(secs ? [secs + ' 🥈'] : [], perf ? [perf + ' ⭐'] : [], D.head && headName() === players[i].name ? ['+' + D.head + ' head start'] : []);
            return players[i].name + ' ' + D.scores[i] + ' (' + bits.join(', ') + ')';
          }).join(', ') + '.';
        }

        function nextRound() {
          if (D.over) return;
          D.round++;
          startRound(D);
          digitTile.textContent = '?';
          hintOpen = false;
          save();
          paint();
        }

        // --- template rendering ---
        function tpl(id, board, opts) {
          const G = GOALS[id];
          const wrap = h('div', { class: 'dd-tpl' + (opts.gold ? ' gold' : '') + (G.pv ? ' pv' : '') + (opts.hide ? ' masked' : '') });
          // opts.hide (R6): another player's row while someone places. Every box looks the same, filled or not,
          // so nobody can tell which box the last digit went into.
          const slotEl = (s, pv) => {
            const v = opts.hide ? null : board[s];
            const last = opts.lastSlot != null && opts.lastSlot === s;
            const b = h('button', {
              class: 'dd-slot' + (v != null ? ' full' : '') + (opts.active && v == null ? ' open' : '') + (last ? ' pop' : '') + (s === G.n ? ' rej' : '') + (opts.hide ? ' masked' : ''),
              disabled: !opts.active || v != null,
              'aria-label': (s === G.n ? 'Reject box' : 'Box ' + (s + 1)) + (opts.hide ? ': hidden' : v != null ? ': ' + v : ''),
              'data-s': s, 'data-pv': pv || null,
              onclick: () => opts.onTap && opts.onTap(s),
            }, v != null ? String(v) : '');
            return b;
          };
          const PV = ['O', 'T', 'H', 'Th'];
          const grp = (arr) => h('div', { class: 'dd-grp' }, arr.map((s, j) => slotEl(s, G.pv ? PV[arr.length - 1 - j] : null)));
          G.tpl.forEach((t) => {
            if (Array.isArray(t)) wrap.appendChild(grp(t));
            else if (typeof t === 'string') wrap.appendChild(h('span', { class: 'dd-op' + (t.startsWith('≈') ? ' tgt' : '') + (t === '0.' ? ' dot' : '') }, t));
            else if (t.frac) wrap.appendChild(h('div', { class: 'dd-frac' }, grp(t.frac[0]), h('div', { class: 'dd-fbar' }), grp(t.frac[1])));
          });
          if (board.length > G.n) wrap.appendChild(h('div', { class: 'dd-rejwrap' }, h('span', { class: 'dd-rejlab' }, '🗑'), slotEl(G.n)));
          return wrap;
        }

        // --- paint ---
        function paint() {
          if (my.dead) return;
          const id = D.goals[D.round], G = GOALS[id];
          if (!paper) bar.update(D.scores, D.phase === 'place' ? D.order[D.pi] : -1);
          // goal
          TD.clear(goalBox);
          goalBox.appendChild(h('div', { class: 'dd-goal-ic' }, G.icon));
          goalBox.appendChild(h('div', { class: 'dd-goal-tx' },
            h('div', { class: 'dd-goal-k' }, h('span', { class: 'lvl ' + G.level }, h('i', null, h('b'), h('b'), h('b')), G.level === 'advanced' ? 'Advanced' : 'Medium'),
              ' Round ' + (D.round + 1) + ' of ' + D.goals.length + (D.reject ? ' · with reject box' : '')),
            h('b', null, G.title), h('span', { class: 'full' }, ' ' + G.text), h('span', { class: 'short' }, ' ' + G.short)));
          goalBox.classList.toggle('playing', D.phase === 'place' || D.phase === 'ready');
          if (D.phase !== 'done' && hintOK()) {
            goalBox.appendChild(hintOpen ? h('div', { class: 'dd-hint' }, '💡 ' + G.hint)
              : h('button', { class: 'btn ghost dd-hintbtn', onclick: () => { hintOpen = true; paint(); } }, '💡 Think'));
          }
          // digit + sequence
          const lastD = D.rolls[D.rolls.length - 1];
          if (!busy) digitTile.textContent = D.rolls.length && D.phase !== 'intro' ? String(lastD) : '?';
          else digitTile.textContent = '…';
          TD.clear(seqBox);
          seqBox.appendChild(h('span', { class: 'small muted' }, 'Spun ' + D.rolls.length + ' of ' + D.N + ': '));
          D.rolls.forEach((r, i) => seqBox.appendChild(h('span', { class: 'dd-chip' + (i === D.rolls.length - 1 ? ' last' : '') }, String(r))));
          const canSpin = (D.phase === 'intro' || D.phase === 'ready') && !busy && !D.over;
          spinBtn.disabled = !canSpin;
          spinBtn.textContent = D.phase === 'intro' ? 'Spin the first digit' : D.rolls.length >= D.N ? 'All digits spun' : 'Spin';
          spinArea.classList.toggle('hidden', D.phase === 'done');
          undoBtn.classList.toggle('hidden', paper || !D.placed || !D.placed.length || D.phase === 'done');
          if (undoBtn.classList.contains('hidden') || busy) confirming = false;
          confirmRow.classList.toggle('hidden', !confirming);
          if (confirming) { const lp = players[D.placed[D.placed.length - 1][0]]; confirmQ.textContent = 'Take back ' + lp.name + '\'s last digit?'; confirmQ.style.color = lp.color; }
          undoBtn.disabled = confirming;
          hintsBtn.textContent = '💡 Hints for: ' + (hintsFor === 'all' ? 'everyone' : hintsFor === 'none' ? 'nobody' : hintsFor);
          hintsBtn.parentNode.classList.toggle('hidden', D.phase === 'done');
          // banner
          if (D.phase === 'done') {
            if (D.over && !paper) {
              const best = Math.max(...D.scores), win = players.filter((_, i) => D.scores[i] === best);
              banner.set(win.length > 1 ? null : win[0], win.length > 1 ? 'A tie: ' + joinNames(win) + '!' : win[0].name + ' wins with ' + best + ' points!');
            } else banner.set(null, paper ? 'Compare your papers' : 'Round ' + (D.round + 1) + ' results');
          } else if (paper) {
            banner.set(null, D.phase === 'intro' ? 'Copy the boxes onto your paper, then spin' : 'Write ' + lastD + ' in one of your boxes, then spin again');
          } else if (D.phase === 'place') {
            const p = players[D.order[D.pi]];
            banner.set(p, busy ? 'Spinning…' : p.name + ': tap a box for the ' + lastD);
          } else if (D.phase === 'ready') {
            banner.set(null, 'Everyone placed the ' + lastD + '. Tap Spin.');
          } else {
            banner.set(players[D.order[0]], players[D.order[0]].name + ' places first. Tap Spin to start.');
          }
          // rows
          TD.clear(rowsBox);
          if (paper) {
            // R6: on paper the iPad's job is to show the digit to the whole table: big, and a copy turned for the far side.
            const dTxt = busy ? '…' : D.rolls.length && D.phase !== 'intro' ? String(lastD) : '?';
            const big = (far) => h('div', { class: 'dd-bigd' + (far ? ' far' : '') + (dTxt === '6' || dTxt === '9' ? ' u' : '') },
              h('span', { class: 'dd-bigd-l' }, 'Spun digit'), h('b', null, dTxt));
            rowsBox.appendChild(h('div', { class: 'dd-paperdigits' }, big(true), big(false)));
            rowsBox.appendChild(h('div', { class: 'dd-prow paper' }, h('div', { class: 'dd-pname' }, '✏️ Copy these boxes'), tpl(id, Array(D.N).fill(null), {})));
          } else if (D.phase !== 'done') {
            D.order.forEach((pi) => {
              const p = players[pi];
              const active = D.phase === 'place' && !busy && D.order[D.pi] === pi;
              const doneThis = D.phase === 'place' && D.order.indexOf(pi) < D.pi;
              const rowEl = h('div', { class: 'dd-prow live' + (active ? ' active' : ''), style: '--pc:' + p.color, 'data-pi': pi,
                onclick: (e) => { if (!e.target.closest('.dd-slot.open')) notAllowed(pi, rowEl, e); } },
                h('div', { class: 'dd-pname' }, h('span', { class: 'dot', style: 'background:' + p.color }), p.name,
                  doneThis ? h('span', { class: 'small muted' }, ' ✓ placed') : null,
                  !active && D.order.length > 1 ? h('span', { class: 'small muted dd-hid' }, '🙈 boxes hidden') : null),
                // Only the player placing now sees their digits, so nobody can copy. All rows show at the end of the round.
                tpl(id, D.boards[pi], { active, hide: !active && D.order.length > 1, onTap: (s) => place(pi, s), lastSlot: popNext && active && D.lastSlot && D.lastSlot[0] === pi ? D.lastSlot[1] : null }));
              rowsBox.appendChild(rowEl);
            });
          }
          popNext = false;
          // results
          TD.clear(resultBox);
          resultBox.classList.toggle('hidden', D.phase !== 'done');
          if (D.phase === 'done') paintResult();
        }

        function paintResult() {
          const res = D.results[D.results.length - 1], id = res.id;
          resultBox.appendChild(h('div', { class: 'dd-res-seq' }, 'Digits spun: ', res.rolls.map((r) => h('span', { class: 'dd-chip' }, String(r)))));
          if (!paper) {
            D.order.forEach((pi) => {
              const p = players[pi], r = res.players[pi];
              resultBox.appendChild(h('div', { class: 'dd-prow' + (r.win ? ' win' : ''), style: '--pc:' + p.color, 'data-pi': pi },
                h('div', { class: 'dd-pname' }, h('span', { class: 'dot', style: 'background:' + p.color }), p.name,
                  h('span', { class: 'dd-pts' }, '+' + r.pts),
                  r.win ? h('span', { class: 'dd-badge' }, '🏆 Best answer') : null,
                  r.second ? h('span', { class: 'dd-badge' }, '🥈 Second best') : null,
                  r.perfect ? h('span', { class: 'dd-badge gold' }, '⭐ Matched the best') : null),
                tpl(id, r.board, {}),
                h('div', { class: 'dd-line' }, r.line, h('span', { class: 'dd-gap' }, gapText(id, evaluate(id, r.board).bad, evaluate(id, res.best).bad)))));
            });
          }
          resultBox.appendChild(h('div', { class: 'dd-prow best' },
            h('div', { class: 'dd-pname' }, '⭐ The best you could have done'),
            tpl(id, res.best, { gold: true }),
            h('div', { class: 'dd-line' }, res.bestLine),
            h('p', { class: 'small muted' }, 'This answer is worked out knowing every digit in advance. Nobody knows that while playing. Could you have guessed it?')));
          if (D.over) {
            resultBox.appendChild(h('div', { class: 'game-over mt' }, paper ? null : h('p', { style: 'font-weight:800' }, whyLine()), h('div', { class: 'row center' },
              h('button', { class: 'btn primary big', onclick: () => { TD.store.del(SAVE); play(players.slice(1).concat(players[0]), null, headName()); } }, 'Play again'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(SAVE); setup(); } }, 'Change players'))));
          } else {
            resultBox.appendChild(h('button', { class: 'btn primary big wide mt', onclick: nextRound }, 'Next round: ' + GOALS[D.goals[D.round + 1]].title));
          }
        }

        if (paper && D.phase === 'ready' && D.rolls.length >= D.N) { finishRound(); save(); paint(); if (D.over) endGame(); }
        else paint();

        // Guided first spin: spin, read the goal, place the digit, then what happens next.
        if (!saved && D.round === 0 && D.rolls.length === 0) {
          const G0 = GOALS[D.goals[0]];
          const runGuide = () => TD.guide([
            { target: () => spinBtn, text: 'Tap Spin. The wheel picks a digit from 0 to 9.', wait: reduce ? 400 : 1700 },
            { target: () => goalBox, text: 'The goal for this round: ' + G0.text, next: true },
            paper
              ? { target: () => rowsBox, text: 'Everyone writes this digit in one box on their paper. A digit never moves. Then tap Spin again. Your go.', next: true }
              : { target: () => rowsBox.querySelector('.dd-prow.active'), text: players[D.order[0]].name + ', tap the box you choose for this digit. Think first: once it is in, it stays there.', wait: 500 },
            paper ? null : { target: () => rowsBox, text: (players.length > 1 ? 'Now the next player places the same digit. Only the player placing sees their own boxes. ' : '') + 'More digits come one at a time. Your go.', next: true },
          ].filter(Boolean), { id: 'digitdash' });
          if (guideNow) { guideNow = false; runGuide(); } else TD.offerGuide('digitdash', runGuide);
        }
      }

      setup();
      return () => { token.dead = true; timers.forEach(clearTimeout); if (TD.fx) TD.fx.skip(); dropGuide(); };
    },
  });

  function injectCss() {
    if (document.getElementById('css-digitdash')) return;
    const st = document.createElement('style');
    st.id = 'css-digitdash';
    st.textContent = `
.game-digitdash .dd-resume { max-width: 520px; margin: 0 auto 14px; display: flex; flex-direction: column; gap: 10px; }
.game-digitdash .dd-play { max-width: 820px; margin: 0 auto; display: flex; flex-direction: column; gap: 10px; }
.game-digitdash .dd-play .scorebar, .game-digitdash .dd-play .turn { margin-bottom: 0; }
.game-digitdash .dd-goal { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; background: #fff; border: 2px solid var(--line); border-radius: 16px; padding: 10px 14px; }
.game-digitdash .dd-goal-ic { font-size: 1.9rem; width: 52px; height: 52px; border-radius: 14px; background: #f6ecd8; display: flex; align-items: center; justify-content: center; font-weight: 800; flex: none; }
.game-digitdash .dd-goal-tx { flex: 1; min-width: 200px; line-height: 1.3; }
.game-digitdash .dd-goal-tx b { font-size: 1.15rem; }
.game-digitdash .dd-goal .short { display: none; }
.game-digitdash .dd-goal-k { font-size: .8rem; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.game-digitdash .dd-goal-k .lvl { text-transform: none; letter-spacing: 0; margin-right: 4px; }
.game-digitdash .dd-hintbtn { min-height: 44px; padding: 6px 14px; }
.game-digitdash .dd-hint { flex-basis: 100%; background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 12px; padding: 8px 12px; font-weight: 700; }
.game-digitdash .dd-spinarea { display: flex; gap: 16px; align-items: center; justify-content: center; }
.game-digitdash .dd-wheelbox { position: relative; width: 150px; height: 150px; flex: none; filter: drop-shadow(0 6px 8px rgba(0,0,0,.25)); }
.game-digitdash .dd-wheel { width: 100%; height: 100%; transition: transform 1.3s cubic-bezier(.12,.7,.18,1); }
.game-digitdash .dd-wheel-svg { display: block; width: 100%; height: 100%; }
.game-digitdash .dd-wd { font-size: 25px; font-weight: 800; fill: #fff; font-family: var(--font); paint-order: stroke; stroke: rgba(0,0,0,.25); stroke-width: 2px; }
.game-digitdash .dd-pointer { position: absolute; left: 50%; top: -6px; margin-left: -12px; width: 0; height: 0;
  border-left: 12px solid transparent; border-right: 12px solid transparent; border-top: 24px solid var(--ink); filter: drop-shadow(0 2px 1px rgba(0,0,0,.3)); }
.game-digitdash .dd-spinside { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.game-digitdash .dd-digitrow { flex-wrap: nowrap; align-items: center; }
.game-digitdash .dd-digit { width: 84px; height: 96px; flex: none; border-radius: 16px; display: flex; align-items: center; justify-content: center;
  font-size: 3.6rem; font-weight: 800; color: var(--ink); background: linear-gradient(#fffdf6, #f1e5cc); border: 2px solid #cdb88f; box-shadow: 0 5px 0 #b59c6c, 0 8px 14px rgba(0,0,0,.15); }
.game-digitdash .dd-digit.spinning { color: var(--muted); }
.game-digitdash .dd-digit.pop { animation: dd-pop .35s ease-out; }
@keyframes dd-pop { 0% { transform: scale(.6); } 70% { transform: scale(1.12); } 100% { transform: scale(1); } }
.game-digitdash .dd-seq { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.game-digitdash .dd-chip { display: inline-flex; width: 30px; height: 30px; align-items: center; justify-content: center; border-radius: 8px; background: #f3ead8; font-weight: 800; }
.game-digitdash .dd-chip.last { background: var(--ink); color: #fff; }
.game-digitdash .dd-spinbtns { flex-wrap: nowrap; }
.game-digitdash .dd-spin { min-width: 160px; }
.game-digitdash .dd-confirm { display: flex; flex-direction: column; gap: 6px; background: #fff8e3; border: 2px solid #d9b14a; border-radius: 12px; padding: 8px 10px; }
.game-digitdash .dd-confirm .row { flex-wrap: wrap; gap: 6px; }
.game-digitdash .dd-hintsfor { min-height: 44px; font-size: .95rem; }
.game-digitdash .dd-rows { display: flex; flex-direction: column; gap: 8px; }
.game-digitdash .dd-prow { --pc: #c9b48d; background: #fff; border: 2.5px solid var(--line); border-radius: 16px; padding: 8px 12px; display: flex; flex-direction: column; gap: 6px; }
.game-digitdash .dd-prow.active { border-color: var(--pc); box-shadow: 0 0 0 4px color-mix(in srgb, var(--pc) 22%, transparent); }
.game-digitdash .dd-prow.win { border-color: var(--pc); }
.game-digitdash .dd-prow.best { background: #fffaf0; border: 2.5px dashed #d9a21b; }
.game-digitdash .dd-pname { display: flex; align-items: center; gap: 8px; font-weight: 800; flex-wrap: wrap; }
.game-digitdash .dd-pts { margin-left: auto; font-size: 1.2rem; color: var(--pc); }
.game-digitdash .dd-badge { font-size: .78rem; font-weight: 800; background: color-mix(in srgb, var(--pc) 15%, white); color: var(--ink); padding: 2px 8px; border-radius: 99px; }
.game-digitdash .dd-badge.gold { background: #fff0bf; }
.game-digitdash .dd-line { font-weight: 800; font-variant-numeric: tabular-nums; }
.game-digitdash .dd-tpl { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
.game-digitdash .dd-grp { display: flex; gap: 5px; }
.game-digitdash .dd-slot { --sz: 58px; width: var(--sz); height: calc(var(--sz) * 1.12); border-radius: 12px; border: 0; font-size: 2rem; font-weight: 800; color: var(--ink);
  background: linear-gradient(#e9dfcb, #f4ecdc); box-shadow: inset 0 3px 6px rgba(90,60,20,.28), inset 0 -1px 0 rgba(255,255,255,.7); transition: transform .15s; padding: 0; }
.game-digitdash .dd-slot.open { background: linear-gradient(#fff, #fbf5e8); box-shadow: inset 0 2px 4px rgba(90,60,20,.18), 0 0 0 3px var(--pc); cursor: pointer; }
.game-digitdash .dd-slot.open:active { transform: scale(.94); }
.game-digitdash .dd-slot:disabled { opacity: 1; pointer-events: none; }
.game-digitdash .dd-slot.full { background: linear-gradient(160deg, #fffdf7, #f0e2c4 70%, #e2cfa6); box-shadow: 0 4px 0 #bca274, 0 6px 10px rgba(80,55,20,.18); transform: translateY(-2px); }
.game-digitdash .dd-slot.pop { animation: dd-pop .3s ease-out; }
/* R5: the digit that flies from the spun tile into a box, and the points chip */
.td-fx-token.dd-tokw { border-radius: 12px; box-shadow: none; }
.td-fx-token .dd-tok { display: flex; width: 100%; height: 100%; align-items: center; justify-content: center; border-radius: 12px; font-weight: 800; color: #23303a;
  font-family: var(--td-font, system-ui, sans-serif); background: linear-gradient(160deg, #fffdf7, #f0e2c4 70%, #e2cfa6); box-shadow: 0 4px 0 #bca274, 0 8px 14px rgba(80,55,20,.25); }
.td-fx-token .dd-ptok { display: flex; width: 100%; height: 100%; border-radius: 50%; align-items: center; justify-content: center;
  color: #fff; font: 900 15px/1 var(--td-font, system-ui, sans-serif); }
.game-digitdash .dd-slot.rej { background: repeating-linear-gradient(45deg, #f7e1da, #f7e1da 6px, #fbeee9 6px, #fbeee9 12px); box-shadow: inset 0 0 0 2px #e4572e55; }
.game-digitdash .dd-slot.rej.full { background: #fbeee9; color: #b3261e; text-decoration: line-through; box-shadow: inset 0 0 0 2px #e4572e; transform: none; }
.game-digitdash .dd-slot.rej.open { box-shadow: 0 0 0 3px var(--pc); }
.game-digitdash .dd-tpl.gold .dd-slot.full { background: linear-gradient(160deg, #fff7d6, #f4d77a 70%, #e2b53c); box-shadow: 0 4px 0 #b88b17, 0 6px 10px rgba(120,80,0,.2); }
.game-digitdash .dd-tpl.gold .dd-slot.rej.full { background: #fbeee9; box-shadow: inset 0 0 0 2px #e4572e; transform: none; }
.game-digitdash .dd-op { font-size: 1.8rem; font-weight: 800; color: var(--ink); }
.game-digitdash .dd-op.dot { font-size: 2.2rem; margin-right: -6px; }
.game-digitdash .dd-op.tgt { font-size: 1.1rem; color: var(--muted); background: #f3ead8; padding: 4px 10px; border-radius: 99px; }
.game-digitdash .dd-frac { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; }
.game-digitdash .dd-fbar { width: 100%; height: 4px; border-radius: 2px; background: var(--ink); }
.game-digitdash .dd-rejwrap { display: inline-flex; align-items: center; gap: 4px; margin-left: 6px; padding-left: 10px; border-left: 2px dashed var(--line); }
.game-digitdash .dd-rejlab { font-size: 1.3rem; }
.game-digitdash .dd-result { display: flex; flex-direction: column; gap: 8px; }
.game-digitdash .dd-res-seq { display: flex; gap: 4px; align-items: center; flex-wrap: wrap; font-weight: 800; }
.game-digitdash .dd-prow.paper .dd-slot { --sz: 52px; }
/* R6: place-value labels; covered rows; the gap to the best; the big digits on paper */
.game-digitdash .dd-tpl.pv { padding-top: 15px; }
.game-digitdash .dd-tpl.pv .dd-slot { position: relative; overflow: visible; }
.game-digitdash .dd-tpl.pv .dd-slot[data-pv]::before { content: attr(data-pv); position: absolute; left: 0; right: 0; top: -16px; font-size: 11px; line-height: 14px;
  font-weight: 800; color: var(--muted); text-align: center; pointer-events: none; }
.game-digitdash .dd-tpl.pv .dd-slot.full[data-pv]::before { top: -14px; }
.game-digitdash .dd-slot.masked { background: repeating-linear-gradient(135deg, #e6dcc8 0 6px, #efe7d6 6px 12px); box-shadow: inset 0 2px 4px rgba(90,60,20,.18); }
.game-digitdash .dd-hid { font-weight: 700; }
.game-digitdash .dd-gap { color: var(--muted); font-weight: 700; }
.game-digitdash .dd-paperdigits { display: flex; gap: 16px; justify-content: center; align-items: center; flex-wrap: wrap; }
.game-digitdash .dd-bigd { width: 200px; height: 236px; border-radius: 26px; display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: linear-gradient(#fffdf6, #f1e5cc); border: 3px solid #cdb88f; box-shadow: 0 6px 0 #b59c6c, 0 10px 18px rgba(0,0,0,.15); }
.game-digitdash .dd-bigd b { font-size: 10rem; line-height: 1; font-weight: 800; color: var(--ink); }
.game-digitdash .dd-bigd.u b { text-decoration: underline; text-decoration-thickness: 8px; text-underline-offset: 10px; }
.game-digitdash .dd-bigd-l { font-size: .8rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.game-digitdash .dd-bigd.far { transform: rotate(180deg); }
.game-digitdash .dd-play.paper .dd-digit { display: none; }
@media (min-width: 900px) and (orientation: landscape) {
  .game-digitdash .dd-play { max-width: 1140px; display: grid; grid-template-columns: 310px minmax(0, 1fr); column-gap: 16px; row-gap: 10px; align-items: start;
    grid-template-areas: "top top" "goal banner" "goal main" "spin main" "rest main"; grid-template-rows: auto auto auto auto 1fr; }
  .game-digitdash .dd-play.paper { grid-template-areas: "goal banner" "goal main" "spin main" "rest main"; }
  .game-digitdash .dd-a-top { grid-area: top; }
  .game-digitdash .dd-a-goal { grid-area: goal; }
  .game-digitdash .dd-a-banner { grid-area: banner; }
  .game-digitdash .dd-a-spin { grid-area: spin; flex-wrap: wrap; justify-content: flex-start; }
  .game-digitdash .dd-a-main { grid-area: main; }
  .game-digitdash .dd-a-rest { grid-area: rest; justify-content: flex-start; }
  .game-digitdash .dd-goal-tx { min-width: 0; flex: 1 1 180px; }
  .game-digitdash .dd-spinside { flex: 1; }
  .game-digitdash .dd-spinbtns { flex-wrap: wrap; }
  .game-digitdash .dd-spinbtns .btn { flex: 1 1 100%; }
  .game-digitdash .dd-prow.live .dd-op.tgt { display: none; }
  .game-digitdash .dd-wheelbox { width: 130px; height: 130px; }
  .game-digitdash .dd-digit { width: 72px; height: 84px; font-size: 3rem; }
  .game-digitdash .dd-spin { min-width: 0; flex: 1; }
}
@media (max-width: 520px) {
  .game-digitdash .dd-play { gap: 8px; }
  .game-digitdash .dd-goal { padding: 6px 10px; gap: 8px; flex-wrap: nowrap; align-items: flex-start; }
  .game-digitdash .dd-goal.playing .full { display: none; }
  .game-digitdash .dd-goal.playing .short { display: inline; }
  .game-digitdash .dd-goal .dd-hintbtn { padding: 4px 10px; font-size: .9rem; }
  .game-digitdash .dd-goal { flex-wrap: wrap; }
  .game-digitdash .dd-goal-tx { min-width: 0; flex: 1 1 150px; }
  .game-digitdash .dd-goal-k { font-size: .7rem; }
  .game-digitdash .dd-goal-tx b { font-size: 1rem; }
  .game-digitdash .dd-prow.live { display: grid; grid-template-columns: 62px minmax(0, 1fr); align-items: center; column-gap: 6px; }
  .game-digitdash .dd-prow.live .dd-pname { flex-direction: column; align-items: flex-start; gap: 0; font-size: .9rem; line-height: 1.15; overflow: hidden; }
  .game-digitdash .dd-prow.live .dd-pname .dot { width: 14px; height: 14px; }
  .game-digitdash .dd-prow.live .dd-op.tgt { display: none; }
  .game-digitdash .dd-slot { height: 48px; }
  .game-digitdash .dd-rejwrap { margin-left: 0; padding-left: 6px; }
  .game-digitdash .dd-rejlab { font-size: 1rem; }
  .game-digitdash .turn { font-size: 1.05rem; padding: 8px 10px; }
  .game-digitdash .dd-goal-ic { width: 40px; height: 40px; font-size: 1.4rem; }
  .game-digitdash .dd-goal-tx { font-size: .92rem; }
  .game-digitdash .dd-wheelbox { width: 96px; height: 96px; }
  .game-digitdash .dd-pointer { top: -4px; margin-left: -9px; border-left-width: 9px; border-right-width: 9px; border-top-width: 18px; }
  .game-digitdash .dd-seq .small { display: none; }
  .game-digitdash .dd-chip { width: 24px; height: 26px; font-size: .9rem; }
  .game-digitdash .dd-spinarea { gap: 10px; }
  .game-digitdash .dd-digit { width: 54px; height: 62px; font-size: 2.3rem; border-radius: 12px; }
  .game-digitdash .dd-spin { min-width: 0; flex: 1; }
  .game-digitdash .dd-slot { --sz: 44px; font-size: 1.6rem; border-radius: 10px; }
  .game-digitdash .dd-grp { gap: 4px; }
  .game-digitdash .dd-tpl { gap: 6px 6px; }
  .game-digitdash .dd-op { font-size: 1.4rem; }
  .game-digitdash .dd-prow { padding: 6px 8px; }
  .game-digitdash .dd-bigd { width: 130px; height: 150px; border-radius: 18px; }
  .game-digitdash .dd-bigd b { font-size: 6.2rem; }
  .game-digitdash .dd-tpl.pv { padding-top: 13px; }
  .game-digitdash .dd-tpl.pv .dd-slot[data-pv]::before { font-size: 10px; top: -14px; }
}
@media (prefers-reduced-motion: reduce) { .game-digitdash .dd-wheel { transition: none; } }
/* iPad portrait: the wheel, the spun digit and the slots grow to fill the screen */
@media (min-width: 700px) and (min-height: 1000px) and (orientation: portrait) {
  .game-digitdash .dd-wheelbox { width: 210px; height: 210px; }
  .game-digitdash .dd-pointer { top: -8px; }
  .game-digitdash .dd-digit { width: 110px; height: 126px; font-size: 4.6rem; border-radius: 20px; }
  .game-digitdash .dd-spinarea { gap: 26px; }
  .game-digitdash .dd-spin { min-height: 64px; font-size: 1.25rem; }
  .game-digitdash .dd-slot { --sz: 76px; font-size: 2.6rem; border-radius: 14px; }
  .game-digitdash .dd-prow.paper .dd-slot { --sz: 64px; }
  .game-digitdash .dd-op { font-size: 2.3rem; }
  .game-digitdash .dd-grp { gap: 7px; }
  .game-digitdash .dd-chip { width: 36px; height: 36px; font-size: 1.15rem; }
}
.rd-digitdash { display: block; width: 100%; max-width: 340px; height: auto; margin: 8px 0; font-family: inherit; }
.rd-digitdash .rd-h { font-size: 13px; font-weight: 800; fill: #23303a; }
.rd-digitdash .rd-l { font-size: 13px; font-weight: 700; fill: #66707a; }
.rd-digitdash .rd-d { font-size: 22px; font-weight: 800; fill: #23303a; }
/* R3 reduced motion: keep every state change, drop the movement */
@media (prefers-reduced-motion: reduce) {
  .game-digitdash *, .game-digitdash *::before, .game-digitdash *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important; transition-duration: .01ms !important; }
}
/* level badge (same look in every maths game) */
.game-digitdash .lvl { display: inline-flex; align-items: center; gap: 6px; padding: 3px 11px 3px 9px; border-radius: 999px; font-size: .82rem; font-weight: 800; white-space: nowrap; line-height: 1.5; }
.game-digitdash .lvl.medium { background: #fbeccd; color: #6b4a00; }
.game-digitdash .lvl.advanced { background: var(--rail); color: #fff; }
.game-digitdash .lvl i { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
.game-digitdash .lvl i b { width: 4px; border-radius: 1px; background: currentColor; opacity: .3; }
.game-digitdash .lvl i b:nth-child(1) { height: 5px; } .game-digitdash .lvl i b:nth-child(2) { height: 8px; } .game-digitdash .lvl i b:nth-child(3) { height: 12px; }
.game-digitdash .lvl.medium i b:nth-child(-n+2), .game-digitdash .lvl.advanced i b { opacity: 1; }
`;
    document.head.appendChild(st);
  }
})();
