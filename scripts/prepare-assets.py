#!/usr/bin/env python3
"""Build web-ready Volsa brand and product image variations from the source photos."""

from __future__ import annotations

from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from rembg import remove

ROOT = Path(__file__).resolve().parents[1]
UPLOADS = Path("/home/ubuntu/.cursor/projects/workspace/uploads")
OUT = ROOT / "public" / "images"
APP = ROOT / "src" / "app"
DEBUG = Path("/tmp/volsa-debug")

SOURCES = {
    "logo": UPLOADS / "volsa-logo-color_859d.png",
    "hero": UPLOADS / "volsa-patch-box-hero_719a.png",
    "eye_patches": UPLOADS / "eye_patches_aa35.png",
    "bent": UPLOADS / "patch_bent_ca63.png",
    "asym": UPLOADS / "patches_asymmetrical_8716.png",
    "crossed": UPLOADS / "patches_crossed_b4a5.png",
    "scattered": UPLOADS / "patches_scattered_c5fc.png",
    "dieline": UPLOADS / "vola_patches_box_dieline_8760.png",
}


def save_png(im: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "PNG", optimize=True)


def save_webp(im: Image.Image, path: Path, quality: int = 86) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", quality=quality, method=6)


def trim_alpha(im: Image.Image, pad: int = 8) -> Image.Image:
    arr = np.array(im)
    alpha = arr[:, :, 3]
    ys, xs = np.where(alpha > 12)
    if len(xs) == 0:
        return im
    left = max(int(xs.min()) - pad, 0)
    top = max(int(ys.min()) - pad, 0)
    right = min(int(xs.max()) + pad + 1, im.width)
    bottom = min(int(ys.max()) + pad + 1, im.height)
    return im.crop((left, top, right, bottom))


def feather_alpha(im: Image.Image, radius: float = 0.8) -> Image.Image:
    r, g, b, a = im.split()
    a = a.filter(ImageFilter.GaussianBlur(radius=radius))
    return Image.merge("RGBA", (r, g, b, a))


def flood_background_mask(rgb: np.ndarray, tolerance: float) -> np.ndarray:
    """Return True for background pixels reachable from the image border."""
    h, w = rgb.shape[:2]
    visited = np.zeros((h, w), dtype=bool)
    bg = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

    def enqueue(y: int, x: int) -> None:
        if not visited[y, x]:
            visited[y, x] = True
            q.append((y, x))

    for x in range(w):
        enqueue(0, x)
        enqueue(h - 1, x)
    for y in range(h):
        enqueue(y, 0)
        enqueue(y, w - 1)

    # Seed color is the median of the border.
    border = np.concatenate(
        [rgb[0, :, :], rgb[-1, :, :], rgb[:, 0, :], rgb[:, -1, :]], axis=0
    )
    seed = np.median(border.astype(np.float32), axis=0)

    while q:
        y, x = q.popleft()
        color = rgb[y, x].astype(np.float32)
        if np.linalg.norm(color - seed) > tolerance:
            continue
        bg[y, x] = True
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))
    return bg


def cutout_rembg(path: Path) -> Image.Image:
    source = Image.open(path).convert("RGBA")
    cut = remove(source).convert("RGBA")
    return trim_alpha(cut, pad=16)


