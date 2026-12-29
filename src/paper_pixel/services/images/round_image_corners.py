from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageDraw
from .common import one_image
from .operations import _save_image

SERVICE_ID = "round-image-corners"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    radius = int(form.get("radius", 20))
    with Image.open(source) as opened:
        image = opened.convert("RGBA")
        mask = Image.new("L", image.size, 0)
        draw = ImageDraw.Draw(mask)
        draw.rounded_rectangle((0, 0, image.width, image.height), radius=radius, fill=255)
        image.putalpha(mask)
        output = workdir / f"rounded{source.suffix.lower()}"
        _save_image(image, output)
    return output