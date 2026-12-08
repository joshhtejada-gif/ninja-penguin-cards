
// ---------- opponents ----------
const OPP_BANDS = [0x3b7bd8, 0x2fbf71, 0xf2c12e, 0x9b59b6, 0xff7f50, 0x16a3a3, 0xe84393];
const oppW = b => { const t = b / 8; return [62 - 30 * t, 27, 9 + 9 * t, 2 + 9 * t, 4 * t]; };
function makeOpp(base = S.belt) {
  const b = clamp(base + Math.floor(Math.random() * 3) - 1, 0, 8);
  const tier = b <= 2 ? 0 : b <= 5 ? 1 : 2;
  const dj = pick(['fire', 'water', 'snow', 'classic']), look = randomFighter(dj); look.stance = randomStance(b);
  return { name: pick(DOJO_STYLE[dj].names), dojoStyle: dj, belt: b, tier, look, hasFlip: tier === 2, flipUsed: false,
    power: [.03, .03, .03, .06, .06, .06, .09, .09, .09][b], w: oppW(b) };
}
function bossOpp(B) {
  if (B === SENSEI) return { name: B.name, belt: 8, tier: 3, look: B.look, hasFlip: true, flipUsed: false, power: .2, w: [20, 26, 26, 18, 10], sensei: true };
  if (B.master) return { name: B.name, belt: 8, tier: 3, look: B.look, hasFlip: true, flipUsed: false, power: .16, w: [24, 26, 26, 16, 8] };
  if (B.rival) return { name: B.name, belt: 5 + B.belt, tier: 2, look: B.look, hasFlip: true, flipUsed: false, power: .12, w: oppW(6 + B.belt) };
  return { name: B.name, belt: Math.min(8, B.belt + 1), tier: B.belt <= 3 ? 1 : 2, look: B.look, hasFlip: B.belt >= 4, flipUsed: false,
    power: .1, w: oppW(Math.min(8, B.belt + 2)) };
}
function applyOpp() { setLook(oppPeng, opp.look); setBelt(oppPeng, opp.belt); }

// ---------- game state ----------
let state = 'menu', hand = [], oppHand = [], selIdx = 2, playerHist = [];
let playerColl = [], oppColl = [], oppStreak = 0, pickLeft = PICK_TIME, BF = null;
let flipUsed = false, flipArmed = false, now = 0, sched = [], restartAt = 0, paused = false;
let opp = makeOpp(), nextOpp = opp;
let matchKind = 'normal', boss = null, round = 0, pile = [], usedPile = [];
const newEff = () => ({ low: false, pMod: 0, oMod: 0, blockP: null, blockO: null, change: null });
let comboEl = null, comboN = 0, comboFired = null, comboBonus = false, revealOne = false;
const CHAINS = { fire: 'INFERNO CHAIN', water: 'RIPTIDE CHAIN', snow: 'FROST CHAIN' };
function doCombo(el) { // 3 wins in a row with the same element
  gradeFlash(.55, .45, ELHEX[el]); slam(CHAINS[el], hex(ELHEX[el])); SND.play('slam'); camShake(.4);
  setTimeout(() => announce('COMBO!', hex(ELHEX[el]), 'Next card +3 · peek at one enemy card'), 500);
  MS.combos = (MS.combos || 0) + 1; comboBonus = true;
  performAttack({ card: { el, m: Math.floor(Math.random() * 5), r: 1, num: 8 }, el, num: 8, from: playerPeng, to: oppPeng });
}
let eff = newEff(), effNext = newEff(), trick = null, lastPlayed = null, stormMod = 0, ev = null, phantomT = 3, pStreak = 0, lostRounds = 0;
function roundEmote(w, l) {
  if (w.act || w.down) return;
  pAct(w, pick(['fistpump', 'hop', 'bow', 'nod'])); setFace(w, 'smug', 1.6);
  if (l === playerPeng && oppNear()) setFace(l, 'angry', 2);
}
applyOpp();
const schedule = (delay, fn) => sched.push({ t: now + delay, fn });

// a set is 3 cards of one element in 3 different colours, or one fire, one water and one snow card in 3 different colours
const distinctR = (coll, el) => new Set(coll.filter(k => k.el === el).map(k => k.c)).size;
function setProgress(coll) { // 0-3: how much of the best possible set is already there
  let best = 0;
  for (const el of ELEMENTS) best = Math.max(best, Math.min(3, distinctR(coll, el)));
  const by = ELEMENTS.map(el => [...new Set(coll.filter(k => k.el === el).map(k => k.c))]);
  const mix = (used, i) => { if (i === 3) return 0; let b = mix(used, i + 1); for (const c of by[i]) if (!used.includes(c)) b = Math.max(b, 1 + mix([...used, c], i + 1)); return b; };
  return Math.max(best, mix([], 0));
}
const hasSet = coll => setProgress(coll) >= 3;
const isBossFight = () => matchKind !== 'normal';
const oppNear = () => isBossFight() ? oppColl.length >= BOSS_WINS - 1 : setProgress(oppColl) >= 2;
const meNear = () => isBossFight() ? playerColl.length >= BOSS_WINS - 1 : setProgress(playerColl) >= 2;
const isClose = () => oppNear() || meNear() || (isBossFight() ? playerColl.length + oppColl.length >= 5 : playerColl.length + oppColl.length >= 6);

// effective element and number of a card this round, after power effects
const DOJO_EL = { fire: 'fire', water: 'water', snow: 'snow' };
function dojoBonus(el) { return dojoId === 'sensei' ? (eff.bonusEl === el ? 2 : 0) : DOJO_EL[dojoId] === el ? 1 : 0; }
function effCard(c, side) {
  let el = c.el;
  if (eff.change && el === eff.change[0]) el = eff.change[1];
  return { el, num: c.num + (side === 'p' ? eff.pMod - (c.soaked ? 2 : 0) : eff.oMod) + dojoBonus(el) };
}
// +1 player wins, -1 opponent wins, 0 tie
function duel(pc, oc, flip) {
  const a = effCard(pc, 'p'), b = effCard(oc, 'o');
  if (a.el === b.el) { if (a.num === b.num) return 0; return (a.num > b.num) !== eff.low ? 1 : -1; }
  return (flip ? BEATS[b.el] === a.el : BEATS[a.el] === b.el) ? 1 : -1;
}
let canPlay = o => !!o && !o.frozen && o.card.el !== eff.blockP;

