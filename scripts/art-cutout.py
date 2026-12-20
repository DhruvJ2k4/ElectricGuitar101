#!/usr/bin/env python3
"""
Cut guitar photos out of their black studio background.

For every public/art/guitars/<file>.webp (not already a cutout), writes
public/art/guitars/<file>-cut.webp with an alpha channel. The app prefers the
cutout when it exists, so the guitar sits on the dark UI with no visible square
and no see-through body (dark pickguards and satin bodies stay solid, because
only background connected to the image border is removed).

How: luminance, slightly blurred; background = pixels darker than a threshold
that are connected to the image border (flood fill by repeated dilation, at half
resolution). Inside that region alpha follows a soft luminance ramp, so dark
edges fade instead of breaking up; the result is feathered by ~1 px.

Usage: python3 -I scripts/art-cutout.py [--force]
Needs Pillow and numpy only.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent / "public" / "art" / "guitars"

# Threshold margin above the border's 99th percentile. Lower it for finishes whose
# dark edges sit close to the backdrop (a sunburst), so the fill can't leak in.
MARGIN: dict[str, float] = {"superstrat-neon": 18.0}
DEFAULT_MARGIN = 9.0
# Morphological closing radius (half-resolution px) for finishes with an edge as
# dark as the backdrop: bridges the dark band between the rim light and the body.
# Each entry: (radius, right edge as a fraction of the width); only the body is
# closed, so gaps between tuners and the cutaways stay open.
CLOSE: dict[str, list[tuple[int, float]]] = {"s-style-sunburst": [(22, 0.5), (40, 0.3)]}


def dilate(m: np.ndarray, r: int) -> np.ndarray:
    for _ in range(r):
        g = m.copy()
        g[1:, :] |= m[:-1, :]
        g[:-1, :] |= m[1:, :]
        g[:, 1:] |= m[:, :-1]
        g[:, :-1] |= m[:, 1:]
        m = g
    return m


def close(m: np.ndarray, r: int) -> np.ndarray:
    return ~dilate(~dilate(m, r), r)


def bg_mask(lum: np.ndarray, thresh: float) -> np.ndarray:
    cand = lum < thresh
    reach = np.zeros_like(cand)
    reach[0, :] = cand[0, :]
    reach[-1, :] = cand[-1, :]
    reach[:, 0] = cand[:, 0]
    reach[:, -1] = cand[:, -1]
    for _ in range(4000):
        grown = reach.copy()
        grown[1:, :] |= reach[:-1, :]
        grown[:-1, :] |= reach[1:, :]
        grown[:, 1:] |= reach[:, :-1]
        grown[:, :-1] |= reach[:, 1:]
        grown &= cand
        if np.array_equal(grown, reach):
            break
        reach = grown
    return reach


def cut(src: Path, force: bool) -> None:
    out = src.with_name(src.stem + "-cut.webp")
    if out.exists() and not force:
        print(f"skip {out.name} (exists)")
        return
    im = Image.open(src).convert("RGB")
    w, h = im.size
    small = im.resize((w // 2, h // 2), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    a = np.asarray(small).astype(np.float32)
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    # Threshold from the border: the studio background plus a margin.
    border = np.concatenate([lum[:8].ravel(), lum[-8:].ravel(), lum[:, :8].ravel(), lum[:, -8:].ravel()])
    thresh = float(np.percentile(border, 99)) + MARGIN.get(src.stem, DEFAULT_MARGIN)
    bg_hard = bg_mask(lum, thresh)
    for radius, right in CLOSE.get(src.stem, []):
        x1 = int(bg_hard.shape[1] * right)
        closed = ~close(~bg_hard, radius)
        bg_hard[:, :x1] = closed[:, :x1]
    bg_small = Image.fromarray(np.where(bg_hard, 255, 0).astype(np.uint8))
    # Grow the background by one small pixel to drop the dark fringe.
    bg_small = bg_small.filter(ImageFilter.MaxFilter(3))
    bg = np.asarray(bg_small.resize((w, h), Image.BILINEAR)).astype(np.float32) / 255
    # Inside the flood-filled background, keep a soft luminance ramp instead of
    # cutting to zero: dark sunburst edges and neon halos that touch the
    # background fade out smoothly instead of leaving ragged islands.
    full = np.asarray(im.filter(ImageFilter.GaussianBlur(1.0))).astype(np.float32)
    lum_full = 0.2126 * full[..., 0] + 0.7152 * full[..., 1] + 0.0722 * full[..., 2]
    lo = float(np.percentile(border, 99)) + min(5.0, MARGIN.get(src.stem, DEFAULT_MARGIN))
    ramp = np.clip((lum_full - lo) / 26.0, 0, 1) ** 1.2
    a_full = (1 - bg) * 1.0 + bg * ramp
    alpha = Image.fromarray((a_full * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    rgba = im.copy()
    rgba.putalpha(alpha)
    rgba.save(out, "WEBP", quality=90, method=6)
    print(f"wrote {out.name} (threshold {thresh:.1f})")


def main() -> None:
    force = "--force" in sys.argv
    for src in sorted(ROOT.glob("*.webp")):
        if src.stem.endswith("-cut") or src.stem.endswith("-controls"):
            continue
        cut(src, force)


if __name__ == "__main__":
    main()