def cutout_white_product(path: Path, sat_min: float = 0.08, lum_max: float = 246) -> Image.Image:
    """Cut blue hydrogel patches off a near-white studio background."""
    im = Image.open(path).convert("RGBA")
    arr = np.array(im)
    rgb = arr[:, :, :3].astype(np.float32)
    mx = rgb.max(axis=2)
    mn = rgb.min(axis=2)
    sat = np.where(mx == 0, 0, (mx - mn) / np.maximum(mx, 1))
    lum = rgb.mean(axis=2)
    blueish = rgb[:, :, 2] > rgb[:, :, 0] + 8
    keep = (sat > sat_min) | ((lum < lum_max) & blueish) | (lum < 210)

    # Fill small holes inside patches.
    mask = keep.astype(np.uint8) * 255
    mask_im = Image.fromarray(mask, "L").filter(ImageFilter.MaxFilter(3)).filter(
        ImageFilter.MinFilter(3)
    )
    mask = np.array(mask_im)

    # Soft edge from saturation.
    edge = np.clip((sat - 0.04) / 0.10, 0, 1)
    alpha = np.where(mask > 0, np.maximum(edge, 0.55), 0)
    alpha = (alpha * 255).astype(np.uint8)
    arr[:, :, 3] = alpha
    out = feather_alpha(Image.fromarray(arr, "RGBA"), 0.6)
    return trim_alpha(out, pad=10)


def connected_components(mask: np.ndarray) -> list[np.ndarray]:
    h, w = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    components: list[np.ndarray] = []
    for y in range(h):
        for x in range(w):
            if not mask[y, x] or seen[y, x]:
                continue
            q = deque([(y, x)])
            seen[y, x] = True
            pixels = []
            while q:
                cy, cx = q.popleft()
                pixels.append((cy, cx))
                for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                    if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        q.append((ny, nx))
            if len(pixels) > 800:
                comp = np.zeros_like(mask, dtype=bool)
                ys, xs = zip(*pixels)
                comp[ys, xs] = True
                components.append(comp)
    components.sort(key=lambda c: -int(c.sum()))
    return components


def extract_singles(path: Path, prefix: str, limit: int = 6) -> list[Path]:
    cut = cutout_white_product(path)
    arr = np.array(cut)
    mask = arr[:, :, 3] > 40
    comps = connected_components(mask)
    written: list[Path] = []
    for i, comp in enumerate(comps[:limit], start=1):
        piece = arr.copy()
        piece[:, :, 3] = np.where(comp, arr[:, :, 3], 0)
        im = trim_alpha(Image.fromarray(piece, "RGBA"), pad=8)
        dest = OUT / f"{prefix}-{i}.png"
        save_png(im, dest)
        save_webp(im, dest.with_suffix(".webp"))
        written.append(dest)
    return written


def crop_dieline_panels() -> dict[str, Image.Image]:
    im = Image.open(SOURCES["dieline"]).convert("RGB")
    # Fold-line coordinates measured from the production dieline.
    inset = 10
    panels = {
        "box-front": (998 + inset, 1234 + inset, 2198 - inset, 3032 - inset),
        "box-left": (550 + inset, 1234 + inset, 998 - inset, 3032 - inset),
        "box-right": (2198 + inset, 1234 + inset, 2648 - inset, 3032 - inset),
        "box-back": (2648 + inset, 1234 + inset, 3848 - inset, 3032 - inset),
        "box-lid": (998 + inset, 782 + inset, 2198 - inset, 1234 - inset),
        "box-lid-flap": (998 + 40, 617 + 8, 2198 - 40, 782 - 4),
        "box-bottom": (998 + inset, 3032 + inset, 2198 - inset, 3482 - inset),
    }
    cropped: dict[str, Image.Image] = {}
    DEBUG.mkdir(parents=True, exist_ok=True)
    for name, box in panels.items():
        crop = im.crop(box)
        cropped[name] = crop
        crop.save(DEBUG / f"{name}.png")
        # Web textures sized for the 3D box.
        max_w = 900 if "front" in name or "back" in name else 700
        if crop.width > max_w:
            ratio = max_w / crop.width
            crop = crop.resize((max_w, int(crop.height * ratio)), Image.Resampling.LANCZOS)
        save_webp(crop.convert("RGB"), OUT / f"{name}.webp", quality=88)
        save_png(crop.convert("RGB"), OUT / f"{name}.png")
    return cropped


