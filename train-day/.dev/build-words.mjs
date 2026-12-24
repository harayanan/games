// Builds train-day/words.js from downloaded public lists. Run: node build-words.mjs <out>
import fs from 'fs';
import { topics } from './topics.mjs';
const D = new URL('.', import.meta.url).pathname;
const read = (f) => fs.readFileSync(D + f, 'utf8').split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter(Boolean);
const enable = read('enable1.txt').filter((w) => /^[a-z]+$/.test(w));
const popular = read('popular.txt').filter((w) => /^[a-z]+$/.test(w));
const g20 = read('g20.txt');
const rank = new Map(); g20.forEach((w, i) => { if (!rank.has(w)) rank.set(w, i); });
const enableSet = new Set(enable);

// ---- kid-safe filter -------------------------------------------------------------------------
const ld = read('bad-ldnoobw.txt').filter((w) => /^[a-z]+$/.test(w));
const manual = `
kill killer killers murder murderer dead death deaths deadly die dies died dying blood bloody gun guns gunman rifle pistol
shoot shooting shot shotgun bomb bombs bullet knife knives stab stabbed war wars warfare attack attacks assault torture
slaughter massacre corpse coffin suicide hang hanged noose execute execution poison terror terrorist terrorism victim
violence violent abuse abused punch choke strangle drown weapon weapons missile grenade army soldier soldiers troops
militia sniper hostage kidnap prison jail crime criminal crimes arrest arrested gang gangs thug mafia cartel riot
fatal funeral grave graves skull bury buried cancer tumor tumour
beer beers wine wines vodka whisky whiskey liquor booze drunk alcohol cocktail bourbon brandy rum gin ale lager pub
drug drugs cocaine heroin crack weed marijuana cannabis meth opium cigarette cigarettes tobacco cigar smoking casino gamble
gambling poker bet bets betting lottery lust seduce naked strip stripper stripping kissing lover lovers mistress affair
divorce pregnant pregnancy bra bras bikini lingerie prostitute pimp hell damn damned crap crappy piss pee poop poo fart farts
butt butts bum bums arse ass breast breasts buttock buttocks groin testicle sperm womb urine vomit puke pus snot diaper
stupid idiot idiots dumb moron fool ugly fat fatty loser losers hate hated hates hatred jerk freak dork retard lame sucker
cripple psycho crazy insane lunatic nazi nazis slave slaves slavery racist racism devil demon demons satan hellish evil
god gods goddess jesus christ church bible pray prayer allah religion religious islam muslim hindu christian jewish
dating kinky hump humping bang banged screw screwed screwing hooker horny sexy sexual sex
shag bitch bastard whore slut tits boob boobs penis vagina nipple nipples nude nudity porn porno
bloody gory gore horror scary terror zombie zombies
ass asses jackass dick dicks cock cocks pussy cum fag fags gay lesbian homo queer
suck sucks sucked sucking lick licking spank spanking whip whipped slap
cocaine drugged overdose
explode explosion explosive gunfire invade invasion combat
sin sins sinful sinner
`.split(/\s+/).filter(Boolean);
// Words removed only from the lists the app SHOWS. "date", "fire", "kiss" etc. are innocent, but a stem list is safer
// than reading 10,000 words; topic lists below are hand-checked and may still use innocent ones (dates the fruit).
const badStems = new Set([...ld, ...manual]);
const containsStems = ['fuck', 'shit', 'cunt', 'nigg', 'porn', 'whore', 'slut', 'bitch', 'dick', 'cock', 'penis',
  'vagin', 'sexu', 'sexy', 'rape', 'rapist', 'nazi', 'kill', 'murder', 'bastard', 'piss', 'fag', 'dildo', 'orgas',
  'nipple', 'boob', 'butt', 'tits', 'drunk', 'drug', 'suicid', 'tortur', 'slaughter', 'corpse', 'bomb', 'gun',
  'blood', 'death', 'dead', 'heroin', 'cocain', 'pimp', 'pubic', 'breast', 'semen', 'sperm', 'erotic', 'genital'];
// Allow-list for innocent words that contain one of the substrings above.
const allow = new Set(`button buttons butter buttery butterfly butterflies butterscotch rebutted gunny begun shogun
cocktails cockpit cockatoo cockatiel cockle peacock peacocks hancock hitchcock cockerel cockroach
scrape scraped scraper grape grapes drape drapes draped trapeze rapeseed
dickens dickie spice spices spicy spiced
bombay
heroine heroines heroin
deadline deadlines
amusement amusements basement basements skill skills skilled skillful skillet burgundy therapist therapists therapeutic bloodhound`.split(/\s+/).filter(Boolean));
// Some allowed-by-substring words still go (cocktails, deadline, cockroach is fine; heroin(e) stays out).
['cocktails', 'heroin', 'heroine', 'heroines', 'deadline', 'deadlines', 'rebutted'].forEach((w) => allow.delete(w));
const inflect = (s) => [s, s + 's', s + 'es', s + 'ed', s + 'd', s + 'ing', s + 'er', s + 'ers', s + 'y', s + 'ies',
  s.replace(/e$/, '') + 'ing', s.replace(/y$/, 'ies'), s + s.slice(-1) + 'ed', s + s.slice(-1) + 'ing', s + s.slice(-1) + 'er'];
