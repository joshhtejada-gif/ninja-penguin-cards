
function waterShader(o) {
  return new THREE.ShaderMaterial({
    uniforms: { time: TIME, deep: { value: C(o.deep) }, shallow: { value: C(o.shallow) }, skyCol: { value: C(o.sky) }, sunDir: { value: new THREE.Vector3(...o.sunDir).normalize() },
      sunColor: { value: C(o.sunColor) }, fogCol: { value: C(o.fog) } },
    vertexShader: `uniform float time; varying vec3 vW;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0);
        w.y += sin(w.x * 0.55 + time * 1.2) * 0.06 + sin(w.z * 0.8 + time * 0.9 + w.x * 0.3) * 0.05 + sin((w.x + w.z) * 1.7 + time * 2.0) * 0.018;
        vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: NOISE_GLSL + `uniform float time; uniform vec3 deep, shallow, skyCol, sunDir, sunColor, fogCol; varying vec3 vW;
      void main(){
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.y < 0.0) n = -n;
        vec2 q = vW.xz * 0.6; n.xz += (vec2(vnoise(q + time * 0.4), vnoise(q * 1.3 - time * 0.35)) - 0.5) * 0.35; n = normalize(n);
        vec3 v = normalize(cameraPosition - vW); float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        float dist = length(vW.xz);
        vec3 col = mix(shallow, deep, smoothstep(3.0, 26.0, dist));
        col = mix(col, skyCol, 0.15 + fres * 0.65);
        vec3 r = reflect(-v, n); col += sunColor * pow(max(dot(r, sunDir), 0.0), 260.0) * 1.5;
        float raft = max(abs(vW.x) - 4.5, abs(vW.z) - 2.5);
        float foam = smoothstep(0.45, 0.0, raft) * (0.55 + 0.45 * sin(time * 3.0 + vW.x * 4.0)) + smoothstep(0.62, 0.8, fbm(vW.xz * 1.6 + time * 0.2)) * 0.25;
        col = mix(col, vec3(1.0), clamp(foam, 0.0, 1.0) * 0.7);
        float sparkle = step(0.975, vnoise(vW.xz * 6.0 + time * 1.5)) * fres * 2.5; col += sparkle;
        col = mix(col, fogCol, smoothstep(20.0, 70.0, distance(cameraPosition, vW)));
        gl_FragColor = vec4(col, mix(0.8, 0.97, fres)); }`,
    transparent: true, extensions: { derivatives: true }, depthWrite: true,
  });
}
const waveY = (x, z, t) => Math.sin(x * .55 + t * 1.2) * .06 + Math.sin(z * .8 + t * .9 + x * .3) * .05;

function buildWater() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'water',
    sky: { top: 0x2a7ee0, horizon: 0xc4ecff, bottom: 0x2a6a8a, sunDir: [.45, .55, -1], sunColor: 0xfff2c0, sunSize: 1.4, glow: .5, stars: 0, aurora: 0 },
    fog: [0xbfe4f2, 26, 95], hemi: [0xd6f0ff, 0x2a5a6a, .58], sun: [0xfff4dc, .72, [4, 9, 4]], rim: 0xbfeaff, rimPower: .4,
    grade: { tint: [.97, 1.02, 1.06], sat: 1.12, contrast: 1.03, vignette: .35, shimmer: 0 }, bloom: .5 };
  // koi swim just under the surface, drawn before the see-through water
  const koi = [];
  const koiCols = [[0xff6a1a, 0xffffff], [0xffffff, 0xff3a1a], [0xffc23a, 0xffffff], [0xff4a2a, 0x222222], [0xffffff, 0xff8a2a], [0xff7a2a, 0xffd0a0], [0xe8e8e8, 0xffa040]];
  koiCols.forEach(([a, b], i) => {
    const f = new THREE.Group(); G.add(f);
    const geo = new THREE.SphereGeometry(.32, 14, 10); geo.scale(1, .32, .45);
    const col = new Float32Array(geo.attributes.position.count * 3), ca = C(a), cb = C(b), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const c = noise2(p.getX(k) * 9 + i * 5, p.getZ(k) * 9) > .55 ? cb : ca; col.set([c.r, c.g, c.b], k * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    put(f, geo, toon(0xffffff, { vertexColors: true, rim: false }));
    const tail = put(f, new THREE.ConeGeometry(.14, .3, 4), toon(a, { rim: false, transparent: true, opacity: .9 }), -.38, 0, 0, { rz: Math.PI / 2, s: [1, 1, .25] });
    koi.push({ f, tail, r: rnd(5.5, 10), a: rnd(0, 6.28), sp: rnd(.15, .3) * (i % 2 ? 1 : -1), y: -.55 - rnd(0, .15), ph: rnd(0, 6) });
  });
  const water = put(G, new THREE.PlaneGeometry(160, 160, 160, 160), waterShader({ deep: 0x0a4a6a, shallow: 0x2fb6c8, sky: 0xbfe8ff, sunDir: [.45, .55, -1], sunColor: 0xfff2c0, fog: 0xbfe4f2 }), 0, -.32, 0, { rx: -Math.PI / 2 });
  water.renderOrder = 2;
  // floating raft of planks
  const raft = new THREE.Group(); G.add(raft);
  const plankT = woodTexture(); plankT.repeat.set(2, .25);
  const plankM = envToon(0xffffff, { map: plankT });
  for (let i = 0; i < 9; i++) put(raft, new THREE.BoxGeometry(8.8, .16, .5), plankM, 0, -.08, -2.2 + i * .55, { recv: true, cast: true, ry: rnd(-.01, .01) });
  for (const z of [-1.8, 1.8]) put(raft, new THREE.BoxGeometry(9.2, .14, .3), envToon(0x5a3a22), 0, -.22, z);
  const ropeM = envToon(0xd8c08a);
  for (const x of [-4.4, 4.4]) for (const z of [-2.3, 2.3]) { const p = put(raft, new THREE.CylinderGeometry(.08, .1, .55, 8), envToon(0x4a2e1a), x, .12, z, { cast: true }); outline(p, .6); }
  for (const z of [-2.3, 2.3]) put(raft, new THREE.CylinderGeometry(.025, .025, 8.8, 5), ropeM, 0, .3, z, { rz: Math.PI / 2 });
  upd.push(t => { raft.position.y = Math.sin(t * 1.1) * .02; raft.rotation.z = Math.sin(t * .8) * .006; raft.rotation.x = Math.sin(t * .7 + 1) * .005; });
  // lily pads with a few lotus flowers
  const padGeo = new THREE.CircleGeometry(.55, 18, .3, Math.PI * 2 - .55); padGeo.rotateX(-Math.PI / 2);
  const padM = toon(0x4a9a3a, { rim: false, side: THREE.DoubleSide }), lotusM = toon(0xff9ac0, { rim: false, flatShading: true });
  const pads = [];
  for (let i = 0; i < 22; i++) {
    let x, z; do { x = rnd(-14, 14); z = rnd(-12, 5); } while (Math.abs(x) < 5.6 && Math.abs(z) < 3.4);
    const g = new THREE.Group(); g.position.set(x, -.3, z); g.rotation.y = rnd(0, 6.28); g.scale.setScalar(rnd(.7, 1.3)); G.add(g);
    put(g, padGeo, padM);
    if (i % 3 === 0) for (let k = 0; k < 6; k++) put(g, new THREE.ConeGeometry(.09, .3, 4), lotusM, Math.cos(k) * .08, .14, Math.sin(k) * .08, { rx: Math.cos(k) * .5, rz: Math.sin(k) * .5 });
    pads.push(g);
  }
  // cliffs, waterfalls and mist (far layer), small islands (mid layer)
  const rockT = rockTexture('#6a6a5e', '#7a7a6c', 'rgba(50,50,44,.25)'); rockT.repeat.set(3, 3);
  const cliffM = envToon(0xffffff, { map: rockT }), grassM = toon(0x4f8a3a, { rim: false, flatShading: true });
  [[-22, -40, 9, 1.4], [-8, -44, 11, 1.6], [8, -42, 10, 1.5], [24, -39, 9, 1.3], [-36, -34, 7, 1.2], [38, -36, 8, 1.2]].forEach(([x, z, r, sy], i) => {
    put(G, rockGeo(r, 2, .25, i), cliffM, x, r * sy * .55 - 2, z, { s: [1, sy, .8] });
    put(G, rockGeo(r * .85, 1, .2, i + 9), grassM, x, r * sy * 1.05 - 2.2, z, { s: [1, .25, .75] });
  });
  const falls = [[-15, -30, 5, 16], [0, -33, 6.5, 19], [15, -31, 4.5, 15]];
  falls.forEach(([x, z, w, h]) => {
    const f = put(G, new THREE.PlaneGeometry(w, h), fallShader(false), x, h / 2 - .4, z);
    f.renderOrder = 3;
  });
  const mist = new Field(G, { n: 40, tile: 2, colors: [0xf2faff], size: 4.5, box: [-22, 22, -.5, 3, -32, -26], vel: [.15, .25, .1], sway: .4, alpha: .45 });
  const mistNear = new Field(G, { n: 18, tile: 2, colors: [0xffffff], size: 3, box: [-14, 14, -.3, .8, -10, 5], vel: [.25, 0, .05], sway: .2, alpha: .18 });
  [[-12, -15, 2.2], [13, -17, 2.6], [-18, -8, 1.6], [19, -9, 1.8]].forEach(([x, z, r], i) => {
    put(G, rockGeo(r, 1, .3, i + 20), cliffM, x, -.3, z, { s: [1.3, .55, 1] });
    put(G, new THREE.IcosahedronGeometry(r * .8, 1), grassM, x, r * .45, z, { s: [1.2, .6, 1] });
    palm(G, x + .3, r * .6, z);
  });
  // light rays slanting down through the mist
  const rays = addMat(0xfff8d8, .1, rayTex);
  for (let i = 0; i < 5; i++) { const r = put(G, new THREE.PlaneGeometry(3 + i % 2, 26), rays, -10 + i * 5, 10, -18, { rz: -.42, rx: -.15 }); r.renderOrder = 6; }
  const sparkles = new Field(G, { n: 30, tile: 1, colors: [0xffffff, 0xfff6c0], size: .12, box: [-12, 12, -.2, .1, -12, 5], vel: [0, 0, 0], sway: .2, blend: 'add', alpha: .9, twinkle: 5 });
  D.update = (dt, t) => {
    upd.forEach(f => f(t));
    mist.update(dt, t); mistNear.update(dt, t); sparkles.update(dt, t);
    for (const p of pads) p.position.y = -.31 + waveY(p.position.x, p.position.z, t);
    for (const k of koi) {
      k.a += k.sp * dt;
      const x = Math.cos(k.a) * k.r, z = Math.sin(k.a) * k.r * .65 - 2;
      k.f.position.set(x, k.y + Math.sin(t + k.ph) * .04, z);
      k.f.rotation.y = -k.a + (k.sp > 0 ? -Math.PI / 2 : Math.PI / 2);
      k.tail.rotation.y = Math.sin(t * 8 + k.ph) * .5;
    }
  };
  D.react = () => { for (let i = 0; i < 8; i++) emit('splash', new THREE.Vector3(rnd(-8, 8), -.3, rnd(-6, 3)), 14, { up: 6, speed: 1.5, size: 1.6 }); };
  scene.add(G);
  return D;
}
function palm(parent, x, y, z) {
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x, y, z), new THREE.Vector3(x + .3, y + 1.4, z), new THREE.Vector3(x + .9, y + 2.6, z)]);
  put(parent, new THREE.TubeGeometry(curve, 8, .12, 6), envToon(0x7a5a3a));
  const leafM = toon(0x3f8a32, { rim: false, side: THREE.DoubleSide });
  for (let k = 0; k < 6; k++) put(parent, new THREE.PlaneGeometry(1.6, .35), leafM, x + .9 + Math.cos(k) * .6, y + 2.5, z + Math.sin(k) * .6, { ry: -k, rz: -.5 });
}

function buildSnow() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'snow', breath: true,
    sky: { top: 0x070c2a, horizon: 0x3a5a8a, bottom: 0xd8e4f2, sunDir: [0, -1, 0], sunColor: 0x000000, sunSize: 1, glow: 0, stars: .9, aurora: 1 },
    fog: [0x4a6a96, 26, 85], hemi: [0xd4e6ff, 0x6a7fa0, .5], sun: [0xdfeaff, .62, [-3, 9, 5]], rim: 0xbfe6ff, rimPower: .45,
    grade: { tint: [.94, 1, 1.08], sat: .96, contrast: 1.05, vignette: .45, shimmer: 0 }, bloom: .6 };
  // snowy plateau with hills rising toward the edges
  const groundGeo = new THREE.PlaneGeometry(120, 90, 60, 45); groundGeo.rotateX(-Math.PI / 2);
  const gp = groundGeo.attributes.position;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), d = Math.max(0, Math.hypot(x, z * 1.3) - 9); gp.setY(i, d * d * .012 + (noise2(x * .2, z * .2) - .5) * d * .12); }
  groundGeo.computeVertexNormals();
  put(G, groundGeo, envToon(0xdfe8f4), 0, -.02, -6, { recv: true });
  // frozen mat with frost
  put(G, new THREE.BoxGeometry(8.4, .12, 4.2), new THREE.MeshPhongMaterial({ color: 0xbfe6ff, map: frostTexture(), specular: 0xffffff, shininess: 90, transparent: true, opacity: .94 }), 0, .0, 0, { recv: true });
  // torii gate and a small shrine behind it
  const red = envToon(0xc0302a), blk = envToon(0x1a1414), snowM = envToon(0xffffff);
  const torii = new THREE.Group(); torii.position.set(0, 0, -7.5); G.add(torii);
  for (const s of [-1, 1]) { const p = put(torii, new THREE.CylinderGeometry(.24, .28, 4.6, 14), red, s * 2.5, 2.3, 0, { cast: true }); outline(p, .7); }
  put(torii, new THREE.BoxGeometry(6.6, .32, .5), blk, 0, 4.75, 0); put(torii, new THREE.BoxGeometry(6.8, .14, .6), snowM, 0, 5.0, 0);
  put(torii, new THREE.BoxGeometry(5.8, .24, .3), red, 0, 3.9, 0); put(torii, new THREE.BoxGeometry(5.8, .08, .34), snowM, 0, 4.06, 0);
  const shrine = new THREE.Group(); shrine.position.set(0, 0, -15); G.add(shrine);
  put(shrine, new THREE.BoxGeometry(6, .6, 4), envToon(0x5a5a62), 0, .3, 0);
  put(shrine, new THREE.BoxGeometry(5, 2.6, 3), envToon(0x6a3a28), 0, 1.9, 0);
  const roofGeo = new THREE.CylinderGeometry(.01, 4.2, 1.8, 4, 1); roofGeo.rotateY(Math.PI / 4); roofGeo.scale(1.25, 1, .85);
  put(shrine, roofGeo, envToon(0x2a2a30), 0, 4.1, 0); put(shrine, roofGeo.clone().scale(1.02, .5, 1.02), snowM, 0, 4.6, 0);
  for (const s of [-1, 1]) stoneLantern(G, s * 3.6, -5.6);
  // snowy pines at different depths (instanced)
  const pine = pineGeometry();
  const pines = new THREE.InstancedMesh(pine, toon(0xffffff, { vertexColors: true, rim: false, flatShading: true }), 46);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  let k = 0;
  while (k < 46) {
    const x = rnd(-30, 30), z = rnd(-34, 3);
    if (Math.abs(x) < 7.5 && z > -10) continue;
    if (Math.abs(x) < 3.5 && z > -20) continue;
    const d = Math.max(0, Math.hypot(x, (z + 6) * 1.3) - 9), y = d * d * .012 - .1, s = rnd(.8, 1.6);
    mtx.compose(ps.set(x, y, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(0, 6.28)), sc.set(s, s * rnd(.9, 1.2), s));
    pines.setMatrixAt(k++, mtx);
  }
  G.add(pines);
  // ice pillars around the arena, glowing faintly
  const iceM = new THREE.MeshPhongMaterial({ color: 0x8fd0f0, emissive: 0x2a7aa8, specular: 0xffffff, shininess: 120, transparent: true, opacity: .85, flatShading: true });
  [[-6.8, -2.6, 2.6, .1], [7, -2.2, 3.2, -.12], [-8.6, 1, 1.8, .2], [8.8, .8, 2.2, -.15], [-5.4, -4.4, 1.6, -.1], [5.8, -4.6, 2, .18]].forEach(([x, z, h, tilt]) => {
    const m = put(G, new THREE.CylinderGeometry(.38, .5, h, 6), iceM, x, h / 2 - .1, z, { rz: tilt, cast: true });
    outline(m, .6);
  });
  // far mountain ranges
  backdrop(G, ridgeTex(['#4a5a86', '#2a3a5a'], { peaks: 5, seed: 11, snow: true, base: .2 }), 140, 34, 0, 9, -60);
  backdrop(G, ridgeTex(['#6a7aa6', '#4a5a7a'], { peaks: 8, seed: 3, snow: true, base: .1 }), 110, 22, 0, 4.5, -44);
  // snow falling at three depths, and drifting powder
  const sFar = new Field(G, { n: 160, tile: 4, colors: [0xffffff], size: .08, box: [-24, 24, 0, 14, -30, -8], vel: [.1, -.5, 0], sway: .3, alpha: .7, spin: 1 });
  const sMid = new Field(G, { n: 140, tile: 4, colors: [0xffffff], size: .13, box: [-12, 12, 0, 8, -8, 3], vel: [.15, -.7, 0], sway: .4, alpha: .9, spin: 1.5 });
  const sNear = new Field(G, { n: 26, tile: 0, colors: [0xffffff], size: .32, box: [-6, 6, 0, 5, 3, 6.5], vel: [.2, -.9, 0], sway: .5, alpha: .55 });
  D.update = (dt, t) => { sFar.update(dt, t); sMid.update(dt, t); sNear.update(dt, t); iceM.emissiveIntensity = .7 + Math.sin(t * 1.3) * .25; };
  D.react = () => { for (let i = 0; i < 12; i++) emit('snowpuff', new THREE.Vector3(rnd(-9, 9), rnd(0, 4), rnd(-6, 2)), 8, { speed: 2, size: 1.6 }); };
  scene.add(G);
  return D;
}
function frostTexture() {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#cfeeff'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round';
    for (let i = 0; i < 60; i++) { let x = rnd(0, w), y = rnd(0, h); g.lineWidth = rnd(.8, 2.2); g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { const a = rnd(0, 6.28), l = rnd(8, 26); x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); } g.stroke(); }
    const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 1.6); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.65)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
function pineGeometry() {
  const parts = [];
  const add = (geo, col) => { const c = C(col), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(geo); };
  add(new THREE.CylinderGeometry(.12, .16, .8, 6).translate(0, .4, 0), 0x4a3222);
  [[1.3, 1.6, .9], [1.0, 1.4, 1.8], [.7, 1.2, 2.6]].forEach(([r, h, y]) => {
    add(new THREE.ConeGeometry(r, h, 8).translate(0, y + h / 2 - .2, 0), 0x2a5a3e);
    add(new THREE.ConeGeometry(r * .82, h * .5, 8).translate(0, y + h * .62, 0), 0xf4f8ff);
  });
  return THREE.BufferGeometryUtils.mergeBufferGeometries(parts.map(g => g.toNonIndexed()));
}
function stoneLantern(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const st = envToon(0x8a8a90);
  put(g, new THREE.CylinderGeometry(.35, .45, .3, 6), st, 0, .15, 0); put(g, new THREE.CylinderGeometry(.12, .16, 1.1, 6), st, 0, .85, 0);
  put(g, new THREE.BoxGeometry(.6, .45, .6), st, 0, 1.6, 0); put(g, new THREE.BoxGeometry(.32, .26, .62), glowMat(0xffc070), 0, 1.6, 0);
  put(g, new THREE.ConeGeometry(.6, .4, 4), st, 0, 2.02, 0, { ry: Math.PI / 4 }); put(g, new THREE.ConeGeometry(.55, .22, 4), envToon(0xffffff), 0, 2.16, 0, { ry: Math.PI / 4 });
}

function buildSensei() {
  const G = new THREE.Group(), upd = [];
  const D = { group: G, name: 'sensei',
    sky: { top: 0x06031a, horizon: 0x3a1d5a, bottom: 0x100820, sunDir: [-.32, .3, -1], sunColor: 0xfff0c8, sunSize: 3.2, glow: .9, stars: 1, aurora: 0 },
    fog: [0x1e1236, 20, 80], hemi: [0x9a8fe0, 0x20102a, .55], sun: [0xc8d4ff, .72, [-4, 9, 5]], rim: 0xb0a0ff, rimPower: .6,
    grade: { tint: [.96, .93, 1.08], sat: 1.06, contrast: 1.06, vignette: .55, shimmer: 0 }, bloom: .8 };
  // big moon (the sky shader adds its halo)
  const moonDir = new THREE.Vector3(-.32, .3, -1).normalize();
  const moonM = new THREE.MeshBasicMaterial({ map: moonTexture(), fog: false, transparent: true }); moonM.color.setScalar(1.8);
  const moon = put(G, new THREE.CircleGeometry(4.2, 48), moonM, 0, 0, 0);
  moon.position.copy(moonDir.clone().multiplyScalar(100)); moon.lookAt(0, 0, 0); moon.renderOrder = -6;
  // stone dais with glowing runes
  const runeT = runeTexture();
  const runeTop = toon(0xffffff, { map: runeT.base, emissive: 0x8affff, emissiveMap: runeT.glow, emissiveIntensity: 2.4, rim: false });
  const stoneM = envToon(0x3a3448);
  put(G, new THREE.CylinderGeometry(5.8, 6.2, .5, 56), [stoneM, runeTop, stoneM], 0, -.25, 0, { s: [1, 1, .66], recv: true });
  put(G, new THREE.CylinderGeometry(6.6, 7, .3, 56), stoneM, 0, -.6, 0, { s: [1, 1, .66], recv: true });
  put(G, new THREE.PlaneGeometry(120, 80), envToon(0x1a1428), 0, -.75, -10, { rx: -Math.PI / 2 });
  // temple pillars, roof eaves and hanging lanterns
  const red = envToon(0x9a1a20), gold = envToon(0xd8a840, { emissive: 0x3a2400, emissiveIntensity: .4 });
  [[-7, -3.6], [-4.6, -5.6], [4.6, -5.6], [7, -3.6]].forEach(([x, z]) => {
    const p = put(G, new THREE.CylinderGeometry(.32, .36, 7, 16), red, x, 3, z, { cast: true }); outline(p, .7);
    put(G, new THREE.CylinderGeometry(.42, .42, .25, 16), gold, x, 6.4, z); put(G, new THREE.CylinderGeometry(.42, .46, .3, 16), gold, x, -.35, z);
  });
  const roof = new THREE.Group(); roof.position.set(0, 7.1, -4.8); G.add(roof);
  put(roof, new THREE.BoxGeometry(17, .5, 3), envToon(0x2a1a2a)); put(roof, new THREE.BoxGeometry(17.6, .25, 3.6), envToon(0x15101a), 0, .38, 0);
  for (const s of [-1, 1]) put(roof, new THREE.BoxGeometry(2.4, .3, 3.6), envToon(0x15101a), s * 9.4, .7, 0, { rz: s * .35 });
  [[-5.8, 0], [-2, 1.1], [2, 2.2], [5.8, 3.1]].forEach(([x, ph]) => { const l = paperLantern(G, x, 6.85, -3.4, 0xd8402a, .9); upd.push(pendulum(l, .05, 1, ph)); });
  // floating lanterns drifting up in the distance
  const flGeo = new THREE.CylinderGeometry(.22, .17, .4, 8);
  const flM = new THREE.MeshBasicMaterial({ color: 0xffb060, fog: false }); flM.color.multiplyScalar(2.2);
  const fl = new THREE.InstancedMesh(flGeo, flM, 60);
  const flData = [];
  for (let i = 0; i < 60; i++) flData.push({ x: rnd(-40, 40), y: rnd(-2, 22), z: rnd(-60, -12), s: rnd(.6, 1.4), sp: rnd(.25, .6), ph: rnd(0, 6) });
  G.add(fl);
  // distant pagodas and mountains
  backdrop(G, pagodaTex(), 120, 30, 0, 9, -62);
  backdrop(G, ridgeTex(['#2a1a46', '#140c26'], { peaks: 6, seed: 17, base: .12 }), 120, 18, 0, 3, -46);
  const mist = new Field(G, { n: 30, tile: 2, colors: [0x7a5aa8], size: 5, box: [-26, 26, -1, 1.5, -40, -10], vel: [.2, 0, 0], sway: .3, blend: 'add', alpha: .18 });
  const motes = new Field(G, { n: 70, tile: 1, colors: [0x9ffcff, 0xffd78a, 0xd7a8ff], size: .12, box: [-12, 12, 0, 7, -9, 3], vel: [0, .15, 0], sway: .4, blend: 'add', alpha: .9, twinkle: 2 });
  const pet = new Field(G, { n: 30, tile: 5, colors: [0xffb7d5, 0xffd1e3], size: .15, box: [-11, 11, 0, 7, -6, 3], vel: [.3, -.3, .15], sway: .5, alpha: .85, spin: 2 });
  const lampLight = new THREE.PointLight(0xffa060, .9, 14); lampLight.position.set(0, 5, -2.5); G.add(lampLight);
  D.update = (dt, t) => {
    upd.forEach(f => f(t)); mist.update(dt, t); motes.update(dt, t); pet.update(dt, t);
    runeTop.emissiveIntensity = 2.3 + Math.sin(t * 1.6) * .8;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    flData.forEach((f, i) => {
      f.y += f.sp * dt; if (f.y > 24) { f.y = -2; f.x = rnd(-40, 40); }
      m.compose(p.set(f.x + Math.sin(t * .4 + f.ph) * .6, f.y, f.z), q, s.setScalar(f.s));
      fl.setMatrixAt(i, m);
    });
    fl.instanceMatrix.needsUpdate = true;
  };
  D.react = () => { for (let i = 0; i < 6; i++) emit('magic', new THREE.Vector3(rnd(-6, 6), rnd(0, 4), rnd(-4, 1)), 20, { speed: 2 }); };
  scene.add(G);
  return D;
}
function moonTexture() {
  return canvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, '#fffbe8'); gr.addColorStop(.85, '#f6e7c2'); gr.addColorStop(1, '#e8d2a0');
    g.fillStyle = gr; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(190,170,130,.35)'; ell(g, rnd(40, 216), rnd(40, 216), rnd(6, 26), rnd(6, 22)); }
  });
}
function runeTexture() {
  const glyphs = '忍火水雪師力心道風空龍光';
  const draw = (g, w, glow) => {
    g.fillStyle = glow ? '#000' : '#3a3448'; g.fillRect(0, 0, w, w);
    if (!glow) for (let i = 0; i < 200; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(80,70,100,.5)' : 'rgba(10,8,20,.3)'; ell(g, rnd(0, w), rnd(0, w), rnd(5, 24), rnd(4, 16), rnd(0, 3)); }
    g.save(); g.translate(w / 2, w / 2);
    g.strokeStyle = glow ? '#9ffcff' : '#5a5070'; g.lineWidth = glow ? 5 : 3;
    for (const r of [w * .42, w * .33, w * .18]) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = glow ? '#ffe08a' : '#5a5070'; g.font = `bold ${w * .055}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * Math.PI * 2); g.fillText(glyphs[i], 0, -w * .375); g.restore(); }
    g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.lineTo(Math.cos(a) * w * .33, Math.sin(a) * w * .33); } g.closePath(); g.stroke();
    g.restore();
  };
  return { base: canvasTex(512, 512, (g, w) => draw(g, w, false)), glow: canvasTex(512, 512, (g, w) => draw(g, w, true)) };
}
function pagodaTex() {
  return canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = '#1a1030';
    const pagoda = (x, s) => { let y = h; for (let i = 0; i < 5; i++) { const ww = (60 - i * 9) * s, hh = 22 * s; g.fillRect(x - ww * .35, y - hh, ww * .7, hh); g.beginPath(); g.moveTo(x - ww, y - hh); g.quadraticCurveTo(x, y - hh - 14 * s, x + ww, y - hh); g.lineTo(x + ww * .6, y - hh + 6 * s); g.lineTo(x - ww * .6, y - hh + 6 * s); g.fill(); y -= hh + 6 * s; } g.fillRect(x - 2 * s, y - 30 * s, 4 * s, 30 * s); };
    pagoda(220, 1.4); pagoda(780, 1.1); pagoda(520, .8);
  });
}

