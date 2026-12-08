
// ---------- fighters on the 2D stage ----------
// The game's pose system (actions, stances, celebrations, archetypes) still works in the old body terms
// (arm and leg joint angles, lean, tilt, squash). Each frame that pose is turned into a side-view 2D pose for the SVG paper doll.
const FW = 228; // paper-doll units per world unit (a fighter is about 1.8 world units tall)
const DEG = 180 / Math.PI;
const TIME = { value: 0 };
const allPengs = new Set();
const pose3 = () => ({ x: 0, y: 0, z: 0, rotY: 0, lean: 0, tilt: 0, sq: 1, hx: 0, hy: 0, hz: 0, aL: [0, 0, -.12, 0], aR: [0, 0, .12, 0], lL: [0, 0], lR: [0, 0] });
// a small round patch for the clan emblem on the chest
const EMBLEM_SVG = {
  fire: '<circle cx="14" cy="0" r="9" fill="#1a0a06" stroke="#ff6a3a" stroke-width="2"/><path d="M14,-6q-6,6 -3,9q1,2 3,2q3,0 3,-3q0,-3 -2,-4q1,3 -1,3q-1,-3 0,-7Z" fill="#ff8a2a"/>',
  water: '<circle cx="14" cy="0" r="9" fill="#06142a" stroke="#3aa0ff" stroke-width="2"/><path d="M14,-6q-5,7 -5,9a5,5 0 0,0 10,0q0,-2 -5,-9Z" fill="#7fd4ff"/>',
  snow: '<circle cx="14" cy="0" r="9" fill="#0a1a2a" stroke="#9fdcff" stroke-width="2"/><path d="M14,-6V6M9,-3L19,3M9,3L19,-3" stroke="#e6f6ff" stroke-width="1.8"/>',
};
function makePenguin() { // (kept the old name: every fighter in the game is made here)
  const f = new F2D.Fighter2D(defaultLook(), { facing: 1, scale: .5 });
  f.autoSmear = true; f.el.style.display = 'none';
  fighterLayer.appendChild(f.el);
  const p = { f, human: true, t: rnd(0, 6), baseX: 0, offX: 0, baseZ: 0, rotY: 0, facing: 1, idleT: rnd(3, 7), idleStyle: pick(['tap', 'stretch', 'bow', 'look']),
    down: 0, fly: 0, flyDir: 1, kb: 0, kbDir: 1, hop: 0, cheer: 0, atk: 0, atkDir: 1, act: null, walk: 0, morale: 0, showcase: false, aura: 0, auraT: 0, breathT: rnd(0, 2),
    cur: pose3(), tgt: pose3(), mkPose: pose3, faceTmp: null, faceTmpT: 0, blinkT: rnd(1, 4), blink: 0, chestY: 1.05, handY: -.3, stance: 'basic', L: defaultLook() };
  p.g = { position: V(), rotation: { x: 0, y: 0, z: 0 }, visible: true, dispose() { f.el.remove(); allPengs.delete(p); } };
  p.blob = { visible: true };
  allPengs.add(p);
  return p;
}
function setBelt(p, b) {
  p.rank = b; const col = css(BELTS[b][1]);
  if (p.f.beltColor !== col) { p.f.beltColor = col; if (/gi$/.test(p.L.top || '')) p.f.setLook(p.f.L); }
}
function setLook(p, L) {
  L = Object.assign(defaultLook(), L); p.L = L;
  p.arch = L.arch || null; p.aura = L.aura || 0; p.stance = L.stance || 'basic'; p.morale = 0;
  p.posture = L.posture && L.posture !== 'auto' ? L.posture : ARCH_POSTURE[L.arch] || 'straight';
  p.f.emblem = L.emblem && EMBLEM_SVG[L.emblem] || null;
  if (p.rank !== undefined) p.f.beltColor = css(BELTS[p.rank][1]);
  p.f.setLook(L); p.f.el.style.opacity = L.ghost ? .6 : '';
}
// screen pixel -> world point (at depth z)
function fromScreen(sx, sy, z = 0) { const dz = Math.tanh(z / 1.6), s = VIEW.ppu * VIEW.zoom * (1 + dz * .16); return V((sx - VIEW.W / 2 - VIEW.sx) / s + VIEW.lx, (VIEW.anchor - sy + VIEW.sy + dz * VIEW.ppu * VIEW.zoom * .42) / s + VIEW.ly, z); }
const anchorW = (p, k) => { const a = p.f.anchors && p.f.anchors[k]; return a ? fromScreen(a[0], a[1], p.g.position.z) : V(p.g.position.x, 1, 0); };

