#!/usr/bin/env python3
"""Generate obsidian-gold seal PWA icons for gu-zhen-ren-codex."""

import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "web" / "icons"
FONT_PATH = "/System/Library/Fonts/Supplemental/Songti.ttc"


def make_radial_bg(size: int, center_rgb=(42, 34, 24), edge_rgb=(11, 10, 8), radius_scale=0.78) -> Image.Image:
    """Create a rich obsidian lacquer radial gradient background."""
    img = Image.new("RGBA", (size, size), edge_rgb + (255,))
    cx = cy = size / 2.0
    max_r = size * radius_scale
    px = img.load()
    for y in range(size):
        dy = y - cy
        for x in range(size):
            dx = x - cx
            t = min(1.0, math.hypot(dx, dy) / max_r)
            # Smooth cubic falloff with subtle warm vignette
            s = 1.0 - (t * t * (3.0 - 2.0 * t))
            # Add tiny diagonal lacquer sheen
            sheen = max(0.0, 1.0 - abs((x + y) / size - 0.52) * 3.2) * 0.08
            w = min(1.0, s * 0.92 + sheen)
            r = int(edge_rgb[0] + (center_rgb[0] - edge_rgb[0]) * w)
            g = int(edge_rgb[1] + (center_rgb[1] - edge_rgb[1]) * w)
            b = int(edge_rgb[2] + (center_rgb[2] - edge_rgb[2]) * w)
            px[x, y] = (r, g, b, 255)
    return img


def make_gold_gradient(w: int, h: int) -> Image.Image:
    """Vertical metallic gold-leaf gradient."""
    grad = Image.new("RGBA", (w, h))
    stops = [
        (0.00, (255, 244, 206)),
        (0.28, (247, 223, 153)),
        (0.62, (218, 179, 98)),
        (1.00, (168, 122, 46)),
    ]
    px = grad.load()
    for y in range(h):
        t = y / max(1, h - 1)
        c0 = stops[0][1]
        c1 = stops[-1][1]
        for i in range(len(stops) - 1):
            t0, col0 = stops[i]
            t1, col1 = stops[i + 1]
            if t0 <= t <= t1:
                u = (t - t0) / max(1e-6, t1 - t0)
                c0 = col0
                c1 = col1
                rgb = (
                    int(c0[0] + (c1[0] - c0[0]) * u),
                    int(c0[1] + (c1[1] - c0[1]) * u),
                    int(c0[2] + (c1[2] - c0[2]) * u),
                    255,
                )
                break
        else:
            rgb = c1 + (255,)
        for x in range(w):
            px[x, y] = rgb
    return grad


