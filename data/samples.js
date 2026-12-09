/* 표본 — 모두 가상 기관(한결기록원)의 가상 비밀문서 대장입니다. 실존 자료와 관계가 없습니다. */

const BAD_KO = `문서ID,문서명,등급,등급근거,등급표시,취급인가,보관용기,복제·복사,생산일,예고문,재분류검토일,처리기록
CM-01,2026년 정기 보안감사 결과보고,Ⅰ급,보안업무규정 시행규칙 제16조에 따른 세부분류지침 4-2,있음,Ⅰ급,이중 철제캐비닛,출력 기록 있음,2026-03-12,2029-06-30 · 파기,2026-06-18,-
CM-02,국외 기록교류 협정 추진 계획,Ⅱ급,없음,없음,Ⅲ급,개방서가,미기록,2024-05-09,없음,2024-05-30,없음
CM-03,기록물 보존시설 출입통제 현황,Ⅲ급,보안업무규정 시행규칙 제16조 대외비,있음,Ⅲ급,잠금장치 캐비닛,사본번호·예고문 기재,2025-11-04,2027-12-31 · 이관,2026-07-02,-
CM-04,내부 감사 지적사항 조치계획,Ⅱ급,보안업무규정 제15조에 따른 재분류 결과 유지,있음,Ⅱ급,금고,생산자 허가 후 복사,2023-02-17,2025-12-31 · 일반문서 재분류,2024-11-20,없음
CM-05,개인정보 처리 위탁 실태 점검 결과,Ⅲ급,지침,있음,Ⅱ급,서가,사본번호 기재,2026-05-21,2030-05-20,2026-05-22,-
CM-06,비밀기록물 이관 계획(안),Ⅳ급,분류 검토 중,없음,없음,책상 서랍,-,2026-08-01,,,`;

const CLEAN_KO = `문서ID,문서명,등급,등급근거,등급표시,취급인가,보관용기,복제·복사,생산일,예고문,재분류검토일,처리기록
CM-01,2026년 정기 보안감사 결과보고,Ⅰ급,보안업무규정 시행규칙 제16조에 따른 세부분류지침 4-2,있음,Ⅰ급,금고,생산자 허가 후 사본번호 기재,2026-03-12,2029-06-30 · 파기,2026-06-18,-
CM-02,국외 기록교류 협정 추진 계획,Ⅱ급,기록정책과 세부분류지침 3-1에 따른 비밀 분류,있음,Ⅱ급,이중 철제캐비닛,사본번호·예고문 기재,2026-02-04,2028-12-31 · 이관,2026-06-20,-
CM-03,기록물 보존시설 출입통제 현황,Ⅲ급,보안업무규정 시행규칙 제16조에 따른 대외비,있음,Ⅲ급,잠금장치 캐비닛,사본번호·예고문 기재,2025-11-04,2027-12-31 · 일반문서 재분류,2026-07-02,-
CM-04,내부 감사 지적사항 조치계획,Ⅱ급,보안업무규정 제15조에 따른 재분류 결과 유지,있음,Ⅱ급,금고,생산자 허가 후 사본번호 기재,2024-01-17,2025-12-31 · 파기,2026-11-20,2026-01-15 파기 완료
CM-05,기록물 보존시설 점검 일지,Ⅲ급,시설보안팀 세부분류지침 2-3,있음,Ⅲ급,잠금장치 캐비닛,사본번호·예고문 기재,2026-05-21,2030-05-20 · 이관,2026-11-25,-
CM-06,일반 문서 배포 목록,일반,비밀 분류 대상 아님,없음,없음,공용 서가,기록 없음,2026-08-01,,-,`;

const BAD_EN = `Document ID,Document,Grade,Basis,Marking,Clearance,Storage,Copy control,Created,Notice,Re-reviewed,Disposal
CM-01,2026 annual security audit report,Class I,Sub-classification guide 4-2 under Rule 16,Yes,Class I,Double steel cabinet,Print log kept,2026-03-12,2029-06-30 · destroy,2026-06-18,-
CM-02,Plan for an overseas records exchange agreement,Class II,none,no,Class III,Open shelving,unlogged,2024-05-09,none,2024-05-30,none
CM-03,Access control at the preservation facility,Class III,Restricted under Rule 16 of the Enforcement Rules,yes,Class III,Locking cabinet,Copy number and notice recorded,2025-11-04,2027-12-31 · transfer,2026-07-02,-
CM-04,Action plan for internal audit findings,Class II,Kept after re-classification under Article 15,yes,Class II,Safe,Authorised copy with copy number,2023-02-17,2025-12-31 · reclassify as ordinary,2024-11-20,none
CM-05,Personal data outsourcing inspection result,Class III,guide,yes,Class II,Shelving,Copy number recorded,2026-05-21,2030-05-20,2026-05-22,-
CM-06,Draft plan for transferring classified records,Class IV,under review,no,none,Desk drawer,-,2026-08-01,,,`;

const CLEAN_EN = `Document ID,Document,Grade,Basis,Marking,Clearance,Storage,Copy control,Created,Notice,Re-reviewed,Disposal
CM-01,2026 annual security audit report,Class I,Sub-classification guide 4-2 under Rule 16,yes,Class I,Safe,Authorised copy with copy number,2026-03-12,2029-06-30 · destroy,2026-06-18,-
CM-02,Plan for an overseas records exchange agreement,Class II,Classified under records policy guide 3-1,yes,Class II,Double steel cabinet,Copy number and notice recorded,2026-02-04,2028-12-31 · transfer,2026-06-20,-
CM-03,Access control at the preservation facility,Class III,Restricted under Rule 16 of the Enforcement Rules,yes,Class III,Locking cabinet,Copy number and notice recorded,2025-11-04,2027-12-31 · reclassify as ordinary,2026-07-02,-
CM-04,Action plan for internal audit findings,Class II,Kept after re-classification under Article 15,yes,Class II,Safe,Authorised copy with copy number,2024-01-17,2025-12-31 · destroy,2026-11-20,Destroyed 2026-01-15
CM-05,Preservation facility inspection log,Class III,Facility security guide 2-3,yes,Class III,Locking cabinet,Copy number and notice recorded,2026-05-21,2030-05-20 · transfer,2026-11-25,-
CM-06,Ordinary distribution list,Ordinary,Not subject to classification,no,none,Shared shelving,No copies taken,2026-08-01,,-,`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
