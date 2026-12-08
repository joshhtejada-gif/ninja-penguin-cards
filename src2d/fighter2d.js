// ================= 2D fighters: SVG paper dolls, drawn as stylized caricatures =================
// Each fighter is a 2D skeleton (pelvis, torso, neck, head, two arms, two legs). Every body part and every
// clothing layer is drawn in the same local frame as its bone, so layers always line up on every body type.
// The look: big heads with strong features, painterly shading (soft gradients, brushy hatching, paper grain),
// thick soft outlines tinted by the colour they wrap, and a muted, slightly grungy palette.
const F2D = (() => {
  const NS = 'http://www.w3.org/2000/svg', OUT = '#2a2024', OW = 4.2;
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
  // shared paint: a soft light-to-shadow wash, brushy hatching for shadows, and paper grain
  const DEFS = `<defs><linearGradient id="f2v" x1=".8" y1="0" x2=".15" y2="1"><stop offset="0" stop-color="#fff6e6" stop-opacity=".2"/><stop offset=".42" stop-color="#fff6e6" stop-opacity="0"/><stop offset=".62" stop-color="#2a1418" stop-opacity="0"/><stop offset="1" stop-color="#2a1418" stop-opacity=".24"/></linearGradient>` +
    `<pattern id="f2h" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0,2.5h7M2,7.5h8" stroke="#22121a" stroke-width="1.3" stroke-linecap="round" opacity=".2"/></pattern>` +
    `<pattern id="f2g" width="23" height="19" patternUnits="userSpaceOnUse"><g fill="#2a1418" opacity=".13"><circle cx="3.5" cy="4.6" r="1"/><circle cx="14.6" cy="2.6" r=".8"/><circle cx="9.6" cy="12.4" r="1.1"/><circle cx="19.4" cy="10.6" r=".8"/><circle cx="5.6" cy="16.2" r=".9"/><circle cx="16.6" cy="15.8" r="1"/></g><g fill="#fff4e0" opacity=".16"><circle cx="11.4" cy="6.4" r=".8"/><circle cx="2.4" cy="10.4" r=".7"/><circle cx="20.4" cy="5" r=".6"/><circle cx="12.4" cy="17.2" r=".7"/></g></pattern></defs>`;
  // the outline takes a deep tint of the colour it wraps, so lines read soft rather than black
  const inkOf = base => mix(shade(base, .3), '#24181c', .58);
  // a painted shape: base fill, a soft volume wash, shadow and light shapes with feathered edges and brush hatching,
  // details and paper grain clipped inside it, then a thick soft outline
  function cel(d, base, opts = {}) {
    base = hx(base);
    const id = 'c' + (++UID), sh = opts.shadow || shade(base, .72), hi = opts.hi || shade(base, 1.22), lc = opts.lc || inkOf(base), w = opts.ow || OW;
    const sd = opts.shades || [];
    let inner = '';
    sd.forEach(s => { inner += `<path d="${s}" fill="${sh}" stroke="${sh}" stroke-width="7" stroke-opacity=".38" opacity=".93"/>`; });
    if (sd.length && !opts.flat) inner += `<path d="${sd.join('')}" fill="url(#f2h)"/>`;
    (opts.deep || []).forEach(s => { inner += `<path d="${s}" fill="${shade(base, .56)}" stroke="${shade(base, .56)}" stroke-width="5" stroke-opacity=".3"/>`; });
    (opts.lights || []).forEach(s => { inner += `<path d="${s}" fill="${hi}" stroke="${hi}" stroke-width="5" stroke-opacity=".3" opacity=".88"/>`; });
    if (opts.detail) inner += opts.detail;
    if (!opts.flat) inner += `<rect x="-320" y="-320" width="640" height="640" fill="url(#f2g)"/>`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${opts.fill || base}"/>` + (opts.flat ? '' : `<path d="${d}" fill="url(#f2v)"/>`) + `<g clip-path="url(#${id})">${inner}</g>` +
      (opts.noLine ? '' : `<path d="${d}" fill="none" stroke="${lc}" stroke-width="${r1(w * 1.9)}" stroke-opacity=".17" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${lc}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`);
  }
  // the muted print palette: every colour in a finished part is pulled toward a dusty, warm mid-tone
  const MUTE = new Map();
  function mute(h) {
    let m = MUTE.get(h); if (m) return m;
    const [r, g, b] = toRGB(h.length === 4 ? '#' + h.slice(1).split('').map(x => x + x).join('') : h), l = .3 * r + .59 * g + .11 * b, k = .74;
    m = toHex([(l + (r - l) * k) * .9 + 18, (l + (g - l) * k) * .88 + 15, (l + (b - l) * k) * .84 + 14]); MUTE.set(h, m); return m;
  }
  const muteSvg = s => s.replace(/(?<!url\()#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, mute);
  const line = (d, w = 2, c = OUT, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  // a limb segment pointing down from its joint: half-widths at top, middle and bottom, muscle bulges front/back
  function limb(len, wt, wm, wb, { fb = 0, bb = 0, mid = .42, extraBottom = 0 } = {}) {
    const L = len + extraBottom;
    return smooth([[0, -wt * .9], [wt, -wt * .3], [wm + fb, L * mid], [wb, L - wb * .3], [wb * .6, L + wb * .5], [-wb * .6, L + wb * .5], [-wb, L - wb * .3], [-wm - bb, L * mid], [-wt, -wt * .3]]);
  }
  const backHalf = (len, w) => `M${-w * 3},${-w * 2}L${-w * .15},${-w * 2}L${-w * .35},${len + w * 2}L${-w * 3},${len + w * 2}Z`; // the shadowed back side of a limb
  // ---------- proportions for each sex and body type ----------
  const BUILD = {
    slim: { sh: .87, ch: .82, wa: .84, hip: .88, arm: .74, leg: .78, H: 1.05 }, athletic: { sh: 1, ch: 1, wa: 1, hip: 1, arm: 1, leg: 1, H: 1 },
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
  return { NS, OUT, OW, DEFS, shade, mix, hx, smooth, poly, cel, line, limb, backHalf, dims, mute, muteSvg, inkOf, uid: () => ++UID, r1 };
})();
