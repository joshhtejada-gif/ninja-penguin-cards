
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
    for (let i = 0; i < 7; i++) { const z = 1 - i * 4.4, txt = pick(['ラーメン', 'カラオケ', '居酒屋', 'ゲーム', 'バー', '寿司', '薬', '本', '占い']);
      neonSign(G, txt, pick([0xff2a6d, 0x05d9e8, 0xffd23a, 0x7dff8a, 0xb57bff]), s * 5.4, rnd(2.6, 4.6), z, .55, { vertical: true, ry: 0, flicker: Math.random() < .3 ? rnd(1, 9) : 0 }); }
    for (let i = 0; i < 4; i++) put(G, new THREE.BoxGeometry(.7, .5, .5), new THREE.MeshLambertMaterial({ color: 0x8a8a96 }), s * 5.7, rnd(1.6, 3.4), -i * 5 - 1); // AC units
    put(G, new THREE.CylinderGeometry(.08, .08, 30, 6), new THREE.MeshLambertMaterial({ color: 0x3a3a44 }), s * 5.6, 5.2, -12, { rx: Math.PI / 2 }); // pipes
  }
  neonSign(G, 'ネオン横丁', 0xff2a6d, 0, 5.2, -24, 1.6, {});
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
  neonSign(G, '東京', 0xff2a6d, -14, 8, -40, 4, { refl: false }); neonSign(G, 'ネオンシティ', 0x05d9e8, 10, 6, -46, 2.4, { refl: false, flicker: 3 });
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
  neonSign(G, 'P2 · 地下駐車場', 0x7dff8a, 0, 3.6, -23.8, .7, {});
  neonSign(G, 'DRIFT', 0xff2a6d, -7, 3.4, -23.8, .9, { flicker: 5 });
  const smoke = new Field(G, { n: 50, tile: 0, colors: [0xd8d8e8], size: .9, box: [-10, 10, 0, 1.4, -12, -4], vel: [.3, .08, 0], sway: .4, alpha: .1 });
  upd.push((dt, t) => smoke.update(dt, t));
  stageUpdate(D, G, upd);
  return D;
}
// ---------- green code-rain digital world ----------
const glyphTex = canvasTex(512, 512, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; g.font = `900 52px ${JPF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ハヒフヘホマミムメモヤユヨラリルレロワヲン'; for (let i = 0; i < 64; i++) g.fillText(chars[i % chars.length], (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 34); });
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
  neonSign(G, 'SYSTEM // 電脳', 0x30ff80, 0, 7.5, -20, 1.4, { board: false, refl: false, flicker: 2 });
  const bits = new Field(G, { n: 90, tile: 0, colors: [0x30ff80, 0xaaffcc], size: .08, box: [-12, 12, 0, 8, -14, 3], vel: [0, .5, 0], sway: .1, blend: 'add', alpha: .8, twinkle: 1 });
  upd.push((dt, t) => { cubes.forEach((c, i) => { c.rotation.x += dt * (.2 + i * .03); c.rotation.y += dt * .3; }); bits.update(dt, t); });
  stageUpdate(D, G, upd);
  return D;
}
// ---------- punk poster shop ----------
function posterWall() {
  return canvasTex(1024, 512, g => {
    g.fillStyle = '#1a1416'; g.fillRect(0, 0, 1024, 512);
    const words = ['NO FUTURE', 'RIOT!', 'SKULL KIDS', 'LOUD', 'ANARCHY', 'パンク', 'DIY OR DIE', 'NOISE', 'TOKYO CRASH', '反逆', 'MOSH', 'LIVE TONITE'];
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
  neonSign(G, 'ロック', 0x05d9e8, 6.2, 4.2, -7.85, .8, { board: false });
  neonSign(G, 'RECORDS', 0xffd23a, -2.2, 6.9, -7.85, .55, { board: false, font: 'Impact,sans-serif' });
  for (const x of [-5, 0, 5]) { const c = put(G, new THREE.ConeGeometry(1.6, 7, 16, 1, true), addMat(pick([0xff2a6d, 0x05d9e8, 0xffd23a]), .06), x, 4.4, -3); c.rotation.z = rnd(-.25, .25); floorGlow(G, x, -2, 0xff6ab0, 3.5, 3.5, .25); }
  const dust = new Field(G, { n: 60, tile: 0, colors: [0xffc0e0], size: .05, box: [-8, 8, .3, 7, -7, 2], vel: [.04, .03, 0], sway: .1, blend: 'add', alpha: .5, twinkle: .8 });
  upd.push((dt, t) => dust.update(dt, t));
  stageUpdate(D, G, upd);
  return D;
}
// ---------- the street hub: a long neon street with an alley to each dojo ----------
const HUB_GATES = [{ d: 'classic', x: -26, kj: '道場', col: 0xffd76a }, { d: 'fire', x: -13, kj: '炎', col: 0xff5a1a }, { d: 'water', x: 13, kj: '水', col: 0x3aa0ff }, { d: 'snow', x: 26, kj: '雪', col: 0xdff4ff }, { d: 'sensei', x: 38, kj: '師', col: 0xb57bff }];
function buildStreet() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'street', sky: NIGHT, ...TOKYO_LIGHT, fog: [0x140a24, 18, 80] };
  put(G, new THREE.PlaneGeometry(110, 50), wetMat(asphaltTex(20)), 0, 0, -6, { rx: -Math.PI / 2, recv: true });
  for (let x = -50; x < 50; x += 4) put(G, new THREE.PlaneGeometry(2, .14), new THREE.MeshBasicMaterial({ color: 0xd8d8c8 }), x, .013, 3.2, { rx: -Math.PI / 2 });
  put(G, new THREE.BoxGeometry(110, .16, 3), new THREE.MeshLambertMaterial({ color: 0x4a4656 }), 0, .08, -3.6, { recv: true }); // sidewalk
  const gateX = HUB_GATES.map(g => g.x);
  for (let x = -48; x < 48; x += 4.2) { // storefronts, skipping the alley mouths
    if (gateX.some(gx => Math.abs(gx - x) < 3.2)) continue;
    const h = rnd(6, 13); building(G, x, -8, 4, h, 6, { lit: .4, col: pick([0x2a2838, 0x302a3a, 0x24283a]) });
    const shop = pick(['ramen', 'kombini', 'arcade', 'karaoke', 'bar', 'plain', 'plain']);
    const fc = { ramen: 0xff7a1a, kombini: 0xf4f4f0, arcade: 0xb57bff, karaoke: 0xff2a6d, bar: 0x05d9e8, plain: 0xffd23a }[shop];
    put(G, new THREE.PlaneGeometry(3.4, 1.9), new THREE.MeshBasicMaterial({ color: hotc(shop === 'kombini' ? 0xeaf6ff : 0xffd8a0, shop === 'kombini' ? 1.5 : .55) }), x, 1.15, -4.98);
    if (shop === 'kombini') { neonSign(G, 'NEKO MART 24', 0x2fbf71, x, 2.55, -4.9, .45, {}); put(G, new THREE.BoxGeometry(3.8, .12, .3), new THREE.MeshBasicMaterial({ color: hotc(0xff7a1a, 2) }), x, 2.2, -4.85); floorGlow(G, x, -2.5, 0xeaf6ff, 5, 4, .45); }
    else neonSign(G, { ramen: 'ラーメン', arcade: 'ゲームセンター', karaoke: 'カラオケ', bar: 'BAR', plain: pick(['居酒屋', '寿司', '喫茶', '本屋']) }[shop], fc, x + rnd(-.6, .6), rnd(2.6, 3.4), -4.85, .5, { flicker: Math.random() < .2 ? rnd(1, 9) : 0 });
    if (Math.random() < .5) neonSign(G, pick(['夜', '酒', '湯', '光', '夢']), pick([0xff2a6d, 0x05d9e8, 0xffd23a]), x + 1.7, rnd(4, 6.5), -4.7, .5, { vertical: true, refl: false });
  }
  for (const g of HUB_GATES) { // alley mouths with neon gates to each dojo
    const x = g.x;
    put(G, new THREE.PlaneGeometry(4.6, 14), new THREE.MeshBasicMaterial({ color: 0x07050c }), x, 5, -11);
    floorGlow(G, x, -9, g.col, 3.6, 8, .5);
    for (const s of [-1, 1]) put(G, new THREE.BoxGeometry(.3, 4.2, .3), new THREE.MeshLambertMaterial({ color: 0x14121c }), x + s * 2, 2.1, -4.6);
    put(G, new THREE.BoxGeometry(4.6, .3, .3), new THREE.MeshBasicMaterial({ color: hotc(g.col, 1.8) }), x, 4.2, -4.6);
    neonSign(G, g.kj, g.col, x, 3.2, -4.5, .9, {});
    neonSign(G, `${DOJOS[g.d].name.toUpperCase()} ↑`, g.col, x, 4.75, -4.5, .38, { font: 'Impact,sans-serif', refl: false });
    const lt = put(G, new THREE.ConeGeometry(2.2, 9, 16, 1, true), addMat(g.col, .06), x, 4, -10); lt.rotation.x = .25;
  }
  for (const x of [-34, -19, -6, 6, 19, 32]) lampPost(G, x, -3.3);
  vending(G, -8.6, -4.4, 0, 0xd8202a); vending(G, -7.6, -4.4, 0, 0x1a6aff); vending(G, 8, -4.4, 0, 0xf4f4f0); vending(G, 31, -4.4, 0, 0x2fbf71);
  carMesh(G, -20, -1.6, Math.PI / 2, 0xd8202a, 0xff2a6d); carMesh(G, 6.5, -1.6, Math.PI / 2, 0xf4f4f0, 0x05d9e8); carMesh(G, 21, -1.6, -Math.PI / 2, 0x121214, 0x7dff8a); carMesh(G, -33, -1.6, Math.PI / 2, 0xffd23a, 0xb57bff);
  for (let i = 0; i < 5; i++) chochinRow(G, -46 + i * 20, -36 + i * 20, 6.8, -4.6, pick([0xff3a2a, 0xffb02a]));
  for (let i = 0; i < 30; i++) building(G, rnd(-60, 60), rnd(-24, -40), rnd(5, 10), rnd(14, 34), 6, { lit: .45 }); // the city behind
  neonSign(G, '新宿ネオン通り', 0xff2a6d, 0, 9.5, -14, 1.8, { refl: false });
  upd.push(rainSystem(G, [-16, 16, 0, 12, -10, 7], 650));
  const rain = upd[0]; D.follow = x => { /* rain follows the camera along the street */ G.children.forEach(o => { if (o.isLineSegments) o.position.x = x; }); };
  stageUpdate(D, G, upd);
  return D;
}
Object.assign(DOJO_BUILD, { alley: buildAlley, rooftop: buildRooftop, garage: buildGarage, code: buildCode, punk: buildPunk, street: buildStreet });
Object.assign(DOJOS, {
  alley: { name: 'Neon Alley', kanji: '横丁' }, rooftop: { name: 'Rooftop Skyline', kanji: '屋上' }, garage: { name: 'Parking Garage B2', kanji: '駐車場' },
  code: { name: 'Code Rain', kanji: '電脳' }, punk: { name: 'Punk Poster Shop', kanji: 'パンク' }, street: { name: 'Neon Street', kanji: '通り' },
});
const STAGES = ['alley', 'rooftop', 'garage', 'code', 'punk'];
