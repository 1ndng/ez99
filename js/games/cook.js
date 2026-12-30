// 成燦：餐廳
Games.cook = x => {
  const { T, t, g, mode, pick } = x, C = T.cook, ING = Object.keys(C.ing);
  const NEED = { omelet: ['egg', 'rice', 'sauce'], plate: ['rice', 'meat', 'veg'], toast: ['bread', 'egg', 'veg'], cat: ['egg', 'rice', 'sauce'] };
  g.level ||= 1;
  x.stage.innerHTML = `<div class="ab gs"></div><div class="ab chef">${img('cook_chef')}</div><div class="ab cloth"></div><div class="tag" style="left:10px" id="lv"></div><div class="tray"></div><div class="ab dish"></div>`;
  x.ctl.innerHTML = `<div class="c3">${ING.map(i => `<button class="ingb" data-n="${i}"><span>${img('ing_' + i).repeat(5)}</span><b>${C.ing[i]}</b></button>`).join('')}</div>`;
  // 成燦是一張照片，表情不變，用動作表示狀態：work 炒菜、serve／happy 跳一下、puzzled 搖晃、calm／stand 不動
  const q = s => x.stage.querySelector(s), chef = k => { const e = q('.chef'); e.className = 'ab chef'; void e.offsetWidth; e.classList.add(k.replace(/_\d/, '')); };
  let tray = [], cust = null, left = 0, busy = true, stopT, odd = 0;
  chef('stand');
  const drawTray = () => { q('.tray').innerHTML = tray.map(i => img('ing_' + i)).join(''); };
  const hud = () => { q('#lv').textContent = t(C.level, { n: g.level }); };
  const guest = m => { q('.gs').innerHTML = `<img class="ab" alt="" src="${art(`guest_${cust.k}_${m}`)}" style="left:50%;height:100%;transform:translateX(-50%)">` + (left > 1 ? img(`guest_${cust.k % 4 + 1}_wait`, 'ab', 'right:-6%;bottom:0;height:66%;z-index:-1') : ''); };
  // 過關：吃漢堡的動態圖站在方塊上緣
  new Image().src = art('cook_clear');
  const clear = n => { const v = x.popup({ title: t(C.clear, { n }), buttons: [[C.next, start, 'main'], [T.site.leave, x.home]] }); if (v) { v.classList.add('yum'); v.insertAdjacentHTML('afterbegin', img('cook_clear')); } };
  const nextGuest = () => {
    if (!left) { const l = g.level; g.level = Math.max(l + 1, g.level); x.save(); Snd.fx('ok'); chef('happy'); return clear(l); }
    const cat = mode !== 'second' && g.level === 3 && left === 1;
    cust = { k: 1 + Math.floor(Math.random() * 4), d: cat ? 'cat' : pick(['omelet', 'plate', 'toast']) };
    tray = []; drawTray(); guest('wait'); busy = false; chef('stand');
    x.stage.querySelector('.ticket')?.remove();
    const tk = x.add(`<div class="ticket"><p>${cat ? C.orderCat : t(C.order, { dish: C.dish[cust.d] })}</p><span>${NEED[cust.d].map(i => img('ing_' + i)).join('')}</span><div class="meter"><i style="width:100%"></i></div></div>`);
    let p = 1; stopT?.();
    if (mode === 'second' || cat) tk.querySelector('.meter').remove();
    else stopT = x.frame(d => { if (busy) return; p -= d / 26; tk.querySelector('i').style.width = Math.max(0, p * 100) + '%'; if (p <= 0) { busy = true; Snd.fx('bad'); chef('puzzled'); q('.gs').innerHTML = ''; left--; x.after(1500, nextGuest); return false; } });
  };
  const start = () => {
    hud(); x.stage.querySelector('.ticket')?.remove(); q('.gs').innerHTML = '';
    // 送出 SOS 之後，再也沒有客人上門
    if (mode === 'first' && g.level >= 4) {
      busy = true; chef('stand');
      x.after(5000, () => { chef('puzzled'); x.say(C.nobody, 'top:30%', 2600); }); x.after(8200, () => { chef('puzzled'); x.say(C.rest, 'top:30%', 2600); }); return x.after(11200, () => x.broke());
    }
    left = mode === 'second' ? 99 : g.level === 1 ? 2 : g.level === 2 ? 3 : g.level === 3 ? 2 : 4; nextGuest();
  };
  x.ctl.querySelectorAll('.ingb').forEach(b => x.press(b, () => { if (busy) return; tray.push(b.dataset.n); drawTray(); Snd.fx('tap'); chef(tray.length % 2 ? 'work_1' : 'work_2'); if (tray.length === 3) { busy = true; x.after(450, serve); } }));
  // 三樣食材放齊就自動出餐，放錯則清空重來
  const serve = () => {
    const ok = [...tray].sort().join() === [...NEED[cust.d]].sort().join();
    if (!ok) { Snd.fx('bad'); chef('puzzled'); tray = []; busy = false; return drawTray(); }
    busy = true; tray = []; drawTray(); const sos = mode === 'first' && cust.d === 'cat', dish = q('.dish');
    chef('serve_1'); x.after(300, () => chef(mode === 'second' ? 'calm' : 'serve_2'));
    if (mode === 'second') {
      const w = odd++ % 4; dish.innerHTML = img('odd_' + (w + 1)); Snd.fx('duck'); x.say(C.weird[w], 'top:86%', 2300);
      x.after(1100, () => { guest('odd'); x.say(C.weirdRe[w], ' ', 2000).classList.add('gt'); if (odd >= 2) x.seen(); if (odd === 3) x.hint(); });
    } else {
      dish.innerHTML = img('dish_' + (sos ? 'sos' : cust.d)); Snd.fx('ok'); x.say(C.good, 'top:86%', 1700);
      if (sos) { g.level = 4; if (!g.glitch) x.glitch(); }
      x.after(700, () => { guest('happy'); x.say(pick(C.thanks), ' ', 1500).classList.add('gt'); });
    }
    x.after(sos ? 3400 : 2700, () => { dish.innerHTML = ''; left--; if (sos) { left = 0; const l = 3; Snd.fx('ok'); chef('happy'); return clear(l); } nextGuest(); });
  };
  x.onLeave = () => {};
  hud();
  mode === 'second' || (mode === 'first' && g.level > 3) ? start() : x.popup({ title: T.games.cook, lines: [C.how], buttons: [[C.go, start, 'main']] });
};
