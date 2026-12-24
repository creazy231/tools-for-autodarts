"""Build the Discord pictures for 3.7: every dart of the visit counts, and New Year's Eve on WLED. See marketing/README.md.

    python3 make.py prepare <work-dir>      LEDs from the New Year's Eve pack's 180, one HTML page per variant
    node ../render.mjs <work-dir> <out-dir> pages → 1920 × 1080 PNGs
    python3 make.py finish <out-dir>        optimise, tag sRGB, check size and alpha

The matrix is one frame of a pack's GIF in public/wled-packs/gifs, read as 3.5's
picture reads its plates (../wled-simple/make.py), under the pack's name in the
variant's language, as public/wled-packs/index.json gives it. The suggestions are
what the settings' trigger field lists for `t20_` (utils/trigger-suggestions.ts),
word for word and in its order. The dartboard, the darts and the fireworks are
drawn by the template.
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
PREFIX = "every-dart-"

# Loading the App Store build, or 3.5's WLED one, would leave a __pycache__ beside it, in the repo.
sys.dont_write_bytecode = True


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


appstore = _load("appstore_build", os.path.join(HERE, "..", "..", "..", "app-store", "source", "build.py"))
simple = _load("wled_simple_make", os.path.join(HERE, "..", "wled-simple", "make.py"))


def pack_name(pack, lang):
    index = json.load(open(os.path.join(REPO, "public", "wled-packs", "index.json")))
    return next(p for p in index["packs"] if p["id"] == pack)["name"][lang].replace("'", "’")


def suggestion(trigger, text):
    """A row of the list. Each dart of the visit has its colour, in `t20_1` on its place and in `t20_t20_t20` on the dart."""
    parts = trigger.split("_")
    if len(parts) == 2:
        name = f'{html.escape(parts[0])}<b class="d{parts[1]}">_{html.escape(parts[1])}</b>'
    else:
        name = "_".join(f'<b class="d{i}">{html.escape(part)}</b>' for i, part in enumerate(parts, 1))
    # What follows the darts' last comma stays on one line.
    when = re.sub(r"(, )([^,]+)$", r'\1<span class="nowrap">\2</span>', html.escape(text))
    return f'<li><span class="trigger">{name}</span><span class="when">{when}</span></li>'


def prepare(work):
    copy = json.load(open(os.path.join(HERE, "copy.json")))
    img = os.path.join(work, "img")
    os.makedirs(img, exist_ok=True)
    with open(os.path.join(REPO, "public", "icon", "128.png"), "rb") as src, open(os.path.join(img, "icon-128.png"), "wb") as dst:
        dst.write(src.read())

    plate = copy["plate"]
    leds = simple.gif_frame(plate["gif"], plate["frame"])
    template = open(os.path.join(HERE, "template.html")).read()
    for variant in copy["variants"]:
        labels = variant["labels"]
        values = dict(
            LANG=variant["lang"],
            TITLE=variant["name"],
            KICKER=html.escape(variant["kicker"]),
            HEADLINE="<br>".join(html.escape(line) for line in variant["headline"]),
            SUB=html.escape(variant["sub"]),
            # A trigger in backticks stands out, as triggers do everywhere in the settings.
            POINTS="".join(f"<li><i></i><span>{re.sub(r'`([^`]+)`', r'<code>\1</code>', html.escape(point))}</span></li>" for point in variant["points"]),
            PLATFORMS=html.escape(copy["platforms"]),
            L_VISIT=html.escape(labels["visit"]),
            L_FIELD=html.escape(labels["field"]),
            TYPED=html.escape(copy["typed"]),
            SUGGESTIONS="".join(suggestion(*row) for row in variant["suggestions"]),
            PLATE_TRIGGER=html.escape(plate["trigger"]),
            # "×" between the sizes, as the packs' own names and the README write them.
            L_PLATE=html.escape(f"{labels['plate']} · {pack_name(plate['pack'], variant['lang'])} {len(leds[0])} × {len(leds)}"),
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
