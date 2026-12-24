from pathlib import Path
from collections.abc import Mapping
from .common import one_image, integer
from .operations import crop_rotate_image
SERVICE_ID = "crop-rotate"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    angle = integer(form, "degrees", 0, 270)
    output = workdir / f"cropped{source.suffix.lower()}"
    crop_rotate_image(source, output, degrees=angle, aspect=form.get("aspect", "free"))
    return output
