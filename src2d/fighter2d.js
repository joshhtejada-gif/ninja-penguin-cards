
// ================= 2D fighters: SVG paper dolls in a bold Y2K fighting-game style =================
// Each fighter is a 2D skeleton (pelvis, torso, neck, head, two arms, two legs). Every body part and every
// clothing layer is drawn in the same local frame as its bone, so layers always line up on every body type.
// Poses are joint angles; the animator blends between them with squash & stretch, slides, shakes and smears.
const F2D = (() => {
  const NS = 'http://www.w3.org/2000/svg', OUT = '#15101c', OW = 3.4;
  let UID = 0;
  // ---------- colour helpers ----------
  const toRGB = c => { if (typeof c === 'number') return [(c >> 16) & 255, (c >> 8) & 255, c & 255]; const h = c.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(x => x + x).join('') : h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const toHex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const shade = (c, k) => toHex(toRGB(c).map(v => k < 1 ? v * k : v + (255 - v) * (k - 1))); // k<1 darker, k>1 toward white
  const mix = (a, b, t) => { const A = toRGB(a), B = toRGB(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
  const hx = c => typeof c === 'number' ? toHex(toRGB(c)) : c;
  const r1 = v => Math.round(v * 10) / 10;
  // ---------- smooth closed/open paths through points (Catmull-Rom -> cubic Bezier) ----------
  function smooth(pts, closed = true, tension = 1) {
    const n = pts.length; if (n < 2) return '';
    const P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), t = tension / 6;
      d += `C${r1(p1[0] + (p2[0] - p0[0]) * t)},${r1(p1[1] + (p2[1] - p0[1]) * t)} ${r1(p2[0] - (p3[0] - p1[0]) * t)},${r1(p2[1] - (p3[1] - p1[1]) * t)} ${r1(p2[0])},${r1(p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  }
  const poly = pts => 'M' + pts.map(p => `${r1(p[0])},${r1(p[1])}`).join('L') + 'Z';
  // a cel-shaded shape: base fill, shadow/highlight shapes clipped inside it, details, then a thick outline
  function cel(d, base, opts = {}) {
    const id = 'c' + (++UID), sh = opts.shadow || shade(base, .74), hi = opts.hi || shade(base, 1.28);
    let inner = '';
    (opts.shades || []).forEach(s => { inner += `<path d="${s}" fill="${sh}"/>`; });
    (opts.deep || []).forEach(s => { inner += `<path d="${s}" fill="${shade(base, .58)}"/>`; });
    (opts.lights || []).forEach(s => { inner += `<path d="${s}" fill="${hi}"/>`; });
    if (opts.detail) inner += opts.detail;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${opts.fill || base}"/>` + (inner ? `<g clip-path="url(#${id})">${inner}</g>` : '') +
      (opts.noLine ? '' : `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="${opts.ow || OW}" stroke-linejoin="round" stroke-linecap="round"/>`);
  }
  const line = (d, w = 2, c = OUT, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  // a limb segment pointing down from its joint: half-widths at top, middle and bottom, muscle bulges front/back
  function limb(len, wt, wm, wb, { fb = 0, bb = 0, mid = .42, extraBottom = 0 } = {}) {
    const L = len + extraBottom;
    return smooth([[0, -wt * .9], [wt, -wt * .3], [wm + fb, L * mid], [wb, L - wb * .3], [wb * .6, L + wb * .5], [-wb * .6, L + wb * .5], [-wb, L - wb * .3], [-wm - bb, L * mid], [-wt, -wt * .3]]);
  }
  const backHalf = (len, w) => `M${-w * 3},${-w * 2}L${-w * .15},${-w * 2}L${-w * .35},${len + w * 2}L${-w * 3},${len + w * 2}Z`; // the shadowed back side of a limb
  // ---------- proportions for each sex and body type ----------
  const BUILD = {
    slim: { sh: .88, ch: .86, wa: .86, hip: .9, arm: .78, leg: .82, H: 1.01 }, athletic: { sh: 1, ch: 1, wa: 1, hip: 1, arm: 1, leg: 1, H: 1 },
    muscular: { sh: 1.26, ch: 1.2, wa: 1.04, hip: 1.04, arm: 1.5, leg: 1.28, H: 1.02, neck: 1.3 }, heavy: { sh: 1.12, ch: 1.24, wa: 1.5, hip: 1.3, arm: 1.36, leg: 1.42, H: 1, belly: 24, neck: 1.3 },
    curvy: { sh: .98, ch: 1.02, wa: .9, hip: 1.3, arm: 1.04, leg: 1.24, H: .99, bust: 7 }, stocky: { sh: 1.16, ch: 1.2, wa: 1.3, hip: 1.14, arm: 1.32, leg: 1.3, H: .93, neck: 1.25 },
    short: { sh: .97, ch: .98, wa: 1, hip: 1, arm: .96, leg: .98, H: .88 }, tall: { sh: 1.04, ch: 1, wa: .97, hip: .98, arm: .98, leg: .96, H: 1.1 },
  };
  function dims(L) {
    const fem = L.sex === 'f', key = L.build === 'curvy' && !fem ? 'stocky' : (L.build || 'athletic'), B = BUILD[key] || BUILD.athletic, H = B.H * (fem ? .95 : 1);
    return { fem, key, H, B,
      shoulder: (fem ? 33 : 42) * B.sh, chest: (fem ? 29 : 35) * B.ch, waist: (fem ? 22 : 27) * B.wa, hip: (fem ? 33 : 29) * B.hip, belly: B.belly || 0, bust: fem ? 9 + (B.bust || 0) + (key === 'heavy' ? 5 : 0) - (key === 'slim' ? 3 : 0) : 0,
      glute: fem ? 8 * B.hip : 4, neckW: (fem ? 9.5 : 12.5) * (B.neck || 1),
      upper: [(fem ? 11.5 : 15) * B.arm, (fem ? 11 : 14.5) * B.arm, (fem ? 8.5 : 10.5) * B.arm], fore: [(fem ? 9 : 11.5) * B.arm, (fem ? 9.5 : 12) * B.arm, (fem ? 6.5 : 8) * B.arm],
      thigh: [(fem ? 20 : 19) * B.leg * (key === 'curvy' ? 1.1 : 1), (fem ? 16.5 : 16.5) * B.leg, (fem ? 10.5 : 12) * B.leg], shin: [(fem ? 10.5 : 12) * B.leg, (fem ? 11.5 : 13) * B.leg, (fem ? 6.5 : 7.5) * B.leg],
      torsoLen: 128 * H, upLen: 66 * H, foreLen: 58 * H, thighLen: 98 * H, shinLen: 94 * H, ankle: 12, neckLen: 15 * H };
  }
  return { NS, OUT, OW, shade, mix, hx, smooth, poly, cel, line, limb, backHalf, dims, uid: () => ++UID, r1 };
})();
