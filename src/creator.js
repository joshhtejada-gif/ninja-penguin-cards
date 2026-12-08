
// ---------- character creator and the customize screen (outfits, pieces, accessories) ----------
const LOOK_KEYS = ['sex', 'build', 'skin', 'face', 'eyes', 'brows', 'mark', 'eyeCol', 'hair', 'hairC', 'hairMode', 'hairC2', 'headwear', 'eyewear', 'top', 'jacket', 'bottom', 'shoes', 'acc'];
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
  delete L.band; delete L.glow; delete L.aura; delete L.ghost; delete L.beard;
  return L;
}
let crTab = 'body', creatorFirst = false, creatorLook = null;
function openCreator(first) {
  creatorFirst = !!first; creatorLook = { ...ensureLook() }; creatorLook.acc = (creatorLook.acc || []).slice();
  state = 'menu'; showScreen('custOv'); $('custOv').classList.add('creator');
  playerPeng.showcase = false; playerPeng.rotY = .25; playerPeng.baseX = 0; playerPeng.offX = 0; oppPeng.g.visible = oppPeng.blob.visible = false;
  crTab = 'body'; renderCreator(); creatorCam();
}
function creatorCam() {
  const x = playerPeng.baseX + playerPeng.offX, face = crTab === 'face' || crTab === 'hair' || crTab === 'head';
  const narrow = innerWidth < 640;
  if (face) camTo(V(x + (narrow ? 0 : .32), narrow ? 2.0 : 1.95, 1.75), V(x + (narrow ? 0 : .28), narrow ? 1.55 : 1.8, 0), .5);
  else camTo(V(x + (narrow ? 0 : .95), narrow ? 2.2 : 1.55, 4.1), V(x + (narrow ? 0 : .8), narrow ? .55 : 1.05, 0), .5);
}
const swatch = (sel, c, a, v, extra = '') => `<button class="swc ${sel ? 'sel' : ''}" style="background:${hex(c)}" data-a="${a}" data-v="${v}" ${extra}></button>`;
const crChip = (sel, label, a, v) => `<button class="btn chip ${sel ? 'sel' : ''}" data-a="${a}" data-v="${v}">${label}</button>`;
function renderCreator() {
  const L = creatorLook, tabs = [['body', '🧍 Body'], ['face', '🙂 Face'], ['hair', '💇 Hair'], ['head', '🧢 Head & eyes']];
  const row = (label, html) => `<div class="crow"><div class="crl">${label}</div><div class="sw">${html}</div></div>`;
  let b = '';
  if (crTab === 'body') {
    b = row('Fighter', crChip(L.sex === 'm', '♂ Male', 'cr', 'sex:m') + crChip(L.sex === 'f', '♀ Female', 'cr', 'sex:f'))
      + row('Body type', Object.entries(BUILD_NAMES).map(([k, n]) => crChip(L.build === k, k === 'curvy' ? (L.sex === 'f' ? 'Curvy' : 'Stocky') : n, 'cr', 'build:' + k)).join(''))
      + row('Personality', ARCH_KEYS.map(k => crChip(L.arch === k, ARCH[k].ico + ' ' + ARCH[k].name, 'cr', 'arch:' + k)).join(''))
      + row('Skin tone', SKIN_TONES.map(c => swatch(L.skin === c, c, 'cr', 'skin:' + c)).join('') + `<label class="pick">🎨<input type="color" id="skinPick" value="${hex(L.skin)}"></label>`);
  } else if (crTab === 'face') {
    b = row('Face shape', ['Oval', 'Square', 'Long'].map((n, i) => crChip(L.face === i, n, 'cr', 'face:' + i)).join(''))
      + row('Eyes', ['Classic', 'Round', 'Narrow'].map((n, i) => crChip(L.eyes === i, n, 'cr', 'eyes:' + i)).join(''))
      + row('Eyebrows', ['Straight', 'Arched', 'Thick'].map((n, i) => crChip(L.brows === i, n, 'cr', 'brows:' + i)).join(''))
      + row('Eye colour', EYE_COLORS.map(c => swatch(L.eyeCol === c, c, 'cr', 'eyeCol:' + c)).join(''))
      + row('Marks', [['none', 'None'], ['freckles', 'Freckles'], ['beauty', 'Beauty mark'], ['scar', 'Scar']].map(([k, n]) => crChip(L.mark === k, n, 'cr', 'mark:' + k)).join(''))
      + row('Eyeliner', crChip((L.liner ?? L.sex === 'f') === true, 'On', 'cr', 'liner:on') + crChip((L.liner ?? L.sex === 'f') === false, 'Off', 'cr', 'liner:off'));
  } else if (crTab === 'hair') {
    b = row('Haircut', `<div class="hgrid">${Object.entries(HAIRCUTS).map(([k, n]) => crChip(L.hair === k, n, 'cr', 'hair:' + k)).join('')}</div>`)
      + row('Colour', HAIR_COLORS.map(([n, c]) => swatch(L.hairC === c, c, 'cr', 'hairC:' + c, `title="${n}"`)).join('') + `<label class="pick">🎨<input type="color" id="hairPick" value="${hex(L.hairC)}"></label>`)
      + row('Style', Object.entries(HAIR_MODES).map(([k, n]) => crChip(L.hairMode === k, n, 'cr', 'hairMode:' + k)).join(''))
      + (L.hairMode !== 'solid' ? row('Second colour', HAIR_COLORS.map(([n, c]) => swatch(L.hairC2 === c, c, 'cr', 'hairC2:' + c, `title="${n}"`)).join('')) : '');
  } else {
    const hw = L.headwear === 'capf' || L.headwear === 'capb' ? 'cap' : L.headwear, Hh = { ...defaultHat(), ...(L.hat || {}) }, hat = hw === 'cap' || hw === 'beanie';
    b = row('Headwear', Object.entries(HEADWEAR).map(([k, n]) => crChip(hw === k, n, 'cr', 'headwear:' + k)).join(''))
      + (hat ? row('Style', Object.entries(HAT_STYLES[hw]).map(([k, n]) => crChip(Hh.style === k, n, 'cr', 'hat.style:' + k)).join(''))
        + (hw === 'cap' && Hh.style !== 'bucket' ? row('Worn', Object.entries(HAT_WEAR).map(([k, n]) => crChip(Hh.wear === k, n, 'cr', 'hat.wear:' + k)).join('')) : '')
        + row('Main colour', HAT_COLORS.map(cc => swatch(Hh.c1 === cc, cc, 'cr', 'hat.c1:' + cc)).join(''))
        + row('Second colour', HAT_COLORS.map(cc => swatch(Hh.c2 === cc, cc, 'cr', 'hat.c2:' + cc)).join(''))
        + row('Pattern', Object.entries(HAT_PATTERNS).map(([k, n]) => crChip(Hh.pattern === k, n, 'cr', 'hat.pattern:' + k)).join(''))
        + row('Patch', Object.entries(HAT_PATCHES).map(([k, n]) => crChip(Hh.patch === k, n, 'cr', 'hat.patch:' + k)).join('')) : '')
      + row('Eyewear', Object.entries(EYEWEAR).map(([k, n]) => crChip(L.eyewear === k, n, 'cr', 'eyewear:' + k)).join(''));
  }
  $('custBox').innerHTML = `<h2>Create Your Fighter</h2>
    <div class="tabs">${tabs.map(([k, l]) => `<button class="btn ${crTab === k ? 'sel' : ''}" data-a="crtab" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="ctab">${b}</div>
    <div class="row"><button class="btn" data-a="crrand">🎲 Randomize</button><button class="btn big" data-a="crdone">${creatorFirst ? 'Start ▶' : 'Done'}</button></div>`;
  for (const [id, key] of [['skinPick', 'skin'], ['hairPick', 'hairC']]) { const el = $(id); if (el) { el.oninput = e => { L[key] = parseInt(e.target.value.slice(1), 16); refreshCreator(); }; el.onchange = () => renderCreator(); } }
}
function refreshCreator() { setLook(playerPeng, { ...playerLook(), ...creatorLook }); }
function creatorAction(a, v) {
  const L = creatorLook;
  if (a === 'crtab') { crTab = v; renderCreator(); creatorCam(); return true; }
  if (a === 'cr') {
    const i = v.indexOf(':'), k = v.slice(0, i), raw = v.slice(i + 1);
    if (k.startsWith('hat.')) { const sub = k.slice(4); L.hat = { ...defaultHat(), ...(L.hat || {}), [sub]: sub === 'c1' || sub === 'c2' ? +raw : raw }; }
    else if (k === 'liner') L.liner = raw === 'on';
    else L[k] = ['skin', 'hairC', 'hairC2', 'eyeCol', 'face', 'eyes', 'brows'].includes(k) ? +raw : raw;
    if (k === 'headwear' && (raw === 'cap' || raw === 'beanie')) { const H0 = { ...defaultHat(), ...(L.hat || {}) }; if (!HAT_STYLES[raw][H0.style]) H0.style = Object.keys(HAT_STYLES[raw])[0]; L.hat = H0; }
    refreshCreator(); renderCreator(); SND.play('hover');
    if (k === 'arch') { playerPeng.arch = raw; pAct(playerPeng, ARCH[raw].landed); FVOICE.say(playerPeng, 'taunt', true); }
    else pAct(playerPeng, k === 'build' || k === 'sex' ? 'bounce' : 'nod');
    if (k === 'hair' || k === 'hairC') setFace(playerPeng, 'smug', 1.2);
    return true;
  }
  if (a === 'crrand') { creatorLook = randomLook(); refreshCreator(); renderCreator(); pAct(playerPeng, 'spinpose'); setFace(playerPeng, 'happy', 1.5); SND.play('whoosh'); return true; }
  if (a === 'crdone') {
    S.look = creatorLook; save(); unlockAch('dress');
    $('custOv').classList.remove('creator'); oppPeng.g.visible = oppPeng.blob.visible = true; camReset(.5);
    SND.play('slam');
    if (creatorFirst && !S.clan) openClanSelect(); else if (creatorFirst) goMenu(); else openCustom();
    return true;
  }
  return false;
}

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
