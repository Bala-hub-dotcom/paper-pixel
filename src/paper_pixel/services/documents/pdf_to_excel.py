"""Backend service: pdf-to-excel."""
from pathlib import Path
from collections.abc import Mapping
from .pdf_tools import pdf_to_excel
SERVICE_ID = 'pdf-to-excel'
STATUS = "ready"
BACKEND_SUPPORTED = True

def one_file(sources, suffixes, error):
    if len(sources) != 1 or sources[0].suffix.lower() not in suffixes:
        raise ValueError(error)
    return sources[0]

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_file(sources, {'.pdf'}, 'Choose one PDF file.')
    output = workdir / 'extracted.xlsx'
    pdf_to_excel(source, output)
    return output
