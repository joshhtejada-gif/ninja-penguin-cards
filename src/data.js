const ELEMENTS = ['fire', 'snow', 'water'];
const EMOJI = { fire: '🔥', snow: '❄️', water: '💧' };
const BEATS = { fire: 'snow', snow: 'water', water: 'fire' };
const RARITY = [
  { name: 'Common', color: 'White', hex: '#f2f2f2', lo: 2, hi: 4, w: 50, glow: 0 },
  { name: 'Uncommon', color: 'Green', hex: '#3fbf5a', lo: 5, hi: 6, w: 27, glow: .35 },
  { name: 'Rare', color: 'Blue', hex: '#3a86ff', lo: 7, hi: 8, w: 15, glow: .5 },
  { name: 'Epic', color: 'Purple', hex: '#a24bff', lo: 9, hi: 10, w: 6.5, glow: .65 },
  { name: 'Legendary', color: 'Gold', hex: '#ffc93a', lo: 11, hi: 12, w: 1.5, glow: .85 },
];
const BELTS = [['White', 0xf4f4f4], ['Yellow', 0xffd93b], ['Orange', 0xff9330], ['Green', 0x3fbf5a], ['Blue', 0x3a7bff],
  ['Red', 0xe23b3b], ['Purple', 0x9b4bff], ['Brown', 0x8a5a2b], ['Black', 0x151515]];
// set colours are separate from rarity: a set needs different colours
const COLORS = [{ id: 'red', name: 'Red', hex: '#e53935' }, { id: 'blue', name: 'Blue', hex: '#1e88e5' }, { id: 'green', name: 'Green', hex: '#43a047' },
  { id: 'yellow', name: 'Yellow', hex: '#fdd835' }, { id: 'orange', name: 'Orange', hex: '#fb8c00' }, { id: 'purple', name: 'Purple', hex: '#8e24aa' }];
const PICK_TIME = 20, BOSS_WINS = 5, LOADOUT = 7, DECK_SIZE = 20, MAX_EL = 8;
const D = 6; // distance of the card layer in front of the camera
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const hex = n => '#' + n.toString(16).padStart(6, '0');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rarityOfNum = n => n <= 4 ? 0 : n <= 6 ? 1 : n <= 8 ? 2 : n <= 10 ? 3 : 4;

