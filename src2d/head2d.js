// ---------- heads: big caricature heads in a 3/4 view ----------
// Every head is built on one shared skull (an ellipse), so hair, hats, headbands, glasses and headphones are all
// placed from the same geometry and fit every face. Faces vary below the brow: six jaws, five noses, five eye shapes
// and four brows, and each personality colours the resting face (half-lidded cool guy, snarling hothead, goofy grin...).
(() => {
  const { cel, line, smooth, poly, shade, mix, hx, OUT } = F2D;
  const EYE_COL = [0x3a2414, 0x5a3a1a, 0x2a5a8a, 0x2a7a4a, 0x6a6a7a];
  const D2R = Math.PI / 180, r1 = v => Math.round(v * 10) / 10, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // ---------- the shared skull ----------
  const SK = { cx: 0, cy: -40, rf: 30.5, rb: 29, ry: 32.5 };
  const sk = (deg, t = 0) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [SK.cx + ((c > 0 ? SK.rf : SK.rb) + t) * c, SK.cy + (SK.ry + t) * s]; };
  const arc = (a0, a1, t = 0, n) => { n = n || Math.max(2, Math.ceil(Math.abs(a1 - a0) / 12)); const o = []; for (let i = 0; i <= n; i++) o.push(sk(a0 + (a1 - a0) * i / n, typeof t === 'function' ? t(i / n) : t)); return o; };
  const quad = (p0, c, p1, n = 8) => { const o = []; for (let i = 0; i <= n; i++) { const u = i / n, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; o.push([a * p0[0] + b * c[0] + d * p1[0], a * p0[1] + b * c[1] + d * p1[1]]); } return o; };
  // a ring around the head (headbands, hat rims): from the front silhouette across the temple to the back silhouette
  const wrap = (af, ab, tf, tb, sag) => { const f = sk(af, tf), b = sk(ab, tb); return quad(f, [(f[0] + b[0]) / 2 + 3, (f[1] + b[1]) / 2 + sag], b); };
  const add = (p, d) => [p[0] + d[0], p[1] + d[1]];
  const EYE_N = [10.6, -31.4], EYE_F = [27.2, -32.6], EAR = [-6.5, -29.5];
  // ---------- faces: jaws (upper lip -> chin -> jaw), noses (bridge -> under the nose) ----------
  const JAWS = [
    [[33, -17], [31.6, -12.5], [30.6, -7.5], [26.5, -2], [18, .6], [7, -1], [-3, -5]],
    [[33.6, -17], [32.8, -12], [33, -5], [31, 1.2], [20, 3], [6, 1.5], [-5, -3]],
    [[33, -16.5], [31.6, -10], [30.8, -1.5], [26.8, 5], [17, 6.4], [6, 3.4], [-3, -4]],
    [[33.6, -17], [33.2, -11], [30.6, -3.6], [24, 1.4], [13, 1.8], [1, -2], [-8, -7]],
    [[33, -17], [31, -13], [33.4, -7.5], [36, -.6], [31.6, 5.4], [18, 7], [4, 3.4], [-5, -3]],
    [[32.6, -17], [30.2, -12], [27.4, -5.4], [22.4, .6], [16, 1], [6, -4], [-4, -8]],
  ];
  const NOSES = [
    [[31.6, -33], [35, -27], [37.6, -23], [35.6, -20.8], [32, -20.5]],
    [[32, -33.4], [37.4, -28.4], [42.6, -22.6], [41.4, -18.6], [35.6, -18.4], [32, -19.6]],
    [[32.6, -34.4], [37.4, -31], [40.6, -25.4], [39.2, -20.4], [34.6, -19.8], [32, -20.4]],
    [[31, -32.6], [33, -27.6], [35.6, -24], [34.6, -21.6], [31.6, -21]],
    [[31.6, -33], [35.2, -27.4], [39, -23], [39, -19.4], [33.6, -18.8], [31, -20]],
  ];
  const noseOf = L => (NOSES[L.nose || 0] || NOSES[0]).map(p => L.sex === 'f' ? [30 + (p[0] - 30) * .8, -36.5 + (p[1] + 36.5) * .94] : p);
  const jawOf = L => (JAWS[L.face || 0] || JAWS[0]).map(([x, y]) => L.sex === 'f' ? [x - (x > 20 ? (x - 20) * .07 : 0), y > -8 ? y - 1.4 : y] : [x, y]);
  function headPath(L) { return smooth([[-11, -2], ...arc(128, 352), [31.6, -40.6], [30, -36.6], ...noseOf(L), ...jawOf(L)]); }
  // the skull, its painted shading, the ear
  function headBase(L) {
    const skin = hx(L.skin), f = L.face || 0, strong = f === 1 || f === 4, jaw = jawOf(L), chin = jaw.reduce((a, p) => p[1] > a[1] ? p : a, jaw[0]);
    const n = noseOf(L), tip = n.reduce((a, p) => p[0] > a[0] ? p : a, n[0]), base = n[n.length - 1];
    let det = '';
    // the nose: a soft shadow down its side, the nostril wing, a lit tip
    det += `<path d="M24,-35.5Q${tip[0] - 7},${tip[1] - 3} ${base[0] - 3},${base[1] - .5}Q${tip[0] - 9},${tip[1] + 1} 22.6,-33Z" fill="${shade(skin, .74)}" opacity=".85"/>`;
    det += line(`M${base[0] - 6.5},${base[1] - 2.2}q-1.2,3 2.6,3.4q2,.2 3,-1`, 1.9, shade(skin, .48));
    det += `<ellipse cx="${tip[0] - 2.6}" cy="${tip[1] - 1.6}" rx="2.6" ry="1.7" fill="${shade(skin, 1.3)}" opacity=".8"/>`;
    // cheekbone, jaw and chin modelling
    det += `<path d="M2,-24Q10,-19.6 19,-21Q12,-16.6 5,-18Z" fill="${shade(skin, .84)}" opacity=".45"/>`;
    if (strong) det += line(`M-4,-16Q-1,-6 9,-3.4`, 1.8, shade(skin, .58), .6) + line(`M${chin[0] - 3.5},${chin[1] - 5}q1,2.4 0,4`, 1.4, shade(skin, .55), .8);
    const back = `M-70,-100L-13,-100Q-22,-44 -15,12L-70,12Z`, under = `M-60,-22L-6,-22Q-2,-8 ${chin[0] - 14},${chin[1] - 3.4}Q${chin[0] - 4},${chin[1] - 2} ${chin[0] + 6},${chin[1] - 4}L60,20L-60,20Z`;
    const ear = cel(`M${EAR[0]},${EAR[1]}m-5.6,0a5.6,9.4 0 1,0 11.2,0a5.6,9.4 0 1,0 -11.2,0`, skin, { shades: [`M-20,-44L-7.5,-44L-7.5,-16L-20,-16Z`], detail: line(`M${EAR[0] + .5},${EAR[1] - 4.5}q-3,4.5 .6,9`, 1.7, shade(skin, .5)), ow: 3.2 });
    return cel(headPath(L), skin, { shades: [back, under], lights: [`M6,-67Q22,-65 27.6,-52L21.6,-50Q16,-60 4,-63Z`, `M28.6,-31q4,2.6 6,6.4l-2.2,1q-1.4,-3.4 -4.8,-6Z`], detail: det }) + ear;
  }
  // ---------- expressions ----------
  // lid: upper lid cover, squint: lower lid, tilt: brows (+ angry), lift: brow height, asym: one brow up, mouth: mouth shape
  const MOOD = {
    neutral: { lid: .1, mouth: 'line' }, focused: { lid: .26, squint: .12, tilt: 3, mouth: 'flat' }, smug: { lid: .42, tilt: -1, asym: 3.5, mouth: 'smirk' },
    happy: { closed: 'up', lift: 2, mouth: 'grin', blush: 1 }, grin: { closed: 'up', lift: 1, mouth: 'teeth' }, shocked: { wide: 1.35, pupil: .55, lift: 4.5, tilt: -3, mouth: 'o', sweat: 1 },
    angry: { lid: .32, squint: .2, tilt: 7, lift: -1.5, mouth: 'teeth', mark: 1 }, sad: { lid: .28, tilt: -6, lift: 1.5, mouth: 'frown', tear: 1 }, yell: { lid: .16, tilt: 7.5, lift: -1, mouth: 'yell', mark: 1 },
    dizzy: { dizzy: 1, mouth: 'wobble', lift: 1 }, intense: { lid: .38, squint: .26, tilt: 6, lift: -2, pupil: .8, mouth: 'flat' }, hurt: { hurt: 1, tilt: 4, mouth: 'grimace', sweat: 1 },
    chill: { closed: 'down', mouth: 'smile' }, wink: { wink: 1, mouth: 'smirk', asym: 2 },
    // the resting faces each personality wears
    cool: { lid: .56, squint: .1, tilt: -1, asym: 2.5, mouth: 'smirk', bags: 1 }, snarl: { lid: .3, squint: .26, tilt: 8.5, lift: -2.2, mouth: 'snarl', flare: 1 },
    goofy: { wide: 1.16, goofy: 1, lift: 3, mouth: 'goofy', blush: 1 }, sneer: { lid: .46, squint: .18, tilt: 4, asym: 4.5, mouth: 'sneer', bags: 1 },
    showoff: { lid: .3, asym: 5.5, mouth: 'smirk' }, hype: { wide: 1.2, lift: 3, mouth: 'grin', pupil: .9, blush: 1 }, worried: { tilt: -5.5, lift: 2, mouth: 'wobble', lid: .08, sweat: 1 },
    stoic: { lid: .4, squint: .2, tilt: 2, mouth: 'flat' },
  };
  const PERSONA = { cool: ['neutral', 'focused', 'smug'], hothead: ['neutral', 'focused', 'angry', 'intense'], goofball: ['neutral', 'focused', 'happy', 'grin'], villain: ['neutral', 'focused', 'smug'],
    showoff: ['neutral', 'focused', 'smug'], hype: ['neutral', 'happy'], underdog: ['neutral'], assassin: ['neutral', 'focused'] };
  const PERSONA_MOOD = { cool: 'cool', hothead: 'snarl', goofball: 'goofy', villain: 'sneer', showoff: 'showoff', hype: 'hype', underdog: 'worried', assassin: 'stoic' };
  // eye shapes: half width, half height, iris radius, resting lid
  const EYES = [{ w: 8.6, h: 6.4, ir: 4.2, lid: 0 }, { w: 9, h: 8.8, ir: 4.4, lid: 0 }, { w: 8.8, h: 4.2, ir: 3.9, lid: .14 }, { w: 8.8, h: 6.6, ir: 4.2, lid: .4 }, { w: 6.2, h: 5.2, ir: 2.9, lid: 0 }];
  const BROWS = [{ w: 4.6, arch: 1.2 }, { w: 3.5, arch: 3.4 }, { w: 6.8, arch: 1.6 }, { w: 6.2, arch: .8, uni: 1 }];
  // the face for one expression -> { s: drawn on the skin, over: drawn over the hair (brows and marks) }
  function face(L, expr) {
    const blinkNow = /_b$/.test(expr), E0 = expr.replace(/_b$/, ''), A = L.arch;
    const E = PERSONA[A] && PERSONA[A].includes(E0) ? PERSONA_MOOD[A] : E0, m = MOOD[E] || MOOD.neutral;
    const fem = L.sex === 'f', skin = hx(L.skin), liner = L.liner ?? fem, ic = hx(L.glow || L.eyeCol || EYE_COL[0]), hair = hx(L.hairC ?? 0x1c1616);
    const T = EYES[L.eyes || 0] || EYES[0], wide = m.wide || 1, closed = blinkNow ? 'down' : m.closed;
    let s = '', over = '';
    const eye = ([cx, cy], k, near) => {
      const gk = m.goofy ? (near ? 1.14 : .8) : 1, w = T.w * k * gk, h = T.h * wide * gk;
      if (closed || (m.wink && !near)) return closed === 'up' ? line(`M${cx - w},${cy + 1.5}Q${cx},${cy - 6.5} ${cx + w},${cy + 1}`, 3.4) : line(`M${cx - w},${cy - 1}Q${cx},${cy + 4} ${cx + w},${cy - 1.4}`, 3.4) + (liner && near ? line(`M${cx - w},${cy - .5}l-4.5,-2.6`, 2.4) : '');
      if (m.dizzy) { let d = `M${cx},${cy}`; for (let a = 0; a < 12; a += .5) d += `L${r1(cx + Math.cos(a) * a * .55 * k)},${r1(cy + Math.sin(a) * a * .55)}`; return line(d, 2.2); }
      if (m.hurt && near) return line(`M${cx - w},${cy - 4.5}L${cx + w * .7},${cy}L${cx - w},${cy + 4.5}`, 3.4);
      const lid0 = clamp(T.lid + (m.lid || 0), 0, .8), lid = lid0 > .2 ? lid0 : 0, sq = m.squint || 0, top = cy - h, bot = cy + h * .82;
      const ed = `M${r1(cx - w)},${r1(cy + .6)}Q${r1(cx - w * .12)},${r1(top - h * .5)} ${r1(cx + w)},${r1(cy - h * .2)}Q${r1(cx + w * .12)},${r1(bot + h * .3)} ${r1(cx - w)},${r1(cy + .6)}Z`, eid = 'e' + F2D.uid();
      const ir = Math.min(T.ir * (m.pupil || 1), h * .95) * (near ? 1 : .9), ix = cx + w * (near ? .14 : .22), iy = cy + .3;
      let o = `<clipPath id="${eid}"><path d="${ed}"/></clipPath><path d="${ed}" fill="#f2ebdf"/><g clip-path="url(#${eid})">`;
      o += `<ellipse cx="${r1(ix)}" cy="${r1(iy)}" rx="${r1(ir * Math.pow(k, .35))}" ry="${r1(ir * 1.05)}" fill="${ic}"/><ellipse cx="${r1(ix)}" cy="${r1(iy - ir * .5)}" rx="${r1(ir * .95 * Math.pow(k, .35))}" ry="${r1(ir * .55)}" fill="${shade(ic, .5)}" opacity=".8"/>`;
      o += `<ellipse cx="${r1(ix)}" cy="${r1(iy + .3)}" rx="${r1(ir * .46 * Math.pow(k, .35))}" ry="${r1(ir * .5)}" fill="${L.glow ? '#fff' : '#120a0c'}"/><circle cx="${r1(ix + ir * .36)}" cy="${r1(iy - ir * .4)}" r="${r1(ir * .3)}" fill="#fff"/>`;
      o += `<path d="M${cx - w - 2},${top - 8}L${cx + w + 2},${top - 8}L${cx + w + 2},${r1(top + 1.5)}Q${cx},${r1(top - 1)} ${cx - w - 2},${r1(top + 2.4)}Z" fill="${shade(skin, .8)}" opacity=".55"/>`;
      const ly = top - h * .25 + (bot - top) * lid * 1.15;
      if (lid > .02) o += `<path d="M${cx - w - 3},${top - 9}L${cx + w + 3},${top - 9}L${cx + w + 3},${r1(ly - 1)}Q${cx},${r1(ly + 1.2)} ${cx - w - 3},${r1(ly)}Z" fill="${skin}"/><path d="M${cx - w - 3},${r1(ly - 2.5)}Q${cx},${r1(ly - .5)} ${cx + w + 3},${r1(ly - 3)}L${cx + w + 3},${r1(ly - 1)}Q${cx},${r1(ly + 1.2)} ${cx - w - 3},${r1(ly)}Z" fill="${shade(skin, .78)}"/>`;
      if (sq > .02) { const by = bot + h * .3 - (bot - top) * sq * 1.2; o += `<path d="M${cx - w - 3},${bot + 9}L${cx + w + 3},${bot + 9}L${cx + w + 3},${r1(by)}Q${cx},${r1(by - 2)} ${cx - w - 3},${r1(by + .5)}Z" fill="${shade(skin, .94)}"/>`; }
      o += '</g>';
      // the lash line follows the lid; a crease above it, a soft line under the eye
      const lashY = lid > .02 ? ly : top - h * .2;
      const lw = (liner ? 3.8 : 3.2) * (near ? 1 : .8);
      o += lid > .02 ? line(`M${cx - w - 1}${''},${r1(ly + .8)}Q${cx},${r1(ly + 1.6)} ${cx + w + .6},${r1(ly - .8)}`, lw) : `<path d="M${r1(cx - w - 1.2)},${r1(cy + 1)}Q${r1(cx - w * .12)},${r1(top - h * .55)} ${r1(cx + w + .6)},${r1(cy - h * .25)}" fill="none" stroke="${OUT}" stroke-width="${lw}" stroke-linecap="round"/>`;
      if (!lid && near) o += line(`M${cx - w * .8},${r1(top - 3.6)}Q${cx},${r1(top - 5.6)} ${cx + w * .7},${r1(top - 3.8)}`, 1.2, shade(skin, .55), .7);
      o += line(`M${cx - w * .5},${r1(bot + 1.2)}Q${cx},${r1(bot + 2.4)} ${cx + w * .55},${r1(bot + .4)}`, 1, shade(skin, .62), .5);
      if (m.bags) o += line(`M${cx - w * .6},${r1(bot + 4)}Q${cx},${r1(bot + 6)} ${cx + w * .5},${r1(bot + 3.4)}`, 1.2, shade(skin, .62), .6);
      if (liner && near) o += line(`M${cx - w},${r1(lashY + .4)}l-5,-3.4`, 2.8);
      if (fem && near && !lid) o += line(`M${cx - w * .45},${r1(top - h * .32)}l-2.4,-3.6M${cx},${r1(top - h * .46)}l-1,-4M${cx + w * .45},${r1(top - h * .36)}l.6,-3.8`, 1.7);
      return o;
    };
    s += eye(EYE_N, 1, true) + eye(EYE_F, .42, false);
    // brows: heavy painted shapes, drawn over the hair
    const B = BROWS[L.brows || 0] || BROWS[0], bw = B.w * (fem ? .72 : 1), tilt = m.tilt || 0, lift = (m.lift || 0) + (m.goofy ? 1 : 0), bc = mix(shade(hair, .62), OUT, .35);
    const brow = (x0, x1, y, k, up2) => { // x0 outer end, x1 inner end
      const y0 = y - lift - up2 - tilt * .25 * k, y1 = y - lift - up2 + tilt * .55 * k, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - B.arch - up2 * .3, t = bw * (k < 1 ? .85 : 1);
      return `<path d="M${r1(x0)},${r1(y0 + t * .1)}Q${r1(mx)},${r1(my - t * .55)} ${r1(x1)},${r1(y1 - t * .5)}L${r1(x1 + .3)},${r1(y1 + t * .45)}Q${r1(mx)},${r1(my + t * .4)} ${r1(x0 + 1.6)},${r1(y0 + t * .3)}Z" fill="${bc}" stroke="${bc}" stroke-width="1" stroke-linejoin="round"/>`;
    };
    const asym = m.asym || 0;
    over += brow(1.6, 20, -44.6, 1, asym * .2) + brow(31.4, 24, -45.6, .6, asym);
    if (B.uni) over += line(`M19.6,${r1(-44.8 - lift + tilt * .5)}Q22,${r1(-43.6 - lift + tilt * .5)} 24.4,${r1(-45.2 - lift + tilt * .35)}`, bw * .55, bc);
    // nose lines and the folds around the mouth give the face its character
    if (m.flare) s += line('M26.6,-35l2.6,-2.4M27.6,-32.6l2.8,-2', 1.4, shade(skin, .5)) + `<ellipse cx="30.6" cy="-21.6" rx="2.4" ry="1.4" fill="${shade(skin, .42)}"/>`;
    const smile = /grin|teeth|goofy|smile|yell|snarl/.test(m.mouth || '');
    if (!fem || smile) s += line(smile ? 'M26.4,-22Q19,-19 15.4,-12.6' : 'M27,-21.4Q21,-19 18.4,-14.4', 1.5, shade(skin, .58), smile ? .9 : .5);
    // mouth
    const IN = '#3a1418', TEETH = '#f2ece0', TONGUE = '#c8505c', lip = fem ? '#b04858' : shade(skin, .64), lw = 2.6;
    const mo = m.mouth || 'line';
    if (mo === 'line') s += (fem ? `<path d="M16,-12.4Q23,-14.6 30.6,-13Q23,-8.4 16,-12.4Z" fill="${lip}"/>` : '') + line('M15.6,-12.4Q23,-10.6 30.6,-13', lw, fem ? '#6a1a26' : OUT);
    else if (mo === 'flat') s += line('M16,-12L30.4,-12.8', lw + .3) + (fem ? line('M17,-10.4Q23,-9 29,-10.6', 1.6, lip) : '');
    else if (mo === 'smile') s += line('M15.6,-13.4Q23,-8.4 30.8,-13.8', lw, fem ? '#6a1a26' : OUT) + line('M15,-14.4l1.2,1.6', 1.6);
    else if (mo === 'smirk') s += (fem ? `<path d="M15.6,-15.4Q21,-11 30.4,-11.8Q22,-8.6 15.6,-15.4Z" fill="${lip}"/>` : '') + line('M15.2,-15.6Q20,-10.8 30.6,-11.6', lw, fem ? '#6a1a26' : OUT) + line('M14.2,-16.6q.4,2 1.8,2.4', 1.6);
    else if (mo === 'sneer') s += `<path d="M16,-13.6Q18.6,-17.4 22.6,-14.4L22,-12.6Q19,-13.6 16,-13.6Z" fill="${TEETH}" stroke="${OUT}" stroke-width="1.6"/>` + line('M15.4,-13.4Q19,-17.8 22.6,-14.2Q26.6,-11.6 30.6,-12.4', lw);
    else if (mo === 'teeth') s += `<path d="M15,-14.2Q23,-6.2 31,-14.6Q23,-11.4 15,-14.2Z" fill="${TEETH}" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>` + line('M19.6,-12.6l-.4,3.6M23.6,-12.2v4.2M27.4,-12.6l.4,3.2M16.4,-13l14,-.6', 1.1);
    else if (mo === 'grin' || mo === 'yell' || mo === 'goofy') {
      const big = mo === 'yell' ? 1.4 : mo === 'goofy' ? 1.25 : 1, lo = -13 + 8.6 * big;
      s += `<path d="M14.6,-14.6Q23,-${mo === 'goofy' ? 13 : 15.4} 31.6,-15.6Q31,${r1(lo + 1)} 22.6,${r1(lo + 1.4)}Q15,${r1(lo)} 14.6,-14.6Z" fill="${IN}" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += mo === 'goofy' ? `<path d="M19.6,-14.6L26.6,-15L26.4,-9L23.2,-8.6L23,-11.6L22.6,-8.4L19.8,-8.8Z" fill="${TEETH}" stroke="${OUT}" stroke-width="1.4" stroke-linejoin="round"/>` : `<path d="M15.6,-14.4Q23,-15.6 30.8,-15.4L30.4,-12.6Q23,-11.4 16.2,-12.4Z" fill="${TEETH}"/>`;
      s += `<path d="M18.6,${r1(lo + .6)}q4,-4.6 9,-.6q-4.4,2.4 -9,.6Z" fill="${TONGUE}"/>`;
    } else if (mo === 'snarl') s += `<path d="M15.2,-11.6Q17.6,-17.6 22.6,-15.6Q26.6,-13.8 31,-13.6L30.8,-11.4Q23.6,-9 15.2,-11.6Z" fill="${IN}" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/><path d="M16.4,-12.6Q18.4,-15.8 22.4,-14.6L28.6,-13.2L28.4,-11.8Q22,-11 16.4,-12.6Z" fill="${TEETH}"/><path d="M19,-14.4l1,2.8l1,-2.6Z" fill="#fff" stroke="${OUT}" stroke-width=".8"/>` + line('M15,-11.6Q17.4,-18.8 22.8,-16', 2.6);
    else if (mo === 'o') s += `<ellipse cx="24.6" cy="-11" rx="${3.8}" ry="5.2" fill="${IN}" stroke="${OUT}" stroke-width="2.2"/>`;
    else if (mo === 'frown') s += line('M16,-9.6Q23,-15.4 30.6,-11.6', lw, fem ? '#6a1a26' : OUT);
    else if (mo === 'wobble') s += line('M16,-11.6q2,-2 3.6,0t3.6,0t3.6,0t3.6,-.6', 2.2);
    else if (mo === 'grimace') s += `<path d="M15,-10.6L16.6,-15L30.6,-15.6L31,-10.8Q23,-8.6 15,-10.6Z" fill="${TEETH}" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>` + line('M16,-12.8L30.8,-13.2M19.6,-15l-.2,4.4M23.4,-15.2v4.6M27.2,-15.4v4.6', 1.1);
    // marks, cheeks and extras
    if (m.blush || fem) s += `<ellipse cx="11" cy="-20" rx="6.6" ry="3" fill="#e0606a" opacity="${fem ? .26 : .22}"/>`;
    if (m.tear) s += `<path d="M9,-24q-3.4,8.6 0,12.4q3.4,-3.8 0,-12.4Z" fill="#8ac8f0" stroke="${OUT}" stroke-width="1.2"/>`;
    if (m.sweat) over += `<path d="M4,-52q-4.6,7.6 0,11q4.6,-3.4 0,-11Z" fill="#bfe4ff" stroke="${OUT}" stroke-width="1.4"/>`;
    if (m.mark) over += line('M-2,-54l4.4,3.6l-1.6,-5.4l5.4,2.6', 2.6, '#c0202a');
    if (E === 'dizzy' || E === 'hurt') s += `<path d="M-2,-19l3,-2" stroke="${shade(skin, .55)}" stroke-width="1.4"/>`;
    if (L.mark === 'freckles') for (let i = 0; i < 9; i++) s += `<circle cx="${r1(5 + (i % 5) * 5.2 + (i > 4 ? 2.6 : 0))}" cy="${-23.4 + Math.floor(i / 5) * 3.4}" r="1.05" fill="${shade(skin, .6)}"/>`;
    if (L.mark === 'beauty') s += `<circle cx="13.6" cy="-9.6" r="1.4" fill="#2a1410"/>`;
    if (L.mark === 'scar') over += line('M5,-47L15,-23', 2.4, shade(skin, .55)) + line('M8,-41l3,-1M10,-35l3,-1M12,-29l3,-1', 1.4, shade(skin, .55));
    return { s, over, brows: over };
  }
  // ---------- hair ----------
  // t: hair thickness over the skull (a hat sits this far out), side: thickness at headband height, bangs: covers the forehead
  const HV = { bald: { t: 0, side: 0 }, buzz: { t: .8, side: .6 }, crew: { t: 2.4, side: 1.6 }, slick: { t: 3.4, side: 2.4 }, pompadour: { t: 3, side: 2.4 }, swept: { t: 4, side: 3, bangs: 1 },
    anime: { t: 3.4, side: 2.6 }, frosted: { t: 3, side: 2.4 }, liberty: { t: 1.4, side: 1 }, mohawk: { t: .8, side: .6 }, mohawkshort: { t: .8, side: .6 }, mohawkfan: { t: .8, side: .6 },
    emo: { t: 4, side: 3, bangs: 1 }, curlybun: { t: 4.4, side: 3.4 }, ponytail: { t: 2.4, side: 2 }, spacebuns: { t: 2.4, side: 2 }, longstraight: { t: 3, side: 3 }, braids: { t: 2, side: 2 },
    locs: { t: 3, side: 2.6 }, mullet: { t: 3, side: 3 }, wolf: { t: 5, side: 4, bangs: 1 }, bowl: { t: 5, side: 4.4, bangs: 1 }, sidecut: { t: .8, side: .6 }, afro: { t: 11, side: 9 }, pigtails: { t: 2.4, side: 2 } };
  // where the hair meets the skin: across the forehead, down in front of the ear, around the ear to the nape
  const HL = [[27.6, -54.6], [19, -57.6], [9, -56.6], [2.6, -52.6], [-.4, -45], [.6, -37], [2.6, -28.6], [-1.2, -29], [-3, -38.6], [-8, -41.6], [-13.6, -38], [-15.6, -27], [-17.6, -16]];
  const HL_LONG = [[27.6, -54.6], [19, -57.6], [9, -56.6], [2.6, -52.6], [-.6, -45], [-1.6, -32], [-3.6, -18], [-6.6, -6], [-12, -2], [-17.6, -6]];
  const HL_HIGH = [[26.6, -60], [16, -62.6], [6, -60], [1, -53], [-.4, -45], ...HL.slice(5)];
  const fullness = t => u => t * (.5 + .75 * Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI), .7)) + (u < .08 ? (.08 - u) * 20 : 0); // fuller on the crown, flicking out at the nape
  const capOuter = (t, a1 = 334) => arc(128, a1, typeof t === 'function' ? t : fullness(t), 18);
  const capPts = (t, hl = HL, a1 = 334) => [...capOuter(t, a1), ...hl];
  const cap = (t, hl = HL, a1) => ({ d: smooth(capPts(t, hl, a1)), k: 'cap', t, outer: capOuter(t, a1), hl });
  const spike = (deg, t, len, w, bend = 0) => { // a chunky clump rising from the skull
    const b = sk(deg, t - 1), a = (deg + bend) * D2R, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
    const tip = [b[0] + dx * len, b[1] + dy * len];
    return { d: smooth([[b[0] - px * w, b[1] - py * w], [b[0] + dx * len * .55 - px * w * .55, b[1] + dy * len * .55 - py * w * .55], tip, [b[0] + dx * len * .5 + px * w * .5, b[1] + dy * len * .5 + py * w * .5], [b[0] + px * w, b[1] + py * w]], true, .7), k: 'spike', tip, base: b };
  };
  const blob = (cx, cy, rx, ry) => ({ d: `M${r1(cx - rx)},${r1(cy)}a${rx},${ry} 0 1,0 ${r1(rx * 2)},0a${rx},${ry} 0 1,0 ${r1(-rx * 2)},0`, k: 'bun' });
  const bumpy = (a0, a1, t, n, amp) => arc(a0, a1, u => t + Math.abs(Math.sin(u * n * Math.PI)) * amp, Math.ceil(Math.abs(a1 - a0) / 6));
  function hair(L) {
    const cut = L.hair || 'anime', back = [], front = [], top = [], V = HV[cut] || HV.anime, t = V.t;
    const stub = () => ({ d: smooth(capPts(.8)), k: 'stub' });
    switch (cut) {
      case 'bald': break;
      case 'buzz': front.push({ ...stub(), design: 1 }); break;
      case 'crew': front.push({ d: smooth([...arc(128, 255, t), ...arc(255, 330, 3.6), ...HL]), k: 'cap', t }); break;
      case 'slick': front.push({ ...cap(u => t * (.7 + .3 * Math.sin(u * Math.PI)), HL_HIGH, 330), k: 'slick' }); break;
      case 'pompadour': front.push({ ...cap(u => t * (.7 + .3 * Math.sin(u * Math.PI)), HL_HIGH, 330), k: 'slick' });
        top.push({ d: smooth([sk(236, t), [-10, -82], [6, -88], [24, -85], [37, -76], [40.6, -66], [36, -59.4], [30.6, -61.4], [33, -66], [26, -66.4], [16, -64], sk(300, t - .5)]), k: 'pomp' }); break;
      case 'swept': front.push(cap(t)); front.push({ d: smooth([sk(250, t), [8, -70], [24, -66], [33.6, -58], [35, -50.4], [31, -48.6], [27, -53], [19, -55.6], [10, -54.4], [2, -55], [-4, -60]]), k: 'fringe' }); break;
      case 'anime': front.push(cap(t)); [[198, 20, 8, -30], [220, 28, 9, -26], [244, 32, 9.4, -22], [268, 30, 9, -16], [292, 24, 8, -10], [314, 16, 7, -4]].forEach(([d, l, w, b]) => top.push(spike(d, t, l, w, b)));
        front.push({ d: smooth([[30.6, -56], [27, -46.6], [24.6, -53.6], [20, -47.4], [17.6, -55], [12, -54.6]]), k: 'fringe' }); break;
      case 'frosted': front.push(cap(t)); for (let i = 0; i < 9; i++) top.push(spike(200 + i * 15, t, 13 + (i % 2) * 4, 5, 4)); break;
      case 'liberty': front.push(cap(t)); [[205, 40], [228, 48], [252, 52], [276, 50], [300, 44], [322, 34]].forEach(([d, l]) => top.push(spike(d, t, l, 6.6, 0))); break;
      case 'mohawk': case 'mohawkshort': { front.push(stub()); const h = cut === 'mohawk' ? 30 : 12; for (let i = 0; i < 7; i++) top.push(spike(214 + i * 17, 1, h + (i === 3 ? 6 : i % 3 === 0 ? 0 : 3), 8.6, (i - 3) * 2)); break; }
      case 'mohawkfan': front.push(stub()); top.push({ d: smooth([...arc(215, 325, 1), sk(325, 28), [22, -96], [0, -108], [-24, -98], sk(215, 28)]), k: 'crest' }); for (let i = 0; i < 5; i++) top.push(spike(222 + i * 24, 27, 12, 5, 0)); break;
      case 'emo': front.push(cap(t)); back.push({ d: smooth([sk(150, 1), sk(190, t + 2), [-36, -28], [-30, -8], [-20, -6], [-18, -20]]), k: 'long' });
        front.push({ d: smooth([[31.6, -58], [24, -66], [8, -64], [-2, -56], [-4.4, -42], [-1, -28], [3.6, -21.6], [7, -31], [12.6, -41.6], [21, -48.6], [29.6, -49.6]]), k: 'fringe' }); break;
      case 'curlybun': front.push({ d: smooth([...bumpy(128, 334, t, 9, 2.2), ...HL]), k: 'curly', t, outer: bumpy(128, 334, t, 9, 2.2), hl: HL }); for (let i = 0; i < 7; i++) top.push(blob(-2 + Math.cos(i * .9) * 9, -84 + Math.sin(i * .9) * 6.4, 7.4, 6.6)); break;
      case 'ponytail': front.push({ ...cap(t), part: 1 }); back.push({ d: smooth([sk(205, t), [-40, -64], [-52, -50], [-54, -18], [-46, 14], [-38, 18], [-40, -12], [-36, -40], sk(185, t)]), k: 'long' }); front.push({ ...blob(...sk(210, t + 1), 5, 5), k: 'tie' }); break;
      case 'spacebuns': front.push({ ...cap(t), part: 1 }); top.push(blob(...sk(236, t + 7), 11.6, 10.6), blob(...sk(294, t + 6), 11, 10)); break;
      case 'longstraight': front.push({ ...cap(t, HL_LONG), part: 1 }); back.push({ d: smooth([sk(150, t), sk(185, t + 1), sk(215, t), [-38, -20], [-40, 32], [-14, 38], [-10, 4]]), k: 'long' });
 break;
      case 'braids': front.push({ ...cap(t), rows: 1 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) back.push({ ...blob(-31 + i * 5.6 - j * .3, -30 + j * 8.4, 3.2, 4.8), k: 'bead' }); break;
      case 'locs': front.push(cap(t)); for (let i = 0; i < 6; i++) top.push(spike(222 + i * 16, t, 26 + (i % 2) * 6, 3.6, (2.5 - i) * 4)); top.push(blob(...sk(268, t + 20), 9, 6.6)); for (let i = 0; i < 4; i++) back.push({ d: smooth([sk(160 + i * 9, t - 1), [-32 - i * 2, -16 + i * 3], [-30 - i * 2, 14 + i * 2], [-27 - i * 2, 14 + i * 2], [-28 - i * 2, -16 + i * 3]]), k: 'long' }); break;
      case 'mullet': front.push(cap(t)); [[262, 10], [282, 11], [302, 9]].forEach(([d, l]) => top.push(spike(d, t, l, 6, 6))); back.push({ d: smooth([sk(170, t), sk(200, t), [-38, -26], [-38, 6], [-26, 14], [-18, -6]]), k: 'long' }); break;
      case 'wolf': front.push({ d: smooth([...bumpy(128, 334, t, 7, 2.6), ...HL]), k: 'cap', t, outer: bumpy(128, 334, t, 7, 2.6), hl: HL }); back.push({ d: smooth([sk(160, t), sk(196, t + 2), [-40, -24], [-38, 0], [-30, -4], [-28, 8], [-20, -4], [-16, -16]]), k: 'long' });
        front.push({ d: smooth([[33, -57], [26, -48.6], [24, -55], [18, -48.4], [15, -56], [8, -50], [6, -58], [14, -64]]), k: 'fringe' }); break;
      case 'bowl': front.push({ d: smooth([...arc(128, 344, t), [33.6, -46.6], [20, -47], [8, -47.4], [1.6, -46], [-.6, -36], [-3, -36], [-8, -40], [-14, -36], [-16, -26], [-17.6, -16]]), k: 'cap', t }); break;
      case 'sidecut': front.push(stub()); top.push({ d: smooth([sk(214, 2), [-14, -80], [6, -86], [26, -80], [36.6, -66], [36, -52], [30.6, -55.6], [27, -62], [12, -66], sk(250, 1)]), k: 'pomp' }); break;
      case 'afro': back.push({ d: `M-46,-48a44,41 0 1,0 88,0a44,41 0 1,0 -88,0`, k: 'afro' }); front.push({ d: smooth([...bumpy(150, 334, t, 11, 2.6), ...HL.slice(0, 7), [-1, -36], [-8, -44], [-16, -40]]), k: 'curly', t, outer: bumpy(150, 334, t, 11, 2.6), hl: HL.slice(0, 7) }); break;
      case 'pigtails': front.push({ ...cap(t), part: 1 }); back.push({ d: smooth([[-14, -40], [-22, -30], [-24, 8], [-16, 22], [-8, 8], [-8, -26]]), k: 'long' }, { d: smooth([[-30, -42], [-40, -30], [-42, 6], [-34, 18], [-26, 4], [-24, -28]]), k: 'long' });
        front.push({ ...blob(-12, -40, 4.6, 4.6), k: 'tie' }); break;
    }
    return { back, front, top, V };
  }
  // painted hair: a flowing wash, strands that follow the cut, a soft shine across the crown
  function hairSvg(L, parts, clip) {
    if (!parts.length) return '';
    const base = hx(L.hairC ?? 0x1c1616), c2 = hx(L.hairC2 ?? 0xfff4c4), mode = L.hairMode || 'solid', gid = 'hg' + F2D.uid(), skin = hx(L.skin);
    const grad = mode === 'solid' ? '' : `<linearGradient id="${gid}" x1="0" y1="${mode === 'twotone' ? 0 : 1}" x2="${mode === 'twotone' ? 1 : 0}" y2="0" gradientUnits="objectBoundingBox">${mode === 'twotone' ? `<stop offset=".5" stop-color="${c2}"/><stop offset=".5" stop-color="${base}"/>` : mode === 'frosted' ? `<stop offset=".55" stop-color="${base}"/><stop offset=".95" stop-color="${c2}"/>` : `<stop offset=".05" stop-color="${c2}"/><stop offset=".45" stop-color="${base}"/>`}</linearGradient>`;
    const fill = mode === 'solid' ? base : `url(#${gid})`, dk = shade(base, .58), lt = shade(base, 1.55);
    // a broken band of shine across the crown, and clumps that flow out from the crown toward the hairline and down the back
    const shine = t => [[224, 238], [244, 262], [268, 286], [292, 304]].map(([a, b], i) => line(smooth(arc(a, b, t - 2.4 - (i % 2) * 1.6), false), 3.4 - (i % 2), lt, .55)).join('') + line(smooth(arc(250, 268, t - 2.6), false), 1.3, '#fff8ea', .55);
    const strands = t => { const c = sk(236, t * .4); return [[24, -56], [14, -57], [4, -52], [-14, -46], [-22, -34], [-20, -20], [-26, -50], [30, -60]].map(([x, y], i) => line(`M${r1(c[0] + (i % 3) * 2)},${r1(c[1] + 2)}Q${r1((c[0] + x) / 2 + (x > 0 ? 6 : -8))},${r1((c[1] + y) / 2 - 4)} ${x},${y}`, 1.3, dk, .5)).join(''); };
    let s = grad;
    for (const P of parts) {
      if (P.k === 'stub') { s += `<path d="${P.d}" fill="${mix(base, skin, .5)}" opacity=".88"/>` + (P.design ? line('M-15,-47l5,-5.4l4,5.4l5,-6.4', 1.8, mix(skin, '#fff', .2)) : '') + `<path d="${P.d}" fill="none" stroke="${shade(mix(base, skin, .5), .7)}" stroke-width="1.4" opacity=".7"/>`; continue; }
      let det = '', shades = [`M-90,-14L90,-14L90,60L-90,60Z`, `M-90,-130L-16,-130L-22,60L-90,60Z`];
      if (P.k === 'cap' || P.k === 'curly' || P.k === 'slick') {
        det += strands(P.t || 3) + shine(P.t || 3);
        if (P.k === 'slick') det += [0, 1, 2, 3].map(i => line(`M${24 - i * 4},${-58 + i * 2}Q${-2 - i * 3},${-72 + i * 5} ${-26 + i},${-46 + i * 4}`, 1.3, dk, .65)).join('');
        if (P.k === 'curly') for (let i = 0; i < 10; i++) { const p = sk(150 + i * 19, (P.t || 4) - 3); det += line(`M${r1(p[0] - 3)},${r1(p[1])}q3,-4 6,0`, 1.3, dk, .7); }
        if (P.part) det += line(`M${r1(sk(272, 0)[0] + 4)},${r1(sk(272, P.t || 3)[1])}L14,-58`, 1.5, dk, .8);
        if (P.rows) det += [0, 1, 2, 3].map(i => line(smooth(arc(170 + i * 4, 322 - i * 12, 1 - i * 4.4), false), 1.6, dk, .75)).join('');
      } else if (P.k === 'spike' || P.k === 'crest') { if (P.tip) det += line(`M${r1(P.base[0])},${r1(P.base[1])}L${r1(P.tip[0] * .82 + P.base[0] * .18)},${r1(P.tip[1] * .82 + P.base[1] * .18)}`, 2, lt, .55); shades = [`M-90,-40L90,-40L90,60L-90,60Z`, `M-90,-130L-8,-130L-8,60L-90,60Z`]; }
      else if (P.k === 'pomp') { det += line('M-8,-80Q16,-90 36,-70', 4, lt, .55) + line('M-4,-76Q16,-84 31,-68M0,-72Q16,-78 28,-64', 1.3, dk, .7); shades = [`M-90,-66L90,-66L90,60L-90,60Z`]; }
      else if (P.k === 'fringe' || P.k === 'lock') { det += [0, 1, 2].map(i => line(`M${2 + i * 8},${-62 + i * 2}Q${12 + i * 7},${-56} ${16 + i * 6},${-46}`, 1.3, dk, .6)).join(''); shades = [`M-90,-48L90,-48L90,60L-90,60Z`]; }
      else if (P.k === 'long' || P.k === 'afro') { det += [0, 1, 2, 3].map(i => line(`M${-30 + i * 6},${-50}Q${-38 + i * 5},${-10} ${-30 + i * 6},${30}`, 1.3, dk, .55)).join('') + (P.k === 'afro' ? Array.from({ length: 16 }, (_, i) => { const a = i * 2.4; return line(`M${r1(-4 + Math.cos(a) * 30)},${r1(-48 + Math.sin(a) * 28)}q3,-3.6 6,0`, 1.3, dk, .6); }).join('') : ''); shades = [`M-14,-130L90,-130L90,60L-14,60Z`, `M-90,10L90,10L90,80L-90,80Z`]; }
      else if (P.k === 'bun' || P.k === 'bead' || P.k === 'tie') { det += line('M-3,-2q3,-3 6,0', 1.3, dk, .6); shades = []; }
      const pf = P.k === 'tie' ? shade(base, .45) : P.k === 'bead' ? shade(base, .92) : fill;
      if (P.outer) s += cel(P.d, base, { fill: pf, shadow: shade(base, .62), shades, detail: det, noLine: true }) + line(smooth(P.outer, false), 3.8, F2D.inkOf(base)) + line(smooth(P.hl, false), 1.6, shade(base, .48), .9);
      else s += cel(P.d, base, { fill: pf, shadow: shade(base, .62), shades, detail: det, ow: P.k === 'bead' ? 2.4 : 3.8 });
    }
    return clip ? `<g clip-path="url(#${clip})">${s}</g>` : s;
  }
  // ---------- hats, headbands and bandanas ----------
  const HAT_DEF = () => ({ style: 'cuffed', wear: 'forward', c1: 0x1a1a1e, c2: 0xd8202a, pattern: 'solid', patch: 'none' });
  function patternDef(H) {
    const id = 'pt' + F2D.uid(), c1 = hx(H.c1), c2 = hx(H.c2);
    let inner = `<rect width="16" height="16" fill="${c1}"/>`;
    if (H.pattern === 'stripes') inner += `<rect y="0" width="16" height="6" fill="${c2}"/>`;
    else if (H.pattern === 'checker') inner += `<rect width="8" height="8" fill="${c2}"/><rect x="8" y="8" width="8" height="8" fill="${c2}"/>`;
    else if (H.pattern === 'camo') inner += `<ellipse cx="4" cy="5" rx="5" ry="3" fill="${c2}"/><ellipse cx="12" cy="12" rx="4" ry="3" fill="${shade(c1, .7)}"/>`;
    else if (H.pattern === 'flames') inner += `<path d="M0,16q2,-10 4,-14q2,8 4,14M8,16q2,-10 4,-14q2,8 4,14" fill="${c2}"/>`;
    return { id, def: `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse">${inner}</pattern>` };
  }
  function patchSvg(kind, x, y) {
    if (!kind || kind === 'none') return '';
    const g = { skull: `<circle cx="0" cy="-1" r="3.2" fill="#141416"/><rect x="-2" y="1" width="4" height="2.4" fill="#141416"/>`, flame: `<path d="M-3,4q-2,-5 3,-9q0,4 3,4q1,3 -3,5Z" fill="#ff5a1a"/>`,
      wave: `<path d="M-4,3q0,-6 5,-6q-3,3 0,5q2,1 3,-1l0,2Z" fill="#1a6aff"/>`, snowflake: `<path d="M0,-4V4M-3.5,-2L3.5,2M-3.5,2L3.5,-2" stroke="#3aa0ff" stroke-width="1.4"/>`, kanji: `<text x="0" y="2" font-size="4" font-family="Arial Black,sans-serif" text-anchor="middle" fill="#c0141e">EFC</text>`,
      star: `<path d="M0,-4L1.2,-1.2L4,-1L1.8,1L2.4,4L0,2.4L-2.4,4L-1.8,1L-4,-1L-1.2,-1.2Z" fill="#ffc21a"/>`, bolt: `<path d="M1,-4L-2,1L0,1L-1,4L3,-1L1,-1Z" fill="#ffc21a"/>`, smiley: `<circle r="3.4" fill="#ffc21a"/><circle cx="-1.2" cy="-1" r=".5" fill="#111"/><circle cx="1.2" cy="-1" r=".5" fill="#111"/>` }[kind] || '';
    return `<g transform="translate(${r1(x)},${r1(y)})"><circle r="6" fill="#f4f0e6" stroke="${OUT}" stroke-width="1.4"/>${g}</g>`;
  }
  const ribs = (pts, h, c) => pts.filter((_, i) => i % 1 === 0).map(p => line(`M${r1(p[0])},${r1(p[1])}l0,${h}`, 1, c, .7)).join('');
  // a clip that hides hair poking out above a hat: keep everything below the hat's bottom edge
  function hatClip(rim) { const id = 'hc' + F2D.uid(), f = rim[0], b = rim[rim.length - 1]; return { id, def: `<clipPath id="${id}"><path d="${poly([[140, f[1] - 1], ...rim.map(p => [p[0], p[1] - 1]), [-140, b[1] - 1], [-140, 200], [140, 200]])}"/></clipPath>` }; }
  function headwear(L) {
    const kind = L.headwear === 'capf' || L.headwear === 'capb' ? 'cap' : L.headwear || 'none', H = { ...HAT_DEF(), ...(L.hat || {}) }, behind = [], over = [];
    if (L.headwear === 'capb' && !(L.hat && L.hat.wear)) H.wear = 'backward';
    const V = HV[L.hair] || HV.anime, t = V.t;
    let rim = null, tailAt = null;
    if (kind === 'headband') { // above the brows on the forehead, snug on bare heads, riding on the hair everywhere else
      const bc = hx(L.band ?? 0xd8343a), tf = V.bangs ? V.side : Math.min(.6, t), tb = t;
      const topE = wrap(332, 197, tf + .9, tb + .9, 4.4), botE = wrap(347, 185.5, Math.min(tf, .6) + .7, tb + .7, 5.2);
      over.push(cel(poly([...topE, ...botE.slice().reverse()]), bc, { shades: [`M-90,${r1(botE[4][1] - 2.4)}L90,${r1(botE[0][1] - 2.6)}L90,40L-90,40Z`], detail: line(smooth(topE.map(p => [p[0], p[1] + 1.8]), false), 1.5, shade(bc, 1.4), .8), ow: 3.4 }));
      tailAt = [r1((topE[8][0] + botE[8][0]) / 2 + 1), r1((topE[8][1] + botE[8][1]) / 2)];
      behind.push(`<g class="tails" transform="translate(${tailAt[0]},${tailAt[1]})">${cel('M0,-4L-28,-11L-32,-3L0,4Z', bc, { ow: 3 })}${cel('M0,0L-25,9L-27,16L0,6Z', shade(bc, .9), { ow: 3 })}</g>`);
      over.push(cel(`M${tailAt[0] - 3.6},${tailAt[1]}a4,4.6 0 1,0 7.2,0a4,4.6 0 1,0 -7.2,0`, shade(bc, .92), { ow: 2.6 }));
    } else if (kind === 'beanie') {
      const P = patternDef(H), st = H.style, fill = H.pattern === 'solid' ? hx(H.c1) : `url(#${P.id})`, c1 = hx(H.c1), c2 = hx(H.c2), T0 = t + 2.6;
      const high = st === 'fisherman', aF = high ? 322 : 336, aB = high ? 210 : 195, cuffB = high ? wrap(330, 203, T0 + 1.4, T0 + 1.4, 3.6) : wrap(348, 185, T0 + 1.4, T0 + 1.4, 5.4);
      const cuffT = high ? wrap(318, 213, T0 + 1.6, T0 + 1.6, 3.2) : wrap(334, 198, T0 + 1.6, T0 + 1.6, 4.4);
      let dome;
      if (st === 'slouchy') dome = [...cuffB.slice().reverse(), [-42 - t * .4, -48], [-47 - t * .5, -62], [-34, -80 - t * .4], ...arc(262, 348, T0 + 1.4)];
      else dome = [...arc(aB, aF, T0), ...wrap(aF, aB, T0, T0, 4)];
      over.push(P.def + cel(smooth(dome), c1, { fill, shades: [`M-90,-130L-14,-130L-20,40L-90,40Z`], lights: [`M4,${r1(-76 - t)}Q22,${r1(-72 - t)} 30,${r1(-60 - t * .5)}L24,${r1(-58 - t * .5)}Q16,${r1(-68 - t)} 2,${r1(-70 - t)}Z`], detail: line(smooth(arc(210, 320, T0 - 5), false), 1.3, shade(c1, .62), .7) + line('M-6,-60L-2,-88', 1.2, shade(c1, .6), .5) }));
      if (st !== 'slouchy') over.push(cel(poly([...cuffT, ...cuffB.slice().reverse()]), c2, { detail: ribs(quad(add(cuffT[0], [-1, 1]), [(cuffT[0][0] + cuffT[8][0]) / 2 + 3, (cuffT[0][1] + cuffT[8][1]) / 2 + 5], add(cuffT[8], [1, 1]), 14), 9, shade(c2, .66)), shades: [`M-90,${r1(cuffB[4][1] - 2.4)}L90,${r1(cuffB[0][1] - 2.4)}L90,40L-90,40Z`] }));
      else over.push(line(smooth(cuffB, false), 2.2, shade(c1, .6)));
      const pp = high ? add(sk(300, T0), [-8, 4]) : add(sk(320, T0), [-9, 5]); over.push(patchSvg(H.patch, pp[0], pp[1]));
      if (st === 'pompom') { const pc = sk(266, T0 + 9); over.push(cel(smooth(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2, r = i % 2 ? 8.4 : 10.6; return [pc[0] + Math.cos(a) * r, pc[1] + Math.sin(a) * r * .95]; }), true, .8), c2, { shades: [`M${r1(pc[0] - 20)},${r1(pc[1] + 2)}L${r1(pc[0] + 20)},${r1(pc[1] + 2)}L${r1(pc[0] + 20)},${r1(pc[1] + 20)}L${r1(pc[0] - 20)},${r1(pc[1] + 20)}Z`], detail: line(`M${r1(pc[0] - 5)},${r1(pc[1] - 3)}l3,3M${r1(pc[0] + 1)},${r1(pc[1] - 5)}l2,4M${r1(pc[0] + 3)},${r1(pc[1] + 1)}l3,2`, 1.2, shade(c2, .6)) })); }
      if (st === 'earflaps') { const e = cuffB[5]; over.push(cel(smooth([[e[0] + 6, e[1] - 1], [EAR[0] + 6, EAR[1] + 2], [EAR[0] + 1, EAR[1] + 13], [EAR[0] - 6, EAR[1] + 3], [e[0] - 9, e[1] - 1]]), c2) + line(`M${EAR[0]},${EAR[1] + 13}q-2,12 1,22`, 1.6, c2)); }
      rim = cuffB;
    } else if (kind === 'cap') {
      const P = patternDef(H), st = H.style, fill = H.pattern === 'solid' ? hx(H.c1) : `url(#${P.id})`, c1 = hx(H.c1), c2 = hx(H.c2), bw = st === 'snapback' || st === 'dad' ? c2 : c1;
      const T0 = t + (st === 'dad' ? 1.8 : 2.4);
      if (st === 'bucket') {
        const inner = wrap(340, 198, T0, T0, 4.6), outer = quad(add(sk(345, T0 + 4), [12, 7]), [2, -38 + t * .3], add(sk(195, T0 + 4), [-12, 8]));
        over.push(P.def + cel(smooth([...arc(198, 340, T0), ...inner]), c1, { fill, shades: [`M-90,-130L-14,-130L-20,40L-90,40Z`], detail: patchSvg(H.patch, ...add(sk(318, T0), [-9, 6])) + line(smooth(inner.map(p => [p[0], p[1] - 3.4]), false), 1.2, shade(c1, .6), .7) }) + cel(poly([...inner, ...outer.slice().reverse()]), c2, { shades: [`M-90,-30L90,-30L90,40L-90,40Z`] }));
        rim = inner;
      } else {
        const aF = 347, aB = 188, rimE = wrap(aF, aB, T0, T0, 5), F = rimE[0], B = rimE[rimE.length - 1];
        let crownD = smooth([...arc(aB, aF, T0), ...rimE]);
        let det = line(`M${r1(sk(272, T0)[0] + 2)},${r1(sk(272, T0)[1])}Q12,-62 ${r1(rimE[2][0])},${r1(rimE[2][1])}`, 1.3, shade(c1, .58), .8) + `<circle cx="${r1(sk(270, T0)[0])}" cy="${r1(sk(270, T0)[1] + 1.5)}" r="2.4" fill="${shade(c1, .8)}" stroke="${OUT}" stroke-width="1"/>`;
        if (st === 'trucker') det += `<path d="M-90,-120L-4,-120L-8,40L-90,40Z" fill="${c2}" opacity=".92"/>` + Array.from({ length: 24 }, (_, i) => `<circle cx="${-30 + (i % 6) * 5.4}" cy="${-78 + Math.floor(i / 6) * 8.6}" r="1.4" fill="${shade(c2, .5)}"/>`).join('');
        if (H.wear === 'forward') det += patchSvg(H.patch, ...add(sk(322, T0), [-10, 5]));
        if (H.wear === 'backward' && (st === 'snapback' || st === 'trucker')) det += `<path d="M${r1(F[0] - 15)},${r1(F[1] + 1)}Q${r1(F[0] - 8)},${r1(F[1] - 9)} ${r1(F[0] - 1)},${r1(F[1] + .5)}Z" fill="${shade(c1, .45)}"/>` + line(`M${r1(F[0] - 15)},${r1(F[1] - .4)}L${r1(F[0] - 1)},${r1(F[1] - .8)}`, 2.6, c2);
        over.push(P.def + cel(crownD, c1, { fill, shades: [`M-90,-130L-14,-130L-20,40L-90,40Z`, `M-90,${r1(F[1] - 3)}L90,${r1(F[1] - 4)}L90,40L-90,40Z`], lights: [`M6,${r1(-78 - t)}Q22,${r1(-74 - t)} 30,${r1(-62 - t * .5)}L24,${r1(-60 - t * .5)}Q16,${r1(-70 - t)} 4,${r1(-72 - t)}Z`], detail: det }));
        let brim;
        if (H.wear === 'backward') brim = smooth([add(B, [10, -2]), add(B, [-12, -4]), add(B, [-25, 2]), add(B, [-23, 7]), add(B, [-6, 4.6]), add(B, [10, 3])], true, .6);
        else if (H.wear === 'sideways') { const M = rimE[6]; brim = smooth([add(M, [-14, -3]), add(M, [10, -4]), add(M, [9, 2]), add(M, [-6, 7]), add(M, [-22, 4])], true, .7); }
        else brim = st === 'snapback' ? smooth([add(F, [-11, -3]), add(F, [21, -5.6]), add(F, [29.6, -1.4]), add(F, [28.6, 5]), add(F, [14, 9.8]), add(F, [-8, 5.8])], true, .35) : smooth([add(F, [-10, -2.6]), add(F, [9, -6.4]), add(F, [26, -3]), add(F, [31, 3]), add(F, [20, 7.6]), add(F, [2, 7]), add(F, [-8, 4])], true, .7);
        over.push(cel(brim, bw, { shades: [`M-90,${r1(F[1] + 1)}L90,${r1(F[1] + 1)}L90,40L-90,40Z`], lights: H.wear === 'forward' ? [`M${r1(F[0] + 2)},${r1(F[1] - 3)}l18,-1l-1,2l-17,1Z`] : [] }));
        if ((st === 'snapback' || st === 'trucker') && H.wear === 'forward') behind.push(`<rect x="${r1(B[0] - 3)}" y="${r1(B[1] - 7)}" width="7" height="5" fill="${c2}" stroke="${OUT}" stroke-width="1.2"/>`);
        rim = rimE;
      }
    } else if (kind === 'bandana') {
      const T0 = t + 1.6, rimE = wrap(343, 189, T0, T0, 4.6), B = rimE[rimE.length - 1];
      over.push(cel(smooth([...arc(189, 343, T0), ...rimE]), '#9a1a22', { shades: [`M-90,-130L-14,-130L-20,40L-90,40Z`], detail: Array.from({ length: 14 }, (_, i) => `<circle cx="${-24 + (i % 7) * 8 + (i > 6 ? 4 : 0)}" cy="${-70 + Math.floor(i / 7) * 10 + (i % 2) * 3}" r="1.6" fill="#f4eee2"/>`).join('') + line(smooth(rimE.map(p => [p[0], p[1] - 2.4]), false), 1.2, '#f4eee2', .7) }));
      behind.push(cel(`M${r1(B[0] + 2)},${r1(B[1] - 4)}L${r1(B[0] - 16)},${r1(B[1] - 10)}L${r1(B[0] - 14)},${r1(B[1] + 2)}Z`, '#9a1a22') + cel(`M${r1(B[0] + 2)},${r1(B[1] - 2)}L${r1(B[0] - 14)},${r1(B[1] + 12)}L${r1(B[0] - 6)},${r1(B[1] + 14)}Z`, '#861620'));
      rim = rimE;
    }
    const hatOn = kind === 'beanie' || kind === 'cap' || kind === 'bandana';
    let clip = null, clip2 = null;
    if (hatOn && rim) { clip = hatClip(rim); clip2 = hatClip(rim); }
    return { behind: behind.join(''), over: over.join(''), hatOn, tailAt, clip, clip2, rim };
  }
  // ---------- glasses sit on the eyes and the bridge of the nose; goggles ride on the forehead ----------
  function eyewear(L) {
    const ew = L.eyewear || 'none', [nx, ny] = EYE_N, [fx, fy] = EYE_F, V = HV[L.hair] || HV.anime;
    const arm = (x, y, c, w = 2.4) => line(`M${x},${y}L${EAR[0] + 3.4},${EAR[1] - 4}`, w, c);
    if (ew === 'sunglasses') return arm(nx - 10, ny - 3, '#141418', 2.8) + cel(`M${nx - 11},${ny - 5.6}L${nx + 10.6},${ny - 6.4}Q${nx + 11},${ny + 6} ${nx + 1},${ny + 7.6}Q${nx - 9},${ny + 7.6} ${nx - 11},${ny - .6}ZM${fx - 3.6},${fy - 6.2}L${fx + 4.6},${fy - 6.4}Q${fx + 4.6},${fy + 4} ${fx + .6},${fy + 5.6}Q${fx - 3.4},${fy + 4.4} ${fx - 3.6},${fy - 6.2}Z`, '#121218', { lights: [`M${nx - 7},${ny - 4.6}L${nx + 1},${ny - 4.8}L${nx - 5},${ny + 4}Z`, `M${fx - 2.6},${fy - 5}L${fx},${fy - 5}L${fx - 2.6},${fy + 1}Z`], hi: '#5a5a74', ow: 3.2 }) + line(`M${nx + 10.4},${ny - 4.4}L${fx - 3.4},${fy - 4.4}`, 2.6, '#141418');
    if (ew === 'y2k') return arm(nx - 7.6, ny - 1, '#3a3a40', 1.6) + `<ellipse cx="${nx}" cy="${ny}" rx="8.4" ry="4" fill="#0e0e10" stroke="#8a8a90" stroke-width="1.1"/><ellipse cx="${fx + .6}" cy="${fy}" rx="3.2" ry="3.8" fill="#0e0e10" stroke="#8a8a90" stroke-width="1.1"/>` + line(`M${nx + 8.2},${ny - .6}L${fx - 2.6},${fy - .4}`, 1.4, '#8a8a90') + line(`M${nx - 5},${ny - 1.4}l5,-1`, 1.2, '#fff', .7);
    if (ew === 'bigglasses') { const tint = '#cfe6f0';
      return arm(nx - 11, ny - 4, '#1a1418', 3) + `<path d="M${nx - 11.6},${ny - 8.6}L${nx + 10.6},${ny - 9}L${nx + 10.6},${ny + 7.6}L${nx - 11},${ny + 8}ZM${fx - 3.6},${fy - 8.6}L${fx + 4.4},${fy - 8.8}L${fx + 4.2},${fy + 7}L${fx - 3.4},${fy + 7.4}Z" fill="${tint}" opacity=".32"/>` +
        `<path d="M${nx - 11.6},${ny - 8.6}L${nx + 10.6},${ny - 9}L${nx + 10.6},${ny + 7.6}L${nx - 11},${ny + 8}ZM${fx - 3.6},${fy - 8.6}L${fx + 4.4},${fy - 8.8}L${fx + 4.2},${fy + 7}L${fx - 3.4},${fy + 7.4}Z" fill="none" stroke="#1a1418" stroke-width="3.6" stroke-linejoin="round"/>` +
        line(`M${nx + 10.6},${ny - 3}Q${(nx + fx) / 2 + 1},${ny - 6.4} ${fx - 3.6},${fy - 2.6}`, 3, '#1a1418') + line(`M${nx - 7},${ny + 4}l9,-11M${nx - 2},${ny + 5}l5,-6`, 1.6, '#fff', .55); }
    if (ew === 'roundglasses') return arm(nx - 8.6, ny - 1.6, '#a08a4a', 1.6) + `<circle cx="${nx}" cy="${ny}" r="8.6" fill="#dff0f4" fill-opacity=".22" stroke="#a08a4a" stroke-width="1.8"/><ellipse cx="${fx + .4}" cy="${fy}" rx="3.6" ry="8" fill="#dff0f4" fill-opacity=".22" stroke="#a08a4a" stroke-width="1.6"/>` + line(`M${nx + 8.6},${ny - 1.4}Q${(nx + fx) / 2 + 1},${ny - 4} ${fx - 3.2},${fy - 1}`, 1.6, '#a08a4a') + line(`M${nx - 4},${ny + 3}l6,-7`, 1.3, '#fff', .6);
    if (ew === 'goggles') { const tf = V.bangs ? V.side : .6, band = wrap(337, 194, tf + 2.6, V.t + 2.4, 4.4), lens = add(band[3], [0, -1]), far = add(band[0], [-2.6, 0]);
      return line(smooth(band, false), 6, '#2a2a2a') + line(smooth(band, false), 2, '#4a4a4a') + cel(`M${r1(lens[0] - 7)},${r1(lens[1] - 1)}a7,6.6 0 1,0 14,0a7,6.6 0 1,0 -14,0`, '#8ac8ea', { lights: [`M${r1(lens[0] - 4)},${r1(lens[1] - 5)}l4,-1l-3,5Z`], ow: 3 }) + cel(`M${r1(far[0] - 3.2)},${r1(far[1])}a3.2,5.6 0 1,0 6.4,0a3.2,5.6 0 1,0 -6.4,0`, '#8ac8ea', { ow: 2.6 }); }
    return '';
  }
  function headAcc(L) {
    const A = new Set(L.acc || []), V = HV[L.hair] || HV.anime; let s = '';
    if (A.has('earrings')) s += `<circle cx="${EAR[0] + .4}" cy="${EAR[1] + 10.6}" r="3.2" fill="none" stroke="#e8c860" stroke-width="2"/>`;
    if (A.has('browpierce')) s += `<circle cx="4" cy="-45.6" r="1.4" fill="#ddd" stroke="${OUT}" stroke-width=".6"/><circle cx="5.6" cy="-40.4" r="1.4" fill="#ddd" stroke="${OUT}" stroke-width=".6"/>`;
    if (A.has('headphones')) { const tp = sk(276, V.t + 3); s += line(`M${EAR[0]},${EAR[1] - 10}Q${EAR[0] - 4},${r1(tp[1] + 4)} ${r1(tp[0])},${r1(tp[1])}`, 5.6, OUT) + line(`M${EAR[0]},${EAR[1] - 10}Q${EAR[0] - 4},${r1(tp[1] + 4)} ${r1(tp[0])},${r1(tp[1])}`, 3, '#c8ccd8') +
      cel(`M${EAR[0] - 7},${EAR[1] - 10}L${EAR[0] + 7},${EAR[1] - 10}Q${EAR[0] + 9},${EAR[1]} ${EAR[0] + 7},${EAR[1] + 10}L${EAR[0] - 7},${EAR[1] + 10}Q${EAR[0] - 9},${EAR[1]} ${EAR[0] - 7},${EAR[1] - 10}Z`, '#d8dce4', { lights: [`M${EAR[0] - 4},${EAR[1] - 8}L${EAR[0] + 1},${EAR[1] - 8}L${EAR[0] + 1},${EAR[1] + 7}L${EAR[0] - 4},${EAR[1] + 7}Z`], detail: `<circle cx="${EAR[0]}" cy="${EAR[1]}" r="3" fill="#ff2d8f"/>` }); }
    return s;
  }
  function beard(L) {
    if (!L.beard) return ''; const c = hx(L.beardC ?? L.hairC ?? 0x333333), jaw = jawOf(L), ch = jaw.reduce((a, p) => p[1] > a[1] ? p : a, jaw[0]);
    return cel(smooth([[-.6, -30], [2, -18], [10, -7.6], [17, -7.6], [21, -10.6], [27, -10], [31.6, -9.4], [ch[0] + 2, ch[1] - 1], [ch[0] - 4, ch[1] + 4], [ch[0] - 14, ch[1] + 2.6], [2, -2], [-6, -12], [-4.6, -28]]), c, { detail: line(`M${ch[0] - 6},${ch[1] - 2}l5,0`, 2, shade(c, 1.4)) }) +
      cel(smooth([[17.6, -17.6], [25, -19.6], [33, -17.6], [32.4, -14.6], [25, -15.6], [18.6, -13.6]]), c);
  }
  Object.assign(F2D, { headPath, headBase, face, hair, hairSvg, headwear, eyewear, headAcc, beard, patchSvg, EYE_COL, HV, SKULL: sk, EYE_N, EYE_F, EAR, MOOD, PERSONA_MOOD });
})();
