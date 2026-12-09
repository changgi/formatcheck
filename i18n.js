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
"01 — 목록": "01 — List",
"02 — 판정": "02 — Verdict",
"03 — 포맷": "03 — Formats",
"04 — 계획": "04 — Plan",
"05 — 할 일": "05 — To do",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"0건": "0",
"14건 · 9포맷": "14 files · 9 formats",
"1건": "1",
"CSV 저장": "Save CSV",
"Formatcheck 홈": "Formatcheck home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"PDF/A(ISO 19005), OpenDocument(ISO 26300), OOXML(ISO 29500), TIFF, FLAC처럼 공개 규격이 있고 무손실인 포맷을 권장으로 둡니다. 이진 오피스(doc·xls·ppt·hwp)와 윈도 메타파일처럼 프로그램과 버전에 매인 포맷은 위험으로 봅니다.": "Formats with an open standard and no loss — PDF/A (ISO 19005), OpenDocument (ISO 26300), OOXML (ISO 29500), TIFF, FLAC — are preferred. Binary office files (doc, xls, ppt, hwp) and Windows metafiles, which depend on a program and a version, are treated as at risk.",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"— 비고에 ‘암호·비밀번호’가 있으면 잠긴 파일로 셉니다. 목록과 파일은 전송되지 않고, 5MB까지 읽습니다.": "— a note saying password or encrypted counts the file as locked. Neither the list nor the file is sent, and files up to 5 MB are read.",
"건수": "Count",
"경로, 포맷, 크기, 비고": "path, format, size, note",
"경로·포맷·크기·비고 네 열이면 충분하고, 한 줄에 경로 하나만 있어도 됩니다. 쉼표와 탭을 모두 받으며, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 파일명만으로 확장자를 읽고, 선언한 포맷이 있으면 함께 대조합니다.": "Four columns — path, format, size, note — are enough, and one path per line works too. Commas and tabs are both accepted, and a table copied from a spreadsheet can be pasted as is. The extension is read from the name, and any declared format is checked against it.",
"계획": "Plan",
"공개 규격": "Open standards",
"공개 규격과 폐기 위험을 가른다": "Open standards and obsolescence are kept apart",
"권장": "Preferred",
"권장 포맷": "Preferred formats",
"규칙": "Rules",
"기관 기준이 더 엄하면 그것을 쓴다": "An institution's stricter rule wins",
"낮음": "Low",
"내 목록 넣기": "Use my list",
"네 축": "Four axes",
"높음": "High",
"등급별 분포": "By grade",
"만든 사람": "Made by",
"머리글": "Header",
"목록": "List",
"목록 넣기로 바로 가기": "Skip to the list input",
"목록 정비": "List hygiene",
"목록 파일 고르기": "Choose a list file",
"목록은 남지 않는다": "The list does not stay",
"무손실": "Lossless",
"무엇을 보고, 무엇은 보지 않는가": "What is read, and what is not",
"무엇이 20년을 못 버티나": "What will not last twenty years",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(파일 수·포맷·판정 기준)을 함께 적습니다. 이 보고서는 파일이 열린다는 확인이 아니라, 어디를 확인할지 남기는 기록입니다.": "Every sentence carries the conditions that produced the number — files, formats, ground rules. This report is not a statement that the files open; it records where to check.",
"바닥글 링크": "Footer links",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보존 준비 점수": "Preservation readiness",
"보통": "Medium",
"불일치": "mismatch",
"비우기": "Clear",
"사용 안내": "User guide",
"상태": "Status",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"심각도 필터": "Filter by severity",
"암호": "locked",
"어느 포맷이 얼마나 있나": "Which format, and how much of it",
"여기 담은 등급은 공개 규격과 보존 실무 문헌을 참고한 이 도구의 기준입니다. 기관의 전자기록물 보존 포맷 기준이 따로 있으면 그 기준을 우선하고, 이 화면은 확인할 자리를 짚는 데 쓰세요.": "The grades here follow open standards and preservation practice literature; they are this tool's own scale. If your institution has its own preservation-format rule, that rule wins — use this screen to point at the places to check.",
"열리는 파일인지부터": "start with whether it opens",
"옮길 곳": "Target",
"옮길 때 확인할 것": "What to check while moving",
"위험": "At risk",
"위험 5건 · 조건부 3건": "5 at risk · 3 conditional",
"위험 등급": "risk levels",
"위험·폐기": "At risk or obsolete",
"위험·폐기 비율이 25%를 넘으면 ‘먼저 옮길 것’으로 봅니다. 잠긴 파일은 열어 확인하기 전까지 보존 여부를 정할 수 없습니다.": "A risky-or-obsolete share above 25% is treated as ‘move first’. A locked file's preservation cannot be decided until it is opened.",
"위험한 등급부터 섭니다. 같은 포맷이라도 선언과 확장자가 어긋난 줄은 따로 확인해야 하므로, 표의 파일 번호를 보세요.": "They are listed from the riskiest grade. A row whose declared format and extension disagree needs its own check, so read the file numbers in the table.",
"이 도구는 브라우저에서 목록을 셉니다. JavaScript를 켜 주세요.": "This tool reads the list in your browser. Please turn on JavaScript.",
"이 순서로 옮기세요": "Move in this order",
"이관 목록": "Transfer list",
"이관 전 파일 목록에서 폐기 위험·독점 규격·손실 압축·암호·선언 불일치를 가려 이관 우선순위와 대상 포맷을 내는 정적 페이지입니다. 목록을 저장하거나 어디로 보내지 않습니다.": "A static page that reads a file list for obsolescence, proprietary standards, lossy compression, locks and declared-versus-actual mismatches, and sets the transfer order and target formats. It neither stores nor sends the list.",
"이관 전에,": "Before the transfer,",
"이관 파일 목록": "Transfer file list",
"이관 포맷 위험 판정": "Transfer format risk",
"이름": "Name",
"이번 주에 손댈 세 가지": "Three things to do this week",
"인쇄 · PDF": "Print · PDF",
"잠긴 파일": "Locked files",
"전송": "sent",
"전체": "All",
"점수는 네 축의 합입니다. 점수와 별도로, 이 목록만으로는 알 수 없는 것(파일 안의 매크로·내장 개체, 실제로 열리는지)을 늘 함께 적습니다.": "The score is the sum of four axes. Apart from the score, the page always says what this list cannot tell — macros and embedded objects inside the files, and whether they actually open.",
"점수를 가장 많이 잃은 축부터 정합니다. 확인이 끝나면 목록에 무엇을 적을지 함께 남깁니다.": "They start from the axis that lost the most points. Each one leaves what to write in the list once the check is done.",
"주요 섹션": "Main sections",
"파일": "Files",
"파일 목록 한 장이면 충분합니다. Formatcheck는 포맷마다 폐기 위험과 독점 규격, 손실 압축, 암호, 선언과 확장자의 불일치를 가려 파일 번호로 짚고, 어떤 파일부터 어떤 포맷으로 옮길지 순서를 세웁니다. 목록은 브라우저를 떠나지 않습니다.": "One file list is enough. Formatcheck weighs each format for obsolescence, proprietary standards, lossy compression, locks and declared-versus-actual mismatches, names the file numbers, and sets what moves first and to which format. The list never leaves the browser.",
"파일 목록을 그대로 붙여넣으세요": "Paste the file list as it is",
"파일 번호": "File no.",
"파일명의 확장자와 목록에 적힌 포맷만 봅니다. 파일 안을 열어 형식을 확인하지 않으므로, 확장자를 바꾼 파일이나 포맷 안에 매크로·내장 개체가 든 경우는 가리지 못합니다. 그 확인은 파일을 열어 보는 사람의 몫이고, 점수는 그 확인을 대신하지 않습니다.": "Only the file-name extension and the format written in the list are read. The tool does not open files to confirm the format, so a renamed extension or a file with macros and embedded objects is beyond it. Opening the file is a person's job, and the score does not replace it.",
"판정": "Verdict",
"판정 기준": "Verdict rules",
"판정 축": "axes",
"판정은 브라우저 안에서만 합니다. 목록을 저장하거나 어디로 보내지 않으며, 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 목록입니다.": "The verdict runs in the browser only. Nothing is stored or sent, and the report and CSV are made only when the user saves them. Every sample is an invented list from an invented institution.",
"판정하기": "Judge",
"폐기": "Obsolete",
"폐기 형식과 위험 형식부터, 같은 대상 포맷끼리 묶어 세웁니다. 옮긴 뒤에는 원본을 지우지 말고, 옮긴 파일이 열리는지와 내용이 같은지 확인한 뒤 처분을 정하세요.": "Obsolete and risky formats come first, grouped by the same target format. After moving, do not delete the original; confirm the moved file opens and matches, then decide disposal.",
"포맷": "Formats",
"포맷 지식": "formats known",
"표본 · 한빛기록원 이관 목록": "Sample · Hanbit Archives transfer list",
"표본 — 옛 포맷만": "Sample — old formats only",
"표본 — 정리된 목록": "Sample — a tidy list",
"표본 — 흔한 이관 목록": "Sample — an ordinary transfer list",
"표본 이관 목록 판정 요약": "Sample transfer list verdict",
"표본으로 판정하기": "Judge the sample",
"한눈에": "At a glance",
"할 일": "To do",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Formatcheck — Will it still open in twenty years?";
  var META_EN = {"og:locale": "en_US", "og:title": "Before the transfer: will it still open in twenty years?", "og:description": "Obsolete formats, proprietary standards, lossy compression, locks and declared-versus-actual mismatches, file by file.", "twitter:title": "Formatcheck — Will it still open in twenty years?", "twitter:description": "Format risk and a transfer plan on one screen. The list stays in the browser.", "description": "Paste a file list and Formatcheck weighs every format for obsolescence, proprietary standards, lossy compression, locks and declared-versus-actual mismatches, then sets the transfer order and target formats. The list never leaves the browser."};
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