// ---------- AI ----------
function aiPick(playerCard) {
  let idxs = oppHand.map((o, i) => i).filter(i => oppHand[i].card.el !== eff.blockO);
  if (!idxs.length) idxs = oppHand.map((o, i) => i);
  const randomChoice = { i: pick(idxs), flip: false };
  if (opp.tier === 0 && Math.random() < .8) return randomChoice;
  if (opp.tier === 1 && Math.random() < .2) return randomChoice;
  // what will the player play? history for everyone; top tiers also read the player's hand and set needs
  const hist = { fire: 1, snow: 1, water: 1 };
  playerHist.forEach(e => { if (hist[e] !== undefined) hist[e] += 1; });
  playerHist.slice(-2).forEach(e => hist[e] += 1);
  const needs = c => { if (isBossFight()) return playerColl.length >= BOSS_WINS - 1 ? 3 : .3; const before = setProgress(playerColl), after = setProgress([...playerColl, c]); return after >= 3 ? 3 : after > before ? .6 : 0; };
  let scen;
  if (opp.sensei && playerCard && Math.random() < .25) scen = [{ c: playerCard, w: 1 }];
  else if (opp.tier >= 2) {
    const hp = hand.filter(canPlay).map(o => o.card);
    scen = hp.map(c => ({ c, w: hist[c.el] + needs(c) * (opp.tier >= 3 ? 1.5 : 1) }));
  } else scen = ELEMENTS.map(e => ({ c: { el: e, num: 5, r: 1 }, w: hist[e], vague: true }));
  if (!scen.length) scen = ELEMENTS.map(e => ({ c: { el: e, num: 5, r: 1 }, w: 1, vague: true }));
  const tot = scen.reduce((s, x) => s + x.w, 0);
  scen.forEach(x => x.w /= tot);
  const close = isClose();
  const powerValue = c => {
    if (!c.p) return 0;
    if (c.p === 'discard') {
      const byC = /^\d$/.test(c.pa), m = playerColl.filter(k => byC ? k.c === +c.pa : k.el === c.pa);
      return m.length ? (meNear() ? 1.2 : .6) : .05;
    }
    if (c.p === 'block') return hand.filter(o => o.card.el === c.pa).length * .2;
    return c.p === 'low' ? .3 : c.p === 'minus' ? .4 : .3;
  };
  const score = (c, flip) => {
    let win = 0, lose = 0;
    for (const s of scen) {
      let r;
      if (s.vague) {
        const a = effCard(s.c, 'p'), b = effCard(c, 'o');
        if (a.el === b.el) { const pw = clamp(.5 + (b.num - a.num) / 8 * (eff.low ? -1 : 1), 0, 1); win += s.w * pw; lose += s.w * (1 - pw); continue; }
        r = duel(s.c, c, flip);
      } else r = duel(s.c, c, flip);
      if (r < 0) win += s.w;
      else if (r > 0) lose += s.w * (1 + (opp.tier >= 2 ? needs(s.c) : 0)); // stopping the player's set matters a lot
    }
    let setBonus;
    if (isBossFight()) setBonus = oppColl.length >= BOSS_WINS - 1 ? 2 : .3;
    else { const before = setProgress(oppColl), after = setProgress([...oppColl, c]); setBonus = after >= 3 ? 2 : after > before ? .6 : .1; }
    let s = win * (1 + setBonus + (opp.tier >= 1 ? powerValue(c) : 0)) - .6 * lose;
    if (opp.tier >= 2) s += close ? .05 * c.r : -.1 * c.r; // save rare cards for close rounds
    if (opp.tier >= 3 && c.p && win < .55) s -= .25; // Sensei doesn't waste power cards
    return s;
  };
  const best = flip => idxs.reduce((b, i) => { const s = score(oppHand[i].card, flip); return s > b.s ? { i, s, flip } : b; }, { i: idxs[0], s: -Infinity, flip });
  let choice = best(false);
  if (opp.hasFlip && !opp.flipUsed && (close || opp.tier >= 3)) {
    const f = best(true);
    if (f.s > choice.s + (opp.tier >= 3 ? .25 : .35)) choice = f;
  }
  return choice;
}

// ---------- layout ----------
const msgEl = document.getElementById('msg');
const bottomEl = document.getElementById('bottom');
const hudEl = document.getElementById('hud');
const evOv = document.getElementById('evOv');
let L = {}, lastHud = 0;
function layout() {
  const h = innerHeight;
  const visH = 2 * D * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), visW = visH * camera.aspect;
  const ppu = h / visH;
  const hudPx = hudEl.getBoundingClientRect().bottom + 6;
  const fixedPx = 12 + 60 + 64 + hudPx + 8;
  const s = Math.max(.25, Math.min(1, (visW * .94) / 5.48, (visH - fixedPx / ppu) / 4.2));
  const os = .5 * s, bs = 1.15 * s;
  const handY = -visH / 2 + 12 / ppu + .7 * s;
  const handTop = handY + .7 * s + .22 * s;
  const battleY = handTop + 60 / ppu + .7 * bs;
  const oppY = visH / 2 - hudPx / ppu - .7 * os - .05;
  L = { visH, visW, s, os, bs, handY, battleY, oppY, bx: .7 * bs };
  const pp = deckPiles.p, po = deckPiles.o, room = visW / 2 - 3.3 * s;
  L.pileRoom = room > .1; pp.position.set(visW / 2 - .75 * s, handY - .05 * s, -D); pp.scale.setScalar(s * .85); pp.rotation.z = .12;
  po.position.set(-visW / 2 + .6 * os + .15, oppY, -D); po.scale.setScalar(os * .9); po.rotation.z = -.1;
  bottomEl.style.bottom = ((handTop + visH / 2) * ppu) + 'px';
  msgEl.style.bottom = ((battleY + .7 * bs + visH / 2) * ppu + 4) + 'px';
  const visW8 = 2 * 8.3 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
  const px = Math.min(2.7, visW8 * .36);
  playerPeng.baseX = -px;
  oppPeng.baseX = px;
  lastHud = hudPx;
  layoutHand(); layoutOpp();
}
function resize() { resizeRender(); layout(); }
function layoutHand() {
  hand.forEach((o, i) => {
    const sel = i === selIdx && state === 'pick';
    const n = hand.length, fit = n > 5 ? Math.min(1, (L.visW * .95 / L.s) / (n * 1.12)) : 1, sp = 1.12 * L.s * fit;
    o.pos.set((i - (n - 1) / 2) * sp, L.handY - (1 - fit) * .3 * L.s + (sel ? .22 * L.s : 0), -D);
    o.scale = L.s * fit * (sel ? 1.08 : 1);
    o.lit = sel && canPlay(o);
  });
}
function layoutOpp() {
  oppHand.forEach((o, i) => {
    o.pos.set((i - (oppHand.length - 1) / 2) * 1.1 * L.os, L.oppY, -D);
    o.scale = L.os;
  });
}
function refreshCardStatus() {
  hand.forEach(o => {
    setOverlay(o, o.frozen ? 'frozen' : o.snowed ? 'snowed' : o.card.el === eff.blockP ? 'blocked' : null);
    const ch = eff.change && o.card.el === eff.change[0];
    const mod = effCard(o.card, 'p').num - o.card.num;
    setBadge(o, ch ? 'el:' + eff.change[1] : mod ? (mod > 0 ? '+' : '-') + Math.abs(mod) : null);
  });
}

