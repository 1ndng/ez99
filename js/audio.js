// 音樂與音效全部由程式即時合成，沒有使用任何現成歌曲。
(() => {
  let ac, out, songG, moreG, bgm, timer, on = true;
  try { on = localStorage.getItem('p6-sound') !== '0'; } catch {}
  const init = () => { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination); } catch { ac = null; } };
  const tone = (f, at, d, type = 'triangle', v = .2, to = out) => { if (!ac || !to) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .012); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g); g.connect(to); o.start(at); o.stop(at + d + .03); };
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const SC = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  // 依種子做出固定的旋律：AABA 段落，每段四小節
  const compose = ({ seed, bpm, bars = 16, root = 60, scale = 'maj', dense = .5 }) => {
    const r = rnd(seed), e = 30 / bpm, sc = SC[scale];
    const part = () => { let p = 5; const a = []; for (let b = 0; b < 4; b++) for (let i = 0; i < 8; i++) { const strong = i % 2 === 0; if (strong ? r() < .55 + dense * .45 : r() < dense * .6) { p = Math.max(1, Math.min(11, p + Math.round((r() - .5) * 5))); a.push([b * 8 + i, p]); } } return a; };
    const A = part(), B = part(), notes = [], bass = [], ch = scale === 'maj' ? [0, 7, 9, 5] : [0, 8, 3, 7];
    for (let s = 0; s < bars / 4; s++) for (const [i, p] of (s % 4 === 2 ? B : A)) notes.push({ t: (s * 32 + i) * e, n: root + 12 * Math.floor(p / 5) + sc[p % 5], p, beat: i });
    for (let b = 0; b < bars; b++) for (const i of [0, 3, 4, 6]) bass.push({ t: (b * 8 + i) * e, n: root - 24 + ch[b % 4] + (i === 4 ? 7 : 0) });
    return { notes, bass, len: bars * 8 * e, e };
  };
  const playAt = (s, at, g, soft) => { for (const x of s.notes) tone(hz(x.n), at + x.t, s.e * 1.7, soft ? 'sine' : 'triangle', .2, g); if (!soft) for (const x of s.bass) tone(hz(x.n), at + x.t, s.e * 1.5, 'square', .055, g); };
  const TUNES = { home: { seed: 77, bpm: 126, dense: .5 }, quiet: { seed: 31, bpm: 58, dense: .1, scale: 'min', root: 67 }, runner: { seed: 5, bpm: 156, dense: .6 }, date: { seed: 19, bpm: 84, dense: .35, root: 62 }, cook: { seed: 42, bpm: 132, dense: .5, root: 57 }, dress: { seed: 8, bpm: 112, dense: .45, root: 64 }, pet: { seed: 12, bpm: 104, dense: .4, root: 67 } };
  const kill = g => { try { g?.gain.setValueAtTime(0, ac.currentTime); g?.disconnect(); } catch {} };
  window.Snd = {
    init, compose,
    get on() { return on; },
    toggle() { on = !on; init(); if (out) out.gain.value = on ? .5 : 0; try { localStorage.setItem('p6-sound', on ? '1' : '0'); } catch {} return on; },
    music(name) {
      if (bgm === name && songG) return; this.stop(); bgm = name; if (!ac || !TUNES[name]) return;
      const s = compose({ ...TUNES[name], bars: 16 }), g = songG = ac.createGain(); g.gain.value = name === 'quiet' ? .35 : .4; g.connect(out);
      let at = ac.currentTime + .1; const go = () => { if (songG !== g) return; if (ac.currentTime > at - 1) { at = Math.max(at, ac.currentTime + .05); playAt(s, at, g, name === 'quiet' || name === 'date'); at += s.len; } }; go(); timer = setInterval(go, 400);
    },
    song(s, delay, soft) { this.stop(); if (!ac) return; const g = songG = ac.createGain(); g.gain.value = .8; g.connect(out); playAt(s, ac.currentTime + delay, g, soft); },
    // 接在目前的歌後面（無限關）
    more(s, delay) { if (ac && songG) playAt(s, ac.currentTime + Math.max(.02, delay), songG); },
    // 疊在目前的歌上面再放一首
    layer(s) { if (!ac) return; kill(moreG); const g = moreG = ac.createGain(); g.gain.setValueAtTime(.15, ac.currentTime); g.gain.linearRampToValueAtTime(.95, ac.currentTime + 5); g.connect(out); playAt(s, ac.currentTime + .1, g); },
    // 按中星星的聲音；d 是長按的秒數，回傳的函式可以提早停掉
    note(n, d = 0) {
      if (!ac || !on) return; const at = ac.currentTime, g = ac.createGain(); g.connect(out);
      tone(hz(n), at, d ? d + 1.2 : .5, 'triangle', .26, g); tone(hz(n + 12), at, .22, 'sine', .1, g);
      if (d) { g.gain.setValueAtTime(1, at + d); g.gain.linearRampToValueAtTime(0, at + d + .15); }
      return () => { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + .06); };
    },
    stop() { clearInterval(timer); if (ac) { kill(songG); kill(moreG); } songG = moreG = null; bgm = null; },
    fx(k) { if (!ac || !on) return; const t = ac.currentTime, q = (a, d = .09, ty = 'square', v = .08) => a.forEach((f, i) => tone(f, t + i * d * .7, d, ty, v));
      ({ tap: () => q([660], .06), jump: () => q([392, 587], .09), duck: () => q([330, 247], .08), coin: () => q([988, 1319], .08), hit: () => q([140, 90], .16, 'sawtooth', .12), ok: () => q([523, 659, 784, 1047], .14, 'triangle', .16), bad: () => q([233, 196], .18, 'square', .07), hitnote: () => q([1175], .05, 'sine', .1), miss: () => q([110], .08, 'square', .05), off: () => q([392, 262, 131], .2, 'sine', .16) })[k]?.(); },
  };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
})();
