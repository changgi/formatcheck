/*!
 * formatcheck.js v1.0.0 — 이관 전 파일 목록에서 보존 포맷 위험을 가린다.
 * 셈은 이 파일이 하고, 화면(app.js)은 그리기만 한다. 외부 전송 0, 표준 API만.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const LIMITS = { maxRows: 5000, maxChars: 400000 };

/* ── 포맷 지식 ───────────────────────────────────────────────
 * status  preferred 공개·무손실·권장 | accepted 현행 수용 | caution 조건부 | risk 위험 | obsolete 폐기
 * open    open 공개 규격 | standard 사실상 표준·공개 명세 | proprietary 독점
 */
const F = (ko, en, family, status, open, lossy, target, basis, noteKo = "", noteEn = "") => ({
  ko, en, family, status, open, lossy, target, basis, noteKo, noteEn,
});

export const FORMATS = {
  pdf: F("PDF", "PDF", "document", "accepted", "open", false, "PDF/A-2b", "ISO 32000", "현행 PDF는 열람용으로 널리 쓰이지만 보존용은 PDF/A가 낫습니다.", "Current PDF is widely read, but PDF/A is the preservation profile."),
  pdfa: F("PDF/A", "PDF/A", "document", "preferred", "open", false, "PDF/A-2b", "ISO 19005", "보존용 PDF — 글꼴 내장과 자기완결을 요구합니다.", "Preservation PDF — embedded fonts and self-containment."),
  tif: F("TIFF", "TIFF", "image", "preferred", "open", false, "TIFF", "TIFF 6.0", "무손실 래스터. 압축은 무손실(LZW·ZIP)을 씁니다.", "Lossless raster; use lossless compression (LZW or ZIP)."),
  png: F("PNG", "PNG", "image", "preferred", "open", false, "PNG", "ISO 15948", "무손실 웹 이미지.", "Lossless web image."),
  jpg: F("JPEG", "JPEG", "image", "caution", "open", true, "TIFF", "ISO 10918", "손실 압축 — 원본 화질이 이미 줄어 있습니다.", "Lossy — the original detail is already reduced."),
  jp2: F("JPEG 2000", "JPEG 2000", "image", "preferred", "open", false, "JPEG 2000", "ISO 15444", "무손실 압축이 가능한 보존용 이미지.", "A preservation image with lossless compression."),
  gif: F("GIF", "GIF", "image", "caution", "proprietary", true, "PNG", "GIF89a", "256색 제한과 특허 이력이 있는 오래된 형식.", "An old format with 256 colours and a patent history."),
  bmp: F("BMP", "BMP", "image", "caution", "open", false, "TIFF", "BMP", "압축하지 않아 크고, 메타데이터가 거의 없습니다.", "Uncompressed and large, with almost no metadata."),
  psd: F("Photoshop", "Photoshop", "image", "risk", "proprietary", false, "TIFF", "Adobe", "편집 상태를 담은 독점 형식 — 완성본은 TIFF로.", "A proprietary editing format; keep the finished image as TIFF."),
  wmf: F("WMF", "WMF", "image", "risk", "proprietary", false, "SVG/PDF", "Microsoft", "윈도 메타파일 — 렌더링이 프로그램마다 다릅니다.", "Windows metafile — rendering differs between programs."),
  emf: F("EMF", "EMF", "image", "risk", "proprietary", false, "SVG/PDF", "Microsoft", "확장 메타파일 — 같은 문제가 있습니다.", "Enhanced metafile — the same problem."),
  svg: F("SVG", "SVG", "image", "accepted", "open", false, "SVG", "W3C", "벡터. 스크립트가 든 파일은 정적 SVG로 정리해야 합니다.", "Vector; files with scripts should be reduced to static SVG."),
  doc: F("Word 97–2003", "Word 97–2003", "document", "risk", "proprietary", false, "PDF/A + DOCX", "Microsoft", "이진 독점 형식 — 최신 프로그램에서 열리지 않을 수 있습니다.", "Binary proprietary — newer programs may not open it."),
  docx: F("Word (OOXML)", "Word (OOXML)", "document", "accepted", "open", false, "PDF/A + DOCX", "ISO 29500", "공개 규격이지만 포함 개체·매크로를 확인해야 합니다.", "An open standard, but check embedded objects and macros."),
  odt: F("OpenDocument 텍스트", "OpenDocument text", "document", "preferred", "open", false, "ODT", "ISO 26300", "공개 문서 규격.", "An open document standard."),
  hwp: F("한글 (이진)", "Hangul (binary)", "document", "risk", "proprietary", false, "PDF/A + HWPX", "한글과컴퓨터", "이진 독점 형식 — 뷰어·버전에 따라 열람이 갈립니다.", "Binary proprietary — opening depends on the viewer and version."),
  hwpx: F("한글 (OWPML)", "Hangul (OWPML)", "document", "accepted", "open", false, "PDF/A + HWPX", "OWPML", "공개 규격으로 바뀐 한글 문서.", "The open-standard Hangul document."),
  txt: F("텍스트", "Plain text", "document", "preferred", "open", false, "TXT (UTF-8)", "—", "문자셋을 함께 적어야 합니다(UTF-8 권장).", "Record the character set with it (UTF-8 preferred)."),
  rtf: F("RTF", "RTF", "document", "caution", "open", false, "PDF/A + DOCX", "Microsoft", "오래된 교환 형식 — 글꼴·개체가 원본과 다를 수 있습니다.", "An old interchange format; fonts and objects may differ."),
  xls: F("Excel 97–2003", "Excel 97–2003", "sheet", "risk", "proprietary", false, "XLSX + PDF/A", "Microsoft", "이진 독점 형식 — 수식·매크로가 숨을 수 있습니다.", "Binary proprietary — formulas and macros can hide."),
  xlsx: F("Excel (OOXML)", "Excel (OOXML)", "sheet", "accepted", "open", false, "XLSX + PDF/A", "ISO 29500", "공개 규격. 계산 결과를 함께 남기려면 PDF/A를 덧붙입니다.", "An open standard; add PDF/A when the computed view matters."),
  ods: F("OpenDocument 스프레드시트", "OpenDocument sheet", "sheet", "preferred", "open", false, "ODS", "ISO 26300", "공개 스프레드시트 규격.", "An open spreadsheet standard."),
  csv: F("CSV", "CSV", "sheet", "accepted", "open", false, "CSV (UTF-8)", "RFC 4180", "단순하지만 형식·문자셋을 목록에 적어야 합니다.", "Simple, but record the dialect and character set."),
  ppt: F("PowerPoint 97–2003", "PowerPoint 97–2003", "presentation", "risk", "proprietary", false, "PPTX + PDF/A", "Microsoft", "이진 독점 형식.", "Binary proprietary."),
  pptx: F("PowerPoint (OOXML)", "PowerPoint (OOXML)", "presentation", "accepted", "open", false, "PPTX + PDF/A", "ISO 29500", "공개 규격. 글꼴 내장 여부를 확인하세요.", "An open standard; check embedded fonts."),
  odp: F("OpenDocument 프레젠테이션", "OpenDocument presentation", "presentation", "preferred", "open", false, "ODP", "ISO 26300", "공개 프레젠테이션 규격.", "An open presentation standard."),
  dbf: F("dBASE", "dBASE", "database", "risk", "proprietary", false, "CSV + DB dump", "dBASE", "오래된 데이터베이스 파일 — 문자셋·인덱스가 따로 놉니다.", "An old database file; character set and indexes live apart."),
  mdb: F("Access (MDB)", "Access (MDB)", "database", "risk", "proprietary", false, "CSV + SQL dump", "Microsoft", "독점 데이터베이스 — 프로그램 없이는 열기 어렵습니다.", "A proprietary database, hard to open without the program."),
  accdb: F("Access (ACCDB)", "Access (ACCDB)", "database", "risk", "proprietary", false, "CSV + SQL dump", "Microsoft", "독점 데이터베이스.", "A proprietary database."),
  sql: F("SQL 덤프", "SQL dump", "database", "accepted", "open", false, "SQL (UTF-8)", "—", "텍스트 덤프 — 문자셋과 스키마를 함께 남기세요.", "A text dump; keep the character set and schema with it."),
  xml: F("XML", "XML", "data", "preferred", "open", false, "XML", "W3C", "공개 구조 — 스키마(XSD)를 함께 남겨야 합니다.", "An open structure; keep the schema (XSD) with it."),
  json: F("JSON", "JSON", "data", "accepted", "open", false, "JSON", "RFC 8259", "공개 구조 — UTF-8로 적습니다.", "An open structure, written as UTF-8."),
  html: F("HTML", "HTML", "web", "caution", "open", false, "HTML + PDF/A", "W3C", "외부 자원(그림·CSS)이 사라지면 화면이 무너집니다.", "If external assets (images, CSS) vanish, the page breaks."),
  md: F("Markdown", "Markdown", "document", "accepted", "open", false, "MD + PDF/A", "—", "사람이 읽는 텍스트 — 렌더링 결과를 함께 남기세요.", "Human-readable text; keep a rendered copy with it."),
  mp4: F("MP4", "MP4", "video", "accepted", "open", false, "MP4 (H.264)", "ISO 14496-14", "컨테이너 — 코덱(H.264 등)을 목록에 적어야 합니다.", "A container; record the codec (H.264 etc.)."),
  mov: F("QuickTime", "QuickTime", "video", "caution", "proprietary", true, "MP4", "Apple", "코덱이 다양해 재생이 갈립니다.", "Codecs vary, so playback differs."),
  avi: F("AVI", "AVI", "video", "caution", "proprietary", true, "MP4", "Microsoft", "오래된 컨테이너 — 코덱에 따라 열리지 않습니다.", "An old container; playback depends on the codec."),
  wmv: F("WMV", "WMV", "video", "obsolete", "proprietary", true, "MP4", "Microsoft", "DRM이 걸린 파일이 많고 지원이 줄었습니다.", "Often DRM-locked and less supported."),
  asf: F("ASF", "ASF", "video", "obsolete", "proprietary", true, "MP4", "Microsoft", "윈도 미디어 컨테이너.", "Windows Media container."),
  rm: F("RealMedia", "RealMedia", "video", "obsolete", "proprietary", true, "MP4", "RealNetworks", "재생 환경이 거의 남지 않았습니다.", "Almost no playback environment remains."),
  wav: F("WAV", "WAV", "audio", "accepted", "open", false, "WAV/BWF", "RIFF", "비압축 — 보존용으로 낫지만 용량이 큽니다.", "Uncompressed — good for preservation, but large."),
  mp3: F("MP3", "MP3", "audio", "caution", "open", true, "FLAC/WAV", "ISO 11172-3", "손실 압축 — 원음이 이미 줄었습니다.", "Lossy — the original sound is already reduced."),
  flac: F("FLAC", "FLAC", "audio", "preferred", "open", false, "FLAC", "FLAC", "무손실 압축 음원.", "Lossless compressed audio."),
  m4a: F("AAC (M4A)", "AAC (M4A)", "audio", "caution", "open", true, "FLAC/WAV", "ISO 14496-3", "손실 압축 — 원음이 줄었습니다.", "Lossy — the original sound is reduced."),
  zip: F("ZIP", "ZIP", "package", "caution", "open", false, "ZIP (열린 압축)", "PKWARE", "묶음 — 안을 풀어 파일 단위로 대장에 올려야 합니다.", "A package; unpack it and list files one by one."),
  "7z": F("7z", "7z", "package", "caution", "open", false, "ZIP", "7-Zip", "묶음 — 해제 도구가 필요합니다.", "A package that needs an extractor."),
  rar: F("RAR", "RAR", "package", "risk", "proprietary", false, "ZIP", "RARLAB", "독점 압축 — 해제 도구의 지속을 보장하기 어렵습니다.", "Proprietary compression; the extractor's longevity is uncertain."),
  tar: F("TAR", "TAR", "package", "accepted", "open", false, "TAR", "POSIX", "묶음 — 압축 없이 파일을 담습니다.", "A package that holds files without compression."),
  gz: F("gzip", "gzip", "package", "accepted", "open", false, "TAR", "RFC 1952", "한 파일 압축 — 무손실.", "Single-file compression, lossless."),
  exe: F("실행 파일", "Executable", "binary", "risk", "proprietary", false, "기록에서 제외", "—", "실행 파일은 기록물로 보존하지 않습니다.", "An executable is not kept as a record."),
  msi: F("설치 패키지", "Installer", "binary", "risk", "proprietary", false, "기록에서 제외", "Microsoft", "설치 파일 — 기록물로 보존하지 않습니다.", "An installer — not kept as a record."),
  iso: F("디스크 이미지", "Disc image", "binary", "caution", "open", false, "파일 단위 추출", "ISO 9660", "이미지 — 안의 파일을 꺼내 대장에 올리는 편이 낫습니다.", "An image; extract its files into the list."),
  pages: F("Pages", "Pages", "document", "risk", "proprietary", false, "PDF/A + DOCX", "Apple", "독점 형식 — 다른 환경에서 열기 어렵습니다.", "Proprietary, hard to open elsewhere."),
  key: F("Keynote", "Keynote", "presentation", "risk", "proprietary", false, "PDF/A + PPTX", "Apple", "독점 형식.", "Proprietary."),
  numbers: F("Numbers", "Numbers", "sheet", "risk", "proprietary", false, "PDF/A + XLSX", "Apple", "독점 형식.", "Proprietary."),
  msg: F("Outlook 메시지", "Outlook message", "mail", "risk", "proprietary", false, "EML + PDF/A", "Microsoft", "독점 메일 형식 — 첨부와 본문을 따로 남기세요.", "A proprietary mail format; keep body and attachments apart."),
  eml: F("EML", "EML", "mail", "accepted", "open", false, "EML", "RFC 5322", "공개 메일 형식 — 첨부를 함께 남기세요.", "An open mail format; keep the attachments with it."),
  dwg: F("AutoCAD", "AutoCAD", "cad", "risk", "proprietary", false, "PDF/A + DXF", "Autodesk", "독점 도면 형식 — 버전마다 다릅니다.", "A proprietary drawing format that varies by version."),
  dxf: F("DXF", "DXF", "cad", "accepted", "open", false, "DXF", "Autodesk", "공개 교환 형식.", "An open interchange format."),
  shp: F("Shapefile", "Shapefile", "geo", "accepted", "standard", false, "SHP + CSD", "ESRI", "여러 파일이 한 벌 — 짝 파일을 함께 남기세요.", "A set of files; keep the companion files together."),
  img: F("원시 이미지", "Raw image", "image", "risk", "proprietary", false, "TIFF", "제조사", "카메라 원시 형식 — 제조사·기종마다 다릅니다.", "A camera raw format that varies by maker and model."),
};

