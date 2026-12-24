"""Route uploads to the service module that owns the selected tool."""

from collections.abc import Mapping
from pathlib import Path

from .audio_video import BACKEND_SERVICES as AUDIO_VIDEO_SERVICES, SERVICES as AUDIO_VIDEO_ALL
from .calculators import BACKEND_SERVICES as CALCULATOR_SERVICES, SERVICES as CALCULATOR_ALL
from .developer_tools import BACKEND_SERVICES as DEVELOPER_SERVICES, SERVICES as DEVELOPER_ALL
from .documents import BACKEND_SERVICES as DOCUMENT_SERVICES, SERVICES as DOCUMENT_ALL
from .images import BACKEND_SERVICES as IMAGE_SERVICES, SERVICES as IMAGE_ALL
from .text_productivity import BACKEND_SERVICES as TEXT_SERVICES, SERVICES as TEXT_ALL

BACKEND_SERVICES = {
    **IMAGE_SERVICES,
    **DOCUMENT_SERVICES,
    **AUDIO_VIDEO_SERVICES,
    **TEXT_SERVICES,
    **CALCULATOR_SERVICES,
    **DEVELOPER_SERVICES,
}


def convert_uploads(
    operation: str,
    sources: list[Path],
    form: Mapping[str, str],
    workdir: Path,
) -> Path:
    """Validate and process a file using its category-local service module."""
    handler = BACKEND_SERVICES.get(operation)
    if handler is not None:
        return handler(sources, form, workdir)

    for package in (
        IMAGE_ALL,
        DOCUMENT_ALL,
        AUDIO_VIDEO_ALL,
        TEXT_ALL,
        CALCULATOR_ALL,
        DEVELOPER_ALL,
    ):
        if operation in package:
            raise RuntimeError(
                f"The '{operation}' tool is not available as a Python upload service yet."
            )
    raise ValueError("Choose a valid service.")
