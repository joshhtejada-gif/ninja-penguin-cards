
// ---------- outfits: full sets (head + body + extras) that also mix and match ----------
const OUTFITS = [
  // martial arts
  { id: 'gi', name: 'Karate Gi', ico: '🥋', r: 0, pieces: { wear: 'gi' }, cond: { start: 1 } },
  { id: 'ninja', name: 'Black Ninja', ico: '🥷', r: 2, pieces: { head: 'mask', wear: 'ninjasuit', back: 'ninjascarf' }, cond: { belt: 2 } },
  { id: 'jumpsuit', name: 'Orange Jumpsuit', ico: '🧡', r: 1, pieces: { head: 'protector', wear: 'jumpsuit' }, cond: { pack: 1 } },
  { id: 'hero', name: 'Action Hero', ico: '💪', r: 2, pieces: { head: 'longband', wear: 'tank', hand: 'wraps' }, cond: { ach: 'combo4' } },
  { id: 'tracksuit', name: 'Yellow Tracksuit', ico: '💛', r: 3, pieces: { wear: 'tracksuit' }, cond: { ach: 'flawless' } },
  { id: 'crane', name: 'Crane Student', ico: '🦢', r: 1, pieces: { head: 'whiteband', wear: 'cranegi' }, cond: { belt: 1 } },
  { id: 'kungfu', name: 'Kung Fu Master', ico: '🐉', r: 3, pieces: { head: 'oldmaster', wear: 'silkrobe', hand: 'staff' }, cond: { belt: 6 } },
  { id: 'samurai', name: 'Samurai Armor', ico: '⚔️', r: 3, pieces: { head: 'helmet', wear: 'armor', back: 'katana' }, cond: { boss: 'phantom' } },
  { id: 'monk', name: 'Monk Robes', ico: '📿', r: 1, pieces: { wear: 'monkrobe', back: 'beads' }, cond: { ach: 'dojos' } },
  { id: 'sumo', name: 'Sumo Wrestler', ico: '🍙', r: 2, pieces: { head: 'topknot', wear: 'mawashi' }, cond: { pack: 1 } },
  { id: 'fireninja', name: 'Fire Ninja', ico: '🔥', r: 3, pieces: { head: 'flamemask', wear: 'flamesuit' }, cond: { boss: 'blaze' } },
  { id: 'waterninja', name: 'Water Ninja', ico: '🌊', r: 3, pieces: { head: 'wavehood', wear: 'wavesuit' }, cond: { boss: 'tide' } },
  { id: 'snowninja', name: 'Snow Ninja', ico: '❄️', r: 3, pieces: { head: 'icecrown', wear: 'icearmor' }, cond: { boss: 'frostbite' } },
  { id: 'assassin', name: 'Shadow Assassin', ico: '🌑', r: 4, pieces: { head: 'assassinhood', wear: 'assassinsuit', back: 'katana' }, cond: { boss: 'grandmaster' } },
  { id: 'senseirobe', name: 'Sensei Robe', ico: '🧙', r: 4, pieces: { head: 'senseiset', wear: 'senseirobe', hand: 'staff' }, cond: { sensei: 1 } },
  // just for fun
  { id: 'chef', name: 'Chef', ico: '👨‍🍳', r: 1, pieces: { head: 'toque', wear: 'chefcoat', hand: 'spatula' }, cond: { pack: 1 } },
  { id: 'astronaut', name: 'Astronaut', ico: '🚀', r: 3, pieces: { head: 'spacehelmet', wear: 'spacesuit', back: 'jetpack' }, cond: { pack: 1 } },
  { id: 'pirate', name: 'Pirate Captain', ico: '🏴‍☠️', r: 2, pieces: { head: 'tricorn', wear: 'piratecoat', hand: 'hook' }, cond: { pack: 1 } },
  { id: 'cowboy', name: 'Cowboy', ico: '🤠', r: 2, pieces: { head: 'cowboyhat', wear: 'vest', back: 'bandana' }, cond: { pack: 1 } },
  { id: 'pizza', name: 'Pizza Delivery', ico: '🍕', r: 0, pieces: { head: 'cap', wear: 'polo', hand: 'pizzabox' }, cond: { ach: 'pack10' } },
  { id: 'superhero', name: 'Superhero', ico: '🦸', r: 2, pieces: { head: 'eyemask', wear: 'herosuit', back: 'cape' }, cond: { ach: 'boss' } },
  { id: 'dino', name: 'Dinosaur Onesie', ico: '🦖', r: 3, pieces: { head: 'dinohood', wear: 'dinosuit', back: 'spikes' }, cond: { pack: 1 } },
  { id: 'rockstar', name: 'Rock Star', ico: '🎸', r: 2, pieces: { head: 'rockhair', wear: 'leather', hand: 'guitar' }, cond: { ach: 'wins25' } },
  { id: 'hotdog', name: 'Hot Dog', ico: '🌭', r: 1, pieces: { wear: 'hotdog' }, cond: { pack: 1 } },
  { id: 'lifeguard', name: 'Lifeguard', ico: '🛟', r: 0, pieces: { head: 'sunvisor', wear: 'guardtop', back: 'whistle' }, cond: { ach: 'first_win' } },
  { id: 'wizard', name: 'Wizard', ico: '🪄', r: 4, pieces: { head: 'wizardhat', wear: 'wizardrobe', hand: 'wand' }, cond: { ach: 'legend_pull' } },
  { id: 'business', name: 'Business Suit', ico: '💼', r: 2, pieces: { wear: 'suit', hand: 'briefcase' }, cond: { ach: 'collect50' } },
];
const PIECE_NAMES = { gi: 'Karate Gi', ninjasuit: 'Ninja Suit', ninjascarf: 'Flowing Scarf', protector: 'Forehead Plate', jumpsuit: 'Orange Jumpsuit', longband: 'Hero Headband',
  tank: 'Sleeveless Top', wraps: 'Hand Wraps', tracksuit: 'Tracksuit', whiteband: 'White Headband', cranegi: 'Simple Gi', oldmaster: 'Long White Beard', silkrobe: 'Silk Robe',
  staff: 'Staff', armor: 'Samurai Armor', monkrobe: 'Monk Robe', beads: 'Prayer Beads', topknot: 'Topknot', mawashi: 'Sumo Belt', flamemask: 'Flame Mask', flamesuit: 'Flame Suit',
  wavehood: 'Wave Hood', wavesuit: 'Wave Suit', icearmor: 'Ice Armor', assassinhood: 'Assassin Hood', assassinsuit: 'Assassin Suit', senseiset: "Sensei's Hat & Beard",
  senseirobe: 'Sensei Robe', toque: 'Chef Hat', chefcoat: 'Chef Coat', spatula: 'Spatula', spacehelmet: 'Space Helmet', spacesuit: 'Space Suit', jetpack: 'Jetpack',
  tricorn: 'Pirate Hat', piratecoat: 'Captain Coat', hook: 'Hook', cowboyhat: 'Cowboy Hat', vest: 'Leather Vest', bandana: 'Bandana', cap: 'Delivery Cap', polo: 'Delivery Shirt',
  pizzabox: 'Pizza Box', eyemask: 'Hero Mask', herosuit: 'Hero Suit', dinohood: 'Dino Hood', dinosuit: 'Dino Onesie', spikes: 'Dino Spikes', rockhair: 'Rock Hair & Shades',
  leather: 'Leather Jacket', guitar: 'Guitar', hotdog: 'Hot Dog Bun', sunvisor: 'Sun Visor', guardtop: 'Lifeguard Top', whistle: 'Whistle', wizardhat: 'Wizard Hat',
  wizardrobe: 'Wizard Robe', wand: 'Magic Wand', suit: 'Business Suit', briefcase: 'Briefcase' };