// ---------- power cards ----------
// a power card is a normal element card with a glowing number. Win a round with it to set off its power.
const POWERS = {
  low: { ico: '🔻', name: 'Low Wins', short: () => 'LOWER WINS', text: () => 'Next round, the lower number wins' },
  minus: { ico: '📉', name: 'Minus Two', short: () => 'OPPONENT −2', text: () => "Next round, the opponent's card gets −2" },
  block: { ico: '🚫', name: 'Block', short: a => `BLOCK ${EMOJI[a]}`, text: a => `Next round, the opponent can't play ${EMOJI[a]}` },
  change: { ico: '🔀', name: 'Change', short: a => `${EMOJI[a.split('>')[0]]} → ${EMOJI[a.split('>')[1]]}`,
    text: a => `Next round, ${EMOJI[a.split('>')[0]]} cards count as ${EMOJI[a.split('>')[1]]}` },
  discard: { ico: '💥', name: 'Discard', short: a => `DISCARD ${/^\d$/.test(a) ? COLORS[+a].name.toUpperCase() : EMOJI[a]}`,
    text: a => `Discard one of the opponent's won ${/^\d$/.test(a) ? COLORS[+a].name.toLowerCase() : EMOJI[a]} cards` },
};
const cardId = c => `${c.el}.${c.num}.${c.m}.${c.c}` + (c.p ? `.${c.p}.${c.pa || ''}` : '');
const strHash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
function cardFromId(id) {
  const parts = id.split('.');
  if (parts.length === 3 || parts.length === 5) parts.splice(3, 0, String(strHash(id) % 6)); // older cards had no colour: give each a fixed one
  const [el, num, m, col, p, pa] = parts;
  const c = { el, num: +num, m: +m, c: +col % 6, r: el === 'shadow' ? 5 : rarityOfNum(+num) };
  c.m = moveFor(c);
  if (p) { c.p = p; c.pa = pa; }
  c.id = cardId(c);
  return c;
}
// each card's attack comes from its rarity (rares sometimes get a fun extra); the legendary is always the signature (index 5)
const MOVE_BY_R = [0, 1, 2, 3, 5];
function moveFor(c) { if (c.el === 'shadow') return c.m; if (c.r === 2 && (c.m === 4 || c.m === 6)) return c.m; return MOVE_BY_R[c.r] ?? 0; }
function addPower(c) {
  const p = pick(Object.keys(POWERS));
  c.p = p; c.pa = '';
  if (p === 'block') c.pa = pick(ELEMENTS);
  if (p === 'change') { const a = pick(ELEMENTS); c.pa = a + '>' + pick(ELEMENTS.filter(e => e !== a)); }
  if (p === 'discard') c.pa = Math.random() < .5 ? pick(ELEMENTS) : String(Math.floor(Math.random() * 6));
}
function rollRarity(w) {
  let x = Math.random() * w.reduce((s, v) => s + v, 0), r = 0;
  while (r < 4 && x >= w[r]) { x -= w[r]; r++; }
  return r;
}
const BASE_W = RARITY.map(R => R.w);
function genCard({ el, w = BASE_W, power = 0, minR = 0, r, col } = {}) {
  el = el || pick(ELEMENTS);
  r = r ?? Math.max(minR, rollRarity(w));
  const R = RARITY[r];
  const c = { el, r, num: R.lo + Math.floor(Math.random() * (R.hi - R.lo + 1)), m: r === 2 && Math.random() < .25 ? pick([4, 6]) : MOVE_BY_R[r], c: col ?? Math.floor(Math.random() * 6) };
  if (Math.random() < power) addPower(c);
  c.id = cardId(c);
  return c;
}
const cardName = c => `${RARITY[c.r].name} ${COLORS[c.c].name} ${EMOJI[c.el]} ${c.num}` + (c.p ? ` ⚡${POWERS[c.p].name}` : '');

// ---------- customization ----------
const BAND_COLORS = [
  { id: 'red', name: 'Red', c: 0xd8343a, belt: 0 }, { id: 'blue', name: 'Blue', c: 0x3b7bd8, belt: 0 },
  { id: 'green', name: 'Green', c: 0x2fbf71, belt: 0 }, { id: 'yellow', name: 'Yellow', c: 0xf2c12e, belt: 1 },
  { id: 'orange', name: 'Orange', c: 0xff7f27, belt: 2 }, { id: 'teal', name: 'Teal', c: 0x16a3a3, belt: 3 },
  { id: 'pink', name: 'Pink', c: 0xe84393, belt: 4 }, { id: 'purple', name: 'Purple', c: 0x9b59b6, belt: 5 },
  { id: 'white', name: 'White', c: 0xf4f4f4, belt: 6 }, { id: 'black', name: 'Black', c: 0x151515, belt: 7 },
  { id: 'gold', name: 'Gold', c: 0xffc93a, belt: 8 },
];
// slot "head" = one hat or face item, slot "back" = one back item
const ITEMS = [
  { id: 'scarf', name: 'Red Scarf', slot: 'back', belt: 0, ico: '🧣' },
  { id: 'shades', name: 'Cool Shades', slot: 'head', belt: 1, ico: '🕶️' },
  { id: 'kasa', name: 'Bamboo Hat', slot: 'head', belt: 2, ico: '👒' },
  { id: 'cape', name: 'Hero Cape', slot: 'back', belt: 3, ico: '🦸' },
  { id: 'patch', name: 'Eye Patch', slot: 'head', belt: 4, ico: '🏴‍☠️' },
  { id: 'horns', name: 'Oni Horns', slot: 'head', belt: 5, ico: '👹' },
  { id: 'katana', name: 'Katana', slot: 'back', belt: 6, ico: '🗡️' },
  { id: 'helmet', name: 'Samurai Helmet', slot: 'head', belt: 7, ico: '⛑️' },
  { id: 'wings', name: 'Dragon Wings', slot: 'back', belt: 7, ico: '🐉' },
  { id: 'crown', name: 'Golden Crown', slot: 'head', belt: 8, ico: '👑' },
  { id: 'mask', name: 'Ninja Mask', slot: 'head', sensei: true, ico: '🥷' },
];

