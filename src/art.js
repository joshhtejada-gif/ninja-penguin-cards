// ---------- card art (drawn in code) ----------
const CW = 320, CH = 448;
const BG = { fire: ['#ffe2b8', '#ff8a4a'], water: ['#d4f1ff', '#4aa8ec'], snow: ['#d8ebfb', '#6f9fd2'] };
const GLOW = { fire: '255,120,0', water: '60,180,255', snow: '255,255,255' };
const sc = r => 1.12 + .09 * r;
// position of a flipper tip in penguin-local coordinates
function tip(side, a, L = 44) { const t = .25 + a; return [side * (34 + L * Math.sin(t)), -6 + L * Math.cos(t)]; }

function drawPeng(g, o) {
  const B = '#1c1f2a', Wt = '#f6f6f2', O = '#f39a1e', band = '#d8343a';
  g.save();
  g.translate(o.x, o.y); g.rotate(o.tilt || 0); g.scale(o.s, o.s);
  g.lineCap = 'round';
  g.strokeStyle = band; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-24, -62); g.quadraticCurveTo(-46, -70, -62, -56); g.stroke();
  g.beginPath(); g.moveTo(-24, -60); g.quadraticCurveTo(-44, -52, -58, -40); g.stroke();
  for (const side of [-1, 1]) {
    const a = (side < 0 ? o.fl : o.fr) ?? .15;
    g.save(); g.translate(side * 32, -4); g.rotate(-side * (.25 + a));
    g.fillStyle = B; ell(g, 0, 24, 10, 27); g.restore();
  }
  for (const side of [-1, 1]) {
    const f = (side < 0 ? o.footL : o.footR) || {};
    const fx = side * 16 + (f.x || 0), fy = 58 + (f.y || 0);
    if (Math.hypot(f.x || 0, f.y || 0) > 8) {
      g.strokeStyle = B; g.lineWidth = 13;
      g.beginPath(); g.moveTo(side * 14, 42); g.lineTo(fx, fy - 4); g.stroke();
    }
    g.save(); g.translate(fx, fy); g.rotate(f.a || 0); g.fillStyle = O; ell(g, side * 3, 0, 16, 7); g.restore();
  }
  g.fillStyle = B; ell(g, 0, 8, 38, 50);
  g.fillStyle = Wt; ell(g, 0, 16, 27, 38);
  g.fillStyle = B; ell(g, 0, -48, 30, 30);
  g.fillStyle = Wt; ell(g, 0, -44, 21, 17);
  g.save(); g.beginPath(); g.arc(0, -48, 30, 0, Math.PI * 2); g.clip();
  g.fillStyle = band; g.fillRect(-32, -70, 64, 10); g.restore();
  g.fillStyle = band; ell(g, -25, -64, 6, 5);
  g.strokeStyle = B; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-15, -56); g.lineTo(-4, -52); g.moveTo(15, -56); g.lineTo(4, -52); g.stroke();
  g.fillStyle = '#111'; ell(g, -9, -47, 3.6, 4.6); ell(g, 9, -47, 3.6, 4.6);
  g.fillStyle = '#fff'; ell(g, -8, -49, 1.3, 1.3); ell(g, 10, -49, 1.3, 1.3);
  g.fillStyle = O; g.beginPath(); g.moveTo(-7, -41); g.lineTo(7, -41); g.lineTo(0, -32); g.closePath(); g.fill();
  if (o.after) o.after(g);
  g.restore();
}

