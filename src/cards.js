
// ---------- card faces ----------
function cardCanvas(card) {
  const R = RARITY[card.r];
  const c = document.createElement('canvas');
  c.width = CW; c.height = CH;
  const g = c.getContext('2d');
  rr(g, 0, 0, CW, CH, 26);
  if (card.r === 4) {
    const gr = g.createLinearGradient(0, 0, CW, CH);
    gr.addColorStop(0, '#fff1a8'); gr.addColorStop(.5, '#ffc93a'); gr.addColorStop(1, '#c98a00');
    g.fillStyle = gr;
  } else g.fillStyle = R.hex;
  g.fill();
  g.save();
  rr(g, 12, 12, CW - 24, CH - 24, 18); g.clip();
  g.drawImage(art(card.el, card.m, card.r), 0, 0);
  if (card.r >= 1) {
    g.lineWidth = 10 + card.r * 4; g.strokeStyle = R.hex; g.shadowColor = R.hex; g.shadowBlur = 20 + card.r * 6;
    g.globalAlpha = .55; rr(g, 12, 12, CW - 24, CH - 24, 18); g.stroke();
    g.globalAlpha = 1; g.shadowBlur = 0;
  }
  g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const emo = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  g.fillStyle = 'rgba(255,255,255,.92)'; ell(g, 52, 52, 32, 32);
  g.lineWidth = 4; g.strokeStyle = card.r === 0 ? '#9a9a9a' : R.hex;
  g.beginPath(); g.arc(52, 52, 32, 0, Math.PI * 2); g.stroke();
  g.font = '38px ' + emo;
  g.fillText(EMOJI[card.el], 52, 55);
  g.font = '900 46px system-ui,sans-serif'; g.lineWidth = 8; g.strokeStyle = '#2b1b10'; g.fillStyle = '#fff';
  if (card.p) { // power cards have a glowing number
    g.save(); g.shadowColor = '#5ff6ff'; g.shadowBlur = 26;
    g.fillStyle = '#7ffcff'; g.fillText(card.num, 52, 118); g.fillText(card.num, 52, 118);
    g.restore();
    g.strokeStyle = '#063a52'; g.fillStyle = '#e9ffff';
  }
  g.strokeText(card.num, 52, 118); g.fillText(card.num, 52, 118);
  if (card.p) {
    g.fillStyle = 'rgba(30,14,60,.88)'; ell(g, CW - 50, 50, 30, 30);
    g.lineWidth = 4; g.strokeStyle = '#7ffcff'; g.beginPath(); g.arc(CW - 50, 50, 30, 0, Math.PI * 2); g.stroke();
    g.font = '30px ' + emo; g.fillStyle = '#fff'; g.fillText(POWERS[card.p].ico, CW - 50, 53);
  }
  g.fillStyle = 'rgba(20,12,6,.75)'; rr(g, 24, CH - 80, CW - 48, 54, 14); g.fill();
  g.fillStyle = '#fff'; g.font = '800 25px system-ui,sans-serif';
  g.fillText(MOVES[card.el][card.m][0], CW / 2, CH - 60);
  const sub = card.p ? `${R.name.toUpperCase()} · ${POWERS[card.p].short(card.pa)}` : R.name.toUpperCase();
  g.fillStyle = card.p ? '#7ffcff' : card.r === 0 ? '#ddd' : R.hex;
  let fs = 15;
  do { g.font = `700 ${fs}px system-ui,sans-serif`; fs--; } while (g.measureText(sub).width > CW - 60 && fs > 9);
  g.fillText(sub, CW / 2, CH - 37);
  return c;
}
function cardTexture(card) { const t = new THREE.CanvasTexture(cardCanvas(card)); t.anisotropy = 4; return t; }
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
  rr(g, 0, 0, w, h, 26); g.fillStyle = '#ffd76a'; g.fill();
  rr(g, 12, 12, w - 24, h - 24, 18); g.fillStyle = '#3b2a6b'; g.fill();
  g.translate(w / 2, h / 2); g.fillStyle = '#ffd76a';
  g.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? 26 : 96, a = i * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fill();
  g.fillStyle = '#3b2a6b'; g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fill();
  return c;
})();
const backTex = new THREE.CanvasTexture(backCanvas);
let backUrl = '';
const glowTex = canvasTex(128, 160, (g, w, h) => {
  g.shadowColor = '#fff'; g.shadowBlur = 22; g.fillStyle = '#fff';
  rr(g, 24, 24, w - 48, h - 48, 10); g.fill(); g.fill();
});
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

// ---------- 3D cards ----------
const cardGeo = new THREE.PlaneGeometry(1, 1.4);
const glowGeo = new THREE.PlaneGeometry(1.6, 2.0);
const badgeGeo = new THREE.PlaneGeometry(.42, .42);
const allCards = new Set();

function makeCard(card, faceUp) {
  const grp = new THREE.Group();
  const opts = { transparent: true, depthTest: false, depthWrite: false };
  const fm = new THREE.MeshBasicMaterial({ map: cardTexture(card), ...opts });
  const bm = new THREE.MeshBasicMaterial({ map: backTex, ...opts });
  const gm = new THREE.MeshBasicMaterial({ map: glowTex, ...opts, opacity: 0, blending: THREE.AdditiveBlending });
  const om = new THREE.MeshBasicMaterial({ ...opts }), bdm = new THREE.MeshBasicMaterial({ ...opts });
  const front = new THREE.Mesh(cardGeo, fm);
  const back = new THREE.Mesh(cardGeo, bm);
  back.rotation.y = Math.PI;
  const glowMesh = new THREE.Mesh(glowGeo, gm);
  glowMesh.position.z = -.005;
  const ov = new THREE.Mesh(cardGeo, om); ov.position.z = .003; ov.visible = false;
  const badge = new THREE.Mesh(badgeGeo, bdm); badge.position.set(.4, -.08, .006); badge.visible = false;
  grp.add(glowMesh, front, back, ov, badge);
  const o = { card, grp, front, back, glow: glowMesh, ov, badge, mats: [fm, bm, om, bdm], gm, pos: new THREE.Vector3(), rotY: faceUp ? 0 : Math.PI,
    rotZ: 0, scale: 1, opacity: 1, curOp: 1, lit: false, faceUp, phase: rnd(0, 6), frozen: false, ovKind: null, badgeKind: null };
  grp.rotation.y = o.rotY;
  setOrder(o, 10);
  uiCam.add(grp);
  allCards.add(o);
  return o;
}
function setCardFace(o, card) { o.card = card; o.mats[0].map.dispose(); o.mats[0].map = cardTexture(card); o.mats[0].needsUpdate = true; }
function setOverlay(o, kind) {
  if (o.ovKind === kind) return;
  o.ovKind = kind; o.ov.visible = !!kind;
  if (kind) { o.mats[2].map = overlayTex(kind); o.mats[2].needsUpdate = true; }
}
function setBadge(o, kind) {
  if (o.badgeKind === kind) return;
  o.badgeKind = kind; o.badge.visible = !!kind;
  if (kind) { o.mats[3].map = overlayTex(kind); o.mats[3].needsUpdate = true; }
}
function setOrder(o, n) { o.glow.renderOrder = n; o.front.renderOrder = o.back.renderOrder = n + 1; o.ov.renderOrder = n + 2; o.badge.renderOrder = n + 3; }
function removeCard(o) {
  uiCam.remove(o.grp);
  o.mats[0].map.dispose();
  o.mats.forEach(m => m.dispose()); o.gm.dispose();
  allCards.delete(o);
}
