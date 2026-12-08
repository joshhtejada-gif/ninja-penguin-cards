// ---------- attack shapes for the 2D stage: bold outlines, two-tone shading ----------
function tornadoSprite(cols) { // a spinning funnel of flame bands
  return sprite((g, o) => {
    const t = TIME.value * 14;
    for (let i = 0; i < 5; i++) {
      const y = -.35 - i * .55, w = .35 + i * .22, sh = Math.sin(t + i * 1.3) * .12;
      g.beginPath(); g.ellipse(sh, y, w, .2 + i * .02, 0, 0, 6.283); g.fillStyle = cols[i % 2]; g.fill(); inkLine(g, .035);
      g.beginPath(); g.ellipse(sh + Math.sin(t * 1.7 + i) * w * .4, y, w * .35, .07, 0, 0, 6.283); g.fillStyle = cols[2]; g.fill();
    }
  });
}
function beamSprite(col, core, r) { // a tapered jet from the sprite's position toward userData.to
  return sprite((g, o) => {
    const to = o.userData.to, k = o.userData.k ?? 1, w = o.userData.w ?? 1; if (!to) return;
    const dx = (to.x - o.position.x) * k, dy = -(to.y - o.position.y) * k, L = Math.hypot(dx, dy) || .01, nx = -dy / L, ny = dx / L, a = r * w, b = r * 1.7 * w;
    pathOf(g, [[nx * a, ny * a], [dx + nx * b, dy + ny * b], [dx - nx * b, dy - ny * b], [-nx * a, -ny * a]]); g.fillStyle = col; g.fill(); inkLine(g, .03);
    pathOf(g, [[nx * a * .3, ny * a * .3], [dx + nx * b * .35, dy + ny * b * .35], [dx - nx * b * .2, dy - ny * b * .2], [-nx * a * .2, -ny * a * .2]]); g.fillStyle = core; g.fill();
    g.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const q = (TIME.value * 3 + i / 5) % 1; g.beginPath(); g.arc(dx * q + nx * a * Math.sin(i * 7), dy * q + ny * a * Math.sin(i * 7), .035, 0, 6.283); g.fill(); }
  });
}
function whirlSprite(R) { // a whirlpool opening on the floor
  return sprite((g, o) => {
    g.scale(1, .3); g.beginPath(); g.arc(0, 0, R, 0, 6.283); g.fillStyle = '#0d3a78'; g.fill(); inkLine(g, .06);
    const t = TIME.value * 6; g.strokeStyle = '#9fe4ff'; g.lineWidth = .08;
    for (let k = 0; k < 3; k++) { g.beginPath(); for (let a = 0; a < 9; a += .2) { const r = R * (1 - a / 9); g.lineTo(Math.cos(a + t + k * 2.1) * r, Math.sin(a + t + k * 2.1) * r); } g.stroke(); }
  }, { front: false });
}
function cloudSprite(col) { // a fat cartoon storm cloud
  const puffs = [[0, 0, .6], [.5, .1, .45], [-.5, .1, .45], [.2, -.25, .4], [-.25, -.2, .4]];
  return sprite(g => {
    for (const [x, y, r] of puffs) { g.beginPath(); g.arc(x, y, r + .04, 0, 6.283); g.fillStyle = INKC; g.fill(); }
    for (const [x, y, r] of puffs) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = col; g.fill(); }
    for (const [x, y, r] of puffs) { g.beginPath(); g.arc(x - r * .2, y - r * .25, r * .55, 0, 6.283); g.fillStyle = hot(col, 1.35); g.fill(); }
  });
}
function boltSprite(len) { // a zigzag lightning bolt hanging down from the sprite's position
  const pts = [[0, 0]]; for (let i = 1; i <= 6; i++) pts.push([rnd(-.22, .22), len * i / 6]);
  return sprite(g => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = INKC; g.lineWidth = .2; g.lineJoin = 'miter'; g.stroke(); g.strokeStyle = '#fff4a0'; g.lineWidth = .12; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = .05; g.stroke(); });
}
function boulderSprite(n, col, shade) { // a heap of snow boulders (avalanche)
  const bs = Array.from({ length: n }, () => [rnd(-.5, .5), -rnd(0, 3.2), rnd(.45, .85)]).sort((a, b) => a[2] - b[2]);
  return sprite(g => { for (const [x, y, r] of bs) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.beginPath(); g.arc(x - r * .35, y + r * .35, r, 0, 6.283); g.fillStyle = shade; g.fill(); g.restore(); g.beginPath(); g.arc(x, y, r, 0, 6.283); inkLine(g, .04); } });
}
// ---------- props ----------
function boardProp(deck, wheels, kind = 'skate') { // a skateboard, surfboard or snowboard under the feet (side view)
  const L = kind === 'surf' ? 1.7 : kind === 'snow' ? 1.35 : .95, dc = css(deck), wc = css(wheels || 0x111111);
  return sprite(g => {
    if (kind === 'skate') for (const x of [-.32, .32]) { g.beginPath(); g.arc(x, -.045, .055, 0, 6.283); g.fillStyle = wc; g.fill(); inkLine(g, .02); }
    g.beginPath(); if (kind === 'surf') { g.moveTo(-L / 2, -.1); g.quadraticCurveTo(0, -.16, L / 2, -.13); g.quadraticCurveTo(L / 2 - .2, -.06, 0, -.06); g.quadraticCurveTo(-L / 2, -.06, -L / 2, -.1); }
    else { g.moveTo(-L / 2 - .05, -.16); g.quadraticCurveTo(-L / 2 + .05, -.1, -L / 2 + .15, -.1); g.lineTo(L / 2 - .15, -.1); g.quadraticCurveTo(L / 2 - .05, -.1, L / 2 + .05, -.16); g.lineTo(L / 2 - .1, -.07); g.lineTo(-L / 2 + .1, -.07); g.closePath(); }
    g.fillStyle = dc; g.fill(); inkLine(g, .025); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-L * .3, -.115, L * .4, .02);
  });
}
function rideAlong(c, prop, getY = () => .04, onFrame) {
  let alive = true;
  track(() => { prop.position.set(pX(c.A), c.A.g.position.y + getY(), .25); prop.flipX = c.A.facing; if (onFrame) onFrame(prop); return alive; });
  return () => { alive = false; };
}
function bikeProp(col) { // a side-view street bike
  const c1 = css(col);
  return sprite(g => {
    for (const x of [-.55, .55]) { g.beginPath(); g.arc(x, -.3, .3, 0, 6.283); g.fillStyle = '#121214'; g.fill(); inkLine(g, .03); g.beginPath(); g.arc(x, -.3, .14, 0, 6.283); g.fillStyle = '#a8acb8'; g.fill(); inkLine(g, .02); }
    pathOf(g, [[-.62, -.42], [-.3, -.62], [.35, -.66], [.62, -.52], [.5, -.36], [-.4, -.36]]); g.fillStyle = c1; g.fill(); inkLine(g, .03);
    pathOf(g, [[-.4, -.62], [-.05, -.76], [.25, -.72], [.3, -.64]]); g.fillStyle = '#1a1a1e'; g.fill(); inkLine(g, .025);
    pathOf(g, [[-.7, -.44], [-.95, -.38], [-.93, -.3], [-.66, -.36]]); g.fillStyle = '#9a9aa4'; g.fill(); inkLine(g, .02);
    g.strokeStyle = INKC; g.lineWidth = .05; g.beginPath(); g.moveTo(.4, -.62); g.lineTo(.55, -.9); g.lineTo(.42, -.95); g.stroke();
    g.beginPath(); g.arc(.66, -.6, .07, 0, 6.283); g.fillStyle = '#fff6b0'; g.fill(); inkLine(g, .02);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-.2, -.62, .4, .04);
  });
}
function rampSprite() { return sprite(g => { pathOf(g, [[-.6, 0], [.6, 0], [.6, -.5]]); g.fillStyle = '#6a6a74'; g.fill(); inkLine(g, .03); g.strokeStyle = '#ffd23a'; g.lineWidth = .04; g.beginPath(); g.moveTo(-.4, -.03); g.lineTo(.55, -.44); g.stroke(); }, { front: false }); }
function hydrantSprite() {
  return sprite(g => {
    pathOf(g, [[-.14, 0], [.14, 0], [.13, -.48], [-.13, -.48]]); g.fillStyle = '#d8202a'; g.fill(); inkLine(g, .025);
    g.beginPath(); g.ellipse(0, -.5, .17, .06, 0, 0, 6.283); g.fillStyle = '#b01018'; g.fill(); inkLine(g, .02); g.beginPath(); g.arc(0, -.56, .09, Math.PI, 0); g.fill(); inkLine(g, .02);
    pathOf(g, [[.12, -.36], [.24, -.36], [.24, -.26], [.12, -.26]]); g.fillStyle = '#b01018'; g.fill(); inkLine(g, .02); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-.09, -.44, .05, .4);
  });
}
function vendingSprite(col) {
  const c1 = css(col), cans = ['#d8202a', '#1a6aff', '#ffd23a', '#2fbf71', '#ff7a1a', '#f4f4f0'];
  return sprite(g => {
    pathOf(g, [[-.45, 0], [.45, 0], [.45, -1.9], [-.45, -1.9]]); g.fillStyle = c1; g.fill(); inkLine(g, .04);
    pathOf(g, [[-.36, -.5], [.36, -.5], [.36, -1.8], [-.36, -1.8]]); g.fillStyle = '#e8f4ff'; g.fill(); inkLine(g, .025);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { g.fillStyle = cans[(r * 4 + k) % 6]; g.fillRect(-.3 + k * .16, -1.72 + r * .3, .1, .2); }
    g.fillStyle = '#121214'; g.fillRect(-.3, -.38, .6, .14); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-.32, -1.78, .06, 1.2);
  });
}
function micSprite() { return sprite(g => { pathOf(g, [[-.025, 0], [.025, 0], [.03, .2], [-.03, .2]]); g.fillStyle = '#222228'; g.fill(); inkLine(g, .015); g.beginPath(); g.arc(0, -.03, .06, 0, 6.283); g.fillStyle = '#c8ccd8'; g.fill(); inkLine(g, .015); }); }
function soundRing(col) { return sprite(g => { g.strokeStyle = INKC; g.lineWidth = .11; g.beginPath(); g.arc(0, 0, .35, -1, 1); g.stroke(); g.strokeStyle = col; g.lineWidth = .07; g.stroke(); }); }
const ELCOL = el => ({ fire: 0xff5a1a, water: 0x3aa0ff, snow: 0xdff4ff, shadow: 0x9a5aff }[el] || 0xffffff);
// ---------- every move has its own attack, and it grows with rarity ----------
// tier: 0 common, 1 uncommon (bigger, shake), 2 rare (combo, camera swing, slow-mo finish),
//       3 epic (darkness, aura, multi-part, hit-stop), 4 legendary (ultimate cutscene)
const sideShot = (c, k = 1) => camTo(V((pX(c.A) + pX(c.B)) / 2 - c.dir * 1.2 * k, 1.1, 4.6), V((pX(c.A) + pX(c.B)) / 2 + c.dir * .4, 1.05, 0), .45);
const overShot = c => camTo(V(pX(c.A) - c.dir * 2.2, 2.1, 3.2), V(pX(c.B), 1, 0), .45);
const lowShot = c => camTo(V(pX(c.B) - c.dir * 1.5, .55, 3.6), V(pX(c.B), 1.2, 0), .4);
// dash the attacker close to the target and back
const dashIn = (c, dur = .2, gap = .95) => { const d = Math.abs(pX(c.B) - pX(c.A)) - gap; dashLines(c.A, dur + .1); return act(c.A, (P, u) => { P.x = c.dir * d * sm(0, 1, u); P.lean = .3; P.sq = 1.05; }, dur); };
const holdAt = (c, gap = .95) => { const d = Math.abs(pX(c.B) - pX(c.A)) - gap; return P => { P.x = c.dir * d; }; };
const windup = (c, dur = .28, arm = 'R') => act(c.A, (P, u) => { const k = sm(0, 1, u); P.lean = -.22 * k; P.sq = 1 - .1 * k; P['a' + (c.dir > 0 ? arm : arm === 'R' ? 'L' : 'R')] = [.9 * k, 0, c.dir * .35, -.7 * k]; P.rotY = c.dir * .3 * k; }, dur);
const punchPose = (c, side, at) => (P, u) => { at(P); const k = Math.sin(Math.min(1, u * 2) * Math.PI / 2); const arm = side > 0 ? 'aR' : 'aL'; P[arm] = [-1.6 * k, 0, side * .1, 0]; P.lean = .35 * k; P.rotY = -c.dir * side * .35 * k; P.sq = 1 + .05 * k; };
const kickPose = (c, at, high = 1) => (P, u) => { at(P); const k = Math.sin(Math.min(1, u * 1.6) * Math.PI / 2); P.lR = [-1.5 * k * high, 0]; P.lean = -.4 * k; P.y = .25 * k; P.aL[2] = -1.2; P.aR[2] = 1.2; P.rotY = c.dir * .5 * k; };
const raiseArms = (c, dur = .4) => act(c.A, (P, u) => { const k = sm(0, 1, u); P.aL = [-.3, 0, -2.6 * k, 0]; P.aR = [-.3, 0, 2.6 * k, 0]; P.lean = -.12 * k; P.sq = 1 + .06 * k; }, dur);
const spinPose = (turns = 2) => (P, u) => { P.rotY = sm(0, 1, u) * Math.PI * 2 * turns; P.aL[2] = -1.4; P.aR[2] = 1.4; P.y = .15 * Math.sin(u * Math.PI); };
const back = (c, dur = .35) => act(c.A, () => {}, dur, { rate: 12 });

