// 서버 연결 설정 ─────────────────────────────────────────────
// 시험 서버(node server.js): MULGUBI_GAS를 빈 칸('')으로 두면 같은 주소의 /api 를 씀.
// 수업용 Google Apps Script: 배포하고 받은 웹 앱 주소를 따옴표 안에 넣음.
//   예: const MULGUBI_GAS = 'https://script.google.com/macros/s/XXXX/exec';
const MULGUBI_GAS = 'https://script.google.com/macros/s/AKfycbwzL9XvH1FvCCblxxXJj__m4IKq9tBOxSfTpv2g8VMuyfdi-ScIAcdRG2TllQgg1OC4oA/exec';
// ────────────────────────────────────────────────────────────
const API_BASE = window.MULGUBI_API || MULGUBI_GAS || '/api';
const ON_GAS = API_BASE !== '/api';
const POLL_FAST = ON_GAS ? 3500 : 2500;   // 대기실·퀴즈·관문·갈리는 판단처럼 교수 진행을 기다릴 때
const POLL_SLOW = ON_GAS ? 12000 : 5000;  // 혼자 문제 푸는 동안
async function api(o){
  const r = await fetch(API_BASE, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) });
  return r.json();
}
