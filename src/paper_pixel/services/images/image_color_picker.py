"""Sample pixel colors from an image and report them."""
from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageOps
from .common import one_image

SERVICE_ID = "image-color-picker"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    try:
        x = int(form.get("x", 0))
        y = int(form.get("y", 0))
    except ValueError:
        x = y = 0
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGB")
        width, height = image.size
        x = max(0, min(x, width - 1))
        y = max(0, min(y, height - 1))
        pixel = image.getpixel((x, y))
        text = (
            f"Pixel at ({x}, {y}):\n"
            f"RGB: {pixel}\n"
            f"Hex: #{pixel[0]:02x}{pixel[1]:02x}{pixel[2]:02x}\n"
        )
    output = workdir / "color_picker.txt"
    output.write_text(text, encoding="utf-8")
    return output