def make_lid_underside(lid: Image.Image) -> None:
    underside = Image.new("RGB", lid.size, (232, 242, 252))
    draw = ImageDraw.Draw(underside)
    draw.rectangle((18, 18, lid.width - 19, lid.height - 19), outline=(180, 210, 235), width=3)
    save_webp(underside, OUT / "box-lid-inside.webp")
    save_png(underside, OUT / "box-lid-inside.png")


def make_favicon_and_og(logo: Image.Image, mark: Image.Image, box: Image.Image) -> None:
    # Favicon: mark centered on a soft blue square.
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
    draw.rectangle((0, 0, 1200, 630), fill=(244, 249, 255))
    draw.ellipse((-80, 340, 420, 820), fill=(210, 232, 252))
    draw.ellipse((860, -120, 1320, 340), fill=(186, 220, 248))

    logo_fit = logo.copy()
    logo_fit.thumbnail((520, 190), Image.Resampling.LANCZOS)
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


def optimize_logo(logo: Image.Image, mark: Image.Image) -> None:
    save_png(logo, OUT / "volsa-logo-color.png")
    save_webp(logo, OUT / "volsa-logo-color.webp", quality=92)
    save_png(mark, OUT / "volsa-mark-color.png")
    save_webp(mark, OUT / "volsa-mark-color.webp", quality=92)

    logo_sm = logo.copy()
    logo_sm.thumbnail((640, 240), Image.Resampling.LANCZOS)
    save_png(logo_sm, OUT / "volsa-logo-header.png")
    save_webp(logo_sm, OUT / "volsa-logo-header.webp", quality=92)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    APP.mkdir(parents=True, exist_ok=True)
    DEBUG.mkdir(parents=True, exist_ok=True)

    logo = Image.open(SOURCES["logo"]).convert("RGBA")
    mark_path = OUT / "volsa-mark-color.png"
    mark = Image.open(mark_path).convert("RGBA") if mark_path.exists() else logo.crop((0, 0, 310, logo.height))
    optimize_logo(logo, mark)

    box = cutout_rembg(SOURCES["hero"])
    save_png(box, OUT / "box-hero-cutout.png")
    save_webp(box, OUT / "box-hero-cutout.webp", quality=88)
    box_web = box.copy()
    box_web.thumbnail((720, 960), Image.Resampling.LANCZOS)
    save_webp(box_web, OUT / "box-hero-cutout-720.webp", quality=86)
    box.save(DEBUG / "box-cutout.png")

    # Original hero, lightly compressed for fallback/product gallery.
    hero = Image.open(SOURCES["hero"]).convert("RGB")
    save_webp(hero, OUT / "box-hero.webp", quality=86)

    patches = {
        "patches-pair": cutout_white_product(SOURCES["eye_patches"]),
        "patch-bent": cutout_white_product(SOURCES["bent"]),
        "patches-asym": cutout_rembg(SOURCES["asym"]),
        "patches-crossed": cutout_rembg(SOURCES["crossed"]),
        "patch-bent-studio": cutout_rembg(SOURCES["bent"]),
        "patches-scattered": cutout_white_product(SOURCES["scattered"], sat_min=0.07),
    }
    for name, im in patches.items():
        save_png(im, OUT / f"{name}.png")
        save_webp(im, OUT / f"{name}.webp", quality=88)
        im.save(DEBUG / f"{name}.png")

    extract_singles(SOURCES["scattered"], "patch-single", limit=8)
    extract_singles(SOURCES["eye_patches"], "patch-pair-single", limit=2)

    panels = crop_dieline_panels()
    make_lid_underside(panels["box-lid"])
    make_favicon_and_og(logo, mark, box)

    # Keep a web-sized dieline reference for the about page, not the 4267px original.
    dieline = Image.open(SOURCES["dieline"]).convert("RGB")
    dieline.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
    save_webp(dieline, OUT / "box-dieline.webp", quality=82)

    print("Wrote assets to", OUT)
    for p in sorted(OUT.iterdir()):
        print(f"  {p.name:40s} {p.stat().st_size:8d}")


if __name__ == "__main__":
    main()
