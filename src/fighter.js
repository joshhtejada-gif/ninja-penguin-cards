
// ---------- human fighters: early-2000s console style (low poly, painted textures, glossy skin and hair) ----------
const SKIN_TONES = [0xffe4d2, 0xf8d2b0, 0xecbd93, 0xdca57a, 0xc98d5e, 0xae7448, 0x8e5a36, 0x6e4329, 0x52311e, 0x3a2112];
const HAIR_COLORS = [['black', 0x1c1616], ['darkbrown', 0x3a2418], ['brown', 0x6a4228], ['auburn', 0x8a3a1a], ['ginger', 0xc8642a], ['blonde', 0xe2c27a],
  ['gray', 0x9a9aa0], ['white', 0xeeeef2], ['bleach', 0xfff4c4], ['blue', 0x1a6aff], ['purple', 0x8a3aff], ['pink', 0xff3aa8], ['lime', 0x8aff3a], ['red', 0xe02a2a], ['teal', 0x16c8c8]];
const HAIR_MODES = { solid: 'Solid', twotone: 'Two-tone', frosted: 'Frosted tips', dyed: 'Dyed ends' };
const HAIRCUTS = { liberty: 'Liberty spikes', mohawk: 'Tall mohawk', mohawkshort: 'Short mohawk', mohawkfan: 'Fanned mohawk', anime: 'Spiky anime', frosted: 'Frosted spikes',
  slick: 'Slicked back', emo: 'Emo side fringe', curlybun: 'Messy curly bun', ponytail: 'High ponytail', spacebuns: 'Space buns', longstraight: 'Long middle part',
  braids: 'Box braids', locs: 'Locs pulled up', buzz: 'Buzz cut + design', mullet: 'Mullet', wolf: 'Wolf cut', bowl: 'Bowl cut', sidecut: 'Shaved sides, long top',
  afro: 'Afro', pigtails: 'Pigtails', bald: 'Bald' };
const BUILDS = { slim: { w: .86, h: 1, a: .88, l: .92 }, athletic: { w: 1, h: 1, a: 1, l: 1 }, muscular: { w: 1.16, h: 1.02, a: 1.28, l: 1.12 },
  heavy: { w: 1.2, h: .99, a: 1.12, l: 1.16, belly: 1 }, short: { w: .98, h: .88, a: .98, l: 1 }, tall: { w: 1, h: 1.1, a: 1, l: 1 } };
const BUILD_NAMES = { slim: 'Slim', athletic: 'Athletic', muscular: 'Muscular', heavy: 'Heavy', short: 'Short', tall: 'Tall' };
const EYE_COLORS = [0x3a2414, 0x5a3a1a, 0x2a5a8a, 0x2a7a4a, 0x6a6a7a];
const retro = t => { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 1; return t; };
const shade = (hexc, k) => { const c = new THREE.Color(hexc); c.multiplyScalar(k); return '#' + c.getHexString(); };

