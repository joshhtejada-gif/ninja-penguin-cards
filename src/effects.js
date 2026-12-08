
// ---------- time: slow motion and hit-stop ----------
const TS = { slowT: 0, slowS: 1, stopT: 0 };
function slowmo(scale, realSecs) { TS.slowS = scale; TS.slowT = Math.max(TS.slowT, realSecs); }
function hitstop(secs) { TS.stopT = Math.max(TS.stopT, secs); }
function gameDt(dt) {
  if (TS.stopT > 0) { TS.stopT -= dt; return 0; }
  if (TS.slowT > 0) { TS.slowT -= dt; return dt * TS.slowS; }
  return dt;
}

// effects that run on real time (unaffected by slow motion or hit-stop), like screen flashes
const rfx = [];
function realDuring(secs, fn) { let t = 0; rfx.push(dt => { t += dt; fn(Math.min(1, t / secs)); return t < secs; }); }
function gradeFlash(v = 1, secs = .3, color = 0xffffff) { grade.flashColor.value.setHex(color); grade.flash.value = v; realDuring(secs, u => { grade.flash.value = v * (1 - u); }); }
function updateReal(dt) { for (let i = rfx.length - 1; i >= 0; i--) if (!rfx[i](dt)) rfx.splice(i, 1); }

// ---------- camera director: eased moves, push-ins, dramatic angles and shake ----------
let camAnim = null;
const camLook = CAM_LOOK.clone();
const CAMS = { pos: CAM_POS.clone(), shake: 0, t: 0 };
function camTo(pos, look, dur = .6) { camAnim = { t: 0, dur, p0: CAMS.pos.clone(), p1: pos.clone(), l0: camLook.clone(), l1: look.clone() }; }
function camReset(dur = .6) { if (dur <= 0) { camAnim = null; CAMS.pos.copy(CAM_POS); camLook.copy(CAM_LOOK); } else camTo(CAM_POS, CAM_LOOK, dur); }
function camShake(a) { CAMS.shake = Math.min(1.3, CAMS.shake + a); }
function updateCam(dt) {
  if (camAnim) {
    camAnim.t += dt;
    const u = Math.min(1, camAnim.t / camAnim.dur), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    CAMS.pos.lerpVectors(camAnim.p0, camAnim.p1, e);
    camLook.lerpVectors(camAnim.l0, camAnim.l1, e);
    if (u >= 1) camAnim = null;
  }
  CAMS.t += dt;
  const s = CAMS.shake * CAMS.shake * .32, t = CAMS.t * 38;
  camera.position.set(CAMS.pos.x + Math.sin(t * 1.1) * s, CAMS.pos.y + Math.sin(t * 1.37 + 2) * s, CAMS.pos.z + Math.sin(t * .9 + 4) * s * .5);
  camera.lookAt(camLook.x + Math.sin(t * .8 + 1) * s * .4, camLook.y + Math.sin(t * 1.2 + 3) * s * .4, camLook.z);
  CAMS.shake = Math.max(0, CAMS.shake - dt * 1.8);
}

// ---------- helpers for choreography ----------
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sleep = s => new Promise(r => schedule(s, r));
let fightTok = 0, attacking = false;
ACTIONS.custom = (P, u, a, p) => a.fn(P, u, a, p);
// run a custom pose function on a penguin for a while; resolves when it ends (or is replaced)
function act(p, fn, dur, o = {}) { return new Promise(res => pAct(p, 'custom', { fn, dur, rate: o.rate ?? 30, done: res })); }
const pX = p => p.g.position.x;
const handPos = (p, side) => { const a = p.arms[side > 0 ? 1 : 0]; a.el.updateWorldMatrix(true, false); return a.el.localToWorld(V(0, p.handY ?? -.3, .05)); };
const footPos = (p, side) => { const l = p.legs[side > 0 ? 1 : 0]; l.ank.updateWorldMatrix(true, false); return l.ank.localToWorld(V(0, p.footY ?? -.03, .2)); };
const chest = p => V(pX(p), p.chestY ?? 1.0, .3);
const ELC = { fire: [0xffd060, 0xff7a1a, 0xff3d00], water: [0x9fdcff, 0x3aa0ff, 0xffffff], snow: [0xffffff, 0xcfeeff, 0x9fdcff], shadow: [0xb57bff, 0x6a3fa0, 0x2a1a40] };
const ELHEX = { fire: 0xff7a1a, water: 0x3aa0ff, snow: 0xcfeeff, shadow: 0x9a5aff };
// an effect that updates every frame (game time) until its function returns false
function track(fn) { fx.push({ update: fn }); }
function during(secs, fn) { let t = 0; track(dt => { t += dt; fn(dt, t / secs, t); return t < secs; }); }
function addMesh(geo, mat, pos) { const m = new THREE.Mesh(geo, mat); if (pos) m.position.copy(pos); scene.add(m); return m; }
const fxMat = (c, op = 1, add = true) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, side: THREE.DoubleSide, fog: false });
const hot = (hexc, k = 2) => { const c = new THREE.Color(hexc); c.multiplyScalar(k); return c; };

