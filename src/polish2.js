
// ---------- polish: balance rules, save codes, feedback, low graphics, story intro, and the tutorial match ----------

// BALANCE: the bonuses on one card (combo, dojo, Sensei's blessing, storm, power cards, soaked) add up to at most +4 / -4,
// a combo bonus still helps in a "lower number wins" round, and a card's number never drops below 1
const _effCard = effCard;
effCard = function (c, side) {
  const r = _effCard(c, side);
  let mod = r.num - c.num;
  if (side === 'p' && eff.low && eff.combo) mod -= 2 * eff.combo; // the +3 turns into -3 when lower wins
  r.num = Math.max(1, c.num + clamp(mod, -4, 4));
  return r;
};

// SAVE CODES: copy your save as a code, load a code, or restore the automatic backup (in Settings)
function saveCode() { const j = JSON.stringify(S), b = btoa(unescape(encodeURIComponent(j))); return `EFC1.${b}.${(strHash(j) % 46656).toString(36)}`; }
function readCode(code) {
  const m = /^EFC1\.([A-Za-z0-9+/=]+)\.([0-9a-z]+)$/.exec(code.trim().replace(/\s+/g, '')); if (!m) return null;
  try { const j = decodeURIComponent(escape(atob(m[1]))); if ((strHash(j) % 46656).toString(36) !== m[2]) return null; const s = JSON.parse(j); return s && s.v === 1 ? s : null; } catch (e) { return null; }
}
function loadSave(s) { S = s; save(); try { localStorage.setItem(SAVE_KEY + '_backup', JSON.stringify(s)); } catch (e) {} location.reload(); }
const _openSettings = openSettings;
openSettings = function (fromPause) {
  _openSettings(fromPause);
  const box = $('setBox'), done = box.querySelector('.btn.big');
  done.insertAdjacentHTML('beforebegin', `<h3>Save backup</h3>
    <p class="hint">Your progress is saved in this browser and backed up automatically. Copy a save code to keep it safe or move it to another device.</p>
    <div class="row"><button class="btn" id="svCopy">📋 Copy save code</button><button class="btn" id="svLoad">📥 Load a save code</button><button class="btn" id="svBack">↩️ Restore backup</button></div>
    <div id="svArea"></div>`);
  const area = $('svArea');
  $('svCopy').onclick = () => { const c = saveCode(); area.innerHTML = `<textarea class="svtext" readonly>${c}</textarea><p class="hint" id="svMsg">Select all and copy this code.</p>`;
    const t = area.querySelector('textarea'); t.select(); try { navigator.clipboard.writeText(c).then(() => { $('svMsg').textContent = '✅ Copied to your clipboard.'; }, () => {}); } catch (e) {} SND.play('chime', 84, .12); };
  $('svLoad').onclick = () => { area.innerHTML = `<textarea class="svtext" id="svIn" placeholder="Paste a save code here (starts with EFC1.)"></textarea><div class="row"><button class="btn" id="svGo">Load this code</button></div><p class="hint" id="svMsg"></p>`;
    $('svGo').onclick = () => { const s = readCode($('svIn').value); if (!s) { $('svMsg').textContent = '❌ That code is not valid. Check that you copied all of it.'; SND.play('buzz'); return; }
      area.querySelector('.row').innerHTML = `<b style="color:var(--yel)">This replaces your current progress.</b> <button class="btn boss" id="svYes">Yes, load it</button><button class="btn" id="svNo">Cancel</button>`;
      $('svYes').onclick = () => loadSave(s); $('svNo').onclick = () => { area.innerHTML = ''; }; }; };
  $('svBack').onclick = () => { let b = null; try { b = JSON.parse(localStorage.getItem(SAVE_KEY + '_backup')); } catch (e) {}
    if (!b || b.v !== 1) { area.innerHTML = '<p class="hint">No backup yet: one is made automatically as you play.</p>'; return; }
    area.innerHTML = `<p class="hint">Backup: ${BELTS[b.belt][0]} Belt, ${b.stats.wins} wins.</p><div class="row"><button class="btn boss" id="svYes">Restore this backup</button><button class="btn" id="svNo">Cancel</button></div>`;
    $('svYes').onclick = () => loadSave(b); $('svNo').onclick = () => { area.innerHTML = ''; }; };
};

// FEEDBACK: every button clicks and presses in, not just menu buttons
document.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && !b.disabled && !b.dataset.a) { SND.init(); SND.play('click'); } }, true);

