
// ---------- fighter animation: poses, actions, springs and looking around ----------
const EXPR = { // brow tilt (+ angry, - worried), brow height, upper lid, lower lid, pupil size, beak open, brow asymmetry
  neutral: [0, 0, .18, 0, 1, 0, 0], focused: [.32, -.012, .36, .12, .9, 0, 0], smug: [.05, .01, .5, .2, 1, .06, .3],
  happy: [-.25, .02, .05, .8, 1, .6, 0], shocked: [-.4, .05, 0, 0, .55, .85, 0], angry: [.6, -.025, .42, .22, .82, .3, 0],
  sad: [-.5, .012, .46, 0, 1.12, .12, 0], yell: [.65, -.03, .28, .1, .72, 1, 0], dizzy: [-.2, .02, .12, 0, 1, .45, 0],
  intense: [.55, -.022, .46, .26, .66, .15, 0], hurt: [.35, -.01, .7, .3, .8, .5, 0], sleepy: [-.1, 0, .72, .1, 1, 0, 0],
};

function setFace(p, name, dur = 1.2) { p.faceTmp = name; p.faceTmpT = dur; }
function pAct(p, name, o = {}) {
  if (p.act && p.act.done) { const d = p.act.done; p.act.done = null; d(); }
  p.act = { name, t: 0, dur: o.dur ?? ACT_DUR[name] ?? 1, ...o }; p.idleT = rnd(5, 9);
}
const ACT_DUR = { hop: .7, cheer: 2, strike: .55, knockback: .9, launch: 1.6, tap: 1.8, stretch: 1.7, bow: 1.4, look: 2.2, bounce: 1.2,
  fistpump: 1.1, spin: 1.1, slide: 1, sit: 99, fall: 1.2, stomp: 1.6, nod: .5 };
