from pathlib import Path
from collections.abc import Mapping
from .common import one_image
from .operations import clean_signature
SERVICE_ID = "signature-resizer"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    output = workdir / "clean-signature.png"
    clean_signature(source, output)
    return output
