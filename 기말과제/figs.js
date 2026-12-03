// 솔밭해변 과제 — 자료 그림(SVG). 모든 값은 gen.js의 학생별 자료 d에서 옴
// 모양(물가·측정선·축척)은 코드가 정확히 그리고, 땅 질감만 tex/ 사진 질감을 깔음(없으면 단색).
(function (root) {
  const C = { sea: '#5f93ad', sea2: '#9fc4e3', sand: '#e6d3a3', land: '#9bb07a', forest: '#3f6b3a', road: '#5d6063', ink: '#1d1f22', sub: '#6b7076', grid: '#e6e8eb', axis: '#6b7076', red: '#e0403a', blue: '#2f6bff', amber: '#c27c0e', green: '#1f7a3a' };
  const TEX = root.FIGS_TEX || 'tex/';
  let uid = 0;
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}" font-weight="${o.bold ? 700 : 400}" ${o.extra || ''}>${s}</text>`;
  // 사진 위 글자: 흰 테두리를 둘러 질감 위에서도 읽힘
  const H = (x, y, s, o = {}) => T(x, y, s, { ...o, extra: `stroke="${o.halo || '#fff'}" stroke-width="${o.hw || 4}" stroke-linejoin="round" paint-order="stroke" ${o.extra || ''}` });
  const north = (x, y, light) => `<g transform="translate(${x},${y})"><circle r="20" cy="-4" fill="#fff" opacity=".85"/><path d="M0,-20 L8,6 L0,0 L-8,6 Z" fill="${C.ink}"/>${T(0, 26, 'N', { anchor: 'middle', size: 13, bold: 1, extra: 'stroke="#fff" stroke-width="3" paint-order="stroke"' })}</g>`;
  const scaleBar = (x, y, units) => `<g><rect x="${x - 8}" y="${y - 24}" width="${units + 70}" height="38" fill="#fff" opacity=".92" rx="3"/><rect x="${x}" y="${y - 6}" width="${units / 2}" height="8" fill="${C.ink}"/><rect x="${x + units / 2}" y="${y - 6}" width="${units / 2}" height="8" fill="#fff" stroke="${C.ink}"/>${T(x, y - 10, '0', { size: 12 })}${T(x + units, y - 10, '50 m', { size: 12, anchor: 'middle' })}</g>`;
  // 물가선: 측정선(yP)에서 정확히 xw, 나머지는 살짝 구불
  function shore(xw, h, yP, amp = 7) {
    let p = '';
    for (let y = 0; y <= h; y += 10) { const dy = y - yP; const x = xw + amp * Math.sin(dy / 38) + amp * 0.5 * Math.sin(dy / 17); p += (y ? ' L' : 'M') + x.toFixed(1) + ',' + y; }
    return p;
  }
  const rev = p => p.replace('M', 'L').split(' ').reverse().join(' ');
  // 사진의 시대감: 1980·90년대 흑백 필름, 2000년대 바랜 컬러, 그 뒤 컬러
  function era(year) { return year && year < 2000 ? 'bw' : year && year < 2010 ? 'faded' : 'color'; }
  function defs(id, kind) {
    const tex = (n, f, sz) => `<pattern id="${n}${id}" patternUnits="userSpaceOnUse" width="${sz}" height="${sz}"><image href="${TEX}${f}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMid slice"/></pattern>`;
    const look = kind === 'bw' ? '<feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.15" intercept="-.06"/><feFuncG type="linear" slope="1.15" intercept="-.06"/><feFuncB type="linear" slope="1.15" intercept="-.06"/></feComponentTransfer>'
      : kind === 'faded' ? '<feColorMatrix type="saturate" values=".4"/><feColorMatrix type="matrix" values="1 0 0 0 .07  0 .96 0 0 .04  0 0 .82 0 0  0 0 0 1 0"/><feComponentTransfer><feFuncR type="linear" slope=".86" intercept=".08"/><feFuncG type="linear" slope=".86" intercept=".08"/><feFuncB type="linear" slope=".86" intercept=".08"/></feComponentTransfer>'
      : '<feColorMatrix type="saturate" values=".95"/>';
    return `<defs>${tex('ts', 'tex_sand.jpg', 220)}${tex('tw', 'tex_sea.jpg', 300)}${tex('tp', 'tex_pine.jpg', 160)}${tex('tf', 'tex_field.jpg', 420)}
      <filter id="lk${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">${look}</filter>
      <filter id="gr${id}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${kind === 'bw' ? 1.1 : 0.8}" numOctaves="2" seed="${id}" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="${kind === 'bw' ? 0.32 : kind === 'faded' ? 0.2 : 0.1}"/></feComponentTransfer></filter>
      <filter id="bl${id}"><feGaussianBlur stdDeviation="2.2"/></filter>
      <radialGradient id="vg${id}" cx="50%" cy="50%" r="72%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="${kind === 'color' ? 0.12 : 0.32}"/></radialGradient></defs>`;
  }
  // 땅 한 칸: 단색을 먼저 깔고 질감을 겹침(질감 파일이 없어도 그림이 됨)
  const fillTex = (shape, color, tex, id, op = 1) => shape.replace('/>', ` fill="${color}"/>`) + shape.replace('/>', ` fill="url(#${tex}${id})" opacity="${op}"/>`);
  // 물가 효과: 젖은 모래 띠, 흰 파도 줄
  function surf(sp, xw, h, yP, id) {
    let s = `<path d="${sp}" fill="none" stroke="#8a7650" stroke-width="16" opacity=".35"/>`;
    return s;
  }
  function surfSea(xw, h, yP, id) {
    let s = `<path d="${shore(xw, h, yP)}" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/>`;
    [[6, 5, .55], [22, 3, .3]].forEach(([dx, w, op], k) => { s += `<path d="${shore(xw + dx, h, yP, 7 + k * 2)}" fill="none" stroke="#fff" stroke-width="${w}" opacity="${op}" filter="url(#bl${id})"/>`; });
    return s;
  }
  // 항공사진 틀: 위 검은 띠(촬영 정보), 네 변의 지표, 시대감 입자
  function frame(W, Hh, id, label, photoNo) {
    const fid = (x, y) => `<path d="M${x - 7},${y} L${x + 7},${y} M${x},${y - 7} L${x},${y + 7}" stroke="#fff" stroke-width="1.6"/>`;
    return `<rect width="${W}" height="${Hh}" fill="url(#vg${id})"/><rect width="${W}" height="${Hh}" filter="url(#gr${id})" opacity="1" style="mix-blend-mode:multiply"/>
      <rect x="0" y="0" width="${W}" height="34" fill="#141414"/>${T(14, 23, label, { size: 15, bold: 1, fill: '#fff' })}${T(W - 12, 23, photoNo, { size: 11.5, fill: '#bdbdbd', anchor: 'end', extra: 'font-family="Consolas,monospace"' })}
      <rect x="1" y="1" width="${W - 2}" height="${Hh - 2}" fill="none" stroke="#141414" stroke-width="4"/>${fid(W / 2, 44)}${fid(W / 2, Hh - 10)}${fid(10, Hh / 2)}${fid(W - 10, Hh / 2)}`;
  }
  // 항공사진: 해변 뒤 끝(소나무 숲 경계)은 고정, 물가가 움직임
  function photo(d, o) {
    const W = 720, Hh = 440, yP = 220, upm = o.scale / 50, X0 = 300, xw = X0 + o.width * upm, xr = X0 - d.roadGap * upm;
    const year = +((o.label.match(/(\d{4})년/) || [])[1] || 0), kind = era(year), id = ++uid;
    const sp = shore(xw, Hh, yP);
    let s = `<svg viewBox="0 0 ${W} ${Hh}" class="fig" data-ruler="1" xmlns="http://www.w3.org/2000/svg">${defs(id, kind)}<g filter="url(#lk${id})">`;
    s += fillTex(`<rect x="0" y="0" width="${xr - 16}" height="${Hh}"/>`, C.land, 'tf', id, .7);
    s += `<rect x="${xr - 16}" y="0" width="16" height="${Hh}" fill="${C.road}"/><line x1="${xr - 8}" y1="0" x2="${xr - 8}" y2="${Hh}" stroke="#e8e3c8" stroke-dasharray="14 12" stroke-width="1.6"/><line x1="${xr - 16}" y1="0" x2="${xr - 16}" y2="${Hh}" stroke="#cfcfcf" stroke-width="1"/>`;
    s += fillTex(`<rect x="${xr}" y="0" width="${X0 - xr + 2}" height="${Hh}"/>`, C.forest, 'tp', id);
    s += fillTex(`<path d="M${X0},0 L${X0},${Hh} ${rev(sp)} Z"/>`, C.sand, 'ts', id);
    s += surf(sp, xw, Hh, yP, id);
    s += fillTex(`<path d="${sp} L${W},${Hh} L${W},0 Z"/>`, C.sea, 'tw', id);
    s += surfSea(xw, Hh, yP, id);
    if (/태풍/.test(o.label)) { // 태풍 다음 날: 흙탕물 띠, 모래 위 떠밀려 온 쓰레기·나뭇가지
      s += `<path d="${shore(xw + 40, Hh, yP, 12)}" fill="none" stroke="#8a6a3c" stroke-width="70" opacity=".38" filter="url(#bl${id})"/>`;
      for (let i = 0; i < 46; i++) { const y = 40 + (i * 9.3) % (Hh - 50), x = X0 + 6 + ((i * 37) % 100) / 100 * Math.max(8, xw - X0 - 14); s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${3 + i % 4}" height="${1.5 + (i % 3)}" fill="${['#5b4a35', '#3e3a33', '#7a6a55'][i % 3]}" transform="rotate(${(i * 47) % 180} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
    }
    s += `</g>`;
    s += frame(W, Hh, id, o.label, `솔밭 SB-${year} · 코스 ${(year % 5) + 2} · 사진 ${(year * 37) % 90 + 10}`);
    // 판독 표시(빨간 측정선, 초록 기준선): 군청이 사진 위에 그린 것
    s += `<line x1="${xr - 40}" y1="${yP}" x2="${Math.min(W - 20, xw + 160)}" y2="${yP}" stroke="${C.red}" stroke-width="2.2" stroke-dasharray="8 6"/>${H(xr - 36, yP - 8, '측정선 P', { fill: C.red, size: 14, bold: 1 })}`;
    s += H(xr - 8, 54, '해안도로', { size: 12, anchor: 'middle', fill: '#333' }) + H((xr - 16) / 2, Hh - 70, '마을·밭', { size: 13, anchor: 'middle', fill: '#333' });
    s += `<line x1="${X0}" y1="34" x2="${X0}" y2="${Hh}" stroke="#fff" stroke-width="5" opacity=".8"/><line x1="${X0}" y1="34" x2="${X0}" y2="${Hh}" stroke="${C.green}" stroke-width="2.6"/>`;
    s += `<rect x="${X0 - 92}" y="${Hh - 64}" width="184" height="24" fill="#fff" opacity=".93" rx="3"/>` + T(X0, Hh - 47, '◀ 소나무 숲 │ 모래사장 ▶', { size: 13, anchor: 'middle', fill: C.green, bold: 1 });
    s += H(X0 + 6, yP + 24, '숲 경계(폭 재는 기준)', { size: 12, fill: C.green, bold: 1 });
    s += H(W - 60, 66, '바다', { size: 16, fill: '#1f4f75', bold: 1 });
    s += north(W - 40, 100) + scaleBar(24, Hh - 22, o.scale);
    return s + `</svg>`;
  }
  // 모래골해변 돌제 전후
  function groin(d, after) {
    const W = 780, Hh = 440, upm = d.scale.normal / 50, X0 = 260, yG = 220, id = ++uid, kind = after ? 'color' : 'faded';
    const wn = after ? d.groin.before + d.groin.north : d.groin.before, ws = after ? d.groin.before - d.groin.south : d.groin.before;
    const xn = X0 + wn * upm, xs = X0 + ws * upm;
    let p = '';
    // 물가선: 북쪽은 xn, 돌제 아래 60 단위에 걸쳐 xs로 바뀜. 흔들림은 측정선(120, 330)에서 0
    const at = y => { let x = !after || y <= yG ? xn : xs + (xn - xs) * Math.max(0, 1 - (y - yG) / 60) * 0.6; return x + 5 * Math.sin(Math.PI * (y - 120) / 210); };
    for (let y = 0; y <= Hh; y += 5) p += (y ? ' L' : 'M') + at(y).toFixed(1) + ',' + y;
    const off = dx => { let q = ''; for (let y = 0; y <= Hh; y += 5) q += (y ? ' L' : 'M') + (at(y) + dx).toFixed(1) + ',' + y; return q; };
    let s = `<svg viewBox="0 0 ${W} ${Hh}" class="fig" data-ruler="1" xmlns="http://www.w3.org/2000/svg">${defs(id, kind)}<g filter="url(#lk${id})">`;
    s += fillTex(`<rect x="0" y="0" width="${X0 - 30}" height="${Hh}"/>`, C.land, 'tf', id, .7);
    s += fillTex(`<rect x="${X0 - 30}" y="0" width="32" height="${Hh}"/>`, C.forest, 'tp', id);
    s += fillTex(`<path d="M${X0},0 L${X0},${Hh} ${rev(p)} Z"/>`, C.sand, 'ts', id);
    s += `<path d="${p}" fill="none" stroke="#8a7650" stroke-width="16" opacity=".35"/>`;
    s += fillTex(`<path d="${p} L${W},${Hh} L${W},0 Z"/>`, C.sea, 'tw', id);
    s += `<path d="${p}" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/>`;
    [[6, 5, .55], [22, 3, .3]].forEach(([dx, w, op]) => { s += `<path d="${off(dx)}" fill="none" stroke="#fff" stroke-width="${w}" opacity="${op}" filter="url(#bl${id})"/>`; });
    if (after) { const L = (d.groin.before + 40) * upm; s += `<rect x="${X0}" y="${yG - 7}" width="${L}" height="14" fill="#8d8a84" rx="3"/>`; for (let i = 0; i < L / 9; i++) s += `<circle cx="${X0 + 5 + i * 9}" cy="${yG + ((i * 5) % 7) - 3}" r="${3 + (i % 3)}" fill="#a9a59d" stroke="#6f6c66" stroke-width=".8"/>`; s += `<path d="M${X0 + L},${yG - 7} q14,7 0,14" fill="#fff" opacity=".7"/>`; }
    s += `</g>` + frame(W, Hh, id, after ? '모래골해변 · 2020년 8월 (돌제 설치 10년 뒤)' : '모래골해변 · 2010년 8월 (돌제 설치 직전)', `MG-${after ? 2020 : 2010}-${String(d.code).slice(-3)}`);
    if (after) s += H(X0 + (d.groin.before + 42) * upm, yG + 5, '돌제', { bold: 1 });
    [[120, '측정선 N (돌제 북쪽)'], [330, '측정선 S (돌제 남쪽)']].forEach(([y, l]) => { s += `<line x1="${X0 - 40}" y1="${y}" x2="${W - 40}" y2="${y}" stroke="${C.red}" stroke-width="2.2" stroke-dasharray="8 6"/>` + H(X0 + 6, y - 8, l, { fill: C.red, size: 13, bold: 1 }); });
    s += `<line x1="${X0}" y1="34" x2="${X0}" y2="${Hh}" stroke="#fff" stroke-width="5" opacity=".8"/><line x1="${X0}" y1="34" x2="${X0}" y2="${Hh}" stroke="${C.green}" stroke-width="2.6"/>` + H(X0 - 6, Hh - 50, '숲 경계(기준)', { size: 12, anchor: 'end', fill: C.green, bold: 1 });
    s += north(W - 40, 96) + scaleBar(24, Hh - 20, d.scale.normal);
    return s + `</svg>`;
  }
  // 보고서 도표 공통: 축선·눈금·출처
  const srcLine = (W, Hh, src) => src ? T(W - 30, Hh - 6, src, { size: 12, fill: '#8a8f95', anchor: 'end' }) : '';
  // 꺾은선 그래프
  function chart(o) {
    const W = 1000, Hh = o.h || 440, L = 80, R = 30, Tp = 40, B = 72, pw = W - L - R, ph = Hh - Tp - B;
    const X = v => L + (v - o.x0) / (o.x1 - o.x0) * pw, Y = v => Tp + (1 - (v - o.y0) / (o.y1 - o.y0)) * ph;
    let s = `<svg viewBox="0 0 ${W} ${Hh}" class="fig" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${Hh}" fill="#fff"/>`;
    (o.areas || []).forEach(a => { s += `<path d="${a.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ',' + Y(Math.max(o.y0, p[1]))).join(' ')} L${X(a.pts[a.pts.length - 1][0])},${Y(a.base)} L${X(a.pts[0][0])},${Y(a.base)} Z" fill="${a.color}" opacity="${a.op || .35}"/>`; });
    for (let v = o.y0; v <= o.y1 + 1e-9; v += o.ys) s += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="${C.grid}"/><line x1="${L - 5}" y1="${Y(v)}" x2="${L}" y2="${Y(v)}" stroke="${C.axis}"/>` + T(L - 10, Y(v) + 5, +v.toFixed(2), { anchor: 'end', size: 13, fill: C.sub });
    for (let v = o.x0; v <= o.x1 + 1e-9; v += o.xs) { const lab = (Math.round((v - o.x0) / o.xs) % (o.xl || 1)) === 0; s += `<line x1="${X(v)}" y1="${Hh - B}" x2="${X(v)}" y2="${Hh - B + (lab ? 6 : 3)}" stroke="${C.axis}"/>` + (lab ? T(X(v), Hh - B + 22, v, { anchor: 'middle', size: 13, fill: C.sub }) : ''); }
    s += `<line x1="${L}" y1="${Tp}" x2="${L}" y2="${Hh - B}" stroke="${C.axis}" stroke-width="1.4"/><line x1="${L}" y1="${Hh - B}" x2="${W - R}" y2="${Hh - B}" stroke="${C.axis}" stroke-width="1.4"/>`;
    if (o.zero !== undefined) s += `<line x1="${L}" y1="${Y(o.zero)}" x2="${W - R}" y2="${Y(o.zero)}" stroke="#4f86b8" stroke-width="1.6" stroke-dasharray="2 3"/>` + T(W - R - 4, Y(o.zero) - 6, o.zeroLab || '', { size: 12, fill: '#4f86b8', anchor: 'end' });
    (o.bands || []).forEach(b => { s += `<path d="${b.lo.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ',' + Y(p[1])).join(' ')} ${b.hi.slice().reverse().map(p => 'L' + X(p[0]) + ',' + Y(p[1])).join(' ')} Z" fill="${b.color}" opacity=".18"/>`; });
    o.series.forEach(se => {
      s += `<path d="${se.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ',' + Y(p[1])).join(' ')}" fill="none" stroke="${se.color}" stroke-width="${se.w || 2.6}" stroke-linejoin="round" ${se.dash ? 'stroke-dasharray="8 6"' : ''}/>`;
      if (se.dots) se.pts.forEach(p => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" fill="#fff" stroke="${se.color}" stroke-width="2.4"/>`; });
    });
    (o.notes || []).forEach(n => { s += `<line x1="${X(n.x)}" y1="${Tp}" x2="${X(n.x)}" y2="${Hh - B}" stroke="${C.amber}" stroke-dasharray="4 4"/>` + T(X(n.x) + 6, Tp + 16 + (n.dy || 0), n.t, { size: 13, fill: C.amber, bold: 1 }); });
    s += T(L, 24, o.ylab, { size: 14, fill: C.sub }) + T(W - R, Hh - B + 44, o.xlab, { size: 13.5, fill: C.sub, anchor: 'end' });
    let lx = L + 10; o.series.filter(se => se.label).forEach(se => { s += `<line x1="${lx}" y1="${Hh - 20}" x2="${lx + 30}" y2="${Hh - 20}" stroke="${se.color}" stroke-width="3" ${se.dash ? 'stroke-dasharray="8 6"' : ''}/>` + T(lx + 38, Hh - 15, se.label, { size: 13 }); lx += 60 + se.label.length * 13; });
    return s + srcLine(W, Hh, o.src) + `</svg>`;
  }
  function bars(o) {
    const W = 1000, Hh = o.h || 380, L = 80, R = 30, Tp = 40, B = 60, pw = W - L - R, ph = Hh - Tp - B, n = o.items.length, bw = pw / n * 0.58;
    const Y = v => Tp + (1 - v / o.y1) * ph;
    let s = `<svg viewBox="0 0 ${W} ${Hh}" class="fig" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${Hh}" fill="#fff"/>`;
    for (let v = 0; v <= o.y1 + 1e-9; v += o.ys) s += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="${C.grid}"/><line x1="${L - 5}" y1="${Y(v)}" x2="${L}" y2="${Y(v)}" stroke="${C.axis}"/>` + T(L - 10, Y(v) + 5, v, { anchor: 'end', size: 13, fill: C.sub });
    o.items.forEach((it, i) => { const x = L + pw / n * (i + 0.5) - bw / 2; s += `<rect x="${x}" y="${Y(it[1])}" width="${bw}" height="${Y(0) - Y(it[1])}" fill="${it[2] || '#5b7fbf'}"/>` + T(x + bw / 2, Y(it[1]) - 6, it[1], { anchor: 'middle', size: 12, fill: C.sub }) + T(x + bw / 2, Hh - B + 22, it[0], { anchor: 'middle', size: 13, fill: C.sub }); });
    s += `<line x1="${L}" y1="${Tp}" x2="${L}" y2="${Hh - B}" stroke="${C.axis}" stroke-width="1.4"/><line x1="${L}" y1="${Hh - B}" x2="${W - R}" y2="${Hh - B}" stroke="${C.axis}" stroke-width="1.4"/>`;
    return s + T(L, 24, o.ylab, { size: 14, fill: C.sub }) + srcLine(W, Hh, o.src) + `</svg>`;
  }
  // 해변 단면 (2015년, 측정선 P): 해변 뒤 끝 0 m에서 바다 쪽으로
  function profile(d) {
    const line = w => [[0, 3.4], [w * 0.3, 2.6], [w, 0], [w + 12, -1.4], [w + 30, -2.6], [90, -3]];
    return chart({ x0: 0, x1: 90, xs: 5, xl: 2, y0: -3, y1: 4, ys: 1, zero: 0, zeroLab: '평균 해수면', ylab: '높이 (m, 평균 해수면 0)', xlab: '해변 뒤 끝(소나무 숲 경계)에서 바다 쪽 거리 (m)',
      areas: [{ pts: [[0, 0], [90, 0]], base: -3, color: '#9fc4e3', op: .25 }, { pts: line(d.w2015s), base: -3, color: '#eee0bb', op: 1 }],
      series: [{ pts: line(d.w2015s), color: C.amber, label: '2015년 8월' }, { pts: line(d.w2015w), color: C.blue, dash: 1, label: '2015년 2월' }], src: '자료: 솔밭군 해안 정기 측량(2015), RTK-GPS 단면 측량' });
  }
  // 송포항·솔내·연안류 지도 (지형도풍: 등심선·범례)
  function harbor(d) {
    const W = 1000, Hh = 560;
    const coast = 'M560,0 C540,120 600,170 590,230 C585,300 520,400 500,560';
    let s = `<svg viewBox="0 0 ${W} ${Hh}" class="fig" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${Hh}" fill="#eef2e4"/>`;
    for (let i = 0; i < 7; i++) s += `<path d="M${40 + i * 60},560 C${80 + i * 55},400 ${30 + i * 70},250 ${120 + i * 50},0" fill="none" stroke="#c9b48a" stroke-width="1" opacity=".55"/>`;
    s += `<path d="${coast} L${W},560 L${W},0 Z" fill="#cfe3f1"/>`;
    [[30, '5 m'], [80, '10 m'], [170, '20 m']].forEach(([dx, l], k) => { s += `<path d="M${560 + dx},0 C${540 + dx},120 ${600 + dx},170 ${590 + dx},230 C${585 + dx},300 ${520 + dx},400 ${500 + dx},560" fill="none" stroke="#7fa9cc" stroke-width="1" stroke-dasharray="${k ? '6 4' : '2 3'}"/>` + T(600 + dx, 490 - k * 40, l, { size: 11, fill: '#5b87ad' }); });
    s += `<path d="${coast}" fill="none" stroke="#e6d3a3" stroke-width="16"/><path d="${coast}" fill="none" stroke="#3d6e96" stroke-width="1.2"/>`;
    s += `<path d="M120,70 C260,60 380,95 556,80" fill="none" stroke="#7fb0d8" stroke-width="9"/>` + T(200, 58, '솔내', { fill: '#2f5f8a', bold: 1, extra: 'font-style="italic"' });
    s += `<rect x="96" y="58" width="22" height="26" fill="#6b7076"/>` + T(126, 36, `상류 다목적댐 (${d.damYear}년 완공) ↖ 유역의 약 40%`, { size: 13, fill: C.sub });
    s += `<rect x="560" y="150" width="60" height="50" fill="#d6d6d6" stroke="#9a9a9a"/>` + T(470, 180, '송포항', { bold: 1 });
    s += `<path d="M600,150 L680,135" stroke="${C.ink}" stroke-width="7"/><path d="M680,135 L760,125" stroke="${C.red}" stroke-width="7"/>`;
    s += T(700, 112, `북방파제 연장 280 m (${d.harborYear}년)`, { size: 13, fill: C.red, bold: 1 });
    s += `<path d="M610,205 L660,230" stroke="${C.ink}" stroke-width="7"/>`;
    s += `<path d="M560,140 C575,128 600,124 612,132" fill="none" stroke="#e6c27a" stroke-width="10" opacity=".9"/>` + T(520, 120, '모래 쌓임 → 준설', { size: 12, fill: '#9a7a2a' });
    s += T(400, 420, '솔밭해변', { bold: 1, size: 17 }) + `<path d="M577,300 C560,350 530,410 512,500" fill="none" stroke="${C.red}" stroke-width="5"/>`;
    s += T(330, 548, '모래골해변 (남쪽 약 3 km) ↓', { size: 13, fill: C.sub });
    [[700, 60], [720, 230], [680, 380]].forEach(([x, y]) => { s += `<path d="M${x},${y} L${x - 30},${y + 90}" stroke="${C.blue}" stroke-width="5" marker-end="url(#ar)"/>`; });
    s += `<defs><marker id="ar" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" refX="9" refY="9" orient="auto"><path d="M0,0 L18,9 L0,18 Z" fill="${C.blue}"/></marker></defs>`;
    s += T(760, 300, '우세 연안류', { fill: C.blue, bold: 1 }) + T(760, 322, '(겨울 북동 파랑)', { size: 13, fill: C.blue });
    s += `<g transform="translate(40,410)"><rect x="-10" y="-22" width="200" height="110" fill="#fff" stroke="#c9cdd2"/>${T(0, 0, '범례', { size: 13, bold: 1 })}<line x1="0" y1="20" x2="30" y2="20" stroke="#7fa9cc" stroke-dasharray="6 4"/>${T(38, 25, '등심선(수심)', { size: 12 })}<line x1="0" y1="44" x2="30" y2="44" stroke="#c9b48a"/>${T(38, 49, '등고선', { size: 12 })}<line x1="0" y1="68" x2="30" y2="68" stroke="${C.blue}" stroke-width="4"/>${T(38, 73, '연안류', { size: 12 })}</g>`;
    s += north(W - 40, 60) + `<rect x="1" y="1" width="${W - 2}" height="${Hh - 2}" fill="none" stroke="#5d6063" stroke-width="2"/>` + T(16, Hh - 14, '도식 지도 · 축척 없음 · 자료: 솔밭군 연안관리계획(2024)', { size: 12, fill: C.sub });
    return s + `</svg>`;
  }
  function seaLevel() {
    const obs = []; for (let y = 1990; y <= 2025; y++) obs.push([y, ((y - 1990) * 3.4 + 4 * Math.sin(y * 1.7)) / 10]);
    const lo = [[2025, 11.9], [2050, 20], [2075, 30], [2100, 40]], hi = [[2025, 11.9], [2050, 28], [2075, 48], [2100, 72]];
    return chart({ x0: 1990, x1: 2100, xs: 10, xl: 1, y0: 0, y1: 80, ys: 10, ylab: '1990년 대비 해수면 (cm)', xlab: '연도', h: 420,
      series: [{ pts: obs, color: C.blue, label: '관측 (동해안 조위소 평균, 가상)' }, { pts: [[2025, 11.9], [2100, 56]], color: C.amber, dash: 1, label: '전망 중간값' }], bands: [{ lo, hi, color: C.amber }], src: '자료: 가상 — 동해안 관측·전망 범위를 참고해 만듦' });
  }
  function nourChart(d) {
    return chart({ x0: 2014, x1: 2025, xs: 1, y0: 0, y1: Math.ceil((Math.max(...d.series.map(s => s[1])) + 6) / 10) * 10, ys: 5, ylab: '여름(8월) 해변 폭, 측정선 P (m)', xlab: '연도', h: 440,
      series: [{ pts: d.series, color: '#2f5f8a', dots: 1 }], notes: d.nour.map(n => ({ x: n.y - 0.15, t: `양빈 ${n.vol}천 ㎥ (그해 6월)` })), src: '자료: 솔밭군 연안정비 사업 기록, 해마다 8월 측량' });
  }
  function sandSupply(d) {
    return bars({ y1: 8, ys: 1, ylab: '솔내 하구 모래 공급 추정 (만 ㎥/년)', h: 380, src: '자료: 솔내 유량·하상 측량으로 추정(오차 ±30%)',
      items: [['1975–84', 6.1], ['1985–94', 5.8], [`${d.damYear - 3}–${d.damYear - 1}`, 5.4], [`${d.damYear + 1}–${d.damYear + 5}`, 3.1, '#c9893a'], ['2005–14', 2.7, '#c9893a'], ['2015–24', 2.5, '#c9893a']] });
  }
  function rain() {
    const m = [['1월', 62], ['2월', 58], ['3월', 71], ['4월', 80], ['5월', 92], ['6월', 128], ['7월', 241], ['8월', 262], ['9월', 205], ['10월', 96], ['11월', 70], ['12월', 48]];
    return bars({ y1: 300, ys: 50, ylab: '솔밭 월평균 강수량 (mm, 1991–2020)', items: m, h: 360, src: '자료: 솔밭 기상관측소 평년값(가상)' });
  }
  root.FIGS = { photo, profile, harbor, groin, seaLevel, nourChart, sandSupply, rain };
})(typeof window !== 'undefined' ? window : globalThis);
