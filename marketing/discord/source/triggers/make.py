"""Build the Discord pictures for 3.6: one trigger, `gameshot+alice`, in all four features. See marketing/README.md.

    python3 make.py prepare <work-dir>      the name on a 32 × 8 matrix, one HTML page per variant
    node ../render.mjs <work-dir> <out-dir> pages → 1920 × 1080 PNGs
    python3 make.py finish <out-dir>        optimise, tag sRGB, check size and alpha

The matrix shows the player's name the way 3.4's WLED picture draws it, as WLED 16
does with Scrolling Text and `c2` 64: in the font TinyUnicode 8px
(../wled/font_TinyUnicode_8px.wbf), centred, since a name that fits stands still.
The two bursts beside it are drawn for the picture. The rest of the right side,
the call, the sound and the GIF, is drawn by the template.
"""
import html
import importlib.util
import json
import os
import re
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
SIZE = (1920, 1080)
MATRIX = (32, 8)
PREFIX = "triggers-"

# The name's gold, and the bursts' red and cyan: the colours of 3.5's picture.
GOLD = (255, 194, 61)
RED = (255, 65, 80)
CYAN = (0, 190, 255)

# Loading the App Store build, or 3.4's WLED one, would leave a __pycache__ beside it, in the repo.
sys.dont_write_bytecode = True


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


appstore = _load("appstore_build", os.path.join(HERE, "..", "..", "..", "app-store", "source", "build.py"))
wled = _load("wled_make", os.path.join(HERE, "..", "wled", "make.py"))


def name_frame(text):
    """The name in gold, centred on the matrix, with a burst on either side of it."""
    glyphs, spacing = wled.wbf_glyphs(os.path.join(HERE, "..", "wled", "font_TinyUnicode_8px.wbf"))
    cols, rows = MATRIX
    width = sum(len(glyphs[c][0]) + spacing for c in text) - spacing
    assert width <= cols - 12, f"{text!r} is {width} LEDs wide and leaves no room for the bursts"
    frame = [[[0, 0, 0] for _ in range(cols)] for _ in range(rows)]
    left = cols - (cols + width) // 2
    x = left
    for c in text:
        glyph = glyphs[c]
        top = (rows - len(glyph)) // 2
        for y, line in enumerate(glyph):
            for dx, lit in enumerate(line):
                if lit:
                    frame[top + y][x + dx] = list(GOLD)
        x += len(glyph[0]) + spacing

    # A burst: a bright centre, the diagonals around it, and dimmer tips two LEDs out.
    def burst(cx, cy, rgb):
        dim = [round(v * .5) for v in rgb]
        frame[cy][cx] = [round(v + (255 - v) * .55) for v in rgb]
        for dx, dy in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
            frame[cy + dy][cx + dx] = list(rgb)
        for dx, dy in ((0, -2), (0, 2), (-2, 0), (2, 0)):
            frame[cy + dy][cx + dx] = dim

    # The name's letters fill rows 1 to 5, so the bursts are centred on row 3.
    burst(left - 4, 3, RED)
    burst(left + width + 3, 3, CYAN)
    return frame


def prepare(work):
    copy = json.load(open(os.path.join(HERE, "copy.json")))
    img = os.path.join(work, "img")
    os.makedirs(img, exist_ok=True)
    with open(os.path.join(REPO, "public", "icon", "128.png"), "rb") as src, open(os.path.join(img, "icon-128.png"), "wb") as dst:
        dst.write(src.read())

    leds = name_frame(copy["player"])
    template = open(os.path.join(HERE, "template.html")).read()
    action, player = copy["trigger"]
    for variant in copy["variants"]:
        labels = variant["labels"]
        values = dict(
            LANG=variant["lang"],
            TITLE=variant["name"],
            KICKER=html.escape(variant["kicker"]),
            HEADLINE="<br>".join(html.escape(line) for line in variant["headline"]),
            # A hyphenated word stays on one line, as in 3.4's and 3.5's pictures.
            SUB=re.sub(r"(\S+-\S+)", r'<span class="nowrap">\1</span>', html.escape(variant["sub"])),
            POINTS="".join(f"<li><i>+</i>{html.escape(point)}</li>" for point in variant["points"]),
            PLATFORMS=html.escape(copy["platforms"]),
            # The trigger as the settings show it, its `+` set apart.
            TRIGGER=f"{html.escape(action)}<b>+</b>{html.escape(player)}",
            L_TRIGGER=html.escape(labels["trigger"]),
            L_CALLER=html.escape(labels["caller"]),
            L_SOUNDFX=html.escape(labels["soundFx"]),
            L_WLED=html.escape(labels["wled"]),
            L_ANIMATIONS=html.escape(labels["animations"]),
            CALL=html.escape(variant["call"]),
            SONG=html.escape(variant["song"]),
            BANNER=html.escape(copy["player"]),
            LEDS=json.dumps(leds, separators=(",", ":")),
        )
        out = template
        for key, value in values.items():
            out = out.replace("{{" + key + "}}", str(value))
        assert "{{" not in out, f"unfilled placeholder in {variant['name']}"
        with open(os.path.join(work, f"{variant['name']}.html"), "w") as f:
            f.write(out)
        print(variant["name"])


def finish(out):
    for name in sorted(os.listdir(out)):
        if not (name.startswith(PREFIX) and name.endswith(".png")):
            continue
        path = os.path.join(out, name)
        image = Image.open(path)
        image.load()
        assert image.size == SIZE, f"{path}: {image.size}"
        image.convert("RGB").save(path, optimize=True, icc_profile=appstore.SRGB.tobytes())
        print(f"{name} {SIZE[0]}x{SIZE[1]} RGB sRGB {os.path.getsize(path) / 1e6:.2f} MB")


if __name__ == "__main__":
    command, *args = sys.argv[1:]
    {"prepare": prepare, "finish": finish}[command](*args)