// ---------- dealing ----------
const elCount = arr => { const c = { fire: 0, snow: 0, water: 0 }; arr.forEach(o => c[o.card.el]++); return c; };
function drawPlayerCard() {
  const cnt = elCount(hand);
  let i = pile.findIndex(c => cnt[c.el] < 3);
  if (i < 0 && usedPile.length) { pile.push(...shuffle(usedPile)); usedPile = []; i = pile.findIndex(c => cnt[c.el] < 3); }
  if (i < 0 && pile.length) i = 0;
  return i >= 0 ? pile.splice(i, 1)[0] : genCard({ el: pick(ELEMENTS.filter(e => cnt[e] < 3)), r: 0 });
}
// ---------- boss fights: 7-card loadouts, no refills, restocks of 4, 3, then 2 ----------
function bossPool(B) {
  const o = bossOpp(B), pool = [];
  for (let i = 0; i < 26; i++) { let x = Math.random(), el = 'fire'; for (const e of ELEMENTS) { x -= B.tend[e]; if (x <= 0) { el = e; break; } } pool.push(genCard({ el, w: o.w, power: o.power })); }
  return pool;
}
function bossPick(n) {
  // the boss leans on its favourite element and its strongest cards, with a little variety
  const pool = BF.pool.sort((a, b) => (b.num + (b.p ? 2 : 0) + rnd(0, 3)) - (a.num + (a.p ? 2 : 0) + rnd(0, 3)));
  const out = pool.splice(0, n);
  while (out.length < n) out.push(genCard({ el: pick(ELEMENTS), r: 0 }));
  return out;
}
const restockSize = k => k === 0 ? LOADOUT : k === 1 ? 4 : k === 2 ? 3 : 2;
function available(id) { const inHand = hand.filter(o => o.card.id === id).length; return (S.coll[id] || 0) - (BF.played[id] || 0) - inHand; }
function applyLoadout(ids, flip) {
  for (const id of ids) { const o = makeCard(cardFromId(id), true); fromDeck(o, 'p', L.s); hand.push(o); }
  if (flip) { BF.hasFlip = true; flipUsed = false; flipEl.classList.remove('hide'); }
  for (const c of bossPick(restockSize(BF.restock))) { const t = makeCard(c, false); fromDeck(t, 'o', L.os); oppHand.push(t); }
  selIdx = Math.floor(hand.length / 2);
  updateFlipUI(); updateHUD(); layoutHand(); layoutOpp();
  if (BF.restock === 0) begin();
  else { state = 'event'; schedule(.6, beginRound); }
}
function restock() {
  BF.restock++;
  announce(`RESTOCK #${BF.restock}`, '#7ffcff', `Pick ${restockSize(BF.restock)} new cards`);
  state = 'loadout';
  setTimeout(() => openLoadout(restockSize(BF.restock), true), 900);
}
function autoPlay() { // the pick timer ran out: a random card is played for you
  const ok = hand.map((o, i) => i).filter(i => canPlay(hand[i]));
  if (!ok.length) return;
  showMsg("⏰ Time's up!", '#ff9a6a', 'A random card was played');
  const i = pick(ok); selIdx = i; play(i);
}
function fromDeck(o, side, s) {
  const pile = deckPiles[side];
  if (pile.visible) { o.grp.position.copy(pile.position); o.grp.rotation.y = Math.PI; o.grp.rotation.z = side === 'p' ? .4 : -.4; o.grp.scale.setScalar(pile.scale.x); SND.play('swoosh', .12); }
  else { o.grp.position.set(0, side === 'p' ? -L.visH / 2 - 1 : L.visH / 2 + 1, -D); o.grp.scale.setScalar(s); }
}
function deal() {
  const o = makeCard(drawPlayerCard(), true);
  fromDeck(o, 'p', L.s);
  hand.push(o);
  const cnt = elCount(oppHand);
  const t = makeCard(genCard({ el: pick(ELEMENTS.filter(e => cnt[e] < 3)), w: opp.w, power: opp.power }), false); // opponent cards stay face down
  fromDeck(t, 'o', L.os);
  oppHand.push(t);
}

// ---------- match flow ----------
let MS = {}, END = { prev: 0 }, matchCtx = {};
function startMatch(kind = 'normal', B = null, o = {}) {
  const prob = deckProblem();
  if (prob) { openCards('deck', prob); return; }
  const dj = B ? B.dojo : o.dojo || S.clan || pick(DOJO_LIST);
  matchCtx = { dojo: dj, rival: !B && S.clan && ELEMENTS.includes(dj) && dj !== S.clan ? dj : null };
  const stage = (!B && o.stage) || dj; // a street stage only changes the scenery; the dojo's rules still apply
  if (!dojoCache[stage] && !window.__fast) { // first visit to this place: build it behind a loading screen
    hideScreens(); state = 'loading'; showLoading(true);
    setTimeout(() => { setDojo(stage); renderer.compile(scene, camera); setTimeout(() => { showLoading(false); startMatch2(kind, B, dj, stage); }, 600); }, 60);
    return;
  }
  startMatch2(kind, B, dj, stage);
}
function startMatch2(kind, B, dj, stage = dj) {
  hideScreens();
  [...allCards].forEach(removeCard);
  matchKind = kind; boss = B;
  if (B) opp = bossOpp(B);
  else if (matchCtx.rival) opp = makeOpp(5 + S.rivals[matchCtx.rival].belt);
  else { opp = nextOpp; nextOpp = makeOpp(); }
  if (!B && !opp.chosen && DOJO_STYLE[dj] && opp.dojoStyle !== dj) { opp.look = { ...randomFighter(dj), stance: randomStance(opp.belt) }; opp.name = pick(DOJO_STYLE[dj].names); opp.dojoStyle = dj; } // dress for the dojo
  applyOpp();
  for (const p of [playerPeng, oppPeng]) { p.down = 0; p.fly = 0; p.offX = 0; p.showcase = false; p.kb = 0; p.act = null; }
  setLook(playerPeng, playerLook()); setBelt(playerPeng, S.belt);
  setDojo(stage); dojoId = dj; SND.setTheme(B ? 'boss' : pick(['phonk', 'eurobeat'])); SND.setDuck(1); VOICE.newMatch(); shadowUsed = false; playerPeng.morale = oppPeng.morale = 0;
  MS = { won: 0, lost: 0, ties: 0, best: 0, played: 0, ults: 0, powers: 0, oppHad2: false }; matchAchs = [];
  hand = []; oppHand = []; sched = []; playerHist = [];
  playerColl = []; oppColl = []; oppStreak = 0;
  pickLeft = PICK_TIME; flipUsed = false; flipArmed = false; opp.flipUsed = false;
  BF = B ? { restock: 0, played: {}, oppUsed: [], pool: bossPool(B), hasFlip: false, flipSpent: false } : null;
  pile = shuffle(S.deck.map(cardFromId)); usedPile = [];
  round = 0; eff = newEff(); effNext = newEff(); trick = null; lastPlayed = null; stormMod = 0; ev = null; phantomT = 3; pStreak = 0; lostRounds = 0;
  comboEl = null; comboN = 0; comboFired = null; comboBonus = false; revealOne = false;
  fightTok++; attacking = false; DIM.target = 0; camReset(0);
  hideEv();
  if (!B) for (let i = 0; i < 5; i++) deal();
  selIdx = 2;
  flipEl.classList.toggle('hide', !!B);
  hudEl.style.visibility = bottomEl.style.visibility = 'visible';
  msgEl.classList.remove('show');
  updateHUD(); updateFlipUI();
  layoutHand(); layoutOpp();
  const go = () => { if (B) { state = 'intro'; showIntro(B); announce('HERE COMES A NEW CHALLENGER!', '#ff3a3a'); VOICE.challenger(); } else begin(); };
  if (window.__fast) go(); else { state = 'vs'; showVS(go); }
}
function begin() {
  hideScreens();
  state = 'event';
  SND.play('gong');
  const bonus = DOJO_EL[dojoId] ? `${DOJOS[dojoId].name.toUpperCase()}: ${EMOJI[DOJO_EL[dojoId]]} cards +1` : dojoId === 'sensei' ? "SENSEI'S TEMPLE: a random element +2 each round" : 'CLASSIC DOJO: no bonus, pure skill';
  showMsg(DOJOS[stageId].name, '#ffd76a', stageId !== dojoId ? `${dojoId === S.clan ? 'HOME' : DOJOS[dojoId].name.toUpperCase()} RULES · ${bonus.replace(/^[^:]*: /, '')}` : bonus);
  schedule(1.1, () => { msgEl.classList.remove('show'); beginRound(); });
}
function runSteps(steps, done) { const next = () => { const s = steps.shift(); if (s) s(next); else done(); }; next(); }
const TRICK_DESC = { shadow: 'Their card stays hidden this round', lava: 'Lava rises after this round', tide: 'A wave shuffles your hand',
  freeze: 'One of your cards freezes', mirror: 'They might copy your last card', storm: 'Stop the meter in the green!', phantom: 'Get ready to dodge after this round' };
