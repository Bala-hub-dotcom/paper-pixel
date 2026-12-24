from pathlib import Path
from collections.abc import Mapping
from .common import one_image, integer
from .operations import compress_image
SERVICE_ID = "image-compress-kb"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    target_kb = integer(form, "target_kb", 5, 5000)
    output = workdir / "compressed-to-size.jpg"
    compress_image(source, output, target_kb=target_kb)
    return output
