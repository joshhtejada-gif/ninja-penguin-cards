
// ---------- HUD ----------
function showMsg(text, color, sub) {
  msgEl.innerHTML = `<span style="color:${color}">${text}</span>${sub ? `<small>${sub}</small>` : ''}`;
  msgEl.classList.add('show');
}
function renderTiles(id, coll) {
  const hid = coll.filter(k => k.hidden);
  document.querySelector(`#${id} .tiles`).innerHTML = ELEMENTS.map(e => {
    const cs = coll.filter(k => k.el === e && !k.hidden).sort((x, y) => x.c - y.c);
    const tiles = cs.length ? cs.map(k => `<span class="tile" style="background:${COLORS[k.c].hex}" title="${COLORS[k.c].name} ${EMOJI[e]} ${k.num}">${EMOJI[e]}</span>`).join('')
      : `<span class="tile empty">${EMOJI[e]}</span>`;
    return `<div class="grp">${tiles}</div>`;
  }).join('') + (hid.length ? `<div class="grp">${hid.map(() => '<span class="tile hid">?</span>').join('')}</div>` : '');
}
const BOSS_SHORT = { shadow: '🌑 Hidden cards', lava: '🔥 Lava every 3 rounds', tide: '🌊 Wave every 2 rounds', freeze: '❄️ Freezes a card',
  mirror: '🪞 Copies you', storm: '⚡ Storm meter', phantom: '👻 Swap every 4 rounds', none: '🧙 Final master', lavafloor: '🌋 Lava floor', flood: '🌊 Flooding mat', blizzard: '🌨️ Blizzard hides cards' };
function updateHUD() {
  renderTiles('pPanel', playerColl);
  renderTiles('oPanel', oppColl);
  document.querySelector('#pPanel .name').innerHTML = `You ${chip(S.belt)}`;
  const near = s => `<span class="near">⚠️ One card from ${s}</span>`;
  const pSub = BF ? `🃏 ${hand.length}${BF.hasFlip && !flipUsed ? ' +🔄' : ''} left${BF.restock ? ` · Restock #${BF.restock}` : ''}` : progressText();
  document.querySelector('#pPanel .sub').innerHTML = (meNear() && !BF ? near('a set!') + ' · ' : '') + pSub;
  document.querySelector('#pPanel').classList.toggle('hot', meNear());
  document.querySelector('#oPanel .name').innerHTML = `${opp.name} ${chip(opp.belt)}`;
  const bossTxt = boss ? ' · ' + (boss.trick === 'all' ? (trick ? `🎲 ${TRICK_NAMES[trick]}` : '🎲 Every trick') : BOSS_SHORT[boss.trick]) : '';
  const used = BF && BF.oppUsed.length ? `<div class="used" title="Cards ${opp.name} has played">${BF.oppUsed.map(k => k.hidden ? '<span class="tile hid">?</span>' : `<span class="tile" style="background:${COLORS[k.c].hex}">${EMOJI[k.el]}<i>${k.num}</i></span>`).join('')}</div>` : '';
  document.querySelector('#oPanel .sub').innerHTML = (oppNear() ? near(BF ? 'winning!' : 'a set!') : BF ? `🃏 ${oppHand.length} left` : 'Collecting a set') +
    (opp.hasFlip ? ` · 🔄 ${opp.flipUsed ? 'used' : 'ready'}` : '') + bossTxt + used;
  document.querySelector('#oPanel').classList.toggle('hot', oppNear());
  document.getElementById('score').innerHTML = BF ? `YOU <b id="sp">${playerColl.length}</b>/${BOSS_WINS} – <b id="so">${oppColl.length}</b>/${BOSS_WINS} ${boss === SENSEI ? 'SENSEI' : 'BOSS'}` : `YOU <b id="sp">${playerColl.length}</b> – <b id="so">${oppColl.length}</b> OPP`;
  for (const [id, v] of [['sp', playerColl.length], ['so', oppColl.length]]) { const el = document.getElementById(id); if (el.textContent !== String(v)) { el.textContent = v; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } }
  document.getElementById('combo').innerHTML = `<small>COMBO</small>${[0, 1, 2].map(i => `<span class="${i < comboN ? 'on' : ''}">${comboEl && i < comboN ? EMOJI[comboEl] : '·'}</span>`).join('')}`;
  updateTime();
  if (Math.abs(hudEl.getBoundingClientRect().bottom + 6 - lastHud) > 1) layout();
}
const timeEl = document.getElementById('time');
function updateTime() { // the pick timer
  const t = Math.ceil(pickLeft);
  timeEl.textContent = state === 'pick' ? `⏱ ${t}` : '⏱ —';
  timeEl.classList.toggle('low', state === 'pick' && t <= 5);
}
const flipEl = document.getElementById('flip'), ruleEl = document.getElementById('rule');
function updateFlipUI() {
  flipEl.classList.toggle('armed', flipArmed);
  flipEl.classList.toggle('used', flipUsed);
  document.getElementById('flipState').textContent = flipUsed ? 'Used' : flipArmed ? 'ON for this round' : 'Tap or ↓ to use';
  ruleEl.classList.toggle('flipped', flipArmed);
  const base = flipArmed ? 'FLIPPED: ❄️ beats 🔥 · 💧 beats ❄️ · 🔥 beats 💧' : '🔥 beats ❄️ · ❄️ beats 💧 · 💧 beats 🔥';
  const f = [], short = innerWidth < 600, sg = n => (n > 0 ? '+' : '−') + Math.abs(n);
  if (eff.low) f.push(short ? '🔻 Low wins' : '🔻 Lower number wins');
  if (eff.pMod) f.push(short ? `You ${sg(eff.pMod)}` : `Your card ${sg(eff.pMod)}`);
  if (eff.oMod) f.push(short ? `Opp ${sg(eff.oMod)}` : `${opp.name} ${sg(eff.oMod)}`);
  if (eff.blockP) f.push(short ? `🚫 You: ${EMOJI[eff.blockP]}` : `🚫 You can't play ${EMOJI[eff.blockP]}`);
  if (eff.blockO) f.push(short ? `🚫 Opp: ${EMOJI[eff.blockO]}` : `🚫 ${opp.name} can't play ${EMOJI[eff.blockO]}`);
  if (eff.change) f.push(short ? `${EMOJI[eff.change[0]]}→${EMOJI[eff.change[1]]}` : `🔀 ${EMOJI[eff.change[0]]} counts as ${EMOJI[eff.change[1]]}`);
  ruleEl.innerHTML = `<div class="base">${base}</div>${f.length ? `<div class="fx">⚡ ${f.join(' · ')}</div>` : ''}`;
}
function flash(v = .85) {
  const f = document.getElementById('flash');
  f.style.opacity = v; f.classList.add('on');
  requestAnimationFrame(() => requestAnimationFrame(() => { f.classList.remove('on'); f.style.opacity = ''; }));
}

// ---------- screens ----------
const SCREENS = ['clanOv', 'mapOv', 'loadoutOv', 'titleOv', 'menuOv', 'rulesOv', 'introOv', 'endOv', 'pauseOv', 'packOv', 'cardsOv', 'custOv', 'statsOv', 'setOv', 'achOv'];
const $ = id => document.getElementById(id);
function hideScreens() { SCREENS.forEach(id => $(id).classList.add('hide')); playerPeng.showcase = false; }
function showScreen(id) { hideScreens(); $(id).classList.remove('hide'); }
const openScreen = () => SCREENS.find(id => !$(id).classList.contains('hide'));
const muteLabel = () => S.muted ? '🔇 Sound: Off' : '🔊 Sound: On';

