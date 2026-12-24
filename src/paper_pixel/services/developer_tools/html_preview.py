"""Service module for html-preview; backend implementation is browser."""
from pathlib import Path
from collections.abc import Mapping
SERVICE_ID = 'html-preview'
STATUS = 'browser'
BACKEND_SUPPORTED = False
def run(sources: list[Path], form: Mapping[str, str], workdir: Path):
    raise RuntimeError("This service has no Python upload handler; use its browser tool or add the backend implementation here.")
