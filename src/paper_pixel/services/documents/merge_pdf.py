"""Backend service: merge-pdf."""
from pathlib import Path
from collections.abc import Mapping
from .pdf_tools import merge_pdfs
SERVICE_ID = 'merge-pdf'
STATUS = "ready"
BACKEND_SUPPORTED = True

def one_file(sources, suffixes, error):
    if len(sources) != 1 or sources[0].suffix.lower() not in suffixes:
        raise ValueError(error)
    return sources[0]

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if len(sources) < 2 or any(p.suffix.lower() != '.pdf' for p in sources):
        raise ValueError('Choose at least two PDF files to merge.')
    output = workdir / 'merged.pdf'
    merge_pdfs(sources, output)
    return output
