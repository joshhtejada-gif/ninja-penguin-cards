
// ---------- penguins ----------
function makePenguin() {
  const g = new THREE.Group();
  const M = c => toon(c);
  const mats = { body: M(0x1c1f2a), eye: M(0x111111), white: M(0xf4f4f0), orange: M(0xf39a1e), band: M(0xd8343a), belt: M(0xf4f4f4) };
  const gold = toon(0xffd76a, { emissive: 0x3a2a00, emissiveIntensity: .4 });
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.castShadow = true;
    if (m !== mats.eye) outline(mesh, m === mats.white ? .8 : 1);
    g.add(mesh); return mesh;
  };
  add(new THREE.SphereGeometry(.55, 32, 24), mats.body, 0, .75, 0, 1, 1.25, .9);
  add(new THREE.SphereGeometry(.45, 32, 24), mats.white, 0, .7, .2, 1, 1.15, .7);
  add(new THREE.SphereGeometry(.4, 32, 24), mats.body, 0, 1.55, 0);
  add(new THREE.SphereGeometry(.3, 24, 16), mats.white, 0, 1.52, .17, 1.05, .85, .8);
  const eye = new THREE.SphereGeometry(.05, 12, 8);
  add(eye, mats.eye, -.11, 1.6, .4); add(eye, mats.eye, .11, 1.6, .4);
  const beak = add(new THREE.ConeGeometry(.08, .22, 12), mats.orange, 0, 1.48, .45);
  beak.rotation.x = Math.PI / 2;
  const headband = add(new THREE.TorusGeometry(.4, .055, 8, 32), mats.band, 0, 1.72, 0);
  headband.rotation.x = Math.PI / 2;
  const tails = [];
  for (const s of [-1, 1]) {
    const t = add(new THREE.BoxGeometry(.06, .34, .04), mats.band, s * .06, 1.58, -.42);
    t.rotation.z = s * .4; tails.push(t);
  }
  // martial-arts belt with a knot
  const beltRing = add(new THREE.TorusGeometry(.53, .055, 8, 40), mats.belt, 0, .52, 0, 1, 1.05, 1);
  beltRing.rotation.x = Math.PI / 2;
  const stripe = add(new THREE.TorusGeometry(.535, .016, 6, 40), gold, 0, .52, 0, 1, 1.07, 1);
  stripe.rotation.x = Math.PI / 2;
  add(new THREE.BoxGeometry(.14, .1, .06), mats.belt, 0, .52, .57);
  for (const s of [-1, 1]) {
    const t = add(new THREE.BoxGeometry(.05, .22, .03), mats.belt, s * .05, .41, .57);
    t.rotation.z = s * .3;
  }
  const flippers = [];
  for (const s of [-1, 1]) {
    const f = add(new THREE.SphereGeometry(.2, 16, 12), mats.body, s * .55, .85, 0, .35, 1, .6);
    f.rotation.z = s * .3; flippers.push(f);
  }
  const foot = new THREE.SphereGeometry(.15, 16, 8);
  add(foot, mats.orange, -.2, .05, .15, 1, .35, 1.4); add(foot, mats.orange, .2, .05, .15, 1, .35, 1.4);
  const acc = new THREE.Group(); g.add(acc);
  scene.add(g);
  return { blob: blobShadow(), g, acc, tails, flippers, mats, stripe, t: Math.random() * 6, hop: 0, atk: 0, atkDir: 1, kb: 0, kbDir: 1, cheer: 0,
    baseX: 0, offX: 0, rotY: 0, fly: 0, flyDir: 1, down: 0, showcase: false, anims: [], aura: 0, auraT: 0 };
}
function setBelt(p, b) { p.mats.belt.color.setHex(BELTS[b][1]); p.stripe.visible = b === 8; }

