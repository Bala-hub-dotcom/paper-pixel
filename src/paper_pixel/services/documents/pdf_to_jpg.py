"""Backend service: pdf-to-jpg."""
from pathlib import Path
from collections.abc import Mapping
from .pdf_tools import pdf_to_jpg
SERVICE_ID = 'pdf-to-jpg'
STATUS = "ready"
BACKEND_SUPPORTED = True

def one_file(sources, suffixes, error):
    if len(sources) != 1 or sources[0].suffix.lower() not in suffixes:
        raise ValueError(error)
    return sources[0]

def integer(form, key, low, high):
    try:
        value = int(form.get(key, ''))
    except ValueError as exc:
        raise ValueError(f'Enter a valid {key} value.') from exc
    if not low <= value <= high:
        raise ValueError(f'Choose {key} between {low} and {high}.')
    return value

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_file(sources, {'.pdf'}, 'Choose one PDF file.')
    dpi = integer(form, 'dpi', 72, 400)
    return pdf_to_jpg(source, workdir / 'pages.jpg', workdir, dpi=dpi)
