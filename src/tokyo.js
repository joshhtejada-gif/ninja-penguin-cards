
// ---------- Tokyo street vibe: rain on the glass, neon sign, drift transitions, arcade select, VS lightning ----------
const rainCv = document.getElementById('rainGlass'), rainG = rainCv.getContext('2d');
const drops = [], streaks = [];
function rainResize() { rainCv.width = innerWidth * Math.min(devicePixelRatio, 1.5); rainCv.height = innerHeight * Math.min(devicePixelRatio, 1.5); }
rainResize(); addEventListener('resize', rainResize);
for (let i = 0; i < 70; i++) drops.push({ x: Math.random(), y: Math.random(), r: rnd(2, 7), v: Math.random() < .25 ? rnd(.03, .12) : 0, t: rnd(0, 9) });
for (let i = 0; i < 90; i++) streaks.push({ x: Math.random(), y: Math.random(), l: rnd(.03, .08), v: rnd(1.4, 2.4) });
function rainUpdate(dt) {
  const on = false; // (the hub is indoors now: no rain on the glass)
  rainCv.classList.toggle('on', on); $('neonSign').classList.toggle('on', on && state !== 'title');
  if (!on) return;
  const W = rainCv.width, H = rainCv.height, g = rainG, k = W / innerWidth;
  g.clearRect(0, 0, W, H);
  g.strokeStyle = 'rgba(180,210,255,.16)'; g.lineWidth = 1 * k; // rain falling outside
  for (const s of streaks) { s.y += s.v * dt; if (s.y > 1.1) { s.y = -.1; s.x = Math.random(); } g.beginPath(); g.moveTo(s.x * W, s.y * H); g.lineTo(s.x * W - 8 * k, (s.y + s.l) * H); g.stroke(); }
  for (const d of drops) { // drops on the glass: a few slide down, leaving a trail
    d.t += dt; if (d.v) { d.y += d.v * dt * (.6 + .4 * Math.sin(d.t * 3)); if (d.y > 1.05) { d.y = -.05; d.x = Math.random(); } }
    const x = d.x * W, y = d.y * H, r = d.r * k;
    if (d.v) { g.strokeStyle = 'rgba(200,225,255,.13)'; g.lineWidth = r * .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 60 * k); g.stroke(); }
    const gr = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.5, 'rgba(150,190,255,.12)'); gr.addColorStop(1, 'rgba(10,10,30,.35)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * .9, r, 0, 0, Math.PI * 2); g.fill();
  }
}
// a drift car slides through in a cloud of tire smoke; the scene swaps behind the smoke
let drifting = false;
const CAR_SVG = `<svg class="car" viewBox="0 0 520 170" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="260" cy="150" rx="230" ry="16" fill="#ff2a6d" opacity=".55"/>
  <path d="M20 118 L40 92 Q60 80 120 76 L170 50 Q200 34 260 34 L330 36 Q372 40 404 66 L470 76 Q506 82 508 104 L506 124 Q500 132 486 132 L30 132 Q18 130 20 118Z" fill="#111018" stroke="#05d9e8" stroke-width="3"/>
  <path d="M182 56 Q206 42 258 42 L318 44 Q350 48 374 68 L196 70 Z" fill="#2a3a5a" stroke="#7ffcff" stroke-width="2"/>
  <path d="M40 104 L506 104" stroke="#ff2a6d" stroke-width="4"/>
  <rect x="452" y="84" width="40" height="10" rx="3" fill="#fffbd0"/><rect x="24" y="96" width="22" height="8" rx="2" fill="#ff2040"/>
  <path d="M14 70 L70 70 L66 80 L10 80Z" fill="#111018" stroke="#05d9e8" stroke-width="2"/><path d="M40 80 L44 92" stroke="#05d9e8" stroke-width="3"/>
  <circle cx="122" cy="132" r="30" fill="#0a0a0e" stroke="#555" stroke-width="4"/><circle cx="122" cy="132" r="14" fill="#c0c4cc"/>
  <circle cx="410" cy="132" r="30" fill="#0a0a0e" stroke="#555" stroke-width="4"/><circle cx="410" cy="132" r="14" fill="#c0c4cc"/>
  <text x="250" y="96" font-family="Impact,sans-serif" font-size="20" fill="#ffd23a" text-anchor="middle">TURBO-X 99</text></svg>`;
