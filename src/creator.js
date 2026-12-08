// ---------- character creator: a big preview fighter on the left, tabs of picture options on the right ----------
const LOOK_KEYS = ['sex', 'build', 'skin', 'face', 'nose', 'eyes', 'brows', 'mark', 'eyeCol', 'liner', 'hair', 'hairC', 'hairMode', 'hairC2', 'headwear', 'hat', 'eyewear', 'top', 'jacket', 'bottom', 'shoes', 'acc', 'arch', 'posture'];
const CLOTH_SLOTS = { top: ['👕 Top', TOPS], jacket: ['🧥 Jacket', JACKETS], bottom: ['👖 Bottom', BOTTOMS], shoes: ['👟 Shoes', SHOES] };
function wearOutfit(L, o) { Object.assign(L, { jacket: null, shoes: null }, o.pieces, { acc: o.pieces.acc.slice() }); }
// older saves had a penguin outfit; give them a matching human outfit
if (!S.look && S.stats && (S.stats.wins + S.stats.losses) > 0) S.oldPlayer = true;
function ensureLook() {
  if (S.look) return S.look;
  const L = defaultLook();
  const clanFit = S.clan && OUTFITS.find(o => o.id === CLANS[S.clan].outfit);
  wearOutfit(L, clanFit && outfitUnlocked(clanFit) ? clanFit : OUTFITS[1]);
  return L;
}
function randomLook() {
  const L = randomFighter(pick(['fire', 'water', 'snow', 'classic']));
  const own = OUTFITS.filter(outfitUnlocked);
  wearOutfit(L, pick(own));
  L.headwear = pick(['headband', 'headband', 'none', 'beanie', 'cap', 'cap', 'bandana']); L.hat = randomHat(L.headwear === 'cap' ? 'cap' : 'beanie');
  L.posture = 'auto';
  delete L.band; delete L.glow; delete L.aura; delete L.ghost; delete L.beard;
  return L;
}
const cloneLook = L => JSON.parse(JSON.stringify(L));
const CR_TABS = [['body', '🧍', 'Body'], ['face', '🙂', 'Face'], ['hair', '💇', 'Hair'], ['outfit', '👕', 'Outfit'], ['head', '🧢', 'Headwear & eyewear'], ['persona', '🎭', 'Personality']];
const CR_SUBS = [['sets', 'Sets'], ['top', 'Tops'], ['jacket', 'Jackets'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['acc', 'Extras']];
// the views the turn buttons step through: three-quarter and side, facing either way
const CR_VIEWS = [{ f: 1, t: 1, n: '3/4 view' }, { f: 1, t: 0, n: 'Side view' }, { f: -1, t: 0, n: 'Side view' }, { f: -1, t: 1, n: '3/4 view' }];
let crTab = 'body', crSub = 'sets', creatorFirst = false, creatorLook = null, crHist = [], crPeng = null, crView = 0, crTurn = null, crOpen = false, crInset = null;
function openCreator(first) {
  creatorFirst = !!first; creatorLook = cloneLook(ensureLook()); crHist = [];
  state = 'menu'; showScreen('custOv'); $('custOv').classList.add('creator');
  playerPeng.showcase = false; playerPeng.g.visible = false; oppPeng.g.visible = oppPeng.blob.visible = false;
  crTab = 'body'; crSub = 'sets'; crView = 0; crTurn = null; crOpen = true;
  crStageInit(); refreshCreator(); renderCreator(); requestAnimationFrame(crLayout);
}
// ---------- the stage: the fighter head to shoes, a spotlight, a close-up of the face, turn buttons ----------
function crStageInit() {
  let st = $('crStage');
  if (!st) {
    st = document.createElement('div'); st.id = 'crStage';
    st.innerHTML = `<svg id="crSvg" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="crSpot" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="#ffe9b8" stop-opacity=".5"/><stop offset=".55" stop-color="#ff9ac8" stop-opacity=".14"/><stop offset="1" stop-color="#ff9ac8" stop-opacity="0"/></radialGradient>
      <pattern id="crDots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.7" fill="#fff" opacity=".12"/></pattern><clipPath id="crInClip"><circle id="crInC" r="70"/></clipPath></defs>
      <ellipse id="crLight" fill="url(#crSpot)"/><circle id="crDisc" fill="url(#crDots)"/><ellipse id="crFloor" fill="#000" opacity=".38"/><g id="crFig"></g>
      <g id="crInset"><circle id="crInBg" fill="#1a1220" stroke="#fff" stroke-width="3"/><g clip-path="url(#crInClip)"><use id="crUse" href="#crFigInner"/></g><circle id="crInRing" fill="none" stroke="#000" stroke-width="2"/></g></svg>
      <div class="crTurn"><button class="btn" data-a="crturn" data-v="-1" aria-label="Turn left">◀ Turn</button><span id="crViewName">3/4 view</span><button class="btn" data-a="crturn" data-v="1" aria-label="Turn right">Turn ▶</button></div>`;
    $('custOv').insertBefore(st, $('custBox'));
    addEventListener('resize', () => crOpen && requestAnimationFrame(crLayout));
  }
  if (!crPeng) { crPeng = makePenguin(); crPeng.ownLayer = true; crPeng.f.autoSmear = false; crPeng.f.el.id = 'crFigInner'; $('crFig').appendChild(crPeng.f.el); }
  crPeng.g.visible = true; crPeng.turn = 1; crPeng.rotY = .5; crPeng.flipK = 1; crPeng.act = null; crPeng.idleT = 4;
  crLayout();
}
function crLayout() {
  const st = $('crStage'), svg = $('crSvg'); if (!st || !crPeng) return;
  const r = st.getBoundingClientRect(), w = Math.max(40, r.width), h = Math.max(40, r.height), narrow = w < 430;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('width', w); svg.setAttribute('height', h);
  const bottom = Math.max(64, h * .11), top = h * .04, s = Math.min((h - bottom - top) / 540, w / 300), x = w / 2;
  crPeng.fixed = { x, y: h - bottom, s };
  const set = (id, a) => { const e = $(id); for (const k in a) e.setAttribute(k, a[k]); };
  set('crLight', { cx: x, cy: h * .5, rx: Math.min(w * .48, 360), ry: h * .5 });
  set('crDisc', { cx: x, cy: h - bottom - 300 * s, r: Math.min(w * .42, 250 * s + 60) });
  set('crFloor', { cx: x, cy: h - bottom + 4 * s, rx: 120 * s, ry: 18 * s });
  const showIn = ['face', 'hair', 'head', 'persona'].includes(crTab) && w > 330;
  const ir = narrow ? Math.min(56, w * .16) : Math.min(84, w * .12, h * .14);
  crInset = showIn ? { cx: w - ir - (narrow ? 10 : 22), cy: ir + (narrow ? 10 : 22), r: ir, z: ir * 1.5 / (100 * s) } : null;
  $('crInset').style.display = showIn ? '' : 'none';
  if (crInset) { set('crInBg', { cx: crInset.cx, cy: crInset.cy, r: ir }); set('crInC', { cx: crInset.cx, cy: crInset.cy, r: ir - 1.5 }); set('crInRing', { cx: crInset.cx, cy: crInset.cy, r: ir + 2.5 }); }
}
function creatorTick(dt) {
  if (!crOpen) return;
  const ov = $('custOv'); if (!ov.classList.contains('creator') || ov.classList.contains('hide')) { crClose(); return; }
  if (crTurn) { // turning: ease between views; a change of facing squashes through the middle like a real turn
    crTurn.t += dt / .45; const u = Math.min(1, crTurn.t), e = u * u * (3 - 2 * u), A = CR_VIEWS[crTurn.from], B = CR_VIEWS[crTurn.to];
    crPeng.turn = A.t + (B.t - A.t) * e;
    if (A.f !== B.f) { crPeng.flipK = Math.max(.06, Math.abs(Math.cos(u * Math.PI))); crPeng.rotY = (u < .5 ? A.f : B.f) * .5; } else { crPeng.flipK = 1; crPeng.rotY = B.f * .5; }
    if (u >= 1) crTurn = null;
  }
  animPenguin(crPeng, dt);
  if (crInset && crPeng.f.anchors) { const a = crPeng.f.anchors.head, z = crInset.z; const fs = crPeng.fixed.s * crPeng.f.facing; $('crUse').setAttribute('transform', `translate(${(crInset.cx - (a[0] + 6 * fs) * z).toFixed(1)},${(crInset.cy - (a[1] - 12 * crPeng.fixed.s) * z).toFixed(1)}) scale(${z.toFixed(3)})`); }
  crThumbWork();
}
function crClose() {
  crOpen = false; crTurn = null;
  if (crPeng) { crPeng.g.visible = false; crPeng.f.el.style.display = 'none'; }
  playerPeng.g.visible = true;
}
// ---------- picture thumbnails of every option, drawn from the fighter itself (cached, made a few per frame) ----------
const crThumbCache = new Map(); let crThumbF = null, crThumbQ = [], crThumbN = 0;
const CR_TPOSE = () => ({ x: 0, y: 0, rot: 0, lean: 2, crouch: 2, neck: 0, head: 0, kneelB: 0, sq: 1, flipX: 1, hand: 'open', aF: [0, 14, 0], aB: [0, 14, 0], lF: [0, 0, 0], lB: [0, 0, 0], feet: [-22, 26], plant: 'both', turn: 1 });
function postureQ(Q, posture) {
  if (posture === 'slouch') { Q.lean += 4; Q.neck += 8; Q.head += 4; Q.crouch += 4; Q.aF[0] += 6; Q.aB[0] += 6; }
  else if (posture === 'chest') { Q.lean -= 7; Q.neck -= 9; Q.aF[0] -= 10; Q.aB[0] -= 14; Q.aF[1] += 8; Q.aB[1] += 8; }
  else if (posture === 'pockets') { Q.lean -= 3; Q.neck -= 3; Q.aF = [-4, 20, 0]; Q.aB = [-14, 36, 0]; Q.hand = 'pocket'; }
  return Q;
}
const crPostureOf = L => L.posture && L.posture !== 'auto' ? L.posture : ARCH_POSTURE[L.arch] || 'straight';
function crMakeThumb(L, kind, expr) {
  if (!crThumbF) crThumbF = new F2D.Fighter2D(defaultLook(), { facing: 1, scale: 1 });
  const f = crThumbF; f.emblem = L.emblem && EMBLEM_SVG[L.emblem] || null; f.setLook(Object.assign(defaultLook(), L));
  const Q = CR_TPOSE(); Q.expr = expr || 'neutral'; if (kind === 'body') postureQ(Q, crPostureOf(L));
  f.drive(Q, 0); f.drawHead(Q.expr, true);
  const a = f.anchors;
  const vb = kind === 'head' ? [a.head[0] - 84, a.head[1] - 96, 168, 168] : kind === 'torso' ? [a.chest[0] - 125, a.chest[1] - 112, 250, 250] : kind === 'legs' ? [a.pelvis[0] - 120, a.pelvis[1] - 34, 240, 250]
    : kind === 'feet' ? [-95, (a.footF[1] + a.footB[1]) / 2 - 56, 190, 100] : kind === 'hand' ? [a.handF[0] - 55, a.handF[1] - 60, 110, 110] : kind === 'hip' ? [a.pelvis[0] - 95, a.pelvis[1] - 70, 190, 190] : [-150, -548, 300, 566];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(v => Math.round(v)).join(' ')}">${f.el.innerHTML.replace(/<g data-part="fx">[\s\S]*?<\/g>/, '')}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
// returns an <img> for a look with one change; fills in when it has been drawn
function crThumb(over, kind, expr) {
  const L = Object.assign(cloneLook({ ...playerLook(), ...creatorLook }), over), key = kind + '|' + (expr || '') + '|' + JSON.stringify(L);
  const id = 'tm' + (++crThumbN), url = crThumbCache.get(key);
  if (!url) crThumbQ.push({ id, key, L, kind, expr });
  return `<img class="tim ${kind}" id="${id}" alt="" ${url ? `src="${url}"` : ''}>`;
}
function crThumbWork() {
  const t0 = performance.now();
  while (crThumbQ.length && performance.now() - t0 < 9) {
    const j = crThumbQ.shift(), el = document.getElementById(j.id); if (!el) continue;
    let url = crThumbCache.get(j.key);
    if (!url) { url = crMakeThumb(j.L, j.kind, j.expr); crThumbCache.set(j.key, url); if (crThumbCache.size > 700) [...crThumbCache.keys()].slice(0, 150).forEach(k => crThumbCache.delete(k)); }
    el.src = url;
  }
}
// ---------- the panel ----------
const swatch = (sel, c, a, v, extra = '') => `<button class="swc ${sel ? 'sel' : ''}" style="background:${hex(c)}" data-a="${a}" data-v="${v}" ${extra}></button>`;
const crChip = (sel, label, a, v) => `<button class="btn chip ${sel ? 'sel' : ''}" data-a="${a}" data-v="${v}">${label}</button>`;
const crOpt = (sel, a, v, img, label, lock = '') => `<button class="crOpt ${sel ? 'sel' : ''} ${lock ? 'locked' : ''}" ${lock ? 'disabled' : `data-a="${a}" data-v="${v}"`} title="${label.replace(/"/g, '')}" aria-pressed="${sel}">${img}<span class="ol">${label}</span>${sel ? '<span class="ck">✔</span>' : ''}${lock ? `<span class="lk">🔒</span><span class="lkt">${lock}</span>` : ''}</button>`;
const crSec = (label, html, cls = '') => `<section class="crs"><div class="crl">${label}</div><div class="crg ${cls}">${html}</div></section>`;
const ACC_VIEW = { chain: 'torso', choker: 'torso', earrings: 'head', browpierce: 'head', headphones: 'head', wristbands: 'hand', rings: 'hand', fingerless: 'hand', drivegloves: 'hand', wristtape: 'hand', wraps: 'hand', flipphone: 'hip', walletchain: 'hip', studbelt: 'hip', flannel: 'hip' };
function renderCreator() {
  const L = creatorLook, T = crThumb;
  let b = '';
  if (crTab === 'body') {
    b = crSec('Fighter', [['m', 'Male'], ['f', 'Female']].map(([k, n]) => crOpt(L.sex === k, 'cr', 'sex:' + k, T({ sex: k }, 'body'), n)).join(''), 'big')
      + crSec('Body type', Object.entries(BUILD_NAMES).map(([k, n]) => crOpt(L.build === k, 'cr', 'build:' + k, T({ build: k }, 'body'), k === 'curvy' ? (L.sex === 'f' ? 'Curvy' : 'Stocky') : n)).join(''), 'big')
      + crSec('Skin tone', SKIN_TONES.map(c => swatch(L.skin === c, c, 'cr', 'skin:' + c)).join('') + `<label class="pick" title="Any colour">🎨<input type="color" id="skinPick" value="${hex(L.skin)}"></label>`, 'sw');
  } else if (crTab === 'face') {
    b = crSec('Face shape', FACE_SHAPES.map((n, i) => crOpt((L.face || 0) === i, 'cr', 'face:' + i, T({ face: i }, 'head'), n)).join(''))
      + crSec('Nose', NOSE_SHAPES.map((n, i) => crOpt((L.nose || 0) === i, 'cr', 'nose:' + i, T({ nose: i }, 'head'), n)).join(''))
      + crSec('Eyes', EYE_SHAPES.map((n, i) => crOpt((L.eyes || 0) === i, 'cr', 'eyes:' + i, T({ eyes: i }, 'head'), n)).join(''))
      + crSec('Eyebrows', BROW_SHAPES.map((n, i) => crOpt((L.brows || 0) === i, 'cr', 'brows:' + i, T({ brows: i }, 'head'), n)).join(''))
      + crSec('Eye colour', EYE_COLORS.map(c => swatch(L.eyeCol === c, c, 'cr', 'eyeCol:' + c)).join(''), 'sw')
      + crSec('Marks', [['none', 'None'], ['freckles', 'Freckles'], ['beauty', 'Beauty mark'], ['scar', 'Scar']].map(([k, n]) => crOpt((L.mark || 'none') === k, 'cr', 'mark:' + k, T({ mark: k }, 'head'), n)).join(''))
      + crSec('Eyeliner', [['on', 'On', true], ['off', 'Off', false]].map(([k, n, v]) => crOpt((L.liner ?? L.sex === 'f') === v, 'cr', 'liner:' + k, T({ liner: v }, 'head'), n)).join(''));
  } else if (crTab === 'hair') {
    b = crSec('Haircut', Object.entries(HAIRCUTS).map(([k, n]) => crOpt(L.hair === k, 'cr', 'hair:' + k, T({ hair: k, headwear: L.headwear === 'headband' ? 'headband' : 'none' }, 'head'), n)).join(''))
      + crSec('Colour', HAIR_COLORS.map(([n, c]) => swatch(L.hairC === c, c, 'cr', 'hairC:' + c, `title="${n}"`)).join('') + `<label class="pick" title="Any colour">🎨<input type="color" id="hairPick" value="${hex(L.hairC)}"></label>`, 'sw')
      + crSec('Style', Object.entries(HAIR_MODES).map(([k, n]) => crOpt(L.hairMode === k, 'cr', 'hairMode:' + k, T({ hairMode: k, hairC2: L.hairMode === 'solid' && k !== 'solid' ? 0xfff4c4 : L.hairC2, headwear: 'none' }, 'head'), n)).join(''))
      + (L.hairMode !== 'solid' ? crSec('Second colour', HAIR_COLORS.map(([n, c]) => swatch(L.hairC2 === c, c, 'cr', 'hairC2:' + c, `title="${n}"`)).join(''), 'sw') : '');
  } else if (crTab === 'outfit') {
    const lockTag = (o) => condText(o.cond, o);
    let body = '';
    if (crSub === 'sets') {
      const on = o => ['top', 'jacket', 'bottom'].every(k => (L[k] || null) === (o.pieces[k] || null));
      const list = [...OUTFITS.filter(o => o.clique), ...OUTFITS.filter(o => !o.clique)];
      body = crSec('School cliques', list.filter(o => o.clique).map(o => crOpt(on(o), 'croutfit', o.id, T(o.pieces.hair ? { ...o.pieces, acc: o.pieces.acc.slice() } : { ...o.pieces, acc: o.pieces.acc.slice() }, 'body'), `${o.ico} ${o.name}`, outfitUnlocked(o) ? '' : lockTag(o))).join(''), 'big')
        + crSec('Outfits', list.filter(o => !o.clique).map(o => crOpt(on(o), 'croutfit', o.id, T({ jacket: null, shoes: null, ...o.pieces, acc: o.pieces.acc.slice() }, 'body'), `${o.ico} ${o.name}`, outfitUnlocked(o) ? '' : lockTag(o))).join(''), 'big');
    } else if (crSub === 'acc') {
      body = crSec('Extras (wear as many as you like)', Object.entries(ACCS).map(([id, d]) => { const ok = pieceUnlocked('acc', id), worn = (L.acc || []).includes(id);
        return crOpt(worn, 'cracc', id, T({ acc: [...new Set([...(L.acc || []), id])] }, ACC_VIEW[id] || 'torso'), `${d.ico} ${d.name}`, ok ? '' : `${BELTS[ACC_UNLOCK[id] ?? 8][0]} Belt`); }).join(''));
    } else {
      const slot = crSub, defs = CLOTH_SLOTS[slot][1], view = slot === 'bottom' ? 'legs' : slot === 'shoes' ? 'feet' : 'torso';
      const none = slot === 'jacket' || slot === 'shoes' ? crOpt(!L[slot], 'crpiece', slot + ':', T({ [slot]: null }, view), slot === 'shoes' ? 'Barefoot' : 'No jacket') : '';
      body = crSec(CLOTH_SLOTS[slot][0].replace(/^\S+\s/, ''), none + Object.entries(defs).map(([id, d]) => { const from = OUTFITS.find(o => o.pieces[slot] === id);
        return crOpt(L[slot] === id, 'crpiece', slot + ':' + id, T({ [slot]: id }, view), d.name, pieceUnlocked(slot, id) ? '' : from ? `${from.name}: ${condText(from.cond, from)}` : 'Locked'); }).join(''), slot === 'bottom' ? 'tall' : '');
    }
    b = `<div class="seg crSub">${CR_SUBS.map(([k, n]) => `<button class="btn ${crSub === k ? 'sel' : ''}" data-a="crsub" data-v="${k}">${n}</button>`).join('')}</div>` + body;
  } else if (crTab === 'head') {
    const hw = L.headwear === 'capf' || L.headwear === 'capb' ? 'cap' : L.headwear, Hh = { ...defaultHat(), ...(L.hat || {}) }, hat = hw === 'cap' || hw === 'beanie';
    const hatT = over => T({ hat: { ...Hh, ...over } }, 'head');
    b = crSec('Headwear', Object.entries(HEADWEAR).map(([k, n]) => crOpt(hw === k, 'cr', 'headwear:' + k, T({ headwear: k, hat: k === 'cap' || k === 'beanie' ? { ...Hh, style: HAT_STYLES[k][Hh.style] ? Hh.style : Object.keys(HAT_STYLES[k])[0] } : Hh }, 'head'), n)).join(''))
      + (hat ? crSec('Style', Object.entries(HAT_STYLES[hw]).map(([k, n]) => crOpt(Hh.style === k, 'cr', 'hat.style:' + k, hatT({ style: k }), n)).join(''))
        + (hw === 'cap' && Hh.style !== 'bucket' ? crSec('Worn', Object.entries(HAT_WEAR).map(([k, n]) => crOpt(Hh.wear === k, 'cr', 'hat.wear:' + k, hatT({ wear: k }), n)).join('')) : '')
        + crSec('Main colour', HAT_COLORS.map(cc => swatch(Hh.c1 === cc, cc, 'cr', 'hat.c1:' + cc)).join(''), 'sw')
        + crSec('Second colour', HAT_COLORS.map(cc => swatch(Hh.c2 === cc, cc, 'cr', 'hat.c2:' + cc)).join(''), 'sw')
        + crSec('Pattern', Object.entries(HAT_PATTERNS).map(([k, n]) => crOpt(Hh.pattern === k, 'cr', 'hat.pattern:' + k, hatT({ pattern: k }), n)).join(''))
        + crSec('Patch', Object.entries(HAT_PATCHES).map(([k, n]) => crOpt(Hh.patch === k, 'cr', 'hat.patch:' + k, hatT({ patch: k, wear: 'forward' }), n)).join('')) : '')
      + (hw === 'headband' ? `<p class="hint">Change the headband colour in Customize → 🎀 Headband.</p>` : '')
      + crSec('Eyewear', Object.entries(EYEWEAR).map(([k, n]) => crOpt((L.eyewear || 'none') === k, 'cr', 'eyewear:' + k, T({ eyewear: k }, 'head'), n)).join(''));
  } else {
    b = crSec('Personality', ARCH_KEYS.map(k => crOpt(L.arch === k, 'cr', 'arch:' + k, T({ arch: k }, 'head', 'neutral'), `${ARCH[k].ico} ${ARCH[k].name}`)).join(''))
      + `<p class="hint">Your personality sets your resting face, your taunts and how you celebrate.</p>`
      + crSec('Posture', Object.entries(POSTURES).map(([k, [n, ico]]) => crOpt((L.posture || 'auto') === k, 'cr', 'posture:' + k, T({ posture: k }, 'body'), `${ico} ${n}`)).join(''), 'big');
  }
  const tabName = (CR_TABS.find(t => t[0] === crTab) || CR_TABS[0])[2];
  $('custBox').innerHTML = `<div class="crHead"><h2>Create Your Fighter</h2><small>Tap a picture to try it on</small></div>
    <div class="tabs crTabs" role="tablist">${CR_TABS.map(([k, ico, l]) => `<button class="btn ${crTab === k ? 'sel' : ''}" role="tab" aria-selected="${crTab === k}" data-a="crtab" data-v="${k}"><span class="ti">${ico}</span><span class="tl">${l}</span><span class="ts">${{ head: 'Hats', persona: 'Vibe' }[k] || l}</span></button>`).join('')}</div>
    <div class="ctab crBody">${b}</div>
    <div class="crFoot"><button class="btn" data-a="crundo" ${crHist.length ? '' : 'disabled'} title="Undo (Ctrl+Z)">↶ Undo</button><button class="btn" data-a="crrandtab" title="Randomize only ${tabName}">🎲 ${tabName.split(' ')[0]} only</button><button class="btn" data-a="crrand">🎲 Randomize all</button>
      <button class="btn big" data-a="crdone">${creatorFirst ? 'Start ▶' : 'Done'}</button></div>`;
  for (const [id, key] of [['skinPick', 'skin'], ['hairPick', 'hairC']]) { const el = $(id); if (el) { el.onfocus = () => crRemember(); el.oninput = e => { creatorLook[key] = parseInt(e.target.value.slice(1), 16); refreshCreator(); }; el.onchange = () => renderCreator(); } }
  const vn = $('crViewName'); if (vn) vn.textContent = CR_VIEWS[crView].n;
}
function refreshCreator() { if (crPeng) setLook(crPeng, { ...playerLook(), ...creatorLook }); }
function crRemember() { crHist.push(JSON.stringify(creatorLook)); if (crHist.length > 60) crHist.shift(); }
const randInt = n => Math.floor(Math.random() * n);
// randomize just one tab
const CR_RAND = {
  body: L => { L.sex = pick(['m', 'f']); L.build = pick(Object.keys(BUILD_NAMES)); L.skin = pick(SKIN_TONES); },
  face: L => { L.face = randInt(FACE_SHAPES.length); L.nose = randInt(NOSE_SHAPES.length); L.eyes = randInt(EYE_SHAPES.length); L.brows = randInt(BROW_SHAPES.length); L.eyeCol = pick(EYE_COLORS); L.mark = pick(['none', 'none', 'freckles', 'beauty', 'scar']); L.liner = Math.random() < (L.sex === 'f' ? .7 : .2); },
  hair: L => { L.hair = pick(Object.keys(HAIRCUTS)); L.hairC = pick(Math.random() < .6 ? HAIR_COLORS.slice(0, 9) : HAIR_COLORS)[1]; L.hairMode = pick(['solid', 'solid', 'solid', 'twotone', 'frosted', 'dyed']); L.hairC2 = pick(HAIR_COLORS)[1]; },
  outfit: L => { const o = pick(OUTFITS.filter(outfitUnlocked)); for (const k of ['top', 'jacket', 'bottom', 'shoes']) L[k] = k in o.pieces ? o.pieces[k] : null; L.acc = o.pieces.acc.slice();
    for (const k of ['top', 'jacket', 'bottom', 'shoes']) if (Math.random() < .3) { const own = Object.keys(CLOTH_SLOTS[k][1]).filter(id => pieceUnlocked(k, id)); if (own.length) L[k] = pick(own); } },
  head: L => { L.headwear = pick(['headband', 'none', 'beanie', 'cap', 'cap', 'bandana']); L.hat = randomHat(L.headwear === 'cap' ? 'cap' : 'beanie'); L.eyewear = pick(['none', 'none', ...Object.keys(EYEWEAR).filter(k => k !== 'none')]); },
  persona: L => { L.arch = pick(ARCH_KEYS); L.posture = pick(['auto', 'auto', ...Object.keys(POSTURES)]); },
};
function crReact(k, raw) {
  SND.play('hover');
  if (k === 'arch') { crPeng.arch = raw; pAct(crPeng, ARCH[raw].landed); FVOICE.say(crPeng, 'taunt', true); }
  else if (k === 'posture') { crPeng.act = null; }
  else pAct(crPeng, k === 'build' || k === 'sex' || k === 'outfit' ? 'bounce' : 'nod');
  if (k === 'hair' || k === 'hairC') setFace(crPeng, 'smug', 1.2);
}
function creatorAction(a, v) {
  if (!crOpen && /^cr/.test(a) && a !== 'creator') return false;
  const L = creatorLook;
  if (a === 'crtab') { crTab = v; renderCreator(); crLayout(); return true; }
  if (a === 'crsub') { crSub = v; renderCreator(); return true; }
  if (a === 'crturn') { const to = (crView + (+v) + CR_VIEWS.length) % CR_VIEWS.length; crTurn = { from: crView, to, t: 0 }; crView = to; renderCreator(); SND.play('swoosh', .12); return true; }
  if (a === 'cr') {
    crRemember();
    const i = v.indexOf(':'), k = v.slice(0, i), raw = v.slice(i + 1);
    if (k.startsWith('hat.')) { const sub = k.slice(4); L.hat = { ...defaultHat(), ...(L.hat || {}), [sub]: sub === 'c1' || sub === 'c2' ? +raw : raw }; }
    else if (k === 'liner') L.liner = raw === 'on';
    else L[k] = ['skin', 'hairC', 'hairC2', 'eyeCol', 'face', 'nose', 'eyes', 'brows'].includes(k) ? +raw : raw;
    if (k === 'headwear' && (raw === 'cap' || raw === 'beanie')) { const H0 = { ...defaultHat(), ...(L.hat || {}) }; if (!HAT_STYLES[raw][H0.style]) H0.style = Object.keys(HAT_STYLES[raw])[0]; L.hat = H0; }
    if (k === 'hairMode' && raw !== 'solid' && L.hairC2 === undefined) L.hairC2 = 0xfff4c4;
    refreshCreator(); renderCreator(); crReact(k, raw);
    return true;
  }
  if (a === 'crpiece') { const [slot, id] = v.split(':'); if (id && !pieceUnlocked(slot, id)) return true; crRemember(); L[slot] = id || null; refreshCreator(); renderCreator(); crReact('outfit'); return true; }
  if (a === 'cracc') { if (!pieceUnlocked('acc', v)) return true; crRemember(); const s = new Set(L.acc || []); s.has(v) ? s.delete(v) : s.add(v); L.acc = [...s]; refreshCreator(); renderCreator(); crReact('acc'); return true; }
  if (a === 'croutfit') { const o = OUTFITS.find(x => x.id === v); if (!o || !outfitUnlocked(o)) return true; crRemember(); wearOutfit(L, o); refreshCreator(); renderCreator(); pAct(crPeng, 'spinpose'); SND.play('hover'); return true; }
  if (a === 'crundo') { if (!crHist.length) return true; creatorLook = JSON.parse(crHist.pop()); refreshCreator(); renderCreator(); pAct(crPeng, 'nod'); SND.play('swoosh', .1); return true; }
  if (a === 'crrandtab') { crRemember(); CR_RAND[crTab](L); refreshCreator(); renderCreator(); pAct(crPeng, 'bounce'); setFace(crPeng, 'happy', 1.2); SND.play('whoosh'); return true; }
  if (a === 'crrand') { crRemember(); creatorLook = randomLook(); refreshCreator(); renderCreator(); pAct(crPeng, 'spinpose'); setFace(crPeng, 'happy', 1.5); SND.play('whoosh'); return true; }
  if (a === 'crdone') {
    S.look = cloneLook(creatorLook); save(); unlockAch('dress');
    crClose(); setLook(playerPeng, playerLook());
    $('custOv').classList.remove('creator'); oppPeng.g.visible = oppPeng.blob.visible = true; camReset(.5);
    SND.play('slam');
    if (creatorFirst && !S.clan) openClanSelect(); else if (creatorFirst) goMenu(); else openCustom();
    return true;
  }
  return false;
}
addEventListener('keydown', e => { if (crOpen && (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !/input|textarea/i.test((e.target && e.target.tagName) || '')) { e.preventDefault(); creatorAction('crundo'); } });

// ---------- customize: outfits, clothes, accessories, headband colour, victory pose ----------
let custTab = 'outfits';
function openCustom() {
  showScreen('custOv'); $('custOv').classList.remove('creator');
  renderCustom();
  playerPeng.showcase = true; playerPeng.baseX = innerWidth > 720 ? -1 : 0; playerPeng.offX = 0; oppPeng.g.visible = oppPeng.blob.visible = false; camTo(V(0, 1.6, 5.2), V(-.2, 1.1, 0), .5);
}
function custLook() { return S.look || (S.look = ensureLook()); }
function renderCustom() {
  const L = custLook();
  const tabs = [['outfits', '🔥 Outfits'], ...Object.entries(CLOTH_SLOTS).map(([k, [l]]) => [k, l]), ['acc', '⛓️ Extras'], ['band', '🎀 Headband'], ['stance', '🧍 Stance'], ['celeb', '🎉 Victory']];
  const lockTag = t => `<span class="lk">🔒</span><span class="lkt">${t}</span>`;
  let body = '';
  if (custTab === 'outfits') {
    body = `<div class="ogrid">${OUTFITS.map(o => { const ok = outfitUnlocked(o), on = ['top', 'jacket', 'bottom'].every(k => (L[k] || null) === (o.pieces[k] || null));
      return `<button class="it oc ${on ? 'sel' : ''} ${ok ? '' : 'locked'}" style="--rc:${RARE_COL[o.r]}" ${ok ? `data-a="outfit" data-v="${o.id}"` : 'disabled'}><span class="ic">${o.ico}</span>${o.name}<span class="rr">${RARITY[o.r].name}</span>${ok ? '' : lockTag(condText(o.cond, o))}</button>`; }).join('')}</div>`;
  } else if (CLOTH_SLOTS[custTab]) {
    const slot = custTab, defs = CLOTH_SLOTS[slot][1], opts = Object.entries(defs).map(([id, d]) => {
      const from = OUTFITS.find(o => o.pieces[slot] === id);
      return { id, name: d.name, ok: pieceUnlocked(slot, id), lock: from ? `${from.name}: ${condText(from.cond, from)}` : '' };
    });
    const none = slot === 'jacket' || slot === 'shoes' ? `<button class="it ${!L[slot] ? 'sel' : ''}" data-a="piece" data-v="${slot}:"><span class="ic">🚫</span>${slot === 'shoes' ? 'Barefoot' : 'None'}</button>` : '';
    body = `<div class="sw">${none}${opts.map(o => `<button class="it wide ${L[slot] === o.id ? 'sel' : ''} ${o.ok ? '' : 'locked'}" ${o.ok ? `data-a="piece" data-v="${slot}:${o.id}"` : 'disabled'}>${o.name}${o.ok ? '' : lockTag(o.lock)}</button>`).join('')}</div>`;
  } else if (custTab === 'acc') {
    body = `<p class="hint">Wear as many as you like.</p><div class="sw">${Object.entries(ACCS).map(([id, d]) => { const ok = pieceUnlocked('acc', id), on = (L.acc || []).includes(id);
      return `<button class="it ${on ? 'sel' : ''} ${ok ? '' : 'locked'}" ${ok ? `data-a="acc" data-v="${id}"` : 'disabled'}><span class="ic">${d.ico}</span>${d.name}${ok ? '' : lockTag(`${BELTS[ACC_UNLOCK[id] ?? 8][0]} Belt`)}</button>`; }).join('')}</div>`;
  } else if (custTab === 'stance') {
    body = `<p class="hint">Your idle stance while picking cards. Rank up to unlock more.</p><div class="sw">${Object.entries(STANCES).map(([id, s]) => { const ok = stanceOK(id);
      return `<button class="it wide ${(S.cust.stance || 'basic') === id ? 'sel' : ''} ${ok ? '' : 'locked'}" ${ok ? `data-a="stance" data-v="${id}"` : 'disabled'}><span class="ic">${s.ico}</span>${s.name}${ok ? '' : lockTag(stanceText(id))}</button>`; }).join('')}</div>`;
  } else if (custTab === 'band') {
    body = `<p class="hint">The headband shows when your headwear is set to Headband (✂️ Edit fighter → Head).</p><div class="sw">${BAND_COLORS.map(b => { const ok = unlocked(b);
      return `<div style="text-align:center"><button class="swc ${S.cust.band === b.id ? 'sel' : ''} ${ok ? '' : 'locked'}" style="background:${hex(b.c)}" ${ok ? `data-a="band" data-v="${b.id}"` : 'disabled'} title="${b.name}">${ok ? '' : '<span class="lk">🔒</span>'}</button><div class="lkt">${ok ? b.name : lockText(b)}</div></div>`; }).join('')}</div>`;
  } else {
    body = `<div class="sw"><button class="it ${S.cust.celebrate === 'random' ? 'sel' : ''}" data-a="celeb" data-v="random"><span class="ic">🎲</span>Random</button>${CELEBS.map(c => { const ok = condOK(c.cond);
      return `<button class="it ${S.cust.celebrate === c.id ? 'sel' : ''} ${ok ? '' : 'locked'}" ${ok ? `data-a="celeb" data-v="${c.id}"` : 'disabled'}><span class="ic">${c.ico}</span>${c.name}${ok ? '' : lockTag(condText(c.cond))}</button>`; }).join('')}</div>
      <div class="row"><button class="btn" data-a="celeb" data-v="${S.cust.celebrate}">▶ Preview</button></div>`;
  }
  $('custBox').innerHTML = `<h2>Customize</h2><div class="row" style="margin:0 0 8px"><button class="btn" data-a="creator">✂️ Edit fighter (body, face, hair)</button></div>
    <div class="tabs">${tabs.map(([k, l]) => `<button class="btn ${custTab === k ? 'sel' : ''}" data-a="ctab" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="ctab">${body}</div><p class="hint">🔒 Locked items show how to unlock them.</p><button class="btn big" data-a="menu">Done</button>`;
}
function wearChanged(emote) { save(); setLook(playerPeng, playerLook()); unlockAch('dress'); if (emote) pAct(playerPeng, emote); renderCustom(); }
function custAction(a, v) {
  const L = custLook();
  if (a === 'creator') { openCreator(false); return true; }
  if (a === 'ctab') { custTab = v; renderCustom(); return true; }
  if (a === 'piece') { const [slot, id] = v.split(':'); if (!id || pieceUnlocked(slot, id)) L[slot] = id || null; wearChanged('bounce'); return true; }
  if (a === 'stance') { if (stanceOK(v)) S.cust.stance = v; save(); setLook(playerPeng, playerLook()); playerPeng.stancePreview = 4; renderCustom(); return true; }
  if (a === 'acc') { const s = new Set(L.acc || []); s.has(v) ? s.delete(v) : s.add(v); L.acc = [...s]; wearChanged('nod'); return true; }
  if (a === 'outfit') { const o = OUTFITS.find(x => x.id === v); if (o && outfitUnlocked(o)) wearOutfit(L, o); wearChanged('spinpose'); return true; }
  return false;
}
