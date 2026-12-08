
// ---------- idle stances: unlocked by belt (and a few bonus ones), picked in Customize. the AI uses random unlocked ones ----------
const STANCES = {
  basic: { name: 'Fighting Stance', ico: '🥊', belt: 0 }, boxer: { name: 'Boxer Bounce', ico: '🥊', belt: 1 }, pockets: { name: 'Hands in Pockets', ico: '🧥', belt: 2 },
  horse: { name: 'Horse Stance', ico: '🐴', belt: 3 }, crane: { name: 'Crane Stance', ico: '🦢', belt: 4 }, brawler: { name: 'Street Brawler', ico: '👊', belt: 5 },
  vibing: { name: 'Arms Crossed, Vibing', ico: '🎧', belt: 6 }, float: { name: 'Meditation Float', ico: '🧘', belt: 7 }, master: { name: 'Master Stance', ico: '👑', belt: 8 },
  phone: { name: 'Phone Scrolling', ico: '📱', pack: 1 }, dance: { name: 'Dancing', ico: '💃', ach: 'combo4' },
};
const BOSS_STANCES = { shadow: 'float', blaze: 'brawler', tide: 'pockets', frostbite: 'crane', mirror: 'boxer', storm: 'dance', phantom: 'float', grandmaster: 'master', sensei: 'master', magmar: 'horse', ryuu: 'master', frost: 'crane' };
const stanceOK = id => { const s = STANCES[id]; if (!s) return false; if (s.ach) return !!(S.ach && S.ach[s.ach]); if (s.pack) return (S.stats.packs || 0) >= 3; return S.belt >= s.belt; };
function stanceText(id) { const s = STANCES[id]; return s.ach ? 'Achievement: Combo Master' : s.pack ? 'Open 3 card packs' : `${BELTS[s.belt][0]} Belt`; }
function stanceIdle(p, P, t) {
  const st = p.stance || 'basic', b = Math.sin(t * 6.2);
  if (st === 'basic') return;
  if (st === 'boxer') { P.y = -.02 + Math.abs(Math.sin(t * 8)) * .07; P.x = Math.sin(t * 4) * .06; P.aL = [-.7, .3, -.3 + Math.sin(t * 4) * .1, -2.2]; P.aR = [-.9, -.3, .3 - Math.sin(t * 4) * .1, -2.3]; P.hz = Math.sin(t * 4) * .1; }
  else if (st === 'pockets') { P.y = 0; P.aL = [.25, 0, -.2, -.9]; P.aR = [.25, 0, .2, -.9]; P.lL = [0, 0]; P.lR = [0, 0]; P.lean = -.05; P.hy = Math.sin(t * .6) * .2; }
  else if (st === 'horse') { const br = Math.sin(t * 1.6); P.y = -.22; P.lL = [-.9, 1.2]; P.lR = [-.9, 1.2]; P.aL = [-.5, 0, -.25, -1.6]; P.aR = [-.5, 0, .25, -1.6]; P.sq = 1 + br * .025; P.lean = .04; }
  else if (st === 'crane') { P.y = .02 + Math.sin(t * 1.3) * .02; P.lR = [-1.2, 1.7]; P.lL = [0, 0]; P.aL = [0, 0, -2.2, -.3]; P.aR = [0, 0, 2.2, .3]; P.tilt = Math.sin(t * 1.7) * .03; }
  else if (st === 'brawler') { const c = (t % 4) / 4; P.aL = [-.7, .4, -.1, -1.6]; P.aR = [-.7, -.4, .1, -1.6]; if (c > .6) { P.aL[2] = .3; P.aR[2] = -.3; } P.hz = c < .3 ? Math.sin(c / .3 * Math.PI * 2) * .3 : 0; P.y = -.02; }
  else if (st === 'vibing') { P.y = 0; P.aL = [-1.1, .5, .6, -1.9]; P.aR = [-1.0, -.5, -.6, -1.9]; P.hx = Math.abs(Math.sin(t * 4.2)) * .18; P.lL = [0, 0]; P.lR = [-.1, .15]; }
  else if (st === 'float') { P.y = .35 + Math.sin(t * 1.4) * .07; P.lL = [-1.5, 2.2]; P.lR = [-1.5, 2.2]; P.aL = [-.3, 0, -.5, -1]; P.aR = [-.3, 0, .5, -1]; P.lean = 0; }
  else if (st === 'master') { P.y = 0; P.aL = [.2, 0, .1, -1.3]; P.aR = [-.6, 0, .3, -1.5]; P.lL = [-.15, .2]; P.lR = [0, 0]; P.lean = -.03;
    if (Math.random() < .08 && p.g.visible) { const cl = { fire: [0xff7a1a, 0xffd060], water: [0x3aa0ff, 0x9fdcff], snow: [0xffffff, 0xcfeeff] }[p.L.emblem || S.clan] || [0xffd76a]; burst(new THREE.Vector3(p.g.position.x + rnd(-.4, .4), rnd(.2, 1.8), rnd(-.3, .3)), 1, cl, { speed: .2, size: .06, life: .9, grav: -.8, up: 0 }); } }
  else if (st === 'phone') { P.y = 0; P.aR = [-1.3, 0, .1, -1.9]; P.aL = [-.9, 0, -.1, -1.7]; P.hx = .45; P.lL = [0, 0]; P.lR = [-.1, .15]; }
  else if (st === 'dance') { const k = t * 5; P.y = Math.abs(Math.sin(k)) * .08; P.x = Math.sin(k * .5) * .15; P.aL = [Math.sin(k) * .8, 0, -1.2, -1]; P.aR = [-Math.sin(k) * .8, 0, 1.2, -1]; P.tilt = Math.sin(k) * .1; }
  if (st !== 'basic' && st !== 'boxer' && p.arch) p._stanceHold = true;
}
function randomStance(belt) { const ok = Object.keys(STANCES).filter(id => STANCES[id].belt !== undefined && STANCES[id].belt <= belt); return pick(ok); }
