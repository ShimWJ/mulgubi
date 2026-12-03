// 솔밭해변 과제 — 자료 그림(SVG). 모든 값은 gen.js의 학생별 자료 d에서 옴
(function (root) {
  const C = { sea: '#cfe3f3', sea2: '#9fc4e3', sand: '#f1dfb0', land: '#cfe0b8', forest: '#9cbf86', road: '#b9b9b9', ink: '#1d1f22', sub: '#6b7076', grid: '#e3e6ea', red: '#d64545', blue: '#2f6bff', amber: '#c27c0e' };
  const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'start'}" font-weight="${o.bold ? 700 : 400}" ${o.extra || ''}>${s}</text>`;
  const north = (x, y) => `<g transform="translate(${x},${y})"><path d="M0,-22 L8,6 L0,0 L-8,6 Z" fill="${C.ink}"/>${T(0, 24, 'N', { anchor: 'middle', size: 14, bold: 1 })}</g>`;
  const scaleBar = (x, y, units) => `<g><rect x="${x - 8}" y="${y - 24}" width="${units + 70}" height="38" fill="#fff" opacity=".85" rx="4"/><rect x="${x}" y="${y - 6}" width="${units / 2}" height="8" fill="${C.ink}"/><rect x="${x + units / 2}" y="${y - 6}" width="${units / 2}" height="8" fill="#fff" stroke="${C.ink}"/>${T(x, y - 10, '0', { size: 12 })}${T(x + units, y - 10, '50 m', { size: 12, anchor: 'middle' })}</g>`;
  // 물가선: 측정선(yP)에서 정확히 xw, 나머지는 살짝 구불
  function shore(xw, h, yP, amp = 7) {
    let p = '';
    for (let y = 0; y <= h; y += 10) { const dy = y - yP; const x = xw + amp * Math.sin(dy / 38) + amp * 0.5 * Math.sin(dy / 17); p += (y ? ' L' : 'M') + x.toFixed(1) + ',' + y; }
    return p;
  }
  // 항공사진(도식): 해변 뒤 끝(소나무 숲 경계)은 고정, 물가가 움직임
  function photo(d, o) {
    const W = 720, H = 440, yP = 220, upm = o.scale / 50, X0 = 300, xw = X0 + o.width * upm, xr = X0 - d.roadGap * upm;
    const sp = shore(xw, H, yP);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="fig" data-ruler="1" xmlns="http://www.w3.org/2000/svg">`;
    s += `<rect width="${W}" height="${H}" fill="${C.land}"/>`;
    // 도로 왼쪽: 마을·밭(옅은 색), 도로, 도로와 모래사장 사이: 소나무 숲
    for (let i = 0; i < 9; i++) s += `<rect x="${20 + (i % 3) * ((xr - 60) / 3)}" y="${40 + Math.floor(i / 3) * 130}" width="${(xr - 80) / 3}" height="100" fill="#e3ecd2" stroke="#d2dcc0"/>`;
    s += T((xr - 16) / 2, H - 40, '마을·밭', { size: 13, anchor: 'middle', fill: C.sub });
    s += `<rect x="${xr - 16}" y="0" width="16" height="${H}" fill="${C.road}"/><line x1="${xr - 8}" y1="0" x2="${xr - 8}" y2="${H}" stroke="#fff" stroke-dasharray="14 12" stroke-width="2"/>`;
    s += `<rect x="${xr}" y="0" width="${X0 - xr}" height="${H}" fill="#b5d19f"/>`;
    for (let i = 0; i < 40; i++) { const x = xr + 6 + ((i * 7919) % 997) / 997 * (X0 - xr - 12), y = 8 + i * (H - 16) / 40; s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${5 + (i % 3) * 2}" fill="#6f9e5a"/>`; }
    s += `<path d="${sp} L${W},${H} L${W},0 Z" fill="${C.sea}"/>`;
    s += `<path d="M${X0},0 L${X0},${H} ${sp.replace('M', 'L').split(' ').reverse().join(' ')} Z" fill="${C.sand}"/>`;
    s += `<path d="${sp}" fill="none" stroke="${C.sea2}" stroke-width="3"/>`;
    for (let k = 1; k <= 3; k++) s += `<path d="${shore(xw + 30 * k, H, yP, 9)}" fill="none" stroke="#fff" stroke-width="1.5" opacity="${0.8 - k * 0.2}"/>`;
    s += `<line x1="${xr - 40}" y1="${yP}" x2="${Math.min(W - 20, xw + 160)}" y2="${yP}" stroke="${C.red}" stroke-width="2" stroke-dasharray="8 6"/>${T(xr - 36, yP - 8, '측정선 P', { fill: C.red, size: 14, bold: 1 })}`;
    s += T(xr - 8, 22, '해안도로', { size: 12, anchor: 'middle', fill: C.sub });
    s += `<line x1="${X0}" y1="0" x2="${X0}" y2="${H}" stroke="#2e6b3a" stroke-width="3"/>`;
    s += `<rect x="${X0 - 92}" y="${H - 64}" width="184" height="24" fill="#fff" opacity=".92" rx="4"/>` + T(X0, H - 47, '◀ 소나무 숲 │ 모래사장 ▶', { size: 13, anchor: 'middle', fill: '#2e6b3a', bold: 1 });
    s += T(X0 + 6, yP + 24, '숲 경계(폭 재는 기준)', { size: 12, fill: '#2e6b3a', bold: 1 });
    s += T(W - 60, 40, '바다', { size: 16, fill: '#3b6d99' });
    s += north(W - 40, 80) + scaleBar(24, H - 22, o.scale);
    s += `<rect x="16" y="12" width="${o.label.length * 15 + 20}" height="30" fill="#fff" opacity=".9" rx="4"/>${T(26, 33, o.label, { bold: 1 })}`;
    return s + `</svg>`;
  }
  // 꺾은선 그래프
  function chart(o) {
    const W = 1000, H = o.h || 440, L = 80, R = 30, Tp = 40, B = 60, pw = W - L - R, ph = H - Tp - B;
    const X = v => L + (v - o.x0) / (o.x1 - o.x0) * pw, Y = v => Tp + (1 - (v - o.y0) / (o.y1 - o.y0)) * ph;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="fig" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#fff"/>`;
    for (let v = o.y0; v <= o.y1 + 1e-9; v += o.ys) s += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="${C.grid}"/>` + T(L - 10, Y(v) + 5, +v.toFixed(2), { anchor: 'end', size: 13, fill: C.sub });
    for (let v = o.x0; v <= o.x1 + 1e-9; v += o.xs) s += `<line x1="${X(v)}" y1="${Tp}" x2="${X(v)}" y2="${H - B}" stroke="${C.grid}"/>` + ((Math.round((v - o.x0) / o.xs) % (o.xl || 1)) === 0 ? T(X(v), H - B + 22, v, { anchor: 'middle', size: 13, fill: C.sub }) : '');
    if (o.zero !== undefined) s += `<line x1="${L}" y1="${Y(o.zero)}" x2="${W - R}" y2="${Y(o.zero)}" stroke="${C.sea2}" stroke-width="2"/>`;
    (o.bands || []).forEach(b => { s += `<path d="${b.lo.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ',' + Y(p[1])).join(' ')} ${b.hi.slice().reverse().map(p => 'L' + X(p[0]) + ',' + Y(p[1])).join(' ')} Z" fill="${b.color}" opacity=".18"/>`; });
    o.series.forEach(se => {
      s += `<path d="${se.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ',' + Y(p[1])).join(' ')}" fill="none" stroke="${se.color}" stroke-width="3" ${se.dash ? 'stroke-dasharray="8 6"' : ''}/>`;
      if (se.dots) se.pts.forEach(p => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5" fill="${se.color}"/>`; });
    });
    (o.notes || []).forEach(n => { s += `<line x1="${X(n.x)}" y1="${Tp}" x2="${X(n.x)}" y2="${H - B}" stroke="${C.amber}" stroke-dasharray="4 4"/>` + T(X(n.x) + 6, Tp + 16 + (n.dy || 0), n.t, { size: 13, fill: C.amber, bold: 1 }); });
    s += T(L, 24, o.ylab, { size: 14, fill: C.sub }) + T(W - R, H - 12, o.xlab, { size: 14, fill: C.sub, anchor: 'end' });
    let lx = L + 20; o.series.filter(se => se.label).forEach(se => { s += `<line x1="${lx}" y1="${H - 18}" x2="${lx + 30}" y2="${H - 18}" stroke="${se.color}" stroke-width="3" ${se.dash ? 'stroke-dasharray="8 6"' : ''}/>` + T(lx + 38, H - 13, se.label, { size: 13 }); lx += 60 + se.label.length * 14; });
    return s + `</svg>`;
  }
  function bars(o) {
    const W = 1000, H = o.h || 380, L = 80, R = 30, Tp = 40, B = 60, pw = W - L - R, ph = H - Tp - B, n = o.items.length, bw = pw / n * 0.6;
    const Y = v => Tp + (1 - v / o.y1) * ph;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="fig" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#fff"/>`;
    for (let v = 0; v <= o.y1 + 1e-9; v += o.ys) s += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="${C.grid}"/>` + T(L - 10, Y(v) + 5, v, { anchor: 'end', size: 13, fill: C.sub });
    o.items.forEach((it, i) => { const x = L + pw / n * (i + 0.5) - bw / 2; s += `<rect x="${x}" y="${Y(it[1])}" width="${bw}" height="${Y(0) - Y(it[1])}" fill="${it[2] || C.blue}" rx="3"/>` + T(x + bw / 2, H - B + 22, it[0], { anchor: 'middle', size: 13, fill: C.sub }); });
    return s + T(L, 24, o.ylab, { size: 14, fill: C.sub }) + `</svg>`;
  }
  // 해변 단면 (2015년, 측정선 P): 해변 뒤 끝 0 m에서 바다 쪽으로
  function profile(d) {
    const line = w => [[0, 3.4], [w * 0.3, 2.6], [w, 0], [w + 12, -1.4], [w + 30, -2.6], [90, -3]];
    return chart({ x0: 0, x1: 90, xs: 5, xl: 2, y0: -3, y1: 4, ys: 1, zero: 0, ylab: '높이 (m, 평균 해수면 0)', xlab: '해변 뒤 끝(소나무 숲 경계)에서 바다 쪽 거리 (m)',
      series: [{ pts: line(d.w2015s), color: C.amber, label: '2015년 8월' }, { pts: line(d.w2015w), color: C.blue, dash: 1, label: '2015년 2월' }] });
  }
  // 송포항·솔내·연안류 지도
  function harbor(d) {
    const W = 1000, H = 560;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="fig" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="${C.land}"/>`;
    s += `<path d="M560,0 C540,120 600,170 590,230 C585,300 520,400 500,560 L${W},560 L${W},0 Z" fill="${C.sea}"/>`;
    s += `<path d="M560,0 C540,120 600,170 590,230 C585,300 520,400 500,560" fill="none" stroke="${C.sand}" stroke-width="18"/>`;
    s += `<path d="M120,70 C260,60 380,95 556,80" fill="none" stroke="${C.sea2}" stroke-width="10"/>` + T(200, 58, '솔내', { fill: '#3b6d99', bold: 1 });
    s += T(150, 40, `상류 댐 (${d.damYear}년 완공) ↖`, { size: 13, fill: C.sub });
    s += `<rect x="560" y="150" width="60" height="50" fill="#d8d8d8"/>` + T(470, 180, '송포항', { bold: 1 });
    s += `<path d="M600,150 L680,135" stroke="${C.ink}" stroke-width="7"/><path d="M680,135 L760,125" stroke="${C.red}" stroke-width="7"/>`;
    s += T(700, 112, `북방파제 연장 280 m (${d.harborYear}년)`, { size: 13, fill: C.red, bold: 1 });
    s += `<path d="M610,205 L660,230" stroke="${C.ink}" stroke-width="7"/>`;
    s += T(400, 420, '솔밭해변', { bold: 1, size: 17 }) + `<path d="M577,300 C560,350 530,410 512,500" fill="none" stroke="${C.red}" stroke-width="5"/>`;
    s += T(330, 548, '모래골해변 (남쪽 약 3 km) ↓', { size: 13, fill: C.sub });
    [[700, 60], [720, 230], [680, 380]].forEach(([x, y]) => { s += `<path d="M${x},${y} L${x - 30},${y + 90}" stroke="${C.blue}" stroke-width="5" marker-end="url(#ar)"/>`; });
    s += `<defs><marker id="ar" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" refX="9" refY="9" orient="auto"><path d="M0,0 L18,9 L0,18 Z" fill="${C.blue}"/></marker><marker id="ar0" markerWidth="1" markerHeight="1"><path d="M0,0 L10,5 L0,10 Z" fill="${C.blue}"/></marker></defs>`;
    s += T(760, 300, '우세 연안류', { fill: C.blue, bold: 1 }) + T(760, 322, '(겨울 북동 파랑)', { size: 13, fill: C.blue });
    s += north(W - 40, 60) + `<rect x="16" y="${H - 44}" width="330" height="30" fill="#fff" opacity=".9" rx="4"/>` + T(26, H - 23, '도식 지도 · 축척 없음', { size: 13, fill: C.sub });
    return s + `</svg>`;
  }
  // 모래골해변 돌제 전후
  function groin(d, after) {
    const W = 780, H = 440, upm = d.scale.normal / 50, X0 = 260, yG = 220;
    const wn = after ? d.groin.before + d.groin.north : d.groin.before, ws = after ? d.groin.before - d.groin.south : d.groin.before;
    const xn = X0 + wn * upm, xs = X0 + ws * upm;
    let p = '';
    // 물가선: 북쪽은 xn, 돌제 아래 60 단위에 걸쳐 xs로 바뀜. 흔들림은 측정선(120, 330)에서 0
    for (let y = 0; y <= H; y += 5) {
      let x = !after || y <= yG ? xn : xs + (xn - xs) * Math.max(0, 1 - (y - yG) / 60) * 0.6;
      x += 5 * Math.sin(Math.PI * (y - 120) / 210);
      p += (y ? ' L' : 'M') + x.toFixed(1) + ',' + y;
    }
    let s = `<svg viewBox="0 0 ${W} ${H}" class="fig" data-ruler="1" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="${C.land}"/>`;
    s += `<rect x="${X0 - 30}" y="0" width="30" height="${H}" fill="${C.forest}"/>`;
    const gl = `<line x1="${X0}" y1="0" x2="${X0}" y2="${H}" stroke="#2e6b3a" stroke-width="3"/>` + T(X0 - 6, H - 50, '숲 경계(기준)', { size: 12, anchor: 'end', fill: '#2e6b3a', bold: 1 });
    s += `<path d="${p} L${W},${H} L${W},0 Z" fill="${C.sea}"/>`;
    s += `<path d="M${X0},0 L${X0},${H} ${p.replace('M', 'L').split(' ').reverse().join(' ')} Z" fill="${C.sand}"/>`;
    s += `<path d="${p}" fill="none" stroke="${C.sea2}" stroke-width="3"/>`;
    if (after) s += `<rect x="${X0}" y="${yG - 6}" width="${(d.groin.before + 40) * upm}" height="12" fill="#7a7a7a"/>` + T(X0 + (d.groin.before + 42) * upm, yG + 5, '돌제', { bold: 1 });
    [[120, '측정선 N (돌제 북쪽)'], [330, '측정선 S (돌제 남쪽)']].forEach(([y, l]) => { s += `<line x1="${X0 - 40}" y1="${y}" x2="${W - 40}" y2="${y}" stroke="${C.red}" stroke-width="2" stroke-dasharray="8 6"/>` + T(X0 + 6, y - 8, l, { fill: C.red, size: 13, bold: 1 }); });
    s += gl;
    s += north(W - 40, 70) + scaleBar(24, H - 20, d.scale.normal);
    const lab = after ? '모래골해변 · 2020년 8월 (돌제 설치 10년 뒤)' : '모래골해변 · 2010년 8월 (돌제 설치 직전)';
    s += `<rect x="16" y="12" width="${lab.length * 14 + 20}" height="30" fill="#fff" opacity=".9" rx="4"/>` + T(26, 33, lab, { bold: 1 });
    return s + `</svg>`;
  }
  function seaLevel() {
    const obs = []; for (let y = 1990; y <= 2025; y++) obs.push([y, ((y - 1990) * 3.4 + 4 * Math.sin(y * 1.7)) / 10]);
    const lo = [[2025, 11.9], [2050, 20], [2075, 30], [2100, 40]], hi = [[2025, 11.9], [2050, 28], [2075, 48], [2100, 72]];
    return chart({ x0: 1990, x1: 2100, xs: 10, xl: 1, y0: 0, y1: 80, ys: 10, ylab: '1990년 대비 해수면 (cm)', xlab: '연도', h: 400,
      series: [{ pts: obs, color: C.blue, label: '관측 (동해안 조위소 평균, 가상)' }, { pts: [[2025, 11.9], [2100, 56]], color: C.amber, dash: 1, label: '전망 중간값' }], bands: [{ lo, hi, color: C.amber }] });
  }
  function nourChart(d) {
    return chart({ x0: 2014, x1: 2025, xs: 1, y0: 0, y1: Math.ceil((Math.max(...d.series.map(s => s[1])) + 6) / 10) * 10, ys: 5, ylab: '여름(8월) 해변 폭, 측정선 P (m)', xlab: '연도', h: 420,
      series: [{ pts: d.series, color: C.blue, dots: 1 }], notes: d.nour.map((n, i) => ({ x: n.y - 0.15, t: `양빈 ${n.vol}천 ㎥ (그해 6월)`, dy: i * 0 })) });
  }
  function sandSupply(d) {
    return bars({ y1: 8, ys: 1, ylab: '솔내 하구 모래 공급 추정 (만 ㎥/년)', h: 360,
      items: [['1975–84', 6.1], ['1985–94', 5.8], [`${d.damYear - 3}–${d.damYear - 1}`, 5.4], [`${d.damYear + 1}–${d.damYear + 5}`, 3.1, '#c27c0e'], ['2005–14', 2.7, '#c27c0e'], ['2015–24', 2.5, '#c27c0e']] });
  }
  function rain() {
    const m = [['1월', 62], ['2월', 58], ['3월', 71], ['4월', 80], ['5월', 92], ['6월', 128], ['7월', 241], ['8월', 262], ['9월', 205], ['10월', 96], ['11월', 70], ['12월', 48]];
    return bars({ y1: 300, ys: 50, ylab: '솔밭 월평균 강수량 (mm, 1991–2020)', items: m, h: 340 });
  }
  root.FIGS = { photo, profile, harbor, groin, seaLevel, nourChart, sandSupply, rain };
})(typeof window !== 'undefined' ? window : globalThis);
