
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

// ---------- camera director: pans, push-ins and shake (the old 3D camera moves are read as a look point and a distance) ----------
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
  const raw = CAM_DIST / Math.max(.4, CAMS.pos.distanceTo(camLook));
  VIEW.zoom = clamp(1 + (raw - 1) * .55, .7, 2.5);
  VIEW.lx = camLook.x + (CAMS.pos.x - camLook.x) * .12;
  // during a fight, never push in so far that a fighter leaves the screen
  if (typeof state !== 'undefined' && ['reveal', 'pick', 'event', 'ending', 'cine', 'intro'].includes(state) && playerPeng.g.visible && oppPeng.g.visible) {
    const dev = Math.max(Math.abs(pX(playerPeng) - VIEW.lx), Math.abs(pX(oppPeng) - VIEW.lx)) + .55;
    VIEW.zoom = Math.max(.7, Math.min(VIEW.zoom, VIEW.W * .5 / (dev * VIEW.ppu)));
  }
  VIEW.ly = camLook.y + (VIEW.zoom - 1) * .05;
  const s = CAMS.shake * CAMS.shake * .32, t = CAMS.t * 38;
  VIEW.sx = Math.sin(t * 1.1) * s * VIEW.ppu * .5; VIEW.sy = Math.sin(t * 1.37 + 2) * s * VIEW.ppu * .5;
  camera.position.copy(CAMS.pos);
  CAMS.shake = Math.max(0, CAMS.shake - dt * 1.8);
}

// ---------- helpers for choreography ----------
const sleep = s => new Promise(r => schedule(s, r));
let fightTok = 0, attacking = false;
ACTIONS.custom = (P, u, a, p) => a.fn(P, u, a, p);
// run a custom pose function on a fighter for a while; resolves when it ends (or is replaced)
function act(p, fn, dur, o = {}) { return new Promise(res => pAct(p, 'custom', { fn, dur, rate: o.rate ?? 30, done: res })); }
const pX = p => p.g.position.x;
const handPos = (p, side) => anchorW(p, (side > 0) === (p.facing > 0) ? 'handF' : 'handB');
const footPos = (p, side) => anchorW(p, (side > 0) === (p.facing > 0) ? 'footF' : 'footB');
const chest = p => { const c = anchorW(p, 'chest'); c.z = .3; return c; };
const ELC = { fire: [0xffd060, 0xff7a1a, 0xff3d00], water: [0x9fdcff, 0x3aa0ff, 0xffffff], snow: [0xffffff, 0xcfeeff, 0x9fdcff], shadow: [0xb57bff, 0x6a3fa0, 0x2a1a40] };
const ELHEX = { fire: 0xff7a1a, water: 0x3aa0ff, snow: 0xcfeeff, shadow: 0x9a5aff };
// an effect that updates every frame (game time) until its function returns false
const fx = [];
function track(fn) { fx.push({ update: fn }); }
function during(secs, fn) { let t = 0; track(dt => { t += dt; fn(dt, t / secs, t); return t < secs; }); }
const INKC = '#15101c';
const pathOf = (g, pts, close = true) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
const inkLine = (g, w = .035) => { g.strokeStyle = INKC; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };

