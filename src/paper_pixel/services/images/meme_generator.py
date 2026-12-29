"""Add top and bottom text captions to an image (meme generator)."""
from pathlib import Path
from collections.abc import Mapping
from PIL import Image, ImageDraw, ImageFont, ImageOps
from .common import one_image
from .operations import _save_image

SERVICE_ID = "meme-generator"
STATUS = "ready"
BACKEND_SUPPORTED = True

def run(sources: list[Path], form: Mapping[str, str], workdir: Path) -> Path:
    source = one_image(sources)
    top_text = (form.get("top_text") or "").strip()
    bottom_text = (form.get("bottom_text") or "").strip()
    if not top_text and not bottom_text:
        raise ValueError("Enter at least one caption (top or bottom).")
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGBA")
        draw = ImageDraw.Draw(image)
        font_size = max(16, image.width // 8)
        try:
            font = ImageFont.truetype("arial.ttf", font_size)
        except OSError:
            font = ImageFont.load_default()
        def draw_text(text, y_offset):
            if not text:
                return
            text = text.upper()
            bbox = draw.textbbox((0, 0), text, font=font)
            text_width = bbox[2] - bbox[0]
            x = max(0, (image.width - text_width) // 2)
            y = y_offset
            # Outline stroke for readability
            outline = 2
            for dx in range(-outline, outline + 1):
                for dy in range(-outline, outline + 1):
                    if dx != 0 or dy != 0:
                        draw.text((x + dx, y + dy), text, font=font, fill=(0, 0, 0, 255))
            draw.text((x, y), text, font=font, fill=(255, 255, 255, 255))
        draw_text(top_text, 10)
        if bottom_text:
            bbox = draw.textbbox((0, 0), bottom_text.upper(), font=font)
            text_height = bbox[3] - bbox[1]
            draw_text(bottom_text, image.height - text_height - 10)
        output = workdir / "meme.png"
        _save_image(image, output)
    return output