
// ---------- the 2D rig: bones, poses, planted feet, and an animator with squash & stretch, slides, shakes and smears ----------
(() => {
  const { NS, DEFS, dims, profile, torso, upperArm, foreArm, fist, thigh, shin, shoe, headBase, face, hair, hairSvg, headwear, eyewear, headAcc, beard, cel, line, hx, shade, muteSvg, OUT } = F2D;
  const HS = 1.22; // heads are drawn big, caricature style
  const D2R = Math.PI / 180;
  // 2D affine matrices [a, b, c, d, e, f]
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const T = (x, y) => [1, 0, 0, 1, x, y], R = deg => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0]; }, Sc = (x, y) => [x, 0, 0, y, 0, 0];
  const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const mstr = m => `matrix(${m.map(v => Math.round(v * 1000) / 1000).join(',')})`;
  // ---------- poses (degrees: arms/legs "raise" forward, elbows/knees "bend"; feet are planted unless the pose says otherwise) ----------
  const POSES = {
    idle: { lean: 2, crouch: 3, aF: [12, 22], aB: [-10, 18], feet: [18, -16], hand: 'open' },
    stance: { lean: 8, crouch: 14, neck: -4, aF: [66, 118], aB: [42, 128], feet: [34, -28] },
    boxer: { lean: 10, crouch: 12, neck: -6, aF: [74, 128], aB: [58, 132], feet: [28, -24] },
    windup: { lean: -12, crouch: 18, x: -8, aF: [22, 138], aB: [76, 108], feet: [30, -34], neck: 4 },
    punch: { lean: 20, crouch: 10, x: 18, aF: [92, 2], aB: [24, 132], feet: [52, -36], neck: -8 },
    punch2: { lean: 22, crouch: 12, x: 20, aF: [30, 120], aB: [94, 4], feet: [50, -36], neck: -8 },
    kick: { lean: -16, crouch: 4, aF: [50, 100], aB: [70, 80], lF: [100, 12, 20], plant: 'b', feet: [0, -20], neck: 6 },
    uppercut: { lean: 6, crouch: -6, y: -18, aF: [168, 28], aB: [30, 120], lF: [36, 70, 10], plant: 'b', feet: [0, -24], neck: -16 },
    hit: { lean: -20, crouch: 16, x: -14, neck: 16, head: 10, aF: [34, 46], aB: [56, 60], feet: [26, -36], expr: 'hurt' },
    knockback: { lean: -40, y: -46, x: -70, neck: 14, head: 10, aF: [126, 30], aB: [146, 20], lF: [44, 64, 10], lB: [12, 76, 10], plant: 'none', expr: 'shocked', hand: 'open' },
    land: { lean: -10, crouch: 34, x: -90, aF: [40, 60], aB: [60, 70], feet: [-60, -126], expr: 'hurt' },
    victory: { lean: -6, crouch: 4, neck: -10, aF: [176, 18], aB: [26, 118], feet: [22, -20], expr: 'grin' },
    cheer: { lean: -4, y: -36, aF: [170, 20], aB: [170, 20], lF: [30, 60, 0], lB: [10, 70, 0], plant: 'none', expr: 'happy', hand: 'open' },
    defeat: { lean: 34, crouch: 78, neck: 22, head: 10, aF: [10, 10], aB: [-4, 8], feet: [40, -40], kneelB: 1, expr: 'sad', hand: 'open' },
    block: { lean: 4, crouch: 20, aF: [86, 150], aB: [84, 148], feet: [30, -28], neck: 8, expr: 'intense' },
    bow: { lean: 40, crouch: 2, neck: 14, aF: [-2, 6], aB: [-4, 6], feet: [12, -12], expr: 'chill', hand: 'open' },
  };
  const ZERO = () => ({ x: 0, y: 0, rot: 0, sx: 1, sy: 1, lean: 0, crouch: 0, neck: 0, head: 0, aF: [0, 0, 0], aB: [0, 0, 0], lF: [0, 0, 0], lB: [0, 0, 0], feet: [16, -14], plant: 'both', kneelB: 0 });
  const norm = P => { const z = ZERO(); for (const k in P) z[k] = Array.isArray(P[k]) ? [...P[k], 0, 0, 0].slice(0, 3) : P[k]; return z; };
  // ---------- one fighter ----------
  class Fighter2D {
    constructor(L, { facing = 1, scale = 1 } = {}) {
      this.el = document.createElementNS(NS, 'g'); this.facing = facing; this.scale = scale; this.t = Math.random() * 6;
      this.pose = norm(POSES.stance); this.from = null; this.target = norm(POSES.stance); this.rate = 10; this.expr = null; this.exprT = 0;
      this.fx = { shake: 0, squash: 0, sqv: 0, smear: null, flash: 0 }; this.prev = {}; this.x = 0; this.y = 0; this.base = 'stance';
      this.setLook(L);
    }
    setLook(L) {
      this.L = L; const D = this.D = dims(L); this.P = profile(D); this.faces = {};
      const tor = torso(L, D, { beltColor: this.beltColor, emblem: this.emblem }), hw = headwear(L), hr = hair(L);
      const hairFront = hw.hatOn ? hr.front : [...hr.front, ...hr.top]; // a hat flattens spikes, buns and crests; anything still poking out is clipped
      const parts = {
        defs: DEFS,
        armB_up: upperArm(L, D, false), armB_fore: foreArm(L, D), armB_hand: fist(L, D),
        hairBack: (hw.clip2 ? hw.clip2.def : '') + hairSvg(L, hr.back, hw.clip2 && hw.clip2.id),
        legB_thigh: thigh(L, D), legB_shin: shin(L, D), legB_shoe: shoe(L, D),
        legF_thigh: thigh(L, D), legF_shin: shin(L, D), legF_shoe: shoe(L, D),
        torso: tor.svg, neck: cel(`M${-D.neckW},6L${D.neckW},6L${D.neckW * .85},${-D.neckLen - 6}L${-D.neckW * .9},${-D.neckLen - 6}Z`, hx(L.skin), { shades: [`M${-D.neckW * 2},10L${-D.neckW * .2},10L0,-40L${-D.neckW * 2},-40Z`, `M-30,-${D.neckLen + 6}L30,-${D.neckLen + 6}L30,${-D.neckLen + 2}L-30,${-D.neckLen + 2}Z`] }) + ((L.acc || []).includes('choker') ? `<rect x="${-D.neckW - 1}" y="-6" width="${D.neckW * 2 + 2}" height="5" fill="#121214"/><circle cx="${D.neckW * .6}" cy="-1" r="2" fill="none" stroke="#ddd" stroke-width="1"/>` : ''),
        headBack: hw.behind,
        armF_up: upperArm(L, D, true), armF_fore: foreArm(L, D), armF_hand: fist(L, D),
      };
      for (const k in parts) parts[k] = muteSvg(parts[k]);
      this.headStatic = { base: headBase(L), hairFront: (hw.clip ? hw.clip.def : '') + hairSvg(L, hairFront, hw.clip && hw.clip.id), hat: hw.over, eyes: eyewear(L), acc: headAcc(L), beard: beard(L) };
      this.tailAt = hw.tailAt || [-27, -38];
      this.handOpen = muteSvg(fist(L, D, true));
      const order = ['defs', 'armB_fore', 'armB_hand', 'armB_up', 'hairBack', 'legB_shin', 'legB_shoe', 'legB_thigh', 'legF_shin', 'legF_shoe', 'legF_thigh', 'torso', 'neck', 'headBack', 'head', 'armF_fore', 'armF_hand', 'armF_up', 'fx']; // upper segments overlap the joint below
      this.el.innerHTML = ''; this.g = {};
      for (const k of order) { const g = document.createElementNS(NS, 'g'); g.dataset.part = k; this.el.appendChild(g); this.g[k] = g; if (parts[k] !== undefined) g.innerHTML = parts[k]; }
      this.g.root = this.el; if (L.ghost) this.el.setAttribute('opacity', '.55'); else this.el.removeAttribute('opacity');
      this.handState = { F: 'fist', B: 'fist' }; this.parts = parts;
      this.drawHead(this.curExpr || 'neutral', true);
      this.update(0);
    }
    drawHead(expr, force) {
      if (!force && this.curExpr === expr) return; this.curExpr = expr;
      const H = this.headStatic, skin = hx(this.L.skin);
      if (!this.faces[expr]) { const fc = face(this.L, expr); this.faces[expr] = muteSvg(H.base + fc.s + H.beard + H.hairFront + fc.over + H.acc + H.hat + H.eyes); }
      this.g.head.innerHTML = this.faces[expr];
    }
    setExpr(name, dur = 1.2) { this.expr = name; this.exprT = dur; }
    // ---------- animation ----------
    to(name, rate = 10) { const P = typeof name === 'string' ? POSES[name] : name; this.target = norm(P); this.rate = rate; if (P.expr) this.setExpr(P.expr, 99); if (typeof name === 'string') this.poseName = name; }
    rest(name = this.base) { this.base = name; this.to(name, 8); this.expr = null; }
    play(seq) { // [{pose, dur, rate, smear:'F'|'B'|'legF', shake, squash, x}] -> Promise
      this.seq = seq.map(s => ({ ...s })); this.seqI = -1; this.seqT = 0; return new Promise(res => { this.seqDone = res; this.next(); });
    }
    next() { this.seqI++; const s = this.seq && this.seq[this.seqI]; if (!s) { const d = this.seqDone; this.seq = null; this.seqDone = null; this.rest(); if (d) d(); return; }
      this.seqT = s.dur; this.to(s.pose, s.rate || 14); this.smearOn = s.smear || null; if (s.shake) this.fx.shake = s.shake; if (s.squash) this.fx.sqv += s.squash; if (s.expr) this.setExpr(s.expr, s.dur + .2); if (s.cb) s.cb(); }
    hit(power = 1) { this.fx.shake = 6 + power * 4; this.fx.sqv -= .6; this.fx.flash = .12; }
    update(dt) {
      this.t += dt;
      if (this.seq) { this.seqT -= dt; if (this.seqT <= 0) this.next(); }
      const k = 1 - Math.exp(-dt * this.rate), C = this.pose, Tg = this.target;
      for (const key of ['x', 'y', 'rot', 'sx', 'sy', 'lean', 'crouch', 'neck', 'head', 'kneelB']) C[key] += ((Tg[key] ?? 0) - C[key]) * k;
      for (const key of ['aF', 'aB', 'lF', 'lB']) for (let i = 0; i < 3; i++) C[key][i] += (Tg[key][i] - C[key][i]) * k;
      for (let i = 0; i < 2; i++) C.feet[i] += (Tg.feet[i] - C.feet[i]) * k;
      C.plant = Tg.plant; C.hand = Tg.hand;
      const fighting = this.base === 'stance' || this.base === 'boxer';
      const bounce = !this.seq && fighting ? Math.abs(Math.sin(this.t * 5.2)) * 4 : 0;
      const f = this.fx; f.sqv += (-f.squash * 120 - f.sqv * 14) * dt; f.squash += f.sqv * dt;
      if (this.expr && (this.exprT -= dt) <= 0) this.expr = null;
      this.drawHead(this.expr || (this.base === 'idle' ? 'neutral' : this.L.arch === 'cool' ? 'smug' : 'focused'));
      this.solve(C, dt, bounce, 1 + f.squash);
    }
    // the game drives a fully worked-out pose every frame (no tweening here; the game eases its own pose)
    drive(Q, dt) { this.t += dt; this.pose = Q; if (Q.expr) this.drawHead(Q.expr); this.solve(Q, dt, 0, Q.sq || 1); }
    solve(C, dt, bounce, sq) {
      const f = this.fx; f.shake = Math.max(0, f.shake - dt * 40);
      const breath = Math.sin(this.t * 2.2) * .012;
      // forward kinematics
      const D = this.D, ankleH = 12 + ((F2D.SHOE[this.L.shoes] || {}).sh || 0) * .6;
      const sx = (rnd2() * f.shake), sy = (rnd2() * f.shake * .5), flipX = C.flipX ?? 1;
      const legLen = D.thighLen + D.shinLen, hipH = legLen + ankleH - C.crouch - bounce * .5, piv = hipH * .9;
      let root = mul(T(this.x + C.x * this.facing + sx, this.y + C.y + sy), Sc(this.facing * flipX * this.scale / Math.sqrt(sq), this.scale * sq));
      root = mul(root, mul(T(0, -piv), mul(R(C.rot), T(0, piv)))); // whole-body turns pivot around the middle of the body
      const pelvis = mul(root, T(0, -hipH)), tor = mul(pelvis, mul(R(C.lean), Sc(1 + (C.turn ?? this.turn ?? 0) * .08, 1 + breath)));
      const set = (k, m) => this.g[k] && this.g[k].setAttribute('transform', mstr(m));
      set('torso', tor);
      const neck = mul(tor, mul(T(2, -D.torsoLen + 2), R(C.neck))); set('neck', neck);
      const head = mul(neck, mul(mul(T(1, -D.neckLen), R(C.head)), Sc(HS, HS))); set('head', head); set('headBack', head); set('hairBack', head);
      const tails = this.g.headBack.querySelector('.tails'); if (tails) tails.setAttribute('transform', `translate(${this.tailAt[0]},${this.tailAt[1]}) rotate(${Math.sin(this.t * 7) * 8 - C.lean * .3})`);
      // turn: 0 = side view (fights), 1 = a three-quarter view toward the camera (creator, showcase) with the arms at the sides of the chest
      const tu = C.turn ?? this.turn ?? 0, lerp = (a, b) => a + (b - a) * tu;
      const arm = (side, A, sh) => { const s = mul(tor, mul(T(sh[0], sh[1]), R(-A[0] + (side === 'F' ? 8 : -7) * tu))), e = mul(s, mul(T(0, D.upLen), R(-A[1]))), h = mul(e, mul(T(0, D.foreLen), R(-A[2] - 6)));
        set(`arm${side}_up`, s); set(`arm${side}_fore`, e); set(`arm${side}_hand`, h); return { e, h }; };
      const aF = arm('F', C.aF, [lerp(D.shoulder * .3, -D.shoulder * .7), -D.torsoLen * .86]), aB = arm('B', C.aB, [lerp(-D.shoulder * .42, D.chest * .74 + D.bust * .4), -D.torsoLen * .88 + tu * 3]);
      const hand = C.hand === 'open' ? 'open' : C.hand === 'pocket' ? 'pocket' : 'fist';
      for (const side of ['F', 'B']) if (this.handState[side] !== hand) { this.handState[side] = hand; this.g[`arm${side}_hand`].innerHTML = hand === 'open' ? this.handOpen : hand === 'pocket' ? '' : this.parts[`arm${side}_hand`]; }
      // legs: planted feet use two-bone IK so stances and crouches keep the feet on the ground
      const leg = (side, Lg, hipX, footX, planted, kneel) => {
        const hipM = mul(pelvis, T(hipX, side === 'F' ? 4 : 2));
        let th, kn;
        if (planted) {
          const hip = [hipX, -hipH + 3], tgt = [footX, -ankleH - (kneel ? -ankleH + 6 : 0)], a = D.thighLen, b = D.shinLen;
          let vx = tgt[0] - hip[0], vy = tgt[1] - hip[1]; const d = Math.min(a + b - .5, Math.max(Math.abs(a - b) + 1, Math.hypot(vx, vy)));
          const base = Math.atan2(-vx, vy) / D2R, al = Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d)))) / D2R, be = Math.acos(Math.min(1, Math.max(-1, (a * a + b * b - d * d) / (2 * a * b)))) / D2R;
          th = base - al - C.rot; kn = 180 - be;
          if (kneel) { th = base - al; }
        } else { th = -Lg[0]; kn = Lg[1]; }
        const t = mul(hipM, R(th)), kk = mul(t, mul(T(0, D.thighLen), R(kn))), an = mul(kk, mul(T(0, D.shinLen), R(planted ? -th - kn - C.rot : Lg[2])));
        set(`leg${side}_thigh`, t); set(`leg${side}_shin`, kk); set(`leg${side}_shoe`, an); return { k: kk, a: an };
      };
      const pl = C.plant, pF = C.plantF ?? pl === 'both', pB = C.plantB ?? (pl === 'both' || pl === 'b');
      const lF = leg('F', C.lF, lerp(D.hip * .38, -D.hip * .44), C.feet[0], pF, false), lB = leg('B', C.lB, lerp(-D.hip * .38, D.hip * .5), C.feet[1], pB, C.kneelB > .5);
      // smear frames: a fast fist or foot leaves a stretched ghost of itself and speed lines
      let smear = this.smearOn;
      const segs = { F: aF, B: aB, legF: lF, legB: lB }, now = {};
      for (const k in segs) { const s = segs[k]; now[k] = [apply(s.e || s.k, 0, 0), apply(s.h || s.a, 0, 10)]; }
      if (this.autoSmear && this.prev.F) { let best = 0; for (const k in now) { const sp = Math.hypot(now[k][1][0] - this.prev[k][1][0], now[k][1][1] - this.prev[k][1][1]) / Math.max(.008, dt) / this.scale; if (sp > 2600 && sp > best) { best = sp; smear = k; } } }
      const fxg = this.g.fx; let fxs = '';
      if (smear && this.prev[smear]) { const p0 = now[smear][0], p1 = now[smear][1], pr = this.prev[smear];
        const sp = Math.hypot(p1[0] - pr[1][0], p1[1] - pr[1][1]); if (sp > 6) { const col = smear.startsWith('leg') ? (F2D.BOT[this.L.bottom] || F2D.BOT.jeans).c : (F2D.TOP[this.L.top] || F2D.TOP.tee).c;
          const iv = 1 / (this.scale * this.facing * flipX), ivy = 1 / (this.scale * sq); // undo the root scale for the fx group (it lives in screen space)
          fxs += `<path d="M${pr[0][0]},${pr[0][1]}L${pr[1][0]},${pr[1][1]}L${p1[0]},${p1[1]}L${p0[0]},${p0[1]}Z" fill="${col}" opacity=".5"/><path d="M${pr[1][0]},${pr[1][1]}L${p1[0]},${p1[1]}" stroke="#fff" stroke-width="${10 * this.scale}" stroke-linecap="round" opacity=".55"/>`;
          for (let i = 0; i < 3; i++) fxs += `<path d="M${p1[0] - (p1[0] - pr[1][0]) * 2.2},${p1[1] + (i - 1) * 14 * this.scale}L${p1[0] - (p1[0] - pr[1][0]) * .4},${p1[1] + (i - 1) * 14 * this.scale}" stroke="${OUT}" stroke-width="2" opacity=".45"/>`; } }
      this.prev = now;
      fxg.innerHTML = fxs;
      if (f.flash > 0) f.flash -= dt;
      const want = f.flash > 0 ? 'brightness(2.2) saturate(.2)' : (this.glowFilter || ''); if (this.el.style.filter !== want) this.el.style.filter = want;
      // where things are, for effects (screen space of the parent svg)
      this.anchors = { handF: apply(aF.h, 0, 14), handB: apply(aB.h, 0, 14), footF: apply(lF.a, 10, 8), footB: apply(lB.a, 10, 8), head: apply(head, 6, -38), mouth: apply(head, 24, -12), chest: apply(tor, 0, -D.torsoLen * .65), pelvis: apply(pelvis, 0, 0) };
    }
  }
  const rnd2 = () => Math.random() * 2 - 1;
  // ready-made attack and reaction sequences
  const SEQ = {
    punch: [{ pose: 'windup', dur: .2, rate: 16 }, { pose: 'punch', dur: .14, rate: 40, smear: 'F', squash: .9 }, { pose: 'punch', dur: .2, rate: 20 }, { pose: 'stance', dur: .25, rate: 10 }],
    combo: [{ pose: 'windup', dur: .16, rate: 16 }, { pose: 'punch', dur: .1, rate: 40, smear: 'F' }, { pose: 'punch2', dur: .1, rate: 40, smear: 'B' }, { pose: 'uppercut', dur: .22, rate: 30, smear: 'F', squash: 1.2 }, { pose: 'stance', dur: .3, rate: 9 }],
    kick: [{ pose: 'windup', dur: .18, rate: 16 }, { pose: 'kick', dur: .2, rate: 32, smear: 'legF', squash: .8 }, { pose: 'kick', dur: .14, rate: 16 }, { pose: 'stance', dur: .3, rate: 10 }],
    hit: [{ pose: 'hit', dur: .3, rate: 30, shake: 10, squash: -.8 }, { pose: 'stance', dur: .3, rate: 8 }],
    knockback: [{ pose: 'hit', dur: .08, rate: 40, shake: 12 }, { pose: 'knockback', dur: .42, rate: 14 }, { pose: 'land', dur: .4, rate: 22, squash: -1.6, shake: 6 }, { pose: 'stance', dur: .5, rate: 6 }],
    victory: [{ pose: 'cheer', dur: .4, rate: 14, squash: 1 }, { pose: 'victory', dur: 1.6, rate: 10, squash: -.6 }],
    defeat: [{ pose: 'hit', dur: .2, rate: 20, shake: 8 }, { pose: 'defeat', dur: 2.4, rate: 6 }],
  };
  Object.assign(F2D, { POSES, SEQ, Fighter2D });
})();
