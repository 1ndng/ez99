// 燦榮：音樂節奏。只有一首歌；星星落到最下面的六顆星星上時按下去，有尾巴的要按住。照片調暗當背景
Games.beat = x => {
  const { T, t, g, mode } = x, B = T.beat, second = mode === 'second';
  const SONG = { seed: 101, bpm: 96, bars: 16, dense: .5 }, OTHER = { seed: 208, bpm: 116, bars: 28, dense: .5, scale: 'min', root: 61 }; // OTHER：第二階段疊上來的另一首
  const JOIN = 7; // 第二階段開始幾秒後，另一首歌加進來
  const WIN = .3; // 判定範圍：前後各幾秒內按都算
  const ODD = 20; // 無限關開始幾秒後全部變成 MISS（初次異常）
  // 關卡：新手關 20 秒；無限關會越來越快，一周目從第 20 秒起異常，二周目正常；第二階段用第三張照片
  let lv = mode === 'first' && (g.songs || g.glitch) ? 2 : 1;
  x.stage.innerHTML = `<img class="cover bgp" alt="">`;
  const bg = () => { const k = second ? 'odd' : 'level' + lv, e = x.stage.querySelector('.bgp'); e.src = art('beat_' + k); e.dataset.k = k; };
  const N = 6;
  let hit = () => {}, rel = () => {}, stop, met = () => {}, playing = false;
  const clear = () => x.stage.querySelectorAll('.nte,.lane,.judge,.hp,.pts,.hurt,.rdy,.say,.now').forEach(e => e.remove());
  const kd = e => { const i = '123456'.indexOf(e.key); if (e.key.length === 1 && i >= 0 && !e.repeat) hit(i); }, ku = e => { const i = '123456'.indexOf(e.key); if (e.key.length === 1 && i >= 0) rel(i); };
  const down = new Map(), up = e => { if (down.has(e.pointerId)) { rel(down.get(e.pointerId)); down.delete(e.pointerId); } }; // 哪根手指按著哪顆星星
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  x.stage.oncontextmenu = e => e.preventDefault();
  x.onLeave = () => { met(); if (mode === 'first' && g.glitch >= 2) { g.broken = true; x.save(); } };
  // 開始畫面
  const ready = title => {
    playing = false; stop?.(); hit = rel = () => {}; clear(); bg();
    const m = x.add(`<div class="rdy"><h3>${title || (second ? T.games.beat : B.level[lv - 1])}</h3><p>♪ ${B.song}</p><p>${B.how}</p><button class="go">${B.go}</button></div>`);
    m.querySelector('.go').onclick = () => { Snd.init(); play(); };
  };
  x.resize = () => { if (playing) { met(); Snd.stop(); ready(); } };
  const play = () => {
    playing = true; clear(); bg();
    const easy = lv === 1 && !second, endless = lv === 2 && !second, song = Snd.compose({ ...SONG, bars: easy ? 8 : 16 }), H = x.H, lineY = H * .8, lead = 2.2;
    const lanes = Array.from({ length: N }, (_, l) => { const e = x.add(`<div class="lane" data-l="${l}" style="left:${l * 100 / N}%"><span class="tgt" style="top:${lineY}px">${img('beat_star')}</span></div>`); x.press(e, v => { if (v.pointerId > 0) down.set(v.pointerId, hit(l, v) ?? l); else hit(l); }); return e; });
    const jd = x.add('<div class="judge" style="top:44%"></div>'), tag = second ? x.add(`<div class="now"><span>♪ ${B.song}</span></div>`) : x.add('<div class="hp"></div>'), pt = x.add('<div class="pts"></div>');
    // 要按的音符：第一關只取正拍、間隔大一點；其他關全部
    let last = -9, lastL = -1, busy = -9, cnt = 0, tail = 0, lap = 0; const notes = [];
    // 把一段歌的音符排進來；無限關每一段都比上一段快
    const put = (song, at, fall) => { const long = song.e * 4; for (const s of song.notes) {
      const n = { ...s, t: s.t + at }; 
      if (n.t - last < (easy ? .6 : .3) || (easy && (n.beat % 2 || n.t < busy))) continue;
      let l = n.p % N; if (l === lastL && n.t - last < .7) l = (l + 1) % N;
      const h = notes.findLast(o => o.dur); if (h && h.l === l && n.t < busy) l = (l + 1) % N;
      // 每五個有一個長按；長按時第一關不會再有別的星星，其他關會有
      const dur = ++cnt % 5 === 0 && n.t >= busy && s.t + long < song.len ? long : 0; if (dur) busy = n.t + dur + .3;
      last = n.t; lastL = l; s.own = 1; notes.push({ t: n.t, l, n: n.n, dur, fall });
    } tail = at + song.len; };
    put(song, 0, 1.8);
    const bug = mode === 'first' && lv === 2, backing = s => ({ ...s, notes: s.notes.filter(n => !n.own) });
    let life = 5, score = 0, combo = 0, max = 0, bad = 0, over = false, jt = 0, joined = false, told = false;
    const t0 = performance.now() + lead * 1000, now = () => (performance.now() - t0) / 1000, broken = () => bug && now() > ODD;
    // 旋律由玩家按出來：伴奏照常播放，按中星星才會有那個音
    Snd.song(backing(song), lead);
    met = () => { if (bad && !over) x.glitch(); over = true; };
    const judge = (w, c) => { jd.textContent = w; jd.style.color = c; jt = .5; };
    const hud = () => { if (!second && tag.dataset.n != life) { const lost = tag.dataset.n > life; tag.dataset.n = life; tag.innerHTML = B.life + [1, 2, 3, 4, 5].map(i => `<span class="${i > life ? 'no' : ''}">${img('beat_star')}${lost && i === life + 1 ? img('beat_star', 'gone') : ''}</span>`).join('');
        // 扣生命：那顆星星閃紅飛散、整排晃動、畫面四周閃紅
        if (lost) { tag.classList.remove('ouch'); void tag.offsetWidth; tag.classList.add('ouch'); x.stage.querySelector('.hurt')?.remove(); const e = x.add('<div class="hurt"></div>'); x.after(450, () => e.remove()); } } pt.textContent = score.toLocaleString(); };
    const miss = () => { combo = 0; judge(B.miss, '#fff'); Snd.fx('miss'); if (broken()) bad++; if (!second) life--; hud(); if (!second && life <= 0) fail(); }; // 生命扣完就要重玩這一關
    const drop = n => { n.done = 1; n.held = 0; n.e?.remove(); };
    hit = (l, v) => {
      if (over) return;
      // 用手指碰到的當下計時，不受畫面卡頓影響
      const late = v ? performance.now() - v.timeStamp : 0, at = now() - (late > 0 && late < 250 ? late / 1000 : 0);
      const near = l => notes.filter(n => !n.done && !n.held && n.l === l && Math.abs(n.t - at) < WIN).sort((a, b) => Math.abs(a.t - at) - Math.abs(b.t - at))[0];
      let n = near(l);
      // 按在兩顆星星中間偏一點時，也算隔壁那顆
      if (!n && v?.pointerId > 0) { const r = v.offsetX / lanes[l].offsetWidth, k = r < .35 ? l - 1 : r > .65 ? l + 1 : -1; if (k >= 0 && k < N && (n = near(k))) l = k; }
      const ln = lanes[l]; ln.classList.add('on'); x.after(110, () => ln.classList.remove('on'));
      if (!n) return l;
      if (broken()) { drop(n); miss(); return l; }
      if (n.dur) { n.held = 1; n.off = Snd.note(n.n, n.t + n.dur - now()); } else { drop(n); Snd.note(n.n); }
      const d = Math.abs(n.t - at); combo++; max = Math.max(max, combo); score += (d < .13 ? 300 : 150) + combo * 5; judge(d < .13 ? B.perfect : B.good, '#fff0a0'); pop(ln); hud(); return l;
    };
    // 長按：不到一半就放開才算 MISS，過了一半都算成功
    rel = l => { const n = notes.find(n => n.held && n.l === l); if (!n) return; if (n.t + n.dur - now() > n.dur * .5) { n.off?.(); drop(n); miss(); } else full(n); };
    const full = n => { drop(n); combo++; max = Math.max(max, combo); score += 300 + combo * 5; judge(B.perfect, '#fff0a0'); pop(lanes[n.l]); hud(); };
    const pop = ln => { const s = ln.querySelector('.tgt'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); };
    const res = () => t(B.result, { n: score.toLocaleString(), c: max }), leave = [T.site.leave, x.home];
    const fail = () => {
      const was = bad > 0; met(); over = true; playing = false; hit = rel = () => {}; Snd.stop(); Snd.fx('hit'); jd.textContent = '';
      if (was && g.glitch >= 2) return x.after(1500, () => x.broke());
      x.after(900, () => x.popup({ title: B.fail, lines: [res()], buttons: [[T.site.again, play, 'main'], leave] }));
    };
    const end = () => {
      over = true; playing = false; hit = rel = () => {}; Snd.fx('ok'); jd.textContent = B.clear; g.best = Math.max(g.best, score); x.save();
      if (second) { x.seen(); x.hint(); return x.after(2200, () => ready(B.more)); } // 另一首歌還在播
      Snd.stop(); g.songs = 1; x.save();
      x.after(1300, () => x.popup({ title: B.clear, lines: [res()], buttons: [[B.next, () => { lv = 2; ready(); }, 'main'], leave] }));
    };
    hud();
    stop = x.frame(dt => {
      if (over) return false; const n = now(); if ((jt -= dt) < 0) jd.textContent = '';
      if (second && !joined && n > JOIN) { joined = true; Snd.layer(Snd.compose(OTHER)); tag.insertAdjacentHTML('beforeend', `<span class="two">♪ ${B.other}</span>`); }
      if (joined && !told && n > JOIN + 4) { told = true; x.seen(); }
      if (endless && n > tail - 4) { const v = Math.min(1.7, 1 + ++lap * .1), s = Snd.compose({ ...SONG, bpm: SONG.bpm * v }), at = tail; put(s, at, 1.8 / v); Snd.more(backing(s), at - n); if (notes.length > 300) notes.splice(0, 100); }
      for (const o of notes) {
        if (o.done) continue; const fall = o.fall, d = o.t - n; if (d > fall) break;
        if (!o.e) o.e = x.add(`<div class="nte" style="left:${o.l * 100 / N}%">${o.dur ? `<i style="height:${lineY / fall * o.dur}px"></i>` : ''}${img('beat_star')}</div>`);
        if (o.held) { const r = o.t + o.dur - n; if (r <= 0) { full(o); continue; } o.e.classList.add('on'); o.e.firstChild.style.height = lineY / fall * Math.min(r, o.dur) + 'px'; o.e.style.transform = `translateY(${lineY}px)`; continue; }
        if (d < -WIN) { drop(o); miss(); if (over) return false; continue; }
        o.e.style.transform = `translateY(${lineY * (1 - d / fall)}px)`;
      }
      if (!endless && n > song.len + .6) { end(); return false; }
    });
  };
  // 切到別的分頁時歌會停，回來後重新開始
  const hid = () => { if (document.hidden && playing) { met(); Snd.stop(); ready(); } }; document.addEventListener('visibilitychange', hid);
  const old = x.kill; x.kill = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.removeEventListener('visibilitychange', hid); Snd.stop(); old(); };
  ready();
};
