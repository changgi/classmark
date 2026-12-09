/*!
 * app.js — Classmark 화면. 셈은 classmark.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, VERSION, RULE_DATE, REVIEW_DAYS,
  gradeRank, clearanceRank, storageKind, noticeKind, rowVerdict,
} from "./classmark.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `문서 ${NF.format(s.stats.rows)}건 · 등급 있음 ${NF.format(s.stats.graded)} · Ⅰ급 ${NF.format(s.stats.topSecret)} · 금고 보관 ${NF.format(s.stats.vaulted)} · 기한 지남 ${NF.format(s.stats.overdue)} · 규칙 ${s.ruleDate}`,
    empty: "등급 관리 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 문서명(또는 문서ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 실제 문서의 표시·용기와 대장이 맞는지 사람이 대조하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      basis_missing: { title: () => "등급을 붙인 근거가 없습니다", text: (d) => `${NF.format(d.n)}건에 등급 근거가 없습니다. 어떤 지침의 몇 항에 따라 그 등급이 되었는지 적어야 재분류 때 다시 판단할 수 있습니다.` },
      basis_short: { title: () => "근거가 너무 짧습니다", text: (d) => `${NF.format(d.n)}건의 근거가 “${d.sample || "—"}”뿐입니다. 지침 이름과 항 번호까지 적어 주세요.` },
      grade_missing: { title: () => "등급을 읽을 수 없습니다", text: (d) => `${NF.format(d.n)}건의 등급이 “${d.sample || "—"}”입니다. Ⅰ급·Ⅱ급·Ⅲ급 가운데 하나로 적어야 인가·보관·예고문을 판정할 수 있습니다.` },
      mark_missing: { title: () => "문서에 등급 표시가 없습니다", text: (d) => `${NF.format(d.n)}건에 등급 표시가 없습니다. 비밀문서는 맨 앞·뒷면 표지와 각 면 위·아래 중앙에 등급표를 붉은색으로 표시합니다.` },
      mark_partial: { title: () => "등급 표시가 일부뿐입니다", text: (d) => `${NF.format(d.n)}건은 표시가 일부만 있습니다. 표지와 각 면 가운데 어디가 빠졌는지 확인하세요.` },
      mark_unclear: { title: () => "등급 표시가 불명확합니다", text: (d) => `${NF.format(d.n)}건의 표시 값으로는 표시 여부를 알 수 없습니다. 있음·없음으로 적어 주세요.` },
      clearance_missing: { title: () => "취급 인가가 확인되지 않습니다", text: (d) => `${NF.format(d.n)}건에 취급 인가가 적히지 않았습니다. 누가 어떤 등급의 비밀취급 인가를 받았는지 대장에 남겨야 합니다.` },
      clearance_low: { title: () => "인가 등급이 문서 등급보다 낮습니다", text: (d) => `${NF.format(d.n)}건은 취급자의 인가가 문서 등급에 미치지 못합니다: ${d.sample || "—"}. 인가 범위는 업무와 등급으로 한정됩니다.` },
      storage_missing: { title: () => "보관 용기가 적히지 않았습니다", text: (d) => `${NF.format(d.n)}건에 보관 용기가 없습니다. Ⅰ급은 금고, Ⅱ·Ⅲ급은 금고나 이중 철제캐비닛 등 잠금장치가 있는 용기여야 합니다.` },
      storage_weak: { title: () => "Ⅰ급을 금고 밖에 둡니다", text: (d) => `${NF.format(d.n)}건은 Ⅰ급인데 “${d.sample || "—"}”에 보관합니다. Ⅰ급은 반드시 금고에, 다른 비밀과 섞지 않고 보관합니다.` },
      storage_open: { title: () => "잠글 수 없는 곳에 보관합니다", text: (d) => `${NF.format(d.n)}건은 “${d.sample || "—"}”에 있습니다. Ⅱ·Ⅲ급도 잠금장치가 있는 용기나 제한·통제구역이 필요합니다.` },
      storage_unclear: { title: () => "보관 용기를 알아볼 수 없습니다", text: (d) => `${NF.format(d.n)}건의 보관 값으로는 잠금 여부를 알 수 없습니다. 금고·철제캐비닛·개방서가처럼 적어 주세요.` },
      copy_missing: { title: () => "복제·복사 기록이 없습니다", text: (d) => `${NF.format(d.n)}건에 복제·복사 통제나 사본번호 기록이 없습니다. 복사한 사본에는 원본과 같은 등급·예고문을 적고 사본번호를 매깁니다.` },
      copy_unapproved: { title: () => "Ⅰ급 복사에 생산자 허가가 없습니다", text: (d) => `${NF.format(d.n)}건은 기록은 있으나 생산자의 허가가 확인되지 않습니다. Ⅰ급은 생산자의 허가를 받은 경우에만 복제·복사할 수 있습니다.` },
      notice_missing: { title: () => "예고문이 없습니다", text: (d) => `${NF.format(d.n)}건에 예고문이 없습니다. 보호기간과 그 뒤의 처리(이관·파기·일반문서 재분류)를 적어야 합니다.` },
      notice_nodate: { title: () => "보호기간 날짜가 없습니다", text: (d) => `${NF.format(d.n)}건의 예고문 “${d.sample || "—"}”에 날짜가 없습니다. 도래가 분명한 날짜를 적어야 합니다.` },
      notice_nokind: { title: () => "보호기간 뒤 처리가 없습니다", text: (d) => `${NF.format(d.n)}건의 예고문 “${d.sample || "—"}”에 이관·파기·일반문서 재분류 가운데 무엇인지 적히지 않았습니다.` },
      review_missing: { title: () => "재분류 검토일이 없습니다", text: (d) => `${NF.format(d.n)}건에 재분류 검토 기록이 없습니다. 비밀원본은 재분류 일자 전에도 연 2회(6월·12월 포함) 검토합니다.` },
      review_stale: { title: () => "재분류 검토가 오래되었습니다", text: (d) => `${NF.format(d.n)}건은 마지막 검토가 ${NF.format(d.days || 0)}일 전입니다. ${NF.format(REVIEW_DAYS)}일을 넘으면 놓친 것으로 봅니다.` },
      review_before: { title: () => "검토일이 생산일보다 앞섭니다", text: (d) => `${NF.format(d.n)}건은 검토일이 생산일보다 앞섭니다. 날짜를 확인하세요.` },
      disposal_pending: { title: () => "보호기간이 지났는데 처리가 없습니다", text: (d) => `${NF.format(d.n)}건은 예고문의 보호기간이 지났는데 이관·파기·재분류 기록이 없습니다: ${d.sample || "—"}.` },
      disposal_unclear: { title: () => "처리 기록이 불명확합니다", text: (d) => `${NF.format(d.n)}건의 처리 기록 “${d.sample || "—"}”으로는 이관·파기·재분류 가운데 무엇을 했는지 알 수 없습니다.` },
      id_missing: { title: () => "문서ID가 없습니다", text: (d) => `${NF.format(d.n)}건에 문서ID가 없습니다. 지적과 문서를 맞추려면 관리번호가 필요합니다.` },
      id_dup: { title: () => "문서ID가 겹칩니다", text: (d) => `${NF.format(d.n)}건이 같은 ID를 씁니다. 문서마다 하나씩 부여하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 실제 문서와 대장을 사람이 대조하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      basis: "등급을 붙인 세부분류지침의 이름과 항 번호를 근거 칸에 적습니다.",
      marking: "표지와 각 면에 등급표를 붉은색으로 표시하고, 대장에도 표시 여부를 적습니다.",
      clearance: "문서 등급에 맞는 비밀취급 인가를 가진 사람에게 맡기고 인가 등급을 적습니다.",
      storage: "Ⅰ급은 금고로, Ⅱ·Ⅲ급은 금고나 이중 철제캐비닛으로 옮기고 용기를 적습니다.",
      copy: "복사한 사본에 사본번호와 예고문을 적고, Ⅰ급은 생산자의 허가를 남깁니다.",
      notice: "보호기간과 그 뒤의 처리(이관·파기·일반문서 재분류)를 예고문에 적습니다.",
      review: "연 2회(6월·12월 포함) 재분류 검토를 하고 검토일과 결과를 남깁니다.",
      disposal: "보호기간이 지난 문서를 이관·파기·재분류하고 처리일과 담당자를 적습니다.",
    },
    report: (r) => [
      `비밀문서 ${NF.format(r.stats.rows)}건의 등급 근거, 등급 표시, 취급 인가, 보관 용기, 복제·복사, 예고문, 재분류 검토, 반납·파기를 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
      `등급이 있는 문서는 ${NF.format(r.stats.graded)}건, Ⅰ급 문서는 ${NF.format(r.stats.topSecret)}건이며 그중 금고에 보관된 것은 ${NF.format(r.stats.vaulted)}건입니다. 보호기간이 지났는데 처리 기록이 없는 문서는 ${NF.format(r.stats.overdue)}건, 재분류 검토가 ${NF.format(REVIEW_DAYS)}일을 넘은 문서는 ${NF.format(r.stats.staleReview)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 글자만 셉니다. 문서에 실제로 등급표가 있는지, 적힌 용기가 사실인지, 등급이 과하거나 모자란지는 판정하지 못합니다. 기준은 「보안업무규정」의 재분류·재분류 검토(연 2회, 6월·12월 포함)와 「보안업무규정 시행규칙」의 비밀 표시, 보관기준(Ⅰ급 금고), 복제·복사 제한, 비밀취급 인가입니다. 이 페이지는 보안심사나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. 판정이 “인가 낮음”이면 취급자 등급이 문서 등급보다 낮고, “보관 약함”이면 잠글 수 없는 곳에 있습니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 대장 — 남은 것은 실제 문서와 대조",
      partial: "손볼 문서가 있는 대장 — 점수가 낮은 문서부터",
      poor: "먼저 등급을 다시 볼 문서가 많은 대장 — 인가·보관·예고문",
    },
    headers: { row: "행", doc: "문서", grade: "등급", clearance: "인가", storage: "보관", notice: "예고문", verdict: "판정" },
    verdict: {
      ok: "확인", nograde: "등급 없음", open: "일반 문서", nobasis: "근거 없음", nomark: "표시 없음",
      noclearance: "인가 없음", lowclearance: "인가 낮음", nostorage: "용기 없음", weakstorage: "보관 약함",
      nocopy: "복사 미기록", unapprovedcopy: "복사 미허가", nonotice: "예고문", noreview: "검토 없음",
      oldreview: "검토 오래됨", overdue: "기한 지남",
    },
    gradeShort: { 3: "Ⅰ", 2: "Ⅱ", 1: "Ⅲ", 0: "일반" },
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} documents · graded ${NF.format(s.stats.graded)} · Class I ${NF.format(s.stats.topSecret)} · in a safe ${NF.format(s.stats.vaulted)} · past due ${NF.format(s.stats.overdue)} · rules ${s.ruleDate}`,
    empty: "Waiting for a classified register.",
    noDoc: "No register to check.",
    badHeader: "No document (or document ID) column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking the register against the actual markings and containers.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      basis_missing: { title: () => "No basis for the grade", text: (d) => `${NF.format(d.n)} documents give no basis. Note which guide and clause set the grade, so it can be judged again at re-review.` },
      basis_short: { title: () => "The basis is too short", text: (d) => `${NF.format(d.n)} documents say only “${d.sample || "—"}”. Give the guide name and clause.` },
      grade_missing: { title: () => "The grade cannot be read", text: (d) => `${NF.format(d.n)} documents carry “${d.sample || "—"}”. Write Class I, II or III so clearance, storage and notice can be judged.` },
      mark_missing: { title: () => "No grade marking", text: (d) => `${NF.format(d.n)} documents carry no marking. Classified documents show the grade in red on the front and back cover and at the top and bottom centre of every page.` },
      mark_partial: { title: () => "Only part is marked", text: (d) => `${NF.format(d.n)} documents are marked only in part. Check which pages or covers are missing it.` },
      mark_unclear: { title: () => "The marking is unclear", text: (d) => `${NF.format(d.n)} documents give a marking value that does not say whether it is marked. Write yes or no.` },
      clearance_missing: { title: () => "No clearance recorded", text: (d) => `${NF.format(d.n)} documents do not say who is cleared. Record the clearance level of the holder.` },
      clearance_low: { title: () => "Clearance below the grade", text: (d) => `${NF.format(d.n)} documents are held by someone cleared below the document grade: ${d.sample || "—"}. Clearance is limited to the grade and the work.` },
      storage_missing: { title: () => "No storage container", text: (d) => `${NF.format(d.n)} documents give no container. Class I belongs in a safe; Class II and III in a safe or a double steel cabinet with a lock.` },
      storage_weak: { title: () => "A Class I document outside a safe", text: (d) => `${NF.format(d.n)} documents are Class I but kept in “${d.sample || "—"}”. Class I must be kept in a safe, not mixed with other classified material.` },
      storage_open: { title: () => "Kept where it cannot be locked", text: (d) => `${NF.format(d.n)} documents sit in “${d.sample || "—"}”. Class II and III also need a locked container or a restricted area.` },
      storage_unclear: { title: () => "The container cannot be read", text: (d) => `${NF.format(d.n)} documents give a storage value that does not say whether it locks. Write safe, steel cabinet, open shelving.` },
      copy_missing: { title: () => "No copy control", text: (d) => `${NF.format(d.n)} documents record neither a copy log nor a copy number. Each copy carries the same grade and notice as the original and its own copy number.` },
      copy_unapproved: { title: () => "A Class I copy without the producer's permission", text: (d) => `${NF.format(d.n)} documents log the copy but show no permission from the producer. Class I may be copied only with that permission.` },
      notice_missing: { title: () => "No notice", text: (d) => `${NF.format(d.n)} documents carry no notice. State the protection period and what follows it: transfer, destruction, or reclassification as an ordinary document.` },
      notice_nodate: { title: () => "No protection period date", text: (d) => `${NF.format(d.n)} notices say only “${d.sample || "—"}”. Give a date that will certainly arrive.` },
      notice_nokind: { title: () => "No action after the period", text: (d) => `${NF.format(d.n)} notices say “${d.sample || "—"}” without saying whether the document is transferred, destroyed or reclassified.` },
      review_missing: { title: () => "No re-review date", text: (d) => `${NF.format(d.n)} documents have no re-review record. Originals are reviewed at least twice a year, including June and December.` },
      review_stale: { title: () => "The re-review is old", text: (d) => `${NF.format(d.n)} documents were last reviewed ${NF.format(d.days || 0)} days ago. Past ${NF.format(REVIEW_DAYS)} days, it counts as missed.` },
      review_before: { title: () => "The review predates creation", text: (d) => `${NF.format(d.n)} documents were reviewed before they were created. Check the dates.` },
      disposal_pending: { title: () => "The protection period passed with no action", text: (d) => `${NF.format(d.n)} documents are past their protection period with no transfer, destruction or reclassification record: ${d.sample || "—"}.` },
      disposal_unclear: { title: () => "The action is unclear", text: (d) => `${NF.format(d.n)} records say “${d.sample || "—"}” without showing which action was taken.` },
      id_missing: { title: () => "No document ID", text: (d) => `${NF.format(d.n)} documents have no ID. A register number is needed to line findings up with documents.` },
      id_dup: { title: () => "Document IDs overlap", text: (d) => `${NF.format(d.n)} documents share one ID. Give each its own.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person checking the register against the documents.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      basis: "Write the sub-classification guide and clause that set the grade in the basis column.",
      marking: "Mark the grade in red on the covers and every page, and record the marking in the register.",
      clearance: "Hand the document to someone cleared for its grade and record the clearance level.",
      storage: "Move Class I to a safe and Class II–III to a safe or double steel cabinet, and record the container.",
      copy: "Give every copy its copy number and notice, and keep the producer's permission for Class I.",
      notice: "Write the protection period and what follows it: transfer, destruction or reclassification.",
      review: "Review re-classification twice a year, including June and December, and record the date and result.",
      disposal: "Transfer, destroy or reclassify documents past their period, and record the date and the officer.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} classified documents were judged on grade basis, marking, clearance, storage, copy control, notice, re-review and disposal against eight signals, rules ${r.ruleDate}.`,
      `${NF.format(r.stats.graded)} documents carry a grade and ${NF.format(r.stats.topSecret)} are Class I, of which ${NF.format(r.stats.vaulted)} are kept in a safe. ${NF.format(r.stats.overdue)} are past their protection period with no action recorded, and ${NF.format(r.stats.staleReview)} were last reviewed more than ${NF.format(REVIEW_DAYS)} days ago.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the register says. It cannot judge whether the marking is actually on the document, whether the container is as recorded, or whether the grade is too high or too low. The basis is the re-classification and twice-yearly review (including June and December) of the Security Work Regulation, and the marking, storage (Class I in a safe), copy restriction and clearance rules of its Enforcement Rules. This page is not a security audit or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Low clearance” means the holder is cleared below the grade; “weak storage” means it sits where it cannot be locked.` : "—"),
    band: {
      ready: "A register fit to leave as it is — what remains is checking the documents",
      partial: "Documents to work on — start with the lowest score",
      poor: "Many documents need their grade revisited — clearance, storage, notice",
    },
    headers: { row: "Row", doc: "Document", grade: "Grade", clearance: "Clearance", storage: "Storage", notice: "Notice", verdict: "Verdict" },
    verdict: {
      ok: "ok", nograde: "no grade", open: "ordinary", nobasis: "no basis", nomark: "no marking",
      noclearance: "no clearance", lowclearance: "low clearance", nostorage: "no container", weakstorage: "weak storage",
      nocopy: "no copy log", unapprovedcopy: "copy unapproved", nonotice: "no notice", noreview: "no review",
      oldreview: "review old", overdue: "past due",
    },
    gradeShort: { 3: "I", 2: "II", 1: "III", 0: "gen" },
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function badFlags(row) {
  const grade = gradeRank(row.gradeRaw);
  const cl = clearanceRank(row.clearanceRaw);
  const store = storageKind(row.storageRaw, grade);
  const notice = noticeKind(row.noticeRaw);
  return {
    clearance: grade !== null && grade > 0 && (cl === null || cl < grade),
    storage: grade !== null && grade > 0 && (store === "missing" || (grade === 3 && store !== "vault") || (grade <= 2 && store === "open")),
    notice: grade !== null && grade > 0 && notice.kind !== "ok",
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => {
    if (codeFilter === "all") return true;
    return Boolean(badFlags(row)[codeFilter]);
  });
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const flags = badFlags(row);
    const verdict = rowVerdict(row);
    const grade = gradeRank(row.gradeRaw);
    const cl = clearanceRank(row.clearanceRaw);
    const docText = row.doc ? (row.doc.length > 40 ? row.doc.slice(0, 40) + "…" : row.doc) : "—";
    const gradeText = grade === null ? (row.gradeRaw || "—") : t.gradeShort[grade];
    const clText = grade === null || grade === 0 ? "—" : (cl === null ? "—" : t.gradeShort[cl]);
    const storeText = row.storageRaw ? (row.storageRaw.length > 14 ? row.storageRaw.slice(0, 14) + "…" : row.storageRaw) : "—";
    const cells = [
      [`${row.i}. ${docText}`, ""],
      [gradeText, grade === null ? "bad" : ""],
      [clText, flags.clearance ? "bad" : ""],
      [storeText, flags.storage ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Classified register — Classmark" : "비밀문서 등급 관리 — Classmark"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("classmark-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("classmark-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
