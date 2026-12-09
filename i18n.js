/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Register",
"02 — 판정": "02 — Verdict",
"03 — 문서": "03 — Documents",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"6행 · 12열": "6 rows · 12 columns",
"75–90점": "75–90",
"75점 미만": "below 75",
"90점 미만": "below 90",
"90점 이상": "90 and above",
"CSV 저장": "Save CSV",
"CSV를 저장했습니다.": "CSV saved.",
"Classmark 홈": "Classmark home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Markdown을 저장했습니다.": "Markdown saved.",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no personal data processed (no server)",
"· 외부 CDN 0 · 정적 페이지": "· external CDN 0 · static page",
"Ⅰ급": "Class I",
"Ⅰ급 복사에 생산자 허가가 없습니다": "A Class I copy without the producer's permission",
"Ⅰ급은 금고로, Ⅱ·Ⅲ급은 금고나 이중 철제캐비닛으로 옮기고 용기를 적습니다.": "Move Class I to a safe and Class II–III to a safe or double steel cabinet, and record the container.",
"Ⅰ급을 금고 밖에 둡니다": "A Class I document outside a safe",
"Ⅱ급": "Class II",
"가장 낮은 행": "Lowest row",
"개방서가": "Open shelving",
"검토일이 생산일보다 앞섭니다": "The review predates creation",
"규칙": "Rules",
"그대로 두어도 되는 대장 — 남은 것은 실제 문서와 대조": "A register fit to leave as it is — what remains is checking the documents",
"근거가 너무 짧습니다": "The basis is too short",
"기록교류 협정 계획": "Exchange agreement plan",
"낮음": "Low",
"내 대장 넣기": "Try my own register",
"높음": "High",
"대장": "Register",
"대장 파일 고르기": "Choose a register file",
"대장에 읽을 행이 없습니다.": "The register has no readable row.",
"대장은 남지 않는다": "The register leaves nothing behind",
"등급": "Grade",
"등급 관리 대장 넣기로 바로 가기": "Skip to the classified register input",
"등급 관리 대장을 기다리는 중입니다.": "Waiting for a classified register.",
"등급 관리 점수": "Classification hygiene score",
"등급 근거": "Grade basis",
"등급 없음": "no grade",
"등급 있음": "graded",
"등급 표시": "Marking",
"등급 표시가 불명확합니다": "The marking is unclear",
"등급 표시가 일부뿐입니다": "Only part is marked",
"등급·인가·보관": "Grade · clearance · storage",
"등급을 붙인 근거가 없습니다": "No basis for the grade",
"등급을 붙인 세부분류지침의 이름과 항 번호를 근거 칸에 적습니다.": "Write the sub-classification guide and clause that set the grade in the basis column.",
"등급을 읽을 수 없습니다": "The grade cannot be read",
"막대 하나가 문서 한 건이고, 길이는 그 행의 점수입니다. 점수가 낮은 문서부터 고치면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one document and its length is that row's score. Fixing the lowest-scoring documents first raises the whole register fastest. Rows below 90 are marked.",
"만든 사람": "Made by",
"머리글 예 — 문서ID, 문서명, 등급, 등급근거, 등급표시, 취급인가, 보관용기, 복제·복사, 생산일, 예고문, 재분류검토일, 처리기록. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — document ID, document, grade, basis, marking, clearance, storage, copy control, created, notice, re-reviewed, disposal. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 문서 한 건마다 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 등급은 Ⅰ급·Ⅱ급·Ⅲ급(또는 1급·2급·3급)으로, 취급 인가도 같은 방식으로 적습니다. 예고문에는 보호기간과 그 뒤의 처리(이관·파기·일반문서 재분류)를 함께 적고, 날짜는 2026-11-20처럼 적어 주세요. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per document. Commas and tabs both work, and a table copied from a spreadsheet can be pasted in. Write grades as Class I, II or III (1, 2, 3 also work), and clearance the same way. In the notice, give the protection period and what follows it — transfer, destruction or reclassification as an ordinary document — and write dates as 2026-11-20. The register is read inside the browser only.",
"머리글에서 문서명(또는 문서ID) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.": "No document (or document ID) column was found in the header. Put the column names on the first line.",
"먼저 등급을 다시 볼 문서가 많은 대장 — 인가·보관·예고문": "Many documents need their grade revisited — clearance, storage, notice",
"모든 비밀에는 보호기간과 그 뒤의 처리(이관·파기·일반문서 재분류)를 적은 예고문이 붙습니다. 예고문의 날짜가 지났는데 처리 기록이 없으면 그 문서는 아직 대장 위에 떠 있습니다. 비밀원본은 재분류 일자가 오기 전에도 연 2회(6월·12월 포함) 검토하므로, 검토일이 한 해를 넘기면 놓친 것으로 셉니다.": "Every classified document carries a notice stating its protection period and what follows — transfer, destruction or reclassification as an ordinary document. If the notice date has passed with no action recorded, the document is still floating on the register. Originals are reviewed for re-classification at least twice a year, including June and December, so a review more than a year old counts as missed.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문서": "Document",
"문서 등급에 맞는 비밀취급 인가를 가진 사람에게 맡기고 인가 등급을 적습니다.": "Hand the document to someone cleared for its grade and record the clearance level.",
"문서 목록": "Documents",
"문서 수": "Documents",
"문서ID가 겹칩니다": "Document IDs overlap",
"문서ID가 없습니다": "No document ID",
"문서마다 그 숫자가 나온 조건(문서 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 문서의 비밀 여부를 판정하지 않고, 사람이 다시 볼 문서와 자리를 정리할 뿐입니다.": "Each figure carries the conditions behind it: the number of documents, and the rule applied with its basis. This report does not judge whether a document is classified; it sets out the documents and places a person should look at again.",
"문서마다 한 줄이면 됩니다": "One line per document is enough",
"문서에 등급 표시가 없습니다": "No grade marking",
"문장 복사": "Copy sentences",
"문제 유형 필터": "Issue type filter",
"미기재": "not stated",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보관": "Storage",
"보관 약함": "weak storage",
"보관 용기": "Storage",
"보관 용기가 적히지 않았습니다": "No storage container",
"보관 용기를 알아볼 수 없습니다": "The container cannot be read",
"보안감사 결과보고": "Security audit report",
"보통": "Medium",
"보호기간 날짜가 없습니다": "No protection period date",
"보호기간 뒤 처리가 없습니다": "No action after the period",
"보호기간과 그 뒤의 처리(이관·파기·일반문서 재분류)를 예고문에 적습니다.": "Write the protection period and what follows it: transfer, destruction or reclassification.",
"보호기간이 지난 문서를 이관·파기·재분류하고 처리일과 담당자를 적습니다.": "Transfer, destroy or reclassify documents past their period, and record the date and the officer.",
"보호기간이 지났는데 처리가 없습니다": "The protection period passed with no action",
"복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.": "Could not copy. Select the text and copy it yourself.",
"복사한 사본에 사본번호와 예고문을 적고, Ⅰ급은 생산자의 허가를 남깁니다.": "Give every copy its copy number and notice, and keep the producer's permission for Class I.",
"복사했습니다.": "Copied.",
"복제·복사 기록이 없습니다": "No copy control",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관(한결기록원)의 가상 대장이며, 실제 문서나 인물과 관계가 없습니다.": "A pasted register is read inside the browser only, and nothing is stored when the check ends. Reports and CSV files are created only when the user downloads them. Every sample is a fictional register of a fictional institution (Hangyeol Archives) and has no relation to any real document or person.",
"비밀기록물 이관 계획": "Transfer plan",
"비밀문서 대장의 문서마다 등급 근거, 등급 표시, 취급 인가, 보관 용기, 복제·복사, 예고문, 재분류 검토, 반납·파기를 여덟 신호로 판정하고 손볼 문서를 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every document in a classified register on grade basis, marking, clearance, storage, copy control, notice, re-review and disposal in eight signals, and points to the documents to fix. The register is neither stored nor sent anywhere.",
"비밀문서 대장의 문서마다 등급 근거, 등급 표시, 취급 인가, 보관 용기, 복제·복사, 예고문, 재분류 검토, 반납·파기를 여덟 신호로 판정합니다. 등급보다 낮은 인가로 다룬 문서, 잠글 수 없는 곳에 둔 Ⅰ급, 끝이 적히지 않은 예고문, 한 해를 넘긴 재분류 검토를 행 번호로 짚고 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "For every document in a classified register, Classmark judges eight signals — grade basis, marking, clearance, storage, copy control, notice, re-review and disposal. Documents held on clearance below their grade, Class I material kept where it cannot be locked, notices with no end, and re-reviews more than a year old are listed with row numbers and an order to fix. The register is neither stored nor sent.",
"비밀문서 등급 관리": "Classified document grades",
"비밀문서 등급 관리 대장": "Classified document register",
"비밀취급 인가는 수행하는 업무와 등급으로 한정됩니다. Ⅱ급 문서를 Ⅲ급 인가자가 맡고 있으면 대장에 그렇게 적혀 있어도 위반입니다. Ⅰ급은 반드시 금고에, Ⅱ·Ⅲ급은 금고나 이중 철제캐비닛 등 잠금장치가 있는 용기에 둡니다. 복제·복사도 Ⅰ급은 생산자의 허가가, Ⅱ·Ⅲ급은 등급 인가자의 공용 범위가 필요하고 사본에는 사본번호와 예고문을 적습니다.": "Clearance is limited to the grade and to the work a person does. A Class II document held by someone cleared only for Class III is a breach even when the register says so. Class I must be kept in a safe; Class II and III in a safe or a double steel cabinet with a lock. Class I may be copied only with the producer's permission and Class II–III within the holder's shared use, and every copy carries a copy number and the notice.",
"비우기": "Clear",
"사용 안내": "Guide",
"손볼 문서가 있는 대장 — 점수가 낮은 문서부터": "Documents to work on — start with the lowest score",
"숫자에 조건을 붙여": "Put conditions on the numbers",
"심각도 필터": "Severity filter",
"어느 문서부터 다시 볼까": "Which document to look at first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"연 2회(6월·12월 포함) 재분류 검토를 하고 검토일과 결과를 남깁니다.": "Review re-classification twice a year, including June and December, and record the date and result.",
"예고문": "Notice",
"예고문이 없습니다": "No notice",
"예고문이 없으면 끝이 없다": "Without a notice there is no end",
"이 대장은 등급을 지키고 있나": "Does this register keep its grades",
"이 도구는 대장에 적힌 글자만 셉니다. 문서에 실제로 등급표가 찍혀 있는지, 적힌 보관 용기가 사실인지, 등급이 과하거나 모자란지는 판정하지 못합니다. 반대로 기관이 정한 세부분류지침에 따라 정당하게 달리 적은 값은 어긋난 것으로 볼 수 있습니다. 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 이 페이지는 보안심사나 법률 자문이 아닙니다.": "This tool counts only what the register says. It cannot judge whether the grade marking is actually on the document, whether the recorded container is as stated, or whether the grade is too high or too low. A value that legitimately differs under an institution's own sub-classification guide may look wrong. A low score means “a person should look again”, not “wrong”. This page is not a security audit or legal advice.",
"이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the register in your browser. Please turn on JavaScript.",
"이 문서는": "Is this document",
"이번에 고칠 세 가지": "Three things to fix now",
"인가": "Clearance",
"인가 낮음": "low clearance",
"인가 등급이 문서 등급보다 낮습니다": "Clearance below the grade",
"인가가 등급보다 낮으면 다룰 수 없다": "Clearance below the grade cannot handle it",
"인쇄 · PDF": "Print · PDF",
"잃은 점수가 없습니다. 남은 것은 실제 문서와 대장을 사람이 대조하는 몫입니다.": "No points lost. What remains is a person checking the register against the documents.",
"잠글 수 없는 곳에 보관합니다": "Kept where it cannot be locked",
"잠금 보관": "locked storage",
"재분류 검토": "Re-review",
"재분류 검토가 오래되었습니다": "The re-review is old",
"재분류 검토일이 없습니다": "No re-review date",
"전송": "sent",
"전체": "All",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(적힌 내용이 사실인지, 문서에 실제로 그 표시가 있는지, 등급이 과하거나 모자란지)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, it always states what this tool cannot see: whether what is written is true, whether the marking is actually on the document, and whether the grade is too high or too low.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. After fixing, paste the same register again and record how the score and the number of flagged rows moved.",
"조건에 맞는 행이 없습니다.": "No row matches the filter.",
"주요 섹션": "Main sections",
"지금도 비밀인가": "still classified",
"지적": "findings",
"지적 13건": "13 findings",
"지적한 자리가 없습니다. 남은 것은 실제 문서의 표시·용기와 대장이 맞는지 사람이 대조하는 몫입니다.": "Nothing was flagged. What remains is a person checking the register against the actual markings and containers.",
"책상 서랍": "Desk drawer",
"처리 기록이 불명확합니다": "The action is unclear",
"철제캐비닛": "Steel cabinet",
"취급 인가가 확인되지 않습니다": "No clearance recorded",
"파일을 읽지 못했습니다.": "Could not read the file.",
"파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.": "The file is over 2 MB. Paste only the part you need.",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Judging rules",
"판정 신호": "decision signals",
"판정하기": "Check",
"판정할 대장이 없습니다.": "No register to check.",
"표본 · 한결기록원 2026년 대장": "Sample · Hangyeol Archives, 2026 classified register",
"표본 — 등급을 지킨 대장": "Sample — a register that keeps its grades",
"표본 — 손볼 문서가 많은 대장": "Sample — a register with much to fix",
"표본 문서": "sample documents",
"표본 비밀문서 대장 판정 요약": "Sample classified register verdict summary",
"표지와 각 면에 등급표를 붉은색으로 표시하고, 대장에도 표시 여부를 적습니다.": "Mark the grade in red on the covers and every page, and record the marking in the register.",
"할 일": "To do",
"행 평균": "Row average",
"행별 점수": "Score by row",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Classmark — is this document still classified";
  var META_EN = {"og:locale": "en_US", "og:title": "Is this document still classified", "og:description": "Grade basis, marking, clearance, storage, copy control, notice, re-review and disposal in eight signals. The register is never sent.", "twitter:title": "Classmark — is this document still classified", "twitter:description": "Clearance below the grade, unlocked storage and notices with no end, caught document by document.", "description": "Judge a classified register on grade basis, marking, clearance, storage, copy control, notice, re-review and disposal in eight signals, and see which documents need another look. The register never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
