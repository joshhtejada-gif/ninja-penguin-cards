// ---------- celebrations, loser reactions and the legendary pose ----------
Object.assign(ACT_DUR, { backflip: 1.5, dance: 2.6, kata: 2.6, shrug: 2, flex: 2.2, spinpose: 2.2, crane: 2.4, legend: 2.6 });
Object.assign(ACTIONS, {
  backflip(P, u) { if (u < .2) { P.sq = 1 - .25 * sm(0, .2, u); P.aL[2] = -.6; P.aR[2] = .6; } else if (u < .75) { const k = (u - .2) / .55; P.y = Math.sin(k * Math.PI) * 1.4; P.lean = -k * Math.PI * 2; P.sq = 1.1; P.aL[2] = -2.4; P.aR[2] = 2.4; P.lL = [-1.2, 1.6]; P.lR = [-1.2, 1.6]; } else { P.sq = u < .82 ? .78 : 1; P.aL[2] = -2.6; P.aR[2] = 2.6; } },
  dance(P, u, a) { const t = a.t * 7; P.x = Math.sin(t * .5) * .3; P.tilt = Math.sin(t) * .15; P.y = Math.abs(Math.sin(t)) * .12; P.aL = [0, 0, -1.4 - Math.sin(t) * .8, -.5]; P.aR = [0, 0, 1.4 - Math.sin(t) * .8, .5]; P.lL = [-.4 * Math.max(0, Math.sin(t)), .6 * Math.max(0, Math.sin(t))]; P.lR = [-.4 * Math.max(0, -Math.sin(t)), .6 * Math.max(0, -Math.sin(t))]; P.hz = Math.sin(t) * .25; },
  kata(P, u) { const s = Math.floor(u * 5), k = Math.sin((u * 5 % 1) * Math.PI);
    if (s === 0) { P.aR = [-1.6 * k, 0, .1, 0]; P.lean = .2 * k; } else if (s === 1) { P.aL = [-1.6 * k, 0, -.1, 0]; P.lean = .2 * k; }
    else if (s === 2) { P.lR = [-1.5 * k, 0]; P.y = .2 * k; P.lean = -.3 * k; P.aL[2] = -1.3; P.aR[2] = 1.3; } else if (s === 3) { P.aL = [-.5, 0, -2.5 * k, 0]; P.aR = [-.5, 0, 2.5 * k, 0]; P.sq = 1 + .05 * k; }
    else { P.lean = .5 * k; P.hx = .3 * k; P.aL = [-.4 * k, 0, -.1, -.8 * k]; P.aR = [-.4 * k, 0, .1, .8 * k]; } },
  shrug(P, u, a) { const k = sm(0, .2, u) * (1 - sm(.85, 1, u)); P.aL = [-.6 * k, 0, -.9 * k, 1.6 * k]; P.aR = [-.6 * k, 0, .9 * k, 1.6 * k]; P.hz = .25 * k; P.y = .06 * Math.abs(Math.sin(a.t * 5)) * k; },
  flex(P, u, a) { const k = sm(0, .2, u), pulse = Math.max(0, Math.sin(a.t * 6)); P.aL = [0, 0, -1.5 * k, -2.2 * k]; P.aR = [0, 0, 1.5 * k, 2.2 * k]; P.sq = 1 + .04 * pulse * k; P.lean = -.1 * k; },
  spinpose(P, u) { if (u < .6) { const k = u / .6; P.rotY = k * Math.PI * 6; P.y = Math.sin(k * Math.PI) * .7; P.aL[2] = -1.4; P.aR[2] = 1.4; } else { const k = sm(.6, .75, u); P.aL = [0, 0, -2.7 * k, 0]; P.aR = [-1.2 * k, 0, .3, 1.2 * k]; P.lean = -.12 * k; P.sq = 1 + .05 * k; } },
  crane(P, u, a) { const k = sm(0, .25, u); P.lR = [-1.3 * k, 1.2 * k]; P.aL = [0, 0, -2.2 * k, -.4]; P.aR = [0, 0, 2.2 * k, .4]; P.y = .05 * k; P.tilt = Math.sin(a.t * 2) * .04; },
  legend(P, u, a) { const k = sm(0, .3, u); P.y = .35 * k + Math.sin(a.t * 3) * .05; P.aL = [0, 0, -2.6 * k, 0]; P.aR = [0, 0, 2.6 * k, 0]; P.lean = -.15 * k; P.sq = 1 + .05 * k; },
});
function celebrate(p, isPlayer, legendEl) {
  if (legendEl) {
    pAct(p, 'legend'); setFace(p, 'happy', 3);
    const cols = ELC[legendEl] || ELC.fire, cx = pX(p);
    emitter(() => { const a = TIME.value * 4 + Math.random() * 6; return V(cx + Math.cos(a) * .9, rnd(.2, 2.2), Math.sin(a) * .6); }, 2.4, pos => {
      emit(legendEl === 'fire' ? 'fire' : legendEl === 'water' ? 'splash' : 'flake', pos, 2, { colors: cols, speed: .5, size: .9 }); emit('magic', pos, 1, { colors: cols });
    }, .02);
    groundRing(V(cx, 0, 0), cols[1], 3, .6);
    return;
  }
  const owned = CELEBS.filter(c => condOK(c.cond)).map(c => c.id);
  let id = isPlayer ? S.cust.celebrate : 'random';
  if (id === 'random' || !owned.includes(id)) id = pick(isPlayer ? owned : CELEBS.map(c => c.id));
  pAct(p, id); setFace(p, id === 'shrug' ? 'smug' : 'happy', 3);
  if (id === 'spinpose') schedule(1.3, () => emit('confetti', V(pX(p), 2, 0), 80, { up: 4 }));
}
function loserReact(p) {
  const r = pick(['sit', 'fall', 'stomp']);
  pAct(p, r, r === 'fall' ? { dir: p === playerPeng ? -1 : 1, dur: 99 } : r === 'stomp' ? { dur: 2.2 } : {});
  setFace(p, r === 'stomp' ? 'angry' : 'sad', 6);
}

// the two fighters
const playerPeng = makePenguin();
const oppPeng = makePenguin();
playerPeng.rotY = .5;
oppPeng.rotY = -.5;
setBelt(playerPeng, S.belt);
setLook(playerPeng, playerLook());
