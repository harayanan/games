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
    ['0:15', 'fiveletters', 'All three as one team, 5 letters. Agree on each guess out loud. Shakti types it.'],
    ['0:30', ['storychain', 'treasureisland'], 'All three. Shakti starts the story, or is the first Pirate.'],
    ['0:55', ['pallanguzhi', 'hex'], 'Shakti against one parent, best of three. The other parent is her coach, then swap.'],
    ['1:25', 'turtlecode', 'Shakti codes. A parent says where the turtle will stop before she taps Run.'],
    ['1:45', null, 'Snack break. iPad away.'],
    ['2:05', 'inventor', 'Shakti designs a game. You two playtest it on paper.'],
    ['2:40', ['codebreaker', 'npat'], 'All three. A code to crack as a team, or three rounds on paper.'],
    ['3:00', null, 'Lunch, then a screen-free hour until 4:00. Play Shakti\'s invented game, or Dots and Boxes with a pencil.'],
    ['4:00', 'mystery', 'The big one, about an hour. Shakti reads the clues aloud.'],
    ['5:00', null, 'Quiet time: read, nap, look out of the window. iPad away.'],
    ['5:30', 'seabattle', 'Parents as one team against Shakti, then swap.'],
    ['6:00', ['target', 'pig'], 'A maths game. Shakti picks the game and the level.'],
    ['6:20', 'wordladder', 'A calm one. Play Team with 3 letters, then try 4.'],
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

  // Kind label: "Play together" games happen on paper and out loud; the rest are played on the iPad, passed
  // round in turn, or shared as one team in the co-op games.
  const kindLabel = (g) => (g.kind === 'board' ? (g.coop ? 'One team on the iPad' : 'Pass the iPad') : 'Play together');

  // Tile: a big picture (the game's icon on a soft panel) and the name; then a short blurb, skills, players and
  // time. One tap opens the game. The panel's colour repeats the kind (blue: on the iPad, yellow: play together).
  function tile(g) {
    const kl = kindLabel(g);
    return h('button', { class: 'tile k-' + g.kind, onclick: () => (location.hash = '#/g/' + g.id), 'aria-label': g.title + '. ' + kl + '.' },
      h('div', { class: 'tile-pic', 'aria-hidden': 'true' },
        h('span', { class: 'ticon' }, g.icon || '🎲'),
        h('span', { class: 'chip ' + g.kind }, kl)),
      h('div', { class: 'tile-body' },
        h('h3', null, g.title),
        h('p', null, g.blurb || ''),
        g.skills && g.skills.length ? h('div', { class: 'skills' }, g.skills.map((k) => TD.SKILLS[k] ? h('span', { class: 'skill', title: TD.SKILLS[k][1] }, TD.SKILLS[k][0] + ' ' + TD.SKILLS[k][1]) : null)) : null,
        h('div', { class: 'meta' },
          h('span', { class: 'kind-m' }, kl),
          h('span', null, '👥 ' + (g.players || '2–3')),
          g.time ? h('span', null, '⏱ ' + g.time) : null)));
  }

  // "10 min or less" filter: games whose longest time is 10 minutes or less ('5 min', '10 min', not '10–30 min').
  const quick = (g) => { const m = (g.time || '').match(/\d+/g); return !!m && /min/.test(g.time) && +m[m.length - 1] <= 10; };

  function home() {
    setTop('Train Day', false);
    let filter = TD.store.get('filter', 'all');
    const pill = h('div', { class: 'offline-pill' }, 'Checking offline copy…');
    checkOffline(pill);

    const tilesEl = h('div');
    const jumpEl = h('div', { class: 'jumps row mt', 'aria-label': 'Jump to a section' });
    const seg = h('div', { class: 'seg' });
    if (!['all', 'table', 'board', '3p', 'quick'].includes(filter)) filter = 'all';
    const fits = (g) => filter === 'all' || (filter === '3p' ? /3/.test(g.players || '') : filter === 'quick' ? quick(g) : g.kind === filter);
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
      [['all', 'All ' + TD.games.length], ['table', 'Play together'], ['board', 'On the iPad'], ['3p', 'Good for 3'], ['quick', '10 min or less']].forEach(([k, label]) => {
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

    // The plan starts folded so the picture tiles are near the top; a link in the intro opens it.
    const planCard = h('details', { class: 'card plan-card', open: TD.store.get('planOpen4', false), ontoggle: (e) => TD.store.set('planOpen4', e.target.open) },
      h('summary', null, '🗺️ A plan for 7 hours', h('span', { class: 'muted small summary-sub' }, 'Games, meals and a screen-free hour')),
      h('p', { class: 'muted small mt' }, 'A suggestion, not a timetable. Let Shakti swap anything for her own pick. Put the iPad away for meals, for the hour after lunch, and whenever someone is tired or cross. Green rows are breaks without the iPad.'),
      planEl);
    const openPlan = (e) => { e.preventDefault(); planCard.open = true; scrollTo(planCard); };
    const spot = TD.get('spotter');

    app.appendChild(h('div', null,
      h('section', { class: 'hero' },
        h('h1', null, '🚆 Train Day'),
        h('p', null, TD.games.length + ' games for two or three people on a long train ride. Tap a picture to play.'),
        h('p', { class: 'hero-more' }, h('b', null, 'Play together'), ' games happen on paper and out loud; the iPad keeps time, deals cards and holds secrets. ',
          h('b', null, 'On the iPad'), ' games take turns on the screen, or play as one team.'),
        h('p', { class: 'start-here' }, h('b', null, 'Not sure where to start? '), 'Begin with ',
          spot ? h('a', { href: '#/g/spotter' }, spot.icon + ' ' + spot.title) : 'Window Spotter',
          ' as the train pulls out, then follow ', h('a', { href: '#', onclick: openPlan }, 'the plan for the day'), '.'),
        pill),
      planCard,
      h('div', { class: 'filters mt' }, seg, jumpEl),
      tilesEl,
      h('details', { class: 'card mt' },
        h('summary', null, '🧢 How we play'),
        h('ul', { class: 'principles mt' },
          h('li', null, h('b', null, 'The iPad is a tool, like a deck of cards. '), 'It keeps secrets, time and score. The playing happens between people.'),
          h('li', null, h('b', null, 'Think out loud. '), 'In games on the iPad, tap 🧢 for a thinking question. Grown-ups, say why you move.'),
          h('li', null, h('b', null, 'Talk after every game. '), 'Two quick questions for winner and loser. That’s where the learning sticks.'),
          h('li', null, h('b', null, 'Find the trick yourself. '), 'Hints come as questions first, answers last.'),
          h('li', null, h('b', null, 'Make it yours. '), 'Change a rule and play again. House rules are inventions.'),
          h('li', null, h('b', null, 'Fair and hard for everyone. '), 'Grown-ups take an open handicap; they never lose on purpose.'),
          h('li', null, h('b', null, 'Two-player game, three people? '), 'The third person is the coach. They ask the 🧢 questions out loud, then swap in for the next game.'),
          h('li', null, h('b', null, 'Switch often. '), 'After three games of one thing, or four games on the iPad in a row, try a Play-together game or look out of the window.'))),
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
    const listed = new Set(GROUPS.flatMap((x) => x[2]));
    const rest = TD.games.filter((g) => !listed.has(g.id)).map((g) => g.id);
    for (const [t, , ids] of rest.length ? GROUPS.concat([['More', '', rest]]) : GROUPS) {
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
      // A first install on a slow line can take longer than one wait: keep checking for a few minutes.
      if (!ready) {
        pill.textContent = tries > 20 ? 'Not saved for offline yet. Open Train Day once with internet.' : 'Saving for offline…';
        pill.className = 'offline-pill warn';
        if (tries <= 20) setTimeout(() => checkOffline(pill, tries + 1), 1500);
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

  // ---------- start-of-game goal hint ----------
  // The first time a game's play screen appears in this app session, a light card shows the game's one-line goal
  // (the rules' first <p class="goal">, or the paragraph under "Goal", or the blurb) with its picture. It ignores
  // touches (pointer-events: none), so the first tap anywhere goes on to the game as usual and also hides the card.
  // "Play screen": the first screen at mount (the setup card, or a game's own start card) has left the page.
  // It waits while a pass cover, rules, a game-over card or a "Show me how" card is up, and while a game runs its own
  // guided round (TD.guiding(true), data-guided on the game's root, or the older hidden <i class="td-guide"> marker).
  // It is skipped when a TD.guide runs (the guide teaches the goal by doing).
  const hinted = new Set();
  let hintStop = null;
  function goalOf(g) {
    const t = document.createElement('template');
    t.innerHTML = g.rules || '';
    let p = t.content.querySelector('p.goal');
    if (!p) {
      const head = [...t.content.querySelectorAll('h3')].find((x) => /^\s*goal\s*$/i.test(x.textContent));
      const n = head && head.nextElementSibling;
      if (n && n.tagName === 'P') p = n;
    }
    return ((p && p.textContent) || g.blurb || '').replace(/\s+/g, ' ').trim();
  }
  function goalHint(g, root) {
    if (hinted.has(g.id)) return;
    const text = goalOf(g);
    if (!text) return;
    const BLOCK = '.pass-cover, .celebrate, .rules-panel, .td-guide-offer';
    const guideLayer = () => document.querySelector('.td-guide:not([hidden])');
    const ownGuided = () => root.hasAttribute('data-guided') || !!root.querySelector('[data-guided], .td-guide[hidden]') || (TD.guiding && TD.guiding());
    const firstEl = () => root.querySelector('.setup') || [...root.children].find((x) => x.tagName !== 'STYLE' && x.tagName !== 'SCRIPT');
    let first = firstEl();
    const firstClass = first && first.className;
    let card = null, timer = 0, stopped = false, waited = 0;
    // A game that redraws its setup or start card (same class) is still on that screen.
    const rootObs = new MutationObserver(() => {
      if (!first || first.isConnected) return;
      const nf = firstEl();
      if (nf && (nf.classList.contains('setup') || nf.className === firstClass)) { first = nf; return; }
      rootObs.disconnect(); later(700);
    });
    // While the card is up, anything that should not sit under it (an overlay, a guide, a game's own guided round)
    // hides it again until that has gone.
    const covered = () => !!(document.querySelector(BLOCK) || guideLayer() || ownGuided());
    const recheck = () => { if (card && covered()) { hide(); later(500); } };
    const bodyObs = new MutationObserver(recheck);
    let watch = 0;
    const later = (ms) => { clearTimeout(timer); timer = setTimeout(tryShow, ms); };
    const stop = () => {
      if (stopped) return;
      stopped = true; clearTimeout(timer); clearInterval(watch); rootObs.disconnect(); bodyObs.disconnect(); hide();
      document.removeEventListener('pointerdown', onTouch, true);
      document.removeEventListener('keydown', onTouch, true);
      if (hintStop === stop) hintStop = null;
    };
    const hide = () => {
      if (!card) return;
      // Gone at once: no fade, so it is never half-visible.
      const c = card; card = null;
      c.remove(); removeEventListener('resize', place);
    };
    // Where the card goes: in the biggest free band beside the board (above, below, left or right of it, under the
    // header), so it covers no board. No band big enough: just under the header. Face to face (the game has a panel
    // turned 180° for the far player): a second copy faces the far player, one in the top band and one in the bottom.
    const boardRect = () => {
      let best = null, area = 0;
      root.querySelectorAll('svg, canvas, table, [class*="board"], [class*="grid"]').forEach((el) => {
        if (el.closest('.td-hint') || (el.tagName === 'svg' && el.parentElement && el.parentElement.closest('svg'))) return;
        const r = el.getBoundingClientRect();
        if (r.width < 120 || r.height < 120 || r.height > innerHeight * 0.92) return;
        const vis = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) * Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
        if (vis > area) { area = vis; best = r; }
      });
      return best;
    };
    const faceToFace = () => [...root.querySelectorAll('*')].some((el) => {
      const t = getComputedStyle(el).transform;
      if (!t || t === 'none' || !el.offsetWidth) return false;
      const m = /matrix\(([^,]+),\s*([^,]+),\s*([^,]+),\s*([^,]+)/.exec(t);
      return m && +m[1] < -0.99 && +m[4] < -0.99;
    });
    function place() {
      if (!card) return;
      const W = innerWidth, H = innerHeight, gap = 10;
      const top0 = (document.querySelector('.topbar') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom + gap;
      const bot0 = H - gap;
      const kids = [...card.children];
      const full = Math.min(460, W - 24);
      const set = (el, x, y, w) => { el.style.width = Math.round(w) + 'px'; el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px'; };
      // Height of a card at width w, normal or compact (no picture, no "tap" line).
      const hOf = (el, w, compact) => { el.classList.toggle('compact', compact); el.style.width = w + 'px'; return el.offsetHeight; };
      const b = boardRect();
      const clampY = (y, ch) => Math.max(top0, Math.min(y, bot0 - ch));
      const topRoom = b ? b.top - gap - top0 : -1, botRoom = b ? bot0 - (b.bottom + gap) : -1;
      const sides = b ? [{ k: 'right', x: b.right + gap, w: W - gap - (b.right + gap) }, { k: 'left', x: gap, w: b.left - 2 * gap }].filter((x) => x.w >= 200) : [];
      // Put el in the band above (where = 'top') or below the board; false if it does not fit even compact.
      const inBand = (el, where) => {
        const room = where === 'top' ? topRoom : botRoom;
        for (const compact of [false, true]) {
          const ch = hOf(el, full, compact);
          if (room >= ch) { set(el, (W - full) / 2, clampY(where === 'top' ? b.top - gap - ch : b.bottom + gap, ch), full); return true; }
        }
        return false;
      };
      const inSide = (el, side, align) => {
        if (!side) return false;
        const w = Math.min(460, side.w), ch = hOf(el, w, w < 320);
        const y = align === 'top' ? top0 : align === 'bottom' ? bot0 - ch : b.top + (b.height - ch) / 2;
        set(el, side.x + (side.w - w) / 2, clampY(y, ch), w);
        return true;
      };
      const atEdge = (el, where) => { const ch = hOf(el, full, true); set(el, (W - full) / 2, where === 'top' ? top0 : bot0 - ch, full); };
      if (!b) { hOf(kids[0], full, false); set(kids[0], (W - full) / 2, top0, full); if (kids[1]) atEdge(kids[1], 'bottom'); return; }
      if (kids.length === 2) { // face to face: the far copy (turned) at the top or left, the near copy at the bottom or right
        const left = sides.find((x) => x.k === 'left'), right = sides.find((x) => x.k === 'right');
        if (!inBand(kids[0], 'top') && !inSide(kids[0], left || right, 'top')) atEdge(kids[0], 'top');
        if (!inBand(kids[1], 'bottom') && !inSide(kids[1], right || left, 'bottom')) atEdge(kids[1], 'bottom');
        return;
      }
      const order = botRoom >= topRoom ? ['bottom', 'top'] : ['top', 'bottom'];
      // Prefer a band where the full card fits, then a side column, then a compact card in a band.
      for (const where of order) { const ch = hOf(kids[0], full, false); if ((where === 'top' ? topRoom : botRoom) >= ch) return void inBand(kids[0], where); }
      if (inSide(kids[0], sides.sort((p, q) => q.w - p.w)[0], 'middle')) return;
      for (const where of order) if (inBand(kids[0], where)) return;
      atEdge(kids[0], 'top');
    }
    // Is the game's own screen what people see? (Not a pass cover or a game's own full-screen overlay.)
    const clear = () => {
      if (document.querySelector(BLOCK) || ownGuided()) return false;
      const el = document.elementFromPoint(innerWidth / 2, innerHeight * 0.45);
      return !el || el === document.body || el === document.documentElement || app.contains(el);
    };
    function tryShow() {
      if (stopped || !root.isConnected) return stop();
      if (guideLayer()) { hinted.add(g.id); return stop(); }
      if (!clear()) { waited += 500; return waited > 300000 ? stop() : later(500); }
      hinted.add(g.id);
      const one = (far) => h('div', { class: 'td-hint' + (far ? ' far' : ''), role: far ? null : 'status', 'aria-hidden': far ? 'true' : null },
        h('div', { class: 'td-hint-in' },
          h('div', { class: 'td-hint-pic', 'aria-hidden': 'true' }, g.icon || '🎯'),
          h('div', { class: 'td-hint-txt' },
            h('div', { class: 'td-hint-k' }, 'Goal'),
            h('p', null, text),
            h('div', { class: 'td-hint-tap' }, 'Tap anywhere to play'))));
      card = h('div', { class: 'td-hint-wrap' }, faceToFace() ? [one(true), one(false)] : one(false));
      document.body.appendChild(card);
      place();
      addEventListener('resize', place);
      clearInterval(watch);
      watch = setInterval(() => { if (!card) clearInterval(watch); else recheck(); }, 400);
    }
    function onTouch() { if (card) stop(); }
    document.addEventListener('pointerdown', onTouch, true);
    document.addEventListener('keydown', onTouch, true);
    bodyObs.observe(document.body, { childList: true });
    hintStop = stop;
    if (first) rootObs.observe(root, { childList: true, subtree: true });
    else later(700);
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
      try { goalHint(g, root); } catch (e) { console.warn('goal hint', e); }
    } catch (e) {
      console.error(e);
      root.appendChild(h('div', { class: 'card' }, 'Something went wrong loading this game: ' + e.message));
    }
  }

  function route() {
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    if (hintStop) hintStop();
    if (TD.guideCancel) TD.guideCancel();
    if (TD.guiding) TD.guiding(false);
    document.querySelectorAll('.rules-panel, .pass-cover, .celebrate, .td-hint-wrap').forEach((n) => n.remove());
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
  // Sound: off until someone turns it on (a quiet carriage); the choice is remembered on this device.
  // td-fx.js adds TD.sound (soft sounds made in code); its per-session quiet mode is not used: the saved choice is.
  if (TD.sound) { TD.sound.QUIET_CARRIAGE = false; if (TD.sound.applyToBeep) TD.sound.applyToBeep(); }
  const paintSound = () => {
    soundBtn.textContent = '';
    if (TD.icon) soundBtn.append(TD.icon(TD.muted() ? 'sound-off' : 'sound-on', { size: 22 }));
    else soundBtn.textContent = TD.muted() ? '🔇' : '🔊';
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
