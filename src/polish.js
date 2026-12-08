
// ---------- loading screen with tips ----------
const TIPS = [
  '<b>Fire</b> melts snow, <b>snow</b> freezes water, <b>water</b> puts out fire.',
  'Win a round with a <b>power card</b> ⚡ to set off its power.',
  'A set is 3 of one element in <b>3 different colors</b>, or one of each element in 3 different colors.',
  'You have <b>20 seconds</b> to pick a card. Run out and a random card is played.',
  'Boss fights are <b>first to 5</b>. Pick your 7-card loadout wisely: cards do not refill!',
  'Save your <b>Flip card</b> for a round you would otherwise lose.',
  '<b>Legendary</b> cards unleash a cinematic ultimate move.',
  'Win 3 matches at a belt to unlock the <b>Belt Test</b>.',
  'In the <b>Deck Builder</b> you can have up to 8 cards of one element.',
  'Rarer cards hit harder and have bigger attacks.',
  'A glowing red panel means that player is <b>one card from winning</b>.',
  'Every win earns a <b>card pack</b>. Tougher opponents give bigger packs.',
  'New headbands and gear unlock as you earn belts.',
  'Press <b>Esc</b> to pause at any time.',
];
function showLoading(on) {
  const el = $('loadOv');
  if (on) { el.classList.remove('hide', 'fade'); $('tip').innerHTML = pick(TIPS); }
  else { el.classList.add('fade'); setTimeout(() => el.classList.add('hide'), 420); }
}
setInterval(() => { const el = document.getElementById('loadOv'); if (el && !el.classList.contains('hide') && !el.classList.contains('fade')) document.getElementById('tip').innerHTML = pick(TIPS); }, 2800);

// ---------- title screen: logo, dancing penguins, press any key ----------
let titlePengs = [];
function showTitle() {
  state = 'title';
  hideScreens(); hudEl.style.visibility = bottomEl.style.visibility = 'hidden';
  setDojo('lobby'); SND.setTheme('eurobeat');
  opp = nextOpp; applyOpp(); setLook(playerPeng, playerLook()); setBelt(playerPeng, S.belt);
  $('titleOv').classList.remove('hide');
  $('pressTxt').textContent = isTouch ? 'Tap to start' : 'Press any key to start';
  titlePengs = [[-1.3, -2.3], [1.5, -2.7], [0, -3.6]].map(([x, z]) => {
    const p = makePenguin();
    setLook(p, randomFighter(pick(['fire', 'water', 'snow', 'classic'])));
    setBelt(p, Math.floor(Math.random() * 9)); p.baseX = x; p.baseZ = z; p.rotY = rnd(-.3, .3); p.idleT = rnd(.5, 2);
    return p;
  });
}
function titleUpdate(dt, t) {
  const a = Math.sin(t * .15) * .5;
  camAnim = null;
  CAMS.pos.set(Math.sin(a) * 2.2, 2.2 + Math.sin(t * .3) * .15, 7.4 - Math.abs(Math.sin(a)) * .6); camLook.set(0, .9, -1);
  for (const p of [...titlePengs, playerPeng, oppPeng]) {
    if (p !== playerPeng && p !== oppPeng) animPenguin(p, dt);
    if (!p.act && Math.random() < dt * .5) pAct(p, pick(['cheer', 'bounce', 'fistpump', 'spin', 'tap', 'stretch']), { dur: rnd(1, 2) });
  }
}
function leaveTitle() {
  if (state !== 'title') return;
  SND.init(); SND.play('slam');
  for (const p of titlePengs) { disposeObj(p.g); scene.remove(p.blob); }
  titlePengs = [];
  if (!S.look) openCreator(true); else if (!S.clan) openClanSelect(); else goMenu();
}