const SLOTS = { head: 'Hat or face', wear: 'Body wear', back: 'Extra', hand: 'Held item' };
const CELEBS = [
  { id: 'backflip', name: 'Backflip', ico: '🤸', cond: { start: 1 } },
  { id: 'dance', name: 'Victory Dance', ico: '💃', cond: { start: 1 } },
  { id: 'kata', name: 'Karate Kata', ico: '🥋', cond: { belt: 3 } },
  { id: 'shrug', name: 'Too Easy', ico: '🤷', cond: { ach: 'flawless' } },
  { id: 'flex', name: 'Flex', ico: '💪', cond: { ach: 'boss' } },
  { id: 'spinpose', name: 'Confetti Spin', ico: '🎉', cond: { belt: 5 } },
  { id: 'crane', name: 'Crane Kick', ico: '🦢', cond: { outfit: 'crane' } },
];
const BODY_PRESETS = [0x1c1f2a, 0x2a2f45, 0x3a3f4a, 0x4a2a5a, 0x5a3420, 0x1f4a32, 0x7a1a22, 0x1a4a8a, 0xc05a8a, 0x8a8a95, 0xb8860b, 0x0f6a6a];
S.drops = S.drops || [];
Object.assign(S.cust, Object.assign({ body: 0x1c1f2a, wear: null, hand: null, celebrate: 'random' }, S.cust));
const RARE_COL = ['#c8c8c8', '#3fbf5a', '#3a86ff', '#a24bff', '#ffc93a'];
const outfitOf = piece => OUTFITS.find(o => Object.values(o.pieces).includes(piece));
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
  if (c.outfit) return `Unlock the ${(OUTFITS.find(x => x.id === c.outfit) || {}).name} outfit`;
  if (c.style) return `Join or master the ${CLANS[c.style].name}`;
  if (c.homeMaster) return `Reach black belt in the ${CLANS[c.homeMaster].name} (home)`;
  if (c.grand) return 'Become Grandmaster of all dojos';
  return '';
}
const pieceUnlocked = id => { const it = ITEMS.find(i => i.id === id); if (it) return unlocked(it); const o = outfitOf(id); return !o || outfitUnlocked(o); };
// an outfit may drop when opening a pack
function packDrop(kind) {
  const pool = OUTFITS.filter(o => o.cond.pack && !S.drops.includes(o.id));
  if (!pool.length || Math.random() > ({ boss: .45, sensei: .8 }[kind] || .14)) return null;
  const o = pick(pool); S.drops.push(o.id); save();
  return o;
}

// ---------- garments are shells that follow the body shape, painted with a canvas ----------
function profileR(y) {
  const P = BODY_PROFILE;
  for (let i = 1; i < P.length; i++) if (y <= P[i].y) { const a = P[i - 1], b = P[i], k = (y - a.y) / (b.y - a.y || 1); return a.x + (b.x - a.x) * k; }
  return 0;
}
const gtexCache = {};
const gtex = (key, fn) => gtexCache[key] || (gtexCache[key] = canvasTex(512, 512, fn));
function garment(p, key, y0, y1, paint, { k = 1.045, flare = 0 } = {}) {
  const pts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, y = y0 + (y1 - y0) * t; pts.push(new THREE.Vector2(profileR(y) * k + .012 + flare * (1 - t) * (1 - t), y)); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 40, Math.PI, Math.PI * 2), toon(0xffffff, { map: gtex(key, paint), alphaTest: .5 }));
  m.scale.z = .88; m.castShadow = true; outline(m, .9);
  p.bodyAcc.add(m);
  return m;
}
function sleeves(p, color, long = false) {
  const mat = toon(color);
  for (const a of p.arms) {
    const u = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat); u.position.y = -.17; u.scale.set(.128, .24, .08); outline(u, .8); a.sh.add(u); p.tmp.push(u);
    if (long) { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat); f.position.y = -.12; f.scale.set(.104, .185, .066); outline(f, .8); a.el.add(f); p.tmp.push(f); }
  }
}
function held(p, build) { // an item in the right flipper
  const g = new THREE.Group(); g.position.set(0, -.3, .06); p.arms[1].el.add(g); p.tmp.push(g); build(g); return g;
}
const mk = (parent, geo, mat, x = 0, y = 0, z = 0, line = .8) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; if (line) outline(m, line); parent.add(m); return m; };
const SPH = new THREE.SphereGeometry(1, 16, 12);
// painters: u wraps around the body (front at the middle, x = 256), v runs bottom to top (canvas top = garment top)
const fill = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); };
const vneck = (g, w = 70, d = 210) => { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(256 - w, 0); g.lineTo(256 + w, 0); g.lineTo(256, d); g.fill(); g.globalCompositeOperation = 'source-over'; };
const stripeV = (g, x, w, c) => { g.fillStyle = c; g.fillRect(x - w / 2, 0, w, 512); };
function gi(g) { fill(g, '#f4f4f0'); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(rnd(0, 512), rnd(0, 512)); g.quadraticCurveTo(rnd(0, 512), rnd(0, 512), rnd(0, 512), rnd(0, 512)); g.stroke(); }
  g.strokeStyle = '#d8d8d2'; g.lineWidth = 14; g.beginPath(); g.moveTo(256 - 80, 0); g.lineTo(256 + 10, 260); g.stroke(); g.beginPath(); g.moveTo(256 + 80, 0); g.lineTo(256 - 10, 260); g.stroke(); vneck(g, 66, 200); }