function drift(swap) {
  if (window.__fast) { swap(); return; }
  if (drifting) { swap(); return; }
  drifting = true;
  const el = $('drift');
  el.innerHTML = '<div class="streak"></div>' + CAR_SVG + Array.from({ length: 34 }, (_, i) => { const t = i / 33, s = rnd(18, 34);
    return `<div class="puff" style="left:${-5 + t * 115}%;top:${58 + rnd(-14, 18)}%;width:${s}vw;height:${s}vw;animation-delay:${(t * .55 + rnd(0, .1)).toFixed(2)}s"></div>`; }).join('');
  el.classList.add('on'); SND.play('screech');
  setTimeout(() => { try { swap(); } finally { setTimeout(() => { el.classList.remove('on'); el.innerHTML = ''; drifting = false; }, 1100); } }, 650);
}
// ---------- arcade select: portrait grid, big model, name and stats ----------
let SEL = null;
function selRoster() {
  const out = [];
  for (const d of ['fire', 'water', 'snow', 'classic']) {
    const names = DOJO_STYLE[d].names.slice().sort(() => Math.random() - .5);
    for (let i = 0; i < 2; i++) { const o = makeOpp(); o.look = randomFighter(d); o.name = names[i]; o.dojoStyle = d; o.chosen = true; o.taunt = pick(DOJO_STYLE[d].taunts); out.push(o); }
  }
  return out;
}
function openSelect() {
  if (drifting) return;
  state = 'menu'; hideScreens(); hudEl.style.visibility = bottomEl.style.visibility = 'hidden';
  if (!SEL || SEL.used) {
    const roster = selRoster(); SEL = { roster, shots: roster.map(() => ''), i: 0, used: false, stage: SEL ? SEL.stage : 'random' };
    const S0 = SEL, tmp = makePenguin(); tmp.rotY = 0; tmp.g.visible = false; let k = 0;
    const next = () => { if (SEL !== S0 || k >= roster.length) { disposeObj(tmp.g); scene.remove(tmp.blob); return; } // portraits fill in one per frame, so the screen opens at once
      const o = roster[k]; tmp.g.visible = true; setLook(tmp, o.look); setBelt(tmp, o.belt); tmp.act = null; animPenguin(tmp, 1 / 60); S0.shots[k] = snapPortrait(tmp, 'smug'); tmp.g.visible = false;
      const img = document.querySelector(`#selOv .cell[data-v="${k}"] img`); if (img) img.src = S0.shots[k]; k++; setTimeout(next, 16); };
    setTimeout(next, 30);
  }
  camTo(V(0, 1.45, 5.6), V(0, 1.15, 0), .6);
  selPick(SEL.i);
  showScreen('selOv');
  SND.play('whoosh');
}
const DOJO_EMO = { fire: '🔥', water: '💧', snow: '❄️', classic: '🥋' };
function selStats(o) { const B = o.look.build, tend = o.dojoStyle;
  return [['POWER', .25 + o.belt / 10], ['SPEED', { slim: .9, athletic: .75, short: .8, tall: .6, muscular: .5, heavy: .35 }[B] || .6], ['TRICKS', [.3, .55, .8][o.tier] || .5], ['STYLE', tend === 'classic' ? .5 : .85]]; }
