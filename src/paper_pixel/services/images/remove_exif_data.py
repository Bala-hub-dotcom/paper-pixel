from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_image
from .operations import _save_image

SERVICE_ID = "remove-exif-data"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    with Image.open(source) as opened:
        image = Image.new(opened.mode, opened.size)
        image.putdata(list(opened.getdata()))
        output = workdir / f"cleaned{source.suffix.lower()}"
        _save_image(image, output)
    return output