
// ---------- attack effects ----------
const fx = [];
function smoke(x, y = .9) { const p = new THREE.Vector3(x, y, 0); emit('smoke', p, 26, { colors: [0x6b5a8a, 0x3a2f4d, 0x4a3a60], speed: 2 }); emit('magic', p, 14, { colors: [0xb9a3ff, 0x7a5aff] }); }

function impact(el, p, num) {
  const at = p.clone();
  SND.play('hit', el, num);
  const big = 1 + clamp((num - 2) / 10, 0, 1) * .8;
  if (el === 'fire') { emit('fire', at, 18 * big, { size: big }); emit('spark', at, 16 * big); emit('smoke', at, 6, { size: big }); }
  else if (el === 'snow') { emit('snowpuff', at, 16 * big, { size: big }); emit('shard', at, 12 * big); }
  else if (el === 'water') { emit('splash', at, 26 * big, { up: 3 }); emit('mist', at, 6); }
  else { emit('smoke', at, 14, { colors: [0x3a2a50, 0x1a1028] }); emit('magic', at, 16, { colors: [0xb57bff, 0x6a3fa0] }); }
  emit('glow', at, 2, { colors: [el === 'fire' ? 0xff8a2a : el === 'water' ? 0x6ac8ff : el === 'snow' ? 0xdff4ff : 0xa070ff], size: 1.4 * big });
  if (el === 'fire') {
    burst(at, 34 * big, [0xff5a00, 0xffb300, 0xffe066, 0xff2a00], { speed: 3.2 * big, size: .09, life: .6, grav: 1 });
    fxLight.position.copy(at); fxLight.intensity = 4;
    let t = .35;
    fx.push({ update(dt) { t -= dt; fxLight.intensity = Math.max(0, t / .35 * 4); return t > 0; } });
  } else if (el === 'snow') {
    burst(at, 44 * big, [0xffffff, 0xe6f2ff, 0xcfe6ff], { speed: 3 * big, size: .09, life: .9, grav: 6, up: 1 });
  } else if (el === 'water') {
    at.y = .4;
    burst(at, 50 * big, [0x3aa0ff, 0x8fd3ff, 0xffffff, 0x1f6fe0], { speed: 2.6 * big, size: .08, life: 1, grav: 7, up: 3 });
  } else {
    burst(at, 40 * big, [0x6a3fa0, 0x2a1a40, 0xb57bff], { speed: 2.6 * big, size: .1, life: .8, grav: 0, up: .3 });
  }
}

// winner attacks with its element; the loser is knocked back when it lands
function attack(el, from, to, onHit, num = 5) {
  const dir = Math.sign(to.baseX + to.offX - from.baseX - from.offX) || 1;
  from.atk = .5; from.atkDir = dir;
  const ground = el === 'water';
  const fx0 = from.baseX + from.offX, tx0 = to.baseX + to.offX;
  const start = new THREE.Vector3(fx0 + dir * .45, ground ? 0 : 1.05, .35);
  const end = new THREE.Vector3(tx0 - dir * .1, ground ? 0 : .95, .35);
  const big = 1 + clamp((num - 2) / 10, 0, 1) * .5;
  let obj, dur, arc = 0, shell;
  if (el === 'fire' || el === 'shadow') {
    const sh = el === 'shadow';
    obj = new THREE.Group();
    obj.add(new THREE.Mesh(new THREE.SphereGeometry(.15, 16, 12), new THREE.MeshBasicMaterial({ color: sh ? 0xe0c8ff : 0xfff3b0 })));
    shell = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), new THREE.MeshBasicMaterial({ color: sh ? 0x4a2a7a : 0xff6a10, transparent: true, opacity: .7 }));
    obj.add(shell);
    dur = .5; arc = .25;
  } else if (el === 'snow') {
    obj = new THREE.Mesh(new THREE.SphereGeometry(.36, 20, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }));
    obj.castShadow = true;
    dur = .75; arc = 1.5;
  } else {
    obj = new THREE.Group();
    const wave = new THREE.Mesh(new THREE.TorusGeometry(.55, .2, 10, 28, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x2f8fff, transparent: true, opacity: .85, roughness: .2 }));
    const foam = new THREE.Mesh(new THREE.TorusGeometry(.56, .08, 8, 28, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9 }));
    wave.rotation.y = foam.rotation.y = Math.PI / 2;
    foam.position.set(dir * .12, .06, 0);
    obj.add(wave, foam);
    obj.rotation.z = -dir * .25;
    dur = .7;
  }
  obj.scale.setScalar(big);
  obj.visible = false;
  scene.add(obj);
  SND.play('swoosh', .2);
  let t = 0, trail = 0;
  const delay = .22, tmp = new THREE.Vector3();
  fx.push({
    update(dt) {
      t += dt;
      if (t < delay) return true;
      obj.visible = true;
      const u = Math.min(1, (t - delay) / dur);
      obj.position.lerpVectors(start, end, u);
      obj.position.y += Math.sin(u * Math.PI) * arc;
      trail -= dt;
      if (el === 'fire' || el === 'shadow') {
        shell.scale.setScalar(1 + Math.sin(t * 40) * .15);
        if (el === 'fire') { fxLight.position.copy(obj.position); fxLight.intensity = 2.5; }
        const cols = el === 'fire' ? [0xffb300, 0xff5a00, 0xffe066] : [0x6a3fa0, 0xb57bff, 0x222222];
        if (trail <= 0) { trail = .02; burst(obj.position, 2, cols, { speed: .5, size: .07, life: .35, grav: -1, up: 0 }); }
      } else if (el === 'snow') {
        obj.rotation.z -= dir * dt * 10;
        if (trail <= 0) { trail = .04; burst(obj.position, 1, [0xffffff], { speed: .4, size: .05, life: .5, grav: 2, up: 0 }); }
      } else {
        obj.scale.setScalar((.5 + u * .9) * big);
        if (trail <= 0) { trail = .03; burst(tmp.copy(obj.position).setY(.6 * obj.scale.x), 2, [0x8fd3ff, 0xffffff], { speed: 1, size: .05, life: .5, grav: 5, up: 1.2 }); }
      }
      if (u >= 1) {
        disposeObj(obj);
        if (el === 'fire') fxLight.intensity = 0;
        impact(el, end, num);
        to.kb = .9; to.kbDir = dir;
        onHit();
        return false;
      }
      return true;
    }
  });
}

// a big wave that rolls across the whole mat (Tide's trick)
function bigWave(onMid) {
  const obj = new THREE.Group();
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1.6, .55, 12, 32, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x2f8fff, transparent: true, opacity: .85, roughness: .2 }));
  const foam = new THREE.Mesh(new THREE.TorusGeometry(1.62, .2, 8, 32, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  wave.rotation.y = foam.rotation.y = Math.PI / 2; foam.position.set(.3, .15, 0);
  obj.add(wave, foam); obj.rotation.z = -.25; obj.scale.set(1, 1, 2.2);
  scene.add(obj);
  SND.play('wave');
  let t = 0, mid = false, trail = 0;
  fx.push({ update(dt) {
    t += dt; const u = Math.min(1, t / 1.5);
    obj.position.set(-10 + 20 * u, 0, .5);
    trail -= dt;
    if (trail <= 0) { trail = .03; burst(new THREE.Vector3(obj.position.x, 1.4, rnd(-1, 1.5)), 3, [0x8fd3ff, 0xffffff], { speed: 1.5, size: .07, life: .7, grav: 6, up: 2 }); }
    if (!mid && u > .5) { mid = true; onMid && onMid(); }
    if (u >= 1) { disposeObj(obj); return false; }
    return true;
  } });
}
