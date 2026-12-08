// ---------- what fighters can look like: body, hair, hats, clothes, outfits and unlocks (pure data, no drawing) ----------
const SKIN_TONES = [0xffe4d2, 0xf8d2b0, 0xecbd93, 0xdca57a, 0xc98d5e, 0xae7448, 0x8e5a36, 0x6e4329, 0x52311e, 0x3a2112];
const HAIR_COLORS = [['black', 0x1c1616], ['darkbrown', 0x3a2418], ['brown', 0x6a4228], ['auburn', 0x8a3a1a], ['ginger', 0xc8642a], ['blonde', 0xe2c27a],
  ['gray', 0x9a9aa0], ['white', 0xeeeef2], ['bleach', 0xfff4c4], ['blue', 0x1a6aff], ['purple', 0x8a3aff], ['pink', 0xff3aa8], ['lime', 0x8aff3a], ['red', 0xe02a2a], ['teal', 0x16c8c8]];
const HAIR_MODES = { solid: 'Solid', twotone: 'Two-tone', frosted: 'Frosted tips', dyed: 'Dyed ends' };
const HAIRCUTS = { liberty: 'Liberty spikes', mohawk: 'Tall mohawk', mohawkshort: 'Short mohawk', mohawkfan: 'Fanned mohawk', anime: 'Spiky', frosted: 'Frosted spikes', pompadour: 'Slicked pompadour', swept: 'Swept prep cut', crew: 'Crew cut',
  slick: 'Slicked back', emo: 'Emo side fringe', curlybun: 'Messy curly bun', ponytail: 'High ponytail', spacebuns: 'Space buns', longstraight: 'Long middle part',
  braids: 'Box braids', locs: 'Locs pulled up', buzz: 'Buzz cut + design', mullet: 'Mullet', wolf: 'Wolf cut', bowl: 'Bowl cut', sidecut: 'Shaved sides, long top',
  afro: 'Afro', pigtails: 'Pigtails', bald: 'Bald' };
const BUILDS = { slim: { h: 1, sh: .9, chest: .88, waist: .88, hip: .92, bust: .72, arm: .82, leg: .85, neck: .92 }, athletic: { h: 1, sh: 1, chest: 1, waist: 1, hip: 1, bust: 1, arm: 1, leg: 1, neck: 1 },
  muscular: { h: 1.02, sh: 1.14, chest: 1.14, waist: 1.05, hip: 1.04, bust: 1.05, arm: 1.34, leg: 1.2, neck: 1.25, musc: 1 }, heavy: { h: 1, sh: 1.06, chest: 1.18, waist: 1.3, hip: 1.18, bust: 1.3, arm: 1.22, leg: 1.25, neck: 1.2, belly: .05 },
  curvy: { h: .99, sh: 1.02, chest: 1.05, waist: .96, hip: 1.2, bust: 1.32, arm: 1.06, leg: 1.16, neck: 1.05 }, short: { h: .9, sh: 1, chest: 1, waist: 1, hip: 1, bust: 1, arm: 1, leg: 1, neck: 1 },
  tall: { h: 1.08, sh: 1.02, chest: 1, waist: 1, hip: 1, bust: 1, arm: 1, leg: 1, neck: 1 } };
const BUILD_NAMES = { slim: 'Lanky', athletic: 'Athletic', muscular: 'Muscular', heavy: 'Chunky', curvy: 'Curvy / Stocky', short: 'Short', tall: 'Tall' };
const FACE_SHAPES = ['Oval', 'Square jaw', 'Long', 'Round', 'Lantern jaw', 'Pointy chin'], NOSE_SHAPES = ['Straight', 'Big', 'Hooked', 'Button', 'Broad'];
const EYE_SHAPES = ['Classic', 'Wide', 'Squinty', 'Heavy-lidded', 'Beady'], BROW_SHAPES = ['Straight', 'Arched', 'Heavy', 'Unibrow'];
const POSTURES = { auto: ['Match personality', '🎭'], straight: ['Stand tall', '🧍'], slouch: ['Slouch', '🫠'], chest: ['Chest out', '🦚'], pockets: ['Hands in pockets', '🤙'] };
const ARCH_POSTURE = { hothead: 'chest', cool: 'pockets', showoff: 'chest', goofball: 'slouch', assassin: 'straight', hype: 'chest', villain: 'straight', underdog: 'slouch' };
const EYE_COLORS = [0x3a2414, 0x5a3a1a, 0x2a5a8a, 0x2a7a4a, 0x6a6a7a];
const HAT_STYLES = { beanie: { cuffed: 'Cuffed', slouchy: 'Slouchy', pompom: 'Pom-pom', fisherman: 'Fisherman', earflaps: 'Earflaps' },
  cap: { snapback: 'Snapback', fitted: 'Fitted', trucker: 'Trucker', bucket: 'Bucket hat', dad: 'Dad hat' } };
