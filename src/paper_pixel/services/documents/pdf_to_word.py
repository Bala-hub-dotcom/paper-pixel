"""Backend service: pdf-to-word."""
from pathlib import Path
from collections.abc import Mapping
from .pdf import pdf_to_word
SERVICE_ID = 'pdf-to-word'
STATUS = "ready"
BACKEND_SUPPORTED = True

def one_file(sources, suffixes, error):
    if len(sources) != 1 or sources[0].suffix.lower() not in suffixes:
        raise ValueError(error)
    return sources[0]

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_file(sources, {'.pdf'}, 'Choose one PDF file.')
    output = workdir / 'converted.docx'
    pdf_to_word(source, output)
    return output
