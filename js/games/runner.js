// 將太郎：跑酷
Games.runner = x => {
  const { T, t, g, mode } = x, R = T.runner, TOTAL = 60;
  x.ctl.innerHTML = `<div class="c2"><button class="big" id="dk">${R.duck}</button><button class="big" id="jp">${R.jump}</button></div>`;
  const second = mode === 'second';
  let stop, live = false, swapped = false, pressed = false, act = () => {};
  const bind = (id, k) => { const b = x.ctl.querySelector(id); x.press(b, () => { b.classList.add('on'); x.after(170, () => b.classList.remove('on')); act(k); }); };
  bind('#dk', 'duck'); bind('#jp', 'jump');
  addEventListener('keydown', key); const old = x.kill; x.kill = () => { removeEventListener('keydown', key); old(); };
  function key(e) { if (e.repeat) return; if (e.key === 'ArrowUp' || e.key === ' ') act('jump'); if (e.key === 'ArrowDown') act('duck'); }
  // 異常中途離開也算遇到一次，避免劇情卡住
  const met = () => { if (live && swapped && pressed) x.glitch(); live = false; };
  x.onLeave = () => { met(); if (mode === 'first' && g.glitch >= 2) { g.broken = true; x.save(); } };

  const run = again => {
    if (again) { g.plays++; x.save(); }
    stop?.(); x.stage.innerHTML = '';
    const W = x.W, H = x.H, P = Math.min(H * .28, W * .31, 150), ground = H * .8, px = W * .1;
    const lay = [['runner_bg_1', 0, H, .06], ['runner_bg_2', H * .5, H * .32, .2], ['runner_bg_3', H * .6, H * .22, .5], ['runner_floor', ground, H - ground, 1]].map(([k, y, h, s]) => ({ e: x.add(`<div class="ab" style='left:0;right:0;top:${y}px;height:${h}px;background:url("${art(k)}") 0 0/auto 100% repeat-x'></div>`), s }));
    const score = x.add(`<div class="tag" style="top:10px;right:10px"></div>`), clock = x.add(`<div class="tag" style="top:10px;left:10px"></div>`);
    const me = x.add(`<img class="ab" alt="" style="left:${px}px;top:0;width:${P * .83}px;height:${P}px;z-index:3">`);
    const frames = {}; for (const k of ['run_1', 'run_2', 'run_3', 'run_4', 'run_5', 'run_6', 'jump', 'land', 'duck', 'hit', 'angry', 'hurt', 'cheer']) frames[k] = art('runner_' + k);
    let shown = ''; const show = k => { if (shown !== k) me.src = frames[shown = k]; };
    let time = 0, pts = 0, pos = 0, y = 0, vy = 0, duck = 0, land = 0, hurt = 0, mad = 0, next = 1.6, obs = [], swapT = 0, rand = 1, said = {}, over = false;
    const peak = P * 1.25, air = .7, grav = 8 * peak / air ** 2;
    const startAt = g.glitch ? 5 : 14; live = true; swapped = pressed = false;
    const jump = () => { if (y <= 0) { vy = grav * air / 2; y = .1; duck = 0; Snd.fx('jump'); } }, crouch = () => { if (y > 0) vy = -grav * .25; duck = .95; Snd.fx('duck'); };
    act = k => {
      if (over) return;
      if (second) { mad = 1; said.c = 1; x.say(R.control, 'top:14%', 1500); if (said.h) x.seen(); return; }
      if (swapped) { pressed = true; if (swapT > 18) k = Math.random() < .5 ? 'jump' : 'duck'; else k = k === 'jump' ? 'duck' : 'jump'; }
      k === 'jump' ? jump() : crouch();
    };
    const end = win => {
      over = true; act = () => {}; g.best = Math.max(g.best, Math.round(pts)); x.save(); Snd.fx(win ? 'ok' : 'hit'); show(win ? 'cheer' : 'hit');
      const bad = swapped; met(); swapped = false;
      if (bad && g.glitch >= 2) return x.after(1500, () => x.broke());
      x.after(900, () => x.popup({ title: win ? R.clear : R.fail, lines: [t(R.result, { n: Math.round(pts).toLocaleString() })], buttons: [[T.site.again, () => run(true), 'main'], [T.site.leave, x.home]] }));
    };
    if (second) x.after(12000, x.hint);
    stop = x.frame(dt => {
      time += dt; const sp = W * (.7 + Math.min(time, 60) * .006); pos += sp * dt; pts += dt * 60;
      if (mode === 'first' && g.plays > 1 && time > startAt) swapped = true;
      if (swapped) swapT += dt;
      lay.forEach(l => l.e.style.backgroundPositionX = -(pos * l.s) + 'px');
      if (second && (rand -= dt) < 0) { rand = .6 + Math.random() * 1.1; Math.random() < .5 ? jump() : crouch(); }
      if (y > 0 || vy > 0) { vy -= grav * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; land = .1; } }
      duck -= dt; land -= dt; hurt -= dt; mad -= dt;
      if ((next -= dt) < 0) {
        const hi = Math.random() < .4, k = hi ? 3 : 1 + (Math.random() < .5), h = hi ? P * 1.15 : P * .42, w = hi ? h * .5 : h, top = hi ? ground - P * .62 - h : ground - h;
        obs.push({ e: x.add(img('runner_ob_' + k, 'ab', `left:0;top:${top}px;width:${w}px;height:${h}px;z-index:2`)), X: W + 20, w, hi });
        const kk = Math.random() < .75 ? 1 : 1 + Math.ceil(Math.random() * 2), s = P * .3;
        for (let i = 0; i < (kk === 1 ? 3 : 1); i++) obs.push({ e: x.add(img('runner_item_' + kk, 'ab', `left:0;top:${ground - (hi ? P * .4 : P * 1.35)}px;width:${s}px;height:${s}px`)), X: W + 20 + (i - 1) * s * 1.2 + w / 2, w: s, coin: [0, 50, 150, 300][kk], up: !hi });
        next = (swapped && !g.glitch && swapT < 5 ? 1.9 : 1.5) - Math.min(time, 50) * .008 + Math.random() * .5;
      }
      const l = px + P * .3, r = px + P * .55;
      obs = obs.filter(o => {
        o.X -= sp * dt; o.e.style.transform = `translateX(${o.X}px)`;
        if (o.X < -o.w - 10) { o.e.remove(); return false; }
        if (over || o.X > r || o.X + o.w < l) return true;
        if (o.coin) { if (o.up ? y > P * .4 : true) { pts += o.coin; Snd.fx('coin'); o.e.remove(); return false; } return true; }
        const safe = o.hi ? duck > 0 && y < P * .1 : y > P * .24;
        if (!safe && !o.done) { o.done = 1; if (second) { hurt = .9; said.h = 1; Snd.fx('hit'); x.say(R.hurt, 'top:30%', 900); if (said.c) x.seen(); } else { end(false); } }
        return true;
      });
      if (over) return false;
      show(hurt > 0 ? 'hurt' : y > 0 ? 'jump' : duck > 0 ? 'duck' : mad > 0 ? 'angry' : land > 0 ? 'land' : 'run_' + (1 + Math.floor(time * 13) % 6));
      me.style.transform = `translateY(${ground - P - y + 4}px)`;
      score.textContent = t(R.score, { n: Math.round(pts).toLocaleString() }); clock.textContent = second ? '∞' : t(R.time, { n: Math.max(swapped ? 1 : 0, Math.ceil(TOTAL - time)) });
      if (!second && !swapped && time >= TOTAL) end(true);
    });
  };
  x.stage.innerHTML = img('runner_bg_1', 'cover');
  second ? run() : x.popup({ title: T.games.runner, pic: 'runner_run_1', lines: [R.how], buttons: [[R.go, () => run(), 'main']] });
};
