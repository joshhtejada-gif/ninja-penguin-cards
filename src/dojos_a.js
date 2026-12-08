
// ---------- dojo environments: each one is its own 3D world with near, mid and far layers ----------
const TIME = { value: 0 };
const NOISE_GLSL = `
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + 1.7; a *= 0.5; } return v; }`;
// value noise for building shapes on the CPU
const hashN = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hashN(ix, iy), b = hashN(ix + 1, iy), c = hashN(ix, iy + 1), d = hashN(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function put(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz;
  if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s);
  m.castShadow = !!o.cast; m.receiveShadow = !!o.recv;
  parent.add(m);
  return m;
}
const envToon = (c, o = {}) => toon(c, { rim: false, ...o });
const glowMat = (c, opacity = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: opacity < 1, opacity, fog: false });
const addMat = (c, opacity = .2, map = null) => new THREE.MeshBasicMaterial({ color: c, map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
function vGradTex(stops, w = 8, h = 256) {
  return canvasTex(w, h, g => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
const rayTex = canvasTex(64, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(.5, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gx; g.fillRect(0, 0, w, h);
});
// a jagged mountain range painted on a transparent canvas, for far background layers
function ridgeTex(cols, { peaks = 6, rough = .5, snow = false, seed = 1, w = 1024, h = 256, base = .35 } = {}) {
  return canvasTex(w, h, g => {
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const x = i / 64; let y = 0, a = 1, f = peaks;
      for (let k = 0; k < 4; k++) { y += a * noise2(x * f + seed * 7.3, seed * 3.1 + k); a *= rough; f *= 2.1; }
      pts.push([x * w, h - (base + y * .45) * h]);
    }
    const draw = (dy, style) => { g.beginPath(); g.moveTo(0, h); pts.forEach(([x, y]) => g.lineTo(x, y + dy)); g.lineTo(w, h); g.closePath(); g.fillStyle = style; g.fill(); };
    const gr = g.createLinearGradient(0, h * .2, 0, h); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]);
    draw(0, gr);
    if (snow) { g.save(); g.beginPath(); g.moveTo(0, h); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(w, h); g.closePath(); g.clip();
      g.fillStyle = 'rgba(245,250,255,.95)';
      pts.forEach(([x, y], i) => { if (i % 2 === 0 && y < h * .45) { g.beginPath(); g.moveTo(x - 26, y + 34); g.lineTo(x, y - 2); g.lineTo(x + 26, y + 34); g.lineTo(x + 8, y + 22); g.lineTo(x - 6, y + 30); g.fill(); } });
      g.restore(); }
  });
}
function backdrop(parent, tex, w, h, x, y, z, opacity = 1) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, fog: false }));
  m.position.set(x, y, z); m.renderOrder = -5;
  parent.add(m);
  return m;
}
function rockTexture(c1, c2, cracks = '#120a08') {
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = c1; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = Math.random() < .5 ? c2 : 'rgba(0,0,0,.18)'; g.globalAlpha = rnd(.15, .5); ell(g, rnd(0, w), rnd(0, h), rnd(4, 22), rnd(3, 14), rnd(0, 3)); }
    g.globalAlpha = 1; g.strokeStyle = cracks; g.lineWidth = 2;
    for (let i = 0; i < 18; i++) { g.beginPath(); let x = rnd(0, w), y = rnd(0, h); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += rnd(-30, 30); y += rnd(-30, 30); g.lineTo(x, y); } g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// lumpy rock: a sphere pushed in and out with noise
