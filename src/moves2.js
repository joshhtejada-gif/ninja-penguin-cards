
// ---------- the card set's own attacks: props, rides and drops. bigger rarity = crazier attack ----------
const pm = (c, o = {}) => charMat({ color: c, ...o });
function propBox(parent, w, h, d, c, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pm(c)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }
function propWheel(parent, r, c, x, y, z) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * .7, 10), pm(c)); m.rotation.z = Math.PI / 2; m.position.set(x, y, z); parent.add(m); return m; }
function boardProp(deck, wheels) { const g = new THREE.Group(); propBox(g, .26, .03, .9, deck, 0, .07, 0); if (wheels) for (const z of [-.3, .3]) for (const x of [-.09, .09]) propWheel(g, .04, wheels, x, .035, z); scene.add(g); return g; }
function bikeProp(col) { const g = new THREE.Group(); propWheel(g, .3, 0x111111, 0, .3, -.55); propWheel(g, .3, 0x111111, 0, .3, .55); propBox(g, .22, .28, 1.0, col, 0, .55, 0); propBox(g, .2, .12, .5, 0x1a1a1e, 0, .74, -.18);
  propBox(g, .6, .04, .04, 0x888888, 0, .88, .42); scene.add(g); return g; }
function rideAlong(c, prop, getY = () => .04, onFrame) { let alive = true; track(() => { const g = c.A.g; prop.position.set(g.position.x, g.position.y + getY(), g.position.z); prop.rotation.y = g.rotation.y; if (onFrame) onFrame(prop); return alive; }); return () => { alive = false; }; }
const ELCOL = el => ({ fire: 0xff5a1a, water: 0x3aa0ff, snow: 0xdff4ff, shadow: 0x9a5aff }[el] || 0xffffff);
const MOVES2 = {
  async skateGrind(c) { // flaming wheels, grinds right over the opponent
    const board = boardProp(0x2a2a34, 0xff7a1a), stop = rideAlong(c, board, () => .02, b => { if (Math.random() < .7) emit('fire', b.localToWorld(V(rnd(-.1, .1), .04, rnd(-.4, .4))), 1, { size: .5 }); });
    await windup(c, .2); const d = Math.abs(pX(c.B) - pX(c.A));
    const ride = act(c.A, (P, u) => { P.x = c.dir * d * 1.2 * sm(0, 1, u); P.y = .1 + Math.sin(sm(.4, .8, u) * Math.PI) * (.7 + c.tier * .15); P.rotY = c.dir * 1.4; P.lL = [-.3, .5]; P.lR = [.2, .2]; P.aL = [0, 0, -1.3, 0]; P.aR = [0, 0, 1.3, 0]; P.lean = .1; }, .95);
    await sleep(.6); emit('spark', chest(c.B), 30); await c.hit(true); await ride;
    await act(c.A, (P, u) => { P.x = c.dir * d * 1.2 * (1 - sm(0, 1, u)); P.rotY = -c.dir * 1.4; P.lL = [-.3, .5]; }, .6); stop(); disposeObj(board);
  },
  async motorcycle(c) { // a wheelie of doom off a ramp, landing on them
    const bike = bikeProp(0xd8202a), ramp = new THREE.Mesh(new THREE.BoxGeometry(.9, .06, 1.4), pm(0x6a6a74)); ramp.position.set(pX(c.B) - c.dir * 1.7, .3, 0); ramp.rotation.z = c.dir * .35; ramp.rotation.order = 'ZYX'; scene.add(ramp);
    const stop = rideAlong(c, bike, () => -.15, b => { b.rotation.x = 0; b.rotation.z = 0; if (Math.random() < .8) emit('fire', b.localToWorld(V(0, .3, -.6)), 2, { size: .6 }); if (Math.random() < .3) emit('smoke', b.localToWorld(V(0, .2, -.7)), 1); });
    SND.play('screech'); const d = Math.abs(pX(c.B) - pX(c.A));
    await act(c.A, (P, u) => { P.x = c.dir * (d - 1.7) * sm(0, 1, u); P.rotY = c.dir * Math.PI / 2; P.lean = -.35 * sm(.2, .6, u); P.lL = [-1.3, 1.2]; P.lR = [-1.3, 1.2]; P.aL = [-1.2, 0, -.2, -.4]; P.aR = [-1.2, 0, .2, -.4]; P.y = .25; }, .8);
    await act(c.A, (P, u) => { P.x = c.dir * (d - 1.7 + 1.7 * u); P.y = .25 + Math.sin(u * Math.PI) * (1.6 + c.tier * .3); P.rotY = c.dir * Math.PI / 2; P.lean = -.6 + u * .9; P.lL = [-1.3, 1.2]; P.lR = [-1.3, 1.2]; P.aL[2] = -1.6; P.aR[2] = 1.6; }, .7);
    groundRing(V(pX(c.B), 0, 0), 0xff6a10, 3, .5); emit('fire', chest(c.B), 50, { up: 4, size: 1.4 }); await c.hit(true);
    await sleep(.4); stop(); disposeObj(bike); disposeObj(ramp); await back(c, .5);
  },
  async hydrant(c) { // kicks open a fire hydrant; the water cannon blasts them
    const h = new THREE.Group(); propBox(h, .26, .5, .26, 0xd8202a, 0, .25, 0); propBox(h, .34, .08, .34, 0xb01018, 0, .52, 0); propBox(h, .1, .1, .3, 0xb01018, 0, .32, 0).rotation.y = Math.PI / 2;
    h.position.set(pX(c.A) + c.dir * .7, 0, .1); scene.add(h);
    await act(c.A, kickPose(c, () => {}, .7), .35); SND.play('zap'); camShake(.15);
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(.14 + c.tier * .04, .22 + c.tier * .05, 1, 10, 1, true), fxMat(hot(0x8ad0ff, 1.4), .75)); jet.rotation.z = Math.PI / 2; scene.add(jet);
    const x0 = h.position.x + c.dir * .2, x1 = pX(c.B); SND.play('wave');
    await new Promise(res => during(.5, (dt, u) => { const L = Math.abs(x1 - x0) * sm(0, .6, u); jet.scale.y = Math.max(.01, L); jet.position.set(x0 + c.dir * L / 2, .45, .1); emit('splash', V(x0 + c.dir * L, .5, .1), 4, { up: 1.5, speed: 2 }); if (u >= 1) res(); }));
    await c.hit(true); await sleep(.4); disposeObj(jet); disposeObj(h); await back(c);
  },
  async surf(c) { // surfs in on a board riding a huge wave
    const board = boardProp(0xffd23a, 0), stop = rideAlong(c, board, () => .02);
    const d = Math.abs(pX(c.B) - pX(c.A)), w = waveMesh(.9 + c.tier * .1); w.position.set(pX(c.A) - c.dir * .6, 0, .4); w.rotation.y = c.dir > 0 ? 0 : Math.PI; SND.play('wave');
    await act(c.A, (P, u) => { P.x = c.dir * d * .9 * sm(0, 1, u); P.y = .5 + Math.sin(u * Math.PI) * 1.2; P.rotY = c.dir * 1.3; P.lL = [-.4, .6]; P.lR = [.3, .3]; P.aL = [0, 0, -1.5, 0]; P.aR = [0, 0, 1.5, 0]; w.position.x = pX(c.A) + c.dir * (P.x - .5); emit('splash', V(pX(c.A) + P.x, .3, .4), 2, { up: 2 }); }, 1);
    emit('splash', chest(c.B), 50, { up: 4, speed: 3 }); await c.hit(true); disposeObj(w); stop(); disposeObj(board); await back(c, .5);
  },
  async damBreaker(c) { // punches the ground and a wall of water floods the arena
    await act(c.A, (P, u) => { const k = sm(0, .4, u); P.y = .5 * Math.sin(Math.min(1, u / .5) * Math.PI); P.lean = .7 * sm(.4, .6, u); P.aR = [-2.6 * k + 1.4 * sm(.4, .6, u), 0, .2, 0]; P.sq = u > .55 ? .8 : 1.05; }, .7);
    camShake(.5); SND.play('rumble'); groundRing(V(pX(c.A), 0, 0), 0x3aa0ff, 4, .6);
    await new Promise(res => bigWave(() => res())); await c.hit(true); await sleep(.4);
  },
  async snowboard(c) { // rides down a ramp of snow on a snowboard and slams into them
    const board = boardProp(0x1a6aff, 0), stop = rideAlong(c, board, () => .02, b => { if (Math.random() < .8) emit('snowpuff', b.position.clone().add(V(0, .05, 0)), 1, { size: .5 }); });
    const d = Math.abs(pX(c.B) - pX(c.A)); SND.play('whoosh');
    await act(c.A, (P, u) => { P.x = c.dir * (-1.5 + (d + 1.3) * sm(0, 1, u)); P.y = 2.4 * (1 - sm(0, .7, u)); P.rotY = c.dir * 1.3; P.lean = .2; P.lL = [-.5, .7]; P.lR = [-.2, .5]; P.aL = [0, 0, -1.2, 0]; P.aR = [0, 0, 1.2, 0]; }, .9);
    emit('snowpuff', chest(c.B), 40, { size: 1.2 }); emit('shard', chest(c.B), 20); await c.hit(true); stop(); disposeObj(board); await back(c, .5);
  },
  async dragonUppercut(c) { // a rising uppercut wrapped in a spiral of fire
    await windup(c, .2); await dashIn(c, .18, .8);
    const x = pX(c.B); column(V(x, 0, 0), 0xff5a10, 3.5 + c.tier * .5, .9, .6);
    emitter(() => { const a = TIME.value * 14; return V(x + Math.cos(a) * .6, (TIME.value * 6) % 3.5, Math.sin(a) * .6); }, .8, pos => emit('fire', pos, 3, { size: .8 }), .015);
    await act(c.A, (P, u) => { holdAt(c, .8)(P); P.y = Math.sin(Math.min(1, u * 1.4) * Math.PI / 2) * 1.3; const arm = c.dir > 0 ? 'aR' : 'aL'; P[arm] = [-3, 0, c.dir * .1, 0]; P.lean = -.2; P.lL = [-1, 1]; }, .55);
    await c.hit(true); await sleep(.3); await back(c, .5);
  },
  async vendingDrop(c) { // a vending machine falls from the sky
    await raiseArms(c, .35); SND.play('whoosh');
    const vm = new THREE.Group(); propBox(vm, .9, 1.9, .7, pick([0xd8202a, 0x1a6aff, 0xf4f4f0]), 0, .95, 0);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.5), new THREE.MeshBasicMaterial({ color: hot(0xe8f4ff, 1.4) })); front.position.set(0, 1.05, .36); vm.add(front);
    const shadowD = new THREE.Mesh(new THREE.CircleGeometry(.7, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .4, depthWrite: false })); shadowD.rotation.x = -Math.PI / 2; shadowD.position.set(pX(c.B), .02, 0); scene.add(shadowD);
    vm.position.set(pX(c.B), 9, 0); vm.rotation.set(.3, .4, .2); scene.add(vm);
    await fly(vm, vm.position.clone(), V(pX(c.B), .1, 0), .55, { keep: true }); vm.rotation.set(0, .2, .06);
    camShake(.6); SND.play('slam'); emit('dust', V(pX(c.B), .2, 0), 30, { size: 1.2 }); emit(c.el === 'fire' ? 'fire' : c.el === 'water' ? 'splash' : 'snowpuff', V(pX(c.B), 1, .3), 40, { up: 3 });
    await c.hit(true); await sleep(.5); disposeObj(vm); disposeObj(shadowD);
  },
  async karaoke(c) { // screams into a mic; the sound wave hits them in the element's colour
    const mic = new THREE.Group(); propBox(mic, .04, .18, .04, 0x222228, 0, -.09, 0); const ball = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), pm(0xc8ccd8, { shininess: 120 })); mic.add(ball);
    mic.position.set(0, -.12, .06); (c.A.handR || c.A.arms[1].el).add(mic);
    await act(c.A, (P, u) => { P.aR = [-1.8, 0, .2, -1.6]; P.lean = -.25 * sm(0, 1, u); P.hx = -.3; }, .4); setFace(c.A, 'yell', 1.5); SND.play('roar');
    const col = ELCOL(c.el), x0 = pX(c.A), x1 = pX(c.B), rings = [];
    for (let i = 0; i < 4 + c.tier; i++) { const r = addMesh(new THREE.TorusGeometry(.3, .05, 6, 20), fxMat(hot(col, 2), .9), V(x0, 1.6, 0)); r.rotation.y = Math.PI / 2; rings.push({ r, d: i * .08 }); }
    await new Promise(res => during(.55, (dt, u) => { for (const q of rings) { const k = clamp((u - q.d) / .6, 0, 1); q.r.position.x = x0 + (x1 - x0) * k; q.r.scale.setScalar(1 + k * 3); q.r.material.opacity = .9 * (1 - k * .6); } if (u >= 1) res(); }));
    await c.hit(true); rings.forEach(q => disposeObj(q.r)); await sleep(.3); mic.parent.remove(mic);
  },
};
// the card set: five attacks per element (one per rarity) plus two fun extras; index 5 is the legendary signature
MOVE_FX.fire = [MOVE_FX.fire[0], MOVES2.skateGrind, MOVES2.dragonUppercut, MOVES2.motorcycle, MOVES2.vendingDrop, MOVE_FX.fire[4], MOVES2.karaoke];
MOVE_FX.water = [MOVE_FX.water[1], MOVES2.hydrant, MOVES2.surf, MOVES2.damBreaker, MOVES2.vendingDrop, MOVE_FX.water[0], MOVES2.karaoke];
MOVE_FX.snow = [MOVE_FX.snow[0], MOVES2.snowboard, MOVE_FX.snow[4], MOVE_FX.snow[3], MOVES2.vendingDrop, MOVE_FX.snow[4], MOVES2.karaoke];
// the attack's name on screen; the announcer shouts rare and above
function showMoveName(card) {
  const el = document.getElementById('moveName'); if (!el || !MOVES[card.el] || !MOVES[card.el][card.m]) return;
  const name = MOVES[card.el][card.m][0]; el.innerHTML = `<small>${KANJI[card.el] ? KANJI[card.el][card.m] : ''}</small>${name}`; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  if (card.r >= 2 && card.r < 4) VOICE.say(name.toUpperCase() + '!', { pitch: .25, rate: 1, boom: .8 });
}
function screenCrack() {
  const el = document.getElementById('crack'); if (!el) return;
  const cx = rnd(35, 65), cy = rnd(35, 60); let d = '';
  for (let i = 0; i < 9; i++) { let x = cx, y = cy, a = i / 9 * Math.PI * 2 + rnd(-.2, .2); d += `M${x} ${y}`; for (let k = 0; k < 4; k++) { x += Math.cos(a) * rnd(6, 14); y += Math.sin(a) * rnd(6, 14) * 1.4; a += rnd(-.5, .5); d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; } }
  el.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" stroke="#fff" stroke-width=".55" fill="none" vector-effect="non-scaling-stroke"/><path d="${d}" stroke="#000" stroke-width="2.6" fill="none" opacity=".35" vector-effect="non-scaling-stroke"/></svg>`;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); SND.play('crack');
}
// the loser's reaction matches the element: soaked and slipping, frozen then shattering free, or smoking and coughing
function elementAftermath(p, el) {
  if (!p.g.visible) return;
  if (el === 'water') { emitter(() => V(pX(p) + rnd(-.2, .2), rnd(.6, 1.8), rnd(-.1, .1)), 1.6, pos => emit('tear', pos, 1, { speed: .2 }), .05); setTimeout(() => { if (!p.act && !p.down) pAct(p, 'trip'); }, 1300); }
  else if (el === 'snow') { const ice = addMesh(new THREE.BoxGeometry(.8, 2, .7), fxMat(hot(0xbfe8ff, 1), .45, false), V(pX(p), 1, 0)); SND.play('freeze');
    setTimeout(() => { disposeObj(ice); emit('shard', V(pX(p), 1, .2), 30, { speed: 4 }); SND.play('crack'); }, 900); }
  else if (el === 'fire') { emitter(() => { p.head.updateWorldMatrix(true, false); return p.head.localToWorld(_v.set(rnd(-.1, .1), .2, 0)).clone(); }, 1.8, pos => emit('smoke', pos, 1, { size: .5 }), .12);
    setTimeout(() => { if (!p.act && !p.down) { pAct(p, 'nod'); setFace(p, 'hurt', 1); } }, 1400); }
}
const _perfAttack2 = performAttack;
performAttack = function (o) {
  if (!o.hidden && o.card) showMoveName(o.card);
  const tier = o.hidden ? 0 : Math.min(o.card.r || 0, 4);
  return _perfAttack2({ ...o, onHit: (...a) => { if (tier >= 3) screenCrack(); elementAftermath(o.to, o.hidden ? 'shadow' : o.el); if (o.onHit) return o.onHit(...a); } });
};