function beginRound() {
  round++;
  VOICE.round(round);
  if (round > 1 && typeof archEvent === 'function') { archEvent(playerPeng, 'deal'); archEvent(oppPeng, 'deal'); }
  if (round === 1) announce('ROUND 1', '#ff3a6a', 'FIGHT!');
  eff = effNext; effNext = newEff();
  hand.forEach(o => { o.frozen = false; o.snowed = false; o.card.soaked = false; });
  if (dojoId === 'sensei') eff.bonusEl = pick(ELEMENTS);
  if (comboBonus) { eff.pMod += 3; eff.combo = 3; revealOne = true; comboBonus = false; }
  trick = boss ? (boss.trick === 'all' ? pick(Object.keys(TRICK_NAMES)) : boss.trick) : null;
  const all = boss && boss.trick === 'all', steps = [];
  if (all) steps.push(done => { SND.play('zap'); showMsg(`Grandmaster uses ${TRICK_NAMES[trick]}!`, '#ffd76a', TRICK_DESC[trick]); schedule(1.5, () => { msgEl.classList.remove('show'); done(); }); });
  if (trick === 'tide' && (all || (round > 1 && round % 2 === 1))) steps.push(tideShuffle);
  if (trick === 'storm' && (all || round > 1)) steps.push(stormMeter);
  if (trick === 'freeze') steps.push(freezeCard);
  if (trick === 'flood' && round % 2 === 0) steps.push(floodEvent);
  if (trick === 'blizzard') steps.push(blizzardEvent);
  if (dojoId === 'sensei') steps.push(done => { showMsg(`Sensei's blessing: ${EMOJI[eff.bonusEl]} +2`, '#e6d4ff', 'This round only'); SND.play('chime', 88, .12); schedule(1.1, () => { msgEl.classList.remove('show'); done(); }); });
  if (steps.length) state = 'event';
  updateHUD();
  runSteps(steps, enterPick);
}
function enterPick() {
  pickLeft = PICK_TIME;
  if (revealOne && oppHand.length) { const o = pick(oppHand); o.rotY = 0; o.faceUp = true; o.revealed = true; revealOne = false; SND.play('swoosh'); }
  eff.pMod += stormMod; stormMod = 0;
  if (!hand.some(canPlay)) { eff.blockP = null; hand.forEach(o => o.frozen = false); }
  state = 'pick';
  if (!canPlay(hand[selIdx])) selIdx = Math.max(0, hand.findIndex(canPlay));
  refreshCardStatus(); updateFlipUI(); updateHUD(); layoutHand();
}

function toggleFlip() {
  if (state !== 'pick' || flipUsed) return;
  flipArmed = !flipArmed;
  SND.play('click');
  updateFlipUI();
}

function play(i) {
  if (state !== 'pick' || !hand[i]) return;
  const o = hand[i];
  if (!canPlay(o)) {
    SND.play('buzz'); o.shake = .4;
    showMsg(o.frozen ? '❄️ That card is frozen!' : `🚫 ${EMOJI[o.card.el]} is blocked this round!`, '#9fdcff', 'Pick another card');
    schedule(1.1, () => { if (state === 'pick') msgEl.classList.remove('show'); });
    return;
  }
  state = 'reveal';
  msgEl.classList.remove('show');
  const ai = aiPick(o.card);
  const mine = hand.splice(i, 1)[0];
  const theirs = oppHand.splice(ai.i, 1)[0];
  const hidden = trick === 'shadow';
  let mirrored = false;
  if (trick === 'mirror' && lastPlayed && Math.random() < .5) { setCardFace(theirs, { ...lastPlayed }); mirrored = true; }
  lastPlayed = mine.card;
  playerHist.push(mine.card.el);
  S.stats.played[mine.card.el]++; MS.played++;
  if (BF) { BF.played[mine.card.id] = (BF.played[mine.card.id] || 0) + 1; BF.oppUsed.push(hidden ? { ...theirs.card, hidden: true } : theirs.card); }
  const pFlip = flipArmed;
  if (pFlip) { flipArmed = false; flipUsed = true; if (BF) { BF.flipSpent = true; flipEl.classList.add('hide'); } }
  const oFlip = ai.flip;
  if (oFlip) opp.flipUsed = true;
  hand.forEach(h => { setOverlay(h, null); setBadge(h, null); });
  oppHand.forEach(o => { if (o.revealed) { o.revealed = false; o.rotY = Math.PI; o.faceUp = false; } });
  setOverlay(mine, null);
  updateFlipUI(); updateHUD();
  SND.play('swoosh');
  mine.pos.set(-L.bx, L.battleY, -D); mine.scale = L.bs; mine.lit = false;
  theirs.pos.set(L.bx, L.battleY, -D); theirs.scale = L.bs;
  setOrder(mine, 20); setOrder(theirs, 20);
  camTo(V(0, 2.05, 7.05), V(0, .95, 0), .6);
  selIdx = Math.min(selIdx, hand.length - 1);
  layoutHand(); layoutOpp();
  // flip the opponent's card face up, let both sit side by side, then attack
  schedule(.6, () => {
    if (!hidden) { theirs.rotY = 0; theirs.faceUp = true; SND.play('swoosh', .2); }
    else showMsg('🌑 Their card stays hidden...', '#b57bff');
    if (mirrored) { showMsg('🪞 Mirror copied your last card!', '#d9e2ec', `${EMOJI[lastPlayed.el]} ${lastPlayed.num}`); SND.play('zap'); }
    else if (oFlip) showMsg(`${opp.name} used FLIP!`, '#ffcf4a', pFlip ? 'You both flipped, so it cancels out' : 'Elements are reversed this round');
  });
  schedule(mirrored || oFlip || hidden ? 1.9 : 1.5, () => resolve(mine, theirs, pFlip !== oFlip, hidden));
}

function discard(o, dir) { o.pos.y -= 1.4; o.rotZ = dir * .5; o.opacity = 0; }
function collect(o, side) {
  setOrder(o, 30);
  o.pos.set(side * (L.visW / 2 - .6), L.visH / 2 - .4, -D);
  o.scale = .25;
  schedule(.35, () => { o.opacity = 0; });
}

