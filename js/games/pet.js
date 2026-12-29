// 炤熙：電子寵物
Games.pet = x => {
  const { T, t, g, mode, pick } = x, P = T.pet, second = mode === 'second';
  const s = { food: 40, mood: 30, clean: 50 }; let busy = false, acts = 0, want = 0, day = 1; const did = {};
  x.stage.innerHTML = img(second ? 'pet_inside' : 'pet_room', 'cover') + `<div class="stats"></div>` + (second ? `<div class="ab" style="left:4%;right:4%;top:14%;bottom:20%;display:grid;place-items:center"><img class="me" alt="" style="height:100%;max-width:100%;object-fit:contain"></div>` : `<img class="me ab" alt="" style="left:50%;bottom:14%;height:52%;transform:translateX(-50%)">`) + `<div class="ab it" style="right:8%;bottom:${second ? 12 : 16}%;width:24%;z-index:4"></div>`;
  const q = c => x.stage.querySelector(c), show = k => { q('.me').src = art('pet_' + k); };
  const bar = (ic, n, v) => `<div class="row"><b>${n}</b><span class="pips">${Array.from({ length: 10 }, (_, i) => i < Math.round(v / 10) ? img(ic) : '<i></i>').join('')}</span></div>`;
  const hud = () => { q('.stats').innerHTML = second ? bar('ui_heart', P.moodHis, s.mood) : `<div class="face">${img('pet_look')}<span>${t(P.day, { n: day })}</span></div><div class="rows">` + bar('pet_food', P.food, s.food) + bar('ui_heart', P.mood, s.mood) + bar('pet_bubble', P.clean, s.clean) + '</div>'; };
  const A = { feed: ['eat', 'pet_food', 'food', 22], bath: ['bath', 'pet_bubble', 'clean', 30], play: ['play', 'pet_ball', 'mood', 8] };
  x.ctl.innerHTML = second ? ['feed', 'bath', 'play'].map(k => `<button data-k="${k}">${P[k + '2']}</button>`).join('') : `<div class="c3">${['feed', 'bath', 'play'].map(k => `<button class="ingb" data-k="${k}">${img(A[k][1])}${P[k]}</button>`).join('')}</div>`;
  let tick = 0; const idle = () => { if (!busy) show(second ? 'look' : want ? (tick++ % 2 ? 'want_1' : 'want_2') : 'idle_' + (1 + tick++ % 2)); x.after(want ? 1600 : 650, idle); };
  x.onLeave = () => { if (mode === 'first' && want) { g.broken = true; g.glitch = 1; x.save(); } };
  x.ctl.onclick = e => {
    const b = e.target.closest('button'); if (!b || busy) return; const k = b.dataset.k, [pose, item, stat, up] = A[k];
    if (second) { busy = true; did[k] = 1; show('look_' + k); q('.it').innerHTML = img(item); Snd.fx('ok'); s.mood = Math.min(100, s.mood + 12); hud(); x.say(P.act[k], 'top:70%', 1700); if (Object.keys(did).length === 3) { x.seen(); x.hint(); } return void x.after(1800, () => { busy = false; q('.it').innerHTML = ''; }); }
    if (want) { want++; Snd.fx('bad'); show('want_2'); x.say(P.want, 'top:30%', 1500); if (want === 6) x.hint(); return; }
    busy = true; acts++; let n = 0; const f = () => { show(pose + '_' + (1 + n % 2)); if (++n < 5) x.after(260, f); }; f();
    q('.it').innerHTML = img(item); Snd.fx('coin'); x.say(pick(P.lines[k]), 'top:30%', 1300);
    s[stat] = Math.min(100, s[stat] + up); s.mood = Math.min(100, s.mood + 7); if (k !== 'feed') s.food = Math.max(5, s.food - 8); if (k === 'play') s.clean = Math.max(5, s.clean - 14); hud();
    x.after(1400, () => {
      q('.it').innerHTML = '';
      if (mode === 'first' && acts >= 7) { busy = false; want = 1; show('want_1'); Snd.stop(); return x.say(P.want, 'top:30%', 2600); }
      if (s.mood >= 100) { let m = 0; const h = () => { show('happy_' + (1 + m % 2)); if (++m < 6) x.after(250, h); }; h(); Snd.fx('ok'); return x.after(1000, () => x.popup({ title: t(P.day, { n: day }), lines: [P.full], buttons: [[T.dress.next, () => { day++; Object.assign(s, { food: 40, mood: 30, clean: 50 }); hud(); busy = false; }, 'main'], [T.site.leave, x.home]] })); }
      busy = false;
    });
  };
  hud(); idle(); if (!second) x.say(pick(P.lines.idle), 'top:30%');
};
