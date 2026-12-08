
// ---------- card faces ----------
// rarity is the frame (plain, silver, gold, glowing, rainbow); the set colour is the gem and the band
const FRAME = [['#efe6cf', '#b9a982'], ['#f7f9fb', '#8e98a6'], ['#fff1a8', '#c98a00'], ['#efd4ff', '#7a2ad8'], null];
const FRAME_GLOW = [null, '#dfe6ee', '#ffc93a', '#b070ff', '#ffffff'];
function cardCanvas(card) {
  const R = RARITY[card.r], col = COLORS[card.c] || COLORS[0];
  const c = document.createElement('canvas');
  c.width = CW; c.height = CH;
  const g = c.getContext('2d');
  rr(g, 0, 0, CW, CH, 26);
  let gr;
  if (card.r === 4) { gr = g.createLinearGradient(0, 0, CW, CH); ['#ff5b5b', '#ffd23a', '#4ade80', '#3abaff', '#a24bff', '#ff5bd8'].forEach((h, i) => gr.addColorStop(i / 5, h)); }
  else { gr = g.createLinearGradient(0, 0, CW, CH); gr.addColorStop(0, FRAME[card.r][0]); gr.addColorStop(.5, FRAME[card.r][1]); gr.addColorStop(1, FRAME[card.r][0]); }
  g.fillStyle = gr; g.fill();
  if (card.r >= 1) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; rr(g, 6, 6, CW - 12, CH - 12, 22); g.stroke(); }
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
  g.font = '900 46px system-ui,sans-serif'; g.lineWidth = 8; g.strokeStyle = '#2b1b10'; g.fillStyle = '#fff';
  if (card.p) { // power cards have a glowing number
    g.save(); g.shadowColor = '#5ff6ff'; g.shadowBlur = 26;
    g.fillStyle = '#7ffcff'; g.fillText(card.num, 52, 118); g.fillText(card.num, 52, 118);
    g.restore();
    g.strokeStyle = '#063a52'; g.fillStyle = '#e9ffff';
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
  g.fillStyle = 'rgba(20,12,6,.8)'; rr(g, 24, CH - 80, CW - 48, 54, 14); g.fill();
  g.fillStyle = '#fff'; g.font = '800 25px system-ui,sans-serif';
  g.fillText(MOVES[card.el][card.m][0], CW / 2, CH - 60);
  const sub = card.p ? `${R.name.toUpperCase()} · ${POWERS[card.p].short(card.pa)}` : `${R.name.toUpperCase()} · ${col.name.toUpperCase()}`;
  g.fillStyle = card.p ? '#7ffcff' : card.r === 0 ? '#ddd' : FRAME_GLOW[card.r] === '#ffffff' ? '#ffd76a' : FRAME_GLOW[card.r];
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

// ---------- 3D cards ----------
// hover shine, holographic foil for epic and legendary cards, and the deck piles cards are dealt from
const cardMaskTex = canvasTex(128, 180, (g, w, h) => { rr(g, 2, 2, w - 4, h - 4, 12); g.fillStyle = '#fff'; g.fill(); });
const shineTex = canvasTex(256, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(.3, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.85)'); gr.addColorStop(.7, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
shineTex.wrapS = THREE.RepeatWrapping;
const holoMat = () => new THREE.ShaderMaterial({
  uniforms: { time: TIME, tilt: { value: new THREE.Vector2() }, op: { value: 0 }, mask: { value: cardMaskTex } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float time, op; uniform vec2 tilt; uniform sampler2D mask; varying vec2 vUv;
    void main(){ float h = fract(vUv.x * .8 + vUv.y * .6 + tilt.x * .8 + tilt.y * .5 + time * .07);
      vec3 rb = .5 + .5 * cos(6.2831 * (h + vec3(0.0, .33, .67)));
      float band = .25 + .75 * pow(abs(sin((vUv.x - vUv.y) * 6.0 + time * .7 + tilt.x * 4.0)), 5.0);
      float a = texture2D(mask, vUv).r * op * band * .42; gl_FragColor = vec4(rb * a, a); }`,
  transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
});
const deckPiles = {};
for (const side of ['p', 'o']) {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4), new THREE.MeshBasicMaterial({ map: backTex, transparent: true, depthTest: false })); m.position.set(i * .025, i * .03, i * .001); m.renderOrder = 3 + i; g.add(m); }
  g.visible = false; uiCam.add(g); deckPiles[side] = g;
}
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
  const sm = new THREE.MeshBasicMaterial({ map: shineTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, alphaMap: cardMaskTex });
  const shine = new THREE.Mesh(cardGeo, sm); shine.position.z = .004;
  const holo = card.r >= 3 ? new THREE.Mesh(cardGeo, holoMat()) : null;
  if (holo) holo.position.z = .0035;
  const badge = new THREE.Mesh(badgeGeo, bdm); badge.position.set(.4, -.08, .006); badge.visible = false;
  grp.add(glowMesh, front, back, ov, badge, shine);
  if (holo) grp.add(holo);
  const o = { card, grp, front, back, glow: glowMesh, ov, badge, shine, holo, tiltX: 0, tiltY: 0, mats: [fm, bm, om, bdm], gm, pos: new THREE.Vector3(), rotY: faceUp ? 0 : Math.PI,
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
function setOrder(o, n) { o.glow.renderOrder = n; o.front.renderOrder = o.back.renderOrder = n + 1; o.ov.renderOrder = n + 2; o.badge.renderOrder = n + 3; o.shine.renderOrder = n + 4; if (o.holo) o.holo.renderOrder = n + 2; }
function removeCard(o) {
  uiCam.remove(o.grp);
  o.mats[0].map.dispose();
  o.mats.forEach(m => m.dispose()); o.gm.dispose(); o.shine.material.dispose(); if (o.holo) o.holo.material.dispose();
  allCards.delete(o);
}
