// 통합과학2(미래엔) 단원 구조 데이터 — 실제 교과서 차례 기준으로 확인함
// 이 파일만 수정하면 홈 대시보드, 네비게이션, 진도율 계산이 모두 자동 반영됩니다.
// chapter: 중단원(교과서 "1.", "2." 대제목) 표기용. subs 순서는 교과서 순서와 동일.

const UNITS = [
  {
    id: "1",
    title: "Ⅰ. 변화와 다양성",
    color: "#2e7d63",
    subs: [
      { id: "1-1", title: "지질 시대의 환경과 생물 변화", chapter: "1. 환경 변화와 생물다양성" },
      { id: "1-2", title: "생물의 진화", chapter: "1. 환경 변화와 생물다양성" },
      { id: "1-3", title: "생물다양성과 보전", chapter: "1. 환경 변화와 생물다양성" },
      { id: "1-4", title: "산화와 환원", chapter: "2. 우리 주변의 변화" },
      { id: "1-5", title: "산과 염기", chapter: "2. 우리 주변의 변화" },
      { id: "1-6", title: "에너지의 흡수와 방출", chapter: "2. 우리 주변의 변화" }
    ],
    testId: "test-1",
    testTitle: "Ⅰ단원 확인 테스트"
  },
  {
    id: "2",
    title: "Ⅱ. 환경과 에너지",
    color: "#1f6f8b",
    subs: [
      { id: "2-1", title: "생물과 환경", chapter: "1. 생태계와 환경" },
      { id: "2-2", title: "생태계평형", chapter: "1. 생태계와 환경" },
      { id: "2-3", title: "지구 환경의 변화", chapter: "1. 생태계와 환경" },
      { id: "2-4", title: "태양 에너지의 생성과 전환", chapter: "2. 에너지" },
      { id: "2-5", title: "전기 에너지의 생산", chapter: "2. 에너지" },
      { id: "2-6", title: "에너지 효율과 지구 환경", chapter: "2. 에너지" }
    ],
    testId: "test-2",
    testTitle: "Ⅱ단원 확인 테스트"
  },
  {
    id: "3",
    title: "Ⅲ. 과학과 미래 사회",
    color: "#8a4baf",
    subs: [
      { id: "3-1", title: "과학의 유용성과 필요성", chapter: "1. 과학의 유용성과 빅데이터의 활용" },
      { id: "3-2", title: "빅데이터의 활용", chapter: "1. 과학의 유용성과 빅데이터의 활용" },
      { id: "3-3", title: "과학기술의 발전과 한계", chapter: "2. 과학기술의 발전과 윤리" },
      { id: "3-4", title: "과학 관련 사회적 쟁점과 과학 윤리", chapter: "2. 과학기술의 발전과 윤리" }
    ],
    testId: "test-3",
    testTitle: "Ⅲ단원 확인 테스트"
  }
];

// 소단원 id로 유닛/순서 정보를 찾는 헬퍼
function findSubContext(subId) {
  for (let uIdx = 0; uIdx < UNITS.length; uIdx++) {
    const unit = UNITS[uIdx];
    const sIdx = unit.subs.findIndex((s) => s.id === subId);
    if (sIdx !== -1) {
      const flat = [];
      UNITS.forEach((u) => u.subs.forEach((s) => flat.push({ ...s, unitId: u.id, unitTitle: u.title })));
      const flatIdx = flat.findIndex((s) => s.id === subId);
      return {
        unit,
        sub: unit.subs[sIdx],
        prev: flatIdx > 0 ? flat[flatIdx - 1] : null,
        next: flatIdx < flat.length - 1 ? flat[flatIdx + 1] : null,
        isLastInUnit: sIdx === unit.subs.length - 1
      };
    }
  }
  return null;
}