function triggerPower(c, owner) {
  const P = POWERS[c.p], mine = owner === 'p';
  if (mine) { MS.powers++; S.stats.powers = (S.stats.powers || 0) + 1; }
  if (c.p === 'low') effNext.low = true;
  else if (c.p === 'minus') { if (mine) effNext.oMod -= 2; else effNext.pMod -= 2; }
  else if (c.p === 'block') { if (mine) effNext.blockO = c.pa; else effNext.blockP = c.pa; }
  else if (c.p === 'change') effNext.change = c.pa.split('>');
  else if (c.p === 'discard') {
    const coll = mine ? oppColl : playerColl, byC = /^\d$/.test(c.pa);
    const ms = coll.map((k, i) => ({ k, i })).filter(x => byC ? x.k.c === +c.pa : x.k.el === c.pa);
    if (!ms.length) return ` · ⚡ ${P.name}: nothing to discard`;
    // throw away the card that hurts the most: one that is part of a set in progress
    ms.sort((a, b) => setProgress(coll.filter((x, i) => i !== a.i)) - setProgress(coll.filter((x, i) => i !== b.i)) || b.k.r - a.k.r);
    const k = coll.splice(ms[0].i, 1)[0];
    const p = mine ? oppPeng : playerPeng;
    burst(new THREE.Vector3(p.baseX + p.offX, 1.6, 0), 30, [0xffffff, 0xff5b4b, 0x222222], { speed: 2.5, size: .08, life: .7 });
    SND.play('burn');
    return ` · ⚡ ${mine ? 'You discarded their' : `${opp.name} discarded your`} ${k.hidden ? 'hidden card' : EMOJI[k.el] + ' ' + k.num}!`;
  }
  SND.play('chime', 88);
  return ` · ⚡ ${mine ? '' : opp.name + ': '}${P.text(c.pa)}`;
}

function resolve(mine, theirs, flip, hidden) {
  msgEl.classList.remove('show');
  const a = mine.card, b = theirs.card;
  const res = duel(a, b, flip);
  if (res === 0) {
    oppStreak = 0; pStreak = 0; MS.ties++; comboN = 0; comboEl = null;
    usedPile.push(a);
    showMsg('Tie!', '#f3ead6', hidden ? 'Both cards are discarded' : 'Same element and number · both cards discarded');
    SND.play('hit', 'snow', 2);
    discard(mine, -1); discard(theirs, 1);
    updateHUD();
    schedule(1.3, () => finish(mine, theirs));
    return;
  }
  const won = res > 0, wc = won ? a : b, lc = won ? b : a;
  const we = effCard(wc, won ? 'p' : 'o'), le = effCard(lc, won ? 'o' : 'p');
  let why;
  if (hidden) why = won ? `Your ${EMOJI[a.el]} ${a.num} won · their card stays a secret` : 'Their card stays a secret';
  else if (we.el === le.el) why = `${EMOJI[we.el]} ${we.num} beats ${EMOJI[le.el]} ${le.num}${eff.low ? ' (lower wins!)' : ''}`;
  else why = `${EMOJI[we.el]} beats ${EMOJI[le.el]}${flip ? ' (flipped!)' : ''}`;
  const wp = won ? playerPeng : oppPeng, lp = won ? oppPeng : playerPeng;
  (won ? mine : theirs).scale = L.bs * 1.12;
  const oppNearBefore = oppNear();
  performAttack({ card: wc, el: hidden && !won ? 'shadow' : we.el, num: we.num, from: wp, to: lp, hidden: hidden && !won, onHit: () => {
    if (state !== 'reveal') return; // the match ended (quit) while the attack was flying
    if (won) {
      playerColl.push(a); oppStreak = 0;
      collect(mine, -1); discard(theirs, 1);
    } else {
      oppColl.push(hidden ? { ...b, hidden: true } : b); oppStreak++;
      usedPile.push(a);
      collect(theirs, 1); discard(mine, -1);
    }
    const pw = wc.p ? triggerPower(wc, won ? 'p' : 'o') : '';
    if (won) showMsg('You win the round!', '#7dff8a', why + (pw || ' · you keep your card'));
    else showMsg(`${opp.name} wins the round`, '#ff7b6b', why + pw);
    schedule(1.0, () => roundEmote(wp, lp));
    if (won) {
      pStreak++; MS.won++; MS.best = Math.max(MS.best, pStreak);
      MS.legendWin = wc.r >= 4 ? we.el : null;
      if (wc.r >= 4) { MS.ults++; unlockAch('first_legend'); }
      if (a.el === comboEl) comboN++; else { comboEl = a.el; comboN = 1; }
      if (comboN >= 3) { comboN = 0; comboFired = a.el; }
      else if (we.el !== le.el && le.num > we.num) announce('SUPER EFFECTIVE!', hex(ELHEX[we.el]), `${EMOJI[we.el]} beats a higher ${EMOJI[le.el]}`);
      else if ((we.el === le.el && we.num - le.num === 1) || oppNearBefore) announce('CLOSE CALL!', '#ff9a6a', oppNearBefore ? 'They were one card from winning!' : 'Won by a single point');
      VOICE.hit(true, { combo: !!comboFired, great: wc.r >= 2 || we.num >= 10 || (we.el !== le.el && le.num > we.num), legend: wc.r >= 4 });
    } else { pStreak = 0; lostRounds++; MS.lost++; comboN = 0; comboEl = null; if (oppNear()) MS.oppHad2 = true; VOICE.hit(false); }
    updateHUD();
    if (comboFired) { const el = comboFired; comboFired = null; schedule(.8, () => doCombo(el)); schedule(3.6, () => finish(mine, theirs)); }
    else schedule(pw ? 2 : 1.3, () => finish(mine, theirs));
  } });
}

function finish(mine, theirs) {
  removeCard(mine); removeCard(theirs);
  camReset(.6);
  msgEl.classList.remove('show');
  if (checkEnd()) return;
  const all = boss && boss.trick === 'all', steps = [];
  if (trick === 'lava' && (all || round % 3 === 0)) steps.push(lavaEvent);
  if (trick === 'lavafloor' && round % 2 === 0) steps.push(done => lavaEvent(done, 12, 2.8));
  if (trick === 'phantom' && (all || round % 4 === 0)) steps.push(phantomEvent);
  if (steps.length) state = 'event';
  runSteps(steps, () => {
    if (checkEnd()) return;
    if (!BF) deal();
    else if (!hand.length || !oppHand.length) return restock();
    layoutHand(); layoutOpp();
    beginRound();
  });
}

function checkEnd() {
  if (state === 'ending' || state === 'over' || state === 'cine') return true;
  if (isBossFight()) {
    if (playerColl.length >= BOSS_WINS) return end('win', `You won ${BOSS_WINS} rounds!`);
    if (oppColl.length >= BOSS_WINS) return end('lose', `${opp.name} won ${BOSS_WINS} rounds.`);
    return false;
  }
  if (hasSet(playerColl)) return end('win', 'You completed a set!');
  if (hasSet(oppColl)) return end('lose', `${opp.name} completed a set first.`);
  return false;
}

// ---------- boss tricks ----------
function hideEv() { evOv.className = 'hide'; evOv.innerHTML = ''; ev = null; }
function showEv(html, tap) { evOv.className = tap ? 'tap' : ''; evOv.innerHTML = html; }