// ---------- screen effects: manga speed lines, impact frames, dash lines ----------
function speedLines(secs = .6, { at = null, color = '#ffffff', n = 46, inner = .32, dark = false } = {}) {
  let t = 0;
  screenFx.push((g, dt) => {
    t += dt; const u = t / secs; if (u >= 1) return false;
    const c = at ? toScreen(at.x, at.y, at.z || 0, {}) : { x: VIEW.W / 2, y: VIEW.H / 2 }, R = Math.hypot(VIEW.W, VIEW.H);
    g.save(); g.globalAlpha = Math.min(1, (1 - u) * 1.6) * .85; g.fillStyle = dark ? '#000' : color;
    for (let i = 0; i < n * (perf.lite ? .5 : 1); i++) {
      const a = Math.random() * 6.283, w = rnd(.004, .016), r0 = R * rnd(inner, inner + .22);
      g.beginPath(); g.moveTo(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R); g.lineTo(c.x + Math.cos(a + w) * R, c.y + Math.sin(a + w) * R); g.lineTo(c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0); g.fill();
    }
    g.restore(); return true;
  });
}
function dashLines(p, secs = .3) { // horizontal speed lines streaming behind a dashing fighter
  let t = 0;
  screenFx.push((g, dt) => {
    t += dt; if (t > secs) return false;
    const c = toScreen(pX(p), 1, 0, {}), d = -p.facing;
    g.save(); g.globalAlpha = .7 * (1 - t / secs); g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const y = c.y + rnd(-1, 1) * c.s * .9, x = c.x + d * rnd(.2, .6) * c.s, L = rnd(.6, 1.6) * c.s; g.lineWidth = rnd(1.5, 4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * L, y); g.stroke(); }
    g.restore(); return true;
  });
}
function impactFrame(at, el) { // two flashed frames: an inverted silhouette frame, then a colour burst
  if (perf.lite) return gradeFlash(.6, .15);
  let t = 0; const col = css(ELHEX[el] || 0xffffff);
  screenFx.push((g, dt) => {
    t += dt; if (t > .11) return false;
    const c = toScreen(at.x, at.y, 0, {}), dark = t < .055;
    g.save(); g.globalAlpha = .9; g.fillStyle = dark ? '#0b0710' : col; g.fillRect(0, 0, VIEW.W, VIEW.H);
    g.fillStyle = dark ? '#fff' : '#fff8d0'; g.beginPath();
    const R = Math.hypot(VIEW.W, VIEW.H) * .6;
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = i % 2 ? R * .08 : R * rnd(.25, 1); g.lineTo(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r); }
    g.closePath(); g.fill(); g.restore(); return true;
  });
}
// a comic-book impact star where a hit lands
function impactStar(at, el, size = 1) {
  const col = css(ELHEX[el] || 0xffe14a), pts = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, r = i % 2 ? .35 : rnd(.75, 1.1); return [Math.cos(a) * r, Math.sin(a) * r]; });
  const s = sprite((g, o) => { pathOf(g, pts); g.fillStyle = '#fff'; g.fill(); inkLine(g, .06); g.scale(.62, .62); pathOf(g, pts); g.fillStyle = col; g.fill(); g.scale(.5, .5); pathOf(g, pts); g.fillStyle = '#fffbe0'; g.fill(); });
  s.position.copy(at); s.rotation.z = rnd(0, 6);
  during(.22, (dt, u) => { const k = (u < .3 ? u / .3 : 1) * size * .9; s.scale.set(k, k, 1); s.opacity = 1 - Math.max(0, u - .6) / .4; if (u >= 1) disposeObj(s); });
}

