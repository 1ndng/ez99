// 炤熙：電子寵物。左邊 1:1 照片，右邊對話、心情與三個按鈕
Games.pet = x => {
  const { T, t, g, mode, pick } = x, P = T.pet, second = mode === 'second', KEYS = ['feed', 'wash', 'sleep'], MAX = 10;
  let mood = 3, busy = false, want = false, day = 1, lost = 0, auto = false, back, asked = 0; const did = {}, said = {};
  x.stage.innerHTML = ['day', ...(second ? ['care'] : KEYS)].map(k => `<img class="cover pic" data-k="${k}" src="${art('pet_' + k)}" alt="">`).join('');
  x.ctl.innerHTML = `<div class="psay"></div><div class="mood"><b>${P.mood}</b><span></span></div><div class="c3">${KEYS.map(k => `<button data-k="${k}">${second ? P[k + '2'] : P[k]}</button>`).join('')}</div>`;
  const q = c => x.ctl.querySelector(c), show = k => x.stage.querySelectorAll('.pic').forEach(e => e.classList.toggle('on', e.dataset.k === k));
  const say = (s, red) => { const e = q('.psay'); e.textContent = s; e.classList.toggle('redt', !!red); e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); };
  const hud = up => { q('.mood span').innerHTML = Array.from({ length: MAX }, (_, i) => `<i${up && i === mood - 1 ? ' class="pop"' : ''}>${img(i < mood ? 'pet_heart' : 'pet_heart_off')}${i === lost - 1 ? img('pet_heart', 'gone') : ''}</i>`).join(''); lost = 0; };
  // 照顧的時候，照片兩側飄起幾顆小愛心
  const float = () => { for (let i = 0; i < 6; i++) { const e = x.add(img('pet_heart', 'fly', `left:${i % 2 ? 80 + Math.random() * 12 : 3 + Math.random() * 12}%;width:${20 + Math.random() * 14}px;animation-delay:${i * .09}s`)); x.after(2100, () => e.remove()); } };
  // 第二階段他說的話：每個按鈕各自照順序輪流
  const act = k => { said[k] = (said[k] ?? -1) + 1; return P.act[k][said[k] % P.act[k].length]; };
  // 扣心情：掉一顆愛心，整排晃一下
  const down = () => { lost = mood--; hud(); const m = q('.mood'); m.classList.remove('ouch'); void m.offsetWidth; m.classList.add('ouch'); };
  x.onLeave = () => { if (mode === 'first' && want) { g.broken = true; g.glitch ||= 1; x.save(); } };
  x.ctl.onclick = e => {
    const b = e.target.closest('button'); if (!b || busy) return; const k = b.dataset.k; busy = true;
    // 初次異常：心情差一顆就滿的時候開始。想出門時，前三次只說想出去玩；之後按什麼都扣心情，扣完強制退出
    if (want) {
      Snd.fx('bad'); if (++asked <= 3) { say(P.want); return x.after(350, () => { busy = false; }); }
      say(P.out, 1); down();
      return mood > 0 ? x.after(350, () => { busy = false; }) : x.after(1300, () => x.broke());
    }
    if (second) { Snd.stop(); g.keep = Math.min(MAX, mood + 1); x.save(); } // 換他照顧你，音樂突然停掉；字維持平常的顏色
    show(second ? 'care' : k); Snd.fx(second ? 'ok' : 'coin'); say(second ? act(k) : pick(P.lines[k])); const up = mood < MAX; mood = Math.min(MAX, mood + 1); hud(up); float();
    if (second) { did[k] = 1; if (Object.keys(did).length === KEYS.length) x.seen(); }
    // 還沒變回日常照也能按下一個；要換狀態的那次除外
    if (second || !(mood >= MAX || (mode === 'first' && mood >= MAX - 1))) x.after(450, () => { busy = false; });
    back?.(); back = x.after(1700, () => {
      if (!auto) show('day'); busy = false; if (second) return;
      if (mode === 'first' && mood >= MAX - 1) { want = true; Snd.stop(); return say(P.want); }
      if (mood >= MAX) { busy = true; Snd.fx('ok'); x.after(500, () => x.popup({ title: t(P.day, { n: day }), lines: [P.full], buttons: [[P.next, () => { day++; mood = 3; hud(); say(pick(P.lines.idle)); busy = false; }, 'main'], [T.site.leave, x.home]] })); }
    });
  };
  show('day'); hud(); say(pick(P.lines.idle));
  // 第二階段離開再進來：不用按，他也一直在照顧你
  if (second && g.keep) {
    auto = true; Snd.stop(); mood = g.keep; show('care'); let i = 0;
    const care = () => { if (!busy) { const k = KEYS[i++ % 3], b = q(`[data-k=${k}]`); b.classList.add('auto'); x.after(260, () => b.classList.remove('auto')); say(act(k)); Snd.fx('ok'); const up = mood < MAX; mood = g.keep = Math.min(MAX, mood + 1); hud(up); float(); x.save(); } x.after(2600, care); };
    hud(); care();
  }
};
