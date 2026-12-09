import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, dayDiff, gradeRank, clearanceRank,
  storageKind, copyKind, markingKind, noticeKind, disposalKind, rowVerdict,
  gradeOf, toCsv, AXES, VERSION, RULE_DATE, REVIEW_DAYS,
} from "../assets/classmark.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const TODAY = "2026-12-09T12:00:00Z";
const run = (t) => analyze(t, { today: TODAY });

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"Ⅰ급, 대외비",CM-01,있음', ",")).toEqual(["Ⅰ급, 대외비", "CM-01", "있음"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("문서명\t문서ID\n보안감사 결과보고\tCM-01");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("CM-01");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("관리번호,제목,비밀등급,분류근거,비밀표시,취급자인가,보관장소,복사기록,작성일,보호기간,검토일,처리\nCM-09,시험 문서,Ⅱ급,지침 3-1,있음,Ⅱ급,금고,사본번호 기재,2026-01-02,2028-12-31 파기,2026-06-01,-");
    expect(t.rows[0].id).toBe("CM-09");
    expect(t.rows[0].doc).toBe("시험 문서");
    expect(t.rows[0].gradeRaw).toBe("Ⅱ급");
    expect(t.rows[0].reviewRaw).toBe("2026-06-01");
  });
});

describe("값 해석", () => {
  it("등급을 숫자로 가른다", () => {
    expect(gradeRank("Ⅰ급")).toBe(3);
    expect(gradeRank("1급")).toBe(3);
    expect(gradeRank("로마자 I")).toBeNull();
    expect(gradeRank("Ⅱ")).toBe(2);
    expect(gradeRank("3급")).toBe(1);
    expect(gradeRank("일반")).toBe(0);
    expect(gradeRank("Class I")).toBe(3);
    expect(gradeRank("Ⅳ급")).toBeNull();
    expect(gradeRank("")).toBeNull();
  });
  it("취급 인가를 숫자로 가른다", () => {
    expect(clearanceRank("Ⅰ급")).toBe(3);
    expect(clearanceRank("Ⅲ급")).toBe(1);
    expect(clearanceRank("없음")).toBe(0);
    expect(clearanceRank("none")).toBe(0);
    expect(clearanceRank("")).toBeNull();
  });
  it("보관 용기의 잠금 여부를 가른다", () => {
    expect(storageKind("금고", 3)).toBe("vault");
    expect(storageKind("이중 철제캐비닛", 2)).toBe("locked");
    expect(storageKind("Double steel cabinet", 2)).toBe("locked");
    expect(storageKind("개방서가", 2)).toBe("open");
    expect(storageKind("책상 서랍", 3)).toBe("open");
    expect(storageKind("", 3)).toBe("missing");
  });
  it("복제·복사 통제를 가른다", () => {
    expect(copyKind("생산자 허가 후 사본번호 기재", 3)).toBe("authorized");
    expect(copyKind("사본번호·예고문 기재", 2)).toBe("logged");
    expect(copyKind("미기록", 2)).toBe("none");
    expect(copyKind("", 1)).toBe("missing");
  });
  it("등급 표시를 가른다", () => {
    expect(markingKind("있음")).toBe("present");
    expect(markingKind("각 면 붉은색")).toBe("present");
    expect(markingKind("일부")).toBe("partial");
    expect(markingKind("없음")).toBe("missing");
  });
  it("예고문의 날짜와 처리를 함께 본다", () => {
    expect(noticeKind("2029-06-30 · 파기")).toMatchObject({ kind: "ok" });
    expect(noticeKind("2029-06-30").kind).toBe("nokind");
    expect(noticeKind("파기").kind).toBe("nodate");
    expect(noticeKind("없음").kind).toBe("missing");
    expect(noticeKind("2027-12-31 · reclassify as ordinary").kind).toBe("ok");
  });
  it("처리 기록을 가른다", () => {
    expect(disposalKind("2026-01-15 파기 완료")).toBe("done");
    expect(disposalKind("Destroyed 2026-01-15")).toBe("done");
    expect(disposalKind("미처리")).toBe("pending");
    expect(disposalKind("")).toBe("missing");
  });
  it("날짜를 읽는다", () => {
    expect(parseDate("2026-11-30").toISOString().slice(0, 10)).toBe("2026-11-30");
    expect(parseDate("2026년 11월 30일").toISOString().slice(0, 10)).toBe("2026-11-30");
    expect(parseDate("없음")).toBeNull();
    expect(dayDiff(parseDate("2026-11-30"), parseDate("2026-12-09"))).toBe(9);
  });
});