// a fighter's painted face, one texture per expression (eyes, brows, nose, lips, marks)
const faceCache = {};
function faceTex(L, expr) {
  const key = [L.skin, L.sex, L.eyes, L.brows, L.mark, L.eyeCol, L.glow, expr].join('|');
  if (faceCache[key]) return faceCache[key];
  return faceCache[key] = retro(canvasTex(512, 256, (g, w, h) => {
    const sk = new THREE.Color(L.skin), skin = '#' + sk.getHexString();
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    // soft painted shading: darker toward the back and under the jaw
    const sg = g.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, shade(L.skin, .78)); sg.addColorStop(.32, skin); sg.addColorStop(.68, skin); sg.addColorStop(1, shade(L.skin, .78));
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    const jg = g.createLinearGradient(0, 150, 0, 230); jg.addColorStop(0, 'rgba(0,0,0,0)'); jg.addColorStop(1, 'rgba(60,30,20,.28)'); g.fillStyle = jg; g.fillRect(150, 150, 212, 80);
    const fem = L.sex === 'f', cx = 256, ey = 122, ex = 38;
    if (fem) { g.fillStyle = 'rgba(255,110,110,.16)'; ell(g, cx - 42, 150, 20, 11); ell(g, cx + 42, 150, 20, 11); }
    const E = expr;
    const closed = E === 'blink' || E === 'chill' || E === 'happy' || E === 'sleepy';
    const lidK = { focused: .35, smug: .45, angry: .4, intense: .45, hurt: .5, sad: .2 }[E] || 0;
    const wide = E === 'shocked' || E === 'yell' && false;
    const eyeW = [17, 16, 18][L.eyes || 0], eyeH = [9, 12, 7][L.eyes || 0] * (wide ? 1.35 : 1);
    for (const s of [-1, 1]) {
      const x = cx + s * ex;
      if (closed) { // a closed or happy curve
        g.strokeStyle = '#2a1810'; g.lineWidth = 3; g.beginPath();
        if (E === 'happy') g.arc(x, ey + 4, eyeW * .8, Math.PI * 1.1, Math.PI * 1.9); else g.arc(x, ey - 2, eyeW * .8, Math.PI * .15, Math.PI * .85);
        g.stroke(); continue;
      }
      if (E === 'dizzy') { g.strokeStyle = '#2a1810'; g.lineWidth = 2; g.beginPath(); for (let a = 0; a < 12; a += .4) g.lineTo(x + Math.cos(a) * a * .9, ey + Math.sin(a) * a * .9); g.stroke(); continue; }
      if (E === 'hurt' && s < 0) { g.strokeStyle = '#2a1810'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, ey - 3); g.lineTo(x + 8, ey); g.lineTo(x - 10, ey + 3); g.stroke(); continue; }
      g.fillStyle = '#f8f4ee'; ell(g, x, ey, eyeW, eyeH);
      const ir = Math.min(eyeH, 8.5) * (E === 'shocked' ? .7 : 1);
      g.fillStyle = L.glow ? '#' + new THREE.Color(L.glow).getHexString() : '#' + new THREE.Color(L.eyeCol ?? EYE_COLORS[0]).getHexString();
      ell(g, x + s * -1, ey + .5, ir, ir);
      g.fillStyle = L.glow ? '#ffffff' : '#120a08'; ell(g, x + s * -1, ey + .5, ir * .45, ir * .45);
      g.fillStyle = '#fff'; ell(g, x + 2, ey - 2, 1.6, 1.6);
      // lids: a heavy upper lash line, lowered for focused, smug and angry looks
      g.fillStyle = skin; if (lidK) g.fillRect(x - eyeW - 1, ey - eyeH - 1, eyeW * 2 + 2, eyeH * 2 * lidK);
      g.strokeStyle = '#1a0e08'; g.lineWidth = fem ? 3.2 : 2.4; g.beginPath(); g.ellipse(x, ey + (lidK ? eyeH * 2 * lidK - eyeH : 0) * .6, eyeW, Math.max(2, eyeH * (1 - lidK * .9)), 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      if (fem) { g.beginPath(); g.moveTo(x + s * eyeW, ey - eyeH * .6); g.lineTo(x + s * (eyeW + 5), ey - eyeH - 2); g.stroke(); }
      g.strokeStyle = 'rgba(40,20,10,.45)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, ey, eyeW, eyeH, 0, Math.PI * .1, Math.PI * .9); g.stroke();
    }
    // eyebrows change shape with the emotion
    const tilt = { angry: .45, focused: .25, intense: .4, yell: .45, hurt: .3, sad: -.4, shocked: -.15, dizzy: -.1, smug: 0 }[E] || 0;
    const up = { shocked: 8, sad: 2, smug: 0, happy: 3 }[E] || 0;
    g.strokeStyle = shade(L.hairC ?? 0x1c1616, .8); g.lineCap = 'round';
    g.lineWidth = [7, 5, 9][L.brows || 0] + (fem ? -1.5 : 0);
    for (const s of [-1, 1]) {
      const x = cx + s * ex, y = ey - 23 - up - (E === 'smug' && s > 0 ? 5 : 0);
      g.beginPath();
      const inX = x - s * 15, outX = x + s * 17, inY = y + tilt * 9, outY = y - tilt * 5 + ([0, -3, 1][L.brows || 0]);
      if ((L.brows || 0) === 1) { g.moveTo(inX, inY); g.quadraticCurveTo(x, y - 6, outX, outY + 3); } else { g.moveTo(inX, inY); g.lineTo(outX, outY); }
      g.stroke();
    }
    // nose shading
    g.strokeStyle = shade(L.skin, .66); g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 3, 134); g.lineTo(cx - 8, 152); g.lineTo(cx + 3, 155); g.stroke();
    // mouth
    const lip = fem ? '#b8434a' : shade(L.skin, .62), my = 174;
    g.fillStyle = lip; g.strokeStyle = shade(L.skin, .45); g.lineWidth = 2.5;
    if (E === 'happy' || E === 'yell' || E === 'shocked' || E === 'hurt') {
      g.fillStyle = '#3a0c10';
      if (E === 'shocked') { ell(g, cx, my + 3, 7, 9); }
      else { g.beginPath(); g.moveTo(cx - 17, my - 2); g.quadraticCurveTo(cx, my + (E === 'yell' ? 24 : 16), cx + 17, my - 2); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 13, my - 2, 26, 5); }
    } else if (E === 'smug') { g.beginPath(); g.moveTo(cx - 12, my + 1); g.quadraticCurveTo(cx + 2, my + 4, cx + 14, my - 4); g.stroke(); }
    else if (E === 'sad' || E === 'angry') { g.beginPath(); g.moveTo(cx - 12, my + 3); g.quadraticCurveTo(cx, my - 4, cx + 12, my + 3); g.stroke(); }
    else { g.beginPath(); g.moveTo(cx - 11, my); g.quadraticCurveTo(cx, my + (E === 'chill' ? 4 : 1.5), cx + 11, my); g.stroke(); if (fem) { g.fillStyle = lip; ell(g, cx, my + 3, 8, 3); } }
    if (E === 'sad') { g.fillStyle = 'rgba(120,200,255,.85)'; ell(g, cx - ex, ey + 14, 3, 7); ell(g, cx + ex, ey + 18, 3, 6); }
    // marks
    if (L.mark === 'freckles') { g.fillStyle = shade(L.skin, .7); for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; ell(g, cx + s * rnd(22, 50), rnd(132, 150), 1.4, 1.4); } }
    if (L.mark === 'beauty') { g.fillStyle = '#2a1410'; ell(g, cx + 20, my - 8, 2.2, 2.2); }
    if (L.mark === 'scar') { g.strokeStyle = shade(L.skin, .62); g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx + 38, ey - 28); g.lineTo(cx + 26, ey + 22); g.stroke(); }
  }));
}
const hairTex = retro(canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.25)'; g.fillRect(Math.floor(rnd(0, w)), 0, 1, h); }
  g.fillStyle = 'rgba(255,255,255,.32)'; g.fillRect(0, 22, w, 3); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, 18, w, 11); // painted shine streak
}));
hairTex.wrapS = hairTex.wrapT = THREE.RepeatWrapping;