// ---------- bosses ----------
const BOSSES = [
  { id: 'shadow', tend: { fire: .34, water: .33, snow: .33 }, name: 'Shadow', belt: 0, dojo: 'classic', trick: 'shadow', title: 'Master of Secrets', color: '#b57bff',
    taunt: "You'll never see my cards coming.", rule: 'Their cards stay face down, even after they play them. You only see who won each round.',
    look: { body: 0x0d0d14, band: 0x5b2a86, head: 'mask', headColor: 0x221133, eye: 0xc08bff, aura: 0x6a3fa0 } },
  { id: 'blaze', tend: { fire: .6, water: .2, snow: .2 }, name: 'Blaze', belt: 1, dojo: 'fire', trick: 'lava', title: 'The Living Flame', color: '#ff8a3a',
    taunt: 'Hope you can jump. The floor is lava!', rule: 'Every 3 rounds lava rises. Tap fast (or mash Space) to jump out, or lose one of your won cards.',
    look: { body: 0x7a1a08, band: 0xff6a00, head: 'flames', aura: 0xff6a00 } },
  { id: 'tide', tend: { fire: .2, water: .6, snow: .2 }, name: 'Tide', belt: 2, dojo: 'water', trick: 'tide', title: 'Ruler of the Waves', color: '#4fd8ff',
    taunt: "Let's see you find your cards after this!", rule: 'Every 2 rounds a wave washes across the mat and shuffles your hand around.',
    look: { body: 0x0c3a6b, band: 0x3fe0d0, back: 'cape', backColor: 0x1a8fd8 } },
  { id: 'frostbite', tend: { fire: .2, water: .2, snow: .6 }, name: 'Frostbite', belt: 3, dojo: 'snow', trick: 'freeze', title: 'The Ice Queen', color: '#bfeaff',
    taunt: 'Your cards are about to get very... cold.', rule: "Every round, one random card in your hand freezes and can't be played that round.",
    look: { body: 0x5a9fd0, band: 0xffffff, head: 'icecrown' } },
  { id: 'mirror', tend: { fire: .34, water: .33, snow: .33 }, name: 'Mirror', belt: 4, dojo: 'classic', trick: 'mirror', title: 'The Copycat', color: '#d9e2ec',
    taunt: 'Anything you can do, I can do too.', rule: 'Half the time, Mirror copies the last card you played. Stay unpredictable!',
    look: { body: 0xc8d2de, band: 0x6d7480, metal: true, head: 'visor' } },
  { id: 'storm', tend: { fire: .2, water: .45, snow: .35 }, name: 'Storm', belt: 5, dojo: 'water', trick: 'storm', title: 'Bringer of Thunder', color: '#ffe14a',
    taunt: 'Feel the lightning!', rule: 'Before each round a meter swings. Hit Space (or tap) at the right moment. Perfect: your next card +2. Miss: −2.',
    look: { body: 0x3a4250, band: 0xffe14a, head: 'cloud' } },
  { id: 'phantom', tend: { fire: .2, water: .3, snow: .5 }, name: 'Phantom', belt: 6, dojo: 'snow', trick: 'phantom', title: 'The Vanishing Blade', color: '#7ff0e0',
    taunt: "Now you see me... now you don't.", rule: 'Every 4 rounds Phantom tries to swap one of your won cards with theirs. Press the arrow shown on screen in time to dodge!',
    look: { body: 0xd8dce8, band: 0x16a3a3, ghost: true, back: 'katana' } },
  { id: 'grandmaster', tend: { fire: .4, water: .3, snow: .3 }, name: 'Grandmaster', belt: 7, dojo: 'fire', trick: 'all', title: 'Keeper of the Black Belt', color: '#ffd76a',
    taunt: 'I have mastered every trick. Have you?', rule: "Uses a different boss's trick every round: shadow, lava, tide, freeze, mirror, storm or phantom.",
    look: { body: 0x111111, band: 0xffc93a, head: 'helmet', back: 'cape', backColor: 0xb3121f } },
];
const SENSEI = { id: 'sensei', tend: { fire: .34, water: .33, snow: .33 }, name: 'Sensei', dojo: 'sensei', trick: 'none', title: 'The Final Master', color: '#e6d4ff',
  taunt: 'Show me everything you have learned, young one.', rule: 'Sensei reads your every move, blocks your sets and uses power cards perfectly. Beat him to become a Master.',
  look: { body: 0x55576a, band: 0xf4f4f4, head: 'senseihat', beard: true, brow: 0xf0f0f0 } };
