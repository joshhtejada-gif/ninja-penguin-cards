
// ---------- the 2D stage: world camera, layers, particles, sprites and graphics settings ----------
S.settings = Object.assign({ music: .8, sfx: .9, quality: 'auto', skipCutscenes: false, retro: true, crt: false, announcer: true, voice: .9 }, S.settings || {});
// World units are the same as before (fighters stand at x = ±2.7, about 1.8 tall, y is up); the camera maps them to screen pixels.
class Vec3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z = this.z) { this.x = x; this.y = y; this.z = z; return this; }
  setScalar(s) { this.x = this.y = this.z = s; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z || 0; return this; }
  clone() { return new Vec3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z || 0; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z || 0; return this; }
  addVectors(a, b) { return this.set(a.x + b.x, a.y + b.y, a.z + b.z); }
  subVectors(a, b) { return this.set(a.x - b.x, a.y - b.y, a.z - b.z); }
  addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += (v.z || 0) * s; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  divideScalar(s) { return this.multiplyScalar(1 / s); }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; return this.divideScalar(l); }
  distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - (v.z || 0)); }
  lerp(v, k) { this.x += (v.x - this.x) * k; this.y += (v.y - this.y) * k; this.z += ((v.z || 0) - this.z) * k; return this; }
  lerpVectors(a, b, k) { return this.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, (a.z || 0) + ((b.z || 0) - (a.z || 0)) * k); }
  clampLength(a, b) { const l = this.length(); if (l > b) this.multiplyScalar(b / l); return this; }
}
const V = (x = 0, y = 0, z = 0) => new Vec3(x, y, z);
const css = h => typeof h === 'string' ? h : '#' + (h >>> 0).toString(16).padStart(6, '0').slice(-6);
const rgbOf = h => { h = typeof h === 'string' ? parseInt(h.replace('#', ''), 16) : h; return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; };
const hot = (h, k = 1) => { const [r, g, b] = rgbOf(h); return css(((Math.min(255, r * k) << 16) | (Math.min(255, g * k) << 8) | Math.min(255, b * k)) >>> 0); };
const isTouch = matchMedia('(pointer: coarse)').matches;
// graphics settings change real work: resolution, particle counts, parallax layers, smears and background animation
const QUALITY = {
  low: { pr: Math.min(devicePixelRatio, 1) * .75, particles: .35, lite: true, parallax: false, smear: false, bgAnim: false },
  medium: { pr: Math.min(devicePixelRatio, 1.5), particles: .75, parallax: true, smear: true, bgAnim: true },
  high: { pr: Math.min(devicePixelRatio, 2), particles: 1, parallax: true, smear: true, bgAnim: true },
};
const qualityName = () => S.settings.quality === 'auto' ? (isTouch ? 'medium' : 'high') : S.settings.quality;
const perf = { particles: 1, pr: 1, lite: false, parallax: true, smear: true, bgAnim: true, t: 0, frames: 0, step: 0 };

// ---------- the layers (back to front): background canvas, fighters (SVG), effects canvas, cards (DOM) ----------
const stageEl = document.createElement('div'); stageEl.id = 'stage2d';
stageEl.innerHTML = '<canvas id="bgCv"></canvas><svg id="fightSvg" xmlns="http://www.w3.org/2000/svg"><g id="fighters"></g></svg><canvas id="fxCv"></canvas><div id="cardLayer"></div><div id="gradeOv"></div>';
document.body.prepend(stageEl);
const bgCv = stageEl.querySelector('#bgCv'), fxCv = stageEl.querySelector('#fxCv'), fightSvg = stageEl.querySelector('#fightSvg'), fighterLayer = stageEl.querySelector('#fighters');
const cardLayer = stageEl.querySelector('#cardLayer'), gradeOv = stageEl.querySelector('#gradeOv');
const bgG = bgCv.getContext('2d'), fxG = fxCv.getContext('2d');
const renderer = { domElement: stageEl, compile() {} }; // older code listens for clicks on renderer.domElement

