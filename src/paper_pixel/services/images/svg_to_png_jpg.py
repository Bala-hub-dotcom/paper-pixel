"""Convert SVG to PNG or JPG."""
from pathlib import Path
from collections.abc import Mapping

SERVICE_ID = "svg-to-image"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    if not sources:
        raise ValueError("Choose an SVG file.")
    source = sources[0]
    if source.suffix.lower() not in {".svg"}:
        raise ValueError("Choose an SVG file.")
    output_format = (form.get("format") or "png").lower()
    if output_format not in {"png", "jpg"}:
        output_format = "png"
    try:
        import cairosvg
    except ImportError as exc:
        raise RuntimeError("SVG conversion needs cairosvg. Install the project dependencies.") from exc
    output = workdir / f"converted.{output_format}"
    cairosvg.svg2png(url=str(source), write_to=str(output), output_width=1024, output_height=1024)
    if output_format == "jpg":
        from PIL import Image
        with Image.open(output) as img:
            rgb = img.convert("RGB")
            jpg_path = workdir / "converted.jpg"
            rgb.save(jpg_path, "JPEG", quality=92, optimize=True)
            output.unlink()
            output = jpg_path
    return output