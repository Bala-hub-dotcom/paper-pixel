from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageOps
from .common import one_image
from .operations import _save_image

SERVICE_ID = "invert-image-colors"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        if image.mode == "P":
            image = image.convert("RGBA")
        result = ImageOps.invert(image.convert("RGB"))
        output = workdir / f"inverted{source.suffix.lower()}"
        _save_image(result, output)
    return output