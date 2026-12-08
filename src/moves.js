
// ---------- every move has its own attack, and it grows with rarity ----------
// tier: 0 common, 1 uncommon (bigger, shake), 2 rare (combo, camera swing, slow-mo finish),
//       3 epic (darkness, aura, multi-part, hit-stop), 4 legendary (ultimate cutscene)
const sideShot = (c, k = 1) => camTo(V((pX(c.A) + pX(c.B)) / 2 - c.dir * 1.2 * k, 1.1, 4.6), V((pX(c.A) + pX(c.B)) / 2 + c.dir * .4, 1.05, 0), .45);
const overShot = c => camTo(V(pX(c.A) - c.dir * 2.2, 2.1, 3.2), V(pX(c.B), 1, 0), .45);
const lowShot = c => camTo(V(pX(c.B) - c.dir * 1.5, .55, 3.6), V(pX(c.B), 1.2, 0), .4);
// dash the attacker close to the target and back
const dashIn = (c, dur = .2, gap = .95) => { const d = Math.abs(pX(c.B) - pX(c.A)) - gap; return act(c.A, (P, u) => { P.x = c.dir * d * sm(0, 1, u); P.lean = .3; P.sq = 1.05; }, dur); };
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
      const tor = new THREE.Group(); scene.add(tor);
      const s = .8 + c.tier * .25;
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.45 + i * .22, .2 + i * .2, .7, 18, 1, true), fxMat(hot(i % 2 ? 0xff7a1a : 0xffc040, 1.6), .55)); m.position.y = .35 + i * .62; tor.add(m); }
      tor.scale.setScalar(s); tor.position.set(pX(c.A) + c.dir * .8, 0, .2);
      let alive = true; track(dt => { tor.rotation.y += dt * 14; tor.children.forEach((m, i) => m.rotation.y -= dt * (3 + i)); if (Math.random() < .6) emit('fire', V(tor.position.x + rnd(-.6, .6) * s, rnd(0, 2.4) * s, rnd(-.4, .4)), 2, { size: .7 }); return alive; });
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
      const beam = addMesh(new THREE.CylinderGeometry(r, r * 1.6, 1, 16, 1, true), fxMat(hot(0x5ab8ff, 1.5), .8));
      beam.rotation.z = Math.PI / 2;
      const pulses = [1, 1, 3, 4][c.tier] || 1;
      SND.play('wave');
      for (let i = 0; i < pulses; i++) {
        await new Promise(res => during(.28, (dt, u) => { const k = Math.min(1, u * 2); beam.scale.set(1 + Math.sin(u * 30) * .1, len * k, 1 + Math.sin(u * 30) * .1); beam.position.lerpVectors(from, to, k / 2); emit('splash', from.clone().lerp(to, k), 3, { up: 1 }); if (u >= 1) res(); }));
        emit('splash', to, 20, { dir: V(c.dir, .4, 0), speed: 3 }); emit('mist', to, 4);
        await c.hit(i === pulses - 1);
      }
      disposeObj(beam);
      await back(c);
    },
    async function whirlpoolSpin(c) { // spin, a whirlpool opens under the target and spins them
      act(c.A, spinPose(2 + c.tier), .9);
      const disc = addMesh(new THREE.CircleGeometry(1.4 + c.tier * .2, 48), new THREE.ShaderMaterial({ uniforms: { time: TIME, op: { value: 0 } }, transparent: true, depthWrite: false,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float time, op; varying vec2 vUv; void main(){ vec2 p = vUv - .5; float r = length(p) * 2.0, a = atan(p.y, p.x);
          float s = sin(a * 3.0 + r * 14.0 - time * 9.0); vec3 c = mix(vec3(.05,.3,.6), vec3(.6,.9,1.), smoothstep(.2,.9,s)) * 1.3; gl_FragColor = vec4(c, op * smoothstep(1.0, .7, r)); }` }), V(pX(c.B), .07, 0));
      disc.rotation.x = -Math.PI / 2;
      await new Promise(res => during(.6, (dt, u) => { disc.material.uniforms.op.value = u; disc.scale.setScalar(.3 + u * .7); if (u >= 1) res(); }));
      emitter(() => V(pX(c.B) + rnd(-1, 1), .1, rnd(-.8, .8)), .8, pos => emit('splash', pos, 2, { up: 2 }), .03);
      await c.hit(true);
      await sleep(.6);
      during(.4, (dt, u) => { disc.material.uniforms.op.value = 1 - u; if (u >= 1) disposeObj(disc); });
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
      const cloud = new THREE.Group(); scene.add(cloud);
      const cm = toon(0x6a7490, { rim: false });
      [[0, 0, .6], [.5, -.1, .45], [-.5, -.1, .45], [.2, .25, .4], [-.25, .2, .4]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cm); m.position.set(x, y, 0); cloud.add(m); outline(m, .6); });
      cloud.position.set(pX(c.B), 3.4, 0); cloud.scale.setScalar(.1);
      await new Promise(res => during(.4, (dt, u) => { cloud.scale.setScalar(.1 + u * (.9 + c.tier * .15)); if (u >= 1) res(); }));
      const hits = [1, 2, 3, 3][c.tier] || 1;
      emitter(() => V(pX(c.B) + rnd(-.8, .8), 3, rnd(-.4, .4)), .9 + hits * .2, pos => emit('splash', pos, 1, { dir: V(0, -1, 0), speed: 6, up: 0, cone: .05, life: .6 }), .01);
      for (let i = 0; i < hits; i++) {
        await sleep(.3);
        if (c.tier >= 2) { // lightning
          const bolt = addMesh(new THREE.CylinderGeometry(.05, .05, 3, 4), new THREE.MeshBasicMaterial({ color: hot(0xfff4a0, 3) }), V(pX(c.B), 1.7, 0));
          bolt.rotation.z = rnd(-.15, .15); SND.play('zap'); flash(.35); emit('spark', V(pX(c.B), 1, 0), 30);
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
      const wall = new THREE.Group(); scene.add(wall);
      const sm2 = toon(0xf4f8ff, { rim: false });
      for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(.5, .9), 1), sm2); m.position.set(rnd(-.4, .4), rnd(0, 3.2), rnd(-1.4, 1.4)); wall.add(m); }
      const s = .8 + c.tier * .2;
      wall.scale.setScalar(s); wall.position.set(pX(c.B) + c.dir * 1.4, 0, 0);
      SND.play('rumble'); camShake(.3);
      await new Promise(res => during(.3, (dt, u) => { wall.position.y = -3 * (1 - u); if (u >= 1) res(); }));
      await new Promise(res => during(.35, (dt, u) => { wall.rotation.z = c.dir * u * 1.4; wall.position.x = pX(c.B) + c.dir * 1.4 * (1 - u * .9); if (u >= 1) res(); }));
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
        aura(from, el, 1.1); await act(from, (P, u) => { P.sq = 1 + .08 * Math.sin(u * 20); P.aL = [0, 0, -1.2, -1]; P.aR = [0, 0, 1.2, 1]; P.lean = -.1; }, .8);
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
