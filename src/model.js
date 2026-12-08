
// ---------- CC0 base bodies (Quaternius, "Universal Base Characters") driven by the game's pose rig ----------
// The fighter keeps a light "driver" rig (neck, shoulders, elbows, hips, knees) that every animation already
// poses. Each frame those poses are retargeted onto the model's real skeleton, so the body bends at the joints.
// Clothes are fitted shells grown from the body mesh itself and skinned to the same skeleton.
const MODEL = {};
const qTmp = new THREE.Quaternion(), qTmp2 = new THREE.Quaternion(), eTmp = new THREE.Euler();
const B_L = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2); // T-pose arm (+x) -> hanging down
const B_R = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
function modelBase(sex) {
  const k = sex === 'f' ? 'f' : 'm'; if (MODEL[k]) return MODEL[k];
  const D = FIGHTER_DATA[k], bytes = Uint8Array.from(atob(D.bin), c => c.charCodeAt(0)), buf = bytes.buffer, nv = D.nv, nt = D.nt;
  let o = 0; const pos = new Float32Array(buf.slice(o, o + nv * 12)); o += nv * 12;
  const uv16 = new Uint16Array(buf.slice(o, o + nv * 4)); o += nv * 4; const uv = Float32Array.from(uv16, v => v / 65535);
  const ji = new Uint8Array(buf.slice(o, o + nv * 4)); o += nv * 4; const wt = Float32Array.from(new Uint8Array(buf.slice(o, o + nv * 4)), v => v / 255); o += nv * 4;
  const idx = new Uint16Array(buf.slice(o, o + nt * 6));
  // rest pose: world (model-space) position and orientation of every bone
  const bones = D.bones, n = bones.length, W0p = [], W0q = [], q0 = [], name = {};
  bones.forEach((b, i) => { name[b.n] = i; q0[i] = new THREE.Quaternion().fromArray(b.q); const t = new THREE.Vector3().fromArray(b.t);
    if (b.p < 0) { W0p[i] = t; W0q[i] = q0[i].clone(); } else { W0p[i] = t.applyQuaternion(W0q[b.p]).add(W0p[b.p]); W0q[i] = W0q[b.p].clone().multiply(q0[i]); } });
  const img = new Image(); img.src = D.tex; const M = { k, D, nv, nt, pos, uv, ji, wt, idx, bones, n, W0p, W0q, q0, name, img, loaded: false, waiters: [] };
  img.onload = () => { M.loaded = true; M.waiters.forEach(f => f()); M.waiters = []; };
  return MODEL[k] = M;
}
const bn = (M, s) => M.name[s];
const SEG = { pelvis: 'spine_01', spine_01: 'spine_02', spine_02: 'spine_03', spine_03: 'neck_01', upperarm_l: 'lowerarm_l', lowerarm_l: 'hand_l', upperarm_r: 'lowerarm_r', lowerarm_r: 'hand_r', thigh_l: 'calf_l', calf_l: 'foot_l', thigh_r: 'calf_r', calf_r: 'foot_r', neck_01: 'Head' };
// body types change the mesh itself: limbs and torso are scaled around their bones (in the bind pose)
const SHAPE = {
  slim: { arm: .84, leg: .88, chX: .91, chZ: .9, wa: .88, hip: .93, bust: -.008 }, athletic: { arm: .94, leg: .97, chX: .97, chZ: .96, wa: .96, hip: .98, bust: 0 },
  muscular: { arm: 1.16, leg: 1.1, chX: 1.07, chZ: 1.1, wa: 1.02, hip: 1.02, bust: .004 }, heavy: { arm: 1.14, leg: 1.18, chX: 1.1, chZ: 1.16, wa: 1.32, waZ: 1.5, hip: 1.14, bust: .018, belly: .055 },
  curvy: { arm: .98, leg: 1.08, chX: .99, chZ: 1.02, wa: .93, hip: 1.18, bust: .02 }, stocky: { arm: 1.12, leg: 1.12, chX: 1.1, chZ: 1.1, wa: 1.18, hip: 1.08, bust: 0, h: .96 },
  short: { arm: .94, leg: .97, chX: .97, chZ: .96, wa: .96, hip: .98, bust: 0, h: .9 }, tall: { arm: .94, leg: .97, chX: .97, chZ: .96, wa: .96, hip: .98, bust: 0, h: 1.07 },
};
const shapeCache = {};
function modelShape(L) {
  const fem = L.sex === 'f', build = L.build === 'curvy' && !fem ? 'stocky' : (L.build || 'athletic'), key = (fem ? 'f' : 'm') + build;
  if (shapeCache[key]) return shapeCache[key];
  const M = modelBase(L.sex), S0 = SHAPE[build] || SHAPE.athletic, { nv, pos, ji, wt, W0p, name } = M;
  const P = new Float32Array(pos), segA = [], segB = [], fac = [];
  M.bones.forEach((b, i) => { const c = SEG[b.n] !== undefined ? name[SEG[b.n]] : -1; segA[i] = W0p[i]; segB[i] = c >= 0 ? W0p[c] : null;
    const nm = b.n; fac[i] = /upperarm|lowerarm|hand/.test(nm) ? [S0.arm, S0.arm] : /thigh/.test(nm) ? [S0.leg * (fem ? 1.03 : 1), S0.leg] : /calf/.test(nm) ? [S0.leg * .96, S0.leg * .96]
      : nm === 'pelvis' ? [S0.hip, S0.hip * .98] : nm === 'spine_01' ? [S0.wa, S0.waZ || S0.wa] : /spine_02|spine_03|clavicle/.test(nm) ? [S0.chX, S0.chZ] : null; });
  const v = new THREE.Vector3(), A = new THREE.Vector3(), d = new THREE.Vector3(), out = new THREE.Vector3();
  const chestY = W0p[name.spine_03].y - .02, waistY = W0p[name.spine_01].y + .05;
  for (let i = 0; i < nv; i++) {
    v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); out.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const w = wt[i * 4 + k], b = ji[i * 4 + k]; if (w < .01 || !fac[b]) continue;
      const nm = M.bones[b].n, torso = /pelvis|spine|clavicle/.test(nm);
      if (torso) { A.set(0, v.y, segA[b].z); d.subVectors(v, A); d.x *= fac[b][0] - 1; d.z *= fac[b][1] - 1; d.y = 0; }
      else { const a = segA[b], bb = segB[b] || a, ab = d.subVectors(bb, a), len2 = ab.lengthSq() || 1, t = clamp(v.clone().sub(a).dot(ab) / len2, 0, 1); A.copy(a).addScaledVector(ab, t); d.subVectors(v, A).multiplyScalar(fac[b][0] - 1); }
      out.addScaledVector(d, w);
    }
    v.add(out);
    if (v.z > 0) { // bust / chest and belly, pushed forward
      const lobe = Math.exp(-Math.pow((Math.abs(v.x) - .075) / .055, 2));
      v.z += (fem ? S0.bust : S0.bust * .4) * Math.exp(-Math.pow((v.y - chestY + .03) / .06, 2)) * (fem ? lobe : 1);
      if (S0.belly) v.z += S0.belly * Math.exp(-Math.pow((v.y - waistY) / .1, 2)) * Math.max(0, 1 - Math.abs(v.x) / .2);
    }
    P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(M.uv, 2));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Uint16Array.from(ji), 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(wt, 4));
  geo.setIndex(new THREE.BufferAttribute(M.idx, 1)); geo.computeVertexNormals();
  // per vertex: main bone, and how far along a limb it sits (for sleeve and pant lengths)
  const main = new Uint8Array(nv), along = new Float32Array(nv);
  for (let i = 0; i < nv; i++) { let best = 0, bw = -1; for (let k = 0; k < 4; k++) if (wt[i * 4 + k] > bw) { bw = wt[i * 4 + k]; best = ji[i * 4 + k]; } main[i] = best;
    const nm = M.bones[best].n, sideL = /_l$/.test(nm), arm = /upperarm|lowerarm|hand|index|middle|ring|pinky|thumb/.test(nm), leg = /thigh|calf|foot|ball/.test(nm);
    if (arm) { const s0 = W0p[name[sideL ? 'upperarm_l' : 'upperarm_r']], s1 = W0p[name[sideL ? 'hand_l' : 'hand_r']]; along[i] = clamp((Math.abs(P[i * 3]) - Math.abs(s0.x)) / (Math.abs(s1.x) - Math.abs(s0.x)), 0, 1.2); }
    else if (leg) { const h = W0p[name[sideL ? 'thigh_l' : 'thigh_r']], a = W0p[name[sideL ? 'foot_l' : 'foot_r']]; along[i] = clamp((h.y - P[i * 3 + 1]) / (h.y - a.y), 0, 1.2); }
  }
  // body part of each vertex: 0 torso, 1 neck/head, 2 upper arm, 3 forearm, 4 hand, 5 thigh, 6 calf, 7 foot
  const cls = new Uint8Array(nv);
  for (let i = 0; i < nv; i++) { const n = M.bones[main[i]].n; cls[i] = /pelvis|spine|clavicle/.test(n) ? 0 : /neck|Head/.test(n) ? 1 : /upperarm/.test(n) ? 2 : /lowerarm/.test(n) ? 3 : /hand|index|middle|ring|pinky|thumb/.test(n) ? 4 : /thigh/.test(n) ? 5 : /calf/.test(n) ? 6 : 7; }
  // body measurements for belts, chains and badges
  const prof = y => { let rx = .05, rz = .04; for (let i = 0; i < nv; i++) { const nm = M.bones[main[i]].n; if (!/pelvis|spine|clavicle|neck/.test(nm) || Math.abs(P[i * 3 + 1] - y) > .025) continue; rx = Math.max(rx, Math.abs(P[i * 3])); rz = Math.max(rz, Math.abs(P[i * 3 + 2] - .0)); } return [rx, rz]; };
  const g = W0p, dims = { fem, H: S0.h || 1, hipY: g[name.thigh_l].y, waistY: g[name.spine_01].y + .06, chestY: g[name.spine_03].y - .04, neckY: g[name.neck_01].y, headY: g[name.Head].y,
    upLen: g[name.upperarm_l].distanceTo(g[name.lowerarm_l]), foreLen: g[name.lowerarm_l].distanceTo(g[name.hand_l]), thighLen: g[name.thigh_l].distanceTo(g[name.calf_l]), shinLen: g[name.calf_l].distanceTo(g[name.foot_l]),
    arm: S0.arm, leg: S0.leg, neck: (fem ? .052 : .062) * (build === 'muscular' || build === 'heavy' ? 1.15 : 1) };
  [dims.waist] = prof(dims.waistY - .03); [dims.hips] = prof(dims.hipY); [dims.chest] = prof(dims.chestY); dims.bust = fem ? .03 : .01; dims.belly = S0.belly || 0; dims.glute = .02;
  geo.userData.keep = true;
  return shapeCache[key] = { M, geo, main, along, cls, dims, fem, key, garments: {} };
}
// the skin texture: the model's painted skin, recoloured to the chosen tone (shading and muscle definition kept)
const skinTexCache = {};
function modelSkinTex(sex, color) {
  const M = modelBase(sex), key = M.k + color;
  if (skinTexCache[key]) return skinTexCache[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.flipY = false; tex.encoding = THREE.sRGBEncoding; retro(tex);
  const paint = () => {
    g.drawImage(M.img, 0, 0, 256, 256); const d = g.getImageData(0, 0, 256, 256), a = d.data, c = new THREE.Color(color), tr = c.r * 255, tg = c.g * 255, tb = c.b * 255;
    let sum = 0, n = 0; for (let i = 0; i < a.length; i += 4) { const mx = Math.max(a[i], a[i + 1], a[i + 2]), mn = Math.min(a[i], a[i + 1], a[i + 2]); if (mx - mn > 25) { sum += mx; n++; } }
    const avg = sum / (n || 1);
    for (let i = 0; i < a.length; i += 4) { const mx = Math.max(a[i], a[i + 1], a[i + 2]), mn = Math.min(a[i], a[i + 1], a[i + 2]); if (mx - mn <= 25) { a[i] *= .35; a[i + 1] *= .35; a[i + 2] *= .4; continue; } // underwear: dark
      const k = Math.pow(mx / avg, 1.15); a[i] = Math.min(255, tr * k); a[i + 1] = Math.min(255, tg * k); a[i + 2] = Math.min(255, tb * k); }
    g.putImageData(d, 0, 0); tex.needsUpdate = true;
  };
  if (M.loaded) paint(); else { g.fillStyle = '#' + new THREE.Color(color).getHexString(); g.fillRect(0, 0, 256, 256); M.waiters.push(paint); }
  return skinTexCache[key] = tex;
}
// a fitted garment: part of the body mesh, pushed out along its normals, cut cleanly at collar/hem/sleeve lines
// (each triangle is clipped against the cut values), with cylinder UVs so painted fabric reads right
function garmentGeo(SH, region, cons, off, kind, ckey) {
  if (ckey && SH.garments[ckey]) return SH.garments[ckey];
  const { geo, main, along, M, cls } = SH, P = geo.attributes.position.array, N = geo.attributes.normal.array, I = M.idx, sk = geo.attributes.skinIndex.array, sw = geo.attributes.skinWeight.array;
  const pos = [], nor = [], uvs = [], si = [], wi = [], W0p = M.W0p, nm = i => M.bones[main[i]].n;
  let y0 = 9, y1 = -9; for (let i = 0; i < M.nv; i++) if (region(i) && cons.every(([f, lo, hi]) => { const v = f(i); return v >= lo - .02 && v <= hi + .02; })) { y0 = Math.min(y0, P[i * 3 + 1]); y1 = Math.max(y1, P[i * 3 + 1]); }
  const uvOf = i => {
    const c = cls[i], x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (c >= 2 && c <= 4) { const side = x > 0 ? 'l' : 'r', a = W0p[M.name['upperarm_' + side]]; return [.5 + Math.atan2(z - a.z, -(y - a.y)) / (Math.PI * 2), 1 - clamp(along[i], 0, 1)]; }
    if (c >= 5 && kind !== 'torso') { const side = x > 0 ? 'l' : 'r', h = W0p[M.name['thigh_' + side]]; return [.5 + Math.atan2(x - h.x, z - h.z) / (Math.PI * 2), 1 - clamp(along[i], 0, 1)]; }
    return [.5 + Math.atan2(x, z + .01) / (Math.PI * 2), (y - y0) / Math.max(.01, y1 - y0)];
  };
  const rec = (i, uv) => { const o = typeof off === 'function' ? off(i) : off; return { p: [P[i * 3] + N[i * 3] * o, P[i * 3 + 1] + N[i * 3 + 1] * o, P[i * 3 + 2] + N[i * 3 + 2] * o], n: [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]], uv, s: [sk[i * 4], sk[i * 4 + 1], sk[i * 4 + 2], sk[i * 4 + 3]], w: [sw[i * 4], sw[i * 4 + 1], sw[i * 4 + 2], sw[i * 4 + 3]], f: cons.map(c => c[0](i)) }; };
  const lerp = (A, B, t) => ({ p: A.p.map((v, k) => v + (B.p[k] - v) * t), n: A.n.map((v, k) => v + (B.n[k] - v) * t), uv: A.uv.map((v, k) => v + (B.uv[k] - v) * t), s: t < .5 ? A.s : B.s, w: t < .5 ? A.w : B.w, f: A.f.map((v, k) => v + (B.f[k] - v) * t) });
  const clip = (poly, k, lim, keepAbove) => { const out = []; for (let q = 0; q < poly.length; q++) { const A = poly[q], B = poly[(q + 1) % poly.length], ia = keepAbove ? A.f[k] >= lim : A.f[k] <= lim, ib = keepAbove ? B.f[k] >= lim : B.f[k] <= lim;
    if (ia) out.push(A); if (ia !== ib) out.push(lerp(A, B, (lim - A.f[k]) / ((B.f[k] - A.f[k]) || 1e-6))); } return out; };
  for (let t = 0; t < I.length; t += 3) {
    const tri = [I[t], I[t + 1], I[t + 2]]; if (tri.filter(region).length < 2) continue;
    const us = tri.map(uvOf), wrap = Math.max(...us.map(q => q[0])) - Math.min(...us.map(q => q[0])) > .5;
    let poly = tri.map((v, k) => rec(v, [wrap && us[k][0] < .5 ? us[k][0] + 1 : us[k][0], us[k][1]]));
    cons.forEach(([f, lo, hi], k) => { if (poly.length && lo > -9) poly = clip(poly, k, lo, true); if (poly.length && hi < 9) poly = clip(poly, k, hi, false); });
    for (let q = 1; q + 1 < poly.length; q++) for (const V of [poly[0], poly[q], poly[q + 1]]) { pos.push(...V.p); nor.push(...V.n); uvs.push(...V.uv); si.push(...V.s); wi.push(...V.w); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wi, 4));
  if (ckey) { g.userData.keep = true; SH.garments[ckey] = g; }
  return g;
}
// retarget the driver rig's pose onto the model skeleton (called every frame)
function retarget(p) {
  const R = p.rig; if (!R) return;
  const qS = [], qE = [], qH = [], qK = [];
  for (let i = 0; i < 2; i++) { qS[i] = new THREE.Quaternion().setFromEuler(p.arms[i].sh.rotation); qE[i] = qS[i].clone().multiply(qTmp.setFromEuler(p.arms[i].el.rotation));
    qH[i] = new THREE.Quaternion().setFromEuler(p.legs[i].hip.rotation); qK[i] = qH[i].clone().multiply(qTmp.setFromEuler(p.legs[i].ank.rotation)); }
  const qN = new THREE.Quaternion().setFromEuler(p.neck.rotation);
  const D = R.delta; // arms[0]/legs[0] are on -x (the model's right side), arms[1]/legs[1] on +x (its left)
  D[R.ix.upperarm_r] = qS[0].multiply(B_R); D[R.ix.lowerarm_r] = D[R.ix.hand_r] = qE[0].multiply(B_R);
  D[R.ix.upperarm_l] = qS[1].multiply(B_L); D[R.ix.lowerarm_l] = D[R.ix.hand_l] = qE[1].multiply(B_L);
  D[R.ix.thigh_r] = qH[0]; D[R.ix.calf_r] = D[R.ix.foot_r] = qK[0]; D[R.ix.thigh_l] = qH[1]; D[R.ix.calf_l] = D[R.ix.foot_l] = qK[1];
  D[R.ix.neck_01] = D[R.ix.Head] = qN;
  const W = R.W, M = R.M;
  for (let i = 0; i < M.n; i++) {
    const pi = M.bones[i].p, Wp = pi >= 0 ? W[pi] : null;
    if (D[i]) { W[i].copy(D[i]).multiply(M.W0q[i]); R.bones[i].quaternion.copy(Wp ? qTmp2.copy(Wp).invert().multiply(W[i]) : W[i]); }
    else { R.bones[i].quaternion.copy(M.q0[i]); W[i].copy(Wp ? qTmp2.copy(Wp).multiply(M.q0[i]) : M.q0[i]); }
  }
}
