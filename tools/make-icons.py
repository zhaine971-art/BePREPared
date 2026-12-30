"""Render the BePREPared app icon (same design as icons/icon.svg) to PNG files.
Usage: python tools/make-icons.py   (run from the project root; needs Pillow)
"""
import math
import os

from PIL import Image, ImageDraw, ImageFilter

N = 512
S = 3          # supersample factor
W = N * S
OUT = "icons"


def lerp(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def cubic(p0, p1, p2, p3, steps=28):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        u = 1 - t
        x = u**3 * p0[0] + 3 * u**2 * t * p1[0] + 3 * u * t**2 * p2[0] + t**3 * p3[0]
        y = u**3 * p0[1] + 3 * u**2 * t * p1[1] + 3 * u * t**2 * p2[1] + t**3 * p3[1]
        pts.append((x, y))
    return pts


# All shapes below are in the 512 x 512 SVG coordinate space of icons/icon.svg.

def shield_points():
    pts = [(256, 88), (398, 142), (398, 272)]
    pts += cubic((398, 272), (398, 356), (340, 414), (256, 444))[1:]
    pts += cubic((256, 444), (172, 414), (114, 356), (114, 272))[1:]
    pts += [(114, 142)]
    return pts


def drop_points():
    pts = cubic((256, 160), (256, 160), (196, 246), (196, 298))
    for deg in range(175, 0, -5):
        a = math.radians(deg)
        pts.append((256 + 60 * math.cos(a), 298 + 60 * math.sin(a)))
    pts.append((316, 298))
    pts += cubic((316, 298), (316, 246), (256, 160), (256, 160))[1:]
    return pts


def scale(pts):
    return [(x * S, y * S) for x, y in pts]


def main():
    os.makedirs(OUT, exist_ok=True)

    # Diagonal green gradient background
    bg = Image.new("RGB", (N, N))
    px = bg.load()
    stops = [(0.0, (0x27, 0xa0, 0x74)), (0.55, (0x1f, 0x7a, 0x5c)), (1.0, (0x0d, 0x4f, 0x4a))]
    for y in range(N):
        for x in range(N):
            t = (x + y) / (2.0 * (N - 1))
            if t <= stops[1][0]:
                k = t / stops[1][0]
                c = lerp(stops[0][1], stops[1][1], k)
            else:
                k = (t - stops[1][0]) / (1 - stops[1][0])
                c = lerp(stops[1][1], stops[2][1], k)
            px[x, y] = c
    base = bg.resize((W, W), Image.BICUBIC).convert("RGBA")

    # Soft light circles
    overlay = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for cx, cy, r, alpha in [(256, 256, 190, 18), (132, 120, 70, 15), (396, 404, 96, 13)]:
        od.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=(255, 255, 255, alpha))
    base = Image.alpha_composite(base, overlay)

    shield = scale(shield_points())

    # Drop shadow under the shield (offset 10 px down)
    shadow = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).polygon(shield, fill=(6, 48, 43, 120))
    shadow = shadow.filter(ImageFilter.GaussianBlur(10 * S))
    shifted = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    shifted.paste(shadow, (0, int(10 * S)))
    base = Image.alpha_composite(base, shifted)

    # White shield
    layer = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    ImageDraw.Draw(layer).polygon(shield, fill=(255, 255, 255, 255))
    base = Image.alpha_composite(base, layer)

    # Teal water drop, vertical gradient fill
    drop = scale(drop_points())
    mask = Image.new("L", (W, W), 0)
    ImageDraw.Draw(mask).polygon(drop, fill=255)
    strip = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    sp = strip.load()
    for y in range(N):
        t = (y - 160.0) / (358.0 - 160.0)
        c = lerp((0x5f, 0xe0, 0xd2), (0x12, 0xa1, 0x9a), t)
        for x in range(N):
            sp[x, y] = (c[0], c[1], c[2], 255)
    strip = strip.resize((W, W), Image.BICUBIC)
    grad = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    grad.paste(strip, (0, 0), mask)
    base = Image.alpha_composite(base, grad)

    # Highlight arc and check mark
    lines = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lines)

    def stroke(pts, width, color, alpha=255):
        p = scale(pts)
        ld.line(p, fill=color + (alpha,), width=int(width * S), joint="curve")
        rad = width * S / 2.0
        for x, y in p:
            ld.ellipse([x - rad, y - rad, x + rad, y + rad], fill=color + (alpha,))

    arc = cubic((256, 190), (256, 190), (214, 252), (214, 296), 24)
    stroke(arc, 10, (255, 255, 255), 140)
    stroke([(232, 302), (250, 320), (282, 282)], 16, (255, 255, 255), 255)
    base = Image.alpha_composite(base, lines)

    final = base.convert("RGB").resize((N, N), Image.LANCZOS)

    final.save(os.path.join(OUT, "icon-512.png"))
    final.save(os.path.join(OUT, "icon-maskable-512.png"))
    final.resize((192, 192), Image.LANCZOS).save(os.path.join(OUT, "icon-192.png"))
    final.resize((180, 180), Image.LANCZOS).save(os.path.join(OUT, "apple-touch-icon.png"))
    final.resize((32, 32), Image.LANCZOS).save(os.path.join(OUT, "favicon-32.png"))
    print("Icons written to", OUT)


if __name__ == "__main__":
    main()
