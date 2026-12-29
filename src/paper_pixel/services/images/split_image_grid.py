"""Split an image into a grid of equal-sized tiles."""
from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageOps
import zipfile

SERVICE_ID = "split-image-grid"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    try:
        cols = int(form.get("cols", 2))
        rows = int(form.get("rows", 2))
    except ValueError:
        cols = rows = 2
    if cols < 1 or rows < 1 or cols > 20 or rows > 20:
        raise ValueError("Grid must be between 1×1 and 20×20.")
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGBA")
        width, height = image.size
        tile_w = width // cols
        tile_h = height // rows
        output = workdir / "grid.zip"
        with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
            for r in range(rows):
                for c in range(cols):
                    left = c * tile_w
                    top = r * tile_h
                    right = (c + 1) * tile_w if c < cols - 1 else width
                    bottom = (r + 1) * tile_h if r < rows - 1 else height
                    tile = image.crop((left, top, right, bottom))
                    tile_path = workdir / f"tile-{r+1:02d}-{c+1:02d}.png"
                    tile.save(tile_path, "PNG")
                    archive.write(tile_path, tile_path.name)
                    tile_path.unlink()
    return output