from pathlib import Path
from collections.abc import Mapping
import base64
from .common import one_image

SERVICE_ID = "image-to-base64"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    data = source.read_bytes()
    encoded = base64.b64encode(data).decode("ascii")
    output = workdir / "base64.txt"
    output.write_text(encoded, encoding="utf-8")
    return output