function flame(g, x, y, s, ang = 0) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  const gr = g.createLinearGradient(0, 12, 0, -32);
  gr.addColorStop(0, '#ff3d00'); gr.addColorStop(.6, '#ff9a00'); gr.addColorStop(1, '#ffe066');
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(0, -32); g.bezierCurveTo(14, -14, 16, 4, 0, 12); g.bezierCurveTo(-16, 4, -14, -14, 0, -32); g.fill();
  g.fillStyle = '#fff3a0';
  g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(6, -6, 7, 4, 0, 8); g.bezierCurveTo(-7, 4, -6, -6, 0, -14); g.fill();
  g.restore();
}
function fireball(g, x, y, rad) {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad);
  gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.35, '#ffd23a'); gr.addColorStop(.7, '#ff7a1a'); gr.addColorStop(1, 'rgba(255,60,0,0)');
  g.fillStyle = gr; ell(g, x, y, rad, rad);
}
function snowball(g, x, y, rad) {
  const gr = g.createRadialGradient(x - rad * .3, y - rad * .3, rad * .1, x, y, rad);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#cfe1f3');
  g.fillStyle = gr; ell(g, x, y, rad, rad);
  g.strokeStyle = 'rgba(110,150,195,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.stroke();
}
function flake(g, x, y, s) {
  g.save(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI / 3;
    g.beginPath(); g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); g.stroke();
  }
  g.restore();
}
function drop(g, x, y, s) {
  g.fillStyle = '#2f8fff';
  g.beginPath(); g.moveTo(x, y - 1.8 * s);
  g.bezierCurveTo(x + 1.2 * s, y - .2 * s, x + s, y + s, x, y + s);
  g.bezierCurveTo(x - s, y + s, x - 1.2 * s, y - .2 * s, x, y - 1.8 * s); g.fill();
  g.fillStyle = 'rgba(255,255,255,.8)'; ell(g, x - s * .3, y - s * .2, s * .25, s * .35);
}
function icicle(g, x, y, len, w) {
  const gr = g.createLinearGradient(x, y - len / 2, x, y + len / 2);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#7fc4f0');
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(x - w / 2, y - len / 2); g.lineTo(x + w / 2, y - len / 2); g.lineTo(x, y + len / 2); g.closePath(); g.fill();
}
function sparkle(g, x, y, s) {
  g.beginPath(); g.moveTo(x, y - s);
  g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s);
  g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill();
}
// speed lines trailing behind something moving in direction `ang`
function motion(g, x, y, len, ang, n, col, spread = 60) {
  g.save(); g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = 4;
  for (let i = 0; i < n; i++) {
    const off = n > 1 ? (i / (n - 1) - .5) * spread : 0, l = len * rnd(.6, 1);
    const cx = x - Math.sin(ang) * off, cy = y + Math.cos(ang) * off;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - Math.cos(ang) * l, cy - Math.sin(ang) * l); g.stroke();
  }
  g.restore();
}
function glow(g, x, y, rad, rgb) {
  const gr = g.createRadialGradient(x, y, 0, x, y, rad);
  gr.addColorStop(0, `rgba(${rgb},.75)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
}
function rays(g, cx, cy) {
  g.save(); g.fillStyle = 'rgba(255,240,160,.45)';
  for (let i = 0; i < 16; i += 2) {
    const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 500, cy + Math.sin(a) * 500); g.lineTo(cx + Math.cos(b) * 500, cy + Math.sin(b) * 500); g.fill();
  }
  g.restore();
}
function kickTrail(g, cols, r) {
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 2 + r; i++) {
    g.strokeStyle = cols[i % cols.length]; g.lineWidth = 14 - i * 1.5 + r;
    g.beginPath(); g.arc(150, 290, 82 + i * 9, -.68, 1.4); g.stroke();
  }
  g.restore();
}
const KICK = { x: 135, y: 255, tilt: -.35, fl: 2.2, fr: .7, footR: { x: 56, y: -48, a: -1.2 } };

const MOVES = {
  fire: [
    ['Flame Punch', (g, r) => {
      const p = { x: 140, y: 250, s: sc(r), tilt: .15, fl: .5, fr: 1.55 };
      if (r >= 1) motion(g, 60, 235, 50 + 12 * r, 0, 3 + r, 'rgba(255,255,255,.8)', 90);
      drawPeng(g, { ...p, after: g => {
        const [tx, ty] = tip(1, p.fr);
        fireball(g, tx + 14, ty, 24 + 7 * r);
        for (let i = 0; i < 3 + 2 * r; i++) flame(g, tx + rnd(0, 45), ty + rnd(-28, 28), rnd(.45, .75) + .08 * r, Math.PI / 2 + rnd(-.4, .4));
      } });
    }],
    ['Lava Stomp', (g, r) => {
      const pool = 110 + 12 * r, py = 368;
      const gr = g.createRadialGradient(165, py, 0, 165, py, pool);
      gr.addColorStop(0, '#ffe066'); gr.addColorStop(.5, '#ff6a00'); gr.addColorStop(1, '#b32000');
      g.fillStyle = gr; ell(g, 165, py, pool, 24 + 3 * r);
      g.strokeStyle = '#5a1500'; g.lineWidth = 3;
      for (let i = 0; i < 4 + r; i++) {
        const a = rnd(0, Math.PI * 2);
        g.beginPath(); g.moveTo(165, py); g.lineTo(165 + Math.cos(a) * pool * .8, py + Math.sin(a) * 18); g.stroke();
      }
      g.fillStyle = '#ff7a1a';
      for (let i = 0; i < 3 + 3 * r; i++) ell(g, 165 + rnd(-pool, pool) * .8, py - rnd(10, 70 + 15 * r), rnd(4, 8), rnd(4, 8));
      drawPeng(g, { x: 165, y: 285, s: sc(r), tilt: -.06, fl: 2.3, fr: 2.4, footR: { x: 10, y: -40, a: -.5 } });
      for (let i = 0; i < 2 + 2 * r; i++) flame(g, 165 + rnd(-pool, pool) * .8, py, rnd(.6, .9) + .12 * r);
    }],
    ['Fire Tornado', (g, r) => {
      const cx = 170, top = 40, bot = 380, k = 1 + .12 * r, n = 9 + 2 * r, rings = [];
      for (let i = 0; i < n; i++) { const t = i / (n - 1); rings.push({ y: bot - (bot - top) * t, rx: (28 + 150 * t) * k * .75, ry: 8 + 22 * t }); }
      g.lineCap = 'round';
      for (const o of rings) {
        g.strokeStyle = 'rgba(200,40,0,.55)'; g.lineWidth = 5 + r;
        g.beginPath(); g.ellipse(cx, o.y, o.rx, o.ry, 0, Math.PI, Math.PI * 2); g.stroke();
      }
      drawPeng(g, { x: cx, y: 245, s: sc(r) * .92, tilt: .18, fl: 1.75, fr: 1.75 });
      rings.forEach((o, i) => {
        g.strokeStyle = i % 2 ? '#ff9a00' : '#ffd23a'; g.lineWidth = 6 + r;
        g.beginPath(); g.ellipse(cx, o.y, o.rx, o.ry, 0, 0, Math.PI); g.stroke();
      });
      for (let i = 0; i < 4 + 2 * r; i++) { const o = pick(rings); flame(g, cx + (Math.random() < .5 ? -1 : 1) * o.rx, o.y, .5 + .08 * r); }
    }],
    ['Blazing Kick', (g, r) => {
      kickTrail(g, ['rgba(255,90,0,.75)', 'rgba(255,200,40,.8)', 'rgba(255,240,150,.75)'], r);
      drawPeng(g, { ...KICK, s: sc(r), after: g => {
        fireball(g, 72, 10, 18 + 6 * r);
        for (let i = 0; i < 3 + 2 * r; i++) flame(g, 72 + rnd(-10, 30), 10 + rnd(-25, 25), rnd(.5, .8) + .08 * r, rnd(.4, 1.4));
      } });
      if (r >= 1) motion(g, 250, 200, 40 + 10 * r, -.6, 2 + r, 'rgba(255,255,255,.8)', 50);
    }],
    ['Volcano Leap', (g, r) => {
      g.fillStyle = '#5a3422';
      g.beginPath(); g.moveTo(10, 448); g.lineTo(120, 300); g.lineTo(210, 300); g.lineTo(320, 448); g.closePath(); g.fill();
      g.fillStyle = '#ff6a00';
      for (const x of [140, 175, 195]) { g.beginPath(); g.moveTo(x - 6, 300); g.lineTo(x + 6, 300); g.lineTo(x + rnd(-20, 20), 300 + rnd(50, 110)); g.fill(); }
      g.fillStyle = '#ffb300'; ell(g, 165, 300, 45, 10);
      for (let i = 0; i < 5 + 3 * r; i++) flame(g, 165 + rnd(-35, 35), 300 - rnd(0, 40 + 10 * r), rnd(.7, 1.1) + .12 * r, rnd(-.4, .4));
      g.fillStyle = '#ff7a1a';
      for (let i = 0; i < 3 + 2 * r; i++) ell(g, rnd(40, 290), rnd(60, 280), rnd(4, 9), rnd(4, 9));
      if (r >= 1) motion(g, 165, 228, 40 + 10 * r, -Math.PI / 2, 3 + r, 'rgba(255,255,255,.8)', 90);
      drawPeng(g, { x: 165, y: 150, s: sc(r) * .9, tilt: -.1, fl: 2.8, fr: 2.8, footL: { x: 6, y: -12, a: .4 }, footR: { x: -6, y: -12, a: -.4 } });
    }],
  ],
  water: [
    ['Tidal Wave', (g, r) => {
      g.save(); g.translate(0, CH); g.scale(1, .85 + .06 * r); g.translate(0, -CH);
      const gr = g.createLinearGradient(0, 60, 0, CH);
      gr.addColorStop(0, '#7fd4ff'); gr.addColorStop(1, '#0b4fa8'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, CH); g.lineTo(0, 200); g.bezierCurveTo(0, 90, 120, 30, 230, 85);
      g.bezierCurveTo(175, 72, 130, 110, 140, 160); g.bezierCurveTo(150, 230, 240, 300, 320, 330); g.lineTo(320, CH); g.closePath(); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(10, 170); g.bezierCurveTo(20, 90, 120, 40, 228, 86); g.stroke();
      g.fillStyle = '#fff';
      for (let i = 0; i < 5 + 2 * r; i++) ell(g, 225 + rnd(-30, 20), 85 + rnd(-15, 25), rnd(4, 9), rnd(4, 9));
      g.restore();
      drawPeng(g, { x: 200, y: 270, s: sc(r), tilt: .2, fl: 2.6, fr: 2.6 });
      for (let i = 0; i < 4 + 3 * r; i++) drop(g, rnd(150, 300), rnd(60, 200), rnd(5, 8) + r);
    }],
    ['Water Cannon', (g, r) => {
      const p = { x: 105, y: 255, s: sc(r) * .95, tilt: .08, fl: 2.5, fr: 1.57 };
      drawPeng(g, { ...p, after: g => {
        const [tx, ty] = tip(1, p.fr), hw = 14 + 4 * r;
        const gr = g.createLinearGradient(0, ty - hw, 0, ty + hw);
        gr.addColorStop(0, '#bfeaff'); gr.addColorStop(.5, '#2f8fff'); gr.addColorStop(1, '#0b4fa8');
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(tx, ty - hw * .5); g.lineTo(tx + 300, ty - hw); g.lineTo(tx + 300, ty + hw); g.lineTo(tx, ty + hw * .5); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3;
        for (let i = 0; i < 3 + r; i++) { const y = ty + rnd(-hw * .6, hw * .6), x = tx + rnd(10, 120); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(40, 90), y); g.stroke(); }
        g.fillStyle = '#bfeaff';
        for (let i = 0; i < 2 + r; i++) ell(g, tx + rnd(0, 20), ty + rnd(-hw, hw), rnd(3, 6), rnd(3, 6));
      } });
      for (let i = 0; i < 5 + 3 * r; i++) drop(g, rnd(270, 315), 255 + rnd(-70, 60), rnd(5, 9));
    }],
    ['Whirlpool Spin', (g, r) => {
      const cx = 165, cy = 330, n = 4 + r, outer = 40 + n * 28;
      g.fillStyle = 'rgba(20,110,220,.5)'; ell(g, cx, cy, outer, outer * .32);
      g.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const rx = 40 + i * 28, a0 = rnd(0, 6);
        g.strokeStyle = i % 2 ? '#2f8fff' : 'rgba(255,255,255,.85)'; g.lineWidth = 7;
        g.beginPath(); g.ellipse(cx, cy, rx, rx * .32, 0, a0, a0 + Math.PI * 1.4); g.stroke();
      }
      drawPeng(g, { x: cx, y: 240, s: sc(r) * .95, tilt: -.25, fl: 1.65, fr: 1.65 });
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4;
      for (let i = 0; i < 2 + r; i++) { g.beginPath(); g.ellipse(cx, 200 + i * 25, 95 + i * 6, 22, 0, .2, 2.4); g.stroke(); }
      for (let i = 0; i < 3 + 2 * r; i++) drop(g, cx + rnd(-150, 150), rnd(150, 300), rnd(5, 8));
    }],
    ['Geyser Launch', (g, r) => {
      const cx = 165, w = 34 + 7 * r, topY = 215;
      const gr = g.createLinearGradient(cx - w, 0, cx + w, 0);
      gr.addColorStop(0, '#e6f7ff'); gr.addColorStop(.5, '#2f8fff'); gr.addColorStop(1, '#e6f7ff');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(cx - w * 1.2, CH); g.bezierCurveTo(cx - w * .6, 380, cx - w * 1.1, 300, cx - w * .7, topY);
      g.lineTo(cx + w * .7, topY); g.bezierCurveTo(cx + w * 1.1, 300, cx + w * .6, 380, cx + w * 1.2, CH); g.closePath(); g.fill();
      for (let i = 0; i < 6 + 3 * r; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#bfeaff'; ell(g, cx + rnd(-w * 1.6, w * 1.6), topY + rnd(-20, 20), rnd(6, 12), rnd(6, 12)); }
      for (let i = 0; i < 4 + 3 * r; i++) drop(g, cx + rnd(-140, 140), rnd(100, 330), rnd(5, 8));
      if (r >= 1) motion(g, cx, 190, 40 + 8 * r, -Math.PI / 2, 2 + r, 'rgba(255,255,255,.85)', 170);
      drawPeng(g, { x: cx, y: 130, s: sc(r) * .85, fl: 2.8, fr: 2.8, footL: { x: -4, y: -8 }, footR: { x: 4, y: -8 } });
    }],
    ['Rain Dance', (g, r) => {
      g.strokeStyle = 'rgba(20,90,190,.6)'; g.lineWidth = 3; g.lineCap = 'round';
      for (let i = 0; i < 18 + 8 * r; i++) { const x = rnd(0, 330), y = rnd(90, 400); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 18); g.stroke(); }
      if (r >= 3) {
        g.strokeStyle = '#ffe066'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(250, 90); g.lineTo(232, 140); g.lineTo(252, 140); g.lineTo(228, 200); g.stroke();
      }
      g.fillStyle = r >= 3 ? '#5d6c84' : '#7d8fa8';
      for (const [x, y] of [[70, 70], [200, 55], [300, 80]]) { ell(g, x, y, 42, 26); ell(g, x - 30, y + 12, 28, 20); ell(g, x + 30, y + 10, 30, 22); }
      g.fillStyle = 'rgba(40,130,230,.6)'; ell(g, 165, 365, 110, 18);
      drawPeng(g, { x: 165, y: 265, s: sc(r) * .95, tilt: .12, fl: 2.8, fr: .5, footL: { x: -12, y: -26, a: .6 } });
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3;
      for (let i = 0; i < 3 + r; i++) { const x = rnd(70, 260); g.beginPath(); g.arc(x, 365, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    }],
  ],
  snow: [
    ['Snowball Barrage', (g, r) => {
      const p = { x: 100, y: 265, s: sc(r) * .95, tilt: .12, fl: .6, fr: 2.3 };
      drawPeng(g, { ...p, after: g => { const [tx, ty] = tip(1, p.fr); snowball(g, tx, ty - 6, 14); } });
      const n = 3 + r;
      for (let i = 0; i < n; i++) {
        const x = rnd(185, 290), y = 80 + i * (220 / n) + rnd(-10, 10), rad = 13 + 2 * r + rnd(-2, 3);
        motion(g, x - rad - 4, y, 35 + 8 * r, 0, 3, 'rgba(255,255,255,.9)', rad * 1.4);
        snowball(g, x, y, rad);
      }
    }],
    ['Ice Slide', (g, r) => {
      const gr = g.createLinearGradient(0, 300, 0, CH);
      gr.addColorStop(0, '#e6f6ff'); gr.addColorStop(1, '#9fd2f2');
      g.fillStyle = gr; g.fillRect(0, 300, CW, CH - 300);
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) { const y = rnd(310, 400), x = rnd(0, 250); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(40, 90), y); g.stroke(); }
      motion(g, 60, 268, 50 + 12 * r, 0, 4 + r, 'rgba(255,255,255,.95)', 60);
      g.fillStyle = '#fff';
      for (let i = 0; i < 5 + 4 * r; i++) ell(g, rnd(15, 90), rnd(240, 300), rnd(4, 10), rnd(4, 10));
      drawPeng(g, { x: 175, y: 255, s: sc(r) * .95, tilt: Math.PI / 2 - .08, fl: .05, fr: .05 });
    }],
    ['Blizzard Kick', (g, r) => {
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; g.lineCap = 'round';
      for (let i = 0; i < 3 + r; i++) { g.beginPath(); g.arc(rnd(60, 260), rnd(80, 330), rnd(25, 55), rnd(0, 3), rnd(3.5, 5.5)); g.stroke(); }
      kickTrail(g, ['rgba(255,255,255,.85)', 'rgba(160,215,255,.85)', 'rgba(220,240,255,.8)'], r);
      drawPeng(g, { ...KICK, s: sc(r), after: g => {
        snowball(g, 72, 10, 12 + 4 * r);
        for (let i = 0; i < 3 + 2 * r; i++) flake(g, 72 + rnd(-10, 40), 10 + rnd(-30, 30), rnd(6, 10));
      } });
      for (let i = 0; i < 6 + 4 * r; i++) flake(g, rnd(15, 305), rnd(20, 360), rnd(5, 10) + r);
    }],
    ['Icicle Drop', (g, r) => {
      g.fillStyle = '#eef8ff';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(CW, 0); g.lineTo(CW, 30);
      for (let x = CW; x >= 0; x -= 20) g.lineTo(x - 10, 30 + (x / 20 % 2 ? 26 : 8));
      g.lineTo(0, 30); g.closePath(); g.fill();
      drawPeng(g, { x: 165, y: 285, s: sc(r) * .92, fl: 2.9, fr: 2.9 });
      for (let i = 0; i < 3 + 2 * r; i++) {
        const x = rnd(30, 300), y = rnd(80, 260), len = 34 + 6 * r + rnd(0, 10), w = 10 + 2 * r;
        motion(g, x, y - len * .55, 26 + 6 * r, Math.PI / 2, 2, 'rgba(255,255,255,.9)', w * 1.3);
        icicle(g, x, y, len, w);
      }
      g.fillStyle = '#d9efff';
      for (let i = 0; i < 4 + r; i++) { const x = rnd(40, 290), y = rnd(350, 375); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y - 12); g.lineTo(x + 14, y); g.fill(); }
    }],
    ['Avalanche', (g, r) => {
      const k = .8 + .07 * r, slope = x => CH - (300 - 190 * x / CW) * k;
      const gr = g.createLinearGradient(0, CH - 300 * k, 0, CH);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#bcd7f0');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, CH); g.lineTo(0, CH - 300 * k);
      g.bezierCurveTo(100, CH - 290 * k, 180, CH - 170 * k, CW, CH - 110 * k); g.lineTo(CW, CH); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(110,150,200,.5)'; g.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const x = rnd(20, 260); g.beginPath(); g.moveTo(x, slope(x) + 30); g.lineTo(x + 50, slope(x + 50) + 40); g.stroke(); }
      for (let i = 0; i < 3 + r; i++) { const x = rnd(30, 290), rad = 14 + 3 * r; snowball(g, x, slope(x) - rad * .6, rad); }
      g.fillStyle = '#fff';
      for (let i = 0; i < 6 + 3 * r; i++) { const x = rnd(0, 200); ell(g, x, slope(x) - rnd(0, 30), rnd(5, 12), rnd(5, 12)); }
      drawPeng(g, { x: 205, y: slope(205) - 60 * sc(r) * .9, s: sc(r) * .9, tilt: -.3, fl: 2.5, fr: 1.3 });
    }],
  ],
};

const artCache = {};
function art(el, m, r) {
  const key = el + m + r;
  if (artCache[key]) return artCache[key];
  const c = document.createElement('canvas');
  c.width = CW; c.height = CH;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, CH);
  gr.addColorStop(0, BG[el][0]); gr.addColorStop(1, BG[el][1]);
  g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
  if (r === 4) rays(g, 165, 230);
  if (r >= 3) glow(g, 165, 240, 180, GLOW[el]);
  MOVES[el][m][1](g, r);
  if (r >= 2) {
    g.fillStyle = r === 4 ? '#fff3a0' : '#ffffff';
    for (let i = 0; i < 3 + r * 3; i++) sparkle(g, rnd(20, 300), rnd(20, 360), rnd(5, 9) + r * 1.5);
  }
  return artCache[key] = c;
}
// signature legendary cards for each clan (move index 5)
MOVES.fire.push(['Phoenix Inferno', (g, r) => {
  const cx = 165, cy = 150;
  for (const s of [-1, 1]) { // great flaming wings
    g.save(); g.translate(cx, cy); g.scale(s, 1);
    const gr = g.createLinearGradient(0, 0, 160, -60); gr.addColorStop(0, '#ffe066'); gr.addColorStop(.5, '#ff8a1a'); gr.addColorStop(1, 'rgba(255,40,0,.2)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(60, -110, 160, -90); g.lineTo(120, -60); g.lineTo(165, -40); g.lineTo(110, -20); g.lineTo(150, 5); g.quadraticCurveTo(70, 20, 0, 30); g.fill();
    g.restore();
  }
  for (let i = 0; i < 14; i++) flame(g, cx + rnd(-120, 120), cy + rnd(-80, 40), rnd(.5, 1), rnd(-.5, .5));
  fireball(g, cx, cy - 10, 60);
  g.fillStyle = '#fff3a0'; g.beginPath(); g.moveTo(cx - 14, cy - 70); g.quadraticCurveTo(cx, cy - 110, cx + 14, cy - 70); g.fill();
  drawPeng(g, { x: cx, y: 300, s: 1.2, fl: 2.9, fr: 2.9 });
  for (let i = 0; i < 8; i++) flame(g, cx + rnd(-140, 140), 380 + rnd(-10, 20), rnd(.6, 1));
}]);
MOVES.water.push(['Tsunami Dragon', (g, r) => {
  const gr = g.createLinearGradient(0, 200, 0, CH); gr.addColorStop(0, '#7fd4ff'); gr.addColorStop(1, '#0b4fa8');
  g.fillStyle = gr; g.beginPath(); g.moveTo(0, CH); g.lineTo(0, 300); g.bezierCurveTo(80, 230, 200, 330, 320, 260); g.lineTo(320, CH); g.fill();
  g.lineCap = 'round';
  const pts = [[40, 330], [70, 220], [150, 170], [230, 210], [250, 120], [190, 60]];
  for (let w = 46; w > 10; w -= 12) { g.strokeStyle = w > 30 ? '#2f8fff' : '#9fdcff'; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.stroke(); }
  g.fillStyle = '#2f8fff'; ell(g, 190, 60, 42, 30, -.4);
  g.fillStyle = '#e8f8ff'; g.beginPath(); g.moveTo(170, 40); g.lineTo(150, 0); g.lineTo(185, 35); g.fill(); g.beginPath(); g.moveTo(200, 35); g.lineTo(215, -2); g.lineTo(212, 40); g.fill();
  g.fillStyle = '#fff4a0'; ell(g, 205, 55, 8, 6); ell(g, 178, 62, 7, 5);
  for (let i = 0; i < 16; i++) drop(g, rnd(20, 300), rnd(40, 300), rnd(5, 9));
  drawPeng(g, { x: 110, y: 330, s: 1.05, fl: 2.6, fr: 2.2, tilt: .1 });
}]);
MOVES.snow.push(['Absolute Zero', (g, r) => {
  const gr = g.createRadialGradient(165, 260, 20, 165, 260, 260); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(160,215,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
  g.save(); g.translate(0, 0);
  for (let i = 0; i < 9; i++) { const x = 20 + i * 35, h = 120 + Math.sin(i * 1.7) * 60 + (i === 4 ? 120 : 0); const g2 = g.createLinearGradient(x, 400, x, 400 - h); g2.addColorStop(0, '#7fc4f0'); g2.addColorStop(1, '#ffffff'); g.fillStyle = g2; g.beginPath(); g.moveTo(x - 18, 400); g.lineTo(x, 400 - h); g.lineTo(x + 18, 400); g.fill(); }
  g.restore();
  drawPeng(g, { x: 165, y: 300, s: 1.05, fl: 2.9, fr: 2.9 });
  for (let i = 0; i < 22; i++) flake(g, rnd(10, 310), rnd(10, 380), rnd(6, 13));
}]);
