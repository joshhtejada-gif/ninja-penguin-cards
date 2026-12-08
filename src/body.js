
// ---------- building a human fighter from a look (body, face, hair, clothes) ----------
function makePenguin() { // (kept the old name: every fighter in the game is made here)
  const g = new THREE.Group();
  scene.add(g);
  const pose = () => ({ x: 0, y: 0, z: 0, rotY: 0, lean: 0, tilt: 0, sq: 1, hx: 0, hy: 0, hz: 0, aL: [0, 0, -.12, 0], aR: [0, 0, .12, 0], lL: [0, 0], lR: [0, 0] });
  const p = { human: true, blob: blobShadow(), g, mats: {}, tmp: [], springs: [], anims: [], t: Math.random() * 6, hop: 0, atk: 0, atkDir: 1, kb: 0, kbDir: 1, cheer: 0, fly: 0, flyDir: 1, down: 0,
    showcase: false, baseX: 0, offX: 0, rotY: 0, aura: 0, auraT: 0, act: null, idleT: rnd(3, 7), idleStyle: pick(['tap', 'stretch', 'bow', 'look']),
    cur: pose(), tgt: pose(), mkPose: pose, face: EXPR.neutral.slice(), faceTmp: null, faceTmpT: 0, blinkT: rnd(1, 4), blink: 0, breathT: rnd(0, 2),
    lastPos: new THREE.Vector3(), vel: new THREE.Vector3(), acc: new THREE.Vector3(), tearT: 0, look: new THREE.Vector3(0, 1.4, 8), mouth: new THREE.Vector3(0, -.08, .2) };
  buildFighter(p, defaultLook());
  return p;
}
function setBelt(p, b) { p.rank = b; if (p.mats.belt) { p.mats.belt.color.setHex(BELTS[b][1]); p.stripe.visible = b === 8; } }
function setLook(p, L) { buildFighter(p, Object.assign(defaultLook(), L)); if (p.rank !== undefined) setBelt(p, p.rank); }
function buildFighter(p, L) {
  if (p.body) disposeObj(p.body);
  p.tmp = []; p.springs = []; p.anims = []; p.L = L;
  const body = p.body = new THREE.Group(); p.g.add(body);
  const B = BUILDS[L.build] || BUILDS.athletic, fem = L.sex === 'f';
  const H = B.h * (fem ? .96 : 1), sw = B.w * (fem ? .86 : 1), hw = B.w * (fem ? 1.05 : .96), A = B.a * (fem ? .84 : 1), Lg = B.l * (fem ? .95 : 1);
  const op = L.ghost ? .45 : 1, ghost = m => { if (op < 1) { m.transparent = true; m.opacity = op; } return m; };
  const skin = ghost(new THREE.MeshPhongMaterial({ color: L.skin, shininess: 24, specular: 0x2a2420 }));
  const top = TOPS[L.top] || TOPS.tee, bot = BOTTOMS[L.bottom] || BOTTOMS.jeans, shoe = SHOES[L.shoes];
  const topMat = ghost(clothMat('top:' + L.top + ':' + L.skin, top, L)), sleeveMat = ghost(new THREE.MeshLambertMaterial({ color: top.sleeve ?? top.color }));
  const botMat = ghost(clothMat('bot:' + L.bottom + ':' + L.skin, bot, L)), legMat = ghost(clothMat('leg:' + L.bottom + ':' + L.skin, bot, L, true));
  const acc = new Set(L.acc || []), gloveCol = acc.has('drivegloves') ? 0xf4f4f0 : acc.has('fingerless') ? 0x1a1a1e : null;
  const handMat = gloveCol !== null ? new THREE.MeshLambertMaterial({ color: gloveCol }) : skin;
  p.mats = { skin, top: topMat, band: null };
  const add = (parent, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m; };
  const cyl = (rt, rb, h, seg = 10) => { const c = new THREE.CylinderGeometry(rt, rb, h, seg, 1, false, Math.PI); return c; };
  const hipY = .98 * H, waistY = 1.13 * H, chestY = 1.37 * H, shY = 1.53 * H, neckY = 1.61 * H, headY = 1.8 * H;
  // torso: two smooth lathes (shirt and pants), flattened front to back, shaped for the build
  const D = { hipY, waistY, chestY, shY, neckY, sw, hw, fem, belly: !!B.belly, musc: B.a > 1.2 };
  const shirt = lathe(torsoTop(D, 1), .7, D);
  if (top.crop) { add(body, lathe(torsoTop(D, .985), .7, D), skin, 0, 0, 0); }
  add(body, shirt, topMat, 0, 0, 0);
  add(body, lathe(torsoBot(D), .74), botMat, 0, 0, 0);
  add(body, cyl(.052, .062, .14, 8), skin, 0, neckY + .01, -.005);
  // rank belt (shown with a gi)
  const beltG = p.beltG = new THREE.Group(); beltG.position.y = waistY - .04; body.add(beltG);
  p.mats.belt = new THREE.MeshLambertMaterial({ color: 0xf4f4f4 });
  add(beltG, new THREE.TorusGeometry(.212 * hw, .025, 6, 20), p.mats.belt, 0, 0, 0, 1, 1, .74).rotation.x = Math.PI / 2;
  p.stripe = add(beltG, new THREE.TorusGeometry(.214 * hw, .008, 4, 20), new THREE.MeshLambertMaterial({ color: 0xffd76a }), 0, 0, 0, 1, 1, .75); p.stripe.rotation.x = Math.PI / 2;
  add(beltG, new THREE.BoxGeometry(.07, .05, .03), p.mats.belt, 0, 0, .15);
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * .02, -.01, .155); beltG.add(piv); add(piv, new THREE.BoxGeometry(.03, .14, .012), p.mats.belt, 0, -.07, 0); piv.rotation.z = s * .25;
    p.springs.push({ o: piv, ax: 'z', rest: s * .25, th: s * .25, w: 0, k: 60, d: 6, gx: .12, gy: .05 }); }
  beltG.visible = !!top.belt;
  // head
  const neck = p.neck = new THREE.Group(); neck.position.y = neckY + .03; body.add(neck);
  const head = p.head = new THREE.Group(); head.position.set(0, headY - neckY - .03, .01); neck.add(head);
  const fs = [[1, 1, 1], [1.06, .98, 1.02], [.94, 1.06, 1]][L.face || 0];
  p.headMat = ghost(new THREE.MeshPhongMaterial({ map: faceTex(L, 'neutral'), shininess: 18, specular: 0x2a2420 }));
  const hm = add(head, headGeo(fem), p.headMat, 0, 0, 0, (fem ? .93 : .98) * fs[0], 1.1 * fs[1], 1.04 * fs[2]);
  head.scale.setScalar(1.12);
  add(head, new THREE.ConeGeometry(.022, .055, 4), skin, 0, -.02, .172).rotation.x = Math.PI / 2 + .3;
  for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(.03, 6, 5), skin, s * .158 * fs[0], -.005, -.005, .5, 1, .8);
  if (L.beard) add(head, new THREE.SphereGeometry(.13, 10, 8, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), new THREE.MeshPhongMaterial({ color: L.beardC ?? L.hairC, map: hairTex }), 0, -.05, .04, 1.05, 1.5, 1.05);
  if (L.glow) for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(.016, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(L.glow).multiplyScalar(2.5) }), s * .072, .012, .158);
  p.hairG = buildHair(p, head, L);
  buildHeadwear(p, head, L);
  if (p.hatOn) p.hairG.children.forEach(m => { if (m.userData.tag === 'top' || m.userData.tag === 'front') m.visible = false; });
  p.hairG.children.forEach(m => { if (m.userData.tail) { const piv = m; p.springs.push({ o: piv, ax: 'z', rest: piv.rotation.z, th: piv.rotation.z, w: 0, k: 30, d: 4, gx: .1, gy: .05 }); } });
  if (op < 1) p.hairG.children.forEach(m => ghost(m.material));
  // arms
  p.arms = [-1, 1].map(s => {
    const sh = new THREE.Group(); sh.position.set(s * (.25 * sw + .055), shY, 0); body.add(sh);
    add(sh, new THREE.SphereGeometry(.066 * A, 8, 6), top.sleeves === 'none' ? skin : sleeveMat, 0, -.01, 0, 1, 1, .95);
    add(sh, cyl(.062 * A, .052 * A, .3 * H, 8), top.sleeves === 'none' ? skin : sleeveMat, 0, -.15 * H, 0);
    const el = new THREE.Group(); el.position.y = -.3 * H; sh.add(el);
    add(el, cyl(.052 * A, .042 * A, .27 * H, 8), top.sleeves === 'long' ? sleeveMat : skin, 0, -.135 * H, 0);
    add(el, new THREE.SphereGeometry(.046, 8, 6), handMat, 0, -.295 * H, .005, 1, 1.25, .85);
    return { sh, el, s };
  });
  // legs
  const baggy = bot.baggy || 1;
  p.legs = [-1, 1].map(s => {
    const hip = new THREE.Group(); hip.position.set(s * .1 * hw, hipY, 0); body.add(hip);
    add(hip, cyl(.1 * Lg * baggy, .078 * Lg * baggy, .46 * H, 8), legMat, 0, -.23 * H, 0);
    const ank = new THREE.Group(); ank.position.y = -.46 * H; hip.add(ank);
    add(ank, cyl(.075 * Lg * baggy, .06 * Lg * (baggy > 1.2 ? baggy * 1.05 : 1), .44 * H, 8), bot.shorts ? skin : legMat, 0, -.22 * H, 0);
    const foot = new THREE.Group(); foot.position.y = -.45 * H; ank.add(foot);
    buildShoe(foot, shoe, skin);
    return { hip, ank, s };
  });
  // outer layer (jackets, hoodies, coats), accessories, emblem
  p.headAcc = new THREE.Group(); head.add(p.headAcc);
  p.bodyAcc = new THREE.Group(); body.add(p.bodyAcc);
  if (L.jacket && JACKETS[L.jacket]) buildJacket(p, JACKETS[L.jacket], L, { ...D, H, A, op });
  for (const a of acc) if (ACCS[a] && ACCS[a].build) ACCS[a].build(p, { chestY, waistY, hipY, neckY, sw, hw, H, A });
  if (L.emblem) emblemBadge(p, L.emblem, chestY, sw);
  p.handY = -.3 * H; p.footY = -.45 * H - .03; p.chestY = chestY; p.aura = L.aura || 0;
  p.body.traverse(o => { if (o.isMesh) o.castShadow = true; });
}
// the painted face changes with the expression
const FACE_MAP = { neutral: 'neutral', focused: 'focused', smug: 'smug', happy: 'happy', shocked: 'shocked', angry: 'angry', sad: 'sad', yell: 'yell', dizzy: 'dizzy', intense: 'intense', hurt: 'hurt', sleepy: 'chill', chill: 'chill' };
function updateFace(p, dt) {
  if (p.faceTmpT > 0) { p.faceTmpT -= dt; if (p.faceTmpT <= 0) p.faceTmp = null; }
  const name = p.faceTmp || baseFace(p);
  p.blinkT -= dt;
  if (p.blinkT <= 0) { p.blink = .13; p.blinkT = rnd(1.8, 4.6); }
  if (p.blink > 0) p.blink -= dt;
  const expr = p.blink > 0 && !['happy', 'dizzy', 'chill', 'shocked', 'yell'].includes(name) ? 'blink' : FACE_MAP[name] || 'neutral';
  if (p.faceNow !== expr) { p.faceNow = expr; p.headMat.map = faceTex(p.L, expr); p.headMat.needsUpdate = true; }
  if (name === 'sad') { p.tearT -= dt; if (p.tearT <= 0) { p.tearT = .25; p.head.updateWorldMatrix(true, false); emit('tear', p.head.localToWorld(_v.set(rnd(-.06, .06), .0, .17)), 1, { speed: .3 }); } }
  if (name === 'dizzy' && Math.random() < dt * 4) { p.head.updateWorldMatrix(true, false); emit('magic', p.head.localToWorld(_v.set(rnd(-.2, .2), .25, rnd(-.2, .2))), 1, { colors: [0xffe14a, 0xffffff] }); }
}

