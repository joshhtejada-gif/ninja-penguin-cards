
// ---------- personality archetypes: cosmetic only. faces, body language and voice lines for every moment ----------
const ARCH = {
  hothead: { name: 'Hothead', ico: '😡', pitch: .6, rate: 1.25, face: 'angry', every: 1,
    lines: { attack: ['TAKE THAT!', 'HRAAAH!', 'EAT THIS!'], hit: ['ARGH! YOU WILL PAY!', "THAT'S IT!"], winRound: ['HA!'], loseRound: ['GRRR!'], win: ["WHO'S NEXT?!", 'RAAAAH!'], lose: ['THIS IS RIGGED!', 'REMATCH! NOW!'], taunt: ["I'm gonna smash you!", 'Get ready to lose!'] },
    landed: 'roar', hurt: 'stomp', win: 'roar', lose: 'tableflip' },
  cool: { name: 'Cool Guy', ico: '😎', pitch: .9, rate: .8, face: 'smug', every: .4,
    lines: { attack: ['too easy.', 'yawn.'], hit: ['whatever.', 'not even close.'], winRound: ['easy.'], loseRound: ['meh.'], win: ['too easy.'], lose: ['eh. it happens.'], taunt: ['try to keep up.', "wake me when it's over."] },
    landed: 'adjust', hurt: 'brush', win: 'slowclap', lose: 'shrug' },
  showoff: { name: 'Showoff', ico: '🤳', pitch: 1.3, rate: 1.05, face: 'smug', every: .6,
    lines: { attack: ['did you see that?', 'watch this!'], hit: ['not the face!'], winRound: ['thank you, thank you!'], loseRound: ['that was on purpose.'], win: ['did you see that? of course you did.'], lose: ["the camera wasn't even rolling."], taunt: ['smile for the camera!', 'try not to get starstruck.'] },
    landed: 'pose', hurt: 'panic', win: 'selfie', lose: 'faint' },
  goofball: { name: 'Goofball', ico: '🤪', pitch: 1.6, rate: 1.15, face: 'happy', every: .6,
    lines: { attack: ['oops, my bad!', 'whoa whoa whoa!'], hit: ['ow! hehe.'], winRound: ['hehehe!'], loseRound: ['oopsie!'], win: ['i won?! i won!'], lose: ['oops... my bad!'], taunt: ["are we starting? i wasn't ready!", 'is this the line for snacks?'] },
    landed: 'laugh', hurt: 'trip', win: 'dumbdance', lose: 'faint' },
  assassin: { name: 'Silent Assassin', ico: '🥷', silent: true, face: 'intense', every: .5,
    lines: { taunt: ['……'] }, landed: 'headtilt', hurt: 'headtilt', win: 'bowaway', lose: 'bow' },
  hype: { name: 'Hype Beast', ico: '🔥', pitch: 1.4, rate: 1.3, face: 'happy', every: .7,
    lines: { attack: ["LET'S GOOO!", 'YEAAAH!'], hit: ["OOF! THAT'S HYPE THOUGH!"], deal: ['NEW CARDS! LETS GO!', 'OHHH YEAH!'], winRound: ['YEAH YEAH YEAH!'], loseRound: ['NOOO!'], win: ["LET'S GOOOOOO!"], lose: ['NOOOOOOOO!'], taunt: ["LET'S GOOO! IT'S GAME TIME!"] },
    landed: 'hopper', hurt: 'panic', win: 'airguitar', lose: 'noo' },
  villain: { name: 'Villain', ico: '😈', pitch: .35, rate: .85, face: 'smug', every: .5,
    lines: { attack: ['pathetic.', 'kneel.'], hit: ['insolent fool!'], winRound: ['predictable.'], loseRound: ['a minor setback.'], win: ['mwahahaha! pathetic.'], lose: ["this isn't over!"], taunt: ["you're nothing but a stepping stone.", 'how adorable. you think you can win.'] },
    landed: 'rubhands', hurt: 'stomp', win: 'capeswirl', lose: 'stomp' },
  underdog: { name: 'Underdog', ico: '😤', pitch: 1.2, rate: 1.1, face: 'shocked', every: .6,
    lines: { attack: ['i can do this!', 'here goes!'], hit: ['eek!', "i'm okay! i'm okay!"], winRound: ['i did it!'], loseRound: ['oh no...'], win: ['i did it! i really did it!'], lose: ["i'll train harder..."], taunt: ["i-i'm not scared! i can do this!"] },
    landed: 'fistpump', hurt: 'panic', win: 'happycry', lose: 'sit' },
};
const ARCH_KEYS = Object.keys(ARCH);
// each fighter's voice: browser speech with the archetype's pitch and speed (it never talks over the announcer)
const FVOICE = {
  say(p, kind, force) {
    return; // fighters don't speak (their faces and body language still react)
    const A = ARCH[p.arch]; if (!A || window.__fast || S.muted || S.settings.voices === false) return;
    if (A.silent) { SND.play('grunt'); return; }
    const list = A.lines[kind]; if (!list || !list.length) return;
    const syn = window.speechSynthesis; if (!syn || (syn.speaking && !force)) return;
    try { const u = new SpeechSynthesisUtterance(pick(list)); u.pitch = A.pitch; u.rate = A.rate; u.volume = clamp(S.settings.voice, 0, 1);
      const v = syn.getVoices().filter(v => /^en/i.test(v.lang)); if (v.length) u.voice = v[(ARCH_KEYS.indexOf(p.arch) * 3) % v.length]; syn.speak(u); } catch (e) {}
  },
};
// archetype body language
Object.assign(ACT_DUR, { roar: 1.4, adjust: 1.1, brush: 1, slowclap: 3, pose: 1.1, panic: 1.2, selfie: 3, laugh: 1.4, trip: .9, dumbdance: 3, headtilt: 1.4, bowaway: 3, hopper: 1.2, airguitar: 3, rubhands: 1.6, capeswirl: 2.4, happycry: 3, tableflip: 2.2, faint: 2.4, noo: 3 });
Object.assign(ACTIONS, {
  roar(P, u, a) { const k = sm(0, .2, u) * (1 - sm(.85, 1, u)), sh = Math.sin(a.t * 40) * .03 * k; P.lean = .25 * k; P.aL = [.2, 0, -.5 * k, -1.4 * k]; P.aR = [.2, 0, .5 * k, -1.4 * k]; P.x = sh; P.hx = -.35 * k; P.sq = 1 + .05 * k; },
  adjust(P, u) { const k = sm(0, .25, u) * (1 - sm(.8, 1, u)); P.aR = [-2.3 * k, 0, .35 * k, -2.2 * k]; P.hz = .1 * k; P.lean = -.06 * k; },
  brush(P, u, a) { const k = sm(0, .2, u) * (1 - sm(.8, 1, u)), s = Math.sin(a.t * 14); P.aR = [-1.2 * k, 0, -.8 * k, -1.6 * k - .2 * s * k]; P.hy = -.3 * k; },
  slowclap(P, u, a) { const k = sm(0, .15, u), c = Math.max(0, Math.sin(a.t * 3.2)); P.aL = [-1.3 * k, .2, .4 * k * c - .1, -.7 * k]; P.aR = [-1.3 * k, -.2, -.4 * k * c + .1, -.7 * k]; P.hz = .08 * Math.sin(a.t); P.lean = -.05; },
  pose(P, u) { const k = sm(0, .2, u) * (1 - sm(.85, 1, u)); P.aR = [0, 0, 2.6 * k, 0]; P.aL = [-.2, 0, -.9 * k, -1.6 * k]; P.tilt = -.12 * k; P.lL = [-.3 * k, .4 * k]; P.hz = .15 * k; },
  panic(P, u, a) { const s = Math.sin(a.t * 22), k = 1 - sm(.8, 1, u); P.aL = [-1.4 * k, 0, -1.8 * k + s * .5, -.4]; P.aR = [-1.4 * k, 0, 1.8 * k - s * .5, -.4]; P.y = Math.abs(s) * .05 * k; P.hx = -.15 * k; },
  selfie(P, u, a, p) { const k = sm(0, .15, u) * (1 - sm(.9, 1, u)); P.aR = [-2.6 * k, -.4 * k, .6 * k, -.3 * k]; P.aL = [0, 0, -.6 * k, -1.8 * k]; P.hy = .35 * k; P.hz = -.15 * k; P.tilt = -.06 * k;
    if (!a.prop && u > .05) { a.prop = sprite(g => { g.fillStyle = '#3a3a4a'; g.fillRect(-.04, -.08, .08, .16); g.strokeStyle = '#15101c'; g.lineWidth = .02; g.strokeRect(-.04, -.08, .08, .16); g.fillStyle = '#7fd4ff'; g.fillRect(-.03, -.06, .06, .09); }); a.propT = () => a.prop && a.prop.position.copy(handPos(p, p.facing)); track(() => { if (!a.prop) return false; a.propT(); return true; }); }
    if (a.prop && !a.flashed && u > .6) { a.flashed = 1; flash(.5); SND.play('chime', 96, .1); }
    if (u >= .98 && a.prop) { disposeObj(a.prop); a.prop = null; } },
  laugh(P, u, a) { const s = Math.abs(Math.sin(a.t * 18)), k = 1 - sm(.8, 1, u); P.lean = .25 * k; P.sq = 1 - .04 * s * k; P.aL = [-.6 * k, 0, -.3, -1.4 * k]; P.aR = [-.6 * k, 0, .3, -1.4 * k]; P.hx = .2 * k; },
  trip(P, u) { const k = Math.sin(Math.min(1, u) * Math.PI); P.lean = .55 * k; P.x = .25 * k; P.aL = [-1.2 * k, 0, -1.5 * k, 0]; P.aR = [-1.2 * k, 0, 1.5 * k, 0]; P.lR = [.6 * k, .3 * k]; },
  dumbdance(P, u, a) { const t = a.t * 6; P.tilt = Math.sin(t) * .3; P.x = Math.sin(t * .5) * .4; P.aL = [Math.sin(t) * 1.4, 0, -1.6, Math.cos(t)]; P.aR = [-Math.sin(t) * 1.4, 0, 1.6, Math.cos(t)]; P.lL = [Math.max(0, Math.sin(t)) * -.8, .6]; P.lR = [Math.max(0, -Math.sin(t)) * -.8, .6]; P.hz = Math.sin(t * 2) * .3; },
  headtilt(P, u) { const k = sm(0, .4, u) * (1 - sm(.85, 1, u)); P.hz = .45 * k; P.hx = .1 * k; },
  bowaway(P, u, a) { if (u < .45) { const k = sm(0, .15, u) * (1 - sm(.32, .45, u)); P.lean = .7 * k; P.hx = .4 * k; P.aL = [-.3, 0, -.1, -.6 * k]; P.aR = [-.3, 0, .1, .6 * k]; }
    else { const w = (u - .45) / .55, s = Math.sin(a.t * 9); P.rotY = Math.PI * Math.min(1, w * 3); P.z = -w * 2.4; P.lL = [s * .5, Math.max(0, -s) * .7]; P.lR = [-s * .5, Math.max(0, s) * .7]; } },
  hopper(P, u, a) { const c = (a.t * 3.4) % 1; P.y = Math.sin(c * Math.PI) * .4; P.aL = [0, 0, -2.4, -.3]; P.aR = [0, 0, 2.4, .3]; P.sq = c < .1 || c > .9 ? .86 : 1.08; },
  airguitar(P, u, a) { const s = Math.sin(a.t * 18), k = sm(0, .1, u); P.aL = [-1.1 * k, .5, -.3, -1.4 * k]; P.aR = [-.6 * k, -.3, .4, -1.0 * k + s * .5]; P.lean = -.2 * k + Math.sin(a.t * 3) * .1; P.lL = [-.5 * k, .6 * k]; P.hx = Math.sin(a.t * 9) * .25; P.y = Math.abs(Math.sin(a.t * 4)) * .08; },
  rubhands(P, u, a) { const k = sm(0, .2, u) * (1 - sm(.85, 1, u)), s = Math.sin(a.t * 20) * .2; P.aL = [-1.1 * k, .4, .5 * k + s, -1.4 * k]; P.aR = [-1.1 * k, -.4, -.5 * k + s, -1.4 * k]; P.lean = .18 * k; P.hx = -.2 * k; },
  capeswirl(P, u, a, p) { const k = sm(0, .3, u); P.rotY = sm(.1, .6, u) * Math.PI * 2; P.aR = [0, 0, 1.6 * k, -.2]; P.aL = [-.3, 0, -.4, -1.6 * k]; P.lean = -.1 * k;
    if (!a.cape) { a.cape = sprite((g, o) => { const k = o.userData.k || 0; g.beginPath(); g.moveTo(-.25, -1.45); g.lineTo(.2, -1.45); g.quadraticCurveTo(.5 + k * .6, -.8, .3 + k, -.3 + k * -.3); g.lineTo(-.45 - k * .4, -.25 - k * .2); g.closePath(); g.fillStyle = '#5a0a1a'; g.fill(); g.strokeStyle = '#15101c'; g.lineWidth = .04; g.stroke(); }, { front: false }); track(() => { if (!a.cape) return false; a.cape.position.set(pX(p), p.g.position.y, -.1); a.cape.flipX = -p.facing; return true; }); }
    a.cape.userData.k = Math.sin(u * Math.PI) * .9; if (u >= .98 && a.cape) { disposeObj(a.cape); a.cape = null; } },
  happycry(P, u, a, p) { const c = (a.t * 2.4) % 1; P.y = Math.sin(c * Math.PI) * .3; P.aL = [0, 0, -2.5, -.3]; P.aR = [0, 0, 2.5, .3]; if (Math.random() < .2) emit('tear', anchorW(p, 'head'), 1, { speed: .8 }); },
  tableflip(P, u, a, p) { const k = sm(.25, .4, u); P.aL = [-.8 - 1.6 * k, 0, -.3, -.6]; P.aR = [-.8 - 1.6 * k, 0, .3, -.6]; P.lean = .3 - .5 * k;
    if (!a.table) { a.table = sprite((g, o) => { g.fillStyle = '#8a5a32'; g.strokeStyle = '#15101c'; g.lineWidth = .03; g.fillRect(-.45, -.53, .9, .06); g.strokeRect(-.45, -.53, .9, .06); for (const x of [-.38, .33]) { g.fillRect(x, -.47, .05, .47); g.strokeRect(x, -.47, .05, .47); } }); a.table.position.set(pX(p) + p.facing * .6, 0, .2); }
    if (u > .32) { const f = sm(.32, .6, u); a.table.rotation.z = -p.facing * f * Math.PI * 1.3; a.table.position.y = Math.sin(f * Math.PI) * .8; a.table.position.x = pX(p) + p.facing * (.6 + f * 1.4); if (!a.boom && f > .9) { a.boom = 1; SND.play('hit', 'fire', 6); camShake(.2); } }
    if (u >= .98 && a.table) { disposeObj(a.table); a.table = null; } },
  faint(P, u) { const k = sm(.1, .6, u); P.tilt = -.2 * k; P.lean = -1.35 * k; P.y = .2 * k; P.aR = [0, 0, 2.6 * sm(0, .2, u), -.2]; P.aL = [0, 0, -1.4 * k, 0]; },
  noo(P, u, a) { const k = sm(0, .2, u); P.y = -.3 * k; P.lL = [-1.4 * k, 1.6 * k]; P.lR = [-1.4 * k, 1.6 * k]; P.aL = [0, 0, -2.7 * k + Math.sin(a.t * 6) * .2, 0]; P.aR = [0, 0, 2.7 * k - Math.sin(a.t * 6) * .2, 0]; P.hx = -.5 * k; },
});
// the idle stance gets a personality layer
function archIdle(p, P, t) {
  const A = p.arch, b = Math.sin(t * 6.2);
  if (p.stance && p.stance !== 'basic' && p.stance !== 'boxer') return; // a chosen stance keeps its own body language; the archetype shows in the face
  if (A === 'hothead') { const k = Math.abs(Math.sin(t * 9)); P.y += k * .05; P.aL[0] -= .1 * k; P.aR[0] -= .1 * Math.abs(Math.sin(t * 9 + 1)); P.lean += .1; }
  else if (A === 'cool') { P.lean -= .1; P.hy += .45; P.aL = [-.1, 0, -.1, -.4]; P.aR = [-.1, 0, .1, -.4]; P.y = 0; P.tilt = .05; }
  else if (A === 'showoff') { P.aL = [-.2, 0, -.9, -1.6]; P.hz += Math.sin(t * 1.3) * .08; P.tilt = -.06; }
  else if (A === 'goofball') { P.tilt += Math.sin(t * 2.3) * .12; P.hz += Math.sin(t * 1.7) * .15; }
  else if (A === 'assassin') { P.y = -.06; P.lL = [-.45, .6]; P.lR = [-.2, .3]; P.aL[0] = -.4; P.aR[0] = -.8; P.lean += .12; }
  else if (A === 'hype') { P.y += Math.abs(Math.sin(t * 7)) * .12; P.aL[2] -= Math.abs(b) * .4; P.aR[2] += Math.abs(b) * .4; }
  else if (A === 'villain') { const s = Math.sin(t * 9) * .12; P.aL = [-1.0, .4, .4 + s, -1.4]; P.aR = [-1.0, -.4, -.4 + s, -1.4]; P.lean += .15; P.hx -= .15; }
  else if (A === 'underdog') { if ((p.morale || 0) < 2) { P.x += Math.sin(t * 30) * .006; P.aL = [-.9, .3, .3, -1.6]; P.aR = [-.9, -.3, -.3, -1.6]; P.lean -= .05; } else P.y += Math.abs(Math.sin(t * 7)) * .06; }
}
function archFace(p) { const A = ARCH[p.arch]; if (!A) return null; if (p.arch === 'underdog') return (p.morale || 0) >= 2 ? 'intense' : 'shocked'; return A.face; }
// events: attacks, hits, rounds, deals and match ends
function archEvent(p, kind) {
  const A = ARCH[p.arch]; if (!A || !p.g.visible) return;
  if (kind === 'windup') { setFace(p, p.arch === 'cool' ? 'smug' : p.arch === 'goofball' ? 'shocked' : p.arch === 'assassin' ? 'intense' : p.arch === 'underdog' ? 'focused' : 'yell', .7); if (Math.random() < A.every) FVOICE.say(p, 'attack'); }
  else if (kind === 'landed') setTimeout(() => { if (!p.act && !p.down) { pAct(p, A.landed); setFace(p, p.arch === 'hothead' ? 'yell' : p.arch === 'goofball' || p.arch === 'hype' ? 'happy' : p.arch === 'assassin' ? 'intense' : 'smug', 1.4); } }, 700);
  else if (kind === 'hurt') setTimeout(() => { if (!p.act && !p.down) { pAct(p, A.hurt, A.hurt === 'stomp' ? { dur: 1.4 } : {}); setFace(p, p.arch === 'cool' ? 'smug' : p.arch === 'hothead' || p.arch === 'villain' ? 'angry' : 'shocked', 1.6); if (Math.random() < .5) FVOICE.say(p, 'hit'); } }, 900);
  else if (kind === 'winRound') { if (p.arch === 'underdog') p.morale = (p.morale || 0) + 1; if (Math.random() < .5) FVOICE.say(p, 'winRound'); }
  else if (kind === 'loseRound') { if (Math.random() < .4) FVOICE.say(p, 'loseRound'); }
  else if (kind === 'deal' && p.arch === 'hype') { pAct(p, 'hopper'); if (Math.random() < .5) FVOICE.say(p, 'deal'); }
}
const _performAttack = performAttack;
performAttack = function (o) {
  archEvent(o.from, 'windup');
  return _performAttack({ ...o, onHit: (...args) => { archEvent(o.from, 'landed'); archEvent(o.to, 'hurt'); if (o.onHit) return o.onHit(...args); } });
};
const _roundEmote = roundEmote;
roundEmote = function (w, l) { archEvent(w, 'winRound'); archEvent(l, 'loseRound'); if (!ARCH[w.arch]) return _roundEmote(w, l); if (w.act || w.down) return; pAct(w, ARCH[w.arch].landed); setFace(w, archFace(w) === 'shocked' ? 'happy' : 'smug', 1.6); };
const _celebrate = celebrate, _loserReact = loserReact;
celebrate = function (p, isPlayer, legendEl) {
  const A = ARCH[p.arch];
  if (!A || legendEl || (isPlayer && S.cust.celebrate && S.cust.celebrate !== 'random')) return _celebrate(p, isPlayer, legendEl);
  pAct(p, A.win); setFace(p, p.arch === 'assassin' ? 'intense' : p.arch === 'villain' || p.arch === 'cool' ? 'smug' : p.arch === 'hothead' ? 'yell' : 'happy', 3.5);
  setTimeout(() => FVOICE.say(p, 'win', true), 900);
};
loserReact = function (p) {
  const A = ARCH[p.arch]; if (!A) return _loserReact(p);
  pAct(p, A.lose, A.lose === 'stomp' ? { dur: 2.2 } : {}); setFace(p, p.arch === 'cool' ? 'smug' : p.arch === 'hothead' || p.arch === 'villain' ? 'angry' : 'sad', 6);
  setTimeout(() => FVOICE.say(p, 'lose', true), 2600);
};
function archTaunt(p) { const A = ARCH[p.arch]; return A ? pick(A.lines.taunt || ['……']) : ''; }
