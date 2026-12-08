
// ---------- settings & graphics quality ----------
S.settings = Object.assign({ music: .8, sfx: .9, quality: 'auto', skipCutscenes: false, retro: true, crt: false, announcer: true, voice: .9 }, S.settings || {});
const isTouch = matchMedia('(pointer: coarse)').matches;
const QUALITY = {
  low: { pr: Math.min(devicePixelRatio, 1) * .75, shadow: 0, bloom: false, aa: false, particles: .35, lite: true }, // lower resolution, no shadows/bloom/AA, fewer particles, no screen filters
  medium: { pr: Math.min(devicePixelRatio, 1.5), shadow: 1024, bloom: true, aa: true, particles: .75 },
  high: { pr: Math.min(devicePixelRatio, 2), shadow: 2048, bloom: true, aa: true, particles: 1 },
};
const qualityName = () => S.settings.quality === 'auto' ? (isTouch ? 'medium' : 'high') : S.settings.quality;
// perf.* is what is actually used; the auto-scaler lowers it when frames get slow
const perf = { particles: 1, shadow: 2048, bloom: true, pr: 1, aa: true, t: 0, frames: 0, step: 0 };

// ---------- renderer & post-processing ----------
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x2b1b10, 18, 60);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 160);
const CAM_POS = new THREE.Vector3(0, 2.3, 8), CAM_LOOK = new THREE.Vector3(0, .6, 0);
camera.position.copy(CAM_POS);
camera.lookAt(CAM_LOOK);
scene.add(camera);
// cards live in their own scene, drawn after the glow pass so they stay crisp and never shake with the camera
const uiScene = new THREE.Scene();
const uiCam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 50);
uiScene.add(uiCam);
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, time: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, sat: { value: 1 }, contrast: { value: 1 },
    lift: { value: 0 }, vignette: { value: .35 }, darken: { value: 0 }, flash: { value: 0 }, flashColor: { value: new THREE.Color(1, 1, 1) },
    shimmer: { value: 0 }, frost: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time, sat, contrast, lift, vignette, darken, flash, shimmer, frost;
    uniform vec3 tint, flashColor; varying vec2 vUv;
    void main(){
      vec2 uv = vUv;
      if (shimmer > 0.0) { // heat haze, strongest near the bottom of the screen
        float m = smoothstep(0.75, 0.0, uv.y) * shimmer;
        uv += vec2(sin(uv.y * 90.0 + time * 7.0), cos(uv.x * 70.0 + time * 5.0)) * 0.0016 * m;
      }
      vec3 c = texture2D(tDiffuse, uv).rgb;
      vec3 hi = max(c - 0.82, 0.0); c = min(c, 0.82) + hi / (1.0 + hi * 2.2); // soft highlight roll-off instead of a hard clip
      c = c + lift;
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, sat);
      c = (c - 0.5) * contrast + 0.5;
      c *= tint;
      float d = distance(vUv, vec2(0.5));
      c *= 1.0 - vignette * smoothstep(0.35, 0.85, d);
      c *= 1.0 - darken * (0.55 + 0.45 * smoothstep(0.15, 0.7, d));
      if (frost > 0.0) { float e = smoothstep(0.3, 0.75, d); c = mix(c, vec3(0.8, 0.93, 1.0), frost * e * 0.8); }
      c = mix(c, flashColor, clamp(flash, 0.0, 1.0));
      gl_FragColor = vec4(c, 1.0);
    }`,
};
// render in high dynamic range where possible, so only truly bright things (lava, lanterns, fire, magic) glow
const ext = renderer.extensions, caps = renderer.capabilities;
const HDR = caps.isWebGL2 ? (ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float')) : (ext.has('OES_texture_half_float') && ext.has('EXT_color_buffer_half_float'));
const composer = new THREE.EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: HDR ? THREE.HalfFloatType : THREE.UnsignedByteType, format: THREE.RGBAFormat }));
const renderPass = new THREE.RenderPass(scene, camera);
const BLOOM_T = HDR ? 1.45 : .96;
const bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .6, .5, BLOOM_T);
const uiPass = new THREE.RenderPass(uiScene, uiCam);
uiPass.clear = false; uiPass.clearDepth = true;
const gradePass = new THREE.ShaderPass(GradeShader);
const fxaaPass = new THREE.ShaderPass(THREE.FXAAShader);
// retro filter (before the cards are drawn, so cards stay sharp): chunky pixels, 15-bit colour with ordered dither
const RetroShader = { uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1, 1) }, px: { value: 2 }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; uniform float px, time; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec2 o = px * .45 / res; // an old console screenshot: a slight soft blur, muted colours, faint grain
      vec4 c = texture2D(tDiffuse, vUv) * .4 + (texture2D(tDiffuse, vUv + vec2(o.x, o.y)) + texture2D(tDiffuse, vUv - vec2(o.x, o.y)) + texture2D(tDiffuse, vUv + vec2(o.x, -o.y)) + texture2D(tDiffuse, vUv + vec2(-o.x, o.y))) * .15;
      float l = dot(c.rgb, vec3(.299, .587, .114)); vec3 col = mix(vec3(l), c.rgb, .86);
      col = col * .94 + .028; col += (h(vUv * res + fract(time) * 91.0) - .5) * .035;
      gl_FragColor = vec4(col, c.a); }` };