function goMenu() {
  state = 'menu'; paused = false; sched = []; fightTok++; attacking = false;
  camReset(0); DIM.target = 0; grade.frost.value = 0; bars(false); $('skipBtn').classList.add('hide'); TS.slowT = 0; TS.stopT = 0;
  [...allCards].forEach(removeCard); hand = []; oppHand = [];
  hideEv(); lava.visible = false;
  hudEl.style.visibility = bottomEl.style.visibility = 'hidden';
  msgEl.classList.remove('show');
  $('beltOv').classList.add('hide');
  boss = null; matchKind = 'normal';
  opp = nextOpp; applyOpp();
  for (const p of [playerPeng, oppPeng]) { p.down = 0; p.fly = 0; p.offX = 0; p.kb = 0; p.act = null; }
  setLook(playerPeng, playerLook()); setBelt(playerPeng, S.belt);
  setDojo('classic'); SND.setTheme('classic'); SND.setDuck(.8);
  renderMenu(); showScreen('menuOv');
}
function renderMenu() {
  const prob = deckProblem();
  $('menuBox').innerHTML = `<h1>🐧 Ninja Penguin Card Battle</h1>
    ${S.grand ? '<div class="master">🌟 GRANDMASTER OF ALL DOJOS 🌟</div>' : S.master ? '<div class="master">🏆 MASTER 🏆</div>' : ''}
    ${S.clan ? `<p class="clanline">${CLANS[S.clan].emblem} <b>${CLANS[S.clan].clan}</b>${S.belt >= 8 ? ` · 👑 Master of the ${CLANS[S.clan].name}` : ''}</p>` : ''}
    ${welcomeBack ? `<p style="color:#7dff8a;font-weight:700">Welcome back! Here are ${welcomeBack} free card packs for the belts you already earned.</p>` : ''}
    <p>Your belt: ${chip(S.belt)} · ${progressText()}</p>
    <p>Next opponent: <b>${nextOpp.name}</b> ${chip(nextOpp.belt)}</p>
    ${prob ? `<p class="warn">⚠️ ${prob} Fix it in the Deck Builder.</p>` : ''}
    ${S.clan ? `<button class="btn big" data-a="play">▶ Train at the ${CLANS[S.clan].name}</button>` : `<button class="btn big" data-a="clan">🏯 Choose your home dojo</button><button class="btn" data-a="play" style="width:100%;margin-top:6px">▶ Quick match</button>`}
    ${testReady() ? `<button class="btn big boss" data-a="test">🥋 Belt Test: vs ${BOSSES[S.belt].name}</button>` : ''}
    ${allMastered() || S.master ? `<button class="btn big sensei" data-a="sensei">🧙 ${S.master ? 'Rematch' : 'Challenge'} Sensei</button>` : ''}
    <div class="mgrid">
      <button class="btn" data-a="map">🗺️ Dojo Map</button>
      <button class="btn" data-a="packs" ${S.packs.length ? '' : 'disabled'}>📦 Packs${S.packs.length ? `<span class="badge">${S.packs.length}</span>` : ''}</button>
      <button class="btn" data-a="cards">🃏 My Cards</button>
      <button class="btn" data-a="deck">🛠️ Deck Builder</button>
      <button class="btn" data-a="custom">🎨 Customize</button>
      <button class="btn" data-a="stats">📊 Stats</button>
      <button class="btn" data-a="ach">🏅 Achievements</button>
      <button class="btn" data-a="settings">⚙️ Settings</button>
      <button class="btn" data-a="rules">📜 How to Play</button>
    </div>
    <div class="row"><button class="btn" data-a="mute">${muteLabel()}</button></div>
    <p class="hint">Press ↑ or Enter to play</p>`;
}
function showIntro(B) {
  const sub = B === SENSEI ? 'Final Challenge' : B.master ? `Dojo Master · ${CLANS[B.rival].name}` : B.rival ? `${CLANS[B.rival].name} Belt Test · ${RIVAL_RANKS[B.belt][0]} → ${RIVAL_RANKS[B.belt + 1][0]} Belt` : `Belt Test · ${BELTS[B.belt][0]} → ${BELTS[B.belt + 1][0]} Belt`;
  $('introBox').innerHTML = `<div class="btitle">${sub}</div>
    <p class="bname" style="color:${B.color}">${B.name}</p><div class="btitle">${B.title}</div>
    <p class="taunt">“${B.taunt}”</p>
    <p class="trule"><b>Special rule:</b> ${B.rule}</p>
    <p>Arena: <b>${DOJOS[B.dojo].name}</b></p>
    <button class="btn big boss" data-a="fight">⚔️ Fight! (↑)</button>
    <div class="row"><button class="btn" data-a="menu">Back</button></div>`;
  showScreen('introOv');
  oppPeng.cheer = 2;
  SND.play('rumble');
}
function renderEnd(outcome, reason, pack) {
  const title = outcome === 'win' ? (matchKind === 'normal' ? 'Victory! 🏆' : `You beat ${boss.name}! 🏆`) : outcome === 'lose' ? 'Defeat' : "It's a Draw";
  const n = S.packs.length, to = S.belt >= 8 ? 100 : S.beltWins / 3 * 100, from = S.belt !== END.prevBelt ? 0 : END.prev;
  const stats = [['Rounds won', MS.won], ['Rounds lost', MS.lost], ['Best combo', MS.best], ['Cards played', MS.played], ['Ultimates', MS.ults], ['Powers used', MS.powers]];
  const rewards = [pack ? `<span class="reward" style="border:2px solid ${PACKS[pack].col}">📦 ${PACKS[pack].name}</span>` : '',
    ...matchAchs.map(A => `<span class="reward">${A.ico} ${A.name}</span>`)].join('');
  $('endBox').innerHTML = `<h1>${title}</h1><p>${reason}</p>
    <div class="resgrid">${stats.map(([k, v], i) => `<div style="animation-delay:${i * .06}s"><small>${k}</small><b>${v}</b></div>`).join('')}</div>
    <div class="beltprog">${chip(S.belt)} <span>${progressText()}</span><div class="bar"><i style="width:${from}%"></i></div></div>
    ${rewards ? `<p><b>Rewards</b></p><div>${rewards}</div>` : ''}
    ${n ? `<button class="btn big" data-a="packs">📦 Open Pack${n > 1 ? `s (${n})` : ''}</button>` : ''}
    ${testReady() ? `<button class="btn big boss" data-a="test">🥋 Take the Belt Test: vs ${BOSSES[S.belt].name}</button>` : ''}
    ${allMastered() && !S.grand ? `<button class="btn big sensei" data-a="sensei">🧙 Challenge Sensei</button>` : ''}
    ${matchCtx.rival && rivalReady(matchCtx.rival) ? `<button class="btn big boss" data-a="rivaltest" data-v="${matchCtx.rival}">🥋 Belt Test: vs ${RIVALS[matchCtx.rival][S.rivals[matchCtx.rival].belt].name}</button>` : ''}
    <div class="row"><button class="btn" data-a="${matchKind === 'normal' ? 'train' : 'play'}" data-v="${matchCtx.dojo || ''}">▶ Play Again (↑)</button><button class="btn" data-a="map">🗺️ Dojo Map</button><button class="btn" data-a="menu">🏠 Main Menu</button></div>
    <p>Next opponent: <b>${nextOpp.name}</b> ${chip(nextOpp.belt)}</p>`;
  showScreen('endOv');
  setTimeout(() => { const b = $('endBox').querySelector('.beltprog i'); if (b) b.style.width = to + '%'; if (to > from) SND.play('riser', .9, 1); }, 350);
}
function togglePause() {
  if (!['pick', 'reveal', 'event'].includes(state)) return;
  paused = !paused;
  SND.setDuck(paused ? .3 : 1);
  if (paused) {
    $('pauseBox').innerHTML = `<h1>⏸ Paused</h1>
      <button class="btn big" data-a="resume">▶ Resume (Esc)</button>
      <div class="row"><button class="btn" data-a="mute">${muteLabel()}</button><button class="btn" data-a="settings">⚙️ Settings</button><button class="btn" data-a="rules">📜 How to Play</button></div>
      <div class="row"><button class="btn" data-a="quit">🏳️ Quit Match</button></div>
      <p class="hint">Quitting counts as a loss.</p>`;
    $('pauseOv').classList.remove('hide');
  } else { $('pauseOv').classList.add('hide'); $('rulesOv').classList.add('hide'); }
}

