from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageOps
from .common import one_image
from .operations import _save_image

SERVICE_ID = "black-white-filter"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        gray = image.convert("L")
        output = workdir / f"bw{source.suffix.lower()}"
        _save_image(gray, output)
    return output