// ---------- attack effects ----------
const fx = [];
function smoke(x, y = .9) { const p = new THREE.Vector3(x, y, 0); emit('smoke', p, 26, { colors: [0x6b5a8a, 0x3a2f4d, 0x4a3a60], speed: 2 }); emit('magic', p, 14, { colors: [0xb9a3ff, 0x7a5aff] }); }
function impact(el, p, num = 5, power = 1) {
  const at = p.clone();
  SND.play('hit', el, num);
  const big = (1 + clamp((num - 2) / 10, 0, 1) * .8) * (.8 + power * .25);
  if (el === 'fire') { emit('fire', at, 18 * big, { size: big }); emit('spark', at, 16 * big); emit('smoke', at, 6, { size: big }); emit('ember', at, 10 * big, { speed: 3 }); }
  else if (el === 'snow') { emit('snowpuff', at, 16 * big, { size: big }); emit('shard', at, 12 * big); emit('flake', at, 10 * big, { speed: 3 }); }
  else if (el === 'water') { emit('splash', at, 26 * big, { up: 3 }); emit('mist', at, 6); emit('bubble', at, 8); }
  else { emit('smoke', at, 14, { colors: [0x3a2a50, 0x1a1028] }); emit('magic', at, 16, { colors: [0xb57bff, 0x6a3fa0] }); }
  emit('glow', at, 2, { colors: [ELHEX[el] || 0xffffff], size: 1.4 * big });
  if (power >= 2) emit('ring', at, 1, { colors: [ELHEX[el] || 0xffffff], size: 1 + power * .3 });
  if (num >= 9 || power >= 2) { impactKanji(at, el); emit('spark', at, 22, { colors: [0xffffff, 0xfff2a0, ELHEX[el] || 0xffffff], speed: 7 }); SND.play('crack'); }
  if (el === 'fire') { fxLight.position.copy(at); fxLight.intensity = 5; let t = .35; track(dt => { t -= dt; fxLight.intensity = Math.max(0, t / .35 * 5); return t > 0; }); }
}
// a flat shockwave ring on the ground
function groundRing(pos, color, maxR = 3, dur = .5) {
  const m = addMesh(new THREE.RingGeometry(.8, 1, 48), fxMat(hot(color, 1.6), .9), V(pos.x, .06, pos.z));
  m.rotation.x = -Math.PI / 2;
  during(dur, (dt, u) => { m.scale.setScalar(.2 + u * maxR); m.material.opacity = .9 * (1 - u); if (u >= 1) disposeObj(m); });
}
// a rising column (geyser, lava pillar, ice spike glow)
function column(pos, color, h = 3, dur = .8, r = .5, add = true) {
  const m = addMesh(new THREE.CylinderGeometry(r * .7, r, 1, 20, 1, true), fxMat(hot(color, add ? 1.5 : 1), .85, add), V(pos.x, 0, pos.z));
  during(dur, (dt, u) => { const k = u < .25 ? u / .25 : 1 - (u - .25) / .75; m.scale.set(.6 + k * .5, h * Math.max(.02, k), .6 + k * .5); m.position.y = h * Math.max(.02, k) / 2; m.material.opacity = .85 * k; m.rotation.y += dt * 6; if (u >= 1) disposeObj(m); });
}
function fireballMesh(s = 1, el = 'fire') {
  const g = new THREE.Group();
  const cols = { fire: [0xfff3b0, 0xff6a10], shadow: [0xe0c8ff, 0x4a2a7a], water: [0xe6f7ff, 0x2f8fff] }[el];
  g.add(new THREE.Mesh(new THREE.SphereGeometry(.15 * s, 16, 12), new THREE.MeshBasicMaterial({ color: hot(cols[0], 2.2) })));
  const shell = new THREE.Mesh(new THREE.SphereGeometry(.3 * s, 16, 12), fxMat(hot(cols[1], 1.4), .75));
  g.add(shell); g.userData.shell = shell;
  scene.add(g);
  return g;
}
function snowballMesh(s = 1) {
  const m = addMesh(new THREE.SphereGeometry(.26 * s, 18, 14), toon(0xffffff, { rim: false }));
  outline(m, .8); m.castShadow = true;
  return m;
}
function icicleMesh(len = 1, r = .18) {
  const m = addMesh(new THREE.ConeGeometry(r, len, 6), new THREE.MeshPhongMaterial({ color: 0xbfeaff, emissive: 0x2a6a9a, specular: 0xffffff, shininess: 120, flatShading: true, transparent: true, opacity: .92 }));
  m.rotation.x = Math.PI; outline(m, .6);
  return m;
}
// fly an object from a to b with an arc; trail particles while flying
function fly(obj, a, b, dur, { arc = 0, spin = 0, trail = null, trailN = 2, keep = false, scaleTo = null } = {}) {
  return new Promise(res => {
    let t = 0, tr = 0;
    obj.position.copy(a);
    track(dt => {
      t += dt; const u = Math.min(1, t / dur);
      obj.position.lerpVectors(a, b, u); obj.position.y += Math.sin(u * Math.PI) * arc;
      if (spin) obj.rotation.z -= spin * dt;
      if (scaleTo) obj.scale.setScalar(1 + (scaleTo - 1) * u);
      if (obj.userData.shell) obj.userData.shell.scale.setScalar(1 + Math.sin(t * 40) * .15);
      tr -= dt;
      if (trail && tr <= 0) { tr = .025; trail(obj.position); }
      if (u >= 1) { if (!keep) disposeObj(obj); res(); return false; }
      return true;
    });
  });
}
// keep emitting particles from a moving point for a while (flaming fist, aura, frost breath...)
function emitter(getPos, secs, fn, every = .03) { let acc = 0; during(secs, dt => { acc -= dt; if (acc <= 0) { acc = every; fn(getPos()); } }); }
function aura(p, el, secs) {
  const cols = ELC[el] || ELC.shadow;
  emitter(() => V(pX(p) + rnd(-.6, .6), rnd(.1, 1.9), rnd(-.4, .4)), secs, pos => {
    emit('glow', pos, 1, { colors: [cols[1]], size: .8, grav: -2 }); emit('magic', pos, 1, { colors: cols });
  }, .02);
  emitter(() => V(pX(p), .05, 0), secs, pos => groundRing(pos, cols[1], 2.2, .45), .35);
}

