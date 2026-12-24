// app.js — routing (#/ and #/g/<id>), home page, game page frame, offline status.
(function () {
  'use strict';
  const { h } = TD;
  const app = document.getElementById('app');
  const topTitle = document.getElementById('top-title');
  const backBtn = document.getElementById('back-btn');
  const rulesBtn = document.getElementById('rules-btn');
  const soundBtn = document.getElementById('sound-btn');
  // Small release label in the top bar, so the family can tell which version is running.
  (() => {
    const v = document.getElementById('td-ver');
    if (!v) return;
    const n = window.TD_RELEASE, hash = window.TD_VERSION || '';
    if (!n && !hash) return;
    v.textContent = n ? 'v' + n : 'v ' + hash.slice(0, 6);
    let when = '';
    try { if (window.TD_BUILT) when = new Date(window.TD_BUILT).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { when = ''; }
    v.title = ['Version ' + (n || hash.slice(0, 6)), when, n ? hash : ''].filter(Boolean).join(' · ');
  })();
  const coachBtn = document.getElementById('coach-btn');
  let cleanup = null;
  let current = null;
  let lastRoute = null, homeY = 0, manualY = 0, lastGameId = null; // where the home page and rule book were left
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
    ['Card table', 'Bring a pack of cards. The iPad keeps the chips and the bets.', ['poker']],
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


  // ---------- header ----------
  // One line-icon family in the chrome (Lucide, icons.js). Labels hide on a phone so the game's name still fits.
  const icon = (name, size) => (TD.icon ? TD.icon(name, { size: size || 22 }) : document.createTextNode(name === 'back' ? '‹' : '🧢'));
  backBtn.textContent = '';
  backBtn.append(icon('back'), h('span', { class: 'lbl-long' }, 'Games'));
  coachBtn.textContent = '';
  coachBtn.append(icon('coach'), h('span', { class: 'lbl-long' }, 'Think'));
  coachBtn.setAttribute('aria-label', 'Thinking cap: a question to think about');
  coachBtn.title = 'Thinking cap: a question to think about';
  const RULES_LABEL = '<span class="lbl-rules">How to play</span>';
  rulesBtn.innerHTML = RULES_LABEL;
  rulesBtn.setAttribute('aria-label', 'How to play');

  // title: the game's icon (hidden on a phone) and its name (two lines on a phone; g.shortTitle if it has one)
  // ---------- search (home only): a second row in the sticky top bar ----------
  // Typing hides the rest of home and lists the matching games at once. Enter opens the first match.
  const searchQ = h('input', { id: 'td-q', type: 'search', class: 'ts-input', placeholder: 'Find a game',
    'aria-label': 'Find a game by name', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'off', spellcheck: 'false',
    enterkeyhint: 'go', inputmode: 'search' });
  const searchClear = h('button', { class: 'ts-clear hidden', type: 'button', 'aria-label': 'Clear the search' }, '✕');
  const searchRow = h('div', { class: 'topbar-search hidden', role: 'search' },
    h('label', { class: 'ts-box' }, h('span', { class: 'ts-ico', 'aria-hidden': 'true' }, '🔍'), searchQ, searchClear));
  document.querySelector('.topbar').appendChild(searchRow);
  let onSearch = null; // set by home()
  const searchInput = () => { searchClear.classList.toggle('hidden', !searchQ.value); if (onSearch) onSearch(searchQ.value); };
  searchQ.addEventListener('input', searchInput);
  searchClear.addEventListener('click', () => { searchQ.value = ''; searchInput(); searchQ.focus(); });
  searchQ.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { searchQ.value = ''; searchInput(); }
    else if (e.key === 'Enter') { const first = document.querySelector('.sr-row'); if (first) { e.preventDefault(); searchQ.blur(); first.click(); } }
    else if (e.key === 'ArrowDown') { const first = document.querySelector('.sr-row'); if (first) { e.preventDefault(); first.focus(); } }
  });
  // '/' jumps to the search on a keyboard.
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || searchRow.classList.contains('hidden')) return;
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    e.preventDefault(); searchQ.focus();
  });

  // Search index. Words people use for these games that are not in the title.
  const ALIASES = {
    pallanguzhi: 'mancala sowing seeds', oware: 'mancala sowing seeds awale', checkers: 'draughts',
    bigttt: 'tic tac toe noughts and crosses xo', cubettt: 'tic tac toe noughts and crosses 3d', fiveinrow: 'gomoku five in a row',
    dropfour: 'four in a row', takeaway: 'nim matchsticks', tigers: 'bagh chal aadu puli', morris: 'mill',
    seabattle: 'battleships ships', hangman: 'snowman', poker: 'cards chips holdem hold em texas blinds',
    twenty: 'twenty questions', npat: 'name place animal thing', fiveletters: 'word guess', codebreaker: 'code colours',
    sketch: 'drawing draw', describedraw: 'drawing draw', mirrorart: 'drawing symmetry', turtlecode: 'coding code drawing',
  };
  const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const words = (t) => norm(t).split(' ').filter(Boolean);
  // At most one letter added, missing or changed (for words of 4+ letters): "chees" finds Chess.
  const near1 = (a, b) => {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  };
  let searchIndex = null;
  const buildIndex = () => {
    const sec = {};
    GROUPS.forEach(([t, , ids]) => ids.forEach((id) => (sec[id] = t)));
    searchIndex = TD.games.map((g) => ({
      g, section: sec[g.id] || 'More',
      title: words(g.title + ' ' + (g.shortTitle || '')),
      alias: words(g.id + ' ' + (ALIASES[g.id] || '')),
      group: words((sec[g.id] || '') + ' ' + kindLabel(g)),
      text: words((g.blurb || '') + ' ' + (g.skills || []).map((k) => (TD.SKILLS[k] ? TD.SKILLS[k][1] : k)).join(' ') + ' ' + (g.needs || '')),
    }));
  };
  const scoreWord = (e, q) => {
    const pre = (list) => list.some((w) => w.startsWith(q));
    if (pre(e.title)) return 100;
    if (pre(e.alias)) return 70;
    if (q.length >= 3 && e.title.join(' ').includes(q)) return 60;
    if (pre(e.group)) return 30;
    if (q.length >= 4 && e.title.some((w) => near1(w, q))) return 40;
    if (q.length >= 3 && pre(e.text)) return 15;
    if (q.length >= 4 && e.alias.some((w) => near1(w, q))) return 12;
    return 0;
  };
  const searchGames = (query) => {
    if (!searchIndex) buildIndex();
    const qs = words(query);
    if (!qs.length) return [];
    const full = qs.join(' ');
    const out = [];
    for (const e of searchIndex) {
      let sc = 0;
      for (const q of qs) { const s1 = scoreWord(e, q); if (!s1) { sc = 0; break; } sc += s1; }
      if (!sc) continue;
      if (e.title.join(' ').startsWith(full)) sc += 200;
      out.push([sc, e]);
    }
    return out.sort((a, b) => b[0] - a[0] || a[1].g.title.localeCompare(b[1].g.title)).map(([, e]) => e);
  };

  function setTop(title, kind, g) {
    searchRow.classList.toggle('hidden', kind !== 'home');
    if (kind !== 'home') onSearch = null;
    TD.clear(topTitle);
    if (g) {
      if (g.icon) topTitle.appendChild(h('span', { class: 'title-icon' }, g.icon));
      if (g.shortTitle) topTitle.append(h('span', { class: 'title-t lbl-long' }, g.title), h('span', { class: 'title-t lbl-short' }, g.shortTitle));
      else topTitle.appendChild(h('span', { class: 'title-t' }, g.title));
    } else topTitle.appendChild(h('span', { class: 'title-t' }, title));
    const isGame = kind === 'game';
    backBtn.classList.toggle('hidden', kind === 'home');
    // On home the same button opens the rule book; in a game it opens How to play; in the rule book it is hidden.
    rulesBtn.classList.toggle('hidden', kind === 'manual');
    if (kind === 'home') { rulesBtn.innerHTML = '📖 <span class="lbl-long">Rule book</span>'; rulesBtn.setAttribute('aria-label', 'Rule book: every game in one place'); }
    else { rulesBtn.innerHTML = RULES_LABEL; rulesBtn.setAttribute('aria-label', 'How to play'); }
    document.title = isGame || kind === 'manual' ? (g ? g.title : title) + ' · Train Day' : 'Train Day';
  }

  // Smooth scrolling unless the device asks for less motion.
  const scrollTo = (el) => el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  // Kind label: "Play together" games happen on paper and out loud; the rest are played on the iPad, face to face or
  // passed round, or shared as one team in the co-op games.
  const kindLabel = (g) => (g.kind === 'board' ? (g.coop ? 'One team on the iPad' : 'On the iPad') : 'Play together');
  const needsShort = (n) => (/paper|pencil/i.test(n) ? 'paper' : n);

  // Tile: a big picture (the game's icon on a soft panel) and the name; then a short blurb, skills, players and
  // time. One tap opens the game. The panel's colour repeats the kind (blue: on the iPad, yellow: play together).
  function tile(g) {
    const kl = kindLabel(g);
    return h('button', { class: 'tile k-' + g.kind, 'data-id': g.id, onclick: () => (location.hash = '#/g/' + g.id), 'aria-label': g.title + '. ' + kl + '.' },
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
          g.time ? h('span', null, '⏱ ' + g.time) : null,
          g.needs ? h('span', { title: 'You need: ' + g.needs }, '✏️ ' + needsShort(g.needs)) : null)));
  }

  const quick = TD.quick;
  const standalone = () => !!((window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone);
  const deviceWord = () => (/iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) ? 'this iPad'
    : (window.matchMedia && matchMedia('(pointer: coarse)').matches && innerWidth < 600) ? 'this phone' : 'this device');

  // ---------- the plan with real clock times ----------
  // "We have left" stores today's start time for this tab only (sessionStorage, with the date), so the plan can show
  // clock times and mark the row for now. No history is kept.
  const LEFT = 'td:left';
  const leftAt = () => { try { const v = JSON.parse(sessionStorage.getItem(LEFT) || 'null'); return v && v.d === new Date().toDateString() ? v.t : null; } catch (e) { return null; } };
  const setLeft = (t) => { try { if (t) sessionStorage.setItem(LEFT, JSON.stringify({ d: new Date().toDateString(), t })); else sessionStorage.removeItem(LEFT); } catch (e) { /* private */ } };
  const mins = (s) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
  const clock = (ms) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  // ---------- "Made on the train" ----------
  function madeShelf() {
    let items = [];
    try { items = TD.made ? TD.made.list() : []; } catch (e) { console.warn(e); }
    if (!items.length) return null;
    const byWho = new Map();
    items.forEach((it) => {
      const who = Array.isArray(it.by) ? TD.list(it.by) : (it.by || 'Everyone');
      if (!byWho.has(who)) byWho.set(who, []);
      byWho.get(who).push(it);
    });
    const thumb = (it) => {
      const box = h('span', { class: 'made-thumb', 'aria-hidden': 'true' });
      const t = it.svg || it.thumb;
      if (it.img) box.appendChild(h('img', { src: it.img, alt: '' }));
      else if (t && t.nodeType) box.appendChild(t.cloneNode(true));
      else if (typeof t === 'string' && /^\s*</.test(t)) box.innerHTML = t;
      else if (typeof t === 'string') box.appendChild(h('img', { src: t, alt: '' }));
      else { const g = TD.get(it.game); box.textContent = (g && g.icon) || '🎨'; box.classList.add('icon'); }
      return box;
    };
    const card = h('details', { class: 'card mt made-card', open: TD.store.get('madeOpen', true), ontoggle: (e) => TD.store.set('madeOpen', e.target.open) },
      h('summary', null, '🎒 Made on the train', h('span', { class: 'muted small summary-sub' }, items.length + (items.length === 1 ? ' thing' : ' things') + ' you made')));
    byWho.forEach((list, who) => {
      const shown = list.slice(0, 12);
      card.appendChild(h('div', { class: 'made-who' }, h('h3', null, who),
        h('div', { class: 'made-row' }, shown.map((it) => {
          const g = TD.get(it.game);
          return h('button', { class: 'made-item', type: 'button', onclick: () => (typeof it.open === 'function' ? it.open() : TD.made.open(it.game, it.key)), 'aria-label': it.title + (g ? ', ' + g.title : '') },
            thumb(it), h('span', { class: 'made-t' }, it.title), g ? h('span', { class: 'made-g' }, g.icon + ' ' + g.title) : null);
        }), list.length > shown.length ? h('span', { class: 'muted small' }, '+' + (list.length - shown.length) + ' more in the games') : null)));
    });
    return card;
  }

  function home() {
    setTop('Train Day', 'home');
    let filter = TD.store.get('filter', 'all');
    const pill = h('div', { class: 'offline-pill' }, 'Checking offline copy…');
    // Already controlled by a service worker: say so at once, then check every file in the background.
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller && location.protocol !== 'file:') {
      pill.textContent = '✓ Ready offline (' + TD.games.length + ' games saved on ' + deviceWord() + ')';
      pill.className = 'offline-pill ok';
    }
    checkOffline(pill);

    const tilesEl = h('div');
    const jumpEl = h('div', { class: 'jumps row mt', 'aria-label': 'Jump to a section' });
    const seg = h('div', { class: 'seg' });
    if (!['all', 'table', 'board', '3p', 'quick'].includes(filter)) filter = 'all';
    // 'Good for 3': a players text such as '2–3', '1–3' or '2–10' whose range includes 3.
    const fits3 = (txt) => { const m = String(txt || '').match(/^(\d+)(?:\s*[–-]\s*(\d+))?/); if (!m) return false; const lo = +m[1], hi = m[2] ? +m[2] : lo; return lo <= 3 && hi >= 3; };
    const fits = (g) => filter === 'all' || (filter === '3p' ? fits3(g.players) : filter === 'quick' ? quick(g) : g.kind === filter);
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
      // The jump chips scroll; the filter buttons above them filter. Jumps show only with "All", with a label.
      jumpEl.classList.toggle('hidden', filter !== 'all');
      jumpEl.appendChild(h('span', { class: 'muted small jump-label' }, 'Jump to:'));
      groups.forEach(([t, sub, gs], k) => {
        const shown = gs.filter(fits);
        if (!shown.length) return;
        const head = h('h2', { class: 'section-title', id: 'sec-' + k }, t, sub ? h('span', { class: 'muted small section-sub' }, sub) : null);
        tilesEl.appendChild(head);
        // A section whose games are all one kind already says it in its title: no kind chip on each tile.
        const oneKind = shown.every((g) => kindLabel(g) === kindLabel(shown[0]));
        tilesEl.appendChild(h('div', { class: 'tiles' + (oneKind ? ' one-kind' : '') }, shown.map(tile)));
        jumpEl.appendChild(h('button', { class: 'chip jump', onclick: () => scrollTo(head) }, t + ' · ' + shown.length));
      });
      TD.clear(seg);
      [['all', 'All ' + TD.games.length], ['table', 'Play together'], ['board', 'On the iPad'], ['3p', 'Good for 3'], ['quick', '10 min or less']].forEach(([k, label]) => {
        seg.appendChild(h('button', { class: 'seg-btn' + (filter === k ? ' on' : ''), onclick: () => { filter = k; TD.store.set('filter', k); drawTiles(); } }, label));
      });
    };
    drawTiles();

    const planBox = h('div');
    const drawPlan = () => {
      TD.clear(planBox);
      const t0 = leftAt();
      const sinceMin = t0 ? (Date.now() - t0) / 60000 : -1;
      let nowRow = -1;
      if (t0) PLAN.forEach(([t], i) => { if (mins(t) <= sinceMin) nowRow = i; });
      const planRows = PLAN.map(([t, ids, text], i) => {
        const gs = [].concat(ids || []).map(TD.get).filter(Boolean);
        const links = [];
        gs.forEach((g, k) => {
          if (k) links.push(' or ');
          links.push(h('a', { href: '#/g/' + g.id }, g.icon + ' ' + g.title));
        });
        return h('tr', { class: (gs.length ? '' : 'break') + (i === nowRow ? ' now' : '') }, h('td', null, t0 ? clock(t0 + mins(t) * 60000) : t),
          h('td', null, links, h('span', { class: 'note' }, text)));
      });
      // Two columns on an iPad (until lunch, from lunch) so the whole day fits on one screen.
      const lunch = Math.max(1, PLAN.findIndex(([t, ids, text]) => !ids && /lunch/i.test(text)));
      planBox.appendChild(h('div', { class: 'row plan-left' },
        t0 ? [h('span', { class: 'muted small' }, 'We left at ' + clock(t0) + '. Times are clock times.'), h('button', { class: 'btn ghost', onclick: () => { setLeft(null); drawPlan(); } }, 'Clear')]
          : [h('button', { class: 'btn', onclick: () => { setLeft(Date.now()); drawPlan(); } }, '🚆 We have left'), h('span', { class: 'muted small' }, 'Tap it as the train leaves: the plan shows clock times.')]));
      planBox.appendChild(h('div', { class: 'plan-cols' },
        h('div', null, h('h3', null, 'Before lunch'), h('table', { class: 'plan' }, planRows.slice(0, lunch))),
        h('div', null, h('h3', null, 'Lunch and after'), h('table', { class: 'plan' }, planRows.slice(lunch)))));
    };
    drawPlan();

    // The plan starts folded so the picture tiles are near the top; a link in the intro opens it.
    const planCard = h('details', { class: 'card plan-card', open: TD.store.get('planOpen4', false), ontoggle: (e) => TD.store.set('planOpen4', e.target.open) },
      h('summary', null, '🗺️ A plan for 7 hours', h('span', { class: 'muted small summary-sub' }, 'Games, meals and a screen-free hour')),
      h('p', { class: 'muted small mt' }, 'A suggestion, not a timetable. Let Shakti swap anything for her own pick. Put the iPad away for meals, for the hour after lunch, and whenever someone is tired or cross. Green rows are breaks without the iPad.'),
      planBox);
    const openPlan = (e) => { e.preventDefault(); planCard.open = true; scrollTo(planCard); };
    const spot = TD.get('spotter');
    const installed = standalone();

    const resultsEl = h('div', { class: 'search-results hidden', 'aria-live': 'polite' });
    const restEl = h('div', null,
      h('section', { class: 'hero' },
        h('p', { class: 'hero-lead' }, TD.games.length + ' games for two or three people on a long train ride. Tap a picture to play.'),
        h('p', { class: 'hero-more' }, h('b', null, 'Play together'), ' games happen on paper and out loud; the iPad keeps time, deals cards and holds secrets. ',
          h('b', null, 'On the iPad'), ' games take turns on the screen, or play as one team.'),
        h('div', { class: 'start-here' }, h('p', null, h('b', null, 'Not sure where to start? '), 'Begin with ',
          spot ? h('a', { href: '#/g/spotter' }, spot.icon + ' ' + spot.title) : 'Window Spotter',
          ' as the train pulls out, then follow ', h('a', { href: '#', onclick: openPlan }, 'the plan for the day'), '.'),
        pill)),
      planCard,
      madeShelf(),
      h('div', { class: 'filters mt' }, seg, jumpEl),
      tilesEl,
      h('details', { class: 'card mt' },
        h('summary', null, '🧢 How we play'),
        h('ul', { class: 'principles mt' },
          h('li', null, h('b', null, 'The iPad is a tool, like a deck of cards. '), 'It keeps secrets, time and score. The playing happens between people.'),
          h('li', null, h('b', null, 'Think out loud. '), 'In games on the iPad, tap 🧢 Think at the top for a thinking question. Grown-ups, say why you move.'),
          h('li', null, h('b', null, 'Talk after every game. '), 'Two quick questions for winner and loser. That’s where the learning sticks.'),
          h('li', null, h('b', null, 'Find the trick yourself. '), 'Hints come as questions first, answers last.'),
          h('li', null, h('b', null, 'Make it yours. '), 'Change a rule and play again. House rules are inventions.'),
          h('li', null, h('b', null, 'Fair and hard for everyone. '), 'Grown-ups take an open handicap; they never lose on purpose.'),
          h('li', null, h('b', null, 'Two-player game, three people? '), 'The third person is the coach. They ask the 🧢 questions out loud, then swap in for the next game.'),
          h('li', null, h('b', null, 'Switch often. '), 'After three games of one thing, or four games on the iPad in a row, try a Play-together game or look out of the window.'),
          h('li', null, h('b', null, 'The screen stays on during a game. '), 'Timers ring a soft bell at the end, even with sound off (🔔 on each timer).'))),
      h('details', { class: 'card mt' },
        h('summary', null, installed ? '📲 Saved on ' + deviceWord() + ' ✓' : '📲 Save for offline'),
        h('div', { class: 'stack mt' },
          installed ? null : h('p', null, h('b', null, 'iPad (Safari): '), 'open this page, tap the Share button, then "Add to Home Screen". Open it once from the home screen while online.'),
          installed ? null : h('p', null, h('b', null, 'Android (Chrome): '), 'open this page, tap the ⋮ menu, then "Add to Home screen" or "Install app". Open it once from the home screen while online.'),
          h('p', null, 'To check, switch on airplane mode and open it again. The green "Ready offline" label means every game is saved on this device.'),
          installed ? h('p', null, h('b', null, 'Stuck? '), 'Press and hold the title at the top for a second: Train Day reloads. Saved games are kept.') : null,
          h('p', { class: 'muted small' }, 'Saved games and names stay on each device; the iPad and phone do not share them.'),
          location.protocol === 'file:' || installed ? null : h('div', { class: 'stack' },
            h('h3', { class: 'mt' }, 'Or keep a copy as one file'),
            h('p', null, 'The whole of Train Day as a single file you can keep. It opens in Chrome on Android and in any browser on a laptop. On an iPad the Files app shows it as a preview without running it, so use "Add to Home Screen" on the iPad.'),
            h('div', { class: 'row' },
              h('a', { class: 'btn', href: 'download/train-day.html', download: 'train-day.html' }, '⬇️ train-day.html'),
              h('a', { class: 'btn ghost', href: 'download/train-day.zip', download: 'train-day.zip' }, '⬇️ train-day.zip'))))),
      h('div', { class: 'row center mt' },
        h('a', { class: 'btn sun', href: '#/manual' }, '📖 Rule book: every game in one place')),
    );
    app.appendChild(h('div', null, resultsEl, restEl));

    const drawResults = (query) => {
      const q = String(query || '').trim();
      resultsEl.classList.toggle('hidden', !q);
      restEl.classList.toggle('hidden', !!q);
      TD.clear(resultsEl);
      if (!q) return;
      const found = searchGames(q);
      resultsEl.appendChild(h('p', { class: 'muted small sr-count' }, found.length
        ? (found.length === 1 ? '1 game. Tap it, or press Go.' : found.length + ' games. Tap one, or press Go for the first.')
        : 'No game matches "' + q + '". Try fewer letters, or a word like "cards", "maths" or "draw".'));
      const list = h('div', { class: 'sr-list' });
      found.forEach((e, i) => {
        const g = e.g;
        list.appendChild(h('button', { class: 'sr-row' + (i === 0 ? ' first' : ''), 'data-id': g.id,
          onclick: () => { searchQ.blur(); location.hash = '#/g/' + g.id; },
          onkeydown: (ev) => {
            if (ev.key === 'ArrowDown' && ev.currentTarget.nextSibling) { ev.preventDefault(); ev.currentTarget.nextSibling.focus(); }
            if (ev.key === 'ArrowUp') { ev.preventDefault(); (ev.currentTarget.previousSibling || searchQ).focus(); }
          } },
          h('span', { class: 'sr-icon', 'aria-hidden': 'true' }, g.icon || '🎲'),
          h('span', { class: 'sr-main' },
            h('span', { class: 'sr-title' }, g.title),
            h('span', { class: 'sr-sub' }, e.section + ' · 👥 ' + (g.players || '2–3') + (g.time ? ' · ⏱ ' + g.time : ''))),
          h('span', { class: 'sr-go', 'aria-hidden': 'true' }, '›')));
      });
      resultsEl.appendChild(list);
      if (!found.length) resultsEl.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn ghost', onclick: () => { searchQ.value = ''; searchInput(); } }, 'Show all games')));
      window.scrollTo(0, 0);
    };
    onSearch = drawResults;
    // Home always opens with an empty search, so Back from a game shows the whole list where you left it.
    searchQ.value = '';
    searchClear.classList.add('hidden');
  }

  function manual() {
    setTop('Rule book', 'manual');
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
              h('a', { class: 'btn ghost', href: '#/manual', onclick: (e) => { e.preventDefault(); const f = toc.closest('details'); if (f) f.open = true; scrollTo(toc); } }, '↑ Contents'),
              h('a', { class: 'btn ghost', href: '#/g/' + g.id }, 'Play'))),
          h('div', { class: 'row mb' },
            h('span', { class: 'chip' }, '👥 ' + (g.players || '2–3')),
            g.time ? h('span', { class: 'chip' }, '⏱ ' + g.time) : null,
            g.needs ? h('span', { class: 'chip' }, '✏️ ' + g.needs) : null,
            (g.skills || []).map((k) => TD.SKILLS[k] ? h('span', { class: 'skill' }, TD.SKILLS[k][0] + ' ' + TD.SKILLS[k][1]) : null)),
          h('div', { class: 'rules-body', html: rulesHtml(g) })));
      }
    }
    // On a phone the contents fold away (60 games in 10 groups is a screen and a half).
    const phone = innerWidth <= 520;
    const tocCard = phone ? h('details', { class: 'card mb manual-toc-card' }, h('summary', null, 'Contents: ' + TD.games.length + ' games'), toc)
      : h('div', { class: 'card mb manual-toc-card' }, toc);
    app.appendChild(h('div', { class: 'manual' },
      h('section', { class: 'hero' }, h('h1', null, '📖 Train Day rule book'),
        h('p', null, 'How to play every game, with pictures. To print it or save it as a PDF, use Share → Print on the iPad.')),
      tocCard, body));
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
        pill.textContent = '✓ Ready offline (' + TD.games.length + ' games saved on ' + deviceWord() + ')';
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
    const coach = TD.ask(g.coach || []), debrief = TD.ask(g.debrief || [], {}).concat((g.debrief || []).filter((x) => x && typeof x === 'object' && typeof x.when === 'function').map((x) => x.q)).filter((x, i, a) => x && a.indexOf(x) === i);
    if (coach.length) html += '<h3>🧢 Thinking cap questions</h3><ul>' + coach.map((q) => '<li>' + TD.esc(q) + '</li>').join('') + '</ul>';
    if (debrief.length) html += '<h3>💬 Talk about it afterwards</h3><ul>' + debrief.map((q) => '<li>' + TD.esc(q) + '</li>').join('') + '</ul>';
    return html;
  }

  // How to play: the game's name, its chips, "🧭 Show me how" when the game has a guided turn, then the rules.
  // Face to face, "↻ Turn" turns the drawer for the other side of the table.
  function showRules(g) {
    const guide = g.__guide;
    const inner = h('div', { class: 'rules-in', 'data-turn-card': '' });
    const panel = h('div', { class: 'rules-panel', onclick: (e) => { if (e.target === panel) panel.remove(); } }, inner);
    inner.append(
      h('div', { class: 'row between rules-head' },
        h('div', { class: 'rules-title' }, h('div', { class: 'muted small rules-k' }, 'How to play'), h('h2', null, (g.icon ? g.icon + ' ' : '') + g.title)),
        h('div', { class: 'row rules-acts' },
          TD.faceToFace() ? h('button', { class: 'btn ghost', 'aria-label': 'Turn for the other side', onclick: () => inner.classList.toggle('td-turned') }, '↻ Turn') : null,
          h('button', { class: 'btn ghost', onclick: () => panel.remove() }, 'Close'))),
      h('div', { class: 'row mb' },
        h('span', { class: 'chip' }, '👥 ' + (g.players || '2–3')),
        g.time ? h('span', { class: 'chip' }, '⏱ ' + g.time) : null,
        g.needs ? h('span', { class: 'chip' }, '✏️ ' + g.needs) : null),
      guide && typeof guide.run === 'function' ? h('div', { class: 'rules-guide' },
        h('button', { class: 'btn primary', onclick: () => { panel.remove(); document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove()); try { guide.run(); } catch (e) { console.error(e); } } }, TD.GUIDE_LABEL),
        h('span', { class: 'muted small' }, 'A guided turn: the glowing spot shows where to tap.')) : null,
      h('div', { class: 'rules-body', html: rulesHtml(g) }));
    document.body.appendChild(panel);
  }

  // ---------- start-of-game goal hint ----------
  // The first time a game's play screen appears in this app session, a light card shows the game's one-line goal
  // (TD.setGoal for this mode, game.goal, the rules' first <p class="goal">, the paragraph under "Goal", or the blurb)
  // with its picture. Taps on the board go through to the game ("It goes away when you play") and hide the card; a
  // tap on the card itself only closes it, so it never becomes a move nobody chose.
  // "Play screen": the first screen at mount (the setup card, or a game's own start card) has left the page.
  // It waits while a pass cover, rules, a game-over card, the Thinking cap or a "Show me how" card is up, while a
  // game runs its own guided round (TD.guiding(true), data-guided on the game's root, or the older hidden
  // <i class="td-guide"> marker), and while the root holds a menu ([data-menu]: level lists, galleries, maker forms).
  // It is skipped when a TD.guide runs (the guide teaches the goal by doing), when the game shows its own goal
  // (.dd-goal, .ff-goal, [data-own-goal]), when the game was entered with Continue, and when the setup already showed
  // the goal and the "First time?" card was offered.
  // Placement: TD.freeSpot, where it covers least of the board, buttons, the turn banner and status lines. Face to
  // face, a turned copy faces the far player in the top half and the other copy sits in the bottom half.
  const hinted = new Set();
  let hintStop = null;
  const goalOf = (g) => TD.goalText(g);
  // The card's picture: TD.setGoal's icon (an emoji or an SVG string), else the game's icon.
  const goalPic = (g) => {
    const pic = h('div', { class: 'td-hint-pic', 'aria-hidden': 'true' });
    const ic = TD.goalIcon ? TD.goalIcon(g) : (g.icon || '🎯');
    if (/^\s*<svg[\s>]/i.test(ic)) pic.innerHTML = ic; else pic.textContent = ic;
    return pic;
  };
  function goalHint(g, root) {
    if (hinted.has(g.id)) return;
    if (!goalOf(g)) return;
    const BLOCK = '.pass-cover, .celebrate, .rules-panel, .td-guide-offer, .td-coach';
    const guideLayer = () => document.querySelector('.td-guide:not([hidden])');
    const ownGuided = () => root.hasAttribute('data-guided') || !!root.querySelector('[data-guided], .td-guide[hidden]') || (TD.guiding && TD.guiding());
    const firstEl = () => root.querySelector('.setup') || [...root.children].find((x) => x.tagName !== 'STYLE' && x.tagName !== 'SCRIPT');
    let first = firstEl();
    const firstClass = first && first.className;
    let card = null, timer = 0, stopped = false, waited = 0, resumed = false, offerSeen = false;
    const setupGoal = !!root.querySelector('.setup-goal');
    // Continue on a resume card: the family is back in a position they know; no goal card over it.
    const onFirstClick = (e) => {
      const b = e.target && e.target.closest && e.target.closest('button, a');
      if (!b) return;
      if (b.matches('[data-continue]') || /^\W*(continue|keep playing|carry on|resume|finish)\b/i.test((b.textContent || '').trim())) resumed = true;
    };
    root.addEventListener('click', onFirstClick, true);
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
    const recheck = () => { if (document.querySelector('.td-guide-offer')) offerSeen = true; if (card && covered()) { hide(); later(500); } };
    const bodyObs = new MutationObserver(recheck);
    let watch = 0;
    const later = (ms) => { clearTimeout(timer); timer = setTimeout(tryShow, ms); };
    const stop = () => {
      if (stopped) return;
      stopped = true; clearTimeout(timer); clearInterval(watch); rootObs.disconnect(); bodyObs.disconnect(); hide();
      document.removeEventListener('pointerdown', onTouch, true);
      document.removeEventListener('keydown', onTouch, true);
      root.removeEventListener('click', onFirstClick, true);
      if (hintStop === stop) hintStop = null;
      if (TD.onGoal === onGoal) TD.onGoal = null;
    };
    const hide = () => {
      if (!card) return;
      // Gone at once: no fade, so it is never half-visible.
      const c = card; card = null;
      c.remove(); removeEventListener('resize', place);
    };
    const onGoal = (t) => {
      if (!card || !t) return;
      card.querySelectorAll('.td-hint p').forEach((p) => { p.textContent = t; });
      card.querySelectorAll('.td-hint-pic').forEach((p) => p.replaceWith(goalPic(g)));
    };
    function place() {
      if (!card) return;
      const W = innerWidth;
      const kids = [...card.children];
      const full = Math.min(460, W - 24);
      const head = document.querySelector('.topbar');
      const top0 = (head ? head.getBoundingClientRect().bottom : 0) + 10, bot0 = innerHeight - 10;
      const obs = TD.obstacles(root, [card]);
      // Height of a card at width w, normal or compact (no picture, no "tap" line).
      const hOf = (el, compact) => { el.classList.toggle('compact', !!compact); el.style.width = full + 'px'; return el.offsetHeight; };
      const spotFor = (el, compact, region, prefer) => { const ch = hOf(el, compact); return TD.freeSpot(full, ch, { region, prefer, obstacles: obs }); };
      const put = (el, sp) => { el.style.width = full + 'px'; el.style.left = Math.round(sp.x) + 'px'; el.style.top = Math.round(sp.y) + 'px'; };
      if (kids.length === 2) { // face to face: the far copy (turned) in the top half, the near copy in the bottom half
        const mid = (top0 + bot0) / 2;
        const tops = { top: top0, bottom: mid }, bots = { top: mid, bottom: bot0 };
        const fF = spotFor(kids[0], false, tops, 'top'), nF = spotFor(kids[1], false, bots, 'bottom');
        const fC = spotFor(kids[0], true, tops, 'top'), nC = spotFor(kids[1], true, bots, 'bottom');
        // Both copies the same size: compact for both if either needs it.
        const compact = (fF.cost + nF.cost) - (fC.cost + nC.cost) > 3000;
        hOf(kids[0], compact); hOf(kids[1], compact);
        put(kids[0], compact ? fC : fF); put(kids[1], compact ? nC : nF);
        return;
      }
      const f = spotFor(kids[0], false, null, 'bottom'), c = spotFor(kids[0], true, null, 'bottom');
      const compact = f.cost - c.cost > 3000;
      hOf(kids[0], compact);
      put(kids[0], compact ? c : f);
    }
    // Is the game's own screen what people see? (Not a pass cover or a game's own full-screen overlay.)
    const clear = () => {
      if (document.querySelector(BLOCK) || ownGuided() || root.querySelector('[data-menu]')) return false;
      const el = document.elementFromPoint(innerWidth / 2, innerHeight * 0.45);
      return !el || el === document.body || el === document.documentElement || app.contains(el);
    };
    function tryShow() {
      if (stopped || !root.isConnected) return stop();
      if (guideLayer()) { hinted.add(g.id); return stop(); }
      if (resumed || TD.resumed || root.querySelector('.dd-goal, .ff-goal, [data-own-goal]') || (offerSeen && setupGoal)) { hinted.add(g.id); return stop(); }
      if (!clear()) { waited += 500; return waited > 300000 ? stop() : later(500); }
      const text = goalOf(g);
      if (!text) return stop();
      hinted.add(g.id);
      const one = (far) => {
        const inEl = h('div', { class: 'td-hint-in' },
          goalPic(g),
          h('div', { class: 'td-hint-txt' },
            h('div', { class: 'td-hint-k' }, 'Goal'),
            h('p', null, text),
            h('div', { class: 'td-hint-tap' }, 'It goes away when you play')));
        // A tap on the card closes it and goes nowhere else.
        inEl.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); });
        inEl.addEventListener('pointerup', (e) => { e.stopPropagation(); if (card) card.style.opacity = '0'; setTimeout(stop, 800); });
        inEl.addEventListener('click', (e) => { e.stopPropagation(); e.preventDefault(); stop(); });
        return h('div', { class: 'td-hint' + (far ? ' far' : ''), role: far ? null : 'status', 'aria-hidden': far ? 'true' : null }, inEl);
      };
      card = h('div', { class: 'td-hint-wrap' }, TD.faceToFace() ? [one(true), one(false)] : one(false));
      document.body.appendChild(card);
      place();
      addEventListener('resize', place);
      TD.onGoal = onGoal;
      clearInterval(watch);
      watch = setInterval(() => { if (!card) clearInterval(watch); else recheck(); }, 400);
    }
    function onTouch(e) { if (e && e.target && e.target.closest && e.target.closest('.td-hint-in')) return; if (card) stop(); }
    document.addEventListener('pointerdown', onTouch, true);
    document.addEventListener('keydown', onTouch, true);
    bodyObs.observe(document.body, { childList: true });
    hintStop = stop;
    if (first) rootObs.observe(root, { childList: true, subtree: true });
    else later(700);
  }

  // ---------- screen stays on during a game ----------
  let wake = null;
  const wantWake = () => {
    if (!current || !navigator.wakeLock || document.visibilityState !== 'visible' || wake) return;
    navigator.wakeLock.request('screen').then((w) => { wake = w; w.addEventListener('release', () => { if (wake === w) wake = null; }); if (!current) dropWake(); }).catch(() => {});
  };
  const dropWake = () => { if (wake) { const w = wake; wake = null; w.release().catch(() => {}); } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wantWake(); });

  // The 🧢 button shows only once play has begun: a thinking question means nothing on a setup screen.
  let coachObs = null;
  function gamePage(id) {
    const g = TD.get(id);
    if (!g) { location.hash = '#/'; return; }
    current = g;
    TD.current = g;
    g.__guide = null; g.__goal = null; TD.resumed = false;
    lastGameId = g.id;
    setTop(g.title, 'game', g);
    const root = h('div', { class: 'game game-' + g.id });
    app.appendChild(root);
    const coachFit = () => coachBtn.classList.toggle('hidden', !!root.querySelector('.setup, .td-resume'));
    let cw = 0;
    coachObs = new MutationObserver(() => { cancelAnimationFrame(cw); cw = requestAnimationFrame(coachFit); });
    try {
      const c = g.mount(root, { showRules: () => showRules(g), home: () => (location.hash = '#/') });
      cleanup = typeof c === 'function' ? c : null;
      try { goalHint(g, root); } catch (e) { console.warn('goal hint', e); }
    } catch (e) {
      console.error(e);
      root.appendChild(h('div', { class: 'card' }, 'Something went wrong loading this game: ' + e.message));
    }
    coachFit();
    coachObs.observe(root, { childList: true, subtree: true });
    wantWake();
  }

  // Back to the home page or the rule book puts you where you were, with a short outline on the game you left.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const restore = (y, fromGame, sel) => {
    window.scrollTo(0, 0);
    if (!y && !fromGame) return;
    const go = () => {
      if (y) window.scrollTo(0, y);
      if (!fromGame || !lastGameId) return;
      const el = document.querySelector(sel(lastGameId));
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 60 || r.top > innerHeight) el.scrollIntoView({ block: 'center' });
      el.classList.add('was-here');
      setTimeout(() => el.classList.remove('was-here'), 1800);
    };
    requestAnimationFrame(() => requestAnimationFrame(go));
  };

  function route() {
    if (lastRoute === 'home') homeY = window.scrollY; else if (lastRoute === 'manual') manualY = window.scrollY;
    const cameFrom = lastRoute;
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    if (hintStop) hintStop();
    if (TD.guideCancel) TD.guideCancel();
    if (TD.guiding) TD.guiding(false);
    if (coachObs) { coachObs.disconnect(); coachObs = null; }
    document.querySelectorAll('.rules-panel, .pass-cover, .celebrate, .td-hint-wrap, .td-coach, .td-ask, .td-toast').forEach((n) => n.remove());
    current = null;
    TD.current = null;
    if (TD.faceToFace) TD.faceToFace(null);
    coachBtn.classList.add('hidden');
    TD.clear(app);
    trail.push(location.hash);
    if (trail.length > 50) trail.splice(0, trail.length - 50);
    const m = location.hash.match(/^#\/g\/([\w-]+)/);
    if (m) { lastRoute = 'game'; window.scrollTo(0, 0); gamePage(m[1]); }
    else {
      dropWake();
      if (location.hash === '#/manual') { lastRoute = 'manual'; manual(); restore(manualY, cameFrom === 'game', (id) => '#m-' + id); }
      else { lastRoute = 'home'; home(); restore(homeY, cameFrom === 'game', (id) => '.tile[data-id="' + id + '"]'); if (pendingUpdate) showUpdate(); }
    }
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
  rulesBtn.onclick = () => { if (current) showRules(current); else if (lastRoute === 'home') location.hash = '#/manual'; };
  coachBtn.onclick = () => TD.coach(current);
  // iOS Safari shows :active on touch only when a touchstart listener exists.
  document.addEventListener('touchstart', () => {}, { passive: true });
  // Installed on the iPad there is no reload button: a long press on the title reloads.
  if (standalone()) {
    let lp = 0;
    topTitle.addEventListener('pointerdown', () => { clearTimeout(lp); lp = setTimeout(() => location.reload(), 800); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => topTitle.addEventListener(ev, () => clearTimeout(lp)));
  }
  // Sound: off until someone turns it on (a quiet carriage); the choice is remembered on this device.
  // td-fx.js adds TD.sound (soft sounds made in code); its per-session quiet mode is not used: the saved choice is.
  // TD.beep's old sounds map to the same soft sounds, at one volume.
  if (TD.sound) { TD.sound.QUIET_CARRIAGE = false; if (TD.sound.applyToBeep) TD.sound.applyToBeep(); }
  const paintSound = () => {
    soundBtn.textContent = '';
    if (TD.icon) soundBtn.append(TD.icon(TD.muted() ? 'sound-off' : 'sound-on', { size: 22 }));
    else soundBtn.textContent = TD.muted() ? '🔇' : '🔊';
    soundBtn.setAttribute('aria-pressed', String(!TD.muted()));
    soundBtn.title = TD.muted() ? 'Sound is off' : 'Sound is on';
  };
  // Turning sound on plays a chime inside the tap: it confirms the choice and unlocks audio on the iPad.
  soundBtn.onclick = () => {
    const on = TD.muted();
    if (TD.sound && TD.sound.setOn) { TD.sound.setOn(on); if (on) TD.sound('chime'); } else TD.store.set('muted', !on);
    paintSound();
  };
  paintSound();

  // ---------- updates ----------
  // When a new version has taken over, offer a one-tap reload. During a game the bar waits for the home page or for
  // the game-over card, so nobody taps "Update now" in the middle of a move.
  let pendingUpdate = false;
  function showUpdate() {
    pendingUpdate = false;
    if (document.querySelector('.td-update')) return;
    const bar = TD.h('div', { class: 'td-update', role: 'status' },
      TD.h('span', null, '✨ A new version of Train Day is ready. Saved games are kept.'),
      TD.h('button', { class: 'btn sun', onclick: () => location.reload() }, 'Update now'),
      TD.h('button', { class: 'btn ghost', onclick: () => bar.remove() }, 'Later'));
    document.body.appendChild(bar);
  }
  TD.showUpdate = showUpdate;
  window.addEventListener('td:gameover', () => { if (pendingUpdate) showUpdate(); });

  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    // Updates: check whenever the app comes back to the screen (and every 30 minutes). Saved games live in
    // localStorage, so they survive the reload.
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const check = () => { if (navigator.onLine !== false) reg.update().catch(() => {}); };
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      setInterval(check, 30 * 60 * 1000);
    }).catch((e) => console.warn('SW register failed', e));
    let hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) { hadController = true; return; } // first install, nothing to update
      if (current && !document.querySelector('.celebrate.td-over')) { pendingUpdate = true; return; }
      showUpdate();
    });
  }
})();