const ALIASES = {
  jpeg: "jpg", jpe: "jpg", tiff: "tif", "pdf/a": "pdfa", pdfa: "pdfa", "pdf-a": "pdfa",
  htm: "html", yml: "yml", tgz: "gz", "7zip": "7z", md: "md", markdown: "md",
  m4v: "mp4", mpeg: "mp4", mpg: "mp4", aac: "m4a", wave: "wav", bwf: "wav",
  dotx: "docx", xlsm: "xlsx", xltx: "xlsx", pptm: "pptx", potx: "pptx",
  cr2: "img", nef: "img", arw: "img", dng: "img", orf: "img", raf: "img",
};

export const STATUS = ["preferred", "accepted", "caution", "risk", "obsolete", "unknown"];

const STATUS_LABEL = {
  ko: { preferred: "권장", accepted: "수용", caution: "조건부", risk: "위험", obsolete: "폐기", unknown: "모름" },
  en: { preferred: "Preferred", accepted: "Accepted", caution: "Conditional", risk: "At risk", obsolete: "Obsolete", unknown: "Unknown" },
};

const FAMILY_LABEL = {
  ko: { document: "문서", sheet: "표", presentation: "발표", image: "이미지", video: "영상", audio: "소리", data: "데이터", database: "데이터베이스", web: "웹", package: "묶음", mail: "메일", cad: "도면", geo: "지리", binary: "이진" },
  en: { document: "Document", sheet: "Sheet", presentation: "Slides", image: "Image", video: "Video", audio: "Audio", data: "Data", database: "Database", web: "Web", package: "Package", mail: "Mail", cad: "CAD", geo: "Geo", binary: "Binary" },
};