// ---------- packs ----------
let packTimers = [], packState = null;
function openPacks() {
  if (!S.packs.length) return goMenu();
  if (welcomeBack) welcomeBack = 0;
  const kind = S.packs.shift(), P = PACKS[kind] || PACKS.bronze;
  const cards = [];
  for (let i = 0; i < P.size; i++) cards.push(genCard({ w: P.w, power: P.power, minR: P.guar && i === P.size - 1 ? P.guar : 0 }));
  cards.sort((a, b) => a.r - b.r || !!a.p - !!b.p);
  const isNew = cards.map(c => !S.coll[c.id]);
  cards.forEach(c => S.coll[c.id] = (S.coll[c.id] || 0) + 1);
  S.stats.packs++; save();
  const drop = packDrop(kind);
  if (cards.some(c => c.r >= 4)) unlockAch('legend_pull');
  checkAchievements();
  if (!backUrl) backUrl = backCanvas.toDataURL('image/png');
  $('packBox').innerHTML = `<h2 style="color:${P.col}">📦 ${P.name}</h2><p>${P.size} cards${P.guar ? ` · guaranteed ${RARITY[P.guar].name} or better` : ''}</p>
    <div class="packrow">${cards.map((c, i) => `<div class="pc" style="--c:${RARITY[c.r].hex}"><div class="in"><div class="b"><img src="${backUrl}" alt=""></div>
      <div class="f"><img src="${cardImg(c)}" alt=""></div></div>${isNew[i] ? '<span class="new">NEW</span>' : ''}
      <div class="rn" style="color:${c.p ? '#7ffcff' : RARITY[c.r].hex}">${RARITY[c.r].name}${c.p ? ' ⚡' : ''}</div></div>`).join('')}</div>
    <p class="hint" id="packHint">Tap to reveal faster</p><div class="row" id="packBtns"></div>`;
  showScreen('packOv');
  SND.play('pack');
  const els = [...$('packBox').querySelectorAll('.pc')];
  packState = { els, cards, done: false, drop };
  packTimers.forEach(clearTimeout); packTimers = [];
  let t = 700;
  els.forEach((el, i) => {
    const c = cards[i], charge = c.r >= 2 || c.p ? 450 + 380 * c.r : 0;
    if (charge) { packTimers.push(setTimeout(() => { el.classList.add('charge'); SND.play('riser', charge / 1000, c.r); }, t)); t += charge; }
    packTimers.push(setTimeout(() => flipPc(el, c), t));
    t += 480;
  });
  packTimers.push(setTimeout(packDone, t + 150));
}
function flipPc(el, c) {
  if (el.classList.contains('flip')) return;
  el.classList.remove('charge'); el.classList.add('flip');
  if (c.r >= 1 || c.p) el.classList.add('glow');
  SND.play('swoosh'); SND.play('reveal', c.r);
  if (c.r === 4) flash(.7);
}
function packDone() {
  if (!packState || packState.done) return;
  packState.done = true;
  packTimers.forEach(clearTimeout); packTimers = [];
  packState.els.forEach((el, i) => flipPc(el, packState.cards[i]));
  $('packHint').classList.add('hide');
  if (packState.drop) { const o = packState.drop; $('packHint').insertAdjacentHTML('afterend', `<p class="reward" style="border:2px solid ${RARE_COL[o.r]}">${o.ico} New outfit unlocked: <b>${o.name}</b></p>`); toastMsg(o.ico, 'NEW OUTFIT', o.name); }
  const n = S.packs.length;
  $('packBtns').innerHTML = (n ? `<button class="btn big" data-a="packs">📦 Open Next Pack (${n})</button>` : '') +
    `<button class="btn" data-a="deck">🛠️ Deck Builder</button><button class="btn" data-a="menu">Done</button>`;
}
$('packOv').addEventListener('click', e => { if (packState && !packState.done && !e.target.closest('[data-a]')) packDone(); });

