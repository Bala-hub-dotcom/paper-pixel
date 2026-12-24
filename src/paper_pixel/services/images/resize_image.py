from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_image, integer
from .operations import convert_image
SERVICE_ID = "image-resize"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    try:
        if form.get("resize_mode") == "percent":
            percent = integer(form, "scale_percent", 1, 400)
            with Image.open(source) as image:
                width = max(1, round(image.width * percent / 100))
                height = max(1, round(image.height * percent / 100))
        else:
            width = int(form.get("width", ""))
            height = int(form.get("height", ""))
    except ValueError as exc:
        raise ValueError("Enter a valid width and height in pixels.") from exc
    output = workdir / f"resized{source.suffix.lower()}"
    convert_image(source, output, source.suffix.lstrip("."), width=width, height=height, keep_aspect=form.get("keep_aspect") == "on")
    return output
