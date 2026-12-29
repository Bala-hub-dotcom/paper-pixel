from pathlib import Path
from collections.abc import Mapping
import pymupdf as fitz

SERVICE_ID = "grayscale-pdf"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose a PDF file.")
    source = sources[0]
    output = workdir / "grayscale.pdf"

    with fitz.open(source) as doc:
        for page in doc:
            page.colorspace_convert(fitz.csGRAY)
        doc.save(output, garbage=4, deflate=True)
    return output
