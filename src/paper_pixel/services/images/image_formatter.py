from pathlib import Path
from collections.abc import Mapping
from .common import one_image
from .operations import convert_image
SERVICE_ID = "image-convert"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    output_format = form.get("format", "png").lower()
    if output_format not in {"jpg", "png", "webp"}:
        raise ValueError("Choose JPG, PNG, or WebP as the output format.")
    output = workdir / f"converted.{output_format}"
    convert_image(source, output, output_format)
    return output