// ---------- the old body pose -> a side-view pose ----------
function armTo2D(a, side, front) { // a = [forward swing, twist, out to the side, elbow]
  const fwd = -a[0], out = a[2] * side, o = Math.abs(out) * (out >= 0 ? 1 : .4);
  const down = Math.cos(fwd) * Math.cos(o), ahead = Math.sin(fwd) * Math.cos(o) + (front ? .45 : -.45) * Math.sin(o);
  return [Math.atan2(ahead, down) * DEG, clamp(-a[3] * DEG, -10, 165), 0];
}
const legTo2D = l => [-l[0] * DEG, Math.max(0, l[1]) * DEG, 0];
const _sc = {};
function drivePeng(p, C, dt) {
  const f = p.f, D = f.D, s = Math.sin(p.rotY);
  if (Math.abs(s) > .2) p.facing = s > 0 ? 1 : -1;
  const right = p.facing > 0, fA = right ? C.aR : C.aL, bA = right ? C.aL : C.aR, fL = right ? C.lR : C.lL, bL = right ? C.lL : C.lR;
  const air = C.y > .04;
  const Q = { x: 0, y: 0, rot: 0, lean: 0, crouch: 0, neck: 0, head: 0, kneelB: 0, sq: C.sq, flipX: 1, hand: 'fist',
    aF: armTo2D(fA, right ? 1 : -1, true), aB: armTo2D(bA, right ? -1 : 1, false), lF: legTo2D(fL), lB: legTo2D(bL), feet: [18, -16] };
  // a planted leg keeps its foot on the floor; raised legs swing freely
  const up = l => Math.abs(l[0]) > .3 || l[1] > .55;
  Q.plantF = !air && !up(fL); Q.plantB = !air && !up(bL);
  const knees = (Math.max(0, C.lL[1]) + Math.max(0, C.lR[1])) / 2;
  const wide = knees > .15 || p.stanceAlways;
  Q.feet = [(wide ? 30 : 17) + Math.sin(-fL[0]) * 50, (wide ? -30 : -15) + Math.sin(-bL[0]) * 50];
  Q.crouch = knees * 44 + Math.max(0, -C.y) * FW;
  // with both legs off the floor but no jump, lower the body until a foot touches down (sitting, kneeling)
  if (!air && !Q.plantF && !Q.plantB) {
    const ank = 12 + ((F2D.SHOE[p.L.shoes] || {}).sh || 0) * .6, legY = l => D.thighLen * Math.cos(-l[0] / DEG) + D.shinLen * Math.cos((-l[0] + l[1]) / DEG);
    Q.crouch = Math.max(Q.crouch, D.thighLen + D.shinLen - Math.max(legY(Q.lF), legY(Q.lB)) - 4);
  }
  // lean bends at the hips up to a point; beyond that the whole body tips over (falls, faints, flips)
  const lean = C.lean * DEG, bend = clamp(lean, -38, 38);
  Q.lean = bend; Q.rot = (lean - bend) * .9 - C.tilt * DEG * p.facing;
  Q.neck = clamp(C.hx * DEG * .8, -35, 45); Q.head = clamp(-C.hz * DEG * .6 * p.facing, -25, 25);
  if (Math.abs(C.rotY) > .45) { const c = Math.cos(C.rotY); Q.flipX = (c < 0 ? -1 : 1) * Math.max(.18, Math.abs(c)); }
  // lying down or tipping over: lower the body so it rests on the floor
  const tip = Math.abs(Math.sin(Q.rot / DEG)), groundK = clamp(1 - Math.max(0, C.y - .35) / .6, 0, 1);
  const lie = tip * groundK * ((D.thighLen + D.shinLen) * .9 - 34);
  const fighting = typeof state !== 'undefined' && ['pick', 'reveal', 'event', 'intro', 'vs', 'ending'].includes(state) && !p.showcase;
  Q.hand = fighting || (p.act && /strike|custom|roar|flex|kata|crane/.test(p.act.name)) ? 'fist' : 'open';
  // attitude in the posture when not fighting: slouching, chest out, or hands in the pockets
  const relaxed = !fighting && !p.act && !p.down && !(p.walk > .02) && !air && p.posture && p.posture !== 'straight';
  p.postK = (p.postK || 0) + ((relaxed ? 1 : 0) - (p.postK || 0)) * Math.min(1, dt * 5);
  const k = p.postK;
  if (k > .01) {
    if (p.posture === 'slouch') { const tu = p.turn || 0; Q.lean += (8 - 4 * tu) * k; Q.neck += (12 - 4 * tu) * k; Q.head += 4 * tu * k; Q.crouch += 4 * k; Q.aF[0] += 6 * k; Q.aB[0] += 6 * k; }
    else if (p.posture === 'chest') { Q.lean -= 7 * k; Q.neck -= 9 * k; Q.aF[0] -= 10 * k; Q.aB[0] -= 14 * k; Q.aF[1] += 8 * k; Q.aB[1] += 8 * k; }
    else if (p.posture === 'pockets') { const tu = p.turn || 0, pf = [-8 + 4 * tu, 34 - 14 * tu], pb = [-14, 36]; Q.lean -= 3 * k; Q.neck -= 3 * k;
      for (let i = 0; i < 2; i++) { Q.aF[i] += (pf[i] - Q.aF[i]) * k; Q.aB[i] += (pb[i] - Q.aB[i]) * k; } if (k > .75) Q.hand = 'pocket'; }
  }
  if (p.turn) { Q.turn = p.turn; Q.feet[0] += (-24 - Q.feet[0]) * p.turn; Q.feet[1] += (26 - Q.feet[1]) * p.turn; } // turned toward the camera, the near foot stands on the left
  if (p.flipK !== undefined) Q.flipX *= p.flipK;
  // expression: a held face, a blink now and then, or the mood of the moment
  p.blinkT -= dt; if (p.blinkT < 0) { p.blink = .12; p.blinkT = rnd(2.2, 5); }
  if (p.blink > 0) p.blink -= dt;
  let ex = p.faceTmpT > 0 ? p.faceTmp : baseFace(p);
  if (p.faceTmpT > 0) p.faceTmpT -= dt;
  if (ex === 'sleepy') ex = 'chill';
  if (p.blink > 0 && /neutral|focused|smug|intense|angry/.test(ex)) ex += '_b';
  Q.expr = ex;
  // place it in the world
  const wx = p.baseX + p.offX + C.x, wy = Math.max(0, C.y), wz = C.z + (p.baseZ || 0);
  p.g.position.set(wx, wy, wz);
  toScreen(wx, wy, wz, _sc);
  f.x = _sc.x; f.y = _sc.y + lie * _sc.s / FW; f.scale = _sc.s / FW; f.facing = p.facing;
  if (p.fixed) { f.x = p.fixed.x; f.y = p.fixed.y + lie * p.fixed.s; f.scale = p.fixed.s; } // drawn in its own frame (the character creator)
  f.el.style.display = p.g.visible ? '' : 'none';
  f.drive(Q, dt);
}

