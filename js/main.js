// 首頁、劇情進度、共用工具。六款遊戲在 js/games/。
const Games = {};
// 首頁滑到頂／底就停住，不讓 iPhone 整頁回彈（遊戲畫面不處理，避免影響操作）
// 手機直拿時畫面用 CSS 轉了 90 度，手指的左右就是畫面的上下
{
  let y0 = 0;
  const turned = matchMedia('(orientation:portrait) and (max-width:600px)'), pos = e => turned.matches ? -e.touches[0].clientX : e.touches[0].clientY;
  addEventListener('touchstart', e => { y0 = pos(e); }, { passive: true });
  addEventListener('touchmove', e => {
    if (!e.cancelable || e.touches.length > 1 || document.querySelector('#app').dataset.g) return;
    const d = pos(e) - y0;
    if (Math.abs(d) < 4) return;
    let n = e.target;
    while (n && n.nodeType === 1) {
      if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)
        && (d > 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1)) return;
      n = n.parentNode;
    }
    e.preventDefault();
  }, { passive: false });
}
const Main = (() => {
  const T = window.T, IDS = ['runner', 'date', 'cook', 'dress', 'pet', 'beat'], OPEN = location.hostname.endsWith('github.io'), KEY = OPEN ? 'p6-save-9' : 'p6-save-8'; // 進度的名稱：前面是公開網址，後面是試玩頁；改了就會從頭開始
  try { localStorage.removeItem('p6-save'); ['p6-save-2', 'p6-save-3', 'p6-save-4', 'p6-save-5', 'p6-save-6', 'p6-save-7'].forEach(k => localStorage.removeItem(k)); } catch {} // 刪掉舊進度
  const app = document.getElementById('app');
  const fresh = loop => ({
    v: 1, loop: !!loop, thanks: false,
    // first：初次異常階段　fix：六款全部維修中　second：第二階段　admin：開放修改權限
    phase: 'first', read: false, no: 0, vis: {}, // vis：點過的連結（紫色），維修完成後清空
    last: null, secs: 0,
    // plays 遊玩次數　glitch 遇過幾次初次異常　broken 維修中　seen 看過第二階段
    g: Object.fromEntries(IDS.map(i => [i, { plays: 0, glitch: 0, broken: false, seen: false, top: 0 }])),
  });
  let S = fresh();
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.v === 1) S = { vis: {}, ...o }; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const t = (s, v = {}) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
  const red = s => `<span class="redt">${s}</span>`; // 異常文字
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let cur = null;
  setInterval(() => { if (!document.hidden) { S.secs += 5; if (S.secs % 30 === 0) save(); } }, 5000);

  // 彈出方塊；按鈕是 [文字, 動作, 樣式]
  const popup = ({ title, lines = [], small, buttons }) => {
    const v = document.createElement('div'); v.className = 'veil';
    v.innerHTML = `<div class="win" role="dialog"><header class="cap">${title || ''}</header><div class="in${lines.length < 3 ? ' mid' : ''}">${lines.map(x => `<p>${x}</p>`).join('')}${small ? `<small>${small}</small>` : ''}<div class="bs">${buttons.map((b, i) => `<button data-i="${i}" class="${b[2] || ''}">${b[0]}</button>`).join('')}</div></div></div>`;
    v.onclick = e => { const b = e.target.closest('button'); if (!b) return; Snd.init(); Snd.fx('tap'); v.remove(); buttons[b.dataset.i][1]?.(); };
    app.append(v); return v;
  };

  const introLines = () => S.loop ? T.intro.again : T.intro.lines, introWarn = () => S.loop ? '' : T.intro.warn;
  // 遊玩說明直接跳在首頁上面
  const intro = () => {
    home();
    popup({ title: T.intro.title, lines: introLines(), small: introWarn(), buttons: [[T.intro.start, null, 'main']] });
  };

  // 公告：每一則都是連結 { x 文字, lines 點開的內文（沒有就是 x）, go 點了之後, id }
  const news = () => {
    const H = T.home, plain = a => a.map(x => ({ x }));
    // 「網站火熱開放中！」一直都在，點開是遊玩說明的內文（沒有淺色小字的提醒）；只有全部維修中的時候沒有
    const hot = H.news.map(x => ({ x, lines: introLines() }));
    const odd = !S.loop && (S.phase === 'second' || S.phase === 'admin');
    const recs = IDS.map(i => { const [x, s] = H.recs[i], o = odd && S.g[i].seen; return { x: t(x, { name: T.games[i] }), key: o ? 'odd_' + i : '', lines: [o ? red(H.recsOdd[i]) : s] }; }); // 每款遊戲的推薦，排在最後面
    if (S.thanks) return [...hot, ...H.thanksNews.map(x => ({ x, title: H.board, lines: [x.replace(H.thanksRed, red)] })), /* 紅字點開才看得到 */ ...recs];
    if (S.loop) return [...hot, ...plain(H.normal), ...recs];
    if (S.phase === 'fix') return [{ x: S.read ? H.adminRead : H.adminUnread, key: 'notice', id: 'notice', go: notice }, ...plain([H.noGames])];
    if (S.phase === 'second') return [...hot, ...plain(H.fixed), ...recs];
    if (S.phase === 'admin') return [...hot, ...plain(H.alert), ...recs];
    return [...hot, ...recs]; // 個別遊戲維修不另外公告，六款都維修中才有
  };

  function home() {
    cur?.kill(); cur = null; delete app.dataset.g;
    let arrived = false;
    if (!S.loop) {
      if (S.phase === 'first' && IDS.every(i => S.g[i].broken)) { S.phase = 'fix'; S.read = false; arrived = true; }
      if (S.phase === 'second' && IDS.every(i => S.g[i].seen)) S.phase = 'admin';
    }
    save();
    const H = T.home, admin = S.phase === 'admin', list = news(), key = n => n.key || n.x;
    app.innerHTML = `<div class="home">
      <div class="head">${window.ASSET_FILES?.logo ? `<img src="${ASSET_FILES.logo}" alt="${T.site.logo}">` : T.site.logo}<div class="nav">${[['snd', Snd.on ? T.site.soundOn : T.site.soundOff], ...(admin ? [['adm', H.adminLink]] : [])].map(([id, x]) => `<button id="${id}"><span>${x}</span></button>`).join('<i>｜</i>')}</div></div>
      <div class="grid">${IDS.map(i => { const g = S.g[i], fix = !S.loop && (S.phase === 'first' || S.phase === 'fix') && g.broken;
        return `<button class="card game${S.vis[i] ? ' vis' : ''}" data-g="${i}"><span class="cap">${T.types[i]}</span><span class="pic${fix ? ' dim' : ''}">${img('thumb_' + i)}</span><b>${fix ? H.fixing : T.games[i]}</b></button>`; }).join('')}</div>
      <div class="side"><div class="card ban">${img(S.thanks ? 'banner_thanks' : 'banner_people')}</div>${S.thanks ? `<div class="wel">${H.thanks}</div>` : S.loop ? `<div class="wel">${H.welcome}</div>` : ''}<div class="card box"><h2 class="cap">${H.board}</h2><div class="ls">${list.map((n, i) => `<button class="lk${S.vis[key(n)] ? ' vis' : ''}" data-n="${i}"${n.id ? ` id="${n.id}"` : ''}><span>${n.x}</span></button>`).join('')}</div></div></div>
      <div class="foot"><span>${T.site.footer}</span></div>
    </div>`;
    const q = s => app.querySelector(s);
    q('#snd').onclick = () => { q('#snd span').textContent = Snd.toggle() ? T.site.soundOn : T.site.soundOff; };
    q('.box').onclick = e => { const b = e.target.closest('.lk'); if (!b) return; const n = list[b.dataset.n]; S.vis[key(n)] = 1; save(); b.classList.add('vis'); Snd.init(); Snd.fx('tap'); n.go ? n.go() : popup({ title: n.title || (n.lines ? n.x : H.board), lines: n.lines || [n.x], buttons: [[T.site.ok]] }); };
    if (q('#notice')) { if (arrived) { const b = q('#notice'); setTimeout(() => { if (b.isConnected) { b.style.display = ''; Snd.fx('coin'); } }, 3500); b.style.display = 'none'; } }
    if (q('#adm')) q('#adm').onclick = Admin;
    q('.grid').onclick = e => { const b = e.target.closest('.game'); if (b) enter(b.dataset.g); };
    Snd.pace(slow()); Snd.music('bgm');
    if (location.hash === '#test') testMenu();
  }

  // 維修後到按下 SAVE 之前，背景音樂慢 3%
  const slow = () => !S.loop && (S.phase === 'second' || S.phase === 'admin') ? .97 : 1;
  const repairBox = i => popup({ title: T.repair.title, lines: [t(T.repair.body, { name: T.games[i] })], buttons: [[T.site.ok]] });
  const notice = () => { const no = S.no || 0; S.read = true; save(); popup({ title: T.notice.title, lines: [...T.notice.lines.slice(0, -1), ...Array.from({ length: no }, (_, i) => red(t(T.notice.refused, { n: i + 1 }))), T.notice.lines.at(-1)], buttons: [[T.notice.yes, repairAll, 'main'], ...(no < 2 ? [[T.notice.no, () => { S.no = no + 1; home(); }]] : [])] }); };
  // 進行維修：音樂停住一秒，這一秒內六款一個接一個從維修中變回正常
  const repairAll = () => {
    S.phase = 'second'; S.vis = {}; save(); Snd.pace(slow()); Snd.stall(1);
    const wall = document.createElement('div'); wall.style.cssText = 'position:absolute;inset:0;z-index:40'; app.append(wall); // 這一秒內不能點
    IDS.forEach((i, n) => setTimeout(() => { const e = app.querySelector(`.game[data-g=${i}]`); if (!e) return; e.classList.remove('vis'); e.querySelector('.pic').classList.remove('dim'); e.querySelector('b').textContent = T.games[i]; }, 150 + n * 150));
    setTimeout(() => { home(); popup({ title: T.repair.doneTitle, lines: [T.repair.doneBody], buttons: [[T.repair.doneOk, null, 'main']] }); Snd.fx('ok'); }, 1000);
  };
  const enter = i => {
    Snd.init(); Snd.fx('tap');
    if (!S.loop && (S.phase === 'first' || S.phase === 'fix') && S.g[i].broken) return repairBox(i);
    open(i);
  };

  function open(id) {
    cur?.kill(); app.dataset.g = id;
    app.innerHTML = `<button class="bk">${T.site.back}</button><div class="stage"></div><div class="ctl"></div>`;
    const q = s => app.querySelector(s), offs = [], g = S.g[id];
    let alive = true;
    const x = cur = {
      id, g, T, t, pick, save, stage: q('.stage'), ctl: q('.ctl'), prev: S.last,
      mode: S.loop ? 'normal' : S.phase === 'first' ? 'first' : 'second',
      get W() { return this.stage.clientWidth; }, get H() { return this.stage.clientHeight; },
      add(html, to) { const d = document.createElement('div'); d.innerHTML = html.trim(); const e = d.firstChild; (to || this.stage).append(e); return e; },
      after(ms, f) { const h = setTimeout(() => alive && f(), ms); offs.push(() => clearTimeout(h)); return () => clearTimeout(h); },
      frame(f) { let last = performance.now(), run = true; const go = n => { if (!alive || !run) return; const d = Math.min(.05, (n - last) / 1000); last = n; if (f(d) === false) run = false; else requestAnimationFrame(go); }; requestAnimationFrame(go); const stop = () => { run = false; }; offs.push(stop); return stop; },
      press(e, f) { e.addEventListener('pointerdown', v => { v.preventDefault(); Snd.init(); f(v); }); e.addEventListener('click', v => { if (v.detail === 0) f(v); }); },
      say(txt, css = 'top:12%', ms = 1600) { this.stage.querySelectorAll('.say').forEach(s => s.dataset.c === css && s.remove()); const e = this.add(`<div class="say mid" style="${css}">${txt}</div>`); e.dataset.c = css; if (ms) this.after(ms, () => e.remove()); return e; },
      popup(o) { if (alive) return popup(o); },
      seen() { if (!g.seen && S.phase === 'second') { g.seen = true; save(); } },
      // 初次異常第一次遇到：記錄。第二次：強制退出並維修
      glitch() { g.glitch++; save(); },
      broke() { g.broken = true; if (!g.glitch) g.glitch = 1; save(); Snd.fx('off'); home(); if (S.phase !== 'fix') repairBox(id); },
      most() { return IDS.filter(i => i !== id).sort((a, b) => S.g[b].plays - S.g[a].plays)[0]; },
      leave() { x.onLeave?.(); home(); }, home,
      kill() { alive = false; offs.forEach(f => f()); },
    };
    q('.bk').onclick = () => { Snd.fx('tap'); x.leave(); };
    // 第二階段：按過任何一次遊戲按鈕就算玩過（BACK 不算）
    const touch = e => { if (e.type === 'keydown' ? ['ArrowUp', 'ArrowDown', ' ', '1', '2', '3', '4'].includes(e.key) : e.target.closest('.ctl button,.stage button:not(.start),.lane')) x.seen(); };
    for (const ev of ['pointerdown', 'click', 'keydown']) { addEventListener(ev, touch, true); offs.push(() => removeEventListener(ev, touch, true)); }
    // 轉動手機後畫面大小改變，需要重新排的遊戲自己處理
    let w0 = 0, h0 = 0, rt; const size = () => { clearTimeout(rt); rt = setTimeout(() => { if (!alive) return; if (Math.abs(x.W - w0) > 20 || Math.abs(x.H - h0) > 20) { w0 = x.W; h0 = x.H; x.resize?.(); } }, 250); };
    addEventListener('resize', size); offs.push(() => removeEventListener('resize', size));
    if (S.last !== id) S.last2 = S.last;
    S.last = id; S.vis[id] = 1; g.plays++; save();
    Snd.music(id === 'beat' ? null : 'bgm');
    Games[id](x); w0 = x.W; h0 = x.H;
  }

  function Admin() {
    let n = 0; const done = [];
    Snd.stop();
    const F = T.admin.fields;
    const draw = (changed = 0) => {
      const id = IDS[n], fin = n >= IDS.length;
      app.innerHTML = `<div class="adm"><div class="aw">${fin ? '' : `<header><span>${T.admin.title}</span><button id="x">×</button></header>`}<div class="ap${fin ? '' : ' two'}">
      ${fin ? '' : `<div class="av${changed >= 4 ? ' off' : ''}">${img(`avatar_${id}_${changed >= 4 ? 'smile' : 'stare'}`)}</div><div class="mb">${t(T.admin.member, { name: T.names[id] })}</div><p class="lw">${changed ? '' : T.admin.last[id]}</p><div class="fs">${F.map((f, i) => { const on = i < 3 ? changed <= i : changed > 3; return `<div class="f"><span>${f}</span><i class="${on ? '' : 'x'}">${on ? T.admin.on : T.admin.off}</i></div>`; }).join('')}</div>`}
      <div class="lf">${t(T.admin.left, { n: IDS.length - n - (changed >= 4 ? 1 : 0) })}</div>
      <button class="go">${fin ? T.admin.save : changed >= 4 ? T.admin.nextOne : t(T.admin.apply, { name: T.names[id] })}</button></div></div></div>`;
      if (!fin) app.querySelector('#x').onclick = () => popup({ lines: [T.admin.unsaved], buttons: [[T.admin.stay]] });
      const go = app.querySelector('.go');
      go.disabled = changed > 0 && changed < 4;
      go.onclick = () => { Snd.init(); if (fin) return commit(); if (changed >= 4) { n++; draw(); } else { [1, 2, 3, 4].forEach(c => setTimeout(() => { Snd.fx('off'); draw(c); }, c * 420 - 400)); } };
    };
    const commit = () => {
      const secs = S.secs; S = fresh(true); S.secs = secs; S.thanks = true; save();
      const go = app.querySelector('.go'); go.disabled = true; go.textContent = T.admin.saving;
      // 存好之後一行一行出現，全程沒有聲音，最後才出現 BACK；回到首頁音樂才響起
      setTimeout(() => {
        const a = app.querySelector('.ap'); a.innerHTML = T.admin.done.map(x => `<div style="visibility:hidden">${x}</div>`).join('') + `<button class="go" style="visibility:hidden">${T.admin.home}</button>`;
        a.querySelector('.go').onclick = home; [...a.children].forEach((e, i, all) => setTimeout(() => { e.style.visibility = ''; }, i * 1000 + (i === all.length - 1 ? 500 : 0)));
      }, 2500);
    };
    draw();
  }

  // 網址加上 #test 才會出現，方便直接跳到任何階段
  function testMenu() {
    const set = f => () => { S = fresh(); f(S); if (S.phase === 'first') IDS.forEach(i => { if (S.g[i].plays) S.vis[i] = 1; }); save(); home(); };
    const all = (s, o) => IDS.forEach(i => Object.assign(s.g[i], { plays: 2, glitch: 2, ...o }));
    const L = [['重置為第一次玩', () => {}], ['六款都遇過一次異常', s => all(s, { glitch: 1 })], ['只差成燦就全部維修', s => { all(s, { broken: true }); Object.assign(s.g.cook, { broken: false, glitch: 1, level: 5 }); }], ['全部維修中', s => all(s, { broken: true })], ['第二階段', s => { all(s, { broken: true }); s.phase = 'second'; }], ['開放管理員', s => { all(s, { broken: true, seen: true }); s.phase = 'admin'; }], ['二周目', s => { s.loop = true; }]];
    const d = document.createElement('details'); d.className = 'test'; d.innerHTML = `<summary>測試</summary><div>${L.map((l, i) => `<button data-i="${i}">${l[0]}</button>`).join('')}</div>`;
    d.onclick = e => { const b = e.target.closest('button'); if (b) set(L[b.dataset.i][1])(); }; app.append(d);
  }

  return { boot() { if (S.thanks) { S.thanks = false; save(); } intro(); addEventListener('hashchange', () => { if (!cur) home(); }); }, get S() { return S; } };
})();
