// 成燦：餐廳
Games.cook = x => {
  const { T, t, g, mode, pick } = x, C = T.cook, ING = Object.keys(C.ing);
  const NEED = { omelet: ['egg', 'rice', 'sauce'], plate: ['rice', 'meat', 'veg'], toast: ['bread', 'egg', 'veg'], cat: ['egg', 'rice', 'sauce'] };
  g.level ||= 1;
  x.stage.innerHTML = img('cook_bg', 'cover') + `<div class="ab gs" style="left:0;right:0;bottom:29%;height:32%"></div>` + img('cook_counter', 'ab', 'left:0;right:0;bottom:0;width:100%;height:33%;object-fit:cover;object-position:top') + img('cook_stove', 'ab', 'right:3%;bottom:20%;width:21%') + `<img class="ab chef" alt="" style="left:1%;bottom:15%;height:40%">` + `<div class="tag" style="top:10px;left:10px" id="lv"></div><div class="tray"></div><div class="ab dish" style="left:50%;bottom:16%;width:42%;transform:translateX(-50%);z-index:6"></div>`;
  x.ctl.innerHTML = `<div class="c3">${ING.map(i => `<button class="ingb" data-n="${i}">${img('ing_' + i)}${C.ing[i]}</button>`).join('')}</div><div class="c2"><button id="redo">${C.redo}</button><button id="serve" class="main">${C.serve}</button></div>`;
  const q = s => x.stage.querySelector(s), chef = k => { q('.chef').src = art('cook_' + k); };
  let tray = [], cust = null, coin = 0, left = 0, busy = true, stopT, odd = 0;
  chef('stand');
  const drawTray = () => { q('.tray').innerHTML = tray.map(i => img('ing_' + i)).join(''); };
  const hud = () => { q('#lv').textContent = t(C.level, { n: g.level }) + '　' + t(C.coin, { n: coin }); };
  const guest = m => { q('.gs').innerHTML = `<img class="ab" alt="" src="${art(`guest_${cust.k}_${m}`)}" style="left:50%;height:100%;transform:translateX(-50%)">` + (left > 1 ? img(`guest_${cust.k % 4 + 1}_wait`, 'ab', 'right:2%;bottom:0;height:66%') : ''); };
  const nextGuest = () => {
    if (!left) { const l = g.level; g.level = Math.max(l + 1, g.level); x.save(); Snd.fx('ok'); chef('happy'); return x.popup({ title: t(C.clear, { n: l }), lines: [t(C.coin, { n: coin })], buttons: [[C.next, start, 'main'], [T.site.leave, x.home]] }); }
    const cat = mode !== 'second' && g.level === 3 && left === 1;
    cust = { k: 1 + Math.floor(Math.random() * 4), d: cat ? 'cat' : pick(['omelet', 'plate', 'toast']) };
    tray = []; drawTray(); guest('wait'); busy = false; chef('stand');
    x.stage.querySelector('.ticket')?.remove();
    const tk = x.add(`<div class="ticket" style="top:54px">${cat ? C.orderCat : t(C.order, { dish: C.dish[cust.d] })}<span>${NEED[cust.d].map(i => img('ing_' + i)).join('')}</span><div class="meter"><i style="width:100%"></i></div></div>`);
    let p = 1; stopT?.();
    if (mode === 'second' || cat) tk.querySelector('.meter').remove();
    else stopT = x.frame(d => { if (busy) return; p -= d / 26; tk.querySelector('i').style.width = Math.max(0, p * 100) + '%'; if (p <= 0) { busy = true; Snd.fx('bad'); x.say(C.slow, 'top:36%'); left--; x.after(1500, nextGuest); return false; } });
  };
  const start = () => {
    coin = 0; hud(); x.stage.querySelector('.ticket')?.remove(); q('.gs').innerHTML = '';
    // 送出 SOS 之後，再也沒有客人上門
    if (mode === 'first' && g.level >= 4) {
      busy = true; chef('stand');
      x.after(5000, () => { chef('puzzled'); x.say(C.nobody, 'top:30%', 2600); }); x.after(8200, () => { chef('puzzled'); x.say(C.rest, 'top:30%', 2600); }); return x.after(11200, () => x.broke());
    }
    left = mode === 'second' ? 99 : g.level === 1 ? 2 : g.level === 2 ? 3 : g.level === 3 ? 2 : 4; nextGuest();
  };
  x.ctl.querySelectorAll('.ingb').forEach(b => x.press(b, () => { if (busy || tray.length >= 5) return; tray.push(b.dataset.n); drawTray(); Snd.fx('tap'); chef(tray.length % 2 ? 'work_1' : 'work_2'); }));
  x.press(x.ctl.querySelector('#redo'), () => { if (busy) return; tray = []; drawTray(); chef('stand'); Snd.fx('duck'); });
  x.press(x.ctl.querySelector('#serve'), () => {
    if (busy || !tray.length) return;
    const ok = [...tray].sort().join() === [...NEED[cust.d]].sort().join();
    if (!ok) { Snd.fx('bad'); x.say(C.wrong, 'top:36%'); tray = []; return drawTray(); }
    busy = true; tray = []; drawTray(); const sos = mode === 'first' && cust.d === 'cat', dish = q('.dish');
    chef('serve_1'); x.after(300, () => chef(mode === 'second' ? 'calm' : 'serve_2'));
    if (mode === 'second') {
      const w = odd++ % 4; dish.innerHTML = img('odd_' + (w + 1)); Snd.fx('duck'); x.say(C.weird[w], 'top:85%', 2300);
      x.after(1100, () => { guest('odd'); x.say(C.weirdRe[w], 'top:36%', 2000); if (odd >= 2) x.seen(); if (odd === 3) x.hint(); });
    } else {
      dish.innerHTML = img('dish_' + (sos ? 'sos' : cust.d)); Snd.fx('ok'); coin += 100; hud(); x.say(t(C.good, { n: 100 }), 'top:85%', 1700);
      if (sos) { g.level = 4; if (!g.glitch) x.glitch(); }
      x.after(700, () => { guest('happy'); x.say(pick(C.thanks), 'top:36%', 1500); });
    }
    x.after(sos ? 3400 : 2700, () => { dish.innerHTML = ''; left--; if (sos) { left = 0; const l = 3; Snd.fx('ok'); chef('happy'); return x.popup({ title: t(C.clear, { n: l }), lines: [t(C.coin, { n: coin })], buttons: [[C.next, start, 'main'], [T.site.leave, x.home]] }); } nextGuest(); });
  });
  x.onLeave = () => {};
  hud();
  mode === 'second' || (mode === 'first' && g.level > 3) ? start() : x.popup({ title: T.games.cook, pic: 'cook_stand', lines: [C.how], buttons: [[C.go, start, 'main']] });
};
