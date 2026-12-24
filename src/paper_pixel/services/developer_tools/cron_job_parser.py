"""Service module for cron-job-parser; backend implementation is browser."""
from pathlib import Path
from collections.abc import Mapping
SERVICE_ID = 'cron-job-parser'
STATUS = 'browser'
BACKEND_SUPPORTED = False
def run(sources: list[Path], form: Mapping[str, str], workdir: Path):
    raise RuntimeError("This service has no Python upload handler; use its browser tool or add the backend implementation here.")
