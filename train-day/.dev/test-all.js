// .dev/test-all.js — full test suite for Train Day. Run from the train-day folder:
//   python3 -m http.server 9131 &   (once)
//   NODE_PATH=$(npm root -g) node .dev/test-all.js [outDir]
// Checks: every game's registry fields and design-principle fields, rules format (Goal and How to win paragraphs:
// warnings only), every game sits in a home-page section, loads at three sizes with no errors and no sideways
// scrolling, Start works, rules drawer opens, rule book renders, the shared helpers (TD.guide, goal hint, tally)
// work, offline reload works, single-file copy works. Draggable pieces take a real touch tap. The shared covers and
// cards (pass cover arming, goal card, end card, offer guide, Thinking cap, timer, scroll memory) behave.
// Exits 1 on any failure. Screenshots go to outDir (default /tmp/td-test).
const pw = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.env.TD_BASE || 'http://localhost:9131/';
const OUT = process.argv[2] || '/tmp/td-test';
fs.mkdirSync(OUT, { recursive: true });
const SIZES = [['ipad', 820, 1180], ['ipadland', 1180, 820], ['phone', 390, 844]];
const SKILLS = ['strategy', 'logic', 'numbers', 'observation', 'creativity', 'words', 'teamwork'];
const fails = [];
const warn = [];
const fail = (id, msg) => fails.push(`${id}: ${msg}`);

