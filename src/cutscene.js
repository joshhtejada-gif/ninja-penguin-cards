
// ---------- legendary ultimates: cinematic cutscenes ----------
const ULTS = {
  fire: { id: 'phoenix', name: 'PHOENIX INFERNO', color: '#ff8a2a' },
  water: { id: 'tsunami', name: 'TSUNAMI DRAGON', color: '#4fd8ff' },
  snow: { id: 'zero', name: 'ABSOLUTE ZERO', color: '#cfeeff' },
};
const CUT = { skip: false, res: null };
const cutWait = s => CUT.skip ? Promise.resolve() : Promise.race([sleep(s), new Promise(r => { CUT.res = r; })]);
// snapshot a penguin's face for cut-ins and the vs screen (rendered on its own, transparent background)
const PR = 512, portraitRT = new THREE.WebGLRenderTarget(PR, PR);
const portraitCam = new THREE.PerspectiveCamera(28, 1, .1, 50);
function snapPortrait(p, face = 'intense', { dist = 2.4, size = 384, body = false } = {}) {
  if (face) { setFace(p, face, 2.5); p.blink = 0; p.face = EXPR[face].slice(); updateFace(p, 0); }
  p.g.updateMatrixWorld(true);
  const head = p.head.getWorldPosition(V()), fwd = V(0, 0, 1).applyQuaternion(p.g.getWorldQuaternion(new THREE.Quaternion()));
  fwd.y = 0; fwd.normalize();
  const hk = p.human ? .66 : 1; // human heads are smaller than penguin heads
  const focus = body ? V(head.x, head.y - .55 * (p.human ? 1.3 : 1), head.z) : V(head.x, head.y - .08 * hk, head.z);
  portraitCam.position.copy(focus).addScaledVector(fwd, body ? dist * 1.6 * (p.human ? .95 : 1) : dist * hk).add(V(0, .12 * hk, 0));
  portraitCam.lookAt(focus);
  p.g.traverse(o => o.layers.enable(2)); hemi.layers.enable(2); sun.layers.enable(2); portraitCam.layers.set(2);
  const oldFog = scene.fog, oldCol = renderer.getClearColor(new THREE.Color()), oldA = renderer.getClearAlpha();
  scene.fog = null;
  renderer.setRenderTarget(portraitRT); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, portraitCam);
  renderer.setRenderTarget(null); renderer.setClearColor(oldCol, oldA);
  scene.fog = oldFog;
  p.g.traverse(o => o.layers.disable(2));
  const px = new Uint8Array(PR * PR * 4);
  renderer.readRenderTargetPixels(portraitRT, 0, 0, PR, PR, px);
  const cv = document.createElement('canvas'); cv.width = cv.height = PR;
  const g = cv.getContext('2d'), img = g.createImageData(PR, PR);
  for (let y = 0; y < PR; y++) img.data.set(px.subarray((PR - 1 - y) * PR * 4, (PR - y) * PR * 4), y * PR * 4);
  g.putImageData(img, 0, 0);
  return cv.toDataURL('image/png');
}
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
function orbit(p, secs, dir) {
  camAnim = null;
  const cx = pX(p);
  return new Promise(res => during(secs, (dt, u) => {
    const a = (-1.1 + u * 2.2) * dir;
    CAMS.pos.set(cx + Math.sin(a) * 3.2, 1.2 + u * .7, Math.cos(a) * 3.2 + .3);
    camLook.set(cx, 1.15, 0);
    if (u >= 1) res();
  }));
}
// ---------- the three ultimates ----------
function phoenixMesh() {
  const g = new THREE.Group(), core = new THREE.MeshBasicMaterial({ color: hot(0xffc040, 2.4) }), fire = fxMat(hot(0xff6a10, 1.8), .85);
  const body = new THREE.Mesh(new THREE.SphereGeometry(.5, 16, 12), core); body.scale.set(1.6, .7, .7); g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.32, 14, 10), core); head.position.set(.95, .25, 0); g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.1, .35, 8), core); beak.rotation.z = -Math.PI / 2; beak.position.set(1.35, .22, 0); g.add(beak);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.6, 1.6, 2.6, 1.9); sh.lineTo(2.1, 1.3); sh.lineTo(2.6, 1.1); sh.lineTo(1.9, .7); sh.lineTo(2.2, .4); sh.quadraticCurveTo(1, .2, 0, -.2);
  const wingGeo = new THREE.ShapeGeometry(sh);
  const wings = [1, -1].map(s => { const piv = new THREE.Group(); piv.position.set(-.1, .1, s * .2); piv.rotation.x = s * -Math.PI / 2; piv.scale.set(1, 1, 1); const m = new THREE.Mesh(wingGeo, fire); piv.add(m); g.add(piv); return piv; });
  g.userData.flap = t => wings.forEach((w, i) => { w.rotation.x = (i ? 1 : -1) * (-Math.PI / 2 + Math.sin(t * 9) * .7); });
  scene.add(g);
  return g;
}
function dragonMesh() {
  const segs = [], mat = new THREE.MeshToonMaterial({ color: 0x3aa0ff, gradientMap: toonRamp, transparent: true, opacity: .9, emissive: 0x0a4a8a });
  for (let i = 0; i < 22; i++) { const r = .55 * (1 - i / 30); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); outline(m, .7); scene.add(m); segs.push(m); }
  const head = segs[0]; head.scale.set(1.5, 1, 1.1);
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(.08, .6, 8), toon(0xe8f8ff)); horn.position.set(-.2, .45, s * .25); horn.rotation.z = .8; head.add(horn);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: hot(0xfff4a0, 3) })); eye.position.set(.32, .18, s * .3); head.add(eye);
  }
  return segs;
}
const ULT_SEQ = {
  async fire(c) { // the penguin bursts into a giant fire phoenix that dives onto the opponent
    const A = c.A, B = c.B, d = c.dir;
    column(V(pX(A), 0, 0), 0xff5a10, 5, 1, .9);
    emit('fire', V(pX(A), 1, 0), 60, { up: 4, size: 1.6 }); SND.play('roar');
    const ph = phoenixMesh(); ph.scale.setScalar(.2); ph.position.set(pX(A), 1, 0); ph.rotation.y = d > 0 ? 0 : Math.PI;
    let alive = true; track((dt) => { ph.userData.flap(TIME.value * 1.3); if (Math.random() < .8) { emit('fire', ph.position.clone().add(V(-d * rnd(0, 1.2), rnd(-.3, .3), rnd(-.4, .4))), 3, { size: 1.5 }); emit('ember', ph.position, 2, { speed: 2 }); } return alive; });
    camTo(V(pX(A) - d * 2.4, .5, 5), V(pX(A), 3.2, -1), .7);
    await new Promise(res => during(.4, (dt, u) => { ph.scale.setScalar(.2 + u * 1.1); if (u >= 1) res(); }));
    await fly(ph, ph.position.clone(), V(pX(A) + d * .6, 4.8, -1.5), .8, { keep: true });
    if (CUT.skip) { alive = false; disposeObj(ph); return; }
    slowmo(.3, .7); camTo(V((pX(A) + pX(B)) / 2, 2.6, 6.8), V(pX(B), 1.2, 0), .6);
    ph.rotation.z = -.7 * d;
    await fly(ph, ph.position.clone(), V(pX(B), .8, 0), .6, { keep: true, scaleTo: 1.5 });
    alive = false; disposeObj(ph);
    for (let i = 0; i < 5; i++) groundRing(V(pX(B), 0, 0), 0xff6a10, 3 + i * 1.2, .5 + i * .1);
    emit('fire', V(pX(B), .8, 0), 120, { speed: 5, size: 2 }); emit('spark', V(pX(B), 1, 0), 60, { speed: 2 });
  },
  async water(c) { // a water dragon rises out of a tidal wave and crashes down
    const A = c.A, B = c.B, d = c.dir;
    const w = waveMesh(1.8); w.position.set(pX(A) - d * 1.6, -4, -1.6); w.rotation.y = d > 0 ? 0 : Math.PI;
    SND.play('wave'); camTo(V(pX(A) + d * 1.5, .6, 6), V(pX(A) - d, 2.6, -1), .6);
    await new Promise(res => during(.6, (dt, u) => { w.position.y = -4 + u * 4; emit('splash', V(w.position.x + rnd(-1.5, 1.5), 2, -1), 6, { up: 3 }); if (u >= 1) res(); }));
    if (CUT.skip) { disposeObj(w); return; }
    const segs = dragonMesh(), mid = (pX(A) + pX(B)) / 2;
    const path = new THREE.CatmullRomCurve3([V(pX(A) - d * 1.6, -.5, -1.6), V(pX(A) - d * .5, 3.5, -2), V(mid, 6, -1.5), V(pX(B) + d * 1.2, 4, -.5), V(pX(B), .7, .2)]);
    SND.play('roar');
    camTo(V(mid, 1.5, 8.5), V(mid, 3, -1), .8);
    await new Promise(res => during(2.0, (dt, u) => {
      const s = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      segs.forEach((m, i) => { const k = clamp(s - i * .03, 0, 1); m.position.copy(path.getPointAt(k)); m.visible = s - i * .03 > 0; });
      segs[0].lookAt(path.getPointAt(Math.min(1, s + .02))); segs[0].rotateY(-Math.PI / 2);
      if (Math.random() < .7) emit('splash', segs[2].position, 3, { up: 1 });
      if (u > .45 && u < .5) slowmo(.35, .5);
      if (u >= 1) res();
    }));
    disposeObj(w); segs.forEach(disposeObj);
    emit('splash', V(pX(B), .8, 0), 140, { up: 6, speed: 3, size: 1.5 }); emit('mist', V(pX(B), 1, 0), 20, { size: 2 });
    for (let i = 0; i < 4; i++) groundRing(V(pX(B), 0, 0), 0x4fd8ff, 3 + i * 1.3, .5 + i * .1);
  },
  async snow(c) { // everything freezes, giant ice spikes erupt, then shatter
    const A = c.A, B = c.B, d = c.dir;
    SND.play('freezeAll');
    during(.5, (dt, u) => { grade.frost.value = u; });
    slowmo(.35, 1.2);
    emitter(() => V(rnd(-6, 6), rnd(0, 4), rnd(-3, 2)), 1.6, pos => emit('flake', pos, 3, { speed: 2, size: 1.4 }), .02);
    // the opponent is sealed in ice
    const ice = addMesh(new THREE.IcosahedronGeometry(1.1, 0), new THREE.MeshPhongMaterial({ color: 0xbfeaff, emissive: 0x2a6a9a, specular: 0xffffff, shininess: 120, flatShading: true, transparent: true, opacity: .6 }), V(pX(B), 1, 0));
    ice.scale.set(.01, .01, .01);
    camTo(V(pX(B) - d * 1.8, 1.3, 4.2), V(pX(B), 1.1, 0), .5);
    await new Promise(res => during(.45, (dt, u) => { ice.scale.set(u * .9, u * 1.25, u * .9); if (u >= 1) res(); }));
    setFace(B, 'shocked', 3);
    // ice spikes erupt in a line toward the opponent
    camTo(V((pX(A) + pX(B)) / 2, 2.2, 7.4), V((pX(A) + pX(B)) / 2, 1, 0), .5);
    const spikes = [];
    for (let i = 0; i < 9; i++) {
      if (CUT.skip) break;
      const x = pX(A) + (pX(B) - pX(A)) * (i + 1) / 9, h = 1 + i * .35;
      const m = addMesh(new THREE.ConeGeometry(.3 + i * .05, h, 6), new THREE.MeshPhongMaterial({ color: 0xcfeeff, emissive: 0x3a7ab0, specular: 0xffffff, shininess: 140, flatShading: true }), V(x, -h / 2, rnd(-.4, .4)));
      m.rotation.z = -d * .35; outline(m, .6); spikes.push(m);
      during(.15, (dt, u) => { m.position.y = -h / 2 + u * h * .95; });
      emit('shard', V(x, .2, 0), 6, { up: 3 }); camShake(.12); SND.play('hit', 'snow', 6);
      await sleep(.06);
    }
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, m = addMesh(new THREE.ConeGeometry(.4, 3, 6), new THREE.MeshPhongMaterial({ color: 0xe6f8ff, emissive: 0x4a8ac0, flatShading: true }), V(pX(B) + Math.cos(a) * 1.1, 1.2, Math.sin(a) * .8)); m.rotation.z = -Math.cos(a) * .4; m.rotation.x = Math.sin(a) * .4; outline(m, .6); spikes.push(m); }
    await cutWait(.5);
    // shatter
    for (const m of [...spikes, ice]) { emit('shard', m.position, 10, { speed: 2 }); disposeObj(m); }
    emit('shard', V(pX(B), 1, 0), 90, { speed: 1.8, size: 1.5 }); emit('snowpuff', V(pX(B), 1, 0), 40, { size: 2 });
    for (let i = 0; i < 4; i++) groundRing(V(pX(B), 0, 0), 0xcfeeff, 3 + i * 1.3, .5 + i * .1);
    during(.8, (dt, u) => { grade.frost.value = 1 - u; });
  },
};
async function ultimate(el, c) {
  const U = ULTS[el];
  const seen = !!(S.seen && S.seen[U.id]);
  CUT.skip = false;
  hitstop(.22); gradeFlash(1, .3);
  SND.play('ultimate');
  bars(true);
  $('skipBtn').classList.remove('hide'); // every cutscene can be skipped
  setFace(c.A, 'intense', 3);
  showCutin(snapPortrait(c.A, 'intense'), U.color);
  SND.play('cutin');
  await cutWait(1.05);
  if (!CUT.skip) { slam(U.name, U.color); SND.play('slam'); VOICE.say(U.name.toUpperCase() + '!', { pitch: .25, rate: .95, boom: 1.2 }); camShake(.45); await cutWait(.9); }
  if (!CUT.skip) {
    if (dojo && dojo.react) dojo.react(el);
    aura(c.A, el, 1.4); setFace(c.A, 'yell', 1.6); SND.play('riser', 1.2, 4);
    await Promise.race([orbit(c.A, 1.3, c.dir), new Promise(r => { CUT.res = r; })]);
  }
  if (!CUT.skip) await Promise.race([ULT_SEQ[el](c), new Promise(r => { CUT.res = r; })]);
  // the finish: huge impact, white flash, the opponent launched
  TS.slowT = 0; grade.frost.value = 0;
  gradeFlash(1, .55);
  camShake(1); SND.play('hit', el, 12); SND.play('hit', el, 12);
  await c.hit(true);
  $('skipBtn').classList.add('hide');
  $('cutin').classList.remove('on'); $('slam').classList.remove('on');
  camTo(V((pX(c.A) + pX(c.B)) / 2, 2.2, 7.4), V(pX(c.B), 1.2, 0), .4);
  await sleep(1.2);
  bars(false);
  S.seen = S.seen || {}; S.seen[U.id] = true; save();
}