const HAT_WEAR = { forward: 'Forward', backward: 'Backward', sideways: 'Sideways' };
const HAT_PATTERNS = { solid: 'Solid', stripes: 'Stripes', camo: 'Camo', checker: 'Checker', flames: 'Flames' };
const HAT_PATCHES = { none: 'None', skull: '💀 Skull', flame: '🔥 Flame', wave: '🌊 Wave', snowflake: '❄️ Snowflake', kanji: '🅴 Club logo', star: '⭐ Star', bolt: '⚡ Lightning', smiley: '🙂 Smiley' };
const HAT_COLORS = [0x1a1a1e, 0xf4f4f0, 0xd8202a, 0x1a3aa8, 0x2fbf71, 0xffd23a, 0xff7a1a, 0x8a3aff, 0xff3aa8, 0x7a6e4e, 0x8a8a92, 0x16c8c8];
const defaultHat = () => ({ style: 'cuffed', wear: 'forward', c1: 0x1a1a1e, c2: 0xd8202a, pattern: 'solid', patch: 'none' });
const TOPS = { tee: { name: 'Plain White Tee' }, blacktee: { name: 'Black Tee' }, graytee: { name: 'Gray Tee' }, skull: { name: 'Oversized Skull Tee' }, pinstripe: { name: 'Pinstripe Shirt' }, crop: { name: 'Sports Crop Top' }, pinkls: { name: 'Pink Long Sleeve Tee' }, patchtee: { name: 'Tee with Sleeve Patch' }, mesh: { name: 'Mesh Top' }, gi: { name: 'Karate Gi' }, track: { name: 'Zip Track Jacket' }, jersey: { name: 'Sports Jersey' }, firegi: { name: 'Fire Clan Gi' }, watergi: { name: 'Water Clan Gi' }, snowgi: { name: 'Snow Clan Gi' }, collared: { name: 'Oxford Collared Shirt' }, polo: { name: 'Uniform Polo' }, buttonup: { name: 'Button-up with Pocket Protector' }, untucked: { name: 'Untucked Uniform Shirt & Loose Tie' }, bandtee: { name: 'Band Tee' } };
const BOTTOMS = { jeans: { name: 'Jeans' }, baggyjeans: { name: 'Super Baggy Jeans' }, ripped: { name: 'Ripped Jeans' }, cargo: { name: 'Cargo Pants' }, blackpants: { name: 'Black Pants' }, trackpants: { name: 'Track Pants' }, shorts: { name: 'Track Shorts' }, gipants: { name: 'Gi Pants' }, slacks: { name: 'Charcoal Slacks' }, khakis: { name: 'Khakis' }, cuffedjeans: { name: 'Cuffed Jeans' }, sweats: { name: 'Sweatpants' }, highwaist: { name: 'High-waisted Pants' }, uniformpants: { name: 'Uniform Trousers' } };
const SHOES = { chunky: { name: 'Chunky White Sneakers' }, sneaker: { name: 'Sneakers' }, skate: { name: 'Skate Shoes' }, combat: { name: 'Combat Boots' }, platform: { name: 'Platform Boots' }, dress: { name: 'Dress Shoes' }, boat: { name: 'Boat Shoes' }, workboots: { name: 'Work Boots' }, scuffed: { name: 'Scuffed School Shoes' } };
const JACKETS = { hoodie: { name: 'Black Zip Hoodie' }, bighoodie: { name: 'Baggy Skate Hoodie' }, racing: { name: 'Racing Jacket' }, bomberdragon: { name: 'Souvenir Jacket (Dragon)' }, bombertiger: { name: 'Souvenir Jacket (Tiger)' }, leather: { name: 'Leather Jacket' }, puffer: { name: 'Puffer Jacket' }, vest: { name: 'Black Vest' }, trench: { name: 'Trench Coat' }, haorifire: { name: 'Fire Master Haori' }, haoriwater: { name: 'Water Master Haori' }, haorisnow: { name: 'Snow Master Haori' }, haorigrand: { name: 'Grandmaster Haori' }, sweatervest: { name: 'Argyle Sweater Vest' }, crestvest: { name: 'Crest Sweater Vest' }, letterman: { name: 'Letterman Jacket' }, cardigan: { name: 'Cardigan' }, blazer: { name: 'School Blazer' } };
const ACCS = { chain: { name: 'Chain Necklace', ico: '⛓️' }, choker: { name: 'Choker', ico: '🖤' }, wristbands: { name: 'Wristbands', ico: '🎗️' }, rings: { name: 'Rings', ico: '💍' }, earrings: { name: 'Earrings', ico: '✨' }, browpierce: { name: 'Eyebrow Piercing', ico: '📍' }, fingerless: { name: 'Fingerless Gloves', ico: '🧤' }, drivegloves: { name: 'Driving Gloves', ico: '🧤' }, wristtape: { name: 'Wrist Tape', ico: '🩹' }, wraps: { name: 'Wrist Wraps', ico: '🥊' }, headphones: { name: 'Chrome Headphones', ico: '🎧' }, flipphone: { name: 'Flip Phone on the Belt', ico: '📱' }, walletchain: { name: 'Wallet Chain', ico: '⛓️' }, studbelt: { name: 'Studded Belt', ico: '🔩' }, flannel: { name: 'Flannel Tied at the Waist', ico: '🧣' } };
const HEADWEAR = { headband: 'Headband', beanie: 'Beanie', cap: 'Cap / hat', bandana: 'Bandana', none: 'None' };
const EYEWEAR = { sunglasses: 'Sunglasses', y2k: 'Tiny Y2K Shades', goggles: 'Goggles', bigglasses: 'Big Nerd Glasses', roundglasses: 'Round Wire Glasses', none: 'None' };
function defaultLook() {
  return { sex: 'm', build: 'athletic', skin: SKIN_TONES[3], face: 0, nose: 0, eyes: 0, brows: 0, mark: 'none', posture: 'auto', eyeCol: EYE_COLORS[0], hair: 'anime', hairC: 0x1c1616, hairMode: 'solid', hairC2: 0xfff4c4,
    headwear: 'headband', band: 0xd8343a, eyewear: 'none', top: 'tee', jacket: null, bottom: 'jeans', shoes: 'sneaker', acc: [], arch: 'underdog' };
}
// ---------- outfit sets: they keep the same kinds of unlocks as before ----------
const OUTFITS = [
  { id: 'gi', name: 'Karate Gi', ico: '🥋', r: 0, pieces: { top: 'gi', jacket: null, bottom: 'gipants', shoes: null, acc: [] }, cond: { start: 1 } },
  { id: 'tracksuit', name: 'Tracksuit Fighter', ico: '🏃', r: 0, pieces: { top: 'track', jacket: null, bottom: 'trackpants', shoes: 'sneaker', acc: [] }, cond: { start: 1 } },
  { id: 'y2k', name: 'Y2K Street', ico: '💿', r: 1, pieces: { top: 'skull', jacket: null, bottom: 'baggyjeans', shoes: 'chunky', acc: ['chain'], headwear: 'beanie' }, cond: { belt: 1 } },
  { id: 'hacker', name: 'Hacker', ico: '💻', r: 1, pieces: { top: 'graytee', jacket: 'hoodie', bottom: 'blackpants', shoes: 'sneaker', acc: [], eyewear: 'y2k' }, cond: { belt: 2 } },
  { id: 'retroracer', name: 'Retro Racer', ico: '🏁', r: 2, pieces: { top: 'pinkls', jacket: null, bottom: 'jeans', shoes: 'sneaker', acc: ['drivegloves'] }, cond: { belt: 4 } },
  { id: 'souvenir', name: 'Souvenir Jacket', ico: '🐉', r: 3, pieces: { top: 'blacktee', jacket: 'bomberdragon', bottom: 'blackpants', shoes: 'chunky', acc: ['chain'] }, cond: { belt: 6 } },
  { id: 'leather', name: 'Leather Jacket', ico: '🧥', r: 2, pieces: { top: 'tee', jacket: 'leather', bottom: 'ripped', shoes: 'combat', acc: ['rings'] }, cond: { boss: 'blaze' } },
  { id: 'jersey', name: 'Jersey', ico: '🏀', r: 2, pieces: { top: 'jersey', jacket: null, bottom: 'shorts', shoes: 'chunky', acc: ['wristbands'] }, cond: { boss: 'tide' } },
  { id: 'puffer', name: 'Puffer Jacket', ico: '❄️', r: 2, pieces: { top: 'blacktee', jacket: 'puffer', bottom: 'blackpants', shoes: 'combat', acc: [] }, cond: { boss: 'frostbite' } },
  { id: 'trench', name: 'Trench Coat', ico: '🕵️', r: 3, pieces: { top: 'pinstripe', jacket: 'trench', bottom: 'slacks', shoes: 'dress', acc: [] }, cond: { boss: 'phantom' } },
  { id: 'streetracer', name: 'Street Racer', ico: '🏎️', r: 4, pieces: { top: 'blacktee', jacket: 'racing', bottom: 'blackpants', shoes: 'sneaker', acc: ['drivegloves'] }, cond: { boss: 'grandmaster' } },
  { id: 'office', name: 'Office Psycho Chic', ico: '💼', r: 3, pieces: { top: 'pinstripe', jacket: null, bottom: 'slacks', shoes: 'dress', acc: ['headphones'] }, cond: { ach: 'collect50' } },
  { id: 'popstar', name: 'Pop Star Athletic', ico: '🎤', r: 2, pieces: { top: 'crop', jacket: null, bottom: 'shorts', shoes: 'chunky', acc: ['wraps', 'earrings'] }, cond: { ach: 'combo4' } },
  { id: 'flannel', name: 'Flannel Kid', ico: '🪵', r: 1, pieces: { top: 'graytee', jacket: null, bottom: 'jeans', shoes: 'skate', acc: ['flannel'] }, cond: { ach: 'first_win' } },
  { id: 'tiger', name: 'Tiger Souvenir Jacket', ico: '🐯', r: 3, pieces: { top: 'tee', jacket: 'bombertiger', bottom: 'jeans', shoes: 'chunky', acc: [] }, cond: { ach: 'legend_pull' } },
  { id: 'punk', name: 'Punk', ico: '🤘', r: 2, pieces: { top: 'patchtee', jacket: null, bottom: 'ripped', shoes: 'combat', acc: ['studbelt', 'browpierce'] }, cond: { pack: 1 } },
  { id: 'skater', name: 'Skater', ico: '🛹', r: 2, pieces: { top: 'tee', jacket: 'bighoodie', bottom: 'cargo', shoes: 'skate', acc: ['walletchain'] }, cond: { pack: 1 } },
  { id: 'goth', name: 'Goth', ico: '🦇', r: 3, pieces: { top: 'mesh', jacket: 'vest', bottom: 'blackpants', shoes: 'platform', acc: ['choker', 'rings'] }, cond: { pack: 1 } },
  { id: 'fireclan', name: 'Fire Clan Gi', ico: '🔥', r: 2, pieces: { top: 'firegi', jacket: null, bottom: 'blackpants', shoes: null, acc: ['wristtape'] }, cond: { style: 'fire' } },
  { id: 'waterclan', name: 'Water Clan Gi', ico: '🌊', r: 2, pieces: { top: 'watergi', jacket: null, bottom: 'gipants', shoes: null, acc: ['wristtape'] }, cond: { style: 'water' } },
  { id: 'snowclan', name: 'Snow Clan Gi', ico: '❄️', r: 2, pieces: { top: 'snowgi', jacket: null, bottom: 'gipants', shoes: null, acc: ['wristtape'] }, cond: { style: 'snow' } },
  { id: 'firemaster', name: 'Fire Master', ico: '🌋', r: 4, pieces: { top: 'firegi', jacket: 'haorifire', bottom: 'blackpants', shoes: null, acc: [] }, cond: { homeMaster: 'fire' } },
  { id: 'watermaster', name: 'Water Master', ico: '🐉', r: 4, pieces: { top: 'watergi', jacket: 'haoriwater', bottom: 'gipants', shoes: null, acc: [] }, cond: { homeMaster: 'water' } },
  { id: 'snowmaster', name: 'Snow Master', ico: '🏔️', r: 4, pieces: { top: 'snowgi', jacket: 'haorisnow', bottom: 'gipants', shoes: null, acc: [] }, cond: { homeMaster: 'snow' } },
  { id: 'grand', name: 'Grandmaster of All Dojos', ico: '🌟', r: 4, pieces: { top: 'gi', jacket: 'haorigrand', bottom: 'blackpants', shoes: null, acc: ['chain'] }, cond: { grand: 1 } },
  // school cliques (original designs; mix and match the pieces)
  { id: 'uniform', name: 'School Uniform', ico: '🏫', r: 0, clique: 1, pieces: { top: 'polo', jacket: 'crestvest', bottom: 'uniformpants', shoes: 'dress', acc: [] }, cond: { start: 1 } },
  { id: 'blazer', name: 'Blazer Uniform', ico: '🎓', r: 1, clique: 1, pieces: { top: 'collared', jacket: 'blazer', bottom: 'uniformpants', shoes: 'dress', acc: [] }, cond: { start: 1 } },
  { id: 'prep', name: 'Prep', ico: '⛵', r: 1, clique: 1, pieces: { top: 'collared', jacket: 'sweatervest', bottom: 'khakis', shoes: 'boat', acc: [], hair: 'swept' }, cond: { start: 1 } },
  { id: 'nerd', name: 'Nerd', ico: '🤓', r: 1, clique: 1, pieces: { top: 'buttonup', jacket: 'cardigan', bottom: 'highwaist', shoes: 'dress', acc: [], eyewear: 'bigglasses' }, cond: { start: 1 } },
  { id: 'jock', name: 'Jock', ico: '🏈', r: 1, clique: 1, pieces: { top: 'tee', jacket: 'letterman', bottom: 'sweats', shoes: 'sneaker', acc: [], hair: 'crew' }, cond: { belt: 1 } },
  { id: 'greaser', name: 'Greaser', ico: '🏍️', r: 2, clique: 1, pieces: { top: 'tee', jacket: 'leather', bottom: 'cuffedjeans', shoes: 'workboots', acc: [], hair: 'pompadour' }, cond: { belt: 2 } },
  { id: 'bully', name: 'Bully', ico: '👊', r: 2, clique: 1, pieces: { top: 'untucked', jacket: null, bottom: 'uniformpants', shoes: 'scuffed', acc: [] }, cond: { belt: 3 } },
  { id: 'bandpunk', name: 'Punk Skater', ico: '🎸', r: 2, clique: 1, pieces: { top: 'bandtee', jacket: null, bottom: 'ripped', shoes: 'skate', acc: ['studbelt'], hair: 'liberty' }, cond: { belt: 4 } },
];
const CELEBS = [
  { id: 'backflip', name: 'Backflip', ico: '🤸', cond: { start: 1 } },
  { id: 'dance', name: 'Victory Dance', ico: '💃', cond: { start: 1 } },
  { id: 'kata', name: 'Karate Kata', ico: '🥋', cond: { belt: 3 } },
  { id: 'shrug', name: 'Too Easy', ico: '🤷', cond: { ach: 'flawless' } },
  { id: 'flex', name: 'Flex', ico: '💪', cond: { ach: 'boss' } },
  { id: 'spinpose', name: 'Confetti Spin', ico: '🎉', cond: { belt: 5 } },
  { id: 'crane', name: 'Crane Kick', ico: '🦢', cond: { belt: 2 } },
];
const ACC_UNLOCK = { chain: 0, wristbands: 0, wristtape: 0, choker: 1, rings: 2, earrings: 3, browpierce: 4, fingerless: 5, headphones: 6, flipphone: 7, wraps: 1, drivegloves: 4, walletchain: 2, studbelt: 3, flannel: 1 };
const HEADWEAR_UNLOCK = { headband: 0, none: 0, beanie: 0, cap: 0, capf: 0, capb: 0, bandana: 0 }, EYEWEAR_UNLOCK = { none: 0, sunglasses: 0, y2k: 2, goggles: 3, bigglasses: 0, roundglasses: 0 };
const RARE_COL = ['#c8c8c8', '#3fbf5a', '#3a86ff', '#a24bff', '#ffc93a'];
S.drops = S.drops || [];
// older saves found penguin outfits in packs; each of those now unlocks one of the new pack outfits
{ const packIds = OUTFITS.filter(o => o.cond.pack).map(o => o.id); const old = S.drops.filter(id => !OUTFITS.some(o => o.id === id));
  if (old.length) { S.drops = S.drops.filter(id => !old.includes(id)); old.forEach((x, i) => { const n = packIds.find(id => !S.drops.includes(id)); if (n) S.drops.push(n); }); } }
