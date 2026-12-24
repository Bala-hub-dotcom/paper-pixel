from pathlib import Path
from collections.abc import Mapping
from .common import one_file_with_suffix
from .operations import convert_image
SERVICE_ID = "heic-to-jpg"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_file_with_suffix(sources, {".heic", ".heif"}, "Choose a HEIC or HEIF image.")
    try:
        from pillow_heif import register_heif_opener
    except ImportError as exc:
        raise RuntimeError("HEIC support is unavailable. Install the project dependencies.") from exc
    register_heif_opener()
    output = workdir / "converted.jpg"
    convert_image(source, output, "jpg")
    return output
