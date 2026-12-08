
// ---------- sound & music (all generated with the Web Audio API) ----------
const SND = (() => {
  let ctx = null, master, comp, sfx, mus, echo, noiseBuf, theme = null, pending = 'classic', step = 0, nextT = 0, timer = 0, duck = 1;
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = S.muted ? 0 : 1; master.connect(ctx.destination);
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
    sfx = ctx.createGain(); sfx.gain.value = .9 * S.settings.sfx; sfx.connect(comp);
    mus = ctx.createGain(); mus.gain.value = .32 * S.settings.music; mus.connect(comp);
    // feedback echo used by the music for space
    echo = ctx.createDelay(1); echo.delayTime.value = .36;
    const fb = ctx.createGain(); fb.gain.value = .38;
    const wet = ctx.createGain(); wet.gain.value = .35;
    echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(mus);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    nextT = ctx.currentTime + .1;
    timer = setInterval(sequencer, 25);
    if (pending) setTheme(pending);
  }
  const T = () => ctx ? ctx.currentTime : 0;
  function env(g, t, vol, a, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, .0002), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur);
  }
  function tone({ f = 440, f2, type = 'sine', t = T(), dur = .3, vol = .3, a = .005, dest, lp, slide, vib = 0, echoAmt = 0 }) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + (slide || dur));
    let node = o;
    if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
    if (vib) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = 5.5; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + a + dur + .05);
    }
    node.connect(g); env(g, t, vol, a, dur);
    g.connect(dest || sfx);
    if (echoAmt) { const eg = ctx.createGain(); eg.gain.value = echoAmt; g.connect(eg); eg.connect(echo); }
    o.start(t); o.stop(t + a + dur + .05);
  }
  function noise({ t = T(), dur = .3, vol = .3, a = .005, type = 'bandpass', f = 1000, f2, q = 1, dest, echoAmt = 0 }) {
    if (!ctx) return;
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf;
    fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + a + dur);
    s.connect(fl); fl.connect(g); env(g, t, vol, a, dur); g.connect(dest || sfx);
    if (echoAmt) { const eg = ctx.createGain(); eg.gain.value = echoAmt; g.connect(eg); eg.connect(echo); }
    s.start(t, Math.random() * 1.5); s.stop(t + a + dur + .05);
  }
  // ----- sound effects -----
  const fxs = {
    hit(el, num = 5) {
      const k = clamp((num - 2) / 10, 0, 1), t = T(), v = .45 + .55 * k, L = 1 + .7 * k;
      if (el === 'fire') {
        noise({ t, dur: .35 * L, vol: .5 * v, a: .06, f: 300, f2: 2800, q: 1.2 });
        for (let i = 0; i < 10 + 18 * k; i++) noise({ t: t + .15 + Math.random() * .55 * L, dur: .02 + Math.random() * .03, vol: .25 * v, type: 'highpass', f: 1800 + Math.random() * 3000 });
        tone({ t: t + .12, f: 140, f2: 50, dur: .35 * L, vol: .35 * v });
      } else if (el === 'water') {
        noise({ t, dur: .55 * L, vol: .55 * v, a: .01, type: 'lowpass', f: 4000, f2: 500 });
        for (let i = 0; i < 6 + 8 * k; i++) { const s = t + .05 + Math.random() * .45 * L, f = 300 + Math.random() * 500; tone({ t: s, f, f2: f * 2.2, dur: .06, vol: .12 * v, slide: .06 }); }
        tone({ t, f: 110, f2: 55, dur: .25, vol: .3 * v });
      } else if (el === 'snow') {
        for (let i = 0; i < 6 + 4 * k; i++) noise({ t: t + i * .035, dur: .03 + Math.random() * .04, vol: .35 * v, f: 1600 + Math.random() * 2500, q: 1.5 });
        tone({ t: t + .02, f: 130, f2: 42, dur: .35 * L, vol: .6 * v });
      } else { // shadow strike
        noise({ t, dur: .4 * L, vol: .4 * v, a: .05, type: 'lowpass', f: 300, f2: 1600 });
        tone({ t, f: 220, f2: 60, type: 'sawtooth', dur: .4, vol: .15 * v, lp: 800 });
      }
      if (k > .45) tone({ t: t + .05, f: 70, f2: 30, dur: .6 * L, vol: .5 * k }); // big hits get a deep boom
    },
    swoosh(v = .28) { noise({ dur: .16, vol: v, a: .04, f: 500, f2: 3200, q: 2 }); },
    click() { tone({ f: 900, f2: 700, dur: .05, vol: .12, type: 'triangle' }); },
    gong() {
      const t = T();
      noise({ t, dur: .25, vol: .3, type: 'lowpass', f: 900 });
      [[1, 4, .45], [2.76, 2.6, .22], [5.4, 1.6, .12], [8.93, .9, .07], [1.5, 3.2, .1]].forEach(([r, d, v]) => {
        tone({ t, f: 98 * r, dur: d, vol: v, a: .01 }); tone({ t, f: 98 * r * 1.004, dur: d * .8, vol: v * .6, a: .01 });
      });
    },
    fanfare() {
      const t = T(), n = [72, 76, 79, 84];
      n.forEach((m, i) => { tone({ t: t + i * .13, f: mf(m), type: 'sawtooth', dur: .22, vol: .16, lp: 2600 }); tone({ t: t + i * .13, f: mf(m), type: 'triangle', dur: .25, vol: .14 }); });
      [72, 76, 79, 84, 88].forEach(m => { tone({ t: t + .55, f: mf(m), type: 'sawtooth', dur: 1.1, vol: .09, lp: 2400, vib: 3 }); });
      tone({ t: t + .55, f: mf(48), type: 'triangle', dur: 1.2, vol: .25 });
      for (let i = 0; i < 6; i++) tone({ t: t + .6 + i * .07, f: mf(96 + (i % 3) * 4), dur: .4, vol: .05 });
    },
    lose() {
      const t = T();
      [67, 66, 65].forEach((m, i) => tone({ t: t + i * .38, f: mf(m), f2: mf(m) * .97, type: 'sawtooth', dur: .3, vol: .16, lp: 900 }));
      tone({ t: t + 1.14, f: mf(64), f2: mf(62), slide: 1, type: 'sawtooth', dur: 1.1, vol: .16, lp: 800, vib: 6 });
    },
    draw() { const t = T(); tone({ t, f: mf(67), type: 'triangle', dur: .3, vol: .2 }); tone({ t: t + .3, f: mf(67), type: 'triangle', dur: .5, vol: .2 }); },
    chime(m = 84, v = .18) { const t = T(), f = mf(m); tone({ t, f, dur: 1.4, vol: v, echoAmt: .4 }); tone({ t, f: f * 2.01, dur: .9, vol: v * .4 }); tone({ t, f: f * 3, dur: .5, vol: v * .2 }); },
    sparkle() { const t = T(); for (let i = 0; i < 8; i++) tone({ t: t + i * .06, f: mf(88 + [0, 4, 7, 12][i % 4]), dur: .35, vol: .07, echoAmt: .3 }); },
    riser(dur = 1, r = 2) { const t = T(); noise({ t, dur, vol: .12 + .04 * r, a: dur * .9, f: 400, f2: 4000, q: 3 }); tone({ t, f: 200, f2: 200 * (2 + r), slide: dur, dur, vol: .05 + .02 * r, a: dur * .8, type: 'triangle' }); },
    reveal(r) { const base = [72, 76, 79, 84, 88][r]; fxs.chime(base, .12 + .03 * r); if (r >= 3) setTimeout(() => fxs.chime(base + 7, .15), 120); if (r === 4) setTimeout(() => fxs.sparkle(), 220); },
    belt() { fxs.fanfare(); setTimeout(() => fxs.sparkle(), 700); },
    rumble() { const t = T(); noise({ t, dur: 1.4, vol: .5, a: .3, type: 'lowpass', f: 180, f2: 90 }); tone({ t, f: 45, f2: 35, dur: 1.4, vol: .4, a: .3 }); },
    hop() { tone({ f: 380, f2: 760, dur: .08, vol: .12, type: 'square', lp: 2000 }); },
    wave() { const t = T(); noise({ t, dur: 1.3, vol: .5, a: .5, type: 'lowpass', f: 300, f2: 3000 }); noise({ t: t + .7, dur: .8, vol: .35, type: 'highpass', f: 2000, f2: 500 }); },
    freeze() { const t = T(); for (let i = 0; i < 8; i++) noise({ t: t + i * .03, dur: .04, vol: .2, type: 'highpass', f: 3000 + Math.random() * 3000 }); tone({ t, f: mf(96), dur: .8, vol: .08, echoAmt: .4 }); tone({ t, f: mf(103), dur: .6, vol: .05 }); },
    zap() { const t = T(); tone({ t, f: 1400, f2: 90, slide: .25, type: 'sawtooth', dur: .28, vol: .12, lp: 3000 }); noise({ t, dur: .2, vol: .2, f: 2500, q: .7 }); },
    good() { fxs.chime(84, .14); },
    perfect() { const t = T(); [84, 88, 91, 96].forEach((m, i) => tone({ t: t + i * .05, f: mf(m), dur: .5, vol: .1, echoAmt: .3 })); },
    buzz() { tone({ f: 110, type: 'square', dur: .3, vol: .12, lp: 900 }); tone({ f: 116, type: 'square', dur: .3, vol: .1, lp: 900 }); },
    burn() { noise({ dur: .6, vol: .35, a: .02, f: 1500, f2: 400, q: .8 }); },
    pack() { const t = T(); noise({ t, dur: .3, vol: .3, a: .01, type: 'highpass', f: 1500 }); fxs.sparkle(); },
    ultimate() { const t = T(); tone({ t, f: 55, f2: 30, dur: 1.6, vol: .6 }); noise({ t, dur: 1.2, vol: .3, type: 'lowpass', f: 400, f2: 80 }); [48, 55, 60, 64].forEach(m => tone({ t: t + .05, f: mf(m), type: 'sawtooth', dur: 1.4, vol: .05, lp: 1200, vib: 4 })); },
    cutin() { const t = T(); noise({ t, dur: .35, vol: .35, a: .02, f: 800, f2: 6000, q: 1.5 }); tone({ t: t + .25, f: 2400, f2: 3200, dur: .5, vol: .06, echoAmt: .4 }); },
    slam() { const t = T(); tone({ t, f: 90, f2: 40, dur: .5, vol: .7 }); noise({ t, dur: .4, vol: .45, type: 'lowpass', f: 2200, f2: 200 }); noise({ t: t + .02, dur: 1.2, vol: .12, a: .01, type: 'highpass', f: 5000 }); },
    announce() { const t = T(); [72, 76, 79].forEach((m, i) => tone({ t: t + i * .04, f: mf(m), type: 'square', dur: .25, vol: .06, lp: 2600 })); tone({ t: t + .12, f: mf(84), type: 'triangle', dur: .4, vol: .12 }); },
    roar() { const t = T(); tone({ t, f: 900, f2: 300, slide: .8, type: 'sawtooth', dur: .9, vol: .12, lp: 2500, vib: 30 }); noise({ t, dur: .9, vol: .2, f: 1200, f2: 500, q: 2 }); },
    freezeAll() { const t = T(); for (let i = 0; i < 14; i++) tone({ t: t + i * .04, f: mf(90 + (i * 5) % 14), dur: .6, vol: .05, echoAmt: .5 }); noise({ t, dur: 1.2, vol: .15, a: .3, type: 'highpass', f: 4000 }); },
    whoosh() { noise({ dur: .22, vol: .25, a: .05, f: 400, f2: 2400, q: 1.2 }); },
    hover() { tone({ f: 1400, f2: 1700, dur: .03, vol: .035, type: 'sine' }); },
  };
  // ----- music: a small step sequencer, one theme per dojo -----
  const M = (t, m, dur, vol, type = 'triangle', extra = {}) => tone({ t, f: mf(m), dur, vol, type, dest: mus, ...extra });
  const THEMES = {
    classic: { bpm: 72, len: 64, play(s, t, d) { // calm koto plucks over a soft drone
      const sc = [62, 63, 67, 69, 70, 74, 75, 79, 81];
      const mel = [5, -1, -1, 4, 3, -1, -1, -1, 2, -1, 3, -1, 4, -1, -1, -1, 5, -1, 6, -1, 7, -1, -1, 6, 5, -1, 4, -1, 3, -1, -1, -1,
        4, -1, -1, 3, 2, -1, -1, -1, 1, -1, 2, -1, 0, -1, -1, -1, 2, -1, 3, -1, 4, -1, 5, -1, 4, -1, 3, -1, 2, -1, -1, -1];
      if (mel[s] >= 0) { M(t, sc[mel[s]], 1.1, .16, 'triangle', { echoAmt: .5 }); M(t, sc[mel[s]] + 12, .25, .03, 'sine'); }
      if (s % 16 === 0) { const b = [38, 38, 43, 45][s / 16]; M(t, b, d * 15, .14, 'sine', { a: .4 }); M(t, b + 7, d * 15, .05, 'sine', { a: .6 }); }
      if (s % 8 === 4) noise({ t, dur: .05, vol: .04, type: 'bandpass', f: 1800, q: 4, dest: mus });
    } },
    fire: { bpm: 140, len: 64, play(s, t, d) { // intense taiko drums
      const b = s % 16, bar = Math.floor(s / 16);
      const big = [0, 3, 6, 8, 10, 11, 14];
      if (big.includes(b)) { tone({ t, f: 120, f2: 45, dur: .35, vol: .55, dest: mus }); noise({ t, dur: .08, vol: .2, type: 'lowpass', f: 600, dest: mus }); }
      if (b === 4 || b === 12) { tone({ t, f: 230, f2: 130, dur: .18, vol: .3, dest: mus }); noise({ t, dur: .07, vol: .22, type: 'highpass', f: 2500, dest: mus }); }
      if (b % 2 === 1) noise({ t, dur: .025, vol: .07, type: 'highpass', f: 6000, dest: mus });
      if (bar === 3 && b >= 12) tone({ t, f: 180 + b * 8, f2: 100, dur: .12, vol: .3, dest: mus });
      const bass = [38, 38, 41, 38, 43, 38, 41, 40];
      if (b % 2 === 0) M(t, bass[(b / 2) % 8] + (bar === 2 ? 3 : 0), d * 1.6, .12, 'sawtooth', { lp: 500 });
      if (b === 0 && bar % 2 === 0) [50, 53, 57].forEach(m => M(t, m, d * 6, .05, 'sawtooth', { lp: 1400 }));
    } },
    water: { bpm: 92, len: 64, play(s, t, d) { // flowing arpeggios
      const chords = [[62, 65, 69, 72, 76], [58, 62, 65, 69, 74], [55, 58, 62, 65, 69], [57, 61, 64, 67, 71]];
      const c = chords[Math.floor(s / 16)], b = s % 16, seq = [0, 1, 2, 3, 4, 3, 2, 1];
      M(t, c[seq[b % 8]] + (b >= 8 ? 12 : 0), d * 3, .07, 'sine', { echoAmt: .5 });
      if (b === 0 || b === 8) M(t, c[0] - 24, d * 8, .16, 'sine', { a: .05 });
      if (b === 0) c.slice(0, 3).forEach(m => M(t, m, d * 15, .03, 'triangle', { a: 1.2 }));
      if (Math.random() < .12) tone({ t, f: 1200 + Math.random() * 900, f2: 2600, dur: .05, vol: .03, dest: mus });
    } },
    snow: { bpm: 60, len: 32, play(s, t, d) { // airy bells and wind
      const sc = [76, 78, 80, 83, 85, 88, 90, 92];
      if (s % 3 === 0 && Math.random() < .7) M(t, pick(sc), 2.6, .07, 'sine', { echoAmt: .6 });
      if (s % 16 === 0) { noise({ t, dur: d * 15, vol: .06, a: d * 6, type: 'bandpass', f: 500, f2: 1600, q: 6, dest: mus }); [52, 59, 64].forEach(m => M(t, m, d * 15, .04, 'sine', { a: 2 })); }
    } },
    sensei: { bpm: 66, len: 64, play(s, t, d) { // ancient and powerful
      const b = s % 16;
      if (b === 0) { tone({ t, f: 95, f2: 50, dur: .7, vol: .5, dest: mus }); M(t, 38, d * 16, .07, 'sawtooth', { lp: 300, a: .5 }); M(t, 45, d * 16, .05, 'sawtooth', { lp: 300, a: .5 }); }
      if (b === 10) tone({ t, f: 95, f2: 50, dur: .5, vol: .3, dest: mus });
      if (s === 0) [1, 2.76, 5.4].forEach((r, i) => tone({ t, f: 73 * r, dur: 4 - i, vol: .08 / (i + 1), dest: mus }));
      const mel = { 0: 74, 3: 75, 4: 79, 8: 81, 12: 79, 14: 75, 16: 74, 24: 70, 28: 69, 32: 74, 36: 79, 38: 81, 40: 86, 44: 84, 48: 81, 52: 79, 56: 75, 60: 74 };
      if (mel[s]) { M(t, mel[s], d * 3.5, .09, 'sine', { vib: 4, a: .08, echoAmt: .45 }); noise({ t, dur: .25, vol: .03, a: .05, f: mf(mel[s]) * 2, q: 8, dest: mus }); }
    } },
  };
  function sequencer() {
    if (!ctx || !theme) return;
    while (nextT < ctx.currentTime + .15) {
      const th = THEMES[theme], d = 60 / th.bpm / 4;
      try { th.play(step % th.len, nextT, d); } catch (e) {}
      step++; nextT += d;
    }
  }
  function setTheme(name) {
    pending = name;
    if (!ctx || theme === name) return;
    theme = name; step = 0; nextT = Math.max(nextT, ctx.currentTime + .05);
  }
  function setMuted(m) {
    S.muted = m; save();
    if (ctx) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, .05);
  }
  function setDuck(v) { duck = v; if (ctx) mus.gain.setTargetAtTime(.32 * v * S.settings.music, ctx.currentTime, .1); }
  function setVolumes() { if (!ctx) return; mus.gain.setTargetAtTime(.32 * duck * S.settings.music, ctx.currentTime, .05); sfx.gain.setTargetAtTime(.9 * S.settings.sfx, ctx.currentTime, .05); }
  const play = (name, ...a) => { if (ctx && !S.muted) try { fxs[name](...a); } catch (e) {} };
  return { init, play, setTheme, setMuted, setDuck, setVolumes };
})();
