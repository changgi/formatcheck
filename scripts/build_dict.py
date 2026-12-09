#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Formatcheck 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
  python3 scripts/build_i18n.py data/i18n-ko-en.json i18n.js scripts/i18n.template.js
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Formatcheck — Will it still open in twenty years?",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Before the transfer: will it still open in twenty years?",
        "og:description": "Obsolete formats, proprietary standards, lossy compression, locks and declared-versus-actual mismatches, file by file.",
        "twitter:title": "Formatcheck — Will it still open in twenty years?",
        "twitter:description": "Format risk and a transfer plan on one screen. The list stays in the browser.",
        "description": "Paste a file list and Formatcheck weighs every format for obsolescence, proprietary standards, lossy compression, locks and declared-versus-actual mismatches, then sets the transfer order and target formats. The list never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Formatcheck 홈": "Formatcheck home",
    "이관 포맷 위험 판정": "Transfer format risk",
    "주요 섹션": "Main sections",
    "목록": "List",
    "판정": "Verdict",
    "포맷": "Formats",
    "계획": "Plan",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "목록 넣기로 바로 가기": "Skip to the list input",
    # ── 히어로 ───────────────────────────────────────────────────
    "이관 전에,": "Before the transfer,",
    "열리는 파일인지부터": "start with whether it opens",
    "파일 목록 한 장이면 충분합니다. Formatcheck는 포맷마다 폐기 위험과 독점 규격, 손실 압축, 암호, 선언과 확장자의 불일치를 가려 파일 번호로 짚고, 어떤 파일부터 어떤 포맷으로 옮길지 순서를 세웁니다. 목록은 브라우저를 떠나지 않습니다.":
        "One file list is enough. Formatcheck weighs each format for obsolescence, proprietary standards, lossy compression, locks and declared-versus-actual mismatches, names the file numbers, and sets what moves first and to which format. The list never leaves the browser.",
    "표본으로 판정하기": "Judge the sample",
    "내 목록 넣기": "Use my list",
    "판정 기준": "Verdict rules",
    "포맷 지식": "formats known",
    "위험 등급": "risk levels",
    "판정 축": "axes",
    "전송": "sent",
    "표본 이관 목록 판정 요약": "Sample transfer list verdict",
    "표본 · 한빛기록원 이관 목록": "Sample · Hanbit Archives transfer list",
    "14건 · 9포맷": "14 files · 9 formats",
    "위험 5건 · 조건부 3건": "5 at risk · 3 conditional",
    "네 축": "Four axes",
    "권장 포맷": "Preferred formats",
    "공개 규격": "Open standards",
    "무손실": "Lossless",
    "목록 정비": "List hygiene",
    "위험": "At risk",
    "권장": "Preferred",
    "옮길 곳": "Target",
    "폐기": "Obsolete",
    "0건": "0",
    "1건": "1",
    "암호": "locked",
    "불일치": "mismatch",
    # ── 01 목록 ──────────────────────────────────────────────────
    "01 — 목록": "01 — List",
    "파일 목록을 그대로 붙여넣으세요": "Paste the file list as it is",
    "경로·포맷·크기·비고 네 열이면 충분하고, 한 줄에 경로 하나만 있어도 됩니다. 쉼표와 탭을 모두 받으며, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 파일명만으로 확장자를 읽고, 선언한 포맷이 있으면 함께 대조합니다.":
        "Four columns — path, format, size, note — are enough, and one path per line works too. Commas and tabs are both accepted, and a table copied from a spreadsheet can be pasted as is. The extension is read from the name, and any declared format is checked against it.",
    "이관 목록": "Transfer list",
    "목록 파일 고르기": "Choose a list file",
    "표본 — 흔한 이관 목록": "Sample — an ordinary transfer list",
    "표본 — 정리된 목록": "Sample — a tidy list",
    "표본 — 옛 포맷만": "Sample — old formats only",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글": "Header",
    "경로, 포맷, 크기, 비고": "path, format, size, note",
    "— 비고에 ‘암호·비밀번호’가 있으면 잠긴 파일로 셉니다. 목록과 파일은 전송되지 않고, 5MB까지 읽습니다.":
        "— a note saying password or encrypted counts the file as locked. Neither the list nor the file is sent, and files up to 5 MB are read.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "무엇이 20년을 못 버티나": "What will not last twenty years",
    "점수는 네 축의 합입니다. 점수와 별도로, 이 목록만으로는 알 수 없는 것(파일 안의 매크로·내장 개체, 실제로 열리는지)을 늘 함께 적습니다.":
        "The score is the sum of four axes. Apart from the score, the page always says what this list cannot tell — macros and embedded objects inside the files, and whether they actually open.",
    "보존 준비 점수": "Preservation readiness",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "발견한 것": "What was found",
    "심각도 필터": "Filter by severity",
    "전체": "All",
    # ── 03 포맷 ──────────────────────────────────────────────────
    "03 — 포맷": "03 — Formats",
    "어느 포맷이 얼마나 있나": "Which format, and how much of it",
    "위험한 등급부터 섭니다. 같은 포맷이라도 선언과 확장자가 어긋난 줄은 따로 확인해야 하므로, 표의 파일 번호를 보세요.":
        "They are listed from the riskiest grade. A row whose declared format and extension disagree needs its own check, so read the file numbers in the table.",
    "등급별 분포": "By grade",
    "한눈에": "At a glance",
    "파일": "Files",
    "위험·폐기": "At risk or obsolete",
    "잠긴 파일": "Locked files",
    "위험·폐기 비율이 25%를 넘으면 ‘먼저 옮길 것’으로 봅니다. 잠긴 파일은 열어 확인하기 전까지 보존 여부를 정할 수 없습니다.":
        "A risky-or-obsolete share above 25% is treated as ‘move first’. A locked file's preservation cannot be decided until it is opened.",
    "이름": "Name",
    "건수": "Count",
    "상태": "Status",
    "파일 번호": "File no.",
    # ── 04 계획 ──────────────────────────────────────────────────
    "04 — 계획": "04 — Plan",
    "이 순서로 옮기세요": "Move in this order",
    "폐기 형식과 위험 형식부터, 같은 대상 포맷끼리 묶어 세웁니다. 옮긴 뒤에는 원본을 지우지 말고, 옮긴 파일이 열리는지와 내용이 같은지 확인한 뒤 처분을 정하세요.":
        "Obsolete and risky formats come first, grouped by the same target format. After moving, do not delete the original; confirm the moved file opens and matches, then decide disposal.",
    "옮길 때 확인할 것": "What to check while moving",
    # ── 05 할 일 ─────────────────────────────────────────────────
    "05 — 할 일": "05 — To do",
    "이번 주에 손댈 세 가지": "Three things to do this week",
    "점수를 가장 많이 잃은 축부터 정합니다. 확인이 끝나면 목록에 무엇을 적을지 함께 남깁니다.":
        "They start from the axis that lost the most points. Each one leaves what to write in the list once the check is done.",
    "확인 목록": "Checklist",
    # ── 06 보고서 ────────────────────────────────────────────────
    "06 — 보고서": "06 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(파일 수·포맷·판정 기준)을 함께 적습니다. 이 보고서는 파일이 열린다는 확인이 아니라, 어디를 확인할지 남기는 기록입니다.":
        "Every sentence carries the conditions that produced the number — files, formats, ground rules. This report is not a statement that the files open; it records where to check.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙 ──────────────────────────────────────────────────
    "07 — 규칙": "07 — Rules",
    "무엇을 보고, 무엇은 보지 않는가": "What is read, and what is not",
    "공개 규격과 폐기 위험을 가른다": "Open standards and obsolescence are kept apart",
    "PDF/A(ISO 19005), OpenDocument(ISO 26300), OOXML(ISO 29500), TIFF, FLAC처럼 공개 규격이 있고 무손실인 포맷을 권장으로 둡니다. 이진 오피스(doc·xls·ppt·hwp)와 윈도 메타파일처럼 프로그램과 버전에 매인 포맷은 위험으로 봅니다.":
        "Formats with an open standard and no loss — PDF/A (ISO 19005), OpenDocument (ISO 26300), OOXML (ISO 29500), TIFF, FLAC — are preferred. Binary office files (doc, xls, ppt, hwp) and Windows metafiles, which depend on a program and a version, are treated as at risk.",
    "기관 기준이 더 엄하면 그것을 쓴다": "An institution's stricter rule wins",
    "여기 담은 등급은 공개 규격과 보존 실무 문헌을 참고한 이 도구의 기준입니다. 기관의 전자기록물 보존 포맷 기준이 따로 있으면 그 기준을 우선하고, 이 화면은 확인할 자리를 짚는 데 쓰세요.":
        "The grades here follow open standards and preservation practice literature; they are this tool's own scale. If your institution has its own preservation-format rule, that rule wins — use this screen to point at the places to check.",
    "목록은 남지 않는다": "The list does not stay",
    "판정은 브라우저 안에서만 합니다. 목록을 저장하거나 어디로 보내지 않으며, 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 목록입니다.":
        "The verdict runs in the browser only. Nothing is stored or sent, and the report and CSV are made only when the user saves them. Every sample is an invented list from an invented institution.",
    "파일명의 확장자와 목록에 적힌 포맷만 봅니다. 파일 안을 열어 형식을 확인하지 않으므로, 확장자를 바꾼 파일이나 포맷 안에 매크로·내장 개체가 든 경우는 가리지 못합니다. 그 확인은 파일을 열어 보는 사람의 몫이고, 점수는 그 확인을 대신하지 않습니다.":
        "Only the file-name extension and the format written in the list are read. The tool does not open files to confirm the format, so a renamed extension or a file with macros and embedded objects is beyond it. Opening the file is a person's job, and the score does not replace it.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "이관 전 파일 목록에서 폐기 위험·독점 규격·손실 압축·암호·선언 불일치를 가려 이관 우선순위와 대상 포맷을 내는 정적 페이지입니다. 목록을 저장하거나 어디로 보내지 않습니다.":
        "A static page that reads a file list for obsolescence, proprietary standards, lossy compression, locks and declared-versus-actual mismatches, and sets the transfer order and target formats. It neither stores nor sends the list.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "바닥글 링크": "Footer links",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 목록을 셉니다. JavaScript를 켜 주세요.": "This tool reads the list in your browser. Please turn on JavaScript.",
    "이관 파일 목록": "Transfer file list",
}


def main() -> int:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{out}: {len(DICT)} entries")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
