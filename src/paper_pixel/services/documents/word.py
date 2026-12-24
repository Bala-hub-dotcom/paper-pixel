"""Word-to-PDF conversion logic."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path


def word_to_pdf(source: Path, output: Path, workdir: Path) -> None:
    """Convert Word files using LibreOffice or the in-process DOCX renderer."""
    libreoffice = shutil.which("libreoffice") or shutil.which("soffice")
    if libreoffice:
        _convert_with_libreoffice(libreoffice, source, output, workdir)
        return

    if source.suffix.lower() == ".docx":
        _convert_docx_with_python(source, output)
        return

    raise RuntimeError(
        "Legacy .doc files need LibreOffice installed. Save this document as .docx "
        "to use the built-in Python converter."
    )


def _convert_with_libreoffice(
    executable: str, source: Path, output: Path, workdir: Path
) -> None:
    result = subprocess.run(
        [executable, "--headless", "--convert-to", "pdf", "--outdir", str(workdir), str(source)],
        capture_output=True,
        text=True,
        timeout=120,
    )
    generated_pdf = workdir / f"{source.stem}.pdf"
    if result.returncode == 0 and generated_pdf.exists():
        if generated_pdf != output:
            generated_pdf.replace(output)
        return

    details = (result.stderr or result.stdout).strip()
    raise RuntimeError(f"LibreOffice could not convert this document. {details}".strip())


def _convert_docx_with_python(source: Path, output: Path) -> None:
    try:
        from pydocx_pdf import convert

        convert(str(source), str(output))
    except Exception as exc:
        raise RuntimeError(
            "The DOCX could not be rendered by the built-in Python converter. "
            "Try saving it as a new .docx file or install LibreOffice for broader compatibility."
        ) from exc
    if not output.exists():
        raise RuntimeError("The Python DOCX converter did not create the expected PDF file.")