const badSet = new Set();
for (const s of badStems) for (const f of inflect(s)) badSet.add(f);
const neutral = new Set(`god gods goddess jesus christ church bible pray prayer allah religion religious islam muslim hindu christian jewish
army soldier soldiers troops militia prison jail arrest arrested crime criminal crimes fatal funeral grave graves skull bury buried
cancer tumor tumour fool ugly fat fatty crazy insane lunatic evil sin sins sinful sinner hate hated hates hatred lame
casino gamble gambling poker bet bets betting lottery divorce pub ale lager gin rum grope domination escort scat snatch
snowballing shrimping twinkie fingering swinger bondage voyeur kinky lolita suck sucks sucked sucking lick licking slap whip whipped
attack attacks punch drown poison victim hostage riot gang gangs thug mafia cartel dating hump humping bang banged screw screwed screwing
smoking cigar cigarette cigarettes tobacco weed crack strip stripping kissing lover lovers affair mistress pregnant pregnancy bra bras bikini
diaper snot pus puke vomit poo poop pee urine womb groin buttock buttocks bum bums gory gore horror scary zombie zombies
dork freak jerk loser losers hellish devil demon demons satan
explode explosion explosive gunfire invade invasion combat overdose drugged`.split(/\s+/).filter(Boolean));
const shipStems = [...badStems].filter((w) => !neutral.has(w) && /^[a-z]+$/.test(w)).sort();
const shipContains = ['fuck', 'shit', 'cunt', 'nigg', 'porn', 'whore', 'slut', 'bitch', 'dildo', 'orgasm', 'nipple', 'boob', 'vagin',
  'penis', 'sexual', 'genital', 'erotic', 'cocain', 'masturb', 'pedophil', 'paedophil', 'bastard', 'rapist'];
const rot = (t) => t.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));
const isBad = (w) => {
  if (allow.has(w)) return false;
  if (badSet.has(w)) return true;
  return containsStems.some((s) => w.includes(s));
};

// ---- common (kid-safe, shown) ---------------------------------------------------------------
// popular.txt (ENABLE ∩ Wiktionary TV/film frequency) that also appears in the 20k web-frequency list; ordered by frequency.
const commonAll = popular.filter((w) => w.length >= 2 && w.length <= 10 && rank.has(w) && !isBad(w));
commonAll.sort((a, b) => rank.get(a) - rank.get(b));
// Drop a few very odd ones that slip in from web text.
const ok2 = new Set('of to in is on by it or be at as an we us if my do no he up so am me go hi ox ax oh ah'.split(' '));
const odd = new Set(`aah aal abo ados aff agin ais ala alb als ane ani ars ates avo awa ayah bel ben bis cis dei der des
dit dos eds een ens eta ets gat hep hes ich ids ins ions ism its lis los mas mis nos ons pas pes pis qua res sei ser sie
sis sol tis wos ya yo ye mon con pro ref sub pre tec non app apps`.split(/\s+/));
const hide = new Set(fs.readFileSync(D + 'hide2.txt', 'utf8').split(/\s+/).filter(Boolean));
const common = commonAll.filter((w) => !odd.has(w) && !hide.has(w) && !(w.length === 2 && !ok2.has(w)));
console.log('hidden', commonAll.filter((w) => hide.has(w)).length);

// ---- accepted extra (validation only, never shown) -----------------------------------------
const commonSet = new Set(common);
const extra = [];
const seen = new Set(common);
const add = (w) => { if (!seen.has(w)) { seen.add(w); extra.push(w); } };
enable.filter((w) => w.length >= 2 && w.length <= 6).forEach(add);
popular.filter((w) => w.length >= 7 && w.length <= 15).forEach(add);
// British spellings and a few everyday words ENABLE lacks.
`colours coloured honours favours neighbours centres metres litres theatres mums aeroplanes pyjama pyjamas
practise practised grey greys tyres tyre kerb kerbs plough ploughs mould moulds`.split(/\s+/).filter(Boolean).forEach(add);
extra.sort();

// ---- topics ------------------------------------------------------------------------------
const topicOut = {};
for (const [k, v] of Object.entries(topics)) {
  topicOut[k] = v.split(',').map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
  for (const e of topicOut[k]) if (!/^[a-z]+( [a-z]+)*$/.test(e)) throw new Error('bad topic entry ' + e);
}

// ---- answers: kid-safe, not a plain plural -----------------------------------------------------
const isPlural = (w) => (w.endsWith('s') && !w.endsWith('ss') && (enableSet.has(w.slice(0, -1)) || (w.endsWith('es') && enableSet.has(w.slice(0, -2)))));

