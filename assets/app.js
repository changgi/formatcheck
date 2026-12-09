/*!
 * app.js — Formatcheck 화면. 셈은 formatcheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, statusName, familyName, targetName, toCsv, VERSION, RULE_DATE, FORMATS, LIMITS } from "./formatcheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const AXES = [
  { key: "preferred", max: 40 },
  { key: "open", max: 20 },
  { key: "lossless", max: 20 },
  { key: "ready", max: 20 },
];

const STATUS_COLOR = {
  preferred: "#1c5c46",
  accepted: "#3f7a66",
  caution: "#7d6208",
  risk: "#a13f26",
  obsolete: "#6f2f10",
  unknown: "#5a4a7a",
};

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `${NF.format(s.files)}건 · 포맷 ${NF.format(s.formats)}가지 · 위험 ${NF.format(s.risky)}건 · 위험·폐기 ${s.riskShare}%`,
    empty: "목록을 기다리는 중입니다.",
    noDoc: "판정할 목록이 없습니다.",
    long: (n) => `목록이 너무 깁니다(${NF.format(n)}자). 40만 자까지 읽습니다. 필요한 부분만 잘라 넣어 주세요.`,
    rows: (n) => `행이 너무 많습니다(${NF.format(n)}행). 5,000행까지 읽습니다.`,
    fileBig: "파일이 5MB보다 큽니다. 필요한 부분만 잘라 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}건을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    band: {
      ready: "그대로 이관해도 되는 목록 — 남은 것은 열어 보는 확인",
      partial: "손볼 포맷이 있음 — 위험한 것부터",
      heavy: "먼저 옮길 것이 많음 — 폐기·위험 포맷부터",
    },
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 4 축`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "포맷에서 걸리는 것을 찾지 못했습니다. 남은 것은 파일을 열어 보는 확인입니다.",
    axes: { preferred: "권장 포맷", open: "공개 규격", lossless: "무손실", ready: "목록 정비" },
    code: {
      obsolete: {
        title: (d) => `폐기된 포맷 — ${d.n}건`,
        text: () => "지금 재생 환경이 거의 남지 않은 형식입니다. 열 수 있는 곳에서 대상 포맷으로 옮기고, 원본은 따로 보관하세요.",
      },
      risky: {
        title: (d) => `위험한 포맷 — ${d.n}건`,
        text: () => "프로그램과 버전에 매인 독점 형식입니다. 최신 환경에서 열리는지 먼저 확인하고 대상 포맷으로 옮기세요.",
      },
      encrypted: {
        title: (d) => `잠긴 파일 — ${d.n}건`,
        text: () => "비밀번호·암호가 걸려 있습니다. 열어 확인하기 전까지 보존 여부를 정할 수 없고, 키가 없으면 영구히 잠깁니다.",
      },
      lossy: {
        title: (d) => `손실 압축 — ${d.n}건`,
        text: () => "원본 화질·음질이 이미 줄어 있습니다. 원본이 따로 있으면 그것을 무손실 포맷으로 옮기세요.",
      },
      proprietary: {
        title: (d) => `독점 규격 — ${d.n}건`,
        text: () => "규격이 공개되지 않았거나 일부만 공개되었습니다. 열람 프로그램이 사라지면 읽기 어려워집니다.",
      },
      unknown_ext: {
        title: (d) => `모르는 확장자 — ${d.n}건`,
        text: () => "이 도구가 가리지 못한 확장자입니다. 어떤 프로그램으로 열리는지 확인해 목록의 포맷 열을 채우세요.",
      },
      no_ext: {
        title: (d) => `확장자 없음 — ${d.n}건`,
        text: () => "파일명에 확장자가 없습니다. 형식을 확인해 이름을 바로잡고 목록에 포맷을 적으세요.",
      },
      mismatch: {
        title: (d) => `선언과 확장자가 다름 — ${d.n}건`,
        text: () => "목록에 적힌 포맷과 파일명의 확장자가 어긋납니다. 둘 중 무엇이 맞는지 파일을 열어 확인하세요.",
      },
      package: {
        title: (d) => `묶음 파일 — ${d.n}건`,
        text: () => "압축·이미지 묶음입니다. 안을 풀어 파일 단위로 대장에 올려야 보존 여부를 셀 수 있습니다.",
      },
      zero_size: {
        title: (d) => `크기 0 — ${d.n}건`,
        text: () => "목록의 크기가 0입니다. 빈 파일인지, 크기를 적지 않은 것인지 확인하세요.",
      },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 파일을 열어 보는 확인입니다.",
    fixNote: (n) => `확인 ${NF.format(n)}건`,
    next: {
      preferred: "위험·조건부 포맷을 대상 포맷으로 옮기면 권장 비율이 올라갑니다. 옮긴 파일이 열리는지 확인한 뒤 원본 처분을 정하세요.",
      open: "독점 포맷은 공개 규격(PDF/A·ODF·OOXML)으로 옮기고, 옮긴 파일의 규격 이름과 버전을 목록에 적으세요.",
      lossless: "손실 압축 파일의 원본이 남아 있는지 확인하세요. 원본이 있으면 무손실 포맷으로 다시 옮기고, 없으면 현재 파일을 원본으로 표시하세요.",
      ready: "확장자와 선언이 어긋난 줄, 잠긴 파일, 확장자 없는 줄을 먼저 정리하세요. 목록이 맞아야 이관 물량과 검수 범위가 맞습니다.",
    },
    plan: {
      obsolete: "지금 열 수 있는 곳에서 대상 포맷으로 옮기고, 원본은 따로 보관하세요.",
      risk: "최신 프로그램에서 열리는지 확인하고 대상 포맷으로 옮기세요. 글꼴·매크로·내장 개체가 살아남았는지 함께 보세요.",
      unknown: "어떤 프로그램으로 열리는지 먼저 확인해 목록의 포맷 열을 채우세요. 그 전에는 보존 여부를 셀 수 없습니다.",
      caution: "원본이 남아 있는지 확인하세요. 원본이 있으면 무손실 포맷으로 옮기고, 없으면 현재 파일을 원본으로 표시하세요.",
      accepted: "현행 수용 포맷입니다. 기관 기준이 더 엄하면 그 기준과 맞대어 보세요.",
      preferred: "권장 포맷입니다. 그대로 두고 목록의 포맷·버전 표기만 맞추세요.",
    },
    planChecks: (r) => [
      `옮길 대상 ${NF.format(r.plan.reduce((s, g) => s + g.count, 0))}건을 대상 포맷별로 묶었습니다. 한 번에 한 포맷씩 옮기고 결과를 목록에 적으세요.`,
      "옮긴 파일은 열어 보고, 쪽수·장수·재생 시간이 원본과 같은지 세어 보세요.",
      "원본은 검수가 끝날 때까지 지우지 마세요. 처분은 검수 기록을 남긴 뒤에 정합니다.",
      "글꼴·매크로·내장 개체·암호가 있던 파일은 옮긴 뒤에도 따로 표시해 두세요.",
    ],
    planNote: (n) => `대상 ${NF.format(n)}건`,
    bars: (n) => `포맷 ${NF.format(n)}가지`,
    kpiNote: (r) => `${r.stats.files}건`,
    tableFiles: (rows) => rows.slice(0, 10).join(", ") + (rows.length > 10 ? ` 외 ${rows.length - 10}` : ""),
    tableEmpty: "표에 넣을 포맷이 없습니다.",
    planEmpty: "옮길 포맷이 없습니다. 목록이 이미 권장·수용 포맷입니다.",
    report: (r) => {
      const L = [];
      L.push(`파일 ${NF.format(r.stats.files)}건(포맷 ${NF.format(r.stats.formats)}가지)을 확장자와 목록의 포맷 열로 판정했습니다. 권장 ${NF.format(r.counts.preferred || 0)}건, 수용 ${NF.format(r.counts.accepted || 0)}건, 조건부 ${NF.format(r.counts.caution || 0)}건, 위험 ${NF.format(r.counts.risk || 0)}건, 폐기 ${NF.format(r.counts.obsolete || 0)}건, 모름 ${NF.format(r.counts.unknown || 0)}건입니다.`);
      L.push(`위험·폐기 비율은 ${d1(r.stats.riskShare)}%이고, 보존 준비 점수는 ${r.score.toFixed(1)}점 ${r.grade}입니다. 네 축은 권장 포맷 ${r.axes.preferred}/40 · 공개 규격 ${r.axes.open}/20 · 무손실 ${r.axes.lossless}/20 · 목록 정비 ${r.axes.ready}/20입니다.`);
      const targets = r.plan.map((g) => `${statusName(g.status, "ko")} ${NF.format(g.count)}건 → ${targetName(g.target, "ko")}`);
      L.push(targets.length ? `이관 계획: ${targets.join(", ")}.` : "옮길 대상이 없습니다. 목록이 이미 권장·수용 포맷입니다.");
      L.push(`확인이 필요한 줄은 ${r.findings.reduce((s, f) => s + f.rows.length, 0)}곳입니다. 잠긴 파일 ${NF.format(r.stats.encrypted)}건, 확장자를 가리지 못한 파일 ${NF.format(r.stats.unknown)}건을 포함합니다.`);
      L.push("이 판정은 파일명과 목록만 본 것이며, 파일 안을 열어 형식·매크로·내장 개체를 확인한 것이 아닙니다. 원본과 옮긴 파일을 열어 대조하는 일을 대신하지 않습니다.");
      return L;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    saved: (name) => `${name}을 저장했습니다.`,
    copied2: "문장을 복사했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.files)} files · ${NF.format(s.formats)} formats · ${NF.format(s.risky)} at risk · risky or obsolete ${s.riskShare}%`,
    empty: "Waiting for a list.",
    noDoc: "No list to judge.",
    long: (n) => `The list is too long (${NF.format(n)} chars). The limit is 400,000 characters. Paste only the part you need.`,
    rows: (n) => `Too many rows (${NF.format(n)}). The limit is 5,000 rows.`,
    fileBig: "The file is over 5 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} files.`,
    fileError: "Could not read the file.",
    band: {
      ready: "A list you can transfer as it is — what remains is opening the files",
      partial: "Formats to fix — start with the risky ones",
      heavy: "Much to move first — obsolete and risky formats before the score",
    },
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 4 axes`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No format problem was found. What remains is opening the files to check.",
    axes: { preferred: "Preferred formats", open: "Open standards", lossless: "Lossless", ready: "List hygiene" },
    code: {
      obsolete: {
        title: (d) => `Obsolete formats — ${d.n}`,
        text: () => "Almost no playback environment remains. Move them to the target format where they still open, and keep the originals apart.",
      },
      risky: {
        title: (d) => `Formats at risk — ${d.n}`,
        text: () => "Proprietary formats tied to a program and version. Check that they open in a current environment, then move them to the target format.",
      },
      encrypted: {
        title: (d) => `Locked files — ${d.n}`,
        text: () => "A password or encryption is in place. Their preservation cannot be decided until they are opened, and without the key they stay locked for good.",
      },
      lossy: {
        title: (d) => `Lossy compression — ${d.n}`,
        text: () => "The original detail is already reduced. If the source still exists, move that to a lossless format.",
      },
      proprietary: {
        title: (d) => `Proprietary standard — ${d.n}`,
        text: () => "The specification is closed or only partly published. When the viewer disappears, the file becomes hard to read.",
      },
      unknown_ext: {
        title: (d) => `Unknown extension — ${d.n}`,
        text: () => "This tool could not identify the extension. Find which program opens it and fill the format column.",
      },
      no_ext: {
        title: (d) => `No extension — ${d.n}`,
        text: () => "The file name has no extension. Identify the format, fix the name and record the format.",
      },
      mismatch: {
        title: (d) => `Declared format differs from the name — ${d.n}`,
        text: () => "The format column and the extension disagree. Open the file to see which is right.",
      },
      package: {
        title: (d) => `Packages — ${d.n}`,
        text: () => "An archive or image. Unpack it and list the files one by one so preservation can be counted.",
      },
      zero_size: {
        title: (d) => `Zero size — ${d.n}`,
        text: () => "The size is zero. Check whether the file is empty or the size was not recorded.",
      },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is opening the files to check.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      preferred: "Moving risky and conditional formats to their targets raises the preferred share. Confirm the moved files open, then decide what happens to the originals.",
      open: "Move proprietary formats to open standards (PDF/A, ODF, OOXML) and record the standard and version in the list.",
      lossless: "Check whether the source of each lossy file still exists. If it does, move it again losslessly; if not, mark the current file as the source.",
      ready: "Start with rows where the extension and the declared format disagree, locked files, and files without an extension. The list has to be right before volume and review scope can be.",
    },
    plan: {
      obsolete: "Move to the target format where it still opens, and keep the original apart for now.",
      risk: "Check that it opens in a current program, then move it to the target format. Look at fonts, macros and embedded objects as well.",
      unknown: "Find out which program opens it and fill the format column first. Until then its preservation cannot be counted.",
      caution: "Check whether the source still exists. If it does, move it to a lossless format; if not, mark this file as the source.",
      accepted: "An accepted current format. Compare it with your institution's standard if that is stricter.",
      preferred: "A preferred format. Leave it as it is and correct only the format and version notes.",
    },
    planChecks: (r) => [
      `${NF.format(r.plan.reduce((s, g) => s + g.count, 0))} files are grouped by target format. Move one format at a time and record the result in the list.`,
      "Open every moved file and count pages, frames or playing time against the original.",
      "Do not delete an original until the review is finished. Decide disposal only after the review record exists.",
      "Files that held fonts, macros, embedded objects or encryption should stay marked after the move.",
    ],
    planNote: (n) => `${NF.format(n)} files to move`,
    bars: (n) => `${NF.format(n)} formats`,
    kpiNote: (r) => `${r.stats.files} files`,
    tableFiles: (rows) => rows.slice(0, 10).join(", ") + (rows.length > 10 ? ` +${rows.length - 10}` : ""),
    tableEmpty: "No format to show.",
    planEmpty: "Nothing to move. The list is already in preferred or accepted formats.",
    report: (r) => {
      const L = [];
      L.push(`${NF.format(r.stats.files)} files in ${NF.format(r.stats.formats)} formats were judged from the extension and the format column: preferred ${NF.format(r.counts.preferred || 0)}, accepted ${NF.format(r.counts.accepted || 0)}, conditional ${NF.format(r.counts.caution || 0)}, at risk ${NF.format(r.counts.risk || 0)}, obsolete ${NF.format(r.counts.obsolete || 0)}, unknown ${NF.format(r.counts.unknown || 0)}.`);
      L.push(`The risky-or-obsolete share is ${d1(r.stats.riskShare)}%; the preservation readiness score is ${r.score.toFixed(1)} ${r.grade} — preferred ${r.axes.preferred}/40, open standards ${r.axes.open}/20, lossless ${r.axes.lossless}/20, list hygiene ${r.axes.ready}/20.`);
      const targets = r.plan.map((g) => `${statusName(g.status, "en")} ${NF.format(g.count)} → ${targetName(g.target, "en")}`);
      L.push(targets.length ? `Transfer plan: ${targets.join(", ")}.` : "Nothing to move. The list is already in preferred or accepted formats.");
      L.push(`${r.findings.reduce((s, f) => s + f.rows.length, 0)} rows need a check, including ${NF.format(r.stats.encrypted)} locked files and ${NF.format(r.stats.unknown)} files whose format could not be identified.`);
      L.push("This verdict reads file names and the list only; it does not open files to confirm the format, macros or embedded objects. It does not replace opening the original and the moved copy side by side.");
      return L;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    saved: (name) => `Saved ${name}.`,
    copied2: "Sentences copied.",
  },
};

const t = T[EN ? "en" : "ko"];

const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-files", "#k-formats", "#k-risk", "#k-enc"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#fmt-bars", "#plan-list", "#plan-checks", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#fmt-table tbody").innerHTML = "";
  for (const id of ["#bars-note", "#kpi-note", "#plan-note"]) $(id).textContent = "—";
}

function run() {
  const text = $("#doc-text").value;
  state = analyze(text);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "long") $("#input-status").textContent = t.long(r.chars);
    else if (r && r.error === "rows") $("#input-status").textContent = t.rows(r.rows);
    else if (r && r.error === "empty") $("#input-status").textContent = t.empty;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready({
    files: r.stats.files,
    formats: r.stats.formats,
    risky: r.stats.risky,
    riskShare: r.stats.riskShare,
  });
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#score-note").textContent = t.scoreNote(RULE_DATE);
  const passed = AXES.filter((a) => r.axes[a.key] >= a.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(passed);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));
  $("#k-files").textContent = NF.format(r.stats.files);
  $("#k-formats").textContent = NF.format(r.stats.formats);
  $("#k-risk").textContent = NF.format(r.stats.obsolete + r.stats.risky);
  $("#k-enc").textContent = NF.format(r.stats.encrypted);
  $("#kpi-note").textContent = t.kpiNote(r);

  renderAxes(r);
  renderFindings(r);
  renderBars(r);
  renderTable(r);
  renderPlan(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const a of AXES) {
    const v = r.axes[a.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= a.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.axes[a.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / a.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${a.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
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
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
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
    h.textContent = c.title(f.data);
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `file ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `파일 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}건` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = c.text(f.data);
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderBars(r) {
  const box = $("#fmt-bars");
  box.innerHTML = "";
  const order = ["obsolete", "risk", "unknown", "caution", "accepted", "preferred"];
  const max = Math.max(1, ...order.map((k) => r.counts[k] || 0));
  for (const key of order) {
    const n = r.counts[key] || 0;
    const row = document.createElement("div");
    row.className = "bar";
    const name = document.createElement("span");
    name.textContent = statusName(key, EN ? "en" : "ko");
    const track = document.createElement("span");
    track.className = "bar__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.round((n / max) * 100)}%`;
    fill.style.background = STATUS_COLOR[key];
    if (!n) fill.style.width = "0";
    track.appendChild(fill);
    const val = document.createElement("b");
    val.textContent = String(n);
    row.append(name, track, val);
    box.appendChild(row);
  }
  $("#bars-note").textContent = t.bars(r.stats.formats);
}

function renderTable(r) {
  const tb = $("#fmt-table tbody");
  tb.innerHTML = "";
  if (!r.formats.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = t.tableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const f of r.formats) {
    const tr = document.createElement("tr");
    const ext = document.createElement("th");
    ext.scope = "row";
    ext.textContent = f.key === "unknown" ? "?" : `.${f.key}`;
    const name = document.createElement("td");
    name.textContent = EN ? f.en : f.ko;
    const cnt = document.createElement("td");
    cnt.className = "num";
    cnt.textContent = NF.format(f.count);
    const st = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    if (f.status === "risk" || f.status === "obsolete") chip.dataset.k = "dead";
    else if (f.status === "caution" || f.status === "unknown") chip.dataset.k = "orphan";
    chip.textContent = statusName(f.status, EN ? "en" : "ko");
    st.appendChild(chip);
    const target = document.createElement("td");
    target.textContent = f.target ? targetName(f.target, EN ? "en" : "ko") : "—";
    const files = document.createElement("td");
    files.className = "path";
    files.textContent = t.tableFiles(f.rows);
    tr.append(ext, name, cnt, st, target, files);
    tb.appendChild(tr);
  }
}

function renderPlan(r) {
  const box = $("#plan-list");
  box.innerHTML = "";
  if (!r.plan.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.planEmpty;
    box.appendChild(p);
  }
  r.plan.forEach((g, i) => {
    const card = document.createElement("article");
    card.className = "plancard";
    const num = document.createElement("span");
    num.className = "plancard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const body = document.createElement("div");
    const h = document.createElement("h3");
    h.textContent = `${statusName(g.status, EN ? "en" : "ko")} · ${g.formats.map((f) => (EN ? f.en : f.ko)).join(", ")} → ${targetName(g.target, EN ? "en" : "ko")}`;
    const p = document.createElement("p");
    p.textContent = t.plan[g.status] || "";
    const files = document.createElement("div");
    files.className = "files";
    files.textContent = EN
      ? `${NF.format(g.count)} files · no. ${t.tableFiles(g.rows)}`
      : `${NF.format(g.count)}건 · 파일 ${t.tableFiles(g.rows)}`;
    body.append(h, p, files);
    card.append(num, body);
    box.appendChild(card);
  });
  const ol = $("#plan-checks");
  ol.innerHTML = "";
  for (const line of t.planChecks(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
  $("#plan-note").textContent = t.planNote(r.plan.reduce((s, g) => s + g.count, 0));
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((a) => ({ a, lost: Math.round((a.max - r.axes[a.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ a, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.axes[a.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[a.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 10)) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.textContent = `${c.title(f.data)} — ${c.text(f.data)}`;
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
  $("#doc-text").value = sample(kind);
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
  $("#sample-mixed").addEventListener("click", () => useSample("mixed"));
  $("#sample-mixed-2").addEventListener("click", () => useSample("mixed"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  $("#sample-legacy").addEventListener("click", () => useSample("legacy"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      let text;
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(buf);
      } catch (err) {
        text = new TextDecoder("euc-kr").decode(buf);
      }
      $("#doc-text").value = text;
      run();
      $("#input-status").textContent = t.fileOk(state && state.ok ? state.stats.files : 0);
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

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Formatcheck report" : "이관 포맷 판정"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("formatcheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.saved("formatcheck-report.md");
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("formatcheck-formats.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.saved("formatcheck-formats.csv");
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("mixed", false);