Object.assign(S.cust, Object.assign({ celebrate: 'random' }, S.cust));
function condOK(c) {
  if (!c || c.start) return true;
  if (c.belt !== undefined) return S.belt >= c.belt;
  if (c.boss) return S.bosses.includes(c.boss);
  if (c.ach) return !!(S.ach && S.ach[c.ach]);
  if (c.sensei) return S.master;
  if (c.outfit) return outfitUnlocked(OUTFITS.find(o => o.id === c.outfit));
  if (c.style) return S.clan === c.style || S.rivals[c.style].master;
  if (c.homeMaster) return S.clan === c.homeMaster && S.belt >= 8;
  if (c.grand) return !!S.grand;
  return false;
}
const outfitUnlocked = o => o.cond.pack ? S.drops.includes(o.id) : condOK(o.cond);
function condText(c, o) {
  if (o && o.cond.pack) return 'Found in card packs';
  if (c.belt !== undefined) return `${BELTS[c.belt][0]} Belt`;
  if (c.boss) return `Beat ${(BOSSES.find(b => b.id === c.boss) || {}).name}`;
  if (c.ach) return `Achievement: ${(ACHS.find(a => a.id === c.ach) || {}).name}`;
  if (c.sensei) return 'Beat Sensei';
  if (c.style) return `Join or master the ${CLANS[c.style].name}`;
  if (c.homeMaster) return `Reach black belt in the ${CLANS[c.homeMaster].name} (home)`;
  if (c.grand) return 'Become Grandmaster of all dojos';
  return '';
}
// a single piece is unlocked when any unlocked outfit has it (basics are always open)
const BASIC = new Set(['tee', 'blacktee', 'graytee', 'jeans', 'blackpants', 'sneaker', 'gi', 'gipants', 'track', 'trackpants']);
function pieceUnlocked(slot, id) {
  if (!id || BASIC.has(id)) return true;
  if (slot === 'acc') return S.belt >= (ACC_UNLOCK[id] ?? 9) || OUTFITS.some(o => outfitUnlocked(o) && o.pieces.acc.includes(id));
  if (slot === 'headwear') return S.belt >= (HEADWEAR_UNLOCK[id] ?? 9) || OUTFITS.some(o => outfitUnlocked(o) && o.pieces.headwear === id);
  if (slot === 'eyewear') return S.belt >= (EYEWEAR_UNLOCK[id] ?? 9) || OUTFITS.some(o => outfitUnlocked(o) && o.pieces.eyewear === id);
  return OUTFITS.some(o => outfitUnlocked(o) && o.pieces[slot] === id);
}
function packDrop(kind) {
  const pool = OUTFITS.filter(o => o.cond.pack && !S.drops.includes(o.id));
  if (!pool.length || Math.random() > ({ boss: .45, sensei: .8 }[kind] || .14)) return null;
  const o = pick(pool); S.drops.push(o.id); save();
  return o;
}

