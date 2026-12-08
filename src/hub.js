
// ---------- the street hub: walk the neon street; each alley leads to a dojo ----------
const HUB = { on: false, x: 0, z: .6, tx: null, tz: null, keys: {}, near: null, face: 0 };
function enterHub() {
  if (drifting) return;
  hideScreens(); state = 'hub'; HUB.on = true;
  setDojo('street'); SND.setTheme('lofi'); SND.setDuck(.9);
  hudEl.style.visibility = bottomEl.style.visibility = 'hidden';
  oppPeng.g.visible = oppPeng.blob.visible = false;
  const p = playerPeng; p.showcase = false; p.act = null; p.offX = 0;
  HUB.x = clamp(HUB.x, -44, 44); HUB.tx = HUB.tz = null; HUB.near = null;
  p.baseX = HUB.x; p.baseZ = HUB.z; p.rotY = 0;
  $('hubUI').classList.remove('hide'); hubPrompt(null, true);
  camAnim = null;
}
function exitHub() {
  HUB.on = false; $('hubUI').classList.add('hide');
  const p = playerPeng; p.walk = 0; p.baseZ = 0; oppPeng.g.visible = oppPeng.blob.visible = true;
  layout();
}
function hubPrompt(g, force) {
  if (!force && HUB.near === g) return;
  HUB.near = g; const el = $('hubPrompt');
  if (!g) { el.innerHTML = `<span class="hubhelp">WASD / ← → or tap the street to walk · walk up to a glowing alley to enter a dojo</span>`; return; }
  const st = dojoStatus(g.d), stars = g.d === 'classic' ? 1 : g.d === 'sensei' ? 5 : g.d === S.clan ? 2 : 3 + (S.rivals[g.d] ? S.rivals[g.d].belt > 1 : 0);
  el.innerHTML = `<div class="hubcard" style="--gc:#${new THREE.Color(g.col).getHexString()}"><div class="hk">${g.kj}</div><div class="hi"><b>${DOJOS[g.d].name}</b>
    <span>${g.d === 'classic' ? 'No element bonus' : g.d === 'sensei' ? 'Random element +2 each round' : `${EMOJI[g.d]} cards +1 here`} · Difficulty ${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span><span>${st.t}</span></div>
    <div class="hb">${st.s === 'lock' ? '' : dojoButtons(g.d).join('')}</div></div>`;
  SND.play('hover');
}
function hubUpdate(dt) {
  if (!HUB.on) return;
  const p = playerPeng, K = HUB.keys;
  let mx = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0), mz = (K.ArrowDown || K.KeyS ? 1 : 0) - (K.ArrowUp || K.KeyW ? 1 : 0);
  if (mx || mz) { HUB.tx = HUB.tz = null; } else if (HUB.tx !== null) { const dx = HUB.tx - HUB.x, dz = HUB.tz - HUB.z, d = Math.hypot(dx, dz); if (d < .15) HUB.tx = HUB.tz = null; else { mx = dx / d; mz = dz / d; } }
  const len = Math.hypot(mx, mz), speed = 4.2;
  if (len > 0) { mx /= len; mz /= len; HUB.x = clamp(HUB.x + mx * speed * dt, -46, 46); HUB.z = clamp(HUB.z + mz * speed * dt, -2.6, 2.4); HUB.face = Math.atan2(mx, mz); }
  p.walk += ((len > 0 ? 1 : 0) - p.walk) * Math.min(1, dt * 8);
  p.baseX = HUB.x; p.baseZ = HUB.z; p.offX = 0;
  let dr = HUB.face - p.rotY; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.rotY += dr * Math.min(1, dt * 10);
  if (len === 0 && p.walk < .1) { let d2 = -p.rotY; d2 = Math.atan2(Math.sin(d2), Math.cos(d2)); p.rotY += d2 * Math.min(1, dt * 1.5); }
  // follow camera along the street
  camAnim = null; CAMS.pos.lerp(V(HUB.x * .92, 2.7, HUB.z + 7.6), Math.min(1, dt * 3)); camLook.lerp(V(HUB.x, 1.1, HUB.z - 2), Math.min(1, dt * 4));
  if (dojo && dojo.follow) dojo.follow(CAMS.pos.x);
  const g = HUB_GATES.find(q => Math.abs(q.x - HUB.x) < 2.1 && HUB.z < -.6) || null;
  hubPrompt(g);
}
addEventListener('keydown', e => { if (!HUB.on) return; HUB.keys[e.code] = true; if (e.code === 'Escape') { exitHub(); goMenu(); } if ((e.code === 'KeyE' || e.code === 'Enter') && HUB.near) { const b = $('hubPrompt').querySelector('[data-a]'); if (b) b.click(); } });
addEventListener('keyup', e => { HUB.keys[e.code] = false; });
addEventListener('blur', () => { HUB.keys = {}; });
const hubRay = new THREE.Raycaster(), hubPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
renderer.domElement.addEventListener('pointerdown', e => {
  if (!HUB.on) return;
  const v = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  hubRay.setFromCamera(v, camera); const pt = new THREE.Vector3();
  if (hubRay.ray.intersectPlane(hubPlane, pt)) { HUB.tx = clamp(pt.x, -46, 46); HUB.tz = clamp(pt.z, -2.6, 2.4); }
});
