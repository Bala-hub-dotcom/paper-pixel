"""Backend service: images-to-pdf."""
from pathlib import Path
from collections.abc import Mapping
from ..images.operations import ALLOWED_IMAGE_SUFFIXES, images_to_pdf
SERVICE_ID = 'images-to-pdf'
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources or any(p.suffix.lower() not in ALLOWED_IMAGE_SUFFIXES for p in sources):
        raise ValueError('Choose one or more supported images.')
    output = workdir / 'images.pdf'
    images_to_pdf(sources, output)
    return output