// ---------- the announcer (browser speech; a WebAudio boom and hall tail play under each call) ----------
const VOICE = (() => {
  const syn = window.speechSynthesis;
  let voice = null, lastLost = false, finalSaid = false;
  const PREF = /Google UK English Male|Daniel|Aaron|Arthur|Fred|Alex|Ralph|Rocko|Microsoft (Guy|David|Mark)|Male/i;
  function pickVoice() { if (!syn) return; const vs = syn.getVoices().filter(v => /^en/i.test(v.lang)); voice = vs.find(v => PREF.test(v.name)) || vs[0] || null; }
  if (syn) { pickVoice(); try { syn.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
  function say(text, { queue = false, pitch = .15, rate = .92, boom = 1 } = {}) {
    return; // the spoken voice is turned off (on-screen calls and sound effects stay)
    if (!syn || !S.settings.announcer || S.muted || window.__fast) return;
    try {
      if (!queue) syn.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (voice) u.voice = voice; u.pitch = pitch; u.rate = rate; u.volume = clamp(S.settings.voice, 0, 1);
      if (boom) u.onstart = () => SND.play('voiceFx', boom);
      syn.speak(u);
    } catch (e) {}
  }
  return {
    say,
    newMatch() { lastLost = false; finalSaid = false; },
    round(n) {
      if (n === 1) { say('Round one...', { rate: .85 }); say('FIGHT!', { queue: true, pitch: .3, rate: 1.05 }); return; }
      if (!finalSaid && typeof oppNear === 'function' && (oppNear() || meNear())) { finalSaid = true; say('FINAL ROUND!', { pitch: .2 }); return; }
      if (n === 2) say('Round two!');
    },
    hit(won, info) {
      if (!won) { lastLost = true; return; }
      const word = info.combo ? 'COMBO!' : lastLost ? 'COUNTER!' : info.great ? 'GREAT!' : 'NICE!';
      lastLost = false;
      if (!info.legend) say(word, { pitch: .3, rate: 1.05, boom: .6 });
    },
    end(outcome, perfect) {
      say('K.O.!', { rate: .8, pitch: .1, boom: 1.4 });
      if (outcome === 'win' && perfect) say('PERFECT!', { queue: true, pitch: .25 });
      say(outcome === 'win' ? 'YOU WIN!' : outcome === 'lose' ? 'YOU LOSE' : 'DRAW GAME', { queue: true, pitch: outcome === 'lose' ? .05 : .2 });
    },
    challenger() { say('HERE COMES A NEW CHALLENGER!', { pitch: .2, rate: .95, boom: 1.3 }); },
  };
})();
