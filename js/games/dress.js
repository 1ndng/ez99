// 元彬：打扮
Games.dress = x => {
  const { T, t, g, mode, pick } = x, D = T.dress, TAB = Object.keys(D.tabs);
  const FIT = [[0, 1, 5], [2, 3]];
  g.part ||= 0;
  x.stage.innerHTML = img('dress_bg', 'cover') + `<div class="tag" style="top:10px;left:10px;right:10px;text-align:center" id="ms"></div><div class="bust" style="height:82%"></div>`;
  const q = s => x.stage.querySelector(s); let on = { hair: 0, make: 0, wear: 0, acc: 0 }, tab = 'wear', no = 0, busy = false;
  const doll = (f, own) => {
    const acc = on.acc ? img(`dress_acc_${on.acc + 1}`) : '', low = on.acc >= 4;
    q('.bust').innerHTML = img('dress_base') + (own ? img('dress_face_' + f) + img('dress_own') : img(`dress_wear_${on.wear + 1}`) + (low ? acc : '') + img(`dress_make_${on.make + 1}`) + img('dress_face_' + f) + img(`dress_hair_${on.hair + 1}`) + (low ? '' : acc));
  };
  // 選項縮圖：把同一套圖層縮小、對準該部位
  const mini = i => { const v = tab === 'wear' || (tab === 'acc' && i >= 4) ? 'low' : tab === 'make' ? 'near' : '', o = { ...on, hair: tab === 'hair' ? i : on.hair, make: tab === 'make' ? i : on.make, wear: tab === 'wear' ? i : on.wear, acc: tab === 'acc' ? i : 0 };
    return `<span class="mini ${v}">${['dress_base', `dress_wear_${o.wear + 1}`, `dress_make_${o.make + 1}`, 'dress_face_normal', `dress_hair_${o.hair + 1}`].concat(o.acc ? `dress_acc_${o.acc + 1}` : []).map(k => img(k)).join('')}</span>`; };
  if (mode === 'second') {
    const last = () => { q('#ms').textContent = D.free; doll('proud', true); x.say(D.self, 'top:70%', 0); x.ctl.innerHTML = `<button id="bk">${T.site.leave}</button>`; x.ctl.firstChild.onclick = x.leave; };
    if (g.out) return last();
    q('#ms').textContent = t(D.missionLabel, { name: D.mission2 }); doll('normal');
    x.ctl.innerHTML = `<div class="c4 tabs">${TAB.map(k => `<button class="${k === 'wear' ? 'on' : ''}">${D.tabs[k]}</button>`).join('')}</div><div class="opts">${D.odd.map((o, i) => `<button style="display:grid;justify-items:center">${img('dress_odd_' + (i + 1), '', 'height:54px')}${o}</button>`).join('')}</div><button class="main">${D.go}</button>`;
    let n = 0, gone = false;
    const self = () => { if (gone) return; gone = true;
      const seq = [() => { on.hair = 2; doll('normal'); }, () => { on.acc = 3; doll('normal'); }, () => doll('proud', true), () => q('.bust').classList.add('out')];
      seq.forEach((f, i) => x.after(700 + i * 1100, () => { f(); Snd.fx(i === 3 ? 'ok' : 'duck'); }));
      x.after(3900, () => { g.out = true; x.seen(); x.save(); }); x.after(8000, x.home); };
    x.ctl.onclick = e => { if (e.target.closest('button') && ++n >= 4) self(); };
    return void x.after(9000, self);
  }
  x.onLeave = () => { if (mode === 'first' && no) { g.broken = true; g.glitch = 1; x.save(); } };
  const label = () => { q('#ms').innerHTML = g.part < 2 ? `${t(D.missionLabel, { name: D.missions[g.part] })}<br>${D.missionHint[g.part]}` : D.free; };
  const refuse = a => { no++; doll('angry'); Snd.fx('bad'); x.say(a[(no - 1) % a.length], 'top:70%', 1700); if (no === 5) x.hint(); };
  const ctl = () => {
    x.ctl.innerHTML = `<div class="c4 tabs">${TAB.map(k => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${D.tabs[k]}</button>`).join('')}</div><div class="opts">${D.items[tab].map((n, i) => `<button data-i="${i}" class="${on[tab] === i ? 'on' : ''}">${mini(i)}${n}</button>`).join('')}</div><button class="main" data-go>${D.go}</button>`;
  };
  x.ctl.onclick = e => {
    const b = e.target.closest('button'); if (!b || busy) return;
    if (b.dataset.t) { tab = b.dataset.t; Snd.fx('tap'); return ctl(); }
    if (b.dataset.i) { on[tab] = +b.dataset.i; ctl(); if (mode === 'first' && g.part >= 2) return refuse(D.refuse); Snd.fx('duck'); return doll('normal'); }
    if (g.part >= 2) { if (mode === 'first') return refuse(D.stay); doll('happy'); Snd.fx('ok'); return void x.popup({ title: D.free, lines: [D.freeWin], buttons: [[T.site.again, () => doll('normal'), 'main'], [T.site.leave, x.home]] }); }
    if (!FIT[g.part].includes(on.wear)) { Snd.fx('bad'); return void x.say(D.miss, 'top:70%'); }
    doll('happy'); Snd.fx('ok'); busy = true;
    x.after(700, () => x.popup({ title: t(D.missionLabel, { name: D.missions[g.part] }), lines: [D.win], buttons: [[D.next, () => { busy = false; g.part++; x.save(); label(); doll('normal'); ctl(); }, 'main']] }));
  };
  label(); doll('normal'); ctl();
};
