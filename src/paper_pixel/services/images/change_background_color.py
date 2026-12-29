from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_image
from .operations import _save_image

SERVICE_ID = "change-background-color"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    color = form.get("background_color", "#ffffff").strip()
    with Image.open(source) as opened:
        image = opened.convert("RGBA")
        background = Image.new("RGBA", image.size, color)
        background.paste(image, mask=image.getchannel("A"))
        output = workdir / f"bg_changed{source.suffix.lower()}"
        _save_image(background.convert("RGB"), output)
    return output