const TARGET_EN = {
  "ZIP (열린 압축)": "ZIP (open)",
  "기록에서 제외": "exclude from records",
  "파일 단위 추출": "extract files",
  "확인 필요": "needs a check",
  "PDF/A + DOCX": "PDF/A + DOCX",
  "PDF/A + HWPX": "PDF/A + HWPX",
  "PDF/A + XLSX": "PDF/A + XLSX",
  "PDF/A + PPTX": "PDF/A + PPTX",
  "CSV + DB dump": "CSV + DB dump",
  "CSV + SQL dump": "CSV + SQL dump",
  "HTML + PDF/A": "HTML + PDF/A",
  "MD + PDF/A": "MD + PDF/A",
  "SHP + CSD": "SHP + CSD",
  "EML + PDF/A": "EML + PDF/A",
  "TXT (UTF-8)": "TXT (UTF-8)",
  "CSV (UTF-8)": "CSV (UTF-8)",
  "SQL (UTF-8)": "SQL (UTF-8)",
  "MP4 (H.264)": "MP4 (H.264)",
  "XLSX + PDF/A": "XLSX + PDF/A",
  "PPTX + PDF/A": "PPTX + PDF/A",
};

/** 옮길 대상 포맷 이름 — 영문판에서도 같은 표기를 쓴다. */
export function targetName(target, lang = "ko") {
  if (!target) return "";
  if (lang !== "en") return target;
  return TARGET_EN[target] || target;
}

