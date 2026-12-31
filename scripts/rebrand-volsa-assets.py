#!/usr/bin/env python3
"""Regenerate Volsa logo, box, icon, and animation panel assets."""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from rembg import remove

ROOT = Path(__file__).resolve().parents[1]
UPLOADS = Path("/home/ubuntu/.cursor/projects/workspace/uploads")
OUT = ROOT / "public" / "images"
APP = ROOT / "src" / "app"
DEBUG = Path("/tmp/volsa-debug")

LOGO_SRC = UPLOADS / "volsa-logo-color_859d.png"
HERO_SRC = UPLOADS / "volsa-patch-box-hero_719a.png"


def save_png(im: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "PNG", optimize=True)


def save_webp(im: Image.Image, path: Path, quality: int = 88) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", quality=quality, method=6)


def trim_alpha(im: Image.Image, pad: int = 12) -> Image.Image:
    arr = np.array(im)
    ys, xs = np.where(arr[:, :, 3] > 12)
    if len(xs) == 0:
        return im
    left = max(int(xs.min()) - pad, 0)
    top = max(int(ys.min()) - pad, 0)
    right = min(int(xs.max()) + pad + 1, im.width)
    bottom = min(int(ys.max()) + pad + 1, im.height)
    return im.crop((left, top, right, bottom))


def crop_mark(logo: Image.Image) -> Image.Image:
    arr = np.array(logo)
    cols = (arr[:, :, 3] > 20).sum(axis=0)
    # The lightning mark is the first opaque run.
    start = int(np.argmax(cols > 0))
    end = start
    while end < len(cols) and cols[end] > 0:
        end += 1
    mark = logo.crop((start, 0, end, logo.height))
    return trim_alpha(mark, pad=8)


def rebrand_front_panel(logo: Image.Image) -> None:
    front = Image.open(OUT / "box-front.png").convert("RGB")
    arr = np.array(front)
    h, w = arr.shape[:2]
    r, g, b = arr[:, :, 0].astype(int), arr[:, :, 1].astype(int), arr[:, :, 2].astype(int)
    blue = (b > r + 25) & (b > 90) & (g > 70) & (r < 190)
    mask = blue.copy()
    mask[:, : int(w * 0.22)] = False
    mask[int(h * 0.20) :, :] = False
    ys, xs = np.where(mask)
    if len(xs) == 0:
        raise RuntimeError("Could not find the old wordmark on the front panel.")

    pad_x, pad_y = 18, 14
    left = max(int(xs.min()) - pad_x, 0)
    top = max(int(ys.min()) - pad_y, 0)
    right = min(int(xs.max()) + pad_x, w)
    bottom = min(int(ys.max()) + pad_y, h)

    # Cover the old VOLA lockup with the nearby panel white.
    sample = arr[min(bottom + 8, h - 1), (left + right) // 2]
    draw = ImageDraw.Draw(front)
    draw.rectangle((left, top, right, bottom), fill=tuple(int(v) for v in sample))

    logo_fit = logo.copy()
    target_w = min(int(w * 0.52), 470)
    ratio = target_w / logo_fit.width
    logo_fit = logo_fit.resize(
        (target_w, max(1, int(logo_fit.height * ratio))),
        Image.Resampling.LANCZOS,
    )
    paste_x = (w - logo_fit.width) // 2
    paste_y = top + max(0, ((bottom - top) - logo_fit.height) // 2)
    front.paste(logo_fit, (paste_x, paste_y), logo_fit)

    save_png(front, OUT / "box-front.png")
    web = front.copy()
    if web.width > 900:
        scale = 900 / web.width
        web = web.resize((900, int(web.height * scale)), Image.Resampling.LANCZOS)
    save_webp(web, OUT / "box-front.webp", quality=90)
    front.save(DEBUG / "box-front-volsa.png")


def make_icons(logo: Image.Image, mark: Image.Image, box: Image.Image) -> None:
    size = 512
    icon = Image.new("RGBA", (size, size), (237, 245, 255, 255))
    mark_fit = mark.copy()
    mark_fit.thumbnail((280, 400), Image.Resampling.LANCZOS)
    icon.paste(
        mark_fit,
        ((size - mark_fit.width) // 2, (size - mark_fit.height) // 2),
        mark_fit,
    )
    save_png(icon, APP / "icon.png")
    save_png(icon.resize((180, 180), Image.Resampling.LANCZOS), APP / "apple-icon.png")
    save_png(icon.resize((32, 32), Image.Resampling.LANCZOS), OUT / "favicon-32.png")

    og = Image.new("RGB", (1200, 630), (244, 249, 255))
    draw = ImageDraw.Draw(og)
    draw.ellipse((-80, 340, 420, 820), fill=(210, 232, 252))
    draw.ellipse((860, -120, 1320, 340), fill=(186, 220, 248))

    logo_fit = logo.copy()
    logo_fit.thumbnail((560, 190), Image.Resampling.LANCZOS)
    og.paste(logo_fit, (72, 78), logo_fit)

    box_fit = box.copy()
    box_fit.thumbnail((430, 520), Image.Resampling.LANCZOS)
    og.paste(box_fit, (720, 70), box_fit)

    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 36)
        small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 24)
    except OSError:
        font = ImageFont.load_default()
        small = font
    draw.text((76, 300), "Up and at 'em.", fill=(18, 42, 84), font=font)
    draw.text((76, 356), "Under-eye patches for a fresher start.", fill=(61, 116, 213), font=small)
    save_png(og, APP / "opengraph-image.png")
    save_png(og, OUT / "og.png")
    (APP / "opengraph-image.alt.txt").write_text(
        "Volsa under-eye patches and logo on a light blue background",
        encoding="utf-8",
    )


def main() -> None:
    DEBUG.mkdir(parents=True, exist_ok=True)
    logo = Image.open(LOGO_SRC).convert("RGBA")
    mark = crop_mark(logo)

    save_png(logo, OUT / "volsa-logo-color.png")
    save_webp(logo, OUT / "volsa-logo-color.webp", quality=92)
    save_png(mark, OUT / "volsa-mark-color.png")
    save_webp(mark, OUT / "volsa-mark-color.webp", quality=92)

    logo_sm = logo.copy()
    logo_sm.thumbnail((720, 240), Image.Resampling.LANCZOS)
    save_png(logo_sm, OUT / "volsa-logo-header.png")
    save_webp(logo_sm, OUT / "volsa-logo-header.webp", quality=92)

    hero = Image.open(HERO_SRC).convert("RGBA")
    box = trim_alpha(remove(hero).convert("RGBA"), pad=16)
    save_png(box, OUT / "box-hero-cutout.png")
    save_webp(box, OUT / "box-hero-cutout.webp", quality=88)
    box_web = box.copy()
    box_web.thumbnail((720, 960), Image.Resampling.LANCZOS)
    save_webp(box_web, OUT / "box-hero-cutout-720.webp", quality=86)
    save_webp(Image.open(HERO_SRC).convert("RGB"), OUT / "box-hero.webp", quality=86)
    box.save(DEBUG / "box-cutout.png")

    rebrand_front_panel(logo)
    make_icons(logo, mark, box)

    for stale in OUT.glob("vola-*"):
        stale.unlink()

    print("Updated Volsa assets")
    print("mark", mark.size, "box", box.size)


if __name__ == "__main__":
    main()