function tideShuffle(done) {
  showMsg('🌊 Tide sends a wave!', '#4fd8ff', 'Your hand is getting shuffled');
  bigWave(() => {
    hand.forEach(o => { o.rotY = Math.PI; o.faceUp = false; o.pos.x += rnd(-1.6, 1.6) * L.s; o.pos.y += rnd(.4, 1.3) * L.s; o.rotZ = rnd(-.7, .7); });
    shuffle(hand);
  });
  schedule(1.7, () => { hand.forEach(o => { o.rotY = 0; o.faceUp = true; o.rotZ = 0; }); layoutHand(); SND.play('swoosh'); });
  schedule(2.4, () => { msgEl.classList.remove('show'); done(); });
}
function freezeCard(done) {
  const cands = hand.filter(o => o.card.el !== eff.blockP);
  if (cands.length < 2) return done();
  const o = pick(cands);
  o.frozen = true; setOverlay(o, 'frozen'); o.shake = .5;
  SND.play('freeze');
  showMsg('❄️ Frostbite froze one of your cards!', '#bfeaff', "It can't be played this round");
  schedule(1.3, () => { msgEl.classList.remove('show'); done(); });
}
function stormMeter(done) {
  showEv(`<div class="ev"><h3>⚡ Storm's Meter</h3><div class="meter"><div class="needle"></div></div>
    <p><small>Press Space or tap when the needle is in the green!</small></p></div>`, true);
  const needle = evOv.querySelector('.needle');
  let t = 0, x = 0;
  ev = {
    update(dt) {
      t += dt; const ph = (t / .85) % 2; x = ph < 1 ? ph : 2 - ph;
      needle.style.left = (x * 100) + '%';
      if (t > 5) this.hit(true);
    },
    hit(timeout) {
      ev = null;
      const d = Math.abs(x - .5);
      const res = timeout ? 'miss' : d <= .06 ? 'perfect' : d <= .2 ? 'good' : 'miss';
      stormMod = res === 'perfect' ? 2 : res === 'miss' ? -2 : 0;
      SND.play(res === 'perfect' ? 'perfect' : res === 'good' ? 'good' : 'buzz');
      if (res === 'miss') { flash(.5); burst(new THREE.Vector3(playerPeng.baseX, 2.2, 0), 30, [0xffe14a, 0xffffff], { speed: 3, size: .06, life: .5, grav: 6 }); playerPeng.kb = .9; playerPeng.kbDir = -1; }
      if (res === 'perfect') playerPeng.cheer = 1;
      showEv(`<div class="ev"><h3>${res === 'perfect' ? '⚡ PERFECT! Your next card +2' : res === 'good' ? '👍 Good. No change' : timeout ? '⌛ Too slow! Your next card −2' : '💥 Missed! Your next card −2'}</h3></div>`);
      schedule(1.1, () => { hideEv(); done(); });
    },
    key(k) { if (k === ' ' || k === 'ArrowUp' || k === 'Enter') this.hit(); },
    tap() { this.hit(); },
  };
}
function lavaEvent(done, need = 10, limit = 3.2) {
  lava.visible = true; lava.position.y = -.2; lava.material.uniforms.opacity.value = 0;
  SND.play('rumble');
  let taps = 0, t = 0;
  showEv(`<div class="ev"><h3>🔥 LAVA! Tap fast to jump out!</h3><div class="fill"><i></i></div>
    <p><small>Tap anywhere or mash Space · <span class="lt">3.2</span>s</small></p></div>`, true);
  const fill = evOv.querySelector('.fill i'), lt = evOv.querySelector('.lt');
  ev = {
    update(dt) {
      t += dt;
      lava.position.y = Math.min(.12, -.2 + t * .6); lava.material.uniforms.opacity.value = Math.min(.95, t * 2);
      if (Math.random() < .3) burst(new THREE.Vector3(rnd(-4, 4), .2, rnd(-1.5, 1.5)), 1, [0xff6a00, 0xffb300], { speed: .5, size: .06, life: .6, grav: -1, up: 1 });
      lt.textContent = Math.max(0, limit - t).toFixed(1);
      if (t >= limit) this.finish(false);
    },
    tap() {
      taps++; playerPeng.hop = Math.max(playerPeng.hop, .5); SND.play('hop');
      fill.style.width = Math.min(100, taps / need * 100) + '%';
      if (taps >= need) this.finish(true);
    },
    key(k) { if (k === ' ' || k === 'ArrowUp') this.tap(); },
    finish(ok) {
      ev = null;
      let text;
      if (ok) { playerPeng.hop = .7; text = '🦘 You jumped out of the lava!'; SND.play('perfect'); }
      else if (playerColl.length) {
        const k = playerColl.splice(Math.floor(Math.random() * playerColl.length), 1)[0];
        text = `🔥 Too slow! Your ${EMOJI[k.el]} ${k.num} burned up`;
        SND.play('burn'); playerPeng.kb = .9; playerPeng.kbDir = -1;
        burst(new THREE.Vector3(playerPeng.baseX, .6, 0), 40, [0xff5a00, 0xffb300, 0x222222], { speed: 3, size: .09, life: .8, grav: -1 });
        updateHUD();
      } else { text = '🔥 Too slow! Luckily you had no cards to lose'; SND.play('buzz'); }
      showEv(`<div class="ev"><h3>${text}</h3></div>`);
      let s = 0;
      fx.push({ update(dt) { s += dt; lava.position.y = .12 - s * .5; lava.material.uniforms.opacity.value = Math.max(0, .95 - s * 1.5); if (s > .7) { lava.visible = false; return false; } return true; } });
      schedule(1.4, () => { hideEv(); done(); });
    },
  };
}
function floodEvent(done) { // Ryuu: the mat floods and soaks two of your cards (-2 this round)
  showMsg('🌊 The mat floods!', '#4fd8ff', 'Two of your cards are soaked: −2 this round');
  bigWave(() => { shuffle(hand.slice()).slice(0, 2).forEach(o => { o.card.soaked = true; o.shake = .5; }); refreshCardStatus(); });
  schedule(1.8, () => { msgEl.classList.remove('show'); done(); });
}
function blizzardEvent(done) { // Grandmother Frost: two cards get buried in snow and can't be seen
  showMsg('🌨️ A blizzard blows in!', '#e6f6ff', 'Two of your cards are buried in snow');
  emitter(() => V(rnd(-6, 6), rnd(1, 5), rnd(-2, 3)), 1.2, pos => emit('flake', pos, 4, { dir: V(1, -.3, 0), speed: 4, size: 1.4 }), .02);
  SND.play('wave');
  schedule(.6, () => { shuffle(hand.slice()).slice(0, Math.min(2, hand.length - 1)).forEach(o => { o.snowed = true; o.shake = .4; }); refreshCardStatus(); });
  schedule(1.4, () => { msgEl.classList.remove('show'); done(); });
}
const ARROWS = { ArrowLeft: '⬅️', ArrowUp: '⬆️', ArrowDown: '⬇️', ArrowRight: '➡️' };
function phantomEvent(done) {
  const want = pick(Object.keys(ARROWS));
  smoke(oppPeng.baseX + oppPeng.offX);
  oppPeng.offX = playerPeng.baseX - oppPeng.baseX + 1.2;
  smoke(oppPeng.baseX + oppPeng.offX); SND.play('zap');
  showEv(`<div class="ev"><h3>👻 Phantom strikes! DODGE!</h3><div class="big">${ARROWS[want]}</div><div class="fill"><i style="width:100%"></i></div>
    <div class="arrows">${Object.keys(ARROWS).map(k => `<button data-k="${k}">${ARROWS[k]}</button>`).join('')}</div></div>`);
  evOv.querySelectorAll('[data-k]').forEach(b => b.addEventListener('pointerdown', e => { e.stopPropagation(); ev && ev.key && ev.key(b.dataset.k); }));
  const fill = evOv.querySelector('.fill i'), limit = 1.6;
  let t = 0;
  ev = {
    update(dt) { t += dt; fill.style.width = Math.max(0, 1 - t / limit) * 100 + '%'; if (t >= limit) this.answer(null); },
    key(k) { if (ARROWS[k]) this.answer(k); },
    answer(k) {
      ev = null;
      let text;
      if (k === want) { text = '💨 Dodged!'; SND.play('perfect'); playerPeng.hop = .7; }
      else if (playerColl.length) {
        const mi = Math.floor(Math.random() * playerColl.length), mc = playerColl[mi];
        if (oppColl.length) {
          const ti = Math.floor(Math.random() * oppColl.length), tc = oppColl[ti];
          playerColl[mi] = { ...tc, hidden: false }; oppColl[ti] = mc;
          text = `👻 ${k ? 'Wrong arrow!' : 'Too slow!'} Phantom swapped your ${EMOJI[mc.el]} ${mc.num} for their ${EMOJI[tc.el]} ${tc.num}`;
        } else {
          playerColl.splice(mi, 1); oppColl.push(mc);
          text = `👻 ${k ? 'Wrong arrow!' : 'Too slow!'} Phantom stole your ${EMOJI[mc.el]} ${mc.num}`;
        }
        SND.play('zap'); updateHUD();
      } else { text = '👻 Phantom found nothing to take'; SND.play('buzz'); }
      showEv(`<div class="ev"><h3>${text}</h3></div>`);
      schedule(1.5, () => {
        smoke(oppPeng.baseX + oppPeng.offX); oppPeng.offX = 0; smoke(oppPeng.baseX); SND.play('zap');
        hideEv(); done();
      });
    },
  };
}

