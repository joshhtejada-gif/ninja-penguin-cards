
// ---------- the hub: a cozy fight-gym lobby on one screen. click the floor (or WASD) to walk ----------
const HUB = { on: false, x: 0, z: 1.2, tx: null, tz: null, keys: {}, near: null, npcs: [], bubble: null };
const NPC_LINES = ['I came for the cards. I stayed for the vending machine.', 'My deck is all snow cards. My hands are freezing.', 'Never trust a cat on a tatami mat.',
  'I lost to Sensei 14 times. Number 15 is mine!', 'Have you seen my lucky headband? It was lucky until I lost it.', 'Flip cards are just spicy surprises.',
  'Fire beats snow. Snow beats water. Water beats my laundry.', 'The punching bag hits back if you look away. Trust me.', 'I trained here for three years. Mostly napping.'];
function enterHub() {
  if (typeof drifting !== 'undefined' && drifting) return;
  hideScreens(); state = 'hub'; HUB.on = true;
  setDojo('lobby'); SND.setTheme('lofi'); SND.setDuck(.9);
  hudEl.style.visibility = bottomEl.style.visibility = 'hidden';
  oppPeng.g.visible = oppPeng.blob.visible = false;
  const p = playerPeng; p.showcase = false; p.act = null; p.offX = 0; p.baseX = HUB.x; p.baseZ = HUB.z; p.rotY = 0;
  HUB.tx = HUB.tz = null; HUB.near = null;
  camAnim = null; CAMS.pos.set(0, 8.4, 9.6); camLook.set(0, .2, -1.4);
  if (dojo.locks) for (const [d, m] of Object.entries(dojo.locks)) m.visible = dojoStatus(d).s === 'lock';
  if (!HUB.npcs.length) for (let i = 0; i < (perf.lite ? 1 : 3); i++) { /* fewer people on low graphics */ const n = makePenguin(), d = pick(['fire', 'water', 'snow', 'classic']); setLook(n, randomFighter(d)); setBelt(n, Math.floor(rnd(0, 7)));
    HUB.npcs.push({ p: n, d, name: pick(DOJO_STYLE[d].names), x: rnd(-4, 4), z: rnd(-2.5, 2), t: rnd(1, 4), tx: null, tz: null, mode: 'idle' }); }
  for (const n of HUB.npcs) { n.p.g.visible = n.p.blob.visible = true; n.p.baseX = n.x; n.p.baseZ = n.z; }
  $('hubUI').classList.remove('hide'); hubPrompt(null, true);
}
function exitHub() {
  HUB.on = false; $('hubUI').classList.add('hide'); hubBubble(null);
  const p = playerPeng; p.walk = 0; p.baseZ = 0; oppPeng.g.visible = oppPeng.blob.visible = true;
  for (const n of HUB.npcs) n.p.g.visible = n.p.blob.visible = false;
  layout();
}
function spotPanel(sp) {
  const head = (jp, en) => `<div class="hk">${jp}</div><div class="hi"><b>${en}</b>`;
  if (sp.door) { const st = dojoStatus(sp.door), lock = st.s === 'lock', stars = sp.door === 'classic' ? 1 : sp.door === 'sensei' ? 5 : sp.door === S.clan ? 2 : 3 + (S.rivals[sp.door] && S.rivals[sp.door].belt > 1 ? 1 : 0);
    return `${head(sp.kj, sp.title)}<span>${sp.door === 'classic' ? 'No element bonus' : sp.door === 'sensei' ? 'A random element gets +2 each round' : `${EMOJI[sp.door]} cards +1 here`} · Difficulty ${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span>
      <span>${lock ? '🔒 ' : ''}${st.t}</span></div><div class="hb">${lock ? '' : dojoButtons(sp.door).join('')}</div>`; }
  if (sp.id === 'shop') return `${head(sp.kj, sp.title)}<span>Packs you've earned and outfits you've unlocked.</span></div><div class="hb"><button class="btn big" data-a="packs" ${S.packs.length ? '' : 'disabled'}>📦 Open packs (${S.packs.length})</button><button class="btn" data-a="custom">👕 Outfits</button></div>`;
  if (sp.id === 'locker') return `${head(sp.kj, sp.title)}<span>Change your clothes, hair, face and hats.</span></div><div class="hb"><button class="btn big" data-a="custom">🎨 Customize</button><button class="btn" data-a="creator">✂️ Edit fighter</button></div>`;
  if (sp.id === 'cards') return `${head(sp.kj, sp.title)}<span>${Object.values(S.coll).reduce((a, b) => a + b, 0)} cards collected · deck ${S.deck.length}/${DECK_SIZE}</span></div><div class="hb"><button class="btn big" data-a="cards">🃏 My Cards</button><button class="btn" data-a="deck">🛠️ Deck Builder</button></div>`;
  if (sp.id === 'trophy') { const legends = Object.keys(S.coll).filter(id => cardFromId(id).r >= 4).length;
    return `${head(sp.kj, sp.title)}<span>🏆 ${S.bosses.length ? S.bosses.map(b => (BOSSES.find(x => x.id === b) || SENSEI).name).join(' · ') : 'No boss trophies yet'}</span><span>✨ ${legends} legendary card${legends === 1 ? '' : 's'} · ${S.grand ? '🌟 Grandmaster' : S.master ? '🏆 Master' : chip(S.belt)}</span></div><div class="hb"><button class="btn" data-a="ach">🏅 Achievements</button></div>`; }
  if (sp.id === 'board') { const st = S.stats;
    return `${head(sp.kj, sp.title)}<span>📌 ${st.wins} wins · ${st.losses} losses · best streak ${st.best}</span><span>📌 Today: ${pick(['win a round with a combo', 'play a power card', 'win with each element', 'beat someone from another dojo'])}</span></div><div class="hb"><button class="btn" data-a="stats">📊 Full stats</button></div>`; }
  return '';
}
function hubPrompt(sp, force) {
  if (!force && HUB.near === sp) return;
  HUB.near = sp; const el = $('hubPrompt');
  if (!sp) { el.innerHTML = `<span class="hubhelp">Click the floor or use WASD / arrows to walk · walk up to a door or spot · click people to chat</span>`; return; }
  el.innerHTML = `<div class="hubcard" style="--gc:#${new THREE.Color(sp.col).getHexString()}">${spotPanel(sp)}</div>`;
  SND.play('hover');
}
function hubBubble(n) {
  const el = $('hubBubble'); HUB.bubble = n;
  if (!n) { el.classList.add('hide'); return; }
  el.innerHTML = `<b>${n.name}</b><span>“${pick(NPC_LINES)}”</span><div class="row"><button class="btn" data-a="npcfight">⚔️ Quick match</button><button class="btn" data-a="npcbye">👋 Later</button></div>`;
  el.classList.remove('hide'); SND.play('chime', 80, .1); pAct(n.p, pick(['nod', 'bounce', 'fistpump'])); setFace(n.p, 'happy', 2);
}
function npcFight() { const n = HUB.bubble; if (!n) return; const o = makeOpp(); o.look = n.p.L; o.name = n.name; o.dojoStyle = n.d; o.chosen = true; nextOpp = o; hubBubble(null); startMatch('normal'); }
const ROOM = { x0: -6.4, x1: 6.4, z0: -4.2, z1: 2.9 };
function hubUpdate(dt) {
  if (!HUB.on) return;
  const p = playerPeng, K = HUB.keys;
  let mx = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0), mz = (K.ArrowDown || K.KeyS ? 1 : 0) - (K.ArrowUp || K.KeyW ? 1 : 0);
  if (mx || mz) HUB.tx = HUB.tz = null; else if (HUB.tx !== null) { const dx = HUB.tx - HUB.x, dz = HUB.tz - HUB.z, d = Math.hypot(dx, dz); if (d < .12) HUB.tx = HUB.tz = null; else { mx = dx / d; mz = dz / d; } }
  const len = Math.hypot(mx, mz), sp = 3.2;
  if (len > 0) { mx /= len; mz /= len; HUB.x = clamp(HUB.x + mx * sp * dt, ROOM.x0, ROOM.x1); HUB.z = clamp(HUB.z + mz * sp * dt, ROOM.z0, ROOM.z1); HUB.face = Math.atan2(mx, mz); }
  p.walk += ((len > 0 ? 1 : 0) - p.walk) * Math.min(1, dt * 8);
  p.baseX = HUB.x; p.baseZ = HUB.z; p.offX = 0;
  if (HUB.face !== undefined) { let dr = HUB.face - p.rotY; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.rotY += dr * Math.min(1, dt * 10); }
  camAnim = null; CAMS.pos.set(HUB.x * .15, 8.4, 9.6); camLook.set(HUB.x * .15, .2, -1.4);
  // the punching bag and the dummy react when you walk into them
  for (const [o, x, z, k] of [[dojo.bag, 3.2, 1.6, 2.4], [dojo.dummy, 4.6, 2.3, 1.6]]) if (o && Math.hypot(HUB.x - x, HUB.z - z) < .55 && len > 0) { o.w += mx * k * dt * 30; if (!o.cool) { SND.play('hit', 'snow', 3); o.cool = .5; } }
  for (const o of [dojo.bag, dojo.dummy]) if (o && o.cool) o.cool = Math.max(0, o.cool - dt);
  // people wander, sit, or train
  for (const n of HUB.npcs) {
    n.t -= dt; const q = n.p;
    if (n.tx !== null) { const dx = n.tx - n.x, dz = n.tz - n.z, d = Math.hypot(dx, dz); if (d < .1) { n.tx = null; n.t = rnd(2, 5); } else { n.x += dx / d * 1.6 * dt; n.z += dz / d * 1.6 * dt; q.rotY = Math.atan2(dx, dz); } }
    else if (n.t <= 0 && HUB.bubble !== n) { const r = Math.random(); if (r < .6) { n.tx = rnd(-5.6, 5.6); n.tz = rnd(-3.6, 2.6); } else if (r < .8) { pAct(q, 'sit', { dur: 4 }); n.t = 5; } else { n.tx = 2.6; n.tz = 1.6; n.t = 3; setTimeout(() => { if (HUB.on && dojo.bag) { pAct(q, 'strike', { dir: 1 }); dojo.bag.w += 3; SND.play('hit', 'fire', 4); } }, 2200); } }
    q.walk += ((n.tx !== null ? .7 : 0) - q.walk) * Math.min(1, dt * 8); q.baseX = n.x; q.baseZ = n.z; animPenguin(q, dt);
  }
  const near = LOBBY_SPOTS.find(s => Math.hypot(s.x - HUB.x, s.z - HUB.z) < (s.door ? 1.05 : 1.1)) || null;
  hubPrompt(near);
  if (HUB.bubble) { const v = V(HUB.bubble.p.g.position.x, 2.3, HUB.bubble.p.g.position.z).project(camera), b = $('hubBubble'); b.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; b.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; }
}
addEventListener('keydown', e => { if (!HUB.on) return; HUB.keys[e.code] = true; if (e.code === 'Escape') { exitHub(); goMenu(); } if ((e.code === 'KeyE' || e.code === 'Enter') && HUB.near) { const b = $('hubPrompt').querySelector('[data-a]:not([disabled])'); if (b) b.click(); } });
addEventListener('keyup', e => { HUB.keys[e.code] = false; });
addEventListener('blur', () => { HUB.keys = {}; });
const hubRay = new THREE.Raycaster(), hubPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
renderer.domElement.addEventListener('pointerdown', e => {
  if (!HUB.on) return;
  for (const n of HUB.npcs) { const v = V(n.p.g.position.x, 1.1, n.p.g.position.z).project(camera), sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight; if (Math.hypot(sx - e.clientX, sy - e.clientY) < 46) { hubBubble(n); return; } }
  const v = new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  hubRay.setFromCamera(v, camera); const pt = new THREE.Vector3();
  if (hubRay.ray.intersectPlane(hubPlane, pt)) { HUB.tx = clamp(pt.x, ROOM.x0, ROOM.x1); HUB.tz = clamp(pt.z, ROOM.z0, ROOM.z1); floorPing(HUB.tx, HUB.tz); }
});
function floorPing(x, z) { emit('ring', V(x, .05, z), 1, { colors: [0xffe600], size: .5 }); }
