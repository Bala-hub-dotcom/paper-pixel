from pathlib import Path
from collections.abc import Mapping
from .common import one_image
from .operations import compress_image
SERVICE_ID = "image-compress"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    output = workdir / "compressed.jpg"
    compress_image(source, output)
    return output