// ---------- clans, rival dojos and their masters ----------
const CLANS = {
  fire: { name: 'Fire Dojo', clan: 'Fire Clan', emblem: '🔥', color: '#ff6a3a', soft: '#ffb347', style: 'Aggressive', sig: 'fire.12.5.0',
    desc: 'Hit hard and finish fast. Fire fighters love big numbers and never back down.', outfit: 'fireclan', master: 'firemaster' },
  water: { name: 'Water Dojo', clan: 'Water Clan', emblem: '🌊', color: '#3aa0ff', soft: '#7fd4ff', style: 'Patient', sig: 'water.12.5.1',
    desc: 'Flow around your opponent. Water fighters wait, read and counter.', outfit: 'waterclan', master: 'watermaster' },
  snow: { name: 'Snow Dojo', clan: 'Snow Clan', emblem: '❄️', color: '#9fdcff', soft: '#e6f6ff', style: 'Defensive', sig: 'snow.12.5.5',
    desc: 'Stand firm like the mountain. Snow fighters guard their cards and build sets.', outfit: 'snowclan', master: 'snowmaster' },
};
const RIVAL_RANKS = [['White', 0xf4f4f4], ['Green', 0x3fbf5a], ['Brown', 0x8a5a2b], ['Black', 0x151515]];
const rb = (id, name, dojo, trick, title, color, taunt, rule, look, tend, rank) => ({ id, name, belt: rank, dojo, trick, title, color, taunt, rule, look, tend, rival: dojo });
const RIVALS = {
  fire: [
    rb('kaji', 'Kaji the Spark', 'fire', 'storm', 'Fire Dojo Test I', '#ffb347', 'Keep up with my sparks!', BOSSES[5].rule, { body: 0x5a1a10, band: 0xff8a2a, wear: 'flamesuit', aura: 0xff8a2a }, { fire: .6, water: .2, snow: .2 }, 0),
    rb('ashkite', 'Ash Kite', 'fire', 'mirror', 'Fire Dojo Test II', '#ff7a5a', 'I learn every move you make.', BOSSES[4].rule, { body: 0x2a1a1a, band: 0xff4a2a, head: 'flamemask', wear: 'ninjasuit' }, { fire: .55, water: .2, snow: .25 }, 1),
    rb('pyra', 'Pyra', 'fire', 'lava', 'Fire Dojo Test III', '#ff5a1a', 'The floor is mine. Jump or burn!', BOSSES[1].rule, { body: 0x7a1a08, band: 0xffd23a, head: 'flames', wear: 'fireclangi' }, { fire: .65, water: .15, snow: .2 }, 2),
  ],
  water: [
    rb('mizu', 'Mizu', 'water', 'tide', 'Water Dojo Test I', '#7fd4ff', 'Can you find your cards in the current?', BOSSES[2].rule, { body: 0x0c3a6b, band: 0x7fd4ff, head: 'wavehood' }, { fire: .2, water: .6, snow: .2 }, 0),
    rb('coral', 'Coral Fang', 'water', 'phantom', 'Water Dojo Test II', '#ff8a9a', 'Blink and your cards are mine.', BOSSES[6].rule, { body: 0x1a4a6a, band: 0xff8a9a, wear: 'wavesuit', ghost: true }, { fire: .2, water: .55, snow: .25 }, 1),
    rb('undertow', 'Undertow', 'water', 'shadow', 'Water Dojo Test III', '#3a6aff', 'The deep hides everything.', BOSSES[0].rule, { body: 0x0a1a3a, band: 0x3a6aff, head: 'mask', headColor: 0x0a2a5a, eye: 0x6ac8ff }, { fire: .25, water: .55, snow: .2 }, 2),
  ],
  snow: [
    rb('yuki', 'Yuki', 'snow', 'freeze', 'Snow Dojo Test I', '#dff4ff', 'Your fingers are getting cold.', BOSSES[3].rule, { body: 0x7fb0d0, band: 0xffffff, head: 'icecrown' }, { fire: .2, water: .2, snow: .6 }, 0),
    rb('hail', 'Hailstorm', 'snow', 'storm', 'Snow Dojo Test II', '#bfe6ff', 'Hail is just angry snow.', BOSSES[5].rule, { body: 0x5a6a7a, band: 0xbfe6ff, head: 'cloud', wear: 'icearmor' }, { fire: .25, water: .2, snow: .55 }, 1),
    rb('permafrost', 'Permafrost', 'snow', 'tide', 'Snow Dojo Test III', '#9fdcff', 'An avalanche of cards is coming.', BOSSES[2].rule, { body: 0xdfe8f4, band: 0x3a6a9a, wear: 'snowclanfur', head: 'furhat' }, { fire: .2, water: .25, snow: .55 }, 2),
  ],
};
const MASTERS = {
  fire: { id: 'magmar', name: 'Magmar the Unbroken', belt: 3, dojo: 'fire', trick: 'lavafloor', title: 'Master of the Fire Dojo', color: '#ff4a1a', rival: 'fire', master: true,
    taunt: 'Mountains crumble. I do not.', rule: 'The floor is lava for the whole fight. Every 2 rounds it surges: tap fast (or mash Space) to stay up, or lose one of your won cards.',
    look: { body: 0x3a0a04, band: 0xff4a00, head: 'horns', headColor: 0x1a0602, wear: 'firemasterrobe', aura: 0xff5a10 }, tend: { fire: .6, water: .2, snow: .2 } },
  water: { id: 'ryuu', name: 'Ryuu of the Deep Tide', belt: 3, dojo: 'water', trick: 'flood', title: 'Master of the Water Dojo', color: '#2a8aff', rival: 'water', master: true,
    taunt: 'The tide always comes back.', rule: 'The mat floods. Every 2 rounds the water rises and soaks 2 of your cards: soaked cards get −2 that round.',
    look: { body: 0x0a2a5a, band: 0x4fd8ff, head: 'wavehood', wear: 'watermasterrobe', hand: 'staff', aura: 0x4fd8ff }, tend: { fire: .2, water: .6, snow: .2 } },
  snow: { id: 'frost', name: 'Grandmother Frost', belt: 3, dojo: 'snow', trick: 'blizzard', title: 'Master of the Snow Dojo', color: '#e6f6ff', rival: 'snow', master: true,
    taunt: 'Bundle up, little one. It gets cold.', rule: 'A blizzard blows every round and buries 2 of your cards in snow. You can still play them, but you cannot see what they are.',
    look: { body: 0xb8d0e0, band: 0xffffff, head: 'furhat', wear: 'snowmasterrobe', hand: 'wand', brow: 0xffffff, aura: 0xdff4ff }, tend: { fire: .2, water: .2, snow: .6 } },
};
const TRICK_NAMES = { shadow: "Shadow's hidden cards", lava: "Blaze's lava", tide: "Tide's wave", freeze: "Frostbite's freeze",
  mirror: "Mirror's copy", storm: "Storm's meter", phantom: "Phantom's swap" };

