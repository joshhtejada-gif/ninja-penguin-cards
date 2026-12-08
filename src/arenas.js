
// ---------- Tokyo stages: neon alley, rooftop, parking garage, code world, punk shop, and the street hub ----------
const JPF = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif';
const NIGHT = { top: 0x04020c, horizon: 0x3a1650, bottom: 0x0a0814, sunDir: [0, .3, -1], sunColor: 0xff70c0, sunSize: 0, glow: .25, stars: .25, aurora: 0 };
const hotc = (c, k = 2.6) => new THREE.Color(c).multiplyScalar(k);
const neonCache = {};
function neonTex(text, vertical = false, font = JPF) {
  const key = text + vertical + font;
  if (neonCache[key]) return neonCache[key];
  const n = [...text].length, fs = 110, w = vertical ? 160 : Math.max(160, n * fs * (/[\x00-\x7F]/.test(text) ? .62 : 1) + 60), h = vertical ? n * fs + 50 : 160;
  const t = canvasTex(w, h, g => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${fs}px ${font}`; g.fillStyle = '#fff'; g.shadowColor = '#fff';
    for (const b of [24, 8, 0]) { g.shadowBlur = b; if (vertical) [...text].forEach((ch, i) => g.fillText(ch, w / 2, 25 + fs * (i + .5))); else g.fillText(text, w / 2, h / 2 + 6); }
  });
  t.userData = { aspect: w / h };
  return neonCache[key] = t;
}
// a glowing sign with a dark backing board and a smeared reflection on the wet ground
function neonSign(parent, text, color, x, y, z, h = 1, { vertical = false, board = true, ry = 0, refl = true, font, flicker = 0 } = {}) {
  const tex = neonTex(text, vertical, font), w = h * tex.userData.aspect, grp = new THREE.Group();
  grp.position.set(x, y, z); grp.rotation.y = ry; parent.add(grp);
  if (board) put(grp, new THREE.PlaneGeometry(w * 1.08, h * 1.08), new THREE.MeshLambertMaterial({ color: 0x0c0a14 }), 0, 0, -.02);
  const m = new THREE.MeshBasicMaterial({ map: tex, color: hotc(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  put(grp, new THREE.PlaneGeometry(w, h), m);
  if (refl && y - h / 2 < 6) reflStreak(parent, x, z + .6, color, Math.min(w, 2.2), 3.2, .5);
  if (flicker) grp.userData.flicker = { m, base: m.color.clone(), k: flicker };
  return grp;
}
const streakTex = canvasTex(32, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.25, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(.5, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gx; g.fillRect(0, 0, w, h); });
function reflStreak(parent, x, z, color, w, len, op = .45) { // a neon reflection smeared toward the camera on wet asphalt
  const m = put(parent, new THREE.PlaneGeometry(w, len), new THREE.MeshBasicMaterial({ map: streakTex, color: hotc(color, 1.2), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), x, .012, z + len / 2, { rx: -Math.PI / 2 });
  m.renderOrder = 1; return m;
}
const glowSpotTex = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
function floorGlow(parent, x, z, color, sx, sz, op = .6) { return put(parent, new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: glowSpotTex, color: hotc(color, 1.4), transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), x, .015, z, { rx: -Math.PI / 2 }); }
function asphaltTex(rep = 8) {
  const t = canvasTex(256, 256, g => { g.fillStyle = '#1a1822'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${pick(['255,255,255', '0,0,0', '120,100,160'])},${rnd(.03, .12)})`; g.fillRect(rnd(0, 256), rnd(0, 256), rnd(1, 3), rnd(1, 3)); }
    for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(10,10,20,.5)'; ell(g, rnd(0, 256), rnd(0, 256), rnd(14, 40), rnd(6, 16)); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
}
const wetMat = (map, color = 0xffffff) => new THREE.MeshPhongMaterial({ color, map, shininess: 90, specular: 0x6a6a90 });
function windowsTex(cols = 6, rows = 12, seed = 0, lit = .45) {
  return canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const cw = w / cols, rh = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (Math.random() < lit) { g.fillStyle = pick(['#ffe2a0', '#fff4d8', '#a0e8ff', '#ffb0e0', '#ffd080']); g.globalAlpha = rnd(.4, 1); g.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 6); }
    g.globalAlpha = 1;
  });
}
const facadeTex = canvasTex(64, 64, g => { g.fillStyle = '#22202c'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${rnd(0, .05)})`; g.fillRect(rnd(0, 64), rnd(0, 64), 2, 2); } });
function building(parent, x, z, w, h, d, { cols, rows, lit = .45, col = 0x2a2838 } = {}) {
  const map = windowsTex(cols || Math.max(2, Math.round(w * 1.5)), rows || Math.max(3, Math.round(h * 1.2)), 0, lit);
  const m = new THREE.MeshLambertMaterial({ color: col, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 1.6 });
  return put(parent, new THREE.BoxGeometry(w, h, d), m, x, h / 2, z);
}
// rain: falling streaks and little ripples on the ground
function rainSystem(parent, box = [-14, 14, 0, 12, -16, 6], n = 600) {
  const pos = new Float32Array(n * 6), geo = new THREE.BufferGeometry(), sp = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = rnd(box[0], box[1]), y = rnd(box[2], box[3]), z = rnd(box[4], box[5]); pos.set([x, y, z, x - .04, y - .45, z], i * 6); sp[i] = rnd(14, 20); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x9ab0e0, transparent: true, opacity: .35, fog: true }));
  lines.frustumCulled = false; parent.add(lines);
  const rings = Array.from({ length: 26 }, () => { const r = put(parent, new THREE.RingGeometry(.05, .08, 12), new THREE.MeshBasicMaterial({ color: 0xb8c8ff, transparent: true, opacity: 0, depthWrite: false, fog: false }), 0, .02, 0, { rx: -Math.PI / 2 }); r.userData.t = rnd(0, 1); return r; });
  return dt => {
    for (let i = 0; i < n; i++) { const o = i * 6; pos[o + 1] -= sp[i] * dt; pos[o + 4] -= sp[i] * dt; if (pos[o + 4] < 0) { const y = box[3] + rnd(0, 2); pos[o + 1] = y; pos[o + 4] = y - .45; } }
    geo.attributes.position.needsUpdate = true;
    for (const r of rings) { r.userData.t += dt * 1.6; if (r.userData.t > 1) { r.userData.t = 0; r.position.set(rnd(-9, 9), .02, rnd(-6, 4)); } const t = r.userData.t; r.scale.setScalar(1 + t * 4); r.material.opacity = .5 * (1 - t); }
  };
}
// a low-poly street racer with neon underglow
function carMesh(parent, x, z, ry, color, glow) {
  const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = ry; parent.add(G);
  const paint = new THREE.MeshPhongMaterial({ color, shininess: 110, specular: 0xaaaaaa }), dark = new THREE.MeshLambertMaterial({ color: 0x0a0a10 }), glass = new THREE.MeshPhongMaterial({ color: 0x14203a, shininess: 140, specular: 0xffffff });
  put(G, new THREE.BoxGeometry(1.9, .38, 4.2), paint, 0, .48, 0, { cast: true });
  put(G, new THREE.BoxGeometry(1.86, .16, 1.2), paint, 0, .72, 1.4, { rx: .12 });
  const cab = put(G, new THREE.CylinderGeometry(.7, .95, .46, 4, 1), glass, 0, .9, -.2, { ry: Math.PI / 4, cast: true }); cab.scale.set(1.25, 1, 1.9);
  put(G, new THREE.BoxGeometry(1.8, .06, .36), paint, 0, 1.08, -2.0); for (const s of [-1, 1]) put(G, new THREE.BoxGeometry(.06, .34, .1), dark, s * .7, .9, -2.0);
  for (const [sx, sz] of [[-1, 1.35], [1, 1.35], [-1, -1.35], [1, -1.35]]) { const w = put(G, new THREE.CylinderGeometry(.34, .34, .26, 12), dark, sx * .92, .34, sz, { rz: Math.PI / 2 }); put(G, new THREE.CylinderGeometry(.2, .2, .27, 8), new THREE.MeshPhongMaterial({ color: 0xc8ccd8, shininess: 120 }), sx * .92, .34, sz, { rz: Math.PI / 2 }); }
  for (const s of [-1, 1]) { put(G, new THREE.BoxGeometry(.4, .1, .04), new THREE.MeshBasicMaterial({ color: hotc(0xfff4d0, 2.2) }), s * .62, .56, 2.11); put(G, new THREE.BoxGeometry(.46, .1, .04), new THREE.MeshBasicMaterial({ color: hotc(0xff1830, 2.2) }), s * .6, .58, -2.11); }
  floorGlow(G, 0, 0, glow, 3.2, 5.6, .85);
  return G;
}
function vending(parent, x, z, ry, color = 0x2a6aff) {
  const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = ry; parent.add(G);
  put(G, new THREE.BoxGeometry(.95, 1.9, .7), new THREE.MeshLambertMaterial({ color }), 0, .95, 0, { cast: true });
  const front = canvasTex(128, 256, g => { g.fillStyle = '#e8f4ff'; g.fillRect(0, 0, 128, 256); for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { g.fillStyle = pick(['#d8202a', '#1a6aff', '#2fbf71', '#ffd23a', '#ff7a1a', '#8a3aff', '#121214']); rr(g, 8 + c * 23, 14 + r * 40, 16, 28, 4); g.fill(); g.fillStyle = '#fff'; g.fillRect(10 + c * 23, 18 + r * 40, 4, 8); }
    g.fillStyle = '#121214'; g.fillRect(10, 186, 108, 50); g.fillStyle = '#ff3a3a'; g.font = '900 16px sans-serif'; g.fillText('¥120', 40, 216); });
  put(G, new THREE.PlaneGeometry(.8, 1.6), new THREE.MeshBasicMaterial({ map: front, color: hotc(0xffffff, 1.25) }), 0, 1.05, .356);
  floorGlow(G, 0, .9, 0xbfe0ff, 1.6, 1.4, .5);
  return G;
}
function lampPost(parent, x, z, color = 0xffd9a0) {
  put(parent, new THREE.CylinderGeometry(.06, .08, 4.6, 6), new THREE.MeshLambertMaterial({ color: 0x2a2a34 }), x, 2.3, z);
  put(parent, new THREE.BoxGeometry(.9, .08, .2), new THREE.MeshLambertMaterial({ color: 0x2a2a34 }), x + .4, 4.55, z);
  put(parent, new THREE.BoxGeometry(.5, .05, .16), new THREE.MeshBasicMaterial({ color: hotc(color, 2.4) }), x + .6, 4.5, z);
  const cone = put(parent, new THREE.ConeGeometry(1.4, 4.4, 16, 1, true), addMat(color, .07), x + .6, 2.3, z); cone.renderOrder = 2;
  floorGlow(parent, x + .6, z, color, 3, 3, .35);
}
function chochinRow(parent, x0, x1, y, z, color = 0xff3a2a) {
  const n = Math.round(Math.abs(x1 - x0) / .9);
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, sag = Math.sin(i / n * Math.PI) * .4; const l = put(parent, new THREE.SphereGeometry(.17, 8, 6), new THREE.MeshBasicMaterial({ color: hotc(color, 1.8) }), x, y - sag, z); l.scale.y = 1.3; }
}
function stageBase(D, G, { floorCol = 0xffffff, floorTex, size = [60, 40] } = {}) {
  put(G, new THREE.PlaneGeometry(size[0], size[1]), wetMat(floorTex || asphaltTex(), floorCol), 0, 0, -6, { rx: -Math.PI / 2, recv: true });
}
const TOKYO_LIGHT = { fog: [0x140a24, 16, 70], hemi: [0xb0a4ff, 0x2a1440, .78], sun: [0xd8e0ff, .72, [3, 8, 6]], rim: 0xff4ad8, rimPower: .7,
  grade: { tint: [.96, .95, 1.08], sat: 1.16, contrast: 1.08, vignette: .5, shimmer: 0 }, bloom: .95 };
function stageUpdate(D, G, upd) {
  scene.add(G);
  const flick = []; G.traverse(o => { if (o.userData.flicker) flick.push(o.userData.flicker); });
  D.update = (dt, t) => { upd.forEach(f => f(dt, t)); for (const f of flick) { const on = Math.sin(t * 13 + f.k * 7) + Math.sin(t * 3.1 + f.k) > -1.3 ? 1 : .15; f.m.color.copy(f.base).multiplyScalar(on); } };
}

// ---------- neon alley ----------
function buildAlley() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'alley', sky: NIGHT, ...TOKYO_LIGHT };
  stageBase(D, G);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) building(G, s * (7 + rnd(0, 1.5)), 2 - i * 6, 3, rnd(7, 14), 6, { lit: .35 });
    for (let i = 0; i < 7; i++) { const z = 1 - i * 4.4, txt = pick(['RAMEN', 'KARAOKE', 'GAMES', 'BAR', 'SUSHI', 'NOODLES', 'BOOKS', 'FORTUNE']);
      neonSign(G, txt, pick([0xff2a6d, 0x05d9e8, 0xffd23a, 0x7dff8a, 0xb57bff]), s * 5.4, rnd(2.6, 4.6), z, .55, { vertical: true, ry: 0, flicker: Math.random() < .3 ? rnd(1, 9) : 0 }); }
    for (let i = 0; i < 4; i++) put(G, new THREE.BoxGeometry(.7, .5, .5), new THREE.MeshLambertMaterial({ color: 0x8a8a96 }), s * 5.7, rnd(1.6, 3.4), -i * 5 - 1); // AC units
    put(G, new THREE.CylinderGeometry(.08, .08, 30, 6), new THREE.MeshLambertMaterial({ color: 0x3a3a44 }), s * 5.6, 5.2, -12, { rx: Math.PI / 2 }); // pipes
  }
  neonSign(G, 'NEON ALLEY', 0xff2a6d, 0, 5.2, -24, 1.6, {});
  neonSign(G, 'OPEN 24H', 0x05d9e8, 0, 3.3, -24, .7, {});
  building(G, 0, -27, 14, 16, 4, { lit: .5 });
  chochinRow(G, -5, 5, 4.4, -4); chochinRow(G, -5, 5, 4.6, -11, 0xffb02a);
  for (const x of [-4.4, 4.2]) { put(G, new THREE.CylinderGeometry(.35, .35, .9, 10), new THREE.MeshLambertMaterial({ color: 0x2a5a3a }), x, .45, -2.5); } // bins
  vending(G, -4.6, -6.5, Math.PI / 2, 0xd8202a); vending(G, 4.6, -8, -Math.PI / 2);
  const steam = new Field(G, { n: 40, tile: 0, colors: [0xc8c0e0], size: .5, box: [3.6, 4.8, 0, 3, -3, -2], vel: [0, .6, 0], sway: .3, alpha: .12 });
  upd.push(rainSystem(G), (dt, t) => steam.update(dt, t));
  stageUpdate(D, G, upd);
  return D;
}
// ---------- rooftop skyline ----------
function buildRooftop() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'rooftop', sky: { ...NIGHT, horizon: 0x5a1a6a, glow: .6, sunSize: 3, sunColor: 0xff9ad0, sunDir: [-.3, .12, -1] }, ...TOKYO_LIGHT, fog: [0x1a0c2c, 30, 140] };
  const conc = canvasTex(256, 256, g => { g.fillStyle = '#3a3846'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0, .15)})`; g.fillRect(rnd(0, 256), rnd(0, 256), 2, 2); } g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let x = 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(256, x); g.stroke(); } });
  conc.wrapS = conc.wrapT = THREE.RepeatWrapping; conc.repeat.set(6, 4);
  put(G, new THREE.PlaneGeometry(24, 14), wetMat(conc), 0, 0, -1, { rx: -Math.PI / 2, recv: true });
  put(G, new THREE.RingGeometry(1.6, 1.8, 32), new THREE.MeshBasicMaterial({ color: 0xffd23a }), 0, .015, -2.2, { rx: -Math.PI / 2 });
  put(G, new THREE.PlaneGeometry(.9, 1.2), new THREE.MeshBasicMaterial({ map: neonTex('H', false, 'Impact,sans-serif'), color: 0xffd23a, transparent: true }), 0, .016, -2.2, { rx: -Math.PI / 2 });
  // railing at the edge, then the city falls away
  for (let x = -11; x <= 11; x += 1.1) put(G, new THREE.CylinderGeometry(.03, .03, 1.1, 5), new THREE.MeshLambertMaterial({ color: 0x8a8a96 }), x, .55, -7.6);
  put(G, new THREE.BoxGeometry(22.4, .06, .06), new THREE.MeshLambertMaterial({ color: 0xb0b0bc }), 0, 1.1, -7.6);
  put(G, new THREE.BoxGeometry(24, .5, .4), new THREE.MeshLambertMaterial({ color: 0x2a2836 }), 0, .25, -7.9);
  for (let i = 0; i < 70; i++) { const x = rnd(-80, 80), z = rnd(-25, -110), h = rnd(8, 46) * (1 - Math.abs(x) / 160); building(G, x, z, rnd(4, 9), h, rnd(4, 9), { lit: rnd(.3, .6) }).position.y = h / 2 - 14; }
  const tower = new THREE.Group(); tower.position.set(14, -14, -70); G.add(tower); // a lattice broadcast tower with red lights
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; put(tower, new THREE.CylinderGeometry(.25, .5, 62, 4), new THREE.MeshLambertMaterial({ color: 0xd8402a }), Math.cos(a) * 2.2, 31, Math.sin(a) * 2.2, { rz: Math.cos(a) * .06, rx: -Math.sin(a) * .06 }); }
  put(tower, new THREE.CylinderGeometry(3.2, 3.2, 2, 12), new THREE.MeshLambertMaterial({ color: 0xe8e8f0, emissive: 0x4a3a6a }), 0, 40, 0);
  for (const y of [20, 41, 62]) put(tower, new THREE.SphereGeometry(.4, 6, 4), new THREE.MeshBasicMaterial({ color: hotc(0xff2020, 3) }), 0, y, 0);
  neonSign(G, 'TOKYO', 0xff2a6d, -14, 8, -40, 2.4, { refl: false }); neonSign(G, 'NEON CITY', 0x05d9e8, 10, 6, -46, 2.4, { refl: false, flicker: 3 });
  put(G, new THREE.CylinderGeometry(1.1, 1.1, 2.2, 12), new THREE.MeshLambertMaterial({ color: 0x6a6a78 }), -8, 2.8, -5); put(G, new THREE.BoxGeometry(.2, 1.8, .2), new THREE.MeshLambertMaterial({ color: 0x3a3a44 }), -8.6, .9, -5); put(G, new THREE.BoxGeometry(.2, 1.8, .2), new THREE.MeshLambertMaterial({ color: 0x3a3a44 }), -7.4, .9, -5); // water tank
  for (const x of [-5.5, 7]) put(G, new THREE.BoxGeometry(1.2, .9, .9), new THREE.MeshLambertMaterial({ color: 0x9a9aa6 }), x, .45, -5.5, { cast: true });
  const blink = put(G, new THREE.SphereGeometry(.12, 6, 4), new THREE.MeshBasicMaterial({ color: hotc(0xff2020, 3) }), 7, 1.1, -5.5);
  upd.push(rainSystem(G, [-14, 14, 0, 12, -10, 6], 450), (dt, t) => { blink.visible = Math.sin(t * 3) > .6; });
  stageUpdate(D, G, upd);
  return D;
}
// ---------- underground parking garage ----------
function buildGarage() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'garage', sky: { ...NIGHT, top: 0x050508, horizon: 0x101018, bottom: 0x050508, stars: 0, glow: 0 }, ...TOKYO_LIGHT,
    fog: [0x0c0c14, 12, 46], hemi: [0xd0e0ff, 0x1a1a24, .55], sun: [0xe0f0ff, .5, [1, 8, 4]], rim: 0x7ffcff, grade: { tint: [.95, 1.02, 1.04], sat: 1.05, contrast: 1.1, vignette: .55, shimmer: 0 } };
  const floor = canvasTex(256, 256, g => { g.fillStyle = '#4a4a52'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0, .12)})`; g.fillRect(rnd(0, 256), rnd(0, 256), 2, 2); }
    g.strokeStyle = 'rgba(15,15,20,.55)'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(rnd(40, 220), rnd(40, 220), rnd(40, 110), rnd(0, 3), rnd(3, 6)); g.stroke(); } });
  floor.wrapS = floor.wrapT = THREE.RepeatWrapping; floor.repeat.set(6, 4);
  put(G, new THREE.PlaneGeometry(60, 40), wetMat(floor), 0, 0, -6, { rx: -Math.PI / 2, recv: true });
  put(G, new THREE.PlaneGeometry(60, 40), new THREE.MeshLambertMaterial({ color: 0x2a2a32, side: THREE.DoubleSide }), 0, 4.8, -6, { rx: Math.PI / 2 });
  for (let x = -9; x <= 9; x += 3) put(G, new THREE.PlaneGeometry(.12, 5), new THREE.MeshBasicMaterial({ color: 0xf4f4e8 }), x, .013, -6.5, { rx: -Math.PI / 2 });
  const stripe = canvasTex(64, 256, g => { g.fillStyle = '#d8d8d0'; g.fillRect(0, 0, 64, 256); for (let y = 0; y < 60; y += 20) { g.fillStyle = y % 40 ? '#121214' : '#ffd23a'; g.fillRect(0, y, 64, 20); } g.fillStyle = '#1a6aff'; g.font = '900 34px Impact,sans-serif'; g.fillText('B2', 10, 140); });
  for (const z of [-4, -12, -20]) for (const x of [-8, -3.6, 3.6, 8]) put(G, new THREE.BoxGeometry(.7, 4.8, .7), new THREE.MeshLambertMaterial({ map: stripe }), x, 2.4, z, { cast: true });
  for (const z of [-2, -8, -14, -20]) for (const x of [-6, 0, 6]) { put(G, new THREE.BoxGeometry(2.4, .08, .25), new THREE.MeshBasicMaterial({ color: hotc(0xeaf6ff, 2.2) }), x, 4.7, z); floorGlow(G, x, z, 0xd8ecff, 5, 3.5, .22); }
  put(G, new THREE.PlaneGeometry(60, 6), new THREE.MeshLambertMaterial({ color: 0x3a3a44 }), 0, 2.4, -24);
  carMesh(G, -6.2, -7.5, .35, 0xd8202a, 0xff2a6d); carMesh(G, 6.4, -8.5, -.5, 0x1a6aff, 0x05d9e8); carMesh(G, 0, -16, 1.3, 0xf4f4f0, 0xb57bff); carMesh(G, -9.5, -15, 0, 0x121214, 0x7dff8a);
  neonSign(G, 'P2 · PARKING', 0x7dff8a, 0, 3.6, -23.8, .7, {});
  neonSign(G, 'DRIFT', 0xff2a6d, -7, 3.4, -23.8, .9, { flicker: 5 });
  const smoke = new Field(G, { n: 50, tile: 0, colors: [0xd8d8e8], size: .9, box: [-10, 10, 0, 1.4, -12, -4], vel: [.3, .08, 0], sway: .4, alpha: .1 });
  upd.push((dt, t) => smoke.update(dt, t));
  stageUpdate(D, G, upd);
  return D;
}
// ---------- green code-rain digital world ----------
const glyphTex = canvasTex(512, 512, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; g.font = `900 52px ${JPF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&@*+=<>?{}[]'; for (let i = 0; i < 64; i++) g.fillText(chars[i % chars.length], (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 34); });
const codeMat = (cols = 40, speed = 1) => new THREE.ShaderMaterial({
  uniforms: { time: TIME, atlas: { value: glyphTex }, cols: { value: cols }, speed: { value: speed } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float time, cols, speed; uniform sampler2D atlas; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    void main(){ float rows = cols * 1.6; vec2 cell = floor(vec2(vUv.x * cols, vUv.y * rows)); vec2 f = fract(vec2(vUv.x * cols, vUv.y * rows));
      float sp = (.6 + h(vec2(cell.x, 1.0)) * 1.4) * speed; float head = fract(h(vec2(cell.x, 7.0)) - time * sp * .12) * (rows + 20.0);
      float d = mod(head - (rows - cell.y), rows + 20.0); float trail = d < 18.0 ? 1.0 - d / 18.0 : 0.0;
      float gi = floor(h(cell + floor(time * (2.0 + h(cell) * 4.0))) * 64.0); vec2 guv = (vec2(mod(gi, 8.0), 7.0 - floor(gi / 8.0)) + f) / 8.0;
      float glyph = texture2D(atlas, guv).r; vec3 c = mix(vec3(.1, 1.0, .35), vec3(.85, 1.0, .9), step(d, 1.0)) * glyph * trail * 2.4;
      gl_FragColor = vec4(c, 1.0); }`,
  fog: false,
});
function buildCode() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'code', sky: { top: 0x000000, horizon: 0x02140a, bottom: 0x000000, sunDir: [0, .3, -1], sunColor: 0x30ff80, sunSize: 0, glow: 0, stars: 0, aurora: 0 },
    fog: [0x010a04, 14, 60], hemi: [0x80ffb0, 0x002a10, .55], sun: [0xb0ffd0, .5, [3, 8, 6]], rim: 0x40ff90, rimPower: .8,
    grade: { tint: [.9, 1.08, .94], sat: 1.1, contrast: 1.12, vignette: .6, shimmer: 0 }, bloom: 1.1 };
  const grid = new THREE.ShaderMaterial({ uniforms: { time: TIME },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float time; varying vec3 vW; void main(){ vec2 g = abs(fract(vW.xz * .5 - .5) - .5) / fwidth(vW.xz * .5); float l = 1.0 - min(min(g.x, g.y), 1.0);
      float pulse = .5 + .5 * sin(vW.z * .6 + time * 3.0); float fade = exp(-abs(vW.z + 4.0) * .05); gl_FragColor = vec4(vec3(.1, 1.0, .4) * l * (1.2 + pulse) * fade + vec3(0.0, .03, .01), 1.0); }`,
    extensions: { derivatives: true } });
  put(G, new THREE.PlaneGeometry(80, 60), grid, 0, 0, -10, { rx: -Math.PI / 2 });
  put(G, new THREE.PlaneGeometry(70, 34), codeMat(56, 1), 0, 14, -30);
  for (const s of [-1, 1]) put(G, new THREE.PlaneGeometry(40, 30), codeMat(32, 1.3), s * 18, 12, -12, { ry: -s * 1.1 });
  const cubes = [];
  for (let i = 0; i < 14; i++) { const c = put(G, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: hotc(0x30ff80, 1.6), wireframe: true }), rnd(-12, 12), rnd(3, 9), rnd(-24, -6)); c.scale.setScalar(rnd(.4, 1.6)); cubes.push(c); }
  neonSign(G, 'SYSTEM // ONLINE', 0x30ff80, 0, 7.5, -20, 1.4, { board: false, refl: false, flicker: 2 });
  const bits = new Field(G, { n: 90, tile: 0, colors: [0x30ff80, 0xaaffcc], size: .08, box: [-12, 12, 0, 8, -14, 3], vel: [0, .5, 0], sway: .1, blend: 'add', alpha: .8, twinkle: 1 });
  upd.push((dt, t) => { cubes.forEach((c, i) => { c.rotation.x += dt * (.2 + i * .03); c.rotation.y += dt * .3; }); bits.update(dt, t); });
  stageUpdate(D, G, upd);
  return D;
}
// ---------- punk poster shop ----------
function posterWall() {
  return canvasTex(1024, 512, g => {
    g.fillStyle = '#1a1416'; g.fillRect(0, 0, 1024, 512);
    const words = ['NO FUTURE', 'RIOT!', 'SKULL KIDS', 'LOUD', 'ANARCHY', 'PUNX', 'DIY OR DIE', 'NOISE', 'TOKYO CRASH', 'REBEL', 'MOSH', 'LIVE TONITE'];
    for (let i = 0; i < 46; i++) {
      const w = rnd(90, 190), h = rnd(120, 230), x = rnd(-40, 1000), y = rnd(-40, 420), bg = pick(['#f4e04a', '#ff3a7a', '#f4f4f0', '#2a2a2e', '#3ad0ff', '#ff7a1a', '#7dff8a']);
      g.save(); g.translate(x, y); g.rotate(rnd(-.12, .12)); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.fillStyle = bg === '#2a2a2e' ? '#f4f4f0' : '#121214'; g.font = `900 ${rnd(18, 30)}px Impact,${JPF}`; g.fillText(pick(words), 8, 34);
      if (Math.random() < .5) { skull(g, w / 2, h * .58, .9); } else { g.fillRect(8, 50, w - 16, h * .4); g.fillStyle = bg; g.font = `900 ${rnd(40, 70)}px Impact,sans-serif`; g.fillText(pick(['★', '✕', '!', 'A']), w / 2 - 20, 50 + h * .32); }
      g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(w / 2 - 14, -6, 28, 12); g.restore();
    }
  });
}
function buildPunk() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'punk', sky: { ...NIGHT, top: 0x0a0408, horizon: 0x1a0810, bottom: 0x0a0408, glow: 0, stars: 0 },
    fog: [0x12060c, 14, 40], hemi: [0xffb0d0, 0x2a0a14, .6], sun: [0xffe0f0, .6, [2, 7, 6]], rim: 0xff2a6d, rimPower: .7,
    grade: { tint: [1.06, .96, 1], sat: 1.15, contrast: 1.1, vignette: .55, shimmer: 0 }, bloom: .9 };
  const check = canvasTex(256, 256, g => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#121214' : '#e8e4dc'; g.fillRect(x * 32, y * 32, 32, 32); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(80,60,40,${rnd(0, .15)})`; g.fillRect(rnd(0, 256), rnd(0, 256), 3, 3); } });
  check.wrapS = check.wrapT = THREE.RepeatWrapping; check.repeat.set(10, 7);
  put(G, new THREE.PlaneGeometry(30, 20), new THREE.MeshPhongMaterial({ map: check, shininess: 60, specular: 0x444444 }), 0, 0, -2, { rx: -Math.PI / 2, recv: true });
  const pw = new THREE.MeshLambertMaterial({ map: posterWall() });
  put(G, new THREE.PlaneGeometry(22, 8), pw, 0, 4, -8);
  for (const s of [-1, 1]) put(G, new THREE.PlaneGeometry(14, 8), new THREE.MeshLambertMaterial({ map: posterWall() }), s * 10, 4, -2, { ry: -s * Math.PI / 2 });
  put(G, new THREE.PlaneGeometry(30, 20), new THREE.MeshLambertMaterial({ color: 0x1a1014, side: THREE.DoubleSide }), 0, 8, -2, { rx: Math.PI / 2 });
  for (const s of [-1, 1]) { // record racks and shelves
    put(G, new THREE.BoxGeometry(1.2, 1, 4), new THREE.MeshLambertMaterial({ color: 0x3a2418 }), s * 8.6, .5, -4, { cast: true });
    for (let i = 0; i < 14; i++) put(G, new THREE.BoxGeometry(.9, .7, .03), new THREE.MeshLambertMaterial({ color: pick([0xff3a7a, 0xf4e04a, 0x121214, 0x3ad0ff, 0xf4f4f0]) }), s * 8.6, 1.2, -5.8 + i * .26, { rx: -.3 });
  }
  const gtr = new THREE.Group(); gtr.position.set(-4.5, 4.3, -7.9); gtr.rotation.z = -.5; G.add(gtr); // a guitar on the wall
  put(gtr, new THREE.CylinderGeometry(.45, .5, .12, 12), new THREE.MeshPhongMaterial({ color: 0xd8202a, shininess: 100 }), 0, 0, 0, { rx: Math.PI / 2 });
  put(gtr, new THREE.CylinderGeometry(.36, .4, .12, 12), new THREE.MeshPhongMaterial({ color: 0xd8202a, shininess: 100 }), 0, .55, 0, { rx: Math.PI / 2 });
  put(gtr, new THREE.BoxGeometry(.1, 1.5, .06), new THREE.MeshLambertMaterial({ color: 0x3a2418 }), 0, 1.5, .02);
  neonSign(G, 'PUNK', 0xff2a6d, 2.5, 5.6, -7.85, 1.3, { board: false, font: 'Impact,sans-serif', flicker: 4 });
  neonSign(G, 'ROCK', 0x05d9e8, 6.2, 4.2, -7.85, .8, { board: false });
  neonSign(G, 'RECORDS', 0xffd23a, -2.2, 6.9, -7.85, .55, { board: false, font: 'Impact,sans-serif' });
  for (const x of [-5, 0, 5]) { const c = put(G, new THREE.ConeGeometry(1.6, 7, 16, 1, true), addMat(pick([0xff2a6d, 0x05d9e8, 0xffd23a]), .06), x, 4.4, -3); c.rotation.z = rnd(-.25, .25); floorGlow(G, x, -2, 0xff6ab0, 3.5, 3.5, .25); }
  const dust = new Field(G, { n: 60, tile: 0, colors: [0xffc0e0], size: .05, box: [-8, 8, .3, 7, -7, 2], vel: [.04, .03, 0], sway: .1, blend: 'add', alpha: .5, twinkle: .8 });
  upd.push((dt, t) => dust.update(dt, t));
  stageUpdate(D, G, upd);
  return D;
}
// ---------- the hub: a small, cozy fight-gym lobby on one screen ----------
const woodTex2 = (() => { const t = canvasTex(256, 256, g => { for (let i = 0; i < 8; i++) { const y = i * 32; g.fillStyle = pick(['#8a5a32', '#7a4e2a', '#946238', '#6e4424']); g.fillRect(0, y, 256, 32);
  for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(40,20,8,${rnd(.08, .2)})`; g.lineWidth = 1; g.beginPath(); const yy = y + rnd(2, 30); g.moveTo(0, yy); g.bezierCurveTo(80, yy + rnd(-3, 3), 170, yy + rnd(-3, 3), 256, yy + rnd(-2, 2)); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, 256, 2); g.fillRect(rnd(40, 220), y, 2, 32); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); return t; })();
function posterTex(title, jp, col) { // original fight posters in the magazine style
  return canvasTex(128, 180, g => {
    g.fillStyle = col; g.fillRect(0, 0, 128, 180); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 60; i++) g.fillRect(rnd(0, 128), rnd(0, 180), 2, 2);
    g.fillStyle = '#111'; g.beginPath(); g.moveTo(30, 170); g.lineTo(44, 80); g.quadraticCurveTo(64, 56, 84, 80); g.lineTo(98, 170); g.fill(); ell(g, 64, 66, 14, 16); // a fighter silhouette
    g.font = '900 22px "Mochiy Pop One","Arial Black",sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#fff'; g.fillStyle = '#ff2d8f'; g.strokeText(title, 64, 30); g.fillText(title, 64, 30);
    g.font = '400 12px "Dela Gothic One","Arial Black",sans-serif'; g.fillStyle = '#ffe600'; g.fillRect(10, 38, 108, 20); g.fillStyle = '#111'; g.fillText(jp, 64, 53);
    g.fillStyle = '#e60012'; g.font = '400 9px "Dela Gothic One",sans-serif'; g.fillText('VOL.' + Math.floor(rnd(100, 999)) + ' ★ TONIGHT', 64, 172);
  });
}
const LOBBY_SPOTS = [
  { id: 'snow', door: 'snow', x: -4.7, z: -4.6, kj: 'SNOW', col: 0xbfe8ff, title: 'Snow Dojo' }, { id: 'fire', door: 'fire', x: -2.35, z: -4.6, kj: 'FIRE', col: 0xff5a1a, title: 'Fire Dojo' },
  { id: 'classic', door: 'classic', x: 0, z: -4.6, kj: 'DOJO', col: 0xffd76a, title: 'Classic Dojo' }, { id: 'water', door: 'water', x: 2.35, z: -4.6, kj: 'WATER', col: 0x3aa0ff, title: 'Water Dojo' },
  { id: 'sensei', door: 'sensei', x: 4.9, z: -4.7, kj: 'SENSEI', col: 0xb57bff, title: "Sensei's Curtain" },
  { id: 'shop', x: 5.1, z: -1.6, kj: 'SHOP', col: 0xffe600, title: 'Shop Counter' }, { id: 'locker', x: -5.3, z: -1.6, kj: 'LOCKER', col: 0xff2d8f, title: 'Locker & Mirror' },
  { id: 'cards', x: -2.6, z: 1.3, kj: 'CARDS', col: 0x7dff8a, title: 'Card Table' }, { id: 'trophy', x: 5.3, z: 1.4, kj: 'GLORY', col: 0xffd76a, title: 'Trophy Shelf' },
  { id: 'board', x: -5.3, z: 1.4, kj: 'BOARD', col: 0xffffff, title: 'Notice Board' },
];
const lockTex = canvasTex(128, 128, g => { g.fillStyle = '#ffe600'; g.strokeStyle = '#111'; g.lineWidth = 10; g.beginPath(); g.arc(64, 52, 26, Math.PI, 0); g.stroke(); rr(g, 24, 52, 80, 62, 10); g.fill(); g.stroke(); g.fillStyle = '#111'; ell(g, 64, 80, 9, 9); g.fillRect(60, 80, 8, 18); });
function buildLobby() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'lobby', sky: { top: 0x2a1a10, horizon: 0x5a3a24, bottom: 0x2a1a10, sunDir: [0, .3, -1], sunColor: 0xffc080, sunSize: 0, glow: 0, stars: 0, aurora: 0 },
    fog: [0x3a2416, 30, 80], hemi: [0xfff0dc, 0x6a4a34, 1.0], sun: [0xffe2b8, .82, [3, 9, 6]], rim: 0xffe0b0, rimPower: .45,
    grade: { tint: [1.05, 1, .92], sat: .95, contrast: 1.02, vignette: .45, shimmer: 0 }, bloom: .45 };
  const W = 7.2, Z0 = -5.4, Z1 = 3.4, lam = c => new THREE.MeshLambertMaterial({ color: c });
  put(G, new THREE.PlaneGeometry(W * 2, Z1 - Z0 + 2), new THREE.MeshPhongMaterial({ map: woodTex2, shininess: 30, specular: 0x302010 }), 0, 0, (Z0 + Z1) / 2, { rx: -Math.PI / 2, recv: true });
  const tat = tatamiTexture();
  for (const [x, z] of [[-1.6, -.4], [.6, -.4], [-.5, 1.7]]) put(G, new THREE.BoxGeometry(2.2, .05, 1.1), new THREE.MeshLambertMaterial({ map: tat }), x, .025, z, { recv: true });
  // paper walls with posters
  const paper = shojiTexture('#f3e6cc', '#5a3a22');
  put(G, new THREE.PlaneGeometry(W * 2, 6.5), new THREE.MeshLambertMaterial({ map: paper }), 0, 3.25, Z0, {});
  for (const s of [-1, 1]) put(G, new THREE.PlaneGeometry(Z1 - Z0 + 1, 6.5), new THREE.MeshLambertMaterial({ map: paper }), s * W, 3.25, (Z0 + Z1) / 2, { ry: -s * Math.PI / 2 });
  put(G, new THREE.BoxGeometry(W * 2, .5, .3), lam(0x4a2e1a), 0, 6.3, Z0 + .1); put(G, new THREE.BoxGeometry(W * 2, .25, .25), lam(0x4a2e1a), 0, .12, Z0 + .1);
  [['BLAZE!', 'FIRE DUEL', '#ff7a1a', -6.2], ['TIDE', 'WATER WAR', '#3aa0ff', 6.25], ['KING!', 'CHAMPION', '#ffe600', -3.6], ['NO.1', 'STRONGEST', '#ff2d8f', 3.6]].forEach(([t, j, c, x]) => put(G, new THREE.PlaneGeometry(.9, 1.26), new THREE.MeshLambertMaterial({ map: posterTex(t, j, c) }), x, 3.4, Z0 + .02));
  for (const [t, j, c, z] of [['RIOT', 'REBEL', '#7dff8a', -3], ['MOSH', 'BRAWL', '#b57bff', .4]]) { put(G, new THREE.PlaneGeometry(.9, 1.26), new THREE.MeshLambertMaterial({ map: posterTex(t, j, c) }), -W + .02, 3.3, z, { ry: Math.PI / 2 }); put(G, new THREE.PlaneGeometry(.9, 1.26), new THREE.MeshLambertMaterial({ map: posterTex(t + '!', j, c) }), W - .02, 3.3, z - 1, { ry: -Math.PI / 2 }); }
  // doors: three clan dojos, the classic entrance, and Sensei's hidden curtain
  for (const sp of LOBBY_SPOTS.filter(s => s.door)) {
    const big = sp.id === 'classic', w = big ? 1.9 : 1.3, x = sp.x;
    if (sp.id === 'sensei') { put(G, new THREE.BoxGeometry(1.5, 2.6, .1), lam(0x2a0e3a), x, 1.3, Z0 + .06); for (let i = 0; i < 3; i++) put(G, new THREE.PlaneGeometry(.46, 1.6), lam(i % 2 ? 0x3a1450 : 0x4a1a64), x - .5 + i * .5, 1.7, Z0 + .13);
      neonSign(G, sp.kj, sp.col, x, 2.9, Z0 + .1, .45, { board: false, refl: false }); continue; }
    put(G, new THREE.BoxGeometry(w + .3, 2.9, .12), lam(0x3a2414), x, 1.45, Z0 + .07);
    put(G, new THREE.PlaneGeometry(w, 2.6), new THREE.MeshLambertMaterial({ color: big ? 0x5a3a22 : 0x2a1a10 }), x, 1.3, Z0 + .14);
    if (big) { put(G, new THREE.PlaneGeometry(w, 1.0), lam(0x1a3a6a), x, 2.1, Z0 + .16); neonSign(G, 'DOJO', 0xffffff, x, 2.15, Z0 + .18, .45, { board: false, refl: false }); }
    const glow = put(G, new THREE.PlaneGeometry(w * 1.2, .5), new THREE.MeshBasicMaterial({ map: glowSpotTex, color: hotc(sp.col, 1.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), x, 3.05, Z0 + .15);
    if (!big) neonSign(G, sp.kj + ' ' + EMOJI[sp.id], sp.col, x, 3.05, Z0 + .2, .42, { board: false, refl: false });
    floorGlow(G, x, Z0 + .8, sp.col, w * 1.4, 1.4, .35);
  }
  D.locks = {};
  for (const sp of LOBBY_SPOTS.filter(s => s.door)) D.locks[sp.id] = put(G, new THREE.PlaneGeometry(.55, .55), new THREE.MeshBasicMaterial({ map: lockTex, transparent: true, depthWrite: false }), sp.x, 1.5, Z0 + .3);
  // shop counter, locker and mirror, card table, trophy shelf, notice board
  put(G, new THREE.BoxGeometry(2.2, 1.05, .8), lam(0x6a4428), 5.3, .52, -2.4, { cast: true }); put(G, new THREE.BoxGeometry(2.3, .08, .9), lam(0x3a2414), 5.3, 1.08, -2.4);
  put(G, new THREE.BoxGeometry(.4, .3, .3), lam(0x2a2a34), 4.8, 1.26, -2.4); for (let i = 0; i < 4; i++) put(G, new THREE.BoxGeometry(.28, .38, .06), lam(pick([0xd8202a, 0x1a6aff, 0xffd23a, 0x8a3aff])), 5.4 + i * .3, 1.31, -2.5, { ry: rnd(-.3, .3) });
  neonSign(G, 'SHOP', 0xffe600, 5.3, 2.2, -2.8, .38, { refl: false });
  for (let i = 0; i < 3; i++) { put(G, new THREE.BoxGeometry(.55, 2, .5), lam([0x3a5a7a, 0x7a2a2a, 0x2a6a4a][i]), -W + .3, 1, -3.2 + i * .58, { cast: true }); put(G, new THREE.BoxGeometry(.02, .5, .3), lam(0x1a1a1a), -W + .56, 1.5, -3.2 + i * .58); }
  put(G, new THREE.PlaneGeometry(.9, 1.6), new THREE.MeshPhongMaterial({ color: 0xcfe0ff, shininess: 150, specular: 0xffffff }), -W + .03, 1.4, -1.1, { ry: Math.PI / 2 });
  put(G, new THREE.BoxGeometry(1.6, .08, 1), lam(0x5a3a22), -2.6, .55, 1.3, { cast: true }); for (const [dx, dz] of [[-.7, -.4], [.7, -.4], [-.7, .4], [.7, .4]]) put(G, new THREE.BoxGeometry(.08, .55, .08), lam(0x3a2414), -2.6 + dx, .27, 1.3 + dz);
  for (let i = 0; i < 6; i++) put(G, new THREE.PlaneGeometry(.18, .25), new THREE.MeshBasicMaterial({ map: backTex }), -2.6 + rnd(-.6, .6), .6, 1.3 + rnd(-.35, .35), { rx: -Math.PI / 2, rz: rnd(-1, 1) });
  put(G, new THREE.BoxGeometry(.4, 2.4, 2.2), lam(0x5a3a22), W - .2, 1.2, 1.4); for (const y of [.7, 1.4, 2.1]) put(G, new THREE.BoxGeometry(.5, .06, 2.2), lam(0x3a2414), W - .3, y, 1.4);
  D.trophies = new THREE.Group(); G.add(D.trophies);
  put(G, new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshLambertMaterial({ map: canvasTex(128, 96, g => { g.fillStyle = '#b8875a'; g.fillRect(0, 0, 128, 96); for (let i = 0; i < 9; i++) { g.fillStyle = pick(['#fff', '#ffe600', '#ffb0d0', '#bfe8ff']); g.save(); g.translate(rnd(12, 116), rnd(10, 86)); g.rotate(rnd(-.2, .2)); g.fillRect(-12, -9, 24, 18); g.fillStyle = '#333'; for (let k = 0; k < 3; k++) g.fillRect(-9, -5 + k * 5, rnd(8, 18), 1.5); g.fillStyle = '#e60012'; ell(g, 0, -10, 2, 2); g.restore(); } }) }), -W + .03, 2, 1.4, { ry: Math.PI / 2 });
  // training corner: a punching bag and a wooden dummy
  const bagPiv = new THREE.Group(); bagPiv.position.set(3.2, 4.2, 1.6); G.add(bagPiv); put(bagPiv, new THREE.CylinderGeometry(.015, .015, 1.4, 4), lam(0x888888), 0, -.7, 0);
  put(bagPiv, new THREE.CylinderGeometry(.3, .3, 1.3, 10), new THREE.MeshPhongMaterial({ color: 0xb3121f, shininess: 40 }), 0, -2.05, 0, { cast: true });
  const dummy = new THREE.Group(); dummy.position.set(4.6, 0, 2.3); G.add(dummy);
  put(dummy, new THREE.CylinderGeometry(.2, .24, 1.7, 10), lam(0x8a5a32), 0, .85, 0, { cast: true }); for (const [y, ry] of [[1.3, 0], [1.0, 1.2], [.6, -.8]]) put(dummy, new THREE.CylinderGeometry(.04, .04, .6, 6), lam(0x6a4424), Math.sin(ry) * .3, y, Math.cos(ry) * .3, { rz: Math.PI / 2, ry });
  D.bag = { o: bagPiv, th: 0, w: 0 }; D.dummy = { o: dummy, th: 0, w: 0 };
  // plants, lanterns, a ceiling fan, dust in the light, and a cat asleep on a mat
  for (const [x, z] of [[-6.4, -4.8], [6.5, -4.6], [6.4, 2.9], [-6.5, 2.9]]) { put(G, new THREE.CylinderGeometry(.25, .2, .45, 8), lam(0x8a3a1a), x, .22, z); for (let i = 0; i < 6; i++) put(G, new THREE.ConeGeometry(.12, .9, 4), lam(0x2a6a2a), x + rnd(-.15, .15), .8, z + rnd(-.15, .15), { rx: rnd(-.4, .4), rz: rnd(-.4, .4) }); }
  for (const [x, z] of [[-3.6, -3.2], [3.6, -3.2]]) paperLantern(G, x, 4.4, z, 0xd9302a, 1.1);
  const fan = new THREE.Group(); fan.position.set(0, 5.2, -1); G.add(fan); put(fan, new THREE.CylinderGeometry(.15, .15, .2, 8), lam(0x2a2a2a), 0, 0, 0);
  for (let i = 0; i < 4; i++) put(fan, new THREE.BoxGeometry(1.4, .02, .22), lam(0x5a3a22), Math.cos(i * Math.PI / 2) * .75, -.05, Math.sin(i * Math.PI / 2) * .75, { ry: -i * Math.PI / 2 });
  const beam = put(G, new THREE.ConeGeometry(2.4, 6, 16, 1, true), addMat(0xffe2b0, .05), -1, 3, -1.5); beam.rotation.z = .3;
  const dust = new Field(G, { n: 60, tile: 0, colors: [0xffe2b0], size: .05, box: [-4, 3, .3, 5, -4, 2], vel: [.04, .03, 0], sway: .1, blend: 'add', alpha: .6, twinkle: .8 });
  const cat = new THREE.Group(); cat.position.set(.6, .05, -.3); cat.rotation.y = .6; G.add(cat);
  const fur = lam(0xe8a050); put(cat, new THREE.SphereGeometry(.22, 8, 6), fur, 0, .12, 0, { s: [1.2, .55, .8], cast: true }); put(cat, new THREE.SphereGeometry(.12, 8, 6), fur, .26, .12, .05);
  for (const s of [-1, 1]) put(cat, new THREE.ConeGeometry(.04, .08, 4), fur, .28, .24, .05 + s * .06);
  put(cat, new THREE.TorusGeometry(.18, .035, 5, 10, Math.PI), fur, -.1, .06, .12, { rx: Math.PI / 2 });
  const zzz = put(G, new THREE.PlaneGeometry(.35, .35), new THREE.MeshBasicMaterial({ map: neonTex('z z'), color: 0xffffff, transparent: true, depthWrite: false }), .8, .7, -.3);
  upd.push((dt, t) => {
    fan.rotation.y += dt * 2.4; dust.update(dt, t); cat.scale.y = 1 + Math.sin(t * 2.2) * .04; zzz.position.y = .65 + (t * .2 % .4); zzz.material.opacity = 1 - (t * .2 % .4) / .4;
    for (const o of [D.bag, D.dummy]) { o.w += (-o.th * 30 - o.w * 3) * dt; o.th += o.w * dt; o.o.rotation.z = o.th; }
  });
  stageUpdate(D, G, upd);
  return D;
}
Object.assign(DOJO_BUILD, { alley: buildAlley, rooftop: buildRooftop, garage: buildGarage, code: buildCode, punk: buildPunk, lobby: buildLobby });
Object.assign(DOJOS, {
  alley: { name: 'Neon Alley', kanji: 'ALLEY' }, rooftop: { name: 'Rooftop Skyline', kanji: 'ROOF' }, garage: { name: 'Parking Garage B2', kanji: 'B2' },
  code: { name: 'Code Rain', kanji: 'CODE' }, punk: { name: 'Punk Poster Shop', kanji: 'PUNK' }, lobby: { name: 'Fight Gym Lobby', kanji: 'GYM' },
});
const STAGES = ['alley', 'rooftop', 'garage', 'code', 'punk'];
