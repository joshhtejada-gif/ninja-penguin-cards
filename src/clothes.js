
// ---------- clothes: tops, bottoms, shoes, jackets and accessories (painted, low poly) ----------
const texCache = {};
const ptex = (key, fn) => texCache[key] || (texCache[key] = retro(canvasTex(256, 256, fn)));
const fill = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); };
const css = h => typeof h === 'string' ? h : '#' + new THREE.Color(h).getHexString();
const FRONT = 128; // the front of every torso texture
function bakeCloth(g, kind) { // baked light (front bright, sides and back dark), painted folds and seams
  const sh = g.createLinearGradient(0, 0, 256, 0); sh.addColorStop(0, 'rgba(0,0,0,.3)'); sh.addColorStop(.3, 'rgba(0,0,0,.04)'); sh.addColorStop(.5, 'rgba(255,255,255,.07)'); sh.addColorStop(.7, 'rgba(0,0,0,.04)'); sh.addColorStop(1, 'rgba(0,0,0,.3)');
  g.fillStyle = sh; g.fillRect(0, 0, 256, 256);
  g.lineCap = 'round';
  const n = kind === 'baggy' ? 26 : 14;
  for (let i = 0; i < n; i++) { // folds: a dark crease with a light edge
    const x = rnd(10, 246), y = kind === 'baggy' ? rnd(150, 250) : kind === 'sleeve' ? rnd(0, 120) : rnd(20, 240), len = rnd(18, 50), a = kind === 'baggy' ? rnd(-.3, .3) : rnd(-.6, .6) + (kind === 'top' ? Math.PI / 2 * (Math.random() < .5 ? 1 : 0) : 0);
    g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = rnd(2, 4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len * .5 + rnd(-6, 6), y + Math.sin(a) * len * .5 + rnd(-6, 6), x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + Math.cos(a) * len + 2, y + Math.sin(a) * len + 2); g.stroke();
  }
  g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; g.setLineDash([3, 3]); for (const x of [64, 192]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.setLineDash([]); // side seams
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 256, 5); g.fillRect(0, 251, 256, 5);
}
function clothMat(key, def, L, leg, sleeve) {
  const paint = leg ? def.legPaint : def.paint;
  const opts = { color: 0xffffff };
  if (def.cut && !leg && !sleeve) { opts.alphaTest = .5; opts.side = THREE.DoubleSide; }
  opts.map = ptex(key, (g, w, h) => { if (paint && !sleeve) paint(g, L); else fill(g, css(sleeve ? def.sleeve ?? def.color : def.color)); bakeCloth(g, leg && def.baggy ? 'baggy' : sleeve ? 'sleeve' : leg ? 'leg' : 'top'); });
  return charMat({ ...opts, shininess: def.gloss || 6, specular: def.gloss ? 0x666666 : 0x111111 });
}
const tee = c => g => { fill(g, c); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 240, 256, 16); };
function skull(g, x, y, s = 1) {
  g.fillStyle = '#f4f4f0'; ell(g, x, y, 34 * s, 30 * s); g.fillRect(x - 20 * s, y + 18 * s, 40 * s, 22 * s);
  g.fillStyle = '#121214'; ell(g, x - 13 * s, y + 2 * s, 9 * s, 10 * s); ell(g, x + 13 * s, y + 2 * s, 9 * s, 10 * s);
  g.beginPath(); g.moveTo(x, y + 12 * s); g.lineTo(x - 5 * s, y + 20 * s); g.lineTo(x + 5 * s, y + 20 * s); g.fill();
  for (let i = -3; i <= 3; i++) g.fillRect(x + i * 6 * s - 1, y + 26 * s, 2, 12 * s);
}
const TOPS = {
  tee: { name: 'Plain White Tee', color: 0xf4f4f0, sleeves: 'short', paint: tee('#f4f4f0') },
  blacktee: { name: 'Black Tee', color: 0x1a1a1e, sleeves: 'short', paint: tee('#1a1a1e') },
  graytee: { name: 'Gray Tee', color: 0x8a8a92, sleeves: 'short', paint: tee('#8a8a92') },
  skull: { name: 'Oversized Skull Tee', color: 0x1a1a1e, sleeves: 'short', boxy: 1, paint: g => { tee('#1a1a1e')(g); skull(g, FRONT, 100, 1.3); skull(g, 0, 110, .8); skull(g, 256, 110, .8); } },
  pinstripe: { name: 'Pinstripe Shirt', color: 0xeef0f4, sleeves: 'long', paint: g => { fill(g, '#eef0f4'); g.fillStyle = '#9aa0ae'; for (let x = 0; x < 256; x += 7) g.fillRect(x, 0, 1, 256);
    g.fillStyle = '#c0141e'; for (const x of [FRONT - 30, FRONT + 26]) g.fillRect(x, 0, 8, 256); g.save(); g.translate(0, 0); g.fillRect(-10, 0, 10, 256); g.fillRect(250, 0, 10, 256); g.restore();
    g.fillStyle = '#5a0a14'; g.beginPath(); g.moveTo(FRONT - 6, 4); g.lineTo(FRONT + 6, 4); g.lineTo(FRONT + 8, 150); g.lineTo(FRONT, 166); g.lineTo(FRONT - 8, 150); g.fill(); ell(g, FRONT, 8, 8, 7); } },
  crop: { name: 'Sports Crop Top', color: 0xf8f8f8, sleeves: 'none', crop: true, cut: 1, paint: g => { fill(g, '#f8f8f8'); g.fillStyle = '#121214'; g.fillRect(0, 150, 256, 12); g.clearRect(0, 162, 256, 94); } },
  pinkls: { name: 'Pink Long Sleeve Tee', color: 0xff8ac0, sleeves: 'long', paint: tee('#ff8ac0') },
  patchtee: { name: 'Tee with Sleeve Patch', color: 0xf4f4f0, sleeves: 'short', paint: g => { tee('#f4f4f0')(g); g.fillStyle = '#121214'; g.fillRect(52, 16, 30, 30); g.fillStyle = '#e02a2a'; g.beginPath(); g.arc(67, 31, 10, 0, Math.PI * 2); g.fill(); g.fillStyle = '#121214'; g.fillRect(62, 26, 10, 10); } },
  mesh: { name: 'Mesh Top', color: 0x2a2a2e, sleeves: 'long', sleeve: 0x2a2a2e, paint: (g, L) => { fill(g, css(L.skin)); g.strokeStyle = '#121214'; g.lineWidth = 2; for (let i = -256; i < 512; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke(); } } },
  gi: { name: 'Karate Gi', color: 0xf4f4f0, sleeves: 'long', belt: true, long: 1, paint: (g, L) => { fill(g, '#f4f4f0'); g.fillStyle = css(L.skin); g.beginPath(); g.moveTo(FRONT - 34, 0); g.lineTo(FRONT + 34, 0); g.lineTo(FRONT, 110); g.fill();
    g.strokeStyle = '#d0d0c8'; g.lineWidth = 9; g.beginPath(); g.moveTo(FRONT - 40, 0); g.lineTo(FRONT + 10, 140); g.stroke(); g.beginPath(); g.moveTo(FRONT + 40, 0); g.lineTo(FRONT - 4, 120); g.stroke(); } },
  track: { name: 'Zip Track Jacket', color: 0x1a3aa8, sleeves: 'long', paint: g => { fill(g, '#1a3aa8'); g.fillStyle = '#f4f4f0'; g.fillRect(FRONT - 2, 0, 4, 256); for (const x of [56, 64, 192, 200]) g.fillRect(x, 0, 4, 256); g.fillStyle = '#0e2272'; g.fillRect(0, 0, 256, 16); } },
  jersey: { name: 'Sports Jersey', color: 0xd8202a, sleeves: 'short', boxy: 1, paint: g => { fill(g, '#d8202a'); g.fillStyle = '#f4f4f0'; g.font = 'bold 72px Impact,sans-serif'; g.textAlign = 'center'; g.fillText('23', FRONT, 150); g.fillText('23', 0, 150); g.fillText('23', 256, 150); g.fillRect(0, 0, 256, 12); } },
  firegi: { name: 'Fire Clan Gi', color: 0x1a0e0e, sleeves: 'long', belt: true, paint: (g, L) => { TOPS.gi.paint(g, L); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#3a1418'; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'source-over'; flameHem(g); } },
  watergi: { name: 'Water Clan Gi', color: 0x123a7a, sleeves: 'long', belt: true, paint: (g, L) => { TOPS.gi.paint(g, L); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#2a6ac8'; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = 'source-over'; waveHem(g, '#bfe8ff'); } },
  snowgi: { name: 'Snow Clan Gi', color: 0xf4f8fc, sleeves: 'long', belt: true, paint: (g, L) => { TOPS.gi.paint(g, L); g.fillStyle = '#8ac8ff'; g.fillRect(0, 232, 256, 24); g.fillRect(0, 0, 256, 6); } },
};
function flameHem(g) { for (let i = 0; i < 16; i++) { const x = i * 17, h = rnd(40, 90), gr = g.createLinearGradient(0, 256, 0, 256 - h); gr.addColorStop(0, '#ff3d00'); gr.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 10, 256); g.quadraticCurveTo(x, 256 - h, x + 10, 256); g.fill(); } }
function waveHem(g, c) { g.strokeStyle = c; g.lineWidth = 4; for (let x = 0; x < 276; x += 32) { g.beginPath(); g.arc(x, 236, 14, Math.PI, Math.PI * 1.9); g.stroke(); } }
const denim = (c, rips) => (g, L) => { fill(g, c); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${rnd(0, .08)})`; g.fillRect(rnd(0, 256), rnd(0, 256), 1, rnd(2, 8)); }
  g.strokeStyle = 'rgba(230,180,90,.6)'; g.lineWidth = 1; for (const x of [64, 192]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  if (rips) { g.fillStyle = css(L.skin); for (const [x, y] of [[FRONT - 20, 70], [FRONT + 10, 150], [FRONT - 4, 200]]) { g.fillRect(x, y, 34, 5); g.fillStyle = '#f4f4f0'; g.fillRect(x, y - 2, 34, 2); g.fillStyle = css(L.skin); } } };
const BOTTOMS = {
  jeans: { name: 'Jeans', color: 0x3a5a8a, paint: denim('#3a5a8a'), legPaint: denim('#3a5a8a') },
  baggyjeans: { name: 'Super Baggy Jeans', color: 0x5a7aa8, baggy: 1.5, paint: denim('#5a7aa8'), legPaint: denim('#5a7aa8') },
  ripped: { name: 'Ripped Jeans', color: 0x3a4a6a, paint: denim('#3a4a6a'), legPaint: denim('#3a4a6a', true) },
  cargo: { name: 'Cargo Pants', color: 0x7a6e4e, baggy: 1.3, legPaint: g => { fill(g, '#7a6e4e'); g.fillStyle = '#6a5e40'; g.fillRect(FRONT - 70, 110, 44, 40); g.fillRect(FRONT + 26, 110, 44, 40); } },
  blackpants: { name: 'Black Pants', color: 0x18181c },
  trackpants: { name: 'Track Pants', color: 0x1a3aa8, legPaint: g => { fill(g, '#1a3aa8'); g.fillStyle = '#f4f4f0'; for (const x of [56, 64, 192, 200]) g.fillRect(x, 0, 4, 256); } },
  shorts: { name: 'Track Shorts', color: 0x121214, shorts: true, legPaint: g => { fill(g, '#121214'); g.fillStyle = '#f4f4f0'; g.fillRect(60, 0, 5, 256); g.fillRect(190, 0, 5, 256); } },
  gipants: { name: 'Gi Pants', color: 0xf4f4f0 },
  slacks: { name: 'Charcoal Slacks', color: 0x2e3038 },
};
const SHOES = {
  chunky: { name: 'Chunky White Sneakers', upper: 0xf6f6f6, sole: 0xffffff, soleH: .05, h: .1 },
  sneaker: { name: 'Sneakers', upper: 0x2a2a34, sole: 0xffffff, soleH: .035, h: .085 },
  skate: { name: 'Skate Shoes', upper: 0x1a1a1e, sole: 0xffffff, soleH: .04, h: .09, stripe: 0xf4f4f0 },
  combat: { name: 'Combat Boots', upper: 0x121214, sole: 0x2a2a2a, soleH: .03, h: .2 },
  platform: { name: 'Platform Boots', upper: 0x121214, sole: 0x2a2a2a, soleH: .1, h: .22, gloss: 1 },
  dress: { name: 'Dress Shoes', upper: 0x16100c, sole: 0x0a0a0a, soleH: .015, h: .07, gloss: 1 },
};
function buildShoe(foot, S0, skin, D) {
  const k = D ? (D.fem ? .9 : 1) * Math.min(1.12, Math.max(.92, D.leg)) : 1, add = (geo, mat, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; foot.add(m); return m; };
  if (!S0) { add(new THREE.BoxGeometry(.085 * k, .05, .21 * k), skin, 0, -.035, .05 * k); add(new THREE.BoxGeometry(.08 * k, .035, .06 * k), skin, 0, -.04, .16 * k); return; }
  const up = charMat({ color: S0.upper, shininess: S0.gloss ? 90 : 12, specular: S0.gloss ? 0x777777 : 0x222222, map: shoeTex(S0) }), sole = charMat({ color: S0.sole, shininess: 8 });
  const sh = S0.soleH, h = S0.h;
  add(new THREE.BoxGeometry(.11 * k, sh, .27 * k), sole, 0, -.06 + sh / 2 - .015, .055 * k); // flat sole
  add(new THREE.BoxGeometry(.104 * k, h, .17 * k), up, 0, -.06 + sh + h / 2 - .015, .015 * k); // heel and ankle block
  add(new THREE.BoxGeometry(.1 * k, h * .62, .12 * k), up, 0, -.06 + sh + h * .31 - .015, .14 * k); // toe box, lower
  if (S0.stripe) add(new THREE.BoxGeometry(.106 * k, .014, .2 * k), charMat({ color: S0.stripe }), 0, -.045 + sh, .06 * k);
}
const shoeTexCache = {};
function shoeTex(S0) { // laces and stitching painted on
  return shoeTexCache[S0.name] || (shoeTexCache[S0.name] = retro(canvasTex(64, 64, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 54, 64, 10);
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; for (let y = 14; y < 46; y += 8) { g.beginPath(); g.moveTo(22, y); g.lineTo(42, y + 4); g.moveTo(42, y); g.lineTo(22, y + 4); g.stroke(); }
    g.setLineDash([2, 2]); g.strokeStyle = 'rgba(0,0,0,.3)'; g.strokeRect(4, 4, 56, 48); g.setLineDash([]); })));
}
// jackets and coats are shells over the torso and arms; open fronts are cut with transparency
const openFront = (g, w = 22) => { g.clearRect(FRONT - w, 0, w * 2, 256); };
const JACKETS = {
  hoodie: { name: 'Black Zip Hoodie', color: 0x16161a, hood: 1, paint: g => { fill(g, '#16161a'); g.fillStyle = '#9a9aa4'; g.fillRect(FRONT - 1, 0, 3, 256); g.fillStyle = '#d8d8d8'; g.fillRect(FRONT - 14, 0, 2, 50); g.fillRect(FRONT + 12, 0, 2, 50); } },
  bighoodie: { name: 'Baggy Skate Hoodie', color: 0x7a8a6a, hood: 1, big: 1.12, paint: g => { fill(g, '#7a8a6a'); g.fillStyle = '#6a7a5a'; g.fillRect(FRONT - 50, 150, 100, 60); g.fillStyle = '#f4f4f0'; g.font = 'bold 26px Impact,sans-serif'; g.textAlign = 'center'; g.fillText('SK8', FRONT, 110); } },
  racing: { name: 'Racing Jacket', color: 0xf4f4f0, gloss: 40, paint: g => { fill(g, '#f4f4f0'); g.fillStyle = '#d8202a'; g.fillRect(0, 0, 256, 40); g.fillRect(0, 200, 256, 56);
    const tags = [['TURBO-X', '#121214', '#ffd23a'], ['KAIJU OIL', '#1a3aa8', '#fff'], ['NITRO 9', '#d8202a', '#fff'], ['RYU MOTORS', '#121214', '#8aff3a'], ['SPEEDMAX', '#ff7a1a', '#121214'], ['NEON TIRES', '#8a3aff', '#fff']];
    tags.forEach(([t, bg, fg], i) => { const x = [70, 150, 20, 200, 100, 170][i], y = [70, 80, 120, 130, 170, 160][i]; g.fillStyle = bg; g.fillRect(x - 30, y - 12, 60, 22); g.fillStyle = fg; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText(t, x, y + 4); });
    openFront(g, 14); } },
  bomberdragon: { name: 'Souvenir Jacket (Dragon)', color: 0x121a2a, gloss: 70, paint: g => { fill(g, '#121a2a'); embroidery(g, 'dragon'); g.fillStyle = '#d8a040'; g.fillRect(0, 0, 256, 10); g.fillRect(0, 244, 256, 12); openFront(g, 10); } },
  bombertiger: { name: 'Souvenir Jacket (Tiger)', color: 0x1a3a2a, gloss: 70, paint: g => { fill(g, '#1a3a2a'); embroidery(g, 'tiger'); g.fillStyle = '#d8a040'; g.fillRect(0, 0, 256, 10); g.fillRect(0, 244, 256, 12); openFront(g, 10); } },
  leather: { name: 'Leather Jacket', color: 0x141416, gloss: 90, paint: g => { fill(g, '#141416'); g.fillStyle = '#b8b8c0'; g.fillRect(FRONT + 6, 20, 3, 180); for (let x = 10; x < 256; x += 20) ell(g, x, 6, 2, 2); openFront(g, 18); } },
  puffer: { name: 'Puffer Jacket', color: 0xf0f2f6, big: 1.22, paint: g => { fill(g, '#f0f2f6'); g.fillStyle = '#c0c4cc'; for (let y = 32; y < 256; y += 40) g.fillRect(0, y, 256, 3); g.fillStyle = '#121214'; g.fillRect(FRONT - 1, 0, 3, 256); } },
  vest: { name: 'Black Vest', color: 0x121214, noSleeves: 1, paint: g => { fill(g, '#121214'); g.fillStyle = '#8a8a92'; for (let y = 40; y < 220; y += 40) ell(g, FRONT + 16, y, 3, 3); openFront(g, 12); } },
  trench: { name: 'Trench Coat', color: 0xb8a070, long: 1, paint: g => { fill(g, '#b8a070'); g.fillStyle = '#7a6440'; g.fillRect(0, 190, 256, 14); for (let y = 40; y < 180; y += 34) { ell(g, FRONT - 28, y, 4, 4); ell(g, FRONT + 28, y, 4, 4); } openFront(g, 16); } },
  haorifire: { name: 'Fire Master Haori', color: 0x1a0a0a, long: 1, wide: 1, paint: g => { fill(g, '#1a0a0a'); flameHem(g); g.fillStyle = '#d8a040'; g.fillRect(FRONT - 26, 0, 6, 256); g.fillRect(FRONT + 20, 0, 6, 256); openFront(g, 20); } },
  haoriwater: { name: 'Water Master Haori', color: 0x0a2a5a, long: 1, wide: 1, paint: g => { fill(g, '#0a2a5a'); for (let y = 40; y < 256; y += 50) { g.strokeStyle = '#4fd8ff'; g.lineWidth = 4; for (let x = 0; x < 276; x += 40) { g.beginPath(); g.arc(x, y, 16, Math.PI, Math.PI * 1.9); g.stroke(); } } openFront(g, 20); } },
  haorisnow: { name: 'Snow Master Haori', color: 0xf4f8fc, long: 1, wide: 1, paint: g => { fill(g, '#f4f8fc'); g.strokeStyle = '#8ac8ff'; g.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = rnd(0, 256), y = rnd(0, 256); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * 10, y - Math.sin(a) * 10); g.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); g.stroke(); } } openFront(g, 20); } },
  haorigrand: { name: 'Grandmaster Haori', color: 0x2a1a0a, long: 1, wide: 1, gloss: 40, paint: g => { const c = ['#c0202a', '#1a5aa8', '#eef4fa']; for (let i = 0; i < 6; i++) { g.fillStyle = c[i % 3]; g.fillRect(0, i * 43, 256, 43); } g.fillStyle = '#ffcf4a'; for (let i = 1; i < 6; i++) g.fillRect(0, i * 43 - 3, 256, 6); openFront(g, 20); } },
};
function embroidery(g, kind) { // gold embroidery on the back (the back of the texture wraps around x = 0)
  for (const ox of [0, 256]) {
    g.save(); g.translate(ox, 128); g.strokeStyle = '#e8c050'; g.fillStyle = '#e8c050'; g.lineWidth = 5; g.lineCap = 'round';
    if (kind === 'dragon') { g.beginPath(); g.moveTo(-50, 70); g.bezierCurveTo(-60, 0, 40, 20, 20, -40); g.bezierCurveTo(0, -80, -40, -60, -30, -30); g.stroke(); ell(g, -30, -32, 14, 10); g.fillStyle = '#d8202a'; ell(g, -34, -34, 3, 3); for (let i = 0; i < 7; i++) { g.fillStyle = '#e8c050'; g.beginPath(); g.arc(-50 + i * 12, 60 - i * 14, 5, 0, Math.PI * 2); g.fill(); } }
    else { ell(g, 0, 0, 40, 30); g.fillStyle = '#121214'; for (let i = -2; i <= 2; i++) g.fillRect(i * 14 - 2, -26, 4, 20); g.fillStyle = '#fff'; ell(g, -14, -6, 6, 5); ell(g, 14, -6, 6, 5); g.fillStyle = '#121214'; ell(g, -14, -6, 2, 4); ell(g, 14, -6, 2, 4); }
    g.restore();
  }
}
function buildJacket(p, J, L, d) {
  const mat = charMat({ shininess: J.gloss || 8, specular: J.gloss ? 0x777777 : 0x111111, alphaTest: .5, side: THREE.DoubleSide });
  mat.map = ptex('jk:' + L.jacket, g => { J.paint(g, L); const keep = g.getImageData(0, 0, 256, 256); bakeCloth(g, 'top'); // keep the open front see-through
    const now = g.getImageData(0, 0, 256, 256); for (let i = 3; i < now.data.length; i += 4) now.data[i] = keep.data[i]; g.putImageData(now, 0, 0); });
  if (d.op < 1) { mat.transparent = true; mat.opacity = d.op; }
  const big = J.big || 1, add = (geo, parent, m = mat) => { const o = new THREE.Mesh(geo, m); o.castShadow = true; parent.add(o); return o; };
  const pts = torsoTop(d, 1.11 * big).slice(0, -1); pts[0] = [pts[0][0] * 1.05, d.hipY - .02];
  add(lathe(pts, .76, d, J.big ? 8 : 12), p.body);
  if (J.long) add(lathe([[d.hips * 1.12 * big, d.waistY], [d.hips * 1.18 * big, d.hipY], [d.hips * 1.55 * big, d.hipY - .5 * d.H]], .8, null, 10), p.body);
  const sm = charMat({ color: J.color, map: ptex('jks:' + L.jacket, g => { fill(g, css(J.color)); bakeCloth(g, 'sleeve'); }), side: THREE.DoubleSide, shininess: J.gloss || 8 });
  if (d.op < 1) { sm.transparent = true; sm.opacity = d.op; }
  const col = add(new THREE.TorusGeometry(d.neck * 1.6, .024, 5, 12), p.body, sm); col.position.y = d.neckY - .01; col.rotation.x = Math.PI / 2; col.scale.y = .8;
  if (J.hood) { const h = add(new THREE.SphereGeometry(.13, 10, 6, 0, Math.PI * 2, 0, Math.PI * .6), p.body, sm); h.position.set(0, d.neckY - .02, -.1); h.rotation.x = -2.5; h.scale.set(1.05, .55, .85);
    const pk = add(new THREE.BoxGeometry(d.waist * 1.3, .1, .02), p.body, sm); pk.position.set(0, d.waistY + .02, d.waist * .82); } // hood and front pocket
  if (!J.noSleeves) for (const a of p.arms) {
    const w = (J.wide ? 1.3 : 1) * big, o = .022 * w;
    add(limbGeo(armPts(d, w, o), J.big ? 6 : 8), a.sh, sm);
    add(limbGeo(forePts(d, w, o).map(([r, y], i) => i === 0 ? [r * (J.wide ? 1.4 : 1.12), y + .015] : [r, y]), J.big ? 6 : 8), a.el, sm);
  }
}
// accessories
const acm = c => new THREE.MeshPhongMaterial({ color: c, shininess: 100, specular: 0xaaaaaa });
const ACCS = {
  chain: { name: 'Chain Necklace', ico: '⛓️', build(p, d) { for (let i = 0; i < 14; i++) { const a = -1.2 + i / 13 * 2.4, m = new THREE.Mesh(new THREE.TorusGeometry(.011, .004, 4, 6), acm(0xd8d8e0)); m.position.set(Math.sin(a) * d.neck * 1.9, d.neckY - .035 - Math.cos(a) * .045, Math.cos(a) * d.chest * .72 + .006); m.rotation.y = a; p.body.add(m); } } },
  choker: { name: 'Choker', ico: '🖤', build(p, d) { const m = new THREE.Mesh(new THREE.TorusGeometry(d.neck * 1.06, .011, 5, 14), acm(0x121214)); m.position.y = d.neckY + .035; m.rotation.x = Math.PI / 2; p.body.add(m); const r = new THREE.Mesh(new THREE.TorusGeometry(.011, .003, 4, 8), acm(0xd8d8e0)); r.position.set(0, d.neckY + .02, d.neck * 1.08); p.body.add(r); } },
  wristbands: { name: 'Wristbands', ico: '🎗️', build(p, d) { for (const a of p.arms) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.034 * d.arm, .034 * d.arm, .05, 8), charMat({ color: 0xd8202a })); m.position.y = -d.foreLen * .86; a.el.add(m); } } },
  rings: { name: 'Rings', ico: '💍', build(p, d) { for (const h of [p.handL, p.handR]) for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(.012, .004, 4, 8), acm(0xc0c0c8)); m.position.set(-.012 + i * .022, -.075, .028); h.add(m); } } },
  earrings: { name: 'Earrings', ico: '✨', build(p) { for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.TorusGeometry(.016, .004, 4, 10), acm(0xffd76a)); m.position.set(s * .162, -.05, -.005); m.rotation.y = Math.PI / 2; p.headShape.add(m); } } },
  browpierce: { name: 'Eyebrow Piercing', ico: '📍', build(p) { for (const y of [.06, .074]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.007, 5, 4), acm(0xd8d8e0)); m.position.set(.104, y, .142); p.headShape.add(m); } } },
  fingerless: { name: 'Fingerless Gloves', ico: '🧤' },
  drivegloves: { name: 'Driving Gloves', ico: '🧤' },
  wristtape: { name: 'Wrist Tape', ico: '🩹', build(p, d) { for (const a of p.arms) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.03 * d.arm, .032 * d.arm, .08, 8), charMat({ color: 0xf4f4f0 })); m.position.y = -d.foreLen * .88; a.el.add(m); } } },
  wraps: { name: 'Wrist Wraps', ico: '🥊', build(p, d) { for (const a of p.arms) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.033 * d.arm, .035 * d.arm, .13, 8), charMat({ color: 0xf4f4f0 })); m.position.y = -d.foreLen * .82; a.el.add(m); } } },
  headphones: { name: 'Chrome Headphones', ico: '🎧', build(p) { const m = acm(0xd8dce4), b = new THREE.Mesh(new THREE.TorusGeometry(.19, .014, 5, 16, Math.PI), m); b.position.set(0, .0, 0); b.scale.set(1, 1.12, 1); p.headShape.add(b);
    for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .04, 10), m); c.position.set(s * .18, -.01, 0); c.rotation.z = Math.PI / 2; p.headShape.add(c); } } },
  flipphone: { name: 'Flip Phone on the Belt', ico: '📱', build(p, d) { const m = new THREE.Mesh(new THREE.BoxGeometry(.04, .08, .025), acm(0x3a3a4a)); m.position.set(d.hips * 1.02, d.hipY + .04, d.hips * .4); m.rotation.y = .9; p.body.add(m); } },
  walletchain: { name: 'Wallet Chain', ico: '⛓️', build(p, d) { const m = new THREE.Mesh(new THREE.TorusGeometry(.08, .005, 4, 14, Math.PI), acm(0xd8d8e0)); m.position.set(d.hips * .85, d.hipY, d.hips * .45); m.rotation.set(0, .9, Math.PI); p.body.add(m); } },
  studbelt: { name: 'Studded Belt', ico: '🔩', build(p, d) { const r = d.waist * 1.12, y = d.waistY - .035, b = new THREE.Mesh(new THREE.TorusGeometry(r, .018, 5, 18), charMat({ color: 0x121214 })); b.position.y = y; b.rotation.x = Math.PI / 2; b.scale.set(1, .78, 1); p.body.add(b);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, s = new THREE.Mesh(new THREE.ConeGeometry(.008, .018, 4), acm(0xd8d8e0)); s.position.set(Math.sin(a) * r * 1.04, y, Math.cos(a) * r * .8); s.lookAt(0, y, 0); s.rotateX(-Math.PI / 2); p.body.add(s); } } },
  flannel: { name: 'Flannel Tied at the Waist', ico: '🧣', build(p, d) { const m = charMat({ map: ptex('flannel', g => { fill(g, '#b3121f'); g.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 0; i < 256; i += 32) { g.fillRect(i, 0, 12, 256); g.fillRect(0, i, 256, 12); } bakeCloth(g, 'leg'); }) });
    const t = new THREE.Mesh(new THREE.TorusGeometry(d.hips * 1.1, .03, 6, 18), m); t.position.y = d.hipY + .05; t.rotation.x = Math.PI / 2; t.scale.set(1, .76, 1); p.body.add(t);
    const back = new THREE.Mesh(new THREE.BoxGeometry(d.hips * 1.9, .26, .02), m); back.position.set(0, d.hipY - .09, -d.hips * .82); p.body.add(back); } },
};
const HEADWEAR = { headband: 'Headband', beanie: 'Beanie', cap: 'Cap / hat', bandana: 'Bandana', none: 'None' };
const EYEWEAR = { sunglasses: 'Sunglasses', y2k: 'Tiny Y2K Shades', goggles: 'Goggles', none: 'None' };
function defaultLook() {
  return { sex: 'm', build: 'athletic', skin: SKIN_TONES[3], face: 0, eyes: 0, brows: 0, mark: 'none', eyeCol: EYE_COLORS[0], hair: 'anime', hairC: 0x1c1616, hairMode: 'solid', hairC2: 0xfff4c4,
    headwear: 'headband', band: 0xd8343a, eyewear: 'none', top: 'tee', jacket: null, bottom: 'jeans', shoes: 'sneaker', acc: [], arch: 'underdog' };
}
// the clan emblem as a patch on the chest
const emblemTex = {};
function emblemBadge(p, clan, chestY = 1.37, sw = 1) {
  const tex = emblemTex[clan] || (emblemTex[clan] = canvasTex(128, 128, g => { g.fillStyle = CLANS[clan].color; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd76a'; g.stroke();
    g.font = '70px "Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(CLANS[clan].emblem, 64, 70); }));
  const m = new THREE.Mesh(new THREE.CircleGeometry(.045, 16), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  const D = bodyDims(p.L); m.position.set(-D.chest * .45, chestY + .06, D.chest * .74 + (p.L && p.L.jacket ? .04 : .016) + (D.fem ? D.bust * .9 : 0)); m.rotation.y = -.25;
  p.body.add(m);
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
const HEADWEAR_UNLOCK = { headband: 0, none: 0, beanie: 0, cap: 0, capf: 0, capb: 0, bandana: 0 }, EYEWEAR_UNLOCK = { none: 0, sunglasses: 0, y2k: 2, goggles: 3 };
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
  fire: { fits: ['punk', 'leather', 'streetracer'], hair: ['liberty', 'mohawk', 'mohawkfan', 'anime', 'sidecut', 'mullet'], col: [0xe02a2a, 0x1c1616, 0xfff4c4, 0xff7a1a], hw: ['bandana', 'none', 'headband'],
    names: ['Ember Fang', 'Scorch', 'Cinder Rex', 'Blaze Kid', 'Ash Viper', 'Red Kenta', 'Ignis', 'Spark Riku'], taunts: ["I'll burn right through your deck.", 'Hope you brought sunscreen.', 'Hot hands, cold heart.'] },
  water: { fits: ['skater', 'hacker', 'jersey'], hair: ['wolf', 'emo', 'longstraight', 'braids', 'bowl', 'ponytail'], col: [0x1a6aff, 0x16c8c8, 0x1c1616, 0x3a2418], hw: ['cap', 'beanie', 'none'],
    names: ['Tidecaller', 'Ripple', 'Mizu Sora', 'Undertow Jin', 'Riptide Mai', 'Splash', 'Kai Current', 'Rain'], taunts: ['Go with the flow... into defeat.', 'I can wait all day.', "You're already sinking."] },
  snow: { fits: ['goth', 'puffer', 'trench'], hair: ['emo', 'longstraight', 'ponytail', 'spacebuns', 'slick', 'pigtails'], col: [0xeeeef2, 0x1c1616, 0xfff4c4, 0x8a3aff], hw: ['beanie', 'none'],
    names: ['Frostclaw', 'Blizzard Bob', 'Hail Yuki', 'Rime', 'Glacier Rei', 'Snowdrift', 'Kuro Frost', 'Sleet'], taunts: ['Chill out. You already lost.', "I don't break. I freeze.", 'Cold cards, cold heart.'] },
  classic: { fits: ['tracksuit', 'gi'], hair: ['buzz', 'anime', 'ponytail', 'bowl', 'afro', 'locs', 'curlybun'], col: NAT_HAIR, hw: ['headband', 'headband', 'none'],
    names: ['Iron Fist Kenji', 'Tatsu', 'Rina Swift', 'Haru', 'Daichi', 'Kenji Waddell', 'Mika Steel', 'Sho'], taunts: ['Bow, then begin.', 'Pure skill. No tricks.', 'Show me your form.'] },
  sensei: { fits: ['leather'], hair: ['longstraight', 'slick', 'mullet'], col: [0x9a9aa0, 0xeeeef2], hw: ['none'], rocker: 1,
    names: ['Old Man Raiden', 'Silver Ken', 'Grizzled Goro', 'Auntie Neon'], taunts: ["I've been fighting since before you were born.", 'Kids these days...'] },
};
const ARCH_LIST = ['hothead', 'cool', 'showoff', 'goofball', 'assassin', 'hype', 'villain', 'underdog'];
function randomHat(kind) { const cap = kind ? kind === 'cap' : Math.random() < .5; return { style: pick(Object.keys(HAT_STYLES[cap ? 'cap' : 'beanie'])), wear: pick(['forward', 'backward', 'backward', 'sideways']), c1: pick(HAT_COLORS), c2: pick(HAT_COLORS), pattern: pick(['solid', 'solid', 'stripes', 'camo', 'checker', 'flames']), patch: pick(Object.keys(HAT_PATCHES)) }; }
function randomFighter(dojo) {
  const st = DOJO_STYLE[dojo] || DOJO_STYLE[pick(['fire', 'water', 'snow', 'classic'])], fit = pick(st.fits), o = OUTFITS.find(x => x.id === fit);
  const sex = Math.random() < .5 ? 'm' : 'f', cut = pick(st.hair);
  const L = { ...defaultLook(), sex, build: pick(Object.keys(BUILDS)), skin: pick(SKIN_TONES), face: Math.floor(Math.random() * 3), eyes: Math.floor(Math.random() * 3), brows: Math.floor(Math.random() * 3),
    mark: pick(['none', 'none', 'freckles', 'beauty', 'scar']), eyeCol: pick(EYE_COLORS), hair: cut, hairC: pick(st.col), hairMode: pick(['solid', 'solid', 'twotone', 'frosted', 'dyed']), hairC2: pick([0xfff4c4, 0xff3aa8, 0x1a6aff, 0xe02a2a]),
    headwear: pick(st.hw), hat: randomHat(), arch: pick(ARCH_LIST), band: pick(OPP_BANDS), eyewear: pick(['none', 'none', 'sunglasses', 'y2k']), ...o.pieces, acc: o.pieces.acc.slice() };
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

// ---------- celebrations, loser reactions and the legendary pose ----------
Object.assign(ACT_DUR, { backflip: 1.5, dance: 2.6, kata: 2.6, shrug: 2, flex: 2.2, spinpose: 2.2, crane: 2.4, legend: 2.6 });
Object.assign(ACTIONS, {
  backflip(P, u) { if (u < .2) { P.sq = 1 - .25 * sm(0, .2, u); P.aL[2] = -.6; P.aR[2] = .6; } else if (u < .75) { const k = (u - .2) / .55; P.y = Math.sin(k * Math.PI) * 1.4; P.lean = -k * Math.PI * 2; P.sq = 1.1; P.aL[2] = -2.4; P.aR[2] = 2.4; P.lL = [-1.2, 1.6]; P.lR = [-1.2, 1.6]; } else { P.sq = u < .82 ? .78 : 1; P.aL[2] = -2.6; P.aR[2] = 2.6; } },
  dance(P, u, a) { const t = a.t * 7; P.x = Math.sin(t * .5) * .3; P.tilt = Math.sin(t) * .15; P.y = Math.abs(Math.sin(t)) * .12; P.aL = [0, 0, -1.4 - Math.sin(t) * .8, -.5]; P.aR = [0, 0, 1.4 - Math.sin(t) * .8, .5]; P.lL = [-.4 * Math.max(0, Math.sin(t)), .6 * Math.max(0, Math.sin(t))]; P.lR = [-.4 * Math.max(0, -Math.sin(t)), .6 * Math.max(0, -Math.sin(t))]; P.hz = Math.sin(t) * .25; },
  kata(P, u) { const s = Math.floor(u * 5), k = Math.sin((u * 5 % 1) * Math.PI);
    if (s === 0) { P.aR = [-1.6 * k, 0, .1, 0]; P.lean = .2 * k; } else if (s === 1) { P.aL = [-1.6 * k, 0, -.1, 0]; P.lean = .2 * k; }
    else if (s === 2) { P.lR = [-1.5 * k, 0]; P.y = .2 * k; P.lean = -.3 * k; P.aL[2] = -1.3; P.aR[2] = 1.3; } else if (s === 3) { P.aL = [-.5, 0, -2.5 * k, 0]; P.aR = [-.5, 0, 2.5 * k, 0]; P.sq = 1 + .05 * k; }
    else { P.lean = .5 * k; P.hx = .3 * k; P.aL = [-.4 * k, 0, -.1, -.8 * k]; P.aR = [-.4 * k, 0, .1, .8 * k]; } },
  shrug(P, u, a) { const k = sm(0, .2, u) * (1 - sm(.85, 1, u)); P.aL = [-.6 * k, 0, -.9 * k, 1.6 * k]; P.aR = [-.6 * k, 0, .9 * k, 1.6 * k]; P.hz = .25 * k; P.y = .06 * Math.abs(Math.sin(a.t * 5)) * k; },
  flex(P, u, a) { const k = sm(0, .2, u), pulse = Math.max(0, Math.sin(a.t * 6)); P.aL = [0, 0, -1.5 * k, -2.2 * k]; P.aR = [0, 0, 1.5 * k, 2.2 * k]; P.sq = 1 + .04 * pulse * k; P.lean = -.1 * k; },
  spinpose(P, u) { if (u < .6) { const k = u / .6; P.rotY = k * Math.PI * 6; P.y = Math.sin(k * Math.PI) * .7; P.aL[2] = -1.4; P.aR[2] = 1.4; } else { const k = sm(.6, .75, u); P.aL = [0, 0, -2.7 * k, 0]; P.aR = [-1.2 * k, 0, .3, 1.2 * k]; P.lean = -.12 * k; P.sq = 1 + .05 * k; } },
  crane(P, u, a) { const k = sm(0, .25, u); P.lR = [-1.3 * k, 1.2 * k]; P.aL = [0, 0, -2.2 * k, -.4]; P.aR = [0, 0, 2.2 * k, .4]; P.y = .05 * k; P.tilt = Math.sin(a.t * 2) * .04; },
  legend(P, u, a) { const k = sm(0, .3, u); P.y = .35 * k + Math.sin(a.t * 3) * .05; P.aL = [0, 0, -2.6 * k, 0]; P.aR = [0, 0, 2.6 * k, 0]; P.lean = -.15 * k; P.sq = 1 + .05 * k; },
});
function celebrate(p, isPlayer, legendEl) {
  if (legendEl) {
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
  if (id === 'random' || !owned.includes(id)) id = pick(isPlayer ? owned : CELEBS.map(c => c.id));
  pAct(p, id); setFace(p, id === 'shrug' ? 'smug' : 'happy', 3);
  if (id === 'spinpose') schedule(1.3, () => emit('confetti', V(pX(p), 2, 0), 80, { up: 4 }));
}
function loserReact(p) {
  const r = pick(['sit', 'fall', 'stomp']);
  pAct(p, r, r === 'fall' ? { dir: p === playerPeng ? -1 : 1, dur: 99 } : r === 'stomp' ? { dur: 2.2 } : {});
  setFace(p, r === 'stomp' ? 'angry' : 'sad', 6);
}
// the player's fighter (from the character creator) with their headband colour and clan emblem
function playerLook() {
  return { ...defaultLook(), ...(S.look || {}), stance: S.cust.stance || 'basic', band: (BAND_COLORS.find(b => b.id === S.cust.band) || BAND_COLORS[0]).c, emblem: S.clan };
}

// the two fighters
const playerPeng = makePenguin();
const oppPeng = makePenguin();
playerPeng.rotY = .5;
oppPeng.rotY = -.5;
setBelt(playerPeng, S.belt);
setLook(playerPeng, playerLook());