// ---------- attack effects ----------
function smoke(x, y = .9) { const p = V(x, y, 0); emit('smoke', p, 26, { colors: [0x6b5a8a, 0x3a2f4d, 0x4a3a60], speed: 2 }); emit('magic', p, 14, { colors: [0xb9a3ff, 0x7a5aff] }); }
function impact(el, p, num = 5, power = 1) {
  const at = p.clone();
  SND.play('hit', el, num);
  const big = (1 + clamp((num - 2) / 10, 0, 1) * .8) * (.8 + power * .25);
  if (el === 'fire') { emit('fire', at, 18 * big, { size: big }); emit('spark', at, 16 * big); emit('smoke', at, 6, { size: big }); emit('ember', at, 10 * big, { speed: 3 }); }
  else if (el === 'snow') { emit('snowpuff', at, 16 * big, { size: big }); emit('shard', at, 12 * big); emit('flake', at, 10 * big, { speed: 3 }); }
  else if (el === 'water') { emit('splash', at, 26 * big, { up: 3 }); emit('mist', at, 6); emit('bubble', at, 8); }
  else { emit('smoke', at, 14, { colors: [0x3a2a50, 0x1a1028] }); emit('magic', at, 16, { colors: [0xb57bff, 0x6a3fa0] }); }
  emit('glow', at, 2, { colors: [ELHEX[el] || 0xffffff], size: 1.4 * big });
  impactStar(at, el, .7 + power * .25);
  if (power >= 2) { emit('ring', at, 1, { colors: [ELHEX[el] || 0xffffff], size: 1 + power * .3 }); impactFrame(at, el); speedLines(.35, { at, inner: .18 }); }
  if (num >= 9 || power >= 2) { impactKanji(at, el); emit('spark', at, 22, { colors: [0xffffff, 0xfff2a0, ELHEX[el] || 0xffffff], speed: 7 }); SND.play('crack'); }
}
// a flat shockwave ring on the floor
function groundRing(pos, color, maxR = 3, dur = .5) {
  const col = css(color), s = sprite((g, o) => { g.scale(1, .22); g.beginPath(); g.arc(0, 0, 1, 0, 6.283); g.strokeStyle = col; g.lineWidth = .14; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = .05; g.stroke(); }, { front: false });
  s.position.set(pos.x, .02, pos.z || 0);
  during(dur, (dt, u) => { s.scale.setScalar(.2 + u * maxR); s.opacity = .9 * (1 - u); if (u >= 1) disposeObj(s); });
}
// a rising column (geyser, lava pillar, ice spike glow): a wobbling cel-shaded pillar
function column(pos, color, h = 3, dur = .8, r = .5) {
  const col = css(color), lite = hot(color, 1.5), s = sprite((g, o) => {
    const H = o.userData.h, R = o.userData.r, t = TIME.value * 14, edge = (k, side) => side * R * (1 - k * .3) * (1 + Math.sin(t + k * 9 + side) * .12);
    const pts = []; for (let i = 0; i <= 8; i++) pts.push([edge(i / 8, 1), -H * i / 8]); for (let i = 8; i >= 0; i--) pts.push([edge(i / 8, -1), -H * i / 8]);
    pathOf(g, pts); g.fillStyle = col; g.fill(); inkLine(g, .04);
    g.save(); g.scale(.45, 1); pathOf(g, pts); g.fillStyle = lite; g.fill(); g.restore();
  });
  s.position.set(pos.x, 0, (pos.z || 0) + .1); s.userData = { h: 0, r };
  during(dur, (dt, u) => { const k = u < .25 ? u / .25 : 1 - (u - .25) / .75; s.userData.h = h * Math.max(.02, k); s.userData.r = r * (.6 + k * .5); s.opacity = Math.min(1, k * 1.5); if (u >= 1) disposeObj(s); });
}
// projectiles: drawn with thick outlines and two-tone shading
function fireballMesh(s = 1, el = 'fire') {
  const cols = { fire: ['#fff3b0', '#ff6a10', '#c02a00'], shadow: ['#e0c8ff', '#7a4ac0', '#2a1040'], water: ['#e6f7ff', '#2f8fff', '#0a4ab0'] }[el] || ['#fff3b0', '#ff6a10', '#c02a00'];
  const o = sprite((g, o) => {
    const t = TIME.value * 30, R = .3 * s * (1 + Math.sin(t) * .08), pts = [];
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = R * (i % 2 ? 1 : 1.35 + Math.sin(t + i) * .2); pts.push([Math.cos(a) * r - (Math.cos(a) > 0 ? 0 : R * .4 * -Math.cos(a)), Math.sin(a) * r]); }
    pathOf(g, pts); g.fillStyle = cols[1]; g.fill(); inkLine(g, .035);
    g.beginPath(); g.arc(R * .1, 0, R * .55, 0, 6.283); g.fillStyle = cols[0]; g.fill();
  });
  o.userData.shell = true;
  return o;
}
function snowballMesh(s = 1) {
  return sprite(g => { const R = .26 * s; g.beginPath(); g.arc(0, 0, R, 0, 6.283); g.fillStyle = '#ffffff'; g.fill(); g.save(); g.clip(); g.beginPath(); g.arc(-R * .35, R * .35, R, 0, 6.283); g.fillStyle = '#bfe0ff'; g.fill(); g.restore(); g.beginPath(); g.arc(0, 0, R, 0, 6.283); inkLine(g, .03); g.beginPath(); g.arc(R * .3, -R * .35, R * .2, 0, 6.283); g.fillStyle = '#fff'; g.fill(); });
}
function icicleMesh(len = 1, r = .18) {
  return sprite(g => { pathOf(g, [[-r, -len / 2], [r, -len / 2], [0, len / 2]]); g.fillStyle = '#bfeaff'; g.fill(); g.save(); g.clip(); pathOf(g, [[0, -len / 2], [r, -len / 2], [0, len / 2]]); g.fillStyle = '#7fc4ef'; g.fill(); g.restore(); pathOf(g, [[-r, -len / 2], [r, -len / 2], [0, len / 2]]); inkLine(g, .03); pathOf(g, [[-r * .5, -len * .4], [-r * .2, -len * .4], [-r * .05, len * .1]]); g.fillStyle = '#fff'; g.fill(); });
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
    emit('glow', pos, 1, { colors: [cols[1]], size: .8, grav: -2 }); emit('magic', pos, 1, { colors: cols }); emit('fire', pos, 1, { colors: [cols[0], cols[1]], size: .5, color2: cols[2] });
  }, .02);
  emitter(() => V(pX(p), .05, 0), secs, pos => groundRing(pos, cols[1], 2.2, .45), .35);
  // an outline glow around the fighter while powered up
  const glow = perf.lite ? '' : `drop-shadow(0 0 5px ${css(cols[1])}) drop-shadow(0 0 12px ${css(cols[0])})`; p.f.glowFilter = glow;
  setTimeout(() => { if (p.f.glowFilter === glow) p.f.glowFilter = ''; }, secs * 1000);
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
  p.f.hit(last ? 1 + power : .5);
  if (!last) { pAct(p, 'flinch', { dir, dur: .35 }); setFace(p, 'hurt', .4); return; }
  if (power >= 3) { pAct(p, 'launchBounce', { dir, dur: 2.2 }); setFace(p, 'dizzy', 2.6); return; }
  if (el === 'fire') pAct(p, 'kbRoll', { dir, dur: 1.1 });
  else if (el === 'water') { pAct(p, 'slide', { dir, dur: 1 }); emitter(() => footPos(p, 1), .5, pos => emit('splash', pos, 3, { up: 1.5, speed: 1.5 }), .04); }
  else if (el === 'snow') pAct(p, 'spin', { dir, dur: 1.1 });
  else pAct(p, 'knockback', { dir, dur: .9 });
  setFace(p, power >= 2 ? 'dizzy' : 'shocked', power >= 2 ? 1.6 : 1);
}

