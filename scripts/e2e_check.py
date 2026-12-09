#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 점수 → 필터 → 정리된 목록 → 옛 목록 → 직접 입력 → 내보내기 → 영문판 → 모바일.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(ROOT / "scripts"))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        resp = None
        for _ in range(3):
            try:
                resp = page.goto(url, wait_until="load", timeout=30000)
                break
            except Exception:
                page.wait_for_timeout(500)
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)

        check("응답 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 자동 판정 — 입력 상태", "14건" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        score0 = float(page.inner_text("#score"))
        check("표본 점수 69.7", abs(score0 - 69.7) < 0.05, str(score0))
        check("등급 D", page.inner_text("#grade") == "D", page.inner_text("#grade"))
        check("발견 6건", page.locator("#findings li").count() == 6, str(page.locator("#findings li").count()))
        check("높음 2건", page.inner_text("#c-high") == "2", page.inner_text("#c-high"))
        check("보통 3건", page.inner_text("#c-med") == "3", page.inner_text("#c-med"))
        check("낮음 1건", page.inner_text("#c-low") == "1", page.inner_text("#c-low"))
        check("네 축 막대", page.locator("#axis-bars .axis").count() == 4, str(page.locator("#axis-bars .axis").count()))
        check("등급 막대 6줄", page.locator("#fmt-bars .bar").count() == 6, str(page.locator("#fmt-bars .bar").count()))
        check("포맷 표 9행", page.locator("#fmt-table tbody tr").count() == 9, str(page.locator("#fmt-table tbody tr").count()))
        check("이관 계획 5묶음", page.locator("#plan-list .plancard").count() == 5, str(page.locator("#plan-list .plancard").count()))
        check("계획 확인 4개", page.locator("#plan-checks li").count() == 4, str(page.locator("#plan-checks li").count()))
        check("보고서 문장 5개", page.locator("#report-body li").count() == 5, str(page.locator("#report-body li").count()))
        check("할 일 카드 3장", page.locator("#fix-cards .fixcard").count() == 3, str(page.locator("#fix-cards .fixcard").count()))
        check("파일 14 · 포맷 9", page.inner_text("#k-files") == "14" and page.inner_text("#k-formats") == "9", page.inner_text("#k-files") + "/" + page.inner_text("#k-formats"))
        check("위험·폐기 5", page.inner_text("#k-risk") == "5", page.inner_text("#k-risk"))
        check("잠긴 파일 1", page.inner_text("#k-enc") == "1", page.inner_text("#k-enc"))

        if shots:
            page.screenshot(path=str(shots / "formatcheck-01-mixed-1920.png"), full_page=True)

        page.click('.seg[data-sev="high"]')
        check("높음 필터 2건", page.locator("#findings li").count() == 2, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="low"]')
        check("낮음 필터 1건", page.locator("#findings li").count() == 1, page.inner_text("#findings")[:30])
        page.click('.seg[data-sev="all"]')

        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '97.6'", timeout=15000)
        check("정리된 목록 97.6", page.inner_text("#score") == "97.6", page.inner_text("#score"))
        check("정리된 목록 A+", page.inner_text("#grade") == "A+", page.inner_text("#grade"))
        check("정리된 목록 지적 0", page.locator("#findings li").count() == 1 and "찾지 못했습니다" in page.inner_text("#findings"), page.inner_text("#findings")[:30])
        check("정리된 목록 옮길 것 없음", "옮길 포맷이 없습니다" in page.inner_text("#plan-list"), page.inner_text("#plan-list")[:40])

        page.click("#sample-legacy")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '47.0'", timeout=15000)
        check("옛 목록 47.0", page.inner_text("#score") == "47.0", page.inner_text("#score"))
        check("옛 목록 F", page.inner_text("#grade") == "F", page.inner_text("#grade"))
        first_plan = page.locator("#plan-list .plancard").first.inner_text()
        check("옛 목록 — 폐기가 먼저", "폐기" in first_plan, first_plan[:40])

        # 직접 입력 — 한 줄짜리 PDF 목록
        page.fill("#doc-text", "2026/보고서.pdf")
        page.click("#run-btn")
        page.wait_for_timeout(400)
        check("직접 입력 — 1건", page.inner_text("#k-files") == "1", page.inner_text("#k-files"))
        check("직접 입력 — 수용 등급", "수용" in page.inner_text("#fmt-table tbody"), page.inner_text("#fmt-table tbody")[:40])

        # 내보내기
        page.click("#sample-mixed-2")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '69.7'", timeout=15000)
        with page.expect_download() as dl:
            page.click("#export-csv")
        csv_path = pathlib.Path(dl.value.path())
        csv_text = csv_path.read_text(encoding="utf-8-sig")
        check("CSV 내려받기", csv_text.splitlines()[0].startswith('"행","경로"') and csv_text.count("\n") >= 7, csv_text.splitlines()[0][:30])
        with page.expect_download() as dl2:
            page.click("#export-md")
        md = pathlib.Path(dl2.value.path()).read_text(encoding="utf-8")
        check("Markdown 내려받기", "이관 포맷 판정" in md, md[:40])
        page.click("#copy-report")
        page.wait_for_timeout(300)

        # 영문판
        en = ctx.new_page()
        en.on("console", lambda m: errors.append("en:" + m.text) if m.type == "error" else None)
        en.on("pageerror", lambda e: errors.append("en:" + str(e)))
        en.goto(url + "?lang=en", wait_until="load")
        en.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        check("영문 html lang", en.evaluate("document.documentElement.lang") == "en", en.evaluate("document.documentElement.lang"))
        chrome = en.evaluate("""() => {
            const clone = document.body.cloneNode(true);
            clone.querySelectorAll('textarea,pre,noscript,script,style,td.path').forEach(el => el.remove());
            return clone.innerText;
        }""")
        ratio = len(HANGUL.findall(chrome)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", chrome)))
        check("영문 UI 한글 0.1% 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 69.7", en.inner_text("#score") == "69.7", en.inner_text("#score"))
        check("영문 등급 라벨", "At risk" in en.inner_text("#fmt-table"), en.inner_text("#fmt-table")[:60])
        if shots:
            en.screenshot(path=str(shots / "formatcheck-06-en-1920.png"), full_page=True)
        en.close()

        # 모바일
        mob = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = mob.new_page()
        mp.on("console", lambda m: errors.append("m:" + m.text) if m.type == "error" else None)
        mp.goto(url, wait_until="load")
        mp.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        ow = mp.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390 가로 넘침 0", ow <= 1, f"{ow}px")
        small = mp.evaluate("""() => [...document.querySelectorAll('a,button,input,select,textarea,summary')]
            .filter(el => el.offsetParent !== null)
            .filter(el => Number(getComputedStyle(el).opacity) > 0.05)
            .filter(el => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (r.height < 44 || r.width < 24); }).length""")
        check("390 터치 타겟 44px", small == 0, f"{small} small")
        if shots:
            mp.screenshot(path=str(shots / "formatcheck-07-390.png"), full_page=True)
        mob.close()

        check("콘솔 오류 0", len(errors) == 0, "; ".join(errors[:3]))
        ctx.close()
        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n{passed}/{len(results)} 통과")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
