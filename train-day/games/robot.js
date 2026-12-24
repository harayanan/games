// games/robot.js — Robot Parent: unplugged coding. The Coder writes a program; the Robots do exactly what it says.
TD.register({
  id: 'robot',
  title: 'Robot Parent',
  icon: '🤖',
  kind: 'table',
  players: '2–3',
  time: '20 min',
  needs: 'pencil and paper',
  blurb: 'Write a program on paper. The robots do exactly what it says, nothing more.',
  skills: ['logic', 'words', 'teamwork'],
  coach: [
    'Where does the Robot start, and which way is it facing?',
    'Read your program out loud. Pretend you are the Robot. Does it work?',
    'Which part repeats? Could a REPEAT make the program shorter?',
    'After this turn, which way is the Robot facing now?',
    'Is there any word a Robot could understand in two ways?',
    'In the bug hunt: which line did the Robot first go wrong on? Is the bug there, or one line before?',
  ],
  debrief: [
    'Which bug was the funniest? What caused it?',
    'Which kind of bug came up most? What would catch it before the Robots run?',
    'Was it harder to be the Coder or the Robot? Why?',
    'How could a REPEAT have made one of the programs shorter?',
    'Where do real computers follow instructions like this?',
  ],
  rules: `
    <h3>Goal</h3>
    <p class="goal">Write a list of steps so the Robots make a secret picture.</p>
    <h3>What you need</h3>
    <p>A pencil and paper each. Sometimes coins, cards or paper to fold.</p>
    <p>One player is the <b>Coder</b>. Everyone else is a <b>Robot</b>. Take turns.</p>
    <h3>On your turn</h3>
    <ol>
      <li>Robots look away. The Coder taps to see the secret target. It hides after a few seconds. Press and hold the card to peek.</li>
      <li>The Coder writes a <b>program</b>: one step on each line.</li>
      <li>The Coder hands it over and stays quiet. No pointing.</li>
      <li>Robots read each line out loud and do just that.</li>
      <li>Show the target. Does it match? If not, go on a <b>bug hunt</b>.</li>
    </ol>
    <h3>How to win</h3>
    <p class="win">The Coder gets stars: 3 if it works first time, 2 after a fix, 1 for a try. Everyone has the same number of turns as Coder. Most stars wins.</p>
    <h3>Example</h3>
    <div class="rd-robot">
      <svg viewBox="0 0 340 164" role="img" aria-label="A program and the square it draws">
        <rect x="6" y="8" width="160" height="150" rx="10" fill="#fffdf6" stroke="#e4dccd" stroke-width="2"/>
        <g font-family="ui-monospace, Menlo, Consolas, monospace" font-size="11.5" font-weight="700" fill="#23303a">
          <text x="16" y="32">1 PEN DOWN</text>
          <text x="16" y="54">2 REPEAT 4 TIMES [</text>
          <text x="16" y="76">3 <tspan fill="#2a9d8f">  DRAW LINE 3 cm</tspan></text>
          <text x="16" y="98">4 <tspan fill="#2a9d8f">  TURN RIGHT</tspan></text>
          <text x="16" y="120">5 ]</text>
          <text x="16" y="142">6 PEN UP</text>
        </g>
        <path d="M172 82 H196" stroke="#66707a" stroke-width="3" marker-end="url(#rdr-ar)"/>
        <rect x="206" y="8" width="128" height="150" rx="10" fill="#fff" stroke="#d6e4ea" stroke-width="2"/>
        <g stroke="#e6eff2" stroke-width="1">${[26, 46, 66, 86, 106, 126, 146].map((y) => `<line x1="210" y1="${y}" x2="330" y2="${y}"/>`).join('')}${[226, 246, 266, 286, 306].map((x) => `<line x1="${x}" y1="12" x2="${x}" y2="154"/>`).join('')}</g>
        <path d="M236 116 V56 H296 V116 Z" fill="none" stroke="#23303a" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="236" cy="116" r="6" fill="#e4572e"/>
        <text x="216" y="150" font-size="10" font-weight="700" fill="#e4572e">start, facing up</text>
        <g font-size="11" font-weight="800" fill="#7b5ea7"><text x="224" y="90">1</text><text x="262" y="50">2</text><text x="302" y="90">3</text><text x="262" y="130">4</text></g>
        <defs><marker id="rdr-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#66707a"/></marker></defs>
      </svg>
    </div>
    <p>This program draws a square. The lines inside <b>REPEAT 4 TIMES [ … ]</b> happen four times.</p>
    <p><b>A bug:</b> leave out line 4. The Robot never turns. It draws one long line.</p>
    <hr>
    <h3>Robot rules</h3>
    <ul>
      <li>Start in the middle of the page. The pencil points to the top.</li>
      <li>Do just what is written, one line at a time.</li>
      <li>Don’t guess what the Coder meant.</li>
      <li>A line makes no sense? Say “Does not compute” and skip it.</li>
      <li>Something left out, like how long? The Robot chooses. It may be silly.</li>
    </ul>
    <h3>Bug hunt</h3>
    <ol>
      <li>Robots start again on a clean space. Do one line, then wait.</li>
      <li>The Coder says “Stop!” at the first line that goes wrong.</li>
      <li>Circle that line. Tap what kind of bug it is.</li>
      <li>Fix the line. Then run the fixed program.</li>
    </ol>
    <p>Kinds of bug: a wrong number, a wrong turn, a missing line, the wrong order, or a line you can read two ways. The score card counts them. Which kind do you make most?</p>
    <h3>Setting up</h3>
    <p>Type the names. The first player is the first Coder. Pick a level. New to it? Choose <b>Plain English allowed</b>. For a harder game, choose <b>Commands only</b>.</p>
    <h3>Tips</h3>
    <ul>
      <li>Coders: read your program as if you were the Robot.</li>
      <li>Say how long each line is. Say which way to turn.</li>
      <li>Swap often. Being the Robot shows you which steps are clear.</li>
    </ul>
    <h3>Playing an adult vs a child</h3>
    <p>Choose <b>Mixed</b>. The first player may write plain English. Grown-ups use commands only.</p>
    <p>Or give grown-ups 2 minutes to write and the child 6. Watch the clock by eye.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Invent a new command, like JUMP or SPIN. Agree what it means first.</li>
      <li>Make your own target. One player draws a secret picture for the Coder.</li>
    </ul>
    <h3>Fun fact</h3>
    <p>Computers are like your Robots. They do each step exactly, even a wrong one.</p>
    <p>People called faults in machines “bugs” long before computers.</p>`,

  mount(root) {
    // Round 4: a guided first turn, offered once. "👀 Show me how" on the setup screen plays it again.
    // tour.start(steps, next) on the first play screen; tour.part(key, steps, next) on a later screen continues it.
    const tour = (function (id) {
      let card = null, more = null, want = false, offered = false;
      const away = (e) => { if (card && !card.contains(e.target)) drop(); };
      function drop() { if (card) card.remove(); card = null; document.removeEventListener('pointerdown', away, true); }
      function go(steps, next) {
        drop(); more = next || null;
        TD.guide(steps, { id }).then((ok) => { if (!ok) more = null; });
      }
      return {
        start(steps, next) {
          if (want) { want = false; offered = true; setTimeout(() => go(steps, next), 350); return; }
          if (offered || TD.guideSeen(id)) return;
          offered = true;
          card = TD.offerGuide(id, () => go(steps, next)) || null;
          if (card) setTimeout(() => document.addEventListener('pointerdown', away, true), 0);
        },
        part(key, steps, next) {
          if (more !== key) return;
          more = null;
          // Start only if the screen is still showing the first target (a quick tap may have moved on).
          setTimeout(() => { const t = steps[0].target; if (typeof t === 'function' ? t() : document.querySelector(t)) go(steps, next); }, 600);
        },
        button(onStart) {
          return TD.h('div', { class: 'row center mt' }, TD.h('button', { class: 'btn ghost', onclick: () => {
            want = true;
            if (onStart) onStart(); else { const b = root.querySelector('.setup .btn.primary.big'); if (b) b.click(); }
          } }, '👀 Show me how'));
        },
        stop() { drop(); more = null; want = false; const s = document.querySelector('.td-guide-skip'); if (s) s.click(); },
      };
    })('robot');
    const { h } = TD;
    if (!document.getElementById('css-robot')) {
      document.head.appendChild(h('style', { id: 'css-robot' }, `
.game-robot .rb-step { font-weight: 800; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; font-size: .85rem; margin-bottom: 8px; text-align: center; }
.game-robot .rb-target { background: #fff; border: 3px solid var(--ink); border-radius: 22px; box-shadow: 0 6px 0 var(--ink); padding: 18px; text-align: center; }
.game-robot .rb-target h2 { font-size: 1.6rem; margin-bottom: 6px; }
.game-robot .rb-svg { width: min(56vw, 34vh, 300px); height: auto; display: block; margin: 8px auto; border-radius: 14px; }
.game-robot .rb-grid { background-color: #fff; background-image: linear-gradient(#e3edf1 1px, transparent 1px), linear-gradient(90deg, #e3edf1 1px, transparent 1px); background-size: 10% 10%; border: 2px solid #cfe0e6; box-shadow: inset 0 0 0 4px #fff; }
.game-robot .rb-felt { background: radial-gradient(circle at 40% 30%, #3f8f7d, #2b6a5c 75%); border: 6px solid #8a5a2e; box-shadow: inset 0 0 18px rgba(0,0,0,.35), 0 3px 0 #5e3b1b; }
.game-robot .rb-target { background: linear-gradient(180deg, #fff, #f6fbfc); }
.game-robot .rb-bot { width: 120px; height: auto; display: block; margin: 0 auto; }
.game-robot .rb-bot .arm { transform-origin: 50% 0; animation: rb-wave 1.6s ease-in-out 2; }
@keyframes rb-wave { 0%,100% { transform: rotate(0); } 50% { transform: rotate(-18deg); } }
.game-robot .rb-bot .eye { animation: rb-blink 4s 3; transform-origin: center; transform-box: fill-box; }
.game-robot .rb-flipin { animation: rb-flip .45s ease-out; }
@keyframes rb-flip { from { transform: perspective(900px) rotateY(80deg); opacity: .2; } to { transform: none; opacity: 1; } }
.game-robot .rb-stars { font-size: 2.4rem; display: flex; justify-content: center; gap: 4px; }
.game-robot .rb-stars span { display: inline-block; }
@media (prefers-reduced-motion: reduce) { .game-robot * { animation: none !important; } }
@keyframes rb-blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
.rd-robot svg { width: 100%; max-width: 460px; height: auto; display: block; margin: 8px auto; }
.game-robot .rb-steps { text-align: left; margin: 10px auto 0; max-width: 560px; padding-left: 24px; }
.game-robot .rb-steps li + li { margin-top: 4px; }
.game-robot .rb-moves { font-size: 1.3rem; font-weight: 800; line-height: 1.5; }
.game-robot .rb-vocab { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 10px; margin-top: 10px; }
.game-robot .rb-vocab div { background: #f4f0e8; border-radius: 12px; padding: 10px 12px; }
.game-robot .rb-vocab b { display: block; margin-bottom: 4px; }
.game-robot code, .game-robot .rb-code { font-family: ui-monospace, Menlo, Consolas, monospace; font-weight: 700; font-size: .92rem; background: #fff; border-radius: 6px; padding: 1px 5px; display: inline-block; margin: 2px 0; }
.game-robot .rb-rules { list-style: none; }
.game-robot .rb-rules li { padding: 6px 0 6px 34px; position: relative; }
.game-robot .rb-rules li::before { content: '🤖'; position: absolute; left: 0; top: 5px; }
.game-robot .rb-roles { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; margin-bottom: 12px; }
.game-robot .rb-role { border: 3px solid var(--pc); border-radius: 14px; padding: 6px 12px; font-weight: 800; background: #fff; }
.game-robot .rb-role.coder { background: var(--pc); color: #fff; }
.game-robot .rb-count { display: flex; align-items: center; justify-content: center; gap: 18px; margin: 10px 0; }
.game-robot .rb-count b { font-size: 3rem; min-width: 70px; text-align: center; font-variant-numeric: tabular-nums; }
.game-robot .rb-count .btn { width: 64px; height: 64px; font-size: 2rem; padding: 0; }
.game-robot .rb-table { width: 100%; border-collapse: collapse; }
.game-robot .rb-table td, .game-robot .rb-table th { padding: 8px 6px; border-top: 1px solid var(--line); text-align: left; vertical-align: middle; }
.game-robot .rb-table th { font-size: .85rem; color: var(--muted); border-top: 0; }
.game-robot .rb-silent { font-size: 2.4rem; }
.game-robot .rb-lvl { font-size: .8rem; }
.game-robot .rb-bugs { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; margin-top: 8px; }
.game-robot .rb-bug { min-height: 56px; text-align: left; padding: 8px 12px; border-radius: 12px; border: 2px solid var(--line); background: #fff; box-shadow: 0 3px 0 var(--line); color: var(--ink); }
.game-robot .rb-bug { display: flex; align-items: center; gap: 8px; }
.game-robot .rb-bug-t { flex: 1 1 auto; min-width: 0; }
.game-robot .rb-bug b { display: block; }
.game-robot .rb-n { flex: 0 0 auto; background: var(--coral); color: #fff; font-weight: 800; border-radius: 999px; padding: 2px 9px; font-variant-numeric: tabular-nums; }
.game-robot .rb-bugs { grid-auto-rows: 1fr; }
.game-robot .rb-hold { display: flex; flex-direction: column; }
.game-robot .rb-hold > .rb-target { flex: 1 1 auto; }
.game-robot .rb-hold { touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; cursor: pointer; }
.game-robot .rb-back { background: repeating-linear-gradient(45deg, #2b6a5c 0 14px, #2f7464 14px 28px); color: #fff; border-color: var(--ink); min-height: 180px; display: flex; flex-direction: column; justify-content: center; }
.game-robot .rb-back .muted { color: #e6f2ee; }
.game-robot .rb-back-emoji { font-size: 3rem; line-height: 1; }
.game-robot .rb-peeking .rb-target { outline: 4px dashed var(--sun); outline-offset: 3px; }
.game-robot .rb-write { display: grid; gap: 14px; grid-template-areas: "tgt" "tim" "rest"; }
.game-robot .rb-write-l { grid-area: tgt; } .game-robot .rb-write-t { grid-area: tim; } .game-robot .rb-write-r { grid-area: rest; }
.game-robot .rb-write-t > p { margin-bottom: 6px; }
@media (max-width: 520px) { .game-robot .rb-write { grid-template-areas: "tim" "tgt" "rest"; } }
@media (min-width: 900px) and (orientation: landscape) {
  .game-robot .rb-write { grid-template-columns: minmax(300px, 1fr) minmax(320px, 1fr); grid-template-areas: "tgt tim" "tgt rest"; align-items: start; }
}
.game-robot .rb-key { margin-top: 2px; }
.game-robot .rb-after { display: flex; gap: 14px; align-items: center; justify-content: center; flex-wrap: wrap; margin-top: 14px; text-align: left; }
.game-robot .rb-after p { max-width: 340px; }
.game-robot .rb-thumb { padding: 8px 12px; box-shadow: 0 3px 0 var(--ink); }
.game-robot .rb-thumb h2 { font-size: 1.05rem; }
.game-robot .rb-thumb .rb-svg { width: 140px; margin: 4px auto; }
.game-robot .rb-nc { background: #fff; border: 3px solid var(--ink); box-shadow: 0 4px 0 var(--ink); }
.game-robot .rb-bug small { color: var(--muted); font-weight: 600; }
.game-robot .rb-bug.on { border-color: var(--coral); background: #fff0ea; box-shadow: 0 3px 0 #f0b9a5; }
.game-robot .rb-hunt { display: grid; gap: 14px; }
.game-robot .rb-hunt-how h2 { font-size: 1.35rem; margin-bottom: 2px; }
.game-robot .rb-hunt .rb-bugs { grid-template-columns: 1fr 1fr; }
@media (min-width: 760px) {
  .game-robot .rb-hunt { grid-template-columns: minmax(260px, 2fr) 3fr; align-items: start; }
  .game-robot .rb-hunt-target { position: sticky; top: 78px; }
  .game-robot .rb-hunt .rb-svg { width: min(100%, 260px); }
}
@media (max-width: 759px) { .game-robot .rb-hunt .rb-svg { width: min(44vw, 22vh, 200px); } .game-robot .rb-hunt .rb-target { padding: 12px; } }
@media (max-width: 520px) { .game-robot .rb-bugs, .game-robot .rb-hunt .rb-bugs { grid-template-columns: 1fr 1fr; } .game-robot .rb-bug { padding: 8px; } .game-robot .rb-bug small { font-size: .75rem; } .game-robot .rb-back { min-height: 130px; }
  .game-robot .rb-target h2 { font-size: 1.3rem; } .game-robot .rb-moves { font-size: 1.1rem; } }
`));
    }

    // ---------- target drawings (inline SVG, viewBox 0 0 200 200) ----------
    const S = (body) => `<svg class="rb-svg rb-grid" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#23303a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    const star = (() => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 34 : 84, a = -Math.PI / 2 + i * Math.PI / 5;
        pts.push((100 + r * Math.cos(a)).toFixed(1) + ',' + (108 + r * Math.sin(a)).toFixed(1));
      }
      return `<polygon points="${pts.join(' ')}"/>`;
    })();
    const sunRays = (() => {
      let s = '<circle cx="100" cy="100" r="34"/>';
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, c = Math.cos(a), si = Math.sin(a);
        s += `<line x1="${(100 + 48 * c).toFixed(1)}" y1="${(100 + 48 * si).toFixed(1)}" x2="${(100 + 82 * c).toFixed(1)}" y2="${(100 + 82 * si).toFixed(1)}"/>`;
      }
      return s;
    })();
    const coin = (x, y, t) => `<circle cx="${x}" cy="${y}" r="16" fill="#f2d37a" stroke="#9a7a1c" stroke-width="3"/>` + (t ? `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="800" fill="#5a4300" stroke="none" font-family="system-ui">${t}</text>` : '');
    const card = (x, y, suit, red) => `<rect x="${x}" y="${y}" width="38" height="54" rx="5" fill="#fff" stroke="#23303a" stroke-width="3"/><text x="${x + 19}" y="${y + 35}" text-anchor="middle" font-size="24" fill="${red ? '#d03a2a' : '#23303a'}" stroke="none">${suit}</text>`;

    const CHALLENGES = [
      // Draw
      { lvl: 'draw', name: 'A square', note: 'Each side about 5 cm.', svg: S('<rect x="50" y="50" width="100" height="100"/>') },
      { lvl: 'draw', name: 'A smiley face', note: 'A circle about 7 cm wide, two dot eyes, a smile.', svg: S('<circle cx="100" cy="100" r="72"/><circle cx="74" cy="82" r="7" fill="#23303a"/><circle cx="126" cy="82" r="7" fill="#23303a"/><path d="M64 120 Q100 158 136 120"/>') },
      { lvl: 'draw', name: 'A house', note: 'A box, a triangle roof on top and a door.', svg: S('<rect x="50" y="90" width="100" height="80"/><path d="M40 90 L100 36 L160 90 Z"/><rect x="88" y="130" width="24" height="40"/>') },
      { lvl: 'draw', name: 'A staircase', note: 'Four steps going up to the right. Each step about 2 cm.', svg: S('<path d="M30 170 H170 V30 H135 V65 H100 V100 H65 V135 H30 Z"/>') },
      { lvl: 'draw', name: 'A star', note: 'A five-pointed star drawn with straight lines.', svg: S(star) },
      { lvl: 'draw', name: 'A train engine', note: 'A long box, a cab at the back, a chimney at the front and two wheels.', svg: S('<rect x="30" y="92" width="120" height="50"/><rect x="118" y="54" width="32" height="38"/><rect x="48" y="66" width="16" height="26"/><circle cx="62" cy="156" r="14"/><circle cx="120" cy="156" r="14"/>') },
      { lvl: 'draw', name: 'A tree', note: 'A rectangle trunk and a round top.', svg: S('<rect x="88" y="120" width="24" height="52"/><circle cx="100" cy="78" r="46"/>') },
      { lvl: 'draw', name: 'A fish', note: 'An oval body, a triangle tail and one eye.', svg: S('<ellipse cx="90" cy="100" rx="58" ry="34"/><path d="M146 100 L180 74 L180 126 Z"/><circle cx="62" cy="92" r="6" fill="#23303a"/>') },
      { lvl: 'draw', name: 'A rocket', note: 'A tall rectangle, a pointed nose and two fins.', svg: S('<rect x="80" y="60" width="40" height="100"/><path d="M80 60 L100 22 L120 60"/><path d="M80 130 L56 166 L80 160"/><path d="M120 130 L144 166 L120 160"/>') },
      { lvl: 'draw', name: 'A cat face', note: 'A circle, two triangle ears and whiskers.', svg: S('<circle cx="100" cy="112" r="60"/><path d="M56 72 L60 30 L90 54"/><path d="M144 72 L140 30 L110 54"/><circle cx="80" cy="102" r="6" fill="#23303a"/><circle cx="120" cy="102" r="6" fill="#23303a"/><path d="M60 128 H86 M60 140 L86 134 M140 128 H114 M140 140 L114 134"/>') },
      // Loops
      { lvl: 'loops', name: 'Five circles in a row', note: 'Same size, same gap. Try REPEAT 5 TIMES.', svg: S('<circle cx="28" cy="100" r="14"/><circle cx="64" cy="100" r="14"/><circle cx="100" cy="100" r="14"/><circle cx="136" cy="100" r="14"/><circle cx="172" cy="100" r="14"/>') },
      { lvl: 'loops', name: 'A zigzag', note: 'Eight lines going up, down, up, down. Try REPEAT 4 TIMES.', svg: S('<path d="M20 130 L40 70 L60 130 L80 70 L100 130 L120 70 L140 130 L160 70 L180 130"/>') },
      { lvl: 'loops', name: 'A sun', note: 'A circle with eight rays around it.', svg: S(sunRays) },
      { lvl: 'loops', name: 'A square spiral', note: 'Each line a bit longer than the one before. Always turn the same way.', svg: S('<path d="M100 100 h12 v12 h-24 v-24 h36 v36 h-48 v-48 h60 v60 h-72 v-72 h84 v84"/>') },
      { lvl: 'loops', name: 'A fence', note: 'Six posts and two rails across them.', svg: S('<path d="M30 60 V160 M58 60 V160 M86 60 V160 M114 60 V160 M142 60 V160 M170 60 V160 M22 88 H178 M22 132 H178"/>') },
      { lvl: 'loops', name: 'A ladder', note: 'Two long sides and five rungs.', svg: S('<path d="M70 20 V180 M130 20 V180 M70 44 H130 M70 72 H130 M70 100 H130 M70 128 H130 M70 156 H130"/>') },
      { lvl: 'loops', name: 'Clap, clap, stamp', note: 'The Robots do this pattern four times in a row, then stop.', moves: 'Clap, clap, stamp. Clap, clap, stamp. Clap, clap, stamp. Clap, clap, stamp.' },
      // Build
      { lvl: 'build', name: 'A card tent', note: 'Two cards leaning on each other, standing on the table.', svg: S('<path d="M50 170 L100 50 L150 170" stroke-width="7"/><path d="M30 170 H170" stroke="#b9ad98"/>') },
      { lvl: 'build', name: 'A card tower', note: 'Two card tents side by side, with one flat card on top of them.', svg: S('<path d="M20 170 L56 100 L92 170 M108 170 L144 100 L180 170" stroke-width="7"/><path d="M40 96 H160" stroke-width="7"/><path d="M10 170 H190" stroke="#b9ad98"/>') },
      { lvl: 'build', name: 'A coin triangle', note: 'Six coins: three in the bottom row, two, then one on top.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${coin(64, 150)}${coin(100, 150)}${coin(136, 150)}${coin(82, 118)}${coin(118, 118)}${coin(100, 86)}</svg>` },
      { lvl: 'build', name: 'Heads and tails', note: 'Five coins in a line: heads, tails, heads, tails, heads.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${coin(30, 100, 'H')}${coin(65, 100, 'T')}${coin(100, 100, 'H')}${coin(135, 100, 'T')}${coin(170, 100, 'H')}</svg>` },
      { lvl: 'build', name: 'A coin plus sign', note: 'Five coins: one in the middle, one above, below, left and right.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${coin(100, 100)}${coin(100, 62)}${coin(100, 138)}${coin(62, 100)}${coin(138, 100)}</svg>` },
      { lvl: 'build', name: 'Red, black, red, black', note: 'Four cards face up in a row. Colours take turns.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${card(8, 72, '♥', true)}${card(56, 72, '♠')}${card(104, 72, '♦', true)}${card(152, 72, '♣')}</svg>` },
      { lvl: 'build', name: 'A coin bridge', note: 'Two piles of three coins, with one card lying across them.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${coin(50, 150)}${coin(50, 138)}${coin(50, 126)}${coin(150, 150)}${coin(150, 138)}${coin(150, 126)}<rect x="24" y="104" width="152" height="8" rx="3" fill="#fff" stroke="#23303a" stroke-width="3"/></svg>` },
      // Fold
      { lvl: 'fold', name: 'A paper hat', note: 'Start with a rectangle of paper.', steps: [
        'Fold the paper in half, top edge down to the bottom edge. The fold is at the top.',
        'Fold it in half from left to right, then open it again. This makes a centre line.',
        'Fold both top corners down so they meet on the centre line. You get a triangle.',
        'Fold the bottom strip of the front layer up over the triangle.',
        'Turn it over. Fold the other bottom strip up.',
        'Open the bottom and put it on your head.'] },
      { lvl: 'fold', name: 'A paper boat', note: 'Start by making the paper hat, then keep going.', steps: [
        'Make the paper hat first.',
        'Open the hat at the bottom and push the two ends together so it lies flat as a diamond.',
        'Fold the bottom corner of the front layer up to the top. Turn over and do the same.',
        'Open it at the bottom again and press flat into a smaller diamond.',
        'Hold the two top corners and gently pull them apart. Press it into a boat shape.'] },
      { lvl: 'fold', name: 'A paper fan', note: 'Folds that go forward, back, forward, back.', steps: [
        'Fold a strip about 2 cm wide along the short edge.',
        'Turn the paper over. Fold another strip the same width.',
        'Keep turning and folding until you reach the end.',
        'Squeeze one end together. Open the other end like a fan.'] },
      { lvl: 'fold', name: 'Eight boxes', note: 'When you open the paper, the creases make 8 equal rectangles.', steps: [
        'Fold the paper in half.',
        'Fold it in half again.',
        'Fold it in half one more time.',
        'Open it flat and count the boxes.'] },
      { lvl: 'fold', name: 'A paper plane', note: 'A simple dart plane.', steps: [
        'Fold the paper in half the long way, then open it.',
        'Fold the two top corners in to the centre line.',
        'Fold the new slanted edges in to the centre line again.',
        'Fold the plane in half along the centre line.',
        'Fold each wing down so its edge lines up with the bottom of the plane.'] },
      // Seated moves
      { lvl: 'moves', name: 'Clap and pat', moves: 'Clap twice. Pat your knees once. Thumbs up.' },
      { lvl: 'moves', name: 'Head and tummy', moves: 'Right hand on your head. Left hand on your tummy. Now swap hands.' },
      { lvl: 'moves', name: 'Wave and nose', moves: 'Wave with your left hand three times. Touch your nose with your right hand.' },
      { lvl: 'moves', name: 'Letters with arms', moves: 'Make a T with your arms. Then make a big O above your head.' },
      { lvl: 'moves', name: 'Table drum', moves: 'Tap the table four times. Cross your arms. Nod once.' },
      { lvl: 'moves', name: 'Point around', moves: 'Point up. Point down. Point left. Point right. Fold your hands.' },
      { lvl: 'moves', name: 'Statue', moves: 'Left hand on your right shoulder. Look at the ceiling. Hold still for three seconds.' },
      { lvl: 'draw', name: 'A triangle', note: 'Each side about 7 cm.', svg: S('<path d="M100 40 L170 160 L30 160 Z"/>') },
      { lvl: 'draw', name: 'A door', note: 'A rectangle 3 cm wide and 7 cm tall, with a dot for the handle.', svg: S('<rect x="70" y="30" width="60" height="140"/><circle cx="118" cy="104" r="6" fill="#23303a"/>') },
      { lvl: 'draw', name: 'A plus sign', note: 'Two lines, each about 6 cm, crossing in the middle.', svg: S('<path d="M100 40 V160 M40 100 H160"/>') },
      { lvl: 'draw', name: 'The letter E', note: 'One tall line and three shorter lines going right.', svg: S('<path d="M60 40 V160 M60 40 H140 M60 100 H120 M60 160 H140"/>') },
      { lvl: 'draw', name: 'A sailing boat', note: 'A boat shape, a tall mast and a triangle sail.', svg: S('<path d="M30 130 H170 L145 165 H55 Z"/><path d="M100 130 V40"/><path d="M100 46 L150 120 H100"/>') },
      { lvl: 'draw', name: 'A snowman', note: 'A big circle, a smaller circle on top, and two dot eyes.', svg: S('<circle cx="100" cy="135" r="45"/><circle cx="100" cy="62" r="28"/><circle cx="90" cy="56" r="4" fill="#23303a"/><circle cx="110" cy="56" r="4" fill="#23303a"/>') },
      { lvl: 'draw', name: 'A flower', note: 'A circle in the middle, five round petals and a stem.', svg: S('<circle cx="100" cy="80" r="15"/><circle cx="100" cy="48" r="17"/><circle cx="130.4" cy="70.1" r="17"/><circle cx="118.8" cy="105.9" r="17"/><circle cx="81.2" cy="105.9" r="17"/><circle cx="69.6" cy="70.1" r="17"/><path d="M100 129 V180"/>') },
      { lvl: 'draw', name: 'An envelope', note: 'A rectangle with a V from the top corners to the middle.', svg: S('<rect x="30" y="55" width="140" height="90"/><path d="M30 55 L100 108 L170 55"/>') },
      { lvl: 'draw', name: 'A kite', note: 'A diamond shape with a wiggly tail.', svg: S('<path d="M100 25 L145 80 L100 150 L55 80 Z"/><path d="M100 150 q12 10 0 20 q-12 10 0 20"/>') },
      { lvl: 'draw', name: 'An ice cream cone', note: 'A triangle pointing down with a circle on top.', svg: S('<path d="M65 95 L100 175 L135 95 Z"/><circle cx="100" cy="72" r="36"/>') },
      { lvl: 'draw', name: 'A table', note: 'A long top and two legs.', svg: S('<path d="M30 80 H170 M50 80 V160 M150 80 V160"/>') },
      { lvl: 'draw', name: 'A heart', note: 'Two round bumps on top and a point at the bottom.', svg: S('<path d="M100 170 C 20 110, 40 40, 100 75 C 160 40, 180 110, 100 170 Z"/>') },
      { lvl: 'draw', name: 'A tagine pot', note: 'A wide flat dish, a tall cone lid on it and a small knob on top.', svg: S('<path d="M30 150 H170 L155 165 H45 Z"/><path d="M50 150 L100 52 L150 150"/><circle cx="100" cy="44" r="8"/>') },
      { lvl: 'draw', name: 'A palm tree', note: 'A slightly bendy trunk and four curved leaves at the top.', svg: S('<path d="M100 175 Q92 120 100 70"/><path d="M100 70 Q70 50 40 72 M100 70 Q130 50 160 72 M100 70 Q82 36 60 30 M100 70 Q118 36 140 30"/>') },
      { lvl: 'draw', name: 'A car', note: 'A long box, a smaller box on top and two wheels.', svg: S('<rect x="30" y="100" width="140" height="40"/><rect x="65" y="70" width="70" height="30"/><circle cx="65" cy="150" r="14"/><circle cx="135" cy="150" r="14"/>') },
      { lvl: 'draw', name: 'An arrow', note: 'A long line pointing right, with a V at the end.', svg: S('<path d="M30 100 H160 M125 65 L160 100 L125 135"/>') },
      { lvl: 'loops', name: 'Four squares in a row', note: 'Same size, same gap. Try REPEAT 4 TIMES.', svg: S('<rect x="12" y="83" width="34" height="34"/><rect x="58" y="83" width="34" height="34"/><rect x="104" y="83" width="34" height="34"/><rect x="150" y="83" width="34" height="34"/>') },
      { lvl: 'loops', name: 'A train of four carriages', note: 'Each carriage is a box with two wheels, joined by a short line.', svg: S('<rect x="8" y="80" width="40" height="30"/><circle cx="18" cy="120" r="7"/><circle cx="38" cy="120" r="7"/><rect x="56" y="80" width="40" height="30"/><circle cx="66" cy="120" r="7"/><circle cx="86" cy="120" r="7"/><rect x="104" y="80" width="40" height="30"/><circle cx="114" cy="120" r="7"/><circle cx="134" cy="120" r="7"/><rect x="152" y="80" width="40" height="30"/><circle cx="162" cy="120" r="7"/><circle cx="182" cy="120" r="7"/><path d="M48 95 H56 M96 95 H104 M144 95 H152"/>') },
      { lvl: 'loops', name: 'A brick wall', note: 'Three rows of bricks. The middle row starts half a brick along.', svg: S('<rect x="16" y="58" width="56" height="28"/><rect x="72" y="58" width="56" height="28"/><rect x="128" y="58" width="56" height="28"/><rect x="44" y="86" width="56" height="28"/><rect x="100" y="86" width="56" height="28"/><rect x="16" y="114" width="56" height="28"/><rect x="72" y="114" width="56" height="28"/><rect x="128" y="114" width="56" height="28"/><path d="M16 86 H44 M156 86 H184 M16 114 V86 M184 114 V86"/>') },
      { lvl: 'loops', name: 'A 3 by 3 grid', note: 'A big square split into nine small squares.', svg: S('<rect x="40" y="40" width="120" height="120"/><path d="M80 40 V160 M120 40 V160 M40 80 H160 M40 120 H160"/>') },
      { lvl: 'loops', name: 'A flower with eight petals', note: 'A circle in the middle and eight circles around it.', svg: S('<circle cx="100" cy="100" r="16"/><circle cx="144" cy="100" r="15"/><circle cx="131.1" cy="131.1" r="15"/><circle cx="100" cy="144" r="15"/><circle cx="68.9" cy="131.1" r="15"/><circle cx="56" cy="100" r="15"/><circle cx="68.9" cy="68.9" r="15"/><circle cx="100" cy="56" r="15"/><circle cx="131.1" cy="68.9" r="15"/>') },
      { lvl: 'loops', name: 'A dotted line', note: 'Ten dots in a straight line, the same gap each time.', svg: S('<circle cx="19" cy="100" r="5" fill="#23303a"/><circle cx="37" cy="100" r="5" fill="#23303a"/><circle cx="55" cy="100" r="5" fill="#23303a"/><circle cx="73" cy="100" r="5" fill="#23303a"/><circle cx="91" cy="100" r="5" fill="#23303a"/><circle cx="109" cy="100" r="5" fill="#23303a"/><circle cx="127" cy="100" r="5" fill="#23303a"/><circle cx="145" cy="100" r="5" fill="#23303a"/><circle cx="163" cy="100" r="5" fill="#23303a"/><circle cx="181" cy="100" r="5" fill="#23303a"/>') },
      { lvl: 'loops', name: 'Waves', note: 'Five round bumps in a row, all the same size.', svg: S('<path d="M20 110 q16 -40 32 0 q16 -40 32 0 q16 -40 32 0 q16 -40 32 0 q16 -40 32 0"/>') },
      { lvl: 'loops', name: 'A hexagon', note: 'Six equal sides. Turn the same amount at every corner.', svg: S('<polygon points="170,100 135,160.6 65,160.6 30,100 65,39.4 135,39.4"/>') },
      { lvl: 'loops', name: 'A comb', note: 'One long line with ten short teeth hanging down.', svg: S('<path d="M30 70 H170 M36 70 V120 M50 70 V120 M64 70 V120 M78 70 V120 M92 70 V120 M106 70 V120 M120 70 V120 M134 70 V120 M148 70 V120 M162 70 V120"/>') },
      { lvl: 'loops', name: 'An eight-line star', note: 'Eight lines from the middle. Turn 45 degrees each time.', svg: S('<line x1="100" y1="100" x2="175" y2="100"/><line x1="100" y1="100" x2="153" y2="153"/><line x1="100" y1="100" x2="100" y2="175"/><line x1="100" y1="100" x2="47" y2="153"/><line x1="100" y1="100" x2="25" y2="100"/><line x1="100" y1="100" x2="47" y2="47"/><line x1="100" y1="100" x2="100" y2="25"/><line x1="100" y1="100" x2="153" y2="47"/>') },
      { lvl: 'loops', name: 'Clap and count', note: 'Each time, one more clap. Try a REPEAT with a number that grows.', moves: 'Clap once. Clap twice. Clap three times. Clap four times.' },
      { lvl: 'build', name: 'A coin square', note: 'Four coins in a square: two on top, two below.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${coin(82, 82)}${coin(118, 82)}${coin(82, 118)}${coin(118, 118)}</svg>` },
      { lvl: 'build', name: 'A coin tower', note: 'Ten coins in one pile, as straight as you can.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${coin(100, 170)}${coin(100, 158)}${coin(100, 146)}${coin(100, 134)}${coin(100, 122)}${coin(100, 110)}${coin(100, 98)}${coin(100, 86)}${coin(100, 74)}${coin(100, 62)}</svg>` },
      { lvl: 'build', name: 'A ring of heads', note: 'Six coins in a circle, all heads up.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${coin(150, 100, 'H')}${coin(125, 143, 'H')}${coin(75, 143, 'H')}${coin(50, 100, 'H')}${coin(75, 57, 'H')}${coin(125, 57, 'H')}</svg>` },
      { lvl: 'build', name: 'A card pyramid, flat', note: 'Six cards face down: three in a row, two above them, one on top.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200"><rect x="39" y="136" width="38" height="54" rx="5" fill="#2a6f97" stroke="#23303a" stroke-width="3"/><rect x="81" y="136" width="38" height="54" rx="5" fill="#2a6f97" stroke="#23303a" stroke-width="3"/><rect x="123" y="136" width="38" height="54" rx="5" fill="#2a6f97" stroke="#23303a" stroke-width="3"/><rect x="60" y="76" width="38" height="54" rx="5" fill="#2a6f97" stroke="#23303a" stroke-width="3"/><rect x="102" y="76" width="38" height="54" rx="5" fill="#2a6f97" stroke="#23303a" stroke-width="3"/><rect x="81" y="16" width="38" height="54" rx="5" fill="#2a6f97" stroke="#23303a" stroke-width="3"/></svg>` },
      { lvl: 'build', name: 'Red and black towers', note: 'Two columns of three cards: red on the left, black on the right.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${card(52, 12, '♥', true)}${card(52, 72, '♦', true)}${card(52, 132, '♥', true)}${card(110, 12, '♠')}${card(110, 72, '♣')}${card(110, 132, '♠')}</svg>` },
      { lvl: 'build', name: 'A coin T', note: 'Five coins: three across the top, two going down from the middle one.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${coin(64, 60)}${coin(100, 60)}${coin(136, 60)}${coin(100, 96)}${coin(100, 132)}</svg>` },
      { lvl: 'build', name: 'A coin arrow', note: 'Seven coins making an arrow that points up.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${coin(100, 36)}${coin(64, 66)}${coin(136, 66)}${coin(100, 72)}${coin(100, 108)}${coin(100, 144)}${coin(100, 180)}</svg>` },
      { lvl: 'build', name: 'A card cross', note: 'Five cards face up: one in the middle, one above, below, left and right.', svg: `<svg class="rb-svg rb-felt" viewBox="0 0 200 200">${card(81, 73, '♦', true)}${card(81, 13, '♣')}${card(81, 133, '♣')}${card(33, 73, '♣')}${card(129, 73, '♣')}</svg>` },
      { lvl: 'fold', name: 'A paper cup', note: 'Start with a square of paper.', steps: [
        'Fold the square in half from corner to corner to make a triangle. Put the long folded edge at the bottom, point up.',
        'Fold the left corner across so it touches the right edge. The top of this flap should be level.',
        'Fold the right corner across so it touches the left edge in the same way.',
        'At the top there are two loose triangles. Fold the front one down towards you.',
        'Turn it over. Fold the other loose triangle down.',
        'Gently squeeze the sides to open the cup.',] },
      { lvl: 'fold', name: 'A paper dog face', note: 'Start with a square of paper.', steps: [
        'Fold the square in half from corner to corner. Put the long folded edge at the top, point down.',
        'Fold the left corner down to make a floppy ear.',
        'Fold the right corner down the same way.',
        'Fold the bottom point up a little to make a flat chin.',
        'Draw two eyes and a nose.',] },
      { lvl: 'fold', name: 'A standing card', note: 'Start with a rectangle of paper.', steps: [
        'Fold the paper in half, short edge to short edge.',
        'Fold it in half again the same way, then open that last fold.',
        'Stand it up on the table like a tent.',
        'Draw a picture on the front.',] },
      { lvl: 'fold', name: 'A paper spring', note: 'Start with two long strips of paper, the same width.', steps: [
        'Put the two strips in an L shape, with the end of one on top of the end of the other.',
        'Fold the bottom strip over the top strip.',
        'Now fold the other strip over it. Keep taking turns.',
        'When the strips run out, hold the ends together.',
        'Let go of one end. Watch it stretch like a spring.',] },
      { lvl: 'moves', name: 'Mirror wave', moves: 'Wave your right hand. Then wave your left hand. Then wave both at once.' },
      { lvl: 'moves', name: 'Nose and point', moves: 'Tap your nose twice. Point at the window. Point at the ceiling.' },
      { lvl: 'moves', name: 'Shrug', moves: 'Shrug your shoulders up and down three times. Then smile.' },
      { lvl: 'moves', name: 'Wiggly thumb', moves: 'Make a fist. Stick up your thumb. Wiggle the thumb four times.' },
      { lvl: 'moves', name: 'Hand stack', moves: 'Put your left hand flat on the table. Put your right hand on top. Swap them.' },
      { lvl: 'moves', name: 'Clock arms', moves: 'Use your arms as clock hands. Show three o’clock, then six o’clock, then twelve o’clock.' },
      { lvl: 'moves', name: 'Silent laugh', moves: 'Pretend to laugh with no sound for three seconds. Then put a finger on your lips.' },
      { lvl: 'moves', name: 'Finger count', moves: 'Show one finger, then three, then five. Then hide your hands behind your back.' },
      { lvl: 'moves', name: 'Ear and elbow', moves: 'Touch your left ear with your right hand. Touch your right elbow with your left hand.' },
      { lvl: 'moves', name: 'Hat and bow', moves: 'Pretend to lift a hat off your head. Bow your head. Put the hat back on.' },
      { lvl: 'moves', name: 'Row the boat', moves: 'Pretend to row a boat four times. Then wave to someone on the shore.' },
      { lvl: 'moves', name: 'Butterfly hands', moves: 'Hook your thumbs together. Flap your fingers like wings five times.' },
      { lvl: 'moves', name: 'Knees and clap', moves: 'Pat your knees, clap, pat your knees, clap. Then cross your arms.' },
      { lvl: 'moves', name: 'Eyes open, eyes shut', moves: 'Close both eyes. Open them. Look left. Look right. Blink twice.' },
      { lvl: 'moves', name: 'Tall and small', moves: 'Stretch both arms up high. Then hug your knees. Then sit up straight.' },
      { lvl: 'moves', name: 'Point around the table', moves: 'Point at the person on your left. Then at the person on your right. Then at yourself.' },
      { lvl: 'moves', name: 'Tea time', moves: 'Pretend to pour a glass of tea. Add two lumps of sugar. Stir three times. Take a sip.' },
      { lvl: 'moves', name: 'Desert wind', moves: 'Cover your eyes with one hand. Wave the other hand like the wind. Then uncover your eyes.' },
      { lvl: 'moves', name: 'Camel ride', moves: 'Hold pretend reins in both hands. Rock forward and back three times. Then wave.' },
      { lvl: 'moves', name: 'Finger drums', moves: 'Drum your fingers on the table for three seconds. Then tap once with both hands flat.' },
      { lvl: 'moves', name: 'Robot freeze', moves: 'Move your arms like a robot for five seconds. Freeze. Blink twice.' },
    ];
    const BOT = (color) => `<svg class="rb-bot" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="rbg-${color.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef4f6"/><stop offset="1" stop-color="#b8cdd5"/></linearGradient></defs>
      <ellipse cx="60" cy="114" rx="34" ry="5" fill="rgba(0,0,0,.12)"/>
      <line x1="60" y1="8" x2="60" y2="22" stroke="#23303a" stroke-width="3"/><circle cx="60" cy="8" r="5" fill="${color}"/>
      <rect x="28" y="22" width="64" height="42" rx="14" fill="url(#rbg-${color.slice(1)})" stroke="#23303a" stroke-width="3"/>
      <circle class="eye" cx="46" cy="42" r="6" fill="#23303a"/><circle class="eye" cx="74" cy="42" r="6" fill="#23303a"/>
      <circle cx="44" cy="40" r="2" fill="#fff"/><circle cx="72" cy="40" r="2" fill="#fff"/>
      <rect x="48" y="53" width="24" height="4" rx="2" fill="#23303a"/>
      <rect x="34" y="68" width="52" height="36" rx="10" fill="url(#rbg-${color.slice(1)})" stroke="#23303a" stroke-width="3"/>
      <rect x="46" y="76" width="28" height="14" rx="4" fill="${color}"/><circle cx="52" cy="83" r="2.5" fill="#fff"/><circle cx="60" cy="83" r="2.5" fill="#fff"/><circle cx="68" cy="83" r="2.5" fill="#fff"/>
      <g class="arm"><rect x="88" y="70" width="10" height="28" rx="5" fill="#b8cdd5" stroke="#23303a" stroke-width="3"/></g>
      <rect x="22" y="70" width="10" height="28" rx="5" fill="#b8cdd5" stroke="#23303a" stroke-width="3"/>
    </svg>`;
    const LEVELS = [
      ['mixed', '🎲 Mixed'], ['draw', '✏️ Draw'], ['loops', '🔁 Loops'], ['build', '🧱 Build'], ['fold', '📄 Fold'], ['moves', '🙌 Seated moves'],
    ];
    const lvlName = (k) => (LEVELS.find((l) => l[0] === k) || LEVELS[0])[1];
    const decks = {};
    const deckFor = (lvl) => decks[lvl] || (decks[lvl] = TD.deck('robot:' + lvl, lvl === 'mixed' ? CHALLENGES : CHALLENGES.filter((c) => c.lvl === lvl)));

    let level = TD.store.get('robot:level', 'draw');
    // Commands: 'plain' (everyone may write plain English), 'cmds' (commands only), 'mixed' (first player plain, others commands).
    let cmd = TD.store.get('robot:cmd', TD.store.get('robot:beginner', true) ? 'plain' : 'cmds');
    const plainFor = (i) => cmd === 'plain' || (cmd === 'mixed' && i === 0);
    const plainNow = () => (G ? plainFor(G.coder) : cmd !== 'cmds');
    const BUGS = [
      ['num', '🔢 Wrong number', 'too long, too short, too many'],
      ['turn', '↩️ Wrong turn', 'left or right, or how far'],
      ['miss', '🕳️ Missing line', 'a step left out'],
      ['order', '🔀 Wrong order', 'right lines, wrong place'],
      ['two', '🤷 Two ways to read it', 'the Robot chose something else'],
    ];
    let writeMin = TD.store.get('robot:write', 4);
    let timers = [];
    // Round 5 motion (td-fx). Each effect shows its end state at once with reduced motion or without td-fx.
    const fxOn = () => !!(TD.fx && !TD.fx.still());
    const sfx = (n) => { if (TD.sound) TD.sound(n); };
    // A pause, instant with reduced motion.
    const pause = (ms) => (fxOn() && window.gsap ? new Promise((res) => window.gsap.to({}, { duration: ms / 1000, onComplete: res })) : Promise.resolve());
    let ivs = []; // intervals and window listeners of the current screen
    const stopTimers = () => { timers.forEach((t) => t.stop()); timers = []; ivs.forEach((f) => f()); ivs = []; };
    const mkTimer = (o) => { const t = TD.timer(o); timers.push(t); return t; };
    let G = null;
    const save = () => G && TD.store.set('robot:game', G);

    const seg = (opts, val, onPick) => {
      const s = h('div', { class: 'seg' });
      const draw = () => {
        TD.clear(s);
        opts.forEach(([v, label]) => s.appendChild(h('button', { class: 'seg-btn' + (v === val() ? ' on' : ''), onclick: () => { onPick(v); draw(); } }, label)));
      };
      draw();
      return s;
    };

    const robotRules = () => h('ul', { class: 'rb-rules' },
      h('li', null, 'Do exactly what is written, one line at a time, in order.'),
      h('li', null, 'Do nothing that is not written. No guessing what the Coder meant.'),
      h('li', null, 'If a line makes no sense, say "Does not compute" and skip it.'),
      h('li', null, 'If a line leaves something out, like how long or which way, the Robot chooses. Robots may choose something silly.'),
      h('li', null, 'Start with the pencil on a dot in the middle of the page, pointing to the top of the page.'));

    const vocab = () => h('div', null,
      h('p', { class: 'small' }, plainNow()
        ? 'Plain English is allowed. The Robots still do exactly what the words say.'
        : 'Use only these commands. Anything else is "Does not compute".'),
      h('div', { class: 'rb-vocab' },
        h('div', null, h('b', null, '✏️ Pencil'),
          ['PEN DOWN', 'PEN UP', 'DRAW LINE 3 cm', 'MOVE 2 cm', 'TURN RIGHT', 'TURN LEFT', 'TURN RIGHT 45', 'DRAW CIRCLE 2 cm wide', 'DRAW DOT'].map((c) => [h('span', { class: 'rb-code' }, c), ' '])),
        h('div', null, h('b', null, '✋ Hands'),
          ['PICK UP', 'PUT DOWN', 'TURN OVER', 'FOLD top edge TO bottom edge', 'OPEN', 'CLAP', 'TAP', 'TOUCH'].map((c) => [h('span', { class: 'rb-code' }, c), ' '])),
        h('div', null, h('b', null, '🔁 Control'),
          ['REPEAT 4 TIMES [ … ]', 'IF … THEN …', 'WAIT 3 seconds', 'STOP'].map((c) => [h('span', { class: 'rb-code' }, c), ' ']),
          h('p', { class: 'small muted mt' }, 'TURN with no number means a quarter turn (90°).'))));

    const refCard = (open) => h('details', { class: 'card mt', open: !!open },
      h('summary', null, '📜 Robot rules and commands'), h('div', { class: 'mt' }, robotRules(), vocab()));

    function setup() {
      stopTimers();
      TD.clear(root);
      const saved = TD.store.get('robot:game', null);
      if (saved && (saved.rounds.length || saved.cur)) {
        const cc = saved.cur && findCh(saved.cur) ? saved.players[saved.coder] : null;
        root.appendChild(h('div', { class: 'card center mb' },
          h('p', null, (saved.rounds.length ? 'Score card in progress: ' + saved.players.map((p) => p.name).join(', ') + ', ' + saved.rounds.length + ' challenge' + (saved.rounds.length === 1 ? '' : 's') + '. ' : '')
            + (cc ? cc.name + ' was in the middle of a challenge as Coder.' : '')),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn sun', onclick: () => { G = saved; if (G.cur) resumeCur(); else roles(); } }, 'Carry on'),
            h('button', { class: 'btn ghost', onclick: () => { TD.store.del('robot:game'); setup(); } }, 'Start fresh'))));
      }
      const mixNote = h('p', { class: 'small muted' + (cmd === 'mixed' ? '' : ' hidden') }, 'Mixed: the first player may write plain English. Everyone else uses commands only. A fair handicap for a child playing grown-ups.');
      const extra = h('div', { class: 'stack' },
        h('h3', null, 'Level'),
        seg(LEVELS, () => level, (v) => { level = v; TD.store.set('robot:level', v); }),
        h('h3', null, 'Commands'),
        seg([['plain', '🗣️ Plain English allowed'], ['cmds', '💻 Commands only'], ['mixed', '⚖️ Mixed']], () => cmd, (v) => { cmd = v; TD.store.set('robot:cmd', v); mixNote.classList.toggle('hidden', v !== 'mixed'); }),
        mixNote,
        h('h3', null, 'Time to write the program'),
        seg([[2, '2 min'], [4, '4 min'], [6, '6 min']], () => writeMin, (v) => { writeMin = v; TD.store.set('robot:write', v); }));
      root.appendChild(h('p', { class: 'center muted mb' }, 'The first player is the first Coder.'));
      TD.playerSetup(root, { id: 'robot', min: 2, max: 3, extra, startLabel: 'Start' }, (players) => {
        G = { players, coder: 0, rounds: [] };
        save();
        roles();
      });
      root.appendChild(tour.button());
      root.appendChild(refCard(false));
    }

    const rolesRow = () => h('div', { class: 'rb-roles' }, G.players.map((p, i) => h('span', {
      class: 'rb-role' + (i === G.coder ? ' coder' : ''), style: '--pc:' + p.color,
    }, (i === G.coder ? '💻 ' : '🤖 ') + p.name + (i === G.coder ? ': Coder' : ': Robot'))));

    function roles() {
      stopTimers();
      TD.clear(root);
      if (G.cur) { G.cur = null; save(); }
      const coder = G.players[G.coder];
      root.appendChild(h('div', { class: 'rb-step' }, 'Challenge ' + (G.rounds.length + 1)));
      root.appendChild(rolesRow());
      root.appendChild(h('div', { class: 'prompt' },
        h('div', { html: BOT(coder.color) }),
        h('div', { class: 'tag' }, lvlName(level)),
        h('div', null, coder.name + ' is the Coder'),
        h('div', { class: 'sub' }, (plainFor(G.coder) ? 'Plain English allowed. ' : 'Commands only. ') + 'Robots, get a pencil and a clean page. Then look away while ' + coder.name + ' sees the target.')));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: () => secret(deckFor(level).next()) }, 'Show the Coder the target')));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn ghost', onclick: () => { G.coder = (G.coder + 1) % G.players.length; save(); roles(); } }, 'Change Coder'),
        G.rounds.length ? h('button', { class: 'btn ghost', onclick: scoreCard }, 'Score card') : null,
        h('button', { class: 'btn ghost', onclick: () => { G = null; TD.store.del('robot:game'); setup(); } }, 'Setup')));
      root.appendChild(refCard(false));
      tour.start([
        { target: () => root.querySelector('.rb-roles'), text: coder.name + ' is the Coder. The others are Robots. Robots, get a pencil and paper.', next: true },
        { target: () => root.querySelector('.prompt + .row .btn.primary'), text: 'Robots, look away. ' + coder.name + ', tap here to see the secret target.', wait: 0 },
      ], 'rb-secret');
    }

    // Draw and Loops targets show where the Robot starts: a red dot in the middle, an arrow pointing up.
    const START = '<g class="rb-start" stroke="none"><circle cx="100" cy="100" r="7" fill="#e4572e"/><path d="M100 94 V84" stroke="#e4572e" stroke-width="3"/><path d="M100 74 L94 85 H106 Z" fill="#e4572e"/></g>';
    const onGrid = (ch) => ch.svg && (ch.lvl === 'draw' || ch.lvl === 'loops');
    function targetView(ch, thumb) {
      const box = h('div', { class: 'rb-target' + (thumb ? ' rb-thumb' : '') },
        h('div', { class: 'tag muted small' }, lvlName(ch.lvl).toUpperCase()),
        h('h2', null, ch.name));
      if (ch.svg) box.appendChild(h('div', { html: onGrid(ch) ? ch.svg.replace(/<\/svg>$/, START + '</svg>') : ch.svg }));
      if (onGrid(ch) && !thumb) box.appendChild(h('p', { class: 'small muted rb-key' }, h('b', { style: 'color:#c2401f' }, '● Start'), ' in the middle, facing up. 1 square = 1 cm.'));
      if (thumb) return box;
      if (ch.moves) box.appendChild(h('p', { class: 'rb-moves mt' }, ch.moves));
      if (ch.note) box.appendChild(h('p', { class: 'muted' }, ch.note));
      if (ch.steps) box.appendChild(h('div', null,
        h('p', { class: 'small mt' }, h('b', null, 'How to fold it (only the Coder reads this):')),
        h('ol', { class: 'rb-steps' }, ch.steps.map((s) => h('li', null, s)))));
      return box;
    }
    const findCh = (c) => (c && CHALLENGES.find((x) => x.name === c.name && x.lvl === c.lvl)) || null;
    // The challenge in progress is saved with its phase, so leaving the page and coming back reopens it.
    const keepCur = (phase, ch, st, left) => {
      if (!G) return;
      G.cur = { phase, name: ch.name, lvl: ch.lvl, st: st || null, left: left == null ? (G.cur && G.cur.left) : left };
      save();
    };
    const readLeft = (t) => {
      const m = /^(\d+):(\d\d)$/.exec(((t && t.querySelector('.timer-digits')) || {}).textContent || '');
      return m ? +m[1] * 60 + +m[2] : null;
    };
    function resumeCur() {
      const c = G.cur, ch = findCh(c);
      if (!ch) { G.cur = null; save(); roles(); return; }
      const st = c.st || { runs: 1, firstBugs: null };
      if (c.phase === 'write') secret(ch, c.left);
      else if (c.phase === 'run') run(ch, st);
      else reveal(ch, st);
    }

    async function secret(ch, leftSaved) {
      stopTimers();
      TD.clear(root);
      const coder = G.players[G.coder];
      const secs = leftSaved > 0 ? leftSaved : writeMin * 60;
      keepCur('write', ch, null, secs);
      await TD.passTo(coder, 'Robots, look away now. Only ' + coder.name + ' sees the target.', { button: "I'm " + coder.name + ', show me the target' });
      if (!G || !root.isConnected) return;
      TD.clear(root);
      // The target shows for 8 seconds (longer while the guide talks about it), then turns face down.
      // Hidden means gone from the page: only a press on the card back draws it again, until the finger lifts.
      const holder = h('div', { class: 'rb-hold' });
      let cur = ch, shown = true, peek = false, seenMs = 0;
      const hideBtn = h('button', { class: 'btn ghost', onclick: () => { shown = false; paint(); } }, '🙈 Hide it');
      const paint = () => {
        // The card back keeps the target's height, so the timer and buttons below don't jump when it hides.
        if (holder.firstChild && !holder.firstChild.classList.contains('rb-back')) holder.style.minHeight = Math.max(parseFloat(holder.style.minHeight) || 0, holder.offsetHeight) + 'px';
        TD.clear(holder);
        if (shown || peek) holder.appendChild(targetView(cur));
        else {
          holder.appendChild(h('div', { class: 'rb-target rb-back', role: 'button', tabindex: '0', 'aria-label': 'Target hidden. Press and hold to peek.' },
            h('div', { class: 'rb-back-emoji' }, '🙈'), h('h2', null, 'Target hidden'),
            h('p', { class: 'muted' }, 'Press and hold here to peek. Let go to hide it.')));
        }
        holder.classList.toggle('rb-peeking', peek && !shown);
        hideBtn.classList.toggle('hidden', !shown);
      };
      const press = (on) => { if (shown || peek === on) return; peek = on; paint(); };
      holder.addEventListener('pointerdown', (e) => { if (!shown) { e.preventDefault(); press(true); } });
      holder.addEventListener('contextmenu', (e) => e.preventDefault());
      holder.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(true); } });
      holder.addEventListener('keyup', () => press(false));
      const up = () => press(false);
      window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('blur', up);
      ivs.push(() => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('blur', up); });
      paint();
      root.appendChild(h('div', { class: 'rb-step' }, 'Secret target · for ' + coder.name + ' only'));
      const t = mkTimer({ seconds: secs, total: Math.max(secs, writeMin * 60), doneText: 'Pens down', label: secs < writeMin * 60 ? 'Write the program (time left)' : 'Write the program', small: true });
      const ready = h('button', { class: 'btn primary big rb-ready', onclick: () => run(cur, { runs: 1, firstBugs: null }) }, 'My program is ready');
      const coachList = TD.get('robot').coach;
      let ci = TD.rand(coachList.length);
      const cq = h('span', null, coachList[ci]);
      root.appendChild(h('div', { class: 'rb-write' },
        h('div', { class: 'rb-write-l' }, holder,
          h('div', { class: 'row center mt' }, hideBtn,
            h('button', { class: 'btn ghost', onclick: () => { cur = deckFor(level).next(); shown = true; seenMs = 0; keepCur('write', cur, null, readLeft(t)); paint(); TD.beep('tick'); } }, '🔄 A different one'))),
        h('div', { class: 'rb-write-t' },
          h('p', { class: 'center' }, 'Write your program on paper. One command on each line.'),
          t),
        h('div', { class: 'rb-write-r' },
          h('div', { class: 'row center' }, ready),
          h('div', { class: 'card mt row' }, h('span', { style: 'font-size:1.8rem' }, '🧢'),
            h('div', { style: 'flex:1 1 200px' }, h('b', { class: 'small muted' }, 'Thinking cap'), h('br'), cq),
            h('button', { class: 'btn ghost', onclick: () => { ci = (ci + 1) % coachList.length; cq.textContent = coachList[ci]; } }, 'Another')))));
      root.appendChild(refCard(true));
      let n = 0;
      const iv = setInterval(() => {
        if (shown && !document.querySelector('.td-guide')) { seenMs += 500; if (seenMs >= 8000) { shown = false; paint(); } }
        if (++n % 4 === 0) { const l = readLeft(t); if (l != null && G && G.cur) { G.cur.left = l; save(); } }
      }, 500);
      ivs.push(() => { clearInterval(iv); const l = readLeft(t); if (l != null && G && G.cur && G.cur.phase === 'write') { G.cur.left = l; save(); } });
      tour.part('rb-secret', [
        { target: () => root.querySelector('.rb-target'), text: 'This is the target. Only you see it. It hides itself after a few seconds. Press and hold the card to peek again.', next: true },
        { target: () => root.querySelector('.timer .btn.primary'), text: 'Tap Start. Then write your program on paper, one command on each line.' },
        { target: () => root.querySelector('.rb-ready'), text: 'When it is written, tap here. The Robots follow it exactly. Your go.', next: true },
      ]);
    }

    function run(ch, st) {
      stopTimers();
      TD.clear(root);
      const coder = G.players[G.coder];
      keepCur('run', ch, st);
      root.appendChild(h('div', { class: 'rb-step' }, ch.name ? 'Run ' + st.runs : ''));
      root.appendChild(rolesRow());
      const bot = h('div', { class: 'rb-botwrap', html: BOT(G.players[(G.coder + 1) % G.players.length].color) });
      // A job for the iPad while the Robots work: they tap this when a line makes no sense, and the robot shakes its head.
      let nc = 0;
      const ncBtn = h('button', { class: 'btn big rb-nc', onclick: () => {
        nc++; ncBtn.textContent = '🤖 Does not compute ×' + nc;
        sfx('nope');
        if (TD.fx) TD.fx.shake(bot, { px: 8 });
      } }, '🤖 Does not compute');
      root.appendChild(h('div', { class: 'prompt' },
        bot,
        h('div', { class: 'rb-silent' }, '🤫'),
        h('div', null, 'Robots, run the program'),
        h('div', { class: 'sub' }, coder.name + ' hands over the paper and stays silent. Read each line out loud, then do it.'),
        h('div', { class: 'row center mt' }, ncBtn),
        h('div', { class: 'sub small' }, 'A line makes no sense? Tap it, say it out loud, and skip that line.')));
      root.appendChild(h('div', { class: 'card mt' }, robotRules()));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: () => reveal(ch, st) }, 'Program finished: reveal the target')));
      TD.beep('good');
    }

    function reveal(ch, st) {
      stopTimers();
      TD.clear(root);
      keepCur('compare', ch, st);
      root.appendChild(h('div', { class: 'rb-step' }, 'Run ' + st.runs + ' · Compare'));
      const tv = targetView(ch);
      tv.classList.add('rb-flipin');
      root.appendChild(tv);
      sfx('page');
      root.appendChild(h('div', { class: 'card mt center' },
        h('h3', null, 'Does it match the target?'),
        h('p', { class: 'small muted' }, 'Put the Robot’s work next to the target. Wobbly lines are fine. A wrong turn, a wrong size or a missing part is a bug.'),
        h('div', { class: 'row center mt' },
          h('button', { class: 'btn sun big', onclick: () => { if (st.firstBugs == null) st.firstBugs = 0; done(ch, st, true); } }, '✅ It matches'),
          h('button', { class: 'btn primary big', onclick: () => hunt(ch, st) }, '🐞 No: bug hunt'))));
    }

    // Debugging, the real skill: step through the program, stop at the first line that goes wrong, name the bug, fix it.
    function hunt(ch, st) {
      stopTimers();
      TD.clear(root);
      TD.beep('bad');
      const coder = G.players[G.coder];
      const found = {};
      const log = [];
      const total = () => log.length;
      root.appendChild(h('div', { class: 'rb-step' }, 'Run ' + st.runs + ' · Bug hunt'));
      const howTo = h('div', { class: 'card rb-hunt-how' }, h('h2', null, '🔎 Bug hunt'),
        h('p', { class: 'muted' }, 'Find the first line that went wrong. That is where the bug is, or just before it.'),
        h('ol', { class: 'rb-steps', style: 'max-width:none' },
          h('li', null, 'Robots: start again on a clean space. Read one line, do it, then wait.'),
          h('li', null, coder.name + ': watch the Robot and the target. Say “Stop!” at the first line where the Robot goes wrong.'),
          h('li', null, 'Circle that line on the program. What kind of bug is it? Tap it below.'),
          h('li', null, 'Fix the line. Then carry on, one line at a time, to hunt for the next bug.')));
      const chips = h('div', { class: 'rb-bugs' });
      const sum = h('p', { class: 'center small muted' });
      const again = h('button', { class: 'btn primary big', onclick: () => {
        if (!total()) return;
        keep();
        run(ch, Object.assign({}, st, { runs: st.runs + 1 }));
      } });
      const keep = () => {
        if (st.firstBugs == null) st.firstBugs = total();
        st.kinds = Object.assign({}, st.kinds);
        log.forEach((k) => { st.kinds[k] = (st.kinds[k] || 0) + 1; });
      };
      const paint = () => {
        TD.clear(chips);
        BUGS.forEach(([k, label, sub]) => chips.appendChild(h('button', {
          class: 'rb-bug' + (found[k] ? ' on' : ''),
          onclick: () => {
            found[k] = (found[k] || 0) + 1; log.push(k); paint();
            const chip = chips.children[BUGS.findIndex((b) => b[0] === k)];
            if (chip && TD.fx) TD.fx.pop(chip, { scale: 1.06, sound: 'tap' });
          },
        }, h('span', { class: 'rb-bug-t' }, h('b', null, label), h('small', null, sub)), found[k] ? h('span', { class: 'rb-n' }, '×' + found[k]) : null)));
        sum.textContent = total() ? 'Bugs found: ' + total() + '.' : 'Tap the kind of each bug you find.';
        again.disabled = !total();
        again.textContent = total() ? 'Run the fixed program' : 'Name a bug first';
        undo.disabled = !total();
      };
      const undo = h('button', { class: 'btn ghost', onclick: () => {
        const k = log.pop();
        if (!k) return;
        found[k]--; paint();
        const chip = chips.children[BUGS.findIndex((b) => b[0] === k)];
        if (chip && TD.fx) TD.fx.pop(chip, { scale: 0.96 });
      } }, '↶ Take back');
      // The target stays in view: the Coder compares each line against it.
      root.appendChild(h('div', { class: 'rb-hunt' },
        h('div', { class: 'rb-hunt-target' }, targetView(ch)),
        h('div', null, howTo, h('div', { class: 'card' }, h('h3', null, 'What kind of bug?'), chips, sum))));
      root.appendChild(h('div', { class: 'row center mt' }, again,
        h('button', { class: 'btn ghost', onclick: () => { keep(); done(ch, st, false); } }, 'Stop here'), undo));
      paint();
    }

    function done(ch, st, works) {
      stopTimers();
      const stars = works ? (st.runs === 1 ? 3 : 2) : 1;
      G.rounds.push({ coder: G.coder, name: ch.name, lvl: ch.lvl, runs: st.runs, firstBugs: st.firstBugs, kinds: st.kinds || {}, stars });
      G.cur = null;
      const coder = G.players[G.coder];
      G.coder = (G.coder + 1) % G.players.length;
      save();
      TD.clear(root);
      const next = G.players[G.coder];
      const msg = works ? (st.runs === 1 ? 'It worked first time' : 'Fixed and working') : 'Good try';
      const starRow = h('div', { class: 'rb-stars', 'aria-label': stars + ' stars' }, Array.from({ length: stars }, () => h('span', null, '⭐')));
      root.appendChild(h('div', { class: 'prompt' },
        starRow,
        h('div', null, msg),
        h('div', { class: 'sub' }, coder.name + ' gets ' + stars + ' star' + (stars > 1 ? 's' : '') + '. Next Coder: ' + next.name + '. ' +
          G.players.filter((_, i) => i !== G.coder).map((p) => p.name).join(' and ') + (G.players.length > 2 ? ' are the Robots.' : ' is the Robot.'))));
      root.appendChild(h('div', { class: 'rb-after' }, targetView(ch, true),
        h('p', null, h('b', null, 'Hold the Robot’s work up next to the iPad.'), h('br'), 'What is the funniest difference? What made it happen?')));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: roles }, 'Next challenge ›'),
        h('button', { class: 'btn ghost', onclick: scoreCard }, 'Score card')));
      // The stars land one by one where they are earned. A bug-free first run gets a soft burst in the Coder's colour.
      if (!TD.fx) return;
      const ss = Array.from(starRow.children);
      if (fxOn()) ss.forEach((x) => { x.style.opacity = '0'; });
      TD.fx.sequence(ss.map((x, k) => () => pause(k ? 120 : 0).then(() => { x.style.opacity = ''; return TD.fx.land(x, { sound: 'place' }); })))
        .then(() => { if (works && st.runs === 1 && starRow.isConnected) { TD.fx.burst(starRow, coder.color); sfx('chime'); } });
    }

    function scoreCard() {
      stopTimers();
      TD.clear(root);
      const totals = G.players.map(() => 0);
      G.rounds.forEach((r) => { totals[r.coder] += r.stars; });
      root.appendChild(h('h2', { class: 'center' }, '📋 Score card'));
      const bar = TD.scorebar(G.players);
      bar.update(totals, -1);
      root.appendChild(bar);
      if (TD.fx) bar.querySelectorAll('.pscore b').forEach((b, i) => { if (totals[i]) TD.fx.count(b, 0, totals[i]); });
      const tbody = h('tbody');
      G.rounds.forEach((r, i) => {
        const p = G.players[r.coder];
        tbody.appendChild(h('tr', null,
          h('td', null, String(i + 1)),
          h('td', null, h('span', { class: 'dot', style: 'background:' + p.color + ';width:14px;height:14px;margin-right:6px;vertical-align:middle' }), p.name),
          h('td', null, r.name, h('br'), h('span', { class: 'muted rb-lvl' }, lvlName(r.lvl))),
          h('td', null, String(r.runs)),
          h('td', null, String(r.firstBugs == null ? '–' : r.firstBugs)),
          h('td', null, '⭐'.repeat(r.stars))));
      });
      root.appendChild(h('div', { class: 'card' }, h('table', { class: 'rb-table' },
        h('thead', null, h('tr', null, ['#', 'Coder', 'Challenge', 'Runs', 'Bugs', 'Stars'].map((x) => h('th', null, x)))), tbody)));
      const kinds = {};
      G.rounds.forEach((r) => Object.entries(r.kinds || {}).forEach(([k, n]) => { kinds[k] = (kinds[k] || 0) + n; }));
      const ranked = BUGS.filter(([k]) => kinds[k]).sort((a, b) => kinds[b[0]] - kinds[a[0]]);
      if (ranked.length) {
        root.appendChild(h('div', { class: 'card mt' }, h('h3', null, '🐞 Bugs you hunted'),
          h('div', { class: 'rb-bugs' }, ranked.map(([k, label]) => h('span', { class: 'rb-bug on', style: 'cursor:default' }, h('span', { class: 'rb-bug-t' }, h('b', null, label)), h('span', { class: 'rb-n' }, '×' + kinds[k])))),
          h('p', { class: 'small muted mt' }, 'Which kind of bug comes up most? What could a Coder check before handing over the program?')));
      }
      // Fair finish: everyone should have the same number of turns as Coder. If not, offer the missing turn first.
      const turns = G.players.map((_, i) => G.rounds.filter((r) => r.coder === i).length);
      const even = turns.every((n) => n === turns[0]);
      const best = Math.max(...totals);
      const leaders = G.players.filter((_, i) => totals[i] === best);
      root.appendChild(h('p', { class: 'center mt' }, best ? (leaders.length > 1 ? 'Level: ' + leaders.map((p) => p.name).join(' and ') + '.' : leaders[0].name + ' has the most stars.') : ''));
      const fewest = Math.min(...turns);
      // The next player with the fewest turns, counting on from the Coder whose turn it is now.
      const behind = G.players.map((_, k) => (G.coder + k) % G.players.length).filter((i) => turns[i] === fewest);
      const unevenBox = h('div', { class: 'card mt center rb-uneven hidden' });
      const finish = (byAverage) => {
        root.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        const players = G.players;
        // With uneven turns: compare stars per challenge. Someone who never coded can't be compared: no winner.
        const avg = totals.map((t, i) => (turns[i] ? t / turns[i] : null));
        let score = totals, msg, why, winners;
        if (byAverage && turns.some((n) => !n)) {
          winners = [];
          msg = 'No winner this time';
          why = players.filter((_, i) => !turns[i]).map((p) => p.name).join(' and ') + ' did not get a turn as Coder. Stars: '
            + players.map((p, i) => p.name + ' ' + totals[i] + ' ⭐').join(' · ');
        } else {
          if (byAverage) score = avg;
          const top = Math.max(...score);
          winners = top > 0 ? players.filter((_, i) => score[i] === top) : [];
          msg = winners.length ? (winners.length > 1 ? 'A tie: ' + winners.map((p) => p.name).join(' and ') : winners[0].name + ' wins') : 'Game over';
          const fmt = (v) => (Math.round(v * 10) / 10).toString();
          why = players.map((p, i) => ({ p, i })).sort((x, y) => score[y.i] - score[x.i])
            .map(({ p, i }) => p.name + ' ' + (byAverage ? fmt(avg[i]) + ' (' + totals[i] + ' ⭐ in ' + turns[i] + ' challenge' + (turns[i] > 1 ? 's' : '') + ')' : totals[i] + ' ⭐')).join(' · ');
          if (byAverage) why = 'Stars per challenge: ' + why;
        }
        TD.store.del('robot:game');
        G = { players, coder: 1 % players.length, rounds: [] };
        save();
        // The winner's stars light up on the score card first; then a new card starts and the end card shows.
        const cells = bar.querySelectorAll('.pscore');
        const lit = winners.map((w) => cells[players.indexOf(w)]).filter(Boolean);
        if (TD.fx && lit.length) { TD.fx.glowLine(lit, winners.length === 1 ? winners[0].color : null, { sound: 'win-soft' }); if (winners.length === 1) TD.fx.burst(lit[0], winners[0].color); }
        (lit.length ? pause(900) : Promise.resolve()).then(() => {
          if (!bar.isConnected) return;
          roles();
          TD.gameOver({ title: msg + (winners.length ? '!' : '.'), sub: why + '. A new score card starts with the next Coder.', color: winners.length === 1 ? winners[0].color : null,
            winner: winners.length ? (winners.length === 1 ? winners[0] : winners) : null, players });
        });
      };
      const finBtn = h('button', { class: 'btn ghost', onclick: (e) => {
        if (e.currentTarget.disabled) return;
        if (even || !G.rounds.length) { finish(false); return; }
        // Uneven turns: ask before finishing.
        const who = behind.map((i) => G.players[i]);
        const next = who[0];
        TD.clear(unevenBox);
        unevenBox.appendChild(h('h3', null, '⚖️ One more turn first?'));
        unevenBox.appendChild(h('p', null, who.map((p) => p.name).join(' and ') + (fewest ? (who.length > 1 ? ' have' : ' has') + ' had fewer turns as Coder.' : (who.length > 1 ? " haven't" : " hasn't") + ' been the Coder yet.')
          + (who.length === 1 ? ' One more challenge for ' + next.name + ' evens it up.' : ' One more challenge each evens it up.')));
        unevenBox.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn primary big', style: '--pc:' + next.color, onclick: () => { G.coder = G.players.indexOf(next); save(); roles(); } }, 'Play ' + next.name + '’s turn'),
          h('button', { class: 'btn ghost', onclick: () => finish(true) }, 'Finish anyway')));
        unevenBox.appendChild(h('p', { class: 'small muted mt' }, turns.some((n) => !n)
          ? 'Finish anyway: nobody wins, because ' + G.players.filter((_, i) => !turns[i]).map((p) => p.name).join(' and ') + ' had no turn.'
          : 'Finish anyway: stars per challenge decide, so fewer turns is not a loss.'));
        unevenBox.classList.remove('hidden');
        unevenBox.scrollIntoView({ block: 'nearest', behavior: TD.fx && TD.fx.still() ? 'auto' : 'smooth' });
      } }, 'Finish');
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: roles }, 'Next challenge ›'), finBtn));
      root.appendChild(unevenBox);
    }

    setup();
    return () => { stopTimers(); tour.stop(); };
  },
});