(async () => {
  // TD_BROWSER=webkit runs the suite in WebKit (Safari's engine, as on the iPad); default Chromium.
  const browser = process.env.TD_BROWSER === 'webkit' ? await pw.webkit.launch() : await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/local/bin/chromium' });

  // 1. registry + principles
  const ctx0 = await browser.newContext({ viewport: { width: 820, height: 1180 } });
  const p0 = await ctx0.newPage();
  const errs0 = [];
  p0.on('pageerror', (e) => errs0.push(e.message));
  await p0.goto(BASE + 'index.html');
  await p0.waitForTimeout(500);
  const games = await p0.evaluate(() => TD.games.map((g) => ({
    id: g.id, title: g.title, icon: g.icon, kind: g.kind, players: g.players, time: g.time, blurb: g.blurb,
    rulesLen: (g.rules || '').length, rulesSvg: /<svg/i.test(g.rules || ''), makeIt: /make it yours/i.test(g.rules || ''),
    skills: g.skills || [], coach: (g.coach || []).length, debrief: (g.debrief || []).length,
    goal: (() => { const t = document.createElement('template'); t.innerHTML = g.rules || ''; return !!t.content.querySelector('p.goal'); })(),
    win: (() => { const t = document.createElement('template'); t.innerHTML = g.rules || ''; return !!t.content.querySelector('p.win'); })(),
  })));
  // shared helpers other code relies on
  const api = await p0.evaluate(() => ['guide', 'offerGuide', 'guideSeen', 'guideCancel', 'gameOver', 'tally', 'tallyText', 'passTo', 'playerSetup',
    'faceToFace', 'freeSpot', 'obstacles', 'boardRect', 'confirmTap', 'takeBack', 'resumeCard', 'reveal', 'timer', 'coach', 'setGoal', 'goalText',
    'setGuide', 'guiding', 'keyboard', 'seatingSeg', 'nameSeg', 'headStart', 'helpToggle', 'madeBy', 'turnable', 'farRow', 'seats', 'endRow',
    'plural', 'list', 'ask', 'onWhite', 'scorebar', 'timerBell']
    .filter((k) => typeof TD[k] !== 'function'));
  if (api.length) fail('core', 'missing TD.' + api.join(', TD.'));
  const TD_MADE_OK = await p0.evaluate(() => !!(TD.made && typeof TD.made.list === 'function' && typeof TD.made.open === 'function'));
  // home page: every game in exactly one named section (none left in "More"), section names as in app.js
  const home = await p0.evaluate(() => ({
    sections: [...document.querySelectorAll('.section-title')].map((x) => x.firstChild.textContent),
    tiles: [...document.querySelectorAll('.tiles .tile')].length,
  }));
  for (const s of ['Make and invent', 'Word games', 'Classics', 'Maths games']) if (!home.sections.includes(s)) fail('home', 'no section "' + s + '"');
  if (home.sections.includes('More')) fail('home', 'some games are in no section (they show under "More")');
  if (home.tiles !== games.length) fail('home', `${home.tiles} tiles for ${games.length} games`);
  const ONLY = (process.env.TD_ONLY || '').split(',').filter(Boolean);
  const files = await p0.evaluate(() => (window.TD_FILES || []).filter((f) => f.startsWith('games/')).length);
  if (errs0.length) fail('home', 'page errors: ' + errs0.join(' | '));
  if (games.length !== files) fail('registry', `${games.length} games registered but ${files} game files`);
  const ids = new Set();
  for (const g of games) {
    if (ids.has(g.id)) fail(g.id, 'duplicate id'); ids.add(g.id);
    for (const k of ['title', 'icon', 'kind', 'players', 'time', 'blurb']) if (!g[k]) fail(g.id, 'missing ' + k);
    if (!['board', 'table'].includes(g.kind)) fail(g.id, 'bad kind ' + g.kind);
    if (g.rulesLen < 800) fail(g.id, 'rules too short (' + g.rulesLen + ')');
    if (!g.rulesSvg) fail(g.id, 'rules have no diagram');
    if (!g.makeIt) fail(g.id, 'rules missing "Make it yours"');
    if (!g.skills.length || g.skills.some((s) => !SKILLS.includes(s))) fail(g.id, 'bad skills ' + JSON.stringify(g.skills));
    if (g.coach < 3) fail(g.id, 'coach questions: ' + g.coach);
    if (g.debrief < 3) fail(g.id, 'debrief questions: ' + g.debrief);
  }
  const noGoal = games.filter((g) => !g.goal).map((g) => g.id), noWin = games.filter((g) => !g.win).map((g) => g.id);
  if (noGoal.length) warn.push(`rules without <p class="goal"> (${noGoal.length}): ${noGoal.join(' ')}`);
  if (noWin.length) warn.push(`rules without <p class="win"> (${noWin.length}): ${noWin.join(' ')}`);
  // hooks scan: look for reward-loop phrasing, not for the nouns. Real coins on the table ("play with coins",
  // "a coin triangle") and doors in a story ("unlock the door") are fine; "earn coins", "streak", "unlock levels" are not.
  const HOOKS = [
    /\b(earn|earns|earned|earning|win|wins|won|collect|collects|collected|spend|spends|bonus|free|daily)\s+(\d+\s+|more\s+|extra\s+|bonus\s+)?(coins?|gems?|tokens?)\b/i,
    /\b(coins?|gems?|tokens?)\s+(earned|collected|balance|rewards?|bonus|shop|store|to spend)\b/i,
    /\bstreaks?\b/i,
    /\bdaily\s+(rewards?|bonus(es)?|challenges?|login|spins?|chests?)\b/i,
    /\bunlock(s|ed|ing)?\s+(a\s+|the\s+next\s+|new\s+|more\s+|all\s+|your\s+)?(levels?|games?|modes?|rewards?|items?|characters?|skins?|worlds?|stages?|badges?|prizes?)\b/i,
    /\bunlockables?\b/i,
    /\b(loot|prize|mystery|reward)\s+(box|boxes|chest|chests)\b/i,
    /\bleaderboards?\b/i,
  ];
  if (!TD_MADE_OK) fail('core', 'TD.made helpers missing');
  // Only words people read: string literals, not identifiers (a variable called "streak" is fine).
  const LIT = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g;
  for (const f of fs.readdirSync('games')) {
    const src = fs.readFileSync(path.join('games', f), 'utf8');
    const code = (src.replace(/^\s*\/\/.*$/gm, '').match(LIT) || []).join('\n');
    const hit = HOOKS.map((re) => code.match(re)).find(Boolean);
    if (hit) warn.push(`${f}: "${hit[0]}" — check it is not a hook`);
    if (!/TD\.gameOver\(/.test(src)) warn.push(`${f}: never calls TD.gameOver`);
  }
  await ctx0.close();
  if (ONLY.length) games.splice(0, games.length, ...games.filter((g) => ONLY.includes(g.id)));

  // 2. each game at each size
  const DRAG = ['checkers', 'chess', 'halma', 'loa', 'morris', 'productfour', 'seabattle', 'surakarta', 'tablut', 'tigers', 'tinytown', 'turtlecode', 'wordbuilder'];
  const touchOk = [];
  for (const [sz, w, h] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true });
    for (const g of games) {
      const p = await ctx.newPage();
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
      await p.goto(BASE + 'index.html#/g/' + g.id);
      await p.waitForFunction((id) => window.TD && TD.current && TD.current.id === id, g.id, { timeout: 15000 })
        .catch(() => fail(g.id, sz + ': game page never opened'));
      await p.waitForTimeout(250);
      const start = await p.$('main button.btn.primary.big');
      if (start) { await start.click().catch(() => {}); await p.waitForTimeout(350); }
      // dismiss pass covers so we see the game
      // (the cover's button takes taps 600 ms after it appears, so a quick double tap can't reveal a secret)
      for (let i = 0; i < 2; i++) { const c = await p.$('.pass-cover button'); if (c) { await p.waitForTimeout(650); await c.click(); await p.waitForTimeout(150); } }
      // Draggable pieces: a real touch tap (not a mouse click) must still reach the piece as a click.
      if (sz === 'ipad' && DRAG.includes(g.id)) {
        // (the "First time?" card and the goal card are closed first: they may sit over a piece tray; the goal card
        // comes about 700 ms after Start, and a tap on it is swallowed by design)
        await p.waitForTimeout(900);
        await p.evaluate(() => document.querySelectorAll('.td-guide-offer, .td-hint-wrap').forEach((n) => n.remove()));
        const spot = await p.evaluate(() => {
          // the near player's pieces (the last ones in the page) are the ones the first mover can tap
          const el = [...document.querySelectorAll('main [data-td-drag]')].reverse().find((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && getComputedStyle(e).visibility !== 'hidden'; });
          if (!el) return null;
          el.scrollIntoView({ block: 'center' });
          // The tap counts when it arrives as a click on the piece, or when the game answers it (the page changes:
          // some games act on the drag helper's own tap, or redraw the piece on pointerup).
          window.__tdTap = 0;
          // a click on the piece, or a click at the piece's real position (not Draggable's synthetic one at 0, 0)
          const onClick = (e) => { const r = el.getBoundingClientRect(); if (el.contains(e.target) || e.target.contains(el) || (e.clientX >= r.left - 2 && e.clientX <= r.right + 2 && e.clientY >= r.top - 2 && e.clientY <= r.bottom + 2)) window.__tdTap++; };
          document.addEventListener('click', onClick, { capture: true });
          setTimeout(() => { const mo = new MutationObserver(() => { window.__tdTap++; mo.disconnect(); }); mo.observe(document.querySelector('main'), { subtree: true, childList: true, attributes: true, characterData: true }); window.__tdMo = mo; }, 300);
          const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        });
        await p.waitForTimeout(350);
        if (!spot) warn.push(`${g.id}: no draggable piece on screen after Start (touch tap not checked)`);
        else {
          await p.touchscreen.tap(spot.x, spot.y); await p.waitForTimeout(250);
          if (!(await p.evaluate(() => window.__tdTap))) fail(g.id, 'a touch tap on a draggable piece did not arrive as a click');
          else touchOk.push(g.id);
        }
      }
      const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (over > 2) fail(g.id, `${sz}: page scrolls sideways by ${over}px`);
      // The end card adds no scroll: after TD.gameOver and Done the page is no taller than before (0 at 820×1180).
      if (sz === 'ipad') {
        const sc = await p.evaluate(async () => {
          const tall = () => document.documentElement.scrollHeight - innerHeight;
          const before = tall();
          TD.gameOver({ title: 'Test' });
          await new Promise((r) => setTimeout(r, 120));
          const d = document.querySelector('.celebrate.td-over .celebrate-in .btn.big'); if (d) d.click();
          await new Promise((r) => setTimeout(r, 120));
          return { before, after: tall() };
        });
        if (sc.after > 0 && sc.after > sc.before) fail(g.id, `end card left the page ${sc.after}px taller than the screen (was ${sc.before})`);
        else if (sc.after > 0) warn.push(`${g.id}: page is ${sc.after}px taller than 820×1180 (not caused by the end card)`);
      }
      if (sz === 'ipad') {
        await p.click('#rules-btn', { timeout: 5000 }).catch((e) => fail(g.id, 'rules button not clickable: ' + e.message.split('\n')[0]));
        await p.waitForTimeout(150);
        const ok = await p.$('.rules-panel .rules-body');
        if (!ok) fail(g.id, 'rules drawer did not open');
      }
      await p.screenshot({ path: path.join(OUT, `${g.id}-${sz}.png`) });
      if (errs.length) fail(g.id, `${sz}: ` + errs.slice(0, 3).join(' | '));
      await p.close();
    }
    await ctx.close();
  }

  // 3. rule book
  {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 } });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(BASE + 'index.html#/manual'); await p.waitForTimeout(400);
    const n = await p.$$eval('.manual-game', (a) => a.length);
    if (!ONLY.length && n !== games.length) fail('manual', `rule book shows ${n} of ${games.length} games`);
    if (errs.length) fail('manual', errs.join(' | '));
    await ctx.close();
  }

  // 3b. platform: start-of-game goal hint, today's tally, guide cleanup on leaving a game
  if (!ONLY.length || ONLY.includes('platform')) {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(BASE + 'index.html');
    await p.evaluate(() => { localStorage.setItem('td:guide:dots', 'true'); localStorage.setItem('td:guide:hex', 'true'); });
    await p.goto(BASE + 'index.html#/g/dots'); await p.waitForTimeout(400);
    const goal = await p.evaluate(() => { const t = document.createElement('template'); t.innerHTML = TD.get('dots').rules; return (t.content.querySelector('p.goal') || {}).textContent || ''; });
    if (await p.$('.td-hint')) fail('platform', 'goal hint shows on the setup screen');
    await p.click('main button.btn.primary.big'); await p.waitForTimeout(1300);
    const hint = await p.$eval('.td-hint p', (x) => x.textContent).catch(() => null);
    if (!hint) fail('platform', 'goal hint did not appear after Start (dots)');
    else if (goal && hint.trim() !== goal.replace(/\s+/g, ' ').trim()) fail('platform', 'goal hint text: ' + hint);
    await p.mouse.click(410, 700); await p.waitForTimeout(400);
    if (await p.$('.td-hint')) fail('platform', 'goal hint stayed after a tap');
    // once per game per session
    await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(200);
    await p.evaluate(() => { location.hash = '#/g/dots'; }); await p.waitForTimeout(300);
    const again = await p.$('main button.btn.primary.big'); if (again) { await again.click(); await p.waitForTimeout(1300); }
    if (await p.$('.td-hint')) fail('platform', 'goal hint showed twice in one session');
    // tally: only with a winner key; a replaced card takes back its win
    const t = await p.evaluate(() => {
      const ps = [{ name: 'Shakti', color: TD.COLORS[0] }, { name: 'Appa', color: TD.COLORS[1] }];
      const txt = () => { const e = document.querySelector('.td-over .td-tally'); return e ? e.getAttribute('aria-label') : ''; };
      const out = [];
      TD.gameOver({ title: 'x' }); out.push(txt()); document.querySelector('.td-over').remove();
      TD.gameOver({ title: 'x', winner: ps[0], players: ps }); out.push(txt());
      TD.gameOver({ title: 'x', winner: ps[1], players: ps }); out.push(txt()); // replaces the card
      document.querySelector('.td-over').remove();
      TD.gameOver({ title: 'x', winner: 'Appa' }); out.push(txt()); document.querySelector('.td-over').remove();
      TD.gameOver({ title: 'x', winner: null }); out.push(txt()); document.querySelector('.td-over').remove();
      return out;
    });
    const want = ['', 'Today: Shakti 1 · Appa 0', 'Today: Shakti 0 · Appa 1', 'Today: Shakti 0 · Appa 2', 'Today: Shakti 0 · Appa 2'];
    if (JSON.stringify(t) !== JSON.stringify(want)) fail('platform', 'tally: ' + JSON.stringify(t));
    // end card: Play again, the draw and co-op wording, no 🎉 for a draw
    const end = await p.evaluate(() => {
      const ps = [{ name: 'Shakti', color: TD.COLORS[0] }, { name: 'Appa', color: TD.COLORS[1] }];
      const o = {};
      TD.gameOver({ title: 'x', winner: ps[0], players: ps, again: () => { o.again = true; } });
      const c = document.querySelector('.td-over');
      o.emojiWin = c.querySelector('.celebrate-emoji').textContent;
      o.buttons = c.querySelectorAll('.celebrate-in button').length;
      o.last = [...c.querySelectorAll('.celebrate-in button')].pop().textContent;
      c.querySelector('.td-again').click();
      o.goneAfterAgain = !document.querySelector('.td-over');
      TD.gameOver({ title: 'x', winner: null, players: ps });
      o.emojiDraw = document.querySelector('.td-over .celebrate-emoji').textContent; document.querySelector('.td-over').remove();
      TD.gameOver({ title: 'x' });
      o.coopKick = /winner and loser/.test(document.querySelector('.td-over').textContent); document.querySelector('.td-over').remove();
      return o;
    });
    if (!end.again || !end.goneAfterAgain) fail('platform', 'Play again did not run opts.again: ' + JSON.stringify(end));
    if (end.emojiWin !== '🎉' || end.emojiDraw !== '🤝') fail('platform', 'end-card emoji ' + end.emojiWin + ' / ' + end.emojiDraw);
    if (end.buttons !== 1 || !/Done/.test(end.last)) fail('platform', 'end card: Done must be its only <button> (' + end.buttons + ')');
    if (end.coopKick) fail('platform', 'a co-op end card says "winner and loser"');
    // pass cover: a tap that lands in its first 600 ms does not open it; a later tap does
    const pc = await p.evaluate(() => { window.__pc = 0; TD.passTo({ name: 'Appa', color: TD.COLORS[1] }).then(() => { window.__pc = 1; });
      const r = document.querySelector('.pass-cover button').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await p.touchscreen.tap(pc.x, pc.y); await p.waitForTimeout(150);
    if (await p.evaluate(() => window.__pc)) fail('platform', 'pass cover opened on a tap in its first 600 ms');
    await p.waitForTimeout(600); await p.touchscreen.tap(pc.x, pc.y); await p.waitForTimeout(200);
    if (!(await p.evaluate(() => window.__pc))) fail('platform', 'pass cover did not open on a tap after 600 ms');
    // offerGuide stores its run for "Show me how" in How to play
    const og = await p.evaluate(() => { const run = () => { window.__og = 1; }; TD.offerGuide('zz-store', run); const ok = TD.current && TD.current.__guide && TD.current.__guide.run === run; document.querySelectorAll('.td-guide-offer').forEach((n) => n.remove()); return ok; });
    if (!og) fail('platform', 'offerGuide did not store its run');
    await p.click('#rules-btn'); await p.waitForTimeout(150);
    const sm = await p.$('.rules-panel .rules-guide .btn.primary');
    if (!sm) fail('platform', 'How to play has no "Show me how" button');
    else { await sm.click(); await p.waitForTimeout(100); if (!(await p.evaluate(() => window.__og)) || await p.$('.rules-panel')) fail('platform', '"Show me how" in How to play did not close the drawer and run the guide'); }
    // Thinking cap docks under the header and keeps the board in view
    const cap = await p.evaluate(() => { TD.coach(TD.current); const c = document.querySelector('.td-coach'); const t = document.querySelector('.topbar').getBoundingClientRect(); const r = c && c.getBoundingClientRect(); const out = r && { top: r.top, head: t.bottom, h: r.height }; TD.coach(TD.current); return { out, gone: !document.querySelector('.td-coach') }; });
    if (!cap.out || cap.out.top < cap.out.head || cap.out.h > 480) fail('platform', 'Thinking cap is not docked under the header: ' + JSON.stringify(cap));
    if (!cap.gone) fail('platform', 'Thinking cap did not close on a second tap of 🧢');
    // timer: ends with a message, and pauses under How to play
    const tm = await p.evaluate(async () => {
      const t = TD.timer({ seconds: 1, label: 'Test', doneText: 'Pencils down' }); document.querySelector('main .game').prepend(t); t.start();
      await new Promise((r) => setTimeout(r, 1700));
      const o = { msg: t.querySelector('.timer-msg').textContent, over: t.classList.contains('over') };
      const t2 = TD.timer({ seconds: 30, label: 'T2' }); document.querySelector('main .game').prepend(t2); t2.start();
      document.querySelector('#rules-btn').click(); await new Promise((r) => setTimeout(r, 1300));
      o.pausedUnderRules = !t2.running(); const l1 = t2.left();
      document.querySelector('.rules-panel').remove(); await new Promise((r) => setTimeout(r, 400));
      o.resumed = t2.running(); o.kept = l1 >= 29;
      t.remove(); t2.cleanup && t2.cleanup(); t2.remove();
      return o;
    });
    if (!/Pencils down/.test(tm.msg) || !tm.over) fail('platform', 'timer end: ' + JSON.stringify(tm));
    if (!tm.pausedUnderRules || !tm.resumed || !tm.kept) fail('platform', 'timer pause under How to play: ' + JSON.stringify(tm));
    // home keeps its scroll and marks the game you left
    await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(400);
    await p.evaluate(() => window.scrollTo(0, 1600)); await p.waitForTimeout(100);
    const y0 = await p.evaluate(() => window.scrollY);
    await p.evaluate(() => { location.hash = '#/g/dots'; }); await p.waitForTimeout(400);
    await p.click('#back-btn'); await p.waitForTimeout(600);
    const back = await p.evaluate(() => ({ y: window.scrollY, mark: !!document.querySelector('.tile.was-here') }));
    if (Math.abs(back.y - y0) > 300 && !back.mark) fail('platform', 'home did not keep its scroll: ' + y0 + ' → ' + back.y);
    if (!back.mark) fail('platform', 'home did not outline the game you left');
    await p.evaluate(() => { location.hash = '#/g/dots'; }); await p.waitForTimeout(400);
    // a guide left running does not follow the family to another page
    await p.evaluate(() => { TD.guide([{ target: 'main', text: 'x' }]); TD.offerGuide('zz-test', () => {}); });
    await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(300);
    if (await p.$('.td-guide, .td-guide-offer')) fail('platform', 'guide or offer card stayed after leaving the game');
    if (errs.length) fail('platform', errs.join(' | '));
    await ctx.close();
  }

  // 4. offline: load once, go offline, reload, open a game
  {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 } });
    const p = await ctx.newPage();
    await p.goto(BASE);
    // A busy server can make the first install slow: wait up to 90 s, then reload once and wait again.
    const ready = () => p.waitForFunction(() => /Ready offline/.test(document.querySelector('.offline-pill')?.textContent || ''), null, { timeout: 90000 }).then(() => true, () => false);
    let ok = await ready();
    if (!ok) { await p.reload().catch(() => {}); ok = await ready(); }
    if (!ok) fail('offline', 'never showed "Ready offline"');
    await ctx.setOffline(true);
    // Playwright's WebKit can't reload a service-worker page while offline ("internal error"): there the offline
    // reload is skipped and reported; Chromium runs it in full.
    const reloaded = await p.reload().then(() => true, (e) => { if (process.env.TD_BROWSER === 'webkit') { console.log('  note: offline reload not supported in Playwright WebKit; checked in Chromium'); return false; } throw e; });
    if (reloaded) {
      await p.waitForTimeout(800);
      const n = await p.evaluate(() => (window.TD ? TD.games.length : 0));
      if (!ONLY.length && n !== games.length) fail('offline', `offline reload shows ${n} games`);
    }
    await p.goto(BASE + '#/g/chess').catch(() => {}); await p.waitForTimeout(400);
    await ctx.close();
  }

  // 5. single-file copy
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file://' + path.resolve('download/train-day.html')); await p.waitForTimeout(600);
    const n = await p.evaluate(() => (window.TD ? TD.games.length : 0));
    if (!ONLY.length && n !== games.length) fail('single-file', `shows ${n} games`);
    if (errs.length) fail('single-file', errs.join(' | '));
    await ctx.close();
  }

  await browser.close();
  console.log(`games: ${games.length}`);
  if (warn.length) console.log('WARNINGS\n  ' + warn.join('\n  '));
  if (fails.length) { console.log('FAILURES (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exit(1); }
  if (touchOk.length) console.log('touch tap reached the piece in: ' + touchOk.join(' '));
  console.log('ALL PASSED');
})();
