// 成燦：在蛋糕上畫巧克力醬
Games.cook = x => {
  const { T, t, g, mode, pick } = x, C = T.cook, second = mode === 'second';
  g.level ||= 1;
  // 成燦是一張照片，用動作表示狀態：happy 跳一下、puzzled 搖晃、其他不動
  x.stage.innerHTML = `<div class="ask" hidden></div><div class="who"><div class="chef">${img('cook_chef')}</div><div class="ans" hidden></div></div>`;
  x.ctl.innerHTML = `<div class="cake">${img('cook_cake')}<canvas></canvas></div><button data-r>${C.reset}</button><button data-ok class="main">${C.done}</button>`;
  const q = s => x.stage.querySelector(s), c = s => x.ctl.querySelector(s), cv = c('canvas'), pen2d = cv.getContext('2d'), p = pen2d;
  const chef = k => { const e = q('.chef'); e.className = 'chef'; void e.offsetWidth; if (k) e.classList.add(k); };
  // ask：上方傳來的要求；ans：成燦自己說的話
  const talk = s => (txt, red) => { const e = q(s); e.hidden = true; void e.offsetWidth; e.textContent = txt; e.classList.toggle('redt', !!red); e.hidden = !txt; }, ask = talk('.ask'), ans = talk('.ans');

  // 醬料：每一筆是一串座標，以蛋糕上面的寬為 1，高為 RY；畫三層（深色邊、本體、亮光）
  const CHOCO = ['#43200f', '#6e3718', '#b87a4c'], RED = ['#7d0a0a', '#d3161a', '#ff8d80'], LINE = .034, RY = .5525;
  let lines = [], sos = [], fade = 1, grow = 0, drawing = null, pen = 0, busy = true, odd = 0;
  const layer = (all, col, p = pen2d) => [[1, 0], [.74, 0], [.17, -.2]].forEach(([w, off], i) => {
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
    if (old.length) p.drawImage(under, 0, 0); // 之前寫的 SOS
    if (grow > 0) { let n = Math.floor(grow * sos.reduce((a, l) => a + l.length, 0)); const part = []; for (const l of sos) { if (n <= 0) break; part.push(l.slice(0, n)); n -= l.length; } layer(part, RED); }
  };
  // 之前寫過的 SOS 先畫在另一張畫布上，一組疊一組，後寫的蓋住先寫的
  const under = document.createElement('canvas'); let old = [];
  const pile = () => { under.width = cv.width; under.height = cv.height; const u = under.getContext('2d'); old.forEach(s => layer(s, RED, u)); };
  const size = () => { const s = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2)); if (s && s !== cv.width) { cv.width = s; cv.height = Math.round(s * RY); pile(); } draw(); };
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
  // w：[第幾張, 中心 x, 中心 y, 寬幾倍, 高幾倍, 角度]
  const letters = ([i, cx, cy, sx, sy, tilt]) => {
    const all = SOS[i].flat(), mid = n => (Math.min(...all.map(v => v[n])) + Math.max(...all.map(v => v[n]))) / 2, mx = mid(0), my = mid(1), C = Math.cos(tilt), S = Math.sin(tilt);
    return SOS[i].map(l => l.map(([a, b]) => { const X = (a - mx) * sx, Y = (b - my) * sy; return [cx + X * C - Y * S, cy + X * S + Y * C]; }));
  };
  // 畫滿蛋糕的那張照原樣；其他六張隨機改角度、位置和長寬，超出蛋糕就重挑
  const FULL = (() => { const a = SOS[0].flat(), m = n => (Math.min(...a.map(v => v[n])) + Math.max(...a.map(v => v[n]))) / 2; return [0, m(0), m(1), 1, 1, 0]; })();
  const loose = () => {
    const r = (a, b) => a + Math.random() * (b - a), w = [1 + Math.floor(Math.random() * (SOS.length - 1)), 0, 0, r(.4, .95), r(.4, .95), r(-.7, .7)];
    for (let n = 1; n < 400; n++) { w[1] = r(.05, .95); w[2] = r(.03, .52); if (letters(w).flat().every(([a, b]) => Math.hypot((a - .5) / (.5 - LINE / 2), (b - RY / 2) / (RY / 2 - LINE / 2)) < 1)) break; if (n % 25 === 0) { w[3] *= .85; w[4] *= .85; } }
    return w;
  };
  const haunt = then => {
    busy = true; chef('puzzled'); Snd.stop(); /* 音樂突然停掉，一周目下一關才回來 */ Snd.fx('off'); let time = 0;
    const wild = second && odd > 0, w = wild ? loose() : FULL; sos = letters(w);
    const [gone, from, take] = wild ? [.2, .1, .4] : [.8, .7, 1.5]; // 醬料消失、開始寫、寫多久（秒）；第二階段失控後寫得很快
    if (second) { g.keep = [...(g.keep || []), w.map(v => +v.toFixed(3))].slice(-40); x.save(); } // 記住寫過的，再進來還在
    grow = 0; if (second) odd++;
    x.frame(dt => {
      time += dt; fade = Math.max(0, 1 - time / gone); grow = Math.max(0, Math.min(1, (time - from) / take)); draw();
      if (time < from + take) return;
      lines = []; fade = 1;
      if (second) { old = [...old, sos].slice(-40); sos = []; pile(); x.seen(); busy = false; } else then?.();
      return false;
    });
  };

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
  if (g.keep) g.keep = g.keep.filter(w => w.length === 6 && SOS[w[0]]); // 舊版記的格式不同，略過
  if (g.keep && !g.keep.length) g.keep = [FULL];
  // 第二階段離開再進來：寫過的 SOS 都還在，不用畫也會越寫越多
  if (second && g.keep) {
    start(); Snd.stop(); old = g.keep.map(letters); odd = g.keep.length; pile(); draw();
    const more = () => { if (!busy && !drawing) haunt(); x.after(700 + Math.random() * 500, more); }; x.after(900, more);
  } else second ? start() : x.popup({ title: T.games.cook, lines: [C.how], buttons: [[C.go, start, 'main']] });
};