// ---------- camera: a look-at point and a zoom; the 3D-style camTo(pos, look) calls turn into pans and push-ins ----------
const camera = { fov: 50, aspect: innerWidth / innerHeight, position: V(0, 2.3, 8) };
const CAM_POS = V(0, 2.3, 8), CAM_LOOK = V(0, .6, 0), CAM_DIST = CAM_POS.distanceTo(CAM_LOOK);
const VIEW = { W: innerWidth, H: innerHeight, ppu: 100, ground: 0, lx: 0, ly: .6, zoom: 1, sx: 0, sy: 0, rot: 0 };
// world point -> screen pixel (z is depth: toward the camera is bigger and lower)
function toScreen(x, y, z = 0, out = {}) {
  const dz = Math.tanh(z / 1.6), s = VIEW.ppu * VIEW.zoom * (1 + dz * .16);
  out.x = VIEW.W / 2 + (x - VIEW.lx) * s + VIEW.sx;
  out.y = VIEW.anchor - (y - VIEW.ly) * s + dz * VIEW.ppu * VIEW.zoom * .42 + VIEW.sy;
  out.s = s;
  return out;
}
function toWorldX(px) { return (px - VIEW.W / 2 - VIEW.sx) / (VIEW.ppu * VIEW.zoom) + VIEW.lx; }
const stageHalfW = () => VIEW.W / 2 / VIEW.ppu; // half the visible width in world units at zoom 1

function applyQuality() {
  const Q = QUALITY[qualityName()];
  Object.assign(perf, { particles: Q.particles, pr: Q.pr, lite: !!Q.lite, parallax: Q.parallax, smear: Q.smear, bgAnim: Q.bgAnim, step: 0, t: 0, frames: 0 });
  applyPerf();
}
function applyPerf() { document.body.classList.toggle('lite', perf.lite); resizeRender(); if (typeof dojo !== 'undefined' && dojo && dojo.rebuild) dojo.rebuild(); }
function applyRetro() { document.body.classList.toggle('crt', !!S.settings.crt && !perf.lite); stageEl.classList.toggle('retro', !!S.settings.retro && !perf.lite); }
function resizeRender() {
  const w = innerWidth, h = innerHeight, pr = perf.pr;
  VIEW.W = w; VIEW.H = h; camera.aspect = w / h;
  VIEW.ppu = Math.min(h / 5.3, w / 5.4); // fighters are about a third of the screen height, and fit on narrow phones
  VIEW.ground = h * (w < h ? .68 : .73);
  VIEW.anchor = VIEW.ground - CAM_LOOK.y * VIEW.ppu;
  for (const c of [bgCv, fxCv]) { c.width = Math.round(w * pr); c.height = Math.round(h * pr); c.style.width = w + 'px'; c.style.height = h + 'px'; }
  fightSvg.setAttribute('viewBox', `0 0 ${w} ${h}`); fightSvg.setAttribute('width', w); fightSvg.setAttribute('height', h);
  if (typeof dojo !== 'undefined' && dojo && dojo.rebuild) dojo.rebuild();
}
// slow computer? step quality down a notch at a time (never back up during a session)
const PERF_STEPS = [p => p.particles = Math.max(.35, p.particles * .7), p => p.pr = Math.min(p.pr, 1.25), p => p.smear = false, p => p.parallax = false, p => p.pr = 1, p => p.bgAnim = false, p => p.particles = .3];
function perfMonitor(realDt) {
  if (document.hidden) return;
  perf.t += realDt; perf.frames++;
  if (perf.t < 2.5) return;
  const fps = perf.frames / perf.t;
  perf.t = 0; perf.frames = 0;
  if (fps < 40 && perf.step < PERF_STEPS.length) { PERF_STEPS[perf.step++](perf); applyPerf(); }
}

// ---------- darkening (big attacks), flashes and frost: overlays above the background ----------
const DIM = { v: 0, target: 0 };
const grade = { flash: { value: 0 }, flashColor: { value: { hex: 0xffffff, setHex(h) { this.hex = h; } } }, frost: { value: 0 } };
function updateGrade(dt) {
  DIM.v += (DIM.target - DIM.v) * Math.min(1, dt * 5);
  const f = grade.flash.value, fr = grade.frost.value;
  gradeOv.style.background = f > .01 ? css(grade.flashColor.value.hex) : fr > .01 ? 'rgba(200,240,255,1)' : 'transparent';
  gradeOv.style.opacity = f > .01 ? Math.min(1, f) : fr > .01 ? fr * .35 : 0;
}