// LOW GRAPHICS: no screen filters, fewer extras in the lobby
const _applyRetro = applyRetro;
applyRetro = function () { _applyRetro(); if (perf.lite) { retroPass.enabled = false; crtPass.enabled = false; } };
const _applyPerf = applyPerf;
applyPerf = function () { _applyPerf(); applyRetro(); };

// STORY: what Element Fight Club is, shown once before you make your fighter
function showStory(next) {
  const ov = document.createElement('div'); ov.className = 'overlay'; ov.id = 'storyOv';
  ov.innerHTML = `<div class="box"><h1>Welcome to the Club</h1>
    <p>Under the neon of Tokyo, past the vending machines and down a stairwell nobody talks about, there's a gym with paper walls and a cat on the mat.</p>
    <p>This is <b>Element Fight Club</b>: an underground card-fighting league where fighters from rival dojos battle with fire, water and snow.</p>
    <p>Earn your belts at your home dojo, beat the masters of the other two, and face Sensei to become <b>Grandmaster</b>.</p>
    <button class="btn big" id="storyGo">Make your fighter ▶</button></div>`;
  document.body.appendChild(ov); SND.play('gong');
  $('storyGo').onclick = () => { ov.remove(); S.storySeen = 1; save(); next(); };
}
const _leaveTitle = leaveTitle;
leaveTitle = function () { if (state === 'title' && !S.look && !S.storySeen) { SND.init(); SND.play('slam'); for (const p of titlePengs) { disposeObj(p.g); scene.remove(p.blob); } titlePengs = []; state = 'menu'; $('titleOv').classList.add('hide'); return showStory(() => openCreator(true)); } return _leaveTitle(); };

