"""Create an animated GIF from multiple images."""
from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageOps
from .common import one_file_with_suffix

ALLOWED_IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}

SERVICE_ID = "gif-maker-images"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if len(sources) < 2:
        raise ValueError("Choose at least two images.")
    duration = int(form.get("duration", 500))
    images = []
    try:
        for source in sources:
            if source.suffix.lower() not in ALLOWED_IMAGE_SUFFIXES:
                raise ValueError(f"Unsupported file type: {source.name}")
            with Image.open(source) as opened:
                images.append(ImageOps.exif_transpose(opened).convert("RGBA"))
        output = workdir / "animated.gif"
        images[0].save(
            output,
            format="GIF",
            save_all=True,
            append_images=images[1:],
            duration=duration,
            loop=0,
            disposal=2,
        )
    finally:
        for img in images:
            img.close()
    return output