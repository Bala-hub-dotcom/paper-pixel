from pathlib import Path
from collections.abc import Mapping
from .pdf_tools import extract_images_pdf

SERVICE_ID = "extract-images-pdf"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose a PDF file.")
    source = sources[0]
    output = workdir / "images"
    return extract_images_pdf(source, output, workdir)