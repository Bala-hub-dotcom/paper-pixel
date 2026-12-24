"""Audio and video conversions using the FFmpeg binary bundled by imageio-ffmpeg."""

from __future__ import annotations

import subprocess
import math
from pathlib import Path
from collections.abc import Mapping


def convert_media(
    operation: str, source: Path, output: Path, form: Mapping[str, str]
) -> None:
    try:
        import imageio_ffmpeg
    except ImportError as exc:
        raise RuntimeError("Audio/video tools need imageio-ffmpeg. Install the project dependencies.") from exc

    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    base = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y"]
    if operation == "video-to-mp3":
        command = base + ["-i", str(source), "-vn", "-codec:a", "libmp3lame", "-q:a", "2", str(output)]
    elif operation == "compress-video":
        command = base + ["-i", str(source), "-c:v", "libx264", "-crf", "28", "-preset", "medium", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(output)]
    elif operation == "video-convert":
        extension = output.suffix.lower()
        if extension == ".webm":
            codecs = ["-c:v", "libvpx-vp9", "-crf", "32", "-b:v", "0", "-c:a", "libopus"]
        elif extension == ".avi":
            codecs = ["-c:v", "mpeg4", "-q:v", "5", "-c:a", "libmp3lame", "-q:a", "3"]
        else:
            codecs = ["-c:v", "libx264", "-preset", "medium", "-crf", "23", "-c:a", "aac"]
        command = base + ["-i", str(source), *codecs, str(output)]
    elif operation == "trim-video":
        start = _seconds(form.get("start", "0"))
        duration = _duration(form.get("duration", ""))
        command = base + [
            "-ss", str(start), "-i", str(source), "-t", str(duration),
            "-map", "0:v:0", "-map", "0:a?", "-c:v", "libx264",
            "-preset", "veryfast", "-crf", "23", "-c:a", "aac",
            "-movflags", "+faststart", str(output),
        ]
    elif operation == "audio-cutter":
        start = _seconds(form.get("start", "0"))
        duration = _duration(form.get("duration", ""))
        command = base + ["-ss", str(start), "-i", str(source), "-t", str(duration), "-vn", "-codec:a", "libmp3lame", "-q:a", "2", str(output)]
    elif operation == "video-to-gif":
        command = base + ["-ss", str(_seconds(form.get("start", "0"))), "-i", str(source), "-t", str(_duration(form.get("duration", "5"))), "-vf", "fps=12,scale=640:-1:flags=lanczos", "-loop", "0", str(output)]
    else:
        raise ValueError("Choose an audio or video tool.")

    try:
        result = subprocess.run(command, capture_output=True, text=True, timeout=600)
    except subprocess.TimeoutExpired as exc:
        raise RuntimeError("Media conversion timed out. Try a shorter or smaller file.") from exc
    if result.returncode != 0 or not output.exists():
        details = result.stderr.strip().splitlines()
        message = details[-1] if details else "FFmpeg could not process this file."
        raise RuntimeError(message[:400])


def _seconds(value: str) -> float:
    try:
        seconds = float(value)
    except (TypeError, ValueError) as exc:
        raise ValueError("Enter a valid start time and duration in seconds.") from exc
    if not math.isfinite(seconds) or seconds < 0 or seconds > 86_400:
        raise ValueError("Time values must be between 0 and 86,400 seconds.")
    return seconds


def _duration(value: str) -> float:
    seconds = _seconds(value)
    if seconds <= 0:
        raise ValueError("Duration must be greater than 0 seconds.")
    return seconds
