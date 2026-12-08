
// ---------- human fighters: early-2000s console style (low poly, painted textures, glossy skin and hair) ----------
const SKIN_TONES = [0xffe4d2, 0xf8d2b0, 0xecbd93, 0xdca57a, 0xc98d5e, 0xae7448, 0x8e5a36, 0x6e4329, 0x52311e, 0x3a2112];
const HAIR_COLORS = [['black', 0x1c1616], ['darkbrown', 0x3a2418], ['brown', 0x6a4228], ['auburn', 0x8a3a1a], ['ginger', 0xc8642a], ['blonde', 0xe2c27a],
  ['gray', 0x9a9aa0], ['white', 0xeeeef2], ['bleach', 0xfff4c4], ['blue', 0x1a6aff], ['purple', 0x8a3aff], ['pink', 0xff3aa8], ['lime', 0x8aff3a], ['red', 0xe02a2a], ['teal', 0x16c8c8]];
const HAIR_MODES = { solid: 'Solid', twotone: 'Two-tone', frosted: 'Frosted tips', dyed: 'Dyed ends' };
const HAIRCUTS = { liberty: 'Liberty spikes', mohawk: 'Tall mohawk', mohawkshort: 'Short mohawk', mohawkfan: 'Fanned mohawk', anime: 'Spiky anime', frosted: 'Frosted spikes',
  slick: 'Slicked back', emo: 'Emo side fringe', curlybun: 'Messy curly bun', ponytail: 'High ponytail', spacebuns: 'Space buns', longstraight: 'Long middle part',
  braids: 'Box braids', locs: 'Locs pulled up', buzz: 'Buzz cut + design', mullet: 'Mullet', wolf: 'Wolf cut', bowl: 'Bowl cut', sidecut: 'Shaved sides, long top',
  afro: 'Afro', pigtails: 'Pigtails', bald: 'Bald' };
const BUILDS = { slim: { h: 1, sh: .9, chest: .88, waist: .88, hip: .92, bust: .72, arm: .82, leg: .85, neck: .92 }, athletic: { h: 1, sh: 1, chest: 1, waist: 1, hip: 1, bust: 1, arm: 1, leg: 1, neck: 1 },
  muscular: { h: 1.02, sh: 1.14, chest: 1.14, waist: 1.05, hip: 1.04, bust: 1.05, arm: 1.34, leg: 1.2, neck: 1.25, musc: 1 }, heavy: { h: 1, sh: 1.06, chest: 1.18, waist: 1.3, hip: 1.18, bust: 1.3, arm: 1.22, leg: 1.25, neck: 1.2, belly: .05 },
  curvy: { h: .99, sh: 1.02, chest: 1.05, waist: .96, hip: 1.2, bust: 1.32, arm: 1.06, leg: 1.16, neck: 1.05 }, short: { h: .9, sh: 1, chest: 1, waist: 1, hip: 1, bust: 1, arm: 1, leg: 1, neck: 1 },
  tall: { h: 1.08, sh: 1.02, chest: 1, waist: 1, hip: 1, bust: 1, arm: 1, leg: 1, neck: 1 } };
const BUILD_NAMES = { slim: 'Slim', athletic: 'Athletic', muscular: 'Muscular', heavy: 'Heavy', curvy: 'Curvy / Stocky', short: 'Short', tall: 'Tall' };
const EYE_COLORS = [0x3a2414, 0x5a3a1a, 0x2a5a8a, 0x2a7a4a, 0x6a6a7a];
const retro = t => { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 1; return t; };
const shade = (hexc, k) => { const c = new THREE.Color(hexc); c.multiplyScalar(k); return '#' + c.getHexString(); };

