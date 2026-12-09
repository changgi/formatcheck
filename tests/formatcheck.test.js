import { describe, it, expect } from "vitest";
import {
  analyze, parseInventory, judgeRow, statusName, familyName, toCsv, gradeOf, FORMATS, VERSION,
} from "../assets/formatcheck.js";
import { SAMPLE_MIXED, SAMPLE_CLEAN, SAMPLE_LEGACY, sample } from "../data/samples.js";

const codes = (r) => r.findings.map((f) => f.code);

describe("목록 읽기", () => {
  it("머리글과 쉼표를 읽는다", () => {
    const p = parseInventory("경로,포맷,크기,비고\n2026/a.doc,,1024,결재본");
    expect(p.ok).toBe(true);
    expect(p.header).toBe(true);
    expect(p.rows.length).toBe(1);
    expect(p.rows[0].ext).toBe("doc");
    expect(p.rows[0].size).toBe(1024);
    expect(p.rows[0].note).toBe("결재본");
  });

  it("탭 목록도 읽는다", () => {
    const p = parseInventory("path\tformat\na.pdf\tpdf");
    expect(p.delim).toBe("\t");
    expect(p.rows[0].path).toBe("a.pdf");
    expect(p.rows[0].declared).toBe("pdf");
  });

  it("머리글 없는 경로 목록을 읽는다", () => {
    const p = parseInventory("2026/a.hwp\n2026/b.tif");
    expect(p.header).toBe(false);
    expect(p.rows.length).toBe(2);
    expect(p.rows[1].ext).toBe("tif");
  });

  it("따옴표 안의 쉼표를 지킨다", () => {
    const p = parseInventory('경로,비고\n"a, b.doc","스캔, 2쪽"');
    expect(p.rows[0].path).toBe("a, b.doc");
    expect(p.rows[0].note).toBe("스캔, 2쪽");
  });

  it("빈 입력과 너무 많은 행", () => {
    expect(parseInventory("").error).toBe("empty");
    expect(parseInventory("경로\n" + "a.txt\n".repeat(5002)).error).toBe("rows");
  });
});

describe("한 파일 판정", () => {
  const row = (path, declared = "", note = "") => judgeRow({ n: 1, path, ext: (path.match(/\.(\w+)$/) || [])[1] || "", declared, size: 1, note, encrypted: /암호|비밀번호|password/i.test(note) });

  it("이진 오피스는 위험", () => {
    expect(row("a.doc").status).toBe("risk");
    expect(row("a.xls").status).toBe("risk");
    expect(row("a.hwp").status).toBe("risk");
  });
  it("무손실 보존 포맷은 권장", () => {
    expect(row("a.tif").status).toBe("preferred");
    expect(row("a.flac").status).toBe("preferred");
    expect(row("a.odt").status).toBe("preferred");
  });
  it("손실 압축은 조건부", () => {
    expect(row("a.jpg").status).toBe("caution");
    expect(row("a.jpg").flags).toContain("lossy");
  });
  it("폐기 형식과 암호 압축", () => {
    expect(row("a.wmv").flags).toContain("obsolete");
    expect(row("a.zip", "", "비밀번호 있음").flags).toContain("encrypted");
  });
  it("선언과 확장자가 다르면 짚는다", () => {
    expect(row("a.pdf", "csv").flags).toContain("mismatch");
    expect(row("a.pdf", "pdf/a").flags).not.toContain("mismatch");
  });
  it("모르는 확장자와 확장자 없음", () => {
    expect(row("a.zzz").status).toBe("unknown");
    expect(row("발송대장").flags).toContain("no_ext");
  });
  it("포맷 이름", () => {
    expect(statusName("risk", "ko")).toBe("위험");
    expect(statusName("risk", "en")).toBe("At risk");
    expect(familyName("document", "ko")).toBe("문서");
    expect(Object.keys(FORMATS).length).toBeGreaterThan(45);
  });
});

describe("표본 판정", () => {
  const mixed = analyze(SAMPLE_MIXED);
  const clean = analyze(SAMPLE_CLEAN);
  const legacy = analyze(SAMPLE_LEGACY);

  it("이관 목록 — 69.7 D", () => {
    expect(mixed.ok).toBe(true);
    expect(mixed.score).toBe(69.7);
    expect(mixed.grade).toBe("D");
    expect(mixed.band).toBe("heavy");
  });

  it("이관 목록 — 파일 14건, 위험 5건", () => {
    expect(mixed.stats.files).toBe(14);
    expect(mixed.counts.risk).toBe(5);
    expect(mixed.counts.caution).toBe(3);
    expect(mixed.stats.encrypted).toBe(1);
    expect(codes(mixed)).toContain("mismatch");
  });

  it("이관 목록 — 계획이 위험부터", () => {
    expect(mixed.plan.length).toBe(5);
    expect(mixed.plan[0].status).toBe("risk");
    expect(mixed.plan[0].count).toBeGreaterThan(0);
  });

  it("정리된 목록 — 97.6 A+", () => {
    expect(clean.score).toBe(97.6);
    expect(clean.grade).toBe("A+");
    expect(clean.band).toBe("ready");
    expect(clean.stats.obsolete + clean.stats.risky).toBe(0);
  });

  it("옛 목록 — 47 F", () => {
    expect(legacy.score).toBe(47);
    expect(legacy.grade).toBe("F");
    expect(legacy.stats.obsolete).toBe(1);
    expect(legacy.counts.risk).toBe(6);
  });

  it("네 축의 합이 점수와 같다", () => {
    for (const r of [mixed, clean, legacy]) {
      const sum = r.axes.preferred + r.axes.open + r.axes.lossless + r.axes.ready;
      expect(Math.abs(sum - r.score)).toBeLessThan(0.15);
    }
  });

  it("포맷 분포의 건수 합이 파일 수와 같다", () => {
    for (const r of [mixed, clean, legacy]) {
      expect(r.formats.reduce((s, f) => s + f.count, 0)).toBe(r.stats.files);
    }
  });

  it("표본은 언어와 무관하게 같다", () => {
    expect(sample("mixed")).toBe(SAMPLE_MIXED);
    expect(sample("clean")).toBe(SAMPLE_CLEAN);
    expect(sample("legacy")).toBe(SAMPLE_LEGACY);
  });
});

describe("경계와 내보내기", () => {
  it("등급 경계", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(94.9)).toBe("A");
    expect(gradeOf(69.7)).toBe("D");
    expect(gradeOf(47)).toBe("F");
  });
  it("CSV 머리글과 줄 수", () => {
    const r = analyze(SAMPLE_MIXED);
    const csv = toCsv(r, "ko").split("\r\n");
    expect(csv[0]).toBe('"행","경로","포맷","상태","공개","손실","조치","건수"');
    expect(csv.length).toBe(r.formats.length + 1);
  });
  it("영문 CSV 머리글", () => {
    expect(toCsv(analyze(SAMPLE_MIXED), "en").split("\r\n")[0]).toContain('"path"');
  });
  it("버전", () => {
    expect(VERSION).toBe("1.0.0");
  });
});
