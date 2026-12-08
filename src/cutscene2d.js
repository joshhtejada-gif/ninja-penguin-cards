
// ---------- legendary ultimates: full-screen manga cut-ins, then a 2D super move ----------
const ULTS = {
  fire: { id: 'phoenix', name: 'PHOENIX INFERNO', color: '#ff8a2a' },
  water: { id: 'tsunami', name: 'TSUNAMI DRAGON', color: '#4fd8ff' },
  snow: { id: 'zero', name: 'ABSOLUTE ZERO', color: '#cfeeff' },
};
const CUT = { skip: false, res: null };
const cutWait = s => CUT.skip ? Promise.resolve() : Promise.race([sleep(s), new Promise(r => { CUT.res = r; })]);
function bars(on) { $('cine').classList.toggle('on', on); }
function showCutin(img, color) {
  const el = $('cutin');
  el.style.setProperty('--c', color);
  el.querySelector('img').src = img;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
}
function slam(text, color, cls = '') {
  const el = $('slam');
  el.className = cls; el.textContent = text; el.style.setProperty('--c', color);
  void el.offsetWidth; el.classList.add('on');
}
function announce(text, color = '#ffd76a', sub = '') {
  const el = $('announce');
  el.innerHTML = text + (sub ? `<small>${sub}</small>` : '');
  el.style.setProperty('--c', color);
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  SND.play('announce');
}
// a manga page: two slanted panels (the fighter powering up, a close-up of the eyes), speed lines, halftone and the move name
function mangaCutin(p, U, el) {
  let ov = $('mangaCut');
  if (!ov) { ov = document.createElement('div'); ov.id = 'mangaCut'; document.body.appendChild(ov); }
  const body = snapPortrait(p, 'yell', { body: true }), eyes = snapPortrait(p, 'intense');
  const lines = Array.from({ length: 70 }, (_, i) => { const a = i / 70 * 6.283 + rnd(-.03, .03), w = rnd(.006, .02), r0 = rnd(18, 34);
    return `M${50 + Math.cos(a) * r0},${50 + Math.sin(a) * r0}L${50 + Math.cos(a - w) * 90},${50 + Math.sin(a - w) * 90}L${50 + Math.cos(a + w) * 90},${50 + Math.sin(a + w) * 90}Z`; }).join('');
  const glyph = { fire: '🔥', water: '🌊', snow: '❄️' }[el] || '⚡';
  ov.style.setProperty('--c', U.color);
  ov.innerHTML = `<div class="mp p1"><div class="ht"></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" class="sl"><path d="${lines}"/></svg><img src="${body}" alt=""></div>
    <div class="mp p2"><div class="ht"></div><img src="${eyes}" alt=""></div>
    <div class="mn"><small>${glyph} LEGENDARY ${glyph}</small>${U.name}</div><div class="fx">BOOM!!</div>`;
  ov.classList.remove('on'); void ov.offsetWidth; ov.classList.add('on');
  return () => ov.classList.remove('on');
}
// the camera circles in on the attacker (2D: a slow push-in with a sideways drift)
function orbit(p, secs, dir) {
  camAnim = null;
  const cx = pX(p);
  return new Promise(res => during(secs, (dt, u) => {
    CAMS.pos.set(cx + Math.sin((-1 + u * 2) * dir) * .8, 1.4, 3.6 - u * .6);
    camLook.set(cx, 1.15, 0);
    if (u >= 1) res();
  }));
}
// ---------- the three super moves, drawn in 2D ----------
function phoenixSprite() {
  return sprite((g, o) => {
    const t = TIME.value * 9, flap = Math.sin(t) * .7;
    const wing = s => { g.save(); g.scale(1, s); g.rotate(-flap * .5); pathOf(g, [[-.1, 0], [.4, -1.3], [1.6, -2.2], [1.25, -1.5], [2.1, -1.7], [1.4, -1], [1.9, -.8], [.9, -.3]]); g.fillStyle = '#ff6a10'; g.fill(); inkLine(g, .05);
      pathOf(g, [[.1, -.1], [.6, -1], [1.3, -1.5], [.8, -.4]]); g.fillStyle = '#ffd060'; g.fill(); g.restore(); };
    wing(1);
    pathOf(g, [[-1.4, .1], [-.7, -.35], [.5, -.45], [1.1, -.25], [1.45, -.3], [1.75, -.2], [1.45, -.05], [1.05, .15], [.2, .35], [-.8, .3], [-1.9, .7], [-1.6, .2], [-2.2, .2]]);
    g.fillStyle = '#ff8a1a'; g.fill(); inkLine(g, .05);
    g.beginPath(); g.ellipse(.1, -.05, .8, .22, 0, 0, 6.283); g.fillStyle = '#fff0a0'; g.fill();
    g.beginPath(); g.arc(1.2, -.25, .07, 0, 6.283); g.fillStyle = INKC; g.fill();
    wing(-.55);
  }, { add: false });
}
function dragonSprite() { // a water dragon: a chain of body segments following a path, with a horned head
  const o = sprite((g, o) => {
    const P = o.userData.pts; if (!P || P.length < 2) return;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [w, c] of [[.95, INKC], [.82, '#2f8fff'], [.4, '#9fe4ff']]) { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
    g.fillStyle = '#ffffff'; for (let i = 2; i < P.length; i += 3) { g.beginPath(); g.arc(P[i][0], P[i][1], .1, 0, 6.283); g.fill(); }
    const [hx, hy] = P[0], [nx, ny] = P[1], a = Math.atan2(hy - ny, hx - nx);
    g.save(); g.translate(hx, hy); g.rotate(a);
    pathOf(g, [[-.4, -.45], [.5, -.35], [1.1, -.1], [1.15, .1], [.5, .3], [-.4, .45]]); g.fillStyle = '#2f8fff'; g.fill(); inkLine(g, .05);
    pathOf(g, [[-.2, -.4], [-.7, -.95], [-.05, -.5]]); g.fillStyle = '#e8f8ff'; g.fill(); inkLine(g, .03);
    g.beginPath(); g.arc(.45, -.12, .1, 0, 6.283); g.fillStyle = '#fff4a0'; g.fill(); inkLine(g, .02);
    pathOf(g, [[.6, .12], [1.1, .08], [.7, .3]]); g.fillStyle = '#fff'; g.fill();
    g.restore();
  });
  o.position.set(0, 0, .2); o.userData.pts = [];
  return o;
}
function spikeSprite(h, r, lean) {
  return sprite(g => { pathOf(g, [[-r, 0], [r, 0], [lean * h, -h]]); g.fillStyle = '#cfeeff'; g.fill(); g.save(); g.clip(); pathOf(g, [[0, 0], [r, 0], [lean * h, -h]]); g.fillStyle = '#7fc4ef'; g.fill(); g.restore(); pathOf(g, [[-r, 0], [r, 0], [lean * h, -h]]); inkLine(g, .04); pathOf(g, [[-r * .5, -h * .05], [-r * .25, -h * .05], [lean * h * .8, -h * .8]]); g.fillStyle = '#fff'; g.fill(); });
}
const ULT_SEQ = {
  async fire(c) { // the fighter bursts into a giant fire phoenix that dives onto the opponent
    const A = c.A, B = c.B, d = c.dir;
    column(V(pX(A), 0, 0), 0xff5a10, 5, 1, .9);
    emit('fire', V(pX(A), 1, 0), 60, { up: 4, size: 1.6 }); SND.play('roar');
    const ph = phoenixSprite(); ph.scale.setScalar(.2); ph.position.set(pX(A), 1, 0); ph.flipX = d;
    let alive = true; track(() => { if (Math.random() < .8) { emit('fire', ph.position.clone().add(V(-d * rnd(0, 1.6) * ph.scale.x, rnd(-.3, .3), 0)), 3, { size: 1.5 }); emit('ember', ph.position, 2, { speed: 2 }); } return alive; });
    camTo(V(pX(A), 2.6, 5.4), V(pX(A), 2.6, 0), .7);
    await new Promise(res => during(.4, (dt, u) => { ph.scale.setScalar(.2 + u * .8); if (u >= 1) res(); }));
    await fly(ph, ph.position.clone(), V(pX(A) + d * .6, 4.2, 0), .8, { keep: true });
    if (CUT.skip) { alive = false; disposeObj(ph); return; }
    slowmo(.3, .7); camTo(V((pX(A) + pX(B)) / 2, 2.4, 7.6), V(pX(B), 1.4, 0), .6);
    speedLines(.7, { at: V(pX(B), 1, 0), color: '#ffe0a0' });
    ph.rotation.z = -.6;
    await fly(ph, ph.position.clone(), V(pX(B), .8, 0), .6, { keep: true, scaleTo: 1.4 });
    alive = false; disposeObj(ph);
    for (let i = 0; i < 5; i++) groundRing(V(pX(B), 0, 0), 0xff6a10, 3 + i * 1.2, .5 + i * .1);
    emit('fire', V(pX(B), .8, 0), 120, { speed: 5, size: 2 }); emit('spark', V(pX(B), 1, 0), 60, { speed: 2 });
  },
  async water(c) { // a water dragon rises out of a wave and crashes down
    const A = c.A, B = c.B, d = c.dir;
    const w = waveMesh(1.6); w.position.set(pX(A) - d * 1.4, -3, -.4); w.flipX = d; w.front = false;
    SND.play('wave'); camTo(V(pX(A), 2.2, 6), V(pX(A) - d * .5, 2.2, 0), .6);
    await new Promise(res => during(.6, (dt, u) => { w.position.y = -3 + u * 3; emit('splash', V(w.position.x + rnd(-1.5, 1.5), 3, 0), 6, { up: 3 }); if (u >= 1) res(); }));
    if (CUT.skip) { disposeObj(w); return; }
    const dr = dragonSprite(), mid = (pX(A) + pX(B)) / 2;
    const K = [[pX(A) - d * 1.6, -.5], [pX(A) - d * .5, 3.5], [mid, 5.4], [pX(B) + d * 1.2, 3.8], [pX(B), .7]];
    const at = s => { const n = K.length - 1, i = Math.min(n - 1, Math.floor(s * n)), f = s * n - i, p0 = K[Math.max(0, i - 1)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(n, i + 2)];
      const cr = (a, b, c2, e, t) => .5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - e) * t * t + (-a + 3 * b - 3 * c2 + e) * t * t * t); return [cr(p0[0], p1[0], p2[0], p3[0], f), cr(p0[1], p1[1], p2[1], p3[1], f)]; };
    SND.play('roar'); camTo(V(mid, 2.4, 9.4), V(mid, 2.4, 0), .8);
    await new Promise(res => during(2.0, (dt, u) => {
      const s = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, pts = [];
      for (let i = 0; i < 22; i++) { const k = clamp(s - i * .025, 0, 1); if (s - i * .025 <= 0) break; const [x, y] = at(k); pts.push([x - dr.position.x, -(y - dr.position.y)]); }
      dr.userData.pts = pts;
      if (pts.length > 2 && Math.random() < .7) emit('splash', V(pts[2][0], -pts[2][1], .2), 3, { up: 1 });
      if (u > .45 && u < .5) slowmo(.35, .5);
      if (u >= 1) res();
    }));
    disposeObj(w); disposeObj(dr);
    emit('splash', V(pX(B), .8, 0), 140, { up: 6, speed: 3, size: 1.5 }); emit('mist', V(pX(B), 1, 0), 20, { size: 2 });
    for (let i = 0; i < 4; i++) groundRing(V(pX(B), 0, 0), 0x4fd8ff, 3 + i * 1.3, .5 + i * .1);
  },
  async snow(c) { // everything freezes, giant ice spikes erupt in a line, then shatter
    const A = c.A, B = c.B, d = c.dir;
    SND.play('freezeAll');
    during(.5, (dt, u) => { grade.frost.value = u; });
    slowmo(.35, 1.2);
    emitter(() => V(pX(B) + rnd(-6, 6), rnd(0, 4), rnd(-1, 1)), 1.6, pos => emit('flake', pos, 3, { speed: 2, size: 1.4 }), .02);
    const ice = sprite(g => { pathOf(g, [[-.6, 0], [.6, 0], [.7, -1.2], [.3, -2.3], [-.4, -2.2], [-.7, -1.1]]); g.fillStyle = 'rgba(191,234,255,.55)'; g.fill(); inkLine(g, .04); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-.45, -2, .08, 1.7); });
    ice.position.set(pX(B), 0, .4); ice.scale.set(.01, .01, 1);
    camTo(V(pX(B) - d * .8, 1.3, 4.2), V(pX(B), 1.1, 0), .5);
    await new Promise(res => during(.45, (dt, u) => { ice.scale.set(u, u, 1); if (u >= 1) res(); }));
    setFace(B, 'shocked', 3);
    camTo(V((pX(A) + pX(B)) / 2, 2.2, 7.4), V((pX(A) + pX(B)) / 2, 1, 0), .5);
    const spikes = [];
    for (let i = 0; i < 9; i++) {
      if (CUT.skip) break;
      const x = pX(A) + (pX(B) - pX(A)) * (i + 1) / 9, h = 1 + i * .35, m = spikeSprite(h, .3 + i * .05, d * .25);
      m.position.set(x, 0, .15); m.scale.set(1, .01, 1); spikes.push(m);
      during(.15, (dt, u) => { m.scale.y = Math.max(.01, u); });
      emit('shard', V(x, .2, 0), 6, { up: 3 }); camShake(.12); SND.play('hit', 'snow', 6);
      await sleep(.06);
    }
    for (let i = 0; i < 5; i++) { const m = spikeSprite(2.6, .35, (i - 2) * .18); m.position.set(pX(B) + (i - 2) * .45, 0, -.1); spikes.push(m); }
    speedLines(.8, { at: V(pX(B), 1.2, 0), color: '#e6f8ff' });
    await cutWait(.5);
    for (const m of [...spikes, ice]) { emit('shard', V(m.position.x, 1, 0), 10, { speed: 2 }); disposeObj(m); }
    emit('shard', V(pX(B), 1, 0), 90, { speed: 1.8, size: 1.5 }); emit('snowpuff', V(pX(B), 1, 0), 40, { size: 2 });
    for (let i = 0; i < 4; i++) groundRing(V(pX(B), 0, 0), 0xcfeeff, 3 + i * 1.3, .5 + i * .1);
    during(.8, (dt, u) => { grade.frost.value = 1 - u; });
  },
};
async function ultimate(el, c) {
  const U = ULTS[el];
  CUT.skip = false;
  hitstop(.22); gradeFlash(1, .3);
  SND.play('ultimate');
  bars(true);
  $('skipBtn').classList.remove('hide'); // every cutscene can be skipped
  setFace(c.A, 'intense', 3);
  const closeManga = mangaCutin(c.A, U, el);
  SND.play('cutin');
  await cutWait(1.5);
  closeManga();
  if (!CUT.skip) { slam(U.name, U.color); SND.play('slam'); camShake(.45); speedLines(.9, { at: chest(c.A), color: U.color }); await cutWait(.9); }
  if (!CUT.skip) {
    if (dojo && dojo.react) dojo.react(el);
    aura(c.A, el, 1.4); setFace(c.A, 'yell', 1.6); SND.play('riser', 1.2, 4);
    await Promise.race([orbit(c.A, 1.3, c.dir), new Promise(r => { CUT.res = r; })]);
  }
  if (!CUT.skip) await Promise.race([ULT_SEQ[el](c), new Promise(r => { CUT.res = r; })]);
  // the finish: huge impact, white flash, the opponent launched
  TS.slowT = 0; grade.frost.value = 0; closeManga();
  gradeFlash(1, .55); impactFrame(chest(c.B), el);
  camShake(1); SND.play('hit', el, 12); SND.play('hit', el, 12);
  await c.hit(true);
  $('skipBtn').classList.add('hide');
  $('cutin').classList.remove('on'); $('slam').classList.remove('on');
  camTo(V((pX(c.A) + pX(c.B)) / 2, 2.2, 7.4), V(pX(c.B), 1.2, 0), .4);
  await sleep(1.2);
  bars(false);
  S.seen = S.seen || {}; S.seen[U.id] = true; save();
}

// ---------- the announcer (spoken lines are off; on-screen calls and sound effects stay) ----------
const VOICE = { say() {}, newMatch() {}, round() {}, hit() {}, end() {}, challenger() {} };
