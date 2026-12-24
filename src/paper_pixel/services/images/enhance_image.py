from pathlib import Path
from collections.abc import Mapping
from .common import one_image, integer
from .operations import enhance_image
SERVICE_ID = "image-enhance"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    scale = integer(form, "scale", 2, 4)
    output = workdir / f"enhanced{source.suffix.lower()}"
    enhance_image(source, output, scale)
    return output