// ---------- vs screen before each match ----------
let vsTimer = 0;
function showVS(done) {
  const el = $('vsOv');
  const imgP = snapPortrait(playerPeng, 'smug', { body: true }), imgO = snapPortrait(oppPeng, boss ? 'intense' : 'focused', { body: true });
  const c1 = hex((BAND_COLORS.find(b => b.id === S.cust.band) || BAND_COLORS[0]).c), c2 = boss ? boss.color : hex(opp.look.band || 0x3b7bd8);
  el.style.setProperty('--c1', c1 + 'cc'); el.style.setProperty('--c2', c2 + 'cc');
  const emo = { classic: '🥋', fire: '🔥', water: '💧', snow: '❄️', sensei: '🧙' }[stageId] || '🌃';
  el.innerHTML = `<div class="side l"><img src="${imgP}" alt=""><div class="ttl">${S.master ? 'Master' : 'Challenger'}</div><div class="nm">You</div>${chip(S.belt)}</div>
    <div class="side r"><img src="${imgO}" alt=""><div class="ttl">${boss ? boss.title : 'Opponent'}</div><div class="nm">${opp.name}</div>${chip(opp.belt)}</div>
    <div class="vs">VS</div><div class="dj">${emo} ${DOJOS[stageId].name}</div>`;
  el.classList.remove('hide', 'out');
  SND.play('whoosh'); setTimeout(() => { SND.play('slam'); camShake(.2); }, 380);
  let fin = false;
  const go = () => { if (fin) return; fin = true; clearTimeout(vsTimer); el.classList.add('out'); setTimeout(() => { el.classList.add('hide'); done(); }, 330); };
  el.onclick = go;
  vsTimer = setTimeout(go, 2700);
}

// ---------- settings ----------
function openSettings(fromPause) {
  const s = S.settings, cap = w => w[0].toUpperCase() + w.slice(1);
  $('setBox').innerHTML = `<h2>⚙️ Settings</h2>
    <div class="setrow"><label for="setMus">🎵 Music volume</label><input type="range" id="setMus" min="0" max="100" value="${Math.round(s.music * 100)}"></div>
    <div class="setrow"><label for="setSfx">🔊 Sound effects</label><input type="range" id="setSfx" min="0" max="100" value="${Math.round(s.sfx * 100)}"></div>
    <div class="setrow"><label>🖥️ Graphics</label><div class="seg">${['auto', 'low', 'medium', 'high'].map(q => `<button class="btn ${s.quality === q ? 'sel' : ''}" data-a="quality" data-v="${q}">${cap(q)}</button>`).join('')}</div></div>
    <div class="setrow"><label for="setSkip">🎬 Skip legendary cutscenes</label><input type="checkbox" id="setSkip" ${s.skipCutscenes ? 'checked' : ''}></div>
    <div class="setrow"><label for="setRetro">📼 Retro filter (soft blur + grain)</label><input type="checkbox" id="setRetro" ${s.retro ? 'checked' : ''}></div>
    <div class="setrow"><label for="setCrt">📺 CRT scanlines</label><input type="checkbox" id="setCrt" ${s.crt ? 'checked' : ''}></div>
    <div class="setrow"><label for="setAnn">🎙️ Announcer voice</label><input type="checkbox" id="setAnn" ${s.announcer ? 'checked' : ''}></div>
    <div class="setrow"><label for="setVoices">💬 Fighter voice lines</label><input type="checkbox" id="setVoices" ${s.voices !== false ? 'checked' : ''}></div>
    <div class="setrow"><label for="setVoice">🗣️ Announcer volume</label><input type="range" id="setVoice" min="0" max="100" value="${Math.round(s.voice * 100)}"></div>
    <p class="hint">Graphics also step down by themselves if the game runs slowly.</p>
    <button class="btn big" data-a="${fromPause ? 'setback' : 'menu'}">Done</button>`;
  $('setMus').oninput = e => { s.music = e.target.value / 100; SND.setVolumes(); save(); };
  $('setSfx').oninput = e => { s.sfx = e.target.value / 100; SND.setVolumes(); save(); };
  $('setSfx').onchange = () => SND.play('chime', 84, .15);
  $('setSkip').onchange = e => { s.skipCutscenes = e.target.checked; save(); };
  $('setRetro').onchange = e => { s.retro = e.target.checked; save(); applyRetro(); };
  $('setCrt').onchange = e => { s.crt = e.target.checked; save(); applyRetro(); };
  $('setAnn').onchange = e => { s.announcer = e.target.checked; save(); if (s.announcer) VOICE.say('READY?'); };
  $('setVoice').oninput = e => { s.voice = e.target.value / 100; save(); };
  $('setVoices').onchange = e => { s.voices = e.target.checked; save(); };
  $('setVoice').onchange = () => VOICE.say('FIGHT!');
  if (fromPause) $('setOv').classList.remove('hide'); else showScreen('setOv');
}