// ---------- my cards & deck builder ----------
let cardsMode = 'cards', fEl = 'all', fR = 'all', fC = 'all', deckNote = '';
function openCards(mode, note = '') { cardsMode = mode; deckNote = note; renderCards(); showScreen('cardsOv'); }
const countIds = ids => ids.reduce((m, id) => (m[id] = (m[id] || 0) + 1, m), {});
const cardSort = (a, b) => ELEMENTS.indexOf(a.el) - ELEMENTS.indexOf(b.el) || b.r - a.r || b.num - a.num || a.c - b.c || !!b.p - !!a.p;
function canAdd(id) {
  const inDeck = countIds(S.deck), el = id.split('.')[0];
  return S.deck.length < DECK_SIZE && (inDeck[id] || 0) < (S.coll[id] || 0) && S.deck.filter(d => d.startsWith(el + '.')).length < MAX_EL;
}
function renderCards() {
  const owned = Object.keys(S.coll).filter(id => S.coll[id] > 0).map(cardFromId).sort(cardSort);
  const total = Object.values(S.coll).reduce((s, v) => s + v, 0);
  const list = owned.filter(c => (fEl === 'all' || c.el === fEl) && (fR === 'all' || (fR === 'p' ? !!c.p : c.r === +fR)) && (fC === 'all' || c.c === +fC));
  const inDeck = countIds(S.deck), deck = cardsMode === 'deck';
  const fb = (a, v, label, cur) => `<button class="btn ${cur === v ? 'sel' : ''}" data-a="${a}" data-v="${v}">${label}</button>`;
  const elc = ELEMENTS.map(e => `${EMOJI[e]} ${S.deck.filter(d => d.startsWith(e + '.')).length}`).join(' · ');
  const prob = deckProblem();
  $('cardsBox').innerHTML = `<h2>${deck ? '🛠️ Deck Builder' : '🃏 My Cards'}</h2>
    <p>You own <b>${total}</b> cards (${owned.length} different).${deck ? '' : ' Win matches to earn card packs.'}</p>
    ${deck ? `<div class="deckbar"><b>Deck ${S.deck.length}/${DECK_SIZE}</b><span>${elc}</span>
      <button class="btn" data-a="autodeck">✨ Auto-build</button><button class="btn" data-a="cleardeck">🗑️ Clear</button></div>
      <p class="${prob ? 'warn' : ''}" style="${prob ? '' : 'color:#7dff8a;font-weight:700'}">${prob || '✅ Your deck is ready!'}</p>
      ${deckNote && prob ? `<p class="warn">${deckNote}</p>` : ''}
      <p class="hint">Tap a card in your deck to remove it. Tap a card below to add it. Max ${MAX_EL} of one element. You need 3 colors of one element for a set!</p>
      <div class="cgrid dgrid">${S.deck.length ? S.deck.slice().sort((a, b) => cardSort(cardFromId(a), cardFromId(b))).map(id =>
        `<div class="ci" data-a="rm" data-v="${id}" title="${cardName(cardFromId(id))}"><img src="${cardImg(cardFromId(id))}" alt=""></div>`).join('') : '<div class="empty">Your deck is empty.</div>'}</div>
      <h3>Your collection</h3>` : ''}
    <div class="filters">${fb('fel', 'all', 'All', fEl)}${ELEMENTS.map(e => fb('fel', e, EMOJI[e], fEl)).join('')}</div>
    <div class="filters">${fb('frar', 'all', 'All', fR)}${RARITY.map((R, i) => fb('frar', String(i), `<span class="rar" style="background:${R.hex}">${R.name}</span>`, fR)).join('')}${fb('frar', 'p', '⚡ Power', fR)}</div>
    <div class="filters">${fb('fcol', 'all', 'Any color', fC)}${COLORS.map((C, i) => fb('fcol', String(i), `<span class="dot" style="background:${C.hex}"></span>${C.name}`, fC)).join('')}</div>
    <div class="cgrid">${list.length ? list.map(c => {
      const id = c.id, have = S.coll[id], used = inDeck[id] || 0;
      return `<div class="ci ${deck && !canAdd(id) ? 'out' : ''}" ${deck ? `data-a="add" data-v="${id}"` : ''} title="${cardName(c)}">
        <img src="${cardImg(c)}" alt="${cardName(c)}"><span class="cnt">×${have}</span>${used ? `<span class="ind">${used} in deck</span>` : ''}</div>`;
    }).join('') : '<div class="empty">No cards match these filters.</div>'}</div>
    <div class="row"><button class="btn big" data-a="menu">Done</button></div>`;
}
function autoDeck() {
  const pool = [];
  for (const id in S.coll) for (let i = 0; i < S.coll[id]; i++) pool.push(cardFromId(id));
  const ranked = {};
  for (const el of ELEMENTS) {
    const mine = pool.filter(c => c.el === el).sort((a, b) => b.num - a.num || !!b.p - !!a.p);
    const first = [], seen = new Set();
    for (const c of mine) if (!seen.has(c.r)) { seen.add(c.r); first.push(c); } // one of each color first, for sets
    ranked[el] = [...first, ...mine.filter(c => !first.includes(c))];
  }
  const deck = [];
  let added = true;
  while (deck.length < DECK_SIZE && added) {
    added = false;
    for (const el of ELEMENTS) {
      if (deck.length >= DECK_SIZE) break;
      if (deck.filter(c => c.el === el).length >= MAX_EL || !ranked[el].length) continue;
      deck.push(ranked[el].shift()); added = true;
    }
  }
  S.deck = deck.map(c => c.id);
  save();
}

