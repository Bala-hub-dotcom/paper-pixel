"""Backend service: audio-cutter."""
from pathlib import Path
from collections.abc import Mapping
from .operations import convert_media
SERVICE_ID = 'audio-cutter'
STATUS = "ready"
BACKEND_SUPPORTED = True
def one_file(sources, media_type, error):
    suffixes = {".mp4", ".mov", ".mkv", ".webm", ".avi"} if media_type == "video" else {".mp3", ".wav", ".m4a", ".aac", ".ogg"}
    if len(sources) != 1 or sources[0].suffix.lower() not in suffixes:
        raise ValueError(error)
    return sources[0]
def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_file(sources, 'audio', 'Choose one supported audio file.')
    output = workdir / 'audio-clip.mp3'
    convert_media('audio-cutter', source, output, form)
    return output
