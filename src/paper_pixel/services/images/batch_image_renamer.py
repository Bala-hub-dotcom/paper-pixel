"""Batch rename multiple images with a common prefix."""
from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_file_with_suffix

ALLOWED_IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}

SERVICE_ID = "batch-image-renamer"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    prefix = (form.get("prefix") or "image").strip()
    if not sources:
        raise ValueError("Choose at least one image.")
    for source in sources:
        if source.suffix.lower() not in ALLOWED_IMAGE_SUFFIXES:
            raise ValueError(f"Unsupported file type: {source.name}")
    import zipfile
    output = workdir / "renamed_images.zip"
    with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
        for index, source in enumerate(sources, start=1):
            with Image.open(source) as image:
                ext = source.suffix.lower()
                new_name = f"{prefix}_{index:03d}{ext}"
                out_path = workdir / new_name
                image.save(out_path)
                archive.write(out_path, new_name)
                out_path.unlink()
    return output