describe("표본 판정", () => {
  it("손볼 대장은 66.7 C", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.score).toBe(66.7);
    expect(r.grade).toBe("C");
    expect(r.band).toBe("poor");
  });
  it("여덟 신호의 합이 점수다", () => {
    const r = run(SAMPLE_BAD_KO);
    const sum = AXES.reduce((s, a) => s + r.axes[a.key], 0);
    expect(Math.round(sum * 10) / 10).toBe(r.score);
    expect(Object.keys(r.axes).length).toBe(8);
  });
  it("지적 13건 · 높음 7 · 보통 6", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.findings.length).toBe(13);
    expect(r.stats.highCount).toBe(7);
    expect(r.stats.medCount).toBe(6);
    expect(r.stats.lowCount).toBe(0);
  });
  it("지적은 행 번호를 남긴다", () => {
    const r = run(SAMPLE_BAD_KO);
    const low = r.findings.find((f) => f.code === "clearance_low");
    expect(low.rows).toEqual([2]);
    const store = r.findings.find((f) => f.code === "storage_weak");
    expect(store.rows).toEqual([1]);
  });
  it("등급을 지킨 대장은 100.0 A+", () => {
    const r = run(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.stats.avgRow).toBe(100);
  });
  it("영문 표본도 같은 규칙으로 판정한다", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(69);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
    expect(run(SAMPLE_CLEAN_EN).findings.length).toBe(0);
  });
  it("행 점수와 통계가 맞는다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.rowScore.map((x) => x.score)).toEqual([88, 49, 100, 88, 84, 87]);
    expect(r.stats.avgRow).toBe(82.7);
    expect(r.stats.worst.score).toBe(49);
    expect(r.stats.graded).toBe(5);
    expect(r.stats.topSecret).toBe(1);
    expect(r.stats.vaulted).toBe(0);
    expect(r.stats.overdue).toBe(1);
    expect(r.stats.staleReview).toBe(2);
  });
  it("판정 문구를 가른다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(rowVerdict(r.rows[0])).toBe("weakstorage");
    expect(rowVerdict(r.rows[1])).toBe("nobasis");
    expect(rowVerdict(r.rows[2])).toBe("ok");
    expect(rowVerdict(r.rows[5])).toBe("nograde");
    expect(rowVerdict(r.rows[3], { today: TODAY })).toBe("overdue");
    expect(rowVerdict(r.rows[4], { today: TODAY })).toBe("weakstorage");
  });
  it("오늘 날짜가 바뀌어도 기한 판정이 흔들리지 않는다", () => {
    const r = analyze(SAMPLE_BAD_KO, { today: "2026-12-31T12:00:00Z" });
    expect(r.stats.overdue).toBe(1);
    const r2 = analyze(SAMPLE_CLEAN_KO, { today: "2027-03-01T12:00:00Z" });
    expect(r2.findings.some((f) => f.code === "disposal_pending")).toBe(false);
  });
});

describe("등급·내보내기", () => {
  it("점수 등급을 가른다", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(66.7)).toBe("C");
    expect(gradeOf(10)).toBe("D");
  });
  it("CSV는 행과 점수를 담는다", () => {
    const csv = toCsv(run(SAMPLE_BAD_KO), "ko");
    expect(csv.split("\n")[0]).toContain("문서명");
    expect(csv).toContain("CM-02");
    expect(csv.trim().split("\n").length).toBe(7);
  });
  it("규칙 날짜와 버전을 싣는다", () => {
    const r = run(SAMPLE_BAD_KO);
    expect(r.ruleDate).toBe(RULE_DATE);
    expect(r.version).toBe(VERSION);
    expect(REVIEW_DAYS).toBe(365);
  });
});
