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
    <h3>What you need</h3>
    <p>A pencil and paper for each player. For some challenges: a few coins, some playing cards, or a sheet of paper to fold.</p>
    <h3>Goal</h3>
    <p>The <b>Coder</b> writes a <b>program</b> (a list of instructions) so that the <b>Robots</b> make the secret target without seeing it.</p>
    <h3>Setting up</h3>
    <ul>
      <li>Type in the names. The first player is the first Coder. Everyone else is a Robot.</li>
      <li>Pick a level: Draw, Loops, Build, Fold, Seated moves, or Mixed.</li>
      <li>Beginners: choose <b>Plain English allowed</b>. For a harder game: <b>Commands only</b>. <b>Mixed</b> gives the first player plain English and everyone else commands only.</li>
    </ul>
    <h3>On your turn</h3>
    <ol>
      <li>Robots look away. The Coder taps to see the secret target.</li>
      <li>The Coder writes the program on paper, one instruction on each line.</li>
      <li>The Coder hands the paper to the Robots and stays silent. No pointing, no faces.</li>
      <li>The Robots read each line out loud and do exactly what it says. Nothing more.</li>
      <li>Reveal the target and compare. Does it match? If not, there are <b>bugs</b>. A bug is a line that made the Robot go wrong, or a line that is missing.</li>
      <li><b>Bug hunt.</b> The Robots run the program again, slowly, one line at a time. The Coder watches and says "Stop!" at the first line where things go wrong. Circle that line, fix it, and hunt for the next one.</li>
      <li>The Robots run the fixed program on a clean space.</li>
      <li>Swap: the next player becomes the Coder.</li>
    </ol>
    <h3>How to win</h3>
    <p>The Coder earns stars: 3 if the program works the first time, 2 if it works after fixing, 1 for a good try. Tap <b>Finish</b> on the score card to see who has the most.</p>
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
    <p><b>Bug example:</b> leave out line 4 and the Robot never turns. It draws one long straight line, 12 cm. That is 1 bug.</p>
    <p>The lines inside <b>REPEAT 4 TIMES [ … ]</b> happen four times. That draws the four sides of a square with only six lines of program.</p>
    <h3>Robot rules</h3>
    <ul>
      <li>Do exactly what is written, one line at a time, in order.</li>
      <li>Do nothing that is not written. No guessing what the Coder meant.</li>
      <li>If a line makes no sense, say "Does not compute" and skip it.</li>
      <li>If a line leaves something out, like how long or which way, the Robot chooses. Robots may choose something silly.</li>
      <li>Start with the pencil on a dot in the middle of the page, pointing to the top of the page.</li>
    </ul>
    <h3>Tips</h3>
    <ul>
      <li>Coders: before you hand it over, read your program and pretend you are the Robot.</li>
      <li>Say how long each line is, and which way to turn.</li>
      <li>Swap often. Being the Robot shows you which instructions are clear.</li>
    </ul>
    <h3>Kinds of bug</h3>
    <p>In the bug hunt, name each bug you find: a <b>wrong number</b>, a <b>wrong turn</b>, a <b>missing line</b>, lines in the <b>wrong order</b>, or a line a Robot could <b>read two ways</b>. The score card counts them. After a few rounds, look: which kind of bug do you make most?</p>
    <h3>Playing an adult vs a child</h3>
    <p>Choose <b>Mixed</b> commands: the first player may write plain English, the grown-ups use commands only. Grown-ups can also take the 2-minute writing time while the child takes 6: say it out loud and watch the clock by eye.</p>
    <h3>Fun fact</h3>
    <p>Real computers work like your Robots: they follow each instruction exactly, even when it is wrong. The word "bug" for a mistake in a program is older than computers. Engineers used it for faults in machines long before.</p>
    <h3>Make it yours</h3>
    <ul>
      <li>Invent a new command, like JUMP or SPIN, and agree what it means before you start.</li>
      <li>Make your own target: one player draws a secret picture, and the Coder writes the program for it.</li>
    </ul>`,

  mount(root) {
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
.game-robot .rb-bot .arm { transform-origin: 50% 0; animation: rb-wave 1.6s ease-in-out infinite; }
@keyframes rb-wave { 0%,100% { transform: rotate(0); } 50% { transform: rotate(-18deg); } }
.game-robot .rb-bot .eye { animation: rb-blink 4s infinite; transform-origin: center; transform-box: fill-box; }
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
.game-robot .rb-bug b { display: block; }
.game-robot .rb-bug small { color: var(--muted); font-weight: 600; }
.game-robot .rb-bug.on { border-color: var(--coral); background: #fff0ea; box-shadow: 0 3px 0 #f0b9a5; }
@media (max-width: 520px) { .game-robot .rb-target h2 { font-size: 1.3rem; } .game-robot .rb-moves { font-size: 1.1rem; } }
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
      { lvl: 'draw', name: 'A smiley face', note: 'A circle about 6 cm wide, two dot eyes, a smile.', svg: S('<circle cx="100" cy="100" r="72"/><circle cx="74" cy="82" r="7" fill="#23303a"/><circle cx="126" cy="82" r="7" fill="#23303a"/><path d="M64 120 Q100 158 136 120"/>') },
      { lvl: 'draw', name: 'A house', note: 'A box, a triangle roof on top and a door.', svg: S('<rect x="50" y="90" width="100" height="80"/><path d="M40 90 L100 36 L160 90 Z"/><rect x="88" y="130" width="24" height="40"/>') },
      { lvl: 'draw', name: 'A staircase', note: 'Four steps going up to the right. Each step about 1 cm.', svg: S('<path d="M30 170 H170 V30 H135 V65 H100 V100 H65 V135 H30 Z"/>') },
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
    const stopTimers = () => { timers.forEach((t) => t.stop()); timers = []; };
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
      if (saved && saved.rounds.length) {
        root.appendChild(h('div', { class: 'card center mb' },
          h('p', null, 'Score card in progress: ' + saved.players.map((p) => p.name).join(', ') + ', ' + saved.rounds.length + ' challenge' + (saved.rounds.length > 1 ? 's' : '') + '.'),
          h('div', { class: 'row center mt' },
            h('button', { class: 'btn sun', onclick: () => { G = saved; roles(); } }, 'Carry on'),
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
      root.appendChild(refCard(false));
    }

    const rolesRow = () => h('div', { class: 'rb-roles' }, G.players.map((p, i) => h('span', {
      class: 'rb-role' + (i === G.coder ? ' coder' : ''), style: '--pc:' + p.color,
    }, (i === G.coder ? '💻 ' : '🤖 ') + p.name + (i === G.coder ? ': Coder' : ': Robot'))));

    function roles() {
      stopTimers();
      TD.clear(root);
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
    }

    function targetView(ch) {
      const box = h('div', { class: 'rb-target' },
        h('div', { class: 'tag muted small' }, lvlName(ch.lvl).toUpperCase()),
        h('h2', null, ch.name));
      if (ch.svg) box.appendChild(h('div', { html: ch.svg }));
      if (ch.moves) box.appendChild(h('p', { class: 'rb-moves mt' }, ch.moves));
      if (ch.note) box.appendChild(h('p', { class: 'muted' }, ch.note));
      if (ch.steps) box.appendChild(h('div', null,
        h('p', { class: 'small mt' }, h('b', null, 'How to fold it (only the Coder reads this):')),
        h('ol', { class: 'rb-steps' }, ch.steps.map((s) => h('li', null, s)))));
      return box;
    }

    async function secret(ch) {
      stopTimers();
      TD.clear(root);
      const coder = G.players[G.coder];
      await TD.passTo(coder, 'Robots, look away. Only the Coder sees the target.');
      TD.clear(root);
      const holder = h('div');
      let cur = ch;
      const paint = () => { TD.clear(holder); holder.appendChild(targetView(cur)); };
      paint();
      root.appendChild(h('div', { class: 'rb-step' }, 'Secret target · for ' + coder.name + ' only'));
      root.appendChild(holder);
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn ghost', onclick: () => { cur = deckFor(level).next(); paint(); TD.beep('tick'); } }, '🔄 A different one')));
      root.appendChild(h('p', { class: 'center mt' }, 'Write your program on paper. One command on each line.'));
      const coachList = TD.get('robot').coach;
      let ci = TD.rand(coachList.length);
      const cq = h('span', null, coachList[ci]);
      root.appendChild(h('div', { class: 'card mt row' }, h('span', { style: 'font-size:1.8rem' }, '🧢'),
        h('div', { style: 'flex:1 1 200px' }, h('b', { class: 'small muted' }, 'Thinking cap'), h('br'), cq),
        h('button', { class: 'btn ghost', onclick: () => { ci = (ci + 1) % coachList.length; cq.textContent = coachList[ci]; } }, 'Another')));
      const t = mkTimer({ seconds: writeMin * 60, label: 'Write the program', small: true });
      root.appendChild(h('div', { class: 'mt' }, t));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: () => run(cur, { runs: 1, firstBugs: null }) }, 'My program is ready')));
      root.appendChild(refCard(true));
    }

    function run(ch, st) {
      stopTimers();
      TD.clear(root);
      const coder = G.players[G.coder];
      root.appendChild(h('div', { class: 'rb-step' }, ch.name ? 'Run ' + st.runs : ''));
      root.appendChild(rolesRow());
      root.appendChild(h('div', { class: 'prompt' },
        h('div', { html: BOT(G.players[(G.coder + 1) % G.players.length].color) }),
        h('div', { class: 'rb-silent' }, '🤫'),
        h('div', null, 'Robots, run the program'),
        h('div', { class: 'sub' }, coder.name + ' hands over the paper and stays silent. Read each line out loud, then do it.')));
      root.appendChild(h('div', { class: 'card mt' }, robotRules()));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: () => reveal(ch, st) }, 'Program finished: reveal the target')));
      TD.beep('good');
    }

    function reveal(ch, st) {
      stopTimers();
      TD.clear(root);
      root.appendChild(h('div', { class: 'rb-step' }, 'Run ' + st.runs + ' · Compare'));
      root.appendChild(targetView(ch));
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
      root.appendChild(h('div', { class: 'prompt' },
        h('div', null, '🔎 Bug hunt'),
        h('div', { class: 'sub' }, 'Find the first line that went wrong. That is where the bug is, or just before it.')));
      root.appendChild(h('div', { class: 'card mt' }, h('ol', { class: 'rb-steps', style: 'max-width:none' },
        h('li', null, 'Robots: start again on a clean space. Read one line, do it, then wait.'),
        h('li', null, coder.name + ': watch the Robot and the target. Say “Stop!” at the first line where the Robot goes wrong.'),
        h('li', null, 'Circle that line on the program. What kind of bug is it? Tap it below.'),
        h('li', null, 'Fix the line. Then carry on, one line at a time, to hunt for the next bug.'))));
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
          onclick: () => { found[k] = (found[k] || 0) + 1; log.push(k); TD.beep('tick'); paint(); },
        }, h('b', null, label + (found[k] ? ' ×' + found[k] : '')), h('small', null, sub))));
        sum.textContent = total() ? 'Bugs found: ' + total() + '.' : 'Tap the kind of each bug you find.';
        again.disabled = !total();
        again.textContent = total() ? 'Run the fixed program' : 'Name a bug first';
        undo.disabled = !total();
      };
      const undo = h('button', { class: 'btn ghost', onclick: () => { const k = log.pop(); if (k) { found[k]--; paint(); } } }, 'Undo last bug');
      root.appendChild(h('div', { class: 'card' }, h('h3', null, 'What kind of bug?'), chips, sum));
      root.appendChild(h('div', { class: 'row center mt' }, again,
        h('button', { class: 'btn ghost', onclick: () => { keep(); done(ch, st, false); } }, 'Stop here'), undo));
      paint();
    }

    function done(ch, st, works) {
      stopTimers();
      const stars = works ? (st.runs === 1 ? 3 : 2) : 1;
      G.rounds.push({ coder: G.coder, name: ch.name, lvl: ch.lvl, runs: st.runs, firstBugs: st.firstBugs, kinds: st.kinds || {}, stars });
      const coder = G.players[G.coder];
      G.coder = (G.coder + 1) % G.players.length;
      save();
      TD.clear(root);
      const next = G.players[G.coder];
      const msg = works ? (st.runs === 1 ? 'It worked first time' : 'Fixed and working') : 'Good try';
      root.appendChild(h('div', { class: 'prompt' },
        h('div', { style: 'font-size:2.4rem' }, '⭐'.repeat(stars)),
        h('div', null, msg),
        h('div', { class: 'sub' }, coder.name + ' gets ' + stars + ' star' + (stars > 1 ? 's' : '') + '. Next Coder: ' + next.name + '. ' +
          G.players.filter((_, i) => i !== G.coder).map((p) => p.name).join(' and ') + (G.players.length > 2 ? ' are the Robots.' : ' is the Robot.'))));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: roles }, 'Next challenge ›'),
        h('button', { class: 'btn ghost', onclick: scoreCard }, 'Score card')));
      if (works && st.runs === 1) TD.celebrate(msg + '!', coder.name + ' wrote a bug-free program.', coder.color);
      else TD.beep('done');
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
          h('div', { class: 'rb-bugs' }, ranked.map(([k, label]) => h('span', { class: 'rb-bug on', style: 'cursor:default' }, h('b', null, label + ' ×' + kinds[k])))),
          h('p', { class: 'small muted mt' }, 'Which kind of bug comes up most? What could a Coder check before handing over the program?')));
      }
      const best = Math.max(...totals);
      const leaders = G.players.filter((_, i) => totals[i] === best);
      root.appendChild(h('p', { class: 'center mt' }, best ? (leaders.length > 1 ? 'Level: ' + leaders.map((p) => p.name).join(' and ') + '.' : leaders[0].name + ' has the most stars.') : ''));
      root.appendChild(h('div', { class: 'row center mt' },
        h('button', { class: 'btn primary big', onclick: roles }, 'Next challenge ›'),
        h('button', { class: 'btn ghost', onclick: () => {
          const msg = best ? (leaders.length > 1 ? 'A tie: ' + leaders.map((p) => p.name).join(' and ') : leaders[0].name + ' wins') : 'Game over';
          const players = G.players;
          TD.store.del('robot:game');
          G = { players, coder: 1 % players.length, rounds: [] };
          save();
          roles();
          TD.gameOver({ title: msg + '!', sub: best + ' stars. A new score card starts with the next Coder.', color: leaders[0].color });
        } }, 'Finish')));
    }

    setup();
    return stopTimers;
  },
});
