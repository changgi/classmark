#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Classmark 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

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

PAPER = (243, 241, 236)
CARD = (255, 254, 251)
INK = (22, 27, 34)
INK2 = (35, 42, 51)
MUT = (74, 82, 92)
FAINT = (92, 98, 107)
RULE = (213, 210, 201)
NAVY = (31, 53, 83)
SIGNAL = (138, 43, 43)
GREEN = (31, 81, 64)
TRACK = (230, 226, 217)
CREAM = (246, 242, 232)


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


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Classmark">\n'
    '<rect width="64" height="64" rx="13" fill="#1f3553"/>\n'
    '<rect x="17" y="12" width="28" height="38" rx="3" fill="#f6f2e8"/>\n'
    '<path d="M23 21h16M23 28h16M23 35h10" stroke="#1f3553" stroke-width="2.6" stroke-linecap="round"/>\n'
    '<circle cx="43" cy="43" r="10" fill="#8a2b2b"/>\n'
    '<path d="M38.5 43l3.2 3.2 6-6.4" stroke="#f6f2e8" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def sheet(d, s, cx, cy, paper, ink, seal):
    """문서 한 장과 인장 — s 배율, (cx, cy) 중심."""
    w, h = 28 * s, 38 * s
    d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=max(1, int(3 * s)), fill=paper)
    for i, ln in enumerate((16, 16, 10)):
        y = cy - h / 2 + (9 + i * 7) * s
        d.line([cx - 8 * s, y, cx - 8 * s + ln * s, y], fill=ink, width=max(1, int(2.4 * s)))
    r = 10 * s
    sx, sy = cx + 7 * s, cy + 12 * s
    d.ellipse([sx - r, sy - r, sx + r, sy + r], fill=seal)
    d.line([sx - 4 * s, sy, sx - 1.2 * s, sy + 2.8 * s], fill=paper, width=max(1, int(2.6 * s)))
    d.line([sx - 1.2 * s, sy + 2.8 * s, sx + 4.4 * s, sy - 3 * s], fill=paper, width=max(1, int(2.6 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        sheet(d, s * 1.05, 30 * s, 30 * s, CREAM, NAVY, SIGNAL)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(236, 233, 225), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(236, 233, 225), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    sheet(d, 1.8, 91, 81, CREAM, NAVY, SIGNAL)
    d.text((136, 50), "Classmark", font=serif_b(40), fill=INK)
    d.text((138, 106), "비밀문서 등급 관리 · classified register", font=sans(17), fill=MUT)

    d.text((64, 172), "이 문서는", font=serif_b(52), fill=INK)
    d.text((64, 238), "지금도 비밀인가", font=serif_b(52), fill=INK)
    d.text((64, 334), "등급 근거·표시·인가·보관·복제·예고문·", font=sans(22), fill=INK2)
    d.text((64, 370), "재분류·파기를 여덟 신호로 짚습니다.", font=sans(22), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한결기록원 2026년 대장", font=sans_b(18), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(244, 228, 226), outline=SIGNAL, width=2)
    d.text((798, 198), "C", font=serif_b(40), fill=SIGNAL)
    d.text((866, 190), "66.7", font=serif_b(50), fill=NAVY)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    bars = [("등급 근거", 0.50), ("등급 표시", 0.67), ("취급 인가", 0.84), ("보관 용기", 0.50),
            ("복제·복사", 0.67), ("예고문", 0.67), ("재분류", 0.67), ("반납·파기", 0.83)]
    y = 300
    for name, ratio in bars:
        d.text((770, y - 2), name, font=sans(12), fill=MUT)
        L, R = 856, 1112
        d.rounded_rectangle([L, y, R, y + 8], radius=4, fill=TRACK)
        col = SIGNAL if ratio < 0.7 else (GREEN if ratio >= 0.8 else (126, 142, 160))
        d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 8], radius=4, fill=col)
        y += 25
    d.text((770, 486), "문서 6건 · 지적 13건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/classmark · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