// ---------- switching dojos ----------
const DOJO_BUILD = { classic: buildClassic, fire: buildFire, water: buildWater, snow: buildSnow, sensei: buildSensei };
const dojoCache = {};
let dojo = null, dojoId = 'classic', stageId = 'classic';
function setDojo(id) {
  if (dojo) dojo.group.visible = false;
  dojo = dojoCache[id] || (dojoCache[id] = DOJO_BUILD[id]());
  dojo.group.visible = true; dojoId = id; stageId = id;
  const s = dojo.sky, u = skyMat.uniforms;
  u.top.value.setHex(s.top); u.horizon.value.setHex(s.horizon); u.bottom.value.setHex(s.bottom);
  u.sunDir.value.set(...s.sunDir).normalize(); u.sunColor.value.setHex(s.sunColor); u.sunSize.value = s.sunSize;
  u.glow.value = s.glow; u.stars.value = s.stars; u.aurora.value = s.aurora;
  scene.fog.color.setHex(dojo.fog[0]); scene.fog.near = dojo.fog[1]; scene.fog.far = dojo.fog[2];
  hemi.color.setHex(dojo.hemi[0]); hemi.groundColor.setHex(dojo.hemi[1]); DIM.base.hemi = dojo.hemi[2];
  sun.color.setHex(dojo.sun[0]); DIM.base.sun = dojo.sun[1]; sun.position.set(...dojo.sun[2]);
  RIM.rimColor.value.setHex(dojo.rim); RIM.rimPower.value = dojo.rimPower;
  const gr = dojo.grade;
  grade.tint.value.setRGB(...gr.tint); grade.sat.value = gr.sat; grade.contrast.value = gr.contrast; grade.vignette.value = gr.vignette; grade.shimmer.value = gr.shimmer;
  bloomPass.strength = dojo.bloom;
  applyDim();
}
function applyDim() {
  hemi.intensity = DIM.base.hemi * (1 - .7 * DIM.v);
  sun.intensity = DIM.base.sun * (1 - .75 * DIM.v);
  skyMat.uniforms.dim.value = DIM.v;
}
function updateDojo(dt, t) {
  TIME.value = t;
  skyMat.uniforms.time.value = t;
  if (DIM.v !== DIM.target) { DIM.v += (DIM.target - DIM.v) * Math.min(1, dt * 6); if (Math.abs(DIM.v - DIM.target) < .002) DIM.v = DIM.target; applyDim(); }
  if (dojo && dojo.update) dojo.update(dt, t);
}
// lava that rises over the mat for Blaze's trick
const lava = new THREE.Mesh(new THREE.PlaneGeometry(16, 9), lavaShader(0, .5));
lava.rotation.x = -Math.PI / 2; lava.position.y = -.2; lava.visible = false; lava.renderOrder = 3;
scene.add(lava);
