// 元彬：打扮。圖層是手繪去背圖，每一層都能用色相盤換顏色，衣服可以疊穿
Games.dress = x => {
  const { T, g, mode } = x, D = T.dress, FW = 546, FH = 1032;
  // 由下往上疊。原色、縮圖範圍 [x, y, 寬, 高]；fix 是不能換色的層（眼白）
  const PARTS = {
    body: ['#fae4d8', [32, 61, 424, 440]], shirt: ['#ffffff', [171, 415, 229, 203], 1], pants: ['#ffffff', [166, 620, 197, 319], 1], gloves: ['#ffffff', [25, 574, 433, 182], 1],
    shoes: ['#ffffff', [122, 935, 250, 78], 1], tank: ['#ffffff', [202, 420, 145, 199], 1], skirt: ['#ffffff', [137, 614, 242, 222], 1], shorts: ['#ffffff', [153, 623, 226, 221], 1],
    tee: ['#ffffff', [177, 431, 219, 304], 1], jacket: ['#ffffff', [62, 411, 396, 300], 1], boots: ['#ffffff', [127, 859, 241, 158], 1],
    hair: ['#575958', [12, 13, 522, 403]], eyewhite: ['#ffffff'], eyes: ['#db798f', [133, 230, 282, 110]], lines: ['#575958', [133, 195, 282, 195]], blush: ['#db798f', [120, 315, 314, 44]],
  };
  const TOP = ['tank', 'tee', 'shirt', 'jacket'], LOW = ['pants', 'shorts', 'skirt'];
  const LIST = [...TOP, ...LOW, 'gloves', 'shoes', 'boots', 'hair', 'eyes', 'blush', 'lines', 'body'], WEAR = LIST.slice(0, 10);
  const cloth = k => !!PARTS[k][2], KEYS = Object.keys(PARTS);
  const hex2hsv = h => { const [r, a, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, a, b), d = M - Math.min(r, a, b); return [d ? 60 * (M === r ? ((a - b) / d + 6) % 6 : M === a ? (b - r) / d + 2 : (r - a) / d + 4) : 0, M ? d / M : 0, M]; };
  const hsv2hex = ([h, s, v]) => '#' + [5, 3, 1].map(n => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
  g.look ||= { on: ['tee', 'pants'], col: { tee: '#ff9cc2', pants: '#6d5a78' } };
  // 第二階段會亂跳，只動複製的一份，不影響玩家原本的搭配
  const look = mode === 'second' ? JSON.parse(JSON.stringify(g.look)) : g.look;
  let sel = 'tee', no = 0;
  const color = k => look.col[k] || PARTS[k][0], worn = k => !cloth(k) || look.on.includes(k);

  x.stage.innerHTML = img('dress_bg', 'cover') + `<i class="rug"></i><div class="doll"><canvas width="${FW}" height="${FH}"></canvas></div><button class="go">${D.go}</button>`;
  const q = s => x.stage.querySelector(s), cv = q('.doll canvas').getContext('2d');
  // 每層先塗好顏色存起來，換色時只重畫那一層
  const src = {}, tint = {};
  const paint = k => { const i = src[k]; if (!i?.complete || !i.naturalWidth) return; const c = (tint[k] ||= Object.assign(document.createElement('canvas'), { width: FW, height: FH })), p = c.getContext('2d'); p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, FW, FH); p.drawImage(i, 0, 0, FW, FH); p.globalCompositeOperation = 'source-in'; p.fillStyle = color(k); p.fillRect(0, 0, FW, FH); };
  const doll = () => { cv.clearRect(0, 0, FW, FH); for (const k of KEYS) if (tint[k] && worn(k)) cv.drawImage(tint[k], 0, 0); };
  const thumb = k => { const c = x.ctl.querySelector(`[data-p=${k}] canvas`); if (!c || !tint[k]) return; const [a, b, w, h] = PARTS[k][1], s = Math.min(c.width / w, c.height / h) * .92, p = c.getContext('2d'); p.clearRect(0, 0, c.width, c.height); for (const l of k === 'eyes' ? ['eyewhite', 'eyes'] : [k]) if (tint[l]) p.drawImage(tint[l], a, b, w, h, (c.width - w * s) / 2, (c.height - h * s) / 2, w * s, h * s); };
  const all = () => { KEYS.forEach(paint); doll(); KEYS.forEach(thumb); };
  for (const k of KEYS) { const i = src[k] = new Image(); i.onload = () => { paint(k); doll(); thumb(k); if (k === 'eyewhite') thumb('eyes'); }; i.src = art('doll_' + k); }
  const move = c => { const e = q('.doll'); e.classList.remove('no', 'yes'); void e.offsetWidth; if (c) e.classList.add(c); };

  x.ctl.innerHTML = `<div class="closet"><div class="parts">${LIST.map(k => `<button data-p="${k}"><canvas width="132" height="132"></canvas></button>`).join('')}</div>
    <div class="dr"><canvas class="wheel" width="400" height="400"></canvas><button data-r>${D.reset}</button></div></div>`;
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
  const mark = () => x.ctl.querySelectorAll('[data-p]').forEach(b => { const k = b.dataset.p; b.classList.toggle('on', k === sel); b.classList.toggle('worn', cloth(k) && worn(k)); });
  const choose = k => { sel = k; hsv = hex2hsv(color(k)); drawWheel(); mark(); };
  const wear = (k, on) => { look.on = look.on.filter(i => i !== k); if (on) look.on.push(k); };
  // 第二階段：不管玩家選什麼，衣服和顏色都換成別的
  const any = a => a[Math.floor(Math.random() * a.length)];
  const jump = asked => {
    const others = LIST.filter(k => k !== asked && k !== 'body'), k = any(WEAR.filter(k => k !== asked)), on = !worn(k);
    if (on || !TOP.concat(LOW).includes(k) || look.on.filter(i => (TOP.includes(k) ? TOP : LOW).includes(i)).length > 1) wear(k, on);
    for (let i = 0; i < 2; i++) { const p = any(others); look.col[p] = hsv2hex([Math.random() * 360, .25 + Math.random() * .6, .45 + Math.random() * .55]); paint(p); thumb(p); }
    choose(any(others)); doll(); Snd.fx('bad');
  };
  const scramble = asked => { jump(asked); x.after(140, () => jump(asked)); x.after(280, () => jump(asked)); };
  // 手機直拿時畫面轉了 90 度，手指位置要換算回來
  const turned = matchMedia('(orientation:portrait) and (max-width:600px)');
  const at = e => { const r = wheel.getBoundingClientRect(), [px, py] = turned.matches ? [(e.clientY - r.top) / r.height, (r.right - e.clientX) / r.width] : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; return [px * 400 - 200, py * 400 - 200]; };
  let drag = null, last = 0;
  const pickAt = e => { if (mode === 'second') { const n = performance.now(); if (n - last > 130) { last = n; jump(sel); } return; } const [px, py] = at(e), lim = v => Math.max(0, Math.min(1, v)); if (drag === 'hue') { hsv[0] = (Math.atan2(py, px) * 180 / Math.PI + 450) % 360; } else { hsv[1] = lim(px / SQ / 2 + .5); hsv[2] = lim(.5 - py / SQ / 2); } look.col[sel] = hsv2hex(hsv); drawWheel(); paint(sel); doll(); thumb(sel); };
  wheel.onpointerdown = e => { const [px, py] = at(e), r = Math.hypot(px, py); if (r > R1 + 14) return; e.preventDefault(); Snd.init(); x.seen(); drag = r > R0 - 6 ? 'hue' : 'sv'; try { wheel.setPointerCapture(e.pointerId); } catch {}
    // 白、灰、黑轉色相看不出變化，先給一點顏色
    if (drag === 'hue') { if (hsv[1] < .12) hsv[1] = .45; if (hsv[2] < .25) hsv[2] = .6; } pickAt(e); };
  wheel.onpointermove = e => { if (drag) pickAt(e); };
  wheel.onpointerup = wheel.onpointercancel = () => { if (!drag) return; drag = null; x.save(); };
  // 點一下穿上並選來調色，再點一次脫下
  x.ctl.onclick = e => {
    const b = e.target.closest('button'), k = b?.dataset.p; if (!b) return;
    if (mode === 'second') return scramble(k || sel);
    if (k) { if (cloth(k) && (k === sel || !worn(k))) { wear(k, !worn(k)); doll(); } choose(k); }
    else { delete look.col[sel]; paint(sel); doll(); thumb(sel); choose(sel); }
    Snd.fx('duck'); x.save();
  };
  q('.go').onclick = () => {
    if (mode === 'second') { move('no'); Snd.fx('bad'); return x.say(D.self, 'top:58%', 2200); }
    // 第一階段出不了門，離開後就維修
    if (mode === 'first') { no++; move('no'); Snd.fx('bad'); if (no === 3) x.hint(); return x.say(D.stay[(no - 1) % D.stay.length], 'top:58%', 1900); }
    move('yes'); Snd.fx('ok'); x.popup({ title: T.games.dress, lines: [D.freeWin], buttons: [[T.site.again, null, 'main'], [T.site.leave, x.home]] });
  };
  x.onLeave = () => { if (mode === 'first' && no) { g.broken = true; g.glitch = 1; x.save(); } };
  choose(look.on.at(-1) || 'tee');
};
