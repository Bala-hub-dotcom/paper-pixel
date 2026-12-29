from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_image

SERVICE_ID = "image-to-ascii"
STATUS = "ready"
BACKEND_SUPPORTED = True

ASCII_CHARS = " .:-=+*#%@"

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    width = int(form.get("width", 80))
    with Image.open(source) as opened:
        image = opened.convert("L")
        aspect = image.height / image.width
        new_height = int(aspect * width * 0.55)
        image = image.resize((width, new_height))
        lines = []
        for y in range(image.height):
            line = ""
            for x in range(image.width):
                pixel = image.getpixel((x, y))
                idx = pixel * (len(ASCII_CHARS) - 1) // 255
                line += ASCII_CHARS[idx]
            lines.append(line)
        output = workdir / "ascii.txt"
        output.write_text("\n".join(lines), encoding="utf-8")
    return output