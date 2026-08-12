// 공통 스크립트: 헤더/네비게이션 렌더링 + 진도(localStorage) 관리
// 모든 페이지는 data/units.js 다음에 이 파일을 로드해야 합니다.

const STORAGE_KEY = "ic2-progress-v1";

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function saveProgress(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// 소단원 학습 완료 표시
function markStudied(subId) {
  const data = loadProgress();
  data[subId] = data[subId] || {};
  data[subId].studied = true;
  saveProgress(data);
}

// 퀴즈 점수 저장 (마지막 결과로 갱신)
function saveQuizScore(subId, correct, total) {
  const data = loadProgress();
  data[subId] = data[subId] || {};
  data[subId].quiz = { correct, total };
  saveProgress(data);
}

function isStudied(subId) {
  const data = loadProgress();
  return !!(data[subId] && data[subId].studied);
}

// 루트 기준 상대경로 계산용 (pages/ 하위에서는 "../", 루트에서는 "")
function rootPrefix() {
  return location.pathname.includes("/pages/") ? "../" : "";
}

function renderHeader(activeId) {
  const mount = document.getElementById("site-header");
  if (!mount) return;
  const root = rootPrefix();
  let links = `<a href="${root}index.html" class="${activeId === "home" ? "active" : ""}">홈</a>`;
  UNITS.forEach((u) => {
    links += `<a href="${root}pages/${u.subs[0].id}.html" class="${activeId === u.id ? "active" : ""}">${u.title.split(". ")[1] || u.title}</a>`;
  });
  links += `<a href="${root}glossary.html" class="${activeId === "glossary" ? "active" : ""}">용어사전</a>`;
  links += `<a href="${root}mock-exam.html" class="${activeId === "mock" ? "active" : ""}">모의고사</a>`;

  mount.innerHTML = `
    <div class="site-header-inner">
      <a class="brand" href="${root}index.html"><span class="badge">통과2</span> 통합과학2 마스터</a>
      <nav class="top-nav">${links}</nav>
    </div>`;
}

// 개념 페이지 하단 네비게이션: 이전 = 이전 소단원의 "문제풀이", 다음(CTA) = 이 소단원의 "문제풀이"
function renderConceptNav(mountId, subId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;
  const ctx = findSubContext(subId);
  if (!ctx) return;
  let prevHtml;
  if (ctx.prev) {
    prevHtml = `<a href="${ctx.prev.id}-quiz.html"><span class="dir">← 이전 문제풀이</span>${ctx.prev.title}</a>`;
  } else {
    prevHtml = `<a href="../index.html"><span class="dir">← 홈으로</span>단원 목록</a>`;
  }
  const ctaHtml = `<a class="next cta" href="${subId}-quiz.html"><span class="dir">다음 →</span>문제 풀러 가기</a>`;
  mount.innerHTML = prevHtml + ctaHtml;
}

// 문제풀이 페이지 하단 네비게이션: 이전 = 이 소단원 개념으로 복귀, 다음 = 다음 소단원 개념(또는 단원 테스트)
function renderQuizNav(mountId, subId) {
  const mount = document.getElementById(mountId);
  if (!mount) return;
  const ctx = findSubContext(subId);
  if (!ctx) return;
  const backHtml = `<a href="${subId}.html"><span class="dir">← 개념 다시 보기</span>${ctx.sub.title}</a>`;
  let nextHtml;
  if (ctx.isLastInUnit) {
    nextHtml = `<a class="next" href="${ctx.unit.testId}.html"><span class="dir">다음 →</span>${ctx.unit.testTitle}</a>`;
  } else if (ctx.next) {
    nextHtml = `<a class="next" href="${ctx.next.id}.html"><span class="dir">다음 →</span>${ctx.next.title} 개념</a>`;
  } else {
    nextHtml = `<a class="next" href="../index.html"><span class="dir">다음 →</span>홈으로</a>`;
  }
  mount.innerHTML = backHtml + nextHtml;
}

function renderFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;
  mount.innerHTML = `2022 개정 교육과정 · 미래엔 통합과학2 기준으로 정리한 학습 자료입니다. 학습 진도는 이 브라우저에만 저장됩니다.`;
}
