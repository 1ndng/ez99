// 元彬：打扮。圖層是手繪去背圖，每一層都能用色相盤換顏色，衣服可以疊穿
Games.dress = x => {
  const { T, t, g, mode } = x, D = T.dress, FW = 546, FH = 1032;
  // 由下往上疊。原色、縮圖範圍 [x, y, 寬, 高]；fix 是不能換色的層（眼白）
  const PARTS = {
    body: ['#fae4d8', [32, 61, 424, 440]], shirt: ['#ffffff', [171, 415, 229, 203], 1], tee: ['#ffffff', [177, 431, 219, 304], 1], pants: ['#ffffff', [166, 620, 197, 319], 1],
    gloves: ['#ffffff', [25, 574, 433, 182], 1], shoes: ['#ffffff', [122, 935, 250, 78], 1], tank: ['#ffffff', [202, 420, 145, 199], 1], skirt: ['#ffffff', [137, 614, 242, 222], 1],
    jacket: ['#ffffff', [62, 411, 396, 300], 1], shorts: ['#ffffff', [153, 623, 226, 221], 1], boots: ['#ffffff', [127, 859, 241, 158], 1],
    hair: ['#575958', [12, 13, 522, 403]], eyewhite: ['#ffffff'], eyes: ['#db798f', [133, 230, 282, 110]], lines: ['#575958', [133, 195, 282, 195]], blush: ['#db798f', [120, 315, 314, 44]],
  };
  const LIST = { wear: ['tank', 'tee', 'shirt', 'jacket', 'pants', 'shorts', 'skirt', 'gloves', 'shoes', 'boots'], body: ['hair', 'eyes', 'lines', 'blush', 'body'] };
  const cloth = k => !!PARTS[k][2], KEYS = Object.keys(PARTS);
  const hex2hsv = h => { const [r, a, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, a, b), d = M - Math.min(r, a, b); return [d ? 60 * (M === r ? ((a - b) / d + 6) % 6 : M === a ? (b - r) / d + 2 : (r - a) / d + 4) : 0, M ? d / M : 0, M]; };
  const hsv2hex = ([h, s, v]) => '#' + [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
  g.part ||= 0;
  const base = () => ({ on: ['tee', 'pants'], col: { tee: '#4a5578', pants: '#3b3a45' } });
  let look = mode === 'second' ? base() : (g.look ||= base()), cat = 'wear', sel = 'tee', no = 0, busy = false;
  const color = k => look.col[k] || PARTS[k][0], worn = k => !cloth(k) || look.on.includes(k);

  x.stage.innerHTML = img('dress_bg', 'cover') + `<div class="tag" id="ms"></div><div class="doll"><canvas width="${FW}" height="${FH}"></canvas></div>`;
  const q = s => x.stage.querySelector(s), cv = q('.doll canvas').getContext('2d');
  // 每層先塗好顏色存起來，換色時只重畫那一層
  const src = {}, tint = {};
  const paint = k => { const i = src[k]; if (!i?.complete || !i.naturalWidth) return; const c = (tint[k] ||= Object.assign(document.createElement('canvas'), { width: FW, height: FH })), p = c.getContext('2d'); p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, FW, FH); p.drawImage(i, 0, 0, FW, FH); p.globalCompositeOperation = 'source-in'; p.fillStyle = color(k); p.fillRect(0, 0, FW, FH); };
  const doll = () => { cv.clearRect(0, 0, FW, FH); for (const k of KEYS) if (tint[k] && worn(k)) cv.drawImage(tint[k], 0, 0); };
  const thumb = k => { const c = x.ctl.querySelector(`[data-p=${k}] canvas`); if (!c || !tint[k]) return; const [a, b, w, h] = PARTS[k][1], s = Math.min(c.width / w, c.height / h) * .92, p = c.getContext('2d'); p.clearRect(0, 0, c.width, c.height); for (const l of k === 'eyes' ? ['eyewhite', 'eyes'] : [k]) if (tint[l]) p.drawImage(tint[l], a, b, w, h, (c.width - w * s) / 2, (c.height - h * s) / 2, w * s, h * s); };
  const all = () => { KEYS.forEach(paint); doll(); KEYS.forEach(thumb); };
  for (const k of KEYS) { const i = src[k] = new Image(); i.onload = () => { paint(k); doll(); thumb(k); if (k === 'eyewhite') thumb('eyes'); }; i.src = art('doll_' + k); }
  const move = c => { const e = q('.doll'); e.classList.remove('no', 'yes'); void e.offsetWidth; if (c) e.classList.add(c); };

  if (mode === 'second') {
    // 玩家只能選奇怪的衣服，最後他自己挑顏色、自己穿好走出去
    const OWN = [() => { look.col.hair = '#2b2430'; look.col.lines = '#2b2430'; look.on = ['shirt', 'pants']; look.col.shirt = '#f3ead8'; }, () => { look.col.pants = '#23283d'; look.on = ['shirt', 'pants', 'boots']; look.col.boots = '#3a2a26'; }, () => { look.on = ['shirt', 'pants', 'boots', 'jacket']; look.col.jacket = '#8c2f39'; look.col.eyes = '#7a4a2e'; }];
    const last = () => { OWN.forEach(f => f()); all(); q('#ms').textContent = D.free; x.say(D.self, 'top:62%', 0); x.ctl.innerHTML = `<button id="bk">${T.site.leave}</button>`; x.ctl.firstChild.onclick = x.leave; };
    if (g.out) return last();
    q('#ms').textContent = t(D.missionLabel, { name: D.mission2 });
    x.ctl.innerHTML = `<div class="opts">${D.odd.map((o, i) => `<button>${img('dress_odd_' + (i + 1), '', 'width:62px;height:48px;object-fit:cover;object-position:bottom')}${o}</button>`).join('')}</div><button class="main">${D.go}</button>`;
    let n = 0, gone = false;
    const self = () => { if (gone) return; gone = true;
      [...OWN, () => q('.doll').classList.add('out')].forEach((f, i) => x.after(700 + i * 1100, () => { f(); all(); Snd.fx(i === 3 ? 'ok' : 'duck'); }));
      x.after(4900, () => { g.out = true; x.seen(); x.save(); }); x.after(8000, x.home); };
    x.ctl.onclick = e => { if (!e.target.closest('button') || gone) return; Snd.fx('bad'); move('no'); if (++n >= 4) self(); };
    return void x.after(9000, self);
  }

  x.onLeave = () => { if (mode === 'first' && no) { g.broken = true; g.glitch = 1; x.save(); } };
  const label = () => { q('#ms').innerHTML = g.part < 2 ? `${t(D.missionLabel, { name: D.missions[g.part] })}<br>${D.missionHint[g.part]}` : D.free; };
  const refuse = a => { no++; move('no'); Snd.fx('bad'); x.say(a[(no - 1) % a.length], 'top:62%', 1700); if (no === 5) x.hint(); };
  const changed = () => { x.save(); if (mode === 'first' && g.part >= 2) refuse(D.refuse); };
  // 任務看身上衣服的顏色：第一關要淺色，第二關要深色或鮮豔；上下身都要穿
  const fits = () => {
    const on = look.on, has = a => a.some(k => on.includes(k));
    if (!has(['tank', 'tee', 'shirt', 'jacket']) || !has(['pants', 'shorts', 'skirt'])) return false;
    const c = on.filter(k => !['gloves', 'shoes', 'boots'].includes(k)).map(k => { const [, s, v] = hex2hsv(color(k)); return v * (1 - s / 2); }), n = c.filter(l => l >= .72).length;
    return g.part === 0 ? n === c.length : n < c.length;
  };

  x.ctl.innerHTML = `<div class="dl"><div class="c2 tabs">${Object.keys(LIST).map(k => `<button data-t="${k}">${D.tabs[k]}</button>`).join('')}</div><div class="parts"></div><button class="main" data-go>${D.go}</button></div>
    <div class="dr"><canvas class="wheel" width="400" height="400"></canvas><div class="c2"><button data-w></button><button data-r>${D.reset}</button></div></div>`;
  const c = s => x.ctl.querySelector(s), wheel = c('.wheel'), W = wheel.getContext('2d'), R1 = 196, R0 = 154, SQ = 104; // 外圈是色相，中間方塊是濃淡深淺
  let hsv = [0, 0, 1];
  const drawWheel = () => {
    W.clearRect(0, 0, 400, 400); W.save(); W.translate(200, 200);
    for (let a = 0; a < 360; a += 2) { W.beginPath(); W.arc(0, 0, (R1 + R0) / 2, (a - 91) * Math.PI / 180, (a + 1.6 - 90) * Math.PI / 180); W.lineWidth = R1 - R0; W.strokeStyle = `hsl(${a},100%,50%)`; W.stroke(); }
    const gr = (x1, y1, a, b) => { const l = W.createLinearGradient(-SQ, -SQ, x1, y1); l.addColorStop(0, a); l.addColorStop(1, b); W.fillStyle = l; W.fillRect(-SQ, -SQ, SQ * 2, SQ * 2); };
    gr(SQ, -SQ, '#fff', `hsl(${hsv[0]},100%,50%)`); gr(-SQ, SQ, '#0000', '#000');
    const dot = (px, py, f) => { W.beginPath(); W.arc(px, py, 19, 0, 7); W.fillStyle = f; W.fill(); W.lineWidth = 7; W.strokeStyle = '#fff'; W.stroke(); W.beginPath(); W.arc(px, py, 23, 0, 7); W.lineWidth = 3; W.strokeStyle = '#5a2c2c'; W.stroke(); };
    const a = (hsv[0] - 90) * Math.PI / 180, r = (R1 + R0) / 2; dot(Math.cos(a) * r, Math.sin(a) * r, `hsl(${hsv[0]},100%,50%)`); dot((hsv[1] * 2 - 1) * SQ, (1 - hsv[2] * 2) * SQ, hsv2hex(hsv)); W.restore();
  };
  const mark = () => { x.ctl.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === cat)); x.ctl.querySelectorAll('[data-p]').forEach(b => { b.classList.toggle('on', b.dataset.p === sel); b.classList.toggle('worn', cloth(b.dataset.p) && worn(b.dataset.p)); }); const w = c('[data-w]'); w.textContent = worn(sel) ? D.off : D.on; w.style.visibility = cloth(sel) ? '' : 'hidden'; };
  const choose = k => { sel = k; hsv = hex2hsv(color(k)); drawWheel(); mark(); };
  const list = () => { c('.parts').innerHTML = LIST[cat].map(k => `<button data-p="${k}"><canvas width="132" height="100"></canvas>${D.parts[k]}</button>`).join(''); LIST[cat].forEach(thumb); };
  const wear = (k, on) => { look.on = look.on.filter(i => i !== k); if (on) look.on.push(k); doll(); mark(); Snd.fx('duck'); changed(); };
  // 手機直拿時畫面轉了 90 度，手指位置要換算回來
  const turned = matchMedia('(orientation:portrait) and (max-width:600px)');
  const at = e => { const r = wheel.getBoundingClientRect(), [px, py] = turned.matches ? [(e.clientY - r.top) / r.height, (r.right - e.clientX) / r.width] : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; return [px * 400 - 200, py * 400 - 200]; };
  let drag = null;
  const pickAt = e => { const [px, py] = at(e), lim = v => Math.max(0, Math.min(1, v)); if (drag === 'hue') { hsv[0] = (Math.atan2(py, px) * 180 / Math.PI + 450) % 360; } else { hsv[1] = lim(px / SQ / 2 + .5); hsv[2] = lim(.5 - py / SQ / 2); } look.col[sel] = hsv2hex(hsv); drawWheel(); paint(sel); doll(); thumb(sel); };
  wheel.onpointerdown = e => { if (busy) return; const [px, py] = at(e), r = Math.hypot(px, py); if (r > R1 + 14) return; e.preventDefault(); Snd.init(); drag = r > R0 - 6 ? 'hue' : 'sv'; try { wheel.setPointerCapture(e.pointerId); } catch {}
    // 白、灰、黑轉色相看不出變化，先給一點顏色
    if (drag === 'hue') { if (hsv[1] < .12) hsv[1] = .45; if (hsv[2] < .25) hsv[2] = .6; } pickAt(e); };
  wheel.onpointermove = e => { if (drag) pickAt(e); };
  wheel.onpointerup = wheel.onpointercancel = () => { if (!drag) return; drag = null; changed(); };
  x.ctl.onclick = e => {
    const b = e.target.closest('button'), d = b?.dataset; if (!b || busy) return;
    if (d.t) { cat = d.t; Snd.fx('tap'); list(); return choose(cat === 'wear' ? look.on.at(-1) || 'tee' : 'hair'); }
    if (d.p) { choose(d.p); return worn(sel) ? Snd.fx('tap') : wear(sel, true); }
    if ('w' in d) return wear(sel, !worn(sel));
    if ('r' in d) { delete look.col[sel]; paint(sel); doll(); thumb(sel); choose(sel); Snd.fx('tap'); return changed(); }
    if (g.part >= 2) { if (mode === 'first') return refuse(D.stay); move('yes'); Snd.fx('ok'); return void x.popup({ title: D.free, lines: [D.freeWin], buttons: [[T.site.again, null, 'main'], [T.site.leave, x.home]] }); }
    if (!fits()) { Snd.fx('bad'); return void x.say(D.miss, 'top:62%', 2200); }
    move('yes'); Snd.fx('ok'); busy = true;
    x.after(700, () => x.popup({ title: t(D.missionLabel, { name: D.missions[g.part] }), lines: [D.win], buttons: [[D.next, () => { busy = false; g.part++; x.save(); label(); }, 'main']] }));
  };
  label(); list(); choose(look.on.at(-1) || 'tee');
};
