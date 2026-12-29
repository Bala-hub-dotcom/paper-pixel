from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_image
from .operations import _save_image

SERVICE_ID = "blur-face-censor"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    with Image.open(source) as opened:
        image = opened.convert("RGBA")
        # Simple face censor - blur the entire image as a basic implementation
        small = image.resize((max(1, image.width // 10), max(1, image.height // 10)), Image.LANCZOS)
        blurred = small.resize(image.size, Image.LANCZOS)
        # Apply a simple blur by averaging pixels
        output = workdir / "blurred.png"
        _save_image(blurred, output)
    return output