const MOVE_FX = {
  fire: [
    async function flamePunch(c) { // a flaming punch, a combo at higher rarity
      emitter(() => handPos(c.A, c.dir), 1.4 + c.tier * .4, pos => emit('fire', pos, 2, { size: .5 + c.tier * .12 }), .03);
      await windup(c); await dashIn(c);
      const n = [1, 1, 3, 4][c.tier] || 1;
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? -c.dir : c.dir, last = i === n - 1;
        act(c.A, punchPose(c, side, holdAt(c)), last ? .35 : .16);
        await sleep(.08);
        emit('fire', chest(c.B), 12 + c.tier * 6, { dir: V(c.dir, .3, 0), speed: 2, size: 1 + c.tier * .2 });
        await c.hit(last);
        await sleep(last ? .25 : .1);
      }
      await back(c);
    },
    async function lavaStomp(c) { // stomp, cracks race along the floor, lava erupts under the target
      const n = c.tier >= 2 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        await act(c.A, (P, u) => { if (u < .5) { P.y = Math.sin(u / .5 * Math.PI / 2) * .9; P.lL = [-1, 0]; P.sq = 1.1; } else { P.y = .9 * (1 - sm(.5, .7, u)); P.sq = u < .75 ? .7 : 1; P.lL = [-1 + sm(.5, .7, u), 0]; } P.aL[2] = -1.6; P.aR[2] = 1.6; }, .6);
        camShake(.25 + c.tier * .1); SND.play('rumble'); groundRing(V(pX(c.A), 0, 0), 0xff6a10, 2.5, .5);
        const x0 = pX(c.A), x1 = pX(c.B);
        await new Promise(res => during(.4, (dt, u) => { emit('fire', V(x0 + (x1 - x0) * u, .05, rnd(-.2, .2)), 3, { up: 1.5, size: .6 }); emit('spark', V(x0 + (x1 - x0) * u, .05, 0), 2); if (u >= 1) res(); }));
        column(V(x1, 0, 0), 0xff5a10, 2.6 + c.tier * .6, .9, .55 + c.tier * .1);
        emit('fire', V(x1, .5, 0), 30 + c.tier * 10, { up: 5, size: 1.3 }); emit('ember', V(x1, .3, 0), 20, { up: 4, speed: 3 });
        await c.hit(i === n - 1);
        await sleep(.2);
      }
      await back(c);
    },
    async function fireTornado(c) { // spin up a tornado of fire that carries the target away
      act(c.A, spinPose(2 + c.tier), .9);
      const s = .8 + c.tier * .25, tor = tornadoSprite(['#ffc040', '#ff7a1a', '#c02a00']);
      tor.scale.setScalar(s); tor.position.set(pX(c.A) + c.dir * .8, 0, .2);
      let alive = true; track(dt => { if (Math.random() < .6) emit('fire', V(tor.position.x + rnd(-.6, .6) * s, rnd(0, 2.4) * s, rnd(-.4, .4)), 2, { size: .7 }); return alive; });
      SND.play('wave');
      await sleep(.5);
      await fly(tor, tor.position.clone(), V(pX(c.B), 0, .2), .55, { keep: true });
      await c.hit(true);
      await sleep(.5); alive = false; disposeObj(tor);
    },
    async function blazingKick(c) { // a flying kick with a fire trail; a kick combo at higher rarity
      await windup(c, .25);
      const n = [1, 1, 3, 3][c.tier] || 1;
      await dashIn(c, .2, 1.05);
      for (let i = 0; i < n; i++) {
        const last = i === n - 1;
        emitter(() => footPos(c.A, 1), .35, pos => { emit('fire', pos, 3, { size: .7 }); emit('spark', pos, 1); }, .02);
        act(c.A, kickPose(c, holdAt(c, 1.05), i === 1 ? .7 : 1.1), last ? .45 : .25);
        await sleep(.12);
        emit('fire', chest(c.B), 16, { dir: V(c.dir, .4, 0), speed: 3, size: 1.1 });
        await c.hit(last);
        await sleep(last ? .2 : .08);
      }
      await back(c);
    },
    async function volcanoLeap(c) { // leap high into the air and crash down in an eruption
      await act(c.A, (P, u) => { P.sq = 1 - .25 * sm(0, 1, u); P.y = -.05; }, .3);
      const d = Math.abs(pX(c.B) - pX(c.A)) - .6;
      if (c.tier >= 1) camTo(V((pX(c.A) + pX(c.B)) / 2, 2.6, 7.4), V((pX(c.A) + pX(c.B)) / 2, 2.2, 0), .5);
      emitter(() => V(pX(c.A), c.A.g.position.y + .5, 0), .8, pos => emit('fire', pos, 3, { size: .8, up: -1 }), .025);
      await act(c.A, (P, u) => { P.x = c.dir * d * sm(0, 1, u); P.y = Math.sin(u * Math.PI) * (3 + c.tier * .5) * (u < .8 ? 1 : 1); P.sq = 1.12; P.tilt = -c.dir * u * Math.PI * 2; P.aL[2] = -2.4; P.aR[2] = 2.4; }, .8);
      camShake(.5 + c.tier * .15); groundRing(V(pX(c.B), 0, 0), 0xff6a10, 4 + c.tier, .6);
      emit('fire', V(pX(c.B), .4, 0), 50 + c.tier * 20, { up: 3, speed: 3, size: 1.4 }); emit('spark', V(pX(c.B), .5, 0), 30);
      column(V(pX(c.B), 0, 0), 0xff4a00, 3.5, .8, .9);
      await c.hit(true);
      await act(c.A, (P, u) => { P.x = c.dir * d * (1 - sm(0, 1, u)); P.y = Math.sin(u * Math.PI) * .6; }, .45);
    },
  ],
  water: [
    async function tidalWave(c) { // a wave rises behind the attacker and rolls onto the target
      await raiseArms(c, .35);
      const n = c.tier >= 2 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const w = waveMesh(.55 + c.tier * .18 + i * .15); SND.play('wave');
        await fly(w, V(pX(c.A) - c.dir * .4, 0, .4), V(pX(c.B) + c.dir * .6, 0, .4), .65, { trail: pos => emit('splash', V(pos.x, 1.2, pos.z + rnd(-1, 1)), 3, { up: 2 }) });
        emit('splash', chest(c.B), 30, { up: 3, speed: 2 });
        await c.hit(i === n - 1);
      }
      await back(c);
    },
    async function waterCannon(c) { // a jet of water from the flipper pushes the target back
      await act(c.A, (P, u) => { const k = sm(0, 1, u); P['a' + (c.dir > 0 ? 'R' : 'L')] = [-1.55 * k, 0, c.dir * .2, 0]; P.lean = -.15 * k; P.lL = [-.3 * k, 0]; }, .3);
      const from = handPos(c.A, c.dir), to = chest(c.B), len = from.distanceTo(to);
      const r = .12 + c.tier * .05;
      const beam = beamSprite('#5ab8ff', '#e6f7ff', r); beam.position.copy(from); beam.userData.to = to;
      const pulses = [1, 1, 3, 4][c.tier] || 1;
      SND.play('wave');
      for (let i = 0; i < pulses; i++) {
        await new Promise(res => during(.28, (dt, u) => { const k = Math.min(1, u * 2); beam.userData.k = k; beam.userData.w = 1 + Math.sin(u * 30) * .12; emit('splash', from.clone().lerp(to, k), 3, { up: 1 }); if (u >= 1) res(); }));
        emit('splash', to, 20, { dir: V(c.dir, .4, 0), speed: 3 }); emit('mist', to, 4);
        await c.hit(i === pulses - 1);
      }
      disposeObj(beam);
      await back(c);
    },
    async function whirlpoolSpin(c) { // spin, a whirlpool opens under the target and spins them
      act(c.A, spinPose(2 + c.tier), .9);
      const disc = whirlSprite(1.4 + c.tier * .2); disc.position.set(pX(c.B), .02, 0);
      await new Promise(res => during(.6, (dt, u) => { disc.opacity = u; disc.scale.setScalar(.3 + u * .7); if (u >= 1) res(); }));
      emitter(() => V(pX(c.B) + rnd(-1, 1), .1, rnd(-.8, .8)), .8, pos => emit('splash', pos, 2, { up: 2 }), .03);
      await c.hit(true);
      await sleep(.6);
      during(.4, (dt, u) => { disc.opacity = 1 - u; if (u >= 1) disposeObj(disc); });
    },
    async function geyserLaunch(c) { // slam the floor, a geyser launches the target up
      await act(c.A, (P, u) => { const k = sm(0, 1, u); P.aL = [-1.8 * k, 0, -.2, 0]; P.aR = [-1.8 * k, 0, .2, 0]; P.lean = .5 * k; P.sq = 1 - .15 * k; }, .3);
      camShake(.2); SND.play('rumble');
      const x1 = pX(c.B);
      emitter(() => V(x1 + rnd(-.5, .5), .05, rnd(-.4, .4)), .4, pos => emit('bubble', pos, 2, { up: 2 }), .03);
      await sleep(.4);
      const n = c.tier >= 2 ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const last = i === n - 1;
        column(V(x1, 0, 0), 0x6ac8ff, last ? 4 + c.tier * .7 : 1.6, .9, last ? .7 : .35);
        emit('splash', V(x1, .3, 0), last ? 50 : 15, { up: 7, speed: 2.5 });
        await c.hit(last);
        await sleep(last ? .3 : .22);
      }
      await back(c);
    },
    async function rainDance(c) { // a dance calls a rain cloud over the target; lightning at higher rarity
      act(c.A, (P, u, a) => { P.y = Math.abs(Math.sin(a.t * 9)) * .25; P.aL = [0, 0, -2.4 + Math.sin(a.t * 9) * .5, 0]; P.aR = [0, 0, 2.4 - Math.sin(a.t * 9) * .5, 0]; P.rotY = Math.sin(a.t * 6) * .6; }, .9);
      const cloud = cloudSprite('#6a7490');
      cloud.position.set(pX(c.B), 3.4, 0); cloud.scale.setScalar(.1);
      await new Promise(res => during(.4, (dt, u) => { cloud.scale.setScalar(.1 + u * (.9 + c.tier * .15)); if (u >= 1) res(); }));
      const hits = [1, 2, 3, 3][c.tier] || 1;
      emitter(() => V(pX(c.B) + rnd(-.8, .8), 3, rnd(-.4, .4)), .9 + hits * .2, pos => emit('splash', pos, 1, { dir: V(0, -1, 0), speed: 6, up: 0, cone: .05, life: .6 }), .01);
      for (let i = 0; i < hits; i++) {
        await sleep(.3);
        if (c.tier >= 2) { // lightning
          const bolt = boltSprite(3.2); bolt.position.set(pX(c.B), 3.3, .2); SND.play('zap'); flash(.35); emit('spark', V(pX(c.B), 1, 0), 30);
          during(.15, (dt, u) => { if (u >= 1) disposeObj(bolt); });
        }
        emit('splash', chest(c.B), 14, { up: 2 });
        await c.hit(i === hits - 1);
      }
      await sleep(.3);
      during(.4, (dt, u) => { cloud.scale.setScalar((.9 + c.tier * .15) * (1 - u) + .01); if (u >= 1) disposeObj(cloud); });
    },
  ],
  snow: [
    async function snowballBarrage(c) { // a flurry of snowballs
      const n = [1, 3, 5, 8][c.tier] || 1;
      const shots = [];
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? -1 : 1;
        act(c.A, (P, u) => { const k = Math.sin(u * Math.PI); P['a' + (side > 0 ? 'R' : 'L')] = [.8 - 2.4 * sm(0, 1, u), 0, side * .3, -.4 * k]; P.lean = .15 * k; P.rotY = c.dir * side * .25 * k; }, .22);
        await sleep(.1);
        const ball = snowballMesh(i === n - 1 ? 1.4 : 1);
        const last = i === n - 1;
        shots.push(fly(ball, handPos(c.A, side * c.dir), chest(c.B).add(V(0, rnd(-.2, .3), 0)), .38, { arc: .5, spin: 12, trail: pos => emit('flake', pos, 1, { speed: .3 }) })
          .then(() => { emit('snowpuff', chest(c.B), 10); emit('shard', chest(c.B), 5); return c.hit(last); }));
        await sleep(n > 4 ? .09 : .16);
      }
      await Promise.all(shots);
    },
    async function iceSlide(c) { // belly-slide across an icy trail into the target
      await act(c.A, (P, u) => { P.sq = 1 - .2 * sm(0, 1, u); P.lean = .3 * u; }, .2);
      const d = Math.abs(pX(c.B) - pX(c.A)) - .8;
      emitter(() => V(pX(c.A), .05, 0), .45, pos => { emit('shard', pos, 2, { up: 1.5, speed: 1.5 }); emit('snowpuff', pos, 1, { size: .6 }); }, .02);
      await act(c.A, (P, u) => { P.x = c.dir * d * sm(0, 1, u); P.lean = Math.PI / 2 - .2; P.y = .35; P.aL = [-2.6, 0, -.3, 0]; P.aR = [-2.6, 0, .3, 0]; }, .4 - c.tier * .04);
      emit('snowpuff', chest(c.B), 20); emit('shard', chest(c.B), 14);
      await c.hit(true);
      await act(c.A, (P, u) => { P.x = c.dir * d * (1 - sm(0, 1, u)); }, .4, { rate: 14 });
    },
    async function blizzardKick(c) { // a spinning kick that sends a blizzard gust
      const n = c.tier >= 2 ? 3 : 1;
      for (let i = 0; i < n; i++) {
        act(c.A, (P, u) => { P.rotY = c.dir * sm(0, 1, u) * Math.PI * 2; P.lR = [-1.4 * Math.sin(u * Math.PI), 0]; P.y = .3 * Math.sin(u * Math.PI); P.aL[2] = -1.5; P.aR[2] = 1.5; }, .4);
        await sleep(.25);
        const from = V(pX(c.A) + c.dir * .6, 1, .2), to = chest(c.B);
        await new Promise(res => during(.3, (dt, u) => { emit('flake', from.clone().lerp(to, u), 4, { speed: 2, size: 1.2 }); emit('snowpuff', from.clone().lerp(to, u), 1, { size: .7 }); if (u >= 1) res(); }));
        emit('snowpuff', to, 16); emit('shard', to, 10);
        await c.hit(i === n - 1);
      }
      await back(c);
    },
    async function icicleDrop(c) { // point up, icicles form above the target and fall
      await act(c.A, (P, u) => { const k = sm(0, 1, u); P['a' + (c.dir > 0 ? 'R' : 'L')] = [0, 0, c.dir * 2.8 * k, 0]; P.lean = -.1 * k; }, .3);
      const n = [1, 3, 5, 7][c.tier] || 1;
      const ics = [];
      for (let i = 0; i < n; i++) { const m = icicleMesh(.8 + c.tier * .15, .16 + c.tier * .03); m.position.set(pX(c.B) + rnd(-.6, .6) * (n > 1), 3.6 + rnd(0, .6), rnd(-.3, .3)); m.scale.setScalar(.01); ics.push(m); }
      SND.play('freeze');
      await new Promise(res => during(.35, (dt, u) => { ics.forEach(m => m.scale.setScalar(.01 + u)); if (u >= 1) res(); }));
      for (let i = 0; i < n; i++) {
        const m = ics[i], last = i === n - 1;
        await fly(m, m.position.clone(), V(m.position.x, .6, m.position.z), .22);
        emit('shard', V(m.position.x, .8, 0), 12); emit('snowpuff', V(m.position.x, .6, 0), 4);
        await c.hit(last);
        if (!last) await sleep(.05);
      }
    },
    async function avalanche(c) { // a wall of snow crashes down on the target
      await raiseArms(c, .4);
      const wall = boulderSprite(14, '#f4f8ff', '#a9c8ea');
      const s = .8 + c.tier * .2;
      wall.scale.setScalar(s); wall.position.set(pX(c.B) + c.dir * 1.4, 0, 0);
      SND.play('rumble'); camShake(.3);
      await new Promise(res => during(.3, (dt, u) => { wall.position.y = -3 * (1 - u); if (u >= 1) res(); }));
      await new Promise(res => during(.35, (dt, u) => { wall.rotation.z = -c.dir * u * 1.1; wall.position.x = pX(c.B) + c.dir * 1.4 * (1 - u * .9); if (u >= 1) res(); }));
      emit('snowpuff', V(pX(c.B), .6, 0), 50 + c.tier * 15, { speed: 4, size: 1.6 }); emit('shard', V(pX(c.B), 1, 0), 20); emit('flake', V(pX(c.B), 1, 0), 30, { speed: 4 });
      await c.hit(true);
      during(.4, (dt, u) => { wall.position.y = -u * 3; if (u >= 1) disposeObj(wall); });
    },
  ],
};
async function shadowStrike(c) {
  await windup(c, .25);
  const orb = fireballMesh(1.1, 'shadow');
  await fly(orb, handPos(c.A, c.dir), chest(c.B), .45, { arc: .25, trail: pos => emit('smoke', pos, 1, { colors: [0x3a2a50, 0x6a3fa0], size: .5 }) });
  await c.hit(true);
}
// run a full attack; onHit fires on the final hit
async function performAttack({ card, el, num, from, to, hidden, onHit }) {
  const tok = fightTok, dir = Math.sign(pX(to) - pX(from)) || 1;
  const ult = !hidden && card.r >= 4 && !S.settings.skipCutscenes && ULTS[el];
  const tier = hidden ? 0 : Math.min(card.r, ult ? 4 : 3);
  attacking = true;
  const c = { A: from, B: to, dir, tier, el, num, tok };
  const finalP = new Promise(res => { c.finish = res; });
  let fired = false;
  c.hit = async last => {
    if (tok !== fightTok || fired) return;
    if (last) fired = true;
    const power = last ? tier + (num >= 10 ? 1 : 0) : 0;
    impact(el, chest(to), num, power);
    react(to, el, power, dir, last);
    camShake(last ? .15 + tier * .12 : .06 + tier * .04);
    if (last) {
      if (tier === 2) slowmo(.3, .55);
      if (tier >= 3) { hitstop(.13); slowmo(.4, .4); flash(.35); }
      c.finish();
      if (onHit) onHit();
    } else if (tier >= 3) hitstop(.04);
  };
  setFace(from, tier >= 2 ? 'yell' : 'focused', 1.6);
  try {
    if (ult) { await ultimate(el, c); }
    else {
      if (tier === 2) (Math.random() < .5 ? sideShot : overShot)(c);
      if (tier >= 3) { // the world darkens and the attacker powers up
        DIM.target = .85; overShot(c); SND.play('riser', .8, 3); setFace(from, 'intense', 1.2);
        aura(from, el, 1.1); speedLines(.9, { at: chest(from), inner: .28 }); await act(from, (P, u) => { P.sq = 1 + .08 * Math.sin(u * 20); P.aL = [0, 0, -1.2, -1]; P.aR = [0, 0, 1.2, 1]; P.lean = -.1; }, .8);
        sideShot(c, 1.3);
      }
      const fn = hidden ? shadowStrike : (MOVE_FX[el] && MOVE_FX[el][card.m]) || shadowStrike;
      await fn(c);
    }
  } catch (e) { console.error(e); if (!fired) { fired = true; c.finish(); if (onHit) onHit(); } }
  await finalP;
  DIM.target = 0;
  if (tier >= 2) camReset(.6);
  await sleep(.25);
  attacking = false;
}
// ---------- the card set's own attacks: props, rides and drops. bigger rarity = crazier attack ----------
const MOVES2 = {
  async skateGrind(c) { // flaming wheels, grinds right over the opponent
    const board = boardProp(0x2a2a34, 0xff7a1a), stop = rideAlong(c, board, () => .02, b => { if (Math.random() < .7) emit('fire', V(b.position.x + rnd(-.35, .35), b.position.y + .05, .3), 1, { size: .5 }); });
    await windup(c, .2); const d = Math.abs(pX(c.B) - pX(c.A)); dashLines(c.A, .8);
    const ride = act(c.A, (P, u) => { P.x = c.dir * d * 1.2 * sm(0, 1, u); P.y = .1 + Math.sin(sm(.4, .8, u) * Math.PI) * (.7 + c.tier * .15); P.lL = [-.3, .5]; P.lR = [.2, .2]; P.aL = [0, 0, -1.3, 0]; P.aR = [0, 0, 1.3, 0]; P.lean = .1; }, 1);
    await sleep(.6); emit('spark', chest(c.B), 30); await c.hit(true); await ride;
    await act(c.A, (P, u) => { P.x = c.dir * d * 1.2 * (1 - sm(0, 1, u)); P.lL = [-.3, .5]; }, .6); stop(); disposeObj(board);
  },
  async motorcycle(c) { // a wheelie of doom off a ramp, landing on them
    const bike = bikeProp(0xd8202a), ramp = rampSprite(); ramp.position.set(pX(c.B) - c.dir * 1.7, 0, .2); ramp.flipX = c.dir;
    const stop = rideAlong(c, bike, () => -.12, b => { b.rotation.z = c.A.cur.lean * -c.dir * .6; if (Math.random() < .8) emit('fire', V(b.position.x - c.dir * .9, b.position.y + .4, .3), 2, { size: .6 }); if (Math.random() < .3) emit('smoke', V(b.position.x - c.dir * 1, b.position.y + .35, .3), 1); });
    SND.play('screech'); const d = Math.abs(pX(c.B) - pX(c.A)); dashLines(c.A, 1.2);
    await act(c.A, (P, u) => { P.x = c.dir * (d - 1.7) * sm(0, 1, u); P.lean = -.35 * sm(.2, .6, u); P.lL = [-1.3, 1.2]; P.lR = [-1.3, 1.2]; P.aL = [-1.2, 0, -.2, -.4]; P.aR = [-1.2, 0, .2, -.4]; P.y = .25; }, .8);
    await act(c.A, (P, u) => { P.x = c.dir * (d - 1.7 + 1.7 * u); P.y = .25 + Math.sin(u * Math.PI) * (1.6 + c.tier * .3); P.lean = -.6 + u * .9; P.lL = [-1.3, 1.2]; P.lR = [-1.3, 1.2]; P.aL[2] = -1.6; P.aR[2] = 1.6; }, .7);
    groundRing(V(pX(c.B), 0, 0), 0xff6a10, 3, .5); emit('fire', chest(c.B), 50, { up: 4, size: 1.4 }); await c.hit(true);
    await sleep(.4); stop(); disposeObj(bike); disposeObj(ramp); await back(c, .5);
  },
  async hydrant(c) { // kicks open a fire hydrant; the water cannon blasts them
    const h = hydrantSprite(); h.position.set(pX(c.A) + c.dir * .7, 0, .1); h.flipX = c.dir;
    await act(c.A, kickPose(c, () => {}, .7), .35); SND.play('zap'); camShake(.15);
    const x0 = h.position.x + c.dir * .2, x1 = pX(c.B), jet = beamSprite('#8ad0ff', '#ffffff', .14 + c.tier * .04); jet.position.set(x0, .32, .1); jet.userData.to = V(x1, .45, .1); SND.play('wave');
    await new Promise(res => during(.5, (dt, u) => { const k = sm(0, .6, u); jet.userData.k = k; jet.userData.w = 1 + Math.sin(u * 40) * .1; emit('splash', V(x0 + (x1 - x0) * k, .5, .1), 4, { up: 1.5, speed: 2 }); if (u >= 1) res(); }));
    await c.hit(true); await sleep(.4); disposeObj(jet); disposeObj(h); await back(c);
  },
  async surf(c) { // surfs in on a board riding a huge wave
    const board = boardProp(0xffd23a, 0, 'surf'), stop = rideAlong(c, board, () => .02);
    const d = Math.abs(pX(c.B) - pX(c.A)), w = waveMesh(.9 + c.tier * .1); w.position.set(pX(c.A) - c.dir * .6, 0, .1); w.flipX = c.dir; w.front = false; SND.play('wave');
    await act(c.A, (P, u) => { P.x = c.dir * d * .9 * sm(0, 1, u); P.y = .5 + Math.sin(u * Math.PI) * 1.2; P.lL = [-.4, .6]; P.lR = [.3, .3]; P.aL = [0, 0, -1.5, 0]; P.aR = [0, 0, 1.5, 0]; w.position.x = pX(c.A) - c.dir * .5; emit('splash', V(pX(c.A), .6, .3), 2, { up: 2 }); }, 1);
    emit('splash', chest(c.B), 50, { up: 4, speed: 3 }); await c.hit(true); disposeObj(w); stop(); disposeObj(board); await back(c, .5);
  },
  async damBreaker(c) { // punches the ground and a wall of water floods the arena
    await act(c.A, (P, u) => { const k = sm(0, .4, u); P.y = .5 * Math.sin(Math.min(1, u / .5) * Math.PI); P.lean = .7 * sm(.4, .6, u); P.aR = [-2.6 * k + 1.4 * sm(.4, .6, u), 0, .2, 0]; P.aL = [-2.6 * k + 1.4 * sm(.4, .6, u), 0, -.2, 0]; P.sq = u > .55 ? .8 : 1.05; }, .7);
    camShake(.5); SND.play('rumble'); groundRing(V(pX(c.A), 0, 0), 0x3aa0ff, 4, .6);
    await new Promise(res => bigWave(() => res())); await c.hit(true); await sleep(.4);
  },
  async snowboard(c) { // rides down a ramp of snow on a snowboard and slams into them
    const board = boardProp(0x1a6aff, 0, 'snow'), stop = rideAlong(c, board, () => .02, b => { if (Math.random() < .8) emit('snowpuff', V(b.position.x, b.position.y + .05, .3), 1, { size: .5 }); });
    const d = Math.abs(pX(c.B) - pX(c.A)); SND.play('whoosh'); dashLines(c.A, .9);
    await act(c.A, (P, u) => { P.x = c.dir * (-1.5 + (d + 1.3) * sm(0, 1, u)); P.y = 2.4 * (1 - sm(0, .7, u)); P.lean = .2; P.lL = [-.5, .7]; P.lR = [-.2, .5]; P.aL = [0, 0, -1.2, 0]; P.aR = [0, 0, 1.2, 0]; }, .9);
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
    const vm = vendingSprite(pick([0xd8202a, 0x1a6aff, 0xf4f4f0])), shadowD = sprite(g => { g.scale(1, .2); g.beginPath(); g.arc(0, 0, .7, 0, 6.283); g.fillStyle = 'rgba(0,0,0,.4)'; g.fill(); }, { front: false });
    shadowD.position.set(pX(c.B), .01, 0); vm.position.set(pX(c.B), 9, .2); vm.rotation.z = .3;
    during(.55, (dt, u) => { shadowD.scale.setScalar(.3 + u * .7); });
    await fly(vm, vm.position.clone(), V(pX(c.B), 0, .2), .55, { keep: true }); vm.rotation.z = .05;
    camShake(.6); SND.play('slam'); emit('dust', V(pX(c.B), .2, 0), 30, { size: 1.2 }); emit(c.el === 'fire' ? 'fire' : c.el === 'water' ? 'splash' : 'snowpuff', V(pX(c.B), 1, .3), 40, { up: 3 });
    await c.hit(true); await sleep(.5); disposeObj(vm); disposeObj(shadowD);
  },
  async karaoke(c) { // screams into a mic; the sound wave hits them in the element's colour
    const mic = micSprite(); let alive = true; track(() => { mic.position.copy(handPos(c.A, c.dir)); mic.rotation.z = -.6 * c.dir; return alive; });
    await act(c.A, (P, u) => { const arm = c.dir > 0 ? 'aR' : 'aL'; P[arm] = [-1.8, 0, c.dir * .2, -1.6]; P.lean = -.25 * sm(0, 1, u); P.hx = -.3; }, .4); setFace(c.A, 'yell', 1.5); SND.play('roar');
    speedLines(.6, { at: chest(c.A), inner: .25, color: css(ELCOL(c.el)) });
    const col = css(ELCOL(c.el)), x0 = pX(c.A), x1 = pX(c.B), rings = [];
    for (let i = 0; i < 4 + c.tier; i++) { const r = soundRing(col); r.position.set(x0, 1.6, .2); r.flipX = c.dir; rings.push({ r, d: i * .08 }); }
    await new Promise(res => during(.55, (dt, u) => { for (const q of rings) { const k = clamp((u - q.d) / .6, 0, 1); q.r.position.x = x0 + (x1 - x0) * k; q.r.scale.setScalar(1 + k * 3); q.r.opacity = .9 * (1 - k * .6); } if (u >= 1) res(); }));
    await c.hit(true); rings.forEach(q => disposeObj(q.r)); await sleep(.3); alive = false; disposeObj(mic);
  },
};
// the card set: five attacks per element (one per rarity) plus two fun extras; index 5 is the legendary signature
MOVE_FX.fire = [MOVE_FX.fire[0], MOVES2.skateGrind, MOVES2.dragonUppercut, MOVES2.motorcycle, MOVES2.vendingDrop, MOVE_FX.fire[4], MOVES2.karaoke];
MOVE_FX.water = [MOVE_FX.water[1], MOVES2.hydrant, MOVES2.surf, MOVES2.damBreaker, MOVES2.vendingDrop, MOVE_FX.water[0], MOVES2.karaoke];
MOVE_FX.snow = [MOVE_FX.snow[0], MOVES2.snowboard, MOVE_FX.snow[4], MOVE_FX.snow[3], MOVES2.vendingDrop, MOVE_FX.snow[4], MOVES2.karaoke];
// the attack's name on screen
function showMoveName(card) {
  const el = document.getElementById('moveName'); if (!el || !MOVES[card.el] || !MOVES[card.el][card.m]) return;
  const name = MOVES[card.el][card.m][0]; el.innerHTML = `<small>${KANJI[card.el] ? KANJI[card.el][card.m] : ''}</small>${name}`; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
}
function screenCrack() {
  const el = document.getElementById('crack'); if (!el) return;
  const cx = rnd(35, 65), cy = rnd(35, 60); let d = '';
  for (let i = 0; i < 9; i++) { let x = cx, y = cy, a = i / 9 * Math.PI * 2 + rnd(-.2, .2); d += `M${x} ${y}`; for (let k = 0; k < 4; k++) { x += Math.cos(a) * rnd(6, 14); y += Math.sin(a) * rnd(6, 14) * 1.4; a += rnd(-.5, .5); d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; } }
  el.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${d}" stroke="#fff" stroke-width=".55" fill="none" vector-effect="non-scaling-stroke"/><path d="${d}" stroke="#000" stroke-width="2.6" fill="none" opacity=".35" vector-effect="non-scaling-stroke"/></svg>`;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); SND.play('crack');
}
// the loser's reaction matches the element: soaked and slipping, frozen in a block of ice, or smoking
function elementAftermath(p, el) {
  if (!p.g.visible) return;
  if (el === 'water') { emitter(() => V(pX(p) + rnd(-.2, .2), rnd(.6, 1.8), rnd(-.1, .1)), 1.6, pos => emit('tear', pos, 1, { speed: .2 }), .05); setTimeout(() => { if (!p.act && !p.down) pAct(p, 'trip'); }, 1300); }
  else if (el === 'snow') {
    const ice = sprite(g => { pathOf(g, [[-.42, 0], [.42, 0], [.46, -2], [-.38, -2.05]]); g.fillStyle = 'rgba(190,232,255,.5)'; g.fill(); inkLine(g, .03); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-.3, -1.9, .07, 1.6); g.fillRect(-.18, -1.9, .03, 1.2); });
    ice.position.set(pX(p), 0, .4); SND.play('freeze');
    setTimeout(() => { disposeObj(ice); emit('shard', V(pX(p), 1, .2), 30, { speed: 4 }); SND.play('crack'); }, 900);
  }
  else if (el === 'fire') { emitter(() => anchorW(p, 'head'), 1.8, pos => emit('smoke', pos, 1, { size: .5 }), .12);
    setTimeout(() => { if (!p.act && !p.down) { pAct(p, 'nod'); setFace(p, 'hurt', 1); } }, 1400); }
}
const _perfAttack2 = performAttack;
performAttack = function (o) {
  if (!o.hidden && o.card) showMoveName(o.card);
  const tier = o.hidden ? 0 : Math.min(o.card.r || 0, 4);
  return _perfAttack2({ ...o, onHit: (...a) => { if (tier >= 3) screenCrack(); elementAftermath(o.to, o.hidden ? 'shadow' : o.el); if (o.onHit) return o.onHit(...a); } });
};
