
// ---------- penguins: a full cartoon rig with an expressive face ----------
const HEAD_Y = 1.55, NECK_Y = 1.22;
const HEAD_ITEMS = new Set(['shades', 'kasa', 'patch', 'horns', 'helmet', 'crown', 'mask', 'flames', 'icecrown', 'visor', 'cloud', 'senseihat', 'beard']);
const BODY_PROFILE = [[0, .05], [.3, .06], [.46, .13], [.55, .28], [.585, .47], [.578, .66], [.548, .84], [.49, 1.0], [.42, 1.13], [.355, 1.24], [.28, 1.33], [0, 1.38]]
  .map(([r, y]) => new THREE.Vector2(r, y));
const bodyGeo = new THREE.LatheGeometry(BODY_PROFILE, 40, Math.PI, Math.PI * 2);
const headGeo = new THREE.SphereGeometry(.4, 36, 26, -Math.PI / 2);
// white belly with a soft, scalloped feather edge (red channel = belly)
const bodyMaskTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const cx = w / 2, top = h * .2, bot = h * .96, cy = (top + bot) / 2 + 8, rx = w * .15, ry = (bot - top) / 2;
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
  for (let a = -Math.PI; a <= .01; a += .15) ell(g, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 10, 14, a + Math.PI / 2);
  g.strokeStyle = '#c4c4c4'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const x = cx + rnd(-rx * .6, rx * .6), y = rnd(top + 50, bot - 60); g.beginPath(); g.moveTo(x - 7, y - 4); g.lineTo(x, y + 3); g.lineTo(x + 7, y - 4); g.stroke(); }
});
// white face patch around the eyes and cheeks
const headMaskTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
  const X = u => u * w, Y = v => (1 - v) * h;
  ell(g, X(.438), Y(.6), 60, 56); ell(g, X(.562), Y(.6), 60, 56); ell(g, X(.5), Y(.46), 84, 36);
  g.fillStyle = '#000'; g.beginPath(); g.moveTo(X(.5) - 14, Y(.82)); g.lineTo(X(.5), Y(.66)); g.lineTo(X(.5) + 14, Y(.82)); g.fill();
});
const pupilTex = canvasTex(128, 128, (g, w) => {
  g.fillStyle = '#15121c'; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(84, 40, 17, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(46, 88, 7, 0, Math.PI * 2); g.fill();
});
const spiralTex = canvasTex(128, 128, (g, w) => {
  g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#15121c'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
  for (let a = 0; a < Math.PI * 5; a += .1) { const r = 4 + a * 3.6; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.stroke();
});
function maskMat(tex, U) {
  const m = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: toonRamp, map: tex });
  m.onBeforeCompile = sh => {
    rimCompile(sh); Object.assign(sh.uniforms, U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 bodyColor, bellyColor;')
      .replace('#include <map_fragment>', 'vec4 texelColor = texture2D(map, vUv); diffuseColor.rgb *= mix(bodyColor, bellyColor, texelColor.r);');
  };
  m.customProgramCacheKey = () => 'pmask';
  return m;
}
const EXPR = { // brow tilt (+ angry, - worried), brow height, upper lid, lower lid, pupil size, beak open, brow asymmetry
  neutral: [0, 0, .18, 0, 1, 0, 0], focused: [.32, -.012, .36, .12, .9, 0, 0], smug: [.05, .01, .5, .2, 1, .06, .3],
  happy: [-.25, .02, .05, .8, 1, .6, 0], shocked: [-.4, .05, 0, 0, .55, .85, 0], angry: [.6, -.025, .42, .22, .82, .3, 0],
  sad: [-.5, .012, .46, 0, 1.12, .12, 0], yell: [.65, -.03, .28, .1, .72, 1, 0], dizzy: [-.2, .02, .12, 0, 1, .45, 0],
  intense: [.55, -.022, .46, .26, .66, .15, 0], hurt: [.35, -.01, .7, .3, .8, .5, 0], sleepy: [-.1, 0, .72, .1, 1, 0, 0],
};

function makePenguin() {
  const g = new THREE.Group(); // root: position on the floor, facing
  const body = new THREE.Group(); g.add(body); // squash and stretch pivot at the feet
  const U = { bodyColor: { value: C(0x1c1f2a) }, bellyColor: { value: C(0xf4f4f0) } };
  const M = c => toon(c);
  const mats = { body: M(0x1c1f2a), orange: M(0xf39a1e), band: M(0xd8343a), belt: M(0xf4f4f4), brow: toon(0x15121c, { rim: false }),
    eye: toon(0xffffff, { rim: false }), bodyMask: maskMat(bodyMaskTex, U), headMask: maskMat(headMaskTex, { bodyColor: U.bodyColor, bellyColor: U.faceColor = { value: C(0xf4f4f0) } }), mouth: toon(0x7a1a22, { rim: false }) };
  const gold = toon(0xffd76a, { emissive: 0x3a2a00, emissiveIntensity: .4 });
  const add = (parent, geo, m, x, y, z, s, line = 1) => {
    const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z);
    if (s) Array.isArray(s) ? mesh.scale.set(...s) : mesh.scale.setScalar(s);
    mesh.castShadow = true; if (line) outline(mesh, line); parent.add(mesh); return mesh;
  };
  const sph = new THREE.SphereGeometry(1, 20, 14);
  add(body, bodyGeo, mats.bodyMask, 0, 0, 0, [1, 1, .88]);
  // belt with a knot and two tails that swing
  const belt = new THREE.Group(); belt.position.y = .5; body.add(belt);
  add(belt, new THREE.TorusGeometry(.585, .055, 8, 44), mats.belt, 0, 0, 0, [1, 1, .9], .8).rotation.x = Math.PI / 2;
  const stripe = add(belt, new THREE.TorusGeometry(.59, .016, 6, 44), gold, 0, 0, 0, [1, 1, .9], 0); stripe.rotation.x = Math.PI / 2;
  add(belt, new THREE.BoxGeometry(.15, .11, .07), mats.belt, 0, 0, .53, 0, .8);
  const beltTails = [-1, 1].map(s => { const piv = new THREE.Group(); piv.position.set(s * .04, -.02, .54); belt.add(piv);
    add(piv, new THREE.BoxGeometry(.055, .24, .03), mats.belt, 0, -.12, 0, 0, .7); piv.rotation.z = s * .25; return piv; });
  // neck pivot -> head
  const neck = new THREE.Group(); neck.position.y = NECK_Y; body.add(neck);
  const head = new THREE.Group(); head.position.y = HEAD_Y - NECK_Y; neck.add(head);
  add(head, headGeo, mats.headMask, 0, 0, 0);
  // tuft of feathers on top
  [[0, .4, .02, 0, .2], [-.05, .38, -.03, .3, .16], [.06, .38, -.02, -.35, .15]].forEach(([x, y, z, rz, h]) => {
    const t = add(head, new THREE.ConeGeometry(.035, h, 6), mats.body, x, y + h / 2 - .02, z, 0, .6); t.rotation.z = rz; t.rotation.x = -.35;
  });
  // eyes: big whites, pupils that look around, lids that blink
  const eyes = [-1, 1].map(s => {
    const e = new THREE.Group(); e.position.set(s * .152, .08, .3); e.rotation.y = s * .36; e.rotation.x = -.06; head.add(e);
    const white = add(e, sph, mats.eye, 0, 0, 0, [.158, .188, .09], .7);
    const pm = new THREE.MeshBasicMaterial({ map: pupilTex, transparent: true });
    const pupil = new THREE.Mesh(new THREE.CircleGeometry(.085, 24), pm); pupil.position.z = .094; e.add(pupil);
    const upper = new THREE.Group(), lower = new THREE.Group(); e.add(upper, lower);
    const lidGeo = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    add(upper, lidGeo, mats.body, 0, 0, 0, [.166, .196, .1], 0);
    const lowGeo = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    add(lower, lowGeo, mats.body, 0, 0, 0, [.166, .196, .1], 0);
    const brow = add(head, sph, mats.brow, s * .155, .285, .3, [.12, .042, .042], .6);
    brow.rotation.y = s * .3;
    return { e, white, pupil, pm, upper, lower, brow, s };
  });
  // beak: upper half and a hinged lower half, with a mouth inside
  const beakU = add(head, new THREE.ConeGeometry(.1, .24, 14), mats.orange, 0, -.06, .43, [1.15, 1, .8], .8); beakU.rotation.x = Math.PI / 2;
  const jaw = new THREE.Group(); jaw.position.set(0, -.105, .34); head.add(jaw);
  const beakL = add(jaw, new THREE.ConeGeometry(.085, .19, 12), mats.orange, 0, 0, .1, [1.1, 1, .65], .8); beakL.rotation.x = Math.PI / 2;
  add(head, sph, mats.mouth, 0, -.1, .35, [.09, .07, .06], 0);
  // headband with tails
  const band = add(head, new THREE.TorusGeometry(.372, .05, 8, 36), mats.band, 0, .17, 0, 0, .7); band.rotation.x = Math.PI / 2 - .08;
  const bandParts = [band];
  const bandTails = [-1, 1].map(s => { const piv = new THREE.Group(); piv.position.set(s * .06, .1, -.36); head.add(piv);
    add(piv, new THREE.BoxGeometry(.065, .34, .035), mats.band, 0, -.16, 0, 0, .6); piv.rotation.z = s * .4; bandParts.push(piv); return piv; });
  // flipper arms (shoulder and elbow) and feet (hip and ankle)
  const arms = [-1, 1].map(s => {
    const sh = new THREE.Group(); sh.position.set(s * .5, 1.0, 0); body.add(sh);
    add(sh, sph, mats.body, 0, -.18, 0, [.11, .23, .065], .9);
    const el = new THREE.Group(); el.position.y = -.35; sh.add(el);
    add(el, sph, mats.body, 0, -.12, 0, [.092, .17, .055], .9);
    return { sh, el, s };
  });
  const legs = [-1, 1].map(s => {
    const hip = new THREE.Group(); hip.position.set(s * .21, .2, .04); body.add(hip);
    add(hip, new THREE.CylinderGeometry(.075, .085, .16, 10), mats.body, 0, -.06, 0, 0, .7);
    const ank = new THREE.Group(); ank.position.y = -.15; hip.add(ank);
    add(ank, sph, mats.orange, 0, -.02, .09, [.15, .05, .22], .8);
    for (const tx of [-.07, 0, .07]) add(ank, sph, mats.orange, tx, -.025, .27, [.05, .04, .05], 0);
    return { hip, ank, s };
  });
  const headAcc = new THREE.Group(); headAcc.position.y = -HEAD_Y; head.add(headAcc);
  const bodyAcc = new THREE.Group(); body.add(bodyAcc);
  scene.add(g);
  const pose = () => ({ x: 0, y: 0, z: 0, rotY: 0, lean: 0, tilt: 0, sq: 1, hx: 0, hy: 0, hz: 0, aL: [0, 0, -.24, 0], aR: [0, 0, .24, 0], lL: [0, 0], lR: [0, 0] });
  const p = { blob: blobShadow(), g, body, neck, head, eyes, jaw, arms, legs, headAcc, bodyAcc, mats, U, stripe, bandParts, beltG: belt, tmp: [], t: Math.random() * 6,
    hop: 0, atk: 0, atkDir: 1, kb: 0, kbDir: 1, cheer: 0, fly: 0, flyDir: 1, down: 0, showcase: false,
    baseX: 0, offX: 0, rotY: 0, anims: [], aura: 0, auraT: 0, act: null, idleT: rnd(3, 7), idleStyle: pick(['tap', 'stretch', 'bow', 'look']),
    cur: pose(), tgt: pose(), mkPose: pose, face: EXPR.neutral.slice(), faceTmp: null, faceTmpT: 0, blinkT: rnd(1, 4), blink: 0,
    breathT: rnd(0, 2), lastPos: new THREE.Vector3(), vel: new THREE.Vector3(), acc: new THREE.Vector3(), tearT: 0, look: new THREE.Vector3(0, 1.4, 8) };
  p.springs = [...beltTails.map(o => ({ o, ax: 'z', rest: o.rotation.z, th: o.rotation.z, w: 0, k: 60, d: 6, gx: .12, gy: .05 })),
    ...bandTails.map(o => ({ o, ax: 'z', rest: o.rotation.z, th: o.rotation.z, w: 0, k: 45, d: 5, gx: .16, gy: .08 })),
    ...bandTails.map(o => ({ o, ax: 'x', rest: .2, th: .2, w: 0, k: 40, d: 5, gx: 0, gy: .12, gz: .15 }))];
  return p;
}
function setBelt(p, b) { p.mats.belt.color.setHex(BELTS[b][1]); p.stripe.visible = b === 8; }
function setFace(p, name, dur = 1.2) { p.faceTmp = name; p.faceTmpT = dur; }
function pAct(p, name, o = {}) {
  if (p.act && p.act.done) { const d = p.act.done; p.act.done = null; d(); }
  p.act = { name, t: 0, dur: o.dur ?? ACT_DUR[name] ?? 1, ...o }; p.idleT = rnd(5, 9);
}
const ACT_DUR = { hop: .7, cheer: 2, strike: .55, knockback: .9, launch: 1.6, tap: 1.8, stretch: 1.7, bow: 1.4, look: 2.2, bounce: 1.2,
  fistpump: 1.1, spin: 1.1, slide: 1, sit: 99, fall: 1.2, stomp: 1.6, nod: .5 };
