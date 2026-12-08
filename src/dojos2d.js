
// ---------- 2D stages: layered side-view backgrounds with parallax, drawn in code ----------
// Each place has layers (far to near) painted once into canvases; they slide at different speeds as the camera moves.
const DOJO_STAGE_NAMES = { alley: { name: 'Neon Alley', kanji: 'ALLEY' }, rooftop: { name: 'Rooftop Skyline', kanji: 'ROOF' }, garage: { name: 'Parking Garage B2', kanji: 'B2' }, code: { name: 'Code Rain', kanji: 'CODE' }, punk: { name: 'Punk Poster Shop', kanji: 'PUNK' }, lobby: { name: 'Fight Gym Lobby', kanji: 'GYM' } };
Object.keys(DOJO_STAGE_NAMES).forEach(k => { if (!DOJOS[k]) DOJOS[k] = DOJO_STAGE_NAMES[k]; });
const STAGES = ['alley', 'rooftop', 'garage', 'code', 'punk'];
const OUTL = '#15101c';
// ---------- painting helpers (all in layer pixels; u = pixels per world unit) ----------
const P2 = {
  grad(g, x, y, w, h, stops) { const gr = g.createLinearGradient(0, y, 0, y + h); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); g.fillStyle = gr; g.fillRect(x, y, w, h); },
  box(g, x, y, w, h, fill, lw = 3, stroke = OUTL) { g.fillStyle = fill; g.fillRect(x, y, w, h); if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeRect(x, y, w, h); } },
  poly(g, pts, fill, lw = 3) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = OUTL; g.lineJoin = 'round'; g.stroke(); } },
  circ(g, x, y, r, fill, lw = 3) { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = OUTL; g.stroke(); } },
  text(g, t, x, y, size, fill, stroke = OUTL, font = '"Dela Gothic One","Arial Black",sans-serif', align = 'center') { g.font = `400 ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke) { g.lineWidth = size * .16; g.strokeStyle = stroke; g.strokeText(t, x, y); } g.fillStyle = fill; g.fillText(t, x, y); },
  glow(g, x, y, r, col, a = .5) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; },
  mountains(g, w, base, peaks, fill, snow) { g.beginPath(); g.moveTo(0, base); peaks.forEach(([x, y]) => g.lineTo(x * w, y)); g.lineTo(w, base); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 3; g.strokeStyle = OUTL; g.stroke();
    if (snow) peaks.forEach(([x, y], i) => { if (i && i < peaks.length - 1 && y < base - 30) { const X = x * w; g.beginPath(); g.moveTo(X, y); g.lineTo(X - 26, y + 34); g.lineTo(X - 8, y + 28); g.lineTo(X, y + 40); g.lineTo(X + 12, y + 26); g.lineTo(X + 28, y + 34); g.closePath(); g.fillStyle = snow; g.fill(); } }); },
  lantern(g, x, y, r, col, label) { g.strokeStyle = OUTL; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - r * 2.4); g.lineTo(x, y - r); g.stroke(); P2.glow(g, x, y, r * 3, col, .45);
    g.beginPath(); g.ellipse(x, y, r * .8, r, 0, 0, 6.283); g.fillStyle = col; g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = '#2a1410'; g.fillRect(x - r * .45, y - r * 1.05, r * .9, r * .2); g.fillRect(x - r * .45, y + r * .85, r * .9, r * .2);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(x, y, Math.abs(r * .8 * (1 - Math.abs(i) * .28)), r, 0, -1.3, 1.3); g.stroke(); } if (label) P2.text(g, label, x, y, r * .55, '#2a1410', null); },
  windows(g, x, y, w, h, cols, lit = .55, cw = 10, ch = 14) { for (let yy = y + 8; yy < y + h - ch; yy += ch + 8) for (let xx = x + 8; xx < x + w - cw; xx += cw + 7) { g.fillStyle = Math.random() < lit ? pick(cols) : 'rgba(0,0,0,.35)'; g.fillRect(xx, yy, cw, ch); } },
  neon(g, t, x, y, size, col, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.shadowColor = col; g.shadowBlur = size * .5; P2.text(g, t, 0, 0, size, '#fff', col, '"Dela Gothic One","Arial Black",sans-serif'); g.shadowBlur = 0; g.restore(); },
  floorPersp(g, L, top, cols, lines = '#00000040', grid = 14) { // a floor band seen at a low angle, with lines converging to the middle
    const h = L.h - top; P2.grad(g, 0, top, L.w, h, cols);
    g.strokeStyle = lines; g.lineWidth = 2; for (let i = -grid; i <= grid; i++) { g.beginPath(); g.moveTo(L.cx + i * L.u * .9, top); g.lineTo(L.cx + i * L.u * 2.6, L.h); g.stroke(); }
    for (let k = 1; k < 6; k++) { const y = top + h * Math.pow(k / 6, 1.6); g.beginPath(); g.moveTo(0, y); g.lineTo(L.w, y); g.stroke(); }
    g.fillStyle = OUTL; g.fillRect(0, top - 2, L.w, 4);
  },
  pine(g, x, y, s, col, snow) { for (let i = 0; i < 4; i++) { const w = s * (1 - i * .2), yy = y - i * s * .45; P2.poly(g, [[x - w, yy], [x + w, yy], [x, yy - s * .8]], col, 3); if (snow) P2.poly(g, [[x - w * .45, yy - s * .45], [x + w * .45, yy - s * .45], [x, yy - s * .8]], snow, 0); } g.fillStyle = '#4a2a18'; g.fillRect(x - s * .1, y, s * .2, s * .35); },
  blossom(g, x, y, s) { g.strokeStyle = '#3a1a14'; g.lineCap = 'round'; g.lineWidth = s * .12; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - s * .1, y - s * .8, x + s * .2, y - s * 1.3); g.stroke(); g.lineWidth = s * .05; g.beginPath(); g.moveTo(x, y - s * .7); g.lineTo(x - s * .6, y - s * 1.1); g.moveTo(x + s * .1, y - s); g.lineTo(x + s * .7, y - s * 1.4); g.stroke();
    for (let i = 0; i < 22; i++) { const a = rnd(0, 6.28), r = rnd(0, s * .7); P2.circ(g, x + Math.cos(a) * r + s * .05, y - s * 1.25 + Math.sin(a) * r * .6, rnd(s * .12, s * .22), pick(['#ffb7d5', '#ffd1e3', '#ff8ac0']), 0); } },
  shoji(g, x, y, w, h, paper = '#f3ead6', frame = '#4a2e1a', glow = true) { P2.box(g, x, y, w, h, paper, 4, frame); if (glow) P2.glow(g, x + w / 2, y + h / 2, Math.max(w, h) * .7, 'rgba(255,220,150,1)', .35); g.strokeStyle = frame; g.lineWidth = 3; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(x + w * i / 3, y); g.lineTo(x + w * i / 3, y + h); g.stroke(); } for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x, y + h * i / 4); g.lineTo(x + w, y + h * i / 4); g.stroke(); } },
  banner(g, x, y, w, h, bg, word, fg = '#15101c') { P2.box(g, x, y, w, h, bg, 4); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + w * .7, y, w * .3, h); P2.box(g, x - 6, y - 10, w + 12, 12, '#3a2414', 3); g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(Math.PI / 2); P2.text(g, word, 0, 0, Math.min(w * .62, h / word.length * 1.5), fg, null, '"Mochiy Pop One","Arial Rounded MT Bold",sans-serif'); g.restore(); },
  torii(g, x, y, s, col) { P2.box(g, x - s * .8, y - s * 1.6, s * .14, s * 1.6, col); P2.box(g, x + s * .66, y - s * 1.6, s * .14, s * 1.6, col); P2.poly(g, [[x - s * 1.15, y - s * 1.62], [x + s * 1.15, y - s * 1.62], [x + s * 1.05, y - s * 1.8], [x - s * 1.05, y - s * 1.8]], '#1a0a0a'); P2.box(g, x - s, y - s * 1.45, s * 2, s * .12, col); },
};
// ---------- the places ----------
// each returns { layers: [{ d: depth 0..1, paint(g, L) }], amb, breath, anim(g, t, L) }
const SCENES2D = {
  classic: () => ({ amb: 'dust', layers: [
    { d: .15, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#2a1a10', '#4a2e1a', '#2b1b10']); for (let x = 0; x < L.w; x += L.u * 1.2) P2.box(g, x, 0, L.u * 1.2, L.gy, x / L.u % 2.4 < 1.2 ? '#5a3a22' : '#4e321e', 2);
      for (let i = -3; i <= 3; i++) P2.shoji(g, L.cx + i * L.u * 2.3 - L.u * .9, L.hz - L.u * 2.6, L.u * 1.8, L.u * 2.2); } },
    { d: .45, paint(g, L) { const top = L.hz - L.u * 3.4; P2.box(g, 0, top - 30, L.w, 40, '#3a2414', 4); for (let i = -4; i <= 4; i++) P2.box(g, L.cx + i * L.u * 2.3 - 18, top, 36, L.gy - top, '#6a4428', 4);
      P2.banner(g, L.cx - L.u * .5, top + 30, L.u * 1, L.u * 2.4, '#f3ead6', 'FIGHT', '#b3121f');
      for (const s of [-1, 1]) { const x = L.cx + s * L.u * 3.4; for (let k = 0; k < 4; k++) { g.save(); g.translate(x + k * 14 - 20, L.hz + 10); g.rotate(-.12); P2.box(g, -4, -L.u * 1.9, 8, L.u * 1.9, '#c8a060', 2); g.restore(); } P2.box(g, x - 40, L.hz - 6, 90, 16, '#3a2414', 3); }
      P2.circ(g, L.cx + L.u * 5, L.hz - L.u * .45, L.u * .5, '#b3121f'); P2.box(g, L.cx + L.u * 4.5, L.hz - L.u * .5, L.u, L.u * .5, '#8a2a12', 3); P2.circ(g, L.cx + L.u * 5, L.hz - L.u * .95, L.u * .45, '#f3ead6'); } },
    { d: .8, paint(g, L) { for (const s of [-1, 1]) for (const k of [3.9, 6.4]) P2.lantern(g, L.cx + s * L.u * k, L.u * .9, L.u * .32, '#ff9a3a', 'EFC'); } },
    { d: 1, paint(g, L) { P2.floorPersp(g, L, L.hz, ['#b8a868', '#d8c88a', '#8a7a48'], 'rgba(40,30,10,.45)', 10); g.strokeStyle = '#b3121f'; g.lineWidth = 6; g.beginPath(); g.moveTo(L.cx - L.u * 4.6, L.gy + L.u * .35); g.lineTo(L.cx + L.u * 4.6, L.gy + L.u * .35); g.stroke(); } },
  ] }),
  fire: () => ({ amb: 'ember', layers: [
    { d: .08, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#2a0806', '#8e1c14', '#ff6a1a', '#ffb04a']); P2.glow(g, L.cx + L.u * 2, L.hz - L.u * 1.5, L.u * 4, 'rgba(255,200,80,1)', .5);
      P2.mountains(g, L.w, L.hz, [[0, L.hz - 40], [.18, L.hz - L.u * 2.2], [.3, L.hz - L.u * 1.2], [.46, L.hz - L.u * 3.4], [.5, L.hz - L.u * 3.3], [.56, L.hz - L.u * 2.1], [.74, L.hz - L.u * 2.8], [.9, L.hz - L.u * 1.4], [1, L.hz - 50]], '#3a0e08');
      g.strokeStyle = '#ff7a1a'; g.lineWidth = 5; g.beginPath(); g.moveTo(L.w * .48, L.hz - L.u * 3.3); g.quadraticCurveTo(L.w * .5, L.hz - L.u * 2, L.w * .47, L.hz - L.u * .6); g.stroke(); } },
    { d: .45, paint(g, L) { const top = L.hz - L.u * 3.2; for (let i = -4; i <= 4; i++) { const x = L.cx + i * L.u * 2.6; P2.box(g, x - 26, top, 52, L.gy - top, '#2a1410', 4); g.strokeStyle = '#ff6a10'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 10, top + 30); g.lineTo(x + 6, top + 80); g.lineTo(x - 4, top + 120); g.stroke(); }
      P2.poly(g, [[0, top], [L.w, top], [L.w, top - 40], [0, top - 40]], '#1a0806', 4); P2.banner(g, L.cx - L.u * .5, top + 20, L.u, L.u * 2.4, '#1a0806', 'FIRE', '#ff7a1a');
      for (const s of [-1, 1]) { const x = L.cx + s * L.u * 3.2; P2.poly(g, [[x - 34, L.hz], [x + 34, L.hz], [x + 22, L.hz - 60], [x - 22, L.hz - 60]], '#3a3a40'); P2.box(g, x - 40, L.hz - 74, 80, 16, '#5a5a64', 3); } } },
    { d: .85, paint(g, L) { for (const s of [-1, 1]) { const x = L.cx + s * L.u * 5.4; P2.box(g, x - 34, 0, 68, L.gy + 10, '#160a08', 5); g.strokeStyle = '#ff4a00'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 12, 40); g.lineTo(x + 8, 140); g.lineTo(x - 6, 240); g.stroke(); } } },
    { d: 1, paint(g, L) { P2.floorPersp(g, L, L.hz, ['#3a1a12', '#2a120c', '#160806'], 'rgba(255,100,20,.35)', 10); g.strokeStyle = '#ff6a10'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { let x = rnd(0, L.w), y = rnd(L.hz + 10, L.h); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rnd(-30, 30); y += rnd(-6, 10); g.lineTo(x, y); } g.stroke(); } } },
  ], anim(g, t, L) { for (const s of [-1, 1]) { const x = L.cx + s * L.u * 3.2, y = L.hz - 74; for (let i = 0; i < 5; i++) { const h = 40 + Math.sin(t * 9 + i * 1.7 + s) * 14; g.beginPath(); g.moveTo(x - 26 + i * 13, y); g.quadraticCurveTo(x - 30 + i * 13, y - h * .6, x - 20 + i * 13 + Math.sin(t * 7 + i) * 6, y - h); g.quadraticCurveTo(x - 12 + i * 13, y - h * .5, x - 14 + i * 13, y); g.fillStyle = i % 2 ? '#ffb030' : '#ff6a10'; g.fill(); } } } }),
  water: () => ({ amb: 'bubble', layers: [
    { d: .08, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#0a1e3a', '#1a5a8e', '#7fc4ef']); P2.circ(g, L.cx - L.u * 2.5, L.hz - L.u * 3, L.u * .9, '#f4efe2'); P2.glow(g, L.cx - L.u * 2.5, L.hz - L.u * 3, L.u * 2.4, 'rgba(220,240,255,1)', .35);
      g.fillStyle = '#123e6e'; g.fillRect(0, L.hz - L.u * .9, L.w, L.u); for (let x = 0; x < L.w; x += 60) { g.strokeStyle = '#cfe9ff'; g.lineWidth = 3; g.beginPath(); g.arc(x, L.hz - L.u * .9, 22, Math.PI, Math.PI * 1.9); g.stroke(); }
      const wx = L.cx + L.u * 3; P2.poly(g, [[wx - L.u * 2, L.hz - L.u * .2], [wx - L.u * 1.4, L.hz - L.u * 2.6], [wx, L.hz - L.u * 3.4], [wx + L.u * 1.2, L.hz - L.u * 2.8], [wx + L.u * .6, L.hz - L.u * 2.5], [wx + L.u * .1, L.hz - L.u * 2.7], [wx - L.u * .3, L.hz - L.u * 1.6], [wx + L.u * .6, L.hz - L.u * .2]], '#2f6a9e');
      for (let i = 0; i < 6; i++) P2.circ(g, wx - L.u * .2 + i * L.u * .25, L.hz - L.u * 3.25 + Math.sin(i) * 8, 9, '#ffffff', 0); } },
    { d: .45, paint(g, L) { const top = L.hz - L.u * 3; P2.poly(g, [[0, top], [L.w, top], [L.w, top - 30], [0, top - 30]], '#0d3557', 4); for (let i = -4; i <= 4; i++) P2.box(g, L.cx + i * L.u * 2.4 - 16, top, 32, L.gy - top, '#5a3a22', 4);
      for (let i = -3; i <= 3; i += 2) P2.shoji(g, L.cx + i * L.u * 2.4 - L.u * .8, L.hz - L.u * 2.4, L.u * 1.6, L.u * 2, '#cfe9ff', '#0d3557', false); P2.banner(g, L.cx - L.u * .5, top + 20, L.u, L.u * 2.4, '#cfe9ff', 'WATER', '#0d3557');
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const x = L.cx + s * L.u * (4.4 + k * .25); P2.box(g, x, L.hz - L.u * (2.4 + k % 2 * .4), 10, L.u * (2.4 + k % 2 * .4), '#4a8a3a', 2); } } },
    { d: .85, paint(g, L) { for (const s of [-1, 1]) P2.lantern(g, L.cx + s * L.u * 5, L.u * .8, L.u * .3, '#9fdcff'); } },
    { d: 1, paint(g, L) { P2.floorPersp(g, L, L.hz, ['#8a6a48', '#a8845a', '#5a3e26'], 'rgba(30,15,5,.5)', 12); g.fillStyle = 'rgba(160,220,255,.25)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(rnd(0, L.w), rnd(L.hz + 20, L.h), rnd(30, 90), rnd(4, 10), 0, 0, 6.283); g.fill(); } } },
  ], anim(g, t, L) { const x = L.cx - L.u * 5.6, top = L.hz - L.u * 2.8; g.fillStyle = '#6ac8ff'; g.fillRect(x, top, L.u * .7, L.u * 2.8); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const y = top + ((t * 160 + i * 47) % (L.u * 2.8)); g.beginPath(); g.moveTo(x + 6 + i * 6 % (L.u * .6), y); g.lineTo(x + 6 + i * 6 % (L.u * .6), y + 26); g.stroke(); } g.strokeStyle = OUTL; g.lineWidth = 3; g.strokeRect(x, top, L.u * .7, L.u * 2.8); } }),
  snow: () => ({ amb: 'snow', breath: true, layers: [
    { d: .08, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#6f8cb4', '#c9d6e4', '#f1efe8']); P2.circ(g, L.cx + L.u * 3, L.hz - L.u * 3.6, L.u * .55, '#fbfbf7', 2);
      P2.mountains(g, L.w, L.hz, [[0, L.hz - 50], [.16, L.hz - L.u * 2.6], [.3, L.hz - L.u * 1.5], [.44, L.hz - L.u * 3.2], [.6, L.hz - L.u * 1.8], [.78, L.hz - L.u * 2.9], [1, L.hz - 60]], '#6f8cb4', '#fbfbf7'); } },
    { d: .4, paint(g, L) { for (let i = 0; i < 9; i++) P2.pine(g, L.cx + (i - 4) * L.u * 1.7 + rnd(-20, 20), L.hz, L.u * rnd(.7, 1), '#2a4a3a', '#ffffff');
      const top = L.hz - L.u * 2.6; P2.poly(g, [[L.cx - L.u * 2.6, top], [L.cx + L.u * 2.6, top], [L.cx + L.u * 3.2, top + 40], [L.cx - L.u * 3.2, top + 40]], '#33476b'); P2.poly(g, [[L.cx - L.u * 2.7, top - 10], [L.cx + L.u * 2.7, top - 10], [L.cx + L.u * 2.6, top + 6], [L.cx - L.u * 2.6, top + 6]], '#ffffff');
      P2.box(g, L.cx - L.u * 2.4, top + 40, L.u * 4.8, L.hz - top - 40, '#c9d6e4', 4); for (let i = -1; i <= 1; i++) P2.shoji(g, L.cx + i * L.u * 1.5 - L.u * .6, top + 60, L.u * 1.2, L.hz - top - 70, '#f4faff', '#5b7c99'); P2.banner(g, L.cx - L.u * 3.4, top + 30, L.u * .7, L.u * 1.8, '#f4faff', 'SNOW', '#33476b'); } },
    { d: .85, paint(g, L) { g.fillStyle = '#e6f6ff'; for (let x = 0; x < L.w; x += 26) { const h = rnd(20, 70); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 18, 0); g.lineTo(x + 9, h); g.closePath(); g.fill(); g.strokeStyle = '#7fb0cf'; g.lineWidth = 2; g.stroke(); }
      for (const s of [-1, 1]) { const x = L.cx + s * L.u * 4.6; P2.box(g, x - 18, L.gy - L.u * 1.1, 36, L.u * 1.1, '#8a96a8', 3); P2.poly(g, [[x - 44, L.gy - L.u * 1.1], [x + 44, L.gy - L.u * 1.1], [x + 20, L.gy - L.u * 1.45], [x - 20, L.gy - L.u * 1.45]], '#8a96a8'); P2.box(g, x - 14, L.gy - L.u * .95, 28, 22, '#ffe6a0', 3); } } },
    { d: 1, paint(g, L) { P2.floorPersp(g, L, L.hz, ['#f4faff', '#dde8f5', '#b8c8dc'], 'rgba(90,120,160,.3)', 10); g.fillStyle = 'rgba(150,200,240,.45)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(rnd(0, L.w), rnd(L.hz + 20, L.h), rnd(40, 110), rnd(5, 12), 0, 0, 6.283); g.fill(); } } },
  ] }),
  sensei: () => ({ amb: 'petal', layers: [
    { d: .06, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#0e0620', '#3a1840', '#7a2a5a']); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.3, 1)})`; g.fillRect(rnd(0, L.w), rnd(0, L.hz - 40), 2, 2); } P2.circ(g, L.cx, L.hz - L.u * 3.2, L.u * 1.4, '#fff0c8', 0); P2.glow(g, L.cx, L.hz - L.u * 3.2, L.u * 3, 'rgba(255,220,160,1)', .4);
      const px = L.cx + L.u * 3.5; for (let k = 0; k < 4; k++) { const w = L.u * (1.4 - k * .25), y = L.hz - L.u * (.3 + k * .75); P2.poly(g, [[px - w, y], [px + w, y], [px + w * .6, y - L.u * .35], [px - w * .6, y - L.u * .35]], '#1a0a1a', 3); P2.box(g, px - w * .5, y - 2, w, L.u * .4, '#2a1020', 2); } } },
    { d: .4, paint(g, L) { P2.torii(g, L.cx, L.hz, L.u * 2, '#c0141e'); for (const s of [-1, 1]) P2.blossom(g, L.cx + s * L.u * 3.4, L.hz, L.u * 1.6); } },
    { d: .85, paint(g, L) { for (const s of [-1, 1]) { P2.lantern(g, L.cx + s * L.u * 4.6, L.u * .9, L.u * .34, '#ff5a6a', 'EFC'); P2.blossom(g, L.cx + s * L.u * 6.4, L.gy + 10, L.u * 2); } } },
    { d: 1, paint(g, L) { P2.floorPersp(g, L, L.hz, ['#7a2a3a', '#a03a4a', '#4a1020'], 'rgba(255,200,120,.35)', 10); g.strokeStyle = '#ffcf4a'; g.lineWidth = 5; g.strokeRect(L.cx - L.u * 4.4, L.hz + 14, L.u * 8.8, L.h - L.hz - 6); } },
  ] }),
  alley: () => ({ amb: 'rain', layers: [
    { d: .1, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#05040e', '#1a1040', '#3a1a5a']); for (let i = 0; i < 16; i++) { const w = rnd(60, 140), h = rnd(L.u * 2, L.u * 4.5), x = i * L.w / 16; P2.box(g, x, L.hz - h, w, h, '#120c24', 2); P2.windows(g, x, L.hz - h, w, h, ['#ffd76a', '#ff9ad0', '#7ffcff'], .35, 7, 9); } } },
    { d: .45, paint(g, L) { const sides = [[-1, '#2a1a3a'], [1, '#1e1a34']]; for (const [s, c] of sides) { const x = s < 0 ? 0 : L.w - L.w * .34; P2.box(g, x, 0, L.w * .34, L.gy, c, 4); P2.windows(g, x, L.u * .4, L.w * .34, L.hz - L.u * 1.4, ['#ffd76a', '#fff4c4'], .4, 14, 18); }
      g.strokeStyle = '#0a0812'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(L.w * .3, L.u * (.4 + i * .3)); g.quadraticCurveTo(L.cx, L.u * (1 + i * .3), L.w * .7, L.u * (.3 + i * .35)); g.stroke(); }
      P2.box(g, L.cx + L.u * 2.4, L.hz - L.u * 1.9, L.u * .9, L.u * 1.9, '#d8202a', 4); P2.box(g, L.cx + L.u * 2.5, L.hz - L.u * 1.75, L.u * .7, L.u * 1.1, '#e8f4ff', 3); P2.box(g, L.cx + L.u * 3.4, L.hz - L.u * 1.9, L.u * .9, L.u * 1.9, '#1a6aff', 4); P2.box(g, L.cx + L.u * 3.5, L.hz - L.u * 1.75, L.u * .7, L.u * 1.1, '#e8f4ff', 3); } },
    { d: .85, paint(g, L) { P2.box(g, 0, L.hz - L.u * .4, L.u * 1.4, L.u * .7, '#2a3a2a', 3); P2.box(g, L.w - L.u * 1.6, L.hz - L.u * .6, L.u * 1.2, L.u * .9, '#3a3a44', 3); } },
    { d: 1, paint(g, L) { P2.floorPersp(g, L, L.hz, ['#1a1426', '#2a2236', '#0e0a16'], 'rgba(255,255,255,.08)', 10); for (const [c, x] of [['#ff2d8f', .3], ['#7ffcff', .55], ['#ffe600', .72]]) { g.fillStyle = c; g.globalAlpha = .25; g.fillRect(L.w * x - 30, L.hz + 10, 60, L.h - L.hz); g.globalAlpha = 1; } } },
  ], anim(g, t, L) { const fl = Math.sin(t * 23) > -.85 ? 1 : .3; g.globalAlpha = fl; P2.neon(g, 'NOODLES', L.cx - L.w * .2, L.u * .9, L.u * .32, '#ff2d8f', -.05); g.globalAlpha = 1; P2.neon(g, 'KARAOKE', L.cx + L.w * .22, L.u * 1.2, L.u * .28, '#7ffcff', .04); P2.neon(g, '24H', L.cx + L.w * .2, L.u * 2.0, L.u * .3, '#ffe600'); P2.neon(g, 'ARCADE', L.cx - L.w * .22, L.u * 2.1, L.u * .26, '#8aff3a'); } }),
  rooftop: () => ({ amb: 'dust', layers: [
    { d: .05, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#0a0620', '#2a1050', '#ff5a8a', '#ffb04a']); P2.circ(g, L.cx - L.u * 3, L.u * 1.2, L.u * .6, '#fff4e0', 0); for (let i = 0; i < 26; i++) { const w = rnd(50, 120), h = rnd(L.u * 1.5, L.u * 4.5), x = i * L.w / 26; P2.box(g, x, L.hz - h, w, h, '#1a0e2e', 2); P2.windows(g, x, L.hz - h, w, h, ['#ffd76a', '#ff9ad0', '#7ffcff', '#fff4c4'], .5, 6, 8); }
      P2.box(g, L.cx + L.u * 1.2, L.hz - L.u * 5.4, 30, L.u * 5.4, '#2a1a3a', 2); P2.poly(g, [[L.cx + L.u * 1.2, L.hz - L.u * 5.4], [L.cx + L.u * 1.2 + 30, L.hz - L.u * 5.4], [L.cx + L.u * 1.2 + 15, L.hz - L.u * 6.4]], '#ff2d8f', 2); } },
    { d: .5, paint(g, L) { g.strokeStyle = '#3a3a4a'; g.lineWidth = 3; for (let x = 0; x < L.w; x += 22) { g.beginPath(); g.moveTo(x, L.hz - L.u * 1.2); g.lineTo(x + 22, L.hz); g.moveTo(x + 22, L.hz - L.u * 1.2); g.lineTo(x, L.hz); g.stroke(); } P2.box(g, 0, L.hz - L.u * 1.25, L.w, 8, '#4a4a5a', 3);
      const tx = L.cx - L.u * 4; P2.box(g, tx - L.u * .7, L.hz - L.u * 2.8, L.u * 1.4, L.u * 1.3, '#8a5a32', 4); P2.poly(g, [[tx - L.u * .8, L.hz - L.u * 2.8], [tx + L.u * .8, L.hz - L.u * 2.8], [tx, L.hz - L.u * 3.3]], '#5a3a22'); for (const k of [-.5, .5]) P2.box(g, tx + k * L.u - 6, L.hz - L.u * 1.5, 12, L.u * 1.5, '#3a3a44', 3);
      P2.box(g, L.cx + L.u * 3.8, L.hz - L.u * .9, L.u * 1.3, L.u * .9, '#9aa0ae', 4); P2.circ(g, L.cx + L.u * 4.45, L.hz - L.u * .45, L.u * .3, '#5a5a64', 3); } },
    { d: 1, paint(g, L) { P2.floorPersp(g, L, L.hz, ['#4a4658', '#5a5668', '#2a2636'], 'rgba(0,0,0,.25)', 10); g.strokeStyle = '#ffe600'; g.lineWidth = 8; g.beginPath(); g.ellipse(L.cx, L.gy + L.u * .3, L.u * 2.2, L.u * .5, 0, 0, 6.283); g.stroke(); P2.text(g, 'H', L.cx, L.gy + L.u * .3, L.u * .6, '#ffe600', null); } },
  ] }),
  garage: () => ({ amb: 'dust', layers: [
    { d: .1, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#1a1c22', '#2e3038', '#3a3c44']); for (let y = 0; y < L.hz; y += 40) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, L.w, 2); } P2.text(g, 'B2', L.cx, L.hz - L.u * 2.4, L.u * 1.4, '#ffe600', OUTL); P2.text(g, 'EXIT →', L.cx + L.u * 3, L.hz - L.u * 2.6, L.u * .32, '#2fbf71', OUTL); } },
    { d: .45, paint(g, L) { for (let i = -4; i <= 4; i++) { const x = L.cx + i * L.u * 2.6; P2.box(g, x - 30, 0, 60, L.gy, '#8a8c94', 4); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#15101c' : '#ffd23a'; g.fillRect(x - 30, L.hz - L.u * .9 + k * 14, 60, 14); } }
      const car = (x, c) => { P2.poly(g, [[x - L.u * 1.3, L.hz - 10], [x - L.u * 1.3, L.hz - L.u * .55], [x - L.u * .7, L.hz - L.u * .6], [x - L.u * .4, L.hz - L.u * 1], [x + L.u * .6, L.hz - L.u * 1], [x + L.u * .9, L.hz - L.u * .6], [x + L.u * 1.3, L.hz - L.u * .5], [x + L.u * 1.3, L.hz - 10]], c); P2.poly(g, [[x - L.u * .3, L.hz - L.u * .62], [x - L.u * .15, L.hz - L.u * .9], [x + L.u * .5, L.hz - L.u * .9], [x + L.u * .7, L.hz - L.u * .62]], '#7fc4ef', 2); for (const k of [-.75, .75]) P2.circ(g, x + k * L.u, L.hz - 10, L.u * .24, '#121214'); };
      car(L.cx - L.u * 3.9, '#d8202a'); car(L.cx + L.u * 3.9, '#e8e8f0'); } },
    { d: .8, paint(g, L) { for (let i = -3; i <= 3; i++) { P2.box(g, L.cx + i * L.u * 2.8 - L.u * .8, L.u * .2, L.u * 1.6, 14, '#f4fbff', 3); P2.glow(g, L.cx + i * L.u * 2.8, L.u * .3, L.u * 1.2, 'rgba(220,245,255,1)', .3); } } },
    { d: 1, paint(g, L) { P2.floorPersp(g, L, L.hz, ['#5a5c64', '#6a6c74', '#3a3c44'], 'rgba(0,0,0,.2)', 8); g.strokeStyle = '#f4f4f0'; g.lineWidth = 6; for (let i = -6; i <= 6; i += 2) { g.beginPath(); g.moveTo(L.cx + i * L.u * 1.1, L.hz + 10); g.lineTo(L.cx + i * L.u * 1.6, L.h); g.stroke(); } } },
  ] }),
  code: () => ({ amb: 'magic', layers: [
    { d: .05, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#000805', '#02180c', '#052a14']); } },
    { d: .5, paint(g, L) { for (let i = 0; i < 12; i++) { const x = rnd(0, L.w), y = rnd(L.u * .5, L.hz - L.u), s = rnd(20, 60); g.save(); g.translate(x, y); g.rotate(rnd(0, 1)); g.strokeStyle = '#2dff8a'; g.lineWidth = 2; g.strokeRect(-s / 2, -s / 2, s, s); g.strokeRect(-s / 2 + 8, -s / 2 - 8, s, s); g.restore(); } } },
    { d: 1, paint(g, L) { g.fillStyle = '#010a04'; g.fillRect(0, L.hz, L.w, L.h - L.hz); g.strokeStyle = '#2dff8a'; g.lineWidth = 2; g.shadowColor = '#2dff8a'; g.shadowBlur = 8; for (let i = -20; i <= 20; i++) { g.beginPath(); g.moveTo(L.cx + i * L.u * .8, L.hz); g.lineTo(L.cx + i * L.u * 2.4, L.h); g.stroke(); } for (let k = 0; k < 7; k++) { const y = L.hz + (L.h - L.hz) * Math.pow(k / 7, 1.7); g.beginPath(); g.moveTo(0, y); g.lineTo(L.w, y); g.stroke(); } g.shadowBlur = 0; } },
  ], anim(g, t, L) { g.font = `700 ${Math.round(L.u * .2)}px monospace`; g.textAlign = 'center'; const cols = Math.floor(L.w / (L.u * .26));
    for (let i = 0; i < cols; i++) { const sp = 60 + (i * 37 % 90), y0 = (t * sp + i * 97) % (L.hz + 200) - 100; for (let k = 0; k < 8; k++) { g.fillStyle = k === 0 ? '#d8ffe8' : `rgba(45,255,138,${.8 - k * .1})`; g.fillText(String.fromCharCode(48 + ((i * 7 + k * 13 + Math.floor(t * 8)) % 42)), i * L.u * .26 + 10, y0 - k * L.u * .22); } } } }),
  punk: () => ({ amb: 'dust', layers: [
    { d: .1, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#1a0a0e', '#3a1418', '#2a0e12']); for (let y = 0; y < L.hz; y += 22) for (let x = (y / 22 % 2) * 22; x < L.w; x += 44) P2.box(g, x, y, 42, 20, pick(['#5a1e1e', '#6a2422', '#4e1a1a']), 1, '#1a0a0a');
      P2.text(g, 'RIOT', L.cx - L.u * 3.2, L.hz - L.u * 2.4, L.u * .9, '#8aff3a', OUTL, '"Mochiy Pop One",sans-serif'); P2.text(g, 'NO RULES', L.cx + L.u * 3, L.hz - L.u * 3, L.u * .55, '#ff2d8f', OUTL, '"Mochiy Pop One",sans-serif'); P2.text(g, 'EFC', L.cx + L.u * .2, L.hz - L.u * 1.6, L.u * .7, '#ffe600', OUTL); } },
    { d: .45, paint(g, L) { for (let i = 0; i < 8; i++) { const x = L.w * (.1 + i * .11), y = L.u * rnd(1.2, 2.4); g.save(); g.translate(x, y); g.rotate(rnd(-.15, .15)); P2.box(g, -L.u * .35, -L.u * .5, L.u * .7, L.u, pick(['#ffe600', '#f4f4f0', '#ff2d8f', '#7ffcff']), 3); P2.text(g, pick(['LIVE', 'TONITE', 'EFC', 'GIG']), 0, -L.u * .2, L.u * .18, OUTL, null); P2.circ(g, 0, L.u * .15, L.u * .18, OUTL, 0); g.restore(); }
      for (const s of [-1, 1]) { const x = L.cx + s * L.u * 4.4; for (let k = 0; k < 2; k++) { P2.box(g, x - L.u * .55, L.hz - L.u * (1 + k), L.u * 1.1, L.u, '#1a1a1e', 4); P2.circ(g, x, L.hz - L.u * (.5 + k), L.u * .34, '#3a3a44', 3); P2.circ(g, x, L.hz - L.u * (.5 + k), L.u * .12, '#15101c', 2); } } } },
    { d: 1, paint(g, L) { const top = L.hz; for (let y = top, r = 0; y < L.h; r++) { const h = 14 + r * 6; for (let x = -(r % 2) * 40, k = 0; x < L.w; x += 40, k++) { g.fillStyle = (k + r) % 2 ? '#f4f4f0' : '#15101c'; g.fillRect(x, y, 40, h); } y += h; } g.fillStyle = OUTL; g.fillRect(0, top - 2, L.w, 4); } },
  ], anim(g, t, L) { for (let i = 0; i < 3; i++) { const x = L.cx + (i - 1) * L.u * 3, a = Math.sin(t * 1.3 + i * 2) * .5; g.save(); g.translate(x, 0); g.rotate(a); g.globalAlpha = .18; g.fillStyle = ['#ff2d8f', '#7ffcff', '#ffe600'][i]; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.lineTo(L.u * 1.4, L.gy); g.lineTo(-L.u * 1.4, L.gy); g.fill(); g.restore(); } g.globalAlpha = 1; } }),
  // the hub: a cozy fight-gym lobby seen from the side; spots are laid out along the wall (positions come from LOBBY_SPOTS)
  lobby: () => ({ amb: 'dust', wide: 1, layers: [
    { d: .2, paint(g, L) { P2.grad(g, 0, 0, L.w, L.h, ['#1a1030', '#3a2050', '#ff8a5a']); for (let i = 0; i < 30; i++) { const w = rnd(40, 110), h = rnd(L.u * 1.2, L.u * 3), x = i * L.w / 30; P2.box(g, x, L.hz - h, w, h, '#2a1838', 2); P2.windows(g, x, L.hz - h, w, h, ['#ffd76a', '#ff9ad0'], .45, 6, 8); } } },
    { d: 1, paint(g, L) { // the wall with big windows, doors and furniture, at world scale
      const top = L.hz - L.u * 3.8, X = x => L.cx + x * L.u;
      g.fillStyle = '#6a4a34'; g.fillRect(0, 0, L.w, L.hz); for (let x = 0; x < L.w; x += L.u * .6) { g.fillStyle = (x / (L.u * .6)) % 2 < 1 ? '#7a5638' : '#6e4e34'; g.fillRect(x, top, L.u * .6, L.hz - top); }
      for (let wx = -9; wx <= 9; wx += 3.6) { g.clearRect(X(wx) - L.u * .9, L.u * .35, L.u * 1.8, top - L.u * .55); P2.box(g, X(wx) - L.u * .9, L.u * .35, L.u * 1.8, top - L.u * .55, 'rgba(0,0,0,0)', 5, '#3a2414'); g.strokeStyle = '#3a2414'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(wx), L.u * .35); g.lineTo(X(wx), top - L.u * .2); g.stroke(); }
      P2.box(g, 0, top - 18, L.w, 22, '#3a2414', 3); P2.box(g, 0, L.hz - 18, L.w, 18, '#3a2414', 3);
      for (const s of LOBBY_SPOTS) { const x = X(s.x), c = css(s.col);
        if (s.door) { P2.box(g, x - L.u * .7, L.hz - L.u * 2.3, L.u * 1.4, L.u * 2.3, '#2a1410', 5); for (let k = 0; k < 4; k++) P2.box(g, x - L.u * .66 + k * L.u * .33, L.hz - L.u * 2.2, L.u * .32, L.u * 2.2 - 4, k % 2 ? c : hot(s.col, .8), 2); P2.box(g, x - L.u * .8, L.hz - L.u * 2.65, L.u * 1.6, L.u * .38, '#15101c', 3); P2.text(g, s.kj, x, L.hz - L.u * 2.46, L.u * .22, c, null); }
        else if (s.id === 'shop') { P2.box(g, x - L.u * 1, L.hz - L.u * .95, L.u * 2, L.u * .95, '#a8784a', 4); P2.box(g, x - L.u * 1.1, L.hz - L.u * 1.05, L.u * 2.2, 14, '#5a3a22', 3); P2.box(g, x - L.u * .8, L.hz - L.u * 2.6, L.u * 1.6, L.u * .5, '#ffe600', 4); P2.text(g, 'SHOP', x, L.hz - L.u * 2.35, L.u * .26, OUTL, null); for (let k = 0; k < 4; k++) P2.box(g, x - L.u * .8 + k * L.u * .42, L.hz - L.u * 1.55, L.u * .32, L.u * .44, pick(['#ff2d8f', '#7ffcff', '#ffd23a', '#2fbf71']), 2); }
        else if (s.id === 'locker') { for (let k = 0; k < 3; k++) { P2.box(g, x - L.u * .9 + k * L.u * .6, L.hz - L.u * 2.2, L.u * .58, L.u * 2.2, '#3a6aa8', 3); for (let v = 0; v < 3; v++) g.fillRect(x - L.u * .8 + k * L.u * .6, L.hz - L.u * 2.05 + v * 8, L.u * .3, 3); } P2.box(g, x + L.u * .95, L.hz - L.u * 2, L.u * .6, L.u * 1.4, '#cfe9ff', 4); }
        else if (s.id === 'cards') { P2.box(g, x - L.u * .9, L.hz - L.u * .75, L.u * 1.8, 14, '#2a6a3a', 3); for (const k of [-.75, .75]) P2.box(g, x + k * L.u - 5, L.hz - L.u * .7, 10, L.u * .7, '#3a2414', 2); for (let k = 0; k < 5; k++) P2.box(g, x - L.u * .5 + k * L.u * .22, L.hz - L.u * .88, L.u * .16, L.u * .12, '#f3ead6', 1); }
        else if (s.id === 'trophy') { P2.box(g, x - L.u * .9, L.hz - L.u * 2.4, L.u * 1.8, L.u * 2.4, '#4a2a18', 4); for (let r = 0; r < 3; r++) { P2.box(g, x - L.u * .85, L.hz - L.u * (.8 + r * .75), L.u * 1.7, 8, '#2a1408', 2); for (let k = 0; k < 3; k++) { const tx = x - L.u * .5 + k * L.u * .5, ty = L.hz - L.u * (.8 + r * .75); P2.poly(g, [[tx - 10, ty], [tx + 10, ty], [tx + 5, ty - 12], [tx + 12, ty - 28], [tx - 12, ty - 28], [tx - 5, ty - 12]], '#ffd23a', 2); } } }
        else if (s.id === 'board') { P2.box(g, x - L.u * .9, L.hz - L.u * 2.5, L.u * 1.8, L.u * 1.3, '#b8844a', 5); for (let k = 0; k < 5; k++) { g.save(); g.translate(x - L.u * .6 + (k % 3) * L.u * .55, L.hz - L.u * (2.25 - Math.floor(k / 3) * .55)); g.rotate(rnd(-.15, .15)); P2.box(g, -L.u * .2, -L.u * .16, L.u * .4, L.u * .4, pick(['#f4f4f0', '#ffe600', '#ff9ad0']), 2); P2.circ(g, 0, -L.u * .14, 4, '#d8202a', 1); g.restore(); } } }
      P2.text(g, 'ELEMENT FIGHT CLUB', L.cx, top - L.u * .55, L.u * .36, '#ffe600', OUTL); } },
    { d: 1, paint(g, L) { P2.floorPersp(g, L, L.hz, ['#a8784a', '#c8945a', '#7a5432'], 'rgba(40,20,5,.4)', 24); g.fillStyle = 'rgba(180,30,40,.55)'; g.fillRect(L.cx - L.u * 1.6, L.gy - L.u * .15, L.u * 3.2, L.u * .7); } },
  ], anim(g, t, L) { // the punching bag and the dummy swing; locked doors get a padlock
    const X = x => L.cx + x * L.u;
    if (dojo.bag) { g.save(); g.translate(X(dojo.bag.x), L.hz - L.u * 2.6); g.rotate(dojo.bag.a); g.strokeStyle = OUTL; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -L.u); g.lineTo(0, 0); g.stroke(); P2.box(g, -L.u * .3, 0, L.u * .6, L.u * 1.5, '#b3121f', 4); P2.box(g, -L.u * .32, L.u * .15, L.u * .64, 10, '#15101c', 0); P2.box(g, -L.u * .32, L.u * 1.25, L.u * .64, 10, '#15101c', 0); g.restore(); }
    if (dojo.dummy) { g.save(); g.translate(X(dojo.dummy.x), L.hz + L.u * .1); g.rotate(dojo.dummy.a); P2.box(g, -10, -L.u * 1.6, 20, L.u * 1.6, '#8a5a32', 3); P2.box(g, -L.u * .35, -L.u * 1.5, L.u * .7, 16, '#6a4428', 3); P2.box(g, -L.u * .35, -L.u * 1.1, L.u * .7, 16, '#6a4428', 3); P2.circ(g, 0, -L.u * 1.8, L.u * .22, '#c8a060'); g.restore(); }
    if (dojo.locks) for (const s of LOBBY_SPOTS) if (s.door && dojo.locks[s.door] && dojo.locks[s.door].visible) { const x = X(s.x), y = L.hz - L.u * 1.2; g.strokeStyle = OUTL; g.lineWidth = 6; g.beginPath(); g.arc(x, y - 14, 14, Math.PI, 0); g.stroke(); g.strokeStyle = '#ffe600'; g.lineWidth = 3; g.stroke(); P2.box(g, x - 20, y - 14, 40, 32, '#ffe600', 4); P2.circ(g, x, y, 5, OUTL, 0); }
  } }),
};
// spots around the hub wall (x is the position along the room; z is how far toward the camera)
const LOBBY_SPOTS = [
  { id: 'locker', x: -8.2, z: 0, kj: 'LOCKER', col: 0xff2d8f, title: 'Locker & Mirror' }, { id: 'board', x: -6.2, z: 0, kj: 'BOARD', col: 0xffffff, title: 'Notice Board' },
  { id: 'snow', door: 'snow', x: -4.2, z: 0, kj: 'SNOW', col: 0xbfe8ff, title: 'Snow Dojo' }, { id: 'fire', door: 'fire', x: -2.4, z: 0, kj: 'FIRE', col: 0xff5a1a, title: 'Fire Dojo' },
  { id: 'classic', door: 'classic', x: -.6, z: 0, kj: 'DOJO', col: 0xffd76a, title: 'Classic Dojo' }, { id: 'water', door: 'water', x: 1.2, z: 0, kj: 'WATER', col: 0x3aa0ff, title: 'Water Dojo' },
  { id: 'sensei', door: 'sensei', x: 3, z: 0, kj: 'SENSEI', col: 0xb57bff, title: "Sensei's Curtain" },
  { id: 'cards', x: 5, z: 0, kj: 'CARDS', col: 0x7dff8a, title: 'Card Table' }, { id: 'shop', x: 7, z: 0, kj: 'SHOP', col: 0xffe600, title: 'Shop Counter' }, { id: 'trophy', x: 9, z: 0, kj: 'GLORY', col: 0xffd76a, title: 'Trophy Shelf' },
];
const LOBBY_W = 11; // half the walkable width of the lobby
// ---------- building, caching and drawing ----------
const dojoCache = {};
let dojo = null, dojoId = 'classic', stageId = 'classic';
function buildPlace(id) {
  const def = (SCENES2D[id] || SCENES2D.classic)();
  const D0 = { id, name: id, def, amb: def.amb, breath: !!def.breath, layers: [], built: '', ambT: 0 };
  if (id === 'lobby') { D0.bag = { x: 6.2, a: 0, w: 0, cool: 0 }; D0.dummy = { x: -7.2, a: 0, w: 0, cool: 0 }; D0.locks = {}; for (const s of LOBBY_SPOTS) if (s.door) D0.locks[s.door] = { visible: false }; }
  D0.rebuild = () => paintPlace(D0);
  D0.react = el => { D0.flashT = .5; D0.flashC = css(ELHEX[el] || 0xffffff); };
  D0.update = dt => { for (const o of [D0.bag, D0.dummy]) if (o) { o.w += (-o.a * 30 - o.w * 2.5) * dt; o.a += o.w * dt * .05; } };
  return D0;
}
function paintPlace(D0) {
  const key = `${VIEW.W}x${VIEW.H}x${perf.pr}x${perf.parallax}`;
  if (D0.built === key) return;
  D0.built = key;
  const u = VIEW.ppu, wide = D0.def.wide ? (LOBBY_W * 2 + 6) * u : 0;
  const W = Math.max(VIEW.W * 1.8, wide), L = { w: W, h: VIEW.H, cx: W / 2, u, gy: VIEW.ground, hz: VIEW.ground - u * .45 };
  const pr = Math.min(perf.pr, 1.5);
  D0.L = L;
  D0.layers = D0.def.layers.map(ly => { const c = document.createElement('canvas'); c.width = Math.ceil(W * pr); c.height = Math.ceil(VIEW.H * pr); const g = c.getContext('2d'); g.scale(pr, pr); ly.paint(g, L); return { d: ly.d, c }; });
  if (!perf.parallax) { // low graphics: flatten all layers into one image (one draw per frame)
    const c = document.createElement('canvas'); c.width = D0.layers[0].c.width; c.height = D0.layers[0].c.height; const g = c.getContext('2d'); D0.layers.forEach(l => g.drawImage(l.c, 0, 0)); D0.layers = [{ d: .8, c }];
  }
}
function setDojo(id) {
  dojo = dojoCache[id] || (dojoCache[id] = buildPlace(id));
  paintPlace(dojo);
  dojoId = id; stageId = id;
}
function updateDojo(dt) { if (dojo && dojo.update) dojo.update(dt); }
// draw the current place (called by renderStage on the background canvas)
function layerXf(d) { // where a layer of depth d sits for the current camera
  const s = 1 + (VIEW.zoom - 1) * d, L = dojo.L;
  return { s, x: VIEW.W / 2 - L.cx * s - VIEW.lx * VIEW.ppu * VIEW.zoom * d + VIEW.sx * d, y: VIEW.anchor - VIEW.anchor * s + (VIEW.ly - CAM_LOOK.y) * VIEW.ppu * VIEW.zoom * d * 1 + VIEW.sy * d };
}
function drawDojo(g, dt) {
  if (!dojo) return;
  paintPlace(dojo);
  g.fillStyle = '#0b0710'; g.fillRect(0, 0, VIEW.W, VIEW.H);
  for (const ly of dojo.layers) {
    const t = layerXf(ly.d);
    g.drawImage(ly.c, t.x, t.y, ly.c.width / ly.c.height * VIEW.H * t.s, VIEW.H * t.s);
  }
  if (dojo.def.anim && (perf.bgAnim || dojo.id === 'lobby')) { const t = layerXf(dojo.id === 'lobby' ? 1 : .45); g.save(); g.translate(t.x, t.y); g.scale(t.s, t.s); dojo.def.anim(g, TIME.value, dojo.L); g.restore(); }
  if (dojo.flashT > 0) { dojo.flashT -= dt; g.globalAlpha = Math.max(0, dojo.flashT) * .5; g.fillStyle = dojo.flashC; g.fillRect(0, 0, VIEW.W, VIEW.H); g.globalAlpha = 1; }
  // lava rising over the mat (Blaze's trick)
  if (lava.visible) { const y = toScreen(0, lava.position.y + .2, 0, {}).y, op = lava.material.uniforms.opacity.value; g.globalAlpha = op; const gr = g.createLinearGradient(0, y - 20, 0, VIEW.H); gr.addColorStop(0, '#ffd060'); gr.addColorStop(.15, '#ff5a00'); gr.addColorStop(1, '#8a1000'); g.fillStyle = gr; g.fillRect(0, y, VIEW.W, VIEW.H - y);
    g.fillStyle = '#ffe14a'; for (let i = 0; i < 12; i++) { const x = (i * 137 + TIME.value * 40) % VIEW.W; g.beginPath(); g.arc(x, y + 6 + Math.sin(TIME.value * 3 + i) * 4, 10 + i % 3 * 4, 0, 6.283); g.fill(); } g.globalAlpha = 1; }
  drawShadows(g);
  // ambient particles: dust, embers, bubbles, snow, petals, rain
  if (perf.bgAnim) { dojo.ambT -= dt; if (dojo.ambT <= 0) { dojo.ambT = .12; ambient(dojo.amb); } }
}
function ambient(kind) {
  const x = VIEW.lx + rnd(-1, 1) * stageHalfW() * 1.2;
  if (kind === 'ember') emit('ember', V(x, rnd(0, .6), rnd(-1, 1)), 2, { up: 1 });
  else if (kind === 'bubble') emit('bubble', V(x, rnd(0, 1), rnd(-1, 1)), 1, { speed: .4 });
  else if (kind === 'snow') emit('flake', V(x, 4.5, rnd(-1, 1)), 3, { speed: .4, grav: .8, life: 3 });
  else if (kind === 'petal') emit('petal', V(x, 4.5, rnd(-1, 1)), 2, { speed: .5, life: 3 });
  else if (kind === 'rain') emit('splash', V(x, 5, rnd(-1, 1)), 5, { dir: V(-.15, -1, 0), speed: 9, up: 0, cone: .02, life: .6, size: .7 });
  else if (kind === 'magic') emit('magic', V(x, rnd(.3, 3), rnd(-1, 1)), 1, { colors: [0x2dff8a, 0xb8ffd8], speed: .3 });
  else emit('dust', V(x, rnd(.5, 2.5), rnd(-1, 1)), 1, { speed: .2, alpha: .25, size: .4, life: 2 });
}
// lava that rises over the mat for Blaze's trick (same fields the game already uses)
const lava = { visible: false, position: V(0, -.2, 0), material: { uniforms: { opacity: { value: 0 } } } };
