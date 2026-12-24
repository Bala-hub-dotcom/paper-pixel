from pathlib import Path
from collections.abc import Mapping
from .common import one_image
from .operations import watermark_image
SERVICE_ID = "image-watermark"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    output = workdir / "watermarked.png"
    watermark_image(source, output, form.get("watermark", ""))
    return output
