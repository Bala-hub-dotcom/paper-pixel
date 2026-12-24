"""PDF-to-Word conversion logic."""

from __future__ import annotations

from pathlib import Path


def pdf_to_word(source: Path, output: Path) -> None:
    """Convert a text-based PDF into an editable Word document."""
    try:
        from pdf2docx import Converter
    except ImportError as exc:
        raise RuntimeError(
            "PDF-to-Word support is missing. Install the project dependencies."
        ) from exc

    converter = Converter(str(source))
    try:
        converter.convert(str(output))
    finally:
        converter.close()
