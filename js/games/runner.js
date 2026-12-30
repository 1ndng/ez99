// 將太郎：跑酷
Games.runner = x => {
  const { T, g, mode } = x, R = T.runner;
  // 新手關 500m（約 20 秒）；過關後是無限關，沒有終點，越跑越快
  const GOAL = 500, UNIT = 9.675, endless = () => mode === 'normal' || g.stage > 1; // 二周目沒有新手關
  // 速度：新手關幾乎固定；無限關約 80 秒到最快；第二階段先正常跑，玩家按了一下之後約 7 秒就衝到最快
  const pace = t => mode === 'second' ? Math.min(.7 + t * .3, 2.8) : endless() ? Math.min(.75 + t * .018, 2.2) : .7 + Math.min(t, 60) * .006;
  x.ctl.innerHTML = `<div class="c2" hidden><button class="big" id="jp">${R.jump}</button><button class="big" id="dk">${R.duck}</button></div>`;
  const second = mode === 'second';
  let stop, live = false, swapped = false, pressed = false, act = () => {}, hold = '', lift = () => {}; // hold：正按著的按鈕，按住 SLIDE 會一直蹲
  const bind = (id, k) => { const b = x.ctl.querySelector(id); x.press(b, v => { b.classList.add('on'); x.after(170, () => b.classList.remove('on')); if (v.pointerId > 0) hold = v.pointerId; act(k); }); };
  bind('#dk', 'duck'); bind('#jp', 'jump');
  addEventListener('keydown', key); const old = x.kill; x.kill = () => { removeEventListener('keydown', key); removeEventListener('keyup', off); removeEventListener('pointerup', off); removeEventListener('pointercancel', off); old(); };
  const off = e => { if ((e.pointerId ?? e.key) === hold) { hold = ''; lift(); } };
  addEventListener('keyup', off); addEventListener('pointerup', off); addEventListener('pointercancel', off);
  function key(e) { if (e.repeat) return; if (/^Arrow(Up|Down)$| /.test(e.key)) hold = e.key; if (e.key === 'ArrowUp' || e.key === ' ') act('jump'); if (e.key === 'ArrowDown') act('duck'); }
  // 異常中途離開也算遇到一次，避免劇情卡住
  const met = () => { if (live && swapped && pressed) x.glitch(); live = false; };
  let keep = () => {}; // 第二階段：記住跑到哪裡，再進來接著跑
  x.onLeave = () => { keep(); met(); if (mode === 'first' && g.glitch >= 2) { g.broken = true; x.save(); } };

  let playing = false, waiting = false; x.resize = () => { if (playing) run(); else if (waiting) ready(); };
  const pad = on => { x.ctl.firstChild.hidden = !on; };
  // 場景與人物。人物是四張照片：跑、跳、蹲、撞到；跑步的動作靠上下彈與傾斜
  const scene = at => {
    stop?.(); x.stage.innerHTML = '';
    const W = x.W, H = x.H, P = Math.min(H * .33, W * .31, 150), ground = H * .8;
    const lay = [['runner_bg_1', 0, H, .06], ['runner_bg_2', 0, H, .14], ['runner_bg_3', 0, H, .26], ['runner_floor', ground, H - ground, 1]].map(([k, y, h, s]) => ({ e: x.add(`<div class="ab" style='left:0;right:0;top:${y}px;height:${h}px;background:url("${art(k)}") 0 0/auto 100% repeat-x'></div>`), s }));
    const me = x.add(`<div class="ab" style="left:${W * at}px;top:${ground + 5}px;width:0;height:0;z-index:3">${['run', 'jump', 'duck', 'hit'].map(k => img('runner_' + k, k, `position:absolute;left:0;bottom:0;max-width:none;transform-origin:50% 100%;height:${P * { run: 1.26, jump: 1.18, duck: .66, hit: 1.15 }[k]}px`)).join('')}</div>`);
    const show = (k, time, up) => {
      const pose = k === 'hurt' ? 'hit' : /^(duck|jump|hit)$/.test(k) ? k : 'run', beat = Math.sin(time * 6.5), step = k === 'run' || k === 'angry';
      const tilt = { run: beat * 4, jump: up ? -4 : 4, angry: beat * 4 }[k] || 0;
      for (const e of me.children) e.style.visibility = e.className === pose ? '' : 'hidden';
      me.querySelector('.' + pose).style.transform = `translateX(-50%) translateY(${step ? -Math.abs(beat) * P * .05 : 0}px) rotate(${tilt}deg)`;
    };
    return { W, H, P, ground, me, show, scroll: pos => lay.forEach(l => { l.e.style.backgroundPositionX = -(pos * l.s) + 'px'; }) };
  };
  // 開始畫面：人物在中間原地跑，上面是關卡數與目標，右下角 START!
  const ready = () => {
    waiting = true; pad(false); Snd.music('bgm');
    const s = scene(.5); let time = 0;
    x.add(`<div class="bub"><b>${endless() ? R.endless : R.first}</b><span>${endless() ? R.far : x.t(R.goal, { n: GOAL })}</span></div>`);
    x.add(`<p class="how">${endless() ? R.howEndless : R.how}</p>`);
    x.add(`<button class="start">${R.go}</button>`).onclick = () => { Snd.init(); Snd.fx('tap'); waiting = false; run(); };
    stop = x.frame(dt => { time += dt; s.scroll(time * s.P * 1.6); s.show('run', time); });
  };
  const run = again => {
    playing = true; if (second && g.keep) Snd.stop(); else Snd.music('bgm');
    if (again) { g.plays++; x.save(); }
    pad(true);
    const s = scene(.27), { W, P, ground, me } = s, px = W * .27 - P * .42, open = endless();
    const bar = x.add(`<div class="dist"><div><i></i><em></em></div><span></span><b>${img('runner_item_2')}<u>0</u></b></div>`), fill = bar.querySelector('i'), dot = bar.querySelector('em'), num = bar.querySelector('span');
    // 蒐集到的愛心；第二階段撞到就掉 LOSE 顆，扣到 0 以下也繼續扣
    const LOSE = 5, tag = bar.querySelector('b'); let hearts = second && g.keep?.h || 0;
    const count = d => { hearts += d; const u = tag.lastChild; u.textContent = hearts; u.classList.toggle('redt', hearts < 0); tag.classList.remove('up', 'down'); void tag.offsetWidth; if (d) tag.classList.add(d > 0 ? 'up' : 'down'); };
    count(0);
    const show = k => s.show(k, gait, vy > 0);
    let time = 0, gait = 0, pos = 0, y = 0, vy = 0, duck = 0, hurt = 0, mad = 0, wild = 0, next = 1.6, obs = [], swapT = 0, rand = 1, said = {}, over = false, low = false, soon = 0; // low：按住蹲著；soon：落地前就按跳，落地馬上跳
    const peak = P * 1.25, air = .7, grav = 8 * peak / air ** 2;
    const startAt = g.glitch ? 5 : 14; live = true; swapped = pressed = false; lift = () => { low = false; };
    if (second && g.keep) { wild = g.keep.t; pos = g.keep.m / UNIT * P; said.c = 1; }
    keep = () => { if (second && said.c) { g.keep = { t: wild, m: pos / P * UNIT, h: hearts }; x.save(); } };
    const jump = () => { if (y <= 0) { vy = grav * air / 2; y = .1; duck = 0; soon = 0; Snd.fx('jump'); } else soon = .2; low = false; }, crouch = () => { if (y > 0) vy = Math.min(vy, -grav * .4); soon = 0; duck = .95; low = !!hold && !second; Snd.fx('duck'); };
    act = k => {
      if (over) return;
      if (second) { if (!said.c) { said.c = 1; rand = 0; Snd.stop(); keep(); } /* 玩家按了第一下，音樂突然停掉，他開始亂跳亂撞 */ mad = 1.4; if (said.h) x.seen(); return; }
      if (swapped) { if (!pressed) Snd.stop(); /* 動作第一次不對的那一刻，音樂突然停掉 */ pressed = true; if (swapT > 18) k = Math.random() < .5 ? 'jump' : 'duck'; else k = k === 'jump' ? 'duck' : 'jump'; }
      k === 'jump' ? jump() : crouch();
    };
    const end = win => {
      over = true; playing = false; act = () => {}; const m = Math.floor(pos / P * UNIT); if (open) g.top = Math.max(g.top || 0, m); if (win) g.stage = 2; x.save(); Snd.fx(win ? 'ok' : 'hit'); show(win ? 'cheer' : 'hit');
      const bad = swapped; met(); swapped = false;
      if (bad && g.glitch >= 2) return x.after(1500, () => x.broke());
      x.after(900, () => x.popup({ title: win ? R.clear : R.fail, lines: [...(open ? [x.t(R.result, { n: m, b: g.top })] : []), x.t(R.hearts, { n: hearts })], buttons: [win ? [R.next, () => { g.plays++; x.save(); ready(); }, 'main'] : [T.site.again, () => run(true), 'main'], [T.site.leave, x.home]] }));
    };
    stop = x.frame(dt => {
      time += dt; if (said.c) wild += dt; const v = pace(second ? wild : time), sp = P * 3.4 * v * (hurt > .55 ? .35 : 1); gait += dt * Math.min(v / .75, second ? 1.5 : 2.4); pos += sp * dt; // 撞到的瞬間會頓一下
      if (mode === 'first' && open && !swapped && time > startAt) swapped = true; // 新手關不會異常
      if (swapped) swapT += dt;
      const m = pos / P * UNIT, pc = (open ? m % GOAL / GOAL : Math.min(m / GOAL, 1)) * 100 + '%'; s.scroll(pos);
      fill.style.width = dot.style.left = pc; num.textContent = open ? `${Math.floor(m)}m` : `${Math.floor(!second && !swapped ? Math.min(m, GOAL) : m)} / ${GOAL}m`;
      if (said.c && hurt <= 0 && (rand -= dt) < 0) { rand = .25 + Math.random() * .8; Math.random() < .5 ? jump() : crouch(); }
      if (y > 0 || vy > 0) { vy -= grav * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; if (soon > 0) jump(); } }
      soon -= dt; duck = Math.max(duck - dt, low ? .05 : -1); hurt -= dt; mad -= dt;
      if ((next -= dt) < 0) {
        const hi = Math.random() < .4, k = hi ? 3 : 1, /* 地上的只有星星方塊 */ h = hi ? P * 1.15 : P * .42, w = hi ? h * .5 : h, top = hi ? ground - P * .68 - h : ground - h;
        obs.push({ e: x.add(img('runner_ob_' + k, 'ab', `left:0;top:${top}px;width:${w}px;height:${h}px;z-index:2`)), X: W + 20, w, hi });
        const n = Math.random() < .75 ? 3 : 1, s = P * .3; // 蒐集的只有愛心，一次三個或一個
        for (let i = 0; i < n; i++) obs.push({ e: x.add(img('runner_item_2', 'ab', `left:0;top:${ground - (hi ? P * .4 : P * 1.35)}px;width:${s}px;height:${s}px`)), X: W + 20 + (i - 1) * s * 1.2 + w / 2, w: s, coin: 1, up: !hi });
        next = (swapped && !g.glitch && swapT < 5 ? 1.9 : 1.5) - Math.min(time, 50) * .008 + Math.random() * .5;
      }
      // 只算身體中間；障礙物比畫面上的身體窄，擦到邊不算
      // 第二階段相反：身體碰到就一定會痛
      const l = px + P * .3, r = px + P * .55, L = px + P * (second ? .2 : .33), R1 = px + P * (second ? .62 : .45);
      obs = obs.filter(o => {
        o.X -= sp * dt; o.e.style.transform = `translateX(${o.X}px)`;
        if (o.X < -o.w - 10) { o.e.remove(); return false; }
        if (over || o.X > Math.max(r, R1) || o.X + o.w < Math.min(l, L)) return true;
        if (o.coin) { if (o.up ? y > P * .4 : true) { count(1); Snd.fx('coin'); o.e.remove(); return false; } return true; }
        if (o.X > R1 || o.X + o.w < L) return true;
        const safe = o.hi ? duck > 0 && y < P * .1 : y > P * (second ? .4 : .24);
        if (!safe && !o.done && (second || (o.bad = (o.bad || 0) + dt) > .08)) { // 剛碰到的瞬間按下去也來得及
          o.done = 1; if (second) { count(-LOSE); hurt = .9; vy = Math.min(vy, -grav * .3); duck = 0; said.h = 1; Snd.fx('hit'); x.say(m >= GOAL ? R.hurtFar : R.hurt, 'top:30%', 900).classList.add('redt'); if (said.c) x.seen(); } else { end(false); } }
        return true;
      });
      if (over) return false;
      show(hurt > 0 ? 'hurt' : y > 0 ? 'jump' : duck > 0 ? 'duck' : mad > 0 ? 'angry' : 'run');
      me.style.transform = `translateY(${-y}px)`;
      if (!open && !second && !swapped && m >= GOAL) end(true);
    });
  };
  second && g.keep ? run() : ready();
};
