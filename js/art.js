// 暫用美術：全部用程式畫成 SVG。之後換成自己的圖，只要在 assets/manifest.js 填上檔名。
(() => {
  // 兩套畫風：首頁與管理員用原本的粗線；遊戲裡用糖果色掌機風（soft）
  const HOME = /^(icon|banner|fix|mascot|avatar)/;
  let K = '#6a3434', soft = true;
  const SK = '#ffe3cf';
  const svg = (w, h, b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`;
  const st = (w = 4) => `stroke="${K}" stroke-width="${soft ? w * .8 : w}" stroke-linecap="round" stroke-linejoin="round"`;
  const P = (d, f, w) => `<path d="${d}" fill="${f}" ${st(w)}/>`;
  const C = (x, y, r, f, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${w === 0 ? '' : st(w)}/>`;
  const E = (x, y, a, b, f, w) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${w === 0 ? '' : st(w)}/>`;
  const R = (x, y, w, h, r, f, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s === 0 ? '' : st(s)}/>`;
  const L = (d, w = 4, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const star5 = (x, y, r) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r * .46 : r, a = Math.PI * i / 5; return (x + q * Math.sin(a)).toFixed(1) + ' ' + (y - q * Math.cos(a)).toFixed(1); }).join('L')}Z"/>`;
  const beads = (x, y, r, b) => { const n = Math.round(2 * Math.PI * r / (b * 2.3)); return `<g fill="none" stroke="#fff" stroke-width="${b * .55}" opacity=".85">${many(n, i => { const a = 2 * Math.PI * i / n; return `<circle cx="${(x + r * Math.cos(a)).toFixed(1)}" cy="${(y + r * Math.sin(a)).toFixed(1)}" r="${b * .7}"/>`; })}</g>`; };
  const M = {
    runner: { hair: '#7a4a30', shirt: '#ff8b1f', pants: '#3f5bd6', bang: 'M48 74Q50 22 102 22Q152 24 152 76Q140 52 118 56Q96 62 78 50Q62 56 48 74Z', bg: '#ffd27a' },
    date: { hair: '#2d2433', shirt: '#7db4ff', pants: '#4a4458', bang: 'M48 80Q44 22 100 20Q156 22 152 80Q146 62 128 52Q112 60 92 58Q66 58 48 80Z', bg: '#ffc2dc' },
    cook: { hair: '#4b3427', shirt: '#ffffff', pants: '#5a4a42', bang: 'M48 76Q48 20 100 22Q154 22 152 76Q136 60 124 44Q100 62 72 54Q56 60 48 76Z', bg: '#ffe45c' },
    dress: { hair: '#39283f', shirt: '#d8c6ff', pants: '#2f2a3a', bang: 'M44 108Q40 20 100 20Q160 20 156 108Q146 90 148 66Q124 60 112 42Q98 64 56 66Q56 92 44 108Z', bg: '#d8c6ff' },
    pet: { hair: '#8a5a36', shirt: '#ffe45c', pants: '#6d8fe0', bang: 'M48 78Q46 24 100 22Q154 24 152 78Q142 64 134 54Q120 66 106 54Q92 68 78 54Q62 64 48 78Z', bg: '#a9ecc4' },
    beat: { hair: '#24304f', shirt: '#53c7a4', pants: '#39324a', bang: 'M48 76Q48 20 102 20Q154 24 152 74Q132 50 104 50Q74 50 48 76Z', bg: '#a8dcff' },
  };
  const eye = { l: 80, r: 120, y: 88 };
  const face = f => {
    const { l, r, y } = eye, blush = soft ? E(65, 105, 10, 6, '#ff9db4', 0) + E(135, 105, 10, 6, '#ff9db4', 0) + L('M61 107l3-5M67 107l3-5M130 107l3-5M136 107l3-5', 1.6, '#fff') : E(66, 104, 8, 5, '#ffa9b8', 0) + E(134, 104, 8, 5, '#ffa9b8', 0);
    const big = (x, s) => E(x, y, 9 * s, 12 * s, '#4a2626', 0) + E(x, y + 5 * s, 6.4 * s, 5.6 * s, '#c47a45', 0) + C(x - 3, y - 4.5 * s, 3.4 * s, '#fff', 0) + C(x + 3.4, y + 5 * s, 1.7, '#fff', 0) + L(`M${x - 11 * s} ${y - 5 * s}Q${x} ${y - 17 * s} ${x + 11 * s} ${y - 5 * s}`, 2.6, '#4a2626');
    const dot = (dx = 0, s = 6) => soft ? big(l + dx, s / 6) + big(r + dx, s / 6) + (f === 'odd' ? '' : blush) : E(l + dx, y, s, s + 2, K, 0) + E(r + dx, y, s, s + 2, K, 0) + C(l + dx + 2, y - 3, 2, '#fff', 0) + C(r + dx + 2, y - 3, 2, '#fff', 0);
    const arc = `M${l - 8} ${y + 2}Q${l} ${y - 9} ${l + 8} ${y + 2}M${r - 8} ${y + 2}Q${r} ${y - 9} ${r + 8} ${y + 2}`;
    const m = {
      normal: dot() + L('M93 108Q100 114 107 108'), smile: dot() + L('M88 106Q100 120 112 106') + blush,
      happy: L(arc) + P('M88 104Q100 124 112 104Z', '#ff7d92', 3) + blush,
      flat: dot() + L('M92 110H108'), stare: C(l, y, 10, '#fff', 3) + C(r, y, 10, '#fff', 3) + C(l, y, 4, K, 0) + C(r, y, 4, K, 0) + L('M93 112H107'),
      hurt: L(`M${l - 8} ${y - 7}L${l + 6} ${y}L${l - 8} ${y + 7}M${r + 8} ${y - 7}L${r - 6} ${y}L${r + 8} ${y + 7}`) + E(100, 111, 8, 6, '#ff7d92', 3) + P('M140 74q8 12 0 16q-8-4 0-16', '#8fd4ff', 2),
      angry: dot() + L(`M${l - 10} ${y - 18}L${l + 8} ${y - 11}M${r + 10} ${y - 18}L${r - 8} ${y - 11}`) + L('M90 114Q100 104 110 114'),
      sad: dot() + L(`M${l - 9} ${y - 11}L${l + 7} ${y - 17}M${r + 9} ${y - 11}L${r - 7} ${y - 17}`, 3) + L('M91 114Q100 106 109 114'),
      shy: L(`M${l - 8} ${y}Q${l} ${y + 8} ${l + 8} ${y}M${r - 8} ${y}Q${r} ${y + 8} ${r + 8} ${y}`) + L('M94 109Q100 113 106 109') + blush + blush,
      wow: dot(0, 7) + E(100, 111, 6, 8, '#ff7d92', 3), odd: dot(7) + L('M90 111Q96 105 101 111T112 110'),
      side: dot(8) + L('M100 110Q106 113 111 109'), proud: L(`M${l - 8} ${y}H${l + 8}M${r - 8} ${y}H${r + 8}`) + L(`M${r - 9} ${y - 14}Q${r} ${y - 21} ${r + 9} ${y - 14}`, 3) + L('M90 108Q104 118 113 105') + blush,
      made: L(arc) + L('M84 105Q100 121 116 105') + blush, sleep: L(`M${l - 8} ${y}H${l + 8}M${r - 8} ${y}H${r + 8}`) + L('M96 110H104'), none: '',
    };
    return m[f] ?? m.normal;
  };
  const shine = () => soft ? `<g opacity=".42">${L('M62 50Q72 36 92 33M102 32L108 32', 6, '#fff')}</g>` : '';
  const head = (m, f) => C(48, 90, 9, SK) + C(152, 90, 9, SK) + P('M48 82Q48 34 100 34Q152 34 152 82Q152 132 100 132Q48 132 48 82Z', SK) + face(f) + P(M[m].bang, M[m].hair) + shine();
  const back = m => `<path d="M42 92Q36 18 100 16Q164 18 158 92Q156 122 134 124H66Q44 122 42 92Z" fill="${M[m].hair}" ${st()}/>`;
  const limb = (x, y, X, Y, c, w = 15) => `<path d="M${x} ${y}L${X} ${Y}" stroke="${K}" stroke-width="${w + 7}" stroke-linecap="round"/><path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const poses = { stand: [66, 186, 134, 186, 86, 226, 114, 226], run1: [56, 158, 144, 176, 62, 216, 142, 222], run2: [62, 172, 140, 168, 76, 226, 122, 214], run3: [72, 182, 128, 160, 100, 228, 98, 210], run4: [144, 160, 58, 176, 142, 216, 62, 222], run5: [138, 172, 62, 168, 122, 226, 76, 212], run6: [128, 182, 74, 162, 100, 228, 104, 208], jump: [46, 134, 154, 134, 72, 208, 128, 208], cheer: [44, 128, 156, 128, 86, 226, 114, 226], work1: [70, 188, 146, 164, 86, 226, 114, 226], work2: [58, 166, 132, 188, 86, 226, 114, 226], hold: [82, 186, 118, 186, 86, 226, 114, 226], hurt: [44, 160, 158, 150, 70, 222, 132, 224] };
  const chibi = (m, pose = 'stand', f = 'normal', o = {}) => {
    const p = poses[pose], c = M[m];
    const body = limb(90, 192, p[4], p[5], c.pants) + limb(110, 192, p[6], p[7], c.pants) + P('M72 140Q100 128 128 140L134 198Q100 208 66 198Z', c.shirt) + (m === 'cook' ? P('M80 158H120L124 200Q100 206 76 200Z', '#ff9a5a', 3) : '') + limb(76, 152, p[0], p[1], c.shirt, 13) + limb(124, 152, p[2], p[3], c.shirt, 13) + C(p[0], p[1], 7, SK, 3) + C(p[2], p[3], 7, SK, 3);
    const hat = m === 'cook' ? P('M66 40Q48 14 76 12Q100 -8 124 12Q152 14 134 40Z', '#fff') : '';
    const g = body + back(m).replace('fill=', 'opacity="1" fill=') + head(m, f) + hat + (o.extra || '');
    const inner = o.behind ? body + back(m) + P(M[m].bang.replace(/^.*/, 'M46 88Q40 18 100 18Q160 18 154 88Q152 130 100 132Q48 130 46 88Z'), c.hair) : g;
    return svg(200, 240, `<g transform="${o.t || ''}">${inner}</g>`);
  };
  const avatar = (m, f, bg = 1) => svg(180, 180, (bg ? R(3, 3, 174, 174, 22, M[m].bg) : '') + `<g transform="translate(-10 18)">${back(m)}${P('M58 150Q100 118 142 150V170H58Z', M[m].shirt)}${head(m, f)}</g>`);
  // 半身：300 x 400，各圖層同一畫布
  const grad = (id, a, b) => `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const full = (w, h, a, b, x) => svg(w, h, grad('g', a, b) + `<rect width="${w}" height="${h}" fill="url(#g)"/>` + x);
  const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40Q-24 40-20 20Q-10 2 12 10Q24-14 50-4Q76-12 80 14Q104 14 98 40Z" fill="#fff"/></g>`;
  const star = (x, y, r, f) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0-10L3-3L10-3L4 2L6 9L0 5L-6 9L-4 2L-10-3L-3-3Z" fill="${f}" ${st(2)}/>`;
  const row = f => Object.keys(M).map((m, i) => `<g transform="translate(${8 + i * 75} ${i % 2 ? 40 : 52}) scale(.44)">${chibi(m, i % 2 ? 'cheer' : 'stand', f === 'made' ? 'made' : i % 3 ? 'happy' : 'smile').replace(/<\/?svg[^>]*>/g, '')}</g>`).join('');
  const small = b => svg(100, 100, b);
  const hrt = (x, y, r, f) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 9Q-13 0-9-6Q-4-11 0-4Q4-11 9-6Q13 0 0 9Z" fill="${f}"/>`;
  const check = (x, y, w, h, n, a, b) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${a}"/>` + many(Math.ceil(w / n) * Math.ceil(h / n), i => { const q = Math.ceil(w / n), X = i % q, Y = Math.floor(i / q); return (X + Y) % 2 ? `<rect x="${x + X * n}" y="${y + Y * n}" width="${n}" height="${Math.min(n, h - Y * n)}" fill="${b}"/>` : ''; });
  const icons = { board: P('M20 40L62 22V74L20 58Z', '#ff8b1f') + L('M72 36Q82 48 72 62'), rank: R(16, 52, 20, 32, 3, '#bdeaff') + R(40, 28, 20, 56, 3, '#ffe45c') + R(64, 42, 20, 42, 3, '#ffc2dc'), heart: P('M50 84Q8 54 20 30Q36 14 50 34Q64 14 80 30Q92 54 50 84Z', '#ff5d8f'), star: star(50, 52, 38, '#ffe45c') };
  const G = {
    tile: () => svg(80, 80, `<rect width="80" height="80" fill="#cfeeff"/>` + star(20, 20, 7, '#fff') + star(60, 60, 7, '#ffe9a0') + C(60, 20, 4, '#ffc2dc', 0) + C(20, 60, 4, '#fff', 0)),
    banner_bg: () => full(480, 180, '#6fcaff', '#d8f5ff', cloud(20, 24, .8) + cloud(350, 16, .9) + `<path d="M0 140Q120 92 250 130T480 118V180H0Z" fill="#a9e37c"/><path d="M0 160Q160 130 480 156V180H0Z" fill="#7fce5c"/>` + star(180, 26, 9, '#ffe45c') + star(310, 40, 7, '#ffc2dc')),
    banner_people: () => svg(480, 180, `<g transform="translate(0 18)">${row()}</g>`),
    banner_thanks: () => svg(480, 180, `<g transform="translate(0 18)">${row('made')}</g>`),
    // 跑酷
    // 跑酷：天空藍菱格漸層、珠鍊圓圈、白星星與閃光；障礙物深藍配白邊，才看得清楚
    runner_bg_1: () => svg(800, 600, `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#e9f7ff"/><stop offset=".35" stop-color="#b9e3fd"/><stop offset=".7" stop-color="#6cc3f8"/><stop offset="1" stop-color="#3aa5ef"/></linearGradient><pattern id="d" width="50" height="75" patternUnits="userSpaceOnUse"><path d="M25 0L50 37.500L25 75L0 37.500Z" fill="#fff" opacity=".2"/></pattern></defs><path fill="url(#g)" d="M0 0h800v600H0z"/><path fill="url(#d)" d="M0 0h800v600H0z"/>`),
    runner_bg_2: () => svg(800, 600, beads(170, 60, 150, 6) + beads(470, 20, 200, 9) + beads(330, 330, 130, 5) + beads(660, 300, 110, 5)),
    runner_bg_3: () => svg(800, 600, `<g fill="#fff" opacity=".85">${[[60, 90, 14], [150, 210, 34], [270, 120, 14], [390, 260, 18], [520, 150, 30], [640, 80, 14], [730, 250, 24], [90, 380, 22], [300, 400, 13], [590, 370, 17]].map(([a, b, r]) => star5(a, b, r)).join('')}${[[215, 165, 24], [450, 90, 20], [585, 250, 28], [30, 290, 22], [700, 390, 24], [420, 390, 18]].map(([a, b, r]) => `<path transform="translate(${a} ${b}) rotate(28)" d="M0 ${-r}Q1.500-1.500 ${r * .7} 0Q1.500 1.500 0 ${r}Q-1.500 1.500 ${-r * .7} 0Q-1.500-1.500 0 ${-r}Z"/>`).join('')}</g>`),
    runner_floor: () => svg(200, 120, `<path fill="#2a8fe0" d="M0 0h200v120H0z"/>` + many(8, i => `<path d="M${i * 25 + 12.5} 14L${i * 25 + 25} 40L${i * 25 + 12.5} 66L${i * 25} 40ZM${i * 25 + 12.5} 66L${i * 25 + 25} 92L${i * 25 + 12.5} 118L${i * 25} 92Z" fill="#4aaaf0"/>`) + `<path fill="#fff" d="M0 0h200v5H0z"/>` + many(20, i => `<circle cx="${i * 10 + 5}" cy="10" r="3" fill="none" stroke="#fff" stroke-width="2"/>`)),
    runner_ob_1: () => small(`<rect x="8" y="10" width="84" height="87" rx="12" fill="#1d6fc4" stroke="#fff" stroke-width="6"/><g fill="#fff">${star5(50, 55, 27)}</g>`), runner_ob_2: () => small(`<path d="M50 9L94 96H6Z" fill="#1d6fc4" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M50 42V66M50 80V81" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`),
    runner_ob_3: () => svg(120, 200, many(12, i => `<circle cx="34" cy="${i * 10 + 4}" r="3.600" fill="none" stroke="#1d6fc4" stroke-width="3"/><circle cx="86" cy="${i * 10 + 4}" r="3.600" fill="none" stroke="#1d6fc4" stroke-width="3"/>`) + `<rect x="6" y="118" width="108" height="76" rx="12" fill="#1d6fc4" stroke="#fff" stroke-width="6"/><path d="M36 144L60 168L84 144" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`),
    runner_item_1: () => small('<circle cx="50" cy="50" r="28" fill="none" stroke="#1d6fc4" stroke-width="26"/><circle cx="50" cy="50" r="28" fill="none" stroke="#fff" stroke-width="16"/>'), runner_item_2: () => small('<path d="M50 88Q8 58 22 32Q38 14 50 36Q62 14 78 32Q92 58 50 88Z" fill="#fff" stroke="#1d6fc4" stroke-width="6"/>'), runner_item_3: () => small(`<g fill="#fff6b0" stroke="#1d6fc4" stroke-width="6" stroke-linejoin="round">${star5(50, 53, 42)}</g>`),
    // 對話
    // 餐廳
    // 打扮
  };
  for (const m in M) for (const f of ['normal', 'stare', 'smile']) G[`avatar_${m}_${f}`] = () => avatar(m, f === 'smile' ? 'made' : f);
  // 寵物的心情愛心：無黑框，亮面粉色；空的是淡粉色
  const love = b => small(`<defs><linearGradient id="h" x2="0" y2="1"><stop stop-color="#ffb3cf"/><stop offset=".5" stop-color="#f26a9c"/><stop offset="1" stop-color="#e84f88"/></linearGradient></defs><path d="M50 90C18 66 6 50 6 32C6 17 17 8 29 8C39 8 46 13 50 21C54 13 61 8 71 8C83 8 94 17 94 32C94 50 82 66 50 90Z" ${b}`);
  G.pet_heart = () => love(`fill="url(#h)"/><path d="M16 34C15 24 21 17 30 17" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M76 16l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/>`);
  G.pet_heart_off = () => love(`fill="#fbdbe6"/>`);
  for (const k in icons) G['ui_' + k] = () => small(icons[k]);
  // 節奏的星星：點陣、素色、帶一點光暈
  G.beat_star = () => {
    const px = ['.......#.......', '......###......', '......###......', '.....#####.....', '###############', '.#############.', '..###########..', '...#########...', '...#########...', '..###########..', '..#####.#####..', '.####.....####.', '.##.........##.'];
    const d = px.map((r, y) => [...r.matchAll(/#+/g)].map(m => `M${m.index + 3} ${y + 4}h${m[0].length}v1h-${m[0].length}z`).join('')).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 21 21"><filter id="b" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.1"/></filter><path d="${d}" fill="#fff0a0" opacity=".75" filter="url(#b)"/><path d="${d}" fill="#fff0a0" shape-rendering="crispEdges"/></svg>`;
  };
  const cache = {}, draw = k => { soft = !HOME.test(k); K = soft ? '#6a3434' : '#2b1238'; return G[k](); };
  window.ART_KEYS = Object.keys(G).sort();
  window.art = k => cache[k] ||= (window.ASSET_FILES?.[k]) || (G[k] ? 'data:image/svg+xml,' + encodeURIComponent(draw(k)) : (console.warn('缺少圖片', k), ''));
  window.img = (k, c = '', s = '') => `<img src="${art(k)}" alt="" draggable="false" class="${c}" style="${s}">`;
})();