// ---------- packs ----------
const PACKS = {
  bronze: { name: 'Bronze Pack', size: 3, col: '#d08a4a', w: [55, 28, 12, 4.5, .5], power: .08 },
  silver: { name: 'Silver Pack', size: 4, col: '#c9d2de', w: [45, 30, 16, 7, 2], power: .1 },
  gold: { name: 'Gold Pack', size: 5, col: '#ffc93a', w: [38, 30, 19, 10, 3], power: .12 },
  boss: { name: 'Boss Pack', size: 5, col: '#ff5b4b', w: [30, 30, 24, 12, 4], power: .15, guar: 3 },
  sensei: { name: 'Sensei Pack', size: 6, col: '#b07bff', w: [20, 28, 28, 16, 8], power: .2, guar: 4 },
};
const packForBelt = b => b <= 2 ? 'bronze' : b <= 5 ? 'silver' : 'gold';

// ---------- dojos ----------
const DOJOS = {
  classic: { name: 'Classic Dojo', bg: 0x2b1b10, floor: 0xffffff, mat: 0xc9b77a, paper: '#f3ead6', frame: '#4a2e1a', kanji: 'FIGHT',
    hemi: [0xfff2dd, 0x553322, .85], sun: [0xffffff, .8], amb: 'dust', ambCol: 0xffe6b0 },
  fire: { name: 'Fire Dojo', bg: 0x2a0c05, floor: 0xff8f70, mat: 0x8a2a12, paper: '#ffb27a', frame: '#2a0a04', kanji: 'FIRE',
    hemi: [0xffb080, 0x551a0a, .8], sun: [0xffa060, .95], amb: 'ember', ambCol: 0xff8a2a },
  water: { name: 'Water Dojo', bg: 0x0b2236, floor: 0x9ac8ff, mat: 0x3f7fb8, paper: '#cfe9ff', frame: '#0d3557', kanji: 'WATER',
    hemi: [0xcfe8ff, 0x1a3a55, .85], sun: [0xbfe0ff, .8], amb: 'bubble', ambCol: 0xbfe8ff },
  snow: { name: 'Snow Dojo', bg: 0x203040, floor: 0xdde8f5, mat: 0xe8f2fb, paper: '#f4faff', frame: '#5b7c99', kanji: 'SNOW',
    hemi: [0xffffff, 0x6a88a8, .95], sun: [0xffffff, .75], amb: 'snow', ambCol: 0xffffff },
  sensei: { name: "Sensei's Temple", bg: 0x1d1030, floor: 0xd9b8a0, mat: 0x7a2a3a, paper: '#fff0c8', frame: '#5a1020', kanji: 'MASTER',
    hemi: [0xffe2b0, 0x3a1840, .85], sun: [0xffd58a, .95], amb: 'petal', ambCol: 0xffb7d5 },
};
const DOJO_LIST = ['classic', 'fire', 'water', 'snow'];

