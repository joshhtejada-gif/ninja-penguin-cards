
// ---------- fighter animation: poses, actions, springs and looking around ----------
const EXPR = { // brow tilt (+ angry, - worried), brow height, upper lid, lower lid, pupil size, beak open, brow asymmetry
  neutral: [0, 0, .18, 0, 1, 0, 0], focused: [.32, -.012, .36, .12, .9, 0, 0], smug: [.05, .01, .5, .2, 1, .06, .3],
  happy: [-.25, .02, .05, .8, 1, .6, 0], shocked: [-.4, .05, 0, 0, .55, .85, 0], angry: [.6, -.025, .42, .22, .82, .3, 0],
  sad: [-.5, .012, .46, 0, 1.12, .12, 0], yell: [.65, -.03, .28, .1, .72, 1, 0], dizzy: [-.2, .02, .12, 0, 1, .45, 0],
  intense: [.55, -.022, .46, .26, .66, .15, 0], hurt: [.35, -.01, .7, .3, .8, .5, 0], sleepy: [-.1, 0, .72, .1, 1, 0, 0],
};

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
  if (state === 'pick' || state === 'reveal') return p === playerPeng && oppNear() ? 'angry' : (typeof archFace === 'function' && archFace(p)) || 'focused';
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
  if (p.human) { // relaxed arms; a bouncing fighting stance with fists up during a match
    P.aL[2] = -.1 - br * .03; P.aR[2] = .1 + br * .03; P.aL[3] = -.15; P.aR[3] = -.15; P.hz = Math.sin(t * .7) * .03;
    if (p.stancePreview > 0) p.stancePreview -= dt;
    if (((typeof state !== 'undefined' && (state === 'pick' || state === 'reveal' || state === 'event' || state === 'intro' || state === 'vs')) || p.stancePreview > 0 || p.stanceAlways) && !p.down && !p.walk) {
      const b = Math.sin(t * 6.2), lead = p === playerPeng ? 1 : -1;
      P.y = -.035 + Math.abs(b) * .035; P.sq = 1 - Math.abs(b) * .012;
      P.aL = [-.55 + b * .04, .25, -.35, -1.95]; P.aR = [-.75 + b * .04, -.25, .35, -2.1];
      P.lL = [-.32 - b * .03, .5]; P.lR = [-.12, .22]; P.rotY = lead * .1; P.hx = .08;
      if (typeof stanceIdle === 'function') stanceIdle(p, P, t);
      if (p.arch && typeof archIdle === 'function') archIdle(p, P, t);
    }
  }
  if (p.walk > .02 && !p.act) { // walking around the hub: swinging legs and arms, a little bounce
    p.walkPh = (p.walkPh || 0) + dt * 10 * p.walk; const s = Math.sin(p.walkPh), run = clamp(p.walk, 0, 1.4);
    P.lL = [s * .6 * run, Math.max(0, -s) * .9 * run + .08]; P.lR = [-s * .6 * run, Math.max(0, s) * .9 * run + .08];
    P.aL = [-s * .55 * run, 0, -.14, -.35 - .4 * run]; P.aR = [s * .55 * run, 0, .14, -.35 - .4 * run];
    P.y = Math.abs(Math.cos(p.walkPh)) * .05 * run; P.lean = .08 * run; P.sq = 1 + Math.abs(Math.cos(p.walkPh)) * .015;
  }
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
  _v.copy(lookTarget(p)); p.neck.worldToLocal(_v); _v.y -= p.head.position.y; _v.normalize();
  const yaw = clamp(Math.atan2(_v.x, _v.z), -1, 1), pitch = clamp(Math.asin(clamp(_v.y, -1, 1)), -.6, .6);
  p.neck.rotation.set(C0.hx - pitch * .35, C0.hy + yaw * .4, C0.hz);
  p.arms[0].sh.rotation.set(C0.aL[0], C0.aL[1], C0.aL[2]); p.arms[0].el.rotation.x = C0.aL[3];
  p.arms[1].sh.rotation.set(C0.aR[0], C0.aR[1], C0.aR[2]); p.arms[1].el.rotation.x = C0.aR[3];
  p.legs[0].hip.rotation.x = C0.lL[0]; p.legs[0].ank.rotation.x = C0.lL[1];
  p.legs[1].hip.rotation.x = C0.lR[0]; p.legs[1].ank.rotation.x = C0.lR[1];
  if (p.rig) retarget(p);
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
      const mouth = p.head.localToWorld(_v.set(0, -.08, .2)), fwd = p.head.localToWorld(_w.set(0, -.08, 1.2)).sub(mouth).normalize();
      emit('mist', mouth, 4, { dir: fwd, speed: .5, size: .14, alpha: .5, life: .6, cone: .2, grav: -.1 });
    }
  }
}
function disposeObj(o) {
  if (o.parent) o.parent.remove(o);
  o.traverse(m => { if (m.userData.outline) return; if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose(); if (m.material && !Array.isArray(m.material)) m.material.dispose(); });
}
