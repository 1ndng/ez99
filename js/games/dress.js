// 元彬：打扮。右邊按一格沒有頭的 1:1 照片，左邊換成同一組的 3:4 照片
Games.dress = x => {
  const { T, g, mode } = x, D = T.dress, N = 12, second = mode === 'second';
  const LOOKS = Array.from({ length: N }, (_, i) => i + 1);
  if (!LOOKS.includes(g.look)) g.look = 1;
  let now = g.look, no = 0, task = 0, wait = false;
  x.stage.innerHTML = `<div class="doll">${img('dress_look' + now)}</div><button class="go">${D.go}</button>`;
  x.ctl.innerHTML = `<p class="task"></p><div class="closet"><div class="parts">${LOOKS.map(k => `<button data-p="${k}">${img('dress_item' + k)}</button>`).join('')}</div></div>`;
  const q = s => x.stage.querySelector(s);
  const ask = n => { task = n; x.ctl.querySelector('.task').textContent = second ? D.free : D.tasks[n].say; };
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
    // 前兩個任務有正確答案，穿錯只會搖頭，穿對會在照片上出現對話框（和「不要」同一個位置），再換下一個任務
    const want = D.tasks[task].look;
    if (want) { const ok = now === want; move(ok ? 'yes' : 'no'); Snd.fx(ok ? 'ok' : 'bad'); if (ok) { wait = true; x.say(D.good, 'top:58%', 1900); x.after(1900, () => { wait = false; move(); ask(task + 1); }); } return; }
    // 第三個任務：第一階段開始異常，怎麼穿都不行，第三次後強制退出
    if (mode === 'first') { const s = D.stay[no++]; Snd.stop(); /* 音樂突然停掉，再換衣服才回來 */ move('no'); Snd.fx('bad'); x.say(s, 'top:58%', no < D.stay.length ? 1900 : 0).classList.toggle('redt', no >= D.stay.length); /* 只有「不要」是紅字 */ if (no >= D.stay.length) { wait = true; x.after(1300, hate); } return; }
    move('yes'); Snd.fx('ok'); x.popup({ title: T.games.dress, lines: [D.freeWin], buttons: [[T.site.again, () => ask(0), 'main'], [T.site.leave, x.home]] });
  };
  // 「不要」留在同一個對話框裡一直增加，對話框也跟著變大，最後佔滿整個照片格子，然後強制退出
  const hate = () => {
    const app = x.stage.parentNode, s = q('.say'), doll = q('.doll'), rect = e => { let l = 0, t = 0; for (let o = e; o && o !== app; o = o.offsetParent) { l += o.offsetLeft; t += o.offsetTop; } return [l, t, e.offsetWidth, e.offsetHeight]; };
    const a = rect(s), b = rect(doll); a[0] -= a[2] / 2; // 對話框是用中線對齊的
    x.add('<div class="shield"></div>', app); // 這段時間不能按其他東西
    const e = x.add('<div class="say hate redt"><p></p></div>', app), p = e.firstChild; s.remove();
    let n = 1; const END = 44;
    const more = i => {
      const k = Math.min(1, i / END), u = k * k * (3 - 2 * k), [l, t, w, h] = a.map((v, m) => v + (b[m] - v) * u);
      e.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`; p.style.width = w - 20 + 'px';
      const room = h - 14, add = c => { p.textContent = D.hate.repeat(c); return p.offsetHeight <= room; };
      if (k < 1) { let c = n + 1 + Math.floor(i / 8); while (c > n && !add(c)) c--; n = c; add(n); return x.after(50, () => more(i + 1)); }
      while (add(n + 1)) n++; add(n); // 最後把整格填滿
      x.after(1000, () => x.broke());
    };
    more(0);
  };
  x.onLeave = () => { if (mode === 'first' && no) { g.broken = true; g.glitch = 1; x.save(); } };
  show(now); ask(0);
  // 第二階段：不管按哪件，那一格都變成同一張照片，左邊也都是同一套；完成按了沒反應。離開再進來會保留
  if (second) {
    const ODD = 13, kept = Array.isArray(g.keep) ? g.keep : [], big = Object.assign(new Image(), { src: art('dress_look' + ODD) }), small = Object.assign(new Image(), { src: art('dress_item' + ODD) });
    const turn = k => { x.ctl.querySelector(`[data-p="${k}"] img`).src = small.src; q('.doll img').src = big.src; };
    // 換過去時閃一下：本來要穿的那套出現一瞬間，又變回去
    let last = 0;
    const blink = k => { const me = ++last; x.after(130, () => { if (me !== last) return; x.ctl.querySelector(`[data-p="${k}"] img`).src = art('dress_item' + k); q('.doll img').src = pre[k - 1].src; x.after(110, () => { x.ctl.querySelector(`[data-p="${k}"] img`).src = small.src; if (me === last) q('.doll img').src = big.src; }); }); };
    const mark = k => x.ctl.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', +b.dataset.p === k));
    x.ctl.onclick = e => {
      const k = +e.target.closest('[data-p]')?.dataset.p; if (!k) return;
      if (!kept.length) Snd.stop(); // 第一次按，音樂突然停掉
      const i = kept.indexOf(k); if (i >= 0) kept.splice(i, 1); kept.push(k); // 最後一個是目前選的
      turn(k); mark(k); blink(k); Snd.fx('duck'); g.keep = kept; x.save(); x.seen();
    };
    q('.go').style.pointerEvents = 'none';
    if (kept.length) { Snd.stop(); kept.forEach(turn); mark(kept.at(-1)); }
  }
};