// ---------- sprites: drawn shapes that live in the world (fireballs, props, waves, clouds...) ----------
// draw(g, o) works in world units with y pointing down (so "up" is negative y); position is the sprite's origin
class Sprite {
  constructor(draw, o = {}) { this.draw = draw; this.position = V(); this.rotation = { x: 0, y: 0, z: 0 }; this.scale = V(1, 1, 1); this.visible = true; this.opacity = 1; this.userData = {}; this.children = []; this.add2 = !!o.add; this.front = o.front !== false; this.flipX = 1; Object.assign(this, o.props || {}); }
  add(...c) { this.children.push(...c); return this; }
}
const scene = { list: new Set(), add(...os) { os.forEach(o => { if (o instanceof Sprite) this.list.add(o); }); }, remove(o) { this.list.delete(o); } };
function sprite(draw, o) { const s = new Sprite(draw, o); scene.add(s); return s; }
function disposeObj(o) { if (!o) return; if (o.dispose) return o.dispose(); scene.remove(o); }
const _sp = {};
function drawSprites(g, front) {
  for (const o of scene.list) {
    if (!o.visible || o.front !== front) continue;
    toScreen(o.position.x, o.position.y, o.position.z || 0, _sp);
    g.save(); g.translate(_sp.x, _sp.y); g.rotate(-o.rotation.z); g.scale(_sp.s * o.scale.x * o.flipX * Math.cos(o.rotation.y || 0) || .001, _sp.s * o.scale.y);
    g.globalAlpha = Math.max(0, Math.min(1, o.opacity)); if (o.add2) g.globalCompositeOperation = 'lighter';
    try { o.draw(g, o); } catch (e) { console.error(e); scene.remove(o); }
    g.restore();
  }
}

