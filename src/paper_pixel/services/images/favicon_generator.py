"""Generate favicon files (ICO + PNG) from an uploaded image."""
from pathlib import Path
from collections.abc import Mapping
from PIL import Image
from .common import one_image

SERVICE_ID = "favicon-generator"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    import zipfile
    with Image.open(source) as opened:
        image = opened
        sizes = [(16, 16), (32, 32), (48, 48), (180, 180)]
        output = workdir / "favicon.zip"
        with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
            for size in sizes:
                icon = image.resize(size, Image.Resampling.LANCZOS)
                icon_path = workdir / f"favicon-{size[0]}x{size[1]}.png"
                icon.save(icon_path, "PNG")
                archive.write(icon_path, icon_path.name)
                icon_path.unlink()
            # ICO file
            ico_path = workdir / "favicon.ico"
            image.resize((32, 32), Image.Resampling.LANCZOS).save(ico_path, "ICO", sizes=[(16,16),(32,32),(48,48)])
            archive.write(ico_path, "favicon.ico")
            ico_path.unlink()
    return output