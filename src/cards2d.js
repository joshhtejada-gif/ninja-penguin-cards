// ---------- card faces ----------
// rarity is the frame (plain, silver, gold, glowing, rainbow); the set colour is the gem and the band
const FRAME = [['#efe6cf', '#b9a982'], ['#f7f9fb', '#8e98a6'], ['#fff1a8', '#c98a00'], ['#efd4ff', '#7a2ad8'], null];
const FRAME_GLOW = [null, '#dfe6ee', '#ffc93a', '#b070ff', '#ffffff', '#ff5bd8'];
function cardCanvas(card) {
  const R = RARITY[card.r], col = COLORS[card.c] || COLORS[0];
  const c = document.createElement('canvas');
  c.width = CW; c.height = CH;
  const g = c.getContext('2d');
  rr(g, 0, 0, CW, CH, 26);
  let gr;
  if (card.r >= 4) { gr = g.createLinearGradient(0, 0, CW, CH); ['#ff5b5b', '#ffd23a', '#4ade80', '#3abaff', '#a24bff', '#ff5bd8'].forEach((h, i) => gr.addColorStop(i / 5, h)); }
  else { gr = g.createLinearGradient(0, 0, CW, CH); gr.addColorStop(0, FRAME[card.r][0]); gr.addColorStop(.5, FRAME[card.r][1]); gr.addColorStop(1, FRAME[card.r][0]); }
  g.fillStyle = gr; g.fill();
  if (card.r >= 1) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; rr(g, 6, 6, CW - 12, CH - 12, 22); g.stroke(); }
  if (card.r === 5) { g.strokeStyle = '#120818'; g.lineWidth = 7; rr(g, 9, 9, CW - 18, CH - 18, 20); g.stroke(); } // secret: rainbow edge around a black frame
  g.save();
  rr(g, 12, 12, CW - 24, CH - 24, 18); g.clip();
  g.drawImage(art(card.el, card.m, card.r), 0, 0);
  if (card.r >= 3) {
    g.lineWidth = 16 + card.r * 4; g.strokeStyle = FRAME_GLOW[card.r]; g.shadowColor = FRAME_GLOW[card.r]; g.shadowBlur = 30;
    g.globalAlpha = .5; rr(g, 12, 12, CW - 24, CH - 24, 18); g.stroke(); g.globalAlpha = 1; g.shadowBlur = 0;
  }
  // the set colour: a band across the card above the name
  g.fillStyle = col.hex; g.fillRect(12, CH - 100, CW - 24, 18);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(12, CH - 100, CW - 24, 5);
  g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const emo = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  g.fillStyle = 'rgba(255,255,255,.92)'; ell(g, 52, 52, 32, 32);
  g.lineWidth = 4; g.strokeStyle = '#3a2616';
  g.beginPath(); g.arc(52, 52, 32, 0, Math.PI * 2); g.stroke();
  g.font = '38px ' + emo;
  g.fillText(EMOJI[card.el], 52, 55);
  g.font = '900 50px "M PLUS Rounded 1c","Arial Rounded MT Bold",system-ui,sans-serif'; g.lineJoin = 'round';
  g.lineWidth = 14; g.strokeStyle = '#111'; g.strokeText(card.num, 52, 118); g.lineWidth = 8; g.strokeStyle = '#fff'; g.fillStyle = '#0a5cff';
  if (card.p) { // power cards have a glowing number
    g.save(); g.shadowColor = '#5ff6ff'; g.shadowBlur = 26;
    g.fillStyle = '#7ffcff'; g.fillText(card.num, 52, 118); g.fillText(card.num, 52, 118);
    g.restore();
    g.lineWidth = 14; g.strokeStyle = '#111'; g.strokeText(card.num, 52, 118); g.lineWidth = 8; g.strokeStyle = '#fff'; g.fillStyle = '#0a5cff';
  }
  g.strokeText(card.num, 52, 118); g.fillText(card.num, 52, 118);
  // colour gem (top right)
  const gx = CW - 48, gy = 48;
  g.fillStyle = '#2b1b10'; ell(g, gx, gy, 30, 30);
  const gg = g.createRadialGradient(gx - 8, gy - 10, 3, gx, gy, 26); gg.addColorStop(0, '#ffffff'); gg.addColorStop(.25, col.hex); gg.addColorStop(1, col.hex);
  g.fillStyle = gg; ell(g, gx, gy, 25, 25);
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(gx, gy, 25, 0, Math.PI * 2); g.stroke();
  if (card.p) {
    g.fillStyle = 'rgba(30,14,60,.9)'; ell(g, 52, 178, 26, 26);
    g.lineWidth = 3; g.strokeStyle = '#7ffcff'; g.beginPath(); g.arc(52, 178, 26, 0, Math.PI * 2); g.stroke();
    g.font = '26px ' + emo; g.fillStyle = '#fff'; g.fillText(POWERS[card.p].ico, 52, 181);
  }
  g.fillStyle = 'rgba(14,11,11,.92)'; rr(g, 24, CH - 80, CW - 48, 54, 10); g.fill(); g.strokeStyle = '#d6a43a'; g.lineWidth = 2; rr(g, 27, CH - 77, CW - 54, 48, 8); g.stroke();
  g.fillStyle = '#ffe600'; g.font = '400 23px "Dela Gothic One","Hiragino Kaku Gothic StdN","Arial Black",sans-serif'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#000'; { let fz = 23; while (g.measureText(MOVES[card.el][card.m][0]).width > CW - 70 && fz > 13) g.font = `400 ${--fz}px "Dela Gothic One","Hiragino Kaku Gothic StdN","Arial Black",sans-serif`; } g.strokeText(MOVES[card.el][card.m][0], CW / 2, CH - 60);
  g.fillText(MOVES[card.el][card.m][0], CW / 2, CH - 60);
  const sub = card.p ? `${R.name.toUpperCase()} · ${POWERS[card.p].short(card.pa)}` : `${R.name.toUpperCase()} · ${col.name.toUpperCase()}`;
  g.fillStyle = card.p ? '#7ffcff' : card.r === 0 ? '#ddd' : FRAME_GLOW[card.r] === '#ffffff' ? '#ffd76a' : FRAME_GLOW[card.r];
  let fs = 15;
  do { g.font = `600 ${fs}px "Oswald","Arial Narrow",system-ui,sans-serif`; fs--; } while (g.measureText(sub).width > CW - 60 && fs > 9);
  g.fillText(sub, CW / 2, CH - 37);
  return c;
}
// small images of cards for the menus
const imgCache = {};
function cardImg(card) {
  const id = card.id || cardId(card);
  if (imgCache[id]) return imgCache[id];
  const c = document.createElement('canvas');
  c.width = 200; c.height = 280;
  c.getContext('2d').drawImage(cardCanvas(card), 0, 0, 200, 280);
  return imgCache[id] = c.toDataURL('image/png');
}
const backCanvas = (() => {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const g = c.getContext('2d'), w = CW, h = CH;
  rr(g, 0, 0, w, h, 26); g.fillStyle = '#d6a43a'; g.fill();
  rr(g, 8, 8, w - 16, h - 16, 20); g.fillStyle = '#0e0b0b'; g.fill();
  rr(g, 22, 22, w - 44, h - 44, 14); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#b3121f'); gr.addColorStop(1, '#6a0a12'); g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let y = 40; y < h - 30; y += 26) for (let x = 40; x < w - 30; x += 26) { g.beginPath(); g.arc(x, y, 12, Math.PI, Math.PI * 2); g.stroke(); } // wave pattern
  g.strokeStyle = '#d6a43a'; g.lineWidth = 3; rr(g, 30, 30, w - 60, h - 60, 10); g.stroke();
  g.translate(w / 2, h / 2);
  g.fillStyle = '#0e0b0b'; g.beginPath(); g.arc(0, 0, 92, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#d6a43a'; g.lineWidth = 6; g.stroke();
  const gold = g.createLinearGradient(-80, -80, 80, 80); gold.addColorStop(0, '#fff0a8'); gold.addColorStop(.5, '#d6a43a'); gold.addColorStop(1, '#8a5a10');
  g.fillStyle = gold;
  for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI * 2 / 3); g.beginPath(); g.arc(0, -34, 30, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(30, -34); g.quadraticCurveTo(40, 30, -40, 56); g.quadraticCurveTo(8, 20, 0, -4); g.fill(); g.restore(); }
  g.fillStyle = '#0e0b0b'; g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#d6a43a'; g.font = '400 15px "Dela Gothic One","Arial Black",sans-serif'; g.textAlign = 'center'; g.fillText('FIGHT CLUB', 0, 142); g.fillText('ELEMENT', 0, -124);
  return c;
})();
let backUrl = '';
// status overlays drawn on top of a card: frozen, blocked, and number badges
const ovTex = {};
function overlayTex(kind) {
  if (ovTex[kind]) return ovTex[kind];
  if (kind === 'frozen') return ovTex[kind] = canvasTex(CW, CH, g => {
    rr(g, 0, 0, CW, CH, 26); g.fillStyle = 'rgba(170,225,255,.62)'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3;
    for (let i = 0; i < 10; i++) { g.beginPath(); const x = rnd(20, 300), y = rnd(20, 420); g.moveTo(x, y); g.lineTo(x + rnd(-60, 60), y + rnd(-60, 60)); g.stroke(); }
    for (let x = 20; x < CW - 10; x += 28) icicle(g, x, 22, 40 + rnd(0, 30), 18);
    g.font = '900 40px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.strokeStyle = '#1f5f8f'; g.lineWidth = 8;
    g.strokeText('FROZEN', CW / 2, CH / 2 + 14); g.fillText('FROZEN', CW / 2, CH / 2 + 14);
  });
  if (kind === 'snowed') return ovTex[kind] = canvasTex(CW, CH, g => { // buried in snow: the card's face can't be seen
    rr(g, 0, 0, CW, CH, 26); const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#cfe2f4'); g.fillStyle = gr; g.fill();
    g.fillStyle = 'rgba(150,190,230,.5)'; for (let i = 0; i < 40; i++) ell(g, rnd(10, 310), rnd(10, 440), rnd(10, 30), rnd(6, 16));
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = rnd(30, 290), y = rnd(30, 420); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * 12, y - Math.sin(a) * 12); g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.stroke(); } }
    g.font = '900 40px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#5a8ab8'; g.fillText('❄ ? ❄', CW / 2, CH / 2 + 14);
  });
  if (kind === 'blocked') return ovTex[kind] = canvasTex(CW, CH, g => {
    rr(g, 0, 0, CW, CH, 26); g.fillStyle = 'rgba(30,10,10,.62)'; g.fill();
    g.strokeStyle = '#ff4a3a'; g.lineWidth = 22;
    g.beginPath(); g.arc(CW / 2, CH / 2, 90, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(CW / 2 - 64, CH / 2 + 64); g.lineTo(CW / 2 + 64, CH / 2 - 64); g.stroke();
    g.font = '900 34px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff';
    g.fillText('BLOCKED', CW / 2, CH / 2 + 150);
  });
  // number / element badges
  return ovTex[kind] = canvasTex(128, 128, g => {
    const good = kind[0] === '+', el = kind.startsWith('el:') ? kind.slice(3) : null;
    g.fillStyle = el ? '#3b2a6b' : good ? '#20a050' : '#c0392b';
    g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.fill();
    g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    if (el) { g.font = '58px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(EMOJI[el], 64, 68); }
    else { g.font = '900 56px system-ui,sans-serif'; g.fillText(kind.replace('-', '−'), 64, 68); }
  });
}


// ---------- cards on screen: DOM elements placed with the same layout numbers as before ----------
// (positions are in "card units" at the old card layer: 1 unit = one card width; the screen shows visH units top to bottom)
const ovUrl = {}, inkUrl = {};
const ovSrc = kind => ovUrl[kind] || (ovUrl[kind] = overlayTex(kind).toDataURL());
const allCards = new Set();
let backSrc = '';
const cardPpu = () => innerHeight / (2 * D * Math.tan(25 * Math.PI / 180));
function cardEl(faceUp) {
  const el = document.createElement('div'); el.className = 'c2d';
  el.innerHTML = '<div class="glow"></div><div class="face front"></div><div class="face back"></div><div class="shine"></div><img class="ov" alt=""><img class="badge" alt="">';
  if (!backSrc) backSrc = backCanvas.toDataURL();
  el.querySelector('.back').style.backgroundImage = `url(${backSrc})`;
  cardLayer.appendChild(el);
  return el;
}
function paintFace(o) {
  const f = o.el.querySelector('.front'); f.innerHTML = '';
  const cv = cardCanvas(o.card); cv.className = 'art'; f.appendChild(cv);
  o.el.classList.toggle('holo', o.card.r >= 3);
  if (o.card.r >= 3 && MOVES[o.card.el]) { const key = o.card.el + o.card.m + o.card.r, ink = document.createElement('img'); ink.src = inkUrl[key] || (inkUrl[key] = inkGlow(o.card.el, o.card.m, o.card.r).toDataURL()); ink.className = 'ink ' + o.card.el + (o.card.r >= 4 ? ' gold' : ''); ink.alt = ''; f.appendChild(ink); }
}
function makeCard(card, faceUp) {
  const el = cardEl(faceUp);
  const o = { card, el, grp: { position: V(), rotation: { x: 0, y: faceUp ? 0 : Math.PI, z: 0 }, scale: V(1, 1, 1) }, pos: V(), rotY: faceUp ? 0 : Math.PI,
    tiltX: 0, tiltY: 0, rotZ: 0, scale: 1, opacity: 1, curOp: 1, lit: false, faceUp, phase: rnd(0, 6), frozen: false, ovKind: null, badgeKind: null, order: 10, glowOp: 0 };
  paintFace(o);
  setOrder(o, 10);
  allCards.add(o);
  return o;
}
function setCardFace(o, card) { o.card = card; paintFace(o); }
function setOverlay(o, kind) {
  if (o.ovKind === kind) return;
  o.ovKind = kind; const im = o.el.querySelector('.ov');
  if (kind) { im.src = ovSrc(kind); im.style.display = 'block'; } else im.style.display = 'none';
}
function setBadge(o, kind) {
  if (o.badgeKind === kind) return;
  o.badgeKind = kind; const im = o.el.querySelector('.badge');
  if (kind) { im.src = ovSrc(kind); im.style.display = 'block'; } else im.style.display = 'none';
}
function setOrder(o, n) { o.order = n; o.el.style.zIndex = n; }
function removeCard(o) { o.el.remove(); allCards.delete(o); }
// the two deck piles cards are dealt from
const deckPiles = {};
for (const side of ['p', 'o']) {
  const el = document.createElement('div'); el.className = 'pile2d';
  el.innerHTML = '<i></i><i></i><i></i><i></i>'; cardLayer.appendChild(el);
  deckPiles[side] = { el, position: V(), scale: V(1, 1, 1), rotation: { z: 0 }, visible: false };
}
// place every card (and the piles) on screen; called once per frame
function updateCards(dt, hover) {
  const ppu = cardPpu(), W2 = innerWidth / 2, H2 = innerHeight / 2, k = 1 - Math.exp(-dt * 12);
  cardLayer.style.setProperty('--cw', ppu.toFixed(1) + 'px');
  if (!backSrc) backSrc = backCanvas.toDataURL();
  for (const s of ['p', 'o']) { const P = deckPiles[s]; P.el.style.display = P.visible ? '' : 'none'; if (P.visible) { P.el.style.transform = `translate(${W2 + P.position.x * ppu}px,${H2 - P.position.y * ppu}px) translate(-50%,-50%) rotate(${-P.rotation.z}rad) scale(${P.scale.x})`; P.el.style.setProperty('--b', `url(${backSrc})`); } }
  for (const o of allCards) {
    const g = o.grp;
    g.position.lerp(o.pos, k);
    const hv = hover.o === o && o.lit;
    o.tiltX += ((hv ? (hover.v - .5) * -.55 : 0) - o.tiltX) * k; o.tiltY += ((hv ? (hover.u - .5) * .6 : 0) - o.tiltY) * k;
    g.rotation.x = o.tiltX;
    g.rotation.y += (o.rotY + o.tiltY - g.rotation.y) * k;
    g.rotation.z += (o.rotZ - g.rotation.z) * k;
    let rz = g.rotation.z;
    if (o.shake > 0) { o.shake -= dt; rz = Math.sin(now * 70) * .09; }
    g.scale.setScalar(g.scale.x + (o.scale - g.scale.x) * k);
    o.curOp += (o.opacity - o.curOp) * k;
    o.el.style.transform = `translate(${(W2 + g.position.x * ppu).toFixed(1)}px,${(H2 - g.position.y * ppu).toFixed(1)}px) translate(-50%,-50%) rotateX(${g.rotation.x.toFixed(3)}rad) rotateY(${g.rotation.y.toFixed(3)}rad) rotateZ(${(-rz).toFixed(3)}rad) scale(${g.scale.x.toFixed(3)})`;
    o.el.style.opacity = o.curOp.toFixed(3);
    o.el.classList.toggle('up', Math.cos(g.rotation.y) > 0);
    // selection glow is yellow; face-up rare and power cards pulse in their colour
    const R = RARITY[o.card.r] || RARITY[0], base = o.card.p ? Math.max(.55, R.glow) : R.glow;
    const target = o.lit ? .95 : o.faceUp ? base * (.7 + .3 * Math.sin(now * 3 + o.phase)) : 0;
    o.glowOp += (target * o.curOp - o.glowOp) * k;
    const col = o.lit ? '#ffe066' : o.card.p ? '#7ffcff' : o.card.r === 4 ? `hsl(${((now * .15 + o.phase) % 1) * 360},90%,60%)` : (FRAME_GLOW[o.card.r] || '#ffffff');
    o.el.style.setProperty('--g', col); o.el.style.setProperty('--go', o.glowOp.toFixed(2));
    o.el.classList.toggle('hv', hv);
  }
}