export function statusName(status, lang = "ko") {
  return STATUS_LABEL[lang === "en" ? "en" : "ko"][status] || status;
}

export function familyName(family, lang = "ko") {
  return FAMILY_LABEL[lang === "en" ? "en" : "ko"][family] || family;
}

/* ── 목록 읽기 ─────────────────────────────────────────────── */

const norm = (s) => String(s == null ? "" : s).replace(/\uFEFF/g, "").trim();

function splitLine(line, delim) {
  if (delim === "\t") return line.split("\t");
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const PATH_KEYS = /^(경로|파일|파일명|파일경로|path|file|filename|name|location)$/i;
const FORMAT_KEYS = /^(포맷|형식|확장자|format|type|extension|ext)$/i;
const SIZE_KEYS = /^(크기|용량|바이트|size|bytes|length)$/i;
const NOTE_KEYS = /^(비고|메모|참고|note|notes|remark|remarks|memo|comment)$/i;

export function parseInventory(text) {
  const src = String(text == null ? "" : text).replace(/\r\n?/g, "\n");
  if (!src.trim()) return { ok: false, error: "empty" };
  if (src.length > LIMITS.maxChars) return { ok: false, error: "long", chars: src.length };
  const lines = src.split("\n").filter((l) => l.trim());
  if (!lines.length) return { ok: false, error: "empty" };
  if (lines.length - 1 > LIMITS.maxRows) return { ok: false, error: "rows", rows: lines.length };

  const delim = lines[0].includes("\t") ? "\t" : lines[0].includes(",") ? "," : "";
  const first = delim ? splitLine(lines[0], delim).map(norm) : [norm(lines[0])];
  const hasHeader = first.some((c) => PATH_KEYS.test(c) || FORMAT_KEYS.test(c) || SIZE_KEYS.test(c) || NOTE_KEYS.test(c));

  let cols = { path: 0, format: -1, size: -1, note: -1 };
  let body = lines;
  if (hasHeader) {
    cols = { path: -1, format: -1, size: -1, note: -1 };
    first.forEach((c, i) => {
      if (cols.path < 0 && PATH_KEYS.test(c)) cols.path = i;
      else if (cols.format < 0 && FORMAT_KEYS.test(c)) cols.format = i;
      else if (cols.size < 0 && SIZE_KEYS.test(c)) cols.size = i;
      else if (cols.note < 0 && NOTE_KEYS.test(c)) cols.note = i;
    });
    if (cols.path < 0 && cols.format < 0) cols.path = 0;
    body = lines.slice(1);
  }

  const cellsOf = (line) => (delim ? splitLine(line, delim) : [line]);
  const rows = body.map((line, i) => {
    const cells = cellsOf(line);
    const path = norm(cells[cols.path >= 0 ? cols.path : 0]);
    const declared = cols.format >= 0 ? norm(cells[cols.format] || "").replace(/^\./, "").toLowerCase() : "";
    const sizeRaw = cols.size >= 0 ? norm(cells[cols.size] || "") : "";
    const note = cols.note >= 0 ? norm(cells[cols.note] || "") : "";
    const ext = (path.match(/\.([A-Za-z0-9]{1,8})$/) || [])[1] || "";
    const size = /^\d+$/.test(sizeRaw.replace(/[,_ ]/g, "")) ? Number(sizeRaw.replace(/[,_ ]/g, "")) : null;
    const encrypted = /암호|비밀번호|잠김|잠금|password|encrypt|locked|drm/i.test(note);
    return { n: i + 1, path, ext: ext.toLowerCase(), declared, size, note, encrypted };
  }).filter((r) => r.path);

  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, rows, delim: delim || "line", header: hasHeader };
}

