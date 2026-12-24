"""Shared validation helpers for image service handlers."""

from collections.abc import Mapping
from pathlib import Path

from .operations import ALLOWED_IMAGE_SUFFIXES

def one_image(sources: list[Path]) -> Path:
    return one_file_with_suffix(sources, ALLOWED_IMAGE_SUFFIXES, "Use a JPG, PNG, WebP, BMP, or TIFF image.")

def one_file_with_suffix(sources: list[Path], suffixes: set[str], error_message: str) -> Path:
    if len(sources) != 1 or sources[0].suffix.lower() not in suffixes:
        raise ValueError(error_message)
    return sources[0]

def integer(form: Mapping[str, str], key: str, minimum: int, maximum: int) -> int:
    try:
        value = int(form.get(key, ""))
    except ValueError as exc:
        raise ValueError(f"Enter a valid {key.replace('_', ' ')} value.") from exc
    if not minimum <= value <= maximum:
        raise ValueError(f"Choose a {key.replace('_', ' ')} between {minimum} and {maximum}.")
    return value