// ---------- achievements ----------
const ACHS = [
  { id: 'first_win', ico: '🏆', name: 'First Victory', desc: 'Win your first match' },
  { id: 'first_legend', ico: '🌟', name: 'Legend Unleashed', desc: 'Win a round with a legendary ultimate' },
  { id: 'boss', ico: '👹', name: 'Boss Slayer', desc: 'Beat a belt boss' },
  { id: 'streak5', ico: '🔥', name: 'On Fire', desc: 'Win 5 matches in a row' },
  { id: 'flawless', ico: '💎', name: 'Flawless', desc: 'Win a match without losing a round' },
  { id: 'combo4', ico: '⚡', name: 'Combo Master', desc: 'Win 4 rounds in a row in one match' },
  { id: 'comeback', ico: '💪', name: 'Comeback Kid', desc: 'Win after your opponent was one round from victory' },
  { id: 'power5', ico: '🔮', name: 'Power Player', desc: 'Set off 5 card powers' },
  { id: 'pack10', ico: '📦', name: 'Pack Rat', desc: 'Open 10 card packs' },
  { id: 'legend_pull', ico: '✨', name: 'Golden Pull', desc: 'Pull a legendary card from a pack' },
  { id: 'collect50', ico: '🃏', name: 'Collector', desc: 'Own 50 cards' },
  { id: 'dojos', ico: '🗺️', name: 'Dojo Tourist', desc: 'Fight in all five dojos' },
  { id: 'dress', ico: '🎨', name: 'Looking Sharp', desc: 'Customize your fighter' },
  { id: 'wins25', ico: '🎖️', name: 'Veteran', desc: 'Win 25 matches' },
  { id: 'black', ico: '🥋', name: 'Black Belt', desc: 'Earn the black belt' },
  { id: 'master', ico: '🧙', name: 'Master', desc: 'Defeat Sensei' },
];
S.ach = S.ach || {};
let matchAchs = [];
function toastMsg(ico, small, title) {
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span class="ai">${ico}</span><div><small>${small}</small><b>${title}</b></div>`;
  $('toasts').appendChild(t); setTimeout(() => t.remove(), 4200); SND.play('sparkle');
}
function unlockAch(id) {
  if (S.ach[id]) return;
  const A = ACHS.find(a => a.id === id);
  if (!A) return;
  S.ach[id] = Date.now(); save(); matchAchs.push(A);
  const t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = `<span class="ai">${A.ico}</span><div><small>ACHIEVEMENT</small><b>${A.name}</b></div>`;
  $('toasts').appendChild(t); setTimeout(() => t.remove(), 4200);
  SND.play('sparkle');
}
function checkAchievements() {
  const st = S.stats, owned = Object.values(S.coll).reduce((s, v) => s + v, 0);
  if (st.wins >= 1) unlockAch('first_win');
  if (st.wins >= 25) unlockAch('wins25');
  if (st.best >= 5) unlockAch('streak5');
  if ((st.powers || 0) >= 5) unlockAch('power5');
  if (st.packs >= 10) unlockAch('pack10');
  if (owned >= 50) unlockAch('collect50');
  if (['classic', 'fire', 'water', 'snow', 'sensei'].every(d => st.dojo[d] > 0)) unlockAch('dojos');
  if (S.belt >= 8) unlockAch('black');
  if (S.master) unlockAch('master');
  if (S.bosses.some(b => b !== 'sensei')) unlockAch('boss');
}
function openAch() {
  const n = ACHS.filter(a => S.ach[a.id]).length;
  $('achBox').innerHTML = `<h2>🏅 Achievements</h2><p>${n} of ${ACHS.length} unlocked</p>
    <div class="achgrid">${ACHS.map(a => `<div class="ach ${S.ach[a.id] ? '' : 'lock'}"><span class="ai">${S.ach[a.id] ? a.ico : '🔒'}</span><div><b>${a.name}</b><small>${a.desc}</small></div></div>`).join('')}</div>
    <div class="row"><button class="btn big" data-a="menu">Done</button></div>`;
  showScreen('achOv');
}
// button hover sounds
let lastHover = null;
document.addEventListener('mouseover', e => {
  const b = e.target.closest && e.target.closest('.btn,.ci,.it,.swc');
  if (b === lastHover) return;
  lastHover = b;
  if (b && !b.disabled) SND.play('hover');
});