// ---------- hit reactions: knocked back, spun, slid or launched depending on the element ----------
ACTIONS.flinch = (P, u, a) => { const d = a.dir || 1, f = Math.sin(Math.min(1, u * 1.4) * Math.PI); P.x = d * .25 * f; P.lean = -.2 * f; P.sq = 1 - .12 * f; P.hx = -.25 * f; };
ACTIONS.kbRoll = (P, u, a) => { // fire: blasted back with a roll
  const d = a.dir || 1, back = sm(0, .45, u) * (1 - sm(.75, 1, u));
  P.x = d * 1.5 * back; P.y = Math.sin(Math.min(1, u / .5) * Math.PI) * .5; P.tilt = -d * Math.PI * 2 * sm(.05, .5, u); P.sq = u > .45 && u < .55 ? .75 : 1;
  P.aL[2] = -1.6; P.aR[2] = 1.6;
};
ACTIONS.launchBounce = (P, u, a) => { // big hits: launched, lands and bounces
  const d = a.dir || 1;
  if (u < .45) { const k = u / .45; P.x = d * 2.2 * k; P.y = Math.sin(k * Math.PI) * 2.4; P.tilt = -d * k * Math.PI * 3; P.aL[2] = -2.2; P.aR[2] = 2.2; }
  else if (u < .65) { const k = (u - .45) / .2; P.x = d * (2.2 + .4 * k); P.y = Math.sin(k * Math.PI) * .6; P.sq = k < .15 ? .7 : 1.05; P.tilt = -d * .3; }
  else if (u < .78) { const k = (u - .65) / .13; P.x = d * (2.6 + .2 * k); P.y = Math.sin(k * Math.PI) * .18; P.sq = k < .2 ? .8 : 1; }
  else { const k = sm(.78, 1, u); P.x = d * 2.8 * (1 - k); P.sq = 1; }
};
function react(p, el, power, dir, last = true) {
  if (!last) { pAct(p, 'flinch', { dir, dur: .35 }); setFace(p, 'hurt', .4); return; }
  if (power >= 3) { pAct(p, 'launchBounce', { dir, dur: 2.2 }); setFace(p, 'dizzy', 2.6); return; }
  if (el === 'fire') pAct(p, 'kbRoll', { dir, dur: 1.1 });
  else if (el === 'water') { pAct(p, 'slide', { dir, dur: 1 }); emitter(() => footPos(p, 1), .5, pos => emit('splash', pos, 3, { up: 1.5, speed: 1.5 }), .04); }
  else if (el === 'snow') pAct(p, 'spin', { dir, dur: 1.1 });
  else pAct(p, 'knockback', { dir, dur: .9 });
  setFace(p, power >= 2 ? 'dizzy' : 'shocked', power >= 2 ? 1.6 : 1);
}

