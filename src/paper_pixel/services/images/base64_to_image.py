from pathlib import Path
from collections.abc import Mapping
from PIL import Image
import base64
from io import BytesIO
from .common import one_image

SERVICE_ID = "base64-to-image"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    base64_str = form.get("base64_data", "").strip()
    if not base64_str:
        raise ValueError("Enter a Base64 string.")
    if "," in base64_str:
        base64_str = base64_str.split(",", 1)[1]
    try:
        image_data = base64.b64decode(base64_str)
    except Exception as exc:
        raise ValueError("Invalid Base64 data.") from exc
    with Image.open(BytesIO(image_data)) as image:
        output = workdir / "decoded.png"
        image.save(output, "PNG")
    return output