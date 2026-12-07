"""Build the Discord pictures for 3.5: WLED made simple, with the Christmas pack. See marketing/README.md.

    python3 make.py prepare <work-dir>      LEDs from the Christmas pack's GIFs, one HTML page per variant
    node ../render.mjs <work-dir> <out-dir> pages → 1920 × 1080 PNGs
    python3 make.py finish <out-dir>        optimise, tag sRGB, check size and alpha

A plate is one frame of a Christmas pack GIF in public/wled-packs/gifs, at that
GIF's own size (32 × 8, 48 × 16 or 64 × 8), composited by Pillow as 3.4's WLED
picture's frames are. Its label is the pack's name in the variant's language,
as public/wled-packs/index.json gives it, and the matrix's size.
"""
import html
import importlib.util
import json
import os
import re
import sys

from PIL import Image, ImageSequence

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
GIFS = os.path.join(REPO, "public", "wled-packs", "gifs")
SIZE = (1920, 1080)
PREFIX = "wled-simple-"

# Loading the App Store build would leave a __pycache__ beside it, in the repo.
sys.dont_write_bytecode = True
_spec = importlib.util.spec_from_file_location("appstore_build", os.path.join(HERE, "..", "..", "..", "app-store", "source", "build.py"))
appstore = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(appstore)


def gif_frame(name, index):
    """The GIF's frame `index` as WLED's Image effect shows it, a row of RGB triples per LED row."""
    image = Image.open(os.path.join(GIFS, name))
    for i, frame in enumerate(ImageSequence.Iterator(image)):
        if i == index:
            rgb = frame.convert("RGB")
            cols, rows = rgb.size
            return [[list(rgb.getpixel((x, y))) for x in range(cols)] for y in range(rows)]
    raise IndexError(f"{name} has no frame {index}")


def prepare(work):
    copy = json.load(open(os.path.join(HERE, "copy.json")))
    img = os.path.join(work, "img")
    os.makedirs(img, exist_ok=True)
    with open(os.path.join(REPO, "public", "icon", "128.png"), "rb") as src, open(os.path.join(img, "icon-128.png"), "wb") as dst:
        dst.write(src.read())

    frames = [gif_frame(plate["gif"], plate["frame"]) for plate in copy["plates"]]
    template = open(os.path.join(HERE, "template.html")).read()
    for variant in copy["variants"]:
        plates = [
            # "×" between the sizes, as the packs' own names and the README write them.
            dict(leds=leds, trigger=plate["trigger"], label=f"{variant['pack']} {len(leds[0])} × {len(leds)}")
            for plate, leds in zip(copy["plates"], frames)
        ]
        values = dict(
            LANG=variant["lang"],
            TITLE=variant["name"],
            KICKER=html.escape(variant["kicker"]),
            HEADLINE="<br>".join(html.escape(line) for line in variant["headline"]),
            # A hyphenated word stays on one line, as in 3.4's picture ("LED-Matrix").
            SUB=re.sub(r"(\S+-\S+)", r'<span class="nowrap">\1</span>', html.escape(variant["sub"])),
            POINTS="".join(f"<li><i></i>{html.escape(point)}</li>" for point in variant["points"]),
            PLATFORMS=html.escape(copy["platforms"]),
            PLATES=json.dumps(plates, separators=(",", ":"), ensure_ascii=False).replace("</", "<\\/"),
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