// ---------- particles: a pool drawn on the effects canvas ----------
const PRESETS = {
  dot: { add: 0, tile: 0, size: [.18, .06], life: [.5, .9], speed: [1, 3], grav: 4, drag: .6 },
  glow: { add: 1, tile: 2, size: [.5, 1.2], life: [.25, .45], speed: [0, .3], grav: 0, drag: 2 },
  spark: { add: 1, tile: 1, size: [.22, .05], life: [.25, .55], speed: [3, 7], grav: 7, drag: 1.4 },
  ember: { add: 1, tile: 0, size: [.1, .03], life: [.8, 1.6], speed: [.3, 1.2], grav: -1.2, drag: .5, wob: .4 },
  fire: { add: 1, tile: 8, size: [.35, .8], life: [.3, .6], speed: [.4, 1.4], grav: -3, drag: 2, color2: 0x7a1400 },
  smoke: { add: 0, tile: 2, size: [.4, 1.3], life: [.8, 1.5], speed: [.3, 1], grav: -.6, drag: 1.6, alpha: .5 },
  splash: { add: 0, tile: 6, size: [.17, .08], life: [.5, .9], speed: [2, 5], grav: 9, drag: .3, up: 2.5 },
  mist: { add: 0, tile: 2, size: [.8, 2], life: [1, 1.8], speed: [.2, .8], grav: -.2, drag: 1, alpha: .35 },
  shard: { add: 0, tile: 3, size: [.24, .14], life: [.6, 1], speed: [3, 6.5], grav: 9, drag: .3, spin: 9 },
  snowpuff: { add: 0, tile: 2, size: [.45, 1.2], life: [.6, 1.1], speed: [1, 3], grav: .4, drag: 2.6, alpha: .9 },
  flake: { add: 0, tile: 4, size: [.14, .1], life: [.8, 1.4], speed: [1, 3], grav: 1, drag: 1, spin: 3, wob: .6 },
  petal: { add: 0, tile: 5, size: [.14, .12], life: [1.2, 2], speed: [.5, 2], grav: .6, drag: 1, spin: 4, wob: .8 },
  confetti: { add: 0, tile: 5, size: [.12, .1], life: [1.4, 2.2], speed: [3, 6], grav: 4, drag: 1.2, spin: 12, wob: 1.2, up: 3 },
  ring: { add: 1, tile: 7, size: [.3, 3.2], life: [.35, .45], speed: [0, 0], grav: 0, drag: 0 },
  magic: { add: 1, tile: 9, size: [.16, .02], life: [.5, 1], speed: [.3, 1.5], grav: -1.5, drag: 1, spin: 3 },
  bubble: { add: 0, tile: 7, size: [.08, .16], life: [.6, 1.1], speed: [.3, 1], grav: -1.5, drag: 1, alpha: .8, wob: .5 },
  dust: { add: 0, tile: 2, size: [.3, .9], life: [.5, .9], speed: [.5, 2], grav: -.2, drag: 3, alpha: .45 },
  tear: { add: 0, tile: 6, size: [.07, .06], life: [.5, .8], speed: [.3, .8], grav: 5, drag: .2, alpha: 1 },
};
const PRESET_COLORS = {
  dot: [0xffffff], glow: [0xffe2a0], spark: [0xfff0b0, 0xffb040], ember: [0xff8a2a, 0xffc14a, 0xff5a1a], fire: [0xffd060, 0xff8a1a, 0xffb030],
  smoke: [0x4a4550, 0x5a5560, 0x33303a], splash: [0x9fd8ff, 0xffffff, 0x3aa0ff], mist: [0xe8f6ff], shard: [0xdff4ff, 0xa9dcff, 0xffffff],
  snowpuff: [0xffffff, 0xeaf4ff], flake: [0xffffff], petal: [0xffb7d5, 0xffd1e3], confetti: [0xff5b4b, 0x3a86ff, 0xffd76a, 0x3fbf5a, 0xa24bff, 0xffffff],
  ring: [0xffffff], magic: [0x9ffcff, 0xffffff, 0xd7a8ff], bubble: [0xcff0ff], dust: [0xc8b090, 0xa89070], tear: [0x6ec8ff],
};
const PMAX = 1800, parts = [];
// soft round sprites (puffs, fire, glows) are pre-drawn once per colour
const puffCache = {};
function puffImg(col, hard) {
  const key = col + (hard ? 'h' : '');
  if (puffCache[key]) return puffCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), [r, gg, b] = rgbOf(col);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${r},${gg},${b},1)`); gr.addColorStop(hard ? .55 : .35, `rgba(${r},${gg},${b},${hard ? .9 : .55})`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return puffCache[key] = c;
}
function emit(type, pos, n = 10, o = {}) {
  const P = PRESETS[type];
  if (!P || !pos) return;
  n = Math.max(o.min || 0, Math.round(n * perf.particles * (o.scale ?? 1)));
  const cols = o.colors || PRESET_COLORS[type];
  const smul = o.size ?? 1, spd = o.speed ?? 1, spread = o.spread ?? 0, dir = o.dir;
  for (let i = 0; i < n; i++) {
    if (parts.length >= PMAX) parts.shift();
    let vx = rnd(-1, 1), vy = rnd(-1, 1), vz = rnd(-1, 1);
    const l = Math.hypot(vx, vy, vz) || 1, s = rnd(P.speed[0], P.speed[1]) * spd / l;
    vx *= s; vy *= s; vz *= s;
    if (dir) { const k = o.cone ?? .35; vx = dir.x * s * l + vx * k; vy = dir.y * s * l + vy * k; vz = (dir.z || 0) * s * l + vz * k; }
    vy += (o.up ?? P.up ?? 0) * rnd(.6, 1.2);
    parts.push({ x: pos.x + rnd(-spread, spread), y: pos.y + rnd(-spread, spread) * (o.flat ? .2 : 1), z: (pos.z || 0) + rnd(-spread, spread) * .3, vx, vy, vz: vz * .3,
      col: css(cols[i % cols.length]), c2: o.color2 ?? P.color2, life: rnd(P.life[0], P.life[1]) * (o.life ?? 1), age: 0,
      s0: P.size[0] * smul * rnd(.7, 1.3), s1: P.size[1] * smul * rnd(.7, 1.3), alpha: o.alpha ?? P.alpha ?? 1, grav: o.grav ?? P.grav, drag: o.drag ?? P.drag,
      tile: P.tile, add: P.add, rot: rnd(0, 6.28), rotV: (P.spin || 0) * rnd(-1, 1), wob: o.wob ?? P.wob ?? 0, ph: rnd(0, 6) });
  }
}
// older code: a soft burst in the given colours
function burst(pos, n, colors, { speed = 3, size = .08, life = .8, grav = 4, up = 1 } = {}) {
  n = Math.round(n * perf.particles);
  for (let i = 0; i < n; i++) {
    if (parts.length >= PMAX) parts.shift();
    let vx = rnd(-1, 1), vy = rnd(-1, 1), vz = rnd(-1, 1); const l = Math.hypot(vx, vy, vz) || 1, s = speed * rnd(.4, 1) / l, sz = size * 2.6 * rnd(.6, 1.4);
    parts.push({ x: pos.x, y: pos.y, z: pos.z || 0, vx: vx * s, vy: vy * s + up, vz: 0, col: css(colors[i % colors.length]), life: life * rnd(.6, 1.2), age: 0, s0: sz, s1: sz * .4, alpha: 1, grav, drag: 0, tile: 0, add: 0, rot: 0, rotV: 0, wob: 0, ph: 0 });
  }
}
function updateParticles(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.age += dt;
    if (p.age >= p.life) { parts.splice(i, 1); continue; }
    const dr = Math.exp(-p.drag * dt);
    p.vx *= dr; p.vy = p.vy * dr - p.grav * dt; p.vz *= dr;
    p.x += p.vx * dt + (p.wob ? Math.sin(p.age * 6 + p.ph) * p.wob * dt : 0); p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.rotV * dt;
  }
}
const _pp = {};
function drawParticles(g) {
  for (const p of parts) {
    const u = p.age / p.life, size = (p.s0 + (p.s1 - p.s0) * u);
    toScreen(p.x, p.y, p.z, _pp); const r = Math.max(.6, size * _pp.s * .5), x = _pp.x, y = _pp.y;
    const a = p.alpha * (u < .1 ? u / .1 : 1 - Math.max(0, (u - .5) / .5));
    if (a <= .01) continue;
    g.globalAlpha = a; g.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
    switch (p.tile) {
      case 0: g.fillStyle = p.col; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); break;
      case 1: { const sp = Math.hypot(p.vx, p.vy) || 1, k = Math.min(3, sp * .06) * _pp.s * .5; g.strokeStyle = p.col; g.lineWidth = Math.max(1, r * .7); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - p.vx / sp * k, y + p.vy / sp * k); g.stroke(); break; }
      case 2: g.drawImage(puffImg(p.col), x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8); break;
      case 8: g.drawImage(puffImg(u > .45 && p.c2 ? css(p.c2) : p.col, true), x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); break;
      case 3: g.save(); g.translate(x, y); g.rotate(p.rot); g.fillStyle = p.col; g.strokeStyle = 'rgba(20,40,70,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -r * 1.4); g.lineTo(r * .7, r); g.lineTo(-r * .7, r * .6); g.closePath(); g.fill(); g.stroke(); g.restore(); break;
      case 4: g.save(); g.translate(x, y); g.rotate(p.rot); g.strokeStyle = p.col; g.lineWidth = Math.max(1, r * .35); g.beginPath(); for (let k = 0; k < 3; k++) { const an = k * 1.047; g.moveTo(-Math.cos(an) * r, -Math.sin(an) * r); g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.stroke(); g.restore(); break;
      case 5: g.save(); g.translate(x, y); g.rotate(p.rot); g.scale(1, Math.abs(Math.sin(p.rot * 1.7)) + .15); g.fillStyle = p.col; g.fillRect(-r, -r * .6, r * 2, r * 1.2); g.restore(); break;
      case 6: g.fillStyle = p.col; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .35, 0, 6.283); g.fill(); break;
      case 7: g.strokeStyle = p.col; g.lineWidth = Math.max(1, r * (p.s1 > p.s0 ? .12 : .3)); g.beginPath(); g.arc(x, y, r, 0, 6.283); g.stroke(); break;
      case 9: g.fillStyle = p.col; g.save(); g.translate(x, y); g.rotate(p.rot); g.beginPath(); g.moveTo(0, -r * 1.6); g.lineTo(r * .4, 0); g.lineTo(0, r * 1.6); g.lineTo(-r * .4, 0); g.closePath(); g.moveTo(-r * 1.6, 0); g.lineTo(0, r * .4); g.lineTo(r * 1.6, 0); g.lineTo(0, -r * .4); g.closePath(); g.fill(); g.restore(); break;
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// screen-space effects drawn on top: speed lines, impact frames (filled by effects2d.js)
const screenFx = [];
// one frame of the stage
function renderStage(dt) {
  updateGrade(dt);
  const pr = perf.pr;
  bgG.setTransform(pr, 0, 0, pr, 0, 0);
  if (typeof drawDojo === 'function') drawDojo(bgG, dt); else { bgG.fillStyle = '#120c14'; bgG.fillRect(0, 0, VIEW.W, VIEW.H); }
  drawSprites(bgG, false);
  if (DIM.v > .01) { bgG.fillStyle = `rgba(6,3,12,${DIM.v * .82})`; bgG.fillRect(0, 0, VIEW.W, VIEW.H); }
  fxG.setTransform(pr, 0, 0, pr, 0, 0); fxG.clearRect(0, 0, VIEW.W, VIEW.H);
  drawSprites(fxG, true);
  drawParticles(fxG);
  for (let i = screenFx.length - 1; i >= 0; i--) if (!screenFx[i](fxG, dt)) screenFx.splice(i, 1);
  fxG.globalAlpha = 1; fxG.globalCompositeOperation = 'source-over';
}