/* ── 한 파일 판정 ──────────────────────────────────────────── */

const keyOf = (ext) => {
  const e = String(ext || "").replace(/^\./, "").toLowerCase();
  if (!e) return "";
  if (FORMATS[e]) return e;
  if (ALIASES[e]) return ALIASES[e];
  /* pdf/a-2b 같은 표기를 pdfa로 */
  if (/^pdfa?(-\d)?/.test(e) || e === "pdf/a") return "pdfa";
  return "";
};

const WEIGHT = { preferred: 1, accepted: 0.8, caution: 0.4, risk: 0.15, obsolete: 0, unknown: 0.3 };

export function judgeRow(row) {
  const extKey = keyOf(row.ext);
  const declaredKey = keyOf(row.declared);
  const fmtKey = declaredKey || extKey;
  const fmt = FORMATS[fmtKey] || null;
  const flags = [];
  if (!row.ext) flags.push("no_ext");
  else if (!extKey) flags.push("unknown_ext");
  const compatible = (a, b) => a === b || (a === "pdfa" && b === "pdf") || (b === "pdfa" && a === "pdf");
  if (declaredKey && extKey && !compatible(declaredKey, extKey)) flags.push("mismatch");
  if (row.encrypted) flags.push("encrypted");
  if (row.size === 0) flags.push("zero_size");
  if (fmt && fmt.status === "obsolete") flags.push("obsolete");
  if (fmt && fmt.status === "risk") flags.push("risky");
  if (fmt && fmt.lossy) flags.push("lossy");
  if (fmt && fmt.open === "proprietary" && fmt.status !== "obsolete") flags.push("proprietary");
  if (fmtKey === "zip" || fmtKey === "7z" || fmtKey === "rar" || fmtKey === "tar" || fmtKey === "gz" || fmtKey === "iso") flags.push("package");

  return {
    ...row,
    format: fmtKey || "unknown",
    fmt,
    flags,
    status: fmt ? fmt.status : "unknown",
  };
}

