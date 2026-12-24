// games/ghost.js — Ghost: take turns adding a letter to a word. Don't finish a word, and don't add a letter that
// can't lead to a word, or you may be challenged. Each lost round earns a letter of G-H-O-S-T. 2–3 players.
// Classic: any accepted word of 4+ letters (TD.WORDS.isWord) ends a round. Starter: only everyday words of 5+
// letters (TD.WORDS.common) end a round, and one named player may see a "possible words" count.
(function () {
  'use strict';

  let GH_CACHE = null;
  function ghCommon() {
    const W = TD.WORDS || { common: [] };
    if (GH_CACHE && GH_CACHE.n === W.common.length) return GH_CACHE;
    const words = [...new Set(W.common.filter((w) => /^[a-z]+$/.test(w)))].sort();
    return (GH_CACHE = { n: W.common.length, words, set: new Set(words) });
  }

  // rules picture
  const GH_SVG = (() => {
    const tile = (x, y, ch, col, dashed) => `<rect x="${x}" y="${y}" width="38" height="44" rx="8" fill="${dashed ? '#fff8e3' : '#fff'}" stroke="${col}" stroke-width="3"${dashed ? ' stroke-dasharray="5 4"' : ''}/><text x="${x + 19}" y="${y + 31}" font-size="24" font-weight="800" text-anchor="middle" fill="#23303a">${ch}</text>`;
    let out = '<rect x="0" y="0" width="340" height="250" rx="14" fill="#fffdf8" stroke="#e4dccd" stroke-width="2"/>';
    out += '<text x="16" y="26" font-size="13" font-weight="800" fill="#5c6670">Classic game. Appa adds a letter to PLA.</text>';
    out += tile(16, 38, 'P', '#e4572e') + tile(58, 38, 'L', '#2a9d8f') + tile(100, 38, 'A', '#e4572e');
    const rows = [['N', 'PLAN is a word. Appa loses.', '#8a2d0e'], ['X', 'No word starts with PLAX.', '#8a2d0e'], ['C', 'Safe: think of PLACE.', '#145c41']];
    rows.forEach(([c, t, col], i) => {
      const y = 96 + i * 50;
      out += tile(16, y, c, '#2a9d8f', true);
      out += `<text x="66" y="${y + 28}" font-size="15" font-weight="700" fill="${col}">${t}</text>`;
    });
    return `<svg class="rd-ghost" viewBox="0 0 340 250" width="340" style="max-width:100%;height:auto;display:block;margin:10px auto" role="img" aria-label="Example: the word so far is PLA, and three letters Appa could add">${out}</svg>`;
  })();

  TD.register({
    id: 'ghost',
    title: 'Ghost',
    icon: '👻',
    kind: 'board',
    players: '2–3',
    time: '10 min',
    skills: ['words', 'strategy'],
    coach: [
      'Which letter keeps lots of words possible, but makes the next player stuck?',
      'Count the letters of the word you are thinking of. Who would say the last letter?',
      'Is there a word that ends on the other player\'s turn? Steer towards it.',
      'Do you believe the last letter? If not, challenge.',
      'What word was the last player thinking of?',
    ],
    debrief: [
      'Which letter caught someone out? Why did it work?',
      'Was there a challenge you should, or should not, have made?',
      'Did anyone count letters to plan who finishes a word?',
      'Which word surprised you?',
    ],
    blurb: 'Add a letter to a growing word. Don\'t be the one who finishes it. Lose a round, earn a letter of G-H-O-S-T.',
    rules: `
    <h3>Goal</h3>
    <p class="goal">Don't finish a word. The last player who is not a GHOST wins.</p>
    <h3>Setting up</h3>
    <p>2 or 3 players share this iPad. Pick <b>Starter</b> for your first game. In Starter, only words of 5 letters or more count. New to it? Tap <b>🧭 Show me how</b> for a guided first turn.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Think of a word that starts with the letters so far.</li>
      <li>Tap one letter, then tap <b>Add</b> (or tap the same letter again).</li>
      <li>Did you finish a word of 4 letters or more? You lose the round.</li>
      <li>Think the last letter is a bluff? Tap <b>Challenge</b>. That player must name a real word, or lose the round.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">Each lost round earns a letter: G, H, O, S, T. Spell GHOST and you are out. The last one in wins.</p>
    <h3>Picture</h3>
    ${GH_SVG}
    <hr>
    <h3>Challenges</h3>
    <ul>
      <li>Can they name a real word that starts with those letters? Then the challenger loses the round.</li>
      <li>If they can't, they lose the round. They get 3 tries.</li>
      <li>The word must be long enough to end a round: 4 letters, or 5 in Starter.</li>
      <li>In Starter, only everyday words end a round. A rarer word, like SLOTH, does not. The iPad says so.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Think of a long word. Count its letters. Who would say the last one?</li>
      <li>Pick a letter that leaves you many words. Try to leave the next player stuck.</li>
      <li>You can bluff. Add a letter with no word behind it, and hope nobody challenges.</li>
    </ul>
    <h3>Head start</h3>
    <p>Play Starter. Turn on the <b>possible words</b> hint for the child only. It asks a question first, then counts the everyday words still possible. Or an adult is out at G-H-O while the child plays to G-H-O-S-T. Check that by eye.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Add a letter at the front or the back. This is called Superghost. Play it out loud.</li>
      <li>Only words from one topic count, like animals.</li>
    </ul>
    <h3>Where it comes from</h3>
    <p>Ghost is an old spoken word game. People played it on long trips and at dinner, with no board at all.</p>
    <h3>Take back and saving</h3>
    <p>Tap <b>↶ Take back</b> twice to take back the last letter. If you close the app, tap Continue next time.</p>`,

    mount(root) {
      const { h } = TD;
      const KEY = 'ghost:game', OKEY = 'ghost:opts';
      const names0 = TD.names();
      const opts = Object.assign({ mode: 'starter', lives: 5, hintName: names0[0] }, TD.store.get(OKEY, {}));
      let S = null, alive = true;
      let pending = null, undoArmed = false, typed = '', chMsg = '', overShown = false, gen = 0;
      let hintOpen = false, note = ''; // hintOpen: "Count them" was tapped for this letter. note: a line about the last letter added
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
      const keyAt = (c) => { const k = root.querySelector('.gh-kb .gh-key[data-k="' + c + '"]'); return k ? TD.fx.where(k) : null; };
      // A letter tile glides up from the key that was tapped.
      const fromKey = (tile, at) => { if (tile && at) TD.fx.move(tile, null, { from: at, duration: 0.32, lift: 1.12 }); };

      const save = () => { if (S) TD.store.set(KEY, S); };
      const P = (i) => S.players[i];
      const U = (w) => w.toUpperCase();
      const GH = 'GHOST';
      const active = () => S.players.map((_, i) => i).filter((i) => !S.out[i]);
      const nextActive = (from) => { for (let k = 1; k <= S.players.length; k++) { const j = (from + k) % S.players.length; if (!S.out[j]) return j; } return from; };
      const minLen = () => (S.mode === 'starter' ? 5 : 4);
      // Does this fragment end the round?
      const finishes = (f) => f.length >= minLen() && (S.mode === 'starter' ? ghCommon().set.has(f) : TD.WORDS.isWord(f));
      // Everyday words that can still be reached from fragment f (without passing through a finished word first).
      function reachable(f) {
        const C = ghCommon();
        const out = [];
        for (const w of C.words) {
          if (w.length <= f.length || w.length < minLen() || !w.startsWith(f)) continue;
          let ok = true;
          for (let k = Math.max(f.length + 1, minLen()); k < w.length; k++) if (finishes(w.slice(0, k))) { ok = false; break; }
          if (ok) out.push(w);
        }
        return out;
      }
      const hintOn = () => S.mode === 'starter' && S.hint === S.turn;

      // ---------- guided first turn (TD.guide) ----------
      let wantGuide = false, guideTried = false;
      function maybeGuide() {
        if (S.frag || S.round > 1 || (guideTried && !wantGuide)) return;
        guideTried = true;
        const steps = () => {
          const me = P(S.turn).name, nx = P(nextActive(S.turn)).name;
          return [
            { target: () => root.querySelector('.gh-kb'), text: me + ': tap any letter to start a word.', wait: 500 },
            { target: () => root.querySelector('.gh-key.go'), text: 'Tap Add to put it down.', wait: 500 },
            { target: () => root.querySelector('.gh-cards'), text: 'Finish a word of ' + minLen() + ' letters or more, and you get a letter of ' + GH.slice(0, S.lives) + '. Spell ' + GH.slice(0, S.lives) + ' and you are out.', next: true },
            { target: () => root.querySelector('.gh-tools .btn.sun') || root.querySelector('.gh-kb'), text: 'Now ' + nx + ' adds a letter. Think ' + me + ' has no real word in mind? Tap Challenge. Your go, ' + nx + '.', next: true },
          ];
        };
        const run = () => TD.guide(steps(), { id: 'ghost' });
        if (wantGuide) { wantGuide = false; run(); }
        else TD.offerGuide('ghost', run);
      }

      // ---------- setup ----------
      function setup() {
        alive = true;
        TD.clear(root);
        const saved = TD.store.get(KEY, null);
        if (saved && saved.v === 1 && Array.isArray(saved.players) && saved.phase !== 'over') {
          root.appendChild(h('div', { class: 'card gh-resume mb' },
            h('h2', null, 'A game is saved'),
            h('p', { class: 'muted' }, saved.players.map((p, i) => p.name + (saved.ghost[i] ? ' ' + GH.slice(0, saved.ghost[i]) : '')).join(', ')),
            h('div', { class: 'row mt' },
              h('button', { class: 'btn primary big', onclick: () => { S = saved; resume(); } }, 'Continue'),
              h('button', { class: 'btn ghost', onclick: () => { TD.store.del(KEY); setup(); } }, 'New game'))));
        }
        const extra = h('div', { class: 'gh-opts' });
        const seg = (items, key) => h('div', { class: 'seg' }, items.map(([v, label]) => h('button', {
          class: 'seg-btn' + (opts[key] === v ? ' on' : ''),
          onclick: () => { opts[key] = v; TD.store.set(OKEY, opts); drawOpts(); },
        }, label)));
        const drawOpts = () => {
          TD.clear(extra);
          extra.appendChild(h('h3', null, 'Which game?'));
          extra.appendChild(seg([['starter', '🌱 Starter'], ['classic', '👻 Classic']], 'mode'));
          extra.appendChild(h('p', { class: 'muted small' }, opts.mode === 'starter'
            ? 'Everyday words of 5 letters or more end a round.'
            : 'Any real word of 4 letters or more ends a round.'));
          if (opts.mode === 'starter') {
            // Only the people in this game: a stored name that isn't playing shows as Nobody.
            extra.appendChild(h('h3', { class: 'mt' }, 'Possible-words hint for'));
            const nm = setupNames(), on = nm.includes(opts.hintName) ? opts.hintName : '';
            extra.appendChild(h('div', { class: 'seg' }, [['', 'Nobody']].concat(nm.map((n) => [n, n])).map(([v, label]) => h('button', {
              class: 'seg-btn' + (on === v ? ' on' : ''),
              onclick: () => { opts.hintName = v; TD.store.set(OKEY, opts); drawOpts(); },
            }, label))));
          }
          extra.appendChild(h('h3', { class: 'mt' }, 'Game length'));
          extra.appendChild(seg([[5, 'G-H-O-S-T'], [3, 'G-H-O (short)']], 'lives'));
          extra.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn ghost', onclick: () => {
            wantGuide = true; const go = root.querySelector('.setup .btn.primary.big'); if (go) go.click();
          } }, '🧭 Show me how (a guided first turn)')));
        };
        drawOpts();
        TD.playerSetup(root, { id: 'ghost', min: 2, max: 3, title: "Who's playing Ghost?", extra }, startNew);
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
        const hint = opts.mode === 'starter' ? players.findIndex((p) => p.name === opts.hintName) : -1;
        S = { v: 1, players, mode: opts.mode, lives: opts.lives, hint, ghost: players.map(() => 0), out: players.map(() => false),
          frag: '', by: [], turn: 0, phase: 'play', last: null, hist: [], challenger: -1, challenged: -1, tries: 0, round: 1 };
        overShown = false;
        clearUi(); save(); renderPlay();
      }
      const clearUi = () => { pending = null; undoArmed = false; typed = ''; chMsg = ''; hintOpen = false; note = ''; };
      // Starter: a real word that is not on the everyday list, so it doesn't end the round (SLOTH, KOALA).
      const rare = (w) => S.mode === 'starter' && w.length >= minLen() && TD.WORDS.isWord(w) && !finishes(w);
      // The key just tapped gives a small press, since every tap repaints the keyboard (iPad Safari shows no :active).
      const pressed = (ch) => { const k = root.querySelector('.gh-kb [data-k="' + ch + '"]'); if (k) TD.fx.pop(k, { scale: 0.9 }); };
      function resume() {
        clearUi();
        overShown = S.phase === 'over';
        render();
      }
      function render() {
        if (S.phase === 'challenge') renderChallenge();
        else if (S.phase === 'roundover' || S.phase === 'over') renderRoundOver();
        else renderPlay();
      }

      // ---------- shared bits ----------
      // The same QWERTY layout and key size as the other word games: ⌫ on the left of the bottom row, the action key on the right.
      function keyboard(onKey, backKey, goKey) {
        const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
        return h('div', { class: 'gh-kb' }, rows.map((r, ri) => h('div', { class: 'gh-kbrow' },
          ri === 2 ? backKey : null,
          [...r].map((c) => h('button', { class: 'gh-key' + (pending === c ? ' on' : ''), 'data-k': c, onclick: () => onKey(c) }, U(c))),
          ri === 2 ? goKey : null)));
      }
      function ghostCards() {
        return h('div', { class: 'gh-cards n' + S.players.length }, S.players.map((p, i) => h('div', {
          class: 'gh-card' + (i === S.turn && S.phase === 'play' ? ' active' : '') + (S.out[i] ? ' out' : ''), style: '--pc:' + p.color,
        },
          h('span', { class: 'gh-name' }, (S.out[i] ? '👻 ' : '') + p.name),
          h('span', { class: 'gh-letters' }, [...GH.slice(0, S.lives)].map((c, k) => h('i', { class: k < S.ghost[i] ? 'got' : '' }, c))))));
      }
      function fragTiles(extra, extraCls) {
        const row = h('div', { class: 'gh-frag' });
        [...S.frag].forEach((c, i) => row.appendChild(h('span', { class: 'gh-t', style: '--pc:' + P(S.by[i]).color }, U(c))));
        if (extra) [...extra].forEach((c) => row.appendChild(h('span', { class: 'gh-t ' + (extraCls || 'pend'), style: '--pc:' + P(S.turn).color }, U(c))));
        if (!S.frag && !extra) row.appendChild(h('span', { class: 'gh-t empty' }, '?'));
        return row;
      }
      function snapshot() {
        S.hist.push(JSON.stringify({ frag: S.frag, by: S.by, turn: S.turn, ghost: S.ghost, out: S.out, phase: S.phase, last: S.last, round: S.round }));
        if (S.hist.length > 60) S.hist.shift();
      }
      function undo() {
        if (!S.hist.length) return;
        gen++;
        Object.assign(S, JSON.parse(S.hist.pop()));
        clearUi();
        save(); render();
      }
      const undoBtn = (paint) => (S.hist.length ? h('button', { class: 'btn ghost', onclick: () => { settle(); if (!undoArmed) { undoArmed = true; paint(); return; } undo(); } }, undoArmed ? 'Tap again to take back' : '↶ Take back') : null);

      // ---------- play ----------
      function renderPlay() {
        if (!alive) return;
        TD.clear(root);
        const p = P(S.turn);
        const prev = S.by.length ? S.by[S.by.length - 1] : -1;
        const banner = TD.turnBanner();
        banner.set(p, p.name + "'s turn");
        const f = S.frag + (pending || '');
        let status;
        if (pending) status = (rare(f) ? U(f) + ' is a word, but not on the everyday list, so it would not end the round. ' : '') + p.name + ': tap ' + U(pending) + ' again, or Add. Or pick another letter.';
        else if (!S.frag) status = p.name + ': start the word. Tap any letter.';
        else status = (note ? note + ' ' : '') + p.name + ': add a letter after ' + U(S.frag) + ', or challenge ' + P(prev).name + '.';
        // The hint asks first; "Count them" shows the answer, and it closes again after each letter.
        let hint = null;
        if (hintOn()) {
          if (!f) hint = h('div', { class: 'gh-hint' }, '💡 Any letter is safe to start.');
          else if (!hintOpen) hint = h('div', { class: 'gh-hint' }, '💡 Can you think of an everyday word that starts with ' + U(f) + '?',
            h('button', { class: 'btn ghost gh-count', onclick: () => { settle(); hintOpen = true; renderPlay(); } }, 'Count them'));
          else if (pending && finishes(f)) hint = h('div', { class: 'gh-hint bad' }, '⚠️ ' + U(f) + ' is a word. You would lose the round.');
          else { const n = reachable(f).length; hint = h('div', { class: 'gh-hint' + (n ? '' : ' bad') }, '💡 Everyday words that start with ' + U(f) + ': ' + n); }
        }
        const addKey = h('button', { class: 'gh-key wide go', disabled: !pending, onclick: addLetter, 'aria-label': 'Add letter' }, 'Add');
        const kb = keyboard((c) => {
          settle();
          if (pending === c) { addLetter(); return; } // the same letter twice adds it
          const at = keyAt(c); pending = c; undoArmed = false; hintOpen = false; TD.sound('tap'); renderPlay(); pressed(c);
          fromKey(root.querySelector('.gh-mid .gh-t.pend'), at);
        },
          h('button', { class: 'gh-key wide back', 'aria-label': 'Clear', disabled: !pending, onclick: () => { settle(); pending = null; hintOpen = false; renderPlay(); } }, '⌫'), addKey);
        const tools = h('div', { class: 'gh-tools' },
          S.frag && prev >= 0 && prev !== S.turn ? h('button', { class: 'btn sun', onclick: () => { settle(); startChallenge(); } }, '🤔 Challenge ' + P(prev).name) : null,
          undoBtn(renderPlay));
        root.appendChild(h('div', { class: 'gh-play' },
          h('div', { class: 'gh-head' }, banner, ghostCards()),
          h('div', { class: 'gh-mid' },
            h('div', { class: 'gh-round' }, 'Round ' + S.round + ' · ' + (S.mode === 'starter' ? 'words of 5+ letters end it' : 'words of 4+ letters end it')),
            fragTiles(pending),
            h('div', { class: 'gh-status' }, status),
            hint || h('div', { class: 'gh-hint empty' })),
          h('div', { class: 'gh-bot' }, kb, tools)));
        maybeGuide();
      }

      function addLetter() {
        settle();
        if (!pending) return;
        snapshot();
        S.frag += pending;
        S.by.push(S.turn);
        pending = null; undoArmed = false; hintOpen = false;
        note = rare(S.frag) ? U(S.frag) + ' is a word, but not on the everyday list, so the round goes on.' : '';
        if (finishes(S.frag)) {
          endRound(S.turn, 'word', S.frag);
          return;
        }
        S.turn = nextActive(S.turn);
        save(); renderPlay();
        // The letter settles onto the growing word in its player's colour.
        const ts = root.querySelectorAll('.gh-mid .gh-frag .gh-t:not(.pend):not(.empty)');
        if (ts.length) TD.fx.land(ts[ts.length - 1], { sound: 'place' });
      }

      // ---------- challenge ----------
      function startChallenge() {
        snapshot();
        S.challenger = S.turn;
        S.challenged = S.by[S.by.length - 1];
        S.tries = 0;
        S.phase = 'challenge';
        typed = ''; chMsg = ''; pending = null; undoArmed = false;
        TD.sound('tap');
        save(); renderChallenge();
      }
      function renderChallenge() {
        if (!alive) return;
        TD.clear(root);
        const q = P(S.challenged), c = P(S.challenger);
        const banner = TD.turnBanner();
        banner.set(q, c.name + ' challenges ' + q.name);
        const status = chMsg || q.name + ': type a word that starts with ' + U(S.frag) + '. ' + (3 - S.tries) + ' tries left.';
        const row = h('div', { class: 'gh-frag' });
        [...S.frag].forEach((ch, i) => row.appendChild(h('span', { class: 'gh-t', style: '--pc:' + P(S.by[i]).color }, U(ch))));
        [...typed].forEach((ch) => row.appendChild(h('span', { class: 'gh-t typed', style: '--pc:' + q.color }, U(ch))));
        if (typed.length < 10) row.appendChild(h('span', { class: 'gh-t cursor', style: '--pc:' + q.color }, ''));
        const kb = keyboard((ch) => {
          settle(); const at = keyAt(ch), grew = typed.length < 12;
          if (grew) typed += ch; chMsg = ''; TD.sound('tap'); renderChallenge(); pressed(ch);
          if (grew) { const ts = root.querySelectorAll('.gh-mid .gh-t.typed'); fromKey(ts[ts.length - 1], at); }
        },
          h('button', { class: 'gh-key wide back', 'aria-label': 'Delete', onclick: () => { settle(); typed = typed.slice(0, -1); renderChallenge(); } }, '⌫'),
          h('button', { class: 'gh-key wide go', disabled: !typed, onclick: checkWord, 'aria-label': 'Check my word' }, 'Check'));
        root.appendChild(h('div', { class: 'gh-play' },
          h('div', { class: 'gh-head' }, banner, ghostCards()),
          h('div', { class: 'gh-mid' },
            h('div', { class: 'gh-round' }, c.name + ' thinks no word starts with ' + U(S.frag) + '.'),
            row,
            h('div', { class: 'gh-status' + (chMsg ? ' bad' : '') }, status),
            h('div', { class: 'gh-hint empty' })),
          h('div', { class: 'gh-bot' }, kb,
            h('div', { class: 'gh-tools' },
              h('button', { class: 'btn ghost', onclick: () => { settle(); endRound(S.challenged, 'gaveup', ''); } }, '🏳️ I can\'t'),
              h('button', { class: 'btn ghost', onclick: () => { settle(); S.hist.pop(); S.phase = 'play'; S.challenger = -1; S.challenged = -1; clearUi(); save(); renderPlay(); } }, 'Cancel challenge')))));
      }
      function checkWord() {
        settle();
        const w = S.frag + typed;
        const ok = w.length >= minLen() && TD.WORDS.isWord(w);
        if (ok) { endRound(S.challenger, 'named', w); return; }
        S.tries++;
        if (S.tries >= 3) { TD.sound('nope'); endRound(S.challenged, 'nonword', w); return; }
        chMsg = w.length < minLen() ? U(w) + ' is too short. Words need ' + minLen() + ' letters or more. ' + (3 - S.tries) + ' tries left.'
          : U(w) + ' is not in the word list. ' + (3 - S.tries) + ' tries left.';
        typed = '';
        save(); renderChallenge();
        TD.fx.shake(root.querySelector('.gh-mid .gh-frag'), { px: 9, sound: 'nope' });
      }

      // ---------- end of a round ----------
      function endRound(loser, why, word) {
        S.ghost[loser]++;
        const outNow = S.ghost[loser] >= S.lives;
        if (outNow) S.out[loser] = true;
        const ex = why === 'word' ? [] : TD.shuffle(reachable(S.frag)).slice(0, 3);
        // A trap: after the fragment before the last letter, every letter finished a word or led nowhere.
        let trap = null;
        if (why === 'word' && S.frag.length >= 3) {
          const prior = S.frag.slice(0, -1), by = S.by[S.by.length - 2];
          if (by != null && by !== loser && [...'abcdefghijklmnopqrstuvwxyz'].every((c) => finishes(prior + c) || !reachable(prior + c).length)) trap = { by, prior };
        }
        S.last = { loser, why, word, frag: S.frag, outNow, ex, challenger: S.challenger, challenged: S.challenged, by: S.by.slice(), trap };
        S.phase = active().length <= 1 ? 'over' : 'roundover';
        clearUi();
        save();
        const g0 = ++gen;
        renderRoundOver();
        // On the board first: the loser's new GHOST letter drops onto their card. At the end the winner's card lights up.
        const cards = root.querySelectorAll('.gh-over .gh-card');
        const got = cards[loser] && cards[loser].querySelectorAll('.gh-letters i.got');
        const letter = got && got[got.length - 1];
        const show = play((tl) => {
          if (letter) tl.fromTo(letter, { y: -26, scale: 1.6, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'bounce.out' }, 0.15);
        });
        TD.sound(S.phase === 'over' ? 'place' : 'boom-soft');
        if (S.phase === 'over' && !overShown) {
          overShown = true;
          const w = active()[0];
          show.then(() => {
            if (g0 !== gen || !alive) return null;
            if (cards[w]) { TD.fx.glowLine([cards[w]], P(w).color); TD.fx.burst(cards[w], P(w).color, { n: 14, spread: 70 }); }
            return pause(800);
          }).then(() => {
            if (g0 !== gen || !alive) return;
            TD.gameOver({ title: P(w).name + ' wins!', sub: storyOf(S.last) + ' ' + (S.players.length > 2 ? 'Everyone else' : P(loser).name) + ' spelled ' + GH.slice(0, S.lives) + '. ' + P(w).name + ' has ' + (S.ghost[w] ? GH.slice(0, S.ghost[w]) : 'no letters') + '.', color: P(w).color,
              winner: P(w), players: S.players });
          });
        }
      }
      function storyOf(L) {
        const lo = P(L.loser);
        if (L.why === 'word') return U(L.word) + ' is a word, and ' + lo.name + ' finished it.';
        if (L.why === 'named') return P(L.challenged).name + ' named ' + U(L.word) + '. It is a real word, so ' + lo.name + '\'s challenge failed.';
        if (L.why === 'gaveup') return P(L.challenged).name + ' could not name a word that starts with ' + U(L.frag) + '.';
        return P(L.challenged).name + ' could not name a word that starts with ' + U(L.frag) + '. ' + P(L.challenger).name + '\'s challenge was right.';
      }
      function renderRoundOver() {
        if (!alive) return;
        TD.clear(root);
        const L = S.last, lo = P(L.loser);
        const banner = TD.turnBanner();
        const over = S.phase === 'over';
        const winner = over ? P(active()[0]) : null;
        banner.set(over ? winner : lo, over ? winner.name + ' wins' : lo.name + ' gets a letter: ' + GH[S.ghost[L.loser] - 1]);
        const story = storyOf(L);
        const exLine = L.why === 'word' ? null
          : L.ex.length ? 'Everyday words that start with ' + U(L.frag) + ': ' + L.ex.map(U).join(', ') + '.'
            : L.why === 'named' ? null : 'I don\'t know an everyday word that starts with ' + U(L.frag) + ' either.';
        const card = h('div', { class: 'card gh-result' },
          // Each letter keeps the colour of who said it (letters typed in a challenge: the challenged player's).
          h('div', { class: 'gh-frag small' }, [...(L.why === 'named' ? L.word : L.frag)].map((c, i) => {
            const by = (L.by || S.by)[i], who = by != null && S.players[by] ? S.players[by] : S.players[L.challenged];
            return h('span', { class: 'gh-t', style: who ? '--pc:' + who.color : null }, U(c));
          })),
          h('p', { class: 'gh-story' }, story),
          L.trap ? h('p', { class: 'gh-trap' }, '🪤 ' + P(L.trap.by).name + ' set a trap: after ' + U(L.trap.prior) + ', every letter finished a word or led nowhere.') : null,
          exLine ? h('p', { class: 'muted' }, exLine) : null,
          L.outNow ? h('p', { class: 'gh-out' }, '👻 ' + lo.name + ' spelled ' + GH.slice(0, S.lives) + ' and is out.') : null);
        const nextStarter = S.out[L.loser] ? nextActive(L.loser) : L.loser;
        const btns = over
          ? h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => { settle(); gen++; const ps = S.players; TD.store.del(KEY); startNew(ps.slice(1).concat(ps[0])); } }, 'Play again'),
            h('button', { class: 'btn ghost', onclick: () => { settle(); gen++; TD.store.del(KEY); S = null; setup(); } }, 'Change players'),
            undoBtn(renderRoundOver))
          : h('div', { class: 'row center' },
            h('button', { class: 'btn primary big', onclick: () => {
              settle(); gen++;
              S.frag = ''; S.by = []; S.turn = nextStarter; S.phase = 'play'; S.round++; S.challenger = -1; S.challenged = -1; S.hist = [];
              clearUi(); save(); renderPlay();
            } }, 'Next round: ' + P(nextStarter).name + ' starts'),
            undoBtn(renderRoundOver));
        root.appendChild(h('div', { class: 'gh-over' }, banner, ghostCards(), card, h('div', { class: 'game-over' }, btns)));
      }

      function injectCss() {
        if (document.getElementById('css-ghost')) return;
        const css = `
.game-ghost .gh-resume { max-width: 520px; margin-left: auto; margin-right: auto; }
.game-ghost .gh-opts h3 { margin-top: 4px; }
.game-ghost .gh-play { display: flex; flex-direction: column; gap: 10px; }
.game-ghost .gh-head { display: flex; flex-direction: column; gap: 8px; }
.game-ghost .gh-head .turn { margin: 0; }
.game-ghost .gh-cards { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.game-ghost .gh-cards.n3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.game-ghost .gh-card { border: 3px solid color-mix(in srgb, var(--pc) 45%, white); background: #fff; border-radius: 14px; padding: 6px 8px; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.game-ghost .gh-card.active { border-color: var(--pc); background: color-mix(in srgb, var(--pc) 10%, white); }
.game-ghost .gh-card.out { opacity: .55; background: #ece6dc; }
.game-ghost .gh-name { font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.game-ghost .gh-letters { display: flex; gap: 3px; }
.game-ghost .gh-letters { gap: 4px; }
.game-ghost .gh-letters i { font-style: normal; width: 30px; height: 34px; border-radius: 7px; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 1.1rem; background: #efe8dc; color: #a89e8a; border: 2px dashed #cfc4b0; }
/* earned letters in the player's colour (80% colour + 20% black keeps white text readable) */
.game-ghost .gh-letters i.got { background: color-mix(in srgb, var(--pc) 80%, black); color: #fff; border: 2px solid color-mix(in srgb, var(--pc) 80%, black); }
.game-ghost .gh-hint .gh-count { min-height: 44px; padding: 4px 14px; margin-left: 10px; font-size: .92rem; }
.game-ghost .gh-trap { font-weight: 800; color: #6b4a00; background: #fff4c9; border-radius: 12px; padding: 6px 12px; }
.game-ghost .gh-mid { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.game-ghost .gh-round { font-size: .9rem; font-weight: 700; color: var(--muted); text-align: center; }
.game-ghost .gh-frag { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; min-height: 76px; align-items: center; }
.game-ghost .gh-t { width: 58px; height: 70px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; font-size: 2.3rem; font-weight: 900;
  background: #fff; border: 4px solid var(--pc, #cfc4b0); box-shadow: 0 4px 0 color-mix(in srgb, var(--pc, #cfc4b0) 60%, #555); }
.game-ghost .gh-t.pend { border-style: dashed; background: #fff8e3; box-shadow: none; }
.game-ghost .gh-t.empty { border: 3px dashed #cfc4b0; color: #cfc4b0; box-shadow: none; }
.game-ghost .gh-t.typed { background: color-mix(in srgb, var(--pc) 12%, white); }
.game-ghost .gh-t.cursor { border-style: dashed; box-shadow: none; width: 36px; }
.game-ghost .gh-frag.small .gh-t { width: 40px; height: 48px; font-size: 1.6rem; border-width: 3px; }
.game-ghost .gh-status { min-height: 2.7em; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 800; font-size: 1.05rem; line-height: 1.3; }
.game-ghost .gh-status.bad { color: #8a2d0e; }
.game-ghost .gh-hint { min-height: 40px; border-radius: 12px; background: #fff4d6; padding: 6px 14px; font-weight: 800; display: flex; align-items: center; }
.game-ghost .gh-hint.bad { background: #fde3d9; color: #8a2d0e; }
.game-ghost .gh-hint.empty { background: none; }
.game-ghost .gh-bot { display: flex; flex-direction: column; gap: 10px; }
.game-ghost .gh-kb { display: flex; flex-direction: column; gap: 6px; width: 100%; }
.game-ghost .gh-kbrow { display: flex; gap: 5px; justify-content: center; }
.game-ghost .gh-key { position: relative; flex: 1 1 0; max-width: 60px; min-width: 0; min-height: 52px; border-radius: 10px; border: 0; font-size: 1.25rem; font-weight: 900; color: var(--ink); padding: 0;
  background: linear-gradient(180deg, #ffffff, #f1ebdf); box-shadow: 0 3px 0 #cfc4b0; }
.game-ghost .gh-key.wide { flex: 1.6 1 0; max-width: 96px; font-size: 1rem; }
.game-ghost .gh-key:active { transform: translateY(2px); box-shadow: 0 1px 0 #cfc4b0; }
.game-ghost .gh-key.on { background: #fff4c9; box-shadow: 0 0 0 3px #f2b632, 0 3px 0 #b9860f; }
.game-ghost .gh-key.back { background: linear-gradient(180deg, #f6efe2, #e6dccb); }
.game-ghost .gh-key.go { background: linear-gradient(180deg, #3bb3a4, #2a9d8f); color: #fff; box-shadow: 0 3px 0 #1d6f65; }
.game-ghost .gh-key:disabled { opacity: .4; }
.game-ghost .gh-tools { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.game-ghost .gh-tools .btn { min-height: 48px; padding: 6px 14px; }
.game-ghost .gh-over { display: flex; flex-direction: column; gap: 12px; max-width: 640px; margin: 0 auto; }
.game-ghost .gh-over .turn { margin: 0; }
.game-ghost .gh-result { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
.game-ghost .gh-story { font-size: 1.15rem; font-weight: 800; }
.game-ghost .gh-out { font-weight: 800; color: #4a5560; }
@media (max-width: 520px) {
  .game-ghost .gh-t { width: 44px; height: 54px; font-size: 1.8rem; border-width: 3px; border-radius: 11px; }
  .game-ghost .gh-frag { min-height: 58px; gap: 4px; }
  .game-ghost .gh-key { min-height: 46px; font-size: 1.05rem; border-radius: 8px; }
  .game-ghost .gh-kb { gap: 5px; }
  .game-ghost .gh-kbrow { gap: 4px; }
  .game-ghost .gh-letters i { width: 24px; height: 28px; font-size: .9rem; border-radius: 6px; }
  .game-ghost .gh-letters { gap: 3px; }
  .game-ghost .gh-status { font-size: .95rem; }
  .game-ghost .gh-tools .btn { font-size: .88rem; padding: 4px 10px; }
  .game-ghost .gh-cards { gap: 5px; }
  .game-ghost .gh-card { padding: 4px; }
}
@media (min-width: 760px) and (min-height: 1000px) {
  .game-ghost .gh-key { min-height: 70px; font-size: 1.6rem; max-width: 74px; }
  .game-ghost .gh-key.wide { max-width: 110px; font-size: 1.1rem; }
  .game-ghost .gh-t { width: 74px; height: 88px; font-size: 3rem; }
  .game-ghost .gh-play { gap: 18px; }
  .game-ghost .gh-letters i { width: 34px; height: 38px; font-size: 1.25rem; }
}
@media (orientation: landscape) and (min-width: 900px) {
  .game-ghost .gh-play { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-areas: "head head" "mid bot"; gap: 14px 22px; align-items: center; }
  .game-ghost .gh-head { grid-area: head; }
  .game-ghost .gh-mid { grid-area: mid; }
  .game-ghost .gh-bot { grid-area: bot; }
  .game-ghost .gh-mid .gh-t { width: 74px; height: 88px; font-size: 3rem; }
  .game-ghost .gh-mid .gh-t.cursor { width: 44px; }
  .game-ghost .gh-frag { min-height: 96px; }
  .game-ghost .gh-letters i { width: 34px; height: 38px; font-size: 1.25rem; }
}
@media (min-width: 900px) and (max-height: 900px) { .game-ghost .gh-key { min-height: 60px; font-size: 1.4rem; max-width: 64px; } }
/* landscape setup: names and Start on the left, this game's options on the right, so Start stays on screen */
@media (min-width: 900px) and (max-height: 900px) {
  .game-ghost .setup.card { max-width: 980px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 28px; align-content: start; }
  .game-ghost .setup.card > * { grid-column: 1; }
  .game-ghost .setup.card > .gh-opts { grid-column: 2; grid-row: 1 / span 12; }
}
`;
        document.head.appendChild(h('style', { id: 'css-ghost' }, css));
      }

      setup();
      return () => {
        alive = false; gen++; settle();
        if (TD.guideCancel) TD.guideCancel(); // a guide or a "Show me how" card never follows the family out of the game
        else document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove());
      };
    },
  });
})();