function rockGeo(r, detail = 2, amt = .3, seed = 0) {
  const geo = new THREE.IcosahedronGeometry(r, detail), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = noise2(v.x * 1.3 + seed, v.y * 1.3 + v.z * .7 + seed); v.multiplyScalar(1 + (n - .5) * amt * 2); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  return geo;
}
const lavaShader = (opacity = 1, scale = .32) => new THREE.ShaderMaterial({
  uniforms: { time: TIME, opacity: { value: opacity }, scale: { value: scale }, heat: { value: 1 } },
  vertexShader: 'varying vec2 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: NOISE_GLSL + `uniform float time, opacity, scale, heat; varying vec2 vW;
    void main(){ vec2 p = vW * scale; float n = fbm(p + vec2(time * 0.05, time * 0.03));
      float n2 = fbm(p * 2.2 - vec2(time * 0.09, -time * 0.02) + n * 1.6);
      vec3 c = mix(vec3(0.35, 0.02, 0.0), vec3(1.0, 0.32, 0.02), smoothstep(0.3, 0.65, n2));
      c = mix(c, vec3(1.0, 0.82, 0.28), smoothstep(0.62, 0.86, n2));
      float crust = smoothstep(0.5, 0.6, fbm(p * 1.3 + 7.0 + time * 0.01));
      c = mix(c, vec3(0.09, 0.03, 0.02), crust * 0.75);
      gl_FragColor = vec4(c * 2.6 * heat, opacity); }`,
  transparent: opacity < 1, depthWrite: opacity >= 1,
});
const fallShader = (lavaFall = false) => new THREE.ShaderMaterial({
  uniforms: { time: TIME, speed: { value: lavaFall ? .6 : 2.2 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: NOISE_GLSL + `uniform float time, speed; varying vec2 vUv;
    void main(){ float x = vUv.x; float edge = smoothstep(0.0, 0.14, x) * smoothstep(1.0, 0.86, x);
      float s = fbm(vec2(x * 7.0, vUv.y * 2.5 + time * speed)); float streak = smoothstep(0.35, 0.78, s);
      ${lavaFall ? 'vec3 c = mix(vec3(0.7, 0.08, 0.0), vec3(1.0, 0.7, 0.2), streak) * 2.6; float a = edge;'
        : 'vec3 c = mix(vec3(0.6, 0.82, 0.95), vec3(1.0), streak); c = mix(c, vec3(1.0), smoothstep(0.14, 0.0, vUv.y)); float a = edge * (0.62 + 0.38 * streak);'}
      gl_FragColor = vec4(c, a * smoothstep(0.0, 0.04, vUv.y)); }`,
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
});
function pendulum(group, amp, speed, phase) { return t => { group.rotation.z = Math.sin(t * speed + phase) * amp; group.rotation.x = Math.cos(t * speed * .7 + phase) * amp * .5; }; }
function paperLantern(parent, x, y, z, color = 0xd9302a, len = 1.4, glow = 0xffb060) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  put(g, new THREE.CylinderGeometry(.012, .012, len, 4), glowMat(0x1a1210), 0, -len / 2, 0);
  const body = put(g, new THREE.SphereGeometry(.36, 20, 14), toon(color, { emissive: glow, emissiveIntensity: 2.2, rim: false }), 0, -len - .38, 0, { s: [1, 1.25, 1] });
  outline(body, .8);
  const cap = new THREE.CylinderGeometry(.2, .22, .08, 14), capM = envToon(0x1a1210);
  put(g, cap, capM, 0, -len - .02, 0); put(g, cap, capM, 0, -len - .79, 0);
  put(g, new THREE.SphereGeometry(.22, 10, 8), glowMat(0xffd9a0, .55), 0, -len - .38, 0);
  return g;
}

function buildClassic() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'classic',
    sky: { top: 0x3a3a78, horizon: 0xffa25a, bottom: 0x3a2018, sunDir: [-.35, .06, -1], sunColor: 0xffc070, sunSize: 1.6, glow: 1, stars: 0, aurora: 0 },
    fog: [0x6a4030, 30, 90], hemi: [0xffe2c4, 0x4a2a30, .52], sun: [0xffc890, .78, [3, 8, 6]], rim: 0xffd2a0, rimPower: .4,
    grade: { tint: [1.06, .98, .9], sat: 1.08, contrast: 1.04, vignette: .42, shimmer: 0 }, bloom: .55 };
  const wood = woodTexture();
  const floorT = wood.clone(); floorT.needsUpdate = true; floorT.repeat.set(7, 5);
  put(G, new THREE.PlaneGeometry(40, 26), envToon(0xffffff, { map: floorT }), 0, 0, 2, { rx: -Math.PI / 2, recv: true });
  // tatami fighting mat
  put(G, new THREE.BoxGeometry(8.4, .07, 4.2), envToon(0xffffff, { map: tatamiTexture() }), 0, .035, 0, { recv: true });
  // back wall: posts, beams, paper doors (two bays slid open to the sunset outside)
  const post = new THREE.BoxGeometry(.38, 6.6, .38), dark = envToon(0x3a2416), paper = shojiTexture('#f6e9cf', '#4a2e1a');
  const paperMat = envToon(0xffffff, { map: paper, emissive: 0x6a3a14, emissiveIntensity: .45 });
  for (const x of [-10.5, -6.5, -2.2, 2.2, 6.5, 10.5]) put(G, post, dark, x, 3.3, -5, { cast: false });
  put(G, new THREE.BoxGeometry(23, .45, .5), dark, 0, 6.4, -5); put(G, new THREE.BoxGeometry(23, .25, .45), dark, 0, .12, -5);
  put(G, new THREE.BoxGeometry(23, .2, .4), dark, 0, 4.9, -5);
  const door = (x, w) => put(G, new THREE.PlaneGeometry(w, 4.7), paperMat, x, 2.5, -5.02);
  door(-8.5, 3.9); door(8.5, 3.9); door(-5.5, 1.8); door(3.3, 1.8); // open bays show the garden between these
  put(G, new THREE.PlaneGeometry(4.4, 6.2), envToon(0x5a3a22, { map: wood }), 0, 3.2, -5.05);
  const scrollM = put(G, new THREE.PlaneGeometry(1.3, 2.6), envToon(0xffffff, { map: scrollTex(DOJOS.classic) }), 0, 3.3, -4.98);
  put(G, new THREE.PlaneGeometry(23, 1.2), envToon(0xffffff, { map: shojiTexture('#f1e2c4', '#4a2e1a', 2) }), 0, 5.7, -5.02);
  // ceiling beams (near layer framing the top of the shot)
  for (const z of [-3, 0, 3]) put(G, new THREE.BoxGeometry(24, .35, .4), dark, 0, 6.6, z);
  put(G, new THREE.PlaneGeometry(26, 14), envToon(0x2a1a10), 0, 6.8, 0, { rx: Math.PI / 2 });
  // side walls
  for (const s of [-1, 1]) put(G, new THREE.PlaneGeometry(14, 7), paperMat, s * 11.5, 3.3, 0, { ry: -s * Math.PI / 2 });
  // outside: garden, cherry tree and far mountains in the sunset (far layer)
  put(G, new THREE.PlaneGeometry(60, 20), envToon(0x5a6a3a), 0, -.05, -16, { rx: -Math.PI / 2 });
  backdrop(G, ridgeTex(['#6a4a78', '#3a2a4a'], { peaks: 4, seed: 2, base: .25 }), 90, 18, 0, 5, -40);
  backdrop(G, ridgeTex(['#8a5a6a', '#5a3a4a'], { peaks: 7, seed: 5, base: .15 }), 70, 12, 0, 2.5, -30);
  cherryTree(G, -4.2, 0, -10.5, 1.2); cherryTree(G, 4.6, 0, -13, .9);
  // sunlight streaming through the open doors, with warm patches on the floor
  const rays = addMat(0xffc27a, .16, rayTex);
  for (const [x, ry] of [[-4, .35], [4.4, .25]]) { const r = put(G, new THREE.PlaneGeometry(2.4, 9), rays, x + 1.3, 2.6, -2.6, { rx: -.95, ry }); r.renderOrder = 6; }
  const patchT = shojiTexture('rgba(255,200,130,.9)', 'rgba(0,0,0,0)', 4, true);
  for (const x of [-2.6, 5.6]) { const p = put(G, new THREE.PlaneGeometry(2, 3.2), addMat(0xffb060, .22, patchT), x, .075, -1.6, { rx: -Math.PI / 2 }); p.renderOrder = 2; }
  // hanging paper lanterns that glow and sway
  [[-4.6, 6.4, -2.4, 0], [0, 6.4, -3.6, 1.3], [4.6, 6.4, -2.4, 2.1]].forEach(([x, y, z, ph]) => { const l = paperLantern(G, x, y, z); upd.push(pendulum(l, .07, 1.1, ph)); });
  // bonsai on a stand, and a taiko drum
  bonsai(G, -6.6, 0, -3.4);
  taiko(G, 6.7, 0, -3.3);
  // petals drifting in through the doors (mid layer) and a few big blurry ones near the camera (near layer)
  const pet = new Field(G, { n: 70, tile: 5, colors: [0xffb7d5, 0xffd1e3, 0xff9fc4], size: .16, box: [-11, 11, 0, 6, -6, 3], vel: [.45, -.3, .25], sway: .5, alpha: .9, spin: 2 });
  const petNear = new Field(G, { n: 10, tile: 5, colors: [0xffc4dc], size: .24, box: [-6, 6, 0, 5, 3.5, 6], vel: [.4, -.35, 0], sway: .6, alpha: .45, spin: 1.5 });
  const motes = new Field(G, { n: 50, tile: 0, colors: [0xffd9a0], size: .06, box: [-6, 6, .3, 5, -4.5, 1], vel: [.05, .04, 0], sway: .1, blend: 'add', alpha: .5, twinkle: .8 });
  D.update = (dt, t) => { upd.forEach(f => f(t)); pet.update(dt, t); petNear.update(dt, t); motes.update(dt, t); };
  scene.add(G);
  return D;
}
function woodTexture() {
  const t = canvasTex(512, 512, (g, w, h) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = ['#8a5a33', '#7d5130', '#93613a', '#845634'][i % 4];
      g.fillRect(0, i * 64, w, 64);
      g.strokeStyle = 'rgba(40,20,8,.25)';
      for (let k = 0; k < 6; k++) { g.beginPath(); const y = i * 64 + 8 + Math.random() * 48; g.moveTo(0, y); g.bezierCurveTo(170, y + 6, 340, y - 6, 512, y); g.stroke(); }
      g.fillStyle = '#3d2412'; g.fillRect(0, i * 64, w, 3);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function tatamiTexture() {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#cdbb7e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,100,40,.25)'; g.lineWidth = 1;
    for (let y = 0; y < h; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + rnd(-1, 1)); g.stroke(); }
    g.strokeStyle = 'rgba(90,70,30,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    g.fillStyle = '#2f3a26'; g.fillRect(0, 0, w, 12); g.fillRect(0, h - 12, w, 12); g.fillRect(0, 0, 12, h); g.fillRect(w - 12, 0, 12, h);
    g.strokeStyle = '#c9a44a'; g.lineWidth = 2; g.strokeRect(6, 6, w - 12, h - 12);
  });
}
function shojiTexture(paper, frame, rep = 1, soft = false) {
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = paper; g.fillRect(0, 0, w, h);
    g.fillStyle = frame;
    for (let i = 0; i <= 4; i++) { g.fillRect(i * 64 - (soft ? 6 : 3), 0, soft ? 12 : 6, h); g.fillRect(0, i * 64 - (soft ? 6 : 3), w, soft ? 12 : 6); }
    if (!soft) { g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep > 1 ? 1 : 1);
  return t;
}
const scrollTexCache = {};
function scrollTex(d) {
  return scrollTexCache[d.kanji] || (scrollTexCache[d.kanji] = canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#efe4c8'; g.fillRect(0, 0, w, h);
    g.fillStyle = d.frame; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
    g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = [...d.kanji], fz = Math.min(96, 200 / L.length); g.font = `900 ${fz}px "Dela Gothic One","Arial Black",sans-serif`;
    L.forEach((ch, i) => g.fillText(ch, w / 2, h / 2 + (i - (L.length - 1) / 2) * fz * .95));
  }));
}
function cherryTree(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const bark = envToon(0x4a2c22);
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.3, 1.4, 0), new THREE.Vector3(-.2, 2.6, .1), new THREE.Vector3(.4, 3.6, 0)]);
  put(g, new THREE.TubeGeometry(curve, 12, .22, 8), bark);
  for (const [a, b] of [[[.0, 2.4, 0], [-1.4, 3.3, .2]], [[.2, 3, 0], [1.6, 3.8, -.2]], [[.3, 3.5, 0], [.2, 4.6, .1]]]) {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .2, 0), new THREE.Vector3(...b)]);
    put(g, new THREE.TubeGeometry(c, 8, .09, 6), bark);
  }
  const bl = [toon(0xffb3cf, { rim: false, flatShading: true }), toon(0xff9cc2, { rim: false, flatShading: true }), toon(0xffd3e2, { rim: false, flatShading: true })];
  for (let i = 0; i < 11; i++) put(g, new THREE.IcosahedronGeometry(rnd(.55, .9), 1), bl[i % 3], rnd(-1.8, 1.8), rnd(3.2, 4.9), rnd(-.6, .6));
}
function bonsai(parent, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  put(g, new THREE.BoxGeometry(1.4, .6, .8), envToon(0x3a2416), 0, .3, 0, { cast: true });
  put(g, new THREE.BoxGeometry(1.0, .32, .6), envToon(0x2f4a5a), 0, .76, 0, { cast: true });
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, .9, 0), new THREE.Vector3(.25, 1.25, 0), new THREE.Vector3(-.15, 1.6, .05), new THREE.Vector3(.2, 1.9, 0)]);
  put(g, new THREE.TubeGeometry(curve, 10, .07, 6), envToon(0x5a3826));
  const leaf = toon(0x3f6b2a, { rim: false, flatShading: true });
  [[-.35, 1.55, 0, .32], [.35, 1.85, 0, .36], [.05, 2.1, 0, .3], [-.1, 1.35, .1, .22]].forEach(([a, b, c, r]) => put(g, new THREE.IcosahedronGeometry(r, 1), leaf, a, b, c, { s: [1.3, .6, 1] }));
}
function taiko(parent, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = -.5; parent.add(g);
  put(g, new THREE.BoxGeometry(1.3, .9, .3), envToon(0x2a1810), 0, .45, 0);
  const drum = put(g, new THREE.CylinderGeometry(.62, .62, .9, 24), envToon(0x8a2a1a), 0, 1.25, 0, { rz: Math.PI / 2, cast: true });
  outline(drum, .7);
  for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(.6, .6, .02, 24), envToon(0xe8d8b0), s * .46, 1.25, 0, { rz: Math.PI / 2 });
}

function buildFire() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'fire',
    sky: { top: 0x0a0202, horizon: 0x5a1406, bottom: 0x2a0602, sunDir: [0, 1, -.2], sunColor: 0xff5a1a, sunSize: 4, glow: .8, stars: 0, aurora: 0 },
    fog: [0x2a0804, 16, 48], hemi: [0xffa070, 0x3a0804, .45], sun: [0xffb07a, .75, [2, 9, 6]], rim: 0xff7a2a, rimPower: .45,
    grade: { tint: [1.08, .95, .88], sat: 1.15, contrast: 1.08, vignette: .55, shimmer: 1 }, bloom: .85 };
  // the lava sea far below the stone island, glowing and flowing
  const sea = put(G, new THREE.PlaneGeometry(90, 90), lavaShader(1), 0, -1.6, 0, { rx: -Math.PI / 2 });
  sea.renderOrder = -1;
  // rock walls of the volcano
  const rockT = rockTexture('#2a1a14', '#3d2418'); rockT.repeat.set(6, 3);
  const wallGeo = new THREE.CylinderGeometry(19, 23, 28, 64, 14, true), wp = wallGeo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < wp.count; i++) { v.fromBufferAttribute(wp, i); const a = Math.atan2(v.z, v.x), n = noise2(a * 3 + 10, v.y * .25) - .5; const k = 1 + n * .35; wp.setXYZ(i, v.x * k, v.y, v.z * k); }
  wallGeo.computeVertexNormals();
  put(G, wallGeo, envToon(0xffffff, { map: rockT, side: THREE.BackSide, emissive: 0x3a0800, emissiveIntensity: .5 }), 0, 9, -6);
  // stone island with cracks that glow
  const crack = crackTextures();
  const topMat = envToon(0xffffff, { map: crack.base, emissive: 0xff6a10, emissiveMap: crack.glow, emissiveIntensity: 2.4 });
  const sideMat = envToon(0xffffff, { map: rockT });
  put(G, new THREE.CylinderGeometry(5.6, 6.4, 1.8, 48, 1), [sideMat, topMat, sideMat], 0, -.9, 0, { s: [1, 1, .62], recv: true });
  // a couple of lava rivers pouring in, and lava falls on the back wall
  for (const [x, w] of [[-7, 3], [6, 2.4]]) {
    const f = put(G, new THREE.PlaneGeometry(w, 16, 1, 1), fallShader(true), x, 6, -15.5);
    f.renderOrder = 3;
    upd.push(() => { if (Math.random() < .25) emit('ember', new THREE.Vector3(x + rnd(-1, 1), -1.4, -14.5), 2, { speed: 2, up: 2 }); });
  }
  // stalagmites at the sides, some close to the camera as dark silhouettes
  const rockM = envToon(0xffffff, { map: rockT });
  [[-9, -4, 1.4, 5], [9.5, -5, 1.6, 6], [-12, -9, 2, 8], [12, -10, 2.2, 9], [-7.5, 4.5, .9, 3], [8, 5, 1, 3.4], [-3, -11, 1.2, 4], [4, -12, 1.4, 5]].forEach(([x, z, r, h]) => {
    put(G, new THREE.ConeGeometry(r, h, 9, 3), rockM, x, h / 2 - 1.6, z, { ry: rnd(0, 3) });
  });
  // lava bubbles that rise and pop
  const bubbles = [];
  const bMat = lavaShader(1, 1.2);
  for (let i = 0; i < 7; i++) {
    const m = put(G, new THREE.SphereGeometry(.35, 14, 10), bMat, 0, -1.6, 0);
    const b = { m, t: rnd(0, 3) };
    const place = () => { const a = rnd(0, 6.28), r = rnd(6.5, 13); b.x = Math.cos(a) * r; b.z = Math.sin(a) * r * .7 - 2; b.dur = rnd(1.2, 2.2); b.t = -rnd(0, 2.5); };
    place(); b.place = place; bubbles.push(b);
  }
  // lights from the lava below
  const l1 = new THREE.PointLight(0xff5a10, 1.0, 20), l2 = new THREE.PointLight(0xff7a20, .8, 16);
  l1.position.set(-6, -.4, 2); l2.position.set(6, -.4, -2); G.add(l1, l2);
  const embers = new Field(G, { n: 140, tile: 0, colors: [0xff8a2a, 0xffc14a, 0xff5a1a], size: .09, box: [-12, 12, -1.5, 9, -10, 4], vel: [.1, .9, 0], sway: .35, blend: 'add', alpha: .9, twinkle: 3 });
  const embersNear = new Field(G, { n: 14, tile: 0, colors: [0xffa040], size: .22, box: [-5, 5, 0, 5, 3.5, 6], vel: [0, .8, 0], sway: .4, blend: 'add', alpha: .6, twinkle: 4 });
  D.update = (dt, t) => {
    upd.forEach(f => f(t));
    embers.update(dt, t); embersNear.update(dt, t);
    topMat.emissiveIntensity = 2.2 + Math.sin(t * 1.7) * .6 + Math.sin(t * 4.3) * .15;
    l1.intensity = .95 + Math.sin(t * 7) * .12 + Math.sin(t * 13) * .08; l2.intensity = .75 + Math.sin(t * 6 + 1) * .12;
    for (const b of bubbles) {
      b.t += dt;
      if (b.t < 0) { b.m.visible = false; continue; }
      b.m.visible = true;
      const u = b.t / b.dur;
      b.m.position.set(b.x, -1.6 + u * .25, b.z); b.m.scale.setScalar(.2 + u * 1.1);
      if (u >= 1) { emit('spark', b.m.position, 6, { speed: .6, up: 2 }); emit('ember', b.m.position, 5, { up: 1.5 }); b.place(); }
    }
  };
  D.react = () => { for (let i = 0; i < 10; i++) emit('fire', new THREE.Vector3(rnd(-8, 8), -1.3, rnd(-8, 2)), 6, { up: 6, size: 2 }); };
  scene.add(G);
  return D;
}
function crackTextures() {
  const segs = [];
  for (let i = 0; i < 26; i++) { let x = rnd(0, 512), y = rnd(0, 512); const pts = [[x, y]]; for (let k = 0; k < 6; k++) { x += rnd(-55, 55); y += rnd(-55, 55); pts.push([x, y]); } segs.push(pts); }
  const draw = (g, style, wdt) => { g.strokeStyle = style; g.lineCap = 'round'; g.lineJoin = 'round'; segs.forEach(p => { g.lineWidth = wdt * rnd(.6, 1.2); g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }); };
  const base = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#3a3230'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(80,70,64,.5)' : 'rgba(20,14,12,.35)'; ell(g, rnd(0, w), rnd(0, h), rnd(6, 30), rnd(4, 18), rnd(0, 3)); }
    draw(g, '#140806', 7);
  });
  const glow = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.filter = 'blur(3px)'; draw(g, '#ff8a2a', 7); g.filter = 'none'; draw(g, '#ffe080', 2.5); });
  return { base, glow };
}