const sm = (a, b, u) => { const k = clamp((u - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const ACTIONS = {
  hop(P, u) { // anticipation squash, stretch in the air, squash on landing
    if (u < .15) { P.sq = 1 - .22 * sm(0, .15, u); }
    else if (u < .85) { const k = (u - .15) / .7; P.y = Math.sin(k * Math.PI) * .6; P.sq = 1.12 - .12 * Math.abs(k - .5) * 2; P.aL[2] = -1.4; P.aR[2] = 1.4; }
    else P.sq = .8 + .2 * sm(.85, 1, u);
  },
  cheer(P, u, a) {
    const c = (a.t * 2.6) % 1; P.y = Math.sin(c * Math.PI) * .45; P.sq = c < .1 || c > .9 ? .85 : 1.08;
    P.aL = [0, 0, -2.6 + Math.sin(a.t * 14) * .25, -.3]; P.aR = [0, 0, 2.6 - Math.sin(a.t * 14) * .25, .3];
  },
  strike(P, u, a) { // wind up, fast strike, follow through
    const d = a.dir || 1, wind = sm(0, .38, u) * (1 - sm(.38, .48, u)), hit = sm(.38, .5, u) * (1 - sm(.7, 1, u));
    P.lean = -.25 * wind + .4 * hit; P.x = d * (-.12 * wind + .35 * hit); P.sq = 1 - .08 * wind + .06 * hit;
    const arm = d > 0 ? 'aR' : 'aL'; P[arm] = [.9 * wind - 1.65 * hit, 0, d * (.3 + .2 * wind), -.6 * wind];
    P.rotY = d * (.35 * wind - .25 * hit);
  },
  knockback(P, u, a) {
    const d = a.dir || 1, f = u < .15 ? u / .15 : 1 - sm(.15, 1, u);
    P.x = d * .9 * f; P.tilt = -d * .45 * f; P.y = .18 * Math.sin(Math.PI * Math.min(1, u / .3)); P.sq = 1 - .18 * (u < .12 ? u / .12 : f * .5);
    P.aL = [-.6 * f, 0, -1.2 * f - .2, 0]; P.aR = [-.6 * f, 0, 1.2 * f + .2, 0]; P.hx = -.3 * f;
  },
  launch(P, u, a, p) {
    const d = a.dir || 1; P.x = d * 2.6 * u; P.y = Math.sin(u * Math.PI) * 2.2; P.tilt = -d * u * Math.PI * 2.5;
    P.aL[2] = -2; P.aR[2] = 2; if (u >= 1) p.down = 1;
  },
  tap(P, u, a) { const k = Math.max(0, Math.sin(a.t * 13)); P.lR = [-.15 - .25 * k, .35 * k]; P.aL[2] = -.4; P.aR = [0, 0, .5, -.6]; P.hz = .1; },
  stretch(P, u) { const k = sm(0, .3, u) * (1 - sm(.75, 1, u)); P.aL = [-.2 * k, 0, -.24 - 2.5 * k, 0]; P.aR = [-.2 * k, 0, .24 + 2.5 * k, 0]; P.lean = -.18 * k; P.sq = 1 + .07 * k; P.hx = -.3 * k; },
  bow(P, u) { const k = sm(0, .35, u) * (1 - sm(.7, 1, u)); P.lean = .55 * k; P.hx = .35 * k; P.aL = [-.5 * k, 0, -.1, -.8 * k]; P.aR = [-.5 * k, 0, .1, .8 * k]; },
  look(P, u, a) { P.hy = Math.sin(a.t * 2.8) * .6 * (1 - sm(.8, 1, u)); },
  bounce(P, u, a) { const c = (a.t * 3.2) % 1; P.y = Math.sin(c * Math.PI) * .22; P.sq = c < .12 || c > .88 ? .88 : 1.05; },
  fistpump(P, u, a) { const k = sm(0, .2, u) * (1 - sm(.8, 1, u)), pump = Math.max(0, Math.sin(a.t * 12)); P.aR = [-.3, 0, 2.5 * k + .3 * pump, -.2]; P.y = .12 * pump * k; P.lean = -.08 * k; },
  spin(P, u, a) { const d = a.dir || 1; P.rotY = d * sm(0, 1, u) * Math.PI * 4; P.x = d * .7 * Math.sin(u * Math.PI); P.y = .3 * Math.sin(u * Math.PI); P.aL[2] = -1.3; P.aR[2] = 1.3; },
  slide(P, u, a) { const d = a.dir || 1, f = u < .2 ? u / .2 : 1 - sm(.4, 1, u) * .0; P.x = d * 1.3 * sm(0, .5, u) * (1 - sm(.7, 1, u) * .9); P.lean = -.3 * f * (1 - sm(.6, 1, u)); P.aL = [-1, 0, -1, 0]; P.aR = [-1, 0, 1, 0]; P.sq = .9 + .1 * u; },
  sit(P, u) { const k = sm(0, .15, u); P.y = -.18 * k; P.lL = [-1.2 * k, 0]; P.lR = [-1.2 * k, 0]; P.lean = .2 * k; P.hx = .45 * k; P.aL = [-.2, 0, -.15, 0]; P.aR = [-.2, 0, .15, 0]; P.sq = 1 - .06 * k; },
  fall(P, u, a) { const d = a.dir || -1, k = sm(0, .5, u); P.tilt = d * k * 1.45; P.y = .3 * k; P.aL[2] = -1.6 * k; P.aR[2] = 1.6 * k; },
  stomp(P, u, a) { const s = Math.sin(a.t * 14); P.lL = [-.4 * Math.max(0, s), 0]; P.lR = [-.4 * Math.max(0, -s), 0]; P.y = .05 * Math.abs(s); P.aL = [0, 0, -.6, -1]; P.aR = [0, 0, .6, 1]; P.lean = .1; },
  nod(P, u) { P.hx = Math.sin(u * Math.PI * 2) * .25; },
};
function baseFace(p) {
  if (p.down) return 'dizzy';
  if (typeof state === 'undefined') return 'neutral';
  if (p.showcase) return 'happy';
  if (state === 'pick' || state === 'reveal') return p === playerPeng && oppNear() ? 'angry' : (typeof archFace === 'function' && archFace(p)) || 'focused';
  return 'neutral';
}
const _v = V(), _w = V();
// (the per-frame fighter loop is animPenguin in peng2d.js)
