"""Backend service: word-to-pdf."""
from pathlib import Path
from collections.abc import Mapping
from .word import word_to_pdf
SERVICE_ID = 'word-to-pdf'
STATUS = "ready"
BACKEND_SUPPORTED = True

def one_file(sources, suffixes, error):
    if len(sources) != 1 or sources[0].suffix.lower() not in suffixes:
        raise ValueError(error)
    return sources[0]

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_file(sources, {'.doc', '.docx'}, 'Choose one Word document (.doc or .docx).')
    output = workdir / 'converted.pdf'
    word_to_pdf(source, output, workdir)
    return output
