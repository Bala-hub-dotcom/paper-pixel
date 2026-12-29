"""Split an animated GIF into individual frames."""
from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageSequence
import zipfile

SERVICE_ID = "split-gif-frames"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose a GIF file.")
    source = sources[0]
    if source.suffix.lower() != ".gif":
        raise ValueError("Choose an animated GIF file.")
    with Image.open(source) as image:
        frames = []
        for frame in ImageSequence.Iterator(image):
            frame_copy = frame.convert("RGBA").copy()
            frames.append(frame_copy)
        if len(frames) < 2:
            raise ValueError("This GIF does not contain multiple frames.")
        output = workdir / "frames.zip"
        with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
            for index, frame in enumerate(frames, start=1):
                frame_path = workdir / f"frame-{index:03d}.png"
                frame.save(frame_path, "PNG")
                archive.write(frame_path, frame_path.name)
                frame_path.unlink()
    return output