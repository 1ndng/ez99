// 恩奭：乙女對話。三段劇情各一張照片：帶狗散步、生病在家、咖啡廳；異常時換成第四張（位置和大小跟咖啡廳對齊，只有眼神不同）
Games.date = x => {
  const { T, t, g, mode } = x, D = T.date;
  const PIC = { walk: '50% 62%', sick: '50% 56%', cafe: '50% 42%', odd: '50% 42%' }; // 照片要露出的位置
  x.stage.innerHTML = Object.keys(PIC).map(k => `<img class="cover pic" data-k="${k}" src="${art('date_' + k)}" style="object-position:${PIC[k]}" alt="">`).join('') + `<div class="talk"><b>${D.name}</b><p></p></div>`;
  const q = s => x.stage.querySelector(s), pic = k => x.stage.querySelectorAll('.pic').forEach(e => e.classList.toggle('on', e.dataset.k === k));
  const line = (s, red) => { const e = q('.talk p'); e.textContent = s; e.classList.toggle('redt', !!red); }; // red：異常文字
  const opts = (a, f) => { x.ctl.innerHTML = a.map((o, i) => `<button data-i="${i}">${o || '　'}</button>`).join(''); const at = performance.now(); x.ctl.onclick = e => { const b = e.target.closest('button'); if (!b || performance.now() - at < 220) return; /* 連點兩下不會跳過下一句 */ x.ctl.onclick = null; Snd.fx('tap'); f(+b.dataset.i); }; };
  if (mode === 'second') {
    const game = x.prev && x.prev !== 'date' ? x.prev : x.most();
    let n = g.keep || 0;
    // 按 BACK 想離開：他說「回答我。」，過一下回到原本那句。問到「為什麼騙我？」之前都走不掉，之後要按三次才能離開
    let now = [], tries = 0, wait;
    const ask = (s, red) => { wait?.(); now = [s, red]; line(s, red); };
    x.stage.parentNode.querySelector('.bk').addEventListener('click', e => {
      if (n && ++tries >= 3) return;
      e.stopImmediatePropagation(); Snd.fx('bad'); wait?.(); line(D.answer, 1); wait = x.after(1500, () => line(...now));
    }, true);
    pic('cafe'); ask(D.where);
    // 一直重複
    const lie = () => { n++; g.keep = n; x.save(); if (n >= 2) x.seen(); ask(D.lie, 1); opts(D.lieOpt, lie); };
    if (n) { pic('odd'); Snd.stop(); return lie(); } // 離開再進來，他還在問
    return opts(D.whereOpt, () => { Snd.stop(); /* 他發現的這一句，音樂突然停掉，照片換掉 */ pic('odd'); ask(t(D.caught, { game: T.games[game] }), 1); opts([D.next], lie); });
  }
  const STEPS = ['walk', 'sick', 'cafe'].flatMap(k => D[k].map(s => ({ k, s })));
  // 初次異常：第一次在咖啡廳聊到一半開始，說前 HALF 句後恢復正常；再玩一次一進來就直接說後面的，說完強制退出
  const HALF = 2, oddAt = () => g.glitch ? 0 : D.walk.length + D.sick.length + 1;
  let odd = 0, ended = false;
  x.onLeave = () => { if (odd && !ended) { x.glitch(); if (g.glitch >= 2) { g.broken = true; x.save(); } } };
  const done = () => { pic('cafe'); line(D.end); opts([D.next], () => x.popup({ title: T.games.date, lines: [D.result], buttons: [[T.site.again, () => { g.plays++; x.save(); start(); }, 'main'], [T.site.leave, x.home]] })); };
  const start = () => { odd = 0; ended = false; step(0); };
  const strange = () => {
    const again = g.glitch > 0;
    const at = odd + (again ? HALF : 0);
    if (at >= (again ? D.odd.length : HALF)) { ended = true; x.glitch(); if (again) return x.after(500, () => x.broke()); Snd.music('bgm'); return done(); }
    if (!odd) Snd.stop(); // 音樂突然停掉，恢復正常後才回來
    pic('odd'); /* 同一個咖啡廳，但他抬眼看著你；恢復正常後換回來 */ line(D.odd[at], at >= HALF); /* 只有後面兩句是紅字 */ opts(D.oddOpt[at], strange); odd++;
  };
  const step = i => {
    if (mode === 'first' && i >= oddAt()) return strange();
    if (!STEPS[i]) return done();
    const { k, s } = STEPS[i]; pic(k); line(s.say);
    opts(s.opt, n => { line(s.re[n]); opts([D.next], () => step(i + 1)); });
  };
  start();
};