// torso profiles: [radius, y] pairs from bottom to top
function torsoTop(D, k) {
  const { waistY, chestY, shY, neckY, sw, hw, fem, belly, musc } = D, bl = belly ? 1.25 : 1, m = musc ? 1.08 : 1;
  return [[.2 * hw, waistY - .07], [(fem ? .158 : .185) * sw * bl, waistY + .04], [(fem ? .19 : .21) * sw * (belly ? 1.12 : 1), chestY - .1],
    [(fem ? .218 : .238) * sw * m, chestY + .02], [(fem ? .215 : .25) * sw * m, shY - .05], [(fem ? .2 : .235) * sw * m, shY + .01], [.15 * sw, shY + .05], [.075, neckY - .02], [.06, neckY + .01]].map(([r, y]) => [r * k, y]);
}
function torsoBot(D) {
  const { hipY, waistY, hw } = D;
  return [[.08, hipY - .13], [.17 * hw, hipY - .1], [.205 * hw, hipY - .02], [.21 * hw, hipY + .06], [.2 * hw, waistY - .02], [.195 * hw, waistY - .04 + .03]];
}
function lathe(pts, zk, D) {
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 14, Math.PI);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let z = pos.getZ(i) * zk; const y = pos.getY(i);
    if (D && D.fem && z > 0) z *= 1 + .2 * Math.max(0, 1 - Math.abs(y - (D.chestY + .01)) / .09); // a gentle bust shape
    if (D && D.belly && z > 0) z *= 1 + .25 * Math.max(0, 1 - Math.abs(y - (D.waistY + .03)) / .12);
    pos.setZ(i, z);
  }
  const uv = g.attributes.uv, y0 = pts[0][1], y1 = pts[pts.length - 1][1];
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - y0) / (y1 - y0)); // texture runs evenly with height
  g.computeVertexNormals();
  return g;
}
const headGeoCache = {};
function headGeo(fem) {
  if (headGeoCache[fem]) return headGeoCache[fem];
  const r = .165, g = new THREE.SphereGeometry(r, 16, 12, -Math.PI / 2), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (y < 0) { const k = -y / r; x *= 1 - (fem ? .3 : .24) * k * k; z *= 1 - .12 * k; if (z > 0) z += .018 * k; } // jaw narrows to the chin
    else if (z < 0) z *= 1.08; // fuller back of the skull
    if (z > 0 && Math.abs(y + .02) < .05) z *= 1 - .03 * (1 - Math.abs(x) / r); // a little brow and cheek shape
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return headGeoCache[fem] = g;
}