/* ── 판정 ─────────────────────────────────────────────────── */

const AXES = [
  { key: "preferred", max: 40 },
  { key: "open", max: 20 },
  { key: "lossless", max: 20 },
  { key: "ready", max: 20 },
];

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

const d1 = (v) => Math.round(v * 10) / 10;

export function analyze(text) {
  const parsed = parseInventory(text);
  if (!parsed.ok) return parsed;

  const rows = parsed.rows.map(judgeRow);
  const n = rows.length;
  const share = (pred) => rows.filter(pred).length / n;

  const prefScore = rows.reduce((s, r) => s + WEIGHT[r.status], 0) / n;
  const openScore = rows.reduce((s, r) => s + (r.fmt ? (r.fmt.open === "proprietary" ? 0.2 : 1) : 0.3), 0) / n;
  const losslessScore = rows.reduce((s, r) => s + (r.fmt ? (r.fmt.lossy ? 0.25 : 1) : 0.5), 0) / n;
  const cleanList = rows.filter((r) => !r.flags.includes("unknown_ext") && !r.flags.includes("no_ext") && !r.flags.includes("encrypted") && !r.flags.includes("mismatch")).length / n;

  const axes = {
    preferred: d1(40 * prefScore),
    open: d1(20 * openScore),
    lossless: d1(20 * losslessScore),
    ready: d1(20 * cleanList),
  };
  const score = d1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 이관 계획 — 위험한 포맷부터, 대상 포맷별로 묶는다. */
  const planMap = new Map();
  for (const r of rows) {
    if (r.status === "preferred" || r.status === "accepted") continue;
    const target = r.fmt ? r.fmt.target : "확인 필요";
    const key = `${r.status}|${target}`;
    if (!planMap.has(key)) {
      planMap.set(key, {
        status: r.status,
        target,
        formats: new Map(),
        rows: [],
        count: 0,
      });
    }
    const g = planMap.get(key);
    g.rows.push(r.n);
    g.count += 1;
    if (r.fmt) g.formats.set(r.fmt.ko, r.fmt.en);
    else g.formats.set(r.ext ? `.${r.ext}` : "(확장자 없음)", r.ext ? `.${r.ext}` : "(no extension)");
  }
  const order = { obsolete: 0, risk: 1, unknown: 2, caution: 3, accepted: 4, preferred: 5 };
  const plan = [...planMap.values()]
    .map((g) => ({ ...g, formats: [...g.formats].map(([ko, en]) => ({ ko, en })) }))
    .sort((a, b) => order[a.status] - order[b.status] || b.count - a.count);

  /* 포맷별 분포 */
  const byFormat = new Map();
  for (const r of rows) {
    const k = r.format;
    if (!byFormat.has(k)) {
      byFormat.set(k, {
        key: k,
        ko: r.fmt ? r.fmt.ko : r.ext ? `.${r.ext}` : "확장자 없음",
        en: r.fmt ? r.fmt.en : r.ext ? `.${r.ext}` : "No extension",
        status: r.status,
        family: r.fmt ? r.fmt.family : "binary",
        target: r.fmt ? r.fmt.target : "확인 필요",
        count: 0,
        rows: [],
      });
    }
    const g = byFormat.get(k);
    g.count += 1;
    g.rows.push(r.n);
  }
  const formats = [...byFormat.values()].sort((a, b) => order[a.status] - order[b.status] || b.count - a.count);

  const findings = [];
  const rowsOf = (flag) => rows.filter((r) => r.flags.includes(flag)).map((r) => r.n);
  const push = (code, severity, list, data) => {
    if (list.length) findings.push({ code, severity, rows: list, data });
  };
  push("obsolete", "high", rowsOf("obsolete"), { n: rowsOf("obsolete").length });
  push("risky", "high", rowsOf("risky"), { n: rowsOf("risky").length });
  push("encrypted", "high", rowsOf("encrypted"), { n: rowsOf("encrypted").length });
  push("lossy", "med", rowsOf("lossy"), { n: rowsOf("lossy").length });
  push("proprietary", "med", rowsOf("proprietary"), { n: rowsOf("proprietary").length });
  push("unknown_ext", "med", rowsOf("unknown_ext"), { n: rowsOf("unknown_ext").length });
  push("no_ext", "med", rowsOf("no_ext"), { n: rowsOf("no_ext").length });
  push("mismatch", "med", rowsOf("mismatch"), { n: rowsOf("mismatch").length });
  push("package", "low", rowsOf("package"), { n: rowsOf("package").length });
  push("zero_size", "low", rowsOf("zero_size"), { n: rowsOf("zero_size").length });

  const riskShare = rows.filter((r) => r.status === "risk" || r.status === "obsolete").length / n;
  const band = riskShare === 0 && axes.ready >= 18 ? "ready" : riskShare > 0.25 ? "heavy" : "partial";

  const counts = {};
  rows.forEach((r) => { counts[r.status] = (counts[r.status] || 0) + 1; });

  return {
    ok: true,
    score,
    grade: gradeOf(score),
    band,
    axes,
    rows,
    formats,
    plan,
    findings,
    counts,
    stats: {
      files: n,
      formats: formats.length,
      obsolete: rowsOf("obsolete").length,
      risky: rowsOf("risky").length,
      encrypted: rowsOf("encrypted").length,
      unknown: rowsOf("unknown_ext").length + rowsOf("no_ext").length,
      riskShare: Math.round(riskShare * 1000) / 10,
    },
    delim: parsed.delim,
  };
}

export function toCsv(result, lang = "ko") {
  if (!result || result.ok === false) return "";
  const head = lang === "en"
    ? ["row", "path", "format", "status", "open", "lossy", "action", "files"]
    : ["행", "경로", "포맷", "상태", "공개", "손실", "조치", "건수"];
  const body = result.formats.map((f) => [
    f.rows.join(" "),
    f.rows.length === 1 ? (result.rows.find((r) => r.n === f.rows[0]) || {}).path || "" : "",
    lang === "en" ? f.en : f.ko,
    statusName(f.status, lang),
    "",
    "",
    targetName(f.target, lang),
    f.count,
  ]);
  return [head, ...body]
    .map((cells) => cells.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
}
