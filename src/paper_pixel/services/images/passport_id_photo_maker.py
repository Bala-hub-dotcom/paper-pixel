from pathlib import Path
from collections.abc import Mapping
from .common import one_image
from .operations import make_passport_photo
SERVICE_ID = "passport-photo"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    output = workdir / "passport-photo.jpg"
    make_passport_photo(source, output)
    return output