// a fighter's painted face, one texture per expression (eyes, brows, nose, lips, marks)
const faceCache = {};
function faceTex(L, expr) {
  const key = [L.skin, L.sex, L.eyes, L.brows, L.mark, L.eyeCol, L.glow, L.liner, L.hairC, expr].join('|');
  if (faceCache[key]) return faceCache[key];
  return faceCache[key] = retro(canvasTex(512, 256, (g, w, h) => {
    const sk = new THREE.Color(L.skin), skin = '#' + sk.getHexString(), fem = L.sex === 'f', cx = 256, ey = 122, ex = 38, E = expr;
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    const sg = g.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, shade(L.skin, .62)); sg.addColorStop(.3, shade(L.skin, .9)); sg.addColorStop(.5, '#' + sk.clone().lerp(new THREE.Color(0xfff4ea), .12).getHexString()); sg.addColorStop(.7, shade(L.skin, .9)); sg.addColorStop(1, shade(L.skin, .62));
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    const rg = (x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    rg(cx, 196, 70, 'rgba(70,30,20,.35)'); // shadow under the jaw
    rg(cx - 50, 152, 26, fem ? 'rgba(255,90,100,.32)' : 'rgba(230,90,80,.16)'); rg(cx + 50, 152, 26, fem ? 'rgba(255,90,100,.32)' : 'rgba(230,90,80,.16)'); // blush
    rg(cx - 36, ey + 2, 26, 'rgba(60,30,30,.18)'); rg(cx + 36, ey + 2, 26, 'rgba(60,30,30,.18)'); // eye sockets
    rg(cx, 92, 60, 'rgba(255,255,255,.12)'); // forehead sheen
    const closed = E === 'blink' || E === 'chill' || E === 'happy' || E === 'sleepy', lidK = { focused: .35, smug: .45, angry: .42, intense: .45, hurt: .5, sad: .22 }[E] || 0;
    const eyeW = [17, 16, 18][L.eyes || 0], eyeH = [8, 10.5, 6.5][L.eyes || 0] * (E === 'shocked' ? 1.35 : 1), liner = L.liner ?? fem;
    for (const s of [-1, 1]) {
      const x = cx + s * ex;
      if (closed) { g.strokeStyle = '#2a1810'; g.lineWidth = 3.5; g.beginPath(); if (E === 'happy') g.arc(x, ey + 5, eyeW * .8, Math.PI * 1.12, Math.PI * 1.88); else g.arc(x, ey - 3, eyeW * .85, Math.PI * .12, Math.PI * .88); g.stroke();
        if (liner) { g.lineWidth = 2; g.beginPath(); g.moveTo(x + s * eyeW * .8, ey); g.lineTo(x + s * (eyeW + 5), ey - 4); g.stroke(); } continue; }
      if (E === 'dizzy') { g.strokeStyle = '#2a1810'; g.lineWidth = 2.5; g.beginPath(); for (let a = 0; a < 12; a += .4) g.lineTo(x + Math.cos(a) * a * .95, ey + Math.sin(a) * a * .95); g.stroke(); continue; }
      if (E === 'hurt' && s < 0) { g.strokeStyle = '#2a1810'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x - 11, ey - 4); g.lineTo(x + 9, ey); g.lineTo(x - 11, ey + 4); g.stroke(); continue; }
      const wg = g.createLinearGradient(0, ey - eyeH, 0, ey + eyeH); wg.addColorStop(0, '#c8bcb4'); wg.addColorStop(.45, '#f6f2ec'); wg.addColorStop(1, '#e4dcd4');
      g.fillStyle = wg; ell(g, x, ey, eyeW, eyeH);
      const ir = Math.min(eyeH, 8) * (E === 'shocked' ? .72 : 1), ic = L.glow ? new THREE.Color(L.glow) : new THREE.Color(L.eyeCol ?? EYE_COLORS[0]);
      const ig = g.createRadialGradient(x - s, ey + 1, 0, x - s, ey + 1, ir); ig.addColorStop(0, '#' + ic.clone().lerp(new THREE.Color(0xffffff), .35).getHexString()); ig.addColorStop(.7, '#' + ic.getHexString()); ig.addColorStop(1, '#' + ic.clone().multiplyScalar(.45).getHexString());
      g.fillStyle = ig; ell(g, x - s, ey + 1, ir, ir);
      g.fillStyle = L.glow ? '#ffffff' : '#0c0606'; ell(g, x - s, ey + 1, ir * .42, ir * .42);
      g.fillStyle = 'rgba(255,255,255,.95)'; ell(g, x + 2.5, ey - 2.5, 2, 2); // small highlight
      g.fillStyle = skin; if (lidK) g.fillRect(x - eyeW - 2, ey - eyeH - 2, eyeW * 2 + 4, eyeH * 2 * lidK + 1);
      const ly = ey - eyeH + (lidK ? eyeH * 2 * lidK : 0) * .9;
      g.strokeStyle = '#140a06'; g.lineCap = 'round'; g.lineWidth = liner ? 3.6 : 2.6; // upper lash line, thick like eyeliner
      g.beginPath(); g.moveTo(x - eyeW, ey + (lidK ? eyeH * lidK : 0) * .3); g.quadraticCurveTo(x, ly - 3, x + eyeW, ey - 1 + (lidK ? eyeH * lidK : 0) * .3); g.stroke();
      if (liner) { g.beginPath(); g.moveTo(x + s * eyeW * .9, ey - 2); g.lineTo(x + s * (eyeW + 6), ey - 6); g.stroke(); }
      if (fem) { g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const t = .2 + i * .22, lx = x - eyeW + t * eyeW * 2; g.beginPath(); g.moveTo(lx, ly - 1 + Math.abs(t - .5) * 4); g.lineTo(lx + s * 2 + (t - .5) * 4, ly - 6); g.stroke(); } }
      g.strokeStyle = 'rgba(40,20,14,.45)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, ey, eyeW, eyeH, 0, Math.PI * .12, Math.PI * .88); g.stroke(); // lower lid
      g.strokeStyle = 'rgba(70,35,25,.35)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, ey - 2, eyeW * 1.05, eyeH + 5, 0, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); // lid crease
    }
    // filled, tapered brows that move with the expression
    const tilt = { angry: .45, focused: .25, intense: .4, yell: .45, hurt: .3, sad: -.4, shocked: -.15, dizzy: -.1 }[E] || 0, up = { shocked: 9, sad: 2, happy: 3 }[E] || 0;
    const bw = [5, 4, 7.5][L.brows || 0] * (fem ? .8 : 1);
    g.fillStyle = shade(L.hairC ?? 0x1c1616, .75);
    for (const s of [-1, 1]) {
      const x = cx + s * ex, y = ey - 24 - up - (E === 'smug' && s > 0 ? 6 : 0), arch = (L.brows || 0) === 1 ? 6 : 2;
      const ix = x - s * 16, ox = x + s * 18, iy = y + tilt * 10, oy = y - tilt * 6 + 2;
      g.beginPath(); g.moveTo(ix, iy - bw * .55); g.quadraticCurveTo(x, y - arch - bw * .6, ox, oy); g.quadraticCurveTo(x, y - arch + bw * .5, ix, iy + bw * .55); g.closePath(); g.fill();
    }
    // strong nose shading: a shadow down one side, nostrils, a lit tip
    const ng = g.createLinearGradient(cx - 14, 0, cx + 6, 0); ng.addColorStop(0, 'rgba(60,25,15,0)'); ng.addColorStop(.6, 'rgba(60,25,15,.38)'); ng.addColorStop(1, 'rgba(60,25,15,0)');
    g.fillStyle = ng; g.fillRect(cx - 14, 124, 20, 30);
    rg(cx + 2, 150, 9, 'rgba(255,240,230,.35)');
    g.fillStyle = 'rgba(50,20,14,.6)'; ell(g, cx - 6, 157, 3.2, 2); ell(g, cx + 6, 157, 3.2, 2);
    rg(cx, 162, 14, 'rgba(60,25,15,.22)');
    // a small mouth with coloured, shaded lips
    const my = 177, lipC = fem ? '#c24852' : shade(L.skin, .7), lipD = fem ? '#8a2632' : shade(L.skin, .52);
    if (E === 'happy' || E === 'yell' || E === 'shocked' || E === 'hurt') {
      g.fillStyle = '#3a0c10';
      if (E === 'shocked') ell(g, cx, my + 2, 6, 8);
      else { g.beginPath(); g.moveTo(cx - 15, my - 2); g.quadraticCurveTo(cx, my + (E === 'yell' ? 22 : 14), cx + 15, my - 2); g.closePath(); g.fill(); g.fillStyle = '#f4f0ea'; g.fillRect(cx - 11, my - 2, 22, 4); }
      g.strokeStyle = lipD; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 15, my - 2); g.quadraticCurveTo(cx, my - 6, cx + 15, my - 2); g.stroke();
    } else {
      const curve = E === 'smug' ? [-1, 4, -5] : E === 'sad' || E === 'angry' ? [3, -4, 3] : E === 'chill' ? [0, 3, 0] : [0, 1.5, 0];
      g.fillStyle = lipD; g.beginPath(); g.moveTo(cx - 12, my + curve[0]); g.quadraticCurveTo(cx - 5, my - 5, cx, my - 3); g.quadraticCurveTo(cx + 5, my - 5, cx + 12, my + curve[2]); g.quadraticCurveTo(cx, my + curve[1], cx - 12, my + curve[0]); g.fill();
      g.fillStyle = lipC; g.beginPath(); g.moveTo(cx - 11, my + curve[0] + .5); g.quadraticCurveTo(cx, my + curve[1] + 8, cx + 11, my + curve[2] + .5); g.quadraticCurveTo(cx, my + curve[1] + 1, cx - 11, my + curve[0] + .5); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, cx + 2, my + curve[1] + 4, 4, 1.4);
      g.strokeStyle = 'rgba(40,10,10,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 12, my + curve[0]); g.quadraticCurveTo(cx, my + curve[1] + 1.5, cx + 12, my + curve[2]); g.stroke();
    }
    if (E === 'sad') { g.fillStyle = 'rgba(120,200,255,.85)'; ell(g, cx - ex, ey + 15, 3, 7); ell(g, cx + ex, ey + 19, 3, 6); }
    if (L.mark === 'freckles') { g.fillStyle = shade(L.skin, .66); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; ell(g, cx + s * rnd(20, 52), rnd(134, 154), 1.4, 1.4); } }
    if (L.mark === 'beauty') { g.fillStyle = '#2a1410'; ell(g, cx + 22, my - 8, 2.2, 2.2); }
    if (L.mark === 'scar') { g.strokeStyle = shade(L.skin, .58); g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx + 40, ey - 30); g.lineTo(cx + 27, ey + 24); g.stroke(); }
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
const HAT_STYLES = { beanie: { cuffed: 'Cuffed', slouchy: 'Slouchy', pompom: 'Pom-pom', fisherman: 'Fisherman', earflaps: 'Earflaps' },
  cap: { snapback: 'Snapback', fitted: 'Fitted', trucker: 'Trucker', bucket: 'Bucket hat', dad: 'Dad hat' } };
