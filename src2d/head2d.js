
// ---------- heads: 3/4-view face with anime-style expressions, chunky hair, hats, glasses ----------
(() => {
  const { cel, line, smooth, poly, shade, mix, hx, OUT } = F2D;
  const EYE_COL = [0x3a2414, 0x5a3a1a, 0x2a5a8a, 0x2a7a4a, 0x6a6a7a];
  // the head outline (pivot at the top of the neck, facing right; the face is in 3/4 view)
  function headPath(L) {
    const fem = L.sex === 'f', f = L.face || 0, jawX = f === 1 ? 6 : fem ? 10 : 8, jawY = f === 1 ? -1 : fem ? -6 : -3, chin = f === 2 ? 3 : 0, wide = f === 1 ? 2 : 0;
    return smooth([[-14, -4], [-27 - wide, -24], [-26 - wide, -50], [-9, -66 - chin], [12, -64 - chin], [25, -53], [29 + (fem ? 0 : 1), -42], [29.5, -34], [34, -24.5], [30.5, -20.5], [31, -15.5], [29.5, -11], [24 + wide * .5, -3 + chin], [jawX, jawY + chin], [-4, -6]]);
  }
  // eyes, brows, nose, mouth and marks for one expression -> { s: drawn on the face, brows: drawn over the hair }
  function face(L, expr) {
    const fem = L.sex === 'f', skin = hx(L.skin), E = expr, liner = L.liner ?? fem, ic = hx(L.glow || L.eyeCol || EYE_COL[0]), hair = hx(L.hairC ?? 0x1c1616);
    const closed = { happy: 1, chill: 1, sleepy: 1, blink: 1, grin: 1 }[E], lid = { focused: .34, smug: .48, intense: .42, angry: .4, hurt: .5, sad: .22 }[E] || 0, wide = E === 'shocked' ? 1.3 : 1;
    const ew = [12.5, 11.5, 13.5][L.eyes || 0], eh = [11, 13, 8][L.eyes || 0] * wide;
    let s = '';
    const eye = (cx, cy, k, near) => { // k squashes the far eye
      const w = ew * k, h = eh;
      if (closed) return line(E === 'happy' || E === 'grin' ? `M${cx - w},${cy + 2}Q${cx},${cy - 8} ${cx + w},${cy + 2}` : `M${cx - w},${cy - 1}Q${cx},${cy + 5} ${cx + w},${cy - 1}`, 3.4, OUT) + (liner && near ? line(`M${cx - w},${cy}l-5,-3`, 2.6) : '');
      if (E === 'dizzy') { let d = `M${cx},${cy}`; for (let a = 0; a < 12; a += .5) d += `L${(cx + Math.cos(a) * a * .6 * k).toFixed(1)},${(cy + Math.sin(a) * a * .6).toFixed(1)}`; return line(d, 2.2); }
      if (E === 'hurt' && near) return line(`M${cx - w},${cy - 5}L${cx + w * .7},${cy}L${cx - w},${cy + 5}`, 3.4);
      const top = cy - h * (1 - lid * 1.5), ir = Math.min(h * .78, 8) * (E === 'shocked' ? .6 : 1) * (near ? 1 : .9), ix = cx + w * .18;
      const ed = `M${cx - w},${cy + 1}Q${cx - w * .2},${top - 4} ${cx + w},${cy - 2}Q${cx + w * .2},${cy + h * .7} ${cx - w},${cy + 1}Z`, eid = 'e' + F2D.uid();
      let o = `<clipPath id="${eid}"><path d="${ed}"/></clipPath><path d="${ed}" fill="#fbf8f2"/><g clip-path="url(#${eid})">`;
      o += `<ellipse cx="${ix}" cy="${cy}" rx="${ir * k ** .3}" ry="${ir * 1.12}" fill="${ic}"/><ellipse cx="${ix}" cy="${cy - ir * .45}" rx="${ir * .9 * k ** .3}" ry="${ir * .6}" fill="${shade(ic, .55)}"/>`;
      o += `<ellipse cx="${ix}" cy="${cy + .5}" rx="${ir * .45 * k ** .3}" ry="${ir * .55}" fill="${L.glow ? '#fff' : '#0b0608'}"/><circle cx="${ix + ir * .38}" cy="${cy - ir * .42}" r="${ir * .34}" fill="#fff"/><circle cx="${ix - ir * .4}" cy="${cy + ir * .5}" r="${ir * .16}" fill="#fff"/>`;
      o += `<path d="M${cx - w - 2},${cy - h - 6}L${cx + w + 2},${cy - h - 6}L${cx + w + 2},${top + 2.5}Q${cx},${top - 1} ${cx - w - 2},${top + 3.5}Z" fill="${shade(skin, .82)}" opacity="${lid ? 1 : .5}"/>`;
      if (lid) o += `<path d="M${cx - w - 2},${cy - h - 6}L${cx + w + 2},${cy - h - 6}L${cx + w + 2},${top + 1}Q${cx},${top - 1} ${cx - w - 2},${top + 2}Z" fill="${skin}"/>`;
      o += '</g>';
      o += `<path d="M${cx - w - 1.5},${cy + 1.5}Q${cx - w * .2},${top - 4.5} ${cx + w + 1},${cy - 2}" fill="none" stroke="${OUT}" stroke-width="${liner ? 4.2 : 3.4}" stroke-linecap="round"/>`;
      if (liner && near) o += line(`M${cx - w},${cy}l-6,-4`, 3);
      if (fem && near) o += line(`M${cx - w * .5},${top - 1}l-3,-4M${cx - w * .05},${top - 2.5}l-1.5,-4.5M${cx + w * .45},${top - 2}l0,-4.5`, 1.8);
      o += line(`M${cx - w * .6},${cy + h * .62}Q${cx},${cy + h * .8} ${cx + w * .7},${cy + h * .45}`, 1.3, shade(skin, .5));
      return o;
    };
    s += eye(9, -31, 1, true) + eye(24.5, -32, .42, false);
    // brows (drawn over the hair, the way anime faces show them through bangs)
    const tilt = { angry: 6, focused: 3, intense: 5, yell: 6, hurt: 3.5, sad: -5, shocked: -3, smug: -1.5 }[E] || 0, up = { shocked: 5, sad: 2, happy: 2.5, grin: 1.5 }[E] || 0, bw = [3.2, 2.6, 4.4][L.brows || 0] * (fem ? .8 : 1), bc = mix(shade(hair, .55), OUT, .45);
    const brow = (x0, x1, y, k) => `<path d="M${x0},${y - tilt * .3 * k}Q${(x0 + x1) / 2},${y - 3.5 - up} ${x1},${y + tilt * k}" fill="none" stroke="${bc}" stroke-width="${bw * 1.5}" stroke-linecap="round"/>`;
    const brows = brow(0, 17, -44 - up, 1) + brow(22, 28, -45 - up, .55);
    // nose: a strong side shadow and a lit tip
    s += `<path d="M29.5,-32L34,-24.5L29,-21.5Z" fill="${shade(skin, .74)}"/>` + line(`M34,-24.5L30,-21`, 1.8, shade(skin, .42)) + `<path d="M28,-30L31,-25.5" stroke="${shade(skin, 1.3)}" stroke-width="1.6" stroke-linecap="round"/>`;
    // mouth
    const mx = 25, my = -12, lip = fem ? '#c24852' : shade(skin, .62);
    if (E === 'yell' || E === 'grin' || E === 'happy') { const big = E === 'yell' ? 1.25 : .75; s += `<path d="M${mx - 10},${my - 2.5}Q${mx},${my - 4} ${mx + 5},${my - 1.5}Q${mx + 4},${my + 10 * big} ${mx - 6},${my + 7 * big}Z" fill="#3a0c10" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${mx - 9},${my - 2}L${mx + 4},${my - 2}L${mx + 3.5},${my + 1.6}L${mx - 8},${my + 1.6}Z" fill="#fff"/>` + (E !== 'grin' ? `<path d="M${mx - 5},${my + 7 * big - 1}q5,-4 8,0q-4,2.5 -8,0Z" fill="#e05a6a"/>` : ''); }
    else if (E === 'shocked') s += `<ellipse cx="${mx - 1}" cy="${my + 1.5}" rx="3.6" ry="5.5" fill="#3a0c10" stroke="${OUT}" stroke-width="2"/>`;
    else if (E === 'angry' || E === 'intense') s += `<path d="M${mx - 9},${my - 1.5}L${mx + 5},${my - 2.5}L${mx + 4.5},${my + 3.5}L${mx - 8.5},${my + 4}Z" fill="#fff" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>` + line(`M${mx - 5},${my - 2}l0,6M${mx},${my - 2.4}l0,6M${mx - 8.5},${my + 1}l13,-.6`, 1.1);
    else if (E === 'sad' || E === 'hurt') s += line(`M${mx - 9},${my + 2.5}Q${mx - 2},${my - 3.5} ${mx + 4},${my + 1.5}`, 2.6, fem ? '#8a2632' : OUT);
    else if (E === 'smug' || E === 'wink') s += line(`M${mx - 9},${my}Q${mx - 2},${my + 2.5} ${mx + 4.5},${my - 4.5}`, 2.6, fem ? '#8a2632' : OUT);
    else s += (fem ? `<path d="M${mx - 8},${my}Q${mx - 2},${my - 3} ${mx + 4},${my - .5}Q${mx - 2},${my + 4} ${mx - 8},${my}Z" fill="${lip}"/>` : '') + line(`M${mx - 8},${my}Q${mx - 2},${my + (E === 'chill' ? 3 : 1.4)} ${mx + 4},${my - .5}`, 2.4, fem ? '#7a1f2a' : OUT);
    // marks and extras
    if (E === 'happy' || E === 'grin' || fem) s += `<ellipse cx="9" cy="-19" rx="7" ry="3.2" fill="#ff5a7a" opacity="${fem ? .32 : .26}"/>` + line('M5,-19l2,-2.5M9,-19l2,-2.5', 1, '#ff5a7a', .6);
    if (E === 'sad') s += `<path d="M7,-22q-3.5,9 0,13q3.5,-4 0,-13Z" fill="#8ad0ff" stroke="${OUT}" stroke-width="1.2"/>`;
    if (E === 'hurt' || E === 'shocked') s += `<path d="M-6,-54q-5,8 0,12q5,-4 0,-12Z" fill="#bfe8ff" stroke="${OUT}" stroke-width="1.4"/>`;
    if (E === 'angry' || E === 'yell' || E === 'intense') s += line(`M-14,-46l5,4l-2,-6l6,3`, 2.6, '#d8202a');
    if (E === 'dizzy' || E === 'hurt') s += `<path d="M-6,-20l3,-2" stroke="${shade(skin, .55)}" stroke-width="1.4"/>`;
    if (L.mark === 'freckles') for (let i = 0; i < 7; i++) s += `<circle cx="${4 + (i % 4) * 4.5}" cy="${-21 + Math.floor(i / 4) * 3}" r="1" fill="${shade(skin, .6)}"/>`;
    if (L.mark === 'beauty') s += `<circle cx="18" cy="-10" r="1.4" fill="#2a1410"/>`;
    if (L.mark === 'scar') s += line(`M4,-46L14,-22`, 2.4, shade(skin, .55));
    return { s, brows };
  }
  // ---------- hair: chunky clumps and sharp spikes with a painted shine ----------
  const spike = (bx, by, ang, len, w) => { const a = ang * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), px = -dy, py = dx; return [[bx - px * w, by - py * w], [bx + dx * len, by + dy * len], [bx + px * w, by + py * w]]; };
  const CAP = [[22, -46], [20, -58], [6, -67], [-12, -64], [-26, -48], [-28, -28], [-22, -12], [-16, -20], [-14, -36], [-2, -46], [10, -48]];
  function hair(L) {
    const cut = L.hair || 'anime', base = hx(L.hairC ?? 0x1c1616), back = [], front = [], top = []; // top = spikes a hat flattens
    const capPath = smooth(CAP);
    const spikes = (list) => { list.forEach(([x, y, a, l, w]) => top.push(poly(spike(x, y, a, l, w)))); return []; };
    switch (cut) {
      case 'bald': break;
      case 'liberty': front.push(capPath, ...spikes([[-20, -50, -75, 42, 6], [-14, -58, -45, 48, 6], [-4, -63, -15, 52, 6], [8, -63, 15, 48, 6], [16, -57, 45, 40, 6], [-24, -38, -100, 36, 6]])); break;
      case 'mohawk': case 'mohawkshort': { const h = cut === 'mohawk' ? 34 : 14; front.push(smooth([[18, -50], [16, -60], [4, -66], [-12, -62], [-22, -50], [-16, -48], [-4, -56], [10, -54]])); front.push(...spikes([[12, -58, 30, h, 6], [2, -64, 8, h + 6, 7], [-8, -63, -18, h + 4, 7], [-17, -55, -45, h, 6]])); back.push('buzz'); break; }
      case 'mohawkfan': back.push('buzz'); top.push(smooth([[16, -54], [20, -80], [6, -98], [-14, -96], [-30, -78], [-22, -54], [-6, -62], [8, -60]])); front.push(...spikes([[12, -80, 25, 14, 5], [0, -94, 5, 14, 5], [-14, -92, -20, 14, 5], [-26, -76, -50, 14, 5]])); break;
      case 'anime': front.push(capPath, ...spikes([[-24, -42, -95, 30, 8], [-22, -56, -60, 34, 9], [-10, -64, -25, 36, 9], [6, -66, 10, 32, 9], [18, -58, 45, 24, 8], [-26, -26, -125, 22, 7]]), poly([[24, -50], [15, -53], [21, -39]]), poly([[14, -53], [3, -52], [8, -41]]), poly([[26, -47], [22, -52], [28.5, -41]])); break;
      case 'frosted': front.push(capPath, ...spikes([[-22, -50, -70, 16, 5], [-14, -60, -40, 18, 5], [-4, -64, -12, 18, 5], [6, -64, 12, 18, 5], [15, -59, 38, 16, 5], [21, -52, 60, 12, 4], [-26, -36, -100, 14, 5]])); break;
      case 'slick': front.push(smooth([[23, -46], [22, -58], [8, -70], [-14, -68], [-30, -50], [-30, -24], [-22, -10], [-18, -24], [-12, -42], [4, -50]])); break;
      case 'emo': back.push(smooth([[-14, -20], [-30, -30], [-30, -56], [-10, -68], [-16, -10]])); front.push(capPath, smooth([[24, -46], [26, -56], [10, -66], [-8, -60], [6, -52], [22, -38], [30, -26], [26, -24], [16, -36]])); break;
      case 'curlybun': front.push(capPath); for (let i = 0; i < 7; i++) front.push(`M${-6 + Math.cos(i) * 9},${-76 + Math.sin(i) * 7}m-7,0a7,7 0 1,0 14,0a7,7 0 1,0 -14,0`); front.push(`M-1,-38m-3,0a3,6 0 1,0 6,0a3,6 0 1,0 -6,0`); break;
      case 'ponytail': front.push(capPath); back.push(smooth([[-20, -60], [-40, -66], [-52, -50], [-50, -16], [-40, 10], [-34, -14], [-32, -44], [-18, -52]])); front.push(`M-18,-60m-6,0a6,6 0 1,0 12,0a6,6 0 1,0 -12,0`, smooth([[-2, -46], [1, -30], [-2, -14], [-6, -30]], true)); break;
      case 'spacebuns': front.push(capPath); for (const [x, y] of [[-16, -66], [10, -70]]) front.push(`M${x},${y}m-11,0a11,10 0 1,0 22,0a11,10 0 1,0 -22,0`); break;
      case 'longstraight': back.push(smooth([[-6, -66], [-30, -56], [-38, -20], [-38, 34], [-14, 38], [-12, 0], [-8, -40]])); front.push(smooth([[24, -46], [24, -60], [8, -70], [-14, -66], [-30, -50], [-30, -20], [-22, 8], [-18, -14], [-12, -36], [-4, -48], [8, -50], [17, -44]]), poly([[25, -54], [14, -57], [26, -38]])); break;
      case 'braids': front.push(capPath); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) back.push(`M${-30 + i * 5.5 - j * .4},${-30 + j * 8.5}m-3.2,0a3.2,5 0 1,0 6.4,0a3.2,5 0 1,0 -6.4,0`); break;
      case 'locs': front.push(capPath); for (let i = 0; i < 5; i++) front.push(poly([[-14 + i * 6, -60], [-22 + i * 9, -92 - (i % 2) * 6], [-17 + i * 9, -94 - (i % 2) * 6], [-8 + i * 6, -60]])); front.push(`M-4,-62m-9,0a9,7 0 1,0 18,0a9,7 0 1,0 -18,0`); break;
      case 'buzz': front.push('buzz'); break;
      case 'mullet': front.push(capPath, ...spikes([[-12, -60, -30, 12, 5], [0, -64, 0, 12, 5], [12, -60, 30, 10, 5]])); back.push(smooth([[-22, -40], [-34, -20], [-34, 16], [-20, 18], [-16, -10]])); break;
      case 'wolf': front.push(capPath, ...spikes([[-24, -44, -85, 22, 7], [-18, -58, -50, 22, 7], [-6, -66, -15, 20, 7], [8, -64, 20, 18, 7], [19, -54, 55, 14, 6], [22, -46, 150, 14, 5], [14, -50, 170, 14, 5]])); back.push(smooth([[-24, -36], [-34, -16], [-32, 6], [-22, 0], [-18, -18]])); break;
      case 'bowl': front.push(smooth([[26, -40], [24, -60], [8, -70], [-14, -68], [-30, -50], [-30, -28], [-22, -22], [-18, -38], [0, -42]])); break;
      case 'sidecut': front.push('buzz', smooth([[24, -48], [30, -60], [14, -74], [-10, -72], [-20, -62], [-6, -60], [12, -56], [20, -40]])); break;
      case 'afro': back.push(`M-4,-44m-44,0a44,40 0 1,0 88,0a44,40 0 1,0 -88,0`); front.push(smooth([[24, -48], [20, -66], [0, -82], [-24, -76], [-38, -54], [-14, -56], [6, -56]])); break;
      case 'pigtails': front.push(capPath); for (const [x, side] of [[-28, -1], [-6, 1]]) back.push(smooth([[x, -36], [x - 10, -26], [x - 12, 10], [x - 4, 24], [x + 4, 8], [x + 4, -24]])); break;
    }
    return { back, front, top };
  }
  function hairSvg(L, parts, hatOn) {
    const base = hx(L.hairC ?? 0x1c1616), c2 = hx(L.hairC2 ?? 0xfff4c4), mode = L.hairMode || 'solid', gid = 'hg' + F2D.uid();
    const grad = mode === 'solid' ? '' : `<linearGradient id="${gid}" x1="0" y1="${mode === 'twotone' ? 0 : 1}" x2="${mode === 'twotone' ? 1 : 0}" y2="0" gradientUnits="objectBoundingBox">${mode === 'twotone' ? `<stop offset=".5" stop-color="${c2}"/><stop offset=".5" stop-color="${base}"/>` : mode === 'frosted' ? `<stop offset=".55" stop-color="${base}"/><stop offset=".95" stop-color="${c2}"/>` : `<stop offset=".05" stop-color="${c2}"/><stop offset=".45" stop-color="${base}"/>`}</linearGradient>`;
    const fill = mode === 'solid' ? base : `url(#${gid})`;
    let s = grad;
    for (const d of parts) {
      if (d === 'buzz') { s += `<path d="${smooth([[22, -48], [18, -60], [4, -67], [-14, -63], [-26, -46], [-26, -28], [-20, -18], [-16, -32], [-8, -46], [10, -50]])}" fill="${mix(base, hx(L.skin), .45)}" opacity=".9"/>`; if (L.hair === 'buzz') s += line('M-14,-40l6,-6l4,6l6,-8', 1.6, shade(base, .6)); continue; }
      s += cel(d, base, { fill, shadow: shade(base, .62), shades: [`M-60,-10L60,-10L60,40L-60,40Z`, `M-60,-120L-14,-120L-24,40L-60,40Z`], detail: line(`M-12,-58Q2,-66 14,-56`, 3, shade(base, 1.6), .85) + line(`M-8,-60Q0,-64 8,-60`, 1.4, '#fff', .7) });
    }
    return s;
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
    return `<g transform="translate(${x},${y})"><circle r="6" fill="#f4f0e6" stroke="${OUT}" stroke-width="1.4"/>${g}</g>`;
  }
  function headwear(L, ctx) {
    const kind = L.headwear === 'capf' || L.headwear === 'capb' ? 'cap' : L.headwear || 'none', H = { ...HAT_DEF(), ...(L.hat || {}) }, behind = [], over = [];
    if (L.headwear === 'capb' && !(L.hat && L.hat.wear)) H.wear = 'backward';
    if (kind === 'headband') { const bc = hx(L.band ?? 0xd8343a);
      over.push(cel(`M25,-47Q0,-56 -27,-42L-27,-33Q0,-46 26,-38Z`, bc, { detail: line('M20,-46Q0,-52 -22,-40', 1.6, shade(bc, 1.4)) }));
      behind.push(`<g class="tails" transform="translate(-27,-38)">${cel('M0,-4L-30,-10L-34,-2L0,4Z', bc)}${cel('M0,0L-26,10L-28,17L0,6Z', shade(bc, .9))}</g>`); }
    else if (kind === 'beanie') { const P = patternDef(H), st = H.style, fill = H.pattern === 'solid' ? hx(H.c1) : `url(#${P.id})`, c2 = hx(H.c2);
      const dome = st === 'slouchy' ? [[26, -44], [22, -64], [0, -76], [-26, -74], [-44, -54], [-36, -34], [-27, -36]] : st === 'fisherman' ? [[22, -56], [16, -68], [-6, -72], [-24, -62], [-26, -52]] : [[25, -44], [20, -64], [0, -74], [-22, -68], [-30, -46], [-28, -36]];
      over.push(P.def + cel(smooth(dome.concat([[0, st === 'fisherman' ? -56 : -46]])), H.c1 ? hx(H.c1) : '#222', { fill, detail: line('M-20,-60Q0,-70 18,-58', 1.4, shade(hx(H.c1), .6)) + patchSvg(H.patch, 14, st === 'fisherman' ? -60 : -52) }));
      if (st !== 'slouchy') over.push(cel(st === 'fisherman' ? 'M23,-60Q0,-68 -27,-56L-28,-44Q0,-56 24,-48Z' : 'M26,-46Q0,-54 -29,-40L-29,-30Q0,-44 27,-36Z', c2, { detail: Array.from({ length: 9 }, (_, i) => line(`M${-24 + i * 6},${-46 + i * .2}l0,9`, 1, shade(c2, .7))).join('') }));
      if (st === 'pompom') over.push(cel('M-2,-78m-9,0a9,9 0 1,0 18,0a9,9 0 1,0 -18,0', c2));
      if (st === 'earflaps') over.push(cel('M-10,-36L-2,-36L-2,-18Q-6,-10 -12,-16Z', c2) + line('M-7,-12l-2,22', 1.4, c2)); }
    else if (kind === 'cap') { const P = patternDef(H), st = H.style, fill = H.pattern === 'solid' ? hx(H.c1) : `url(#${P.id})`, c1 = hx(H.c1), c2 = hx(H.c2), bw = st === 'snapback' ? c2 : st === 'dad' ? c2 : c1;
      if (st === 'bucket') { over.push(P.def + cel(smooth([[20, -52], [16, -70], [-6, -76], [-24, -68], [-26, -52]]), c1, { fill, detail: patchSvg(H.patch, 8, -62) }) + cel('M-38,-44Q0,-60 38,-46L32,-40Q0,-52 -32,-38Z', c2)); }
      else {
        const crown = st === 'dad' ? [[24, -48], [18, -64], [0, -72], [-22, -66], [-28, -46]] : [[25, -46], [20, -66], [0, -76], [-22, -70], [-29, -46]];
        let brim = H.wear === 'backward' ? `M-28,-46Q-44,-44 -52,-36L-48,-32Q-40,-38 -27,-38Z` : H.wear === 'sideways' ? `M-8,-46Q-20,-30 -6,-26Q8,-30 2,-44Z` : st === 'snapback' ? 'M24,-48L52,-46L52,-41L22,-40Z' : 'M24,-48Q44,-50 54,-40Q46,-38 22,-40Z';
        over.push(P.def + cel(smooth(crown.concat([[0, -50]])), c1, { fill, detail: (st === 'trucker' ? `<path d="M-30,-80L-4,-80L-6,-44L-30,-44Z" fill="${c2}" opacity=".9"/>` + Array.from({ length: 12 }, (_, i) => `<circle cx="${-26 + (i % 4) * 6}" cy="${-70 + Math.floor(i / 4) * 8}" r="1.4" fill="${shade(c2, .5)}"/>`).join('') : '') + (H.wear === 'forward' ? patchSvg(H.patch, 10, -60) : '') + line('M-6,-76L2,-48', 1.2, shade(c1, .6)) }) + cel(brim, bw) + (H.wear === 'backward' ? '' : ''));
        if (st === 'snapback' || st === 'trucker') behind.push(`<rect x="-30" y="-50" width="7" height="5" fill="${c2}" stroke="${OUT}" stroke-width="1.2"/>`);
      } }
    else if (kind === 'bandana') { over.push(cel(smooth([[24, -46], [20, -64], [0, -72], [-22, -66], [-29, -44], [0, -48]]), '#b3121f', { detail: Array.from({ length: 8 }, (_, i) => `<circle cx="${-20 + i * 6}" cy="${-62 + (i % 3) * 5}" r="1.6" fill="#fff"/>`).join('') }));
      behind.push(cel('M-28,-46L-46,-52L-44,-40Z', '#b3121f') + cel('M-28,-44L-44,-30L-36,-28Z', '#a01020')); }
    return { behind: behind.join(''), over: over.join(''), hatOn: kind === 'beanie' || kind === 'cap' || kind === 'bandana' };
  }
  function eyewear(L) {
    const ew = L.eyewear || 'none';
    if (ew === 'sunglasses') return line('M-3,-36L-13,-31', 2.6, '#0e0e14') + cel('M-4,-38L19,-39Q20,-27 9,-24Q-2,-24 -4,-31ZM22,-39L30,-39Q30,-29 25.5,-27.5Q22,-29 22,-39Z', '#0e0e14', { lights: ['M0,-37L8,-37L2,-28Z', 'M23,-38L26,-38L23,-32Z'], hi: '#5a5a7a' }) + line('M19,-37L22,-37', 2.6, '#0e0e14');
    if (ew === 'y2k') return line('M2,-32L-12,-30', 1.6, '#222') + `<ellipse cx="9" cy="-31" rx="9" ry="4.2" fill="#0a0a0a" stroke="#888" stroke-width="1"/><ellipse cx="25.5" cy="-32" rx="3.4" ry="3.8" fill="#0a0a0a" stroke="#888" stroke-width="1"/>` + line('M18,-31.5L22,-32', 1.4, '#888') + line('M4,-33l5,-1', 1.2, '#fff', .7);
    if (ew === 'goggles') return line('M26,-50Q0,-62 -28,-46', 5.5, '#2a2a2a') + `<circle cx="9" cy="-54" r="7" fill="#8ad0ff" stroke="${OUT}" stroke-width="2.4" opacity=".95"/><ellipse cx="23" cy="-53" rx="3.5" ry="5.5" fill="#8ad0ff" stroke="${OUT}" stroke-width="2.2"/>` + line('M5,-57l4,-2', 1.8, '#fff');
    return '';
  }
  function headAcc(L) {
    const A = new Set(L.acc || []); let s = '';
    if (A.has('earrings')) s += `<circle cx="-12" cy="-17.5" r="3.2" fill="none" stroke="#ffd76a" stroke-width="2"/>`;
    if (A.has('browpierce')) s += `<circle cx="15" cy="-48" r="1.4" fill="#ddd" stroke="${OUT}" stroke-width=".6"/><circle cx="17" cy="-43.5" r="1.4" fill="#ddd" stroke="${OUT}" stroke-width=".6"/>`;
    if (A.has('headphones')) s += line('M-12,-38Q-14,-80 16,-68', 5, OUT) + line('M-12,-38Q-14,-80 16,-68', 2.6, '#c8ccd8') + cel('M-19,-38L-5,-38Q-3,-28 -5,-18L-19,-18Q-21,-28 -19,-38Z', '#d8dce4', { lights: ['M-16,-36L-11,-36L-11,-21L-16,-21Z'], detail: `<circle cx="-12" cy="-28" r="3" fill="#ff2d8f"/>` });
    return s;
  }
  function beard(L) { if (!L.beard) return ''; const c = hx(L.beardC ?? L.hairC ?? 0x333333); return cel(smooth([[-4, -26], [6, -18], [18, -18], [28, -12], [24, -2], [10, 0], [-6, -8]]), c, { detail: line('M18,-14l6,0', 2, shade(c, 1.4)) }); }
  Object.assign(F2D, { headPath, face, hair, hairSvg, headwear, eyewear, headAcc, beard, patchSvg, EYE_COL });
})();
