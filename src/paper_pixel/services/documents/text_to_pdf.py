from pathlib import Path
from collections.abc import Mapping
from .pdf_tools import text_to_pdf

SERVICE_ID = "text-to-pdf"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose a text file.")
    source = sources[0]
    output = workdir / "converted.pdf"
    text_to_pdf(source, output)
    return output