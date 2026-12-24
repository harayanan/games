// app.js — routing (#/ and #/g/<id>), home page, game page frame, offline status.
(function () {
  'use strict';
  const { h } = TD;
  const app = document.getElementById('app');
  const topTitle = document.getElementById('top-title');
  const backBtn = document.getElementById('back-btn');
  const rulesBtn = document.getElementById('rules-btn');
  const soundBtn = document.getElementById('sound-btn');
  const coachBtn = document.getElementById('coach-btn');
  let cleanup = null;
  let current = null;
  const trail = []; // hashes visited in this session, newest last

  // Home page sections, in display order. Games not listed fall into the last section.
  const GROUPS = [
    ['Play together', 'The iPad helps; the playing happens on paper and out loud.',
      ['mystery', 'inventor', 'goodguess', 'robot', 'pitch', 'spotter', 'talk', 'npat', 'secretrule', 'sketch', 'charades', 'twenty']],
    ['Make and invent', 'Start with a quick example, then make your own.',
      ['storychain', 'creaturelab', 'describedraw', 'turtlecode', 'secretcodes', 'tinytown', 'mirrorart', 'treasureisland']],
    ['Word games', 'Letters, words and clever guesses.', ['hangman', 'fiveletters', 'jotto', 'ghost', 'wordladder', 'wordbuilder']],
    ['Classics', 'The big four. A lifetime to master.', ['chess', 'checkers', 'reversi', 'go']],
    ['Line up', 'Get your pieces in a row, or link your sides.', ['hex', 'dropfour', 'fiveinrow', 'bigttt', 'cubettt']],
    ['Around the world', 'Games people have played for hundreds of years.', ['pallanguzhi', 'oware', 'tigers', 'morris', 'tablut', 'surakarta']],
    ['Block and trap', 'Leave the other player with nowhere to go.', ['amazons', 'isolation', 'domineering', 'dots', 'popchain']],
    ['Race across', 'Get all your pieces home first.', ['halma', 'loa']],
    ['Secrets', 'Hidden ships and secret codes.', ['seabattle', 'codebreaker']],
    ['Maths games', 'Each has a Medium and an Advanced level.', ['target', 'factorgrab', 'productfour', 'fifteen', 'pig', 'gridhunt', 'digitdash', 'numberline', 'showdown', 'takeaway']],
  ];

  // Suggested plan for a 7-hour ride. [time, gameId | [gameIds] | null, text]. null rows are device-free breaks.
  // It alternates all-three games with one-on-one games (the third person coaches), puts the iPad away for
  // meals and for a full hour after lunch, and gives Shakti and each parent turns at leading.
  const PLAN = [
    ['0:00', 'spotter', 'All three. Start as the train pulls out and keep the card going all day.'],
    ['0:15', 'goodguess', 'All three. Five questions to wake up the brain. Take turns reading them out.'],
    ['0:35', 'codebreaker', 'All three as a team against the iPad. Shakti makes the final call on each guess.'],
    ['0:55', ['pallanguzhi', 'hex'], 'Shakti against one parent, best of three. The other parent is her coach, then swap.'],
    ['1:25', 'robot', 'Shakti writes the code, a parent runs it.'],
    ['1:45', null, 'Snack break. iPad away.'],
    ['2:05', 'inventor', 'Shakti designs a game. You two playtest it on paper.'],
    ['2:45', 'npat', 'All three, three rounds on paper.'],
    ['3:00', null, 'Lunch, then a screen-free hour until 4:00. Play Shakti\'s invented game, or Dots and Boxes with a pencil.'],
    ['4:00', 'mystery', 'The big one, about an hour. Shakti reads the clues aloud.'],
    ['5:00', null, 'Quiet time: read, nap, look out of the window. iPad away.'],
    ['5:30', 'seabattle', 'Parents as one team against Shakti, then swap.'],
    ['6:00', ['target', 'pig'], 'A maths game. Shakti picks the game and the level.'],
    ['6:20', 'secretrule', 'Shakti sets the first rule.'],
    ['6:40', ['sketch', 'charades'], 'Until the last stop.'],
    ['6:55', 'talk', 'Everyone shares the best moment of the day.'],
  ];
  PLAN.forEach(([, ids]) => [].concat(ids || []).forEach((id) => { if (!TD.get(id)) console.warn('PLAN: no game called ' + id); }));

  // Short labels for the top bar on a phone, so the game's name still fits.
  backBtn.innerHTML = '‹ <span class="lbl-long">Games</span>';
  rulesBtn.innerHTML = '<span class="lbl-long">How to play</span><span class="lbl-short">Rules</span>';
  rulesBtn.setAttribute('aria-label', 'How to play');

  function setTop(title, isGame) {
    topTitle.textContent = title;
    backBtn.classList.toggle('hidden', !isGame);
    rulesBtn.classList.toggle('hidden', !isGame);
    document.title = isGame ? title + ' · Train Day' : 'Train Day';
  }

  // Smooth scrolling unless the device asks for less motion.
  const scrollTo = (el) => el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  // Tile: icon and kind on one line, then name, blurb, skills, and players and time as plain text.
  // A coloured top edge repeats the kind (blue: pass the iPad, yellow: play together) so a section scans quickly.
  function tile(g) {
    return h('button', { class: 'tile k-' + g.kind, onclick: () => (location.hash = '#/g/' + g.id) },
      h('div', { class: 'tile-head' },
        h('div', { class: 'ticon', 'aria-hidden': 'true' }, g.icon || '🎲'),
        h('span', { class: 'chip ' + g.kind }, g.kind === 'board' ? 'Pass the iPad' : 'Play together')),
      h('h3', null, g.title),
      h('p', null, g.blurb || ''),
      g.skills && g.skills.length ? h('div', { class: 'skills' }, g.skills.map((k) => TD.SKILLS[k] ? h('span', { class: 'skill', title: TD.SKILLS[k][1] }, TD.SKILLS[k][0] + ' ' + TD.SKILLS[k][1]) : null)) : null,
      h('div', { class: 'meta' },
        h('span', { class: 'kind-m' }, g.kind === 'board' ? 'Pass the iPad' : 'Play together'),
        h('span', null, '👥 ' + (g.players || '2–3')),
        g.time ? h('span', null, '⏱ ' + g.time) : null));
  }

  function home() {
    setTop('Train Day', false);
    let filter = TD.store.get('filter', 'all');
    const pill = h('div', { class: 'offline-pill' }, 'Checking offline copy…');
    checkOffline(pill);

    const tilesEl = h('div');
    const jumpEl = h('div', { class: 'jumps row mt', 'aria-label': 'Jump to a section' });
    const seg = h('div', { class: 'seg' });
    const fits = (g) => filter === 'all' || (filter === '3p' ? /3/.test(g.players || '') : g.kind === filter);
    const drawTiles = () => {
      TD.clear(tilesEl);
      const listed = new Set();
      const groups = GROUPS.map(([t, sub, ids]) => {
        ids.forEach((id) => listed.add(id));
        return [t, sub, ids.map(TD.get).filter(Boolean)];
      }).filter((g) => g[2].length);
      const rest = TD.games.filter((g) => !listed.has(g.id));
      if (rest.length) groups.push(['More', '', rest]);
      TD.clear(jumpEl);
      groups.forEach(([t, sub, gs], k) => {
        const shown = gs.filter(fits);
        if (!shown.length) return;
        const head = h('h2', { class: 'section-title', id: 'sec-' + k }, t, sub ? h('span', { class: 'muted small section-sub' }, sub) : null);
        tilesEl.appendChild(head);
        tilesEl.appendChild(h('div', { class: 'tiles' }, shown.map(tile)));
        jumpEl.appendChild(h('button', { class: 'chip jump', onclick: () => scrollTo(head) }, t + ' · ' + shown.length));
      });
      TD.clear(seg);
      [['all', 'All'], ['table', 'Play together'], ['board', 'Pass the iPad'], ['3p', 'Good for 3']].forEach(([k, label]) => {
        seg.appendChild(h('button', { class: 'seg-btn' + (filter === k ? ' on' : ''), onclick: () => { filter = k; TD.store.set('filter', k); drawTiles(); } }, label));
      });
    };
    drawTiles();

    const planRows = PLAN.map(([t, ids, text]) => {
      const gs = [].concat(ids || []).map(TD.get).filter(Boolean);
      const links = [];
      gs.forEach((g, i) => {
        if (i) links.push(' or ');
        links.push(h('a', { href: '#/g/' + g.id }, g.icon + ' ' + g.title));
      });
      return h('tr', { class: gs.length ? '' : 'break' }, h('td', null, t),
        h('td', null, links, h('span', { class: 'note' }, text)));
    });
    // Two columns on an iPad (until lunch, from lunch) so the whole day fits on one screen.
    const lunch = Math.max(1, PLAN.findIndex(([t, ids, text]) => !ids && /lunch/i.test(text)));
    const planEl = h('div', { class: 'plan-cols' },
      h('div', null, h('h3', null, 'Before lunch'), h('table', { class: 'plan' }, planRows.slice(0, lunch))),
      h('div', null, h('h3', null, 'Lunch and after'), h('table', { class: 'plan' }, planRows.slice(lunch))));

    app.appendChild(h('div', null,
      h('section', { class: 'hero' },
        h('h1', null, '🚆 Train Day'),
        h('p', null, TD.games.length + ' games for two or three people on a long train ride. In the "Play together" games the iPad keeps time, deals cards and holds secrets while you play on paper and out loud. The thinking games are board games: take turns and pass the iPad.'),
        h('p', { class: 'start-here' }, h('b', null, 'Not sure where to start? '), 'Open the plan below and begin with ',
          TD.get('spotter') ? h('a', { href: '#/g/spotter' }, TD.get('spotter').icon + ' ' + TD.get('spotter').title) : 'Window Spotter',
          ' as the train pulls out.'),
        pill),
      h('details', { class: 'card', open: TD.store.get('planOpen', true), ontoggle: (e) => TD.store.set('planOpen', e.target.open) },
        h('summary', null, '🗺️ A plan for 7 hours'),
        h('p', { class: 'muted small mt' }, 'A suggestion, not a timetable. Let Shakti swap anything for her own pick. Put the iPad away for meals, for the hour after lunch, and whenever someone is tired or cross. Green rows are breaks without the iPad.'),
        planEl),
      h('details', { class: 'card mt' },
        h('summary', null, '🧢 How we play'),
        h('ul', { class: 'principles mt' },
          h('li', null, h('b', null, 'The iPad is a tool, like a deck of cards. '), 'It keeps secrets, time and score. The playing happens between people.'),
          h('li', null, h('b', null, 'Think out loud. '), 'In board games, tap 🧢 for a thinking question. Grown-ups, say why you move.'),
          h('li', null, h('b', null, 'Talk after every game. '), 'Two quick questions for winner and loser. That’s where the learning sticks.'),
          h('li', null, h('b', null, 'Find the trick yourself. '), 'Hints come as questions first, answers last.'),
          h('li', null, h('b', null, 'Make it yours. '), 'Change a rule and play again. House rules are inventions.'),
          h('li', null, h('b', null, 'Fair and hard for everyone. '), 'Grown-ups take an open handicap; they never lose on purpose.'),
          h('li', null, h('b', null, 'Two-player game, three people? '), 'The third person is the coach. They ask the 🧢 questions out loud, then swap in for the next game.'),
          h('li', null, h('b', null, 'Switch often. '), 'After three games of one thing, or four board games in a row, try a Play-together game or look out of the window.'))),
      h('div', { class: 'filters mt' }, seg, jumpEl),
      tilesEl,
      h('details', { class: 'card mt' },
        h('summary', null, '📲 Save for offline'),
        h('div', { class: 'stack mt' },
          h('p', null, h('b', null, 'iPad (Safari): '), 'open this page, tap the Share button, then "Add to Home Screen". Open it once from the home screen while online.'),
          h('p', null, h('b', null, 'Android (Chrome): '), 'open this page, tap the ⋮ menu, then "Add to Home screen" or "Install app". Open it once from the home screen while online.'),
          h('p', null, 'Then switch on airplane mode and open it again to check. The green "Ready offline" label means every game is saved on this device.'),
          h('p', { class: 'muted small' }, 'Saved games and names stay on each device; the iPad and phone do not share them.'),
          location.protocol === 'file:' ? null : h('div', { class: 'stack' },
            h('h3', { class: 'mt' }, 'Or keep a copy as one file'),
            h('p', null, 'The whole of Train Day as a single file you can keep. It opens in Chrome on Android and in any browser on a laptop. On an iPad the Files app shows it as a preview without running it, so use "Add to Home Screen" on the iPad.'),
            h('div', { class: 'row' },
              h('a', { class: 'btn', href: 'download/train-day.html', download: 'train-day.html' }, '⬇️ train-day.html'),
              h('a', { class: 'btn ghost', href: 'download/train-day.zip', download: 'train-day.zip' }, '⬇️ train-day.zip'))))),
      h('div', { class: 'row center mt' },
        h('a', { class: 'btn sun', href: '#/manual' }, '📖 Rule book: every game in one place')),
    ));
  }

  function manual() {
    setTop('Rule book', true);
    rulesBtn.classList.add('hidden');
    const toc = h('div', { class: 'manual-toc' });
    const body = h('div');
    for (const [t, , ids] of GROUPS) {
      const gs = ids.map(TD.get).filter(Boolean);
      if (!gs.length) continue;
      toc.appendChild(h('div', null, h('b', null, t), h('div', { class: 'row' },
        gs.map((g) => h('a', { class: 'chip', href: '#/manual', onclick: (e) => { e.preventDefault(); scrollTo(document.getElementById('m-' + g.id)); } }, g.icon + ' ' + g.title)))));
      body.appendChild(h('h2', { class: 'section-title manual-group' }, t));
      for (const g of gs) {
        body.appendChild(h('article', { class: 'card manual-game', id: 'm-' + g.id },
          h('div', { class: 'row between' }, h('h2', null, (g.icon || '') + ' ' + g.title),
            h('div', { class: 'row' },
              h('a', { class: 'btn ghost', href: '#/manual', onclick: (e) => { e.preventDefault(); scrollTo(toc); } }, '↑ Contents'),
              h('a', { class: 'btn ghost', href: '#/g/' + g.id }, 'Play'))),
          h('div', { class: 'row mb' },
            h('span', { class: 'chip' }, '👥 ' + (g.players || '2–3')),
            g.time ? h('span', { class: 'chip' }, '⏱ ' + g.time) : null,
            g.needs ? h('span', { class: 'chip' }, '✏️ ' + g.needs) : null),
          h('div', { class: 'rules-body', html: rulesHtml(g) })));
      }
    }
    app.appendChild(h('div', { class: 'manual' },
      h('section', { class: 'hero' }, h('h1', null, '📖 Train Day rule book'),
        h('p', null, 'How to play every game, with pictures. To print it or save it as a PDF, use Share → Print on the iPad.')),
      h('div', { class: 'card mb manual-toc-card' }, toc), body));
  }

  // The pill on the home page says whether every file is saved on this device. It stops checking once the
  // home page is gone, and it gives up waiting for the service worker after a while instead of spinning forever.
  async function checkOffline(pill, tries) {
    tries = tries || 0;
    if (!pill.isConnected && tries > 0) return;
    if (location.protocol === 'file:') {
      pill.textContent = '✓ Single-file copy: works without internet';
      pill.className = 'offline-pill ok';
      return;
    }
    if (!('serviceWorker' in navigator) || !window.caches) {
      pill.textContent = 'This browser cannot save games for offline use';
      pill.className = 'offline-pill warn';
      return;
    }
    try {
      const ready = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 8000))]);
      if (!pill.isConnected) return;
      if (!ready) {
        pill.textContent = 'Not saved for offline yet. Open Train Day once with internet.';
        pill.className = 'offline-pill warn';
        return;
      }
      const keys = await caches.keys();
      const name = keys.find((k) => k === 'train-day-' + (window.TD_VERSION || '')) || keys.find((k) => k.startsWith('train-day-'));
      const cache = name && (await caches.open(name));
      const files = window.TD_FILES || [];
      let have = 0;
      for (const f of files) if (cache && (await cache.match(f))) have++;
      if (!pill.isConnected) return;
      if (files.length && have === files.length) {
        pill.textContent = '✓ Ready offline (' + TD.games.length + ' games saved on this device)';
        pill.className = 'offline-pill ok';
      } else if (tries > 40) {
        pill.textContent = 'Only ' + have + ' of ' + files.length + ' files saved. Reload once with internet.';
        pill.className = 'offline-pill warn';
      } else {
        pill.textContent = 'Saving for offline… ' + have + ' of ' + files.length + ' files';
        pill.className = 'offline-pill warn';
        setTimeout(() => checkOffline(pill, tries + 1), 1500);
      }
    } catch (e) {
      pill.textContent = 'Offline copy not ready yet';
      pill.className = 'offline-pill warn';
    }
  }

  // Rules HTML plus the game's thinking-cap and talk-about-it questions.
  function rulesHtml(g) {
    let html = g.rules || '<p>No rules written yet.</p>';
    if (g.coach && g.coach.length) html += '<h3>🧢 Thinking cap questions</h3><ul>' + g.coach.map((q) => '<li>' + TD.esc(q) + '</li>').join('') + '</ul>';
    if (g.debrief && g.debrief.length) html += '<h3>💬 Talk about it afterwards</h3><ul>' + g.debrief.map((q) => '<li>' + TD.esc(q) + '</li>').join('') + '</ul>';
    return html;
  }

  function showRules(g) {
    const panel = h('div', { class: 'rules-panel', onclick: (e) => { if (e.target === panel) panel.remove(); } },
      h('div', { class: 'rules-in' },
        h('div', { class: 'row between rules-head' }, h('h2', null, (g.icon || '') + ' How to play'),
          h('button', { class: 'btn ghost', onclick: () => panel.remove() }, 'Close')),
        h('div', { class: 'row mb' },
          h('span', { class: 'chip' }, '👥 ' + (g.players || '2–3')),
          g.time ? h('span', { class: 'chip' }, '⏱ ' + g.time) : null,
          g.needs ? h('span', { class: 'chip' }, '✏️ ' + g.needs) : null),
        h('div', { class: 'rules-body', html: rulesHtml(g) })));
    document.body.appendChild(panel);
  }

  function gamePage(id) {
    const g = TD.get(id);
    if (!g) { location.hash = '#/'; return; }
    current = g;
    TD.current = g;
    coachBtn.classList.remove('hidden');
    setTop((g.icon ? g.icon + ' ' : '') + g.title, true);
    const root = h('div', { class: 'game game-' + g.id });
    app.appendChild(root);
    try {
      const c = g.mount(root, { showRules: () => showRules(g), home: () => (location.hash = '#/') });
      cleanup = typeof c === 'function' ? c : null;
    } catch (e) {
      console.error(e);
      root.appendChild(h('div', { class: 'card' }, 'Something went wrong loading this game: ' + e.message));
    }
  }

  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    document.querySelectorAll('.rules-panel, .pass-cover, .celebrate').forEach((n) => n.remove());
    current = null;
    TD.current = null;
    coachBtn.classList.add('hidden');
    TD.clear(app);
    window.scrollTo(0, 0);
    trail.push(location.hash);
    if (trail.length > 50) trail.splice(0, trail.length - 50);
    const m = location.hash.match(/^#\/g\/([\w-]+)/);
    if (m) gamePage(m[1]); else if (location.hash === '#/manual') manual(); else home();
  }

  // Back: return to the screen we came from when that was the home page or the rule book, so the browser's own
  // back gesture doesn't bounce into a game again. Otherwise (opened straight into a game) go home.
  backBtn.onclick = () => {
    const prev = trail[trail.length - 2];
    const here = trail[trail.length - 1] || '';
    const isHome = (x) => x === '' || x === '#' || x === '#/';
    if (prev !== undefined && (isHome(prev) || (prev === '#/manual' && here.startsWith('#/g/')))) history.back();
    else location.hash = '#/';
  };
  rulesBtn.onclick = () => current && showRules(current);
  coachBtn.onclick = () => TD.coach(current);
  const paintSound = () => {
    soundBtn.textContent = TD.muted() ? '🔇' : '🔊';
    soundBtn.setAttribute('aria-pressed', String(!TD.muted()));
    soundBtn.title = TD.muted() ? 'Sound is off' : 'Sound is on';
  };
  soundBtn.onclick = () => { TD.store.set('muted', !TD.muted()); paintSound(); };
  paintSound();
  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    // Updates: check whenever the app comes back to the screen (and every 30 minutes). When a new version has
    // taken over, offer a one-tap reload. Saved games live in localStorage, so they survive the reload.
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const check = () => { if (navigator.onLine !== false) reg.update().catch(() => {}); };
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      setInterval(check, 30 * 60 * 1000);
    }).catch((e) => console.warn('SW register failed', e));
    let hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) { hadController = true; return; } // first install, nothing to update
      if (document.querySelector('.td-update')) return;
      const bar = TD.h('div', { class: 'td-update', role: 'status' },
        TD.h('span', null, '✨ A new version of Train Day is ready. Saved games are kept.'),
        TD.h('button', { class: 'btn sun', onclick: () => location.reload() }, 'Update now'),
        TD.h('button', { class: 'btn ghost', onclick: () => bar.remove() }, 'Later'));
      document.body.appendChild(bar);
    });
  }
})();
