
// ---------- card art: woodblock-print scenes (no fighters), with a big brush kanji behind each move ----------
const CW = 320, CH = 448;
const INK = '#1d1712', PAPER = '#efe2c4', VERM = '#c8341e', PRUS = '#1f3f74';
const PAL = {
  fire: { sky: ['#d9673a', '#f0cfa0'], deep: '#8e1c14', mid: '#c8341e', light: '#ef8a2a', pale: '#f6c25a', ink: INK, kanji: '#7a1a10' },
  water: { sky: ['#7fa6c4', '#efe2c4'], deep: PRUS, mid: '#2f6a9e', light: '#7fb0cf', pale: '#f4efe2', ink: INK, kanji: '#173058' },
  snow: { sky: ['#8ea4c4', '#f1efe8'], deep: '#33476b', mid: '#6f8cb4', light: '#c9d6e4', pale: '#fbfbf7', ink: INK, kanji: '#2a3a58' },
};
const KANJI = { fire: ['PUNCH', 'GRIND', 'RISE', 'DOOM', 'DROP', 'PHOENIX', 'SCREAM'], water: ['PALM', 'BLAST', 'SURF', 'FLOOD', 'DROP', 'DRAGON', 'SCREAM'], snow: ['THROW', 'RAM', 'AVALANCHE', 'ICICLE', 'DROP', 'ZERO', 'SCREAM'] }; // big brush words behind each card
const SEAL = { fire: 'F', water: 'W', snow: 'S' };
const JFONT = '"Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif JP","Noto Serif CJK JP","MS Mincho",serif';
const mkCanvas = (w = CW, h = CH) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const path = (g, pts, close = true) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); if (close) g.closePath(); };