// a big curling wave (Tide's trick, Tidal Wave, surf): layered blues, a white foam lip and an ink outline
function waveMesh(scale = 1) {
  const o = sprite((g, o) => {
    const t = TIME.value * 6, lip = Math.sin(t) * .06;
    const body = [[-2.2, 0], [-2, -1.2], [-1.2, -2.3], [0, -2.9], [.9, -2.8 + lip], [1.5, -2.3], [1.3, -1.9], [.8, -2.15], [.3, -1.9], [.1, -1.2], [.5, -.4], [1.4, 0]];
    pathOf(g, body); g.fillStyle = '#2f8fff'; g.fill(); g.save(); g.clip(); g.fillStyle = '#1a5ad8'; g.fillRect(-2.4, -1.4, 4, 1.6); g.fillStyle = '#7fd0ff'; g.beginPath(); g.ellipse(-.6, -2.2, 1.1, .35, -.3, 0, 6.283); g.fill(); g.restore();
    pathOf(g, body); inkLine(g, .05);
    g.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { const a = i / 6, x = -.9 + a * 2.3 + Math.sin(t + i) * .04, y = -2.75 + Math.sin(a * 3) * .3 + lip; g.beginPath(); g.arc(x, y, .16 + (i % 2) * .08, 0, 6.283); g.fill(); }
    g.strokeStyle = '#ffffff'; g.lineWidth = .06; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-.4 + i * .35, -1.1 + i * .25, .5, 3.6, 5.4); g.stroke(); }
  });
  o.scale.setScalar(scale);
  return o;
}
function bigWave(onMid) {
  const obj = waveMesh(1.1);
  SND.play('wave');
  let t = 0, mid = false, trail = 0;
  track(dt => {
    t += dt; const u = Math.min(1, t / 1.5);
    obj.position.set(-10 + 20 * u, 0, .5);
    trail -= dt;
    if (trail <= 0) { trail = .03; emit('splash', V(obj.position.x + 1, 2.6, rnd(-1, 1.5)), 4, { up: 2 }); }
    if (!mid && u > .5) { mid = true; onMid && onMid(); }
    if (u >= 1) { disposeObj(obj); return false; }
    return true;
  });
}

// big hits flash a word where they land
const IMPACT_K = { fire: ['BOOM!', 'BLAZE!', 'POW!'], water: ['SPLASH!', 'WHAM!', 'CRASH!'], snow: ['CRACK!', 'SMASH!', 'FREEZE!'], shadow: ['VOID!', 'DOOM!'] };
function impactKanji(at, el) {
  const k = document.getElementById('impactK'); if (!k) return;
  const v = toScreen(at.x, at.y, at.z || 0, {});
  k.style.left = v.x + 'px'; k.style.top = (v.y - innerHeight * .08) + 'px';
  k.textContent = pick(IMPACT_K[el] || IMPACT_K.fire); k.style.setProperty('--c', css(ELHEX[el] || 0xffffff));
  k.classList.remove('on'); void k.offsetWidth; k.classList.add('on');
}
