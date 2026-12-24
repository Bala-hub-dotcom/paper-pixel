"""Image conversion, resizing, and image-to-PDF logic."""

from __future__ import annotations

from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageOps

ALLOWED_IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}


def convert_image(
    source: Path,
    output: Path,
    output_format: str,
    *,
    width: int | None = None,
    height: int | None = None,
    keep_aspect: bool = True,
) -> None:
    """Convert an image format or resize it to pixel dimensions."""
    _validate_dimensions(width, height)

    with Image.open(source) as opened_image:
        image = ImageOps.exif_transpose(opened_image)
        if width and height:
            resampling = getattr(Image, "Resampling", Image).LANCZOS
            if keep_aspect:
                image.thumbnail((width, height), resampling)
            else:
                image = image.resize((width, height), resampling)

        image_format = output_format.upper()
        if image_format in {"JPG", "JPEG"}:
            image_format = "JPEG"
            image = _flatten_transparency(image)
            image.save(output, format=image_format, quality=92, optimize=True)
        else:
            image.save(output, format=image_format)


def images_to_pdf(sources: list[Path], output: Path) -> None:
    """Combine images into a multi-page PDF in the supplied order."""
    pages: list[Image.Image] = []
    try:
        for source in sources:
            with Image.open(source) as opened_image:
                oriented_image = ImageOps.exif_transpose(opened_image)
                pages.append(oriented_image.convert("RGB"))
        if not pages:
            raise ValueError("Choose at least one image.")
        pages[0].save(output, "PDF", save_all=True, append_images=pages[1:], resolution=150)
    finally:
        for page in pages:
            page.close()


def compress_image(source: Path, output: Path, *, target_kb: int | None = None) -> None:
    """Save a photo as an optimized JPEG, optionally targeting a file size."""
    if target_kb is not None and not 5 <= target_kb <= 5000:
        raise ValueError("Choose a target size between 5 KB and 5,000 KB.")
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        image = _flatten_transparency(image)
        best: bytes | None = None
        target_bytes = target_kb * 1024 if target_kb else None
        for quality in range(90, 9, -5):
            buffer = BytesIO()
            image.save(buffer, "JPEG", quality=quality, optimize=True, progressive=True)
            best = buffer.getvalue()
            if target_bytes is None or len(best) <= target_bytes:
                break
        if best is None:
            raise ValueError("This image could not be compressed.")
        if target_bytes and len(best) > target_bytes:
            raise ValueError("The target is too small for this image. Try a larger KB limit.")
        output.write_bytes(best)


def make_passport_photo(source: Path, output: Path, width: int = 413, height: int = 531) -> None:
    """Fit a headshot to a portrait photo canvas using a centered crop."""
    if not (200 <= width <= 1200 and 250 <= height <= 1600):
        raise ValueError("Photo dimensions must be between 200×250 and 1200×1600 pixels.")
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGB")
        fitted = ImageOps.fit(image, (width, height), method=Image.Resampling.LANCZOS, centering=(0.5, 0.42))
        fitted.save(output, "JPEG", quality=94, optimize=True)


