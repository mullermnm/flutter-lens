"""Build an illustrative GIF from verified actual render files, not a live agent recording."""
import hashlib
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(sys.argv[1])
meta = json.loads((root / "evidence.json").read_text())
assert meta["before"]["truncations"] > 0 and meta["after"]["truncations"] == 0
assert meta["comparison"]["changedPixels"] > 0
for name, digest in [("before",meta["before"]["sha256"]),("after",meta["after"]["sha256"]),("diff",meta["diffSha256"])]:
    assert hashlib.sha256((root / (name + ".png")).read_bytes()).hexdigest() == digest

def font(size, bold=False, mono=False):
    name = "DejaVuSansMono" if mono else "DejaVuSans"
    suffix = "-Bold" if bold else ""
    return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/" + name + suffix + ".ttf", size)

bg = "#101a22"
white = "#f4f8fa"
muted = "#a9bcc7"
teal = "#79e2c2"

def slide(step, title, desc, code, foot, source, accent):
    canvas = Image.new("RGB", (960, 600), bg)
    d = ImageDraw.Draw(canvas)
    d.text((36, 28), "FLUTTER LENS", font=font(17, True), fill=teal)
    d.text((36, 63), "Actual render  /  " + step, font=font(16), fill=muted)
    d.text((36, 119), title, font=font(33, True), fill=white)
    y = 179
    for line in desc:
        d.text((36, y), line, font=font(21), fill=muted)
        y += 30
    d.rounded_rectangle((36, 292, 614, 424), 14, fill="#1b2b36")
    y = 308
    for line in code:
        d.text((53, y), line, font=font(16, mono=True), fill=white)
        y += 25
    d.text((36, 453), foot, font=font(19, True), fill=accent)
    d.text((36, 556), "Scripted walkthrough • real Flutter PNGs", font=font(15), fill=muted)
    image = Image.open(root / (source + ".png")).convert("RGB")
    image.thumbnail((280, 510), Image.Resampling.LANCZOS)
    x = 654 + (280 - image.width) // 2
    y = 42 + (510 - image.height) // 2
    canvas.paste(image, (x, y))
    return canvas

frames = [
    slide("01 / Render", "See the screen", ["Render the existing Flutter widget.", "No emulator, phone or browser."],
          ["flutter-lens render --trusted", "  --file lib/lens_demo.dart", "  --widget LensDemoPage --diagnostics"], "Actual PNG captured", "before", teal),
    slide("02 / Inspect", "Find the problem", ["The goal label is cut off.", "The render tree confirms truncation."],
          ["diagnostics:", "  kind: text-truncated", "  count: " + str(meta["before"]["truncations"])], "Truncation detected", "before", "#ffb5a8"),
    slide("03 / Fix", "Verify the fix", ["Replace the fixed-width text box", "with a flexible layout. Render again."],
          ["- SizedBox(width: 90, child: Text(...))", "+ Expanded(child: Text(...))"], "Text-truncated findings: 0", "after", teal),
    slide("04 / Compare", "Check the difference", ["Compare both real PNGs at the", "same viewport. Review changed pixels."],
          ["flutter-lens compare --threshold 8", "changed pixels: " + str(meta["comparison"]["changedPixels"])], "Evidence, not a design-quality score", "diff", teal),
]
# Keep crisp text and real screenshot pixels readable; four static stages loop.
frames[0].save(root / "demo.gif", save_all=True, append_images=frames[1:], duration=[3500,3500,4000,3500], loop=0, optimize=True)
with Image.open(root / "demo.gif") as gif:
    assert gif.n_frames == 4 and gif.size == (960,600)
assert (root / "demo.gif").stat().st_size < 2_000_000
