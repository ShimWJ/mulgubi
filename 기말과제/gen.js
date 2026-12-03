// 솔밭해변 과제 — 학번으로 정해지는 자료값 (같은 학번 = 늘 같은 값)
// 학생 화면·교수 정답 화면·검사 스크립트가 같이 씀
(function (root) {
  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const r1 = x => Math.round(x * 10) / 10;

  function gen(id) {
    const R = rng(hash('솔밭-' + String(id).trim())), U = (a, b) => a + (b - a) * R(), J = d => U(-d, d);
    const k = U(0.88, 1.12);
    // 여름(8월) 해변 폭, 측정선 P 기준 (m)
    const w1985 = r1(62 * k + J(1.5)), w1995 = r1(w1985 - U(2, 4)), w2005 = r1(w1995 - U(5, 7.5)), w2025 = r1(Math.max(14, 20 * k + J(1)));
    const mid = (w2005 + w2025) / 2, w2015s = r1(mid + U(2, 4.5));
    const season = r1(U(6, 10)), w2015w = r1(w2015s - season);
    // 축척: 보통 사진은 50 m = 120 단위, 1995년 사진만 다름(함정)
    const scale = { normal: Math.round(U(115, 125)), y1995: Math.round(U(78, 88)) };
    const damYear = 1998 + Math.round(J(1)), harborYear = Math.max(damYear + 3, 2003 + Math.round(J(1)));
    // 여름 폭 연표 2014~2025 (양빈 반영) — 장기 추세 + 양빈 혹
    const nour = [{ y: 2018, gain: r1(U(12, 16)), vol: Math.round(U(36, 44)) }, { y: 2022, gain: r1(U(10, 14)), vol: Math.round(U(32, 40)) }];
    const dur = r1(U(1.6, 2.6)); // 양빈 효과가 사라지기까지 년
    const series = [];
    for (let y = 2014; y <= 2025; y++) {
      const base = y <= 2015 ? w2015s + (2015 - y) * (w2005 - w2015s) / 10 : w2015s + (y - 2015) * (w2025 - w2015s) / 10;
      let add = 0; nour.forEach(n => { if (y >= n.y) { const t = y - n.y; add += n.gain * Math.max(0, 1 - t / dur); } });
      series.push([y, r1(base + add)]);
    }
    const s2023 = series.find(s => s[0] === 2023)[1];
    const typhoonDrop = r1(U(8, 12)), w2023t = r1(Math.max(4, s2023 - typhoonDrop));
    const groin = { north: r1(U(8, 12)), south: r1(U(20, 30)), before: r1(U(45, 55)) };
    const cost = { nour: Math.round(U(26, 34)), groin: Math.round(U(100, 140)), retreat: Math.round(U(190, 250)), tour: Math.round(U(70, 90)), road: Math.round(U(8, 11)) };
    const oppose = Math.round(U(55, 70));
    const roadGap = Math.round(U(18, 24)); // 해변 뒤 끝에서 해안도로까지 (m)

    // ── 정답(측정·계산) ──
    const rate = (a, b, ya, yb) => r1((a - b) / (yb - ya) * 100) / 100; // 0.01 m 단위
    const ans = {
      w: { 1985: w1985, 1995: w1995, 2005: w2005, 2015: w2015w, 2025: w2025 },
      w2015corr: r1(w2015w + season),
      rateEarly: rate(w1985, w2005, 1985, 2005),
      rateLate: rate(w2005, w2025, 2005, 2025),
      trap2005_15: rate(w2005, w2015w, 2005, 2015), trap2015_25: rate(w2015w, w2025, 2015, 2025),
      corr2005_15: rate(w2005, w2015w + season, 2005, 2015), corr2015_25: rate(w2015w + season, w2025, 2015, 2025),
      yearsLeft: r1(w2025 / ((w2005 - w2025) / 20)),
      nourDur: dur, nour10: Math.round(10 / dur), nourCost10: Math.round(10 / dur) * cost.nour,
      trapIf1995normal: r1(w1995 * scale.y1995 / scale.normal) // 1995년 사진에 보통 축척을 쓰면 나오는 틀린 값
    };
    ans.ratio = r1(ans.rateLate / ans.rateEarly);
    return { id: String(id).trim(), k, w1985, w1995, w2005, w2015s, w2015w, w2025, season, scale, damYear, harborYear, nour, dur, series, s2023, typhoonDrop, w2023t, groin, cost, oppose, roadGap, ans,
      code: (hash('검증-' + String(id).trim()) % 9000 + 1000) };
  }
  root.SOLBAT = { gen, hash };
  if (typeof module !== 'undefined') module.exports = root.SOLBAT;
})(typeof window !== 'undefined' ? window : globalThis);