// TUTORIAL: a short, skippable guided match that teaches one rule at a time (no rewards, no stats)
const TUT = { on: false, i: 0 };
const TUT_ROUNDS = [
  { t: 'ELEMENTS', d: '🔥 Fire beats ❄️ Snow. ❄️ Snow beats 💧 Water. 💧 Water beats 🔥 Fire. Your rival is playing ❄️, so play your glowing 🔥 card.', me: { el: 'fire', num: 3, c: 0 }, them: { el: 'snow', num: 10, c: 3 } },
  { t: 'NUMBERS', d: 'When both cards are the same element, the higher number wins. Play your 💧 9 against their 💧 5.', me: { el: 'water', num: 9, c: 1 }, them: { el: 'water', num: 5, c: 4 } },
  { t: 'POWER CARDS', d: 'A glowing number means a power card. Win with this one and your rival gets −2 on their next card. Play it!', me: { el: 'snow', num: 6, c: 2, p: 'minus', pa: '' }, them: { el: 'water', num: 4, c: 5 } },
  { t: 'FLIP CARD', d: 'Once per match you can flip the rules: tap FLIP (or press ↓), and the losing element wins this round. Tap FLIP, then play your 💧 card against their ❄️.', me: { el: 'water', num: 5, c: 3 }, them: { el: 'snow', num: 6, c: 0 }, flip: true },
];
const TUT_PAGES = [
  ['SETS & COLORS', 'Every card you win is kept. Win the match by collecting a set: 3 cards of one element in 3 different colors, or one 🔥, one 💧 and one ❄️ in 3 different colors. Your won cards show at the top left.'],
  ['DOJO BONUS', 'Each dojo boosts its element by +1: 🔥 in the Fire Dojo, 💧 in the Water Dojo, ❄️ in the Snow Dojo. In Sensei\'s Temple a random element gets +2 every round.'],
  ['COMBOS', 'Win 3 rounds in a row with the same element for a combo: your next card gets +3 and you peek at one of your rival\'s cards. Watch the combo dots under the timer.'],
];
function tutCoach(title, text, btn) {
  let el = $('coach'); if (!el) { el = document.createElement('div'); el.id = 'coach'; document.body.appendChild(el); }
  el.innerHTML = `<div class="coachk">TUTORIAL ${btn ? '' : `${TUT.i + 1}/${TUT_ROUNDS.length}`}</div><b>${title}</b><p>${text}</p><div class="row">${btn ? `<button class="btn big" id="tutNext">${btn}</button>` : ''}<button class="btn" id="tutSkip">Skip tutorial</button></div>`;
  el.classList.remove('hide'); $('tutSkip').onclick = () => tutFinish(true); if (btn) $('tutNext').onclick = () => tutPage(TUT.page + 1);
}
function startTutorial() {
  TUT.on = true; TUT.i = 0; TUT.page = -1;
  const o = makeOpp(0); o.name = 'Coach Kenta'; o.look = { ...randomFighter('classic'), arch: 'cool', top: 'gi', bottom: 'gipants', jacket: null, acc: [] }; o.chosen = true; o.hasFlip = false; o.power = 0; nextOpp = o;
  startMatch('normal', null, { dojo: 'classic' });
}
function tutRound() {
  const R = TUT_ROUNDS[TUT.i]; if (!R) { state = 'event'; return tutPage(0); }
  const me = { ...R.me, r: rarityOfNum(R.me.num), m: 0 }; me.m = moveFor(me); me.id = cardId(me);
  const them = { ...R.them, r: rarityOfNum(R.them.num), m: 0 }; them.m = moveFor(them); them.id = cardId(them);
  TUT.card = hand[Math.min(2, hand.length - 1)]; setCardFace(TUT.card, me); TUT.card.lit = true;
  if (oppHand[0]) setCardFace(oppHand[0], them);
  if (R.flip) { flipUsed = false; flipArmed = false; flipEl.classList.remove('hide'); updateFlipUI(); }
  selIdx = hand.indexOf(TUT.card); refreshCardStatus();
  tutCoach(R.t, R.d);
}
function tutPage(k) { TUT.page = k; const P = TUT_PAGES[k]; if (!P) return tutFinish(false); tutCoach(P[0], P[1], k === TUT_PAGES.length - 1 ? 'Finish ▶' : 'Next ▶'); }
function tutFinish(skipped) {
  TUT.on = false; const c = $('coach'); if (c) c.classList.add('hide'); S.tutDone = 1; save();
  goMenu(); toastMsg('🥋', skipped ? 'TUTORIAL SKIPPED' : 'TUTORIAL COMPLETE!', skipped ? 'Replay it any time from How to Play' : 'You know the rules. Go win some belts!');
}
const _enterPick = enterPick;
enterPick = function () { _enterPick(); if (TUT.on) tutRound(); };
const _aiPick = aiPick;
aiPick = function (pc) { return TUT.on ? { i: 0, flip: false } : _aiPick(pc); };
const _canPlay2 = canPlay;
canPlay = o => TUT.on && state === 'pick' ? o === TUT.card && (!TUT_ROUNDS[TUT.i] || !TUT_ROUNDS[TUT.i].flip || flipArmed) : _canPlay2(o);
const _autoPlay = autoPlay;
autoPlay = function () { if (TUT.on) { pickLeft = PICK_TIME; return; } return _autoPlay(); };
const _checkEnd = checkEnd;
checkEnd = function () { if (TUT.on) return false; return _checkEnd(); };
const _play2 = play;
play = function (i) {
  if (TUT.on && state === 'pick' && hand[i] !== TUT.card) { SND.play('buzz'); hand[i].shake = .4; return; }
  if (TUT.on && state === 'pick' && TUT_ROUNDS[TUT.i] && TUT_ROUNDS[TUT.i].flip && !flipArmed) { SND.play('buzz'); showMsg('Tap FLIP first!', '#ffe600', 'Then play your 💧 card'); return; }
  const was = state; _play2(i); if (TUT.on && was === 'pick' && state !== 'pick') { TUT.i++; const c = $('coach'); if (c) c.classList.add('hide'); }
};
const _end = end;
end = function (outcome, reason) { if (TUT.on) return tutFinish(true); return _end(outcome, reason); }; // quitting the tutorial never counts as a loss
const _goMenu = goMenu;
goMenu = function () { if (TUT.on) { TUT.on = false; const c = $('coach'); if (c) c.classList.add('hide'); } return _goMenu(); };
// new players get the tutorial after choosing their home dojo; anyone can replay it from How to Play
const _joinClan = joinClan;
joinClan = function (d) { _joinClan(d); if (!S.tutDone) setTimeout(startTutorial, 400); };
document.querySelector('#rulesOv .box ul').insertAdjacentHTML('beforebegin', '<div class="row"><button class="btn big" id="tutBtn">▶ Play the tutorial</button></div>');
$('tutBtn').onclick = () => { $('rulesOv').classList.add('hide'); startTutorial(); };