def clean_signature(source: Path, output: Path, width: int = 600, height: int = 180) -> None:
    """Turn a scan into a cropped black signature on transparent background."""
    if not (50 <= width <= 2000 and 30 <= height <= 800):
        raise ValueError("Signature dimensions are outside the supported range.")
    with Image.open(source) as opened:
        gray = ImageOps.exif_transpose(opened).convert("L")
        gray.thumbnail((4000, 2000), Image.Resampling.LANCZOS)
        mask = gray.point(lambda pixel: 255 if pixel < 190 else 0)
        bounds = mask.getbbox()
        if bounds:
            mask = mask.crop(bounds)
        mask.thumbnail((width, height), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (width, height), (255, 255, 255, 0))
        ink = Image.new("RGBA", mask.size, (20, 25, 35, 255))
        ink.putalpha(mask)
        canvas.alpha_composite(ink, ((width-mask.width)//2, (height-mask.height)//2))
        canvas.save(output, "PNG", optimize=True)


def crop_rotate_image(
    source: Path, output: Path, *, degrees: int = 0, aspect: str = "free"
) -> None:
    """Rotate an image and optionally center-crop it to a common ratio."""
    if degrees not in {0, 90, 180, 270}:
        raise ValueError("Choose a rotation of 0, 90, 180, or 270 degrees.")
    ratios = {"free": None, "1:1": (1, 1), "4:3": (4, 3), "3:2": (3, 2), "16:9": (16, 9), "4:5": (4, 5)}
    if aspect not in ratios:
        raise ValueError("Choose a supported crop ratio.")
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).rotate(-degrees, expand=True)
        ratio = ratios[aspect]
        if ratio:
            image = _crop_ratio(image, ratio[0], ratio[1])
        _save_image(image, output)


def enhance_image(source: Path, output: Path, scale: int = 2) -> None:
    """Enlarge an image with Lanczos resampling and mild sharpening."""
    if scale not in {2, 3, 4}:
        raise ValueError("Choose an enlargement of 2×, 3×, or 4×.")
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        new_size = (min(image.width * scale, 12000), min(image.height * scale, 12000))
        image = image.resize(new_size, Image.Resampling.LANCZOS)
        image = ImageEnhance.Sharpness(image).enhance(1.25)
        _save_image(image, output)


def watermark_image(source: Path, output: Path, text: str) -> None:
    """Draw a readable, semi-transparent text watermark on an image."""
    text = text.strip()
    if not text or len(text) > 80:
        raise ValueError("Enter a watermark from 1 to 80 characters.")
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGBA")
        overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        font_size = max(14, image.width // 28)
        try:
            from PIL import ImageFont
            font = ImageFont.truetype("arial.ttf", font_size)
        except OSError:
            font = ImageFont.load_default()
        box = draw.textbbox((0, 0), text, font=font)
        text_width, text_height = box[2] - box[0], box[3] - box[1]
        margin = max(12, image.width // 40)
        x, y = max(margin, image.width - text_width - margin), max(margin, image.height - text_height - margin)
        draw.text((x + 1, y + 1), text, font=font, fill=(0, 0, 0, 130))
        draw.text((x, y), text, font=font, fill=(255, 255, 255, 190))
        Image.alpha_composite(image, overlay).save(output, "PNG", optimize=True)


def _crop_ratio(image: Image.Image, width_ratio: int, height_ratio: int) -> Image.Image:
    current = image.width / image.height
    target = width_ratio / height_ratio
    if current > target:
        width = int(image.height * target)
        left = (image.width - width) // 2
        return image.crop((left, 0, left + width, image.height))
    height = int(image.width / target)
    top = (image.height - height) // 2
    return image.crop((0, top, image.width, top + height))


def _save_image(image: Image.Image, output: Path) -> None:
    suffix = output.suffix.lower()
    if suffix in {".jpg", ".jpeg"}:
        _flatten_transparency(image).save(output, "JPEG", quality=92, optimize=True)
    elif suffix == ".webp":
        image.save(output, "WEBP", quality=90, method=6)
    else:
        image.save(output)


def _validate_dimensions(width: int | None, height: int | None) -> None:
    if (width is None) != (height is None):
        raise ValueError("Enter both width and height.")
    if width is None:
        return
    if height is None or width < 1 or height < 1:
        raise ValueError("Width and height must be positive numbers.")
    if width > 12000 or height > 12000:
        raise ValueError("Image dimensions must not exceed 12,000 pixels.")


def _flatten_transparency(image: Image.Image) -> Image.Image:
    """Put transparent pixels on a white background for JPEG output."""
    has_alpha = image.mode in {"RGBA", "LA"} or (
        image.mode == "P" and "transparency" in image.info
    )
    if not has_alpha:
        return image.convert("RGB")

    rgba = image.convert("RGBA")
    background = Image.new("RGB", rgba.size, "white")
    background.paste(rgba, mask=rgba.getchannel("A"))
    return background