// ---------- hair: chunky polygon spikes and clumps ----------
function buildHair(p, head, L) {
  const grp = new THREE.Group(); head.add(grp);
  const mat = new THREE.MeshPhongMaterial({ map: hairTex, vertexColors: true, shininess: 50, specular: 0x555555 });
  const add = (geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, tag = 'side') => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.castShadow = true; m.userData.tag = tag; grp.add(m); return m;
  };
  const cone = (r, h, seg = 5) => { const c = new THREE.ConeGeometry(r, h, seg); c.translate(0, h / 2, 0); return c; };
  const cap = (k = 1, cut = .5) => add(new THREE.SphereGeometry(.178 * k, 12, 8, 0, Math.PI * 2, 0, Math.PI * cut), 0, .025, -.012, -.55, 0, 0, .98, 1.14, 1.08, 'cap');
  const spikesRing = (n, r, h, y0, spread, up, tag = 'top') => { for (let i = 0; i < n; i++) { const a = (i / n - .5) * spread; add(cone(r, h), Math.sin(a) * .1, y0, Math.cos(a) * -.03 - .02, -.25 + Math.cos(a) * -.1, 0, -a * up, 1, 1, 1, tag); } };
  const cut = L.hair;
  if (cut === 'bald') return grp;
  if (['buzz', 'mohawk', 'mohawkshort', 'mohawkfan', 'sidecut'].includes(cut)) cap(.975, .55).userData.buzz = true;
  else if (cut !== 'afro') cap();
  switch (cut) {
    case 'liberty': for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.6; add(cone(.04, .3, 4), Math.sin(a) * .12, .13 + Math.cos(a) * .04, -.03, -.15, 0, -a * .9, 1, 1, 1, 'top'); } break;
    case 'mohawk': case 'mohawkshort': { const h = cut === 'mohawk' ? .28 : .12; for (let i = 0; i < 6; i++) add(cone(.045, h * (1 - Math.abs(i - 2.5) * .08), 4), 0, .15 - (i - 2.5) * .005, .13 - i * .055, -1.2 + i * .45, 0, 0, 1, 1, 1, 'top'); break; }
    case 'mohawkfan': for (let i = 0; i < 7; i++) add(cone(.06, .3, 4), 0, .14, .12 - i * .045, -1.1 + i * .37, 0, 0, .3, 1, 1, 'top'); break;
    case 'anime': spikesRing(9, .045, .2, .12, 3, .85); for (let i = 0; i < 5; i++) add(cone(.04, .15, 4), -.08 + i * .04, .12, .13, 2.5, 0, (i - 2) * .25, 1, 1, 1, 'front'); for (let i = 0; i < 4; i++) add(cone(.05, .18, 4), -.1 + i * .065, .02, -.16, -2.2, 0, (i - 1.5) * .3, 1, 1, 1, 'side'); break;
    case 'frosted': spikesRing(12, .03, .1, .13, 2.8, .8); break;
    case 'slick': add(new THREE.SphereGeometry(.18, 12, 8), 0, .03, -.06, 0, 0, 0, .99, 1.12, 1.3, 'cap'); break;
    case 'emo': add(cone(.1, .26, 5), -.06, .17, .12, 2.35, 0, .5, 1.2, 1, .45, 'front'); add(new THREE.SphereGeometry(.18, 10, 8), 0, -.02, -.08, 0, 0, 0, 1.05, 1.15, 1.15, 'side'); for (let i = 0; i < 5; i++) add(cone(.04, .14, 4), -.1 + i * .05, -.06, -.17, -2.6, 0, (i - 2) * .2); break;
    case 'curlybun': for (let i = 0; i < 7; i++) add(new THREE.IcosahedronGeometry(.055, 0), Math.cos(i) * .05, .21 + Math.sin(i * 2) * .02, -.09 + Math.sin(i) * .04, 0, 0, 0, 1, 1, 1, 'top'); for (const s of [-1, 1]) add(new THREE.TorusGeometry(.025, .012, 5, 8), s * .12, -.04, .12, 0, 0, 0, 1, 1, 1, 'front'); break;
    case 'ponytail': { add(new THREE.SphereGeometry(.04, 8, 6), 0, .16, -.13, 0, 0, 0, 1, 1, 1, 'top'); const t = add(new THREE.CylinderGeometry(.05, .02, .42, 6), 0, -.05, -.24, -.35, 0, 0, 1, 1, 1, 'tail'); t.userData.tail = 1;
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(.03, .2, .03), s * .14, -.07, .1, 0, 0, s * .1); break; }
    case 'spacebuns': for (const s of [-1, 1]) for (let i = 0; i < 5; i++) add(new THREE.IcosahedronGeometry(.05, 0), s * .1 + Math.cos(i) * .02, .2 + Math.sin(i) * .02, -.01, 0, 0, 0, 1, 1, 1, 'top'); break;
    case 'longstraight': add(new THREE.BoxGeometry(.33, .48, .06), 0, -.16, -.14, .1); for (const s of [-1, 1]) add(new THREE.BoxGeometry(.05, .4, .12), s * .155, -.13, -.01); break;
    case 'braids': for (let i = 0; i < 14; i++) { const a = -2.3 + i / 13 * 4.6; add(new THREE.CylinderGeometry(.014, .012, .36, 4), Math.sin(a) * .16, -.15, Math.cos(a) * -.13 + .02, Math.cos(a) * .15, 0, -Math.sin(a) * .15); } break;
    case 'locs': for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; add(new THREE.CylinderGeometry(.025, .02, .22, 5), Math.cos(a) * .06, .24, Math.sin(a) * .05 - .04, Math.sin(a) * .5, 0, -Math.cos(a) * .5, 1, 1, 1, 'top'); } add(new THREE.SphereGeometry(.05, 8, 6), 0, .2, -.04, 0, 0, 0, 1, 1, 1, 'top'); break;
    case 'mullet': spikesRing(6, .035, .08, .14, 2, .7); add(new THREE.BoxGeometry(.3, .28, .07), 0, -.14, -.15, .12, 0, 0, 1, 1, 1, 'tail'); break;
    case 'wolf': spikesRing(10, .04, .12, .12, 3.4, .8); for (let i = 0; i < 8; i++) { const a = -2 + i / 7 * 4; add(cone(.05, .16, 4), Math.sin(a) * .16, -.02, Math.cos(a) * -.1, Math.PI - .4, 0, Math.sin(a) * .3); } break;
    case 'bowl': add(new THREE.SphereGeometry(.185, 12, 8, 0, Math.PI * 2, 0, Math.PI * .62), 0, .02, 0, 0, 0, 0, 1, 1.15, 1.08, 'cap'); add(new THREE.CylinderGeometry(.19, .19, .05, 12, 1, true, -1.2, 2.4), 0, .09, 0, 0, 0, 0, 1, 1, 1.05, 'front'); break;
    case 'sidecut': add(new THREE.SphereGeometry(.12, 10, 8), .04, .17, .01, 0, 0, -.5, 1.2, .55, 1.35, 'top'); add(cone(.07, .16, 5), .08, .14, .09, 2.2, 0, 1, 1, 1, .6, 'front'); break;
    case 'afro': add(new THREE.IcosahedronGeometry(.25, 2), 0, .08, -.04, 0, 0, 0, 1, .95, 1, 'cap'); break;
    case 'pigtails': for (const s of [-1, 1]) { add(new THREE.SphereGeometry(.035, 6, 5), s * .17, .05, -.04, 0, 0, 0, 1, 1, 1, 'side'); const t = add(new THREE.CylinderGeometry(.045, .018, .3, 6), s * .22, -.1, -.05, 0, 0, s * .35, 1, 1, 1, 'tail'); t.userData.tail = s; } break;
  }
  // colour the hair: solid, two-tone (left/right), frosted tips, or dyed ends
  const base = new THREE.Color(L.hairC), alt = new THREE.Color(L.hairC2 ?? 0xfff4c4), tmp = new THREE.Color(), v = new THREE.Vector3();
  grp.children.forEach(m => {
    if (m.userData.buzz) m.material = new THREE.MeshPhongMaterial({ color: base.clone().lerp(new THREE.Color(L.skin), .45), shininess: 10, map: L.hair === 'buzz' ? buzzTex : null });
    const geo = m.geometry = m.geometry.toNonIndexed(), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); m.localToWorld(v); grp.worldToLocal(v);
      let k = 0;
      if (L.hairMode === 'twotone') k = v.x < 0 ? 1 : 0;
      else if (L.hairMode === 'frosted') k = clamp((v.length() - .2) / .1, 0, 1);
      else if (L.hairMode === 'dyed') k = clamp((-.02 - v.y) / .15, 0, 1) + clamp((v.length() - .26) / .08, 0, 1);
      tmp.copy(base).lerp(alt, clamp(k, 0, 1)); col.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  });
  return grp;
}
const buzzTex = retro(canvasTex(64, 64, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, 40); g.lineTo(24, 30); g.lineTo(34, 40); g.lineTo(48, 28); g.stroke(); }));

