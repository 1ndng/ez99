// 燦榮：音樂節奏。只有一首歌；星星落到最下面的五顆星星上時按下去，有尾巴的要按住。照片調暗當背景
Games.beat = x => {
  const { T, t, g, mode } = x, B = T.beat, second = mode === 'second';
  // 歌固定 170 拍；每格半拍的一半，正拍在 i % 4 === 2（i % 16 是 6、14 時是小鼓）；S 是那一格聲音的強弱（0～9），L 是音高（決定哪顆星星）。56 小節後回到開頭循環
  const E = 60 / 170 / 2, LEN = 448 * E, LEAD = 16 * E;
  const S = '2070808369485373146241903556708168522081373396914561409087548667343070912612548724509095383163682461109417359093767088642542509170321073756390818451336325658290867391950824716045743063236096192461537074346690869141802753735015564291582498813633429057109266152360608424797439304281855163603581659029378681145064930690368584403182364263626081519078649042206330718584889561633660259570539621249064438252807063908551625160523091788297953442353058377190';
  const L = '2315424103341122040314450320353025150552542033203114234304041032052011545502243312055022303423204114021535434442150005200321254251031520355141313102152030143440353555403322414112501202150415040243152044225042321304410053204252204551115521423344510313450305342500121110450024412332503555322304114140351102222041310154054054543554210532003143003103202231125513555301142230403143351103405052124414524500313114502352245004312250413031423155423501004325';
  const SONG = { seed: 101, bpm: 85, bars: 28, dense: .5 }, OTHER = { seed: 208, bpm: 116, bars: 28, dense: .5, scale: 'min', root: 61 }; // OTHER：第二階段疊上來的另一首
  const JOIN = 7; // 第二階段開始幾秒後：另一首歌加進來，原本的歌越來越慢、越來越低，星星不用按也自己彈
  const SLOW = .55, BEND = 22; // 原本的歌在 BEND 秒內慢到 SLOW 倍速
  const WIN = .3; // 判定範圍：前後各幾秒內按都算
  const ODD = 20; // 無限關開始幾秒後全部變成 MISS（初次異常；再玩一次時從開頭就 MISS）
  // 關卡：新手關 20 秒；無限關會越來越快，一周目從第 20 秒起異常，二周目正常；第二階段用第三張照片
  let lv = mode === 'normal' || (mode === 'first' && (g.songs || g.glitch)) ? 2 : 1; // 二周目沒有新手關
  x.stage.innerHTML = `<img class="cover bgp" alt=""><img class="cover bgp stare" src="${art('beat_stare')}" alt="">`;
  const bg = () => { const k = second ? 'odd' : 'level' + lv, e = x.stage.querySelector('.bgp'); e.src = art('beat_' + k); e.dataset.k = k; stare(second && g.keep ? 0 : -1); };
  // 背景換成盯著看的那張：sec 秒內慢慢變過去，0 是馬上換，-1 是收起來
  const stare = sec => { const e = x.stage.querySelector('.stare'); e.style.transition = sec > 0 ? `opacity ${sec}s linear` : 'none'; void e.offsetWidth; e.style.opacity = sec < 0 ? 0 : 1; };
  const N = 5;
  let hit = () => {}, rel = () => {}, stop, met = () => {}, playing = false;
  const clear = () => x.stage.querySelectorAll('.nte,.lane,.judge,.hp,.pts,.rdy,.say,.now').forEach(e => e.remove());
  const kd = e => { const i = '12345'.indexOf(e.key); if (e.key.length === 1 && i >= 0 && !e.repeat) hit(i); }, ku = e => { const i = '12345'.indexOf(e.key); if (e.key.length === 1 && i >= 0) rel(i); };
  const down = new Map(), up = e => { if (down.has(e.pointerId)) { rel(down.get(e.pointerId)); down.delete(e.pointerId); } }; // 哪根手指按著哪顆星星
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  x.stage.oncontextmenu = e => e.preventDefault();
  // 一周目異常發生後不能退出：左上角按了沒反應，失敗的方塊也只剩再玩一次
  let trap = false; x.stage.parentNode.querySelector('.bk').addEventListener('click', e => { if (trap) e.stopImmediatePropagation(); }, true);
  let keep = () => {}; // 第二階段：記住彈到哪裡，再進來時已經自己在彈
  x.onLeave = () => { keep(); met(); if (mode === 'first' && g.glitch >= 2) { g.broken = true; x.save(); } };
  // 開始畫面
  const ready = title => {
    playing = false; turn++; stop?.(); hit = rel = () => {}; clear(); bg();
    const m = x.add(`<div class="rdy"><h3${title ? ' class="redt"' : ''}>${title || (second ? T.games.beat : B.level[lv - 1])}</h3><p>♪ ${B.song}</p><p>${B.how}</p><button class="go">${B.go}</button></div>`);
    const go = m.querySelector('.go'); go.onclick = () => { if (go.disabled) return; go.disabled = true; go.textContent = B.load; Snd.init(); play(); };
  };
  const again = () => { met(); Snd.stop(); second && g.keep ? play() : ready(); };
  x.resize = () => { if (playing) { keep(); again(); } };
  let turn = 0;
  const play = async () => {
    const mine = ++turn, easy = lv === 1 && !second, old = second && g.keep; playing = false; stop?.();
    const t0 = await Snd.beat({ ...(old && { from: old.t, rate: SLOW }), lead: LEAD, loop: easy ? 0 : LEN, alt: Snd.compose({ ...SONG, bars: easy ? 8 : 28 }) }); if (!t0 || mine !== turn) return;
    playing = true; clear(); bg();
    const endless = lv === 2 && !second, long = E * 8, until = easy ? 112 * E : second && !old ? 160 * E : Infinity, H = x.H, lineY = H * .8;
    const lanes = Array.from({ length: N }, (_, l) => { const e = x.add(`<div class="lane" data-l="${l}" style="left:${l * 100 / N}%"><span class="tgt" style="top:${lineY}px">${img('beat_star')}</span></div>`); x.press(e, v => { if (v.pointerId > 0) down.set(v.pointerId, hit(l, v) ?? l); else hit(l); }); return e; });
    const jd = x.add('<div class="judge" style="top:44%"></div>'), tag = second ? x.add(`<div class="now"><span>♪ ${B.song}</span></div>`) : x.add('<div class="hp"></div>'), pt = x.add('<div class="pts"></div>');
    // 要按的星星全部落在正拍上：第一關每小節兩三顆，無限關差不多每拍一顆，循環一次後才加一點半拍的
    let lastL = 2, busy = -9, cnt = 0, lap = 0; const notes = [];
    const put = () => { const at = lap * LEN; for (let i = 0; i < 448; i++) {
      const t = at + i * E, k = i % 16, bar = i >> 4; if (t > until - 1) break;
      const on = k === 6 || k === 14 || (k === 2 && (!easy || bar % 2)) || (k === 10 && !easy && bar % 2) || (k === 12 && lap && !(bar % 2) && +S[i] > 6);
      if (!on || t < busy) continue;
      // 左右一次最多跳兩顆，不會連續同一顆
      let l = Math.max(lastL - 2, Math.min(lastL + 2, Math.round(+L[i] * .8))); if (l === lastL) l += l === N - 1 || (l && bar % 2) ? -1 : 1;
      // 每六個有一個長按，按兩拍；長按時不會有別的星星
      const dur = ++cnt % 6 === 0 && k !== 12 && t + long < until - 1 ? long : 0; if (dur) busy = t + dur + E * 2;
      // 無限關越後面掉得越快，最快 1.5 倍
      lastL = l; notes.push({ t, l, dur, fall: 1.5 / (endless ? Math.min(1.5, 1 + t / 200) : 1) });
    } lap++; };
    put(); if (old) while (notes[0]?.t < old.t + .3) notes.shift();
    const bug = mode === 'first' && lv === 2, oddAt = g.glitch ? notes[0].t - WIN : ODD; // 遇過一次異常後，再玩時第一顆星星就開始 MISS
    let life = 5, score = old ? old.s : 0, combo = old ? old.c : 0, max = combo, bad = 0, hush = false, over = false, jt = 0, joined = false, told = false;
    // 現在是歌的第幾秒。clk：從哪個時刻、第幾秒開始算；r 速度；bend 正在慢慢變慢；hold 停住不動
    let clk = old ? { at: t0, n: old.t, r: SLOW } : { at: t0, n: 0, r: 1 };
    const now = () => { if (clk.hold) return clk.n; const s = (performance.now() - clk.at) / 1000; if (!clk.bend || s < 0) return clk.n + s * clk.r; return clk.n + (s < BEND ? s - (1 - SLOW) * s * s / BEND / 2 : BEND * (1 + SLOW) / 2 + (s - BEND) * SLOW); };
    keep = () => { if (second && joined) { g.keep = { t: Math.max(0, now()) % LEN, s: score, c: combo }; x.save(); } };
    const broken = () => bug && now() > oddAt;
    met = () => { if (bad && !over) x.glitch(); over = true; };
    const judge = (w, c) => { jd.textContent = w; jd.style.color = c; jt = .5; };
    const hud = () => { if (!second && tag.dataset.n != life) { const lost = tag.dataset.n > life; tag.dataset.n = life; tag.innerHTML = B.life + [1, 2, 3, 4, 5].map(i => `<span class="${i > life ? 'no' : ''}">${img('beat_star')}${lost && i === life + 1 ? img('beat_star', 'gone') : ''}</span>`).join('');
        // 扣生命：那顆星星閃紅飛散、整排晃動
        if (lost) { tag.classList.remove('ouch'); void tag.offsetWidth; tag.classList.add('ouch'); } } pt.textContent = score.toLocaleString(); };
    const miss = () => { combo = 0; judge(B.miss, broken() ? '#ff4a4a' : '#fff'); Snd.fx('miss'); if (broken()) bad++; if (!second) life--; hud(); if (!second && life <= 0) fail(); }; // 生命扣完就要重玩這一關
    const drop = n => { n.done = 1; n.held = 0; n.e?.remove(); };
    hit = (l, v) => {
      if (over || joined || clk.hold) return; // 自己彈的時候、星星停住的時候，按了沒有用
      // 用手指碰到的當下計時，不受畫面卡頓影響
      const late = v ? performance.now() - v.timeStamp : 0, at = now() - (late > 0 && late < 250 ? late / 1000 : 0);
      const near = l => notes.filter(n => !n.done && !n.held && n.l === l && Math.abs(n.t - at) < WIN).sort((a, b) => Math.abs(a.t - at) - Math.abs(b.t - at))[0];
      let n = near(l);
      // 按在兩顆星星中間偏一點時，也算隔壁那顆
      if (!n && v?.pointerId > 0) { const r = v.offsetX / lanes[l].offsetWidth, k = r < .35 ? l - 1 : r > .65 ? l + 1 : -1; if (k >= 0 && k < N && (n = near(k))) l = k; }
      const ln = lanes[l]; ln.classList.add('on'); x.after(110, () => ln.classList.remove('on'));
      if (!n) return l;
      if (broken()) { drop(n); miss(); return l; }
      strike(n, Math.abs(n.t - at)); return l;
    };
    const strike = (n, d) => {
      const ln = lanes[n.l]; if (n.dur) n.held = 1; else drop(n);
      Snd.tick(); combo++; max = Math.max(max, combo); score += (d < .13 ? 300 : 150) + combo * 5; judge(d < .13 ? B.perfect : B.good, '#fff0a0'); pop(ln); hud();
    };
    // 長按：不到一半就放開才算 MISS，過了一半都算成功
    rel = l => { if (joined || clk.hold) return; const n = notes.find(n => n.held && n.l === l); if (!n) return; if (n.t + n.dur - now() > n.dur * .5) { drop(n); miss(); } else full(n); };
    const full = n => { drop(n); Snd.tick(); combo++; max = Math.max(max, combo); score += 300 + combo * 5; judge(B.perfect, '#fff0a0'); pop(lanes[n.l]); hud(); };
    const pop = ln => { const s = ln.querySelector('.tgt'); s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); };
    const res = () => t(B.result, { n: score.toLocaleString(), c: max }), leave = [T.site.leave, x.home];
    const fail = () => {
      const was = bad > 0; met(); over = true; playing = false; hit = rel = () => {}; Snd.stop(); Snd.fx('hit'); jd.textContent = ''; if (lv === 2) { g.top = Math.max(g.top || 0, score); x.save(); }
      if (was && g.glitch >= 2) return x.after(1500, () => x.broke());
      x.after(900, () => x.popup({ title: B.fail, lines: lv === 2 ? [res(), t(B.top, { b: g.top.toLocaleString() })] : [res()], buttons: [[T.site.again, play, 'main'], ...(trap ? [] : [leave])] }));
    };
    const end = () => {
      over = true; playing = false; hit = rel = () => {}; Snd.fx('ok'); jd.textContent = B.clear;
      if (second) { keep(); Snd.fade(); x.seen(); return x.after(2200, () => ready(B.more)); } // 另一首歌還在播
      Snd.fade(); g.songs = 1; x.save();
      x.after(1300, () => x.popup({ title: B.clear, lines: [res()], buttons: [[B.next, () => { lv = 2; ready(); }, 'main'], leave] }));
    };
    hud();
    stop = x.frame(dt => {
      if (over) return false; const n = now(); if ((jt -= dt) < 0) jd.textContent = '';
      if (second && !joined && (old || n > JOIN)) { joined = true; if (!old) { stare(BEND - 2); /* 從變調開始，背景跟著慢慢變 */ const at = Snd.bend(SLOW, BEND); clk = { at, n: clk.n + (at - clk.at) / 1000, bend: 1, r: 1 }; } keep(); Snd.layer(Snd.compose(OTHER), !!old); tag.insertAdjacentHTML('beforeend', `<span class="two redt">♪ ${B.other}</span>`); }
      // 初次異常：音樂突然停掉，星星全部停在半空一秒，再無聲地掉下來
      if (broken() && !hush) { hush = trap = true; if (g.glitch) stare(0); /* 再玩一次時，第一顆星星就換背景 */ Snd.stop(); clk = { n, hold: 1 }; x.after(1000, () => { clk = { at: performance.now(), n, r: 1 }; }); }
      if (joined && !told && (old || n > JOIN + 4)) { told = true; x.seen(); }
      if ((endless || old) && n > lap * LEN - 4) { Snd.more(Snd.compose(SONG), lap * LEN - n); put(); if (notes.length > 600) notes.splice(0, 200); }
      for (const o of notes) {
        if (o.done) continue; const fall = o.fall, d = o.t - n; if (d > fall) break;
        if (!o.e) o.e = x.add(`<div class="nte" style="left:${o.l * 100 / N}%">${o.dur ? `<i style="height:${lineY / fall * o.dur}px"></i>` : ''}${img('beat_star')}</div>`);
        if (o.held) { const r = o.t + o.dur - n; if (r <= 0) { full(o); continue; } o.e.classList.add('on'); o.e.firstChild.style.height = lineY / fall * Math.min(r, o.dur) + 'px'; o.e.style.transform = `translateY(${lineY}px)`; continue; }
        if (joined && d <= 0) { const ln = lanes[o.l]; ln.classList.add('on'); x.after(140, () => ln.classList.remove('on')); strike(o, 0); if (!o.dur) continue; }
        if (!o.held && d < -WIN) { drop(o); miss(); if (over) return false; continue; }
        o.e.style.transform = `translateY(${lineY * (1 - d / fall)}px)`;
      }
      if (n > until + .4) { end(); return false; }
    });
  };
  // 切到別的分頁時歌會停，回來後重新開始
  let away = false; const hid = () => { if (document.hidden && playing) { keep(); if (second && g.keep) { met(); Snd.stop(); playing = false; stop?.(); away = true; } else again(); } else if (!document.hidden && away) { away = false; play(); } }; document.addEventListener('visibilitychange', hid);
  const old = x.kill; x.kill = () => { turn++; removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.removeEventListener('visibilitychange', hid); Snd.stop(); old(); };
  Snd.load('beat'); if (second) Snd.load('odd'); // 先載好
  second && g.keep ? play() : ready(); // 第二階段離開再進來：沒有開始畫面，已經自己在彈
};
