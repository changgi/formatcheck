#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Formatcheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (28, 92, 70)
AMBER = (125, 98, 8)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


def icons() -> None:
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Formatcheck">\n'
        '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
        '<path d="M15 16h16l6 6v26H15z" fill="#f4efe3"/>\n'
        '<path d="M31 16v7h6" fill="none" stroke="#22304d" stroke-width="2.4" stroke-linejoin="round"/>\n'
        '<rect x="19" y="29" width="14" height="3" rx="1.5" fill="#8f9bb3"/>\n'
        '<rect x="19" y="36" width="10" height="3" rx="1.5" fill="#8f9bb3"/>\n'
        '<circle cx="43" cy="42" r="11" fill="#a13f26"/>\n'
        '<path d="M38.5 42l3 3 6-6" fill="none" stroke="#f4efe3" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>\n'
        "</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(13 * s), fill=NAVY)
        d.polygon([(15 * s, 16 * s), (31 * s, 16 * s), (37 * s, 22 * s), (37 * s, 48 * s), (15 * s, 48 * s)], fill=(244, 239, 227))
        d.rounded_rectangle([19 * s, 29 * s, 33 * s, 32 * s], radius=max(1, int(1.5 * s)), fill=(143, 155, 179))
        d.rounded_rectangle([19 * s, 36 * s, 29 * s, 39 * s], radius=max(1, int(1.5 * s)), fill=(143, 155, 179))
        d.ellipse([32 * s, 31 * s, 54 * s, 53 * s], fill=SIGNAL)
        d.line([(37 * s, 42 * s), (40.5 * s, 45.5 * s), (47 * s, 38.5 * s)], fill=(244, 239, 227), width=max(2, int(2.6 * s)), joint="curve")
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.polygon([(74, 64), (90, 64), (96, 70), (96, 98), (74, 98)], fill=(244, 239, 227))
    d.rounded_rectangle([78, 76, 92, 79], radius=1, fill=(143, 155, 179))
    d.rounded_rectangle([78, 83, 88, 86], radius=1, fill=(143, 155, 179))
    d.ellipse([88, 84, 110, 106], fill=SIGNAL)
    d.line([(93, 95), (96.5, 98.5), (103, 91.5)], fill=(244, 239, 227), width=3, joint="curve")
    d.text((136, 58), "Formatcheck", font=serif_b(40), fill=INK)
    d.text((138, 104), "이관 포맷 위험 판정 · transfer format risk", font=sans(19), fill=MUT)

    d.text((64, 168), "이관 전에,", font=serif_b(58), fill=INK)
    d.text((64, 242), "열리는 파일인지부터", font=serif_b(58), fill=INK)
    d.text((64, 336), "폐기 위험·독점 규격·손실 압축·암호·선언 불일치를", font=sans(23), fill=INK2)
    d.text((64, 372), "파일 번호로 짚고, 옮길 순서와 대상 포맷을 세웁니다.", font=sans(23), fill=INK2)

    d.rounded_rectangle([760, 132, 1140, 508], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((788, 156), "표본 · 한빛기록원 이관 목록", font=sans_b(19), fill=INK)
    d.rounded_rectangle([788, 192, 862, 264], radius=12, fill=(251, 243, 220), outline=AMBER, width=2)
    d.text((812, 208), "D", font=serif_b(38), fill=AMBER)
    d.text((880, 198), "69.7", font=serif_b(50), fill=NAVY)
    d.text((1006, 226), "/ 100", font=mono(21), fill=FAINT)
    d.text((788, 288), "위험 5건 · 조건부 3건 · 잠김 1건", font=sans(18), fill=INK2)
    rows = [(".doc", "PDF/A + DOCX", SIGNAL), (".hwp", "PDF/A + HWPX", SIGNAL), (".tif", "그대로", GREEN)]
    y = 332
    for ext, target, col in rows:
        d.text((788, y), ext, font=mono(19), fill=INK)
        d.text((850, y), "→", font=sans(18), fill=FAINT)
        d.text((878, y), target, font=sans(18), fill=col)
        y += 42
    d.line([788, 446, 1112, 446], fill=RULE, width=1)
    d.text((788, 462), "이관 계획 5묶음 · 전송 0", font=sans(17), fill=MUT)

    d.text((64, 536), "changgi.github.io/formatcheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
