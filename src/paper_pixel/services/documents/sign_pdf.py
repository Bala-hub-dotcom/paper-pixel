"""Backend service: sign-pdf."""
from pathlib import Path
from collections.abc import Mapping
from .pdf_tools import sign_pdf
SERVICE_ID = 'sign-pdf'
STATUS = "ready"
BACKEND_SUPPORTED = True

def one_file(sources, suffixes, error):
    if len(sources) != 1 or sources[0].suffix.lower() not in suffixes:
        raise ValueError(error)
    return sources[0]

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_file(sources, {'.pdf'}, 'Choose one PDF file.')
    output = workdir / 'signed.pdf'
    sign_pdf(source, output, form.get('signature', ''))
    return output
