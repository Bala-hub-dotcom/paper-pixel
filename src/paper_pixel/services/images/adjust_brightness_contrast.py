from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageEnhance, ImageOps
from .common import one_image
from .operations import _save_image

SERVICE_ID = "adjust-image-color"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    brightness = float(form.get("brightness", 1.0))
    contrast = float(form.get("contrast", 1.0))
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        image = ImageEnhance.Brightness(image).enhance(brightness)
        image = ImageEnhance.Contrast(image).enhance(contrast)
        output = workdir / f"adjusted{source.suffix.lower()}"
        _save_image(image, output)
    return output