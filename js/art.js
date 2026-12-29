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
  const duck = m => svg(200, 240, `<g transform="translate(0 78)">${E(100, 136, 50, 22, M[m].shirt)}${limb(78, 146, 62, 154, M[m].pants)}${limb(122, 146, 138, 154, M[m].pants)}${back(m)}${head(m, 'flat')}</g>`);
  const avatar = (m, f, bg = 1) => svg(180, 180, (bg ? R(3, 3, 174, 174, 22, M[m].bg) : '') + `<g transform="translate(-10 18)">${back(m)}${P('M58 150Q100 118 142 150V170H58Z', M[m].shirt)}${head(m, f)}</g>`);
  // 半身：300 x 400，各圖層同一畫布
  const B = b => svg(300, 400, b), hs = 'translate(-20 0) scale(1.7)';
  const neck = R(132, 200, 36, 50, 10, SK);
  const torso = c => P('M34 400Q36 268 116 246Q150 274 184 246Q264 268 266 400Z', c);
  const skinHead = `<g transform="${hs}">${C(48, 90, 9, SK, 3)}${C(152, 90, 9, SK, 3)}${P('M48 82Q48 34 100 34Q152 34 152 82Q152 132 100 132Q48 132 48 82Z', SK, 3)}</g>`;
  const faceL = f => B(`<g transform="${hs}">${face(f)}</g>`);
  const wears = [
    torso('#fff') + P('M112 246L150 290L188 246L170 236L150 262L130 236Z', '#eef4ff') + L('M150 290V400') + C(150, 320, 4, '#ccc', 2) + C(150, 356, 4, '#ccc', 2),
    torso('#ffd9b8') + L('M110 250Q150 286 190 250') + many(5, i => L(`M${70 + i * 40} 320V396`, 3, '#e0a878')),
    torso('#2f2a3a') + P('M114 246L150 340L96 300Z', '#4a4458') + P('M186 246L150 340L204 300Z', '#4a4458') + L('M150 340V400', 4, '#c9c4d8'),
    torso('#d92f7a') + P('M116 246L150 350L184 246L150 268Z', '#fff') + many(7, i => C(60 + (i * 67) % 190, 300 + (i * 41) % 90, 4, '#ffe45c', 0)),
    torso('#4bbf9c') + L('M150 262V400') + L('M58 300L48 400M242 300L252 400', 8, '#fff'),
    torso('#6f9be0') + P('M112 246L150 282L188 246L172 238L150 262L128 238Z', '#a9c8f5') + R(80, 316, 44, 34, 5, '#5d88cc') + R(176, 316, 44, 34, 5, '#5d88cc') + L('M150 284V400'),
  ];
  const H = '#39283f', hairs = [
    `<g transform="${hs}">${P(M.dress.bang, H, 3)}${shine()}</g>`, `<g transform="${hs}">${P('M46 92Q38 20 100 18Q160 20 154 92Q146 60 84 40Q74 66 46 92Z', H, 3)}${shine()}</g>`,
    `<g transform="${hs}">${P('M44 100Q30 74 48 58Q44 34 70 32Q84 10 108 20Q138 14 146 40Q166 52 156 74Q166 90 154 102Q150 72 132 60Q118 70 104 56Q88 72 70 60Q52 72 44 100Z', H, 3)}${shine()}</g>`,
    `<g transform="${hs}">${P('M48 78Q48 22 100 20Q152 22 152 78Q140 46 100 44Q60 46 48 78Z', H, 3)}${P('M112 22Q150 -14 156 24Q140 14 128 30Z', H, 3)}${shine()}</g>`];
  const mk = [E(80, 78, 13, 4, '#ffc7b8', 0) + E(120, 78, 13, 4, '#ffc7b8', 0), E(80, 77, 14, 5, '#d59bff', 0) + E(120, 77, 14, 5, '#d59bff', 0) + C(66, 82, 2.5, '#fff', 0) + C(134, 82, 2.5, '#fff', 0), E(80, 78, 15, 6, '#7a6a80', 0) + E(120, 78, 15, 6, '#7a6a80', 0), E(100, 110, 11, 4, '#ff9db0', 0), E(100, 110, 11, 4, '#b8605e', 0), E(100, 110, 11, 4, '#d8142f', 0)].map(x => `<g transform="${hs}" opacity=".8">${x}</g>`);
  const acc = ['', `<g transform="${hs}">${C(80, 88, 16, 'none', 3)}${C(120, 88, 16, 'none', 3)}${L('M96 88H104', 3)}</g>`, `<g transform="${hs}">${P('M44 54Q48 4 100 4Q152 4 156 54Q100 38 44 54Z', '#ff8b1f', 3)}${C(100, 4, 9, '#fff', 3)}</g>`, `<g transform="${hs}">${C(48, 104, 5, '#dfe6f5', 2)}${C(152, 104, 5, '#dfe6f5', 2)}</g>`, L('M116 250Q150 306 184 250', 5, '#c8a23a') + C(150, 284, 8, '#ffe45c', 3), P('M104 232Q150 270 196 232L206 262Q150 304 94 262Z', '#e0186c') + P('M176 270L196 266L206 350L176 352Z', '#e0186c')];
  const own = P('M34 400Q36 268 116 246L150 300L184 246Q264 268 266 400Z', '#1f3a6e') + P('M116 246L150 300L184 246L170 238L150 256L130 238Z', '#fff') + P('M112 248L150 330L84 306Z', '#2f55a0') + P('M188 248L150 330L216 306Z', '#2f55a0') + many(4, i => C(150, 340 + i * 18, 4, '#ffe45c', 2)) + C(96, 330, 9, '#ff8b1f', 3) + hairs[2] + acc[3];
  const grad = (id, a, b) => `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const full = (w, h, a, b, x) => svg(w, h, grad('g', a, b) + `<rect width="${w}" height="${h}" fill="url(#g)"/>` + x);
  const cloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40Q-24 40-20 20Q-10 2 12 10Q24-14 50-4Q76-12 80 14Q104 14 98 40Z" fill="#fff"/></g>`;
  const star = (x, y, r, f) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0-10L3-3L10-3L4 2L6 9L0 5L-6 9L-4 2L-10-3L-3-3Z" fill="${f}" ${st(2)}/>`;
  const win = (x, y, w, h, f = '#bdeaff') => R(x, y, w, h, 6, f) + L(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`);
  const row = f => Object.keys(M).map((m, i) => `<g transform="translate(${8 + i * 75} ${i % 2 ? 40 : 52}) scale(.44)">${chibi(m, i % 2 ? 'cheer' : 'stand', f === 'made' ? 'made' : i % 3 ? 'happy' : 'smile').replace(/<\/?svg[^>]*>/g, '')}</g>`).join('');
  const small = b => svg(100, 100, b);
  const gloss = `<g opacity=".7"><ellipse cx="36" cy="40" rx="9" ry="5" transform="rotate(-35 36 40)" fill="#fff"/></g>`;
  const hrt = (x, y, r, f) => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 9Q-13 0-9-6Q-4-11 0-4Q4-11 9-6Q13 0 0 9Z" fill="${f}"/>`;
  const curtain = (x, y, w, h, f, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">${P(`M0 0H${w}Q${w * .9} ${h * .5} ${w * .35} ${h * .62}Q${w * .5} ${h * .8} ${w * .45} ${h}H0Z`, f)}${L(`M${w * .3} 6Q${w * .3} ${h * .4} ${w * .12} ${h * .58}M${w * .62} 6Q${w * .6} ${h * .35} ${w * .24} ${h * .58}`, 2)}${R(-2, h * .57, w * .42, 9, 4, '#fff', 2)}</g>`;
  const check = (x, y, w, h, n, a, b) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${a}"/>` + many(Math.ceil(w / n) * Math.ceil(h / n), i => { const q = Math.ceil(w / n), X = i % q, Y = Math.floor(i / q); return (X + Y) % 2 ? `<rect x="${x + X * n}" y="${y + Y * n}" width="${n}" height="${Math.min(n, h - Y * n)}" fill="${b}"/>` : ''; });
  const plate = E(50, 70, 44, 18, '#fff') + E(50, 67, 32, 11, '#e8f2ff', 2);
  const omelet = x => small(plate + P('M14 60Q16 28 50 28Q84 28 86 60Q50 80 14 60Z', '#ffd84a') + x);
  const cust = (i, f) => { const c = ['#ffb3c7', '#a8dcff', '#c9f0a8', '#e2c9ff'][i], ears = [P('M58 50L54 12L84 36ZM142 50L146 12L116 36Z', c), E(74, 26, 11, 32, c) + E(126, 26, 11, 32, c), C(60, 42, 18, c) + C(140, 42, 18, c), P('M50 66Q22 70 32 116Q50 116 58 90ZM150 66Q178 70 168 116Q150 116 142 90Z', c)][i]; return svg(200, 200, ears + P('M50 200Q50 142 100 140Q150 142 150 200Z', c) + E(100, 88, 54, 50, c) + face(f)); };
  const icons = { board: P('M20 40L62 22V74L20 58Z', '#ff8b1f') + L('M72 36Q82 48 72 62'), rank: R(16, 52, 20, 32, 3, '#bdeaff') + R(40, 28, 20, 56, 3, '#ffe45c') + R(64, 42, 20, 42, 3, '#ffc2dc'), heart: P('M50 84Q8 54 20 30Q36 14 50 34Q64 14 80 30Q92 54 50 84Z', '#ff5d8f'), star: star(50, 52, 38, '#ffe45c') };
  const G = {
    tile: () => svg(80, 80, `<rect width="80" height="80" fill="#cfeeff"/>` + star(20, 20, 7, '#fff') + star(60, 60, 7, '#ffe9a0') + C(60, 20, 4, '#ffc2dc', 0) + C(20, 60, 4, '#fff', 0)),
    banner_bg: () => full(480, 180, '#6fcaff', '#d8f5ff', cloud(20, 24, .8) + cloud(350, 16, .9) + `<path d="M0 140Q120 92 250 130T480 118V180H0Z" fill="#a9e37c"/><path d="M0 160Q160 130 480 156V180H0Z" fill="#7fce5c"/>` + star(180, 26, 9, '#ffe45c') + star(310, 40, 7, '#ffc2dc')),
    banner_people: () => svg(480, 180, `<g transform="translate(0 18)">${row()}</g>`),
    banner_thanks: () => svg(480, 180, `<g transform="translate(0 18)">${row('made')}</g>`),
    fix: () => svg(200, 140, P('M70 128L96 26H104L130 128Z', '#ff8b1f') + P('M83 78H117L122 98H78Z', '#fff') + R(56, 124, 88, 12, 4, '#ff8b1f') + `<g transform="rotate(35 160 60)">${R(153, 40, 14, 74, 6, '#b8c4dd')}${P('M142 22L152 32H168L178 22V44L166 54H154L142 44Z', '#b8c4dd')}</g>` + star(34, 48, 12, '#ffe45c')),
    fix_mark: () => svg(180, 180, `<rect width="180" height="180" rx="22" fill="#2b1238" opacity=".55"/><g transform="rotate(-12 90 90)">${R(-10, 66, 200, 46, 0, '#ffe45c')}${many(9, i => `<path d="M${i * 26 - 20} 112L${i * 26} 66H${i * 26 + 12}L${i * 26 - 8} 112Z" fill="${K}"/>`)}</g>`),
    mascot: () => svg(160, 130, P('M34 60Q20 12 58 32Q80 22 102 32Q140 12 126 60Q140 116 80 118Q20 116 34 60Z', '#fff') + C(62, 66, 5, K, 0) + C(98, 66, 5, K, 0) + L('M72 80Q80 88 88 80') + E(50, 80, 7, 4, '#ffa9b8', 0) + E(110, 80, 7, 4, '#ffa9b8', 0) + star(80, 24, 10, '#ffe45c')),
    // 跑酷
    runner_jump: () => chibi('runner', 'jump', 'happy'), runner_land: () => chibi('runner', 'stand', 'smile', { t: 'translate(0 8)' }), runner_duck: () => duck('runner'), runner_hit: () => chibi('runner', 'hurt', 'wow', { t: 'rotate(-14 100 200)' }), runner_angry: () => chibi('runner', 'stand', 'angry'), runner_hurt: () => chibi('runner', 'hurt', 'hurt', { t: 'rotate(-10 100 200)' }), runner_cheer: () => chibi('runner', 'cheer', 'happy'),
    runner_bg_1: () => svg(800, 600, grad('g', '#8fdcff', '#ffeaf6') + `<rect width="800" height="600" fill="url(#g)"/>` + cloud(60, 80) + cloud(330, 40, 1.3) + cloud(600, 130, .9) + many(9, i => (i % 2 ? hrt(40 + i * 90, 60 + (i * 71) % 190, 8, '#ffb9d6') : `<g opacity=".9">${star(40 + i * 90, 50 + (i * 53) % 200, 8, '#fff3a8')}</g>`))),
    runner_bg_2: () => svg(800, 300, `<path d="M0 300V150Q100 40 200 150T400 150T600 150T800 150V300Z" fill="#c9b8f5"/><path d="M0 300V220Q100 150 200 220T400 220T600 220T800 220V300Z" fill="#a5e6b4"/>` + many(8, i => hrt(50 + i * 100, 262, 9, '#d4f7d6'))),
    runner_bg_3: () => svg(800, 200, many(8, i => `<g transform="translate(${i * 100} 0)">${R(44, 120, 12, 80, 4, i % 2 ? '#fff' : '#c98a5e')}${i % 2 ? C(50, 92, 36, '#ff9cc2') + L('M50 92Q58 84 62 94Q60 112 44 110Q26 102 32 82Q44 62 66 72', 5, '#fff') : C(50, 102, 34, '#7fd98d') + C(38, 92, 5, '#ff6b8a', 2) + C(62, 100, 5, '#ff6b8a', 2) + C(46, 118, 5, '#ff6b8a', 2)}</g>`)),
    runner_floor: () => svg(200, 120, check(0, 20, 200, 100, 25, '#ffd3e4', '#ffe8f1') + `<rect width="200" height="20" fill="#8be08f"/>` + many(10, i => C(10 + i * 20, 20, 10, '#8be08f', 0)) + L('M0 2H200')),
    runner_ob_1: () => small(R(8, 14, 84, 82, 6, '#d99a5b') + L('M8 14L92 96M92 14L8 96')), runner_ob_2: () => small(P('M50 8L94 96H6Z', '#ff6b6b') + L('M50 40V64M50 78V80', 8, '#fff')), runner_ob_3: () => svg(120, 200, L('M34 0V126M86 0V126', 6) + R(6, 116, 108, 78, 8, '#ff5d8f') + L('M34 150L60 170L86 150', 8, '#fff')),
    runner_item_1: () => small(C(50, 50, 34, '#ffe45c') + star(50, 50, 18, '#fff')), runner_item_2: () => small(P('M50 88Q8 58 22 32Q38 14 50 36Q62 14 78 32Q92 58 50 88Z', '#ff5d8f')), runner_item_3: () => small(star(50, 52, 42, '#8fd4ff')),
    // 對話
    date_body_1: () => B(neck + torso('#7db4ff') + P('M112 246L150 290L188 246L170 236L150 262L130 236Z', '#fff') + `<g transform="${hs}">${back('date')}</g>` + neck.replace('200', '196') + skinHead + `<g transform="${hs}">${P(M.date.bang, M.date.hair, 3)}${shine()}</g>`),
    date_body_2: () => B(neck + torso('#7db4ff') + P('M112 246L150 290L188 246L170 236L150 262L130 236Z', '#fff') + `<g transform="${hs}">${back('date')}</g>` + neck.replace('200', '196') + skinHead + `<g transform="${hs}">${P(M.date.bang, M.date.hair, 3)}${shine()}</g>` + limb(232, 380, 196, 258, '#7db4ff', 30) + C(194, 248, 17, SK)),
    date_bg_cafe: () => svg(480, 800, `<rect width="480" height="800" fill="#ff9cc4"/>` + many(12, i => `<rect x="${i * 40}" width="20" height="560" fill="#ffb3d2"/>`) + many(12, i => hrt(30 + i * 40, 40 + i % 2 * 26, 6, '#fff')) + P('M250 330V170Q250 70 350 70Q450 70 450 170V330Z', '#fff') + P('M268 318V174Q268 88 350 88Q432 88 432 174V318Z', '#a9e4ff') + L('M350 88V318M268 210H432', 6, '#fff') + hrt(309, 160, 24, '#fff') + hrt(391, 160, 24, '#fff') + curtain(236, 56, 76, 290, '#ff6fa5') + curtain(464, 56, 76, 290, '#ff6fa5', 1) + R(24, 130, 130, 440, 10, '#fff') + many(3, i => R(38, 146 + i * 104, 102, 86, 6, '#ffd6e6', 3) + hrt(89, 190 + i * 104, 14, '#ff7fae')) + check(0, 570, 480, 230, 46, '#ff7fae', '#ffc4db') + L('M0 570H480') + E(390, 566, 74, 18, '#fff') + `<g transform="translate(342 470)">${E(48, 84, 40, 9, '#dff3ff')}${P('M20 80V50Q48 38 76 50V80Q48 90 20 80Z', '#fff6d8')}${P('M20 52Q48 38 76 52Q72 64 64 56Q58 68 48 58Q38 68 32 56Q24 64 20 52Z', '#ff9cc2')}${C(48, 36, 9, '#ff4d6d')}</g>`),
    date_bg_river: () => full(480, 800, '#9fe0ff', '#fff2d0', cloud(40, 90, 1.2) + cloud(300, 170) + `<path d="M0 420Q240 340 480 420V520H0Z" fill="#8fdb8a"/><rect y="500" width="480" height="140" fill="#6fc3f0"/>` + L('M40 550H140M220 590H330M360 540H440', 5, '#fff') + `<path d="M0 630Q240 590 480 630V800H0Z" fill="#a9e37c"/>`),
    date_bg_night: () => full(480, 800, '#251a52', '#ff9ec2', many(26, i => C((i * 97) % 480, (i * 53) % 330, 2 + i % 3, '#fff6c8', 0)) + C(380, 110, 40, '#fff2b0', 0) + many(7, i => `<g transform="translate(${i * 70 - 5} ${380 + (i * 47) % 90})"><rect width="62" height="460" fill="#382a68"/>${many(10, j => `<rect x="${10 + j % 2 * 26}" y="${20 + (j >> 1) * 40}" width="14" height="18" fill="${(i + j) % 3 ? '#ffe45c' : '#55459a'}"/>`)}</g>`)),
    date_bg_sketch: () => svg(480, 800, `<rect width="480" height="800" fill="#fbfbf6"/>` + `<g opacity=".35">${L('M40 90H210V320H40ZM270 90H440V320H270ZM0 560H480M125 90V322M36 200H214M355 88V324', 3, '#5a6a9a')}</g>` + L('M300 420l60 40M310 470l70-60', 2, '#c9c9c0')),
    // 餐廳
    cook_bg: () => full(480, 700, '#fff6c4', '#ffe98f', many(26, i => `<circle cx="${(i * 97) % 480}" cy="${110 + (i * 61) % 330}" r="${14 + i * 7 % 24}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="${i % 2 ? '2 8' : '0'}" stroke-linecap="round" opacity=".85"/>`) + `<rect width="480" height="70" fill="#ff9cc2"/>` + many(8, i => P(`M${i * 62 - 6} 66h62v30q-31 26-62 0z`, i % 2 ? '#fff' : '#ff7fae')) + many(8, i => hrt(25 + i * 62, 40, 9, '#fff')) + win(26, 190, 104, 116) + curtain(20, 182, 40, 130, '#ffb3d2') + curtain(136, 182, 40, 130, '#ffb3d2', 1) + R(330, 200, 124, 10, 4, '#fff') + R(346, 160, 30, 40, 6, '#ff9cc2') + R(386, 170, 26, 30, 6, '#9be3ff') + R(420, 156, 22, 44, 6, '#c9f0a8') + many(3, i => hrt([361, 399, 431][i], 184, 6, '#fff'))),
    cook_counter: () => svg(480, 260, check(0, 0, 480, 260, 40, '#d9c2ff', '#f3eaff') + P('M40 260L110 16H370L440 260Z', '#fff') + `<path d="M62 260L122 28H358L418 260Z" fill="none" stroke="#9bd3ff" stroke-width="4" stroke-dasharray="10 7"/>` + L('M0 2H480')),
    cook_stove: () => small(P('M22 40H78L72 94H28Z', '#ff9cc2') + P('M18 40Q18 14 50 14Q82 14 82 40Z', '#ffb9d6') + L('M36 26Q42 20 52 20', 4, '#fff') + hrt(50, 68, 15, '#fff')),
    cook_stand: () => chibi('cook', 'stand', 'smile'), cook_work_1: () => chibi('cook', 'work1', 'normal'), cook_work_2: () => chibi('cook', 'work2', 'smile'), cook_serve_1: () => chibi('cook', 'hold', 'smile'), cook_serve_2: () => chibi('cook', 'hold', 'happy'), cook_happy: () => chibi('cook', 'cheer', 'happy'), cook_puzzled: () => chibi('cook', 'stand', 'side'), cook_calm: () => chibi('cook', 'hold', 'flat'),
    dish_omelet: () => omelet(L('M26 52Q34 42 42 52T58 52T74 52', 6, '#e0322a')), dish_cat: () => omelet(L('M36 58V42L44 47H56L64 42V58Q50 68 36 58Z', 4, '#e0322a') + C(45, 54, 2, '#e0322a', 0) + C(55, 54, 2, '#e0322a', 0)), dish_sos: () => omelet(L('M34 44Q24 42 25 48Q34 52 32 57Q28 60 23 57M50 43Q40 44 42 53Q50 62 58 53Q59 44 50 43M76 44Q66 42 67 48Q76 52 74 57Q70 60 65 57', 4, '#d81f1f')),
    dish_plate: () => small(plate + E(34, 56, 18, 14, '#fff') + E(64, 58, 22, 13, '#8a4b2a') + L('M52 54Q64 46 76 56', 4, '#5a2a14') + C(48, 68, 6, '#7ad07c', 3)), dish_toast: () => small(plate + P('M22 62V34Q50 18 78 34V62Z', '#f0b670') + P('M28 50Q50 40 72 50V56H28Z', '#7ad07c', 3) + C(50, 44, 9, '#ffd84a', 3)),
    odd_1: () => small(plate + E(46, 50, 30, 15, '#6fa8ff') + P('M22 46Q46 26 62 44L50 56Z', '#ff5d8f', 3) + many(5, i => E(30 + i * 9, 66, 3, 2, '#fff', 1.5))), odd_2: () => small(plate + E(36, 50, 15, 19, '#fff4e0') + E(62, 52, 14, 18, '#ffe3c0')), odd_3: () => small(P('M12 50H88Q84 88 50 88Q16 88 12 50Z', '#fff') + R(24, 32, 22, 22, 4, '#c8f0ff', 3) + R(48, 26, 22, 22, 4, '#dff7ff', 3) + R(60, 40, 18, 18, 4, '#b0e6ff', 3)), odd_4: () => small(plate + R(43, 40, 14, 30, 5, '#a9d67a') + C(34, 32, 15, '#5fb85f') + C(64, 30, 15, '#5fb85f') + C(50, 20, 15, '#7ad07c')),
    ing_egg: () => small(E(50, 52, 28, 36, '#fff4e0')), ing_rice: () => small(P('M12 48H88Q84 88 50 88Q16 88 12 48Z', '#ff8b1f') + P('M18 48Q50 6 82 48Z', '#fff')), ing_veg: () => small(P('M50 90Q10 70 20 34Q34 10 50 26Q66 10 80 34Q90 70 50 90Z', '#7ad07c') + L('M50 86V40', 4, '#e8ffd8')), ing_meat: () => small(E(50, 52, 38, 28, '#e0685a') + E(60, 48, 12, 8, '#ffe3cf', 3)), ing_bread: () => small(P('M20 86V44Q8 18 50 16Q92 18 80 44V86Z', '#f0b670')), ing_sauce: () => small(P('M34 36H66L72 90H28Z', '#e0322a') + P('M42 36L48 10H52L58 36Z', '#fff')),
    // 打扮
    dress_bg: () => svg(480, 700, `<rect width="480" height="700" fill="#ffefb8"/>` + many(70, i => { const X = i % 7 * 80 + (Math.floor(i / 7) % 2) * 40 - 20, Y = Math.floor(i / 7) * 72; return `<path d="M${X} ${Y - 36}L${X + 40} ${Y}L${X} ${Y + 36}L${X - 40} ${Y}Z" fill="#ffe49a"/>` + hrt(X + 40, Y, 5, '#fff'); }) + R(304, 70, 140, 300, 70, '#fff') + R(316, 82, 116, 276, 58, '#cfeeff') + L('M342 140L392 104M342 190L416 136', 6, '#fff') + star(374, 70, 14, '#ffcf4a') + R(24, 100, 166, 10, 5, '#a8623a') + many(4, i => P(`M${42 + i * 38} 112l15 12v64q-15 10-30 0v-64z`, ['#ff9cc2', '#9bd3ff', '#fff', '#b6e8a5'][i], 3)) + E(240, 640, 220, 70, '#ffb9d6') + E(240, 634, 190, 54, '#ffd6e6', 0)),
    dress_base: () => B(`<g transform="${hs}">${P('M44 98Q38 18 100 16Q162 18 156 98Q152 120 140 118H60Q48 120 44 98Z', H, 3)}</g>` + torso('#f4f0f8') + L('M112 248Q150 280 188 248') + neck.replace('200', '196') + skinHead),
    dress_own: () => B(own),
    // 寵物
    pet_room: () => svg(480, 700, `<rect width="480" height="700" fill="#ffb38a"/>` + many(12, i => `<rect x="${i * 40}" width="14" height="480" fill="#ffc39f"/>`) + `<rect y="462" width="480" height="18" fill="#ff8a6a"/><rect y="480" width="480" height="220" fill="#f7c98b"/>` + many(5, i => L(`M0 ${520 + i * 40}H480`, 2, '#dfa15f')) + many(10, i => L(`M${(i * 107) % 480} ${480 + (i % 5) * 40}v40`, 2, '#dfa15f')) + win(170, 170, 150, 150) + curtain(158, 158, 58, 176, '#ffd84a') + curtain(332, 158, 58, 176, '#ffd84a', 1) + R(350, 330, 112, 150, 8, '#fff2c9') + L('M350 380H462M350 430H462') + many(5, i => R(360 + i * 18, 340 + i % 2 * 6, 14, 40 - i % 2 * 6, 2, ['#ff7fae', '#8ed0ff', '#b6e8a5', '#ffd84a', '#c9a8ff'][i], 2)) + C(406, 405, 5, '#a8623a') + C(406, 455, 5, '#a8623a') + R(-20, 340, 24, 190, 8, '#a8623a') + P('M-10 400Q70 380 128 402V520H-10Z', '#ff9cc2') + many(6, i => C(18 + i % 3 * 42, 430 + (i > 2) * 44, 17, '#ffb9d6', 2)) + P('M-6 372Q30 350 70 372Q78 400 60 408Q24 416-6 404Z', '#fff') + E(250, 602, 190, 58, '#ff8fb8') + E(250, 598, 160, 44, '#ffc4db', 0) + many(5, i => hrt(150 + i * 50, 600 + i % 2 * 12, 8, '#fff'))),
    pet_inside: () => svg(480, 700, `<rect width="480" height="700" fill="#ff9cc2"/>` + many(60, i => hrt(24 + i % 8 * 62 + (Math.floor(i / 8) % 2) * 31, 20 + Math.floor(i / 8) * 90, 8, '#ffb9d6')) + R(24, 24, 432, 560, 60, '#fff') + R(40, 40, 400, 528, 48, '#a9dcff') + L('M80 96Q90 76 120 70', 10, '#fff') + many(3, i => C(180 + i * 60, 640, 20, ['#ffe45c', '#fff', '#8ed0ff'][i]))),
    pet_idle_1: () => chibi('pet', 'stand', 'normal'), pet_idle_2: () => chibi('pet', 'stand', 'smile', { t: 'translate(0 5)' }), pet_eat_1: () => chibi('pet', 'hold', 'wow', { extra: `<g transform="translate(74 104) scale(.52)">${P('M50 10L88 84H12Z', '#fff')}${R(34, 58, 32, 26, 2, '#2b3a2b')}</g>` }), pet_eat_2: () => chibi('pet', 'hold', 'happy', { extra: `<g transform="translate(82 122) scale(.36)">${P('M50 10L88 84H12Z', '#fff')}${R(34, 58, 32, 26, 2, '#2b3a2b')}</g>` }),
    pet_bath_1: () => chibi('pet', 'stand', 'happy', { extra: many(9, i => C(52 + i * 12, 26 + (i % 3) * 9, 13, '#fff', 3)) + many(5, i => C(60 + i * 20, 168 + (i % 2) * 14, 13, '#fff', 3)) }), pet_bath_2: () => chibi('pet', 'cheer', 'shy', { extra: many(9, i => C(52 + i * 12, 20 + ((i + 1) % 3) * 9, 13, '#e8f8ff', 3)) + many(5, i => C(60 + i * 20, 176 - (i % 2) * 14, 13, '#fff', 3)) }),
    pet_happy_1: () => chibi('pet', 'cheer', 'happy'), pet_happy_2: () => chibi('pet', 'jump', 'happy', { t: 'translate(0 -8)' }), pet_play_1: () => chibi('pet', 'run1', 'smile', { extra: C(166, 176, 17, '#ff5d8f') }), pet_play_2: () => chibi('pet', 'jump', 'happy', { extra: C(160, 60, 17, '#ff5d8f') }), pet_want_1: () => chibi('pet', 'stand', 'normal', { behind: 1 }), pet_want_2: () => chibi('pet', 'stand', 'sad'),
    pet_look: () => avatar('pet', 'smile', 0), pet_look_feed: () => avatar('pet', 'happy', 0), pet_look_bath: () => avatar('pet', 'made', 0), pet_look_play: () => avatar('pet', 'proud', 0),
    pet_food: () => small(P('M50 12L90 86H10Z', '#fff') + R(34, 60, 32, 26, 2, '#2b3a2b')), pet_bubble: () => small(C(40, 56, 26, '#e8f8ff') + C(70, 38, 18, '#fff') + C(72, 74, 13, '#fff')), pet_ball: () => small(C(50, 50, 36, '#ff5d8f') + L('M20 36Q50 58 80 36', 5, '#fff')),
    // 節奏
    beat_bg: () => full(480, 700, '#43207e', '#c354b8', many(30, i => i % 3 ? C((i * 83) % 480, (i * 47) % 420, 2 + i % 3, '#fff', 0) : hrt((i * 83) % 480, (i * 47) % 420, 7, '#ff9ce0')) + `<path d="M80 0L0 420H190ZM400 0L290 420H480Z" fill="#fff" opacity=".16"/>` + many(8, i => P(`M${i * 62 - 6} -4h62v34q-31 28-62 0z`, i % 2 ? '#ff7fc4' : '#e8439a')) + `<rect y="262" width="480" height="440" fill="#5a2a96"/>` + many(16, i => C(18 + i * 30, 262, 7, i % 2 ? '#ffe45c' : '#fff', 2))),
    beat_miss: () => chibi('beat', 'stand', 'wow'), beat_done: () => chibi('beat', 'cheer', 'happy'), beat_confused: () => chibi('beat', 'hold', 'sad'), beat_ask: () => chibi('beat', 'stand', 'shy'),
  };
  for (const m in M) for (const f of ['normal', 'stare', 'smile']) G[`avatar_${m}_${f}`] = () => avatar(m, f === 'smile' ? 'made' : f);
  for (const m in M) { G['icon_bg_' + m] = () => svg(180, 180, R(3, 3, 174, 174, 26, M[m].bg) + star(28, 30, 10, '#fff') + star(152, 146, 9, '#fff') + `<path d="M8 150Q90 118 172 150V158Q170 176 152 177H28Q10 176 8 158Z" fill="#fff" opacity=".5"/>`); G['icon_char_' + m] = () => avatar(m, { runner: 'happy', date: 'shy', cook: 'smile', dress: 'proud', pet: 'happy', beat: 'smile' }[m], 0); }
  for (let i = 1; i < 7; i++) G['runner_run_' + i] = () => chibi('runner', 'run' + i, 'smile');
  for (const f of ['normal', 'smile', 'shy', 'wow', 'flat', 'sad', 'stare', 'odd']) G['date_face_' + f] = () => faceL(f === 'odd' ? 'smile' : f);
  delete G.date_face_odd;
  for (const f of ['normal', 'happy', 'angry', 'proud']) G['dress_face_' + f] = () => faceL(f);
  hairs.forEach((h, i) => G['dress_hair_' + (i + 1)] = () => B(h)); wears.forEach((h, i) => G['dress_wear_' + (i + 1)] = () => B(h)); mk.forEach((h, i) => G['dress_make_' + (i + 1)] = () => B(h)); acc.forEach((h, i) => i && (G['dress_acc_' + (i + 1)] = () => B(h)));
  G.dress_odd_1 = () => B(torso('#7ad07c') + many(4, i => P(`M${60 + i * 50} 262l14-24l14 24z`, '#ffe45c')) + E(150, 350, 60, 50, '#e8ffd8')); G.dress_odd_2 = () => B(torso('#ffe45c') + L('M150 262V400')); G.dress_odd_3 = () => B(E(150, 340, 126, 46, '#ff5d8f') + E(150, 332, 74, 20, '#ffe3cf') + many(5, i => C(50 + i * 50, 366, 9, '#fff', 0)));
  for (let i = 0; i < 4; i++) { G[`guest_${i + 1}_wait`] = () => cust(i, 'normal'); G[`guest_${i + 1}_happy`] = () => cust(i, 'happy'); G[`guest_${i + 1}_odd`] = () => cust(i, 'odd'); G['beat_note_' + (i + 1)] = () => svg(120, 60, R(4, 6, 112, 48, 24, ['#ff5d8f', '#ffe45c', '#7de0b8', '#8fd4ff'][i]) + L('M26 22H60', 6, '#fff')); }
  const keys = x => R(20, 178, 160, 30, 6, '#fff') + many(7, i => L(`M${42 + i * 20} 180V206`, 3)) + x;
  [['work1', 'smile'], ['work2', 'happy'], ['hold', 'smile'], ['work1', 'happy']].forEach(([p, f], i) => G['beat_play_' + (i + 1)] = () => chibi('beat', p, f, { extra: keys('') }));
  ['work1', 'work2'].forEach((p, i) => G['beat_own_' + (i + 1)] = () => chibi('beat', p, i ? 'shy' : 'sleep', { extra: keys('') + star(30, 40, 9, '#ffe45c') }));
  ['#ffc46b', '#6f8be0', '#ff7d92'].forEach((c, i) => G['beat_cover_' + (i + 1)] = () => svg(120, 120, R(3, 3, 114, 114, 12, c) + [C(60, 60, 28, '#fff') + C(60, 60, 8, c), R(52, 30, 16, 70, 4, '#fff') + C(60, 30, 16, '#ffe45c'), P('M20 92Q60 30 100 92Z', '#fff') + star(60, 36, 12, '#ffe45c')][i]));
  for (const k in icons) G['ui_' + k] = () => small(icons[k]);
  for (const k in G) if (/^(ing_|pet_food|pet_ball|dish_)/.test(k)) { const f = G[k]; G[k] = () => f().replace('</svg>', gloss + '</svg>'); }
  const cache = {}, draw = k => { soft = !HOME.test(k); K = soft ? '#6a3434' : '#2b1238'; return G[k](); };
  window.ART_KEYS = Object.keys(G).sort();
  window.art = k => cache[k] ||= (window.ASSET_FILES?.[k]) || (G[k] ? 'data:image/svg+xml,' + encodeURIComponent(draw(k)) : (console.warn('缺少圖片', k), ''));
  window.img = (k, c = '', s = '') => `<img src="${art(k)}" alt="" draggable="false" class="${c}" style="${s}">`;
})();