// ---------- random fighters styled for each dojo, and the bosses ----------
const NAT_HAIR = [0x1c1616, 0x3a2418, 0x6a4228, 0x8a3a1a, 0xc8642a, 0xe2c27a];
const DOJO_STYLE = {
  fire: { fits: ['punk', 'leather', 'streetracer', 'greaser', 'bully', 'bandpunk'], hair: ['liberty', 'mohawk', 'mohawkfan', 'anime', 'sidecut', 'mullet'], col: [0xe02a2a, 0x1c1616, 0xfff4c4, 0xff7a1a], hw: ['bandana', 'none', 'headband'],
    names: ['Ember Fang', 'Scorch', 'Cinder Rex', 'Blaze Kid', 'Ash Viper', 'Red Kenta', 'Ignis', 'Spark Riku'], taunts: ["I'll burn right through your deck.", 'Hope you brought sunscreen.', 'Hot hands, cold heart.'] },
  water: { fits: ['skater', 'hacker', 'jersey', 'jock', 'prep'], hair: ['wolf', 'emo', 'longstraight', 'braids', 'bowl', 'ponytail'], col: [0x1a6aff, 0x16c8c8, 0x1c1616, 0x3a2418], hw: ['cap', 'beanie', 'none'],
    names: ['Tidecaller', 'Ripple', 'Mizu Sora', 'Undertow Jin', 'Riptide Mai', 'Splash', 'Kai Current', 'Rain'], taunts: ['Go with the flow... into defeat.', 'I can wait all day.', "You're already sinking."] },
  snow: { fits: ['goth', 'puffer', 'trench', 'nerd', 'blazer'], hair: ['emo', 'longstraight', 'ponytail', 'spacebuns', 'slick', 'pigtails'], col: [0xeeeef2, 0x1c1616, 0xfff4c4, 0x8a3aff], hw: ['beanie', 'none'],
    names: ['Frostclaw', 'Blizzard Bob', 'Hail Yuki', 'Rime', 'Glacier Rei', 'Snowdrift', 'Kuro Frost', 'Sleet'], taunts: ['Chill out. You already lost.', "I don't break. I freeze.", 'Cold cards, cold heart.'] },
  classic: { fits: ['tracksuit', 'gi', 'uniform', 'jock', 'bully'], hair: ['buzz', 'anime', 'ponytail', 'bowl', 'afro', 'locs', 'curlybun'], col: NAT_HAIR, hw: ['headband', 'headband', 'none'],
    names: ['Iron Fist Kenji', 'Tatsu', 'Rina Swift', 'Haru', 'Daichi', 'Kenji Waddell', 'Mika Steel', 'Sho'], taunts: ['Bow, then begin.', 'Pure skill. No tricks.', 'Show me your form.'] },
  sensei: { fits: ['leather'], hair: ['longstraight', 'slick', 'mullet'], col: [0x9a9aa0, 0xeeeef2], hw: ['none'], rocker: 1,
    names: ['Old Man Raiden', 'Silver Ken', 'Grizzled Goro', 'Auntie Neon'], taunts: ["I've been fighting since before you were born.", 'Kids these days...'] },
};
const ARCH_LIST = ['hothead', 'cool', 'showoff', 'goofball', 'assassin', 'hype', 'villain', 'underdog'];
function randomHat(kind) { const cap = kind ? kind === 'cap' : Math.random() < .5; return { style: pick(Object.keys(HAT_STYLES[cap ? 'cap' : 'beanie'])), wear: pick(['forward', 'backward', 'backward', 'sideways']), c1: pick(HAT_COLORS), c2: pick(HAT_COLORS), pattern: pick(['solid', 'solid', 'stripes', 'camo', 'checker', 'flames']), patch: pick(Object.keys(HAT_PATCHES)) }; }
function randomFighter(dojo) {
  const st = DOJO_STYLE[dojo] || DOJO_STYLE[pick(['fire', 'water', 'snow', 'classic'])], fit = pick(st.fits), o = OUTFITS.find(x => x.id === fit);
  const sex = Math.random() < .5 ? 'm' : 'f', cut = pick(st.hair);
  const L = { ...defaultLook(), sex, build: pick(Object.keys(BUILDS)), skin: pick(SKIN_TONES), face: Math.floor(Math.random() * FACE_SHAPES.length), nose: Math.floor(Math.random() * NOSE_SHAPES.length), eyes: Math.floor(Math.random() * EYE_SHAPES.length), brows: Math.floor(Math.random() * BROW_SHAPES.length),
    mark: pick(['none', 'none', 'freckles', 'beauty', 'scar']), eyeCol: pick(EYE_COLORS), hair: cut, hairC: pick(st.col), hairMode: pick(['solid', 'solid', 'twotone', 'frosted', 'dyed']), hairC2: pick([0xfff4c4, 0xff3aa8, 0x1a6aff, 0xe02a2a]),
    headwear: pick(st.hw), hat: randomHat(), arch: pick(ARCH_LIST), band: pick(OPP_BANDS), eyewear: pick(['none', 'none', 'none', 'sunglasses', 'y2k', 'roundglasses']), ...o.pieces, acc: o.pieces.acc.slice() };
  if (o.pieces.headwear) L.headwear = o.pieces.headwear;
  if (st.rocker) { L.beard = true; L.eyewear = 'sunglasses'; L.build = pick(['heavy', 'athletic']); }
  return L;
}
const HB = (o, x = {}) => ({ ...defaultLook(), ...OUTFITS.find(q => q.id === o).pieces, ...x });
const BOSS_LOOKS = {
  shadow: HB('hacker', { arch: 'assassin', hair: 'emo', hairC: 0x1c1616, glow: 0xb57bff, aura: 0x6a3fa0, eyewear: 'none', skin: SKIN_TONES[2] }),
  blaze: HB('leather', { arch: 'hothead', hair: 'liberty', hairC: 0xe02a2a, hairMode: 'frosted', hairC2: 0xffd23a, aura: 0xff6a00, build: 'muscular', skin: SKIN_TONES[5] }),
  tide: HB('skater', { arch: 'cool', hair: 'wolf', hairC: 0x16c8c8, headwear: 'cap', hat: { style: 'snapback', wear: 'backward', c1: 0x16c8c8, c2: 0xf4f4f0, pattern: 'solid', patch: 'wave' }, sex: 'f', skin: SKIN_TONES[4] }),
  frostbite: HB('puffer', { arch: 'cool', hair: 'longstraight', hairC: 0xeeeef2, sex: 'f', build: 'slim', skin: SKIN_TONES[0], glow: 0x9fe0ff }),
  mirror: HB('office', { arch: 'showoff', hair: 'slick', hairC: 0xc8ccd8, eyewear: 'sunglasses', skin: SKIN_TONES[1] }),
  storm: HB('streetracer', { arch: 'hype', hair: 'anime', hairC: 0xffe14a, eyewear: 'goggles', skin: SKIN_TONES[6] }),
  phantom: HB('trench', { arch: 'villain', hair: 'slick', hairC: 0xeeeef2, ghost: true, build: 'tall', skin: SKIN_TONES[0] }),
  grandmaster: HB('souvenir', { arch: 'villain', hair: 'sidecut', hairC: 0x1c1616, beard: true, build: 'muscular', skin: SKIN_TONES[7], acc: ['chain', 'rings'] }),
  sensei: HB('leather', { arch: 'cool', hair: 'longstraight', hairC: 0xb8b8c0, beard: true, eyewear: 'sunglasses', build: 'heavy', skin: SKIN_TONES[3], acc: ['chain', 'rings'], top: 'blacktee' }),
  kaji: HB('punk', { arch: 'hothead', hair: 'mohawk', hairC: 0xff7a1a, skin: SKIN_TONES[4] }), ashkite: HB('leather', { arch: 'assassin', hair: 'emo', hairC: 0x1c1616, sex: 'f', skin: SKIN_TONES[2] }),
  pyra: HB('fireclan', { arch: 'showoff', hair: 'ponytail', hairC: 0xe02a2a, sex: 'f', aura: 0xff6a00, skin: SKIN_TONES[5] }),
  mizu: HB('skater', { arch: 'goofball', hair: 'bowl', hairC: 0x1a6aff, skin: SKIN_TONES[3] }), coral: HB('jersey', { arch: 'cool', hair: 'braids', hairC: 0xff3aa8, sex: 'f', ghost: true, skin: SKIN_TONES[7] }),
  undertow: HB('hacker', { arch: 'villain', hair: 'wolf', hairC: 0x1a3a8a, glow: 0x6ac8ff, skin: SKIN_TONES[6] }),
  yuki: HB('goth', { arch: 'underdog', hair: 'spacebuns', hairC: 0xeeeef2, sex: 'f', skin: SKIN_TONES[0] }), hail: HB('puffer', { arch: 'hype', hair: 'frosted', hairC: 0x8a8a92, hairMode: 'frosted', skin: SKIN_TONES[5] }),
  permafrost: HB('snowclan', { arch: 'assassin', hair: 'locs', hairC: 0xeeeef2, build: 'heavy', skin: SKIN_TONES[8] }),
  magmar: HB('firemaster', { arch: 'hothead', hair: 'mohawkfan', hairC: 0xe02a2a, beard: true, beardC: 0x3a1408, build: 'heavy', aura: 0xff5a10, skin: SKIN_TONES[6] }),
  ryuu: HB('watermaster', { arch: 'cool', hair: 'longstraight', hairC: 0x1a3a8a, hairMode: 'dyed', hairC2: 0x4fd8ff, build: 'tall', aura: 0x4fd8ff, skin: SKIN_TONES[2] }),
  frost: HB('snowmaster', { arch: 'villain', hair: 'curlybun', hairC: 0xeeeef2, sex: 'f', build: 'short', eyewear: 'y2k', aura: 0xdff4ff, skin: SKIN_TONES[1] }),
};
for (const B of [...BOSSES, SENSEI, ...ELEMENTS.flatMap(d => RIVALS[d]), ...Object.values(MASTERS)]) if (BOSS_LOOKS[B.id]) B.look = { ...BOSS_LOOKS[B.id], stance: { shadow: 'float', blaze: 'brawler', tide: 'pockets', frostbite: 'crane', mirror: 'boxer', storm: 'dance', phantom: 'float', grandmaster: 'master', sensei: 'master', magmar: 'horse', ryuu: 'master', frost: 'crane' }[B.id] || 'boxer' };
// the player's fighter (from the character creator) with their headband colour and clan emblem
function playerLook() {
  return { ...defaultLook(), ...(S.look || {}), stance: S.cust.stance || 'basic', band: (BAND_COLORS.find(b => b.id === S.cust.band) || BAND_COLORS[0]).c, emblem: S.clan };
}
