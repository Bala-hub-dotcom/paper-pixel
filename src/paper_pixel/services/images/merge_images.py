from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageOps
from .common import one_image
from .operations import _save_image

SERVICE_ID = "merge-images"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose at least two images to merge.")
    images = []
    try:
        for source in sources:
            with Image.open(source) as opened:
                images.append(ImageOps.exif_transpose(opened).convert("RGBA"))
        # Side-by-side merge
        total_width = sum(img.width for img in images)
        max_height = max(img.height for img in images)
        merged = Image.new("RGBA", (total_width, max_height), (255, 255, 255, 0))
        x = 0
        for img in images:
            merged.paste(img, (x, 0), img)
            x += img.width
        output = workdir / "merged.png"
        _save_image(merged, output)
    finally:
        for img in images:
            img.close()
    return output