// a big wave that rolls across the whole mat (Tide's trick and Tidal Wave)
function waveMesh(scale = 1) {
  const obj = new THREE.Group();
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1.6, .55, 12, 32, Math.PI), new THREE.MeshToonMaterial({ color: 0x2f8fff, gradientMap: toonRamp, transparent: true, opacity: .88 }));
  const foam = new THREE.Mesh(new THREE.TorusGeometry(1.62, .2, 8, 32, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  wave.rotation.y = foam.rotation.y = Math.PI / 2; foam.position.set(.3, .15, 0);
  obj.add(wave, foam); obj.rotation.z = -.25; obj.scale.set(scale, scale, 2.2 * scale);
  scene.add(obj);
  return obj;
}
function bigWave(onMid) {
  const obj = waveMesh(1);
  SND.play('wave');
  let t = 0, mid = false, trail = 0;
  track(dt => {
    t += dt; const u = Math.min(1, t / 1.5);
    obj.position.set(-10 + 20 * u, 0, .5);
    trail -= dt;
    if (trail <= 0) { trail = .03; emit('splash', V(obj.position.x, 1.4, rnd(-1, 1.5)), 4, { up: 2 }); }
    if (!mid && u > .5) { mid = true; onMid && onMid(); }
    if (u >= 1) { disposeObj(obj); return false; }
    return true;
  });
}

// big hits flash a brush kanji where they land
const IMPACT_K = { fire: ['BOOM!', 'BLAZE!', 'POW!'], water: ['SPLASH!', 'WHAM!', 'CRASH!'], snow: ['CRACK!', 'SMASH!', 'FREEZE!'], shadow: ['VOID!', 'DOOM!'] };
function impactKanji(at, el) {
  const k = document.getElementById('impactK'); if (!k) return;
  const v = at.clone().project(camera);
  k.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; k.style.top = ((1 - v.y) / 2 * innerHeight - innerHeight * .08) + 'px';
  k.textContent = pick(IMPACT_K[el] || IMPACT_K.fire); k.style.setProperty('--c', '#' + new THREE.Color(ELHEX[el] || 0xffffff).getHexString());
  k.classList.remove('on'); void k.offsetWidth; k.classList.add('on');
}
