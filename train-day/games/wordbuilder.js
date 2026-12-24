// games/wordbuilder.js — Word Builder: seven letters in a ring, one in the middle that every word must use.
// Take turns (most points) or Team (reach a target together). Puzzles are picked so the kid-safe common list
// (TD.WORDS.common) has 20–60 words; any word TD.WORDS.isWord accepts also counts. Only kid-safe words are shown.
(function () {
  'use strict';

  const bit = (c) => 1 << (c.charCodeAt(0) - 97);
  const maskOf = (w) => { let m = 0; for (const c of w) m |= bit(c); return m; };
  const pop = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; };

  let WB_CACHE = null;
  function wbPool() {
    const W = TD.WORDS || { common: [] };
    if (WB_CACHE && WB_CACHE.n === W.common.length) return WB_CACHE;
    const words = [...new Set(W.common.filter((w) => /^[a-z]{3,}$/.test(w)))].map((w) => ({ w, m: maskOf(w) }));
    const seeds = words.filter((x) => pop(x.m) === 7 && !(x.m & bit('s')));
    return (WB_CACHE = { n: W.common.length, words, seeds });
  }
  // Pick 7 letters (centre first) with 20–60 kid-safe words of at least minLen letters.
  function makePuzzle(minLen, recent) {
    const pool = wbPool();
    const seeds = TD.shuffle(pool.seeds);
    for (const sd of seeds.slice(0, 400)) {
      const M = sd.m;
      const letters = [...'abcdefghijklmnopqrstuvwxyz'].filter((c) => M & bit(c));
      const sig = letters.join('');
      if (recent && recent.includes(sig)) continue;
      const inside = pool.words.filter((x) => x.w.length >= minLen && (x.m & ~M) === 0);
      for (const c of TD.shuffle(letters)) {
        const ans = inside.filter((x) => x.m & bit(c)).map((x) => x.w);
        if (ans.length >= 20 && ans.length <= 60) {
          return { letters: [c].concat(letters.filter((x) => x !== c)), answers: ans.sort(), sig };
        }
      }
    }
    return null;
  }

  // rules picture: the ring with a found word
  const WB_SVG = (() => {
    const L = ['a', 'p', 'i', 'n', 't', 'e', 'r'];
    const cx = 120, cy = 118, R = 70;
    let out = '<rect x="0" y="0" width="340" height="236" rx="14" fill="#fffdf8" stroke="#e4dccd" stroke-width="2"/>';
    out += `<circle cx="${cx}" cy="${cy}" r="100" fill="#f3ead8"/>`;
    for (let k = 0; k < 6; k++) {
      const a = (k * 60 - 90) * Math.PI / 180;
      const x = (cx + R * Math.cos(a)).toFixed(1), y = (cy + R * Math.sin(a)).toFixed(1);
      out += `<circle cx="${x}" cy="${y}" r="27" fill="#fff" stroke="#cfc4b0" stroke-width="2"/><text x="${x}" y="${(+y + 9).toFixed(1)}" font-size="26" font-weight="800" text-anchor="middle" fill="#23303a">${L[k + 1].toUpperCase()}</text>`;
    }
    out += `<circle cx="${cx}" cy="${cy}" r="31" fill="#f2b632" stroke="#b9860f" stroke-width="3"/><text x="${cx}" y="${cy + 10}" font-size="30" font-weight="900" text-anchor="middle" fill="#3b2a00">A</text>`;
    const found = [['PAINTER', '#e4572e', '14'], ['PAIN', '#2a9d8f', '4'], ['TRAP', '#7b5ea7', '4'], ['PIRATE', '#e4572e', '6']];
    found.forEach(([w, col, pts], i) => {
      const y = 34 + i * 46;
      out += `<rect x="218" y="${y}" width="116" height="34" rx="10" fill="${i ? '#fff' : '#fff4c9'}" stroke="${col}" stroke-width="3"/><text x="226" y="${y + 23}" font-size="14" font-weight="800" fill="#23303a">${w}</text>`;
      out += `<text x="325" y="${y + 23}" font-size="13" font-weight="800" text-anchor="end" fill="#5c6670">${pts}</text>`;
    });
    return `<svg class="rd-wordbuilder" viewBox="0 0 340 236" width="340" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="Seven letters in a ring with A in the middle, and words found">${out}</svg>`;
  })();

  TD.register({
    id: 'wordbuilder',
    title: 'Word Builder',
    icon: '🌼',
    kind: 'board',
    players: '2–3',
    time: '15 min',
    skills: ['words', 'observation', 'teamwork'],
    coach: [
      'Which endings can you make with these letters: -ING, -ED, -ER, -LY?',
      'Take a word someone found. Can you add one letter to make a new word?',
      'Which two letters often sit together? Try them at the start of a word.',
      'Can you use a letter twice? Try it.',
      'Which letter has nobody used yet? Find a word with it.',
      'Is there a long word hiding here? Try to use all seven.',
    ],
    debrief: [
      'Which word are you proudest of? Why?',
      'Look at the missed words. Which one should you have seen?',
      'Did a word someone else found help you find another?',
      'Did shuffling the letters help? Why might it?',
    ],
    blurb: 'Seven letters in a ring. Make words that use the middle letter. Longer words score more.',
    rules: `
    <h3>Goal</h3>
    <p class="goal">Make words from the seven letters. Every word uses the middle letter.</p>
    <h3>Setting up</h3>
    <p>2 or 3 players share this iPad. Pick <b>Take turns</b> or <b>Team</b>. Each player has a shortest word: 4 letters unless you change it. New to it? Tap <b>🧭 Show me how</b> for a guided first turn.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Say your word out loud.</li>
      <li>Tap its letters in the ring, or drag them up to the line. You can use a letter more than once.</li>
      <li>Tap <b>Enter</b>. A good word goes on the list in your colour.</li>
      <li>A rare word, like INTI? The iPad asks the table if anyone knows what it means. If nobody does, it doesn't count.</li>
      <li>Can't find one? Tap <b>Pass</b>.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Take turns: most points when everyone passes in a row. Team: reach the target together.</p>
    <h3>Picture</h3>
    <p>A is in the middle, so every word has an A. PAINTER uses all seven letters, so it gets 7 extra points.</p>
    ${WB_SVG}
    <hr>
    <h3>Points</h3>
    <ul>
      <li>A word scores one point for each letter. PAIN scores 4.</li>
      <li>A word that uses all seven letters scores 7 extra points.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Tap <b>🔀 Shuffle</b>. New neighbours help you see new words.</li>
      <li>Try endings: -ING, -ED, -ER. Try one word plus one letter.</li>
      <li>The 💡 button tells you how many words start with a letter. Tap again for the first two letters.</li>
    </ul>
    <h3>Head start</h3>
    <p>Set the <b>shortest word</b> for each player: 3 letters for the child, 5 for an adult. Everyone can see it. Or play Team. The child types every word, and anyone can say one.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Only words about one topic count, like food or animals. Check by eye.</li>
      <li>Each player picks a secret letter. Words with it score double. Keep score on paper.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Making words from a set of letters is an old parlour game. Newspapers print puzzles like this one. Some use a star or a wheel of letters.</p>
    <h3>Take back and saving</h3>
    <p>Tap <b>↶ Take back</b> twice to take back the last word. If you close the app, tap Continue next time.</p>`,

    mount(root) {
      const { h } = TD;
      const KEY = 'wordbuilder:game', OKEY = 'wordbuilder:opts', RKEY = 'wordbuilder:recent';
      const opts = Object.assign({ mode: 'turns', minLen: 4, goal: 'm' }, TD.store.get(OKEY, {}));
      let S = null, alive = true;
      let entry = '', msg = '', msgCls = '', hintStep = 0, hintWord = null, undoArmed = false, finArmed = false, flash = null;
      let rejected = '', gen = 0; // rejected: a word that was not allowed, shown struck out until the next tap
      let overShown = false;
      // ask: a word from the big dictionary waiting for the table's answer. msgFor: the entry a "fix it" message is about
      // (too short, no middle letter), so the letters stay and the message shows until she changes them. sheet: all words.
      let ask = '', msgFor = null, sheet = false;
      injectCss();

      // ---------- motion (R5) ----------
      // The page is always painted in its end state first; these timelines only animate from the older look, so a tap,
      // Take back, reduced motion or no GSAP all leave it right.
      const LIVE = new Set();
      const play = (build) => new Promise((res) => {
        const g = window.gsap;
        if (!g) { res(); return; }
        const t = g.timeline({ onComplete: () => { LIVE.delete(t); res(); } });
        build(t);
        LIVE.add(t);
        if (TD.fx.still() || !t.duration()) t.progress(1);
      });
      const settle = () => { for (const t of Array.from(LIVE)) t.progress(1); TD.fx.skip(); };
      // TD.fx.wait resolves at once while GSAP is loaded (td-fx bug, reported), so pauses use a tracked empty tween.
      const pause = (ms) => play((tl) => tl.to({}, { duration: ms / 1000 }));
      // A letter goes into the word: it flies there from the ring (a tap) or from where it was dropped (a drag).
      function addLetter(c, fromPt) {
        settle();
        if (entry.length >= 12) return;
        entry += c; msg = ''; rejected = ''; ask = '';
        TD.sound('tap'); renderPlay();
        const ls = root.querySelectorAll('.wb-entry span.l');
        if (ls.length && fromPt) TD.fx.move(ls[ls.length - 1], null, { from: fromPt, duration: 0.3, lift: 1.25 });
      }
      // Ring letters can also be dragged into the word. A short tap stays a tap.
      function dragRing() {
        TD.fx.undrag();
        const target = root.querySelector('.wb-entry');
        if (!target) return;
        root.querySelectorAll('.wb-ring .wb-l').forEach((b) => TD.fx.drag(b, {
          targets: () => [target], pickSound: null, dropSound: null,
          onDrop: (t, el) => { addLetter(el.getAttribute('data-l'), TD.fx.where(el)); },
        }));
      }

      const save = () => { if (S) TD.store.set(KEY, S); };
      const P = (i) => S.players[i];
      const U = (w) => w.toUpperCase();
      const centre = () => S.letters[0];
      const isPangram = (w) => pop(maskOf(w)) === 7;
      const ptsOf = (w) => w.length + (isPangram(w) ? 7 : 0);
      const GOALS = { s: 0.35, m: 0.55, b: 0.75 };

      // ---------- guided first turn (TD.guide) ----------
      // A step with `until: 'name'` waits for guideEvent('name') from the game; its Next button stays hidden.
      let gWait = null, wantGuide = false, guideTried = false;
      const setWait = (w) => { gWait = w; document.body.classList.toggle('wb-gwait', !!w); };
      function runGuide(steps) {
        const st = steps.map((x) => Object.assign({}, x, { next: x.next || !!x.until,
          target: () => { setWait(x.until || null); return typeof x.target === 'function' ? x.target() : root.querySelector(x.target); } }));
        return TD.guide(st, { id: 'wordbuilder' }).then(() => setWait(null));
      }
      function guideEvent(name) {
        if (gWait !== name) return;
        setWait(null);
        const b = document.querySelector('.td-guide-bubble .btn.primary');
        if (b) b.click();
      }
      function maybeGuide() {
        if (S.found.length || S.hist.length || (guideTried && !wantGuide)) return;
        guideTried = true;
        const steps = () => {
          const me = P(S.turn).name, nx = P((S.turn + 1) % S.players.length).name;
          return [
            { target: '.wb-main', text: me + ': spell a word of ' + minFor(S.turn) + ' letters or more with the gold middle letter ' + U(centre()) + '. Then tap ✓ Enter.', until: 'found' },
            { target: () => root.querySelector('.wb-found'), text: S.mode === 'team' ? 'Your word is on the list in your colour. Find ' + S.target + ' words together.' : 'Your word is on the list in your colour. 1 point for each letter.', next: true },
            { target: () => root.querySelector('.wb-tools'), text: 'Stuck? Tap 🔀 Shuffle, 💡 Hint or ⏭ Pass. Your go, ' + nx + '.', next: true },
          ];
        };
        if (wantGuide) { wantGuide = false; runGuide(steps()); }
        else TD.offerGuide('wordbuilder', () => runGuide(steps()));
      }

      function setup() {
        alive = true;
        TD.clear(root);
        const saved = TD.store.get(KEY, null);
        if (saved && saved.v === 1 && Array.isArray(saved.players) && saved.phase === 'play') {
          root.appendChild(h('div', { class: 'card wb-resume mb' },
            h('h2', null, 'A game is saved'),
            h('p', { class: 'muted' }, saved.players.map((p) => p.name).join(', ') + ' · ' + saved.found.length + ' word' + (saved.found.length === 1 ? '' : 's') + ' found'),
            h('div', { class: 'row mt' },
              h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'wb-opts' });
        const seg = (items, key) => h('div', { class: 'seg' }, items.map(([v, label]) => h('button', {
          class: 'seg-btn' + (opts[key] === v ? ' on' : ''),
          onclick: () => { opts[key] = v; TD.store.set(OKEY, opts); drawOpts(); },
        }, label)));
        const drawOpts = () => {
          TD.clear(extra);
          extra.appendChild(h('h3', null, 'How do you play?'));
          extra.appendChild(seg([['turns', '🏆 Take turns'], ['team', '🤝 Team']], 'mode'));
          extra.appendChild(h('p', { class: 'muted small' }, opts.mode === 'team'
            ? 'Take turns typing, but help each other. Reach the target together.'
            : 'One word each turn. Longer words score more. Most points wins.'));
          if (opts.mode === 'team') {
            extra.appendChild(h('h3', { class: 'mt' }, 'Target'));
            extra.appendChild(seg([['s', 'Small'], ['m', 'Medium'], ['b', 'Big']], 'goal'));
          }
          // Shortest word per person, stored by name: an open handicap (Shakti 3, Appa 5). Only the people playing are listed.
          extra.appendChild(h('h3', { class: 'mt' }, 'Shortest word (letters)'));
          opts.minBy = opts.minBy || {};
          setupNames().forEach((nm) => {
            const cur = opts.minBy[nm] || opts.minLen || 4;
            extra.appendChild(h('div', { class: 'wb-minrow' }, h('span', { class: 'wb-minname' }, nm),
              h('div', { class: 'seg' }, [3, 4, 5].map((n) => h('button', {
                class: 'seg-btn' + (cur === n ? ' on' : ''), onclick: () => { opts.minBy[nm] = n; TD.store.set(OKEY, opts); drawOpts(); },
              }, String(n))))));
          });
          extra.appendChild(h('p', { class: 'muted small' }, 'Fewer letters is easier. Give the youngest 3 and an adult 5.'));
          extra.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => {
            wantGuide = true; const go = root.querySelector('.setup .btn.primary.big'); if (go) go.click();
          } }, '🧭 Show me how (a guided first turn)')));
        };
        drawOpts();
        TD.playerSetup(root, { id: 'wordbuilder', min: 2, max: 3, title: "Who's building words?", extra }, startNew);
        optsSync = drawOpts; seenNames = ''; syncOpts();
      }
      // The setup card's people right now. TD.playerSetup has no count callback yet, so read its name boxes and redraw
      // the options when the count or a name changes.
      let optsSync = null, seenNames = '';
      function setupNames() {
        const ins = root.querySelectorAll('.setup .name-input'), d = TD.names();
        return ins.length ? Array.from(ins).map((x, i) => x.value.trim() || d[i]) : d;
      }
      function syncOpts() {
        if (!optsSync || !root.querySelector('.setup')) return;
        const k = setupNames().join('|');
        if (k !== seenNames) { seenNames = k; optsSync(); }
      }
      root.addEventListener('click', syncOpts);
      root.addEventListener('input', syncOpts);

      function startNew(players) {
        const recent = TD.store.get(RKEY, []);
        const minBy = players.map((p) => (opts.minBy && opts.minBy[p.name]) || opts.minLen || 4);
        const pz = makePuzzle(Math.min(...minBy), recent);
        if (!pz) {
          TD.clear(root);
          root.appendChild(h('div', { class: 'card' }, h('p', null, 'The word list is not ready yet. Try again in a moment.'), h('button', { class: 'btn', onclick: setup }, 'Back')));
          return;
        }
        TD.store.set(RKEY, recent.concat(pz.sig).slice(-40));
        S = {
          v: 1, players, mode: opts.mode, minLen: Math.min(...minBy), minBy, letters: pz.letters, outer: TD.shuffle(pz.letters.slice(1)),
          answers: pz.answers, found: [], scores: players.map(() => 0), turn: 0, passes: 0, phase: 'play', hist: [],
          target: opts.mode === 'team' ? Math.max(8, Math.round(pz.answers.length * GOALS[opts.goal || 'm'])) : 0,
        };
        overShown = false;
        clearUi(); save(); renderPlay();
      }
      function resume() {
        clearUi();
        overShown = S.phase === 'over';
        if (S.phase === 'over') renderOver(); else renderPlay();
      }
      const clearUi = () => { rejected = ''; entry = ''; msg = ''; msgCls = ''; hintStep = 0; hintWord = null; undoArmed = false; finArmed = false; ask = ''; msgFor = null; sheet = false; };
      // Each player's shortest word (older saves have one length for everyone).
      const minFor = (i) => (S.minBy && S.minBy[i]) || S.minLen;

      // ---------- actions ----------
      function snapshot() {
        S.hist.push(JSON.stringify({ found: S.found, scores: S.scores, turn: S.turn, passes: S.passes }));
        if (S.hist.length > 80) S.hist.shift();
      }
      const nextTurn = () => { S.turn = (S.turn + 1) % S.players.length; };
      function submit(known) {
        settle();
        const w = entry;
        // Not a word, or found already: shown struck out, gone at the next tap.
        const bad = (m) => {
          msg = m + ' '; msgCls = 'bad'; rejected = entry; entry = ''; ask = ''; msgFor = null; renderPlay();
          TD.fx.shake(root.querySelector('.wb-entry'), { px: 9, sound: 'nope' });
        };
        // Too short or no middle letter: the letters stay, so she only adds what is missing.
        const fix = (m) => {
          msg = m + ' '; msgCls = 'bad'; msgFor = entry; renderPlay();
          TD.fx.shake(root.querySelector('.wb-entry'), { px: 9, sound: 'nope' });
        };
        if (!w) return bad(P(S.turn).name + ': tap letters in the ring first.');
        const need = minFor(S.turn);
        if (w.length < need) return fix(U(w) + ' is too short. ' + P(S.turn).name + ' needs ' + need + ' letters or more.');
        if (!w.includes(centre())) return fix('Every word needs the middle letter, ' + U(centre()) + '. Add it.');
        const prev = S.found.find((f) => f.w === w);
        if (prev) return bad(P(prev.p).name + ' already found ' + U(w) + '.');
        if (!(S.answers.includes(w) || TD.WORDS.isWord(w))) return bad(U(w) + ' is not in the word list. Try another word.');
        // A word from the big dictionary only: ask the table, so mashing letters doesn't score.
        if (!S.answers.includes(w) && !known) { ask = w; msgFor = null; TD.sound('tap'); renderPlay(); return; }
        ask = ''; msgFor = null;
        snapshot();
        const pts = ptsOf(w);
        const who = S.turn, from = TD.fx.where(root.querySelector('.wb-entry'));
        S.found.push({ w, p: who, pts });
        S.scores[who] += pts;
        S.passes = 0;
        flash = w;
        const pg = isPangram(w);
        entry = ''; hintStep = 0; hintWord = null; undoArmed = false; finArmed = false;
        TD.sound('chime');
        guideEvent('found');
        if (S.mode === 'team' && S.found.length >= S.target) { finish(true); return; }
        nextTurn();
        msg = S.mode === 'team'
          ? (pg ? '🌟 ' + U(w) + ' uses all seven letters. ' : '✅ ' + U(w) + '. ') + (S.target - S.found.length) + ' more word' + (S.target - S.found.length === 1 ? '' : 's') + ' to go. '
          : (pg ? '🌟 ' + U(w) + ' uses all seven letters: ' : '✅ ' + U(w) + ': ') + pts + ' points for ' + P(who).name + '. ';
        msgCls = 'ok';
        save(); renderPlay();
        // The word flies from the entry line into the found list, and the score rolls up.
        const chip = root.querySelector('.wb-chip.new');
        if (chip) TD.fx.move(chip, null, { from, duration: 0.45, lift: 1.15 }).then(() => { if (pg && chip.isConnected) TD.fx.burst(chip, P(who).color, { n: 12, spread: 60 }); });
        const cell = root.querySelectorAll('.wb-score .pscore b')[who];
        if (cell) TD.fx.count(cell, S.scores[who] - pts, S.scores[who]);
        // All seven: the ring lights up letter by letter, so the table sees "all seven" where the letters are.
        if (pg) TD.fx.glowLine(Array.from(root.querySelectorAll('.wb-ring .wb-l:not(.mid)')).concat([root.querySelector('.wb-ring .wb-l.mid')]), P(who).color, { gap: 0.09 });
        const bar = root.querySelector('.wb-progress b');
        if (bar) TD.fx.pop(bar);
      }
      function pass() {
        settle();
        snapshot();
        const who = S.turn;
        S.passes++;
        entry = ''; rejected = ''; hintStep = 0; hintWord = null; undoArmed = false; finArmed = false; ask = ''; msgFor = null;
        TD.sound('tap');
        if (S.mode === 'turns' && S.passes >= S.players.length) { finish(true); return; }
        nextTurn();
        msg = P(who).name + ' passed. ';
        msgCls = '';
        save(); renderPlay();
      }
      function undo() {
        settle();
        if (!S.hist.length) return;
        Object.assign(S, JSON.parse(S.hist.pop()));
        clearUi();
        msg = 'Took back the last turn. ';
        save(); renderPlay();
      }

      // ---------- play ----------
      function ring() {
        const box = h('div', { class: 'wb-ring' });
        const btn = (c, x, y, mid) => h('button', {
          class: 'wb-l' + (mid ? ' mid' : ''), style: `left:${x}%;top:${y}%`, 'data-l': c, 'aria-label': 'Letter ' + U(c),
          onclick: (e) => addLetter(c, TD.fx.where(e.currentTarget)),
        }, U(c));
        S.outer.forEach((c, k) => {
          const a = (k * 60 - 90) * Math.PI / 180;
          box.appendChild(btn(c, 50 + 33 * Math.cos(a), 50 + 33 * Math.sin(a), false));
        });
        box.appendChild(btn(centre(), 50, 50, true));
        return box;
      }

      // During play the newest word comes first and the head opens every word, A to Z. At the end: A to Z.
      function foundList(playing) {
        const list = h('div', { class: 'wb-found' });
        const sorted = playing ? S.found.slice().reverse() : S.found.slice().sort((a, b) => (a.w < b.w ? -1 : 1));
        const n = S.found.length, title = n + ' word' + (n === 1 ? '' : 's') + ' found';
        list.appendChild(h('div', { class: 'wb-found-head' },
          playing && n ? h('button', { class: 'wb-allbtn', onclick: () => { settle(); sheet = true; renderPlay(); } }, title + ' ▸') : h('b', null, title),
          S.mode === 'team' ? h('span', { class: 'muted' }, 'target ' + S.target) : null));
        const chips = h('div', { class: 'wb-chips' });
        if (!sorted.length) chips.appendChild(h('p', { class: 'muted small' }, 'No words yet. Every word must use the middle letter.'));
        for (const f of sorted) {
          chips.appendChild(h('span', { class: 'wb-chip' + (f.w === flash ? ' new' : '') + (isPangram(f.w) ? ' star' : ''), style: '--pc:' + P(f.p).color },
            U(f.w), S.mode === 'team' ? null : h('i', null, String(f.pts))));
        }
        list.appendChild(chips);
        return list;
      }

      function sheetOverlay() {
        if (!sheet) return null;
        const close = () => { sheet = false; renderPlay(); };
        return h('div', { class: 'wb-hint-ov', onclick: (e) => { if (e.target === e.currentTarget) close(); } },
          h('div', { class: 'wb-hint card wb-sheet' }, foundList(false), h('button', { class: 'btn primary wide mt', onclick: close }, 'Back to the letters')));
      }
      function hintOverlay() {
        if (!hintStep) return null;
        const left = S.answers.filter((w) => !S.found.some((f) => f.w === w));
        if (!hintWord || !left.includes(hintWord)) hintWord = left.length ? TD.pick(left) : null;
        const box = h('div', { class: 'wb-hint card' }, h('h2', null, '💡 Hint'));
        if (!hintWord) box.appendChild(h('p', null, 'You found every everyday word I know. Try for longer ones.'));
        else {
          const first = hintWord[0];
          const n = left.filter((w) => w[0] === first).length;
          box.appendChild(h('p', null, left.length + ' everyday word' + (left.length === 1 ? ' is' : 's are') + ' still hiding. ' + n + ' of them start' + (n === 1 ? 's' : '') + ' with ' + U(first) + '. Can you find one?'));
          if (hintStep === 1) box.appendChild(h('button', { class: 'btn ghost mt', onclick: () => { hintStep = 2; renderPlay(); } }, 'Show me more'));
          else box.appendChild(h('p', { class: 'wb-yes' }, 'One word starts with ' + U(hintWord.slice(0, 2)) + ' and has ' + hintWord.length + ' letters.'));
        }
        box.appendChild(h('button', { class: 'btn primary wide mt', onclick: () => { hintStep = 0; renderPlay(); } }, 'Back to the letters'));
        return h('div', { class: 'wb-hint-ov', onclick: (e) => { if (e.target === e.currentTarget) { hintStep = 0; renderPlay(); } } }, box);
      }

      function renderPlay() {
        if (!alive) return;
        TD.clear(root);
        const p = P(S.turn);
        const banner = TD.turnBanner();
        banner.set(p, S.mode === 'team' ? p.name + ' types · everyone helps' : p.name + "'s turn");
        let top;
        if (S.mode === 'team') {
          const pct = Math.min(100, Math.round(100 * S.found.length / S.target));
          top = h('div', { class: 'wb-progress' }, h('div', { class: 'wb-bar' }, h('i', { style: 'width:' + pct + '%' })),
            h('b', null, S.found.length + ' of ' + S.target + ' words'));
        } else {
          top = TD.scorebar(S.players); top.update(S.scores, S.turn); top.classList.add('wb-score');
        }
        const need = minFor(S.turn), task = p.name + ': make a word of ' + need + '+ letters with ' + U(centre()) + ' in it.';
        const status = ask && ask === entry ? U(ask) + ' is in the big dictionary. Does anyone know what it means?'
          : entry && msgFor === entry ? msg
            : entry ? p.name + ': tap Enter when your word is ready.'
              : msg ? msg + task : task;
        const keepCls = msgCls && (!entry || msgFor === entry) ? ' ' + msgCls : '';
        const word = h('div', { class: 'wb-entry' + (entry ? '' : ' empty') + (!entry && rejected ? ' no' : '') },
          entry ? [...entry].map((c) => h('span', { class: 'l' + (c === centre() ? ' c' : '') }, U(c)))
            : rejected ? [...rejected].map((c) => h('span', { class: 'l' }, U(c))) : h('span', { class: 'ph' }, 'tap or drag letters'));
        const controls = h('div', { class: 'wb-ctrl' },
          h('button', { class: 'btn ghost', 'aria-label': 'Delete', disabled: !entry, onclick: () => { settle(); entry = entry.slice(0, -1); renderPlay(); } }, '⌫ Delete'),
          h('button', { class: 'btn ghost', onclick: () => {
            settle();
            // The letters glide to their new places round the ring.
            const was = {}; root.querySelectorAll('.wb-ring .wb-l:not(.mid)').forEach((b, k) => { was[k] = TD.fx.where(b); });
            const old = S.outer.slice(); S.outer = TD.shuffle(S.outer); save(); TD.sound('slide'); renderPlay();
            const used = new Set();
            root.querySelectorAll('.wb-ring .wb-l:not(.mid)').forEach((b, k) => {
              const j = old.findIndex((c, i) => c === S.outer[k] && !used.has(i)); used.add(j);
              if (was[j]) TD.fx.move(b, null, { from: was[j], duration: 0.4, lift: 1 });
            });
          } }, '🔀 Shuffle'),
          h('button', { class: 'btn primary wb-enter', disabled: !entry, onclick: () => submit() }, '✓ Enter'));
        const askBox = h('div', { class: 'wb-ask' },
          h('button', { class: 'btn primary', onclick: () => submit(true) }, '✅ Yes, count it'),
          h('button', { class: 'btn ghost', onclick: () => { settle(); const w = ask; ask = ''; msg = 'Nobody knew ' + U(w) + ', so it doesn\'t count. '; msgCls = 'bad'; rejected = entry; entry = ''; msgFor = null; renderPlay(); } }, '❌ No'));
        const tools = h('div', { class: 'wb-tools' },
          h('button', { class: 'btn ghost', onclick: pass }, '⏭ Pass'),
          h('button', { class: 'btn ghost', onclick: () => { settle(); hintStep = 1; renderPlay(); } }, '💡 Hint'),
          S.hist.length ? h('button', { class: 'btn ghost', onclick: () => { settle(); if (!undoArmed) { undoArmed = true; renderPlay(); return; } undo(); } }, undoArmed ? 'Tap again to take back' : '↶ Take back') : null,
          h('button', { class: 'btn ghost', onclick: () => { settle(); if (!finArmed) { finArmed = true; renderPlay(); return; } finish(true); } }, finArmed ? 'Tap again to finish' : '🏁 Finish'));
        root.appendChild(h('div', { class: 'wb-play' },
          h('div', { class: 'wb-head' }, banner, top),
          h('div', { class: 'wb-main' },
            h('div', { class: 'wb-status' + keepCls }, status),
            word, ring(), ask && ask === entry ? askBox : controls, tools),
          h('div', { class: 'wb-side' }, foundList(true))));
        const ov = hintOverlay() || sheetOverlay();
        if (ov) root.appendChild(ov);
        flash = null;
        dragRing();
        maybeGuide();
      }

      // ---------- end ----------
      function missed() {
        const left = S.answers.filter((w) => !S.found.some((f) => f.w === w));
        const pg = left.filter(isPangram);
        const rest = TD.shuffle(left.filter((w) => !isPangram(w))).sort((a, b) => b.length - a.length);
        return { list: pg.concat(rest).slice(0, 8), total: left.length };
      }
      // now: the game ended on this device just now (not a resume), so the result shows on the board before the card.
      function finish(now) {
        S.phase = 'over';
        save();
        const g0 = ++gen;
        TD.fx.undrag(root);
        renderOver();
        if (overShown) return;
        overShown = true;
        let card, lit = null, col = '#2a9d8f';
        if (S.mode === 'team') {
          const hit = S.found.length >= S.target;
          card = () => TD.gameOver({ title: hit ? 'Target reached: ' + S.found.length + ' words' : S.found.length + ' of ' + S.target + ' words',
            sub: hit ? 'You found them together. Look at the missed words: which ones were close?' : 'Look at the missed words. Which ones could you have found?', color: '#2a9d8f', coop: true });
          if (hit) lit = [root.querySelector('.wb-over .wb-found')].filter(Boolean);
        } else {
          const best = Math.max(...S.scores);
          const wi = S.players.map((_, i) => i).filter((i) => S.scores[i] === best), win = wi.map(P);
          const each = S.players.map((pl, i) => { const n = S.found.filter((f) => f.p === i).length; return pl.name + ' ' + S.scores[i] + ' points (' + n + ' word' + (n === 1 ? '' : 's') + ')'; }).join(' · ');
          card = () => TD.gameOver({ title: win.length > 1 ? 'A tie: ' + win.map((x) => x.name).join(' and ') : win[0].name + ' wins!',
            sub: (win.length > 1 ? 'Most points: ' : win[0].name + "'s words scored the most points. ") + each + '.', color: win.length > 1 ? '#1f4e5f' : win[0].color,
            winner: win.length > 1 ? win : win[0], players: S.players });
          const cells = root.querySelectorAll('.wb-over .scorebar .pscore');
          lit = wi.map((i) => cells[i]).filter(Boolean);
          if (win.length === 1) col = win[0].color;
        }
        if (!now || !lit || !lit.length) { card(); return; }
        // On the board first: the winner's score (or, in Team, the seven letters) lights up.
        TD.fx.glowLine(lit, col, { gap: 0.06 }).then(() => { TD.fx.burst(lit[0], col, { n: 14, spread: 70 }); return pause(800); })
          .then(() => { if (alive && g0 === gen) card(); });
      }
      function renderOver() {
        if (!alive) return;
        TD.clear(root);
        const banner = TD.turnBanner();
        if (S.mode === 'team') banner.set({ color: '#2a9d8f' }, S.found.length >= S.target ? 'Target reached together' : S.found.length + ' of ' + S.target + ' words');
        else {
          const best = Math.max(...S.scores);
          const win = S.players.filter((_, i) => S.scores[i] === best);
          banner.set(win.length > 1 ? { color: '#1f4e5f' } : win[0], win.length > 1 ? 'A tie on ' + best + ' points' : win[0].name + ' wins with ' + best + ' points');
        }
        const m = missed();
        const sb = S.mode === 'turns' ? (() => { const s = TD.scorebar(S.players); s.update(S.scores, -1); return s; })() : null;
        root.appendChild(h('div', { class: 'wb-over' },
          banner, sb,
          h('div', { class: 'wb-over-grid' },
            h('div', { class: 'card' },
              h('div', { class: 'wb-letters' }, S.letters.map((c, i) => h('span', { class: i === 0 ? 'c' : '' }, U(c)))),
              foundList()),
            h('div', { class: 'card' },
              h('h3', null, 'Words you missed'),
              m.list.length ? h('div', { class: 'wb-chips' }, m.list.map((w) => h('span', { class: 'wb-chip miss' + (isPangram(w) ? ' star' : '') }, U(w), h('i', null, String(ptsOf(w))))))
                : h('p', null, 'None. You found every everyday word I know.'),
              m.total > m.list.length ? h('p', { class: 'muted small mt' }, 'And ' + (m.total - m.list.length) + ' more.') : null,
              h('p', { class: 'muted small mt' }, 'Which missed word would you have liked to find?'))),
          h('div', { class: 'game-over mt' }, h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { settle(); gen++; const ps = S.players; TD.store.del(KEY); startNew(ps.slice(1).concat(ps[0])); } }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { settle(); gen++; TD.store.del(KEY); S = null; setup(); } }, 'Change players')))));
      }

      function injectCss() {
        if (document.getElementById('css-wordbuilder')) return;
        const css = `
.game-wordbuilder .wb-resume { max-width: 520px; margin-left: auto; margin-right: auto; }
.game-wordbuilder .wb-opts h3 { margin-top: 4px; }
.game-wordbuilder .wb-play { display: flex; flex-direction: column; gap: 8px; }
.game-wordbuilder .wb-head { display: flex; flex-direction: column; gap: 6px; }
.game-wordbuilder .wb-head .turn { margin: 0; }
.game-wordbuilder .wb-score { margin: 0; }
.game-wordbuilder .scorebar .pscore { flex: 1 1 0; min-width: 0; }
.game-wordbuilder .wb-progress { display: flex; align-items: center; gap: 10px; }
.game-wordbuilder .wb-bar { flex: 1; height: 16px; background: #ece4d5; border-radius: 99px; overflow: hidden; }
.game-wordbuilder .wb-bar i { display: block; height: 100%; background: linear-gradient(90deg, #2a9d8f, #3bb3a4); border-radius: 99px; transition: width .4s; }
.game-wordbuilder .wb-main { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.game-wordbuilder .wb-status { min-height: 2.7em; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 800; line-height: 1.3; }
.game-wordbuilder .wb-status.bad { color: #8a2d0e; }
.game-wordbuilder .wb-status.ok { color: #145c41; }
.game-wordbuilder .wb-entry { min-height: 56px; display: flex; gap: 3px; align-items: center; justify-content: center; flex-wrap: wrap;
  font-size: 2.2rem; font-weight: 900; letter-spacing: .04em; border-bottom: 3px solid var(--line); min-width: 60%; padding: 0 8px; }
.game-wordbuilder .wb-entry span.c { color: #b9860f; }
.game-wordbuilder .wb-entry .ph { font-size: 1.1rem; color: var(--muted); font-weight: 700; letter-spacing: 0; }
.game-wordbuilder .wb-ring { position: relative; width: min(86vw, 40vh, 380px); aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle, #f8f1e2 0 55%, #efe4cf 56% 100%); box-shadow: inset 0 2px 8px rgba(0,0,0,.08); }
@supports (height: 100dvh) { .game-wordbuilder .wb-ring { width: min(86vw, 40dvh, 380px); } }
.game-wordbuilder .wb-l { position: absolute; width: 26%; height: 26%; margin: -13% 0 0 -13%; border-radius: 50%; touch-action: none;
  border: 0; font-size: clamp(1.6rem, 6vw, 2.6rem); font-weight: 900; color: var(--ink);
  background: radial-gradient(circle at 40% 35%, #ffffff, #f1ebdf 70%); box-shadow: 0 4px 0 #cfc4b0, 0 6px 12px rgba(0,0,0,.1); padding: 0; }
.game-wordbuilder .wb-l:active:not(.td-fx-dragging) { box-shadow: 0 1px 0 #cfc4b0; }
.game-wordbuilder .wb-l.mid { width: 30%; height: 30%; margin: -15% 0 0 -15%; background: radial-gradient(circle at 40% 35%, #ffd76a, #f2b632 70%); color: #3b2a00; box-shadow: 0 4px 0 #b9860f, 0 6px 12px rgba(0,0,0,.12); }
.game-wordbuilder .wb-ctrl, .game-wordbuilder .wb-tools { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.game-wordbuilder .wb-ctrl .btn { min-height: 52px; padding: 8px 16px; }
.game-wordbuilder .wb-tools .btn { min-height: 44px; padding: 4px 12px; font-size: .92rem; }
.game-wordbuilder .wb-found { background: #fffdf8; border: 2px solid var(--line); border-radius: 16px; padding: 8px 10px; }
.game-wordbuilder .wb-found-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.game-wordbuilder .wb-allbtn { border: 0; background: none; padding: 6px 0; min-height: 44px; font-weight: 900; font-size: 1rem; color: var(--rail); text-decoration: underline; text-underline-offset: 3px; }
.game-wordbuilder .wb-sheet { max-height: calc(100dvh - 40px); overflow-y: auto; text-align: left; }
.game-wordbuilder .wb-sheet .wb-found { border: 0; padding: 0; }
.game-wordbuilder .wb-ask { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.game-wordbuilder .wb-ask .btn { min-height: 52px; padding: 8px 16px; }
.game-wordbuilder .wb-minrow { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
.game-wordbuilder .wb-minname { width: 5.5em; font-weight: 800; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.game-wordbuilder .wb-minrow .seg { flex: 1; margin: 0; }
.game-wordbuilder .wb-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.game-wordbuilder .wb-chip { display: inline-flex; align-items: center; gap: 6px; background: #fff; border: 3px solid var(--pc, #cfc4b0); border-radius: 10px;
  padding: 2px 8px; font-weight: 800; font-size: .98rem; }
.game-wordbuilder .wb-chip i { font-style: normal; font-size: .75rem; background: color-mix(in srgb, var(--pc, #999) 18%, white); border-radius: 99px; padding: 0 6px; }
.game-wordbuilder .wb-chip.star { background: #fff4c9; }
.game-wordbuilder .wb-chip.miss { border-style: dashed; color: var(--muted); }
.game-wordbuilder .wb-entry.no span { color: #b3412a; text-decoration: line-through; text-decoration-thickness: 3px; opacity: .8; }
.game-wordbuilder .wb-hint-ov { position: fixed; inset: 0; z-index: 60; background: rgba(20,30,38,.5); display: flex; align-items: center; justify-content: center; padding: 16px; }
.game-wordbuilder .wb-hint { max-width: 480px; width: 100%; text-align: center; }
.game-wordbuilder .wb-hint p { font-weight: 700; font-size: 1.05rem; }
.game-wordbuilder .wb-yes { color: #145c41; margin-top: 10px; }
.game-wordbuilder .wb-side .wb-found { max-height: 30vh; overflow-y: auto; }
.game-wordbuilder .wb-over { display: flex; flex-direction: column; gap: 10px; }
.game-wordbuilder .wb-over .turn, .game-wordbuilder .wb-over .scorebar { margin: 0; }
.game-wordbuilder .wb-over-grid { display: grid; gap: 12px; grid-template-columns: minmax(0, 1fr); }
.game-wordbuilder .wb-over-grid .card + .card { margin-top: 0; }
@media (min-width: 760px) { .game-wordbuilder .wb-over-grid { grid-template-columns: 1fr 1fr; align-items: start; } }
.game-wordbuilder .wb-letters { display: flex; gap: 6px; justify-content: center; margin-bottom: 10px; }
.game-wordbuilder .wb-letters span { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; background: #f1ebdf; }
.game-wordbuilder .wb-letters span.c { background: #f2b632; }
@media (max-width: 520px) {
  .game-wordbuilder .wb-entry { font-size: 1.8rem; min-height: 46px; }
  .game-wordbuilder .wb-ctrl .btn { min-height: 48px; padding: 6px 12px; font-size: .95rem; }
  .game-wordbuilder .wb-tools { flex-wrap: nowrap; gap: 5px; }
  .game-wordbuilder .wb-tools .btn { font-size: .82rem; padding: 4px 8px; white-space: nowrap; }
  .game-wordbuilder .wb-side .wb-found { max-height: max(84px, calc(100dvh - 760px)); overflow-y: auto; }
  .game-wordbuilder .wb-status { min-height: 2.6em; font-size: .95rem; }
  .game-wordbuilder .wb-ring { width: min(86vw, 36dvh, 380px); }
  .game-wordbuilder .wb-play, .game-wordbuilder .wb-main { gap: 6px; }
}
body.wb-gwait .td-guide-bubble .btn.primary { display: none; }
@media (min-width: 760px) and (min-height: 1000px) {
  .game-wordbuilder .wb-ring { width: min(80vw, 36dvh, 420px); }
}
@media (orientation: landscape) and (min-width: 900px) {
  .game-wordbuilder .wb-play { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); grid-template-areas: "head head" "main side"; gap: 10px 20px; align-items: start; }
  .game-wordbuilder .wb-head { grid-area: head; flex-direction: row; align-items: center; }
  .game-wordbuilder .wb-head .turn { flex: 0 0 auto; padding-left: 18px; padding-right: 18px; }
  .game-wordbuilder .wb-head > :last-child { flex: 1; }
  .game-wordbuilder .wb-main { grid-area: main; }
  .game-wordbuilder .wb-side { grid-area: side; }
  .game-wordbuilder .wb-side .wb-found { max-height: calc(100dvh - 200px); }
  .game-wordbuilder .wb-ring { width: min(44vw, 52dvh, 400px); }
}
/* landscape setup: names and Start on the left, this game's options on the right, so Start stays on screen */
@media (min-width: 900px) and (max-height: 900px) {
  .game-wordbuilder .setup.card { max-width: 980px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 28px; align-content: start; }
  .game-wordbuilder .setup.card > * { grid-column: 1; }
  .game-wordbuilder .setup.card > .wb-opts { grid-column: 2; grid-row: 1 / span 12; }
}`;
        document.head.appendChild(h('style', { id: 'css-wordbuilder' }, css));
      }

      setup();
      return () => {
        alive = false; gen++; settle(); TD.fx.undrag(root); setWait(null);
        if (TD.guideCancel) TD.guideCancel(); // a guide or a "Show me how" card never follows the family out of the game
        else document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
      };
    },
  });
})();
