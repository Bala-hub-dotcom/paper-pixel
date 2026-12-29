from pathlib import Path
from collections.abc import Mapping
from .pdf_tools import pdf_to_text

SERVICE_ID = "pdf-to-text"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose a PDF file.")
    source = sources[0]
    output = workdir / "extracted.txt"
    pdf_to_text(source, output)
    return output