// ---------- headwear and eyewear ----------
function buildHeadwear(p, head, L) {
  const kind = L.headwear || 'none', grp = new THREE.Group(); head.add(grp);
  const ph = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; grp.add(m); return m; };
  const cloth = c => new THREE.MeshLambertMaterial({ color: c });
  p.bandParts = [];
  if (kind === 'headband') {
    const m = new THREE.MeshLambertMaterial({ color: L.band ?? 0xd8343a }); p.mats.band = m;
    const b = ph(new THREE.TorusGeometry(.172, .022, 6, 20), m, 0, .09, 0, Math.PI / 2 - .12); b.scale.set(1, 1.08, 1);
    p.bandParts.push(b);
    for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * .03, .07, -.18); grp.add(piv); const t = new THREE.Mesh(new THREE.BoxGeometry(.035, .24, .012), m); t.position.y = -.11; piv.add(t); piv.rotation.z = s * .4; p.springs.push({ o: piv, ax: 'z', rest: s * .4, th: s * .4, w: 0, k: 45, d: 5, gx: .16, gy: .08 }, { o: piv, ax: 'x', rest: .2, th: .2, w: 0, k: 40, d: 5, gx: 0, gy: .12 }); p.bandParts.push(piv); }
  } else if (kind === 'beanie') {
    const m = cloth(L.headwearC ?? 0x1a1a1e); ph(new THREE.SphereGeometry(.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * .55), m, 0, .05, -.01, -.1).scale.set(1, 1.15, 1.08);
    ph(new THREE.CylinderGeometry(.195, .195, .06, 12, 1, true), cloth(shade(L.headwearC ?? 0x1a1a1e, 1.3)), 0, .07, 0, -.1).material.side = THREE.DoubleSide;
  } else if (kind === 'capf' || kind === 'capb') {
    const m = cloth(L.headwearC ?? 0xd8202a); const back = kind === 'capb';
    ph(new THREE.SphereGeometry(.185, 10, 8, 0, Math.PI * 2, 0, Math.PI * .5), m, 0, .07, 0, -.08).scale.set(1, 1.05, 1.08);
    const visor = ph(new THREE.CylinderGeometry(.16, .16, .015, 10, 1, false, 0, Math.PI), m, 0, .08, back ? -.15 : .15, back ? -.15 : .15, back ? 0 : Math.PI, 0); visor.scale.set(1, 1, .8);
  } else if (kind === 'bandana') {
    const m = new THREE.MeshLambertMaterial({ map: bandanaTex });
    ph(new THREE.SphereGeometry(.183, 10, 8, 0, Math.PI * 2, 0, Math.PI * .45), m, 0, .04, -.01, -.15).scale.set(1, 1.15, 1.08);
    for (const s of [-1, 1]) ph(new THREE.BoxGeometry(.04, .14, .015), m, s * .03, .0, -.19, 0, 0, s * .35);
  }
  p.hatOn = kind === 'beanie' || kind === 'capf' || kind === 'capb' || kind === 'bandana';
  const ew = L.eyewear || 'none';
  if (ew === 'sunglasses') { const m = new THREE.MeshPhongMaterial({ color: 0x101014, shininess: 120, specular: 0x8888aa }); ph(new THREE.CylinderGeometry(.176, .176, .055, 12, 1, true, -1.1, 2.2), m, 0, .055, 0).material.side = THREE.DoubleSide; }
  else if (ew === 'y2k') { const m = new THREE.MeshPhongMaterial({ color: 0x0a0a0a, shininess: 140, specular: 0xaaaaaa }); for (const s of [-1, 1]) ph(new THREE.CylinderGeometry(.026, .026, .01, 10), m, s * .055, .055, .17, Math.PI / 2); ph(new THREE.BoxGeometry(.06, .006, .006), m, 0, .062, .175); }
  else if (ew === 'goggles') { const m = new THREE.MeshPhongMaterial({ color: 0x8ad0ff, transparent: true, opacity: .6, shininess: 140 }), f = cloth(0x2a2a2a); ph(new THREE.TorusGeometry(.18, .015, 5, 20), f, 0, .14, 0, Math.PI / 2 - .25); for (const s of [-1, 1]) { ph(new THREE.CylinderGeometry(.04, .04, .03, 10), f, s * .055, .17, .15, Math.PI / 2 - .3); ph(new THREE.CircleGeometry(.033, 10), m, s * .055, .172, .167, -.3); } }
  return grp;
}
const bandanaTex = retro(canvasTex(64, 64, g => { g.fillStyle = '#b3121f'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { ell(g, rnd(0, 64), rnd(0, 64), 3, 2); } g.strokeStyle = '#fff'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(rnd(0, 64), rnd(0, 64), 4, 0, 4); g.stroke(); } }));
