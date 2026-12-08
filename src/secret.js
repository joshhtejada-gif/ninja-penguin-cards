
// ---------- secret cards: the shadow element beats fire, water and snow (once per match). about 1 in 200 in packs, or from certain bosses ----------
RARITY[5] = { name: 'Secret', color: 'Rainbow', hex: '#ff5bd8', lo: 13, hi: 13, w: 0, glow: 1 };
EMOJI.shadow = '🌑';
const SECRET_NAMES = ['Shadow Clone Strike', 'Void Step', 'Eclipse', 'Spirit of the Sensei'];
const secretCard = m => { const c = { el: 'shadow', num: 13, m, c: m % 6, r: 5 }; c.id = cardId(c); return c; };
PAL.shadow = { sky: ['#2a1640', '#d8cce8'], deep: '#1a0a2a', mid: '#5a2a8a', light: '#a070e0', pale: '#ece4f4', ink: INK, kanji: '#1a0a2a' };
KANJI.shadow = ['CLONE', 'VOID', 'ECLIPSE', 'SPIRIT']; SEAL.shadow = 'X';
SCENES.shadow = [
  ['Shadow Clone Strike', (g, P) => { sunDisc(g, 160, 150, 90, P.light); for (let i = 0; i < 5; i++) { g.globalAlpha = .35 + i * .15; g.fillStyle = P.deep; const x = 60 + i * 50; g.beginPath(); g.moveTo(x - 20, 330); g.lineTo(x - 12, 230); g.quadraticCurveTo(x, 200, x + 12, 230); g.lineTo(x + 22, 330); g.fill(); ell(g, x, 205, 13, 15); } g.globalAlpha = 1; kasumi(g, 300, 'rgba(236,228,244,.85)', -20, 200); }],
  ['Void Step', (g, P) => { g.fillStyle = P.deep; g.fillRect(0, 0, CW, 360); for (let k = 0; k < 4; k++) { g.strokeStyle = [P.mid, P.light, P.pale, P.mid][k]; g.lineWidth = 9 - k * 2; g.beginPath(); for (let a = 0; a < 16; a += .1) { const r = 140 * (1 - a / 16); g.lineTo(160 + Math.cos(a + k) * r, 190 + Math.sin(a + k) * r); } g.stroke(); } }],
  ['Eclipse', (g, P) => { g.fillStyle = '#120818'; g.fillRect(0, 0, CW, 360); const gr = g.createRadialGradient(160, 170, 70, 160, 170, 150); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(160,112,224,0)'); g.fillStyle = gr; g.fillRect(0, 0, CW, 360); sunDisc(g, 160, 170, 78, '#05020a'); waves(g, 310, P, 4, 30); }],
  ['Spirit of the Sensei', (g, P) => { sunDisc(g, 160, 160, 110, P.pale); g.globalAlpha = .75; g.fillStyle = P.mid; g.beginPath(); g.moveTo(60, 340); g.quadraticCurveTo(70, 160, 160, 120); g.quadraticCurveTo(250, 160, 260, 340); g.fill(); ell(g, 160, 110, 40, 46);
    g.fillStyle = P.pale; g.beginPath(); g.moveTo(130, 130); g.quadraticCurveTo(160, 220, 190, 130); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff4a0'; ell(g, 145, 100, 6, 4); ell(g, 175, 100, 6, 4); cloud(g, 30, 300, 1, P.pale); cloud(g, 220, 290, .9, P.pale); }],
];
MOVES.shadow = SCENES.shadow.map(([n, f]) => [n, f]);
// each secret has its own short cutscene before the strike
async function secretScene(c, kind) {
  DIM.target = .95; bars(true); SND.play('ultimate'); setFace(c.A, 'intense', 3); aura(c.A, 'shadow', 1.4);
  slam(SECRET_NAMES[kind].toUpperCase(), '#c08bff'); SND.play('slam'); VOICE.say(SECRET_NAMES[kind].toUpperCase() + '!', { pitch: .1, rate: .85, boom: 1.4 }); camShake(.4);
  if (kind === 0) for (let i = 0; i < 3; i++) emit('smoke', V(pX(c.A) + c.dir * (i + 1) * .6, 1, rnd(-.5, .5)), 20, { colors: [0x3a2a50, 0x1a1028], size: 1.2 });
  CUT.skip = false; $('skipBtn').classList.remove('hide');
  if (kind === 1) { c.A.g.visible = false; emit('magic', chest(c.A), 30, { colors: [0xb57bff, 0x6a3fa0] }); await cutWait(.5); c.A.offX = pX(c.B) - c.A.baseX + c.dir * 1.1; c.A.g.visible = true; emit('magic', chest(c.A), 30, { colors: [0xb57bff, 0x6a3fa0] }); }
  if (kind === 2) { const d = addMesh(new THREE.CircleGeometry(1.4, 32), new THREE.MeshBasicMaterial({ color: 0x05020a }), V(0, 5.2, -6)); const ring = addMesh(new THREE.RingGeometry(1.4, 2.1, 32), fxMat(hot(0xfff0c8, 2.2), .9), V(0, 5.2, -6.01)); await cutWait(.9); disposeObj(d); disposeObj(ring); }
  if (kind === 3) { const k = addMesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: neonTex('SENSEI'), color: hot(0xc08bff, 2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), V(pX(c.A) - c.dir * .8, 2.4, -1.5)); await cutWait(.9); disposeObj(k); }
  $('skipBtn').classList.remove('hide'); await cutWait(.6); $('skipBtn').classList.add('hide'); bars(false);
  if (kind === 1) { await shadowStrike(c); c.A.offX = 0; } else await shadowStrike(c);
}
MOVE_FX.shadow = [0, 1, 2, 3].map(k => c => secretScene(c, k));
// rules: shadow beats every element; only one shadow card per match
let shadowUsed = false;
const _duel = duel;
duel = function (pc, oc, flip) {
  const a = pc.el === 'shadow', b = oc.el === 'shadow';
  if (a && !b) return 1; if (b && !a) return -1; if (a && b) return 0;
  return _duel(pc, oc, flip);
};
const _canPlay = canPlay;
canPlay = o => _canPlay(o) && !(o.card.el === 'shadow' && shadowUsed && hand.some(h => h !== o && h.card.el !== 'shadow' && _canPlay(h))); // never leaves you with no playable card
const _play = play;
play = function (i) { const o = hand[i]; const r = _play(i); if (o && o.card.el === 'shadow' && state !== 'pick') shadowUsed = true; return r; };
// how to find them
function grantSecret(m) {
  const c = secretCard(m), had = S.coll[c.id] > 0;
  S.coll[c.id] = (S.coll[c.id] || 0) + 1; S.secrets = S.secrets || {}; S.secrets[m] = 1; save();
  if (!had) setTimeout(() => { toastMsg('🌑', 'SECRET CARD!', SECRET_NAMES[m]); SND.play('ultimate'); }, 1200);
  return c;
}
function secretPackRoll(cards) { for (let i = 0; i < cards.length; i++) if (Math.random() < 1 / 200) cards[i] = secretCard(Math.floor(Math.random() * 4)); return cards; }
