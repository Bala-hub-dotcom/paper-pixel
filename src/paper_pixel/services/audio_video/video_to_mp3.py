"""Backend service: video-to-mp3."""
from pathlib import Path
from collections.abc import Mapping
from .operations import convert_media
SERVICE_ID = 'video-to-mp3'
STATUS = "ready"
BACKEND_SUPPORTED = True
def one_file(sources, media_type, error):
    suffixes = {".mp4", ".mov", ".mkv", ".webm", ".avi"} if media_type == "video" else {".mp3", ".wav", ".m4a", ".aac", ".ogg"}
    if len(sources) != 1 or sources[0].suffix.lower() not in suffixes:
        raise ValueError(error)
    return sources[0]
def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_file(sources, 'video', 'Choose one supported video file.')
    output = workdir / 'audio.mp3'
    convert_media('video-to-mp3', source, output, form)
    return output
