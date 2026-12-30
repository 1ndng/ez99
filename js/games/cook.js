// 成燦：在蛋糕上畫巧克力醬
Games.cook = x => {
  const { T, t, g, mode, pick } = x, C = T.cook, second = mode === 'second';
  g.level ||= 1;
  // 成燦是一張照片，用動作表示狀態：happy 跳一下、puzzled 搖晃、其他不動
  x.stage.innerHTML = `<div class="ask" hidden></div><div class="who"><div class="chef">${img('cook_chef')}</div><div class="ans" hidden></div></div>`;
  x.ctl.innerHTML = `<div class="cake">${img('cook_cake')}<canvas></canvas></div><button data-r>${C.reset}</button><button data-ok class="main">${C.done}</button>`;
  const q = s => x.stage.querySelector(s), c = s => x.ctl.querySelector(s), cv = c('canvas'), p = cv.getContext('2d');
  const chef = k => { const e = q('.chef'); e.className = 'chef'; void e.offsetWidth; if (k) e.classList.add(k); };
  // ask：上方傳來的要求；ans：成燦自己說的話
  const talk = s => (txt, red) => { const e = q(s); e.hidden = true; void e.offsetWidth; e.textContent = txt; e.classList.toggle('redt', !!red); e.hidden = !txt; }, ask = talk('.ask'), ans = talk('.ans');

  // 醬料：每一筆是一串座標，以蛋糕上面的寬為 1，高為 RY；畫三層（深色邊、本體、亮光）
  const CHOCO = ['#43200f', '#6e3718', '#b87a4c'], RED = ['#7d0a0a', '#d3161a', '#ff8d80'], LINE = .034, RY = .5525;
  let lines = [], sos = [], fade = 1, grow = 0, drawing = null, pen = 0, busy = true, odd = 0;
  const layer = (all, col) => [[1, 0], [.74, 0], [.17, -.2]].forEach(([w, off], i) => {
    const S = cv.width, u = LINE * S; p.strokeStyle = p.fillStyle = col[i]; p.lineCap = p.lineJoin = 'round';
    for (const l of all) {
      const P = l.map(([a, b]) => [a * S + off * u, b * S + off * u]); if (!P.length) continue; p.lineWidth = u * w;
      p.beginPath();
      if (P.length < 2) { p.arc(P[0][0], P[0][1], u * w / 2, 0, 7); p.fill(); continue; }
      p.moveTo(...P[0]); for (let k = 1; k < P.length - 1; k++) p.quadraticCurveTo(P[k][0], P[k][1], (P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2);
      p.lineTo(...P.at(-1)); p.stroke();
    }
  });
  const draw = () => {
    p.clearRect(0, 0, cv.width, cv.height);
    if (fade > 0) { p.globalAlpha = fade; layer(lines, CHOCO); p.globalAlpha = 1; }
    if (grow > 0) { let n = Math.floor(grow * sos.reduce((a, l) => a + l.length, 0)); const part = []; for (const l of sos) { if (n <= 0) break; part.push(l.slice(0, n)); n -= l.length; } layer(part, RED); }
  };
  const size = () => { const s = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2)); if (s && s !== cv.width) { cv.width = s; cv.height = Math.round(s * RY); } draw(); };
  x.resize = size; size();

  // 手機直拿時整個畫面轉了 90 度，座標要跟著換
  const turned = matchMedia('(orientation:portrait) and (max-width:600px)');
  const at = e => { const r = cv.getBoundingClientRect(); return turned.matches ? [(e.clientY - r.top) / r.height, (r.right - e.clientX) / r.height] : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width]; };
  const add = e => {
    let [a, b] = at(e); const d = Math.hypot((a - .5) / (.5 - LINE / 2), (b - RY / 2) / (RY / 2 - LINE / 2)); if (d > 1) { a = .5 + (a - .5) / d; b = RY / 2 + (b - RY / 2) / d; } // 不會畫到蛋糕外面
    const l = drawing.at(-1); if (!l || Math.hypot(a - l[0], b - l[1]) > .008) { drawing.push([a, b]); draw(); }
  };
  cv.onpointerdown = e => {
    if (busy || drawing) return; const [a, b] = at(e); if (Math.hypot((a - .5) * 2, (b - RY / 2) * 2 / RY) > 1) return;
    e.preventDefault(); Snd.init(); Snd.fx('tap'); try { cv.setPointerCapture(e.pointerId); } catch {}
    pen = e.pointerId; lines.push(drawing = []); add(e);
  };
  cv.onpointermove = e => { if (drawing && e.pointerId === pen) for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) add(v); };
  cv.onpointerup = cv.onpointercancel = e => { if (!drawing || e.pointerId !== pen) return; drawing = null; if (second) haunt(); };
  const ink = () => lines.reduce((s, l) => s + l.reduce((a, [u, v], i) => a + (i ? Math.hypot(u - l[i - 1][0], v - l[i - 1][1]) : 0), 0), 0);
  const wipe = () => { lines = []; sos = []; drawing = null; fade = 1; grow = 0; draw(); };

  // 異常：巧克力醬慢慢消失，紅色的 SOS 自己寫出來
  const letters = (cx, cy, k, tilt = 0) => {
    const curve = P => { const o = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, d, e] = [P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1]]; for (let s = 0; s < 8; s++) { const u = s / 8, f = n => .5 * (2 * b[n] + (d[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * u * u + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * u ** 3); o.push([f(0), f(1)]); } } o.push(P.at(-1)); return o; };
    const S = curve([[.42, -.36], [.05, -.5], [-.36, -.3], [-.2, -.05], [.2, .08], [.38, .3], [0, .5], [-.42, .36]]), O = Array.from({ length: 41 }, (_, i) => [Math.sin(i * Math.PI / 20) * -.42, Math.cos(i * Math.PI / 20) * -.5]);
    const put = (l, dx) => l.map(([a, b]) => { const X = (a * .8 + dx) * k, Y = b * k * 1.15; return [cx + X * Math.cos(tilt) - Y * Math.sin(tilt), cy + X * Math.sin(tilt) + Y * Math.cos(tilt)]; });
    return [put(S, -1), put(O, 0), put(S, 1)];
  };
  const haunt = then => {
    busy = true; chef('puzzled'); Snd.stop(); /* 音樂突然停掉，一周目下一關才回來 */ Snd.fx('off'); let time = 0;
    const w = !second || !odd ? [.5, RY / 2, .27, 0] : [.2 + Math.random() * .6, .12 + Math.random() * .31, .09 + Math.random() * .08, Math.random() * .8 - .4]; sos = letters(...w);
    if (second) { g.keep = [...(g.keep || []), w.map(v => +v.toFixed(3))].slice(-40); x.save(); } // 記住寫過的，再進來還在
    const before = second && odd ? red.slice() : []; if (second) { odd++; red.push(...sos); red.splice(0, red.length - 120); }
    const all = [...before, ...sos], n0 = before.reduce((a, l) => a + l.length, 0), n = all.reduce((a, l) => a + l.length, 0); sos = all;
    x.frame(dt => {
      time += dt; fade = Math.max(0, 1 - time / .8); grow = (n0 + (n - n0) * Math.max(0, Math.min(1, (time - .7) / 1.5))) / n; draw();
      if (time < 2.2) return;
      lines = []; fade = 1;
      if (second) { x.seen(); if (odd === 3) x.hint(); busy = false; } else then?.();
      return false;
    });
  };
  const red = [];

  const clear = () => {
    const l = g.level; g.level++; x.save(); Snd.fx('ok'); ask(''); ans('');
    const v = x.popup({ title: t(C.clear, { n: l }), buttons: [[C.next, start, 'main'], [T.site.leave, x.home]] });
    // 吃漢堡的動態圖站在方塊上緣
    if (v) { v.classList.add('yum'); v.insertAdjacentHTML('afterbegin', img('cook_clear')); }
  };
  new Image().src = art('cook_clear');
  let last = '', stopAns;
  const start = () => {
    // 初次異常：第 4 關是貓咪；再進來的那一關畫完就維修
    const all = Object.keys(C.pat), k = second && g.keep && g.pat ? g.pat : mode === 'first' && g.level <= 4 ? ['heart', 'star', 'flower', 'cat'][g.level - 1] : pick(all.filter(i => i !== last));
    if (!(second && g.keep)) Snd.music('bgm'); g.pat = last = k; wipe(); chef(''); ans(''); ask(t(C.order, { pat: C.pat[k] })); busy = false;
    stopAns?.(); stopAns = x.after(700, () => { ans(C.reply); Snd.fx('coin'); });
  };
  x.press(c('[data-r]'), () => { if (busy) return; Snd.fx('tap'); if (!second) wipe(); });
  x.press(c('[data-ok]'), () => {
    if (busy || second) return;
    if (ink() < .3) { Snd.fx('bad'); chef('puzzled'); stopAns?.(); ans(C.more); stopAns = x.after(1600, () => ans(C.reply)); return; }
    // 不像指定的圖案就不能過關；畫的東西留著，可以補畫或重畫。門檻很低，大概像就會過
    if (Draw(lines, last) < .05) { Snd.fx('bad'); chef('puzzled'); stopAns?.(); ans(t(C.wrong, { pat: C.pat[last] })); stopAns = x.after(2200, () => ans(C.reply)); return; }
    busy = true; drawing = null; stopAns?.();
    if (mode === 'first' && g.level >= 4) {
      const end = g.glitch > 0;
      return haunt(() => {
        if (!end) { if (!g.glitch) x.glitch(); return x.after(1500, clear); }
        x.after(900, () => ans(C.odd, 1)); x.after(3300, () => { chef('puzzled'); ans(C.rest); }); x.after(5900, () => x.broke());
      });
    }
    Snd.fx('ok'); chef('happy'); ans(''); ask(C.good); x.after(1500, clear);
  });
  // 第二階段離開再進來：寫過的 SOS 都還在，不用畫也會越寫越多
  if (second && g.keep) {
    start(); Snd.stop(); red.push(...g.keep.flatMap(w => letters(...w))); odd = g.keep.length; sos = red.slice(); grow = 1; draw();
    const more = () => { if (!busy && !drawing) haunt(); x.after(3200 + Math.random() * 1200, more); }; x.after(1600, more);
  } else second ? start() : x.popup({ title: T.games.cook, lines: [C.how], buttons: [[C.go, start, 'main']] });
};