function selRender() {
  const o = SEL.roster[SEL.i], bar = ([n, v]) => `<div class="stat">${n}<div class="bar"><i style="width:${Math.round(clamp(v, .05, 1) * 100)}%"></i></div></div>`;
  const me = { belt: S.belt };
  $('selOv').innerHTML = `<div class="selhead"><b>CHOOSE YOUR OPPONENT</b><small>PICK YOUR RIVAL</small></div>
    <div class="selwrap">
      <div class="pinfo"><div class="ptag">1P · ${S.clan ? CLANS[S.clan].clan : 'Street fighter'}</div><div class="pname">YOU</div>${chip(S.belt)}
        ${[['WINS', clamp(S.stats.wins / 50, .05, 1)], ['BELT', (S.belt + 1) / 9], ['DECK', clamp(Object.keys(S.coll).length / 60, .05, 1)]].map(bar).join('')}</div>
      <div class="mid"><div class="grid">${SEL.roster.map((r, i) => `<button class="cell ${i === SEL.i ? 'on' : ''}" data-a="selpick" data-v="${i}" aria-label="${r.name}"><img src="${SEL.shots[i] || 'data:image/gif;base64,R0lGODlhAQABAAAAACw='}" alt=""><span class="el">${DOJO_EMO[r.dojoStyle]}</span>${i === SEL.i ? '<span class="p1">2P</span>' : ''}</button>`).join('')}
        <button class="cell rnd" data-a="selpick" data-v="-1">?</button></div>
        <div class="stages">${[['random', '🎲 Random'], ['home', S.clan ? '🏯 Home dojo' : '🏯 Dojo'], ...STAGES.map(s => [s, DOJOS[s].name])].map(([k, n]) => `<button class="btn chip ${SEL.stage === k ? 'sel' : ''}" data-a="selstage" data-v="${k}">${n}</button>`).join('')}</div>
        <div class="gobtns"><button class="btn" data-a="menu">◀ Back</button><button class="btn big" data-a="selgo">FIGHT ▶</button></div></div>
      <div class="pinfo r"><div class="ptag">${DOJO_EMO[o.dojoStyle]} ${o.dojoStyle === 'classic' ? 'Classic' : CLANS[o.dojoStyle].name} style</div><div class="pname">${o.name}</div>${chip(o.belt)}
        ${selStats(o).map(bar).join('')}<div class="ptag" style="color:#ffd1e0;text-transform:none;letter-spacing:.04em">“${o.taunt}”</div></div>
    </div>`;
}
function selPick(i) {
  if (i < 0) i = Math.floor(Math.random() * SEL.roster.length);
  SEL.i = i; const o = SEL.roster[i];
  setLook(oppPeng, o.look); setBelt(oppPeng, o.belt); pAct(oppPeng, pick(['fistpump', 'bounce', 'flex'])); setFace(oppPeng, 'smug', 1.5);
  oppPeng.showcase = false; SND.play('hover');
  selRender();
}
function selGo() {
  const o = SEL.roster[SEL.i]; SEL.used = true;
  nextOpp = o; SND.play('slam');
  const st = SEL.stage === 'random' ? (Math.random() < .5 ? null : pick(STAGES)) : SEL.stage === 'home' ? null : SEL.stage;
  startMatch('normal', null, st ? { stage: st } : {});
}
// every match start and the trip back to the menu drift through tire smoke
const _startMatch = startMatch;
startMatch = function (kind, B, o) { drift(() => _startMatch(kind, B, o)); };
// ---------- VS: lightning along the diagonal split and a kanji behind each fighter ----------
const _showVS = showVS;
showVS = function (done) {
  _showVS(done);
  const el = $('vsOv'), pts = [[50, 0], [62, 18], [44, 34], [60, 52], [40, 70], [56, 86], [42, 100]];
  el.insertAdjacentHTML('afterbegin', `<div class="kj l">FIGHT</div><div class="kj r">${boss ? 'BOSS' : 'SOUL'}</div>`);
  const tp = archTaunt(playerPeng), to = archTaunt(oppPeng);
  if (tp) el.querySelector('.side.l').insertAdjacentHTML('beforeend', `<div class="vtaunt">${ARCH[playerPeng.arch].ico} “${tp}”</div>`);
  if (to) el.querySelector('.side.r').insertAdjacentHTML('beforeend', `<div class="vtaunt">“${to}” ${ARCH[oppPeng.arch].ico}</div>`);
  setTimeout(() => FVOICE.say(oppPeng, 'taunt', true), 500);
  if (S.clan) el.querySelector('.side.l').insertAdjacentHTML('afterbegin', `<div class="vemb" title="${CLANS[S.clan].clan}">${CLANS[S.clan].emblem}</div>`);
  const oc = matchCtx.rival || (boss && boss.rival) || (opp.dojoStyle && CLANS[opp.dojoStyle] ? opp.dojoStyle : null);
  if (oc && CLANS[oc]) el.querySelector('.side.r').insertAdjacentHTML('afterbegin', `<div class="vemb" title="${CLANS[oc].clan}">${CLANS[oc].emblem}</div>`);
  el.insertAdjacentHTML('beforeend', `<svg class="bolt" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="2.2" vector-effect="non-scaling-stroke"/>
    <polyline points="${pts.map(([x, y]) => `${x + 3},${y}`).join(' ')}" fill="none" stroke="#7ffcff" stroke-width="1" vector-effect="non-scaling-stroke" opacity=".7"/></svg>`);
  setTimeout(() => SND.play('zap'), 260);
};