function buildItem(p, id, color) {
  const grp = new THREE.Group();
  const std = (c, o = {}) => toon(c, o);
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, parent = grp) => {
    const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); mesh.castShadow = true;
    if (geo.type !== 'PlaneGeometry' && geo.type !== 'ShapeGeometry' && !(m.isMeshBasicMaterial)) outline(mesh, .8);
    parent.add(mesh); return mesh;
  };
  const HP = Math.PI / 2;
  if (id === 'scarf') {
    const m = std(color ?? 0xd8343a);
    add(new THREE.TorusGeometry(.37, .085, 10, 32), m, 0, 1.17, 0, HP);
    const tail = add(new THREE.BoxGeometry(.15, .42, .05), m, .2, .95, .37, .25, 0, .15);
    p.anims.push({ m: tail, k: 'swing', base: .15 });
  } else if (id === 'cape') {
    const m = std(color ?? 0xc0392b, { side: THREE.DoubleSide });
    add(new THREE.TorusGeometry(.36, .05, 8, 28), m, 0, 1.2, 0, HP);
    const piv = new THREE.Group(); piv.position.set(0, 1.2, -.42); grp.add(piv);
    const geo = new THREE.PlaneGeometry(.95, 1.15, 1, 4); geo.translate(0, -.575, 0);
    add(geo, m, 0, 0, 0, 0, 0, 0, piv);
    p.anims.push({ m: piv, k: 'cape' });
  } else if (id === 'katana') {
    const k = new THREE.Group(); k.position.set(.05, 1.0, -.52); k.rotation.z = .75; grp.add(k);
    add(new THREE.BoxGeometry(.09, 1.0, .06), std(0x1a1a1a), 0, 0, 0, 0, 0, 0, k);
    add(new THREE.CylinderGeometry(.1, .1, .03, 16), std(0xffd76a, { metalness: .6 }), 0, .51, 0, 0, 0, 0, k);
    add(new THREE.CylinderGeometry(.04, .04, .34, 10), std(0x6b1a1a), 0, .7, 0, 0, 0, 0, k);
    add(new THREE.SphereGeometry(.045, 8, 6), std(0xffd76a, { metalness: .6 }), 0, .88, 0, 0, 0, 0, k);
  } else if (id === 'wings') {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0); sh.quadraticCurveTo(.5, .7, 1.05, .55); sh.lineTo(.85, .25); sh.lineTo(.95, .05);
    sh.lineTo(.7, -.08); sh.lineTo(.72, -.3); sh.lineTo(.45, -.2); sh.quadraticCurveTo(.2, -.25, 0, -.1);
    const geo = new THREE.ShapeGeometry(sh);
    const m = std(color ?? 0x8a1f2a, { side: THREE.DoubleSide });
    for (const s of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(s * .18, 1.1, -.4); piv.scale.x = s; grp.add(piv);
      add(geo, m, 0, 0, 0, 0, 0, 0, piv);
      p.anims.push({ m: piv, k: 'wing', s });
    }
  } else if (id === 'shades') {
    const m = std(0x111111, { roughness: .1, metalness: .6 });
    add(new THREE.BoxGeometry(.17, .11, .05), m, -.11, 1.61, .4, 0, -.28);
    add(new THREE.BoxGeometry(.17, .11, .05), m, .11, 1.61, .4, 0, .28);
    add(new THREE.BoxGeometry(.08, .025, .03), m, 0, 1.63, .43);
  } else if (id === 'kasa') {
    const m = std(0xd9b56a, { roughness: .9 });
    add(new THREE.ConeGeometry(.78, .34, 28), m, 0, 2.0, 0, .06);
    add(new THREE.SphereGeometry(.05, 8, 6), std(0x8a5a2b), 0, 2.18, .01);
  } else if (id === 'patch') {
    const m = std(0x111111);
    add(new THREE.CylinderGeometry(.075, .075, .03, 16), m, -.11, 1.6, .42, HP);
    add(new THREE.TorusGeometry(.405, .014, 6, 32), m, 0, 1.62, 0, HP, 0, .35);
  } else if (id === 'horns') {
    const m = std(color ?? 0xc0392b);
    for (const s of [-1, 1]) add(new THREE.ConeGeometry(.075, .34, 12), m, s * .22, 1.92, .02, 0, 0, -s * .45);
  } else if (id === 'helmet') {
    const m = std(0x2a2a35, { metalness: .5, roughness: .35 }), gm = std(0xffd76a, { metalness: .7, roughness: .3 });
    add(new THREE.SphereGeometry(.45, 24, 12, 0, Math.PI * 2, 0, HP), m, 0, 1.66, 0);
    add(new THREE.CylinderGeometry(.5, .56, .2, 24, 1, true, Math.PI * .6, Math.PI * .8), std(0x2a2a35, { side: THREE.DoubleSide, metalness: .5 }), 0, 1.6, 0);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(.05, .38, .02), gm, s * .11, 2.0, .36, 0, 0, -s * .5);
    add(new THREE.CylinderGeometry(.06, .06, .02, 16), gm, 0, 1.86, .42, HP);
  } else if (id === 'crown') {
    const gm = std(0xffd76a, { metalness: .8, roughness: .25, side: THREE.DoubleSide });
    add(new THREE.CylinderGeometry(.25, .22, .16, 20, 1, true), gm, 0, 1.98, 0);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      add(new THREE.ConeGeometry(.05, .14, 8), gm, Math.sin(a) * .245, 2.12, Math.cos(a) * .245);
      add(new THREE.SphereGeometry(.03, 8, 6), std(i % 2 ? 0xe23b3b : 0x3a86ff, { roughness: .1 }), Math.sin(a) * .25, 1.98, Math.cos(a) * .25);
    }
  } else if (id === 'mask') {
    const m = std(color ?? 0x1a1a2a, { roughness: .8 });
    add(new THREE.SphereGeometry(.425, 28, 12, 0, Math.PI * 2, 0, 1.25), m, 0, 1.55, 0);
    add(new THREE.SphereGeometry(.425, 28, 12, 0, Math.PI * 2, 1.66, Math.PI - 1.66), m, 0, 1.55, 0);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(.07, .3, .03), m, s * .07, 1.45, -.42, 0, 0, s * .35);
  } else if (id === 'flames') {
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2, f = add(new THREE.ConeGeometry(.1, .45, 10), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffb300 : 0xff4a00 }),
        Math.sin(a) * .2, 2.05, Math.cos(a) * .2);
      f.castShadow = false; p.anims.push({ m: f, k: 'flame', s: a });
    }
  } else if (id === 'icecrown') {
    const m = std(0xcfefff, { roughness: .1, metalness: .2, emissive: 0x3a6f8f, transparent: true, opacity: .92 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, h = i % 2 ? .26 : .42; add(new THREE.ConeGeometry(.05, h, 8), m, Math.sin(a) * .3, 1.86 + h / 2, Math.cos(a) * .3); }
  } else if (id === 'visor') {
    add(new THREE.CylinderGeometry(.43, .43, .15, 24, 1, true, -1.2, 2.4),
      std(0x9fe8ff, { metalness: 1, roughness: .08, emissive: 0x2a6080, side: THREE.DoubleSide }), 0, 1.61, 0);
  } else if (id === 'cloud') {
    const cg = new THREE.Group(); cg.position.set(0, 2.35, 0); grp.add(cg);
    const m = std(0x6b7280, { roughness: 1 });
    [[0, 0, 0, .22], [.22, -.03, 0, .17], [-.22, -.03, 0, .17], [.08, .1, -.05, .16]].forEach(([x, y, z, r]) => add(new THREE.SphereGeometry(r, 14, 10), m, x, y, z, 0, 0, 0, cg));
    const bolt = new THREE.Group(); cg.add(bolt);
    const bm = new THREE.MeshBasicMaterial({ color: 0xffe14a });
    add(new THREE.BoxGeometry(.05, .2, .03), bm, .05, -.25, .05, 0, 0, .4, bolt);
    add(new THREE.BoxGeometry(.05, .2, .03), bm, .03, -.4, .05, 0, 0, -.4, bolt);
    p.anims.push({ m: cg, k: 'cloud', bolt });
  } else if (id === 'senseihat') {
    add(new THREE.ConeGeometry(.95, .3, 32), std(0xcaa364, { roughness: .9 }), 0, 2.02, 0, .05);
    add(new THREE.CylinderGeometry(.41, .41, .07, 24), std(0x3a2416), 0, 1.86, 0);
  } else if (id === 'beard') {
    const w = std(0xc9cdd2, { roughness: 1 });
    const b = add(new THREE.ConeGeometry(.24, .95, 16), w, 0, .98, .5, Math.PI - .15);
    b.scale.z = .5;
    for (const s of [-1, 1]) {
      const mu = add(new THREE.SphereGeometry(1, 10, 8), w, s * .11, 1.41, .45, 0, 0, -s * .45); mu.scale.set(.13, .04, .05);
      add(new THREE.BoxGeometry(.13, .035, .03), w, s * .12, 1.7, .38, 0, 0, s * .25);
    }
  }
  p.acc.add(grp);
}
function disposeObj(o) {
  if (o.parent) o.parent.remove(o);
  o.traverse(m => { if (m.userData.outline) return; if (m.geometry) m.geometry.dispose(); if (m.material && !Array.isArray(m.material)) m.material.dispose(); });
}
function setLook(p, L) {
  const m = p.mats;
  m.body.color.setHex(L.body ?? 0x1c1f2a);
  m.body.metalness = L.metal ? .35 : 0; m.body.roughness = L.metal ? .28 : .6;
  m.body.emissive.setHex(L.metal ? 0x2a3038 : 0);
  const op = L.ghost ? .42 : 1;
  for (const k of ['body', 'white', 'orange', 'eye', 'band', 'belt']) { m[k].transparent = op < 1; m[k].opacity = op; m[k].needsUpdate = true; }
  m.band.color.setHex(L.band ?? 0xd8343a);
  m.eye.color.setHex(L.eye || 0x111111); m.eye.emissive.setHex(L.eye || 0);
  while (p.acc.children.length) disposeObj(p.acc.children[0]);
  p.anims = [];
  if (L.head) buildItem(p, L.head, L.headColor);
  if (L.back) buildItem(p, L.back, L.backColor);
  if (L.beard) buildItem(p, 'beard');
  p.aura = L.aura || 0;
  p.g.traverse(o => { if (o.userData.outline) o.visible = !L.ghost; });
}
function playerLook() {
  return { band: (BAND_COLORS.find(b => b.id === S.cust.band) || BAND_COLORS[0]).c, head: S.cust.head, back: S.cust.back };
}
const playerPeng = makePenguin();
const oppPeng = makePenguin();
playerPeng.rotY = .5;
oppPeng.rotY = -.5;
setBelt(playerPeng, S.belt);
setLook(playerPeng, playerLook());

