from pathlib import Path
from collections.abc import Mapping
from .pdf_tools import rotate_pdf_pages

SERVICE_ID = "rotate-pdf-pages"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose a PDF file.")
    source = sources[0]
    try:
        degrees = int(form.get("degrees", 90))
    except ValueError:
        degrees = 90
    output = workdir / "rotated.pdf"
    rotate_pdf_pages(source, output, degrees)
    return output