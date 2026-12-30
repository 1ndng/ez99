// 燦榮：音樂節奏
Games.beat = x => {
  const { T, t, g, mode } = x, B = T.beat, second = mode === 'second';
  const SONGS = [{ seed: 101, bpm: 96, bars: 16, dense: .25, step: 2 }, { seed: 208, bpm: 116, bars: 20, dense: .4, step: 2, scale: 'min', root: 62 }, { seed: 330, bpm: 138, bars: 24, dense: .5, step: 1, root: 65 }];
  const OWN = { seed: 919, bpm: 80, bars: 12, dense: .3, step: 2, scale: 'min', root: 64 };
  x.stage.innerHTML = img('beat_bg', 'cover') + `<img class="ab me" alt="" style="left:50%;top:9%;height:30%;transform:translateX(-50%)">`;
  x.ctl.innerHTML = `<div class="c4">${[1, 2, 3, 4].map(i => `<button class="big" data-l="${i - 1}">${i}</button>`).join('')}</div>`;
  const me = x.stage.querySelector('.me'), show = k => { me.src = art('beat_' + k); }; show('play_1');
  let hit = () => {}, stop, met = () => {};
  x.ctl.querySelectorAll('button').forEach(b => x.press(b, () => { b.classList.add('on'); x.after(110, () => b.classList.remove('on')); hit(+b.dataset.l); }));
  const key = e => { const i = ['1', '2', '3', '4'].indexOf(e.key); if (i >= 0 && !e.repeat) hit(i); }; addEventListener('keydown', key); const old = x.kill; x.kill = () => { removeEventListener('keydown', key); Snd.stop(); old(); };
  x.onLeave = () => { met(); if (mode === 'first' && g.glitch >= 2) { g.broken = true; x.save(); } };
  g.songs ||= 0;
  let playing = false; x.resize = () => { if (playing) { met(); stop?.(); Snd.stop(); menu(second ? B.more : ''); } };
  const menu = title => {
    playing = false;
    stop?.(); hit = () => {};
    const m = x.add(`<div class="songs"><h3>${title || B.pick}</h3>${title ? '' : `<p style="color:#fff;text-align:center">${B.how}</p>`}${B.songs.map((n, i) => `<button data-i="${i}">${img('beat_cover_' + (i + 1))}<span>${n}<small>${B.stars[i]}</small></span></button>`).join('')}</div>`);
    m.onclick = e => { const b = e.target.closest('button'); if (b) { Snd.init(); m.remove(); play(+b.dataset.i); } };
  };
  const play = i => {
    playing = true;
    x.stage.querySelectorAll('.nte,.lane,.line,.judge,.tag').forEach(e => e.remove());
    const def = second ? OWN : SONGS[i], song = Snd.compose(def), H = x.H, lineY = H * .84, fall = 1.7, lead = 2.2;
    for (let l = 0; l < 4; l++) { const e = x.add(`<div class="lane" style="left:${l * 25}%"></div>`); x.press(e, () => hit(l)); }
    x.add(`<div class="line" style="top:${lineY}px"></div>`);
    const jd = x.add(`<div class="judge" style="top:52%"></div>`), tag = x.add(`<div class="tag" style="top:10px;left:10px"></div>`), pt = x.add(`<div class="tag" style="top:10px;right:10px"></div>`);
    let last = -1, lastL = -1; const notes = [];
    for (const n of song.notes) { if (n.beat % def.step || n.t - last < .24) continue; let l = n.p % 4; if (l === lastL && n.t - last < .5) l = (l + 1) % 4; last = n.t; lastL = l; notes.push({ t: n.t, l }); }
    const earlier = g.songs, bug = mode === 'first' && earlier > 0, from = g.glitch ? 0 : 12; g.songs++; x.save();
    let life = 10, score = 0, combo = 0, max = 0, bad = 0, over = false, jt = 0;
    const t0 = performance.now() + lead * 1000, now = () => (performance.now() - t0) / 1000, broken = () => bug && now() > from;
    Snd.song(song, lead, second);
    met = () => { if (bad >= 2 && !over) x.glitch(); over = true; };
    const judge = (w, c) => { jd.textContent = w; jd.style.color = c; jt = .5; };
    const hud = () => { tag.textContent = second ? t(B.chosen, { name: B.songs[i] }) : B.life + ' ' + '■'.repeat(Math.max(0, Math.ceil(life / 2))) + '□'.repeat(5 - Math.max(0, Math.ceil(life / 2))); pt.textContent = score.toLocaleString(); };
    const miss = () => { combo = 0; judge(B.miss, '#ff9dc3'); Snd.fx('miss'); if (broken()) bad++; if (!second) life -= broken() ? 1 : .8; hud(); if (life <= 0) fail(); };
    const drop = n => { n.done = 1; n.e?.remove(); };
    hit = l => {
      if (over) return; const ln = x.stage.querySelectorAll('.lane')[l]; ln.classList.add('on'); x.after(100, () => ln.classList.remove('on'));
      const n = notes.find(n => !n.done && n.l === l && Math.abs(n.t - now()) < .2); if (!n) return; drop(n);
      if (broken()) return miss();
      const d = Math.abs(n.t - now()); combo++; max = Math.max(max, combo); score += (d < .1 ? 300 : 150) + combo * 5; life = Math.min(10, life + .3); judge(d < .1 ? B.perfect : B.good, d < .1 ? '#ffe45c' : '#7de0b8'); Snd.fx('hitnote'); hud();
    };
    const fail = () => {
      const was = bad >= 2; met(); over = true; hit = () => {}; Snd.stop(); Snd.fx('hit'); show(was ? 'confused' : 'miss'); jd.textContent = '';
      if (was && g.glitch >= 2) return x.after(1500, () => x.broke());
      x.after(900, () => x.popup({ title: B.fail, lines: [t(B.result, { n: score.toLocaleString(), c: max })], buttons: [[T.site.again, () => play(i), 'main'], [B.pick, () => menu()], [T.site.leave, x.home]] }));
    };
    hud(); let an = 0;
    stop = x.frame(dt => {
      if (over) return playing = false; const n = now(); an += dt; if ((jt -= dt) < 0) jd.textContent = '';
      show(second ? 'own_' + (1 + Math.floor(Math.max(0, an) * 2.6) % 2) : broken() ? 'confused' : jt > 0 && jd.textContent === B.miss ? 'miss' : 'play_' + (1 + Math.floor(Math.max(0, an) * 5) % 4));
      for (const o of notes) {
        if (o.done) continue; const d = o.t - n; if (d > fall) break;
        if (!o.e) o.e = x.add(`<div class="nte" style="left:${o.l * 25}%">${img('beat_note_' + (o.l + 1))}</div>`);
        if (d < -.2) { drop(o); miss(); if (over) return false; continue; }
        o.e.style.transform = `translateY(${lineY * (1 - d / fall) - 18}px)`;
      }
      if (n > song.len + .6) {
        over = true; hit = () => {}; Snd.stop(); Snd.fx('ok'); show(second ? 'ask' : 'done'); jd.textContent = B.clear; g.best = Math.max(g.best, score); x.save();
        if (second) { x.seen(); x.after(1500, () => { x.say(B.more, 'top:42%', 2600); }); return x.after(4300, () => { jd.textContent = ''; menu(B.more); }), false; }
        x.after(1300, () => x.popup({ title: B.clear, lines: [B.songs[i], t(B.result, { n: score.toLocaleString(), c: max })], buttons: [[B.pick, () => menu(), 'main'], [T.site.leave, x.home]] })); return false;
      }
    });
  };
  // 切到別的分頁時歌會停，回來後重新選歌
  const hid = () => { if (document.hidden && stop) { met(); stop(); Snd.stop(); x.stage.querySelector('.songs') || menu(second ? B.more : ''); } }; document.addEventListener('visibilitychange', hid); const k2 = x.kill; x.kill = () => { document.removeEventListener('visibilitychange', hid); k2(); };
  menu();
};