function animPenguin(p, dt) {
  p.t += dt;
  let y = Math.abs(Math.sin(p.t * 3)) * .04, rz = 0, flap = Math.sin(p.t * 3) * .1, ox = 0;
  if (p.hop > 0) {
    p.hop = Math.max(0, p.hop - dt);
    const k = 1 - p.hop / .7;
    y = Math.sin(k * Math.PI) * .6;
    flap = Math.sin(k * Math.PI) * 1.2;
  }
  if (p.cheer > 0) {
    p.cheer = Math.max(0, p.cheer - dt);
    y = Math.abs(Math.sin(p.cheer * 7)) * .5;
    flap = 1.4 + Math.sin(p.cheer * 14) * .3;
  }
  if (p.atk > 0) { // wind up and swing toward the target
    p.atk = Math.max(0, p.atk - dt);
    const f = Math.sin((1 - p.atk / .5) * Math.PI);
    rz = -p.atkDir * .3 * f;
    flap = 1.6 * f;
  }
  if (p.kb > 0) { // knocked back: quick shove away, slow recovery
    p.kb = Math.max(0, p.kb - dt);
    const u = 1 - p.kb / .9;
    const f = u < .15 ? u / .15 : 1 - (u - .15) / .85;
    const e = f * f * (3 - 2 * f);
    ox = p.kbDir * .7 * e;
    rz = -p.kbDir * .4 * e;
    y = .15 * Math.sin(Math.PI * Math.min(1, u / .3));
  }
  if (p.fly > 0) { // boss defeated: sent flying across the dojo
    p.fly = Math.max(0, p.fly - dt);
    const u = 1 - p.fly / 1.6;
    ox = p.flyDir * 2.6 * u; y = Math.sin(u * Math.PI) * 2.2; rz = -p.flyDir * u * Math.PI * 2.5;
    flap = 2;
    if (p.fly === 0) p.down = 1;
  } else if (p.down) { ox = p.flyDir * 2.6; y = .35; rz = -p.flyDir * Math.PI / 2; flap = .2; }
  p.g.position.set(p.baseX + p.offX + ox, y, 0);
  p.blob.position.x = p.g.position.x; p.blob.scale.setScalar(Math.max(.35, 1 - y * .5)); p.blob.material.opacity = .6 * Math.max(.3, 1 - y * .6);
  p.g.rotation.z = rz;
  p.g.rotation.y = p.showcase ? p.rotY + p.t * .9 : p.rotY;
  p.flippers[0].rotation.z = -.3 - flap;
  p.flippers[1].rotation.z = .3 + flap;
  p.tails[0].rotation.z = -.4 + Math.sin(p.t * 5) * .15;
  p.tails[1].rotation.z = .4 + Math.sin(p.t * 5 + 1) * .15;
  for (const a of p.anims) {
    if (a.k === 'cape') a.m.rotation.x = -.18 - Math.abs(Math.sin(p.t * 2.2)) * .12 - (p.hop > 0 || p.kb > 0 ? .3 : 0);
    else if (a.k === 'swing') a.m.rotation.z = a.base + Math.sin(p.t * 3) * .15;
    else if (a.k === 'wing') a.m.rotation.y = -(.35 + Math.sin(p.t * 2.5) * .25);
    else if (a.k === 'flame') a.m.scale.set(1, .8 + .35 * Math.abs(Math.sin(p.t * 9 + a.s * 3)), 1);
    else if (a.k === 'cloud') { a.m.position.y = 2.35 + Math.sin(p.t * 1.5) * .05; a.bolt.visible = Math.sin(p.t * 7) > .55; }
  }
  if (p.aura) {
    p.auraT -= dt;
    if (p.auraT <= 0) {
      p.auraT = .07;
      burst(new THREE.Vector3(p.g.position.x + rnd(-.5, .5), rnd(.2, 1.8), rnd(-.3, .3)), 1, [p.aura], { speed: .2, size: .06, life: .9, grav: -.8, up: 0 });
    }
  }
}