// ---------- the animation loop for one fighter (same rules as before, drawn in 2D) ----------
function animPenguin(p, dt) {
  p.t += dt; const t = p.t;
  if (p.hop > 0) { pAct(p, 'hop'); p.hop = 0; }
  if (p.cheer > 0) { pAct(p, 'cheer', { dur: p.cheer }); setFace(p, 'happy', p.cheer); p.cheer = 0; }
  if (p.atk > 0) { pAct(p, 'strike', { dir: p.atkDir }); setFace(p, 'yell', .6); p.atk = 0; }
  if (p.kb > 0) { pAct(p, 'knockback', { dir: p.kbDir }); setFace(p, 'shocked', .9); p.kb = 0; p.f.hit(1); }
  if (p.fly > 0) { pAct(p, 'launch', { dir: p.flyDir }); setFace(p, 'dizzy', 3); p.fly = 0; p.f.hit(2); }
  const P = Object.assign(p.tgt, p.mkPose());
  const br = Math.sin(t * 2.4);
  P.sq = 1 + br * .012; P.aL[2] = -.1 - br * .03; P.aR[2] = .1 + br * .03; P.aL[3] = -.15; P.aR[3] = -.15; P.hz = Math.sin(t * .7) * .03;
  if (p.stancePreview > 0) p.stancePreview -= dt;
  if (((typeof state !== 'undefined' && ['pick', 'reveal', 'event', 'intro', 'vs'].includes(state) && !p.showcase) || p.stancePreview > 0 || p.stanceAlways) && !p.down && !p.walk) {
    const b = Math.sin(t * 6.2), lead = p.facing;
    P.y = -.035 + Math.abs(b) * .035; P.sq = 1 - Math.abs(b) * .012;
    P.aL = [-.55 + b * .04, .25, -.35, -1.95]; P.aR = [-.75 + b * .04, -.25, .35, -2.1];
    P.lL = [-.32 - b * .03, .5]; P.lR = [-.12, .22]; P.rotY = lead * .1; P.hx = .08;
    if (typeof stanceIdle === 'function') stanceIdle(p, P, t);
    if (p.arch && typeof archIdle === 'function') archIdle(p, P, t);
  }
  if (p.walk > .02 && !p.act) { // walking around the hub: swinging legs and arms, a little bounce
    p.walkPh = (p.walkPh || 0) + dt * 10 * p.walk; const s = Math.sin(p.walkPh), run = clamp(p.walk, 0, 1.4);
    P.lL = [s * .6 * run, Math.max(0, -s) * .9 * run + .08]; P.lR = [-s * .6 * run, Math.max(0, s) * .9 * run + .08];
    P.aL = [-s * .55 * run, 0, -.14, -.35 - .4 * run]; P.aR = [s * .55 * run, 0, .14, -.35 - .4 * run];
    P.y = Math.abs(Math.cos(p.walkPh)) * .05 * run; P.lean = .08 * run; P.sq = 1 + Math.abs(Math.cos(p.walkPh)) * .015;
  }
  let rate = 10;
  if (p.down) { P.tilt = -p.flyDir * Math.PI / 2; P.x = p.flyDir * 2.6; P.y = 0; P.aL[2] = -.3; P.aR[2] = .3; }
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
  const C0 = p.cur, k = 1 - Math.exp(-dt * rate);
  for (const key of ['x', 'y', 'z', 'rotY', 'lean', 'tilt', 'sq', 'hx', 'hy', 'hz']) C0[key] += (P[key] - C0[key]) * k;
  for (const key of ['aL', 'aR', 'lL', 'lR']) for (let i = 0; i < P[key].length; i++) C0[key][i] += (P[key][i] - C0[key][i]) * k;
  drivePeng(p, C0, dt);
  if (!p.g.visible || p.ownLayer) return;
  // aura and cold breath
  if (p.aura) { p.auraT -= dt; if (p.auraT <= 0) { p.auraT = .07; burst(V(p.g.position.x + rnd(-.5, .5), rnd(.2, 1.8), rnd(-.3, .3)), 1, [p.aura], { speed: .2, size: .06, life: .9, grav: -.8, up: 0 }); } }
  if (typeof dojo !== 'undefined' && dojo && dojo.breath) { p.breathT -= dt; if (p.breathT <= 0) { p.breathT = rnd(2, 3.2); const m = anchorW(p, 'mouth'); emit('mist', m, 4, { dir: V(p.facing, -.1, 0), speed: .5, size: .14, alpha: .5, life: .6, cone: .2, grav: -.1 }); } }
}
// soft shadows under everyone, drawn on the floor
function drawShadows(g) {
  // nearer fighters (bigger z) are drawn on top
  const order = [...allPengs].filter(q => !q.ownLayer).sort((a, b) => (a.g.position.z || 0) - (b.g.position.z || 0));
  if (order.some((q, i) => fighterLayer.children[i] !== q.f.el)) order.forEach(q => fighterLayer.appendChild(q.f.el));
  for (const p of allPengs) {
    if (p.ownLayer) continue;
    const show = p.g.visible ? '' : 'none'; if (p.f.el.style.display !== show) p.f.el.style.display = show;
    if (!p.g.visible || !p.blob.visible) continue;
    const h = p.g.position.y, b = toScreen(p.g.position.x, 0, p.g.position.z, _sc), w = 54 * _sc.s / FW * Math.max(.4, 1 - h * .4);
    g.fillStyle = `rgba(0,0,0,${.32 * Math.max(.3, 1 - h * .6)})`; g.beginPath(); g.ellipse(b.x, b.y, w * (p.down ? 2 : 1), w * .22, 0, 0, 6.283); g.fill();
  }
}
// a portrait of a fighter (vs screen, cut-ins, the select screen): its SVG, cropped to the head or the whole body
function snapPortrait(p, face = 'intense', { body = false } = {}) {
  const f = p.f;
  // pose for the photo: a clean fighting stance (never caught mid-spin or mid-fall)
  const clean = Object.assign(pose3(), { y: -.02, aL: [-.55, .25, -.35, -1.95], aR: [-.75, -.25, .35, -2.1], lL: [-.32, .5], lR: [-.12, .22], hx: .06 }), keepFx = f.fx.flash;
  f.fx.flash = 0; drivePeng(p, clean, 0);
  if (face) f.drawHead(face, true);
  const a = f.anchors, s = f.scale, c = body ? [(a.head[0] + a.pelvis[0]) / 2, (a.head[1] + a.pelvis[1]) / 2 + 46 * s] : [a.head[0] - 2 * s * f.facing, a.head[1] - 2 * s], r = (body ? 244 : 106) * s;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${c[0] - r} ${c[1] - r} ${r * 2} ${r * 2}" width="384" height="384">${f.el.innerHTML.replace(/<g data-part="fx">[\s\S]*?<\/g>/, '')}</svg>`;
  f.fx.flash = keepFx; drivePeng(p, p.cur, 0);
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
