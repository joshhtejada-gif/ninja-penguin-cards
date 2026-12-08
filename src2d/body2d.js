
// ---------- body and clothing layers (torso, arms, legs, hands, shoes) ----------
(() => {
  const { cel, line, limb, backHalf, smooth, poly, shade, mix, hx, dims, OUT } = F2D;
  // garments, keyed by the same ids the game already uses
  const TOP = {
    tee: { c: '#f2f0ea', sl: 'short' }, blacktee: { c: '#24222a', sl: 'short' }, graytee: { c: '#8e8e98', sl: 'short' },
    skull: { c: '#24222a', sl: 'short', boxy: 1, deco: 'skull' }, pinstripe: { c: '#eef0f6', sl: 'long', deco: 'pinstripe' },
    crop: { c: '#f6f6f6', sl: 'none', crop: 1, deco: 'cropband' }, pinkls: { c: '#ff8ac0', sl: 'long' }, patchtee: { c: '#f2f0ea', sl: 'short', deco: 'patch' },
    mesh: { c: '#2a2a30', sl: 'long', deco: 'mesh' }, gi: { c: '#f2f0ea', sl: 'long', long: 1, deco: 'gi' }, track: { c: '#1a3aa8', sl: 'long', deco: 'track' },
    jersey: { c: '#d8202a', sl: 'short', boxy: 1, deco: 'jersey' }, firegi: { c: '#3a1418', sl: 'long', long: 1, deco: 'gi flames' },
    watergi: { c: '#2a5ab8', sl: 'long', long: 1, deco: 'gi waves' }, snowgi: { c: '#f4f8fc', sl: 'long', long: 1, deco: 'gi snowtrim' },
  };
  const BOT = { jeans: { c: '#3a5a8a', deco: 'denim' }, baggyjeans: { c: '#5a7aa8', baggy: 1, deco: 'denim' }, ripped: { c: '#3a4a6a', deco: 'denim rips' }, cargo: { c: '#7a6e4e', baggy: 1, deco: 'cargo' },
    blackpants: { c: '#222228' }, trackpants: { c: '#1a3aa8', deco: 'stripe' }, shorts: { c: '#18181c', shorts: 1, deco: 'stripe' }, gipants: { c: '#f2f0ea' }, slacks: { c: '#2e3038', deco: 'crease' } };
  const SHOE = { chunky: { up: '#f6f6f6', sole: '#ffffff', sh: 9, h: 15, chunk: 1 }, sneaker: { up: '#2a2a34', sole: '#ffffff', sh: 6, h: 13 }, skate: { up: '#1a1a1e', sole: '#ffffff', sh: 7, h: 14, stripe: '#f4f4f0' },
    combat: { up: '#18181c', sole: '#2a2a2a', sh: 6, h: 30, boot: 1 }, platform: { up: '#141416', sole: '#2a2a2a', sh: 16, h: 30, boot: 1, gloss: 1 }, dress: { up: '#1a120c', sole: '#0a0a0a', sh: 4, h: 11, gloss: 1 } };
  const JACKET = { hoodie: { c: '#1c1c22', hood: 1, zip: 1 }, bighoodie: { c: '#7a8a6a', hood: 1, big: 1, pocket: 1 }, racing: { c: '#f4f4f0', open: 1, deco: 'racing' },
    bomberdragon: { c: '#162036', open: 1, gloss: 1, trim: '#d8a040', deco: 'dragon' }, bombertiger: { c: '#1a3a2a', open: 1, gloss: 1, trim: '#d8a040', deco: 'tiger' },
    leather: { c: '#18181c', open: 1, gloss: 1, deco: 'leather' }, puffer: { c: '#eef0f4', big: 2, zip: 1, deco: 'quilt' }, vest: { c: '#18181c', open: 1, noSleeves: 1, deco: 'vest' },
    trench: { c: '#b8a070', open: 1, long: 1, deco: 'trench' }, haorifire: { c: '#2a0a0a', open: 1, long: 1, wide: 1, deco: 'flames' }, haoriwater: { c: '#0a2a5a', open: 1, long: 1, wide: 1, deco: 'waves' },
    haorisnow: { c: '#f4f8fc', open: 1, long: 1, wide: 1, deco: 'snow' }, haorigrand: { c: '#a01a24', open: 1, long: 1, wide: 1, deco: 'grand' } };
  // ---------- the torso profile: x of the front (+) and back (-) edge at height y, for every body type ----------
  function profile(D) {
    const T = D.torsoLen, wY = -.38 * T, cY = -.68 * T, sY = -.88 * T, nY = -T;
    const F = [[22, D.hip * .52], [4, D.hip], [wY, D.waist + D.belly], [cY + 22, D.chest * .96 + D.bust * .45], [cY, D.chest + D.bust], [sY + 8, D.shoulder * .92], [sY - 3, D.shoulder * .62], [nY + 2, D.neckW + 2]];
    const B = [[22, D.hip * .72], [-2, D.hip + D.glute], [wY, D.waist * .98], [cY, D.chest * .95], [sY + 8, D.shoulder * .9], [sY - 3, D.shoulder * .6], [nY + 3, D.neckW]];
    const at = (K, y) => { if (y >= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (y >= K[i][0]) { const [y0, x0] = K[i - 1], [y1, x1] = K[i], t = (y - y0) / (y1 - y0), s = t * t * (3 - 2 * t); return x0 + (x1 - x0) * s; } return K[K.length - 1][1]; };
    return { T, wY, cY, sY, nY, front: y => at(F, y), back: y => at(B, y) };
  }
  // a garment around the torso between two heights, pushed out by `off` (boxy = straighter, flare = wider at the hem)
  function torsoShape(D, Pf, top, hem, off = 0, { boxy = 0, flare = 0, neckDip = 0 } = {}) {
    const N = 9, fr = [], bk = [];
    for (let i = 0; i <= N; i++) { const y = top + (hem - top) * i / N, t = i / N; let xf = Pf.front(y) + off, xb = Pf.back(y) + off;
      if (boxy) { xf = Math.max(xf, D.chest + D.bust * .5 + off - 2); xb = Math.max(xb, D.chest * .92 + off - 2); }
      xf += flare * t * t; xb += flare * t * t; fr.push([xf, y]); bk.push([-xb, y]); }
    if (neckDip) fr[0] = [fr[0][0] - 2, top + neckDip];
    return smooth([...fr, ...bk.reverse()]);
  }
  // ---------- the torso layer: skin, pants (hips), shirt, jacket, and things worn on the chest ----------
  function torso(L, D, ctx) {
    const P = profile(D), skin = hx(L.skin), t = TOP[L.top] || TOP.tee, b = BOT[L.bottom] || BOT.jeans, J = L.jacket && JACKET[L.jacket];
    const s = [];
    const backShade = `M${-D.shoulder * 3},-400L${-D.chest * .2},-400L${-D.hip * .25},40L${-D.shoulder * 3},40Z`;
    // bare torso (shows under crop tops, mesh, open jackets)
    s.push(cel(torsoShape(D, P, P.nY + 2, 22, 0), skin, { shades: [backShade, `M${D.chest * .1},${P.cY + 6}Q${D.chest + D.bust},${P.cY + 18} ${D.chest + D.bust + 6},${P.cY + 4}L${D.chest + 20},${P.cY + 30}L0,${P.cY + 30}Z`],
      detail: D.key === 'muscular' || D.key === 'athletic' ? line(`M${D.chest * .25},${P.wY - 18}L${D.chest * .3},${P.wY + 18}M${D.chest * .05},${P.wY - 6}q${D.chest * .22},4 ${D.chest * .45},0`, 1.6, shade(skin, .62)) : '' }));
    // pants around the hips
    const pc = b.c, pantsTop = P.wY + 6;
    s.push(cel(torsoShape(D, P, pantsTop, 24, b.baggy ? 6 : 2.5, { flare: b.baggy ? 6 : 0 }), pc, { shades: [backShade], detail: line(`M${-D.hip},${pantsTop + 5}L${D.hip + 4},${pantsTop + 5}`, 1.5, shade(pc, .55)) + (b.deco && b.deco.includes('cargo') ? '' : line(`M${D.hip * .45},${pantsTop + 8}q4,10 2,22`, 1.4, shade(pc, .55))) }));
    // shirt
    const hem = t.crop ? P.cY + 26 : t.long ? 34 : t.boxy ? 18 : 10, off = t.boxy ? 7 : 3;
    let deco = '';
    const fx = y => P.front(y) + off, mid = D.chest * .42; // the shirt's front centre line in 3/4 view
    if (t.deco && t.deco.includes('skull')) deco += skullArt(mid - 2, P.cY + 16, D.chest * .0048);
    if (t.deco === 'pinstripe') { for (let x = -D.shoulder; x < D.shoulder + 14; x += 6) deco += line(`M${x},${P.nY}L${x + 4},${hem}`, 1, '#9aa0b8'); deco += `<path d="M${mid - 4},${P.nY + 6}l6,0 3,${-P.nY - 40} -6,10 -6,-10Z" fill="#6a0a14" stroke="${OUT}" stroke-width="2"/>` + line(`M${mid - 16},${P.nY + 8}L${mid - 20},${hem}M${mid + 16},${P.nY + 8}L${mid + 20},${hem}`, 6, '#c0141e'); }
    if (t.deco === 'cropband') deco += `<path d="M-60,${hem - 9}L60,${hem - 9}L60,${hem}L-60,${hem}Z" fill="#141418"/>`;
    if (t.deco === 'mesh') { for (let k = -80; k < 80; k += 7) deco += line(`M${k},${P.nY}l40,${-P.nY + 40}M${k},${P.nY}l-40,${-P.nY + 40}`, 1.1, '#111'); }
    if (t.deco && t.deco.includes('gi')) deco += `<path d="M${mid - 14},${P.nY + 2}L${mid + 6},${P.cY + 30}L${mid + 20},${P.nY + 6}Z" fill="${skin}"/>` + line(`M${mid - 16},${P.nY + 2}L${mid + 8},${P.cY + 34}L${mid + 22},${P.cY - 10}`, 5, shade(t.c, .8)) + line(`M${mid + 22},${P.nY + 6}L${mid - 2},${P.wY}`, 4, shade(t.c, .7));
    if (t.deco && t.deco.includes('flames')) for (let k = 0; k < 8; k++) deco += `<path d="M${-40 + k * 12},${hem}q4,-22 8,-30q2,14 4,30Z" fill="#ff5a1a"/>`;
    if (t.deco && t.deco.includes('waves')) for (let k = 0; k < 8; k++) deco += line(`M${-46 + k * 13},${hem - 4}q6,-10 12,0`, 2.5, '#bfe8ff');
    if (t.deco && t.deco.includes('snowtrim')) deco += `<rect x="-60" y="${hem - 8}" width="120" height="8" fill="#8ac8ff"/>`;
    if (t.deco === 'track') deco += line(`M${mid},${P.nY + 4}L${mid + 3},${hem}`, 2, '#f4f4f0') + line(`M${-D.shoulder + 2},${P.nY + 10}L${-D.hip - 2},${hem}`, 3, '#f4f4f0');
    if (t.deco === 'jersey') deco += `<text x="${mid}" y="${P.cY + 30}" font-family="Impact,'Arial Black',sans-serif" font-size="${D.chest * .9}" fill="#f4f4f0" stroke="${OUT}" stroke-width="1.5" text-anchor="middle">23</text>`;
    const folds = line(`M${fx(P.cY + 10) - 6},${P.cY + 14}q-8,12 -6,24M${-D.chest * .5},${P.wY - 6}q8,6 18,4M${D.waist * .3},${hem - 6}q6,-8 14,-6`, 1.6, shade(t.c, .62), .85);
    if (!(J && !J.open && !J.noSleeves && t.sl !== 'none' && false)) s.push(cel(torsoShape(D, P, P.nY + (t.crop ? 6 : 4), hem, off, { boxy: t.boxy, flare: t.boxy ? 4 : 1, neckDip: t.deco && t.deco.includes('gi') ? 0 : 4 }), t.c,
      { shades: [backShade, `M-80,${hem - 8}L80,${hem - 8}L80,${hem + 10}L-80,${hem + 10}Z`], lights: [`M${fx(P.cY) - 6},${P.cY - 18}q8,14 2,36l-3,0q4,-18 -4,-34Z`], detail: deco + folds }));
    // jacket (open ones show the shirt down the front)
    if (J) {
      const jo = J.big === 2 ? 14 : J.big ? 10 : 6, jh = J.long ? 92 : 16, jc = J.c;
      let jd = line(`M${-D.chest * .2},${P.cY}q-6,20 -2,40M${D.chest * .2},${P.wY + 10}q10,4 18,0`, 1.8, shade(jc, .55), .9);
      if (J.deco === 'quilt') for (let y = P.nY + 20; y < jh; y += 16) jd += line(`M-90,${y}q90,8 180,0`, 2, shade(jc, .68));
      if (J.deco === 'racing') { jd += `<rect x="-80" y="${P.nY}" width="160" height="16" fill="#d8202a"/><rect x="-80" y="${jh - 14}" width="160" height="14" fill="#d8202a"/>`; [['#121214', '#ffd23a', -18, -50], ['#1a3aa8', '#fff', 8, -70], ['#d8202a', '#fff', -30, -90]].forEach(([bg, fg, x, y]) => { jd += `<rect x="${x}" y="${y}" width="22" height="9" fill="${bg}" stroke="${OUT}" stroke-width="1"/><rect x="${x + 3}" y="${y + 3}" width="16" height="2.5" fill="${fg}"/>`; }); }
      if (J.trim) jd += `<rect x="-90" y="${jh - 8}" width="180" height="8" fill="${J.trim}"/>`;
      if (J.deco === 'flames') for (let k = 0; k < 9; k++) jd += `<path d="M${-46 + k * 12},${jh}q4,-26 8,-34q2,16 4,34Z" fill="#ff5a1a"/>`;
      if (J.deco === 'waves') for (let y = P.wY; y < jh; y += 24) for (let k = 0; k < 8; k++) jd += line(`M${-50 + k * 14},${y}q7,-10 14,0`, 2.5, '#4fd8ff');
      if (J.deco === 'snow') for (let k = 0; k < 10; k++) jd += `<text x="${-40 + (k * 37) % 90}" y="${P.cY + (k * 29) % 140}" font-size="10" fill="#8ac8ff">✻</text>`;
      if (J.deco === 'grand') for (let y = P.nY; y < jh; y += 30) jd += `<rect x="-90" y="${y + 14}" width="180" height="3" fill="#ffcf4a"/>`;
      if (J.deco === 'trench') jd += `<rect x="-90" y="${P.wY + 2}" width="180" height="6" fill="${shade(jc, .6)}"/>` + [P.cY, P.cY + 22, P.wY - 10].map(y => `<circle cx="${mid + 12}" cy="${y}" r="2.4" fill="${shade(jc, .45)}"/>`).join('');
      if (J.pocket) jd += `<path d="M${-D.waist * .4},${P.wY - 4}L${D.waist + 6},${P.wY - 4}L${D.waist + 2},${P.wY + 22}L${-D.waist * .3},${P.wY + 22}Z" fill="${shade(jc, .85)}" stroke="${OUT}" stroke-width="2"/>`;
      if (J.zip) jd += line(`M${mid + 4},${P.nY + 6}L${mid + 6},${jh}`, 2.2, '#9a9aa4');
      const jshape = torsoShape(D, P, P.nY + 2, jh, jo, { flare: J.long ? 18 : 2, boxy: J.big });
      s.push(cel(jshape, jc, { shades: [backShade], lights: J.gloss ? [`M${D.chest * .6},${P.cY - 20}q10,20 4,50l-4,0q4,-24 -4,-48Z`] : [], detail: jd }));
      if (J.open) { // the shirt shows down the open front
        const sx = mid + 4, op = `M${sx - 7},${P.nY + 8}L${sx + 9},${P.nY + 8}L${sx + 14},${Math.min(hem, jh) - 2}L${sx - 3},${Math.min(hem, jh) - 2}Z`;
        s.push(cel(op, t.crop ? skin : t.c, { ow: 2.4 }) + line(`M${sx - 7},${P.nY + 8}L${sx - 3},${jh}`, 3, shade(jc, .5)));
      }
      if (J.hood) s.push(cel(smooth([[-D.neckW - 4, P.nY + 2], [-D.shoulder * .8, P.nY - 6], [-D.shoulder * .9, P.nY + 14], [-D.neckW * .3, P.nY + 16]]), shade(jc, .9)));
    }
    // things on the torso: rank belt, studded belt, flannel, chain, emblem
    const A = new Set(L.acc || []);
    if (t.deco && t.deco.includes('gi') && ctx.beltColor) { const bc = ctx.beltColor; s.push(`<path d="M${-D.waist - 6},${P.wY - 4}L${D.waist + D.belly + 6},${P.wY - 4}L${D.waist + D.belly + 6},${P.wY + 6}L${-D.waist - 6},${P.wY + 6}Z" fill="${bc}" stroke="${OUT}" stroke-width="2.4"/><path d="M${mid + 4},${P.wY}l-6,24 6,0 4,-20 6,22 6,-2 -10,-24Z" fill="${bc}" stroke="${OUT}" stroke-width="2"/>`); }
    if (A.has('studbelt')) { s.push(`<rect x="${-D.hip - 4}" y="${pantsTop}" width="${D.hip * 2 + 12}" height="7" fill="#121214" stroke="${OUT}" stroke-width="1.5"/>`); for (let x = -D.hip; x < D.hip + 6; x += 7) s.push(`<circle cx="${x}" cy="${pantsTop + 3.5}" r="1.8" fill="#d8d8e0"/>`); }
    if (A.has('flannel')) s.push(cel(`M${-D.hip - 8},${pantsTop - 2}L${D.hip + 10},${pantsTop - 2}L${D.hip + 4},${pantsTop + 10}L${-D.hip - 6},${pantsTop + 12}Z`, '#b3121f', { detail: line(`M${-D.hip},${pantsTop + 4}l40,0M-6,${pantsTop}l0,14`, 3, '#3a0a10') }) + cel(`M${-D.hip - 6},${pantsTop + 8}L${-D.hip + 14},${pantsTop + 8}L${-D.hip + 10},${pantsTop + 50}L${-D.hip - 12},${pantsTop + 46}Z`, '#a01020', { detail: line(`M${-D.hip - 6},${pantsTop + 20}l20,0M${-D.hip + 2},${pantsTop + 8}l-4,40`, 3, '#3a0a10') }));
    if (A.has('walletchain')) s.push(line(`M${D.hip * .7},${pantsTop + 6}q4,22 -10,26`, 2, '#d8d8e0'));
    if (A.has('flipphone')) s.push(`<rect x="${D.hip - 2}" y="${pantsTop + 4}" width="8" height="15" rx="2" fill="#3a3a4a" stroke="${OUT}" stroke-width="1.6"/>`);
    if (A.has('chain')) s.push(line(`M${-D.neckW * .6},${P.nY + 4}Q${mid - 4},${P.cY + 4} ${mid + 10},${P.nY + 6}`, 3, '#e8e8f0') + line(`M${-D.neckW * .6},${P.nY + 4}Q${mid - 4},${P.cY + 4} ${mid + 10},${P.nY + 6}`, 1.2, '#8a8a94'));
    if (L.emblem && ctx.emblem) s.push(`<g transform="translate(${mid - 14},${P.cY - 4})">${ctx.emblem}</g>`);
    return { svg: s.join(''), P, hem };
  }
  // ---------- arms: upper arm (with sleeve), forearm (sleeve or skin), fist ----------
  function upperArm(L, D, front) {
    const t = TOP[L.top] || TOP.tee, J = L.jacket && JACKET[L.jacket], skin = hx(L.skin), [a, m, c] = D.upper, len = D.upLen;
    const covered = t.sl === 'long' || (J && !J.noSleeves);
    let s = covered ? '' : cel(limb(len, a, m, c, { fb: front ? 2 : 1 }), skin, { shades: [backHalf(len, a)], lights: [`M${a * .3},2L${a * .8},${len * .4}L${a * .5},${len * .45}Z`] });
    const sleeveLen = t.sl === 'long' ? len + 6 : t.sl === 'short' ? len * (t.boxy ? .62 : .48) : 0, so = t.boxy ? 6 : 2.5;
    if (sleeveLen) s += cel(limb(sleeveLen, a + so, m + so, (t.sl === 'long' ? c : m) + so), t.c, { shades: [backHalf(sleeveLen, a + so)], detail: line(`M${-a * .3},${sleeveLen * .5}q${a * .4},6 ${a * .9},0`, 1.5, shade(t.c, .6)) + (t.deco === 'patch' && front ? `<circle cx="2" cy="${sleeveLen * .45}" r="6" fill="#141418" stroke="${OUT}" stroke-width="1.5"/><circle cx="2" cy="${sleeveLen * .45}" r="2.6" fill="#e02a2a"/>` : '') + (t.deco === 'track' ? line(`M${a * .2},0L${m * .2},${sleeveLen}`, 2.5, '#f4f4f0') : '') });
    if (J && !J.noSleeves) { const w = J.wide ? 1.5 : J.big ? 1.25 : 1.12, o = J.big === 2 ? 9 : 5; s += cel(limb(len + 6, a * w + o, m * w + o, c * w + o), J.c, { shades: [backHalf(len, a * w + o)], lights: J.gloss ? [`M${a * .4},4L${a * .9},${len * .5}L${a * .5},${len * .5}Z`] : [], detail: J.deco === 'quilt' ? line(`M-30,${len * .35}l60,4M-30,${len * .7}l60,4`, 2, shade(J.c, .68)) : J.deco === 'racing' ? `<rect x="-30" y="${len * .2}" width="60" height="8" fill="#d8202a"/>` : '' }); }
    return s;
  }
  function foreArm(L, D) {
    const t = TOP[L.top] || TOP.tee, J = L.jacket && JACKET[L.jacket], skin = hx(L.skin), [a, m, c] = D.fore, len = D.foreLen, A = new Set(L.acc || []);
    let s = cel(limb(len, a, m, c, { fb: 2, mid: .3 }), skin, { shades: [backHalf(len, a)] });
    if (t.sl === 'long') s += cel(limb(len - 4, a + 2.5, m + 2.5, c + 3.5), t.c, { shades: [backHalf(len, a + 3)], detail: line(`M${-a},${len * .3}q${a},6 ${a * 2},0`, 1.5, shade(t.c, .6)) + (t.deco === 'track' ? line(`M${a * .2},0L${c * .2},${len}`, 2.5, '#f4f4f0') : '') });
    if (J && !J.noSleeves) { const w = J.wide ? 1.7 : J.big ? 1.25 : 1.12, o = J.big === 2 ? 9 : 5; s += cel(limb(len - 6, a * w + o, m * w + o, c * w * (J.wide ? 1.3 : 1) + o), J.c, { shades: [backHalf(len, a * w + o)] }); }
    const band = (y, h, col) => `<rect x="${-c - 2.5}" y="${y}" width="${c * 2 + 5}" height="${h}" rx="2" fill="${col}" stroke="${OUT}" stroke-width="1.8"/>`;
    if (A.has('wristbands')) s += band(len - 12, 9, '#d8202a');
    if (A.has('wristtape')) s += band(len - 14, 12, '#f4f4f0') + line(`M${-c},${len - 9}l${c * 2},-2M${-c},${len - 5}l${c * 2},-2`, 1, '#bbb');
    if (A.has('wraps')) s += band(len - 22, 22, '#f4f4f0') + line(`M${-c},${len - 16}l${c * 2},-3M${-c},${len - 9}l${c * 2},-3`, 1, '#bbb');
    return s;
  }
  function fist(L, D, open) {
    const A = new Set(L.acc || []), skin = hx(L.skin), glove = A.has('drivegloves') ? '#f4f4f0' : A.has('fingerless') ? '#1c1c22' : null, k = D.fem ? .88 : 1, c = glove || skin;
    const w = 11 * k * (D.key === 'muscular' ? 1.12 : 1), h = 21 * k;
    let s = open ? cel(smooth([[-w, -2], [w, -2], [w + 2, h * .6], [w * .5, h + 6], [-w * .6, h + 6], [-w - 1, h * .5]]), c, { shades: [backHalf(h, w)] }) + line(`M${-w * .3},${h * .4}l0,${h * .6}M${w * .2},${h * .4}l0,${h * .6}`, 1.4, shade(c, .55))
      : cel(`M${-w},-2L${w},-2Q${w + 4},${h * .5} ${w},${h}Q0,${h + 4} ${-w},${h}Q${-w - 4},${h * .5} ${-w},-2Z`, c, { shades: [backHalf(h, w)], detail: line(`M${-w + 3},${h * .55}l${w * 2 - 4},0M${w - 2},${h * .2}l0,${h * .7}`, 1.5, shade(c, .5)) });
    if (!open) s += cel(`M${w - 2},${h * .15}q8,2 7,12q-2,6 -8,4Z`, glove === '#1c1c22' ? skin : c, { ow: 2.6 }); // chunky thumb
    if (glove === '#1c1c22') s += line(`M${-w + 3},${h * .78}l${w * 2 - 4},0`, 3, skin);
    if (A.has('rings')) s += `<circle cx="${-w * .2}" cy="${h * .55}" r="2.4" fill="none" stroke="#d8d8e0" stroke-width="1.6"/>`;
    return s;
  }
  // ---------- legs: thigh and shin with pant legs (baggy ones bunch at the ankle), then shoes ----------
  function thigh(L, D) {
    const b = BOT[L.bottom] || BOT.jeans, skin = hx(L.skin), [a, m, c] = D.thigh, len = D.thighLen;
    let s = b.shorts ? cel(limb(len, a, m, c, { fb: 2, bb: 2 }), skin, { shades: [backHalf(len, a)] }) : '';
    const o = b.baggy ? 10 : 3, plen = b.shorts ? len * .55 : len + 8;
    let d = line(`M${-a * .4},${plen * .4}q${a * .6},10 ${a * 1.2},-2`, 1.6, shade(b.c, .58));
    if (b.deco && b.deco.includes('denim')) d += line(`M${a * .8},0L${c + 2},${plen}`, 1, '#d6b060', .7);
    if (b.deco && b.deco.includes('rips')) d += `<path d="M${-a * .2},${plen * .55}l${a},-2l-2,4l${-a},2Z" fill="${skin}"/>` + line(`M${-a * .2},${plen * .55}l${a},-2`, 1.2, '#f4f4f0');
    if (b.deco === 'cargo') d += `<rect x="${-a * .2}" y="${plen * .45}" width="${a * .9}" height="${plen * .26}" rx="2" fill="${shade(b.c, .88)}" stroke="${OUT}" stroke-width="1.6"/>`;
    if (b.deco === 'stripe') d += line(`M${a * .1},0L${c * .1},${plen}`, 3, '#f4f4f0');
    if (b.deco === 'crease') d += line(`M${a * .2},4L${c * .2},${plen}`, 1.2, shade(b.c, .7));
    s += cel(limb(plen, a + o, m + o, (b.shorts ? m : c) + o, { fb: b.baggy ? 0 : 2 }), b.c, { shades: [backHalf(plen, a + o)], detail: d });
    return s;
  }
  function shin(L, D) {
    const b = BOT[L.bottom] || BOT.jeans, skin = hx(L.skin), [a, m, c] = D.shin, len = D.shinLen;
    let s = b.shorts ? cel(limb(len, a, m, c, { fb: 1, bb: 4, mid: .3 }), skin, { shades: [backHalf(len, a)] }) : '';
    if (!b.shorts) {
      if (b.baggy) { // boxy, wide, and stacked into folds over the shoes
        const W = Math.max(a, m) + 11; s += cel(`M${-W},-6L${W},-6L${W + 4},${len - 8}Q${W + 8},${len + 8} ${W - 2},${len + 10}L${-W + 2},${len + 10}Q${-W - 8},${len + 8} ${-W - 4},${len - 8}Z`, b.c,
          { shades: [backHalf(len + 10, W)], detail: [0, 1, 2].map(k => line(`M${-W + 2},${len - 26 + k * 10}q${W},${6 - k} ${W * 2 - 4},0`, 1.8, shade(b.c, .55))).join('') + (b.deco && b.deco.includes('denim') ? line(`M${W * .7},-6L${W * .8},${len}`, 1, '#d6b060', .7) : '') });
      } else s += cel(limb(len + 2, a + 3, m + 3, c + 5), b.c, { shades: [backHalf(len, a + 3)], detail: line(`M${-c},${len - 8}q${c},4 ${c * 2},0`, 1.5, shade(b.c, .55)) + (b.deco === 'stripe' ? line(`M${a * .1},0L${c * .1},${len}`, 3, '#f4f4f0') : '') });
    }
    return s;
  }
  function shoe(L, D) {
    const S0 = SHOE[L.shoes], skin = hx(L.skin), k = D.fem ? .9 : 1;
    if (!S0) return cel(`M-8,-6L8,-6L30,4Q34,10 28,12L-10,12Q-14,4 -8,-6Z`, skin);
    const len = 38 * k + (S0.chunk ? 4 : 0), h = S0.h, sh = S0.sh, back = -12 * k;
    let s = cel(`M${back},${12 - h}L${back + 14},${12 - h - 2}L${len * .55},${12 - h * .5}Q${len},${8 - h * .35} ${len + 2},${10}L${len + 2},12L${back},12Z`, S0.up,
      { shades: [`M${back - 10},${-40}L${back + 6},-40L${back + 6},30L${back - 10},30Z`], lights: S0.gloss ? [`M${len * .4},${10 - h * .5}q10,-2 16,4l-2,2q-6,-4 -14,-3Z`] : [],
        detail: (S0.boot ? line(`M${back + 6},${12 - h + 4}l10,0M${back + 6},${12 - h + 10}l10,0M${back + 6},${12 - h + 16}l10,0`, 1.6, '#555') : line(`M${len * .2},${12 - h * .7}l8,4M${len * .3},${12 - h * .8}l8,4`, 1.6, shade(S0.up, .5))) + (S0.stripe ? line(`M${back + 6},${12 - h * .3}Q${len * .4},${12 - h * .6} ${len * .7},${12 - h * .25}`, 3, S0.stripe) : '') });
    s += cel(`M${back - 1},12L${len + 4},12Q${len + 7},${12 + sh * .5} ${len + 3},${12 + sh}L${back - 1},${12 + sh}Z`, S0.sole, { ow: 2.8, shades: S0.sole === '#ffffff' ? [`M${back - 4},${12 + sh * .6}L${len + 8},${12 + sh * .6}L${len + 8},${14 + sh}L${back - 4},${14 + sh}Z`] : [] });
    return s;
  }
  function skullArt(x, y, k) {
    return `<g transform="translate(${x},${y}) scale(${k})"><path d="M-100,-20C-100,-120 100,-120 100,-20C100,30 70,40 60,60L60,90L-60,90L-60,60C-70,40 -100,30 -100,-20Z" fill="#ecebe4"/>` +
      `<ellipse cx="-38" cy="-10" rx="26" ry="28" fill="#141416"/><ellipse cx="38" cy="-10" rx="26" ry="28" fill="#141416"/><path d="M0,20L-14,44L14,44Z" fill="#141416"/>` +
      [-36, -18, 0, 18, 36].map(t => `<rect x="${t - 5}" y="64" width="9" height="24" fill="#141416"/>`).join('') + `</g>`;
  }
  Object.assign(F2D, { TOP, BOT, SHOE, JACKET, profile, torso, upperArm, foreArm, fist, thigh, shin, shoe, skullArt });
})();