// ---------- customize ----------
function openCustom() {
  showScreen('custOv');
  renderCustom();
  playerPeng.showcase = true;
}
let custTab = 'outfits';
function renderCustom() {
  const tabs = [['outfits', '👕 Outfits'], ['color', '🎨 Body'], ['head', '🎩 Head'], ['wear', '👘 Wear'], ['back', '🎒 Extra'], ['hand', '✋ Held'], ['band', '🎀 Headband'], ['celeb', '🎉 Victory']];
  const lockTag = t => `<span class="lk">🔒</span><span class="lkt">${t}</span>`;
  let body = '';
  if (custTab === 'outfits') {
    body = `<div class="ogrid">${OUTFITS.map(o => { const ok = outfitUnlocked(o), on = Object.entries(o.pieces).every(([sl, id]) => S.cust[sl] === id);
      return `<button class="it oc ${on ? 'sel' : ''} ${ok ? '' : 'locked'}" style="--rc:${RARE_COL[o.r]}" ${ok ? `data-a="outfit" data-v="${o.id}"` : 'disabled'}><span class="ic">${o.ico}</span>${o.name}<span class="rr">${RARITY[o.r].name}</span>${ok ? '' : lockTag(condText(o.cond, o))}</button>`; }).join('')}</div>
      <div class="row"><button class="btn" data-a="outfit" data-v="none">Take off outfit</button></div>`;
  } else if (custTab === 'color') {
    body = `<p class="hint">Pick a preset or any color you like.</p><div class="sw">${BODY_PRESETS.map(c => `<button class="swc ${S.cust.body === c ? 'sel' : ''}" style="background:${hex(c)}" data-a="bodycol" data-v="${c}" title="${hex(c)}"></button>`).join('')}</div>
      <div class="setrow"><label for="bodyPick">🎨 Any color</label><input type="color" id="bodyPick" value="${hex(S.cust.body)}"></div>`;
  } else if (SLOTS[custTab]) {
    const slot = custTab, seen = new Set(), opts = [];
    ITEMS.filter(it => it.slot === slot).forEach(it => { seen.add(it.id); opts.push({ id: it.id, name: it.name, ico: it.ico, ok: unlocked(it), lock: lockText(it) }); });
    OUTFITS.forEach(o => { const id = o.pieces[slot]; if (id && !seen.has(id)) { seen.add(id); opts.push({ id, name: PIECE_NAMES[id] || o.name, ico: o.ico, ok: outfitUnlocked(o), lock: condText(o.cond, o) }); } });
    body = `<div class="sw"><button class="it ${!S.cust[slot] ? 'sel' : ''}" data-a="piece" data-v="${slot}:"><span class="ic">🚫</span>None</button>${opts.map(o =>
      `<button class="it ${S.cust[slot] === o.id ? 'sel' : ''} ${o.ok ? '' : 'locked'}" ${o.ok ? `data-a="piece" data-v="${slot}:${o.id}"` : 'disabled'}><span class="ic">${o.ico}</span>${o.name}${o.ok ? '' : lockTag(o.lock)}</button>`).join('')}</div>`;
  } else if (custTab === 'band') {
    body = `<div class="sw">${BAND_COLORS.map(b => { const ok = unlocked(b);
      return `<div style="text-align:center"><button class="swc ${S.cust.band === b.id ? 'sel' : ''} ${ok ? '' : 'locked'}" style="background:${hex(b.c)}" ${ok ? `data-a="band" data-v="${b.id}"` : 'disabled'} title="${b.name}">${ok ? '' : '<span class="lk">🔒</span>'}</button><div class="lkt">${ok ? b.name : lockText(b)}</div></div>`; }).join('')}</div>`;
  } else {
    body = `<div class="sw"><button class="it ${S.cust.celebrate === 'random' ? 'sel' : ''}" data-a="celeb" data-v="random"><span class="ic">🎲</span>Random</button>${CELEBS.map(c => { const ok = condOK(c.cond);
      return `<button class="it ${S.cust.celebrate === c.id ? 'sel' : ''} ${ok ? '' : 'locked'}" ${ok ? `data-a="celeb" data-v="${c.id}"` : 'disabled'}><span class="ic">${c.ico}</span>${c.name}${ok ? '' : lockTag(condText(c.cond))}</button>`; }).join('')}</div>
      <div class="row"><button class="btn" data-a="celeb" data-v="${S.cust.celebrate}">▶ Preview</button></div>`;
  }
  $('custBox').innerHTML = `<h2>🎨 Customize</h2><div class="tabs">${tabs.map(([k, l]) => `<button class="btn ${custTab === k ? 'sel' : ''}" data-a="ctab" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="ctab">${body}</div><p class="hint">🔒 Locked items show how to unlock them.</p><button class="btn big" data-a="menu">Done</button>`;
  const bp = $('bodyPick');
  if (bp) { bp.oninput = e => { S.cust.body = parseInt(e.target.value.slice(1), 16); setLook(playerPeng, playerLook()); }; bp.onchange = () => { save(); unlockAch('dress'); renderCustom(); }; }
}
function wearChanged(emote) { save(); setLook(playerPeng, playerLook()); unlockAch('dress'); if (emote) pAct(playerPeng, emote); renderCustom(); }

// ---------- stats ----------
function openStats() {
  const st = S.stats, total = st.wins + st.losses + st.draws;
  const rate = total ? Math.round(st.wins / total * 100) : 0;
  const pl = st.played, favEl = ELEMENTS.reduce((a, b) => pl[b] > pl[a] ? b : a);
  const fav = pl[favEl] ? `${EMOJI[favEl]} ${favEl[0].toUpperCase() + favEl.slice(1)} <small style="display:inline">(${pl[favEl]} played)</small>` : '—';
  const owned = Object.keys(S.coll).filter(id => S.coll[id] > 0).map(cardFromId)
    .sort((a, b) => b.r - a.r || !!b.p - !!a.p || b.num - a.num);
  const rare = owned[0];
  const dj = ['classic', 'fire', 'water', 'snow', 'sensei'].map(d => `${DOJOS[d].name}: <b>${st.dojo[d] || 0}</b>`).join(' · ');
  const bl = [...BOSSES, SENSEI].map(B => `<span class="${S.bosses.includes(B.id) ? 'on' : ''}">${S.bosses.includes(B.id) ? '✅' : '🔒'} ${B.name}</span>`).join('');
  $('statsBox').innerHTML = `<h2>📊 Stats</h2>
    <div class="stats">
      <div class="stat"><small>Wins</small><b>${st.wins}</b></div>
      <div class="stat"><small>Losses</small><b>${st.losses}</b>${st.draws ? ` <small style="display:inline">· ${st.draws} draws</small>` : ''}</div>
      <div class="stat"><small>Win rate</small><b>${rate}%</b></div>
      <div class="stat"><small>Best win streak</small><b>${st.best}</b> <small style="display:inline">(now ${st.streak})</small></div>
      <div class="stat"><small>Favorite element</small><b>${fav}</b></div>
      <div class="stat"><small>Packs opened</small><b>${st.packs}</b></div>
      <div class="stat full" style="display:flex;gap:10px;align-items:center">${rare ? `<img src="${cardImg(rare)}" style="width:64px;border-radius:6px" alt="">` : ''}
        <div><small>Rarest card owned</small><b style="color:${rare ? RARITY[rare.r].hex : '#fff'}">${rare ? cardName(rare) : '—'}</b><br><small style="display:inline">${rare ? MOVES[rare.el][rare.m][0] : ''}</small></div></div>
      <div class="stat full"><small>Matches played in each dojo</small>${dj}</div>
      <div class="stat full"><small>Bosses beaten: ${S.bosses.length}/${BOSSES.length + 1}</small><div class="bosslist">${bl}</div></div>
    </div>
    <div class="row"><button class="btn big" data-a="menu">Done</button></div>`;
  showScreen('statsOv');
}

// ---------- clans: choose a home dojo ----------
function applyTheme() {
  const c = S.clan ? CLANS[S.clan] : null, r = document.documentElement.style;
  r.setProperty('--clan', c ? c.color : '#ffd76a'); r.setProperty('--clan2', c ? c.soft : '#ffd76a');
}
function openClanSelect() {
  state = 'menu'; hideScreens(); hudEl.style.visibility = bottomEl.style.visibility = 'hidden';
  const tmp = makePenguin(); tmp.baseX = 0; tmp.rotY = 0;
  const shots = {};
  for (const d of ELEMENTS) {
    const o = OUTFITS.find(x => x.id === CLANS[d].outfit);
    setLook(tmp, { band: 0xd8343a, body: S.cust.body, emblem: d, ...o.pieces }); setBelt(tmp, S.belt);
    tmp.act = null; animPenguin(tmp, 1 / 60);
    shots[d] = snapPortrait(tmp, 'happy', { body: true });
  }
  disposeObj(tmp.g); scene.remove(tmp.blob);
  $('clanBox').innerHTML = `<h1>Choose your home dojo</h1><p>Your home dojo is your clan. You earn your belts there first, then challenge the other dojos.</p>
    <div class="clans">${ELEMENTS.map(d => { const C = CLANS[d], sig = cardFromId(C.sig);
      return `<div class="clan" style="--cc:${C.color}"><div class="ce">${C.emblem}</div><h2>${C.name}</h2><div class="cs">${C.style}</div>
        <div class="cimgs"><img src="${shots[d]}" alt="${C.clan} outfit"><img class="ccard" src="${cardImg(sig)}" alt="${MOVES[d][5][0]}"></div>
        <p>${C.desc}</p><p class="hint">You get: the ${OUTFITS.find(x => x.id === C.outfit).name} and the legendary <b>${MOVES[d][5][0]}</b> card.</p>
        <button class="btn big" style="background:linear-gradient(${C.soft},${C.color});color:#1a0f08" data-a="joinclan" data-v="${d}">${C.emblem} Join the ${C.clan}</button></div>`; }).join('')}</div>`;
  showScreen('clanOv');
}
function joinClan(d) {
  const C = CLANS[d], o = OUTFITS.find(x => x.id === C.outfit);
  S.clan = d;
  ['head', 'wear', 'back', 'hand'].forEach(k => S.cust[k] = o.pieces[k] || null);
  S.coll[C.sig] = (S.coll[C.sig] || 0) + 1;
  // swap the weakest card of that element in the deck for the legendary
  const mine = S.deck.map((id, i) => ({ c: cardFromId(id), i })).filter(x => x.c.el === d).sort((a, b) => a.c.num - b.c.num);
  if (S.deck.length >= DECK_SIZE && mine.length) S.deck[mine[0].i] = C.sig; else if (S.deck.length < DECK_SIZE) S.deck.push(C.sig);
  save(); applyTheme(); setLook(playerPeng, playerLook());
  toastMsg(C.emblem, 'YOU JOINED', C.clan); SND.play('fanfare');
  goMenu();
}
// ---------- dojo map ----------
let mapSel = null;
function dojoStatus(d) {
  if (d === 'classic') return { t: 'Free play · no belts here', s: 'open' };
  if (d === 'sensei') return allMastered() || S.master ? { t: S.grand ? '🌟 Grandmaster!' : 'Sensei awaits you', s: S.grand ? 'done' : 'open' } : { t: '🔒 Master all three dojos', s: 'lock' };
  if (d === S.clan) return S.belt >= 8 ? { t: `🏠 Home · 👑 Mastered`, s: 'done' } : { t: `🏠 Home · ${chip(S.belt)} ${progressText()}`, s: 'open' };
  if (!S.clan || S.belt < 8) return { t: `🔒 ${S.clan ? 'Reach black belt at home first' : 'Choose a home dojo first'}`, s: 'lock' };
  const R = S.rivals[d];
  return R.master ? { t: '👑 Mastered', s: 'done' } : { t: `${rivalChip(R.belt)} ${R.belt < 3 ? `${R.wins}/3 wins to the next test` : `Challenge ${MASTERS[d].name}!`}`, s: 'open' };
}
function openMap(sel) {
  mapSel = sel || mapSel || S.clan || 'classic';
  const nodes = [['classic', 50, 52, '🥋', 'Classic Dojo'], ['fire', 22, 30, '🌋', 'Fire Dojo'], ['water', 22, 78, '🌊', 'Water Dojo'], ['snow', 78, 30, '🏔️', 'Snow Dojo'], ['sensei', 78, 76, '⛩️', "Sensei's Temple"]];
  const st = dojoStatus(mapSel), d = mapSel, btns = [];
  if (st.s !== 'lock') {
    if (d === 'classic') btns.push(`<button class="btn big" data-a="train" data-v="classic">▶ Free play</button>`);
    else if (d === 'sensei') btns.push(`<button class="btn big sensei" data-a="sensei">🧙 ${S.master ? 'Rematch' : 'Challenge'} Sensei</button>`);
    else if (d === S.clan) { btns.push(`<button class="btn big" data-a="train" data-v="${d}">▶ Train at home</button>`); if (testReady()) btns.push(`<button class="btn big boss" data-a="test">🥋 Belt Test: vs ${BOSSES[S.belt].name}</button>`); }
    else { btns.push(`<button class="btn big" data-a="train" data-v="${d}">▶ Train here</button>`);
      if (rivalReady(d)) btns.push(`<button class="btn big boss" data-a="rivaltest" data-v="${d}">🥋 Belt Test: vs ${RIVALS[d][S.rivals[d].belt].name}</button>`);
      if (masterReady(d)) btns.push(`<button class="btn big boss" data-a="masterfight" data-v="${d}">👑 Challenge ${MASTERS[d].name}</button>`); }
  }
  const earned = ELEMENTS.includes(d) ? (() => { const C = CLANS[d], R = S.rivals[d];
    return `<div class="earned"><span class="${S.coll[C.sig] ? 'on' : ''}">🃏 ${MOVES[d][5][0]}</span><span class="${outfitUnlocked(OUTFITS.find(o => o.id === C.outfit)) ? 'on' : ''}">👘 ${C.clan} style</span><span class="${S.clan === d || R.master ? 'on' : ''}">${C.emblem} Emblem</span></div>`; })() : '';
  const bonus = DOJO_EL[d] ? `${EMOJI[DOJO_EL[d]]} cards +1 here` : d === 'sensei' ? 'A random element gets +2 each round' : 'No bonus: pure skill';
  $('mapBox').innerHTML = `<h2>🗺️ Dojo Map</h2>
    <div class="map">${nodes.map(([id, x, y, ico, name]) => { const s = dojoStatus(id);
      return `<button class="node ${s.s} ${mapSel === id ? 'sel' : ''} ${S.clan === id ? 'home' : ''}" style="left:${x}%;top:${y}%" data-a="mapsel" data-v="${id}"><span class="ni">${ico}</span><b>${name}</b><small>${s.s === 'lock' ? '🔒' : s.s === 'done' ? '👑' : S.clan === id ? '🏠' : ''}</small></button>`; }).join('')}</div>
    <div class="mapinfo"><h3>${nodes.find(n => n[0] === d)[4]}</h3><p>${st.t}</p><p class="hint">${bonus}</p>${earned}${btns.join('')}</div>
    <div class="row"><button class="btn" data-a="menu">Back</button></div>`;
  showScreen('mapOv');
}

// ---------- boss loadout: pick 7 cards (and restocks of 4, 3, 2) ----------
let LO = null, flipImgUrl = '';
function flipCardImg() {
  if (flipImgUrl) return flipImgUrl;
  const c = document.createElement('canvas'); c.width = 200; c.height = 280; const g = c.getContext('2d');
  rr(g, 0, 0, 200, 280, 16); g.fillStyle = '#ffd76a'; g.fill(); rr(g, 8, 8, 184, 264, 12);
  const gr = g.createLinearGradient(0, 0, 0, 280); gr.addColorStop(0, '#4a3a8b'); gr.addColorStop(1, '#24184a'); g.fillStyle = gr; g.fill();
  g.textAlign = 'center'; g.font = '80px "Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.fillText('🔄', 100, 150);
  g.fillStyle = '#ffd76a'; g.font = '900 34px system-ui,sans-serif'; g.fillText('FLIP', 100, 225);
  return flipImgUrl = c.toDataURL();
}
function openLoadout(n, isRestock) {
  LO = { n, isRestock, picks: [], flip: false, fEl: 'all' };
  renderLoadout();
  $('loadoutOv').classList.remove('hide');
}
const loLeft = id => available(id) - LO.picks.filter(x => x === id).length;
function loMax() {
  const flipOK = !BF.hasFlip && !BF.flipSpent;
  const total = Object.keys(S.coll).reduce((s, id) => s + Math.max(0, available(id)), 0);
  return Math.min(LO.n, total + (flipOK ? 1 : 0));
}
function renderLoadout() {
  const B = boss, t = B.tend, n = LO.n, flipOK = !BF.hasFlip && !BF.flipSpent;
  const owned = Object.keys(S.coll).filter(id => available(id) > 0).map(cardFromId).sort(cardSort);
  const list = owned.filter(c => LO.fEl === 'all' || c.el === LO.fEl);
  const count = LO.picks.length + (LO.flip ? 1 : 0), max = loMax();
  const fb = (v, label) => `<button class="btn ${LO.fEl === v ? 'sel' : ''}" data-a="lofel" data-v="${v}">${label}</button>`;
  $('loadoutBox').innerHTML = `<h2>${LO.isRestock ? `🔄 Restock #${BF.restock}` : '🎴 Boss Loadout'}</h2>
    <p>${LO.isRestock ? `Pick <b>${n}</b> new cards. Cards you already played are gone for this fight.` : `Pick <b>${n}</b> cards to fight <b>${B.name}</b>. Cards don't refill: every card you play is gone until the fight ends. First to ${BOSS_WINS} round wins.`}</p>
    <div class="bossinfo"><div class="bi"><b style="color:${B.color}">${B.name}</b> <small>${B.title}</small><br><small>${B.rule}</small></div>
      <div class="tend"><small>Plays mostly</small>${ELEMENTS.map(e => `<div><span>${EMOJI[e]}</span><i><b style="width:${Math.round(t[e] * 100)}%"></b></i><small>${Math.round(t[e] * 100)}%</small></div>`).join('')}</div></div>
    ${BF.restock ? `<p>Score: You <b>${playerColl.length}</b>/${BOSS_WINS} – <b>${oppColl.length}</b>/${BOSS_WINS} ${B.name}${hand.length ? ` · you still hold ${hand.length} card${hand.length > 1 ? 's' : ''}` : ''}</p>` : ''}
    <div class="deckbar"><b>${count}/${n}</b><span>chosen</span><button class="btn" data-a="loauto">✨ Auto-pick</button><button class="btn" data-a="loclear">🗑️ Clear</button></div>
    <div class="cgrid dgrid">${LO.picks.map((id, i) => `<div class="ci" data-a="lorm" data-v="${i}" title="${cardName(cardFromId(id))}"><img src="${cardImg(cardFromId(id))}" alt=""></div>`).join('')}${LO.flip ? `<div class="ci" data-a="loflip" title="Flip card"><img src="${flipCardImg()}" alt=""></div>` : ''}${count ? '' : '<div class="empty">Tap cards below to add them.</div>'}</div>
    <h3>Your cards</h3>
    <div class="filters">${fb('all', 'All')}${ELEMENTS.map(e => fb(e, EMOJI[e])).join('')}</div>
    <div class="cgrid">${flipOK && !LO.flip ? `<div class="ci ${count >= n ? 'out' : ''}" data-a="loflip" title="The Flip card counts as one of your cards"><img src="${flipCardImg()}" alt=""><span class="ind">Flip card</span></div>` : ''}${list.map(c => { const left = loLeft(c.id);
      return `<div class="ci ${left <= 0 || count >= n ? 'out' : ''}" data-a="loadd" data-v="${c.id}" title="${cardName(c)}"><img src="${cardImg(c)}" alt=""><span class="cnt">×${Math.max(0, left)}</span></div>`; }).join('')}</div>
    <button class="btn big boss" data-a="lofight" ${count === max && max > 0 ? '' : 'disabled'}>${LO.isRestock ? '⚔️ Continue the fight' : '⚔️ Fight!'}</button>`;
}
function loAuto() {
  LO.picks = []; LO.flip = false;
  const by = {};
  for (const e of ELEMENTS) { by[e] = []; for (const id in S.coll) { const c = cardFromId(id); if (c.el !== e) continue; for (let k = 0; k < available(id); k++) by[e].push(c); } by[e].sort((a, b) => b.num - a.num || !!b.p - !!a.p); }
  const max = loMax(), counter = ELEMENTS.slice().sort((a, b) => boss.tend[b] - boss.tend[a]).map(e => ELEMENTS.find(x => BEATS[x] === e));
  let i = 0;
  while (LO.picks.length < max && ELEMENTS.some(e => by[e].length)) { const e = counter[i++ % 3]; if (by[e].length) LO.picks.push(by[e].shift().id); }
}

// ---------- actions ----------
function action(a, v) {
  if (a === 'play') return startMatch('normal');
  if (a === 'test') return testReady() && startMatch('boss', BOSSES[S.belt]);
  if (a === 'sensei') return (allMastered() || S.master) && startMatch('sensei', SENSEI);
  if (a === 'fight') { if (state !== 'intro') return; if (BF) { state = 'loadout'; return openLoadout(LOADOUT, false); } return begin(); }
  if (a === 'menu') {
    if (paused) { $('rulesOv').classList.add('hide'); return; } // "Back" from how-to-play inside the pause menu
    return goMenu();
  }
  if (a === 'packs') return openPacks();
  if (a === 'cards') return openCards('cards');
  if (a === 'deck') return openCards('deck');
  if (a === 'custom') return openCustom();
  if (a === 'stats') return openStats();
  if (a === 'rules') return paused ? $('rulesOv').classList.remove('hide') : showScreen('rulesOv');
  if (a === 'mute') { SND.setMuted(!S.muted); document.querySelectorAll('[data-a="mute"]').forEach(b => b.textContent = muteLabel()); return; }
  if (a === 'resume') return togglePause();
  if (a === 'joinclan') return joinClan(v);
  if (a === 'clan') return openClanSelect();
  if (a === 'map') return openMap();
  if (a === 'mapsel') return openMap(v);
  if (a === 'train') return startMatch('normal', null, { dojo: v });
  if (a === 'rivaltest') return rivalReady(v) && startMatch('rival', RIVALS[v][S.rivals[v].belt]);
  if (a === 'masterfight') return masterReady(v) && startMatch('master', MASTERS[v]);
  if (a === 'loadd') { if (LO.picks.length + LO.flip < LO.n && loLeft(v) > 0) LO.picks.push(v); else SND.play('buzz'); return renderLoadout(); }
  if (a === 'lorm') { LO.picks.splice(+v, 1); return renderLoadout(); }
  if (a === 'loflip') { if (LO.flip) LO.flip = false; else if (LO.picks.length < LO.n) LO.flip = true; return renderLoadout(); }
  if (a === 'loauto') { loAuto(); return renderLoadout(); }
  if (a === 'loclear') { LO.picks = []; LO.flip = false; return renderLoadout(); }
  if (a === 'lofel') { LO.fEl = v; return renderLoadout(); }
  if (a === 'lofight') { $('loadoutOv').classList.add('hide'); let ids = LO.picks;
    if (!ids.length && !LO.flip) { ids = [genCard({ r: 0 }), genCard({ r: 0 })].map(c => { S.coll[c.id] = (S.coll[c.id] || 0) + 1; return c.id; }); }
    return applyLoadout(ids, LO.flip); }
  if (a === 'settings') return openSettings(paused);
  if (a === 'setback') { $('setOv').classList.add('hide'); return; }
  if (a === 'quality') { S.settings.quality = v; save(); applyQuality(); return openSettings(paused); }
  if (a === 'ach') return openAch();
  if (a === 'quit') { paused = false; SND.setDuck(1); $('pauseOv').classList.add('hide'); return end('lose', 'You quit the match.'); }
  if (a === 'fel') { fEl = v; return renderCards(); }
  if (a === 'frar') { fR = v; return renderCards(); }
  if (a === 'fcol') { fC = v; return renderCards(); }
  if (a === 'add') { if (canAdd(v)) { S.deck.push(v); save(); } else SND.play('buzz'); return renderCards(); }
  if (a === 'rm') { const i = S.deck.indexOf(v); if (i >= 0) { S.deck.splice(i, 1); save(); } return renderCards(); }
  if (a === 'autodeck') { autoDeck(); return renderCards(); }
  if (a === 'cleardeck') { S.deck = []; save(); return renderCards(); }
  if (a === 'band') { S.cust.band = v; return wearChanged('nod'); }
  if (a === 'ctab') { custTab = v; return renderCustom(); }
  if (a === 'piece') { const [slot, id] = v.split(':'); if (!id || pieceUnlocked(id)) S.cust[slot] = id || null; return wearChanged('bounce'); }
  if (a === 'outfit') {
    if (v === 'none') ['head', 'wear', 'back', 'hand'].forEach(k => S.cust[k] = null);
    else { const o = OUTFITS.find(x => x.id === v); if (o && outfitUnlocked(o)) ['head', 'wear', 'back', 'hand'].forEach(k => S.cust[k] = o.pieces[k] || null); }
    return wearChanged('spinpose');
  }
  if (a === 'bodycol') { S.cust.body = +v; return wearChanged('nod'); }
  if (a === 'celeb') { S.cust.celebrate = v; save(); celebrate(playerPeng, true); return renderCustom(); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  SND.init();
  if (!['add', 'rm'].includes(b.dataset.a)) SND.play('click');
  else SND.play('swoosh', .15);
  action(b.dataset.a, b.dataset.v);
});

// ---------- input ----------
const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
function handIndexAt(e) {
  pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, uiCam);
  const hit = raycaster.intersectObjects(hand.map(o => o.front))[0];
  return hit ? hand.findIndex(o => o.front === hit.object) : -1;
}
addEventListener('pointerdown', () => SND.init(), true);
const hover = { o: null, u: .5, v: .5 };
renderer.domElement.addEventListener('pointermove', e => {
  hover.o = null;
  if (state !== 'pick' || paused || e.pointerType !== 'mouse') return;
  pointer.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, uiCam);
  const hit = raycaster.intersectObjects(hand.map(o => o.front))[0];
  if (hit) { const i = hand.findIndex(o => o.front === hit.object); hover.o = hand[i]; hover.u = hit.uv.x; hover.v = hit.uv.y; if (i !== selIdx) { selIdx = i; layoutHand(); SND.play('hover'); } }
});
renderer.domElement.addEventListener('pointerdown', e => {
  if (state !== 'pick' || paused) return;
  const i = handIndexAt(e);
  if (i >= 0) { selIdx = i; play(i); }
});
$('titleOv').addEventListener('pointerdown', () => leaveTitle());
evOv.addEventListener('pointerdown', e => { if (ev && ev.tap && !paused && !e.target.closest('[data-k]')) { e.preventDefault(); ev.tap(); } });
flipEl.addEventListener('pointerdown', e => { e.stopPropagation(); if (!paused) toggleFlip(); });
$('pauseBtn').addEventListener('pointerdown', e => { e.stopPropagation(); togglePause(); });
$('skipBtn').addEventListener('pointerdown', e => { e.stopPropagation(); CUT.skip = true; if (CUT.res) CUT.res(); $('skipBtn').classList.add('hide'); });
addEventListener('keydown', e => {
  SND.init();
  const k = e.key;
  if (state === 'title') { e.preventDefault(); return leaveTitle(); }
  if (k === 'Escape' || k === 'p' || k === 'P') {
    if (['pick', 'reveal', 'event'].includes(state)) togglePause();
    else if (state === 'menu' && openScreen() && openScreen() !== 'menuOv') goMenu();
    return;
  }
  if (paused) return;
  if (ev && ev.key) {
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(k)) { e.preventDefault(); if (!e.repeat) ev.key(k); }
    return;
  }
  const go = k === 'ArrowUp' || k === 'Enter';
  if (state === 'menu') { if (go && openScreen() === 'menuOv') { e.preventDefault(); action('play'); } return; }
  if (state === 'intro') { if (go) { e.preventDefault(); action('fight'); } return; }
  if (state === 'over') { if (go && now >= restartAt && openScreen() === 'endOv') { e.preventDefault(); action('play'); } return; }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(k)) return;
  e.preventDefault();
  if (state !== 'pick') return;
  if (k === 'ArrowLeft') selIdx = (selIdx - 1 + hand.length) % hand.length;
  else if (k === 'ArrowRight') selIdx = (selIdx + 1) % hand.length;
  else if (k === 'ArrowUp') return play(selIdx);
  else if (k === 'ArrowDown') return toggleFlip();
  layoutHand();
});
addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden && ['pick', 'reveal', 'event'].includes(state) && !paused) togglePause(); });

// ---------- loop ----------
const clock = new THREE.Clock();
function tick() {
  requestAnimationFrame(tick);
  const realDt = clock.getDelta(), dt = Math.min(realDt, .05);
  perfMonitor(realDt);
  if (!paused) {
    updateReal(dt);
    const gdt = gameDt(dt);
    now += gdt;
    const due = sched.filter(s => s.t <= now).sort((a, b) => a.t - b.t);
    sched = sched.filter(s => s.t > now);
    due.forEach(s => s.fn());

    if (state === 'pick') {
      const before = Math.ceil(pickLeft);
      pickLeft = Math.max(0, pickLeft - dt);
      if (Math.ceil(pickLeft) !== before) { updateTime(); if (pickLeft <= 5 && pickLeft > 0) SND.play('click'); }
      if (pickLeft <= 0) autoPlay();
    }
    if (ev && ev.update) ev.update(dt);
    // Phantom keeps teleporting around the dojo
    if (boss && boss.id === 'phantom' && state === 'pick') {
      phantomT -= dt;
      if (phantomT <= 0) {
        phantomT = rnd(2.5, 4.5);
        smoke(oppPeng.baseX + oppPeng.offX); oppPeng.offX = rnd(-1, .3); smoke(oppPeng.baseX + oppPeng.offX);
        SND.play('swoosh', .12);
      }
    }
    for (let i = fx.length - 1; i >= 0; i--) if (!fx[i].update(gdt)) fx.splice(i, 1);
    updateParticles(gdt, now);

    const inM = hand.length > 0 && ['pick', 'reveal', 'event', 'vs', 'intro'].includes(state);
    deckPiles.o.visible = inM && !BF; deckPiles.p.visible = inM && L.pileRoom && !BF;
    const k = 1 - Math.exp(-dt * 12);
    for (const o of allCards) {
      o.grp.position.lerp(o.pos, k);
      const hv = hover.o === o && o.lit;
      o.tiltX += ((hv ? (hover.v - .5) * -.55 : 0) - o.tiltX) * k; o.tiltY += ((hv ? (hover.u - .5) * .6 : 0) - o.tiltY) * k;
      o.grp.rotation.x = o.tiltX;
      o.grp.rotation.y += (o.rotY + o.tiltY - o.grp.rotation.y) * k;
      o.grp.rotation.z += (o.rotZ - o.grp.rotation.z) * k;
      o.shine.material.opacity += ((hv ? .5 : 0) - o.shine.material.opacity) * k; shineTex.offset.x = hv ? -(hover.u - .5) * 1.2 : shineTex.offset.x;
      if (o.holo) { o.holo.material.uniforms.op.value = o.faceUp ? o.curOp : 0; o.holo.material.uniforms.tilt.value.set(o.tiltY, o.tiltX); }
      if (o.shake > 0) { o.shake -= dt; o.grp.rotation.z = Math.sin(now * 70) * .09; }
      o.grp.scale.setScalar(o.grp.scale.x + (o.scale - o.grp.scale.x) * k);
      o.curOp += (o.opacity - o.curOp) * k;
      o.mats.forEach(m => m.opacity = o.curOp);
      // selection glow is yellow; face-up rare and power cards pulse in their color
      const R = RARITY[o.card.r], base = o.card.p ? Math.max(.55, R.glow) : R.glow;
      const target = o.lit ? .95 : o.faceUp ? base * (.7 + .3 * Math.sin(now * 3 + o.phase)) : 0;
      if (o.lit) o.gm.color.set('#ffe066'); else if (o.card.p) o.gm.color.set('#7ffcff');
      else if (o.card.r === 4) o.gm.color.setHSL((now * .15 + o.phase) % 1, .9, .6); else o.gm.color.set(FRAME_GLOW[o.card.r] || '#ffffff');
      o.gm.opacity += (target * o.curOp - o.gm.opacity) * k;
    }
    animPenguin(playerPeng, gdt);
    animPenguin(oppPeng, gdt);
    updateDojo(gdt, now);
    if (state === 'title') titleUpdate(gdt, now);
    updateCam(dt);
  }
  composer.render();
}

applyQuality();
resize();
updateHUD();
updateFlipUI();
applyTheme();
setDojo('classic');
try { renderer.compile(scene, camera); } catch (e) {}
if (window.__fast) goMenu(); else showTitle();
tick();
setTimeout(() => showLoading(false), window.__fast ? 0 : 400);
</script>
</body>
</html>