// ---------- save ----------
const SAVE_KEY = 'ninjaPenguinSave';
function starterDeck() {
  const cards = [];
  let col = 0;
  for (const [el, c] of [['fire', 4], ['water', 4], ['snow', 3]]) {
    for (let i = 0; i < c; i++) cards.push(genCard({ el, r: 0, col: col++ % 6 }));
    for (let i = 0; i < 2; i++) cards.push(genCard({ el, r: 1, col: col++ % 6 }));
    cards.push(genCard({ el, r: 2, col: col++ % 6 }));
  }
  return cards;
}
function freshSave() {
  const s = { v: 1, colors: 1, clan: null, rivals: {}, belt: 0, beltWins: 0, coll: {}, deck: [], packs: [], cust: { band: 'red', head: null, back: 'scarf' },
    master: false, bosses: [], muted: false,
    stats: { wins: 0, losses: 0, draws: 0, streak: 0, best: 0, played: { fire: 0, snow: 0, water: 0 },
      dojo: { classic: 0, fire: 0, water: 0, snow: 0, sensei: 0 }, packs: 0 } };
  for (const c of starterDeck()) { s.coll[c.id] = (s.coll[c.id] || 0) + 1; s.deck.push(c.id); }
  return s;
}
let S;
let welcomeBack = 0;
try { S = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { S = null; }
// a damaged save falls back to the automatic backup
if (!S || S.v !== 1) { try { const b = JSON.parse(localStorage.getItem(SAVE_KEY + '_backup')); if (b && b.v === 1) S = b; } catch (e) {} }
if (!S || S.v !== 1) {
  S = freshSave();
  // carry over belts from the older version of the game, plus a pack for every belt already earned
  let old = 0;
  try { old = parseInt(localStorage.getItem('ninjaPenguinWins'), 10) || 0; } catch (e) {}
  if (old > 0) {
    S.belt = Math.min(8, Math.floor(old / 3));
    S.beltWins = S.belt < 8 ? old % 3 : 0;
    S.stats.wins = old;
    for (let i = 0; i < S.belt; i++) S.packs.push('silver');
    welcomeBack = S.belt;
  }
}
// collections saved before colours existed are converted once (each old card keeps a fixed colour)
if (!S.colors) {
  const coll = {};
  for (const id in S.coll) { const nid = cardFromId(id).id; coll[nid] = (coll[nid] || 0) + S.coll[id]; }
  S.coll = coll; S.deck = S.deck.map(id => cardFromId(id).id); S.colors = 1;
}
// the new card set: every owned card converts to the attack for its element and rarity (counts merge)
if (!S.cardsV2) {
  const coll = {};
  for (const id in S.coll) { const nid = cardFromId(id).id; coll[nid] = (coll[nid] || 0) + S.coll[id]; }
  S.coll = coll; S.deck = S.deck.map(id => cardFromId(id).id); S.cardsV2 = 1;
}
S.rivals = S.rivals || {};
for (const d of ELEMENTS) S.rivals[d] = Object.assign({ belt: 0, wins: 0, master: false }, S.rivals[d] || {});
const fresh = freshSave();
S.stats = Object.assign(fresh.stats, S.stats || {});
for (const k of ['played', 'dojo']) S.stats[k] = Object.assign(fresh.stats[k], S.stats[k] || {});
function save() { try { const s = JSON.stringify(S); localStorage.setItem(SAVE_KEY, s); if (Date.now() - (save.last || 0) > 30000) { localStorage.setItem(SAVE_KEY + '_backup', s); save.last = Date.now(); } } catch (e) {} } // keeps a backup copy at most every 30 s
save();

const unlocked = x => x.sensei ? S.master : x.belt <= S.belt;
const lockText = x => x.sensei ? 'Beat Sensei' : `${BELTS[x.belt][0]} Belt`;
const chip = b => `<span class="belt${b === 8 ? ' black' : ''}" style="--bc:${hex(BELTS[b][1])}">${BELTS[b][0]} Belt</span>`;
const testReady = () => S.belt < 8 && S.beltWins >= 3;
const progressText = () => S.belt >= 8 ? (S.master ? 'Master!' : 'Top rank! Challenge Sensei') :
  testReady() ? `Belt Test ready: beat ${BOSSES[S.belt].name}!` : `${S.beltWins}/3 wins to the Belt Test`;
function deckProblem(ids = S.deck) {
  if (ids.length !== DECK_SIZE) return `Your deck has ${ids.length}/${DECK_SIZE} cards.`;
  const cnt = {}, el = { fire: 0, snow: 0, water: 0 };
  for (const id of ids) { cnt[id] = (cnt[id] || 0) + 1; el[id.split('.')[0]]++; }
  for (const id in cnt) if (cnt[id] > (S.coll[id] || 0)) return 'Your deck uses cards you do not own.';
  for (const e of ELEMENTS) if (el[e] > MAX_EL) return `Max ${MAX_EL} ${EMOJI[e]} cards in a deck.`;
  return '';
}
