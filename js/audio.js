// 音樂檔在 assets/music；音效由程式即時合成。
(() => {
  const BGM = 76 * 240 / 158; // 背景音樂剛好循環在整數小節
  const LOUD = 1.5; // 音樂節奏第二階段兩首疊在一起時的音量
  let ac, out, songN, songG, moreG, bgm = false, pace = 1, turn = null, noise, on = true;
  try { on = localStorage.getItem('p6-sound') !== '0'; } catch {}
  const init = () => { if (ac) { if (ac.state !== 'running') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination); if (bgm) { bgm = false; Snd.music('bgm'); } } catch { ac = null; } };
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
  // 音樂檔：用 script 載入，這樣直接開檔案也能玩。回傳 { buf, on }，on 是第一個聲音的秒數（各瀏覽器解碼後開頭的空白不一樣）；失敗回傳 null
  const code = {}, bufs = {};
  const fetchCode = k => code[k] ||= new Promise(ok => { const f = window.AUDIO_FILES?.[k]; if (!f) return ok(null); const e = document.createElement('script'); e.src = f; e.onload = () => ok(window.AUDIO_DATA?.[k]); e.onerror = () => ok(null); document.head.append(e); });
  const load = k => bufs[k] ||= fetchCode(k).then(b => b && ac && new Promise((ok, no) => ac.decodeAudioData(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer, ok, no)).then(buf => { const d = buf.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .004) i++; delete window.AUDIO_DATA[k]; return { buf, on: i / buf.sampleRate }; })).catch(() => null);
  // 播放音樂檔。from～to 是循環範圍（秒，從第一個聲音算起）
  const file = (s, g, at, [from, to] = [], off = 0, rate = 1) => { const n = ac.createBufferSource(); n.buffer = s.buf; if (to) { n.loop = true; n.loopStart = s.on + from; n.loopEnd = s.on + to; } n.playbackRate.value = rate; n.connect(g); n.start(at, s.on + off); return n; };
  const lag = () => Math.min(.3, ac.outputLatency || ac.baseLatency || 0);
  const kill = g => { try { g?.gain.setValueAtTime(0, ac.currentTime); g?.disconnect(); } catch {} };
  window.Snd = {
    init, compose,
    get on() { return on; },
    toggle() { on = !on; init(); if (out) out.gain.value = on ? .5 : 0; try { localStorage.setItem('p6-sound', on ? '1' : '0'); } catch {} return on; },
    load(k) { return ac ? load(k) : fetchCode(k); },
    // 背景音樂：首頁和遊戲之間換來換去都不中斷。還沒碰過畫面時瀏覽器不給放，先記著
    music(name) {
      if (!name) return this.stop(); if (bgm) return; this.stop(); bgm = true; if (!ac) { fetchCode('bgm'); return; }
      load('bgm').then(s => { if (!s || !bgm || songG) return; const g = songG = ac.createGain(); g.gain.value = .55; g.connect(out); songN = file(s, g, ac.currentTime + .05, [0, BGM], 0, pace); });
    },
    // 背景音樂的速度
    pace(r) { if (r === pace) return; pace = r; if (ac && bgm && songN) songN.playbackRate.setValueAtTime(r, ac.currentTime); },
    // 背景音樂停住 d 秒，再從停住的地方接著放
    stall(d) { if (!ac || !bgm || !songG || !songN) return; const a = ac.currentTime, p = songN.playbackRate, v = songG.gain; v.setValueAtTime(0, a); p.setValueAtTime(0, a); p.setValueAtTime(pace, a + d); v.setValueAtTime(.55, a + d); },
    // 音樂節奏的歌：前奏 lead 秒後是第 0 秒；回傳第 0 秒聽到的時刻（performance.now）。沒有音樂檔時用 alt 合成
    // from：直接從歌的第幾秒接著放，回傳那一秒聽到的時刻；rate：播放速度，越慢聲音越低
    async beat({ lead, loop, alt, from, rate = 1 }) {
      const wait = from == null ? lead : 0;
      this.stop(); const mine = {}; turn = mine; if (!ac) return performance.now() + wait * 1000;
      const s = await load('beat'); if (ac.state !== 'running') await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 600))]); if (turn !== mine) return;
      const g = songG = ac.createGain(), at = ac.currentTime + .08; g.connect(out);
      if (s) { g.gain.value = 1.3; songN = file(s, g, at, loop ? [lead, lead + loop] : undefined, from == null ? 0 : lead + from, rate); } else { songN = null; g.gain.value = .8; playAt(alt, at + wait, g); }
      return performance.now() + (.08 + wait + lag()) * 1000;
    },
    // 目前的歌在 d 秒內慢慢變成 rate 倍速，聲音跟著變低；回傳聽到開始變慢的時刻
    bend(rate, d) { if (ac && songN) { const p = songN.playbackRate; p.setValueAtTime(1, ac.currentTime); p.linearRampToValueAtTime(rate, ac.currentTime + d); } return performance.now() + (ac ? lag() * 1000 : 0); },
    files: k => !!window.AUDIO_FILES?.[k],
    // 目前的歌慢慢變小聲
    fade(d = 1) { if (ac && songG) { songG.gain.setValueAtTime(songG.gain.value, ac.currentTime); songG.gain.linearRampToValueAtTime(0, ac.currentTime + d); } },
    // 接在目前的歌後面（無限關）
    async more(s, delay) { const at = ac && ac.currentTime + delay, g = songG; if (ac && g && !await load('beat') && g === songG) playAt(s, Math.max(at, ac.currentTime + .02), g); },
    // 疊在目前的歌上面再放一首；原本那首變調的歌同時變大聲、音高忽高忽低，蓋過疊上來的這首
    async layer(alt, quick) {
      if (!ac) return; const mine = turn, s = await load('odd'); if (turn !== mine) return; kill(moreG);
      const a = ac.currentTime, g = moreG = ac.createGain(), d = quick ? .3 : 5;
      // 兩首一起放會超過音量上限，用壓縮器擋住，才不會爆音
      const c = ac.createDynamicsCompressor(), up = ac.createGain(); c.threshold.value = -10; c.knee.value = 6; c.ratio.value = 14; c.attack.value = .002; c.release.value = .15; up.gain.value = LOUD; c.connect(up); up.connect(out);
      g.gain.setValueAtTime(.15, a); g.gain.linearRampToValueAtTime(s ? 1.4 : .95, a + d); g.connect(c);
      if (songG) { songG.disconnect(); songG.connect(c); songG.gain.setValueAtTime(songG.gain.value, a); songG.gain.linearRampToValueAtTime(3, a + d); }
      if (songN) for (const [f, v] of [[.23, .05], [.9, .025]]) { const o = ac.createOscillator(), w = ac.createGain(); o.frequency.value = f; w.gain.setValueAtTime(0, a); w.gain.linearRampToValueAtTime(v, a + d * 2); o.connect(w); w.connect(songN.playbackRate); o.start(); songN.addEventListener('ended', () => o.stop()); }
      if (s) file(s, g, a + .05, [0, s.buf.duration - s.on - .06]); else playAt(alt, a + .1, g);
    },
    // 按中星星的聲音：短短一聲沙鈴，不跟歌的旋律打架
    tick() { if (!ac || !on) return; if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * .06, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; } const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noise; f.type = 'highpass'; f.frequency.value = 3500; g.gain.value = .55; n.connect(f); f.connect(g); g.connect(out); n.start(); tone(1760, ac.currentTime, .05, 'sine', .07); },
    stop() { turn = null; songN = null; if (ac) { kill(songG); kill(moreG); } songG = moreG = null; bgm = false; },
    fx(k) { if (!ac || !on) return; const t = ac.currentTime, q = (a, d = .09, ty = 'square', v = .08) => a.forEach((f, i) => tone(f, t + i * d * .7, d, ty, v));
      ({ tap: () => q([660], .06), jump: () => q([392, 587], .09), duck: () => q([330, 247], .08), coin: () => q([988, 1319], .08), hit: () => q([140, 90], .16, 'sawtooth', .12), ok: () => q([523, 659, 784, 1047], .14, 'triangle', .16), bad: () => q([233, 196], .18, 'square', .07), hitnote: () => q([1175], .05, 'sine', .1), miss: () => q([110], .08, 'square', .05), off: () => q([392, 262, 131], .2, 'sine', .16) })[k]?.(); },
  };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
})();
