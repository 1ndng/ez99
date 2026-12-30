// 元彬：打扮。右邊按一格沒有頭的 1:1 照片，左邊換成同一組的 3:4 照片
Games.dress = x => {
  const { T, g, mode } = x, D = T.dress, N = 12, second = mode === 'second';
  const LOOKS = Array.from({ length: N }, (_, i) => i + 1);
  if (!LOOKS.includes(g.look)) g.look = 1;
  let now = second && g.keep || g.look, no = 0, task = 0, wait = false; // 第二階段他自己換，只動 now，不影響玩家原本選的
  x.stage.innerHTML = `<div class="doll">${img('dress_look' + now)}</div><button class="go">${D.go}</button>`;
  x.ctl.innerHTML = `${second ? '' : '<p class="task"></p>'}<div class="closet"><div class="parts">${LOOKS.map(k => `<button data-p="${k}">${img('dress_item' + k)}</button>`).join('')}</div></div>`;
  const q = s => x.stage.querySelector(s);
  const ask = n => { task = n; if (!second) x.ctl.querySelector('.task').textContent = D.tasks[n].say; };
  // 先載好全部照片，按了馬上換
  const pre = LOOKS.map(k => Object.assign(new Image(), { src: art('dress_look' + k) }));
  const move = c => { const e = q('.doll'); e.classList.remove('no', 'yes'); void e.offsetWidth; if (c) e.classList.add(c); };
  const show = (k, mark = k) => { now = k; q('.doll img').src = pre[k - 1].src; x.ctl.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', +b.dataset.p === mark)); };
  x.ctl.onclick = e => {
    const k = +e.target.closest('[data-p]')?.dataset.p; if (!k || wait) return;
    Snd.music('bgm'); g.look = k; show(k); Snd.fx('duck'); x.save();
  };
  q('.go').onclick = () => {
    if (wait) return;
    // 前兩個任務有正確答案，穿錯只會搖頭，穿對會跳出對話框，再換下一個任務
    const want = D.tasks[task].look;
    if (want) { const ok = now === want; move(ok ? 'yes' : 'no'); Snd.fx(ok ? 'ok' : 'bad'); if (ok) { wait = true; x.after(500, () => x.popup({ title: T.games.dress, lines: [D.good], buttons: [[T.site.ok, () => { wait = false; move(); ask(task + 1); }, 'main']] })); } return; }
    // 第三個任務：第一階段開始異常，怎麼穿都不行，第三次後強制退出
    if (mode === 'first') { const s = D.stay[no++]; Snd.stop(); /* 音樂突然停掉，再換衣服才回來 */ move('no'); Snd.fx('bad'); x.say(s, 'top:58%', no < D.stay.length ? 1900 : 0).classList.toggle('redt', no >= D.stay.length); /* 只有「我討厭你」是紅字 */ if (no >= D.stay.length) { wait = true; x.after(1300, hate); } return; }
    move('yes'); Snd.fx('ok'); x.popup({ title: T.games.dress, lines: [D.freeWin], buttons: [[T.site.again, () => ask(0), 'main'], [T.site.leave, x.home]] });
  };
  // 「我討厭你」留在同一個對話框裡，字一直增加：框先撐大到和照片差不多寬，之後字上下溢出來，蓋住左邊的照片（不會到右邊），然後強制退出
  const hate = () => {
    const app = x.stage.parentNode, s = q('.say'), doll = q('.doll'), H = s.offsetHeight, W0 = s.offsetWidth, W1 = Math.max(W0, doll.offsetWidth), H1 = H * 2.4;
    const cx = x.stage.offsetLeft + s.offsetLeft, cy = x.stage.offsetTop + s.offsetTop + H / 2;
    let top = 0; for (let e = doll; e && e !== app; e = e.offsetParent) top += e.offsetTop;
    const low = top + doll.offsetHeight - cy, high = doll.offsetHeight + 12; // low：對話框中心到照片底部；high：要蓋滿的高度
    x.add('<div class="shield"></div>', app); // 這段時間不能按其他東西
    const e = x.add(`<div class="say hate redt" style="left:${cx}px;top:${cy}px;transform:translate(-50%,-50%)"><p></p></div>`, app), p = e.firstChild; s.remove();
    let n = 1, w = W0;
    const more = i => {
      w = Math.min(W1, w + 14); e.style.width = w + 'px'; e.style.height = Math.min(H1, H + i * 5) + 'px'; p.style.width = w - 12 + 'px';
      if (p.offsetHeight < high) { n += 1 + (i > 30); p.textContent = D.hate.repeat(n); }
      p.style.marginTop = -Math.max(0, p.offsetHeight / 2 - low - 6) + 'px'; // 碰到照片底部後改往上長
      if (i < 24 || p.offsetHeight < high) x.after(50, () => more(i + 1)); else x.after(900, () => x.broke());
    };
    more(0);
  };
  x.onLeave = () => { if (second && g.keep) { g.keep = now; x.save(); } if (mode === 'first' && no) { g.broken = true; g.glitch = 1; x.save(); } };
  show(now); ask(0);
  // 第二階段：他自己一直換衣服。點衣服會換上，但馬上被他換掉；完成按了沒反應。離開再進來也一樣
  if (second) {
    let n = 0;
    const swap = () => {
      if (!n++) Snd.stop(); // 開始自己換，音樂突然停掉
      const a = LOOKS.filter(k => k !== now); show(a[Math.floor(Math.random() * a.length)]); g.keep = now; x.save(); Snd.fx('duck');
      if (n === 5) x.seen(); // 沒按的話，看他換五次也算玩過
    };
    const wild = () => { swap(); x.after(450 + Math.random() * 900, wild); };
    x.ctl.onclick = e => { const k = +e.target.closest('[data-p]')?.dataset.p; if (!k) return; show(k); Snd.fx('duck'); x.after(350, () => { if (now === k) swap(); }); };
    q('.go').style.pointerEvents = 'none';
    if (g.keep) Snd.stop();
    x.after(g.keep ? 900 : 1500, wild);
  }
};
