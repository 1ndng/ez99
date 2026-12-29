// 恩奭：乙女對話
Games.date = x => {
  const { T, t, g, mode } = x, D = T.date;
  x.stage.innerHTML = img('date_bg_cafe', 'cover') + `<div class="bust"><img alt="" class="b"><img alt="" class="f"></div><div class="talk"><b>${D.name}</b><p></p></div>`;
  const q = s => x.stage.querySelector(s), face = f => { q('.f').style.visibility = f ? '' : 'hidden'; if (f) q('.f').src = art('date_face_' + f); }, place = k => { q('.cover').src = art('date_bg_' + k); };
  const line = (s, f, b = 1) => { q('.talk p').textContent = s; face(f); q('.b').src = art('date_body_' + b); };
  const opts = (a, f) => { x.ctl.innerHTML = a.map((o, i) => `<button data-i="${i}">${o || '　'}</button>`).join(''); x.ctl.onclick = e => { const b = e.target.closest('button'); if (!b) return; x.ctl.onclick = null; Snd.fx('tap'); f(+b.dataset.i); }; };
  const done = () => { line(D.end, 'smile', 2); opts([D.next], () => x.popup({ title: T.games.date, lines: [t(D.result, { n: 100 })], buttons: [[T.site.again, () => { g.plays++; x.save(); start(); }, 'main'], [T.site.leave, x.home]] })); };
  if (mode === 'second') {
    const game = x.prev && x.prev !== 'date' ? x.prev : x.most();
    let n = 0;
    line(D.where, 'flat');
    const lie = () => {
      n++; if (n >= 2) x.seen(); if (n === 3) Snd.stop(); if (n === 4) x.hint(); if (n === 5) place('sketch');
      line(D.lie, n < 3 ? 'sad' : n < 6 ? 'stare' : '', 1); opts(n > 6 ? ['', '', ''] : D.lieOpt[(n - 1) % 3], lie);
    };
    return opts(D.whereOpt, () => { line(t(D.caught, { game: T.games[game] }), 'stare'); opts([D.next], lie); });
  }
  let odd = 0, bag = [], ended = false;
  x.onLeave = () => { if (odd && !ended) { x.glitch(); if (g.glitch >= 2) { g.broken = true; x.save(); } } };
  const start = () => { odd = 0; ended = false; bag = [...D.odd].sort(() => Math.random() - .5); place('cafe'); step(0); };
  const strange = () => {
    const again = g.glitch > 0;
    if (odd >= (again ? 6 : 4)) { ended = true; x.glitch(); return again ? x.after(500, () => x.broke()) : done(); }
    line(bag[odd % bag.length], odd % 2 ? 'smile' : 'normal'); opts(D.oddOpt[odd % 3], strange); odd++;
  };
  const step = i => {
    if (mode === 'first' && i >= (g.glitch ? 3 : 4)) return strange();
    const s = D.talk[i]; if (!s) return done();
    line(s.say, ['smile', 'normal', 'normal', 'normal', 'shy', 'normal', 'smile', 'shy'][i]);
    opts(s.opt, k => { if (i === 0) place(['cafe', 'river', 'night'][k]); line(s.re[k], ['smile', 'shy', 'wow'][(i + k) % 3], 1 + k % 2); opts([D.next], () => step(i + 1)); });
  };
  start();
};