def draw_corner_ornaments(draw: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, y1: int, arm: int, width: int, color, skip_br: bool = False):
    """Draw traditional Chinese bronze/lacquer L-bracket corner flourishes."""
    corners = [
        (x0, y0, 1, 1),
        (x1, y0, -1, 1),
        (x0, y1, 1, -1),
    ]
    if not skip_br:
        corners.append((x1, y1, -1, -1))
    for cx, cy, sx, sy in corners:
        draw.line([(cx, cy), (cx + sx * arm, cy)], fill=color, width=width)
        draw.line([(cx, cy), (cx, cy + sy * arm)], fill=color, width=width)
        inner = int(arm * 0.48)
        pad = int(width * 2.2)
        draw.line([(cx + sx * pad, cy + sy * pad), (cx + sx * (pad + inner), cy + sy * pad)], fill=color, width=max(2, width // 2))
        draw.line([(cx + sx * pad, cy + sy * pad), (cx + sx * pad, cy + sy * (pad + inner))], fill=color, width=max(2, width // 2))


def draw_gold_glyph(canvas: Image.Image, text: str, font_size: int, center_y_offset: int = 0, font_index: int = 0):
    """Render calligraphic glyph with carved shadow + metallic gold leaf fill."""
    size = canvas.size[0]
    font = ImageFont.truetype(FONT_PATH, font_size, index=font_index)

    mask = Image.new("L", (size, size), 0)
    mdraw = ImageDraw.Draw(mask)
    bbox = mdraw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    tx = (size - tw) / 2.0 - bbox[0]
    ty = (size - th) / 2.0 - bbox[1] + center_y_offset
    mdraw.text((tx, ty), text, font=font, fill=255)

    # Soft warm golden ambient glow behind glyph
    glow_mask = mask.filter(ImageFilter.GaussianBlur(radius=size * 0.024))
    glow_layer = Image.new("RGBA", (size, size), (240, 196, 98, 72))
    canvas.paste(glow_layer, (0, 0), glow_mask)

    # Crisp dark carved drop shadow
    shadow_mask = Image.new("L", (size, size), 0)
    shadow_offset = max(2, int(size * 0.012))
    shadow_mask.paste(mask, (shadow_offset, shadow_offset + max(1, int(size * 0.005))))
    shadow_mask = shadow_mask.filter(ImageFilter.GaussianBlur(radius=size * 0.012))
    shadow_layer = Image.new("RGBA", (size, size), (5, 4, 3, 225))
    canvas.paste(shadow_layer, (0, 0), shadow_mask)

    # Metallic gold gradient clipped to glyph
    gold = make_gold_gradient(size, size)
    canvas.paste(gold, (0, 0), mask)

    # Subtle top-left specular bevel rim on glyph
    rim_mask = Image.new("L", (size, size), 0)
    rim_mask.paste(mask, (0, 0))
    shifted = Image.new("L", (size, size), 0)
    shifted.paste(mask, (max(1, int(size * 0.004)), max(1, int(size * 0.005))))
    # Subtract shifted from mask for top-edge highlight
    rm_px = rim_mask.load()
    sh_px = shifted.load()
    for y in range(size):
        for x in range(size):
            diff = rm_px[x, y] - sh_px[x, y]
            rm_px[x, y] = diff if diff > 0 else 0
    highlight = Image.new("RGBA", (size, size), (255, 250, 228, 115))
    canvas.paste(highlight, (0, 0), rim_mask)


def draw_vermilion_stamp(canvas: Image.Image, cx: int, cy: int, box_size: int):
    """Draw a tiny vermilion seal chop ('录') for authentic ancient-codex polish."""
    draw = ImageDraw.Draw(canvas)
    half = box_size // 2
    r = max(4, box_size // 7)
    draw.rounded_rectangle(
        [cx - half, cy - half, cx + half, cy + half],
        radius=r,
        fill=(186, 56, 48, 240),
        outline=(247, 223, 153, 195),
        width=max(2, box_size // 22),
    )
    font = ImageFont.truetype(FONT_PATH, int(box_size * 0.62), index=1)
    bbox = draw.textbbox((0, 0), "录", font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    tx = cx - tw / 2.0 - bbox[0]
    ty = cy - th / 2.0 - bbox[1]
    draw.text((tx, ty), "录", font=font, fill=(252, 239, 212, 245))


def render_standard_icon(base_size: int = 1024) -> Image.Image:
    """Standard 'any' icon: carved obsidian-gold lacquer plaque."""
    img = make_radial_bg(base_size, center_rgb=(46, 36, 24), edge_rgb=(11, 10, 8), radius_scale=0.74)
    draw = ImageDraw.Draw(img)

    # Subtle celestial ring watermark behind character
    pad_ring = int(base_size * 0.165)
    draw.ellipse(
        [pad_ring, pad_ring, base_size - pad_ring, base_size - pad_ring],
        outline=(224, 190, 115, 58),
        width=max(2, base_size // 180),
    )
    pad_ring2 = int(base_size * 0.205)
    draw.ellipse(
        [pad_ring2, pad_ring2, base_size - pad_ring2, base_size - pad_ring2],
        outline=(224, 190, 115, 32),
        width=max(2, base_size // 260),
    )

    # Outer double gold frame
    m1 = int(base_size * 0.068)
    m2 = int(base_size * 0.098)
    rad1 = int(base_size * 0.13)
    rad2 = int(base_size * 0.10)
    draw.rounded_rectangle(
        [m1, m1, base_size - m1, base_size - m1],
        radius=rad1,
        outline=(240, 202, 108, 215),
        width=max(4, base_size // 96),
    )
    draw.rounded_rectangle(
        [m2, m2, base_size - m2, base_size - m2],
        radius=rad2,
        outline=(224, 190, 115, 92),
        width=max(2, base_size // 220),
    )

    # Three antique corner ornaments (bottom-right reserved for vermilion seal chop)
    cm = int(base_size * 0.135)
    draw_corner_ornaments(
        draw,
        cm,
        cm,
        base_size - cm,
        base_size - cm,
        arm=int(base_size * 0.092),
        width=max(3, base_size // 140),
        color=(247, 223, 153, 160),
        skip_br=True,
    )

    # Central gold-leaf '蛊' cleanly framed inside celestial ring
    draw_gold_glyph(img, "蛊", font_size=int(base_size * 0.49), center_y_offset=-int(base_size * 0.012), font_index=0)

    # Bottom-right vermilion micro-seal nestled cleanly in corner
    draw_vermilion_stamp(
        img,
        cx=int(base_size * 0.79),
        cy=int(base_size * 0.79),
        box_size=int(base_size * 0.132),
    )
    return img


def render_maskable_icon(base_size: int = 1024) -> Image.Image:
    """Android adaptive maskable icon: full-bleed lacquer + circular medallion strictly inside 72% safe zone."""
    img = make_radial_bg(base_size, center_rgb=(48, 38, 25), edge_rgb=(11, 10, 8), radius_scale=0.68)
    draw = ImageDraw.Draw(img)

    # Safe zone circle for Android maskable icons is centered 80% diameter (radius 40%).
    # Place our double gold medallion at 70% diameter (pad 15%) so it NEVER clips on any launcher mask!
    pad_outer = int(base_size * 0.155)
    pad_inner = int(base_size * 0.185)
    draw.ellipse(
        [pad_outer, pad_outer, base_size - pad_outer, base_size - pad_outer],
        fill=(22, 18, 13, 210),
        outline=(240, 202, 108, 225),
        width=max(4, base_size // 96),
    )
    draw.ellipse(
        [pad_inner, pad_inner, base_size - pad_inner, base_size - pad_inner],
        outline=(224, 190, 115, 105),
        width=max(2, base_size // 220),
    )

    # Four subtle gold cardinal diamonds on the medallion rim
    mid = base_size // 2
    r_mid = (base_size // 2) - int(base_size * 0.155)
    d = max(5, base_size // 72)
    for ang in (0, 90, 180, 270):
        rad = math.radians(ang)
        px = mid + int(math.cos(rad) * r_mid)
        py = mid + int(math.sin(rad) * r_mid)
        draw.polygon(
            [(px, py - d), (px + d, py), (px, py + d), (px - d, py)],
            fill=(247, 223, 153, 235),
        )

    # Central gold-leaf '蛊' scaled comfortably inside safe zone
    draw_gold_glyph(img, "蛊", font_size=int(base_size * 0.39), center_y_offset=-int(base_size * 0.012), font_index=0)

    # Subtle vermilion seal tucked cleanly inside safe zone without touching strokes
    draw_vermilion_stamp(
        img,
        cx=int(base_size * 0.725),
        cy=int(base_size * 0.725),
        box_size=int(base_size * 0.104),
    )
    return img


def render_favicon_32() -> Image.Image:
    """High-contrast 32x32 favicon rendered at 256px then downsampled for maximum clarity."""
    base = 256
    img = make_radial_bg(base, center_rgb=(44, 34, 22), edge_rgb=(11, 10, 8), radius_scale=0.8)
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([12, 12, base - 12, base - 12], radius=44, outline=(240, 202, 108, 240), width=12)
    draw_gold_glyph(img, "蛊", font_size=168, center_y_offset=-4, font_index=0)
    return img.resize((32, 32), Image.LANCZOS).convert("RGB")


def write_svg_favicon(path: Path):
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
  <defs>
    <radialGradient id="bg" cx="50%" cy="46%" r="65%">
      <stop offset="0%" stop-color="#2e2418"/>
      <stop offset="100%" stop-color="#0b0a08"/>
    </radialGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fff4ce"/>
      <stop offset="45%" stop-color="#f0ca6c"/>
      <stop offset="100%" stop-color="#a87a2e"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="24" fill="url(#bg)"/>
  <rect x="8" y="8" width="112" height="112" rx="18" fill="none" stroke="url(#gold)" stroke-width="3.5" opacity="0.92"/>
  <rect x="14" y="14" width="100" height="100" rx="13" fill="none" stroke="#e0be73" stroke-width="1.2" opacity="0.4"/>
  <text x="64" y="88" text-anchor="middle" font-family="'Songti SC','STSong','Noto Serif SC',serif" font-weight="900" font-size="76" fill="url(#gold)">蛊</text>
  <rect x="90" y="90" width="20" height="20" rx="4" fill="#ba3830" stroke="#f7df99" stroke-width="1.2"/>
  <text x="100" y="104.5" text-anchor="middle" font-family="'Songti SC','STSong',serif" font-weight="700" font-size="12" fill="#fcefd4">录</text>
</svg>
"""
    path.write_text(svg, encoding="utf-8")


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    std_1024 = render_standard_icon(1024).convert("RGB")
    std_1024.resize((512, 512), Image.LANCZOS).save(OUT_DIR / "icon-512.png", format="PNG", optimize=True)
    std_1024.resize((192, 192), Image.LANCZOS).save(OUT_DIR / "icon-192.png", format="PNG", optimize=True)
    std_1024.resize((180, 180), Image.LANCZOS).save(OUT_DIR / "apple-touch-icon.png", format="PNG", optimize=True)

    mask_1024 = render_maskable_icon(1024).convert("RGB")
    mask_1024.resize((512, 512), Image.LANCZOS).save(OUT_DIR / "icon-maskable-512.png", format="PNG", optimize=True)
    mask_1024.resize((192, 192), Image.LANCZOS).save(OUT_DIR / "icon-maskable-192.png", format="PNG", optimize=True)

    render_favicon_32().save(OUT_DIR / "favicon-32.png", format="PNG", optimize=True)
    write_svg_favicon(OUT_DIR / "icon.svg")

    for p in sorted(OUT_DIR.iterdir()):
        print(f"generated {p.name}: {p.stat().st_size} bytes")


if __name__ == "__main__":
    main()
