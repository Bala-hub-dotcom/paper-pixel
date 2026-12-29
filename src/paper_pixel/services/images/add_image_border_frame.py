from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_image
from .operations import _save_image

SERVICE_ID = "add-image-border"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    border_color = form.get("border_color", "#ffffff")
    border_width = int(form.get("border_width", 20))
    with Image.open(source) as opened:
        image = opened.convert("RGBA")
        new_size = (image.width + 2 * border_width, image.height + 2 * border_width)
        new_image = Image.new("RGBA", new_size, border_color)
        new_image.paste(image, (border_width, border_width), image.getchannel("A") if image.mode == "RGBA" else None)
        output = workdir / "bordered.png"
        _save_image(new_image.convert("RGB"), output)
    return output