const retroPass = new THREE.ShaderPass(RetroShader);
// optional CRT: scanlines, an aperture grille, a little colour fringing and a soft glow
const CRTShader = { uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1, 1) }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; uniform float time; varying vec2 vUv;
    void main(){ vec2 uv = vUv; vec2 o = (uv - .5) * vec2(1.6 / res.x, 0.0);
      vec3 c = vec3(texture2D(tDiffuse, uv + o).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - o).b);
      float line = .82 + .18 * sin(uv.y * res.y * 1.5708 * 1.333);
      float mask = .9 + .1 * sin(uv.x * res.x * 2.0944);
      float roll = .985 + .015 * sin(uv.y * 6.0 - time * 1.5);
      vec2 v = uv * (1.0 - uv); float vig = pow(v.x * v.y * 16.0, .18);
      gl_FragColor = vec4(c * line * mask * roll * vig * 1.12, 1.0); }` };
const crtPass = new THREE.ShaderPass(CRTShader);
[renderPass, bloomPass, retroPass, uiPass, gradePass, fxaaPass, crtPass].forEach(p => composer.addPass(p));
function applyRetro() { retroPass.enabled = !!S.settings.retro; crtPass.enabled = !!S.settings.crt; document.body.classList.toggle('crt', !!S.settings.crt); }
const grade = gradePass.uniforms;

function applyQuality() {
  const Q = QUALITY[qualityName()];
  Object.assign(perf, { particles: Q.particles, shadow: Q.shadow, bloom: Q.bloom, pr: Q.pr, aa: Q.aa, lite: !!Q.lite, step: 0, t: 0, frames: 0 });
  applyPerf();
}
function applyPerf() {
  renderer.setPixelRatio(perf.pr);
  composer.setPixelRatio(perf.pr);
  bloomPass.enabled = perf.bloom;
  fxaaPass.enabled = perf.aa;
  renderer.shadowMap.enabled = perf.shadow > 0;
  if (typeof sun !== 'undefined') {
    sun.castShadow = perf.shadow > 0;
    if (perf.shadow && sun.shadow.mapSize.x !== perf.shadow) {
      sun.shadow.mapSize.set(perf.shadow, perf.shadow);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    }
  }
  scene.traverse(o => { if (o.material && o.material.needsUpdate !== undefined && o.isMesh) o.material.needsUpdate = true; });
  resizeRender();
}
function resizeRender() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.resolution.set(w, h);
  fxaaPass.uniforms.resolution.value.set(1 / (w * perf.pr), 1 / (h * perf.pr));
  retroPass.uniforms.res.value.set(w * perf.pr, h * perf.pr); retroPass.uniforms.px.value = Math.max(1, perf.pr * 1.6);
  crtPass.uniforms.res.value.set(w * perf.pr, h * perf.pr);
  for (const c of [camera, uiCam]) { c.aspect = w / h; c.updateProjectionMatrix(); }
  PART.scale.value = h * perf.pr / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
}
// slow computer? step quality down a notch at a time (never back up during a session)
const PERF_STEPS = [p => p.particles = Math.max(.35, p.particles * .7), p => p.shadow = Math.min(p.shadow, 1024),
  p => p.pr = Math.min(p.pr, 1.25), p => p.bloom = false, p => p.shadow = 512, p => p.pr = 1, p => p.shadow = 0, p => p.particles = .3];
function perfMonitor(realDt) {
  if (document.hidden) return;
  perf.t += realDt; perf.frames++;
  if (perf.t < 2.5) return;
  const fps = perf.frames / perf.t;
  perf.t = 0; perf.frames = 0;
  if (fps < 40 && perf.step < PERF_STEPS.length) { PERF_STEPS[perf.step++](perf); applyPerf(); }
}

// ---------- cartoon (toon) materials with rim light, and outlines ----------
const toonRamp = (() => {
  const t = new THREE.DataTexture(new Uint8Array([88, 150, 215, 255]), 4, 1, THREE.LuminanceFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
})();
const RIM = { rimColor: { value: new THREE.Color(0xfff0d0) }, rimPower: { value: .4 } };
function rimCompile(sh) {
  sh.uniforms.rimColor = RIM.rimColor; sh.uniforms.rimPower = RIM.rimPower;
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimColor; uniform float rimPower;')
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float rimT = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
        totalEmissiveRadiance += rimColor * smoothstep(0.6, 0.92, rimT) * rimPower; }`);
}
const TOON_KEYS = ['map', 'side', 'transparent', 'opacity', 'emissive', 'emissiveIntensity', 'emissiveMap', 'alphaMap', 'depthWrite', 'vertexColors', 'fog', 'flatShading', 'alphaTest'];
function toon(color, o = {}) {
  const opts = { color, gradientMap: toonRamp };
  for (const k of TOON_KEYS) if (o[k] !== undefined) opts[k] = o[k];
  const m = new THREE.MeshToonMaterial(opts);
  if (o.rim !== false) { m.onBeforeCompile = rimCompile; m.customProgramCacheKey = () => 'rim'; }
  return m;
}
const outlineMat = new THREE.ShaderMaterial({
  uniforms: { color: { value: new THREE.Color(0x1b1424) }, thick: { value: .0042 } },
  vertexShader: `uniform float thick; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normal); mv.xyz += n * thick * clamp(-mv.z, 2.0, 14.0); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: 'uniform vec3 color; void main(){ gl_FragColor = vec4(color, 1.0); }',
  side: THREE.BackSide,
});
function outline(mesh, k = 1) {
  let m = outlineMat;
  if (k !== 1) { m = outlineMat.clone(); m.uniforms.thick.value = outlineMat.uniforms.thick.value * k; m.uniforms.color = outlineMat.uniforms.color; }
  const o = new THREE.Mesh(mesh.geometry, m);
  o.raycast = () => {}; o.castShadow = false; o.userData.outline = true;
  mesh.add(o);
  return o;
}

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xfff2dd, 0x553322, 0.85);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 0.8);
sun.position.set(3, 8, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004; sun.shadow.normalBias = .02;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -4, near: 1, far: 30 });
scene.add(sun);
// one reusable light for fireballs, so no lights get added mid-game
const fxLight = new THREE.PointLight(0xff8a2a, 0, 7);
scene.add(fxLight);
// soft dark blob under each penguin, for a grounded "ambient occlusion" feel
const blobTex = canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(.55, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
function blobShadow() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: .6 }));
  m.rotation.x = -Math.PI / 2; m.position.y = .012; m.renderOrder = 1;
  scene.add(m);
  return m;
}

// ---------- particles (one fast pooled system, many looks) ----------
const atlasTex = canvasTex(256, 128, g => {
  const T = 64, cell = (i, fn) => { g.save(); g.translate((i % 4) * T + T / 2, Math.floor(i / 4) * T + T / 2); fn(); g.restore(); };
  const rad = (r, stops) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  cell(0, () => { g.fillStyle = rad(30, [[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-32, -32, 64, 64); });
  cell(1, () => { // spark: hot core and a four-point star
    g.fillStyle = rad(26, [[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-32, -32, 64, 64);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -30); g.lineTo(3, 0); g.lineTo(0, 30); g.lineTo(-3, 0); g.fill();
    g.beginPath(); g.moveTo(-30, 0); g.lineTo(0, 3); g.lineTo(30, 0); g.lineTo(0, -3); g.fill();
  });
  cell(2, () => { // puffy smoke
    for (let i = 0; i < 9; i++) { const x = Math.cos(i * 2.4) * 10 * (i % 3 / 2), y = Math.sin(i * 2.4) * 10 * (i % 3 / 2); g.fillStyle = rad(20, [[0, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]); g.save(); g.translate(x, y); g.fillRect(-24, -24, 48, 48); g.restore(); }
  });
  cell(3, () => { // ice shard
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(0, -28); g.lineTo(9, 6); g.lineTo(0, 28); g.lineTo(-7, 2); g.closePath(); g.fill();
    g.fillStyle = 'rgba(180,220,255,.9)'; g.beginPath(); g.moveTo(0, -28); g.lineTo(9, 6); g.lineTo(0, 10); g.closePath(); g.fill();
  });
  cell(4, () => { // snowflake
    g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.lineCap = 'round';
    for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -24); g.moveTo(0, -14); g.lineTo(6, -20); g.moveTo(0, -14); g.lineTo(-6, -20); g.stroke(); }
  });
  cell(5, () => { // petal
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -24); g.bezierCurveTo(18, -12, 14, 18, 0, 24); g.bezierCurveTo(-14, 18, -18, -12, 0, -24); g.fill();
  });
  cell(6, () => { // droplet
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(0, -24); g.bezierCurveTo(14, -2, 14, 20, 0, 20); g.bezierCurveTo(-14, 20, -14, -2, 0, -24); g.fill();
    g.fillStyle = 'rgba(255,255,255,1)'; ell(g, -4, 6, 3, 5);
  });
  cell(7, () => { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 25, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.stroke(); });
});
const PART = { scale: { value: 500 }, map: { value: atlasTex } };
const PART_VS = `attribute vec3 aColor; attribute float aSize, aAlpha, aTile, aRot; uniform float scale;
  varying vec3 vColor; varying float vAlpha, vTile, vRot;
  void main(){ vColor = aColor; vAlpha = aAlpha; vTile = aTile; vRot = aRot;
    vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * scale / max(0.1, -mv.z); }`;
const PART_FS = `uniform sampler2D map; varying vec3 vColor; varying float vAlpha, vTile, vRot;
  void main(){ if (vAlpha < 0.004) discard;
    vec2 p = gl_PointCoord - 0.5; float c = cos(vRot), s = sin(vRot);
    p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) * 0.98 + 0.5;
    if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) discard;
    float tx = mod(vTile, 4.0), ty = floor(vTile / 4.0);
    vec4 t = texture2D(map, vec2((tx + p.x) / 4.0, 1.0 - (ty + p.y) / 2.0));
    gl_FragColor = vec4(vColor * t.rgb, t.a * vAlpha); }`;
function partMaterial(blending) {
  return new THREE.ShaderMaterial({ uniforms: PART, vertexShader: PART_VS, fragmentShader: PART_FS, transparent: true, depthWrite: false, blending });
}
class Pool {
  constructor(cap, blending, parent = scene) {
    this.cap = cap; this.next = 0;
    const F = n => new Float32Array(cap * n);
    Object.assign(this, { pos: F(3), vel: F(3), col: F(3), col2: F(3), size: F(1), alpha: F(1), tile: F(1), rot: F(1),
      life: F(1), max: F(1), s0: F(1), s1: F(1), a0: F(1), grav: F(1), drag: F(1), rotV: F(1), wob: F(1) });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aTile', new THREE.BufferAttribute(this.tile, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aRot', new THREE.BufferAttribute(this.rot, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = g; this.live = 0;
    this.points = new THREE.Points(g, partMaterial(blending));
    this.points.frustumCulled = false; this.points.renderOrder = 5;
    parent.add(this.points);
  }
  spawn(x, y, z, vx, vy, vz, o) {
    const i = this.next; this.next = (i + 1) % this.cap;
    const i3 = i * 3;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z;
    this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz;
    const c = o.color, c2 = o.color2 || c;
    this.col[i3] = this.col2[i3] = c.r; this.col[i3 + 1] = this.col2[i3 + 1] = c.g; this.col[i3 + 2] = this.col2[i3 + 2] = c.b;
    this.col2[i3] = c2.r; this.col2[i3 + 1] = c2.g; this.col2[i3 + 2] = c2.b;
    this.life[i] = this.max[i] = o.life; this.s0[i] = o.s0; this.s1[i] = o.s1; this.a0[i] = o.alpha;
    this.grav[i] = o.grav; this.drag[i] = o.drag; this.tile[i] = o.tile; this.rot[i] = o.rot; this.rotV[i] = o.rotV; this.wob[i] = o.wob || 0;
    this.size[i] = 0; this.alpha[i] = 0;
    this.live = this.cap;
  }
  update(dt, t) {
    if (!this.live) return;
    let alive = 0;
    for (let i = 0; i < this.cap; i++) {
      if (this.life[i] <= 0) continue;
      const L = (this.life[i] -= dt);
      if (L <= 0) { this.alpha[i] = 0; this.size[i] = 0; continue; }
      alive++;
      const i3 = i * 3, M = this.max[i], age = 1 - L / M;
      const dr = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[i3] *= dr; this.vel[i3 + 2] *= dr; this.vel[i3 + 1] = this.vel[i3 + 1] * dr - this.grav[i] * dt;
      const w = this.wob[i];
      this.pos[i3] += (this.vel[i3] + (w ? Math.sin(t * 2.3 + i) * w : 0)) * dt;
      this.pos[i3 + 1] += this.vel[i3 + 1] * dt;
      this.pos[i3 + 2] += this.vel[i3 + 2] * dt;
      this.rot[i] += this.rotV[i] * dt;
      this.size[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * age;
      this.alpha[i] = this.a0[i] * Math.min(1, (M - L) / .07) * Math.min(1, L / (M * .45));
      if (this.col2[i3] !== this.col[i3] || this.col2[i3 + 1] !== this.col[i3 + 1]) { // colour shifts over life (fire cools down)
        const k = dt / Math.max(.05, L);
        for (let j = 0; j < 3; j++) this.col[i3 + j] += (this.col2[i3 + j] - this.col[i3 + j]) * Math.min(1, k);
      }
    }
    this.live = alive;
    const a = this.geo.attributes;
    a.position.needsUpdate = a.aColor.needsUpdate = a.aSize.needsUpdate = a.aAlpha.needsUpdate = a.aRot.needsUpdate = a.aTile.needsUpdate = true;
  }
}
const poolAdd = new Pool(3000, THREE.AdditiveBlending), poolNorm = new Pool(3000, THREE.NormalBlending);
const C = h => new THREE.Color(h);
const PRESETS = {
  dot: { pool: poolNorm, tile: 0, size: [.18, .06], life: [.5, .9], speed: [1, 3], grav: 4, drag: .6 },
  glow: { pool: poolAdd, tile: 0, size: [.5, 1.2], life: [.25, .45], speed: [0, .3], grav: 0, drag: 2 },
  spark: { pool: poolAdd, tile: 1, size: [.22, .05], life: [.25, .55], speed: [3, 7], grav: 7, drag: 1.4 },
  ember: { pool: poolAdd, tile: 0, size: [.1, .03], life: [.8, 1.6], speed: [.3, 1.2], grav: -1.2, drag: .5, wob: .4 },
  fire: { pool: poolAdd, tile: 2, size: [.35, .8], life: [.3, .6], speed: [.4, 1.4], grav: -3, drag: 2, color2: 0x7a1400 },
  smoke: { pool: poolNorm, tile: 2, size: [.4, 1.3], life: [.8, 1.5], speed: [.3, 1], grav: -.6, drag: 1.6, alpha: .5 },
  splash: { pool: poolNorm, tile: 6, size: [.17, .08], life: [.5, .9], speed: [2, 5], grav: 9, drag: .3, up: 2.5 },
  mist: { pool: poolNorm, tile: 2, size: [.8, 2], life: [1, 1.8], speed: [.2, .8], grav: -.2, drag: 1, alpha: .35 },
  shard: { pool: poolNorm, tile: 3, size: [.24, .14], life: [.6, 1], speed: [3, 6.5], grav: 9, drag: .3, spin: 9 },
  snowpuff: { pool: poolNorm, tile: 2, size: [.45, 1.2], life: [.6, 1.1], speed: [1, 3], grav: .4, drag: 2.6, alpha: .9 },
  flake: { pool: poolNorm, tile: 4, size: [.14, .1], life: [.8, 1.4], speed: [1, 3], grav: 1, drag: 1, spin: 3, wob: .6 },
  petal: { pool: poolNorm, tile: 5, size: [.14, .12], life: [1.2, 2], speed: [.5, 2], grav: .6, drag: 1, spin: 4, wob: .8 },
  confetti: { pool: poolNorm, tile: 5, size: [.12, .1], life: [1.4, 2.2], speed: [3, 6], grav: 4, drag: 1.2, spin: 12, wob: 1.2, up: 3 },
  ring: { pool: poolAdd, tile: 7, size: [.3, 3.2], life: [.35, .45], speed: [0, 0], grav: 0, drag: 0 },
  magic: { pool: poolAdd, tile: 1, size: [.16, .02], life: [.5, 1], speed: [.3, 1.5], grav: -1.5, drag: 1, spin: 3 },
  bubble: { pool: poolNorm, tile: 7, size: [.08, .16], life: [.6, 1.1], speed: [.3, 1], grav: -1.5, drag: 1, alpha: .8, wob: .5 },
  dust: { pool: poolNorm, tile: 2, size: [.3, .9], life: [.5, .9], speed: [.5, 2], grav: -.2, drag: 3, alpha: .45 },
  tear: { pool: poolNorm, tile: 6, size: [.07, .06], life: [.5, .8], speed: [.3, .8], grav: 5, drag: .2, alpha: 1 },
};
const PRESET_COLORS = {
  dot: [0xffffff], glow: [0xffe2a0], spark: [0xfff0b0, 0xffb040], ember: [0xff8a2a, 0xffc14a, 0xff5a1a], fire: [0xffd060, 0xff8a1a, 0xffb030],
  smoke: [0x4a4550, 0x5a5560, 0x33303a], splash: [0x9fd8ff, 0xffffff, 0x3aa0ff], mist: [0xe8f6ff], shard: [0xdff4ff, 0xa9dcff, 0xffffff],
  snowpuff: [0xffffff, 0xeaf4ff], flake: [0xffffff], petal: [0xffb7d5, 0xffd1e3], confetti: [0xff5b4b, 0x3a86ff, 0xffd76a, 0x3fbf5a, 0xa24bff, 0xffffff],
  ring: [0xffffff], magic: [0x9ffcff, 0xffffff, 0xd7a8ff], bubble: [0xcff0ff], dust: [0xc8b090, 0xa89070], tear: [0x6ec8ff],
};
const tmpC = new THREE.Color();
// emit(type, position, count, options): direction-aware spray with per-preset looks
function emit(type, pos, n = 10, o = {}) {
  const P = PRESETS[type];
  if (!P) return;
  n = Math.max(o.min || 0, Math.round(n * perf.particles * (o.scale ?? 1)));
  const cols = o.colors || PRESET_COLORS[type];
  const sm = o.size ?? 1, spd = o.speed ?? 1, spread = o.spread ?? 0, dir = o.dir;
  const c2 = o.color2 ?? P.color2;
  for (let i = 0; i < n; i++) {
    let vx = rnd(-1, 1), vy = rnd(-1, 1), vz = rnd(-1, 1);
    const l = Math.hypot(vx, vy, vz) || 1, s = rnd(P.speed[0], P.speed[1]) * spd / l;
    vx *= s; vy *= s; vz *= s;
    if (dir) { const k = o.cone ?? .35; vx = dir.x * s * l + vx * k; vy = dir.y * s * l + vy * k; vz = dir.z * s * l + vz * k; }
    vy += (o.up ?? P.up ?? 0) * rnd(.6, 1.2);
    const life = rnd(P.life[0], P.life[1]) * (o.life ?? 1);
    tmpC.setHex(cols[i % cols.length]);
    P.pool.spawn(pos.x + rnd(-spread, spread), pos.y + rnd(-spread, spread) * (o.flat ? .2 : 1), pos.z + rnd(-spread, spread), vx, vy, vz, {
      color: tmpC, color2: c2 !== undefined ? new THREE.Color(c2) : null, life, s0: P.size[0] * sm * rnd(.7, 1.3), s1: P.size[1] * sm * rnd(.7, 1.3),
      alpha: (o.alpha ?? P.alpha ?? 1), grav: o.grav ?? P.grav, drag: o.drag ?? P.drag, tile: P.tile, rot: rnd(0, 6.28),
      rotV: (P.spin || 0) * rnd(-1, 1), wob: o.wob ?? P.wob ?? 0,
    });
  }
}
// compatibility with older code: a soft burst in the given colors
function burst(pos, n, colors, { speed = 3, size = .08, life = .8, grav = 4, up = 1 } = {}) {
  const P = PRESETS.dot;
  n = Math.round(n * perf.particles);
  for (let i = 0; i < n; i++) {
    let vx = rnd(-1, 1), vy = rnd(-1, 1), vz = rnd(-1, 1);
    const l = Math.hypot(vx, vy, vz) || 1, s = speed * rnd(.4, 1) / l;
    tmpC.setHex(colors[i % colors.length]);
    const sz = size * 2.6 * rnd(.6, 1.4);
    P.pool.spawn(pos.x, pos.y, pos.z, vx * s, vy * s + up, vz * s, { color: tmpC, life: life * rnd(.6, 1.2), s0: sz, s1: sz * .4, alpha: 1, grav, drag: 0, tile: 0, rot: 0, rotV: 0 });
  }
}
function updateParticles(dt, t) { poolAdd.update(dt, t); poolNorm.update(dt, t); }

// ambient particle fields that belong to a dojo (snow layers, embers, petals, fireflies...)
class Field {
  constructor(parent, { n = 120, tile = 0, colors = [0xffffff], size = .1, box = [-10, 10, 0, 7, -6, 3], vel = [0, -.6, 0], sway = .3, blend = 'norm', alpha = .85, twinkle = 0, spin = 0 }) {
    Object.assign(this, { n, box, vel, sway, twinkle, spin, alpha });
    this.pos = new Float32Array(n * 3); this.seed = new Float32Array(n);
    const col = new Float32Array(n * 3), sz = new Float32Array(n), al = new Float32Array(n), tl = new Float32Array(n), rt = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      this.pos[i * 3] = rnd(box[0], box[1]); this.pos[i * 3 + 1] = rnd(box[2], box[3]); this.pos[i * 3 + 2] = rnd(box[4], box[5]);
      this.seed[i] = Math.random() * 100;
      tmpC.setHex(colors[i % colors.length]); col[i * 3] = tmpC.r; col[i * 3 + 1] = tmpC.g; col[i * 3 + 2] = tmpC.b;
      sz[i] = size * rnd(.6, 1.4); al[i] = alpha; tl[i] = tile; rt[i] = rnd(0, 6.28);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(al, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aTile', new THREE.BufferAttribute(tl, 1));
    g.setAttribute('aRot', new THREE.BufferAttribute(rt, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = g; this.al = al; this.rt = rt;
    this.points = new THREE.Points(g, partMaterial(blend === 'add' ? THREE.AdditiveBlending : THREE.NormalBlending));
    this.points.frustumCulled = false; this.points.renderOrder = 4;
    parent.add(this.points);
  }
  update(dt, t) {
    const b = this.box, v = this.vel, p = this.pos;
    for (let i = 0; i < this.n; i++) {
      const s = this.seed[i], j = i * 3;
      p[j] += (v[0] + Math.sin(t * .8 + s) * this.sway) * dt;
      p[j + 1] += v[1] * (.7 + (s % 1) * .6) * dt;
      p[j + 2] += (v[2] + Math.cos(t * .6 + s) * this.sway * .5) * dt;
      if (p[j + 1] < b[2]) p[j + 1] = b[3]; else if (p[j + 1] > b[3]) p[j + 1] = b[2];
      if (p[j] < b[0]) p[j] = b[1]; else if (p[j] > b[1]) p[j] = b[0];
      if (p[j + 2] < b[4]) p[j + 2] = b[5]; else if (p[j + 2] > b[5]) p[j + 2] = b[4];
      if (this.twinkle) this.al[i] = this.alpha * (.35 + .65 * Math.abs(Math.sin(t * this.twinkle + s)));
      if (this.spin) this.rt[i] += this.spin * dt * ((s % 2) - 1);
    }
    const a = this.geo.attributes;
    a.position.needsUpdate = true;
    if (this.twinkle) a.aAlpha.needsUpdate = true;
    if (this.spin) a.aRot.needsUpdate = true;
  }
}

// ---------- sky dome (gradient, sun or moon glow, stars, aurora) ----------
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: C(0x1a2a4a) }, horizon: { value: C(0xffa060) }, bottom: { value: C(0x201010) }, sunDir: { value: new THREE.Vector3(0, .1, -1) },
    sunColor: { value: C(0xffd090) }, sunSize: { value: 1 }, glow: { value: .5 }, stars: { value: 0 }, aurora: { value: 0 }, time: { value: 0 }, dim: { value: 0 } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `
    uniform vec3 top, horizon, bottom, sunDir, sunColor; uniform float sunSize, glow, stars, aurora, time, dim; varying vec3 vDir;
    float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
    void main(){
      vec3 d = normalize(vDir); float h = d.y;
      vec3 col = h > 0.0 ? mix(horizon, top, pow(smoothstep(0.0, 0.7, h), 0.75)) : mix(horizon, bottom, smoothstep(0.0, -0.25, h));
      float sd = max(dot(d, normalize(sunDir)), 0.0);
      col += sunColor * (pow(sd, 900.0 / (sunSize * sunSize)) * 1.6 + pow(sd, 10.0) * glow * 0.6 + pow(sd, 3.0) * glow * 0.15);
      if (stars > 0.0) { vec3 q = floor(d * 260.0); float s = step(0.9972, hash(q));
        col += vec3(s) * stars * smoothstep(0.02, 0.35, h) * (0.55 + 0.45 * sin(time * 2.5 + hash(q + 3.1) * 40.0)); }
      if (aurora > 0.0) { float a = 0.0; vec3 ac = vec3(0.0);
        for (int i = 0; i < 3; i++) { float fi = float(i);
          float x = d.x * 2.6 + fi * 1.7 + sin(d.x * 4.0 + time * 0.25 + fi) * 0.35;
          float band = exp(-pow((h - 0.2 - 0.07 * fi - 0.05 * sin(x * 2.0 + time * 0.3)) * 11.0, 2.0)) * (0.45 + 0.55 * pow(abs(sin(x * 5.0 + time * 0.4 + fi * 2.0)), 3.0));
          ac += band * mix(vec3(0.15, 1.0, 0.55), vec3(0.65, 0.3, 1.0), fi / 2.0); }
        col += ac * aurora * smoothstep(0.0, 0.12, h); }
      col *= 1.0 - dim * 0.8;
      gl_FragColor = vec4(col, 1.0);
    }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), skyMat);
sky.renderOrder = -10;
scene.add(sky);

// world dimming for dramatic moments (epic attacks, cutscenes)
const DIM = { v: 0, target: 0, base: { hemi: 1, sun: 1 } };