// ---------- paper, gold leaf, mist bands, brush kanji, seal ----------
function paper(g, P) {
  g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH);
  const gr = g.createLinearGradient(0, 0, 0, 260); gr.addColorStop(0, P.sky[0]); gr.addColorStop(1, 'rgba(239,226,196,0)'); // bokashi sky
  g.fillStyle = gr; g.fillRect(0, 0, CW, 260);
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(90,60,30,${rnd(.02, .06)})`; g.lineWidth = 1; g.beginPath(); const x = rnd(0, CW), y = rnd(0, CH); g.moveTo(x, y); g.lineTo(x + rnd(-14, 14), y + rnd(-4, 4)); g.stroke(); }
}
function goldLeaf(g, y1 = 250) {
  for (let y = 0; y < y1; y += 36) for (let x = -10; x < CW; x += 36) {
    const k = rnd(-.08, .08), a = 1 - Math.max(0, (y - y1 * .55) / (y1 * .45));
    const gr = g.createLinearGradient(x, y, x + 36, y + 36); gr.addColorStop(0, `hsl(44,78%,${62 + k * 100}%)`); gr.addColorStop(1, `hsl(40,70%,${48 + k * 100}%)`);
    g.globalAlpha = a * .92; g.fillStyle = gr; g.fillRect(x + (y / 36 % 2) * 18, y, 37, 37);
    g.strokeStyle = 'rgba(120,80,10,.35)'; g.lineWidth = 1; g.strokeRect(x + (y / 36 % 2) * 18 + .5, y + .5, 36, 36);
  }
  g.globalAlpha = 1;
}
function kasumi(g, y, col, x0 = -20, x1 = 220, h = 22) { g.fillStyle = col; rr(g, x0, y, x1 - x0, h, h / 2); g.fill(); rr(g, x0 + 90, y + h * .7, x1 - x0, h * .9, h / 2); g.fill(); }
function brushKanji(text, col) { // one big English brush word, fitted to the card and slanted
  const c = mkCanvas(), g = c.getContext('2d');
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fz = 130; g.font = `900 ${fz}px "Mochiy Pop One","Arial Black",Impact,sans-serif`;
  while (g.measureText(text).width > CW * 1.05 && fz > 40) { fz -= 4; g.font = `900 ${fz}px "Mochiy Pop One","Arial Black",Impact,sans-serif`; }
  g.save(); g.translate(CW / 2, CH * .4); g.rotate(-.2); for (let k = 0; k < 3; k++) g.fillText(text, rnd(-2, 2), rnd(-2, 2)); g.restore();
  g.globalCompositeOperation = 'destination-out'; // dry-brush streaks
  for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(0,0,0,${rnd(.3, .9)})`; g.lineWidth = rnd(.6, 2.2); g.beginPath(); const y = rnd(0, CH), x = rnd(0, CW); g.moveTo(x, y); g.lineTo(x + rnd(20, 90), y + rnd(-14, 14)); g.stroke(); }
  return c;
}
function seal(g, el) {
  const x = CW - 58, y = CH - 150;
  g.save(); g.translate(x, y); g.rotate(-.04);
  g.fillStyle = VERM; rr(g, 0, 0, 34, 34, 4); g.fill();
  g.fillStyle = '#f6ead0'; g.font = '900 24px "Arial Black",Impact,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SEAL[el], 17, 19);
  g.restore();
}
function woodgrain(g) { for (let y = 0; y < CH; y += rnd(3, 7)) { g.strokeStyle = `rgba(80,50,20,${rnd(.02, .05)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(100, y + rnd(-3, 3), 220, y + rnd(-3, 3), CW, y + rnd(-2, 2)); g.stroke(); } }
function toInk(c) { // common cards are simple ink: everything becomes sumi tones on paper
  const g = c.getContext('2d'), d = g.getImageData(0, 0, CW, CH), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const L = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255, t = Math.pow(clamp((1 - L) * 1.25 - .05, 0, 1), .9);
    a[i] = 239 + (29 - 239) * t; a[i + 1] = 226 + (23 - 226) * t; a[i + 2] = 196 + (18 - 196) * t;
  }
  g.putImageData(d, 0, 0);
}

// ---------- motifs ----------
function sunDisc(g, x, y, r, col = VERM) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function mountain(g, x, by, w, h, col, snowCol) {
  const shape = () => { g.beginPath(); g.moveTo(x - w / 2, by); g.quadraticCurveTo(x - w * .16, by - h * .5, x - w * .07, by - h); g.lineTo(x + w * .07, by - h); g.quadraticCurveTo(x + w * .16, by - h * .5, x + w / 2, by); g.closePath(); };
  shape(); g.fillStyle = col; g.fill();
  if (snowCol) { g.save(); shape(); g.clip(); g.fillStyle = snowCol; g.beginPath(); g.moveTo(x - w / 2, by - h * 1.1);
    const cy = by - h * .62; for (let i = 0; i <= 10; i++) g.lineTo(x - w * .3 + i * w * .06, cy + (i % 2 ? h * .1 : 0) + rnd(-4, 4));
    g.lineTo(x + w / 2, by - h * 1.1); g.fill(); g.restore(); }
}
function tongue(g, x, y, len, ang, w, col, curl = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(-w, 0);
  g.bezierCurveTo(-w * 1.1, -len * .45, w * 1.4 * curl, -len * .62, w * .9 * curl, -len);
  g.bezierCurveTo(w * .1, -len * .7, w * 1.3, -len * .35, w, 0); g.closePath(); g.fill(); g.restore();
}
function flameHalo(g, cx, cy, R, P) {
  for (const [k, col] of [[1.18, P.deep], [1, P.mid], [.82, P.light]]) for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; tongue(g, cx + Math.sin(a) * R * .55 * k, cy - Math.cos(a) * R * .55 * k, R * .62 * k, a, R * .12 * k, col, i % 2 ? 1 : -1); }
}
function cloud(g, x, y, s, col, line = 'rgba(0,0,0,.25)') { // a scrolling ukiyo-e cloud
  g.fillStyle = col; g.strokeStyle = line; g.lineWidth = 2;
  for (const [dx, dy, r] of [[0, 0, 16], [20, -8, 20], [44, -2, 15], [62, 4, 11], [-16, 6, 11]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); g.fill(); g.stroke(); }
  g.beginPath(); for (let a = 0; a < 9; a += .3) g.lineTo(x + 20 * s + Math.cos(a) * a * 1.6 * s, y - 8 * s + Math.sin(a) * a * 1.6 * s); g.stroke();
}
function greatWave(g, P, ox = 0, oy = 0, s = 1) {
  g.save(); g.translate(ox, oy); g.scale(s, s);
  const body = () => { g.beginPath(); g.moveTo(340, 380); g.bezierCurveTo(310, 250, 270, 120, 170, 70); g.bezierCurveTo(100, 38, 26, 86, 46, 150); g.bezierCurveTo(56, 184, 112, 178, 106, 142);
    g.bezierCurveTo(102, 118, 146, 126, 156, 170); g.bezierCurveTo(170, 236, 120, 310, 30, 380); g.closePath(); };
  body(); g.fillStyle = P.deep; g.fill();
  g.save(); body(); g.clip(); g.strokeStyle = P.light; g.lineWidth = 3;
  for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(340 - i * 4, 380); g.bezierCurveTo(300 - i * 9, 250, 260 - i * 10, 130 + i * 6, 170 - i * 4, 76 + i * 7); g.stroke(); }
  g.restore();
  // foam crest with claw fingers
  g.strokeStyle = P.pale; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(250, 112); g.bezierCurveTo(200, 72, 110, 40, 60, 90); g.stroke();
  g.fillStyle = P.pale;
  for (let i = 0; i < 16; i++) { const t = i / 15, x = 250 - t * 200, y = 108 - Math.sin(t * Math.PI) * 44 + t * 12;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x - 6 + k * 5, y + 10 + k * 2, 3, 9, -.6, 0, Math.PI * 2); g.fill(); } }
  for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd(30, 260), rnd(20, 110), rnd(1.5, 4), 0, Math.PI * 2); g.fill(); } // spray
  g.restore();
}
function waves(g, y, P, n = 5, h = 40) {
  for (let row = 0; row < 3; row++) for (let i = -1; i < n + 1; i++) {
    const x = i * (CW / n) + (row % 2) * 30, yy = y + row * h * .55, w = CW / n * 1.3;
    g.fillStyle = row === 2 ? P.deep : row === 1 ? P.mid : P.light; g.beginPath(); g.moveTo(x - w / 2, yy + h); g.quadraticCurveTo(x - w * .2, yy - h * .2, x + w * .2, yy); g.quadraticCurveTo(x + w * .1, yy + h * .3, x + w / 2, yy + h); g.fill();
    g.strokeStyle = P.pale; g.lineWidth = 3; g.beginPath(); g.moveTo(x - w * .25, yy + h * .05); g.quadraticCurveTo(x, yy - h * .25, x + w * .22, yy + h * .02); g.stroke();
  }
}
// dragons and sea serpents: a scaly body along a path, with spines, claws and a horned head
function serpent(g, pts, w, P, { head = true, fins = false, spines = '#f6c25a' } = {}) {
  const S = []; for (let i = 0; i < pts.length - 1; i++) for (let t = 0; t < 1; t += .05) { const a = pts[i], b = pts[i + 1], m = pts[Math.min(i + 2, pts.length - 1)];
    S.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  const sm = S.map((p, i) => { const q = S[Math.max(0, i - 2)], r = S[Math.min(S.length - 1, i + 2)]; return [(q[0] + p[0] + r[0]) / 3, (q[1] + p[1] + r[1]) / 3]; });
  const wAt = i => w * (.55 + .45 * Math.sin(Math.min(1, i / sm.length * 1.25) * Math.PI * .9 + .25)) * (1 - i / sm.length * .55);
  for (let i = sm.length - 1; i >= 0; i--) { g.fillStyle = INK; g.beginPath(); g.arc(sm[i][0], sm[i][1], wAt(i) + 2, 0, Math.PI * 2); g.fill(); }
  for (let i = sm.length - 1; i >= 0; i--) { g.fillStyle = P.mid; g.beginPath(); g.arc(sm[i][0], sm[i][1], wAt(i), 0, Math.PI * 2); g.fill(); }
  for (let i = 2; i < sm.length - 2; i += 2) { // scales and spines
    const [x, y] = sm[i], [x2, y2] = sm[i + 1], a = Math.atan2(y2 - y, x2 - x), r = wAt(i);
    g.strokeStyle = P.light; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * .7, a + 1.1, a + 2.1); g.stroke();
    g.fillStyle = P.pale; g.beginPath(); g.arc(x - Math.sin(a) * r * .45, y + Math.cos(a) * r * .45, r * .22, 0, Math.PI * 2); g.fill();
    if (i % 4 === 0) { g.fillStyle = spines; const nx = Math.sin(a), ny = -Math.cos(a); path(g, [[x + nx * r * .8 - Math.cos(a) * 5, y + ny * r * .8 - Math.sin(a) * 5], [x + nx * (r + 14) + Math.cos(a) * 4, y + ny * (r + 14) + Math.sin(a) * 4], [x + nx * r * .8 + Math.cos(a) * 7, y + ny * r * .8 + Math.sin(a) * 7]]); g.fill(); }
    if (fins && i % 10 === 4) { g.fillStyle = P.light; const nx = -Math.sin(a), ny = Math.cos(a); path(g, [[x, y], [x + nx * (r + 22) - Math.cos(a) * 12, y + ny * (r + 22) - Math.sin(a) * 12], [x + nx * (r + 8) + Math.cos(a) * 10, y + ny * (r + 8) + Math.sin(a) * 10]]); g.fill(); }
    if (!fins && (i === 14 || i === 34)) { // claws
      const nx = -Math.sin(a), ny = Math.cos(a), cx = x + nx * (r + 12), cy = y + ny * (r + 12);
      g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(cx, cy); g.stroke(); g.strokeStyle = P.mid; g.lineWidth = 4; g.stroke();
      g.strokeStyle = P.pale; g.lineWidth = 2.5; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + nx * 8 + k * 6, cy + ny * 8 - k * 6, cx + nx * 4 + k * 10, cy + ny * 12); g.stroke(); }
    }
  }
  if (!head) return;
  const [hx, hy] = sm[0], [nx2, ny2] = sm[3], a = Math.atan2(hy - ny2, hx - nx2), r = w * 1.05;
  g.save(); g.translate(hx, hy); g.rotate(a);
  g.fillStyle = INK; ell(g, 6, 0, r * 1.25 + 2, r * .82 + 2); g.fillStyle = P.mid; ell(g, 6, 0, r * 1.25, r * .82);
  g.fillStyle = P.mid; path(g, [[10, 2], [r * 2.2, 6], [r * 2.1, 16], [10, 18]]); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); // jaw
  g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) path(g, [[r * (.9 + k * .3), 6], [r * (1.0 + k * .3), 12], [r * (1.1 + k * .3), 6]]); g.fill();
  g.fillStyle = '#ffd23a'; ell(g, r * .7, -r * .32, r * .24, r * .18); g.fillStyle = INK; ell(g, r * .74, -r * .32, r * .08, r * .14);
  g.strokeStyle = P.pale; g.lineWidth = 4; g.lineCap = 'round'; // horns and whiskers
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-r * .2, -r * .5); g.quadraticCurveTo(-r * 1.1, -r * (1.2 + k * .2), -r * 1.8, -r * (.9 + k * .3)); g.stroke(); }
  g.strokeStyle = P.light; g.lineWidth = 2;
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(r * 1.6, k * 4); g.bezierCurveTo(r * 2.4, k * r * 1.2, r * 1.2, k * r * 1.8, r * 2.6, k * r * 2.4); g.stroke(); }
  g.fillStyle = P.pale; for (let k = 0; k < 5; k++) tongue(g, -r * .6, -r * .2 + k * 4, r * .9, -1.9 - k * .25, 5, P.pale);
  g.restore();
}
function phoenix(g, x, y, s, P) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 5; i++) { // tail plumes
    const a = .3 + i * .22; g.strokeStyle = [P.deep, P.mid, P.light, P.mid, P.deep][i]; g.lineWidth = 12; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(Math.cos(a) * -40, 90, Math.cos(a) * 120 - 60, 150 + i * 10, Math.cos(a) * 160 - 80, 120 + i * 24); g.stroke();
    g.fillStyle = P.pale; ell(g, Math.cos(a) * 160 - 80, 120 + i * 24, 10, 7); g.fillStyle = INK; ell(g, Math.cos(a) * 160 - 80, 120 + i * 24, 4, 4);
  }
  for (const sd of [-1, 1]) for (let i = 0; i < 7; i++) { // spread wings of layered feathers
    const a = -2.6 + i * .2; g.save(); g.scale(sd, 1); g.rotate(a + Math.PI / 2);
    g.fillStyle = i % 2 ? P.mid : P.light; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -60 - i * 4, 14 - i, 62 + i * 4, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore();
  }
  g.fillStyle = P.mid; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, 10, 22, 34, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = P.light; g.beginPath(); g.ellipse(0, -34, 14, 16, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = P.pale; path(g, [[8, -36], [30, -30], [8, -28]]); g.fill(); g.stroke();
  g.fillStyle = INK; ell(g, 4, -38, 3, 3);
  for (let k = 0; k < 3; k++) tongue(g, -4 + k * 4, -46, 26, -.3 + k * .3, 4, P.pale);
  g.restore();
}
function koi(g, x, y, s, ang, body, spot) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 2.5;
  g.fillStyle = body; path(g, [[-48, 0], [-78, -22], [-70, 0], [-78, 22]]); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 0, 52, 22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = spot; ell(g, -6, -6, 16, 10); ell(g, 22, 4, 9, 7);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; for (let i = -30; i < 30; i += 9) { g.beginPath(); g.arc(i, 0, 9, -1, 1); g.stroke(); }
  g.fillStyle = '#fff'; ell(g, 36, -6, 5, 5); g.fillStyle = INK; ell(g, 37, -6, 2.5, 2.5);
  g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(48, 6); g.quadraticCurveTo(62, 14, 58, 26); g.stroke();
  g.fillStyle = body; g.strokeStyle = INK; path(g, [[0, 18], [-14, 36], [12, 20]]); g.fill(); g.stroke();
  g.restore();
}
function crane(g, x, y, s, flip = 1) {
  g.save(); g.translate(x, y); g.scale(s * flip, s); g.strokeStyle = INK; g.lineWidth = 2;
  for (const [a, k] of [[-2.6, 1], [-.5, .9]]) { // wings
    g.save(); g.rotate(a); g.fillStyle = '#fbfaf4'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(50 * k, -40, 110 * k, -6); g.lineTo(0, 14); g.fill(); g.stroke();
    g.fillStyle = INK; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(70 * k + i * 9 * k, -8 + i * 2, 6, 16, .8, 0, Math.PI * 2); g.fill(); } g.restore();
  }
  g.fillStyle = '#fbfaf4'; g.beginPath(); g.ellipse(0, 0, 34, 16, -.2, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(26, -8); g.quadraticCurveTo(56, -20, 70, -46); g.stroke();
  g.fillStyle = '#fbfaf4'; ell(g, 74, -50, 8, 7); g.fillStyle = VERM; ell(g, 74, -55, 5, 3);
  g.strokeStyle = '#3a3a2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(80, -50); g.lineTo(104, -44); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 2; for (const k of [0, 6]) { g.beginPath(); g.moveTo(-20, 8); g.lineTo(-70, 20 + k); g.stroke(); }
  g.restore();
}
function wolf(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 3;
  path(g, [[-50, 60], [-56, 10], [-40, -30], [-20, -60], [-6, -96], [8, -128], [20, -150], [26, -132], [34, -144], [36, -122], [52, -112], [40, -100], [30, -96], [24, -70], [34, -30], [46, 20], [40, 60], [20, 60], [14, 20], [-6, 30], [-20, 60]]);
  g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-30 + i * 6, -20 + i * 6); g.lineTo(-24 + i * 6, -6 + i * 6); g.stroke(); }
  g.fillStyle = '#ffe680'; ell(g, 24, -126, 3, 2);
  g.fillStyle = col; g.beginPath(); g.moveTo(-50, 50); g.quadraticCurveTo(-100, 40, -96, 0); g.quadraticCurveTo(-80, 34, -44, 30); g.fill(); g.stroke();
  g.restore();
}
function oni(g, x, y, s, P) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 4;
  for (const k of [-1, 1]) { g.fillStyle = '#f2ead2'; path(g, [[k * 34, -48], [k * 64, -110], [k * 52, -46]]); g.fill(); g.stroke(); }
  g.fillStyle = P.mid; g.beginPath(); g.moveTo(-62, -40); g.quadraticCurveTo(-76, 40, -40, 78); g.quadraticCurveTo(0, 100, 40, 78); g.quadraticCurveTo(76, 40, 62, -40); g.quadraticCurveTo(0, -78, -62, -40); g.fill(); g.stroke();
  g.fillStyle = INK; for (const k of [-1, 1]) { path(g, [[k * 10, -30], [k * 52, -48], [k * 50, -30]]); g.fill(); }
  for (const k of [-1, 1]) { g.fillStyle = '#ffd23a'; g.beginPath(); g.ellipse(k * 26, -12, 15, 10, k * .3, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = INK; ell(g, k * 26, -12, 4, 7); }
  g.fillStyle = P.deep; path(g, [[-10, 2], [0, 22], [10, 2]]); g.fill();
  g.fillStyle = INK; g.beginPath(); g.moveTo(-36, 40); g.quadraticCurveTo(0, 24, 36, 40); g.quadraticCurveTo(0, 74, -36, 40); g.fill();
  g.fillStyle = '#fff'; for (const k of [-1, 1]) { path(g, [[k * 30, 38], [k * 24, 60], [k * 20, 36]]); g.fill(); path(g, [[k * 14, 56], [k * 10, 40], [k * 6, 58]]); g.fill(); }
  g.strokeStyle = P.deep; g.lineWidth = 3; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 50, 10); g.quadraticCurveTo(k * 42, 30, k * 54, 50); g.stroke(); }
  g.restore();
}
function torii(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 2;
  for (const k of [-1, 1]) { g.fillRect(k * 40 - 6, -110, 12, 110); g.strokeRect(k * 40 - 6, -110, 12, 110); }
  g.fillRect(-56, -92, 112, 9); g.beginPath(); g.moveTo(-74, -122); g.quadraticCurveTo(0, -110, 74, -122); g.lineTo(70, -110); g.quadraticCurveTo(0, -100, -70, -110); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.fillRect(-66, -112, 132, 5);
  g.restore();
}
function pagoda(g, x, y, s, P, snowy) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const w = 70 - i * 12, yy = -i * 34;
    g.fillStyle = P.deep; g.fillRect(-w * .45, yy - 26, w * .9, 26); g.strokeRect(-w * .45, yy - 26, w * .9, 26);
    g.fillStyle = '#f6c25a'; for (let k = -1; k <= 1; k++) g.fillRect(k * w * .22 - 3, yy - 20, 6, 12);
    g.fillStyle = INK; g.beginPath(); g.moveTo(-w - 8, yy - 22); g.quadraticCurveTo(0, yy - 40, w + 8, yy - 22); g.lineTo(w - 4, yy - 30); g.quadraticCurveTo(0, yy - 44, -w + 4, yy - 30); g.closePath(); g.fill();
    if (snowy) { g.fillStyle = P.pale; g.beginPath(); g.moveTo(-w - 4, yy - 26); g.quadraticCurveTo(0, yy - 46, w + 4, yy - 26); g.quadraticCurveTo(0, yy - 38, -w - 4, yy - 26); g.fill(); }
  }
  g.strokeStyle = '#c9a040'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -136); g.lineTo(0, -176); g.stroke();
  g.restore();
}
function pine(g, x, y, s, col, snowCol) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = '#3a2614'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-10, -50, 6, -110); g.stroke();
  for (const [dx, dy, w] of [[-24, -40, 34], [20, -62, 30], [-14, -86, 26], [10, -108, 20]]) { g.fillStyle = col; ell(g, dx, dy, w, 9); if (snowCol) { g.fillStyle = snowCol; ell(g, dx, dy - 5, w * .9, 5); } }
  g.restore();
}
function blossom(g, x, y, r, col = '#f3a6b8') {
  g.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ell(g, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .5, r * .5); }
  g.fillStyle = '#c8341e'; ell(g, x, y, r * .2, r * .2);
}
function rainLines(g, n, ang = .25, col = 'rgba(30,40,60,.55)') { g.strokeStyle = col; g.lineWidth = 1.4; for (let i = 0; i < n; i++) { const x = rnd(-40, CW), y = rnd(-20, CH); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang) * 60, y + 60); g.stroke(); } }
function snowDots(g, n, col = '#ffffff') { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(rnd(0, CW), rnd(0, CH - 90), rnd(1.5, 4.5), 0, Math.PI * 2); g.fill(); } }
function embers(g, n, P) { for (let i = 0; i < n; i++) { g.fillStyle = pick([P.light, P.pale, P.mid]); g.beginPath(); g.arc(rnd(10, CW - 10), rnd(10, CH - 100), rnd(1.5, 4), 0, Math.PI * 2); g.fill(); } }
function whirl(g, x, y, R, P) {
  for (let k = 0; k < 4; k++) { g.strokeStyle = [P.deep, P.mid, P.light, P.pale][k]; g.lineWidth = 10 - k * 2; g.beginPath();
    for (let a = 0; a < 14; a += .12) { const r = R * (1 - a / 14), aa = a + k * 1.5; g.lineTo(x + Math.cos(aa) * r, y + Math.sin(aa) * r * .45); } g.stroke(); }
}
function icicle(g, x, y, len, w) { // (also used for the frozen card overlay)
  const gr = g.createLinearGradient(x, y, x, y + len); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#9fdcff');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x, y + len); g.lineTo(x + w / 2, y); g.fill();
}

// ---------- the 18 scenes: [English name, kanji, draw] ----------
const SCENES = {
  fire: [
    ['Flame Punch', (g, P) => { sunDisc(g, 160, 200, 104); flameHalo(g, 160, 205, 150, P); oni(g, 160, 210, 1.05, P); kasumi(g, 300, 'rgba(239,226,196,.9)', -30, 170); embers(g, 24, P); }],
    ['Lava Stomp', (g, P) => { cloud(g, 40, 70, 1.2, P.pale); cloud(g, 210, 110, .9, P.pale);
      for (let i = 0; i < 12; i++) tongue(g, 160 + rnd(-30, 30), 170, rnd(60, 130), rnd(-.6, .6), rnd(8, 14), pick([P.mid, P.light, P.pale]));
      mountain(g, 160, 360, 330, 190, P.deep); g.fillStyle = '#3a120c'; path(g, [[125, 178], [195, 178], [205, 190], [115, 190]]); g.fill();
      g.strokeStyle = P.light; g.lineWidth = 6; g.lineCap = 'round'; for (const [x0, d] of [[140, -1], [180, 1], [160, .3]]) { g.beginPath(); g.moveTo(x0, 190); g.bezierCurveTo(x0 + d * 30, 240, x0 + d * 10, 290, x0 + d * 60, 350); g.stroke(); }
      waves(g, 330, { ...P, light: P.mid, mid: P.deep, deep: '#4a0e08', pale: P.light }, 4, 30); embers(g, 30, P); }],
    ['Fire Tornado', (g, P) => { sunDisc(g, 250, 90, 40, P.pale);
      for (let i = 0; i < 40; i++) { const t = i / 40, a = t * 18, r = 26 + t * 90, y = 350 - t * 300; tongue(g, 160 + Math.cos(a) * r * .9, y, 40 + t * 40, Math.cos(a) * .9, 9 + t * 6, [P.deep, P.mid, P.light, P.pale][i % 4]); }
      cloud(g, 20, 120, 1, P.pale); cloud(g, 220, 300, .8, P.pale); kasumi(g, 330, 'rgba(239,226,196,.92)', -30, 200); embers(g, 20, P); }],
    ['Blazing Kick', (g, P) => { sunDisc(g, 210, 130, 80);
      serpent(g, [[90, 110], [180, 150], [250, 230], [170, 290], [70, 250], [60, 330], [160, 360], [280, 330]], 22, P);
      for (let i = 0; i < 14; i++) tongue(g, rnd(30, 290), rnd(300, 360), rnd(30, 60), rnd(-.4, .4), 8, pick([P.mid, P.light])); embers(g, 22, P); }],
    ['Volcano Leap', (g, P) => { sunDisc(g, 160, 250, 128); mountain(g, 160, 360, 360, 150, INK); for (let i = 0; i < 9; i++) tongue(g, 160 + rnd(-24, 24), 214, rnd(40, 80), rnd(-.5, .5), 8, pick([P.mid, P.light]));
      phoenix(g, 110, 120, .42, P); kasumi(g, 290, 'rgba(239,226,196,.9)', 150, 360); embers(g, 26, P); }],
    ['Phoenix Inferno', (g, P) => { sunDisc(g, 160, 170, 120, P.light); flameHalo(g, 160, 170, 170, P); phoenix(g, 160, 170, .95, { ...P, mid: P.mid, light: P.pale }); embers(g, 40, P); }],
  ],
  water: [
    ['Tidal Wave', (g, P) => { mountain(g, 200, 330, 120, 70, P.mid, '#fbfbf7'); greatWave(g, P, -10, -20, 1); waves(g, 300, P, 4, 36); }],
    ['Water Cannon', (g, P) => { mountain(g, 60, 360, 160, 260, '#2a3a4a'); mountain(g, 270, 360, 160, 240, '#2a3a4a');
      g.fillStyle = P.light; g.fillRect(118, 0, 84, 360); g.strokeStyle = P.pale; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = 122 + i * 6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + rnd(-4, 4), 360); g.stroke(); }
      koi(g, 165, 190, 1.05, -1.25, '#e8743a', '#fbfbf7'); waves(g, 320, P, 4, 32);
      g.fillStyle = P.pale; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(rnd(100, 230), rnd(290, 330), rnd(2, 6), 0, Math.PI * 2); g.fill(); } }],
    ['Whirlpool Spin', (g, P) => { g.fillStyle = P.mid; g.fillRect(0, 160, CW, 260); whirl(g, 160, 260, 150, P); whirl(g, 60, 190, 50, P);
      mountain(g, 280, 190, 100, 40, '#3a3a2a'); kasumi(g, 130, 'rgba(239,226,196,.92)', -20, 160); kasumi(g, 330, 'rgba(239,226,196,.9)', 160, 360); }],
    ['Geyser Launch', (g, P) => { g.fillStyle = P.light; g.beginPath(); g.moveTo(130, 360); g.quadraticCurveTo(110, 120, 160, 40); g.quadraticCurveTo(210, 120, 190, 360); g.fill();
      g.fillStyle = P.pale; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(160 + rnd(-60, 60), rnd(30, 130), rnd(2, 6), 0, Math.PI * 2); g.fill(); }
      serpent(g, [[230, 120], [250, 200], [190, 250], [110, 230], [70, 300], [120, 350]], 18, P, { fins: true, spines: P.pale }); waves(g, 310, P, 5, 34); }],
    ['Rain Dance', (g, P) => { g.fillStyle = 'rgba(40,60,90,.25)'; g.fillRect(0, 0, CW, 360); torii(g, 160, 300, 1.25, VERM);
      g.fillStyle = P.light; g.fillRect(0, 300, CW, 60); g.save(); g.globalAlpha = .35; g.scale(1, -1); torii(g, 160, -300, 1.25, VERM); g.restore();
      for (const x of [60, 260]) { g.fillStyle = '#f6c25a'; rr(g, x - 10, 230, 20, 30, 8); g.fill(); g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fillRect(x - 2, 260, 4, 40); }
      rainLines(g, 140); }],
    ['Tsunami Dragon', (g, P) => { greatWave(g, P, 40, 60, .9); serpent(g, [[110, 90], [190, 120], [240, 200], [150, 240], [60, 210], [40, 300]], 22, { ...P, mid: '#2f6a9e', light: '#9fd0ea' }, { spines: P.pale }); waves(g, 320, P, 4, 32); }],
  ],
  snow: [
    ['Snowball Barrage', (g, P) => { sunDisc(g, 230, 110, 58); mountain(g, 120, 360, 300, 150, P.mid, P.pale); crane(g, 150, 190, 1.1, 1); snowDots(g, 70); }],
    ['Ice Slide', (g, P) => { mountain(g, 250, 250, 200, 110, P.mid, P.pale); g.fillStyle = P.light; g.fillRect(0, 250, CW, 120);
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(rnd(0, 320), rnd(260, 360)); g.lineTo(rnd(0, 320), rnd(260, 360)); g.stroke(); }
      pagoda(g, 130, 260, 1.05, P, true); g.save(); g.globalAlpha = .3; g.translate(0, 520); g.scale(1, -1); pagoda(g, 130, 260, 1.05, P, true); g.restore();
      pine(g, 260, 270, .8, '#2a4a3a', P.pale); pine(g, 40, 280, .7, '#2a4a3a', P.pale); snowDots(g, 50); }],
    ['Blizzard Kick', (g, P) => { sunDisc(g, 210, 120, 64, '#fbfbf7'); mountain(g, 160, 360, 380, 120, P.deep, P.pale); wolf(g, 150, 290, 1.05, P.light);
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = rnd(-40, CW), y = rnd(0, 360); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 36, y + 10); g.stroke(); } snowDots(g, 60); }],
    ['Icicle Drop', (g, P) => { sunDisc(g, 90, 120, 50); g.strokeStyle = '#3a2614'; g.lineCap = 'round';
      const br = [[330, 60, 22], [240, 90, 16], [160, 140, 12], [90, 150, 8], [40, 190, 5]];
      for (let i = 0; i < br.length - 1; i++) { g.lineWidth = br[i][2]; g.beginPath(); g.moveTo(br[i][0], br[i][1]); g.lineTo(br[i + 1][0], br[i + 1][1]); g.stroke(); }
      g.lineWidth = 8; g.beginPath(); g.moveTo(240, 90); g.lineTo(200, 40); g.stroke(); g.beginPath(); g.moveTo(160, 140); g.lineTo(150, 210); g.stroke();
      g.fillStyle = P.pale; for (let i = 0; i < br.length - 1; i++) { g.beginPath(); g.ellipse((br[i][0] + br[i + 1][0]) / 2, (br[i][1] + br[i + 1][1]) / 2 - br[i][2] * .5, 40, br[i][2] * .4, Math.atan2(br[i + 1][1] - br[i][1], br[i + 1][0] - br[i][0]), 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < 16; i++) blossom(g, rnd(40, 320), rnd(40, 220), rnd(8, 14));
      for (let i = 0; i < 9; i++) icicle(g, 70 + i * 28, 130 + Math.sin(i) * 20, rnd(40, 110), 12);
      mountain(g, 200, 360, 280, 90, P.mid, P.pale); snowDots(g, 60); }],
    ['Avalanche', (g, P) => { mountain(g, 90, 300, 220, 220, P.deep, P.pale); mountain(g, 240, 330, 240, 180, P.mid, P.pale);
      g.fillStyle = 'rgba(251,251,247,.95)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(120 + i * 6 + rnd(-10, 10), 120 + i * 9 + rnd(-10, 10), rnd(16, 34), 0, Math.PI * 2); g.fill(); }
      for (let i = 0; i < 6; i++) pine(g, 20 + i * 56, 360, .6 + (i % 2) * .15, '#2a4a3a', P.pale); snowDots(g, 70); }],
    ['Absolute Zero', (g, P) => { sunDisc(g, 160, 170, 110, '#fbfbf7'); g.strokeStyle = P.light; g.lineWidth = 3;
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(160, 170); g.lineTo(160 + Math.cos(a) * 150, 170 + Math.sin(a) * 150); g.stroke();
        for (const t of [.4, .7]) { const x = 160 + Math.cos(a) * 150 * t, y = 170 + Math.sin(a) * 150 * t; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + s * .7) * 26, y + Math.sin(a + s * .7) * 26); g.stroke(); } } }
      crane(g, 100, 150, .8, 1); crane(g, 230, 220, .8, -1); g.fillStyle = P.light; g.fillRect(0, 300, CW, 60); waves(g, 310, { ...P, deep: P.mid, mid: P.light, light: P.pale }, 4, 30); snowDots(g, 50); }],
  ],
};
// new scenes for the new card set
function skateboard(g, x, y, s, deck, wheel) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = deck; g.strokeStyle = INK; g.lineWidth = 3; rr(g, -60, -8, 120, 16, 8); g.fill(); g.stroke();
  for (const wx of [-36, 36]) { g.fillStyle = wheel; g.beginPath(); g.arc(wx, 14, 10, 0, Math.PI * 2); g.fill(); g.stroke(); } g.restore(); }
const EXTRA_SCENES = {
  vending: (g, P) => { sunDisc(g, 230, 90, 50); cloud(g, 30, 70, 1, P.pale); for (let i = 0; i < 8; i++) { g.strokeStyle = 'rgba(30,20,10,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(110 + i * 14, 20); g.lineTo(110 + i * 14, 90); g.stroke(); }
    g.save(); g.translate(160, 190); g.rotate(-.18); g.fillStyle = P.mid; g.strokeStyle = INK; g.lineWidth = 4; g.fillRect(-55, -90, 110, 180); g.strokeRect(-55, -90, 110, 180);
    g.fillStyle = '#f4efe2'; g.fillRect(-42, -76, 84, 110); for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 4; c2++) { g.fillStyle = [VERM, P.deep, '#2a6a3a', '#d8a020'][(r + c2) % 4]; g.fillRect(-36 + c2 * 20, -70 + r * 26, 12, 20); }
    g.fillStyle = INK; g.fillRect(-42, 44, 84, 26); g.restore(); waves(g, 320, P, 4, 30); for (let i = 0; i < 10; i++) { g.fillStyle = pick([VERM, P.deep, '#2a6a3a']); g.save(); g.translate(rnd(40, 290), rnd(250, 330)); g.rotate(rnd(0, 3)); g.fillRect(-6, -10, 12, 20); g.restore(); } },
  karaoke: (g, P) => { sunDisc(g, 160, 170, 100, P.light); for (let i = 0; i < 6; i++) { g.strokeStyle = [P.deep, P.mid, P.pale][i % 3]; g.lineWidth = 8; g.beginPath(); g.arc(150, 230, 60 + i * 26, -1.2, .1); g.stroke(); }
    g.save(); g.translate(110, 250); g.rotate(-.5); g.fillStyle = INK; g.fillRect(-9, 0, 18, 110); g.fillStyle = '#c8ccd8'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(0, -10, 30, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-28, -10 + k * 9); g.lineTo(28, -10 + k * 9); g.stroke(); } g.restore();
    for (let i = 0; i < 8; i++) { g.fillStyle = P.deep; g.font = '900 30px serif'; g.fillText('♪', rnd(150, 300), rnd(40, 300)); } kasumi(g, 330, 'rgba(239,226,196,.92)', -20, 180); },
};
SCENES.fire = [SCENES.fire[0],
  ['Fire Skate Grind', (g, P) => { sunDisc(g, 210, 120, 80); mountain(g, 160, 360, 360, 130, P.deep); for (let i = 0; i < 8; i++) tongue(g, 70 + i * 26, 250, rnd(60, 110), -1.3 + rnd(-.2, .2), 9, pick([P.mid, P.light, P.pale]));
    g.save(); g.translate(165, 230); g.rotate(-.25); skateboard(g, 0, 0, 1.3, INK, P.light); g.restore(); for (let i = 0; i < 18; i++) tongue(g, 120 + rnd(-60, 60), 260 + rnd(-10, 10), rnd(30, 60), -1.5 + rnd(-.3, .3), 7, pick([P.mid, P.light])); embers(g, 30, P); }],
  ['Dragon Uppercut', SCENES.fire[3][1]],
  ['Motorcycle Wheelie of Doom', (g, P) => { sunDisc(g, 160, 200, 120); mountain(g, 160, 380, 380, 120, INK); g.save(); g.translate(170, 230); g.rotate(-.45);
    g.fillStyle = INK; g.strokeStyle = INK; for (const x of [-70, 70]) { g.lineWidth = 12; g.beginPath(); g.arc(x, 30, 34, 0, Math.PI * 2); g.stroke(); } g.fillStyle = P.mid; g.beginPath(); g.moveTo(-70, 30); g.lineTo(-30, -20); g.lineTo(40, -26); g.lineTo(70, 30); g.lineTo(20, 10); g.closePath(); g.fill(); g.lineWidth = 4; g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(40, -26); g.lineTo(60, -54); g.lineTo(80, -50); g.stroke(); g.restore(); for (let i = 0; i < 16; i++) tongue(g, rnd(30, 150), rnd(260, 330), rnd(40, 80), -2 + rnd(-.3, .3), 9, pick([P.mid, P.light, P.pale])); embers(g, 30, P); }],
  ['Vending Machine Drop', EXTRA_SCENES.vending], SCENES.fire[5], ['Karaoke Scream', EXTRA_SCENES.karaoke]];
SCENES.water = [['Palm Wave', (g, P) => { waves(g, 260, P, 4, 44); g.save(); g.translate(120, 210); g.rotate(-.3); g.fillStyle = '#f0d4b8'; g.strokeStyle = INK; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-40, 90); g.lineTo(-44, -10); for (let i = 0; i < 4; i++) { const x = -40 + i * 22; g.lineTo(x, -70 + Math.abs(i - 1.5) * 10); g.lineTo(x + 16, -66 + Math.abs(i - 1.5) * 10); g.lineTo(x + 16, -10); } g.lineTo(52, 20); g.lineTo(70, -20); g.lineTo(76, 0); g.lineTo(50, 60); g.lineTo(40, 90); g.closePath(); g.fill(); g.stroke(); g.restore();
    greatWave(g, P, 120, 60, .55); }],
  ['Hydrant Blast', (g, P) => { g.fillStyle = 'rgba(40,60,90,.15)'; g.fillRect(0, 0, CW, 360); g.save(); g.translate(80, 300); g.fillStyle = VERM; g.strokeStyle = INK; g.lineWidth = 4; rr(g, -26, -80, 52, 80, 6); g.fill(); g.stroke(); g.fillRect(-34, -92, 68, 16); g.strokeRect(-34, -92, 68, 16); g.fillRect(20, -58, 24, 22); g.strokeRect(20, -58, 24, 22); g.restore();
    g.strokeStyle = P.light; g.lineCap = 'round'; for (let w = 40; w > 6; w -= 10) { g.lineWidth = w; g.strokeStyle = w > 25 ? P.mid : P.pale; g.beginPath(); g.moveTo(125, 252); g.quadraticCurveTo(220, 200, 320, 150); g.stroke(); }
    g.fillStyle = P.pale; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd(150, 320), rnd(110, 260), rnd(2, 6), 0, Math.PI * 2); g.fill(); } waves(g, 320, P, 4, 30); }],
  ['Surf Tsunami', SCENES.water[0][1]],
  ['Dam Breaker', (g, P) => { mountain(g, 40, 360, 200, 260, '#3a3a2a'); mountain(g, 290, 360, 200, 250, '#3a3a2a'); g.fillStyle = '#8a8478'; g.fillRect(80, 120, 160, 140); g.strokeStyle = INK; g.lineWidth = 3; for (let y = 140; y < 260; y += 20) { g.beginPath(); g.moveTo(80, y); g.lineTo(240, y); g.stroke(); }
    g.lineWidth = 5; g.beginPath(); g.moveTo(160, 120); g.lineTo(150, 170); g.lineTo(172, 200); g.lineTo(156, 260); g.stroke(); greatWave(g, P, 40, 70, .75); waves(g, 320, P, 4, 30); }],
  ['Vending Machine Drop', EXTRA_SCENES.vending], SCENES.water[5], ['Karaoke Scream', EXTRA_SCENES.karaoke]];
SCENES.snow = [['Snowball Throw', SCENES.snow[0][1]],
  ['Snowboard Ram', (g, P) => { mountain(g, 160, 360, 420, 300, P.mid, P.pale); g.save(); g.translate(150, 190); g.rotate(.5); g.fillStyle = P.deep; g.strokeStyle = INK; g.lineWidth = 4; rr(g, -90, -12, 180, 24, 12); g.fill(); g.stroke(); g.fillStyle = VERM; g.fillRect(-40, -12, 18, 24); g.fillRect(22, -12, 18, 24); g.restore();
    g.fillStyle = P.pale; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(150 - rnd(0, 140), 190 - rnd(0, 80), rnd(4, 14), 0, Math.PI * 2); g.fill(); } snowDots(g, 70); }],
  ['Avalanche', SCENES.snow[4][1]], ['Icicle Rain', SCENES.snow[3][1]], ['Vending Machine Drop', EXTRA_SCENES.vending], SCENES.snow[5], ['Karaoke Scream', EXTRA_SCENES.karaoke]];
// the move list the game uses everywhere: [name, draw]
const MOVES = { fire: SCENES.fire.map(([n, f]) => [n, f]), water: SCENES.water.map(([n, f]) => [n, f]), snow: SCENES.snow.map(([n, f]) => [n, f]) };
const artCache = {};
function art(el, m, r) {
  const key = el + m + r;
  if (artCache[key]) return artCache[key];
  const P = PAL[el], c = mkCanvas(), g = c.getContext('2d');
  paper(g, P);
  if (r >= 2) goldLeaf(g, r >= 4 ? 300 : 250); // rare and up: gold leaf sky
  g.globalAlpha = r === 0 ? .2 : .26; g.drawImage(brushKanji(KANJI[el][m], r >= 2 ? INK : P.kanji), 0, 0); g.globalAlpha = 1;
  SCENES[el][m][1](g, P, r);
  if (r === 0) toInk(c); else woodgrain(g);
  if (r >= 2) { g.strokeStyle = 'rgba(210,160,40,.9)'; g.lineWidth = 3; g.strokeRect(16, 16, CW - 32, CH - 32); }
  seal(g, el);
  return artCache[key] = c;
}
// epic and legendary cards: a glowing ink layer that pulses (and shimmers gold on legendaries)
const inkCache = {};
function inkGlow(el, m, r) {
  const key = el + m + r;
  if (inkCache[key]) return inkCache[key];
  const c = mkCanvas(), g = c.getContext('2d');
  g.shadowColor = '#fff'; g.shadowBlur = 18;
  g.drawImage(brushKanji(KANJI[el][m], '#ffffff'), 0, 0);
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < (r >= 4 ? 7 : 4); i++) { g.beginPath(); let x = rnd(30, 290), y = rnd(60, 330); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-40, 40); y += rnd(-30, 30); g.quadraticCurveTo(x + rnd(-20, 20), y + rnd(-20, 20), x, y); } g.stroke(); }
  if (r >= 4) for (let i = 0; i < 26; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc(rnd(20, 300), rnd(20, 340), rnd(1.5, 3.5), 0, Math.PI * 2); g.fill(); }
  return inkCache[key] = c;
}
