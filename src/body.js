
// ---------- building a human fighter: low-poly body, painted textures, chunky hands and shoes ----------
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
// character materials: soft glossy Phong with the stage's rim light so fighters stand out from any background
function charMat(o) { const m = new THREE.MeshPhongMaterial({ shininess: 14, specular: 0x262220, ...o }); m.onBeforeCompile = rimCompile; m.customProgramCacheKey = () => 'charRim'; return m; }
// body proportions for each sex and body type
function bodyDims(L) {
  const fem = L.sex === 'f', B = { ...(BUILDS[L.build] || BUILDS.athletic), ...(L.build === 'curvy' && !fem ? STOCKY : {}) }, H = B.h * (fem ? .95 : 1);
  return { fem, H, B, hipY: .94 * H, waistY: 1.1 * H, chestY: 1.32 * H, shY: 1.47 * H, neckY: 1.56 * H, headY: 1.745 * H,
    shX: (fem ? .162 : .19) * B.sh, hipX: (fem ? .094 : .088) * B.hip, chest: (fem ? .142 : .168) * B.chest, waist: (fem ? .112 : .138) * B.waist, hips: (fem ? .168 : .15) * B.hip,
    bust: fem ? .034 * B.bust : .01 * (B.musc ? 2 : 1), belly: B.belly || 0, glute: (fem ? .032 : .016) * B.hip, arm: (fem ? .84 : 1) * B.arm, leg: (fem ? 1.04 : 1) * B.leg,
    neck: (fem ? .044 : .056) * B.neck, upLen: .3 * H, foreLen: .26 * H, thighLen: .44 * H, shinLen: .42 * H };
}
const STOCKY = { h: .96, sh: 1.1, chest: 1.12, waist: 1.16, hip: 1.08, bust: 1, arm: 1.16, leg: 1.12, neck: 1.2 };
// a lathe from [radius, y] pairs listed bottom to top; few sides so the silhouette shows its polygon edges
function limbGeo(pts, sides = 8, zk = 1) {
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, .001), y)), sides, Math.PI);
  if (zk !== 1) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * zk); }
  const uv = g.attributes.uv, pos = g.attributes.position, y0 = pts[0][1], y1 = pts[pts.length - 1][1];
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - y0) / (y1 - y0 || 1));
  g.computeVertexNormals(); return g;
}
const armPts = (D, k = 1, o = 0) => [[.028 * D.arm * k + o, -D.upLen], [.038 * D.arm * k + o, -D.upLen * .78], [.046 * D.arm * k + o, -D.upLen * .42], [.05 * D.arm * k + o, -D.upLen * .12], [.042 * D.arm * k + o, .012], [.015, .035]];
const forePts = (D, k = 1, o = 0) => [[.025 * D.arm * k + o, -D.foreLen], [.03 * D.arm * k + o, -D.foreLen * .8], [.041 * D.arm * k + o, -D.foreLen * .28], [.036 * D.arm * k + o, .01]];
const thighPts = (D, o = 0) => [[.047 * D.leg + o, -D.thighLen], [.06 * D.leg + o, -D.thighLen * .72], [.078 * D.leg + o, -D.thighLen * .32], [.09 * D.leg * (D.fem ? 1.05 : 1) + o, -D.thighLen * .04], [.085 * D.leg + o, .05]];
const shinPts = (D, o = 0) => [[.03 * D.leg + o, -D.shinLen], [.035 * D.leg + o, -D.shinLen * .8], [.052 * D.leg * (D.fem ? .92 : 1) + o, -D.shinLen * .32], [.046 * D.leg + o, -D.shinLen * .08], [.043 * D.leg + o, .01]];
// painted skin: a soft gradient with the light baked in (bright front, darker sides and back)
const skinCache = {};
function skinTex(c) {
  return skinCache[c] || (skinCache[c] = retro(canvasTex(64, 64, (g, w, h) => {
    const base = new THREE.Color(c), dark = '#' + base.clone().multiplyScalar(.68).getHexString(), lite = '#' + base.clone().lerp(new THREE.Color(0xfff2e6), .18).getHexString();
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, dark); gr.addColorStop(.32, '#' + base.getHexString()); gr.addColorStop(.5, lite); gr.addColorStop(.68, '#' + base.getHexString()); gr.addColorStop(1, dark);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.12)'); v.addColorStop(.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(255,190,170,.08)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  })));
}
function buildFighter(p, L) {
  if (p.body) disposeObj(p.body);
  p.tmp = []; p.springs = []; p.anims = []; p.L = L; p.arch = L.arch || null; p.stance = L.stance || 'basic'; p.morale = 0;
  const body = p.body = new THREE.Group(); p.g.add(body);
  const SH = modelShape(L), M = SH.M, D = SH.dims, fem = SH.fem, op = L.ghost ? .45 : 1, sc = D.H;
  const ghost = m => { if (op < 1) { m.transparent = true; m.opacity = op; } return m; }, skinned = m => { m.skinning = true; return ghost(m); };
  const top = TOPS[L.top] || TOPS.tee, bot = BOTTOMS[L.bottom] || BOTTOMS.jeans, shoe = SHOES[L.shoes], J = L.jacket && JACKETS[L.jacket];
  const acc = new Set(L.acc || []), gloveCol = acc.has('drivegloves') ? 0xf4f4f0 : acc.has('fingerless') ? 0x1a1a1e : null;
  const skin = ghost(charMat({ map: skinTex(L.skin), shininess: 22, specular: 0x302822 })); // for the painted head's ears and the bare-foot fallback
  p.mats = { skin, band: null };
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m; };
  // the model: skeleton in its rest pose, skinned body, and clothes grown from the body
  const wrap = new THREE.Group(); wrap.scale.setScalar(sc); body.add(wrap);
  const bones = M.bones.map(bd => { const o = new THREE.Bone(); o.name = bd.n; o.position.fromArray(bd.t); o.quaternion.fromArray(bd.q); return o; });
  M.bones.forEach((bd, i) => (bd.p >= 0 ? bones[bd.p] : wrap).add(bones[i]));
  p.g.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  const mk = (geo, mat) => { const m = new THREE.SkinnedMesh(geo, mat); m.castShadow = true; m.frustumCulled = false; wrap.add(m); m.bind(skeleton); return m; };
  mk(SH.geo, skinned(charMat({ map: modelSkinTex(L.sex, L.skin), shininess: 24, specular: 0x302822 })));
  const PA = SH.geo.attributes.position.array, C = SH.cls, Y = i => PA[i * 3 + 1], AL = i => SH.along[i];
  const isTorso = i => C[i] <= 1, isArm = i => C[i] === 2 || C[i] === 3, isLow = i => C[i] === 3, isHand = i => C[i] === 4, isLeg = i => C[i] === 5 || C[i] === 6;
  const collar = i => Y(i) - D.neckY - 1.4 * Math.max(0, Math.hypot(PA[i * 3], PA[i * 3 + 2] + .03) - D.neck * 1.25); // low at the neck, high over the shoulders
  const NO = 9, sleeveT = top.sleeves === 'long' ? 1.02 : top.sleeves === 'none' ? 0 : top.boxy ? .34 : .26;
  const topLow = top.crop ? D.chestY - .07 : top.long ? D.hipY - .1 : D.waistY - .09;
  mk(garmentGeo(SH, isTorso, [[collar, -NO, -.035], [Y, topLow, NO]], top.boxy ? .022 : .009, 'torso', `top${topLow.toFixed(3)}${top.boxy ? 'b' : ''}`), skinned(clothMat('top:' + L.top + ':' + L.skin, top, L)));
  if (sleeveT > 0) mk(garmentGeo(SH, isArm, [[AL, -NO, sleeveT]], top.boxy ? .02 : .008, null, `slv${sleeveT}${top.boxy ? 'b' : ''}`), skinned(clothMat('slv:' + L.top + ':' + L.skin, top, L, false, true)));
  const baggy = (bot.baggy || 1) > 1.2, legEnd = bot.shorts ? .42 : 1.02;
  mk(garmentGeo(SH, i => (isTorso(i) && Y(i) < D.chestY) || isLeg(i), [[Y, -NO, D.waistY + .015], [AL, -NO, legEnd]], baggy ? (i => .028 + .045 * clamp(AL(i) - .4, 0, 1)) : .011, 'legs', `pants${legEnd}${baggy ? 'b' : ''}`), skinned(clothMat('leg:' + L.bottom + ':' + L.skin, bot, L, true)));
  if (gloveCol !== null) mk(garmentGeo(SH, i => isHand(i) || isLow(i), [[AL, .9, NO]], .005, null, 'gloves'), skinned(charMat({ color: gloveCol })));
  if (J) {
    const jm = charMat({ shininess: J.gloss || 8, specular: J.gloss ? 0x777777 : 0x111111, alphaTest: .5, side: THREE.DoubleSide });
    jm.map = ptex('jk:' + L.jacket, g => { J.paint(g, L); const keep = g.getImageData(0, 0, 256, 256); bakeCloth(g, 'top'); const now = g.getImageData(0, 0, 256, 256); for (let i = 3; i < now.data.length; i += 4) now.data[i] = keep.data[i]; g.putImageData(now, 0, 0); });
    const big = J.big ? .05 : .03, low = J.long ? D.hipY - .45 : D.hipY - .06;
    mk(garmentGeo(SH, i => isTorso(i) || (J.long && isLeg(i)), [[collar, -NO, -.02], [Y, low, NO]], big, 'torso', `jk${big}${J.long ? 'l' : ''}`), skinned(jm));
    if (!J.noSleeves) mk(garmentGeo(SH, isArm, [[AL, -NO, .97]], big * .75, null, `jks${big}`), skinned(charMat({ color: J.color, map: ptex('jks:' + L.jacket, g => { fill(g, css(J.color)); bakeCloth(g, 'sleeve'); }), shininess: J.gloss || 8 })));
    if (J.hood) { const h = add(body, new THREE.SphereGeometry(.12, 10, 6, 0, Math.PI * 2, 0, Math.PI * .6), ghost(charMat({ color: J.color, side: THREE.DoubleSide })), 0, D.neckY * sc - .01, -.11); h.rotation.x = -2.5; h.scale.set(1.05, .55, .85); }
  }
  // the driver rig every animation poses (invisible), placed on the model's joints
  const R0 = M.W0p, at = (n) => R0[M.name[n]].clone().multiplyScalar(sc);
  const neck = p.neck = new THREE.Group(); neck.position.copy(at('neck_01')); body.add(neck);
  const head = p.head = new THREE.Group(); head.position.copy(at('Head')).sub(neck.position).add(new THREE.Vector3(0, .1 * sc, .028 * sc)); neck.add(head);
  p.arms = [['r', -1], ['l', 1]].map(([sd, s]) => {
    const sh = new THREE.Group(); sh.position.copy(at('upperarm_' + sd)); body.add(sh);
    const el = new THREE.Group(); el.position.y = -D.upLen * sc; sh.add(el);
    const hand = new THREE.Group(); hand.position.y = -D.foreLen * sc; el.add(hand); p['hand' + (s < 0 ? 'L' : 'R')] = hand;
    return { sh, el, s };
  });
  p.legs = [['r', -1], ['l', 1]].map(([sd, s]) => {
    const hip = new THREE.Group(); hip.position.copy(at('thigh_' + sd)); body.add(hip);
    const ank = new THREE.Group(); ank.position.y = -D.thighLen * sc; hip.add(ank);
    const foot = new THREE.Group(); foot.position.y = -D.shinLen * sc; foot.position.z = (R0[M.name['foot_' + sd]].z - R0[M.name['calf_' + sd]].z) * sc + .03; ank.add(foot);
    if (shoe) buildShoe(foot, shoe, skin, { fem, leg: D.leg });
    return { hip, ank, s };
  });
  const ix = {}; for (const n of ['upperarm_l', 'lowerarm_l', 'hand_l', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'thigh_r', 'calf_r', 'foot_r', 'neck_01', 'Head']) ix[n] = M.name[n];
  p.rig = { M, bones, ix, delta: new Array(M.n).fill(null), W: M.bones.map(() => new THREE.Quaternion()) };
  // rank belt (shown with a gi)
  const beltG = p.beltG = new THREE.Group(); beltG.position.y = (D.waistY - .04) * sc; body.add(beltG);
  p.mats.belt = charMat({ color: 0xf4f4f4 });
  add(beltG, new THREE.TorusGeometry(D.waist * sc * 1.1, .022, 5, 16), p.mats.belt, 0, 0, 0, 1, 1, .72).rotation.x = Math.PI / 2;
  p.stripe = add(beltG, new THREE.TorusGeometry(D.waist * sc * 1.11, .008, 4, 16), charMat({ color: 0xffd76a }), 0, 0, 0, 1, 1, .73); p.stripe.rotation.x = Math.PI / 2;
  add(beltG, new THREE.BoxGeometry(.065, .045, .03), p.mats.belt, 0, 0, D.waist * sc * .82);
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * .02, -.01, D.waist * sc * .84); beltG.add(piv); add(piv, new THREE.BoxGeometry(.03, .14, .012), p.mats.belt, 0, -.07, 0); piv.rotation.z = s * .25;
    p.springs.push({ o: piv, ax: 'z', rest: s * .25, th: s * .25, w: 0, k: 60, d: 6, gx: .12, gy: .05 }); }
  beltG.visible = !!top.belt;
  // the painted head (expressions, hair, hats and glasses all live on it), sized to the body
  const fs = [[1, 1, 1], [1.07, .97, 1.02], [.94, 1.06, 1]][L.face || 0], k = HEAD_K * .86 * (fem ? .96 : 1);
  const shape = p.headShape = new THREE.Group(); shape.scale.set(k * fs[0] * (fem ? .95 : 1), k * fs[1], k * fs[2]); head.add(shape);
  p.headMat = ghost(charMat({ map: faceTex(L, 'neutral'), shininess: 20, specular: 0x302822 }));
  add(shape, headGeo(fem), p.headMat, 0, 0, 0, 1, 1.1, 1.04);
  for (const s of [-1, 1]) add(shape, new THREE.SphereGeometry(.036, 6, 4), skin, s * .158, .0, -.012, .42, 1, .78);
  if (L.beard) add(shape, new THREE.SphereGeometry(.15, 9, 6, 0, Math.PI * 2, Math.PI * .52, Math.PI * .46), charMat({ color: L.beardC ?? L.hairC, map: hairTex }), 0, -.02, .03, 1.02, 1.3, 1.05);
  if (L.glow) for (const s of [-1, 1]) add(shape, new THREE.SphereGeometry(.014, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(L.glow).multiplyScalar(2.5) }), s * EYE_X, EYE_Y, EYE_Z + .004);
  p.hairG = buildHair(p, shape, L);
  buildHeadwear(p, shape, L);
  p.hairG.children.forEach(m => { if (m.userData.tail) p.springs.push({ o: m, ax: 'z', rest: m.rotation.z, th: m.rotation.z, w: 0, k: 30, d: 4, gx: .1, gy: .05 }); });
  if (op < 1) p.hairG.children.forEach(m => ghost(m.material));
  // accessories and the clan emblem, placed with the body's measurements
  p.headAcc = new THREE.Group(); shape.add(p.headAcc);
  p.bodyAcc = new THREE.Group(); body.add(p.bodyAcc);
  p.dims = { ...D, sc, neckY: D.neckY * sc, chestY: D.chestY * sc, waistY: D.waistY * sc, hipY: D.hipY * sc, chest: D.chest * sc, waist: D.waist * sc, hips: D.hips * sc, neck: D.neck * sc, foreLen: D.foreLen * sc, upLen: D.upLen * sc, op };
  for (const a of acc) if (ACCS[a] && ACCS[a].build) ACCS[a].build(p, p.dims);
  if (L.emblem) emblemBadge(p, L.emblem, p.dims.chestY);
  p.handY = -D.foreLen * sc - .05; p.footY = -.04; p.chestY = p.dims.chestY; p.aura = L.aura || 0;
  p.body.traverse(o => { if (o.isMesh) o.castShadow = true; });
  retarget(p);
}
// the painted face changes with the expression
const FACE_MAP = { neutral: 'neutral', focused: 'focused', smug: 'smug', happy: 'happy', shocked: 'shocked', angry: 'angry', sad: 'sad', yell: 'yell', dizzy: 'dizzy', intense: 'intense', hurt: 'hurt', sleepy: 'chill', chill: 'chill', grin: 'happy', grit: 'angry', wink: 'smug' };
function updateFace(p, dt) {
  if (p.faceTmpT > 0) { p.faceTmpT -= dt; if (p.faceTmpT <= 0) p.faceTmp = null; }
  const name = p.faceTmp || baseFace(p);
  p.blinkT -= dt;
  if (p.blinkT <= 0) { p.blink = .13; p.blinkT = rnd(1.8, 4.6); }
  if (p.blink > 0) p.blink -= dt;
  const expr = p.blink > 0 && !['happy', 'dizzy', 'chill', 'shocked', 'yell'].includes(name) ? 'blink' : FACE_MAP[name] || name || 'neutral';
  if (p.faceNow !== expr) { p.faceNow = expr; p.headMat.map = faceTex(p.L, expr); p.headMat.needsUpdate = true; }
  if (name === 'sad') { p.tearT -= dt; if (p.tearT <= 0) { p.tearT = .25; p.head.updateWorldMatrix(true, false); emit('tear', p.head.localToWorld(_v.set(rnd(-.05, .05), .0, .13)), 1, { speed: .3 }); } }
  if (name === 'dizzy' && Math.random() < dt * 4) { p.head.updateWorldMatrix(true, false); emit('magic', p.head.localToWorld(_v.set(rnd(-.2, .2), .22, rnd(-.2, .2))), 1, { colors: [0xffe14a, 0xffffff] }); }
}
// torso profiles: [radius, y] pairs from bottom to top
function torsoTop(D, k = 1, longer = 0) {
  const { waistY, chestY, shY, neckY, shX, chest, waist, belly } = D, bl = 1 + belly * 3;
  return [[waist * 1.08, waistY - .08 - longer], [waist * bl, waistY + .02], [(waist + chest) / 2 * (1 + belly * 1.5), waistY + .11], [chest, chestY - .05], [chest * 1.02, chestY + .05],
    [shX * .9, shY - .02], [shX * .66, shY + .04], [D.neck * 1.25, neckY - .015]].map(([r, y]) => [r * k, y]);
}
function torsoBot(D, k = 1) {
  const { hipY, waistY, hips, waist } = D;
  return [[hips * .94, hipY - .055], [hips * .99, hipY - .025], [hips, hipY + .01], [hips * .98, hipY + .07], [waist * 1.06, waistY - .03], [waist * 1.05, waistY + .02]].map(([r, y]) => [r * k, y]);
}
function lathe(pts, zk, D, sides = 12) {
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), sides, Math.PI);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let z = pos.getZ(i) * zk; const y = pos.getY(i), x = pos.getX(i);
    if (D && z > 0) { // bust or chest, and belly, pushed forward
      const lobe = Math.exp(-Math.pow((Math.abs(x) - D.chest * .42) / (D.chest * .38), 2));
      z += D.bust * Math.max(0, 1 - Math.abs(y - (D.chestY - .015)) / .075) * (D.fem ? lobe * 1.3 : .8);
      z += D.belly * Math.max(0, 1 - Math.abs(y - (D.waistY + .04)) / .13);
    }
    if (D && z < 0) z -= D.glute * Math.max(0, 1 - Math.abs(y - (D.hipY - .01)) / .07) * Math.exp(-Math.pow((Math.abs(x) - D.hips * .4) / (D.hips * .4), 2));
    pos.setZ(i, z);
  }
  const uv = g.attributes.uv, y0 = pts[0][1], y1 = pts[pts.length - 1][1];
  for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - y0) / (y1 - y0)); // texture runs evenly with height
  g.computeVertexNormals();
  return g;
}
// the head: a low-poly sphere shaped into a jaw, cheekbones, brow ridge and nose
const HEAD_K = .88; // the head is built at a reference size and scaled down to human proportions
const EYE_Y = .0134, EYE_X = .074, EYE_Z = .156; // eye line anchor (reference size), matched to the painted face
const headGeoCache = {};
function headGeo(fem) {
  if (headGeoCache[fem]) return headGeoCache[fem];
  const r = .165, g = new THREE.SphereGeometry(r, 14, 11, -Math.PI / 2), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const front = Math.max(0, z / r), cx = Math.abs(x) / r;
    if (y < 0) { const kk = -y / r; x *= 1 - (fem ? .2 : .13) * kk * kk * kk; z *= 1 - .08 * kk; if (z > 0) z += (fem ? .008 : .014) * kk; } // jaw narrows to the chin
    else if (z < 0) z *= 1.08; // fuller back of the skull
    if (z > 0 && y > .02 && y < .07) z += .012 * front * (1 - cx); // brow ridge
    if (z > 0 && y > -.06 && y < .0 && cx > .3 && cx < .75) x *= 1.04; // cheekbones
    if (front > .93 && y < .005 && y > -.06) z += .028 * (1 - Math.abs(y + .028) / .035); // nose
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return headGeoCache[fem] = g;
}
