// 元彬：打扮。右邊按一格沒有頭的 1:1 照片，左邊換成同一組的 3:4 照片
Games.dress = x => {
  const { T, g, mode } = x, D = T.dress, N = 12, second = mode === 'second';
  const LOOKS = Array.from({ length: N }, (_, i) => i + 1);
  if (!LOOKS.includes(g.look)) g.look = 1;
  let now = second && g.keep || g.look, no = 0; // 第二階段會亂跳，只動 now，不影響玩家原本選的
  x.stage.innerHTML = `<div class="doll">${img('dress_look' + now)}</div><button class="go">${D.go}</button>`;
  x.ctl.innerHTML = `<div class="closet"><div class="parts">${LOOKS.map(k => `<button data-p="${k}">${img('dress_item' + k)}</button>`).join('')}</div></div>`;
  const q = s => x.stage.querySelector(s);
  // 先載好全部照片，按了馬上換
  const pre = LOOKS.map(k => Object.assign(new Image(), { src: art('dress_look' + k) }));
  const move = c => { const e = q('.doll'); e.classList.remove('no', 'yes'); void e.offsetWidth; if (c) e.classList.add(c); };
  const show = (k, mark = k) => { now = k; q('.doll img').src = pre[k - 1].src; x.ctl.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', +b.dataset.p === mark)); };
  // 第二階段：不管按哪一格，都換成別張
  const any = (...not) => { const a = LOOKS.filter(k => !not.includes(k)); return a[Math.floor(Math.random() * a.length)]; };
  const jump = asked => { const k = any(asked, now); show(k, any(asked, k)); Snd.fx('bad'); };
  x.ctl.onclick = e => {
    const k = +e.target.closest('[data-p]')?.dataset.p; if (!k) return;
    if (second) { Snd.stop(); /* 衣服開始亂跳，音樂突然停掉 */ g.keep = now; x.save(); jump(k); x.after(140, () => jump(k)); x.after(280, () => jump(k)); return; }
    Snd.music('bgm'); g.look = k; show(k); Snd.fx('duck'); x.save();
  };
  q('.go').onclick = () => {
    if (second) { Snd.stop(); move('no'); Snd.fx('bad'); return x.say(D.self, 'top:58%', 2200); }
    // 第一階段出不了門，離開後就維修
    if (mode === 'first') { no++; Snd.stop(); /* 音樂突然停掉，再換衣服才回來 */ move('no'); Snd.fx('bad'); if (no === 3) x.hint(); return x.say(D.stay[(no - 1) % D.stay.length], 'top:58%', 1900); }
    move('yes'); Snd.fx('ok'); x.popup({ title: T.games.dress, lines: [D.freeWin], buttons: [[T.site.again, null, 'main'], [T.site.leave, x.home]] });
  };
  x.onLeave = () => { if (second && g.keep) { g.keep = now; x.save(); } if (mode === 'first' && no) { g.broken = true; g.glitch = 1; x.save(); } };
  show(now);
  // 第二階段離開再進來：不用按，衣服也一直自己換
  const wild = () => { const k = any(now); show(k); Snd.fx('duck'); x.after(450 + Math.random() * 900, wild); };
  if (second && g.keep) { Snd.stop(); x.after(900, wild); }
};