// ---------- end of match ----------
function end(outcome, reason) {
  state = 'ending';
  sched = []; // drop anything still pending from the round that was in progress
  fightTok++; attacking = false; DIM.target = 0; bars(false); $('skipBtn').classList.add('hide');
  if (!/quit/i.test(reason || '')) VOICE.end(outcome, lostRounds === 0);
  if (outcome === 'win' && lostRounds === 0) setTimeout(() => announce('PERFECT!', '#7dff8a', 'You never lost a round'), 200);
  if (outcome === 'win') setFace(playerPeng, 'happy', 4); else if (outcome === 'lose') { setFace(playerPeng, 'sad', 5); setFace(oppPeng, 'happy', 4); }  hideEv(); paused = false;
  document.getElementById('pauseOv').classList.add('hide');
  [...allCards].forEach(removeCard); hand = []; oppHand = [];
  lava.visible = false; oppPeng.offX = 0;
  bottomEl.style.visibility = 'hidden';
  END.prev = S.belt >= 8 ? 100 : S.beltWins / 3 * 100; END.prevBelt = S.belt;
  const st = S.stats;
  st.dojo[dojoId] = (st.dojo[dojoId] || 0) + 1;
  if (outcome === 'win') { st.wins++; st.streak++; st.best = Math.max(st.best, st.streak); }
  else { if (outcome === 'lose') st.losses++; else st.draws++; st.streak = 0; }
  let pack = null, beltUp = null, masterUp = false;
  if (outcome === 'win') {
    if (matchKind === 'normal') {
      if (matchCtx.rival) { const R = S.rivals[matchCtx.rival]; if (R.belt < 3) R.wins = Math.min(3, R.wins + 1); }
      else if (dojoId === S.clan || !S.clan) { if (S.belt < 8) S.beltWins = Math.min(3, S.beltWins + 1); }
      pack = packForBelt(opp.belt);
    }
    else if (matchKind === 'boss') { if (boss.id === 'shadow' && !(S.secrets || {})[0]) grantSecret(0); if (boss.id === 'phantom' && !(S.secrets || {})[1]) grantSecret(1); if (!S.bosses.includes(boss.id)) S.bosses.push(boss.id); S.belt = Math.min(8, S.belt + 1); S.beltWins = 0; pack = 'boss'; beltUp = S.belt; }
    else if (matchKind === 'rival') { const R = S.rivals[boss.rival]; R.belt = Math.min(3, R.belt + 1); R.wins = 0; if (!S.bosses.includes(boss.id)) S.bosses.push(boss.id); pack = 'boss'; END.rivalUp = boss.rival; }
    else if (matchKind === 'master') { const d = boss.rival; S.rivals[d].master = true; if (!S.bosses.includes(boss.id)) S.bosses.push(boss.id); pack = 'sensei';
      const sig = CLANS[d].sig; if (!S.coll[sig]) S.coll[sig] = 1; END.masterUp = d; }
    else { masterUp = !S.master; S.master = true; if (!S.bosses.includes('sensei')) S.bosses.push('sensei'); pack = 'sensei'; if (allMastered() && !S.grand) { S.grand = true; grantSecret(3); END.grandUp = true; } }
    S.packs.push(pack);
  }
  if (outcome === 'win') {
    if (lostRounds === 0) unlockAch('flawless');
    if (MS.best >= 4) unlockAch('combo4');
    if (MS.oppHad2) unlockAch('comeback');
  }
  checkAchievements();
  save();
  if (nextOpp === opp || beltUp !== null) nextOpp = makeOpp();
  const showEnd = () => { renderEnd(outcome, reason, pack); state = 'over'; restartAt = now + .8; };
  updateHUD();
  if (outcome === 'win') { SND.play('fanfare'); celebrate(playerPeng, true, MS.legendWin); loserReact(oppPeng); showMsg(matchKind === 'normal' ? 'You Win! 🏆' : `You beat ${boss.name}!`, '#7dff8a', reason); }
  else if (outcome === 'lose') { SND.play('lose'); celebrate(oppPeng, false); loserReact(playerPeng); showMsg('You Lose', '#ff7b6b', reason); }
  else { SND.play('draw'); pAct(playerPeng, 'shrug'); pAct(oppPeng, 'shrug'); showMsg("It's a Draw", '#f3ead6', reason); }
  const moment = done => END.grandUp ? (END.grandUp = false, grandMoment(done)) : masterUp ? masterMoment(done) : END.masterUp ? (dojoMasterMoment(END.masterUp, done), END.masterUp = null)
    : END.rivalUp ? (rivalBeltMoment(END.rivalUp, done), END.rivalUp = null) : beltUp !== null ? beltMoment(beltUp, done) : done();
  if (outcome === 'win' && matchKind !== 'normal') schedule(1.2, () => cinematic(() => moment(showEnd)));
  else schedule(1.4, () => { msgEl.classList.remove('show'); showEnd(); });
  return true;
}

