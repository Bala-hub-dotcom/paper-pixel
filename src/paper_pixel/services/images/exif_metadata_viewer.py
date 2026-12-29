from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_image

SERVICE_ID = "exif-viewer"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    with Image.open(source) as image:
        exif_data = image.getexif()
        text = "EXIF Metadata:\n"
        if exif_data:
            for tag, value in exif_data.items():
                text += f"{tag}: {value}\n"
        else:
            text += "No EXIF data found.\n"
        output = workdir / "exif.txt"
        output.write_text(text, encoding="utf-8")
    return output