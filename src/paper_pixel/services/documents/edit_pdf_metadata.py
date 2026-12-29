from pathlib import Path
from collections.abc import Mapping
import pymupdf as fitz

SERVICE_ID = "edit-pdf-metadata"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose a PDF file.")
    source = sources[0]
    output = workdir / "metadata_edited.pdf"

    title = form.get("title", "")
    author = form.get("author", "")

    with fitz.open(source) as doc:
        meta = doc.metadata
        if title: meta["title"] = title
        if author: meta["author"] = author
        doc.set_metadata(meta)
        doc.save(output, garbage=4, deflate=True)
    return output