function cinematic(done) {
  state = 'cine';
  msgEl.classList.remove('show');
  const ox = oppPeng.baseX, px = playerPeng.baseX;
  camTo(new THREE.Vector3(ox - 1.2, 1.5, 4.2), new THREE.Vector3(ox + .6, 1, 0), .7);
  playerPeng.atk = .5; playerPeng.atkDir = 1;
  schedule(.5, () => {
    flash(.8); SND.play('hit', 'fire', 12); SND.play('hit', 'snow', 12);
    oppPeng.fly = 1.6; oppPeng.flyDir = 1;
    burst(new THREE.Vector3(ox, 1, 0), 120, [0xffd76a, 0xffffff, 0xff5b4b, 0x7ffcff], { speed: 5, size: .1, life: 1.2, grav: 2, up: 1 });
    showMsg('BOSS DEFEATED!', '#ffd76a', `${boss.name} has fallen`);
  });
  schedule(1.6, () => camTo(new THREE.Vector3(px + 1.6, 1.4, 4.6), new THREE.Vector3(px, 1.1, 0), 1));
  schedule(2.0, () => { playerPeng.cheer = 2.6; SND.play('fanfare'); });
  for (let i = 0; i < 6; i++) schedule(2.1 + i * .3, () => {
    burst(new THREE.Vector3(px + rnd(-1.5, 1.5), rnd(2, 3.2), rnd(-1, 0)), 50, [pick([0xff5b4b, 0x3a86ff, 0xffd76a, 0x3fbf5a, 0xa24bff]), 0xffffff], { speed: 2.5, size: .06, life: 1.2, grav: 1.5, up: 0 });
    SND.play('chime', 84 + i * 2, .08);
  });
  schedule(4.2, () => { camTo(CAM_POS, CAM_LOOK, .8); msgEl.classList.remove('show'); });
  schedule(5.0, done);
}
const allMastered = () => !!S.clan && S.belt >= 8 && ELEMENTS.filter(d => d !== S.clan).every(d => S.rivals[d].master);
const rivalReady = d => S.belt >= 8 && S.clan !== d && S.rivals[d].belt < 3 && S.rivals[d].wins >= 3;
const masterReady = d => S.belt >= 8 && S.clan !== d && S.rivals[d].belt >= 3 && !S.rivals[d].master;
const rivalChip = r => `<span class="belt${r === 3 ? ' black' : ''}" style="background:${hex(RIVAL_RANKS[r][1])};color:${r === 0 ? '#2b1b10' : '#fff'}">${RIVAL_RANKS[r][0]} Belt</span>`;
function bigMoment(title, sub, unl, color, done) {
  const ov = document.getElementById('beltOv');
  ov.innerHTML = `<div class="bb"><h2 style="color:${color}">${title}</h2><p>${sub}</p>${unl.length ? `<div class="unl">🔓 <b>Unlocked:</b> ${unl.join(' · ')}</div>` : ''}</div>`;
  ov.classList.remove('hide'); playerPeng.cheer = 3; SND.play('belt');
  const at = new THREE.Vector3(playerPeng.baseX, 1.8, 0);
  for (const t of [0, .4, .8, 1.2]) schedule(t, () => burst(at, 60, [0xffd76a, 0xffffff, new THREE.Color(color).getHex()], { speed: 3.5, size: .06, life: 1.6, grav: 3, up: 3 }));
  let fin = false; const finish = () => { if (fin) return; fin = true; ov.classList.add('hide'); ov.onclick = null; done(); }; ov.onclick = finish; // tap to skip
  schedule(4, finish);
}
function rivalBeltMoment(d, done) { const r = S.rivals[d].belt; bigMoment(`${CLANS[d].emblem} ${RIVAL_RANKS[r][0].toUpperCase()} BELT!`, `in the ${CLANS[d].name}`, r >= 3 ? [`👑 Challenge ${MASTERS[d].name}`] : [], CLANS[d].color, done); }
function dojoMasterMoment(d, done) { bigMoment(`👑 MASTER OF THE ${CLANS[d].name.toUpperCase()}`, `You defeated ${MASTERS[d].name}`, [`${CLANS[d].emblem} ${CLANS[d].clan} emblem`, `👘 ${OUTFITS.find(o => o.id === CLANS[d].outfit).name}`, `🃏 ${MOVES[d][5][0]} card`], CLANS[d].color, done); }
function grandMoment(done) { bigMoment('🌟 GRANDMASTER OF ALL DOJOS', 'You mastered every dojo and defeated Sensei', ['🌟 Grandmaster title', '👘 Grandmaster of All Dojos outfit'], '#ffd76a', done); }
function unlockList(b) {
  return [...BAND_COLORS.filter(x => x.belt === b).map(x => `<span style="color:${hex(x.c)}">●</span> ${x.name} headband`),
    ...OUTFITS.filter(o => o.cond.belt === b).map(o => `${o.ico} ${o.name} outfit`),
    ...Object.entries(ACC_UNLOCK).filter(([id, n]) => n === b && b > 0).map(([id]) => `${ACCS[id].ico} ${ACCS[id].name}`),
    ...(b === 8 && S.clan ? [`👑 Master of the ${CLANS[S.clan].name}`, `👘 ${OUTFITS.find(o => o.id === CLANS[S.clan].master).name} outfit`, '🗺️ Rival dojos open'] : [])];
}
function beltMoment(b, done) {
  const ov = document.getElementById('beltOv'), unl = unlockList(b);
  ov.innerHTML = `<div class="bb"><h2>🥋 BELT EARNED!</h2><div class="bar" style="background:${hex(BELTS[b][1])}"><i></i></div><p>${BELTS[b][0]} Belt</p>
    ${unl.length ? `<div class="unl">🔓 <b>Unlocked:</b> ${unl.join(' · ')}</div>` : ''}</div>`;
  ov.classList.remove('hide');
  setBelt(playerPeng, b);
  playerPeng.cheer = 2.4;
  SND.play('belt');
  const at = new THREE.Vector3(playerPeng.baseX, 1.8, 0);
  for (const t of [0, .5, 1]) schedule(t, () => burst(at, 50, [BELTS[b][1], 0xffd76a, 0xffffff], { speed: 3, size: .06, life: 1.5, grav: 3, up: 3 }));
  updateHUD();
  let fin = false; const finish = () => { if (fin) return; fin = true; ov.classList.add('hide'); ov.onclick = null; done(); }; ov.onclick = finish; // tap to skip
  schedule(3.6, finish);
}
function masterMoment(done) {
  const ov = document.getElementById('beltOv');
  ov.innerHTML = `<div class="bb"><h2>🏆 YOU ARE A MASTER!</h2><p>You defeated Sensei</p>
    <div class="unl">🔓 <b>Unlocked:</b> 🥷 Ninja Mask · 🏆 Master title</div></div>`;
  ov.classList.remove('hide');
  playerPeng.cheer = 3;
  SND.play('belt');
  const at = new THREE.Vector3(playerPeng.baseX, 1.8, 0);
  for (const t of [0, .4, .8, 1.2]) schedule(t, () => burst(at, 60, [0xffd76a, 0xa24bff, 0xffffff], { speed: 3.5, size: .06, life: 1.6, grav: 3, up: 3 }));
  schedule(4, () => { ov.classList.add('hide'); done(); });
}