const sm = (a, b, u) => { const k = clamp((u - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const ACTIONS = {
  hop(P, u) { // anticipation squash, stretch in the air, squash on landing
    if (u < .15) { P.sq = 1 - .22 * sm(0, .15, u); }
    else if (u < .85) { const k = (u - .15) / .7; P.y = Math.sin(k * Math.PI) * .6; P.sq = 1.12 - .12 * Math.abs(k - .5) * 2; P.aL[2] = -1.4; P.aR[2] = 1.4; }
    else P.sq = .8 + .2 * sm(.85, 1, u);
  },
  cheer(P, u, a) {
    const c = (a.t * 2.6) % 1; P.y = Math.sin(c * Math.PI) * .45; P.sq = c < .1 || c > .9 ? .85 : 1.08;
    P.aL = [0, 0, -2.6 + Math.sin(a.t * 14) * .25, -.3]; P.aR = [0, 0, 2.6 - Math.sin(a.t * 14) * .25, .3];
  },
  strike(P, u, a) { // wind up, fast strike, follow through
    const d = a.dir || 1, wind = sm(0, .38, u) * (1 - sm(.38, .48, u)), hit = sm(.38, .5, u) * (1 - sm(.7, 1, u));
    P.lean = -.25 * wind + .4 * hit; P.x = d * (-.12 * wind + .35 * hit); P.sq = 1 - .08 * wind + .06 * hit;
    const arm = d > 0 ? 'aR' : 'aL'; P[arm] = [.9 * wind - 1.65 * hit, 0, d * (.3 + .2 * wind), -.6 * wind];
    P.rotY = d * (.35 * wind - .25 * hit);
  },
  knockback(P, u, a) {
    const d = a.dir || 1, f = u < .15 ? u / .15 : 1 - sm(.15, 1, u);
    P.x = d * .9 * f; P.tilt = -d * .45 * f; P.y = .18 * Math.sin(Math.PI * Math.min(1, u / .3)); P.sq = 1 - .18 * (u < .12 ? u / .12 : f * .5);
    P.aL = [-.6 * f, 0, -1.2 * f - .2, 0]; P.aR = [-.6 * f, 0, 1.2 * f + .2, 0]; P.hx = -.3 * f;
  },
  launch(P, u, a, p) {
    const d = a.dir || 1; P.x = d * 2.6 * u; P.y = Math.sin(u * Math.PI) * 2.2; P.tilt = -d * u * Math.PI * 2.5;
    P.aL[2] = -2; P.aR[2] = 2; if (u >= 1) p.down = 1;
  },
  tap(P, u, a) { const k = Math.max(0, Math.sin(a.t * 13)); P.lR = [-.15 - .25 * k, .35 * k]; P.aL[2] = -.4; P.aR = [0, 0, .5, -.6]; P.hz = .1; },
  stretch(P, u) { const k = sm(0, .3, u) * (1 - sm(.75, 1, u)); P.aL = [-.2 * k, 0, -.24 - 2.5 * k, 0]; P.aR = [-.2 * k, 0, .24 + 2.5 * k, 0]; P.lean = -.18 * k; P.sq = 1 + .07 * k; P.hx = -.3 * k; },
  bow(P, u) { const k = sm(0, .35, u) * (1 - sm(.7, 1, u)); P.lean = .55 * k; P.hx = .35 * k; P.aL = [-.5 * k, 0, -.1, -.8 * k]; P.aR = [-.5 * k, 0, .1, .8 * k]; },
  look(P, u, a) { P.hy = Math.sin(a.t * 2.8) * .6 * (1 - sm(.8, 1, u)); },
  bounce(P, u, a) { const c = (a.t * 3.2) % 1; P.y = Math.sin(c * Math.PI) * .22; P.sq = c < .12 || c > .88 ? .88 : 1.05; },
  fistpump(P, u, a) { const k = sm(0, .2, u) * (1 - sm(.8, 1, u)), pump = Math.max(0, Math.sin(a.t * 12)); P.aR = [-.3, 0, 2.5 * k + .3 * pump, -.2]; P.y = .12 * pump * k; P.lean = -.08 * k; },
  spin(P, u, a) { const d = a.dir || 1; P.rotY = d * sm(0, 1, u) * Math.PI * 4; P.x = d * .7 * Math.sin(u * Math.PI); P.y = .3 * Math.sin(u * Math.PI); P.aL[2] = -1.3; P.aR[2] = 1.3; },
  slide(P, u, a) { const d = a.dir || 1, f = u < .2 ? u / .2 : 1 - sm(.4, 1, u) * .0; P.x = d * 1.3 * sm(0, .5, u) * (1 - sm(.7, 1, u) * .9); P.lean = -.3 * f * (1 - sm(.6, 1, u)); P.aL = [-1, 0, -1, 0]; P.aR = [-1, 0, 1, 0]; P.sq = .9 + .1 * u; },
  sit(P, u) { const k = sm(0, .15, u); P.y = -.18 * k; P.lL = [-1.2 * k, 0]; P.lR = [-1.2 * k, 0]; P.lean = .2 * k; P.hx = .45 * k; P.aL = [-.2, 0, -.15, 0]; P.aR = [-.2, 0, .15, 0]; P.sq = 1 - .06 * k; },
  fall(P, u, a) { const d = a.dir || -1, k = sm(0, .5, u); P.tilt = d * k * 1.45; P.y = .3 * k; P.aL[2] = -1.6 * k; P.aR[2] = 1.6 * k; },
  stomp(P, u, a) { const s = Math.sin(a.t * 14); P.lL = [-.4 * Math.max(0, s), 0]; P.lR = [-.4 * Math.max(0, -s), 0]; P.y = .05 * Math.abs(s); P.aL = [0, 0, -.6, -1]; P.aR = [0, 0, .6, 1]; P.lean = .1; },
  nod(P, u) { P.hx = Math.sin(u * Math.PI * 2) * .25; },
};
function baseFace(p) {
  if (p.down) return 'dizzy';
  if (typeof state === 'undefined') return 'neutral';
  if (p.showcase) return 'happy';
  if (state === 'pick' || state === 'reveal') return p === playerPeng && oppNear() ? 'angry' : 'focused';
  return 'neutral';
}
const _v = new THREE.Vector3(), _w = new THREE.Vector3();
function lookTarget(p) {
  const other = p === playerPeng ? oppPeng : playerPeng;
  if (typeof state !== 'undefined') {
    if (state === 'pick' && p === playerPeng) return _w.set(0, .2, 6.5); // at the hand of cards
    if (state === 'reveal') return _w.set(0, 1.6, 4.5); // at the cards in the middle
    if (state === 'menu' || state === 'title' || p.showcase) return _w.copy(camera.position);
  }
  return _w.set(other.g.position.x, 1.5, 0);
}
function animPenguin(p, dt) {
  p.t += dt; const t = p.t;
  // older code drives penguins with simple timers; turn them into actions
  if (p.hop > 0) { pAct(p, 'hop'); p.hop = 0; }
  if (p.cheer > 0) { pAct(p, 'cheer', { dur: p.cheer }); setFace(p, 'happy', p.cheer); p.cheer = 0; }
  if (p.atk > 0) { pAct(p, 'strike', { dir: p.atkDir }); setFace(p, 'yell', .6); p.atk = 0; }
  if (p.kb > 0) { pAct(p, 'knockback', { dir: p.kbDir }); setFace(p, 'shocked', .9); p.kb = 0; }
  if (p.fly > 0) { pAct(p, 'launch', { dir: p.flyDir }); setFace(p, 'dizzy', 3); p.fly = 0; }
  const P = Object.assign(p.tgt, p.mkPose());
  const br = Math.sin(t * 2.4);
  P.sq = 1 + br * .018; P.aL[2] = -.24 - br * .05; P.aR[2] = .24 + br * .05; P.hz = Math.sin(t * .7) * .04;
  let rate = 10;
  if (p.down) { P.tilt = -p.flyDir * Math.PI / 2; P.x = p.flyDir * 2.6; P.y = .35; P.aL[2] = -.3; P.aR[2] = .3; }
  if (p.act) {
    const a = p.act; a.t += dt;
    const u = Math.min(1, a.t / a.dur);
    ACTIONS[a.name](P, u, a, p);
    rate = a.rate || 24;
    if (u >= 1 && p.act === a) { p.act = null; if (a.done) a.done(); }
  } else if (!p.down && (typeof state === 'undefined' || state === 'menu' || state === 'title' || state === 'pick' || state === 'over')) {
    p.idleT -= dt;
    if (p.idleT <= 0) pAct(p, p.idleStyle);
  }
  // ease the visible pose toward the target pose
  const C0 = p.cur, k = 1 - Math.exp(-dt * rate);
  for (const key of ['x', 'y', 'z', 'rotY', 'lean', 'tilt', 'sq', 'hx', 'hy', 'hz']) C0[key] += (P[key] - C0[key]) * k;
  for (const key of ['aL', 'aR', 'lL', 'lR']) for (let i = 0; i < P[key].length; i++) C0[key][i] += (P[key][i] - C0[key][i]) * k;
  p.g.position.set(p.baseX + p.offX + C0.x, Math.max(-.2, C0.y), C0.z + (p.baseZ || 0));
  p.g.rotation.y = (p.showcase ? p.rotY + t * .9 : p.rotY) + C0.rotY;
  p.body.rotation.set(C0.lean, 0, C0.tilt);
  const q = 1 / Math.sqrt(C0.sq); p.body.scale.set(q, C0.sq, q);
  // head turns a little toward what it looks at; the pupils do the rest
  p.neck.updateWorldMatrix(true, false);
  _v.copy(lookTarget(p)); p.neck.worldToLocal(_v); _v.y -= HEAD_Y - NECK_Y; _v.normalize();
  const yaw = clamp(Math.atan2(_v.x, _v.z), -1, 1), pitch = clamp(Math.asin(clamp(_v.y, -1, 1)), -.6, .6);
  p.neck.rotation.set(C0.hx - pitch * .35, C0.hy + yaw * .4, C0.hz);
  p.arms[0].sh.rotation.set(C0.aL[0], C0.aL[1], C0.aL[2]); p.arms[0].el.rotation.x = C0.aL[3];
  p.arms[1].sh.rotation.set(C0.aR[0], C0.aR[1], C0.aR[2]); p.arms[1].el.rotation.x = C0.aR[3];
  p.legs[0].hip.rotation.x = C0.lL[0]; p.legs[0].ank.rotation.x = C0.lL[1];
  p.legs[1].hip.rotation.x = C0.lR[0]; p.legs[1].ank.rotation.x = C0.lR[1];
  // springy tails and cloth react to how the body moves
  const pos = p.g.position;
  if (dt > 0) { const nv = _v.copy(pos).sub(p.lastPos).divideScalar(dt); p.acc.subVectors(nv, p.vel).divideScalar(dt).clampLength(0, 60); p.vel.copy(nv); }
  p.lastPos.copy(pos);
  for (const s of p.springs) {
    const force = -(s.th - s.rest) * s.k - s.w * s.d - p.acc.x * (s.gx || 0) + p.acc.y * (s.gy || 0) * (s.ax === 'x' ? -1 : 1) + Math.sin(t * 3 + s.rest * 5) * .6;
    s.w += force * dt; s.th += s.w * dt; s.th = clamp(s.th, s.rest - 1.2, s.rest + 1.2);
    s.o.rotation[s.ax] = s.th;
  }
  for (const a of p.anims) {
    if (a.k === 'cape') a.m.rotation.x = -.18 - Math.abs(Math.sin(t * 2.2)) * .12 - clamp(Math.abs(p.vel.x) * .08 + Math.max(0, p.vel.y) * .1, 0, .7);
    else if (a.k === 'swing') a.m.rotation.z = a.base + Math.sin(t * 3) * .15 - clamp(p.vel.x * .05, -.5, .5);
    else if (a.k === 'wing') a.m.rotation.y = -(.35 + Math.sin(t * 2.5) * .25);
    else if (a.k === 'flame') a.m.scale.set(1, .8 + .35 * Math.abs(Math.sin(t * 9 + a.s * 3)), 1);
    else if (a.k === 'cloud') { a.m.position.y = 2.35 + Math.sin(t * 1.5) * .05; a.bolt.visible = Math.sin(t * 7) > .55; }
    else if (a.k === 'jet' && p.g.visible && Math.random() < dt * 20) { p.body.updateWorldMatrix(true, false); for (const s of [-1, 1]) emit('fire', p.body.localToWorld(_w.set(s * .16, .55, -.52)), 1, { size: .35, grav: 2, up: -1 }); }
    else if (a.k === 'wand' && p.g.visible && Math.random() < dt * 6) { p.arms[1].el.updateWorldMatrix(true, false); emit('magic', p.arms[1].el.localToWorld(_w.set(0, -.3, .6)), 1, { colors: [0xffe08a, 0xd7a8ff] }); }
  }
  updateFace(p, dt);
  // grounding blob, aura, and cold breath in the snow dojo
  p.blob.position.set(p.g.position.x, .012, p.g.position.z); p.blob.scale.setScalar(Math.max(.35, 1 - C0.y * .5)); p.blob.material.opacity = .6 * Math.max(.3, 1 - C0.y * .6);
  p.blob.visible = !p.down;
  if (p.aura) {
    p.auraT -= dt;
    if (p.auraT <= 0) { p.auraT = .07; burst(new THREE.Vector3(p.g.position.x + rnd(-.5, .5), rnd(.2, 1.8), rnd(-.3, .3)), 1, [p.aura], { speed: .2, size: .06, life: .9, grav: -.8, up: 0 }); }
  }
  if (typeof dojo !== 'undefined' && dojo && dojo.breath && p.g.visible) {
    p.breathT -= dt;
    if (p.breathT <= 0) {
      p.breathT = rnd(2, 3.2);
      p.head.updateWorldMatrix(true, false);
      const mouth = p.head.localToWorld(_v.set(0, -.06, .55)), fwd = p.head.localToWorld(_w.set(0, -.06, 1.5)).sub(mouth).normalize();
      emit('mist', mouth, 4, { dir: fwd, speed: .5, size: .22, alpha: .5, life: .6, cone: .2, grav: -.1 });
    }
  }
}
function updateFace(p, dt) {
  if (p.faceTmpT > 0) { p.faceTmpT -= dt; if (p.faceTmpT <= 0) p.faceTmp = null; }
  const name = p.faceTmp || baseFace(p), F = EXPR[name] || EXPR.neutral, k = 1 - Math.exp(-dt * 14);
  for (let i = 0; i < 7; i++) p.face[i] += (F[i] - p.face[i]) * k;
  // blinking
  p.blinkT -= dt;
  if (p.blinkT <= 0) { p.blink = .14; p.blinkT = rnd(1.8, 4.6); }
  let blink = 0;
  if (p.blink > 0) { p.blink -= dt; blink = Math.sin(Math.max(0, p.blink) / .14 * Math.PI); }
  const [tilt, by, lid, low, pupil, beak, asym] = p.face;
  const yell = name === 'yell' ? Math.sin(p.t * 40) * .08 : 0;
  p.jaw.rotation.x = clamp(beak + yell, 0, 1.1) * .8;
  const dizzy = name === 'dizzy';
  // pupils follow the look target that is left over after the head turn
  _v.copy(lookTarget(p)); p.head.worldToLocal(_v); _v.normalize();
  const lx = clamp(_v.x * 1.6, -1, 1), ly = clamp(_v.y * 1.6, -1, 1);
  for (const E of p.eyes) {
    const s = E.s;
    E.upper.rotation.x = -Math.PI / 2 + Math.max(lid, blink) * Math.PI * .98;
    E.lower.rotation.x = Math.PI / 2 - low * Math.PI * .55;
    E.brow.rotation.z = -s * tilt;
    E.brow.position.y = .285 + by * 1.3 + (s > 0 ? asym * .04 : 0);
    E.pupil.scale.setScalar(dizzy ? 1.25 : pupil);
    E.pupil.position.set(dizzy ? 0 : lx * .045 - s * .005, dizzy ? 0 : ly * .036, .094);
    if (dizzy) { E.pm.map = spiralTex; E.pupil.rotation.z += dt * 9 * s; } else { E.pm.map = pupilTex; E.pupil.rotation.z = 0; }
  }
  if (name === 'sad') {
    p.tearT -= dt;
    if (p.tearT <= 0) { p.tearT = .22; const E = pick(p.eyes); E.e.updateWorldMatrix(true, false); emit('tear', E.e.localToWorld(_v.set(-E.s * .06, -.1, .06)), 1, { speed: .4 }); }
  }
}
function buildItem(p, id, color) {
  const grp = new THREE.Group();
  const std = (c, o = {}) => toon(c, o);
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0, parent = grp) => {
    const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz); mesh.castShadow = true;
    const open = geo.parameters && ((geo.parameters.thetaLength ?? Math.PI) < Math.PI - .01 || (geo.parameters.phiLength ?? 7) < 6.28 || geo.parameters.openEnded);
    if (geo.type !== 'PlaneGeometry' && geo.type !== 'ShapeGeometry' && !m.isMeshBasicMaterial && !open) outline(mesh, .8);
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
    add(new THREE.BoxGeometry(.22, .15, .05), m, -.135, 1.625, .43, 0, -.3);
    add(new THREE.BoxGeometry(.22, .15, .05), m, .135, 1.625, .43, 0, .3);
    add(new THREE.BoxGeometry(.1, .03, .03), m, 0, 1.66, .46);
  } else if (id === 'kasa') {
    const m = std(0xd9b56a, { roughness: .9 });
    add(new THREE.ConeGeometry(.78, .34, 28), m, 0, 2.0, 0, .06);
    add(new THREE.SphereGeometry(.05, 8, 6), std(0x8a5a2b), 0, 2.18, .01);
  } else if (id === 'patch') {
    const m = std(0x111111);
    add(new THREE.CylinderGeometry(.11, .11, .03, 18), m, -.14, 1.62, .43, HP, 0, 0);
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
    add(new THREE.SphereGeometry(.43, 28, 12, 0, Math.PI * 2, 0, .84), m, 0, 1.55, 0);
    add(new THREE.SphereGeometry(.43, 28, 12, 0, Math.PI * 2, 1.9, Math.PI - 1.9), m, 0, 1.55, 0);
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
    add(new THREE.CylinderGeometry(.46, .46, .2, 24, 1, true, -1.2, 2.4),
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
    const w = std(0xdfe2e8, { roughness: 1 });
    [[0, 1.34, .44, .15], [-.1, 1.27, .45, .11], [.1, 1.27, .45, .11], [0, 1.18, .5, .14], [0, 1.04, .52, .12], [-.06, .94, .5, .09], [.05, .86, .48, .07], [0, .78, .45, .05]]
      .forEach(([x, y, z, r]) => add(new THREE.SphereGeometry(r, 12, 10), w, x, y, z).scale.set(1.1, 1, .7));
    for (const s of [-1, 1]) { const mu = add(new THREE.SphereGeometry(1, 10, 8), w, s * .11, 1.43, .47, 0, 0, -s * .45); mu.scale.set(.13, .04, .05); }
  }
  (HEAD_ITEMS.has(id) ? p.headAcc : p.bodyAcc).add(grp);
}
function disposeObj(o) {
  if (o.parent) o.parent.remove(o);
  o.traverse(m => { if (m.userData.outline) return; if (m.geometry) m.geometry.dispose(); if (m.material && !Array.isArray(m.material)) m.material.dispose(); });
}
function setLook(p, L) {
  p.bandColor = p.browColor = p.eyeGlow = null; p.bandHide = p.hideBelt = false;
  p.tmp.forEach(o => disposeObj(o)); p.tmp = [];
  const m = p.mats, body = L.body ?? 0x1c1f2a;
  m.body.color.setHex(body); p.U.bodyColor.value.setHex(body); p.U.bellyColor.value.setHex(L.belly ?? 0xf4f4f0); p.U.faceColor.value.setHex(L.belly ?? 0xf4f4f0);
  m.band.color.setHex(L.band ?? 0xd8343a);
  m.brow.color.setHex(L.brow ?? 0x15121c);
  m.eye.color.setHex(L.eye ? L.eye : 0xffffff); m.eye.emissive.setHex(L.eye || 0); m.eye.emissiveIntensity = L.eye ? 1.4 : 0;
  m.body.emissive.setHex(L.metal ? 0x2a3038 : 0);
  const op = L.ghost ? .42 : 1;
  p.g.traverse(o => {
    if (o.userData.outline) { o.visible = !L.ghost; return; }
    if (o.material && !o.material.isShaderMaterial && !o.material.isMeshBasicMaterial) { o.material.transparent = op < 1; o.material.opacity = op; }
  });
  while (p.headAcc.children.length) disposeObj(p.headAcc.children[0]);
  while (p.bodyAcc.children.length) disposeObj(p.bodyAcc.children[0]);
  p.anims = [];
  if (L.wear) buildPiece(p, 'wear', L.wear);
  if (L.head) { if (L.headColor !== undefined && !HEADP[L.head]) buildItem(p, L.head, L.headColor); else buildPiece(p, 'head', L.head); }
  if (L.back) { if (L.backColor !== undefined && !BACKP[L.back]) buildItem(p, L.back, L.backColor); else buildPiece(p, 'back', L.back); }
  if (L.hand) buildPiece(p, 'hand', L.hand);
  if (L.beard) buildItem(p, 'beard');
  if (L.emblem) emblemBadge(p, L.emblem);
  p.aura = L.aura || 0;
  // side effects of some pieces: headband colour, hidden headband or belt, eyebrow colour, glowing eyes
  m.band.color.setHex(p.bandColor ?? L.band ?? 0xd8343a);
  p.bandParts.forEach(o => o.visible = !p.bandHide);
  m.brow.color.setHex(p.browColor ?? L.brow ?? 0x15121c);
  const eye = p.eyeGlow ?? L.eye; m.eye.color.setHex(eye || 0xffffff); m.eye.emissive.setHex(eye || 0); m.eye.emissiveIntensity = eye ? 1.4 : 0;
  p.beltG.visible = !p.hideBelt; const bs = L.wear && !p.hideBelt ? 1.07 : 1; p.beltG.scale.set(bs, 1, bs);
  if (L.ghost) p.g.traverse(o => { if (o.material && !o.userData.outline && !o.material.isShaderMaterial) { o.material.transparent = true; o.material.opacity = op; } });
}
function playerLook() {
  return { band: (BAND_COLORS.find(b => b.id === S.cust.band) || BAND_COLORS[0]).c, head: S.cust.head, back: S.cust.back, body: S.cust.body, wear: S.cust.wear, hand: S.cust.hand, emblem: S.clan };
}
