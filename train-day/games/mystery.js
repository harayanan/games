// games/mystery.js — Mystery on the Night Train: a co-operative detective story in 4 chapters + accusation.
// Progress (chapter, clues found, puzzles solved, hints) is saved with TD.store under 'mystery:v1'.
//
// SOLUTION LOGIC (kept here so the story can be checked):
//   Chef Rosa Bell leaves compartment 3 when the train departs Fennick (20:50) and returns 10 min after it
//   departs Oxley (22:20 + 10 = 22:30): 100 minutes. Door locked before and after; window opens 10 cm only.
//   Keys: Rosa's own (with her), Mr Hart's master key (on his belt all evening), the spare key (given to Ivy).
//   Ivy claims she lost the spare key in the corridor before 21:00; it is found at 22:45 by the water tap with a
//   chocolate smudge on its label. Hot chocolate only comes from Ravi's trolley; he sold one in carriage 3, to
//   compartment 5, at 21:37 (receipt). Tunnel 21:35–21:45.
//   Quill (code: SOMEONE USED A KEY) saw at 21:40, in the tunnel, someone leave compartment 3 with something under
//   an arm, lock it with a key, and hurry to the carriage-4 end, into a compartment (end door did not bang).
//   Map: 1 at dining-car end, 6 at carriage-4 end. Dora "right next to dining car door" -> 1. Quill "Mrs Pim's dog is
//   my next-door neighbour" -> 2. Felix "Rosa's compartment is next to mine" -> 2 or 4 -> 4. Ivy "not at either end"
//   -> 5 (2,3,4 taken). Nina -> 6. So the carriage-4 end holds Felix (4), Ivy (5), Nina (6).
//   Felix: in the dining car 20:55–22:35 (Tomas), spilled custard as the tunnel began, still dabbing when it ended (Rosa).
//   Nina: in the observation car 21:00–22:00 (the family saw her; camera photos, 21:58 shows the family's reflection).
//   Ivy: "never opened my door, slept 21:00–22:30" — broken by the 21:37 receipt for compartment 5, and the chocolate key.
//   Why: Biscuit's torn draft letter to the judges in green ink ("Lemon Cloud Cake was my idea ... page 12 ... my own
//   hand"); Ivy writes in green ink; page 12 is the Lemon Cloud Cake. Culprit: Ivy, spare key in the tunnel, for credit.
//   Chapter 4's puzzle only asks who can prove where they were at 21:40 (Felix: Rosa or Tomas; Nina: the family, since
//   her tunnel photos are black; Ivy: nothing). It never names the thief. The accusation then asks who, how, why and
//   which clue breaks the thief's own story (the receipt: compartment 5's door opened at 21:37). Checked by brute force
//   over every combination of answers (900 accusations, 343 chapter 4 answers): exactly one accusation fits.
(function () {
  'use strict';
  const KEY = 'mystery:v1';

  // ---------------------------------------------------------------- illustrations
  const TITLE_SVG = `<svg viewBox="0 0 640 260" class="md-hero-svg" role="img" aria-label="A night train crossing hills under the moon">
  <defs>
    <linearGradient id="mdSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2430"/><stop offset="1" stop-color="#2b5566"/></linearGradient>
    <radialGradient id="mdMoon" cx=".4" cy=".4" r=".7"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#f2d98a"/></radialGradient>
    <linearGradient id="mdCar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6f84"/><stop offset="1" stop-color="#163a47"/></linearGradient>
    <linearGradient id="mdWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#f2b632"/></linearGradient>
    <filter id="mdGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>
  <rect width="640" height="260" fill="url(#mdSky)"/>
  <g class="md-stars" fill="#fff">
    <circle cx="40" cy="30" r="1.6"/><circle cx="120" cy="60" r="1.2"/><circle cx="200" cy="22" r="1.8"/><circle cx="270" cy="70" r="1.1"/>
    <circle cx="330" cy="35" r="1.5"/><circle cx="420" cy="18" r="1.2"/><circle cx="470" cy="66" r="1.7"/><circle cx="600" cy="40" r="1.3"/>
    <circle cx="90" cy="100" r="1"/><circle cx="380" cy="95" r="1.1"/><circle cx="560" cy="98" r="1"/><circle cx="160" cy="120" r=".9"/>
  </g>
  <circle cx="520" cy="66" r="44" fill="#f2d98a" opacity=".35" filter="url(#mdGlow)"/>
  <circle cx="520" cy="66" r="34" fill="url(#mdMoon)"/>
  <circle cx="508" cy="58" r="5" fill="#e8cf86" opacity=".7"/><circle cx="530" cy="78" r="7" fill="#e8cf86" opacity=".6"/>
  <path d="M0 190 Q90 130 190 170 T380 160 T640 150 V260 H0Z" fill="#163a47"/>
  <path d="M0 210 Q120 175 250 200 T520 190 T640 196 V260 H0Z" fill="#10303b"/>
  <rect x="0" y="222" width="640" height="6" fill="#4b3a2a"/>
  <g fill="#6b5641">${Array.from({ length: 33 }, (_, i) => `<rect x="${i * 20 + 4}" y="228" width="10" height="4" rx="1"/>`).join('')}</g>
  <g class="md-train">
    <path d="M520 214 h-46 v-44 q0 -10 10 -10 h22 q14 0 14 16z" fill="url(#mdCar)" stroke="#0b2129" stroke-width="2"/>
    <rect x="482" y="170" width="18" height="16" rx="3" fill="url(#mdWin)"/>
    <rect x="500" y="146" width="10" height="16" rx="2" fill="#0b2129"/>
    <circle cx="516" cy="200" r="5" fill="#fff4c4"/>
    <path d="M520 196 L640 176 L640 222 Z" fill="#fff4c4" opacity=".18"/>
    ${[0, 1, 2, 3].map((c) => {
      const x = 360 - c * 112;
      return `<rect x="${x}" y="168" width="104" height="46" rx="8" fill="url(#mdCar)" stroke="#0b2129" stroke-width="2"/>
      <rect x="${x}" y="168" width="104" height="7" rx="3" fill="#3f8aa1" opacity=".6"/>
      ${[0, 1, 2, 3].map((w) => `<rect x="${x + 10 + w * 23}" y="180" width="16" height="14" rx="3" fill="url(#mdWin)" opacity="${(c + w) % 3 === 0 ? '.55' : '1'}"/>`).join('')}
      <rect x="${x + 4}" y="204" width="96" height="3" fill="#f2b632" opacity=".7"/>
      <circle cx="${x + 22}" cy="216" r="7" fill="#1b2a31" stroke="#8aa" stroke-width="2"/><circle cx="${x + 82}" cy="216" r="7" fill="#1b2a31" stroke="#8aa" stroke-width="2"/>
      <rect x="${x + 104}" y="190" width="8" height="6" fill="#0b2129"/>`;
    }).join('')}
    <circle cx="482" cy="216" r="7" fill="#1b2a31" stroke="#8aa" stroke-width="2"/><circle cx="508" cy="216" r="7" fill="#1b2a31" stroke="#8aa" stroke-width="2"/>
  </g>
  <g class="md-steam" fill="#dfe9ec"><circle cx="505" cy="134" r="8" opacity=".5"/><circle cx="492" cy="118" r="11" opacity=".35"/><circle cx="474" cy="100" r="14" opacity=".2"/></g>
</svg>`;

  let mapN = 0;
  const mapSVG = (names) => {
    const u = 'm' + (mapN++);
    let s = `<svg viewBox="0 0 640 250" class="md-map" role="img" aria-label="Map of carriage 3">
    <defs><linearGradient id="mdFloor${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe4cf"/><stop offset="1" stop-color="#e2d3b6"/></linearGradient>
    <filter id="mdSh${u}" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#23303a" flood-opacity=".22"/></filter></defs>
    <g filter="url(#mdSh${u})">
    <rect x="4" y="24" width="72" height="184" rx="12" fill="#fbeccd" stroke="#b9860f" stroke-width="2"/>
    <rect x="564" y="24" width="72" height="184" rx="12" fill="#dcecf0" stroke="#1f4e5f" stroke-width="2"/>
    <rect x="80" y="24" width="480" height="184" rx="10" fill="url(#mdFloor${u})" stroke="#23303a" stroke-width="3"/></g>
    <text x="40" y="116" class="md-map-end" transform="rotate(-90 40 116)">Dining car</text>
    <text x="600" y="116" class="md-map-end" transform="rotate(90 600 116)">Carriage 4</text>
    <text x="40" y="236" class="md-map-small">◀ food</text><text x="600" y="236" class="md-map-small">you ▶</text>`;
    for (let i = 0; i < 6; i++) {
      const x = 80 + i * 80, n = i + 1, nm = names[n] || '';
      const known = n === 3;
      s += `<rect x="${x + 4}" y="28" width="72" height="116" rx="8" fill="${known ? '#fff3d6' : nm ? '#ffffff' : '#f9f5ec'}" stroke="#23303a" stroke-width="2"/>
      <rect x="${x + 12}" y="36" width="56" height="26" rx="5" fill="#c9dde3" opacity=".8"/>
      <text x="${x + 40}" y="92" class="md-map-num">${n}</text>
      <text x="${x + 40}" y="124" class="md-map-name">${TD.esc(nm || '?')}</text>
      <rect x="${x + 26}" y="140" width="28" height="8" rx="3" fill="#2a9d8f"/>`;
    }
    s += `<text x="170" y="184" class="md-map-cor">corridor</text><text x="470" y="184" class="md-map-cor">corridor</text>
    <g transform="translate(320 170)"><circle r="12" fill="#dcecf0" stroke="#1f4e5f" stroke-width="2"/><text y="5" class="md-map-tap">💧</text></g>
    <text x="320" y="200" class="md-map-small">water tap and bin</text>
    </svg>`;
    return s;
  };

  const photo = (t, kind, cap) => `<figure class="md-ph md-ph-${kind}"><div class="md-ph-img">${
    kind === 'lake' ? '<span>🌙</span><i class="md-ph-water"></i>' : kind === 'hills' ? '<span>⛰️</span>' : kind === 'stars' ? '<span>✨</span>' : kind === 'cards' ? '<span>✨</span><b>🃏👤👤👤</b>' : ''
  }</div><figcaption><b>${t}</b>${cap}</figcaption></figure>`;

  const portrait = (emoji, color, extra) => `<div class="md-por" style="--pc:${color}"><span>${emoji}</span>${extra ? `<i>${extra}</i>` : ''}</div>`;
  const say = (por, who, desc, quote) => `<div class="md-say">${por}<div><b>${who}</b><div class="md-desc">${desc}</div></div></div><blockquote>${quote}</blockquote>`;

  // ---------------------------------------------------------------- the story
  const CH = [
    {
      title: 'The Missing Blue Book',
      scene: [
        ['p', [
          'The Night Lantern is a sleeper train. It left Port Avel at 19:30, and it will reach Highmoor at 07:15 tomorrow morning. Each carriage has a long corridor down one side, and little rooms with beds called compartments.',
          'You three spent the evening in the observation car at the back of the train, playing cards under the big windows. A reporter in a yellow coat was there too, taking photos of the sky. At 22:15 you walked back to your compartment in carriage 4.']],
        ['k', [
          'At 22:30 you hear a cry from carriage 3, next door. “My book! My Blue Book is gone!”',
          'You look into the corridor. A woman in a white chef’s jacket is holding an empty bag. It is Chef Rosa Bell. She is famous. Her Lemon Cloud Cake won the Golden Whisk prize last year, and tomorrow she is baking at the Highmoor Winter Fair.']],
        ['p', [
          'The conductor, Mr Sol Hart, hurries along the corridor. He listens to Chef Bell, then turns to you. “I saw you three doing puzzles at teatime,” he says. “I need sharp eyes tonight. Will you help?”',
          'Chef Bell wipes her eyes. “My grandmother started that book a hundred years ago. Please find it.”',
          'Nobody is hurt. But someone on this train has the Blue Book.']],
      ],
      clues: [
        { id: 'rosa', icon: '👩‍🍳', title: 'Chef Bell’s story', body: say(portrait('👩‍🍳', '#e4572e'), 'Chef Rosa Bell', 'Compartment 3', '“I was writing a new idea in my Blue Book in compartment 3. When the train pulled out of Fennick, I put the book in my bag, locked my door and went to the dining car for dinner.<br><br>I came back ten minutes after the train left Oxley. My door was still locked, just as I left it. But my bag was open, and the Blue Book was gone.”') },
        { id: 'timetable', icon: '🕰️', title: 'The timetable', body: `<div class="md-tt"><div class="md-tt-head">🚂 NIGHT LANTERN · Port Avel to Highmoor</div>
          <table><thead><tr><th>Station</th><th>Arrives</th><th>Departs</th></tr></thead><tbody>
          <tr><td>Port Avel</td><td>–</td><td>19:30</td></tr>
          <tr><td>Fennick</td><td>20:44</td><td>20:50</td></tr>
          <tr class="md-tt-tun"><td>Greyfell Tunnel</td><td colspan="2">in 21:35 · out 21:45</td></tr>
          <tr><td>Oxley</td><td>22:10</td><td>22:20</td></tr>
          <tr><td>Mirren</td><td>23:55</td><td>00:05</td></tr>
          <tr><td>Highmoor</td><td>07:15</td><td>–</td></tr></tbody></table>
          <p class="md-tt-foot">Times use the 24-hour clock: 20:50 is ten to nine in the evening. “Departs” means the train pulls out.</p></div>` },
        { id: 'room', icon: '🚪', title: 'Compartment 3', body: `<ul class="md-list">
          <li><b>Door:</b> locks with a key. Nothing is broken or scratched.</li>
          <li><b>Window:</b> a sign says <span class="md-sign">This window opens 10 cm only</span> 10 cm is far too small for a person to climb through.</li>
          <li><b>Bag:</b> open. Chef Bell’s purse, glasses and a bag of lemon sweets are still inside. Only the book is missing.</li></ul>` },
        { id: 'book', icon: '📘', title: 'The Blue Book', body: `<div class="md-book"><div class="md-book-cover"><span>Recipes</span><i></i></div><div>
          <p>A small book with a blue cloth cover and a silver clasp. Rosa’s grandmother started it 100 years ago.</p>
          <p>Grandmother wrote in <b style="color:#7a4a1e">brown ink</b>. Rosa writes in <b>black ink</b>. Ivy Marsh, Rosa’s assistant, writes in <b style="color:#1d8a4a">green ink</b>: she copies recipes in when Rosa’s hands are covered in flour.</p>
          <p><b>Page 12</b> is the Lemon Cloud Cake, the cake that won the Golden Whisk prize last year.</p></div></div>` },
        { id: 'keys', icon: '🔑', title: 'Mr Hart on keys', body: say(portrait('👨‍✈️', '#1f4e5f'), 'Mr Sol Hart', 'The conductor', '“Every compartment door locks with a key, and each passenger gets one key. I have a master key that opens every door. It is on a chain on my belt, and it has not left me all evening. I was in the guard’s van at the front of the train from Fennick to Oxley.<br><br>This afternoon Chef Bell asked for a spare key to compartment 3 for her assistant, Miss Ivy Marsh. I gave the spare key to Miss Marsh myself.”') },
        { id: 'oxley', icon: '🚉', title: 'Mr Hart on the Oxley stop', body: say(portrait('👨‍✈️', '#1f4e5f'), 'Mr Sol Hart', 'The conductor', '“We stopped at Oxley from 22:10 to 22:20. Only one door was open, and I stood next to it the whole time. Two sacks of post came on. Nobody got off. So the Blue Book is still on this train.”') },
      ],
      notebook: 'Write <b>CASE NOTEBOOK</b> on the cover. On the first page draw a long line for a <b>timeline</b> (a line that shows when things happened, in order). Write 20:00 at the left end and 23:00 at the right end. Mark the tunnel (21:35 to 21:45) and the Oxley stop (22:10 to 22:20). When you solve the puzzle, mark when Chef Bell left and when she came back.',
      puzzle: {
        id: 'p1', type: 'number', unit: 'minutes',
        q: 'How many minutes was the Blue Book alone in the locked compartment?',
        hints: [
          'Chef Bell left “when the train pulled out of Fennick”. Which column of the timetable tells you when a train pulls out? And when did she come back?',
          'She left at 20:50. The train left Oxley at 22:20, and she came back 10 minutes later, at 22:30. From 20:50 to 21:50 is 60 minutes. How many more minutes from 21:50 to 22:30?',
        ],
        answer: '100 minutes',
        check(v) {
          const n = parseMinutes(v);
          if (n === 100) return true;
          if (isNaN(n)) return 'Type a number of minutes, like 45.';
          if (n === 106 || n === 96) return 'Close. Did Chef Bell leave when the train arrived at Fennick, or when it pulled out?';
          if (n === 90 || n === 80) return 'Close. She came back ten minutes after the train left Oxley. When was that?';
          if (n === 140 || n === 40) return 'Check your counting. From 20:50 to 21:50 is one hour, which is 60 minutes. Keep going from there.';
          return 'Not quite. Find the time she left and the time she came back, then count the minutes between them.';
        },
        solved: 'The book was alone from 20:50 to 22:30. In those 100 minutes someone opened a locked door. Nobody got off at Oxley, so the book is still on the train.',
      },
    },
    {
      title: 'Five Passengers',
      scene: [
        ['k', [
          'Mr Hart knocks on every door in carriage 3. Five sleepy passengers come out into the corridor. Some are in dressing gowns. One has a little dog under her arm.',
          'Chef Bell looks at them one by one. “One of you has my book,” she says quietly.']],
        ['p', [
          'You open your notebook and start asking questions. Everyone has something to say. Some of them might have a reason to want the Blue Book. A reason like that is called a <b>motive</b>. Where a person says they were at the time is called their <b>alibi</b>.']],
        ['k', [
          'Then Mr Hart holds up something small and shiny. “I just found this on the floor,” he says. It is the spare key to compartment 3.',
          'Professor Quill tears a page from his crossword book, writes on it, and hands it to you. “Read it later,” he whispers.']],
      ],
      clues: [
        { id: 'felix', icon: '🎀', title: 'Felix Crumb', body: say(portrait('🧑‍🍳', '#e4572e', '🎀'), 'Mr Felix Crumb', 'A big man in a red bow tie. He writes notes about every pudding with a stubby pencil.', '“Rosa Bell beat me at the Golden Whisk last year with her Lemon Cloud Cake. That prize should have been mine! But I don’t need her book. This year my Ginger Thunder Cake will win, fair and square.<br><br>I was in the dining car from 20:55 until 22:35. Ask anyone.”') },
        { id: 'ivy', icon: '🧣', title: 'Ivy Marsh', body: say(portrait('👩', '#2a9d8f', '🧣'), 'Miss Ivy Marsh', 'Chef Bell’s assistant. Quiet, with a long green scarf that she keeps twisting.', '“I carry Chef Bell’s bags and copy out her recipes. I went to bed at 21:00 because I was so tired. I put my earplugs in and slept until Chef Bell knocked on my door at 22:30.<br><br>The spare key? I had it this afternoon. I think it fell out of my pocket in the corridor before I went to bed.”') },
        { id: 'quill', icon: '🧩', title: 'Professor Otto Quill', body: say(portrait('👴', '#7b5ea7', '🧩'), 'Professor Otto Quill', 'A thin man in a grey cardigan. He loves codes and collects old books.', '“A recipe book a hundred years old! Marvellous. I offered to buy it last spring, but Chef Bell said no. Quite right too.<br><br>I was in my compartment all evening doing my crossword, except when I went to the water tap. I did see something. But I never say such things out loud in a corridor. I have written it in code. If you are real detectives, you will read it.”') },
        { id: 'nina', icon: '📷', title: 'Nina Park', body: say(portrait('👩‍💼', '#f2b632', '📷'), 'Miss Nina Park', 'A newspaper reporter in a yellow coat, with a big camera round her neck.', '“I’m writing about the Highmoor Fair for my newspaper. Everyone wants to know the secret of the Lemon Cloud Cake, and Chef Bell won’t talk to me.<br><br>I was in the observation car at the back of the train from 21:00 to 22:00, taking photos of the sky. My camera saves the time on every photo.”') },
        { id: 'dora', icon: '🐶', title: 'Mrs Dora Pim and Biscuit', body: say(portrait('👵', '#7b5ea7', '🐶'), 'Mrs Dora Pim', 'An old lady in a purple shawl, holding a small brown sausage dog called Biscuit.', '“Rosa Bell! Her lemon cake beat mine at the Oxley Village Show twenty years ago. Mine was better.<br><br>I went to bed at 21:00 with Biscuit. He barked once, at about twenty to ten. He always barks in tunnels. Then we slept until all the shouting.”') },
        { id: 'sparekey', icon: '🗝️', title: 'The spare key', body: `<div class="md-key"><svg viewBox="0 0 220 90" aria-hidden="true"><defs><linearGradient id="mdBrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5d77a"/><stop offset="1" stop-color="#b9860f"/></linearGradient></defs>
          <circle cx="40" cy="45" r="24" fill="none" stroke="url(#mdBrass)" stroke-width="10"/><rect x="62" y="40" width="90" height="10" rx="3" fill="url(#mdBrass)"/><rect x="128" y="50" width="8" height="16" fill="url(#mdBrass)"/><rect x="142" y="50" width="8" height="12" fill="url(#mdBrass)"/>
          <path d="M150 30 l58 -6 l4 40 l-58 6z" fill="#fffdf5" stroke="#b9a77a" stroke-width="2"/><text x="181" y="47" text-anchor="middle" font-size="11" font-weight="800" fill="#23303a" transform="rotate(-6 181 47)">COMP. 3</text><text x="182" y="60" text-anchor="middle" font-size="9" fill="#23303a" transform="rotate(-6 182 60)">SPARE</text>
          <ellipse cx="196" cy="60" rx="8" ry="5" fill="#7a4a1e" opacity=".55"/></svg>
          <p>Mr Hart found it at <b>22:45</b> on the corridor floor, by the water tap. There is a paper label on it: <b>COMP. 3 · SPARE</b>.</p>
          <p>There is a sticky brown smudge on the label. You sniff it. It smells of <b>chocolate</b>.</p></div>` },
        { id: 'menu', icon: '🍮', title: 'The dining car menu', body: `<div class="md-menu"><div class="md-menu-h">Night Lantern · Dining Car</div>
          <p><b>Soup</b> · tomato soup with bread</p><p><b>Mains</b> · shepherd’s pie, or vegetable pie</p><p><b>Puddings</b> · apple crumble with custard, treacle tart with custard</p><p><b>Drinks</b> · tea, water, lemonade</p>
          <p class="md-small">Hot chocolate? Ask Ravi at the snack trolley.</p>
          <div class="md-kids"><b>Kids’ corner: the Secret Pudding Code</b><br>To read the code, move each letter <b>3 back</b> in the alphabet. D becomes A, E becomes B, F becomes C.<br>Today’s secret pudding: <span class="md-code">WUHDFOH WDUW</span> = TREACLE TART</div></div>` },
        { id: 'qnote', icon: '✉️', title: 'The professor’s note', body: `<div class="md-paper"><div class="md-code big">VRPHRQH XVHG D NHB</div><div class="md-sig">O. Q.</div></div>
          <p>“I used the pudding code from the dining car menu,” the professor whispers.</p>` },
      ],
      notebook: 'Make a <b>suspect table</b> on a new page. Write the five names down the side: Felix, Ivy, Professor Quill, Nina, Mrs Pim (and Biscuit). Make three columns: <b>Motive</b> (why might they want the book?), <b>Alibi</b> (where do they say they were?) and <b>Who can prove it?</b> Then copy the professor’s code onto paper, leaving a space under each letter for the real letter.',
      puzzle: {
        id: 'p2', type: 'cipher',
        q: 'What does the professor’s note say? Decode it on paper, one letter at a time, then type it here.',
        hints: [
          'What does the menu tell you to do to each letter? Turn the wheel so the inner ring follows that rule. What sits under the D?',
          'With the wheel set to 3, V becomes S, R becomes O, P becomes M: the first word is SOMEONE. In the last word, B goes back past A to the end of the alphabet: B, A, Z, Y.',
        ],
        answer: 'SOMEONE USED A KEY',
        check(v) {
          const t = String(v).toUpperCase().replace(/[^A-Z]/g, '');
          const goal = 'SOMEONEUSEDAKEY';
          if (t === goal) return true;
          if (!t) return 'Type the message you decoded.';
          if (t === 'VRPHRQHXVHGDNHB') return 'That is the code itself. Change each letter 3 back first.';
          if (lev(t, goal) <= 3) return 'Very close. Check each letter again, especially the last word.';
          if (t.startsWith('SOMEONE')) return 'SOMEONE is right. Keep going with the next word.';
          return 'Not quite. Is the wheel set to 3? Decode one letter at a time and write each one down.';
        },
        solved: '“Someone used a key.” The door was not broken and the window was too small, so this fits. Professor Quill nods. “Well done. Now I can tell you the rest.”',
      },
      hunch: 'Before you go on, each detective writes the name of the person they suspect most on a scrap of paper. Fold it and keep it secret. You will open the hunches at the very end.',
    },
    {
      title: 'Who Sleeps Where?',
      scene: [
        ['p', [
          'Professor Quill smiles. “You read my code. Good. Now I will tell you what I saw.” He takes you to the end of the corridor, away from the others, and speaks very quietly.']],
        ['k', [
          'Read what he tells you on the first clue card. To follow the person he saw, you need to know who sleeps where. But Mr Hart’s list of passengers is no help: Biscuit knocked his water bowl over it.',
          'You could just ask, “Who sleeps in number 4?” But then the thief would know what you know, and might hide the book somewhere harder to find. Better to work it out quietly.',
          'Luckily, Mr Hart remembers what each passenger told him when he checked their tickets this afternoon.']],
        ['p', [
          'Just then, Biscuit trots up with a scrap of paper in his mouth. Mrs Pim takes it from him. “He found it in the bin by the water tap,” she says. “Naughty boy.”',
          'The scrap is torn down one side. It is written in green ink.']],
      ],
      clues: [
        { id: 'saw', icon: '👁️', title: 'What the professor saw', body: say(portrait('👴', '#7b5ea7', '🧩'), 'Professor Otto Quill', 'Whispering', '“At 21:40 by my watch, which glows in the dark, I opened my door to go to the water tap. We were in the tunnel, and the corridor lights were dim.<br><br>Someone was stepping out of Chef Bell’s compartment with something under their arm. They locked her door with a key. Then they saw me and hurried away toward the carriage 4 end. I heard a compartment door slide shut. The heavy door at the end of the carriage did not bang, and it always bangs.<br><br>I did not see a face. At the time, I thought it was Chef Bell herself.”') },
        { id: 'map', icon: '🗺️', title: 'Map of carriage 3', body: mapSVG({ 3: 'Chef Bell' }) + '<p class="md-small">Compartment 1 is at the dining car end. Compartment 6 is at the carriage 4 end.</p>' },
        { id: 'list', icon: '📋', title: 'Mr Hart’s soaked list', body: `<div class="md-wet"><div class="md-wet-h">CARRIAGE 3 · PASSENGERS</div><div class="md-smudge">Comp. 1: ░░▒▒░</div><div class="md-smudge">Comp. 2: ▒░░▒▒░</div><div><b>Comp. 3: Chef R. Bell</b></div><div class="md-smudge">Comp. 4: ░▒▒░░</div><div class="md-smudge">Comp. 5: ▒▒░░</div><div class="md-smudge">Comp. 6: ░░▒░▒</div></div><p class="md-small">Only one line can still be read.</p>` },
        { id: 'tDora', icon: '🐾', title: 'Mr Hart remembers: Mrs Pim', body: say(portrait('👵', '#7b5ea7', '🐶'), 'Mrs Pim told him', 'This afternoon', '“Biscuit and I are in the compartment right next to the dining car door. He sniffs the sausages through it all evening.”') },
        { id: 'tQuill', icon: '🧩', title: 'Mr Hart remembers: the professor', body: say(portrait('👴', '#7b5ea7', '🧩'), 'Professor Quill told him', 'This afternoon', '“Mrs Pim’s dog is my next-door neighbour. He snores like a little engine.”') },
        { id: 'tFelix', icon: '🎀', title: 'Mr Hart remembers: Felix', body: say(portrait('🧑‍🍳', '#e4572e', '🎀'), 'Felix Crumb told him', 'This afternoon', '“Rosa Bell’s compartment is right next to mine. I could hear her humming through the wall. Terrible humming.”') },
        { id: 'tIvy', icon: '🧣', title: 'Mr Hart remembers: Ivy', body: say(portrait('👩', '#2a9d8f', '🧣'), 'Ivy Marsh told him', 'This afternoon', '“My compartment is not at either end of the carriage. I like being in the middle.”') },
        { id: 'torn', icon: '📝', title: 'Biscuit’s scrap of paper', body: `<div class="md-torn"><p>Dear Judges of the Highmoor Fair,</p><p>The Lemon Cloud Cake was my id</p><p>Please look at page 12 of the Blu</p><p>It is written in my own hand</p><p>I am not trying to make troub</p><p>I just want my name next to</p></div><p class="md-small">It looks like a first try at a letter. Some words are crossed out. The ink is green.</p>` },
      ],
      notebook: 'Draw carriage 3 as a long box with six compartments in a row. Put the dining car at the left end and carriage 4 at the right end. Write <b>Chef Bell</b> in 3. Fill in the other names as you work them out. Then draw an arrow showing which way the person the professor saw went.',
      puzzle: {
        id: 'p3', type: 'map',
        q: 'Who sleeps in each compartment? Chef Bell is in 3. Choose a name for each of the others.',
        hints: [
          'Which compartment is right next to the dining car door? Who said they sleep there? Then: who is that person’s next-door neighbour?',
          'Mrs Pim is in 1, so the professor is in 2. Felix is next to Chef Bell (3), and 2 is taken, so Felix is in 4. Ivy is not at either end. Which compartments are left?',
        ],
        answer: '1 Mrs Pim, 2 Professor Quill, 3 Chef Bell, 4 Felix, 5 Ivy, 6 Nina',
        solved: 'The person the professor saw hurried to the carriage 4 end and went into a compartment. Three people sleep there: Felix in 4, Ivy in 5 and Nina in 6.',
      },
      hunch: 'New hunch: on a fresh scrap, write the person you suspect most now. Has it changed since chapter 2? Fold it and keep it with your first one.',
    },
    {
      title: 'The Story That Doesn’t Fit',
      scene: [
        ['k', [
          'Your map is finished. Three people sleep at the carriage 4 end: Felix Crumb in 4, Ivy Marsh in 5 and Nina Park in 6. One of them came out of Chef Bell’s compartment at 21:40.',
          'Each of them has a story about where they were. If a story is true, the clues will match it. Test all three.']],
        ['p', [
          'You walk to the dining car. Tomas the waiter is stacking cups. Ravi, who pushes the snack trolley, is counting coins. Chef Bell sits down with a cup of tea and tries to remember.',
          'Think back to your own evening too.']],
      ],
      clues: [
        { id: 'custard', icon: '🍮', title: 'Chef Bell remembers', body: say(portrait('👩‍🍳', '#e4572e'), 'Chef Rosa Bell', 'In the dining car', '“When the train went into the tunnel, the dining car lights flickered. Felix Crumb jumped and spilled custard all down his red bow tie. What a fuss he made! He was still dabbing at it with his napkin when we came out of the tunnel.”') },
        { id: 'tomas', icon: '🍽️', title: 'Tomas the waiter', body: say(portrait('🧑‍🍳', '#1f4e5f'), 'Tomas', 'The dining car waiter', '“Mr Crumb sat at table 2 from 20:55 until 22:35. Three puddings! He never left his seat. Chef Bell sat at table 5, by the window, from 20:50 until she left, just before half past ten.”') },
        { id: 'you', icon: '🃏', title: 'What you remember', body: `<div class="md-say">${portrait('🃏', '#2a9d8f')}<div><b>Your own evening</b><div class="md-desc">In the observation car</div></div></div><blockquote>You played cards in the observation car from 21:00 until 22:15. The reporter in the yellow coat was already there when you arrived. She stood by the big windows taking photos. In the tunnel she groaned, “Everything has gone black!” At about 22:00 she packed up her camera and left.</blockquote>` },
        { id: 'camera', icon: '📷', title: 'Nina’s camera', body: `<div class="md-photos">${photo('21:31', 'lake', 'Moon over a lake')}${photo('21:34', 'hills', 'Hills')}${photo('21:36', 'black', 'All black')}${photo('21:40', 'black', 'All black')}${photo('21:44', 'black', 'All black')}${photo('21:58', 'cards', 'Stars, and a reflection of three people playing cards')}</div>` },
        { id: 'ivy2', icon: '🧣', title: 'Ivy, asked again', body: say(portrait('👩', '#2a9d8f', '🧣'), 'Miss Ivy Marsh', 'Twisting her scarf', '“I’ve told you. I went to bed at 21:00. I had my earplugs in, and I slept until Chef Bell knocked at 22:30. I did not open my door once. I didn’t even know we had been through a tunnel.”') },
        { id: 'ravi', icon: '🛒', title: 'Ravi and the snack trolley', body: say(portrait('🧔', '#f2b632', '🛒'), 'Ravi', 'Pushes the snack trolley', '“In the tunnel I came through carriage 3 from the carriage 4 end, on my way to the dining car. Only one door opened. It slid open a little, and a hand held out coins for a hot chocolate. It was too dark to see a face.<br><br>Hot chocolate only comes from my trolley. That was the only one I sold in carriage 3 tonight. My machine prints the time on every receipt.”') },
        { id: 'receipt', icon: '🧾', title: 'Ravi’s receipt', body: `<div class="md-receipt"><div class="md-r-h">NIGHT LANTERN SNACKS</div><hr class="md-r-hr"><div class="md-r-row"><span>Time</span><span>21:37</span></div><div class="md-r-row"><span>Carriage</span><span>3</span></div><div class="md-r-row"><span>Compartment</span><span>5</span></div><hr class="md-r-hr"><div class="md-r-row"><span>Hot chocolate</span><span>×1</span></div><div class="md-r-row"><span>Paid</span><span>coins</span></div><hr class="md-r-hr"><div class="md-r-h">THANK YOU</div></div>` },
      ],
      notebook: 'Write the three names from the carriage 4 end: Felix, Ivy and Nina. Next to each one, put a tick ✓ if a clue or another person backs up their story. Put a cross ✗ if a clue breaks it. Write which clue it was.',
      puzzle: {
        id: 'p4', type: 'alibi',
        q: 'The thief came out of compartment 3 at 21:40. For each person at the carriage 4 end, choose the clue that proves where they were at 21:40. If no clue proves it, choose “Nothing proves it”.',
        people: [['felix', 'Felix Crumb (4)', '🧑‍🍳'], ['ivy', 'Ivy Marsh (5)', '👩'], ['nina', 'Nina Park (6)', '👩‍💼']],
        clueOpts: ['custard', 'tomas', 'you', 'camera', 'ravi', 'receipt', 'none'],
        // The clues that place each person away from compartment 3 at 21:40 (see SOLUTION LOGIC at the top).
        right: { felix: ['custard', 'tomas'], ivy: ['none'], nina: ['you'] },
        hints: [
          'Take one person at a time. Did anyone see them at 21:40? Some clues show where a person was at a different time, so check the times.',
          'Chef Bell and Tomas both saw Felix in the dining car during the tunnel. Nina’s tunnel photos are all black. Does a black photo show where it was taken? Who else was in the observation car? And did anyone see Ivy at 21:40?',
        ],
        answer: 'Felix: Chef Bell or Tomas saw him in the dining car. Nina: you saw her in the observation car. Ivy: nothing proves where she was at 21:40.',
        solved: 'Felix and Nina were far from carriage 3 at 21:40, and people saw them there. Nobody saw where Ivy was. That alone does not make her the thief: having no alibi is not proof. Before the accusation, look for a clue that breaks someone’s story.',
      },
    },
  ];

  const ACC = {
    title: 'The Accusation',
    scene: [
      ['p', [
        'It is nearly midnight. The train slows down for Mirren station. Mr Hart asks everyone from carriage 3 to come to the dining car.',
        'Felix Crumb has custard on his bow tie. Nina Park holds her camera. Professor Quill is doing his crossword. Mrs Pim gives Biscuit a sausage. Ivy Marsh twists her green scarf.']],
      ['k', [
        'Chef Bell holds her empty bag. Mr Hart nods at you. “Detectives,” he says, “tell us what happened.”',
        'Choose who took the Blue Book, how they did it, why, and the clue that breaks their story. Every answer must match the clues.']],
    ],
    notebook: 'Before you tap anything, write your four answers in your notebook: <b>Who</b>, <b>How</b>, <b>Why</b> and <b>Proof</b>. Use your map, your timeline and your ticks and crosses from chapter 4. Next to each answer, write the clue that shows it.',
    groups: [
      { key: 'who', q: 'Who took the Blue Book?', right: 'ivy', opts: [
        ['felix', '🧑‍🍳 Felix Crumb', 'Tomas and Chef Bell both saw Felix in the dining car during the tunnel. His story fits.'],
        ['ivy', '👩 Ivy Marsh', ''],
        ['quill', '👴 Professor Otto Quill', 'The professor sleeps in 2. The person he saw hurried the other way, to the carriage 4 end.'],
        ['nina', '👩‍💼 Nina Park', 'You saw Nina in the observation car yourselves, all through the tunnel.'],
        ['dora', '👵 Mrs Dora Pim', 'Mrs Pim sleeps in 1, at the dining car end. The person the professor saw went the other way.'],
        ['biscuit', '🐶 Biscuit the dog', 'Biscuit is a very small dog, and the door was locked. Try again.'],
      ] },
      { key: 'how', q: 'How did they get in?', right: 'key', opts: [
        ['master', 'Borrowed Mr Hart’s master key during the stop at Oxley', 'The master key stayed on Mr Hart’s belt. And the professor saw the thief at 21:40, before the train reached Oxley.'],
        ['window', 'Reached in through the compartment window', 'Look at the sign in compartment 3. How far does the window open?'],
        ['key', 'Unlocked the door with the spare key while the train was in the tunnel', ''],
        ['dog', 'Sent Biscuit in to fetch the book', 'The door was locked, and Biscuit was barking in compartment 1.'],
        ['open', 'Walked in because Chef Bell forgot to lock her door', 'Chef Bell locked her door, and it was still locked when she came back.'],
      ] },
      { key: 'why', q: 'Why did they take it?', right: 'credit', opts: [
        ['prize', 'To copy the recipes and win this year’s baking prize', 'That sounds like Felix’s reason. Read Biscuit’s scrap of paper again.'],
        ['sell', 'To keep a rare 100-year-old book for a collection', 'That sounds like the professor’s reason. Read Biscuit’s scrap of paper again.'],
        ['story', 'To find a big secret for a newspaper story', 'That sounds like Nina’s reason. Read Biscuit’s scrap of paper again.'],
        ['credit', 'To show the judges that the Lemon Cloud Cake on page 12 was their own idea', ''],
        ['grudge', 'To get back at Chef Bell for an old village show', 'That sounds like Mrs Pim’s reason. Read Biscuit’s scrap of paper again.'],
      ] },
      { key: 'proof', q: 'Which clue breaks the thief’s own story?', right: 'receipt', opts: [
        ['custard', '🍮 Chef Bell remembers', 'That clue shows where Felix was. Which clue shows that what the thief said about the night is not true?'],
        ['camera', '📷 Nina’s camera', 'The camera shows where Nina was at 21:58. Which clue is about the thief’s own door?'],
        ['ravi', '🛒 Ravi and the snack trolley', 'Ravi says one door opened in the tunnel. Which door? Which clue shows its number?'],
        ['receipt', '🧾 Ravi’s receipt', ''],
        ['sparekey', '🗝️ The spare key', 'The chocolate on the key matters. But when was the hot chocolate bought, and by which compartment? Which clue tells you?'],
        ['torn', '📝 Biscuit’s scrap of paper', 'The scrap shows why. Which clue shows that the thief’s story about the night is not true?'],
      ] },
    ],
  };

  const REVEAL = [
    ['🔑', 'The thief used a key.', 'Chef Bell locked her door and found it still locked. The window opens only 10 cm. The professor’s code said SOMEONE USED A KEY, and he saw the person lock the door.'],
    ['🕰️', 'It happened at 21:40, in the tunnel.', 'The professor’s glowing watch said 21:40. The timetable puts the tunnel from 21:35 to 21:45, and Biscuit barked in the tunnel. All of this is inside the 100 minutes Chef Bell was away.'],
    ['🗝️', 'It was the spare key.', 'Mr Hart’s master key never left his belt, and Oxley came later, at 22:10. The only other key was the spare one, found by the water tap.'],
    ['🗺️', 'The thief went to the carriage 4 end.', 'Your map put Felix in 4, Ivy in 5 and Nina in 6.'],
    ['🍮', 'Felix and Nina have alibis.', 'Chef Bell and Tomas saw Felix spill custard in the dining car during the tunnel. You saw Nina in the observation car yourselves. Her tunnel photos are all black, so the camera alone could not prove where she was.'],
    ['❔', 'Nobody can say where Ivy was.', 'Having no alibi is not proof on its own. You needed a clue that breaks her story.'],
    ['🧾', 'Ivy’s story breaks.', 'Ivy said she never opened her door. At 21:37 compartment 5, her compartment, bought the only hot chocolate in carriage 3. The spare key she said she lost before 21:00 had chocolate on its label, so she still had it after 21:37.'],
    ['📝', 'The reason.', 'Biscuit’s scrap is a letter to the judges, written in green ink. Ivy writes in green ink. The letter is about page 12, the Lemon Cloud Cake.'],
  ];

  const ENDING = [
    ['p', ['Ivy Marsh stands up slowly. Her cheeks are pink. “You’re right,” she says. “It’s in my suitcase.” She fetches it: the Blue Book, safe and dry, wrapped in a clean tea towel.']],
    ['k', ['“I’m sorry,” Ivy says. “I couldn’t sleep, so I bought a hot chocolate. Then, in the dark of the tunnel, I used the spare key and took the book. Afterwards I put the key on the floor so it would look lost. That was wrong too.”', '“But why?” asks Chef Bell.']],
    ['p', ['Ivy opens the book at page 12. The Lemon Cloud Cake is written in green ink. “I wrote this,” she says. “The meringue clouds were my idea. When you won the Golden Whisk, you never said my name. I wanted the judges to see it.”']],
    ['k', ['Chef Bell is quiet for a long time. Then she says, “You are right. It was your idea, and I should have said so. I’m sorry.” She looks at the page. “Tomorrow, at the fair, we will tell everyone. It will be called Ivy and Rosa’s Lemon Cloud Cake.”', 'Ivy smiles for the first time all night.']],
    ['p', ['Mr Hart shakes your hands. Felix Crumb asks if there will be cake. Biscuit gets another sausage. Professor Quill writes you one last note in the pudding code: <span class="md-code">ZHOO GRQH</span>.', 'The Night Lantern rolls on through the dark toward Highmoor. Case closed.']],
  ];

  // ---------------------------------------------------------------- helpers
  function parseMinutes(v) {
    const t = String(v).toLowerCase().replace(/minutes?|mins?|m\b/g, '').trim();
    let m;
    if (/^\d+$/.test(t)) return +t;
    if ((m = t.match(/^(\d+)\s*[:.h]\s*(\d+)$/))) return +m[1] * 60 + +m[2];
    if ((m = t.match(/^(\d+)\s*(hours?|hrs?|h)\s*(and)?\s*(\d+)$/))) return +m[1] * 60 + +m[4];
    return NaN;
  }
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const ALL = {};
  CH.forEach((c, i) => c.clues.forEach((cl) => { ALL[cl.id] = Object.assign({ ch: i + 1 }, cl); }));
  const MAP_ANS = { 1: 'dora', 2: 'quill', 4: 'felix', 5: 'ivy', 6: 'nina' };
  // What each passenger told Mr Hart, as a test on a finished map (at(id) -> compartment number).
  // If all four hold, the map is the answer, so every wrong map breaks at least one.
  const MAP_SAID = [
    ['dora', (at) => at('dora') === 1, 'Your map does not fit what Mrs Pim told Mr Hart. She said she sleeps right next to the dining car door. Is she there on your map?'],
    ['quill', (at) => Math.abs(at('quill') - at('dora')) === 1, 'Your map does not fit what Professor Quill told Mr Hart. He said Mrs Pim’s dog is his next-door neighbour. Is it, on your map?'],
    ['felix', (at) => Math.abs(at('felix') - 3) === 1, 'Your map does not fit what Felix told Mr Hart. He said Chef Bell’s compartment is right next to his. Is it, on your map?'],
    ['ivy', (at) => at('ivy') !== 1 && at('ivy') !== 6, 'Your map does not fit what Ivy told Mr Hart. She said she is not at either end of the carriage. Check your map.'],
  ];
  const MAP_NAMES = [['felix', 'Felix'], ['ivy', 'Ivy'], ['quill', 'Prof. Quill'], ['nina', 'Nina'], ['dora', 'Mrs Pim']];

  const wheelSVG = (s) => {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let out = `<svg viewBox="0 0 320 320" class="md-wheel-svg" aria-label="Code wheel">
      <defs><radialGradient id="mdWo" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eee4cf"/></radialGradient>
      <radialGradient id="mdWi" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f6dfa0"/></radialGradient></defs>
      <circle cx="160" cy="163" r="156" fill="#23303a" opacity=".15"/>
      <circle cx="160" cy="160" r="156" fill="url(#mdWo)" stroke="#23303a" stroke-width="3"/>
      <circle cx="160" cy="160" r="112" fill="url(#mdWi)" stroke="#b9860f" stroke-width="2"/>`;
    let inner = '';
    for (let i = 0; i < 26; i++) {
      const a = (i * 360 / 26 - 90) * Math.PI / 180, b = ((i + 0.5) * 360 / 26 - 90) * Math.PI / 180;
      out += `<line x1="${160 + 58 * Math.cos(b)}" y1="${160 + 58 * Math.sin(b)}" x2="${160 + 156 * Math.cos(b)}" y2="${160 + 156 * Math.sin(b)}" stroke="#23303a" stroke-opacity=".12"/>`;
      out += `<text x="${160 + 135 * Math.cos(a)}" y="${160 + 135 * Math.sin(a)}" class="md-wl-o">${A[i]}</text>`;
      inner += `<text x="${160 + 90 * Math.cos(a)}" y="${160 + 90 * Math.sin(a)}" class="md-wl-i">${A[(i - s + 26) % 26]}</text>`;
    }
    // The inner letters sit in one group, so a turn of the wheel can be shown as the ring turning.
    out += `<g class="md-wi">${inner}</g>`;
    out += `<circle cx="160" cy="160" r="58" fill="#1f4e5f"/><text x="160" y="146" class="md-wl-c1">back</text><text x="160" y="176" class="md-wl-c2">${s}</text></svg>`;
    return out;
  };

  // ---------------------------------------------------------------- styles
  const CSS = `
.game-mystery .md-hero { padding: 0; overflow: hidden; }
.game-mystery .md-hero-svg { display: block; width: 100%; height: auto; }
.game-mystery .md-hero-in { padding: 18px; }
.game-mystery .md-hero h2 { font-size: 1.7rem; }
.game-mystery .md-stars circle { animation: md-tw 3s ease-in-out infinite; }
.game-mystery .md-stars circle:nth-child(3n) { animation-delay: 1s; }
.game-mystery .md-stars circle:nth-child(3n+1) { animation-delay: 2s; }
@keyframes md-tw { 0%,100% { opacity: 1; } 50% { opacity: .3; } }
.game-mystery .md-steam circle { animation: md-st 4s ease-in-out infinite; }
@keyframes md-st { 0%,100% { transform: translate(0,0); } 50% { transform: translate(-6px,-4px); } }
.game-mystery .md-how { display: grid; grid-template-columns: repeat(auto-fit, minmax(132px, 1fr)); gap: 10px; margin: 14px 0; }
.game-mystery .md-how > div { background: #f6f1e7; border-radius: 14px; padding: 10px 12px; font-size: .95rem; }
.game-mystery .md-how b { display: block; font-size: 1.4rem; }
.game-mystery .md-nav { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; align-items: center; }
.game-mystery .md-nav button { min-height: 44px; min-width: 44px; padding: 6px 12px; border-radius: 12px; border: 2px solid var(--line); background: var(--paper); font-weight: 800; color: var(--ink); box-shadow: 0 2px 0 var(--line); }
.game-mystery .md-nav button.on { background: var(--rail); border-color: var(--rail); color: #fff; box-shadow: 0 2px 0 var(--rail-dark); }
.game-mystery .md-nav button.done:not(.on) { border-color: var(--leaf); color: #1b6b61; }
.game-mystery .md-nav button:disabled { opacity: .4; }
.game-mystery .md-nav .md-sp { flex: 1; }
.game-mystery .md-chhead { display: flex; align-items: center; gap: 14px; background: linear-gradient(135deg, #1f4e5f, #163a47); color: #fff; border-radius: 18px; padding: 14px 18px; box-shadow: 0 4px 0 #0f2a33; }
.game-mystery .md-ticket { flex: none; background: #f2b632; color: #3b2a00; border-radius: 10px; padding: 6px 12px; text-align: center; font-weight: 800; line-height: 1.1; position: relative; }
.game-mystery .md-ticket small { display: block; font-size: .7rem; letter-spacing: .08em; }
.game-mystery .md-ticket b { font-size: 1.6rem; }
.game-mystery .md-chhead h2 { margin: 0; font-size: 1.45rem; }
.game-mystery .md-part { background: var(--paper); border: 2px solid var(--line); border-left: 8px solid var(--rail); border-radius: 16px; padding: 14px 18px; margin-top: 12px; }
.game-mystery .md-part.k { border-left-color: var(--coral); }
.game-mystery .md-part p { font-size: 1.12rem; line-height: 1.6; }
.game-mystery .md-reader { display: inline-block; font-size: .8rem; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; padding: 2px 10px; border-radius: 99px; background: #dcecf0; color: var(--rail-dark); margin-bottom: 6px; }
.game-mystery .md-part.k .md-reader { background: #fde3d8; color: #8a2d0e; }
.game-mystery .md-story { margin-top: 10px; }
.game-mystery .md-tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.game-mystery .md-tabs-k { font-size: .8rem; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); margin-right: 2px; }
.game-mystery .md-tab { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 4px 14px 4px 6px; border-radius: 99px; border: 2px solid var(--line); background: var(--paper); font: inherit; font-weight: 800; font-size: .95rem; color: var(--rail-dark); }
.game-mystery .md-tab-n { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; background: #dcecf0; font-size: .85rem; }
.game-mystery .md-tab.k { color: #8a2d0e; } .game-mystery .md-tab.k .md-tab-n { background: #fde3d8; }
.game-mystery .md-tab.on { background: var(--rail); border-color: var(--rail); color: #fff; }
.game-mystery .md-tab.k.on { background: var(--coral); border-color: var(--coral); }
.game-mystery .md-tab.on .md-tab-n { background: rgba(255,255,255,.25); }
.game-mystery .md-next { margin-left: auto; min-height: 44px; }
.game-mystery .md-next.gone { visibility: hidden; }
.game-mystery .md-stack { display: grid; margin-top: 6px; }
.game-mystery .md-stack > .md-part { grid-area: 1 / 1; margin-top: 0; }
.game-mystery .md-stack > .md-part.off { visibility: hidden; }
@media (max-width: 520px) { .game-mystery .md-tabs-k { display: none; } .game-mystery .md-tab { padding-right: 10px; } }
.game-mystery .md-sec { display: flex; align-items: baseline; gap: 10px; margin: 16px 0 10px; }
.game-mystery .md-sec h3 { margin: 0; font-size: 1.25rem; }
.game-mystery .md-clues { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px; }
.game-mystery .md-clue { border-radius: 16px; perspective: 900px; }
.game-mystery .md-clue-head { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 66px; padding: 9px 14px; border: 0; text-align: left; border-radius: 16px; color: #fff;
  background: radial-gradient(circle at 20% 20%, rgba(255,255,255,.12) 0 2px, transparent 3px) 0 0/18px 18px, linear-gradient(135deg, #2f6f84, #163a47); box-shadow: 0 4px 0 #0f2a33; transition: transform .15s; }
.game-mystery .md-clue-head:active { transform: translateY(3px); box-shadow: 0 1px 0 #0f2a33; }
.game-mystery .md-ci { font-size: 1.9rem; width: 48px; height: 48px; border-radius: 50%; background: rgba(255,255,255,.14); border: 2px solid #f2b632; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.game-mystery .md-ct { font-weight: 800; flex: 1; line-height: 1.2; }
.game-mystery .md-cs { font-size: .78rem; font-weight: 800; color: #f2d98a; text-transform: uppercase; letter-spacing: .05em; }
.game-mystery .md-clue.open { grid-column: 1 / -1; background: #fffdf6; border: 2px solid #e0c98a; box-shadow: 0 3px 0 #e0c98a; }
.game-mystery .md-clue.open .md-clue-head { background: transparent; color: var(--ink); box-shadow: none; }
.game-mystery .md-clue.open .md-ci { background: #fff3d6; }
.game-mystery .md-clue.open .md-cs { color: var(--muted); }
.game-mystery .md-clue-body { display: none; padding: 0 16px 16px; }
.game-mystery .md-clue.open .md-clue-body { display: block; animation: md-flip .45s ease-out; transform-origin: top center; }
.game-mystery .md-clue.open.shut .md-clue-body { display: none; }
@keyframes md-flip { from { opacity: 0; transform: rotateX(-70deg); } to { opacity: 1; transform: none; } }
.game-mystery .md-say { display: flex; gap: 12px; align-items: center; margin-bottom: 8px; }
.game-mystery .md-desc { color: var(--muted); font-size: .92rem; line-height: 1.3; }
.game-mystery .md-por { --pc: #888; position: relative; flex: none; width: 58px; height: 58px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, color-mix(in srgb, var(--pc) 35%, white)); border: 3px solid var(--pc); display: flex; align-items: center; justify-content: center; font-size: 2rem; box-shadow: 0 3px 0 color-mix(in srgb, var(--pc) 60%, black); }
.game-mystery .md-por i { position: absolute; right: -6px; bottom: -6px; font-style: normal; font-size: 1.1rem; background: #fff; border-radius: 50%; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border: 2px solid var(--pc); }
.game-mystery blockquote { font-size: 1.08rem; line-height: 1.55; background: #fff; border-radius: 12px; padding: 12px 14px; border: 1px solid var(--line); position: relative; }
.game-mystery .md-list { padding-left: 20px; } .game-mystery .md-list li + li { margin-top: 6px; }
.game-mystery .md-sign { display: inline-block; background: #23303a; color: #fff; font-size: .85rem; font-weight: 800; padding: 2px 8px; border-radius: 6px; margin: 2px 4px 2px 0; }
.game-mystery .md-small { font-size: .9rem; color: var(--muted); margin-top: 8px; }
.game-mystery .md-tt { background: #10303b; color: #f6efd9; border-radius: 14px; padding: 12px; font-variant-numeric: tabular-nums; box-shadow: inset 0 0 0 3px #f2b632; }
.game-mystery .md-tt-head { font-weight: 800; color: #f2b632; margin-bottom: 6px; }
.game-mystery .md-tt table { width: 100%; border-collapse: collapse; font-size: 1.05rem; }
.game-mystery .md-tt th { text-align: left; color: #9cc3cf; font-size: .82rem; text-transform: uppercase; letter-spacing: .05em; padding: 4px 6px; }
.game-mystery .md-tt td { padding: 6px; border-top: 1px solid rgba(255,255,255,.12); font-family: ui-monospace, Menlo, monospace; }
.game-mystery .md-tt td:first-child { font-family: inherit; font-weight: 800; }
.game-mystery .md-tt-tun td { color: #f2d98a; font-style: italic; }
.game-mystery .md-tt-foot { font-size: .85rem; color: #9cc3cf; margin-top: 6px; }
.game-mystery .md-book { display: flex; gap: 14px; align-items: flex-start; }
.game-mystery .md-book-cover { flex: none; width: 74px; height: 98px; border-radius: 4px 10px 10px 4px; background: linear-gradient(90deg, #1b3f7a 0 10px, #2c5aa8 10px); box-shadow: 0 4px 0 #142f5c; position: relative; display: flex; align-items: center; justify-content: center; }
.game-mystery .md-book-cover span { color: #e8eefc; font-weight: 800; font-size: .7rem; border: 1px solid #c8d4f0; padding: 2px 4px; border-radius: 3px; }
.game-mystery .md-book-cover i { position: absolute; right: -4px; top: 40px; width: 14px; height: 18px; background: linear-gradient(#e6e9ee, #9aa3ad); border-radius: 3px; }
.game-mystery .md-key svg { width: min(100%, 260px); height: auto; display: block; margin: 0 auto 6px; }
.game-mystery .md-menu { background: #fffaf0; border: 2px solid #b9860f; border-radius: 12px; padding: 14px; box-shadow: inset 0 0 0 4px #fff, inset 0 0 0 5px #e0c98a; }
.game-mystery .md-menu-h { text-align: center; font-weight: 800; color: #6b4a00; letter-spacing: .06em; text-transform: uppercase; margin-bottom: 6px; }
.game-mystery .md-menu p { margin-top: 4px; }
.game-mystery .md-kids { margin-top: 10px; background: #e9f1ee; border-radius: 10px; padding: 10px 12px; line-height: 1.5; }
.game-mystery .md-code { font-family: ui-monospace, Menlo, monospace; font-weight: 800; letter-spacing: .12em; background: #fff; border-radius: 6px; padding: 1px 6px; }
.game-mystery .md-code.big { font-size: 1.7rem; display: block; text-align: center; background: none; padding: 10px 0; word-spacing: .3em; }
.game-mystery .md-paper { background: repeating-linear-gradient(#fffdf6 0 30px, #dfe8f2 30px 31px); border: 1px solid #d8cfbd; border-radius: 4px; padding: 14px; transform: rotate(-1.2deg); box-shadow: 0 4px 10px rgba(0,0,0,.1); max-width: 440px; margin: 4px auto 10px; }
.game-mystery .md-sig { text-align: right; font-style: italic; font-weight: 800; }
.game-mystery .md-torn { color: #1d8a4a; font-family: 'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive; font-size: 1.12rem; background: repeating-linear-gradient(#fffdf6 0 30px, #e3ece4 30px 31px); padding: 14px 30px 14px 16px; max-width: 420px; transform: rotate(1deg); box-shadow: 0 4px 10px rgba(0,0,0,.12);
  clip-path: polygon(0 0, 92% 0, 88% 8%, 95% 16%, 89% 25%, 96% 34%, 88% 44%, 95% 53%, 89% 62%, 96% 72%, 88% 82%, 94% 91%, 90% 100%, 0 100%); }
.game-mystery .md-torn p { margin: 0; line-height: 30px; }
.game-mystery .md-torn p:nth-child(5) { text-decoration: line-through; opacity: .75; }
.game-mystery .md-wet { background: #f3f6fb; border: 1px solid #c9d3e0; border-radius: 6px; padding: 12px 16px; font-family: ui-monospace, Menlo, monospace; max-width: 380px; transform: rotate(-.8deg); }
.game-mystery .md-wet-h { font-weight: 800; margin-bottom: 6px; }
.game-mystery .md-smudge { color: #6f8bb3; filter: blur(1.4px); }
.game-mystery .md-photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 10px; }
.game-mystery .md-ph { margin: 0; background: #fff; padding: 6px 6px 8px; border-radius: 6px; box-shadow: 0 3px 8px rgba(0,0,0,.15); }
.game-mystery .md-ph:nth-child(odd) { transform: rotate(-1.5deg); } .game-mystery .md-ph:nth-child(even) { transform: rotate(1.2deg); }
.game-mystery .md-ph-img { height: 76px; border-radius: 3px; position: relative; display: flex; align-items: center; justify-content: center; font-size: 1.6rem; overflow: hidden; background: linear-gradient(#173b4a, #2b5566); }
.game-mystery .md-ph-black .md-ph-img { background: #050708; }
.game-mystery .md-ph-hills .md-ph-img { background: linear-gradient(#173b4a 55%, #10303b 55%); }
.game-mystery .md-ph-water { position: absolute; left: 0; right: 0; bottom: 0; height: 34%; background: linear-gradient(#3d6f80, #1c4352); }
.game-mystery .md-ph-cards b { position: absolute; bottom: 4px; font-size: .9rem; opacity: .45; filter: grayscale(.4); }
.game-mystery .md-ph figcaption { font-size: .78rem; line-height: 1.25; margin-top: 4px; }
.game-mystery .md-ph figcaption b { display: block; font-family: ui-monospace, Menlo, monospace; color: var(--coral); }
.game-mystery .md-receipt { font-family: ui-monospace, Menlo, monospace; background: #fff; width: min(100%, 280px); margin: 0 auto; padding: 14px 16px 18px; box-shadow: 0 4px 10px rgba(0,0,0,.12);
  -webkit-mask: radial-gradient(circle 6px at 50% 100%, transparent 98%, #000) 0 0/14px 100% repeat-x; mask: radial-gradient(circle 6px at 50% 100%, transparent 98%, #000) 0 0/14px 100% repeat-x; text-align: center; }
.game-mystery .md-r-h { font-weight: 800; letter-spacing: .08em; }
.game-mystery .md-r-hr { border: 0; border-top: 2px dashed #9aa3ad; margin: 8px 0; }
.game-mystery .md-r-row { display: flex; justify-content: space-between; }
.game-mystery .md-map { width: 100%; max-width: 680px; height: auto; display: block; margin: 0 auto; }
.game-mystery .md-map text, .rd-mystery text { text-anchor: middle; font-family: var(--font); fill: #23303a; }
.game-mystery .md-map-end { font-weight: 800; font-size: 17px; }
.game-mystery .md-map-num { font-weight: 800; font-size: 34px; }
.game-mystery .md-map-name { font-size: 14px; font-weight: 800; fill: #1f4e5f !important; }
.game-mystery .md-map-cor { font-size: 15px; font-style: italic; fill: #66707a !important; }
.game-mystery .md-map-small { font-size: 13px; fill: #66707a !important; }
.game-mystery .md-map-tap { font-size: 12px; }
.game-mystery .md-nb { margin-top: 18px; border-radius: 16px; padding: 16px 18px 16px 46px; position: relative; background: repeating-linear-gradient(#fffef9 0 29px, #d9e6f0 29px 30px); border: 2px solid #d8cfbd; box-shadow: 0 3px 0 #d8cfbd; }
.game-mystery .md-nb::before { content: ''; position: absolute; left: 30px; top: 0; bottom: 0; border-left: 2px solid #f0a7a0; }
.game-mystery .md-nb::after { content: ''; position: absolute; left: 8px; top: 14px; bottom: 14px; width: 12px; background: radial-gradient(circle, #d8cfbd 4px, transparent 5px) 0 0/12px 28px repeat-y; }
.game-mystery .md-nb h3 { font-size: 1.15rem; }
.game-mystery .md-nb p { line-height: 30px; }
.game-mystery .md-pz { margin-top: 18px; background: var(--paper); border: 3px solid var(--ink); border-radius: 20px; padding: 18px; box-shadow: 0 6px 0 var(--ink); }
.game-mystery .md-pz h3 { font-size: 1.25rem; }
.game-mystery .md-pz .md-q { font-size: 1.15rem; font-weight: 700; margin: 6px 0 12px; }
.game-mystery .md-lock { display: flex; align-items: center; justify-content: center; gap: 10px; text-align: left; padding: 10px 16px; border: 3px dashed var(--line); border-radius: 20px; margin-top: 12px; color: var(--muted); }
.game-mystery .md-lock b { display: block; flex: none; font-size: 1.8rem; }
.game-mystery .md-inrow { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.game-mystery .md-inrow .field { flex: 1; min-width: 160px; font-size: 1.3rem; font-weight: 800; letter-spacing: .04em; }
.game-mystery .md-fb { margin-top: 12px; padding: 10px 14px; border-radius: 12px; font-weight: 700; }
.game-mystery .md-fb.bad { background: #fde9df; color: #8a2d0e; }
.game-mystery .md-fb.good { background: #d8f0e6; color: #145c41; }
.game-mystery .md-hints { margin-top: 14px; border-top: 2px dashed var(--line); padding-top: 12px; }
.game-mystery .md-hint { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 12px; padding: 10px 14px; margin-bottom: 10px; }
.game-mystery .md-solved { background: linear-gradient(135deg, #e3f4ec, #fff); border-color: var(--leaf); box-shadow: 0 6px 0 var(--leaf); }
.game-mystery .md-solved .md-stamp { display: inline-block; border: 3px solid var(--leaf); color: var(--leaf); font-weight: 800; letter-spacing: .1em; padding: 2px 12px; border-radius: 8px; transform: rotate(-4deg); margin-bottom: 8px; }
.game-mystery .md-wheel { display: flex; flex-direction: column; align-items: center; gap: 8px; margin: 6px 0 14px; }
.game-mystery .md-wheel-svg { width: min(300px, 80vw); height: auto; }
.game-mystery .md-wl-o { text-anchor: middle; dominant-baseline: central; font-weight: 800; font-size: 20px; fill: #23303a; font-family: var(--font); }
.game-mystery .md-wl-i { text-anchor: middle; dominant-baseline: central; font-weight: 800; font-size: 19px; fill: #c2410c; font-family: var(--font); }
.game-mystery .md-wl-c1 { text-anchor: middle; dominant-baseline: central; fill: #cfe3ea; font-size: 14px; font-weight: 800; font-family: var(--font); }
.game-mystery .md-wl-c2 { text-anchor: middle; dominant-baseline: central; fill: #f2b632; font-size: 34px; font-weight: 800; font-family: var(--font); }
.game-mystery .md-wheel-key { font-size: .92rem; color: var(--muted); text-align: center; }
.game-mystery .md-opts { display: flex; flex-wrap: wrap; gap: 8px; }
.game-mystery .md-opt { min-height: 48px; padding: 8px 14px; border-radius: 12px; border: 2px solid var(--line); background: #fff; font-weight: 700; text-align: left; box-shadow: 0 3px 0 var(--line); color: var(--ink); transition: background .15s, transform .1s; }
.game-mystery .md-opt:active { transform: translateY(2px); }
.game-mystery .md-opt.on { background: var(--rail); border-color: var(--rail); color: #fff; box-shadow: 0 3px 0 var(--rail-dark); }
.game-mystery .md-opts.col { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 8px; }
.game-mystery .md-opts.col .md-opt { width: 100%; }
.game-mystery .md-opt.on::before { content: '✓ '; }
.game-mystery .md-alibi { display: grid; grid-template-columns: 150px 1fr; gap: 10px; align-items: start; padding: 12px 0; border-top: 1px solid var(--line); }
.game-mystery .md-alibi-who { display: flex; align-items: center; gap: 8px; min-height: 48px; }
.game-mystery .md-alibi-who span { font-size: 1.8rem; }
.game-mystery .md-alibi-who b { line-height: 1.2; }
.game-mystery .md-alibi .md-opt { min-height: 44px; padding: 6px 10px; font-size: .95rem; }
.game-mystery .md-opt.md-none:not(.on) { border-style: dashed; }
.game-mystery .md-maprow { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-top: 1px solid var(--line); flex-wrap: wrap; }
.game-mystery .md-maprow > b { width: 44px; height: 44px; border-radius: 10px; background: #23303a; color: #fff; display: inline-flex; align-items: center; justify-content: center; font-size: 1.3rem; flex: none; }
.game-mystery .md-maprow .md-opts { flex: 1; gap: 6px; }
.game-mystery .md-maprow .md-opt { min-height: 44px; padding: 6px 10px; font-size: .95rem; }
.game-mystery .md-acc-g { margin-top: 16px; }
.game-mystery .md-acc-g h3 { margin-bottom: 8px; }
.game-mystery .md-step { display: flex; gap: 12px; align-items: flex-start; padding: 12px 0; border-top: 1px solid var(--line); }
.game-mystery .md-step > span { font-size: 1.6rem; width: 48px; height: 48px; flex: none; border-radius: 50%; background: #fff3d6; display: flex; align-items: center; justify-content: center; border: 2px solid #e0c98a; }
.game-mystery .md-score { text-align: center; background: linear-gradient(135deg, #1f4e5f, #163a47); color: #fff; }
.game-mystery .md-score h2 { color: #f2b632; font-size: 1.8rem; }
.game-mystery .md-badge { font-size: 3.4rem; line-height: 1; }
.game-mystery .md-cluelist details { background: var(--paper); border: 2px solid var(--line); border-radius: 14px; margin-top: 8px; }
.game-mystery .md-cluelist summary { list-style: none; cursor: pointer; display: flex; gap: 10px; align-items: center; min-height: 52px; padding: 8px 14px; font-weight: 800; }
.game-mystery .md-cluelist summary::-webkit-details-marker { display: none; }
.game-mystery .md-cluelist summary::after { content: '▾'; margin-left: auto; color: var(--muted); }
.game-mystery .md-cluelist details[open] summary::after { content: '▴'; }
.game-mystery .md-cluelist details > div { padding: 0 14px 14px; }
.game-mystery .md-hunch { background: #fff8e3; border: 2px dashed #d9b14a; border-radius: 12px; padding: 10px 14px; }
.game-mystery .md-hunch-card { background: #fff8e3; border: 3px dashed #d9b14a; border-radius: 18px; padding: 16px 18px; margin-top: 14px; }
.game-mystery .md-hunch-card h3 { font-size: 1.3rem; }
.game-mystery .md-hunch-card p { font-size: 1.1rem; line-height: 1.5; }
.game-mystery .md-count { border: 0; background: none; font: inherit; color: var(--muted); padding: 0; }
.game-mystery button.md-count { min-height: 44px; padding: 4px 12px; border-radius: 99px; background: #fff3d6; color: #6b4a00; font-weight: 800; border: 2px solid #e0c98a; }
.game-mystery .md-pz { scroll-margin-top: 84px; }
.game-mystery .md-cols .md-right .md-pz { scroll-margin-top: 8px; }
.game-mystery .md-mapwrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
.game-mystery .md-wheel-svg { touch-action: none; cursor: grab; }
@media (min-width: 521px) and (max-width: 900px) { .game-mystery .md-clues { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 1000px) {
  .game-mystery .md-cols { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 22px; align-items: start; }
  .game-mystery .md-cols > .md-right { position: sticky; top: 76px; max-height: calc(100vh - 86px); overflow-y: auto; padding: 0 4px 8px; overscroll-behavior: contain; }
  .game-mystery .md-cols > .md-right > :first-child { margin-top: 12px; }
  .game-mystery .md-cols .md-clues { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
.game-mystery .md-tell { border: 3px solid var(--rail); box-shadow: 0 5px 0 var(--rail); }
.game-mystery .md-modal { position: fixed; inset: 0; z-index: 95; background: rgba(20,30,38,.55); display: flex; align-items: center; justify-content: center; padding: 20px; }
.game-mystery .md-modal .card { max-width: 440px; width: 100%; }
@media (max-width: 520px) {
  .game-mystery .md-part p { font-size: 1.05rem; }
  .game-mystery .md-code.big { font-size: 1.3rem; }
  .game-mystery .md-chhead h2 { font-size: 1.2rem; }
  .game-mystery .md-clues { grid-template-columns: 1fr; }
  .game-mystery .md-maprow .md-opt { padding: 6px 8px; font-size: .88rem; }
  .game-mystery .md-alibi { grid-template-columns: 1fr; gap: 4px; }
  .game-mystery .md-alibi .md-opt { padding: 6px 8px; font-size: .88rem; }
  .game-mystery .md-opts.col { grid-template-columns: 1fr; }
  .game-mystery .md-opt { min-width: 48px; }
  .game-mystery .md-mapwrap .md-map { min-width: 560px; }
}
/* rules manual diagrams */
.rd-mystery { max-width: 100%; }
.rd-mystery text { font-family: ui-rounded, system-ui, sans-serif; }
.rd-mystery .rd-l { font-size: 15px; font-weight: 800; text-anchor: middle; dominant-baseline: central; }
.rd-mystery .rd-s { font-size: 12px; fill: #66707a; text-anchor: middle; }
`;

  // ---------------------------------------------------------------- manual
  const RULES = `
<h3>Goal</h3>
<p class="goal">Find out <b>who</b> took Chef Bell’s Blue Book, <b>how</b> and <b>why</b>.</p>
<h3>What you need</h3>
<p>A pencil and paper. This is your <b>case notebook</b>. Two or three detectives.</p>
<p>It takes about an hour. You can stop any time: the game saves.</p>
<h3>Each chapter</h3>
<ol>
<li>Read the story out loud. Each part says who reads it.</li>
<li>Tap every blue clue card. Read each one out loud.</li>
<li>Do the <b>Case notebook</b> job on paper.</li>
<li>Solve the puzzle. Tap <b>Check</b>. Wrong? Look again and try again.</li>
<li>A right answer opens the next chapter.</li>
</ol>
<h3>How to win</h3>
<p class="win">At the end, say who, how, why and the clue that proves it. All four must fit.</p>
<h3>Example: a secret code</h3>
<p>In chapter 2 you read a code. Move each letter <b>3 back</b> in the alphabet.</p>
<svg class="rd-mystery" viewBox="0 0 420 170" role="img" aria-label="Decoding WDUW to TART by moving each letter 3 back">
${['W', 'D', 'U', 'W'].map((c, i) => {
    const x = 60 + i * 100, real = String.fromCharCode((c.charCodeAt(0) - 65 + 23) % 26 + 65);
    return `<rect x="${x - 30}" y="14" width="60" height="44" rx="10" fill="#1f4e5f"/><text x="${x}" y="36" font-size="22" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="system-ui, sans-serif" fill="#fff">${c}</text>
  <path d="M${x} 62 v46" stroke="#e4572e" stroke-width="3" marker-end="url(#rdArr)"/><text x="${x + 22}" y="88" font-size="13" fill="#66707a" text-anchor="middle" font-family="system-ui, sans-serif">−3</text>
  <rect x="${x - 30}" y="112" width="60" height="44" rx="10" fill="#fff3d6" stroke="#d9b14a" stroke-width="2"/><text x="${x}" y="134" font-size="22" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="system-ui, sans-serif" fill="#23303a">${real}</text>`;
  }).join('')}
<defs><marker id="rdArr" viewBox="0 0 10 10" refX="5" refY="8" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 0 L5 10z" fill="#e4572e"/></marker></defs>
</svg>
<p>W goes back to V, U, then <b>T</b>. D goes back to C, B, then <b>A</b>.</p>
<p>In the game, turn the inner ring of the code wheel with a finger, or with the Turn buttons.</p>
<p>Going back from A, you wrap round to Z. So C becomes Z.</p>
<h3>Example: a timeline</h3>
<p>A timeline is a line that shows when things happened, in order.</p>
<svg class="rd-mystery" viewBox="0 0 420 110" role="img" aria-label="A timeline from 20:00 to 23:00 with the tunnel marked">
<line x1="20" y1="50" x2="400" y2="50" stroke="#23303a" stroke-width="3"/>
${[['20:00', 20], ['21:00', 147], ['22:00', 273], ['23:00', 400]].map(([t, x]) => `<line x1="${x}" y1="42" x2="${x}" y2="58" stroke="#23303a" stroke-width="3"/><text x="${x}" y="78" font-size="13" fill="#66707a" text-anchor="middle" font-family="system-ui, sans-serif">${t}</text>`).join('')}
<rect x="221" y="38" width="21" height="24" rx="4" fill="#f2b632" opacity=".8"/><text x="231" y="22" font-size="13" fill="#66707a" text-anchor="middle" font-family="system-ui, sans-serif">tunnel</text>
<circle cx="168" cy="50" r="7" fill="#e4572e"/><text x="168" y="100" font-size="13" fill="#66707a" text-anchor="middle" font-family="system-ui, sans-serif">something happens</text>
</svg>
<hr>
<h3>Words to know</h3>
<ul>
<li>A <b>clue</b> is a piece of information: what someone said, a ticket, a map.</li>
<li>An <b>alibi</b> is where someone says they were. Can anyone back it up?</li>
<li>A <b>red herring</b> is a clue that points the wrong way.</li>
<li>Times use the 24-hour clock. 21:40 means twenty to ten at night.</li>
</ul>
<h3>Hints</h3>
<p>Stuck? Tap <b>Hint</b> for a question. <b>Bigger hint</b> tells you more. <b>Show answer</b> needs a grown-up.</p>
<h3>Secret hunches</h3>
<p>After chapters 2 and 3, each detective writes who they suspect. Fold it. Tap <b>We have folded our hunches</b> to open the next chapter. Open them all at the end.</p>
<h3>The ending</h3>
<p>A wrong accusation? Mr Hart tells you a little more each time. A right one? First tell the whole story out loud. Then read how the clues fit, and tap <b>Close the case</b>.</p>
<h3>Tips</h3>
<ul>
<li>Write every time you find in your notebook. Many clues are about <b>when</b>.</li>
<li>The <b>Clues</b> button shows every clue so far.</li>
<li>Chapter 4 does not tell you who did it. You put the clues together.</li>
</ul>
<h3>Grown-ups and kids together</h3>
<p>Grown-ups: ask “How do you know?” instead of giving answers. Let the youngest hold the pencil and tap Check.</p>
<h3>Make it yours</h3>
<ul>
<li>Invent your own code. Move letters a different number of steps.</li>
<li>Write a short mystery: one missing thing, three suspects, one clue that catches the thief.</li>
</ul>
<h3>Fun fact</h3>
<p>Moving each letter 3 places is called a <b>Caesar cipher</b>.</p>
<p>A Roman writer said Julius Caesar wrote secret letters this way.</p>`;

  // ---------------------------------------------------------------- game
  TD.register({
    id: 'mystery',
    title: 'Mystery on the Night Train',
    icon: '🕵️',
    kind: 'table',
    coop: true,
    players: '2–3',
    time: '45–60 min',
    needs: 'pencil and paper',
    skills: ['logic', 'numbers', 'teamwork'],
    blurb: 'A detective story to solve together. Read the chapters, study the clues and find out who took the Blue Book.',
    coach: [
      'What do we know for sure, and what is someone only saying?',
      'Who could prove this person’s story? Did anyone else see them?',
      'Put the times in order. Does anything happen at the same time?',
      'Which clue surprised you? Why might it matter?',
      'If this person did it, which clue would not make sense?',
      'Which suspect looks guilty but might be a red herring?',
    ],
    debrief: [
      'Which clue was the most important one? Why?',
      'Open your secret hunches. Who did you suspect first? What changed your mind?',
      'Which puzzle was hardest? How did you crack it?',
      'Was it fair that Ivy took the book? What else could she have done?',
      'If you wrote a mystery, what would go missing?',
    ],
    rules: RULES,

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
      })('mystery');
      const { h } = TD;
      // Round 5 motion (td-fx). Each effect shows its end state at once with reduced motion or without td-fx.
      const fxOn = () => !!(TD.fx && !TD.fx.still());
      const sfx = (n) => { if (TD.sound) TD.sound(n); };
      // A pause, instant with reduced motion.
      const pause = (ms) => (fxOn() && window.gsap ? new Promise((res) => window.gsap.to({}, { duration: ms / 1000, onComplete: res })) : Promise.resolve());
      // Not allowed or not right: the thing that was tapped gives a small shake, and the reason shows below it.
      const nope = (el) => { if (TD.fx && el) TD.fx.shake(el, { sound: 'nope' }); else sfx('nope'); };
      let closing = false; // the accusation is right and the ending is on its way
      if (!document.getElementById('css-mystery')) {
        const s = document.createElement('style');
        s.id = 'css-mystery';
        s.textContent = CSS;
        document.head.appendChild(s);
      }
      const fresh = () => ({ v: 1, view: 'title', ch: 1, rev: [], solved: {}, hints: {}, shown: {}, map: {}, alibi: {}, acc: {}, wheel: 0, done: false, told: false });
      let st = Object.assign(fresh(), TD.store.get(KEY, null) || {});
      const save = () => TD.store.set(KEY, st);
      const names = TD.names();
      const kid = names[0] || 'Shakti';
      // Parent parts alternate between the two saved grown-up names (Appa, Amma), so nobody has to sort it out.
      const grown = [names[1] || 'Appa', names[2] || 'Amma'];
      const reader = (r, k) => 'Reader: ' + (r === 'k' ? kid : grown[(k || 0) % 2]);
      const unlocked = (n) => n === 1 || !!st.solved['p' + (n - 1)];
      const started = () => st.rev.length > 0;

      const go = (view, ch) => { st.view = view; if (ch) st.ch = ch; save(); render(); window.scrollTo(0, 0); };
      const rerender = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };

      function confirmBox(title, text, ok, onOk) {
        const ov = h('div', { class: 'md-modal' },
          h('div', { class: 'card stack' }, h('h2', null, title), h('p', null, text),
            h('div', { class: 'row center' },
              h('button', { class: 'btn ghost', onclick: () => ov.remove() }, 'Cancel'),
              h('button', { class: 'btn primary', onclick: () => { ov.remove(); onOk(); } }, ok))));
        root.appendChild(ov);
      }
      const startOver = () => confirmBox('Start over?', 'This clears every clue, puzzle and hint for this case on this device.', 'Yes, start over',
        () => { st = fresh(); save(); go('title'); });

      function nav() {
        const bar = h('div', { class: 'md-nav' });
        for (let n = 1; n <= 5; n++) {
          const ok = unlocked(n);
          bar.appendChild(h('button', {
            class: (st.view === 'ch' && st.ch === n ? 'on' : '') + (n <= 4 && st.solved['p' + n] ? ' done' : ''),
            disabled: !ok, 'aria-label': n === 5 ? 'Accusation' : 'Chapter ' + n,
            onclick: () => go('ch', n),
          }, n === 5 ? '⚖️ Accuse' : (st.solved['p' + n] ? '✓ ' : '') + n));
        }
        bar.appendChild(h('span', { class: 'md-sp' }));
        bar.appendChild(h('button', { class: 'md-nclues' + (st.view === 'clues' ? ' on' : ''), onclick: () => go('clues') }, '🗂️ Clues ' + st.rev.length));
        bar.appendChild(h('button', { onclick: () => go('title') }, 'Menu'));
        return bar;
      }

      const scene = (parts) => {
        let pn = 0;
        return parts.map(([r, ps]) => h('div', { class: 'md-part ' + r },
          h('div', { class: 'md-reader' }, reader(r, r === 'k' ? 0 : pn++)), ps.map((p) => h('p', { html: p }))));
      };
      // A chapter's story, one reader's part at a time, so the clues and the puzzle stay on the same screen. The tabs
      // name the readers in order; "Next: Shakti reads ›" moves on. All parts share one grid cell, so the box is as
      // tall as the longest part and nothing below it moves. The open part is remembered per chapter (this visit).
      const partAt = {};
      const story = (parts, key) => {
        let pn = 0;
        const who = parts.map(([r]) => (r === 'k' ? kid : grown[(pn++) % 2]));
        const cards = parts.map(([r, ps], i) => h('div', { class: 'md-part ' + r, id: 'md-part-' + key + '-' + i, role: 'tabpanel' }, ps.map((p) => h('p', { html: p }))));
        const tabs = parts.map(([r], i) => h('button', { type: 'button', class: 'md-tab ' + r, role: 'tab', 'aria-controls': 'md-part-' + key + '-' + i, onclick: () => show(i) },
          h('span', { class: 'md-tab-n' }, String(i + 1)), who[i]));
        const next = h('button', { type: 'button', class: 'btn ghost md-next', onclick: () => show(Math.min(at + 1, parts.length - 1)) });
        let at = Math.min(partAt[key] || 0, parts.length - 1);
        function show(i) {
          at = i; partAt[key] = i;
          cards.forEach((c, k) => { c.classList.toggle('off', k !== i); c.setAttribute('aria-hidden', String(k !== i)); });
          tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); });
          const last = i >= parts.length - 1;
          next.textContent = last ? '' : 'Next: ' + who[i + 1] + ' reads ›';
          next.classList.toggle('gone', last);
        }
        show(at);
        return h('div', { class: 'md-story' },
          h('div', { class: 'md-tabs', role: 'tablist', 'aria-label': 'Who reads' }, h('span', { class: 'md-tabs-k' }, '📖 Read aloud'), tabs, next),
          h('div', { class: 'md-stack' }, cards));
      };

      // ---------- title
      function title() {
        const cont = [1, 2, 3, 4, 5].find((n) => n === 5 || !st.solved['p' + n]);
        root.appendChild(h('div', { class: 'card md-hero' },
          h('div', { html: TITLE_SVG }),
          h('div', { class: 'md-hero-in stack' },
            h('h2', null, 'Mystery on the Night Train'),
            h('p', null, 'The Night Lantern is a sleeper train, travelling all night from Port Avel to Highmoor. Tonight something important goes missing from carriage 3. Nobody is hurt, but someone on board is keeping a secret. You three are the detectives.'),
            h('div', { class: 'md-how' },
              h('div', null, h('b', null, '📖'), 'Read each chapter out loud.'),
              h('div', null, h('b', null, '🗂️'), 'Tap the clue cards to turn them over.'),
              h('div', null, h('b', null, '📓'), 'Write and draw in your case notebook.'),
              h('div', null, h('b', null, '🔓'), 'Solve the puzzle to open the next chapter.'),
              h('div', null, h('b', null, '⚖️'), 'At the end, say who, how, why and the proof.')),
            h('p', { class: 'muted small' }, 'You need a pencil and paper. About 45 to 60 minutes. Progress saves on this device, so you can stop and come back.'),
            h('div', { class: 'row' },
              st.done ? h('button', { class: 'btn primary big', onclick: () => go('end') }, 'Read the ending again') :
                h('button', { class: 'btn primary big', onclick: () => go('ch', cont) }, started() ? (cont === 5 ? 'Continue: the accusation' : 'Continue: Chapter ' + cont) : 'Start the case'),
              started() ? h('button', { class: 'btn', onclick: () => go('clues') }, '🗂️ Clue list') : null,
              started() ? h('button', { class: 'btn ghost', onclick: startOver }, 'Start over') : null),
            st.done ? null : tour.button(() => go('ch', cont)))));
      }

      // ---------- clue cards
      function clueCard(c, onReveal) {
        const isOpen = st.rev.includes(c.id);
        const card = h('div', { class: 'md-clue' + (isOpen ? ' open' : '') });
        const sub = h('span', { class: 'md-cs' }, isOpen ? '' : 'Tap to look');
        const head = h('button', {
          class: 'md-clue-head',
          onclick: () => {
            if (!st.rev.includes(c.id)) {
              st.rev.push(c.id); save();
              const nc = root.querySelector('.md-nclues');
              // The other cards make room smoothly (Flip) while this one opens.
              const grid = card.parentNode;
              const state = fxOn() && window.Flip && grid ? window.Flip.getState(grid.children) : null;
              card.classList.add('open'); sub.textContent = '';
              if (state) window.Flip.from(state, { duration: 0.35, ease: 'power2.inOut', absolute: false });
              sfx('page');
              // A copy of the clue's picture slides into the clue list at the top, and its count goes up by one.
              const n = st.rev.length;
              const icon = card.querySelector('.md-ci');
              const fly = nc && icon && fxOn()
                ? TD.fx.arc({ size: 40, html: '<span style="display:flex;width:100%;height:100%;align-items:center;justify-content:center;border-radius:12px;background:#fff3d6;font-size:22px;box-shadow:0 2px 4px rgba(0,0,0,.25)">' + c.icon + '</span>' }, icon, nc, { duration: 0.5, sound: 'place' })
                : Promise.resolve();
              fly.then(() => {
                if (!nc || !nc.isConnected) return;
                nc.textContent = '🗂️ Clues ' + n;
                if (TD.fx) TD.fx.pop(nc, { scale: 1.12 });
              });
              onReveal && onReveal();
            } else card.classList.toggle('shut');
          },
        }, h('span', { class: 'md-ci' }, c.icon), h('span', { class: 'md-ct' }, c.title), sub);
        card.appendChild(head);
        card.appendChild(h('div', { class: 'md-clue-body', html: c.body }));
        return card;
      }

      function feedback(el, msg, good, tapped) {
        el.className = 'md-fb ' + (good ? 'good' : 'bad');
        el.textContent = msg;
        el.classList.remove('hidden');
        if (!good) nope(tapped);
      }

      function hintBlock(pz, chNo) {
        const wrap = h('div', { class: 'md-hints' });
        const draw = () => {
          TD.clear(wrap);
          const lv = st.hints[pz.id] || 0;
          for (let i = 0; i < lv; i++) wrap.appendChild(h('div', { class: 'md-hint' }, h('b', null, i ? 'Bigger hint: ' : 'Hint: '), pz.hints[i]));
          const row = h('div', { class: 'row' });
          if (lv < 2) row.appendChild(h('button', { class: 'btn sun', onclick: () => { st.hints[pz.id] = lv + 1; save(); TD.beep('tick'); draw(); } }, lv ? '💡 Bigger hint' : '💡 Hint'));
          row.appendChild(h('button', {
            class: 'btn ghost',
            onclick: () => confirmBox('Grown-up check', 'This shows the answer to the puzzle. Have you tried the hints first?', 'Show the answer', () => {
              st.shown[pz.id] = true; solve(pz, chNo);
            }),
          }, 'Show answer'));
          wrap.appendChild(row);
        };
        draw();
        return wrap;
      }

      function solve(pz) {
        st.solved[pz.id] = true; save();
        rerender();
        const el = root.querySelector('.md-solved');
        if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: fxOn() ? 'smooth' : 'auto' });
        // The SOLVED stamp comes down on the puzzle, and the chapter's tab gets its tick.
        const stamp = el && el.querySelector('.md-stamp');
        const tab = root.querySelector('.md-nav button.on');
        if (TD.fx && stamp) pause(250).then(() => TD.fx.land(stamp, { sound: 'chime' })).then(() => tab && TD.fx.pop(tab, { scale: 1.12 }));
        else sfx('chime');
      }

      // ---------- puzzle bodies
      function puzzleBody(pz, chNo, fb) {
        const box = h('div');
        if (pz.type === 'number' || pz.type === 'cipher') {
          if (pz.type === 'cipher') {
            const wsvg = h('div', { html: wheelSVG(st.wheel) });
            const label = h('div', { class: 'md-wheel-key' });
            const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            const paint = () => {
              wsvg.innerHTML = wheelSVG(st.wheel);
              label.textContent = 'Outer ring: code letter. Inner ring: real letter. Now D means ' + A[(3 - st.wheel + 26) % 26] + '. Turn the inner ring with a finger or the buttons.';
            };
            const turn = (d) => {
              st.wheel = (st.wheel + d + 26) % 26; save(); paint();
              sfx('wood-click');
              const ring = wsvg.querySelector('.md-wi');
              if (ring && fxOn() && window.gsap) window.gsap.fromTo(ring, { rotation: -d * 360 / 26, svgOrigin: '160 160' }, { rotation: 0, svgOrigin: '160 160', duration: 0.24, ease: 'power2.out' });
            };
            paint();
            // Drag the inner ring round with a finger: it follows the finger, clicks once per letter and snaps to the
            // nearest letter when let go. The Turn buttons stay for anyone who prefers them.
            const STEP = 360 / 26;
            let drag = null;
            const angleAt = (e) => {
              const r = wsvg.querySelector('svg').getBoundingClientRect();
              return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
            };
            const inRing = (e) => {
              const r = wsvg.querySelector('svg').getBoundingClientRect();
              const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) * 320 / r.width;
              return d > 52 && d < 120;
            };
            wsvg.addEventListener('pointerdown', (e) => {
              if (!inRing(e)) return;
              drag = { a0: angleAt(e), last: 0, id: e.pointerId };
              try { wsvg.setPointerCapture(e.pointerId); } catch (x) { /* older Safari */ }
              e.preventDefault();
            });
            wsvg.addEventListener('pointermove', (e) => {
              if (!drag || e.pointerId !== drag.id) return;
              let d = angleAt(e) - drag.a0;
              d = ((d + 540) % 360) - 180;
              drag.d = d;
              const ring = wsvg.querySelector('.md-wi');
              if (ring) ring.setAttribute('transform', 'rotate(' + d.toFixed(1) + ' 160 160)');
              const steps = Math.round(d / STEP);
              if (steps !== drag.last) { drag.last = steps; sfx('wood-click'); }
            });
            const endDrag = (e) => {
              if (!drag || e.pointerId !== drag.id) return;
              const steps = Math.round((drag.d || 0) / STEP);
              drag = null;
              st.wheel = (st.wheel + steps + 26 * 4) % 26; save(); paint();
            };
            wsvg.addEventListener('pointerup', endDrag);
            wsvg.addEventListener('pointercancel', endDrag);
            box.appendChild(h('div', { class: 'md-wheel' }, wsvg, label,
              h('div', { class: 'row center' },
                h('button', { class: 'btn', 'aria-label': 'Turn wheel back', onclick: () => turn(-1) }, '◀ Turn'),
                h('button', { class: 'btn', 'aria-label': 'Turn wheel on', onclick: () => turn(1) }, 'Turn ▶'))));
          }
          const inp = h('input', {
            class: 'field', type: 'text', placeholder: pz.type === 'number' ? 'minutes' : 'the message',
            autocomplete: 'off', autocapitalize: pz.type === 'cipher' ? 'characters' : 'off', spellcheck: false,
            inputmode: pz.type === 'number' ? 'numeric' : 'text', 'aria-label': 'Your answer',
          });
          const check = () => {
            const r = pz.check(inp.value);
            if (r === true) solve(pz, chNo);
            else feedback(fb, r, false, inp);
          };
          inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
          box.appendChild(h('div', { class: 'md-inrow' }, inp, pz.unit ? h('b', null, pz.unit) : null,
            h('button', { class: 'btn primary', onclick: check }, 'Check')));
        } else if (pz.type === 'map') {
          const preview = h('div', { class: 'mb md-mapwrap' });
          const paintMap = () => {
            const names = { 3: 'Chef Bell' };
            for (const k in st.map) { const f = MAP_NAMES.find((x) => x[0] === st.map[k]); if (f) names[k] = f[1]; }
            preview.innerHTML = mapSVG(names);
          };
          paintMap();
          box.appendChild(preview);
          [1, 2, 4, 5, 6].forEach((n) => {
            const opts = h('div', { class: 'md-opts' });
            const draw = () => {
              TD.clear(opts);
              MAP_NAMES.forEach(([id, nm]) => opts.appendChild(h('button', {
                class: 'md-opt' + (st.map[n] === id ? ' on' : ''),
                onclick: () => {
                  for (const k in st.map) if (st.map[k] === id) delete st.map[k];
                  st.map[n] = id; save(); TD.beep('tick');
                  box.querySelectorAll('.md-maprow').forEach((r) => r._draw());
                  paintMap();
                },
              }, nm)));
            };
            const row = h('div', { class: 'md-maprow' }, h('b', null, String(n)), opts);
            row._draw = draw; draw();
            box.appendChild(row);
          });
          box.appendChild(h('div', { class: 'row mt' }, h('button', {
            class: 'btn primary', onclick: (e) => {
              const btn = e.currentTarget;
              const filled = [1, 2, 4, 5, 6].filter((n) => st.map[n]).length;
              if (filled < 5) { feedback(fb, 'Choose a name for every compartment first. ' + filled + ' of 5 done.', false, btn); return; }
              const right = [1, 2, 4, 5, 6].filter((n) => st.map[n] === MAP_ANS[n]).length;
              if (right === 5) { solve(pz, chNo); return; }
              // Point to the first thing a passenger said that this map breaks, instead of a score to guess against.
              const at = (id) => +Object.keys(st.map).find((k) => st.map[k] === id);
              const broken = MAP_SAID.find(([, ok]) => !ok(at));
              feedback(fb, broken ? broken[2] : 'Go through what each person told Mr Hart, one at a time.', false, btn);
            },
          }, 'Check the map')));
        } else if (pz.type === 'alibi') {
          // One row per person: which clue puts them somewhere else at 21:40? Feedback names one row at a time.
          const WHY = {
            felix: { you: 'Does that clue say anything about Felix?', camera: 'Does that clue say anything about Felix?',
              ravi: 'Ravi’s clues are about a door in carriage 3. Where was Felix during the tunnel?', receipt: 'Ravi’s clues are about a door in carriage 3. Where was Felix during the tunnel?',
              none: 'Somebody did see Felix during the tunnel. Read the dining car clues again.' },
            nina: { camera: 'Look at Nina’s photos from 21:36 to 21:44. They are all black. Does a black photo show where it was taken? Who was with her?',
              none: 'Think back to your own evening. Who else was in the observation car?',
              custard: 'Does that clue say anything about Nina?', tomas: 'Does that clue say anything about Nina?',
              ravi: 'Does that clue say anything about Nina?', receipt: 'Does that clue say anything about Nina?' },
            ivy: { receipt: 'The receipt is about 21:37, not 21:40. Three minutes is long enough to walk two doors. Does it prove where Ivy was at 21:40?',
              ravi: 'Ravi could not see a face, and he says nothing about 21:40. Does his story prove where Ivy was then?',
              custard: 'Does that clue say anything about Ivy?', tomas: 'Does that clue say anything about Ivy?',
              you: 'Does that clue say anything about Ivy?', camera: 'Does that clue say anything about Ivy?' },
          };
          if (!st.alibi) st.alibi = {};
          const label = (id) => id === 'none' ? '❔ Nothing proves it' : ALL[id].icon + ' ' + ALL[id].title;
          pz.people.forEach(([pid, nm, em]) => {
            const opts = h('div', { class: 'md-opts' });
            const draw = () => {
              TD.clear(opts);
              pz.clueOpts.forEach((id) => opts.appendChild(h('button', {
                class: 'md-opt' + (st.alibi[pid] === id ? ' on' : '') + (id === 'none' ? ' md-none' : ''),
                onclick: () => { st.alibi[pid] = id; save(); TD.beep('tick'); fb.classList.add('hidden'); draw(); },
              }, label(id))));
            };
            draw();
            box.appendChild(h('div', { class: 'md-alibi' }, h('div', { class: 'md-alibi-who' }, h('span', null, em), h('b', null, nm)), opts));
          });
          box.appendChild(h('div', { class: 'row mt' }, h('button', {
            class: 'btn primary', onclick: (e) => {
              const btn = e.currentTarget;
              const left = pz.people.filter(([pid]) => !st.alibi[pid]).length;
              if (left) { feedback(fb, 'Choose a clue, or “Nothing proves it”, for every person. ' + (3 - left) + ' of 3 done.', false, btn); return; }
              const bad = pz.people.find(([pid]) => !pz.right[pid].includes(st.alibi[pid]));
              if (!bad) { solve(pz, chNo); return; }
              feedback(fb, WHY[bad[0]][st.alibi[bad[0]]], false, btn);
            },
          }, 'Check')));
        }
        return box;
      }

      function puzzlePanel(chap, chNo, holder) {
        TD.clear(holder);
        const pz = chap.puzzle;
        const found = chap.clues.filter((c) => st.rev.includes(c.id)).length;
        const next = chNo + 1;
        if (st.solved[pz.id]) {
          holder.appendChild(h('div', { class: 'md-pz md-solved' },
            h('div', { class: 'md-stamp' }, 'SOLVED'),
            h('p', null, h('b', null, 'Answer: '), pz.answer),
            h('p', { class: 'mt' }, pz.solved),
            st.shown[pz.id] ? h('p', { class: 'small muted' }, 'You saw the answer this time. Can you explain to each other why it is right?') : null));
          // The secret hunch is its own moment: write, fold, then the next chapter opens. Saves from before this
          // step count as folded once a later puzzle is solved.
          const folded = !chap.hunch || (st.folded && st.folded[chNo]) || !!st.solved['p' + next] || st.done;
          const nextBtn = h('div', { class: 'row mt' }, h('button', { class: 'btn primary big', onclick: () => go('ch', next) },
            next === 5 ? 'Go to the accusation ⚖️' : 'Chapter ' + next + ': ' + CH[next - 1].title + ' ▶'));
          if (chap.hunch) {
            const hc = h('div', { class: 'md-hunch-card' }, h('h3', null, '🤫 Secret hunch'), h('p', null, chap.hunch));
            holder.appendChild(hc);
            if (!folded) {
              hc.appendChild(h('div', { class: 'row mt' }, h('button', { class: 'btn sun big md-fold', onclick: (e) => {
                st.folded = Object.assign({}, st.folded, { [chNo]: true }); save();
                e.currentTarget.parentNode.replaceWith(nextBtn);
                if (TD.fx) TD.fx.land(nextBtn, { sound: 'page' });
              } }, '✓ We have folded our hunches')));
              return;
            }
          }
          holder.appendChild(nextBtn);
          return;
        }
        if (found < chap.clues.length) {
          holder.appendChild(h('div', { class: 'md-lock' }, h('b', null, '🔒'),
            h('span', null, 'Tap every clue card above to open the puzzle. ', h('strong', null, found + ' of ' + chap.clues.length + ' found.'))));
          return;
        }
        const fb = h('div', { class: 'md-fb hidden', role: 'status' });
        holder.appendChild(h('div', { class: 'md-pz' },
          h('h3', null, '🔓 Puzzle'),
          h('div', { class: 'md-q' }, pz.q),
          puzzleBody(pz, chNo, fb), fb, hintBlock(pz, chNo)));
      }

      // ---------- chapter
      function chapter(n) {
        if (n === 5) return accuse();
        const chap = CH[n - 1];
        root.appendChild(nav());
        root.appendChild(h('div', { class: 'md-chhead' },
          h('div', { class: 'md-ticket' }, h('small', null, 'CHAPTER'), h('b', null, String(n))),
          h('div', null, h('div', { class: 'small', style: 'opacity:.8' }, 'Chapter ' + n + ' of 4'), h('h2', null, chap.title))));
        // Wide screens: story and clues on the left, notebook and puzzle beside them on the right.
        const left = h('div', { class: 'md-left' }), right = h('div', { class: 'md-right' });
        root.appendChild(h('div', { class: 'md-cols' }, left, right));
        left.appendChild(story(chap.scene, 'ch' + n));
        const count = h('span', { class: 'muted small' });
        // Once every clue is open, the count line points to the puzzle and takes you there.
        const paintCount = () => {
          const got = chap.clues.filter((c) => st.rev.includes(c.id)).length, all = chap.clues.length;
          TD.clear(count);
          if (got < all || st.solved[chap.puzzle.id]) { count.textContent = got + ' of ' + all + ' found'; return; }
          count.appendChild(h('button', { class: 'md-count', onclick: () => {
            const pzEl = root.querySelector('.md-pz');
            if (pzEl && pzEl.scrollIntoView) pzEl.scrollIntoView({ block: 'start', behavior: fxOn() ? 'smooth' : 'auto' });
          } }, all + ' of ' + all + ' found · go to the puzzle ↓'));
        };
        paintCount();
        left.appendChild(h('div', { class: 'md-sec' }, h('h3', null, '🗂️ Clues'), count));
        const holder = h('div');
        const grid = h('div', { class: 'md-clues' });
        chap.clues.forEach((c) => grid.appendChild(clueCard(c, () => { paintCount(); puzzlePanel(chap, n, holder); })));
        left.appendChild(grid);
        right.appendChild(h('div', { class: 'md-nb' }, h('h3', null, '📓 Case notebook'), h('p', { html: chap.notebook })));
        right.appendChild(holder);
        puzzlePanel(chap, n, holder);
        tour.start([
          { target: () => root.querySelector('.md-story'), text: 'Take turns reading out loud. The tabs say who reads each part. Tap Next when a part is done.', next: true },
          { target: () => root.querySelector('.md-clue:not(.open) .md-clue-head') || root.querySelector('.md-clue-head'), text: 'Tap a clue card to turn it over. Read it out loud.' },
          { target: () => root.querySelector('.md-nb'), text: 'Write what you find in your case notebook, on paper.', next: true },
          { target: () => root.querySelector('.md-lock, .md-pz'), text: 'Open every clue card. Then solve the puzzle to open the next chapter. Your go.', next: true },
        ]);
      }

      // ---------- accusation
      function accuse() {
        root.appendChild(nav());
        root.appendChild(h('div', { class: 'md-chhead' },
          h('div', { class: 'md-ticket' }, h('small', null, 'FINAL'), h('b', null, '⚖️')),
          h('div', null, h('div', { class: 'small', style: 'opacity:.8' }, 'The end of the line'), h('h2', null, ACC.title))));
        root.appendChild(story(ACC.scene, 'acc'));
        root.appendChild(h('div', { class: 'md-nb' }, h('h3', null, '📓 Case notebook'), h('p', { html: ACC.notebook })));
        const fb = h('div', { class: 'md-fb hidden', role: 'status' });
        const card = h('div', { class: 'md-pz' });
        ACC.groups.forEach((g) => {
          const opts = h('div', { class: 'md-opts col' });
          const draw = () => {
            TD.clear(opts);
            g.opts.forEach(([id, label]) => opts.appendChild(h('button', {
              class: 'md-opt' + (st.acc[g.key] === id ? ' on' : ''),
              onclick: () => { st.acc[g.key] = id; save(); TD.beep('tick'); fb.classList.add('hidden'); draw(); },
            }, label)));
          };
          draw();
          card.appendChild(h('div', { class: 'md-acc-g' }, h('h3', null, g.q), opts));
        });
        card.appendChild(h('div', { class: 'row mt' }, h('button', {
          class: 'btn primary big', onclick: (e) => {
            const btn = e.currentTarget;
            if (closing) return;
            const missing = ACC.groups.filter((g) => !st.acc[g.key]);
            if (missing.length) { feedback(fb, 'Choose an answer for who, how, why and the proof.', false, btn); fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
            const wrong = ACC.groups.filter((g) => st.acc[g.key] !== g.right);
            if (!wrong.length) {
              // The four right answers light up on the page first; then the ending.
              st.done = true; save();
              closing = true;
              const picked = Array.from(card.querySelectorAll('.md-opt.on'));
              if (TD.fx) { TD.fx.glowLine(picked, '#2a9d8f', { sound: 'win-soft' }); TD.fx.burst(btn, '#2a9d8f'); }
              pause(900).then(() => {
                closing = false;
                if (!card.isConnected) return;
                // The end card waits until the detectives have told the story and read how the clues fit.
                go('end');
              });
              return;
            }
            nope(btn);
            fb.className = 'md-fb bad';
            TD.clear(fb);
            // Help in steps, not a score: first try, check everything; second, which question; third, why.
            st.accTries = (st.accTries || 0) + 1; save();
            const one = wrong.length === 1;
            fb.appendChild(h('div', null, 'Mr Hart frowns. “Not quite, detectives.” ' + (one ? 'One of your answers does not' : 'Some of your answers do not')
              + ' match the clues.' + (st.accTries === 1 ? ' Check each one against your notebook.' : '')));
            if (st.accTries === 2) wrong.forEach((g) => fb.appendChild(h('div', { class: 'mt' }, 'Look again at: ', h('b', null, g.q))));
            if (st.accTries >= 3) wrong.forEach((g) => fb.appendChild(h('div', { class: 'mt' }, h('b', null, g.q + ' '), g.opts.find((o) => o[0] === st.acc[g.key])[2])));
            void fb.offsetWidth;
            fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          },
        }, 'Make the accusation')));
        card.appendChild(fb);
        root.appendChild(card);
      }

      // ---------- ending
      function ending() {
        root.appendChild(nav());
        root.appendChild(h('div', { class: 'card md-hero' }, h('div', { html: TITLE_SVG })));
        // The detectives explain the case before the game does: telling it is where it all clicks.
        if (!st.told) {
          root.appendChild(h('div', { class: 'card mt md-tell stack' }, h('h2', null, '🗣️ Tell the story first'),
            h('p', null, 'Mr Hart nods. You were right: it was Ivy. Before you read how the clues fit, tell the whole story of the night out loud, in order. Use your timeline. The youngest detective starts, and everyone adds a part.'),
            h('ul', { class: 'md-list' },
              h('li', null, h('b', null, '20:50 '), 'What did Chef Bell do?'),
              h('li', null, h('b', null, '21:37 '), 'What happened at compartment 5?'),
              h('li', null, h('b', null, '21:40 '), 'What did the professor see?'),
              h('li', null, h('b', null, '22:30 '), 'What did Chef Bell find?'),
              h('li', null, h('b', null, '22:45 '), 'What did Mr Hart find, and what was on it?'),
              h('li', null, h('b', null, 'Why? '), 'Which two clues show the reason?')),
            h('div', { class: 'row' }, h('button', { class: 'btn primary big', onclick: () => { st.told = true; save(); rerender(); } }, 'Check our story ›'))));
          return;
        }
        root.appendChild(h('div', { class: 'card mt' }, h('h2', null, '🔎 How the clues fit'),
          REVEAL.map(([ic, t, d]) => h('div', { class: 'md-step' }, h('span', null, ic), h('div', null, h('b', null, t), h('div', null, d))))));
        root.appendChild(h('h2', { class: 'mt' }, '📖 The ending'));
        scene(ENDING).forEach((e) => root.appendChild(e));
        const hints = CH.reduce((a, c) => a + (st.hints[c.puzzle.id] || 0), 0);
        const shown = CH.filter((c) => st.shown[c.puzzle.id]).length;
        // A case file, not a rank: hints are part of the game (see the rules), so they are not marked down.
        root.appendChild(h('div', { class: 'card md-score mt stack' },
          h('div', { class: 'md-badge' }, '🕵️'), h('div', { class: 'small', style: 'opacity:.8' }, 'Case file'),
          h('h2', null, 'Case closed'),
          h('p', null, 'Puzzles you cracked yourselves: ' + (4 - shown) + ' of 4. Hints you asked for: ' + hints + '.'),
          h('p', { class: 'small', style: 'opacity:.85' }, 'Now open your secret hunches from chapters 2 and 3. Who suspected Ivy first? What made anyone suspect someone else? And can you decode the professor’s last note?')));
        root.appendChild(h('div', { class: 'row center mt' },
          h('button', { class: 'btn primary big md-close', onclick: () => TD.gameOver({ title: 'Case closed', sub: 'The Blue Book is back with Chef Bell. Open your hunches and talk it over.', color: '#1f4e5f' }) }, '✓ Close the case'),
          h('button', { class: 'btn', onclick: () => go('clues') }, '🗂️ Look at all the clues'),
          h('button', { class: 'btn ghost', onclick: startOver }, 'Play the case again')));
      }

      // ---------- clue list
      function clues() {
        root.appendChild(nav());
        root.appendChild(h('h2', null, '🗂️ Every clue so far'));
        if (!st.rev.length) { root.appendChild(h('p', { class: 'muted' }, 'No clues yet. Start Chapter 1 and tap the clue cards.')); return; }
        const list = h('div', { class: 'md-cluelist' });
        CH.forEach((c, i) => {
          const got = c.clues.filter((cl) => st.rev.includes(cl.id));
          if (!got.length) return;
          list.appendChild(h('h3', { class: 'mt' }, 'Chapter ' + (i + 1) + ': ' + c.title));
          got.forEach((cl) => list.appendChild(h('details', null, h('summary', null, h('span', null, cl.icon), cl.title), h('div', { html: cl.body }))));
        });
        root.appendChild(list);
        root.appendChild(h('div', { class: 'row center mt' }, h('button', { class: 'btn primary', onclick: () => go(st.done ? 'end' : 'ch', st.done ? null : st.ch) }, st.done ? 'Back to the ending' : (st.ch === 5 ? 'Back to the accusation' : 'Back to Chapter ' + st.ch))));
      }

      function render() {
        TD.clear(root);
        if (st.view === 'ch' && !unlocked(st.ch)) st.view = 'title';
        if (st.view === 'end' && !st.done) st.view = 'title';
        if (st.view === 'ch') chapter(st.ch);
        else if (st.view === 'clues') clues();
        else if (st.view === 'end') ending();
        else title();
      }
      render();
      return () => tour.stop();
    },
  });
})();