function wavePattern(g, col) { g.strokeStyle = col; g.lineWidth = 6; for (let y = 60; y < 512; y += 90) for (let x = -40; x < 552; x += 80) { g.beginPath(); g.arc(x, y, 26, Math.PI, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(x + 14, y - 4, 12, Math.PI * .9, Math.PI * 2); g.stroke(); } }
function flamesUp(g) { for (let i = 0; i < 22; i++) { const x = i * 24 + rnd(-8, 8), h = rnd(120, 260); const gr = g.createLinearGradient(0, 512, 0, 512 - h); gr.addColorStop(0, '#ff3d00'); gr.addColorStop(.6, '#ff9a00'); gr.addColorStop(1, 'rgba(255,220,80,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 18, 512); g.quadraticCurveTo(x - 10, 512 - h * .5, x, 512 - h); g.quadraticCurveTo(x + 10, 512 - h * .5, x + 18, 512); g.fill(); } }
const WEAR = {
  gi(p) { garment(p, 'gi', .2, 1.3, gi); sleeves(p, 0xf4f4f0); },
  cranegi(p) { garment(p, 'cranegi', .2, 1.3, g => { fill(g, '#fbfbf8'); vneck(g, 60, 190); }); sleeves(p, 0xfbfbf8); },
  ninjasuit(p) { garment(p, 'ninjasuit', .04, 1.32, g => { fill(g, '#1b1b24'); g.strokeStyle = '#2e2e3a'; g.lineWidth = 10; for (let y = 120; y < 420; y += 34) { g.beginPath(); g.moveTo(150, y); g.lineTo(362, y + 30); g.stroke(); } }); sleeves(p, 0x1b1b24, true); },
  jumpsuit(p) { garment(p, 'jumpsuit', .04, 1.32, g => { fill(g, '#ff7a1a'); g.fillStyle = '#1d1d26'; g.fillRect(0, 0, 512, 70); stripeV(g, 256, 8, '#fff2d0'); g.fillStyle = '#1d1d26'; g.fillRect(0, 430, 512, 82); }); sleeves(p, 0xff7a1a, true); },
  tank(p) { garment(p, 'tank', .36, 1.24, g => { fill(g, '#c8202a'); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(256, 0, 80, 120, 0, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over'; }); },
  tracksuit(p) { garment(p, 'tracksuit', .04, 1.32, g => { fill(g, '#f5d020'); for (const x of [128, 384]) stripeV(g, x, 34, '#121212'); g.fillStyle = '#121212'; g.fillRect(0, 0, 512, 26); }); sleeves(p, 0xf5d020, true); },
  silkrobe(p) { garment(p, 'silkrobe', .01, 1.32, g => { fill(g, '#b3121f'); g.fillStyle = '#ffcf4a'; g.fillRect(0, 470, 512, 42); g.fillRect(246, 0, 20, 512); for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(255,200,80,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(rnd(0, 512), rnd(0, 470), rnd(8, 20), 0, 4); g.stroke(); } }, { k: 1.07, flare: .1 }); sleeves(p, 0xb3121f, true); },
  armor(p) { garment(p, 'armor', .22, 1.26, g => { for (let y = 0; y < 512; y += 46) { g.fillStyle = (y / 46) % 2 ? '#6a1418' : '#2a1414'; g.fillRect(0, y, 512, 46); g.fillStyle = '#ffcf4a'; for (let x = 10; x < 512; x += 28) g.fillRect(x, y + 20, 8, 6); } });
    for (const a of p.arms) { const s = mk(a.sh, new THREE.BoxGeometry(.3, .26, .2), toon(0x6a1418)); s.position.y = -.08; p.tmp.push(s); } },
  monkrobe(p) { garment(p, 'monkrobe', .01, 1.3, g => { fill(g, '#e88a1a'); g.fillStyle = '#c4620e'; g.beginPath(); g.moveTo(60, 0); g.lineTo(200, 0); g.lineTo(470, 512); g.lineTo(330, 512); g.fill(); }, { k: 1.06, flare: .08 }); sleeves(p, 0xe88a1a); },
  mawashi(p) { const m = toon(0x1f2a55); const b = mk(p.bodyAcc, new THREE.TorusGeometry(.6, .11, 10, 40), m, 0, .32, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, 1, .9);
    for (let i = -2; i <= 2; i++) mk(p.bodyAcc, new THREE.BoxGeometry(.05, .22, .03), m, i * .07, .16, .55, .6); p.hideBelt = true; },
  flamesuit(p) { garment(p, 'flamesuit', .04, 1.32, g => { fill(g, '#16121a'); flamesUp(g); g.fillStyle = 'rgba(60,40,30,.6)'; for (let i = 0; i < 8; i++) ell(g, rnd(0, 512), rnd(60, 300), rnd(10, 26), rnd(6, 14)); }); sleeves(p, 0x16121a, true); },
  wavesuit(p) { garment(p, 'wavesuit', .04, 1.32, g => { fill(g, '#123a7a'); wavePattern(g, '#9fdcff'); }); sleeves(p, 0x123a7a, true); },
  icearmor(p) { garment(p, 'icearmor', .2, 1.28, g => { fill(g, '#a8dcf4'); g.strokeStyle = '#ffffff'; g.lineWidth = 5; for (let i = 0; i < 30; i++) { const x = rnd(0, 512), y = rnd(0, 512); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-40, 40), y + rnd(20, 50)); g.lineTo(x + rnd(-40, 40), y + rnd(50, 90)); g.stroke(); } });
    const ice = new THREE.MeshPhongMaterial({ color: 0xbfeaff, emissive: 0x2a6a9a, shininess: 120, flatShading: true });
    for (const a of p.arms) { const s = mk(a.sh, new THREE.IcosahedronGeometry(.17, 0), ice); s.position.y = -.04; p.tmp.push(s); } },
  assassinsuit(p) { garment(p, 'assassinsuit', .04, 1.32, g => { fill(g, '#1e1028'); g.strokeStyle = '#4a2a60'; g.lineWidth = 16; g.beginPath(); g.moveTo(120, 0); g.lineTo(400, 512); g.stroke(); g.beginPath(); g.moveTo(392, 0); g.lineTo(112, 512); g.stroke(); }); sleeves(p, 0x1e1028, true); },
  senseirobe(p) { garment(p, 'senseirobe', .01, 1.32, g => { fill(g, '#d8d8dc'); g.fillStyle = '#5a2a8a'; g.fillRect(0, 250, 512, 46); g.fillStyle = '#b8b8c0'; g.fillRect(250, 0, 12, 512); }, { k: 1.07, flare: .1 }); sleeves(p, 0xd8d8dc, true); },
  chefcoat(p) { garment(p, 'chefcoat', .22, 1.3, g => { fill(g, '#fbfbfb'); g.fillStyle = '#222'; for (let y = 80; y < 470; y += 70) { ell(g, 226, y, 9, 9); ell(g, 286, y, 9, 9); } g.fillStyle = '#d8202a'; g.fillRect(0, 0, 512, 36); }); sleeves(p, 0xfbfbfb); },
  spacesuit(p) { garment(p, 'spacesuit', .04, 1.3, g => { fill(g, '#eef0f4'); g.strokeStyle = '#a0a6b4'; g.lineWidth = 6; for (const y of [140, 300, 420]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    g.fillStyle = '#3a4a6a'; g.fillRect(206, 160, 100, 70); g.fillStyle = '#ff4a3a'; ell(g, 230, 195, 10, 10); g.fillStyle = '#4aff8a'; ell(g, 262, 195, 10, 10); g.fillStyle = '#3a86ff'; ell(g, 140, 90, 22, 22); }); sleeves(p, 0xeef0f4, true); },
  piratecoat(p) { garment(p, 'piratecoat', .01, 1.3, g => { fill(g, '#8a1420'); g.fillStyle = '#ffcf4a'; for (let y = 60; y < 480; y += 60) { ell(g, 212, y, 8, 8); ell(g, 300, y, 8, 8); } g.globalCompositeOperation = 'destination-out'; g.fillRect(232, 0, 48, 512); }, { k: 1.06, flare: .08 }); sleeves(p, 0x8a1420, true); },
  vest(p) { garment(p, 'vest', .4, 1.26, g => { fill(g, '#7a4a22'); g.fillStyle = '#c8a050'; ell(g, 180, 200, 10, 10); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(206, 0); g.lineTo(306, 0); g.lineTo(276, 512); g.lineTo(236, 512); g.fill(); }); },
  polo(p) { garment(p, 'polo', .3, 1.28, g => { fill(g, '#d8202a'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 40); g.fillStyle = '#ffd76a'; g.font = 'bold 60px sans-serif'; g.textAlign = 'center'; g.fillText('🍕', 180, 200); }); sleeves(p, 0xd8202a); },
  herosuit(p) { garment(p, 'herosuit', .04, 1.3, g => { fill(g, '#1a5ad8'); g.fillStyle = '#d8202a'; g.fillRect(0, 400, 512, 112); g.fillStyle = '#ffd76a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 62; g.lineTo(256 + Math.cos(a) * r, 170 + Math.sin(a) * r); } g.fill(); }); sleeves(p, 0x1a5ad8, true); },
  dinosuit(p) { garment(p, 'dinosuit', .04, 1.32, g => { fill(g, '#3fae4a'); g.fillStyle = '#c8ec8a'; g.beginPath(); g.ellipse(256, 300, 80, 210, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2a8a36'; for (let i = 0; i < 16; i++) ell(g, rnd(0, 512) < 256 ? rnd(0, 150) : rnd(362, 512), rnd(0, 512), 16, 12); }); sleeves(p, 0x3fae4a, true); },
  leather(p) { garment(p, 'leather', .3, 1.3, g => { fill(g, '#16161a'); g.fillStyle = '#9a9aa4'; for (let x = 20; x < 512; x += 40) ell(g, x, 24, 6, 6); stripeV(g, 256, 6, '#9a9aa4'); }); sleeves(p, 0x16161a, true); },
  hotdog(p) { const bun = toon(0xd99a4a), mus = toon(0xffd020);
    for (const s of [-1, 1]) { const b = mk(p.bodyAcc, SPH, bun, s * .52, .72, .1); b.scale.set(.2, .62, .34); }
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (v, i) => new THREE.Vector3(Math.sin(i * 1.6) * .16, 1.1 - i * .09, .56 - Math.abs(i - 4) * .006)));
    mk(p.bodyAcc, new THREE.TubeGeometry(curve, 40, .025, 6), mus, 0, 0, 0, 0); p.U.bellyColor.value.setHex(0xb8502a); },
  guardtop(p) { garment(p, 'guardtop', .36, 1.24, g => { fill(g, '#e02a2a'); g.fillStyle = '#fff'; g.fillRect(236, 120, 40, 120); g.fillRect(196, 160, 120, 40); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(256, 0, 70, 90, 0, 0, Math.PI * 2); g.fill(); }); },
  wizardrobe(p) { garment(p, 'wizardrobe', .01, 1.32, g => { fill(g, '#3a1a7a'); g.fillStyle = '#ffd76a'; for (let i = 0; i < 26; i++) { const x = rnd(0, 512), y = rnd(0, 512); g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, r = k % 2 ? 4 : 10; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } }, { k: 1.07, flare: .12 }); sleeves(p, 0x3a1a7a, true); },
  suit(p) { garment(p, 'suit', .22, 1.3, g => { fill(g, '#2a2e3a'); g.fillStyle = '#fbfbfb'; g.beginPath(); g.moveTo(206, 0); g.lineTo(306, 0); g.lineTo(256, 220); g.fill(); g.fillStyle = '#c0202a'; g.beginPath(); g.moveTo(246, 20); g.lineTo(266, 20); g.lineTo(272, 190); g.lineTo(256, 215); g.lineTo(240, 190); g.fill(); }); sleeves(p, 0x2a2e3a, true); },
};
// head pieces, attached to the head so they turn with it (coordinates are head-centred)
const H = p => { const g = new THREE.Group(); g.position.y = 0; p.head.add(g); p.tmp.push(g); return g; };
const HEADP = {
  protector(p) { const g = H(p), m = toon(0x1a2a4a); const b = mk(g, new THREE.TorusGeometry(.385, .055, 8, 36), m, 0, .17, 0); b.rotation.x = Math.PI / 2 - .08;
    mk(g, new THREE.BoxGeometry(.32, .14, .04), toon(0xb8c0cc, { emissive: 0x20242a }), 0, .2, .36); p.bandHide = true; },
  longband(p) { p.bandColor = 0xd8202a; const g = H(p); for (const s of [-1, 1]) { const t = mk(g, new THREE.BoxGeometry(.06, .6, .03), toon(0xd8202a), s * .08, -.12, -.38, .6); t.rotation.z = s * .5; } },
  whiteband(p) { p.bandColor = 0xfbfbfb; },
  oldmaster(p) { const g = H(p), w = toon(0xeef0f4);
    [[0, -.21, .38, .14], [-.1, -.26, .37, .1], [.1, -.26, .37, .1], [0, -.38, .4, .13], [0, -.52, .38, .11], [-.04, -.64, .35, .08], [.03, -.74, .32, .06]].forEach(([x, y, z, r]) => mk(g, SPH, w, x, y, z).scale.set(r * 1.1, r, r * .7));
    p.browColor = 0xf0f0f0; },
  topknot(p) { const g = H(p), m = toon(0x15121c); mk(g, SPH, m, 0, .44, -.05).scale.set(.12, .1, .12); mk(g, new THREE.TorusGeometry(.06, .02, 6, 16), toon(0xffffff), 0, .38, -.05).rotation.x = Math.PI / 2; },
  flamemask(p) { const g = H(p); mk(g, new THREE.SphereGeometry(.42, 28, 12, 0, Math.PI * 2, 1.8, Math.PI - 1.8), toon(0xb8180a, { emissive: 0x401000 }), 0, 0, 0, 0);
    for (let i = 0; i < 4; i++) mk(g, new THREE.ConeGeometry(.05, .2, 6), new THREE.MeshBasicMaterial({ color: hot(0xff8a1a, 1.6) }), -.15 + i * .1, -.18, .4, 0).rotation.x = .5; },
  wavehood(p) { const g = H(p); mk(g, new THREE.SphereGeometry(.45, 28, 16, Math.PI * .82, Math.PI * 1.36, 0, Math.PI * .7), toon(0x123a7a, { side: THREE.DoubleSide }), 0, .02, -.02, 0);
    mk(g, new THREE.TorusGeometry(.42, .03, 6, 30, Math.PI * 1.4), toon(0x9fdcff), 0, .04, .05, 0).rotation.set(0, 0, -Math.PI * .2); },
  assassinhood(p) { const g = H(p); mk(g, new THREE.SphereGeometry(.46, 28, 16, Math.PI * .8, Math.PI * 1.4, 0, Math.PI * .72), toon(0x1e1028, { side: THREE.DoubleSide }), 0, .03, -.02, 0);
    mk(g, new THREE.ConeGeometry(.25, .35, 16), toon(0x1e1028), 0, .45, -.12, 0).rotation.x = -.5; p.eyeGlow = 0xff2a4a; },
  senseiset(p) { buildItem(p, 'senseihat'); HEADP.oldmaster(p); },
  toque(p) { const g = H(p), w = toon(0xffffff); mk(g, new THREE.CylinderGeometry(.27, .3, .32, 20), w, 0, .5, 0); for (let i = 0; i < 5; i++) mk(g, SPH, w, Math.cos(i * 1.26) * .14, .72, Math.sin(i * 1.26) * .14).scale.setScalar(.17); mk(g, SPH, w, 0, .78, 0).scale.setScalar(.18); },
  spacehelmet(p) { const g = H(p); mk(g, new THREE.SphereGeometry(.56, 28, 20), new THREE.MeshPhongMaterial({ color: 0xcfe8ff, transparent: true, opacity: .25, shininess: 140, specular: 0xffffff, depthWrite: false }), 0, .03, 0, 0);
    mk(g, new THREE.TorusGeometry(.4, .07, 10, 32), toon(0xd8dce4), 0, -.38, 0).rotation.x = Math.PI / 2; },
  tricorn(p) { const g = H(p), m = toon(0x15121c), gold = toon(0xffcf4a);
    const t = mk(g, new THREE.CylinderGeometry(.62, .62, .1, 3), m, 0, .42, 0); t.rotation.y = Math.PI / 6;
    mk(g, new THREE.CylinderGeometry(.3, .36, .25, 20), m, 0, .55, 0); mk(g, new THREE.TorusGeometry(.33, .02, 6, 30), gold, 0, .45, 0).rotation.x = Math.PI / 2;
    mk(g, new THREE.ConeGeometry(.05, .45, 8), toon(0xff4a5a), .18, .72, -.1, 0).rotation.z = -.7; },
  cowboyhat(p) { const g = H(p), m = toon(0xb8844a); mk(g, new THREE.CylinderGeometry(.75, .75, .05, 28), m, 0, .38, 0).scale.set(1, 1, .85); mk(g, new THREE.CylinderGeometry(.3, .34, .3, 20), m, 0, .54, 0); mk(g, new THREE.TorusGeometry(.33, .025, 6, 26), toon(0x4a2a14), 0, .42, 0).rotation.x = Math.PI / 2; },
  cap(p) { const g = H(p), m = toon(0xd8202a); mk(g, new THREE.SphereGeometry(.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, .1, 0, .7); mk(g, new THREE.CylinderGeometry(.28, .28, .03, 20, 1, false, 0, Math.PI), m, 0, .12, .3, .7).rotation.set(0, -Math.PI / 2, 0); },
  eyemask(p) { const g = H(p), m = toon(0x15121c); for (const s of [-1, 1]) { const r = mk(g, new THREE.TorusGeometry(.17, .045, 8, 24), m, s * .152, .08, .34, .6); r.rotation.y = s * .36; } mk(g, new THREE.TorusGeometry(.4, .035, 6, 36), m, 0, .1, 0, 0).rotation.x = Math.PI / 2; },
  dinohood(p) { const g = H(p), m = toon(0x3fae4a); mk(g, new THREE.SphereGeometry(.47, 28, 16, Math.PI * .8, Math.PI * 1.4, 0, Math.PI * .6), toon(0x3fae4a, { side: THREE.DoubleSide }), 0, .02, 0, 0);
    for (let i = 0; i < 7; i++) { const a = -1 + i / 6 * 2; mk(g, new THREE.ConeGeometry(.04, .1, 6), toon(0xffffff), Math.sin(a) * .42, .27, Math.cos(a) * .3 + .05, .5).rotation.x = Math.PI; }
    for (const s of [-1, 1]) { mk(g, SPH, m, s * .18, .46, .05).scale.setScalar(.1); mk(g, SPH, toon(0x15121c), s * .18, .48, .14, 0).scale.setScalar(.035); } },
  rockhair(p) { buildItem(p, 'shades'); const g = H(p), m = toon(0x15121c); for (let i = 0; i < 7; i++) { const c = mk(g, new THREE.ConeGeometry(.08, .35, 8), m, -.24 + i * .08, .42, -.05 + Math.abs(i - 3) * -.02, .6); c.rotation.z = (3 - i) * .2; c.rotation.x = -.3; } },
  sunvisor(p) { const g = H(p); mk(g, new THREE.TorusGeometry(.39, .04, 8, 36), toon(0xffffff), 0, .2, 0).rotation.x = Math.PI / 2 - .1; mk(g, new THREE.CylinderGeometry(.3, .3, .025, 20, 1, false, 0, Math.PI), toon(0xe02a2a), 0, .22, .32, .6).rotation.set(.15, -Math.PI / 2, 0); },
  wizardhat(p) { const g = H(p), m = toon(0x3a1a7a); mk(g, new THREE.CylinderGeometry(.62, .62, .04, 28), m, 0, .36, 0);
    const c = mk(g, new THREE.ConeGeometry(.36, .9, 24), m, 0, .82, -.04); c.rotation.x = -.2;
    for (let i = 0; i < 5; i++) mk(g, SPH, new THREE.MeshBasicMaterial({ color: hot(0xffd76a, 1.8) }), rnd(-.2, .2), rnd(.5, 1), rnd(.05, .25), 0).scale.setScalar(.035); },
};
const BACKP = {
  ninjascarf(p) { buildItem(p, 'scarf', 0x8a1420); },
  beads(p) { const m = toon(0x5a3420); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; mk(p.bodyAcc, SPH, m, Math.sin(a) * .38, 1.2 - (Math.cos(a) > 0 ? Math.cos(a) * .12 : 0), Math.cos(a) * .34, 0).scale.setScalar(.04); } mk(p.bodyAcc, SPH, toon(0xd8a040), 0, 1.03, .4).scale.setScalar(.06); },
  jetpack(p) { const m = toon(0xb8c0cc), r = toon(0xd8202a); for (const s of [-1, 1]) { mk(p.bodyAcc, new THREE.CylinderGeometry(.13, .13, .55, 14), m, s * .16, .85, -.52); mk(p.bodyAcc, new THREE.ConeGeometry(.13, .14, 14), r, s * .16, 1.19, -.52); }
    p.anims.push({ k: 'jet', m: p.bodyAcc }); },
  bandana(p) { const m = toon(0xc0202a); mk(p.bodyAcc, new THREE.TorusGeometry(.37, .06, 8, 30), m, 0, 1.17, 0).rotation.x = Math.PI / 2; const t = mk(p.bodyAcc, new THREE.ConeGeometry(.18, .3, 3), m, 0, 1.02, .38); t.rotation.x = Math.PI; t.scale.z = .3; },
  spikes(p) { const m = toon(0x2a8a36); for (let i = 0; i < 7; i++) { const y = .35 + i * .15; const c = mk(p.bodyAcc, new THREE.ConeGeometry(.07, .2, 6), m, 0, y, -(profileR(y) * .88 + .03), .6); c.rotation.x = -Math.PI / 2; } },
  whistle(p) { mk(p.bodyAcc, new THREE.TorusGeometry(.37, .012, 6, 30), toon(0xffffff), 0, 1.15, 0, 0).rotation.x = Math.PI / 2 + .3; mk(p.bodyAcc, new THREE.CylinderGeometry(.04, .04, .12, 10), toon(0xffcf4a), 0, .98, .48).rotation.z = Math.PI / 2; },
};
const HANDP = {
  wraps(p) { for (const a of p.arms) { const r = mk(a.el, new THREE.CylinderGeometry(.1, .085, .18, 12), toon(0xf4f4f0), 0, -.2, 0, .6); p.tmp.push(r); } },
  staff(p) { held(p, g => { mk(g, new THREE.CylinderGeometry(.035, .035, 1.8, 8), toon(0x6a4422)).rotation.x = Math.PI / 2 - .2; mk(g, SPH, toon(0xffcf4a), 0, .17, .88, 0).scale.setScalar(.06); }); },
  spatula(p) { held(p, g => { mk(g, new THREE.CylinderGeometry(.025, .025, .45, 8), toon(0x3a2a1a), 0, 0, .15).rotation.x = Math.PI / 2; mk(g, new THREE.BoxGeometry(.18, .02, .22), toon(0xb8c0cc), 0, 0, .45); }); },
  hook(p) { held(p, g => { mk(g, new THREE.TorusGeometry(.1, .025, 8, 16, Math.PI * 1.3), toon(0xb8c0cc, { emissive: 0x202428 }), 0, -.1, .06); }); },
  pizzabox(p) { held(p, g => { const b = mk(g, new THREE.BoxGeometry(.5, .08, .5), toon(0xe8d0a0), 0, .05, .2); mk(g, new THREE.BoxGeometry(.5, .085, .06), toon(0xd8202a), 0, .05, .2, 0); b.rotation.y = .3; }); },
  guitar(p) { held(p, g => { g.rotation.set(-.4, .6, .9); const m = toon(0xd8202a); mk(g, SPH, m, 0, 0, .1).scale.set(.22, .28, .06); mk(g, SPH, m, 0, .2, .1).scale.set(.16, .18, .06);
    mk(g, new THREE.BoxGeometry(.06, .7, .03), toon(0x3a2a1a), 0, .65, .1); mk(g, new THREE.BoxGeometry(.1, .14, .04), toon(0x15121c), 0, 1.02, .1); }); },
  wand(p) { held(p, g => { mk(g, new THREE.CylinderGeometry(.018, .022, .55, 8), toon(0x2a1a10), 0, 0, .25).rotation.x = Math.PI / 2; mk(g, SPH, new THREE.MeshBasicMaterial({ color: hot(0xffe08a, 2.5) }), 0, 0, .54, 0).scale.setScalar(.05); });
    p.anims.push({ k: 'wand', p }); },
  briefcase(p) { held(p, g => { mk(g, new THREE.BoxGeometry(.42, .3, .1), toon(0x3a2416), 0, -.18, .05); mk(g, new THREE.TorusGeometry(.06, .015, 6, 12, Math.PI), toon(0x15121c), 0, -.02, .05, 0); }); },
};
function buildPiece(p, slot, id) {
  if (!id) return;
  if (slot === 'wear' && WEAR[id]) return WEAR[id](p);
  if (slot === 'head' && HEADP[id]) return HEADP[id](p);
  if (slot === 'back' && BACKP[id]) return BACKP[id](p);
  if (slot === 'hand' && HANDP[id]) return HANDP[id](p);
  buildItem(p, id);
}

// ---------- celebrations, loser reactions and the legendary pose ----------
Object.assign(ACT_DUR, { backflip: 1.5, dance: 2.6, kata: 2.6, shrug: 2, flex: 2.2, spinpose: 2.2, crane: 2.4, legend: 2.6 });
Object.assign(ACTIONS, {
  backflip(P, u) { if (u < .2) { P.sq = 1 - .25 * sm(0, .2, u); P.aL[2] = -.6; P.aR[2] = .6; } else if (u < .75) { const k = (u - .2) / .55; P.y = Math.sin(k * Math.PI) * 1.4; P.lean = -k * Math.PI * 2; P.sq = 1.1; P.aL[2] = -2.4; P.aR[2] = 2.4; } else { P.sq = u < .82 ? .78 : 1; P.aL[2] = -2.6; P.aR[2] = 2.6; } },
  dance(P, u, a) { const t = a.t * 7; P.x = Math.sin(t * .5) * .3; P.tilt = Math.sin(t) * .2; P.y = Math.abs(Math.sin(t)) * .15; P.aL = [0, 0, -1.4 - Math.sin(t) * .8, -.5]; P.aR = [0, 0, 1.4 - Math.sin(t) * .8, .5]; P.lL = [-.4 * Math.max(0, Math.sin(t)), 0]; P.lR = [-.4 * Math.max(0, -Math.sin(t)), 0]; P.hz = Math.sin(t) * .25; },
  kata(P, u) { const s = Math.floor(u * 5), k = Math.sin((u * 5 % 1) * Math.PI);
    if (s === 0) { P.aR = [-1.6 * k, 0, .1, 0]; P.lean = .2 * k; } else if (s === 1) { P.aL = [-1.6 * k, 0, -.1, 0]; P.lean = .2 * k; }
    else if (s === 2) { P.lR = [-1.5 * k, 0]; P.y = .2 * k; P.lean = -.3 * k; P.aL[2] = -1.3; P.aR[2] = 1.3; } else if (s === 3) { P.aL = [-.5, 0, -2.5 * k, 0]; P.aR = [-.5, 0, 2.5 * k, 0]; P.sq = 1 + .05 * k; }
    else { P.lean = .5 * k; P.hx = .3 * k; P.aL = [-.4 * k, 0, -.1, -.8 * k]; P.aR = [-.4 * k, 0, .1, .8 * k]; } },
  shrug(P, u, a) { const k = sm(0, .2, u) * (1 - sm(.85, 1, u)); P.aL = [-.6 * k, 0, -1.1 * k, -1.2 * k]; P.aR = [-.6 * k, 0, 1.1 * k, 1.2 * k]; P.hz = .25 * k; P.y = .06 * Math.abs(Math.sin(a.t * 5)) * k; },
  flex(P, u, a) { const k = sm(0, .2, u), pulse = Math.max(0, Math.sin(a.t * 6)); P.aL = [0, 0, -1.6 * k, -2.2 * k]; P.aR = [0, 0, 1.6 * k, 2.2 * k]; P.sq = 1 + .06 * pulse * k; P.lean = -.1 * k; },
  spinpose(P, u) { if (u < .6) { const k = u / .6; P.rotY = k * Math.PI * 6; P.y = Math.sin(k * Math.PI) * .7; P.aL[2] = -1.4; P.aR[2] = 1.4; } else { const k = sm(.6, .75, u); P.aL = [0, 0, -2.7 * k, 0]; P.aR = [-1.2 * k, 0, .3, 0]; P.lean = -.12 * k; P.sq = 1 + .05 * k; } },
  crane(P, u, a) { const k = sm(0, .25, u); P.lR = [-1.3 * k, 1.2 * k]; P.aL = [0, 0, -2.2 * k, -.4]; P.aR = [0, 0, 2.2 * k, .4]; P.y = .05 * k; P.tilt = Math.sin(a.t * 2) * .04; },
  legend(P, u, a) { const k = sm(0, .3, u); P.y = .35 * k + Math.sin(a.t * 3) * .05; P.aL = [0, 0, -2.6 * k, 0]; P.aR = [0, 0, 2.6 * k, 0]; P.lean = -.15 * k; P.sq = 1 + .05 * k; },
});
function celebrate(p, isPlayer, legendEl) {
  if (legendEl) { // legendary win: a special pose with the element swirling around
    pAct(p, 'legend'); setFace(p, 'happy', 3);
    const cols = ELC[legendEl] || ELC.fire, cx = pX(p);
    emitter(() => { const a = TIME.value * 4 + Math.random() * 6; return V(cx + Math.cos(a) * .9, rnd(.2, 2.2), Math.sin(a) * .6); }, 2.4, pos => {
      emit(legendEl === 'fire' ? 'fire' : legendEl === 'water' ? 'splash' : 'flake', pos, 2, { colors: cols, speed: .5, size: .9 }); emit('magic', pos, 1, { colors: cols });
    }, .02);
    groundRing(V(cx, 0, 0), cols[1], 3, .6);
    return;
  }
  const owned = CELEBS.filter(c => condOK(c.cond)).map(c => c.id);
  let id = isPlayer ? S.cust.celebrate : 'random';
  if (id === 'random' || !owned.includes(id)) id = pick(isPlayer ? owned : CELEBS.map(c => c.id).filter(c => c !== 'crane'));
  pAct(p, id); setFace(p, id === 'shrug' ? 'smug' : 'happy', 3);
  if (id === 'spinpose') schedule(1.3, () => emit('confetti', V(pX(p), 2, 0), 80, { up: 4 }));
}
function loserReact(p) {
  const r = pick(['sit', 'fall', 'stomp']);
  pAct(p, r, r === 'fall' ? { dir: p === playerPeng ? -1 : 1, dur: 99 } : r === 'stomp' ? { dur: 2.2 } : {});
  setFace(p, r === 'stomp' ? 'angry' : 'sad', 6);
}

// ---------- clan outfits: style sets, master sets, and the grandmaster robe ----------
OUTFITS.push(
  { id: 'fireclan', name: 'Fire Clan Gi', ico: '🔥', r: 2, pieces: { head: 'longband', wear: 'fireclangi' }, cond: { style: 'fire' } },
  { id: 'waterclan', name: 'Water Clan Robe', ico: '🌊', r: 2, pieces: { head: 'wavehood', wear: 'waterclanrobe' }, cond: { style: 'water' } },
  { id: 'snowclan', name: 'Snow Clan Furs', ico: '❄️', r: 2, pieces: { head: 'furhat', wear: 'snowclanfur' }, cond: { style: 'snow' } },
  { id: 'firemaster', name: 'Fire Master', ico: '🌋', r: 4, pieces: { head: 'horns', wear: 'firemasterrobe', back: 'katana' }, cond: { homeMaster: 'fire' } },
  { id: 'watermaster', name: 'Water Master', ico: '🐉', r: 4, pieces: { head: 'wavehood', wear: 'watermasterrobe', hand: 'staff' }, cond: { homeMaster: 'water' } },
  { id: 'snowmaster', name: 'Snow Master', ico: '🏔️', r: 4, pieces: { head: 'furhat', wear: 'snowmasterrobe', hand: 'wand' }, cond: { homeMaster: 'snow' } },
  { id: 'grand', name: 'Grandmaster of All Dojos', ico: '🌟', r: 4, pieces: { head: 'grandcrown', wear: 'grandrobe', back: 'cape' }, cond: { grand: 1 } },
);
Object.assign(PIECE_NAMES, { fireclangi: 'Fire Clan Gi', waterclanrobe: 'Water Clan Robe', snowclanfur: 'Snow Clan Furs', furhat: 'Fur Hat',
  firemasterrobe: 'Fire Master Robe', watermasterrobe: 'Water Master Robe', snowmasterrobe: 'Snow Master Robe', grandrobe: 'Grandmaster Robe', grandcrown: 'Three-Gem Crown' });
Object.assign(WEAR, {
  fireclangi(p) { garment(p, 'fireclangi', .2, 1.3, g => { fill(g, '#b3121f'); flamesUp(g); g.fillStyle = '#16121a'; g.fillRect(0, 0, 512, 40); vneck(g, 66, 200); }); sleeves(p, 0x16121a); },
  waterclanrobe(p) { garment(p, 'waterclanrobe', .02, 1.3, g => { fill(g, '#1a5aa8'); wavePattern(g, '#bfe8ff'); g.fillStyle = '#0c2a5a'; g.fillRect(0, 460, 512, 52); }, { k: 1.06, flare: .08 }); sleeves(p, 0x1a5aa8, true); },
  snowclanfur(p) { garment(p, 'snowclanfur', .1, 1.3, g => { fill(g, '#eef4fa'); g.fillStyle = '#c8d8e8'; for (let i = 0; i < 90; i++) ell(g, rnd(0, 512), rnd(0, 512), rnd(6, 14), rnd(4, 9), rnd(0, 3)); g.fillStyle = '#5a8ab8'; g.fillRect(0, 230, 512, 30); }, { k: 1.08 }); sleeves(p, 0xeef4fa, true); },
  firemasterrobe(p) { garment(p, 'firemasterrobe', .01, 1.32, g => { fill(g, '#120a0e'); flamesUp(g); g.fillStyle = '#ffcf4a'; g.fillRect(250, 0, 12, 512); }, { k: 1.08, flare: .14 }); sleeves(p, 0x120a0e, true);
    for (const s of [-1, 1]) { const f = mk(p.bodyAcc, new THREE.ConeGeometry(.12, .4, 8), new THREE.MeshBasicMaterial({ color: hot(0xff6a10, 1.8) }), s * .45, 1.25, -.05, 0); p.anims.push({ m: f, k: 'flame', s: s * 2 }); } },
  watermasterrobe(p) { garment(p, 'watermasterrobe', .01, 1.32, g => { fill(g, '#0a2a5a'); wavePattern(g, '#4fd8ff'); g.fillStyle = '#ffcf4a'; g.fillRect(0, 480, 512, 32); g.fillRect(250, 0, 12, 512); }, { k: 1.08, flare: .14 }); sleeves(p, 0x0a2a5a, true); },
  snowmasterrobe(p) { garment(p, 'snowmasterrobe', .01, 1.32, g => { fill(g, '#f4f8fc'); g.strokeStyle = '#8ac8ff'; g.lineWidth = 4; for (let i = 0; i < 18; i++) { const x = rnd(0, 512), y = rnd(0, 512); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * 14, y - Math.sin(a) * 14); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); } } g.fillStyle = '#9ac8e8'; g.fillRect(250, 0, 12, 512); }, { k: 1.08, flare: .14 }); sleeves(p, 0xf4f8fc, true); },
  grandrobe(p) { garment(p, 'grandrobe', .01, 1.32, g => { const cols = ['#c0202a', '#1a5aa8', '#eef4fa']; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 3]; g.fillRect(0, i * 86, 512, 86); } g.fillStyle = '#ffcf4a'; for (let i = 1; i < 6; i++) g.fillRect(0, i * 86 - 4, 512, 8); }, { k: 1.08, flare: .14 }); sleeves(p, 0xffcf4a, true); },
});
Object.assign(HEADP, {
  furhat(p) { const g = H(p), w = toon(0xf4f8fc); mk(g, new THREE.CylinderGeometry(.42, .44, .3, 24), w, 0, .36, 0); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mk(g, SPH, w, Math.cos(a) * .42, .24, Math.sin(a) * .42, 0).scale.setScalar(.09); } mk(g, SPH, toon(0x5a8ab8), 0, .56, 0, .6).scale.setScalar(.09); p.bandHide = true; },
  grandcrown(p) { const g = H(p), gm = toon(0xffd76a, { emissive: 0x3a2a00 }); mk(g, new THREE.CylinderGeometry(.3, .27, .2, 20, 1, true), toon(0xffd76a, { emissive: 0x3a2a00, side: THREE.DoubleSide }), 0, .44, 0, 0);
    [[0xff4a2a, -.12], [0x3aa0ff, 0], [0xdff4ff, .12]].forEach(([c, x]) => mk(g, SPH, new THREE.MeshBasicMaterial({ color: hot(c, 1.6) }), x, .46, .28, 0).scale.setScalar(.05));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mk(g, new THREE.ConeGeometry(.05, .16, 8), gm, Math.sin(a) * .29, .62, Math.cos(a) * .29, 0); } },
});
// the home clan's emblem, worn as a badge on the chest
const emblemTex = {};
function emblemBadge(p, clan) {
  const tex = emblemTex[clan] || (emblemTex[clan] = canvasTex(128, 128, g => { g.fillStyle = CLANS[clan].color; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd76a'; g.stroke();
    g.font = '70px "Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(CLANS[clan].emblem, 64, 70); }));
  const m = new THREE.Mesh(new THREE.CircleGeometry(.11, 24), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  m.position.set(-.26, .95, .55); m.rotation.y = -.42; m.rotation.x = -.1;
  p.bodyAcc.add(m);
}

// the two fighters
const playerPeng = makePenguin();
const oppPeng = makePenguin();
playerPeng.rotY = .5;
oppPeng.rotY = -.5;
setBelt(playerPeng, S.belt);
setLook(playerPeng, playerLook());
