"""Service module for rotate-flip-video; backend implementation is planned."""
from pathlib import Path
from collections.abc import Mapping
SERVICE_ID = 'rotate-flip-video'
STATUS = 'planned'
BACKEND_SUPPORTED = False
def run(sources: list[Path], form: Mapping[str, str], workdir: Path):
    raise RuntimeError("This service has no Python upload handler; use its browser tool or add the backend implementation here.")
