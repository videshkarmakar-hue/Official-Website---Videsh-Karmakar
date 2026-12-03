"""Build the website link-preview card (public/og-image.jpg) from a source image.

Usage:
  python scripts/make-og-image.py <source-image> [--out public/og-image.jpg]

The card is 1200x630 (Open Graph / WhatsApp / Instagram / X large preview).
The source is scaled to fit and centre-cropped, so any aspect ratio is safe.
"""

import argparse
import os
import sys

from PIL import Image

OG_W, OG_H = 1200, 630


def build_card(src_path: str, out_path: str, quality: int = 92) -> None:
    with Image.open(src_path) as im:
        im = im.convert("RGB")

        # Cover-fit: scale so the shorter side fills, then centre-crop.
        scale = max(OG_W / im.width, OG_H / im.height)
        new_size = (round(im.width * scale), round(im.height * scale))
        im = im.resize(new_size, Image.LANCZOS)

        left = (im.width - OG_W) // 2
        top = (im.height - OG_H) // 2
        im = im.crop((left, top, left + OG_W, top + OG_H))

        os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
        im.save(out_path, "JPEG", quality=quality, optimize=True, progressive=True)

    size = os.path.getsize(out_path)
    print(f"{out_path}: {OG_W}x{OG_H}, {size / 1024:.1f} KB")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("source")
    parser.add_argument("--out", default="public/og-image.jpg")
    parser.add_argument("--quality", type=int, default=92)
    args = parser.parse_args()

    if not os.path.exists(args.source):
        print(f"Source not found: {args.source}", file=sys.stderr)
        return 1

    build_card(args.source, args.out, args.quality)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
