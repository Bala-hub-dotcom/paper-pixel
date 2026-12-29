from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_image
from .operations import _save_image

SERVICE_ID = "pixelate-image"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    pixel_size = int(form.get("pixel_size", 8))
    with Image.open(source) as opened:
        image = opened.convert("RGB")
        small = image.resize((max(1, image.width // pixel_size), max(1, image.height // pixel_size)), Image.NEAREST)
        result = small.resize(image.size, Image.NEAREST)
        output = workdir / f"pixelated{source.suffix.lower()}"
        _save_image(result, output)
    return output