const out = `// words.js — shared offline word lists for the word games. Generated by a build script; do not hand-edit the lists.
// SOURCES AND LICENCES
// - Accepted guesses: the ENABLE2K word list (enable1.txt, public domain, via github.com/dolph/dictionary),
//   words of 2–6 letters, plus longer words from popular.txt (same repo: ENABLE words that also appear in
//   Wiktionary's TV/film frequency lists).
// - Common words (shown to players): popular.txt words that also appear in the 20,000 most frequent words of the
//   Google Web Trillion Word Corpus (github.com/first20hours/google-10000-english, 20k.txt; educational/personal use),
//   ordered by that frequency. Used only to choose and order words; no corpus text is shipped.
// - Kid-safe filter: the LDNOOBW English list (CC BY 4.0) plus a hand-written list of violent, adult, body, insult,
//   religious and crime words, with inflections and substrings. Topic lists are hand-written for Train Day.
// API (keep stable):
//   TD.WORDS.common          all kid-safe common words, most frequent first (lower case a–z)
//   TD.WORDS.answers(len)    kid-safe common words of that length, most frequent first, plain plurals removed
//   TD.WORDS.isWord(w)       true for any accepted English word (larger list, for checking guesses)
//   TD.WORDS.topics          { 'Animals': [...], ... } single words and short phrases (letters and spaces)
//   TD.WORDS.level(w)        1 (very common) .. 3 (less common), from frequency order; 3 for words not in common
//   TD.WORDS.isPrefix(p)     true if some accepted word starts with p (p itself may or may not be a word)
//   TD.WORDS.withPrefix(p,n) up to n kid-safe common words that start with p (for hints and "you could have made")
//   TD.WORDS.isKidSafe(w)    false if w is on the rude/adult/slur/violence stoplist (so games don't echo it back)
(function () {
  const TD = self.TD;
  const C = '${common.join(' ')}';
  const X = '${extra.join(' ')}';
  // Rude/adult stoplist for isKidSafe, stored ROT13 so the file reads cleanly. Stems are matched with simple
  // inflections (s, es, ed, ing, er, y...); the second list matches anywhere inside a word.
  const RS = '${rot(shipStems.join(' '))}';
  const RC = '${rot(shipContains.join(' '))}';
  const OK = '${[...allow].join(' ')}';
  const T = ${JSON.stringify(Object.fromEntries(Object.entries(topicOut).map(([k, v]) => [k, v.join(',')])), null, 0)};
  const common = C.split(' ');
  const all = common.concat(X.split(' ')).sort();
  const set = new Set(all);
  const pos = new Map(); common.forEach((w, i) => pos.set(w, i));
  const byLen = {};
  const plural = (w) => w.endsWith('s') && !w.endsWith('ss') && (set.has(w.slice(0, -1)) || (w.endsWith('es') && set.has(w.slice(0, -2))));
  const lower = (p) => { let lo = 0, hi = all.length; while (lo < hi) { const m = (lo + hi) >> 1; if (all[m] < p) lo = m + 1; else hi = m; } return lo; };
  const unrot = (t) => t.replace(/[a-z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 97 + 13) % 26) + 97));
  const rude = new Set();
  for (const st of unrot(RS).split(' ')) [st, st + 's', st + 'es', st + 'ed', st + 'd', st + 'ing', st + 'er', st + 'ers', st + 'y', st + 'ies',
    st.replace(/e$/, '') + 'ing', st.replace(/y$/, 'ies'), st + st.slice(-1) + 'ed', st + st.slice(-1) + 'ing', st + st.slice(-1) + 'er'].forEach((f) => rude.add(f));
  const rudeIn = unrot(RC).split(' ');
  const okSet = new Set(OK.split(' '));
  const topics = {};
  for (const k in T) topics[k] = T[k].split(',');
  TD.WORDS = {
    common,
    topics,
    answers(len) {
      if (!byLen[len]) byLen[len] = common.filter((w) => w.length === len && !plural(w));
      return byLen[len];
    },
    isWord: (w) => set.has(String(w).toLowerCase()),
    level(w) {
      const i = pos.get(String(w).toLowerCase());
      if (i === undefined) return 3;
      return i < 3000 ? 1 : i < 7000 ? 2 : 3;
    },
    isPrefix(p) { p = String(p).toLowerCase(); const i = lower(p); return i < all.length && all[i].startsWith(p); },
    isKidSafe(w) {
      w = String(w).toLowerCase().replace(/[^a-z]/g, '');
      if (!w || okSet.has(w)) return true;
      return !rude.has(w) && !rudeIn.some((r) => w.includes(r));
    },
    withPrefix(p, n = 10) { p = String(p).toLowerCase(); return common.filter((w) => w.startsWith(p)).slice(0, n); },
  };
})();
`;
fs.writeFileSync(process.argv[2], out);
const by = (len) => common.filter((w) => w.length === len && !isPlural(w)).length;
console.log('common', common.length, 'common3-8', common.filter((w) => w.length >= 3 && w.length <= 8).length,
  'answers4/5/6', by(4), by(5), by(6), 'extra', extra.length, 'bytes', out.length);