const HAT_WEAR = { forward: 'Forward', backward: 'Backward', sideways: 'Sideways' };
const HAT_PATTERNS = { solid: 'Solid', stripes: 'Stripes', camo: 'Camo', checker: 'Checker', flames: 'Flames' };
const HAT_PATCHES = { none: 'None', skull: '💀 Skull', flame: '🔥 Flame', wave: '🌊 Wave', snowflake: '❄️ Snowflake', kanji: '闘 Kanji', star: '⭐ Star', bolt: '⚡ Lightning', smiley: '🙂 Smiley' };
const HAT_COLORS = [0x1a1a1e, 0xf4f4f0, 0xd8202a, 0x1a3aa8, 0x2fbf71, 0xffd23a, 0xff7a1a, 0x8a3aff, 0xff3aa8, 0x7a6e4e, 0x8a8a92, 0x16c8c8];
const defaultHat = () => ({ style: 'cuffed', wear: 'forward', c1: 0x1a1a1e, c2: 0xd8202a, pattern: 'solid', patch: 'none' });
function drawPatch(g, kind, x, y, s) {
  if (kind === 'none') return;
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#f4f0e6'; g.strokeStyle = '#121214'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 13, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = { skull: '#121214', flame: '#ff5a1a', wave: '#1a6aff', snowflake: '#3aa0ff', kanji: '#c0141e', star: '#ffc21a', bolt: '#ffc21a', smiley: '#ffc21a' }[kind];
  if (kind === 'skull') { ell(g, 0, -2, 7, 6.5); g.fillRect(-4, 3, 8, 5); g.fillStyle = '#f4f0e6'; ell(g, -3, -2, 2, 2.2); ell(g, 3, -2, 2, 2.2); }
  else if (kind === 'flame') { g.beginPath(); g.moveTo(-6, 8); g.quadraticCurveTo(-9, -2, 0, -10); g.quadraticCurveTo(2, -2, 5, -4); g.quadraticCurveTo(9, 3, 6, 8); g.fill(); }
  else if (kind === 'wave') { g.beginPath(); g.moveTo(-9, 6); g.quadraticCurveTo(-8, -6, 3, -7); g.quadraticCurveTo(-3, -2, 2, 2); g.quadraticCurveTo(6, 4, 9, 0); g.lineTo(9, 6); g.fill(); }
  else if (kind === 'snowflake') { g.strokeStyle = g.fillStyle; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.beginPath(); g.moveTo(-Math.cos(a) * 9, -Math.sin(a) * 9); g.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); g.stroke(); } }
  else if (kind === 'kanji') { g.font = '900 16px "Hiragino Mincho ProN","Yu Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('闘', 0, 1); }
  else if (kind === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
  else if (kind === 'bolt') { g.beginPath(); g.moveTo(2, -10); g.lineTo(-6, 2); g.lineTo(0, 2); g.lineTo(-3, 10); g.lineTo(7, -3); g.lineTo(1, -3); g.closePath(); g.fill(); }
  else if (kind === 'smiley') { g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = '#121214'; ell(g, -3, -2, 1.3, 2); ell(g, 3, -2, 1.3, 2); g.strokeStyle = '#121214'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 1, 5, .3, Math.PI - .3); g.stroke(); }
  g.restore();
}
const hatTexCache = {};
function hatTex(H, kind, mesh) { // painted hat fabric: main colour, a pattern in the second colour, and a patch at the front (u = .5)
  const key = [kind, H.c1, H.c2, H.pattern, H.patch, mesh].join('|');
  return hatTexCache[key] || (hatTexCache[key] = retro(canvasTex(256, 128, (g, w, h) => {
    const c1 = '#' + new THREE.Color(H.c1).getHexString(), c2 = '#' + new THREE.Color(H.c2).getHexString();
    g.fillStyle = c1; g.fillRect(0, 0, w, h);
    if (H.pattern === 'stripes') { g.fillStyle = c2; for (let y = 8; y < h; y += 26) g.fillRect(0, y, w, 10); }
    else if (H.pattern === 'camo') { for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? c2 : shade(H.c1, .7); ell(g, rnd(0, w), rnd(0, h), rnd(8, 22), rnd(5, 12), rnd(0, 3)); } }
    else if (H.pattern === 'checker') { g.fillStyle = c2; for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) g.fillRect(x * 16, y * 16, 16, 16); }
    else if (H.pattern === 'flames') { for (let i = 0; i < 20; i++) { const x = i * 14, hh = rnd(30, 60); g.fillStyle = i % 2 ? c2 : '#ff7a1a'; g.beginPath(); g.moveTo(x - 9, h); g.quadraticCurveTo(x - 6, h - hh, x + 3, h - hh - 10); g.quadraticCurveTo(x + 1, h - hh * .5, x + 9, h); g.fill(); } }
    if (kind === 'knit') { g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1; for (let x = 0; x < w; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }
    if (mesh) { g.fillStyle = '#' + new THREE.Color(H.c2).getHexString(); g.fillRect(0, 0, w * .3, h); g.fillRect(w * .7, 0, w * .3, h); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.5;
      for (let x = 0; x < w * .3; x += 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(w - x, 0); g.lineTo(w - x, h); g.stroke(); } for (let y = 0; y < h; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(w * .3, y); g.moveTo(w * .7, y); g.lineTo(w, y); g.stroke(); } }
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, w, 6); // a painted shadow at the crown
    drawPatch(g, H.patch, w / 2, kind === 'knit' ? h * .72 : h * .55, kind === 'knit' ? 1.3 : 1.6);
  })));
}
// hats, headbands, bandanas and glasses, all placed on fixed points of the head (eye line, forehead, crown, ears)
function buildHeadwear(p, head, L) {
  const kind = L.headwear === 'capf' || L.headwear === 'capb' ? 'cap' : L.headwear || 'none', H = { ...defaultHat(), ...(L.hat || {}) }, grp = new THREE.Group(); head.add(grp);
  if (L.headwear === 'capb' && !(L.hat && L.hat.wear)) H.wear = 'backward';
  if (kind === 'cap' && !HAT_STYLES.cap[H.style]) H.style = 'snapback';
  if (kind === 'beanie' && !HAT_STYLES.beanie[H.style]) H.style = 'cuffed';
  if (L.headwearC !== undefined && !(L.hat && L.hat.c1 !== undefined)) H.c1 = L.headwearC;
  const ph = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, parent = grp) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; parent.add(m); return m; };
  const mat = o => charMat({ shininess: 6, ...o }), dome = (r, cut) => new THREE.SphereGeometry(r, 12, 7, -Math.PI / 2, Math.PI * 2, 0, Math.PI * cut);
  p.bandParts = [];
  if (kind === 'headband') {
    const m = charMat({ color: L.band ?? 0xd8343a }); p.mats.band = m;
    const b = ph(new THREE.TorusGeometry(.172, .02, 5, 16), m, 0, .09, 0, Math.PI / 2 - .12); b.scale.set(1, 1.08, 1); p.bandParts.push(b);
    for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * .03, .07, -.18); grp.add(piv); const t = new THREE.Mesh(new THREE.BoxGeometry(.035, .24, .012), m); t.position.y = -.11; piv.add(t); piv.rotation.z = s * .4;
      p.springs.push({ o: piv, ax: 'z', rest: s * .4, th: s * .4, w: 0, k: 45, d: 5, gx: .16, gy: .08 }, { o: piv, ax: 'x', rest: .2, th: .2, w: 0, k: 40, d: 5, gx: 0, gy: .12 }); p.bandParts.push(piv); }
  } else if (kind === 'beanie') {
    const knit = mat({ map: hatTex(H, 'knit') }), cuffM = mat({ map: hatTex({ ...H, c1: H.c2, c2: H.c1, pattern: 'solid', patch: H.patch }, 'knit') });
    const st = H.style, slouch = st === 'slouchy', fish = st === 'fisherman';
    const d = ph(dome(.185, fish ? .4 : .56), knit, 0, fish ? .07 : .035, slouch ? -.03 : -.01, slouch ? -.4 : -.12); d.scale.set(1.01, slouch ? 1.45 : fish ? 1 : 1.16, 1.09);
    if (st !== 'slouchy') { const c = ph(new THREE.CylinderGeometry(.19, .193, fish ? .07 : .06, 12, 1, true, -Math.PI / 2 + Math.PI, Math.PI * 2), cuffM, 0, fish ? .095 : .065, -.008, -.12); c.material.side = THREE.DoubleSide; c.scale.z = 1.07; }
    if (st === 'pompom') ph(new THREE.IcosahedronGeometry(.048, 1), mat({ color: H.c2 }), 0, .245, -.04);
    if (st === 'earflaps') for (const s of [-1, 1]) { ph(new THREE.BoxGeometry(.03, .11, .07), cuffM, s * .17, -.01, -.01, 0, 0, s * .12); ph(new THREE.CylinderGeometry(.005, .005, .12, 4), mat({ color: H.c2 }), s * .17, -.11, -.01); }
  } else if (kind === 'cap') {
    const cg = new THREE.Group(); grp.add(cg); cg.rotation.y = H.wear === 'backward' ? Math.PI : H.wear === 'sideways' ? -Math.PI / 2 : 0;
    const st = H.style, crown = mat({ map: hatTex(H, 'cap', st === 'trucker') }), brimM = mat({ color: st === 'dad' || st === 'snapback' ? H.c2 : H.c1 });
    if (st === 'bucket') {
      const b = ph(new THREE.CylinderGeometry(.14, .19, .13, 12, 1, false, Math.PI, Math.PI * 2), crown, 0, .12, -.01, -.06, 0, 0, cg); b.scale.z = 1.07;
      ph(new THREE.CylinderGeometry(.19, .27, .045, 14, 1, true), mat({ color: H.c2, side: THREE.DoubleSide }), 0, .055, -.01, -.06, 0, 0, cg);
    } else {
      const c = ph(dome(.181, st === 'dad' ? .46 : .5), crown, 0, .045, -.005, -.1, 0, 0, cg); c.scale.set(1, st === 'fitted' ? 1.1 : 1.04, 1.08);
      const visor = ph(new THREE.CylinderGeometry(.15, .15, .014, 12, 1, false, -Math.PI / 2, Math.PI), brimM, 0, .07, .14, st === 'snapback' ? .04 : .22, 0, 0, cg); visor.scale.set(1, 1, .78); visor.rotation.y = Math.PI / 2 * 0;
      visor.geometry.rotateY(Math.PI / 2);
      if (st === 'snapback' || st === 'trucker' || st === 'dad') ph(new THREE.BoxGeometry(.07, .025, .01), mat({ color: H.c2 }), 0, .03, -.19, .2, 0, 0, cg);
      ph(new THREE.SphereGeometry(.014, 6, 4), mat({ color: H.c1 }), 0, .24, -.03, 0, 0, 0, cg);
    }
  } else if (kind === 'bandana') {
    const m = charMat({ map: bandanaTex });
    ph(dome(.183, .46), m, 0, .04, -.01, -.15).scale.set(1, 1.15, 1.08);
    for (const s of [-1, 1]) ph(new THREE.BoxGeometry(.04, .14, .015), m, s * .03, .0, -.19, 0, 0, s * .35);
  }
  p.hatOn = kind === 'beanie' || kind === 'cap' || kind === 'bandana';
  // hats sit on top of the hair and squash big hair a little instead of clipping through it
  if (p.hatOn && p.hairG) p.hairG.children.forEach(m => { if (m.userData.tag === 'top') { m.scale.y *= .38; m.position.y *= .7; } if (m.userData.tag === 'front') m.scale.y *= .6; if (L.hair === 'afro' && m.userData.tag === 'cap') m.scale.multiplyScalar(.9); });
  // glasses sit on the eye line from the painted face (EYE_X/EYE_Y/EYE_Z)
  const ew = L.eyewear || 'none';
  if (ew === 'sunglasses') { const m = charMat({ color: 0x101014, shininess: 120, specular: 0x8888aa, side: THREE.DoubleSide }); const s = ph(new THREE.CylinderGeometry(.181, .181, .052, 14, 1, true, -1.05, 2.1), m, 0, EYE_Y + .004, -.002); s.scale.set(1, 1, 1.02);
    for (const sd of [-1, 1]) ph(new THREE.BoxGeometry(.006, .012, .16), m, sd * .168, EYE_Y + .012, -.07); }
  else if (ew === 'y2k') { const m = charMat({ color: 0x0a0a0a, shininess: 140, specular: 0xaaaaaa }); for (const sd of [-1, 1]) ph(new THREE.CylinderGeometry(.027, .027, .01, 10), m, sd * EYE_X, EYE_Y, EYE_Z + .016, Math.PI / 2, 0, 0); ph(new THREE.BoxGeometry(.06, .006, .006), m, 0, EYE_Y + .008, EYE_Z + .024);
    for (const sd of [-1, 1]) ph(new THREE.BoxGeometry(.005, .006, .15), m, sd * .155, EYE_Y + .006, .07); }
  else if (ew === 'goggles') { const m = charMat({ color: 0x8ad0ff, transparent: true, opacity: .6, shininess: 140 }), f = charMat({ color: 0x2a2a2a }); ph(new THREE.TorusGeometry(.18, .015, 5, 16), f, 0, .13, 0, Math.PI / 2 - .25);
    for (const s of [-1, 1]) { ph(new THREE.CylinderGeometry(.04, .04, .03, 10), f, s * .055, .16, .15, Math.PI / 2 - .3); ph(new THREE.CircleGeometry(.033, 10), m, s * .055, .162, .167, -.3); } }
  return grp;
}
const bandanaTex = retro(canvasTex(64, 64, g => { g.fillStyle = '#b3121f'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { ell(g, rnd(0, 64), rnd(0, 64), 3, 2); } g.strokeStyle = '#fff'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(rnd(0, 64), rnd(0, 64), 4, 0, 4); g.stroke(); } }));
